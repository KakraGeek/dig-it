import { createClient } from '@supabase/supabase-js'
import { z } from 'zod'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

// Validation schemas
const ProcessRefundSchema = z.object({
  orderId: z.string().uuid(),
  ticketIds: z.array(z.string().uuid()).optional(),
  refundAmount: z.number().min(0),
  reason: z.string().min(1, 'Refund reason is required'),
  refundType: z.enum(['full', 'partial', 'processing_fee_only']),
  notifyCustomer: z.boolean().default(true)
})

const RefundRequestSchema = z.object({
  orderId: z.string().uuid(),
  ticketIds: z.array(z.string().uuid()).optional(),
  reason: z.string().min(1, 'Refund reason is required'),
  requestedAmount: z.number().min(0).optional(),
  refundType: z.enum(['full', 'partial', 'processing_fee_only']),
  customerEmail: z.string().email(),
  customerName: z.string()
})

export type ProcessRefundData = z.infer<typeof ProcessRefundSchema>
export type RefundRequestData = z.infer<typeof RefundRequestSchema>

export interface RefundResult {
  success: boolean
  refundId?: string
  refundReference?: string
  refundAmount?: number
  error?: string
}

export interface RefundRequestResult {
  success: boolean
  requestId?: string
  error?: string
}

export class RefundService {
  static async processRefund(data: ProcessRefundData): Promise<RefundResult> {
    try {
      // Validate input
      const validatedData = ProcessRefundSchema.parse(data)

      // Fetch order data
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .select(`
          *,
          events(title, start_date, refund_policy),
          tickets(
            id,
            ticket_number,
            status,
            ticket_types(name, price, currency)
          )
        `)
        .eq('id', validatedData.orderId)
        .single()

      if (orderError || !order) {
        return { success: false, error: 'Order not found' }
      }

      // Check if order is eligible for refund
      if (order.status !== 'paid') {
        return { success: false, error: 'Order is not paid and cannot be refunded' }
      }

      // Check refund policy
      const refundPolicy = order.events.refund_policy || {}
      if (refundPolicy.allowed === false) {
        return { success: false, error: 'This event does not allow refunds' }
      }

      // Check refund deadline
      const refundDeadline = refundPolicy.deadline
      if (refundDeadline && new Date() > new Date(refundDeadline)) {
        return { success: false, error: 'Refund deadline has passed' }
      }

      // Calculate refund amount based on policy
      let refundAmount = validatedData.refundAmount
      const originalAmount = order.total_amount

      if (validatedData.refundType === 'full') {
        refundAmount = originalAmount
      } else if (validatedData.refundType === 'processing_fee_only') {
        refundAmount = refundPolicy.processing_fee || 0
      } else if (validatedData.refundType === 'partial') {
        // Apply refund policy percentage if specified
        if (refundPolicy.refund_percentage) {
          refundAmount = originalAmount * (refundPolicy.refund_percentage / 100)
        }
      }

      // Apply refund fees
      if (refundPolicy.refund_fee) {
        refundAmount = Math.max(0, refundAmount - refundPolicy.refund_fee)
      }

      // Ensure refund doesn't exceed original amount
      refundAmount = Math.min(refundAmount, originalAmount)

      // Create refund record
      const { data: refund, error: refundError } = await supabase
        .from('refunds')
        .insert({
          order_id: validatedData.orderId,
          refund_amount: refundAmount,
          refund_currency: order.currency,
          refund_type: validatedData.refundType,
          reason: validatedData.reason,
          status: 'pending',
          refund_fee: refundPolicy.refund_fee || 0,
          processing_fee: refundPolicy.processing_fee || 0
        })
        .select()
        .single()

      if (refundError) {
        return { success: false, error: 'Failed to create refund record' }
      }

      // Process refund with payment provider
      const refundResult = await this.processPaymentRefund(
        order.payment_provider,
        order.payment_reference,
        refundAmount,
        order.currency,
        refund.id
      )

      if (!refundResult.success) {
        // Update refund status to failed
        await supabase
          .from('refunds')
          .update({ status: 'failed', error_message: refundResult.error })
          .eq('id', refund.id)

        return { success: false, error: refundResult.error }
      }

      // Update refund record with provider reference
      await supabase
        .from('refunds')
        .update({
          status: 'completed',
          refund_reference: refundResult.refundReference,
          processed_at: new Date().toISOString()
        })
        .eq('id', refund.id)

      // Update order status
      await supabase
        .from('orders')
        .update({
          status: 'refunded',
          refund_amount: refundAmount
        })
        .eq('id', validatedData.orderId)

      // Update ticket statuses if specific tickets are being refunded
      if (validatedData.ticketIds && validatedData.ticketIds.length > 0) {
        await supabase
          .from('tickets')
          .update({ status: 'refunded' })
          .in('id', validatedData.ticketIds)
      } else {
        // Refund all tickets
        await supabase
          .from('tickets')
          .update({ status: 'refunded' })
          .eq('order_id', validatedData.orderId)
      }

      // Send refund confirmation email
      if (validatedData.notifyCustomer) {
        await this.sendRefundConfirmationEmail(
          order.customer_email,
          order.customer_name,
          order.events.title,
          refundAmount,
          order.currency,
          validatedData.reason,
          refund.id
        )
      }

      return {
        success: true,
        refundId: refund.id,
        refundReference: refundResult.refundReference,
        refundAmount
      }
    } catch (error) {
      console.error('Refund processing failed:', error)
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      }
    }
  }

  static async createRefundRequest(data: RefundRequestData): Promise<RefundRequestResult> {
    try {
      // Validate input
      const validatedData = RefundRequestSchema.parse(data)

      // Fetch order data
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .select(`
          *,
          events(title, start_date, refund_policy)
        `)
        .eq('id', validatedData.orderId)
        .single()

      if (orderError || !order) {
        return { success: false, error: 'Order not found' }
      }

      // Check refund policy
      const refundPolicy = order.events.refund_policy || {}
      if (refundPolicy.allowed === false) {
        return { success: false, error: 'This event does not allow refunds' }
      }

      // Check refund deadline
      const refundDeadline = refundPolicy.deadline
      if (refundDeadline && new Date() > new Date(refundDeadline)) {
        return { success: false, error: 'Refund deadline has passed' }
      }

      // Create refund request
      const { data: refundRequest, error: requestError } = await supabase
        .from('refund_requests')
        .insert({
          order_id: validatedData.orderId,
          customer_email: validatedData.customerEmail,
          customer_name: validatedData.customerName,
          requested_amount: validatedData.requestedAmount || order.total_amount,
          refund_type: validatedData.refundType,
          reason: validatedData.reason,
          status: 'pending',
          ticket_ids: validatedData.ticketIds || []
        })
        .select()
        .single()

      if (requestError) {
        return { success: false, error: 'Failed to create refund request' }
      }

      // Notify organizers about refund request
      await this.notifyOrganizersRefundRequest(refundRequest.id, order.events.title)

      return {
        success: true,
        requestId: refundRequest.id
      }
    } catch (error) {
      console.error('Refund request creation failed:', error)
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      }
    }
  }

  static async getRefundRequests(orderId?: string) {
    let query = supabase
      .from('refund_requests')
      .select(`
        *,
        orders(
          order_number,
          customer_name,
          customer_email,
          total_amount,
          currency,
          events(title, start_date)
        )
      `)
      .order('created_at', { ascending: false })

    if (orderId) {
      query = query.eq('order_id', orderId)
    }

    const { data, error } = await query

    if (error) {
      throw new Error(`Failed to fetch refund requests: ${error.message}`)
    }

    return data
  }

  static async getRefunds(orderId?: string) {
    let query = supabase
      .from('refunds')
      .select(`
        *,
        orders(
          order_number,
          customer_name,
          customer_email,
          total_amount,
          currency,
          events(title, start_date)
        )
      `)
      .order('created_at', { ascending: false })

    if (orderId) {
      query = query.eq('order_id', orderId)
    }

    const { data, error } = await query

    if (error) {
      throw new Error(`Failed to fetch refunds: ${error.message}`)
    }

    return data
  }

  private static async processPaymentRefund(
    paymentProvider: string,
    paymentReference: string,
    amount: number,
    currency: string,
    refundId: string
  ): Promise<{ success: boolean; refundReference?: string; error?: string }> {
    try {
      switch (paymentProvider) {
        case 'paystack':
          return await this.processPaystackRefund(paymentReference, amount, currency, refundId)
        
        case 'flutterwave':
          return await this.processFlutterwaveRefund(paymentReference, amount, currency, refundId)
        
        case 'stripe':
          return await this.processStripeRefund(paymentReference, amount, currency, refundId)
        
        default:
          return { success: false, error: 'Unsupported payment provider' }
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Refund processing failed'
      }
    }
  }

  private static async processPaystackRefund(
    paymentReference: string,
    amount: number,
    currency: string,
    refundId: string
  ): Promise<{ success: boolean; refundReference?: string; error?: string }> {
    try {
      const response = await fetch('https://api.paystack.co/refund', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          transaction: paymentReference,
          amount: amount * 100, // Paystack amounts are in kobo/pesewas
          currency: currency,
          customer_note: `Refund for order ${refundId}`,
          merchant_note: `Refund processed via Dig-It Ticketing`
        })
      })

      const result = await response.json()

      if (result.status) {
        return {
          success: true,
          refundReference: result.data.reference
        }
      } else {
        return {
          success: false,
          error: result.message || 'Paystack refund failed'
        }
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Paystack refund request failed'
      }
    }
  }

  private static async processFlutterwaveRefund(
    paymentReference: string,
    amount: number,
    currency: string,
    refundId: string
  ): Promise<{ success: boolean; refundReference?: string; error?: string }> {
    try {
      const response = await fetch('https://api.flutterwave.com/v3/transactions/refund', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.FLUTTERWAVE_SECRET_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          tx_ref: paymentReference,
          amount: amount,
          currency: currency,
          comment: `Refund for order ${refundId}`
        })
      })

      const result = await response.json()

      if (result.status === 'success') {
        return {
          success: true,
          refundReference: result.data.flw_ref
        }
      } else {
        return {
          success: false,
          error: result.message || 'Flutterwave refund failed'
        }
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Flutterwave refund request failed'
      }
    }
  }

  private static async processStripeRefund(
    paymentReference: string,
    amount: number,
    currency: string,
    refundId: string
  ): Promise<{ success: boolean; refundReference?: string; error?: string }> {
    try {
      const response = await fetch('https://api.stripe.com/v1/refunds', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.STRIPE_SECRET_KEY}`,
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: new URLSearchParams({
          payment_intent: paymentReference,
          amount: Math.round(amount * 100), // Stripe amounts are in cents
          reason: 'requested_by_customer',
          metadata: JSON.stringify({
            refund_id: refundId,
            source: 'dig_it_ticketing'
          })
        })
      })

      const result = await response.json()

      if (result.id) {
        return {
          success: true,
          refundReference: result.id
        }
      } else {
        return {
          success: false,
          error: result.error?.message || 'Stripe refund failed'
        }
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Stripe refund request failed'
      }
    }
  }

  private static async sendRefundConfirmationEmail(
    customerEmail: string,
    customerName: string,
    eventTitle: string,
    refundAmount: number,
    currency: string,
    reason: string,
    refundId: string
  ) {
    // This would use the EmailService to send refund confirmation
    console.log(`Sending refund confirmation to ${customerEmail}`)
  }

  private static async notifyOrganizersRefundRequest(
    requestId: string,
    eventTitle: string
  ) {
    // This would notify event organizers about new refund requests
    console.log(`Notifying organizers about refund request ${requestId} for ${eventTitle}`)
  }
}

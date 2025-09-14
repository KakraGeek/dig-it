import { createClient } from '@/lib/supabase/server'
import { CreateOrderDTO } from '@/lib/schemas'

export interface PaystackPaymentResult {
  success: boolean
  paymentUrl?: string
  reference?: string
  error?: string
}

export interface PaystackWebhookData {
  event: string
  data: {
    reference: string
    status: string
    amount: number
    currency: string
    customer: {
      email: string
      name?: string
    }
    metadata?: {
      order_id?: string
      event_id?: string
    }
  }
}

export async function initializePaystackPayment(orderData: CreateOrderDTO): Promise<PaystackPaymentResult> {
  const supabase = createClient()
  
  try {
    // Create order first
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({
        event_id: orderData.event_id,
        attendee_id: orderData.ticket_items[0].attendee_data.email, // Using email as attendee_id for now
        total_amount: calculateTotalAmount(orderData),
        currency: 'GHS',
        payment_provider: 'paystack',
        status: 'pending',
        customer_name: orderData.customer_name,
        customer_email: orderData.customer_email,
        customer_phone: orderData.customer_phone,
        ticket_details: orderData.ticket_items.reduce((acc, item) => {
          acc[item.ticket_type_id] = item.quantity
          return acc
        }, {} as Record<string, number>)
      })
      .select()
      .single()

    if (orderError || !order) {
      return { success: false, error: 'Failed to create order' }
    }

    // Initialize Paystack payment
    const paystackResponse = await fetch('https://api.paystack.co/transaction/initialize', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: orderData.customer_email,
        amount: Math.round(calculateTotalAmount(orderData) * 100), // Convert to kobo (cents)
        currency: 'GHS',
        reference: order.id,
        metadata: {
          order_id: order.id,
          event_id: orderData.event_id,
          customer_name: orderData.customer_name,
          customer_phone: orderData.customer_phone
        },
        callback_url: `${process.env.NEXT_PUBLIC_APP_URL}/checkout/${order.id}/callback`,
        channels: ['card', 'bank', 'ussd', 'qr', 'mobile_money', 'bank_transfer']
      })
    })

    const paystackData = await paystackResponse.json()

    if (!paystackData.status) {
      return { success: false, error: paystackData.message || 'Payment initialization failed' }
    }

    // Update order with payment reference
    await supabase
      .from('orders')
      .update({ 
        payment_reference: paystackData.data.reference,
        payment_data: paystackData.data
      })
      .eq('id', order.id)

    return {
      success: true,
      paymentUrl: paystackData.data.authorization_url,
      reference: paystackData.data.reference
    }
  } catch (error: any) {
    console.error('Paystack payment error:', error)
    return { success: false, error: error.message }
  }
}

export async function verifyPaystackPayment(reference: string): Promise<PaystackPaymentResult> {
  try {
    const response = await fetch(`https://api.paystack.co/transaction/verify/${reference}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        'Content-Type': 'application/json'
      }
    })

    const data = await response.json()

    if (!data.status) {
      return { success: false, error: data.message || 'Payment verification failed' }
    }

    return {
      success: data.data.status === 'success',
      reference: data.data.reference
    }
  } catch (error: any) {
    console.error('Paystack verification error:', error)
    return { success: false, error: error.message }
  }
}

export async function processPaystackWebhook(webhookData: PaystackWebhookData): Promise<{ success: boolean; error?: string }> {
  const supabase = createClient()
  
  try {
    const { reference, status, amount, metadata } = webhookData.data

    if (!metadata?.order_id) {
      return { success: false, error: 'Missing order_id in metadata' }
    }

    // Get order
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .select('*')
      .eq('id', metadata.order_id)
      .single()

    if (orderError || !order) {
      return { success: false, error: 'Order not found' }
    }

    if (status === 'success') {
      // Update order status
      const { error: updateError } = await supabase
        .from('orders')
        .update({
          status: 'paid',
          payment_status: 'successful',
          payment_data: webhookData.data
        })
        .eq('id', order.id)

      if (updateError) {
        return { success: false, error: updateError.message }
      }

      // Generate tickets
      await generateTicketsForOrder(order.id)
    } else {
      // Update order status to failed
      await supabase
        .from('orders')
        .update({
          status: 'failed',
          payment_status: status,
          payment_data: webhookData.data
        })
        .eq('id', order.id)
    }

    return { success: true }
  } catch (error: any) {
    console.error('Webhook processing error:', error)
    return { success: false, error: error.message }
  }
}

function calculateTotalAmount(orderData: CreateOrderDTO): number {
  // This would need to fetch ticket prices from the database
  // For now, return a placeholder calculation
  return orderData.ticket_items.reduce((total, item) => {
    // Assuming each ticket costs 50 GHS for now
    return total + (item.quantity * 50)
  }, 0)
}

async function generateTicketsForOrder(orderId: string): Promise<void> {
  const supabase = createClient()
  
  try {
    // Get order details
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .select(`
        *,
        events (
          *,
          ticket_types (
            id,
            name,
            price,
            description
          )
        )
      `)
      .eq('id', orderId)
      .single()

    if (orderError || !order) {
      throw new Error('Order not found')
    }

    const ticketDetails = order.ticket_details as Record<string, number>

    // Generate tickets for each ticket type
    for (const [ticketTypeId, quantity] of Object.entries(ticketDetails)) {
      if (quantity <= 0) continue

      const ticketType = order.events.ticket_types.find((tt: any) => tt.id === ticketTypeId)
      if (!ticketType) continue

      // Generate individual tickets
      for (let i = 0; i < quantity; i++) {
        const ticketId = crypto.randomUUID()
        const ticketNumber = `TKT-${Date.now()}-${Math.random().toString(36).substr(2, 8).toUpperCase()}`
        const qrCode = `QR-${ticketId}`
        
        const qrPayload = {
          ticket_id: ticketId,
          ticket_number: ticketNumber,
          event_id: order.event_id,
          attendee_id: order.attendee_id,
          ticket_type_id: ticketTypeId,
          order_id: orderId,
          created_at: new Date().toISOString()
        }

        // Create ticket record
        await supabase
          .from('tickets')
          .insert({
            id: ticketId,
            order_id: orderId,
            ticket_type_id: ticketTypeId,
            attendee_id: order.attendee_id,
            ticket_number: ticketNumber,
            qr_code: qrCode,
            qr_payload: qrPayload,
            status: 'active',
            custom_data: {
              attendee_name: order.customer_name,
              attendee_email: order.customer_email,
              attendee_phone: order.customer_phone
            }
          })
      }
    }
  } catch (error) {
    console.error('Error generating tickets:', error)
    throw error
  }
}

export function verifyPaystackSignature(payload: string, signature: string): boolean {
  const crypto = require('crypto')
  const secret = process.env.PAYSTACK_WEBHOOK_SECRET || ''
  
  const hash = crypto
    .createHmac('sha512', secret)
    .update(payload)
    .digest('hex')
  
  return hash === signature
}

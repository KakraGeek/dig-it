import { createClient } from '@supabase/supabase-js'
import { z } from 'zod'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

// Validation schemas
const TransferTicketSchema = z.object({
  ticketId: z.string().uuid(),
  newAttendeeName: z.string().min(1, 'Attendee name is required'),
  newAttendeeEmail: z.string().email('Valid email is required'),
  newAttendeePhone: z.string().optional(),
  reason: z.string().optional(),
  notifyOriginalOwner: z.boolean().default(true)
})

const CancelTicketSchema = z.object({
  ticketId: z.string().uuid(),
  reason: z.string().min(1, 'Cancellation reason is required'),
  refundAmount: z.number().min(0).optional(),
  notifyAttendee: z.boolean().default(true)
})

export type TransferTicketData = z.infer<typeof TransferTicketSchema>
export type CancelTicketData = z.infer<typeof CancelTicketSchema>

export interface TicketTransferResult {
  success: boolean
  transferId?: string
  error?: string
  newTicketNumber?: string
}

export interface TicketCancellationResult {
  success: boolean
  cancellationId?: string
  error?: string
  refundAmount?: number
}

export class TicketManagementService {
  static async transferTicket(data: TransferTicketData): Promise<TicketTransferResult> {
    try {
      // Validate input
      const validatedData = TransferTicketSchema.parse(data)

      // Start transaction
      const { data: ticket, error: ticketError } = await supabase
        .from('tickets')
        .select(`
          *,
          orders(customer_name, customer_email, customer_phone, total_amount, currency),
          ticket_types(name, price, currency),
          events(title, start_date, transfer_policy)
        `)
        .eq('id', validatedData.ticketId)
        .single()

      if (ticketError || !ticket) {
        return { success: false, error: 'Ticket not found' }
      }

      // Check if ticket is transferable
      if (ticket.status !== 'active') {
        return { success: false, error: 'Ticket is not active and cannot be transferred' }
      }

      // Check event transfer policy
      const event = ticket.events
      if (event.transfer_policy === 'no_transfers') {
        return { success: false, error: 'This event does not allow ticket transfers' }
      }

      // Check if transfer deadline has passed
      const transferDeadline = event.transfer_policy?.deadline
      if (transferDeadline && new Date() > new Date(transferDeadline)) {
        return { success: false, error: 'Transfer deadline has passed' }
      }

      // Create transfer record
      const { data: transfer, error: transferError } = await supabase
        .from('ticket_transfers')
        .insert({
          ticket_id: validatedData.ticketId,
          original_attendee_name: ticket.orders.customer_name,
          original_attendee_email: ticket.orders.customer_email,
          new_attendee_name: validatedData.newAttendeeName,
          new_attendee_email: validatedData.newAttendeeEmail,
          new_attendee_phone: validatedData.newAttendeePhone,
          reason: validatedData.reason,
          status: 'pending',
          transfer_fee: event.transfer_policy?.fee || 0
        })
        .select()
        .single()

      if (transferError) {
        return { success: false, error: 'Failed to create transfer record' }
      }

      // Update ticket with new attendee information
      const { error: updateError } = await supabase
        .from('tickets')
        .update({
          status: 'transferred',
          transferred_to: validatedData.newAttendeeEmail, // Using email as identifier
          transferred_at: new Date().toISOString(),
          custom_data: {
            ...ticket.custom_data,
            transfer_id: transfer.id,
            original_owner: ticket.orders.customer_name,
            transfer_reason: validatedData.reason
          }
        })
        .eq('id', validatedData.ticketId)

      if (updateError) {
        return { success: false, error: 'Failed to update ticket' }
      }

      // Create new ticket record for the new attendee
      const { data: newTicket, error: newTicketError } = await supabase
        .from('tickets')
        .insert({
          order_id: ticket.order_id,
          ticket_type_id: ticket.ticket_type_id,
          attendee_id: null, // Will be set when new attendee registers
          ticket_number: `${ticket.ticket_number}-T${transfer.id}`,
          qr_code: ticket.qr_code, // Keep same QR code
          qr_payload: ticket.qr_payload,
          status: 'active',
          custom_data: {
            transferred_from: ticket.orders.customer_email,
            transfer_id: transfer.id,
            new_attendee_name: validatedData.newAttendeeName,
            new_attendee_email: validatedData.newAttendeeEmail,
            new_attendee_phone: validatedData.newAttendeePhone
          }
        })
        .select()
        .single()

      if (newTicketError) {
        return { success: false, error: 'Failed to create new ticket' }
      }

      // Update transfer record with new ticket ID
      await supabase
        .from('ticket_transfers')
        .update({
          new_ticket_id: newTicket.id,
          status: 'completed'
        })
        .eq('id', transfer.id)

      // Send notification emails if requested
      if (validatedData.notifyOriginalOwner) {
        await this.sendTransferNotificationEmail(
          ticket.orders.customer_email,
          ticket.orders.customer_name,
          validatedData.newAttendeeName,
          event.title,
          transfer.id
        )
      }

      await this.sendTransferConfirmationEmail(
        validatedData.newAttendeeEmail,
        validatedData.newAttendeeName,
        event.title,
        newTicket.ticket_number,
        transfer.id
      )

      return {
        success: true,
        transferId: transfer.id,
        newTicketNumber: newTicket.ticket_number
      }
    } catch (error) {
      console.error('Ticket transfer failed:', error)
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      }
    }
  }

  static async cancelTicket(data: CancelTicketData): Promise<TicketCancellationResult> {
    try {
      // Validate input
      const validatedData = CancelTicketSchema.parse(data)

      // Fetch ticket data
      const { data: ticket, error: ticketError } = await supabase
        .from('tickets')
        .select(`
          *,
          orders(customer_name, customer_email, total_amount, currency, payment_provider, payment_reference),
          ticket_types(name, price, currency),
          events(title, start_date, cancellation_policy)
        `)
        .eq('id', validatedData.ticketId)
        .single()

      if (ticketError || !ticket) {
        return { success: false, error: 'Ticket not found' }
      }

      // Check if ticket can be cancelled
      if (ticket.status !== 'active') {
        return { success: false, error: 'Ticket is not active and cannot be cancelled' }
      }

      // Check cancellation policy
      const event = ticket.events
      const cancellationPolicy = event.cancellation_policy || {}
      
      if (cancellationPolicy.allowed === false) {
        return { success: false, error: 'This event does not allow ticket cancellations' }
      }

      // Check cancellation deadline
      const cancellationDeadline = cancellationPolicy.deadline
      if (cancellationDeadline && new Date() > new Date(cancellationDeadline)) {
        return { success: false, error: 'Cancellation deadline has passed' }
      }

      // Calculate refund amount
      let refundAmount = validatedData.refundAmount || ticket.ticket_types.price
      
      if (cancellationPolicy.refund_percentage) {
        refundAmount = ticket.ticket_types.price * (cancellationPolicy.refund_percentage / 100)
      }

      if (cancellationPolicy.cancellation_fee) {
        refundAmount = Math.max(0, refundAmount - cancellationPolicy.cancellation_fee)
      }

      // Create cancellation record
      const { data: cancellation, error: cancellationError } = await supabase
        .from('ticket_cancellations')
        .insert({
          ticket_id: validatedData.ticketId,
          attendee_name: ticket.orders.customer_name,
          attendee_email: ticket.orders.customer_email,
          reason: validatedData.reason,
          refund_amount: refundAmount,
          refund_currency: ticket.ticket_types.currency,
          status: 'pending',
          cancellation_fee: cancellationPolicy.cancellation_fee || 0
        })
        .select()
        .single()

      if (cancellationError) {
        return { success: false, error: 'Failed to create cancellation record' }
      }

      // Update ticket status
      const { error: updateError } = await supabase
        .from('tickets')
        .update({
          status: 'cancelled',
          custom_data: {
            ...ticket.custom_data,
            cancellation_id: cancellation.id,
            cancellation_reason: validatedData.reason,
            refund_amount: refundAmount
          }
        })
        .eq('id', validatedData.ticketId)

      if (updateError) {
        return { success: false, error: 'Failed to update ticket status' }
      }

      // Process refund if applicable
      if (refundAmount > 0 && ticket.orders.payment_provider && ticket.orders.payment_reference) {
        const refundResult = await this.processRefund(
          ticket.orders.payment_provider,
          ticket.orders.payment_reference,
          refundAmount,
          ticket.ticket_types.currency,
          cancellation.id
        )

        if (refundResult.success) {
          await supabase
            .from('ticket_cancellations')
            .update({
              status: 'refunded',
              refund_reference: refundResult.refundReference
            })
            .eq('id', cancellation.id)
        }
      }

      // Send cancellation confirmation email
      if (validatedData.notifyAttendee) {
        await this.sendCancellationConfirmationEmail(
          ticket.orders.customer_email,
          ticket.orders.customer_name,
          event.title,
          refundAmount,
          ticket.ticket_types.currency,
          validatedData.reason,
          cancellation.id
        )
      }

      return {
        success: true,
        cancellationId: cancellation.id,
        refundAmount
      }
    } catch (error) {
      console.error('Ticket cancellation failed:', error)
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      }
    }
  }

  static async getTicketTransfers(ticketId: string) {
    const { data, error } = await supabase
      .from('ticket_transfers')
      .select('*')
      .eq('ticket_id', ticketId)
      .order('created_at', { ascending: false })

    if (error) {
      throw new Error(`Failed to fetch transfers: ${error.message}`)
    }

    return data
  }

  static async getTicketCancellations(ticketId: string) {
    const { data, error } = await supabase
      .from('ticket_cancellations')
      .select('*')
      .eq('ticket_id', ticketId)
      .order('created_at', { ascending: false })

    if (error) {
      throw new Error(`Failed to fetch cancellations: ${error.message}`)
    }

    return data
  }

  private static async processRefund(
    paymentProvider: string,
    paymentReference: string,
    amount: number,
    currency: string,
    cancellationId: string
  ): Promise<{ success: boolean; refundReference?: string; error?: string }> {
    try {
      // This would integrate with the actual payment provider APIs
      // For now, we'll simulate the refund process
      
      switch (paymentProvider) {
        case 'paystack':
          // Implement Paystack refund API call
          return { success: true, refundReference: `ref_${cancellationId}_${Date.now()}` }
        
        case 'flutterwave':
          // Implement Flutterwave refund API call
          return { success: true, refundReference: `ref_${cancellationId}_${Date.now()}` }
        
        case 'stripe':
          // Implement Stripe refund API call
          return { success: true, refundReference: `ref_${cancellationId}_${Date.now()}` }
        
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

  private static async sendTransferNotificationEmail(
    originalOwnerEmail: string,
    originalOwnerName: string,
    newAttendeeName: string,
    eventTitle: string,
    transferId: string
  ) {
    // This would use the EmailService to send transfer notification
    console.log(`Sending transfer notification to ${originalOwnerEmail}`)
  }

  private static async sendTransferConfirmationEmail(
    newAttendeeEmail: string,
    newAttendeeName: string,
    eventTitle: string,
    ticketNumber: string,
    transferId: string
  ) {
    // This would use the EmailService to send transfer confirmation
    console.log(`Sending transfer confirmation to ${newAttendeeEmail}`)
  }

  private static async sendCancellationConfirmationEmail(
    attendeeEmail: string,
    attendeeName: string,
    eventTitle: string,
    refundAmount: number,
    currency: string,
    reason: string,
    cancellationId: string
  ) {
    // This would use the EmailService to send cancellation confirmation
    console.log(`Sending cancellation confirmation to ${attendeeEmail}`)
  }
}

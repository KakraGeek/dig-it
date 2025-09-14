'use server'

import { createClient } from '@/lib/supabase/server'
import { PaystackService } from '@/lib/payments/paystack'
import { generateAndStoreQRCode } from '@/lib/qr'
import { generateAndStoreTicketPDF } from '@/lib/pdf'
import { z } from 'zod'

const createOrderSchema = z.object({
  event_id: z.string().uuid(),
  ticket_items: z.array(z.object({
    ticket_type_id: z.string().uuid(),
    quantity: z.coerce.number().min(1),
    attendee_data: z.object({
      full_name: z.string().min(1),
      email: z.string().email(),
      phone: z.string().optional(),
    })
  })).min(1),
  payment_provider: z.enum(['paystack', 'flutterwave', 'stripe']),
})

export async function createOrder(formData: FormData) {
  const supabase = createClient()
  
  // Get current user
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  
  if (authError || !user) {
    throw new Error('Unauthorized')
  }

  // Parse form data
  const eventId = formData.get('event_id') as string
  const ticketTypeId = formData.get('ticket_type_id') as string
  const quantity = parseInt(formData.get('quantity') as string)
  const attendeeName = formData.get('attendee_name') as string
  const attendeeEmail = formData.get('attendee_email') as string
  const attendeePhone = formData.get('attendee_phone') as string
  const paymentProvider = formData.get('payment_provider') as string

  const validatedData = createOrderSchema.parse({
    event_id: eventId,
    ticket_items: [{
      ticket_type_id: ticketTypeId,
      quantity: quantity,
      attendee_data: {
        full_name: attendeeName,
        email: attendeeEmail,
        phone: attendeePhone,
      }
    }],
    payment_provider: paymentProvider,
  })

  // Get ticket type details
  const { data: ticketType, error: ticketTypeError } = await supabase
    .from('ticket_types')
    .select('*')
    .eq('id', ticketTypeId)
    .single()

  if (ticketTypeError || !ticketType) {
    throw new Error('Ticket type not found')
  }

  // Check availability
  if (ticketType.quantity_available < quantity) {
    throw new Error('Not enough tickets available')
  }

  // Generate order number
  const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`

  // Calculate total amount
  const totalAmount = ticketType.price * quantity

  // Create order
  const { data: order, error: orderError } = await supabase
    .from('orders')
    .insert({
      event_id: eventId,
      attendee_id: user.id,
      order_number: orderNumber,
      status: 'pending',
      total_amount: totalAmount,
      currency: ticketType.currency,
      payment_provider: paymentProvider,
      billing_info: {
        name: attendeeName,
        email: attendeeEmail,
        phone: attendeePhone,
      }
    })
    .select()
    .single()

  if (orderError) {
    console.error('Error creating order:', orderError)
    throw new Error('Failed to create order')
  }

  // Initialize payment
  const paystackService = new PaystackService()
  
  try {
    const paymentResponse = await paystackService.initializePayment({
      email: attendeeEmail,
      amount: totalAmount,
      currency: ticketType.currency,
      reference: orderNumber,
      metadata: {
        order_id: order.id,
        event_id: eventId,
        ticket_type_id: ticketTypeId,
        quantity: quantity,
      },
      callback_url: `${process.env.NEXT_PUBLIC_SITE_URL}/api/webhooks/paystack`,
      return_url: `${process.env.NEXT_PUBLIC_SITE_URL}/orders/${order.id}/success`,
    })

    // Update order with payment reference
    await supabase
      .from('orders')
      .update({
        payment_reference: paymentResponse.data.reference,
        payment_data: paymentResponse.data
      })
      .eq('id', order.id)

    return {
      orderId: order.id,
      paymentUrl: paymentResponse.data.authorization_url,
    }
  } catch (error) {
    console.error('Payment initialization failed:', error)
    throw new Error('Failed to initialize payment')
  }
}

export async function confirmPayment(orderId: string, paymentData: any) {
  const supabase = createClient()

  // Update order status
  const { error: updateError } = await supabase
    .from('orders')
    .update({
      status: 'paid',
      payment_status: paymentData.status,
      payment_data: paymentData
    })
    .eq('id', orderId)

  if (updateError) {
    console.error('Error updating order:', updateError)
    throw new Error('Failed to update order')
  }

  // Generate tickets
  const { data: order } = await supabase
    .from('orders')
    .select(`
      *,
      event:events(*),
      ticket_types:ticket_types(*)
    `)
    .eq('id', orderId)
    .single()

  if (!order) {
    throw new Error('Order not found')
  }

  // Generate tickets for each item
  for (const item of order.ticket_items || []) {
    for (let i = 0; i < item.quantity; i++) {
      const ticketNumber = `TKT-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`
      
      // Generate QR code
      const { qrCode, payload } = await generateAndStoreQRCode(
        crypto.randomUUID(),
        order.event_id,
        ticketNumber,
        order.attendee_id
      )

      // Create ticket
      const { data: ticket, error: ticketError } = await supabase
        .from('tickets')
        .insert({
          order_id: orderId,
          ticket_type_id: item.ticket_type_id,
          attendee_id: order.attendee_id,
          ticket_number: ticketNumber,
          qr_code: qrCode,
          qr_payload: payload,
          custom_data: {
            attendee_name: order.billing_info.name,
            attendee_email: order.billing_info.email,
            attendee_phone: order.billing_info.phone,
          }
        })
        .select()
        .single()

      if (ticketError) {
        console.error('Error creating ticket:', ticketError)
        continue
      }

      // Generate PDF
      try {
        await generateAndStoreTicketPDF({
          ticketId: ticket.id,
          ticketNumber: ticketNumber,
          eventTitle: order.event.title,
          eventDate: new Date(order.event.start_date).toLocaleDateString(),
          eventVenue: order.event.venue_name,
          attendeeName: order.billing_info.name,
          attendeeEmail: order.billing_info.email,
          ticketType: order.ticket_types.name,
          price: order.ticket_types.price,
          currency: order.ticket_types.currency,
          qrCode: qrCode,
          organizerName: 'Event Organizer', // TODO: Get from organizer
          primaryColor: order.event.primary_color,
          secondaryColor: order.event.secondary_color,
        })
      } catch (error) {
        console.error('Error generating PDF:', error)
      }
    }
  }

  return { success: true }
}

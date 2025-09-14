import { createClient } from '@/lib/supabase/server'
import { generateQRCode } from '@/lib/qr'
import { generateTicketPDF } from '@/lib/pdf'
import { CreateOrderDTO, TicketItemDTO } from '@/lib/schemas'

export interface TicketGenerationResult {
  success: boolean
  tickets: Array<{
    id: string
    ticket_number: string
    qr_code: string
    qr_payload: any
    attendee_data: any
  }>
  error?: string
}

export async function generateTicketsForOrder(orderId: string): Promise<TicketGenerationResult> {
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
      return { success: false, tickets: [], error: 'Order not found' }
    }

    if (order.status !== 'paid') {
      return { success: false, tickets: [], error: 'Order not paid' }
    }

    const tickets = []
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
        const qrCode = await generateQRCode(ticketId)
        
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
        const { data: ticket, error: ticketError } = await supabase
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
          .select()
          .single()

        if (ticketError) {
          console.error('Error creating ticket:', ticketError)
          continue
        }

        tickets.push({
          id: ticket.id,
          ticket_number: ticket.ticket_number,
          qr_code: ticket.qr_code,
          qr_payload: ticket.qr_payload,
          attendee_data: {
            name: order.customer_name,
            email: order.customer_email,
            phone: order.customer_phone
          }
        })
      }
    }

    // Generate PDF tickets and upload to storage
    for (const ticket of tickets) {
      try {
        const pdfBuffer = await generateTicketPDF({
          ticketNumber: ticket.ticket_number,
          qrCode: ticket.qr_code,
          eventTitle: order.events.title,
          eventDate: order.events.start_date,
          venueName: order.events.venue_name,
          attendeeName: ticket.attendee_data.name,
          ticketPrice: order.events.ticket_types.find((tt: any) => 
            tickets.some(t => t.qr_payload.ticket_type_id === tt.id)
          )?.price || 0
        })

        // Upload PDF to Supabase Storage
        const fileName = `tickets/${orderId}/${ticket.ticket_number}.pdf`
        const { error: uploadError } = await supabase.storage
          .from('ticket-pdfs')
          .upload(fileName, pdfBuffer, {
            contentType: 'application/pdf',
            upsert: true
          })

        if (uploadError) {
          console.error('Error uploading PDF:', uploadError)
        }
      } catch (error) {
        console.error('Error generating PDF:', error)
      }
    }

    return { success: true, tickets }
  } catch (error: any) {
    console.error('Error generating tickets:', error)
    return { success: false, tickets: [], error: error.message }
  }
}

export async function getTicketByQRCode(qrCode: string) {
  const supabase = createClient()
  
  const { data: ticket, error } = await supabase
    .from('tickets')
    .select(`
      *,
      orders (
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
      ),
      ticket_types (
        *
      )
    `)
    .eq('qr_code', qrCode)
    .single()

  if (error || !ticket) {
    return { success: false, ticket: null, error: 'Ticket not found' }
  }

  return { success: true, ticket }
}

export async function validateTicketForCheckIn(ticketId: string) {
  const supabase = createClient()
  
  // Check if ticket exists and is active
  const { data: ticket, error } = await supabase
    .from('tickets')
    .select(`
      *,
      orders (
        events (
          start_date,
          end_date,
          status
        )
      )
    `)
    .eq('id', ticketId)
    .single()

  if (error || !ticket) {
    return { valid: false, reason: 'Ticket not found' }
  }

  // Check if ticket is active
  if (ticket.status !== 'active') {
    return { valid: false, reason: 'Ticket already used or cancelled' }
  }

  // Check if event is still active
  if (ticket.orders.events.status !== 'published') {
    return { valid: false, reason: 'Event is not active' }
  }

  // Check if event date has passed
  const now = new Date()
  const eventEndDate = new Date(ticket.orders.events.end_date)
  if (now > eventEndDate) {
    return { valid: false, reason: 'Event has ended' }
  }

  return { valid: true }
}

export async function processCheckIn(ticketId: string, deviceInfo: any, staffId?: string) {
  const supabase = createClient()
  
  try {
    // Validate ticket
    const validation = await validateTicketForCheckIn(ticketId)
    if (!validation.valid) {
      return { success: false, error: validation.reason }
    }

    // Check if already checked in
    const { data: existingCheckIn } = await supabase
      .from('check_ins')
      .select('id')
      .eq('ticket_id', ticketId)
      .single()

    if (existingCheckIn) {
      return { success: false, error: 'Already checked in' }
    }

    // Create check-in record
    const { data: checkIn, error: checkInError } = await supabase
      .from('check_ins')
      .insert({
        ticket_id: ticketId,
        event_id: (await getTicketByQRCode((await supabase
          .from('tickets')
          .select('qr_code')
          .eq('id', ticketId)
          .single()).data?.qr_code || '')).ticket?.orders.events.id,
        checked_in_at: new Date().toISOString(),
        device_info: deviceInfo,
        staff_id: staffId
      })
      .select()
      .single()

    if (checkInError) {
      return { success: false, error: checkInError.message }
    }

    // Update ticket status
    const { error: updateError } = await supabase
      .from('tickets')
      .update({ 
        status: 'used',
        used_at: new Date().toISOString()
      })
      .eq('id', ticketId)

    if (updateError) {
      console.error('Error updating ticket status:', updateError)
    }

    return { success: true, checkIn }
  } catch (error: any) {
    console.error('Error processing check-in:', error)
    return { success: false, error: error.message }
  }
}

export async function getEventAttendance(eventId: string) {
  const supabase = createClient()
  
  const { data: checkIns, error } = await supabase
    .from('check_ins')
    .select(`
      *,
      tickets (
        ticket_number,
        ticket_types (
          name
        )
      )
    `)
    .eq('event_id', eventId)
    .order('checked_in_at', { ascending: false })

  if (error) {
    return { success: false, attendance: [], error: error.message }
  }

  return { success: true, attendance: checkIns || [] }
}

export async function getTicketPDFUrl(ticketId: string) {
  const supabase = createClient()
  
  const { data: ticket, error } = await supabase
    .from('tickets')
    .select('ticket_number, orders!inner(id)')
    .eq('id', ticketId)
    .single()

  if (error || !ticket) {
    return { success: false, url: null, error: 'Ticket not found' }
  }

  const fileName = `tickets/${ticket.orders.id}/${ticket.ticket_number}.pdf`
  
  const { data: signedUrl } = await supabase.storage
    .from('ticket-pdfs')
    .createSignedUrl(fileName, 3600) // 1 hour expiry

  return { success: true, url: signedUrl?.signedUrl || null }
}

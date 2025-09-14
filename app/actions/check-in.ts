'use server'

import { createClient } from '@/lib/supabase/server'
import { parseQRCodeData, verifyQRCode, isQRCodeExpired, isQRCodeValidForCheckIn } from '@/lib/qr'

export async function processCheckIn(qrData: string, deviceInfo?: any) {
  const supabase = createClient()

  // Parse QR code data
  const payload = parseQRCodeData(qrData)
  if (!payload) {
    throw new Error('Invalid QR code format')
  }

  // Verify QR code signature
  const isValid = await verifyQRCode(payload)
  if (!isValid) {
    throw new Error('Invalid QR code signature')
  }

  // Get ticket details first to get event information
  const { data: ticket, error: ticketError } = await supabase
    .from('tickets')
    .select(`
      *,
      ticket_types:ticket_types(*),
      event:events(*)
    `)
    .eq('id', payload.ticketId)
    .single()

  if (ticketError || !ticket) {
    throw new Error('Ticket not found')
  }

  // Check if QR code is expired based on event timing
  if (isQRCodeExpired(payload, ticket.event.end_date)) {
    throw new Error('QR code has expired (event has ended)')
  }

  // Check if QR code is valid for check-in (event timing)
  if (!isQRCodeValidForCheckIn(payload, ticket.event.start_date, ticket.event.end_date)) {
    throw new Error('QR code is not valid for check-in at this time')
  }

  // Check if ticket is already used
  if (ticket.status === 'used') {
    throw new Error('Ticket already used')
  }

  // Check if ticket is cancelled
  if (ticket.status === 'cancelled') {
    throw new Error('Ticket has been cancelled')
  }

  // Create check-in record
  const { data: checkIn, error: checkInError } = await supabase
    .from('check_ins')
    .insert({
      ticket_id: ticket.id,
      event_id: ticket.event_id,
      device_info: deviceInfo,
      checked_in_at: new Date().toISOString(),
    })
    .select()
    .single()

  if (checkInError) {
    console.error('Error creating check-in:', checkInError)
    throw new Error('Failed to record check-in')
  }

  // Update ticket status
  const { error: updateError } = await supabase
    .from('tickets')
    .update({
      status: 'used',
      used_at: new Date().toISOString()
    })
    .eq('id', ticket.id)

  if (updateError) {
    console.error('Error updating ticket status:', updateError)
  }

  return {
    success: true,
    ticket: {
      id: ticket.id,
      ticketNumber: ticket.ticket_number,
      attendeeName: ticket.custom_data?.attendee_name,
      attendeeEmail: ticket.custom_data?.attendee_email,
      ticketType: ticket.ticket_types.name,
      eventTitle: ticket.event.title,
      checkedInAt: checkIn.checked_in_at,
    }
  }
}

export async function manualCheckIn(ticketId: string, deviceInfo?: any) {
  const supabase = createClient()

  // Get ticket details
  const { data: ticket, error: ticketError } = await supabase
    .from('tickets')
    .select(`
      *,
      ticket_types:ticket_types(*),
      event:events(*)
    `)
    .eq('id', ticketId)
    .single()

  if (ticketError || !ticket) {
    throw new Error('Ticket not found')
  }

  // Check if ticket is already used
  if (ticket.status === 'used') {
    throw new Error('Ticket already used')
  }

  // Check if ticket is cancelled
  if (ticket.status === 'cancelled') {
    throw new Error('Ticket has been cancelled')
  }

  // Create check-in record
  const { data: checkIn, error: checkInError } = await supabase
    .from('check_ins')
    .insert({
      ticket_id: ticket.id,
      event_id: ticket.event_id,
      device_info: deviceInfo,
      checked_in_at: new Date().toISOString(),
    })
    .select()
    .single()

  if (checkInError) {
    console.error('Error creating check-in:', checkInError)
    throw new Error('Failed to record check-in')
  }

  // Update ticket status
  const { error: updateError } = await supabase
    .from('tickets')
    .update({
      status: 'used',
      used_at: new Date().toISOString()
    })
    .eq('id', ticket.id)

  if (updateError) {
    console.error('Error updating ticket status:', updateError)
  }

  return {
    success: true,
    ticket: {
      id: ticket.id,
      ticketNumber: ticket.ticket_number,
      attendeeName: ticket.custom_data?.attendee_name,
      attendeeEmail: ticket.custom_data?.attendee_email,
      ticketType: ticket.ticket_types.name,
      eventTitle: ticket.event.title,
      checkedInAt: checkIn.checked_in_at,
    }
  }
}

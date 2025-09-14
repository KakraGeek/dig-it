import QRCode from 'qrcode'
import { createClient } from '@/lib/supabase/server'

export interface QRPayload {
  ticketId: string
  eventId: string
  ticketNumber: string
  attendeeId: string
  timestamp: number
  signature: string
}

export interface QRCodeOptions {
  width?: number
  margin?: number
  color?: {
    dark?: string
    light?: string
  }
}

/**
 * Generate a cryptographically secure QR code for a ticket
 */
export async function generateQRCode(
  ticketId: string,
  eventId: string,
  ticketNumber: string,
  attendeeId: string,
  options: QRCodeOptions = {}
): Promise<{ qrCode: string; payload: QRPayload }> {
  // Create payload with timestamp and signature
  const timestamp = Date.now()
  const signature = await generateSignature(ticketId, eventId, ticketNumber, attendeeId, timestamp)
  
  const payload: QRPayload = {
    ticketId,
    eventId,
    ticketNumber,
    attendeeId,
    timestamp,
    signature
  }

  // Generate QR code
  const qrCode = await QRCode.toDataURL(JSON.stringify(payload), {
    width: options.width || 256,
    margin: options.margin || 2,
    color: {
      dark: options.color?.dark || '#000000',
      light: options.color?.light || '#FFFFFF'
    },
    errorCorrectionLevel: 'M'
  })

  return { qrCode, payload }
}

/**
 * Verify QR code payload signature
 */
export async function verifyQRCode(payload: QRPayload): Promise<boolean> {
  try {
    const expectedSignature = await generateSignature(
      payload.ticketId,
      payload.eventId,
      payload.ticketNumber,
      payload.attendeeId,
      payload.timestamp
    )
    
    return payload.signature === expectedSignature
  } catch (error) {
    console.error('QR code verification failed:', error)
    return false
  }
}

/**
 * Generate signature for QR code payload
 */
async function generateSignature(
  ticketId: string,
  eventId: string,
  ticketNumber: string,
  attendeeId: string,
  timestamp: number
): Promise<string> {
  const secret = process.env.QR_CODE_SECRET || 'default-secret-change-in-production'
  const data = `${ticketId}:${eventId}:${ticketNumber}:${attendeeId}:${timestamp}`
  
  const encoder = new TextEncoder()
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  )
  
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(data))
  const hashArray = Array.from(new Uint8Array(signature))
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
}

/**
 * Parse QR code data from scanned string
 */
export function parseQRCodeData(qrData: string): QRPayload | null {
  try {
    const payload = JSON.parse(qrData) as QRPayload
    
    // Validate required fields
    if (!payload.ticketId || !payload.eventId || !payload.ticketNumber || !payload.attendeeId || !payload.timestamp || !payload.signature) {
      return null
    }
    
    return payload
  } catch (error) {
    console.error('Failed to parse QR code data:', error)
    return null
  }
}

/**
 * Check if QR code is expired based on event timing, not purchase timing
 */
export function isQRCodeExpired(payload: QRPayload, eventEndDate?: string): boolean {
  const now = Date.now()
  
  // If event has ended, QR code is expired
  if (eventEndDate) {
    const eventEnd = new Date(eventEndDate).getTime()
    if (now > eventEnd) {
      return true
    }
  }
  
  // For security, QR codes expire 7 days after event ends (not 24 hours after purchase)
  const sevenDaysAfterEvent = eventEndDate 
    ? new Date(eventEndDate).getTime() + (7 * 24 * 60 * 60 * 1000)
    : now + (30 * 24 * 60 * 60 * 1000) // Fallback: 30 days from now
  
  return now > sevenDaysAfterEvent
}

/**
 * Check if QR code is valid for check-in (not expired and event is active)
 */
export function isQRCodeValidForCheckIn(payload: QRPayload, eventStartDate: string, eventEndDate: string): boolean {
  const now = Date.now()
  const eventStart = new Date(eventStartDate).getTime()
  const eventEnd = new Date(eventEndDate).getTime()
  
  // QR code is valid if:
  // 1. Event hasn't started yet (for early check-ins)
  // 2. Event is currently happening
  // 3. Event ended less than 2 hours ago (grace period)
  const gracePeriod = 2 * 60 * 60 * 1000 // 2 hours
  
  return now >= (eventStart - gracePeriod) && now <= (eventEnd + gracePeriod)
}

/**
 * Generate QR code for ticket and store in database
 */
export async function generateAndStoreQRCode(
  ticketId: string,
  eventId: string,
  ticketNumber: string,
  attendeeId: string
): Promise<{ qrCode: string; payload: QRPayload }> {
  const { qrCode, payload } = await generateQRCode(ticketId, eventId, ticketNumber, attendeeId)
  
  const supabase = createClient()
  
  // Update ticket with QR code data
  const { error } = await supabase
    .from('tickets')
    .update({
      qr_code: qrCode,
      qr_payload: payload
    })
    .eq('id', ticketId)
  
  if (error) {
    throw new Error(`Failed to store QR code: ${error.message}`)
  }
  
  return { qrCode, payload }
}

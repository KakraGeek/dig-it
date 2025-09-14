'use client'

import { createClient } from '@/lib/supabase/client'
import { useEffect, useState } from 'react'

export default function CheckInPage({ params }: { params: { id: string } }) {
  const [event, setEvent] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [qrCode, setQrCode] = useState('')
  const [checkInResult, setCheckInResult] = useState<any>(null)
  const [attendance, setAttendance] = useState<any[]>([])
  const [processing, setProcessing] = useState(false)
  
  const supabase = createClient()

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const { data: event, error } = await supabase
          .from('events')
          .select(`
            *,
            organizers (
              organization_name
            )
          `)
          .eq('id', params.id)
          .single()

        if (error) {
          setError('Event not found')
        } else {
          setEvent(event)
          await fetchAttendance()
        }
      } catch (err: any) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchEvent()
  }, [supabase, params.id])

  const fetchAttendance = async () => {
    try {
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
        .eq('event_id', params.id)
        .order('checked_in_at', { ascending: false })

      if (!error) {
        setAttendance(checkIns || [])
      }
    } catch (err) {
      console.error('Error fetching attendance:', err)
    }
  }

  const handleQRScan = async () => {
    if (!qrCode.trim()) {
      setCheckInResult({ success: false, error: 'Please enter a QR code' })
      return
    }

    setProcessing(true)
    setCheckInResult(null)

    try {
      // Get ticket by QR code
      const { data: ticket, error: ticketError } = await supabase
        .from('tickets')
        .select(`
          *,
          orders (
            events (
              start_date,
              end_date,
              status
            )
          ),
          ticket_types (
            name,
            price
          )
        `)
        .eq('qr_code', qrCode)
        .single()

      if (ticketError || !ticket) {
        setCheckInResult({ success: false, error: 'Invalid QR code' })
        return
      }

      // Validate ticket
      if (ticket.status !== 'active') {
        setCheckInResult({ success: false, error: 'Ticket already used or cancelled' })
        return
      }

      if (ticket.orders.events.status !== 'published') {
        setCheckInResult({ success: false, error: 'Event is not active' })
        return
      }

      // Check if already checked in
      const { data: existingCheckIn } = await supabase
        .from('check_ins')
        .select('id')
        .eq('ticket_id', ticket.id)
        .single()

      if (existingCheckIn) {
        setCheckInResult({ success: false, error: 'Already checked in' })
        return
      }

      // Process check-in
      const { data: checkIn, error: checkInError } = await supabase
        .from('check_ins')
        .insert({
          ticket_id: ticket.id,
          event_id: params.id,
          checked_in_at: new Date().toISOString(),
          device_info: {
            user_agent: navigator.userAgent,
            platform: navigator.platform,
            timestamp: new Date().toISOString()
          }
        })
        .select()
        .single()

      if (checkInError) {
        setCheckInResult({ success: false, error: checkInError.message })
        return
      }

      // Update ticket status
      await supabase
        .from('tickets')
        .update({ 
          status: 'used',
          used_at: new Date().toISOString()
        })
        .eq('id', ticket.id)

      setCheckInResult({ 
        success: true, 
        ticket: {
          ticket_number: ticket.ticket_number,
          attendee_name: ticket.custom_data?.attendee_name || 'Unknown',
          ticket_type: ticket.ticket_types.name,
          checked_in_at: checkIn.checked_in_at
        }
      })

      // Clear QR code and refresh attendance
      setQrCode('')
      await fetchAttendance()
    } catch (err: any) {
      setCheckInResult({ success: false, error: err.message })
    } finally {
      setProcessing(false)
    }
  }

  const handleManualEntry = async () => {
    const ticketNumber = prompt('Enter ticket number:')
    if (!ticketNumber) return

    setProcessing(true)
    setCheckInResult(null)

    try {
      const { data: ticket, error: ticketError } = await supabase
        .from('tickets')
        .select(`
          *,
          orders (
            events (
              start_date,
              end_date,
              status
            )
          ),
          ticket_types (
            name,
            price
          )
        `)
        .eq('ticket_number', ticketNumber)
        .single()

      if (ticketError || !ticket) {
        setCheckInResult({ success: false, error: 'Ticket not found' })
        return
      }

      // Use the same validation logic as QR scan
      if (ticket.status !== 'active') {
        setCheckInResult({ success: false, error: 'Ticket already used or cancelled' })
        return
      }

      if (ticket.orders.events.status !== 'published') {
        setCheckInResult({ success: false, error: 'Event is not active' })
        return
      }

      const { data: existingCheckIn } = await supabase
        .from('check_ins')
        .select('id')
        .eq('ticket_id', ticket.id)
        .single()

      if (existingCheckIn) {
        setCheckInResult({ success: false, error: 'Already checked in' })
        return
      }

      const { data: checkIn, error: checkInError } = await supabase
        .from('check_ins')
        .insert({
          ticket_id: ticket.id,
          event_id: params.id,
          checked_in_at: new Date().toISOString(),
          device_info: {
            user_agent: navigator.userAgent,
            platform: navigator.platform,
            timestamp: new Date().toISOString(),
            method: 'manual'
          }
        })
        .select()
        .single()

      if (checkInError) {
        setCheckInResult({ success: false, error: checkInError.message })
        return
      }

      await supabase
        .from('tickets')
        .update({ 
          status: 'used',
          used_at: new Date().toISOString()
        })
        .eq('id', ticket.id)

      setCheckInResult({ 
        success: true, 
        ticket: {
          ticket_number: ticket.ticket_number,
          attendee_name: ticket.custom_data?.attendee_name || 'Unknown',
          ticket_type: ticket.ticket_types.name,
          checked_in_at: checkIn.checked_in_at
        }
      })

      await fetchAttendance()
    } catch (err: any) {
      setCheckInResult({ success: false, error: err.message })
    } finally {
      setProcessing(false)
    }
  }

  if (loading) {
    return (
      <div style={{ 
        minHeight: '100vh', 
        backgroundColor: '#f3f4f6', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        padding: '1rem'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ 
            width: '40px', 
            height: '40px', 
            border: '4px solid #e5e7eb', 
            borderTop: '4px solid #3b82f6', 
            borderRadius: '50%', 
            animation: 'spin 1s linear infinite',
            margin: '0 auto 1rem'
          }}></div>
          <p style={{ color: '#6b7280' }}>Loading check-in system...</p>
        </div>
      </div>
    )
  }

  if (error || !event) {
    return (
      <div style={{ 
        minHeight: '100vh', 
        backgroundColor: '#f3f4f6', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        padding: '1rem'
      }}>
        <div style={{ 
          backgroundColor: 'white', 
          padding: '2rem', 
          borderRadius: '0.5rem', 
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', 
          maxWidth: '28rem', 
          width: '100%',
          textAlign: 'center'
        }}>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#dc2626', marginBottom: '1rem' }}>
            Check-in Error
          </h1>
          <p style={{ color: '#6b7280', marginBottom: '1rem' }}>
            {error || 'Event not found.'}
          </p>
          <a 
            href="/dashboard" 
            style={{ 
              backgroundColor: '#3b82f6', 
              color: 'white', 
              padding: '0.75rem 1.5rem', 
              borderRadius: '0.5rem', 
              textDecoration: 'none',
              fontWeight: '600',
              fontSize: '1rem'
            }}
          >
            Back to Dashboard
          </a>
        </div>
      </div>
    )
  }

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem', minHeight: '100vh', backgroundColor: '#f3f4f6' }}>
      {/* Header */}
      <div style={{ 
        backgroundColor: 'white', 
        padding: '2rem', 
        borderRadius: '0.5rem', 
        boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
        marginBottom: '2rem',
        textAlign: 'center'
      }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 'bold', color: '#111827', marginBottom: '0.5rem' }}>
          🎫 Check-in System
        </h1>
        <h2 style={{ fontSize: '1.5rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
          {event.title}
        </h2>
        <p style={{ color: '#6b7280' }}>
          Organized by {event.organizers?.organization_name}
        </p>
        <div style={{ marginTop: '1rem' }}>
          <a 
            href="/dashboard" 
            style={{ 
              backgroundColor: '#6b7280', 
              color: 'white', 
              padding: '0.75rem 1.5rem', 
              borderRadius: '0.5rem', 
              textDecoration: 'none',
              fontWeight: '600',
              fontSize: '1rem'
            }}
          >
            Back to Dashboard
          </a>
        </div>
      </div>

      <div style={{ display: 'grid', gap: '2rem', gridTemplateColumns: '1fr 1fr' }}>
        {/* Check-in Interface */}
        <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', padding: '2rem', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}>
          <h3 style={{ fontSize: '1.5rem', fontWeight: '600', marginBottom: '1.5rem' }}>Scan QR Code</h3>
          
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem', color: '#374151' }}>
              QR Code
            </label>
            <input
              type="text"
              value={qrCode}
              onChange={(e) => setQrCode(e.target.value)}
              placeholder="Scan or enter QR code"
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #d1d5db',
                borderRadius: '0.375rem',
                fontSize: '1rem',
                boxSizing: 'border-box'
              }}
              onKeyPress={(e) => e.key === 'Enter' && handleQRScan()}
            />
          </div>

          <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
            <button
              onClick={handleQRScan}
              disabled={processing}
              style={{
                flex: 1,
                backgroundColor: processing ? '#9ca3af' : '#3b82f6',
                color: 'white',
                padding: '0.75rem',
                borderRadius: '0.5rem',
                border: 'none',
                fontSize: '1rem',
                fontWeight: '600',
                cursor: processing ? 'not-allowed' : 'pointer'
              }}
            >
              {processing ? 'Processing...' : 'Check In'}
            </button>
            
            <button
              onClick={handleManualEntry}
              disabled={processing}
              style={{
                backgroundColor: processing ? '#9ca3af' : '#6b7280',
                color: 'white',
                padding: '0.75rem 1rem',
                borderRadius: '0.5rem',
                border: 'none',
                fontSize: '1rem',
                fontWeight: '500',
                cursor: processing ? 'not-allowed' : 'pointer'
              }}
            >
              Manual Entry
            </button>
          </div>

          {/* Check-in Result */}
          {checkInResult && (
            <div style={{ 
              padding: '1rem', 
              borderRadius: '0.5rem',
              backgroundColor: checkInResult.success ? '#dcfce7' : '#fef2f2',
              border: `1px solid ${checkInResult.success ? '#bbf7d0' : '#fecaca'}`
            }}>
              {checkInResult.success ? (
                <div>
                  <h4 style={{ color: '#166534', fontWeight: '600', marginBottom: '0.5rem' }}>
                    ✅ Check-in Successful!
                  </h4>
                  <p style={{ color: '#166534', fontSize: '0.875rem', marginBottom: '0.25rem' }}>
                    <strong>Ticket:</strong> {checkInResult.ticket.ticket_number}
                  </p>
                  <p style={{ color: '#166534', fontSize: '0.875rem', marginBottom: '0.25rem' }}>
                    <strong>Attendee:</strong> {checkInResult.ticket.attendee_name}
                  </p>
                  <p style={{ color: '#166534', fontSize: '0.875rem', marginBottom: '0.25rem' }}>
                    <strong>Type:</strong> {checkInResult.ticket.ticket_type}
                  </p>
                  <p style={{ color: '#166534', fontSize: '0.875rem' }}>
                    <strong>Time:</strong> {new Date(checkInResult.ticket.checked_in_at).toLocaleString()}
                  </p>
                </div>
              ) : (
                <div>
                  <h4 style={{ color: '#dc2626', fontWeight: '600', marginBottom: '0.5rem' }}>
                    ❌ Check-in Failed
                  </h4>
                  <p style={{ color: '#dc2626', fontSize: '0.875rem' }}>
                    {checkInResult.error}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Attendance Summary */}
        <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', padding: '2rem', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}>
          <h3 style={{ fontSize: '1.5rem', fontWeight: '600', marginBottom: '1.5rem' }}>Attendance Summary</h3>
          
          <div style={{ 
            backgroundColor: '#f9fafb', 
            padding: '1rem', 
            borderRadius: '0.5rem',
            marginBottom: '1.5rem',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#111827' }}>
              {attendance.length}
            </div>
            <div style={{ color: '#6b7280', fontSize: '0.875rem' }}>
              Attendees Checked In
            </div>
          </div>

          <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
            {attendance.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {attendance.map((checkIn, index) => (
                  <div key={checkIn.id} style={{ 
                    padding: '0.75rem', 
                    backgroundColor: '#f9fafb', 
                    borderRadius: '0.375rem',
                    border: '1px solid #e5e7eb'
                  }}>
                    <div style={{ fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.25rem' }}>
                      {checkIn.tickets.ticket_number}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#6b7280', marginBottom: '0.25rem' }}>
                      {checkIn.tickets.ticket_types.name}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>
                      {new Date(checkIn.checked_in_at).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ textAlign: 'center', color: '#6b7280', padding: '2rem' }}>
                No check-ins yet
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

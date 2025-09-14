'use client'

import { createClient } from '@/lib/supabase/client'
import { useEffect, useState } from 'react'

export default function PublicEventDetailPage({ params }: { params: { id: string } }) {
  const [event, setEvent] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedTickets, setSelectedTickets] = useState<{[key: string]: number}>({})
  const [checkoutLoading, setCheckoutLoading] = useState(false)
  
  const supabase = createClient()

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const { data: event, error } = await supabase
          .from('events')
          .select(`
            *,
            ticket_types (
              id,
              name,
              price,
              quantity_available,
              quantity_sold,
              description
            ),
            organizers (
              organization_name,
              business_type,
              phone,
              website
            )
          `)
          .eq('id', params.id)
          .eq('status', 'published')
          .single()

        if (error) {
          setError('Event not found')
        } else {
          setEvent(event)
        }
      } catch (err: any) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchEvent()
  }, [supabase, params.id])

  const handleTicketChange = (ticketTypeId: string, quantity: number) => {
    setSelectedTickets(prev => ({
      ...prev,
      [ticketTypeId]: quantity
    }))
  }

  const getTotalPrice = () => {
    if (!event?.ticket_types) return 0
    return event.ticket_types.reduce((total: number, tt: any) => {
      const quantity = selectedTickets[tt.id] || 0
      return total + (tt.price * quantity)
    }, 0)
  }

  const getTotalTickets = () => {
    return Object.values(selectedTickets).reduce((total, quantity) => total + quantity, 0)
  }

  const handleCheckout = async () => {
    if (getTotalTickets() === 0) {
      alert('Please select at least one ticket')
      return
    }

    setCheckoutLoading(true)
    
    try {
      // Create order
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          event_id: event.id,
          total_amount: getTotalPrice(),
          status: 'pending',
          ticket_details: selectedTickets
        })
        .select()
        .single()

      if (orderError) {
        throw orderError
      }

      // Redirect to checkout page
      window.location.href = `/checkout/${order.id}`
    } catch (err: any) {
      alert(`Checkout failed: ${err.message}`)
    } finally {
      setCheckoutLoading(false)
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
          <p style={{ color: '#6b7280' }}>Loading event...</p>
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
            Event Not Found
          </h1>
          <p style={{ color: '#6b7280', marginBottom: '1rem' }}>
            {error || 'This event does not exist or is not available.'}
          </p>
          <a 
            href="/events/public" 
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
            Browse Events
          </a>
        </div>
      </div>
    )
  }

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem', minHeight: '100vh', backgroundColor: '#f3f4f6' }}>
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <a 
          href="/events/public" 
          style={{ 
            color: '#3b82f6', 
            textDecoration: 'none', 
            fontSize: '0.875rem',
            fontWeight: '500',
            marginBottom: '1rem',
            display: 'inline-block'
          }}
        >
          ← Back to Events
        </a>
      </div>

      <div style={{ display: 'grid', gap: '2rem', gridTemplateColumns: '1fr 400px' }}>
        {/* Event Details */}
        <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', padding: '2rem', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}>
          {/* Event Image */}
          <div style={{ 
            height: '300px', 
            backgroundColor: '#f3f4f6', 
            borderRadius: '0.5rem', 
            marginBottom: '2rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '4rem'
          }}>
            🎪
          </div>

          {/* Event Info */}
          <h1 style={{ fontSize: '2rem', fontWeight: 'bold', color: '#111827', marginBottom: '1rem' }}>
            {event.title}
          </h1>
          
          <div style={{ marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
              <span style={{ fontSize: '1.125rem' }}>📍</span>
              <span style={{ fontSize: '1.125rem', fontWeight: '500' }}>{event.venue_name}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
              <span style={{ fontSize: '1.125rem' }}>📅</span>
              <span style={{ fontSize: '1.125rem', fontWeight: '500' }}>
                {new Date(event.start_date).toLocaleDateString('en-US', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </span>
            </div>
            {event.end_date && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <span style={{ fontSize: '1.125rem' }}>🕐</span>
                <span style={{ fontSize: '1.125rem', fontWeight: '500' }}>
                  Ends: {new Date(event.end_date).toLocaleDateString('en-US', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </span>
              </div>
            )}
          </div>

          {/* Description */}
          <div style={{ marginBottom: '2rem' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '0.5rem' }}>About This Event</h3>
            <p style={{ color: '#6b7280', lineHeight: '1.6' }}>
              {event.description || 'No description available.'}
            </p>
          </div>

          {/* Organizer Info */}
          <div style={{ 
            backgroundColor: '#f9fafb', 
            padding: '1.5rem', 
            borderRadius: '0.5rem',
            border: '1px solid #e5e7eb'
          }}>
            <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '0.5rem' }}>Organized by</h3>
            <p style={{ fontSize: '1rem', fontWeight: '500', marginBottom: '0.25rem' }}>
              {event.organizers?.organization_name}
            </p>
            <p style={{ color: '#6b7280', fontSize: '0.875rem' }}>
              {event.organizers?.business_type}
            </p>
            {event.organizers?.website && (
              <a 
                href={event.organizers.website} 
                target="_blank" 
                rel="noopener noreferrer"
                style={{ 
                  color: '#3b82f6', 
                  textDecoration: 'none', 
                  fontSize: '0.875rem',
                  marginTop: '0.5rem',
                  display: 'inline-block'
                }}
              >
                Visit Website →
              </a>
            )}
          </div>
        </div>

        {/* Ticket Selection */}
        <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', padding: '2rem', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', height: 'fit-content' }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '600', marginBottom: '1.5rem' }}>Select Tickets</h2>
          
          {event.ticket_types?.map((ticketType: any) => {
            const available = ticketType.quantity_available - ticketType.quantity_sold
            const selected = selectedTickets[ticketType.id] || 0
            
            return (
              <div key={ticketType.id} style={{ 
                marginBottom: '1.5rem',
                padding: '1rem',
                border: '1px solid #e5e7eb',
                borderRadius: '0.5rem'
              }}>
                <div style={{ marginBottom: '0.5rem' }}>
                  <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '0.25rem' }}>
                    {ticketType.name}
                  </h3>
                  <p style={{ color: '#6b7280', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
                    {ticketType.description}
                  </p>
                  <div style={{ fontSize: '1.25rem', fontWeight: '600', color: '#111827' }}>
                    GHS {ticketType.price.toFixed(2)}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>
                    {available} tickets available
                  </div>
                </div>
                
                {available > 0 ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <button
                      onClick={() => handleTicketChange(ticketType.id, Math.max(0, selected - 1))}
                      disabled={selected === 0}
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        border: '1px solid #d1d5db',
                        backgroundColor: selected === 0 ? '#f9fafb' : 'white',
                        color: selected === 0 ? '#9ca3af' : '#374151',
                        cursor: selected === 0 ? 'not-allowed' : 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '1.125rem'
                      }}
                    >
                      −
                    </button>
                    <span style={{ 
                      minWidth: '40px', 
                      textAlign: 'center', 
                      fontSize: '1.125rem', 
                      fontWeight: '500' 
                    }}>
                      {selected}
                    </span>
                    <button
                      onClick={() => handleTicketChange(ticketType.id, Math.min(available, selected + 1))}
                      disabled={selected >= available}
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        border: '1px solid #d1d5db',
                        backgroundColor: selected >= available ? '#f9fafb' : 'white',
                        color: selected >= available ? '#9ca3af' : '#374151',
                        cursor: selected >= available ? 'not-allowed' : 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '1.125rem'
                      }}
                    >
                      +
                    </button>
                  </div>
                ) : (
                  <div style={{ 
                    color: '#dc2626', 
                    fontSize: '0.875rem', 
                    fontWeight: '500',
                    padding: '0.5rem',
                    backgroundColor: '#fef2f2',
                    borderRadius: '0.25rem',
                    textAlign: 'center'
                  }}>
                    Sold Out
                  </div>
                )}
              </div>
            )
          })}

          {/* Order Summary */}
          {getTotalTickets() > 0 && (
            <div style={{ 
              marginTop: '1.5rem',
              padding: '1rem',
              backgroundColor: '#f9fafb',
              borderRadius: '0.5rem',
              border: '1px solid #e5e7eb'
            }}>
              <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '0.5rem' }}>Order Summary</h3>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span>{getTotalTickets()} ticket{getTotalTickets() !== 1 ? 's' : ''}</span>
                <span>GHS {getTotalPrice().toFixed(2)}</span>
              </div>
              <div style={{ 
                borderTop: '1px solid #d1d5db', 
                paddingTop: '0.5rem',
                display: 'flex', 
                justifyContent: 'space-between',
                fontWeight: '600',
                fontSize: '1.125rem'
              }}>
                <span>Total</span>
                <span>GHS {getTotalPrice().toFixed(2)}</span>
              </div>
            </div>
          )}

          {/* Checkout Button */}
          <button
            onClick={handleCheckout}
            disabled={getTotalTickets() === 0 || checkoutLoading}
            style={{
              width: '100%',
              backgroundColor: getTotalTickets() === 0 ? '#9ca3af' : '#3b82f6',
              color: 'white',
              padding: '1rem',
              borderRadius: '0.5rem',
              border: 'none',
              fontSize: '1.125rem',
              fontWeight: '600',
              cursor: getTotalTickets() === 0 ? 'not-allowed' : 'pointer',
              marginTop: '1.5rem'
            }}
          >
            {checkoutLoading ? 'Processing...' : 
             getTotalTickets() === 0 ? 'Select Tickets' : 
             `Proceed to Checkout - GHS ${getTotalPrice().toFixed(2)}`}
          </button>
        </div>
      </div>
    </div>
  )
}

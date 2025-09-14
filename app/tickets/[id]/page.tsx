'use client'

import { createClient } from '@/lib/supabase/client'
import { useEffect, useState } from 'react'

export default function TicketsPage({ params }: { params: { id: string } }) {
  const [order, setOrder] = useState<any>(null)
  const [event, setEvent] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  
  const supabase = createClient()

  useEffect(() => {
    const fetchOrder = async () => {
      try {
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
                quantity_available,
                quantity_sold
              )
            )
          `)
          .eq('id', params.id)
          .single()

        if (orderError) {
          setError('Order not found')
          return
        }

        setOrder(order)
        setEvent(order.events)
      } catch (err: any) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchOrder()
  }, [supabase, params.id])

  const generateQRCode = (ticketId: string) => {
    // In a real app, you'd generate a QR code here
    return `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${ticketId}`
  }

  const downloadTicket = (ticketId: string) => {
    // In a real app, you'd generate and download a PDF ticket
    alert('Ticket download feature coming soon!')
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
          <p style={{ color: '#6b7280' }}>Loading tickets...</p>
        </div>
      </div>
    )
  }

  if (error || !order || !event) {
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
            Tickets Not Found
          </h1>
          <p style={{ color: '#6b7280', marginBottom: '1rem' }}>
            {error || 'Order not found.'}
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

  const getTicketDetails = () => {
    const details: any[] = []
    Object.entries(order.ticket_details).forEach(([ticketTypeId, quantity]) => {
      if (quantity > 0) {
        const ticketType = event.ticket_types.find((tt: any) => tt.id === ticketTypeId)
        if (ticketType) {
          for (let i = 0; i < quantity; i++) {
            details.push({
              id: `${order.id}-${ticketTypeId}-${i}`,
              name: ticketType.name,
              price: ticketType.price,
              typeId: ticketTypeId
            })
          }
        }
      }
    })
    return details
  }

  const ticketDetails = getTicketDetails()

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '2rem', minHeight: '100vh', backgroundColor: '#f3f4f6' }}>
      {/* Success Header */}
      <div style={{ 
        backgroundColor: 'white', 
        borderRadius: '0.75rem', 
        padding: '2rem', 
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
        marginBottom: '2rem',
        textAlign: 'center'
      }}>
        <div style={{ 
          width: '4rem', 
          height: '4rem', 
          backgroundColor: '#dcfce7', 
          borderRadius: '50%', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center', 
          margin: '0 auto 1rem',
          fontSize: '2rem'
        }}>
          ✅
        </div>
        <h1 style={{ fontSize: '2rem', fontWeight: 'bold', color: '#111827', marginBottom: '0.5rem' }}>
          Purchase Successful!
        </h1>
        <p style={{ color: '#6b7280', fontSize: '1.125rem' }}>
          Your tickets have been confirmed. You'll receive an email confirmation shortly.
        </p>
        <div style={{ marginTop: '1.5rem' }}>
          <a 
            href="/events/public" 
            style={{ 
              backgroundColor: '#3b82f6', 
              color: 'white', 
              padding: '0.75rem 1.5rem', 
              borderRadius: '0.5rem', 
              textDecoration: 'none',
              fontWeight: '600',
              fontSize: '1rem',
              marginRight: '1rem'
            }}
          >
            Browse More Events
          </a>
          <button
            onClick={() => window.print()}
            style={{ 
              backgroundColor: 'transparent', 
              color: '#374151', 
              padding: '0.75rem 1.5rem', 
              borderRadius: '0.5rem', 
              border: '2px solid #d1d5db',
              fontWeight: '500',
              fontSize: '1rem',
              cursor: 'pointer'
            }}
          >
            Print Tickets
          </button>
        </div>
      </div>

      {/* Order Details */}
      <div style={{ 
        backgroundColor: 'white', 
        borderRadius: '0.75rem', 
        padding: '2rem', 
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
        marginBottom: '2rem'
      }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: '600', marginBottom: '1.5rem' }}>Order Details</h2>
        
        <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: '1fr 1fr' }}>
          <div>
            <h3 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '0.5rem' }}>Event</h3>
            <p style={{ fontSize: '1.125rem', fontWeight: '500', marginBottom: '0.25rem' }}>
              {event.title}
            </p>
            <p style={{ color: '#6b7280', fontSize: '0.875rem', marginBottom: '0.25rem' }}>
              📍 {event.venue_name}
            </p>
            <p style={{ color: '#6b7280', fontSize: '0.875rem' }}>
              📅 {new Date(event.start_date).toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })}
            </p>
          </div>
          
          <div>
            <h3 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '0.5rem' }}>Customer</h3>
            <p style={{ fontSize: '1rem', marginBottom: '0.25rem' }}>
              {order.customer_name}
            </p>
            <p style={{ color: '#6b7280', fontSize: '0.875rem', marginBottom: '0.25rem' }}>
              {order.customer_email}
            </p>
            <p style={{ color: '#6b7280', fontSize: '0.875rem' }}>
              {order.customer_phone}
            </p>
          </div>
        </div>

        <div style={{ 
          marginTop: '1.5rem',
          padding: '1rem',
          backgroundColor: '#f9fafb',
          borderRadius: '0.5rem',
          border: '1px solid #e5e7eb'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span>Order ID</span>
            <span style={{ fontWeight: '500' }}>{order.id}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span>Purchase Date</span>
            <span style={{ fontWeight: '500' }}>
              {new Date(order.created_at).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })}
            </span>
          </div>
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between',
            borderTop: '1px solid #d1d5db',
            paddingTop: '0.5rem',
            fontWeight: '600',
            fontSize: '1.125rem'
          }}>
            <span>Total Paid</span>
            <span>GHS {order.total_amount.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Individual Tickets */}
      <div style={{ 
        backgroundColor: 'white', 
        borderRadius: '0.75rem', 
        padding: '2rem', 
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
      }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: '600', marginBottom: '1.5rem' }}>Your Tickets</h2>
        
        <div style={{ display: 'grid', gap: '1.5rem' }}>
          {ticketDetails.map((ticket, index) => (
            <div key={ticket.id} style={{ 
              border: '2px solid #e5e7eb',
              borderRadius: '0.75rem',
              padding: '1.5rem',
              backgroundColor: '#fafafa'
            }}>
              <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: '1fr auto' }}>
                {/* Ticket Info */}
                <div>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '0.5rem' }}>
                    {ticket.name}
                  </h3>
                  <p style={{ color: '#6b7280', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
                    Ticket #{ticket.id}
                  </p>
                  <p style={{ fontSize: '1.125rem', fontWeight: '500', color: '#111827' }}>
                    GHS {ticket.price.toFixed(2)}
                  </p>
                </div>

                {/* QR Code */}
                <div style={{ textAlign: 'center' }}>
                  <img 
                    src={generateQRCode(ticket.id)} 
                    alt="QR Code" 
                    style={{ 
                      width: '120px', 
                      height: '120px',
                      border: '1px solid #e5e7eb',
                      borderRadius: '0.5rem'
                    }}
                  />
                  <p style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '0.5rem' }}>
                    Show at entry
                  </p>
                </div>
              </div>

              {/* Download Button */}
              <div style={{ marginTop: '1rem', textAlign: 'right' }}>
                <button
                  onClick={() => downloadTicket(ticket.id)}
                  style={{
                    backgroundColor: '#3b82f6',
                    color: 'white',
                    padding: '0.5rem 1rem',
                    borderRadius: '0.375rem',
                    border: 'none',
                    fontSize: '0.875rem',
                    fontWeight: '500',
                    cursor: 'pointer'
                  }}
                >
                  Download PDF
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

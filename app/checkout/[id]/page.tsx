'use client'

import { createClient } from '@/lib/supabase/client'
import { useEffect, useState } from 'react'

export default function CheckoutPage({ params }: { params: { id: string } }) {
  const [order, setOrder] = useState<any>(null)
  const [event, setEvent] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [customerInfo, setCustomerInfo] = useState({
    fullName: '',
    email: '',
    phone: ''
  })
  const [processing, setProcessing] = useState(false)
  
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

  const handleInputChange = (field: string, value: string) => {
    setCustomerInfo(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handlePayment = async () => {
    if (!customerInfo.fullName || !customerInfo.email || !customerInfo.phone) {
      alert('Please fill in all customer information')
      return
    }

    setProcessing(true)

    try {
      // Update order with customer info
      const { error: updateError } = await supabase
        .from('orders')
        .update({
          customer_name: customerInfo.fullName,
          customer_email: customerInfo.email,
          customer_phone: customerInfo.phone,
          status: 'processing',
          payment_provider: 'paystack'
        })
        .eq('id', params.id)

      if (updateError) {
        throw updateError
      }

      // Initialize Paystack payment
      const response = await fetch('/api/payments/paystack/initialize', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          orderId: params.id,
          email: customerInfo.email,
          amount: order.total_amount,
          callbackUrl: `${window.location.origin}/checkout/${params.id}/callback`
        })
      })

      const result = await response.json()

      if (result.success && result.paymentUrl) {
        // Redirect to Paystack payment page
        window.location.href = result.paymentUrl
      } else {
        throw new Error(result.error || 'Payment initialization failed')
      }
    } catch (err: any) {
      alert(`Payment failed: ${err.message}`)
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
          <p style={{ color: '#6b7280' }}>Loading checkout...</p>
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
            Checkout Error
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
          details.push({
            name: ticketType.name,
            quantity: quantity,
            price: ticketType.price,
            total: ticketType.price * quantity
          })
        }
      }
    })
    return details
  }

  const ticketDetails = getTicketDetails()

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '2rem', minHeight: '100vh', backgroundColor: '#f3f4f6' }}>
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 'bold', color: '#111827', marginBottom: '0.5rem' }}>
          Complete Your Purchase
        </h1>
        <p style={{ color: '#6b7280' }}>
          Review your order and provide your information to complete the purchase.
        </p>
      </div>

      <div style={{ display: 'grid', gap: '2rem', gridTemplateColumns: '1fr 1fr' }}>
        {/* Customer Information */}
        <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', padding: '2rem', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '600', marginBottom: '1.5rem' }}>Your Information</h2>
          
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem', color: '#374151' }}>
              Full Name *
            </label>
            <input
              type="text"
              value={customerInfo.fullName}
              onChange={(e) => handleInputChange('fullName', e.target.value)}
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #d1d5db',
                borderRadius: '0.375rem',
                fontSize: '1rem',
                boxSizing: 'border-box'
              }}
              placeholder="Enter your full name"
            />
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem', color: '#374151' }}>
              Email Address *
            </label>
            <input
              type="email"
              value={customerInfo.email}
              onChange={(e) => handleInputChange('email', e.target.value)}
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #d1d5db',
                borderRadius: '0.375rem',
                fontSize: '1rem',
                boxSizing: 'border-box'
              }}
              placeholder="Enter your email"
            />
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem', color: '#374151' }}>
              Phone Number *
            </label>
            <input
              type="tel"
              value={customerInfo.phone}
              onChange={(e) => handleInputChange('phone', e.target.value)}
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #d1d5db',
                borderRadius: '0.375rem',
                fontSize: '1rem',
                boxSizing: 'border-box'
              }}
              placeholder="Enter your phone number"
            />
          </div>

          <div style={{ 
            backgroundColor: '#f0f9ff', 
            padding: '1rem', 
            borderRadius: '0.5rem',
            border: '1px solid #bae6fd'
          }}>
            <h3 style={{ fontSize: '0.875rem', fontWeight: '600', color: '#0369a1', marginBottom: '0.5rem' }}>
              🔒 Secure Payment
            </h3>
            <p style={{ fontSize: '0.75rem', color: '#0369a1' }}>
              Your payment information is processed securely. We accept mobile money, bank transfers, and card payments.
            </p>
          </div>
        </div>

        {/* Order Summary */}
        <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', padding: '2rem', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', height: 'fit-content' }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '600', marginBottom: '1.5rem' }}>Order Summary</h2>
          
          {/* Event Info */}
          <div style={{ marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '0.5rem' }}>
              {event.title}
            </h3>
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

          {/* Ticket Details */}
          <div style={{ marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '0.75rem' }}>Tickets</h3>
            {ticketDetails.map((ticket, index) => (
              <div key={index} style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                marginBottom: '0.5rem',
                paddingBottom: '0.5rem',
                borderBottom: index < ticketDetails.length - 1 ? '1px solid #f3f4f6' : 'none'
              }}>
                <div>
                  <div style={{ fontSize: '0.875rem', fontWeight: '500' }}>
                    {ticket.name} × {ticket.quantity}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>
                    GHS {ticket.price.toFixed(2)} each
                  </div>
                </div>
                <div style={{ fontSize: '0.875rem', fontWeight: '500' }}>
                  GHS {ticket.total.toFixed(2)}
                </div>
              </div>
            ))}
          </div>

          {/* Total */}
          <div style={{ 
            borderTop: '2px solid #e5e7eb', 
            paddingTop: '1rem',
            display: 'flex', 
            justifyContent: 'space-between',
            fontWeight: '600',
            fontSize: '1.125rem'
          }}>
            <span>Total</span>
            <span>GHS {order.total_amount.toFixed(2)}</span>
          </div>

          {/* Payment Button */}
          <button
            onClick={handlePayment}
            disabled={processing || !customerInfo.fullName || !customerInfo.email || !customerInfo.phone}
            style={{
              width: '100%',
              backgroundColor: processing || !customerInfo.fullName || !customerInfo.email || !customerInfo.phone ? '#9ca3af' : '#3b82f6',
              color: 'white',
              padding: '1rem',
              borderRadius: '0.5rem',
              border: 'none',
              fontSize: '1.125rem',
              fontWeight: '600',
              cursor: processing || !customerInfo.fullName || !customerInfo.email || !customerInfo.phone ? 'not-allowed' : 'pointer',
              marginTop: '1.5rem'
            }}
          >
            {processing ? 'Processing Payment...' : `Pay GHS ${order.total_amount.toFixed(2)}`}
          </button>

          <p style={{ 
            fontSize: '0.75rem', 
            color: '#6b7280', 
            textAlign: 'center', 
            marginTop: '1rem',
            lineHeight: '1.4'
          }}>
            By completing this purchase, you agree to our terms and conditions.
          </p>
        </div>
      </div>
    </div>
  )
}

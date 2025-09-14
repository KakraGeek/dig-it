'use client'

import { createClient } from '@/lib/supabase/client'
import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'

export default function PaymentCallbackPage({ params }: { params: { id: string } }) {
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')
  const [message, setMessage] = useState('')
  const [order, setOrder] = useState<any>(null)
  
  const supabase = createClient()
  const router = useRouter()
  const searchParams = useSearchParams()

  useEffect(() => {
    const verifyPayment = async () => {
      try {
        const reference = searchParams.get('reference')
        const trxref = searchParams.get('trxref')
        
        if (!reference && !trxref) {
          setStatus('error')
          setMessage('No payment reference found')
          return
        }

        const paymentRef = reference || trxref

        // Verify payment with Paystack
        const response = await fetch('/api/payments/paystack/verify', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ reference: paymentRef })
        })

        const result = await response.json()

        if (result.success) {
          // Get updated order
          const { data: orderData, error: orderError } = await supabase
            .from('orders')
            .select(`
              *,
              events (
                title,
                start_date
              )
            `)
            .eq('id', params.id)
            .single()

          if (orderError || !orderData) {
            setStatus('error')
            setMessage('Order not found')
            return
          }

          setOrder(orderData)
          setStatus('success')
          setMessage('Payment successful! Your tickets have been generated.')
          
          // Redirect to tickets page after 3 seconds
          setTimeout(() => {
            router.push(`/tickets/${params.id}`)
          }, 3000)
        } else {
          setStatus('error')
          setMessage(result.error || 'Payment verification failed')
        }
      } catch (error: any) {
        console.error('Payment verification error:', error)
        setStatus('error')
        setMessage('Payment verification failed')
      }
    }

    verifyPayment()
  }, [searchParams, params.id, supabase, router])

  if (status === 'loading') {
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
          <p style={{ color: '#6b7280' }}>Verifying payment...</p>
        </div>
      </div>
    )
  }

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
        {status === 'success' ? (
          <>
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
            <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#16a34a', marginBottom: '1rem' }}>
              Payment Successful!
            </h1>
            <p style={{ color: '#6b7280', marginBottom: '1rem' }}>
              {message}
            </p>
            {order && (
              <div style={{ 
                backgroundColor: '#f9fafb', 
                padding: '1rem', 
                borderRadius: '0.375rem',
                marginBottom: '1rem',
                textAlign: 'left'
              }}>
                <h3 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '0.5rem' }}>
                  Order Details
                </h3>
                <p style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.25rem' }}>
                  <strong>Event:</strong> {order.events.title}
                </p>
                <p style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.25rem' }}>
                  <strong>Amount:</strong> GHS {order.total_amount.toFixed(2)}
                </p>
                <p style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                  <strong>Order ID:</strong> {order.id}
                </p>
              </div>
            )}
            <p style={{ fontSize: '0.875rem', color: '#6b7280' }}>
              Redirecting to your tickets...
            </p>
          </>
        ) : (
          <>
            <div style={{ 
              width: '4rem', 
              height: '4rem', 
              backgroundColor: '#fef2f2', 
              borderRadius: '50%', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              margin: '0 auto 1rem',
              fontSize: '2rem'
            }}>
              ❌
            </div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#dc2626', marginBottom: '1rem' }}>
              Payment Failed
            </h1>
            <p style={{ color: '#6b7280', marginBottom: '1rem' }}>
              {message}
            </p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
              <button
                onClick={() => router.push(`/checkout/${params.id}`)}
                style={{
                  backgroundColor: '#3b82f6',
                  color: 'white',
                  padding: '0.75rem 1.5rem',
                  borderRadius: '0.5rem',
                  border: 'none',
                  fontSize: '1rem',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                Try Again
              </button>
              <button
                onClick={() => router.push('/events/public')}
                style={{
                  backgroundColor: 'transparent',
                  color: '#374151',
                  padding: '0.75rem 1.5rem',
                  borderRadius: '0.5rem',
                  border: '1px solid #d1d5db',
                  fontSize: '1rem',
                  fontWeight: '500',
                  cursor: 'pointer'
                }}
              >
                Browse Events
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

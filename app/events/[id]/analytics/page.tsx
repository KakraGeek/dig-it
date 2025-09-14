'use client'

import { createClient } from '@/lib/supabase/client'
import { useEffect, useState } from 'react'

export default function AnalyticsPage({ params }: { params: { id: string } }) {
  const [event, setEvent] = useState<any>(null)
  const [analytics, setAnalytics] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [timeRange, setTimeRange] = useState('7d')
  
  const supabase = createClient()

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Get event details
        const { data: event, error: eventError } = await supabase
          .from('events')
          .select(`
            *,
            organizers (
              organization_name
            ),
            ticket_types (
              id,
              name,
              price,
              quantity_available,
              quantity_sold
            )
          `)
          .eq('id', params.id)
          .single()

        if (eventError || !event) {
          setError('Event not found')
          return
        }

        setEvent(event)

        // Get analytics data
        await fetchAnalytics(event.id)
      } catch (err: any) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [supabase, params.id, timeRange])

  const fetchAnalytics = async (eventId: string) => {
    try {
      // Get orders and sales data
      const { data: orders, error: ordersError } = await supabase
        .from('orders')
        .select(`
          *,
          tickets (
            id,
            ticket_number,
            status,
            ticket_types (
              name,
              price
            )
          )
        `)
        .eq('event_id', eventId)
        .eq('status', 'paid')

      if (ordersError) {
        console.error('Error fetching orders:', ordersError)
        return
      }

      // Get check-ins data
      const { data: checkIns, error: checkInsError } = await supabase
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

      if (checkInsError) {
        console.error('Error fetching check-ins:', checkInsError)
        return
      }

      // Calculate analytics
      const totalRevenue = orders?.reduce((sum, order) => sum + order.total_amount, 0) || 0
      const totalTicketsSold = orders?.reduce((sum, order) => 
        sum + (order.tickets?.length || 0), 0) || 0
      const totalCheckIns = checkIns?.length || 0
      const checkInRate = totalTicketsSold > 0 ? (totalCheckIns / totalTicketsSold) * 100 : 0

      // Sales by ticket type
      const salesByTicketType = event.ticket_types?.map((tt: any) => ({
        name: tt.name,
        sold: tt.quantity_sold,
        available: tt.quantity_available,
        revenue: tt.quantity_sold * tt.price,
        price: tt.price
      })) || []

      // Sales over time (last 7 days)
      const salesOverTime = []
      const now = new Date()
      for (let i = 6; i >= 0; i--) {
        const date = new Date(now)
        date.setDate(date.getDate() - i)
        const dayStart = new Date(date.setHours(0, 0, 0, 0))
        const dayEnd = new Date(date.setHours(23, 59, 59, 999))
        
        const dayOrders = orders?.filter(order => {
          const orderDate = new Date(order.created_at)
          return orderDate >= dayStart && orderDate <= dayEnd
        }) || []

        const dayRevenue = dayOrders.reduce((sum, order) => sum + order.total_amount, 0)
        const dayTickets = dayOrders.reduce((sum, order) => sum + (order.tickets?.length || 0), 0)

        salesOverTime.push({
          date: dayStart.toISOString().split('T')[0],
          revenue: dayRevenue,
          tickets: dayTickets
        })
      }

      // Check-ins over time
      const checkInsOverTime = []
      for (let i = 6; i >= 0; i--) {
        const date = new Date(now)
        date.setDate(date.getDate() - i)
        const dayStart = new Date(date.setHours(0, 0, 0, 0))
        const dayEnd = new Date(date.setHours(23, 59, 59, 999))
        
        const dayCheckIns = checkIns?.filter(checkIn => {
          const checkInDate = new Date(checkIn.checked_in_at)
          return checkInDate >= dayStart && checkInDate <= dayEnd
        }) || []

        checkInsOverTime.push({
          date: dayStart.toISOString().split('T')[0],
          count: dayCheckIns.length
        })
      }

      setAnalytics({
        totalRevenue,
        totalTicketsSold,
        totalCheckIns,
        checkInRate,
        salesByTicketType,
        salesOverTime,
        checkInsOverTime,
        orders: orders || [],
        checkIns: checkIns || []
      })
    } catch (err) {
      console.error('Error fetching analytics:', err)
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-GH', {
      style: 'currency',
      currency: 'GHS'
    }).format(amount)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    })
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
          <p style={{ color: '#6b7280' }}>Loading analytics...</p>
        </div>
      </div>
    )
  }

  if (error || !event || !analytics) {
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
            Analytics Error
          </h1>
          <p style={{ color: '#6b7280', marginBottom: '1rem' }}>
            {error || 'Unable to load analytics data.'}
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
        marginBottom: '2rem'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '2rem', fontWeight: 'bold', color: '#111827', marginBottom: '0.5rem' }}>
              📊 Analytics Dashboard
            </h1>
            <h2 style={{ fontSize: '1.5rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
              {event.title}
            </h2>
            <p style={{ color: '#6b7280' }}>
              Organized by {event.organizers?.organization_name}
            </p>
          </div>
          <div>
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              style={{
                padding: '0.5rem 1rem',
                border: '1px solid #d1d5db',
                borderRadius: '0.375rem',
                backgroundColor: 'white',
                fontSize: '0.875rem'
              }}
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="all">All time</option>
            </select>
          </div>
        </div>
        <div>
          <a 
            href="/dashboard" 
            style={{ 
              backgroundColor: '#6b7280', 
              color: 'white', 
              padding: '0.75rem 1.5rem', 
              borderRadius: '0.5rem', 
              textDecoration: 'none',
              fontWeight: '600',
              fontSize: '1rem',
              marginRight: '1rem'
            }}
          >
            Back to Dashboard
          </a>
          <a 
            href={`/events/${params.id}/check-in`}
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
            Check-in System
          </a>
        </div>
      </div>

      {/* Key Metrics */}
      <div style={{ display: 'grid', gap: '1.5rem', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', marginBottom: '2rem' }}>
        <div style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '0.75rem', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1rem' }}>
            <div style={{ 
              width: '3rem', 
              height: '3rem', 
              backgroundColor: '#dcfce7', 
              borderRadius: '0.5rem', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              fontSize: '1.5rem',
              marginRight: '1rem'
            }}>
              💰
            </div>
            <div>
              <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: '#111827' }}>Total Revenue</h3>
              <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#16a34a', margin: 0 }}>
                {formatCurrency(analytics.totalRevenue)}
              </p>
            </div>
          </div>
        </div>

        <div style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '0.75rem', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1rem' }}>
            <div style={{ 
              width: '3rem', 
              height: '3rem', 
              backgroundColor: '#dbeafe', 
              borderRadius: '0.5rem', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              fontSize: '1.5rem',
              marginRight: '1rem'
            }}>
              🎫
            </div>
            <div>
              <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: '#111827' }}>Tickets Sold</h3>
              <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#2563eb', margin: 0 }}>
                {analytics.totalTicketsSold}
              </p>
            </div>
          </div>
        </div>

        <div style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '0.75rem', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1rem' }}>
            <div style={{ 
              width: '3rem', 
              height: '3rem', 
              backgroundColor: '#fef3c7', 
              borderRadius: '0.5rem', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              fontSize: '1.5rem',
              marginRight: '1rem'
            }}>
              ✅
            </div>
            <div>
              <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: '#111827' }}>Check-ins</h3>
              <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#d97706', margin: 0 }}>
                {analytics.totalCheckIns}
              </p>
            </div>
          </div>
        </div>

        <div style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '0.75rem', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1rem' }}>
            <div style={{ 
              width: '3rem', 
              height: '3rem', 
              backgroundColor: '#e0e7ff', 
              borderRadius: '0.5rem', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              fontSize: '1.5rem',
              marginRight: '1rem'
            }}>
              📈
            </div>
            <div>
              <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: '#111827' }}>Check-in Rate</h3>
              <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#7c3aed', margin: 0 }}>
                {analytics.checkInRate.toFixed(1)}%
              </p>
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gap: '2rem', gridTemplateColumns: '1fr 1fr' }}>
        {/* Sales by Ticket Type */}
        <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: '0.75rem', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}>
          <h3 style={{ fontSize: '1.5rem', fontWeight: '600', marginBottom: '1.5rem' }}>Sales by Ticket Type</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {analytics.salesByTicketType.map((ticketType: any, index: number) => (
              <div key={index} style={{ 
                padding: '1rem', 
                backgroundColor: '#f9fafb', 
                borderRadius: '0.5rem',
                border: '1px solid #e5e7eb'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <h4 style={{ fontSize: '1rem', fontWeight: '600', margin: 0 }}>{ticketType.name}</h4>
                  <span style={{ fontSize: '1.125rem', fontWeight: '600', color: '#16a34a' }}>
                    {formatCurrency(ticketType.revenue)}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', color: '#6b7280' }}>
                  <span>{ticketType.sold} sold</span>
                  <span>{ticketType.available - ticketType.sold} remaining</span>
                </div>
                <div style={{ 
                  width: '100%', 
                  height: '0.5rem', 
                  backgroundColor: '#e5e7eb', 
                  borderRadius: '0.25rem', 
                  marginTop: '0.5rem',
                  overflow: 'hidden'
                }}>
                  <div style={{ 
                    width: `${(ticketType.sold / ticketType.available) * 100}%`, 
                    height: '100%', 
                    backgroundColor: '#3b82f6',
                    transition: 'width 0.3s ease'
                  }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sales Over Time */}
        <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: '0.75rem', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}>
          <h3 style={{ fontSize: '1.5rem', fontWeight: '600', marginBottom: '1.5rem' }}>Sales Over Time</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {analytics.salesOverTime.map((day: any, index: number) => (
              <div key={index} style={{ 
                padding: '0.75rem', 
                backgroundColor: '#f9fafb', 
                borderRadius: '0.375rem',
                border: '1px solid #e5e7eb'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.875rem', fontWeight: '500' }}>
                    {formatDate(day.date)}
                  </span>
                  <div style={{ display: 'flex', gap: '1rem', fontSize: '0.875rem' }}>
                    <span style={{ color: '#16a34a', fontWeight: '500' }}>
                      {formatCurrency(day.revenue)}
                    </span>
                    <span style={{ color: '#6b7280' }}>
                      {day.tickets} tickets
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: '0.75rem', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', marginTop: '2rem' }}>
        <h3 style={{ fontSize: '1.5rem', fontWeight: '600', marginBottom: '1.5rem' }}>Recent Orders</h3>
        <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
          {analytics.orders.slice(0, 10).map((order: any, index: number) => (
            <div key={index} style={{ 
              padding: '1rem', 
              borderBottom: index < analytics.orders.slice(0, 10).length - 1 ? '1px solid #e5e7eb' : 'none',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div>
                <div style={{ fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.25rem' }}>
                  Order #{order.order_number}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>
                  {order.customer_name} • {order.customer_email}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>
                  {new Date(order.created_at).toLocaleString()}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '1rem', fontWeight: '600', color: '#16a34a' }}>
                  {formatCurrency(order.total_amount)}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>
                  {order.tickets?.length || 0} tickets
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

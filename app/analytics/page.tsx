'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  DollarSign, 
  Calendar, 
  MapPin, 
  Download,
  RefreshCw,
  Home,
  LogOut,
  Plus,
  Ticket,
  Eye,
  Clock,
  CheckCircle,
  XCircle
} from 'lucide-react'

interface AnalyticsData {
  totalEvents: number
  totalRevenue: number
  totalTicketsSold: number
  totalAttendees: number
  recentEvents: any[]
  salesByMonth: any[]
  topEvents: any[]
  attendanceStats: any
}

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [timeRange, setTimeRange] = useState('30d')
  
  const supabase = createClient()

  useEffect(() => {
    fetchAnalytics()
  }, [timeRange])

  const fetchAnalytics = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      // Get organizer's events
      const { data: organizer } = await supabase
        .from('organizers')
        .select('id')
        .eq('user_id', user.id)
        .single()

      if (!organizer) return

      // Calculate date range
      const now = new Date()
      const daysAgo = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : 365
      const startDate = new Date(now.getTime() - (daysAgo * 24 * 60 * 60 * 1000))

      // Get events in time range
      const { data: events } = await supabase
        .from('events')
        .select(`
          *,
          ticket_types (
            id,
            name,
            price,
            quantity_available,
            quantity_sold
          ),
          orders (
            id,
            total_amount,
            status,
            created_at
          ),
          tickets (
            id,
            status,
            created_at
          )
        `)
        .eq('organizer_id', organizer.id)
        .gte('created_at', startDate.toISOString())
        .order('created_at', { ascending: false })

      if (!events) return

      // Calculate analytics
      const totalEvents = events.length
      const totalRevenue = events.reduce((sum, event) => 
        sum + (event.orders?.reduce((orderSum: number, order: any) => 
          orderSum + (order.status === 'completed' ? order.total_amount : 0), 0) || 0), 0)
      
      const totalTicketsSold = events.reduce((sum, event) => 
        sum + (event.ticket_types?.reduce((typeSum: number, type: any) => 
          typeSum + type.quantity_sold, 0) || 0), 0)

      const totalAttendees = events.reduce((sum, event) => 
        sum + (event.tickets?.filter((ticket: any) => ticket.status === 'active').length || 0), 0)

      // Get recent events (last 5)
      const recentEvents = events.slice(0, 5).map(event => ({
        id: event.id,
        title: event.title,
        start_date: event.start_date,
        venue_name: event.venue_name,
        total_sales: event.orders?.reduce((sum: number, order: any) => 
          sum + (order.status === 'completed' ? order.total_amount : 0), 0) || 0,
        tickets_sold: event.ticket_types?.reduce((sum: number, type: any) => 
          sum + type.quantity_sold, 0) || 0,
        status: event.status
      }))

      // Get top events by revenue
      const topEvents = events
        .map(event => ({
          id: event.id,
          title: event.title,
          revenue: event.orders?.reduce((sum: number, order: any) => 
            sum + (order.status === 'completed' ? order.total_amount : 0), 0) || 0,
          tickets_sold: event.ticket_types?.reduce((sum: number, type: any) => 
            sum + type.quantity_sold, 0) || 0
        }))
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 5)

      // Mock sales by month data (in real app, this would be calculated from orders)
      const salesByMonth = [
        { month: 'Jan', revenue: 12000, tickets: 150 },
        { month: 'Feb', revenue: 18000, tickets: 220 },
        { month: 'Mar', revenue: 15000, tickets: 180 },
        { month: 'Apr', revenue: 25000, tickets: 300 },
        { month: 'May', revenue: 22000, tickets: 280 },
        { month: 'Jun', revenue: 30000, tickets: 350 }
      ]

      // Mock attendance stats
      const attendanceStats = {
        checkInRate: 85,
        averageCheckInTime: '2.5 minutes',
        peakAttendanceHour: '7:00 PM',
        noShowRate: 15
      }

      setAnalytics({
        totalEvents,
        totalRevenue,
        totalTicketsSold,
        totalAttendees,
        recentEvents,
        salesByMonth,
        topEvents,
        attendanceStats
      })
    } catch (error) {
      console.error('Error fetching analytics:', error)
      setError('Failed to load analytics data')
    } finally {
      setLoading(false)
    }
  }

  const exportReport = async (format: 'csv' | 'pdf') => {
    // In a real app, this would call an API endpoint to generate reports
    alert(`Exporting ${format.toUpperCase()} report...`)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-gray-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading analytics...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-red-600">Error</CardTitle>
            <CardDescription>{error}</CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <Button onClick={fetchAnalytics}>
              <RefreshCw className="mr-2 h-4 w-4" />
              Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg">
        <div className="flex h-full flex-col">
          {/* Logo */}
          <div className="flex h-16 items-center justify-center border-b px-4">
            <h1 className="text-xl font-bold text-gray-900">Dig-It Ticketing</h1>
          </div>
          
          {/* Navigation */}
          <nav className="flex-1 space-y-1 p-4">
            <Button variant="ghost" className="w-full justify-start" asChild>
              <a href="/dashboard">
                <Home className="mr-2 h-4 w-4" />
                Dashboard
              </a>
            </Button>
            <Button variant="ghost" className="w-full justify-start" asChild>
              <a href="/events">
                <Calendar className="mr-2 h-4 w-4" />
                Events
              </a>
            </Button>
            <Button variant="ghost" className="w-full justify-start" asChild>
              <a href="/events/new">
                <Plus className="mr-2 h-4 w-4" />
                Create Event
              </a>
            </Button>
            <Button variant="ghost" className="w-full justify-start" asChild>
              <a href="/tickets/manage">
                <Ticket className="mr-2 h-4 w-4" />
                My Tickets
              </a>
            </Button>
            <Button variant="secondary" className="w-full justify-start">
              <BarChart3 className="mr-2 h-4 w-4" />
              Analytics
            </Button>
          </nav>
          
          <Separator />
          
          {/* User section */}
          <div className="p-4">
            <Button 
              variant="outline" 
              size="sm" 
              className="w-full"
              onClick={async () => {
                await supabase.auth.signOut()
                window.location.href = '/'
              }}
            >
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="pl-64">
        <div className="p-8">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
                <p className="text-gray-600 mt-2">
                  Track your event performance and sales metrics
                </p>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Button
                    variant={timeRange === '7d' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setTimeRange('7d')}
                  >
                    7 Days
                  </Button>
                  <Button
                    variant={timeRange === '30d' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setTimeRange('30d')}
                  >
                    30 Days
                  </Button>
                  <Button
                    variant={timeRange === '1y' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setTimeRange('1y')}
                  >
                    1 Year
                  </Button>
                </div>
                <Button onClick={() => fetchAnalytics()}>
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Refresh
                </Button>
              </div>
            </div>
          </div>

          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Events</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{analytics?.totalEvents || 0}</div>
                <p className="text-xs text-muted-foreground">
                  Events created in selected period
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  GHS {(analytics?.totalRevenue || 0).toLocaleString()}
                </div>
                <p className="text-xs text-muted-foreground">
                  Revenue from completed orders
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Tickets Sold</CardTitle>
                <Ticket className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{analytics?.totalTicketsSold || 0}</div>
                <p className="text-xs text-muted-foreground">
                  Total tickets sold
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Attendees</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{analytics?.totalAttendees || 0}</div>
                <p className="text-xs text-muted-foreground">
                  Attendees with active tickets
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Charts and Tables */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            {/* Recent Events */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Events</CardTitle>
                <CardDescription>Your latest events and their performance</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {analytics?.recentEvents.map((event) => (
                    <div key={event.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex-1">
                        <h4 className="font-semibold">{event.title}</h4>
                        <div className="flex items-center gap-4 text-sm text-gray-600 mt-1">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            {new Date(event.start_date).toLocaleDateString()}
                          </span>
                          <span className="flex items-center gap-1">
                            <MapPin className="h-4 w-4" />
                            {event.venue_name}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-green-600">
                          GHS {event.total_sales.toLocaleString()}
                        </div>
                        <div className="text-sm text-gray-600">
                          {event.tickets_sold} tickets
                        </div>
                        <Badge variant={event.status === 'published' ? 'default' : 'secondary'}>
                          {event.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Top Events by Revenue */}
            <Card>
              <CardHeader>
                <CardTitle>Top Events by Revenue</CardTitle>
                <CardDescription>Your highest performing events</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {analytics?.topEvents.map((event, index) => (
                    <div key={event.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                          <span className="text-sm font-bold text-blue-600">#{index + 1}</span>
                        </div>
                        <div>
                          <h4 className="font-semibold">{event.title}</h4>
                          <p className="text-sm text-gray-600">{event.tickets_sold} tickets sold</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-green-600">
                          GHS {event.revenue.toLocaleString()}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Attendance Analytics */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  Check-in Rate
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-green-600">
                  {analytics?.attendanceStats.checkInRate}%
                </div>
                <p className="text-sm text-gray-600 mt-2">
                  Average check-in rate across all events
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-blue-600" />
                  Avg Check-in Time
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-blue-600">
                  {analytics?.attendanceStats.averageCheckInTime}
                </div>
                <p className="text-sm text-gray-600 mt-2">
                  Average time per attendee check-in
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Eye className="h-5 w-5 text-purple-600" />
                  Peak Attendance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-purple-600">
                  {analytics?.attendanceStats.peakAttendanceHour}
                </div>
                <p className="text-sm text-gray-600 mt-2">
                  Most common check-in time
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Export Reports */}
          <Card>
            <CardHeader>
              <CardTitle>Export Reports</CardTitle>
              <CardDescription>Download detailed analytics reports</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-4">
                <Button onClick={() => exportReport('csv')}>
                  <Download className="mr-2 h-4 w-4" />
                  Export CSV
                </Button>
                <Button variant="outline" onClick={() => exportReport('pdf')}>
                  <Download className="mr-2 h-4 w-4" />
                  Export PDF
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

'use client'

import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { 
  Calendar, 
  Users, 
  DollarSign, 
  TrendingUp, 
  Plus, 
  BarChart3, 
  Ticket,
  LogOut,
  Home,
  Settings
} from 'lucide-react'

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null)
  const [organizer, setOrganizer] = useState<any>(null)
  const [events, setEvents] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  
  const supabase = createClient()
  const router = useRouter()

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const { data: { user }, error: authError } = await supabase.auth.getUser()
        
        if (authError || !user) {
          router.push('/auth/login')
          return
        }

        setUser(user)

        const { data: organizer, error: organizerError } = await supabase
          .from('organizers')
          .select('*')
          .eq('user_id', user.id)
          .single()

        if (organizerError || !organizer) {
          router.push('/auth/setup')
          return
        }

        setOrganizer(organizer)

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
            )
          `)
          .eq('organizer_id', organizer.id)
          .order('created_at', { ascending: false })

        setEvents(events || [])
      } catch (err: any) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    checkAuth()
  }, [supabase, router])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-gray-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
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
          <CardContent>
            <Button 
              onClick={() => router.push('/auth/login')}
              className="w-full"
            >
              Go to Login
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Calculate totals
  const totalEvents = events?.length || 0
  const totalTicketsSold = events?.reduce((total, event) => 
    total + (event.ticket_types?.reduce((ticketTotal: number, tt: any) => 
      ticketTotal + tt.quantity_sold, 0) || 0), 0) || 0
  const totalRevenue = events?.reduce((total, event) => 
    total + (event.ticket_types?.reduce((revenueTotal: number, tt: any) => 
      revenueTotal + (tt.price * tt.quantity_sold), 0) || 0), 0) || 0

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
            <Button variant="secondary" className="w-full justify-start" asChild>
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
            <Button variant="ghost" className="w-full justify-start" asChild>
              <a href="/analytics">
                <BarChart3 className="mr-2 h-4 w-4" />
                Analytics
              </a>
            </Button>
          </nav>
          
          <Separator />
          
          {/* User section */}
          <div className="p-4">
            <div className="flex items-center space-x-3 mb-3">
              <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                <span className="text-white text-sm font-medium">
                  {organizer?.organization_name?.charAt(0) || 'O'}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {organizer?.organization_name || 'Organizer'}
                </p>
                <p className="text-xs text-gray-500 truncate">
                  {user?.email}
                </p>
              </div>
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              className="w-full"
              onClick={async () => {
                await supabase.auth.signOut()
                router.push('/')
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
            <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-gray-600 mt-2">
              Welcome back, {organizer?.organization_name}! Here's your event management overview.
            </p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Events</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{totalEvents}</div>
                <p className="text-xs text-muted-foreground">
                  Active events
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Tickets Sold</CardTitle>
                <Ticket className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{totalTicketsSold}</div>
                <p className="text-xs text-muted-foreground">
                  Across all events
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Revenue</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">GHS {totalRevenue.toFixed(2)}</div>
                <p className="text-xs text-muted-foreground">
                  Total earnings
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Growth</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">+12%</div>
                <p className="text-xs text-muted-foreground">
                  From last month
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Recent Events */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Recent Events</CardTitle>
              <CardDescription>
                Your latest events and their performance
              </CardDescription>
            </CardHeader>
            <CardContent>
              {events.length === 0 ? (
                <div className="text-center py-8">
                  <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No events yet</h3>
                  <p className="text-gray-600 mb-4">Get started by creating your first event</p>
                  <Button asChild>
                    <a href="/events/new">
                      <Plus className="mr-2 h-4 w-4" />
                      Create Event
                    </a>
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {events.slice(0, 5).map((event) => {
                    const totalTickets = event.ticket_types?.reduce((total: number, tt: any) => 
                      total + tt.quantity_sold, 0) || 0
                    const totalEventRevenue = event.ticket_types?.reduce((total: number, tt: any) => 
                      total + (tt.price * tt.quantity_sold), 0) || 0
                    
                    return (
                      <div key={event.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex-1">
                          <h4 className="font-medium text-gray-900">{event.title}</h4>
                          <p className="text-sm text-gray-600">{event.venue_name}</p>
                          <div className="flex items-center space-x-4 mt-2">
                            <Badge variant="outline">
                              {new Date(event.start_date).toLocaleDateString()}
                            </Badge>
                            <span className="text-sm text-gray-500">
                              {totalTickets} tickets sold
                            </span>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-medium text-gray-900">GHS {totalEventRevenue.toFixed(2)}</p>
                          <p className="text-sm text-gray-500">Revenue</p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>
                Common tasks and shortcuts
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Button asChild className="h-20 flex-col">
                  <a href="/events/new">
                    <Plus className="h-6 w-6 mb-2" />
                    Create New Event
                  </a>
                </Button>
                <Button variant="outline" asChild className="h-20 flex-col">
                  <a href="/events">
                    <Calendar className="h-6 w-6 mb-2" />
                    Manage Events
                  </a>
                </Button>
                <Button variant="outline" asChild className="h-20 flex-col">
                  <a href="/analytics">
                    <BarChart3 className="h-6 w-6 mb-2" />
                    View Analytics
                  </a>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
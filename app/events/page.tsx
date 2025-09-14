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
  Plus, 
  BarChart3, 
  CheckCircle,
  LogOut,
  Home,
  Ticket,
  DollarSign,
  Users
} from 'lucide-react'

export default function EventsPage() {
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
          <p className="text-gray-600">Loading events...</p>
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
            <Button variant="secondary" className="w-full justify-start" asChild>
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
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Events</h1>
              <p className="text-gray-600 mt-2">
                Manage your events and ticket types
              </p>
            </div>
            <Button asChild>
              <a href="/events/new">
                <Plus className="mr-2 h-4 w-4" />
                Create Event
              </a>
            </Button>
          </div>

          {/* Events List */}
          {events && events.length > 0 ? (
            <div className="space-y-6">
              {events.map((event) => {
                const totalTickets = event.ticket_types?.reduce((total: number, tt: any) => 
                  total + tt.quantity_sold, 0) || 0
                const totalEventRevenue = event.ticket_types?.reduce((total: number, tt: any) => 
                  total + (tt.price * tt.quantity_sold), 0) || 0
                
                return (
                  <Card key={event.id} className="hover:shadow-lg transition-shadow">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-xl">{event.title}</CardTitle>
                          <CardDescription className="mt-2">
                            <div className="flex items-center gap-4 text-sm">
                              <span className="flex items-center gap-1">
                                <Calendar className="h-4 w-4" />
                                {new Date(event.start_date).toLocaleDateString()}
                              </span>
                              <span className="flex items-center gap-1">
                                <Users className="h-4 w-4" />
                                {event.venue_name}
                              </span>
                            </div>
                          </CardDescription>
                          <p className="text-gray-600 mt-2">{event.description}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant={event.status === 'published' ? 'default' : 'secondary'}>
                            {event.status}
                          </Badge>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="grid md:grid-cols-3 gap-6 mb-6">
                        {/* Ticket Types */}
                        <div>
                          <h4 className="font-semibold text-gray-900 mb-3">Ticket Types</h4>
                          <div className="space-y-2">
                            {event.ticket_types?.map((ticketType: any) => (
                              <div key={ticketType.id} className="flex justify-between items-center text-sm">
                                <span>{ticketType.name}</span>
                                <span className="text-gray-500">
                                  {ticketType.quantity_sold}/{ticketType.quantity_available}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                        
                        {/* Sales Stats */}
                        <div>
                          <h4 className="font-semibold text-gray-900 mb-3">Sales</h4>
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <Ticket className="h-4 w-4 text-blue-600" />
                              <span className="text-sm">{totalTickets} tickets sold</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <DollarSign className="h-4 w-4 text-green-600" />
                              <span className="text-sm">GHS {totalEventRevenue.toFixed(2)}</span>
                            </div>
                          </div>
                        </div>
                        
                        {/* Actions */}
                        <div>
                          <h4 className="font-semibold text-gray-900 mb-3">Actions</h4>
                          <div className="space-y-2">
                            <Button size="sm" asChild className="w-full">
                              <a href={`/events/${event.id}`}>
                                <CheckCircle className="mr-2 h-4 w-4" />
                                Manage
                              </a>
                            </Button>
                            <Button size="sm" variant="outline" asChild className="w-full">
                              <a href={`/events/${event.id}/analytics`}>
                                <BarChart3 className="mr-2 h-4 w-4" />
                                Analytics
                              </a>
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          ) : (
            /* Empty State */
            <Card>
              <CardContent className="text-center py-12">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Calendar className="h-8 w-8 text-gray-400" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No events yet</h3>
                <p className="text-gray-600 mb-6 max-w-md mx-auto">
                  Create your first event to start selling tickets and managing attendees.
                </p>
                <div className="space-y-3">
                  <Button asChild>
                    <a href="/events/new">
                      <Plus className="mr-2 h-4 w-4" />
                      Create Your First Event
                    </a>
                  </Button>
                  <Button variant="outline" asChild>
                    <a href="/dashboard">
                      Back to Dashboard
                    </a>
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
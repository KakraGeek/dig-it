'use client'

import { createClient } from '@/lib/supabase/client'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  Calendar, 
  MapPin, 
  Users, 
  DollarSign, 
  Ticket, 
  ArrowLeft,
  Search,
  Filter,
  Star
} from 'lucide-react'

export default function PublicEventsPage() {
  const [events, setEvents] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  
  const supabase = createClient()

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const { data: events, error } = await supabase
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
            organizers (
              organization_name,
              business_type
            )
          `)
          .eq('status', 'published')
          .gte('start_date', new Date().toISOString())
          .order('start_date', { ascending: true })

        if (error) {
          setError(error.message)
        } else {
          setEvents(events || [])
        }
      } catch (err: any) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchEvents()
  }, [supabase])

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
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white">
        <div className="container mx-auto px-4 py-16">
          <div className="text-center">
            <div className="mb-6">
              <Button variant="ghost" asChild className="text-white hover:text-gray-200 mb-4">
                <a href="/">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to Home
                </a>
              </Button>
            </div>
            <div className="inline-flex items-center justify-center w-16 h-16 bg-white bg-opacity-20 rounded-full mb-6">
              <span className="text-3xl">🎫</span>
            </div>
            <h1 className="text-4xl font-bold mb-4">Dig-It Events</h1>
            <p className="text-xl text-blue-100 mb-8">
              Discover amazing events happening in Ghana and across Africa
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" asChild>
                <a href="/auth/login">
                  <Star className="mr-2 h-5 w-5" />
                  Organizer Login
                </a>
              </Button>
              <Button size="lg" variant="outline" className="bg-white bg-opacity-10 border-white text-white hover:bg-white hover:text-gray-900" asChild>
                <a href="/">
                  Back to Home
                </a>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Events Section */}
      <div className="container mx-auto px-4 py-12">
        {/* Search and Filter Bar */}
        <div className="mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search events..."
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
                <Button variant="outline">
                  <Filter className="mr-2 h-4 w-4" />
                  Filter
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Events Grid */}
        {events.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Calendar className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No events found</h3>
              <p className="text-gray-600 mb-6 max-w-md mx-auto">
                There are no upcoming events at the moment. Check back later for new events!
              </p>
              <Button asChild>
                <a href="/auth/login">
                  Become an Organizer
                </a>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((event) => {
              const totalTickets = event.ticket_types?.reduce((total: number, tt: any) => 
                total + tt.quantity_sold, 0) || 0
              const totalAvailable = event.ticket_types?.reduce((total: number, tt: any) => 
                total + tt.quantity_available, 0) || 0
              const lowestPrice = event.ticket_types?.reduce((min: number, tt: any) => 
                Math.min(min, tt.price), Infinity) || 0
              
              return (
                <Card key={event.id} className="hover:shadow-lg transition-shadow overflow-hidden">
                  <div className="aspect-video bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                    <Calendar className="h-12 w-12 text-white opacity-80" />
                  </div>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg line-clamp-2">{event.title}</CardTitle>
                        <CardDescription className="mt-2">
                          <div className="flex items-center gap-4 text-sm">
                            <span className="flex items-center gap-1">
                              <Calendar className="h-4 w-4" />
                              {new Date(event.start_date).toLocaleDateString('en-US', {
                                weekday: 'short',
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </span>
                            <span className="flex items-center gap-1">
                              <MapPin className="h-4 w-4" />
                              {event.venue_name}
                            </span>
                          </div>
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                      {event.description}
                    </p>
                    
                    <div className="space-y-3">
                      {/* Organizer */}
                      <div className="flex items-center gap-2 text-sm">
                        <Users className="h-4 w-4 text-gray-400" />
                        <span className="text-gray-600">Organized by</span>
                        <span className="font-medium">{event.organizers?.organization_name || 'Unknown'}</span>
                      </div>
                      
                      {/* Ticket Info */}
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <Ticket className="h-4 w-4 text-blue-600" />
                          <span className="text-gray-600">
                            {totalTickets}/{totalAvailable} sold
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <DollarSign className="h-4 w-4 text-green-600" />
                          <span className="font-semibold text-green-600">
                            From {event.ticket_types?.[0]?.currency || 'GHS'} {lowestPrice}
                          </span>
                        </div>
                      </div>
                      
                      {/* Status Badge */}
                      <div className="flex justify-between items-center">
                        <Badge variant={totalAvailable > totalTickets ? 'default' : 'destructive'}>
                          {totalAvailable > totalTickets ? 'Available' : 'Sold Out'}
                        </Badge>
                        <Button size="sm" asChild>
                          <a href={`/events/public/${event.id}`}>
                            View Details
                          </a>
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </div>

      {/* Footer CTA */}
      <div className="bg-gray-900 text-white py-16">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Create Events?</h2>
          <p className="text-gray-300 mb-8 max-w-2xl mx-auto">
            Join thousands of event organizers who trust Dig-It for their ticketing needs. 
            Create, manage, and sell tickets for your events with ease.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" asChild>
              <a href="/auth/signup">
                Get Started Free
              </a>
            </Button>
            <Button size="lg" variant="outline" className="border-gray-600 text-white hover:bg-gray-800" asChild>
              <a href="/auth/login">
                Sign In
              </a>
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
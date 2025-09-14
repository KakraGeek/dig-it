import { createEvent } from '@/app/actions/events'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import Link from 'next/link'

export default function CreateEventPage() {
  return (
    <div className="container mx-auto py-8">
      {/* Navigation Header */}
      <div style={{ 
        backgroundColor: 'white', 
        padding: '1rem 2rem', 
        borderRadius: '0.5rem', 
        boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
        marginBottom: '2rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', margin: 0 }}>
            Dig-It Ticketing
          </h1>
          <nav style={{ display: 'flex', gap: '1.5rem' }}>
            <a 
              href="/dashboard" 
              style={{ 
                color: '#6b7280', 
                textDecoration: 'none', 
                fontWeight: '500',
                padding: '0.5rem 1rem',
                borderRadius: '0.375rem',
                transition: 'all 0.2s'
              }}
            >
              Dashboard
            </a>
            <a 
              href="/events" 
              style={{ 
                color: '#6b7280', 
                textDecoration: 'none', 
                fontWeight: '500',
                padding: '0.5rem 1rem',
                borderRadius: '0.375rem',
                transition: 'all 0.2s'
              }}
            >
              Events
            </a>
            <a 
              href="/events/new" 
              style={{ 
                color: '#3b82f6', 
                textDecoration: 'none', 
                fontWeight: '500',
                padding: '0.5rem 1rem',
                borderRadius: '0.375rem',
                backgroundColor: '#eff6ff'
              }}
            >
              Create Event
            </a>
          </nav>
        </div>
      </div>

      <div className="mb-8">
        <h1 className="text-3xl font-bold">Create New Event</h1>
        <p className="text-muted-foreground">
          Set up your event details and start selling tickets
        </p>
      </div>

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Event Information</CardTitle>
          <CardDescription>
            Fill in the details for your event
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={createEvent} className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label htmlFor="title" className="block text-sm font-medium mb-2">
                  Event Title *
                </label>
                <Input
                  id="title"
                  name="title"
                  placeholder="Enter event title"
                  required
                />
              </div>
              <div>
                <label htmlFor="category" className="block text-sm font-medium mb-2">
                  Category
                </label>
                <Input
                  id="category"
                  name="category"
                  placeholder="e.g., Concert, Conference"
                />
              </div>
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-medium mb-2">
                Description
              </label>
              <textarea
                id="description"
                name="description"
                rows={4}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                placeholder="Describe your event"
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label htmlFor="venue_name" className="block text-sm font-medium mb-2">
                  Venue Name *
                </label>
                <Input
                  id="venue_name"
                  name="venue_name"
                  placeholder="Enter venue name"
                  required
                />
              </div>
              <div>
                <label htmlFor="capacity" className="block text-sm font-medium mb-2">
                  Capacity
                </label>
                <Input
                  id="capacity"
                  name="capacity"
                  type="number"
                  placeholder="Maximum attendees"
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label htmlFor="start_date" className="block text-sm font-medium mb-2">
                  Start Date & Time *
                </label>
                <Input
                  id="start_date"
                  name="start_date"
                  type="datetime-local"
                  required
                />
              </div>
              <div>
                <label htmlFor="end_date" className="block text-sm font-medium mb-2">
                  End Date & Time *
                </label>
                <Input
                  id="end_date"
                  name="end_date"
                  type="datetime-local"
                  required
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label htmlFor="primary_color" className="block text-sm font-medium mb-2">
                  Primary Color
                </label>
                <Input
                  id="primary_color"
                  name="primary_color"
                  type="color"
                  defaultValue="#000000"
                />
              </div>
              <div>
                <label htmlFor="secondary_color" className="block text-sm font-medium mb-2">
                  Secondary Color
                </label>
                <Input
                  id="secondary_color"
                  name="secondary_color"
                  type="color"
                  defaultValue="#ffffff"
                />
              </div>
            </div>

            <div className="flex gap-4">
              <Button type="submit">Create Event</Button>
              <Button variant="outline" asChild>
                <Link href="/events">Cancel</Link>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

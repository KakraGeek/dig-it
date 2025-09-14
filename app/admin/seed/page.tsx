'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function SeedPage() {
  const [isSeeding, setIsSeeding] = useState(false)
  const [logs, setLogs] = useState<string[]>([])
  const [isComplete, setIsComplete] = useState(false)

  const addLog = (message: string) => {
    setLogs(prev => [...prev, message])
  }

  const supabase = createClient()

  const seedDatabase = async () => {
    setIsSeeding(true)
    setLogs([])
    setIsComplete(false)

    try {
      addLog('🌱 Starting database seeding...')
      
      // Check if user is authenticated
      const { data: { user }, error: userError } = await supabase.auth.getUser()
      
      if (userError || !user) {
        addLog('❌ No authenticated user found. Please log in first.')
        addLog('   Visit /auth/login and complete the authentication flow')
        return
      }
      
      addLog(`✅ Found authenticated user: ${user.id}`)
      
      // Create organizer profile if it doesn't exist
      const { data: existingOrganizer } = await supabase
        .from('organizers')
        .select('id')
        .eq('user_id', user.id)
        .single()
      
      let organizerId = existingOrganizer?.id
      
      if (!organizerId) {
        addLog('📝 Creating organizer profile...')
        const { data: organizer, error: organizerError } = await supabase
          .from('organizers')
          .insert({
            user_id: user.id,
            organization_name: 'Accra Events Hub',
            business_type: 'Event Management',
            tax_id: 'C123456789',
            address: {
              street: '123 Independence Avenue',
              city: 'Accra',
              region: 'Greater Accra',
              country: 'Ghana',
              postal_code: 'GA-123-4567'
            },
            phone: '+233 24 123 4567',
            email: 'info@accraeventshub.com',
            website: 'https://accraeventshub.com'
          })
          .select('id')
          .single()
        
        if (organizerError) {
          addLog(`❌ Error creating organizer: ${organizerError.message}`)
          return
        }
        
        organizerId = organizer.id
        addLog(`✅ Created organizer profile: ${organizerId}`)
      } else {
        addLog(`✅ Using existing organizer: ${organizerId}`)
      }
      
      // Sample events data
      const events = [
        {
          organizer_id: organizerId,
          title: 'Ghana Tech Summit 2025',
          description: 'Join us for the biggest technology conference in West Africa! Featuring keynote speakers from leading tech companies, workshops on AI and machine learning, networking sessions, and startup pitch competitions.',
          category: 'Technology',
          event_type: 'conference',
          venue_name: 'Accra International Conference Centre',
          venue_address: {
            street: 'Independence Avenue',
            city: 'Accra',
            region: 'Greater Accra',
            country: 'Ghana',
            postal_code: 'GA-123-4567'
          },
          start_date: '2025-10-15T09:00:00Z',
          end_date: '2025-10-17T18:00:00Z',
          timezone: 'Africa/Accra',
          capacity: 1000,
          status: 'published',
          is_public: true,
          slug: 'ghana-tech-summit-2025',
          primary_color: '#1e40af',
          secondary_color: '#ffffff',
          custom_fields: [
            { name: 'Dietary Requirements', type: 'text', required: false },
            { name: 'Company', type: 'text', required: false }
          ],
          settings: {
            allow_transfers: true,
            require_id_verification: false,
            send_reminders: true
          }
        },
        {
          organizer_id: organizerId,
          title: 'AfroBeats Festival Accra',
          description: 'Experience the best of African music at the premier AfroBeats festival! Featuring top artists from Ghana, Nigeria, South Africa, and beyond. Enjoy live performances, food vendors, art installations, and cultural exhibitions.',
          category: 'Music',
          event_type: 'festival',
          venue_name: 'Labadi Beach Resort',
          venue_address: {
            street: 'Labadi Beach Road',
            city: 'Accra',
            region: 'Greater Accra',
            country: 'Ghana',
            postal_code: 'GA-234-5678'
          },
          start_date: '2025-11-22T16:00:00Z',
          end_date: '2025-11-23T23:00:00Z',
          timezone: 'Africa/Accra',
          capacity: 5000,
          status: 'published',
          is_public: true,
          slug: 'afrobeats-festival-accra-2025',
          primary_color: '#dc2626',
          secondary_color: '#fbbf24',
          custom_fields: [
            { name: 'Age Verification', type: 'select', options: ['18+', '21+'], required: true },
            { name: 'Emergency Contact', type: 'text', required: true }
          ],
          settings: {
            allow_transfers: true,
            require_id_verification: true,
            send_reminders: true
          }
        },
        {
          organizer_id: organizerId,
          title: 'Entrepreneurship Masterclass 2025',
          description: 'A comprehensive workshop for aspiring and existing entrepreneurs. Learn from successful business leaders about funding strategies, market analysis, digital marketing, and scaling your business.',
          category: 'Business',
          event_type: 'workshop',
          venue_name: 'Kempinski Hotel Gold Coast City',
          venue_address: {
            street: 'Ridge Road',
            city: 'Accra',
            region: 'Greater Accra',
            country: 'Ghana',
            postal_code: 'GA-345-6789'
          },
          start_date: '2025-12-05T08:30:00Z',
          end_date: '2025-12-05T17:00:00Z',
          timezone: 'Africa/Accra',
          capacity: 150,
          status: 'published',
          is_public: true,
          slug: 'entrepreneurship-masterclass-2025',
          primary_color: '#059669',
          secondary_color: '#ffffff',
          custom_fields: [
            { name: 'Business Stage', type: 'select', options: ['Idea Stage', 'Startup', 'Growing', 'Established'], required: true },
            { name: 'Industry', type: 'text', required: false }
          ],
          settings: {
            allow_transfers: false,
            require_id_verification: false,
            send_reminders: true
          }
        },
        {
          organizer_id: organizerId,
          title: 'Ghana Cultural Heritage Festival',
          description: 'Celebrate Ghana\'s rich cultural heritage with traditional music, dance, food, and art. Experience performances from various ethnic groups, taste authentic Ghanaian cuisine, participate in cultural workshops, and learn about traditional crafts.',
          category: 'Culture',
          event_type: 'festival',
          venue_name: 'National Theatre of Ghana',
          venue_address: {
            street: 'South Liberation Road',
            city: 'Accra',
            region: 'Greater Accra',
            country: 'Ghana',
            postal_code: 'GA-456-7890'
          },
          start_date: '2025-12-28T10:00:00Z',
          end_date: '2025-12-29T20:00:00Z',
          timezone: 'Africa/Accra',
          capacity: 800,
          status: 'published',
          is_public: true,
          slug: 'ghana-cultural-heritage-festival-2025',
          primary_color: '#7c3aed',
          secondary_color: '#fbbf24',
          custom_fields: [
            { name: 'Ethnic Group', type: 'select', options: ['Akan', 'Ewe', 'Ga', 'Mole-Dagbani', 'Other'], required: false },
            { name: 'Dietary Restrictions', type: 'text', required: false }
          ],
          settings: {
            allow_transfers: true,
            require_id_verification: false,
            send_reminders: true
          }
        }
      ]
      
      // Insert events
      addLog('📝 Creating events...')
      const { data: createdEvents, error: eventsError } = await supabase
        .from('events')
        .insert(events)
        .select('id, title, slug')
      
      if (eventsError) {
        addLog(`❌ Error creating events: ${eventsError.message}`)
        return
      }
      
      addLog(`✅ Created ${createdEvents.length} events:`)
      createdEvents.forEach(event => {
        addLog(`   • ${event.title} (${event.slug})`)
      })
      
      // Create ticket types for each event
      addLog('\n🎫 Creating ticket types...')
      
      const ticketTypes = [
        // Tech Summit tickets
        {
          event_id: createdEvents[0].id,
          name: 'Early Bird',
          description: 'Early bird pricing for tech enthusiasts. Includes access to all sessions, networking events, and conference materials.',
          price: 150.00,
          currency: 'GHS',
          quantity_available: 200,
          sales_start_date: '2025-09-01T00:00:00Z',
          sales_end_date: '2025-10-01T23:59:59Z',
          is_active: true
        },
        {
          event_id: createdEvents[0].id,
          name: 'Regular',
          description: 'Standard conference ticket with access to all sessions, networking events, and conference materials.',
          price: 200.00,
          currency: 'GHS',
          quantity_available: 600,
          sales_start_date: '2025-10-01T00:00:00Z',
          sales_end_date: '2025-10-14T23:59:59Z',
          is_active: true
        },
        {
          event_id: createdEvents[0].id,
          name: 'VIP',
          description: 'VIP experience with premium seating, exclusive networking dinner, and meet & greet with speakers.',
          price: 350.00,
          currency: 'GHS',
          quantity_available: 100,
          sales_start_date: '2025-09-01T00:00:00Z',
          sales_end_date: '2025-10-14T23:59:59Z',
          is_active: true
        },
        {
          event_id: createdEvents[0].id,
          name: 'Student',
          description: 'Discounted ticket for students with valid ID. Includes access to all sessions and networking events.',
          price: 75.00,
          currency: 'GHS',
          quantity_available: 100,
          sales_start_date: '2025-09-01T00:00:00Z',
          sales_end_date: '2025-10-14T23:59:59Z',
          is_active: true,
          custom_fields: [
            { name: 'Student ID Number', type: 'text', required: true },
            { name: 'Institution', type: 'text', required: true }
          ]
        },
        // AfroBeats Festival tickets
        {
          event_id: createdEvents[1].id,
          name: 'General Admission',
          description: 'Access to all festival areas, live performances, food vendors, and cultural exhibitions.',
          price: 80.00,
          currency: 'GHS',
          quantity_available: 4000,
          sales_start_date: '2025-10-01T00:00:00Z',
          sales_end_date: '2025-11-21T23:59:59Z',
          is_active: true
        },
        {
          event_id: createdEvents[1].id,
          name: 'VIP Experience',
          description: 'Premium viewing area, complimentary drinks, exclusive artist meet & greet, and priority access.',
          price: 200.00,
          currency: 'GHS',
          quantity_available: 500,
          sales_start_date: '2025-10-01T00:00:00Z',
          sales_end_date: '2025-11-21T23:59:59Z',
          is_active: true
        },
        // Entrepreneurship Workshop tickets
        {
          event_id: createdEvents[2].id,
          name: 'Standard Workshop',
          description: 'Full-day workshop with all sessions, materials, lunch, and networking opportunities.',
          price: 120.00,
          currency: 'GHS',
          quantity_available: 100,
          sales_start_date: '2025-11-01T00:00:00Z',
          sales_end_date: '2025-12-04T23:59:59Z',
          is_active: true
        },
        {
          event_id: createdEvents[2].id,
          name: 'Premium Package',
          description: 'Includes workshop, one-on-one mentoring session, business plan review, and follow-up consultation.',
          price: 250.00,
          currency: 'GHS',
          quantity_available: 50,
          sales_start_date: '2025-11-01T00:00:00Z',
          sales_end_date: '2025-12-04T23:59:59Z',
          is_active: true
        },
        // Cultural Festival tickets
        {
          event_id: createdEvents[3].id,
          name: 'Single Day Pass',
          description: 'Access to all cultural performances, exhibitions, and workshops for one day.',
          price: 25.00,
          currency: 'GHS',
          quantity_available: 400,
          sales_start_date: '2025-11-15T00:00:00Z',
          sales_end_date: '2025-12-27T23:59:59Z',
          is_active: true
        },
        {
          event_id: createdEvents[3].id,
          name: 'Two-Day Pass',
          description: 'Access to all cultural performances, exhibitions, and workshops for both days.',
          price: 40.00,
          currency: 'GHS',
          quantity_available: 300,
          sales_start_date: '2025-11-15T00:00:00Z',
          sales_end_date: '2025-12-27T23:59:59Z',
          is_active: true
        },
        {
          event_id: createdEvents[3].id,
          name: 'Family Package',
          description: 'Two-day pass for up to 4 family members (2 adults + 2 children under 16).',
          price: 100.00,
          currency: 'GHS',
          quantity_available: 100,
          sales_start_date: '2025-11-15T00:00:00Z',
          sales_end_date: '2025-12-27T23:59:59Z',
          is_active: true
        }
      ]
      
      const { data: createdTicketTypes, error: ticketTypesError } = await supabase
        .from('ticket_types')
        .insert(ticketTypes)
        .select('id, name, price, currency')
      
      if (ticketTypesError) {
        addLog(`❌ Error creating ticket types: ${ticketTypesError.message}`)
        return
      }
      
      addLog(`✅ Created ${createdTicketTypes.length} ticket types`)
      
      addLog('\n🎉 Database seeding completed successfully!')
      addLog('\n📋 Next steps:')
      addLog('   1. Visit /events/public to see the seeded events')
      addLog('   2. Test the ticket purchasing flow')
      addLog('   3. Try creating orders and generating tickets')
      addLog('   4. Check the analytics dashboard for each event')
      
      setIsComplete(true)
      
    } catch (error: any) {
      addLog(`❌ Error during seeding: ${error.message}`)
    } finally {
      setIsSeeding(false)
    }
  }

  return (
    <div style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '1rem' }}>
        Database Seeding
      </h1>
      
      <p style={{ marginBottom: '2rem', color: '#6b7280' }}>
        This tool will seed your database with 4 sample events for October-December 2025, 
        including ticket types and organizer profiles.
      </p>
      
      <div style={{ marginBottom: '2rem' }}>
        <button
          onClick={seedDatabase}
          disabled={isSeeding}
          style={{
            backgroundColor: isSeeding ? '#9ca3af' : '#3b82f6',
            color: 'white',
            padding: '0.75rem 1.5rem',
            borderRadius: '0.5rem',
            border: 'none',
            fontSize: '1rem',
            fontWeight: '500',
            cursor: isSeeding ? 'not-allowed' : 'pointer',
            marginRight: '1rem'
          }}
        >
          {isSeeding ? 'Seeding...' : 'Start Seeding'}
        </button>
        
        {isComplete && (
          <a
            href="/events/public"
            style={{
              backgroundColor: '#10b981',
              color: 'white',
              padding: '0.75rem 1.5rem',
              borderRadius: '0.5rem',
              textDecoration: 'none',
              fontSize: '1rem',
              fontWeight: '500',
              display: 'inline-block'
            }}
          >
            View Events
          </a>
        )}
      </div>
      
      {logs.length > 0 && (
        <div style={{
          backgroundColor: '#f9fafb',
          border: '1px solid #e5e7eb',
          borderRadius: '0.5rem',
          padding: '1rem',
          fontFamily: 'monospace',
          fontSize: '0.875rem',
          maxHeight: '400px',
          overflowY: 'auto'
        }}>
          {logs.map((log, index) => (
            <div key={index} style={{ marginBottom: '0.25rem' }}>
              {log}
            </div>
          ))}
        </div>
      )}
      
      <div style={{ marginTop: '2rem', padding: '1rem', backgroundColor: '#fef3c7', borderRadius: '0.5rem' }}>
        <h3 style={{ fontWeight: 'bold', marginBottom: '0.5rem' }}>Sample Events Created:</h3>
        <ul style={{ listStyle: 'disc', paddingLeft: '1.5rem' }}>
          <li><strong>Ghana Tech Summit 2025</strong> (Oct 15-17) - Technology conference</li>
          <li><strong>AfroBeats Festival Accra</strong> (Nov 22-23) - Music festival</li>
          <li><strong>Entrepreneurship Masterclass 2025</strong> (Dec 5) - Business workshop</li>
          <li><strong>Ghana Cultural Heritage Festival</strong> (Dec 28-29) - Cultural festival</li>
        </ul>
      </div>
    </div>
  )
}

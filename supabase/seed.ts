import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabase = createClient(supabaseUrl, supabaseServiceKey)

async function seed() {
  console.log('🌱 Starting database seed...')

  try {
    // Create a sample user
    const { data: authUser, error: authError } = await supabase.auth.admin.createUser({
      email: 'organizer@example.com',
      password: 'password123',
      email_confirm: true,
    })

    if (authError) {
      console.error('Error creating auth user:', authError)
      return
    }

    console.log('✅ Created auth user:', authUser.user?.email)

    // Create user profile
    const { data: user, error: userError } = await supabase
      .from('users')
      .insert({
        id: authUser.user!.id,
        email: 'organizer@example.com',
        full_name: 'John Doe',
        phone: '+233123456789',
      })
      .select()
      .single()

    if (userError) {
      console.error('Error creating user profile:', userError)
      return
    }

    console.log('✅ Created user profile:', user.email)

    // Create organizer profile
    const { data: organizer, error: organizerError } = await supabase
      .from('organizers')
      .insert({
        user_id: user.id,
        organization_name: 'Ghana Events Ltd',
        business_type: 'Event Management',
        email: 'organizer@example.com',
        phone: '+233123456789',
        address: {
          street: '123 Independence Avenue',
          city: 'Accra',
          state: 'Greater Accra',
          country: 'Ghana',
          postal_code: 'GA-123-4567'
        },
        website: 'https://ghanaevents.com',
      })
      .select()
      .single()

    if (organizerError) {
      console.error('Error creating organizer:', organizerError)
      return
    }

    console.log('✅ Created organizer:', organizer.organization_name)

    // Create sample event
    const { data: event, error: eventError } = await supabase
      .from('events')
      .insert({
        organizer_id: organizer.id,
        title: 'Ghana Tech Conference 2025',
        description: 'Join us for the biggest tech conference in Ghana featuring speakers from across Africa and beyond.',
        category: 'Technology',
        venue_name: 'Accra International Conference Centre',
        venue_address: {
          street: 'Independence Avenue',
          city: 'Accra',
          state: 'Greater Accra',
          country: 'Ghana',
          coordinates: {
            lat: 5.6037,
            lng: -0.1870
          }
        },
        start_date: new Date('2025-03-15T09:00:00Z').toISOString(),
        end_date: new Date('2025-03-15T18:00:00Z').toISOString(),
        capacity: 500,
        status: 'published',
        is_public: true,
        slug: 'ghana-tech-conference-2025',
        primary_color: '#1e40af',
        secondary_color: '#ffffff',
        custom_fields: [
          {
            id: 'dietary_requirements',
            name: 'Dietary Requirements',
            type: 'select',
            required: false,
            options: ['None', 'Vegetarian', 'Vegan', 'Halal', 'Kosher']
          },
          {
            id: 'company',
            name: 'Company',
            type: 'text',
            required: false
          }
        ]
      })
      .select()
      .single()

    if (eventError) {
      console.error('Error creating event:', eventError)
      return
    }

    console.log('✅ Created event:', event.title)

    // Create ticket types
    const ticketTypes = [
      {
        event_id: event.id,
        name: 'Early Bird',
        description: 'Limited time offer - save 30%',
        price: 150.00,
        currency: 'GHS',
        quantity_available: 100,
        sales_start_date: new Date('2025-01-01T00:00:00Z').toISOString(),
        sales_end_date: new Date('2025-02-15T23:59:59Z').toISOString(),
        is_active: true,
      },
      {
        event_id: event.id,
        name: 'General Admission',
        description: 'Standard conference ticket',
        price: 200.00,
        currency: 'GHS',
        quantity_available: 300,
        sales_start_date: new Date('2025-02-16T00:00:00Z').toISOString(),
        sales_end_date: new Date('2025-03-14T23:59:59Z').toISOString(),
        is_active: true,
      },
      {
        event_id: event.id,
        name: 'VIP',
        description: 'Premium experience with networking dinner',
        price: 500.00,
        currency: 'GHS',
        quantity_available: 50,
        sales_start_date: new Date('2025-01-01T00:00:00Z').toISOString(),
        sales_end_date: new Date('2025-03-14T23:59:59Z').toISOString(),
        is_active: true,
      }
    ]

    const { data: createdTicketTypes, error: ticketTypesError } = await supabase
      .from('ticket_types')
      .insert(ticketTypes)
      .select()

    if (ticketTypesError) {
      console.error('Error creating ticket types:', ticketTypesError)
      return
    }

    console.log('✅ Created ticket types:', createdTicketTypes.length)

    // Create a sample attendee user
    const { data: attendeeAuthUser, error: attendeeAuthError } = await supabase.auth.admin.createUser({
      email: 'attendee@example.com',
      password: 'password123',
      email_confirm: true,
    })

    if (attendeeAuthError) {
      console.error('Error creating attendee auth user:', attendeeAuthError)
      return
    }

    const { data: attendeeUser, error: attendeeUserError } = await supabase
      .from('users')
      .insert({
        id: attendeeAuthUser.user!.id,
        email: 'attendee@example.com',
        full_name: 'Jane Smith',
        phone: '+233987654321',
      })
      .select()
      .single()

    if (attendeeUserError) {
      console.error('Error creating attendee user profile:', attendeeUserError)
      return
    }

    console.log('✅ Created attendee user:', attendeeUser.email)

    // Create a sample order
    const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({
        event_id: event.id,
        attendee_id: attendeeUser.id,
        order_number: orderNumber,
        status: 'paid',
        total_amount: 150.00,
        currency: 'GHS',
        payment_provider: 'paystack',
        payment_reference: `ref_${Date.now()}`,
        payment_status: 'success',
        billing_info: {
          name: 'Jane Smith',
          email: 'attendee@example.com',
          phone: '+233987654321',
        }
      })
      .select()
      .single()

    if (orderError) {
      console.error('Error creating order:', orderError)
      return
    }

    console.log('✅ Created order:', order.order_number)

    // Create sample tickets
    const tickets = []
    for (let i = 0; i < 2; i++) {
      const ticketNumber = `TKT-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`
      tickets.push({
        order_id: order.id,
        ticket_type_id: createdTicketTypes[0].id, // Early Bird ticket
        attendee_id: attendeeUser.id,
        ticket_number: ticketNumber,
        qr_code: `qr_${ticketNumber}`,
        qr_payload: {
          ticketId: crypto.randomUUID(),
          eventId: event.id,
          ticketNumber: ticketNumber,
          attendeeId: attendeeUser.id,
          timestamp: Date.now(),
          signature: 'sample_signature'
        },
        status: 'active',
        custom_data: {
          attendee_name: 'Jane Smith',
          attendee_email: 'attendee@example.com',
          attendee_phone: '+233987654321',
          dietary_requirements: 'Vegetarian',
          company: 'Tech Solutions Ltd'
        }
      })
    }

    const { data: createdTickets, error: ticketsError } = await supabase
      .from('tickets')
      .insert(tickets)
      .select()

    if (ticketsError) {
      console.error('Error creating tickets:', ticketsError)
      return
    }

    console.log('✅ Created tickets:', createdTickets.length)

    console.log('🎉 Database seed completed successfully!')
    console.log('\n📋 Sample Data Created:')
    console.log(`👤 Organizer: ${organizer.organization_name} (${user.email})`)
    console.log(`🎫 Event: ${event.title}`)
    console.log(`🎟️  Ticket Types: ${createdTicketTypes.length}`)
    console.log(`👥 Attendee: ${attendeeUser.full_name} (${attendeeUser.email})`)
    console.log(`📦 Order: ${order.order_number}`)
    console.log(`🎫 Tickets: ${createdTickets.length}`)
    console.log('\n🔑 Login Credentials:')
    console.log('Organizer: organizer@example.com / password123')
    console.log('Attendee: attendee@example.com / password123')

  } catch (error) {
    console.error('❌ Seed failed:', error)
  }
}

seed()

-- Seed script for Dig-It ticketing system
-- This script creates sample events for October-December 2025

-- First, let's create a sample organizer (assuming we have a user)
-- Note: This assumes you have at least one user in auth.users
-- You may need to adjust the user_id based on your actual user

-- Insert sample organizer (replace with actual user_id from your auth.users)
INSERT INTO public.organizers (
    user_id,
    organization_name,
    business_type,
    tax_id,
    address,
    phone,
    email,
    website,
    logo_url
) VALUES (
    (SELECT id FROM auth.users LIMIT 1), -- Use first available user
    'Accra Events Hub',
    'Event Management',
    'C123456789',
    '{"street": "123 Independence Avenue", "city": "Accra", "region": "Greater Accra", "country": "Ghana", "postal_code": "GA-123-4567"}',
    '+233 24 123 4567',
    'info@accraeventshub.com',
    'https://accraeventshub.com',
    'https://example.com/logo.png'
) ON CONFLICT DO NOTHING;

-- Get the organizer ID for use in events
-- We'll use a variable approach for this

-- Event 1: Tech Conference - October 2025
INSERT INTO public.events (
    organizer_id,
    title,
    description,
    category,
    event_type,
    venue_name,
    venue_address,
    start_date,
    end_date,
    timezone,
    capacity,
    status,
    is_public,
    slug,
    cover_image_url,
    logo_url,
    primary_color,
    secondary_color,
    custom_fields,
    settings
) VALUES (
    (SELECT id FROM public.organizers LIMIT 1),
    'Ghana Tech Summit 2025',
    'Join us for the biggest technology conference in West Africa! Featuring keynote speakers from leading tech companies, workshops on AI and machine learning, networking sessions, and startup pitch competitions. This event brings together developers, entrepreneurs, investors, and tech enthusiasts from across the continent.',
    'Technology',
    'conference',
    'Accra International Conference Centre',
    '{"street": "Independence Avenue", "city": "Accra", "region": "Greater Accra", "country": "Ghana", "postal_code": "GA-123-4567"}',
    '2025-10-15 09:00:00+00',
    '2025-10-17 18:00:00+00',
    'Africa/Accra',
    1000,
    'published',
    true,
    'ghana-tech-summit-2025',
    'https://example.com/tech-summit-cover.jpg',
    'https://example.com/tech-summit-logo.png',
    '#1e40af',
    '#ffffff',
    '[{"name": "Dietary Requirements", "type": "text", "required": false}, {"name": "Company", "type": "text", "required": false}]',
    '{"allow_transfers": true, "require_id_verification": false, "send_reminders": true}'
);

-- Event 2: Music Festival - November 2025
INSERT INTO public.events (
    organizer_id,
    title,
    description,
    category,
    event_type,
    venue_name,
    venue_address,
    start_date,
    end_date,
    timezone,
    capacity,
    status,
    is_public,
    slug,
    cover_image_url,
    logo_url,
    primary_color,
    secondary_color,
    custom_fields,
    settings
) VALUES (
    (SELECT id FROM public.organizers LIMIT 1),
    'AfroBeats Festival Accra',
    'Experience the best of African music at the premier AfroBeats festival! Featuring top artists from Ghana, Nigeria, South Africa, and beyond. Enjoy live performances, food vendors, art installations, and cultural exhibitions. A celebration of African music, culture, and unity.',
    'Music',
    'festival',
    'Labadi Beach Resort',
    '{"street": "Labadi Beach Road", "city": "Accra", "region": "Greater Accra", "country": "Ghana", "postal_code": "GA-234-5678"}',
    '2025-11-22 16:00:00+00',
    '2025-11-23 23:00:00+00',
    'Africa/Accra',
    5000,
    'published',
    true,
    'afrobeats-festival-accra-2025',
    'https://example.com/afrobeats-festival-cover.jpg',
    'https://example.com/afrobeats-festival-logo.png',
    '#dc2626',
    '#fbbf24',
    '[{"name": "Age Verification", "type": "select", "options": ["18+", "21+"], "required": true}, {"name": "Emergency Contact", "type": "text", "required": true}]',
    '{"allow_transfers": true, "require_id_verification": true, "send_reminders": true}'
);

-- Event 3: Business Workshop - December 2025
INSERT INTO public.events (
    organizer_id,
    title,
    description,
    category,
    event_type,
    venue_name,
    venue_address,
    start_date,
    end_date,
    timezone,
    capacity,
    status,
    is_public,
    slug,
    cover_image_url,
    logo_url,
    primary_color,
    secondary_color,
    custom_fields,
    settings
) VALUES (
    (SELECT id FROM public.organizers LIMIT 1),
    'Entrepreneurship Masterclass 2025',
    'A comprehensive workshop for aspiring and existing entrepreneurs. Learn from successful business leaders about funding strategies, market analysis, digital marketing, and scaling your business. Includes hands-on exercises, one-on-one mentoring sessions, and networking opportunities.',
    'Business',
    'workshop',
    'Kempinski Hotel Gold Coast City',
    '{"street": "Ridge Road", "city": "Accra", "region": "Greater Accra", "country": "Ghana", "postal_code": "GA-345-6789"}',
    '2025-12-05 08:30:00+00',
    '2025-12-05 17:00:00+00',
    'Africa/Accra',
    150,
    'published',
    true,
    'entrepreneurship-masterclass-2025',
    'https://example.com/entrepreneurship-workshop-cover.jpg',
    'https://example.com/entrepreneurship-workshop-logo.png',
    '#059669',
    '#ffffff',
    '[{"name": "Business Stage", "type": "select", "options": ["Idea Stage", "Startup", "Growing", "Established"], "required": true}, {"name": "Industry", "type": "text", "required": false}]',
    '{"allow_transfers": false, "require_id_verification": false, "send_reminders": true}'
);

-- Event 4: Cultural Event - December 2025
INSERT INTO public.events (
    organizer_id,
    title,
    description,
    category,
    event_type,
    venue_name,
    venue_address,
    start_date,
    end_date,
    timezone,
    capacity,
    status,
    is_public,
    slug,
    cover_image_url,
    logo_url,
    primary_color,
    secondary_color,
    custom_fields,
    settings
) VALUES (
    (SELECT id FROM public.organizers LIMIT 1),
    'Ghana Cultural Heritage Festival',
    'Celebrate Ghana''s rich cultural heritage with traditional music, dance, food, and art. Experience performances from various ethnic groups, taste authentic Ghanaian cuisine, participate in cultural workshops, and learn about traditional crafts. A family-friendly event showcasing the diversity and beauty of Ghanaian culture.',
    'Culture',
    'festival',
    'National Theatre of Ghana',
    '{"street": "South Liberation Road", "city": "Accra", "region": "Greater Accra", "country": "Ghana", "postal_code": "GA-456-7890"}',
    '2025-12-28 10:00:00+00',
    '2025-12-29 20:00:00+00',
    'Africa/Accra',
    800,
    'published',
    true,
    'ghana-cultural-heritage-festival-2025',
    'https://example.com/cultural-festival-cover.jpg',
    'https://example.com/cultural-festival-logo.png',
    '#7c3aed',
    '#fbbf24',
    '[{"name": "Ethnic Group", "type": "select", "options": ["Akan", "Ewe", "Ga", "Mole-Dagbani", "Other"], "required": false}, {"name": "Dietary Restrictions", "type": "text", "required": false}]',
    '{"allow_transfers": true, "require_id_verification": false, "send_reminders": true}'
);

-- Now let's add ticket types for each event

-- Ticket types for Ghana Tech Summit 2025
INSERT INTO public.ticket_types (
    event_id,
    name,
    description,
    price,
    currency,
    quantity_available,
    sales_start_date,
    sales_end_date,
    is_active,
    custom_fields
) VALUES 
(
    (SELECT id FROM public.events WHERE slug = 'ghana-tech-summit-2025'),
    'Early Bird',
    'Early bird pricing for tech enthusiasts. Includes access to all sessions, networking events, and conference materials.',
    150.00,
    'GHS',
    200,
    '2025-09-01 00:00:00+00',
    '2025-10-01 23:59:59+00',
    true,
    '[]'
),
(
    (SELECT id FROM public.events WHERE slug = 'ghana-tech-summit-2025'),
    'Regular',
    'Standard conference ticket with access to all sessions, networking events, and conference materials.',
    200.00,
    'GHS',
    600,
    '2025-10-01 00:00:00+00',
    '2025-10-14 23:59:59+00',
    true,
    '[]'
),
(
    (SELECT id FROM public.events WHERE slug = 'ghana-tech-summit-2025'),
    'VIP',
    'VIP experience with premium seating, exclusive networking dinner, and meet & greet with speakers.',
    350.00,
    'GHS',
    100,
    '2025-09-01 00:00:00+00',
    '2025-10-14 23:59:59+00',
    true,
    '[]'
),
(
    (SELECT id FROM public.events WHERE slug = 'ghana-tech-summit-2025'),
    'Student',
    'Discounted ticket for students with valid ID. Includes access to all sessions and networking events.',
    75.00,
    'GHS',
    100,
    '2025-09-01 00:00:00+00',
    '2025-10-14 23:59:59+00',
    true,
    '[{"name": "Student ID Number", "type": "text", "required": true}, {"name": "Institution", "type": "text", "required": true}]'
);

-- Ticket types for AfroBeats Festival Accra
INSERT INTO public.ticket_types (
    event_id,
    name,
    description,
    price,
    currency,
    quantity_available,
    sales_start_date,
    sales_end_date,
    is_active,
    custom_fields
) VALUES 
(
    (SELECT id FROM public.events WHERE slug = 'afrobeats-festival-accra-2025'),
    'General Admission',
    'Access to all festival areas, live performances, food vendors, and cultural exhibitions.',
    80.00,
    'GHS',
    4000,
    '2025-10-01 00:00:00+00',
    '2025-11-21 23:59:59+00',
    true,
    '[]'
),
(
    (SELECT id FROM public.events WHERE slug = 'afrobeats-festival-accra-2025'),
    'VIP Experience',
    'Premium viewing area, complimentary drinks, exclusive artist meet & greet, and priority access.',
    200.00,
    'GHS',
    500,
    '2025-10-01 00:00:00+00',
    '2025-11-21 23:59:59+00',
    true,
    '[]'
),
(
    (SELECT id FROM public.events WHERE slug = 'afrobeats-festival-accra-2025'),
    'Group Package (5+ tickets)',
    'Discounted group rate for 5 or more tickets purchased together.',
    60.00,
    'GHS',
    500,
    '2025-10-01 00:00:00+00',
    '2025-11-21 23:59:59+00',
    true,
    '[]'
);

-- Ticket types for Entrepreneurship Masterclass
INSERT INTO public.ticket_types (
    event_id,
    name,
    description,
    price,
    currency,
    quantity_available,
    sales_start_date,
    sales_end_date,
    is_active,
    custom_fields
) VALUES 
(
    (SELECT id FROM public.events WHERE slug = 'entrepreneurship-masterclass-2025'),
    'Standard Workshop',
    'Full-day workshop with all sessions, materials, lunch, and networking opportunities.',
    120.00,
    'GHS',
    100,
    '2025-11-01 00:00:00+00',
    '2025-12-04 23:59:59+00',
    true,
    '[]'
),
(
    (SELECT id FROM public.events WHERE slug = 'entrepreneurship-masterclass-2025'),
    'Premium Package',
    'Includes workshop, one-on-one mentoring session, business plan review, and follow-up consultation.',
    250.00,
    'GHS',
    50,
    '2025-11-01 00:00:00+00',
    '2025-12-04 23:59:59+00',
    true,
    '[]'
);

-- Ticket types for Ghana Cultural Heritage Festival
INSERT INTO public.ticket_types (
    event_id,
    name,
    description,
    price,
    currency,
    quantity_available,
    sales_start_date,
    sales_end_date,
    is_active,
    custom_fields
) VALUES 
(
    (SELECT id FROM public.events WHERE slug = 'ghana-cultural-heritage-festival-2025'),
    'Single Day Pass',
    'Access to all cultural performances, exhibitions, and workshops for one day.',
    25.00,
    'GHS',
    400,
    '2025-11-15 00:00:00+00',
    '2025-12-27 23:59:59+00',
    true,
    '[]'
),
(
    (SELECT id FROM public.events WHERE slug = 'ghana-cultural-heritage-festival-2025'),
    'Two-Day Pass',
    'Access to all cultural performances, exhibitions, and workshops for both days.',
    40.00,
    'GHS',
    300,
    '2025-11-15 00:00:00+00',
    '2025-12-27 23:59:59+00',
    true,
    '[]'
),
(
    (SELECT id FROM public.events WHERE slug = 'ghana-cultural-heritage-festival-2025'),
    'Family Package',
    'Two-day pass for up to 4 family members (2 adults + 2 children under 16).',
    100.00,
    'GHS',
    100,
    '2025-11-15 00:00:00+00',
    '2025-12-27 23:59:59+00',
    true,
    '[]'
);

-- Add some sample marketing references
INSERT INTO public.marketing_refs (
    event_id,
    referral_code,
    utm_source,
    utm_medium,
    utm_campaign,
    utm_term,
    utm_content,
    created_by
) VALUES 
(
    (SELECT id FROM public.events WHERE slug = 'ghana-tech-summit-2025'),
    'TECH2025',
    'social',
    'facebook',
    'tech_summit_launch',
    'technology',
    'early_bird_ad',
    (SELECT id FROM auth.users LIMIT 1)
),
(
    (SELECT id FROM public.events WHERE slug = 'afrobeats-festival-accra-2025'),
    'AFRO2025',
    'social',
    'instagram',
    'festival_promotion',
    'music',
    'influencer_post',
    (SELECT id FROM auth.users LIMIT 1)
),
(
    (SELECT id FROM public.events WHERE slug = 'entrepreneurship-masterclass-2025'),
    'ENTRE2025',
    'email',
    'newsletter',
    'business_workshop',
    'entrepreneurship',
    'monthly_newsletter',
    (SELECT id FROM auth.users LIMIT 1)
);

-- Display summary of seeded data
SELECT 
    'Events seeded successfully!' as message,
    COUNT(*) as total_events
FROM public.events;

SELECT 
    'Ticket types seeded successfully!' as message,
    COUNT(*) as total_ticket_types
FROM public.ticket_types;

SELECT 
    'Marketing references seeded successfully!' as message,
    COUNT(*) as total_marketing_refs
FROM public.marketing_refs;

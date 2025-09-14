/**
 * Simple Database Fix Script
 * This script adds the missing columns to fix the checkout error
 * Run this in your Supabase SQL editor
 */

console.log(`
🔧 DATABASE FIX INSTRUCTIONS

The checkout error is caused by missing columns in your database schema.
Here's how to fix it:

1. Go to your Supabase Dashboard
2. Navigate to SQL Editor
3. Copy and paste the following SQL:

-- Add missing columns to orders table
ALTER TABLE public.orders 
ADD COLUMN IF NOT EXISTS customer_name TEXT,
ADD COLUMN IF NOT EXISTS customer_email TEXT,
ADD COLUMN IF NOT EXISTS customer_phone TEXT,
ADD COLUMN IF NOT EXISTS ticket_details JSONB DEFAULT '{}';

-- Update the status check constraint to include 'processing'
ALTER TABLE public.orders 
DROP CONSTRAINT IF EXISTS orders_status_check;

ALTER TABLE public.orders 
ADD CONSTRAINT orders_status_check 
CHECK (status IN ('pending', 'processing', 'paid', 'failed', 'cancelled', 'refunded'));

-- Add missing columns to events table if they don't exist
ALTER TABLE public.events 
ADD COLUMN IF NOT EXISTS custom_fields JSONB DEFAULT '[]',
ADD COLUMN IF NOT EXISTS settings JSONB DEFAULT '{}';

-- Add missing columns to ticket_types table if they don't exist
ALTER TABLE public.ticket_types 
ADD COLUMN IF NOT EXISTS custom_fields JSONB DEFAULT '[]';

-- Create tickets table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.tickets (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    order_id UUID REFERENCES public.orders(id) NOT NULL,
    ticket_type_id UUID REFERENCES public.ticket_types(id) NOT NULL,
    attendee_id UUID REFERENCES public.users(id) NOT NULL,
    ticket_number TEXT UNIQUE NOT NULL,
    qr_code TEXT UNIQUE NOT NULL,
    qr_payload JSONB NOT NULL,
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'used', 'cancelled', 'transferred')),
    used_at TIMESTAMP WITH TIME ZONE,
    transferred_to UUID REFERENCES public.users(id),
    transferred_at TIMESTAMP WITH TIME ZONE,
    custom_data JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create check_ins table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.check_ins (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    ticket_id UUID REFERENCES public.tickets(id) NOT NULL,
    event_id UUID REFERENCES public.events(id) NOT NULL,
    checked_in_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    device_info JSONB,
    location JSONB,
    staff_id UUID REFERENCES public.users(id),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on new tables
ALTER TABLE public.tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.check_ins ENABLE ROW LEVEL SECURITY;

-- Add RLS policies for tickets table
CREATE POLICY IF NOT EXISTS "Users can read their own tickets" ON public.tickets
    FOR SELECT USING (attendee_id = auth.uid());

CREATE POLICY IF NOT EXISTS "Organizers can read event tickets" ON public.tickets
    FOR SELECT USING (
        ticket_type_id IN (
            SELECT tt.id FROM public.ticket_types tt
            JOIN public.events e ON tt.event_id = e.id
            JOIN public.organizers o ON e.organizer_id = o.id
            WHERE o.user_id = auth.uid()
        )
    );

-- Add RLS policies for check_ins table
CREATE POLICY IF NOT EXISTS "Organizers can read event check-ins" ON public.check_ins
    FOR SELECT USING (
        event_id IN (
            SELECT e.id FROM public.events e
            JOIN public.organizers o ON e.organizer_id = o.id
            WHERE o.user_id = auth.uid()
        )
    );

CREATE POLICY IF NOT EXISTS "Staff can create check-ins" ON public.check_ins
    FOR INSERT WITH CHECK (
        event_id IN (
            SELECT e.id FROM public.events e
            JOIN public.organizers o ON e.organizer_id = o.id
            WHERE o.user_id = auth.uid()
        )
    );

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_tickets_order_id ON public.tickets(order_id);
CREATE INDEX IF NOT EXISTS idx_tickets_attendee_id ON public.tickets(attendee_id);
CREATE INDEX IF NOT EXISTS idx_tickets_qr_code ON public.tickets(qr_code);
CREATE INDEX IF NOT EXISTS idx_tickets_status ON public.tickets(status);

CREATE INDEX IF NOT EXISTS idx_check_ins_ticket_id ON public.check_ins(ticket_id);
CREATE INDEX IF NOT EXISTS idx_check_ins_event_id ON public.check_ins(event_id);
CREATE INDEX IF NOT EXISTS idx_check_ins_checked_in_at ON public.check_ins(checked_in_at);

-- Add unique constraints
ALTER TABLE public.tickets ADD CONSTRAINT IF NOT EXISTS unique_qr_code UNIQUE (qr_code);
ALTER TABLE public.tickets ADD CONSTRAINT IF NOT EXISTS unique_ticket_number UNIQUE (ticket_number);

4. Click "Run" to execute the SQL
5. The checkout error should now be fixed!

🎉 After running this SQL, your checkout process should work properly.
`)

// This script just displays instructions - the actual fix needs to be run in Supabase SQL editor
process.exit(0)

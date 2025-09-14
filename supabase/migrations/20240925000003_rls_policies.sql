-- Row Level Security (RLS) Policies
-- Migration: 20240925000003_rls_policies.sql

-- Enable RLS on all tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organizers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ticket_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.check_ins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.marketing_refs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Users table policies
CREATE POLICY "Users can read their own profile" ON public.users
    FOR SELECT USING (id = auth.uid());

CREATE POLICY "Users can create their own profile" ON public.users
    FOR INSERT WITH CHECK (id = auth.uid());

CREATE POLICY "Users can update their own profile" ON public.users
    FOR UPDATE USING (id = auth.uid());

-- Organizers table policies
CREATE POLICY "Users can read their own organizer profile" ON public.organizers
    FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can create organizer profile" ON public.organizers
    FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own organizer profile" ON public.organizers
    FOR UPDATE USING (user_id = auth.uid());

-- Events table policies
CREATE POLICY "Organizers can manage their own events" ON public.events
    FOR ALL USING (
        organizer_id IN (
            SELECT id FROM public.organizers 
            WHERE user_id = auth.uid()
        )
    );

CREATE POLICY "Public can read published events" ON public.events
    FOR SELECT USING (status = 'published' AND is_public = true);

-- Ticket types table policies
CREATE POLICY "Organizers can manage ticket types for their events" ON public.ticket_types
    FOR ALL USING (
        event_id IN (
            SELECT e.id FROM public.events e
            JOIN public.organizers o ON e.organizer_id = o.id
            WHERE o.user_id = auth.uid()
        )
    );

CREATE POLICY "Public can read active ticket types for published events" ON public.ticket_types
    FOR SELECT USING (
        is_active = true AND
        event_id IN (
            SELECT id FROM public.events 
            WHERE status = 'published' AND is_public = true
        )
    );

-- Orders table policies
CREATE POLICY "Users can read their own orders" ON public.orders
    FOR SELECT USING (attendee_id = auth.uid());

CREATE POLICY "Users can create orders" ON public.orders
    FOR INSERT WITH CHECK (attendee_id = auth.uid());

CREATE POLICY "Organizers can read orders for their events" ON public.orders
    FOR SELECT USING (
        event_id IN (
            SELECT e.id FROM public.events e
            JOIN public.organizers o ON e.organizer_id = o.id
            WHERE o.user_id = auth.uid()
        )
    );

-- Tickets table policies
CREATE POLICY "Attendees can read their own tickets" ON public.tickets
    FOR SELECT USING (attendee_id = auth.uid());

CREATE POLICY "Organizers can read tickets for their events" ON public.tickets
    FOR SELECT USING (
        ticket_type_id IN (
            SELECT tt.id FROM public.ticket_types tt
            JOIN public.events e ON tt.event_id = e.id
            JOIN public.organizers o ON e.organizer_id = o.id
            WHERE o.user_id = auth.uid()
        )
    );

CREATE POLICY "System can create tickets" ON public.tickets
    FOR INSERT WITH CHECK (true);

CREATE POLICY "System can update ticket status" ON public.tickets
    FOR UPDATE USING (true);

-- Check-ins table policies
CREATE POLICY "Organizers can read check-ins for their events" ON public.check_ins
    FOR SELECT USING (
        event_id IN (
            SELECT e.id FROM public.events e
            JOIN public.organizers o ON e.organizer_id = o.id
            WHERE o.user_id = auth.uid()
        )
    );

CREATE POLICY "System can create check-ins" ON public.check_ins
    FOR INSERT WITH CHECK (true);

-- Marketing refs table policies
CREATE POLICY "Organizers can manage marketing refs for their events" ON public.marketing_refs
    FOR ALL USING (
        event_id IN (
            SELECT e.id FROM public.events e
            JOIN public.organizers o ON e.organizer_id = o.id
            WHERE o.user_id = auth.uid()
        )
    );

-- Audit logs table policies
CREATE POLICY "System can create audit logs" ON public.audit_logs
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Organizers can read audit logs for their events" ON public.audit_logs
    FOR SELECT USING (
        record_id IN (
            SELECT e.id FROM public.events e
            JOIN public.organizers o ON e.organizer_id = o.id
            WHERE o.user_id = auth.uid()
        ) OR
        record_id IN (
            SELECT tt.id FROM public.ticket_types tt
            JOIN public.events e ON tt.event_id = e.id
            JOIN public.organizers o ON e.organizer_id = o.id
            WHERE o.user_id = auth.uid()
        )
    );

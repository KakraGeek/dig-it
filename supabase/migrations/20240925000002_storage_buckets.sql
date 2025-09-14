-- Storage buckets setup
-- Migration: 20240925000002_storage_buckets.sql

-- Create storage buckets
INSERT INTO storage.buckets (id, name, public) VALUES 
('event-assets', 'event-assets', true),
('ticket-pdfs', 'ticket-pdfs', false);

-- Storage policies for event-assets bucket
CREATE POLICY "Public read access for event assets" ON storage.objects
FOR SELECT USING (bucket_id = 'event-assets');

CREATE POLICY "Organizers can upload event assets" ON storage.objects
FOR INSERT WITH CHECK (
    bucket_id = 'event-assets' AND
    auth.uid() IN (
        SELECT o.user_id FROM public.organizers o
        WHERE o.id IN (
            SELECT e.organizer_id FROM public.events e
            WHERE e.id::text = (storage.foldername(name))[1]
        )
    )
);

CREATE POLICY "Organizers can update event assets" ON storage.objects
FOR UPDATE USING (
    bucket_id = 'event-assets' AND
    auth.uid() IN (
        SELECT o.user_id FROM public.organizers o
        WHERE o.id IN (
            SELECT e.organizer_id FROM public.events e
            WHERE e.id::text = (storage.foldername(name))[1]
        )
    )
);

CREATE POLICY "Organizers can delete event assets" ON storage.objects
FOR DELETE USING (
    bucket_id = 'event-assets' AND
    auth.uid() IN (
        SELECT o.user_id FROM public.organizers o
        WHERE o.id IN (
            SELECT e.organizer_id FROM public.events e
            WHERE e.id::text = (storage.foldername(name))[1]
        )
    )
);

-- Storage policies for ticket-pdfs bucket
CREATE POLICY "Attendees can read their own tickets" ON storage.objects
FOR SELECT USING (
    bucket_id = 'ticket-pdfs' AND
    auth.uid() IN (
        SELECT t.attendee_id FROM public.tickets t
        WHERE t.id::text = (storage.foldername(name))[1]
    )
);

CREATE POLICY "Organizers can read event tickets" ON storage.objects
FOR SELECT USING (
    bucket_id = 'ticket-pdfs' AND
    auth.uid() IN (
        SELECT o.user_id FROM public.organizers o
        JOIN public.events e ON o.id = e.organizer_id
        JOIN public.tickets t ON e.id = t.order_id
        WHERE t.id::text = (storage.foldername(name))[1]
    )
);

CREATE POLICY "System can create ticket PDFs" ON storage.objects
FOR INSERT WITH CHECK (bucket_id = 'ticket-pdfs');

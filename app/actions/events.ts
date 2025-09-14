'use server'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { z } from 'zod'

const createEventSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  category: z.string().optional(),
  venue_name: z.string().min(1, 'Venue name is required'),
  capacity: z.coerce.number().optional(),
  start_date: z.string().min(1, 'Start date is required'),
  end_date: z.string().min(1, 'End date is required'),
  primary_color: z.string().optional(),
  secondary_color: z.string().optional(),
})

export async function createEvent(formData: FormData) {
  const supabase = createClient()
  
  // Get current user
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  
  if (authError || !user) {
    redirect('/auth/login')
  }

  // Get organizer profile
  const { data: organizer, error: organizerError } = await supabase
    .from('organizers')
    .select('*')
    .eq('user_id', user.id)
    .single()

  if (organizerError || !organizer) {
    redirect('/auth/setup')
  }

  // Parse and validate form data
  const rawData = {
    title: formData.get('title'),
    description: formData.get('description'),
    category: formData.get('category'),
    venue_name: formData.get('venue_name'),
    capacity: formData.get('capacity'),
    start_date: formData.get('start_date'),
    end_date: formData.get('end_date'),
    primary_color: formData.get('primary_color'),
    secondary_color: formData.get('secondary_color'),
  }

  const validatedData = createEventSchema.parse(rawData)

  // Generate slug from title
  const slug = validatedData.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

  // Create event
  const { data: event, error: eventError } = await supabase
    .from('events')
    .insert({
      organizer_id: organizer.id,
      title: validatedData.title,
      description: validatedData.description,
      category: validatedData.category,
      venue_name: validatedData.venue_name,
      capacity: validatedData.capacity,
      start_date: validatedData.start_date,
      end_date: validatedData.end_date,
      slug: slug,
      primary_color: validatedData.primary_color || '#000000',
      secondary_color: validatedData.secondary_color || '#ffffff',
      status: 'draft'
    })
    .select()
    .single()

  if (eventError) {
    console.error('Error creating event:', eventError)
    throw new Error('Failed to create event')
  }

  redirect(`/events/${event.id}`)
}

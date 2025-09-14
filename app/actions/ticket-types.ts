'use server'

import { createClient } from '@/lib/supabase/server'
import { z } from 'zod'

const createTicketTypeSchema = z.object({
  event_id: z.string().uuid(),
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
  price: z.coerce.number().min(0, 'Price must be positive'),
  currency: z.string().default('GHS'),
  quantity_available: z.coerce.number().min(1, 'Quantity must be at least 1'),
  sales_start_date: z.string().optional(),
  sales_end_date: z.string().optional(),
})

export async function createTicketType(formData: FormData) {
  const supabase = createClient()
  
  // Get current user
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  
  if (authError || !user) {
    throw new Error('Unauthorized')
  }

  // Parse and validate form data
  const rawData = {
    event_id: formData.get('event_id'),
    name: formData.get('name'),
    description: formData.get('description'),
    price: formData.get('price'),
    currency: formData.get('currency'),
    quantity_available: formData.get('quantity_available'),
    sales_start_date: formData.get('sales_start_date'),
    sales_end_date: formData.get('sales_end_date'),
  }

  const validatedData = createTicketTypeSchema.parse(rawData)

  // Create ticket type
  const { data: ticketType, error: ticketTypeError } = await supabase
    .from('ticket_types')
    .insert({
      event_id: validatedData.event_id,
      name: validatedData.name,
      description: validatedData.description,
      price: validatedData.price,
      currency: validatedData.currency,
      quantity_available: validatedData.quantity_available,
      sales_start_date: validatedData.sales_start_date,
      sales_end_date: validatedData.sales_end_date,
      is_active: true
    })
    .select()
    .single()

  if (ticketTypeError) {
    console.error('Error creating ticket type:', ticketTypeError)
    throw new Error('Failed to create ticket type')
  }

  return ticketType
}

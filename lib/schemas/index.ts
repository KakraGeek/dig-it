import { z } from 'zod'

// Common schemas
export const AddressSchema = z.object({
  street: z.string().min(1, 'Street is required'),
  city: z.string().min(1, 'City is required'),
  state: z.string().min(1, 'State is required'),
  country: z.string().min(1, 'Country is required'),
  postal_code: z.string().optional(),
  coordinates: z.object({
    lat: z.number(),
    lng: z.number()
  }).optional()
})

export const CustomFieldSchema = z.object({
  id: z.string(),
  name: z.string().min(1, 'Field name is required'),
  type: z.enum(['text', 'email', 'phone', 'select', 'checkbox']),
  required: z.boolean().default(false),
  options: z.array(z.string()).optional()
})

// Event schemas
export const CreateEventSchema = z.object({
  title: z.string().min(1, 'Event title is required').max(200, 'Title too long'),
  description: z.string().optional(),
  category: z.string().min(1, 'Category is required'),
  venue_name: z.string().min(1, 'Venue name is required'),
  venue_address: AddressSchema,
  start_date: z.string().datetime('Invalid start date'),
  end_date: z.string().datetime('Invalid end date'),
  timezone: z.string().default('Africa/Accra'),
  capacity: z.number().int().positive().optional(),
  cover_image_url: z.string().url().optional(),
  logo_url: z.string().url().optional(),
  primary_color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Invalid color format').default('#000000'),
  secondary_color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Invalid color format').default('#ffffff'),
  custom_fields: z.array(CustomFieldSchema).default([])
})

export const UpdateEventSchema = CreateEventSchema.partial().extend({
  status: z.enum(['draft', 'published', 'cancelled']).optional()
})

// Ticket type schemas
export const CreateTicketTypeSchema = z.object({
  name: z.string().min(1, 'Ticket type name is required').max(100, 'Name too long'),
  description: z.string().optional(),
  price: z.number().positive('Price must be positive'),
  currency: z.string().default('GHS'),
  quantity_available: z.number().int().positive('Quantity must be positive'),
  sales_start_date: z.string().datetime().optional(),
  sales_end_date: z.string().datetime().optional(),
  custom_fields: z.array(CustomFieldSchema).default([])
})

export const UpdateTicketTypeSchema = CreateTicketTypeSchema.partial().extend({
  is_active: z.boolean().optional()
})

// Order schemas
export const AttendeeDataSchema = z.object({
  full_name: z.string().min(1, 'Full name is required'),
  email: z.string().email('Invalid email address'),
  phone: z.string().optional(),
  custom_fields: z.record(z.any()).default({})
})

export const TicketItemSchema = z.object({
  ticket_type_id: z.string().uuid('Invalid ticket type ID'),
  quantity: z.number().int().positive('Quantity must be positive'),
  attendee_data: AttendeeDataSchema
})

export const CreateOrderSchema = z.object({
  event_id: z.string().uuid('Invalid event ID'),
  ticket_items: z.array(TicketItemSchema).min(1, 'At least one ticket required'),
  payment_provider: z.enum(['paystack', 'flutterwave', 'stripe']),
  customer_name: z.string().min(1, 'Customer name is required'),
  customer_email: z.string().email('Invalid email address'),
  customer_phone: z.string().min(1, 'Phone number is required')
})

// Check-in schemas
export const DeviceInfoSchema = z.object({
  user_agent: z.string(),
  platform: z.string(),
  browser: z.string(),
  ip_address: z.string()
})

export const CheckInSchema = z.object({
  qr_code: z.string().min(1, 'QR code is required'),
  device_info: DeviceInfoSchema,
  location: z.object({
    lat: z.number(),
    lng: z.number()
  }).optional(),
  staff_id: z.string().uuid().optional(),
  notes: z.string().optional()
})

// User schemas
export const CreateUserSchema = z.object({
  email: z.string().email('Invalid email address'),
  full_name: z.string().min(1, 'Full name is required'),
  phone: z.string().optional(),
  avatar_url: z.string().url().optional()
})

export const UpdateUserSchema = CreateUserSchema.partial()

// Organizer schemas
export const CreateOrganizerSchema = z.object({
  organization_name: z.string().min(1, 'Organization name is required'),
  business_type: z.string().optional(),
  tax_id: z.string().optional(),
  address: AddressSchema.optional(),
  phone: z.string().optional(),
  email: z.string().email().optional(),
  website: z.string().url().optional(),
  logo_url: z.string().url().optional()
})

export const UpdateOrganizerSchema = CreateOrganizerSchema.partial()

// Marketing schemas
export const CreateMarketingRefSchema = z.object({
  event_id: z.string().uuid('Invalid event ID'),
  utm_source: z.string().optional(),
  utm_medium: z.string().optional(),
  utm_campaign: z.string().optional(),
  utm_term: z.string().optional(),
  utm_content: z.string().optional()
})

// Analytics schemas
export const TimeRangeSchema = z.object({
  start_date: z.string().datetime(),
  end_date: z.string().datetime()
})

export const ReportTypeSchema = z.enum(['sales', 'attendance', 'revenue', 'demographics'])

// Payment schemas
export const PaymentDataSchema = z.object({
  reference: z.string(),
  amount: z.number().positive(),
  currency: z.string(),
  status: z.string(),
  gateway_response: z.record(z.any()).optional()
})

export const WebhookDataSchema = z.object({
  event: z.string(),
  data: z.record(z.any()),
  signature: z.string().optional()
})

// Export types
export type CreateEventDTO = z.infer<typeof CreateEventSchema>
export type UpdateEventDTO = z.infer<typeof UpdateEventSchema>
export type CreateTicketTypeDTO = z.infer<typeof CreateTicketTypeSchema>
export type UpdateTicketTypeDTO = z.infer<typeof UpdateTicketTypeSchema>
export type CreateOrderDTO = z.infer<typeof CreateOrderSchema>
export type CheckInDTO = z.infer<typeof CheckInSchema>
export type CreateUserDTO = z.infer<typeof CreateUserSchema>
export type UpdateUserDTO = z.infer<typeof UpdateUserSchema>
export type CreateOrganizerDTO = z.infer<typeof CreateOrganizerSchema>
export type UpdateOrganizerDTO = z.infer<typeof UpdateOrganizerSchema>
export type CreateMarketingRefDTO = z.infer<typeof CreateMarketingRefSchema>
export type TimeRangeDTO = z.infer<typeof TimeRangeSchema>
export type ReportTypeDTO = z.infer<typeof ReportTypeSchema>
export type PaymentDataDTO = z.infer<typeof PaymentDataSchema>
export type WebhookDataDTO = z.infer<typeof WebhookDataSchema>
export type AddressDTO = z.infer<typeof AddressSchema>
export type CustomFieldDTO = z.infer<typeof CustomFieldSchema>
export type AttendeeDataDTO = z.infer<typeof AttendeeDataSchema>
export type TicketItemDTO = z.infer<typeof TicketItemSchema>
export type DeviceInfoDTO = z.infer<typeof DeviceInfoSchema>

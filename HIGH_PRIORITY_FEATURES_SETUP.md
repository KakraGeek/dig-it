# High Priority Features Setup Guide

This guide covers the setup for the newly implemented high priority features: Email Service, PDF Generation, Ticket Transfers, and Refund Processing.

## 📧 Email Service Setup (Resend)

### 1. Create Resend Account
1. Go to [resend.com](https://resend.com)
2. Sign up for a free account
3. Verify your email address

### 2. Get API Key
1. Go to your Resend dashboard
2. Navigate to "API Keys" section
3. Create a new API key
4. Copy the API key

### 3. Add to Environment Variables
Add to your `.env.local` file:
```env
RESEND_API_KEY=re_your_api_key_here
```

### 4. Verify Domain (Optional)
For production, you'll want to verify your domain:
1. Go to "Domains" in Resend dashboard
2. Add your domain (e.g., `dig-it.com`)
3. Add the required DNS records
4. Update the `from` addresses in `lib/email/index.ts`

## 🎫 PDF Generation Setup

### 1. Dependencies Installed
The following packages are already installed:
- `puppeteer` - For PDF generation
- `@types/puppeteer` - TypeScript types

### 2. Usage
PDF generation is automatically handled by the API endpoints:
- `/api/pdf/[id]?type=ticket` - Generate individual ticket PDF
- `/api/pdf/[id]?type=order` - Generate complete order PDF

### 3. Storage
PDFs are automatically uploaded to Supabase Storage in the `ticket-pdfs` bucket.

## 🔄 Ticket Transfer Setup

### 1. Database Tables Required
The following tables need to be created in your Supabase database:

```sql
-- Ticket transfers table
CREATE TABLE public.ticket_transfers (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    ticket_id UUID REFERENCES public.tickets(id) NOT NULL,
    new_ticket_id UUID REFERENCES public.tickets(id),
    original_attendee_name TEXT NOT NULL,
    original_attendee_email TEXT NOT NULL,
    new_attendee_name TEXT NOT NULL,
    new_attendee_email TEXT NOT NULL,
    new_attendee_phone TEXT,
    reason TEXT,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
    transfer_fee DECIMAL(10,2) DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Ticket cancellations table
CREATE TABLE public.ticket_cancellations (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    ticket_id UUID REFERENCES public.tickets(id) NOT NULL,
    attendee_name TEXT NOT NULL,
    attendee_email TEXT NOT NULL,
    reason TEXT NOT NULL,
    refund_amount DECIMAL(10,2) NOT NULL,
    refund_currency TEXT NOT NULL,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'refunded', 'failed')),
    cancellation_fee DECIMAL(10,2) DEFAULT 0,
    refund_reference TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Refunds table
CREATE TABLE public.refunds (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    order_id UUID REFERENCES public.orders(id) NOT NULL,
    refund_amount DECIMAL(10,2) NOT NULL,
    refund_currency TEXT NOT NULL,
    refund_type TEXT NOT NULL CHECK (refund_type IN ('full', 'partial', 'processing_fee_only')),
    reason TEXT NOT NULL,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
    refund_fee DECIMAL(10,2) DEFAULT 0,
    processing_fee DECIMAL(10,2) DEFAULT 0,
    refund_reference TEXT,
    processed_at TIMESTAMP WITH TIME ZONE,
    error_message TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Refund requests table
CREATE TABLE public.refund_requests (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    order_id UUID REFERENCES public.orders(id) NOT NULL,
    customer_email TEXT NOT NULL,
    customer_name TEXT NOT NULL,
    requested_amount DECIMAL(10,2),
    refund_type TEXT NOT NULL CHECK (refund_type IN ('full', 'partial', 'processing_fee_only')),
    reason TEXT NOT NULL,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    ticket_ids UUID[] DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.ticket_transfers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ticket_cancellations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.refunds ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.refund_requests ENABLE ROW LEVEL SECURITY;

-- Create indexes
CREATE INDEX idx_ticket_transfers_ticket_id ON public.ticket_transfers(ticket_id);
CREATE INDEX idx_ticket_cancellations_ticket_id ON public.ticket_cancellations(ticket_id);
CREATE INDEX idx_refunds_order_id ON public.refunds(order_id);
CREATE INDEX idx_refund_requests_order_id ON public.refund_requests(order_id);
```

### 2. Event Policies
Update your events to include transfer and cancellation policies:

```sql
-- Add policy columns to events table
ALTER TABLE public.events ADD COLUMN transfer_policy JSONB DEFAULT '{"allowed": true, "deadline": null, "fee": 0}';
ALTER TABLE public.events ADD COLUMN cancellation_policy JSONB DEFAULT '{"allowed": true, "deadline": null, "refund_percentage": 100, "refund_fee": 0, "cancellation_fee": 0}';
```

## 💰 Refund Processing Setup

### 1. Payment Provider Configuration
Ensure your payment provider API keys are configured:

```env
# Paystack (Primary)
PAYSTACK_SECRET_KEY=sk_test_your_secret_key
PAYSTACK_PUBLIC_KEY=pk_test_your_public_key
PAYSTACK_WEBHOOK_SECRET=your_webhook_secret

# Flutterwave (Secondary)
FLUTTERWAVE_SECRET_KEY=FLWSECK_TEST_your_secret_key
FLUTTERWAVE_PUBLIC_KEY=FLWPUBK_TEST_your_public_key
FLUTTERWAVE_WEBHOOK_SECRET=your_webhook_secret

# Stripe (Fallback)
STRIPE_SECRET_KEY=sk_test_your_secret_key
STRIPE_PUBLIC_KEY=pk_test_your_public_key
STRIPE_WEBHOOK_SECRET=your_webhook_secret
```

### 2. Webhook Endpoints
The following webhook endpoints are already configured:
- `/api/webhooks/paystack/route.ts`
- `/api/webhooks/flutterwave/route.ts`
- `/api/webhooks/stripe/route.ts`

### 3. Refund API Usage
```typescript
// Process a refund
const response = await fetch('/api/refunds', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    action: 'process',
    orderId: 'order-uuid',
    refundAmount: 50.00,
    reason: 'Customer requested refund',
    refundType: 'partial'
  })
});

// Create a refund request
const response = await fetch('/api/refunds', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    action: 'request',
    orderId: 'order-uuid',
    reason: 'Customer requested refund',
    refundType: 'full',
    customerEmail: 'customer@example.com',
    customerName: 'John Doe'
  })
});
```

## 🎯 API Endpoints Summary

### Email Service
- `POST /api/email` - Send various types of emails

### PDF Generation
- `GET /api/pdf/[id]?type=ticket` - Generate individual ticket PDF
- `GET /api/pdf/[id]?type=order` - Generate complete order PDF
- `POST /api/pdf/[id]` - Bulk PDF generation

### Ticket Management
- `POST /api/tickets/transfer` - Transfer a ticket
- `POST /api/tickets/cancel` - Cancel a ticket

### Refund Processing
- `POST /api/refunds` - Process refunds or create refund requests
- `GET /api/refunds?type=requests` - Get refund requests
- `GET /api/refunds?type=refunds` - Get processed refunds

## 🚀 Testing the Features

### 1. Test Email Service
```bash
curl -X POST http://localhost:3000/api/email \
  -H "Content-Type: application/json" \
  -d '{
    "type": "ticket-confirmation",
    "to": "test@example.com",
    "customerName": "John Doe",
    "eventTitle": "Test Event",
    "eventDate": "2025-01-01",
    "venueName": "Test Venue",
    "orderNumber": "ORD-001",
    "tickets": [{"ticketType": "General", "quantity": 1, "price": 50, "ticketNumbers": ["TKT-001"], "qrCodes": ["QR-001"]}],
    "totalAmount": 50,
    "currency": "GHS",
    "downloadUrl": "https://example.com/download"
  }'
```

### 2. Test PDF Generation
```bash
# Generate ticket PDF
curl "http://localhost:3000/api/pdf/ticket-uuid?type=ticket"

# Generate order PDF
curl "http://localhost:3000/api/pdf/order-uuid?type=order"
```

### 3. Test Ticket Transfer
```bash
curl -X POST http://localhost:3000/api/tickets/transfer \
  -H "Content-Type: application/json" \
  -d '{
    "ticketId": "ticket-uuid",
    "newAttendeeName": "Jane Doe",
    "newAttendeeEmail": "jane@example.com",
    "newAttendeePhone": "+233123456789",
    "reason": "Cannot attend anymore"
  }'
```

## 🔧 Troubleshooting

### Common Issues

1. **Email not sending**
   - Check RESEND_API_KEY is set correctly
   - Verify domain is verified in Resend (for production)
   - Check email addresses are valid

2. **PDF generation fails**
   - Ensure Puppeteer can install Chromium
   - Check Supabase Storage bucket permissions
   - Verify ticket/order data exists

3. **Ticket transfer fails**
   - Check event transfer policy allows transfers
   - Verify transfer deadline hasn't passed
   - Ensure ticket is in 'active' status

4. **Refund processing fails**
   - Verify payment provider API keys
   - Check refund policy allows refunds
   - Ensure order is in 'paid' status

### Support
For additional help, check the individual service documentation:
- [Resend Documentation](https://resend.com/docs)
- [Puppeteer Documentation](https://pptr.dev/)
- [Supabase Documentation](https://supabase.com/docs)

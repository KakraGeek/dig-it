# Dig-It Ticketing System

A Ghana/Africa-focused digital ticketing system built with Next.js, Supabase, and modern web technologies.

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Supabase account
- Paystack account (for payments)

### Environment Setup

Create a `.env.local` file in the root directory:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Payment Providers
PAYSTACK_SECRET_KEY=your_paystack_secret_key
PAYSTACK_PUBLIC_KEY=your_paystack_public_key
PAYSTACK_WEBHOOK_SECRET=your_paystack_webhook_secret

FLUTTERWAVE_SECRET_KEY=your_flutterwave_secret_key
FLUTTERWAVE_PUBLIC_KEY=your_flutterwave_public_key
FLUTTERWAVE_WEBHOOK_SECRET=your_flutterwave_webhook_secret

STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_PUBLIC_KEY=your_stripe_public_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret

# QR Code Security
QR_CODE_SECRET=your_qr_code_secret_key

# Email Service (Resend)
RESEND_API_KEY=your_resend_api_key

# Site Configuration
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

### Installation

1. Install dependencies:
```bash
npm install
```

2. Set up Supabase:
```bash
# Install Supabase CLI
npm install -g supabase

# Initialize Supabase
supabase init

# Start local Supabase (optional)
supabase start
```

3. Run database migrations:
```bash
npm run db:migrate
```

4. Seed the database:
```bash
npm run db:seed
```

5. Start the development server:
```bash
npm run dev
```

## 🏗️ Architecture

### Technology Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS, ShadCN UI
- **Backend**: Supabase (PostgreSQL + RLS, Auth, Storage, Edge Functions)
- **Payments**: Paystack (primary), Flutterwave, Stripe
- **Deployment**: Vercel

### Key Features

- ✅ Event creation and management
- ✅ Multiple ticket types with dynamic pricing
- ✅ Secure QR code generation and validation
- ✅ Payment processing with webhooks
- ✅ Real-time check-in system
- ✅ Offline-capable check-in
- ✅ PDF ticket generation
- ✅ Row-level security (RLS)
- ✅ Mobile-responsive design

## 📁 Project Structure

```
├── app/
│   ├── (dashboard)/          # Organizer dashboard
│   │   ├── events/           # Event management
│   │   └── page.tsx          # Dashboard home
│   ├── (public)/             # Public event pages
│   ├── api/                  # API routes
│   │   └── webhooks/         # Payment webhooks
│   └── actions/               # Server actions
├── components/
│   └── ui/                   # Reusable UI components
├── lib/
│   ├── supabase/             # Supabase client config
│   ├── payments/             # Payment provider integrations
│   ├── qr.ts                 # QR code utilities
│   ├── pdf.ts                # PDF generation
│   └── utils.ts              # Utility functions
├── supabase/
│   ├── migrations/           # Database migrations
│   ├── policies/             # RLS policies
│   └── seed.ts               # Development seed data
└── specs/                    # Documentation
    ├── requirements.md       # System requirements
    └── design.md             # Technical design
```

## 🔧 Development

### Database Management

```bash
# Reset database
npm run db:reset

# Apply migrations
npm run db:migrate

# Seed with sample data
npm run db:seed
```

### Testing Webhooks Locally

Use ngrok or similar to expose your local server:

```bash
# Install ngrok
npm install -g ngrok

# Expose local server
ngrok http 3000

# Update webhook URLs in payment provider dashboards
# Use the ngrok URL + /api/webhooks/{provider}
```

## 🔐 Security

### Row-Level Security (RLS)

All database tables have RLS enabled with policies for:
- Organizers can only access their own events
- Attendees can only access their own tickets
- Public can read published events
- System can create tickets and check-ins

### QR Code Security

- Cryptographically signed QR codes
- Time-based expiration (24 hours)
- Anti-counterfeiting measures
- Server-side validation

### Payment Security

- PCI-DSS compliant payment processors
- Webhook signature verification
- No sensitive payment data stored locally
- Idempotent webhook processing

## 📱 API Endpoints

### Events

- `GET /api/events` - List events
- `POST /api/events` - Create event
- `GET /api/events/[id]` - Get event details
- `PUT /api/events/[id]` - Update event
- `DELETE /api/events/[id]` - Delete event

### Tickets

- `POST /api/tickets` - Create ticket type
- `GET /api/tickets/[id]` - Get ticket details
- `PUT /api/tickets/[id]` - Update ticket type

### Orders

- `POST /api/orders` - Create order
- `GET /api/orders/[id]` - Get order details
- `POST /api/orders/[id]/confirm` - Confirm payment

### Check-in

- `POST /api/check-in` - Process QR scan
- `POST /api/check-in/manual` - Manual check-in
- `POST /api/check-in/sync` - Sync offline check-ins

### Webhooks

- `POST /api/webhooks/paystack` - Paystack webhook
- `POST /api/webhooks/flutterwave` - Flutterwave webhook
- `POST /api/webhooks/stripe` - Stripe webhook

## 🎫 Usage Examples

### Creating an Event

```typescript
import { createEvent } from '@/app/actions/events'

const formData = new FormData()
formData.append('title', 'My Event')
formData.append('venue_name', 'Accra Conference Centre')
formData.append('start_date', '2025-03-15T09:00:00')
formData.append('end_date', '2025-03-15T18:00:00')

await createEvent(formData)
```

### Processing Check-in

```typescript
import { processCheckIn } from '@/app/actions/check-in'

const result = await processCheckIn(qrCodeData, {
  user_agent: navigator.userAgent,
  platform: 'web',
  browser: 'chrome'
})
```

## 🚀 Deployment

### Vercel Deployment

1. Connect your GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

### Supabase Production

1. Create production Supabase project
2. Run migrations: `supabase db push`
3. Update environment variables
4. Configure webhook URLs

## 📊 Monitoring

### Key Metrics

- System uptime: ≥ 99.9%
- Checkout completion: ≤ 45 seconds
- Check-in success rate: ≥ 98%
- Payment success rate: ≥ 98%

### Logging

- Audit logs for all critical actions
- Performance metrics tracking
- Error logging and monitoring
- Payment webhook processing logs

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Create an issue on GitHub
- Check the documentation in `/specs`
- Review the API examples below

---

## 📋 Sample Webhook Payloads

### Paystack Webhook

```json
{
  "event": "charge.success",
  "data": {
    "id": 123456789,
    "domain": "test",
    "status": "success",
    "reference": "ORD-1234567890-abc123",
    "amount": 15000,
    "message": "Approved",
    "gateway_response": "Successful",
    "paid_at": "2025-03-15T10:30:00.000Z",
    "created_at": "2025-03-15T10:25:00.000Z",
    "channel": "card",
    "currency": "GHS",
    "ip_address": "192.168.1.1",
    "metadata": {
      "order_id": "uuid-here",
      "event_id": "uuid-here"
    },
    "customer": {
      "id": 12345,
      "first_name": "John",
      "last_name": "Doe",
      "email": "john@example.com",
      "phone": "+233123456789"
    }
  }
}
```

### Flutterwave Webhook

```json
{
  "event": "charge.completed",
  "data": {
    "id": 123456789,
    "tx_ref": "ORD-1234567890-abc123",
    "flw_ref": "FLW-123456789",
    "device_fingerprint": "fingerprint",
    "amount": 15000,
    "currency": "GHS",
    "charged_amount": 15000,
    "app_fee": 150,
    "merchant_fee": 0,
    "processor_response": "Successful",
    "auth_model": "card",
    "card": {
      "first_6digits": "123456",
      "last_4digits": "7890",
      "issuer": "VISA",
      "country": "GH",
      "type": "DEBIT",
      "expiry": "09/25"
    },
    "created_at": "2025-03-15T10:25:00.000Z",
    "status": "successful",
    "payment_type": "card",
    "fraud_status": "ok",
    "charge_type": "normal",
    "is_successful": true,
    "country": "GH",
    "customer": {
      "id": 12345,
      "name": "John Doe",
      "phone_number": "+233123456789",
      "email": "john@example.com"
    }
  }
}
```

### Stripe Webhook

```json
{
  "id": "evt_1234567890",
  "object": "event",
  "type": "payment_intent.succeeded",
  "data": {
    "object": {
      "id": "pi_1234567890",
      "object": "payment_intent",
      "amount": 15000,
      "currency": "ghs",
      "status": "succeeded",
      "client_secret": "pi_1234567890_secret_abc123",
      "metadata": {
        "order_id": "uuid-here",
        "event_id": "uuid-here"
      },
      "receipt_email": "john@example.com",
      "created": 1647337500
    }
  }
}
```

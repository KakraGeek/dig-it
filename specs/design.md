# Digital Ticketing System Design Specification
## Dig-It Platform Technical Architecture

### Document Information
- **Version**: 1.0
- **Date**: September 2025
- **Project**: Dig-It Digital Ticketing System
- **Based on**: Requirements v1.0

---

## 1. High-Level Architecture

### 1.1 System Architecture Diagram

```mermaid
graph TB
    subgraph "Frontend Layer"
        UI[Next.js App Router<br/>TypeScript + React Server Components]
        TW[Tailwind CSS + ShadCN UI]
        RSC[React Server Components]
        SA[Server Actions]
    end
    
    subgraph "API Layer"
        RH[Route Handlers<br/>/api/*]
        WH[Webhook Handlers<br/>/api/webhooks/*]
        EF[Supabase Edge Functions]
    end
    
    subgraph "Supabase Backend"
        AUTH[Supabase Auth<br/>Email/OAuth + RLS]
        DB[(PostgreSQL Database<br/>Row-Level Security)]
        STORAGE[Supabase Storage<br/>event-assets, ticket-pdfs]
        REALTIME[Real-time Subscriptions]
    end
    
    subgraph "External Services"
        PAYSTACK[Paystack<br/>Mobile Money + Cards]
        FLUTTERWAVE[Flutterwave<br/>Multi-currency + Intl]
        STRIPE[Stripe<br/>Fallback + Advanced]
        EMAIL[Email Service<br/>Resend/SendGrid]
    end
    
    subgraph "Utilities"
        QR[QR Code Generator<br/>Node.js Library]
        PDF[PDF Renderer<br/>Server Function]
        CSV[CSV Export<br/>Server Action]
    end
    
    UI --> RH
    UI --> SA
    RSC --> SA
    RH --> AUTH
    RH --> DB
    RH --> STORAGE
    SA --> DB
    SA --> STORAGE
    WH --> PAYSTACK
    WH --> FLUTTERWAVE
    WH --> STRIPE
    EF --> EMAIL
    RH --> QR
    RH --> PDF
    RH --> CSV
    DB --> REALTIME
```

### 1.2 Technology Stack

#### Frontend
- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **UI Components**: React Server Components
- **Styling**: Tailwind CSS + ShadCN UI components
- **State Management**: Server Actions + React state
- **Deployment**: Vercel

#### Backend
- **API**: Next.js Route Handlers + Server Actions
- **Database**: Supabase PostgreSQL with RLS
- **Authentication**: Supabase Auth (email/password + OAuth)
- **Storage**: Supabase Storage buckets
- **Real-time**: Supabase real-time subscriptions
- **Functions**: Supabase Edge Functions (webhooks, email)

#### Payment Processing
- **Primary**: Paystack (Ghana mobile money + cards)
- **Secondary**: Flutterwave (multi-currency + international)
- **Fallback**: Stripe (advanced features + international)

#### Utilities
- **QR Codes**: `qrcode` Node.js library
- **PDF Generation**: Server-side rendering
- **CSV Export**: Server actions
- **Email**: Resend or SendGrid integration

---

## 2. System Modules

### 2.1 Events Module

#### Components
- **Event Creation Form**: Server component with validation
- **Event Management Dashboard**: Real-time updates via Supabase subscriptions
- **Public Event Pages**: SEO-optimized, server-rendered
- **Event Embedding**: Iframe/widget for external sites

#### Key Features
- Event CRUD operations with RLS policies
- Real-time availability updates
- Event status management (draft → published → cancelled)
- Branding customization (logos, colors, themes)
- SEO optimization for public pages

#### Server Actions
```typescript
// Event management server actions
async function createEvent(eventData: CreateEventDTO)
async function updateEvent(eventId: string, updates: UpdateEventDTO)
async function publishEvent(eventId: string)
async function cancelEvent(eventId: string, reason: string)
```

### 2.2 Tickets Module

#### Components
- **Ticket Type Configuration**: Dynamic pricing tiers
- **Pricing Windows**: Early bird, regular, last-minute pricing
- **Quantity Management**: Real-time inventory tracking
- **Branding Integration**: Custom ticket designs

#### Key Features
- Multiple ticket types per event
- Dynamic pricing based on availability windows
- Quantity caps and overselling prevention
- Custom fields for attendee information
- Real-time inventory updates

#### Server Actions
```typescript
// Ticket management server actions
async function createTicketType(eventId: string, ticketData: CreateTicketTypeDTO)
async function updateTicketType(ticketTypeId: string, updates: UpdateTicketTypeDTO)
async function getAvailableTickets(eventId: string)
async function reserveTickets(ticketTypeId: string, quantity: number)
```

### 2.3 Checkout Module

#### Components
- **Shopping Cart**: Client-side state management
- **Payment Selection**: Multiple payment provider options
- **Order Confirmation**: Server-side order processing
- **Receipt Generation**: PDF and email delivery

#### Key Features
- Multi-step checkout process
- Payment provider selection based on region/currency
- Real-time inventory validation
- Order status tracking
- Automatic ticket generation post-payment

#### Server Actions
```typescript
// Checkout server actions
async function createOrder(orderData: CreateOrderDTO)
async function processPayment(orderId: string, paymentData: PaymentDTO)
async function confirmPayment(orderId: string, webhookData: WebhookDTO)
async function generateTickets(orderId: string)
```

### 2.4 Attendees Module

#### Components
- **Registration Forms**: Dynamic forms with custom fields
- **Ticket Management**: View, transfer, cancel tickets
- **Profile Management**: User account settings
- **Export Tools**: CSV/PDF attendee lists

#### Key Features
- Custom field collection per event
- Ticket transfer functionality
- Cancellation policies enforcement
- Bulk attendee management
- Data export capabilities

#### Server Actions
```typescript
// Attendee management server actions
async function registerAttendee(eventId: string, attendeeData: AttendeeDTO)
async function transferTicket(ticketId: string, newAttendeeData: AttendeeDTO)
async function cancelTicket(ticketId: string, reason: string)
async function exportAttendees(eventId: string, format: 'csv' | 'pdf')
```

### 2.5 Check-in Module

#### Components
- **QR Scanner**: Mobile-optimized scanning interface
- **Check-in Dashboard**: Real-time attendance tracking
- **Offline Mode**: Local storage with sync capabilities
- **Manual Entry**: Fallback for damaged QR codes

#### Key Features
- QR code validation and verification
- Duplicate check-in prevention
- Offline functionality with sync
- Real-time attendance counts
- Multiple check-in station support

#### Server Actions
```typescript
// Check-in server actions
async function scanQRCode(qrData: string, deviceInfo: DeviceInfo)
async function manualCheckIn(ticketId: string, deviceInfo: DeviceInfo)
async function getEventAttendance(eventId: string)
async function syncOfflineCheckIns(checkIns: OfflineCheckIn[])
```

### 2.6 Analytics Module

#### Components
- **Sales Dashboard**: Real-time sales metrics
- **Revenue Tracking**: Financial analytics and projections
- **Attendance Analytics**: Check-in rates and patterns
- **Export Reports**: CSV/PDF report generation

#### Key Features
- Real-time data updates (≤5 second delay)
- Interactive charts and graphs
- Historical data comparison
- Geographic distribution analysis
- Mobile-responsive dashboards

#### Server Actions
```typescript
// Analytics server actions
async function getSalesAnalytics(eventId: string, timeRange: TimeRange)
async function getRevenueMetrics(eventId: string)
async function getAttendanceAnalytics(eventId: string)
async function generateReport(eventId: string, reportType: ReportType)
```

### 2.7 Marketing Module

#### Components
- **Sharing Links**: Social media integration
- **Email Templates**: Customizable email campaigns
- **Referral Tracking**: UTM parameter management
- **Campaign Analytics**: Marketing performance metrics

#### Key Features
- Social sharing optimization
- Email template customization
- Referral code generation
- Campaign performance tracking
- A/B testing capabilities

#### Server Actions
```typescript
// Marketing server actions
async function generateShareLink(eventId: string, platform: SocialPlatform)
async function createEmailCampaign(eventId: string, campaignData: CampaignDTO)
async function trackReferral(referralCode: string, attendeeId: string)
async function getCampaignAnalytics(campaignId: string)
```

---

## 3. Database Schema (ERD)

### 3.1 Core Tables

```sql
-- Users table (extends Supabase auth.users)
CREATE TABLE public.users (
    id UUID REFERENCES auth.users(id) PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT,
    phone TEXT,
    avatar_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Organizers table
CREATE TABLE public.organizers (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES public.users(id) NOT NULL,
    organization_name TEXT NOT NULL,
    business_type TEXT,
    tax_id TEXT,
    address JSONB,
    phone TEXT,
    email TEXT,
    website TEXT,
    logo_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Events table
CREATE TABLE public.events (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    organizer_id UUID REFERENCES public.organizers(id) NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    category TEXT,
    event_type TEXT DEFAULT 'general',
    venue_name TEXT,
    venue_address JSONB,
    start_date TIMESTAMP WITH TIME ZONE NOT NULL,
    end_date TIMESTAMP WITH TIME ZONE NOT NULL,
    timezone TEXT DEFAULT 'Africa/Accra',
    capacity INTEGER,
    status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'cancelled', 'completed')),
    is_public BOOLEAN DEFAULT true,
    slug TEXT UNIQUE NOT NULL,
    cover_image_url TEXT,
    logo_url TEXT,
    primary_color TEXT DEFAULT '#000000',
    secondary_color TEXT DEFAULT '#ffffff',
    custom_fields JSONB DEFAULT '[]',
    settings JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Ticket types table
CREATE TABLE public.ticket_types (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    event_id UUID REFERENCES public.events(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    currency TEXT DEFAULT 'GHS',
    quantity_available INTEGER NOT NULL,
    quantity_sold INTEGER DEFAULT 0,
    quantity_reserved INTEGER DEFAULT 0,
    sales_start_date TIMESTAMP WITH TIME ZONE,
    sales_end_date TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT true,
    custom_fields JSONB DEFAULT '[]',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Orders table
CREATE TABLE public.orders (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    event_id UUID REFERENCES public.events(id) NOT NULL,
    attendee_id UUID REFERENCES public.users(id) NOT NULL,
    order_number TEXT UNIQUE NOT NULL,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'failed', 'cancelled', 'refunded')),
    total_amount DECIMAL(10,2) NOT NULL,
    currency TEXT DEFAULT 'GHS',
    payment_provider TEXT CHECK (payment_provider IN ('paystack', 'flutterwave', 'stripe')),
    payment_reference TEXT,
    payment_status TEXT,
    payment_data JSONB,
    billing_info JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tickets table (issued tickets)
CREATE TABLE public.tickets (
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

-- Check-ins table
CREATE TABLE public.check_ins (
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

-- Marketing references table
CREATE TABLE public.marketing_refs (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    event_id UUID REFERENCES public.events(id) NOT NULL,
    referral_code TEXT UNIQUE NOT NULL,
    utm_source TEXT,
    utm_medium TEXT,
    utm_campaign TEXT,
    utm_term TEXT,
    utm_content TEXT,
    created_by UUID REFERENCES public.users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Audit log table
CREATE TABLE public.audit_logs (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    table_name TEXT NOT NULL,
    record_id UUID NOT NULL,
    action TEXT NOT NULL,
    old_values JSONB,
    new_values JSONB,
    user_id UUID REFERENCES public.users(id),
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 3.2 Indexes and Constraints

```sql
-- Performance indexes
CREATE INDEX idx_events_organizer_id ON public.events(organizer_id);
CREATE INDEX idx_events_status ON public.events(status);
CREATE INDEX idx_events_start_date ON public.events(start_date);
CREATE INDEX idx_events_slug ON public.events(slug);

CREATE INDEX idx_ticket_types_event_id ON public.ticket_types(event_id);
CREATE INDEX idx_ticket_types_sales_dates ON public.ticket_types(sales_start_date, sales_end_date);

CREATE INDEX idx_orders_event_id ON public.orders(event_id);
CREATE INDEX idx_orders_attendee_id ON public.orders(attendee_id);
CREATE INDEX idx_orders_status ON public.orders(status);
CREATE INDEX idx_orders_payment_reference ON public.orders(payment_reference);

CREATE INDEX idx_tickets_order_id ON public.tickets(order_id);
CREATE INDEX idx_tickets_attendee_id ON public.tickets(attendee_id);
CREATE INDEX idx_tickets_qr_code ON public.tickets(qr_code);
CREATE INDEX idx_tickets_status ON public.tickets(status);

CREATE INDEX idx_check_ins_ticket_id ON public.check_ins(ticket_id);
CREATE INDEX idx_check_ins_event_id ON public.check_ins(event_id);
CREATE INDEX idx_check_ins_checked_in_at ON public.check_ins(checked_in_at);

-- Unique constraints
ALTER TABLE public.tickets ADD CONSTRAINT unique_qr_code UNIQUE (qr_code);
ALTER TABLE public.tickets ADD CONSTRAINT unique_ticket_number UNIQUE (ticket_number);
ALTER TABLE public.orders ADD CONSTRAINT unique_order_number UNIQUE (order_number);
```

---

## 4. Row-Level Security (RLS) Policies

### 4.1 User Roles

```typescript
// Role definitions
enum UserRole {
  ORGANIZER_ADMIN = 'organizer_admin',
  STAFF_CHECKER = 'staff_checker', 
  ATTENDEE = 'attendee',
  SYSTEM_ADMIN = 'system_admin'
}

// Role assignment function
async function assignUserRole(userId: string, role: UserRole, eventId?: string) {
  // Implementation for role assignment
}
```

### 4.2 RLS Policies

#### Events Table Policies
```sql
-- Enable RLS
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;

-- Organizers can CRUD their own events
CREATE POLICY "Organizers can manage their own events" ON public.events
    FOR ALL USING (
        organizer_id IN (
            SELECT id FROM public.organizers 
            WHERE user_id = auth.uid()
        )
    );

-- Public can read published events
CREATE POLICY "Public can read published events" ON public.events
    FOR SELECT USING (status = 'published' AND is_public = true);

-- Staff can read events they're assigned to
CREATE POLICY "Staff can read assigned events" ON public.events
    FOR SELECT USING (
        id IN (
            SELECT event_id FROM public.event_staff 
            WHERE staff_id = auth.uid()
        )
    );
```

#### Tickets Table Policies
```sql
-- Enable RLS
ALTER TABLE public.tickets ENABLE ROW LEVEL SECURITY;

-- Attendees can read their own tickets
CREATE POLICY "Attendees can read their own tickets" ON public.tickets
    FOR SELECT USING (attendee_id = auth.uid());

-- Organizers can read tickets for their events
CREATE POLICY "Organizers can read event tickets" ON public.tickets
    FOR SELECT USING (
        ticket_type_id IN (
            SELECT tt.id FROM public.ticket_types tt
            JOIN public.events e ON tt.event_id = e.id
            JOIN public.organizers o ON e.organizer_id = o.id
            WHERE o.user_id = auth.uid()
        )
    );

-- Staff can read tickets for assigned events
CREATE POLICY "Staff can read assigned event tickets" ON public.tickets
    FOR SELECT USING (
        ticket_type_id IN (
            SELECT tt.id FROM public.ticket_types tt
            JOIN public.events e ON tt.event_id = e.id
            JOIN public.event_staff es ON e.id = es.event_id
            WHERE es.staff_id = auth.uid()
        )
    );
```

#### Check-ins Table Policies
```sql
-- Enable RLS
ALTER TABLE public.check_ins ENABLE ROW LEVEL SECURITY;

-- Staff can insert check-ins for assigned events
CREATE POLICY "Staff can create check-ins" ON public.check_ins
    FOR INSERT WITH CHECK (
        event_id IN (
            SELECT event_id FROM public.event_staff 
            WHERE staff_id = auth.uid()
        )
    );

-- Organizers can read check-ins for their events
CREATE POLICY "Organizers can read event check-ins" ON public.check_ins
    FOR SELECT USING (
        event_id IN (
            SELECT e.id FROM public.events e
            JOIN public.organizers o ON e.organizer_id = o.id
            WHERE o.user_id = auth.uid()
        )
    );
```

---

## 5. API Endpoints and DTOs

### 5.1 Route Handlers

#### Event Management
```typescript
// /api/events/route.ts
export async function POST(request: Request) {
  // Create new event
}

export async function GET(request: Request) {
  // List events with filters
}

// /api/events/[id]/route.ts
export async function GET(request: Request, { params }: { params: { id: string } }) {
  // Get specific event
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  // Update event
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  // Delete event
}
```

#### Ticket Management
```typescript
// /api/tickets/route.ts
export async function POST(request: Request) {
  // Create ticket type
}

// /api/tickets/[id]/route.ts
export async function GET(request: Request, { params }: { params: { id: string } }) {
  // Get ticket details
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  // Update ticket type
}
```

#### Order Processing
```typescript
// /api/orders/route.ts
export async function POST(request: Request) {
  // Create new order
}

// /api/orders/[id]/route.ts
export async function GET(request: Request, { params }: { params: { id: string } }) {
  // Get order details
}

// /api/orders/[id]/confirm/route.ts
export async function POST(request: Request, { params }: { params: { id: string } }) {
  // Confirm payment and generate tickets
}
```

#### Check-in System
```typescript
// /api/check-in/route.ts
export async function POST(request: Request) {
  // Process QR code scan
}

// /api/check-in/manual/route.ts
export async function POST(request: Request) {
  // Manual check-in entry
}

// /api/check-in/sync/route.ts
export async function POST(request: Request) {
  // Sync offline check-ins
}
```

### 5.2 Webhook Handlers

#### Payment Webhooks
```typescript
// /api/webhooks/paystack/route.ts
export async function POST(request: Request) {
  const signature = request.headers.get('x-paystack-signature');
  const body = await request.text();
  
  // Verify webhook signature
  // Process payment confirmation
  // Update order status
  // Generate tickets if payment successful
}

// /api/webhooks/flutterwave/route.ts
export async function POST(request: Request) {
  // Similar implementation for Flutterwave
}

// /api/webhooks/stripe/route.ts
export async function POST(request: Request) {
  // Similar implementation for Stripe
}
```

### 5.3 Data Transfer Objects (DTOs)

```typescript
// Event DTOs
interface CreateEventDTO {
  title: string;
  description?: string;
  category: string;
  venue_name: string;
  venue_address: AddressDTO;
  start_date: string;
  end_date: string;
  timezone?: string;
  capacity?: number;
  cover_image_url?: string;
  logo_url?: string;
  primary_color?: string;
  secondary_color?: string;
  custom_fields?: CustomFieldDTO[];
}

interface UpdateEventDTO extends Partial<CreateEventDTO> {
  status?: 'draft' | 'published' | 'cancelled';
}

// Ticket DTOs
interface CreateTicketTypeDTO {
  name: string;
  description?: string;
  price: number;
  currency?: string;
  quantity_available: number;
  sales_start_date?: string;
  sales_end_date?: string;
  custom_fields?: CustomFieldDTO[];
}

// Order DTOs
interface CreateOrderDTO {
  event_id: string;
  ticket_items: TicketItemDTO[];
  billing_info: BillingInfoDTO;
  payment_provider: 'paystack' | 'flutterwave' | 'stripe';
}

interface TicketItemDTO {
  ticket_type_id: string;
  quantity: number;
  attendee_data: AttendeeDataDTO;
}

// Check-in DTOs
interface CheckInDTO {
  qr_code: string;
  device_info: DeviceInfoDTO;
  location?: LocationDTO;
  staff_id?: string;
  notes?: string;
}

// Analytics DTOs
interface SalesAnalyticsDTO {
  total_sales: number;
  total_revenue: number;
  sales_by_ticket_type: TicketTypeSalesDTO[];
  sales_by_time_period: TimePeriodSalesDTO[];
  conversion_rate: number;
}

// Common DTOs
interface AddressDTO {
  street: string;
  city: string;
  state: string;
  country: string;
  postal_code?: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
}

interface CustomFieldDTO {
  id: string;
  name: string;
  type: 'text' | 'email' | 'phone' | 'select' | 'checkbox';
  required: boolean;
  options?: string[];
}

interface AttendeeDataDTO {
  full_name: string;
  email: string;
  phone?: string;
  custom_fields: Record<string, any>;
}

interface DeviceInfoDTO {
  user_agent: string;
  platform: string;
  browser: string;
  ip_address: string;
}
```

---

## 6. Sequence Diagrams

### 6.1 Ticket Purchase Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant A as API
    participant DB as Database
    participant P as Payment Provider
    participant E as Email Service
    
    U->>F: Browse event page
    F->>A: GET /api/events/[id]
    A->>DB: Query event + ticket types
    DB-->>A: Event data
    A-->>F: Event details
    F-->>U: Display event page
    
    U->>F: Select tickets + checkout
    F->>A: POST /api/orders
    A->>DB: Create order (pending)
    DB-->>A: Order created
    A->>A: Reserve tickets
    A-->>F: Order ID + payment URL
    
    F->>P: Redirect to payment
    P->>P: Process payment
    P->>A: POST /api/webhooks/[provider]
    A->>A: Verify webhook signature
    A->>DB: Update order status (paid)
    A->>A: Generate tickets + QR codes
    A->>DB: Store tickets
    A->>E: Send confirmation email
    E-->>U: Email with tickets
    
    A-->>P: Payment confirmation
    P-->>F: Redirect to success page
    F-->>U: Show success + ticket access
```

### 6.2 Check-in Flow

```mermaid
sequenceDiagram
    participant S as Staff
    participant F as Frontend
    participant A as API
    participant DB as Database
    participant Q as QR Scanner
    
    S->>F: Open check-in interface
    F->>A: GET /api/events/[id]/check-in
    A->>DB: Query event + staff permissions
    DB-->>A: Event + permissions
    A-->>F: Check-in interface
    
    S->>Q: Scan QR code
    Q->>F: QR code data
    F->>A: POST /api/check-in
    A->>DB: Query ticket by QR code
    DB-->>A: Ticket details
    
    alt Valid ticket
        A->>DB: Check if already used
        DB-->>A: Not used
        A->>DB: Create check-in record
        A->>DB: Update ticket status (used)
        A-->>F: Success response
        F-->>S: Show success + attendee info
    else Invalid/used ticket
        A-->>F: Error response
        F-->>S: Show error message
    end
    
    F->>A: GET /api/events/[id]/attendance
    A->>DB: Query check-ins
    DB-->>A: Attendance data
    A-->>F: Real-time counts
    F-->>S: Update attendance dashboard
```

### 6.3 Offline Check-in Sync Flow

```mermaid
sequenceDiagram
    participant S as Staff
    participant F as Frontend
    participant L as Local Storage
    participant A as API
    participant DB as Database
    
    Note over S,DB: Offline Mode
    S->>Q: Scan QR codes (offline)
    Q->>F: QR code data
    F->>L: Store check-ins locally
    L-->>F: Stored successfully
    
    Note over S,DB: Back Online
    F->>A: POST /api/check-in/sync
    A->>A: Validate offline check-ins
    
    loop For each offline check-in
        A->>DB: Query ticket validity
        DB-->>A: Ticket details
        
        alt Valid ticket
            A->>DB: Create check-in record
            A->>DB: Update ticket status
        else Invalid ticket
            A->>A: Log error + skip
        end
    end
    
    A-->>F: Sync results
    F->>L: Clear offline data
    F-->>S: Show sync summary
```

---

## 7. Acceptance Criteria per Module

### 7.1 Events Module

#### Happy Path
- ✅ Organizer can create event with all required fields
- ✅ Event can be published and made publicly visible
- ✅ Event page loads in ≤3 seconds
- ✅ SEO metadata is properly generated
- ✅ Event can be embedded in external sites

#### Sad Path
- ❌ Invalid date ranges are rejected with clear error messages
- ❌ Duplicate event slugs are prevented
- ❌ Unauthorized users cannot modify events
- ❌ Deleted events are properly archived
- ❌ Event capacity cannot be reduced below sold tickets

### 7.2 Tickets Module

#### Happy Path
- ✅ Multiple ticket types can be created per event
- ✅ Dynamic pricing windows work correctly
- ✅ Inventory updates in real-time
- ✅ Custom fields are properly validated
- ✅ Ticket types can be activated/deactivated

#### Sad Path
- ❌ Overselling is prevented with clear messaging
- ❌ Invalid pricing is rejected
- ❌ Sales outside allowed windows are blocked
- ❌ Quantity cannot be reduced below sold tickets
- ❌ Deleted ticket types are handled gracefully

### 7.3 Checkout Module

#### Happy Path
- ✅ Checkout completes in ≤45 seconds
- ✅ Payment processing is secure and reliable
- ✅ Tickets are generated immediately after payment
- ✅ Confirmation emails are sent successfully
- ✅ Order status is tracked accurately

#### Sad Path
- ❌ Failed payments are handled gracefully
- ❌ Inventory conflicts are resolved properly
- ❌ Payment webhook failures trigger retry logic
- ❌ Duplicate orders are prevented
- ❌ Refunds are processed correctly

### 7.4 Check-in Module

#### Happy Path
- ✅ QR codes scan successfully in various conditions
- ✅ Check-in success rate ≥98%
- ✅ Duplicate check-ins are prevented
- ✅ Offline mode works with sync
- ✅ Real-time attendance updates

#### Sad Path
- ❌ Invalid QR codes are rejected with clear messages
- ❌ Already used tickets show appropriate warnings
- ❌ Expired tickets are handled properly
- ❌ Network failures don't lose check-in data
- ❌ Manual entry works for damaged codes

### 7.5 Analytics Module

#### Happy Path
- ✅ Real-time data updates (≤5 second delay)
- ✅ Interactive charts render correctly
- ✅ Export functionality works reliably
- ✅ Mobile-responsive dashboards
- ✅ Historical data comparison

#### Sad Path
- ❌ Missing data is handled gracefully
- ❌ Large datasets don't cause performance issues
- ❌ Export failures provide retry options
- ❌ Unauthorized access is prevented
- ❌ Data privacy is maintained

---

## 8. Observability and Logging

### 8.1 Audit Logging

#### Critical Actions Logged
```typescript
// Audit log interface
interface AuditLogEntry {
  table_name: string;
  record_id: string;
  action: 'CREATE' | 'UPDATE' | 'DELETE' | 'READ';
  old_values?: Record<string, any>;
  new_values?: Record<string, any>;
  user_id?: string;
  ip_address?: string;
  user_agent?: string;
  timestamp: Date;
}

// Critical actions to audit
const AUDITABLE_ACTIONS = [
  'event.create',
  'event.update',
  'event.publish',
  'event.cancel',
  'ticket_type.create',
  'ticket_type.update',
  'order.create',
  'order.payment_confirmed',
  'ticket.generate',
  'ticket.transfer',
  'ticket.cancel',
  'check_in.create',
  'user.role_change'
];
```

#### Audit Log Implementation
```typescript
// Audit logging utility
class AuditLogger {
  async logAction(
    tableName: string,
    recordId: string,
    action: string,
    oldValues?: Record<string, any>,
    newValues?: Record<string, any>
  ) {
    const auditEntry = {
      table_name: tableName,
      record_id: recordId,
      action,
      old_values: oldValues,
      new_values: newValues,
      user_id: getCurrentUserId(),
      ip_address: getClientIP(),
      user_agent: getUserAgent(),
      created_at: new Date()
    };
    
    await supabase.from('audit_logs').insert(auditEntry);
  }
}
```

### 8.2 Performance Monitoring

#### Key Metrics
```typescript
// Performance metrics interface
interface PerformanceMetrics {
  // Response times
  page_load_time: number;
  api_response_time: number;
  checkout_completion_time: number;
  check_in_processing_time: number;
  
  // Throughput
  requests_per_second: number;
  concurrent_users: number;
  tickets_sold_per_minute: number;
  
  // Error rates
  error_rate: number;
  payment_failure_rate: number;
  check_in_failure_rate: number;
  
  // System health
  database_connection_pool: number;
  memory_usage: number;
  cpu_usage: number;
}
```

#### Monitoring Implementation
```typescript
// Performance monitoring utility
class PerformanceMonitor {
  async trackPageLoad(page: string, loadTime: number) {
    // Track page load performance
  }
  
  async trackAPICall(endpoint: string, responseTime: number, status: number) {
    // Track API performance
  }
  
  async trackCheckout(orderId: string, completionTime: number) {
    // Track checkout performance
  }
  
  async trackCheckIn(ticketId: string, processingTime: number) {
    // Track check-in performance
  }
}
```

### 8.3 Error Tracking

#### Error Categories
```typescript
// Error types
enum ErrorType {
  VALIDATION_ERROR = 'validation_error',
  AUTHENTICATION_ERROR = 'authentication_error',
  AUTHORIZATION_ERROR = 'authorization_error',
  PAYMENT_ERROR = 'payment_error',
  DATABASE_ERROR = 'database_error',
  EXTERNAL_SERVICE_ERROR = 'external_service_error',
  SYSTEM_ERROR = 'system_error'
}

// Error tracking interface
interface ErrorLogEntry {
  error_type: ErrorType;
  error_message: string;
  stack_trace?: string;
  user_id?: string;
  request_id: string;
  endpoint?: string;
  timestamp: Date;
  context?: Record<string, any>;
}
```

#### Error Handling Implementation
```typescript
// Error handling utility
class ErrorTracker {
  async logError(
    error: Error,
    type: ErrorType,
    context?: Record<string, any>
  ) {
    const errorEntry = {
      error_type: type,
      error_message: error.message,
      stack_trace: error.stack,
      user_id: getCurrentUserId(),
      request_id: getRequestId(),
      endpoint: getCurrentEndpoint(),
      timestamp: new Date(),
      context
    };
    
    // Log to database
    await supabase.from('error_logs').insert(errorEntry);
    
    // Send to external monitoring service (e.g., Sentry)
    if (process.env.NODE_ENV === 'production') {
      await sendToMonitoringService(errorEntry);
    }
  }
}
```

### 8.4 Business Metrics

#### Key Business Metrics
```typescript
// Business metrics interface
interface BusinessMetrics {
  // Sales metrics
  total_events: number;
  total_tickets_sold: number;
  total_revenue: number;
  average_ticket_price: number;
  
  // User metrics
  total_organizers: number;
  total_attendees: number;
  active_events: number;
  
  // Performance metrics
  checkout_conversion_rate: number;
  check_in_success_rate: number;
  payment_success_rate: number;
  
  // Geographic metrics
  events_by_country: Record<string, number>;
  attendees_by_country: Record<string, number>;
}
```

#### Metrics Collection
```typescript
// Metrics collection utility
class MetricsCollector {
  async collectDailyMetrics() {
    const metrics = await this.calculateDailyMetrics();
    await this.storeMetrics('daily', metrics);
  }
  
  async collectHourlyMetrics() {
    const metrics = await this.calculateHourlyMetrics();
    await this.storeMetrics('hourly', metrics);
  }
  
  async generateReport(timeRange: TimeRange) {
    const metrics = await this.getMetricsForRange(timeRange);
    return this.formatReport(metrics);
  }
}
```

---

## 9. Security Considerations

### 9.1 Data Protection

#### Encryption
- All PII encrypted at rest using Supabase encryption
- TLS 1.3 for data in transit
- QR codes contain encrypted payloads
- Sensitive fields encrypted with application-level encryption

#### Access Control
- Row-Level Security (RLS) policies enforce data access
- Role-based permissions for all operations
- API rate limiting to prevent abuse
- Input validation and sanitization

### 9.2 Payment Security

#### PCI Compliance
- No sensitive payment data stored locally
- Payment processors handle PCI compliance
- Webhook signature verification
- Secure communication with payment gateways

#### Fraud Prevention
- Transaction monitoring and anomaly detection
- Rate limiting on payment attempts
- IP address tracking and geolocation
- Device fingerprinting for suspicious activity

### 9.3 QR Code Security

#### Anti-Counterfeiting
- Cryptographically secure QR code generation
- Time-based validation tokens
- Unique identifiers per ticket
- Tamper-evident payload structure

#### Validation
- Server-side QR code validation
- Expiration time enforcement
- Single-use validation
- Audit trail for all scans

---

## 10. Deployment and Infrastructure

### 10.1 Deployment Strategy

#### Frontend Deployment
- Vercel automatic deployments from Git
- Preview deployments for pull requests
- Edge functions for global performance
- CDN optimization for static assets

#### Database Deployment
- Supabase managed PostgreSQL
- Automated backups and point-in-time recovery
- Read replicas for analytics queries
- Connection pooling for performance

### 10.2 Environment Configuration

#### Environment Variables
```typescript
// Required environment variables
interface EnvironmentConfig {
  // Supabase
  NEXT_PUBLIC_SUPABASE_URL: string;
  NEXT_PUBLIC_SUPABASE_ANON_KEY: string;
  SUPABASE_SERVICE_ROLE_KEY: string;
  
  // Payment providers
  PAYSTACK_SECRET_KEY: string;
  PAYSTACK_PUBLIC_KEY: string;
  FLUTTERWAVE_SECRET_KEY: string;
  FLUTTERWAVE_PUBLIC_KEY: string;
  STRIPE_SECRET_KEY: string;
  STRIPE_PUBLIC_KEY: string;
  
  // Email service
  EMAIL_SERVICE_API_KEY: string;
  
  // Security
  JWT_SECRET: string;
  WEBHOOK_SECRET: string;
  
  // Monitoring
  SENTRY_DSN?: string;
  ANALYTICS_ID?: string;
}
```

### 10.3 Monitoring and Alerting

#### Health Checks
- Database connectivity monitoring
- Payment gateway availability
- API response time monitoring
- Error rate tracking

#### Alerting Rules
- System downtime alerts
- High error rate notifications
- Payment failure alerts
- Performance degradation warnings

---

## 11. Testing Strategy

### 11.1 Unit Testing
- Component testing with React Testing Library
- Server action testing with Jest
- Database function testing
- Utility function testing

### 11.2 Integration Testing
- API endpoint testing
- Database integration testing
- Payment provider integration testing
- Email service integration testing

### 11.3 End-to-End Testing
- Complete user journey testing
- Cross-browser compatibility testing
- Mobile device testing
- Performance testing under load

### 11.4 Security Testing
- Penetration testing
- Vulnerability scanning
- Authentication testing
- Authorization testing

---

## 12. Future Considerations

### 12.1 Scalability Enhancements
- Microservices architecture migration
- Event sourcing for audit trails
- Caching layer implementation
- Database sharding strategies

### 12.2 Feature Extensions
- Native mobile applications
- Advanced analytics and ML
- Multi-language support
- Social media integration
- Blockchain-based verification

### 12.3 Performance Optimizations
- GraphQL API implementation
- Advanced caching strategies
- CDN optimization
- Database query optimization

---

*This design specification provides the technical foundation for implementing the Dig-It Digital Ticketing System. All components should be implemented following the patterns and principles outlined in this document.*

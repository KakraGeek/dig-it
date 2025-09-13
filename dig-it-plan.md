# /plan — Dig-It Implementation Plan

```
/plan Implementation plan for “Dig-It” (v1 MVP).

Architecture:
- Frontend: Next.js (App Router), TypeScript, Tailwind, ShadCN; SSR for SEO on event pages; RSC where helpful; client-side for checkout + QR scanner.
- Backend: FastAPI (Python) with modular routers: /events, /tickets, /checkout, /attendees, /checkins, /reports, /webhooks.
- DB: PostgreSQL (schema below) + migrations.
- Auth: Clerk (preferred) with RBAC (admin/organizer, staff, attendee). Fallback path: JWT if Clerk not available.
- Payments: Paystack (primary), Flutterwave (secondary), Stripe (optional). Webhooks: payment_succeeded, payment_refunded, charge_failed.
- Storage: Supabase bucket for assets (covers, logo); signed URLs.
- Hosting: Vercel (FE), Railway/Render (BE). Custom domains: event vanity URLs optional (later).
- Observability: basic logs + error reporting, health checks, uptime pings.

Key modules & flows:
1) Event lifecycle
  - Create/Update event (organizer console).
  - Publish (public page: /e/{slug}).
  - Embeddable registration widget.
2) Ticketing
  - Ticket type config (name, price, currency, window, cap, group rules).
  - Inventory reservation (short-lived) during checkout.
3) Checkout
  - Cart → pay via Paystack.
  - On success: issue Ticket + QR, send email (SendGrid/Mail).
4) Check-in
  - Staff web app: scan QR (Web APIs getUserMedia).
  - Validate ticket (not expired/refunded/used); mark check-in with timestamp, device id, staff id.
  - Offline tolerance (local queue) w/ “retry when online” (basic v1).
5) Analytics & exports
  - KPIs: tickets sold, revenue, AOV, conversion, check-in rate.
  - CSV/PDF via backend job.
6) Marketing
  - Social share metadata; Mailchimp/SendGrid list add on purchase; referral links.

Security & compliance:
- HTTPS; HSTS; CSRF on forms; input validation; rate limiting on sensitive routes; secrets via env.
- Payment PCI handled by providers; do not store PANs.
- PII minimization and RBAC checks on every admin/staff route.

DB Schema (initial):
- users(id, role, clerk_id/email, name, phone)
- organizers(id, user_id, org_name, logo_url, brand_color)
- events(id, organizer_id, slug, title, desc, start_at, end_at, location, cover_url, is_private, tags[])
- ticket_types(id, event_id, name, price, currency, sale_start, sale_end, qty_cap, group_min, group_price)
- orders(id, event_id, buyer_user_id, status[pending|paid|refunded|failed], total, currency, created_at)
- order_items(id, order_id, ticket_type_id, qty, unit_price)
- tickets(id, order_id, ticket_type_id, attendee_name, attendee_email, qr_code, status[issued|checked_in|refunded], checked_in_at)
- checkins(id, ticket_id, staff_user_id, device_id, created_at)
- webhooks(id, provider, event_type, payload_json, processed_at)
- referrals(id, event_id, code, influencer, clicks, conversions)

API (representative):
- POST /events, PATCH /events/:id, GET /events/:slug
- POST /tickets/types, GET /events/:id/tickets
- POST /checkout/session, POST /webhooks/paystack
- POST /checkins/scan, POST /checkins/manual
- GET /reports/sales?event=:id, GET /reports/checkins?event=:id

Deliverables:
- plan.md with diagrams (context + sequence) and endpoint tables.
- .env.sample with keys (CLERK, PAYSTACK, SUPABASE, DB_URL, SENDGRID).
- Scripts: `dev`, `build`, `lint`, `migrate`, `seed`.
- Deployment notes: Vercel + Railway/Render steps and health checks.

Constraints (from spec/constitution):
- Keep MVP small; no native apps; no venue maps; WhatsApp ticket delivery later.
- Tests first for critical flows (checkout, QR scan, webhook).
- Ghana gateways prioritized (Paystack/Flutterwave).
```

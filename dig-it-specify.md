# /specify — Dig-It (Digital Ticketing Platform)

```
/specify Build “Dig-It” — a digital ticketing platform for Ghanaian & African events.

Context (from PRD):
- Target users: event organizers, attendees, marketers, check-in staff.
- MVP scope, v1 only. Date: 2025-07-16.
- Goals: online ticket sales; simple registration; QR check-in; real-time analytics; organizer branding; scalable across small → large events.

Core features (v1):
A) Event creation & registration:
  - Public/private events (title, description, time, location, cover, tags, organizer profile).
  - Registration via direct link + embeddable widget.
B) Ticket customization:
  - Types: General/VIP/Early-Bird/Free with pricing tiers, availability windows, quantity caps, group pricing.
  - Per-event branding (logo, colors) on tickets.
C) Online ticket sales:
  - Payments via Paystack, Flutterwave, Stripe; cart + checkout; confirmation email w/ ticket attachment.
D) Secure payments:
  - Real-time confirmation, refunds/cancellations, TLS everywhere.
E) Attendee management:
  - Lists by ticket type/status; CSV export; custom fields (dietary/preferences).
F) Event check-in:
  - Per-ticket QR code; mobile-friendly check-in UI; check-in logs + timestamps; manual override/offline mode (basic v1).
G) Reporting & analytics:
  - Dashboard: sales, revenue, check-in rate; CSV/PDF export; breakdown by event/ticket/time.
H) Marketing:
  - Mailchimp/SendGrid, social share (FB/Twitter/WhatsApp), referral links.
I) Mobile-first UX (PWA optional for later).

Tech preferences (from PRD):
- Frontend: React/Next.js + Tailwind CSS.
- Backend: Python FastAPI.
- DB: PostgreSQL.
- Auth: Clerk or JWT-based auth.
- Hosting: Vercel (frontend), Railway/Render (backend).
- Storage: Supabase/AWS S3.
- QR: Python qrcode or JS lib.
- Export: Pandas/ReportLab/WeasyPrint.

Security & compliance (v1):
- Role-based auth (admin/organizer, attendee, check-in staff).
- PII handling; PCI-DSS via payment providers; MIME/size validation on uploads; HTTPS everywhere.

Success metrics (targets):
- ≥95% event creation success, ≥99.9% uptime during sales windows, ≤45s checkout, ≥98% successful check-ins, ≥60% mobile usage.

Out of scope (v1):
- Native mobile apps, affiliate tracking, venue layout mapping.

Future (note only, not in v1):
- Native check-in app, WhatsApp ticket delivery, NFT tickets, loyalty program, onsite kiosk.

Name the project “Dig-It” and create `specs/001-dig-it/spec.md` with the above as user stories + acceptance criteria organized by feature. Keep MVP boundaries explicit. Reference Ghana-specific gateways (Paystack/Flutterwave) as first-class.
```

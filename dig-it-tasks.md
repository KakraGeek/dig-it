# /tasks — Dig-It MVP Backlog

```
/tasks Create MVP task list for “Dig-It”, grouped by slices; mark parallelizable items with [P]; include acceptance criteria bullets for each group.

SLICE 0 — Project bootstrapping
- [P] Init repo, Turborepo or FE/BE workspaces; add .editorconfig, Prettier, ESLint, Commitlint.
- [P] Next.js + TS + Tailwind + ShadCN scaffold; base layout, theme tokens, SEO (OG tags).
- [P] FastAPI scaffold; routers skeleton; health endpoint; uvicorn config.
- [P] Postgres + migrations; .env.sample; local docker-compose for DB.
- Accept: `npm run dev` starts FE; `uvicorn app:app` starts BE; healthcheck passes; lint/format hooks enabled.

SLICE 1 — Auth & RBAC
- Integrate Clerk (FE/BE) with roles: organizer, staff, attendee.
- Protect admin routes; add “Organizer Console” shell.
- Accept: unauthorized users cannot access /console; role-gated UI verified.

SLICE 2 — Events (CRUD) & public pages
- Organizer can create/update event with branding (logo, color, cover, tags).
- Public event page `/e/{slug}` SSR; embeddable registration widget.
- Accept: create + publish + view public; embed snippet renders minimal registration.

SLICE 3 — Ticket types & inventory
- Define ticket types (price, currency, windows, caps, group rules); server validations.
- Accept: cannot oversell beyond caps; sale windows enforced.

SLICE 4 — Checkout (Paystack first)
- Cart → checkout session → Paystack modal → return URL handling.
- Webhook: `payment_succeeded`, update order/tickets.
- Accept: successful payment issues tickets; failed payment leaves order pending; idempotent webhooks.

SLICE 5 — Ticket issuance & email
- Generate QR per ticket; email delivery with attached PDF and web link.
- Accept: email contains ticket link; QR decodes to secure token.

SLICE 6 — Check-in app
- Staff sign-in; camera QR scan (getUserMedia); manual entry fallback; offline queue (basic).
- Accept: scanned valid ticket transitions to “checked_in” with timestamp; invalid states rejected gracefully.

SLICE 7 — Analytics & reports
- Organizer dashboard: sales/revenue/check-in KPIs; CSV/PDF export.
- Accept: KPI cards accurate for sample data; CSV downloads; PDF renders.

SLICE 8 — Marketing
- Social share (FB/Twitter/WhatsApp) meta; Mailchimp/SendGrid opt-in on checkout; referral links per event.
- Accept: share cards render; opt-in stored; referrals count clicks/conversions.

SLICE 9 — Security, quality, deploy
- [P] HTTPS, headers, CSRF, rate limits on sensitive endpoints.
- [P] Critical tests (checkout, webhook, QR).
- [P] Deploy FE → Vercel; BE → Railway/Render; environment secrets configured; uptime probe.
- Accept: green tests; staging URLs public; basic load sanity.

NICE-TO-HAVE (post-MVP)
- Refunds UI; Flutterwave/Stripe adapters; advanced analytics; role “promoter” with referral dashboard; PWA hardening.
```

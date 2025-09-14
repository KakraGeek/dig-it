# Environment Variables Reference

This file contains all required environment variables for the Dig-It Ticketing System.

## Required Environment Variables

Create a `.env.local` file in the root directory with the following variables:

```env
# ===========================================
# SUPABASE CONFIGURATION
# ===========================================
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# ===========================================
# PAYMENT PROVIDERS
# ===========================================

# Paystack (Primary - Ghana/Africa)
PAYSTACK_SECRET_KEY=sk_test_your_paystack_secret_key
PAYSTACK_PUBLIC_KEY=pk_test_your_paystack_public_key
PAYSTACK_WEBHOOK_SECRET=your_paystack_webhook_secret
PAYSTACK_BASE_URL=https://api.paystack.co

# Flutterwave (Secondary - Multi-currency)
FLUTTERWAVE_SECRET_KEY=FLWSECK_TEST_your_flutterwave_secret_key
FLUTTERWAVE_PUBLIC_KEY=FLWPUBK_TEST_your_flutterwave_public_key
FLUTTERWAVE_WEBHOOK_SECRET=your_flutterwave_webhook_secret
FLUTTERWAVE_BASE_URL=https://api.flutterwave.com/v3

# Stripe (Fallback - International)
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_PUBLIC_KEY=pk_test_your_stripe_public_key
STRIPE_WEBHOOK_SECRET=whsec_your_stripe_webhook_secret

# ===========================================
# SECURITY & ENCRYPTION
# ===========================================
QR_CODE_SECRET=your_secure_qr_code_secret_key_minimum_32_chars

# ===========================================
# SITE CONFIGURATION
# ===========================================
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NODE_ENV=development

# ===========================================
# EMAIL SERVICE (Optional)
# ===========================================
EMAIL_SERVICE_API_KEY=your_email_service_api_key
EMAIL_FROM_ADDRESS=noreply@yourdomain.com

# ===========================================
# MONITORING (Optional)
# ===========================================
SENTRY_DSN=your_sentry_dsn_for_error_monitoring
ANALYTICS_ID=your_analytics_id
```

## Environment Variable Descriptions

### Supabase Configuration
- `NEXT_PUBLIC_SUPABASE_URL`: Your Supabase project URL (found in Project Settings → API)
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Your Supabase anon/public key (found in Project Settings → API)
- `SUPABASE_SERVICE_ROLE_KEY`: Your Supabase service role key (found in Project Settings → API) - **Keep this secret!**

### Payment Providers

#### Paystack (Primary for Ghana/Africa)
- `PAYSTACK_SECRET_KEY`: Your Paystack secret key (starts with `sk_test_` for test, `sk_live_` for live)
- `PAYSTACK_PUBLIC_KEY`: Your Paystack public key (starts with `pk_test_` for test, `pk_live_` for live)
- `PAYSTACK_WEBHOOK_SECRET`: Webhook secret from Paystack dashboard
- `PAYSTACK_BASE_URL`: Paystack API base URL (usually `https://api.paystack.co`)

#### Flutterwave (Secondary for Multi-currency)
- `FLUTTERWAVE_SECRET_KEY`: Your Flutterwave secret key (starts with `FLWSECK_TEST_` for test, `FLWSECK_` for live)
- `FLUTTERWAVE_PUBLIC_KEY`: Your Flutterwave public key (starts with `FLWPUBK_TEST_` for test, `FLWPUBK_` for live)
- `FLUTTERWAVE_WEBHOOK_SECRET`: Webhook secret from Flutterwave dashboard
- `FLUTTERWAVE_BASE_URL`: Flutterwave API base URL (usually `https://api.flutterwave.com/v3`)

#### Stripe (Fallback for International)
- `STRIPE_SECRET_KEY`: Your Stripe secret key (starts with `sk_test_` for test, `sk_live_` for live)
- `STRIPE_PUBLIC_KEY`: Your Stripe public key (starts with `pk_test_` for test, `pk_live_` for live)
- `STRIPE_WEBHOOK_SECRET`: Webhook signing secret from Stripe dashboard (starts with `whsec_`)

### Security & Encryption
- `QR_CODE_SECRET`: A secure random string (minimum 32 characters) used to sign QR codes. Generate with: `openssl rand -hex 32`

### Site Configuration
- `NEXT_PUBLIC_SITE_URL`: Your site URL (use `http://localhost:3000` for development, `https://yourdomain.com` for production)
- `NODE_ENV`: Environment mode (`development`, `production`)

### Optional Services
- `EMAIL_SERVICE_API_KEY`: API key for email service (Resend, SendGrid, etc.)
- `EMAIL_FROM_ADDRESS`: Default from address for emails
- `SENTRY_DSN`: Sentry DSN for error monitoring
- `ANALYTICS_ID`: Google Analytics or similar tracking ID

## Getting API Keys

### Supabase
1. Go to [supabase.com](https://supabase.com)
2. Create a new project
3. Go to Project Settings → API
4. Copy the Project URL and API keys

### Paystack
1. Go to [paystack.com](https://paystack.com)
2. Sign up for an account
3. Go to Settings → API Keys & Webhooks
4. Copy your test/live keys
5. Set up webhooks pointing to your domain

### Flutterwave
1. Go to [flutterwave.com](https://flutterwave.com)
2. Sign up for an account
3. Go to Settings → API Keys
4. Copy your test/live keys
5. Set up webhooks pointing to your domain

### Stripe
1. Go to [stripe.com](https://stripe.com)
2. Sign up for an account
3. Go to Developers → API Keys
4. Copy your test/live keys
5. Set up webhooks pointing to your domain

## Security Best Practices

1. **Never commit `.env.local` to version control**
2. **Use different keys for development and production**
3. **Rotate secrets regularly**
4. **Use environment-specific configurations**
5. **Monitor webhook endpoints for suspicious activity**
6. **Keep service role keys secure and never expose them to the client**

## Production Checklist

Before deploying to production:

- [ ] Update all API keys to live/production versions
- [ ] Set `NODE_ENV=production`
- [ ] Update `NEXT_PUBLIC_SITE_URL` to your production domain
- [ ] Configure webhook URLs in payment provider dashboards
- [ ] Set up monitoring and error tracking
- [ ] Configure email service for production
- [ ] Test all payment flows in production environment
- [ ] Set up database backups
- [ ] Configure SSL certificates
- [ ] Set up CDN for static assets
- [ ] Configure rate limiting
- [ ] Set up logging and monitoring

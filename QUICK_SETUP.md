# Quick Setup Guide for Testing

## Step 1: Create .env.local file

Create a file named `.env.local` in your project root with these contents:

```env
# Supabase Configuration (Replace with your actual values)
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here

# Payment Providers (Optional for testing)
PAYSTACK_SECRET_KEY=sk_test_your_paystack_secret_key
PAYSTACK_PUBLIC_KEY=pk_test_your_paystack_public_key
PAYSTACK_WEBHOOK_SECRET=your_paystack_webhook_secret

FLUTTERWAVE_SECRET_KEY=FLWSECK_TEST_your_flutterwave_secret_key
FLUTTERWAVE_PUBLIC_KEY=FLWPUBK_TEST_your_flutterwave_public_key
FLUTTERWAVE_WEBHOOK_SECRET=your_flutterwave_webhook_secret

STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_PUBLIC_KEY=pk_test_your_stripe_public_key
STRIPE_WEBHOOK_SECRET=whsec_your_stripe_webhook_secret

# Security
QR_CODE_SECRET=your-secure-random-string-minimum-32-characters-long

# Site Configuration
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NODE_ENV=development
```

## Step 2: Set up Supabase (Required)

1. Go to https://supabase.com
2. Create a new project
3. Go to Project Settings → API
4. Copy the Project URL and API keys
5. Replace the placeholder values in .env.local

## Step 3: Run Database Migrations

```bash
# If you have Supabase CLI installed
supabase db push

# Or manually run the SQL files in supabase/migrations/
```

## Step 4: Start Development Server

```bash
npm run dev
```

## Step 5: Test the App

Open http://localhost:3000 in your browser

## For Quick Testing Without Supabase

If you want to test the UI without setting up Supabase first, you can:

1. Create a minimal .env.local with dummy values
2. Start the dev server
3. The app will show connection errors but you can see the UI

## Next Steps

Once you have Supabase set up:
1. Run the seed script: `npm run db:seed`
2. Test the full functionality
3. Set up payment providers for complete testing

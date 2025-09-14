# Payment Integration Setup Guide

## Required Environment Variables

Add these to your `.env.local` file:

```bash
# Paystack Configuration
PAYSTACK_SECRET_KEY=sk_test_your_secret_key_here
PAYSTACK_PUBLIC_KEY=pk_test_your_public_key_here
PAYSTACK_WEBHOOK_SECRET=your_webhook_secret_here

# App Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Paystack Setup Steps

### 1. Create Paystack Account
1. Go to [paystack.com](https://paystack.com)
2. Sign up for a developer account
3. Complete account verification

### 2. Get API Keys
1. Go to Settings → API Keys & Webhooks
2. Copy your **Test Secret Key** (starts with `sk_test_`)
3. Copy your **Test Public Key** (starts with `pk_test_`)

### 3. Configure Webhooks
1. Go to Settings → API Keys & Webhooks
2. Click "Add Webhook"
3. Set URL to: `https://yourdomain.com/api/webhooks/paystack`
4. Select events: `charge.success`, `charge.failed`
5. Copy the webhook secret

### 4. Test Payment Flow
1. Use test card numbers:
   - **Success**: `4084084084084081`
   - **Decline**: `4084084084084085`
   - **Insufficient Funds**: `4084084084084082`

### 5. Mobile Money Setup
For Ghana mobile money payments:
1. Enable mobile money in your Paystack dashboard
2. Configure MTN, Vodafone, and AirtelTigo
3. Test with real mobile money numbers

## Production Setup

### 1. Switch to Live Keys
```bash
# Replace test keys with live keys
PAYSTACK_SECRET_KEY=sk_live_your_live_secret_key
PAYSTACK_PUBLIC_KEY=pk_live_your_live_public_key
```

### 2. Update Webhook URL
- Change webhook URL to production domain
- Test webhook delivery

### 3. Enable Live Payments
- Complete Paystack verification process
- Submit required documents
- Wait for approval

## Payment Methods Supported

### Cards
- Visa, Mastercard, American Express
- Local Ghanaian cards
- International cards

### Mobile Money
- MTN Mobile Money
- Vodafone Cash
- AirtelTigo Money

### Bank Transfer
- Direct bank transfers
- USSD payments
- QR code payments

## Testing Checklist

- [ ] Test successful card payment
- [ ] Test failed card payment
- [ ] Test mobile money payment
- [ ] Test webhook delivery
- [ ] Test ticket generation
- [ ] Test email notifications
- [ ] Test refund process

## Security Notes

- Never expose secret keys in client-side code
- Always verify webhook signatures
- Use HTTPS in production
- Implement rate limiting
- Log all payment attempts
- Monitor for suspicious activity

## Support

- Paystack Documentation: https://paystack.com/docs
- Paystack Support: support@paystack.com
- Ghana Support: +233 302 123 456

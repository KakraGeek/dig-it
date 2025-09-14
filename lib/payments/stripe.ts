// Stripe payment integration
export interface StripeConfig {
  secretKey: string
  publicKey: string
  webhookSecret: string
}

export interface StripePaymentData {
  amount: number
  currency: string
  customer_email: string
  metadata?: Record<string, any>
  success_url: string
  cancel_url: string
}

export interface StripeResponse {
  id: string
  url: string
}

export interface StripeWebhookData {
  id: string
  object: string
  type: string
  data: {
    object: any
  }
}

export class StripeService {
  private config: StripeConfig

  constructor() {
    this.config = {
      secretKey: process.env.STRIPE_SECRET_KEY || '',
      publicKey: process.env.STRIPE_PUBLIC_KEY || '',
      webhookSecret: process.env.STRIPE_WEBHOOK_SECRET || ''
    }
  }

  /**
   * Create payment intent
   */
  async createPaymentIntent(paymentData: StripePaymentData): Promise<any> {
    const response = await fetch('https://api.stripe.com/v1/payment_intents', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.config.secretKey}`,
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: new URLSearchParams({
        amount: (paymentData.amount * 100).toString(), // Convert to cents
        currency: paymentData.currency,
        'metadata[email]': paymentData.customer_email,
        ...Object.entries(paymentData.metadata || {}).reduce((acc, [key, value]) => {
          acc[`metadata[${key}]`] = value.toString()
          return acc
        }, {} as Record<string, string>)
      })
    })

    if (!response.ok) {
      throw new Error(`Stripe API error: ${response.statusText}`)
    }

    return await response.json()
  }

  /**
   * Create checkout session
   */
  async createCheckoutSession(paymentData: StripePaymentData): Promise<StripeResponse> {
    const response = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.config.secretKey}`,
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: new URLSearchParams({
        'payment_method_types[]': 'card',
        'line_items[0][price_data][currency]': paymentData.currency,
        'line_items[0][price_data][product_data][name]': 'Event Ticket',
        'line_items[0][price_data][unit_amount]': (paymentData.amount * 100).toString(),
        'line_items[0][quantity]': '1',
        'mode': 'payment',
        'success_url': paymentData.success_url,
        'cancel_url': paymentData.cancel_url,
        'customer_email': paymentData.customer_email,
        ...Object.entries(paymentData.metadata || {}).reduce((acc, [key, value]) => {
          acc[`metadata[${key}]`] = value.toString()
          return acc
        }, {} as Record<string, string>)
      })
    })

    if (!response.ok) {
      throw new Error(`Stripe API error: ${response.statusText}`)
    }

    const data = await response.json()
    return {
      id: data.id,
      url: data.url
    }
  }

  /**
   * Verify webhook signature
   */
  verifyWebhookSignature(payload: string, signature: string): boolean {
    const crypto = require('crypto')
    const elements = signature.split(',')
    const signatureHash = elements.find(el => el.startsWith('v1='))?.split('=')[1]
    const timestamp = elements.find(el => el.startsWith('t='))?.split('=')[1]
    
    if (!signatureHash || !timestamp) {
      return false
    }

    const expectedSignature = crypto
      .createHmac('sha256', this.config.webhookSecret)
      .update(`${timestamp}.${payload}`)
      .digest('hex')
    
    return crypto.timingSafeEqual(
      Buffer.from(signatureHash, 'hex'),
      Buffer.from(expectedSignature, 'hex')
    )
  }

  /**
   * Process webhook event
   */
  async processWebhook(webhookData: StripeWebhookData): Promise<void> {
    const { type, data } = webhookData

    switch (type) {
      case 'payment_intent.succeeded':
        await this.handleSuccessfulPayment(data.object)
        break
      case 'payment_intent.payment_failed':
        await this.handleFailedPayment(data.object)
        break
      case 'checkout.session.completed':
        await this.handleCheckoutCompleted(data.object)
        break
      default:
        console.log(`Unhandled Stripe event: ${type}`)
    }
  }

  private async handleSuccessfulPayment(data: any): Promise<void> {
    console.log('Payment successful:', data.id)
  }

  private async handleFailedPayment(data: any): Promise<void> {
    console.log('Payment failed:', data.id)
  }

  private async handleCheckoutCompleted(data: any): Promise<void> {
    console.log('Checkout completed:', data.id)
  }
}

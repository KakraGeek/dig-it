// Paystack payment integration
export interface PaystackConfig {
  secretKey: string
  publicKey: string
  baseUrl: string
}

export interface PaystackPaymentData {
  email: string
  amount: number
  currency: string
  reference: string
  metadata?: Record<string, any>
  callback_url?: string
  return_url?: string
}

export interface PaystackResponse {
  status: boolean
  message: string
  data: {
    authorization_url: string
    access_code: string
    reference: string
  }
}

export interface PaystackWebhookData {
  event: string
  data: {
    id: number
    domain: string
    status: string
    reference: string
    amount: number
    message: string
    gateway_response: string
    paid_at: string
    created_at: string
    channel: string
    currency: string
    ip_address: string
    metadata: Record<string, any>
    log: any
    fees: number
    fees_split: any
    authorization: any
    customer: any
    plan: any
    split: any
    order_id: any
    paidAt: string
    createdAt: string
    requested_amount: number
    pos_transaction_data: any
    source: any
    fees_breakdown: any
  }
}

export class PaystackService {
  private config: PaystackConfig

  constructor() {
    this.config = {
      secretKey: process.env.PAYSTACK_SECRET_KEY || '',
      publicKey: process.env.PAYSTACK_PUBLIC_KEY || '',
      baseUrl: process.env.PAYSTACK_BASE_URL || 'https://api.paystack.co'
    }
  }

  /**
   * Initialize payment transaction
   */
  async initializePayment(paymentData: PaystackPaymentData): Promise<PaystackResponse> {
    const response = await fetch(`${this.config.baseUrl}/transaction/initialize`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.config.secretKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: paymentData.email,
        amount: paymentData.amount * 100, // Convert to kobo
        currency: paymentData.currency,
        reference: paymentData.reference,
        metadata: paymentData.metadata,
        callback_url: paymentData.callback_url,
        return_url: paymentData.return_url
      })
    })

    if (!response.ok) {
      throw new Error(`Paystack API error: ${response.statusText}`)
    }

    return await response.json()
  }

  /**
   * Verify payment transaction
   */
  async verifyPayment(reference: string): Promise<any> {
    const response = await fetch(`${this.config.baseUrl}/transaction/verify/${reference}`, {
      headers: {
        'Authorization': `Bearer ${this.config.secretKey}`
      }
    })

    if (!response.ok) {
      throw new Error(`Paystack verification error: ${response.statusText}`)
    }

    return await response.json()
  }

  /**
   * Verify webhook signature
   */
  verifyWebhookSignature(payload: string, signature: string): boolean {
    const crypto = require('crypto')
    const hash = crypto
      .createHmac('sha512', process.env.PAYSTACK_WEBHOOK_SECRET || '')
      .update(payload)
      .digest('hex')
    
    return hash === signature
  }

  /**
   * Process webhook event
   */
  async processWebhook(webhookData: PaystackWebhookData): Promise<void> {
    const { event, data } = webhookData

    switch (event) {
      case 'charge.success':
        await this.handleSuccessfulPayment(data)
        break
      case 'charge.failed':
        await this.handleFailedPayment(data)
        break
      default:
        console.log(`Unhandled Paystack event: ${event}`)
    }
  }

  private async handleSuccessfulPayment(data: any): Promise<void> {
    // This will be implemented in the webhook handler
    console.log('Payment successful:', data.reference)
  }

  private async handleFailedPayment(data: any): Promise<void> {
    // This will be implemented in the webhook handler
    console.log('Payment failed:', data.reference)
  }
}

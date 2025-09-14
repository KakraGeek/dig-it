// Flutterwave payment integration
export interface FlutterwaveConfig {
  secretKey: string
  publicKey: string
  baseUrl: string
}

export interface FlutterwavePaymentData {
  tx_ref: string
  amount: number
  currency: string
  redirect_url: string
  payment_options: string
  customer: {
    email: string
    name: string
    phone_number?: string
  }
  customizations: {
    title: string
    description: string
    logo?: string
  }
  meta?: Record<string, any>
}

export interface FlutterwaveResponse {
  status: string
  message: string
  data: {
    link: string
  }
}

export interface FlutterwaveWebhookData {
  event: string
  data: {
    id: number
    tx_ref: string
    flw_ref: string
    device_fingerprint: string
    amount: number
    currency: string
    charged_amount: number
    app_fee: number
    merchant_fee: number
    processor_response: string
    auth_model: string
    card: any
    created_at: string
    status: string
    payment_type: string
    fraud_status: string
    charge_type: string
    is_successful: boolean
    country: string
    customer: any
    account_id: number
    meta: any
    amount_settled: number
    pb_fee: number
    rave_fee: number
    last_attempted_at: string
    complete_message: string
    requires_validation: boolean
    validated_at: any
    val_id: any
    vbvrespmessage: any
    vbvrespcode: any
    acctvalrespmsg: any
    acctvalrespcode: any
    payment_plan: any
    payment_page: any
    created_at_2: string
    updated_at: string
  }
}

export class FlutterwaveService {
  private config: FlutterwaveConfig

  constructor() {
    this.config = {
      secretKey: process.env.FLUTTERWAVE_SECRET_KEY || '',
      publicKey: process.env.FLUTTERWAVE_PUBLIC_KEY || '',
      baseUrl: process.env.FLUTTERWAVE_BASE_URL || 'https://api.flutterwave.com/v3'
    }
  }

  /**
   * Initialize payment transaction
   */
  async initializePayment(paymentData: FlutterwavePaymentData): Promise<FlutterwaveResponse> {
    const response = await fetch(`${this.config.baseUrl}/payments`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.config.secretKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(paymentData)
    })

    if (!response.ok) {
      throw new Error(`Flutterwave API error: ${response.statusText}`)
    }

    return await response.json()
  }

  /**
   * Verify payment transaction
   */
  async verifyPayment(transactionId: string): Promise<any> {
    const response = await fetch(`${this.config.baseUrl}/transactions/${transactionId}/verify`, {
      headers: {
        'Authorization': `Bearer ${this.config.secretKey}`
      }
    })

    if (!response.ok) {
      throw new Error(`Flutterwave verification error: ${response.statusText}`)
    }

    return await response.json()
  }

  /**
   * Verify webhook signature
   */
  verifyWebhookSignature(payload: string, signature: string): boolean {
    const crypto = require('crypto')
    const hash = crypto
      .createHmac('sha256', process.env.FLUTTERWAVE_WEBHOOK_SECRET || '')
      .update(payload)
      .digest('hex')
    
    return hash === signature
  }

  /**
   * Process webhook event
   */
  async processWebhook(webhookData: FlutterwaveWebhookData): Promise<void> {
    const { event, data } = webhookData

    switch (event) {
      case 'charge.completed':
        await this.handleSuccessfulPayment(data)
        break
      case 'charge.failed':
        await this.handleFailedPayment(data)
        break
      default:
        console.log(`Unhandled Flutterwave event: ${event}`)
    }
  }

  private async handleSuccessfulPayment(data: any): Promise<void> {
    console.log('Payment successful:', data.tx_ref)
  }

  private async handleFailedPayment(data: any): Promise<void> {
    console.log('Payment failed:', data.tx_ref)
  }
}

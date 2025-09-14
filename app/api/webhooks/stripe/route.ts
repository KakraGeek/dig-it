import { NextRequest, NextResponse } from 'next/server'
import { StripeService } from '@/lib/payments/stripe'
import { confirmPayment } from '@/app/actions/orders'

export async function POST(request: NextRequest) {
  try {
    const body = await request.text()
    const signature = request.headers.get('stripe-signature')

    if (!signature) {
      return NextResponse.json({ error: 'Missing signature' }, { status: 400 })
    }

    const stripeService = new StripeService()
    
    // Verify webhook signature
    const isValid = stripeService.verifyWebhookSignature(body, signature)
    if (!isValid) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
    }

    const webhookData = JSON.parse(body)
    
    // Process webhook
    await stripeService.processWebhook(webhookData)

    // Handle successful payment
    if (webhookData.type === 'payment_intent.succeeded' || webhookData.type === 'checkout.session.completed') {
      const { data } = webhookData
      
      // Get order by payment reference
      const { createClient } = await import('@/lib/supabase/server')
      const supabase = createClient()
      
      const { data: order } = await supabase
        .from('orders')
        .select('*')
        .eq('payment_reference', data.object.id)
        .single()

      if (order) {
        // Confirm payment and generate tickets
        await confirmPayment(order.id, data.object)
      }
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error('Stripe webhook error:', error)
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 })
  }
}

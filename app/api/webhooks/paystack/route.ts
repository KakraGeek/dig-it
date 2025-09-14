import { NextRequest, NextResponse } from 'next/server'
import { PaystackService } from '@/lib/payments/paystack'
import { confirmPayment } from '@/app/actions/orders'

export async function POST(request: NextRequest) {
  try {
    const body = await request.text()
    const signature = request.headers.get('x-paystack-signature')

    if (!signature) {
      return NextResponse.json({ error: 'Missing signature' }, { status: 400 })
    }

    const paystackService = new PaystackService()
    
    // Verify webhook signature
    const isValid = paystackService.verifyWebhookSignature(body, signature)
    if (!isValid) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
    }

    const webhookData = JSON.parse(body)
    
    // Process webhook
    await paystackService.processWebhook(webhookData)

    // Handle successful payment
    if (webhookData.event === 'charge.success') {
      const { data } = webhookData
      
      // Get order by payment reference
      const { createClient } = await import('@/lib/supabase/server')
      const supabase = createClient()
      
      const { data: order } = await supabase
        .from('orders')
        .select('*')
        .eq('payment_reference', data.reference)
        .single()

      if (order) {
        // Confirm payment and generate tickets
        await confirmPayment(order.id, data)
      }
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error('Paystack webhook error:', error)
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 })
  }
}

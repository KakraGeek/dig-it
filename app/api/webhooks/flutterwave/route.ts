import { NextRequest, NextResponse } from 'next/server'
import { FlutterwaveService } from '@/lib/payments/flutterwave'
import { confirmPayment } from '@/app/actions/orders'

export async function POST(request: NextRequest) {
  try {
    const body = await request.text()
    const signature = request.headers.get('verif-hash')

    if (!signature) {
      return NextResponse.json({ error: 'Missing signature' }, { status: 400 })
    }

    const flutterwaveService = new FlutterwaveService()
    
    // Verify webhook signature
    const isValid = flutterwaveService.verifyWebhookSignature(body, signature)
    if (!isValid) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
    }

    const webhookData = JSON.parse(body)
    
    // Process webhook
    await flutterwaveService.processWebhook(webhookData)

    // Handle successful payment
    if (webhookData.event === 'charge.completed') {
      const { data } = webhookData
      
      // Get order by payment reference
      const { createClient } = await import('@/lib/supabase/server')
      const supabase = createClient()
      
      const { data: order } = await supabase
        .from('orders')
        .select('*')
        .eq('payment_reference', data.tx_ref)
        .single()

      if (order) {
        // Confirm payment and generate tickets
        await confirmPayment(order.id, data)
      }
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error('Flutterwave webhook error:', error)
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 })
  }
}

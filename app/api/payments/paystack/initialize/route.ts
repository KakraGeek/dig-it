import { NextRequest, NextResponse } from 'next/server'
import { PaystackService } from '@/lib/payments/paystack'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const { orderId, email, amount, callbackUrl } = await request.json()

    if (!orderId || !email || !amount) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const supabase = createClient()
    
    // Get order details
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .select(`
        *,
        events (
          id,
          title
        )
      `)
      .eq('id', orderId)
      .single()

    if (orderError || !order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    }

    // Initialize Paystack payment
    const paystackService = new PaystackService()
    const paymentData = {
      email,
      amount,
      currency: 'GHS',
      reference: orderId,
      callback_url: callbackUrl,
      metadata: {
        order_id: orderId,
        event_id: order.events.id,
        event_title: order.events.title
      }
    }

    const result = await paystackService.initializePayment(paymentData)

    if (result.status) {
      // Update order with payment reference
      await supabase
        .from('orders')
        .update({ 
          payment_reference: result.data.reference,
          payment_data: result.data
        })
        .eq('id', orderId)

      return NextResponse.json({
        success: true,
        paymentUrl: result.data.authorization_url,
        reference: result.data.reference
      })
    } else {
      return NextResponse.json({ 
        success: false, 
        error: result.message || 'Payment initialization failed' 
      }, { status: 400 })
    }
  } catch (error: any) {
    console.error('Payment initialization error:', error)
    return NextResponse.json({ 
      success: false, 
      error: error.message || 'Payment initialization failed' 
    }, { status: 500 })
  }
}

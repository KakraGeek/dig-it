import { NextRequest, NextResponse } from 'next/server'
import { PaystackService } from '@/lib/payments/paystack'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const { reference } = await request.json()

    if (!reference) {
      return NextResponse.json({ error: 'Missing payment reference' }, { status: 400 })
    }

    // Verify payment with Paystack
    const paystackService = new PaystackService()
    const verificationResult = await paystackService.verifyPayment(reference)

    if (verificationResult.status && verificationResult.data.status === 'success') {
      const supabase = createClient()
      
      // Update order status
      const { error: updateError } = await supabase
        .from('orders')
        .update({
          status: 'paid',
          payment_status: 'successful',
          payment_data: verificationResult.data
        })
        .eq('payment_reference', reference)

      if (updateError) {
        console.error('Error updating order:', updateError)
        return NextResponse.json({ 
          success: false, 
          error: 'Failed to update order status' 
        }, { status: 500 })
      }

      // Generate tickets
      const { data: order } = await supabase
        .from('orders')
        .select('id')
        .eq('payment_reference', reference)
        .single()

      if (order) {
        // Generate tickets for the order
        await generateTicketsForOrder(order.id)
      }

      return NextResponse.json({ 
        success: true, 
        message: 'Payment verified successfully' 
      })
    } else {
      return NextResponse.json({ 
        success: false, 
        error: verificationResult.message || 'Payment verification failed' 
      }, { status: 400 })
    }
  } catch (error: any) {
    console.error('Payment verification error:', error)
    return NextResponse.json({ 
      success: false, 
      error: error.message || 'Payment verification failed' 
    }, { status: 500 })
  }
}

async function generateTicketsForOrder(orderId: string): Promise<void> {
  const supabase = createClient()
  
  try {
    // Get order details
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .select(`
        *,
        events (
          *,
          ticket_types (
            id,
            name,
            price,
            description
          )
        )
      `)
      .eq('id', orderId)
      .single()

    if (orderError || !order) {
      throw new Error('Order not found')
    }

    const ticketDetails = order.ticket_details as Record<string, number>

    // Generate tickets for each ticket type
    for (const [ticketTypeId, quantity] of Object.entries(ticketDetails)) {
      if (quantity <= 0) continue

      const ticketType = order.events.ticket_types.find((tt: any) => tt.id === ticketTypeId)
      if (!ticketType) continue

      // Generate individual tickets
      for (let i = 0; i < quantity; i++) {
        const ticketId = crypto.randomUUID()
        const ticketNumber = `TKT-${Date.now()}-${Math.random().toString(36).substr(2, 8).toUpperCase()}`
        const qrCode = `QR-${ticketId}`
        
        const qrPayload = {
          ticket_id: ticketId,
          ticket_number: ticketNumber,
          event_id: order.event_id,
          attendee_id: order.attendee_id,
          ticket_type_id: ticketTypeId,
          order_id: orderId,
          created_at: new Date().toISOString()
        }

        // Create ticket record
        await supabase
          .from('tickets')
          .insert({
            id: ticketId,
            order_id: orderId,
            ticket_type_id: ticketTypeId,
            attendee_id: order.attendee_id,
            ticket_number: ticketNumber,
            qr_code: qrCode,
            qr_payload: qrPayload,
            status: 'active',
            custom_data: {
              attendee_name: order.customer_name,
              attendee_email: order.customer_email,
              attendee_phone: order.customer_phone
            }
          })
      }
    }
  } catch (error) {
    console.error('Error generating tickets:', error)
    throw error
  }
}

import { NextRequest, NextResponse } from 'next/server'
import { EmailService } from '@/lib/email'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { type } = body

    switch (type) {
      case 'ticket-confirmation':
        const confirmationResult = await EmailService.sendTicketConfirmation(body)
        return NextResponse.json(confirmationResult)

      case 'event-reminder':
        const reminderResult = await EmailService.sendEventReminder(body)
        return NextResponse.json(reminderResult)

      case 'refund-confirmation':
        const { to, customerName, eventTitle, refundAmount, currency, reason } = body
        const refundResult = await EmailService.sendRefundConfirmation(
          to,
          customerName,
          eventTitle,
          refundAmount,
          currency,
          reason
        )
        return NextResponse.json(refundResult)

      default:
        return NextResponse.json(
          { success: false, error: 'Invalid email type' },
          { status: 400 }
        )
    }
  } catch (error) {
    console.error('Email sending failed:', error)
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Email sending failed' },
      { status: 500 }
    )
  }
}

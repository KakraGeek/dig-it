import { NextRequest, NextResponse } from 'next/server'
import { TicketManagementService } from '@/lib/ticket-management'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    const result = await TicketManagementService.cancelTicket(body)
    
    if (result.success) {
      return NextResponse.json({
        success: true,
        cancellationId: result.cancellationId,
        refundAmount: result.refundAmount
      })
    } else {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 400 }
      )
    }
  } catch (error) {
    console.error('Ticket cancellation failed:', error)
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Ticket cancellation failed' },
      { status: 500 }
    )
  }
}

import { NextRequest, NextResponse } from 'next/server'
import { TicketManagementService } from '@/lib/ticket-management'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    const result = await TicketManagementService.transferTicket(body)
    
    if (result.success) {
      return NextResponse.json({
        success: true,
        transferId: result.transferId,
        newTicketNumber: result.newTicketNumber
      })
    } else {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 400 }
      )
    }
  } catch (error) {
    console.error('Ticket transfer failed:', error)
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Ticket transfer failed' },
      { status: 500 }
    )
  }
}
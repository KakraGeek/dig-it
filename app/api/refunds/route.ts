import { NextRequest, NextResponse } from 'next/server'
import { RefundService } from '@/lib/refunds'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { action } = body

    if (action === 'process') {
      // Process a refund
      const result = await RefundService.processRefund(body)
      
      if (result.success) {
        return NextResponse.json({
          success: true,
          refundId: result.refundId,
          refundReference: result.refundReference,
          refundAmount: result.refundAmount
        })
      } else {
        return NextResponse.json(
          { success: false, error: result.error },
          { status: 400 }
        )
      }
    } else if (action === 'request') {
      // Create a refund request
      const result = await RefundService.createRefundRequest(body)
      
      if (result.success) {
        return NextResponse.json({
          success: true,
          requestId: result.requestId
        })
      } else {
        return NextResponse.json(
          { success: false, error: result.error },
          { status: 400 }
        )
      }
    } else {
      return NextResponse.json(
        { success: false, error: 'Invalid action. Use "process" or "request"' },
        { status: 400 }
      )
    }
  } catch (error) {
    console.error('Refund operation failed:', error)
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Refund operation failed' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const orderId = searchParams.get('orderId')
    const type = searchParams.get('type') // 'requests' or 'refunds'

    if (type === 'requests') {
      const requests = await RefundService.getRefundRequests(orderId || undefined)
      return NextResponse.json({
        success: true,
        requests
      })
    } else if (type === 'refunds') {
      const refunds = await RefundService.getRefunds(orderId || undefined)
      return NextResponse.json({
        success: true,
        refunds
      })
    } else {
      return NextResponse.json(
        { success: false, error: 'Invalid type parameter. Use "requests" or "refunds"' },
        { status: 400 }
      )
    }
  } catch (error) {
    console.error('Failed to fetch refund data:', error)
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Failed to fetch refund data' },
      { status: 500 }
    )
  }
}

import { NextRequest, NextResponse } from 'next/server'
import { PDFService } from '@/lib/pdf'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type') // 'ticket' or 'order'

    if (type === 'ticket') {
      // Generate individual ticket PDF
      const pdfUrl = await PDFService.generateAndUploadTicketPDF(params.id)
      
      return NextResponse.json({
        success: true,
        pdfUrl
      })
    } else if (type === 'order') {
      // Generate complete order PDF
      const pdfUrl = await PDFService.generateAndUploadOrderPDF(params.id)
      
      return NextResponse.json({
        success: true,
        pdfUrl
      })
    } else {
      return NextResponse.json(
        { success: false, error: 'Invalid type parameter. Use "ticket" or "order"' },
        { status: 400 }
      )
    }
  } catch (error) {
    console.error('PDF generation failed:', error)
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'PDF generation failed' },
      { status: 500 }
    )
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const { type, ticketIds } = body

    if (type === 'bulk-tickets') {
      // Generate PDFs for multiple tickets
      if (!ticketIds || !Array.isArray(ticketIds)) {
        return NextResponse.json(
          { success: false, error: 'ticketIds array is required' },
          { status: 400 }
        )
      }

      const pdfUrls = []
      for (const ticketId of ticketIds) {
        try {
          const pdfUrl = await PDFService.generateAndUploadTicketPDF(ticketId)
          pdfUrls.push({ ticketId, pdfUrl })
        } catch (error) {
          console.error(`Failed to generate PDF for ticket ${ticketId}:`, error)
          pdfUrls.push({ ticketId, error: error instanceof Error ? error.message : 'Failed' })
        }
      }

      return NextResponse.json({
        success: true,
        pdfUrls
      })
    } else {
      return NextResponse.json(
        { success: false, error: 'Invalid type parameter' },
        { status: 400 }
      )
    }
  } catch (error) {
    console.error('Bulk PDF generation failed:', error)
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Bulk PDF generation failed' },
      { status: 500 }
    )
  }
}

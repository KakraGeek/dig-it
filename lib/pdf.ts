import { createClient } from '@/lib/supabase/server'

export interface TicketPDFData {
  ticketId: string
  ticketNumber: string
  eventTitle: string
  eventDate: string
  eventVenue: string
  attendeeName: string
  attendeeEmail: string
  ticketType: string
  price: number
  currency: string
  qrCode: string
  organizerName: string
  eventLogo?: string
  primaryColor?: string
  secondaryColor?: string
}

/**
 * Generate PDF content for ticket
 */
export async function generateTicketPDF(ticketData: TicketPDFData): Promise<string> {
  const html = generateTicketHTML(ticketData)
  
  // For now, return HTML content
  // In production, you would use a PDF generation library like Puppeteer or jsPDF
  return html
}

/**
 * Generate HTML template for ticket
 */
function generateTicketHTML(data: TicketPDFData): string {
  const primaryColor = data.primaryColor || '#000000'
  const secondaryColor = data.secondaryColor || '#ffffff'
  
  return `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8">
        <title>Ticket - ${data.eventTitle}</title>
        <style>
            body {
                font-family: 'Arial', sans-serif;
                margin: 0;
                padding: 20px;
                background-color: ${secondaryColor};
                color: ${primaryColor};
            }
            .ticket {
                max-width: 400px;
                margin: 0 auto;
                border: 2px solid ${primaryColor};
                border-radius: 10px;
                overflow: hidden;
                background: white;
            }
            .header {
                background-color: ${primaryColor};
                color: ${secondaryColor};
                padding: 20px;
                text-align: center;
            }
            .event-logo {
                width: 80px;
                height: 80px;
                margin: 0 auto 10px;
                border-radius: 50%;
                background-color: ${secondaryColor};
                display: flex;
                align-items: center;
                justify-content: center;
            }
            .event-title {
                font-size: 24px;
                font-weight: bold;
                margin: 10px 0;
            }
            .event-details {
                padding: 20px;
            }
            .detail-row {
                display: flex;
                justify-content: space-between;
                margin: 10px 0;
                padding: 5px 0;
                border-bottom: 1px solid #eee;
            }
            .detail-label {
                font-weight: bold;
                color: #666;
            }
            .detail-value {
                color: ${primaryColor};
            }
            .qr-section {
                text-align: center;
                padding: 20px;
                background-color: #f9f9f9;
            }
            .qr-code {
                width: 150px;
                height: 150px;
                margin: 0 auto;
                border: 1px solid #ddd;
                border-radius: 5px;
            }
            .ticket-number {
                font-size: 18px;
                font-weight: bold;
                margin-top: 10px;
                color: ${primaryColor};
            }
            .footer {
                padding: 15px;
                text-align: center;
                font-size: 12px;
                color: #666;
                background-color: #f5f5f5;
            }
        </style>
    </head>
    <body>
        <div class="ticket">
            <div class="header">
                ${data.eventLogo ? `<div class="event-logo"><img src="${data.eventLogo}" alt="Event Logo" style="width: 60px; height: 60px; object-fit: contain;"></div>` : ''}
                <div class="event-title">${data.eventTitle}</div>
                <div>${data.organizerName}</div>
            </div>
            
            <div class="event-details">
                <div class="detail-row">
                    <span class="detail-label">Date:</span>
                    <span class="detail-value">${data.eventDate}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Venue:</span>
                    <span class="detail-value">${data.eventVenue}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Ticket Type:</span>
                    <span class="detail-value">${data.ticketType}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Price:</span>
                    <span class="detail-value">${data.currency} ${data.price.toFixed(2)}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Attendee:</span>
                    <span class="detail-value">${data.attendeeName}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Email:</span>
                    <span class="detail-value">${data.attendeeEmail}</span>
                </div>
            </div>
            
            <div class="qr-section">
                <div class="qr-code">
                    <img src="${data.qrCode}" alt="QR Code" style="width: 100%; height: 100%; object-fit: contain;">
                </div>
                <div class="ticket-number">Ticket #${data.ticketNumber}</div>
            </div>
            
            <div class="footer">
                <p>Present this ticket at the event entrance</p>
                <p>Generated by Dig-It Ticketing System</p>
            </div>
        </div>
    </body>
    </html>
  `
}

/**
 * Store ticket PDF in Supabase Storage
 */
export async function storeTicketPDF(
  ticketId: string,
  pdfContent: string,
  filename?: string
): Promise<string> {
  const supabase = createClient()
  
  const fileName = filename || `ticket-${ticketId}.html`
  const filePath = `tickets/${ticketId}/${fileName}`
  
  // Convert HTML to buffer
  const buffer = Buffer.from(pdfContent, 'utf-8')
  
  const { data, error } = await supabase.storage
    .from('ticket-pdfs')
    .upload(filePath, buffer, {
      contentType: 'text/html',
      upsert: true
    })
  
  if (error) {
    throw new Error(`Failed to store ticket PDF: ${error.message}`)
  }
  
  // Get public URL
  const { data: urlData } = supabase.storage
    .from('ticket-pdfs')
    .getPublicUrl(filePath)
  
  return urlData.publicUrl
}

/**
 * Generate and store ticket PDF
 */
export async function generateAndStoreTicketPDF(ticketData: TicketPDFData): Promise<string> {
  const pdfContent = await generateTicketPDF(ticketData)
  const pdfUrl = await storeTicketPDF(ticketData.ticketId, pdfContent)
  
  // Update ticket record with PDF URL
  const supabase = createClient()
  const { error } = await supabase
    .from('tickets')
    .update({ 
      custom_data: { 
        ...ticketData.custom_data,
        pdf_url: pdfUrl 
      } 
    })
    .eq('id', ticketData.ticketId)
  
  if (error) {
    console.error('Failed to update ticket with PDF URL:', error)
  }
  
  return pdfUrl
}

/**
 * Get ticket PDF URL
 */
export async function getTicketPDFUrl(ticketId: string): Promise<string | null> {
  const supabase = createClient()
  
  const { data, error } = await supabase
    .from('tickets')
    .select('custom_data')
    .eq('id', ticketId)
    .single()
  
  if (error || !data) {
    return null
  }
  
  return data.custom_data?.pdf_url || null
}

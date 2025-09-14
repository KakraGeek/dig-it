import puppeteer from 'puppeteer'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export interface TicketData {
  id: string
  ticketNumber: string
  qrCode: string
  ticketType: string
  attendeeName: string
  attendeeEmail: string
  eventTitle: string
  eventDate: string
  venueName: string
  venueAddress: string
  price: number
  currency: string
  orderNumber: string
}

export interface OrderTicketData {
  orderId: string
  customerName: string
  customerEmail: string
  eventTitle: string
  eventDate: string
  venueName: string
  venueAddress: string
  tickets: TicketData[]
  totalAmount: number
  currency: string
  orderNumber: string
}

export class PDFService {
  static async generateTicketPDF(ticketData: TicketData): Promise<Buffer> {
    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    })

    try {
      const page = await browser.newPage()
      
      const html = `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8">
            <style>
              body {
                font-family: Arial, sans-serif;
                margin: 0;
                padding: 20px;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                min-height: 100vh;
              }
              .ticket {
                background: white;
                border-radius: 15px;
                padding: 30px;
                max-width: 400px;
                margin: 0 auto;
                box-shadow: 0 10px 30px rgba(0,0,0,0.3);
                position: relative;
                overflow: hidden;
              }
              .ticket::before {
                content: '';
                position: absolute;
                top: 0;
                left: 0;
                right: 0;
                height: 5px;
                background: linear-gradient(90deg, #3b82f6, #10b981, #f59e0b, #ef4444);
              }
              .header {
                text-align: center;
                margin-bottom: 25px;
              }
              .event-title {
                font-size: 24px;
                font-weight: bold;
                color: #1f2937;
                margin-bottom: 10px;
              }
              .event-date {
                font-size: 16px;
                color: #6b7280;
                margin-bottom: 5px;
              }
              .venue {
                font-size: 14px;
                color: #6b7280;
              }
              .ticket-info {
                background: #f8fafc;
                border-radius: 10px;
                padding: 20px;
                margin: 20px 0;
              }
              .ticket-number {
                font-size: 18px;
                font-weight: bold;
                color: #1f2937;
                margin-bottom: 10px;
              }
              .attendee-info {
                margin-bottom: 15px;
              }
              .label {
                font-size: 12px;
                color: #6b7280;
                text-transform: uppercase;
                letter-spacing: 0.5px;
              }
              .value {
                font-size: 16px;
                color: #1f2937;
                font-weight: 500;
              }
              .qr-section {
                text-align: center;
                margin: 25px 0;
                padding: 20px;
                background: #f8fafc;
                border-radius: 10px;
              }
              .qr-code {
                font-family: monospace;
                font-size: 12px;
                background: white;
                padding: 15px;
                border-radius: 8px;
                border: 2px dashed #d1d5db;
                word-break: break-all;
                margin: 10px 0;
              }
              .price {
                text-align: center;
                font-size: 20px;
                font-weight: bold;
                color: #059669;
                margin: 20px 0;
              }
              .footer {
                text-align: center;
                margin-top: 25px;
                padding-top: 20px;
                border-top: 1px solid #e5e7eb;
                font-size: 12px;
                color: #6b7280;
              }
              .order-number {
                font-size: 10px;
                color: #9ca3af;
                margin-top: 10px;
              }
            </style>
          </head>
          <body>
            <div class="ticket">
              <div class="header">
                <div class="event-title">${ticketData.eventTitle}</div>
                <div class="event-date">${ticketData.eventDate}</div>
                <div class="venue">${ticketData.venueName}</div>
              </div>
              
              <div class="ticket-info">
                <div class="ticket-number">Ticket #${ticketData.ticketNumber}</div>
                
                <div class="attendee-info">
                  <div class="label">Attendee</div>
                  <div class="value">${ticketData.attendeeName}</div>
                </div>
                
                <div class="attendee-info">
                  <div class="label">Email</div>
                  <div class="value">${ticketData.attendeeEmail}</div>
                </div>
                
                <div class="attendee-info">
                  <div class="label">Ticket Type</div>
                  <div class="value">${ticketData.ticketType}</div>
                </div>
              </div>
              
              <div class="qr-section">
                <div style="font-size: 14px; font-weight: bold; margin-bottom: 10px;">QR Code</div>
                <div class="qr-code">${ticketData.qrCode}</div>
                <div style="font-size: 11px; color: #6b7280; margin-top: 5px;">
                  Present this QR code at the event entrance
                </div>
              </div>
              
              <div class="price">
                ${ticketData.currency} ${ticketData.price}
              </div>
              
              <div class="footer">
                <div>Dig-It Ticketing System</div>
                <div class="order-number">Order: ${ticketData.orderNumber}</div>
              </div>
            </div>
          </body>
        </html>
      `

      await page.setContent(html)
      
      const pdf = await page.pdf({
        format: 'A4',
        printBackground: true,
        margin: {
          top: '20px',
          right: '20px',
          bottom: '20px',
          left: '20px'
        }
      })

      return pdf
    } finally {
      await browser.close()
    }
  }

  static async generateOrderPDF(orderData: OrderTicketData): Promise<Buffer> {
    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    })

    try {
      const page = await browser.newPage()
      
      const html = `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8">
            <style>
              body {
                font-family: Arial, sans-serif;
                margin: 0;
                padding: 20px;
                background: #f8fafc;
              }
              .container {
                max-width: 800px;
                margin: 0 auto;
                background: white;
                border-radius: 10px;
                padding: 30px;
                box-shadow: 0 4px 6px rgba(0,0,0,0.1);
              }
              .header {
                text-align: center;
                margin-bottom: 30px;
                padding-bottom: 20px;
                border-bottom: 2px solid #e5e7eb;
              }
              .event-title {
                font-size: 28px;
                font-weight: bold;
                color: #1f2937;
                margin-bottom: 10px;
              }
              .event-details {
                font-size: 16px;
                color: #6b7280;
              }
              .customer-info {
                background: #f8fafc;
                padding: 20px;
                border-radius: 8px;
                margin-bottom: 30px;
              }
              .section-title {
                font-size: 18px;
                font-weight: bold;
                color: #1f2937;
                margin-bottom: 15px;
              }
              .tickets-section {
                margin-bottom: 30px;
              }
              .ticket {
                border: 1px solid #e5e7eb;
                border-radius: 8px;
                padding: 20px;
                margin-bottom: 15px;
                background: #fafafa;
              }
              .ticket-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 15px;
              }
              .ticket-type {
                font-size: 18px;
                font-weight: bold;
                color: #1f2937;
              }
              .ticket-price {
                font-size: 16px;
                font-weight: bold;
                color: #059669;
              }
              .ticket-details {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 15px;
                font-size: 14px;
              }
              .detail-item {
                margin-bottom: 8px;
              }
              .label {
                font-weight: bold;
                color: #6b7280;
                margin-bottom: 2px;
              }
              .value {
                color: #1f2937;
              }
              .qr-code {
                font-family: monospace;
                font-size: 10px;
                background: white;
                padding: 10px;
                border-radius: 4px;
                border: 1px solid #d1d5db;
                word-break: break-all;
                margin-top: 10px;
              }
              .summary {
                background: #f0f9ff;
                border: 1px solid #0ea5e9;
                border-radius: 8px;
                padding: 20px;
                margin-top: 30px;
              }
              .total {
                font-size: 24px;
                font-weight: bold;
                color: #0c4a6e;
                text-align: center;
              }
              .footer {
                text-align: center;
                margin-top: 30px;
                padding-top: 20px;
                border-top: 1px solid #e5e7eb;
                font-size: 12px;
                color: #6b7280;
              }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <div class="event-title">${orderData.eventTitle}</div>
                <div class="event-details">
                  ${orderData.eventDate} • ${orderData.venueName}
                </div>
              </div>
              
              <div class="customer-info">
                <div class="section-title">Customer Information</div>
                <div><strong>Name:</strong> ${orderData.customerName}</div>
                <div><strong>Email:</strong> ${orderData.customerEmail}</div>
                <div><strong>Order Number:</strong> ${orderData.orderNumber}</div>
              </div>
              
              <div class="tickets-section">
                <div class="section-title">Your Tickets</div>
                ${orderData.tickets.map(ticket => `
                  <div class="ticket">
                    <div class="ticket-header">
                      <div class="ticket-type">${ticket.ticketType}</div>
                      <div class="ticket-price">${ticket.currency} ${ticket.price}</div>
                    </div>
                    <div class="ticket-details">
                      <div>
                        <div class="detail-item">
                          <div class="label">Ticket Number</div>
                          <div class="value">${ticket.ticketNumber}</div>
                        </div>
                        <div class="detail-item">
                          <div class="label">Attendee</div>
                          <div class="value">${ticket.attendeeName}</div>
                        </div>
                        <div class="detail-item">
                          <div class="label">Email</div>
                          <div class="value">${ticket.attendeeEmail}</div>
                        </div>
                      </div>
                      <div>
                        <div class="detail-item">
                          <div class="label">QR Code</div>
                          <div class="qr-code">${ticket.qrCode}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                `).join('')}
              </div>
              
              <div class="summary">
                <div class="section-title">Order Summary</div>
                <div class="total">
                  Total: ${orderData.currency} ${orderData.totalAmount}
                </div>
              </div>
              
              <div class="footer">
                <div>Dig-It Ticketing System</div>
                <div>Thank you for your purchase!</div>
              </div>
            </div>
          </body>
        </html>
      `

      await page.setContent(html)
      
      const pdf = await page.pdf({
        format: 'A4',
        printBackground: true,
        margin: {
          top: '20px',
          right: '20px',
          bottom: '20px',
          left: '20px'
        }
      })

      return pdf
    } finally {
      await browser.close()
    }
  }

  static async uploadPDFToStorage(pdfBuffer: Buffer, fileName: string, bucket: string = 'ticket-pdfs'): Promise<string> {
    try {
      const { data, error } = await supabase.storage
        .from(bucket)
        .upload(fileName, pdfBuffer, {
          contentType: 'application/pdf',
          upsert: true
        })

      if (error) {
        throw new Error(`Failed to upload PDF: ${error.message}`)
      }

      const { data: publicUrl } = supabase.storage
        .from(bucket)
        .getPublicUrl(fileName)

      return publicUrl.publicUrl
    } catch (error) {
      console.error('PDF upload failed:', error)
      throw error
    }
  }

  static async generateAndUploadTicketPDF(ticketId: string): Promise<string> {
    try {
      // Fetch ticket data from database
      const { data: ticket, error: ticketError } = await supabase
        .from('tickets')
        .select(`
          *,
          ticket_types(name, price, currency),
          orders(order_number, customer_name, customer_email),
          events(title, start_date, venue_name, venue_address)
        `)
        .eq('id', ticketId)
        .single()

      if (ticketError || !ticket) {
        throw new Error('Ticket not found')
      }

      const ticketData: TicketData = {
        id: ticket.id,
        ticketNumber: ticket.ticket_number,
        qrCode: ticket.qr_code,
        ticketType: ticket.ticket_types.name,
        attendeeName: ticket.orders.customer_name,
        attendeeEmail: ticket.orders.customer_email,
        eventTitle: ticket.events.title,
        eventDate: new Date(ticket.events.start_date).toLocaleDateString('en-US', {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        }),
        venueName: ticket.events.venue_name,
        venueAddress: ticket.events.venue_address?.street || '',
        price: ticket.ticket_types.price,
        currency: ticket.ticket_types.currency,
        orderNumber: ticket.orders.order_number
      }

      // Generate PDF
      const pdfBuffer = await this.generateTicketPDF(ticketData)
      
      // Upload to storage
      const fileName = `tickets/${ticketData.orderNumber}/${ticketData.ticketNumber}.pdf`
      const pdfUrl = await this.uploadPDFToStorage(pdfBuffer, fileName)
      
      return pdfUrl
    } catch (error) {
      console.error('Failed to generate and upload ticket PDF:', error)
      throw error
    }
  }

  static async generateAndUploadOrderPDF(orderId: string): Promise<string> {
    try {
      // Fetch order data from database
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .select(`
          *,
          events(title, start_date, venue_name, venue_address),
          tickets(
            *,
            ticket_types(name, price, currency)
          )
        `)
        .eq('id', orderId)
        .single()

      if (orderError || !order) {
        throw new Error('Order not found')
      }

      const orderData: OrderTicketData = {
        orderId: order.id,
        customerName: order.customer_name,
        customerEmail: order.customer_email,
        eventTitle: order.events.title,
        eventDate: new Date(order.events.start_date).toLocaleDateString('en-US', {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        }),
        venueName: order.events.venue_name,
        venueAddress: order.events.venue_address?.street || '',
        tickets: order.tickets.map((ticket: any) => ({
          id: ticket.id,
          ticketNumber: ticket.ticket_number,
          qrCode: ticket.qr_code,
          ticketType: ticket.ticket_types.name,
          attendeeName: order.customer_name,
          attendeeEmail: order.customer_email,
          eventTitle: order.events.title,
          eventDate: new Date(order.events.start_date).toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          }),
          venueName: order.events.venue_name,
          venueAddress: order.events.venue_address?.street || '',
          price: ticket.ticket_types.price,
          currency: ticket.ticket_types.currency,
          orderNumber: order.order_number
        })),
        totalAmount: order.total_amount,
        currency: order.currency,
        orderNumber: order.order_number
      }

      // Generate PDF
      const pdfBuffer = await this.generateOrderPDF(orderData)
      
      // Upload to storage
      const fileName = `orders/${orderData.orderNumber}/complete-order.pdf`
      const pdfUrl = await this.uploadPDFToStorage(pdfBuffer, fileName)
      
      return pdfUrl
    } catch (error) {
      console.error('Failed to generate and upload order PDF:', error)
      throw error
    }
  }
}

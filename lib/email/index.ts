import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

export interface EmailTemplate {
  to: string
  subject: string
  html: string
  text?: string
}

export interface TicketConfirmationEmail {
  to: string
  customerName: string
  eventTitle: string
  eventDate: string
  venueName: string
  orderNumber: string
  tickets: Array<{
    ticketType: string
    quantity: number
    price: number
    ticketNumbers: string[]
    qrCodes: string[]
  }>
  totalAmount: number
  currency: string
  downloadUrl: string
}

export interface EventReminderEmail {
  to: string
  customerName: string
  eventTitle: string
  eventDate: string
  venueName: string
  venueAddress: string
  tickets: Array<{
    ticketType: string
    quantity: number
    ticketNumbers: string[]
  }>
  checkInUrl: string
}

export class EmailService {
  static async sendTicketConfirmation(data: TicketConfirmationEmail) {
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Ticket Confirmation - ${data.eventTitle}</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #3b82f6; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background: #f8fafc; padding: 30px; border-radius: 0 0 8px 8px; }
            .ticket { background: white; border: 2px solid #e5e7eb; border-radius: 8px; padding: 20px; margin: 15px 0; }
            .qr-code { text-align: center; margin: 15px 0; }
            .button { background: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; margin: 10px 0; }
            .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>🎫 Your Tickets Are Ready!</h1>
            <h2>${data.eventTitle}</h2>
          </div>
          
          <div class="content">
            <p>Dear ${data.customerName},</p>
            
            <p>Thank you for your purchase! Your tickets for <strong>${data.eventTitle}</strong> are confirmed.</p>
            
            <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <h3>Event Details</h3>
              <p><strong>Event:</strong> ${data.eventTitle}</p>
              <p><strong>Date:</strong> ${data.eventDate}</p>
              <p><strong>Venue:</strong> ${data.venueName}</p>
              <p><strong>Order Number:</strong> ${data.orderNumber}</p>
              <p><strong>Total Amount:</strong> ${data.currency} ${data.totalAmount}</p>
            </div>
            
            <h3>Your Tickets</h3>
            ${data.tickets.map(ticket => `
              <div class="ticket">
                <h4>${ticket.ticketType}</h4>
                <p><strong>Quantity:</strong> ${ticket.quantity}</p>
                <p><strong>Price per ticket:</strong> ${data.currency} ${ticket.price}</p>
                <p><strong>Ticket Numbers:</strong> ${ticket.ticketNumbers.join(', ')}</p>
                <div class="qr-code">
                  <p><strong>QR Codes:</strong></p>
                  ${ticket.qrCodes.map(qr => `<div style="margin: 10px 0; font-family: monospace; background: #f3f4f6; padding: 10px; border-radius: 4px;">${qr}</div>`).join('')}
                </div>
              </div>
            `).join('')}
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${data.downloadUrl}" class="button">Download PDF Tickets</a>
            </div>
            
            <div style="background: #fef3c7; border: 1px solid #f59e0b; border-radius: 6px; padding: 15px; margin: 20px 0;">
              <h4 style="color: #92400e; margin-top: 0;">Important Information</h4>
              <ul style="color: #92400e;">
                <li>Please arrive at least 30 minutes before the event starts</li>
                <li>Bring a valid ID for verification</li>
                <li>Keep your QR codes safe - they cannot be replaced if lost</li>
                <li>Contact us if you have any questions</li>
              </ul>
            </div>
          </div>
          
          <div class="footer">
            <p>Thank you for choosing Dig-It Ticketing!</p>
            <p>If you have any questions, please contact our support team.</p>
          </div>
        </body>
      </html>
    `

    const text = `
      Ticket Confirmation - ${data.eventTitle}
      
      Dear ${data.customerName},
      
      Thank you for your purchase! Your tickets are confirmed.
      
      Event Details:
      - Event: ${data.eventTitle}
      - Date: ${data.eventDate}
      - Venue: ${data.venueName}
      - Order Number: ${data.orderNumber}
      - Total Amount: ${data.currency} ${data.totalAmount}
      
      Your Tickets:
      ${data.tickets.map(ticket => `
        ${ticket.ticketType}
        - Quantity: ${ticket.quantity}
        - Price per ticket: ${data.currency} ${ticket.price}
        - Ticket Numbers: ${ticket.ticketNumbers.join(', ')}
        - QR Codes: ${ticket.qrCodes.join(', ')}
      `).join('')}
      
      Download your PDF tickets: ${data.downloadUrl}
      
      Important Information:
      - Please arrive at least 30 minutes before the event starts
      - Bring a valid ID for verification
      - Keep your QR codes safe - they cannot be replaced if lost
      - Contact us if you have any questions
      
      Thank you for choosing Dig-It Ticketing!
    `

    try {
      const result = await resend.emails.send({
        from: 'Dig-It Ticketing <tickets@dig-it.com>',
        to: data.to,
        subject: `🎫 Your tickets for ${data.eventTitle}`,
        html,
        text
      })

      return { success: true, messageId: result.data?.id }
    } catch (error) {
      console.error('Email sending failed:', error)
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
    }
  }

  static async sendEventReminder(data: EventReminderEmail) {
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Event Reminder - ${data.eventTitle}</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #10b981; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background: #f8fafc; padding: 30px; border-radius: 0 0 8px 8px; }
            .ticket { background: white; border: 2px solid #e5e7eb; border-radius: 8px; padding: 20px; margin: 15px 0; }
            .button { background: #10b981; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; margin: 10px 0; }
            .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>📅 Event Reminder</h1>
            <h2>${data.eventTitle}</h2>
          </div>
          
          <div class="content">
            <p>Dear ${data.customerName},</p>
            
            <p>This is a friendly reminder that your event is coming up soon!</p>
            
            <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <h3>Event Details</h3>
              <p><strong>Event:</strong> ${data.eventTitle}</p>
              <p><strong>Date:</strong> ${data.eventDate}</p>
              <p><strong>Venue:</strong> ${data.venueName}</p>
              <p><strong>Address:</strong> ${data.venueAddress}</p>
            </div>
            
            <h3>Your Tickets</h3>
            ${data.tickets.map(ticket => `
              <div class="ticket">
                <h4>${ticket.ticketType}</h4>
                <p><strong>Quantity:</strong> ${ticket.quantity}</p>
                <p><strong>Ticket Numbers:</strong> ${ticket.ticketNumbers.join(', ')}</p>
              </div>
            `).join('')}
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${data.checkInUrl}" class="button">View Check-in Instructions</a>
            </div>
            
            <div style="background: #dbeafe; border: 1px solid #3b82f6; border-radius: 6px; padding: 15px; margin: 20px 0;">
              <h4 style="color: #1e40af; margin-top: 0;">What to Bring</h4>
              <ul style="color: #1e40af;">
                <li>Your ticket QR codes (on phone or printed)</li>
                <li>Valid photo ID</li>
                <li>Any required documents mentioned in event details</li>
              </ul>
            </div>
          </div>
          
          <div class="footer">
            <p>We look forward to seeing you at the event!</p>
            <p>Dig-It Ticketing Team</p>
          </div>
        </body>
      </html>
    `

    try {
      const result = await resend.emails.send({
        from: 'Dig-It Ticketing <reminders@dig-it.com>',
        to: data.to,
        subject: `📅 Reminder: ${data.eventTitle} is coming up!`,
        html
      })

      return { success: true, messageId: result.data?.id }
    } catch (error) {
      console.error('Reminder email sending failed:', error)
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
    }
  }

  static async sendRefundConfirmation(to: string, customerName: string, eventTitle: string, refundAmount: number, currency: string, reason: string) {
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Refund Confirmation</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #ef4444; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background: #f8fafc; padding: 30px; border-radius: 0 0 8px 8px; }
            .refund-box { background: white; border: 2px solid #fecaca; border-radius: 8px; padding: 20px; margin: 20px 0; }
            .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>💰 Refund Confirmation</h1>
            <h2>${eventTitle}</h2>
          </div>
          
          <div class="content">
            <p>Dear ${customerName},</p>
            
            <p>We have processed your refund request for <strong>${eventTitle}</strong>.</p>
            
            <div class="refund-box">
              <h3>Refund Details</h3>
              <p><strong>Event:</strong> ${eventTitle}</p>
              <p><strong>Refund Amount:</strong> ${currency} ${refundAmount}</p>
              <p><strong>Reason:</strong> ${reason}</p>
              <p><strong>Status:</strong> Processed</p>
            </div>
            
            <div style="background: #f0f9ff; border: 1px solid #0ea5e9; border-radius: 6px; padding: 15px; margin: 20px 0;">
              <h4 style="color: #0c4a6e; margin-top: 0;">Important Information</h4>
              <ul style="color: #0c4a6e;">
                <li>Refunds typically take 3-5 business days to appear in your account</li>
                <li>You will receive a separate confirmation from your payment provider</li>
                <li>If you don't see the refund within 7 days, please contact us</li>
              </ul>
            </div>
          </div>
          
          <div class="footer">
            <p>Thank you for your understanding.</p>
            <p>Dig-It Ticketing Team</p>
          </div>
        </body>
      </html>
    `

    try {
      const result = await resend.emails.send({
        from: 'Dig-It Ticketing <support@dig-it.com>',
        to,
        subject: `💰 Refund Confirmation - ${eventTitle}`,
        html
      })

      return { success: true, messageId: result.data?.id }
    } catch (error) {
      console.error('Refund email sending failed:', error)
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
    }
  }
}

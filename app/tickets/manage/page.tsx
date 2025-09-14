'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { 
  Ticket, 
  Download, 
  UserCheck, 
  X, 
  Calendar, 
  MapPin, 
  DollarSign,
  FileText,
  AlertCircle,
  CheckCircle,
  Home,
  LogOut,
  BarChart3,
  Plus
} from 'lucide-react'

interface TicketData {
  id: string
  ticket_number: string
  qr_code: string
  status: string
  created_at: string
  ticket_types: {
    name: string
    price: number
    currency: string
  }
  events: {
    title: string
    start_date: string
    venue_name: string
    transfer_policy: any
    cancellation_policy: any
  }
  orders: {
    order_number: string
    customer_name: string
    customer_email: string
  }
}

export default function TicketManagementPage() {
  const [tickets, setTickets] = useState<TicketData[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedTicket, setSelectedTicket] = useState<TicketData | null>(null)
  const [showTransferForm, setShowTransferForm] = useState(false)
  const [showCancelForm, setShowCancelForm] = useState(false)
  const [transferData, setTransferData] = useState({
    newAttendeeName: '',
    newAttendeeEmail: '',
    newAttendeePhone: '',
    reason: ''
  })
  const [cancelData, setCancelData] = useState({
    reason: ''
  })
  const [processing, setProcessing] = useState(false)
  
  const supabase = createClient()

  useEffect(() => {
    fetchTickets()
  }, [])

  const fetchTickets = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data, error } = await supabase
        .from('tickets')
        .select(`
          *,
          ticket_types(name, price, currency),
          events(title, start_date, venue_name, transfer_policy, cancellation_policy),
          orders(order_number, customer_name, customer_email)
        `)
        .eq('orders.customer_email', user.email)
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Error fetching tickets:', error)
        return
      }

      setTickets(data || [])
    } catch (error) {
      console.error('Error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleTransfer = async () => {
    if (!selectedTicket) return

    setProcessing(true)
    try {
      const response = await fetch('/api/tickets/transfer', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ticketId: selectedTicket.id,
          ...transferData,
          notifyOriginalOwner: true
        })
      })

      const result = await response.json()

      if (result.success) {
        alert('Ticket transferred successfully!')
        setShowTransferForm(false)
        setSelectedTicket(null)
        setTransferData({ newAttendeeName: '', newAttendeeEmail: '', newAttendeePhone: '', reason: '' })
        fetchTickets()
      } else {
        alert(`Transfer failed: ${result.error}`)
      }
    } catch (error) {
      alert('Transfer failed. Please try again.')
    } finally {
      setProcessing(false)
    }
  }

  const handleCancel = async () => {
    if (!selectedTicket) return

    setProcessing(true)
    try {
      const response = await fetch('/api/tickets/cancel', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ticketId: selectedTicket.id,
          ...cancelData,
          notifyAttendee: true
        })
      })

      const result = await response.json()

      if (result.success) {
        alert(`Ticket cancelled successfully! Refund amount: ${selectedTicket.ticket_types.currency} ${result.refundAmount}`)
        setShowCancelForm(false)
        setSelectedTicket(null)
        setCancelData({ reason: '' })
        fetchTickets()
      } else {
        alert(`Cancellation failed: ${result.error}`)
      }
    } catch (error) {
      alert('Cancellation failed. Please try again.')
    } finally {
      setProcessing(false)
    }
  }

  const downloadPDF = async (ticketId: string) => {
    try {
      const response = await fetch(`/api/pdf/${ticketId}?type=ticket`)
      const result = await response.json()

      if (result.success) {
        window.open(result.pdfUrl, '_blank')
      } else {
        alert('Failed to generate PDF')
      }
    } catch (error) {
      alert('Failed to download PDF')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-gray-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your tickets...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg">
        <div className="flex h-full flex-col">
          {/* Logo */}
          <div className="flex h-16 items-center justify-center border-b px-4">
            <h1 className="text-xl font-bold text-gray-900">Dig-It Ticketing</h1>
          </div>
          
          {/* Navigation */}
          <nav className="flex-1 space-y-1 p-4">
            <Button variant="ghost" className="w-full justify-start" asChild>
              <a href="/dashboard">
                <Home className="mr-2 h-4 w-4" />
                Dashboard
              </a>
            </Button>
            <Button variant="ghost" className="w-full justify-start" asChild>
              <a href="/events">
                <Calendar className="mr-2 h-4 w-4" />
                Events
              </a>
            </Button>
            <Button variant="ghost" className="w-full justify-start" asChild>
              <a href="/events/new">
                <Plus className="mr-2 h-4 w-4" />
                Create Event
              </a>
            </Button>
            <Button variant="secondary" className="w-full justify-start" asChild>
              <a href="/tickets/manage">
                <Ticket className="mr-2 h-4 w-4" />
                My Tickets
              </a>
            </Button>
            <Button variant="ghost" className="w-full justify-start" asChild>
              <a href="/analytics">
                <BarChart3 className="mr-2 h-4 w-4" />
                Analytics
              </a>
            </Button>
          </nav>
          
          <Separator />
          
          {/* User section */}
          <div className="p-4">
            <Button 
              variant="outline" 
              size="sm" 
              className="w-full"
              onClick={async () => {
                await supabase.auth.signOut()
                window.location.href = '/'
              }}
            >
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="pl-64">
        <div className="p-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">My Tickets</h1>
            <p className="text-gray-600 mt-2">
              Manage your event tickets - transfer, cancel, or download PDFs
            </p>
          </div>

          {/* Tickets List */}
          {tickets.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Ticket className="h-8 w-8 text-gray-400" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No tickets found</h3>
                <p className="text-gray-600 mb-6 max-w-md mx-auto">
                  You don't have any tickets yet. Browse events to purchase tickets.
                </p>
                <Button asChild>
                  <a href="/events/public">
                    Browse Events
                  </a>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-6">
              {tickets.map((ticket) => (
                <Card key={ticket.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-xl">{ticket.events.title}</CardTitle>
                        <CardDescription className="mt-2">
                          <div className="flex items-center gap-4 text-sm">
                            <span className="flex items-center gap-1">
                              <Calendar className="h-4 w-4" />
                              {new Date(ticket.events.start_date).toLocaleDateString('en-US', {
                                weekday: 'long',
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </span>
                            <span className="flex items-center gap-1">
                              <MapPin className="h-4 w-4" />
                              {ticket.events.venue_name}
                            </span>
                          </div>
                        </CardDescription>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={ticket.status === 'active' ? 'default' : 'secondary'}>
                          {ticket.status.charAt(0).toUpperCase() + ticket.status.slice(1)}
                        </Badge>
                        <div className="text-right">
                          <p className="text-lg font-semibold text-green-600">
                            {ticket.ticket_types.currency} {ticket.ticket_types.price}
                          </p>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-3 gap-6 mb-6">
                      {/* Ticket Details */}
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-3">Ticket Details</h4>
                        <div className="space-y-2">
                          <div className="flex justify-between items-center text-sm">
                            <span className="text-gray-600">Ticket Number</span>
                            <span className="font-medium">{ticket.ticket_number}</span>
                          </div>
                          <div className="flex justify-between items-center text-sm">
                            <span className="text-gray-600">Ticket Type</span>
                            <span className="font-medium">{ticket.ticket_types.name}</span>
                          </div>
                          <div className="flex justify-between items-center text-sm">
                            <span className="text-gray-600">Order Number</span>
                            <span className="font-medium">{ticket.orders.order_number}</span>
                          </div>
                        </div>
                      </div>
                      
                      {/* Policies */}
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-3">Policies</h4>
                        <div className="space-y-2">
                          <div className="flex items-center gap-2 text-sm">
                            <UserCheck className="h-4 w-4 text-blue-600" />
                            <span>Transfer: {ticket.events.transfer_policy?.allowed !== false ? 'Allowed' : 'Not Allowed'}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <X className="h-4 w-4 text-red-600" />
                            <span>Cancellation: {ticket.events.cancellation_policy?.allowed !== false ? 'Allowed' : 'Not Allowed'}</span>
                          </div>
                        </div>
                      </div>
                      
                      {/* Actions */}
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-3">Actions</h4>
                        <div className="space-y-2">
                          <Button size="sm" asChild className="w-full">
                            <button onClick={() => downloadPDF(ticket.id)}>
                              <Download className="mr-2 h-4 w-4" />
                              Download PDF
                            </button>
                          </Button>
                          
                          {ticket.status === 'active' && ticket.events.transfer_policy?.allowed !== false && (
                            <Button 
                              size="sm" 
                              variant="outline" 
                              className="w-full"
                              onClick={() => {
                                setSelectedTicket(ticket)
                                setShowTransferForm(true)
                              }}
                            >
                              <UserCheck className="mr-2 h-4 w-4" />
                              Transfer Ticket
                            </Button>
                          )}

                          {ticket.status === 'active' && ticket.events.cancellation_policy?.allowed !== false && (
                            <Button 
                              size="sm" 
                              variant="destructive" 
                              className="w-full"
                              onClick={() => {
                                setSelectedTicket(ticket)
                                setShowCancelForm(true)
                              }}
                            >
                              <X className="mr-2 h-4 w-4" />
                              Cancel Ticket
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Transfer Form Modal */}
      {showTransferForm && selectedTicket && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserCheck className="h-5 w-5" />
                Transfer Ticket
              </CardTitle>
              <CardDescription>
                Transfer your ticket for <strong>{selectedTicket.events.title}</strong> to another person.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="newAttendeeName">New Attendee Name *</Label>
                <Input
                  id="newAttendeeName"
                  value={transferData.newAttendeeName}
                  onChange={(e) => setTransferData({ ...transferData, newAttendeeName: e.target.value })}
                  placeholder="Enter new attendee's name"
                />
              </div>

              <div>
                <Label htmlFor="newAttendeeEmail">New Attendee Email *</Label>
                <Input
                  id="newAttendeeEmail"
                  type="email"
                  value={transferData.newAttendeeEmail}
                  onChange={(e) => setTransferData({ ...transferData, newAttendeeEmail: e.target.value })}
                  placeholder="Enter new attendee's email"
                />
              </div>

              <div>
                <Label htmlFor="newAttendeePhone">New Attendee Phone</Label>
                <Input
                  id="newAttendeePhone"
                  type="tel"
                  value={transferData.newAttendeePhone}
                  onChange={(e) => setTransferData({ ...transferData, newAttendeePhone: e.target.value })}
                  placeholder="Enter new attendee's phone number"
                />
              </div>

              <div>
                <Label htmlFor="transferReason">Reason for Transfer</Label>
                <Textarea
                  id="transferReason"
                  value={transferData.reason}
                  onChange={(e) => setTransferData({ ...transferData, reason: e.target.value })}
                  placeholder="Optional reason for transferring the ticket"
                  rows={3}
                />
              </div>

              <div className="flex gap-3 justify-end">
                <Button 
                  variant="outline" 
                  onClick={() => setShowTransferForm(false)}
                >
                  Cancel
                </Button>
                <Button 
                  onClick={handleTransfer}
                  disabled={processing || !transferData.newAttendeeName || !transferData.newAttendeeEmail}
                >
                  {processing ? 'Processing...' : 'Transfer Ticket'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Cancel Form Modal */}
      {showCancelForm && selectedTicket && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5" />
                Cancel Ticket
              </CardTitle>
              <CardDescription>
                Cancel your ticket for <strong>{selectedTicket.events.title}</strong>. 
                Refund amount will be calculated based on the event's cancellation policy.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="cancelReason">Reason for Cancellation *</Label>
                <Textarea
                  id="cancelReason"
                  value={cancelData.reason}
                  onChange={(e) => setCancelData({ ...cancelData, reason: e.target.value })}
                  placeholder="Please explain why you need to cancel this ticket"
                  rows={4}
                  required
                />
              </div>

              <div className="flex gap-3 justify-end">
                <Button 
                  variant="outline" 
                  onClick={() => setShowCancelForm(false)}
                >
                  Cancel
                </Button>
                <Button 
                  variant="destructive"
                  onClick={handleCancel}
                  disabled={processing || !cancelData.reason}
                >
                  {processing ? 'Processing...' : 'Cancel Ticket'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
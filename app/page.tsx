'use client'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  Calendar, 
  CreditCard, 
  QrCode, 
  Star, 
  Users, 
  MapPin, 
  ArrowRight, 
  CheckCircle, 
  Zap, 
  Shield, 
  Globe,
  TrendingUp,
  Clock,
  Smartphone,
  BarChart3,
  Heart,
  Award,
  ChevronDown,
  Play,
  Sparkles
} from 'lucide-react'
import { useState, useEffect } from 'react'

export default function HomePage() {
  const [isVisible, setIsVisible] = useState(false)
  const [stats, setStats] = useState({
    events: 0,
    tickets: 0,
    organizers: 0,
    satisfaction: 0
  })

  useEffect(() => {
    setIsVisible(true)
    
    // Animate counters
    const animateCounter = (target: number, setter: (value: number) => void, duration: number = 2000) => {
      let start = 0
      const increment = target / (duration / 16)
      const timer = setInterval(() => {
        start += increment
        if (start >= target) {
          setter(target)
          clearInterval(timer)
        } else {
          setter(Math.floor(start))
        }
      }, 16)
    }

    setTimeout(() => {
      animateCounter(500, (value) => setStats(prev => ({ ...prev, events: value })))
      animateCounter(50000, (value) => setStats(prev => ({ ...prev, tickets: value })))
      animateCounter(200, (value) => setStats(prev => ({ ...prev, organizers: value })))
      animateCounter(98, (value) => setStats(prev => ({ ...prev, satisfaction: value })))
    }, 500)
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-500/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-500/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl animate-pulse delay-2000"></div>
      </div>

      {/* Navigation */}
      <nav className="relative z-10 container mx-auto px-4 py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-400 to-purple-500 rounded-lg flex items-center justify-center">
              <span className="text-white text-sm font-bold">🎫</span>
            </div>
            <span className="text-white text-xl font-bold">Dig-It</span>
          </div>
          <div className="hidden md:flex items-center space-x-8">
            <a href="#features" className="text-gray-300 hover:text-white transition-colors">Features</a>
            <a href="#stats" className="text-gray-300 hover:text-white transition-colors">Stats</a>
            <a href="#pricing" className="text-gray-300 hover:text-white transition-colors">Pricing</a>
            <Button variant="outline" className="border-white/30 text-white bg-white/10 hover:bg-white/20 hover:text-white hover:border-white/40 backdrop-blur-sm" asChild>
              <a href="/auth/login">Sign In</a>
            </Button>
            <Button className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white" asChild>
              <a href="/auth/signup">Get Started</a>
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative z-10 container mx-auto px-4 py-20">
        <div className={`text-center mb-20 transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
          <Badge className="mb-6 bg-white/10 text-white border-white/20 hover:bg-white/20">
            <Sparkles className="w-4 h-4 mr-2" />
            Trusted by 200+ Event Organizers
          </Badge>
          
          <h1 className="text-6xl md:text-7xl font-bold text-white mb-6 leading-tight">
            Digital Ticketing
            <span className="block bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              Made Simple
            </span>
          </h1>
          
          <p className="text-xl text-gray-300 max-w-3xl mx-auto mb-8 leading-relaxed">
            Create, manage, and sell tickets for events across Ghana and Africa. 
            Professional event management with mobile money payments and QR check-ins.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button size="lg" className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white text-lg px-8 py-6 rounded-xl shadow-2xl hover:shadow-blue-500/25 transition-all duration-300 transform hover:scale-105" asChild>
              <a href="/auth/signup">
                <Star className="mr-2 h-5 w-5" />
                Start Creating Events
                <ArrowRight className="ml-2 h-5 w-5" />
              </a>
            </Button>
            <Button variant="outline" size="lg" className="border-white/30 text-white bg-white/10 hover:bg-white/20 hover:text-white hover:border-white/40 text-lg px-8 py-6 rounded-xl backdrop-blur-sm" asChild>
              <a href="/events/public">
                <Play className="mr-2 h-5 w-5" />
                Browse Events
              </a>
            </Button>
          </div>

          <div className="mt-12 flex items-center justify-center space-x-8 text-gray-400">
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-5 w-5 text-green-400" />
              <span>No Setup Fees</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-5 w-5 text-green-400" />
              <span>Mobile Money Support</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-5 w-5 text-green-400" />
              <span>24/7 Support</span>
            </div>
          </div>
        </div>

        {/* Features Grid */}
        <div id="features" className="grid md:grid-cols-3 gap-8 mb-20">
          <Card className={`bg-white/5 backdrop-blur-sm border-white/10 hover:bg-white/10 transition-all duration-500 transform hover:scale-105 hover:shadow-2xl hover:shadow-blue-500/10 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
            <CardHeader className="text-center">
              <div className="mx-auto w-16 h-16 bg-gradient-to-r from-green-400 to-emerald-500 rounded-2xl flex items-center justify-center mb-6 shadow-lg">
                <Calendar className="h-8 w-8 text-white" />
              </div>
              <CardTitle className="text-white text-xl mb-3">Event Management</CardTitle>
              <CardDescription className="text-gray-300">
                Create and manage your events with ease. Full control over ticket types, pricing, and availability with real-time analytics.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className={`bg-white/5 backdrop-blur-sm border-white/10 hover:bg-white/10 transition-all duration-500 transform hover:scale-105 hover:shadow-2xl hover:shadow-purple-500/10 delay-200 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
            <CardHeader className="text-center">
              <div className="mx-auto w-16 h-16 bg-gradient-to-r from-blue-400 to-cyan-500 rounded-2xl flex items-center justify-center mb-6 shadow-lg">
                <Smartphone className="h-8 w-8 text-white" />
              </div>
              <CardTitle className="text-white text-xl mb-3">Mobile Money Payments</CardTitle>
              <CardDescription className="text-gray-300">
                Accept payments via MTN Mobile Money, Telecel Cash, and cards. Secure, fast, and reliable payment processing optimized for Ghana.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className={`bg-white/5 backdrop-blur-sm border-white/10 hover:bg-white/10 transition-all duration-500 transform hover:scale-105 hover:shadow-2xl hover:shadow-pink-500/10 delay-400 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
            <CardHeader className="text-center">
              <div className="mx-auto w-16 h-16 bg-gradient-to-r from-purple-400 to-pink-500 rounded-2xl flex items-center justify-center mb-6 shadow-lg">
                <QrCode className="h-8 w-8 text-white" />
              </div>
              <CardTitle className="text-white text-xl mb-3">QR Check-in</CardTitle>
              <CardDescription className="text-gray-300">
                Fast and secure event check-in system. Scan QR codes for instant verification and real-time attendance tracking.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>

        {/* Why Choose Dig-It Section */}
        <div className="mb-20">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-white mb-4">Why Choose Dig-It?</h2>
            <p className="text-gray-300 text-lg">Built specifically for the African market</p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="text-center p-6 bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl hover:bg-white/10 transition-all duration-300">
              <div className="w-12 h-12 bg-gradient-to-r from-orange-400 to-red-500 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Zap className="h-6 w-6 text-white" />
              </div>
              <h3 className="text-white font-semibold mb-2">Lightning Fast</h3>
              <p className="text-gray-300 text-sm">Check-in in under 5 seconds</p>
            </div>
            
            <div className="text-center p-6 bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl hover:bg-white/10 transition-all duration-300">
              <div className="w-12 h-12 bg-gradient-to-r from-green-400 to-emerald-500 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Shield className="h-6 w-6 text-white" />
              </div>
              <h3 className="text-white font-semibold mb-2">Bank-Level Security</h3>
              <p className="text-gray-300 text-sm">Your data is always protected</p>
            </div>
            
            <div className="text-center p-6 bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl hover:bg-white/10 transition-all duration-300">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-400 to-cyan-500 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Globe className="h-6 w-6 text-white" />
              </div>
              <h3 className="text-white font-semibold mb-2">Multi-Currency</h3>
              <p className="text-gray-300 text-sm">GHS, USD, EUR support</p>
            </div>
            
            <div className="text-center p-6 bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl hover:bg-white/10 transition-all duration-300">
              <div className="w-12 h-12 bg-gradient-to-r from-purple-400 to-pink-500 rounded-xl flex items-center justify-center mx-auto mb-4">
                <BarChart3 className="h-6 w-6 text-white" />
              </div>
              <h3 className="text-white font-semibold mb-2">Real-time Analytics</h3>
              <p className="text-gray-300 text-sm">Track everything live</p>
            </div>
          </div>
        </div>

        {/* Stats Section */}
        <div id="stats" className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-3xl p-12 mb-20">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-white mb-4">Trusted by Event Organizers</h2>
            <p className="text-gray-300 text-lg">Join thousands of successful events</p>
          </div>
          
          <div className="grid md:grid-cols-4 gap-8 text-center">
            <div className="group">
              <div className="text-5xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent mb-2 group-hover:scale-110 transition-transform duration-300">
                {stats.events}+
              </div>
              <div className="text-gray-300 text-lg">Events Created</div>
            </div>
            <div className="group">
              <div className="text-5xl font-bold bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent mb-2 group-hover:scale-110 transition-transform duration-300">
                {stats.tickets.toLocaleString()}+
              </div>
              <div className="text-gray-300 text-lg">Tickets Sold</div>
            </div>
            <div className="group">
              <div className="text-5xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent mb-2 group-hover:scale-110 transition-transform duration-300">
                {stats.organizers}+
              </div>
              <div className="text-gray-300 text-lg">Organizers</div>
            </div>
            <div className="group">
              <div className="text-5xl font-bold bg-gradient-to-r from-orange-400 to-red-400 bg-clip-text text-transparent mb-2 group-hover:scale-110 transition-transform duration-300">
                {stats.satisfaction}%
              </div>
              <div className="text-gray-300 text-lg">Satisfaction</div>
            </div>
          </div>
        </div>

        {/* How It Works Section */}
        <div className="mb-20">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-white mb-4">How It Works</h2>
            <p className="text-gray-300 text-lg">Get started in minutes</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                <span className="text-white text-2xl font-bold">1</span>
              </div>
              <h3 className="text-white text-xl font-semibold mb-3">Create Your Event</h3>
              <p className="text-gray-300">Set up your event details, ticket types, and pricing in just a few clicks.</p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                <span className="text-white text-2xl font-bold">2</span>
              </div>
              <h3 className="text-white text-xl font-semibold mb-3">Share & Sell</h3>
              <p className="text-gray-300">Share your event link and start selling tickets with mobile money payments.</p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                <span className="text-white text-2xl font-bold">3</span>
              </div>
              <h3 className="text-white text-xl font-semibold mb-3">Check-in & Enjoy</h3>
              <p className="text-gray-300">Scan QR codes for instant check-in and track attendance in real-time.</p>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center">
          <Card className="max-w-2xl mx-auto bg-white/5 backdrop-blur-sm border-white/10">
            <CardHeader>
              <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                <Heart className="h-8 w-8 text-white" />
              </div>
              <CardTitle className="text-3xl text-white mb-4">Ready to Get Started?</CardTitle>
              <CardDescription className="text-gray-300 text-lg">
                Join thousands of event organizers who trust Dig-It for their ticketing needs. 
                Start creating amazing events today.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button size="lg" className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white text-lg py-6 rounded-xl shadow-2xl hover:shadow-blue-500/25 transition-all duration-300 transform hover:scale-105" asChild>
                <a href="/auth/signup">
                  <Star className="mr-2 h-5 w-5" />
                  Start Creating Events
                  <ArrowRight className="ml-2 h-5 w-5" />
                </a>
              </Button>
              <Button variant="outline" size="lg" className="w-full border-white/30 text-white bg-white/10 hover:bg-white/20 hover:text-white hover:border-white/40 text-lg py-6 rounded-xl backdrop-blur-sm" asChild>
                <a href="/events/public">
                  <Users className="mr-2 h-5 w-5" />
                  Browse Events
                </a>
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Footer */}
        <div className="mt-20 text-center text-gray-400">
          <div className="flex items-center justify-center gap-2 mb-4">
            <MapPin className="h-5 w-5" />
            <span className="text-lg">Proudly serving Ghana and Africa</span>
          </div>
          <div className="flex items-center justify-center space-x-8 text-sm">
            <span>© 2025 Dig-It Ticketing | Powered by The Geek Toolbox</span>
            <a href="#" className="hover:text-white transition-colors">Privacy</a>
            <a href="#" className="hover:text-white transition-colors">Terms</a>
            <a href="#" className="hover:text-white transition-colors">Support</a>
          </div>
        </div>
      </div>
    </div>
  )
}
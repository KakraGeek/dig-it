'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

export default function SetupPage() {
  const [organizationName, setOrganizationName] = useState('')
  const [businessType, setBusinessType] = useState('')
  const [phone, setPhone] = useState('')
  const [website, setWebsite] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [authLoading, setAuthLoading] = useState(true)
  
  const supabase = createClient()
  const router = useRouter()

  useEffect(() => {
    // Check if user is authenticated
    const checkUser = async () => {
      console.log('Setup page: Starting authentication check...')
      
      // Check session first
      const { data: { session }, error: sessionError } = await supabase.auth.getSession()
      console.log('Setup page: Session check:', { session, sessionError })
      
      // Add a small delay to allow OAuth to complete
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      console.log('Setup page: Checking user authentication...')
      const { data: { user }, error } = await supabase.auth.getUser()
      
      console.log('Setup page: User check result:', { user, error })
      
      if (!user) {
        console.log('Setup page: No user found, redirecting to login')
        console.log('Setup page: Session was:', session)
        setAuthLoading(false)
        router.push('/auth/login')
        return
      }

      console.log('Setup page: User found:', user.email)
      console.log('Setup page: User ID:', user.id)

      // Check if organizer profile already exists
      const { data: organizer, error: organizerError } = await supabase
        .from('organizers')
        .select('*')
        .eq('user_id', user.id)
        .single()

      console.log('Setup page: Organizer check result:', { organizer, organizerError })

      if (organizer) {
        console.log('Setup page: Organizer profile exists, redirecting to dashboard')
        setAuthLoading(false)
        router.push('/dashboard')
        return
      }

      console.log('Setup page: No organizer profile found, staying on setup page')
      setAuthLoading(false)
    }

    checkUser()
  }, [supabase, router])

  const handleSetup = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user) {
        setError('You must be logged in to complete setup')
        return
      }

      // First, create user profile in public.users if it doesn't exist
      const { data: existingUser } = await supabase
        .from('users')
        .select('id')
        .eq('id', user.id)
        .single()

      if (!existingUser) {
        const { error: userError } = await supabase
          .from('users')
          .insert({
            id: user.id,
            email: user.email!,
            full_name: user.user_metadata?.full_name || '',
            phone: phone || null,
          })

        if (userError) {
          setError(`Failed to create user profile: ${userError.message}`)
          return
        }
      }

      // Then create organizer profile
      const { data, error } = await supabase
        .from('organizers')
        .insert({
          user_id: user.id,
          organization_name: organizationName,
          business_type: businessType,
          phone: phone,
          website: website,
          email: user.email
        })
        .select()
        .single()

      if (error) {
        setError(`Failed to create organizer profile: ${error.message}`)
        return
      }

      if (data) {
        // Redirect to dashboard after successful setup
        router.push('/dashboard')
        router.refresh()
      }
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (authLoading) {
    return (
      <div style={{ 
        minHeight: '100vh', 
        backgroundColor: '#f3f4f6', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        padding: '1rem'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ 
            width: '40px', 
            height: '40px', 
            border: '4px solid #e5e7eb', 
            borderTop: '4px solid #3b82f6', 
            borderRadius: '50%', 
            animation: 'spin 1s linear infinite',
            margin: '0 auto 1rem'
          }}></div>
          <p style={{ color: '#6b7280' }}>Verifying authentication...</p>
        </div>
      </div>
    )
  }

  return (
    <div style={{ 
      minHeight: '100vh', 
      backgroundColor: '#f3f4f6', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      padding: '1rem'
    }}>
      <div style={{ 
        backgroundColor: 'white', 
        padding: '2rem', 
        borderRadius: '0.5rem', 
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', 
        maxWidth: '32rem', 
        width: '100%' 
      }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '1.875rem', fontWeight: 'bold', color: '#111827', marginBottom: '0.5rem' }}>
            Complete Your Profile
          </h1>
          <p style={{ color: '#6b7280' }}>
            Set up your organizer profile to start creating events
          </p>
        </div>

        <form onSubmit={handleSetup} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label htmlFor="organizationName" style={{ 
              display: 'block', 
              fontSize: '0.875rem', 
              fontWeight: '500', 
              color: '#374151', 
              marginBottom: '0.5rem' 
            }}>
              Organization Name *
            </label>
            <input
              id="organizationName"
              type="text"
              value={organizationName}
              onChange={(e) => setOrganizationName(e.target.value)}
              required
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #d1d5db',
                borderRadius: '0.375rem',
                fontSize: '1rem',
                boxSizing: 'border-box'
              }}
              placeholder="Enter your organization name"
            />
          </div>

          <div>
            <label htmlFor="businessType" style={{ 
              display: 'block', 
              fontSize: '0.875rem', 
              fontWeight: '500', 
              color: '#374151', 
              marginBottom: '0.5rem' 
            }}>
              Business Type
            </label>
            <select
              id="businessType"
              value={businessType}
              onChange={(e) => setBusinessType(e.target.value)}
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #d1d5db',
                borderRadius: '0.375rem',
                fontSize: '1rem',
                boxSizing: 'border-box',
                backgroundColor: 'white'
              }}
            >
              <option value="">Select business type</option>
              <option value="entertainment">Entertainment</option>
              <option value="corporate">Corporate Events</option>
              <option value="nonprofit">Non-profit</option>
              <option value="education">Education</option>
              <option value="sports">Sports</option>
              <option value="conference">Conference</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div>
            <label htmlFor="phone" style={{ 
              display: 'block', 
              fontSize: '0.875rem', 
              fontWeight: '500', 
              color: '#374151', 
              marginBottom: '0.5rem' 
            }}>
              Phone Number
            </label>
            <input
              id="phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #d1d5db',
                borderRadius: '0.375rem',
                fontSize: '1rem',
                boxSizing: 'border-box'
              }}
              placeholder="Enter your phone number"
            />
          </div>

          <div>
            <label htmlFor="website" style={{ 
              display: 'block', 
              fontSize: '0.875rem', 
              fontWeight: '500', 
              color: '#374151', 
              marginBottom: '0.5rem' 
            }}>
              Website
            </label>
            <input
              id="website"
              type="url"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #d1d5db',
                borderRadius: '0.375rem',
                fontSize: '1rem',
                boxSizing: 'border-box'
              }}
              placeholder="https://your-website.com"
            />
          </div>

          {error && (
            <div style={{ 
              backgroundColor: '#fef2f2', 
              border: '1px solid #fecaca', 
              borderRadius: '0.375rem', 
              padding: '0.75rem',
              color: '#dc2626',
              fontSize: '0.875rem'
            }}>
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              backgroundColor: loading ? '#9ca3af' : '#3b82f6',
              color: 'white',
              padding: '0.75rem 1rem',
              borderRadius: '0.375rem',
              border: 'none',
              fontSize: '1rem',
              fontWeight: '500',
              cursor: loading ? 'not-allowed' : 'pointer',
              boxSizing: 'border-box'
            }}
          >
            {loading ? 'Setting Up...' : 'Complete Setup'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '1rem' }}>
          <a 
            href="/auth/login" 
            style={{ 
              color: '#6b7280', 
              textDecoration: 'none', 
              fontSize: '0.875rem' 
            }}
          >
            ← Back to Login
          </a>
        </div>
      </div>
    </div>
  )
}

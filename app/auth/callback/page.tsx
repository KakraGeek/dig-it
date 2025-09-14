'use client'

import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

export default function AuthCallbackPage() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const supabase = createClient()
  const router = useRouter()

  useEffect(() => {
    const handleAuthCallback = async () => {
      try {
        console.log('Auth callback: Processing OAuth callback...')
        
        // Get the URL parameters to check for OAuth errors
        const urlParams = new URLSearchParams(window.location.search)
        const error = urlParams.get('error')
        const errorDescription = urlParams.get('error_description')
        
        if (error) {
          console.error('OAuth error in callback:', error, errorDescription)
          setError(`OAuth failed: ${errorDescription || error}`)
          setLoading(false)
          return
        }
        
        console.log('Auth callback: Getting session...')
        const { data, error: sessionError } = await supabase.auth.getSession()
        console.log('Auth callback: Session data:', { data, sessionError })
        
        if (sessionError) {
          console.error('Auth callback: Error getting session:', sessionError)
          setError(`Session error: ${sessionError.message}`)
          setLoading(false)
          return
        }

        if (data.session) {
          console.log('Auth callback: Session found, user:', data.session.user.email)
          
          // Check if user needs to complete profile
          const { data: organizer, error: organizerError } = await supabase
            .from('organizers')
            .select('id')
            .eq('user_id', data.session.user.id)
            .single()

          if (organizerError && organizerError.code !== 'PGRST116') { // PGRST116 means no rows found
            console.error('Auth callback: Error checking organizer profile:', organizerError)
            setError(`Profile check error: ${organizerError.message}`)
            setLoading(false)
            return
          }

          if (organizer) {
            console.log('Auth callback: Organizer profile exists, redirecting to dashboard')
            router.push('/dashboard')
          } else {
            console.log('Auth callback: No organizer profile, redirecting to setup')
            router.push('/auth/setup')
          }
        } else {
          console.log('Auth callback: No session found')
          setError('No session found after OAuth')
          setLoading(false)
        }
      } catch (err: any) {
        console.error('Auth callback: Exception:', err)
        setError(`Callback error: ${err.message}`)
        setLoading(false)
      }
    }

    handleAuthCallback()
  }, [supabase, router])

  if (loading) {
    return (
      <div style={{ 
        minHeight: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        backgroundColor: '#f3f4f6'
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
          <p style={{ color: '#6b7280' }}>Processing authentication...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div style={{ 
        minHeight: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        backgroundColor: '#f3f4f6'
      }}>
        <div style={{ 
          backgroundColor: 'white', 
          padding: '2rem', 
          borderRadius: '0.5rem', 
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', 
          maxWidth: '28rem', 
          width: '100%',
          textAlign: 'center'
        }}>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#dc2626', marginBottom: '1rem' }}>
            Authentication Error
          </h1>
          <p style={{ color: '#6b7280', marginBottom: '1rem' }}>
            {error}
          </p>
          <button
            onClick={() => router.push('/auth/login')}
            style={{
              backgroundColor: '#3b82f6',
              color: 'white',
              padding: '0.75rem 1rem',
              borderRadius: '0.375rem',
              border: 'none',
              fontSize: '1rem',
              fontWeight: '500',
              cursor: 'pointer'
            }}
          >
            Back to Login
          </button>
        </div>
      </div>
    )
  }

  return null
}

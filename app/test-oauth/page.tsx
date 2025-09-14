'use client'

import { createClient } from '@/lib/supabase/client'
import { useState } from 'react'

export default function TestOAuthPage() {
  const [result, setResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  const testOAuth = async () => {
    setLoading(true)
    setResult(null)

    try {
      console.log('Testing OAuth configuration...')
      
      // First, sign out to ensure clean state
      await supabase.auth.signOut()
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      // Test OAuth without redirect
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
          queryParams: {
            access_type: 'offline',
            prompt: 'consent',
          }
        }
      })

      setResult({
        success: !error,
        data,
        error: error?.message || null,
        hasUrl: !!data?.url
      })

      console.log('OAuth test result:', { data, error })
    } catch (err: any) {
      setResult({
        success: false,
        error: err.message,
        data: null,
        hasUrl: false
      })
      console.error('OAuth test error:', err)
    } finally {
      setLoading(false)
    }
  }

  const checkSession = async () => {
    const { data: { session } } = await supabase.auth.getSession()
    setResult({
      hasSession: !!session,
      user: session?.user?.email || null,
      sessionData: session
    })
  }

  return (
    <div style={{ 
      minHeight: '100vh', 
      backgroundColor: '#f3f4f6', 
      padding: '2rem',
      maxWidth: '800px',
      margin: '0 auto'
    }}>
      <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '2rem' }}>
        OAuth Test Page
      </h1>

      <div style={{ 
        backgroundColor: 'white', 
        padding: '2rem', 
        borderRadius: '0.5rem', 
        boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
        marginBottom: '2rem'
      }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: '600', marginBottom: '1rem' }}>
          Test OAuth Configuration
        </h2>
        
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
          <button
            onClick={testOAuth}
            disabled={loading}
            style={{
              backgroundColor: loading ? '#9ca3af' : '#3b82f6',
              color: 'white',
              padding: '0.75rem 1.5rem',
              borderRadius: '0.375rem',
              border: 'none',
              fontSize: '1rem',
              fontWeight: '500',
              cursor: loading ? 'not-allowed' : 'pointer'
            }}
          >
            {loading ? 'Testing...' : 'Test OAuth'}
          </button>
          
          <button
            onClick={checkSession}
            style={{
              backgroundColor: '#10b981',
              color: 'white',
              padding: '0.75rem 1.5rem',
              borderRadius: '0.375rem',
              border: 'none',
              fontSize: '1rem',
              fontWeight: '500',
              cursor: 'pointer'
            }}
          >
            Check Session
          </button>
        </div>

        {result && (
          <div style={{ 
            backgroundColor: '#f9fafb', 
            padding: '1rem', 
            borderRadius: '0.375rem',
            border: '1px solid #e5e7eb'
          }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '0.5rem' }}>
              Result:
            </h3>
            <pre style={{ 
              fontSize: '0.875rem', 
              color: '#374151',
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word'
            }}>
              {JSON.stringify(result, null, 2)}
            </pre>
          </div>
        )}
      </div>

      <div style={{ 
        backgroundColor: 'white', 
        padding: '2rem', 
        borderRadius: '0.5rem', 
        boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)'
      }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: '600', marginBottom: '1rem' }}>
          Instructions
        </h2>
        <ol style={{ paddingLeft: '1.5rem', lineHeight: '1.6' }}>
          <li>Click "Test OAuth" to check if OAuth is properly configured</li>
          <li>If successful, you should see a URL in the result</li>
          <li>Click "Check Session" to see current authentication state</li>
          <li>If OAuth fails, check Supabase dashboard settings</li>
        </ol>
        
        <div style={{ marginTop: '1rem' }}>
          <a 
            href="/auth/login" 
            style={{ 
              color: '#3b82f6', 
              textDecoration: 'none', 
              fontWeight: '500' 
            }}
          >
            ← Back to Login
          </a>
        </div>
      </div>
    </div>
  )
}

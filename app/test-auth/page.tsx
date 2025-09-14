'use client'

import { createClient } from '@/lib/supabase/client'
import { useState } from 'react'

export default function TestPage() {
  const [result, setResult] = useState('')
  const supabase = createClient()

  const testConnection = async () => {
    try {
      console.log('Testing Supabase connection...')
      const { data, error } = await supabase.from('users').select('count').limit(1)
      console.log('Connection test result:', { data, error })
      setResult(JSON.stringify({ data, error }, null, 2))
    } catch (err) {
      console.error('Connection test error:', err)
      setResult(JSON.stringify(err, null, 2))
    }
  }

  const testGoogleOAuth = async () => {
    try {
      console.log('Testing Google OAuth...')
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/dashboard`
        }
      })
      console.log('Google OAuth test result:', { data, error })
      setResult(JSON.stringify({ data, error }, null, 2))
    } catch (err) {
      console.error('Google OAuth test error:', err)
      setResult(JSON.stringify(err, null, 2))
    }
  }

  return (
    <div style={{ padding: '2rem' }}>
      <h1>Supabase Test Page</h1>
      <div style={{ marginBottom: '1rem' }}>
        <button onClick={testConnection} style={{ marginRight: '1rem', padding: '0.5rem 1rem' }}>
          Test Connection
        </button>
        <button onClick={testGoogleOAuth} style={{ padding: '0.5rem 1rem' }}>
          Test Google OAuth
        </button>
      </div>
      <pre style={{ backgroundColor: '#f5f5f5', padding: '1rem', borderRadius: '0.5rem' }}>
        {result || 'Click a button to test...'}
      </pre>
    </div>
  )
}

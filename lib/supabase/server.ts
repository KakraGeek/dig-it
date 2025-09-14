import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export function createClient() {
  const cookieStore = cookies()

  return createServerClient(
    'https://odqvehcqicbtzejrtvrm.supabase.co',
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9kcXZlaGNxaWNidHplanJ0dnJtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTc4NTMyMTgsImV4cCI6MjA3MzQyOTIxOH0.8XtQfI04Z9kXGSGlek6-a7_xyvhE19XqB64kdopyVTc',
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // The `setAll` method was called from a Server Component.
            // This can be ignored if you have middleware refreshing
            // user sessions.
          }
        },
      },
    }
  )
}

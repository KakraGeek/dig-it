import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  return createBrowserClient(
    'https://odqvehcqicbtzejrtvrm.supabase.co',
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9kcXZlaGNxaWNidHplanJ0dnJtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTc4NTMyMTgsImV4cCI6MjA3MzQyOTIxOH0.8XtQfI04Z9kXGSGlek6-a7_xyvhE19XqB64kdopyVTc'
  )
}

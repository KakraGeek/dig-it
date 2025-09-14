# Database Migration Guide

## Manual Migration Steps

Since Docker isn't available for local Supabase, you'll need to apply the migration manually in your Supabase dashboard:

### 1. Access Supabase Dashboard
1. Go to [supabase.com/dashboard](https://supabase.com/dashboard)
2. Select your project
3. Go to **SQL Editor**

### 2. Apply the Migration
Copy and paste the contents of `supabase/migrations/20240925000006_complete_schema.sql` into the SQL Editor and run it.

### 3. Verify Migration
After running the migration, verify these tables exist:
- `public.users`
- `public.organizers` 
- `public.events`
- `public.ticket_types`
- `public.orders`
- `public.tickets`
- `public.check_ins`
- `public.marketing_refs`
- `public.audit_logs`

### 4. Test RLS Policies
Verify that Row-Level Security is enabled on all tables and policies are working.

## Alternative: Use Supabase CLI with Remote Connection

If you have your Supabase project URL and service role key:

```bash
# Set environment variables
export SUPABASE_URL="your-project-url"
export SUPABASE_SERVICE_ROLE_KEY="your-service-role-key"

# Apply migration remotely
npx supabase db push --db-url "postgresql://postgres:[password]@db.[project-ref].supabase.co:5432/postgres"
```

## Migration Contents

The migration includes:
- Complete database schema with all required tables
- Proper indexes for performance
- RLS policies for security
- Triggers for automatic field generation
- Functions for order numbers, ticket numbers, and QR codes
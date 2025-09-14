-- Add missing INSERT policy for users table
-- Migration: 20240925000005_fix_users_insert_policy.sql

-- Add the missing INSERT policy for users table
CREATE POLICY "Users can create their own profile" ON public.users
    FOR INSERT WITH CHECK (id = auth.uid());

# Google OAuth Debug Guide

## Current Issue
Google OAuth buttons are not working - clicking them does nothing.

## Debugging Steps

### 1. Check Browser Console
1. Open browser developer tools (F12)
2. Go to Console tab
3. Click the Google OAuth button
4. Look for console logs and errors

### 2. Test Supabase Connection
1. Go to `http://localhost:3000/test-auth`
2. Click "Test Connection" button
3. Check if Supabase connection works

### 3. Test Google OAuth Directly
1. On the test page, click "Test Google OAuth" button
2. Check console logs for OAuth response

### 4. Verify Supabase Configuration

#### Check if Google OAuth is enabled:
1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project: `odqvehcqicbtzejrtvrm`
3. Go to **Authentication** → **Providers**
4. Check if **Google** provider is enabled
5. If not enabled, click **Enable** and configure:
   - **Client ID**: Your Google OAuth Client ID
   - **Client Secret**: Your Google OAuth Client Secret

#### Check Redirect URLs:
1. In Supabase Dashboard → **Authentication** → **URL Configuration**
2. Add these URLs to **Redirect URLs**:
   - `http://localhost:3000/auth/callback`
   - `http://localhost:3000/dashboard`
   - `http://localhost:3000/auth/setup`

### 5. Verify Google Cloud Console Configuration

#### Check OAuth Consent Screen:
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Select your project
3. Go to **APIs & Services** → **OAuth consent screen**
4. Make sure it's configured properly

#### Check Authorized Redirect URIs:
1. Go to **APIs & Services** → **Credentials**
2. Click on your OAuth 2.0 Client ID
3. Add these to **Authorized redirect URIs**:
   - `https://odqvehcqicbtzejrtvrm.supabase.co/auth/v1/callback`

## Common Issues

### Issue 1: Google OAuth Provider Not Enabled
**Error**: `{"code":400,"error_code":"validation_failed","msg":"Unsupported provider: provider is not enabled"}`
**Solution**: Enable Google provider in Supabase Dashboard

### Issue 2: Missing Redirect URLs
**Error**: Redirect mismatch errors
**Solution**: Add proper redirect URLs to both Supabase and Google Cloud Console

### Issue 3: JavaScript Errors
**Error**: Console shows JavaScript errors
**Solution**: Check browser console for specific error messages

### Issue 4: Supabase Connection Issues
**Error**: Supabase client not working
**Solution**: Verify hardcoded credentials are correct

## Next Steps
1. Run the debugging steps above
2. Check browser console for errors
3. Verify Supabase Google OAuth configuration
4. Test with the `/test-auth` page
5. Report back with specific error messages
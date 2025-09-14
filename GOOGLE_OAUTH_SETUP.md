# Google OAuth Setup Guide

This guide explains how to configure Google OAuth authentication for the Dig-It ticketing system.

## Prerequisites

- Google Cloud Console account
- Supabase project with authentication enabled

## Step 1: Create Google OAuth Credentials

1. **Go to Google Cloud Console**
   - Visit [Google Cloud Console](https://console.cloud.google.com/)
   - Select your project or create a new one

2. **Create OAuth 2.0 Credentials**
   - Go to "APIs & Services" > "Credentials"
   - Click "Create Credentials" > "OAuth 2.0 Client IDs"
   - Choose "Web application" as the application type

3. **Configure OAuth Consent Screen**
   - Go to "OAuth consent screen"
   - Choose "External" user type
   - Fill in required fields:
     - App name: "Dig-It Ticketing System"
     - User support email: Your email
     - Developer contact: Your email
   - Add scopes: `email`, `profile`, `openid`
   - Add test users (for development)

4. **Set Authorized Redirect URIs**
   - In your OAuth 2.0 Client ID settings, add these redirect URIs:
     - `https://your-project-ref.supabase.co/auth/v1/callback`
     - `http://localhost:54321/auth/v1/callback` (for local development)

## Step 2: Configure Supabase

1. **Go to Supabase Dashboard**
   - Navigate to your project
   - Go to "Authentication" > "Providers"

2. **Enable Google Provider**
   - Find "Google" in the providers list
   - Toggle it to "Enabled"

3. **Add Google Credentials**
   - Client ID: From your Google Cloud Console OAuth 2.0 Client ID
   - Client Secret: From your Google Cloud Console OAuth 2.0 Client ID

4. **Configure Redirect URLs**
   - The redirect URL should be: `https://your-project-ref.supabase.co/auth/v1/callback`
   - This is automatically configured by Supabase

## Step 3: Update Environment Variables

Add these to your `.env.local` file (if needed for additional configuration):

```env
# Google OAuth (configured in Supabase dashboard)
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your-google-client-id
```

## Step 4: Test the Integration

1. **Start your development server**
   ```bash
   npm run dev
   ```

2. **Test Google Login**
   - Go to `http://localhost:3000/auth/login`
   - Click "Continue with Google"
   - Complete the OAuth flow

3. **Test Google Signup**
   - Go to `http://localhost:3000/auth/signup`
   - Click "Continue with Google"
   - Complete the OAuth flow

## Troubleshooting

### Common Issues

1. **"redirect_uri_mismatch" Error**
   - Ensure the redirect URI in Google Cloud Console matches exactly: `https://your-project-ref.supabase.co/auth/v1/callback`

2. **"invalid_client" Error**
   - Check that Client ID and Client Secret are correctly entered in Supabase
   - Ensure the Google Cloud Console project is active
   - Verify the OAuth consent screen is properly configured

3. **"access_denied" Error**
   - Check OAuth consent screen configuration
   - Ensure test users are added (for development)
   - Verify scopes are properly configured

4. **"unauthorized_client" Error**
   - Ensure the application type is set to "Web application" in Google Cloud Console
   - Check that the authorized JavaScript origins are set correctly

### Development vs Production

- **Development**: Use `http://localhost:54321/auth/v1/callback` as redirect URI
- **Production**: Use `https://your-project-ref.supabase.co/auth/v1/callback` as redirect URI

## Security Considerations

1. **Keep Credentials Secure**
   - Never commit Client Secret to version control
   - Use environment variables for sensitive data

2. **Configure Proper Scopes**
   - Only request necessary scopes: `email`, `profile`, `openid`
   - Avoid requesting unnecessary permissions

3. **Validate User Data**
   - Always validate user data received from OAuth providers
   - Implement proper error handling

## Additional OAuth Providers

The system can be extended to support additional OAuth providers:

- **GitHub**: For developer-focused events
- **Facebook**: For social events
- **Twitter**: For tech conferences
- **LinkedIn**: For professional events

To add additional providers, follow the same process in Supabase Authentication settings.

## Support

For issues with Google OAuth setup:
- Check [Supabase Auth Documentation](https://supabase.com/docs/guides/auth)
- Check [Google OAuth Documentation](https://developers.google.com/identity/protocols/oauth2)
- Review [Supabase Community](https://github.com/supabase/supabase/discussions)

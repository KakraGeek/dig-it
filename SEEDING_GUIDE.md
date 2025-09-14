# Database Seeding Guide

This guide explains how to seed your Dig-It ticketing system database with sample events for October-December 2025.

## Prerequisites

1. **Authentication Required**: You must be logged in to the application first
   - Visit `/auth/login` and complete the authentication flow
   - This creates the necessary user profile and organizer record

2. **Environment Variables**: Ensure your `.env.local` file contains:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your-project-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```

## Seeding Methods

### Method 1: Simple Node.js Script (Recommended)

This method uses the authenticated user session and creates events through the Supabase client.

```bash
npm run seed
```

**What this creates:**
- 4 sample events (October-December 2025)
- 12 ticket types across all events
- Organizer profile (if not exists)
- Sample events:
  - **Ghana Tech Summit 2025** (Oct 15-17) - Technology conference
  - **AfroBeats Festival Accra** (Nov 22-23) - Music festival  
  - **Entrepreneurship Masterclass 2025** (Dec 5) - Business workshop
  - **Ghana Cultural Heritage Festival** (Dec 28-29) - Cultural festival

### Method 2: Direct SQL Execution

If you have access to your Supabase database directly, you can run the SQL seed file:

```bash
# Copy the contents of supabase/seed.sql
# Paste into your Supabase SQL editor and execute
```

## Sample Events Created

### 1. Ghana Tech Summit 2025
- **Date**: October 15-17, 2025
- **Venue**: Accra International Conference Centre
- **Capacity**: 1,000 attendees
- **Ticket Types**: Early Bird (₵150), Regular (₵200), VIP (₵350), Student (₵75)

### 2. AfroBeats Festival Accra
- **Date**: November 22-23, 2025
- **Venue**: Labadi Beach Resort
- **Capacity**: 5,000 attendees
- **Ticket Types**: General Admission (₵80), VIP Experience (₵200)

### 3. Entrepreneurship Masterclass 2025
- **Date**: December 5, 2025
- **Venue**: Kempinski Hotel Gold Coast City
- **Capacity**: 150 attendees
- **Ticket Types**: Standard Workshop (₵120), Premium Package (₵250)

### 4. Ghana Cultural Heritage Festival
- **Date**: December 28-29, 2025
- **Venue**: National Theatre of Ghana
- **Capacity**: 800 attendees
- **Ticket Types**: Single Day (₵25), Two-Day Pass (₵40), Family Package (₵100)

## Verification

After seeding, verify the data was created successfully:

1. **Visit Public Events**: Go to `/events/public` to see all published events
2. **Check Event Details**: Click on any event to see ticket types and details
3. **Test Purchase Flow**: Try purchasing tickets to test the complete flow
4. **View Analytics**: Visit `/events/[id]/analytics` for each event

## Troubleshooting

### "No authenticated user found"
- Make sure you're logged in at `/auth/login`
- Complete the profile setup if prompted

### "Error creating organizer"
- Check if you already have an organizer profile
- The script will use existing profiles if available

### "Error creating events"
- Verify your Supabase credentials in `.env.local`
- Check that RLS policies allow event creation
- Ensure the database migration has been applied

## Next Steps

After successful seeding:

1. **Test the Complete Flow**:
   - Browse events at `/events/public`
   - Purchase tickets through the checkout flow
   - Generate and download tickets
   - Test the check-in process

2. **Customize Events**:
   - Edit event details in the dashboard
   - Modify ticket types and pricing
   - Add custom fields for attendee information

3. **Set Up Payments**:
   - Configure Paystack API keys
   - Test real payment processing
   - Set up webhook endpoints

4. **Analytics & Reporting**:
   - View sales analytics for each event
   - Monitor ticket sales and revenue
   - Track attendee check-ins

## File Structure

```
scripts/
├── simple-seed.js          # Main seeding script
├── seed-database.js       # Alternative SQL-based script
supabase/
├── seed.sql               # Raw SQL seed data
└── migrations/            # Database schema files
```

The seeding process creates a realistic dataset for testing all features of the Dig-It ticketing system!

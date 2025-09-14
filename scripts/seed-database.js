#!/usr/bin/env node

/**
 * Database Seed Script for Dig-It Ticketing System
 * This script populates the database with sample events for October-December 2025
 */

import { createClient } from '@supabase/supabase-js'
import fs from 'fs'
import path from 'path'

// Load environment variables
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://your-project.supabase.co'
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'your-service-role-key'

if (!supabaseUrl || supabaseUrl === 'https://your-project.supabase.co') {
  console.error('❌ Please set NEXT_PUBLIC_SUPABASE_URL in your .env.local file')
  process.exit(1)
}

if (!supabaseServiceKey || supabaseServiceKey === 'your-service-role-key') {
  console.error('❌ Please set SUPABASE_SERVICE_ROLE_KEY in your .env.local file')
  process.exit(1)
}

// Create Supabase client with service role key for admin operations
const supabase = createClient(supabaseUrl, supabaseServiceKey)

async function seedDatabase() {
  try {
    console.log('🌱 Starting database seeding...')
    
    // Read the seed SQL file
    const seedSqlPath = path.join(process.cwd(), 'supabase', 'seed.sql')
    const seedSql = fs.readFileSync(seedSqlPath, 'utf8')
    
    // Split the SQL into individual statements
    const statements = seedSql
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'))
    
    console.log(`📝 Found ${statements.length} SQL statements to execute`)
    
    // Execute each statement
    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i]
      
      if (statement.includes('SELECT') && statement.includes('seeded successfully')) {
        // This is a summary query, execute and display result
        const { data, error } = await supabase.rpc('exec_sql', { sql: statement })
        if (error) {
          console.warn(`⚠️  Warning on statement ${i + 1}: ${error.message}`)
        } else {
          console.log(`✅ ${data?.[0]?.message || 'Statement executed'}`)
        }
      } else if (statement.trim()) {
        // Execute the statement
        const { error } = await supabase.rpc('exec_sql', { sql: statement })
        if (error) {
          console.warn(`⚠️  Warning on statement ${i + 1}: ${error.message}`)
        } else {
          console.log(`✅ Executed statement ${i + 1}`)
        }
      }
    }
    
    // Verify the seeding worked
    console.log('\n🔍 Verifying seeded data...')
    
    const { data: events, error: eventsError } = await supabase
      .from('events')
      .select('id, title, slug, start_date')
      .order('start_date')
    
    if (eventsError) {
      console.error('❌ Error fetching events:', eventsError.message)
    } else {
      console.log(`✅ Successfully seeded ${events.length} events:`)
      events.forEach(event => {
        console.log(`   • ${event.title} (${event.slug}) - ${new Date(event.start_date).toLocaleDateString()}`)
      })
    }
    
    const { data: ticketTypes, error: ticketTypesError } = await supabase
      .from('ticket_types')
      .select('id, name, price, currency')
    
    if (ticketTypesError) {
      console.error('❌ Error fetching ticket types:', ticketTypesError.message)
    } else {
      console.log(`✅ Successfully seeded ${ticketTypes.length} ticket types`)
    }
    
    console.log('\n🎉 Database seeding completed successfully!')
    console.log('\n📋 Next steps:')
    console.log('   1. Visit /events/public to see the seeded events')
    console.log('   2. Test the ticket purchasing flow')
    console.log('   3. Try creating orders and generating tickets')
    
  } catch (error) {
    console.error('❌ Error during seeding:', error.message)
    process.exit(1)
  }
}

// Run the seeding
seedDatabase()

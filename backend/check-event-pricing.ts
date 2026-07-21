/**
 * Quick script to check if an event is free
 * Run with: npx ts-node check-event-pricing.ts <eventId>
 */

import dotenv from 'dotenv';
import connectDB from './src/config/database';
import Event from './src/models/Event';

dotenv.config();

async function checkEventPricing() {
  const eventId = process.argv[2];

  if (!eventId) {
    console.log('Usage: npx ts-node check-event-pricing.ts <eventId>');
    console.log('Example: npx ts-node check-event-pricing.ts 6928184e38d5138417b9e190');
    process.exit(1);
  }

  try {
    await connectDB();
    console.log(`\n🔍 Checking event: ${eventId}\n`);

    const event = await Event.findById(eventId);
    
    if (!event) {
      console.log('❌ Event not found');
      process.exit(1);
    }

    console.log(`📅 Event: ${event.title}`);
    console.log(`📍 Venue: ${event.venue.name}, ${event.venue.city}`);
    console.log(`📆 Date: ${event.date.toLocaleDateString()}`);
    console.log(`👤 Organizer: ${event.organizer}`);
    console.log();

    console.log('🎫 Ticket Types:');
    console.log('-'.repeat(70));

    let allFree = true;
    let allPaid = true;

    event.ticketTypes.forEach((ticket, index) => {
      const isFree = ticket.price === 0;
      const status = isFree ? '🆓 FREE' : `💰 ${ticket.price} UGX`;
      const available = ticket.quantity - ticket.sold;
      
      console.log(`${index + 1}. ${ticket.name}`);
      console.log(`   Price: ${status}`);
      console.log(`   Available: ${available}/${ticket.quantity}`);
      if (ticket.description) {
        console.log(`   Description: ${ticket.description}`);
      }
      console.log();

      if (!isFree) allFree = false;
      if (isFree) allPaid = false;
    });

    console.log('=' .repeat(70));
    console.log('\n📊 Summary:');
    
    if (allFree) {
      console.log('✅ This is a FREE event (all tickets are free)');
      console.log('   Users can register without payment');
      console.log('   URL: /events/' + eventId + '/purchase');
    } else if (allPaid) {
      console.log('💳 This is a PAID event (all tickets require payment)');
      console.log('   Users will go through payment gateway');
      console.log('   URL: /events/' + eventId + '/purchase');
    } else {
      console.log('🔀 This is a MIXED event (has both free and paid tickets)');
      console.log('   - Free tickets: Registration flow');
      console.log('   - Paid tickets: Payment flow');
      console.log('   URL: /events/' + eventId + '/purchase');
    }

    console.log();
    process.exit(0);
  } catch (error: any) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

checkEventPricing();

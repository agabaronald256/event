const mongoose = require('mongoose');
require('dotenv').config();

const eventSchema = new mongoose.Schema({}, { strict: false });
const Event = mongoose.model('Event', eventSchema);

async function cleanupEvents() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB\n');
    
    // Get all events
    const allEvents = await Event.find({});
    console.log(`Found ${allEvents.length} total events\n`);
    
    // Show all events with their dates
    console.log('Current events:');
    allEvents.forEach((event, i) => {
      console.log(`${i + 1}. ${event.title} - ${new Date(event.date).toLocaleDateString()}`);
    });
    
    // Delete old sample events (2024 events)
    const oldEvents = await Event.find({
      date: { $lt: new Date('2025-01-01') }
    });
    
    console.log(`\n🗑️  Deleting ${oldEvents.length} old events from 2024...`);
    for (const event of oldEvents) {
      await Event.deleteOne({ _id: event._id });
      console.log(`   ✓ Deleted: ${event.title}`);
    }
    
    // Mark remaining events as featured
    const remainingEvents = await Event.find({});
    console.log(`\n⭐ Marking ${remainingEvents.length} remaining event(s) as featured...`);
    for (const event of remainingEvents) {
      event.featured = true;
      await event.save();
      console.log(`   ✓ Featured: ${event.title}`);
    }
    
    console.log('\n✅ Cleanup complete!');
    console.log(`   - Deleted: ${oldEvents.length} old events`);
    console.log(`   - Featured: ${remainingEvents.length} events`);
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

cleanupEvents();

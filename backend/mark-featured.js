const mongoose = require('mongoose');
require('dotenv').config();

const eventSchema = new mongoose.Schema({}, { strict: false });
const Event = mongoose.model('Event', eventSchema);

async function markFeatured() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');
    
    // Mark first 3 events as featured
    const events = await Event.find({ status: 'published', isApproved: true }).limit(3);
    
    for (const event of events) {
      event.featured = true;
      await event.save();
      console.log(`✓ Marked "${event.title}" as featured`);
    }
    
    console.log(`\n✅ ${events.length} events marked as featured!`);
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

markFeatured();

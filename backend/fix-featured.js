const mongoose = require('mongoose');
require('dotenv').config();

async function fixFeatured() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB\n');
    
    const Event = mongoose.connection.collection('events');
    
    // Update all events to be featured
    const result = await Event.updateMany(
      {},
      { $set: { featured: true } }
    );
    
    console.log(`✅ Updated ${result.modifiedCount} event(s) to featured`);
    
    // Verify
    const events = await Event.find({}).toArray();
    console.log('\nCurrent events:');
    events.forEach(event => {
      console.log(`  - ${event.title}: featured=${event.featured}`);
    });
    
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

fixFeatured();

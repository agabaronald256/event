import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import User from '../models/User';
import Event from '../models/Event';

dotenv.config();

const setupDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/evince-events');
    console.log('✅ Connected to MongoDB');

    // Create owner account
    const ownerExists = await User.findOne({ role: 'owner' });
    if (!ownerExists) {
      const ownerPassword = await bcrypt.hash('admin123', 12);
      const owner = await User.create({
        firstName: 'Platform',
        lastName: 'Owner',
        email: 'admin@evinceevents.com',
        password: ownerPassword,
        role: 'owner',
        isVerified: true
      });
      console.log('✅ Created platform owner account');
      console.log('📧 Email: admin@evinceevents.com');
      console.log('🔑 Password: admin123');
    } else {
      console.log('ℹ️  Platform owner account already exists');
    }

    // Create sample agency
    const agencyExists = await User.findOne({ role: 'agency' });
    if (!agencyExists) {
      const agencyPassword = await bcrypt.hash('agency123', 12);
      const agency = await User.create({
        firstName: 'Sample',
        lastName: 'Agency',
        email: 'agency@example.com',
        password: agencyPassword,
        role: 'agency',
        isVerified: true,
        agencyDetails: {
          companyName: 'Sample Events Agency',
          businessRegistration: 'REG123456',
          address: 'Kampala, Uganda',
          website: 'https://sampleagency.com',
          description: 'A sample events agency for testing',
          isApproved: true
        }
      });
      console.log('✅ Created sample agency account');
      console.log('📧 Email: agency@example.com');
      console.log('🔑 Password: agency123');

      // Create sample events
      const sampleEvents = [
        {
          title: 'Uganda Music Festival 2024',
          description: 'The biggest music festival in East Africa featuring local and international artists.',
          category: 'music',
          date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
          time: '18:00',
          venue: {
            name: 'Kololo Airstrip',
            address: 'Kololo Airstrip, Kampala',
            city: 'Kampala',
            state: 'Central Region'
          },
          organizer: agency._id,
          ticketTypes: [
            {
              name: 'General Admission',
              price: 50000,
              quantity: 1000,
              sold: 0,
              description: 'General access to the festival'
            },
            {
              name: 'VIP',
              price: 150000,
              quantity: 200,
              sold: 0,
              description: 'VIP access with premium amenities'
            }
          ],
          status: 'published',
          isApproved: true,
          tags: ['music', 'festival', 'uganda', 'live'],
          featured: true
        },
        {
          title: 'Tech Conference Kampala 2024',
          description: 'Annual technology conference bringing together innovators and entrepreneurs.',
          category: 'technology',
          date: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000), // 45 days from now
          time: '09:00',
          venue: {
            name: 'Kampala Serena Hotel',
            address: 'Nile Avenue, Kampala',
            city: 'Kampala',
            state: 'Central Region'
          },
          organizer: agency._id,
          ticketTypes: [
            {
              name: 'Early Bird',
              price: 100000,
              quantity: 300,
              sold: 0,
              description: 'Early bird pricing for the conference'
            },
            {
              name: 'Regular',
              price: 150000,
              quantity: 500,
              sold: 0,
              description: 'Regular conference ticket'
            }
          ],
          status: 'published',
          isApproved: true,
          tags: ['technology', 'conference', 'innovation', 'networking'],
          featured: true
        },
        {
          title: 'Kampala Food Festival',
          description: 'Celebrate the diverse culinary culture of Uganda with local and international cuisines.',
          category: 'food',
          date: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000), // 20 days from now
          time: '12:00',
          venue: {
            name: 'Garden City Mall',
            address: 'Yusuf Lule Road, Kampala',
            city: 'Kampala',
            state: 'Central Region'
          },
          organizer: agency._id,
          ticketTypes: [
            {
              name: 'Food Lover',
              price: 25000,
              quantity: 800,
              sold: 0,
              description: 'Access to food festival with tasting vouchers'
            }
          ],
          status: 'published',
          isApproved: true,
          tags: ['food', 'festival', 'culture', 'family'],
          featured: true
        }
      ];

      for (const eventData of sampleEvents) {
        await Event.create(eventData);
      }
      console.log('✅ Created sample events');
    } else {
      console.log('ℹ️  Sample agency account already exists');
    }

    // Create sample user
    const userExists = await User.findOne({ role: 'user', email: 'user@example.com' });
    if (!userExists) {
      const userPassword = await bcrypt.hash('user123', 12);
      await User.create({
        firstName: 'Sample',
        lastName: 'User',
        email: 'user@example.com',
        password: userPassword,
        role: 'user',
        isVerified: true
      });
      console.log('✅ Created sample user account');
      console.log('📧 Email: user@example.com');
      console.log('🔑 Password: user123');
    } else {
      console.log('ℹ️  Sample user account already exists');
    }

    console.log('\n🎉 Database setup completed successfully!');
    console.log('\n📋 Summary:');
    console.log('• Platform Owner: admin@evinceevents.com (admin123)');
    console.log('• Sample Agency: agency@example.com (agency123)');
    console.log('• Sample User: user@example.com (user123)');
    console.log('\n🚀 Your platform is ready to use!');

  } catch (error) {
    console.error('❌ Setup failed:', error);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
};

setupDatabase();
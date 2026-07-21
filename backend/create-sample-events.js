const mongoose = require('mongoose');
require('dotenv').config();

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI);

// Event schema (simplified)
const eventSchema = new mongoose.Schema({
  title: String,
  description: String,
  category: String,
  date: Date,
  endDate: Date,
  time: String,
  venue: {
    name: String,
    address: String,
    city: String,
    state: String
  },
  organizer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  featuredImage: String,
  images: [String],
  ticketTypes: [{
    name: String,
    price: Number,
    quantity: Number,
    sold: { type: Number, default: 0 },
    description: String,
    benefits: [String]
  }],
  status: { type: String, default: 'published' },
  isApproved: { type: Boolean, default: true },
  tags: [String],
  totalTickets: { type: Number, default: 0 },
  soldTickets: { type: Number, default: 0 },
  revenue: { type: Number, default: 0 },
  featured: { type: Boolean, default: false }
}, { timestamps: true });

// User schema (simplified)
const userSchema = new mongoose.Schema({
  firstName: String,
  lastName: String,
  email: String,
  password: String,
  role: String,
  isVerified: Boolean,
  isApproved: Boolean
});

const User = mongoose.model('User', userSchema);
const Event = mongoose.model('Event', eventSchema);

const createSampleEvents = async () => {
  try {
    // Find an agency user to be the organizer
    const agency = await User.findOne({ role: 'agency' });
    
    if (!agency) {
      console.log('❌ No agency user found. Please run create-test-users.js first.');
      process.exit(1);
    }

    // Clear existing sample events
    await Event.deleteMany({});

    const events = [
      {
        title: 'Kampala Music Festival 2024',
        description: 'Join us for the biggest music festival in East Africa featuring top local and international artists. Experience three days of non-stop entertainment, food, and culture.',
        category: 'music',
        date: new Date('2024-12-15'),
        endDate: new Date('2024-12-17'),
        time: '18:00',
        venue: {
          name: 'Kololo Independence Grounds',
          address: 'Kololo Hill Road',
          city: 'Kampala',
          state: 'Central Region'
        },
        organizer: agency._id,
        featuredImage: '/uploads/images-1752566477420-408178480.png',
        images: [
          '/uploads/images-1752566477502-4986847.jpeg',
          '/uploads/images-1752566477507-114427859.jpeg'
        ],
        ticketTypes: [
          {
            name: 'General Admission',
            price: 50000,
            quantity: 1000,
            sold: 0,
            description: 'Access to general viewing area',
            benefits: ['Entry to all 3 days', 'Access to food court']
          },
          {
            name: 'VIP',
            price: 150000,
            quantity: 200,
            sold: 0,
            description: 'Premium experience with exclusive access',
            benefits: ['Front row seating', 'Complimentary drinks', 'VIP lounge access', 'Meet & greet with artists']
          },
          {
            name: 'VVIP',
            price: 300000,
            quantity: 50,
            sold: 0,
            description: 'Ultimate luxury experience',
            benefits: ['Private cabana', 'Dedicated waiter service', 'Backstage access', 'Premium parking']
          }
        ],
        status: 'published',
        isApproved: true,
        tags: ['music', 'festival', 'entertainment', 'outdoor'],
        featured: true
      },
      {
        title: 'Tech Summit Uganda 2024',
        description: 'The premier technology conference bringing together innovators, entrepreneurs, and tech enthusiasts. Learn from industry leaders and network with the best minds in tech.',
        category: 'technology',
        date: new Date('2024-12-20'),
        time: '09:00',
        venue: {
          name: 'Serena Conference Centre',
          address: 'Kintu Road',
          city: 'Kampala',
          state: 'Central Region'
        },
        organizer: agency._id,
        featuredImage: '/uploads/images-1752569115913-548719871.png',
        images: [],
        ticketTypes: [
          {
            name: 'Early Bird',
            price: 100000,
            quantity: 300,
            sold: 0,
            description: 'Limited early bird tickets',
            benefits: ['Full day access', 'Lunch included', 'Conference materials']
          },
          {
            name: 'Regular',
            price: 150000,
            quantity: 500,
            sold: 0,
            description: 'Standard conference pass',
            benefits: ['Full day access', 'Lunch included']
          }
        ],
        status: 'published',
        isApproved: true,
        tags: ['technology', 'conference', 'networking', 'innovation'],
        featured: true
      },
      {
        title: 'Rolex Festival Kampala',
        description: 'Celebrate Uganda\'s favorite street food! Join us for a day of delicious rolex, live music, and family fun. Featuring the best rolex vendors from across the city.',
        category: 'food',
        date: new Date('2024-12-10'),
        time: '12:00',
        venue: {
          name: 'Garden City Rooftop',
          address: 'Yusuf Lule Road',
          city: 'Kampala',
          state: 'Central Region'
        },
        organizer: agency._id,
        featuredImage: '/uploads/images-1752570820188-186329769.png',
        images: [],
        ticketTypes: [
          {
            name: 'Standard Entry',
            price: 20000,
            quantity: 500,
            sold: 0,
            description: 'Entry to the festival',
            benefits: ['Access to all vendors', 'Live entertainment']
          },
          {
            name: 'Food Pass',
            price: 50000,
            quantity: 200,
            sold: 0,
            description: 'Entry plus food vouchers',
            benefits: ['Festival entry', '5 rolex vouchers', 'Free drink']
          }
        ],
        status: 'published',
        isApproved: true,
        tags: ['food', 'festival', 'family', 'culture'],
        featured: false
      },
      {
        title: 'Kampala Marathon 2024',
        description: 'Run for a cause! Join thousands of runners in the annual Kampala Marathon. Choose from 5K, 10K, or full marathon distances. All proceeds go to local charities.',
        category: 'sports',
        date: new Date('2024-12-08'),
        time: '06:00',
        venue: {
          name: 'Kololo Independence Grounds',
          address: 'Kololo Hill Road',
          city: 'Kampala',
          state: 'Central Region'
        },
        organizer: agency._id,
        featuredImage: '/uploads/images-1752571048498-767451508.png',
        images: [],
        ticketTypes: [
          {
            name: '5K Fun Run',
            price: 30000,
            quantity: 1000,
            sold: 0,
            description: 'Family-friendly 5K run',
            benefits: ['Race bib', 'Finisher medal', 'T-shirt']
          },
          {
            name: '10K Race',
            price: 50000,
            quantity: 500,
            sold: 0,
            description: 'Competitive 10K race',
            benefits: ['Race bib', 'Finisher medal', 'T-shirt', 'Timing chip']
          },
          {
            name: 'Full Marathon',
            price: 100000,
            quantity: 200,
            sold: 0,
            description: '42K marathon',
            benefits: ['Race bib', 'Finisher medal', 'Premium T-shirt', 'Timing chip', 'Post-race meal']
          }
        ],
        status: 'published',
        isApproved: true,
        tags: ['sports', 'marathon', 'charity', 'fitness'],
        featured: true
      },
      {
        title: 'Art & Wine Evening',
        description: 'An elegant evening of contemporary art and fine wine. Featuring works from Uganda\'s most talented emerging artists. Perfect for art collectors and enthusiasts.',
        category: 'arts',
        date: new Date('2024-12-12'),
        time: '19:00',
        venue: {
          name: 'Afriart Gallery',
          address: 'Kira Road',
          city: 'Kampala',
          state: 'Central Region'
        },
        organizer: agency._id,
        featuredImage: '/uploads/images-1752571945702-850685142.png',
        images: [],
        ticketTypes: [
          {
            name: 'General Admission',
            price: 75000,
            quantity: 100,
            sold: 0,
            description: 'Entry to the exhibition',
            benefits: ['Gallery access', 'Wine tasting', 'Artist meet & greet']
          },
          {
            name: 'Collector\'s Pass',
            price: 200000,
            quantity: 30,
            sold: 0,
            description: 'Premium collector experience',
            benefits: ['Private viewing', 'Champagne service', 'First purchase rights', 'Catalog']
          }
        ],
        status: 'published',
        isApproved: true,
        tags: ['arts', 'culture', 'wine', 'exhibition'],
        featured: false
      }
    ];

    // Calculate totals for each event
    events.forEach(event => {
      event.totalTickets = event.ticketTypes.reduce((sum, t) => sum + t.quantity, 0);
      event.soldTickets = 0;
      event.revenue = 0;
    });

    await Event.insertMany(events);

    console.log('✅ Sample events created successfully!\n');
    console.log(`📅 Created ${events.length} events:\n`);
    
    events.forEach((event, index) => {
      console.log(`${index + 1}. ${event.title}`);
      console.log(`   Category: ${event.category}`);
      console.log(`   Date: ${event.date.toDateString()}`);
      console.log(`   Venue: ${event.venue.name}`);
      console.log(`   Tickets: ${event.totalTickets} available`);
      console.log('');
    });

    console.log('🚀 Your database is now ready!');
    console.log('You can start your frontend and browse these events.');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating sample events:', error);
    process.exit(1);
  }
};

createSampleEvents();

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI);

// User schema (simplified)
const userSchema = new mongoose.Schema({
  firstName: String,
  lastName: String,
  email: String,
  password: String,
  role: String,
  isVerified: { type: Boolean, default: true },
  isApproved: { type: Boolean, default: true }
});

const User = mongoose.model('User', userSchema);

const createTestUsers = async () => {
  try {
    // Clear existing test users
    await User.deleteMany({ 
      email: { 
        $in: [
          'admin@evinceevents.com',
          'agency@evinceevents.com', 
          'user@evinceevents.com',
          'john@example.com',
          'sarah@events.com'
        ] 
      } 
    });

    const salt = await bcrypt.genSalt(12);

    // 1. Super Admin Account
    const admin = new User({
      firstName: 'Super',
      lastName: 'Admin',
      email: 'admin@evinceevents.com',
      password: await bcrypt.hash('admin123', salt),
      role: 'owner',
      isVerified: true
    });

    // 2. Event Agency Account (Pending Approval)
    const agency = new User({
      firstName: 'Event',
      lastName: 'Agency',
      email: 'agency@evinceevents.com',
      password: await bcrypt.hash('agency123', salt),
      role: 'agency',
      isVerified: true,
      agencyDetails: {
        companyName: 'Event Masters Ltd',
        businessRegistration: 'REG-2024-001',
        address: 'Kampala Road, Kampala',
        website: 'https://eventmasters.ug',
        description: 'Professional event management company',
        isApproved: false,
        paymentStatus: 'pending',
        subscriptionPlan: 'basic'
      }
    });

    // 3. Regular User Account
    const user = new User({
      firstName: 'Regular',
      lastName: 'User',
      email: 'user@evinceevents.com',
      password: await bcrypt.hash('user123', salt),
      role: 'user',
      isVerified: true,
      isApproved: true
    });

    // 4. Additional Test Users
    const john = new User({
      firstName: 'John',
      lastName: 'Doe',
      email: 'john@example.com',
      password: await bcrypt.hash('password123', salt),
      role: 'user',
      isVerified: true,
      isApproved: true
    });

    const sarah = new User({
      firstName: 'Sarah',
      lastName: 'Events',
      email: 'sarah@events.com',
      password: await bcrypt.hash('password123', salt),
      role: 'agency',
      isVerified: true,
      agencyDetails: {
        companyName: 'Sarah Events Co',
        businessRegistration: 'REG-2024-002',
        address: 'Entebbe Road, Kampala',
        website: 'https://sarahevents.com',
        description: 'Creative event planning and management',
        isApproved: false,
        paymentStatus: 'pending',
        subscriptionPlan: 'basic'
      }
    });

    // Save all users
    await Promise.all([
      admin.save(),
      agency.save(),
      user.save(),
      john.save(),
      sarah.save()
    ]);

    console.log('✅ Test users created successfully!\n');
    
    console.log('🔐 LOGIN CREDENTIALS:\n');
    
    console.log('👑 SUPER ADMIN:');
    console.log('   Email: admin@evinceevents.com');
    console.log('   Password: admin123');
    console.log('   Access: Full platform management\n');
    
    console.log('🏢 EVENT AGENCY:');
    console.log('   Email: agency@evinceevents.com');
    console.log('   Password: agency123');
    console.log('   Access: Create events, manage bookings\n');
    
    console.log('👤 REGULAR USER:');
    console.log('   Email: user@evinceevents.com');
    console.log('   Password: user123');
    console.log('   Access: Browse events, buy tickets\n');
    
    console.log('📝 ADDITIONAL TEST ACCOUNTS:');
    console.log('   john@example.com / password123 (User)');
    console.log('   sarah@events.com / password123 (Agency)\n');
    
    console.log('🚀 You can now:');
    console.log('1. Start your frontend: npm start');
    console.log('2. Go to http://localhost:3000/login');
    console.log('3. Login with any of the above credentials');
    console.log('4. Test different user experiences');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating test users:', error);
    process.exit(1);
  }
};

createTestUsers();
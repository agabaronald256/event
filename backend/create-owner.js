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
  isVerified: { type: Boolean, default: true }
});

const User = mongoose.model('User', userSchema);

const createOwner = async () => {
  try {
    // Hash password
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash('owner123', salt);

    // Create owner account
    const owner = new User({
      firstName: 'Platform',
      lastName: 'Owner',
      email: 'owner@evinceevents.com',
      password: hashedPassword,
      role: 'owner',
      isVerified: true
    });

    await owner.save();
    console.log('✅ Owner account created successfully!');
    console.log('📧 Email: owner@evinceevents.com');
    console.log('🔑 Password: owner123');
    console.log('');
    console.log('Now you can:');
    console.log('1. Login with these credentials');
    console.log('2. Go to Admin Panel');
    console.log('3. Approve your agency account');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating owner:', error);
    process.exit(1);
  }
};

createOwner();
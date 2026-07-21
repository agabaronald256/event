const mongoose = require('mongoose');
require('dotenv').config();

const testConnection = async () => {
  try {
    console.log('🔄 Testing MongoDB connection...');
    
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB Connected Successfully!');
    console.log('📊 Database:', mongoose.connection.name);
    console.log('🌐 Host:', mongoose.connection.host);
    
    // Test creating a simple document
    const TestSchema = new mongoose.Schema({
      message: String,
      createdAt: { type: Date, default: Date.now }
    });
    
    const Test = mongoose.model('Test', TestSchema);
    const testDoc = new Test({ message: 'Evince Events is ready!' });
    await testDoc.save();
    
    console.log('✅ Test document created successfully!');
    console.log('🎉 Your database is ready for Evince Events!');
    
    // Clean up
    await Test.deleteOne({ _id: testDoc._id });
    console.log('🧹 Test document cleaned up');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ MongoDB Connection Failed:');
    console.error(error.message);
    console.log('\n💡 Check your connection string in backend/.env');
    process.exit(1);
  }
};

testConnection();
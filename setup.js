const fs = require('fs');
const path = require('path');

console.log('🚀 Setting up Evince Events...\n');

// Check if .env file exists
const envPath = path.join(__dirname, 'backend', '.env');
if (!fs.existsSync(envPath)) {
  console.log('❌ Backend .env file not found!');
  console.log('📝 Please create backend/.env file with your MongoDB connection string');
  console.log('💡 Copy from backend/.env.example and update the values\n');
  process.exit(1);
}

// Read .env file
const envContent = fs.readFileSync(envPath, 'utf8');

// Check if MongoDB URI is configured
if (envContent.includes('paste-your-mongodb-connection-string-here')) {
  console.log('⚠️  MongoDB connection string not configured!');
  console.log('📝 Please update MONGODB_URI in backend/.env file');
  console.log('🔗 Replace "paste-your-mongodb-connection-string-here" with your actual connection string\n');
  process.exit(1);
}

console.log('✅ Environment configuration looks good!');
console.log('🎯 Next steps:');
console.log('   1. cd backend && npm install');
console.log('   2. cd frontend && npm install');
console.log('   3. npm run dev (in backend folder)');
console.log('   4. npm start (in frontend folder)');
console.log('\n🌟 Your Evince Events system will be ready!');
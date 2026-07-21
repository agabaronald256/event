#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🚀 Evince Events - Deployment Setup\n');

// Check if we're in the right directory
if (!fs.existsSync('frontend') || !fs.existsSync('backend')) {
  console.error('❌ Please run this script from the project root directory');
  process.exit(1);
}

console.log('✅ Project structure verified');

// Check for required files
const requiredFiles = [
  'frontend/package.json',
  'backend/package.json',
  'backend/.env',
  'docs/DEPLOYMENT_GUIDE.md'
];

let allFilesExist = true;
requiredFiles.forEach(file => {
  if (fs.existsSync(file)) {
    console.log(`✅ ${file} exists`);
  } else {
    console.log(`❌ ${file} missing`);
    allFilesExist = false;
  }
});

if (!allFilesExist) {
  console.error('\n❌ Some required files are missing. Please check the project structure.');
  process.exit(1);
}

console.log('\n📋 Pre-deployment Checklist:');
console.log('');
console.log('1. 🔐 Create test users:');
console.log('   cd backend && node create-test-users.js');
console.log('');
console.log('2. 🌐 Push to GitHub:');
console.log('   git add .');
console.log('   git commit -m "Ready for deployment"');
console.log('   git push origin main');
console.log('');
console.log('3. 🚂 Deploy Backend (Railway):');
console.log('   - Go to railway.app');
console.log('   - Connect GitHub repo');
console.log('   - Set root directory to "backend"');
console.log('   - Add environment variables');
console.log('');
console.log('4. ⚡ Deploy Frontend (Vercel):');
console.log('   - Go to vercel.com');
console.log('   - Connect GitHub repo');
console.log('   - Set root directory to "frontend"');
console.log('   - Add environment variables');
console.log('');
console.log('5. 🔗 Update URLs:');
console.log('   - Update REACT_APP_API_URL in frontend/.env.production');
console.log('   - Update FRONTEND_URL in Railway environment variables');
console.log('');
console.log('📖 For detailed instructions, see: docs/DEPLOYMENT_GUIDE.md');
console.log('');
console.log('🎉 Ready for deployment! Follow the checklist above.');
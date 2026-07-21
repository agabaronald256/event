const crypto = require('crypto');

// Generate a secure random JWT secret
const jwtSecret = crypto.randomBytes(64).toString('hex');

console.log('🔑 Generated JWT Secret:');
console.log('Copy this to your .env file:');
console.log('');
console.log(`JWT_SECRET=${jwtSecret}`);
console.log('');
console.log('⚠️  Keep this secret secure and never share it publicly!');
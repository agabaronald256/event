const fs = require('fs');
const path = require('path');

const envPath = path.join(__dirname, 'backend', '.env');
if (!fs.existsSync(envPath)) {
  console.error('Create backend/.env from backend/.env.example, then set DATABASE_URL and JWT_SECRET.');
  process.exit(1);
}

const env = fs.readFileSync(envPath, 'utf8');
for (const name of ['DATABASE_URL', 'JWT_SECRET']) {
  if (!new RegExp(`^${name}=.+$`, 'm').test(env)) {
    console.error(`${name} is missing or empty in backend/.env.`);
    process.exitCode = 1;
  }
}
if (process.exitCode) process.exit(process.exitCode);

console.log('Backend configuration file found.');
console.log('Next: cd backend; npm install; npm run db:migrate; set OWNER_EMAIL and OWNER_PASSWORD; npm run setup.');
console.log('Then start the API with npm run dev and the frontend with npm run dev from frontend/.');

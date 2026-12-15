const fs = require('fs');

for (const file of ['frontend/package.json', 'backend/package.json', 'vercel.json', 'backend/render.yaml', 'docs/DEPLOYMENT_GUIDE.md']) {
  if (!fs.existsSync(file)) {
    console.error(`Required deployment file missing: ${file}`);
    process.exit(1);
  }
}

console.log('Deployment configuration files found.');
console.log('Before deployment: import and reconcile existing data, apply PostgreSQL migrations once, configure host secrets, and run the Flutterwave test flow.');
console.log('Read docs/DEPLOYMENT_GUIDE.md. This script does not deploy or push code.');

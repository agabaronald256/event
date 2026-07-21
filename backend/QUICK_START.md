# Quick Start Guide - Evince Events Backend

## Prerequisites

- Node.js (v16 or higher)
- MongoDB Atlas account (or local MongoDB)
- Flutterwave account (for payments)

## Setup Steps

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Configure Environment Variables

Your `.env` file is already set up, but you need to get the webhook secret:

1. Log in to [Flutterwave Dashboard](https://dashboard.flutterwave.com/)
2. Go to **Settings** → **Webhooks**
3. Copy the **"Secret Hash"**
4. Update `.env`:
   ```env
   FLUTTERWAVE_WEBHOOK_SECRET=paste-your-secret-hash-here
   ```

### 3. Verify Configuration

Test that environment variables load correctly:

```bash
node test-env-loading.js
```

You should see all ✅ checkmarks.

### 4. Test Flutterwave Connection

```bash
npx ts-node test-payment-adapter.ts
```

You should see:
- ✓ Adapter initialized
- ✓ Payment initiated successfully

### 5. Build TypeScript

```bash
npm run build
```

### 6. Start Development Server

```bash
npm run dev
```

The server should start on `http://localhost:5000`

## Verify Everything Works

### Test 1: Server Health
Open your browser and go to:
```
http://localhost:5000/
```

### Test 2: Run All Tests

```bash
# Test escrow logic
npx ts-node test-escrow-logic.ts

# Test payout logic
npx ts-node test-payout-logic.ts

# Test refund logic
npx ts-node test-refund-logic.ts

# Test email templates
npx ts-node test-email-templates.ts

# Test payment adapter
npx ts-node test-payment-adapter.ts
```

All tests should pass ✅

## Common Commands

```bash
# Development (with auto-reload)
npm run dev

# Build TypeScript
npm run build

# Start production server
npm start

# Test environment variables
node test-env-loading.js

# Test Flutterwave config
npx ts-node test-payment-adapter.ts
```

## Troubleshooting

If you see: **"FLUTTERWAVE_SECRET_KEY is not configured"**

1. Stop the server (Ctrl+C)
2. Run: `node test-env-loading.js`
3. If any variables show ❌, update your `.env` file
4. Restart: `npm run dev`

See [TROUBLESHOOTING_ENV_ISSUES.md](./TROUBLESHOOTING_ENV_ISSUES.md) for detailed help.

## Next Steps

1. ✅ Get webhook secret from Flutterwave dashboard
2. ✅ Update `.env` with the webhook secret
3. ✅ Restart the server
4. ✅ Test payment flow
5. ✅ Configure webhook URL in Flutterwave dashboard

## Important Notes

- **Always use `test` mode** during development
- **Never commit `.env`** to version control
- **Restart server** after changing `.env`
- **Use live keys** only in production

## Support

- [Flutterwave Credentials Guide](./FLUTTERWAVE_CREDENTIALS_GUIDE.md)
- [Troubleshooting Guide](./TROUBLESHOOTING_ENV_ISSUES.md)
- [Environment Variables](./ENVIRONMENT_VARIABLES.md)

---

**Ready to go!** 🚀

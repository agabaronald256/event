# Evince Events

Evince Events is an event discovery and ticketing platform, starting in Uganda. The current app uses a Vite/React frontend, an Express/TypeScript API, PostgreSQL, app-managed sessions, and Flutterwave for payments.

## Main features

- Public event discovery, search, category pages, and event details
- Agency event creation and management, ticket scanning, and analytics
- Attendee checkout, free registration, digital tickets, and QR codes
- Owner administration, agency approval, subscriptions, payouts, and monitoring
- Email notifications and Flutterwave payment initiation and verification

## Stack

- Frontend: React 19, TypeScript, Vite, React Router, TanStack Query, Tailwind CSS
- Backend: Node.js, Express, TypeScript, PostgreSQL (`pg`)
- Authentication: scrypt password hashes, HMAC signed sessions, httpOnly cookies
- Payments: Flutterwave adapter

## Local setup

Prerequisites: Node.js 20+, npm, and PostgreSQL 14+.

1. Create a PostgreSQL database, for example `evince_events`.
2. Copy `backend/.env.example` to `backend/.env`. Set `DATABASE_URL`, a random `JWT_SECRET` of at least 32 characters, and the email and Flutterwave settings you want to use. Set `PGSSL=true` when your PostgreSQL provider requires TLS.
3. Install and initialize the backend:

   ```powershell
   cd backend
   npm install
   npm run db:migrate
   $env:OWNER_EMAIL = "owner@example.com"
   $env:OWNER_PASSWORD = "use-a-long-unique-password"
   npm run setup
   Remove-Item Env:OWNER_EMAIL, Env:OWNER_PASSWORD
   ```

   The setup command creates only the first owner account. It does not add demo users or events.

4. In another terminal, install and start the frontend:

   ```powershell
   cd frontend
   npm install
   npm run dev
   ```

5. Start the API in a backend terminal:

   ```powershell
   cd backend
   npm run dev
   ```

The frontend runs on `http://localhost:3000` and proxies `/api` to the API on `http://localhost:5000`.

## Configuration

The API reads its configuration from `backend/.env` or the deployment environment. Required values are:

```env
DATABASE_URL=postgresql://user:password@localhost:5432/evince_events
JWT_SECRET=replace-with-at-least-32-random-characters
FRONTEND_URL=http://localhost:3000
```

Flutterwave settings are required to take payments. SMTP settings are required for account verification, password resets, and ticket emails. Keep database credentials, JWT secrets, and Flutterwave secret keys out of frontend variables and source control.

## Database migrations

Run `cd backend && npm run db:migrate` to apply numbered SQL migrations. The runner records completed files in `schema_migrations` and wraps each migration in a PostgreSQL transaction. Migrations do not create sample accounts or events.

See [PostgreSQL setup](docs/POSTGRES_SETUP.md) and the [deployment guide](docs/DEPLOYMENT_GUIDE.md) for environment-specific instructions.

## API groups

- `/api/auth` — registration, login, profile, email verification, password reset
- `/api/events` — discovery and organizer event management
- `/api/free-events` — free event registration
- `/api/payments` — payment initiation, verification, refunds, and webhook
- `/api/tickets` — attendee tickets, downloads, and organizer scanning
- `/api/analytics`, `/api/subscriptions`, `/api/payouts`, `/api/monitoring`
- `/api/health` — API and PostgreSQL readiness

## Project layout

```text
frontend/       React app, browser tests, and Vite configuration
backend/src/    Express API, services, and PostgreSQL query layer
backend/migrations/  PostgreSQL schema and function migrations
docs/           Design and operational documentation
```

## Current limitations

- Existing backend property tests still target the retired MongoDB model layer and need to be rewritten for PostgreSQL before they can validate the current services.
- A production database migration requires moving existing Supabase data into PostgreSQL and reconciling user passwords. Supabase password hashes cannot be reused by this app; existing users will need password resets or another explicit credential migration process.
- Real payment, email, payout, and hosting configuration must be supplied and verified in the target environment.

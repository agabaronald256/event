# Backend quick start

## Requirements

- Node.js 20+
- PostgreSQL 14+
- Flutterwave test credentials for payment initiation

## Configure PostgreSQL and API secrets

Copy `.env.example` to `.env`, then set:

```env
DATABASE_URL=postgresql://evince:password@localhost:5432/evince_events
JWT_SECRET=replace-with-at-least-32-random-characters
FRONTEND_URL=http://localhost:3000
```

Set `PGSSL=true` for a hosted PostgreSQL connection that requires TLS. Add Flutterwave keys to try payments and SMTP settings to send account and ticket emails.

## Install and initialize

```powershell
npm ci
npm run db:migrate
$env:OWNER_EMAIL = "owner@example.com"
$env:OWNER_PASSWORD = "use-a-long-unique-password"
npm run setup
Remove-Item Env:OWNER_EMAIL, Env:OWNER_PASSWORD
npm run dev
```

The API starts at `http://localhost:5000`. Check `/api/health` for API and database readiness.

## Local demo events

To populate a local database with two image-backed sample events in each platform category, run:

```powershell
npm run db:migrate
npm run seed:demo-events
```

The seed is safe to rerun, uses remote Unsplash event photos, and refuses production or non-local database targets.

## Production

Build with `npm run build` and start with `npm start`. Run `npm run db:migrate` once as a controlled deployment step before the API starts using a new schema. Do not put migrations in each web process's startup command.

The migrations create schema only. They do not copy Supabase data or seed demo users. Read [PostgreSQL setup](../docs/POSTGRES_SETUP.md) before switching an existing deployment.

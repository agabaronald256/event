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

### Optional production showcase events

For a new Coolify database that should display the image-backed showcase catalog, use a one-time controlled seed deployment. Set `SEED_DEMO_EVENTS=true` in Coolify. If the database has no owner account yet, also set `OWNER_EMAIL` and a unique `OWNER_PASSWORD` of at least 8 characters. The API creates the owner only if none exists, then seeds two published showcase events for each category. The seed is idempotent and only permits the production PostgreSQL service host `postgres`. After the first successful deployment, remove these variables and redeploy; the owner and events remain in PostgreSQL.

These are sample listings. Review their dates, venues, prices, and image rights before treating them as real ticketed events.

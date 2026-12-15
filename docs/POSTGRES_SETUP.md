# PostgreSQL setup

Evince Events now connects to PostgreSQL directly through the Node `pg` driver. The browser must never connect to the database.

## Create a database

For local development, this repository includes a Docker Compose PostgreSQL service. Start it from the repository root:

```powershell
docker compose up -d postgres
```

The database data is kept in the `evince-postgres-data` volume. The frontend and API run with the local Node development servers for hot reload.

For production, create a dedicated database and restricted application role with permission to use its schema. Use separate production credentials in hosted environments.

Example local connection string:

```env
DATABASE_URL=postgresql://evince:your-password@localhost:5432/evince_events
PGSSL=false
```

For hosted PostgreSQL, use the provider's TLS connection string and configure `PGSSL=true` if the provider requires SSL with a verifiable certificate.

The checked-in Compose credentials are for local development only. Do not use them in a hosted environment.

## Apply schema

From the `backend` directory:

```powershell
npm install
npm run db:migrate
```

The migration runner executes `backend/migrations/*.sql` in filename order and records each completed migration in `schema_migrations`. It does not create demo data.

Create the initial owner using environment variables for that one command:

```powershell
$env:OWNER_EMAIL = "owner@example.com"
$env:OWNER_PASSWORD = "use-a-long-unique-password"
npm run setup
Remove-Item Env:OWNER_EMAIL, Env:OWNER_PASSWORD
```

The password must be at least eight characters. The app stores a scrypt password hash in `user_credentials`; it does not store plaintext passwords.

Start the API and frontend in separate terminals from the repository root:

```powershell
cd backend
npm run dev
```

```powershell
cd frontend
npm run dev -- --host 127.0.0.1
```

Open `http://127.0.0.1:3000`. Local ticket payments remain unavailable until Flutterwave test credentials are configured.

## Moving data from the existing Supabase project

The SQL migrations create the target schema; they do not export or copy existing rows from Supabase. Before switching traffic:

1. Take a database backup and export the application tables from the existing project.
2. Import and reconcile users, events, orders, tickets, subscriptions, payment logs, escrow, and payout records into the new database.
3. Preserve UUID primary and foreign keys and verify JSONB fields and enum values.
4. Do not import Supabase Auth password hashes into `user_credentials`. They are managed by Supabase Auth and are not compatible with the new scrypt format. Send password reset links to existing users or design and validate a separate credential migration.
5. Reconcile completed payments and issued tickets against Flutterwave records before enabling the new API.
6. Point the API's `DATABASE_URL` at the new database only after the imported data and counts reconcile.

The repository does not currently contain a live data export or an import script, and no data has been moved by this code change.

## Backups and access

- Keep the database private to the API and migration runner.
- Use separate database credentials for application runtime and schema migration where the host supports it.
- Set automated backups and test a restore before switching production traffic.
- Keep `DATABASE_URL`, `JWT_SECRET`, and payment secrets in the hosting provider's secret store.

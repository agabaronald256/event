# Deployment guide

## Architecture

- Frontend: Vite static build deployed to Vercel
- API: Express service deployed to Render or Railway
- Database: private PostgreSQL instance
- Payments: Flutterwave
- Email: SMTP provider

The application is not production ready until the existing Supabase data has been imported and reconciled. See [PostgreSQL setup](POSTGRES_SETUP.md).

## API environment

Configure these values in the API host's secret/environment settings:

```env
NODE_ENV=production
PORT=<provided by host>
DATABASE_URL=<private PostgreSQL connection string>
PGSSL=true
JWT_SECRET=<at least 32 random characters>
FRONTEND_URL=https://<frontend-domain>
API_URL=https://<api-domain>
FLUTTERWAVE_PUBLIC_KEY=<public key>
FLUTTERWAVE_SECRET_KEY=<secret key>
FLUTTERWAVE_WEBHOOK_SECRET=<webhook secret hash>
FLUTTERWAVE_MODE=live
SMTP_HOST=<smtp host>
SMTP_PORT=587
SMTP_EMAIL=<smtp account>
SMTP_PASSWORD=<smtp password>
FROM_NAME=Evince Events
FROM_EMAIL=<verified sender>
```

Do not place `DATABASE_URL`, `JWT_SECRET`, SMTP credentials, or Flutterwave secret keys in frontend variables. Vite embeds `VITE_*` values into browser code.

## Database rollout

1. Provision a private PostgreSQL database and app credentials.
2. Back up and export existing Supabase application tables.
3. Import and reconcile existing data. Existing Supabase Auth password hashes cannot be reused directly; prepare password resets for imported users.
4. Apply schema changes once, before routing traffic:

   ```powershell
   cd backend
   npm ci
   $env:DATABASE_URL = "<migration connection string>"
   $env:PGSSL = "true"
   npm run db:migrate
   ```

5. Verify row counts, foreign keys, order totals, issued tickets, and payment records against the source backup.
6. Create the first owner using `OWNER_EMAIL` and `OWNER_PASSWORD` with `npm run setup`.
7. Configure the API host's `DATABASE_URL` and secrets.

The schema runner is repeatable and tracks each numbered SQL file in `schema_migrations`. Do not run it against production until the backup and import are ready.

## API host

For Render, use the included `backend/render.yaml` with root directory `backend`, build command `npm install && npm run build`, and start command `npm start`. Add all required secrets and set `DATABASE_URL` to the private PostgreSQL address. Health checks use `/api/health`.

For Railway, use the `backend/railway.json` settings. Set the project root directory to `backend`, add the same environment variables, and use a private PostgreSQL connection.

Apply database migrations as a controlled one-time step before the new API begins serving production requests. Do not put `npm run db:migrate` in every web service start command when multiple instances may start together.

## Frontend host

Deploy from the repository root using the checked-in `vercel.json`. It builds `frontend/` with Vite, publishes `frontend/dist`, and rewrites browser routes to `index.html`.

Set the API's `FRONTEND_URL` to the final HTTPS origin. The API's CORS allowlist is exact, so the scheme, host, and port must match the browser origin.

For a split Vercel project rooted directly at `frontend/`, use the frontend's Vite defaults instead of the repository-root `vercel.json`: build command `npm run build`, output directory `dist`, and an SPA rewrite to `/index.html`.

## Flutterwave

- Use test mode and test keys before enabling live mode.
- Configure the provider webhook URL as `https://<api-domain>/api/payments/webhook/flutterwave`.
- Set the webhook secret hash in `FLUTTERWAVE_WEBHOOK_SECRET`.
- Confirm a payment through the API callback and webhook paths, then confirm there is one order, one set of tickets, one inventory change, and one escrow entry.
- Confirm refund handling and webhook retries with provider test transactions before enabling live payments.

## Go-live checklist

- Source data is backed up, imported, and reconciled.
- Password-reset communication is ready for imported users.
- Database and app secrets are set only in host secret stores.
- PostgreSQL backups and restore procedure are in place.
- API health endpoint reports PostgreSQL as connected.
- Exact frontend CORS origin is configured.
- Flutterwave test flow, webhook retries, ticket issuance, inventory, and refunds are reconciled.
- Staging checkout and organizer payout records reconcile before live mode is enabled.

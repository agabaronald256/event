# Deploy Evince Events with Coolify

This production stack is separate from the root `compose.yaml`, which is for local PostgreSQL development. It runs PostgreSQL, the API, and the static web app in one Coolify Compose resource. PostgreSQL is private to the Compose network; the web service is the only service that should receive a public domain.

## Coolify resource settings

- Connect the `event` repository and select the intended branch.
- Set the Compose file path to `compose.coolify.yaml`.
- Set the web service's public domain to `https://your-domain.example` and target port `8080`.
- Do not publish the PostgreSQL or API ports directly.

## Required Coolify environment variables

Set these as resource environment variables in Coolify. Generate secrets locally; do not commit them.

| Variable | Value |
| --- | --- |
| `APP_URL` | Public HTTPS URL assigned to the `web` service |
| `POSTGRES_DB` | `evince_events` |
| `POSTGRES_USER` | A dedicated database user, for example `evince` |
| `POSTGRES_PASSWORD` | Long random alphanumeric value (the Compose-generated URL must remain valid) |
| `JWT_SECRET` | Random value of at least 32 characters |

Optional payment variables are `FLUTTERWAVE_MODE`, `FLUTTERWAVE_PUBLIC_KEY`, `FLUTTERWAVE_SECRET_KEY`, `FLUTTERWAVE_ENCRYPTION_KEY`, and `FLUTTERWAVE_WEBHOOK_SECRET`. The stack defaults to Flutterwave test mode. Add SMTP credentials if account verification and transactional email should be enabled.

## Startup behavior

The API waits for PostgreSQL health, applies numbered SQL migrations once using `schema_migrations`, and then starts. PostgreSQL data, user uploads, and application logs use separate named volumes. The frontend serves the SPA and proxies `/api`, `/socket.io`, and `/uploads` to the internal API.

Deploy to an empty production database or review the target database and create a backup before reusing it. Do not attach this stack to an existing PostgreSQL volume until its contents have been identified. Demo event seeding and owner account setup are separate steps; do not seed production until the intended account and event data are confirmed.

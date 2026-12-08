# SalonPulse API

Multi-tenant, authenticated API for SalonPulse. Built with Hono and TypeScript, runs on
Node locally and on Vercel's free Hobby plan, with free Neon PostgreSQL in production.

## What it implements

- Owner / manager / stylist / client accounts
- One tenant per salon, with every query scoped by the salon in the signed-in token
- JWT sessions (12-hour expiry) and scrypt password hashing
- Role checks on every staff, user-management, audit, backup and payment route
- Stylists get a redacted workspace and cannot access Settings, Team, Reports, Payroll,
  Marketing, Memberships or Gift Cards
- Client accounts can only read their own portal data
- Audit log for login, workspace changes, account creation, backups and payments
- Manual server snapshots plus a daily protected backup cron
- Stripe Checkout for card payments; card data never reaches SalonPulse
- Managed PostgreSQL encryption at rest and TLS in transit through Neon
- CORS allow-list, secure headers, request body limit, hashed passwords

## Local development

```bash
cd server
npm install
cp .env.example .env
npm run db:migrate
npm run dev
```

The API runs on <http://localhost:4001>. With no `DATABASE_URL`, it uses an embedded
Postgres-compatible PGlite database in `server/.data/`, so local development needs no
database account.

```bash
node scripts/smoke.mjs
```

## Free production deployment

### 1. Create a free Neon Postgres database

1. Sign up at <https://neon.tech> (free tier).
2. Create a project, for example `salonpulse`.
3. Copy the **pooled** connection string. It looks like:
   `postgresql://user:password@ep-xxx-pooler.region.aws.neon.tech/neondb?sslmode=require`
4. In Neon's SQL Editor, paste and run
   [`migrations/0001_init.sql`](migrations/0001_init.sql).

### 2. Deploy the API to Vercel for free

1. Sign up at <https://vercel.com> with GitHub (free Hobby plan).
2. **Add New → Project → Import** `zeeshanshaikh95/salonpulse`.
3. Set **Root Directory** to `server`.
4. Add these Environment Variables:

| Variable | Value |
|---|---|
| `DATABASE_URL` | Neon pooled connection string |
| `JWT_SECRET` | 32+ random characters |
| `APP_ORIGIN` | `https://salon.zstech.space,https://zeeshanshaikh95.github.io` |
| `CRON_SECRET` | another random 32+ character secret |
| `STRIPE_SECRET_KEY` | `sk_test_...` or production `sk_live_...` |
| `STRIPE_WEBHOOK_SECRET` | `whsec_...` from the Stripe webhook |

Generate secrets with:

```powershell
-join ((48..57) + (65..90) + (97..122) | Get-Random -Count 48 | ForEach-Object {[char]$_})
```

5. Deploy. The API is at `https://<project>.vercel.app`. Test
   `https://<project>.vercel.app/api/health`.

`vercel.json` registers a daily cron at 03:00 UTC for `/api/internal/backup`. Vercel
automatically sends `Authorization: Bearer $CRON_SECRET` to that route.

### 3. Connect Stripe (free test mode)

1. Create a free Stripe account and stay in **Test mode**.
2. Copy the **Secret key** into `STRIPE_SECRET_KEY` in Vercel.
3. Add a webhook endpoint:
   `https://<project>.vercel.app/api/stripe/webhook`
4. Subscribe to `checkout.session.completed`.
5. Copy the signing secret into `STRIPE_WEBHOOK_SECRET`.
6. Redeploy if you changed environment variables.

No card numbers are ever stored. The database only stores the Stripe session ID,
payment intent, amount, currency, status and description.

### 4. Point the frontend at the API

In the GitHub repository:

**Settings → Secrets and variables → Actions → Variables → New repository variable**

- Name: `VITE_API_BASE_URL`
- Value: `https://<project>.vercel.app`
- No trailing slash, no `/api`

Then re-run **Deploy SalonPulse to GitHub Pages** from the Actions tab. The frontend
switches from demo mode to real authentication. Until this variable is set, the site
stays in safe browser-only demo mode.

## Routes

| Method | Route | Access |
|---|---|---|
| POST | `/api/auth/register` | Public — creates salon + owner |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/me` | Signed in |
| GET/PUT | `/api/workspace` | Owner, manager, stylist |
| GET | `/api/client/portal` | Client only |
| GET/POST | `/api/users` | Owner, manager |
| PATCH | `/api/users/:id` | Owner, manager |
| GET | `/api/audit` | Owner, manager |
| GET/POST | `/api/backups` | Owner, manager |
| GET | `/api/backups/:id` | Owner, manager |
| POST | `/api/stripe/checkout` | Owner, manager |
| POST | `/api/stripe/webhook` | Stripe signature |
| GET/POST | `/api/internal/backup` | Cron secret |
| GET | `/api/health` | Public |

## Security notes

- Passwords use scrypt with per-password salts; they are never stored in plain text.
- Tenant ID comes from the signed JWT, never from request input.
- Neon provides encryption at rest and requires TLS for connections.
- The Stripe secret key lives only in server environment variables.
- Audit logs record actor, role, action, entity, IP and timestamp.
- The API does not store card data, CVCs or full payment instrument numbers.
- For a large public launch, add durable rate limiting and email verification before
  opening self-signup.

## Free-tier limits

The combination below is genuinely free to start:

- **Neon free:** 0.5 GB storage, autosuspend
- **Vercel Hobby:** 100 GB bandwidth, serverless execution, daily cron
- **Stripe:** no monthly fee; standard per-transaction fees only after a successful charge
- **GitHub Pages:** static frontend hosting

Upgrade only when usage grows. No paid service is required for the current architecture.

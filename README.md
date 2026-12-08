# SalonPulse

**The operating system for modern salons** — a complete, interactive salon-management
workspace built for `salon.zstech.space`.

SalonPulse is a product experience for salon owners and their teams: online booking,
a live calendar, front desk queues, POS, clienteling, memberships, marketing, inventory,
payroll, reporting and a branded client portal. It is deliberately **AI-free** — every
automation is a visible rule you create, preview and control.

> The frontend runs as a browser-only demo until `VITE_API_BASE_URL` is set.
> The production-ready API, authentication, multi-tenant Postgres schema, RBAC,
> audit logs, scheduled backups and Stripe integration live in
> [`server/`](server/README.md). That is the free Neon + Vercel stack.

> This is a polished front-end foundation and a real backend implementation. The
> browser demo needs no account; the authenticated cloud workspace needs a free Neon
> database and Vercel API deployment (see the server guide).

---

## Run it

```bash
cd salonpulse
npm install
npm run dev
```

Open <http://localhost:5180>.

```bash
npm run build     # type-check + production build to dist/
npm run preview   # preview the production build on http://localhost:4180
```

## Easy by design

SalonPulse is built to be usable on a busy Saturday by someone who has never opened
salon software before:

- A **four-step welcome tour** on first visit explains the home screen, the menu, the
  coral **New** button and the backup system.
- A permanent **Help & guide** button gives one-click common tasks, a plain-language
  glossary and backup/restore tools.
- Navigation and page labels use plain words — **Home**, **Checkout**, **Services**,
  **Stock** — while every advanced feature remains available.
- Plain explanations sit beside technical ideas: “chairs booked” instead of “utilisation”,
  “sales from messages” instead of “attributed revenue”, and so on.

## Backup & restore

The workspace saves automatically in the browser. When a user uses **Sign out** or
**Back to site**, SalonPulse immediately downloads:

```text
salonpulse-workspace-YYYY-MM-DD-HHMM.salonpulse.json
```

That file contains the complete workspace: clients, appointments, team, services,
products, campaigns, memberships, gift cards, queue, tasks, notifications and
transactions. The exit screen explains how to restore it.

To restore, open the login page and choose **Coming back with a backup? → Restore**, or
use **Settings → Data → Open a backup**, or **Help & guide → Restore a saved file**.
Duplicate downloads and restores are always available from the footer and the user menu.

The backup is a plain JSON file, so it is portable and does not depend on this browser.

## User management

The owner creates the first account through **`/signup`**. That creates a salon and its owner
in PostgreSQL. From **Settings → Team & access**, the owner or a manager can add:

- **Managers** — full salon operations, cannot change the owner
- **Stylists** — calendar, front desk, clients, checkout, services and stock only
- **Clients** — linked to one client record, sign in to the client portal only

Every login is scoped to one salon. Tenant access comes from the signed JWT, never from a
client-supplied salon ID. Passwords are stored as salted scrypt hashes; audit entries record
who changed what.

For email invitations, verification and password reset, add a free transactional email
provider such as Resend and a short-lived token table. The current version creates accounts
with a temporary password chosen by the owner.

## Cloud mode

When `VITE_API_BASE_URL` is configured at build time, the login screen switches from
demo-only to real authentication and the workspace syncs to the API.

- **Accounts:** owner, manager, stylist and client logins
- **Database:** free Neon PostgreSQL, one tenant per salon
- **API:** Hono on Vercel serverless functions, every query scoped by the JWT salon
- **Permissions:** backend role checks plus role-aware navigation. Stylists cannot
  access Settings, Team, Reports, Payroll, Marketing, Memberships or Gift Cards; client
  accounts can only open their own portal
- **Passwords:** scrypt with per-user salts
- **Transport/at rest:** HTTPS and Neon encryption at rest
- **Audit:** login, workspace, client, payment, account and backup events
- **Backups:** downloadable JSON, manual server snapshots and a daily Vercel cron
- **Payments:** Stripe Checkout, with only the session ID, amount and status stored

Full free-tier setup: [`server/README.md`](server/README.md).

```bash
cd server
npm install
npm run db:migrate
npm run dev
```

The API runs on `http://localhost:4001`; set `VITE_API_BASE_URL=http://localhost:4001`
to make the frontend use it locally.


---

## Routes

| Route                 | Experience                                                                 |
| --------------------- | -------------------------------------------------------------------------- |
| `/`                   | Product marketing site, feature tour, pricing, stories and demo request     |
| `/login`              | Sign-in experience with one-click demo access                              |
| `/signup`             | Create a salon and owner account (cloud API connection required)            |
| `/app`                | Owner overview: live pulse, KPIs, revenue, service mix, team, tasks         |
| `/app/calendar`       | Day / week scheduling, staff columns, check-in, appointment drawer         |
| `/app/front-desk`     | Live queue, arrivals, room and resource status                             |
| `/app/clients`        | Client CRM with segments, profiles, timeline, notes and photos              |
| `/app/pos`            | Service + product catalog, ticket, tips, discounts and payment flow         |
| `/app/services`       | Service menu, online availability, margins and performance                  |
| `/app/team`           | Team cards, clock-in/out, weekly rota, commissions and team notes           |
| `/app/inventory`      | Retail / back-bar stock, reorder points, receiving and purchase orders      |
| `/app/marketing`      | Campaigns, audiences, automations and reputation management                 |
| `/app/memberships`    | Recurring plans, member billing, packages and prepaid credits               |
| `/app/gift-cards`     | Gift card designer, issue flow and balance ledger                           |
| `/app/reports`        | Revenue, category mix, staff performance, retention cohorts and locations   |
| `/app/payroll`        | Pay period, time clock, commissions, tips and a reviewable pay run          |
| `/app/settings`       | Business, location, booking, payment, notification and access settings      |
| `/book`               | Branded 4-step client booking flow with confirmation                        |
| `/portal`             | Branded client portal: visits, rewards, membership, gift cards and rebooking |

---

## Feature coverage

- **Scheduling:** multi-staff day grid, week view, waitlist, deposits, gaps, buffers
- **Front desk:** queue, walk-ins, check-in, seating, room resources, arrivals
- **Payments:** POS, tips, discounts, split payments, cash / card / gift card, receipts
- **CRM:** segments, visit history, formulas, preferences, photos, loyalty, memberships
- **Growth:** campaigns, audiences, visible automation rules, review requests, reputation
- **Recurring revenue:** memberships, packages, credits, gift cards and billing runs
- **Operations:** inventory, purchase orders, stock receiving, payroll, commissions, rota
- **Insights:** revenue, service mix, staff performance, retention cohorts, locations
- **Multi-location:** location switcher, shared client book and per-location settings
- **Client-facing:** marketing site, branded booking page, client portal, demo request
- **AI-free:** no model training, no black-box recommendations, no AI copy generation

---

## Design system

- **Display:** Instrument Serif
- **UI:** Manrope Variable
- **Palette:** warm paper `#fbf8f2`, ink `#14110f`, pulse coral `#f0523b`, lime `#d8f273`,
  teal `#2f7d6d`, plum `#7c63b0`
- **Interaction:** command palette (`Ctrl/Cmd + K`), quick actions, drawer records,
  toast confirmations, responsive sidebar, mobile-first layouts

---

## Deploy to `salon.zstech.space`

The app is deployed automatically from this repository through **GitHub Actions → GitHub Pages**.

- Repository: <https://github.com/zeeshanshaikh95/salonpulse>
- Workflow: [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml)
- Build: `npm ci && npm run build`, published from `dist/`
- Pages custom domain: `salon.zstech.space`
- HTTPS: enable **Enforce HTTPS** in GitHub Pages settings once the certificate is ready

### Spaceship DNS

In Spaceship → **Domain Manager** → `zstech.space` → **DNS / Advanced DNS**, add:

| Type  | Host  | Value                      | TTL  |
| ----- | ----- | -------------------------- | ---- |
| CNAME | salon | `zeeshanshaikh95.github.io` | 1h   |

Remove any conflicting `salon` A/AAAA/CNAME records. Do not add a path. DNS can take
5–60 minutes to propagate. GitHub will then issue the HTTPS certificate automatically.
If GitHub shows a verification challenge, add the exact TXT record it displays.

The site is served at the domain root, so `VITE_BASE` stays `/`.

### Alternative hosts

`vercel.json` and `netlify.toml` are included if you prefer to move later. They require
the same `dist/` build and sets of SPA rewrites.

---

## Connecting a real backend

The data layer is intentionally isolated in `src/store.tsx`. Replace the seed arrays in
`src/data.ts` with API queries and map the store actions to your endpoints. Suggested
services: auth, appointments, clients, services, products, payments, campaigns, memberships,
gift cards, payroll and reporting. The UI already models optimistic updates and local
persistence, so the transition can be incremental.

---

## QA tooling

The `scripts/` folder includes the checks used while building:

```bash
node scripts/capture.mjs         # desktop + mobile screenshots in .shots/
node scripts/capture-mobile.mjs
node scripts/capture-help.mjs    # welcome tour, help drawer and exit backup screen
node scripts/qa-backup.mjs       # download, sign-out, restore and reload check
```

`puppeteer-core` uses your installed Chrome; it does not download a browser.

---

Built by **ZSTech** · [salon.zstech.space](https://salon.zstech.space)

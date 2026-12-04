# SalonPulse

**The operating system for modern salons** — a complete, interactive salon-management
workspace built for `salon.zstech.space`.

SalonPulse is a product experience for salon owners and their teams: online booking,
a live calendar, front desk queues, POS, clienteling, memberships, marketing, inventory,
payroll, reporting and a branded client portal. It is deliberately **AI-free** — every
automation is a visible rule you create, preview and control.

> This repository contains the full interactive product demo. Data is stored in the
> browser (`localStorage`) so every flow works without an account or backend. It is a
> polished front-end foundation, ready to connect to a production API.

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

---

## Routes

| Route                 | Experience                                                                 |
| --------------------- | -------------------------------------------------------------------------- |
| `/`                   | Product marketing site, feature tour, pricing, stories and demo request     |
| `/login`              | Sign-in experience with one-click demo access                              |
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

The app is a static SPA. Build with `npm run build`, then deploy the `dist/` folder
and rewrite all requests to `index.html`.

### Vercel

`vercel.json` is included. Import the `salonpulse` folder as the project root, then add
the custom domain `salon.zstech.space` in Project → Settings → Domains.

### Netlify

`netlify.toml` and `public/_redirects` are included. Set the project root to `salonpulse`,
or deploy manually:

```bash
npm run build
npx netlify deploy --prod --dir=dist
```

Then add `salon.zstech.space` under Domain management.

### GitHub Pages

`public/CNAME` contains `salon.zstech.space`. Build and publish `dist/` to the `gh-pages`
branch or Pages environment, then set the custom domain in repository settings. Because the
site is a client-side SPA, use a 404 fallback to `index.html` if the host does not support
rewrites.

### DNS

At your DNS provider, point the domain to your host:

- `CNAME` record: `salon` → the host-provided target (for example `cname.vercel-dns.com`)
- or the A/ALIAS records specified by Vercel/Netlify/GitHub Pages

TLS is provisioned automatically by the host once DNS resolves.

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

# Champions Courier — Web Platform

A complete, responsive, multi-page courier & logistics platform for Champions Courier
(Nandi County · Kapsabet · Nandi Hills · Eldoret · Kisumu), built from the original
UI designs, wireframes and ERD supplied in the project brief.

## Branding

The site now uses the official Champions Courier logo (`assets/img/`):
- `logo-mark.png` — cropped, transparent-background emblem, used as the small logo icon
  in the public nav, the driver/customer/admin sidebars, the footer, all six auth screens,
  and as the site favicon.
- `logo-full.png` — the full lockup (emblem + wordmark + tagline), featured on the login
  and register screens.

The color palette (`assets/css/base.css` `:root`) was re-tuned to match the logo: the old
placeholder blue/orange was replaced with the logo's navy locator-pin blue (`--royal`) and
gold/bronze trophy tone (`--orange`/`--gold`). Because every component is built on these
CSS variables, this one change re-themes all 40 pages consistently — no per-page edits
were needed beyond swapping the logo image itself.

## ⚠️ A note on tech stack

The brief asked for Next.js + TypeScript + Tailwind + shadcn/ui. This build was produced
inside an **offline sandbox with no package-manager access**, so a hand-written Next.js
project could not be installed or verified — there was a real risk of shipping code that
doesn't compile. Instead, this is a **static HTML5 / CSS3 / vanilla JavaScript** build that:

- implements every page and flow from the brief,
- is 100% dependency-free (aside from Google Fonts and the Lucide icon CDN, both loaded
  by the browser at runtime — nothing is required to install locally),
- runs by simply opening `index.html`, or via any static file server,
- was checked in-sandbox for broken links and JavaScript syntax errors across all 39 pages.

If you want this ported to Next.js/React/Tailwind/shadcn, the component boundaries below
(design tokens, shared layout, mock data layer) map cleanly onto that stack — see
**Porting to Next.js** at the bottom.

## Running it

No build step. Options:
1. Open `index.html` directly in a browser, **or**
2. Serve it locally (recommended, avoids any `file://` quirks):
   ```bash
   npx serve .
   # or
   python3 -m http.server 8080
   ```
3. Deploy the folder as-is to Netlify, Vercel (static), GitHub Pages, or any static host.

## Demo accounts / data

There's no real backend — `assets/js/data.js` is a mock data layer seeded with realistic
drivers, customers, shipments, and notifications, matching the entities in
`champions-courier-erd.md`. It persists new bookings, proof-of-delivery records, and
session state to `localStorage` so the demo feels alive across page loads.

- **Login (any password ≥ chars works — it's a demo):** pick "Customer" or "Driver" on
  the login screen and submit. Customer → `/dashboard`, Driver → `/driver`.
- **Sample tracking codes:** `CC-8823401` … `CC-8823408` (try them on `track.html`).
- The **Admin console** (`/admin`) isn't gated behind login in this demo — open it directly.

## Project structure

```
├── index.html                  Public homepage
├── about.html, features.html, pricing.html, how-it-works.html,
│   faq.html, contact.html, privacy.html, terms.html
├── book.html                   4-step booking flow with live quote engine
├── track.html                  Live tracking lookup + timeline
├── auth/
│   ├── login.html, register.html, forgot-password.html,
│   │   reset-password.html, verify-email.html, profile-setup.html
├── dashboard/                  Customer portal
│   ├── index.html (overview), bookings.html, orders.html,
│   │   notifications.html, wallet.html, invoices.html,
│   │   settings.html, support.html, profile.html
├── driver/                     Driver portal
│   ├── index.html (dashboard), jobs.html (today's jobs),
│   │   job-detail.html (navigation + proof-of-delivery),
│   │   earnings.html, notifications.html, profile.html, settings.html
├── admin/                      Admin console
│   ├── index.html (analytics), orders.html, drivers.html,
│   │   customers.html, payments.html, settings.html
└── assets/
    ├── css/
    │   ├── base.css            Design tokens + core component library
    │   │                       (buttons, cards, forms, tables, modals,
    │   │                        toasts, badges, tabs, pagination…)
    │   ├── shell.css            Sidebar/topbar app-shell for the 3 portals
    │   ├── public.css           Marketing site (nav, footer, hero, sections)
    │   └── auth.css              Auth screens
    └── js/
        ├── data.js               Mock data layer + localStorage persistence
        ├── layout.js              Injects sidebars/topbars/nav/footer (DRY)
        └── app.js                 Toasts, theming, form validation, modals,
                                    mobile nav, dropdowns

Total: 40 HTML pages, 4 CSS modules, 3 JS modules.
```

## What's implemented

- **Design system**: buttons, cards, badges, inputs w/ validation states, tables,
  modals/drawers, toasts, skeleton-ready CSS, empty states, tabs, pagination, avatars,
  breadcrumbs, progress bars — all built on shared CSS variables (`base.css`), including
  a working **dark mode** toggle.
- **Public site**: Home, About, Features, Pricing, How it Works, FAQ, Contact, Privacy,
  Terms — all responsive, all sharing one nav/footer via `layout.js`.
- **Booking flow**: 4-step form (service → route → package → payment) with a live pricing
  engine (`CC.quote()`), confirmation screen, and a real tracking code that immediately
  becomes searchable on the Track page.
- **Tracking**: search by code, live timeline, driver info, package details.
- **Auth**: login (role picker), register (role picker + password strength meter),
  forgot/reset password, email verification, profile setup — all with client-side
  validation, loading states and toasts.
- **Customer dashboard**: overview with live stats, bookings, orders (filter/sort/
  paginate), notifications, wallet (top-up/withdraw/add card modals + transaction
  history), invoices, settings (notification toggles, dark mode, password), support
  (ticket form), profile.
- **Driver portal**: dashboard with online/offline toggle, today's jobs (full job cards:
  customer, pickup/dropoff, package, weight, distance, earnings, deadline, notes, call/
  navigate/mark-picked-up actions), job detail with **Google Maps / Apple Maps deep
  links**, an in-app route preview, ETA/distance, and a full **proof-of-delivery
  workflow** (multi-photo capture via camera or upload, an actual drawable HTML5 canvas
  signature pad, recipient name/notes, GPS coordinates via the Geolocation API,
  timestamp, and a confirmation screen) — plus earnings (daily/weekly/monthly + history),
  notifications, profile (vehicle/license), settings.
- **Admin console**: analytics (KPIs, 7-day order chart, status donut, top drivers),
  orders (search/filter/paginate), drivers (fleet table + add-driver modal), customers,
  payments (revenue/payouts/refunds + transaction table), settings (general config, role
  management, audit log) via tabs.
- **Accessibility**: skip-to-content link, semantic headings, visible focus states,
  labelled form fields with live error messaging, sufficient color contrast, keyboard-
  operable nav/modals.
- **Responsive**: mobile-first breakpoints across marketing pages, booking/tracking, and
  all three app shells (collapsible sidebar with scrim on mobile).

## Mock "backend"

`assets/js/data.js` exposes a small `CC` API used by every page:

```js
CC.TOWNS, CC.DRIVERS, CC.CUSTOMERS, CC.NOTIFICATIONS
CC.quote({distanceKm, speed, vehicle, weightKg})   // pricing engine
CC.distanceBetween(townA, townB)
CC.allShipments() / CC.findShipment(code) / CC.addShipment(shipment)
CC.getSession() / CC.setSession() / CC.clearSession()
CC.getDriverAvailability(id) / CC.setDriverAvailability(id, bool)
CC.getPodRecords() / CC.savePod(shipmentId, record)
```

Swapping this for a real backend means replacing the bodies of these functions with
`fetch()` calls to your API — no page markup needs to change.

## Porting to Next.js / React / Tailwind / shadcn

If/when you have package-manager access, the fastest path is:

1. `npx create-next-app@latest --typescript --tailwind --app`
2. Move `assets/css/*.css` tokens into `tailwind.config.ts` theme extensions (the CSS
   variables in `base.css` map 1:1 onto Tailwind color/spacing tokens).
3. Convert each `assets/js/layout.js` render function into a React component
   (`<CustomerSidebar active="orders" />`, `<DriverSidebar />`, `<AdminSidebar />`,
   `<PublicNav />`, `<PublicFooter />`).
4. Convert `data.js` into a `lib/mock-data.ts` module (or real API routes under
   `app/api/*`), and wrap the pricing/quote logic in a `use-quote.ts` hook.
5. Each `.html` page becomes a `page.tsx` under the matching `app/` route segment —
   the routes below already mirror Next's file-based routing:
   `app/(public)/page.tsx`, `app/book/page.tsx`, `app/track/page.tsx`,
   `app/auth/login/page.tsx`, `app/dashboard/*/page.tsx`, `app/driver/*/page.tsx`,
   `app/admin/*/page.tsx`.
6. Swap the vanilla toast/modal/form logic in `app.js` for shadcn/ui's `Toast`, `Dialog`,
   and `react-hook-form` + `zod`, using the same validation rules already encoded in
   each form's `required`/`minlength`/`data-match` attributes.

## Roadmap (post-MVP)

- Real backend (auth, payments, SMS/email delivery) behind the `CC` mock API surface.
- Live map rendering (Mapbox/Google Maps JS SDK) in place of the static route-preview SVG.
- WebSocket-based live order status instead of localStorage polling.
- Bulk/business booking CSV import, and a dedicated business-account tier.
- Push notifications (service worker) for the driver app.
# champions-courier-webapp-

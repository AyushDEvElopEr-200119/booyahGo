# Nook Partner Hub (frontend design)

Frontend-only Next.js (App Router, TypeScript) design for the Nook partner hub:
dashboard, sign-in / sign-up, and the "list your property" wizard.
There is no backend — forms keep their state in the browser only.

## Run locally

```bash
npm install
npm run dev       # Turbopack dev server + warms up all pages
npm run preview   # production build + start (real speed)
```

Open http://localhost:3000 — it opens the sign-in page. Any username/password takes you to the dashboard (UI only).

## Pages

| Route | Screen |
|---|---|
| `/` | Redirects to `/sign-in` (landing page) |
| `/dashboard` | Dashboard |
| `/pricing/*` | Calendar & pricing (8 pages) |
| `/sign-up` | Three-step partner sign-up. Saves name, email and phone in the browser (`lib/account.ts`), never the password |
| `/about`, `/privacy`, `/faqs` | Sidebar footer pages. The privacy text describes the browser-only version |
| `/properties` | My properties, including ones added through the wizard (kept in this browser's storage) |
| `/properties/[id]` | Everything entered for one added property |
| `/reservations` | Reservations |
| `/property/*` | Property (12 pages) |
| `/inbox/*` | Inbox (3 pages) |
| `/finance/*` | Finance (4 pages) |
| `/sign-in`, `/sign-in/help`, `/sign-up` | Auth screens |
| `/list-property` → … → `/review` | Listing form in 6 sections; step order and checks are in `lib/listing.ts`. Unfinished answers are kept in the browser |

The sidebar pages live in `app/(hub)` and share one in-memory store (`components/hub/HubContext.tsx`), so an edit on one
page shows up on the others until you refresh. Menu entries are in `lib/nav.ts`; sample data, including the fixed
"today" date, is in `lib/hub.ts`.

## Deploy to Vercel

Import this repo in Vercel — it auto-detects Next.js. No environment variables are needed.
Build command `next build`, output handled by Vercel.

## Brand

Colours live at the top of `app/globals.css` (`--green-800` `#0f4a3d`, `--amber` `#d8923a`).
The real logo is in `public/nook-logo.png` (light backgrounds) and `public/nook-logo-light.png` (green backgrounds), used via `components/Logo.tsx`; the brand name is in `lib/brand.ts`.

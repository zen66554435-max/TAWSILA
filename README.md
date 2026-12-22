# TAWSiLA — Syria mobility platform

TAWSiLA is a bilingual Arabic/English ride-booking product foundation for a Syria-first launch. A city becomes bookable only after operating zones, approved pricing, routing coverage and driver supply are configured.

## Stack
- React 18 + TypeScript + Vite
- Supabase Auth, Postgres, PostGIS and Realtime
- Cloudflare Pages for the web client
- A configurable map provider; never display unverified geocoding or routes as real.

## Local development
1. Copy `.env.example` to `.env.local`.
2. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` from the dedicated TAWSiLA Supabase project.
3. Run `npm install`, then `npm run dev`.
4. Run `npm run typecheck` and `npm run build`.

Never put a Supabase secret/service-role key in a Vite environment variable. Every `VITE_*` value is public browser configuration.

## Database setup
Apply migrations in numeric order to a **dedicated TAWSiLA Supabase project**, not to another application's project:
- `0001_initial_schema.sql`
- `0002_secure_ride_workflows.sql`
- `0003_profile_and_driver_security.sql`

Then configure Auth providers and redirect URLs, add only actually-served cities, create approved SYP pricing rules, configure private Storage buckets and policies for driver documents, assign the first administrator through a trusted operation, review Supabase Security Advisor findings and run end-to-end tests with passenger, driver and administrator accounts.

The ride RPCs compute distance and price server-side. The current estimate uses straight-line geodesic distance, not a road route or verified ETA. A routing provider and verified Syria coverage are required before dispatch is presented as operational.

## Cloudflare Pages
- Framework: Vite
- Build command: `npm run build`
- Build output: `dist`
- Node.js: 20+
- Production branch: `main`

Connect GitHub repository `zen66554435-max/TAWSILA`. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in Pages → Settings → Variables and Secrets for both Preview and Production.

## Current implementation boundary
The repository contains the initial booking experience, typed domain models, Supabase client/service scaffolding and database workflow migrations. These migrations are a foundation, not proof of a fully operational dispatch business. Before launch, complete and verify map/routing integration, realtime offers, driver document review, admin operations, notification delivery, legal/privacy content, abuse controls, observability, backups and real-device QA.


## Deployment branch
Cloudflare Pages production deployment is configured to track `feature/production-foundation` while the project is being validated. Merge to `main` only after production readiness review.


## Immersive website

The public-facing TAWSiLA website now uses a six-chapter visual story for passengers and drivers. The app's booking services and backend are kept separate from this brand website experience.

# Production readiness

## Implemented in this branch
- React 18, TypeScript, Vite and Tailwind application foundation.
- Supabase client configured from public browser variables only.
- Initial Postgres/PostGIS schema with RLS policies.
- Canonical workflow migrations: 0002_secure_ride_workflows.sql and 0003_profile_and_driver_security.sql. These add passenger-only profile provisioning, server-calculated fare estimates, atomic ride acceptance, cancellation, progress, cash confirmation, driver application, availability and location RPCs, and profile privilege protection.
- GitHub Actions CI workflow for TypeScript checking and production build.
- Nine upstream engineering references in docs/REFERENCE_REPOSITORIES.md.

## Not yet configured or verified
- Dedicated TAWSiLA Supabase project, public URL/key, migration application, Auth redirect URLs, storage policies, realtime publication and first-admin bootstrap.
- Driver offer dispatch generation and real-time delivery. Accepting a ride is implemented, but the system still needs a trusted process to create expiring offers for eligible drivers.
- A geocoding and road-routing provider with verified Syria coverage. Current fare calculation uses straight-line geodesic distance; it is not road distance or a verified ETA.
- Phone verification, notification delivery, driver document review/admin console, support and moderation workflows.
- End-to-end tests with real passenger, driver and admin accounts, plus real-device QA.

## Deployment
Cloudflare Pages project tawsila-syria is connected to the TAWSiLA GitHub repository for preview builds. Production deployments are disabled until the app is configured and approved. Build command: npm run build. Output: dist.

Do not enable production ride requests until a dedicated Supabase project is configured, migrations are reviewed and applied, live routing is verified, and driver dispatch is tested end to end.
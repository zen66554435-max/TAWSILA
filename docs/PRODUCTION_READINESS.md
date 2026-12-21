# Production readiness

## Present in the repository
- React, TypeScript, Vite, Tailwind application shell.
- Supabase browser client configured from public environment variables.
- Initial Postgres/PostGIS schema and RLS baseline.
- Secure ride RPC migration for server-calculated estimate, offer acceptance, cancellation, status transitions, and cash confirmation.
- GitHub Actions workflow for typecheck and production build.
- Nine upstream references documented in docs/REFERENCE_REPOSITORIES.md.

## Still requires external setup and verification
- Supabase project URL and anon key; apply and review migrations in the intended project.
- Configure Auth URLs, storage policies, realtime publication, and a secure first-admin bootstrap.
- Real driver dispatch/offer creation and background location updates.
- Geocoding and road-routing provider with verified Syria coverage. The RPC currently calculates straight-line geodesic distance only; it is not a road route or final production quote.
- Driver identity review, phone verification, notifications, support, and moderation.
- Deployment account, domain, and production environment secrets.
- Run CI and browser/end-to-end tests against configured services.

Do not accept public ride requests until pricing rows exist for the city and category and the migration has been reviewed and applied.
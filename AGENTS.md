# TAWSiLA Engineering Rules

- Product language is Arabic first; preserve RTL and provide LTR support where needed.
- Never present mocked GPS, routes, drivers, prices, or ride status as live production data.
- All fare calculations, ride transitions, driver eligibility, and matching decisions must be validated server-side.
- Enforce Supabase Row Level Security for every user-facing table.
- Never expose service-role keys or provider secrets in browser code.
- Keep passenger, driver, and admin permissions separate.
- Use strict TypeScript, reusable components, accessible controls, and mobile-first layouts.
- Verify maps, geocoding, and routing coverage in Syria before enabling them in production.
- Add tests for security-sensitive and concurrency-sensitive behavior.
- Do not claim tests or deployments succeeded unless they were actually run and verified.
- Respect upstream licenses and preserve notices for reused code.

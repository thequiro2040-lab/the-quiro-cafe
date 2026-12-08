# The Quiro Cafe website starter

A mobile-first React/Vite website starter for The Quiro Cafe.

## Run locally
1. Install Node.js 20 or later.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` and add the Supabase project URL and anon key.
4. Run `npm run dev`.

## Important
This is the first website foundation, not a production ordering/payment system yet.
The sample menu is intentionally a placeholder. Do not accept real customer orders until:
- Supabase schema, Row Level Security and trusted server-side order validation are configured.
- Payment gateway checkout and webhook verification are implemented server-side.
- GST invoice rules and tax rates are confirmed by the cafe's accountant.
- Kitchen/admin authentication and role permissions are tested.

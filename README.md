# AB DEV STUDIO — Enterprise Platform

A multi-page company platform for AB DEV STUDIO, built with Next.js, TypeScript, Supabase and GitHub.

## Stack
- Next.js App Router + TypeScript
- Responsive shared page system and dedicated routes
- Supabase Auth (email/password, Google OAuth, GitHub OAuth), PostgreSQL and RLS
- Python FastAPI service foundation under `backend/`
- GitHub Actions build verification

## Routes
- Public: /, /about, /services, /products, /projects, /team, /careers, /blog, /docs, /faq, /contact, /privacy, /terms
- Product details: /products/priya-ai, /products/nexora, /products/app-store
- Account: /login, /signup, /dashboard
- Administration: /admin (trusted app_metadata role required)

## Local development
1. `npm install`
2. Copy `.env.example` to `.env.local`
3. Add the dedicated Supabase project URL and publishable key.
4. Configure Google and GitHub OAuth redirect URLs in Supabase Auth.
5. Apply `supabase/schema.sql` to the dedicated project.
6. `npm run dev`

## Security
- Never expose service-role / secret keys in browser code.
- Admin authorization uses trusted `app_metadata.role`, never user-editable signup metadata.
- User-owned data is protected by row-level security.
- Contact inquiries are inserted only by a server endpoint using a server-only key.
- Do not enable payments or software license activation until verified server-side workflows exist.

## Status
Public route foundation and auth flows are in progress. Supabase project provisioning, OAuth provider credentials, live schema application, admin data operations, notification delivery and production verification are still required before launch.

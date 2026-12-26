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

## Supabase project
- Dedicated project: `ab-dev-studio` (`xwkkgvogxtuybsfrfrel`)
- Region: `ap-south-1` (Mumbai)
- Live schema applied and verified; all eight public tables have RLS enabled.
- Project cost quote at creation: $0/month.

## Launch checklist
- Configure `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in the deployment environment.
- Configure Google and GitHub OAuth provider credentials and callback URLs in Supabase Auth.
- Set a trusted `app_metadata.role=admin` for the first administrator using a secure server-side/admin workflow.
- Configure server-only `SUPABASE_SERVICE_ROLE_KEY` for protected admin/contact endpoints; never expose it to the browser.
- Configure an approved email delivery method before enabling contact notifications.
- Run the production build and end-to-end auth/admin tests before launch.

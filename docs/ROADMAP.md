# Platform roadmap

## Phase 1 — Public company website
- Responsive corporate homepage and navigation
- Product, capability, company, contact and FAQ sections
- Metadata, accessibility and reduced-motion support

## Phase 2 — Supabase foundation
- Dedicated project, Auth providers and profile management
- Contact inquiry endpoint with server-side validation, abuse protection and notifications
- RLS review and storage policies

## Phase 3 — Product and developer ecosystem
- Product catalogue, documentation and release centre
- Public GitHub repository discovery and release synchronization
- Developer collaboration applications with reviewed access

## Phase 4 — Client and operations platform
- Client portal, projects, support and admin RBAC
- License/subscription service distinct from API marketplace keys
- Payment provider checkout and verified QR workflow

## Phase 5 — Mobile admin application
- Secure backend API, audit trail and role-based mobile administration
- Android build and release only after web platform security testing

## Security invariants
- Never expose Supabase service-role keys or GitHub private keys to the browser.
- Private repository contents remain private.
- Never mark payments as successful based only on an uploaded receipt.
- Never activate a license from client-side state.

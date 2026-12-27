# Architecture — AB DEV CONTROL HUB

## Product
Android-first, all-in-one administrative companion for AB DEV STUDIO. The app is a management client, not a replacement for server-side controls.

## Android stack
- Kotlin
- Jetpack Compose + Material 3
- Single-activity, navigation-ready UI
- Repository pattern; ViewModels for state and lifecycle
- Supabase Auth session for identity; backend APIs for privileged operations
- HTTPS only; no embedded service-role or secret keys

## Layers
1. Presentation: Compose screens, navigation, UI state.
2. Domain: use cases and permission-aware operations.
3. Data: authenticated API client, repositories, DTOs.
4. Backend: existing AB DEV STUDIO Next.js API + Supabase RLS/RPC/storage.
5. Audit: server-written activity records for sensitive actions.

## Modules
- Overview / analytics
- Users and roles
- QR payments and manual reconciliation
- Products, APK files, releases and entitlements
- Website content and settings
- Contact inbox, support and reviews
- GitHub and deployment monitoring
- Notifications
- Audit log, security and emergency controls
- Company settings and reports

## Authorization rules
- Sign-in does not imply admin access.
- The backend verifies the bearer token and trusted app_metadata role on every privileged request.
- UI visibility is convenience only; it is never an authorization boundary.
- Destructive or financial actions require confirmation, server-side validation, and audit logging.
- Use least-privilege roles (owner, admin, finance, support) with explicit capabilities.
- Never expose service_role/secret keys or privileged database credentials in the app.
- No automated screenshot-only payment approval.

## Delivery milestones
1. Android foundation and CI debug APK.
2. Authentication and admin-session gate.
3. Read-only dashboard and service health.
4. Payments review workflow.
5. Products and release management.
6. Users, content, support, notifications and audit.
7. Security review, signed release build and controlled distribution.

## Open integration work
Before connecting live operations, map each screen to the existing API contract and verify its server-side authorization. Do not invent endpoints or bypass the existing authorization model.

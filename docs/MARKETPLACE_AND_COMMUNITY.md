# Marketplace, collaboration and payment activation

## Implemented database foundations
- Product catalogue has admin-controlled `is_paid`, `price_minor`, `currency`, and `download_enabled` fields.
- Download events are unique per authenticated user and release. The public count reflects distinct signed-in accounts, not anonymous requests.
- Free downloads require authentication, a published release, a public product and the explicit download-enabled switch.
- Reviews require an authenticated user, a 1–5 rating, and are unique per user/product.
- Collaboration requests require authentication and are private to the applicant and administrators. An administrator must have trusted `app_metadata.role = admin`.
- Approval creates a public collaborator profile; rejected/pending requests do not appear publicly.

## Still required before production launch
1. Add the Download, Collaborate, Collaborators and Reviews routes to the site navigation.
2. Configure Google OAuth in Supabase Auth and add exact production and preview callback URLs. The code uses Supabase OAuth; this repository change cannot turn on the Google provider or supply Google client credentials.
3. Add admin product pricing controls and verify that only trusted app_metadata administrators can change paid/free status.
4. Implement server-created orders, hosted card checkout, signed provider callbacks/webhooks, idempotent payment verification and order entitlements before any paid download is enabled.
5. Do not publish the uploaded QR until the account holder confirms that the account belongs to the studio or explicitly authorizes it for customer payments. The QR currently resolves to account name SANJAY DARJI.
6. A business-eligible adult representative must complete payment provider merchant onboarding and confirm available card networks and settlement currencies. Never store card number, CVV or PIN on this website.
7. Test login, RLS, reviews, approval, download counting and redirects in preview before merging.

## Important
The current implementation intentionally leaves paid checkout disabled. A browser redirect, screenshot or user-entered reference is not payment proof. Never grant a paid entitlement until a trusted provider/bank verification confirms the transaction.

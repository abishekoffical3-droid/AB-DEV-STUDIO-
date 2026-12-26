# Secure payment integration — AB DEV STUDIO

## Current implementation status

The customer-facing payment information page is available at `/payments`. It does not claim to accept live payments. No card details are collected by this website.

## Required before enabling live checkout

1. An eligible adult business representative must complete the payment provider's merchant onboarding and KYC for the business. Do not use personal or borrowed credentials, and do not bypass provider eligibility or verification.
2. Confirm the merchant's supported card networks and settlement currency directly with the provider. Khalti's current public documentation lists SCT/VISA card support; do not advertise Mastercard until the merchant confirms it for this account.
3. Add the provider's secret key only to Vercel server-side environment variables. Never use a `NEXT_PUBLIC_` prefix for payment secrets and never commit secrets to Git.
4. Add the verified bank QR image as a public asset only after confirming that the image is the correct business payment QR and that the account holder authorizes its publication.
5. Implement server-created invoices with immutable server-side prices, unique order IDs, provider initiation, server-side payment lookup/verification, idempotency, and an admin reconciliation view.
6. Do not activate a product, license, download entitlement, or service until the provider lookup or bank reconciliation confirms payment. A browser redirect or screenshot is not proof of payment.
7. Test the complete flow in the provider sandbox before enabling production credentials.

## Khalti reference

- Web checkout: https://docs.khalti.com/khalti-epayment/
- Getting started: https://docs.khalti.com/getting-started/

Khalti's documented web flow is server-initiated: the merchant requests a payment, redirects the customer to the provider-hosted payment URL, receives the return, and verifies the transaction using the provider lookup API. Sandbox payment methods can differ from production.

## Environment variables (server-side only)

- `KHALTI_SECRET_KEY` — server-only provider secret; not configured in this repository.
- `KHALTI_ENV` — `sandbox` or `production`; production must not be enabled until merchant approval and end-to-end tests pass.
- `PAYMENT_RETURN_URL` — canonical HTTPS return URL.

No credentials are included in this repository. The QR image and payment-order database flow are also not yet connected.

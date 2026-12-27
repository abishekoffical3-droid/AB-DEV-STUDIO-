# AB DEV CONTROL HUB

Official Android control application for AB DEV STUDIO.

## Current milestone
Foundation project: Kotlin, Jetpack Compose, Material 3, dark red visual system, and GitHub Actions debug APK build.

## Build
The GitHub Actions workflow builds a debug APK on pushes affecting this directory and uploads it as an artifact. No signing credentials or production secrets are stored in this repository.

## Security
- The Android app is an untrusted public client.
- Never put Supabase service-role/secret keys, signing passwords, or server credentials in the APK.
- Every privileged operation must be authorized by a server-side endpoint using a verified user session and an admin role stored in trusted app metadata.
- Payment approval always requires independent bank reconciliation; uploaded screenshots are evidence, not proof of settlement.

See [ARCHITECTURE.md](ARCHITECTURE.md).

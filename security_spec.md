# Security Specification — Sổ Giáo Án

## 1. Access Model
- **Strict Private Ownership**: Every persisted document lives under `/users/{userId}` and is strictly accessible only to `request.auth.uid == userId`.
- **No Public PII Exposure**: Emails, display names, school names, departments, and saved lesson plans are never publicly readable or listable.
- **Guest Mode**: Unauthenticated users remain 100% functional using browser `localStorage` without touching Firestore.

## 2. Authentication & Verification
- Supported providers: Google Sign-In (`google.com`) and optional Email/Password (`password`) once enabled in Firebase Console.
- Account linking uses `linkWithPopup` / `linkWithCredential` / `unlink` (always retaining at least one provider).
- **Email Verification Gate**: Firestore writes require `request.auth.token.email_verified == true`. Google accounts satisfy this automatically; newly registered Email/Password accounts receive a verification email and continue saving locally until verified.

## 3. Data Integrity & Quota Bounds
- Global default-deny rule at the bottom (`match /{document=**} { allow read, write: if false; }`).
- Document IDs validated via `^[a-zA-Z0-9_-]{1,128}$`.
- `create` checks `keys().hasAll(...)` and `keys().hasOnly(...)`; `update` checks `affectedKeys().hasOnly(...)` and re-runs full entity validation.
- Immutable identity/ownership fields: `uid`, `ownerId`, `planId`, `createdAt`.
- `createdAt` and `updatedAt` validated against `request.time`.
- All strings and arrays have explicit upper bounds; client queries enforce `limit(50)` and `where('ownerId', '==', uid)`.
- Zero `JSON.stringify` blob storage; `plan` is stored as a structured Firestore map.

## 4. Hardened Review Checklist
- Before sharing broadly, review `firestore.rules`, consider adding Firebase App Check, and test rules against the Firebase Emulator Suite.

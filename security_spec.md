# Security Specification — Arvin Studio Portfolio & Live Tracker

## Architecture (Firebase-free)

All cloud functionality is self-hosted on the app's own Express server (`server.ts`)
and persists to a local JSON file (`data/cloud-db.json`, gitignored). No third-party
cloud service, no external SDK, no sanctions-dependent provider.

- **Auth**: email + password. Passwords hashed with `scrypt` (per-user random salt).
  Sessions are opaque 256-bit tokens in an `HttpOnly; SameSite=Lax` cookie (30-day TTL).
  Registration requires a valid email and a password of at least 8 characters.
- **Admin**: an account is admin iff its email is listed in the `ADMIN_EMAILS`
  environment variable **at registration time**. If `ADMIN_EMAILS` is unset, the
  **first registered account** is bootstrapped as admin (single-owner app).
  Admin status is stored server-side and never decided in client code.
- **Backups**: the server copies `data/cloud-db.json` into `data/backups/` on
  startup and every 24 hours, keeping the last 7 daily snapshots.
- **Storage**: users, sessions, projects, tracked (client-portal) projects and the
  studio config live in `data/cloud-db.json`, written atomically (tmp file + rename).

## 1. Data Invariants
1. **No PII in client code or bundles**: emails exist only server-side; error
   responses contain no user identifiers.
2. **Ownership**: every project write is scoped to the authenticated user's `uid`
   server-side; a user can only ever read back their own projects.
3. **Immutable identity**: `ownerUid` is assigned by the server from the session,
   never accepted from client payloads.
4. **No enumeration of tracking codes**: `/api/track/:code` only serves single,
   strictly-formatted codes (`^[A-Z0-9-]{3,32}$`); there is no list endpoint for
   tracked projects.
5. **Schema bounds**: all string fields are length-bounded and array fields are
   capped server-side (`sanitizeProjectInput`) before persistence.

## 2. Attack Payloads (Expected: rejected)
1. Unauthenticated read of `/api/cloud/projects` → 401
2. Authenticated non-owner read of another user's projects → filtered by session uid
3. Invalid email or short password at registration → 400
4. Duplicate account email → 409
5. Owner/uid spoofing in sync payload → ignored; server stamps its own `ownerUid`
6. Oversized or malformed project ID / tracking code → 400 or dropped project
7. Non-admin write to studio config → silently skipped (config only written by admins)
8. Tracking-code scraping (list endpoint) → does not exist
9. Invalid tracking code format → 400
10. Forged session cookie → token not found in server store → 401
11. Admin escalation by re-registering a different email → admin only via
    `ADMIN_EMAILS` match or empty-user bootstrap (first account only)
12. Cross-user tracking-code collision → codes are unique per tracking code key;
    last sync for a code wins, ownership stays with the syncing user

# Security Specification — Arvin Studio Portfolio & Live Tracker

## 1. Data Invariants
1. **Default Deny & PII Isolation**: Root match denies all reads/writes. User emails are stored strictly in `/users/{userId}/private/info`, never in `/users/{userId}` or `/trackedProjects/{trackingCode}`.
2. **Ownership & Email Verification**: All writes require `request.auth != null && request.auth.token.email_verified == true`. Project documents require `incoming().ownerUid == request.auth.uid`. Admin status is granted exclusively through an `/admins/{uid}` document created manually in the Firebase console — never through a hardcoded email address.
3. **Immutable Ownership & Timestamps**: On update, `ownerUid` and `uid` cannot change, and `updatedAt == request.time`.
4. **No List Enumeration on Public Tracking Codes**: `/trackedProjects/{trackingCode}` allows direct single-document `get` by valid uppercase tracking code, and explicitly denies `allow list` to prevent enumeration scraping.
5. **Path Hardening & Schema Bounds**: Every ID matches `^[a-zA-Z0-9_\-]+$` (<= 128 chars), every string has explicit `.size()` bounds, and arrays enforce `.size() <= MAX`.

## 2. Dirty Dozen Attack Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated read of `/users/{uid}/private/info`
2. Authenticated non-owner read of another user's `/users/{otherUid}/private/info`
3. Unverified email user creating `/projects/{projectId}`
4. Owner UID spoofing (`incoming().ownerUid != request.auth.uid`)
5. Ghost/shadow field injection (`isVerified: true` / `isAdmin: true`)
6. Project ownership hijack on update (`incoming().ownerUid = attackerUid`)
7. Oversized document ID (> 128 chars or invalid chars)
8. Unauthenticated or non-admin write to `/studioConfig/main`
9. List scraping query (`getDocs(collection(db, 'trackedProjects'))`)
10. Invalid tracking code format (`bad code!!`)
11. Unverified user spoofing or forging admin status (`admins/{uid}` is created only from the Firebase console; clients may only `get` their own admin doc)
12. Fake client-forged `updatedAt` timestamp (`updatedAt != request.time`)

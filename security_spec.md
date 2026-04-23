# Security Specification - Bible Immersion AI

## 1. Data Invariants
- An authentication record must exist for any write operation (isAuthenticated).
- Users can only read/write their own personal data (isOwner).
- Global resources (Bible Race Champions, Shared Materials) are read-only for users and writeable by Admins.
- All dynamic data (notes, diary, etc.) must follow strict size and type constraints to prevent security and resource exhaustion.
- The `role` field in User profile can only be set to 'admin' by another admin.

## 2. The Dirty Dozen Payloads (Rejection Targets)

1. **Identity Spoofing**: Attempt to update another user's profile by changing the document ID in the route but passing a different UID in the payload.
2. **Elevated Privilege**: Attempting to create a user profile with `role: 'admin'`.
3. **Resource Exhaustion (ID Poisoning)**: Creating a document with a 1MB string as the ID.
4. **Data Injection**: Adding a "ghost field" `isVerified: true` to a profile or prayer request.
5. **State Shortcutting**: Updating a quiz battle outcome directly without going through the battle sequence.
6. **Orphaned Writes**: Creating a progress record for a course that doesn't exist in the system.
7. **Temporal Fraud**: Providing a `createdAt` timestamp from 2010.
8. **Relational Leak**: Querying for all player profiles in a `prayerRequests` collection without a owner filter.
9. **Mutable Immutables**: Changing the `userId` of an existing note to try and "transfer" it.
10. **Shadow Updates**: Changing the `winner` field of a finished battle cup.
11. **PII Leak**: A non-admin user attempting to 'get' the full profile (including email/phone) of another user.
12. **Content Poisoning**: Injected malicious HTML/Script into a Note content.

## 3. Conflict Report & Mitigation Strategy

| Collection | Threat | Mitigation |
|------------|--------|------------|
| /users | Identity Spoofing | `isOwner(userId)` check + `isValidUser` |
| /users | Privilege Escalation | `(request.resource.data.role == 'user' || isAdmin())` |
| /notes | Mutable Immutables | `resource.data.userId == request.auth.uid` |
| /prayerRequests | Resource Poisoning | `.size() < 2000` on content in `isValidPrayerRequest` |
| /creditTransactions | Fraud | `isAdmin()` for updates/deletes |

## 4. Test Runner Structure (Plan)
We will implement `firestore.rules.test.ts` to verify these rejections using the Firebase Emulator / Unit Testing library.

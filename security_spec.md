# Security Specification & Red-Team Payloads

## Data Invariants
1. `players/{userId}` documents contain private player progression (gold, diamonds, squad, levels, quests, settings) and may only be read, created, or updated by `request.auth.uid == userId` with verified email (`request.auth.token.email_verified == true`).
2. `uid` and `createdAt` are immutable after creation; `updatedAt` must equal `request.time`.
3. `displayName` is bounded (`1..40` chars); arrays (`clearedStages`, `squad`, `unlockedUnits`, `claimedQuests`) are strictly bounded in size and validated.
4. No PII (email, phone, address) is stored in `leaderboard/{userId}`.
5. `list` on `players` is denied to prevent cross-player scraping; `list` on `leaderboard` requires signed-in verified user and only returns bounded documents.

## Dirty Dozen Attack Payloads (Must Return PERMISSION_DENIED)
1. Unauthenticated read/write to `players/userA`.
2. Authenticated `userB` attempting `get` or `update` on `players/userA`.
3. Creating `players/userA` with `uid: "userB"` (identity spoofing).
4. Creating `players/userA` with unverified email (`email_verified: false`).
5. Creating `players/userA` with an extra shadow field `isAdmin: true`.
6. Updating `players/userA` to mutate `createdAt` or `uid`.
7. Updating `players/userA` with client-forged `updatedAt` != `request.time`.
8. Injecting negative `gold: -500` or `diamonds: -10` or overflowing `gold: 999999999999`.
9. Injecting a 10KB string into `displayName` or `userId` path variable.
10. Sending a `squad` array with 50 items (> max 5) or empty `squad`.
11. Attempting `list` on `/players` collection to enumerate all players.
12. Attempting to write `leaderboard/userA` as `userB` or inject `email` field into `leaderboard/userA`.

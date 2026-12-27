# Security Specification — جمعية نافع للأعمال الخيرية

## 1. Data Invariants
1. Public institutional content (`site_settings`, `about_info`, `contact_info`, `projects`, `activities`, `news`, `gallery_photos`) is publicly readable by visitors, and strictly writable ONLY by verified administrators (`isAdmin()`).
2. `contact_messages` contains visitor PII (`senderName`, `senderContact`, `message`). Public visitors may ONLY `create` a message with strict length limits, `status == 'unread'`, and server timestamp `createdAt == request.time`. Visitors CANNOT `get`, `list`, `update`, or `delete` any `contact_messages`. Only verified admins can read, update `status`, or delete messages.
3. `admins` directory cannot be self-assigned by arbitrary users. Only an existing verified admin (or bootstrapped super admin `medsaleh2217@gmail.com` with `email_verified == true`) can create/update/delete admin entries.
4. All document IDs must satisfy `isValidId(id)` (`^[a-zA-Z0-9_-]+$`, `<= 128` chars) on single-document operations.
5. All strings and arrays have strict upper-bound `.size()` limits to prevent Denial-of-Wallet storage exhaustion.
6. All `createdAt` / `updatedAt` timestamps must match `request.time` on write and `createdAt` is immutable on update.

## 2. The "Dirty Dozen" Adversarial Payloads
1. Unauthenticated write to `/projects/hack` -> DENIED (`isAdmin()` fails)
2. Authenticated non-admin write to `/news/fake` -> DENIED (`isAdmin()` fails)
3. Spoofed unverified admin email (`email: medsaleh2217@gmail.com, email_verified: false`) -> DENIED (`email_verified == true` required)
4. Public `list` or `get` on `/contact_messages` -> DENIED (PII isolated to admins only)
5. Contact message created with `status: "read"` -> DENIED (`status == 'unread'` enforced on create)
6. Contact message created with extra shadow field `isAdmin: true` -> DENIED (`keys().hasOnly(...)` rejects shadow fields)
7. Contact message created with client-backdated `createdAt` -> DENIED (`createdAt == request.time` enforced)
8. Oversized 50KB `message` string in `/contact_messages` -> DENIED (`size() <= 3000`)
9. Non-admin creating `/admins/{theirUid}` to escalate privilege -> DENIED
10. Document ID poisoning (`/projects/../../bad_id` or 200-char ID) -> DENIED (`isValidId`)
11. Unbounded array (`goals` with 50 items) in `/projects` -> DENIED (`size() <= 15`)
12. Mutating `createdAt` during an admin update on `/news/{id}` -> DENIED (`incoming().createdAt == existing().createdAt`)

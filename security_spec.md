# Security Specification & Threat Model

## 1. Data Invariants
1. Every quote request in `/quotes/{quoteId}` must use a valid alphanumeric ID (`<= 128` chars), enforce strict key allowlisting (`hasAll` + `hasOnly`), and validate all string lengths, numeric ranges, enums, and patterns.
2. Quote creation must force `status == 'new'`, `adminNotes == ''`, and server-enforced timestamps (`createdAt == request.time`, `updatedAt == request.time`).
3. Customer PII (`customerEmail`, `customerPhone`, `postalCode`, `customerName`) must never be readable or listable by unauthenticated users or other customers. Only verified admins (`isAdmin()`) or the verified signed-in owner (`ownerId == request.auth.uid`) may read or list matching documents.
4. Guests (`request.auth == null`) may submit quotes only with `ownerId == 'guest'`; signed-in users must submit with `ownerId == request.auth.uid` and `email_verified == true`.
5. Only verified admins (`isAdmin()`) may update quote `status` / `adminNotes` or delete quotes, and updates cannot mutate `referenceCode`, `ownerId`, `createdAt`, or customer contact details.
6. `/admins/{adminId}` is readable only by the matching verified user or an existing admin, and cannot be written from client SDKs (preventing self-assigned admin escalation).

## 2. Adversarial "Dirty Dozen" Payloads
1. **Shadow Field Injection on Create**: `{ ...validQuote, isApproved: true }` -> Rejected by `hasOnly(...)`.
2. **Pre-Approved Status Escalation on Create**: `{ ...validQuote, status: 'quoted' }` -> Rejected by `data.status == 'new'`.
3. **Owner Spoofing on Create**: Signed-in user A sends `{ ...validQuote, ownerId: 'userB' }` -> Rejected by `ownerId == request.auth.uid`.
4. **Guest Spoofing Signed-In UID**: Unauthenticated user sends `{ ...validQuote, ownerId: 'userA' }` -> Rejected by `ownerId == 'guest'`.
5. **Timestamp Forgery on Create**: `{ ...validQuote, createdAt: '2020-01-01T00:00:00Z' }` -> Rejected by `createdAt == request.time`.
6. **ID Poisoning**: Creating `/quotes/../../etc/passwd` or a 500-char doc ID -> Rejected by `isValidId(quoteId)`.
7. **Array Overflow / Poisoning**: `{ ...validQuote, services: ['kitchen', 'lighting', 'media', 'flooring', 'mudroom', 'doors', 'extra'] }` or `[123]` -> Rejected by `services.size() <= 6` and `services.hasOnly([...])`.
8. **1MB Payload Exhaustion**: `{ ...validQuote, projectNotes: 'A'.repeat(100000) }` -> Rejected by `projectNotes.size() <= 2000`.
9. **Blanket PII Scraping (`list`)**: Non-admin authenticated user runs `getDocs(collection(db, 'quotes'))` without `where('ownerId', '==', uid)` -> Rejected by `allow list` checking `resource.data.ownerId == request.auth.uid`.
10. **Unverified Admin Email Spoof**: User with matching admin email but `email_verified: false` attempts `list` or `update` -> Rejected by `request.auth.token.email_verified == true`.
11. **Self-Assigned Admin Escalation**: Non-admin writes to `/admins/{theirUid}` -> Rejected by `allow write: if false`.
12. **Archived Quote Tampering / Value Poisoning**: Updating a quote with `status: 'invalid'` or modifying `customerEmail` -> Rejected by `isValidQuoteUpdate` and `affectedKeys().hasOnly(['status', 'adminNotes', 'updatedAt'])`.

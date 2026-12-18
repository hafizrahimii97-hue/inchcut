# INCH-CUT Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. **PII Protection on Orders**: Customer names, phone numbers, addresses, states, and postcodes in `/orders/{orderId}` MUST NEVER be readable (`get` or `list`) by unauthenticated visitors or non-admin users. Only verified admins (`isAdmin()`) may read, list, update, or delete orders.
2. **Order Creation Integrity**: Public storefront visitors may create a new order only when:
   - The document ID passes `isValidId(orderId)`.
   - All required keys exist and no shadow keys exist (`hasAll` + `hasOnly`).
   - `coffeeQty >= 0`, `chocoQty >= 0`, `totalBoxes == coffeeQty + chocoQty`, and `1 <= totalBoxes <= 50`.
   - Initial `status` is strictly `'New Order'`.
   - `createdAt == request.time` and `updatedAt == request.time`.
3. **Admin-Only Catalog & Testimonials Management**: Only verified admins (`request.auth.token.email_verified == true` and bootstrapped admin email `hafizrahimii97@gmail.com` or `/admins/{uid}`) can create, update, or delete `/catalog/{docId}` and `/testimonials/{testimonialId}`.
4. **Published Testimonials Isolation**: Public `list` and `get` on `/testimonials/{testimonialId}` MUST only return documents where `resource.data.published == true`, unless requested by `isAdmin()`.
5. **No Self-Assigned Admin Roles**: Users cannot write to `/admins/{adminId}` to escalate their own privileges.

## 2. Dirty Dozen Adversarial Payloads
1. Unauthenticated `get` on `/orders/order_123` -> `PERMISSION_DENIED`.
2. Unauthenticated `list` on `/orders` -> `PERMISSION_DENIED`.
3. Non-admin authenticated user `list` on `/orders` -> `PERMISSION_DENIED`.
4. Create order with `status: 'Completed'` instead of `'New Order'` -> `PERMISSION_DENIED`.
5. Create order with shadow field `isPaid: true` -> `PERMISSION_DENIED`.
6. Create order with mismatched `totalBoxes: 1` when `coffeeQty: 2, chocoQty: 1` -> `PERMISSION_DENIED`.
7. Create order with client-spoofed `createdAt` timestamp -> `PERMISSION_DENIED`.
8. Create order with 1.5KB junk `orderId` -> `PERMISSION_DENIED`.
9. Non-admin update on `/catalog/default` (`box1Price: 1`) -> `PERMISSION_DENIED`.
10. Unverified email admin spoof (`email: 'hafizrahimii97@gmail.com'`, `email_verified: false`) reading `/orders` -> `PERMISSION_DENIED`.
11. Unauthenticated `list` on `/testimonials` querying unpublished drafts (`published == false`) -> `PERMISSION_DENIED`.
12. Non-admin `create` on `/admins/hacker_uid` (`role: 'admin'`) -> `PERMISSION_DENIED`.

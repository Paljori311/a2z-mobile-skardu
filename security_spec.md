# A2Z Mobile Firestore Security Specification

> **Deployment gate:** The rules below are a safer implementation baseline, but they have not yet been validated in the Firebase Emulator Suite or deployed. Do not deploy until the owner completes emulator tests and approves the exact Firebase project and deployment command.

## 1. Administrator identity

- Firebase Email/Password authentication proves account identity only.
- Dashboard authorization requires the server-issued Firebase custom claim `admin: true`.
- The client reads the claim from the Firebase ID token; the browser cannot grant itself the claim.
- `admin-tools/grant-admin-claim.mjs` is a trusted, owner-operated Admin SDK utility. Never put its service-account credentials in the website, chat, Git, or any `VITE_` variable.
- Order documents are readable only by an authenticated user with the `admin: true` claim.

## 2. Collection access model

| Collection | Public access | Admin access |
|---|---|---|
| `products` | Read only | Create, update, delete |
| `orders` | Direct Firestore writes denied; validated creation only through callable function | Read only; status changes through claim-checked callable; deletion denied |
| `announcements` | Read only | Create, update, delete |
| `settings` | Read public showroom/contact/payment instructions | Create, update, delete |

## 3. Order constraints

- Customer orders are created only by the trusted callable Cloud Function. Direct browser writes are denied by Firestore rules.
- Customers cannot read, update, or delete any order.
- Supported payment methods: `cod`, `easypaisa`, `jazzcash`, `pickup`.
- Required contact, address, item, price, quantity, and total fields are validated by the callable function before an order is written.
- Admin-only status changes run through the callable function, which checks the `admin: true` claim and enforces allowed transitions. Cancellation before dispatch restores reserved stock in the same Firestore transaction; dispatched orders cannot be cancelled through this workflow. Order deletion is denied to preserve records and inventory history.
- The callable function looks up product prices in Firestore, checks current stock status and available quantity, reserves/decrements inventory, calculates the delivery fee and total, and creates the order using the Admin SDK. The admin status callable restores reserved stock on pre-dispatch cancellation.

## 4. Emulator test cases required before release

1. Anonymous visitor can read products, announcements, and public store settings.
2. Anonymous visitor cannot create, update, or delete products.
3. Anonymous visitor cannot create an order directly in Firestore; a well-formed order can be submitted only through the callable function.
4. Anonymous visitor cannot read, update, or delete any order.
5. Authenticated user without `admin: true` cannot access orders or write management collections.
6. User with `admin: true` can read orders and write products, announcements, and settings; order status changes must use the admin callable.
7. The callable order function rejects invalid payment methods, missing contact fields, unavailable products, insufficient stock, stale prices, invalid quantities, and oversized strings; verify that retries do not reserve stock twice and cancellation restores stock exactly once.
8. A non-admin cannot set or modify custom claims through any client-facing path.

No production customer data should be used in emulator tests.

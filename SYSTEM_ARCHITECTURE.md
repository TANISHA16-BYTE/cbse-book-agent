# BOOK AGENT — SYSTEM ARCHITECTURE

## 1. High-Level Architectural Diagram

```
                       ┌─────────────────────────┐
                       │   Next.js 16 Client     │
                       │   (React 19, Tailwind)  │
                       └────────────┬────────────┘
                                    │ HTTPS
                                    ▼
                       ┌─────────────────────────┐
                       │  Proxy Middleware       │
                       │  (Session & Route Guard)│
                       └────────────┬────────────┘
                                    │
           ┌────────────────────────┴────────────────────────┐
           ▼                                                 ▼
┌────────────────────────┐                        ┌────────────────────────┐
│  Server Components     │                        │  API Route Handlers    │
│  (Account, Admin, etc) │                        │  (/api/checkout, etc)  │
└──────────┬─────────────┘                        └──────────┬─────────────┘
           │                                                 │
           │           ┌───────────────────────────┐         │
           └──────────►│  Domain Service Layer     │◄────────┘
                       │  - Cart & Pricing Service │
                       │  - Order Service          │
                       │  - Payment Service        │
                       │  - Secure Download Service│
                       └─────────────┬─────────────┘
                                     │
           ┌─────────────────────────┼─────────────────────────┐
           ▼                         ▼                         ▼
┌──────────────────────┐  ┌──────────────────────┐  ┌──────────────────────┐
│  Supabase Postgres   │  │  Supabase Storage    │  │  Razorpay Gateway    │
│  (Row-Level Security)│  │  (Private S3 Bucket) │  │  (Test / Live Mode)  │
└──────────────────────┘  └──────────────────────┘  └──────────────────────┘
```

---

## 2. Core Subsystems

### 2.1 Frontend Subsystem
- **Framework:** Next.js 16.4.6 with Turbopack, App Router, React 19.3.0.
- **Styling & Tokens:** Tailwind CSS 4.3.3. Editorial warm cream (`#f7f2ea`, `#fffdf8`) and deep burgundy / wine (`#6e1f3d`, `#3b1023`), styled with IBM Plex Sans and Source Serif 4.
- **State & Storage:** Local cart persistence (`localStorage`), session recovery, reactive updates with Framer Motion.
- **Zero-Trust Client Pricing:** Client only sends product identifiers and desired quantities; all pricing, discount deductions, bundle checks, and totals are computed strictly on the backend.

### 2.2 Security & Authentication Subsystem
- **Session Management:** Encrypted HTTP-only cookies managed via `@supabase/ssr`.
- **Proxy Boundary (`src/proxy.ts`):** Protects `/account/:path*` and `/admin/:path*`.
- **Authorization Guard:** Defense-in-depth verification checking both Supabase auth metadata and database `profiles.role`.
- **Secret Isolation:** Supabase service-role keys and Razorpay secret keys are restricted to server-side executions and never bundled to the client.

### 2.3 Payment & Order Subsystem
- **Provider:** Razorpay Test Mode for development and verified activation for production.
- **Verification Flow:**
  1. Client calls `POST /api/checkout/create-order` with validated cart items.
  2. Server resolves actual prices from `books` table, applies bundle rules, generates order record in `orders` and `order_items`, then initiates Razorpay order.
  3. Client collects payment with Razorpay modal.
  4. Client invokes `POST /api/checkout/verify` passing `orderId`, `razorpay_order_id`, `razorpay_payment_id`, `razorpay_signature`.
  5. Server validates signature using HMAC-SHA256 with `timingSafeEqual`.
  6. Server queries Razorpay API directly to verify amount, currency, and capture status.
  7. Server updates order to `paid`, marks payment as captured in `payments` table, and unlocks digital downloads.
- **Webhook Subsystem (`POST /api/webhooks/razorpay`):**
  - Consumes raw request body to verify webhook signature.
  - Idempotently processes `payment.captured` and `order.paid` events to prevent double-fulfillment.

### 2.4 Digital Asset Storage & Delivery
- **Bucket:** Supabase Storage bucket `study-pdfs` set to `public = false`.
- **Delivery Route (`GET /api/download/[bookId]`):**
  1. Authenticates current student session.
  2. Verifies whether user owns a verified `paid` order containing the requested `bookId`.
  3. Checks `file_path` validity.
  4. Logs download event into `downloads` audit table.
  5. Issues a 60-second signed URL redirect directly to the client.

---

## 3. Scalability Design: 15,000 Concurrent Users

1. **Read Caching:** Public catalogue requests (`GET /api/books`) leverage HTTP cache headers (`s-maxage=30, stale-while-revalidate=120`) with CDN edge caching.
2. **Database Query Optimization:**
   - Indexes on `books(is_active, created_at desc)`, `books(category)`, `books(slug)`, `books(price)`.
   - Compound indexes on `orders(user_id, payment_status, created_at desc)`.
   - Foreign key indexing on `order_items(order_id)`, `order_items(book_id)`, and `payments(order_id)`.
3. **Connection Pooling:** Uses Supabase PgBouncer (Transaction mode) for all serverless API calls to eliminate connection exhaustion.
4. **Zero-Lock Downloads:** Generating signed storage URLs does not acquire database row locks; download logging is an append-only insert.

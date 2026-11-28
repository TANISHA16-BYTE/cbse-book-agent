# BOOK AGENT — COMPREHENSIVE PROJECT AUDIT

**Audit Date:** November 27, 2026  
**Audited Directory:** `/Users/tanishajain/book-agent`  
**Application Stack:** Next.js 16.4.6 (Turbopack, App Router), React 19.3.0, TypeScript 5, Tailwind CSS 4.3.3, Supabase (Auth, Postgres, Storage), Razorpay Node SDK 2.9.8, Zod 4.6.7, Framer Motion 14.14.0, Lucide React.

---

## 1. Executive Summary

Book Agent is an educational e-commerce platform targeted at CBSE Class 10 students and their parents, offering structured digital study materials (10 Years of PYQs, Most Repeated Topics, Important Questions, Board Exam Guide, and Complete Preparation Bundle).

While the foundational Next.js 16 structure builds cleanly, a deep technical inspection revealed critical architectural gaps, incomplete schema tables, security weaknesses, broken asset references, and UI deviations from brand guidelines.

---

## 2. Component-by-Component Audit

### 2.1 Package Dependencies & Build Pipeline
- **Next.js Version:** 16.4.6 using Turbopack. Builds with `0` errors.
- **React Version:** 19.3.0.
- **ESLint:** Lints successfully with 1 minor unused variable warning (`CheckCircle2` in `book-agent-storefront.tsx`).
- **Test Suite:** No test framework or automated test scripts in `package.json`.
- **Ratelimiting:** `@upstash/ratelimit` and `@upstash/redis` are installed in `package.json` but never wired up in API routes.

### 2.2 Database Schema & Migrations (`supabase/`)
- **Existing Migrations:**
  - `schema.sql`: Basic `books` table.
  - `20261126_commerce_foundation.sql`: `orders` (with JSONB `items`), `support_requests`, `coupons`, `reviews`, and private bucket `study-pdfs`.
  - `20261127_payment_test_catalogue.sql`: `slug`, `is_demo`, and `discount_paise` to `books` and `orders`.
- **Critical Schema Deficiencies:**
  1. **Missing `profiles` table:** No profile table to track `full_name`, `email`, and `role` ('student' vs 'admin').
  2. **Missing `order_items` table:** Order items are stored as unstructured JSON in `orders.items`, violating relational integrity and preventing SQL analytics on item sales.
  3. **Missing `payments` table:** No dedicated transaction ledger for payment provider logs (`provider`, `provider_order_id`, `provider_payment_id`, `amount_paise`, `status`, `verified_at`).
  4. **Missing `downloads` table:** PDF downloads are not logged with audit timestamps, user references, and order IDs.
  5. **Missing Columns on `orders`:** `order_number` (human-readable order reference like `BA-2026-XXXXX`) and `subtotal_paise` are not present.
  6. **Missing Columns on `books`:** `cover_image` column missing (uses `cover_url`).

### 2.3 Authentication & Authorization
- **Supabase Auth:** Implemented using `@supabase/ssr` cookies.
- **Vulnerabilities & Inconsistencies:**
  1. **Proxy / Middleware Gap (`src/proxy.ts`):** The matcher is restricted to `/account/:path*`. The entire `/admin` and `/admin/products` route hierarchy is NOT matched by the proxy.
  2. **Admin Products Page Insecurity (`src/app/admin/products/page.tsx`):** Renders a client component with zero server-side check. Anyone navigating to `/admin/products` loads the admin management UI.
  3. **Role Verification:** Currently checks only `user.app_metadata?.role === "admin"`. Lacks checks against database `profiles.role`.
  4. **Auth UX:** Missing password reset flow; login form ignores `next` redirect query parameters upon authentication.

### 2.4 Checkout & Razorpay Integration
- **Order Creation (`/api/checkout/create-order`):**
  - Validates items and checks price in database (good).
  - Enforces Razorpay test keys in test mode.
  - Gaps: Does not record items in an `order_items` table; does not record initial pending transaction in a `payments` table.
- **Payment Verification (`/api/checkout/verify`):**
  - Uses `crypto.timingSafeEqual` for signature check (good).
  - Fetches payment from Razorpay API to confirm capture (good).
  - Gaps: Does not populate the `payments` table; does not update `order_items`.
- **Webhook (`/api/webhooks/razorpay`):**
  - Verifies signature using raw text body (good).
  - Gaps: Lacks structured idempotency records in `payments` table; lacks logging of failure events.

### 2.5 Secure Digital PDF Storage & Delivery
- **Private Storage:** Supabase bucket `study-pdfs` is configured as private (`public = false`).
- **Download Route (`/api/download/[bookId]`):**
  - Verifies user authentication and checks for a paid order containing the requested `bookId`.
  - Generates short-lived (60s) signed URLs.
  - Gaps: Never logs download events into a `downloads` table.
- **Demo PDF Files:**
  - Four demo PDFs were referenced in code (`pyq-demo.pdf`, `repeated-topics-demo.pdf`, `important-questions-demo.pdf`, `board-exam-guide-demo.pdf`), but **none of the actual PDF files existed in `public/demo-materials/`**, causing the demo seed route to fail with `503 Service Unavailable`.

### 2.6 Brand Identity & Frontend UI/UX
- **Tone & Design Direction:**
  - Warm cream backgrounds (`#f7f2ea`), deep burgundy/wine accents (`#6e1f3d`, `#3b1023`), elegant serif headings paired with clean sans-serif body, and subtle relatable study humor.
  - **Issue Identified:** A previous modification added an invasive "Study Break Club" meme rail and a floating drawer, adding `min-[1280px]:pr-[280px]` that broke desktop screen balance and injected off-brand social memes.
  - **Correction Required:** Remove the detached meme drawer and fixed meme rail. Seamlessly integrate witty, relatable study copy ("Boards are coming. Panic is optional.", "Your syllabus called. It wants a study plan.") directly into the natural flow of the storefront.

### 2.7 SEO, Performance & Load Testing
- **Scalability Targets (15,000 Concurrent Users):**
  - Database queries lack compound indexes on `(user_id, status)` and `order_items(order_id)`.
  - Need caching strategies for public catalogue APIs with revalidation tags.
  - Existing k6 script (`load-tests/auth-login.js`) requires staging credentials. A dedicated multi-scenario load test suite covering public browsing, catalogue filtering, and checkout simulation is required.

---

## 3. Environment Variables Audit (By Name Only)

### Configured in `.env.local`:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### Required Server / Payment Variables (Documented in `.env.example`):
- `SUPABASE_SERVICE_ROLE_KEY`
- `RAZORPAY_KEY_ID`
- `RAZORPAY_KEY_SECRET`
- `RAZORPAY_WEBHOOK_SECRET`
- `RAZORPAY_TEST_MODE`
- `RESEND_API_KEY` (optional transactional email)
- `ORDER_EMAIL_FROM`
- `NEXT_PUBLIC_SITE_URL`

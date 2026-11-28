# BOOK AGENT — COMPLETE IMPLEMENTATION PLAN

## Overview
This document specifies the technical execution plan to elevate Book Agent into a production-grade, secure, and resilient CBSE Class 10 educational e-commerce platform.

---

## 1. Execution Phases & Milestones

### Phase 1: In-depth Audit (Complete)
- Exhaustive audit of all components, routes, database migrations, and assets.
- Created `PROJECT_AUDIT.md`.

### Phase 2: Database Schema & Relational Integrity
- Create SQL migration `20261127_production_schema.sql`:
  - Table `profiles`: `id`, `full_name`, `email`, `role` ('student', 'admin'), timestamps. Automatic trigger on `auth.users` creation.
  - Table `books`: ensure `slug`, `title`, `description`, `author`, `category`, `price`, `stock`, `is_active`, `is_featured`, `is_demo`, `file_path`, `cover_image`, timestamps.
  - Table `orders`: add `order_number` (e.g. `BA-2026-XXXXX`), `subtotal_paise`, `discount_paise`, `amount_paise`, `currency`, `status`, `payment_status`, timestamps.
  - Table `order_items`: `id`, `order_id`, `book_id`, `title_snapshot`, `price_paise`, `quantity`, `is_demo`.
  - Table `payments`: `id`, `order_id`, `provider`, `provider_order_id`, `provider_payment_id`, `amount_paise`, `currency`, `status`, `verified_at`, `created_at`.
  - Table `coupons`: `id`, `code`, `discount_type`, `discount_value`, `minimum_order`, `maximum_discount`, `usage_limit`, `used_count`, `expires_at`, `is_active`.
  - Table `downloads`: `id`, `user_id`, `order_id`, `book_id`, `downloaded_at`.
  - Strict Row Level Security (RLS) policies for all tables.

### Phase 3: Modular Backend Service Layer
- Create `src/lib/services/`:
  - `cart-service.ts`: Server-side price resolution against database, bundle discount logic (₹159 bundle calculation), coupon validation.
  - `order-service.ts`: Atomic order creation, order number generator, inserting into `orders` and `order_items`.
  - `payment-service.ts`: Razorpay order creation, timing-safe HMAC-SHA256 signature verification, recording in `payments` ledger, idempotent webhook processor.
  - `download-service.ts`: Paid entitlement verification, short-lived signed URL generation via Supabase Storage, recording download access events in `downloads` table.
  - `admin-service.ts`: Stats calculation, product management, order inspection.

### Phase 4: Authentication, Proxy & Student Account
- Upgrade `src/proxy.ts` to enforce protection on both `/account/:path*` and `/admin/:path*`.
- Ensure server-side authorization check in `src/app/admin/page.tsx` and `src/app/admin/products/page.tsx`.
- Enhance `src/app/login/login-form.tsx` with password reset dialog and query parameter `?next=` respect.
- Upgrade `src/app/account/page.tsx` to show verified download badges, order details, and item snapshots.

### Phase 5: Demo PDF Generation
- Generate 4 authentic, high-quality Class 10 educational PDFs in `public/demo-materials/`:
  - `pyq-demo.pdf` (CBSE Class 10 PYQ Practice Sampler)
  - `repeated-topics-demo.pdf` (Most Repeated Topics — Illustrative Revision Guide)
  - `important-questions-demo.pdf` (Important Questions — Demo Practice Set)
  - `board-exam-guide-demo.pdf` (Board Exam Preparation Guide — Demo Edition)
- Each document includes prominent demo watermarks/headers and clear disclaimers.

### Phase 6: Brand Identity & UI/UX Elevation
- Refactor `src/components/book-agent-storefront.tsx`:
  - Eliminate the distracting meme rail and floating drawer.
  - Restore clean layout without right-padding distortions.
  - Integrate subtle, witty Class 10 study copy naturally.
  - Ensure 5 core products match official pricing.
  - Provide direct seamless checkout flow with state persistence.

### Phase 7: Secure Digital Delivery & Admin Suite
- Modernize Admin Dashboard:
  - Metric summary: total revenue, orders, active products, registered students.
  - Product manager: create, edit, deactivate, toggle demo, upload PDF & cover.
  - Orders ledger: inspect order status, items, and payment transactions.

### Phase 8: Testing, Scalability & QA
- Implement comprehensive automated test suite with `node:test`.
- Validate:
  - Price calculations & bundle math.
  - Razorpay signature verification & timing attacks.
  - Webhook idempotency.
  - PDF access control & download logging.
  - Role-based authorization.
- Prepare k6 load testing scenarios for 15,000 concurrent user architecture.

### Phase 9: Deployment & Operational Documentation
- Produce all remaining markdown guides: `SYSTEM_ARCHITECTURE.md`, `ENV_SETUP.md`, `DATABASE_SETUP.md`, `PAYMENT_SETUP.md`, `STORAGE_SETUP.md`, `ADMIN_SETUP.md`, `DEPLOYMENT.md`, `LOAD_TESTING.md`, `SECURITY_CHECKLIST.md`, and `FINAL_QA_REPORT.md`.

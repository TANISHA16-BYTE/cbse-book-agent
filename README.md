# Book Agent — CBSE Class 10 Educational Platform

**Book Agent** is an educational e-commerce platform designed for CBSE Class 10 students and parents.

> *"10 Years of PYQs. Most Repeated Topics. Important Questions. One Smart Preparation Kit."*

---

## 1. Stack & Architecture

- **Frontend:** Next.js 16.4.6 (Turbopack, App Router), React 19.3.0, TypeScript 5, Tailwind CSS 4.3.3, Framer Motion 14, Lucide React.
- **Backend & Database:** Next.js Server Components, Server-Side API Handlers, Supabase PostgreSQL (with Row-Level Security), Supabase Auth (@supabase/ssr).
- **Storage:** Supabase Storage (Private S3-compatible bucket `study-pdfs` with zero-trust authenticated signed downloads).
- **Payment Processing:** Razorpay (Test Mode for development, compliant server signature verification, idempotent webhooks).
- **Validation:** Zod schemas on all API boundaries and zero-trust pricing calculations.

---

## 2. Core Features

1. **Editorial Storefront:** Warm cream & deep burgundy aesthetic with subtle, relatable study humor ("Boards are coming. Panic is optional.", "Your syllabus called. It wants a study plan.").
2. **5 Initial Core Products:**
   - 10 Years of PYQs — ₹59
   - Most Repeated Topics — ₹49
   - Important Questions — ₹39
   - Board Exam Guide — ₹39
   - Complete Preparation Bundle — ₹159 (Saves ₹27 automatically).
3. **Student Account & Library:**
   - Sign in / Sign up with email confirmation and password reset.
   - Protected dashboard (`/account`) listing verified purchases with instant download buttons.
   - Order history with human-readable order references (`BA-2026-XXXXX`).
4. **Admin Console (`/admin`):**
   - Protected by both proxy middleware and server-side role validation.
   - Live platform metrics: Verified Revenue, Total Orders, Active Catalogue Products, Registered Students.
   - Product Management (`/admin/products`): Upload reviewed PDFs to private storage, publish products, toggle active/archived state, and one-click demo material seed.
   - Recent orders ledger with payment status tracking.
5. **Secure PDF Delivery:**
   - Zero public PDF URLs.
   - Downloads checked against paid orders on the server.
   - 60-second expiring signed URLs.
   - Audit logging in `downloads` table.

---

## 3. Quick Start & Local Development

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env.local
# Add your Supabase and Razorpay Test Mode keys (see ENV_SETUP.md)

# 3. Run automated test suite
npm test

# 4. Run lint check
npm run lint

# 5. Run production build
npm run build

# 6. Start development server
npm run dev
```

Visit http://localhost:3000 to view the storefront.

---

## 4. Documentation Index

- [PROJECT_AUDIT.md](./PROJECT_AUDIT.md) — Comprehensive technical audit of previous state and fixes.
- [SYSTEM_ARCHITECTURE.md](./SYSTEM_ARCHITECTURE.md) — High-level diagrams, data flow, and subsystems.
- [IMPLEMENTATION_PLAN.md](./IMPLEMENTATION_PLAN.md) — Multi-phase execution and milestones.
- [ENV_SETUP.md](./ENV_SETUP.md) — Complete environment variable reference by name and purpose.
- [DATABASE_SETUP.md](./DATABASE_SETUP.md) — Schema, migrations, triggers, and RLS policies.
- [PAYMENT_SETUP.md](./PAYMENT_SETUP.md) — Razorpay Test Mode and Live activation instructions.
- [STORAGE_SETUP.md](./STORAGE_SETUP.md) — Private bucket configuration and signed URL delivery.
- [ADMIN_SETUP.md](./ADMIN_SETUP.md) — Superadmin role assignment and dashboard manual.
- [DEPLOYMENT.md](./DEPLOYMENT.md) — Production deployment instructions (Vercel/Node + Supabase).
- [LOAD_TESTING.md](./LOAD_TESTING.md) — 15,000 concurrent user scaling analysis and k6 setup.
- [SECURITY_CHECKLIST.md](./SECURITY_CHECKLIST.md) — Security guardrails, defense-in-depth, and RLS.
- [FINAL_QA_REPORT.md](./FINAL_QA_REPORT.md) — Test results, user journey verification, and status.

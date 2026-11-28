# Book Agent — Environment Variables Specification

> **SECURITY NOTE:** Never commit actual secrets or `.env.local` files to source control. Secret values must be configured strictly in your hosting platform dashboard (e.g. Vercel Project Settings) or local `.env.local`.

---

## 1. Required Variables (By Name & Purpose)

| Variable Name | Environment | Purpose | Example / Format |
|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Public / Client & Server | Supabase project API base URL | `https://xyzproject.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public / Client & Server | Public anonymous API key with RLS enforcement | `eyJhbGciOi...` |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server-Only (Secret)** | Privileged key for admin tasks, private bucket signed URLs, and order operations | `eyJhbGciOi...` |
| `RAZORPAY_KEY_ID` | Server & Payment Client | Razorpay Key ID | `rzp_test_...` (Test) or `rzp_live_...` (Live) |
| `RAZORPAY_KEY_SECRET` | **Server-Only (Secret)** | Razorpay API Secret for order creation & signature verification | Alphanumeric secret |
| `RAZORPAY_WEBHOOK_SECRET` | **Server-Only (Secret)** | Secret configured in Razorpay Webhooks dashboard for raw signature check | String |
| `RAZORPAY_TEST_MODE` | Server | Explicit toggle for test mode validation | `true` (Test) or `false` (Production) |
| `NEXT_PUBLIC_SITE_URL` | Public / Client & Server | Canonical site URL for metadata, sitemaps, and auth redirects | `https://bookagent.in` or `http://localhost:3000` |

---

## 2. Optional Integrations

| Variable Name | Environment | Purpose |
|---|---|---|
| `RESEND_API_KEY` | Server-Only (Secret) | Resend API key for transactional email receipts. |
| `ORDER_EMAIL_FROM` | Server-Only | Sender email address for order receipts (e.g. `orders@bookagent.in`). |
| `UPSTASH_REDIS_REST_URL` | Server-Only | Upstash Redis URL for distributed rate limiting across serverless regions. |
| `UPSTASH_REDIS_REST_TOKEN` | Server-Only (Secret) | Upstash Redis Bearer token. |

---

## 3. Strict Boundary Rules

1. **Never prefix secrets with `NEXT_PUBLIC_`:** Any variable prefixed with `NEXT_PUBLIC_` is baked into the browser bundle at build time. `SUPABASE_SERVICE_ROLE_KEY` and `RAZORPAY_KEY_SECRET` must NEVER have this prefix.
2. **Automated Verification:** The automated test suite (`tests/book-agent.test.mjs`) asserts that no server secrets exist with a `NEXT_PUBLIC_` prefix.

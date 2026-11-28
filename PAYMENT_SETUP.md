# Book Agent — Razorpay Payment Setup Guide

This guide describes how to configure and operate the Razorpay integration for both **Test Mode** (development) and **Live Production Mode**.

---

## 1. Architecture & Security Invariants

1. **Zero-Trust Pricing:** The frontend sends only `bookId` and `quantity`. Product prices, bundle discounts, and coupons are resolved strictly on the server from the database.
2. **Cryptographic Verification:** Every completed payment is verified on the server using HMAC-SHA256 (`timingSafeEqual`) against `order_id|payment_id` with `RAZORPAY_KEY_SECRET`.
3. **Capture Confirmation:** In addition to signature checking, the server fetches the payment record directly from the Razorpay API to confirm that the amount and currency match the internal order and that the status is `captured`.
4. **Idempotency:** Payment confirmations in `/api/checkout/verify` and `/api/webhooks/razorpay` check for prior `paid` status before updating, preventing double fulfillment.
5. **No Card Data Storage:** Card numbers, CVVs, UPI PINs, and banking credentials are never received, handled, or stored by Book Agent servers.

---

## 2. Test Mode Configuration (Development)

1. Sign in to your [Razorpay Dashboard](https://dashboard.razorpay.com/).
2. Switch the top toggle to **Test Mode**.
3. Navigate to **Account & Settings** → **API Keys**.
4. Generate a Test Key Pair (`rzp_test_...` and secret).
5. In `.env.local`, set:
   ```env
   RAZORPAY_KEY_ID=rzp_test_YOUR_KEY_ID
   RAZORPAY_KEY_SECRET=YOUR_TEST_SECRET
   RAZORPAY_TEST_MODE=true
   ```
6. Use Razorpay test payment credentials during checkout:
   - **UPI:** Success UPI ID: `success@razorpay`
   - **Cards:** Any 4000-0000-0000-0002 card with future expiry and any CVV.
   - **Netbanking:** Select any test bank and choose Success on the gateway simulation screen.

---

## 3. Webhook Configuration

1. In Razorpay Dashboard, navigate to **Account & Settings** → **Webhooks**.
2. Click **Add New Webhook**.
3. **Webhook URL:** `https://your-domain.com/api/webhooks/razorpay`
4. **Secret:** Enter a secure secret (e.g. 32-character random string).
5. **Active Events:**
   - `payment.captured`
   - `order.paid`
6. Set `RAZORPAY_WEBHOOK_SECRET=your_secret` in your environment.

---

## 4. Live Mode Activation Requirements

> **LEGAL & COMPLIANCE NOTICE:**
> Live payment activation requires completion of business KYC, bank account verification, and authorized adult/business account ownership directly in the Razorpay dashboard. Do not switch `RAZORPAY_TEST_MODE=false` until:
> 1. Business KYC is approved by Razorpay.
> 2. Genuine reviewed PDFs (not demo PDFs) are uploaded and published.
> 3. Terms of Service, Refund Policy, and Privacy Policy are customized with registered business details.

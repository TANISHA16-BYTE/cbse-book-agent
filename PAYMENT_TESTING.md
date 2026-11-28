# Book Agent — Razorpay test-mode checkout

This patch connects the homepage cart to the database catalogue and adds four clearly labelled demo products for testing only. Demo products have no PDFs and **cannot be paid for with live Razorpay credentials**.

## 1. Apply the database migration

Open the Supabase project used by Book Agent, open SQL Editor, and run the complete contents of:

`supabase/migrations/20261127_payment_test_catalogue.sql`

This adds the `slug`, `is_demo`, and `discount_paise` fields needed by this patch.

## 2. Configure Razorpay test credentials locally

In the project's `.env.local`, add or update these entries using the Test Mode API keys from the Razorpay account:

```dotenv
RAZORPAY_TEST_MODE=true
RAZORPAY_KEY_ID=rzp_test_REPLACE_WITH_TEST_KEY_ID
RAZORPAY_KEY_SECRET=REPLACE_WITH_TEST_KEY_SECRET
```

Do not paste keys into chat, commit them, or put them in `NEXT_PUBLIC_*` variables. The server rejects live keys while `RAZORPAY_TEST_MODE=true`, and rejects test keys if test mode is disabled.

Test-mode orders do not send customer confirmation emails. The account page labels them as `TEST PAYMENT · NO PDF`.

## 3. Seed the demo catalogue

Start the app and sign in with an account that already has the Book Agent admin role:

```bash
npm run dev -- --port 3001
```

Open `/admin/products` and click **Create / refresh 4 demo products**. This action is admin-only and safe to repeat. It creates or refreshes four products using the homepage slugs `pyq`, `repeated`, `important`, and `guide`.

If the account is not an admin, do not change roles or bypass access controls. Ask the authorized project administrator to perform this step.

## 4. Test the complete flow

1. Add one or more products on the homepage.
2. Choose **Continue to secure checkout**. The selected slugs and quantities are transferred to the catalogue.
3. Sign in if prompted.
4. Confirm the cart and total, then open Razorpay Checkout.
5. Use Razorpay's own Test Mode test instruments for UPI, cards, and netbanking. Available instruments depend on the payment methods enabled for the Razorpay account.
6. A successful, captured test payment should redirect to `/account?payment=success`. The account history labels the purchase as test-only; it does not offer a PDF download.

No real money should move while using test credentials. Never enter real UPI PINs, card PINs, OTPs, or banking passwords into a test.

## 5. Replace demo products later

On `/admin/products`, choose the matching homepage product in **Homepage product to replace**, then upload the reviewed, original/licensed PDF. The upload replaces that demo catalogue row, sets `is_demo=false`, and stores the PDF privately.

Demo products are rejected by the live checkout path. Do not turn on live payments until real files, prices, policies, and the payment account's required verification are ready. Any live-payment account setup and compliance should be handled by the eligible adult/business account owner; do not bypass identity or age requirements.

## 6. Validate the code

From the project directory:

```bash
npm run lint
npm run build
```

The patch does not apply the SQL migration automatically because database schema changes must be deliberately run in the correct Supabase project.

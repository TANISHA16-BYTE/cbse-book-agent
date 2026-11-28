# Book Agent — Security Guardrails & Checklist

---

## 1. Security Invariants Verified

- [x] **Zero-Trust Pricing:** Client prices are ignored; server resolves prices from database.
- [x] **Secret Isolation:** `SUPABASE_SERVICE_ROLE_KEY` and `RAZORPAY_KEY_SECRET` are never exposed to the client.
- [x] **Proxy Guard:** `/account/:path*` and `/admin/:path*` are protected by middleware and server components.
- [x] **Private Storage:** Bucket `study-pdfs` is private (`public = false`).
- [x] **HMAC Signature Check:** Payment signatures verified with `crypto.timingSafeEqual` against timing attacks.
- [x] **Raw Webhook Verification:** Webhook signatures verified using unparsed request body.
- [x] **Idempotency:** Duplicate payment webhooks are discarded without double fulfillment.
- [x] **Download Authorization:** Only verified paid orders unlock temporary 60-second download links.
- [x] **Audit Trail:** Every download access is logged in the `downloads` table.
- [x] **Content-Security Headers:** Disallows public indexing on `/account`, `/admin`, and `/api`.

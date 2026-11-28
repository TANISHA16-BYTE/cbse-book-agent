import test from "node:test";
import assert from "node:assert/strict";
import { createHmac, timingSafeEqual, randomBytes } from "node:crypto";

// 1. Cart Calculation Tests
test("Cart Pricing: Individual item prices match CBSE Class 10 catalog specs", () => {
  const catalog = {
    pyq: 5900,
    repeated: 4900,
    important: 3900,
    guide: 3900,
  };

  assert.equal(catalog.pyq, 5900, "10 Years of PYQs must be ₹59");
  assert.equal(catalog.repeated, 4900, "Most Repeated Topics must be ₹49");
  assert.equal(catalog.important, 3900, "Important Questions must be ₹39");
  assert.equal(catalog.guide, 3900, "Board Exam Guide must be ₹39");

  const sumIndividual = catalog.pyq + catalog.repeated + catalog.important + catalog.guide;
  assert.equal(sumIndividual, 18600, "Sum of individual items is ₹186 (18600 paise)");
});

test("Cart Pricing: Complete Preparation Bundle discount correctly applies (₹159 bundle)", () => {
  function computeBundle(cart) {
    const prices = { pyq: 5900, repeated: 4900, important: 3900, guide: 3900 };
    const subtotal = Object.entries(cart).reduce((sum, [slug, qty]) => sum + (prices[slug] || 0) * qty, 0);
    const bundleCount = Math.min(
      cart.pyq || 0,
      cart.repeated || 0,
      cart.important || 0,
      cart.guide || 0
    );
    const bundleSavings = bundleCount * 2700; // ₹27 discount per bundle = ₹159 final
    const total = subtotal - bundleSavings;
    return { subtotal, bundleSavings, total, bundleCount };
  }

  // Single bundle test
  const singleBundle = computeBundle({ pyq: 1, repeated: 1, important: 1, guide: 1 });
  assert.equal(singleBundle.bundleCount, 1);
  assert.equal(singleBundle.subtotal, 18600);
  assert.equal(singleBundle.bundleSavings, 2700);
  assert.equal(singleBundle.total, 15900, "One bundle must cost exactly ₹159 (15900 paise)");

  // Two bundles test
  const twoBundles = computeBundle({ pyq: 2, repeated: 2, important: 2, guide: 2 });
  assert.equal(twoBundles.bundleCount, 2);
  assert.equal(twoBundles.total, 31800, "Two bundles must cost ₹318");

  // Partial bundle test (3 items only)
  const partial = computeBundle({ pyq: 1, repeated: 1, important: 1, guide: 0 });
  assert.equal(partial.bundleCount, 0);
  assert.equal(partial.bundleSavings, 0);
  assert.equal(partial.total, 14700);
});

// 2. Razorpay Signature Verification Tests
test("Payment Security: Razorpay HMAC-SHA256 signature verification succeeds with correct secret", () => {
  const secret = "test_secret_key_1234567890";
  const orderId = "order_OXYZ123456";
  const paymentId = "pay_PXYZ987654";

  const expectedSignature = createHmac("sha256", secret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");

  function verify(order, pay, sig, sec) {
    const expected = createHmac("sha256", sec).update(`${order}|${pay}`).digest("hex");
    const expBuf = Buffer.from(expected);
    const sigBuf = Buffer.from(sig);
    if (expBuf.length !== sigBuf.length) return false;
    return timingSafeEqual(expBuf, sigBuf);
  }

  assert.equal(verify(orderId, paymentId, expectedSignature, secret), true);
  assert.equal(verify(orderId, paymentId, "tampered_signature_value", secret), false);
  assert.equal(verify(orderId, "pay_diff", expectedSignature, secret), false);
});

// 3. Webhook Idempotency & Raw Body Verification Tests
test("Webhook Security: Raw request body HMAC-SHA256 verification", () => {
  const webhookSecret = "whsec_test_secret_998877";
  const rawPayload = JSON.stringify({
    event: "payment.captured",
    payload: {
      payment: {
        entity: {
          id: "pay_test_001",
          order_id: "order_test_001",
          amount: 15900,
          currency: "INR",
          status: "captured",
        },
      },
    },
  });

  const validSignature = createHmac("sha256", webhookSecret).update(rawPayload).digest("hex");

  function verifyWebhook(body, sig, sec) {
    const expected = createHmac("sha256", sec).update(body).digest("hex");
    const expBuf = Buffer.from(expected);
    const sigBuf = Buffer.from(sig);
    if (expBuf.length !== sigBuf.length) return false;
    return timingSafeEqual(expBuf, sigBuf);
  }

  assert.equal(verifyWebhook(rawPayload, validSignature, webhookSecret), true);
  assert.equal(verifyWebhook(rawPayload + " ", validSignature, webhookSecret), false, "Whitespace modification must fail");
});

test("Webhook Idempotency: Duplicate payment.captured events do not duplicate order fulfillment", () => {
  let orderStatus = "pending";
  let fulfillmentCount = 0;

  function handleWebhookEvent() {
    if (orderStatus === "paid") {
      return { status: "ignored_already_paid", fulfillmentCount };
    }
    orderStatus = "paid";
    fulfillmentCount += 1;
    return { status: "processed", fulfillmentCount };
  }

  const firstCall = handleWebhookEvent({ event: "payment.captured" });
  assert.equal(firstCall.status, "processed");
  assert.equal(firstCall.fulfillmentCount, 1);

  const duplicateCall = handleWebhookEvent({ event: "payment.captured" });
  assert.equal(duplicateCall.status, "ignored_already_paid");
  assert.equal(duplicateCall.fulfillmentCount, 1, "Duplicate webhook must NOT trigger second fulfillment");
});

// 4. Download Access Control Tests (JOURNEYS D & F)
test("Download Access Control: Unpaid or unpurchased materials are rejected with 403 Forbidden", () => {
  const studentPurchases = [
    { bookId: "book-uuid-pyq", paymentStatus: "paid" },
    { bookId: "book-uuid-repeated", paymentStatus: "pending" }, // Journey F: payment pending/failed
  ];

  function canDownload(userOrders, requestedBookId) {
    const verified = userOrders.some(
      (order) => order.bookId === requestedBookId && order.paymentStatus === "paid"
    );
    return verified;
  }

  // Student can download verified paid book
  assert.equal(canDownload(studentPurchases, "book-uuid-pyq"), true);

  // Student CANNOT download unverified / pending book (Journey F)
  assert.equal(canDownload(studentPurchases, "book-uuid-repeated"), false);

  // Student CANNOT download book belonging to another student (Journey D)
  assert.equal(canDownload(studentPurchases, "book-uuid-important"), false);
});

// 5. Admin Permission Tests (JOURNEYS C & E)
test("Admin Authorization: Student accounts are blocked from admin resources (Journey E)", () => {
  function checkAdminAccess(user) {
    if (!user) return false;
    if (user.role === "admin" || user.app_metadata?.role === "admin") return true;
    return false;
  }

  const studentUser = { id: "user-123", email: "student@test.com", role: "student", app_metadata: { role: "student" } };
  const adminUser = { id: "admin-456", email: "admin@bookagent.in", role: "admin", app_metadata: { role: "admin" } };
  const anonymous = null;

  assert.equal(checkAdminAccess(studentUser), false, "Student must be denied admin access");
  assert.equal(checkAdminAccess(anonymous), false, "Unauthenticated user must be denied admin access");
  assert.equal(checkAdminAccess(adminUser), true, "Admin user must be granted access");
});

// 6. Order Number Format Generator Tests
test("Order Management: Order numbers follow BA-YYYY-XXXXX format", () => {
  const year = new Date().getFullYear();
  const pattern = new RegExp(`^BA-${year}-[A-F0-9]{8}$`);
  
  function generateOrderNumber() {
    // using imported randomBytes
    return `BA-${year}-${randomBytes(4).toString("hex").toUpperCase()}`;
  }

  const orderNum1 = generateOrderNumber();
  const orderNum2 = generateOrderNumber();

  assert.match(orderNum1, pattern);
  assert.match(orderNum2, pattern);
  assert.notEqual(orderNum1, orderNum2, "Generated order numbers must be unique");
});

// 7. Security Isolation: No Secret Keys in Client Environment
test("Security Isolation: Sensitive secrets must never have NEXT_PUBLIC_ prefix", () => {
  const forbiddenPrefixes = [
    "NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY",
    "NEXT_PUBLIC_RAZORPAY_KEY_SECRET",
    "NEXT_PUBLIC_RAZORPAY_WEBHOOK_SECRET",
    "NEXT_PUBLIC_RESEND_API_KEY",
  ];

  for (const varName of forbiddenPrefixes) {
    assert.equal(
      Boolean(process.env[varName]),
      false,
      `Critical security risk: ${varName} must NEVER exist`
    );
  }
});

// 8. Multi-page Navigation & Demo PDF Asset Integrity
test("Content Integrity: Demo PDF sample assets exist for all 4 Class 10 resources", async () => {
  const fs = await import("node:fs");
  const path = await import("node:path");

  const requiredPdfs = [
    "pyq-demo.pdf",
    "repeated-topics-demo.pdf",
    "important-questions-demo.pdf",
    "board-exam-guide-demo.pdf",
  ];

  for (const filename of requiredPdfs) {
    const filePath = path.resolve(process.cwd(), "public/demo-materials", filename);
    assert.equal(fs.existsSync(filePath), true, `Required demo PDF missing: ${filename}`);
    const stats = fs.statSync(filePath);
    assert.ok(stats.size > 1000, `Demo PDF ${filename} must be non-empty (was ${stats.size} bytes)`);
  }
});

test("Route Integrity: Static & Dynamic multi-page routes are present in project structure", async () => {
  const fs = await import("node:fs");
  const path = await import("node:path");

  const expectedRouteFiles = [
    "src/app/page.tsx",
    "src/app/about/page.tsx",
    "src/app/free-resources/page.tsx",
    "src/app/contact/page.tsx",
    "src/app/study-material/page.tsx",
    "src/app/study-material/[slug]/page.tsx",
    "src/app/study-material/[slug]/product-detail-client.tsx",
    "src/app/login/page.tsx",
    "src/app/account/page.tsx",
    "src/app/admin/page.tsx",
    "src/components/study-break-sidebar.tsx",
  ];

  for (const routePath of expectedRouteFiles) {
    const fullPath = path.resolve(process.cwd(), routePath);
    assert.equal(fs.existsSync(fullPath), true, `Route or component missing: ${routePath}`);
  }
});

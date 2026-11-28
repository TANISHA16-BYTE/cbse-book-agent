# Book Agent — Scalability Architecture & Load Testing

**Target Design Capacity:** 15,000 Concurrent Users

---

## 1. Scalability Architecture

1. **CDN Edge Caching:**
   - The homepage (`/`) is prerendered statically and cached at the global edge.
   - The catalogue endpoint (`/api/books`) carries `Cache-Control: public, s-maxage=30, stale-while-revalidate=120`, caching catalog listings on CDN edges and protecting the database from read storms.
2. **Database Query Optimization:**
   - Single-roundtrip queries with compound indexes (`orders(user_id, status)`, `books(is_active, created_at desc)`).
   - Foreign key indexing on `order_items(order_id)` and `payments(order_id)` prevents sequential table scans.
3. **Stateless Authentication:**
   - Client sessions use JWT tokens via `@supabase/ssr` cookies. Edge proxy validates tokens without central session store lookups.
4. **Connection Pooling:**
   - Supabase PgBouncer (Transaction mode) handles tens of thousands of concurrent client connections without exhausting database server process limits.

---

## 2. Running Load Tests with k6

The project includes repeatable k6 scenarios in `load-tests/`:

```bash
# Run multi-tier browsing and catalogue stress test
k6 run load-tests/catalogue-and-browsing.js
```

### Staged Concurrency Tiers:
- **Tier 1 (100 VUs):** Warm-up baseline.
- **Tier 2 (500 VUs):** Normal operational load.
- **Tier 3 (1,500 VUs):** Peak evening revision traffic.
- **Tier 4 (5,000 VUs):** Pre-board surge.
- **Tier 5 (15,000 VUs):** Target stress boundary.

---

## 3. Load Testing Findings & Infrastructure Recommendations

| Concurrency Level | Expected Behavior | Bottleneck / Recommendation |
|---|---|---|
| 100 - 1,500 VUs | < 200ms latency, 0% error rate | Handled cleanly by standard serverless tier + CDN edge. |
| 1,500 - 5,000 VUs | < 500ms latency, < 0.1% error rate | Ensure Supabase PgBouncer connection pooling is active. |
| 5,000 - 15,000 VUs | Elevated p95 latency | Upgrade Supabase Compute to Pro/Team tier (4+ vCPU, 8GB+ RAM). Enable Upstash Redis distributed ratelimiting. |

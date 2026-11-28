# Book Agent — Database Setup & SQL Migrations

Book Agent uses Supabase PostgreSQL with strict Row Level Security (RLS), relational constraints, and version-controlled SQL migrations.

---

## 1. Migration Sequence

Migrations are located in `supabase/migrations/`:

1. `schema.sql`: Initial `books` table foundation.
2. `20261126_commerce_foundation.sql`: Initial orders, support requests, and bucket creation.
3. `20261127_payment_test_catalogue.sql`: Catalogue slug indexes and demo product tags.
4. `20261127_production_schema.sql`: **Complete production schema**, including:
   - `profiles` table with foreign key to `auth.users` and automatic trigger.
   - `order_items` table storing title snapshots, unit price in paise, and quantities.
   - `payments` ledger table storing gateway IDs, amount in paise, currency, and verification timestamps.
   - `downloads` audit table recording authenticated file access events.
   - `coupons` table with minimum order and maximum discount controls.
   - Additional columns on `orders`: `order_number` (`BA-2026-XXXXX`), `subtotal_paise`, `discount_paise`.
   - Comprehensive RLS policies on all tables.

---

## 2. How to Apply Migrations

### Option A: Supabase Dashboard SQL Editor (Recommended for First-Time Setup)
1. Open your Supabase Project dashboard.
2. Navigate to **SQL Editor**.
3. Copy the contents of `supabase/migrations/20261127_production_schema.sql`.
4. Click **Run**.
5. The script runs with `IF NOT EXISTS` guards, so it is safe to execute on top of existing databases without losing data.

### Option B: Supabase CLI
```bash
supabase db push
```

---

## 3. Row Level Security (RLS) Summary

- **`profiles`:** Authenticated users can view and update only their own profile (`auth.uid() = id`).
- **`books`:** Anonymous and authenticated users can view active products (`is_active = true`). Mutation is restricted to the service role.
- **`orders`:** Authenticated users can view only their own orders (`auth.uid() = user_id`).
- **`order_items`:** Authenticated users can view only items belonging to their own orders.
- **`payments`:** Authenticated users can view only payments belonging to their own orders.
- **`downloads`:** Authenticated users can view and log only their own download access events.

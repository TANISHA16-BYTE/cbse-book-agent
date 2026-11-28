# Book Agent — Admin Setup & Management Manual

---

## 1. How to Assign Admin Role

Admin privileges must be assigned through authorized server-side metadata or SQL:

### Method A: Supabase SQL Editor (Recommended)
```sql
-- 1. Grant admin role in auth.users app_metadata
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
where email = 'admin@bookagent.in';

-- 2. Update role in public.profiles table
update public.profiles
set role = 'admin'
where email = 'admin@bookagent.in';
```

---

## 2. Admin Dashboard Capabilities (`/admin`)

- **Operations Overview:** Live metrics for Verified Revenue, Total Orders, Active Catalogue Products, and Registered Students.
- **Orders Ledger:** Real-time stream of all transactions, internal order numbers, customer IDs, and payment status.
- **Product Manager (`/admin/products`):**
  - **Upload PDF:** Direct upload of reviewed PDFs to the private `study-pdfs` bucket with automatic catalogue publishing.
  - **Catalogue Table:** Search and filter products, toggle active/archived status, inspect demo badges.
  - **Seed Demo Materials:** One-click button that uploads the 4 official demo PDFs to private storage and configures them for test-mode checkout.

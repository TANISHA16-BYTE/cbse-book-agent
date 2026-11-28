# Book Agent — Digital PDF Storage Setup

Book Agent delivers paid educational PDFs through a private Supabase Storage bucket with zero-trust signed URLs.

---

## 1. Storage Bucket Specification

- **Bucket Name:** `study-pdfs`
- **Visibility:** **Private** (`public = false`)
- **Allowed MIME Types:** `application/pdf`
- **File Size Limit:** 25 MB (`26214400` bytes)

---

## 2. Bucket Creation SQL

The production migration automatically creates or updates the bucket:

```sql
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('study-pdfs', 'study-pdfs', false, 26214400, array['application/pdf'])
on conflict (id) do update set
  public = false,
  file_size_limit = 26214400,
  allowed_mime_types = array['application/pdf'];
```

---

## 3. Download Verification Flow

When a student clicks "Download PDF" (`GET /api/download/[bookId]`):

1. **Authentication Check:** Next.js server validates the student session.
2. **Entitlement Verification:** Server queries `orders` and `order_items` to ensure the student has a verified `paid` order containing this `bookId`.
3. **File Resolution:** Server retrieves the private `file_path` from `books`.
4. **Signed URL Generation:** Server calls Supabase Storage API using `SUPABASE_SERVICE_ROLE_KEY` to generate a temporary download URL that expires in **60 seconds**.
5. **Audit Logging:** The access event is recorded in the `downloads` table (`user_id`, `order_id`, `book_id`, `downloaded_at`).
6. **Delivery:** The student is redirected to the temporary signed URL with `Cache-Control: private, no-store`.

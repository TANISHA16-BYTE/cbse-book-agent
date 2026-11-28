-- Book Agent: Production Schema Migration
-- Preserves existing data, ensures all required tables, columns, foreign keys, and RLS policies exist.

create extension if not exists pgcrypto;

-- 1. PROFILES TABLE
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text not null,
  role text not null default "student" check (role in ("student", "admin")),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists profiles_role_idx on public.profiles(role);
alter table public.profiles enable row level security;

drop policy if exists "Users can view their own profile" on public.profiles;
create policy "Users can view their own profile" on public.profiles
  for select to authenticated using (auth.uid() = id);

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile" on public.profiles
  for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

-- Trigger to create profile automatically on auth.users insert
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, email, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    new.email,
    case when new.raw_app_meta_data->>'role' = 'admin' then 'admin' else 'student' end
  )
  on conflict (id) do update set
    email = excluded.email,
    full_name = coalesce(excluded.full_name, public.profiles.full_name),
    updated_at = now();
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Backfill profiles for existing users if any
insert into public.profiles (id, full_name, email, role)
select
  u.id,
  coalesce(u.raw_user_meta_data->>'full_name', split_part(u.email, '@', 1)),
  coalesce(u.email, 'unknown@bookagent.in'),
  case when u.raw_app_meta_data->>'role' = 'admin' then 'admin' else 'student' end
from auth.users u
on conflict (id) do nothing;


-- 2. BOOKS TABLE COLUMNS & INDEXES
alter table public.books add column if not exists slug text;
alter table public.books add column if not exists cover_image text;
alter table public.books add column if not exists is_demo boolean not null default false;
alter table public.books add column if not exists file_path text;
alter table public.books add column if not exists stock integer not null default 999999 check (stock >= 0);
alter table public.books add column if not exists is_featured boolean not null default false;
alter table public.books add column if not exists is_active boolean not null default true;
alter table public.books add column if not exists updated_at timestamptz not null default now();

create unique index if not exists books_slug_unique_idx on public.books(slug) where slug is not null;
create index if not exists books_is_active_created_idx on public.books(is_active, created_at desc);
create index if not exists books_category_idx on public.books(category);


-- 3. ORDERS TABLE COLUMNS & INDEXES
alter table public.orders add column if not exists order_number text;
alter table public.orders add column if not exists subtotal_paise bigint not null default 0 check (subtotal_paise >= 0);
alter table public.orders add column if not exists discount_paise bigint not null default 0 check (discount_paise >= 0);
create unique index if not exists orders_order_number_idx on public.orders(order_number) where order_number is not null;
create index if not exists orders_user_id_status_idx on public.orders(user_id, status);
create index if not exists orders_user_payment_status_idx on public.orders(user_id, payment_status, created_at desc);


-- 4. ORDER_ITEMS TABLE
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  book_id uuid not null references public.books(id) on delete restrict,
  title_snapshot text not null,
  price_paise bigint not null check (price_paise >= 0),
  quantity integer not null check (quantity > 0 and quantity <= 100),
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists order_items_order_id_idx on public.order_items(order_id);
create index if not exists order_items_book_id_idx on public.order_items(book_id);
alter table public.order_items enable row level security;

drop policy if exists "Users can view order items for their own orders" on public.order_items;
create policy "Users can view order items for their own orders" on public.order_items
  for select to authenticated using (
    exists (
      select 1 from public.orders o
      where o.id = public.order_items.order_id and o.user_id = auth.uid()
    )
  );


-- 5. PAYMENTS TABLE
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  provider text not null default "razorpay",
  provider_order_id text,
  provider_payment_id text unique,
  amount_paise bigint not null check (amount_paise >= 0),
  currency text not null default "INR",
  status text not null default "created" check (status in ("created", "authorized", "captured", "failed", "refunded")),
  verified_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists payments_order_id_idx on public.payments(order_id);
create index if not exists payments_provider_order_idx on public.payments(provider_order_id);
alter table public.payments enable row level security;

drop policy if exists "Users can view payments for their own orders" on public.payments;
create policy "Users can view payments for their own orders" on public.payments
  for select to authenticated using (
    exists (
      select 1 from public.orders o
      where o.id = public.payments.order_id and o.user_id = auth.uid()
    )
  );


-- 6. COUPONS TABLE (aligned to spec)
create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  discount_type text not null check (discount_type in ("percentage", "fixed")),
  discount_value numeric(10,2) not null check (discount_value > 0),
  minimum_order bigint not null default 0 check (minimum_order >= 0),
  maximum_discount bigint check (maximum_discount is null or maximum_discount >= 0),
  usage_limit integer check (usage_limit is null or usage_limit > 0),
  used_count integer not null default 0 check (used_count >= 0),
  expires_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.coupons add column if not exists minimum_order bigint not null default 0;
alter table public.coupons add column if not exists maximum_discount bigint;
alter table public.coupons add column if not exists usage_limit integer;

create unique index if not exists coupons_code_idx on public.coupons(upper(code));
alter table public.coupons enable row level security;

drop policy if exists "Public can query active coupons" on public.coupons;
create policy "Public can query active coupons" on public.coupons
  for select to authenticated using (is_active = true);


-- 7. DOWNLOADS TABLE
create table if not exists public.downloads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  order_id uuid not null references public.orders(id) on delete cascade,
  book_id uuid not null references public.books(id) on delete cascade,
  downloaded_at timestamptz not null default now()
);

create index if not exists downloads_user_book_idx on public.downloads(user_id, book_id);
create index if not exists downloads_order_idx on public.downloads(order_id);
alter table public.downloads enable row level security;

drop policy if exists "Users can view their own downloads" on public.downloads;
create policy "Users can view their own downloads" on public.downloads
  for select to authenticated using (auth.uid() = user_id);

drop policy if exists "Users can insert their own download logs" on public.downloads;
create policy "Users can insert their own download logs" on public.downloads
  for insert to authenticated with check (auth.uid() = user_id);


-- 8. PRIVATE STORAGE BUCKET
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('study-pdfs', 'study-pdfs', false, 26214400, array['application/pdf'])
on conflict (id) do update set
  public = false,
  file_size_limit = 26214400,
  allowed_mime_types = array['application/pdf'];

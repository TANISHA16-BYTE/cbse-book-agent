-- Book Agent: initial catalog database schema
create extension if not exists pgcrypto;

create table if not exists public.books (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  author text not null,
  description text,
  price numeric(10, 2) not null check (price >= 0),
  compare_at_price numeric(10, 2) check (
    compare_at_price is null or compare_at_price >= price
  ),
  cover_url text,
  category text not null,
  isbn text unique,
  stock integer not null default 0 check (stock >= 0),
  is_featured boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists books_active_created_idx
  on public.books (is_active, created_at desc);

create index if not exists books_category_idx
  on public.books (category);

create index if not exists books_price_idx
  on public.books (price);

create index if not exists books_featured_idx
  on public.books (is_featured)
  where is_featured = true;

alter table public.books enable row level security;

drop policy if exists "Public can view active books" on public.books;

create policy "Public can view active books"
  on public.books
  for select
  to anon, authenticated
  using (is_active = true);

-- No public insert, update, or delete policies are created.
-- Catalog management will use authenticated admin authorization
-- through a protected server-side workflow.

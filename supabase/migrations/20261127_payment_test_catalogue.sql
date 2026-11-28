-- Book Agent demo catalogue + safe Razorpay test-mode checkout
alter table public.books add column if not exists slug text;
alter table public.books add column if not exists is_demo boolean not null default false;
-- A normal UNIQUE index permits multiple NULL slugs for existing books.
create unique index if not exists books_slug_unique_idx on public.books(slug);
alter table public.orders add column if not exists discount_paise bigint not null default 0;

-- Users are managed by Supabase Auth; optional profile data
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  created_at timestamp with time zone default now()
);

-- Subscription info (simple flag until Stripe integration)
create table if not exists public.subscriptions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  is_premium boolean not null default false,
  updated_at timestamp with time zone default now()
);

-- Per-scan history and quotas
create table if not exists public.scans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  disease_name text,
  confidence numeric,
  created_at timestamp with time zone default now()
);
create index if not exists scans_user_id_created_idx on public.scans(user_id, created_at desc);

-- Affiliate products and click tracking
create table if not exists public.affiliate_products (
  id uuid primary key default gen_random_uuid(),
  disease_key text not null,
  name text not null,
  url text not null,
  active boolean not null default true
);

create table if not exists public.affiliate_clicks (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references public.affiliate_products(id) on delete set null,
  user_id uuid references auth.users(id) on delete set null,
  clicked_at timestamp with time zone default now()
);
create index if not exists affiliate_clicks_product_idx on public.affiliate_clicks(product_id, clicked_at desc);



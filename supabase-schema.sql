-- Reference schema for KL AGACOD.
-- The database has already been created in the user's Supabase project.
-- Do not rerun this file over an existing project without reviewing it.
create extension if not exists pgcrypto;

create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  phone text not null,
  created_at timestamptz default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  product_code text unique not null,
  name text not null,
  flavor text not null,
  quantity integer not null,
  price numeric(10,2) not null,
  shipping_fee numeric(10,2) not null default 0,
  stock_quantity integer not null default 0,
  track_inventory boolean not null default false,
  is_available boolean not null default true,
  image_url text,
  created_at timestamptz default now()
);

create table if not exists public.employees (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique references auth.users(id) on delete set null,
  name text not null,
  phone text not null,
  whatsapp text,
  is_active boolean not null default true,
  created_at timestamptz default now()
);

create sequence if not exists public.kl_order_seq;
create or replace function public.generate_kl_order_number()
returns text language sql as $$
  select 'KL' || to_char(now() at time zone 'Asia/Kuala_Lumpur', 'YYYYMMDD') ||
  lpad(nextval('public.kl_order_seq')::text, 5, '0');
$$;

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text unique not null default public.generate_kl_order_number(),
  customer_id uuid references public.customers(id),
  employee_id uuid references public.employees(id),
  delivery_address text not null,
  delivery_area text default 'Kuala Lumpur',
  delivery_date date,
  delivery_time text,
  subtotal numeric(10,2) not null,
  shipping_fee numeric(10,2) not null default 0,
  total_amount numeric(10,2) not null,
  payment_method text not null default 'cash' check (payment_method in ('cash','duitnow_qr')),
  payment_status text not null default 'pending' check (payment_status in ('pending','paid','partial','refunded')),
  order_status text not null default 'pending' check (order_status in ('pending','accepted','delivering','delivered','completed','cancelled','delivery_failed','rejected')),
  customer_notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  check (total_amount = subtotal + shipping_fee)
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id),
  product_name text not null,
  quantity integer not null check (quantity > 0),
  unit_price numeric(10,2) not null,
  line_total numeric(10,2) not null,
  created_at timestamptz default now(),
  check (line_total = unit_price * quantity)
);

create table if not exists public.deliveries (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id),
  employee_id uuid references public.employees(id),
  delivery_status text not null default 'pending' check (delivery_status in ('pending','accepted','delivering','delivered','failed')),
  delivered_at timestamptz,
  proof_url text,
  notes text,
  created_at timestamptz default now()
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id),
  employee_id uuid references public.employees(id),
  payment_method text not null check (payment_method in ('cash','duitnow_qr')),
  amount numeric(10,2) not null check (amount >= 0),
  payment_status text not null default 'pending' check (payment_status in ('pending','confirmed','rejected')),
  proof_url text,
  received_at timestamptz,
  notes text,
  created_at timestamptz default now()
);

create table if not exists public.whatsapp_notifications (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references public.orders(id),
  recipient text not null,
  message_status text not null default 'pending',
  external_message_id text,
  created_at timestamptz default now()
);

alter table public.customers enable row level security;
alter table public.products enable row level security;
alter table public.employees enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.deliveries enable row level security;
alter table public.payments enable row level security;
alter table public.whatsapp_notifications enable row level security;

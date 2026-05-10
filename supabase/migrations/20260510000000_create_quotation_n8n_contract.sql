-- AXIS OS - n8n create-quotation Supabase contract
-- Purpose:
--   Keep local Supabase as the single SOT while preserving the fields used by
--   the existing n8n create-quotation workflow and legacy axis-postgres data.

alter type public.axis_event_type add value if not exists 'customer.updated';

alter table public.quotations
  add column if not exists quotation_number text,
  add column if not exists source text not null default 'discord',
  add column if not exists total_amount numeric(12, 2),
  add column if not exists created_by text,
  add column if not exists notes text;

create unique index if not exists quotations_quotation_number_unique
  on public.quotations(quotation_number)
  where quotation_number is not null;

create unique index if not exists customers_phone_unique
  on public.customers(phone);

create table if not exists public.quotation_items (
  id uuid primary key default gen_random_uuid(),
  quotation_id uuid not null references public.quotations(id) on delete cascade,
  product_id text,
  name text not null,
  type text not null,
  quantity integer not null,
  price_tier text not null,
  notes text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  constraint quotation_items_name_not_blank check (length(trim(name)) > 0),
  constraint quotation_items_type_check check (type in ('product', 'service')),
  constraint quotation_items_quantity_check check (quantity > 0),
  constraint quotation_items_price_tier_check check (price_tier in ('D', 'C', 'B', 'A', 'S', 'SS')),
  constraint quotation_items_metadata_object check (jsonb_typeof(metadata) = 'object')
);

create index if not exists quotation_items_quotation_id_idx
  on public.quotation_items(quotation_id);

create index if not exists quotation_items_product_id_idx
  on public.quotation_items(product_id);

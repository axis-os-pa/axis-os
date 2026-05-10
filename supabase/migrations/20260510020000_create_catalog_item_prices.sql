-- AXIS OS - Local SOT catalog item prices for quotation totals

alter table public.quotation_items
  add column if not exists unit_price numeric(12, 2),
  add column if not exists line_total numeric(12, 2);

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'quotation_items_unit_price_non_negative'
      and conrelid = 'public.quotation_items'::regclass
  ) then
    alter table public.quotation_items
      add constraint quotation_items_unit_price_non_negative
      check (unit_price is null or unit_price >= 0);
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conname = 'quotation_items_line_total_non_negative'
      and conrelid = 'public.quotation_items'::regclass
  ) then
    alter table public.quotation_items
      add constraint quotation_items_line_total_non_negative
      check (line_total is null or line_total >= 0);
  end if;
end $$;

create table if not exists public.catalog_item_prices (
  catalog_item_id text not null references public.catalog_items(id) on delete restrict,
  price_tier text not null,
  unit_price numeric(12, 2) not null,
  currency text not null default 'USD',
  active boolean not null default true,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  primary key (catalog_item_id, price_tier),
  constraint catalog_item_prices_price_tier_check check (price_tier in ('D', 'C', 'B', 'A', 'S', 'SS')),
  constraint catalog_item_prices_unit_price_non_negative check (unit_price >= 0),
  constraint catalog_item_prices_currency_not_blank check (length(trim(currency)) > 0),
  constraint catalog_item_prices_metadata_object check (jsonb_typeof(metadata) = 'object')
);

create index if not exists catalog_item_prices_active_idx
  on public.catalog_item_prices(catalog_item_id, price_tier)
  where active = true and deleted_at is null;

with base_prices(catalog_item_id, unit_price) as (
  values
    ('jersey-sublimado', 18.00::numeric),
    ('short-deportivo', 12.00::numeric),
    ('polo-sublimado', 16.00::numeric),
    ('hoodie', 30.00::numeric),
    ('servicio-diseno', 25.00::numeric),
    ('envio', 5.00::numeric)
),
tiers(price_tier) as (
  values ('D'), ('C'), ('B'), ('A'), ('S'), ('SS')
)
insert into public.catalog_item_prices (catalog_item_id, price_tier, unit_price, currency, metadata)
select
  b.catalog_item_id,
  t.price_tier,
  b.unit_price,
  'USD',
  jsonb_build_object('source', 'mvp_flat_seed', 'requires_review', true)
from base_prices b
cross join tiers t
on conflict (catalog_item_id, price_tier) do nothing;

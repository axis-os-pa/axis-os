-- AXIS OS - Local SOT catalog items for quotation wizard

create table if not exists public.catalog_items (
  id text primary key,
  name text not null,
  type text not null,
  active boolean not null default true,
  sort_order integer not null default 100,
  allowed_price_tiers text[] not null default array['D', 'C', 'B', 'A', 'S', 'SS'],
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  constraint catalog_items_id_not_blank check (length(trim(id)) > 0),
  constraint catalog_items_name_not_blank check (length(trim(name)) > 0),
  constraint catalog_items_type_check check (type in ('product', 'service')),
  constraint catalog_items_allowed_price_tiers_not_empty check (array_length(allowed_price_tiers, 1) > 0),
  constraint catalog_items_allowed_price_tiers_check check (
    allowed_price_tiers <@ array['D', 'C', 'B', 'A', 'S', 'SS']
  ),
  constraint catalog_items_metadata_object check (jsonb_typeof(metadata) = 'object')
);

create index if not exists catalog_items_active_sort_idx
  on public.catalog_items(active, sort_order, name)
  where deleted_at is null;

insert into public.catalog_items (id, name, type, sort_order)
values
  ('jersey-sublimado', 'Jersey sublimado', 'product', 10),
  ('short-deportivo', 'Short deportivo', 'product', 20),
  ('polo-sublimado', 'Polo sublimado', 'product', 30),
  ('hoodie', 'Hoodie', 'product', 40),
  ('servicio-diseno', 'Servicio de diseno', 'service', 50),
  ('envio', 'Envio', 'service', 60)
on conflict (id) do update set
  name = excluded.name,
  type = excluded.type,
  sort_order = excluded.sort_order,
  active = true,
  deleted_at = null,
  updated_at = now();

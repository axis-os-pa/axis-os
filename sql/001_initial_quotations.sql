-- AXIS OS - Initial quotations SOT migration
-- Purpose:
--   Prepare the minimum Supabase/Postgres schema needed for n8n create-quotation
--   to stop returning Q-MOCK-0001 and insert real quotations SOT-first.
-- Notes:
--   This migration does not connect n8n or external platforms.
--   External IDs should be registered in integrations_map after sync workflows exist.

create extension if not exists pgcrypto;

create table if not exists customers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null unique,
  email text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table customers is 'AXIS SOT customers and primary contacts for MVP quotation workflows.';
comment on column customers.phone is 'Primary lookup key for Discord /crear_cotizacion contact lookup.';

create table if not exists quotations (
  id uuid primary key default gen_random_uuid(),
  quotation_number text unique,
  customer_id uuid not null references customers(id),
  status text not null default 'draft',
  source text not null default 'discord',
  total_amount numeric,
  created_by text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint quotations_status_check check (status in ('draft', 'sent', 'approved', 'cancelled')),
  constraint quotations_source_check check (source in ('discord', 'chatwoot', 'web', 'n8n', 'manual'))
);

comment on table quotations is 'Commercial quotations created SOT-first before Odoo/Alegra sync.';
comment on column quotations.quotation_number is 'Human-readable quotation number returned to Discord, for example Q-000123.';
comment on column quotations.created_by is 'Actor that initiated the quotation, usually a Discord user id for MVP.';

create table if not exists quotation_items (
  id uuid primary key default gen_random_uuid(),
  quotation_id uuid not null references quotations(id) on delete cascade,
  product_id text,
  name text not null,
  type text not null,
  quantity integer not null,
  price_tier text not null,
  notes text,
  created_at timestamptz not null default now(),
  constraint quotation_items_type_check check (type in ('product', 'service')),
  constraint quotation_items_quantity_check check (quantity > 0),
  constraint quotation_items_price_tier_check check (price_tier in ('D', 'C', 'B', 'A', 'S', 'SS'))
);

comment on table quotation_items is 'Line items confirmed in the Discord quotation wizard.';
comment on column quotation_items.product_id is 'Temporary mock catalog id for MVP; final catalog source is pending.';
comment on column quotation_items.price_tier is 'AXIS price tier selected in Discord: D, C, B, A, S, or SS.';

create table if not exists event_bus (
  id uuid primary key default gen_random_uuid(),
  event_type text not null,
  entity_type text not null,
  entity_id uuid not null,
  source text not null,
  payload jsonb not null,
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  processed_at timestamptz,
  error_message text,
  constraint event_bus_status_check check (status in ('pending', 'processing', 'processed', 'failed'))
);

comment on table event_bus is 'Internal AXIS event log used by n8n and sync workflows.';
comment on column event_bus.event_type is 'Event name such as quotation.created.';
comment on column event_bus.payload is 'Event snapshot payload. Store enough data for retries and audit.';

create table if not exists integrations_map (
  id uuid primary key default gen_random_uuid(),
  axis_entity_type text not null,
  axis_entity_id uuid not null,
  platform text not null,
  external_id text not null,
  external_url text,
  sync_status text not null default 'pending',
  last_synced_at timestamptz,
  created_at timestamptz not null default now(),
  constraint integrations_map_sync_status_check check (sync_status in ('pending', 'synced', 'failed')),
  constraint integrations_map_platform_check check (platform in ('odoo', 'alegra', 'clickup', 'chatwoot', 'discord', 'n8n'))
);

comment on table integrations_map is 'Maps AXIS SOT entities to IDs in external platforms.';
comment on column integrations_map.axis_entity_type is 'AXIS entity type, for example quotation, customer, order, invoice.';
comment on column integrations_map.external_id is 'External platform identifier, stored as text because APIs may use strings or numbers.';

-- Lookup and workflow indexes.
create index if not exists idx_customers_created_at
  on customers (created_at desc);

create index if not exists idx_quotations_customer_id
  on quotations (customer_id);

create index if not exists idx_quotations_status_created_at
  on quotations (status, created_at desc);

create index if not exists idx_quotation_items_quotation_id
  on quotation_items (quotation_id);

create index if not exists idx_quotation_items_product_id
  on quotation_items (product_id);

create index if not exists idx_event_bus_status_created_at
  on event_bus (status, created_at);

create index if not exists idx_event_bus_event_type_created_at
  on event_bus (event_type, created_at desc);

create index if not exists idx_event_bus_entity
  on event_bus (entity_type, entity_id);

create index if not exists idx_integrations_map_axis_entity
  on integrations_map (axis_entity_type, axis_entity_id);

create unique index if not exists ux_integrations_map_platform_external_id
  on integrations_map (platform, external_id);

create unique index if not exists ux_integrations_map_axis_platform
  on integrations_map (axis_entity_type, axis_entity_id, platform);

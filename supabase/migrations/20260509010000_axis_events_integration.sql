create type public.axis_event_type as enum (
  'chatwoot.message.received',
  'customer.created',
  'order.created',
  'payment.received',
  'design.approved',
  'production.started',
  'shipment.created',
  'shipment.delivered',
  'invoice.paid'
);

create type public.integration_provider as enum (
  'n8n',
  'supabase',
  'chatwoot',
  'clickup',
  'odoo'
);

create type public.conversation_status as enum (
  'open',
  'pending',
  'resolved',
  'closed'
);

alter table public.event_bus
  drop constraint if exists event_bus_event_type_not_blank;

alter table public.event_bus
  alter column event_type type public.axis_event_type
  using event_type::public.axis_event_type;

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references public.customers(id) on delete set null,
  order_id uuid references public.orders(id) on delete set null,
  provider public.integration_provider not null default 'chatwoot',
  external_conversation_id text not null,
  external_contact_id text,
  status public.conversation_status not null default 'open',
  last_message_at timestamptz,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  constraint conversations_provider_external_id_unique unique (provider, external_conversation_id),
  constraint conversations_external_id_not_blank check (length(trim(external_conversation_id)) > 0),
  constraint conversations_metadata_object check (jsonb_typeof(metadata) = 'object')
);

create table public.integration_map (
  id uuid primary key default gen_random_uuid(),
  provider public.integration_provider not null,
  internal_entity text not null,
  internal_id uuid not null,
  external_entity text not null,
  external_id text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  constraint integration_map_provider_external_unique unique (provider, external_entity, external_id),
  constraint integration_map_internal_entity_not_blank check (length(trim(internal_entity)) > 0),
  constraint integration_map_external_entity_not_blank check (length(trim(external_entity)) > 0),
  constraint integration_map_external_id_not_blank check (length(trim(external_id)) > 0),
  constraint integration_map_metadata_object check (jsonb_typeof(metadata) = 'object')
);

create index conversations_customer_id_idx on public.conversations(customer_id);
create index conversations_order_id_idx on public.conversations(order_id);
create index integration_map_internal_idx on public.integration_map(internal_entity, internal_id);
create index integration_map_provider_idx on public.integration_map(provider);

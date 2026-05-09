create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

create type public.order_type as enum (
  'nuevo_diseño',
  'usar_codigo_existente',
  'variante_de_codigo'
);

create type public.design_type as enum (
  'sin_personalizacion',
  'personalizado'
);

create type public.listing_type as enum (
  'bulk_sizes',
  'personalized'
);

create type public.payment_method as enum (
  'yappy',
  'transferencia_bancaria',
  'efectivo',
  'tarjeta',
  'stripe',
  'contra_entrega'
);

create type public.delivery_type as enum (
  'estandar',
  'fragil',
  'contra_entrega'
);

create type public.order_status as enum (
  'lead_nuevo',
  'cotizacion_enviada',
  'esperando_abono',
  'abono_confirmado',
  'esperando_diseno',
  'diseno_en_proceso',
  'esperando_aprobacion_cliente',
  'diseno_aprobado',
  'esperando_listado',
  'esperando_requisitos',
  'lista_para_produccion',
  'bloqueada_produccion',
  'en_produccion',
  'impresion',
  'costura',
  'control_calidad',
  'lista_entrega',
  'programada_entrega',
  'contra_entrega',
  'enviada',
  'entregada',
  'completada',
  'cancelada'
);

create table public.customers (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  contact_name text not null,
  phone text not null,
  email text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  constraint customers_customer_name_not_blank check (length(trim(customer_name)) > 0),
  constraint customers_contact_name_not_blank check (length(trim(contact_name)) > 0),
  constraint customers_phone_not_blank check (length(trim(phone)) > 0)
);

create table public.design_codes (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references public.customers(id) on delete set null,
  code text not null,
  design_type public.design_type not null default 'personalizado',
  title text,
  description text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  constraint design_codes_code_unique unique (code),
  constraint design_codes_code_not_blank check (length(trim(code)) > 0)
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers(id) on delete restrict,
  design_code_id uuid references public.design_codes(id) on delete set null,
  order_type public.order_type not null,
  design_type public.design_type not null,
  listing_type public.listing_type not null,
  payment_method public.payment_method,
  delivery_type public.delivery_type not null default 'estandar',
  status public.order_status not null default 'lead_nuevo',
  design_code text,
  design_deposit_paid boolean not null default false,
  desired_delivery_date date,
  delivery_address text,
  customer_notes text,
  internal_notes text,
  attachments jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  constraint orders_listing_type_matches_design_type check (
    (design_type = 'sin_personalizacion' and listing_type = 'bulk_sizes')
    or
    (design_type = 'personalizado' and listing_type = 'personalized')
  ),
  constraint orders_attachments_array check (jsonb_typeof(attachments) = 'array')
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  listing_type public.listing_type not null,
  size text not null,
  qty integer not null default 1,
  nickname text,
  number text,
  custom_fields jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  constraint order_items_size_not_blank check (length(trim(size)) > 0),
  constraint order_items_qty_positive check (qty > 0),
  constraint order_items_custom_fields_object check (jsonb_typeof(custom_fields) = 'object')
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete restrict,
  payment_method public.payment_method not null,
  amount numeric(12, 2) not null,
  is_design_deposit boolean not null default false,
  reference text,
  notes text,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  constraint payments_amount_non_negative check (amount >= 0)
);

create table public.event_bus (
  id uuid primary key default gen_random_uuid(),
  event_type text not null,
  aggregate_type text not null,
  aggregate_id uuid,
  order_id uuid references public.orders(id) on delete set null,
  payload jsonb not null default '{}'::jsonb,
  processed_at timestamptz,
  error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  constraint event_bus_event_type_not_blank check (length(trim(event_type)) > 0),
  constraint event_bus_aggregate_type_not_blank check (length(trim(aggregate_type)) > 0),
  constraint event_bus_payload_object check (jsonb_typeof(payload) = 'object')
);

create index customers_customer_name_idx on public.customers(customer_name);
create index design_codes_customer_id_idx on public.design_codes(customer_id);
create index orders_customer_id_idx on public.orders(customer_id);
create index orders_design_code_id_idx on public.orders(design_code_id);
create index orders_status_idx on public.orders(status);
create index orders_created_at_idx on public.orders(created_at);
create index order_items_order_id_idx on public.order_items(order_id);
create index payments_order_id_idx on public.payments(order_id);
create index payments_paid_at_idx on public.payments(paid_at);
create index event_bus_event_type_idx on public.event_bus(event_type);
create index event_bus_order_id_idx on public.event_bus(order_id);
create index event_bus_created_at_idx on public.event_bus(created_at);

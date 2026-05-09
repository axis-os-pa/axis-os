alter type public.payment_method add value if not exists 'cheque';
alter type public.payment_method add value if not exists 'pos';

alter type public.integration_provider add value if not exists 'alegra';
alter type public.integration_provider add value if not exists 'discord';
alter type public.integration_provider add value if not exists 'paperclip';

alter type public.axis_event_type add value if not exists 'lead.created';
alter type public.axis_event_type add value if not exists 'quotation.created';
alter type public.axis_event_type add value if not exists 'quotation.sent';
alter type public.axis_event_type add value if not exists 'quotation.approved';
alter type public.axis_event_type add value if not exists 'invoice.created';
alter type public.axis_event_type add value if not exists 'invoice.updated';
alter type public.axis_event_type add value if not exists 'invoice.cancelled';
alter type public.axis_event_type add value if not exists 'credit_note.created';
alter type public.axis_event_type add value if not exists 'design.assigned';
alter type public.axis_event_type add value if not exists 'order.production_ready';
alter type public.axis_event_type add value if not exists 'order.in_production';
alter type public.axis_event_type add value if not exists 'order.printed';
alter type public.axis_event_type add value if not exists 'order.sewing';
alter type public.axis_event_type add value if not exists 'order.quality_check';
alter type public.axis_event_type add value if not exists 'order.ready_for_delivery';
alter type public.axis_event_type add value if not exists 'order.cancelled';
alter type public.axis_event_type add value if not exists 'order.on_hold';
alter type public.axis_event_type add value if not exists 'delivery.scheduled';
alter type public.axis_event_type add value if not exists 'delivery.sent';
alter type public.axis_event_type add value if not exists 'delivery.delivered';

alter table public.customers
  add column if not exists odoo_partner_id text,
  add column if not exists alegra_contact_id text,
  add column if not exists chatwoot_contact_id text;

create table if not exists public.quotations (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers(id) on delete restrict,
  order_id uuid references public.orders(id) on delete set null,
  status text not null default 'draft',
  subtotal numeric(12, 2) not null default 0,
  tax_total numeric(12, 2) not null default 0,
  total numeric(12, 2) not null default 0,
  approved_at timestamptz,
  sent_at timestamptz,
  odoo_quotation_id text,
  alegra_quote_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  constraint quotations_status_not_blank check (length(trim(status)) > 0),
  constraint quotations_amounts_non_negative check (subtotal >= 0 and tax_total >= 0 and total >= 0),
  constraint quotations_metadata_object check (jsonb_typeof(metadata) = 'object')
);

create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers(id) on delete restrict,
  order_id uuid references public.orders(id) on delete set null,
  quotation_id uuid references public.quotations(id) on delete set null,
  invoice_number text,
  status text not null default 'draft',
  subtotal numeric(12, 2) not null default 0,
  tax_total numeric(12, 2) not null default 0,
  total numeric(12, 2) not null default 0,
  balance numeric(12, 2) not null default 0,
  odoo_invoice_id text,
  alegra_invoice_id text,
  alegra_invoice_number text,
  alegra_status text,
  alegra_pdf_url text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  constraint invoices_status_not_blank check (length(trim(status)) > 0),
  constraint invoices_amounts_non_negative check (subtotal >= 0 and tax_total >= 0 and total >= 0 and balance >= 0),
  constraint invoices_metadata_object check (jsonb_typeof(metadata) = 'object')
);

create table if not exists public.designs (
  id uuid primary key default gen_random_uuid(),
  design_code_id uuid references public.design_codes(id) on delete set null,
  order_id uuid references public.orders(id) on delete set null,
  name text,
  version integer not null default 1,
  status text not null default 'draft',
  approved_at timestamptz,
  clickup_task_id text,
  asset_url text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  constraint designs_version_positive check (version > 0),
  constraint designs_status_not_blank check (length(trim(status)) > 0),
  constraint designs_metadata_object check (jsonb_typeof(metadata) = 'object')
);

create table if not exists public.credit_notes (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid not null references public.invoices(id) on delete restrict,
  amount numeric(12, 2) not null,
  reason text,
  status text not null default 'draft',
  odoo_credit_note_id text,
  alegra_credit_note_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  constraint credit_notes_amount_non_negative check (amount >= 0),
  constraint credit_notes_status_not_blank check (length(trim(status)) > 0),
  constraint credit_notes_metadata_object check (jsonb_typeof(metadata) = 'object')
);

create table if not exists public.deliveries (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  delivery_type public.delivery_type not null default 'estandar',
  destination text,
  carrier text,
  tracking text,
  contra_entrega boolean not null default false,
  fragility text,
  declared_value numeric(12, 2),
  status text not null default 'pending',
  clickup_delivery_task_id text,
  tracking_url text,
  sent_at timestamptz,
  delivered_at timestamptz,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  constraint deliveries_declared_value_non_negative check (declared_value is null or declared_value >= 0),
  constraint deliveries_status_not_blank check (length(trim(status)) > 0),
  constraint deliveries_metadata_object check (jsonb_typeof(metadata) = 'object')
);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references public.orders(id) on delete set null,
  task_type text not null,
  status text not null default 'pending',
  assignee text,
  due_date date,
  external_task_id text,
  external_url text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  constraint tasks_task_type_not_blank check (length(trim(task_type)) > 0),
  constraint tasks_status_not_blank check (length(trim(status)) > 0),
  constraint tasks_metadata_object check (jsonb_typeof(metadata) = 'object')
);

create table if not exists public.idempotency_keys (
  id uuid primary key default gen_random_uuid(),
  key text not null,
  source text not null,
  operation text not null,
  entity_type text,
  entity_id uuid,
  response_payload jsonb,
  created_at timestamptz not null default now(),
  constraint idempotency_keys_key_unique unique (key),
  constraint idempotency_keys_key_not_blank check (length(trim(key)) > 0),
  constraint idempotency_keys_source_not_blank check (length(trim(source)) > 0),
  constraint idempotency_keys_operation_not_blank check (length(trim(operation)) > 0),
  constraint idempotency_keys_response_payload_object check (response_payload is null or jsonb_typeof(response_payload) = 'object')
);

create table if not exists public.entity_versions (
  id uuid primary key default gen_random_uuid(),
  entity_type text not null,
  entity_id uuid not null,
  version integer not null,
  changed_by text,
  source text not null,
  diff jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  constraint entity_versions_entity_type_not_blank check (length(trim(entity_type)) > 0),
  constraint entity_versions_source_not_blank check (length(trim(source)) > 0),
  constraint entity_versions_version_positive check (version > 0),
  constraint entity_versions_diff_object check (jsonb_typeof(diff) = 'object'),
  constraint entity_versions_entity_version_unique unique (entity_type, entity_id, version)
);

alter table public.orders
  add column if not exists order_number text,
  add column if not exists quotation_id uuid references public.quotations(id) on delete set null,
  add column if not exists payment_status text,
  add column if not exists listing_status text,
  add column if not exists design_status text,
  add column if not exists delivery_status text,
  add column if not exists odoo_sale_order_id text,
  add column if not exists clickup_task_id text;

create unique index if not exists orders_order_number_unique
  on public.orders(order_number)
  where order_number is not null;

alter table public.payments
  add column if not exists invoice_id uuid references public.invoices(id) on delete set null,
  add column if not exists odoo_payment_id text,
  add column if not exists alegra_payment_id text;

alter table public.integration_map
  add column if not exists external_url text,
  add column if not exists last_synced_at timestamptz,
  add column if not exists sync_status text not null default 'pending';

alter table public.event_bus
  add column if not exists entity_type text,
  add column if not exists entity_id uuid,
  add column if not exists source text not null default 'supabase',
  add column if not exists status text not null default 'pending',
  add column if not exists error_message text;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'event_bus_source_not_blank') then
    alter table public.event_bus add constraint event_bus_source_not_blank check (length(trim(source)) > 0);
  end if;

  if not exists (select 1 from pg_constraint where conname = 'event_bus_status_not_blank') then
    alter table public.event_bus add constraint event_bus_status_not_blank check (length(trim(status)) > 0);
  end if;

  if not exists (select 1 from pg_constraint where conname = 'integration_map_sync_status_not_blank') then
    alter table public.integration_map add constraint integration_map_sync_status_not_blank check (length(trim(sync_status)) > 0);
  end if;
end $$;

create index if not exists customers_odoo_partner_id_idx on public.customers(odoo_partner_id);
create index if not exists customers_alegra_contact_id_idx on public.customers(alegra_contact_id);
create index if not exists customers_chatwoot_contact_id_idx on public.customers(chatwoot_contact_id);
create index if not exists quotations_customer_id_idx on public.quotations(customer_id);
create index if not exists quotations_order_id_idx on public.quotations(order_id);
create index if not exists quotations_status_idx on public.quotations(status);
create index if not exists invoices_customer_id_idx on public.invoices(customer_id);
create index if not exists invoices_order_id_idx on public.invoices(order_id);
create index if not exists invoices_quotation_id_idx on public.invoices(quotation_id);
create index if not exists invoices_status_idx on public.invoices(status);
create index if not exists designs_design_code_id_idx on public.designs(design_code_id);
create index if not exists designs_order_id_idx on public.designs(order_id);
create index if not exists designs_status_idx on public.designs(status);
create index if not exists credit_notes_invoice_id_idx on public.credit_notes(invoice_id);
create index if not exists credit_notes_status_idx on public.credit_notes(status);
create index if not exists deliveries_order_id_idx on public.deliveries(order_id);
create index if not exists deliveries_status_idx on public.deliveries(status);
create index if not exists deliveries_tracking_idx on public.deliveries(tracking);
create index if not exists tasks_order_id_idx on public.tasks(order_id);
create index if not exists tasks_external_task_id_idx on public.tasks(external_task_id);
create index if not exists tasks_status_idx on public.tasks(status);
create index if not exists idempotency_keys_entity_idx on public.idempotency_keys(entity_type, entity_id);
create index if not exists entity_versions_entity_idx on public.entity_versions(entity_type, entity_id);
create index if not exists event_bus_entity_idx on public.event_bus(entity_type, entity_id);
create index if not exists event_bus_status_idx on public.event_bus(status);
create index if not exists integration_map_sync_status_idx on public.integration_map(sync_status);

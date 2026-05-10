# SOT-Schema-Draft

Borrador conceptual SQL para el SOT de AXIS OS.

No es SQL final. Sirve como base para migraciones reales.

## customers

Implementacion real inicial: `sql/001_initial_quotations.sql`.

```sql
create table customers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  email text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
```

Relaciones:

- `orders.customer_id`
- `quotations.customer_id`
- `invoices.customer_id`
- `conversations.customer_id`

External IDs necesarios:

- `odoo_partner_id`
- `alegra_contact_id`
- `chatwoot_contact_id`

## orders

```sql
create table orders (
  id uuid primary key,
  order_number text unique,
  customer_id uuid not null references customers(id),
  quotation_id uuid,
  design_code_id uuid,
  order_type text not null,
  design_type text not null,
  listing_type text not null,
  delivery_type text not null,
  status text not null,
  payment_status text,
  listing_status text,
  design_status text,
  delivery_status text,
  desired_delivery_date date,
  created_at timestamptz not null,
  updated_at timestamptz not null,
  deleted_at timestamptz
);
```

Relaciones:

- Pertenece a `customers`.
- Tiene `order_items`, `payments`, `deliveries`, `tasks`.

External IDs necesarios:

- `odoo_sale_order_id`
- `clickup_task_id`

## order_items

```sql
create table order_items (
  id uuid primary key,
  order_id uuid not null references orders(id),
  listing_type text not null,
  size text not null,
  qty integer not null default 1,
  nickname text,
  number text,
  custom_fields jsonb not null default '{}',
  created_at timestamptz not null
);
```

Relaciones:

- Pertenece a `orders`.

External IDs necesarios:

- Pendiente por definir.

## designs

```sql
create table designs (
  id uuid primary key,
  design_code_id uuid references design_codes(id),
  order_id uuid references orders(id),
  name text,
  version integer not null default 1,
  status text not null,
  approved_at timestamptz,
  created_at timestamptz not null,
  updated_at timestamptz not null
);
```

Relaciones:

- Puede pertenecer a `orders`.
- Puede apuntar a `design_codes`.

External IDs necesarios:

- `clickup_task_id`
- Link de archivo o diseno: Pendiente por definir.

## design_codes

```sql
create table design_codes (
  id uuid primary key,
  customer_id uuid references customers(id),
  code text not null unique,
  design_type text not null,
  title text,
  description text,
  is_active boolean not null default true,
  created_at timestamptz not null,
  updated_at timestamptz not null
);
```

Relaciones:

- Puede pertenecer a `customers`.
- Puede usarse en `orders` y `designs`.

External IDs necesarios:

- Pendiente por definir.

## quotations

Implementacion real inicial: `sql/001_initial_quotations.sql`.

```sql
create table quotations (
  id uuid primary key default gen_random_uuid(),
  quotation_number text unique,
  customer_id uuid not null references customers(id),
  status text not null default 'draft',
  source text not null default 'discord',
  total_amount numeric,
  created_by text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
```

Relaciones:

- Pertenece a `customers`.
- Puede originar `orders`.
- Tiene `quotation_items`.
- Genera evento `quotation.created` en `event_bus`.

External IDs necesarios:

- `odoo_quotation_id`
- `alegra_quote_id`

## quotation_items

Implementacion real inicial: `sql/001_initial_quotations.sql`.

```sql
create table quotation_items (
  id uuid primary key default gen_random_uuid(),
  quotation_id uuid not null references quotations(id) on delete cascade,
  product_id text,
  name text not null,
  type text not null,
  quantity integer not null,
  price_tier text not null,
  unit_price numeric(12,2),
  line_total numeric(12,2),
  notes text,
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now()
);
```

Relaciones:

- Pertenece a `quotations`.
- `product_id` usa `catalog_items.id` para productos o servicios cotizables.

External IDs necesarios:

- `odoo_sale_order_line_id`
- `alegra_item_id` si aplica.
- `unit_price` y `line_total` nacen de `catalog_item_prices`.

## catalog_items

Implementacion real: `supabase/migrations/20260510010000_create_catalog_items.sql`.

```sql
create table catalog_items (
  id text primary key,
  name text not null,
  type text not null,
  active boolean not null default true,
  sort_order integer not null default 100,
  allowed_price_tiers text[] not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
```

Relaciones:

- Alimenta el selector de productos/servicios de [[Discord]] via [[n8n]].
- Valida `quotation_items.product_id`, `type` y `price_tier`.
- Tiene precios por tier en `catalog_item_prices`.

## catalog_item_prices

Implementacion real: `supabase/migrations/20260510020000_create_catalog_item_prices.sql`.

```sql
create table catalog_item_prices (
  catalog_item_id text not null references catalog_items(id),
  price_tier text not null,
  unit_price numeric(12,2) not null,
  currency text not null default 'USD',
  active boolean not null default true,
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  primary key (catalog_item_id, price_tier)
);
```

Relaciones:

- Pertenece a `catalog_items`.
- Alimenta `quotation_items.unit_price`, `quotation_items.line_total` y los totales de `quotations`.

Pendiente:

- Revisar precios finales por tier; la semilla MVP marca `metadata.requires_review = true`.

## invoices

```sql
create table invoices (
  id uuid primary key,
  customer_id uuid not null references customers(id),
  order_id uuid references orders(id),
  quotation_id uuid references quotations(id),
  invoice_number text,
  status text not null,
  subtotal numeric(12,2),
  tax_total numeric(12,2),
  total numeric(12,2),
  balance numeric(12,2),
  created_at timestamptz not null,
  updated_at timestamptz not null
);
```

Relaciones:

- Pertenece a `customers`.
- Puede relacionarse con `orders`, `quotations`, `payments`, `credit_notes`.

External IDs necesarios:

- `odoo_invoice_id`
- `alegra_invoice_id`
- `alegra_invoice_number`
- `alegra_status`
- `alegra_pdf_url`

## payments

```sql
create table payments (
  id uuid primary key,
  order_id uuid references orders(id),
  invoice_id uuid references invoices(id),
  payment_method text not null,
  amount numeric(12,2) not null,
  is_design_deposit boolean not null default false,
  reference text,
  paid_at timestamptz,
  created_at timestamptz not null
);
```

Relaciones:

- Puede pertenecer a `orders`.
- Puede pertenecer a `invoices`.

External IDs necesarios:

- `odoo_payment_id`
- `alegra_payment_id`

## credit_notes

```sql
create table credit_notes (
  id uuid primary key,
  invoice_id uuid not null references invoices(id),
  amount numeric(12,2) not null,
  reason text,
  status text not null,
  created_at timestamptz not null
);
```

Relaciones:

- Pertenece a `invoices`.

External IDs necesarios:

- `odoo_credit_note_id`
- `alegra_credit_note_id`

## deliveries

```sql
create table deliveries (
  id uuid primary key,
  order_id uuid not null references orders(id),
  delivery_type text not null,
  destination text,
  carrier text,
  tracking text,
  contra_entrega boolean not null default false,
  fragility text,
  declared_value numeric(12,2),
  status text not null,
  sent_at timestamptz,
  delivered_at timestamptz,
  created_at timestamptz not null
);
```

Relaciones:

- Pertenece a `orders`.

External IDs necesarios:

- `clickup_delivery_task_id`
- Carrier tracking URL: Pendiente por definir.

## conversations

```sql
create table conversations (
  id uuid primary key,
  customer_id uuid references customers(id),
  order_id uuid references orders(id),
  provider text not null,
  external_conversation_id text not null,
  status text not null,
  last_message_at timestamptz,
  metadata jsonb not null default '{}',
  created_at timestamptz not null
);
```

Relaciones:

- Puede pertenecer a `customers`.
- Puede relacionarse con `orders`.

External IDs necesarios:

- `chatwoot_conversation_id`
- `chatwoot_contact_id`

## tasks

```sql
create table tasks (
  id uuid primary key,
  order_id uuid references orders(id),
  task_type text not null,
  status text not null,
  assignee text,
  due_date date,
  metadata jsonb not null default '{}',
  created_at timestamptz not null,
  updated_at timestamptz not null
);
```

Relaciones:

- Puede pertenecer a `orders`.

External IDs necesarios:

- `clickup_task_id`
- `clickup_url`

## integrations_map

Implementacion real inicial: `sql/001_initial_quotations.sql`.

```sql
create table integrations_map (
  id uuid primary key default gen_random_uuid(),
  axis_entity_type text not null,
  axis_entity_id uuid not null,
  platform text not null,
  external_id text not null,
  external_url text,
  sync_status text not null default 'pending',
  last_synced_at timestamptz,
  created_at timestamptz not null default now()
);
```

Relaciones:

- Apunta a entidades AXIS por `axis_entity_type` y `axis_entity_id`.

External IDs necesarios:

- Todos los IDs externos por plataforma.

## event_bus

Implementacion real inicial: `sql/001_initial_quotations.sql`.

```sql
create table event_bus (
  id uuid primary key default gen_random_uuid(),
  event_type text not null,
  entity_type text not null,
  entity_id uuid not null,
  source text not null,
  payload jsonb not null,
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  processed_at timestamptz,
  error_message text
);
```

Relaciones:

- Puede apuntar a cualquier entidad.

External IDs necesarios:

- Pendiente por definir.

## idempotency_keys

```sql
create table idempotency_keys (
  id uuid primary key,
  key text not null unique,
  source text not null,
  operation text not null,
  entity_type text,
  entity_id uuid,
  response_payload jsonb,
  created_at timestamptz not null
);
```

Relaciones:

- Puede apuntar a cualquier entidad.

External IDs necesarios:

- Pendiente por definir.

## entity_versions

```sql
create table entity_versions (
  id uuid primary key,
  entity_type text not null,
  entity_id uuid not null,
  version integer not null,
  changed_by text,
  source text not null,
  diff jsonb not null default '{}',
  created_at timestamptz not null
);
```

Relaciones:

- Puede apuntar a cualquier entidad.

External IDs necesarios:

- Pendiente por definir.

## Relacionado

- [[Database-Schema-Index]]
- [[SOT]]
- [[event-bus]]
- [[integrations-map]]
- [[idempotency-keys]]
- [[entity-versioning]]

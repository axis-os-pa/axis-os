create table if not exists public.invoice_orders (
  invoice_id uuid not null references public.invoices(id) on delete cascade,
  order_id uuid not null references public.orders(id) on delete restrict,
  allocated_total numeric(12, 2) not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (invoice_id, order_id),
  constraint invoice_orders_allocated_total_non_negative check (allocated_total >= 0)
);

create index if not exists invoice_orders_invoice_id_idx on public.invoice_orders(invoice_id);
create index if not exists invoice_orders_order_id_idx on public.invoice_orders(order_id);

insert into public.invoice_orders (invoice_id, order_id, allocated_total)
select
  i.id as invoice_id,
  i.order_id as order_id,
  i.total as allocated_total
from public.invoices i
where i.order_id is not null
on conflict (invoice_id, order_id) do nothing;

create or replace view public.active_invoices as
select *
from public.invoices
where lower(trim(status)) not in ('cancelled', 'cancelada', 'anulada', 'void');

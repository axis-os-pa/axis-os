insert into public.customers (
  id,
  customer_name,
  contact_name,
  phone,
  email,
  notes
) values (
  '11111111-1111-4111-8111-111111111111',
  'Cliente Demo AXIS',
  'Contacto Demo',
  '+507 6000-0000',
  'demo@example.com',
  'Seed local para validar relaciones MVP.'
) on conflict (id) do nothing;

insert into public.design_codes (
  id,
  customer_id,
  code,
  design_type,
  title,
  description
) values (
  '22222222-2222-4222-8222-222222222222',
  '11111111-1111-4111-8111-111111111111',
  'AXIS-DEMO-001',
  'personalizado',
  'Diseño demo',
  'Codigo de diseño local para pruebas.'
) on conflict (code) do nothing;

insert into public.orders (
  id,
  customer_id,
  design_code_id,
  order_type,
  design_type,
  listing_type,
  payment_method,
  delivery_type,
  status,
  design_code,
  design_deposit_paid,
  customer_notes,
  internal_notes
) values (
  '33333333-3333-4333-8333-333333333333',
  '11111111-1111-4111-8111-111111111111',
  '22222222-2222-4222-8222-222222222222',
  'variante_de_codigo',
  'personalizado',
  'personalized',
  'yappy',
  'estandar',
  'lead_nuevo',
  'AXIS-DEMO-001',
  true,
  'Pedido demo local.',
  'No conectar a sistemas externos desde seed.'
) on conflict (id) do nothing;

insert into public.order_items (
  id,
  order_id,
  listing_type,
  size,
  qty,
  nickname,
  number,
  custom_fields
) values (
  '44444444-4444-4444-8444-444444444444',
  '33333333-3333-4333-8333-333333333333',
  'personalized',
  'M',
  1,
  'DEMO',
  '10',
  '{"sleeve": "short"}'::jsonb
) on conflict (id) do nothing;

insert into public.payments (
  id,
  order_id,
  payment_method,
  amount,
  is_design_deposit,
  reference,
  paid_at
) values (
  '55555555-5555-4555-8555-555555555555',
  '33333333-3333-4333-8333-333333333333',
  'yappy',
  10.00,
  true,
  'DEMO-SEED',
  now()
) on conflict (id) do nothing;

insert into public.event_bus (
  id,
  event_type,
  aggregate_type,
  aggregate_id,
  order_id,
  payload
) values (
  '66666666-6666-4666-8666-666666666666',
  'order.created',
  'order',
  '33333333-3333-4333-8333-333333333333',
  '33333333-3333-4333-8333-333333333333',
  '{"source": "seed"}'::jsonb
) on conflict (id) do nothing;

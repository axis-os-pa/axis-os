-- AXIS OS - Carga de precios reales por prenda y tier
-- Uso:
-- 1) Reemplazar los montos de ejemplo por los precios reales.
-- 2) Ejecutar este script en Supabase local.
-- 3) Verificar con la consulta final que no queden tiers en requires_review=true.

begin;

with real_prices(catalog_item_id, price_tier, unit_price, currency) as (
  values
    -- Prendas (product)
    ('jersey-sublimado', 'D', 18.00::numeric, 'USD'),
    ('jersey-sublimado', 'C', 18.00::numeric, 'USD'),
    ('jersey-sublimado', 'B', 18.00::numeric, 'USD'),
    ('jersey-sublimado', 'A', 18.00::numeric, 'USD'),
    ('jersey-sublimado', 'S', 18.00::numeric, 'USD'),
    ('jersey-sublimado', 'SS', 18.00::numeric, 'USD'),

    ('short-deportivo', 'D', 12.00::numeric, 'USD'),
    ('short-deportivo', 'C', 12.00::numeric, 'USD'),
    ('short-deportivo', 'B', 12.00::numeric, 'USD'),
    ('short-deportivo', 'A', 12.00::numeric, 'USD'),
    ('short-deportivo', 'S', 12.00::numeric, 'USD'),
    ('short-deportivo', 'SS', 12.00::numeric, 'USD'),

    ('polo-sublimado', 'D', 16.00::numeric, 'USD'),
    ('polo-sublimado', 'C', 16.00::numeric, 'USD'),
    ('polo-sublimado', 'B', 16.00::numeric, 'USD'),
    ('polo-sublimado', 'A', 16.00::numeric, 'USD'),
    ('polo-sublimado', 'S', 16.00::numeric, 'USD'),
    ('polo-sublimado', 'SS', 16.00::numeric, 'USD'),

    ('hoodie', 'D', 30.00::numeric, 'USD'),
    ('hoodie', 'C', 30.00::numeric, 'USD'),
    ('hoodie', 'B', 30.00::numeric, 'USD'),
    ('hoodie', 'A', 30.00::numeric, 'USD'),
    ('hoodie', 'S', 30.00::numeric, 'USD'),
    ('hoodie', 'SS', 30.00::numeric, 'USD'),

    -- Servicios (service)
    ('servicio-diseno', 'D', 25.00::numeric, 'USD'),
    ('servicio-diseno', 'C', 25.00::numeric, 'USD'),
    ('servicio-diseno', 'B', 25.00::numeric, 'USD'),
    ('servicio-diseno', 'A', 25.00::numeric, 'USD'),
    ('servicio-diseno', 'S', 25.00::numeric, 'USD'),
    ('servicio-diseno', 'SS', 25.00::numeric, 'USD'),

    ('envio', 'D', 5.00::numeric, 'USD'),
    ('envio', 'C', 5.00::numeric, 'USD'),
    ('envio', 'B', 5.00::numeric, 'USD'),
    ('envio', 'A', 5.00::numeric, 'USD'),
    ('envio', 'S', 5.00::numeric, 'USD'),
    ('envio', 'SS', 5.00::numeric, 'USD')
)
insert into public.catalog_item_prices (
  catalog_item_id,
  price_tier,
  unit_price,
  currency,
  active,
  metadata,
  updated_at,
  deleted_at
)
select
  rp.catalog_item_id,
  rp.price_tier,
  rp.unit_price,
  rp.currency,
  true,
  jsonb_build_object(
    'source', 'real_pricing',
    'requires_review', false
  ),
  now(),
  null
from real_prices rp
join public.catalog_items ci
  on ci.id = rp.catalog_item_id
 and ci.active = true
 and ci.deleted_at is null
on conflict (catalog_item_id, price_tier) do update
set
  unit_price = excluded.unit_price,
  currency = excluded.currency,
  active = true,
  metadata = excluded.metadata,
  updated_at = now(),
  deleted_at = null;

commit;

-- Verificacion: matriz activa de precios
select
  ci.id,
  ci.name,
  cip.price_tier,
  cip.unit_price,
  cip.currency,
  coalesce((cip.metadata->>'requires_review')::boolean, false) as requires_review
from public.catalog_item_prices cip
join public.catalog_items ci
  on ci.id = cip.catalog_item_id
where cip.active = true
  and cip.deleted_at is null
order by ci.sort_order, ci.id, cip.price_tier;

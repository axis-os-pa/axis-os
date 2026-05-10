-- AXIS OS - Ajuste de precios sin ITBMS
-- Regla aplicada:
-- 1) Prendas del CSV previo venian aproximadas con ITBMS incluido.
-- 2) Precio real sin ITBMS = round(precio_con_itbms / 1.07, 2).
-- 3) Servicios se fijan manualmente con precios reales sin ITBMS.

begin;

update public.catalog_item_prices cip
set
  unit_price = round((cip.unit_price / 1.07)::numeric, 2),
  metadata = jsonb_build_object(
    'source', 'csv_tax_included_adjustment',
    'itbms_rate', 0.07,
    'requires_review', false
  ),
  updated_at = now(),
  deleted_at = null,
  active = true
from public.catalog_items ci
where ci.id = cip.catalog_item_id
  and ci.type = 'product'
  and cip.active = true
  and cip.deleted_at is null;

update public.catalog_item_prices
set
  unit_price = case
    when catalog_item_id = 'servicio-diseno' and price_tier in ('S', 'A', 'B', 'C', 'D') then 9.35
    when catalog_item_id = 'servicio-diseno' and price_tier = 'SS' then 0.00
    when catalog_item_id = 'envio' and price_tier in ('S', 'A', 'B') then 1.87
    when catalog_item_id = 'envio' and price_tier = 'C' then 3.74
    when catalog_item_id = 'envio' and price_tier = 'D' then 4.67
    when catalog_item_id = 'envio' and price_tier = 'SS' then 0.00
    else unit_price
  end,
  metadata = jsonb_build_object(
    'source', 'manual_service_real_no_itbms',
    'requires_review', false
  ),
  updated_at = now(),
  deleted_at = null,
  active = true
where catalog_item_id in ('servicio-diseno', 'envio')
  and active = true
  and deleted_at is null;

commit;

-- Verificacion
select
  ci.id,
  ci.type,
  cip.price_tier,
  cip.unit_price,
  coalesce((cip.metadata->>'requires_review')::boolean, false) as requires_review
from public.catalog_item_prices cip
join public.catalog_items ci on ci.id = cip.catalog_item_id
where cip.active = true
  and cip.deleted_at is null
order by ci.type, ci.id, cip.price_tier;

# catalog_item_prices

`catalog_item_prices` es el SOT local de precios por item de catalogo y tier.

## Estado

- Implementado en Supabase local.
- Migracion: `supabase/migrations/20260510020000_create_catalog_item_prices.sql`.
- Validacion 2026-05-10: `Q-000008` calculo `unit_price`, `line_total`, `subtotal` y `total_amount` desde esta tabla.

## Campos principales

- `catalog_item_id`
- `price_tier`
- `unit_price`
- `currency`
- `active`
- `metadata`
- `created_at`
- `updated_at`
- `deleted_at`

## Reglas

- Primary key: `(catalog_item_id, price_tier)`.
- `catalog_item_id` referencia `catalog_items.id`.
- `price_tier` solo permite `D`, `C`, `B`, `A`, `S`, `SS`.
- `unit_price` no puede ser negativo.
- `create-quotation` rechaza items sin precio activo.
- Las semillas MVP iniciales se cargaron con `metadata.requires_review = true`; los precios reales deben quedar en `false`.

## Ajuste fiscal aplicado 2026-05-10

- Las prendas cargadas desde CSV aproximado con ITBMS se convirtieron a precio real con: `precio_sin_itbms = round(precio_con_itbms / 1.07, 2)`.
- `servicio-diseno` se fijo sin ITBMS en `9.35` para `S/A/B/C/D` y `0` para `SS`.
- `envio` se fijo sin ITBMS en `1.87` para `S/A/B`, `3.74` para `C`, `4.67` para `D` y `0` para `SS`.
- `quotation_items.metadata` guarda `itbms_rate` y `price_includes_itbms` por linea al crear cotizacion.
- Script de referencia: `supabase/snippets/20260510_apply_no_itbms_real_prices.sql`.

## Relacionado

- [[catalog-items]]
- [[Database-Schema-Index]]
- [[n8n]]
- [[Create-Quotation-SOT-Plan]]

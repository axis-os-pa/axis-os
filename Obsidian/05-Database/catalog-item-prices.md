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
- Precios MVP actuales son semillas planas con `metadata.requires_review = true`.

## Relacionado

- [[catalog-items]]
- [[Database-Schema-Index]]
- [[n8n]]
- [[Create-Quotation-SOT-Plan]]

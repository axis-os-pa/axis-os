# catalog_items

`catalog_items` es el catalogo SOT local para productos y servicios cotizables.

## Estado

- Implementado en Supabase local.
- Migracion: `supabase/migrations/20260510010000_create_catalog_items.sql`.
- Workflow n8n: `workflows/n8n/07_axis_catalog_sot.json`.
- Validacion 2026-05-10: `POST /webhook/discord/catalog` devolvio 6 items activos.

## Campos principales

- `id`
- `name`
- `type`
- `active`
- `sort_order`
- `allowed_price_tiers`
- `metadata`
- `created_at`
- `updated_at`
- `deleted_at`

## Reglas

- `type` debe ser `product` o `service`.
- `allowed_price_tiers` solo permite `D`, `C`, `B`, `A`, `S`, `SS`.
- El bot de [[Discord]] no usa catalogo hardcodeado; pide el catalogo a [[n8n]].
- `create-quotation` valida `product_id`, `type` y `price_tier` contra esta tabla.
- Los precios viven en [[catalog-item-prices]] para separar catalogo de reglas de precio.

## Items MVP

- `jersey-sublimado`
- `short-deportivo`
- `polo-sublimado`
- `hoodie`
- `servicio-diseno`
- `envio`

## Relacionado

- [[Database-Schema-Index]]
- [[catalog-item-prices]]
- [[Discord]]
- [[n8n]]
- [[Create-Quotation-SOT-Plan]]

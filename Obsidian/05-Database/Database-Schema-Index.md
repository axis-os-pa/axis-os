# Database-Schema-Index

Indice de tablas principales del SOT.

Este documento mezcla tablas MVP actuales y tablas planificadas. Cuando una tabla no este implementada, se marca como Pendiente por definir.

## customers

Descripcion: clientes y contactos principales.

Migracion inicial real: `sql/001_initial_quotations.sql`.

Campos principales:

- `id`
- `name`
- `phone`
- `email`
- `created_at`
- `updated_at`

Relaciones:

- Uno a muchos con `orders`.
- Puede mapearse con [[Alegra]], [[Odoo]] y [[Chatwoot]] mediante [[integrations-map]].

Plataformas relacionadas:

- [[Chatwoot]]
- [[Odoo]]
- [[Alegra]]

## orders

Descripcion: ordenes comerciales y productivas.

Campos principales:

- `id`
- `customer_id`
- `order_type`
- `design_type`
- `listing_type`
- `delivery_type`
- `status`
- `created_at`

Relaciones:

- Pertenece a `customers`.
- Tiene `order_items`.
- Tiene [[payments]].
- Genera eventos en [[event-bus]].

Plataformas relacionadas:

- [[ClickUp]]
- [[Odoo]]
- [[Chatwoot]]

## catalog_items

Descripcion: productos y servicios cotizables disponibles para el wizard de [[Discord]].

Migracion real: `supabase/migrations/20260510010000_create_catalog_items.sql`.

Campos principales:

- `id`
- `name`
- `type`
- `active`
- `sort_order`
- `allowed_price_tiers`
- `metadata`

Relaciones:

- `quotation_items.product_id` usa `catalog_items.id`.
- [[n8n]] valida items de cotizacion contra esta tabla antes de escribir en [[SOT]].
- `catalog_item_prices.catalog_item_id` referencia esta tabla para resolver precios por tier.

Plataformas relacionadas:

- [[Discord]]
- [[n8n]]

## catalog_item_prices

Descripcion: precios por item de catalogo y tier para cotizaciones.

Migracion real: `supabase/migrations/20260510020000_create_catalog_item_prices.sql`.

Campos principales:

- `catalog_item_id`
- `price_tier`
- `unit_price`
- `currency`
- `active`
- `metadata`

Relaciones:

- Pertenece a `catalog_items`.
- [[n8n]] usa esta tabla para calcular `quotation_items.unit_price`, `quotation_items.line_total` y totales de `quotations`.

Plataformas relacionadas:

- [[Discord]]
- [[n8n]]

## order_items

Descripcion: items de orden por talla o por personalizacion.

Campos principales:

- `id`
- `order_id`
- `listing_type`
- `size`
- `qty`
- `nickname`
- `number`
- `custom_fields`

Relaciones:

- Pertenece a `orders`.

Plataformas relacionadas:

- [[ClickUp]]

## designs

Descripcion: disenos, artes o versiones internas.

Estado: Pendiente por definir.

Campos principales sugeridos:

- `id`
- `design_code_id`
- `name`
- `version`
- `status`
- `approved_at`

Relaciones:

- Puede relacionarse con `orders` y `design_codes`.

Plataformas relacionadas:

- [[ClickUp]]
- [[Paperclip]]

## design_codes

Descripcion: codigos reutilizables de disenos aprobados.

Campos principales:

- `id`
- `customer_id`
- `code`
- `design_type`
- `title`
- `description`
- `is_active`

Relaciones:

- Puede pertenecer a `customers`.
- Puede usarse en `orders`.

Plataformas relacionadas:

- [[ClickUp]]

## quotations

Descripcion: cotizaciones comerciales.

Estado: requerido para el flujo `/crear_cotizacion`.

Migracion inicial real: `sql/001_initial_quotations.sql`.

Campos principales sugeridos:

- `id`
- `quotation_number`
- `customer_id`
- `order_id`
- `status`
- `source`
- `notes`
- `total_amount`
- `approved_at`
- `odoo_quote_id`
- `alegra_quote_id`

Relaciones:

- Pertenece a `customers`.
- Tiene `quotation_items`.
- Puede originar `orders` e [[invoices]].

Plataformas relacionadas:

- [[Odoo]]
- [[Alegra]]

## quotation_items

Descripcion: lineas de productos o servicios dentro de una cotizacion.

Estado: requerido para el flujo `/crear_cotizacion`.

Migracion inicial real: `sql/001_initial_quotations.sql`.

Campos principales sugeridos:

- `id`
- `quotation_id`
- `product_id`
- `name`
- `type`
- `quantity`
- `price_tier`
- `unit_price`
- `line_total`
- `notes`
- `metadata`
- `created_at`

Relaciones:

- Pertenece a `quotations`.

Plataformas relacionadas:

- [[Odoo]]
- [[Alegra]]

## invoices

Descripcion: facturas internas o fiscales segun integracion.

Campos principales sugeridos:

- `id`
- `order_id`
- `customer_id`
- `invoice_number`
- `status`
- `total`
- `balance`
- `alegra_invoice_id`
- `odoo_invoice_id`

Relaciones:

- Pertenece a `customers`.
- Puede relacionarse con `orders` y [[payments]].

Plataformas relacionadas:

- [[Odoo]]
- [[Alegra]]

## payments

Descripcion: pagos, abonos o registros financieros.

Campos principales:

- `id`
- `order_id`
- `payment_method`
- `amount`
- `is_design_deposit`
- `reference`
- `paid_at`

Relaciones:

- Pertenece a `orders`.
- Puede sincronizarse con [[Odoo]] y [[Alegra]].

Plataformas relacionadas:

- [[Odoo]]
- [[Alegra]]
- [[Discord]]

## credit_notes

Descripcion: notas credito para ajustes fiscales u operativos.

Estado: Pendiente por definir.

Campos principales sugeridos:

- `id`
- `invoice_id`
- `amount`
- `reason`
- `alegra_credit_note_id`
- `created_at`

Relaciones:

- Pertenece a [[invoices]].

Plataformas relacionadas:

- [[Alegra]]
- [[Odoo]]

## deliveries

Descripcion: entregas, envios, tracking y contra entrega.

Estado: Pendiente por definir.

Campos principales sugeridos:

- `id`
- `order_id`
- `delivery_type`
- `destination`
- `carrier`
- `tracking`
- `status`
- `declared_value`

Relaciones:

- Pertenece a `orders`.

Plataformas relacionadas:

- [[ClickUp]]
- [[Chatwoot]]

## conversations

Descripcion: conversaciones de clientes.

Campos principales sugeridos:

- `id`
- `customer_id`
- `order_id`
- `provider`
- `external_conversation_id`
- `status`
- `last_message_at`

Relaciones:

- Puede pertenecer a `customers`.
- Puede relacionarse con `orders`.

Plataformas relacionadas:

- [[Chatwoot]]

## tasks

Descripcion: tareas operativas sincronizadas con ClickUp.

Estado: Pendiente por definir.

Campos principales sugeridos:

- `id`
- `order_id`
- `task_type`
- `status`
- `assignee`
- `external_task_id`

Relaciones:

- Puede pertenecer a `orders`.

Plataformas relacionadas:

- [[ClickUp]]

## integrations_map

Descripcion: mapa de IDs externos.

Campos principales:

- `axis_entity_type`
- `axis_entity_id`
- `platform`
- `external_id`
- `external_url`
- `last_synced_at`
- `sync_status`

Relaciones:

- Puede apuntar a cualquier entidad AXIS.

Plataformas relacionadas:

- [[Odoo]]
- [[Alegra]]
- [[ClickUp]]
- [[Chatwoot]]

Nota: el nombre final `integration_map` vs `integrations_map` queda Pendiente por definir segun implementacion del MVP.

## event_bus

Descripcion: eventos internos.

Campos principales:

- `id`
- `event_type`
- `entity_type`
- `entity_id`
- `source`
- `payload`
- `status`
- `created_at`
- `processed_at`
- `error_message`

Relaciones:

- Puede apuntar a `orders`, [[payments]], [[invoices]] u otras entidades.

Plataformas relacionadas:

- [[n8n]]

## idempotency_keys

Descripcion: llaves para evitar duplicados.

Campos principales:

- `id`
- `key`
- `source`
- `operation`
- `entity_type`
- `entity_id`
- `response_payload`
- `created_at`

Relaciones:

- Puede apuntar a cualquier operacion critica.

Plataformas relacionadas:

- [[n8n]]

## entity_versions

Descripcion: historico de versiones por entidad.

Campos principales:

- `entity_type`
- `entity_id`
- `version`
- `changed_by`
- `source`
- `diff`
- `created_at`

Relaciones:

- Puede apuntar a cualquier entidad versionada.

Plataformas relacionadas:

- [[Odoo]]
- [[ClickUp]]
- [[Chatwoot]]
- [[Alegra]]

## Relacionado

- [[Database - Home]]
- [[SOT]]
- [[event-bus]]
- [[integrations-map]]
- [[idempotency-keys]]
- [[entity-versioning]]

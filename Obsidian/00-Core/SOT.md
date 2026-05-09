# SOT

SOT significa Source of Truth.

En AXIS OS, el SOT es Supabase/Postgres. Es la base autoritativa donde viven los datos que definen la realidad del sistema antes de sincronizar o ejecutar acciones en otras plataformas.

## Por que Supabase/Postgres manda

- Permite relaciones, restricciones y auditoria sobre entidades criticas.
- Centraliza clientes, ordenes, pagos, cotizaciones, facturas, entregas y eventos.
- Evita que cada plataforma externa tenga una version distinta de la verdad.
- Permite que [[n8n]] valide reglas antes de propagar cambios.
- Permite reconstruir estados desde [[event-bus]], versiones e historiales.

## Datos que viven en el SOT

- [[customers]]
- [[orders]]
- `order_items`
- `designs`
- [[design-codes]]
- `quotations`
- [[invoices]]
- [[payments]]
- `credit_notes`
- `deliveries`
- `conversations`
- `tasks`
- [[integrations-map]]
- [[event-bus]]
- [[idempotency-keys]]
- [[entity-versioning]]

## Plataformas sincronizadas desde el SOT

- [[Odoo]]
- [[Alegra]]
- [[ClickUp]]
- [[Chatwoot]]
- [[Discord]]
- [[Paperclip]]

## Reglas de sincronizacion

- Ninguna plataforma externa debe ser la fuente de verdad final.
- Todo cambio externo debe convertirse primero en evento o comando validable.
- [[n8n]] valida cambios externos antes de escribirlos en Supabase/Postgres.
- Si un webhook externo contradice el SOT, el cambio queda pendiente para revision o manejo de error.
- Las sincronizaciones deben usar [[idempotency-keys]] para evitar duplicados.
- Las entidades criticas deben usar [[entity-versioning]] para evitar overwrites peligrosos.
- Las integraciones deben escribir mapas en [[integrations-map]] cuando haya IDs externos.

## Cambios externos

Nunca confiar directamente en cambios de [[Odoo]], [[Alegra]], [[ClickUp]] o [[Chatwoot]] sin validacion de [[n8n]].

Si el cambio externo es valido:

1. Registrar evento en [[event-bus]].
2. Validar reglas de negocio.
3. Escribir cambio en el SOT.
4. Propagar cambios derivados a plataformas externas.

Si no es valido:

- Marcar error.
- Mantener payload para auditoria.
- Requerir revision humana si afecta facturacion, pagos, produccion o entregas.

## Pendiente por definir

- Politica final de RLS y permisos por rol.
- Estrategia final de backup y restauracion.
- Retencion de eventos y versiones historicas.

## Relacionado

- [[AXIS OS - Home]]
- [[AXIS-OS-Architecture]]
- [[event-bus]]
- [[Database - Home]]
- [[n8n]]
- [[integrations-map]]

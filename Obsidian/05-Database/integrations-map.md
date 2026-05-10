# integrations-map

Tabla para mapear IDs externos contra entidades internas de AXIS OS.

## Objetivo

Evitar perder relacion entre el [[SOT]] y plataformas externas.

Ejemplos:

- Una orden AXIS con una tarea de [[ClickUp]].
- Un cliente AXIS con un contacto de [[Odoo]].
- Una factura AXIS con una factura de [[Alegra]].
- Una conversacion AXIS con una conversacion de [[Chatwoot]].

## Campos sugeridos

- `axis_entity_type`
- `axis_entity_id`
- `platform`
- `external_id`
- `external_url`
- `last_synced_at`
- `sync_status`

## Plataformas

- [[Odoo]]
- [[Alegra]]
- [[ClickUp]]
- [[Chatwoot]]

## Estados de sync sugeridos

- `pending`
- `synced`
- `failed`
- `stale`
- `manual_review`

## Reglas

- No confiar solo en nombres visibles para enlazar entidades.
- Guardar IDs externos como strings.
- Guardar URL externa si existe.
- Usar [[idempotency-keys]] en operaciones que creen entidades externas.
- Usar [[entity-versioning]] cuando una plataforma externa actualice datos.

## Pendiente por definir

- Nombre final de tabla: `integration_map` o `integrations_map`.
- Campos exactos para errores de sync.
- Politica de reconciliacion manual.

## Relacionado

- [[Database-Schema-Index]]
- [[SOT]]
- [[Odoo]]
- [[Alegra]]
- [[ClickUp]]
- [[Chatwoot]]

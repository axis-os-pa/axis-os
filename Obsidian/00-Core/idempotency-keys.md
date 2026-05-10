# idempotency-keys

Las idempotency keys evitan que AXIS OS duplique operaciones cuando un webhook, comando o workflow se ejecuta mas de una vez.

## Para que sirven

- Evitar facturas duplicadas.
- Evitar pagos duplicados.
- Evitar ordenes duplicadas.
- Evitar eventos repetidos en [[event-bus]].
- Permitir retries seguros en [[n8n]].

## Ejemplos de keys

- `payment.received + invoice_id + amount + timestamp`
- `quotation.approved + quotation_id`
- `order.created + customer_id + source_reference`
- `invoice.created + quotation_id`
- `discord:create_quotation:<guild_id>:<channel_id>:<user_id>:<session_id>`

## Campos sugeridos

| Campo | Descripcion |
|---|---|
| `id` | UUID interno |
| `key` | Llave idempotente unica |
| `source` | Origen de la operacion |
| `operation` | Operacion ejecutada |
| `entity_type` | Tipo de entidad |
| `entity_id` | ID de entidad afectada |
| `response_payload` | Resultado cacheado de la operacion |
| `created_at` | Fecha de registro |

## Reglas

- Toda integracion critica debe generar una key antes de escribir efectos.
- Si la key ya existe, no se debe repetir la operacion externa.
- Si hubo respuesta previa, se puede devolver `response_payload`.
- Si la operacion anterior fallo, debe revisarse el estado antes de reintentar.

## Implementacion actual

- `/crear_cotizacion` genera una `idempotency_key` por sesion del wizard.
- `POST /webhook/discord/create-quotation` toma un advisory lock por key.
- Si la key ya tiene `response_payload`, [[n8n]] devuelve esa respuesta y no inserta otra cotizacion.
- Al crear una cotizacion nueva, [[n8n]] guarda `entity_type = quotation`, `entity_id` y `response_payload` en `idempotency_keys`.
- Validacion 2026-05-10: dos POST con la misma key devolvieron `Q-000006` y el mismo `quotation_id`.

## Relacionado

- [[event-bus]]
- [[n8n]]
- [[SOT]]
- [[payments]]
- [[invoices]]
- [[entity-versioning]]

# event-bus

`event_bus` es la tabla de eventos internos de AXIS OS.

Sirve para registrar hechos relevantes del negocio, coordinar sincronizaciones, permitir auditoria y desacoplar el SOT de las plataformas externas.

## Para que sirve

- Registrar cambios importantes como eventos.
- Disparar workflows en [[n8n]].
- Evitar integraciones punto a punto sin control.
- Reintentar acciones fallidas.
- Crear trazabilidad entre SOT, [[Odoo]], [[Alegra]], [[ClickUp]] y [[Chatwoot]].
- Facilitar procesamiento asincrono y revision de errores.

## Eventos recomendados

- `lead.created`
- `customer.created`
- `quotation.created`
- `quotation.sent`
- `quotation.approved`
- `invoice.created`
- `payment.received`
- `design.assigned`
- `design.approved`
- `order.production_ready`
- `order.in_production`
- `order.printed`
- `order.sewing`
- `order.ready_for_delivery`
- `delivery.scheduled`
- `delivery.sent`
- `delivery.delivered`
- `credit_note.created`

## Campos sugeridos

| Campo | Descripcion |
|---|---|
| `id` | UUID del evento |
| `event_type` | Tipo de evento |
| `entity_type` | Tipo de entidad principal |
| `entity_id` | ID de la entidad principal |
| `source` | Origen del evento |
| `payload` | Datos del evento en JSON |
| `status` | Estado de procesamiento |
| `created_at` | Fecha de creacion |
| `processed_at` | Fecha de procesamiento |
| `error_message` | Error si fallo el procesamiento |

## Estados sugeridos

- `pending`
- `processing`
- `processed`
- `failed`
- `ignored`

## Eventos legacy consolidados

Durante la consolidacion del vault se detectaron nombres antiguos de eventos. No deben usarse como nombres finales sin revisar; mapearlos a la convencion actual:

| Legacy | Usar preferentemente |
|---|---|
| `production.ready` | `order.production_ready` |
| `production.blocked` | `order.on_hold` o `order.cancelled` segun el caso |
| `shipment.sent` | `delivery.sent` |
| `shipment.created` | `delivery.scheduled` o `shipment.created` si se mantiene compatibilidad |
| `shipment.delivered` | `delivery.delivered` |

## Reglas

- El evento no reemplaza la entidad principal.
- El evento debe apuntar a una entidad del [[SOT]] cuando aplique.
- Los consumers deben ser idempotentes.
- Los errores deben conservar payload y mensaje.
- Las integraciones externas deben usar [[idempotency-keys]].

## Pendiente por definir

- Convencion final de nombres para todos los eventos.
- Politica de reintentos y dead letter queue.
- Retencion historica de eventos.

## Relacionado

- [[SOT]]
- [[n8n]]
- [[idempotency-keys]]
- [[entity-versioning]]
- [[Database-Schema-Index]]
- [[order-created-workflow]]

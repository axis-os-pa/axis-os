# order-status-flow

Flujo sugerido de estados de orden para AXIS OS.

## Estados

| Estado | Significado | Evento que lo dispara | Plataforma actualizada | Validaciones |
|---|---|---|---|---|
| `lead` | Contacto inicial registrado | `lead.created` | [[SOT]], [[Odoo]], [[Chatwoot]] | Datos minimos del cliente |
| `quotation_pending` | Cotizacion pendiente por crear | `quotation.created` pendiente | [[Odoo]], [[SOT]] | Lead valido |
| `quotation_sent` | Cotizacion enviada | `quotation.sent` | [[Odoo]], [[Chatwoot]], [[SOT]] | Cotizacion con items |
| `quotation_approved` | Cotizacion aprobada por cliente | `quotation.approved` | [[SOT]], [[Odoo]] | Aprobacion del cliente |
| `waiting_listing` | Falta listado completo | `order.waiting_listing` | [[ClickUp]], [[SOT]] | Revisar [[listing-rules]] |
| `waiting_design` | Falta diseno o codigo valido | `order.waiting_design` | [[ClickUp]], [[SOT]] | Revisar [[design-codes]] |
| `waiting_payment` | Falta pago minimo | `order.waiting_payment` | [[SOT]], [[Odoo]] | Ver [[payment-methods]] |
| `design_pending` | Diseno asignado o pendiente | `design.assigned` | [[ClickUp]], [[SOT]] | Diseñador asignado |
| `design_review` | Diseno en revision cliente | `design.review_requested` | [[Chatwoot]], [[ClickUp]], [[SOT]] | Arte preparado |
| `design_approved` | Diseno aprobado | `design.approved` | [[SOT]], [[ClickUp]] | Aprobacion del cliente |
| `production_ready` | Lista para producir | `order.production_ready` | [[SOT]], [[ClickUp]] | Ver [[production-readiness]] |
| `in_production` | En produccion | `order.in_production` | [[ClickUp]], [[SOT]] | Orden lista |
| `printed` | Impresa | `order.printed` | [[ClickUp]], [[SOT]] | Produccion iniciada |
| `sewing` | En costura | `order.sewing` | [[ClickUp]], [[SOT]] | Impresion terminada |
| `quality_check` | Control de calidad | `order.quality_check` | [[ClickUp]], [[SOT]] | Costura terminada |
| `ready_for_delivery` | Lista para entrega | `order.ready_for_delivery` | [[ClickUp]], [[SOT]] | Calidad aprobada |
| `delivery_scheduled` | Entrega agendada | `delivery.scheduled` | [[ClickUp]], [[SOT]] | Datos de entrega completos |
| `sent` | Enviada | `delivery.sent` | [[SOT]], [[ClickUp]], [[Chatwoot]] | Etiqueta escaneada |
| `delivered` | Entregada | `delivery.delivered` | [[SOT]], [[ClickUp]], [[Odoo]] | Confirmacion de entrega |
| `cancelled` | Cancelada | `order.cancelled` | [[SOT]], [[Odoo]], [[ClickUp]] | Motivo registrado |
| `on_hold` | Pausada | `order.on_hold` | [[SOT]], [[ClickUp]] | Motivo y responsable |

## Pendiente por definir

- Mapeo final contra estados reales de la base de datos.
- Estados exactos en [[ClickUp]].
- Reglas de cambio manual por rol.

## Relacionado

- [[flujo-comercial]]
- [[production-readiness]]
- [[event-bus]]
- [[orders]]
- [[ClickUp]]
- [[Odoo]]

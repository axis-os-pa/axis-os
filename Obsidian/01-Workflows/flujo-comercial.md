# flujo-comercial

Flujo comercial operativo de AXIS OS desde primer contacto hasta entrega.

## Flujo base

1. Cliente contacta por [[Chatwoot]], WhatsApp, Instagram, web o [[Discord]].
2. Humano atiende y toma contexto.
3. Se crea lead en el [[SOT]].
4. Se crea cotizacion.
5. Cliente aprueba cotizacion.
6. Se valida listado.
7. Se valida abono minimo.
8. Se valida diseno aprobado.
9. Orden pasa a produccion.
10. Produccion termina.
11. Se agenda entrega.
12. Se cobra saldo si aplica.
13. Se entrega.

## Validaciones obligatorias

- No pasa a produccion sin cotizacion aprobada.
- No pasa a produccion sin listado.
- No pasa a produccion sin diseno aprobado.
- No pasa a produccion sin minimo 50% abonado, salvo excepcion autorizada.
- El cliente debe aprobar cotizacion, listado y diseno.

## Plataformas

| Etapa | Plataforma principal |
|---|---|
| Atencion | [[Chatwoot]] |
| Validacion y sync | [[n8n]] |
| SOT | [[SOT]] |
| Cotizacion/ERP | [[Odoo]] |
| Tareas operativas | [[ClickUp]] |
| Comandos rapidos | [[Discord]] |

## Pendiente por definir

- Formato final del lead.
- Reglas exactas de excepcion para producir con pago menor a 50%.
- Plantilla final de cotizacion.

## Relacionado

- [[production-readiness]]
- [[order-status-flow]]
- [[listing-rules]]
- [[design-codes]]
- [[payment-methods]]
- [[delivery-types]]
- [[cotizaciones]]
- [[abonos]]

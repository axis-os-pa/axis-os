# Open-Questions

Preguntas pendientes para cerrar la especificacion construible de AXIS OS.

## Identificadores

- ¿Formato final de `order_id`?
- ¿Formato final de `design_code`?

## Facturacion y fiscal

- ¿Alegra emitira todas las facturas o solo facturas fiscales finales?
- ¿Como se manejaran multiples facturas por orden?
- ¿Como se manejaran multiples ordenes por factura?

## ClickUp

- ¿Que campos exactos tendra [[ClickUp]]?
- ¿Que estados exactos tendra [[ClickUp]]?

## Odoo

- ¿Que price tiers exactos tendra [[Odoo]]?
- ¿Como se mapearan price tiers A/B/C/D/S/SS?

## Clientes y pagos

- ¿Como se manejaran clientes con varios numeros?
- ¿Como se manejaran pagos divididos entre varias personas?

## Operacion

- ¿Quien puede autorizar excepciones de pago para producir?
- ¿Que roles pueden ejecutar comandos criticos de [[Discord]]?

## Cotizaciones

- Matriz final de precios por prenda/tier para cargar en `catalog_item_prices` y quitar `requires_review`.
- Reglas exactas para descuentos desde [[Discord]].
- Si [[Alegra]] debe recibir cotizaciones siempre o solo cuando aplique fiscal/electronicamente.
- IDs reales de `#axis-bot-test`, `#cotizaciones`, `#facturacion-abonos`, `#atencion-cliente` y `#logs-axis`.
- Si `/crear_contacto` reemplaza a `/crear_cliente` o queda como alias.
- Si Redis queda como store definitivo del wizard o se migra a Postgres para auditoria.

## Infraestructura

- ¿Hosting final MVP?
- ¿Backup automatico del vault Obsidian?
- ¿Git privado para documentacion?

## Relacionado

- [[pending-decisions]]
- [[MVP-Build-Plan]]
- [[SOT-Schema-Draft]]
- [[Integration-Priority]]
- [[decisions]]

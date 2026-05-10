# production-readiness

Production readiness define si una orden puede pasar a produccion.

## Condiciones para producir

- Cotizacion aprobada.
- Listado completo.
- Diseno aprobado.
- Abono minimo requerido.

## Regla de pago

La regla base es minimo 50% abonado, salvo excepcion autorizada.

## Si falta listado

- La orden queda en `waiting_listing`.
- [[n8n]] debe impedir pasar a produccion.
- [[ClickUp]] puede mostrar tarea operativa para completar listado.

## Si falta diseno

- La orden queda en `waiting_design` o `design_pending`.
- No se libera produccion hasta recibir aprobacion del cliente.
- Si es variante, se asigna disenador.

## Si falta pago

- La orden queda en `waiting_payment`.
- Se registra pendiente financiero.
- El humano debe gestionar abono o excepcion.

## Excepciones

Quien puede autorizar excepcion: Pendiente por definir.

Toda excepcion debe quedar registrada en el [[SOT]] con responsable, motivo y fecha.

## Relacionado

- [[flujo-comercial]]
- [[order-status-flow]]
- [[listing-rules]]
- [[design-codes]]
- [[payment-methods]]
- [[orders]]

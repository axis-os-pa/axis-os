# Test-Cases

Casos de prueba del MVP de AXIS OS.

## Cliente nuevo desde Chatwoot

Objetivo: convertir conversacion en lead.

Pasos:

1. Recibir mensaje en [[Chatwoot]].
2. Ejecutar endpoint `POST /webhook/chatwoot/convert-lead`.
3. Crear cliente y lead en [[SOT]].

Resultado esperado:

- Cliente creado.
- Evento `lead.created`.
- Lead sincronizado a [[Odoo]] si aplica.

## Cliente recurrente con design_code

Objetivo: reutilizar codigo existente.

Resultado esperado:

- Cliente existente detectado.
- `design_code` validado.
- No se acepta deposito de 10 dolares como condicion suficiente.

## Wizard /crear_cotizacion contacto existente

Objetivo: crear cotizacion desde [[Discord]] con wizard interactivo.

Pasos:

1. Ejecutar `/crear_cotizacion contacto:"6123-4567"` en `#axis-bot-test`.
2. [[n8n]] busca contacto en [[SOT]].
3. Bot muestra datos del cliente en mensaje ephemeral.
4. Usuario agrega dos productos.
5. Usuario selecciona price tier `B`.
6. Usuario confirma resumen.

Resultado esperado:

- Payload final enviado a `POST /webhook/discord/create-quotation`.
- Cotizacion creada primero en [[SOT]].
- Evento `quotation.created`.
- Sincronizacion posterior a [[Odoo]].
- [[Alegra]] solo se usa si aplica fiscal/electronicamente.
- Bot responde: `Cotizacion creada correctamente: Q-000123`.

## Wizard /crear_cotizacion contacto inexistente

Objetivo: impedir cotizacion sin cliente/contacto en SOT.

Resultado esperado:

- No se crea cotizacion.
- Bot responde en ephemeral: `No encontre ese contacto. Usa /crear_contacto primero.`
- Error o log resumido enviado a `#logs-axis` si esta configurado.

## Wizard /crear_cotizacion edicion de items

Objetivo: permitir editar o eliminar items antes de confirmar.

Resultado esperado:

- Usuario puede agregar producto o servicio.
- Usuario puede editar cantidad, observaciones y price tier.
- Usuario puede eliminar item.
- Solo el resumen confirmado se envia a [[n8n]].

## Cotizacion aprobada sin abono suficiente

Objetivo: impedir produccion.

Resultado esperado:

- Estado financiero queda pendiente.
- Orden no pasa a `production_ready`.
- Se muestra faltante de pago.

## Orden con listado incompleto

Objetivo: validar [[listing-rules]].

Resultado esperado:

- Orden queda en `waiting_listing`.
- No se crea estado `production_ready`.

## Orden con diseno pendiente

Objetivo: bloquear produccion sin aprobacion de diseno.

Resultado esperado:

- Orden queda en `waiting_design` o `design_pending`.
- [[ClickUp]] recibe tarea si aplica.

## Orden lista para produccion

Objetivo: validar las condiciones completas.

Resultado esperado:

- Cotizacion aprobada.
- Listado completo.
- Diseno aprobado.
- Pago minimo validado.
- Evento `order.production_ready`.

## Pago parcial

Objetivo: registrar abono menor al total.

Resultado esperado:

- Se crea `payments`.
- Se actualiza balance.
- Evento `payment.received`.

## Pago total

Objetivo: cerrar saldo financiero.

Resultado esperado:

- Estado financiero pagado.
- Sincronizacion con [[Odoo]] y [[Alegra]] si aplica.

## Cambio de factura con nota credito

Objetivo: ajustar factura sin sobrescribir historial.

Resultado esperado:

- Se crea `credit_notes`.
- Se registra evento `credit_note.created`.
- Se sincroniza con [[Alegra]] si aplica.

## Entrega estandar

Objetivo: registrar entrega blanca/estandar.

Resultado esperado:

- `delivery_type = estandar`.
- Evento `delivery.sent` y luego `delivery.delivered`.

## Entrega contra entrega

Objetivo: registrar cobro contra entrega.

Resultado esperado:

- `delivery_type = contra_entrega`.
- Valor y saldo registrados.

## Entrega fragil

Objetivo: registrar manejo fragil.

Resultado esperado:

- `delivery_type = fragil`.
- Etiqueta roja o equivalente operacional.

## Error de sync con Odoo

Objetivo: conservar error y permitir reintento.

Resultado esperado:

- Evento queda `failed`.
- Error guardado.
- No se duplica entidad en reintento.

## Error de sync con Alegra

Objetivo: manejar fallo fiscal.

Resultado esperado:

- SOT conserva estado interno.
- Error fiscal queda pendiente.
- Reintento usa idempotency key.

## Reintento con idempotency key

Objetivo: evitar duplicacion.

Resultado esperado:

- Misma key no crea duplicados.
- Se devuelve respuesta previa o estado existente.

## Relacionado

- [[MVP-Scope]]
- [[MVP-Build-Plan]]
- [[production-readiness]]
- [[idempotency-keys]]
- [[n8n-Endpoints]]
- [[Discord-Commands-Spec]]

# n8n-Endpoints

Endpoints internos propuestos para [[n8n]].

Todos los endpoints deben validar input, usar [[idempotency-keys]] cuando aplique, escribir primero en [[SOT]] y registrar evento en [[event-bus]].

## POST /webhook/chatwoot/convert-lead

Objetivo: convertir una conversacion de [[Chatwoot]] en lead.

Input esperado:

- `conversation_id`
- `customer_name`
- `phone`
- `message_summary`
- `agent_id`

Validaciones:

- Conversacion existe o puede mapearse.
- Telefono o identificador de contacto presente.
- No duplicar lead activo.

Tabla SOT afectada: `customers`, `conversations`, `event_bus`.

Evento generado: `lead.created`.

Plataformas sincronizadas: [[Odoo]], [[ClickUp]].

Respuesta esperada:

```json
{ "ok": true, "lead_id": "uuid", "event_id": "uuid" }
```

## POST /webhook/discord/create-order

Objetivo: crear orden desde comando de [[Discord]].

Input esperado:

- `customer_id`
- `order_type`
- `design_type`
- `listing_type`
- `delivery_type`
- `requested_by`

Validaciones:

- Cliente existe.
- Tipos permitidos.
- No duplicar orden por idempotency key.

Tabla SOT afectada: `orders`, `event_bus`.

Evento generado: `order.created`.

Plataformas sincronizadas: [[ClickUp]], [[Odoo]].

Respuesta esperada:

```json
{ "ok": true, "order_id": "uuid" }
```

## POST /webhook/discord/quotation-contact-lookup

Objetivo: buscar contacto en [[SOT]] durante el wizard `/crear_cotizacion`.

Input esperado:

- `source = discord`
- `command = crear_cotizacion`
- `discord.user_id`
- `discord.username`
- `discord.guild_id`
- `discord.channel_id`
- `customer.phone`

Validaciones:

- Canal permitido para el entorno:
  - MVP/pruebas: `#axis-bot-test`.
  - Produccion: `#cotizaciones`.
- Usuario autorizado.
- Telefono presente.
- Contacto activo existe en `customers`.

Tabla SOT afectada: ninguna para lookup.

Evento generado: ninguno requerido.

Plataformas sincronizadas: ninguna.

Respuesta esperada si existe, formato directo recomendado para MVP:

```json
{
  "exists": true,
  "customer": {
    "id": "uuid",
    "name": "Juan Perez",
    "phone": "6123-4567",
    "email": "juan@email.com"
  }
}
```

El bot tambien soporta el formato historico:

```json
{
  "ok": true,
  "customer": {
    "id": "uuid",
    "customer_name": "Colegio Norte",
    "contact_name": "Ana",
    "phone": "6123-4567"
  }
}
```

Respuesta esperada si no existe:

```json
{
  "ok": false,
  "code": "CONTACT_NOT_FOUND",
  "message": "No encontre ese contacto. Usa /crear_contacto primero."
}
```

## POST /webhook/discord/create-quotation

Objetivo: recibir el payload final del wizard `/crear_cotizacion`, validar y crear cotizacion SOT-first.

Estado MVP actual:

- Wizard Discord probado correctamente.
- Lookup funcionando.
- Create quotation ya conectado a Supabase local como SOT oficial.
- Workflow exportado: `workflows/n8n/05_axis_create_quotation_sot.json`.
- Prueba directa confirmada: respuesta `Q-000001` con insercion real en `quotations`, `quotation_items` y `event_bus`.
- Idempotencia confirmada: repetir el mismo payload con la misma `idempotency_key` devolvio `Q-000006` y no creo una segunda cotizacion.
- Validacion contra catalogo confirmada: `Q-000007` uso `public.catalog_items`; producto inexistente fue rechazado.
- Validacion contra precios confirmada: `Q-000008` calculo `total_amount = 41.00` desde `public.catalog_item_prices`.

Input real recibido desde el bot:

```json
{
  "source": "discord",
  "command": "crear_cotizacion",
  "idempotency_key": "discord:create_quotation:1234567890:1234567890:1234567890:session_id",
  "discord": {
    "user_id": "...",
    "username": "...",
    "guild_id": "...",
    "channel_id": "..."
  },
  "customer": {
    "phone": "6123-4567"
  },
  "quotation": {
    "items": [
      {
        "type": "product",
        "product_id": "jersey-sublimado",
        "name": "Jersey sublimado",
        "quantity": 24,
        "price_tier": "B",
        "notes": ""
      },
      {
        "type": "service",
        "product_id": "servicio-diseno",
        "name": "Servicio de diseno",
        "quantity": 1,
        "price_tier": "D",
        "notes": "Ajuste de arte base"
      }
    ],
    "notes": ""
  }
}
```

Validaciones:

- Canal permitido para el entorno.
- Usuario autorizado.
- Contacto existe en [[SOT]].
- Al menos un item.
- Cada item tiene `type`, identificador, `name`, `quantity > 0` y `price_tier`.
- `price_tier` permitido: `D`, `C`, `B`, `A`, `S`, `SS`.
- Productos/servicios existen activos en `public.catalog_items`.
- Precio activo existe en `public.catalog_item_prices` para `product_id` y `price_tier`.
- Descuento permitido solo si la regla queda definida. Pendiente por definir.
- `idempotency_key` requerida para devolver la respuesta previa en reintentos sin crear duplicados.
- Si la cantidad no coincide con el rango recomendado del tier para prendas, devolver aviso no bloqueante en `tier_warning_message`.

Tabla SOT afectada: `customers` para lookup, `quotations`, `quotation_items`, `event_bus`, `integrations_map` cuando existan IDs externos.

Evento generado: `quotation.created`.

Plataformas sincronizadas: ninguna todavia. [[Odoo]] y [[Alegra]] quedan para fases posteriores.

Respuesta esperada si todo sale bien:

```json
{
  "ok": true,
  "quotation_id": "uuid",
  "quotation_number": "Q-000123",
  "total_amount": "41.00",
  "tier_warning_message": "Tier D recomendado para 1 prenda.",
  "message": "Cotizacion creada correctamente: Q-000123"
}
```

Respuesta esperada si falla [[n8n]]:

```json
{
  "ok": false,
  "message": "No se pudo crear la cotizacion. Revisa logs de n8n."
}
```

## POST /webhook/discord/payment

Objetivo: registrar abono desde `/abono`.

Nota actual de implementacion (2026-05-10):

- Este endpoint queda reemplazado por `POST /webhook/discord/invoice-action` para operar por factura seleccionada.
- El bot ahora usa:
  - `POST /webhook/discord/invoice-lookup` (telefono -> facturas activas)
  - `POST /webhook/discord/invoice-action` (aplicar abono/deposito/cancelacion/estado)
  - `POST /webhook/discord/order-query` (pendientes y listas operativas)
  - `POST /webhook/discord/quotation-lookup` (numero/telefono -> cotizaciones)
  - `POST /webhook/discord/quotation-action-sot` (crear_factura, descartar, recuperar, enviar cotizacion)
  - `POST /webhook/discord/fiscal-pending` (operaciones fiscales pendientes para Odoo/Alegra)

Input esperado:

- `order_id`
- `amount`
- `method`
- `datetime`
- `requested_by`

Validaciones:

- Orden existe.
- Monto mayor a cero.
- Metodo permitido segun [[payment-methods]].
- Idempotency key no usada.

Tabla SOT afectada: `payments`, `orders`, `event_bus`.

Evento generado: `payment.received`.

Plataformas sincronizadas: [[Odoo]], [[Alegra]] si aplica.

Respuesta esperada:

```json
{ "ok": true, "payment_id": "uuid", "balance": "Pendiente por definir" }
```

## POST /webhook/discord/order-approved

Objetivo: marcar aprobacion operativa o comercial.

Input esperado:

- `order_id`
- `approval_type`
- `approved_by`

Validaciones:

- Orden existe.
- Tipo de aprobacion permitido.
- Usuario autorizado.

Tabla SOT afectada: `orders`, `event_bus`.

Evento generado: `quotation.approved` o `design.approved` segun `approval_type`.

Plataformas sincronizadas: [[ClickUp]], [[Odoo]].

Respuesta esperada:

```json
{ "ok": true, "order_id": "uuid", "status": "updated" }
```

## POST /webhook/discord/printed

Objetivo: marcar orden como impresa.

Input esperado:

- `order_id`
- `printed_by`
- `timestamp`

Validaciones:

- Orden en produccion.
- Usuario autorizado.

Tabla SOT afectada: `orders`, `event_bus`.

Evento generado: `order.printed`.

Plataformas sincronizadas: [[ClickUp]].

Respuesta esperada:

```json
{ "ok": true, "status": "printed" }
```

## POST /webhook/discord/send-delivery

Objetivo: marcar envio o salida a entrega.

Input esperado:

- `order_id`
- `tracking`
- `carrier`
- `delivery_type`
- `declared_value`

Validaciones:

- Orden lista para entrega.
- Tipo logistico permitido.
- Tracking requerido si aplica.

Tabla SOT afectada: `deliveries`, `orders`, `event_bus`.

Evento generado: `delivery.sent`.

Plataformas sincronizadas: [[ClickUp]], [[Chatwoot]].

Respuesta esperada:

```json
{ "ok": true, "delivery_id": "uuid", "status": "sent" }
```

## POST /webhook/odoo/invoice-updated

Objetivo: recibir actualizaciones de factura desde [[Odoo]].

Input esperado:

- `odoo_invoice_id`
- `invoice_number`
- `status`
- `total`
- `balance`

Validaciones:

- Mapeo en [[integrations-map]] existe.
- Version no entra en conflicto.
- Estado permitido.

Tabla SOT afectada: `invoices`, `event_bus`, `integrations_map`.

Evento generado: `invoice.updated` o `invoice.created`.

Plataformas sincronizadas: [[Alegra]] si aplica.

Respuesta esperada:

```json
{ "ok": true, "invoice_id": "uuid" }
```

## POST /webhook/clickup/task-updated

Objetivo: recibir cambios operativos desde [[ClickUp]].

Input esperado:

- `clickup_task_id`
- `status`
- `custom_fields`
- `updated_by`

Validaciones:

- Task mapeada.
- Cambio permitido por estado actual.
- No violar [[production-readiness]].

Tabla SOT afectada: `tasks`, `orders`, `event_bus`.

Evento generado: segun cambio, por ejemplo `order.in_production`.

Plataformas sincronizadas: [[Odoo]], [[Discord]] si aplica.

Respuesta esperada:

```json
{ "ok": true, "task_id": "uuid", "order_id": "uuid" }
```

## POST /webhook/alegra/invoice-created

Objetivo: registrar factura fiscal creada en [[Alegra]].

Input esperado:

- `alegra_invoice_id`
- `alegra_invoice_number`
- `status`
- `pdf_url`
- `total`

Validaciones:

- ID externo como string.
- Mapeo con factura interna.
- No duplicar factura fiscal.

Tabla SOT afectada: `invoices`, `integrations_map`, `event_bus`.

Evento generado: `invoice.created`.

Plataformas sincronizadas: [[Odoo]].

Respuesta esperada:

```json
{ "ok": true, "invoice_id": "uuid" }
```

## POST /webhook/alegra/payment-created

Objetivo: registrar pago fiscal o confirmacion de pago desde [[Alegra]].

Input esperado:

- `alegra_payment_id`
- `alegra_invoice_id`
- `amount`
- `method`
- `paid_at`

Validaciones:

- Pago no duplicado.
- Factura mapeada.
- Monto valido.

Tabla SOT afectada: `payments`, `invoices`, `event_bus`.

Evento generado: `payment.received`.

Plataformas sincronizadas: [[Odoo]].

Respuesta esperada:

```json
{ "ok": true, "payment_id": "uuid" }
```

## Relacionado

- [[n8n]]
- [[event-bus]]
- [[idempotency-keys]]
- [[SOT-Schema-Draft]]
- [[Discord-Commands-Spec]]
- [[Create-Quotation-SOT-Plan]]

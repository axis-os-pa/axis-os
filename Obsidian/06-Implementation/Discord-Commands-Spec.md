# Discord-Commands-Spec

Especificacion de slash commands para [[Discord]].

Los comandos no deben modificar plataformas externas directamente. El flujo correcto es:

```text
Discord -> n8n -> SOT -> event_bus -> sync
```

## Secuencia MVP actual

1. Terminar especificacion tecnica.
2. Generar schema SQL real.
3. Crear repo del proyecto.
4. Levantar Docker local.
5. Crear base Postgres/Supabase.
6. Crear primer workflow [[n8n]].
7. Crear primer comando [[Discord]].

## Hito probado

Fecha: 2026-05-09

- Wizard `/crear_cotizacion` probado correctamente.
- Lookup de contacto funcionando via `N8N_QUOTATION_CONTACT_LOOKUP_WEBHOOK_URL`.
- Create quotation mock funcionando via `N8N_CREATE_QUOTATION_WEBHOOK_URL`.
- El webhook create-quotation ya recibe el payload final confirmado por el usuario.
- Resultado probado:
  - Comando: `/crear_cotizacion contacto:6123-4567`.
  - n8n contact lookup responde `exists: true` con customer mock.
  - El bot permite agregar producto.
  - El bot permite seleccionar tier.
  - El bot permite confirmar.
  - El bot llama al webhook create quotation.
  - Discord responde: `Cotizacion creada: Q-MOCK-0001`.
- Siguiente hito: insertar cotizacion real en [[SOT]] segun [[Create-Quotation-SOT-Plan]].

## Canales Discord asumidos

- `#axis-bot-test`: canal de pruebas del bot.
- `#cotizaciones`: canal oficial para crear cotizaciones.
- `#facturacion-abonos`: pagos, abonos y facturas.
- `#atencion-cliente`: coordinacion de leads/clientes.
- `#logs-axis`: logs internos resumidos del bot y [[n8n]].

## Reglas MVP para comandos

- Registrar comandos como guild commands.
- Permitir pruebas en `#axis-bot-test`.
- En produccion, limitar `/crear_cotizacion` al canal `#cotizaciones`.
- Usar mensajes ephemeral para respuestas internas del wizard.
- Enviar errores tecnicos o logs resumidos a `#logs-axis` si el canal esta configurado.
- El bot guia al usuario y envia payload final a [[n8n]].
- El bot no crea entidades directamente en [[Odoo]], [[Alegra]], [[ClickUp]] ni [[SOT]].
- [[n8n]] valida, escribe primero en [[SOT]] y luego dispara sincronizaciones.

## /crear_cliente

Nota: `/crear_contacto` aparece en el flujo de `/crear_cotizacion` como comando sugerido si el contacto no existe. Queda pendiente definir si reemplaza a `/crear_cliente` o si sera un alias.

Sintaxis:

```text
/crear_cliente nombre:<name> telefono:<phone> contacto:<contact_name>
```

Ejemplo:

```text
/crear_cliente nombre:"Colegio Norte" telefono:"6000-0000" contacto:"Ana"
```

Validaciones:

- Telefono requerido.
- No duplicar cliente activo por telefono.

Evento generado: `customer.created`.

Cambios en SOT: crea o actualiza `customers`.

Respuesta Discord: cliente creado o cliente existente encontrado.

## /crear_cotizacion

`/crear_cotizacion` debe funcionar como wizard interactivo, no como comando largo.

Sintaxis inicial:

```text
/crear_cotizacion contacto:"6123-4567"
```

Canales permitidos:

- MVP/pruebas: `#axis-bot-test`.
- Produccion: `#cotizaciones`.
- Cualquier restriccion por canal debe validarse antes de iniciar el wizard.

Flujo aprobado:

```text
/crear_cotizacion contacto:"6123-4567"
        ↓
Bot busca contacto en AXIS SOT via n8n
        ↓
Muestra datos del cliente
        ↓
Boton: Agregar producto
        ↓
Menu desplegable: seleccionar producto
        ↓
Formulario/modal: cantidad
        ↓
Menu desplegable: tier de precio D, C, B, A, S, SS
        ↓
Botones: Agregar otro / Finalizar
        ↓
Resumen de cotizacion
        ↓
Boton: Confirmar
        ↓
n8n
        ↓
SOT
        ↓
Odoo cotizacion
        ↓
Alegra cotizacion si aplica
```

Componentes Discord requeridos:

- Slash command: `/crear_cotizacion`.
- Buttons:
  - Agregar producto.
  - Agregar servicio.
  - Editar item.
  - Eliminar item.
  - Ver resumen.
  - Finalizar.
  - Confirmar.
  - Cancelar.
- Select menus:
  - productos.
  - servicios.
  - price tier: `D`, `C`, `B`, `A`, `S`, `SS`.
- Modals:
  - cantidad.
  - observaciones del item.
  - descuento opcional si se permite.

Reglas:

- El bot no crea cotizaciones directamente en [[Odoo]] ni [[Alegra]].
- El bot solo guia al usuario y envia el payload final a [[n8n]].
- [[n8n]] valida y escribe primero en [[SOT]].
- Desde [[SOT]] se sincroniza hacia [[Odoo]].
- [[Alegra]] se usa como capa fiscal/electronica si aplica.
- El bot debe permitir multiples productos o servicios en una misma cotizacion.
- El bot debe permitir editar o eliminar items antes de confirmar.
- La informacion sensible debe mostrarse en mensajes ephemeral.
- Para MVP, la sesion temporal puede guardarse en memoria.
- A futuro, la sesion temporal debe guardarse en Redis o Postgres.
- Implementacion MVP inicial: productos y servicios mock se muestran en un mismo selector desde el boton `Agregar producto`.
- Si el contacto no existe, no se crea cotizacion y se pide usar `/crear_contacto` primero.
- Catalogo final de productos/servicios: `public.catalog_items` en Supabase local.
- Fuente final de price tiers `D/C/B/A/S/SS`: `public.catalog_item_prices` por prenda/tier.
- Recomendacion de uso por cantidad: `D` 1, `C` 6-11, `B` 12-50, `A` 50-199, `S` revendedor o 200+, `SS` gratis/donacion/cortesia.
- Alias permitidos en modal para mejorar captura: `revendedor` -> `S`; `cortesia`, `donacion`, `gratis` -> `SS`.
- Reglas de descuento: Pendiente por definir.

Payload final hacia [[n8n]]:

```json
{
  "source": "discord",
  "command": "crear_cotizacion",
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
        "product_id": "...",
        "name": "Jersey sublimado",
        "quantity": 24,
        "price_tier": "B",
        "notes": ""
      },
      {
        "type": "product",
        "product_id": "...",
        "name": "Short deportivo",
        "quantity": 24,
        "price_tier": "B",
        "notes": ""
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
- Hay al menos un producto o servicio.
- Cada item tiene tipo, identificador, nombre, cantidad mayor a cero y price tier permitido.
- No duplicar cotizacion por idempotency key.

Evento generado: `quotation.created`.

Cambios en SOT: crea `quotations`, items de cotizacion segun schema final, `event_bus` e [[integrations-map]] cuando exista ID externo.

Plataformas sincronizadas: [[Odoo]] primero; [[Alegra]] si aplica fiscal/electronicamente.

Plan de insercion real: [[Create-Quotation-SOT-Plan]].

Respuestas Discord esperadas:

```text
✅ Cotizacion creada correctamente: Q-000123
```

```text
⚠️ No encontre ese contacto. Usa /crear_contacto primero.
```

```text
Cotizacion cancelada. No se guardo nada.
```

```text
❌ No se pudo crear la cotizacion. Revisa logs de n8n.
```

## /crear_orden

Sintaxis:

```text
/crear_orden customer_id:<id> tipo:<order_type> entrega:<delivery_type>
```

Ejemplo:

```text
/crear_orden customer_id:"uuid" tipo:"nuevo_diseno" entrega:"estandar"
```

Validaciones:

- Cliente existe.
- Tipo de orden permitido.
- Tipo de entrega permitido.

Evento generado: `order.created`.

Cambios en SOT: crea `orders`.

Respuesta Discord: orden creada con ID.

## /abono

Sintaxis:

```text
/abono telefono:<phone> [factura:<invoice>] monto:<amount> metodo:<method>
```

Ejemplo:

```text
/abono telefono:"6412-4796" monto:50 metodo:yappy
```

Validaciones:

- Contacto existe.
- Factura activa existe para ese contacto.
- Monto mayor a cero.
- Metodo permitido.
- Idempotency key no usada.

Evento generado: `payment.received`.

Cambios en SOT: crea `payments`, actualiza `invoices.balance` y estado financiero.

Respuesta Discord: abono registrado y saldo actualizado. Saldo exacto: Pendiente por definir.

## /deposito_diseno

Sintaxis:

```text
/deposito_diseno telefono:<phone> [factura:<invoice>] [metodo:<method>]
```

Reglas:

- No solicita monto.
- Monto fijo operativo: `9.35 + 7% ITBMS` (redondeado operativo a `10.00` USD en SOT).
- Requiere factura activa.

Evento generado: `payment.received`.

Cambios en SOT: crea `payments` con `is_design_deposit = true`, actualiza balance de factura.

## /cancelacion

Sintaxis:

```text
/cancelacion telefono:<phone> [factura:<invoice>]
```

Reglas:

- Requiere factura activa.
- Al cancelar, la factura deja de ser activa y pasa a estado `cancelled`.
- Facturas `cancelled/cancelada/anulada/void` no aparecen en el selector de facturas activas.

Evento generado: `invoice.cancelled`.

Cambios en SOT: actualiza `invoices.status = cancelled` y excluye la factura de lookups activos.

## /aprobado

Sintaxis:

```text
/aprobado <id>
```

Ejemplo:

```text
/aprobado ORD-1001
```

Validaciones:

- Orden existe.
- Tipo de aprobacion contextual definido. Pendiente por definir.

Evento generado: `quotation.approved` o `design.approved`.

Cambios en SOT: actualiza estado de aprobacion.

Respuesta Discord: aprobacion registrada.

## /ordenok

Sintaxis:

```text
/ordenok <id>
```

Ejemplo:

```text
/ordenok ORD-1001
```

Validaciones:

- Cumple [[production-readiness]].

Evento generado: `order.production_ready`.

Cambios en SOT: status `production_ready`.

Respuesta Discord: orden lista para produccion o lista de faltantes.

## /completo

Sintaxis:

```text
/completo <id>
```

Ejemplo:

```text
/completo ORD-1001
```

Validaciones:

- Orden existe.
- Etapa actual permite completarse.

Evento generado: Pendiente por definir.

Cambios en SOT: actualiza estado operativo.

Respuesta Discord: etapa marcada como completa.

## /impreso

Sintaxis:

```text
/impreso <id>
```

Ejemplo:

```text
/impreso ORD-1001
```

Validaciones:

- Orden en produccion.

Evento generado: `order.printed`.

Cambios en SOT: status `printed`.

Respuesta Discord: orden marcada como impresa.

## /pasarcostura

Sintaxis:

```text
/pasarcostura <id>
```

Ejemplo:

```text
/pasarcostura ORD-1001
```

Validaciones:

- Orden impresa.

Evento generado: `order.sewing`.

Cambios en SOT: status `sewing`.

Respuesta Discord: orden enviada a costura.

## /enviado

Sintaxis:

```text
/enviado <id>
```

Ejemplo:

```text
/enviado ORD-1001
```

Validaciones:

- Orden lista para entrega.
- Datos de envio completos si aplica.

Evento generado: `delivery.sent`.

Cambios en SOT: crea o actualiza `deliveries`.

Respuesta Discord: entrega marcada como enviada.

## /entregado

Sintaxis:

```text
/entregado <id>
```

Ejemplo:

```text
/entregado ORD-1001
```

Validaciones:

- Entrega enviada o agendada.

Evento generado: `delivery.delivered`.

Cambios en SOT: status `delivered`.

Respuesta Discord: entrega confirmada.

## /estado_orden

Sintaxis:

```text
/estado_orden <id>
```

Ejemplo:

```text
/estado_orden ORD-1001
```

Validaciones:

- Orden existe.

Evento generado: ninguno requerido.

Cambios en SOT: ninguno.

Respuesta Discord: resumen de estado, pago, listado, diseno y entrega.

## /crear_factura

Flujo operativo:

1. Si llega `numero_cotizacion`, buscar directo.
2. Si no llega, usar `telefono` para listar cotizaciones del contacto.
3. Seleccionar cotizacion.
4. Confirmar total, cliente y modo (`single` o `split A/B`).
5. Crear factura(s) y marcar cotizacion como `invoiced`.

Validaciones:

- Cotizacion existe y no esta descartada.
- No facturar dos veces la misma cotizacion (idempotencia por estado `invoiced`).
- Si es split, `A + B` debe ser igual al total de la cotizacion.

## /descartar_cotizacion

- Permite descartar una cotizacion por numero o por listado desde telefono.
- No debe descartar cotizaciones ya facturadas.
- Guarda motivo en metadata cuando se envia.

## /recuperar_cotizacion

- Reactiva una cotizacion descartada para volver a trabajarla.
- Cambia estado a `draft`.

## /enviar_cotizacion y /enviar_factura

- Permiten entrada directa por numero o seleccion por listado.
- `/enviar_factura` acepta numero de factura o telefono para listar facturas ligadas.
- Registran metadata de envio (`canal`, `actor`, `origen`) en SOT.

## /operaciones_fiscales_pendientes

Devuelve listado operativo de pendientes fiscales para ejecutar en Odoo/Alegra:

1. Facturar deposito fiscalmente para DGI.
2. Registrar anticipo en Alegra.
3. Cancelar factura temporal para emitir factura final (reconociendo $10 de deposito de diseno cuando aplique).

## Regla de frontera SOT vs Odoo

- Edicion detallada de cotizaciones o facturas se hace en Odoo.
- Conversion a fiscal y registro contable final de anticipos se hace en Odoo/Alegra.

## /entregas_hoy

Sintaxis:

```text
/entregas_hoy
```

Ejemplo:

```text
/entregas_hoy
```

Validaciones:

- Usuario autorizado.

Evento generado: ninguno requerido.

Cambios en SOT: ninguno.

Respuesta Discord: lista de entregas del dia.

## /entregas_manana

Sintaxis:

```text
/entregas_manana
```

Ejemplo:

```text
/entregas_manana
```

Validaciones:

- Usuario autorizado.

Evento generado: ninguno requerido.

Cambios en SOT: ninguno.

Respuesta Discord: lista de entregas de manana.

## /pendientes

Sintaxis:

```text
/pendientes
```

Ejemplo:

```text
/pendientes
```

Validaciones:

- Usuario autorizado.

Evento generado: ninguno requerido.

Cambios en SOT: ninguno.

Respuesta Discord: ordenes pendientes por pago, listado, diseno, produccion o entrega.

## Relacionado

- [[Discord]]
- [[n8n]]
- [[event-bus]]
- [[payment-methods]]
- [[production-readiness]]
- [[n8n-Endpoints]]
- [[MVP-Build-Plan]]
- [[Create-Quotation-SOT-Plan]]

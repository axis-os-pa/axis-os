# Create Quotation SOT Plan

Plan para convertir el webhook `N8N_CREATE_QUOTATION_WEBHOOK_URL` de respuesta mock a insercion real SOT-first.

Estado actualizado 2026-05-10: implementado y validado contra Supabase local.

## Estado actual probado

- Wizard `/crear_cotizacion` probado correctamente desde [[Discord]].
- Lookup de contacto funcionando via `POST /webhook/discord/quotation-contact-lookup` contra Supabase local.
- El bot interpreta la respuesta directa de lookup con `exists = true` y `customer`.
- Create quotation funcionando via `POST /webhook/discord/create-quotation`.
- El webhook create-quotation recibe el payload final del wizard y crea `quotations`, `quotation_items` y `event_bus`.
- Workflow n8n create-quotation conectado a Supabase local y exportado en `workflows/n8n/05_axis_create_quotation_sot.json`.
- Prueba directa del webhook creo `Q-000001` en `quotations`, inserto item en `quotation_items` y registro evento `quotation.created`.
- Validacion manual desde Discord creo `Q-000005` el 2026-05-10.
- Validacion de idempotencia creo `Q-000006` y el reintento devolvio el mismo `quotation_id`.
- Validacion de catalogo SOT creo `Q-000007`, usando el nombre oficial desde `public.catalog_items`.
- Validacion de precios SOT creo `Q-000008`, calculando total `41.00` desde `public.catalog_item_prices`.
- Validacion de aviso de tier no bloqueante creo `Q-000011`; n8n devolvio `tier_warning_message` y la cotizacion se creo.
- El modal de item ya no incluye observaciones; ahora solicita cantidad y tier de precio juntos.

## Payload real recibido por n8n

El bot envia este contrato al confirmar el wizard:

```json
{
  "source": "discord",
  "command": "crear_cotizacion",
  "idempotency_key": "discord:create_quotation:1234567890:1234567890:1234567890:session_id",
  "discord": {
    "user_id": "1234567890",
    "username": "axis_user",
    "guild_id": "1234567890",
    "channel_id": "1234567890"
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
        "notes": ""
      }
    ],
    "notes": ""
  }
}
```

Notas:

- `discord.guild_id` puede ser `null` si Discord no lo envia, aunque para guild commands debe existir.
- `product_id` debe existir activo en `public.catalog_items`.
- `price_tier` permitido: `D`, `C`, `B`, `A`, `S`, `SS`.
- El bot no envia precios; [[n8n]] resuelve `unit_price` y `line_total` desde `public.catalog_item_prices`.
- El bot y [[n8n]] muestran avisos no bloqueantes cuando el tier de prenda no coincide con el rango recomendado por cantidad.
- `notes` queda reservado en el contrato, pero el modal actual no pide observaciones del item.

## Flujo SOT-first esperado

1. [[n8n]] recibe el payload final.
2. Valida `source = discord` y `command = crear_cotizacion`.
3. Valida canal permitido:
   - Pruebas: `#axis-bot-test`.
   - Produccion: `#cotizaciones`.
4. Busca `customers` por `phone`.
5. Si no existe customer, responde error `CUSTOMER_NOT_FOUND`.
6. Valida que `quotation.items` tenga al menos un item.
7. Valida cada item:
   - `type` en `product` o `service`.
   - `product_id` presente.
   - `name` presente.
   - `quantity` entero mayor que cero.
   - `price_tier` en `D`, `C`, `B`, `A`, `S`, `SS`.
   - `product_id` existe en `public.catalog_items`, esta activo y permite el tier seleccionado.
   - existe precio activo en `public.catalog_item_prices` para item y tier.
8. Crea `quotations`.
9. Crea `quotation_items`.
10. Registra `event_bus` con `quotation.created`.
11. Registra `integrations_map` si se crea ID externo en otra plataforma.
12. Devuelve `quotation_id` real y `quotation_number` real al bot.

## Workflow n8n implementado

Archivo exportado:

- `workflows/n8n/05_axis_create_quotation_sot.json`

Endpoint:

```text
POST /webhook/discord/create-quotation
```

Credencial local requerida en n8n:

- Nombre: `AXIS Local Supabase Postgres`
- Tipo: `Postgres`
- Host desde el contenedor n8n: `supabase_db_axis-os`
- Database: `postgres`
- User: `postgres`
- SSL: disabled

Nota: `axis-n8n` debe estar conectado a `supabase_network_axis-os` para resolver `supabase_db_axis-os`. Desde Windows, la misma DB se consulta por `127.0.0.1:54322`.

## Inserciones sugeridas

### customers

Accion:

- Buscar por `phone`.
- No crear automaticamente si no existe en este endpoint MVP.
- La creacion de contacto debe venir de `/crear_contacto`, `Chatwoot convert-to-lead` u otro flujo validado.

Campos usados:

- `id`
- `name`
- `phone`
- `email`

### quotations

Accion:

- Crear una cotizacion en estado inicial.

Campos sugeridos:

- `id`
- `quotation_number`
- `customer_id`
- `source = discord`
- `status = draft`
- `notes`
- `created_by`
- `subtotal`
- `tax_total`
- `total`
- `total_amount`
- `created_at`
- `updated_at`

### quotation_items

Accion:

- Insertar un registro por cada item confirmado en el wizard.

Campos sugeridos:

- `id`
- `quotation_id`
- `type`
- `product_id`
- `name`
- `quantity`
- `price_tier`
- `unit_price`
- `line_total`
- `notes`
- `metadata`
- `created_at`

Notas:

- `unit_price` y `line_total` se calculan en [[n8n]] desde `public.catalog_item_prices`.
- `metadata.currency`, `metadata.itbms_rate` y `metadata.price_includes_itbms` quedan guardados por linea para trazabilidad fiscal.

### event_bus

Accion:

- Registrar evento `quotation.created`.

Payload sugerido:

```json
{
  "quotation_id": "uuid",
  "quotation_number": "Q-000123",
  "customer_id": "uuid",
  "source": "discord",
  "subtotal": "41.00",
  "total_amount": "41.00",
  "discord": {
    "user_id": "1234567890",
    "username": "axis_user",
    "guild_id": "1234567890",
    "channel_id": "1234567890"
  },
  "item_count": 2
}
```

### integrations_map

Accion:

- No es obligatorio en el primer paso si solo se crea SOT.
- Registrar cuando [[n8n]] cree cotizacion externa en [[Odoo]] o [[Alegra]].

Ejemplos:

- `axis_entity_type = quotation`
- `axis_entity_id = quotations.id`
- `platform = odoo`
- `external_id = odoo.sale.order id`
- `sync_status = synced`

## Respuesta real esperada al bot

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

Si falla validacion:

```json
{
  "ok": false,
  "code": "VALIDATION_ERROR",
  "message": "No se pudo crear la cotizacion. Revisa logs de n8n."
}
```

## Idempotencia

Para evitar duplicados si Discord o [[n8n]] reintenta, usar una [[idempotency-keys]] derivada de:

```text
discord:create_quotation:<guild_id>:<channel_id>:<user_id>:<session_id>
```

Regla:

- Si la key ya existe, devolver la respuesta anterior.
- No insertar otra cotizacion ni duplicar `event_bus`.
- El workflow toma `pg_advisory_xact_lock` por key antes de revisar/crear.
- El workflow toma otro advisory lock para calcular `quotation_number`.

## Pendiente por definir

- Formato final de `quotation_number`.
- Precios finales por tier; los precios MVP actuales son semilla y requieren revision comercial.
- Si Alegra debe recibir cotizacion desde este flujo MVP o en una fase posterior.
- Permisos por rol de Discord.

## Relacionado

- [[Discord-Commands-Spec]]
- [[n8n-Endpoints]]
- [[SOT-Schema-Draft]]
- [[event-bus]]
- [[integrations-map]]
- [[idempotency-keys]]

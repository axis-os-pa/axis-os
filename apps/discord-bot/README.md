# AXIS Discord Bot MVP

Bot Discord para AXIS OS. El MVP implementa el wizard interactivo de `/crear_cotizacion`.

## Regla SOT-first

```text
Discord -> n8n -> Supabase/Postgres SOT -> Odoo -> Alegra si aplica
```

- El bot no escribe directo en Supabase.
- El bot no llama directo a Odoo, Alegra, ClickUp ni Chatwoot.
- El bot solo llama webhooks de n8n.
- n8n valida y escribe primero en el SOT.
- `/crear_cotizacion` envia `idempotency_key` por sesion para que retries no creen cotizaciones duplicadas.
- El bot no calcula precios; muestra el total que n8n calcula desde Supabase.
- El bot muestra avisos no bloqueantes cuando el tier de prenda no coincide con el rango recomendado por cantidad.

## Comando implementado

```text
/crear_cotizacion contacto:"6123-4567"
```

Flujo:

1. Busca contacto en n8n.
2. Muestra datos del cliente en mensaje ephemeral.
3. Permite agregar productos o servicios desde catalogo SOT via n8n.
4. Pide cantidad y tier `D`, `C`, `B`, `A`, `S` o `SS` en el mismo modal.
5. Si el tier no coincide con el rango recomendado por cantidad, muestra aviso sin bloquear.
6. Acepta alias de tier en el modal: `revendedor` -> `S`; `cortesia`, `donacion` o `gratis` -> `SS`.
7. Permite agregar varios items.
8. Permite eliminar items.
9. Muestra resumen.
10. Confirma y envia payload final a n8n.

## Catalogo SOT MVP

- Jersey sublimado
- Short deportivo
- Polo sublimado
- Hoodie
- Servicio de diseno
- Envio

Nota: para MVP, productos y servicios viven en un mismo selector y se leen desde `public.catalog_items` en Supabase local.

## Variables de entorno

Usa `.env`; no hardcodees tokens.

```env
DISCORD_TOKEN=
DISCORD_CLIENT_ID=
DISCORD_GUILD_ID=

DISCORD_TEST_CHANNEL_ID=
DISCORD_QUOTATIONS_CHANNEL_ID=
DISCORD_LOGS_CHANNEL_ID=

N8N_QUOTATION_CONTACT_LOOKUP_WEBHOOK_URL=http://127.0.0.1:5678/webhook/discord/quotation-contact-lookup
N8N_CATALOG_WEBHOOK_URL=http://127.0.0.1:5678/webhook/discord/catalog
N8N_CREATE_CONTACT_WEBHOOK_URL=http://127.0.0.1:5678/webhook/discord/create-contact
N8N_CREATE_QUOTATION_WEBHOOK_URL=http://127.0.0.1:5678/webhook/discord/create-quotation
N8N_INVOICE_LOOKUP_WEBHOOK_URL=http://127.0.0.1:5678/webhook/discord/invoice-lookup
N8N_INVOICE_ACTION_WEBHOOK_URL=http://127.0.0.1:5678/webhook/discord/invoice-action
N8N_ORDER_QUERY_WEBHOOK_URL=http://127.0.0.1:5678/webhook/discord/order-query
N8N_QUOTATION_LOOKUP_WEBHOOK_URL=http://127.0.0.1:5678/webhook/discord/quotation-lookup
N8N_QUOTATION_ACTION_WEBHOOK_URL=http://127.0.0.1:5678/webhook/discord/quotation-action-sot
N8N_FISCAL_PENDING_WEBHOOK_URL=http://127.0.0.1:5678/webhook/discord/fiscal-pending
N8N_WEBHOOK_TIMEOUT_MS=5000
DEBUG_N8N_RESPONSES=false
REDIS_URL=redis://127.0.0.1:6379
```

Si `DISCORD_TEST_CHANNEL_ID` y `DISCORD_QUOTATIONS_CHANNEL_ID` estan vacios, el bot permite el wizard en cualquier canal para desarrollo local.

## Uso local

```powershell
pnpm.cmd install
Copy-Item .env.example .env
pnpm.cmd run deploy
pnpm.cmd run dev
```

## Uso con Docker Compose

El bot debe correr como servicio persistente para evitar que Discord responda
`The application did not respond` cuando el proceso local no esta levantado.

```powershell
docker compose up -d n8n discord-bot
docker logs axis-discord-bot --tail 80
```

Dentro de Docker, el bot usa los webhooks `http://n8n:5678/...`; desde Windows
pueden seguir usandose `http://127.0.0.1:5678/...`.

Las sesiones del wizard se guardan en Redis por 30 minutos. Si Redis no esta
disponible, el bot cae a memoria local para no bloquear el flujo.

## Prueba real del MVP

Prerrequisitos:

- Bot creado en Discord Developer Portal.
- `DISCORD_TOKEN`, `DISCORD_CLIENT_ID` y `DISCORD_GUILD_ID` configurados en `.env`.
- Guild commands desplegados con `pnpm.cmd run deploy`.
- n8n corriendo con estos webhooks activos:
  - `N8N_QUOTATION_CONTACT_LOOKUP_WEBHOOK_URL`
  - `N8N_CATALOG_WEBHOOK_URL`
  - `N8N_CREATE_CONTACT_WEBHOOK_URL`
  - `N8N_CREATE_QUOTATION_WEBHOOK_URL`
- Canal de prueba `#axis-bot-test` configurado en `DISCORD_TEST_CHANNEL_ID`, o canales vacios para permitir pruebas en cualquier canal local.

Flujo probado:

1. Ejecutar en Discord:

```text
/crear_cotizacion contacto:6123-4567
```

2. n8n contact lookup responde:

```json
{
  "exists": true,
  "customer": {
    "id": "cus_mock_001",
    "name": "Juan Perez",
    "phone": "6123-4567",
    "email": "juan@email.com"
  }
}
```

3. El bot muestra el contacto en mensaje ephemeral.
4. Seleccionar `Agregar producto`.
5. Elegir un producto del catalogo, por ejemplo `Jersey sublimado`.
6. Escribir cantidad y tier `D`, `C`, `B`, `A`, `S` o `SS` en el modal.
7. Ver resumen y confirmar.
8. El bot llama `N8N_CREATE_QUOTATION_WEBHOOK_URL`.
9. Resultado real esperado:

```text
Cotizacion creada: Q-000008
Total: $41.00
```

## Sesiones

Las sesiones del wizard viven en Redis por 30 minutos. Esto permite reiniciar el
contenedor sin perder una cotizacion en progreso. Para desarrollo local sin
Redis, el bot usa memoria como fallback.

## Logs

Si `DISCORD_LOGS_CHANNEL_ID` esta configurado, errores tecnicos resumidos se envian a ese canal.

Para imprimir respuestas recibidas desde n8n durante pruebas locales:

```env
DEBUG_N8N_RESPONSES=true
```

Por defecto debe quedar en `false`.

## Comandos operativos

El bot ya incluye:

- Finanzas: `/abono`, `/deposito_diseno`, `/cancelacion`
- Produccion: `/aprobado`, `/orden_ok`, `/impreso`, `/pasar_costura`, `/completo`
- Logistica: `/enviado`, `/entregado`
- Consulta puntual: `/estado_orden`
- Consultas directas: `/pendientes`, `/entregas_hoy`, `/entregas_manana`, `/atrasados`, `/urgentes`
- Cotizaciones/facturas:
  - `/crear_factura` (desde cotizacion)
  - `/descartar_cotizacion`
  - `/recuperar_cotizacion`
  - `/enviar_cotizacion`
  - `/enviar_factura`
  - `/operaciones_fiscales_pendientes`

Regla activa/cancelada:

- Al ejecutar `/cancelacion`, n8n mueve la factura a `status='cancelled'`.
- El lookup de facturas del bot solo devuelve facturas activas (excluye `cancelled/cancelada/anulada/void`).

Reglas operativas:

- `/crear_factura` soporta `single` o split A/B; en split la suma debe ser igual al total de cotizacion.
- Si una cotizacion ya fue facturada, `/crear_factura` responde `ALREADY_INVOICED`.
- Si una cotizacion fue descartada, debe recuperarse antes de facturar.
- Edicion de cotizacion/factura y operaciones fiscales finales (factura fiscal DGI, anticipo en Alegra, cancelacion para factura final) se gestionan en Odoo/Alegra.

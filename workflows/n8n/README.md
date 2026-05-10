# AXIS n8n Workflows

Versioned exports for local n8n.

Current local workflows:

- `01_axis_healthcheck.json`: basic local health webhook.
- `02_axis_quotation_contact_lookup_sot.json`: receives `/crear_cotizacion` contact lookup payloads and reads customers from local Supabase SOT.
- `03_axis_order_created_event.json`: receives `order.created` from `axis-web`.
- `04_axis_discord_command_router.json`: receives Discord slash commands from `apps/discord-bot`.
- `05_axis_create_quotation_sot.json`: receives `/crear_cotizacion` payloads and writes real quotations to local Supabase SOT.
- `06_axis_create_contact_sot.json`: receives `/crear_contacto` payloads and upserts customers in local Supabase SOT.
- `07_axis_catalog_sot.json`: serves active quotation catalog items from local Supabase SOT.
- `08_axis_invoice_lookup_sot.json`: lookup de facturas activas por telefono para comandos de finanzas/produccion/logistica.
- `09_axis_invoice_action_sot.json`: ejecuta acciones sobre factura seleccionada (`/abono`, `/deposito_diseno`, `/cancelacion`, estados de orden y `/estado_orden`).
- `10_axis_order_queries_sot.json`: consultas operativas (`/pendientes`, `/entregas_hoy`, `/entregas_manana`, `/atrasados`, `/urgentes`).
- `11_axis_quotation_lookup_sot.json`: lookup de cotizaciones por numero o telefono.
- `12_axis_quotation_action_sot.json`: acciones de cotizacion (`/crear_factura`, `/descartar_cotizacion`, `/recuperar_cotizacion`, `/enviar_cotizacion`).
- `13_axis_fiscal_pending_sot.json`: listado de operaciones fiscales pendientes para Odoo/Alegra.

Local endpoints:

```text
POST http://127.0.0.1:5678/webhook/axis-healthcheck
POST http://127.0.0.1:5678/webhook/axis-order-created
POST http://127.0.0.1:5678/webhook/axis-discord-command
POST http://127.0.0.1:5678/webhook/discord/create-quotation
POST http://127.0.0.1:5678/webhook/discord/create-contact
POST http://127.0.0.1:5678/webhook/discord/catalog
POST http://127.0.0.1:5678/webhook/discord/invoice-lookup
POST http://127.0.0.1:5678/webhook/discord/invoice-action
POST http://127.0.0.1:5678/webhook/discord/order-query
POST http://127.0.0.1:5678/webhook/discord/quotation-lookup
POST http://127.0.0.1:5678/webhook/discord/quotation-action-sot
POST http://127.0.0.1:5678/webhook/discord/fiscal-pending
```

SOT rule:

- n8n is the validator/orchestrator.
- Supabase local Postgres is the official source of truth.
- Legacy `axis-postgres` must not receive new AXIS writes.
- Discord bot and axis-web do not write external platforms directly.

Import:

```powershell
docker cp workflows/n8n/04_axis_discord_command_router.json axis-n8n:/tmp/04_axis_discord_command_router.json
docker exec axis-n8n n8n import:workflow --input=/tmp/04_axis_discord_command_router.json
docker exec axis-n8n n8n publish:workflow --id=AXISDCCommand01
docker restart axis-n8n
```

Create quotation SOT workflow:

```powershell
docker cp workflows/n8n/05_axis_create_quotation_sot.json axis-n8n:/tmp/05_axis_create_quotation_sot.json
docker exec axis-n8n n8n import:workflow --input=/tmp/05_axis_create_quotation_sot.json
docker exec axis-n8n n8n publish:workflow --id=ldwuyn7tIYkwtDas
docker restart axis-n8n
```

`05_axis_create_quotation_sot.json` uses `idempotency_key` to return the cached
quotation response on duplicate submits instead of inserting another quotation.
It validates product/service IDs and price tiers against `public.catalog_items`
and resolves prices from `public.catalog_item_prices`. n8n writes `unit_price`,
`line_total`, `subtotal`, and `total_amount` into Supabase local, then returns
the quotation number and total to Discord.

Catalog SOT workflow:

```powershell
docker cp workflows/n8n/07_axis_catalog_sot.json axis-n8n:/tmp/07_axis_catalog_sot.json
docker exec axis-n8n n8n import:workflow --input=/tmp/07_axis_catalog_sot.json
docker exec axis-n8n n8n publish:workflow --id=AXISCatalog01
docker restart axis-n8n
```

Invoice lookup + action + order queries:

```powershell
docker cp workflows/n8n/08_axis_invoice_lookup_sot.json axis-n8n:/tmp/08_axis_invoice_lookup_sot.json
docker cp workflows/n8n/09_axis_invoice_action_sot.json axis-n8n:/tmp/09_axis_invoice_action_sot.json
docker cp workflows/n8n/10_axis_order_queries_sot.json axis-n8n:/tmp/10_axis_order_queries_sot.json
docker exec axis-n8n n8n import:workflow --input=/tmp/08_axis_invoice_lookup_sot.json
docker exec axis-n8n n8n import:workflow --input=/tmp/09_axis_invoice_action_sot.json
docker exec axis-n8n n8n import:workflow --input=/tmp/10_axis_order_queries_sot.json
docker exec axis-n8n n8n publish:workflow --id=AXISInvoiceLookup01
docker exec axis-n8n n8n publish:workflow --id=AXISInvoiceAction01
docker exec axis-n8n n8n publish:workflow --id=AXISOrderQueries01
docker restart axis-n8n
```

Quotation + fiscal workflows:

```powershell
docker cp workflows/n8n/11_axis_quotation_lookup_sot.json axis-n8n:/tmp/11_axis_quotation_lookup_sot.json
docker cp workflows/n8n/12_axis_quotation_action_sot.json axis-n8n:/tmp/12_axis_quotation_action_sot.json
docker cp workflows/n8n/13_axis_fiscal_pending_sot.json axis-n8n:/tmp/13_axis_fiscal_pending_sot.json
docker exec axis-n8n n8n import:workflow --input=/tmp/11_axis_quotation_lookup_sot.json
docker exec axis-n8n n8n import:workflow --input=/tmp/12_axis_quotation_action_sot.json
docker exec axis-n8n n8n import:workflow --input=/tmp/13_axis_fiscal_pending_sot.json
docker exec axis-n8n n8n publish:workflow --id=AXISQuotationLookup01
docker exec axis-n8n n8n publish:workflow --id=AXISQuotationAction01
docker exec axis-n8n n8n publish:workflow --id=AXISFiscalPending01
docker restart axis-n8n
```

Required n8n Postgres credential:

- Name: `AXIS Local Supabase Postgres`
- Type: `Postgres`
- Host from n8n container: `supabase_db_axis-os`
- Port: `5432`
- Host from Windows: `127.0.0.1`
- Port from Windows: `54322`
- Database: `postgres`
- User: `postgres`
- Password: `postgres`
- SSL: disabled

The local n8n SQLite credential with id `AXISLOCALPG01` has been repointed to
`supabase_db_axis-os:5432`; restart `axis-n8n` after Supabase is running.

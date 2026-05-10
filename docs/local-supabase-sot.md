# Local Supabase SOT

Supabase local is the official AXIS Source of Truth for development.

## Connections

- Windows/host: `postgresql://postgres:postgres@127.0.0.1:54322/postgres`
- Docker containers on the Supabase network: `postgresql://postgres:postgres@supabase_db_axis-os:5432/postgres`
- n8n credential: `AXIS Local Supabase Postgres`

Start order:

```powershell
supabase start
docker compose up -d redis n8n discord-bot
```

`axis-n8n` is attached to the external Docker network `supabase_network_axis-os`
so it can resolve `supabase_db_axis-os`.

## Verify n8n to Supabase DB

From Windows, after Docker Desktop and Supabase are running:

```powershell
docker exec axis-n8n getent hosts supabase_db_axis-os
docker exec axis-n8n nc -vz supabase_db_axis-os 5432
```

If `nc` is not available in the n8n image, use a temporary Postgres client on the
same network:

```powershell
docker run --rm --network supabase_network_axis-os postgres:17 `
  psql "postgresql://postgres:postgres@supabase_db_axis-os:5432/postgres" `
  -c "select current_database(), current_user;"
```

## Validate create-quotation

Apply migrations if needed:

```powershell
supabase db reset
```

Then restart n8n so it reloads the updated credential/workflow:

```powershell
docker restart axis-n8n
```

Send the create-quotation payload to:

```text
POST http://127.0.0.1:5678/webhook/discord/create-quotation
```

Validate that Supabase local received the write:

```powershell
psql "postgresql://postgres:postgres@127.0.0.1:54322/postgres" `
  -c "select quotation_number, customer_id, status, source, subtotal, total_amount, created_at from public.quotations order by created_at desc limit 5;"

psql "postgresql://postgres:postgres@127.0.0.1:54322/postgres" `
  -c "select q.quotation_number, qi.name, qi.quantity, qi.price_tier, qi.unit_price, qi.line_total from public.quotations q join public.quotation_items qi on qi.quotation_id = q.id order by qi.created_at desc limit 5;"
```

## Legacy axis-postgres

Do not delete legacy data yet. `docker/docker-compose.yml` now keeps
`axis-postgres` behind the `legacy-postgres` profile so it does not start as the
normal SOT.

Use it only to inspect or export existing rows:

```powershell
docker compose -f docker/docker-compose.yml --profile legacy-postgres up -d postgres
```

## Export Q-000001/Q-000002 From Legacy

Export only the candidate rows from `axis-postgres`:

```powershell
docker exec axis-postgres pg_dump `
  -U axis `
  -d axis_os `
  --data-only `
  --column-inserts `
  --table=public.quotations `
  --where="quotation_number in ('Q-000001','Q-000002')" `
  > legacy-quotations-q000001-q000002.sql

docker exec axis-postgres pg_dump `
  -U axis `
  -d axis_os `
  --data-only `
  --column-inserts `
  --table=public.quotation_items `
  --where="quotation_id in (select id from public.quotations where quotation_number in ('Q-000001','Q-000002'))" `
  > legacy-quotation-items-q000001-q000002.sql
```

Review the SQL before importing. If the related `customer_id` values do not exist
in Supabase local, export/import those customers first or map the quotation rows
to the matching Supabase customer IDs manually.

Import into Supabase local only after review:

```powershell
psql "postgresql://postgres:postgres@127.0.0.1:54322/postgres" `
  -f legacy-quotations-q000001-q000002.sql

psql "postgresql://postgres:postgres@127.0.0.1:54322/postgres" `
  -f legacy-quotation-items-q000001-q000002.sql
```

Odoo and Alegra stay disconnected for this step.

## Operational Smoke Test

Use the smoke test after changing Docker, n8n, Supabase migrations, or the
Discord bot:

```powershell
.\scripts\smoke-axis-local.ps1
```

The script verifies:

- `supabase_db_axis-os`, `axis-n8n`, `axis-discord-bot`, and `axis-redis` are running.
- `axis-n8n` can reach `supabase_db_axis-os:5432` inside Docker.
- `axis-discord-bot` can reach `redis:6379` inside Docker.
- n8n catalog webhook returns active `catalog_items`.
- Supabase local can return the latest `quotations`.

Last manual end-to-end validation:

- `Q-000005` created from Discord on 2026-05-10.

Last idempotency validation:

- Repeated `POST /webhook/discord/create-quotation` with the same
  `idempotency_key` returned the same `quotation_id` and `quotation_number`.
- Validation result: `Q-000006` on 2026-05-10.

Last catalog SOT validation:

- `POST /webhook/discord/catalog` returned 6 active catalog items from Supabase local.
- `create-quotation` accepted `jersey-sublimado`, inserted the SOT catalog name, and created `Q-000007`.
- `create-quotation` rejected a non-existent product id with `VALIDATION_ERROR`.

Last pricing SOT validation:

- `catalog_item_prices` contains MVP seed prices for tiers `D`, `C`, `B`, `A`, `S`, and `SS`.
- `create-quotation` calculated `unit_price`, `line_total`, `subtotal`, and `total_amount` from Supabase local.
- Validation result: `Q-000008` with total `41.00` on 2026-05-10.

## Finance/Operations SOT Rule

New Discord operational webhooks:

- `POST /webhook/discord/invoice-lookup`
- `POST /webhook/discord/invoice-action`
- `POST /webhook/discord/order-query`
- `POST /webhook/discord/quotation-lookup`
- `POST /webhook/discord/quotation-action-sot`
- `POST /webhook/discord/fiscal-pending`

Cancellation rule:

- When `/cancelacion` is executed, the invoice status is set to `cancelled`.
- Invoice lookup only returns active invoices and excludes statuses
  `cancelled`, `cancelada`, `anulada`, and `void`.
- A cancelled invoice stops appearing in active invoice selections.

Quotation-to-invoice rule:

- `/crear_factura` converts quotations to invoices directly in SOT.
- Supports single invoice and split A/B (`AX-000123-A`, `AX-000123-B`).
- Split validation is strict: `A + B == total quotation`.
- On success, quotation status becomes `invoiced`.

# Local Database Setup

Guia historica para el Postgres local legacy de AXIS OS.

Estado actual: Supabase local es el SOT oficial. `axis-postgres` no debe recibir
nuevas escrituras; solo se levanta con el perfil `legacy-postgres` para revisar o
migrar datos antiguos como `Q-000001`/`Q-000002`.

Guia operativa vigente: `docs/local-supabase-sot.md`.

## Legacy axis-postgres

Este entorno es solo local/dev. No usar credenciales de produccion, no conectar [[Odoo]] ni [[Alegra]], y no asumir que estos datos son fuente final fuera del entorno de pruebas.

## Archivos

- Compose local: `docker/docker-compose.yml`
- Migracion inicial: `sql/001_initial_quotations.sql`
- Script PowerShell: `scripts/apply-sql.ps1`
- Env example raiz: `.env.example`

## Variables

`.env.example`:

```env
DATABASE_URL=postgresql://axis:axis_dev_password@localhost:5432/axis_os
```

Para usarlo localmente:

```powershell
Copy-Item .env.example .env
$env:DATABASE_URL = "postgresql://axis:axis_dev_password@localhost:5432/axis_os"
```

## Levantar Postgres

Desde la raiz del repo:

```powershell
docker compose -f docker/docker-compose.yml up -d postgres
```

El servicio usa la red externa `axis-os_default` para que `axis-n8n` pueda resolver Postgres como `axis-postgres`.

Ver estado:

```powershell
docker compose -f docker/docker-compose.yml ps
```

Ver logs:

```powershell
docker compose -f docker/docker-compose.yml logs -f postgres
```

## Aplicar migracion con psql local

Si `psql` esta instalado en Windows:

```powershell
$env:DATABASE_URL = "postgresql://axis:axis_dev_password@localhost:5432/axis_os"
.\scripts\apply-sql.ps1
```

El script ejecuta:

```powershell
psql "$env:DATABASE_URL" -f sql/001_initial_quotations.sql
```

## Aplicar migracion con Docker exec

Si `psql` no esta instalado en Windows, usar el cliente dentro del contenedor:

```powershell
Get-Content .\sql\001_initial_quotations.sql | docker exec -i axis-postgres psql -U axis -d axis_os
```

## Verificar tablas

Con Docker exec:

```powershell
docker exec -it axis-postgres psql -U axis -d axis_os -c "\dt"
```

Verificar tablas esperadas:

```powershell
docker exec -it axis-postgres psql -U axis -d axis_os -c "select table_name from information_schema.tables where table_schema = 'public' and table_name in ('customers','quotations','quotation_items','event_bus','integrations_map') order by table_name;"
```

Debe devolver:

- `customers`
- `event_bus`
- `integrations_map`
- `quotation_items`
- `quotations`

## Insertar customer de prueba

```powershell
docker exec -it axis-postgres psql -U axis -d axis_os -c "insert into customers (name, phone, email) values ('Juan Perez', '6123-4567', 'juan@email.com') on conflict (phone) do update set name = excluded.name, email = excluded.email, updated_at = now() returning *;"
```

## Consultar customers

```powershell
docker exec -it axis-postgres psql -U axis -d axis_os -c "select id, name, phone, email, created_at from customers order by created_at desc;"
```

## Consultar quotations

```powershell
docker exec -it axis-postgres psql -U axis -d axis_os -c "select id, quotation_number, customer_id, status, source, total_amount, created_at from quotations order by created_at desc;"
```

## Alternativas si psql no esta instalado

- Docker exec:
  - Usar `docker exec -i axis-postgres psql -U axis -d axis_os`.
- Supabase SQL Editor:
  - Copiar el contenido de `sql/001_initial_quotations.sql` y ejecutarlo en el editor SQL local.
- pgAdmin:
  - Conectar a `localhost:5432`, database `axis_os`, user `axis`.
- DBeaver:
  - Crear conexion Postgres con `DATABASE_URL`.

## Alcance actual

- Esta configuracion prepara Postgres local para el flujo create-quotation.
- No conecta [[n8n]] todavia.
- No conecta [[Odoo]].
- No conecta [[Alegra]].
- No configura backups ni datos reales.

## Validacion local realizada

Fecha: 2026-05-09

- `docker compose -f docker/docker-compose.yml config` valido correctamente.
- `axis-postgres` levanto con estado `healthy`.
- `sql/001_initial_quotations.sql` se aplico correctamente usando Docker exec.
- n8n puede alcanzar Postgres usando host interno `axis-postgres:5432`.
- Tablas verificadas:
  - `customers`
  - `event_bus`
  - `integrations_map`
  - `quotation_items`
  - `quotations`
- Customer de prueba insertado:
  - `name = Juan Perez`
  - `phone = 6123-4567`
  - `email = juan@email.com`
- Consulta de `quotations` ejecutada correctamente y devolvio 0 filas, esperado antes de conectar el workflow create-quotation.

## Validacion historica n8n create-quotation contra legacy

Fecha: 2026-05-09

- Workflow importado desde `workflows/n8n/05_axis_create_quotation_sot.json`.
- Credencial n8n usada en ese momento:
  - Nombre: `AXIS Local Postgres`
  - Host: `axis-postgres`

Estado actual: esa credencial fue reemplazada por `AXIS Local Supabase Postgres`
apuntando a `supabase_db_axis-os:5432`.
  - Database: `axis_os`
- Payload directo enviado a:

```text
POST http://127.0.0.1:5678/webhook/discord/create-quotation
```

- Respuesta:

```json
{
  "ok": true,
  "error": null,
  "message": "Cotizacion creada correctamente",
  "quotation_id": "uuid",
  "quotation_number": "Q-000001"
}
```

- Validaciones en base:
  - `quotations` contiene `Q-000001`.
  - `quotation_items` contiene el item `Jersey sublimado`.
  - `event_bus` contiene `quotation.created` en estado `pending`.
- Caso controlado `CUSTOMER_NOT_FOUND` probado con telefono inexistente.

## Relacionado

- [[Create-Quotation-SOT-Plan]]
- [[SOT-Schema-Draft]]
- [[n8n-Endpoints]]
- [[event-bus]]
- [[integrations-map]]

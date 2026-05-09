# AXIS n8n Workflows

Versioned exports for local n8n.

Current local workflows:

- `01_axis_healthcheck.json`: basic local health webhook.
- `03_axis_order_created_event.json`: receives `order.created` from `axis-web`.
- `04_axis_discord_command_router.json`: receives Discord slash commands from `apps/discord-bot`.
- `05_axis_create_quotation_sot.json`: receives `/crear_cotizacion` payloads and writes real quotations to local Postgres SOT.

Local endpoints:

```text
POST http://127.0.0.1:5678/webhook/axis-healthcheck
POST http://127.0.0.1:5678/webhook/axis-order-created
POST http://127.0.0.1:5678/webhook/axis-discord-command
POST http://127.0.0.1:5678/webhook/discord/create-quotation
```

SOT rule:

- n8n is the validator/orchestrator.
- Supabase/Postgres remains the source of truth.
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

Required n8n Postgres credential:

- Name: `AXIS Local Postgres`
- Type: `Postgres`
- Host from n8n container: `axis-postgres`
- Port: `5432`
- Database: `axis_os`
- User: `axis`
- Password: local dev password from `docker/docker-compose.yml`
- SSL: disabled

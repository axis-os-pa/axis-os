# n8n

n8n es el intermediario, orquestador y validador de AXIS OS.

Estado operativo local 2026-05-10:

- Servicio Docker: `axis-n8n`.
- DB SOT local: `supabase_db_axis-os:5432` dentro de Docker.
- Credencial n8n esperada: `AXIS Local Supabase Postgres`.
- `axis-postgres` no debe recibir nuevos writes.
- `axis-redis` guarda sesiones temporales del bot, no datos SOT.

## Rol

- Recibe comandos y webhooks.
- Valida reglas de negocio.
- Escribe primero en [[SOT]].
- Registra eventos en [[event-bus]].
- Propaga cambios a plataformas externas.

## n8n recibe

- [[Discord]] commands.
- [[Chatwoot]] webhooks.
- [[Odoo]] webhooks.
- [[ClickUp]] webhooks.
- [[Alegra]] events si aplica.

## n8n debe usar

- [[idempotency-keys]].
- Logs.
- Retries.
- Error handling.
- Dead letter queue.

## Reglas

- Toda accion externa pasa por validacion.
- n8n no debe confiar ciegamente en payloads externos.
- Si una accion falla, debe conservar error y payload.
- Si una accion puede duplicarse, debe ser idempotente.

## Flujos conocidos

- [[order-created-workflow]]
- Webhook `axis-order-created`.
- Slash command `/abono`.
- `POST /webhook/discord/quotation-contact-lookup`
- `POST /webhook/discord/catalog`
- `POST /webhook/discord/create-contact`
- `POST /webhook/discord/create-quotation` con `idempotency_key`

## Validacion local

```powershell
.\scripts\smoke-axis-local.ps1
```

La prueba debe confirmar que `axis-n8n` alcanza `supabase_db_axis-os:5432` y listar las ultimas `quotations` desde Supabase local.

## Pendiente por definir

- Convencion final de nombres de workflows.
- Politica de reintentos.
- Tabla o mecanismo final para dead letter queue.

## Relacionado

- [[SOT]]
- [[event-bus]]
- [[idempotency-keys]]
- [[Discord]]
- [[Chatwoot]]
- [[Odoo]]
- [[ClickUp]]
- [[Alegra]]

# n8n

n8n es el intermediario, orquestador y validador de AXIS OS.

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

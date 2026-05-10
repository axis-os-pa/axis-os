# order-created-workflow

Flujo funcional para creación de órdenes.

```text
Frontend /pedido-nuevo
  ↓
API /api/orders/create
  ↓
Supabase/Postgres
  ↓
event_bus: order.created
  ↓
n8n webhook: axis-order-created
```

## Reglas

- La orden se persiste primero en [[SOT]].
- El evento se registra en [[event-bus]].
- [[n8n]] debe ejecutar y validar desde el SOT.

## Relacionado

- [[orders]]
- [[customers]]
- [[payments]]
- [[Workflows - Home]]
- [[Integrations - Home]]

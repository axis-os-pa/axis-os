# ClickUp

ClickUp se usa para diseno, produccion, logistica y entregas.

## Rol

- No es CRM principal.
- No es [[SOT]].
- Recibe tareas operativas desde el SOT.
- Sus cambios deben volver por [[n8n]] para validacion.

## Areas operativas

- Diseno.
- Produccion.
- Logistica.
- Entregas.

## Campos sugeridos

- `order_id`
- `invoice_number`
- `customer_name`
- `phone`
- `design_code`
- `design_name`
- `garment_type`
- `total_qty`
- `due_date`
- `production_status`
- `payment_status`
- `listing_status`
- `design_status`
- `delivery_status`

## Naming de cards

```text
#factura | telefono | piezas | nombre de diseno
```

## Reglas

- ClickUp puede mostrar tareas, no definir la verdad final.
- Cambios de estado deben sincronizarse hacia [[SOT]] via [[n8n]].
- No liberar produccion si falla [[production-readiness]].

## Pendiente por definir

- Estados exactos en ClickUp.
- Listas y espacios finales.
- Campos custom obligatorios.

## Relacionado

- [[Operations - Home]]
- [[order-status-flow]]
- [[production-readiness]]
- [[orders]]
- [[integrations-map]]

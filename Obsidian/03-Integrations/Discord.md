# Discord

Discord funciona como oficina virtual y canal de comandos rapidos.

## Canales sugeridos

- `#axis-bot-test`: canal de pruebas del bot.
- `#cotizaciones`: canal oficial para crear cotizaciones.
- `#facturacion-abonos`: pagos, abonos y facturas.
- `#atencion-cliente`: coordinacion de leads/clientes.
- `#logs-axis`: logs internos resumidos del bot y [[n8n]].

## Reglas MVP de canales

- Registrar comandos como guild commands.
- Permitir pruebas en `#axis-bot-test`.
- En produccion, limitar `/crear_cotizacion` al canal `#cotizaciones`.
- Usar mensajes ephemeral para respuestas internas del wizard y datos sensibles.
- Enviar errores tecnicos o logs resumidos a `#logs-axis` si esta configurado.
- Permisos por rol: Pendiente por definir.
- IDs reales de canales Discord: Pendiente por definir.

## Comandos

- `/crear_cliente`
- `/crear_cotizacion`
- `/aprobado <id>`
- `/ordenok <id>`
- `/completo <id>`
- `/impreso <id>`
- `/pasarcostura <id>`
- `/abono`
- `/enviado <id>`
- `/entregado <id>`

## /crear_cotizacion

`/crear_cotizacion` es un wizard interactivo para armar cotizaciones con multiples productos o servicios.

Resumen del flujo:

```text
Discord -> n8n -> SOT -> Odoo -> Alegra si aplica
```

Reglas:

- El bot no crea cotizaciones directamente en [[Odoo]] ni [[Alegra]].
- El bot solo guia al usuario y envia el payload final a [[n8n]].
- [[n8n]] valida y escribe primero en [[SOT]].
- La sesion temporal del wizard puede vivir en memoria para MVP.
- A futuro, la sesion temporal debe vivir en Redis o Postgres.
- El usuario debe poder agregar, editar y eliminar items antes de confirmar.

## Regla de integracion

Discord no modifica directamente plataformas externas.

Flujo correcto:

```text
Discord -> n8n -> SOT -> sync
```

## Pendiente por definir

- Permisos por canal.
- Roles autorizados para comandos criticos.
- Formato final de respuestas de comandos.
- Fuente final de productos/servicios para cotizaciones.
- Fuente final de price tiers `D/C/B/A/S/SS`.
- Si `/crear_contacto` reemplaza o queda como alias de `/crear_cliente`.

## Relacionado

- [[n8n]]
- [[SOT]]
- [[event-bus]]
- [[payment-methods]]
- [[order-status-flow]]
- [[Discord-Commands-Spec]]

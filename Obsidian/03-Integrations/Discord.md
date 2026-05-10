# Discord

Discord funciona como oficina virtual y canal de comandos rapidos.

Estado operativo 2026-05-10:

- El bot corre como servicio `axis-discord-bot` en Docker Compose.
- Las sesiones del wizard se persisten en `axis-redis` por 30 minutos.
- El comando `/crear_contacto` crea/upserta contactos via [[n8n]].
- El comando `/crear_cotizacion` lee catalogo desde [[SOT]] via [[n8n]] y crea cotizaciones reales.
- Ultima validacion manual conocida: `Q-000005`.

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
- Para desarrollo local persistente, levantar con `docker compose up -d n8n discord-bot`.
- La sesion temporal del wizard vive en Redis para sobrevivir reinicios del bot.
- El usuario debe poder agregar, editar y eliminar items antes de confirmar.
- El modal de item pide cantidad y tier de precio; no pide observaciones.
- El selector de productos/servicios viene de `public.catalog_items`.
- Los precios y totales no los calcula Discord; vienen de [[n8n]] usando `public.catalog_item_prices`.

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
- Fuente de price tiers `D/C/B/A/S/SS`: `public.catalog_item_prices` por prenda/tier en Supabase local.
- Recomendacion operativa de tiers por cantidad: `D` 1 prenda, `C` 6-11 prendas, `B` 12-50 prendas, `A` 50-199 prendas, `S` revendedor o 200+ prendas, `SS` gratis/donacion/cortesia.
- Si `/crear_contacto` reemplaza o queda como alias de `/crear_cliente`.
- Si las sesiones deben pasar de Redis a Postgres cuando haya auditoria formal.

## Relacionado

- [[n8n]]
- [[SOT]]
- [[event-bus]]
- [[payment-methods]]
- [[order-status-flow]]
- [[Discord-Commands-Spec]]

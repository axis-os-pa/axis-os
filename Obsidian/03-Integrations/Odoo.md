# Odoo

Odoo es el ERP operacional dentro de AXIS OS.

## Rol

Odoo gestiona operacion ERP, pero no es el [[SOT]] final.

## Flujo comercial

- Primero cotizacion.
- Luego factura.
- La informacion se sincroniza con el [[SOT]] via [[n8n]].

## Odoo maneja

- Leads.
- Cotizaciones.
- Facturas internas.
- Clientes.
- Saldos.
- Notas credito.
- Inventario operacional si aplica.

## Relacion con Alegra

- Odoo crea y gestiona operacion.
- [[Alegra]] emite o registra lo fiscal/electronico.
- Los IDs externos se guardan en [[integrations-map]].

## Reglas

- Odoo no debe sobrescribir el SOT sin validacion.
- Cambios desde Odoo deben entrar por [[n8n]].
- Si Odoo cambia un registro, debe revisarse version o estado antes de aplicar.

## Pendiente por definir

- Price tiers A/B/C/D/S/SS.
- Campos exactos de cotizaciones y facturas.
- Mapeo final de estados Odoo contra [[order-status-flow]].

## Relacionado

- [[SOT]]
- [[Alegra]]
- [[Finance - Home]]
- [[cotizaciones]]
- [[facturas]]
- [[entity-versioning]]

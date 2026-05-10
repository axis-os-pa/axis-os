# Alegra

Alegra funciona como fiscal layer para AXIS OS.

## Alcance

- Facturacion electronica.
- PDFs/XML fiscales.
- Numeracion fiscal.
- Notas credito.
- Terminos de pago.
- Registro fiscal de pagos cuando aplique.

## Contactos

Los contactos de Alegra representan clientes o proveedores. En AXIS OS deben mapearse contra [[customers]].

Campo sugerido en SOT:

- `alegra_contact_id`

## Productos y servicios

Alegra debe recibir productos o servicios facturables, no necesariamente todo el inventario operacional.

Ejemplos:

- Jersey.
- Diseno grafico.
- Envio.

## Cotizaciones

Las cotizaciones pueden sincronizarse con Alegra si el flujo fiscal lo requiere.

Campo sugerido:

- `alegra_quote_id`

## Facturas

Las facturas fiscales/electronicas se gestionan en Alegra cuando aplique.

Campos sugeridos:

- `alegra_invoice_id`
- `alegra_invoice_number`
- `alegra_status`
- `alegra_pdf_url`

## Pagos

Los pagos registrados en [[payments]] pueden sincronizarse con Alegra segun reglas fiscales.

Campo sugerido:

- `alegra_payment_id`

## Notas credito

Las notas credito se usan para correcciones fiscales.

Campo sugerido:

- `alegra_credit_note_id`

## Terminos de pago

Alegra puede representar contado, credito, vencimientos y terminos similares.

## Numeracion de documentos

`numberTemplate` controla series, secuencias, numeracion electronica y configuracion fiscal.

## IDs como strings

Los IDs de Alegra deben tratarse como strings. No asumir IDs numericos pequeños.

## Reglas

- Alegra no es el ERP principal.
- Alegra no es el [[SOT]].
- No conectar [[Chatwoot]] directo a Alegra.
- Sincronizar via [[n8n]] y registrar en [[integrations-map]].
- Seguir [[protocolo-facturacion-electronica-panama]] para deposito de diseno, anticipos, facturacion final y notas credito cuando aplique.

## Pendiente por definir

- Si Alegra emitira todas las facturas o solo fiscales finales.
- Estrategia de webhooks desde Alegra.
- Mapeo final de impuestos y numeraciones.

## Relacionado

- [[alegra-integration]]
- [[Finance - Home]]
- [[Odoo]]
- [[invoices]]
- [[payments]]
- [[notas-credito]]
- [[protocolo-facturacion-electronica-panama]]
- [[integrations-map]]

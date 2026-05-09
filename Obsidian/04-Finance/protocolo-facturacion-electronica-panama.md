---
tags:
  - Finanzas
  - FacturacionElectronica
  - Panama
  - Alegra
  - Manufactura
empresa: Manufactura de Ropa Deportiva
flujo_aprobado: 2026-05-09
---

# Protocolo de Facturacion Electronica - Panama

Este documento detalla el flujo de trabajo para el manejo de anticipos, diseno y facturacion final en [[Alegra]], cumpliendo con las normativas de la DGI.

## Flujo de operacion por etapas

### 1. Deposito inicial: diseno ($10.00)

Este pago es no reembolsable y cubre el servicio del disenador.

- Accion: emitir factura de venta inmediata.
- Item: `Servicio de Diseno Personalizado`.
- Monto: $9.35 + $0.65 (ITBMS 7%) = $10.00.
- Proposito: blindar el pago por el trabajo intelectual realizado. Si el cliente no procede con el pedido, la factura ya esta emitida y el ingreso fiscalizado.

### 2. Abono del 50% para produccion

Este abono habilita el envio a taller.

Opcion A recomendada: registrar como anticipo en el modulo de pagos recibidos en [[Alegra]].

- No genera factura fiscal ante la DGI en ese momento; solo recibo de caja.
- Mantiene la contabilidad limpia para el cierre final.

Opcion B si el cliente exige factura fiscal: emitir factura por el monto exacto del abono.

- Descripcion sugerida: `Abono del 50% para confeccion de uniformes - Orden #XXX`.

### 3. Cancelacion y entrega final

Cierre de la relacion comercial para dejar el saldo en $0.00.

Si se uso el anticipo recomendado:

1. Generar factura de venta por el total de la ropa deportiva.
2. Usar la funcion `Aplicar Anticipo` en [[Alegra]] para restar los $10.00 y el 50% previo.
3. El cliente recibe una factura final que muestra el total del proyecto y los pagos aplicados.

Si se facturo el 50% previamente:

1. Generar factura de venta solo por el saldo restante.
2. Usar la descripcion: `Saldo final de produccion (50% restante). Referencia Factura de Abono #XXX`.
3. Agregar como descuento o item negativo el credito de diseno si no se resto antes.

## Manejo de excepciones

- Cancelaciones totales: si se debe devolver dinero, no eliminar facturas. Emitir una nota de credito electronica vinculada a la factura original.
- Clientes que cancelan todo por adelantado: emitir factura final directamente por el 100% de la operacion.

## Tips para Alegra y DGI

- Redondeo: usar siempre $9.35 de base para que el ITBMS ($0.65) cierre el total en exactamente $10.00.
- Metodos de pago: indicar siempre si es ACH, efectivo o punto de venta para evitar discrepancias en el formulario de ITBMS.
- Legal: en la factura final de [[Alegra]], incluir en los comentarios el tiempo de entrega y la politica de garantia.

## Nota de configuracion

Asegurarse de que el item `Servicio de Diseno` este configurado con el codigo de producto correspondiente en el catalogo de la DGI para servicios profesionales o tecnicos.

## Relacionado

- [[Alegra]]
- [[facturas]]
- [[abonos]]
- [[payments]]
- [[invoices]]
- [[notas-credito]]
- [[terminos-de-pago]]
- [[Finance - Home]]

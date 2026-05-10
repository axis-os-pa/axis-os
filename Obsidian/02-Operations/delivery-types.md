# delivery-types

Tipos logisticos permitidos para AXIS OS.

## Tipos

- `estandar`
- `fragil`
- `contra_entrega`

No usar `premium` por ahora.

## Colores

- Blanco = estandar.
- Rojo = fragil.
- Verde = contra entrega.

## Etiquetas

- Se contempla uso de etiquetas Zebra para identificacion logistica.
- El formato final de etiqueta queda pendiente por definir.

## Reglas de embalaje

- Las cajas son obligatorias.
- Si el usuario no embala, se puede usar bolsa o embalaje oscuro y luego etiquetar.
- Debe haber escaneo de etiqueta al enviar.
- El sistema debe recibir notificacion cuando se envia.

## Datos de envio

- `destino`
- `empresa_de_encomienda`
- `contra_entrega`
- `fragilidad`
- `valor_declarado`
- `tracking`
- `estado`

## Estados sugeridos

- `ready_for_delivery`
- `delivery_scheduled`
- `sent`
- `delivered`

## Relacionado

- [[order-status-flow]]
- [[ClickUp]]
- [[orders]]
- [[event-bus]]
- [[Operations - Home]]

# listing-rules

Reglas de listados para ordenes en AXIS OS.

## Tipos de listado

### No personalizado

Usar cuando la orden solo requiere cantidades por talla.

Campos:

- `size`
- `qty`

Ejemplo:

```json
{
  "listing_type": "bulk_sizes",
  "items": [
    { "size": "S", "qty": 10 },
    { "size": "M", "qty": 15 }
  ]
}
```

### Personalizado

Usar cuando cada pieza puede tener nombre, numero u otros campos.

Campos:

- `nickname`
- `number`
- `size`
- `custom_fields`

Ejemplo:

```json
{
  "listing_type": "personalized",
  "items": [
    {
      "nickname": "MARTIN",
      "number": "10",
      "size": "M",
      "custom_fields": {
        "blood_type": "O+",
        "department": "Ventas"
      }
    }
  ]
}
```

## Reglas

- `size` siempre es obligatorio.
- `nickname` puede estar vacio.
- `number` puede estar vacio.
- `custom_fields` es opcional.

## Campos opcionales sugeridos

- `custom_1`
- `custom_2`
- `blood_type`
- `department`
- `role`
- `cargo`
- `allergy`

## Variantes de campos por caso

Cada diseno puede definir sus propios `custom_fields`.

Ejemplos:

- Equipo deportivo: `nickname`, `number`.
- Empresa: `department`, `role`, `cargo`.
- Evento medico: `blood_type`, `allergy`.

## Validaciones

- Una fila con datos no puede quedar sin `size`.
- Un listado no puede liberar produccion si esta vacio.
- Si el tipo de diseno es sin personalizacion, el listado debe ser `bulk_sizes`.
- Si el tipo de diseno es personalizado, el listado debe ser `personalized`.

## Relacionado

- [[production-readiness]]
- [[orders]]
- [[flujo-comercial]]
- [[ClickUp]]

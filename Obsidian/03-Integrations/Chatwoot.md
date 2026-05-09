# Chatwoot

Chatwoot es el canal de atencion al cliente dentro de AXIS OS.

## Reglas

- No auto responder al cliente.
- Usar sugerencias de respuesta.
- Un humano aprueba y envia.
- Chatwoot no debe escribir directo a plataformas externas.

## Flujo de sugerencias

```text
Chatwoot recibe mensaje
  -> n8n crea evento
  -> Paperclip/AI analiza
  -> genera sugerencia
  -> n8n manda sugerencia como nota interna
  -> humano aprueba y envia
```

## Boton/workflow: convertir en lead

Accion sugerida:

```text
Chatwoot -> n8n -> SOT -> Odoo lead + cotizacion vacia -> ClickUp card -> event_bus
```

## Convertir en lead

Debe capturar:

- Cliente o contacto.
- Canal.
- Conversacion.
- Necesidad inicial.
- Datos disponibles.

## Pendiente por definir

- Campos exactos de conversacion.
- Plantilla de nota interna para sugerencias.
- Forma final del boton o workflow.

## Relacionado

- [[Paperclip]]
- [[n8n]]
- [[SOT]]
- [[customers]]
- [[orders]]
- [[flujo-comercial]]

# README

AXIS OS es el sistema operativo interno para una fabrica de uniformes y sublimacion. Esta wiki documenta la arquitectura, decisiones, workflows, operaciones, integraciones, finanzas y base de datos.

## Como navegar

Empieza por [[AXIS OS - Home]] y luego sigue los hubs segun el tema.

## Carpetas

- `00-Core`: arquitectura, SOT, decisiones y conceptos base.
- `01-Workflows`: flujos comerciales, estados y readiness.
- `02-Operations`: reglas operativas de listados, disenos, entregas y pagos.
- `03-Integrations`: Odoo, Alegra, Chatwoot, ClickUp, Discord, n8n y Paperclip.
- `04-Finance`: pagos, facturas, abonos, cotizaciones y notas credito.
- `05-Database`: esquema, entidades y mapas de integracion.
- `06-Implementation`: especificacion construible del MVP.

## Documentos para leer primero

- [[AXIS-OS-Architecture]]
- [[SOT]]
- [[event-bus]]
- [[flujo-comercial]]
- [[production-readiness]]
- [[Database-Schema-Index]]
- [[decisions]]
- [[pending-decisions]]
- [[glossary]]

## Documentos de implementacion

- [[MVP-Build-Plan]]
- [[MVP-Scope]]
- [[System-Flow-Mermaid]]
- [[n8n-Endpoints]]
- [[Discord-Commands-Spec]]
- [[Create-Quotation-SOT-Plan]]
- [[Local-Database-Setup]]
- [[SOT-Schema-Draft]]
- [[Integration-Priority]]
- [[Test-Cases]]
- [[Open-Questions]]

## Regla de oro

Ninguna plataforma externa debe ser la fuente de verdad. El SOT manda y [[n8n]] valida las sincronizaciones.

## Relacionado

- [[AXIS OS - Home]]
- [[Integrations - Home]]
- [[Operations - Home]]
- [[Finance - Home]]
- [[Database - Home]]
- [[Workflows - Home]]
- [[MVP-Build-Plan]]

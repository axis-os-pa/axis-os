# AXIS-OS-Architecture

AXIS OS es una arquitectura SOT-first para operar ventas, diseno, produccion, finanzas, entregas e integraciones de una fabrica de uniformes y sublimacion.

## Principio central

Ninguna plataforma externa debe ser la fuente de verdad. Toda plataforma externa puede ejecutar, mostrar, fiscalizar o coordinar, pero la verdad operacional vive en [[SOT]].

## Componentes principales

| Componente | Rol |
|---|---|
| Supabase/Postgres | [[SOT]] y base relacional principal |
| [[n8n]] | Orquestador, validador y sincronizador |
| [[Odoo]] | ERP operacional |
| [[Alegra]] | Capa fiscal/electronica |
| [[ClickUp]] | Ejecucion operativa de diseno, produccion y logistica |
| [[Chatwoot]] | Atencion al cliente |
| [[Discord]] | Oficina virtual y comandos rapidos |
| Obsidian | Memoria tecnica y documentacion |
| Claude/Cowork/Codex | Capa inteligente de asistencia, analisis y supervision |

## Flujo conceptual

```text
Canales humanos y sistemas externos
  -> n8n
  -> Supabase/Postgres SOT
  -> event_bus
  -> Odoo / Alegra / ClickUp / Chatwoot / Discord
```

## Reglas arquitectonicas

- [[SOT]] manda sobre datos operativos.
- [[n8n]] valida antes de sincronizar.
- [[event-bus]] registra hechos y dispara workflows.
- [[Odoo]] gestiona operacion ERP, pero no reemplaza el SOT.
- [[Alegra]] emite o registra capa fiscal/electronica, pero no decide el flujo operativo.
- [[ClickUp]] ejecuta tareas, pero no define la verdad del pedido.
- [[Chatwoot]] atiende conversaciones, pero no debe auto responder sin aprobacion humana.
- [[Discord]] puede enviar comandos, pero no modifica plataformas externas directamente.
- Paperclip/AI supervisa y sugiere, pero no actua como manager.

## Pendiente por definir

- Hosting final del MVP.
- Estrategia de backups.
- Modelo de permisos y roles.
- Limites de automatizacion permitida por area.

## Relacionado

- [[AXIS OS - Home]]
- [[SOT]]
- [[event-bus]]
- [[n8n]]
- [[Odoo]]
- [[Alegra]]
- [[ClickUp]]
- [[Chatwoot]]
- [[Discord]]
- [[Paperclip]]

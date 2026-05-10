# Integration-Priority

Orden recomendado de integraciones para construir AXIS OS.

## Prioridad

1. [[SOT]] Supabase/Postgres
2. [[n8n]]
3. [[Discord]] Bot
4. [[Odoo]]
5. [[ClickUp]]
6. [[Chatwoot]]
7. [[Alegra]]
8. [[Paperclip]]/AI

## 1. SOT Supabase/Postgres

Debe construirse primero porque define la verdad del sistema. Sin SOT, las integraciones pueden crear datos divergentes.

## 2. n8n

n8n debe existir temprano porque valida y orquesta. Permite que comandos, webhooks y sincronizaciones no escriban directo sin control.

## 3. Discord Bot

Discord Bot da una interfaz operativa rapida para registrar abonos, cambios de estado y consultas. Es util para operar antes de tener dashboards completos.

## 4. Odoo

Odoo aporta ERP operacional: leads, cotizaciones, facturas internas, clientes, saldos y notas credito.

## 5. ClickUp

ClickUp coordina tareas de diseno, produccion, logistica y entregas. Se integra despues de definir estados y readiness.

## 6. Chatwoot

Chatwoot entra cuando el flujo de lead y conversion esta estable. No debe auto responder, solo apoyar atencion humana.

## 7. Alegra

Alegra entra cuando facturacion y pagos ya estan claros. Al ser fiscal layer, conviene evitar sincronizar datos fiscales incompletos.

## 8. Paperclip/AI

Paperclip/AI entra al final como supervisores y sugerencias. No debe ser manager ni tomar acciones autonomas.

## Pendiente por definir

- Si Alegra debe subir antes por requerimiento fiscal.
- Si Chatwoot debe priorizarse antes por volumen de atencion.
- Alcance exacto del primer bot de Discord.

## Relacionado

- [[MVP-Build-Plan]]
- [[MVP-Scope]]
- [[AXIS-OS-Architecture]]
- [[n8n-Endpoints]]
- [[Discord-Commands-Spec]]

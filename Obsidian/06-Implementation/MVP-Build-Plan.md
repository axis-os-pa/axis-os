# MVP-Build-Plan

Plan de construccion del MVP de AXIS OS.

## Objetivo

Construir primero el nucleo operativo SOT-first para que el sistema pueda crear clientes, leads, cotizaciones, pagos, ordenes, tareas operativas, facturas y entregas con trazabilidad.

## Stack MVP

- Supabase/Postgres
- [[n8n]]
- [[Odoo]]
- [[Alegra]]
- [[ClickUp]]
- [[Chatwoot]]
- [[Discord]] Bot

## Secuencia operativa actual

1. Terminar especificacion tecnica.
2. Generar schema SQL.
3. Crear repo del proyecto.
4. Levantar Docker local.
5. Crear base Postgres/Supabase.
6. Crear primer workflow [[n8n]].
7. Crear primer comando [[Discord]].

## Hitos completados

- Wizard `/crear_cotizacion` probado correctamente en Discord.
- Lookup de contacto funcionando con [[n8n]].
- Create quotation mock funcionando con respuesta temporal.
- Payload final de cotizacion documentado en [[Create-Quotation-SOT-Plan]].

## Que se construye primero

- Base de datos del [[SOT]].
- [[event-bus]].
- Endpoints y workflows minimos de [[n8n]].
- Comandos de [[Discord]] para registrar eventos operativos.
- Wizard `/crear_cotizacion` como primer flujo interactivo de cotizacion, antes de integrar escritura directa con [[Odoo]] o [[Alegra]].
- Flujo comercial minimo: lead, cotizacion, abono, listado, diseno aprobado, produccion y entrega.

## Que se deja para despues

- Automatizacion total de diseno.
- Auto respuestas a clientes.
- App movil.
- Website completo.
- Builder 3D.
- Dashboards avanzados.
- Inteligencia artificial autonoma.
- Optimizaciones complejas de inventario.

## Orden recomendado de implementacion

1. Definir y migrar tablas base del [[SOT]].
2. Implementar [[event-bus]] e [[idempotency-keys]].
3. Crear workflows base en [[n8n]].
4. Implementar [[Discord-Commands-Spec]].
5. Integrar cotizaciones y facturas con [[Odoo]].
6. Sincronizar capa fiscal con [[Alegra]].
7. Crear tareas operativas en [[ClickUp]].
8. Activar convert-to-lead desde [[Chatwoot]].
9. Construir dashboards y monitoreo.

## Fases

### Fase 1: Base de datos SOT

- Crear tablas principales.
- Definir relaciones.
- Crear restricciones minimas.
- Preparar external IDs.

### Fase 2: event_bus

- Registrar eventos.
- Definir estados de procesamiento.
- Preparar reintentos.
- Integrar con [[n8n]].

### Fase 3: Discord commands

- Implementar slash commands operativos.
- Validar permisos.
- Convertir comandos en eventos.
- Escribir cambios en [[SOT]] via [[n8n]].
- Registrar comandos como guild commands.
- Permitir pruebas en `#axis-bot-test`.
- Limitar `/crear_cotizacion` a `#cotizaciones` en produccion.
- Usar mensajes ephemeral para wizard y datos sensibles.
- Enviar logs resumidos a `#logs-axis` si esta configurado.

### Fase 4: Odoo quotations/invoices

- Crear leads.
- Crear cotizaciones.
- Crear facturas internas.
- Registrar saldos y notas credito.

### Fase 5: Alegra fiscal sync

- Sincronizar contactos.
- Sincronizar facturas fiscales si aplica.
- Sincronizar pagos.
- Guardar IDs como strings.

### Fase 6: ClickUp operational cards

- Crear cards por orden.
- Sincronizar estados operativos.
- Evitar que ClickUp sea SOT.

### Fase 7: Chatwoot convert-to-lead

- Convertir conversacion en lead.
- Crear evento.
- Generar lead en SOT.
- Crear entidades relacionadas.

### Fase 8: dashboards y monitoreo

- Crear vistas de ordenes.
- Monitorear errores de sync.
- Revisar eventos pendientes.
- Mostrar estados financieros y operativos.

## Pendiente por definir

- Hosting final MVP.
- Herramienta final para dashboards.
- Permisos por rol.
- Estrategia final de backups.
- IDs reales de canales Discord.
- Almacenamiento futuro de sesiones del wizard en Redis o Postgres.

## Relacionado

- [[MVP-Scope]]
- [[SOT-Schema-Draft]]
- [[n8n-Endpoints]]
- [[Discord-Commands-Spec]]
- [[Create-Quotation-SOT-Plan]]
- [[Integration-Priority]]
- [[Test-Cases]]
- [[Open-Questions]]

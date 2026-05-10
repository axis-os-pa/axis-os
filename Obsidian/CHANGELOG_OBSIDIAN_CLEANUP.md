# CHANGELOG OBSIDIAN CLEANUP

## Plan inicial

Fecha: 2026-05-09

### Alcance detectado

- Vault: `C:\AXIS-OS`
- Archivos Markdown detectados antes de modificar: 1
- Nota existente:
  - `00-Core/Integrations/Alegra/AXIS_OS_Alegra_Integration.md`

### Cambios planeados

- Crear estructura de carpetas:
  - `00-Core`
  - `01-Workflows`
  - `02-Operations`
  - `03-Integrations`
  - `04-Finance`
  - `05-Database`
- Crear hubs:
  - `00-Core/AXIS OS - Home.md`
  - `03-Integrations/Integrations - Home.md`
  - `04-Finance/Finance - Home.md`
  - `02-Operations/Operations - Home.md`
  - `05-Database/Database - Home.md`
  - `01-Workflows/Workflows - Home.md`
- Mover la nota de integración Alegra/Odoo a carpeta de integraciones.
- Normalizar el nombre técnico de la nota principal de integración a `alegra-integration.md`.
- Corregir enlaces internos Obsidian que usen extensión `.md` dentro de `[[ ]]`.
- Normalizar Markdown escapado en la nota existente, sin cambiar su contenido conceptual:
  - `\#` a encabezados Markdown reales.
  - `\-` a listas reales.
  - `\_` a guiones bajos normales en identificadores.
  - `&#x20;` a espacios normales.
- Agregar sección `## Relacionado` en notas importantes.
- Detectar duplicados o notas casi duplicadas, especialmente:
  - `flujo-comercial` / `flujo-comercial.md`
  - `payment-methods` / `payment-methods.md`
  - `order-status` / `order-status.md`
  - `decisions` / `decisiones`
  - `pagos` / `payments`
  - `facturas` / `invoices`

### Restricciones

- No borrar contenido automáticamente.
- No eliminar notas con contenido.
- No usar extensión `.md` dentro de enlaces `[[ ]]`.
- Mantener nombres técnicos en inglés para entidades del sistema.
- Mantener nombres operativos en español para procesos de negocio.

## Resultado final

### Archivos modificados

- `CHANGELOG_OBSIDIAN_CLEANUP.md`
- `03-Integrations/Alegra/alegra-integration.md`

### Archivos movidos

- `00-Core/Integrations/Alegra/AXIS_OS_Alegra_Integration.md`
  - Movido a: `03-Integrations/Alegra/alegra-integration.md`

### Archivos creados

- `00-Core/AXIS OS - Home.md`
- `00-Core/SOT.md`
- `01-Workflows/Workflows - Home.md`
- `01-Workflows/order-created-workflow.md`
- `02-Operations/Operations - Home.md`
- `03-Integrations/Integrations - Home.md`
- `03-Integrations/alegra.md`
- `03-Integrations/chatwoot.md`
- `03-Integrations/clickup.md`
- `03-Integrations/n8n.md`
- `03-Integrations/odoo.md`
- `04-Finance/Finance - Home.md`
- `04-Finance/abonos.md`
- `04-Finance/cotizaciones.md`
- `04-Finance/facturas.md`
- `04-Finance/invoices.md`
- `04-Finance/notas-credito.md`
- `04-Finance/payments.md`
- `04-Finance/terminos-de-pago.md`
- `05-Database/Database - Home.md`
- `05-Database/customers.md`
- `05-Database/event-bus.md`
- `05-Database/orders.md`

### Carpetas creadas

- `00-Core`
- `01-Workflows`
- `02-Operations`
- `03-Integrations`
- `03-Integrations/Alegra`
- `04-Finance`
- `05-Database`

### Carpetas vacías retiradas

- `00-Core/Integrations/Alegra`
- `00-Core/Integrations`

### Duplicados detectados

- No se detectaron duplicados exactos por nombre base.
- No existían notas para:
  - `flujo-comercial` / `flujo-comercial.md`
  - `payment-methods` / `payment-methods.md`
  - `order-status` / `order-status.md`
  - `decisions` / `decisiones`
- `pagos` / `payments`:
  - Solo existe `payments.md`.
- `facturas` / `invoices`:
  - Se conservaron ambas notas porque tienen intención distinta según la convención:
    - `facturas`: proceso operativo.
    - `invoices`: entidad técnica del sistema.

### Duplicados fusionados

- Ninguno. No había duplicados con contenido que requirieran fusión.

### Enlaces corregidos

- Enlaces internos con extensión `.md` encontrados: 0.
- Enlaces internos con extensión `.md` restantes: 0.
- Enlaces internos rotos después de la limpieza: 0.

### Normalización aplicada

- `03-Integrations/Alegra/alegra-integration.md`
  - Convertidos encabezados escapados `\#` a encabezados Markdown reales.
  - Convertidas listas escapadas `\-` a listas Markdown reales.
  - Convertidos identificadores escapados `\_` a guiones bajos normales.
  - Convertido `&#x20;` a espacios normales.
  - Agregada sección `## Relacionado`.

### Validación final

- Total de archivos Markdown después de la limpieza: 25.
- Todos los hubs solicitados fueron creados.
- Todas las notas principales creadas o modificadas incluyen `## Relacionado`.
- No se borró contenido de notas con información.

## Documentacion tecnica ampliada

Fecha: 2026-05-09

### Archivos creados

- `README.md`
- `00-Core/AXIS-OS-Architecture.md`
- `00-Core/decisions.md`
- `00-Core/entity-versioning.md`
- `00-Core/glossary.md`
- `00-Core/idempotency-keys.md`
- `00-Core/pending-decisions.md`
- `01-Workflows/flujo-comercial.md`
- `01-Workflows/order-status-flow.md`
- `01-Workflows/production-readiness.md`
- `02-Operations/delivery-types.md`
- `02-Operations/design-codes.md`
- `02-Operations/listing-rules.md`
- `02-Operations/payment-methods.md`
- `03-Integrations/Discord.md`
- `03-Integrations/Paperclip.md`
- `05-Database/Database-Schema-Index.md`
- `05-Database/integrations-map.md`

### Archivos completados o actualizados

- `00-Core/AXIS OS - Home.md`
- `00-Core/SOT.md`
- `00-Core/event-bus.md`
- `01-Workflows/Workflows - Home.md`
- `02-Operations/Operations - Home.md`
- `03-Integrations/Integrations - Home.md`
- `03-Integrations/Alegra.md`
- `03-Integrations/Chatwoot.md`
- `03-Integrations/ClickUp.md`
- `03-Integrations/n8n.md`
- `03-Integrations/Odoo.md`
- `04-Finance/Finance - Home.md`
- `05-Database/Database - Home.md`

### Archivos movidos o renombrados

- `05-Database/event-bus.md`
  - Movido a: `00-Core/event-bus.md`
- `03-Integrations/alegra.md`
  - Renombrado a: `03-Integrations/Alegra.md`
- `03-Integrations/chatwoot.md`
  - Renombrado a: `03-Integrations/Chatwoot.md`
- `03-Integrations/clickup.md`
  - Renombrado a: `03-Integrations/ClickUp.md`
- `03-Integrations/odoo.md`
  - Renombrado a: `03-Integrations/Odoo.md`

### Decisiones documentadas

- Supabase/Postgres como SOT.
- n8n como orquestador.
- Odoo como ERP operacional.
- Alegra como fiscal layer.
- Chatwoot como canal de atencion sin auto respuesta.
- ClickUp como ejecucion operativa.
- Discord como oficina rapida.
- Paperclip como supervisores IA, no managers.
- No produccion sin cotizacion aprobada, listado, diseno aprobado y pago minimo.

### Pendientes documentados

- Formato final de IDs de ordenes.
- Formato final de `design_code`.
- Estados exactos de ClickUp.
- Price tiers A/B/C/D/S/SS en Odoo.
- Alcance final de facturacion en Alegra.
- Estrategia de webhooks desde Alegra.
- Hosting final MVP.
- Backup del vault Obsidian.
- Git privado para documentacion.

### Validacion final del segundo lote

- Total de archivos Markdown después de la ampliacion: 43.
- Enlaces internos con `.md`: 0.
- Enlaces internos rotos: 0.
- Notas principales sin `## Relacionado`: 0.

## Especificacion tecnica construible

Fecha: 2026-05-09

### Carpeta creada

- `06-Implementation`

### Archivos creados

- `06-Implementation/MVP-Build-Plan.md`
- `06-Implementation/MVP-Scope.md`
- `06-Implementation/System-Flow-Mermaid.md`
- `06-Implementation/n8n-Endpoints.md`
- `06-Implementation/Discord-Commands-Spec.md`
- `06-Implementation/SOT-Schema-Draft.md`
- `06-Implementation/Integration-Priority.md`
- `06-Implementation/Test-Cases.md`
- `06-Implementation/Open-Questions.md`

### Archivos actualizados

- `README.md`
- `00-Core/AXIS OS - Home.md`
- `CHANGELOG_OBSIDIAN_CLEANUP.md`

### Contenido agregado

- Plan de construccion MVP por fases.
- Alcance MVP y no MVP.
- Diagramas Mermaid de flujo general, cotizacion/factura, produccion, pagos y entrega.
- Especificacion de endpoints internos de n8n.
- Especificacion de comandos Discord.
- Borrador conceptual SQL del SOT.
- Prioridad de integraciones.
- Casos de prueba MVP.
- Preguntas abiertas de implementacion.

### Validacion final del lote de implementacion

- Total de archivos Markdown despues de la especificacion construible: 52.
- Enlaces internos con `.md`: 0.
- Enlaces internos rotos: 0.
- Notas principales sin `## Relacionado`: 0.
- Nombres base duplicados: 0.

## Actualizacion Discord /crear_cotizacion

Fecha: 2026-05-09

### Archivos actualizados

- `03-Integrations/Discord.md`
- `06-Implementation/Discord-Commands-Spec.md`
- `06-Implementation/n8n-Endpoints.md`
- `06-Implementation/MVP-Build-Plan.md`
- `06-Implementation/Test-Cases.md`
- `06-Implementation/Open-Questions.md`
- `04-Finance/notas-credito.md`
- `05-Database/customers.md`
- `CHANGELOG_OBSIDIAN_CLEANUP.md`

### Contenido agregado

- Estructura de canales Discord para MVP:
  - `#axis-bot-test`
  - `#cotizaciones`
  - `#facturacion-abonos`
  - `#atencion-cliente`
  - `#logs-axis`
- Reglas MVP para guild commands, pruebas en `#axis-bot-test`, respuestas ephemeral y logs resumidos.
- Especificacion del wizard interactivo `/crear_cotizacion`.
- Componentes Discord requeridos: buttons, select menus y modals.
- Payload final hacia [[n8n]].
- Endpoints propuestos para lookup de contacto y creacion de cotizacion desde Discord.
- Casos de prueba para contacto existente, contacto inexistente y edicion de items.

### Pendientes agregados

- IDs reales de canales Discord.
- Alias o reemplazo entre `/crear_contacto` y `/crear_cliente`.
- Fuente final del catalogo de productos y servicios.
- Tabla final de items de cotizacion.
- Reglas de descuentos.
- Persistencia futura de sesiones del wizard en Redis o Postgres.
- Correccion de enlaces internos antiguos a [[Alegra]] y [[Chatwoot]].

## Documento agregado: protocolo de facturacion electronica

Fecha: 2026-05-09

### Archivo creado

- `04-Finance/protocolo-facturacion-electronica-panama.md`

### Archivos actualizados

- `04-Finance/Finance - Home.md`
- `03-Integrations/Alegra.md`
- `CHANGELOG_OBSIDIAN_CLEANUP.md`

### Contenido agregado

- Protocolo de facturacion electronica para Panama.
- Manejo fiscal del deposito inicial de diseno de $10.00.
- Manejo de anticipo del 50% para produccion.
- Flujo de cancelacion y entrega final.
- Excepciones con notas de credito.
- Tips de redondeo ITBMS, metodos de pago y configuracion de item de servicio de diseno en Alegra/DGI.

## Consolidacion de vault C y D

Fecha: 2026-05-09

### Vault canonico

- `D:\Axis OS\axis-os\AXIS-OS`

### Estrategia aplicada

- Se comparo `C:\AXIS-OS` contra `D:\Axis OS\axis-os\AXIS-OS`.
- Se confirmo que todos los archivos Markdown del vault de C ya existian en D con el mismo contenido.
- Se mantuvo como estructura canonica:
  - `00-Core`
  - `01-Workflows`
  - `02-Operations`
  - `03-Integrations`
  - `04-Finance`
  - `05-Database`
  - `06-Implementation`
- Se consolidaron datos unicos pequenos desde notas antiguas sueltas en la raiz.
- Se retiraron notas raiz duplicadas para evitar solape de informacion en Obsidian.

### Archivos actualizados

- `00-Core/event-bus.md`
- `00-Core/pending-decisions.md`
- `02-Operations/delivery-types.md`
- `02-Operations/design-codes.md`
- `02-Operations/listing-rules.md`
- `CHANGELOG_OBSIDIAN_CLEANUP.md`

### Datos consolidados

- Uso previsto de etiquetas Zebra para logistica.
- Campo opcional `allergy` en listados personalizados.
- Variantes de campos por tipo de listado: equipo deportivo, empresa y evento medico.
- Mapeo de eventos legacy hacia la convencion actual de `event_bus`.
- Recordatorio de que el deposito de diseno se acredita a factura final y no habilita multiples propuestas.

### Notas raiz duplicadas retiradas

- `AXIS OS - Home.md.md`
- `Flujo - Comercial.md`
- `Integrations - Home.md`
- `Order - Status.md`
- `Payment - Methods.md`
- `decisiones.md`
- `delivery-types.md`
- `design-codes.md`
- `events.md`
- `listing-rules.md`
- `order-status-flow.md`

## Implementacion inicial Discord bot MVP

Fecha: 2026-05-09

### Ubicacion

- `D:\Axis OS\axis-os\apps\discord-bot`

### Archivos creados o actualizados

- `apps/discord-bot/package.json`
- `apps/discord-bot/tsconfig.json`
- `apps/discord-bot/.env.example`
- `apps/discord-bot/README.md`
- `apps/discord-bot/src/index.ts`
- `apps/discord-bot/src/deploy-commands.ts`
- `apps/discord-bot/src/commands/crear_cotizacion.ts`
- `apps/discord-bot/src/services/n8n.ts`
- `apps/discord-bot/src/state/quotationSessions.ts`
- `apps/discord-bot/src/types/quotation.ts`

### Contenido implementado

- Slash command `/crear_cotizacion contacto:"..."`.
- Guild command para desarrollo.
- Wizard con mensajes ephemeral.
- Lookup de contacto via `N8N_QUOTATION_CONTACT_LOOKUP_WEBHOOK_URL`.
- Creacion de cotizacion via `N8N_CREATE_QUOTATION_WEBHOOK_URL`.
- Catalogo mock local.
- Sesiones temporales en memoria por 30 minutos.
- Agregar multiples items.
- Eliminar items.
- Resumen y confirmacion.
- Logs tecnicos resumidos a `DISCORD_LOGS_CHANNEL_ID` si esta configurado.

### Diferencia documentada

- Para MVP inicial, productos y servicios mock se muestran en un mismo selector desde `Agregar producto`.
- Persistencia futura de sesiones debe moverse a Redis o Postgres.

## Avance create-quotation SOT

Fecha: 2026-05-09

### Archivos creados

- `06-Implementation/Create-Quotation-SOT-Plan.md`

### Archivos actualizados

- `README.md`
- `00-Core/AXIS OS - Home.md`
- `05-Database/Database-Schema-Index.md`
- `06-Implementation/Discord-Commands-Spec.md`
- `06-Implementation/MVP-Build-Plan.md`
- `06-Implementation/n8n-Endpoints.md`
- `06-Implementation/SOT-Schema-Draft.md`
- `CHANGELOG_OBSIDIAN_CLEANUP.md`

### Hito documentado

- Wizard `/crear_cotizacion` probado correctamente.
- Lookup funcionando via [[n8n]].
- Create quotation mock funcionando.
- Payload real del wizard documentado.

### Preparacion SOT agregada

- Plan para buscar `customers` por telefono.
- Plan para crear `quotations`.
- Plan para crear `quotation_items`.
- Plan para registrar `event_bus` con `quotation.created`.
- Plan para registrar `integrations_map` cuando existan IDs externos.
- Respuesta esperada con `quotation_id` real y `quotation_number` real al bot.

## Hito MVP wizard /crear_cotizacion probado

Fecha: 2026-05-09

### Resultado probado

- Comando ejecutado: `/crear_cotizacion contacto:6123-4567`.
- n8n contact lookup responde `exists: true` con customer mock.
- El bot permite agregar producto.
- El bot permite seleccionar tier.
- El bot permite confirmar.
- El bot llama al webhook create quotation.
- Discord responde: `Cotizacion creada: Q-MOCK-0001`.

### Archivos actualizados

- `06-Implementation/Discord-Commands-Spec.md`
- `apps/discord-bot/README.md`
- `apps/discord-bot/.env.example`
- `apps/discord-bot/src/services/n8n.ts`
- `CHANGELOG_OBSIDIAN_CLEANUP.md`

### Ajuste tecnico

- El log temporal de respuesta de n8n contact lookup ahora queda controlado por `DEBUG_N8N_RESPONSES`.
- Valor por defecto documentado: `DEBUG_N8N_RESPONSES=false`.

## Primera migracion SQL real de cotizaciones

Fecha: 2026-05-09

### Archivo creado

- `sql/001_initial_quotations.sql`

### Archivos actualizados

- `05-Database/Database-Schema-Index.md`
- `06-Implementation/Create-Quotation-SOT-Plan.md`
- `06-Implementation/SOT-Schema-Draft.md`
- `CHANGELOG_OBSIDIAN_CLEANUP.md`

### Contenido agregado

- Extension `pgcrypto` para `gen_random_uuid()`.
- Tabla `customers`.
- Tabla `quotations`.
- Tabla `quotation_items`.
- Tabla `event_bus`.
- Tabla `integrations_map`.
- Indices utiles para lookup, eventos, items y mapeos externos.
- Comentarios SQL para documentar proposito de tablas y campos clave.

### Alcance

- Prepara la base minima para que [[n8n]] create-quotation deje de responder `Q-MOCK-0001`.
- No conecta todavia n8n.
- No sincroniza todavia con Odoo, Alegra, ClickUp ni Chatwoot.

## Entorno local Postgres para cotizaciones

Fecha: 2026-05-09

### Archivos creados

- `.env.example`
- `docker/docker-compose.yml`
- `scripts/apply-sql.ps1`
- `06-Implementation/Local-Database-Setup.md`

### Contenido agregado

- Servicio local `postgres:16`.
- Database local `axis_os`.
- Usuario dev `axis`.
- Password dev `axis_dev_password`.
- Puerto local `5432`.
- Volumen persistente `axis-postgres-data`.
- Script para aplicar `sql/001_initial_quotations.sql` con `psql`.
- Documentacion para aplicar la migracion con `psql`, Docker exec, Supabase SQL Editor, pgAdmin o DBeaver.

### Alcance

- Prepara entorno local/dev para validar tablas de cotizaciones.
- No conecta [[n8n]] todavia.
- No conecta [[Odoo]] ni [[Alegra]].

### Validacion ejecutada

- `docker compose -f docker/docker-compose.yml config` valido correctamente.
- Servicio `axis-postgres` levantado con `postgres:16`.
- Estado del contenedor: `healthy`.
- Migracion `sql/001_initial_quotations.sql` aplicada con Docker exec.
- Tablas verificadas:
  - `customers`
  - `event_bus`
  - `integrations_map`
  - `quotation_items`
  - `quotations`
- Customer de prueba insertado:
  - `Juan Perez`
  - `6123-4567`
  - `juan@email.com`
- Consulta de `quotations` ejecutada correctamente, con 0 filas iniciales.

## n8n create-quotation conectado al SOT local

Fecha: 2026-05-09

### Archivos creados

- `workflows/n8n/05_axis_create_quotation_sot.json`

### Archivos actualizados

- `docker/docker-compose.yml`
- `workflows/n8n/README.md`
- `06-Implementation/Create-Quotation-SOT-Plan.md`
- `06-Implementation/n8n-Endpoints.md`
- `06-Implementation/Local-Database-Setup.md`
- `CHANGELOG_OBSIDIAN_CLEANUP.md`

### Cambios realizados

- Postgres local se conecto a la red Docker externa `axis-os_default`.
- n8n puede resolver Postgres como `axis-postgres:5432`.
- Se preparo credencial local n8n `AXIS Local Postgres`.
- El workflow `AXIS - Discord - Create Quotation` dejo de responder solo mock.
- El workflow ahora:
  - Recibe payload final del bot Discord.
  - Busca customer por `phone`.
  - Crea `quotations`.
  - Genera `quotation_number` MVP con formato `Q-000001`.
  - Inserta `quotation_items`.
  - Registra `event_bus` con `quotation.created`.
  - Responde al bot con `quotation_id` y `quotation_number`.

### Validacion ejecutada

- Webhook probado:
  - `POST http://127.0.0.1:5678/webhook/discord/create-quotation`
- Respuesta exitosa recibida:
  - `quotation_number = Q-000001`
- Base validada:
  - `quotations` contiene `Q-000001`.
  - `quotation_items` contiene `Jersey sublimado`.
  - `event_bus` contiene `quotation.created` en estado `pending`.
- Error controlado probado:
  - `CUSTOMER_NOT_FOUND` para telefono inexistente.

### Alcance

- No se conecto [[Odoo]].
- No se conecto [[Alegra]].
- No se modifico el bot.

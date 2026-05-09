# AXIS OS + Alegra + Odoo Architecture



## Visión General



La integración ideal para AXIS OS utilizando Alegra como capa fiscal/electrónica sería:



```text

Discord / Chatwoot / Web / Claude

            ↓

          n8n

            ↓

   AXIS SOT (Supabase/Postgres)

            ↓

        Odoo ERP

            ↓

      Integración API

            ↓

          Alegra

```



---



# Filosofía de la Arquitectura



## Supabase/Postgres = Source of Truth (SOT)



Toda la información principal debe existir primero aquí:



- clientes

- órdenes

- cotizaciones

- pagos

- diseños

- tareas

- conversaciones

- entregas

- facturas

- estados



El SOT controla:



- versionado

- auditoría

- rollback

- trazabilidad

- sincronización

- idempotencia



---



# Rol de Cada Plataforma



| Plataforma | Función |

|---|---|

| Discord | Operación rápida y slash commands |

| Chatwoot | Atención al cliente |

| ClickUp | Producción y operaciones |

| Odoo | ERP operacional |

| Alegra | Facturación electrónica/fiscal |

| n8n | Orquestación |

| Supabase/Postgres | Source of Truth |



---



# Por Qué Alegra Tiene Sentido



Alegra encaja muy bien para Panamá/LATAM porque:



- entiende facturación electrónica LATAM

- maneja numeraciones fiscales

- soporta notas crédito

- tiene API REST moderna

- genera PDFs/XML fiscales

- tiene compliance regional



---



# Lo Más Importante de la API de Alegra



# 1. CONTACTOS



## Endpoint principal



```text

/contacts

```



Representan:



- clientes

- proveedores



Son obligatorios para:



- facturas

- cotizaciones

- pagos

- notas crédito



## Campos importantes



```json

{

  "id": "123",

  "name": "Cliente",

  "identification": "8-888-888",

  "email": "cliente@email.com",

  "phonePrimary": "6000-0000",

  "address": {

    "address": "Panamá"

  }

}

```



## Recomendación AXIS



Guardar:



```sql

alegra_contact_id

```



dentro de:



```sql

customers

```



---



# 2. PRODUCTOS Y SERVICIOS



## Endpoint



```text

/items

```



Controla:



- inventario

- servicios

- precios

- SKU

- impuestos



## Campos importantes



```json

{

  "id": "1",

  "name": "Jersey Elite",

  "reference": "JER-001",

  "price": 25,

  "tax": [],

  "inventory": {},

  "type": "product"

}

```



## Recomendación AXIS



NO sincronizar productos internos innecesarios.



SOLO:



- productos facturables

- servicios reales



Ejemplos:



| AXIS | Alegra |

|---|---|

| Jersey Elite | Producto |

| Diseño gráfico | Servicio |

| Envío | Servicio |



---



# 3. COTIZACIONES



## Endpoint



```text

/quotations

```



Encaja PERFECTO con tu flujo:



```text

cotización → aprobación → factura

```



## Campos importantes



- cliente

- items

- vendedor

- observaciones

- impuestos

- estado



## Flujo recomendado



```text

Chatwoot / Discord

        ↓

      SOT

        ↓

      Odoo

        ↓

     Alegra

```



---



# 4. FACTURAS DE VENTA



## Endpoint



```text

/invoices

```



Una factura necesita:



- cliente

- mínimo un item



## Estados



```text

draft

open

paid

void

```



## Campos MUY importantes



```json

{

  "numberTemplate": {},

  "items": [],

  "payments": [],

  "client": {},

  "seller": {},

  "priceList": {},

  "currency": {},

  "warehouse": {},

  "dueDate": ""

}

```



---



# IMPORTANTE: numberTemplate



Este campo controla:



- numeración fiscal

- series

- facturación electrónica

- secuencias DGI



CRÍTICO para Panamá.



---



# 5. PAGOS



## Endpoint



```text

/payments

```



Tipos soportados:



- cash

- transfer

- check

- credit-card

- debit-card

- deposit



## Integración con AXIS



Esto conecta perfecto con:



```text

/abono

```



y tus métodos:



```text

yappy

POS

transferencia

stripe

efectivo

```



## Recomendación



Guardar:



```sql

payment_method_internal

payment_method_alegra

```



Ejemplo:



| AXIS | Alegra |

|---|---|

| yappy | transfer |

| efectivo | cash |

| tarjeta | credit-card |



---



# 6. NOTAS CRÉDITO



## Endpoint



```text

/credit-notes

```



Esto encaja PERFECTO con tu flujo operacional.



Tu lógica:



```text

si modifican factura:

→ nota crédito

→ cancelar/ajustar

→ nueva factura

→ saldo cliente

```



Es fiscalmente correcta.



---



# 7. TÉRMINOS DE PAGO



## Endpoint



```text

/payment-terms

```



Sirve para:



- contado

- crédito

- vencimientos

- 15 días

- 30 días



---



# 8. NUMERACIÓN DE DOCUMENTOS



## Endpoint



```text

/number-templates

```



Controla:



- series

- secuencias

- comprobantes fiscales

- numeración electrónica



---



# Nuevo Formato de IDs



Alegra recientemente cambió:



```text

Nuevo formato de IDs

```



IMPORTANTE:



- NO asumir IDs numéricos pequeños

- tratar IDs como strings

- preparar mappings robustos



---



# Arquitectura Correcta



# ❌ NO HACER



```text

Chatwoot → Alegra directo

```



---



# ✅ HACER



```text

Chatwoot

↓

n8n

↓

SOT

↓

Odoo

↓

Alegra

```



---



# Beneficios



## Mantienes:



- auditoría

- trazabilidad

- rollback

- sincronización bidireccional

- control operacional

- validaciones

- versionado



---



# Campos que Deben Existir en el SOT



# customers



```sql

alegra_contact_id

```



# quotations



```sql

alegra_quote_id

```



# invoices



```sql

alegra_invoice_id

alegra_invoice_number

alegra_status

alegra_pdf_url

```



# payments



```sql

alegra_payment_id

```



# credit_notes



```sql

alegra_credit_note_id

```



---



# Recomendación MUY IMPORTANTE



## Alegra NO debe ser el ERP principal



Usa Odoo para:



- CRM

- workflow

- producción

- inventario interno

- multiorden

- multiabonos

- logística

- automatización

- sincronización con ClickUp



---



# Alegra debe ser SOLO:



## Fiscal Layer



- facturación electrónica

- XML/PDF fiscales

- cumplimiento DGI

- notas crédito

- numeración fiscal



---



# Integración Recomendada con n8n



# Eventos sugeridos



```text

quotation.created

quotation.approved

invoice.created

invoice.paid

invoice.cancelled

payment.received

credit_note.created

```



---



# Recomendación de Seguridad



## Implementar:



- idempotency keys

- retries seguros

- dead-letter queue

- event bus

- logs centralizados

- versionado de entidades



---



# Recomendación de Arquitectura para Panamá



## Stack ideal



```text

Frontend → Next.js

Backend → Node.js / NestJS

SOT → Supabase/Postgres

ERP → Odoo

Fiscal → Alegra

Ops → ClickUp

Customer Support → Chatwoot

Automation → n8n

Commands → Discord

AI Layer → Claude/Cowork/Gemma

```



---



# Recomendación Final



Tu arquitectura ideal queda así:



```text

ClickUp = operaciones

Chatwoot = comunicación

Discord = comandos rápidos

Odoo = ERP operacional

Supabase = Source of Truth

n8n = orquestador

Alegra = fiscal/electrónico

```



Y honestamente…



para Panamá y LATAM,

Alegra tiene MUCHÍSIMO más sentido fiscal que intentar hacer todo directo desde Odoo.

## Relacionado

- [[Integrations - Home]]
- [[Finance - Home]]
- [[Database - Home]]
- [[Workflows - Home]]
- [[SOT]]
- [[customers]]
- [[invoices]]
- [[payments]]
- [[event-bus]]

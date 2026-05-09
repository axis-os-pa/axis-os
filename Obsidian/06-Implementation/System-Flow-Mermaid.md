# System-Flow-Mermaid

Diagramas Mermaid de flujo para AXIS OS.

## A. Flujo general

```mermaid
flowchart TD
  Cliente --> Chatwoot
  Chatwoot --> n8n
  n8n --> SOT["Supabase/Postgres SOT"]
  SOT --> Odoo
  Odoo --> Alegra
  SOT --> ClickUp
  ClickUp --> Discord
```

## B. Flujo de cotizacion a factura

```mermaid
flowchart TD
  Lead["Lead creado"] --> QuoteDraft["Cotizacion creada"]
  QuoteDraft --> QuoteSent["Cotizacion enviada"]
  QuoteSent --> QuoteApproved["Cotizacion aprobada"]
  QuoteApproved --> SOT["Actualizar SOT"]
  SOT --> OdooQuote["Crear/actualizar cotizacion en Odoo"]
  OdooQuote --> OdooInvoice["Crear factura en Odoo"]
  OdooInvoice --> AlegraInvoice["Sincronizar factura fiscal en Alegra"]
  AlegraInvoice --> EventBus["Registrar invoice.created en event_bus"]
```

## C. Flujo de produccion

```mermaid
flowchart TD
  Order["Orden"] --> Readiness["Validar production-readiness"]
  Readiness --> QuoteOk["Cotizacion aprobada"]
  Readiness --> ListingOk["Listado completo"]
  Readiness --> DesignOk["Diseno aprobado"]
  Readiness --> PaymentOk["Pago minimo validado"]
  QuoteOk --> ProductionReady["production_ready"]
  ListingOk --> ProductionReady
  DesignOk --> ProductionReady
  PaymentOk --> ProductionReady
  ProductionReady --> ClickUpCard["Actualizar card ClickUp"]
  ClickUpCard --> Printed["printed"]
  Printed --> Sewing["sewing"]
  Sewing --> Quality["quality_check"]
  Quality --> ReadyDelivery["ready_for_delivery"]
```

## D. Flujo de pagos/abonos

```mermaid
flowchart TD
  PaymentCommand["/abono o pago externo"] --> n8n
  n8n --> Idempotency["Validar idempotency key"]
  Idempotency --> SOTPayment["Registrar payment en SOT"]
  SOTPayment --> EventBus["payment.received"]
  EventBus --> Odoo["Sincronizar pago a Odoo"]
  EventBus --> Alegra["Sincronizar pago a Alegra si aplica"]
  SOTPayment --> FinancialStatus["Actualizar estado financiero"]
```

## E. Flujo de entrega

```mermaid
flowchart TD
  ReadyDelivery["ready_for_delivery"] --> Schedule["delivery.scheduled"]
  Schedule --> Label["Crear/escaneear etiqueta"]
  Label --> Sent["delivery.sent"]
  Sent --> Notify["Notificar al sistema"]
  Notify --> Tracking["Guardar tracking"]
  Tracking --> Delivered["delivery.delivered"]
  Delivered --> CloseOrder["Actualizar orden y saldo"]
```

## Relacionado

- [[MVP-Build-Plan]]
- [[flujo-comercial]]
- [[order-status-flow]]
- [[production-readiness]]
- [[event-bus]]

# entity-versioning

Entity versioning registra cambios historicos de entidades criticas para proteger el SOT contra overwrites peligrosos.

## Por que AXIS OS lo necesita

AXIS OS sincroniza con [[Odoo]], [[ClickUp]], [[Chatwoot]], [[Alegra]] y otros sistemas. Si una plataforma externa cambia un registro, ese cambio no debe sobrescribir silenciosamente el estado en Supabase/Postgres.

## Riesgo de overwrite

Ejemplos:

- [[ClickUp]] cambia estado de produccion mientras el SOT dice que falta pago.
- [[Odoo]] cambia saldo o factura mientras existe una nota credito pendiente.
- [[Chatwoot]] recibe datos nuevos del cliente que contradicen el cliente actual.

## Regla

Los cambios externos deben ser validados por [[n8n]] antes de modificar el [[SOT]]. Si la version esperada no coincide, el cambio queda pendiente.

## Campos sugeridos

| Campo | Descripcion |
|---|---|
| `entity_type` | Tipo de entidad |
| `entity_id` | ID de entidad |
| `version` | Numero de version |
| `changed_by` | Usuario, sistema o agente que origina cambio |
| `source` | Plataforma origen |
| `diff` | Cambio aplicado en JSON |
| `created_at` | Fecha del cambio |

## Pendiente por definir

- Formato final del diff.
- Politica de resolucion de conflictos.
- Entidades que requieren versionado obligatorio.

## Relacionado

- [[SOT]]
- [[event-bus]]
- [[idempotency-keys]]
- [[integrations-map]]
- [[Database-Schema-Index]]

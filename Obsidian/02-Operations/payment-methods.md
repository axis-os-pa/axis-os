# payment-methods

Metodos de pago AXIS y su mapeo operacional.

## Metodos AXIS

- efectivo
- Yappy
- POS
- transferencia bancaria
- cheque
- Stripe

Stripe aparece como metodo operativo posible, pero la implementacion real de pagos esta pendiente y no debe asumirse activa.

## Mapping con Alegra

| AXIS | Alegra |
|---|---|
| Yappy | `transfer` |
| transferencia | `transfer` |
| efectivo | `cash` |
| POS | `credit-card` o `debit-card` |
| cheque | `check` |
| Stripe | `credit-card` |

## Slash command

```text
/abono <orderId> monto:<amount> metodo:<method> fecha_hora:<datetime>
```

## Reglas

- Registrar abono en [[SOT]].
- Sincronizar a [[Odoo]].
- Sincronizar a [[Alegra]] si aplica.
- Actualizar estado financiero.
- Usar [[idempotency-keys]] para evitar duplicar abonos.
- Registrar evento `payment.received` en [[event-bus]].

## Pendiente por definir

- Catalogo final de metodos internos.
- Reglas para pagos parciales multiples.
- Flujo exacto de conciliacion.

## Relacionado

- [[payments]]
- [[abonos]]
- [[Finance - Home]]
- [[Alegra]]
- [[Odoo]]
- [[Discord]]

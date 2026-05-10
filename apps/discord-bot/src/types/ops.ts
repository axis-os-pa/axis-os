import type { DiscordActorPayload } from "./quotation.js";

export const INVOICE_SELECTION_COMMANDS = [
  "abono",
  "deposito_diseno",
  "cancelacion",
  "aprobado",
  "orden_ok",
  "impreso",
  "pasar_costura",
  "completo",
  "enviado",
  "entregado",
  "estado_orden"
] as const;

export type InvoiceSelectionCommand = (typeof INVOICE_SELECTION_COMMANDS)[number];

export const ORDER_QUERY_COMMANDS = [
  "pendientes",
  "entregas_hoy",
  "entregas_manana",
  "atrasados",
  "urgentes"
] as const;

export type OrderQueryCommand = (typeof ORDER_QUERY_COMMANDS)[number];

export type PaymentMethod =
  | "tarjeta_debito"
  | "tarjeta_credito"
  | "efectivo"
  | "cheque"
  | "yappy"
  | "pagalo_facil"
  | "transferencia_bancaria"
  | "tarjeta"
  | "pos"
  | "stripe"
  | "contra_entrega";

export type InvoiceLookupPayload = {
  command: InvoiceSelectionCommand;
  customer: {
    phone: string;
  };
  discord: DiscordActorPayload;
  source: "discord";
};

export type InvoiceActionPayload = {
  command: InvoiceSelectionCommand;
  discord: DiscordActorPayload;
  invoice: {
    id: string;
  };
  payment?: {
    amount?: number;
    method?: PaymentMethod;
  };
  source: "discord";
};

export type OrderQueryPayload = {
  command: OrderQueryCommand;
  discord: DiscordActorPayload;
  source: "discord";
};

export type InvoiceLookupResponse =
  | {
      ok: true;
      customer?: {
        id?: string;
        customer_name?: string;
        contact_name?: string;
        phone?: string;
      };
      invoices: Array<{
        id: string;
        invoice_number?: string;
        status?: string;
        total?: number | string;
        balance?: number | string;
      }>;
      message?: string;
    }
  | {
      ok: false;
      message?: string;
      code?: string;
    };

export type InvoiceActionResponse =
  | {
      ok: true;
      message?: string;
      invoice?: {
        id?: string;
        invoice_number?: string;
        status?: string;
        total?: number | string;
        balance?: number | string;
      };
      order_updates?: Array<{
        order_id: string;
        order_number?: string;
        status?: string;
      }>;
      summary?: string;
    }
  | {
      ok: false;
      message?: string;
      code?: string;
    };

export type OrderQueryResponse =
  | {
      ok: true;
      message?: string;
      rows?: Array<Record<string, unknown>>;
      summary?: string;
    }
  | {
      ok: false;
      message?: string;
      code?: string;
    };

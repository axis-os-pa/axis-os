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
  "estado_orden",
  "enviar_factura"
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

export const QUOTATION_SELECTION_COMMANDS = [
  "crear_factura",
  "descartar_cotizacion",
  "recuperar_cotizacion",
  "enviar_cotizacion"
] as const;

export type QuotationSelectionCommand = (typeof QUOTATION_SELECTION_COMMANDS)[number];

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
  customer?: {
    phone?: string;
  };
  invoice?: {
    number?: string;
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
  send?: {
    channel?: "whatsapp" | "email" | "both";
  };
  source: "discord";
};

export type OrderQueryPayload = {
  command: OrderQueryCommand;
  discord: DiscordActorPayload;
  source: "discord";
};

export type QuotationLookupPayload = {
  command: QuotationSelectionCommand;
  customer?: {
    phone?: string;
  };
  quotation?: {
    number?: string;
  };
  discord: DiscordActorPayload;
  source: "discord";
};

export type QuotationActionPayload = {
  command: QuotationSelectionCommand;
  discord: DiscordActorPayload;
  quotation: {
    id: string;
  };
  invoice_plan?: {
    mode: "single" | "split_two";
    split_a_total?: number;
    split_b_total?: number;
  };
  send?: {
    channel?: "whatsapp" | "email" | "both";
  };
  reason?: string;
  source: "discord";
};

export type FiscalPendingPayload = {
  command: "operaciones_fiscales_pendientes" | "pendiente_fiscal";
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

export type QuotationLookupResponse =
  | {
      ok: true;
      customer?: {
        id?: string;
        customer_name?: string;
        contact_name?: string;
        phone?: string;
      };
      quotations: Array<{
        id: string;
        quotation_number?: string;
        status?: string;
        total_amount?: number | string;
        customer_name?: string;
        phone?: string;
      }>;
      message?: string;
    }
  | {
      ok: false;
      message?: string;
      code?: string;
    };

export type QuotationActionResponse =
  | {
      ok: true;
      message?: string;
      quotation?: {
        id?: string;
        quotation_number?: string;
        status?: string;
        total_amount?: number | string;
      };
      invoices?: Array<{
        id?: string;
        invoice_number?: string;
        status?: string;
        total?: number | string;
        balance?: number | string;
      }>;
      summary?: string;
    }
  | {
      ok: false;
      message?: string;
      code?: string;
    };

export type FiscalPendingResponse =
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

import type { DeliveryType, DesignType, ListingType, OrderType, PaymentMethod } from "./types";

export const AXIS_EVENT_TYPES = [
  "lead.created",
  "chatwoot.message.received",
  "customer.created",
  "quotation.created",
  "quotation.sent",
  "quotation.approved",
  "order.created",
  "payment.received",
  "invoice.created",
  "invoice.updated",
  "invoice.cancelled",
  "design.assigned",
  "design.approved",
  "order.production_ready",
  "order.in_production",
  "order.printed",
  "order.sewing",
  "order.quality_check",
  "order.ready_for_delivery",
  "order.cancelled",
  "order.on_hold",
  "credit_note.created",
  "delivery.scheduled",
  "delivery.sent",
  "delivery.delivered",
  "production.started",
  "shipment.created",
  "shipment.delivered",
  "invoice.paid"
] as const;

export const INTEGRATION_PROVIDERS = [
  "n8n",
  "supabase",
  "chatwoot",
  "clickup",
  "odoo",
  "alegra",
  "discord",
  "paperclip"
] as const;

export type AxisEventType = (typeof AXIS_EVENT_TYPES)[number];

export type IntegrationProvider = (typeof INTEGRATION_PROVIDERS)[number];

export type AxisEventSource = IntegrationProvider | "axis-web" | "manual" | "system";

export type AxisAggregateType =
  | "conversation"
  | "customer"
  | "lead"
  | "order"
  | "payment"
  | "quotation"
  | "invoice"
  | "credit_note"
  | "design"
  | "production"
  | "delivery"
  | "shipment"
  | "task";

export type AxisEventBasePayload = {
  occurredAt?: string;
  source?: AxisEventSource;
};

type OrderLifecyclePayload = AxisEventBasePayload & {
  orderId: string;
  previousStatus?: string;
  status?: string;
};

type QuotationPayload = AxisEventBasePayload & {
  customerId?: string;
  orderId?: string;
  quotationId: string;
};

type InvoicePayload = AxisEventBasePayload & {
  amount?: string;
  customerId?: string;
  externalInvoiceId?: string;
  invoiceId: string;
  orderId?: string;
  status?: string;
};

type DeliveryPayload = AxisEventBasePayload & {
  deliveredAt?: string;
  deliveryId?: string;
  deliveryType?: DeliveryType;
  orderId: string;
  sentAt?: string;
  tracking?: string;
};

export type AxisEventPayloadMap = {
  "lead.created": AxisEventBasePayload & {
    conversationId?: string;
    customerId?: string;
    leadId?: string;
    sourceChannel?: "chatwoot" | "discord" | "web" | "manual";
  };
  "chatwoot.message.received": AxisEventBasePayload & {
    conversationId?: string;
    customerId?: string;
    externalConversationId: string;
    externalMessageId: string;
    messageText?: string;
    senderType?: "customer" | "agent" | "system";
  };
  "customer.created": AxisEventBasePayload & {
    customerId: string;
  };
  "quotation.created": QuotationPayload;
  "quotation.sent": QuotationPayload & {
    sentAt?: string;
  };
  "quotation.approved": QuotationPayload & {
    approvedAt?: string;
  };
  "order.created": AxisEventBasePayload & {
    customerId: string;
    designType: DesignType;
    listingType: ListingType;
    orderId: string;
    orderType: OrderType;
  };
  "payment.received": AxisEventBasePayload & {
    amount: string;
    invoiceId?: string;
    isDesignDeposit: boolean;
    orderId: string;
    paymentId: string;
    paymentMethod: PaymentMethod;
  };
  "invoice.created": InvoicePayload;
  "invoice.updated": InvoicePayload;
  "invoice.cancelled": InvoicePayload & {
    cancelledAt?: string;
  };
  "design.assigned": AxisEventBasePayload & {
    assignedTo?: string;
    designId?: string;
    orderId: string;
  };
  "design.approved": AxisEventBasePayload & {
    approvedAt?: string;
    designCodeId?: string;
    designId?: string;
    orderId: string;
  };
  "order.production_ready": OrderLifecyclePayload;
  "order.in_production": OrderLifecyclePayload;
  "order.printed": OrderLifecyclePayload;
  "order.sewing": OrderLifecyclePayload;
  "order.quality_check": OrderLifecyclePayload;
  "order.ready_for_delivery": OrderLifecyclePayload;
  "order.cancelled": OrderLifecyclePayload & {
    reason?: string;
  };
  "order.on_hold": OrderLifecyclePayload & {
    reason?: string;
  };
  "credit_note.created": AxisEventBasePayload & {
    amount?: string;
    creditNoteId: string;
    invoiceId?: string;
    orderId?: string;
  };
  "delivery.scheduled": DeliveryPayload & {
    scheduledFor?: string;
  };
  "delivery.sent": DeliveryPayload;
  "delivery.delivered": DeliveryPayload;
  "production.started": AxisEventBasePayload & {
    orderId: string;
    startedAt?: string;
  };
  "shipment.created": AxisEventBasePayload & {
    deliveryType: DeliveryType;
    orderId: string;
    shipmentId?: string;
  };
  "shipment.delivered": AxisEventBasePayload & {
    deliveredAt?: string;
    orderId: string;
    shipmentId?: string;
  };
  "invoice.paid": AxisEventBasePayload & {
    amount?: string;
    externalInvoiceId?: string;
    invoiceId?: string;
    orderId?: string;
    paidAt?: string;
  };
};

export type AxisEventPayload<TEventType extends AxisEventType = AxisEventType> = AxisEventPayloadMap[TEventType];

export type AxisEventDraft<TEventType extends AxisEventType = AxisEventType> = {
  aggregateId?: string | null;
  aggregateType: AxisAggregateType;
  eventType: TEventType;
  orderId?: string | null;
  payload: AxisEventPayloadMap[TEventType];
};

export function createEvent<TEventType extends AxisEventType>(
  input: AxisEventDraft<TEventType>
): AxisEventDraft<TEventType> {
  return {
    aggregateId: input.aggregateId ?? null,
    aggregateType: input.aggregateType,
    eventType: input.eventType,
    orderId: input.orderId ?? null,
    payload: input.payload
  };
}

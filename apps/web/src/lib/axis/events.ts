import type { DeliveryType, DesignType, ListingType, OrderType, PaymentMethod } from "./types";

export const AXIS_EVENT_TYPES = [
  "chatwoot.message.received",
  "customer.created",
  "order.created",
  "payment.received",
  "design.approved",
  "production.started",
  "shipment.created",
  "shipment.delivered",
  "invoice.paid"
] as const;

export const INTEGRATION_PROVIDERS = ["n8n", "supabase", "chatwoot", "clickup", "odoo"] as const;

export type AxisEventType = (typeof AXIS_EVENT_TYPES)[number];

export type IntegrationProvider = (typeof INTEGRATION_PROVIDERS)[number];

export type AxisAggregateType =
  | "conversation"
  | "customer"
  | "order"
  | "payment"
  | "design"
  | "production"
  | "shipment"
  | "invoice";

export type AxisEventBasePayload = {
  occurredAt?: string;
  source?: IntegrationProvider;
};

export type AxisEventPayloadMap = {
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
  "order.created": AxisEventBasePayload & {
    customerId: string;
    designType: DesignType;
    listingType: ListingType;
    orderId: string;
    orderType: OrderType;
  };
  "payment.received": AxisEventBasePayload & {
    amount: string;
    isDesignDeposit: boolean;
    orderId: string;
    paymentId: string;
    paymentMethod: PaymentMethod;
  };
  "design.approved": AxisEventBasePayload & {
    approvedAt?: string;
    designCodeId?: string;
    orderId: string;
  };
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

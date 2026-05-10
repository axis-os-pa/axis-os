const DEFAULT_AXIS_ORDER_CREATED_WEBHOOK_URL = "http://127.0.0.1:5678/webhook/axis-order-created";
const DEFAULT_WEBHOOK_TIMEOUT_MS = 5_000;

export type AxisOrderCreatedWebhookPayload = {
  customerId: string;
  eventId: string;
  eventType: "order.created";
  occurredAt: string;
  orderId: string;
  paymentId: string | null;
  source: "axis-web";
};

type AxisOrderCreatedN8nEnvelope = {
  event_id: string;
  event_type: "order.created";
  occurred_at: string;
  payload: {
    customer_id: string;
    order_id: string;
    payment_id: string | null;
  };
  source: "axis-web";
};

export type N8nWebhookDeliveryResult =
  | {
      delivered: true;
      status: number;
    }
  | {
      delivered: false;
      error: string;
      status?: number;
    };

function getAxisOrderCreatedWebhookUrl() {
  return process.env.N8N_AXIS_ORDER_CREATED_WEBHOOK_URL?.trim() || DEFAULT_AXIS_ORDER_CREATED_WEBHOOK_URL;
}

function toDeliveryError(error: unknown) {
  if (error instanceof Error) {
    return error.name === "AbortError" ? "Timeout enviando webhook axis-order-created a n8n." : error.message;
  }

  return "Error desconocido enviando webhook axis-order-created a n8n.";
}

function toN8nEnvelope(payload: AxisOrderCreatedWebhookPayload): AxisOrderCreatedN8nEnvelope {
  return {
    event_id: payload.eventId,
    event_type: payload.eventType,
    occurred_at: payload.occurredAt,
    payload: {
      customer_id: payload.customerId,
      order_id: payload.orderId,
      payment_id: payload.paymentId
    },
    source: payload.source
  };
}

export async function triggerAxisOrderCreatedWebhook(
  payload: AxisOrderCreatedWebhookPayload,
  timeoutMs = DEFAULT_WEBHOOK_TIMEOUT_MS
): Promise<N8nWebhookDeliveryResult> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(getAxisOrderCreatedWebhookUrl(), {
      body: JSON.stringify(toN8nEnvelope(payload)),
      cache: "no-store",
      headers: {
        "Content-Type": "application/json"
      },
      method: "POST",
      signal: controller.signal
    });

    if (!response.ok) {
      const responseText = await response.text();

      return {
        delivered: false,
        error: responseText.trim() || `n8n respondio con status ${response.status}.`,
        status: response.status
      };
    }

    return {
      delivered: true,
      status: response.status
    };
  } catch (error) {
    return {
      delivered: false,
      error: toDeliveryError(error)
    };
  } finally {
    clearTimeout(timeout);
  }
}

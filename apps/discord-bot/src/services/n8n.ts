import type {
  CatalogResponse,
  ContactLookupPayload,
  ContactLookupResponse,
  CreateContactPayload,
  CreateContactResponse,
  CreateQuotationPayload,
  CreateQuotationResponse
} from "../types/quotation.js";
import type {
  FiscalPendingPayload,
  FiscalPendingResponse,
  InvoiceActionPayload,
  InvoiceActionResponse,
  InvoiceLookupPayload,
  InvoiceLookupResponse,
  QuotationActionPayload,
  QuotationActionResponse,
  QuotationLookupPayload,
  QuotationLookupResponse,
  OrderQueryPayload,
  OrderQueryResponse
} from "../types/ops.js";
import { PRICE_TIERS, type CatalogItem, type PriceTier } from "../types/quotation.js";

export class N8nRequestError extends Error {
  constructor(
    message: string,
    readonly status?: number
  ) {
    super(message);
    this.name = "N8nRequestError";
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function optionalString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value : undefined;
}

function unwrapN8nResponse(value: unknown): unknown {
  if (Array.isArray(value)) return unwrapN8nResponse(value[0] ?? {});
  if (isRecord(value) && "data" in value) return unwrapN8nResponse(value.data);
  return value;
}

function sanitizeForLog(value: unknown, depth = 0): unknown {
  if (depth > 5) return "[MaxDepth]";

  if (Array.isArray(value)) {
    return value.map((item) => sanitizeForLog(item, depth + 1));
  }

  if (!isRecord(value)) return value;

  return Object.fromEntries(
    Object.entries(value).map(([key, entry]) => {
      if (/authorization|password|secret|token|api[_-]?key/i.test(key)) {
        return [key, "[redacted]"];
      }

      return [key, sanitizeForLog(entry, depth + 1)];
    })
  );
}

function logN8nResponse(label: string, response: unknown) {
  if (process.env.DEBUG_N8N_RESPONSES !== "true") return;

  const sanitized = sanitizeForLog(response);
  const serialized = JSON.stringify(sanitized, null, 2);
  console.log(`[axis-discord-bot] ${label}: ${serialized.slice(0, 3000)}`);
}

function normalizeContactLookupResponse(response: unknown): ContactLookupResponse {
  logN8nResponse("n8n contact lookup response", response);

  const normalized = unwrapN8nResponse(response);

  if (!isRecord(normalized)) {
    return {
      exists: false,
      message: "Respuesta invalida desde n8n.",
      ok: false
    };
  }

  const customer = isRecord(normalized.customer) ? normalized.customer : undefined;
  const exists = normalized.exists === true || normalized.ok === true;

  if (exists && customer) {
    const customerName = optionalString(customer.customer_name) ?? optionalString(customer.name);

    return {
      customer: {
        contact_name: optionalString(customer.contact_name) ?? customerName,
        customer_name: customerName,
        email: optionalString(customer.email),
        id: optionalString(customer.id),
        name: optionalString(customer.name),
        phone: optionalString(customer.phone)
      },
      exists: true,
      ok: true
    };
  }

  return {
    code: optionalString(normalized.code),
    exists: false,
    message: optionalString(normalized.message),
    ok: false
  };
}

function isPriceTier(value: unknown): value is PriceTier {
  return typeof value === "string" && PRICE_TIERS.includes(value as PriceTier);
}

function normalizeCatalogResponse(response: unknown): CatalogResponse {
  logN8nResponse("n8n catalog response", response);

  const normalized = unwrapN8nResponse(response);

  if (!isRecord(normalized) || normalized.ok !== true || !Array.isArray(normalized.items)) {
    return {
      message: "Respuesta invalida de catalogo desde n8n.",
      ok: false
    };
  }

  const items: CatalogItem[] = normalized.items
    .filter(isRecord)
    .map((item) => {
      const allowedPriceTiers = Array.isArray(item.allowed_price_tiers)
        ? item.allowed_price_tiers.filter(isPriceTier)
        : undefined;
      const type: CatalogItem["type"] = item.type === "service" ? "service" : "product";

      return {
        allowedPriceTiers,
        id: optionalString(item.id) ?? "",
        name: optionalString(item.name) ?? "",
        type
      };
    })
    .filter((item) => item.id && item.name);

  return {
    items,
    ok: true
  };
}

async function postJson<TResponse>(url: string, payload: unknown, timeoutMs: number): Promise<TResponse> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      body: JSON.stringify(payload),
      cache: "no-store",
      headers: {
        "Content-Type": "application/json"
      },
      method: "POST",
      signal: controller.signal
    });

    const text = await response.text();
    const data = text ? (JSON.parse(text) as TResponse) : ({} as TResponse);

    if (!response.ok) {
      throw new N8nRequestError(text || `n8n respondio con status ${response.status}`, response.status);
    }

    return data;
  } catch (error) {
    if (error instanceof N8nRequestError) throw error;
    if (error instanceof Error && error.name === "AbortError") {
      throw new N8nRequestError("Timeout llamando a n8n.");
    }
    if (error instanceof Error) {
      throw new N8nRequestError(error.message);
    }
    throw new N8nRequestError("Error desconocido llamando a n8n.");
  } finally {
    clearTimeout(timeout);
  }
}

export function lookupQuotationContact(input: {
  payload: ContactLookupPayload;
  timeoutMs: number;
  url: string;
}) {
  return postJson<unknown>(input.url, input.payload, input.timeoutMs).then(normalizeContactLookupResponse);
}

export function createQuotation(input: {
  payload: CreateQuotationPayload;
  timeoutMs: number;
  url: string;
}) {
  return postJson<CreateQuotationResponse>(input.url, input.payload, input.timeoutMs);
}

export function getCatalog(input: { timeoutMs: number; url: string }) {
  return postJson<unknown>(input.url, { source: "discord", command: "catalog" }, input.timeoutMs).then(
    normalizeCatalogResponse
  );
}

export function createContact(input: {
  payload: CreateContactPayload;
  timeoutMs: number;
  url: string;
}) {
  return postJson<CreateContactResponse>(input.url, input.payload, input.timeoutMs);
}

export function lookupActiveInvoices(input: {
  payload: InvoiceLookupPayload;
  timeoutMs: number;
  url: string;
}) {
  return postJson<InvoiceLookupResponse>(input.url, input.payload, input.timeoutMs);
}

export function executeInvoiceAction(input: {
  payload: InvoiceActionPayload;
  timeoutMs: number;
  url: string;
}) {
  return postJson<InvoiceActionResponse>(input.url, input.payload, input.timeoutMs);
}

export function runOrderQuery(input: {
  payload: OrderQueryPayload;
  timeoutMs: number;
  url: string;
}) {
  return postJson<OrderQueryResponse>(input.url, input.payload, input.timeoutMs);
}

export function lookupQuotations(input: {
  payload: QuotationLookupPayload;
  timeoutMs: number;
  url: string;
}) {
  return postJson<QuotationLookupResponse>(input.url, input.payload, input.timeoutMs);
}

export function executeQuotationAction(input: {
  payload: QuotationActionPayload;
  timeoutMs: number;
  url: string;
}) {
  return postJson<QuotationActionResponse>(input.url, input.payload, input.timeoutMs);
}

export function getFiscalPendingOperations(input: {
  payload: FiscalPendingPayload;
  timeoutMs: number;
  url: string;
}) {
  return postJson<FiscalPendingResponse>(input.url, input.payload, input.timeoutMs);
}

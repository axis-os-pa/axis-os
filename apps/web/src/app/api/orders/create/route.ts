import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { createEvent } from "@/lib/axis";
import { triggerAxisOrderCreatedWebhook } from "@/lib/integrations/n8n";
import type {
  CreateOrderItemInput,
  CreateOrderPayload,
  DeliveryType,
  DesignType,
  ListingType,
  OrderType,
  PaymentMethod
} from "@/lib/axis";
import { db } from "@/lib/db/client";
import { customers, designCodes, eventBus, orderItems, orders, payments } from "@/lib/db/schema";

export const runtime = "nodejs";

const orderTypes = ["nuevo_diseño", "usar_codigo_existente", "variante_de_codigo"] as const satisfies readonly OrderType[];
const designTypes = ["sin_personalizacion", "personalizado"] as const satisfies readonly DesignType[];
const listingTypes = ["bulk_sizes", "personalized"] as const satisfies readonly ListingType[];
const paymentMethods = [
  "yappy",
  "transferencia_bancaria",
  "efectivo",
  "tarjeta",
  "pos",
  "cheque",
  "stripe",
  "contra_entrega"
] as const satisfies readonly PaymentMethod[];
const deliveryTypes = ["estandar", "fragil", "contra_entrega"] as const satisfies readonly DeliveryType[];

type ValidationResult =
  | { ok: true; value: NormalizedCreateOrderPayload }
  | { error: string; ok: false; status: number };

type NormalizedCreateOrderPayload = Omit<CreateOrderPayload, "items"> & {
  amountPaid?: number;
  items: CreateOrderItemInput[];
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isEnumValue<TValue extends string>(value: unknown, allowed: readonly TValue[]): value is TValue {
  return typeof value === "string" && allowed.includes(value as TValue);
}

function optionalString(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function requiredString(payload: Record<string, unknown>, key: string): string | undefined {
  return optionalString(payload[key]);
}

function normalizeItems(value: unknown, listingType: ListingType): CreateOrderItemInput[] | string {
  if (!Array.isArray(value)) return "items debe ser un arreglo.";

  const items: CreateOrderItemInput[] = [];

  for (const item of value.filter(isRecord)) {
    const size = optionalString(item.size);

    if (listingType === "bulk_sizes") {
      const hasData = Boolean(size ?? optionalString(item.qty));
      if (!hasData) continue;
      if (!size) return "Cada item con datos debe incluir size.";

      const qtyValue = typeof item.qty === "number" ? item.qty : Number.parseInt(String(item.qty ?? "1"), 10);
      items.push({
        listingType,
        qty: Number.isFinite(qtyValue) && qtyValue > 0 ? qtyValue : 1,
        size
      });
      continue;
    }

    const customFields = isRecord(item.customFields)
      ? Object.fromEntries(
          Object.entries(item.customFields)
            .filter(([, fieldValue]) => typeof fieldValue === "string" && fieldValue.trim().length > 0)
            .map(([fieldKey, fieldValue]) => [fieldKey, String(fieldValue).trim()])
        )
      : undefined;
    const hasData =
      Boolean(size ?? optionalString(item.nickname) ?? optionalString(item.number)) ||
      Object.keys(customFields ?? {}).length > 0;

    if (!hasData) continue;
    if (!size) return "Cada item con datos debe incluir size.";

    items.push({
      customFields,
      listingType,
      nickname: optionalString(item.nickname),
      number: optionalString(item.number),
      size
    });
  }

  return items.length > 0 ? items : "Debe incluir al menos un item con size.";
}

function validatePayload(body: unknown): ValidationResult {
  if (!isRecord(body)) {
    return { error: "Payload JSON invalido.", ok: false, status: 400 };
  }

  const customerName = requiredString(body, "customerName");
  const contactName = requiredString(body, "contactName");
  const phone = requiredString(body, "phone");

  if (!customerName || !contactName || !phone) {
    return { error: "customerName, contactName y phone son obligatorios.", ok: false, status: 400 };
  }

  if (!isEnumValue(body.orderType, orderTypes)) {
    return { error: "orderType invalido.", ok: false, status: 400 };
  }

  if (!isEnumValue(body.designType, designTypes)) {
    return { error: "designType invalido.", ok: false, status: 400 };
  }

  if (!isEnumValue(body.listingType, listingTypes)) {
    return { error: "listingType invalido.", ok: false, status: 400 };
  }

  if (!isEnumValue(body.deliveryType, deliveryTypes)) {
    return { error: "deliveryType invalido.", ok: false, status: 400 };
  }

  if (body.paymentMethod !== undefined && body.paymentMethod !== null && !isEnumValue(body.paymentMethod, paymentMethods)) {
    return { error: "paymentMethod invalido.", ok: false, status: 400 };
  }

  if (body.designType === "sin_personalizacion" && body.listingType !== "bulk_sizes") {
    return { error: "sin_personalizacion requiere listingType bulk_sizes.", ok: false, status: 400 };
  }

  if (body.designType === "personalizado" && body.listingType !== "personalized") {
    return { error: "personalizado requiere listingType personalized.", ok: false, status: 400 };
  }

  const designCode = optionalString(body.designCode);
  if ((body.orderType === "usar_codigo_existente" || body.orderType === "variante_de_codigo") && !designCode) {
    return { error: "designCode es obligatorio para usar codigo existente o variante.", ok: false, status: 400 };
  }

  const designDepositPaid = body.designDepositPaid === true;
  const amountPaid = body.amountPaid === undefined || body.amountPaid === null ? undefined : Number(body.amountPaid);
  if (amountPaid !== undefined && (!Number.isFinite(amountPaid) || amountPaid < 0)) {
    return { error: "amountPaid debe ser un numero positivo o cero.", ok: false, status: 400 };
  }

  if (amountPaid !== undefined && amountPaid > 0 && !isEnumValue(body.paymentMethod, paymentMethods)) {
    return { error: "paymentMethod es obligatorio cuando amountPaid es mayor que cero.", ok: false, status: 400 };
  }

  if (body.orderType === "usar_codigo_existente" && designDepositPaid) {
    return { error: "El deposito de $10 no aplica cuando se usa codigo existente.", ok: false, status: 400 };
  }

  const items = normalizeItems(body.items, body.listingType);
  if (typeof items === "string") {
    return { error: items, ok: false, status: 400 };
  }

  return {
    ok: true,
    value: {
      amountPaid,
      attachments: Array.isArray(body.attachments) ? (body.attachments as Array<Record<string, unknown>>) : [],
      contactName,
      customerName,
      customerNotes: optionalString(body.customerNotes),
      deliveryAddress: optionalString(body.deliveryAddress),
      deliveryType: body.deliveryType,
      designCode,
      designDepositPaid,
      designType: body.designType,
      desiredDeliveryDate: optionalString(body.desiredDeliveryDate),
      email: optionalString(body.email),
      internalNotes: optionalString(body.internalNotes),
      items,
      listingType: body.listingType,
      orderType: body.orderType,
      paymentMethod: body.paymentMethod ?? undefined,
      phone
    }
  };
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Body debe ser JSON valido.", ok: false }, { status: 400 });
  }

  const validation = validatePayload(body);
  if (!validation.ok) {
    return NextResponse.json({ error: validation.error, ok: false }, { status: validation.status });
  }

  try {
    const result = await db.transaction(async (tx) => {
      const payload = validation.value;
      const existingCustomer = await tx.query.customers.findFirst({
        where: eq(customers.phone, payload.phone)
      });

      const customer =
        existingCustomer ??
        (
          await tx
            .insert(customers)
            .values({
              contactName: payload.contactName,
              customerName: payload.customerName,
              email: payload.email,
              phone: payload.phone
            })
            .returning()
        )[0];

      const designCode = payload.designCode
        ? await tx.query.designCodes.findFirst({ where: eq(designCodes.code, payload.designCode) })
        : undefined;

      const order =
        (
          await tx
            .insert(orders)
            .values({
              attachments: payload.attachments ?? [],
              customerId: customer.id,
              customerNotes: payload.customerNotes,
              deliveryAddress: payload.deliveryAddress,
              deliveryType: payload.deliveryType,
              designCodeId: designCode?.id,
              designCodeText: payload.designCode,
              designDepositPaid: payload.designDepositPaid,
              designType: payload.designType,
              desiredDeliveryDate: payload.desiredDeliveryDate,
              internalNotes: payload.internalNotes,
              listingType: payload.listingType,
              orderType: payload.orderType,
              paymentMethod: payload.paymentMethod,
              status: "lead_nuevo"
            })
            .returning()
        )[0];

      await tx.insert(orderItems).values(
        payload.items.map((item) => ({
          customFields: item.listingType === "personalized" ? item.customFields ?? {} : {},
          listingType: item.listingType,
          nickname: item.listingType === "personalized" ? item.nickname : undefined,
          number: item.listingType === "personalized" ? item.number : undefined,
          orderId: order.id,
          qty: item.listingType === "bulk_sizes" ? item.qty ?? 1 : 1,
          size: item.size
        }))
      );

      const payment =
        payload.amountPaid !== undefined && payload.amountPaid > 0 && payload.paymentMethod
          ? (
              await tx
                .insert(payments)
                .values({
                  amount: payload.amountPaid.toFixed(2),
                  isDesignDeposit: payload.designDepositPaid,
                  notes: "Pago capturado manualmente al crear la orden. No procesado por pasarela externa.",
                  orderId: order.id,
                  paidAt: new Date(),
                  paymentMethod: payload.paymentMethod
                })
                .returning()
            )[0]
          : undefined;

      const orderCreatedEvent = createEvent({
        aggregateId: order.id,
        aggregateType: "order",
        eventType: "order.created",
        orderId: order.id,
        payload: {
          customerId: customer.id,
          designType: order.designType,
          listingType: order.listingType,
          occurredAt: new Date().toISOString(),
          orderId: order.id,
          orderType: order.orderType,
          source: "supabase"
        }
      });

      const event =
        (
          await tx
            .insert(eventBus)
            .values({
              aggregateId: orderCreatedEvent.aggregateId,
              aggregateType: orderCreatedEvent.aggregateType,
              eventType: orderCreatedEvent.eventType,
              orderId: orderCreatedEvent.orderId,
              payload: orderCreatedEvent.payload
            })
            .returning()
        )[0];

      return {
        customerId: customer.id,
        eventId: event.id,
        orderId: order.id,
        paymentId: payment?.id ?? null
      };
    });

    const n8nWebhook = await triggerAxisOrderCreatedWebhook({
      customerId: result.customerId,
      eventId: result.eventId,
      eventType: "order.created",
      occurredAt: new Date().toISOString(),
      orderId: result.orderId,
      paymentId: result.paymentId,
      source: "axis-web"
    });

    if (!n8nWebhook.delivered) {
      console.warn("axis-order-created webhook delivery failed", n8nWebhook);
    }

    return NextResponse.json({ data: { ...result, n8nWebhook }, ok: true, orderId: result.orderId }, { status: 201 });
  } catch (error) {
    console.error("orders/create failed", error);
    return NextResponse.json({ error: "No se pudo crear la orden.", ok: false }, { status: 500 });
  }
}

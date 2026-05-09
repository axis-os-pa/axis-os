"use client";

import { FormEvent, useCallback, useMemo, useState } from "react";
import { DELIVERY_TYPES, DESIGN_CODE_RULES, DESIGN_TYPES, ORDER_TYPES, PAYMENT_METHODS } from "@/lib/axis";
import type {
  BulkSizeRow,
  CreateOrderItemInput,
  CreateOrderPayload,
  DesignType,
  ListingType,
  OrderType,
  PaymentMethod,
  PersonalizedRow
} from "@/lib/axis";
import { FormField } from "./FormField";
import { OrderListingInput } from "./OrderListingInput";

export function NewOrderForm() {
  const [orderType, setOrderType] = useState<OrderType>("nuevo_diseño");
  const [designType, setDesignType] = useState<DesignType>("sin_personalizacion");
  const [listingRows, setListingRows] = useState<{ bulkRows: BulkSizeRow[]; personalizedRows: PersonalizedRow[] }>({
    bulkRows: [],
    personalizedRows: []
  });
  const [submitState, setSubmitState] = useState<{ message: string; type: "idle" | "success" | "error" }>({
    message: "",
    type: "idle"
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const listingType: ListingType = designType === "personalizado" ? "personalized" : "bulk_sizes";

  const paymentRule = useMemo(() => {
    if (orderType === "usar_codigo_existente") {
      return DESIGN_CODE_RULES.existingCode.paymentRequirement;
    }

    if (orderType === "variante_de_codigo") {
      return DESIGN_CODE_RULES.variant.depositRequirement;
    }

    return DESIGN_CODE_RULES.newDesign.depositRequirement;
  }, [orderType]);

  const handleRowsChange = useCallback((rows: { bulkRows: BulkSizeRow[]; personalizedRows: PersonalizedRow[] }) => {
    setListingRows(rows);
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitState({ message: "", type: "idle" });

    const formData = new FormData(event.currentTarget);
    const amountPaidRaw = String(formData.get("amount_paid") ?? "").trim();
    const paymentMethodRaw = String(formData.get("payment_method") ?? "").trim();
    const hasRowsMissingSize =
      listingType === "bulk_sizes"
        ? listingRows.bulkRows.some((row) => row.qty.trim() && !row.size.trim())
        : listingRows.personalizedRows.some((row) => {
            const hasData =
              row.nickname.trim() ||
              row.number.trim() ||
              Object.values(row.customFields).some((value) => value.trim()) ||
              row.size.trim();
            return hasData && !row.size.trim();
          });

    if (hasRowsMissingSize) {
      setSubmitState({ message: "Cada fila con datos debe incluir size.", type: "error" });
      return;
    }

    const items: CreateOrderItemInput[] =
      listingType === "bulk_sizes"
        ? listingRows.bulkRows
            .filter((row) => row.size.trim())
            .map((row) => ({
              listingType,
              qty: Number.parseInt(row.qty, 10) || 1,
              size: row.size.trim()
            }))
        : listingRows.personalizedRows
            .filter((row) => row.size.trim())
            .map((row) => ({
              customFields: Object.fromEntries(
                Object.entries(row.customFields).filter(([, value]) => value.trim().length > 0)
              ),
              listingType,
              nickname: row.nickname.trim() || undefined,
              number: row.number.trim() || undefined,
              size: row.size.trim()
            }));

    const payload: CreateOrderPayload = {
      amountPaid: amountPaidRaw ? Number(amountPaidRaw) : undefined,
      attachments: [],
      contactName: String(formData.get("contact_name") ?? "").trim(),
      customerName: String(formData.get("customer_name") ?? "").trim(),
      customerNotes: String(formData.get("customer_notes") ?? "").trim() || undefined,
      deliveryAddress: String(formData.get("delivery_address") ?? "").trim() || undefined,
      deliveryType: String(formData.get("delivery_type") ?? "estandar") as CreateOrderPayload["deliveryType"],
      designCode: String(formData.get("design_code") ?? "").trim() || undefined,
      designDepositPaid: String(formData.get("design_deposit_paid") ?? "false") === "true",
      designType,
      desiredDeliveryDate: String(formData.get("desired_delivery_date") ?? "").trim() || undefined,
      email: String(formData.get("email") ?? "").trim() || undefined,
      internalNotes: String(formData.get("internal_notes") ?? "").trim() || undefined,
      items,
      listingType,
      orderType,
      paymentMethod: paymentMethodRaw ? (paymentMethodRaw as PaymentMethod) : undefined,
      phone: String(formData.get("phone") ?? "").trim()
    };

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/orders/create", {
        body: JSON.stringify(payload),
        headers: { "Content-Type": "application/json" },
        method: "POST"
      });
      const result = (await response.json()) as { error?: string; orderId?: string; ok?: boolean };

      if (!response.ok || !result.ok) {
        throw new Error(result.error ?? "No se pudo crear la orden.");
      }

      setSubmitState({ message: `Orden creada: ${result.orderId}`, type: "success" });
    } catch (error) {
      setSubmitState({
        message: error instanceof Error ? error.message : "No se pudo crear la orden.",
        type: "error"
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <div className="form-grid">
        <FormField label="customer_name">
          <input name="customer_name" placeholder="Nombre del cliente" required type="text" />
        </FormField>
        <FormField label="contact_name">
          <input name="contact_name" placeholder="Persona de contacto" required type="text" />
        </FormField>
      </div>

      <div className="form-grid">
        <FormField label="phone">
          <input name="phone" placeholder="+507 6000-0000" required type="tel" />
        </FormField>
        <FormField label="email opcional">
          <input name="email" placeholder="cliente@empresa.com" type="email" />
        </FormField>
      </div>

      <div className="form-grid">
        <FormField label="order_type">
          <select
            name="order_type"
            required
            value={orderType}
            onChange={(event) => setOrderType(event.target.value as OrderType)}
          >
            {ORDER_TYPES.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </FormField>
        <FormField label="design_type">
          <select
            name="design_type"
            required
            value={designType}
            onChange={(event) => setDesignType(event.target.value as DesignType)}
          >
            {DESIGN_TYPES.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </FormField>
      </div>

      <FormField
        label="design_code opcional"
        hint="Requerido operativamente para usar codigo existente o variante; por ahora queda como validacion local visual."
      >
        <input
          name="design_code"
          placeholder="AXIS-0000"
          type="text"
          aria-required={orderType !== "nuevo_diseño"}
        />
      </FormField>

      <div className="form-grid">
        <FormField label="payment_method">
          <select name="payment_method" required defaultValue="">
            <option value="" disabled>
              Seleccionar
            </option>
            {PAYMENT_METHODS.map((method) => (
              <option key={method.value} value={method.value}>
                {method.label}
              </option>
            ))}
          </select>
        </FormField>
        <FormField label="amount_paid">
          <input name="amount_paid" min="0" placeholder="0.00" step="0.01" type="number" />
        </FormField>
      </div>

      <div className="form-grid">
        <FormField label="design_deposit_paid">
          <select name="design_deposit_paid" required defaultValue="false">
            <option value="false">No</option>
            <option value="true">Si</option>
          </select>
        </FormField>
        <FormField label="delivery_type">
          <select name="delivery_type" required defaultValue="estandar">
            {DELIVERY_TYPES.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </FormField>
      </div>

      <FormField label="desired_delivery_date">
        <input name="desired_delivery_date" type="date" />
      </FormField>

      <FormField label="delivery_address">
        <textarea name="delivery_address" placeholder="Direccion de entrega" />
      </FormField>

      <FormField label="customer_notes">
        <textarea name="customer_notes" placeholder="Notas visibles del cliente o solicitud inicial" />
      </FormField>

      <FormField label="internal_notes">
        <textarea name="internal_notes" placeholder="Notas internas para validacion y produccion" />
      </FormField>

      <div className="upload-placeholder">
        <strong>attachments placeholder</strong>
        <span>Area visual para adjuntos. No sube archivos ni llama APIs externas todavia.</span>
        <input name="attachments" multiple type="file" disabled />
      </div>

      <p className="notice">{paymentRule}</p>
      <p className="notice">{DESIGN_CODE_RULES.newDesign.depositCredit}</p>
      <p className="notice">{DESIGN_CODE_RULES.shared.singleDesignPolicy} {DESIGN_CODE_RULES.shared.changeLimit}</p>

      <OrderListingInput listingType={listingType} onRowsChange={handleRowsChange} />

      {submitState.type !== "idle" ? (
        <p className={submitState.type === "success" ? "success-text" : "error-text"}>{submitState.message}</p>
      ) : null}

      <button className="button" disabled={isSubmitting} type="submit">
        {isSubmitting ? "Creando orden..." : "Crear orden"}
      </button>
    </form>
  );
}

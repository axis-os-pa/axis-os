"use client";

import { useMemo, useState } from "react";
import { DELIVERY_TYPES, DESIGN_CODE_RULES, DESIGN_TYPES, ORDER_TYPES, PAYMENT_METHODS } from "@/lib/axis";
import type { DesignType, ListingType, OrderType } from "@/lib/axis";
import { FormField } from "./FormField";
import { OrderListingInput } from "./OrderListingInput";

export function NewOrderForm() {
  const [orderType, setOrderType] = useState<OrderType>("nuevo_diseño");
  const [designType, setDesignType] = useState<DesignType>("sin_personalizacion");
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

  return (
    <form className="form">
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

      <OrderListingInput listingType={listingType} />

      <button className="button" type="button">
        Guardar borrador
      </button>
    </form>
  );
}

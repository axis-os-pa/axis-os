import { DESIGN_CODE_RULES, PAYMENT_METHODS } from "@/lib/axis";
import { FormField } from "./FormField";

export function VariantForm() {
  return (
    <form className="form">
      <FormField label="Codigo base">
        <input name="baseDesignCode" placeholder="AXIS-0000" type="text" />
      </FormField>
      <FormField label="Nombre del cliente">
        <input name="customerName" placeholder="Nombre completo" type="text" />
      </FormField>
      <FormField label="Metodo de pago previsto">
        <select name="paymentMethod" defaultValue="">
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
      <FormField label="Cambio solicitado">
        <textarea name="variantNotes" placeholder="Explica la variante sobre el diseno existente" />
      </FormField>
      <p className="notice">{DESIGN_CODE_RULES.variant.depositRequirement}</p>
      <button className="button" type="button">
        Guardar borrador
      </button>
    </form>
  );
}

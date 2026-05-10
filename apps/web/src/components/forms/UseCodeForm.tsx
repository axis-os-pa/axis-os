import { DESIGN_CODE_RULES, PAYMENT_METHODS } from "@/lib/axis";
import { FormField } from "./FormField";

export function UseCodeForm() {
  return (
    <form className="form">
      <FormField label="Codigo de diseno">
        <input name="designCode" placeholder="AXIS-0000" type="text" />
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
      <FormField label="Notas de produccion">
        <textarea name="productionNotes" placeholder="Cantidades, tallas, colores y observaciones" />
      </FormField>
      <p className="notice">{DESIGN_CODE_RULES.existingCode.paymentRequirement}</p>
      <button className="button" type="button">
        Guardar borrador
      </button>
    </form>
  );
}

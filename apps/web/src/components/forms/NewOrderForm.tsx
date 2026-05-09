import { DELIVERY_TYPES, PAYMENT_METHODS, DESIGN_CODE_RULES } from "@/lib/axis";
import { FormField } from "./FormField";

export function NewOrderForm() {
  return (
    <form className="form">
      <FormField label="Nombre del cliente">
        <input name="customerName" placeholder="Nombre completo" type="text" />
      </FormField>
      <FormField label="Contacto">
        <input name="contact" placeholder="WhatsApp o correo" type="text" />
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
      <FormField label="Tipo de entrega">
        <select name="deliveryType" defaultValue="estandar">
          {DELIVERY_TYPES.map((type) => (
            <option key={type.value} value={type.value}>
              {type.label}
            </option>
          ))}
        </select>
      </FormField>
      <FormField label="Descripcion del pedido">
        <textarea name="description" placeholder="Prenda, cantidades, tallas y notas del diseno" />
      </FormField>
      <p className="notice">{DESIGN_CODE_RULES.newDesign.depositRequirement}</p>
      <button className="button" type="button">
        Guardar borrador
      </button>
    </form>
  );
}

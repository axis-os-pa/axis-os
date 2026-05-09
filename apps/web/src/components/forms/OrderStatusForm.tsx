import { ORDER_STATUS_GROUPS } from "@/lib/axis";
import { FormField } from "./FormField";

export function OrderStatusForm() {
  return (
    <form className="form">
      <FormField label="Numero de pedido">
        <input name="orderNumber" placeholder="AXIS-PED-0000" type="text" />
      </FormField>
      <p className="hint">Consulta placeholder. Todavia no llama Supabase, n8n ni APIs externas.</p>
      <button className="button" type="button">
        Consultar estado
      </button>
      <div className="grid">
        {ORDER_STATUS_GROUPS.map((group) => (
          <div className="card" key={group.name}>
            <h3>{group.label}</h3>
            <p>{group.statuses.join(", ")}</p>
          </div>
        ))}
      </div>
    </form>
  );
}

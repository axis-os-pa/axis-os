import { OrderStatusForm } from "@/components/forms/OrderStatusForm";
import { PageHeader } from "@/components/PageHeader";

export default function OrderStatusPage() {
  return (
    <>
      <PageHeader
        title="Estado de pedido"
        description="Pantalla placeholder para consulta futura. Por ahora solo muestra estados oficiales locales."
      />
      <OrderStatusForm />
    </>
  );
}

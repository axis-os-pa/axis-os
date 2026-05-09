import { NewOrderForm } from "@/components/forms/NewOrderForm";
import { PageHeader } from "@/components/PageHeader";

export default function NewOrderPage() {
  return (
    <>
      <PageHeader
        title="Pedido nuevo"
        description="Entrada inicial para pedidos que necesitan diseno desde cero. No procesa pagos reales."
      />
      <NewOrderForm />
    </>
  );
}

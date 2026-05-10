import { UseCodeForm } from "@/components/forms/UseCodeForm";
import { PageHeader } from "@/components/PageHeader";

export default function UseCodePage() {
  return (
    <>
      <PageHeader
        title="Usar codigo"
        description="Flujo para pedidos basados en un diseno ya existente. No acepta deposito de 10 dolares."
      />
      <UseCodeForm />
    </>
  );
}

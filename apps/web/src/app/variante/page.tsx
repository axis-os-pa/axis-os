import { VariantForm } from "@/components/forms/VariantForm";
import { PageHeader } from "@/components/PageHeader";

export default function VariantPage() {
  return (
    <>
      <PageHeader
        title="Variante"
        description="Solicitud de variante sobre un codigo existente. Permite deposito de 10 dolares o 50% abonado."
      />
      <VariantForm />
    </>
  );
}

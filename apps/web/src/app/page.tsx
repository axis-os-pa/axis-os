import Link from "next/link";
import { DESIGN_CODE_RULES, DELIVERY_TYPES, ORDER_STATUSES } from "@/lib/axis";

const entryPoints = [
  {
    href: "/pedido-nuevo",
    title: "Pedido nuevo",
    copy: "Captura inicial para pedidos que requieren diseno desde cero."
  },
  {
    href: "/usar-codigo",
    title: "Usar codigo",
    copy: "Flujo para clientes que ya tienen un codigo de diseno existente."
  },
  {
    href: "/variante",
    title: "Variante",
    copy: "Solicitud basada en un diseno existente con cambios controlados."
  },
  {
    href: "/estado-pedido",
    title: "Estado de pedido",
    copy: "Consulta placeholder para revisar el estado operativo del pedido."
  },
  {
    href: "/admin/orders",
    title: "Ordenes recientes",
    copy: "Vista interna simple para revisar ordenes recientes desde Postgres."
  }
];

export default function HomePage() {
  return (
    <>
      <section className="page-header">
        <h1>Portal AXIS OS</h1>
        <p>
          Base web para ordenar entradas comerciales sin pagos reales, APIs externas ni automatizacion de respuestas
          al cliente.
        </p>
      </section>

      <section className="grid" aria-label="Flujos principales">
        {entryPoints.map((item) => (
          <article className="card" key={item.href}>
            <h2>{item.title}</h2>
            <p>{item.copy}</p>
            <Link className="button" href={item.href}>
              Abrir
            </Link>
          </article>
        ))}
      </section>

      <section className="grid" style={{ marginTop: 24 }} aria-label="Reglas operativas">
        <article className="card">
          <h3>Diseno</h3>
          <p>{DESIGN_CODE_RULES.shared.singleDesignPolicy}</p>
          <p className="notice">{DESIGN_CODE_RULES.shared.changeLimit}</p>
        </article>
        <article className="card">
          <h3>Logistica</h3>
          <p>Tipos permitidos: {DELIVERY_TYPES.map((type) => type.label).join(", ")}.</p>
        </article>
        <article className="card">
          <h3>Estados</h3>
          <p>{ORDER_STATUSES.length} estados oficiales cargados como constantes locales.</p>
        </article>
      </section>
    </>
  );
}

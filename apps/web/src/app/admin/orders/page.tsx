import { desc, eq, sql } from "drizzle-orm";
import Link from "next/link";
import { db } from "@/lib/db/client";
import { customers, orderItems, orders, payments } from "@/lib/db/schema";

export const dynamic = "force-dynamic";

const itemTotals = db
  .select({
    itemCount: sql<number>`count(${orderItems.id})::int`.as("item_count"),
    orderId: orderItems.orderId
  })
  .from(orderItems)
  .groupBy(orderItems.orderId)
  .as("item_totals");

const paymentTotals = db
  .select({
    amountPaidTotal: sql<string>`coalesce(sum(${payments.amount}), 0)::text`.as("amount_paid_total"),
    orderId: payments.orderId
  })
  .from(payments)
  .groupBy(payments.orderId)
  .as("payment_totals");

async function getRecentOrders() {
  return db
    .select({
      amountPaidTotal: sql<string>`coalesce(${paymentTotals.amountPaidTotal}, '0')`,
      contactName: customers.contactName,
      createdAt: orders.createdAt,
      customerName: customers.customerName,
      deliveryType: orders.deliveryType,
      designType: orders.designType,
      id: orders.id,
      itemCount: sql<number>`coalesce(${itemTotals.itemCount}, 0)::int`,
      listingType: orders.listingType,
      phone: customers.phone,
      status: orders.status
    })
    .from(orders)
    .innerJoin(customers, eq(orders.customerId, customers.id))
    .leftJoin(itemTotals, eq(orders.id, itemTotals.orderId))
    .leftJoin(paymentTotals, eq(orders.id, paymentTotals.orderId))
    .orderBy(desc(orders.createdAt))
    .limit(20);
}

function formatMoney(value: string) {
  const amount = Number.parseFloat(value);
  return `$${Number.isFinite(amount) ? amount.toFixed(2) : "0.00"}`;
}

function formatDate(value: Date) {
  return new Intl.DateTimeFormat("es-PA", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(value);
}

export default async function AdminOrdersPage() {
  const recentOrders = await getRecentOrders();

  return (
    <>
      <section className="page-header admin-header">
        <div>
          <p className="eyebrow">Admin interno</p>
          <h1>Ordenes recientes</h1>
          <p>Ultimas 20 ordenes leidas directo desde Supabase/Postgres.</p>
        </div>
        <Link className="button secondary" href="/pedido-nuevo">
          Crear orden
        </Link>
      </section>

      <section className="table-panel" aria-label="Ultimas ordenes">
        {recentOrders.length === 0 ? (
          <p className="empty-state">Todavia no hay ordenes registradas.</p>
        ) : (
          <div className="table-wrap">
            <table className="orders-table">
              <thead>
                <tr>
                  <th>customer</th>
                  <th>status</th>
                  <th>design_type</th>
                  <th>listing_type</th>
                  <th>delivery_type</th>
                  <th>items</th>
                  <th>abonado</th>
                  <th>created_at</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <strong>{order.customerName}</strong>
                      <span>{order.contactName}</span>
                      <span>{order.phone}</span>
                    </td>
                    <td>
                      <span className="status-pill">{order.status}</span>
                    </td>
                    <td>{order.designType}</td>
                    <td>{order.listingType}</td>
                    <td>{order.deliveryType}</td>
                    <td>{order.itemCount}</td>
                    <td className="money">{formatMoney(order.amountPaidTotal)}</td>
                    <td>{formatDate(order.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}

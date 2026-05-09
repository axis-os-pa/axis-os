import { relations, sql } from "drizzle-orm";
import {
  boolean,
  check,
  date,
  index,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid
} from "drizzle-orm/pg-core";

export const axisEventTypeEnum = pgEnum("axis_event_type", [
  "chatwoot.message.received",
  "customer.created",
  "order.created",
  "payment.received",
  "design.approved",
  "production.started",
  "shipment.created",
  "shipment.delivered",
  "invoice.paid"
]);

export const integrationProviderEnum = pgEnum("integration_provider", [
  "n8n",
  "supabase",
  "chatwoot",
  "clickup",
  "odoo"
]);

export const conversationStatusEnum = pgEnum("conversation_status", ["open", "pending", "resolved", "closed"]);

export const orderTypeEnum = pgEnum("order_type", [
  "nuevo_diseño",
  "usar_codigo_existente",
  "variante_de_codigo"
]);

export const designTypeEnum = pgEnum("design_type", ["sin_personalizacion", "personalizado"]);

export const listingTypeEnum = pgEnum("listing_type", ["bulk_sizes", "personalized"]);

export const paymentMethodEnum = pgEnum("payment_method", [
  "yappy",
  "transferencia_bancaria",
  "efectivo",
  "tarjeta",
  "stripe",
  "contra_entrega"
]);

export const deliveryTypeEnum = pgEnum("delivery_type", ["estandar", "fragil", "contra_entrega"]);

export const orderStatusEnum = pgEnum("order_status", [
  "lead_nuevo",
  "cotizacion_enviada",
  "esperando_abono",
  "abono_confirmado",
  "esperando_diseno",
  "diseno_en_proceso",
  "esperando_aprobacion_cliente",
  "diseno_aprobado",
  "esperando_listado",
  "esperando_requisitos",
  "lista_para_produccion",
  "bloqueada_produccion",
  "en_produccion",
  "impresion",
  "costura",
  "control_calidad",
  "lista_entrega",
  "programada_entrega",
  "contra_entrega",
  "enviada",
  "entregada",
  "completada",
  "cancelada"
]);

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  deletedAt: timestamp("deleted_at", { withTimezone: true })
};

export const customers = pgTable(
  "customers",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    customerName: text("customer_name").notNull(),
    contactName: text("contact_name").notNull(),
    phone: text("phone").notNull(),
    email: text("email"),
    notes: text("notes"),
    ...timestamps
  },
  (table) => [
    index("customers_customer_name_idx").on(table.customerName),
    check("customers_customer_name_not_blank", sql`length(trim(${table.customerName})) > 0`),
    check("customers_contact_name_not_blank", sql`length(trim(${table.contactName})) > 0`),
    check("customers_phone_not_blank", sql`length(trim(${table.phone})) > 0`)
  ]
);

export const designCodes = pgTable(
  "design_codes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    customerId: uuid("customer_id").references(() => customers.id, { onDelete: "set null" }),
    code: text("code").notNull(),
    designType: designTypeEnum("design_type").notNull().default("personalizado"),
    title: text("title"),
    description: text("description"),
    isActive: boolean("is_active").default(true).notNull(),
    ...timestamps
  },
  (table) => [
    uniqueIndex("design_codes_code_unique").on(table.code),
    index("design_codes_customer_id_idx").on(table.customerId),
    check("design_codes_code_not_blank", sql`length(trim(${table.code})) > 0`)
  ]
);

export const orders = pgTable(
  "orders",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    customerId: uuid("customer_id")
      .notNull()
      .references(() => customers.id, { onDelete: "restrict" }),
    designCodeId: uuid("design_code_id").references(() => designCodes.id, { onDelete: "set null" }),
    orderType: orderTypeEnum("order_type").notNull(),
    designType: designTypeEnum("design_type").notNull(),
    listingType: listingTypeEnum("listing_type").notNull(),
    paymentMethod: paymentMethodEnum("payment_method"),
    deliveryType: deliveryTypeEnum("delivery_type").notNull().default("estandar"),
    status: orderStatusEnum("status").notNull().default("lead_nuevo"),
    designCodeText: text("design_code"),
    designDepositPaid: boolean("design_deposit_paid").default(false).notNull(),
    desiredDeliveryDate: date("desired_delivery_date"),
    deliveryAddress: text("delivery_address"),
    customerNotes: text("customer_notes"),
    internalNotes: text("internal_notes"),
    attachments: jsonb("attachments").$type<Array<Record<string, unknown>>>().default(sql`'[]'::jsonb`).notNull(),
    ...timestamps
  },
  (table) => [
    index("orders_customer_id_idx").on(table.customerId),
    index("orders_design_code_id_idx").on(table.designCodeId),
    index("orders_status_idx").on(table.status),
    index("orders_created_at_idx").on(table.createdAt),
    check(
      "orders_listing_type_matches_design_type",
      sql`(${table.designType} = 'sin_personalizacion' and ${table.listingType} = 'bulk_sizes') or (${table.designType} = 'personalizado' and ${table.listingType} = 'personalized')`
    ),
    check("orders_attachments_array", sql`jsonb_typeof(${table.attachments}) = 'array'`)
  ]
);

export const orderItems = pgTable(
  "order_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    listingType: listingTypeEnum("listing_type").notNull(),
    size: text("size").notNull(),
    qty: integer("qty").default(1).notNull(),
    nickname: text("nickname"),
    number: text("number"),
    customFields: jsonb("custom_fields").$type<Record<string, unknown>>().default(sql`'{}'::jsonb`).notNull(),
    ...timestamps
  },
  (table) => [
    index("order_items_order_id_idx").on(table.orderId),
    check("order_items_size_not_blank", sql`length(trim(${table.size})) > 0`),
    check("order_items_qty_positive", sql`${table.qty} > 0`),
    check("order_items_custom_fields_object", sql`jsonb_typeof(${table.customFields}) = 'object'`)
  ]
);

export const payments = pgTable(
  "payments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "restrict" }),
    paymentMethod: paymentMethodEnum("payment_method").notNull(),
    amount: numeric("amount", { precision: 12, scale: 2 }).notNull(),
    isDesignDeposit: boolean("is_design_deposit").default(false).notNull(),
    reference: text("reference"),
    notes: text("notes"),
    paidAt: timestamp("paid_at", { withTimezone: true }),
    ...timestamps
  },
  (table) => [
    index("payments_order_id_idx").on(table.orderId),
    index("payments_paid_at_idx").on(table.paidAt),
    check("payments_amount_non_negative", sql`${table.amount} >= 0`)
  ]
);

export const eventBus = pgTable(
  "event_bus",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    eventType: axisEventTypeEnum("event_type").notNull(),
    aggregateType: text("aggregate_type").notNull(),
    aggregateId: uuid("aggregate_id"),
    orderId: uuid("order_id").references(() => orders.id, { onDelete: "set null" }),
    payload: jsonb("payload").$type<Record<string, unknown>>().default(sql`'{}'::jsonb`).notNull(),
    processedAt: timestamp("processed_at", { withTimezone: true }),
    error: text("error"),
    ...timestamps
  },
  (table) => [
    index("event_bus_event_type_idx").on(table.eventType),
    index("event_bus_order_id_idx").on(table.orderId),
    index("event_bus_created_at_idx").on(table.createdAt),
    check("event_bus_aggregate_type_not_blank", sql`length(trim(${table.aggregateType})) > 0`),
    check("event_bus_payload_object", sql`jsonb_typeof(${table.payload}) = 'object'`)
  ]
);

export const conversations = pgTable(
  "conversations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    customerId: uuid("customer_id").references(() => customers.id, { onDelete: "set null" }),
    orderId: uuid("order_id").references(() => orders.id, { onDelete: "set null" }),
    provider: integrationProviderEnum("provider").notNull().default("chatwoot"),
    externalConversationId: text("external_conversation_id").notNull(),
    externalContactId: text("external_contact_id"),
    status: conversationStatusEnum("status").notNull().default("open"),
    lastMessageAt: timestamp("last_message_at", { withTimezone: true }),
    metadata: jsonb("metadata").$type<Record<string, unknown>>().default(sql`'{}'::jsonb`).notNull(),
    ...timestamps
  },
  (table) => [
    uniqueIndex("conversations_provider_external_id_unique").on(table.provider, table.externalConversationId),
    index("conversations_customer_id_idx").on(table.customerId),
    index("conversations_order_id_idx").on(table.orderId),
    check("conversations_external_id_not_blank", sql`length(trim(${table.externalConversationId})) > 0`),
    check("conversations_metadata_object", sql`jsonb_typeof(${table.metadata}) = 'object'`)
  ]
);

export const integrationMap = pgTable(
  "integration_map",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    provider: integrationProviderEnum("provider").notNull(),
    internalEntity: text("internal_entity").notNull(),
    internalId: uuid("internal_id").notNull(),
    externalEntity: text("external_entity").notNull(),
    externalId: text("external_id").notNull(),
    metadata: jsonb("metadata").$type<Record<string, unknown>>().default(sql`'{}'::jsonb`).notNull(),
    ...timestamps
  },
  (table) => [
    unique("integration_map_provider_external_unique").on(table.provider, table.externalEntity, table.externalId),
    index("integration_map_internal_idx").on(table.internalEntity, table.internalId),
    index("integration_map_provider_idx").on(table.provider),
    check("integration_map_internal_entity_not_blank", sql`length(trim(${table.internalEntity})) > 0`),
    check("integration_map_external_entity_not_blank", sql`length(trim(${table.externalEntity})) > 0`),
    check("integration_map_external_id_not_blank", sql`length(trim(${table.externalId})) > 0`),
    check("integration_map_metadata_object", sql`jsonb_typeof(${table.metadata}) = 'object'`)
  ]
);

export const customersRelations = relations(customers, ({ many }) => ({
  designCodes: many(designCodes),
  orders: many(orders),
  conversations: many(conversations)
}));

export const designCodesRelations = relations(designCodes, ({ one, many }) => ({
  customer: one(customers, {
    fields: [designCodes.customerId],
    references: [customers.id]
  }),
  orders: many(orders)
}));

export const ordersRelations = relations(orders, ({ one, many }) => ({
  customer: one(customers, {
    fields: [orders.customerId],
    references: [customers.id]
  }),
  designCode: one(designCodes, {
    fields: [orders.designCodeId],
    references: [designCodes.id]
  }),
  items: many(orderItems),
  payments: many(payments),
  events: many(eventBus),
  conversations: many(conversations)
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, {
    fields: [orderItems.orderId],
    references: [orders.id]
  })
}));

export const paymentsRelations = relations(payments, ({ one }) => ({
  order: one(orders, {
    fields: [payments.orderId],
    references: [orders.id]
  })
}));

export const eventBusRelations = relations(eventBus, ({ one }) => ({
  order: one(orders, {
    fields: [eventBus.orderId],
    references: [orders.id]
  })
}));

export const conversationsRelations = relations(conversations, ({ one }) => ({
  customer: one(customers, {
    fields: [conversations.customerId],
    references: [customers.id]
  }),
  order: one(orders, {
    fields: [conversations.orderId],
    references: [orders.id]
  })
}));

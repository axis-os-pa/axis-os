import { relations, sql } from "drizzle-orm";
import type { AnyPgColumn } from "drizzle-orm/pg-core";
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
  primaryKey,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid
} from "drizzle-orm/pg-core";

export const axisEventTypeEnum = pgEnum("axis_event_type", [
  "lead.created",
  "chatwoot.message.received",
  "customer.created",
  "quotation.created",
  "quotation.sent",
  "quotation.approved",
  "order.created",
  "payment.received",
  "invoice.created",
  "invoice.updated",
  "invoice.cancelled",
  "design.approved",
  "design.assigned",
  "order.production_ready",
  "order.in_production",
  "order.printed",
  "order.sewing",
  "order.quality_check",
  "order.ready_for_delivery",
  "order.cancelled",
  "order.on_hold",
  "credit_note.created",
  "delivery.scheduled",
  "delivery.sent",
  "delivery.delivered",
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
  "odoo",
  "alegra",
  "discord",
  "paperclip"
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
  "pos",
  "cheque",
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
    odooPartnerId: text("odoo_partner_id"),
    alegraContactId: text("alegra_contact_id"),
    chatwootContactId: text("chatwoot_contact_id"),
    ...timestamps
  },
  (table) => [
    index("customers_customer_name_idx").on(table.customerName),
    uniqueIndex("customers_phone_unique").on(table.phone),
    index("customers_odoo_partner_id_idx").on(table.odooPartnerId),
    index("customers_alegra_contact_id_idx").on(table.alegraContactId),
    index("customers_chatwoot_contact_id_idx").on(table.chatwootContactId),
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
    orderNumber: text("order_number"),
    customerId: uuid("customer_id")
      .notNull()
      .references(() => customers.id, { onDelete: "restrict" }),
    quotationId: uuid("quotation_id").references((): AnyPgColumn => quotations.id, { onDelete: "set null" }),
    designCodeId: uuid("design_code_id").references(() => designCodes.id, { onDelete: "set null" }),
    orderType: orderTypeEnum("order_type").notNull(),
    designType: designTypeEnum("design_type").notNull(),
    listingType: listingTypeEnum("listing_type").notNull(),
    paymentMethod: paymentMethodEnum("payment_method"),
    deliveryType: deliveryTypeEnum("delivery_type").notNull().default("estandar"),
    status: orderStatusEnum("status").notNull().default("lead_nuevo"),
    paymentStatus: text("payment_status"),
    listingStatus: text("listing_status"),
    designStatus: text("design_status"),
    deliveryStatus: text("delivery_status"),
    designCodeText: text("design_code"),
    designDepositPaid: boolean("design_deposit_paid").default(false).notNull(),
    desiredDeliveryDate: date("desired_delivery_date"),
    deliveryAddress: text("delivery_address"),
    customerNotes: text("customer_notes"),
    internalNotes: text("internal_notes"),
    odooSaleOrderId: text("odoo_sale_order_id"),
    clickupTaskId: text("clickup_task_id"),
    attachments: jsonb("attachments").$type<Array<Record<string, unknown>>>().default(sql`'[]'::jsonb`).notNull(),
    ...timestamps
  },
  (table) => [
    uniqueIndex("orders_order_number_unique").on(table.orderNumber),
    index("orders_customer_id_idx").on(table.customerId),
    index("orders_quotation_id_idx").on(table.quotationId),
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

export const quotations = pgTable(
  "quotations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    quotationNumber: text("quotation_number"),
    customerId: uuid("customer_id")
      .notNull()
      .references(() => customers.id, { onDelete: "restrict" }),
    orderId: uuid("order_id").references((): AnyPgColumn => orders.id, { onDelete: "set null" }),
    status: text("status").notNull().default("draft"),
    source: text("source").notNull().default("discord"),
    subtotal: numeric("subtotal", { precision: 12, scale: 2 }).default("0").notNull(),
    taxTotal: numeric("tax_total", { precision: 12, scale: 2 }).default("0").notNull(),
    total: numeric("total", { precision: 12, scale: 2 }).default("0").notNull(),
    totalAmount: numeric("total_amount", { precision: 12, scale: 2 }),
    approvedAt: timestamp("approved_at", { withTimezone: true }),
    sentAt: timestamp("sent_at", { withTimezone: true }),
    odooQuotationId: text("odoo_quotation_id"),
    alegraQuoteId: text("alegra_quote_id"),
    createdBy: text("created_by"),
    notes: text("notes"),
    metadata: jsonb("metadata").$type<Record<string, unknown>>().default(sql`'{}'::jsonb`).notNull(),
    ...timestamps
  },
  (table) => [
    uniqueIndex("quotations_quotation_number_unique").on(table.quotationNumber),
    index("quotations_customer_id_idx").on(table.customerId),
    index("quotations_order_id_idx").on(table.orderId),
    index("quotations_status_idx").on(table.status),
    check("quotations_status_not_blank", sql`length(trim(${table.status})) > 0`),
    check("quotations_source_not_blank", sql`length(trim(${table.source})) > 0`),
    check("quotations_amounts_non_negative", sql`${table.subtotal} >= 0 and ${table.taxTotal} >= 0 and ${table.total} >= 0`),
    check("quotations_metadata_object", sql`jsonb_typeof(${table.metadata}) = 'object'`)
  ]
);

export const quotationItems = pgTable(
  "quotation_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    quotationId: uuid("quotation_id")
      .notNull()
      .references(() => quotations.id, { onDelete: "cascade" }),
    productId: text("product_id"),
    name: text("name").notNull(),
    type: text("type").notNull(),
    quantity: integer("quantity").notNull(),
    priceTier: text("price_tier").notNull(),
    unitPrice: numeric("unit_price", { precision: 12, scale: 2 }),
    lineTotal: numeric("line_total", { precision: 12, scale: 2 }),
    notes: text("notes"),
    metadata: jsonb("metadata").$type<Record<string, unknown>>().default(sql`'{}'::jsonb`).notNull(),
    ...timestamps
  },
  (table) => [
    index("quotation_items_quotation_id_idx").on(table.quotationId),
    index("quotation_items_product_id_idx").on(table.productId),
    check("quotation_items_name_not_blank", sql`length(trim(${table.name})) > 0`),
    check("quotation_items_type_check", sql`${table.type} in ('product', 'service')`),
    check("quotation_items_quantity_check", sql`${table.quantity} > 0`),
    check("quotation_items_price_tier_check", sql`${table.priceTier} in ('D', 'C', 'B', 'A', 'S', 'SS')`),
    check("quotation_items_unit_price_non_negative", sql`${table.unitPrice} is null or ${table.unitPrice} >= 0`),
    check("quotation_items_line_total_non_negative", sql`${table.lineTotal} is null or ${table.lineTotal} >= 0`),
    check("quotation_items_metadata_object", sql`jsonb_typeof(${table.metadata}) = 'object'`)
  ]
);

export const catalogItems = pgTable(
  "catalog_items",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    type: text("type").notNull(),
    active: boolean("active").default(true).notNull(),
    sortOrder: integer("sort_order").default(100).notNull(),
    allowedPriceTiers: text("allowed_price_tiers")
      .array()
      .default(sql`array['D', 'C', 'B', 'A', 'S', 'SS']`)
      .notNull(),
    metadata: jsonb("metadata").$type<Record<string, unknown>>().default(sql`'{}'::jsonb`).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
    deletedAt: timestamp("deleted_at", { withTimezone: true })
  },
  (table) => [
    index("catalog_items_active_sort_idx").on(table.active, table.sortOrder, table.name),
    check("catalog_items_id_not_blank", sql`length(trim(${table.id})) > 0`),
    check("catalog_items_name_not_blank", sql`length(trim(${table.name})) > 0`),
    check("catalog_items_type_check", sql`${table.type} in ('product', 'service')`),
    check("catalog_items_allowed_price_tiers_not_empty", sql`array_length(${table.allowedPriceTiers}, 1) > 0`),
    check(
      "catalog_items_allowed_price_tiers_check",
      sql`${table.allowedPriceTiers} <@ array['D', 'C', 'B', 'A', 'S', 'SS']`
    ),
    check("catalog_items_metadata_object", sql`jsonb_typeof(${table.metadata}) = 'object'`)
  ]
);

export const catalogItemPrices = pgTable(
  "catalog_item_prices",
  {
    catalogItemId: text("catalog_item_id")
      .notNull()
      .references(() => catalogItems.id, { onDelete: "restrict" }),
    priceTier: text("price_tier").notNull(),
    unitPrice: numeric("unit_price", { precision: 12, scale: 2 }).notNull(),
    currency: text("currency").default("USD").notNull(),
    active: boolean("active").default(true).notNull(),
    metadata: jsonb("metadata").$type<Record<string, unknown>>().default(sql`'{}'::jsonb`).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
    deletedAt: timestamp("deleted_at", { withTimezone: true })
  },
  (table) => [
    primaryKey({ columns: [table.catalogItemId, table.priceTier] }),
    index("catalog_item_prices_active_idx").on(table.catalogItemId, table.priceTier),
    check("catalog_item_prices_price_tier_check", sql`${table.priceTier} in ('D', 'C', 'B', 'A', 'S', 'SS')`),
    check("catalog_item_prices_unit_price_non_negative", sql`${table.unitPrice} >= 0`),
    check("catalog_item_prices_currency_not_blank", sql`length(trim(${table.currency})) > 0`),
    check("catalog_item_prices_metadata_object", sql`jsonb_typeof(${table.metadata}) = 'object'`)
  ]
);

export const invoices = pgTable(
  "invoices",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    customerId: uuid("customer_id")
      .notNull()
      .references(() => customers.id, { onDelete: "restrict" }),
    orderId: uuid("order_id").references(() => orders.id, { onDelete: "set null" }),
    quotationId: uuid("quotation_id").references(() => quotations.id, { onDelete: "set null" }),
    invoiceNumber: text("invoice_number"),
    status: text("status").notNull().default("draft"),
    subtotal: numeric("subtotal", { precision: 12, scale: 2 }).default("0").notNull(),
    taxTotal: numeric("tax_total", { precision: 12, scale: 2 }).default("0").notNull(),
    total: numeric("total", { precision: 12, scale: 2 }).default("0").notNull(),
    balance: numeric("balance", { precision: 12, scale: 2 }).default("0").notNull(),
    odooInvoiceId: text("odoo_invoice_id"),
    alegraInvoiceId: text("alegra_invoice_id"),
    alegraInvoiceNumber: text("alegra_invoice_number"),
    alegraStatus: text("alegra_status"),
    alegraPdfUrl: text("alegra_pdf_url"),
    metadata: jsonb("metadata").$type<Record<string, unknown>>().default(sql`'{}'::jsonb`).notNull(),
    ...timestamps
  },
  (table) => [
    index("invoices_customer_id_idx").on(table.customerId),
    index("invoices_order_id_idx").on(table.orderId),
    index("invoices_quotation_id_idx").on(table.quotationId),
    index("invoices_status_idx").on(table.status),
    check("invoices_status_not_blank", sql`length(trim(${table.status})) > 0`),
    check(
      "invoices_amounts_non_negative",
      sql`${table.subtotal} >= 0 and ${table.taxTotal} >= 0 and ${table.total} >= 0 and ${table.balance} >= 0`
    ),
    check("invoices_metadata_object", sql`jsonb_typeof(${table.metadata}) = 'object'`)
  ]
);

export const invoiceOrders = pgTable(
  "invoice_orders",
  {
    invoiceId: uuid("invoice_id")
      .notNull()
      .references(() => invoices.id, { onDelete: "cascade" }),
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "restrict" }),
    allocatedTotal: numeric("allocated_total", { precision: 12, scale: 2 }).default("0").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull()
  },
  (table) => [
    primaryKey({ columns: [table.invoiceId, table.orderId] }),
    index("invoice_orders_invoice_id_idx").on(table.invoiceId),
    index("invoice_orders_order_id_idx").on(table.orderId),
    check("invoice_orders_allocated_total_non_negative", sql`${table.allocatedTotal} >= 0`)
  ]
);

export const designs = pgTable(
  "designs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    designCodeId: uuid("design_code_id").references(() => designCodes.id, { onDelete: "set null" }),
    orderId: uuid("order_id").references(() => orders.id, { onDelete: "set null" }),
    name: text("name"),
    version: integer("version").default(1).notNull(),
    status: text("status").notNull().default("draft"),
    approvedAt: timestamp("approved_at", { withTimezone: true }),
    clickupTaskId: text("clickup_task_id"),
    assetUrl: text("asset_url"),
    metadata: jsonb("metadata").$type<Record<string, unknown>>().default(sql`'{}'::jsonb`).notNull(),
    ...timestamps
  },
  (table) => [
    index("designs_design_code_id_idx").on(table.designCodeId),
    index("designs_order_id_idx").on(table.orderId),
    index("designs_status_idx").on(table.status),
    check("designs_version_positive", sql`${table.version} > 0`),
    check("designs_status_not_blank", sql`length(trim(${table.status})) > 0`),
    check("designs_metadata_object", sql`jsonb_typeof(${table.metadata}) = 'object'`)
  ]
);

export const creditNotes = pgTable(
  "credit_notes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    invoiceId: uuid("invoice_id")
      .notNull()
      .references(() => invoices.id, { onDelete: "restrict" }),
    amount: numeric("amount", { precision: 12, scale: 2 }).notNull(),
    reason: text("reason"),
    status: text("status").notNull().default("draft"),
    odooCreditNoteId: text("odoo_credit_note_id"),
    alegraCreditNoteId: text("alegra_credit_note_id"),
    metadata: jsonb("metadata").$type<Record<string, unknown>>().default(sql`'{}'::jsonb`).notNull(),
    ...timestamps
  },
  (table) => [
    index("credit_notes_invoice_id_idx").on(table.invoiceId),
    index("credit_notes_status_idx").on(table.status),
    check("credit_notes_amount_non_negative", sql`${table.amount} >= 0`),
    check("credit_notes_status_not_blank", sql`length(trim(${table.status})) > 0`),
    check("credit_notes_metadata_object", sql`jsonb_typeof(${table.metadata}) = 'object'`)
  ]
);

export const deliveries = pgTable(
  "deliveries",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    deliveryType: deliveryTypeEnum("delivery_type").notNull().default("estandar"),
    destination: text("destination"),
    carrier: text("carrier"),
    tracking: text("tracking"),
    contraEntrega: boolean("contra_entrega").default(false).notNull(),
    fragility: text("fragility"),
    declaredValue: numeric("declared_value", { precision: 12, scale: 2 }),
    status: text("status").notNull().default("pending"),
    clickupDeliveryTaskId: text("clickup_delivery_task_id"),
    trackingUrl: text("tracking_url"),
    sentAt: timestamp("sent_at", { withTimezone: true }),
    deliveredAt: timestamp("delivered_at", { withTimezone: true }),
    metadata: jsonb("metadata").$type<Record<string, unknown>>().default(sql`'{}'::jsonb`).notNull(),
    ...timestamps
  },
  (table) => [
    index("deliveries_order_id_idx").on(table.orderId),
    index("deliveries_status_idx").on(table.status),
    index("deliveries_tracking_idx").on(table.tracking),
    check("deliveries_declared_value_non_negative", sql`${table.declaredValue} is null or ${table.declaredValue} >= 0`),
    check("deliveries_status_not_blank", sql`length(trim(${table.status})) > 0`),
    check("deliveries_metadata_object", sql`jsonb_typeof(${table.metadata}) = 'object'`)
  ]
);

export const tasks = pgTable(
  "tasks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    orderId: uuid("order_id").references(() => orders.id, { onDelete: "set null" }),
    taskType: text("task_type").notNull(),
    status: text("status").notNull().default("pending"),
    assignee: text("assignee"),
    dueDate: date("due_date"),
    externalTaskId: text("external_task_id"),
    externalUrl: text("external_url"),
    metadata: jsonb("metadata").$type<Record<string, unknown>>().default(sql`'{}'::jsonb`).notNull(),
    ...timestamps
  },
  (table) => [
    index("tasks_order_id_idx").on(table.orderId),
    index("tasks_external_task_id_idx").on(table.externalTaskId),
    index("tasks_status_idx").on(table.status),
    check("tasks_task_type_not_blank", sql`length(trim(${table.taskType})) > 0`),
    check("tasks_status_not_blank", sql`length(trim(${table.status})) > 0`),
    check("tasks_metadata_object", sql`jsonb_typeof(${table.metadata}) = 'object'`)
  ]
);

export const idempotencyKeys = pgTable(
  "idempotency_keys",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    key: text("key").notNull(),
    source: text("source").notNull(),
    operation: text("operation").notNull(),
    entityType: text("entity_type"),
    entityId: uuid("entity_id"),
    responsePayload: jsonb("response_payload").$type<Record<string, unknown>>(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull()
  },
  (table) => [
    uniqueIndex("idempotency_keys_key_unique").on(table.key),
    index("idempotency_keys_entity_idx").on(table.entityType, table.entityId),
    check("idempotency_keys_key_not_blank", sql`length(trim(${table.key})) > 0`),
    check("idempotency_keys_source_not_blank", sql`length(trim(${table.source})) > 0`),
    check("idempotency_keys_operation_not_blank", sql`length(trim(${table.operation})) > 0`),
    check(
      "idempotency_keys_response_payload_object",
      sql`${table.responsePayload} is null or jsonb_typeof(${table.responsePayload}) = 'object'`
    )
  ]
);

export const entityVersions = pgTable(
  "entity_versions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    entityType: text("entity_type").notNull(),
    entityId: uuid("entity_id").notNull(),
    version: integer("version").notNull(),
    changedBy: text("changed_by"),
    source: text("source").notNull(),
    diff: jsonb("diff").$type<Record<string, unknown>>().default(sql`'{}'::jsonb`).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull()
  },
  (table) => [
    uniqueIndex("entity_versions_entity_version_unique").on(table.entityType, table.entityId, table.version),
    index("entity_versions_entity_idx").on(table.entityType, table.entityId),
    check("entity_versions_entity_type_not_blank", sql`length(trim(${table.entityType})) > 0`),
    check("entity_versions_source_not_blank", sql`length(trim(${table.source})) > 0`),
    check("entity_versions_version_positive", sql`${table.version} > 0`),
    check("entity_versions_diff_object", sql`jsonb_typeof(${table.diff}) = 'object'`)
  ]
);

export const payments = pgTable(
  "payments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "restrict" }),
    invoiceId: uuid("invoice_id").references(() => invoices.id, { onDelete: "set null" }),
    paymentMethod: paymentMethodEnum("payment_method").notNull(),
    amount: numeric("amount", { precision: 12, scale: 2 }).notNull(),
    isDesignDeposit: boolean("is_design_deposit").default(false).notNull(),
    reference: text("reference"),
    notes: text("notes"),
    odooPaymentId: text("odoo_payment_id"),
    alegraPaymentId: text("alegra_payment_id"),
    paidAt: timestamp("paid_at", { withTimezone: true }),
    ...timestamps
  },
  (table) => [
    index("payments_order_id_idx").on(table.orderId),
    index("payments_invoice_id_idx").on(table.invoiceId),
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
    entityType: text("entity_type"),
    entityId: uuid("entity_id"),
    source: text("source").notNull().default("supabase"),
    status: text("status").notNull().default("pending"),
    orderId: uuid("order_id").references(() => orders.id, { onDelete: "set null" }),
    payload: jsonb("payload").$type<Record<string, unknown>>().default(sql`'{}'::jsonb`).notNull(),
    processedAt: timestamp("processed_at", { withTimezone: true }),
    error: text("error"),
    errorMessage: text("error_message"),
    ...timestamps
  },
  (table) => [
    index("event_bus_event_type_idx").on(table.eventType),
    index("event_bus_order_id_idx").on(table.orderId),
    index("event_bus_entity_idx").on(table.entityType, table.entityId),
    index("event_bus_status_idx").on(table.status),
    index("event_bus_created_at_idx").on(table.createdAt),
    check("event_bus_source_not_blank", sql`length(trim(${table.source})) > 0`),
    check("event_bus_status_not_blank", sql`length(trim(${table.status})) > 0`),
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
    externalUrl: text("external_url"),
    lastSyncedAt: timestamp("last_synced_at", { withTimezone: true }),
    syncStatus: text("sync_status").notNull().default("pending"),
    metadata: jsonb("metadata").$type<Record<string, unknown>>().default(sql`'{}'::jsonb`).notNull(),
    ...timestamps
  },
  (table) => [
    unique("integration_map_provider_external_unique").on(table.provider, table.externalEntity, table.externalId),
    index("integration_map_internal_idx").on(table.internalEntity, table.internalId),
    index("integration_map_provider_idx").on(table.provider),
    index("integration_map_sync_status_idx").on(table.syncStatus),
    check("integration_map_internal_entity_not_blank", sql`length(trim(${table.internalEntity})) > 0`),
    check("integration_map_external_entity_not_blank", sql`length(trim(${table.externalEntity})) > 0`),
    check("integration_map_external_id_not_blank", sql`length(trim(${table.externalId})) > 0`),
    check("integration_map_sync_status_not_blank", sql`length(trim(${table.syncStatus})) > 0`),
    check("integration_map_metadata_object", sql`jsonb_typeof(${table.metadata}) = 'object'`)
  ]
);

export const customersRelations = relations(customers, ({ many }) => ({
  designCodes: many(designCodes),
  orders: many(orders),
  quotations: many(quotations),
  invoices: many(invoices),
  conversations: many(conversations)
}));

export const designCodesRelations = relations(designCodes, ({ one, many }) => ({
  customer: one(customers, {
    fields: [designCodes.customerId],
    references: [customers.id]
  }),
  orders: many(orders),
  designs: many(designs)
}));

export const ordersRelations = relations(orders, ({ one, many }) => ({
  customer: one(customers, {
    fields: [orders.customerId],
    references: [customers.id]
  }),
  quotation: one(quotations, {
    fields: [orders.quotationId],
    references: [quotations.id],
    relationName: "orders_primary_quotation"
  }),
  designCode: one(designCodes, {
    fields: [orders.designCodeId],
    references: [designCodes.id]
  }),
  items: many(orderItems),
  quotations: many(quotations, { relationName: "order_quotations" }),
  invoices: many(invoices),
  invoiceOrders: many(invoiceOrders),
  payments: many(payments),
  designs: many(designs),
  deliveries: many(deliveries),
  tasks: many(tasks),
  events: many(eventBus),
  conversations: many(conversations)
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, {
    fields: [orderItems.orderId],
    references: [orders.id]
  })
}));

export const quotationsRelations = relations(quotations, ({ one, many }) => ({
  customer: one(customers, {
    fields: [quotations.customerId],
    references: [customers.id]
  }),
  order: one(orders, {
    fields: [quotations.orderId],
    references: [orders.id],
    relationName: "order_quotations"
  }),
  primaryForOrders: many(orders, { relationName: "orders_primary_quotation" }),
  items: many(quotationItems),
  invoices: many(invoices)
}));

export const quotationItemsRelations = relations(quotationItems, ({ one }) => ({
  quotation: one(quotations, {
    fields: [quotationItems.quotationId],
    references: [quotations.id]
  })
}));

export const invoicesRelations = relations(invoices, ({ one, many }) => ({
  customer: one(customers, {
    fields: [invoices.customerId],
    references: [customers.id]
  }),
  order: one(orders, {
    fields: [invoices.orderId],
    references: [orders.id]
  }),
  quotation: one(quotations, {
    fields: [invoices.quotationId],
    references: [quotations.id]
  }),
  invoiceOrders: many(invoiceOrders),
  payments: many(payments),
  creditNotes: many(creditNotes)
}));

export const invoiceOrdersRelations = relations(invoiceOrders, ({ one }) => ({
  invoice: one(invoices, {
    fields: [invoiceOrders.invoiceId],
    references: [invoices.id]
  }),
  order: one(orders, {
    fields: [invoiceOrders.orderId],
    references: [orders.id]
  })
}));

export const designsRelations = relations(designs, ({ one }) => ({
  designCode: one(designCodes, {
    fields: [designs.designCodeId],
    references: [designCodes.id]
  }),
  order: one(orders, {
    fields: [designs.orderId],
    references: [orders.id]
  })
}));

export const creditNotesRelations = relations(creditNotes, ({ one }) => ({
  invoice: one(invoices, {
    fields: [creditNotes.invoiceId],
    references: [invoices.id]
  })
}));

export const deliveriesRelations = relations(deliveries, ({ one }) => ({
  order: one(orders, {
    fields: [deliveries.orderId],
    references: [orders.id]
  })
}));

export const tasksRelations = relations(tasks, ({ one }) => ({
  order: one(orders, {
    fields: [tasks.orderId],
    references: [orders.id]
  })
}));

export const paymentsRelations = relations(payments, ({ one }) => ({
  order: one(orders, {
    fields: [payments.orderId],
    references: [orders.id]
  }),
  invoice: one(invoices, {
    fields: [payments.invoiceId],
    references: [invoices.id]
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

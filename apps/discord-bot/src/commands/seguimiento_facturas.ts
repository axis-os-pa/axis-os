import crypto from "node:crypto";
import {
  ActionRowBuilder,
  ChatInputCommandInteraction,
  Interaction,
  SlashCommandBuilder,
  StringSelectMenuBuilder
} from "discord.js";
import type { BotConfig } from "../config.js";
import {
  executeInvoiceAction,
  executeQuotationAction,
  getFiscalPendingOperations,
  lookupActiveInvoices,
  lookupQuotations,
  runOrderQuery
} from "../services/n8n.js";
import {
  INVOICE_SELECTION_COMMANDS,
  ORDER_QUERY_COMMANDS,
  QUOTATION_SELECTION_COMMANDS,
  type FiscalPendingPayload,
  type InvoiceActionPayload,
  type InvoiceSelectionCommand,
  type PaymentMethod,
  type QuotationSelectionCommand
} from "../types/ops.js";

const CUSTOM_ID_PREFIX = "axis_ops";
const PENDING_TTL_MS = 10 * 60 * 1000;

type PendingInvoiceAction = {
  command: InvoiceSelectionCommand;
  createdAt: number;
  paymentAmount?: number;
  paymentMethod?: PaymentMethod;
  sendChannel?: "whatsapp" | "email" | "both";
  userId: string;
  discord: {
    channel_id: string;
    guild_id: string | null;
    user_id: string;
    username: string;
  };
};

type PendingQuotationAction = {
  command: QuotationSelectionCommand;
  createdAt: number;
  invoicePlanMode?: "single" | "split_two";
  splitATotal?: number;
  splitBTotal?: number;
  reason?: string;
  sendChannel?: "whatsapp" | "email" | "both";
  userId: string;
  discord: {
    channel_id: string;
    guild_id: string | null;
    user_id: string;
    username: string;
  };
};

const pendingInvoiceActions = new Map<string, PendingInvoiceAction>();
const pendingQuotationActions = new Map<string, PendingQuotationAction>();

function cleanupPendingActions() {
  const limit = Date.now() - PENDING_TTL_MS;
  for (const [key, value] of pendingInvoiceActions.entries()) {
    if (value.createdAt < limit) pendingInvoiceActions.delete(key);
  }
  for (const [key, value] of pendingQuotationActions.entries()) {
    if (value.createdAt < limit) pendingQuotationActions.delete(key);
  }
}

function customId(action: string, token: string) {
  return `${CUSTOM_ID_PREFIX}:${action}:${token}`;
}

function parseCustomId(id: string) {
  const [prefix, action, token] = id.split(":");
  if (prefix !== CUSTOM_ID_PREFIX || !action || !token) return null;
  return { action, token };
}

function isInvoiceSelectionCommand(command: string): command is InvoiceSelectionCommand {
  return (INVOICE_SELECTION_COMMANDS as readonly string[]).includes(command);
}

function isOrderQueryCommand(command: string): command is (typeof ORDER_QUERY_COMMANDS)[number] {
  return (ORDER_QUERY_COMMANDS as readonly string[]).includes(command);
}

function isQuotationSelectionCommand(command: string): command is QuotationSelectionCommand {
  return (QUOTATION_SELECTION_COMMANDS as readonly string[]).includes(command);
}

function formatMoney(value: number | string | undefined) {
  if (value === undefined || value === null) return "-";
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return String(value);
  return `$${parsed.toFixed(2)}`;
}

function invoiceLabel(invoice: {
  id: string;
  invoice_number?: string;
  status?: string;
  total?: number | string;
  balance?: number | string;
}) {
  const number = invoice.invoice_number?.trim() || invoice.id.slice(0, 8);
  const balance = formatMoney(invoice.balance);
  const total = formatMoney(invoice.total);
  return `${number} | saldo ${balance} | total ${total}`.slice(0, 100);
}

function quotationLabel(quotation: {
  id: string;
  quotation_number?: string;
  status?: string;
  total_amount?: number | string;
}) {
  const number = quotation.quotation_number?.trim() || quotation.id.slice(0, 8);
  const total = formatMoney(quotation.total_amount);
  return `${number} | ${quotation.status ?? "-"} | total ${total}`.slice(0, 100);
}

function discordPayload(interaction: ChatInputCommandInteraction | Interaction) {
  return {
    channel_id: interaction.channelId ?? "",
    guild_id: interaction.guildId,
    user_id: interaction.user.id,
    username: interaction.user.username
  };
}

function withPhoneAndInvoice(command: SlashCommandBuilder, description: string) {
  command.setDescription(description);
  command.addStringOption((option) =>
    option.setName("telefono").setDescription("Telefono del cliente, ejemplo 6123-4567").setRequired(true)
  );
  command.addStringOption((option) =>
    option
      .setName("factura")
      .setDescription("Opcional: AX-000015-A, AX-000015 o ID interno")
      .setRequired(false)
  );
  return command;
}

export const abonoCommand = new SlashCommandBuilder()
  .setName("abono")
  .setDescription("Registrar abono en una factura activa")
  .addStringOption((option) =>
    option.setName("telefono").setDescription("Telefono del cliente, ejemplo 6123-4567").setRequired(true)
  )
  .addNumberOption((option) =>
    option.setName("monto").setDescription("Monto a registrar").setRequired(true).setMinValue(0.01).setMaxValue(1000000)
  )
  .addStringOption((option) =>
    option
      .setName("metodo")
      .setDescription("Metodo de pago")
      .setRequired(true)
      .addChoices(
        { name: "Tarjeta debito", value: "tarjeta_debito" },
        { name: "Tarjeta credito", value: "tarjeta_credito" },
        { name: "Efectivo", value: "efectivo" },
        { name: "Cheque", value: "cheque" },
        { name: "Yappy", value: "yappy" },
        { name: "Pagalo facil", value: "pagalo_facil" },
        { name: "Transferencia bancaria", value: "transferencia_bancaria" },
        { name: "Tarjeta", value: "tarjeta" },
        { name: "POS", value: "pos" },
        { name: "Stripe", value: "stripe" },
        { name: "Contra entrega", value: "contra_entrega" }
      )
  )
  .addStringOption((option) =>
    option.setName("factura").setDescription("Opcional: AX-000015-A, AX-000015 o ID interno").setRequired(false)
  );

export const depositoDisenoCommand = withPhoneAndInvoice(
  new SlashCommandBuilder().setName("deposito_diseno"),
  "Registrar deposito de diseno (monto fijo)"
).addStringOption((option) =>
  option
    .setName("metodo")
    .setDescription("Metodo de pago (opcional)")
    .setRequired(false)
    .addChoices(
      { name: "Yappy", value: "yappy" },
      { name: "Efectivo", value: "efectivo" },
      { name: "Transferencia bancaria", value: "transferencia_bancaria" },
      { name: "Tarjeta", value: "tarjeta" }
    )
);

export const cancelacionCommand = withPhoneAndInvoice(new SlashCommandBuilder().setName("cancelacion"), "Cancelar factura activa");
export const aprobadoCommand = withPhoneAndInvoice(new SlashCommandBuilder().setName("aprobado"), "Marcar orden aprobada");
export const ordenOkCommand = withPhoneAndInvoice(
  new SlashCommandBuilder().setName("orden_ok"),
  "Marcar orden lista para produccion"
);
export const impresoCommand = withPhoneAndInvoice(new SlashCommandBuilder().setName("impreso"), "Marcar orden en impresion");
export const pasarCosturaCommand = withPhoneAndInvoice(
  new SlashCommandBuilder().setName("pasar_costura"),
  "Pasar orden a costura"
);
export const completoCommand = withPhoneAndInvoice(
  new SlashCommandBuilder().setName("completo"),
  "Marcar orden lista para entrega"
);
export const enviadoCommand = withPhoneAndInvoice(new SlashCommandBuilder().setName("enviado"), "Marcar orden como enviada");
export const entregadoCommand = withPhoneAndInvoice(
  new SlashCommandBuilder().setName("entregado"),
  "Marcar orden como entregada"
);
export const estadoOrdenCommand = withPhoneAndInvoice(
  new SlashCommandBuilder().setName("estado_orden"),
  "Consultar estado de orden por factura"
);
export const enviarFacturaCommand = new SlashCommandBuilder()
  .setName("enviar_factura")
  .setDescription("Enviar factura por canal")
  .addStringOption((option) =>
    option
      .setName("canal")
      .setDescription("Canal de envio")
      .setRequired(true)
      .addChoices(
        { name: "WhatsApp", value: "whatsapp" },
        { name: "E-mail", value: "email" },
        { name: "Ambos", value: "both" }
      )
  )
  .addStringOption((option) =>
    option.setName("factura").setDescription("Numero de factura (AX-000015-A) o ID interno").setRequired(false)
  )
  .addStringOption((option) =>
    option.setName("telefono").setDescription("Telefono para listar facturas ligadas al contacto").setRequired(false)
  );

export const crearFacturaCommand = new SlashCommandBuilder()
  .setName("crear_factura")
  .setDescription("Convertir cotizacion a factura")
  .addStringOption((option) =>
    option.setName("numero_cotizacion").setDescription("Numero, ejemplo Q-000015").setRequired(false)
  )
  .addStringOption((option) =>
    option.setName("telefono").setDescription("Telefono para listar cotizaciones del contacto").setRequired(false)
  )
  .addStringOption((option) =>
    option
      .setName("modo")
      .setDescription("Factura unica o split A/B")
      .setRequired(false)
      .addChoices(
        { name: "Single", value: "single" },
        { name: "Split A/B", value: "split_two" }
      )
  )
  .addNumberOption((option) =>
    option.setName("monto_a").setDescription("Monto factura A (si split)").setRequired(false).setMinValue(0.01)
  )
  .addNumberOption((option) =>
    option.setName("monto_b").setDescription("Monto factura B (si split)").setRequired(false).setMinValue(0.01)
  );

export const descartarCotizacionCommand = new SlashCommandBuilder()
  .setName("descartar_cotizacion")
  .setDescription("Descartar cotizacion")
  .addStringOption((option) =>
    option.setName("numero_cotizacion").setDescription("Numero, ejemplo Q-000015").setRequired(false)
  )
  .addStringOption((option) =>
    option.setName("telefono").setDescription("Telefono para listar cotizaciones del contacto").setRequired(false)
  )
  .addStringOption((option) => option.setName("motivo").setDescription("Motivo de descarte").setRequired(false));

export const recuperarCotizacionCommand = new SlashCommandBuilder()
  .setName("recuperar_cotizacion")
  .setDescription("Recuperar cotizacion descartada")
  .addStringOption((option) =>
    option.setName("numero_cotizacion").setDescription("Numero, ejemplo Q-000015").setRequired(false)
  )
  .addStringOption((option) =>
    option.setName("telefono").setDescription("Telefono para listar cotizaciones del contacto").setRequired(false)
  );

export const enviarCotizacionCommand = new SlashCommandBuilder()
  .setName("enviar_cotizacion")
  .setDescription("Enviar cotizacion por canal")
  .addStringOption((option) =>
    option.setName("numero_cotizacion").setDescription("Numero, ejemplo Q-000015").setRequired(false)
  )
  .addStringOption((option) =>
    option.setName("telefono").setDescription("Telefono para listar cotizaciones del contacto").setRequired(false)
  )
  .addStringOption((option) =>
    option
      .setName("canal")
      .setDescription("Canal de envio")
      .setRequired(false)
      .addChoices(
        { name: "WhatsApp", value: "whatsapp" },
        { name: "E-mail", value: "email" },
        { name: "Ambos", value: "both" }
      )
  );

export const operacionesFiscalesPendientesCommand = new SlashCommandBuilder()
  .setName("operaciones_fiscales_pendientes")
  .setDescription("Ver listado de operaciones fiscales pendientes (Odoo/Alegra)");
export const pendienteFiscalCommand = new SlashCommandBuilder()
  .setName("pendiente_fiscal")
  .setDescription("Alias corto de operaciones fiscales pendientes");

export const pendientesCommand = new SlashCommandBuilder().setName("pendientes").setDescription("Ver ordenes pendientes");
export const entregasHoyCommand = new SlashCommandBuilder().setName("entregas_hoy").setDescription("Ver entregas de hoy");
export const entregasMananaCommand = new SlashCommandBuilder()
  .setName("entregas_manana")
  .setDescription("Ver entregas de manana");
export const atrasadosCommand = new SlashCommandBuilder().setName("atrasados").setDescription("Ver ordenes atrasadas");
export const urgentesCommand = new SlashCommandBuilder().setName("urgentes").setDescription("Ver ordenes urgentes");

export const seguimientoCommands = [
  abonoCommand,
  depositoDisenoCommand,
  cancelacionCommand,
  aprobadoCommand,
  ordenOkCommand,
  impresoCommand,
  pasarCosturaCommand,
  completoCommand,
  enviadoCommand,
  entregadoCommand,
  estadoOrdenCommand,
  enviarFacturaCommand,
  crearFacturaCommand,
  descartarCotizacionCommand,
  recuperarCotizacionCommand,
  enviarCotizacionCommand,
  operacionesFiscalesPendientesCommand,
  pendienteFiscalCommand,
  pendientesCommand,
  entregasHoyCommand,
  entregasMananaCommand,
  atrasadosCommand,
  urgentesCommand
];

async function executeAction(
  command: InvoiceSelectionCommand,
  invoiceId: string,
  config: BotConfig,
  interaction: ChatInputCommandInteraction | Interaction,
  extra?: { paymentAmount?: number; paymentMethod?: PaymentMethod; sendChannel?: "whatsapp" | "email" | "both" }
) {
  const payload: InvoiceActionPayload = {
    command,
    discord: discordPayload(interaction),
    invoice: { id: invoiceId },
    source: "discord"
  };
  if (extra?.paymentAmount !== undefined || extra?.paymentMethod) {
    payload.payment = { amount: extra.paymentAmount, method: extra.paymentMethod };
  }
  if (extra?.sendChannel) payload.send = { channel: extra.sendChannel };
  return executeInvoiceAction({
    payload,
    timeoutMs: config.n8nWebhookTimeoutMs,
    url: config.n8nInvoiceActionWebhookUrl
  });
}

function matchesInvoice(input: string, invoice: { id: string; invoice_number?: string }) {
  const normalized = input.trim().toLowerCase();
  return invoice.id.toLowerCase() === normalized || invoice.invoice_number?.trim().toLowerCase() === normalized;
}

function matchesQuotation(input: string, quotation: { id: string; quotation_number?: string }) {
  const normalized = input.trim().toLowerCase();
  return quotation.id.toLowerCase() === normalized || quotation.quotation_number?.trim().toLowerCase() === normalized;
}

function buildOrderQuerySummary(command: (typeof ORDER_QUERY_COMMANDS)[number], rows: Array<Record<string, unknown>>) {
  if (rows.length === 0) return `No hay resultados para /${command}.`;
  const lines = [`/${command}: ${rows.length} resultado(s).`];
  for (const row of rows.slice(0, 20)) {
    const orderNumber = typeof row.order_number === "string" ? row.order_number : "ORD-?";
    const status = typeof row.status === "string" ? row.status : "-";
    const invoiceNumber = typeof row.invoice_number === "string" ? row.invoice_number : "-";
    const customer = typeof row.customer_name === "string" ? row.customer_name : "-";
    const deliveryDate = typeof row.desired_delivery_date === "string" ? row.desired_delivery_date : "-";
    lines.push(`- ${orderNumber} | ${status} | Factura ${invoiceNumber} | ${customer} | entrega ${deliveryDate}`);
  }
  return lines.join("\n");
}

function buildFiscalSummary(rows: Array<Record<string, unknown>>) {
  if (rows.length === 0) return "No hay operaciones fiscales pendientes.";
  const lines = ["Operaciones fiscales pendientes:"];
  for (const row of rows.slice(0, 20)) {
    const kind = typeof row.kind === "string" ? row.kind : "operacion";
    const ref = typeof row.reference === "string" ? row.reference : "-";
    const customer = typeof row.customer_name === "string" ? row.customer_name : "-";
    const amount = typeof row.amount === "string" || typeof row.amount === "number" ? `$${row.amount}` : "-";
    lines.push(`- ${kind} | ${ref} | ${customer} | ${amount}`);
  }
  return lines.join("\n");
}

async function handleQuotationCommand(interaction: ChatInputCommandInteraction, config: BotConfig) {
  const command = interaction.commandName as QuotationSelectionCommand;
  const quotationNumber = interaction.options.getString("numero_cotizacion", false)?.trim();
  const phone = interaction.options.getString("telefono", false)?.trim();
  const reason = interaction.options.getString("motivo", false)?.trim();
  const sendChannel = interaction.options.getString("canal", false) as "whatsapp" | "email" | "both" | null;
  const invoicePlanMode =
    (interaction.options.getString("modo", false) as "single" | "split_two" | null) ?? "single";
  const splitATotal = interaction.options.getNumber("monto_a", false) ?? undefined;
  const splitBTotal = interaction.options.getNumber("monto_b", false) ?? undefined;

  if (!quotationNumber && !phone) {
    await interaction.reply({
      content: "Ingresa `numero_cotizacion` o `telefono` para buscar cotizaciones.",
      ephemeral: true
    });
    return true;
  }

  if (command === "crear_factura" && invoicePlanMode === "split_two" && (splitATotal === undefined || splitBTotal === undefined)) {
    await interaction.reply({
      content: "Para split A/B debes enviar `monto_a` y `monto_b`.",
      ephemeral: true
    });
    return true;
  }

  await interaction.deferReply({ ephemeral: true });

  try {
    const lookup = await lookupQuotations({
      payload: {
        command,
        customer: phone ? { phone } : undefined,
        quotation: quotationNumber ? { number: quotationNumber } : undefined,
        discord: discordPayload(interaction),
        source: "discord"
      },
      timeoutMs: config.n8nWebhookTimeoutMs,
      url: config.n8nQuotationLookupWebhookUrl
    });

    if (!lookup.ok) {
      await interaction.editReply(lookup.message ?? "No pude consultar cotizaciones.");
      return true;
    }

    const quotations = lookup.quotations ?? [];
    if (quotations.length === 0) {
      await interaction.editReply("No hay cotizaciones disponibles para esa busqueda.");
      return true;
    }

    if (quotationNumber) {
      const selected = quotations.find((q) => matchesQuotation(quotationNumber, q));
      if (!selected) {
        await interaction.editReply(`No encontre la cotizacion "${quotationNumber}" en los resultados.`);
        return true;
      }

      const action = await executeQuotationAction({
        payload: {
          command,
          discord: discordPayload(interaction),
          quotation: { id: selected.id },
          invoice_plan: command === "crear_factura" ? { mode: invoicePlanMode, split_a_total: splitATotal, split_b_total: splitBTotal } : undefined,
          send: command === "enviar_cotizacion" ? { channel: sendChannel ?? "whatsapp" } : undefined,
          reason,
          source: "discord"
        },
        timeoutMs: config.n8nWebhookTimeoutMs,
        url: config.n8nQuotationActionWebhookUrl
      });

      await interaction.editReply(action.message ?? "Operacion de cotizacion ejecutada.");
      return true;
    }

    if (quotations.length === 1) {
      const action = await executeQuotationAction({
        payload: {
          command,
          discord: discordPayload(interaction),
          quotation: { id: quotations[0].id },
          invoice_plan: command === "crear_factura" ? { mode: invoicePlanMode, split_a_total: splitATotal, split_b_total: splitBTotal } : undefined,
          send: command === "enviar_cotizacion" ? { channel: sendChannel ?? "whatsapp" } : undefined,
          reason,
          source: "discord"
        },
        timeoutMs: config.n8nWebhookTimeoutMs,
        url: config.n8nQuotationActionWebhookUrl
      });

      await interaction.editReply(action.message ?? "Operacion de cotizacion ejecutada.");
      return true;
    }

    cleanupPendingActions();
    const token = crypto.randomUUID().slice(0, 10);
    pendingQuotationActions.set(token, {
      command,
      createdAt: Date.now(),
      discord: discordPayload(interaction),
      invoicePlanMode,
      reason,
      sendChannel: sendChannel ?? undefined,
      splitATotal,
      splitBTotal,
      userId: interaction.user.id
    });

    const menu = new StringSelectMenuBuilder()
      .setCustomId(customId("quotation_select", token))
      .setPlaceholder("Selecciona la cotizacion")
      .addOptions(
        quotations.slice(0, 25).map((quotation) => ({
          description: `Estado ${quotation.status ?? "-"} | total ${formatMoney(quotation.total_amount)}`.slice(0, 100),
          label: quotationLabel(quotation),
          value: quotation.id
        }))
      );

    await interaction.editReply({
      components: [new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(menu)],
      content: `Selecciona la cotizacion para /${command}.`
    });

    return true;
  } catch (error) {
    console.error(`Fallo ${command} en n8n.`, error);
    await interaction.editReply("No se pudo procesar la cotizacion. Revisa logs de n8n.");
    return true;
  }
}

export async function handleSeguimientoCommand(interaction: ChatInputCommandInteraction, config: BotConfig) {
  const command = interaction.commandName;

  if (command === "operaciones_fiscales_pendientes" || command === "pendiente_fiscal") {
    await interaction.deferReply({ ephemeral: true });
    try {
      const response = await getFiscalPendingOperations({
        payload: {
          command: "operaciones_fiscales_pendientes",
          discord: discordPayload(interaction),
          source: "discord"
        } satisfies FiscalPendingPayload,
        timeoutMs: config.n8nWebhookTimeoutMs,
        url: config.n8nFiscalPendingWebhookUrl
      });

      if (!response.ok) {
        await interaction.editReply(response.message ?? "No se pudo consultar operaciones fiscales pendientes.");
        return true;
      }

      const rows = Array.isArray(response.rows) ? response.rows : [];
      await interaction.editReply(response.summary ?? buildFiscalSummary(rows));
      return true;
    } catch (error) {
      console.error("Fallo consulta fiscal pendiente en n8n.", error);
      await interaction.editReply("No se pudo consultar operaciones fiscales pendientes. Revisa logs de n8n.");
      return true;
    }
  }

  if (isOrderQueryCommand(command)) {
    await interaction.deferReply({ ephemeral: true });
    try {
      const response = await runOrderQuery({
        payload: {
          command,
          discord: discordPayload(interaction),
          source: "discord"
        },
        timeoutMs: config.n8nWebhookTimeoutMs,
        url: config.n8nOrderQueryWebhookUrl
      });

      if (!response.ok) {
        await interaction.editReply(response.message ?? "No se pudo ejecutar la consulta.");
        return true;
      }

      const rows = Array.isArray(response.rows) ? response.rows : [];
      await interaction.editReply(response.summary ?? buildOrderQuerySummary(command, rows));
      return true;
    } catch (error) {
      console.error(`Fallo ${command} en n8n.`, error);
      await interaction.editReply("No se pudo ejecutar la consulta. Revisa logs de n8n.");
      return true;
    }
  }

  if (isQuotationSelectionCommand(command)) {
    return handleQuotationCommand(interaction, config);
  }

  if (!isInvoiceSelectionCommand(command)) return false;

  const invoiceInput = interaction.options.getString("factura", false)?.trim();
  const phone = interaction.options.getString("telefono", false)?.trim();
  const paymentAmount = command === "abono" ? interaction.options.getNumber("monto", true) : undefined;
  const paymentMethod = (command === "abono" || command === "deposito_diseno"
    ? interaction.options.getString("metodo", false)
    : undefined) as PaymentMethod | undefined;
  const sendChannel =
    command === "enviar_factura"
      ? (interaction.options.getString("canal", true) as "whatsapp" | "email" | "both")
      : undefined;

  if (command !== "enviar_factura" && !phone) {
    await interaction.reply({
      content: "El telefono es requerido para este comando.",
      ephemeral: true
    });
    return true;
  }

  if (command === "enviar_factura" && !phone && !invoiceInput) {
    await interaction.reply({
      content: "Ingresa `factura` o `telefono` para buscar facturas.",
      ephemeral: true
    });
    return true;
  }

  await interaction.deferReply({ ephemeral: true });

  try {
    const lookup = await lookupActiveInvoices({
      payload: {
        command,
        customer: phone ? { phone } : undefined,
        invoice: invoiceInput ? { number: invoiceInput } : undefined,
        discord: discordPayload(interaction),
        source: "discord"
      },
      timeoutMs: config.n8nWebhookTimeoutMs,
      url: config.n8nInvoiceLookupWebhookUrl
    });

    if (!lookup.ok) {
      await interaction.editReply(lookup.message ?? "No pude consultar facturas activas.");
      return true;
    }

    const invoices = lookup.invoices ?? [];
    if (invoices.length === 0) {
      await interaction.editReply("No hay facturas activas para esa busqueda.");
      return true;
    }

    if (invoiceInput) {
      const selected = invoices.find((invoice) => matchesInvoice(invoiceInput, invoice));
      if (!selected) {
        await interaction.editReply(`No encontre la factura "${invoiceInput}" en los resultados activos.`);
        return true;
      }
      const result = await executeAction(command, selected.id, config, interaction, { paymentAmount, paymentMethod, sendChannel });
      await interaction.editReply(result.message ?? "Operacion ejecutada.");
      return true;
    }

    if (invoices.length === 1) {
      const result = await executeAction(command, invoices[0].id, config, interaction, {
        paymentAmount,
        paymentMethod,
        sendChannel
      });
      await interaction.editReply(result.message ?? "Operacion ejecutada.");
      return true;
    }

    cleanupPendingActions();
    const token = crypto.randomUUID().slice(0, 10);
    pendingInvoiceActions.set(token, {
      command,
      createdAt: Date.now(),
      discord: discordPayload(interaction),
      paymentAmount: paymentAmount ?? undefined,
      paymentMethod,
      sendChannel,
      userId: interaction.user.id
    });

    const menu = new StringSelectMenuBuilder()
      .setCustomId(customId("invoice_select", token))
      .setPlaceholder("Selecciona la factura")
      .addOptions(
        invoices.slice(0, 25).map((invoice) => ({
          description: `Estado ${invoice.status ?? "-"} | saldo ${formatMoney(invoice.balance)}`.slice(0, 100),
          label: invoiceLabel(invoice),
          value: invoice.id
        }))
      );

    const customerName = lookup.customer?.customer_name ?? lookup.customer?.contact_name ?? "-";
    await interaction.editReply({
      components: [new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(menu)],
      content: `Cliente: ${customerName}\nSelecciona una factura para /${command}.`
    });
    return true;
  } catch (error) {
    console.error(`Fallo ${command} en n8n.`, error);
    await interaction.editReply("No se pudo procesar el comando. Revisa logs de n8n.");
    return true;
  }
}

export async function handleSeguimientoInteraction(interaction: Interaction, config: BotConfig) {
  if (!interaction.isStringSelectMenu()) return false;

  const parsed = parseCustomId(interaction.customId);
  if (!parsed) return false;

  cleanupPendingActions();

  if (parsed.action === "invoice_select") {
    const pending = pendingInvoiceActions.get(parsed.token);
    if (!pending) {
      await interaction.reply({ content: "La seleccion expiro. Ejecuta el comando otra vez.", ephemeral: true });
      return true;
    }

    if (pending.userId !== interaction.user.id) {
      await interaction.reply({ content: "Solo quien inicio el comando puede seleccionar la factura.", ephemeral: true });
      return true;
    }

    const invoiceId = interaction.values[0];
    pendingInvoiceActions.delete(parsed.token);

    try {
      const response = await executeInvoiceAction({
        payload: {
          command: pending.command,
          discord: pending.discord,
          invoice: { id: invoiceId },
          payment:
            pending.paymentAmount !== undefined || pending.paymentMethod
              ? { amount: pending.paymentAmount, method: pending.paymentMethod }
              : undefined,
          send: pending.sendChannel ? { channel: pending.sendChannel } : undefined,
          source: "discord"
        },
        timeoutMs: config.n8nWebhookTimeoutMs,
        url: config.n8nInvoiceActionWebhookUrl
      });

      await interaction.update({ components: [], content: response.message ?? "Operacion ejecutada." });
      return true;
    } catch (error) {
      console.error("Fallo ejecutando accion de factura.", error);
      await interaction.update({ components: [], content: "No se pudo ejecutar la accion. Revisa logs de n8n." });
      return true;
    }
  }

  if (parsed.action === "quotation_select") {
    const pending = pendingQuotationActions.get(parsed.token);
    if (!pending) {
      await interaction.reply({ content: "La seleccion expiro. Ejecuta el comando otra vez.", ephemeral: true });
      return true;
    }

    if (pending.userId !== interaction.user.id) {
      await interaction.reply({ content: "Solo quien inicio el comando puede seleccionar la cotizacion.", ephemeral: true });
      return true;
    }

    const quotationId = interaction.values[0];
    pendingQuotationActions.delete(parsed.token);

    try {
      const response = await executeQuotationAction({
        payload: {
          command: pending.command,
          discord: pending.discord,
          quotation: { id: quotationId },
          invoice_plan:
            pending.command === "crear_factura"
              ? {
                  mode: pending.invoicePlanMode ?? "single",
                  split_a_total: pending.splitATotal,
                  split_b_total: pending.splitBTotal
                }
              : undefined,
          send: pending.command === "enviar_cotizacion" ? { channel: pending.sendChannel ?? "whatsapp" } : undefined,
          reason: pending.reason,
          source: "discord"
        },
        timeoutMs: config.n8nWebhookTimeoutMs,
        url: config.n8nQuotationActionWebhookUrl
      });

      await interaction.update({ components: [], content: response.message ?? "Operacion ejecutada." });
      return true;
    } catch (error) {
      console.error("Fallo ejecutando accion de cotizacion.", error);
      await interaction.update({ components: [], content: "No se pudo ejecutar la accion. Revisa logs de n8n." });
      return true;
    }
  }

  return false;
}

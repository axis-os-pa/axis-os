import crypto from "node:crypto";
import {
  ActionRowBuilder,
  ChatInputCommandInteraction,
  Interaction,
  SlashCommandBuilder,
  StringSelectMenuBuilder
} from "discord.js";
import type { BotConfig } from "../config.js";
import { executeInvoiceAction, lookupActiveInvoices, runOrderQuery } from "../services/n8n.js";
import {
  INVOICE_SELECTION_COMMANDS,
  ORDER_QUERY_COMMANDS,
  type InvoiceActionPayload,
  type InvoiceSelectionCommand,
  type PaymentMethod
} from "../types/ops.js";

const CUSTOM_ID_PREFIX = "axis_ops";
const PENDING_TTL_MS = 10 * 60 * 1000;

type PendingInvoiceAction = {
  command: InvoiceSelectionCommand;
  createdAt: number;
  paymentAmount?: number;
  paymentMethod?: PaymentMethod;
  userId: string;
  discord: {
    channel_id: string;
    guild_id: string | null;
    user_id: string;
    username: string;
  };
};

const pendingInvoiceActions = new Map<string, PendingInvoiceAction>();

function cleanupPendingActions() {
  const limit = Date.now() - PENDING_TTL_MS;
  for (const [key, value] of pendingInvoiceActions.entries()) {
    if (value.createdAt < limit) {
      pendingInvoiceActions.delete(key);
    }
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
    option
      .setName("monto")
      .setDescription("Monto a registrar")
      .setRequired(true)
      .setMinValue(0.01)
      .setMaxValue(1000000)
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
    option
      .setName("factura")
      .setDescription("Opcional: AX-000015-A, AX-000015 o ID interno")
      .setRequired(false)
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

export const cancelacionCommand = withPhoneAndInvoice(
  new SlashCommandBuilder().setName("cancelacion"),
  "Cancelar factura activa"
);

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
export const enviadoCommand = withPhoneAndInvoice(
  new SlashCommandBuilder().setName("enviado"),
  "Marcar orden como enviada"
);
export const entregadoCommand = withPhoneAndInvoice(
  new SlashCommandBuilder().setName("entregado"),
  "Marcar orden como entregada"
);
export const estadoOrdenCommand = withPhoneAndInvoice(
  new SlashCommandBuilder().setName("estado_orden"),
  "Consultar estado de orden por factura"
);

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
  extra?: { paymentAmount?: number; paymentMethod?: PaymentMethod }
) {
  const payload: InvoiceActionPayload = {
    command,
    discord: discordPayload(interaction),
    invoice: { id: invoiceId },
    source: "discord"
  };

  if (extra?.paymentAmount !== undefined || extra?.paymentMethod) {
    payload.payment = {
      amount: extra.paymentAmount,
      method: extra.paymentMethod
    };
  }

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

function buildOrderQuerySummary(command: (typeof ORDER_QUERY_COMMANDS)[number], rows: Array<Record<string, unknown>>) {
  if (rows.length === 0) {
    return `No hay resultados para /${command}.`;
  }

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

export async function handleSeguimientoCommand(interaction: ChatInputCommandInteraction, config: BotConfig) {
  const command = interaction.commandName;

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

  if (!isInvoiceSelectionCommand(command)) return false;

  const phone = interaction.options.getString("telefono", true).trim();
  const invoiceInput = interaction.options.getString("factura", false)?.trim();
  const paymentAmount = command === "abono" ? interaction.options.getNumber("monto", true) : undefined;
  const paymentMethod = (command === "abono" || command === "deposito_diseno"
    ? interaction.options.getString("metodo", false)
    : undefined) as PaymentMethod | undefined;

  await interaction.deferReply({ ephemeral: true });

  try {
    const lookup = await lookupActiveInvoices({
      payload: {
        command,
        customer: { phone },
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
      await interaction.editReply(`No hay facturas activas para ${phone}.`);
      return true;
    }

    if (invoiceInput) {
      const selected = invoices.find((invoice) => matchesInvoice(invoiceInput, invoice));
      if (!selected) {
        await interaction.editReply(`No encontre la factura "${invoiceInput}" dentro de las activas de ${phone}.`);
        return true;
      }

      const result = await executeAction(command, selected.id, config, interaction, { paymentAmount, paymentMethod });
      await interaction.editReply(result.message ?? "Operacion ejecutada.");
      return true;
    }

    if (invoices.length === 1) {
      const result = await executeAction(command, invoices[0].id, config, interaction, { paymentAmount, paymentMethod });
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
      content: `Cliente: ${customerName}\nTelefono: ${phone}\nSelecciona una factura activa para /${command}.`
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
  if (!parsed || parsed.action !== "invoice_select") return false;

  cleanupPendingActions();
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
            ? {
                amount: pending.paymentAmount,
                method: pending.paymentMethod
              }
            : undefined,
        source: "discord"
      },
      timeoutMs: config.n8nWebhookTimeoutMs,
      url: config.n8nInvoiceActionWebhookUrl
    });

    await interaction.update({
      components: [],
      content: response.message ?? "Operacion ejecutada."
    });
    return true;
  } catch (error) {
    console.error("Fallo ejecutando accion de factura.", error);
    await interaction.update({
      components: [],
      content: "No se pudo ejecutar la accion. Revisa logs de n8n."
    });
    return true;
  }
}

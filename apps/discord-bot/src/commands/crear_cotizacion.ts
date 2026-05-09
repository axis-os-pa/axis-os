import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ChatInputCommandInteraction,
  ComponentType,
  Interaction,
  ModalBuilder,
  SlashCommandBuilder,
  StringSelectMenuBuilder,
  TextInputBuilder,
  TextInputStyle,
  type Client,
  type MessageCreateOptions
} from "discord.js";
import type { BotConfig } from "../config.js";
import { createQuotation, lookupQuotationContact } from "../services/n8n.js";
import {
  addQuotationItem,
  consumePendingQuotationItem,
  createPendingQuotationItem,
  createQuotationSession,
  deleteQuotationSession,
  getQuotationSession,
  removeQuotationItem
} from "../state/quotationSessions.js";
import { MOCK_CATALOG, PRICE_TIERS, type CatalogItem, type CreateQuotationPayload } from "../types/quotation.js";

const CUSTOM_ID_PREFIX = "axis_quote";

export const crearCotizacionCommand = new SlashCommandBuilder()
  .setName("crear_cotizacion")
  .setDescription("Crear cotizacion AXIS con wizard interactivo")
  .addStringOption((option) =>
    option
      .setName("contacto")
      .setDescription("Telefono del contacto, por ejemplo 6123-4567")
      .setRequired(true)
  );

function customId(action: string, ...parts: string[]) {
  return [CUSTOM_ID_PREFIX, action, ...parts].join(":");
}

function parseCustomId(id: string) {
  const [prefix, action, ...parts] = id.split(":");
  if (prefix !== CUSTOM_ID_PREFIX || !action) return null;
  return { action, parts };
}

function isAllowedChannel(channelId: string, config: BotConfig) {
  const allowedChannels = [config.discordTestChannelId, config.discordQuotationsChannelId].filter(Boolean);
  return allowedChannels.length === 0 || allowedChannels.includes(channelId);
}

function customerLabel(sessionId: string) {
  const session = getQuotationSession(sessionId);
  if (!session) return "Sesion no encontrada.";

  return [
    `Cliente: ${session.customer.customerName}`,
    session.customer.contactName ? `Contacto: ${session.customer.contactName}` : undefined,
    `Telefono: ${session.customer.phone}`,
    `Items: ${session.items.length}`
  ]
    .filter(Boolean)
    .join("\n");
}

function summaryText(sessionId: string) {
  const session = getQuotationSession(sessionId);
  if (!session) return "Sesion no encontrada o expirada.";

  const lines = [
    "Resumen de cotizacion",
    "",
    `Cliente: ${session.customer.customerName}`,
    session.customer.contactName ? `Contacto: ${session.customer.contactName}` : undefined,
    `Telefono: ${session.customer.phone}`,
    "",
    "Items:"
  ].filter(Boolean) as string[];

  if (session.items.length === 0) {
    lines.push("- Sin items todavia.");
  } else {
    session.items.forEach((item, index) => {
      const notes = item.notes ? ` | ${item.notes}` : "";
      lines.push(`${index + 1}. ${item.name} x ${item.quantity} | Tier ${item.priceTier}${notes}`);
    });
  }

  return lines.join("\n");
}

function wizardRows(sessionId: string) {
  const session = getQuotationSession(sessionId);
  const canConfirm = Boolean(session && session.items.length > 0);
  const canRemove = Boolean(session && session.items.length > 0);

  const primary = new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder()
      .setCustomId(customId("add_product", sessionId))
      .setLabel("Agregar producto")
      .setStyle(ButtonStyle.Primary),
    new ButtonBuilder()
      .setCustomId(customId("summary", sessionId))
      .setLabel("Ver resumen")
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId(customId("cancel", sessionId))
      .setLabel("Cancelar")
      .setStyle(ButtonStyle.Danger)
  );

  const secondary = new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder()
      .setCustomId(customId("remove_item", sessionId))
      .setDisabled(!canRemove)
      .setLabel("Eliminar item")
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId(customId("confirm", sessionId))
      .setDisabled(!canConfirm)
      .setLabel("Confirmar")
      .setStyle(ButtonStyle.Success)
  );

  return [primary, secondary];
}

function catalogRow(sessionId: string) {
  return new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(
    new StringSelectMenuBuilder()
      .setCustomId(customId("select_product", sessionId))
      .setPlaceholder("Seleccionar producto o servicio")
      .addOptions(
        MOCK_CATALOG.map((item) => ({
          description: item.type === "service" ? "Servicio" : "Producto",
          label: item.name,
          value: item.id
        }))
      )
  );
}

function tierRow(sessionId: string, pendingItemId: string) {
  return new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(
    new StringSelectMenuBuilder()
      .setCustomId(customId("select_tier", sessionId, pendingItemId))
      .setPlaceholder("Seleccionar tier de precio")
      .addOptions(PRICE_TIERS.map((tier) => ({ label: tier, value: tier })))
  );
}

function removeItemRow(sessionId: string) {
  const session = getQuotationSession(sessionId);
  if (!session || session.items.length === 0) return [];

  return [
    new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(
      new StringSelectMenuBuilder()
        .setCustomId(customId("select_remove_item", sessionId))
        .setPlaceholder("Seleccionar item a eliminar")
        .addOptions(
          session.items.slice(0, 25).map((item, index) => ({
            description: `Cantidad ${item.quantity} | Tier ${item.priceTier}`,
            label: `${index + 1}. ${item.name}`.slice(0, 100),
            value: item.id
          }))
        )
    )
  ];
}

function findCatalogItem(productId: string): CatalogItem | undefined {
  return MOCK_CATALOG.find((item) => item.id === productId);
}

async function logTechnicalError(client: Client, config: BotConfig, message: string, error?: unknown) {
  console.error(message, error);

  if (!config.discordLogsChannelId) return;

  try {
    const channel = await client.channels.fetch(config.discordLogsChannelId);
    if (!channel || !channel.isTextBased() || !("send" in channel)) return;

    const errorMessage = error instanceof Error ? error.message : String(error ?? "sin detalle");
    await channel.send({
      content: [`AXIS bot error: ${message}`, `Detalle: ${errorMessage}`].join("\n").slice(0, 1900)
    } satisfies MessageCreateOptions);
  } catch (logError) {
    console.error("No se pudo enviar log a #logs-axis.", logError);
  }
}

function discordPayload(interaction: Interaction) {
  return {
    channel_id: interaction.channelId ?? "",
    guild_id: interaction.guildId,
    user_id: interaction.user.id,
    username: interaction.user.username
  };
}

function toCreateQuotationPayload(sessionId: string): CreateQuotationPayload | undefined {
  const session = getQuotationSession(sessionId);
  if (!session) return undefined;

  return {
    command: "crear_cotizacion",
    customer: {
      phone: session.contactPhone
    },
    discord: {
      channel_id: session.channelId,
      guild_id: session.guildId,
      user_id: session.userId,
      username: session.username
    },
    quotation: {
      items: session.items.map((item) => ({
        name: item.name,
        notes: item.notes,
        price_tier: item.priceTier,
        product_id: item.productId,
        quantity: item.quantity,
        type: item.type
      })),
      notes: session.notes
    },
    source: "discord"
  };
}

export async function handleCrearCotizacionCommand(
  interaction: ChatInputCommandInteraction,
  config: BotConfig
) {
  if (!isAllowedChannel(interaction.channelId, config)) {
    await interaction.reply({
      content: "Este comando solo esta habilitado en #axis-bot-test o #cotizaciones.",
      ephemeral: true
    });
    return;
  }

  const contacto = interaction.options.getString("contacto", true).trim();

  await interaction.deferReply({ ephemeral: true });

  try {
    const lookup = await lookupQuotationContact({
      payload: {
        command: "crear_cotizacion",
        customer: { phone: contacto },
        discord: discordPayload(interaction),
        source: "discord"
      },
      timeoutMs: config.n8nWebhookTimeoutMs,
      url: config.n8nQuotationContactLookupWebhookUrl
    });

    if (!lookup.ok || lookup.exists !== true) {
      await interaction.editReply(lookup.message ?? "No encontre ese contacto. Usa /crear_contacto primero.");
      return;
    }

    const session = createQuotationSession({
      channelId: interaction.channelId,
      contactPhone: contacto,
      customer: {
        contactName: lookup.customer.contact_name,
        customerName: lookup.customer.customer_name ?? lookup.customer.name ?? lookup.customer.phone ?? contacto,
        id: lookup.customer.id,
        phone: lookup.customer.phone ?? contacto
      },
      guildId: interaction.guildId,
      userId: interaction.user.id,
      username: interaction.user.username
    });

    await interaction.editReply({
      components: wizardRows(session.id),
      content: `Contacto encontrado.\n\n${customerLabel(session.id)}`
    });
  } catch (error) {
    await logTechnicalError(interaction.client, config, "Fallo contact lookup para /crear_cotizacion.", error);
    await interaction.editReply("No pude buscar el contacto en n8n. Revisa logs de n8n.");
  }
}

export async function handleCrearCotizacionInteraction(interaction: Interaction, config: BotConfig) {
  if (!interaction.isButton() && !interaction.isStringSelectMenu() && !interaction.isModalSubmit()) return false;

  const parsed = parseCustomId(interaction.customId);
  if (!parsed) return false;

  const [sessionId] = parsed.parts;
  const session = sessionId ? getQuotationSession(sessionId) : undefined;

  if (!session && parsed.action !== "qty_modal") {
    if (interaction.isRepliable()) {
      await interaction.reply({ content: "La sesion expiro. Ejecuta /crear_cotizacion otra vez.", ephemeral: true });
    }
    return true;
  }

  if (session && interaction.user.id !== session.userId) {
    await interaction.reply({ content: "Solo quien inicio esta cotizacion puede editarla.", ephemeral: true });
    return true;
  }

  if (interaction.isButton()) {
    if (parsed.action === "add_product") {
      await interaction.reply({
        components: [catalogRow(sessionId)],
        content: "Selecciona un producto o servicio.",
        ephemeral: true
      });
      return true;
    }

    if (parsed.action === "summary") {
      await interaction.reply({
        components: wizardRows(sessionId),
        content: summaryText(sessionId),
        ephemeral: true
      });
      return true;
    }

    if (parsed.action === "remove_item") {
      await interaction.reply({
        components: removeItemRow(sessionId),
        content: "Selecciona el item que quieres eliminar.",
        ephemeral: true
      });
      return true;
    }

    if (parsed.action === "cancel") {
      deleteQuotationSession(sessionId);
      await interaction.update({
        components: [],
        content: "Cotizacion cancelada. No se guardo nada."
      });
      return true;
    }

    if (parsed.action === "confirm") {
      const payload = toCreateQuotationPayload(sessionId);

      if (!payload || payload.quotation.items.length === 0) {
        await interaction.reply({ content: "Agrega al menos un item antes de confirmar.", ephemeral: true });
        return true;
      }

      await interaction.deferReply({ ephemeral: true });

      try {
        const response = await createQuotation({
          payload,
          timeoutMs: config.n8nWebhookTimeoutMs,
          url: config.n8nCreateQuotationWebhookUrl
        });

        if (!response.ok) {
          await interaction.editReply(response.message ?? "No se pudo crear la cotizacion. Revisa logs de n8n.");
          return true;
        }

        deleteQuotationSession(sessionId);
        await interaction.editReply(`✅ Cotizacion creada: ${response.quotation_number ?? response.quotation_id ?? "Q-XXXX"}`);
      } catch (error) {
        await logTechnicalError(interaction.client, config, "Fallo create quotation en n8n.", error);
        await interaction.editReply("No se pudo crear la cotizacion. Revisa logs de n8n.");
      }

      return true;
    }
  }

  if (interaction.isStringSelectMenu()) {
    if (parsed.action === "select_product") {
      const productId = interaction.values[0];
      const item = findCatalogItem(productId);

      if (!item) {
        await interaction.reply({ content: "Producto no encontrado en catalogo mock.", ephemeral: true });
        return true;
      }

      const modal = new ModalBuilder()
        .setCustomId(customId("qty_modal", sessionId, productId))
        .setTitle(`Cantidad - ${item.name}`.slice(0, 45));

      const quantity = new TextInputBuilder()
        .setCustomId("quantity")
        .setLabel("Cantidad")
        .setMinLength(1)
        .setRequired(true)
        .setStyle(TextInputStyle.Short);

      const notes = new TextInputBuilder()
        .setCustomId("notes")
        .setLabel("Observaciones del item")
        .setRequired(false)
        .setStyle(TextInputStyle.Paragraph);

      modal.addComponents(
        new ActionRowBuilder<TextInputBuilder>().addComponents(quantity),
        new ActionRowBuilder<TextInputBuilder>().addComponents(notes)
      );

      await interaction.showModal(modal);
      return true;
    }

    if (parsed.action === "select_tier") {
      const [, pendingItemId] = parsed.parts;
      const pendingItem = consumePendingQuotationItem(pendingItemId);
      const item = pendingItem ? findCatalogItem(pendingItem.productId) : undefined;
      const priceTier = interaction.values[0];

      if (!pendingItem || pendingItem.sessionId !== sessionId || !item || !PRICE_TIERS.includes(priceTier as (typeof PRICE_TIERS)[number])) {
        await interaction.reply({ content: "No pude agregar ese item. Intenta de nuevo.", ephemeral: true });
        return true;
      }

      addQuotationItem(sessionId, {
        name: item.name,
        notes: pendingItem.notes,
        priceTier: priceTier as (typeof PRICE_TIERS)[number],
        productId: item.id,
        quantity: pendingItem.quantity,
        type: item.type
      });

      await interaction.update({
        components: wizardRows(sessionId),
        content: `${item.name} agregado.\n\n${summaryText(sessionId)}`
      });
      return true;
    }

    if (parsed.action === "select_remove_item") {
      const itemId = interaction.values[0];
      removeQuotationItem(sessionId, itemId);

      await interaction.update({
        components: wizardRows(sessionId),
        content: `Item eliminado.\n\n${summaryText(sessionId)}`
      });
      return true;
    }
  }

  if (interaction.isModalSubmit() && parsed.action === "qty_modal") {
    const [, productId] = parsed.parts;
    const item = findCatalogItem(productId);
    const quantity = Number(interaction.fields.getTextInputValue("quantity"));
    const notes = interaction.fields.getTextInputValue("notes")?.trim() ?? "";

    if (!item || !Number.isInteger(quantity) || quantity <= 0) {
      await interaction.reply({ content: "La cantidad debe ser un numero entero mayor que cero.", ephemeral: true });
      return true;
    }

    const pendingItemId = createPendingQuotationItem({
      notes,
      productId,
      quantity,
      sessionId
    });

    await interaction.reply({
      components: [tierRow(sessionId, pendingItemId)],
      content: `Selecciona tier para ${item.name} x ${quantity}.`,
      ephemeral: true
    });
    return true;
  }

  return true;
}

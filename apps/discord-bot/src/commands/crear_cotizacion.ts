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
import { createQuotation, getCatalog, lookupQuotationContact } from "../services/n8n.js";
import {
  addQuotationItem,
  createQuotationSession,
  deleteQuotationSession,
  getQuotationSession,
  removeQuotationItem
} from "../state/quotationSessions.js";
import { PRICE_TIERS, type CatalogItem, type CreateQuotationPayload } from "../types/quotation.js";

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

function quantityTierRecommendation(tier: (typeof PRICE_TIERS)[number]) {
  if (tier === "D") return "Tier D recomendado para 1 prenda.";
  if (tier === "C") return "Tier C recomendado para 6-11 prendas.";
  if (tier === "B") return "Tier B recomendado para 12-50 prendas.";
  if (tier === "A") return "Tier A recomendado para 50-199 prendas.";
  if (tier === "S") return "Tier S recomendado para revendedor o 200+ prendas.";
  return "Tier SS recomendado para gratis, donacion o cortesia.";
}

function normalizeTierInput(rawTier: string): (typeof PRICE_TIERS)[number] | undefined {
  const normalized = rawTier
    .trim()
    .toUpperCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  const aliases: Record<string, (typeof PRICE_TIERS)[number]> = {
    REVENDEDOR: "S",
    RESELLER: "S",
    CORTESIA: "SS",
    DONACION: "SS",
    GRATIS: "SS"
  };

  if (PRICE_TIERS.includes(normalized as (typeof PRICE_TIERS)[number])) {
    return normalized as (typeof PRICE_TIERS)[number];
  }

  return aliases[normalized];
}

function quantityTierWarning(item: { priceTier: (typeof PRICE_TIERS)[number]; quantity: number; type: "product" | "service" }) {
  if (item.type !== "product") return undefined;

  if (item.priceTier === "D" && item.quantity !== 1) return quantityTierRecommendation(item.priceTier);
  if (item.priceTier === "C" && (item.quantity < 6 || item.quantity > 11)) return quantityTierRecommendation(item.priceTier);
  if (item.priceTier === "B" && (item.quantity < 12 || item.quantity > 50)) return quantityTierRecommendation(item.priceTier);
  if (item.priceTier === "A" && (item.quantity < 50 || item.quantity > 199)) return quantityTierRecommendation(item.priceTier);
  if (item.priceTier === "S" && item.quantity < 200) return quantityTierRecommendation(item.priceTier);
  if (item.priceTier === "SS") return quantityTierRecommendation(item.priceTier);

  return undefined;
}

function isAllowedChannel(channelId: string, config: BotConfig) {
  const allowedChannels = [config.discordTestChannelId, config.discordQuotationsChannelId].filter(Boolean);
  return allowedChannels.length === 0 || allowedChannels.includes(channelId);
}

async function customerLabel(sessionId: string) {
  const session = await getQuotationSession(sessionId);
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

async function summaryText(sessionId: string) {
  const session = await getQuotationSession(sessionId);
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
      const warning = quantityTierWarning(item);
      if (warning) lines.push(`   Aviso: ${warning}`);
    });
  }

  return lines.join("\n");
}

async function wizardRows(sessionId: string) {
  const session = await getQuotationSession(sessionId);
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

function catalogRow(sessionId: string, items: CatalogItem[]) {
  return new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(
    new StringSelectMenuBuilder()
      .setCustomId(customId("select_product", sessionId))
      .setPlaceholder("Seleccionar producto o servicio")
      .addOptions(
        items.slice(0, 25).map((item) => ({
          description: item.type === "service" ? "Servicio" : "Producto",
          label: item.name,
          value: item.id
        }))
      )
  );
}

async function removeItemRow(sessionId: string) {
  const session = await getQuotationSession(sessionId);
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

async function fetchCatalogItems(config: BotConfig) {
  const response = await getCatalog({
    timeoutMs: config.n8nWebhookTimeoutMs,
    url: config.n8nCatalogWebhookUrl
  });

  if (!response.ok) return [];
  return response.items;
}

async function findCatalogItem(config: BotConfig, productId: string): Promise<CatalogItem | undefined> {
  const items = await fetchCatalogItems(config);
  return items.find((item) => item.id === productId);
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

async function toCreateQuotationPayload(sessionId: string): Promise<CreateQuotationPayload | undefined> {
  const session = await getQuotationSession(sessionId);
  if (!session) return undefined;

  return {
    command: "crear_cotizacion",
    customer: {
      phone: session.customer.phone
    },
    discord: {
      channel_id: session.channelId,
      guild_id: session.guildId,
      user_id: session.userId,
      username: session.username
    },
    idempotency_key: [
      "discord",
      "create_quotation",
      session.guildId ?? "dm",
      session.channelId,
      session.userId,
      session.id
    ].join(":"),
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

    const session = await createQuotationSession({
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
      components: await wizardRows(session.id),
      content: `Contacto encontrado.\n\n${await customerLabel(session.id)}`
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
  const session = sessionId ? await getQuotationSession(sessionId) : undefined;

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
      const items = await fetchCatalogItems(config);

      if (items.length === 0) {
        await interaction.reply({
          content: "Catalogo no disponible. Revisa n8n/Supabase.",
          ephemeral: true
        });
        return true;
      }

      await interaction.reply({
        components: [catalogRow(sessionId, items)],
        content: "Selecciona un producto o servicio.",
        ephemeral: true
      });
      return true;
    }

    if (parsed.action === "summary") {
      await interaction.reply({
        components: await wizardRows(sessionId),
        content: await summaryText(sessionId),
        ephemeral: true
      });
      return true;
    }

    if (parsed.action === "remove_item") {
      await interaction.reply({
        components: await removeItemRow(sessionId),
        content: "Selecciona el item que quieres eliminar.",
        ephemeral: true
      });
      return true;
    }

    if (parsed.action === "cancel") {
      await deleteQuotationSession(sessionId);
      await interaction.update({
        components: [],
        content: "Cotizacion cancelada. No se guardo nada."
      });
      return true;
    }

    if (parsed.action === "confirm") {
      const payload = await toCreateQuotationPayload(sessionId);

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

        await deleteQuotationSession(sessionId);
        const total =
          response.total_amount !== undefined && response.total_amount !== null
            ? `\nTotal: $${Number(response.total_amount).toFixed(2)}`
            : "";
        const warningMessage = response.tier_warning_message ? `\nAviso: ${response.tier_warning_message}` : "";
        await interaction.editReply(
          `Cotizacion creada: ${response.quotation_number ?? response.quotation_id ?? "Q-XXXX"}${total}${warningMessage}`
        );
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
      const item = await findCatalogItem(config, productId);

      if (!item) {
        await interaction.reply({ content: "Producto no encontrado en catalogo SOT.", ephemeral: true });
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

      const priceTier = new TextInputBuilder()
        .setCustomId("price_tier")
        .setLabel("Tier de precio")
        .setMaxLength(16)
        .setMinLength(1)
        .setPlaceholder("D/C/B/A/S/SS o alias (revendedor, cortesia)")
        .setRequired(true)
        .setStyle(TextInputStyle.Short);

      modal.addComponents(
        new ActionRowBuilder<TextInputBuilder>().addComponents(quantity),
        new ActionRowBuilder<TextInputBuilder>().addComponents(priceTier)
      );

      await interaction.showModal(modal);
      return true;
    }

    if (parsed.action === "select_remove_item") {
      const itemId = interaction.values[0];
      await removeQuotationItem(sessionId, itemId);

      await interaction.update({
        components: await wizardRows(sessionId),
        content: `Item eliminado.\n\n${await summaryText(sessionId)}`
      });
      return true;
    }
  }

  if (interaction.isModalSubmit() && parsed.action === "qty_modal") {
    const [, productId] = parsed.parts;
    const item = await findCatalogItem(config, productId);
    const quantity = Number(interaction.fields.getTextInputValue("quantity"));
    const rawPriceTier = interaction.fields.getTextInputValue("price_tier");
    const priceTier = normalizeTierInput(rawPriceTier);

    if (!item || !Number.isInteger(quantity) || quantity <= 0) {
      await interaction.reply({ content: "La cantidad debe ser un numero entero mayor que cero.", ephemeral: true });
      return true;
    }

    const allowedPriceTiers = item?.allowedPriceTiers?.length ? item.allowedPriceTiers : PRICE_TIERS;

    if (!priceTier || !allowedPriceTiers.includes(priceTier)) {
      const invalid = rawPriceTier.trim() || "(vacio)";
      await interaction.reply({
        content: `Tier invalido: \"${invalid}\". Opciones: D, C, B, A, S o SS.`,
        ephemeral: true
      });
      return true;
    }

    await addQuotationItem(sessionId, {
      name: item.name,
      notes: "",
      priceTier,
      productId,
      quantity,
      type: item.type
    });

    const warning = quantityTierWarning({
      priceTier,
      quantity,
      type: item.type
    });

    await interaction.reply({
      components: await wizardRows(sessionId),
      content: `${item.name} agregado.${warning ? `\nAviso: ${warning}` : ""}\n\n${await summaryText(sessionId)}`,
      ephemeral: true
    });
    return true;
  }

  return true;
}

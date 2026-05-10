import { ChatInputCommandInteraction, SlashCommandBuilder } from "discord.js";
import type { BotConfig } from "../config.js";
import { createContact } from "../services/n8n.js";

export const crearContactoCommand = new SlashCommandBuilder()
  .setName("crear_contacto")
  .setDescription("Crear contacto AXIS en el SOT local")
  .addStringOption((option) =>
    option.setName("cliente").setDescription("Nombre del cliente o empresa").setRequired(true)
  )
  .addStringOption((option) =>
    option.setName("telefono").setDescription("Telefono del contacto, por ejemplo 6123-4567").setRequired(true)
  )
  .addStringOption((option) =>
    option.setName("contacto").setDescription("Nombre de la persona contacto").setRequired(false)
  )
  .addStringOption((option) =>
    option.setName("email").setDescription("Email del contacto").setRequired(false)
  )
  .addStringOption((option) =>
    option.setName("notas").setDescription("Notas internas").setRequired(false)
  );

function optionalOption(interaction: ChatInputCommandInteraction, name: string) {
  return interaction.options.getString(name, false)?.trim() || undefined;
}

export async function handleCrearContactoCommand(
  interaction: ChatInputCommandInteraction,
  config: BotConfig
) {
  const customerName = interaction.options.getString("cliente", true).trim();
  const phone = interaction.options.getString("telefono", true).trim();
  const contactName = optionalOption(interaction, "contacto") ?? customerName;
  const email = optionalOption(interaction, "email");
  const notes = optionalOption(interaction, "notas");

  await interaction.deferReply({ ephemeral: true });

  try {
    const response = await createContact({
      payload: {
        command: "crear_contacto",
        customer: {
          contact_name: contactName,
          customer_name: customerName,
          email,
          notes,
          phone
        },
        discord: {
          channel_id: interaction.channelId ?? "",
          guild_id: interaction.guildId,
          user_id: interaction.user.id,
          username: interaction.user.username
        },
        source: "discord"
      },
      timeoutMs: config.n8nWebhookTimeoutMs,
      url: config.n8nCreateContactWebhookUrl
    });

    if (!response.ok) {
      await interaction.editReply(response.message ?? "No se pudo crear el contacto. Revisa logs de n8n.");
      return;
    }

    await interaction.editReply(
      [
        response.created ? "Contacto creado en Supabase local." : "Contacto actualizado en Supabase local.",
        `Cliente: ${response.customer?.customer_name ?? customerName}`,
        `Contacto: ${response.customer?.contact_name ?? contactName}`,
        `Telefono: ${response.customer?.phone ?? phone}`
      ].join("\n")
    );
  } catch (error) {
    console.error("Fallo create contact en n8n.", error);
    await interaction.editReply("No se pudo crear el contacto. Revisa logs de n8n.");
  }
}

import { Client, Events, GatewayIntentBits } from "discord.js";
import { handleCrearContactoCommand } from "./commands/crear_contacto.js";
import { handleCrearCotizacionCommand, handleCrearCotizacionInteraction } from "./commands/crear_cotizacion.js";
import { handleSeguimientoCommand, handleSeguimientoInteraction } from "./commands/seguimiento_facturas.js";
import { loadConfig } from "./config.js";
import { initQuotationSessionStore } from "./state/quotationSessions.js";

const config = loadConfig();
await initQuotationSessionStore(config.redisUrl);

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

client.once(Events.ClientReady, (readyClient) => {
  console.log(`AXIS Discord bot listo como ${readyClient.user.tag}`);
});

client.on(Events.InteractionCreate, async (interaction) => {
  try {
    if (interaction.isChatInputCommand()) {
      if (interaction.commandName === "crear_contacto") {
        await handleCrearContactoCommand(interaction, config);
        return;
      }

      if (interaction.commandName === "crear_cotizacion") {
        await handleCrearCotizacionCommand(interaction, config);
        return;
      }

      if (await handleSeguimientoCommand(interaction, config)) {
        return;
      }

      await interaction.reply({
        content: "Comando AXIS no soportado por este MVP.",
        ephemeral: true
      });
      return;
    }

    if (await handleCrearCotizacionInteraction(interaction, config)) {
      return;
    }

    await handleSeguimientoInteraction(interaction, config);
  } catch (error) {
    console.error("Error manejando interaccion Discord.", error);

    if (interaction.isRepliable() && !interaction.replied && !interaction.deferred) {
      await interaction.reply({
        content: "Ocurrio un error interno en el bot. Revisa logs.",
        ephemeral: true
      });
    }
  }
});

await client.login(config.discordToken);

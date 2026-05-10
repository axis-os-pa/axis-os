import { REST, Routes } from "discord.js";
import { crearContactoCommand } from "./commands/crear_contacto.js";
import { crearCotizacionCommand } from "./commands/crear_cotizacion.js";
import { seguimientoCommands } from "./commands/seguimiento_facturas.js";
import { loadConfig } from "./config.js";

const config = loadConfig();
const rest = new REST({ version: "10" }).setToken(config.discordToken);
const commands = [crearContactoCommand.toJSON(), crearCotizacionCommand.toJSON(), ...seguimientoCommands.map((c) => c.toJSON())];

if (!config.discordGuildId) {
  throw new Error("DISCORD_GUILD_ID es requerido para registrar guild commands en desarrollo.");
}

await rest.put(Routes.applicationGuildCommands(config.discordClientId, config.discordGuildId), {
  body: commands
});

console.log(`Registrados ${commands.length} comandos AXIS en guild ${config.discordGuildId}.`);

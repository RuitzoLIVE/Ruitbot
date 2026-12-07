require("dotenv").config();

function readConfig(env = process.env, { requireDiscord = true } = {}) {
  const port = Number(env.PORT || 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT debe ser un número entero entre 1 y 65535.");
  }

  const token = env.DISCORD_TOKEN?.trim();
  const clientId = env.DISCORD_CLIENT_ID?.trim();
  const guildId = env.DISCORD_GUILD_ID?.trim() || null;

  if (requireDiscord && !token) throw new Error("Falta la variable obligatoria DISCORD_TOKEN.");
  if (requireDiscord && !clientId) throw new Error("Falta la variable obligatoria DISCORD_CLIENT_ID.");
  if (guildId && !/^\d{17,20}$/.test(guildId)) throw new Error("DISCORD_GUILD_ID debe ser un ID de servidor de Discord válido.");
  if (clientId && !/^\d{17,20}$/.test(clientId)) throw new Error("DISCORD_CLIENT_ID debe ser un ID de aplicación válido.");

  return Object.freeze({ port, token: token || null, clientId: clientId || null, guildId });
}

module.exports = { readConfig };

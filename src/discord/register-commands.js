const { REST, Routes } = require("discord.js");
const { commands } = require("../commands");

async function registerCommands({ token, clientId, guildId = null }) {
  const rest = new REST({ version: "10" }).setToken(token);
  const route = guildId
    ? Routes.applicationGuildCommands(clientId, guildId)
    : Routes.applicationCommands(clientId);
  const body = commands.map(command => command.data.toJSON());
  await rest.put(route, { body });
  return { count: body.length, scope: guildId ? "guild" : "global" };
}

module.exports = { registerCommands };

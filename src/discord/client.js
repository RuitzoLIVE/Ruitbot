const { Client, Events, GatewayIntentBits } = require("discord.js");
const { commandMap } = require("../commands");

function createDiscordClient({ token, logger = console }) {
  const client = new Client({ intents: [GatewayIntentBits.Guilds] });
  client.once(Events.ClientReady, readyClient => {
    readyClient.user.setPresence({ activities: [{ name: "usa /ayuda", type: 0 }], status: "online" });
    logger.info(`Ruitbot conectado como ${readyClient.user.tag}.`);
  });
  client.on(Events.InteractionCreate, async interaction => {
    if (!interaction.isChatInputCommand()) return;
    const command = commandMap.get(interaction.commandName);
    if (!command) return;
    try {
      await command.execute(interaction);
    } catch (error) {
      logger.error(`Error al ejecutar /${interaction.commandName}:`, error);
      const response = { content: error.message || "Ocurrió un error al ejecutar el comando.", ephemeral: true };
      if (interaction.deferred || interaction.replied) await interaction.followUp(response).catch(() => {});
      else await interaction.reply(response).catch(() => {});
    }
  });
  client.on(Events.Error, error => logger.error("Error del cliente Discord:", error));

  return {
    client,
    async connect() { await client.login(token); return client; },
    async destroy() { client.destroy(); },
  };
}

module.exports = { createDiscordClient };

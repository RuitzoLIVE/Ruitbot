const { readConfig } = require("./config");
const { createDiscordClient } = require("./discord/client");
const { startHttpServer } = require("./http/server");

async function main() {
  const config = readConfig();
  const bot = createDiscordClient({ token: config.token });
  const httpServer = startHttpServer({
    port: config.port,
    getBotStatus: () => bot.client.isReady() ? "connected" : "connecting",
  });

  await bot.connect();
  let closing = false;
  const shutdown = async signal => {
    if (closing) return;
    closing = true;
    console.info(`Señal ${signal}; apagando Ruitbot…`);
    await new Promise(resolve => httpServer.close(resolve));
    await bot.destroy();
    process.exitCode = 0;
  };
  process.once("SIGINT", () => shutdown("SIGINT"));
  process.once("SIGTERM", () => shutdown("SIGTERM"));
  return { bot, httpServer, shutdown };
}

if (require.main === module) {
  main().catch(error => {
    console.error("No se pudo iniciar Ruitbot:", error.message);
    process.exit(1);
  });
}

module.exports = { main };

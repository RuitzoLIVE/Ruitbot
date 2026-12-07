const express = require("express");

function createHttpApp({ getBotStatus = () => "not_connected" } = {}) {
  const app = express();
  app.disable("x-powered-by");
  app.get("/", (_request, response) => response.status(200).send("Ruitbot está en línea."));
  app.get("/health", (_request, response) => response.status(200).json({
    status: "ok",
    bot: getBotStatus(),
    uptime_seconds: Math.floor(process.uptime()),
  }));
  return app;
}

function startHttpServer({ port, getBotStatus, logger = console }) {
  const app = createHttpApp({ getBotStatus });
  const server = app.listen(port, "0.0.0.0", () => logger.info(`Servidor HTTP escuchando en el puerto ${port}.`));
  return server;
}

module.exports = { createHttpApp, startHttpServer };

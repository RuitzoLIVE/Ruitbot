const { readConfig } = require("../src/config");
const { registerCommands } = require("../src/discord/register-commands");

async function main() {
  const config = readConfig();
  const result = await registerCommands(config);
  console.info(`Se registraron ${result.count} comandos ${result.scope === "guild" ? "en el servidor de prueba" : "globalmente"}.`);
}

main().catch(error => {
  console.error("No se pudieron registrar los comandos:", error.message);
  process.exitCode = 1;
});

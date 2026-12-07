const test = require("node:test");
const assert = require("node:assert/strict");
const { readConfig } = require("../src/config");
const { commands } = require("../src/commands");
const { createHttpApp } = require("../src/http/server");

const validEnv = { PORT: "4000", DISCORD_TOKEN: "test-token", DISCORD_CLIENT_ID: "123456789012345678", DISCORD_GUILD_ID: "987654321098765432" };

test("readConfig valida y normaliza variables de entorno", () => {
  assert.deepEqual(readConfig(validEnv), {
    port: 4000,
    token: "test-token",
    clientId: "123456789012345678",
    guildId: "987654321098765432",
  });
});

test("readConfig permite modo sin Discord para herramientas de desarrollo", () => {
  assert.equal(readConfig({ PORT: "3000" }, { requireDiscord: false }).token, null);
});

test("readConfig rechaza IDs y puertos mal formados", () => {
  assert.throws(() => readConfig({ ...validEnv, PORT: "70000" }), /PORT/);
  assert.throws(() => readConfig({ ...validEnv, DISCORD_CLIENT_ID: "oops" }), /DISCORD_CLIENT_ID/);
  assert.throws(() => readConfig({ ...validEnv, DISCORD_GUILD_ID: "oops" }), /DISCORD_GUILD_ID/);
});

test("el registro slash tiene nombres únicos y serializables", () => {
  const names = commands.map(command => command.data.name);
  assert.equal(new Set(names).size, names.length);
  assert.ok(names.includes("ayuda"));
  assert.ok(names.includes("kick"));
  assert.ok(names.includes("limpiar"));
  for (const command of commands) assert.equal(command.data.toJSON().name, command.data.name);
});

test("el endpoint de salud devuelve el estado inyectado", async t => {
  const server = createHttpApp({ getBotStatus: () => "connected" }).listen(0, "127.0.0.1");
  await new Promise((resolve, reject) => {
    server.once("listening", resolve);
    server.once("error", reject);
  });
  t.after(() => new Promise(resolve => server.close(resolve)));
  const { port } = server.address();
  const response = await fetch(`http://127.0.0.1:${port}/health`);
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.status, "ok");
  assert.equal(body.bot, "connected");
});

const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const fun = require("./fun");
const moderation = require("./moderation");

const help = {
  data: new SlashCommandBuilder().setName("ayuda").setDescription("Muestra los comandos de Ruitbot."),
  async execute(interaction) {
    const embed = new EmbedBuilder().setColor(0x7657d5).setTitle("Ruitbot · Comandos")
      .setDescription("**Diversión**\n`/ping` · `/bola8 pregunta` · `/abrazo persona` · `/beso persona` · `/pat persona`\n\n**Moderación**\n`/kick persona [razon]` · `/ban persona [razon]` · `/limpiar cantidad` · `/aviso persona razon`\n\nLos comandos de moderación requieren los permisos indicados en Discord.")
      .setTimestamp();
    return interaction.reply({ embeds: [embed], ephemeral: true });
  },
};

const commands = [help, ...fun.commands, ...moderation.commands];
const commandMap = new Map(commands.map(command => [command.data.name, command]));
if (commandMap.size !== commands.length) throw new Error("Hay nombres de comando duplicados.");

module.exports = { commands, commandMap };

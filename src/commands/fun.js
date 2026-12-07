const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");

const answers = [
  "Sí, de una.", "No lo creo.", "Las señales apuntan que sí.", "Pregunta más tarde.",
  "Todo indica que no.", "Puede ser, pero no te emociones.", "Definitivamente sí.", "Mi bola mágica está cargando…",
];
const interactions = {
  abrazo: { verb: "abrazó", image: "https://media.tenor.com/9n0M6X5mPr8AAAAC/anime-hug.gif" },
  beso: { verb: "le mandó un beso a", image: "https://media.tenor.com/8e6vVb6x1gAAAAAC/anime-kiss.gif" },
  pat: { verb: "le dio una palmadita a", image: "https://media.tenor.com/2roX3uxz_68AAAAC/anime-pat.gif" },
};

function embed(title, description) {
  return new EmbedBuilder().setColor(0x7657d5).setTitle(title).setDescription(description).setTimestamp();
}

const commands = [
  {
    data: new SlashCommandBuilder().setName("ping").setDescription("Comprueba si Ruitbot está respondiendo."),
    async execute(interaction) {
      return interaction.reply({ content: `¡Pong! Latencia: ${interaction.client.ws.ping} ms.` });
    },
  },
  {
    data: new SlashCommandBuilder().setName("bola8").setDescription("Haz una pregunta y consulta la bola mágica.")
      .addStringOption(option => option.setName("pregunta").setDescription("Tu pregunta").setRequired(true).setMaxLength(300)),
    async execute(interaction) {
      const question = interaction.options.getString("pregunta", true);
      return interaction.reply({ embeds: [embed("La bola mágica responde…", `**${question}**\n\n${answers[Math.floor(Math.random() * answers.length)]}`)] });
    },
  },
  ...Object.entries(interactions).map(([name, action]) => ({
    data: new SlashCommandBuilder().setName(name).setDescription(`${name === "abrazo" ? "Dale un abrazo" : name === "beso" ? "Manda un beso amistoso" : "Dale una palmadita amistosa"} a alguien.`)
      .addUserOption(option => option.setName("persona").setDescription("Persona destinataria").setRequired(true)),
    async execute(interaction) {
      const target = interaction.options.getUser("persona", true);
      if (target.id === interaction.user.id) {
        return interaction.reply({ content: "¡También puedes interactuar con otra persona del servidor!", ephemeral: true });
      }
      const result = embed("Ruitbot · Buenas vibras", `**${interaction.user}** ${action.verb} **${target}**`).setImage(action.image);
      return interaction.reply({ embeds: [result] });
    },
  })),
];

module.exports = { commands, answers };

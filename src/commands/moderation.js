const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require("discord.js");

const moderatorDefaults = permission => builder => builder
  .setDefaultMemberPermissions(permission)
  .addUserOption(option => option.setName("persona").setDescription("Persona destinataria").setRequired(true))
  .addStringOption(option => option.setName("razon").setDescription("Motivo de la acción").setMaxLength(500));

function resultEmbed(title, description) {
  return new EmbedBuilder().setColor(0x7657d5).setTitle(title).setDescription(description).setTimestamp();
}

async function getModerationTarget(interaction) {
  if (!interaction.inGuild()) throw new Error("Este comando solo funciona en un servidor.");
  const targetUser = interaction.options.getUser("persona", true);
  if (targetUser.id === interaction.user.id) throw new Error("No puedes aplicar esta acción sobre ti mismo.");
  if (targetUser.id === interaction.client.user.id) throw new Error("No puedo moderarme a mí mismo.");
  const target = await interaction.guild.members.fetch(targetUser.id).catch(() => null);
  if (!target) throw new Error("No encontré a esa persona en este servidor.");

  const botMember = interaction.guild.members.me;
  if (!botMember || target.roles.highest.position >= botMember.roles.highest.position) {
    throw new Error("Mi rol debe estar por encima del rol de esa persona para poder moderarla.");
  }
  const moderator = await interaction.guild.members.fetch(interaction.user.id).catch(() => null);
  if (moderator && target.roles.highest.position >= moderator.roles.highest.position) {
    throw new Error("No puedes moderar a alguien con un rol igual o superior al tuyo.");
  }
  return { targetUser, target };
}

const kick = {
  data: moderatorDefaults(PermissionFlagsBits.KickMembers)(new SlashCommandBuilder()
    .setName("kick").setDescription("Expulsa a una persona del servidor.")),
  async execute(interaction) {
    const { targetUser, target } = await getModerationTarget(interaction);
    const reason = interaction.options.getString("razon") || `Acción realizada por ${interaction.user.tag}`;
    await target.kick(reason);
    return interaction.reply({ embeds: [resultEmbed("Usuario expulsado", `**${targetUser.tag}** — ${reason}\nAcción realizada por ${interaction.user}.`)] });
  },
};

const ban = {
  data: moderatorDefaults(PermissionFlagsBits.BanMembers)(new SlashCommandBuilder()
    .setName("ban").setDescription("Banea a una persona del servidor.")),
  async execute(interaction) {
    const { targetUser, target } = await getModerationTarget(interaction);
    const reason = interaction.options.getString("razon") || `Acción realizada por ${interaction.user.tag}`;
    await target.ban({ reason });
    return interaction.reply({ embeds: [resultEmbed("Usuario baneado", `**${targetUser.tag}** — ${reason}\nAcción realizada por ${interaction.user}.`)] });
  },
};

const clear = {
  data: new SlashCommandBuilder().setName("limpiar").setDescription("Elimina mensajes recientes del canal.")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
    .addIntegerOption(option => option.setName("cantidad").setDescription("Cantidad de mensajes (1–100)").setRequired(true).setMinValue(1).setMaxValue(100)),
  async execute(interaction) {
    if (!interaction.inGuild() || !interaction.channel?.bulkDelete) {
      return interaction.reply({ content: "Este comando solo funciona en canales de texto del servidor.", ephemeral: true });
    }
    const amount = interaction.options.getInteger("cantidad", true);
    const deleted = await interaction.channel.bulkDelete(amount, true);
    return interaction.reply({ content: `Se eliminaron ${deleted.size} mensaje(s). Los mensajes con más de 14 días no se pueden borrar en lote.`, ephemeral: true });
  },
};

const warn = {
  data: new SlashCommandBuilder().setName("aviso").setDescription("Envía un aviso privado a una persona.")
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption(option => option.setName("persona").setDescription("Persona a quien avisar").setRequired(true))
    .addStringOption(option => option.setName("razon").setDescription("Motivo del aviso").setRequired(true).setMaxLength(500)),
  async execute(interaction) {
    if (!interaction.inGuild()) return interaction.reply({ content: "Este comando solo funciona en un servidor.", ephemeral: true });
    const target = interaction.options.getUser("persona", true);
    if (target.bot) return interaction.reply({ content: "No se pueden enviar avisos a bots.", ephemeral: true });
    const reason = interaction.options.getString("razon", true);
    const notice = resultEmbed(`Aviso de moderación · ${interaction.guild.name}`, `Motivo: ${reason}\nModerador: ${interaction.user.tag}`);
    const sent = await target.send({ embeds: [notice] }).then(() => true).catch(() => false);
    return interaction.reply({ content: sent ? `Aviso privado enviado a **${target.tag}**.` : `No pude enviar un DM a **${target.tag}**; quizá tiene los mensajes privados cerrados.`, ephemeral: true });
  },
};

module.exports = { commands: [kick, ban, clear, warn], getModerationTarget };

const { PermissionFlagsBits } = require("discord.js");

async function editReplyEmbed(interaction, embed) {
  const canEmbed =
    interaction.appPermissions?.has(PermissionFlagsBits.EmbedLinks) ?? true;

  if (canEmbed) {
    try {
      return await interaction.editReply({ embeds: [embed] });
    } catch (error) {
      if (error.code !== 50013) return logFailure(interaction, error, "embed");
    }
  }

  try {
    return await interaction.editReply({
      content: embedToText(embed),
      embeds: [],
      allowedMentions: { parse: [] },
    });
  } catch (error) {
    logFailure(interaction, error, "text");
  }
}

function embedToText(embed) {
  const { title, description, footer } = embed.data;
  return [title && `**${title}**`, description, footer?.text && `-# ${footer.text}`]
    .filter(Boolean)
    .join("\n")
    .slice(0, 2000);
}

function logFailure(interaction, error, mode) {
  const where = interaction.guildId
    ? `guild ${interaction.guildId}${interaction.guild ? "" : " (bot not in guild)"}`
    : "DM";
  console.warn(
    `[REPLY] ${interaction.commandName} ${mode} reply failed in ${where}: ` +
      `${error.code ?? ""} ${error.message}`,
  );
}

module.exports = { editReplyEmbed, embedToText };

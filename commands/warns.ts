import { SlashCommandBuilder, PermissionFlagsBits, ChatInputCommandInteraction } from "discord.js";
import { Command } from "../utils/types";
import { getWarnings } from "../utils/warnStore";

export const command: Command = {
  data: new SlashCommandBuilder()
    .setName("warns")
    .setDescription("View all warnings for a member")
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption(option =>
      option.setName("user").setDescription("The member to check warnings for").setRequired(true)
    ),

  async execute(interaction: ChatInputCommandInteraction) {
    const target = interaction.options.getUser("user", true);

    if (!interaction.guild) return;

    const warns = getWarnings(interaction.guild.id, target.id);

    if (warns.length === 0) {
      await interaction.reply({ content: `ℹ️ **${target.tag}** has no warnings on record.`, ephemeral: true });
      return;
    }

    const list = warns
      .map((w, i) => `**${i + 1}.** \`${w.id}\` — ${w.reason}\n> By <@${w.moderatorId}> • <t:${Math.floor(w.timestamp / 1000)}:R>`)
      .join("\n\n");

    await interaction.reply({ content: `**Warnings for ${target.tag} — ${warns.length} total**\n\n${list}`, ephemeral: true });
  },
};

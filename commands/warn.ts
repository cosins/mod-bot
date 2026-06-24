import { SlashCommandBuilder, PermissionFlagsBits, ChatInputCommandInteraction } from "discord.js";
import { Command } from "../utils/types";
import { addWarning, getWarnings } from "../utils/warnStore";

export const command: Command = {
  data: new SlashCommandBuilder()
    .setName("warn")
    .setDescription("Warn a member")
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption(option =>
      option.setName("user").setDescription("The member to warn").setRequired(true)
    )
    .addStringOption(option =>
      option.setName("reason").setDescription("Reason for the warning").setRequired(true)
    ),

  async execute(interaction: ChatInputCommandInteraction) {
    const target = interaction.options.getMember("user");
    const reason = interaction.options.getString("reason", true);

    if (!target || typeof target === "string") {
      await interaction.reply({ content: "❌ Could not find that member.", ephemeral: true });
      return;
    }

    if (!interaction.guild) return;

    const warn = addWarning({
      userId: (target as any).id,
      guildId: interaction.guild.id,
      moderatorId: interaction.user.id,
      reason,
      timestamp: Date.now(),
    });

    const total = getWarnings(interaction.guild.id, (target as any).id).length;

    await interaction.reply({
      content: `✅ **${(target as any).user.tag}** has been warned.\n**Reason:** ${reason}\n**Warn ID:** \`${warn.id}\`\n**Total Warnings:** ${total}`,
    });
  },
};

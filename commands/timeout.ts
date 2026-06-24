import { SlashCommandBuilder, PermissionFlagsBits, ChatInputCommandInteraction } from "discord.js";
import { Command } from "../utils/types";

export const command: Command = {
  data: new SlashCommandBuilder()
    .setName("timeout")
    .setDescription("Timeout a member for a given duration")
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption(option =>
      option.setName("user").setDescription("The member to timeout").setRequired(true)
    )
    .addStringOption(option =>
      option.setName("duration").setDescription("Duration (e.g. 10m, 2h, 1d)").setRequired(true)
    )
    .addStringOption(option =>
      option.setName("reason").setDescription("Reason for the timeout").setRequired(false)
    ),

  async execute(interaction: ChatInputCommandInteraction) {
    const target = interaction.options.getMember("user");
    const durationStr = interaction.options.getString("duration", true);
    const reason = interaction.options.getString("reason") ?? "No reason provided";

    if (!target || typeof target === "string") {
      await interaction.reply({ content: "❌ Could not find that member.", ephemeral: true });
      return;
    }

    const match = durationStr.match(/^(\d+)(s|m|h|d)$/);
    if (!match) {
      await interaction.reply({ content: "❌ Invalid duration format. Use e.g. `30s`, `10m`, `2h`, `1d`.", ephemeral: true });
      return;
    }

    const multipliers: Record<string, number> = { s: 1000, m: 60000, h: 3600000, d: 86400000 };
    const ms = parseInt(match[1]) * multipliers[match[2]];

    if (ms > 28 * 24 * 60 * 60 * 1000) {
      await interaction.reply({ content: "❌ Duration cannot exceed 28 days.", ephemeral: true });
      return;
    }

    try {
      await (target as any).timeout(ms, reason);
      const until = Math.floor((Date.now() + ms) / 1000);
      await interaction.reply({ content: `✅ **${(target as any).user.tag}** has been timed out until <t:${until}:R>.\n**Reason:** ${reason}` });
    } catch (err) {
      await interaction.reply({ content: `❌ Could not timeout this member.\n\`${err}\``, ephemeral: true });
    }
  },
};

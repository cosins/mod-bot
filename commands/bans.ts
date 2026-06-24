import { SlashCommandBuilder, PermissionFlagsBits, ChatInputCommandInteraction } from "discord.js";
import { Command } from "../utils/types";

export const command: Command = {
  data: new SlashCommandBuilder()
    .setName("bans")
    .setDescription("List all banned users")
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers),

  async execute(interaction: ChatInputCommandInteraction) {
    if (!interaction.guild) return;

    const bans = await interaction.guild.bans.fetch().catch(() => null);
    if (!bans) {
      await interaction.reply({ content: "❌ Could not retrieve the ban list.", ephemeral: true });
      return;
    }

    if (bans.size === 0) {
      await interaction.reply({ content: "ℹ️ There are no banned users in this server.", ephemeral: true });
      return;
    }

    const list = bans
      .first(20)
      .map((b, i) => `**${i + 1}.** ${b.user.tag} (\`${b.user.id}\`) — ${b.reason ?? "No reason"}`)
      .join("\n");

    const overflow = bans.size > 20 ? `\n*...and ${bans.size - 20} more*` : "";

    await interaction.reply({ content: `**Ban List — ${bans.size} total**\n${list}${overflow}`, ephemeral: true });
  },
};

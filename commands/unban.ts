import { SlashCommandBuilder, PermissionFlagsBits, ChatInputCommandInteraction } from "discord.js";
import { Command } from "../utils/types";

export const command: Command = {
  data: new SlashCommandBuilder()
    .setName("unban")
    .setDescription("Unban a user by their ID")
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .addStringOption(option =>
      option.setName("userid").setDescription("The user ID to unban").setRequired(true)
    )
    .addStringOption(option =>
      option.setName("reason").setDescription("Reason for the unban").setRequired(false)
    ),

  async execute(interaction: ChatInputCommandInteraction) {
    const userId = interaction.options.getString("userid", true);
    const reason = interaction.options.getString("reason") ?? "No reason provided";

    try {
      const ban = await interaction.guild?.bans.fetch(userId).catch(() => null);
      if (!ban) {
        await interaction.reply({ content: `❌ No ban found for user ID \`${userId}\`.`, ephemeral: true });
        return;
      }
      await interaction.guild?.members.unban(userId, reason);
      await interaction.reply({ content: `✅ **${ban.user.tag}** has been unbanned.\n**Reason:** ${reason}` });
    } catch (err) {
      await interaction.reply({ content: `❌ Could not unban this user.\n\`${err}\``, ephemeral: true });
    }
  },
};

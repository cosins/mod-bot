import { SlashCommandBuilder, PermissionFlagsBits, ChatInputCommandInteraction } from "discord.js";
import { Command } from "../utils/types";

export const command: Command = {
  data: new SlashCommandBuilder()
    .setName("ban")
    .setDescription("Permanently ban a user")
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .addUserOption(option =>
      option.setName("user").setDescription("The user to ban").setRequired(true)
    )
    .addIntegerOption(option =>
      option.setName("days").setDescription("Days of messages to delete (0-7)").setMinValue(0).setMaxValue(7).setRequired(false)
    )
    .addStringOption(option =>
      option.setName("reason").setDescription("Reason for the ban").setRequired(false)
    ),

  async execute(interaction: ChatInputCommandInteraction) {
    const target = interaction.options.getUser("user", true);
    const days = interaction.options.getInteger("days") ?? 0;
    const reason = interaction.options.getString("reason") ?? "No reason provided";

    try {
      await interaction.guild?.members.ban(target.id, { reason, deleteMessageDays: days });
      await interaction.reply({ content: `✅ **${target.tag}** has been permanently banned.\n**Reason:** ${reason}` });
    } catch (err) {
      await interaction.reply({ content: `❌ Could not ban this user.\n\`${err}\``, ephemeral: true });
    }
  },
};

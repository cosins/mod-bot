import { SlashCommandBuilder, PermissionFlagsBits, ChatInputCommandInteraction } from "discord.js";
import { Command } from "../utils/types";

export const command: Command = {
  data: new SlashCommandBuilder()
    .setName("softban")
    .setDescription("Ban then unban a user to purge their messages")
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .addUserOption(option =>
      option.setName("user").setDescription("The user to softban").setRequired(true)
    )
    .addIntegerOption(option =>
      option.setName("days").setDescription("Days of messages to delete (1-7)").setMinValue(1).setMaxValue(7).setRequired(false)
    )
    .addStringOption(option =>
      option.setName("reason").setDescription("Reason for the softban").setRequired(false)
    ),

  async execute(interaction: ChatInputCommandInteraction) {
    const target = interaction.options.getUser("user", true);
    const days = interaction.options.getInteger("days") ?? 1;
    const reason = interaction.options.getString("reason") ?? "No reason provided";

    try {
      await interaction.guild?.members.ban(target.id, { reason: `[SOFTBAN] ${reason}`, deleteMessageDays: days });
      await interaction.guild?.members.unban(target.id, "Softban — automatic unban");
      await interaction.reply({ content: `✅ **${target.tag}** was softbanned — messages purged, user can rejoin.\n**Reason:** ${reason}` });
    } catch (err) {
      await interaction.reply({ content: `❌ Could not softban this user.\n\`${err}\``, ephemeral: true });
    }
  },
};

import { SlashCommandBuilder, PermissionFlagsBits, ChatInputCommandInteraction } from "discord.js";
import { Command } from "../utils/types";

export const command: Command = {
  data: new SlashCommandBuilder()
    .setName("hardban")
    .setDescription("Ban a user and delete 7 days of messages")
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .addUserOption(option =>
      option.setName("user").setDescription("The user to hardban").setRequired(true)
    )
    .addStringOption(option =>
      option.setName("reason").setDescription("Reason for the hardban").setRequired(false)
    ),

  async execute(interaction: ChatInputCommandInteraction) {
    const target = interaction.options.getUser("user", true);
    const reason = interaction.options.getString("reason") ?? "No reason provided";

    try {
      await interaction.guild?.members.ban(target.id, { reason: `[HARDBAN] ${reason}`, deleteMessageDays: 7 });
      await interaction.reply({ content: `✅ **${target.tag}** has been hardbanned — banned and 7 days of messages deleted.\n**Reason:** ${reason}` });
    } catch (err) {
      await interaction.reply({ content: `❌ Could not hardban this user.\n\`${err}\``, ephemeral: true });
    }
  },
};

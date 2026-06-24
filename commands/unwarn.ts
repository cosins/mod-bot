import { SlashCommandBuilder, PermissionFlagsBits, ChatInputCommandInteraction } from "discord.js";
import { Command } from "../utils/types";
import { removeWarning } from "../utils/warnStore";

export const command: Command = {
  data: new SlashCommandBuilder()
    .setName("unwarn")
    .setDescription("Remove a warning by ID")
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption(option =>
      option.setName("user").setDescription("The member whose warning to remove").setRequired(true)
    )
    .addStringOption(option =>
      option.setName("warnid").setDescription("The warning ID to remove").setRequired(true)
    ),

  async execute(interaction: ChatInputCommandInteraction) {
    const target = interaction.options.getUser("user", true);
    const warnId = interaction.options.getString("warnid", true).toUpperCase();

    if (!interaction.guild) return;

    const removed = removeWarning(interaction.guild.id, target.id, warnId);
    if (!removed) {
      await interaction.reply({ content: `❌ No warning with ID \`${warnId}\` found for **${target.tag}**.`, ephemeral: true });
      return;
    }

    await interaction.reply({
      content: `✅ Warning \`${warnId}\` removed from **${target.tag}**.`,
    });
  },
};

import { SlashCommandBuilder, PermissionFlagsBits, ChatInputCommandInteraction, TextChannel } from "discord.js";
import { Command } from "../utils/types";

export const command: Command = {
  data: new SlashCommandBuilder()
    .setName("lock")
    .setDescription("Lock a channel so members cannot send messages")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels)
    .addChannelOption(option =>
      option.setName("channel").setDescription("Channel to lock (defaults to current)").setRequired(false)
    )
    .addStringOption(option =>
      option.setName("reason").setDescription("Reason for locking").setRequired(false)
    ),

  async execute(interaction: ChatInputCommandInteraction) {
    const channel = (interaction.options.getChannel("channel") ?? interaction.channel) as TextChannel;
    const reason = interaction.options.getString("reason") ?? "No reason provided";

    if (!interaction.guild) return;

    try {
      await channel.permissionOverwrites.edit(interaction.guild.roles.everyone, { SendMessages: false });
      await interaction.reply({ content: `✅ ${channel} has been locked.\n**Reason:** ${reason}` });
    } catch (err) {
      await interaction.reply({ content: `❌ Could not lock the channel.\n\`${err}\``, ephemeral: true });
    }
  },
};

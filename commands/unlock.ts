import { SlashCommandBuilder, PermissionFlagsBits, ChatInputCommandInteraction, TextChannel } from "discord.js";
import { Command } from "../utils/types";

export const command: Command = {
  data: new SlashCommandBuilder()
    .setName("unlock")
    .setDescription("Unlock a channel so members can send messages again")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels)
    .addChannelOption(option =>
      option.setName("channel").setDescription("Channel to unlock (defaults to current)").setRequired(false)
    )
    .addStringOption(option =>
      option.setName("reason").setDescription("Reason for unlocking").setRequired(false)
    ),

  async execute(interaction: ChatInputCommandInteraction) {
    const channel = (interaction.options.getChannel("channel") ?? interaction.channel) as TextChannel;
    const reason = interaction.options.getString("reason") ?? "No reason provided";

    if (!interaction.guild) return;

    try {
      await channel.permissionOverwrites.edit(interaction.guild.roles.everyone, { SendMessages: null });
      await interaction.reply({ content: `✅ ${channel} has been unlocked.\n**Reason:** ${reason}` });
    } catch (err) {
      await interaction.reply({ content: `❌ Could not unlock the channel.\n\`${err}\``, ephemeral: true });
    }
  },
};

import { PermissionFlagsBits, TextChannel } from "discord.js";
import { PrefixCommand } from "../utils/types";
import { replySuccess, replyError } from "../utils/prefixContainer";

export const command: PrefixCommand = {
  name: "unlock",
  usage: ";unlock [#channel] [reason]",
  description: "Unlock a channel so members can send messages again",

  async execute(message, args) {
    if (!message.member?.permissions.has(PermissionFlagsBits.ManageChannels)) {
      return replyError(message, "No Permission", "You need the **Manage Channels** permission.");
    }

    const channel = (message.mentions.channels.first() ?? message.channel) as TextChannel;
    const reason = args.filter(a => !a.startsWith("<#")).join(" ") || "No reason provided";

    if (!message.guild) return;

    try {
      await channel.permissionOverwrites.edit(message.guild.roles.everyone, { SendMessages: null });
      await replySuccess(message, "Channel Unlocked", `${channel} has been unlocked.`, [
        { label: "Channel", value: `${channel}` },
        { label: "Reason", value: reason },
        { label: "Moderator", value: `<@${message.author.id}>` },
      ]);
    } catch (err) {
      await replyError(message, "Unlock Failed", `Could not unlock the channel.\n\`${err}\``);
    }
  },
};

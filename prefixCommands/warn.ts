import { PermissionFlagsBits } from "discord.js";
import { PrefixCommand } from "../utils/types";
import { replySuccess, replyError } from "../utils/prefixContainer";
import { addWarning, getWarnings } from "../utils/warnStore";

export const command: PrefixCommand = {
  name: "warn",
  aliases: ["w"],
  usage: ";warn @user <reason>",
  description: "Warn a member",

  async execute(message, args) {
    if (!message.member?.permissions.has(PermissionFlagsBits.ModerateMembers)) {
      return replyError(message, "No Permission", "You need the **Moderate Members** permission.");
    }

    const target =
      message.mentions.members?.first() ??
      (args[0] ? await message.guild?.members.fetch(args[0]).catch(() => null) : null);

    if (!target) {
      return replyError(message, "Invalid Usage", `Usage: \`${this.usage}\``);
    }

    const reason = args.slice(1).join(" ");
    if (!reason) {
      return replyError(message, "Missing Reason", `You must provide a reason.\nUsage: \`${this.usage}\``);
    }

    if (!message.guild) return;

    const warn = addWarning({
      userId: target.id,
      guildId: message.guild.id,
      moderatorId: message.author.id,
      reason,
      timestamp: Date.now(),
    });

    const total = getWarnings(message.guild.id, target.id).length;

    await replySuccess(message, "Member Warned", `**${target.user.tag}** has been warned.`, [
      { label: "User", value: `<@${target.id}>` },
      { label: "Reason", value: reason },
      { label: "Warn ID", value: `\`${warn.id}\`` },
      { label: "Total Warnings", value: `${total}` },
      { label: "Moderator", value: `<@${message.author.id}>` },
    ]);
  },
};

import { PermissionFlagsBits } from "discord.js";
import { PrefixCommand } from "../utils/types";
import { replySuccess, replyError } from "../utils/prefixContainer";

export const command: PrefixCommand = {
  name: "ban",
  aliases: ["b"],
  usage: ";ban @user [days] [reason]",
  description: "Permanently ban a user",

  async execute(message, args) {
    if (!message.member?.permissions.has(PermissionFlagsBits.BanMembers)) {
      return replyError(message, "No Permission", "You need the **Ban Members** permission.");
    }

    const target =
      message.mentions.users.first() ??
      (args[0] ? await message.client.users.fetch(args[0]).catch(() => null) : null);

    if (!target) {
      return replyError(message, "Invalid Usage", `Usage: \`${this.usage}\``);
    }

    // Check if second arg is a number (delete days)
    let deleteDays = 0;
    let reasonStart = 1;
    if (args[1] && !isNaN(Number(args[1]))) {
      deleteDays = Math.min(7, Math.max(0, Number(args[1])));
      reasonStart = 2;
    }
    const reason = args.slice(reasonStart).join(" ") || "No reason provided";

    try {
      await message.guild?.members.ban(target.id, { reason, deleteMessageDays: deleteDays });
      await replySuccess(message, "User Banned", `**${target.tag}** has been permanently banned.`, [
        { label: "User", value: `${target.tag} (\`${target.id}\`)` },
        { label: "Reason", value: reason },
        { label: "Messages Deleted", value: `${deleteDays} day(s)` },
        { label: "Moderator", value: `<@${message.author.id}>` },
      ]);
    } catch (err) {
      await replyError(message, "Ban Failed", `Could not ban this user.\n\`${err}\``);
    }
  },
};

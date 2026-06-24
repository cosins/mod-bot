import { PermissionFlagsBits } from "discord.js";
import { PrefixCommand } from "../utils/types";
import { replySuccess, replyError } from "../utils/prefixContainer";

export const command: PrefixCommand = {
  name: "unban",
  usage: ";unban <userID> [reason]",
  description: "Unban a user by their ID",

  async execute(message, args) {
    if (!message.member?.permissions.has(PermissionFlagsBits.BanMembers)) {
      return replyError(message, "No Permission", "You need the **Ban Members** permission.");
    }

    const userId = args[0];
    if (!userId) {
      return replyError(message, "Invalid Usage", `Usage: \`${this.usage}\``);
    }

    const reason = args.slice(1).join(" ") || "No reason provided";

    try {
      const ban = await message.guild?.bans.fetch(userId).catch(() => null);
      if (!ban) {
        return replyError(message, "Not Banned", `No ban found for user ID \`${userId}\`.`);
      }

      await message.guild?.members.unban(userId, reason);
      await replySuccess(message, "User Unbanned", `**${ban.user.tag}** has been unbanned.`, [
        { label: "User", value: `${ban.user.tag} (\`${userId}\`)` },
        { label: "Reason", value: reason },
        { label: "Moderator", value: `<@${message.author.id}>` },
      ]);
    } catch (err) {
      await replyError(message, "Unban Failed", `Could not unban this user.\n\`${err}\``);
    }
  },
};

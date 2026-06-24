import { PermissionFlagsBits } from "discord.js";
import { PrefixCommand } from "../utils/types";
import { replySuccess, replyError } from "../utils/prefixContainer";

export const command: PrefixCommand = {
  name: "softban",
  aliases: ["sb"],
  usage: ";softban @user [days] [reason]",
  description: "Ban then unban a user to purge their messages",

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

    let deleteDays = 1;
    let reasonStart = 1;
    if (args[1] && !isNaN(Number(args[1]))) {
      deleteDays = Math.min(7, Math.max(1, Number(args[1])));
      reasonStart = 2;
    }
    const reason = args.slice(reasonStart).join(" ") || "No reason provided";

    try {
      await message.guild?.members.ban(target.id, { reason: `[SOFTBAN] ${reason}`, deleteMessageDays: deleteDays });
      await message.guild?.members.unban(target.id, "Softban — automatic unban");
      await replySuccess(message, "User Softbanned", `**${target.tag}** was softbanned — messages purged, user can rejoin.`, [
        { label: "User", value: `${target.tag} (\`${target.id}\`)` },
        { label: "Reason", value: reason },
        { label: "Messages Deleted", value: `${deleteDays} day(s)` },
        { label: "Moderator", value: `<@${message.author.id}>` },
      ]);
    } catch (err) {
      await replyError(message, "Softban Failed", `Could not softban this user.\n\`${err}\``);
    }
  },
};

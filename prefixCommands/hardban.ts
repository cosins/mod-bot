import { PermissionFlagsBits } from "discord.js";
import { PrefixCommand } from "../utils/types";
import { replySuccess, replyError } from "../utils/prefixContainer";

export const command: PrefixCommand = {
  name: "hardban",
  aliases: ["hb"],
  usage: ";hardban @user [reason]",
  description: "Ban a user and delete 7 days of messages",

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

    const reason = args.slice(1).join(" ") || "No reason provided";

    try {
      await message.guild?.members.ban(target.id, {
        reason: `[HARDBAN] ${reason}`,
        deleteMessageDays: 7,
      });
      await replySuccess(message, "User Hardbanned", `**${target.tag}** has been hardbanned — banned and 7 days of messages deleted.`, [
        { label: "User", value: `${target.tag} (\`${target.id}\`)` },
        { label: "Reason", value: reason },
        { label: "Messages Deleted", value: "7 days" },
        { label: "Moderator", value: `<@${message.author.id}>` },
      ]);
    } catch (err) {
      await replyError(message, "Hardban Failed", `Could not hardban this user.\n\`${err}\``);
    }
  },
};

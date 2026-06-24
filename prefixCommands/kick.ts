import { PermissionFlagsBits } from "discord.js";
import { PrefixCommand } from "../utils/types";
import { replySuccess, replyError } from "../utils/prefixContainer";

export const command: PrefixCommand = {
  name: "kick",
  aliases: ["k"],
  usage: ";kick @user [reason]",
  description: "Kick a member from the server",

  async execute(message, args) {
    if (!message.member?.permissions.has(PermissionFlagsBits.KickMembers)) {
      return replyError(message, "No Permission", "You need the **Kick Members** permission.");
    }

    const target =
      message.mentions.members?.first() ??
      (args[0] ? await message.guild?.members.fetch(args[0]).catch(() => null) : null);

    if (!target) {
      return replyError(message, "Invalid Usage", `Usage: \`${this.usage}\`\nMention a member or provide their ID.`);
    }

    const reason = args.slice(1).join(" ") || "No reason provided";

    try {
      await target.kick(reason);
      await replySuccess(message, "Member Kicked", `**${target.user.tag}** has been kicked.`, [
        { label: "User", value: `<@${target.id}>` },
        { label: "Reason", value: reason },
        { label: "Moderator", value: `<@${message.author.id}>` },
      ]);
    } catch (err) {
      await replyError(message, "Kick Failed", `Could not kick this member.\n\`${err}\``);
    }
  },
};

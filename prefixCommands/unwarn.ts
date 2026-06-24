import { PermissionFlagsBits } from "discord.js";
import { PrefixCommand } from "../utils/types";
import { replySuccess, replyError } from "../utils/prefixContainer";
import { removeWarning } from "../utils/warnStore";

export const command: PrefixCommand = {
  name: "unwarn",
  aliases: ["uw"],
  usage: ";unwarn @user <warnID>",
  description: "Remove a warning by ID",

  async execute(message, args) {
    if (!message.member?.permissions.has(PermissionFlagsBits.ModerateMembers)) {
      return replyError(message, "No Permission", "You need the **Moderate Members** permission.");
    }

    const target =
      message.mentions.users.first() ??
      (args[0] ? await message.client.users.fetch(args[0]).catch(() => null) : null);

    if (!target) {
      return replyError(message, "Invalid Usage", `Usage: \`${this.usage}\``);
    }

    const warnId = args[1]?.toUpperCase();
    if (!warnId) {
      return replyError(message, "Missing Warn ID", `Usage: \`${this.usage}\``);
    }

    if (!message.guild) return;

    const removed = removeWarning(message.guild.id, target.id, warnId);
    if (!removed) {
      return replyError(message, "Not Found", `No warning with ID \`${warnId}\` found for **${target.tag}**.`);
    }

    await replySuccess(message, "Warning Removed", `Warning \`${warnId}\` removed from **${target.tag}**.`, [
      { label: "User", value: `<@${target.id}>` },
      { label: "Removed ID", value: `\`${warnId}\`` },
      { label: "Moderator", value: `<@${message.author.id}>` },
    ]);
  },
};

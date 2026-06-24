import { PermissionFlagsBits } from "discord.js";
import { PrefixCommand } from "../utils/types";
import { replySuccess, replyError } from "../utils/prefixContainer";

// Parse duration strings like 10m, 2h, 1d into milliseconds
function parseDuration(input: string): number | null {
  const match = input.match(/^(\d+)(s|m|h|d)$/);
  if (!match) return null;
  const value = parseInt(match[1]);
  const unit = match[2];
  const multipliers: Record<string, number> = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };
  const ms = value * multipliers[unit];
  // Discord max timeout is 28 days
  if (ms > 28 * 24 * 60 * 60 * 1000) return null;
  return ms;
}

export const command: PrefixCommand = {
  name: "timeout",
  aliases: ["mute", "to"],
  usage: ";timeout @user <duration> [reason]  (e.g. 10m, 2h, 1d)",
  description: "Timeout a member for a given duration",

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

    const durationStr = args[1];
    if (!durationStr) {
      return replyError(message, "Missing Duration", `Usage: \`${this.usage}\`\nExamples: \`30s\`, \`10m\`, \`2h\`, \`1d\``);
    }

    const ms = parseDuration(durationStr);
    if (!ms) {
      return replyError(message, "Invalid Duration", `Couldn't parse \`${durationStr}\`.\nFormat: number + s/m/h/d (e.g. \`30m\`, \`2h\`, \`7d\`)`);
    }

    const reason = args.slice(2).join(" ") || "No reason provided";

    try {
      await target.timeout(ms, reason);
      const until = Math.floor((Date.now() + ms) / 1000);
      await replySuccess(message, "Member Timed Out", `**${target.user.tag}** has been timed out.`, [
        { label: "User", value: `<@${target.id}>` },
        { label: "Duration", value: durationStr },
        { label: "Expires", value: `<t:${until}:R>` },
        { label: "Reason", value: reason },
        { label: "Moderator", value: `<@${message.author.id}>` },
      ]);
    } catch (err) {
      await replyError(message, "Timeout Failed", `Could not timeout this member.\n\`${err}\``);
    }
  },
};

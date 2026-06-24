import { PermissionFlagsBits } from "discord.js";
import { PrefixCommand } from "../utils/types";
import { replyInfo, replyError } from "../utils/prefixContainer";
import { getWarnings } from "../utils/warnStore";

export const command: PrefixCommand = {
  name: "warns",
  aliases: ["warnings"],
  usage: ";warns @user",
  description: "View all warnings for a member",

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

    if (!message.guild) return;

    const warns = getWarnings(message.guild.id, target.id);

    if (warns.length === 0) {
      return replyInfo(message, "Warnings", `**${target.tag}** has no warnings on record.`);
    }

    const list = warns
      .map((w, i) => `**${i + 1}.** \`${w.id}\` — ${w.reason}\n> By <@${w.moderatorId}> • <t:${Math.floor(w.timestamp / 1000)}:R>`)
      .join("\n\n");

    await replyInfo(message, `Warnings for ${target.tag} — ${warns.length} total`, list);
  },
};

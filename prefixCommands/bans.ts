import { PermissionFlagsBits } from "discord.js";
import { PrefixCommand } from "../utils/types";
import { replyInfo, replyError } from "../utils/prefixContainer";

export const command: PrefixCommand = {
  name: "bans",
  usage: ";bans",
  description: "List all banned users",

  async execute(message, _args) {
    if (!message.member?.permissions.has(PermissionFlagsBits.BanMembers)) {
      return replyError(message, "No Permission", "You need the **Ban Members** permission.");
    }

    if (!message.guild) return;

    const bans = await message.guild.bans.fetch().catch(() => null);
    if (!bans) return replyError(message, "Fetch Failed", "Could not retrieve the ban list.");

    if (bans.size === 0) {
      return replyInfo(message, "Ban List", "There are no banned users in this server.");
    }

    const list = bans
      .first(20)
      .map((b, i) => `**${i + 1}.** ${b.user.tag} (\`${b.user.id}\`) — ${b.reason ?? "No reason"}`)
      .join("\n");

    const overflow = bans.size > 20 ? `\n*...and ${bans.size - 20} more*` : "";

    await replyInfo(message, `Ban List — ${bans.size} total`, list + overflow);
  },
};

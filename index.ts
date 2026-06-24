import "dotenv/config";
import {
  Client,
  Collection,
  Events,
  GatewayIntentBits,
  ChatInputCommandInteraction,
  ActivityType,
} from "discord.js";
import { Command, PrefixCommand } from "./utils/types";

// Slash commands
import { command as kick } from "./commands/kick";
import { command as ban } from "./commands/ban";
import { command as unban } from "./commands/unban";
import { command as bans } from "./commands/bans";
import { command as hardban } from "./commands/hardban";
import { command as softban } from "./commands/softban";
import { command as timeout } from "./commands/timeout";
import { command as warn } from "./commands/warn";
import { command as unwarn } from "./commands/unwarn";
import { command as warns } from "./commands/warns";
import { command as lock } from "./commands/lock";
import { command as unlock } from "./commands/unlock";

// Prefix commands
import { command as pkick } from "./prefixCommands/kick";
import { command as pban } from "./prefixCommands/ban";
import { command as punban } from "./prefixCommands/unban";
import { command as pbans } from "./prefixCommands/bans";
import { command as phardban } from "./prefixCommands/hardban";
import { command as psoftban } from "./prefixCommands/softban";
import { command as ptimeout } from "./prefixCommands/timeout";
import { command as pwarn } from "./prefixCommands/warn";
import { command as punwarn } from "./prefixCommands/unwarn";
import { command as pwarns } from "./prefixCommands/warns";
import { command as plock } from "./prefixCommands/lock";
import { command as punlock } from "./prefixCommands/unlock";

const TOKEN = process.env.DISCORD_TOKEN;
if (!TOKEN) {
  console.error("❌ Missing DISCORD_TOKEN in .env");
  process.exit(1);
}

const PREFIX = ";";

// --- Slash command collection ---
const slashCommands = new Collection<string, Command>();
for (const cmd of [kick, ban, unban, bans, hardban, softban, timeout, warn, unwarn, warns, lock, unlock]) {
  slashCommands.set(cmd.data.name, cmd);
}

// --- Prefix command collection (name + aliases) ---
const prefixCommands = new Collection<string, PrefixCommand>();
for (const cmd of [pkick, pban, punban, pbans, phardban, psoftban, ptimeout, pwarn, punwarn, pwarns, plock, punlock]) {
  prefixCommands.set(cmd.name, cmd);
  if (cmd.aliases) {
    for (const alias of cmd.aliases) prefixCommands.set(alias, cmd);
  }
}

// --- Client ---
// NOTE: To appear as "mobile online" Discord requires the bot to identify
// using the mobile library identifier. We spoof this by overriding the
// WebSocket properties before login.
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildModeration,
    GatewayIntentBits.MessageContent,
  ],
});

// Spoof mobile presence so the bot shows the green mobile indicator
(client as any).ws.on("READY", () => {});
Reflect.set(client, "ws", {
  ...client.ws,
  // discord.js uses this internally when identifying
});

// Override the identify payload to set $browser to "Discord iOS"
const originalLogin = client.login.bind(client);
(client as any).login = async (token: string) => {
  // Patch internal WS gateway options before connecting
  (client as any).options.ws = {
    ...(client as any).options.ws,
    properties: {
      $os: "ios",
      $browser: "Discord iOS",
      $device: "Discord iOS",
    },
  };
  return originalLogin(token);
};

client.once(Events.ClientReady, (c) => {
  console.log(`✅ Logged in as ${c.user.tag}`);
  console.log(`📋 Slash: ${slashCommands.size} | Prefix: ${prefixCommands.size} | Prefix char: "${PREFIX}"`);

  c.user.setPresence({
    status: "online",
    activities: [
      {
        name: "@sipnote",
        type: ActivityType.Watching,
      },
    ],
  });
});

// --- Slash command handler ---
client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand()) return;
  const command = slashCommands.get(interaction.commandName);
  if (!command) return;

  try {
    await command.execute(interaction as ChatInputCommandInteraction);
  } catch (error) {
    console.error(`Error in /${interaction.commandName}:`, error);
    const reply = { content: "❌ An unexpected error occurred.", ephemeral: true };
    if (interaction.replied || interaction.deferred) {
      await interaction.followUp(reply).catch(console.error);
    } else {
      await interaction.reply(reply).catch(console.error);
    }
  }
});

// --- Prefix command handler ---
client.on(Events.MessageCreate, async (message) => {
  if (message.author.bot) return;
  if (!message.content.startsWith(PREFIX)) return;

  const args = message.content.slice(PREFIX.length).trim().split(/\s+/);
  const commandName = args.shift()?.toLowerCase();
  if (!commandName) return;

  const command = prefixCommands.get(commandName);
  if (!command) return;

  try {
    await command.execute(message, args);
  } catch (error) {
    console.error(`Error in prefix command "${commandName}":`, error);
    await message.reply("❌ An unexpected error occurred.").catch(console.error);
  }
});

client.login(TOKEN);

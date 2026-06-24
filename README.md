# 🛡️ Discord Mod Bot

A TypeScript moderation bot using Discord's **v2 Component Container** style responses.

## Commands

| Command | Description | Permission |
|---------|-------------|------------|
| `/kick` | Kick a member | Kick Members |
| `/ban` | Permanently ban a user | Ban Members |
| `/unban` | Unban a user by ID | Ban Members |
| `/bans` | List all bans | Ban Members |
| `/hardban` | Ban + delete 7 days of messages | Ban Members |
| `/softban` | Ban then immediately unban (purges messages) | Ban Members |
| `/timeout` | Timeout a member (60s – 7d) | Moderate Members |
| `/warn` | Warn a member | Moderate Members |
| `/unwarn` | Remove a warning by ID | Moderate Members |
| `/warns` | View all warnings for a member | Moderate Members |
| `/lock` | Lock a channel | Manage Channels |
| `/unlock` | Unlock a channel | Manage Channels |

---

## Setup

### 1. Create a Discord Application

1. Go to [discord.com/developers/applications](https://discord.com/developers/applications)
2. Click **New Application** → give it a name
3. Go to **Bot** → click **Add Bot**
4. Under **Token** → click **Reset Token** and copy it
5. Enable these **Privileged Gateway Intents**:
   - Server Members Intent
   - Message Content Intent
6. Go to **OAuth2 → URL Generator**:
   - Scopes: `bot`, `applications.commands`
   - Bot Permissions: `Kick Members`, `Ban Members`, `Moderate Members`, `Manage Channels`, `View Channels`, `Send Messages`
7. Copy the generated URL and invite the bot to your server

### 2. Configure Environment

```bash
cp .env.example .env
```

Fill in `.env`:
```
DISCORD_TOKEN=your_bot_token
CLIENT_ID=your_application_id   # Found on the General Information page
GUILD_ID=your_server_id         # Right-click server → Copy Server ID (optional, for faster dev deploys)
```

### 3. Install & Build

```bash
npm install
npm run build
```

### 4. Deploy Slash Commands

```bash
npm run deploy
```

- With `GUILD_ID` set: commands appear **instantly** in your server (dev mode)
- Without `GUILD_ID`: commands deploy **globally** (up to 1 hour)

### 5. Start the Bot

```bash
npm start
```

---

## Hosting

### Option A: Railway (Recommended, free tier available)

1. Push this project to a GitHub repo
2. Go to [railway.app](https://railway.app) → **New Project → Deploy from GitHub**
3. Add environment variables (TOKEN, CLIENT_ID, GUILD_ID) in Railway's Variables tab
4. Railway auto-detects the start command from `package.json`
5. Done — Railway keeps it running 24/7

### Option B: Render

1. Push to GitHub
2. Go to [render.com](https://render.com) → **New → Web Service**
3. Connect your repo
4. Set:
   - Build command: `npm install && npm run build`
   - Start command: `npm start`
5. Add your env vars under **Environment**

### Option C: VPS (DigitalOcean, Linode, etc.)

```bash
# On your server:
git clone your-repo
cd discord-mod-bot
npm install
npm run build
npm run deploy

# Run with PM2 to keep it alive:
npm install -g pm2
pm2 start dist/index.js --name mod-bot
pm2 save
pm2 startup
```

---

## Notes

- **Warnings are stored in memory** — they reset when the bot restarts. For production, replace `src/utils/warnStore.ts` with a database (SQLite with `better-sqlite3`, or Postgres with `pg`).
- The bot uses **Discord v2 Component Containers** (`ContainerBuilder`, `TextDisplayBuilder`, `SeparatorBuilder`) — make sure you're on `discord.js` v14.16+.
- All moderation responses are sent publicly in the channel by default. Ephemeral flags are set per command where appropriate.

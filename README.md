# Santa's Workshop 🎅

A festive Discord community bot and companion website for Santa's Workshop. This repository contains two bot hosting options:

- **Cloudflare Workers** — an interaction-based bot that responds to Discord slash commands without a persistent Gateway connection.
- **Node.js Gateway bot** — a full `discord.js` bot for a persistent host such as Render.

The companion website is in `website/` and can be deployed to Vercel.

## Features

### Discord commands

| Command | What it does |
| --- | --- |
| `/santa` | Get Santa's welcome greeting. |
| `/christmas-countdown` | See the days remaining until Christmas. |
| `/letter-to-santa` | Send a wish letter (behavior differs by hosting option; see below). |
| `/setup-santa` | Create the starter roles and channel layout. |
| `/welcome-setup` | *(Node.js Gateway edition)* Post the welcome and rules panel. |
| `/self-roles` | *(Node.js Gateway edition)* Post buttons to join or leave festive teams. |

Setup commands require **Manage Server**. The bot also needs **Manage Roles** and **Manage Channels** to create the server layout. Place the bot's role above any roles it must manage.

The Node.js edition creates staff rooms with restricted visibility. It denies channel visibility to `@everyone` and grants access to the trusted `Santa's Helpers` and `Chief Elf` roles and the bot. Review staff role membership and channel permissions in Discord after setup.

## Invite the bot

In the [Discord Developer Portal](https://discord.com/developers/applications), open your application and use OAuth2 URL Generator:

1. Select the `bot` and `applications.commands` scopes.
2. Grant the permissions required by your chosen features: View Channels, Send Messages, Read Message History, Manage Roles, and Manage Channels.
3. Open the generated invite URL and add the bot to your server.
4. In your server, confirm the bot role is high enough to manage the intended roles.

Never share or commit your bot token.

## Option A — Cloudflare Workers

The Worker source is `cloudflare/worker.js`. It uses Discord's HTTP Interactions endpoint and does not require npm packages or a continuously running process.

### 1. Create the Worker

1. Open Cloudflare Dashboard → **Workers & Pages**.
2. Create a Worker named `santas-workshop-bot`.
3. Deploy the contents of `cloudflare/worker.js` as its Worker code.

### 2. Configure variables and secrets

In Worker **Settings → Variables and Secrets**, add:

**Secrets**
- `DISCORD_PUBLIC_KEY` — the application's Public Key from Developer Portal → General Information (hex).
- `DISCORD_TOKEN` — the bot token. Keep it secret.
- `REGISTRATION_SECRET` — a long, random secret you choose.

**Variables**
- `DISCORD_CLIENT_ID` — `1580008233995735153`
- `DISCORD_GUILD_ID` — your Discord server ID (optional; guild commands register faster while testing).

### 3. Set Discord's Interactions Endpoint

In Developer Portal → your application → **General Information**, set **Interactions Endpoint URL** to your deployed Worker URL (for example, the root `https://<worker-name>.<account>.workers.dev/`). Save it and confirm Discord verifies the endpoint.

### 4. Register slash commands

Send a POST request to:

```text
https://<your-worker-url>/register-commands
```

with this header:

```text
Authorization: Bearer <your REGISTRATION_SECRET>
```

This endpoint registers the Worker edition's four commands. Keep the registration secret private. The Worker supports `GET /` and `GET /health` for health checks.

**Worker edition notes:** `/letter-to-santa` responds with a starter message and does not store letters or forward them to a channel. Its `/setup-santa` layout is a simpler starter layout than the Node.js edition. Cloudflare Workers is request-driven, not a persistent Discord Gateway connection. Check the current Workers plan limits for your usage.

## Option B — Node.js Gateway bot (Render)

The Gateway bot entry point is `src/index.js`. It uses Node.js and discord.js and requires a host that supports a persistent process.

### Deploy

1. Create a Web Service on Render and connect this repository.
2. Use the repository's `render.yaml` settings, or configure:
   - **Build command:** `npm install`
   - **Start command:** `npm start`
3. Add the environment variables below in Render.
4. Deploy and check the service logs for the bot login and command registration messages.

### Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `DISCORD_TOKEN` | Yes | Bot token stored as a secret. |
| `DISCORD_CLIENT_ID` | Yes | Application ID: `1580008233995735153`. |
| `DISCORD_GUILD_ID` | No | Server ID; guild commands register faster during testing. |
| `SANTA_MAILBOX_CHANNEL_ID` | For mailbox forwarding | ID of the private text channel where submitted letters should be posted. |

The Node.js service exposes a JSON health endpoint on the host-provided `PORT` (usually `/health`; the current handler answers on any path). A successful response reports whether the Discord client is connected.

**Letter privacy:** The Gateway edition forwards a submitted letter to the configured mailbox channel. Set that channel's permissions so only trusted helpers can read it. The bot does not maintain a separate database of letters.

## Website — Vercel

The website source is in `website/`.

1. Import `dospatch/santas-workshop-bot` into Vercel.
2. Set **Root Directory** to `website`.
3. Set **Framework Preset** to `Other`.
4. Set **Output Directory** to `.` (the website files are static).
5. Deploy.

Vercel is the recommended website host for this repository; the bot and website are separate deployments.

## Local development (Node.js edition)

Requirements: Node.js 20 or newer and npm.

```bash
npm install
```

Create a local `.env` file (do not commit it):

```env
DISCORD_TOKEN=your_bot_token
DISCORD_CLIENT_ID=1580008233995735153
DISCORD_GUILD_ID=your_test_server_id
SANTA_MAILBOX_CHANNEL_ID=your_private_mailbox_channel_id
```

Run the bot:

```bash
npm start
```

## Repository layout

```text
.
├── cloudflare/
│   └── worker.js       # Cloudflare Workers interactions bot
├── src/
│   └── index.js        # Node.js Gateway bot
├── website/            # Static companion website (Vercel)
├── render.yaml         # Render service configuration
├── package.json
└── README.md
```

## Security and troubleshooting

- Never commit `.env`, bot tokens, Discord public-key secrets, or registration secrets.
- If commands do not appear, confirm the bot was invited with `applications.commands`, then check Render/Cloudflare logs and command registration.
- If setup cannot create roles or channels, check the bot's **Manage Roles** and **Manage Channels** permissions and its role position.
- Keep staff and mailbox channels private. Verify permissions in Discord instead of relying only on their names or category labels.
- For Cloudflare endpoint verification, use the correct application Public Key and Worker URL.
- The Node.js Gateway edition needs a host that keeps its process running. A free host may sleep or have usage limits.

## Contributing

Issues and pull requests are welcome. Please do not include secrets, private Discord invite tokens, or personal member information in contributions.

<!-- Santa's Workshop — polished repository landing page -->

<div align="center">

# 🎅 Santa's Workshop

### A little Christmas magic for your Discord community. 🎄

A festive community bot with a companion website — choose a lightweight Cloudflare Workers edition or a persistent Node.js Gateway bot.

[**Explore the Repository**](https://github.com/dospatch/santas-workshop-bot) · [**Website Source**](./website/) · [**Report an Issue**](https://github.com/dospatch/santas-workshop-bot/issues)

**🎁 Community • ❄️ Seasonal fun • 🛠️ Server setup • 💌 Santa mail**

</div>

---

## ✨ What’s inside

| 🎄 Feature | Description |
| --- | --- |
| Santa greeting | A festive `/santa` welcome message. |
| Christmas countdown | `/christmas-countdown` counts down to Christmas Day. |
| Letters to Santa | `/letter-to-santa`; handling depends on the hosting edition. |
| Server setup | `/setup-santa` creates a starter roles-and-channels layout. |
| Welcome & rules panel | `/welcome-setup` — Node.js Gateway edition. |
| Festive self-roles | `/self-roles` — Node.js Gateway edition, with interactive buttons. |
| Companion website | Static website and changelog pages in `website/`, deployable on Vercel. |
| Two hosting paths | Cloudflare Workers interactions bot or a Node.js Gateway bot on Render. |

## 🤖 Commands

| Command | Cloudflare Workers | Node.js Gateway |
| --- | :---: | :---: |
| `/santa` | ✅ | ✅ |
| `/christmas-countdown` | ✅ | ✅ |
| `/letter-to-santa` | Starter response; not saved | Can forward to a private mailbox channel |
| `/setup-santa` | Starter layout | Server layout setup |
| `/welcome-setup` | — | ✅ |
| `/self-roles` | — | ✅ |

> Setup commands require **Manage Server**. Server setup also needs **Manage Roles** and **Manage Channels**. Keep the bot's role above the roles it needs to manage.

## 🏗️ Choose your hosting

| ☁️ Cloudflare Workers | 🚀 Node.js Gateway (Render) |
| --- | --- |
| Request-driven Discord interactions | Persistent Discord Gateway connection |
| No continuously running process | Requires a host that keeps the process running |
| Source: `cloudflare/worker.js` | Source: `src/index.js` |
| Best for lightweight slash-command handling | Best for interactive features and mailbox forwarding |

### Website — Vercel

The static companion site lives in `website/`.

- **Repository:** `dospatch/santas-workshop-bot`
- **Root Directory:** `website`
- **Framework Preset:** `Other`
- **Output Directory:** `.`

The bot host and website deployment are separate services.

---

## 🚀 Quick start — Node.js edition

**Requirements:** Node.js 20+ and npm.

```bash
npm install
```

Create a local `.env` file (never commit it):

```env
DISCORD_TOKEN=your_bot_token
DISCORD_CLIENT_ID=1580008233995735153
DISCORD_GUILD_ID=your_test_server_id
SANTA_MAILBOX_CHANNEL_ID=your_private_mailbox_channel_id
```

Start the bot:

```bash
npm start
```

For Render, connect this repository as a Web Service and use the repository's `render.yaml` configuration, or set:

- **Build command:** `npm install`
- **Start command:** `npm start`

Check Render logs for successful login and command registration.

## ☁️ Cloudflare Workers setup

The Worker uses Discord's HTTP Interactions endpoint. It does not use a persistent Gateway connection.

1. Create a Worker named `santas-workshop-bot` in Cloudflare Workers & Pages.
2. Deploy the code from `cloudflare/worker.js`.
3. Add the secrets and variables below in **Settings → Variables and Secrets**.
4. Configure the Discord **Interactions Endpoint URL** to the Worker URL and save it.
5. Register commands using the protected endpoint below.

### Worker secrets

| Name | Type | Purpose |
| --- | --- | --- |
| `DISCORD_PUBLIC_KEY` | Secret | Application Public Key from the Discord Developer Portal (hex). |
| `DISCORD_TOKEN` | Secret | Bot token. Keep private. |
| `REGISTRATION_SECRET` | Secret | Long, random secret used to protect command registration. |
| `DISCORD_CLIENT_ID` | Variable | Application ID: `1580008233995735153`. |
| `DISCORD_GUILD_ID` | Variable (optional) | Server ID; guild commands register faster during testing. |

Register the Worker commands with a POST request to:

```text
https://<your-worker-url>/register-commands
```

Include this header:

```text
Authorization: Bearer <your REGISTRATION_SECRET>
```

The Worker provides `GET /` and `GET /health` health checks. The Worker edition's letter command is a starter response: it does not store or forward letters.

## 📚 Detailed guides\n\n- [Command reference](./docs/COMMANDS.md)\n- [Deployment guide](./docs/DEPLOYMENT.md)\n\n## 🔐 Discord permissions & privacy

- Invite with the `bot` and `applications.commands` OAuth2 scopes.
- Grant only the permissions needed for your chosen features, including View Channels, Send Messages, Read Message History, Manage Roles, and Manage Channels as applicable.
- Place the bot's role above the roles it should manage.
- The Node.js edition creates restricted staff rooms for the trusted `Santa's Helpers` and `Chief Elf` roles and the bot. Review role membership and channel permissions directly in Discord.
- If using `SANTA_MAILBOX_CHANNEL_ID`, configure that channel so only trusted helpers can read submitted letters.
- Ticket transcripts are disabled unless `TICKET_TRANSCRIPT_CHANNEL_IDS` explicitly maps each server to a private staff-only channel. See [transcript configuration and permission requirements](./docs/COMMANDS.md).
- Never commit `.env`, bot tokens, Discord public keys, or registration secrets.

## 📁 Repository map

```text
.
├── .github/
│   ├── ISSUE_TEMPLATE/      # Guided bug report
│   ├── PULL_REQUEST_TEMPLATE.md
│   └── workflows/
│       └── pages.yml        # GitHub Pages workflow
├── cloudflare/
│   └── worker.js            # Discord interactions Worker
├── docs/
│   ├── COMMANDS.md          # Slash-command reference
│   └── DEPLOYMENT.md        # Render, Cloudflare & Vercel guide
├── src/
│   └── index.js             # Node.js Gateway bot
├── website/
│   ├── index.html           # Companion website
│   ├── changelog.html       # Changelog page
│   └── register.html        # Command registration helper page
├── .env.example
├── render.yaml              # Render service configuration
├── package.json
└── README.md
```

## 🧰 Troubleshooting

<details>
<summary><strong>Slash commands are not appearing</strong></summary>

- Confirm the bot was invited with the `applications.commands` scope.
- Check command registration logs on Render or Cloudflare.
- For guild testing, set `DISCORD_GUILD_ID` to the intended server ID.
- Allow Discord time to propagate global commands.

</details>

<details>
<summary><strong>Setup cannot create roles or channels</strong></summary>

- Confirm the bot has **Manage Roles** and **Manage Channels**.
- Move the bot's role above the roles it should create or manage.
- Review channel overwrites and staff role membership in Discord.

</details>

<details>
<summary><strong>Cloudflare endpoint verification fails</strong></summary>

- Check that the Interactions Endpoint URL is the deployed Worker URL.
- Verify `DISCORD_PUBLIC_KEY` matches the application's Public Key.
- Confirm the Worker is deployed and responding.

</details>

<details>
<summary><strong>Render bot is offline</strong></summary>

- Review service logs and environment variables.
- Confirm `DISCORD_TOKEN` and `DISCORD_CLIENT_ID` are set correctly.
- The Node.js Gateway edition needs a host that keeps its process running; free hosting may sleep or have usage limits.

</details>

## 🎁 Contributing

Suggestions, bug reports, and pull requests are welcome. Please do not include tokens, private Discord invite tokens, or personal member information in issues or contributions.

---

<div align="center">

**Made with 🎄 and a little Christmas magic.**

*Santa's Workshop — bringing festive fun to Discord, one community at a time.* 🎅

</div>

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
| Santa greeting | A festive \x60/santa\x60 welcome message. |
| Christmas countdown | \x60/christmas-countdown\x60 counts down to Christmas Day. |
| Letters to Santa | \x60/letter-to-santa\x60; handling depends on the hosting edition. |
| Server setup | \x60/setup-santa\x60 creates a starter roles-and-channels layout. |
| Welcome & rules panel | \x60/welcome-setup\x60 — Node.js Gateway edition. |
| Festive self-roles | \x60/self-roles\x60 — Node.js Gateway edition, with interactive buttons. |
| Companion website | Static website and changelog pages in \x60website/\x60, deployable on Vercel. |
| Two hosting paths | Cloudflare Workers interactions bot or a Node.js Gateway bot on Render. |

## 🤖 Commands

| Command | Cloudflare Workers | Node.js Gateway |
| --- | :---: | :---: |
| \x60/santa\x60 | ✅ | ✅ |
| \x60/christmas-countdown\x60 | ✅ | ✅ |
| \x60/letter-to-santa\x60 | Starter response; not saved | Can forward to a private mailbox channel |
| \x60/setup-santa\x60 | Starter layout | Server layout setup |
| \x60/welcome-setup\x60 | — | ✅ |
| \x60/self-roles\x60 | — | ✅ |

> Setup commands require **Manage Server**. Server setup also needs **Manage Roles** and **Manage Channels**. Keep the bot's role above the roles it needs to manage.

## 🏗️ Choose your hosting

| ☁️ Cloudflare Workers | 🚀 Node.js Gateway (Render) |
| --- | --- |
| Request-driven Discord interactions | Persistent Discord Gateway connection |
| No continuously running process | Requires a host that keeps the process running |
| Source: \x60cloudflare/worker.js\x60 | Source: \x60src/index.js\x60 |
| Best for lightweight slash-command handling | Best for interactive features and mailbox forwarding |

### Website — Vercel

The static companion site lives in \x60website/\x60.

- **Repository:** \x60dospatch/santas-workshop-bot\x60
- **Root Directory:** \x60website\x60
- **Framework Preset:** \x60Other\x60
- **Output Directory:** \x60. \x60

The bot host and website deployment are separate services.

---

## 🚀 Quick start — Node.js edition

**Requirements:** Node.js 20+ and npm.

\x60\x60\x60bash
npm install
\x60\x60\x60

Create a local \x60.env\x60 file (never commit it):

\x60\x60\x60env
DISCORD_TOKEN=your_bot_token
DISCORD_CLIENT_ID=1580008233995735153
DISCORD_GUILD_ID=your_test_server_id
SANTA_MAILBOX_CHANNEL_ID=your_private_mailbox_channel_id
\x60\x60\x60

Start the bot:

\x60\x60\x60bash
npm start
\x60\x60\x60

For Render, connect this repository as a Web Service and use the repository's \x60render.yaml\x60 configuration, or set:

- **Build command:** \x60npm install\x60
- **Start command:** \x60npm start\x60

Check Render logs for successful login and command registration.

## ☁️ Cloudflare Workers setup

The Worker uses Discord's HTTP Interactions endpoint. It does not use a persistent Gateway connection.

1. Create a Worker named \x60santas-workshop-bot\x60 in Cloudflare Workers & Pages.
2. Deploy the code from \x60cloudflare/worker.js\x60.
3. Add the secrets and variables below in **Settings → Variables and Secrets**.
4. Configure the Discord **Interactions Endpoint URL** to the Worker URL and save it.
5. Register commands using the protected endpoint below.

### Worker secrets

| Name | Type | Purpose |
| --- | --- | --- |
| \x60DISCORD_PUBLIC_KEY\x60 | Secret | Application Public Key from the Discord Developer Portal (hex). |
| \x60DISCORD_TOKEN\x60 | Secret | Bot token. Keep private. |
| \x60REGISTRATION_SECRET\x60 | Secret | Long, random secret used to protect command registration. |
| \x60DISCORD_CLIENT_ID\x60 | Variable | Application ID: \x601580008233995735153\x60. |
| \x60DISCORD_GUILD_ID\x60 | Variable (optional) | Server ID; guild commands register faster during testing. |

Register the Worker commands with a POST request to:

\x60\x60\x60text
https://<your-worker-url>/register-commands
\x60\x60\x60

Include this header:

\x60\x60\x60text
Authorization: Bearer <your REGISTRATION_SECRET>
\x60\x60\x60

The Worker provides \x60GET /\x60 and \x60GET /health\x60 health checks. The Worker edition's letter command is a starter response: it does not store or forward letters.

## 🔐 Discord permissions & privacy

- Invite with the \x60bot\x60 and \x60applications.commands\x60 OAuth2 scopes.
- Grant only the permissions needed for your chosen features, including View Channels, Send Messages, Read Message History, Manage Roles, and Manage Channels as applicable.
- Place the bot's role above the roles it should manage.
- The Node.js edition creates restricted staff rooms for the trusted \x60Santa's Helpers\x60 and \x60Chief Elf\x60 roles and the bot. Review role membership and channel permissions directly in Discord.
- If using \x60SANTA_MAILBOX_CHANNEL_ID\x60, configure that channel so only trusted helpers can read submitted letters.
- Never commit \x60.env\x60, bot tokens, Discord public keys, or registration secrets.

## 📁 Repository map

\x60\x60\x60text
.
├── .github/
│   └── workflows/
│       └── pages.yml        # GitHub Pages workflow
├── cloudflare/
│   └── worker.js            # Discord interactions Worker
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
\x60\x60\x60

## 🧰 Troubleshooting

<details>
<summary><strong>Slash commands are not appearing</strong></summary>

- Confirm the bot was invited with the \x60applications.commands\x60 scope.
- Check command registration logs on Render or Cloudflare.
- For guild testing, set \x60DISCORD_GUILD_ID\x60 to the intended server ID.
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
- Verify \x60DISCORD_PUBLIC_KEY\x60 matches the application's Public Key.
- Confirm the Worker is deployed and responding.

</details>

<details>
<summary><strong>Render bot is offline</strong></summary>

- Review service logs and environment variables.
- Confirm \x60DISCORD_TOKEN\x60 and \x60DISCORD_CLIENT_ID\x60 are set correctly.
- The Node.js Gateway edition needs a host that keeps its process running; free hosting may sleep or have usage limits.

</details>

## 🎁 Contributing

Suggestions, bug reports, and pull requests are welcome. Please do not include tokens, private Discord invite tokens, or personal member information in issues or contributions.

---

<div align="center">

**Made with 🎄 and a little Christmas magic.**

*Santa's Workshop — bringing festive fun to Discord, one community at a time.* 🎅

</div>

# 🚀 Deployment Guide

Santa's Workshop uses separate hosting for the bot and companion website. Choose the bot edition that fits the desired behavior.

## Node.js Gateway bot — Render

1. Create a Render **Web Service** connected to `dospatch/santas-workshop-bot`.
2. Use the repository's `render.yaml` configuration, or enter:
   - Build command: `npm install`
   - Start command: `npm start`
3. Configure the environment variables:

| Variable | Required | Description |
| --- | --- | --- |
| `DISCORD_TOKEN` | Yes | Discord bot token. Store as a secret. |
| `DISCORD_CLIENT_ID` | Yes | Application ID: `1580008233995735153`. |
| `DISCORD_GUILD_ID` | No | Server ID; helps register commands quickly while testing. |
| `SANTA_MAILBOX_CHANNEL_ID` | For letter forwarding | ID of the private text channel used for letters. |

4. Deploy, then check logs for the bot login and slash-command registration.
5. Check the service health endpoint at `/health` (the current handler responds on any path).

A Gateway bot needs a host that keeps the process running; free host plans can have sleep or usage limitations.

## Cloudflare Workers edition

1. Create a Worker and deploy `cloudflare/worker.js`.
2. Add these Worker secrets: `DISCORD_PUBLIC_KEY`, `DISCORD_TOKEN`, and `REGISTRATION_SECRET`.
3. Add these variables: `DISCORD_CLIENT_ID` (application ID `1580008233995735153`) and optionally `DISCORD_GUILD_ID`.
4. Set Discord's **Interactions Endpoint URL** to the deployed Worker URL.
5. Register the commands with a POST request to `https://<your-worker-url>/register-commands` using this header:

```text
Authorization: Bearer <your REGISTRATION_SECRET>
```

The Worker is request-driven and does not maintain a persistent Gateway connection. Its letter command does not save or forward mail.

## Companion website — Vercel

1. Import `dospatch/santas-workshop-bot` in Vercel.
2. Set **Root Directory** to `website`.
3. Choose **Framework Preset: Other**.
4. Set **Output Directory: .**.
5. Deploy the static site.

The website and bot are independent deployments.

## Security checklist

- Keep bot tokens, public-key configuration secrets, and registration secrets out of source control.
- Do not commit your local `.env` file.
- Confirm the bot's role position and permissions in Discord.
- Restrict the mailbox and staff channels to trusted members.
- Review channel permissions after setup rather than relying on channel names alone.

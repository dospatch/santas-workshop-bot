# Santa's Workshop 🎅

Discord community bot + companion website for holiday fun.

## Render bot deployment
Create a **Background Worker** from this repo; Node runtime; build `npm install`; start `npm start`. Configure:
- `DISCORD_TOKEN` (secret token from Discord Developer Portal)
- `DISCORD_CLIENT_ID=1580008233995735153`
- `DISCORD_GUILD_ID` (optional server ID for guild command registration)

## Vercel website
Import repo to Vercel and set Root Directory to `website`; framework Other; output directory `.` (static HTML).

Commands: `/santa`, `/christmas-countdown`, `/letter-to-santa`, `/setup-santa`.
Setup command adds missing starter roles/channels only; it does not delete or modify existing ones. Never commit secrets.


## Health monitoring
The bot also serves a lightweight HTTP health check on the host-provided `PORT` (or port 3000 locally):
- `GET /health` returns HTTP 200 and JSON when the Discord client is connected and ready.
- It returns HTTP 503 while the bot is starting or disconnected, so an uptime monitor can detect bot availability.
- Any other route returns HTTP 404.

For a persistent Node.js Discord Gateway host, use build/install command `npm install` and start command `npm start`. Set `DISCORD_TOKEN` as a private encrypted environment variable, `DISCORD_CLIENT_ID=1580008233995735153`, and optionally `DISCORD_GUILD_ID` for faster guild-scoped slash-command registration. Never place the token in GitHub files or share it in chat. Configure UptimeRobot to monitor the host's public URL plus `/health` using an HTTP monitor.

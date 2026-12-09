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

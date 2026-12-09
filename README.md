# Santa's Workshop 🎅

Discord community bot + companion website for holiday fun.

## Cloudflare Workers bot (free-tier friendly)

The Cloudflare version uses Discord's HTTP Interactions endpoint rather than a persistent Discord Gateway connection. It is implemented in `cloudflare/worker.js` and needs no npm packages.

### Deploy
1. In Cloudflare Dashboard, open **Workers & Pages** and create a Worker named `santas-workshop-bot`.
2. Replace its starter code with the contents of `cloudflare/worker.js` and deploy.
3. In Worker **Settings → Variables and Secrets**, add these secrets:
   - `DISCORD_PUBLIC_KEY` — Public Key from Discord Developer Portal → General Information (hex string).
   - `DISCORD_TOKEN` — bot token (keep private).
   - `REGISTRATION_SECRET` — choose a long, random private value.
4. Add these ordinary variables:
   - `DISCORD_CLIENT_ID` = `1580008233995735153`
   - `DISCORD_GUILD_ID` = your Discord server ID (optional; guild registration appears faster during setup).
5. In Discord Developer Portal → your app → **Interactions Endpoint URL**, set the URL to the deployed Worker URL (the root URL, ending in `workers.dev/`). Save and pass Discord's endpoint verification.
6. Register commands by making a POST request to `https://<your-worker-url>/register-commands` with header `Authorization: Bearer <your REGISTRATION_SECRET>`. This secured endpoint registers the four commands. Do not publish or commit the secret.
7. Invite the bot to your server with the needed permissions. For `/setup-santa`, grant **Manage Roles** and **Manage Channels**; position the bot role appropriately above roles it must create/manage.

The Worker supports `GET /` and `GET /health` for a simple availability check, and slash commands `/santa`, `/christmas-countdown`, `/letter-to-santa`, and `/setup-santa`. The letter command does not persist letter contents. Setup only creates missing starter roles/channels; it does not delete existing items.

### Note about hosting
This Workers edition does not maintain a persistent Gateway connection. It responds to Discord HTTP interactions on demand. Cloudflare's Workers free plan is subject to its current usage limits. Never put bot tokens, public-key secrets, or registration secrets into GitHub source.

## Legacy Node.js Gateway deployment
The original `src/index.js` uses discord.js Gateway and is for a host that supports a persistent Node.js process (not Cloudflare Workers). Build/install: `npm install`; start: `npm start`. Configure `DISCORD_TOKEN`, `DISCORD_CLIENT_ID=1580008233995735153`, and optional `DISCORD_GUILD_ID`. It exposes `/health` on the host-provided `PORT`.

## Vercel website
Import repo to Vercel and set Root Directory to `website`; framework Other; output directory `.`.

Never commit secrets.

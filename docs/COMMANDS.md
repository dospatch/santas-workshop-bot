# 🎅 Command Reference

This page documents the slash commands described by Santa's Workshop.

## Shared commands

| Command | Description |
| --- | --- |
| `/santa` | Sends Santa's festive greeting. |
| `/christmas-countdown` | Shows the days remaining until Christmas. |
| `/letter-to-santa` | Accepts a wish letter. The handling differs by hosting edition. |
| `/setup-santa` | Creates a starter roles-and-channels layout. |

## Node.js Gateway commands

| Command | Description |
| --- | --- |
| `/welcome-setup` | Posts the welcome and rules panel. |
| `/self-roles` | Posts interactive buttons for joining or leaving festive teams. |

## Required permissions

Server setup commands require **Manage Server**. The bot also needs **Manage Roles** and **Manage Channels** for the server layout actions. Keep the bot's role above the roles it needs to manage.

## Letter behavior & privacy

- **Cloudflare Workers:** `/letter-to-santa` returns a starter response. It does not save or forward letters.
- **Node.js Gateway:** letters can be forwarded to the configured `SANTA_MAILBOX_CHANNEL_ID` channel. Restrict that channel to trusted helpers.

Please verify role permissions and private-channel access directly in Discord after setup.

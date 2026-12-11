# 🎅 Santa's Workshop — Command Reference

This reference follows the Node.js Gateway bot command registrations in `src/index.js`. Commands appear in Discord after the bot starts and registers them.

## 🎄 Community commands

| Command | What it does |
| --- | --- |
| `/santa` | Get a festive greeting from Santa. |
| `/christmas-countdown` | See the countdown to Christmas. |
| `/letter-to-santa` | Send a wish letter. Forwarding depends on the configured mailbox channel. |
| `/workshop-stats` | View live server member, channel, and role statistics. |\n| `/mrs-claus` | Get a Mrs. Claus greeting or baking tip. |\n| `/kindness-challenge` | Get a daily kindness prompt. |
| `/workshop-profile` | View your Workshop coins, check-ins, and Nice/Naughty status. |
| `/wish-list` | Share your holiday wishes. |
| `/workshop-coins` | Check your coin balance. |
| `/daily-gift` | Claim the daily coin gift. |
| `/christmas-trivia` | Answer a Christmas trivia question for coins. |
| `/snowball-fight` | Play the snowball mini-game. |
| `/secret-santa action:Join/Leave` | Opt into or out of the Secret Santa activity. |
| `/advent-reward` | Claim today's Advent reward. |
| `/leaderboard` | View the Workshop coin leaderboard. |
| `/setup-tickets` | Publish or refresh the private support dropdown with six ticket categories; existing panel is refreshed instead of duplicated. |\n| `/ticket reason:<reason>` | Open a private support ticket. |
| `/ticket-close` | Close the current support ticket. |
| `/workshop-help` | Display the expanded command center guide for community, events, tickets, updates, and staff tools. |
| `/workshop-changelog` | View recent grouped updates from the changelog channel. |
| `/workshop-issue title:<title> details:<details> severity:<level> status:<status>` | Staff posts a formatted issue embed to the bug-reports channel. Severity: Low, Medium, High, Critical. Status: Open, Investigating, In Progress, Monitoring, Resolved. |
| `/workshop-issue-update issue_id:<ID> status:<status> update:<note>` | Staff updates the existing issue embed status and optionally adds a progress or resolution note. Issue IDs begin with `WS-`. The issue ID lookup first uses memory, then recovers the matching embed by scanning up to the latest 500 messages in the bug-reports channel after a bot restart (ensure Discord message history is accessible). |

## 🎁 Events and community contributions

| Command | What it does |
| --- | --- |
| `/giveaway prize:<prize> duration:<minutes> winners:<count>` | Start a giveaway with entry button and winner selection. |
| `/giveaway-end message_id:<id>` | End a giveaway early. |
| `/workshop-event title:<title> details:<details> when:<when>` | Post an event with RSVP toggle. |
| `/suggestion idea:<idea>` | Submit a community suggestion. |

## 🛠️ Server setup and staff tools

| Command | What it does |
| --- | --- |
| `/setup-santa` | Create the starter roles and channels; setup is designed to retain existing items. |
| `/workshop-permissions` | Repair staff role and channel permissions. |
| `/welcome-setup` | Configure the welcome message and rules acceptance panel. |
| `/self-roles` | Post the festive self-role buttons. |
| `/nice-naughty member:<member> list:<Nice/Naughty>` | Assign a member to a seasonal list. |
| `/workshop-update added:<text> fixed:<text> bugs:<text> roadmap:<text>` | Staff publishes one grouped changelog embed with any supplied sections, including Roadmap. |

## 🐛 Workshop Issue Center

- `/workshop-issue title:<title> details:<details> severity:<level> status:<state>` posts a compact issue embed with a `WS-...` tracking ID, severity, reporter, and current status in `#bug-reports`.
- `/workshop-issue-update issue_id:<WS-ID> status:<state> update:<note>` edits the original report. It updates the status in place and replaces the prior progress/resolution note instead of stacking duplicate note fields, keeping the embed readable on mobile.
- After a bot restart, issue lookup can recover tracking IDs by scanning up to the latest 500 messages in the recognized issue channel. Keep report embeds in Discord and allow the bot to read message history.

## Permissions

- Server setup and permission repair require appropriate Discord permissions; setup actions need **Manage Roles** and **Manage Channels**.
- Posting a grouped update requires **Manage Server**.
- Ticket access is limited to the ticket requester, the bot, and configured Workshop staff roles.
- Place the bot's role above roles it needs to manage. Discord role hierarchy can block changes even when permissions appear enabled.

## Data persistence note

The current Gateway implementation stores several gameplay records (including coin profiles, daily/advent claims, Secret Santa signups, tickets, trivia state, giveaways, and event RSVPs) in process memory. These records can reset when the bot restarts or redeploys. Treat the features as a starter implementation, not durable storage.

## Letter privacy

- **Cloudflare Workers edition:** the letter command returns a starter response and does not save or forward letters.
- **Node.js Gateway edition:** letters can be forwarded to the configured `SANTA_MAILBOX_CHANNEL_ID`; restrict that channel to trusted helpers.



Ticket closure: `/ticket-close` and the ticket panel's Close Ticket button both attempt to save a transcript before deleting the ticket channel. Both closure paths can identify the ticket opener from the channel topic after an in-memory tracker reset.

Transcript retention is disabled by default. On the Node.js bot host, set `TICKET_TRANSCRIPT_CHANNEL_IDS` to a JSON object mapping server IDs to explicitly chosen text-channel IDs, for example `{"123456789012345678":"234567890123456789"}`. Restart the bot after changing it. `/setup-tickets` no longer creates, moves, or reuses transcript channels by name.

Create a dedicated private text channel: deny **View Channel** to `@everyone`, grant access only to the staff roles used by the ticket (`Santa's Helpers`, `Chief Elf`, `🛡️ Moderator`, `Moderator`, or `Head Elf`), and grant the bot **View Channel**, **Send Messages**, **Attach Files**, and **Embed Links**. Do not add direct member view grants other than the bot. Administrators and the server owner retain Discord's inherent access. Review staff role membership before enabling retention.

Before every export, the bot fetches the configured channel, ticket, roles, and full member list. It rejects public/non-staff role access (including empty roles), direct member view grants, and effective readers who cannot read the original ticket. If configuration is absent, invalid, unsafe, or cannot be verified (including a failed member fetch), no transcript or owner metadata is sent. Closure still deletes the ticket as before; validation/export failures are logged on the bot host. Enable the existing **Server Members Intent** in the Discord application so the full member fetch can succeed.

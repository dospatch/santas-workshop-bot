# Santa's Workshop — Project Roadmap

This page is the central checklist for coordinating the Santa Claus bot, Mrs. Claus bot, Discord community, website, and hosting. It is intentionally additive: keep existing commands, files, and Discord channels unless a verified fix requires a change.

## Project home

- GitHub repository: [dospatch/santas-workshop-bot](https://github.com/dospatch/santas-workshop-bot)
- Node.js Gateway entry point: `src/index.js`
- Santa bot module: `src/santa-claus.js`
- Mrs. Claus bot module: `src/mrs-claus.js`
- Cloudflare Worker: `cloudflare/worker.js`
- Website: `website/`
- Command guide: `docs/COMMANDS.md`
- Deployment guide: `docs/DEPLOYMENT.md`

## Current project components

- [x] Santa Claus bot module exists.
- [x] Mrs. Claus bot module exists.
- [x] Companion website and changelog page exist.
- [x] Render configuration exists.
- [x] Cloudflare Worker edition exists.
- [x] Deployment and command documentation exist.

## Feature coordination checklist

### Santa Claus bot
- [ ] Verify all Santa slash commands register and respond in the target Discord server.
- [ ] Keep Santa greeting, Christmas countdown, announcements, activities, jokes, facts, wishlist prompts, kindness activity, gift ideas, workshop information, and help commands grouped under Santa's command namespace.
- [ ] Verify announcements use the configured channel ID and provide a helpful setup message when it is missing.

### Mrs. Claus bot
- [ ] Verify Mrs. Claus commands register independently from Santa's.
- [ ] Keep Mrs. Claus chat replies usable without requiring a paid AI API key; AI-powered replies should remain an optional enhancement when credentials are configured.
- [ ] Verify her greeting, chat, activities, recipes/crafts, wishlist help, and help command as implemented.

### Discord community
- [ ] Audit the existing server layout before setup changes.
- [ ] Make setup safe to rerun: detect existing matching roles/categories/channels and reuse them instead of duplicating.
- [ ] Add or maintain a Discord changelog channel.
- [ ] Group update notes into one clear announcement per release rather than posting a separate message for every small change.
- [ ] Keep staff-only tools restricted to the appropriate roles and channels.

### Website and updates
- [ ] Keep website command references aligned with the commands actually registered by each bot.
- [ ] Check website navigation and command pages for broken routes (including any `not_found` responses).
- [ ] Present update notes in grouped Added / Fixed / Bugs sections.
- [ ] Keep the website changelog and Discord release announcement consistent.

### Reliability and hosting
- [ ] Run GitHub Actions and address newly failing checks.
- [ ] Verify Render start command and required environment variables.
- [ ] Verify Cloudflare Worker health and command registration only when that hosting option is in use.
- [ ] Document free-tier sleep, limits, and uptime trade-offs honestly; do not promise uninterrupted free hosting.
- [ ] Never commit bot tokens, API keys, registration secrets, or private member data.

## Release checklist

Before calling a release complete:

1. Confirm the relevant command names and behavior against the source.
2. Check for duplicate command registrations and duplicate Discord setup items.
3. Run the repository's available checks/workflows.
4. Update `docs/COMMANDS.md` and `website/changelog.html` if commands or public features changed.
5. Publish one grouped update message with **Added**, **Fixed**, and **Bugs / Known Issues** sections.
6. Verify the live Render/website deployment where access is available.

## Cost preference

Aim for a free or low-cost setup. Optional paid services (such as AI API usage or paid always-on hosting) must not be treated as required for the basic Santa or Mrs. Claus experience.

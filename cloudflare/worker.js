const COMMANDS = [
  { name: "santa", description: "Get a greeting from Santa" },
  { name: "christmas-countdown", description: "Countdown to Christmas" },
  { name: "letter-to-santa", description: "Send Santa a private wish letter", options: [{ type: 3, name: "letter", description: "Your letter", required: true, max_length: 1500 }] },
  { name: "setup-santa", description: "Create starter roles and channels" }
];
const EPHEMERAL = 64;
const reply = (content, ephemeral = true) => ({ type: 4, data: { content, ...(ephemeral ? { flags: EPHEMERAL } : {}) } });
async function verifySignature(request, body, publicKeyHex) {
  const signature = request.headers.get("X-Signature-Ed25519");
  const timestamp = request.headers.get("X-Signature-Timestamp");
  if (!signature || !timestamp || !publicKeyHex) return false;
  try {
    const keyBytes = Uint8Array.from(publicKeyHex.match(/.{1,2}/g), b => parseInt(b, 16));
    const sigBytes = Uint8Array.from(signature.match(/.{1,2}/g), b => parseInt(b, 16));
    const key = await crypto.subtle.importKey("raw", keyBytes, { name: "Ed25519" }, false, ["verify"]);
    return await crypto.subtle.verify({ name: "Ed25519" }, key, sigBytes, new TextEncoder().encode(timestamp + body));
  } catch { return false; }
}
async function discord(env, path, method = "GET", body) {
  const response = await fetch("https://discord.com/api/v10" + path, {
    method, headers: { Authorization: "Bot " + env.DISCORD_TOKEN, "Content-Type": "application/json" },
    ...(body === undefined ? {} : { body: JSON.stringify(body) })
  });
  if (!response.ok) throw new Error("Discord API returned " + response.status);
  return response.status === 204 ? null : response.json();
}
async function setupGuild(env, guildId) {
  const [roles, channels] = await Promise.all([discord(env, "/guilds/" + guildId + "/roles"), discord(env, "/guilds/" + guildId + "/channels")]);
  let madeRoles = 0, madeChannels = 0;
  for (const role of [
    { name: "Santa's Helpers", color: 0xC93C46 },
    { name: "Elf Team", color: 0x3E9565 },
    { name: "Reindeer Crew", color: 0x8B6B45 },
    { name: "Nice List", color: 0xF5D88A },
    { name: "Holiday Event Team", color: 0x6D5ACF }
  ]) {
    if (!roles.some(r => r.name === role.name)) { await discord(env, "/guilds/" + guildId + "/roles", "POST", role); madeRoles++; }
  }
  const layout = [
    { category: "🎄 START HERE", channels: ["welcome", "rules", "announcements"] },
    { category: "🎅 SANTA'S WORKSHOP", channels: ["letters-to-santa", "christmas-countdown", "holiday-events"] },
    { category: "☃️ COMMUNITY", channels: ["general", "holiday-photos", "gifts-and-giveaways"] }
  ];
  for (const group of layout) {
    let parent = channels.find(c => c.name === group.category && c.type === 4);
    if (!parent) { parent = await discord(env, "/guilds/" + guildId + "/channels", "POST", { name: group.category, type: 4 }); madeChannels++; }
    for (const name of group.channels) {
      if (!channels.some(c => c.name === name && c.type === 0 && c.parent_id === parent.id)) {
        await discord(env, "/guilds/" + guildId + "/channels", "POST", { name, type: 0, parent_id: parent.id });
        madeChannels++;
      }
    }
  }
  return { madeRoles, madeChannels };
}
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "GET" && (url.pathname === "/" || url.pathname === "/health")) return Response.json({ status: "ok", service: "santas-workshop-cloudflare-worker" });
    if (request.method === "POST" && url.pathname === "/register-commands") {
      if (!env.REGISTRATION_SECRET || request.headers.get("Authorization") !== "Bearer " + env.REGISTRATION_SECRET) return new Response("Unauthorized", { status: 401 });
      const endpoint = env.DISCORD_GUILD_ID ? "/applications/" + env.DISCORD_CLIENT_ID + "/guilds/" + env.DISCORD_GUILD_ID + "/commands" : "/applications/" + env.DISCORD_CLIENT_ID + "/commands";
      const result = await discord(env, endpoint, "PUT", COMMANDS);
      return Response.json({ registered: result.length, command_names: COMMANDS.map(c => c.name) });
    }
    if (request.method !== "POST" || url.pathname !== "/") return new Response("Not found", { status: 404 });
    const body = await request.text();
    if (!await verifySignature(request, body, env.DISCORD_PUBLIC_KEY)) return new Response("Invalid request signature", { status: 401 });
    let interaction;
    try { interaction = JSON.parse(body); } catch { return new Response("Bad JSON", { status: 400 }); }
    if (interaction.type === 1) return Response.json({ type: 1 });
    if (interaction.type !== 2) return Response.json(reply("Unsupported interaction."));
    const cmd = interaction.data?.name;
    if (cmd === "santa") return Response.json(reply("🎅 Ho ho ho! Welcome to Santa's Workshop! 🎄"));
    if (cmd === "christmas-countdown") {
      const now = new Date(), year = now.getUTCFullYear();
      let christmas = new Date(Date.UTC(year, 11, 25));
      if (now >= christmas) christmas = new Date(Date.UTC(year + 1, 11, 25));
      const days = Math.ceil((christmas - now) / 86400000);
      return Response.json(reply("🎄 " + days + " days until Christmas!"));
    }
    if (cmd === "letter-to-santa") return Response.json(reply("📬 Your letter was delivered to Santa's mailbox! This starter bot does not store letters."));
    if (cmd === "setup-santa") {
      const permissions = BigInt(interaction.member?.permissions || "0");
      if ((permissions & 32n) !== 32n) return Response.json(reply("Manage Server permission is required."));
      if (!interaction.guild_id) return Response.json(reply("Use this command inside your server."));
      try {
        const result = await setupGuild(env, interaction.guild_id);
        return Response.json(reply("🎅 Workshop setup complete. Created " + result.madeRoles + " roles and " + result.madeChannels + " channels across START HERE, SANTA'S WORKSHOP, and COMMUNITY. Existing items were left unchanged."));
      } catch (error) {
        console.error(error);
        return Response.json(reply("Setup could not finish. Check the bot's Manage Roles / Manage Channels permissions, role position, and Cloudflare logs."));
      }
    }
    return Response.json(reply("Unknown command."));
  }
};
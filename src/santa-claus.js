require("dotenv").config();
const { Client, GatewayIntentBits, REST, Routes, SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require("discord.js");
const http = require("node:http");

const { DISCORD_TOKEN, DISCORD_CLIENT_ID, DISCORD_GUILD_ID, SANTA_ANNOUNCEMENTS_CHANNEL_ID } = process.env;
if (!DISCORD_TOKEN || !DISCORD_CLIENT_ID || !DISCORD_GUILD_ID) {
  throw new Error("Set DISCORD_TOKEN, DISCORD_CLIENT_ID, and DISCORD_GUILD_ID in this Render service.");
}

const commands = [
  new SlashCommandBuilder().setName("santa").setDescription("Get a greeting from Santa Claus"),
  new SlashCommandBuilder().setName("santa-countdown").setDescription("Get the Christmas countdown"),
  new SlashCommandBuilder().setName("santa-announce").setDescription("Post a Santa announcement (Manage Server)").addStringOption(o => o.setName("message").setDescription("Announcement text").setRequired(true).setMaxLength(1800)).setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
].map(c => c.toJSON());

const client = new Client({ intents: [GatewayIntentBits.Guilds] });
client.once("clientReady", async () => {
  console.log("🎅 Santa Claus Bot online as " + client.user.tag);
  try {
    await new REST({ version: "10" }).setToken(DISCORD_TOKEN).put(
      Routes.applicationGuildCommands(DISCORD_CLIENT_ID, DISCORD_GUILD_ID), { body: commands }
    );
    console.log("Santa commands registered to the configured Workshop server.");
  } catch (error) { console.error("Santa command registration failed:", error); }
});
client.on("interactionCreate", async interaction => {
  if (!interaction.isChatInputCommand()) return;
  try {
    if (interaction.commandName === "santa") {
      return interaction.reply({ content: "🎅 Ho ho ho! Welcome to Santa’s Workshop! Keep spreading Christmas cheer! 🎄", ephemeral: true });
    }
    if (interaction.commandName === "santa-countdown") {
      const now = new Date();
      let year = now.getFullYear();
      const christmas = new Date(year, 11, 25);
      if (now >= christmas) year++;
      const target = new Date(year, 11, 25);
      const days = Math.max(0, Math.ceil((target - now) / 86400000));
      return interaction.reply({ content: days === 0 ? "🎄 Merry Christmas! Christmas is here!" : "🎄 **" + days + " days until Christmas!** Ho ho ho!", ephemeral: true });
    }
    if (interaction.commandName === "santa-announce") {
      if (!interaction.memberPermissions?.has(PermissionFlagsBits.ManageGuild)) return interaction.reply({ content: "Manage Server permission is required.", ephemeral: true });
      if (!SANTA_ANNOUNCEMENTS_CHANNEL_ID) return interaction.reply({ content: "Santa announcements channel is not configured. Add SANTA_ANNOUNCEMENTS_CHANNEL_ID to this Render service.", ephemeral: true });
      const channel = await client.channels.fetch(SANTA_ANNOUNCEMENTS_CHANNEL_ID).catch(() => null);
      if (!channel?.isTextBased()) return interaction.reply({ content: "Configured Santa announcements channel was not found.", ephemeral: true });
      const embed = new EmbedBuilder().setColor(0xc62828).setTitle("🎅 Santa Claus Announcement").setDescription(interaction.options.getString("message", true)).setFooter({ text: "Santa’s Workshop" }).setTimestamp();
      await channel.send({ embeds: [embed] });
      return interaction.reply({ content: "🎄 Santa’s announcement was posted.", ephemeral: true });
    }
  } catch (error) {
    console.error("Santa command error:", error);
    if (interaction.deferred || interaction.replied) await interaction.followUp({ content: "Santa had a little workshop hiccup. Please try again.", ephemeral: true }).catch(() => {});
    else await interaction.reply({ content: "Santa had a little workshop hiccup. Please try again.", ephemeral: true }).catch(() => {});
  }
});
const healthServer = http.createServer((req, res) => { res.writeHead(client.isReady() ? 200 : 503, { "content-type": "application/json" }); res.end(JSON.stringify({ status: client.isReady() ? "ok" : "starting", bot: "santa-claus" })); });
healthServer.listen(Number(process.env.PORT) || 10000, "0.0.0.0", () => console.log("Santa health endpoint listening."));
client.login(DISCORD_TOKEN).catch(error => { console.error("Santa bot login failed:", error); process.exitCode = 1; });

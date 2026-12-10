require("dotenv").config();
const { Client, GatewayIntentBits, REST, Routes, SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require("discord.js");
const http = require("node:http");

const { DISCORD_TOKEN, DISCORD_CLIENT_ID, DISCORD_GUILD_ID, SANTA_ANNOUNCEMENTS_CHANNEL_ID } = process.env;
if (!DISCORD_TOKEN || !DISCORD_CLIENT_ID || !DISCORD_GUILD_ID) throw new Error("Set DISCORD_TOKEN, DISCORD_CLIENT_ID, and DISCORD_GUILD_ID in this Render service.");

const commands = [
  new SlashCommandBuilder().setName("santa").setDescription("Get a greeting from Santa Claus"),
  new SlashCommandBuilder().setName("santa-countdown").setDescription("Get the Christmas countdown"),
  new SlashCommandBuilder().setName("santa-announce").setDescription("Post a Santa announcement (Manage Server)").addStringOption(o => o.setName("message").setDescription("Announcement text").setRequired(true).setMaxLength(1800)).setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  new SlashCommandBuilder().setName("santa-activity").setDescription("Get a fun Christmas activity"),
  new SlashCommandBuilder().setName("santa-joke").setDescription("Hear a Christmas joke"),
  new SlashCommandBuilder().setName("santa-fact").setDescription("Discover a Christmas fact"),
  new SlashCommandBuilder().setName("santa-wishlist").setDescription("Get a prompt for your Christmas wishlist"),
  new SlashCommandBuilder().setName("santa-naughty-nice").setDescription("Play the fun Naughty or Nice activity"),
  new SlashCommandBuilder().setName("santa-gift").setDescription("Get a thoughtful gift idea"),
  new SlashCommandBuilder().setName("santa-workshop").setDescription("Learn about Santa’s Workshop"),
  new SlashCommandBuilder().setName("santa-help").setDescription("Show all Santa Claus bot commands")
].map(c => c.toJSON());

const client = new Client({ intents: [GatewayIntentBits.Guilds] });
client.once("clientReady", async () => {
  console.log("🎅 Santa Claus Bot online as " + client.user.tag);
  try {
    await new REST({ version: "10" }).setToken(DISCORD_TOKEN).put(Routes.applicationGuildCommands(DISCORD_CLIENT_ID, DISCORD_GUILD_ID), { body: commands });
    console.log("Santa commands registered to the configured Workshop server.");
  } catch (error) { console.error("Santa command registration failed:", error); }
});
const pick = list => list[Math.floor(Math.random() * list.length)];
client.on("interactionCreate", async interaction => {
  if (!interaction.isChatInputCommand()) return;
  try {
    const cmd = interaction.commandName;
    if (cmd === "santa") return interaction.reply({ content: "🎅 Ho ho ho! Welcome to Santa’s Workshop! Keep spreading Christmas cheer! 🎄", ephemeral: true });
    if (cmd === "santa-countdown") {
      const now = new Date(); let year = now.getFullYear(); const christmas = new Date(year, 11, 25); if (now >= christmas) year++;
      const target = new Date(year, 11, 25); const days = Math.max(0, Math.ceil((target - now) / 86400000));
      return interaction.reply({ content: days === 0 ? "🎄 Merry Christmas! Christmas is here!" : "🎄 **" + days + " days until Christmas!** Ho ho ho!", ephemeral: true });
    }
    if (cmd === "santa-announce") {
      if (!interaction.memberPermissions?.has(PermissionFlagsBits.ManageGuild)) return interaction.reply({ content: "Manage Server permission is required.", ephemeral: true });
      if (!SANTA_ANNOUNCEMENTS_CHANNEL_ID) return interaction.reply({ content: "Santa announcements channel is not configured. Add SANTA_ANNOUNCEMENTS_CHANNEL_ID to this Render service.", ephemeral: true });
      const channel = await client.channels.fetch(SANTA_ANNOUNCEMENTS_CHANNEL_ID).catch(() => null);
      if (!channel?.isTextBased()) return interaction.reply({ content: "Configured Santa announcements channel was not found.", ephemeral: true });
      const embed = new EmbedBuilder().setColor(0xc62828).setTitle("🎅 Santa Claus Announcement").setDescription(interaction.options.getString("message", true)).setFooter({ text: "Santa’s Workshop" }).setTimestamp();
      await channel.send({ embeds: [embed] }); return interaction.reply({ content: "🎄 Santa’s announcement was posted.", ephemeral: true });
    }
    if (cmd === "santa-activity") return interaction.reply({ content: "🎄 **Santa’s Christmas Activity**\n"+pick(["Make a paper snowflake and share a picture.","Create a Christmas playlist with friends.","Decorate a gingerbread cookie.","Share your favorite holiday memory.","Write a kind holiday note to someone."]), ephemeral: true });
    if (cmd === "santa-joke") return interaction.reply({ content: "🎅 **Christmas Joke:** "+pick(["What do elves learn in school? The elf-abet!","Why does Santa go down the chimney? Because it soot-s him!","What is Santa’s favorite kind of music? Wrap music!"]), ephemeral: true });
    if (cmd === "santa-fact") return interaction.reply({ content: "🎄 **Christmas Fact:** "+pick(["The tradition of decorating Christmas trees became popular in 19th-century Britain.","Rudolph was created for a department-store promotion in 1939.","The word “Christmas” comes from “Christ’s Mass.”"]), ephemeral: true });
    if (cmd === "santa-wishlist") return interaction.reply({ content: "📜 **Santa’s Wishlist Prompt**\nWhat is one thing you wish for, one kind thing you can do, and one memory you hope to make this Christmas?", ephemeral: true });
    if (cmd === "santa-naughty-nice") return interaction.reply({ content: "🎅 **Naughty or Nice?** This is just for fun! Think of one nice thing you did today—and one kind thing you’ll do tomorrow. Santa cheers for kindness! 🎄", ephemeral: true });
    if (cmd === "santa-gift") return interaction.reply({ content: "🎁 **Santa’s Gift Idea:** "+pick(["A handwritten note with a heartfelt message.","A cozy blanket and a movie night.","A personalized photo or memory book.","A homemade treat.","A small experience shared together."]), ephemeral: true });
    if (cmd === "santa-workshop") return interaction.reply({ content: "🏠 **Santa’s Workshop**\nA festive community for Christmas cheer, activities, announcements, and spreading kindness. Ho ho ho! 🎄", ephemeral: true });
    if (cmd === "santa-help") return interaction.reply({ content: "🎅 **Santa Claus Commands**\n/santa — Greeting\n/santa-countdown — Countdown to Christmas\n/santa-announce — Staff announcement\n/santa-activity — Christmas activity\n/santa-joke — Christmas joke\n/santa-fact — Christmas fact\n/santa-wishlist — Wishlist prompt\n/santa-naughty-nice — Fun kindness activity\n/santa-gift — Gift idea\n/santa-workshop — Workshop info\n/santa-help — Command list", ephemeral: true });
  } catch (error) {
    console.error("Santa command error:", error);
    const msg = "Santa had a little workshop hiccup. Please try again.";
    if (interaction.deferred || interaction.replied) await interaction.followUp({ content: msg, ephemeral: true }).catch(() => {});
    else await interaction.reply({ content: msg, ephemeral: true }).catch(() => {});
  }
});
const healthServer = http.createServer((req, res) => { res.writeHead(client.isReady() ? 200 : 503, { "content-type": "application/json" }); res.end(JSON.stringify({ status: client.isReady() ? "ok" : "starting", bot: "santa-claus" })); });
healthServer.listen(Number(process.env.PORT) || 10000, "0.0.0.0", () => console.log("Santa health endpoint listening."));
client.login(DISCORD_TOKEN).catch(error => { console.error("Santa bot login failed:", error); process.exitCode = 1; });
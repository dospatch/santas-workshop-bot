require("dotenv").config();
const { Client, GatewayIntentBits, REST, Routes, SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const http = require("node:http");

const { DISCORD_TOKEN, DISCORD_CLIENT_ID, DISCORD_GUILD_ID, MRS_CLAUS_WELCOME_CHANNEL_ID } = process.env;
if (!DISCORD_TOKEN || !DISCORD_CLIENT_ID || !DISCORD_GUILD_ID) {
  throw new Error("Set DISCORD_TOKEN, DISCORD_CLIENT_ID, and DISCORD_GUILD_ID in this Render service.");
}

const commands = [
  new SlashCommandBuilder().setName("mrs-claus").setDescription("Get a warm greeting from Mrs. Claus"),
  new SlashCommandBuilder().setName("mrs-kindness").setDescription("Get a North Pole kindness challenge"),
  new SlashCommandBuilder().setName("mrs-cookie-tip").setDescription("Get a Mrs. Claus holiday baking tip")
].map(c => c.toJSON());

const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers] });
client.once("clientReady", async () => {
  console.log("🤶 Mrs. Claus Bot online as " + client.user.tag);
  try {
    await new REST({ version: "10" }).setToken(DISCORD_TOKEN).put(
      Routes.applicationGuildCommands(DISCORD_CLIENT_ID, DISCORD_GUILD_ID), { body: commands }
    );
    console.log("Mrs. Claus commands registered to the configured Workshop server.");
  } catch (error) { console.error("Mrs. Claus command registration failed:", error); }
});
client.on("guildMemberAdd", async member => {
  if (!MRS_CLAUS_WELCOME_CHANNEL_ID) return;
  try {
    const channel = await client.channels.fetch(MRS_CLAUS_WELCOME_CHANNEL_ID).catch(() => null);
    if (!channel?.isTextBased()) return;
    const embed = new EmbedBuilder().setColor(0xf06292).setTitle("🤶 A warm welcome to Santa’s Workshop!").setDescription("Welcome " + member + "! Mrs. Claus is so happy you’re here. Please check the rules and enjoy our festive community! ❤️").setThumbnail(member.user.displayAvatarURL({ size: 256 })).setTimestamp();
    await channel.send({ embeds: [embed], allowedMentions: { users: [member.id] } });
  } catch (error) { console.error("Mrs. Claus welcome message failed:", error); }
});
client.on("interactionCreate", async interaction => {
  if (!interaction.isChatInputCommand()) return;
  try {
    if (interaction.commandName === "mrs-claus") {
      const greetings = [
        "🤶 Mrs. Claus says: Welcome, dear friend! May your day be filled with kindness and Christmas cheer. ❤️",
        "🍪 Mrs. Claus says: A little kindness is the sweetest treat of all!",
        "🎄 Mrs. Claus says: You belong in our Workshop family. Make someone smile today!"
      ];
      return interaction.reply({ content: greetings[Math.floor(Math.random() * greetings.length)], ephemeral: true });
    }
    if (interaction.commandName === "mrs-kindness") {
      const challenges = ["Send a heartfelt thank-you to someone.", "Welcome a new member into the conversation.", "Offer a kind compliment today.", "Help someone with a small task.", "Check in on a friend and ask how they are doing."];
      const index = Math.floor(Date.now() / 86400000) % challenges.length;
      return interaction.reply({ content: "❤️ **Mrs. Claus’s Kindness Challenge**\n" + challenges[index] + "\n\nSpread a little warmth around the Workshop!", ephemeral: true });
    }
    if (interaction.commandName === "mrs-cookie-tip") {
      const tips = ["Chill cookie dough before baking to help cookies keep their shape.", "Measure flour by spooning it into the cup and leveling it off.", "Let cookies rest on the baking sheet for a few minutes before moving them.", "A pinch of salt can bring out the sweetness in holiday cookies."];
      return interaction.reply({ content: "🍪 **Mrs. Claus’s Baking Tip:** " + tips[Math.floor(Math.random() * tips.length)], ephemeral: true });
    }
  } catch (error) {
    console.error("Mrs. Claus command error:", error);
    if (interaction.deferred || interaction.replied) await interaction.followUp({ content: "Mrs. Claus had a small workshop hiccup. Please try again.", ephemeral: true }).catch(() => {});
    else await interaction.reply({ content: "Mrs. Claus had a small workshop hiccup. Please try again.", ephemeral: true }).catch(() => {});
  }
});
const healthServer = http.createServer((req, res) => { res.writeHead(client.isReady() ? 200 : 503, { "content-type": "application/json" }); res.end(JSON.stringify({ status: client.isReady() ? "ok" : "starting", bot: "mrs-claus" })); });
healthServer.listen(Number(process.env.PORT) || 10000, "0.0.0.0", () => console.log("Mrs. Claus health endpoint listening."));
client.login(DISCORD_TOKEN).catch(error => { console.error("Mrs. Claus bot login failed:", error); process.exitCode = 1; });

require("dotenv").config();
const { Client, GatewayIntentBits, REST, Routes, SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const http = require("node:http");

const { DISCORD_TOKEN, DISCORD_CLIENT_ID, DISCORD_GUILD_ID, MRS_CLAUS_WELCOME_CHANNEL_ID, OPENAI_API_KEY } = process.env;
if (!DISCORD_TOKEN || !DISCORD_CLIENT_ID || !DISCORD_GUILD_ID) throw new Error("Set DISCORD_TOKEN, DISCORD_CLIENT_ID, and DISCORD_GUILD_ID in this Render service.");

const commands = [
  new SlashCommandBuilder().setName("mrs-claus").setDescription("Get a warm greeting from Mrs. Claus"),\n  new SlashCommandBuilder().setName("mrs-reply").setDescription("Chat with Mrs. Claus; she replies warmly").addStringOption(o => o.setName("message").setDescription("What would you like to ask Mrs. Claus?").setRequired(true).setMaxLength(600)),
  new SlashCommandBuilder().setName("mrs-welcome").setDescription("Get a warm Workshop welcome"),
  new SlashCommandBuilder().setName("mrs-goodnight").setDescription("Get a cozy goodnight message"),
  new SlashCommandBuilder().setName("mrs-cookie").setDescription("Get a holiday cookie recipe tip"),
  new SlashCommandBuilder().setName("mrs-crafts").setDescription("Get a Christmas craft idea"),
  new SlashCommandBuilder().setName("mrs-activity").setDescription("Get a cheerful holiday activity"),
  new SlashCommandBuilder().setName("mrs-gift-guide").setDescription("Get a thoughtful gift suggestion"),
  new SlashCommandBuilder().setName("mrs-letter").setDescription("Get a prompt for writing to Mrs. Claus"),
  new SlashCommandBuilder().setName("mrs-kindness").setDescription("Get a North Pole kindness challenge"),
  new SlashCommandBuilder().setName("mrs-workshop").setDescription("Get Mrs. Claus Workshop help"),
  new SlashCommandBuilder().setName("mrs-help").setDescription("Show all Mrs. Claus bot commands"),
  new SlashCommandBuilder().setName("mrs-cookie-tip").setDescription("Get a Mrs. Claus holiday baking tip")
].map(c => c.toJSON());

const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers] });
client.once("clientReady", async () => {
  console.log("🤶 Mrs. Claus Bot online as " + client.user.tag);
  try {
    await new REST({ version: "10" }).setToken(DISCORD_TOKEN).put(Routes.applicationGuildCommands(DISCORD_CLIENT_ID, DISCORD_GUILD_ID), { body: commands });
    console.log("Mrs. Claus commands registered to the configured Workshop server.");
  } catch (error) { console.error("Mrs. Claus command registration failed:", error); }
});
const pick = list => list[Math.floor(Math.random() * list.length)];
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
    const cmd = interaction.commandName;
    if (cmd === "mrs-reply") {
      const message = interaction.options.getString("message", true);
      const channelContext = [interaction.channel?.name, interaction.channel?.parent?.name].filter(Boolean).join(" ").toLowerCase();
      const supportMode = /ticket|support|helpdesk|help-desk|staff[- ]?help|report/.test(channelContext);
      const systemPrompt = supportMode
        ? "You are a normal, friendly Discord support assistant helping with a support ticket or report. Speak naturally and clearly, without Santa/Mrs. Claus roleplay, Christmas wording, emojis, or festive persona. Ask relevant follow-up questions, explain steps plainly, stay respectful, and never claim you performed an action you did not. For sensitive or serious issues, handle them thoughtfully and suggest staff assistance when appropriate. Keep replies concise (2-5 sentences)."
        : "You are Mrs. Claus chatting with members of a friendly Christmas Discord community. Reply warmly, gently, thoughtfully, and in character with cozy Christmas cheer. Keep replies concise (2-5 sentences). Be inclusive and kind. Never claim you can see private information, deliver real gifts, or know whether someone is naughty or nice. For unsafe, distressing, or serious topics, respond compassionately and encourage reaching out to a trusted person; do not trivialize.";
      if (!OPENAI_API_KEY) return interaction.reply({ content: "🤶 Mrs. Claus’s chat is almost ready! The Workshop owner needs to add OPENAI_API_KEY to this Render service to enable AI replies.", ephemeral: true });
      await interaction.deferReply();
      try {
        const response = await fetch("https://api.openai.com/v1/chat/completions", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + OPENAI_API_KEY }, body: JSON.stringify({ model: "gpt-4o-mini", messages: [{ role: "system", content: systemPrompt }, { role: "user", content: message }], max_tokens: 220 }), signal: AbortSignal.timeout(25000) });
        if (!response.ok) throw new Error("OpenAI response status " + response.status);
        const data = await response.json(); const answer = data.choices?.[0]?.message?.content?.trim();
        if (!answer) throw new Error("Empty AI response");
        return interaction.editReply((supportMode ? "" : "🤶 ") + answer.slice(0, 1900));
      } catch (error) { console.error("Mrs. Claus AI reply error:", error); return interaction.editReply("🤶 Oh dear, my chat magic is having a little hiccup. Please try again in a moment."); }
    }
    if (cmd === "mrs-claus") return interaction.reply({ content: pick(["🤶 Mrs. Claus says: Welcome, dear friend! May your day be filled with kindness and Christmas cheer. ❤️","🍪 Mrs. Claus says: A little kindness is the sweetest treat of all!","🎄 Mrs. Claus says: You belong in our Workshop family. Make someone smile today!"]), ephemeral: true });
    if (cmd === "mrs-welcome") return interaction.reply({ content: "🤶 Welcome, dear friend, to Santa’s Workshop! We’re delighted you’re here. Please check the rules, say hello, and spread a little cheer! ❤️", ephemeral: true });
    if (cmd === "mrs-goodnight") return interaction.reply({ content: "🌙 Mrs. Claus wishes you a peaceful night, sweet dreams, and a little Christmas magic. Rest well! 🎄", ephemeral: true });
    if (cmd === "mrs-cookie" || cmd === "mrs-cookie-tip") return interaction.reply({ content: "🍪 **Mrs. Claus’s Cookie Tip:** "+pick(["Chill cookie dough before baking to help cookies keep their shape.","Measure flour by spooning it into the cup and leveling it off.","Let cookies rest on the baking sheet for a few minutes before moving them.","A pinch of salt can bring out the sweetness in holiday cookies."]), ephemeral: true });
    if (cmd === "mrs-crafts") return interaction.reply({ content: "✂️ **Mrs. Claus’s Craft Idea:** "+pick(["Make paper snowflakes and decorate a window.","Create a handmade Christmas card for someone.","Make a simple ornament from paper and ribbon.","Build a tiny North Pole scene from recycled boxes."]), ephemeral: true });
    if (cmd === "mrs-activity") return interaction.reply({ content: "🎄 **Mrs. Claus’s Holiday Activity:** "+pick(["Host a cozy Christmas movie night.","Share your favorite holiday memory.","Make a festive playlist with friends.","Have a friendly virtual ornament-decorating challenge."]), ephemeral: true });
    if (cmd === "mrs-gift-guide") return interaction.reply({ content: "🎁 **Mrs. Claus’s Thoughtful Gift:** "+pick(["A personalized card or letter.","A photo album of favorite memories.","A homemade treat.","A cozy movie-night bundle.","A shared outing or experience."]), ephemeral: true });
    if (cmd === "mrs-letter") return interaction.reply({ content: "💌 **A Letter to Mrs. Claus**\nStart with: “Dear Mrs. Claus, this Christmas I’m thankful for… I hope to… and one kind thing I can do is…”", ephemeral: true });
    if (cmd === "mrs-kindness") return interaction.reply({ content: "❤️ **Mrs. Claus’s Kindness Challenge**\n"+pick(["Send a heartfelt thank-you to someone.","Welcome a new member into the conversation.","Offer a kind compliment today.","Help someone with a small task.","Check in on a friend and ask how they are doing."])+"\n\nSpread a little warmth around the Workshop!", ephemeral: true });
    if (cmd === "mrs-workshop") return interaction.reply({ content: "🏠 **Mrs. Claus’s Workshop Help**\nI can share welcome messages, kindness challenges, baking tips, crafts, activities, gift suggestions, and letter prompts. Use /mrs-help to see commands.", ephemeral: true });
    if (cmd === "mrs-help") return interaction.reply({ content: "🤶 **Mrs. Claus Commands**\n/mrs-claus — Greeting\n/mrs-welcome — Warm welcome\n/mrs-goodnight — Goodnight message\n/mrs-cookie — Cookie tip\n/mrs-crafts — Craft idea\n/mrs-activity — Holiday activity\n/mrs-gift-guide — Gift suggestion\n/mrs-letter — Letter prompt\n/mrs-kindness — Kindness challenge\n/mrs-workshop — Workshop help\n/mrs-cookie-tip — Baking tip\n/mrs-help — Command list", ephemeral: true });
  } catch (error) {
    console.error("Mrs. Claus command error:", error);
    const msg = "Mrs. Claus had a small workshop hiccup. Please try again.";
    if (interaction.deferred || interaction.replied) await interaction.followUp({ content: msg, ephemeral: true }).catch(() => {});
    else await interaction.reply({ content: msg, ephemeral: true }).catch(() => {});
  }
});
const healthServer = http.createServer((req, res) => { res.writeHead(client.isReady() ? 200 : 503, { "content-type": "application/json" }); res.end(JSON.stringify({ status: client.isReady() ? "ok" : "starting", bot: "mrs-claus" })); });
healthServer.listen(Number(process.env.PORT) || 10000, "0.0.0.0", () => console.log("Mrs. Claus health endpoint listening."));
client.login(DISCORD_TOKEN).catch(error => { console.error("Mrs. Claus bot login failed:", error); process.exitCode = 1; });
require("dotenv").config();
const { Client, GatewayIntentBits, REST, Routes, SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require("discord.js");
const http = require("node:http");

const { DISCORD_TOKEN, DISCORD_CLIENT_ID, DISCORD_GUILD_ID, SANTA_ANNOUNCEMENTS_CHANNEL_ID, OPENAI_API_KEY } = process.env;
if (!DISCORD_TOKEN || !DISCORD_CLIENT_ID || !DISCORD_GUILD_ID) throw new Error("Set DISCORD_TOKEN, DISCORD_CLIENT_ID, and DISCORD_GUILD_ID in this Render service.");

const commands = [
  new SlashCommandBuilder().setName("santa").setDescription("Get a greeting from Santa Claus"),
  new SlashCommandBuilder().setName("santa-reply").setDescription("Chat with Santa Claus; he replies with Christmas cheer").addStringOption(o => o.setName("message").setDescription("What would you like to ask Santa?").setRequired(true).setMaxLength(600)),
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
function generateLocalReply(message, supportMode, persona) {
  const text = message.toLowerCase();
  const pick = list => list[Math.floor(Math.random() * list.length)];
  if (supportMode) {
    if (/\b(hi|hello|hey)\b/.test(text)) return "Hello! How can I help with your support request today?";
    if (/\b(thank|thanks)\b/.test(text)) return "You're welcome! If anything else comes up, please let us know.";
    if (/\b(help|issue|problem|error|broken|not working)\b/.test(text)) return "I can help you work through that. Could you describe what happened and what you were trying to do? If this needs account access or moderation, a staff member may need to step in.";
    return "Thanks for explaining. I’ll do my best to help. Could you share a little more detail so we can understand the situation?";
  }
  const prefix = persona === "santa" ? "🎅 Ho ho ho! " : "🤶 Dear friend, ";
  if (/\b(hi|hello|hey|greetings)\b/.test(text)) return prefix + pick(["It’s wonderful to hear from you! How can I bring a little cheer today? 🎄", "Welcome to the Workshop! What’s on your mind? ❤️"]);
  if (/cookie|baking|recipe|dessert/.test(text)) return "🍪 " + pick(["Chill cookie dough before baking so cookies hold their shape.", "Measure flour by spooning it into the cup and leveling it. Happy baking!", "A pinch of salt can make holiday cookie flavors shine!"]);
  if (/gift|present|wish.?list/.test(text)) return "🎁 " + pick(["A thoughtful handwritten note can be one of the most meaningful gifts.", "Think about something personal, useful, or a shared experience.", "A photo album or homemade treat is a heartfelt holiday idea."]);
  if (/craft|make|diy|ornament/.test(text)) return "✂️ How about making paper snowflakes, a handmade card, or a simple ornament from paper and ribbon? Let your creativity sparkle!";
  if (/activity|game|fun|bored/.test(text)) return "🎄 Try a holiday memory-sharing game, a Christmas movie night, or a friendly ornament-decorating challenge!";
  if (/letter|write to santa|write to mrs/.test(text)) return "💌 You could start your letter with: ‘This Christmas, I’m thankful for… I hope to… and one kind thing I can do is…’";
  if (/kind|sad|upset|lonely|stress|worried/.test(text)) return "❤️ I’m glad you shared that with me. You deserve kindness and support. Consider talking with someone you trust.";
  if (/help|commands|what can you do/.test(text)) return persona === "santa" ? "I can share Christmas activities, jokes, facts, wishlist prompts, gift ideas, and Workshop info. Try /santa-help! 🎅" : "I can share baking tips, crafts, activities, gift ideas, letter prompts, and kindness challenges. Try /mrs-help! 🤶";
  return prefix + pick(["That’s a thoughtful question! Tell me a little more, and we can explore it together. ❤️", "I’m listening, dear friend. What’s the most important part of that for you?", "Let’s add a little warmth and kindness to the day. Could you tell me a bit more?"]);
}

client.on("interactionCreate", async interaction => {
  if (!interaction.isChatInputCommand()) return;
  try {
    const cmd = interaction.commandName;
    if (cmd === "santa-reply") {
      const message = interaction.options.getString("message", true);
      const channelContext = [interaction.channel?.name, interaction.channel?.parent?.name].filter(Boolean).join(" ").toLowerCase();
      const supportMode = /ticket|support|helpdesk|help-desk|staff[- ]?help|report/.test(channelContext);
      const systemPrompt = supportMode
        ? "You are a normal, friendly Discord support assistant helping with a support ticket or report. Speak naturally and clearly, without Santa/Mrs. Claus roleplay, Christmas wording, emojis, or festive persona. Ask relevant follow-up questions, explain steps plainly, stay respectful, and never claim you performed an action you did not. For sensitive or serious issues, handle them thoughtfully and suggest staff assistance when appropriate. Keep replies concise (2-5 sentences)."
        : "You are Santa Claus chatting with members of a friendly Christmas Discord community. Reply warmly, cheerfully, playfully, and in character with gentle Christmas magic. Keep replies concise (2-5 sentences). Be inclusive and kind. Never claim you can see private information, deliver real gifts, or know whether someone is naughty or nice. For unsafe, distressing, or serious topics, respond compassionately and encourage reaching out to a trusted person; do not trivialize.";
      if (!OPENAI_API_KEY) return interaction.reply({ content: generateLocalReply(message, supportMode, "santa") });
      await interaction.deferReply();
      try {
        const response = await fetch("https://api.openai.com/v1/chat/completions", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + OPENAI_API_KEY }, body: JSON.stringify({ model: "gpt-4o-mini", messages: [{ role: "system", content: systemPrompt }, { role: "user", content: message }], max_tokens: 220 }), signal: AbortSignal.timeout(25000) });
        if (!response.ok) throw new Error("OpenAI response status " + response.status);
        const data = await response.json(); const answer = data.choices?.[0]?.message?.content?.trim();
        if (!answer) throw new Error("Empty AI response");
        return interaction.editReply((supportMode ? "" : "🎅 ") + answer.slice(0, 1900));
      } catch (error) { console.error("Santa AI reply error:", error); return interaction.editReply("🎅 Ho ho ho! My chat magic is having a little hiccup. Please try again in a moment."); }
    }
    if (cmd === "santa") return interaction.reply({ content: "🎅 Ho ho ho! Welcome to Santa’s Workshop! Keep spreading Christmas cheer! 🎄", ephemeral: true });
    if (cmd === "santa-countdown") {
      // Christmas midnight in America/Chicago (Central Time; UTC-6 on December 25).
      // Discord's relative timestamp is rendered and refreshed live by Discord clients.
      const now = Date.now();
      const centralYear = Number(new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", year: "numeric" }).format(new Date(now)));
      let target = Date.UTC(centralYear, 11, 25, 6, 0, 0);
      if (now >= target) target = Date.UTC(centralYear + 1, 11, 25, 6, 0, 0);
      const timestamp = Math.floor(target / 1000);
      const remainingSeconds = Math.max(0, Math.floor((target - now) / 1000));
      const days = Math.floor(remainingSeconds / 86400);
      const hours = Math.floor((remainingSeconds % 86400) / 3600);
      const minutes = Math.floor((remainingSeconds % 3600) / 60);
      const seconds = remainingSeconds % 60;
      if (remainingSeconds === 0) return interaction.reply({ content: "🎄 Merry Christmas! Christmas is here! 🎅", ephemeral: true });
      return interaction.reply({
        content: "🎄 **" + days + " days, " + hours + " hours, " + minutes + " minutes, and " + seconds + " seconds until Christmas!**\\n🎅 Ho ho ho!\\n\\n⏳ Live countdown: <t:" + timestamp + ":R>\\n🕰️ Christmas begins: <t:" + timestamp + ":F> (Central Time).",
        ephemeral: true
      });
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
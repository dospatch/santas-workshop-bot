require("dotenv").config();
const {Client,GatewayIntentBits,PermissionFlagsBits,ChannelType,REST,Routes,SlashCommandBuilder,EmbedBuilder,ActionRowBuilder,ButtonBuilder,ButtonStyle,StringSelectMenuBuilder}=require("discord.js");
const http=require("node:http");
const {DISCORD_TOKEN,DISCORD_CLIENT_ID,DISCORD_GUILD_ID,SANTA_MAILBOX_CHANNEL_ID}=process.env;
if(!DISCORD_TOKEN||!DISCORD_CLIENT_ID)throw new Error("Set DISCORD_TOKEN and DISCORD_CLIENT_ID");
const commands=[
 new SlashCommandBuilder().setName("santa").setDescription("Get a greeting from Santa"),
 new SlashCommandBuilder().setName("mrs-claus").setDescription("Get a warm greeting or baking tip from Mrs. Claus"),
 new SlashCommandBuilder().setName("kindness-challenge").setDescription("Get today’s North Pole kindness challenge"),
 new SlashCommandBuilder().setName("christmas-countdown").setDescription("Countdown to Christmas"),
 new SlashCommandBuilder().setName("letter-to-santa").setDescription("Send Santa a private wish letter").addStringOption(o=>o.setName("letter").setDescription("Your letter").setRequired(true).setMaxLength(1500)),
 new SlashCommandBuilder().setName("setup-workshop").setDescription("Preview, audit, or apply festive role colors safely").addStringOption(o=>o.setName("action").setDescription("Choose preview, confirm, or audit").setRequired(true).addChoices({name:"Preview changes",value:"preview"},{name:"Confirm role colors",value:"confirm"},{name:"Audit roles",value:"audit"})),
 new SlashCommandBuilder().setName("setup-santa").setDescription("Create starter roles and channels"),
 new SlashCommandBuilder().setName("workshop-repair").setDescription("Audit Workshop server and identify safe repair steps (staff)"),
 new SlashCommandBuilder().setName("workshop-permissions").setDescription("Repair Workshop staff role and channel permissions (staff)"),
 new SlashCommandBuilder().setName("welcome-setup").setDescription("Set up the welcome message and rules acceptance"),
 new SlashCommandBuilder().setName("self-roles").setDescription("Post the festive community self-roles panel"),
 new SlashCommandBuilder().setName("workshop-stats").setDescription("View live Santa Workshop server statistics")
,
 new SlashCommandBuilder().setName("giveaway").setDescription("Start a festive giveaway").addStringOption(o=>o.setName("prize").setDescription("What is being given away?").setRequired(true).setMaxLength(200)).addIntegerOption(o=>o.setName("duration").setDescription("Duration in minutes (1–10080)").setRequired(true).setMinValue(1).setMaxValue(10080)).addIntegerOption(o=>o.setName("winners").setDescription("Number of winners (1–10)").setRequired(true).setMinValue(1).setMaxValue(10)),
 new SlashCommandBuilder().setName("giveaway-end").setDescription("End a giveaway early").addStringOption(o=>o.setName("message_id").setDescription("Giveaway message ID").setRequired(true))
,
 new SlashCommandBuilder().setName("workshop-event").setDescription("Post a festive event with RSVP buttons").addStringOption(o=>o.setName("title").setDescription("Event title").setRequired(true).setMaxLength(100)).addStringOption(o=>o.setName("details").setDescription("Event details").setRequired(true).setMaxLength(1000)).addStringOption(o=>o.setName("when").setDescription("When the event happens").setRequired(true).setMaxLength(100)),
 new SlashCommandBuilder().setName("suggestion").setDescription("Submit an idea for Santa’s Workshop").addStringOption(o=>o.setName("idea").setDescription("Your suggestion").setRequired(true).setMaxLength(1000)),
 new SlashCommandBuilder().setName("workshop-profile").setDescription("View your festive Workshop profile"),
 new SlashCommandBuilder().setName("nice-naughty").setDescription("Staff: update a member's list").addUserOption(o=>o.setName("member").setDescription("Member to update").setRequired(true)).addStringOption(o=>o.setName("list").setDescription("Choose list").setRequired(true).addChoices({name:"Nice List",value:"nice"},{name:"Naughty List",value:"naughty"})),
 new SlashCommandBuilder().setName("wish-list").setDescription("Share your holiday wish list").addStringOption(o=>o.setName("wishes").setDescription("Your wishes").setRequired(true).setMaxLength(1000)),
 new SlashCommandBuilder().setName("workshop-coins").setDescription("Check your Workshop coins"),
 new SlashCommandBuilder().setName("daily-gift").setDescription("Claim your daily festive coin gift"),
 new SlashCommandBuilder().setName("christmas-trivia").setDescription("Play Christmas trivia"),
 new SlashCommandBuilder().setName("snowball-fight").setDescription("Start a friendly snowball fight"),
 new SlashCommandBuilder().setName("secret-santa").setDescription("Opt in or out of Secret Santa").addStringOption(o=>o.setName("action").setDescription("Join or leave").setRequired(true).addChoices({name:"Join",value:"join"},{name:"Leave",value:"leave"})),
 new SlashCommandBuilder().setName("advent-reward").setDescription("Claim today's Advent calendar reward"),
 new SlashCommandBuilder().setName("leaderboard").setDescription("View the Workshop coin leaderboard"),
 new SlashCommandBuilder().setName("setup-tickets").setDescription("Configure the private ticket dropdown panel (staff)"),
 new SlashCommandBuilder().setName("ticket").setDescription("Open a private Workshop support ticket").addStringOption(o=>o.setName("reason").setDescription("What do you need help with?").setRequired(true).setMaxLength(500)),
 new SlashCommandBuilder().setName("ticket-close").setDescription("Close the current support ticket"),
 new SlashCommandBuilder().setName("workshop-help").setDescription("Show Santa Workshop bot commands"),
 new SlashCommandBuilder().setName("workshop-changelog").setDescription("View the latest grouped Workshop updates"),
 new SlashCommandBuilder().setName("workshop-issue").setDescription("Post a formatted issue report embed (staff)").addStringOption(o=>o.setName("title").setDescription("Short issue title").setRequired(true).setMaxLength(100)).addStringOption(o=>o.setName("details").setDescription("Issue details and impact").setRequired(true).setMaxLength(1000)).addStringOption(o=>o.setName("severity").setDescription("Issue severity").setRequired(true).addChoices({name:"Low",value:"low"},{name:"Medium",value:"medium"},{name:"High",value:"high"},{name:"Critical",value:"critical"})).addStringOption(o=>o.setName("status").setDescription("Current issue status").setRequired(true).addChoices({name:"Open",value:"open"},{name:"Investigating",value:"investigating"},{name:"In Progress",value:"in_progress"},{name:"Monitoring",value:"monitoring"},{name:"Resolved",value:"resolved"})),
 new SlashCommandBuilder().setName("workshop-issue-update").setDescription("Update a previously posted issue (staff)").addStringOption(o=>o.setName("issue_id").setDescription("Issue tracking ID, e.g. WS-ABC123").setRequired(true).setMaxLength(20)).addStringOption(o=>o.setName("status").setDescription("New issue status").setRequired(true).addChoices({name:"Open",value:"open"},{name:"Investigating",value:"investigating"},{name:"In Progress",value:"in_progress"},{name:"Monitoring",value:"monitoring"},{name:"Resolved",value:"resolved"})).addStringOption(o=>o.setName("update").setDescription("Optional progress or resolution note").setRequired(false).setMaxLength(1000)), new SlashCommandBuilder().setName("workshop-update").setDescription("Post one grouped Workshop update (staff)").addStringOption(o=>o.setName("added").setDescription("New features or additions").setRequired(false).setMaxLength(1000)).addStringOption(o=>o.setName("fixed").setDescription("Fixes and improvements").setRequired(false).setMaxLength(1000)).addStringOption(o=>o.setName("bugs").setDescription("Known bugs or issues").setRequired(false).setMaxLength(1000)).addStringOption(o=>o.setName("roadmap").setDescription("Planned upcoming features").setRequired(false).setMaxLength(1000))
].map(c=>c.toJSON());
const dns=require("node:dns").promises;
async function runDiscordNetworkDiagnostics(){
 console.log("🧪 Starting Discord network/auth diagnostics (token values will not be logged)...");
 try{const addresses=await dns.lookup("gateway.discord.gg",{all:true});console.log("🌐 DNS gateway.discord.gg resolved:",JSON.stringify(addresses.map(a=>({address:a.address,family:a.family}))));}catch(e){console.error("❌ Discord Gateway DNS lookup failed:",e.code||e.name,e.message);}
 try{const response=await fetch("https://discord.com/api/v10/gateway",{signal:AbortSignal.timeout(12000)});console.log("🌍 Public Discord API connectivity:",response.status,response.ok?"OK":"NOT OK");const body=await response.json().catch(()=>({}));if(response.ok)console.log("🌍 Public Gateway endpoint returned a URL:",Boolean(body.url));else console.error("🌍 Public API response detail:",body.message||"no message",body.code||"no code");}catch(e){console.error("❌ Public Discord API request failed:",e.name,e.message);}
 try{const response=await fetch("https://discord.com/api/v10/users/@me",{headers:{Authorization:"Bot "+DISCORD_TOKEN},signal:AbortSignal.timeout(12000)});const body=await response.json().catch(()=>({}));console.log("🔐 Bot token REST authentication:",response.status,response.ok?"VALID":"REJECTED");if(!response.ok)console.error("🔐 Discord authentication response:",body.message||"no message","code:",body.code??"none");else console.log("🔐 Discord returned authenticated bot account data (details withheld).");}catch(e){console.error("❌ Bot token REST authentication request failed:",e.name,e.message);}
}
const client=new Client({intents:[GatewayIntentBits.Guilds,GatewayIntentBits.GuildMembers]});
const giveaways=new Map();
const workshopProfiles=new Map(),dailyClaims=new Set(),adventClaims=new Set(),secretSantaMembers=new Set();
const workshopTickets=new Map();
const workshopIssues=new Map();
const triviaQuestions=[{q:"What color is Rudolph's nose?",a:["Blue","Red","Green"],correct:1},{q:"What goes on top of a Christmas tree?",a:["A star","A shoe","A bell"],correct:0},{q:"Which reindeer has a glowing nose?",a:["Dasher","Rudolph","Comet"],correct:1}];
const events=new Map();
function eventRows(ev){return new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId("santa_event_rsvp_"+ev.id).setLabel("RSVP / Toggle Going").setStyle(ButtonStyle.Success).setEmoji("🎄"));}
function giveawayEmbed(g){return new EmbedBuilder().setColor(0xf5d88a).setTitle("🎁 Santa’s Workshop Giveaway").setDescription("**Prize:** "+g.prize+"\n**Hosted by:** <@"+g.hostId+">\n**Winners:** "+g.winnerCount+"\n**Entries:** "+g.entries.size+"\n\nPress 🎄 Enter Giveaway to join!").setFooter({text:g.ended?"Giveaway ended":"Ends"}).setTimestamp(g.endAt);}
async function finishGiveaway(g,message){if(g.ended)return;g.ended=true;if(g.timer)clearTimeout(g.timer);try{const entrants=[...g.entries];const picked=[];while(entrants.length&&picked.length<g.winnerCount){picked.push(entrants.splice(Math.floor(Math.random()*entrants.length),1)[0]);}const row=new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId("santa_giveaway_enter_"+g.id).setLabel("Giveaway Ended").setStyle(ButtonStyle.Secondary).setEmoji("🎄").setDisabled(true));const embed=giveawayEmbed(g).setDescription("**Prize:** "+g.prize+"\n**Hosted by:** <@"+g.hostId+">\n**Entries:** "+g.entries.size+"\n\n"+(picked.length?"🎉 **Winner(s):** "+picked.map(id=>"<@"+id+">").join(", "):"No entries this time!"));try{await message.edit({embeds:[embed],components:[row]});}catch(error){console.error("Giveaway final message edit failed (channel/message may have been deleted):",error);}try{if(picked.length)await message.channel.send({content:"🎉 Congratulations "+picked.map(id=>"<@"+id+">").join(", ")+"! You won **"+g.prize+"**!",allowedMentions:{users:picked}});else await message.channel.send("🎁 Giveaway ended with no entries.");}catch(error){console.error("Giveaway winner notification failed (channel may have been deleted):",error);}}catch(error){console.error("Giveaway finish failed:",error);}finally{if(g.timer)clearTimeout(g.timer);giveaways.delete(g.id);}}
const healthServer=http.createServer((req,res)=>{
 const ready=client.isReady();
 res.writeHead(ready?200:503,{"content-type":"application/json; charset=utf-8","cache-control":"no-store"});
 return res.end(JSON.stringify({status:ready?"ok":"starting",service:"santas-workshop-bot",discord:ready?"connected":"disconnected",uptime_seconds:Math.floor(process.uptime())}));
});
healthServer.listen(Number(process.env.PORT)||3000,"0.0.0.0",()=>console.log("🎄 Health endpoint listening on port "+(Number(process.env.PORT)||3000)));
client.on("error",e=>console.error("Discord client error:",e));
client.on("debug",message=>{if(/gateway|websocket|heartbeat|identify|hello|session/i.test(message))console.log("Discord debug:",message);});
setInterval(()=>{const shards=client.ws.shards.map(s=>({id:s.id,status:s.status,ping:s.ping}));console.log("⏱️ Discord connection check; clientReady:",client.isReady(),"wsStatus:",client.ws.status,"shards:",JSON.stringify(shards));},15000).unref();
client.on("warn",message=>console.warn("Discord warning:",message));
client.on("shardReady",id=>console.log("Discord Gateway shard ready:",id));
client.on("shardReconnecting",id=>console.warn("Discord Gateway shard reconnecting:",id));
client.on("shardResume", (id,replayed)=>console.log("Discord Gateway shard resumed:",id,"replayed events:",replayed));
client.on("shardDisconnect",(closeEvent,id)=>console.error("Discord Gateway shard disconnected:",id,"code:",closeEvent.code,"reason:",closeEvent.reason||"none","wasClean:",closeEvent.wasClean));
client.on("shardError",(error,id)=>console.error("Discord Gateway shard error:",id,error));
client.once("clientReady",async()=>{console.log("🎅 Santa online: "+client.user.tag);try{const rest=new REST({version:"10"}).setToken(DISCORD_TOKEN);await rest.put(DISCORD_GUILD_ID?Routes.applicationGuildCommands(DISCORD_CLIENT_ID,DISCORD_GUILD_ID):Routes.applicationCommands(DISCORD_CLIENT_ID),{body:commands});console.log("Commands registered");}catch(e){console.error("Command registration:",e)}});
client.on("guildMemberAdd",async member=>{try{const channel=member.guild.channels.cache.find(c=>(c.name==="welcome"||c.name==="👋・welcome")&&c.isTextBased());if(channel){const welcomeDescription="🎅🎄 Ho Ho Ho! A brand-new elf has arrived at the North Pole! 🎁\n\nWelcome, "+member+"! We’re so excited to have you join Santa’s Workshop! Whether you’re here to meet new friends, enjoy festive activities, chat with Santa and Mrs. Claus, or spread a little holiday cheer, there’s a place for you here. ❄️\n\n**🎁 Your Workshop Journey Begins Here!**\n📜 Head over to **#rules** to learn our community guidelines.\n🧭 Visit **#server-guide** to discover our channels and activities.\n🎅 Complete verification in **#verify** to receive your **Nice List** role and unlock the community.\n🎄 Keep an eye on announcements for events, new features, and holiday surprises!\n\n━━━━━━━━━━━━━━━━━━━━\n\n**❤️ A Message from Santa & Mrs. Claus**\nWe believe the magic of Christmas is all about kindness, friendship, laughter, and making wonderful memories together. We’re getting the Workshop ready for an exciting holiday season, and we’re happy you’re now part of our growing family!\n\nGet cozy, spread some Christmas cheer, and let the holiday magic begin! ✨\n\n🎅 **Welcome to the family, "+member+"!**\n🎄 Let’s make this Christmas season unforgettable! 🎁\n\n*Santa’s Workshop — Where Christmas Magic Never Ends!*";await channel.send({embeds:[new EmbedBuilder().setColor(0xc62828).setTitle("🎅🎄 Welcome to Santa’s Workshop! 🎄🎅").setDescription(welcomeDescription).setThumbnail(member.user.displayAvatarURL({size:256})).setFooter({text:"North Pole • Spread Christmas Cheer"}).setTimestamp()]});}}catch(e){console.error("Welcome member event:",e);}});
client.on("interactionCreate",async i=>{
 try{
  if(i.isStringSelectMenu()&&i.customId==="workshop_ticket_select"){
   const type=i.values[0],labels={general_support:"General Support",member_report:"Member Report",santa_help:"Santa / Mrs. Claus Help",vip_support:"VIP Support",suggestion:"Suggestions",partnership:"Partnerships"};
   const label=labels[type];if(!label)return i.reply({content:"That ticket option is not recognized.",ephemeral:true});
   const existing=[...workshopTickets.values()].find(t=>t.ownerId===i.user.id&&t.guildId===i.guild.id);
   if(existing){const open=i.guild.channels.cache.get(existing.channelId);if(open)return i.reply({content:"🎫 You already have a ticket open: "+open,ephemeral:true});workshopTickets.delete(existing.channelId);}
   const category=i.guild.channels.cache.find(c=>c.name==="📬 SANTA’S MAILROOM"&&c.type===ChannelType.GuildCategory);
   const staff=i.guild.roles.cache.filter(r=>["Santa's Helpers","Chief Elf","🛡️ Moderator","Moderator","Head Elf"].includes(r.name));
   const overwrites=[{id:i.guild.id,deny:[PermissionFlagsBits.ViewChannel]},{id:i.user.id,allow:[PermissionFlagsBits.ViewChannel,PermissionFlagsBits.SendMessages,PermissionFlagsBits.ReadMessageHistory]},{id:client.user.id,allow:[PermissionFlagsBits.ViewChannel,PermissionFlagsBits.SendMessages,PermissionFlagsBits.ReadMessageHistory,PermissionFlagsBits.ManageChannels]},...staff.map(r=>({id:r.id,allow:[PermissionFlagsBits.ViewChannel,PermissionFlagsBits.SendMessages,PermissionFlagsBits.ReadMessageHistory]}))];
   const slug=type.replace(/_/g,"-"),username=i.user.username.toLowerCase().replace(/[^a-z0-9-]/g,"").slice(0,16)||"member";
   const channel=await i.guild.channels.create({name:"ticket-"+slug+"-"+username,type:ChannelType.GuildText,parent:category?.id,permissionOverwrites:overwrites,topic:"Workshop ticket owner "+i.user.id+" • type "+label,reason:"Workshop dropdown ticket opened"});
   workshopTickets.set(channel.id,{ownerId:i.user.id,guildId:i.guild.id,channelId:channel.id});
   const closeRow=new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId("workshop_ticket_close").setLabel("Close Ticket").setEmoji("🔒").setStyle(ButtonStyle.Danger));
   await channel.send({embeds:[new EmbedBuilder().setColor(0xc62828).setTitle("🎫 "+label).setDescription("**Opened by:** "+i.user+"\n**Ticket type:** "+label+"\n\nStaff will help you here. Please explain what you need assistance with.").setFooter({text:"Santa’s Workshop Support"}).setTimestamp()],components:[closeRow],allowedMentions:{users:[i.user.id]}});
   return i.reply({content:"🎫 Your private "+label+" ticket is open: "+channel,ephemeral:true});
  }
  if(i.isButton()&&i.customId==="workshop_ticket_close"){
   const ticket=workshopTickets.get(i.channelId),topic=i.channel?.topic||"",ownerMatch=topic.match(/Workshop ticket owner (\d{17,20})/),ownerId=ticket?.ownerId||ownerMatch?.[1];
   if(!ownerId)return i.reply({content:"This channel is not a recognized Workshop ticket.",ephemeral:true});
   if(i.user.id!==ownerId&&!i.memberPermissions.has(PermissionFlagsBits.ManageChannels))return i.reply({content:"Only the ticket opener or authorized staff can close this ticket.",ephemeral:true});
   const row=new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId("workshop_ticket_close_confirm").setLabel("Confirm Close").setStyle(ButtonStyle.Danger),new ButtonBuilder().setCustomId("workshop_ticket_close_cancel").setLabel("Cancel").setStyle(ButtonStyle.Secondary));
   return i.reply({content:"🔒 Are you sure you want to close this ticket?",components:[row],ephemeral:true});
  }
  if(i.isButton()&&i.customId==="workshop_ticket_close_cancel")return i.update({content:"Ticket closure canceled. This ticket remains open.",components:[]});
  if(i.isButton()&&i.customId==="workshop_ticket_close_confirm"){
   const ticket=workshopTickets.get(i.channelId),topic=i.channel?.topic||"",ownerMatch=topic.match(/Workshop ticket owner (\d{17,20})/),ownerId=ticket?.ownerId||ownerMatch?.[1];
   if(!ownerId)return i.reply({content:"This channel is not a recognized Workshop ticket.",ephemeral:true});
   if(i.user.id!==ownerId&&!i.memberPermissions.has(PermissionFlagsBits.ManageChannels))return i.reply({content:"Only the ticket opener or authorized staff can close this ticket.",ephemeral:true});
   await i.update({content:"🎫 Preparing ticket closure…",components:[]});try{const messages=await i.channel.messages.fetch({limit:100});const transcript=[...messages.values()].sort((a,b)=>a.createdTimestamp-b.createdTimestamp).map(m=>{const stamp=new Date(m.createdTimestamp).toISOString(),author=m.author?.tag||"Unknown",body=(m.content||"").replace(/\s+/g," ").slice(0,1800),files=[...m.attachments.values()].map(a=>a.url).join(" ");return "["+stamp+"] "+author+": "+(body||"(embed/attachment)")+(files?" | Attachments: "+files:"");}).join("\n").slice(0,18000);const log=i.guild.channels.cache.find(c=>["🎫・ticket-logs","ticket-logs","ticket-transcripts","transcripts"].includes(c.name)&&c.isTextBased());if(log){const embed=new EmbedBuilder().setColor(0x78909c).setTitle("📁 Ticket Transcript").setDescription("**Channel:** #"+i.channel.name+"\n**Ticket owner:** <@"+ownerId+">\n**Closed by:** "+i.user.tag+"\n**Messages captured:** "+messages.size).setTimestamp();await log.send({embeds:[embed],files:[{attachment:Buffer.from(transcript||"No message text captured.","utf8"),name:"ticket-"+i.channel.id+"-transcript.txt"}],allowedMentions:{users:[]}});}}catch(error){console.error("Ticket transcript generation failed:",error);}workshopTickets.delete(i.channelId);return i.channel.delete("Workshop ticket closed by "+i.user.tag);
  }
  if(i.isButton()&&i.customId==="santa_accept_rules"){const role=i.guild.roles.cache.find(r=>r.name==="Nice List");if(!role)return i.reply({content:"The Nice List role is missing. Ask a server admin to run /setup-santa.",ephemeral:true});if(i.member.roles.cache.has(role.id))return i.reply({content:"🎄 You already accepted the rules and are on the Nice List!",ephemeral:true});await i.member.roles.add(role);return i.reply({content:"🎁 Rules accepted! Welcome to Santa’s Workshop and the Nice List!",ephemeral:true});}
  if(i.isButton()&&i.customId.startsWith("santa_event_rsvp_")){const id=i.customId.slice("santa_event_rsvp_".length),ev=events.get(id);if(!ev)return i.reply({content:"This event RSVP is no longer active.",ephemeral:true});if(ev.attendees.has(i.user.id)){ev.attendees.delete(i.user.id);ev.embed.setDescription(ev.details+"\n\n📅 **When:** "+ev.when+"\n👥 **Going:** "+ev.attendees.size);await i.message.edit({embeds:[ev.embed],components:[eventRows(ev)]});return i.reply({content:"Your RSVP was removed.",ephemeral:true});}ev.attendees.add(i.user.id);ev.embed.setDescription(ev.details+"\n\n📅 **When:** "+ev.when+"\n👥 **Going:** "+ev.attendees.size);await i.message.edit({embeds:[ev.embed],components:[eventRows(ev)]});return i.reply({content:"🎉 You’re on the RSVP list!",ephemeral:true});}
  if(i.isButton()&&i.customId.startsWith("santa_giveaway_enter_")){const id=i.customId.slice("santa_giveaway_enter_".length),g=giveaways.get(id);if(!g||g.ended)return i.reply({content:"This giveaway has already ended.",ephemeral:true});if(g.entries.has(i.user.id))return i.reply({content:"🎄 You’re already entered!",ephemeral:true});g.entries.add(i.user.id);await i.message.edit({embeds:[giveawayEmbed(g)]});return i.reply({content:"🎁 You’re entered in the giveaway! Good luck!",ephemeral:true});}
  if(i.isButton()&&i.customId.startsWith("santa_trivia_")){const parts=i.customId.split("_"),owner=parts[2],choice=Number(parts[3]),correct=Number(parts[4]);if(owner!==i.user.id)return i.reply({content:"This trivia question belongs to another member.",ephemeral:true});if(choice===correct){const p=workshopProfiles.get(i.user.id)||{coins:0,activity:0};p.coins+=15;workshopProfiles.set(i.user.id,p);return i.update({content:"🎉 Correct! You earned **15 Workshop coins** 🪙",components:[]});}return i.update({content:"🎄 Not quite! Better luck next time.",components:[]});}
  if(i.isButton()&&i.customId.startsWith("santa_role_")){
   const roleNames={elf:"Elf Team",reindeer:"Reindeer Crew",events:"Holiday Event Team"};
   const roleName=roleNames[i.customId.slice("santa_role_".length)];
   if(!roleName)return i.reply({content:"That festive role button is not recognized.",ephemeral:true});
   const role=i.guild.roles.cache.find(r=>r.name===roleName);
   if(!role)return i.reply({content:"The "+roleName+" role is missing. Ask a server admin to run /setup-santa.",ephemeral:true});
   if(i.member.roles.cache.has(role.id)){await i.member.roles.remove(role);return i.reply({content:"🎄 You have left the "+roleName+"!",ephemeral:true});}
   await i.member.roles.add(role);return i.reply({content:"🎁 You joined "+roleName+"! Merry Christmas!",ephemeral:true});
  }
  if(!i.isChatInputCommand())return;
  if(i.commandName==="setup-workshop"){
   if(!i.memberPermissions.has(PermissionFlagsBits.ManageGuild)||!i.memberPermissions.has(PermissionFlagsBits.ManageRoles))return i.reply({content:"🔒 You need Manage Server and Manage Roles permissions to run this setup.",ephemeral:true});
   const action=i.options.getString("action",true);
   const palette=[
    {names:["Owner"],label:"Owner",color:0xf1c40f},
    {names:["Santa Claus","Santa"],label:"Santa Claus",color:0xe53935},
    {names:["Mrs Claus","Mrs. Claus"],label:"Mrs Claus",color:0xe84393},
    {names:["Chief Elf"],label:"Chief Elf",color:0x2ecc71},
    {names:["Head Elf","🧝 Head Elf"],label:"Head Elf",color:0x27ae60},
    {names:["Elf Team","Elf"],label:"Elf Team",color:0x16a085},
    {names:["Moderator","🛡️ Moderator"],label:"Moderator",color:0x3498db},
    {names:["Workshop VIP","VIP","🎁 VIP"],label:"VIP",color:0xf39c12},
    {names:["Holiday Event Team","Event Team","🎄 Event Team"],label:"Event Team",color:0x9b59b6},
    {names:["Reindeer Crew"],label:"Reindeer Crew",color:0x795548},
    {names:["Santa's Helpers"],label:"Santa's Helpers",color:0xe67e22},
    {names:["Member","❄️ Member"],label:"Member",color:0x5dade2},
    {names:["Unverified","🔒 Unverified"],label:"Unverified",color:0x95a5a6},
    {names:["Bots","🤖 Bots"],label:"Bots",color:0x1abc9c},
    {names:["Nice List"],label:"Nice List",color:0xff69b4}
   ];
   const guild=i.guild,botMember=guild.members.me,botHighest=botMember?.roles.highest;
   const results=palette.map(item=>{const role=guild.roles.cache.find(r=>item.names.some(n=>r.name.toLowerCase()===n.toLowerCase()));return {...item,role,editable:Boolean(role&&!role.managed&&botHighest&&role.position<botHighest.position)};});
   if(action==="audit"){
    const lines=results.map(item=>item.role?(item.role.name+" — "+(item.role.hexColor||"#000000")+" — "+(item.role.managed?"integration-managed":item.editable?"editable by bot":"blocked by role hierarchy")):(item.label+" — missing (not created)"));
    return i.reply({content:"🎄 **Workshop role audit (read-only)**\n"+lines.join("\n")+"\n\nNo roles were changed or created. The bot must have Manage Roles and sit above each role it edits.",ephemeral:true});
   }
   if(action==="preview"){
    const lines=results.map(item=>item.role?(item.role.name+" → #"+item.color.toString(16).padStart(6,"0")+(item.editable?"":" (not editable; will skip)")):(item.label+" — not found; will skip"));
    return i.reply({content:"🎨 **Santa’s Workshop role-color preview**\n"+lines.join("\n")+"\n\nPreview only: no changes made. Run /setup-workshop with action confirm to apply editable colors. Existing roles and channels are preserved; missing roles are not created.",ephemeral:true});
   }
   if(action==="confirm"){
    await i.deferReply({ephemeral:true});
    let updated=0,skipped=0;const notes=[];
    for(const item of results){
     if(!item.role){skipped++;notes.push(item.label+": role not found");continue;}
     if(!item.editable){skipped++;notes.push(item.role.name+": bot hierarchy or managed-role restriction");continue;}
     try{await item.role.setColor(item.color,"Santa Workshop role color setup confirmed by server staff");updated++;}
     catch(error){skipped++;notes.push(item.role.name+": Discord rejected update ("+(error.code||error.message)+")");}
    }
    return i.editReply("🎄 **Role color setup finished**\nUpdated: "+updated+"\nSkipped: "+skipped+"\n"+(notes.length?"\n**Skipped details:**\n"+notes.slice(0,12).join("\n"):"\n✅ All matched editable roles received their festive colors.")+"\n\nNo roles or channels were deleted or created. Role hierarchy was not rearranged automatically.");
   }
  }
  if(i.commandName==="santa")return i.reply({content:"🎅 Ho ho ho! Welcome to Santa's Workshop! 🎄",ephemeral:true});
  if(i.commandName==="mrs-claus"){const tips=["🤶 Mrs. Claus says: Bake a little kindness into today—send someone a cheerful message!","🍪 Mrs. Claus’s cookie tip: Chill the dough before baking for cookies that hold their shape.","❤️ Mrs. Claus says: Thank a helper in your life today. Small kindnesses make the North Pole brighter!"];return i.reply({content:tips[Math.floor(Math.random()*tips.length)],ephemeral:true});}
  if(i.commandName==="kindness-challenge"){const challenges=["Send a sincere thank-you to someone who helped you.","Invite someone new into the conversation.","Share a kind compliment without asking for anything back.","Help tidy a shared space or channel.","Check in on a friend and ask how they are doing."];const day=Math.floor(Date.now()/86400000),challenge=challenges[day%challenges.length];return i.reply({content:"🎄 **North Pole Kindness Challenge**\n"+challenge+"\n\nComplete it today and spread a little Workshop cheer! 🎅",ephemeral:true});}
  if(i.commandName==="workshop-changelog"){
   const channel=i.guild.channels.cache.find(c=>["changelog","workshop-updates","📜・changelog"].includes(c.name)&&c.isTextBased());
   if(!channel)return i.reply({content:"📜 I couldn't find #changelog. An admin can add it with /setup-santa.",ephemeral:true});
   const memberPermissions=channel.permissionsFor(i.member);
   if(!memberPermissions?.has([PermissionFlagsBits.ViewChannel,PermissionFlagsBits.ReadMessageHistory]))return i.reply({content:"🔒 You need access to view this changelog channel (View Channel and Read Message History).",ephemeral:true});
   const recent=await channel.messages.fetch({limit:5}).catch(()=>null);
   if(!recent||!recent.size)return i.reply({content:"📜 The Workshop changelog is empty for now.",ephemeral:true});
   const lines=[...recent.values()].filter(m=>m.embeds.length||m.content).slice(0,5).map(m=>{const e=m.embeds[0];return "• **"+(e?.title||"Workshop update")+"** — "+((e?.description||m.content||"").replace(/\\s+/g," ").slice(0,220));});
   return i.reply({content:"📜 **Latest Santa’s Workshop Updates**\n"+(lines.join("\n")||"No updates yet.")+"\n\nSee <#"+channel.id+"> for the full grouped updates.",ephemeral:true});
  }
  if(i.commandName==="workshop-update"){
   if(!i.memberPermissions.has(PermissionFlagsBits.ManageGuild))return i.reply({content:"Manage Server permission is required to post Workshop updates.",ephemeral:true});
   const added=i.options.getString("added"),fixed=i.options.getString("fixed"),bugs=i.options.getString("bugs"),roadmap=i.options.getString("roadmap");
   if(!added&&!fixed&&!bugs&&!roadmap)return i.reply({content:"Add at least one section: Added, Fixed, Bugs, or Roadmap.",ephemeral:true});
   const channel=i.guild.channels.cache.find(c=>["changelog","workshop-updates","📜・changelog"].includes(c.name)&&c.isTextBased());
   if(!channel)return i.reply({content:"📜 I couldn't find #changelog. An admin can add it with /setup-santa.",ephemeral:true});
   const embed=new EmbedBuilder().setColor(0xf5d88a).setTitle("🎅 Santa’s Workshop — Update").setDescription("One grouped update from the Workshop team.").setTimestamp().setFooter({text:"Santa’s Workshop Changelog"});
   if(added)embed.addFields({name:"✨ Added",value:added});
   if(fixed)embed.addFields({name:"🛠️ Fixed",value:fixed});
   if(bugs)embed.addFields({name:"🐛 Bugs / Known Issues",value:bugs});
   if(roadmap)embed.addFields({name:"🗺️ Roadmap",value:roadmap});
   await channel.send({embeds:[embed]});
   return i.reply({content:"🎄 Your grouped update was posted in <#"+channel.id+"> as one message.",ephemeral:true});
  }
  if(i.commandName==="workshop-issue"){
   if(!i.memberPermissions.has(PermissionFlagsBits.ManageGuild))return i.reply({content:"Manage Server permission is required to post issue reports.",ephemeral:true});
   const title=i.options.getString("title",true),details=i.options.getString("details",true),severity=i.options.getString("severity",true),status=i.options.getString("status",true);
   const channel=i.guild.channels.cache.find(c=>["🐛・bug-reports","bug-reports","issues"].includes(c.name)&&c.isTextBased());
   if(!channel)return i.reply({content:"I could not find #bug-reports. An admin can add it with /setup-santa.",ephemeral:true});
   const colors={low:0x2e7d32,medium:0xf5d88a,high:0xef6c00,critical:0xc62828},labels={open:"🟢 Open",investigating:"🔎 Investigating",in_progress:"🛠️ In Progress",monitoring:"👀 Monitoring",resolved:"✅ Resolved"};
   const issueId="WS-"+Date.now().toString(36).toUpperCase();
   const embed=new EmbedBuilder().setColor(colors[severity]||0xf5d88a).setTitle("🐛 Issue Report: "+title).setDescription(details).addFields({name:"🆔 Tracking ID",value:issueId,inline:false},{name:"🚦 Severity",value:severity.toUpperCase(),inline:false},{name:"📌 Current Status",value:labels[status]||status,inline:false},{name:"👤 Reported By",value:i.user.username+" (<@"+i.user.id+">)",inline:false}).setFooter({text:"Santa’s Workshop Issue Center • Use /workshop-issue-update to update"}).setTimestamp();
   const message=await channel.send({embeds:[embed],allowedMentions:{users:[]}});
   workshopIssues.set(issueId,{channelId:channel.id,messageId:message.id});
   return i.reply({content:"🐛 Issue **"+issueId+"** posted in <#"+channel.id+">. Staff can update it with /workshop-issue-update.",ephemeral:true});
  }
  if(i.commandName==="workshop-issue-update"){
   if(!i.memberPermissions.has(PermissionFlagsBits.ManageGuild))return i.reply({content:"Manage Server permission is required to update issue reports.",ephemeral:true});
   const issueId=i.options.getString("issue_id",true).toUpperCase(),status=i.options.getString("status",true),note=i.options.getString("update");
   let record=workshopIssues.get(issueId),channel=null,message=null;
   if(record){channel=i.guild.channels.cache.get(record.channelId);message=await channel?.messages.fetch(record.messageId).catch(()=>null);}
   // Recovery fallback: reconstruct the issue pointer from the durable Discord embed if in-memory tracking was reset.
   if(!message){
    channel=i.guild.channels.cache.find(c=>["🐛・bug-reports","bug-reports","issues"].includes(c.name)&&c.isTextBased());
    if(channel){let before;for(let page=0;page<5&&!message;page++){
     const batch=await channel.messages.fetch({limit:100,...(before?{before}:{})}).catch(()=>null);if(!batch?.size)break;
     message=batch.find(m=>m.embeds.some(e=>e.fields?.some(f=>f.name==="🆔 Tracking ID"&&f.value===issueId)))||null;
     before=batch.last()?.id;if(batch.size<100)break;
    }}
    if(message)record={channelId:channel.id,messageId:message.id};
   }
   if(!record||!message)return i.reply({content:"I couldn’t find **"+issueId+"** in the latest 500 issue messages. The tracker can recover IDs from the Discord report embeds after a bot restart.",ephemeral:true});
   if(!message?.embeds?.length)return i.reply({content:"The issue message could not be found. It may have been deleted.",ephemeral:true});
   const labels={open:"🟢 Open",investigating:"🔎 Investigating",in_progress:"🛠️ In Progress",monitoring:"👀 Monitoring",resolved:"✅ Resolved"};
   const updateFieldName=status==="resolved"?"✅ Resolution / Update":"📝 Latest Update";
   const fields=message.embeds[0].fields.map(field=>field.name==="📌 Current Status"?{...field,value:labels[status]||status}:field);
   // Keep the embed compact on mobile: replace the previous progress note instead of stacking duplicate fields.
   if(note){const existing=fields.findIndex(field=>field.name==="📝 Latest Update"||field.name==="✅ Resolution / Update");const updateField={name:updateFieldName,value:note.slice(0,1000),inline:false};if(existing>=0)fields[existing]=updateField;else fields.push(updateField);}
   const embed=EmbedBuilder.from(message.embeds[0]).setFields(fields).setTimestamp();
   await message.edit({embeds:[embed]});
   return i.reply({content:"🎄 Issue **"+issueId+"** updated to **"+(labels[status]||status)+"**"+(note?" with your note.":"."),ephemeral:true});
  }
  if(i.commandName==="workshop-profile"){const p=workshopProfiles.get(i.user.id)||{coins:0,activity:0};p.activity++;workshopProfiles.set(i.user.id,p);const nice=i.member.roles.cache.some(r=>r.name==="Nice List"),naughty=i.member.roles.cache.some(r=>r.name==="Naughty List");return i.reply({content:"🎄 **Workshop Profile**\nMember: "+i.user.username+"\nCoins: 🪙 "+p.coins+"\nCheck-ins: "+p.activity+"\nList: "+(nice?"Nice List":naughty?"Naughty List":"Unassigned"),ephemeral:true});}
  if(i.commandName==="nice-naughty"){if(!i.memberPermissions.has(PermissionFlagsBits.ManageGuild))return i.reply({content:"Manage Server permission is required.",ephemeral:true});const user=i.options.getUser("member",true),list=i.options.getString("list",true),roleName=list==="nice"?"Nice List":"Naughty List",other=list==="nice"?"Naughty List":"Nice List",role=i.guild.roles.cache.find(r=>r.name===roleName),otherRole=i.guild.roles.cache.find(r=>r.name===other),member=await i.guild.members.fetch(user.id).catch(()=>null);if(!role||!member)return i.reply({content:"Member or role missing. Check role hierarchy.",ephemeral:true});if(otherRole&&member.roles.cache.has(otherRole.id))await member.roles.remove(otherRole);await member.roles.add(role);return i.reply({content:"🎅 "+user.username+" added to "+roleName+"!",ephemeral:true});}
  if(i.commandName==="wish-list"){const wishes=i.options.getString("wishes",true),channel=i.guild.channels.cache.find(c=>(c.name==="🎁・wish-list"||c.name==="wish-list")&&c.isTextBased());if(!channel)return i.reply({content:"Wish-list channel not found. Ask staff to run /setup-santa.",ephemeral:true});await channel.send({embeds:[new EmbedBuilder().setColor(0xf5d88a).setTitle("🎁 Holiday Wish List").setDescription(wishes).setFooter({text:"Shared by "+i.user.username}).setTimestamp()],allowedMentions:{parse:[]}});return i.reply({content:"🎁 Your wish list was shared in "+channel+"!",ephemeral:true});}
  if(i.commandName==="workshop-coins"){const p=workshopProfiles.get(i.user.id)||{coins:0,activity:0};return i.reply({content:"🪙 You have **"+p.coins+" Workshop coins**.",ephemeral:true});}
  if(i.commandName==="daily-gift"){const key=i.user.id+":"+new Date().toISOString().slice(0,10);if(dailyClaims.has(key))return i.reply({content:"🎁 Daily gift already claimed. Come back tomorrow!",ephemeral:true});const p=workshopProfiles.get(i.user.id)||{coins:0,activity:0};p.coins+=25;workshopProfiles.set(i.user.id,p);dailyClaims.add(key);return i.reply({content:"🎅 Daily gift claimed: **+25 Workshop coins** 🪙",ephemeral:true});}
  if(i.commandName==="christmas-trivia"){const q=triviaQuestions[Math.floor(Math.random()*triviaQuestions.length)],row=new ActionRowBuilder().addComponents(...q.a.map((a,index)=>new ButtonBuilder().setCustomId("santa_trivia_"+i.user.id+"_"+index+"_"+q.correct).setLabel(a).setStyle(ButtonStyle.Primary)));return i.reply({content:"🎄 **Christmas Trivia:** "+q.q+"\nChoose below!",components:[row],ephemeral:true});}
  if(i.commandName==="snowball-fight"){const opponents=i.guild.members.cache.filter(m=>!m.user.bot&&m.id!==i.user.id),opponent=opponents.random();return i.reply({content:opponent?"❄️ "+i.user+" launched a friendly snowball at "+opponent+"!":"❄️ Snowball launched! Invite another member to play.",allowedMentions:{users:opponent?[opponent.id]:[]}});}
  if(i.commandName==="secret-santa"){const action=i.options.getString("action",true);if(action==="join")secretSantaMembers.add(i.user.id);else secretSantaMembers.delete(i.user.id);return i.reply({content:action==="join"?"🎁 You're opted in to Secret Santa; staff can coordinate the draw.":"🎄 You opted out of Secret Santa.",ephemeral:true});}
  if(i.commandName==="advent-reward"){const key=i.user.id+":"+new Date().toISOString().slice(0,10);if(adventClaims.has(key))return i.reply({content:"🎄 Today's Advent reward was already claimed.",ephemeral:true});const p=workshopProfiles.get(i.user.id)||{coins:0,activity:0};p.coins+=10;workshopProfiles.set(i.user.id,p);adventClaims.add(key);return i.reply({content:"🎁 Advent reward opened: **10 Workshop coins** 🪙",ephemeral:true});}
  if(i.commandName==="leaderboard"){const ranked=[...workshopProfiles.entries()].sort((a,b)=>b[1].coins-a[1].coins).slice(0,10);const description=ranked.length?ranked.map((entry,index)=>"**"+(index+1)+".** <@"+entry[0]+"> — 🪙 "+entry[1].coins).join("\n"):"No Workshop coin activity yet. Claim /daily-gift or play /christmas-trivia!";return i.reply({embeds:[new EmbedBuilder().setColor(0xf5d88a).setTitle("🏆 Workshop Coin Leaderboard").setDescription(description).setFooter({text:"Coin totals currently reset when the bot restarts."})],ephemeral:true});}
  if(i.commandName==="setup-tickets"){
   if(!i.memberPermissions.has(PermissionFlagsBits.ManageGuild))return i.reply({content:"Manage Server permission is required to configure tickets.",ephemeral:true});
   await i.deferReply({ephemeral:true});
   let category=i.guild.channels.cache.find(c=>c.name==="📬 SANTA’S MAILROOM"&&c.type===ChannelType.GuildCategory);
   if(!category)category=await i.guild.channels.create({name:"📬 SANTA’S MAILROOM",type:ChannelType.GuildCategory,reason:"Set up Workshop ticket system"});
   let panelChannel=i.guild.channels.cache.find(c=>["🎫・open-a-ticket","ticket-panel","support-tickets"].includes(c.name)&&c.type===ChannelType.GuildText);
   if(!panelChannel)panelChannel=await i.guild.channels.create({name:"🎫・open-a-ticket",type:ChannelType.GuildText,parent:category.id,topic:"Open a private Santa’s Workshop support ticket",reason:"Set up Workshop ticket dropdown"});
   // Ensure transcript storage exists without creating duplicates; keep it staff-only.
   let transcriptChannel=i.guild.channels.cache.find(c=>["🎫・ticket-logs","ticket-logs","ticket-transcripts","transcripts"].includes(c.name)&&c.type===ChannelType.GuildText);
   if(!transcriptChannel){const staffRoles=i.guild.roles.cache.filter(r=>["Santa’s Helpers","Santa's Helpers","Chief Elf","🛡️ Moderator","Head Elf"].includes(r.name));const overwrites=[{id:i.guild.id,deny:[PermissionFlagsBits.ViewChannel]},{id:client.user.id,allow:[PermissionFlagsBits.ViewChannel,PermissionFlagsBits.SendMessages,PermissionFlagsBits.ReadMessageHistory,PermissionFlagsBits.AttachFiles]},...staffRoles.map(r=>({id:r.id,allow:[PermissionFlagsBits.ViewChannel,PermissionFlagsBits.SendMessages,PermissionFlagsBits.ReadMessageHistory]}))];transcriptChannel=await i.guild.channels.create({name:"🎫・ticket-logs",type:ChannelType.GuildText,parent:category.id,permissionOverwrites:overwrites,topic:"Private staff-only ticket transcripts",reason:"Set up Workshop ticket transcript storage"});}
   else if(transcriptChannel.parentId!==category.id)await transcriptChannel.setParent(category.id,{lockPermissions:false,reason:"Keep Workshop transcript storage in the mailroom category"});
   const menu=new StringSelectMenuBuilder().setCustomId("workshop_ticket_select").setPlaceholder("🎫 Choose a ticket type…").setMinValues(1).setMaxValues(1).addOptions(
    {label:"General Support",description:"Questions or help with the Workshop",value:"general_support",emoji:"🛠️"},
    {label:"Report a Member",description:"Privately report a community concern",value:"member_report",emoji:"🚨"},
    {label:"Santa / Mrs. Claus Help",description:"Help with Santa or Mrs. Claus bots",value:"santa_help",emoji:"🎅"},
    {label:"VIP Support",description:"Support for Workshop VIP members",value:"vip_support",emoji:"🎁"},
    {label:"Suggestions",description:"Share an idea with the Workshop team",value:"suggestion",emoji:"💡"},
    {label:"Partnerships",description:"Community partnership inquiries",value:"partnership",emoji:"🤝"}
   );
   const panelRow=new ActionRowBuilder().addComponents(menu);
   const panelEmbed=new EmbedBuilder().setColor(0xc62828).setTitle("🎫 Santa’s Workshop Support Center").setDescription("Need a hand from the Workshop team? Choose a ticket type from the dropdown below.\n\n🔒 Tickets are private to you and authorized staff.\n📬 Please open one ticket at a time and include helpful details.");
   const recent=await panelChannel.messages.fetch({limit:100}).catch(()=>null),existingPanel=recent?.find(m=>m.author.id===client.user.id&&m.components.some(row=>row.components.some(component=>component.customId==="workshop_ticket_select")));
   if(existingPanel)await existingPanel.edit({embeds:[panelEmbed],components:[panelRow]});else await panelChannel.send({embeds:[panelEmbed],components:[panelRow]});
   return i.editReply("🎄 Ticket system configured! "+(existingPanel?"Existing dropdown panel refreshed":"Dropdown panel posted")+" in "+panelChannel+". Category: "+category+". Six ticket types are ready; panel setup is duplicate-safe.");
  }
  if(i.commandName==="ticket"){const reason=i.options.getString("reason",true),existing=[...workshopTickets.values()].find(t=>t.ownerId===i.user.id&&t.guildId===i.guild.id);if(existing){const open=i.guild.channels.cache.get(existing.channelId);if(open)return i.reply({content:"🎫 You already have a ticket open: "+open,ephemeral:true});workshopTickets.delete(existing.channelId);}const category=i.guild.channels.cache.find(c=>c.name==="📬 SANTA’S MAILROOM"&&c.type===ChannelType.GuildCategory),staff=i.guild.roles.cache.filter(r=>["Santa's Helpers","Chief Elf","🛡️ Moderator"].includes(r.name));const overwrites=[{id:i.guild.id,deny:[PermissionFlagsBits.ViewChannel]},{id:i.user.id,allow:[PermissionFlagsBits.ViewChannel,PermissionFlagsBits.SendMessages,PermissionFlagsBits.ReadMessageHistory]},{id:client.user.id,allow:[PermissionFlagsBits.ViewChannel,PermissionFlagsBits.SendMessages,PermissionFlagsBits.ReadMessageHistory,PermissionFlagsBits.ManageChannels]},...staff.map(r=>({id:r.id,allow:[PermissionFlagsBits.ViewChannel,PermissionFlagsBits.SendMessages,PermissionFlagsBits.ReadMessageHistory]}))];const channel=await i.guild.channels.create({name:"ticket-"+i.user.username.toLowerCase().replace(/[^a-z0-9-]/g,"").slice(0,20),type:ChannelType.GuildText,parent:category?.id,permissionOverwrites:overwrites,topic:"Support ticket owner "+i.user.id+" • "+reason,reason:"Workshop support ticket opened"});workshopTickets.set(channel.id,{ownerId:i.user.id,guildId:i.guild.id,channelId:channel.id});await channel.send({embeds:[new EmbedBuilder().setColor(0xc62828).setTitle("🎫 Workshop Support Ticket").setDescription("**Opened by:** "+i.user+"\n**Reason:** "+reason+"\n\nStaff will help you here. Use /ticket-close when resolved.").setTimestamp()],allowedMentions:{users:[i.user.id]}});return i.reply({content:"🎫 Your private support ticket is open: "+channel,ephemeral:true});}
  if(i.commandName==="ticket-close"){const ticket=workshopTickets.get(i.channelId),topic=i.channel?.topic||"",ownerMatch=topic.match(/Workshop ticket owner (\d{17,20})/),ownerId=ticket?.ownerId||ownerMatch?.[1];if(!ownerId)return i.reply({content:"This channel isn't a recognized Workshop ticket.",ephemeral:true});if(i.user.id!==ownerId&&!i.memberPermissions.has(PermissionFlagsBits.ManageChannels))return i.reply({content:"Only the ticket opener or staff with Manage Channels can close this ticket.",ephemeral:true});await i.reply({content:"🎫 Preparing ticket closure and transcript…"});try{const messages=await i.channel.messages.fetch({limit:100}),transcript=[...messages.values()].sort((a,b)=>a.createdTimestamp-b.createdTimestamp).map(m=>{const stamp=new Date(m.createdTimestamp).toISOString(),author=m.author?.tag||"Unknown",body=(m.content||"").replace(/\s+/g," ").slice(0,1800),files=[...m.attachments.values()].map(a=>a.url).join(" ");return "["+stamp+"] "+author+": "+(body||"(embed/attachment)")+(files?" | Attachments: "+files:"");}).join("\n").slice(0,18000),log=i.guild.channels.cache.find(c=>["🎫・ticket-logs","ticket-logs","ticket-transcripts","transcripts"].includes(c.name)&&c.isTextBased());if(log){const embed=new EmbedBuilder().setColor(0x78909c).setTitle("📁 Ticket Transcript").setDescription("**Channel:** #"+i.channel.name+"\n**Ticket owner:** <@"+ownerId+">\n**Closed by:** "+i.user.tag+"\n**Messages captured:** "+messages.size).setTimestamp();await log.send({embeds:[embed],files:[{attachment:Buffer.from(transcript||"No message text captured.","utf8"),name:"ticket-"+i.channel.id+"-transcript.txt"}],allowedMentions:{users:[]}});}}catch(error){console.error("Ticket transcript generation failed:",error);}workshopTickets.delete(i.channelId);return i.channel.delete("Workshop ticket closed by "+i.user.tag);}
  if(i.commandName==="workshop-help"){const e=new EmbedBuilder().setColor(0xc62828).setTitle("🎅 Santa’s Workshop Command Center").setDescription("**🎄 Community & Holiday Fun**\n`/santa` — Santa greeting\n`/mrs-claus` — Mrs. Claus greeting or baking tip\n`/kindness-challenge` — Daily kindness idea\n`/christmas-countdown` — Christmas countdown\n`/letter-to-santa` — Send a wish letter\n`/wish-list` — Share holiday wishes\n`/suggestion` — Submit a community idea\n`/workshop-stats` — Live server stats\n`/workshop-profile` — Your Workshop profile\n`/workshop-coins` — Check coin balance\n`/daily-gift` — Claim daily coins\n`/christmas-trivia` — Play trivia\n`/snowball-fight` — Friendly mini-game\n`/secret-santa` — Join or leave\n`/advent-reward` — Claim Advent reward\n`/leaderboard` — Coin leaderboard\n\n**🎁 Events & Giveaways**\n`/giveaway` — Start a giveaway (staff)\n`/giveaway-end` — End a giveaway (staff)\n`/workshop-event` — Post an RSVP event (staff)\n\n**🎫 Support & Updates**\n`/setup-tickets` — Publish/refresh the ticket dropdown (staff)\n`/ticket reason:<reason>` — Open a private ticket\n`/ticket-close` — Close your ticket\n`/workshop-changelog` — View recent grouped updates\n\n**🛠️ Server & Staff Tools**\n`/setup-santa` — Safe server layout setup\n`/setup-workshop` — Preview, apply, or audit role colors\n`/welcome-setup` — Welcome and rules panel\n`/self-roles` — Festive self-role panel\n`/workshop-repair` — Audit layout (staff)\n`/workshop-permissions` — Repair staff channel access\n`/nice-naughty` — Update member list (staff)\n`/workshop-update` — Post one grouped changelog (staff)\n`/workshop-issue` — Post issue report (staff)\n`/workshop-issue-update` — Update issue status (staff)");return i.reply({embeds:[e],ephemeral:true});}
  if(i.commandName==="workshop-event"){if(!i.memberPermissions.has(PermissionFlagsBits.ManageGuild))return i.reply({content:"Manage Server permission is required.",ephemeral:true});const title=i.options.getString("title",true),details=i.options.getString("details",true),when=i.options.getString("when",true),id=Date.now().toString(36)+Math.random().toString(36).slice(2,5);const embed=new EmbedBuilder().setColor(0x2e7d32).setTitle("🎄 "+title).setDescription(details+"\n\n📅 **When:** "+when+"\n👥 **Going:** 0").setFooter({text:"Santa’s Workshop Event"});const ev={id,embed,details,when,attendees:new Set()};events.set(id,ev);return i.reply({embeds:[embed],components:[eventRows(ev)]});}
  if(i.commandName==="suggestion"){const idea=i.options.getString("idea",true),channel=i.guild.channels.cache.find(c=>(c.name==="suggestions"||c.name==="💡・suggestions")&&c.isTextBased());if(!channel)return i.reply({content:"I couldn’t find #suggestions. An admin can run /setup-santa.",ephemeral:true});const embed=new EmbedBuilder().setColor(0xf5d88a).setTitle("💡 Workshop Suggestion").setDescription(idea).setFooter({text:"Submitted by "+i.user.username}).setTimestamp();await channel.send({embeds:[embed]});return i.reply({content:"🎁 Your suggestion was posted to #suggestions. Thank you!",ephemeral:true});}

  if(i.commandName==="giveaway"){
   if(!i.memberPermissions.has(PermissionFlagsBits.ManageGuild))return i.reply({content:"Manage Server permission is required to start a giveaway.",ephemeral:true});
   const prize=i.options.getString("prize",true),duration=i.options.getInteger("duration",true),winnerCount=i.options.getInteger("winners",true),id=Date.now().toString(36)+Math.random().toString(36).slice(2,7),endAt=Date.now()+duration*60000;
   const g={id,prize,hostId:i.user.id,winnerCount,endAt,entries:new Set(),ended:false,timer:null};const row=new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId("santa_giveaway_enter_"+id).setLabel("Enter Giveaway").setStyle(ButtonStyle.Success).setEmoji("🎄"));
   const msg=await i.reply({embeds:[giveawayEmbed(g)],components:[row],fetchReply:true});g.messageId=msg.id;g.channelId=msg.channelId;giveaways.set(id,g);g.timer=setTimeout(()=>{finishGiveaway(g,msg).catch(error=>console.error("Unhandled giveaway timer finish error:",error));},duration*60000);return;
  }
  if(i.commandName==="giveaway-end"){
   if(!i.memberPermissions.has(PermissionFlagsBits.ManageGuild))return i.reply({content:"Manage Server permission is required to end a giveaway.",ephemeral:true});
   const messageId=i.options.getString("message_id",true);const g=[...giveaways.values()].find(x=>x.messageId===messageId);if(!g)return i.reply({content:"I can’t find an active giveaway for that message ID. Active giveaways are kept in bot memory and may be lost after a restart.",ephemeral:true});const message=await i.channel.messages.fetch(messageId).catch(()=>null);if(!message)return i.reply({content:"Giveaway message not found in this channel.",ephemeral:true});await i.reply({content:"🎁 Ending giveaway…",ephemeral:true});await finishGiveaway(g,message);return;
  }
  if(i.commandName==="workshop-stats"){
   const guild=i.guild;
   const embed=new EmbedBuilder().setColor(0x2e7d32).setTitle("Santa's Workshop — Live Stats").setThumbnail(guild.iconURL({size:256})||null).addFields(
    {name:"Members",value:String(guild.memberCount),inline:true},
    {name:"Channels",value:String(guild.channels.cache.size),inline:true},
    {name:"Roles",value:String(guild.roles.cache.size),inline:true},
    {name:"Created",value:"<t:"+Math.floor(guild.createdTimestamp/1000)+":D>",inline:true},
    {name:"Server",value:guild.name,inline:true}
   ).setFooter({text:"Live data from Discord"}).setTimestamp();
   return i.reply({embeds:[embed],ephemeral:true});
  }
  if(i.commandName==="christmas-countdown"){const now=new Date();let year=now.getFullYear();let target=new Date(Date.UTC(year,11,25,6,0,0));if(now>=target){year++;target=new Date(Date.UTC(year,11,25,6,0,0));}const timestamp=Math.floor(target.getTime()/1000);return i.reply({content:"🎄 **Christmas is <t:"+timestamp+":R>!** Ho ho ho! 🎅\n🕰️ Christmas Day begins <t:"+timestamp+":F> (Central Time).",ephemeral:true});}
  if(i.commandName==="letter-to-santa"){
   await i.deferReply({ephemeral:true});
   if(!SANTA_MAILBOX_CHANNEL_ID)return i.editReply("📭 Santa's mailbox is not configured yet. Ask a server admin to set SANTA_MAILBOX_CHANNEL_ID to the private mailbox channel ID.");
   const mailbox=await client.channels.fetch(SANTA_MAILBOX_CHANNEL_ID).catch(()=>null);
   if(!mailbox||!mailbox.isTextBased()||!mailbox.guild)return i.editReply("📭 Santa's mailbox channel could not be found. Please ask a server admin to check SANTA_MAILBOX_CHANNEL_ID.");
   const letter=i.options.getString("letter",true);
   await mailbox.send({embeds:[{color:0xc62828,title:"📬 A New Letter to Santa",description:letter,footer:{text:"Santa's Workshop Mailbox"},timestamp:new Date().toISOString(),author:{name:"From: "+i.user.username}}]});
   return i.editReply("📬 Your letter was delivered to Santa's mailbox! Santa's helpers can now review it. 🎅");
  }
  if(i.commandName==="workshop-repair"){
   if(!i.memberPermissions.has(PermissionFlagsBits.ManageGuild))return i.reply({content:"Manage Server permission is required.",ephemeral:true});
   await i.deferReply({ephemeral:true});
   const guild=i.guild,bot=guild.members.me;
   const mustHave=["🎄 START HERE","🏠 THE WORKSHOP","🎁 CHRISTMAS ACTIVITIES","📬 SANTA’S MAILROOM","🛠️ STAFF WORKSHOP","🔊 VOICE CHANNELS"];
   const expectedRoles=["🎅 Santa","🤶 Mrs. Claus","🧝 Head Elf","🧝 Elf","🎁 VIP","❄️ Member","🔒 Unverified","🛡️ Moderator","🎄 Event Team","🤖 Bots","Santa's Helpers","Elf Team","Reindeer Crew","Nice List","Chief Elf","Workshop VIP","Holiday Event Team"];
   const missingCats=mustHave.filter(name=>!guild.channels.cache.some(c=>c.name===name&&c.type===ChannelType.GuildCategory));
   const missingRoles=expectedRoles.filter(name=>!guild.roles.cache.some(r=>r.name===name));
   const staffRoles=guild.roles.cache.filter(r=>["Santa's Helpers","Chief Elf","🛡️ Moderator","Moderator"].includes(r.name));
   const botHighest=bot?.roles.highest;
   const hierarchy=staffRoles.filter(r=>r.managed||!botHighest||r.position>=botHighest.position).map(r=>r.name+(r.managed?" (integration-managed)": " (at/above bot role)"));
   const missingPerms=["ManageRoles","ManageChannels","ViewChannel","SendMessages","ReadMessageHistory"].filter(p=>!bot?.permissions.has(PermissionFlagsBits[p])).map(p=>p.replace(/([A-Z])/g," $1").trim());
   const staffCategory=guild.channels.cache.find(c=>c.name==="🛠️ STAFF WORKSHOP"&&c.type===ChannelType.GuildCategory);
   const staffText=["🔒・staff-chat","📋・staff-announcements","📝・mod-logs","🐛・bug-reports","📜・changelog"].filter(name=>!guild.channels.cache.some(c=>c.name===name&&c.type===ChannelType.GuildText));
   const lines=["🎅 **Workshop server audit** — safe diagnostic only; no items were created, deleted, or permission-edited.","**Missing layout categories:** "+(missingCats.join(", ")||"None"),"**Missing starter roles:** "+(missingRoles.join(", ")||"None"),"**Missing staff channels:** "+(staffText.join(", ")||"None"),"**Bot effective server permissions missing:** "+(missingPerms.join(", ")||"None detected"),"**Staff roles hierarchy/management blockers:** "+(hierarchy.join(", ")||"None detected"),"**Staff category:** "+(staffCategory?"Found":"Missing"),"**Bot highest role:** "+(botHighest?.name||"unknown")+" (position "+(botHighest?.position??"unknown")+")","\nNext safe steps: grant the bot role the listed missing permissions through Server Settings → Roles; ensure its role sits above any editable staff roles. Integration-managed roles must be adjusted from their owning integration, not by this bot. Then run /workshop-permissions for channel-only repair or /setup-santa to add missing starter items (it preserves existing items)."];
   return i.editReply({content:lines.join("\n").slice(0,1900)});
  }
  if(i.commandName==="workshop-permissions"){
   if(!i.memberPermissions.has(PermissionFlagsBits.ManageGuild))return i.reply({content:"Manage Server permission is required.",ephemeral:true});
   await i.deferReply({ephemeral:true});
   const staffNames=["Santa's Helpers","Chief Elf","🛡️ Moderator","Moderator"];
   const staffRoles=staffNames.map(name=>i.guild.roles.cache.find(r=>r.name===name)).filter(Boolean);
   if(!staffRoles.length)return i.editReply("🛠️ I couldn't find any configured staff roles. Role names checked: "+staffNames.join(", "));
   const botMember=i.guild.members.me;
   const botHighest=botMember?.roles.highest;
   const hierarchyBlocked=staffRoles.filter(role=>botHighest&&role.position>=botHighest.position);
   const botMissing=[];
   if(!botMember?.permissions.has(PermissionFlagsBits.ManageRoles))botMissing.push("Manage Roles");
   if(!botMember?.permissions.has(PermissionFlagsBits.ManageChannels))botMissing.push("Manage Channels");
   // Skip guild-wide role permission mutation: Discord may reject permission escalation despite valid hierarchy.
   // Repair through channel overwrites only, and only grant permissions the bot effectively has in each target.
   const skipped=[];
   const codeLabel=(error)=>{const code=error?.code;const message=String(error?.rawError?.message||error?.message||"Unknown Discord error").replace(/\s+/g," ").slice(0,180);if(code===50013)return "Missing Permissions (50013) — bot lacks effective permission for this overwrite";if(code===50001)return "Missing Access (50001) — channel inaccessible";if(code===10003)return "Unknown Channel (10003)";if(code===10011)return "Unknown Role (10011)";return (code?"Discord code "+code+" — ":"")+message;};
   let rolesUpdated=0,channelsUpdated=0;
   const staffChannelNames=["🔒・staff-chat","📋・staff-announcements","📝・mod-logs","🐛・bug-reports"];
   const staffCategory=i.guild.channels.cache.find(c=>c.name==="🛠️ STAFF WORKSHOP"&&c.type===ChannelType.GuildCategory);
   const targets=[staffCategory,...staffChannelNames.map(name=>i.guild.channels.cache.find(c=>c.name===name&&c.type===ChannelType.GuildText))].filter(Boolean);
   for(const channel of targets){
    let channelHadFailure=false;
    const tryOverwrite=async(target,label,permissions,reason)=>{try{await channel.permissionOverwrites.edit(target,permissions,{reason});}catch(error){channelHadFailure=true;skipped.push("CHANNEL "+channel.name+" / "+label+": "+codeLabel(error));console.warn("Staff channel overwrite repair failed:",channel.name,label,"error:",error?.code||error?.message);}};
    await tryOverwrite(i.guild.id,"@everyone",{ViewChannel:false},"Secure Santa Workshop staff area");
    const botEffective=botMember?channel.permissionsFor(botMember):null;
    const staffAccess={ViewChannel:true,SendMessages:true,ReadMessageHistory:true};
    const grantableStaffAccess=Object.fromEntries(Object.entries(staffAccess).filter(([permission])=>botEffective?.has(PermissionFlagsBits[permission])));
    if(!Object.keys(grantableStaffAccess).length){channelHadFailure=true;skipped.push("CHANNEL "+channel.name+" / staff access: bot lacks effective ViewChannel, SendMessages, and ReadMessageHistory permissions");}
    else for(const role of staffRoles){
     if(role.managed){skipped.push("ROLE "+role.name+": managed by an integration; channel overwrite skipped");continue;}
     await tryOverwrite(role.id,role.name,grantableStaffAccess,"Grant minimal Santa Workshop staff channel access");
    }
    const botAccess={ViewChannel:true,SendMessages:true,ReadMessageHistory:true,ManageChannels:true};
    const grantableBotAccess=Object.fromEntries(Object.entries(botAccess).filter(([permission])=>botEffective?.has(PermissionFlagsBits[permission])));
    if(Object.keys(grantableBotAccess).length)await tryOverwrite(client.user.id,"Santa bot",grantableBotAccess,"Ensure Santa bot can access staff area");
    if(!channelHadFailure)channelsUpdated++;
   }
   const summary="🎅 Staff permission repair diagnostic\\nRole permission edits intentionally skipped (least-privilege channel-only repair).\\nFully updated "+channelsUpdated+"/"+targets.length+" staff areas.\\nSkipped notices / failed operations: "+skipped.length+"."
    +(botMissing.length?"\\n❗ Bot is missing server permissions: "+botMissing.join(", ")+".":"")
    +(hierarchyBlocked.length?"\\n❗ Bot's highest role ("+(botHighest?.name||"unknown")+") is not above: "+hierarchyBlocked.map(r=>r.name).join(", ")+".":"")
    +"\\nBot highest role: "+(botHighest?.name||"unknown")+" (position "+(botHighest?.position??"unknown")+").";
   if(!skipped.length)return i.editReply(summary+"\n✅ No Discord permission errors were detected.");
   const details=skipped.slice(0,12).map((item,index)=>(index+1)+". "+item).join("\n");
   const extra=skipped.length>12?"\n…plus "+(skipped.length-12)+" more failures.":"";
   return i.editReply(summary+"\n\n**Exact failures:**\n"+details+extra+"\n\nCheck the bot role’s Manage Roles / Manage Channels permissions and ensure its highest role is above the staff roles. The error codes above identify the actual blocker.");
  }
  if(i.commandName==="welcome-setup"){
   if(!i.memberPermissions.has(PermissionFlagsBits.ManageGuild))return i.reply({content:"Manage Server permission is required.",ephemeral:true});
   await i.deferReply({ephemeral:true});
   let category=i.guild.channels.cache.find(c=>c.name==="🎄 START HERE"&&c.type===ChannelType.GuildCategory);
   if(!category)category=await i.guild.channels.create({name:"🎄 START HERE",type:ChannelType.GuildCategory,reason:"Santa welcome setup"});
   let channel=i.guild.channels.cache.find(c=>(c.name==="welcome"||c.name==="👋・welcome")&&c.type===ChannelType.GuildText);
   if(!channel)channel=await i.guild.channels.create({name:"👋・welcome",type:ChannelType.GuildText,parent:category.id,topic:"Welcome new members to Santa’s Workshop",reason:"Santa welcome setup"});
   const embed=new EmbedBuilder().setColor(0xc62828).setTitle("🎅🎄 Welcome to Santa’s Workshop! 🎄🎅").setDescription("✨ **Ho Ho Ho! Welcome to the North Pole’s Community Workshop!** ✨\n\nWe’re delighted to have you join us! Whether you’re here to spread Christmas cheer, meet new friends, participate in festive activities, share ideas, or enjoy the holiday spirit, you’ve found the perfect place!\n\nSanta’s Workshop is a growing community built around fun, friendship, kindness, and the magic of Christmas. We’re getting ready for the holiday season a little early, and we’re excited to have YOU become part of our journey! 🎁\n\n━━━━━━━━━━━━━━━━━━━━\n\n🎄 **Before You Enter the Workshop**\n\n📜 **Step 1 — Read the Rules**\nHead over to **#rules** and familiarize yourself with our community guidelines. Let’s keep the Workshop safe, friendly, respectful, and enjoyable for everyone.\n\n🧭 **Step 2 — Explore the Server Guide**\nVisit **#server-guide** to learn how the Workshop is organized and find where the holiday fun takes place.\n\n🎁 **Step 3 — Accept the Rules**\nPress the button below to confirm you agree to follow our community rules. Once accepted, you’ll receive the **🎅 Nice List** role and gain access to the rest of Santa’s Workshop!\n\n━━━━━━━━━━━━━━━━━━━━\n\n🎁 **What Awaits You Inside?**\n❄️ A friendly and welcoming Christmas community\n🎅 Festive conversations and holiday activities\n🎄 Community events, games, and seasonal fun\n📬 Updates about new features and upcoming additions\n🤶 Opportunities to chat with Santa and Mrs. Claus\n💡 A place to share suggestions and ideas\n✨ New surprises as the Workshop grows!\n\n━━━━━━━━━━━━━━━━━━━━\n\n❤️ **A Little Message from Santa**\nHere at Santa’s Workshop, everyone deserves to feel welcome. We encourage kindness, respect, laughter, and a little Christmas magic in everything we do. Keep an eye out for announcements, upcoming features, events, and exciting surprises!\n\n🎅 **Are you ready to join the Nice List?**\n👇 Press the button below to accept the rules and officially enter Santa’s Workshop!\n\n🎄 *May your days be merry, your friendships be warm, and your Christmas spirit shine bright!* 🎄");
   const row=new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId("santa_accept_rules").setLabel("I Accept the Rules 🎄").setStyle(ButtonStyle.Success));
   await channel.send({embeds:[embed],components:[row]});
   return i.editReply("🎅 Welcome setup is ready! The welcome channel and rules acceptance panel are configured. New members will receive a welcome message.");
  }
  if(i.commandName==="self-roles"){
   if(!i.memberPermissions.has(PermissionFlagsBits.ManageGuild))return i.reply({content:"Manage Server permission is required.",ephemeral:true});
   const embed=new EmbedBuilder().setColor(0x2e7d32).setTitle("🎄 Choose Your Festive Team! 🎁").setDescription("Pick a role below to join a team. You can press a button again anytime to leave that team.\n\n🧝 **Elf Team** — help Santa in the workshop\n🦌 **Reindeer Crew** — join the sleigh squad\n🎉 **Holiday Event Team** — take part in festive events");
   const row=new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId("santa_role_elf").setLabel("🧝 Elf Team").setStyle(ButtonStyle.Success),
    new ButtonBuilder().setCustomId("santa_role_reindeer").setLabel("🦌 Reindeer Crew").setStyle(ButtonStyle.Primary),
    new ButtonBuilder().setCustomId("santa_role_events").setLabel("🎉 Holiday Events").setStyle(ButtonStyle.Secondary)
   );
   return i.reply({embeds:[embed],components:[row]});
  }
  if(i.commandName==="setup-santa"){
   if(!i.memberPermissions.has(PermissionFlagsBits.ManageGuild))return i.reply({content:"Manage Server permission is required.",ephemeral:true});
   await i.deferReply({ephemeral:true});
   let roles=0,channels=0,categories=0;
   const roleNames=["🎅 Santa","🤶 Mrs. Claus","🧝 Head Elf","🧝 Elf","🎁 VIP","❄️ Member","🔒 Unverified","🛡️ Moderator","🎄 Event Team","🤖 Bots","Santa's Helpers","Elf Team","Reindeer Crew","Nice List","Chief Elf","Workshop VIP","Holiday Event Team"];
   for(const name of roleNames)if(!i.guild.roles.cache.some(r=>r.name===name)){await i.guild.roles.create({name,reason:"Santa Workshop community setup"});roles++;}
   const layout=[
    {category:"🎄 START HERE",channels:[["👋・welcome","Welcome new members to Santa’s Workshop"],["📜・rules","Workshop rules and community guidelines"],["🎭・verify","Accept the rules and join the Nice List"],["📢・announcements","Official Santa’s Workshop announcements"],["🎅・meet-santa","Meet Santa and learn about the Workshop"]]},
    {category:"🏠 THE WORKSHOP",channels:[["💬・workshop-chat","General community conversation"],["🎁・wish-list","Share holiday wish lists"],["❄️・christmas-countdown","Countdown and Christmas excitement"],["📸・festive-gallery","Share festive photos"],["🤖・bot-commands","Use Santa Workshop bot commands"]]},
    {category:"🎁 CHRISTMAS ACTIVITIES",channels:[["🎮・christmas-games","Christmas games and activities"],["🎉・giveaways","Community giveaways"],["🎅・events","Upcoming festive events and RSVP"],["🎄・secret-santa","Secret Santa community activities"],["🏆・leaderboard","Community activity and leaderboards"]]},
    {category:"📬 SANTA’S MAILROOM",channels:[["✉️・letters-to-santa","Letters and wishes for Santa"],["💡・suggestions","Ideas to improve the Workshop"],["🎫・support","Get help from the Workshop team"]]},
    {category:"🛠️ STAFF WORKSHOP",channels:[["🔒・staff-chat","Private staff coordination"],["📋・staff-announcements","Staff-only notices"],["📝・mod-logs","Moderation logs"],["🐛・bug-reports","Bot and website bug reports"],["📜・changelog","Grouped Workshop updates and changelog"]]},
    {category:"🔊 VOICE CHANNELS",channels:[["🔊・workshop-lounge","Community voice lounge",ChannelType.GuildVoice],["🎄・christmas-music","Festive voice hangout",ChannelType.GuildVoice],["🎁・santas-office","Santa’s office voice channel",ChannelType.GuildVoice]]}
   ];
   const desiredCategoryNames=new Set(layout.map(section=>section.category));
   const desiredChannelNames=new Set(layout.flatMap(section=>section.channels.map(item=>item[0])));
   for(const section of layout){
    const isStaffSection=section.category==="🛠️ STAFF WORKSHOP";
    const staffRoles=i.guild.roles.cache.filter(r=>["Santa's Helpers","Chief Elf"].includes(r.name)&&typeof r.id==="string"&&/^\d{17,20}$/.test(r.id));
    const staffOverwrites=isStaffSection?[
     {id:i.guild.id,type:0,deny:[PermissionFlagsBits.ViewChannel]},
     ...staffRoles.map(r=>({id:r.id,type:0,allow:[PermissionFlagsBits.ViewChannel,PermissionFlagsBits.SendMessages,PermissionFlagsBits.ReadMessageHistory]})),
     {id:client.user.id,type:1,allow:[PermissionFlagsBits.ViewChannel,PermissionFlagsBits.SendMessages,PermissionFlagsBits.ReadMessageHistory,PermissionFlagsBits.ManageChannels]}
    ]:undefined;
    let parent=i.guild.channels.cache.find(c=>c.name===section.category&&c.type===ChannelType.GuildCategory);
    if(!parent){parent=await i.guild.channels.create({name:section.category,type:ChannelType.GuildCategory,permissionOverwrites:staffOverwrites,reason:"Santa Workshop community setup"});categories++;}
    else if(isStaffSection){
     await parent.permissionOverwrites.edit(i.guild.id,{ViewChannel:false},{type:0,reason:"Secure Santa staff category"});
     for(const role of staffRoles){const roleId=role?.id;if(typeof roleId!=="string"||!/^\d{17,20}$/.test(roleId)){console.warn("Skipping invalid Santa staff role overwrite:",role?.name,roleId);continue;}await parent.permissionOverwrites.edit(roleId,{ViewChannel:true,SendMessages:true,ReadMessageHistory:true},{type:0,reason:"Allow trusted Santa staff"});}
     await parent.permissionOverwrites.edit(client.user.id,{ViewChannel:true,SendMessages:true,ReadMessageHistory:true,ManageChannels:true},{type:1,reason:"Allow Santa bot access"});
    }
    for(const [name,topic] of section.channels){
     const channelType=section.channels.find(item=>item[0]===name)?.[2]||ChannelType.GuildText;
     const existing=i.guild.channels.cache.find(c=>c.name===name&&c.type===channelType);
     if(existing){
      if(existing.parentId!==parent.id)await existing.setParent(parent.id,{lockPermissions:false,reason:"Organize channel into rebuilt Santa Workshop layout"});
      if(isStaffSection){
       await existing.permissionOverwrites.edit(i.guild.id,{ViewChannel:false},{type:0,reason:"Restrict Santa staff channel"});
       for(const role of staffRoles){const roleId=role?.id;if(typeof roleId!=="string"||!/^\d{17,20}$/.test(roleId)){console.warn("Skipping invalid Santa staff channel role overwrite:",role?.name,roleId);continue;}await existing.permissionOverwrites.edit(roleId,{ViewChannel:true,SendMessages:true,ReadMessageHistory:true},{type:0,reason:"Allow trusted Santa staff"});}
       await existing.permissionOverwrites.edit(client.user.id,{ViewChannel:true,SendMessages:true,ReadMessageHistory:true,ManageChannels:true},{type:1,reason:"Allow Santa bot access"});
      }
      continue;
     }
     await i.guild.channels.create({name,type:channelType,parent:parent.id,...(channelType===ChannelType.GuildText?{topic}:{}),permissionOverwrites:staffOverwrites,reason:"Santa Workshop community setup"});channels++;
    }
   }
   // Safety policy: preserve existing channels and categories outside this desired layout. No legacy deletion is performed.
   const removableTypes=new Set([ChannelType.GuildText,ChannelType.GuildVoice,ChannelType.GuildAnnouncement,ChannelType.GuildStageVoice,ChannelType.GuildForum,ChannelType.GuildMedia]);
   const retainedLegacyChannels=[...i.guild.channels.cache.values()].filter(channel=>removableTypes.has(channel.type)&&!desiredChannelNames.has(channel.name)).length;
   const retainedLegacyCategories=[...i.guild.channels.cache.values()].filter(channel=>channel.type===ChannelType.GuildCategory&&!desiredCategoryNames.has(channel.name)).length;
   return i.editReply("🎅 Santa Workshop rebuild finished! Created "+roles+" roles, "+categories+" categories, and "+channels+" channels. Preserved "+retainedLegacyChannels+" existing legacy channels and "+retainedLegacyCategories+" existing legacy categories. No existing items were deleted.");
  }
 }catch(e){console.error(e);const msg="Something went wrong. Check bot logs.";if(i.deferred||i.replied)await i.followUp({content:msg,ephemeral:true}).catch(()=>{});else await i.reply({content:msg,ephemeral:true}).catch(()=>{});}
});
runDiscordNetworkDiagnostics().catch(e=>console.error("Diagnostics unexpectedly failed:",e));
console.log("🔌 Starting Discord Gateway login...");
client.login(DISCORD_TOKEN).then(()=>console.log("🔐 Discord Gateway login promise resolved.")).catch(e=>{console.error("Discord Gateway login failed:",e);});
process.on("unhandledRejection",reason=>console.error("Unhandled promise rejection:",reason));
process.on("uncaughtException",error=>console.error("Uncaught exception:",error));

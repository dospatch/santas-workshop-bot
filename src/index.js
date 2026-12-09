require("dotenv").config();
const {Client,GatewayIntentBits,PermissionFlagsBits,ChannelType,REST,Routes,SlashCommandBuilder}=require("discord.js");
const http=require("node:http");
const {DISCORD_TOKEN,DISCORD_CLIENT_ID,DISCORD_GUILD_ID}=process.env;
if(!DISCORD_TOKEN||!DISCORD_CLIENT_ID)throw new Error("Set DISCORD_TOKEN and DISCORD_CLIENT_ID");
const commands=[new SlashCommandBuilder().setName("santa").setDescription("Get a greeting from Santa"),new SlashCommandBuilder().setName("christmas-countdown").setDescription("Countdown to Christmas"),new SlashCommandBuilder().setName("letter-to-santa").setDescription("Send Santa a private wish letter").addStringOption(o=>o.setName("letter").setDescription("Your letter").setRequired(true).setMaxLength(1500)),new SlashCommandBuilder().setName("setup-santa").setDescription("Create starter roles and channels")].map(c=>c.toJSON());
const client=new Client({intents:[GatewayIntentBits.Guilds]});
// Lightweight health endpoint for hosting dashboards and UptimeRobot.
const healthServer=http.createServer((req,res)=>{
  if(req.url==="/health"||req.url==="/"){
    const ready=client.isReady();
    res.writeHead(ready?200:503,{"content-type":"application/json; charset=utf-8"});
    return res.end(JSON.stringify({status:ready?"ok":"starting",service:"santas-workshop-bot",discord:ready?"connected":"disconnected",uptime_seconds:Math.floor(process.uptime())}));
  }
  res.writeHead(404,{"content-type":"application/json"});res.end(JSON.stringify({error:"not_found"}));
});
healthServer.listen(Number(process.env.PORT)||3000,"0.0.0.0",()=>console.log("🎄 Health endpoint listening on port "+(Number(process.env.PORT)||3000)));
client.once("ready",async()=>{console.log("🎅 Santa online: "+client.user.tag);try{const rest=new REST({version:"10"}).setToken(DISCORD_TOKEN);await rest.put(DISCORD_GUILD_ID?Routes.applicationGuildCommands(DISCORD_CLIENT_ID,DISCORD_GUILD_ID):Routes.applicationCommands(DISCORD_CLIENT_ID),{body:commands});console.log("Commands registered");}catch(e){console.error("Command registration:",e)}});
client.on("interactionCreate",async i=>{if(!i.isChatInputCommand())return;try{if(i.commandName==="santa")return i.reply({content:"🎅 Ho ho ho! Welcome to Santa's Workshop! 🎄",ephemeral:true});if(i.commandName==="christmas-countdown"){const n=new Date(),t=new Date(n.getFullYear(),11,25);if(n>t)t.setFullYear(t.getFullYear()+1);return i.reply({content:"🎄 "+Math.ceil((t-n)/86400000)+" days until Christmas!",ephemeral:true});}if(i.commandName==="letter-to-santa")return i.reply({content:"📬 Your letter was delivered to Santa's mailbox! (This starter bot does not save letters.)",ephemeral:true});if(i.commandName==="setup-santa"){if(!i.memberPermissions.has(PermissionFlagsBits.ManageGuild))return i.reply({content:"Manage Server permission is required.",ephemeral:true});await i.deferReply({ephemeral:true});let roles=0,channels=0;for(const name of ["Santa's Helpers","Elf Team","Reindeer Crew","Nice List"])if(!i.guild.roles.cache.some(r=>r.name===name)){await i.guild.roles.create({name,reason:"Santa Workshop starter setup"});roles++;}for(const name of ["welcome","announcements","letters-to-santa","christmas-countdown","holiday-events"])if(!i.guild.channels.cache.some(c=>c.name===name&&c.type===ChannelType.GuildText)){await i.guild.channels.create({name,type:ChannelType.GuildText,reason:"Santa Workshop starter setup"});channels++;}return i.editReply("🎅 Setup done. Created "+roles+" roles and "+channels+" channels; existing items were left unchanged.");}}catch(e){console.error(e);const msg="Something went wrong. Check bot logs.";if(i.deferred||i.replied)await i.followUp({content:msg,ephemeral:true}).catch(()=>{});else await i.reply({content:msg,ephemeral:true}).catch(()=>{});}});
client.login(DISCORD_TOKEN);

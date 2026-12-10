const {ChannelType,OverwriteType,PermissionFlagsBits}=require("discord.js");

const staffNames=new Set(["Santa's Helpers","Chief Elf","🛡️ Moderator","Moderator","Head Elf"]);

async function getTranscriptChannel(guild,ticketChannelId,botId){
 const destinations=JSON.parse(process.env.TICKET_TRANSCRIPT_CHANNEL_IDS||"{}");
 if(!destinations||typeof destinations!=="object"||Array.isArray(destinations))throw new Error("Invalid ticket transcript configuration");
 const channelId=Object.hasOwn(destinations,guild.id)?destinations[guild.id]:null;
 if(!channelId)return null; // Transcript retention is opt-in, never discovered by name.
 if(typeof channelId!=="string"||!/^\d{17,20}$/.test(channelId))throw new Error("Invalid ticket transcript channel ID");
 const log=await guild.channels.fetch(channelId,{force:true});
 const ticket=await guild.channels.fetch(ticketChannelId,{force:true});
 if(!log||!ticket||log.guild.id!==guild.id||ticket.guild.id!==guild.id||log.id===ticket.id||log.type!==ChannelType.GuildText||ticket.type!==ChannelType.GuildText)throw new Error("Invalid ticket transcript destination");
 const roles=await guild.roles.fetch();
 const canView=(channel,principal)=>{
  const permissions=channel.permissionsFor(principal);
  if(!permissions)throw new Error("Unable to verify ticket transcript permissions");
  return permissions.has(PermissionFlagsBits.ViewChannel);
 };
 // Reject public access and non-staff role grants even when those roles are empty.
 // Administrators already have unavoidable access to both private channels.
 for(const role of roles.values()){
  if(!canView(log,role))continue;
  if(role.id===guild.id||(!role.permissions.has(PermissionFlagsBits.Administrator)&&!staffNames.has(role.name))||!canView(ticket,role))throw new Error("Ticket transcript destination has an unauthorized reader role");
 }
 // Member grants can outlive staff membership, so allow only the bot's grant.
 for(const overwrite of log.permissionOverwrites.cache.values()){
  if(overwrite.type===OverwriteType.Member&&overwrite.id!==botId&&overwrite.allow.has(PermissionFlagsBits.ViewChannel))throw new Error("Ticket transcript destination has a direct member grant");
 }
 // Use a full fetch, not the partial member cache. Check combined roles and
 // member-specific ticket denials using Discord's effective permissions.
 const members=await guild.members.fetch();
 for(const member of members.values()){
  if(!canView(log,member))continue;
  const authorized=member.id===botId||member.id===guild.ownerId||member.permissions.has(PermissionFlagsBits.Administrator)||member.roles.cache.some(role=>staffNames.has(role.name));
  if(!authorized||!canView(ticket,member))throw new Error("Ticket transcript destination has a broader audience than the ticket");
 }
 const bot=members.get(botId);
 if(!bot||!log.permissionsFor(bot)?.has([PermissionFlagsBits.ViewChannel,PermissionFlagsBits.SendMessages,PermissionFlagsBits.AttachFiles,PermissionFlagsBits.EmbedLinks]))throw new Error("Bot cannot safely send ticket transcripts");
 return log;
}

module.exports={getTranscriptChannel};

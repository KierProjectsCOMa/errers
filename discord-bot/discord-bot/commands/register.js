const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const fetch = require('node-fetch');
const fs = require('fs');
const path = require('path');

const dataPath = path.join(__dirname, '..', 'data', 'registrations.json');

function loadData() {
  return JSON.parse(fs.readFileSync(dataPath, 'utf8'));
}

function saveData(data) {
  fs.writeFileSync(dataPath, JSON.stringify(data, null, 2), 'utf8');
}

async function getBedrockSkinUrl(username) {
  try {
    const xuidRes = await fetch(`https://api.geysermc.org/v2/xbox/xuid/${encodeURIComponent(username)}`);
    if (!xuidRes.ok) return null;
    const xuidData = await xuidRes.json();
    const xuid = xuidData.xuid;
    if (!xuid) return null;

    const skinRes = await fetch(`https://api.geysermc.org/v2/skin/${xuid}`);
    if (!skinRes.ok) return null;
    const skinData = await skinRes.json();

    const textureId = skinData.texture_id;
    if (!textureId) return null;

    return `https://crafatar.com/avatars/${textureId}?overlay&size=128`;
  } catch {
    return null;
  }
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('register')
    .setDescription('Register for the Minecraft Bedrock tournament')
    .addStringOption(option =>
      option
        .setName('username')
        .setDescription('Your Bedrock Edition username')
        .setRequired(true)
    )
    .addStringOption(option =>
      option
        .setName('region')
        .setDescription('Your region')
        .setRequired(true)
        .addChoices(
          { name: 'Asia (AS)', value: 'AS' },
          { name: 'North America (NA)', value: 'NA' },
          { name: 'Europe (EU)', value: 'EU' },
          { name: 'South America (SA)', value: 'SA' },
          { name: 'Middle East (ME)', value: 'ME' },
          { name: 'Oceania (OC)', value: 'OC' },
          { name: 'Africa (AF)', value: 'AF' }
        )
    ),

  async execute(interaction) {
    await interaction.deferReply();

    const data = loadData();

    if (!data.registrationOpen) {
      return interaction.editReply({
        content: '❌ Registrations are currently **closed**. Please wait for an administrator to open them.',
      });
    }

    const username = interaction.options.getString('username');
    const region = interaction.options.getString('region');
    const discordId = interaction.user.id;

    const alreadyRegistered = data.players.find(p => p.discordId === discordId);
    if (alreadyRegistered) {
      return interaction.editReply({
        content: `⚠️ You are already registered as **${alreadyRegistered.username}** (${alreadyRegistered.region}).`,
      });
    }

    const duplicateIGN = data.players.find(p => p.username.toLowerCase() === username.toLowerCase());
    if (duplicateIGN) {
      return interaction.editReply({
        content: `⚠️ The username **${username}** is already registered.`,
      });
    }

    const skinUrl = await getBedrockSkinUrl(username);

    const now = new Date();
    const formattedDate = now.toLocaleString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });

    data.players.push({
      discordId,
      username,
      region,
      registeredAt: now.toISOString(),
    });
    saveData(data);

    const embed = new EmbedBuilder()
      .setColor(0x57F287)
      .setTitle('✅ Registered Successfully')
      .setDescription('You have been successfully registered for the upcoming event.\nStay tuned for further announcements.')
      .addFields(
        { name: 'Username', value: `\`${username}\``, inline: true },
        { name: 'Region', value: `\`${region}\``, inline: true },
        { name: '\u200B', value: '\u200B', inline: true },
        { name: 'Registered', value: formattedDate, inline: false }
      )
      .setTimestamp();

    if (skinUrl) {
      embed.setThumbnail(skinUrl);
    }

    return interaction.editReply({ embeds: [embed] });
  },
};

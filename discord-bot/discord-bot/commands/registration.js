const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const fs = require('fs');
const path = require('path');

const dataPath = path.join(__dirname, '..', 'data', 'registrations.json');

function loadData() {
  return JSON.parse(fs.readFileSync(dataPath, 'utf8'));
}

function saveData(data) {
  fs.writeFileSync(dataPath, JSON.stringify(data, null, 2), 'utf8');
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('registration')
    .setDescription('Open or close tournament registrations (Admin only)')
    .addStringOption(option =>
      option
        .setName('status')
        .setDescription('Set registration status')
        .setRequired(true)
        .addChoices(
          { name: 'On', value: 'on' },
          { name: 'Off', value: 'off' }
        )
    ),

  async execute(interaction) {
    if (!interaction.memberPermissions.has(PermissionFlagsBits.Administrator)) {
      return interaction.reply({
        content: '❌ You are not allowed to control it.',
        ephemeral: true,
      });
    }

    const status = interaction.options.getString('status');
    const data = loadData();

    data.registrationOpen = status === 'on';
    saveData(data);

    const isOpen = data.registrationOpen;

    const embed = new EmbedBuilder()
      .setColor(isOpen ? 0x57F287 : 0xED4245)
      .setTitle(isOpen ? '🟢 Registrations Opened' : '🔴 Registrations Closed')
      .setDescription(
        isOpen
          ? 'Registrations are now **open**. Players can now use `/register` to sign up.'
          : 'Registrations are now **closed**. No new players can register until reopened.'
      )
      .setTimestamp();

    return interaction.reply({ embeds: [embed] });
  },
};

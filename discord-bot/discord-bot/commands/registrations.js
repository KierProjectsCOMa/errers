const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const fs = require('fs');
const path = require('path');

const dataPath = path.join(__dirname, '..', 'data', 'registrations.json');

function loadData() {
  return JSON.parse(fs.readFileSync(dataPath, 'utf8'));
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('registrations')
    .setDescription('View all registered players'),

  async execute(interaction) {
    const data = loadData();
    const players = data.players;

    if (players.length === 0) {
      const embed = new EmbedBuilder()
        .setColor(0x5865F2)
        .setTitle('📋 Registered Players')
        .setDescription('No players have registered yet.')
        .setFooter({ text: `Total: 0 players` })
        .setTimestamp();

      return interaction.reply({ embeds: [embed] });
    }

    const chunkSize = 20;
    const chunks = [];
    for (let i = 0; i < players.length; i += chunkSize) {
      chunks.push(players.slice(i, i + chunkSize));
    }

    const embeds = chunks.map((chunk, index) => {
      const list = chunk
        .map((p, i) => {
          const num = index * chunkSize + i + 1;
          return `**${num}.** \`${p.username}\` — ${p.region}`;
        })
        .join('\n');

      return new EmbedBuilder()
        .setColor(0x5865F2)
        .setTitle(index === 0 ? '📋 Registered Players' : null)
        .setDescription(list)
        .setFooter(
          index === chunks.length - 1
            ? { text: `Total: ${players.length} player${players.length === 1 ? '' : 's'} | Registration is ${data.registrationOpen ? 'OPEN 🟢' : 'CLOSED 🔴'}` }
            : null
        )
        .setTimestamp(index === chunks.length - 1 ? new Date() : null);
    });

    return interaction.reply({ embeds });
  },
};

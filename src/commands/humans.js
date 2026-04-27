const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const axios = require('axios');

module.exports = {
    data: new SlashCommandBuilder().setName('humans').setDescription('👨‍🚀 Recensement biométrique des humains en orbite'),
    async execute(interaction) {
        await interaction.deferReply();
        const { data } = await axios.get('http://api.open-notify.org/astros.json');
        
        const stations = {};
        data.people.forEach(p => {
            if (!stations[p.craft]) stations[p.craft] = [];
            stations[p.craft].push(`• **${p.name}**`);
        });

        const embed = new EmbedBuilder()
            .setColor(0xFFD700)
            .setTitle(`🚀 ${data.number} Humains dans l'Espace`)
            .setDescription(`Recensement en temps réel des équipages orbitaux actuels.`)
            .setThumbnail('https://cdn-icons-png.flaticon.com/512/2026/2026526.png')
            .setFooter({ text: 'Réseau de surveillance orbital Open-Notify' })
            .setTimestamp();

        for (const [craft, crew] of Object.entries(stations)) {
            embed.addFields({ name: `🛰️ Station : ${craft} (${crew.length} membres)`, value: crew.join('\n'), inline: true });
        }

        await interaction.editReply({ embeds: [embed] });
    }
};
const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const axios = require('axios');

module.exports = {
    data: new SlashCommandBuilder().setName('iss-location').setDescription('🛰️ Télémétrie GPS et visuelle de la Station Spatiale (ISS)'),
    async execute(interaction) {
        await interaction.deferReply();
        const iss = await axios.get('http://api.open-notify.org/iss-now.json');
        const { latitude, longitude } = iss.data.iss_position;
        
        // Tentative de trouver le pays en dessous
        let location = "Océan / Zone non cartographiée 🌊";
        try {
            const geo = await axios.get(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=fr`);
            if (geo.data.countryName) location = `**${geo.data.countryName}** (${geo.data.principalSubdivision || 'Région inconnue'})`;
        } catch (e) {} // On ignore l'erreur geo, on garde "Océan"

        const mapUrl = `https://static-maps.yandex.ru/1.x/?ll=${longitude},${latitude}&z=4&l=sat&size=600,300&pt=${longitude},${latitude},pm2rdm`;
        const gmapsLink = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;

        const embed = new EmbedBuilder()
            .setColor(0x3498DB)
            .setTitle('🛰️ Ouvrir la position ISS dans Google Maps')
            .setURL(gmapsLink)
            .addFields(
                { name: '📍 Coordonnées GPS', value: `Lat: \`${parseFloat(latitude).toFixed(4)}\`\nLon: \`${parseFloat(longitude).toFixed(4)}\``, inline: true },
                { name: '🌍 Survol actuel', value: location, inline: true },
                { name: '💨 Statistiques', value: `Vitesse: \`~27 500 km/h\`\nAltitude: \`~420 km\``, inline: false }
            )
            .setImage(mapUrl)
            .setFooter({ text: 'Données GPS mises à jour en temps réel' });

        await interaction.editReply({ embeds: [embed] });
    }
};
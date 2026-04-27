const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const axios = require('axios');

module.exports = {
    data: new SlashCommandBuilder().setName('mars-weather').setDescription('🔴 Transmission directe du Rover Perseverance sur Mars'),
    async execute(interaction) {
        await interaction.deferReply();
        try {
            // Requête pour obtenir la dernière photo de Perseverance
            const { data } = await axios.get(`https://api.nasa.gov/mars-photos/api/v1/rovers/perseverance/latest_photos?api_key=${process.env.NASA_API_KEY}`);
            const photo = data.latest_photos[0];

            if (!photo) throw new Error('Aucune photo');

            const embed = new EmbedBuilder()
                .setColor(0xE27B58)
                .setTitle(`🔴 Mars Rover : ${photo.rover.name}`)
                .setDescription(`Dernière transmission reçue depuis le cratère Jezero.`)
                .setImage(photo.img_src)
                .addFields(
                    { name: '📅 Date Terrestre', value: `\`${photo.earth_date}\``, inline: true },
                    { name: '☀️ Sol Martien', value: `\`Jour ${photo.sol}\``, inline: true },
                    { name: '📸 Caméra', value: `\`${photo.camera.full_name}\``, inline: false },
                    { name: '🔋 Statut du Rover', value: `\`${photo.rover.status.toUpperCase()}\``, inline: true }
                )
                .setFooter({ text: 'NASA Mars Exploration Program' });

            await interaction.editReply({ embeds: [embed] });
        } catch (error) {
            await interaction.editReply("📡 Impossible d'établir le contact avec le Rover. Tempête de sable martienne probable.");
        }
    }
};
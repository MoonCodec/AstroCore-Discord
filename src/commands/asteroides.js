const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const axios = require('axios');

module.exports = {
    data: new SlashCommandBuilder().setName('asteroides').setDescription('🚨 Radar tactique : Top 3 des objets géocroiseurs du jour'),
    async execute(interaction) {
        await interaction.deferReply();
        const date = new Date().toISOString().split('T')[0];
        const { data } = await axios.get(`https://api.nasa.gov/neo/rest/v1/feed?start_date=${date}&end_date=${date}&api_key=${process.env.NASA_API_KEY}`);
        
        // Tri des astéroïdes par distance à la Terre
        const neos = data.near_earth_objects[date].sort((a, b) => parseFloat(a.close_approach_data[0].miss_distance.kilometers) - parseFloat(b.close_approach_data[0].miss_distance.kilometers));
        const top3 = neos.slice(0, 3);
        const hasHazard = top3.some(n => n.is_potentially_hazardous_asteroid);

        const embed = new EmbedBuilder()
            .setColor(hasHazard ? 0xFF0000 : 0x2ECC71)
            .setTitle(`☄️ Rapport de Défense Planétaire`)
            .setDescription(`**${data.element_count}** astéroïdes détectés aujourd'hui.\nVoici les 3 objets passant le plus près de la Terre :`)
            .setThumbnail('https://i.imgur.com/vHqLdsh.png')
            .setFooter({ text: 'Données brutes : NASA JPL NeoWs' });

        top3.forEach((neo, i) => {
            const distLD = parseFloat(neo.close_approach_data[0].miss_distance.lunar).toFixed(2);
            const speed = Math.round(neo.close_approach_data[0].relative_velocity.kilometers_per_hour).toLocaleString();
            const size = neo.estimated_diameter.meters.estimated_diameter_max.toFixed(0);
            const hazard = neo.is_potentially_hazardous_asteroid ? '☢️ **DANGEREUX**' : '✅ Sûr';
            
            embed.addFields({
                name: `#${i+1} - ${neo.name}`,
                value: `📏 Taille: \`${size}m\` | 🚀 Vitesse: \`${speed} km/h\`\n🛣️ Distance: \`${distLD} Dist. Lunaires\` | État: ${hazard}`,
                inline: false
            });
        });

        await interaction.editReply({ embeds: [embed] });
    }
};
const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const axios = require('axios');

module.exports = {
    data: new SlashCommandBuilder().setName('stargazing').setDescription('🔭 Analyse des turbulences atmosphériques pour l\'observation'),
    async execute(interaction) {
        await interaction.deferReply();
        // Coordonnées : Paris (Centre Européen par défaut)
        const res = await axios.get(`https://www.7timer.info/bin/astro.php?lon=2.35&lat=48.85&ac=0&unit=metric&output=json`);
        const series = res.data.dataseries;

        const getBadge = (val, type) => {
            if (type === 'cloud') return val <= 3 ? '🟢 Dégagé' : val <= 6 ? '🟡 Voilé' : '🔴 Couvert';
            if (type === 'seeing') return val <= 3 ? '🟢 Excellent' : val <= 5 ? '🟡 Moyen' : '🔴 Médiocre';
        };

        const embed = new EmbedBuilder()
            .setColor(0x0C1445)
            .setTitle('🌌 Modèle Prédictif d\'Observation (Stargazing)')
            .setDescription('Prévisions pour les 9 prochaines heures (Point de repère: Europe Centrale). L\'indice *Seeing* évalue la netteté des étoiles au télescope.')
            .setThumbnail('https://cdn-icons-png.flaticon.com/512/3233/3233483.png');

        // Prendre les 3 prochains créneaux (Maintenant, +3h, +6h)
        for (let i = 0; i < 3; i++) {
            const data = series[i];
            const timeLabel = i === 0 ? "Actuellement" : `Dans ${i * 3} heures`;
            embed.addFields({
                name: `⏱️ ${timeLabel}`,
                value: `☁️ Nuages : **${getBadge(data.cloudcover, 'cloud')}**\n✨ Seeing : **${getBadge(data.seeing, 'seeing')}**\n🌡️ Temp: \`${data.temp2m}°C\` | 💧 Humidité: \`${data.rh2m}\``,
                inline: false
            });
        }

        embed.setFooter({ text: 'Source: Modèle Météorologique 7Timer! ASTRO' });
        await interaction.editReply({ embeds: [embed] });
    }
};
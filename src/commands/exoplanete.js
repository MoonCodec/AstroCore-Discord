const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ComponentType } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder().setName('exoplanete').setDescription('🌌 Accès au catalogue Kepler & TESS (Interactif)'),
    async execute(interaction) {
        await interaction.deferReply();
        const catalog = [
            { n: "Kepler-186f", t: "Planète Tellurique", d: "582 a.l.", h: "Zone Habitable ✅", desc: "La première planète de taille terrestre découverte dans la zone habitable de son étoile.", img: "https://i.imgur.com/B9O0lR7.png", temp: "-85°C (Est.)" },
            { n: "55 Cancri e", t: "Super-Terre (Carbone)", d: "41 a.l.", h: "Enfer de Lave ❌", desc: "Planète extrêmement dense. Les scientifiques pensent qu'elle pourrait être couverte de diamant pur.", img: "https://i.imgur.com/PZ8rRzO.png", temp: "2400°C" },
            { n: "TRAPPIST-1e", t: "Planète Océan (Probable)", d: "39 a.l.", h: "Zone Habitable ✅", desc: "Fait partie d'un système de 7 planètes. L'une des meilleures candidates pour abriter la vie.", img: "https://i.imgur.com/B9O0lR7.png", temp: "Proche de la Terre" }
        ];
        
        let index = 0;

        const generateEmbed = (idx) => {
            const p = catalog[idx];
            return new EmbedBuilder()
                .setColor(0x9B59B6).setTitle(`🌍 Dossier Exoplanète : ${p.n}`)
                .setDescription(`*${p.desc}*`)
                .setThumbnail(p.img)
                .addFields(
                    { name: '🔬 Type', value: `\`${p.t}\``, inline: true },
                    { name: '📍 Distance', value: `\`${p.d}\``, inline: true },
                    { name: '🌡️ Température', value: `\`${p.temp}\``, inline: true },
                    { name: '🧬 Statut Vital', value: p.h, inline: false }
                ).setFooter({ text: `Archive ${idx + 1}/${catalog.length} - NASA Exoplanet Science Institute` });
        };

        const getRow = (idx) => new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('prev').setLabel('Précédente').setStyle(ButtonStyle.Primary).setDisabled(idx === 0),
            new ButtonBuilder().setCustomId('next').setLabel('Suivante').setStyle(ButtonStyle.Primary).setDisabled(idx === catalog.length - 1)
        );

        const msg = await interaction.editReply({ embeds: [generateEmbed(index)], components: [getRow(index)] });
        const collector = msg.createMessageComponentCollector({ componentType: ComponentType.Button, time: 120000 });

        collector.on('collect', async i => {
            i.customId === 'prev' ? index-- : index++;
            await i.update({ embeds: [generateEmbed(index)], components: [getRow(index)] });
        });
    }
};
const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ComponentType } = require('discord.js');
const axios = require('axios');
const { translate } = require('google-translate-api-x');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('image-du-jour')
        .setDescription('📡 Accès Premium aux archives APOD (Image/Vidéo)')
        .addStringOption(opt => opt.setName('date').setDescription('Format YYYY-MM-DD (Remonter le temps)')),
    async execute(interaction) {
        await interaction.deferReply();
        const dateOpt = interaction.options.getString('date');
        const url = `https://api.nasa.gov/planetary/apod?api_key=${process.env.NASA_API_KEY}${dateOpt ? `&date=${dateOpt}` : ''}`;
        
        const { data } = await axios.get(url);
        const isVideo = data.media_type === 'video';

        const createEmbed = (title, desc) => {
            const embed = new EmbedBuilder()
                .setColor(0x00D1FF).setTitle(`🔭 ${title}`)
                .setDescription(`>>> ${desc.substring(0, 3000)}`)
                .addFields(
                    { name: '📅 Date', value: `\`${data.date}\``, inline: true },
                    { name: '📸 Format', value: `\`${data.media_type.toUpperCase()}\``, inline: true },
                    { name: '©️ Crédits', value: `\`${data.copyright || 'Domaine Public NASA'}\``, inline: true }
                ).setFooter({ text: 'AstroCore Premium Network' }).setTimestamp();
            
            if (!isVideo) embed.setImage(data.hdurl || data.url);
            return embed;
        };

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('traduire').setLabel('Traduire en Français').setStyle(ButtonStyle.Success).setEmoji('🇫🇷')
        );
        if (!isVideo) row.addComponents(new ButtonBuilder().setLabel('Lien Original HD').setURL(data.hdurl || data.url).setStyle(ButtonStyle.Link));

        const content = isVideo ? `**Vidéo du jour :** ${data.url}\n` : '';
        const msg = await interaction.editReply({ content, embeds: [createEmbed(data.title, data.explanation)], components: [row] });

        const collector = msg.createMessageComponentCollector({ componentType: ComponentType.Button, time: 300000 });
        collector.on('collect', async i => {
            await i.update({ embeds: [new EmbedBuilder().setColor(0xFFAC33).setDescription('⏳ *Traduction quantique en cours...*')], components: [] });
            const [tTitle, tDesc] = await Promise.all([translate(data.title, { to: 'fr' }), translate(data.explanation, { to: 'fr' })]);
            await i.editReply({ embeds: [createEmbed(tTitle.text, tDesc.text)], components: [] });
        });
    }
};
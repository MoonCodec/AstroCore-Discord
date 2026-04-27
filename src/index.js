require('dotenv').config();
const { Client, GatewayIntentBits, Collection, REST, Routes, ActivityType } = require('discord.js');
const fs = require('node:fs');
const path = require('node:path');
const express = require('express');

// --- SURVIE RENDER (KEEP-ALIVE) ---
const app = express();
app.get('/', (req, res) => res.status(200).send(`AstroCore Online - Uptime: ${Math.round(process.uptime())}s`));
const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`[RENDER] Monitoring actif sur le port ${port}`));

// --- CONFIGURATION DU CLIENT ---
const client = new Client({
    intents: [GatewayIntentBits.Guilds],
    presence: {
        activities: [{ name: 'le Deep Space Network', type: ActivityType.Watching }],
        status: 'online',
    },
});

// --- CHARGEMENT DYNAMIQUE DES COMMANDES ---
client.commands = new Collection();
const commands = [];
// Utilisation de path.join avec __dirname pour une compatibilité totale sur Linux/Render
const commandsPath = path.join(__dirname, 'commands');

if (fs.existsSync(commandsPath)) {
    const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));

    for (const file of commandFiles) {
        const filePath = path.join(commandsPath, file);
        const command = require(filePath);
        if ('data' in command && 'execute' in command) {
            client.commands.set(command.data.name, command);
            commands.push(command.data.toJSON());
        }
    }
}

// --- DÉPLOIEMENT DES SLASH COMMANDS ---
const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);

(async () => {
    try {
        console.log('[SYSTÈME] Synchronisation des protocoles orbitaux...');
        await rest.put(
            Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID),
            { body: commands }
        );
        console.log('[SYSTÈME] ✅ Commandes Premium prêtes.');
    } catch (error) {
        console.error('[ERREUR CRITIQUE] Déploiement avorté:', error);
    }
})();

// --- GESTIONNAIRE D'INTERACTIONS (PREMIUM) ---
client.on('interactionCreate', async interaction => {
    if (!interaction.isChatInputCommand()) return;
    const command = client.commands.get(interaction.commandName);
    if (!command) return;

    try {
        await command.execute(interaction);
    } catch (error) {
        // Ignorer les erreurs si l'interaction a déjà expiré (Latence Render/NASA)
        if (error.code === 10062 || error.code === 40060) return;

        console.error(`[ERREUR - /${interaction.commandName}]`, error);
        
        const errEmbed = { content: '❌ **Signal perdu** : La NASA ne répond pas assez vite. Réessaie.', ephemeral: true };
        
        if (interaction.isRepliable()) {
            if (interaction.deferred || interaction.replied) await interaction.editReply(errEmbed).catch(() => null);
            else await interaction.reply(errEmbed).catch(() => null);
        }
    }
});

// --- ANTI-CRASH GLOBAL (OBLIGATOIRE SUR RENDER) ---
process.on('unhandledRejection', (reason) => console.error('[ANTI-CRASH] Rejet:', reason));
process.on('uncaughtException', (err) => console.error('[ANTI-CRASH] Exception:', err));

client.once('ready', (c) => console.log(`🚀 [CONNECTÉ] ${c.user.tag} est opérationnel.`));
client.login(process.env.DISCORD_TOKEN);
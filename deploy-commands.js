const { REST, Routes, SlashCommandBuilder } = require('discord.js');
const config = require('./config.json');

const commands = [
    new SlashCommandBuilder()
        .setName('ticket')
        .setDescription('Crea il pannello dei ticket')
].map(cmd => cmd.toJSON());

const rest = new REST({ version: '10' }).setToken(config.token);

rest.put(
    Routes.applicationCommands("1462824290390118483"),
    { body: commands }
).then(() => console.log("✅ Comando /ticket registrato"));

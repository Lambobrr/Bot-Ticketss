const { 
    Client, 
    GatewayIntentBits, 
    EmbedBuilder, 
    ActionRowBuilder, 
    ButtonBuilder, 
    ButtonStyle, 
    PermissionsBitField 
} = require('discord.js');

const config = require('./config.json');

const client = new Client({
    intents: [GatewayIntentBits.Guilds]
});

client.once('ready', () => {
    console.log(`✨ Bot online as ${client.user.tag}`);
});

// -------------------------
// /ticket COMMAND (PANEL)
// -------------------------
client.on('interactionCreate', async interaction => {
    if (!interaction.isChatInputCommand()) return;

    if (interaction.commandName === 'ticket') {

        const embed = new EmbedBuilder()
            .setTitle('🎫・Ticket System')
            .setDescription(
                'Welcome to the **Black Shop Support Center**!\n\n' +
                '📩 **Choose your ticket type:**\n' +
                '🛠 ・Technical Support\n' +
                '💰 ・Purchases & Information\n\n' +
                'Click one of the buttons below to open a ticket.'
            )
            .setColor('#5865F2')
            .setThumbnail('https://cdn.discordapp.com/emojis/1088860008250884176.gif')
            .setFooter({ 
                text: 'Black Shop • Ticket System', 
                iconURL: client.user.displayAvatarURL() 
            });

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId('ticket_support')
                .setLabel('🛠 Support')
                .setStyle(ButtonStyle.Primary),
            new ButtonBuilder()
                .setCustomId('ticket_buy')
                .setLabel('💰 Purchase')
                .setStyle(ButtonStyle.Success)
        );

        await interaction.reply({ embeds: [embed], components: [row] });
    }
});

// -------------------------
// BUTTON HANDLING
// -------------------------
client.on('interactionCreate', async interaction => {
    if (!interaction.isButton()) return;

    // SUPPORT TICKET
    if (interaction.customId === 'ticket_support') {
        return createTicket(interaction, config.supportCategoryId, '🛠 Support');
    }

    // PURCHASE TICKET
    if (interaction.customId === 'ticket_buy') {
        return createTicket(interaction, config.buyCategoryId, '💰 Purchase');
    }

    // CLOSE TICKET
    if (interaction.customId === 'close_ticket') {
        const member = await interaction.guild.members.fetch(interaction.user.id);

        if (!member.roles.cache.has(config.staffRoleId)) {
            return interaction.reply({
                content: '⛔ Only staff members can close tickets.',
                ephemeral: true
            });
        }

        await interaction.channel.send('🔒 **Ticket closed by staff.** This channel will be deleted in **5 seconds**...');

        setTimeout(() => {
            interaction.channel.delete().catch(console.error);
        }, 5000);
    }
});

// -------------------------
// TICKET CREATION FUNCTION
// -------------------------
async function createTicket(interaction, categoryId, type) {

    const channel = await interaction.guild.channels.create({
        name: `ticket-${interaction.user.username}`,
        type: 0,
        parent: categoryId,
        permissionOverwrites: [
            {
                id: interaction.guild.id,
                deny: [PermissionsBitField.Flags.ViewChannel]
            },
            {
                id: interaction.user.id,
                allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages]
            },
            {
                id: config.staffRoleId,
                allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages, PermissionsBitField.Flags.ManageChannels]
            }
        ]
    });

    const ticketEmbed = new EmbedBuilder()
        .setTitle(`${type} • Ticket Opened`)
        .setDescription(
            `👋 Hello ${interaction.user}, thanks for opening a ticket!\n\n` +
            `📌 **Ticket Type:** ${type}\n` +
            '📝 Please describe your issue or request below.\n\n' +
            'A staff member will assist you shortly.'
        )
        .setColor('#2ECC71')
        .setThumbnail('https://cdn.discordapp.com/emojis/1088859999054971001.gif')
        .setFooter({ text: 'Black Shop • Support', iconURL: interaction.user.displayAvatarURL() });

    const closeButton = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
            .setCustomId('close_ticket')
            .setLabel('❌ Close Ticket')
            .setStyle(ButtonStyle.Danger)
    );

    await channel.send({
        embeds: [ticketEmbed],
        components: [closeButton]
    });

    return interaction.reply({ content: '🎉 Your ticket has been created!', ephemeral: true });
}

client.login(config.token);

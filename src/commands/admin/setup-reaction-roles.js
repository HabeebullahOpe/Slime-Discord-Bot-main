const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('setup-reaction-roles')
    .setDescription('Setup reaction roles for verification (admin only)')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
  
  async execute(interaction) {
    try {
      // Configuration from AGENT_CONTEXT.md
      const VERIFICATION_CHANNEL_ID = '1399504233409155102';
      const VERIFIED_ROLE_ID = '1399496907495313660';
      const SPLAT_EMOJI = ':Splat:'; // Custom Discord emoji
      
      // Get the verification channel
      const verificationChannel = interaction.guild.channels.cache.get(VERIFICATION_CHANNEL_ID);
      
      if (!verificationChannel) {
        return await interaction.reply({
          content: `❌ **Error**: Verification channel not found (ID: ${VERIFICATION_CHANNEL_ID})`,
          ephemeral: true
        });
      }
      
      // Check if the verified role exists
      const verifiedRole = interaction.guild.roles.cache.get(VERIFIED_ROLE_ID);
      
      if (!verifiedRole) {
        return await interaction.reply({
          content: `❌ **Error**: Verified role not found (ID: ${VERIFIED_ROLE_ID})`,
          ephemeral: true
        });
      }
      
      // Create the embedded welcome message
      const welcomeEmbed = new EmbedBuilder()
        .setTitle('🎉 Welcome to the SLIME Discord Server!')
        .setDescription('Welcome to the SLIME Discord server. React with :Splat: to get verified and access the server!')
        .setColor(0x00FF00) // Green color
        .setThumbnail('https://cdn.discordapp.com/emojis/1234567890123456789.png') // Placeholder for Splat emoji
        .setFooter({ text: 'React below to get started!' })
        .setTimestamp();
      
      // Send the embedded message to the verification channel
      const sentMessage = await verificationChannel.send({ embeds: [welcomeEmbed] });
      
      // Try to add the Splat reaction
      try {
        await sentMessage.react(SPLAT_EMOJI);
      } catch (error) {
        console.error('❌ Error adding Splat reaction:', error);
        // If custom emoji fails, we'll still proceed but log the error
      }
      
      // Pin the message
      try {
        await sentMessage.pin();
      } catch (error) {
        console.error('❌ Error pinning message:', error);
      }
      
      // Reply to the admin with success message
      await interaction.reply({
        content: `✅ **Reaction Roles Setup Complete!**\n\n` +
                 `📍 **Channel**: ${verificationChannel}\n` +
                 `🎭 **Role**: ${verifiedRole}\n` +
                 `📝 **Message ID**: ${sentMessage.id}\n\n` +
                 `Users can now react with ${SPLAT_EMOJI} to get the verified role!`,
        ephemeral: true
      });
      
      console.log(`✅ Reaction roles setup completed by ${interaction.user.tag}`);
      
    } catch (error) {
      console.error('❌ Error setting up reaction roles:', error);
      
      await interaction.reply({
        content: '❌ **Error**: Failed to setup reaction roles. Please check the bot permissions and try again.',
        ephemeral: true
      });
    }
  }
};

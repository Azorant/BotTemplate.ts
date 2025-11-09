import { ApplicationIntegrationType, ChatInputCommandInteraction, MessageFlags, SlashCommandBuilder } from 'discord.js';
import type { Template } from '../index.js';
import { BaseCommand, type CommandPermissions } from './_command.js';

export default class DeveloperCommand extends BaseCommand {
  owner = true;
  permissions: CommandPermissions = [];
  data = new SlashCommandBuilder()
    .setName('developer')
    .setDescription('Developer commands')
    .setIntegrationTypes(ApplicationIntegrationType.UserInstall)
    .addSubcommand((sub) => sub.setName('reload').setDescription('Reload everything'))
    .toJSON();
  async execute(client: Template, interaction: ChatInputCommandInteraction) {
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });
    switch (interaction.options.getSubcommand()) {
      case 'reload': {
        await client.loadCommands();
        await client.loadEvents();
        await interaction.followUp('✅ Everything reloaded');
        break;
      }
    }
  }
}

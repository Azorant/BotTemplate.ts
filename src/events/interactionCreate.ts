import {
  Colors,
  EmbedBuilder,
  MessageFlags,
  Team,
  User,
  type ClientEvents,
  type CommandInteractionOption,
  type Interaction,
} from 'discord.js';
import { BaseEvent } from './_event.js';
import type { Template } from '../index.js';

export default class InteractionCreateEvent extends BaseEvent {
  once = false;
  event: keyof ClientEvents = 'interactionCreate';
  async execute(client: Template, interaction: Interaction) {
    if (!interaction.isChatInputCommand()) return;
    const command = client.commands.get(interaction.commandName);
    if (!command) return;

    const log = `${interaction.inGuild() ? `${interaction.guild?.name} (${interaction.guildId})` : 'DM'} | ${interaction.user.username} (${interaction.user.id}) | /${interaction.commandName} ${this.parseArg(interaction.options.data)}`;

    if (command.owner) {
      let owner = client.bot.application?.owner ?? (await client.bot.application?.fetch())?.owner;
      if (!owner) {
        client.logger.error('Unable to check application owner |', log);
        return;
      }
      let isOwner = false;
      if (owner instanceof User && owner.id === interaction.user.id) isOwner = true;
      if (owner instanceof Team && owner.members.find((m) => m.id === interaction.user.id)) isOwner = true;
      if (!isOwner) {
        client.logger.warning('Non-owner trying to run command |', log);
        return;
      }
    }

    if (interaction.inGuild() && command.permissions.length) {
      const missing = interaction.memberPermissions.missing(command.permissions, true);
      if (missing.length) {
        await interaction.reply({
          embeds: [
            new EmbedBuilder()
              .setTitle('Missing Permissions')
              .setDescription(`You need the following permissions to run this command: ${ missing.join(', ')}`)
              .setColor(Colors.Yellow),
          ],
          flags: MessageFlags.Ephemeral,
        });
        client.logger.warning('Missing Permissions |', log);
        return;
      }
    }

    try {
      await command.execute(client, interaction);
      client.logger.success(log);
    } catch (error) {
      client.logger.error(log, error);
    }
  }

  private parseArg(options: readonly CommandInteractionOption[]) {
    const args: string[] = [];
    for (const option of options) {
      if (option.options?.length) {
        args.push(`${option.name} ${this.parseArg(option.options)}`);
      } else {
        args.push(`${option.name}:${option.value}`);
      }
    }
    return args;
  }
}

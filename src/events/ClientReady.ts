import {
  Routes,
  type ClientEvents,
  type RESTPutAPIApplicationCommandsResult,
  type RESTPutAPIApplicationGuildCommandsResult,
} from 'discord.js';
import { BaseEvent } from './_event.js';
import type { Template } from '../index.js';

export default class ClientReadyEvent extends BaseEvent {
  once = true;
  event: keyof ClientEvents = 'clientReady';
  async execute(client: Template) {
    client.logger.info(`${client.bot.user?.displayName} ready on ${client.bot.guilds.cache.size} guilds`);

    if (process.env.DEV_GUILD) {
      const guild = client.bot.guilds.cache.get(process.env.DEV_GUILD);
      if (!guild) return client.logger.warning('Unable to get dev guild to deploy commands');
      client.logger.info(`Deploying commands to ${guild.name}`);
      const commands = client.commands.map((command) => command.data);
      const data = (await client.bot.rest.put(Routes.applicationGuildCommands(client.bot.user!.id, guild.id), {
        body: commands,
      })) as RESTPutAPIApplicationGuildCommandsResult;
      client.logger.success(`Deployed ${data.length} commands`);
    } else if (process.env.DEPLOY_COMMANDS) {
      client.logger.info(`Deploying commands globally`);
      const commands = client.commands.map((command) => command.data);
      const data = (await client.bot.rest.put(Routes.applicationCommands(client.bot.user!.id), {
        body: commands,
      })) as RESTPutAPIApplicationCommandsResult;
      client.logger.success(`Deployed ${data.length} commands`);
    }
  }
}

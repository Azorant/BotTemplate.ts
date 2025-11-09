import type { ChatInputCommandInteraction, PermissionFlags, RESTPostAPIChatInputApplicationCommandsJSONBody } from 'discord.js';
import type { Template } from '../index.js';

export type CommandPermissions = Array<keyof PermissionFlags>;

export abstract class BaseCommand {
  abstract data: RESTPostAPIChatInputApplicationCommandsJSONBody;
  abstract owner: boolean;
  abstract permissions: CommandPermissions;
  abstract execute(client: Template, interaction: ChatInputCommandInteraction): unknown;
}

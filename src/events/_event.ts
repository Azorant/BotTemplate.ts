import type { ClientEvents } from 'discord.js';
import type { Template } from '../index.js';

export abstract class BaseEvent {
  abstract event: keyof ClientEvents;
  abstract once: boolean;
  abstract execute(client: Template, ...args: unknown[]): unknown;
}

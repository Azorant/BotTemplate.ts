import { Logger } from 'acordia';
import { Client, Collection } from 'discord.js';
import url from 'url';
import path from 'path';
import type { BaseCommand } from './commands/_command.js';
import type { BaseEvent } from './events/_event.js';
import fs from 'fs';
import 'dotenv/config';

export class Template {
  bot = new Client({
    intents: ['GuildVoiceStates', 'GuildMembers', 'Guilds'],
  });
  logger = Logger.createInstance('bot').setWrite(false);
  commands = new Collection<string, BaseCommand>();
  events = new Collection<string, BaseEvent>();

  async start() {
    await this.loadCommands();
    await this.loadEvents();
    await this.bot.login(process.env.TOKEN);
  }

  async loadCommands() {
    this.commands.clear();
    const commandsPath = path.join(import.meta.dirname, 'commands');
    if (!fs.existsSync(url.pathToFileURL(commandsPath))) return this.logger.warning(`Unable to load commands`);
    const files = fs.readdirSync(url.pathToFileURL(commandsPath));
    for (const file of files) {
      const module = await this.loadModule<BaseCommand>(path.join(commandsPath, file));
      if (module) this.commands.set(module.data.name, module);
    }
    this.logger.info(`Loaded ${this.commands.size} commands`);
  }

  async loadEvents() {
    this.bot.removeAllListeners();

    this.events.clear();
    const eventsPath = path.join(import.meta.dirname, 'events');
    if (!fs.existsSync(url.pathToFileURL(eventsPath))) return this.logger.warning(`Unable to load events`);
    const files = fs.readdirSync(url.pathToFileURL(eventsPath));
    for (const file of files) {
      const fileURL = !global.require ? path.join(eventsPath, file) : url.pathToFileURL(path.join(eventsPath, file));

      const fileStats = fs.statSync(fileURL);

      if (fileStats.isDirectory()) {
        const items = fs.readdirSync(fileURL);
        for (const item of items) {
          const itemURL = !global.require
            ? path.join(eventsPath, file, item)
            : url.pathToFileURL(path.join(eventsPath, file, item));

          const itemStats = fs.statSync(itemURL);
          if ((itemStats.isFile() && item.endsWith('js')) || item.endsWith('ts')) {
            const module = await this.loadModule<BaseEvent>(path.join(eventsPath, file, item));
            if (module) {
              this.events.set(item, module);
              this.bot[module.once ? 'once' : 'on'](module.event, (...args) => module.execute(this, ...args));
            }
          }
        }
      } else {
        const module = await this.loadModule<BaseEvent>(path.join(eventsPath, file));
        if (module) {
          this.events.set(file, module);
          this.bot[module.once ? 'once' : 'on'](module.event, (...args) => module.execute(this, ...args));
        }
      }
    }
    this.logger.info(`Loaded ${this.events.size} events`);
  }

  async loadModule<T>(file: string) {
    if (path.basename(file).startsWith('_')) return null;
    let hasRequire = false;
    try {
      if (require) {
        hasRequire = true;
        delete require.cache[require.resolve(file)];
      }
    } catch (e) {}

    try {
      const Module = await import(hasRequire ? file : url.pathToFileURL(file).href + `?t=${Date.now()}`);
      const module: T = new Module.default();
      return module;
    } catch (error) {
      this.logger.error(`Error loading module ${file}:`, error);
      return null;
    }
  }
}

const bot = new Template();
await bot.start();

import { Colors, CommandInteraction, EmbedBuilder, SlashCommandBuilder, version } from 'discord.js';
import { BaseCommand, type CommandPermissions } from './_command.js';
import pkg from '../../package.json' with { type: 'json' };
import type { Template } from '../index.js';
import { FormatNumber } from '../Utils.js';

export default class AboutCommand extends BaseCommand {
  owner = false;
  permissions: CommandPermissions = [];
  data = new SlashCommandBuilder().setName('about').setDescription('Bot information').toJSON();

  async execute(client: Template, interaction: CommandInteraction) {
    await interaction.deferReply();
    const azorant = await interaction.client.users.fetch('160168328520794112');
    await interaction.followUp({
      embeds: [
        new EmbedBuilder()
          .setAuthor({
            name: interaction.client.user.displayName,
            iconURL: interaction.client.user.displayAvatarURL(),
          })
          .setColor(Colors.Blurple)
          .addFields(
            { name: 'Guilds', inline: true, value: FormatNumber(client.bot.guilds.cache.size) },
            { name: 'Version', inline: true, value: pkg.version },
            { name: 'Library', inline: true, value: `Discord.js ${version}` },
            { name: 'Developer', inline: true, value: azorant.username },
            {
              name: 'Links',
              inline: true,
              value: `[GitHub](https://github.com/Azorant)\n[Support](https://discord.gg/${process.env.DISCORD_INVITE})`,
            },
          ),
      ],
    });
  }
}

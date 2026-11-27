
import {
  Client,
  Events,
  GatewayIntentBits,
  SlashCommandBuilder
} from "discord.js";

const TOKEN = process.env.MICUP_TOKEN;

if (!TOKEN) {
  throw new Error("MICUP_TOKEN bulunamadı!");
}

// Micup API adresini otomatik öğren
const discovery = await (
  await fetch("https://micup.gg/.well-known/fluxer")
).json();

const api = discovery.endpoints.api_public.replace(/\/$/, "");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ],
  rest: {
    api,
    version: "1"
  },
  ws: {
    version: 1
  }
});

// Slash komutları
const commands = [
  new SlashCommandBuilder()
    .setName("ping")
    .setDescription("Botun bağlantısını kontrol eder"),

  new SlashCommandBuilder()
    .setName("bakiye")
    .setDescription("Ekonomi bakiyeni gösterir")
];

client.once(Events.ClientReady, async () => {
  console.log(`Levi Economy aktif: ${client.user.username}`);

  await client.application.commands.set(
    commands.map(command => command.toJSON())
  );

  console.log("Slash komutları yüklendi!");
});

// Prefix komutları
client.on(Events.MessageCreate, async message => {
  if (message.author.bot) return;

  const prefix = "!";

  if (message.content === "!ping") {
    await message.reply("🏓 Pong! Levi Economy aktif!");
  }

  if (message.content === "!bakiye") {
    await message.reply("💰 Ekonomi sistemimiz hazırlanıyor!");
  }
});

// Slash komutları
client.on(Events.InteractionCreate, async interaction => {
  if (!interaction.isChatInputCommand()) return;

  if (interaction.commandName === "ping") {
    await interaction.reply("🏓 Pong! Levi Economy aktif!");
  }

  if (interaction.commandName === "bakiye") {
    await interaction.reply("💰 Ekonomi sistemimiz hazırlanıyor!");
  }
});

client.login(TOKEN);

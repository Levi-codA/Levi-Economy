
import {
  Client,
  Events,
  GatewayIntentBits
} from "discord.js";

const TOKEN = process.env.MICUP_TOKEN;

if (!TOKEN) {
  throw new Error("MICUP_TOKEN ayarlanmamış!");
}

// Micup API adresini keşfet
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

client.once(Events.ClientReady, (readyClient) => {
  console.log(
    `Levi Economy bağlandı: ${readyClient.user.username}`
  );
});

client.on(Events.MessageCreate, async (message) => {
  if (message.author.bot) return;

  const command = message.content.trim().toLowerCase();

  if (command === "!ping") {
    await message.reply("🏓 Pong! Levi Economy aktif!");
  }

  if (command === "!bakiye") {
    await message.reply(
      "💰 Ekonomi sistemimiz hazırlanıyor!"
    );
  }

  if (command === "!yardım") {
    await message.reply(
      "**Levi Economy Komutları**\n" +
      "`!ping` - Bot bağlantısını test eder\n" +
      "`!bakiye` - Bakiyeni gösterir\n" +
      "`!yardım` - Komutları gösterir"
    );
  }
});

client.on("error", (error) => {
  console.error("Bot hatası:", error.message);
});

client.login(TOKEN);

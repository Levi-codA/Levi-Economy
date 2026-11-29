
import { Client, Events } from "@fluxerjs/core";
import { randomInt } from "node:crypto";

const TOKEN = process.env.MICUP_TOKEN;

if (!TOKEN) {
  throw new Error("MICUP_TOKEN gizli değişkeni eklenmemiş!");
}

const client = new Client();

// İlk test sürümü: ekonomi verileri bellekte tutuluyor.
// Bot yeniden başlatılırsa bu test bakiyeleri sıfırlanır.
const balances = new Map();
const dailyCooldowns = new Map();
const workCooldowns = new Map();

function getBalance(userId) {
  return balances.get(userId) ?? 0;
}

function addMoney(userId, amount) {
  balances.set(userId, getBalance(userId) + amount);
}

function formatMoney(amount) {
  return amount.toLocaleString("tr-TR") + " 🪙";
}

client.on(Events.Ready, () => {
  console.log("Levi Economy Micup'a bağlandı!");
});

client.on(Events.MessageCreate, async (message) => {
  if (message.author.bot) return;

  const content = message.content.trim();
  const userId = message.author.id;

  try {
    // PING
    if (content === "!ping") {
      await message.reply("🏓 Pong! Levi Economy aktif!");
      return;
    }

    // BAKİYE
    if (content === "!bakiye") {
      await message.reply(
        `💰 Bakiyen: ${formatMoney(getBalance(userId))}`
      );
      return;
    }

    // GÜNLÜK ÖDÜL
    if (content === "!günlük") {
      const now = Date.now();
      const lastClaim = dailyCooldowns.get(userId) ?? 0;
      const cooldown = 24 * 60 * 60 * 1000;

      if (now - lastClaim < cooldown) {
        const remaining = cooldown - (now - lastClaim);
        const hours = Math.ceil(remaining / 3600000);

        await message.reply(
          `⏳ Günlük ödülünü zaten aldın! ${hours} saat sonra tekrar gel.`
        );
        return;
      }

      const reward = 500;

      addMoney(userId, reward);
      dailyCooldowns.set(userId, now);

      await message.reply(
        `🎁 Günlük ödülün: ${formatMoney(reward)}\n` +
        `Yeni bakiyen: ${formatMoney(getBalance(userId))}`
      );
      return;
    }

    // ÇALIŞ
    if (content === "!çalış") {
      const now = Date.now();
      const lastWork = workCooldowns.get(userId) ?? 0;
      const cooldown = 30 * 1000;

      if (now - lastWork < cooldown) {
        const remaining = Math.ceil(
          (cooldown - (now - lastWork)) / 1000
        );

        await message.reply(
          `⏳ Biraz dinlen! ${remaining} saniye sonra tekrar çalışabilirsin.`
        );
        return;
      }

      const reward = randomInt(50, 201);

      addMoney(userId, reward);
      workCooldowns.set(userId, now);

      await message.reply(
        `🛠️ Çalıştın ve ${formatMoney(reward)} kazandın!\n` +
        `Bakiyen: ${formatMoney(getBalance(userId))}`
      );
      return;
    }

    // YARDIM
    if (content === "!yardım") {
      await message.reply(
        "**Levi Economy Komutları**\n" +
        "`!ping` - Bot bağlantısı\n" +
        "`!bakiye` - Bakiyeni gösterir\n" +
        "`!günlük` - Günlük ödül al\n" +
        "`!çalış` - Çalışarak para kazan\n" +
        "`!yardım` - Komutları göster"
      );
    }
  } catch (error) {
    console.error("Komut hatası:", error);
  }
});

client.on("error", (error) => {
  console.error("Bot bağlantı hatası:", error);
});

await client.login(TOKEN);
        

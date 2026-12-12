import axios from "axios";
import config from "../../config.js";
import te from "../../src/lib/mzkyzak-error.js";

const pluginConfig = {
  name: "jadwalbola",
  alias: ["bola", "football", "soccer", "jadwalsepakbola"],
  category: "info",
  description: "Lihat jadwal & hasil pertandingan sepak bola terbaru",
  usage: ".jadwalbola [liga / klub]",
  example: ".jadwalbola inggris",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 5,
  energi: 0,
  isEnabled: true,
};

const LEAGUES = [
  { name: "Liga Inggris (Premier League)", code: "eng.1", emoji: "🏴󠁧󠁢󠁥󠁮󠁧󠁿", alias: ["inggris", "premier", "epl"] },
  { name: "La Liga Spanyol", code: "esp.1", emoji: "🇪🇸", alias: ["spanyol", "laliga", "la liga"] },
  { name: "Serie A Italia", code: "ita.1", emoji: "🇮🇹", alias: ["italia", "serie a", "seriea"] },
  { name: "Bundesliga Jerman", code: "ger.1", emoji: "🇩🇪", alias: ["jerman", "bundesliga"] },
  { name: "Ligue 1 Prancis", code: "fra.1", emoji: "🇫🇷", alias: ["prancis", "ligue 1", "ligue1"] },
  { name: "UEFA Champions League", code: "uefa.champions", emoji: "🏆", alias: ["champions", "ucl", "uefa"] },
  { name: "BRI Liga 1 Indonesia", code: "idn.1", emoji: "🇮🇩", alias: ["indonesia", "liga 1", "bri"] }
];

async function handler(m, { sock }) {
  const filter = m.args.join(" ").toLowerCase().trim();

  m.react("🕕");

  try {
    let targetLeagues = LEAGUES;
    if (filter) {
      const matched = LEAGUES.filter(l =>
        l.name.toLowerCase().includes(filter) ||
        l.alias.some(a => filter.includes(a) || a.includes(filter))
      );
      if (matched.length > 0) {
        targetLeagues = matched;
      }
    }

    const allMatches = [];

    await Promise.all(
      targetLeagues.map(async (l) => {
        try {
          const res = await axios.get(
            `https://site.api.espn.com/apis/site/v2/sports/soccer/${l.code}/scoreboard`,
            { timeout: 8000 }
          );
          const events = res.data?.events || [];
          for (const ev of events) {
            const comp = ev.competitions?.[0];
            if (!comp) continue;
            const home = comp.competitors?.find((c) => c.homeAway === "home");
            const away = comp.competitors?.find((c) => c.homeAway === "away");
            const homeName = home?.team?.displayName || "Home";
            const awayName = away?.team?.displayName || "Away";
            const homeScore = home?.score ?? "";
            const awayScore = away?.score ?? "";
            const statusState = ev.status?.type?.state; // pre, in, post
            const statusDetail = ev.status?.type?.detail || ev.status?.type?.description || "";
            const dateObj = new Date(ev.date);
            const dateStr = dateObj.toLocaleDateString("id-ID", {
              timeZone: "Asia/Jakarta",
              weekday: "long",
              day: "numeric",
              month: "short",
              year: "numeric",
            });
            const timeStr = dateObj.toLocaleTimeString("id-ID", {
              timeZone: "Asia/Jakarta",
              hour: "2-digit",
              minute: "2-digit",
            }).replace(/\./g, ":");

            allMatches.push({
              league: l.name,
              emoji: l.emoji,
              home: homeName,
              away: awayName,
              homeScore,
              awayScore,
              statusState,
              statusDetail,
              dateStr,
              timeStr,
              timestamp: dateObj.getTime(),
            });
          }
        } catch (e) {}
      })
    );

    let filteredMatches = allMatches;
    if (filter && targetLeagues.length === LEAGUES.length) {
      filteredMatches = allMatches.filter(
        (m) =>
          m.home.toLowerCase().includes(filter) ||
          m.away.toLowerCase().includes(filter) ||
          m.league.toLowerCase().includes(filter) ||
          m.dateStr.toLowerCase().includes(filter)
      );
    }

    if (filteredMatches.length === 0) {
      m.react("❌");
      return m.reply(`❌ Tidak ditemukan jadwal pertandingan untuk: \`${filter}\``);
    }

    // Group matches by league
    const grouped = {};
    for (const match of filteredMatches) {
      if (!grouped[match.league]) grouped[match.league] = [];
      grouped[match.league].push(match);
    }

    let text = `⚽ *❬ JADWAL & HASIL SEPAK BOLA ❭*\n\n`;
    if (filter) text += `🔍 *Filter:* \`${filter}\`\n\n`;

    for (const [leagueName, games] of Object.entries(grouped)) {
      const emoji = games[0]?.emoji || "⚽";
      text += `╭─〔 ${emoji} *${leagueName.toUpperCase()}* 〕\n`;

      for (const game of games) {
        let statusBadge = "⏰ Scheduled";
        if (game.statusState === "post") {
          statusBadge = `✅ FT (${game.homeScore} - ${game.awayScore})`;
        } else if (game.statusState === "in") {
          statusBadge = `🔴 LIVE (${game.homeScore} - ${game.awayScore})`;
        }

        text += `│ 📅 *${game.dateStr}* (${game.timeStr} WIB)\n`;
        text += `│ 🏠 ${game.home} vs 🆚 ${game.away}\n`;
        text += `│ 📊 Status: *${statusBadge}*\n`;
        text += `├─────────────────\n`;
      }
      text += `╰─⬣\n\n`;
    }

    text += `Total: *${filteredMatches.length}* pertandingan`;

    m.react("✅");
    await m.reply(text);
  } catch (err) {
    console.error("[JadwalBola] Error:", err.message);
    m.react("☢");
    return m.reply(te(m.prefix, m.command, m.pushName));
  }
}

export { pluginConfig as config, handler };

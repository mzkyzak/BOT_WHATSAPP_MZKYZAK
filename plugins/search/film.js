import { searchIdlix, getIdlixDetail } from "../../src/scraper/idlix.js";
import yts from "yt-search";
import config from "../../config.js";
import te from "../../src/lib/mzkyzak-error.js";
import { saluranCtx } from "../../src/lib/mzkyzak-context.js";
import { getAssetBuffer } from "../../src/lib/mzkyzak-asset-manager.js";
import axios from "axios";

const TMDB_API_KEY = "4e44d9029b1270a757cddc766a1bcb63";
const IDLIX_BASE_URL = "https://z2.idlixku.com";
const IDLIX_MIRROR_URL = "https://tv.idlixofficial.net";

// Trending IDLIX Search Terms (24 Jam Terakhir)
const IDLIX_TRENDING_24H = [
  "Spiderman",
  "Ghost in the Cell",
  "Insidious",
  "Harry Potter",
  "Avengers",
  "Queen of Tears",
  "Squid Game",
  "Pengabdi Setan",
  "Moana 2",
  "Deadpool & Wolverine",
];

const GENRES_LIST = [
  { name: "Horror / Horor", cmd: "horror" },
  { name: "Drama Korea (Drakor)", cmd: "drakor" },
  { name: "Animasi & Kartun", cmd: "kartun" },
  { name: "Petualangan (Adventure)", cmd: "petualangan" },
  { name: "Action / Aksi", cmd: "action" },
  { name: "Anime Jepang", cmd: "anime" },
  { name: "Netflix Originals", cmd: "netflix" },
  { name: "Romantis (Romance)", cmd: "romance" },
  { name: "Komedi (Comedy)", cmd: "comedy" },
  { name: "Thriller & Misteri", cmd: "thriller" },
];

const pluginConfig = {
  name: "film",
  alias: ["movie", "nonton", "lk21", "idlix", "drakor", "bioskop", "cinema", "carifilm"],
  category: "search",
  description: "Pencarian IDLIX resmi, trending 24 jam, filter genre & streaming durasi penuh.",
  usage: ".film <judul / genre / kategori>",
  example: ".film horror",
  cooldown: 3,
  energi: 1,
  isEnabled: true,
};

async function findFullMedia(title, tmdbVideos = []) {
  let fullMovie = null;
  let fullAudio = null;
  let trailer = null;

  try {
    const searchMovie = await yts(`${title} full movie sub indo`);
    if (searchMovie?.videos?.length > 0) {
      const longVid =
        searchMovie.videos.find((v) => v.seconds > 1800) ||
        searchMovie.videos[0];
      fullMovie = {
        url: longVid.url,
        title: longVid.title,
        duration: longVid.timestamp,
      };
    }

    const searchAudio = await yts(`${title} official soundtrack full ost album`);
    if (searchAudio?.videos?.length > 0) {
      const topOst = searchAudio.videos[0];
      fullAudio = {
        url: topOst.url,
        title: topOst.title,
        duration: topOst.timestamp,
      };
    }

    if (Array.isArray(tmdbVideos) && tmdbVideos.length > 0) {
      const sorted = [...tmdbVideos].sort((a, b) => {
        if (a.type === "Trailer") return -1;
        if (b.type === "Trailer") return 1;
        return 0;
      });
      for (const v of sorted) {
        if (v.site === "YouTube" && v.key) {
          trailer = `https://www.youtube.com/watch?v=${v.key}`;
          break;
        }
      }
    }

    if (!trailer) {
      const searchTrailer = await yts(`${title} official trailer hd`);
      if (searchTrailer?.videos?.length > 0) {
        trailer = searchTrailer.videos[0].url;
      }
    }
  } catch {}

  return { fullMovie, fullAudio, trailer };
}

async function getFilmPosterBuffer(item, detail = {}, fallbackUrl = null) {
  const posterPath = detail.poster_path || item.poster_path;
  const backdropPath = detail.backdrop_path || item.backdrop_path;
  const title = detail.title || detail.name || item.title || item.name;

  const candidateUrls = [];

  if (posterPath) {
    candidateUrls.push(`https://image.tmdb.org/t/p/w780${posterPath}`);
    candidateUrls.push(`https://image.tmdb.org/t/p/w500${posterPath}`);
  }
  if (backdropPath) {
    candidateUrls.push(`https://image.tmdb.org/t/p/w780${backdropPath}`);
    candidateUrls.push(`https://image.tmdb.org/t/p/w500${backdropPath}`);
  }

  for (const url of candidateUrls) {
    try {
      const res = await axios.get(url, { responseType: "arraybuffer", timeout: 8000 });
      if (res.data && res.data.length > 1000) {
        return Buffer.from(res.data);
      }
    } catch {}
  }

  if (fallbackUrl) {
    const videoId = fallbackUrl.match(/(?:v=|\/)([\w-]{11})/)?.[1];
    if (videoId) {
      const ytThumbUrls = [
        `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`,
        `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
      ];
      for (const ytUrl of ytThumbUrls) {
        try {
          const res = await axios.get(ytUrl, { responseType: "arraybuffer", timeout: 8000 });
          if (res.data && res.data.length > 2000) {
            return Buffer.from(res.data);
          }
        } catch {}
      }
    }
  }

  if (title) {
    try {
      const ytsRes = await yts(`${title} movie poster`);
      if (ytsRes?.videos?.length > 0 && ytsRes.videos[0].thumbnail) {
        const res = await axios.get(ytsRes.videos[0].thumbnail, { responseType: "arraybuffer", timeout: 8000 });
        if (res.data && res.data.length > 1000) {
          return Buffer.from(res.data);
        }
      }
    } catch {}
  }

  return getAssetBuffer("mzkyzak");
}

function resolveItemType(item, isCategory, categoryLabel) {
  if (isCategory) return categoryLabel;
  if (item.media_type === "tv") {
    if (item.origin_country?.includes("KR") || item.original_language === "ko") return "Drama Korea";
    if (item.origin_country?.includes("JP") || item.original_language === "ja") return "Anime";
    return "Serial TV";
  }
  return "Film Bioskop";
}

async function handler(m, { sock }) {
  const args = m.args || [];
  const query = args.join(" ").trim();

  // Show IDLIX Interactive Search UI when no arguments are given
  if (!query) {
    let menuText = `╭─〔 🍿 *ɪᴅʟɪx sᴇᴀʀᴄʜ ʜᴜʙ* 〕───⬣\n`;
    menuText += `│ 🌐 *Platform:* IDLIX Streaming Portal\n`;
    menuText += `│ 🔍 *Status:* Real-Time Live Search\n`;
    menuText += `╰──────────────────────────────⬣\n\n`;

    menuText += `🔥 *ᴘᴇɴᴄᴀʀɪᴀɴ ᴛᴇʀᴀᴛᴀs · 24 ᴊᴀᴍ ᴛᴇʀᴀᴋʜɪʀ:*\n`;
    IDLIX_TRENDING_24H.forEach((term, idx) => {
      menuText += `> *${idx + 1}.* \`${m.prefix}film ${term}\`\n`;
    });

    menuText += `\n📂 *ᴋᴀᴛᴇɢᴏʀɪ & ɢᴇɴʀᴇ ᴘᴏᴘᴜʟᴇʀ:*\n`;
    GENRES_LIST.forEach((g) => {
      menuText += `> • \`${m.prefix}film ${g.cmd}\` — ${g.name}\n`;
    });

    menuText += `\n_💡 Ketik \`${m.prefix}film <judul>\` untuk mencari film langsung, atau klik menu pilihan di bawah!_`;

    const sections = [
      {
        title: "🔥 Pencarian Teratas (24 Jam)",
        rows: IDLIX_TRENDING_24H.map((term, i) => ({
          header: `Trending #${i + 1}`,
          title: term,
          description: `Cari & tonton "${term}" di IDLIX`,
          id: `${m.prefix}film ${term}`,
        })),
      },
      {
        title: "📂 Kategori & Genre IDLIX",
        rows: GENRES_LIST.map((g) => ({
          header: "Genre",
          title: g.name,
          description: `Koleksi 20+ judul ${g.name}`,
          id: `${m.prefix}film ${g.cmd}`,
        })),
      },
    ];

    return await sock.sendButton(
      m.chat,
      getAssetBuffer("mzkyzak"),
      menuText,
      m,
      {
        buttons: [
          {
            name: "single_select",
            buttonParamsJson: JSON.stringify({
              title: "🔍 Jelajahi Film & Kategori",
              sections,
            }),
          },
        ],
        contextInfo: saluranCtx(),
        footer: "🎬 IDLIX Streaming & Video Downloader",
      },
    );
  }

  // Simulate realistic typing presence during real-time IDLIX search
  try {
    sock.sendPresenceUpdate("composing", m.chat).catch(() => {});
  } catch {}

  await m.react("🎬");

  try {
    const { isCategory, categoryLabel, items } = await searchIdlix(query);

    if (!items || items.length === 0) {
      await m.react("❌");
      return m.reply(
        `❌ *ᴛɪᴅᴀᴋ ᴅɪᴛᴇᴍᴜᴋᴀɴ*\n\n` +
          `> Tidak ditemukan film/serial dengan kata kunci: *${query}*.\n` +
          `> Coba gunakan kata kunci lain seperti \`${m.prefix}film horror\` atau \`${m.prefix}film drakor\`.`,
      );
    }

    const topItem = items[0];
    const totalItems = items.slice(0, 20);
    const mediaType = topItem.media_type || (topItem.first_air_date ? "tv" : "movie");

    // Fetch full IDLIX & TMDB detail
    const topDetail = (await getIdlixDetail(topItem.id, mediaType)) || topItem;

    const itemTitle = topDetail.title || topDetail.name || topItem.title || topItem.name;
    const { fullMovie, fullAudio, trailer } = await findFullMedia(
      itemTitle,
      topDetail.videos?.results,
    );

    // Get matching poster buffer
    const posterBuffer = await getFilmPosterBuffer(topItem, topDetail, fullMovie?.url || trailer);

    const releaseDate =
      topDetail.release_date ||
      topDetail.first_air_date ||
      topItem.release_date ||
      topItem.first_air_date ||
      "-";
    const releaseYear = releaseDate !== "-" ? releaseDate.slice(0, 4) : "-";
    const rating = topDetail.vote_average ? topDetail.vote_average.toFixed(1) : "-";
    const voteCount = topDetail.vote_count || 0;
    const genres = topDetail.genres?.map((g) => g.name).join(", ") || "-";

    // Accurate dynamic type label
    let typeLabel = "🎬 Film Bioskop";
    if (isCategory) {
      typeLabel = categoryLabel;
    } else if (mediaType === "tv") {
      if (topDetail.origin_country?.includes("KR") || topDetail.original_language === "ko") {
        typeLabel = "🇰🇷 Drama Korea (Drakor)";
      } else if (topDetail.origin_country?.includes("JP") || topDetail.original_language === "ja") {
        typeLabel = "🇯🇵 Serial Anime (J-Series)";
      } else {
        typeLabel = "📺 Serial TV";
      }
    } else if (genres.toLowerCase().includes("horor") || genres.toLowerCase().includes("horror")) {
      typeLabel = "👻 Film Horor";
    } else if (genres.toLowerCase().includes("animasi") || genres.toLowerCase().includes("animation")) {
      typeLabel = "🎨 Film Animasi / Kartun";
    } else if (genres.toLowerCase().includes("petualang") || genres.toLowerCase().includes("adventure")) {
      typeLabel = "🗺️ Film Petualangan";
    } else {
      typeLabel = `🎬 Film (${genres.split(",")[0] || "Movie"})`;
    }

    let extraInfo = "";
    if (mediaType === "tv") {
      const seasons = topDetail.number_of_seasons || 1;
      const eps = topDetail.number_of_episodes || "-";
      extraInfo = `┃ 🎞️ *Total:* ${seasons} Season (${eps} Episode)\n`;
    } else if (topDetail.runtime) {
      const dur = `${Math.floor(topDetail.runtime / 60)}j ${topDetail.runtime % 60}m`;
      extraInfo = `┃ ⏱️ *Durasi Asli:* ${dur}\n`;
    }

    const cast =
      topDetail.credits?.cast
        ?.slice(0, 4)
        .map((c) => c.name)
        .join(", ") || "-";
    const synopsis =
      topDetail.overview ||
      topItem.overview ||
      "Sinopsis belum tersedia dalam bahasa Indonesia.";

    let text = `╭─〔 🎬 *ɪᴅʟɪx ᴍᴏᴠɪᴇ ᴄᴀʀᴅ* 〕───⬣\n`;
    text += `│ 🎥 *Judul:* ${itemTitle} (${releaseYear})\n`;
    text += `│ 🏷️ *Kategori:* ${typeLabel}\n`;
    text += `│ ⭐ *Rating:* ${rating} / 10 (${voteCount} voters)\n`;
    text += `╰──────────────────────────────⬣\n\n`;

    text += `╭┈┈⬡「 📋 *ɪɴꜰᴏ ʟᴇɴɢᴋᴀᴘ* 」\n`;
    text += extraInfo;
    if (fullMovie?.duration) {
      text += `┃ 🎥 *Video Panjang:* ${fullMovie.duration}\n`;
    }
    if (fullAudio?.duration) {
      text += `┃ 🎵 *Full OST MP3:* ${fullAudio.duration}\n`;
    }
    text += `┃ 📅 *Rilis:* ${releaseDate}\n`;
    text += `┃ 🎭 *Genre:* ${genres}\n`;
    text += `┃ 👥 *Pemeran:* ${cast}\n`;
    text += `╰┈┈┈┈┈┈┈┈⬡\n\n`;

    text += `🌐 *ʟɪɴᴋ sᴛʀᴇᴀᴍɪɴɢ ɪᴅʟɪx ʀᴇᴀʟ-ᴛɪᴍᴇ:*\n`;
    text += `> 🍿 *Server 1 (IDLIX Official):* ${topDetail.streamIdlix}\n`;
    text += `> ⚡ *Server 2 (IDLIX Mirror):* ${topDetail.streamIdlixMirror}\n`;
    text += `> 🎥 *Server 3 (Vidsrc Player):* ${topDetail.streamVidsrc}\n`;
    text += `> 🎬 *Server 4 (LK21 Stream):* ${topDetail.streamLk21}\n\n`;

    text += `📝 *Sinopsis:*\n`;
    text += `> ${synopsis.length > 250 ? synopsis.slice(0, 250) + "..." : synopsis}\n\n`;

    const sectionTitle = isCategory ? `Koleksi ${categoryLabel}` : `Hasil Pencarian "${query}"`;
    text += `🎞️ *${sectionTitle} (Total ${totalItems.length} Pilihan):*\n`;
    totalItems.forEach((f, i) => {
      const title = f.title || f.name;
      const yr = (f.release_date || f.first_air_date || "").slice(0, 4) || "-";
      const rat = f.vote_average ? f.vote_average.toFixed(1) : "-";
      const rowIcon = f.media_type === "tv" ? "📺" : "🎬";
      text += `> *${i + 1}.* ${rowIcon} ${title} (${yr}) — ⭐ ${rat}\n`;
    });

    text += `\n_💡 Klik tombol di bawah untuk putar film, unduh media, atau pilih judul lain!_`;

    const buttons = [];

    // 1. Direct Play Button
    buttons.push({
      name: "cta_url",
      buttonParamsJson: JSON.stringify({
        display_text: "▶️ Tonton di IDLIX",
        url: topDetail.streamIdlix,
      }),
    });

    // 2. Full Movie Download Button
    if (fullMovie?.url) {
      buttons.push({
        name: "quick_reply",
        buttonParamsJson: JSON.stringify({
          display_text: `🎥 Unduh Video (${fullMovie.duration})`,
          id: `${m.prefix}ytmp4 ${fullMovie.url}`,
        }),
      });
    }

    // 3. Full Audio OST Button
    if (fullAudio?.url) {
      buttons.push({
        name: "quick_reply",
        buttonParamsJson: JSON.stringify({
          display_text: `🎵 Unduh OST MP3 (${fullAudio.duration})`,
          id: `${m.prefix}ytmp3 ${fullAudio.url}`,
        }),
      });
    }

    // 4. 20 Selectable List Rows (2 Sections)
    if (totalItems.length > 1) {
      const targetLabel = isCategory ? categoryLabel : "Film";

      const section1Rows = totalItems.slice(0, 10).map((f, i) => {
        const title = f.title || f.name;
        const yr = (f.release_date || f.first_air_date || "").slice(0, 4) || "-";
        const rat = f.vote_average ? f.vote_average.toFixed(1) : "-";
        const mType = f.media_type || (f.first_air_date ? "tv" : "movie");
        const rowDesc = resolveItemType(f, isCategory, categoryLabel);
        return {
          header: `Pilihan ${i + 1}`,
          title: title.slice(0, 24),
          description: `⭐ ${rat} | 📅 ${yr} | ${rowDesc}`,
          id: `${m.prefix}filmget ${f.id} ${mType}`,
        };
      });

      const sections = [
        {
          title: `🔥 Top Rekomendasi ${targetLabel} (1 - 10)`,
          rows: section1Rows,
        },
      ];

      if (totalItems.length > 10) {
        const section2Rows = totalItems.slice(10, 20).map((f, i) => {
          const title = f.title || f.name;
          const yr = (f.release_date || f.first_air_date || "").slice(0, 4) || "-";
          const rat = f.vote_average ? f.vote_average.toFixed(1) : "-";
          const mType = f.media_type || (f.first_air_date ? "tv" : "movie");
          const rowDesc = resolveItemType(f, isCategory, categoryLabel);
          return {
            header: `Pilihan ${i + 11}`,
            title: title.slice(0, 24),
            description: `⭐ ${rat} | 📅 ${yr} | ${rowDesc}`,
            id: `${m.prefix}filmget ${f.id} ${mType}`,
          };
        });

        sections.push({
          title: `✨ Pilihan Lainnya (11 - 20)`,
          rows: section2Rows,
        });
      }

      const buttonSelectTitle = isCategory
        ? `🎬 Pilih ${categoryLabel} (${totalItems.length})`
        : `🎬 Pilih Hasil "${query.slice(0, 15)}" (${totalItems.length})`;

      buttons.push({
        name: "single_select",
        buttonParamsJson: JSON.stringify({
          title: buttonSelectTitle,
          sections,
        }),
      });
    }

    await sock.sendButton(
      m.chat,
      posterBuffer,
      text,
      m,
      {
        buttons,
        contextInfo: saluranCtx(),
        footer: `🎬 ${config.bot?.name || "Mzkyzak-AI"} IDLIX Streaming Engine`,
      },
    );

    await m.react("✅");
  } catch (error) {
    console.error("[FILM SEARCH ERROR]", error);
    await m.react("☢");
    m.reply(te(m.prefix, m.command, m.pushName));
  }
}

export { pluginConfig as config, handler };

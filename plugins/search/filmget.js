import { getIdlixDetail } from "../../src/scraper/idlix.js";
import yts from "yt-search";
import config from "../../config.js";
import te from "../../src/lib/mzkyzak-error.js";
import { saluranCtx } from "../../src/lib/mzkyzak-context.js";
import { getAssetBuffer } from "../../src/lib/mzkyzak-asset-manager.js";
import axios from "axios";

const pluginConfig = {
  name: "filmget",
  alias: ["getfilm", "filmdetail", "filminfo", "movieinfo", "drakorget", "getidlix"],
  category: "search",
  description: "Ambil detail lengkap film/drakor durasi penuh (MP4 & MP3), streaming IDLIX multi-server.",
  usage: ".filmget <ID / Judul> [movie/tv]",
  example: ".filmget 93405 tv",
  cooldown: 5,
  energi: 1,
  isEnabled: true,
};

async function findFullMedia(title, tmdbVideos = []) {
  let fullMovie = null;
  let fullAudio = null;
  let trailer = null;

  try {
    // 1. Full Movie Video Search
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

    // 2. Full OST Audio Album Search
    const searchAudio = await yts(`${title} official soundtrack full ost album`);
    if (searchAudio?.videos?.length > 0) {
      const topOst = searchAudio.videos[0];
      fullAudio = {
        url: topOst.url,
        title: topOst.title,
        duration: topOst.timestamp,
      };
    }

    // 3. Official HD Trailer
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

async function getFilmPosterBuffer(film, fallbackUrl = null) {
  const posterPath = film.poster_path;
  const backdropPath = film.backdrop_path;
  const title = film.title || film.name;

  const candidateUrls = [];

  if (posterPath) {
    candidateUrls.push(`https://image.tmdb.org/t/p/w780${posterPath}`);
    candidateUrls.push(`https://image.tmdb.org/t/p/w500${posterPath}`);
  }
  if (backdropPath) {
    candidateUrls.push(`https://image.tmdb.org/t/p/w780${backdropPath}`);
    candidateUrls.push(`https://image.tmdb.org/t/p/w500${backdropPath}`);
  }

  // 1. Try TMDB Poster & Backdrop URLs
  for (const url of candidateUrls) {
    try {
      const res = await axios.get(url, { responseType: "arraybuffer", timeout: 8000 });
      if (res.data && res.data.length > 1000) {
        return Buffer.from(res.data);
      }
    } catch {}
  }

  // 2. Try YouTube Video Thumbnail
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

  // 3. Try yt-search thumbnail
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

async function handler(m, { sock }) {
  const args = m.args || [];
  const rawQuery = args.join(" ").trim();

  if (!rawQuery) {
    return m.reply(
      `🎬 *ɪᴅʟɪx & ꜰɪʟᴍ ᴅᴇᴛᴀɪʟ (ᴅᴜʀᴀsɪ ᴘᴇɴᴜʜ)*\n\n` +
        `> Ambil detail lengkap film/drakor, streaming IDLIX, serta unduh Full Movie MP4 & Full OST MP3\n\n` +
        `*Format:*\n` +
        `> \`${m.prefix}filmget <ID / Judul>\`\n\n` +
        `*Contoh:*\n` +
        `> \`${m.prefix}filmget 1393326\` (Hantu Dalam Sel)\n` +
        `> \`${m.prefix}film horror\` untuk cari daftar film horor`,
    );
  }

  await m.react("🎬");

  try {
    let filmId = null;
    let mediaType = "movie";

    const parts = rawQuery.split(" ");
    const lastPart = parts[parts.length - 1]?.toLowerCase();
    if (lastPart === "tv" || lastPart === "movie") {
      mediaType = lastPart;
      parts.pop();
    }

    const query = parts.join(" ").trim();

    if (/^\d+$/.test(query)) {
      filmId = query;
    } else {
      // Search TMDB multi to detect ID and type
      const searchRes = await axios.get(
        "https://api.themoviedb.org/3/search/multi",
        {
          params: {
            api_key: "4e44d9029b1270a757cddc766a1bcb63",
            query: query,
            language: "id-ID",
            include_adult: false,
          },
          timeout: 15000,
        },
      );
      const results = (searchRes.data?.results || []).filter(
        (r) => r.media_type === "movie" || r.media_type === "tv",
      );
      if (results.length > 0) {
        filmId = results[0].id;
        mediaType = results[0].media_type;
      }
    }

    if (!filmId) {
      await m.react("❌");
      return m.reply(`❌ *ɢᴀɢᴀʟ*\n\n> Film "${query}" tidak ditemukan.`);
    }

    const film = await getIdlixDetail(filmId, mediaType);

    if (!film) {
      await m.react("❌");
      return m.reply(`❌ *ɢᴀɢᴀʟ*\n\n> Data detail tidak ditemukan.`);
    }

    const title = film.title || film.name;
    const { fullMovie, fullAudio, trailer } = await findFullMedia(title, film.videos?.results);

    // Get matching high-resolution poster buffer
    const posterBuffer = await getFilmPosterBuffer(film, fullMovie?.url || trailer);

    const releaseDate = film.release_date || film.first_air_date || "-";
    const releaseYear = releaseDate !== "-" ? releaseDate.slice(0, 4) : "-";
    const rating = film.vote_average ? film.vote_average.toFixed(1) : "-";
    const voteCount = film.vote_count || 0;
    const genres = film.genres?.map((g) => g.name).join(", ") || "-";

    // Accurate classification
    let typeLabel = "🎬 Film Bioskop";
    if (film.origin_country?.includes("KR") || film.original_language === "ko") {
      typeLabel = "🇰🇷 Drama Korea (Drakor)";
    } else if (film.origin_country?.includes("JP") || film.original_language === "ja") {
      typeLabel = "🇯🇵 Serial Anime (J-Drama)";
    } else if (film.mediaType === "tv") {
      typeLabel = "📺 Serial TV";
    } else if (genres.toLowerCase().includes("horor") || genres.toLowerCase().includes("horror")) {
      typeLabel = "👻 Film Horor";
    } else if (genres.toLowerCase().includes("animasi") || genres.toLowerCase().includes("animation")) {
      typeLabel = "🎨 Film Animasi / Kartun";
    } else if (genres.toLowerCase().includes("aksi") || genres.toLowerCase().includes("action")) {
      typeLabel = "💥 Film Aksi";
    } else if (genres.toLowerCase().includes("petualang") || genres.toLowerCase().includes("adventure")) {
      typeLabel = "🗺️ Film Petualangan";
    } else {
      typeLabel = `🎬 Film (${genres.split(",")[0] || "Movie"})`;
    }

    let extraInfo = "";
    if (film.mediaType === "tv") {
      const seasons = film.number_of_seasons || 1;
      const episodes = film.number_of_episodes || "-";
      extraInfo += `┃ 🎞️ *Season:* ${seasons} Season\n`;
      extraInfo += `┃ 📺 *Episode:* ${episodes} Episode\n`;
    } else if (film.runtime) {
      extraInfo += `┃ ⏱️ *Durasi Asli:* ${Math.floor(film.runtime / 60)} Jam ${film.runtime % 60} Menit\n`;
    }

    const director =
      film.credits?.crew?.find((c) => c.job === "Director")?.name ||
      film.created_by?.map((c) => c.name).join(", ") ||
      "-";
    const cast =
      film.credits?.cast
        ?.slice(0, 6)
        .map((c) => c.name)
        .join(", ") || "-";
    const studios =
      film.production_companies?.map((p) => p.name).join(", ") ||
      film.networks?.map((n) => n.name).join(", ") ||
      "-";
    const synopsis =
      film.overview || "Sinopsis belum tersedia dalam bahasa ini.";

    let text = `🎬 *${title}* (${releaseYear})\n`;
    if (film.tagline) {
      text += `_${film.tagline}_\n`;
    }
    text += `\n`;

    text += `╭┈┈⬡「 📋 *ɪɴꜰᴏ ʟᴇɴɢᴋᴀᴘ* 」\n`;
    text += `┃ 🏷️ *Kategori:* ${typeLabel}\n`;
    text += `┃ 📝 *Judul Asli:* ${film.original_title || film.original_name || title}\n`;
    text += `┃ ⭐ *Rating:* ${rating} / 10 (${voteCount} voters)\n`;
    text += extraInfo;
    if (fullMovie?.duration) {
      text += `┃ 🎥 *Video Panjang:* ${fullMovie.duration}\n`;
    }
    if (fullAudio?.duration) {
      text += `┃ 🎵 *Full OST MP3:* ${fullAudio.duration}\n`;
    }
    text += `┃ 📅 *Rilis:* ${releaseDate}\n`;
    text += `┃ 🎭 *Genre:* ${genres}\n`;
    text += `┃ 🎬 *Sutradara/Kreator:* ${director}\n`;
    text += `┃ 👥 *Aktor/Aktris:* ${cast}\n`;
    text += `┃ 🏢 *Studio/Network:* ${studios}\n`;
    text += `╰┈┈┈┈┈┈┈┈⬡\n\n`;

    text += `🌐 *ʟɪɴᴋ sᴛʀᴇᴀᴍɪɴɢ ʀᴇᴀʟ-ᴛɪᴍᴇ (ᴀᴋᴛɪғ & ᴛᴀɴᴘᴀ ʙʟᴏᴋɪʀ):*\n`;
    text += `> 🍿 *Server 1 (Vidsrc HD Player):* ${film.streamIdlix}\n`;
    text += `> ⚡ *Server 2 (Vidsrc TMDB Stream):* ${film.streamIdlixMirror}\n`;
    text += `> 🎥 *Server 3 (Vidsrc NL Player):* ${film.streamVidsrc}\n`;
    text += `> 🎬 *Server 4 (2Embed Web Player):* ${film.streamLk21}\n\n`;

    text += `📝 *Sinopsis:*\n`;
    text += `> ${synopsis}\n\n`;

    text += `_💡 Pilih tombol di bawah untuk langsung kirim video/audio ke WhatsApp atau putar streaming!_`;

    const buttons = [];

    // Full Movie Video Button
    if (fullMovie?.url) {
      buttons.push({
        name: "quick_reply",
        buttonParamsJson: JSON.stringify({
          display_text: `🎥 Kirim Video MP4 (${fullMovie.duration})`,
          id: `${m.prefix}ytmp4 ${fullMovie.url}`,
        }),
      });
    }

    // Full Audio OST Button
    if (fullAudio?.url) {
      buttons.push({
        name: "quick_reply",
        buttonParamsJson: JSON.stringify({
          display_text: `🎵 Kirim OST MP3 (${fullAudio.duration})`,
          id: `${m.prefix}ytmp3 ${fullAudio.url}`,
        }),
      });
    }

    buttons.push({
      name: "cta_url",
      buttonParamsJson: JSON.stringify({
        display_text: "▶️ Nonton HD Player",
        url: film.streamIdlix,
      }),
    });

    buttons.push({
      name: "cta_url",
      buttonParamsJson: JSON.stringify({
        display_text: "🌐 Halaman TMDB",
        url: `https://www.themoviedb.org/${film.mediaType}/${film.id}`,
      }),
    });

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
    console.error("[FILMGET ERROR]", error);
    await m.react("☢");
    m.reply(te(m.prefix, m.command, m.pushName));
  }
}

export { pluginConfig as config, handler };

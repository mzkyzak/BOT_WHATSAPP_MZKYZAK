import axios from "axios";
import * as cheerio from "cheerio";
import https from "https";
import yts from "yt-search";

const TMDB_API_KEY = "4e44d9029b1270a757cddc766a1bcb63";
const IDLIX_BASE_URL = "https://z2.idlixku.com";
const IDLIX_MIRROR_URL = "https://tv.idlixofficial.net";

const agent = new https.Agent({ rejectUnauthorized: false });

const client = axios.create({
  httpsAgent: agent,
  timeout: 15000,
  headers: {
    "User-Agent":
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
    Accept:
      "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
    "Accept-Language": "id,en-US;q=0.9,en;q=0.8",
  },
});

const GENRE_DISCOVERY = {
  horror: { type: "movie", with_genres: "27", label: "Film Horor" },
  horor: { type: "movie", with_genres: "27", label: "Film Horor" },
  drakor: { type: "tv", with_origin_country: "KR", label: "Drama Korea (Drakor)" },
  kdrama: { type: "tv", with_origin_country: "KR", label: "Drama Korea" },
  "k-drama": { type: "tv", with_origin_country: "KR", label: "Drama Korea" },
  kartun: { type: "movie", with_genres: "16", label: "Film Kartun & Animasi" },
  animasi: { type: "movie", with_genres: "16", label: "Film Animasi" },
  animation: { type: "movie", with_genres: "16", label: "Film Animasi" },
  anime: { type: "tv", with_genres: "16", with_origin_country: "JP", label: "Serial Anime Jepang" },
  petualangan: { type: "movie", with_genres: "12", label: "Film Petualangan" },
  adventure: { type: "movie", with_genres: "12", label: "Film Petualangan" },
  action: { type: "movie", with_genres: "28", label: "Film Aksi" },
  aksi: { type: "movie", with_genres: "28", label: "Film Aksi" },
  comedy: { type: "movie", with_genres: "35", label: "Film Komedi" },
  komedi: { type: "movie", with_genres: "35", label: "Film Komedi" },
  romance: { type: "movie", with_genres: "10749", label: "Film Romantis" },
  romantis: { type: "movie", with_genres: "10749", label: "Film Romantis" },
  netflix: { type: "tv", with_networks: "213", label: "Serial Netflix Originals" },
  trending: { type: "trending", label: "Trending 24 Jam Terakhir" },
  terbaru: { type: "trending", label: "Rilis Terbaru" },
};

export async function searchIdlix(query) {
  const qLower = query.toLowerCase().trim();
  const categoryConfig = GENRE_DISCOVERY[qLower];

  let items = [];
  let isCategory = false;
  let categoryLabel = "";

  if (categoryConfig) {
    isCategory = true;
    categoryLabel = categoryConfig.label;

    if (categoryConfig.type === "trending") {
      const res = await axios.get(
        `https://api.themoviedb.org/3/trending/all/day?api_key=${TMDB_API_KEY}&language=id-ID`,
        { httpsAgent: agent, timeout: 15000 },
      );
      items = (res.data?.results || []).filter(
        (i) => i.media_type === "movie" || i.media_type === "tv",
      );
    } else {
      const params = {
        api_key: TMDB_API_KEY,
        language: "id-ID",
        sort_by: "popularity.desc",
        include_adult: false,
      };
      if (categoryConfig.with_genres) params.with_genres = categoryConfig.with_genres;
      if (categoryConfig.with_origin_country) params.with_origin_country = categoryConfig.with_origin_country;
      if (categoryConfig.with_networks) params.with_networks = categoryConfig.with_networks;

      const res = await axios.get(
        `https://api.themoviedb.org/3/discover/${categoryConfig.type}`,
        { params, httpsAgent: agent, timeout: 15000 },
      );
      items = (res.data?.results || []).map((i) => ({
        ...i,
        media_type: categoryConfig.type,
      }));
    }
  } else {
    // Multi-search by keyword
    let res = await axios.get("https://api.themoviedb.org/3/search/multi", {
      params: {
        api_key: TMDB_API_KEY,
        query: query,
        language: "id-ID",
        include_adult: false,
      },
      httpsAgent: agent,
      timeout: 15000,
    });
    items = (res.data?.results || []).filter(
      (i) => i.media_type === "movie" || i.media_type === "tv",
    );

    if (items.length === 0) {
      res = await axios.get("https://api.themoviedb.org/3/search/multi", {
        params: {
          api_key: TMDB_API_KEY,
          query: query,
          language: "en-US",
          include_adult: false,
        },
        httpsAgent: agent,
        timeout: 15000,
      });
      items = (res.data?.results || []).filter(
        (i) => i.media_type === "movie" || i.media_type === "tv",
      );
    }
  }

  return {
    isCategory,
    categoryLabel,
    items: items.slice(0, 20),
  };
}

export async function getIdlixDetail(id, mediaType = "movie") {
  let film = null;
  try {
    const res = await axios.get(
      `https://api.themoviedb.org/3/${mediaType}/${id}`,
      {
        params: {
          api_key: TMDB_API_KEY,
          append_to_response: "videos,credits",
          language: "id-ID",
        },
        httpsAgent: agent,
        timeout: 20000,
      },
    );
    film = res.data;
  } catch {
    const altType = mediaType === "tv" ? "movie" : "tv";
    try {
      const res = await axios.get(
        `https://api.themoviedb.org/3/${altType}/${id}`,
        {
          params: {
            api_key: TMDB_API_KEY,
            append_to_response: "videos,credits",
            language: "id-ID",
          },
          httpsAgent: agent,
          timeout: 20000,
        },
      );
      film = res.data;
      mediaType = altType;
    } catch {
      const res = await axios.get(
        `https://api.themoviedb.org/3/${mediaType}/${id}`,
        {
          params: {
            api_key: TMDB_API_KEY,
            append_to_response: "videos,credits",
            language: "en-US",
          },
          httpsAgent: agent,
          timeout: 20000,
        },
      );
      film = res.data;
    }
  }

  if (!film) return null;

  const title = film.title || film.name;
  const encTitle = encodeURIComponent(title);

  // Validated Real-Time Streaming & Embed Players
  const streamServer1 =
    mediaType === "tv"
      ? `https://vidsrc.to/embed/tv/${film.id}`
      : `https://vidsrc.to/embed/movie/${film.id}`;
  const streamServer2 =
    mediaType === "tv"
      ? `https://vidsrc.me/embed/tv?tmdb=${film.id}&season=1&episode=1`
      : `https://vidsrc.me/embed/movie?tmdb=${film.id}`;
  const streamServer3 = `https://player.vidsrc.nl/embed/${mediaType === "tv" ? "tv" : "movie"}/${film.id}`;
  const streamServer4 = `https://2embed.cc/embed/${film.id}`;

  return {
    ...film,
    mediaType,
    streamIdlix: streamServer1,
    streamIdlixMirror: streamServer2,
    streamVidsrc: streamServer3,
    streamLk21: streamServer4,
  };
}

export default { searchIdlix, getIdlixDetail };

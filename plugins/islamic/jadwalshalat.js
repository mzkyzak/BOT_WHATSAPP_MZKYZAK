import axios from "axios";
import moment from "moment-timezone";
import config from "../../config.js";
import {
    searchKota,
    getTodaySchedule,
    extractPrayerTimes,
} from "../../src/lib/mzkyzak-sholat-api.js";
import te from "../../src/lib/mzkyzak-error.js";
import { saluranCtx } from "../../src/lib/mzkyzak-context.js";
const pluginConfig = {
    name: "jadwalsholat",
    alias: ["sholat", "shalat", "solat", "jadwalshalat", "jadwalsolat", "jadwalsalat", "waktusholat", "waktushalat", "waktusolat", "prayertime"],
    category: "islamic",
    description: "Menampilkan jadwal sholat real-time dari myquran.com",
    usage: ".jadwalsholat <kota>",
    example: ".jadwalsholat Jakarta",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true,
};
async function handler(m, { sock }) {
    const city = m.args.join(" ").trim() || "Jakarta";
    m.react("🕌");
    try {
        const kota = await searchKota(city);
        if (!kota) {
            m.react("❌");
            return m.reply(
                `❌ *ɢᴀɢᴀʟ*\n\n> Kota "${city}" tidak ditemukan\n> Coba nama kabupaten/kota lain`,
            );
        }
        const jadwalData = await getTodaySchedule(kota.id);
        const times = extractPrayerTimes(jadwalData);
        const lokasi = jadwalData.lokasi || kota.lokasi;
        const daerah = jadwalData.daerah || "";
        const today = moment.tz("Asia/Jakarta").format("dddd, DD MMMM YYYY");
        const saluranId = config.saluran?.id || "120363400911374213@newsletter";
        const saluranName = config.saluran?.name || config.bot?.name || "Mzkyzak-AI";

        const caption = `🕌 *ᴊᴀᴅᴡᴀʟ sʜᴏʟᴀᴛ*
╭┈┈⬡「 📍 *${lokasi}* 」
┃ 📅 ${today}
┃ 🗺️ ${daerah}
╰┈┈⬡
╭┈┈⬡「 ⏰ *ᴡᴀᴋᴛᴜ sʜᴏʟᴀᴛ* 」
┃ 🌙 ɪᴍsᴀᴋ: \`${times.imsak}\`
┃ 🌅 sᴜʙᴜʜ: \`${times.subuh}\`
┃ ☀️ ᴛᴇʀʙɪᴛ: \`${times.terbit}\`
┃ 🌤️ ᴅʜᴜʜᴀ: \`${times.dhuha}\`
┃ 🌞 ᴅᴢᴜʜᴜʀ: \`${times.dzuhur}\`
┃ 🌇 ᴀsʜᴀʀ: \`${times.ashar}\`
┃ 🌆 ᴍᴀɢʜʀɪʙ: \`${times.maghrib}\`
┃ 🌃 ɪsʏᴀ: \`${times.isya}\`
╰┈┈⬡
> _Sumber: myquran.com | Jangan lupa sholat ya! 🤲_`;
        const contextInfo = saluranCtx();
        await sock.sendMessage(
            m.chat,
            { text: caption, contextInfo },
            { quoted: m }
        );
        m.react("✅");

        // Send adzan audio in background (optional, without delaying response)
        const adzanUrl = "https://files.catbox.moe/z2bj5s.mp3";
        axios.get(adzanUrl, { responseType: "arraybuffer", timeout: 4000 })
            .then(res => {
                const adzanBuffer = Buffer.from(res.data);
                if (adzanBuffer && adzanBuffer.length > 0) {
                    sock.sendMessage(
                        m.chat,
                        { audio: adzanBuffer, mimetype: "audio/mpeg", ptt: false, contextInfo },
                        { quoted: m }
                    ).catch(() => { });
                }
            })
            .catch(() => { });
    } catch (error) {
        m.react("☢");
        m.reply(te(m.prefix, m.command, m.pushName));
    }
}
export { pluginConfig as config, handler };

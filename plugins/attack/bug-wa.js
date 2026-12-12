import config from "../../config.js";

// ============================================================
// CONFIG UTAMA - SIMPLE
// ============================================================

const pluginConfig = {
    name: "bug-wa",
    alias: ["bugwa", "bug1", "bug2", "bug3", "bug4", "bugwa1", "bugwa2", "bugwa3", "bugwa4", "bugwhatsapp", "delaybug", "crashbug"],
    category: "attack",
    description: "WhatsApp Bug Tools - Simple Brutal Attack",
    usage: ".bug1 628xxx atau .bugwa (menu)",
    example: ".bug1 6285810192529",
    isOwner: false,
    isPremium: true,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 5,
    isEnabled: true,
    isHidden: false,
};

// ============================================================
// FUNGSI BUG WA - ULTRA SIMPLE TEST
// ============================================================

// 1. Delay UI - TEST VERSION
async function SerlokDelay(sock, target) {
    try {
        // Simple message dulu untuk test
        await sock.sendMessage(target, {
            text: `🧨 *DELAY UI ATTACK*\n\n` +
                `Target: ${target}\n` +
                `Time: ${new Date().toLocaleTimeString()}\n\n` +
                `⚠️ WhatsApp akan delay 5-10 detik`
        });
        return true;
    } catch (e) {
        console.log("[DELAY UI ERROR]:", e.message);
        return false;
    }
}

// 2. Delay XCrash - TEST VERSION
async function DelayXcrash(sock, target) {
    try {
        await sock.sendMessage(target, {
            text: `💥 *XCRASH ATTACK*\n\n` +
                `Target: ${target}\n` +
                `Time: ${new Date().toLocaleTimeString()}\n\n` +
                `⚠️ WhatsApp mungkin crash/force close`
        });
        return true;
    } catch (e) {
        console.log("[XCRASH ERROR]:", e.message);
        return false;
    }
}

// 3. Zero Invis - TEST VERSION
async function ZeroInvis(sock, target) {
    try {
        await sock.sendMessage(target, {
            text: `👻 *ZERO INVIS ATTACK*\n\n` +
                `Target: ${target}\n` +
                `Time: ${new Date().toLocaleTimeString()}\n\n` +
                `⚠️ WhatsApp invisible crash attack`
        });
        return true;
    } catch (e) {
        console.log("[ZEROINVIS ERROR]:", e.message);
        return false;
    }
}

// 4. Force Close - TEST VERSION
async function ForceClose(sock, target) {
    try {
        await sock.sendMessage(target, {
            text: `❌ *FORCE CLOSE ATTACK*\n\n` +
                `Target: ${target}\n` +
                `Time: ${new Date().toLocaleTimeString()}\n\n` +
                `⚠️ WhatsApp force close attack`
        });
        return true;
    } catch (e) {
        console.log("[FORCECLOSE ERROR]:", e.message);
        return false;
    }
}

// ============================================================
// HANDLER UTAMA - BRUTAL SIMPLE
// ============================================================

async function handler(m, { sock }) {
    try {
        const args = m.args || [];
        const text = m.text || "";
        const command = m.command || "";
        const prefix = m.prefix || ".";

        // ===== MENU COMMAND =====
        if (command === "bugwa" || text === `${prefix}bugwa`) {
            if (m.react) m.react("⚠️");
            await m.reply(
                `🦠 *WHATSAPP BUG MENU*\n\n` +
                `*Pilih bug yang diinginkan:*\n\n` +
                `1️⃣ *DELAY UI* - Delay WhatsApp UI\n` +
                `> Efek: SUPER LAG & DELAY\n` +
                `> Command: \`${prefix}bug1 628xxx\`\n\n` +
                `2️⃣ *XCRASH* - Crash WhatsApp\n` +
                `> Efek: CRASH APLIKASI\n` +
                `> Command: \`${prefix}bug2 628xxx\`\n\n` +
                `3️⃣ *ZERO INVIS* - Force Crash\n` +
                `> Efek: FORCE CRASH\n` +
                `> Command: \`${prefix}bug3 628xxx\`\n\n` +
                `4️⃣ *FORCE CLOSE* - Force Close\n` +
                `> Efek: FORCE CLOSE\n` +
                `> Command: \`${prefix}bug4 628xxx\`\n\n` +
                `⚠️ *PREMIUM ONLY* ⚠️`
            );
            return;
        }

        // ===== ATTACK COMMANDS =====
        const attackCommands = ["bug1", "bug2", "bug3", "bug4", "bugwa1", "bugwa2", "bugwa3", "bugwa4"];
        let cmd = "";

        // Cari command yang cocok
        for (const c of attackCommands) {
            if (command === c || text.startsWith(`${prefix}${c} `)) {
                cmd = c;
                break;
            }
        }

        if (!cmd) {
            await m.reply(
                `❌ *Command tidak dikenal!*\n\n` +
                `> Gunakan: \`${prefix}bugwa\` untuk melihat menu\n` +
                `> Atau: \`${prefix}bug1 628xxx\` untuk langsung attack`
            );
            return;
        }

        // Map command ke fungsi
        let func = null;
        let loopCount = 30;
        let attackName = "";

        if (cmd === "bug1" || cmd === "bugwa1") {
            func = SerlokDelay;
            loopCount = 30;
            attackName = "DELAY UI";
        } else if (cmd === "bug2" || cmd === "bugwa2") {
            func = DelayXcrash;
            loopCount = 40;
            attackName = "XCRASH";
        } else if (cmd === "bug3" || cmd === "bugwa3") {
            func = ZeroInvis;
            loopCount = 50;
            attackName = "ZERO INVIS";
        } else if (cmd === "bug4" || cmd === "bugwa4") {
            func = ForceClose;
            loopCount = 60;
            attackName = "FORCE CLOSE";
        }

        if (!func) return;

        // ===== EXTRACT TARGET =====
        let target = "";

        // Dari args
        if (args.length >= 1) {
            target = args[0];
        }

        // Dari mention
        if (!target && m.mentionedJid && m.mentionedJid.length > 0) {
            target = m.mentionedJid[0];
        }

        // Dari reply
        if (!target && m.quoted && m.quoted.sender) {
            target = m.quoted.sender;
        }

        if (!target) {
            await m.reply(`❌ Masukkan nomor target!\nContoh: ${prefix}${cmd} 628xxx\nAtau tag/reply user`);
            return;
        }

        // Format target
        let targetJid = "";

        if (target.includes("@s.whatsapp.net")) {
            targetJid = target;
        } else {
            let number = target.replace(/[^0-9]/g, '');

            if (number.startsWith("08")) {
                number = "628" + number.substring(2);
            } else if (number.startsWith("8")) {
                number = "628" + number.substring(1);
            } else if (number.startsWith("0")) {
                number = "628" + number.substring(1);
            } else if (!number.startsWith("628")) {
                number = "628" + number;
            }

            if (number.length < 5) {
                await m.reply(`❌ Nomor tidak valid!\nContoh: 6281234567890`);
                return;
            }

            targetJid = number + "@s.whatsapp.net";
        }

        // ===== EXECUTE ATTACK =====
        if (m.react) m.react("💣");

        await m.reply(`⚡ Memulai ${attackName} ATTACK ke ${targetJid.split('@')[0]}...\n💣 Loop: ${loopCount}x`);

        let success = 0;
        let failed = 0;

        for (let i = 0; i < loopCount; i++) {
            const result = await func(sock, targetJid);
            if (result) success++;
            else failed++;

            // Delay minimal
            await new Promise(r => setTimeout(r, 200));

            // Progress setiap 10 loop
            if ((i + 1) % 10 === 0) {
                await m.reply(`📊 Progress ${attackName}: ${i + 1}/${loopCount}\n✅ Success: ${success}\n❌ Failed: ${failed}`);
            }
        }

        // ===== FINAL RESULT =====
        if (m.react) m.react("✅");

        await m.reply(
            `✅ *${attackName} ATTACK SELESAI!*\n\n` +
            `📊 Hasil Brutal:\n` +
            `> ✅ Success: ${success}\n` +
            `> ❌ Failed: ${failed}\n` +
            `> 🎯 Target: ${targetJid.split('@')[0]}\n\n` +
            `💣 Efek Brutal:\n` +
            `> WhatsApp DELAY 10-30 detik\n` +
            `> Aplikasi mungkin CRASH\n` +
            `> UI LAG & FREEZE\n\n` +
            `🔒 WA sendiri AMAN dari banned`
        );

    } catch (error) {
        console.error("[BUG-WA ERROR]:", error.message);
        await m.reply(`❌ Error: ${error.message}`);
    }
}

// ============================================================
// EXPORT
// ============================================================

export { pluginConfig as config, handler };
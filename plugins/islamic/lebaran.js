const pluginConfig = {
    name: "silaturahmi",
    alias: ["lebaran", "idulfitri"],
    category: "islamic",
    description: "Pesan ucapan silaturahmi Hari Raya Idul Fitri dengan animasi teks",
    usage: ".silaturahmi",
    example: ".silaturahmi",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 0,
    isEnabled: true,
};

async function handler(m, { sock, mzkyzak }) {
    const client = sock || mzkyzak;

    const delay = ms => new Promise(res => setTimeout(res, ms))

    const text = `Halo 👋 kawan-kawanku semuanya.

Saya adalah bot mzkyzak yang berjalan secara otomatis 🤖, jadi mohon untuk tidak melakukan spam agar bot tetap berjalan dengan baik dan tidak mengalami error ⚠️.

Menjelang Hari Raya Idul Fitri 1447 H yang insyaAllah akan kita rayakan besok, 21 Maret 2026, saya ingin menyampaikan sesuatu kepada kalian semua (@semua). nihh🥺🥺

saya Taufiq ingin memohon maaf yang sebesar-besarnya kepada kalian semua. 🙏🙏
Apabila selama ini ada perkataan, sikap, ataupun perbuatan saya yang kurang baik, membuat kalian tidak nyaman, tersinggung, atau merasa tidak dihargai, baik yang disengaja maupun yang tidak disengaja, saya dengan tulus memohon maaf yaa dari hati yang paling dalam. 😔🙏

Saya menyadari bahwa sebagai manusia tidak luput dari kesalahan. Oleh karena itu, di hari yang baik ini saya berharap kita semua bisa saling memaafkan, melupakan kesalahan di masa lalu, dan memulai kebaikan di masa depan dan kembali dengan hati yang lebih bersih serta hubungan yang lebih baik.

Semoga di hari yang penuh berkah ini Allah SWT memberikan kita kesehatan, umur yang panjang, keberkahan dalam hidup, serta menjadikan kita pribadi yang lebih baik dari sebelumnya.😭😭🥺

Selamat Hari Raya Idul Fitri 1447 H.🙏🙏🙏

Taqabbalallahu minna wa minkum, shiyamana wa shiyamakum.
Minal aidin wal faizin.
Mohon maaf lahir dan batin.

Semoga Allah SWT menerima amal ibadah kita semua dan amal kebaikan kita menjadikan kita yang lebih baik di masa yang akan datang. 🤲🤲🤲✨

INGIN BERMAIN BOT ?? KETIK (.menu) saja Tapi ini hanya sementara saja??
`


    // MOTIVASI AI

    const aiQuotes = [
        "Lupakan kegagalan, perbaiki kesalahan, dan bangun masa depan dengan iman.",
        "Hati yang pemaaf adalah cermin jiwa yang mulia.",
        "Kebaikan dimulai dari diri sendiri, maaf dimulai dari hati yang tulus."
    ]

    const quote = aiQuotes[Math.floor(Math.random() * aiQuotes.length)]

    try {

        // REACTION MULAI
        await client.sendMessage(m.chat, { react: { text: "⏳", key: m.key } })

        // PESAN AWAL
        const msg = await client.sendMessage(
            m.chat,
            { text: "🔄 Sedang membuat teks Silaturahmi🔥🔥🔥..." },
            { quoted: m }
        )


        // LOADING BAR 

        const loading = [
            "[░░░░░░░░░░] 0%",
            "[██░░░░░░░░] 20%",
            "[████░░░░░░] 40%",
            "[██████░░░░] 60%",
            "[████████░░] 80%",
            "[██████████] 100%"
        ]

        for (let step of loading) {
            await delay(3000)
            await client.sendMessage(m.chat, {
                text: step,
                edit: msg.key
            })
        }

        await delay(1000)

        // ANIMASI 1 HURUF BERJALAN

        let output = ""

        for (let i = 0; i < text.length; i++) {

            output += text[i]

            await client.sendMessage(m.chat, {
                text: output + "▌",
                edit: msg.key
            })

            await delay(50)
        }

        // PENUTUP + MOTIVASI

        const finalMsg = `${output}

─── { 💡 *AI Motivation* } ───

_"${quote}"_`

        await delay(700)

        await client.sendMessage(m.chat, {
            text: finalMsg,
            edit: msg.key
        })

        // REACTION SELESAI
        await client.sendMessage(m.chat, {
            react: { text: "🎉", key: m.key }
        })

    } catch (err) {
        console.error("Error silaturahmi:", err)
    }

}

export { pluginConfig as config, handler };
export default { config: pluginConfig, handler };
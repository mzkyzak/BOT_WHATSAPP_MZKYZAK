import config from "../../config.js";
import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";
import axios from "axios";
import * as cheerio from "cheerio";

const __novelDir = path.dirname(fileURLToPath(import.meta.url));

/* =========================================================
 * PLUGIN CONFIGURATION
 * ========================================================= */
const pluginConfig = {
  name: "novel",
  alias: ["novels", "novelverse", "bacanovel", "perpus", "readnovel"],
  category: "game",
  description: "Platform Perpustakaan & Aplikasi Baca Novel Terkenal (NOVELVERSE Web Reader)",
  usage: ".novel [baca/detail/list/cari/info] [id/query] [bab]",
  example: ".novel | .novel baca sololeveling 1 | .novel cari harry potter",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 3,
  energi: 0,
  isEnabled: true,
};

/* =========================================================
 * MASTER FAMOUS NOVELS DATABASE (Lengkap & Terkenal)
 * Tanpa rating bintang & tanpa view count sesuai permintaan user
 * ========================================================= */
const FAMOUS_NOVELS = [
  {
    id: "sololeveling",
    title: "Solo Leveling: Only I Level Up",
    author: "Chugong (추공)",
    genre: "Action Fantasy",
    year: "2018",
    status: "Tamat",
    cover: "https://images.unsplash.com/photo-1578632767115-351597cf2477?w=400&q=80",
    gradient: ["#1d4ed8", "#0284c7"],
    synopsis: "10 tahun lalu, setelah 'Gerbang' yang menghubungkan dunia manusia dengan dimensi monster terbuka, beberapa orang menerima kekuatan sihir dan disebut 'Hunter'. Sung Jin-woo dikenal sebagai Hunter Rank-E terlemah di dunia. Namun setelah insiden mematikan di Double Dungeon Kuil Cartenon, Jin-woo terbangun dan melihat layar antarmuka 'System' misterius yang hanya bisa dilihat oleh dirinya sendiri!",
    chapters: [
      {
        ch: 1,
        title: "Bab 1: Hunter Terlemah dan Ruang Bawah Tanah Ganda",
        text: `Sung Jin-woo selalu dikenal sebagai "Senjata Terlemah Umat Manusia".

Bahkan di antara Hunter Rank-E


Bahkan di antara Hunter Rank-E yang berada di kasta terbawah, Jin-woo adalah yang paling tidak berdaya. Di setiap penyerbuan dungeon tingkat rendah sekalipun, tubuhnya selalu berlumuran darah dan penuh perban. Ia terus mempertaruhkan nyawanya semata-mata demi membiayai tagihan rumah sakit ibunya yang tertidur dalam koma penyakit Eternal Sleep, serta biaya sekolah adik perempuannya, Jin-ah.

Pagi itu, di sebuah dungeon Rank-D di pinggiran kota Seoul, tim serbuan gabungan yang dipimpin oleh Song Chi-yul berhasil mengalahkan bos dungeon dengan mudah. Namun, saat mereka bersiap kembali ke permukaan, sebuah celah tersembunyi terbuka di dinding gua.

"Lihat itu... ada terowongan lain di balik sarang bos!" seru salah seorang anggota tim.

Sebuah 'Double Dungeon'. Fenomena langka yang sangat berbahaya namun menjanjikan harta karun berlimpah. Melalui pemungutan suara yang menegangkan, keputusan diambil: mereka akan melangkah masuk ke dalam kegelapan.

Jin-woo melangkah di barisan belakang bersama Ju-hee, seorang healer Rank-B yang selalu merawat lukanya. Lorong batu yang basah menuntun mereka ke sebuah pintu gerbang besi raksasa kuno berlumut.

Saat pintu itu didorong terbuka, pandangan mereka disambut oleh ruangan kuil batu raksasa yang mengerikan. Di sekeliling dinding bundar, berjejer patung-patung batu berukuran raksasa memegang berbagai instrumen dan senjata kuno. Dan di ujung altar terjauh, bertakhta sebuah patung dewa raksasa bertubuh batu kelabu dengan ekspresi wajah yang tenang namun memancarkan aura teror tak terbayangkan.

"Pintu gerbangnya... tertutup sendiri!" teriak salah satu Hunter panik.

Brakkk! Suara dentuman pintu yang terkunci rapat mengguncang ruangan.

Sebelum kepanikan reda, seorang Hunter yang tak sabar melangkah menuju pintu keluar. Detik itu juga, patung prajurit bersenjata kapak di samping pintu mengayunkan senjatanya dengan kecepatan kilat. Darah menyembur ke udara, tubuh sang Hunter terbelah dua dalam sekejap mata.

Seluruh ruangan mendadak sunyi senyap laksana kuburan. Bulu kuduk Jin-woo meremang. Naluri bertahan hidupnya yang telah terasah melalui ratusan cedera maut berteriak kencang:

Jangan bergerak!

Perlahan-lahan, Jin-woo mengangkat pandangannya ke arah patung dewa batu raksasa di singgasana. Dan di sana, kedua bola mata patung dewa yang semula batu mati, kini menyala merah darah menatap tepat ke arah mereka!`
      },
      {
        ch: 2,
        title: "Bab 2: Tiga Perintah Kuil Cartenon",
        text: `Sinar laser merah berdaya hancur dahsyat memancar dari mata patung dewa raksasa!

Dalam sepersekian detik, tanah tempat beberapa Hunter berdiri hancur menjadi abu panas. Jeritan putus asa menggema di seisi ruangan kuil. Batu-batu raksasa beterbangan, bau daging terbakar dan belerang memenuhi udara.

"Jangan lari sembarangan! Merunduk ke tanah!" teriak Jin-woo sekuat tenaga.

Di tengah pembantaian berdarah itu, tatapan Jin-woo tertuju pada sebuah prasasti batu kuno di dekat altar. Tulisannya dipahat dalam aksara kuno yang beruntung bisa ia terjemahkan:

1. Sembahlah Sang Dewa.
2. Pujilah Sang Dewa.
3. Buktikan Kesetiaanmu.
Barangsiapa yang melanggar titah ini, takkan ada yang pulang dalam keadaan bernyawa.

"Sembahlah Sang Dewa..." gumam Jin-woo dengan napas tersengal-sengal. "Semuanya, tunduk dan bersujudlah di hadapan patung dewa raksasa itu!"

Sebagian Hunter ragu, namun Song Chi-yul dan Ju-hee segera mengikuti instruksi Jin-woo. Mereka menempelkan dahi mereka ke lantai batu yang dingin. Begitu kepala mereka bersujud rendah, sinar maut dari mata patung dewa mendadak padam.

Patung itu berhenti membakar. Sebaliknya, senyum mengerikan perlahan terukir di wajah batu sang dewa. Senyum seringai yang membuat siapa pun merasa jiwanya tercabik.

Ujian kedua dan ketiga segera menyusul. Patung-patung musisi batu mulai memainkan alat musik mereka, memaksa para Hunter berlari di bawah bayang-bayang kematian. Satu per satu anggota tim tewas mengenaskan terinjak dan tertebas.

Ketika mezbah api penyucian dinyalakan di tengah ruangan, hanya tersisa beberapa orang. Waktu penghakiman tiba: agar pintu keluar terbuka, satu orang harus tetap berada di atas mezbah sebagai tumbal pengorbanan.

Song Chi-yul yang telah kehilangan satu tangannya hendak mengajukan diri, namun Jin-woo menahannya. Kaki Jin-woo telah putus tertebas oleh patung prajurit.

"Tuan Song... bawalah Ju-hee keluar dari sini," bisik Jin-woo dengan bibir pucat pasi berlumuran darah. "Biar saya yang menahan pintu ini. Saya tidak bisa berlari lagi."

Dengan derai air mata dan penyesalan mendalam, para penyintas melangkah keluar gerbang. Pintu gerbang perlahan menutup kembali, meninggalkan Sung Jin-woo sendirian di atas mezbah batu yang dikepung puluhan patung raksasa berdarah dingin.

Tombak-tombak batu tajam diangkat tinggi-tinggi, siap menusuk jantungnya.

Apakah hidupku akan berakhir seperti ini? batin Jin-woo dalam keputusasaan yang sunyi. Aku hanya ingin hidup... Aku hanya ingin merawat ibuku dan melihat adikku bahagia... Jika saja aku diberi satu kesempatan lagi...!

Tepat saat ujung tombak menembus dadanya, waktu di seluruh dunia seolah membeku.

Tringgg!
Sebuah suara bel digital yang jernih berbunyi di dalam benak kepalanya.

[SELAMAT! ANDA TELAH MEMENUHI SELURUH SYARAT 'QUEST RAHASIA: KEBERANIAN YANG LEMAH'.]
[ANDA TELAH TERPILIH MENJADI 'PLAYER'. APAKAH ANDA MENERIMA?]
[JIKA ANDA MENOLAK, JANTUNG ANDA AKAN BERHENTI DALAM 0.02 DETIK.]

Jin-woo menatap layar transparan berwarna biru neon yang melayang di hadapan wajahnya dengan sisa kesadarannya.

"Aku... aku menerima..."`
      },
      {
        ch: 3,
        title: "Bab 3: Quest Harian dan Kelahiran Sang Pemain",
        text: `Aroma obat antiseptik dan semilir angin lembut menyambut kesadaran Jin-woo.

Ketika membuka mata, ia mendapati dirinya terbaring di atas ranjang rumah sakit yang bersih di pusat kota Seoul. Dua agen dari Asosiasi Hunter Korea berpakaian jas formal duduk di samping tempat tidurnya dengan raut wajah heran bercampur tak percaya.

"Tuan Sung Jin-woo, Anda tidak sadarkan diri selama tiga hari," kata salah seorang agen. "Tim evakuasi tingkat tinggi menemukan Anda terbaring sendirian di kuil itu. Keanehannya adalah... seluruh tubuh Anda utuh tanpa luka sedikit pun, bahkan kaki Anda yang dilaporkan putus telah beregenerasi sempurna!"

Setelah melalui pemeriksaan kristal mana yang menunjukkan kekuatan Jin-woo tetap di Rank-E (tanpa tanda-tanda Re-Awakening), para agen itu pergi dengan penuh tanda tanya.

Begitu pintu kamar tertutup rapat, Jin-woo menghela napas. Di sudut ruang pandang matanya, sebuah kotak pesan bercahaya keemasan berkedip tanpa henti:

[KOTAK MASUK (1)]
[ANDA MEMILIKI QUEST HARIAN YANG BELUM DISELESAIKAN: PERSIAPAN MENJADI KUAT]

Jin-woo menyentuh udara di depannya, dan jendela status transparan langsung terbuka seketika:

=== JENDELA STATUS ===
Nama: Sung Jin-woo
Level: 1
Kelas: Belum Ditentukan
Gelar: Belum Ada
HP: 100 / 100 | MP: 10 / 10
Kelelahan: 0

[Atribut]
Kekuatan: 10 | Kelincahan: 10
Kecerdasan: 10 | Daya Tahan: 10
Indera: 10
(Poin Atribut Tersedia: 0)
=======================

[QUEST HARIAN: PERSIAPAN MENJADI KUAT]
- Push-up: 0 / 100 kali
- Sit-up: 0 / 100 kali
- Squat: 0 / 100 kali
- Lari: 0 / 10 km
*Peringatan: Jika quest tidak diselesaikan sebelum tengah malam, Penalti Quest akan diberlakukan.*

Awalnya Jin-woo menganggapnya halusinasi pascatrauma. Namun ketika jam dinding berdentang tepat pukul 24:00, ruang rumah sakit berguncang hebat dan lantai retak terbuka. Jin-woo tersedot ke dalam 'Zona Hukuman' berupa gurun pasir tandus raksasa di mana cacing tanah raksasa seukuran kereta api mengejarnya tanpa henti selama empat jam penuh!

Sejak malam itu, Jin-woo paham: ini bukan mimpi ataupun lelucon.

Dunia ini telah memberinya kesempatan kedua. Sebuah permainan di mana hanya dia seorang yang bisa naik level, melipatgandakan kekuatan, dan melampaui batas kemampuan manusia biasa.

"Mulai hari ini..." gumam Jin-woo sambil tersenyum tipis di bawah rintik hujan malam. "...aku yang akan memegang kendali atas takdirku sendiri."`
      }
    ]
  },
  {
    id: "harrypotter",
    title: "Harry Potter dan Batu Bertuah",
    author: "J.K. Rowling",
    genre: "Magic Fantasy",
    year: "1997",
    status: "Tamat",
    cover: "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=360&q=80",
    gradient: ["#1e40af", "#0369a1"],
    synopsis: "Harry Potter tumbuh sebagai anak yatim piatu yang tertindas di bawah lemari sempit keluarga Dursley di Privet Drive Number 4. Pada ulang tahunnya yang ke-11, seorang raksasa bernama Rubeus Hagrid datang membawa surat penerimaan dari Sekolah Sihir Hogwarts. Di sana, Harry menemukan kebenaran tentang orang tuanya, dunia sihir yang menakjubkan, dan ancaman dari Pangeran Kegelapan Voldemort.",
    chapters: [
      {
        ch: 1,
        title: "Bab 1: Anak Lelaki yang Bertahan Hidup",
        text: `Mr. dan Mrs. Dursley dari Privet Drive Nomor 4 dengan bangga selalu menyatakan bahwa mereka adalah orang-orang yang sangat normal, terima kasih banyak.

Mereka adalah orang-orang terakhir di muka bumi yang sudi dikaitkan dengan hal-hal aneh atau misterius, sebab mereka menganggap omong kosong semacam itu sama sekali tidak berguna. Mr. Dursley adalah direktur perusahaan pembuat bor bernama Grunnings. Orangnya bertubuh besar dan gemuk, lehernya nyaris tak kelihatan, dengan kumis walrus yang sangat lebat. Sementara Mrs. Dursley bertubuh kurus dan pirang, memiliki leher dua kali lipat lebih panjang dari manusia biasa, yang teramat berguna baginya untuk mengintip kebun para tetangga.

Keluarga Dursley memiliki seorang putra kecil bernama Dudley, dan menurut pandangan mereka, tidak ada anak laki-laki yang lebih sempurna di seluruh jagat raya selain Dudley.

Namun, keluarga Dursley menyimpan sebuah rahasia gelap yang paling mereka takuti. Nyonya Potter, adik kandung Mrs. Dursley, adalah seorang wanita yang mereka anggap "tidak beres". Sudah bertahun-tahun Mrs. Dursley pura-pura tidak memiliki adik, karena adik dan suaminya yang tak berguna itu sama sekali tidak sesuai dengan martabat keluarga Dursley.

Pada suatu Selasa yang suram dan kelabu di awal November, keanehan-keanehan mulai bermunculan di sekitar kota London.

Burung-burung hantu yang biasanya terbang di malam hari tampak melesat melintasi langit siang bolong. Orang-orang berpakaian jubah aneh berwarna hijau zamrud dan ungu berkelompok di sudut-sudut jalan sambil berbisik gembira.

Ketika malam turun di Privet Drive, lampu jalan padam satu per satu oleh alat pemadam cahaya antik yang dipegang oleh seorang lelaki tua berjanggut perak panjang bernama Albus Dumbledore.

Bersama Profesor McGonagall yang menyamar sebagai kucing loreng dan seorang raksasa berambut awut-awutan bernama Rubeus Hagrid yang mengendarai sepeda motor terbang raksasa milik Sirius Black, mereka meletakkan seonggok selimut tebal di depan teras pintu Nomor 4.

Di dalam selimut itu terbaring seorang bayi laki-laki yang sedang tertidur lelap. Di balik poni rambut hitamnya yang lebat, tampak guratan luka parut berbentuk sambaran petir yang masih kemerahan.

"Semoga beruntung, Harry," bisik Dumbledore penuh kehangatan seraya berbalik melangkah ke dalam kegelapan malam.`
      },
      {
        ch: 2,
        title: "Bab 2: Kaca Kebun Binatang yang Lenyap",
        text: `Hampir sepuluh tahun telah berlalu sejak keluarga Dursley terbangun dan menemukan keponakan mereka di depan pintu rumah.

Privet Drive hampir tidak berubah sedikit pun. Foto-foto di atas perapian ruang tamu menampilkan seorang bocah laki-laki pirang gemuk yang sedang mengendarai sepeda pertamanya, berada di korsel pasar malam, dan bermain komputer bersama ayahnya. Tak ada satu pun jejak foto yang menunjukkan bahwa ada anak lain yang tinggal di rumah itu.

Namun Harry Potter ada di sana, tinggal di dalam lemari sempit gelap di bawah tangga yang penuh jaring laba-laba.

Harry bertubuh kecil dan kurus untuk anak seusianya, dengan mata hijau cemerlang warisan ibunya dan kacamata bulat yang selalu direkatkan selotip karena sering dipukul oleh Dudley.

Pada hari ulang tahun Dudley yang ke-11, keluarga Dursley terpaksa membawa Harry ikut serta ke Kebun Binatang London karena Mrs. Figg, tetangga yang biasa mengasuhnya, patah kaki.

Di paviliun reptil yang sejuk dan temaram, Harry berdiri terpaku di depan sebuah kandang kaca raksasa berisi ular sanca boa pembelit asal Brasil. Ular raksasa itu tampak tertidur malas, mengabaikan ketukan kasar tangan Dudley.

Ketika Dudley pergi dengan rasa bosan, Harry mendekati kaca dan berbisik pelan, "Pasti membosankan sekali ya, terkurung di sini sepanjang hari..."

Di luar dugaan, ular raksasa itu perlahan membuka matanya, menatap lurus ke arah Harry, dan mengedipkan sebelah matanya!

Ular itu mengangguk ke arah Harry seolah mengerti setiap perkataannya. Ketika Harry bertanya apakah ia merindukan hutan Brasil, ular itu menunjuk tulisan: Lahir di Penangkaran Kebun Binatang London.

"DUDLEY! DAD! LIHAT ULAR INI SEDANG MELAKUKAN SESUATU!" teriak Dudley tiba-tiba seraya berlari menabrak punggung Harry hingga terjatuh ke lantai.

Kemarahan menyengat dada Harry. Detik itu juga, hal ajaib terjadi: kaca tebal penutup kandang mendadak lenyap tanpa bekas!

Dudley tercebur masuk ke dalam kolam air kandang, sementara ular raksasa itu meluncur keluar dengan tenang ke lantai paviliun. Saat melewati kaki Harry, ular itu mendesis pelan:

"Terima kasssih, kawannn... Brasil, aku datanggg..."

Jeritan histeris membahana di seisi kebun binatang saat Dudley mendapati dirinya terperangkap di dalam kandang kaca yang mendadak kembali memadat utuh!`
      },
      {
        ch: 3,
        title: "Bab 3: Surat dari Tak Bertuan",
        text: `Hukuman kurungan terlama yang pernah diterima Harry dijatuhkan setelah peristiwa kaburnya ular boa tersebut.

Ketika musim panas tiba, sebuah surat misterius tiba di kotak pos Privet Drive. Amplopnya terbuat dari perkamen tebal kekuningan, tintanya hijau zamrud cemerlang, dan stempel lilin ungunya memuat lambang singa, elang, musang, dan ular mengelilingi huruf 'H' besar.

Alamat di bagian depannya tertulis dengan sangat presisi:
Mr. H. Potter
Lemari di Bawah Tangga
Privet Drive No. 4
Little Whinging, Surrey

Saat Harry hendak membukanya, Paman Vernon merampas surat itu dengan kasar. Wajah Paman Vernon berubah dari merah padam menjadi pucat kelabu laksana keju busuk.

"KAU TIDAK BOLEH MEMBACANYA!" raung Vernon seraya membakar surat itu di perapian.

Namun sejak hari itu, surat-surat yang persis sama mulai berdatangan dalam jumlah yang luar biasa. Tiga pucuk, dua belas pucuk, hingga berpuluh-puluh pucuk diselipkan di bawah pintu, di dalam botol susu, bahkan ditembakkan laksana peluru dari cerobong asap ruang tamu!

Putus asa karena diburu ribuan surat, Paman Vernon membawa seluruh keluarga mengungsi ke sebuah gubuk batu terpencil di atas karang karam di tengah laut lepas yang diterjang badai ganas.

Malam itu, 31 Juli, beberapa menit menjelang ulang tahun Harry yang ke-11. Harry berbaring di lantai gubuk yang dingin, menghitung detik demi detik di jam tangan Dudley yang menyala temaram.

Lima, empat, tiga, dua, satu... Selamat ulang tahun, Harry, bisiknya dalam hati.

BOOMMMM!

Pintu gubuk kayu yang terkunci rapat mendadak diterjang hantaman dahsyat hingga engsel besinya terlepas dan roboh ke lantai dengan suara petir mengguncang jagat!`
      }
    ]
  },
  {
    id: "laskarpelangi",
    title: "Laskar Pelangi",
    author: "Andrea Hirata",
    genre: "Drama Inspiratif",
    year: "2005",
    status: "Tamat",
    cover: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=400&q=80",
    gradient: ["#0369a1", "#0284c7"],
    synopsis: "Kisah perjuangan sepuluh anak Belitong dari keluarga buruh timah miskin yang bersekolah di SD Muhammadiyah Gantong yang nyaris roboh. Di bawah bimbingan Bu Muslimah dan Pak Harfan, anak-anak Laskar Pelangi mengarungi keterbatasan hidup dengan mimpi-mimpi besar setinggi langit.",
    chapters: [
      {
        ch: 1,
        title: "Bab 1: Sepuluh Murid Baru di Belitong",
        text: `Pagi itu, waktu masih amat pagi, tetapi kecemasan telah memuncak di halaman sebuah sekolah dasar tertua dan termiskin di Belitong.

SD Muhammadiyah Gantong berdiri di sebuah lereng bukit berpasir putih, disangga oleh kayu-kayu pohon leban yang sudah miring dimakan rayap. Jika angin laut bertiup kencang dari selatan, atap sengnya berderit laksana rintihan orang sakit gigi.

Di teras sekolah yang beralaskan tanah, seorang perempuan muda berkurung jilbab sederhana mondar-mandir dengan cemas. Dialah Bu Muslimah, seorang guru sejati yang mengajar tanpa mengharapkan sepeser pun gaji. Di sampingnya berdiri Pak Harfan Effendy Noor, kepala sekolah tua berjanggut putih yang arif dan penuh wibawa.

Hari itu adalah hari penentuan hidup dan mati sekolah miskin tersebut. Pengawas dari Departemen Pendidikan telah memberikan ultimatum tegas: jika murid baru yang mendaftar kurang dari sepuluh orang, maka SD Muhammadiyah Gantong harus ditutup selamanya.

Sembilan anak telah duduk di bangku reyot. Aku, Ikal, duduk bersama Trapani dan Kucai. Jam dinding tua di sudut ruangan telah menunjukkan pukul sebelas kurang lima menit. Kurang satu anak lagi. Hanya satu anak!

Bu Muslimah mulai berkaca-kaca. Pak Harfan tertunduk lesu bersiap menyampaikan pidato penutupan sekolah.

Tepat saat harapan nyaris punah, dari kejauhan melintasi semak belukar beluntas, tampak seorang pria tua melangkah tergesa-gesa sambil menuntun seorang anak lelaki bertubuh tambun dengan senyum polos tak berdosa.

"Pak Harfan! Jangan tutup dulu sekolahnya!" seru pria itu terengah-engah. "Ini Harun! Daftarkan anakku Harun!"

Harun, seorang anak berusia lima belas tahun dengan keterbelakangan mental ringan, tersenyum lebar memperlihatkan deretan giginya yang putih. Seluruh ruangan mendadak bersorak sorai, tangis haru Bu Muslimah pecah di pelukan ibunda Harun.

Sepuluh murid telah genap. Sekolah tertua kaum papa itu terselamatkan oleh seorang anak yang tak pernah berhenti tersenyum.`
      },
      {
        ch: 2,
        title: "Bab 2: Lintang sang Jenius Pesisir",
        text: `Di antara sepuluh anak Laskar Pelangi, ada satu nama yang selalu membuat dadaku bergetar penuh takzim: Lintang.

Lintang adalah anak seorang nelayan miskin yang tinggal di Desa Tanjong Kelumpang, ujung timur Belitong yang berbatasan langsung dengan Samudra Hindia. Setiap pagi buta, saat fajar bahkan belum menyingsing, Lintang telah mengayuh sepeda tua warisan kakeknya yang rantainya sering putus menempuh jarak sejauh 40 kilometer!

Jalan yang dilaluinya bukanlah aspal mulus, melainkan jalan setapak berpasir kuarsa, melintasi empat jembatan kayu lapuk, dan sering kali terhalang oleh buaya muara raksasa yang sedang berjemur di rawa-rawa tepian sungai.

Namun kecintaan Lintang pada ilmu pengetahuan melampaui segala ketakutan akan kematian.

Suatu hari di kelas lima, dalam perlombaan cerdas cermat tingkat kabupaten melawan sekolah elit PN Timah yang bergengsi, Lintang mendemonstrasikan kejeniusan yang membuat para juri tercengang takjub.

Soal matematika rumit mengenai hukum gravitasi Newton dan kecepatan cahaya yang bahkan membingungkan guru-guru di kota, dijawab oleh Lintang dalam hitungan detik tanpa perlu mencoret-coret kertas buram! Jari-jemarinya yang kasar berlumuran getah dan kapur tulis bergerak lincah di udara.

"Jawabannya adalah 32,8 meter per detik kuadrat, Bapak Juri!" seru Lintang mantap.

Tepuk tangan bergemuruh memecah gedung kesenian Tanjung Pandan. Seorang anak pesisir bertelanjang kaki dan berbau terasi telah membuktikan kepada dunia bahwa kemiskinan harta benda bukanlah penghalang bagi kemuliaan akal budi manusia.`
      }
    ]
  },
  {
    id: "dilan1990",
    title: "Dilan 1990: Dia Adalah Dilanku",
    author: "Pidi Baiq",
    genre: "Romance",
    year: "2014",
    status: "Tamat",
    cover: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=400&q=80",
    gradient: ["#2563eb", "#38bdf8"],
    synopsis: "Bandung, September 1990. Milea Adnan Hussain, siswi pindahan baru dari Jakarta, bertemu dengan Dilan, panglima tempur geng motor di SMA Negeri 20 Bandung yang memiliki cara unik, puitis, dan tak terduga dalam mendekati gadis pujaannya.",
    chapters: [
      {
        ch: 1,
        title: "Bab 1: Ramalan di Bawah Pohon Buah Akasia",
        text: `Milea, kamu tahu tidak? Cinta itu tidak pernah minta untuk datang, tetapi selalu tahu ke mana ia harus pulang.

Bandung pada bulan September tahun 1990 masih teramat sejuk. Pohon-pohon akasia dan jalanan berbatu di seputaran Buah Batu masih lengang dari kebisingan knalpot kendaraan bermotor. Aku pindah dari Jakarta mengikuti tugas kepindahan dinas ayahku yang seorang tentara.

Hari itu, hari kedua aku bersekolah di SMA Negeri 20 Bandung. Saat berjalan kaki menyusuri trotoar menuju gerbang sekolah, sebuah sepeda motor Honda CB 100 berwarna biru tua melambat di sampingku.

Pengendaranya seorang cowok kurus mengenakan seragam sekolah dengan kancing atas terbuka, berjaket jins belel bertuliskan tambalan bendera Amerika terbalik di punggungnya.

Cowok itu menoleh ke arahku, tersenyum ramah tanpa sedikit pun kesan kurang ajar.

"Boleh aku meramal?" tanyanya tiba-tiba dengan nada bicara yang sangat tenang.

Aku tertegun, menatapnya dengan heran. "Ramal apa?"

"Aku ramal, nanti siang kita akan bertemu lagi di kantin sekolah," katanya penuh percaya diri seraya memutar gas motornya perlahan dan melaju mendahuluiku ke gerbang sekolah.

Aku tercengang di pinggir jalan. Siapa gerangan cowok aneh tapi menyenangkan itu? Di Jakarta, aku terbiasa dikelilingi cowok-cowok parlente yang sok pamer mobil dan sok kaya. Namun cowok berjaket jins ini datang membawa ramalan yang langsung melekat di kepalaku sepanjang jam pelajaran pertama.`
      },
      {
        ch: 2,
        title: "Bab 2: Kado Buku TTS yang Sudah Diisi",
        text: `Nama cowok itu Dilan. Ia adalah panglima tempur geng motor paling ditakuti di Bandung Timur, anak seorang tentara berpangkat letnan, tetapi di sisi lain ia adalah pembaca buku puisi Chairil Anwar dan seniman kata-kata yang luar biasa cerdas.

Cara Dilan mendekatiku selalu berada di luar nalar akal sehat manusia biasa.

Ketika hari ulang tahunku tiba, teman-temanku dari Jakarta mengirimkan cokelat impor dan boneka beruang berukuran besar. Namun sore itu, seorang kurir mengetuk pintu rumahku mengantarkan sebuah bungkusan koran sederhana dari Dilan.

Di dalamnya terdapat sebuah buku Teka-Teki Silang (TTS) setebal seratus halaman.

Ketika kubuka lembaran-lembarannya, betapa terkejutnya aku mendapati bahwa seluruh kotak-kotak TTS di buku itu telah diisi rapi dengan tulisan tangan menggunakan pulpen biru!

Pada halaman pertama, terselip secarik kertas bertinta merah:

Selamat ulang tahun, Milea.
Hadiahku ini memang cuma buku TTS.
Tapi sengaja semuanya sudah kuisi sampai tamat,
supaya kamu tidak perlu pusing mengerjakannya.
Aku sayang kamu. Aku tidak mau kamu pusing.
— Dilan.

Air mataku menetes di atas lembaran TTS itu, bukan karena sedih, melainkan karena rasa hangat yang belum pernah kurasakan seumur hidupku. Dilan tidak pernah berusaha menjadi orang lain untuk memikat hatiku; ia adalah dirinya sendiri yang tulus, jenaka, dan mencintaiku dengan caranya yang teramat istimewa.`
      }
    ]
  },
  {
    id: "sherlock",
    title: "Sherlock Holmes: Skandal di Bohemia",
    author: "Sir Arthur Conan Doyle",
    genre: "Mystery",
    year: "1891",
    status: "Tamat",
    cover: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&q=80",
    gradient: ["#2563eb", "#1e3a8a"],
    synopsis: "Bagi Sherlock Holmes, dia selalu dipanggil 'Sang Wanita'. Kisah klasik di mana detektif terhebat di dunia bertemu dengan Irene Adler, satu-satunya wanita yang berhasil mengelabui kejeniusan deduksinya.",
    chapters: [
      {
        ch: 1,
        title: "Bab 1: Tamu Misterius Bertopeng",
        text: `Bagi Sherlock Holmes, dia selalu dipanggil Sang Wanita. Jarang sekali aku mendengar Holmes menyebutnya dengan nama lain. Di matanya, dia mengatasi dan mengalahkan segenap kaumnya.

Malam itu di Baker Street 221B, Holmes duduk santai dengan pipa cangklongnya seraya mengamati selembar kertas tebal merah muda yang datang tanpa nama pengirim.

"Kertas ini dibuat di Bohemia, Watson," kata Holmes sambil menerawang serat kertas ke arah lampu gas. "Dan dengar, kereta kuda baru saja berhenti di bawah. Bersiaplah, klien kita datang."

Pintu terbuka lebar, dan seorang pria bertubuh raksasa mengenakan topeng beludru hitam melangkah masuk.

"Kalian boleh memanggilku Pangeran von Kramm," ucapnya dengan aksen Jerman kental.

Holmes tersenyum dingin. "Saya lebih suka berbicara dengan Anda secara terbuka, Paduka Raja Wilhelm von Ormstein, Raja Bohemia."`
      },
      {
        ch: 2,
        title: "Bab 2: Rahasia Foto Irene Adler",
        text: `Raja Bohemia itu tersentak, mencopot topengnya dengan pasrah. "Anda memang luar biasa, Mr. Holmes! Saya dalam bahaya besar. Lima tahun lalu, saya menjalin hubungan dengan seorang penyanyi opera primadona bernama Irene Adler. Kini saya hendak menikahi putri Raja Skandinavia. Jika Irene mempublikasikan foto kami berdua, pernikahan saya hancur dan Eropa akan gempar!"

"Apakah fotonya sudah dicuri dari rumahnya?" tanya Holmes.

"Rumahnya digeledah dua kali oleh mata-mata saya. Koper-kopernya digeledah saat bepergian. Namun foto itu tak pernah ditemukan."

"Menarik sekali," gumam Holmes dengan mata berbinar penuh gairah intelektual. "Kita berhadapan dengan wanita yang memiliki kecerdasan setara dengan wajah jelitanya. Besok, Watson, petualangan kita yang sebenarnya dimulai!"`
      }
    ]
  },
  {
    id: "orv",
    title: "Omniscient Reader's Viewpoint",
    author: "Sing Shong",
    genre: "Action Fantasy",
    year: "2018",
    status: "Tamat",
    cover: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=400&q=80",
    gradient: ["#0f172a", "#0284c7"],
    synopsis: "Kim Dokja adalah satu-satunya pembaca setia web novel 'Three Ways to Survive the Apocalypse' selama 10 tahun. Tepat di hari novel itu tamat, dunia nyata berubah persis menjadi dunia novel tersebut, dan hanya Kim Dokja yang mengetahui akhir ceritanya.",
    chapters: [
      {
        ch: 1,
        title: "Prolog: Tiga Cara Bertahan Hidup di Dunia yang Hancur",
        text: `「Ada tiga cara untuk bertahan hidup di dunia yang hancur. Sekarang aku sudah lupa beberapa di antaranya. Namun, satu hal yang pasti. Bahwa engkau yang sedang membaca kata-kata ini akan selamat.」

Tepat pukul 19:00 di dalam kereta bawah tanah Jalur 3 Seoul yang padat, ponsel Kim Dokja bergetar menerima sebuah file lampiran dari penulis misterius tls123.

"Terima kasih telah membaca sampai akhir, pembaca setiaku. Sebagai hadiah, aku mengirimkan versi lengkapnya."

Belum sempat Dokja menutup aplikasi pembaca novelnya, lampu di dalam gerbong kereta tiba-tiba padam. Suara decitan rem darurat memekakkan telinga. Kereta berhenti mendadak di tengah terowongan gelap gulita.

Ting!
Seekor makhluk kecil berbulu putih dengan tanduk kecil dan sayap kelelawar muncul melayang di udara—seorang Dokkaebi.

[Layanan gratis sistem planet #8612 telah berakhir.]
[Skenario Utama #1 — Pembuktian Nilai telah dimulai!]
[Tugas: Bunuh satu makhluk hidup dalam waktu 30 menit. Hadiah: 300 Koin. Penalti kegagalan: Kematian.]

Kepanikan pecah seketika. Orang-orang berteriak, mengira itu lelucon atau terorisme, sampai kepala salah seorang penumpang yang protes meledak berkeping-keping di hadapan mereka.

Di tengah kekacauan berdarah itu, Kim Dokja menatap dingin layar biru di hadapannya. Jantungnya berdegup kencang bukan karena takut, melainkan karena ia mengenali setiap baris skenario ini. Dunia yang ia baca selama sepuluh tahun terakhir baru saja menjadi kenyataan.`
      },
      {
        ch: 2,
        title: "Bab 1: Awal dari Skenario",
        text: `Waktu terus berjalan mundur: 28 menit tersisa.

Di sudut gerbong 3807, beberapa penumpang mulai kehilangan akal sehat demi menyelamatkan nyawa mereka sendiri. Seorang pria bertubuh kekar menyeret penumpang lansia, sementara yang lain mencari benda tajam.

Kim Dokja merogoh tas kerjanya dan menggenggam sebuah kotak jaring serangga kecil yang ia temukan sebelum naik kereta—di dalamnya terdapat beberapa ekor belalang yang masih hidup.

"Makhluk hidup... tidak harus manusia," gumam Dokja tenang.

Ia meremas kotak itu tepat ketika suara teriakan dari gerbong sebelah terdengar. Sebelum kekacauan mencapai dirinya, jendela sistem berbunyi:

[Anda telah memenuhi syarat Skenario Utama #1!]
[Hadiah: 300 Koin diperoleh.]

Di saat yang sama, pintu penghubung antar gerbong terbuka paksa dengan dentuman keras. Seorang pria berjaket hitam panjang dengan bekas luka samar di wajahnya melangkah masuk dengan tatapan dingin mematikan.

Yoo Joonghyuk—sang protagonis utama dari novel yang dibaca Dokja—kini berdiri tepat di hadapannya.`
      }
    ]
  },
  {
    id: "bumi",
    title: "Bumi (Serial Dunia Paralel)",
    author: "Tere Liye",
    genre: "Fantasy",
    year: "2014",
    status: "Populer",
    cover: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=400&q=80",
    gradient: ["#059669", "#0ea5e9"],
    synopsis: "Raib, seorang remaja 15 tahun, memiliki rahasia luar biasa: ia bisa menghilang hanya dengan menutup wajahnya dengan kedua telapak tangan. Petualangannya bersama Seli dan Ali membuka pintu menuju klan Bulan, Matahari, dan Bintang.",
    chapters: [
      {
        ch: 1,
        title: "Bab 1: Gadis yang Bisa Menghilang",
        text: `Namaku Raib. Aku bukan anak yang istimewa. Setidaknya begitulah yang kupikirkan sampai usia lima belas tahun.

Sejak kecil, aku punya kebiasaan aneh: setiap kali aku merasa malu, panik, atau menutup wajahku dengan kedua telapak tangan, tubuhku lenyap begitu saja. Tidak ada yang bisa melihatku, bahkan cermin di kamarku sendiri hanya memantulkan dinding kosong di belakangku.

Awalnya kuanggap itu hanya imajinasi masa kecil. Namun suatu malam yang hujan deras, seekor kucing hitam bermata biru menyala muncul di depan jendela kamarku.

"Kau sudah cukup besar untuk tahu siapa dirimu sebenarnya, Raib," suara berat namun tenang terdengar langsung di dalam kepalaku.

Keesokan harinya di sekolah, peristiwa yang tak kalah gila terjadi. Saat tiang listrik di halaman sekolah hampir menimpa diriku dan teman sebangkuku, Seli, secara refleks Seli mengulurkan tangannya dan memancarkan petir biru menyilaukan yang menahan tiang besi tersebut!

Di sudut lapangan, Ali—si jenius biang kerok kelas kami—menatap kejadian itu dengan mata terbelalak penuh antusiasme.`
      }
    ]
  },
  {
    id: "lautbercerita",
    title: "Laut Bercerita",
    author: "Leila S. Chudori",
    genre: "Drama Sejarah",
    year: "2017",
    status: "Tamat",
    cover: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&q=80",
    gradient: ["#1e3a8a", "#0284c7"],
    synopsis: "Kisah persahabatan, cinta, keluarga, dan pengorbanan para aktivis mahasiswa tahun 1998. Biru Laut diculik dan ditenggelamkan di dasar lautan, namun kisahnya terus hidup melalui keluarganya yang tak pernah berhenti mencari.",
    chapters: [
      {
        ch: 1,
        title: "Bab 1: Dasar Laut Jakarta, 1998",
        text: `Mati adalah sebuah kepastian, tetapi tenggelam di dasar laut dengan kaki terikat pemberat besi adalah sunyi yang tak pernah kubayangkan.

Namaku Biru Laut. Aku adalah mahasiswa Sastra Inggris di Yogyakarta yang mencintai puisi, buku-buku Pramoedya, dan aroma masakan tengkleng buatan ibuku setiap hari Minggu.

Di bawah permukaan laut yang gelap dan dingin ini, gelembung-gelembung udara terakhirku perlahan naik menuju cahaya rembulan yang samar. Tubuhku melayang di antara karang dan arus pasang, namun ingatanku masih sangat jernih—tentang rumah kecil di Ciputat, tentang suara tawa Asmara Jati adikku, dan tentang Anjani yang selalu menungguku pulang dengan lukisan-lukisannya.

"Mas Laut pasti pulang," bisik mereka yang menungguku di daratan, menyiapkan sepiring makan malam hangat dengan satu kursi kosong yang tak pernah disentuh.`
      }
    ]
  }
];

/* =========================================================
 * LOAD 186+ NOVEL TERKENAL DARI src/data/tebaknovel.json
 * ========================================================= */
const GRADIENTS = [
  ["#1d4ed8", "#0284c7"],
  ["#7c3aed", "#4f46e5"],
  ["#059669", "#0d9488"],
  ["#db2777", "#e11d48"],
  ["#d97706", "#ea580c"],
  ["#2563eb", "#1e3a8a"],
];

function parseAuthorFromSoal(soal) {
  const m = String(soal || "").match(/(?:karya|oleh|tulisan)\s+([A-Z][^,.;()]+?)(?=\s+(?:tentang|yang|mengisahkan|berlatar|berfokus|berjudul|di|dari)|[,.;()]|$)/i);
  return m ? m[1].trim() : "Penulis Populer";
}

function guessGenre(soal) {
  const s = String(soal || "").toLowerCase();
  if (/romantis|cinta|perjodohan|sma|kekasih|nikah/.test(s)) return "Romance";
  if (/detektif|misteri|pembunuhan|hilang|teror|horor/.test(s)) return "Mystery";
  if (/fantasi|sihir|dunia paralel|naga|kerajaan/.test(s)) return "Fantasy";
  if (/sejarah|perjuangan|orde baru|aktivis|perang/.test(s)) return "Drama Sejarah";
  return "Fiksi Populer";
}

function loadTebakNovels() {
  try {
    const jsonPath = path.resolve(__novelDir, "../../src/data/tebaknovel.json");
    if (!fs.existsSync(jsonPath)) return [];
    const raw = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
    const existingTitles = new Set(FAMOUS_NOVELS.map((n) => n.title.toLowerCase()));
    const list = [];
    for (let i = 0; i < raw.length; i++) {
      const item = raw[i];
      const title = String(item?.jawaban || "").trim();
      const soal = String(item?.soal || "").trim();
      if (!title || existingTitles.has(title.toLowerCase())) continue;
      existingTitles.add(title.toLowerCase());
      list.push({
        id: "tn_" + i,
        title,
        author: parseAuthorFromSoal(soal),
        genre: guessGenre(soal),
        year: "Populer",
        status: "Populer",
        gradient: GRADIENTS[i % GRADIENTS.length],
        synopsis: soal.length > 140 ? soal.slice(0, 140) + "..." : soal,
        isCatalogOnly: true,
      });
    }
    return list;
  } catch {
    return [];
  }
}

const TEBAK_NOVELS = loadTebakNovels();

/* =========================================================
 * API FRAMEWORK — SEARCH NOVELS FROM INTERNET (Open Library + Google Books)
 * Semua hasil API dikirim via chat text, bukan webview (agar payload aman)
 * ========================================================= */

/**
 * Search novels from Open Library API
 * @param {string} query - Search query
 * @returns {Promise<Array>} Array of book results
 */
async function searchOpenLibrary(query) {
  try {
    const url = `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=8&fields=key,title,author_name,cover_i,first_publish_year,subject,number_of_pages_median,language`;
    const res = await fetch(url, { signal: AbortSignal.timeout(10000) });
    if (!res.ok) return [];
    const data = await res.json();
    return (data.docs || []).map((doc) => ({
      source: "OpenLibrary",
      id: doc.key?.replace("/works/", "") || "",
      title: doc.title || "Untitled",
      author: (doc.author_name || []).slice(0, 2).join(", ") || "Unknown",
      year: doc.first_publish_year || "-",
      pages: doc.number_of_pages_median || "-",
      subjects: (doc.subject || []).slice(0, 4).join(", ") || "-",
      cover: doc.cover_i ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg` : null,
      link: doc.key ? `https://openlibrary.org${doc.key}` : null,
    }));
  } catch (e) {
    console.error("[novel-api] OpenLibrary error:", e.message);
    return [];
  }
}

/**
 * Search novels from Google Books API
 * @param {string} query - Search query
 * @returns {Promise<Array>} Array of book results
 */
async function searchGoogleBooks(query) {
  try {
    const url = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}&maxResults=8&printType=books`;
    const res = await fetch(url, { signal: AbortSignal.timeout(10000) });
    if (!res.ok) return [];
    const data = await res.json();
    return (data.items || []).map((item) => {
      const v = item.volumeInfo || {};
      return {
        source: "GoogleBooks",
        id: item.id || "",
        title: v.title || "Untitled",
        author: (v.authors || []).slice(0, 2).join(", ") || "Unknown",
        year: (v.publishedDate || "-").split("-")[0],
        pages: v.pageCount || "-",
        subjects: (v.categories || []).slice(0, 4).join(", ") || "-",
        cover: v.imageLinks?.thumbnail?.replace("http://", "https://") || null,
        description: v.description ? v.description.slice(0, 300) : null,
        link: v.infoLink || null,
      };
    });
  } catch (e) {
    console.error("[novel-api] GoogleBooks error:", e.message);
    return [];
  }
}

/* =========================================================
 * LIVE SCRAPER: NOVELRINGAN.COM & ARCHIVE.ORG
 * ========================================================= */
const SCRAPE_HEADERS = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124.0.0.0 Safari/537.36",
  "Accept-Language": "id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7",
};
const SCRAPED_CACHE = new Map();

async function scrapeNovelRinganSearch(query) {
  try {
    const url = `https://novelringan.com/?s=${encodeURIComponent(query)}`;
    const res = await axios.get(url, { timeout: 10000, headers: SCRAPE_HEADERS });
    const $ = cheerio.load(res.data);
    const items = [];
    $(".listupd .bs, article.post, .bsx").each((i, el) => {
      const a = $(el).find("a").first();
      const title = (a.attr("title") || $(el).find("h2, h3, .tt").text() || a.text() || "").trim();
      const href = a.attr("href");
      const img = $(el).find("img").attr("src") || $(el).find("img").attr("data-src") || null;
      if (title && href && !items.find((x) => x.link === href)) {
        const id = `nr${items.length + 1}`;
        const entry = {
          source: "NovelRingan",
          id,
          title: title.replace(/\s*Bahasa Indonesia$/i, "").trim(),
          author: "Light/Web Novel ID",
          year: "Live",
          pages: "Full Bab",
          subjects: "Web Novel",
          cover: img,
          link: href,
        };
        SCRAPED_CACHE.set(id, entry);
        items.push(entry);
      }
    });
    return items.slice(0, 8);
  } catch (e) {
    console.error("[novel-scraper] NovelRingan search error:", e.message);
    return [];
  }
}

async function scrapeNovelRinganDetail(url) {
  try {
    const res = await axios.get(url, { timeout: 10000, headers: SCRAPE_HEADERS });
    const $ = cheerio.load(res.data);
    const title = ($("h1.entry-title, h1").first().text() || "Untitled").replace(/\s*Bahasa Indonesia$/i, "").trim();
    const cover = $(".thumb img, .seriestucon img, .wp-post-image").first().attr("src") || null;
    const synopsis = ($(".entry-content p, .sinopsis, .desc p").map((i, el) => $(el).text().trim()).get().join("\n") || "-").trim();
    const genres = $(".genxed a, .genre-info a").map((i, el) => $(el).text().trim()).get().slice(0, 3).join(", ") || "Web Novel";

    const rawChs = [];
    $(".eplister li a, .bxcl ul li a, .chapter-list a").each((i, el) => {
      const chHref = $(el).attr("href");
      const chNum = $(el).find(".epl-num").text().trim();
      const chTitle = ($(el).find(".epl-title").text().trim() || $(el).text().trim() || `Bab ${i + 1}`).replace(/\s+/g, " ");
      if (chHref && !rawChs.find((x) => x.url === chHref)) {
        rawChs.push({ num: chNum, title: chTitle, url: chHref });
      }
    });

    // Reverse so Chapter 1 is first
    const chapters = rawChs.reverse().map((c, idx) => ({
      ch: idx + 1,
      title: c.title,
      url: c.url,
    }));

    return { title, author: "NovelRingan", genre: genres, status: "Ongoing/Tamat", cover, synopsis, chapters, link: url };
  } catch (e) {
    console.error("[novel-scraper] NovelRingan detail error:", e.message);
    return null;
  }
}

async function scrapeNovelRinganChapter(url) {
  try {
    const res = await axios.get(url, { timeout: 12000, headers: SCRAPE_HEADERS });
    const $ = cheerio.load(res.data);
    const contentEl = $(".epcontent, #readerarea, .entry-content").first();
    contentEl.find("script, style, ins, .ads, .code-block, .ai-viewport-1, .ai-viewport-2").remove();
    const paras = contentEl.find("p").map((i, el) => $(el).text().trim()).get().filter((t) => t.length > 0 && !t.includes("atOptions"));
    const text = paras.length > 2 ? paras.join("\n\n") : contentEl.text().replace(/\n{3,}/g, "\n\n").trim();
    return text || null;
  } catch (e) {
    console.error("[novel-scraper] NovelRingan chapter error:", e.message);
    return null;
  }
}

async function searchArchiveOrg(query) {
  try {
    const url = `https://archive.org/advancedsearch.php?q=${encodeURIComponent(query)}+AND+mediatype:texts&fl[]=identifier,title,creator,year&rows=5&output=json`;
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return [];
    const data = await res.json();
    return (data.response?.docs || []).map((doc) => ({
      source: "Archive.org",
      id: doc.identifier || "",
      title: doc.title || "Untitled",
      author: Array.isArray(doc.creator) ? doc.creator.slice(0, 2).join(", ") : (doc.creator || "Unknown"),
      year: doc.year || "-",
      pages: "Full Text",
      subjects: "Archive.org",
      cover: doc.identifier ? `https://archive.org/services/img/${doc.identifier}` : null,
      link: doc.identifier ? `https://archive.org/details/${doc.identifier}` : null,
    }));
  } catch (e) {
    console.error("[novel-api] Archive.org error:", e.message);
    return [];
  }
}

/**
 * Get detailed book info from Open Library
 * @param {string} workId - Open Library work ID (e.g. "OL45804W")
 * @returns {Promise<Object|null>}
 */
async function getOpenLibraryDetail(workId) {
  try {
    const cleanId = workId.startsWith("OL") ? workId : `OL${workId}W`;
    const url = `https://openlibrary.org/works/${cleanId}.json`;
    const res = await fetch(url, { signal: AbortSignal.timeout(10000) });
    if (!res.ok) return null;
    const data = await res.json();
    return {
      title: data.title || "Untitled",
      description: typeof data.description === "string" ? data.description : data.description?.value || "-",
      subjects: (data.subjects || []).slice(0, 8).join(", ") || "-",
      covers: (data.covers || []).slice(0, 1).map((id) => `https://covers.openlibrary.org/b/id/${id}-L.jpg`),
      link: `https://openlibrary.org/works/${cleanId}`,
    };
  } catch (e) {
    console.error("[novel-api] OpenLibrary detail error:", e.message);
    return null;
  }
}

/**
 * Get detailed book info from Google Books
 * @param {string} volumeId - Google Books volume ID
 * @returns {Promise<Object|null>}
 */
async function getGoogleBooksDetail(volumeId) {
  try {
    const url = `https://www.googleapis.com/books/v1/volumes/${encodeURIComponent(volumeId)}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(10000) });
    if (!res.ok) return null;
    const data = await res.json();
    const v = data.volumeInfo || {};
    return {
      title: v.title || "Untitled",
      subtitle: v.subtitle || "",
      authors: (v.authors || []).join(", ") || "Unknown",
      publisher: v.publisher || "-",
      publishedDate: v.publishedDate || "-",
      description: v.description ? v.description.replace(/<[^>]+>/g, "").slice(0, 600) : "-",
      pages: v.pageCount || "-",
      categories: (v.categories || []).join(", ") || "-",
      language: v.language || "-",
      cover: v.imageLinks?.large || v.imageLinks?.medium || v.imageLinks?.thumbnail || null,
      link: v.infoLink || null,
      previewLink: v.previewLink || null,
    };
  } catch (e) {
    console.error("[novel-api] GoogleBooks detail error:", e.message);
    return null;
  }
}

/* =========================================================
 * SVG ICONS SPRITE (NOL EMOJI DALAM TOMBOL / ICON VECTOR)
 * Tanpa bintang & tanpa ikon mata (view)
 * ========================================================= */
const SVG_SPRITE = `<svg xmlns="http://www.w3.org/2000/svg" style="display:none">
<symbol id="f-book" viewBox="0 0 24 24"><path fill="currentColor" d="M18 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 4h5v8l-2.5-1.5L6 12V4z"/></symbol>
<symbol id="f-house" viewBox="0 0 24 24"><path fill="currentColor" d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></symbol>
<symbol id="f-bookmark" viewBox="0 0 24 24"><path fill="currentColor" d="M17 3H7c-1.1 0-2 .9-2 2v16l7-3 7 3V5c0-1.1-.9-2-2-2z"/></symbol>
<symbol id="f-search" viewBox="0 0 24 24"><path fill="currentColor" d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></symbol>
<symbol id="f-arrow-left" viewBox="0 0 24 24"><path fill="currentColor" d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></symbol>
<symbol id="f-arrow-right" viewBox="0 0 24 24"><path fill="currentColor" d="M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8z"/></symbol>
<symbol id="f-sun" viewBox="0 0 24 24"><path fill="currentColor" d="M12 7c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zM2 13h2c.55 0 1-.45 1-1s-.45-1-1-1H2c-.55 0-1 .45-1 1s.45 1 1 1zm18 0h2c.55 0 1-.45 1-1s-.45-1-1-1h-2c-.55 0-1 .45-1 1s.45 1 1 1zM11 2v2c0 .55.45 1 1 1s1-.45 1-1V2c0-.55-.45-1-1-1s-1 .45-1 1zm0 18v2c0 .55.45 1 1 1s1-.45 1-1v-2c0-.55-.45-1-1-1s-1 .45-1 1z"/></symbol>
<symbol id="f-play" viewBox="0 0 24 24"><path fill="currentColor" d="M8 5v14l11-7z"/></symbol>
<symbol id="f-check" viewBox="0 0 24 24"><path fill="currentColor" d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></symbol>
</svg>`;

/* =========================================================
 * COMPACT DARK AMOLED CSS — ESTETIK PROFESIONAL MODERN BIRU
 * Sapphire & Cyan Electric Glow, Glassmorphism & Sleek UI
 * ========================================================= */
const CARD_CSS = `
:root{--bg:#030712;--card:#070f23;--line:rgba(56,189,248,.16);--line-active:rgba(56,189,248,.35);--ink:#f8fafc;--muted:#94a3b8;--blue:#2563eb;--cyan:#38bdf8;--sky:#7dd3fc;--sys:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;--reader-bg:#020617;--reader-ink:#f1f5f9;--reader-size:14px;--reader-line:1.85}
*{margin:0;padding:0;box-sizing:border-box;-webkit-tap-highlight-color:transparent}
html,body{background:transparent;color:var(--ink);font-family:var(--sys);-webkit-font-smoothing:antialiased;margin:0;padding:0}
.wrap{display:flex;justify-content:center;padding:4px}
.app{width:100%;max-width:440px;border-radius:20px;background:var(--bg);border:1px solid var(--line);box-shadow:0 16px 40px rgba(0,0,0,.85),0 0 30px rgba(2,132,199,.12);overflow:hidden;position:relative}
#content{min-height:280px}
.fi{width:1em;height:1em;fill:currentColor;flex:none;vertical-align:-.14em;display:inline-block;pointer-events:none}
.tp{cursor:pointer;transition:transform .12s,opacity .12s,box-shadow .12s;user-select:none;-webkit-user-select:none}
.tp:active{transform:scale(.97);opacity:.85}

/* TOPBAR */
.topbar{flex-shrink:0;display:flex;align-items:center;justify-content:space-between;padding:10px 14px;background:linear-gradient(180deg,#0a1532 0%,#050a18 100%);border-bottom:1px solid var(--line);box-shadow:0 4px 18px rgba(0,0,0,.5);gap:8px}
.brand{font-size:13.5px;font-weight:900;letter-spacing:1px;background:linear-gradient(90deg,#60a5fa 0%,#38bdf8 55%,#bae6fd 100%);-webkit-background-clip:text;background-clip:text;color:transparent;display:flex;align-items:center;gap:7px}
.brand-tag{font-size:8.5px;font-weight:800;padding:2px 8px;border-radius:99px;background:rgba(56,189,248,.12);border:1px solid rgba(56,189,248,.32);color:var(--sky);letter-spacing:.6px}
.btn-icon{width:32px;height:32px;border-radius:10px;border:1px solid var(--line);background:rgba(15,23,42,.7);color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:border-color .15s}
.btn-icon:hover{border-color:var(--cyan)}
.btn-icon .fi{width:15px;height:15px}

/* SEARCH & GENRE PILLS */
.search-row{padding:8px 12px 2px}
.search-box{display:flex;align-items:center;background:rgba(10,19,42,.7);border:1px solid var(--line);border-radius:12px;padding:0 10px;height:36px;gap:8px}
.search-box input{flex:1;background:transparent;border:none;outline:none;color:#fff;font-size:11.5px}
.search-box input::placeholder{color:#64748b}
.genre-row{display:flex;gap:6px;overflow-x:auto;padding:8px 12px;scrollbar-width:none}
.genre-row::-webkit-scrollbar{display:none}
.pill{font-size:10px;font-weight:700;padding:4px 11px;border-radius:99px;background:rgba(15,23,42,.8);border:1px solid var(--line);white-space:nowrap;color:var(--muted);transition:all .15s}
.pill.active{background:linear-gradient(135deg,#0284c7 0%,#38bdf8 100%);color:#030712;font-weight:800;border-color:transparent;box-shadow:0 3px 12px rgba(56,189,248,.4)}

/* HERO BANNER ESTETIK BIRU */
.hero{position:relative;margin:4px 12px 10px;padding:13px;border-radius:18px;background:linear-gradient(135deg,#0c1d42 0%,#061126 60%,#020617 100%);border:1px solid rgba(56,189,248,.28);box-shadow:0 10px 28px rgba(2,132,199,.22),inset 0 1px 0 rgba(255,255,255,.08);overflow:hidden}
.hero-content{display:flex;gap:12px;position:relative;z-index:2}
.hero-thumb-box{width:70px;height:98px;border-radius:10px;overflow:hidden;position:relative;flex-shrink:0;box-shadow:0 6px 18px rgba(0,0,0,.7);border:1px solid rgba(56,189,248,.35);background:#07122b}
.hero-cover{width:100%;height:100%;object-fit:cover;display:block;position:relative;z-index:2}
.hero-fallback{position:absolute;inset:0;z-index:1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:4px;text-align:center;color:#fff;font-size:9px;font-weight:800}
.hero-meta{flex:1;min-width:0}
.hero-tag{font-size:8.5px;font-weight:800;color:var(--cyan);letter-spacing:1px;text-transform:uppercase}
.hero-title{font-size:13.5px;font-weight:800;color:#fff;margin:3px 0 2px;line-height:1.22;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.hero-author{font-size:10px;color:#94a3b8;margin-bottom:8px}
.hero-btn{display:inline-flex;align-items:center;gap:5px;padding:6px 12px;border-radius:9px;background:linear-gradient(90deg,#0284c7,#38bdf8);color:#020617;font-size:10.5px;font-weight:900;border:none;box-shadow:0 3px 12px rgba(56,189,248,.35)}

.section-title{font-size:11px;font-weight:800;letter-spacing:.8px;text-transform:uppercase;color:var(--muted);padding:0 12px 7px;display:flex;justify-content:space-between;align-items:center}
.section-title span{color:var(--cyan)}

/* GRID NOVEL & IMAGE MODERN BIRU */
.novel-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;padding:0 12px 14px}
.novel-card{background:linear-gradient(180deg,#09142b 0%,#040a17 100%);border:1px solid var(--line);border-radius:15px;overflow:hidden;box-shadow:0 6px 18px rgba(0,0,0,.6);display:flex;flex-direction:column;transition:border-color .15s}
.novel-card:hover{border-color:var(--line-active)}
.thumb-wrap{width:100%;height:112px;position:relative;overflow:hidden;background:#07122b;border-bottom:1px solid var(--line)}
.card-thumb{width:100%;height:100%;object-fit:cover;display:block;position:relative;z-index:2}
.thumb-fallback{position:absolute;inset:0;z-index:1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:6px;text-align:center;color:#fff;gap:4px}
.fb-icon{font-size:20px}
.fb-title{font-size:9.5px;font-weight:800;line-height:1.2;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.card-info{padding:9px 10px;flex:1;display:flex;flex-direction:column}
.card-genre{font-size:8.5px;font-weight:800;color:var(--cyan);text-transform:uppercase;letter-spacing:.5px}
.card-title{font-size:11.5px;font-weight:800;color:#fff;margin:3px 0 2px;line-height:1.28;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.card-author{font-size:9.5px;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-bottom:8px}
.card-meta-row{display:flex;justify-content:space-between;align-items:center;margin-top:auto;font-size:9.5px}
.badge-ch{color:var(--sky);font-weight:700}
.badge-status{background:rgba(56,189,248,.12);border:1px solid rgba(56,189,248,.25);color:var(--cyan);padding:1.5px 6px;border-radius:5px;font-weight:700}

/* DETAIL VIEW */
.detail-view{padding:13px}
.detail-header{display:flex;gap:13px;margin-bottom:13px}
.detail-thumb-box{width:86px;height:124px;border-radius:12px;overflow:hidden;position:relative;flex-shrink:0;box-shadow:0 8px 24px rgba(2,132,199,.3);border:1px solid rgba(56,189,248,.35);background:#07122b}
.detail-cover{width:100%;height:100%;object-fit:cover;display:block;position:relative;z-index:2}
.detail-meta{flex:1;min-width:0}
.detail-title{font-size:14.5px;font-weight:800;color:#fff;line-height:1.28}
.detail-author{font-size:11px;color:var(--sky);margin:3px 0 7px}
.detail-badges{display:flex;gap:4px;flex-wrap:wrap;margin-bottom:9px}
.badge{font-size:9px;font-weight:700;padding:2.5px 7px;border-radius:6px;background:rgba(15,23,42,.7);color:#cbd5e1;border:1px solid var(--line)}
.badge.blue{color:#93c5fd;background:rgba(37,99,235,.18);border-color:rgba(37,99,235,.35)}
.badge.cyan{color:var(--cyan);background:rgba(56,189,248,.15);border-color:rgba(56,189,248,.35)}
.btn-read-main{width:100%;padding:10px;border-radius:11px;background:linear-gradient(90deg,#1d4ed8,#0284c7,#38bdf8);color:#020617;font-size:12px;font-weight:900;border:none;display:flex;align-items:center;justify-content:center;gap:6px;box-shadow:0 4px 18px rgba(37,99,235,.45)}
.synopsis{background:rgba(8,18,40,.65);border:1px solid var(--line);border-radius:13px;padding:11px;font-size:11px;line-height:1.6;color:#cbd5e1;margin-bottom:13px}
.chapter-list{display:flex;flex-direction:column;gap:6px}
.ch-item{display:flex;justify-content:space-between;align-items:center;padding:10px 11px;border-radius:10px;background:rgba(10,21,46,.55);border:1px solid var(--line);font-size:11px;color:#fff;font-weight:700;transition:border-color .15s}
.ch-item:hover{border-color:var(--line-active)}

/* READER VIEW */
.reader-view{background:var(--reader-bg);color:var(--reader-ink);min-height:100%;padding:13px 15px;position:relative}
.reader-toolbar{display:flex;justify-content:space-between;align-items:center;padding-bottom:9px;margin-bottom:11px;border-bottom:1px solid var(--line)}
.reader-tools{display:flex;gap:5px}
.tool-btn{background:rgba(15,23,42,.8);border:1px solid var(--line);color:#fff;border-radius:8px;padding:4px 9px;font-size:10.5px;font-weight:800;cursor:pointer;transition:border-color .15s}
.tool-btn:hover{border-color:var(--cyan)}
.ch-title-head{font-size:14px;font-weight:800;color:var(--cyan);margin-bottom:4px}
.novel-title-sub{font-size:10.5px;color:var(--muted);margin-bottom:13px}
.reader-body{font-size:var(--reader-size);line-height:var(--reader-line);word-break:break-word;white-space:pre-line;text-align:justify}
.read-more-note{margin-top:15px;padding:10px 12px;border-radius:10px;background:rgba(2,132,199,.12);border:1px solid rgba(56,189,248,.25);font-size:10px;color:#bae6fd;line-height:1.45}
.reader-nav{display:flex;gap:8px;margin-top:15px;padding-top:11px;border-top:1px solid var(--line)}
.reader-nav .nav-btn{flex:1;padding:10px;border-radius:10px;background:linear-gradient(180deg,#0a1738 0%,#050c1f 100%);border:1px solid var(--line);color:#fff;font-size:11px;font-weight:700;display:flex;align-items:center;justify-content:center;gap:6px;cursor:pointer}
.reader-nav .nav-btn:disabled{opacity:.3;pointer-events:none}
.theme-amoled{--reader-bg:#020617;--reader-ink:#f1f5f9}
.theme-dark{--reader-bg:#060f24;--reader-ink:#f8fafc}
.theme-sepia{--reader-bg:#f5eedb;--reader-ink:#1e293b}
.theme-sepia .ch-title-head{color:#0369a1}
.theme-sepia .read-more-note,.theme-white .read-more-note{color:#0f172a;background:rgba(2,132,199,.14)}
.theme-white{--reader-bg:#ffffff;--reader-ink:#0f172a}
.theme-white .ch-title-head{color:#0284c7}
.library-view{padding:13px}
.empty-state{text-align:center;padding:26px 10px;color:var(--muted);font-size:11.5px}

/* TABBAR */
.tabbar{flex-shrink:0;display:flex;border-top:1px solid var(--line);background:#030816;padding:6px 8px}
.tab{flex:1;text-align:center;padding:5px 0;font-size:9.5px;font-weight:800;color:var(--muted);border-radius:11px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:3px;transition:all .15s}
.tab .fi{width:16px;height:16px}
.tab.active{color:var(--cyan);background:rgba(56,189,248,.12)}
`;

/* =========================================================
 * CLIENT SCRIPT (RUNS INSIDE WHATSAPP WEBVIEW)
 * ========================================================= */
const CLIENT_JS = String.raw`(function(){
  'use strict';
  var D = window.__D || {};
  var novels = [];
  var currentNovel = null;
  function loadData(src){
    D = src || D || {};
    novels = (D.novels || []).concat((D.tebak || []).map(function(t, i){
      var grads = [['#1d4ed8','#0284c7'],['#7c3aed','#4f46e5'],['#059669','#0d9488'],['#db2777','#e11d48'],['#d97706','#ea580c']];
      return {
        id: 'tn_' + i,
        title: t[0],
        author: t[1] || 'Penulis Populer',
        genre: t[2] || 'Fiksi Populer',
        year: 'Populer',
        status: 'Katalog',
        cover: '',
        gradient: grads[i % grads.length],
        synopsis: t[3] || ('Novel populer karya ' + (t[1] || 'Penulis Populer') + '. Ketuk BACA LIVE untuk mengambil ringkasan & info dari API.'),
        chapters: [],
        isOnlineCatalog: true
      };
    }));
    currentNovel = novels[0] || null;
  }
  var onlineResults = [];
  var onlineQuery = '';
  var onlineLoading = false;
  var onlineSearched = false;
  var liveCache = {};
  var currentChIdx = 0;
  var currentView = D.start || 'home';
  var selectedGenre = 'Semua';
  var searchQuery = '';
  var homePage = 0;
  var PAGE_SIZE = 10;
  var readerTheme = 'theme-amoled';
  var readerFontSize = 14;

  try {
    var savedTheme = localStorage.getItem('nv_theme');
    if (savedTheme) readerTheme = savedTheme;
    var savedSize = localStorage.getItem('nv_size');
    if (savedSize) readerFontSize = parseInt(savedSize, 10);
  } catch(e){}

  var $ = function(id){ return document.getElementById(id); };
  function I(name){ return '<svg class="fi" aria-hidden="true"><use href="#f-' + name + '"/></svg>'; }
  function E(s){ return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

  function getBookmarks(){
    try { return JSON.parse(localStorage.getItem('nv_bookmarks') || '[]'); } catch(e){ return []; }
  }
  function isBookmarked(id){ return getBookmarks().indexOf(id) > -1; }
  function toggleBookmark(id){
    var b = getBookmarks();
    var idx = b.indexOf(id);
    if(idx > -1) b.splice(idx, 1);
    else b.push(id);
    try { localStorage.setItem('nv_bookmarks', JSON.stringify(b)); } catch(e){}
    render();
  }

  function getHistory(){
    try { return JSON.parse(localStorage.getItem('nv_history') || '[]'); } catch(e){ return []; }
  }
  function saveHistory(novelId, chIdx){
    var h = getHistory().filter(function(x){ return x.id !== novelId; });
    h.unshift({ id: novelId, ch: chIdx, time: Date.now() });
    if(h.length > 10) h.pop();
    try { localStorage.setItem('nv_history', JSON.stringify(h)); } catch(e){}
  }

  function renderHome(){
    var html = '';
    var hero = novels[0];
    if(!hero) return '<div class="empty-state">Memuat katalog novel...</div>';
    var heroGrad = (hero && hero.gradient) ? 'linear-gradient(135deg,' + hero.gradient[0] + ',' + hero.gradient[1] + ')' : 'linear-gradient(135deg,#4f46e5,#06b6d4)';

    html += '<div class="hero"><div class="hero-content">' +
      '<div class="hero-thumb-box" style="background:' + heroGrad + '">' +
      '<img class="hero-cover" src="' + E(hero.cover) + '" alt="' + E(hero.title) + '" referrerpolicy="no-referrer" crossorigin="anonymous" onerror="this.style.opacity=\'0\';">' +
      '<div class="hero-fallback"><span>📖</span><span>' + E(hero.title) + '</span></div>' +
      '</div>' +
      '<div class="hero-meta">' +
      '<div class="hero-tag">🌟 NOVEL PILIHAN</div>' +
      '<div class="hero-title">' + E(hero.title) + '</div>' +
      '<div class="hero-author">' + E(hero.author) + ' · ' + E(hero.status || 'Tamat') + '</div>' +
      '<button class="hero-btn tp" data-act="open" data-id="' + E(hero.id) + '">' + I('play') + ' Baca Sekarang</button>' +
      '</div></div></div>';

    html += '<div class="search-row"><div class="search-box">' +
      I('search') +
      '<input type="text" id="searchInput" placeholder="Cari judul, genre, penulis..." value="' + E(searchQuery) + '">' +
      '</div></div>';

    var genres = ['Semua', 'Full Bab', 'Action Fantasy', 'Magic Fantasy', 'Drama Inspiratif', 'Romance', 'Mystery', 'Fantasy', 'Drama Sejarah', 'Fiksi Populer'];
    html += '<div class="genre-row">';
    genres.forEach(function(g){
      html += '<div class="pill tp' + (g === selectedGenre ? ' active' : '') + '" data-genre="' + E(g) + '">' + E(g) + '</div>';
    });
    html += '</div>';

    var filtered = novels.filter(function(n){
      var matchGenre = (selectedGenre === 'Semua' || (selectedGenre === 'Full Bab' ? !n.isOnlineCatalog : n.genre.toLowerCase() === selectedGenre.toLowerCase()));
      var q = searchQuery.trim().toLowerCase();
      var matchQuery = !q || (n.title.toLowerCase().indexOf(q) > -1 || n.author.toLowerCase().indexOf(q) > -1 || n.genre.toLowerCase().indexOf(q) > -1 || (n.synopsis && n.synopsis.toLowerCase().indexOf(q) > -1));
      return matchGenre && matchQuery;
    });

    var totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    if(homePage >= totalPages) homePage = totalPages - 1;
    if(homePage < 0) homePage = 0;
    var pageItems = filtered.slice(homePage * PAGE_SIZE, (homePage + 1) * PAGE_SIZE);

    html += '<div class="section-title">Katalog Novel Populer <span>(' + filtered.length + ' judul)</span></div>';
    if(!pageItems.length){
      html += '<div class="empty-state">Tidak ditemukan judul cocok di katalog. Coba tab <b>Cari Live</b> atau ketik <code>.novel cari ' + E(searchQuery) + '</code> di chat!</div>';
    } else {
      html += '<div class="novel-grid">';
      pageItems.forEach(function(n){
        var grad = (n.gradient) ? 'linear-gradient(135deg,' + n.gradient[0] + ',' + n.gradient[1] + ')' : 'linear-gradient(135deg,#6366f1,#3b82f6)';
        var chLabel = n.chapters && n.chapters.length ? (n.chapters.length + ' Bab') : 'Live API';
        html += '<div class="novel-card tp" data-act="detail" data-id="' + E(n.id) + '">' +
          '<div class="thumb-wrap" style="background:' + grad + '">' +
          (n.cover ? '<img class="card-thumb" src="' + E(n.cover) + '" alt="' + E(n.title) + '" referrerpolicy="no-referrer" crossorigin="anonymous" onerror="this.style.opacity=\'0\';">' : '') +
          '<div class="thumb-fallback"><span class="fb-icon">📖</span><span class="fb-title">' + E(n.title) + '</span></div>' +
          '</div>' +
          '<div class="card-info">' +
          '<div class="card-genre">' + E(n.genre) + '</div>' +
          '<div class="card-title">' + E(n.title) + '</div>' +
          '<div class="card-author">' + E(n.author) + '</div>' +
          '<div class="card-meta-row"><span class="badge-ch">' + chLabel + '</span><span class="badge-status">' + E(n.status || 'Tamat') + '</span></div>' +
          '</div></div>';
      });
      html += '</div>';
    }
    if(totalPages > 1){
      html += '<div class="reader-nav" style="margin:0 12px 12px;padding-top:8px">' +
        '<button class="nav-btn tp" data-act="page-prev"' + (homePage <= 0 ? ' disabled' : '') + '>' + I('arrow-left') + ' Sebelumnya</button>' +
        '<div style="display:flex;align-items:center;font-size:10.5px;font-weight:800;color:var(--sky);padding:0 6px">' + (homePage + 1) + ' / ' + totalPages + '</div>' +
        '<button class="nav-btn tp" data-act="page-next"' + (homePage >= totalPages - 1 ? ' disabled' : '') + '>Berikutnya ' + I('arrow-right') + '</button>' +
        '</div>';
    }
    return html;
  }

  function renderDetail(){
    var n = currentNovel;
    var grad = (n.gradient) ? 'linear-gradient(135deg,' + n.gradient[0] + ',' + n.gradient[1] + ')' : 'linear-gradient(135deg,#6366f1,#3b82f6)';
    var hasCh = n.chapters && n.chapters.length > 0;
    var html = '<div class="detail-view">';
    html += '<div class="detail-header">' +
      '<div class="detail-thumb-box" style="background:' + grad + '">' +
      (n.cover ? '<img class="detail-cover" src="' + E(n.cover) + '" alt="' + E(n.title) + '" referrerpolicy="no-referrer" crossorigin="anonymous" onerror="this.style.opacity=\'0\';">' : '') +
      '<div class="thumb-fallback"><span class="fb-icon">📖</span><span class="fb-title">' + E(n.title) + '</span></div>' +
      '</div>' +
      '<div class="detail-meta">' +
      '<div class="detail-title">' + E(n.title) + '</div>' +
      '<div class="detail-author">' + E(n.author) + '</div>' +
      '<div class="detail-badges">' +
      '<span class="badge cyan">' + E(n.genre) + '</span>' +
      '<span class="badge blue">' + (hasCh ? n.chapters.length + ' Bab' : 'Live API') + '</span>' +
      '<span class="badge">' + E(n.status || 'Populer') + '</span>' +
      '</div>' +
      (hasCh
        ? '<button class="btn-read-main tp" data-act="read" data-id="' + E(n.id) + '" data-ch="0">' + I('book') + ' BACA SEKARANG</button>'
        : '<button class="btn-read-main tp" data-act="fetch-live" data-id="' + E(n.id) + '">' + I('search') + ' BACA LIVE (WIKI / WIKISOURCE)</button>') +
      '</div></div>';

    html += '<div class="section-title">Sinopsis</div>';
    html += '<div class="synopsis">' + E(n.synopsis) + '</div>';

    if(hasCh){
      html += '<div class="section-title">Daftar Bab Tersedia (' + n.chapters.length + ')</div>';
      html += '<div class="chapter-list">';
      n.chapters.forEach(function(ch, idx){
        html += '<div class="ch-item tp" data-act="read" data-id="' + E(n.id) + '" data-ch="' + idx + '">' +
          '<span>' + E(ch.title) + '</span>' + I('arrow-right') +
          '</div>';
      });
      html += '</div>';
    } else {
      html += '<div class="read-more-note">🌐 Novel ini berasal dari katalog <b>186+ Novel Populer</b>. Klik tombol <b>BACA LIVE</b> di atas untuk mengambil ringkasan Wikipedia & teks bacaan dari Wikisource secara langsung!</div>';
    }
    html += '</div>';
    return html;
  }

  function renderOnline(){
    var html = '<div class="library-view">';
    html += '<div class="section-title">API Pencarian Buku & Novel Live</div>';
    html += '<div class="read-more-note" style="margin-bottom:10px">🌐 Terhubung ke <b>OpenLibrary · Archive.org · Wikisource · Wikipedia</b>. Untuk membaca <b>Full Bab Light Novel Indonesia</b> dari NovelRingan langsung di Webview ini, ketik di chat: <code>.novel web &lt;judul&gt;</code></div>';
    html += '<div class="search-row" style="padding:0;margin-bottom:10px"><div class="search-box">' +
      I('search') +
      '<input type="text" id="onlineInput" placeholder="Ketik judul (mis: Sherlock, Laskar Pelangi, Bumi)..." value="' + E(onlineQuery) + '">' +
      '<button class="hero-btn tp" data-act="do-online" style="padding:5px 10px;font-size:10px">Cari</button>' +
      '</div></div>';
    if(onlineLoading){
      html += '<div class="empty-state">⏳ Sedang mencari di OpenLibrary, Archive.org, Wikisource & Wikipedia...</div>';
    } else if(!onlineResults.length){
      html += '<div class="empty-state">' + (onlineSearched ? 'Tidak ditemukan hasil atau jaringan WebView dibatasi. Ketik di chat: <code>.novel cari ' + E(onlineQuery) + '</code>' : 'Ketik judul buku/novel lalu tekan <b>Cari</b> untuk mencari & membaca langsung via API!') + '</div>';
    } else {
      html += '<div class="chapter-list">';
      onlineResults.forEach(function(item, idx){
        html += '<div class="ch-item tp" data-act="open-online" data-oidx="' + idx + '">' +
          '<div><div style="color:#fff;font-weight:800">' + E(item.title) + '</div><div style="font-size:10px;color:#38bdf8">' + E(item.source) + (item.author ? ' · ' + E(item.author) : '') + (item.snippet ? ' · ' + E(item.snippet) : '') + '</div></div>' +
          I('arrow-right') +
          '</div>';
      });
      html += '</div>';
    }
    html += '</div>';
    return html;
  }

  function stripHtml(h){
    var d = document.createElement('div');
    d.innerHTML = h;
    return (d.textContent || d.innerText || '').replace(/\s+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  }

  function fetchLiveNovel(n){
    if(liveCache[n.id]){
      n.chapters = liveCache[n.id].chapters;
      if(liveCache[n.id].cover) n.cover = liveCache[n.id].cover;
      if(liveCache[n.id].synopsis) n.synopsis = liveCache[n.id].synopsis;
      currentNovel = n; currentChIdx = 0; currentView = 'reader'; render(); return;
    }
    var contentEl = $('content');
    if(contentEl) contentEl.innerHTML = '<div class="empty-state">⏳ Mengambil data & bacaan live untuk <b>' + E(n.title) + '</b>...</div>';
    var q = encodeURIComponent(n.title);
    var pWiki = fetch('https://id.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(n.title.replace(/ /g,'_'))).then(function(r){ return r.ok ? r.json() : null; }).catch(function(){ return null; });
    var pOl = fetch('https://openlibrary.org/search.json?q=' + q + '&limit=2&fields=key,title,author_name,cover_i,first_publish_year,first_sentence').then(function(r){ return r.ok ? r.json() : null; }).catch(function(){ return null; });
    var pWsId = fetch('https://id.wikisource.org/w/api.php?action=query&list=search&srsearch=' + q + '&srlimit=3&format=json&origin=*').then(function(r){ return r.json(); }).catch(function(){ return null; });
    var pWsEn = fetch('https://en.wikisource.org/w/api.php?action=query&list=search&srsearch=' + q + '&srlimit=3&format=json&origin=*').then(function(r){ return r.json(); }).catch(function(){ return null; });

    Promise.all([pWiki, pOl, pWsId, pWsEn]).then(function(res){
      var wiki = res[0], ol = res[1], wsId = res[2], wsEn = res[3];
      var chs = [];
      var olDoc = ol && ol.docs && ol.docs[0];
      if(olDoc && olDoc.cover_i && !n.cover){
        n.cover = 'https://covers.openlibrary.org/b/id/' + olDoc.cover_i + '-M.jpg';
      }
      if(wiki && wiki.extract){
        if(wiki.thumbnail && wiki.thumbnail.source) n.cover = wiki.thumbnail.source;
        n.synopsis = wiki.extract;
        chs.push({ ch: 1, title: 'Sinopsis & Ulasan Lengkap (Wikipedia)', text: wiki.extract + (olDoc && olDoc.first_sentence ? '\n\nKutipan Awal: "' + (Array.isArray(olDoc.first_sentence) ? olDoc.first_sentence[0] : olDoc.first_sentence) + '"' : '') + (wiki.content_urls && wiki.content_urls.desktop ? '\n\nSumber: ' + wiki.content_urls.desktop.page : '') });
      } else {
        var extra = (olDoc && olDoc.first_sentence) ? ('\n\nKutipan Pembuka (OpenLibrary): "' + (Array.isArray(olDoc.first_sentence) ? olDoc.first_sentence[0] : olDoc.first_sentence) + '"') : '';
        chs.push({ ch: 1, title: 'Sinopsis & Info Buku', text: n.synopsis + extra + '\n\n💡 Ingin membaca Full Bab novel ini jika tersedia di web novel? Ketik di chat: .novel web ' + n.title });
      }
      var wsHit = (wsId && wsId.query && wsId.query.search && wsId.query.search[0]) ? { host: 'id.wikisource.org', title: wsId.query.search[0].title }
        : (wsEn && wsEn.query && wsEn.query.search && wsEn.query.search[0]) ? { host: 'en.wikisource.org', title: wsEn.query.search[0].title } : null;

      if(wsHit){
        return fetch('https://' + wsHit.host + '/w/api.php?action=parse&page=' + encodeURIComponent(wsHit.title) + '&prop=text&format=json&origin=*')
          .then(function(r){ return r.json(); })
          .then(function(p){
            var txt = stripHtml(p && p.parse && p.parse.text ? p.parse.text['*'] : '');
            if(txt.length > 80){
              chs.push({ ch: 2, title: 'Teks Naskah: ' + wsHit.title, text: txt.slice(0, 12000) });
            }
            n.chapters = chs;
            liveCache[n.id] = { chapters: chs, cover: n.cover, synopsis: n.synopsis };
            currentNovel = n; currentChIdx = 0; currentView = 'reader'; render();
          }).catch(function(){
            n.chapters = chs; currentNovel = n; currentChIdx = 0; currentView = 'reader'; render();
          });
      }
      n.chapters = chs;
      liveCache[n.id] = { chapters: chs, cover: n.cover, synopsis: n.synopsis };
      currentNovel = n; currentChIdx = 0; currentView = 'reader'; render();
    });
  }

  function doOnlineSearch(q){
    if(!q || !q.trim()) return;
    onlineQuery = q.trim();
    onlineLoading = true;
    onlineSearched = true;
    render();
    var enc = encodeURIComponent(onlineQuery);
    Promise.all([
      fetch('https://openlibrary.org/search.json?q=' + enc + '&limit=5&fields=key,title,author_name,cover_i,first_publish_year,first_sentence').then(function(r){ return r.json(); }).catch(function(){ return {}; }),
      fetch('https://archive.org/advancedsearch.php?q=' + enc + '+AND+mediatype:texts&fl[]=identifier,title,creator,year&rows=4&output=json').then(function(r){ return r.json(); }).catch(function(){ return {}; }),
      fetch('https://id.wikisource.org/w/api.php?action=query&list=search&srsearch=' + enc + '&srlimit=4&format=json&origin=*').then(function(r){ return r.json(); }).catch(function(){ return {}; }),
      fetch('https://en.wikisource.org/w/api.php?action=query&list=search&srsearch=' + enc + '&srlimit=4&format=json&origin=*').then(function(r){ return r.json(); }).catch(function(){ return {}; }),
      fetch('https://id.wikipedia.org/w/api.php?action=query&list=search&srsearch=' + enc + '&srlimit=3&format=json&origin=*').then(function(r){ return r.json(); }).catch(function(){ return {}; })
    ]).then(function(res){
      var list = [];
      (res[0] && res[0].docs ? res[0].docs : []).forEach(function(d){
        list.push({
          source: 'OpenLibrary',
          type: 'ol',
          key: d.key,
          title: d.title || 'Untitled',
          author: (d.author_name || []).slice(0, 2).join(', '),
          year: d.first_publish_year || '',
          cover: d.cover_i ? ('https://covers.openlibrary.org/b/id/' + d.cover_i + '-M.jpg') : '',
          snippet: (d.first_publish_year ? 'Tahun ' + d.first_publish_year + ' · ' : '') + (Array.isArray(d.first_sentence) ? d.first_sentence[0] : (d.first_sentence || 'Klik untuk info & kutipan')).slice(0, 80)
        });
      });
      (res[1] && res[1].response && res[1].response.docs ? res[1].response.docs : []).forEach(function(d){
        list.push({
          source: 'Archive.org',
          type: 'archive',
          id: d.identifier,
          title: d.title || 'Untitled',
          author: Array.isArray(d.creator) ? d.creator[0] : (d.creator || ''),
          cover: d.identifier ? ('https://archive.org/services/img/' + d.identifier) : '',
          snippet: (d.year ? 'Tahun ' + d.year + ' · ' : '') + 'Arsip Buku Digital'
        });
      });
      (res[2] && res[2].query && res[2].query.search ? res[2].query.search : []).forEach(function(x){ list.push({ source: 'Wikisource ID', type: 'wiki', host: 'id.wikisource.org', title: x.title, snippet: stripHtml(x.snippet).slice(0, 80) }); });
      (res[3] && res[3].query && res[3].query.search ? res[3].query.search : []).forEach(function(x){ list.push({ source: 'Wikisource EN', type: 'wiki', host: 'en.wikisource.org', title: x.title, snippet: stripHtml(x.snippet).slice(0, 80) }); });
      (res[4] && res[4].query && res[4].query.search ? res[4].query.search : []).forEach(function(x){ list.push({ source: 'Wikipedia ID', type: 'wiki', host: 'id.wikipedia.org', title: x.title, snippet: stripHtml(x.snippet).slice(0, 80) }); });
      onlineResults = list;
      onlineLoading = false;
      render();
    });
  }

  function renderReader(){
    var n = currentNovel || novels[0];
    if(!n || !n.chapters || !n.chapters.length){
      return '<div class="library-view"><div class="empty-state">Bab belum tersedia. Ketuk tombol BACA LIVE di halaman detail atau gunakan <code>.novel web ' + E(n ? n.title : '') + '</code></div></div>';
    }
    var ch = n.chapters[currentChIdx] || n.chapters[0];
    saveHistory(n.id, currentChIdx);

    var html = '<div class="reader-view ' + readerTheme + '" style="--reader-size:' + readerFontSize + 'px">';
    html += '<div class="reader-toolbar">' +
      '<div class="brand-tag">' + E(n.genre) + ' · Bab ' + (currentChIdx + 1) + '/' + n.chapters.length + '</div>' +
      '<div class="reader-tools">' +
      '<button class="tool-btn tp" data-act="size-down">A-</button>' +
      '<button class="tool-btn tp" data-act="size-up">A+</button>' +
      '<button class="tool-btn tp" data-act="cycle-theme">' + I('sun') + '</button>' +
      '<button class="tool-btn tp" data-act="toggle-bookmark" data-id="' + E(n.id) + '">' + I(isBookmarked(n.id) ? 'check' : 'bookmark') + '</button>' +
      '</div></div>';

    html += '<div class="ch-title-head">' + E(ch.title) + '</div>';
    html += '<div class="novel-title-sub">' + E(n.title) + ' — ' + E(n.author) + '</div>';
    html += '<div class="reader-body">' + E(ch.text) + '</div>';

    html += '<div class="read-more-note">💡 <b>Tips MZKYZAK:</b> Untuk membaca bab ini dengan teks sangat panjang tanpa batasan layar, ketik di chat: <code>.novel baca ' + E(n.id) + ' ' + (currentChIdx + 1) + '</code></div>';

    html += '<div class="reader-nav">' +
      '<button class="nav-btn tp" data-act="prev-ch"' + (currentChIdx <= 0 ? ' disabled' : '') + '>' + I('arrow-left') + ' Bab Sebelumnya</button>' +
      '<button class="nav-btn tp" data-act="next-ch"' + (currentChIdx >= n.chapters.length - 1 ? ' disabled' : '') + '>Bab Berikutnya ' + I('arrow-right') + '</button>' +
      '</div>';
    html += '</div>';
    return html;
  }

  function renderLibrary(){
    var hist = getHistory();
    var b = getBookmarks();
    var html = '<div class="library-view">';

    html += '<div class="section-title">Riwayat Baca</div>';
    if(!hist.length){
      html += '<div class="empty-state">Belum ada riwayat membaca novel.</div>';
    } else {
      html += '<div class="chapter-list" style="margin-bottom:12px">';
      hist.forEach(function(item){
        var n = novels.filter(function(x){ return x.id === item.id; })[0];
        if(n){
          var ch = (n.chapters && (n.chapters[item.ch] || n.chapters[0])) || { title: 'Bacaan Live' };
          html += '<div class="ch-item tp" data-act="read" data-id="' + E(n.id) + '" data-ch="' + item.ch + '">' +
            '<div><div style="color:#fff;font-weight:800">' + E(n.title) + '</div><div style="font-size:10px;color:var(--sky)">' + E(ch.title) + '</div></div>' +
            '<button class="hero-btn" style="padding:4px 8px;font-size:10px">Lanjut</button>' +
            '</div>';
        }
      });
      html += '</div>';
    }

    html += '<div class="section-title">Koleksi Favorit</div>';
    var bookmarkedNovels = novels.filter(function(n){ return b.indexOf(n.id) > -1; });
    if(!bookmarkedNovels.length){
      html += '<div class="empty-state">Belum ada novel di favorit.</div>';
    } else {
      html += '<div class="novel-grid">';
      bookmarkedNovels.forEach(function(n){
        var grad = (n.gradient) ? 'linear-gradient(135deg,' + n.gradient[0] + ',' + n.gradient[1] + ')' : 'linear-gradient(135deg,#6366f1,#3b82f6)';
        html += '<div class="novel-card tp" data-act="detail" data-id="' + E(n.id) + '">' +
          '<div class="thumb-wrap" style="background:' + grad + '">' +
          '<img class="card-thumb" src="' + E(n.cover) + '" alt="' + E(n.title) + '" referrerpolicy="no-referrer" crossorigin="anonymous" onerror="this.style.opacity=\'0\';">' +
          '<div class="thumb-fallback"><span class="fb-icon">📖</span><span class="fb-title">' + E(n.title) + '</span></div>' +
          '</div>' +
          '<div class="card-info">' +
          '<div class="card-genre">' + E(n.genre) + '</div>' +
          '<div class="card-title">' + E(n.title) + '</div>' +
          '</div></div>';
      });
      html += '</div>';
    }

    html += '</div>';
    return html;
  }

  function render(){
    var contentEl = $('content');
    if(!contentEl) return;

    if(currentView === 'home') contentEl.innerHTML = renderHome();
    else if(currentView === 'detail') contentEl.innerHTML = renderDetail();
    else if(currentView === 'reader') contentEl.innerHTML = renderReader();
    else if(currentView === 'online') contentEl.innerHTML = renderOnline();
    else if(currentView === 'library') contentEl.innerHTML = renderLibrary();
    try{ window.scrollTo(0, 0); }catch(e){}

    var tabs = document.querySelectorAll('.tab');
    tabs.forEach(function(t){
      var v = t.getAttribute('data-tab');
      if(v === currentView || (currentView === 'detail' && v === 'home') || (currentView === 'reader' && v === 'home')) t.classList.add('active');
      else t.classList.remove('active');
    });

    var bk = $('btnBack');
    if(bk) bk.style.display = (currentView === 'home') ? 'none' : 'flex';

    var sInput = $('searchInput');
    if(sInput){
      sInput.addEventListener('input', function(){
        searchQuery = this.value;
        homePage = 0;
        renderHomeOnly();
      });
    }
    var oInput = $('onlineInput');
    if(oInput){
      oInput.addEventListener('keydown', function(ev){
        if(ev.key === 'Enter') doOnlineSearch(this.value);
      });
    }
  }

  function renderHomeOnly(){
    if(currentView === 'home'){
      $('content').innerHTML = renderHome();
      var sInput = $('searchInput');
      if(sInput){
        sInput.focus();
        sInput.selectionStart = sInput.selectionEnd = sInput.value.length;
        sInput.addEventListener('input', function(){
          searchQuery = this.value;
          homePage = 0;
          renderHomeOnly();
        });
      }
    }
  }

  document.addEventListener('click', function(e){
    var el = e.target;
    while(el && el.nodeType === 1 && !el.hasAttribute('data-act') && !el.hasAttribute('data-genre') && !el.hasAttribute('data-tab')){
      el = el.parentElement || el.parentNode;
    }
    var target = (el && el.nodeType === 1) ? el : null;
    if(!target) return;

    if(target.hasAttribute('data-tab')){
      currentView = target.getAttribute('data-tab');
      render();
      return;
    }

    if(target.hasAttribute('data-genre')){
      selectedGenre = target.getAttribute('data-genre');
      homePage = 0;
      renderHomeOnly();
      return;
    }

    var act = target.getAttribute('data-act');
    if(act === 'page-prev'){
      if(homePage > 0){ homePage--; renderHomeOnly(); try{ window.scrollTo(0, 0); }catch(e){} }
    } else if(act === 'page-next'){
      homePage++; renderHomeOnly(); try{ window.scrollTo(0, 0); }catch(e){}
    } else if(act === 'back'){
      if(currentView === 'reader') currentView = 'detail';
      else currentView = 'home';
      render();
    } else if(act === 'open' || act === 'detail'){
      var id = target.getAttribute('data-id');
      currentNovel = novels.filter(function(x){ return x.id === id; })[0] || novels[0];
      currentView = 'detail';
      render();
    } else if(act === 'fetch-live'){
      var fid = target.getAttribute('data-id');
      var fn = novels.filter(function(x){ return x.id === fid; })[0];
      if(fn) fetchLiveNovel(fn);
    } else if(act === 'do-online'){
      var oi = $('onlineInput');
      if(oi) doOnlineSearch(oi.value);
    } else if(act === 'open-online'){
      var oidx = parseInt(target.getAttribute('data-oidx') || '0', 10);
      var oitem = onlineResults[oidx];
      if(oitem){
        var contentEl = $('content');
        if(contentEl) contentEl.innerHTML = '<div class="empty-state">⏳ Memuat teks lengkap <b>' + E(oitem.title) + '</b>...</div>';
        if(oitem.type === 'ol' && oitem.key){
          fetch('https://openlibrary.org' + oitem.key + '.json')
            .then(function(r){ return r.json(); })
            .then(function(w){
              var desc = typeof w.description === 'string' ? w.description : (w.description && w.description.value ? w.description.value : oitem.snippet);
              var txt = (desc || 'Tidak ada deskripsi.') + '\n\n👤 Penulis: ' + (oitem.author || '-') + '\n📅 Tahun: ' + (oitem.year || '-') + '\n🔗 https://openlibrary.org' + oitem.key + '\n\n💡 Untuk membaca Full Bab novel ini jika tersedia di web novel, ketik di chat:\n.novel web ' + oitem.title;
              currentNovel = { id: 'live_' + oidx, title: oitem.title, author: oitem.author || 'OpenLibrary', genre: 'OpenLibrary API', year: oitem.year || '-', status: 'Online', cover: oitem.cover || '', gradient: ['#0284c7','#1d4ed8'], synopsis: desc || oitem.snippet, chapters: [{ ch: 1, title: oitem.title, text: txt }] };
              currentChIdx = 0; currentView = 'reader'; render();
            }).catch(function(){ currentView = 'online'; render(); });
        } else if(oitem.type === 'archive' && oitem.id){
          fetch('https://archive.org/metadata/' + encodeURIComponent(oitem.id))
            .then(function(r){ return r.json(); })
            .then(function(m){
              var md = m.metadata || {};
              var desc = Array.isArray(md.description) ? md.description.join('\n') : (md.description || oitem.snippet);
              var txt = stripHtml(desc) + '\n\n👤 Pembuat: ' + (oitem.author || '-') + '\n🔗 https://archive.org/details/' + oitem.id;
              currentNovel = { id: 'live_' + oidx, title: oitem.title, author: oitem.author || 'Archive.org', genre: 'Archive.org API', year: md.date || '-', status: 'Arsip', cover: oitem.cover || '', gradient: ['#059669','#0d9488'], synopsis: stripHtml(desc), chapters: [{ ch: 1, title: oitem.title, text: txt.slice(0, 12000) }] };
              currentChIdx = 0; currentView = 'reader'; render();
            }).catch(function(){ currentView = 'online'; render(); });
        } else {
          fetch('https://' + oitem.host + '/w/api.php?action=parse&page=' + encodeURIComponent(oitem.title) + '&prop=text&format=json&origin=*')
            .then(function(r){ return r.json(); })
            .then(function(p){
              var txt = stripHtml(p && p.parse && p.parse.text ? p.parse.text['*'] : '');
              if(!txt || txt.length < 40) txt = oitem.snippet || 'Teks tidak tersedia.';
              currentNovel = { id: 'live_' + oidx, title: oitem.title, author: oitem.source, genre: 'Live API', year: '2026', status: 'Online', gradient: ['#0284c7','#1d4ed8'], synopsis: oitem.snippet, chapters: [{ ch: 1, title: oitem.title, text: txt.slice(0, 12000) }] };
              currentChIdx = 0; currentView = 'reader'; render();
            }).catch(function(){ currentView = 'online'; render(); });
        }
      }
    } else if(act === 'read'){
      var id = target.getAttribute('data-id');
      var ch = parseInt(target.getAttribute('data-ch') || '0', 10);
      currentNovel = novels.filter(function(x){ return x.id === id; })[0] || novels[0];
      if(!currentNovel.chapters || !currentNovel.chapters.length){
        fetchLiveNovel(currentNovel);
        return;
      }
      currentChIdx = Math.max(0, Math.min(ch, currentNovel.chapters.length - 1));
      currentView = 'reader';
      render();
    } else if(act === 'prev-ch'){
      if(currentChIdx > 0){ currentChIdx--; render(); }
    } else if(act === 'next-ch'){
      if(currentChIdx < currentNovel.chapters.length - 1){ currentChIdx++; render(); }
    } else if(act === 'size-up'){
      if(readerFontSize < 20){ readerFontSize += 1.5; try{ localStorage.setItem('nv_size', readerFontSize); }catch(e){} render(); }
    } else if(act === 'size-down'){
      if(readerFontSize > 11){ readerFontSize -= 1.5; try{ localStorage.setItem('nv_size', readerFontSize); }catch(e){} render(); }
    } else if(act === 'cycle-theme'){
      var themes = ['theme-amoled', 'theme-dark', 'theme-sepia', 'theme-white'];
      readerTheme = themes[(themes.indexOf(readerTheme) + 1) % themes.length];
      try{ localStorage.setItem('nv_theme', readerTheme); }catch(e){}
      render();
    } else if(act === 'toggle-bookmark'){
      toggleBookmark(target.getAttribute('data-id'));
    }
  });

  loadData(D);
  render();
})();`;

/* =========================================================
 * BUILD RICH HTML PAYLOAD FOR BAILEYS RELAY
 * ========================================================= */
function buildRichHtmlPayload(html, title) {
  const responseId = randomUUID();
  const data = Buffer.from(
    JSON.stringify({
      __typename: "GenAIUnifiedResponse",
      response_id: responseId,
      sections: [
        {
          __typename: "GenAIUnifiedResponseSection",
          view_model: {
            __typename: "GenAISingleLayoutViewModel",
            primitive: {
              __typename: "GenAIaeacdsnwHtmlPrimitive",
              payload: html,
              trusted_sources: [],
            },
          },
        },
      ],
    })
  ).toString("base64");

  return {
    messageContextInfo: {
      deviceListMetadata: {},
      deviceListMetadataVersion: 2,
      botMetadata: {
        messageDisclaimerText: "",
        botResponseId: randomUUID(),
      },
    },
    botForwardedMessage: {
      message: {
        richResponseMessage: {
          messageType: 1,
          submessages: [
            {
              messageType: 2,
              messageText: title || "📖 NOVELVERSE · Platform Baca Novel",
            },
          ],
          unifiedResponse: { data },
          contextInfo: {
            forwardingScore: 1,
            isForwarded: true,
            forwardedAiBotMessageInfo: { botJid: "867051314767696@bot" },
            forwardOrigin: 4,
          },
        },
      },
    },
  };
}

/* =========================================================
 * RENDER COMPLETE HTML APPLICATION
 * ========================================================= */
const CARD_CSS_MIN = CARD_CSS
  .replace(/\/\*[\s\S]*?\*\//g, "")
  .replace(/\s+/g, " ")
  .replace(/\s*([{}:;,])\s*/g, "$1")
  .replace(/;}/g, "}")
  .trim();

const CLIENT_JS_MIN = CLIENT_JS
  .split(/\r?\n/)
  .map((l) => l.trim())
  .filter((l) => l && !l.startsWith("//"))
  .join("\n");

function renderFullHtml(dataObj, botName) {
  const bundleJson = JSON.stringify({
    svg: SVG_SPRITE,
    css: CARD_CSS_MIN,
    js: CLIENT_JS_MIN,
    data: dataObj,
  });
  const zB64 = zlib.deflateSync(bundleJson, { level: 9 }).toString("base64");

  return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
<title>NOVEL - ${botName}</title>
<style>html,body{margin:0;padding:0;background:#080c14;color:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif}</style>
</head>
<body>
<div class="wrap">
  <div class="app">
    <div class="topbar">
      <div style="display:flex;align-items:center;gap:7px">
        <button class="btn-icon tp" id="btnBack" data-act="back" style="display:none">
          <svg class="fi"><use href="#f-arrow-left"/></svg>
        </button>
        <div class="brand">
          <svg class="fi" style="color:#38bdf8"><use href="#f-book"/></svg>
          NOVEL By:mzkyzak
          <span class="brand-tag">PRO BIRU</span>
        </div>
      </div>
      <div class="nav-actions">
        <button class="btn-icon tp" data-tab="library" title="Perpustakaan">
          <svg class="fi"><use href="#f-bookmark"/></svg>
        </button>
      </div>
    </div>
    <div id="content"><div style="padding:40px 16px;text-align:center;color:#94a3b8;font-size:12px">⏳ Memuat perpustakaan novel...</div></div>
    <div class="tabbar">
      <div class="tab tp active" data-tab="home">
        <svg class="fi"><use href="#f-house"/></svg>
        <span>Katalog (${dataObj.info?.total || 190}+)</span>
      </div>
      <div class="tab tp" data-tab="online">
        <svg class="fi"><use href="#f-search"/></svg>
        <span>Cari Live</span>
      </div>
      <div class="tab tp" data-tab="library">
        <svg class="fi"><use href="#f-bookmark"/></svg>
        <span>Perpustakaan</span>
      </div>
    </div>
  </div>
</div>
<script>
(function(){
  var z = "${zB64}";
  if (typeof DecompressionStream === 'undefined') {
    document.getElementById('content').innerHTML = '<div style="padding:20px;color:#f87171;text-align:center">Browser WebView tidak mendukung DecompressionStream.</div>';
    return;
  }
  var b = atob(z), u = new Uint8Array(b.length);
  for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
  new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate'))).text().then(function(txt){
    var p = JSON.parse(txt);
    if (p.svg) { var d = document.createElement('div'); d.innerHTML = p.svg; if (d.firstChild) document.body.insertBefore(d.firstChild, document.body.firstChild); }
    if (p.css) { var st = document.createElement('style'); st.textContent = p.css; document.head.appendChild(st); }
    window.__D = p.data;
    var sc = document.createElement('script'); sc.textContent = p.js; document.body.appendChild(sc);
  }).catch(function(err){
    document.getElementById('content').innerHTML = '<div style="padding:20px;color:#f87171;text-align:center">Gagal memuat: ' + err + '</div>';
  });
})();
</script>
</body>
</html>`;
}

/* =========================================================
 * MAIN HANDLER
 * Mendukung Interactive Webview & Chat Reading Mode Lengkap
 * ========================================================= */
async function handler(m, { sock, config: botConfig, text, args, usedPrefix }) {
  const prefix = usedPrefix || m.prefix || botConfig?.command?.prefix || ".";
  const botName = botConfig?.bot?.name || config.bot?.name || "MZKYZAK AI";

  await sock.sendMessage(m.chat, { react: { text: "📖", key: m.key } });

  const rawArgs = (args || []).map((a) => a.trim());
  const subCmd = (rawArgs[0] || "").toLowerCase();

  /* =========================================================
   * HELPER: RESOLVE NOVEL & CHAPTER (LOCAL OR LIVE SCRAPER)
   * ========================================================= */
  async function resolveLiveNovel(queryOrId, requestedCh = 1) {
    const qLower = queryOrId.toLowerCase();
    // 1. Check FAMOUS_NOVELS
    const local = FAMOUS_NOVELS.find(
      (n) => n.id.toLowerCase() === qLower || n.title.toLowerCase().includes(qLower)
    );
    if (local) {
      const chIdx = isNaN(requestedCh) || requestedCh < 1 ? 0 : Math.min(requestedCh - 1, local.chapters.length - 1);
      return { source: "local", novel: local, chIdx };
    }

    // 2. Check SCRAPED_CACHE or search NovelRingan
    let targetEntry = SCRAPED_CACHE.get(qLower);
    if (!targetEntry) {
      const nrHits = await scrapeNovelRinganSearch(queryOrId);
      if (nrHits.length > 0) targetEntry = nrHits[0];
    }
    if (!targetEntry || !targetEntry.link) return null;

    const detail = await scrapeNovelRinganDetail(targetEntry.link);
    if (!detail || !detail.chapters.length) return null;

    const chIdx = isNaN(requestedCh) || requestedCh < 1 ? 0 : Math.min(requestedCh - 1, detail.chapters.length - 1);
    const chObj = detail.chapters[chIdx];
    const chText = await scrapeNovelRinganChapter(chObj.url);
    if (!chText) return null;

    const builtNovel = {
      id: targetEntry.id,
      title: detail.title,
      author: detail.author,
      genre: detail.genre,
      year: "Live",
      status: detail.status,
      cover: detail.cover || targetEntry.cover || "",
      gradient: ["#1d4ed8", "#0284c7"],
      synopsis: detail.synopsis,
      chapters: detail.chapters.map((c, idx) => ({
        ch: c.ch,
        title: c.title,
        text: idx === chIdx ? chText : `Ketik .novel web ${targetEntry.id} ${c.ch}`,
      })),
    };
    return { source: "NovelRingan", novel: builtNovel, chIdx };
  }

  /* =========================================================
   * 1. SUBCOMMAND: BACA / READ (Teks Panjang Tanpa Batas di Chat)
   * Contoh: .novel baca sololeveling 1 | .novel baca solo leveling 2
   * ========================================================= */
  if (subCmd === "baca" || subCmd === "read") {
    // Support multi-word title + optional trailing chapter number
    const rest = rawArgs.slice(1);
    let chapterNum = 1;
    let queryParts = [...rest];
    if (rest.length > 1 && /^\d+$/.test(rest[rest.length - 1])) {
      chapterNum = parseInt(rest[rest.length - 1], 10);
      queryParts = rest.slice(0, -1);
    }
    const query = queryParts.join(" ").trim();

    if (!query) {
      let msg = `⚠️ *Format Salah!*\n\n`;
      msg += `Gunakan: *${prefix}novel baca <id_atau_judul> [nomor_bab]*\n\n`;
      msg += `*Daftar ID Novel Populer:*\n`;
      FAMOUS_NOVELS.forEach((n) => {
        msg += `> • *${n.id}* — ${n.title} (${n.chapters.length} Bab)\n`;
      });
      msg += `\n_Atau cari novel apa saja dari internet:_\n*${prefix}novel baca omniscient reader 1*`;
      return m.reply(msg);
    }

    const resolved = await resolveLiveNovel(query, chapterNum);
    if (!resolved) {
      return m.reply(
        `❌ Novel *"${query}"* tidak ditemukan atau belum memiliki bab yang bisa dibaca.\nCoba cari dulu dengan: *${prefix}novel cari ${query}*`
      );
    }

    const { novel: found, chIdx, source } = resolved;
    const chapter = found.chapters[chIdx];

    let header = `╭━━━〔 *${found.title.toUpperCase()}* 〕━━━╮\n`;
    header += `┃ 👤 Penulis: ${found.author} (${source})\n`;
    header += `┃ 🏷️ Genre: ${found.genre} | Status: ${found.status}\n`;
    header += `┃ 📖 Bab: ${chIdx + 1} dari ${found.chapters.length}\n`;
    header += `╰━━━━━━━━━━━━━━━━━━━━╯\n\n`;
    header += `*${chapter.title}*\n`;
    header += `━━━━━━━━━━━━━━━━━━━━━\n\n`;

    const footer = `\n\n━━━━━━━━━━━━━━━━━━━━━\n` +
      (chIdx < found.chapters.length - 1
        ? `⏩ *Lanjut Bab Berikutnya:* ketik *${prefix}novel baca ${found.id} ${chIdx + 2}*\n🌐 *Baca di Webview:* *${prefix}novel web ${found.id} ${chIdx + 2}*`
        : `🎉 *Anda telah mencapai akhir bab yang tersedia untuk novel ini.*`);

    // Chunk chapter text cleanly if > 3500 chars
    const fullBody = header + chapter.text + footer;
    if (fullBody.length <= 3800) {
      return m.reply(fullBody);
    }

    const chunks = [];
    let remaining = chapter.text;
    let first = true;
    while (remaining.length > 0) {
      const limit = first ? 3200 : 3500;
      let sliceEnd = Math.min(remaining.length, limit);
      if (sliceEnd < remaining.length) {
        const nl = remaining.lastIndexOf("\n", sliceEnd);
        if (nl > limit * 0.6) sliceEnd = nl;
      }
      const part = remaining.slice(0, sliceEnd).trim();
      remaining = remaining.slice(sliceEnd).trim();
      chunks.push((first ? header : "") + part + (remaining.length === 0 ? footer : ""));
      first = false;
    }
    for (const c of chunks) {
      await m.reply(c);
    }
    return;
  }

  /* =========================================================
   * 1.5. SUBCOMMAND: WEB (Buka Novel Spesifik + Bab Penuh di Webview!)
   * Contoh: .novel web solo leveling 1
   * ========================================================= */
  if (subCmd === "web" || subCmd === "webview") {
    const rest = rawArgs.slice(1);
    let chapterNum = 1;
    let queryParts = [...rest];
    if (rest.length > 1 && /^\d+$/.test(rest[rest.length - 1])) {
      chapterNum = parseInt(rest[rest.length - 1], 10);
      queryParts = rest.slice(0, -1);
    }
    const query = queryParts.join(" ").trim();
    if (!query) {
      return m.reply(`⚠️ *Format:* *${prefix}novel web <judul/id> [bab]*\n_Contoh: ${prefix}novel web solo leveling 1_`);
    }

    await m.reply(`🌐 Menyiapkan Webview Reader untuk *"${query}"* (Bab ${chapterNum})...`);
    const resolved = await resolveLiveNovel(query, chapterNum);
    if (!resolved) {
      return m.reply(`❌ Gagal memuat novel *"${query}"* dari internet. Coba kata kunci lain dengan *${prefix}novel cari ${query}*.`);
    }

    const { novel, chIdx } = resolved;
    // Pack single novel with full chapter text (up to 13,000 chars) + chapter list safely under 58.7KB WhatsApp limit
    const webNovel = {
      ...novel,
      synopsis: novel.synopsis.slice(0, 350),
      chapters: novel.chapters.slice(0, 35).map((c, idx) => ({
        ch: c.ch,
        title: c.title,
        text: idx === chIdx ? c.text.slice(0, 13000) : c.text.slice(0, 80),
      })),
    };
    const dataObj = {
      start: "reader",
      novels: [webNovel],
      tebak: [],
      info: { botName, total: 1 },
    };
    const singleHtml = renderFullHtml(dataObj, botName);
    const relay = sock?.relayMessage || sock?.sock?.relayMessage;
    if (relay) {
      try {
        const payload = buildRichHtmlPayload(singleHtml, `📖 ${novel.title} · Bab ${chIdx + 1}`);
        await relay.call(sock, m.chat, payload, {});
        return;
      } catch (err) {
        console.error("[novel web] relayMessage error:", err.message);
      }
    }
    return m.reply(`📖 *${novel.title}* — *${novel.chapters[chIdx].title}*\n\n${novel.chapters[chIdx].text.slice(0, 3500)}`);
  }

  /* =========================================================
   * 2.5. SUBCOMMAND: CARI / SEARCH (NovelRingan Scraper + OpenLibrary + Archive.org)
   * Contoh: .novel cari solo leveling | .novel search laskar pelangi
   * ========================================================= */
  if (subCmd === "cari" || subCmd === "search" || subCmd === "find") {
    const query = rawArgs.slice(1).join(" ").trim();
    if (!query) {
      return m.reply(
        `⚠️ *Format:* *${prefix}novel cari <judul/penulis/genre>*\n\n` +
        `_Contoh:_\n` +
        `• *${prefix}novel cari solo leveling*\n` +
        `• *${prefix}novel cari omniscient reader*\n` +
        `• *${prefix}novel cari laskar pelangi*`
      );
    }

    await m.reply(`🔍 Mencari novel *"${query}"* di NovelRingan, OpenLibrary & Archive.org...`);

    const [nrResults, olResults, archResults] = await Promise.all([
      scrapeNovelRinganSearch(query),
      searchOpenLibrary(query),
      searchArchiveOrg(query),
    ]);

    const allResults = [...nrResults, ...olResults.slice(0, 4), ...archResults.slice(0, 3)];

    if (allResults.length === 0) {
      return m.reply(`❌ Tidak ditemukan novel dengan kata kunci *"${query}"*.\nCoba kata kunci lain.`);
    }

    const top = allResults.slice(0, 10);
    let msg = `╭━━━〔 *🔍 HASIL PENCARIAN NOVEL* 〕━━━╮\n`;
    msg += `┃ 🌐 Kata kunci: *${query}*\n`;
    msg += `┃ 📚 Ditemukan: *${allResults.length}* hasil\n`;
    msg += `╰━━━━━━━━━━━━━━━━━━━━╯\n\n`;

    top.forEach((r, i) => {
      msg += `*${i + 1}. ${r.title}*\n`;
      msg += `  🌐 Sumber: *${r.source}* | 🆔 ID: *${r.id}*\n`;
      msg += `  👤 Penulis: ${r.author} · 📅 ${r.year}\n`;
      if (r.source === "NovelRingan") {
        msg += `  📖 Baca Webview: *${prefix}novel web ${r.id} 1*\n`;
        msg += `  💬 Baca Chat: *${prefix}novel baca ${r.id} 1*\n`;
      } else if (r.link) {
        msg += `  🔗 Link: ${r.link}\n`;
      }
      msg += `\n`;
    });

    msg += `💡 _Untuk detail OpenLibrary, ketik:_ *${prefix}novel info <ID>*`;
    return m.reply(msg);
  }

  /* =========================================================
   * 2.6. SUBCOMMAND: INFO (Detail Novel dari API)
   * Contoh: .novel info OL45804W | .novel info aB1cD2eF
   * ========================================================= */
  if (subCmd === "info" || subCmd === "api") {
    const bookId = rawArgs.slice(1).join(" ").trim();
    if (!bookId) {
      return m.reply(
        `⚠️ *Format:* *${prefix}novel info <ID buku>*\n\n` +
        `_Dapatkan ID buku dari hasil pencarian:_\n` +
        `*${prefix}novel cari <kata kunci>*`
      );
    }

    await m.reply(`📖 Mengambil detail buku *${bookId}*...`);

    // Try Google Books first (if ID looks like Google Books volume ID)
    // Try Open Library if ID starts with OL or looks like OL format
    let detail = null;
    let source = "";

    if (bookId.startsWith("OL") || bookId.match(/^OL\d+W$/)) {
      detail = await getOpenLibraryDetail(bookId);
      source = "Open Library";
    } else {
      // Try Google Books
      detail = await getGoogleBooksDetail(bookId);
      source = "Google Books";

      // Fallback to Open Library if Google Books fails
      if (!detail) {
        detail = await getOpenLibraryDetail(bookId);
        source = "Open Library";
      }
    }

    if (!detail) {
      return m.reply(
        `❌ Tidak dapat mengambil detail buku dengan ID *${bookId}*.\n\n` +
        `Pastikan ID benar (dari hasil *${prefix}novel cari*).\n` +
        `_ID Google Books contoh: aB1cD2eF_\n` +
        `_ID Open Library contoh: OL45804W_`
      );
    }

    let msg = `╭━━━〔 *📖 DETAIL BUKU* 〕━━━╮\n`;
    msg += `┃ 🌐 Sumber: ${source}\n`;
    msg += `╰━━━━━━━━━━━━━━━━━━━━╯\n\n`;

    if (source === "Google Books") {
      msg += `📖 *Judul:* ${detail.title}\n`;
      if (detail.subtitle) msg += `📝 *Subjudul:* ${detail.subtitle}\n`;
      msg += `👤 *Penulis:* ${detail.authors}\n`;
      msg += `🏢 *Penerbit:* ${detail.publisher}\n`;
      msg += `📅 *Tanggal Terbit:* ${detail.publishedDate}\n`;
      msg += `📄 *Halaman:* ${detail.pages}\n`;
      msg += `🏷️ *Kategori:* ${detail.categories}\n`;
      msg += `🌍 *Bahasa:* ${detail.language}\n\n`;
      msg += `*Sinopsis:*\n${detail.description}\n\n`;
      if (detail.cover) msg += `🖼️ *Cover:* ${detail.cover}\n`;
      if (detail.link) msg += `🔗 *Info:* ${detail.link}\n`;
      if (detail.previewLink) msg += `👁️ *Preview:* ${detail.previewLink}\n`;
    } else {
      msg += `📖 *Judul:* ${detail.title}\n`;
      msg += `🏷️ *Subjek:* ${detail.subjects}\n\n`;
      msg += `*Deskripsi:*\n${typeof detail.description === "string" ? detail.description.slice(0, 500) : "-"}\n\n`;
      if (detail.covers?.length) msg += `🖼️ *Cover:* ${detail.covers[0]}\n`;
      if (detail.link) msg += `🔗 *Info:* ${detail.link}\n`;
    }

    return m.reply(msg);
  }

  /* =========================================================
   * 2. SUBCOMMAND: DETAIL
   * Contoh: .novel detail harrypotter
   * ========================================================= */
  if (subCmd === "detail") {
    const novelId = (rawArgs[1] || "").toLowerCase();
    const found = FAMOUS_NOVELS.find(
      (n) => n.id.toLowerCase() === novelId || n.title.toLowerCase().includes(novelId)
    );

    if (!found) {
      return m.reply(`❌ Novel tidak ditemukan. Ketik *${prefix}novel list* untuk melihat katalog.`);
    }

    let detMsg = `╭━━━〔 *DETAIL NOVEL* 〕━━━╮\n`;
    detMsg += `┃ 📖 *Judul:* ${found.title}\n`;
    detMsg += `┃ 👤 *Penulis:* ${found.author}\n`;
    detMsg += `┃ 🏷️ *Genre:* ${found.genre}\n`;
    detMsg += `┃ 📅 *Tahun:* ${found.year}\n`;
    detMsg += `┃ 📌 *Status:* ${found.status}\n`;
    detMsg += `┃ 📄 *Total Bab:* ${found.chapters.length} Bab\n`;
    detMsg += `╰━━━━━━━━━━━━━━━━━━━━╯\n\n`;
    detMsg += `*Sinopsis:*\n${found.synopsis}\n\n`;
    detMsg += `*Daftar Bab:*\n`;
    found.chapters.forEach((c) => {
      detMsg += `> • *${c.title}*\n`;
    });
    detMsg += `\n_Untuk membaca langsung, ketik:_ *${prefix}novel baca ${found.id} 1*`;

    return m.reply(detMsg);
  }

  /* =========================================================
   * 3. SUBCOMMAND: LIST / DAFTAR
   * ========================================================= */
  if (subCmd === "list" || subCmd === "katalog" || subCmd === "daftar") {
    let listMsg = `╭━━━〔 *KATALOG NOVELVERSE* 〕━━━╮\n`;
    listMsg += `┃ 📚 *Perpustakaan Digital Terkenal*\n`;
    listMsg += `┃ 📖 Koleksi Populer: ${FAMOUS_NOVELS.length} Judul\n`;
    listMsg += `╰━━━━━━━━━━━━━━━━━━━━╯\n\n`;
    FAMOUS_NOVELS.forEach((n, i) => {
      listMsg += `*${i + 1}. ${n.title}*\n`;
      listMsg += `  🆔 ID: *${n.id}*\n`;
      listMsg += `  👤 Penulis: ${n.author}\n`;
      listMsg += `  🏷️ Genre: ${n.genre} · Status: ${n.status}\n`;
      listMsg += `  📄 Bab: ${n.chapters.length} Bab\n`;
      listMsg += `  👉 Ketik: *${prefix}novel baca ${n.id} 1*\n\n`;
    });
    listMsg += `_Buka aplikasi pembaca interaktif: ketik *${prefix}novel*_`;
    return m.reply(listMsg);
  }

  /* =========================================================
   * 4. DEFAULT: BUKA APLIKASI WEBVIEW INTERAKTIF
   * Jika user mengetik .novel <judul>, langsung scrape & buka novel tersebut di Webview!
   * ========================================================= */
  if (subCmd && !["lib", "library", "perpus", "online"].includes(subCmd)) {
    const directQuery = rawArgs.join(" ").trim();
    const resolved = await resolveLiveNovel(directQuery, 1);
    if (resolved) {
      const { novel, chIdx } = resolved;
      const webNovel = {
        ...novel,
        synopsis: novel.synopsis.slice(0, 350),
        chapters: novel.chapters.slice(0, 35).map((c, idx) => ({
          ch: c.ch,
          title: c.title,
          text: idx === chIdx ? c.text.slice(0, 13000) : c.text.slice(0, 80),
        })),
      };
      const singleHtml = renderFullHtml({ start: "reader", novels: [webNovel], tebak: [], info: { botName, total: 1 } }, botName);
      const relay = sock?.relayMessage || sock?.sock?.relayMessage;
      if (relay) {
        try {
          const payload = buildRichHtmlPayload(singleHtml, `📖 ${novel.title}`);
          await relay.call(sock, m.chat, payload, {});
          return;
        } catch (err) {
          console.error("[novel direct] relayMessage error:", err.message);
        }
      }
    }
  }

  let startView = "home";
  if (subCmd === "lib" || subCmd === "library" || subCmd === "perpus") {
    startView = "library";
  } else if (subCmd === "online") {
    startView = "online";
  }

  // Siapkan data FULL bab & sinopsis + seluruh 186 novel dari tebaknovel.json (terkompresi zlib <58.7 KB WhatsApp limit)
  const webviewNovels = FAMOUS_NOVELS.map((novel) => ({
    id: novel.id,
    title: novel.title,
    author: novel.author,
    genre: novel.genre,
    year: novel.year,
    status: novel.status,
    cover: novel.cover,
    gradient: novel.gradient,
    synopsis: novel.synopsis,
    chapters: novel.chapters.map((ch) => ({
      ch: ch.ch,
      title: ch.title,
      text: ch.text,
    })),
  }));

  const compactTebak = TEBAK_NOVELS.map((n) => [
    n.title,
    n.author,
    n.genre,
  ]);

  const dataObj = {
    start: startView,
    novels: webviewNovels,
    tebak: compactTebak,
    info: {
      botName,
      total: FAMOUS_NOVELS.length + TEBAK_NOVELS.length,
    },
  };

  const fullHtml = renderFullHtml(dataObj, botName);

  // Relay via Baileys AIRich Message
  const relay = sock?.relayMessage || sock?.sock?.relayMessage;
  let sentSuccessfully = false;

  if (relay) {
    try {
      const payload = buildRichHtmlPayload(fullHtml, `📖 NOVELVERSE · ${botName}`);
      await relay.call(sock, m.chat, payload, {});
      sentSuccessfully = true;
    } catch (err) {
      console.error("[novel] relayMessage error:", err.message);
    }
  }

  // Fallback text if AIRich relay is not supported
  if (!sentSuccessfully) {
    let fallback = `╭━━━〔 *NOVELVERSE · ${botName.toUpperCase()}* 〕━━━╮\n`;
    fallback += `┃ 📚 *Perpustakaan & Pembaca Novel Modern*\n`;
    fallback += `┃ 📖 Tersedia ${FAMOUS_NOVELS.length} Novel Terkenal\n`;
    fallback += `╰━━━━━━━━━━━━━━━━━━━━╯\n\n`;
    fallback += `*Koleksi Novel Terkenal:*\n`;
    FAMOUS_NOVELS.forEach((n, i) => {
      fallback += `> *${i + 1}. ${n.title}*\n`;
      fallback += `  👤 Penulis: ${n.author}\n`;
      fallback += `  🏷️ Genre: ${n.genre} · Status: ${n.status}\n`;
      fallback += `  📄 Total: ${n.chapters.length} Bab\n`;
      fallback += `  👉 Ketik: *${prefix}novel baca ${n.id} 1*\n\n`;
    });
    fallback += `_Ketik *${prefix}novel baca <id> <bab>* untuk membaca langsung di WhatsApp._`;
    await m.reply(fallback);
  }
}

export { pluginConfig as config, handler, FAMOUS_NOVELS };
export default {
  config: pluginConfig,
  handler,
  FAMOUS_NOVELS,
};

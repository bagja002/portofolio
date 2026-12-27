/**
 * The prose printed in the six books. Facts (dates, employers, systems, links) live in
 * portfolio.js; this file is only how they are told. A page is a list of blocks:
 *   ['h', text]            heading            ['p', text]       paragraph
 *   ['lead', text]         paragraph with a drop cap
 *   ['quote', text]        pull quote         ['aside', text]   italic remark
 *   ['sticky', text]       a yellow note stuck on the page
 *   ['sketch', name, h]    ink drawing        ['year', text]    chapter opener
 *   ['photo', src, h, caption]                ['stain']         somebody's coffee
 *   ['gap', h]             white space
 */

export const whoami = [
  [
    ['photo', './shots/portrait.webp', 900, 'Potret diri, di suatu sudut Jakarta.'],
  ],
  [
    ['h', 'Halo.'],
    ['lead', 'Nama saya Bagja Lazwardi. Saya lahir tahun 2001, kuliah matematika, dan membuat jenis perangkat lunak yang tidak pernah diperhatikan orang sampai suatu pagi ia berhenti bekerja.'],
    ['p', 'Kalau kamu pernah menunggu sertifikat yang menentukan boleh tidaknya melaut musim ini, kamu sudah bertemu dengan masalah yang saya kerjakan. Di balik loket ada formulir, antrean, basis data, dan tanda tangan. Tugas saya memastikan keempatnya sudah sepakat sebelum giliranmu tiba.'],
  ],
  [
    ['h', 'Yang sebenarnya saya kerjakan'],
    ['p', 'Jabatan saya Analis Logika Sistem Informasi, di badan milik Kementerian Kelautan dan Perikanan yang melatih orang-orang laut. Nama yang panjang untuk kebiasaan yang sederhana: saya duduk di antara orang yang paham pekerjaannya dan mesin yang seharusnya membantu, lalu menerjemahkan ke dua arah.'],
    ['p', 'Hasilnya adalah sistem yang menerbitkan sertifikat, menjalankan ujian kompetensi, dan menunjukkan ke mana anggaran pelatihan pergi. Delapan di antaranya sudah dipakai sungguhan. Tidak ada yang gemerlap, dan justru itu yang saya suka.'],
  ],
  [
    ['sketch', 'counter', 420],
    ['quote', 'Pengguna layanan publik tidak punya pilihan lain.'],
    ['p', 'Pembeli yang kesal di satu toko tinggal pindah ke toko lain. Awak kapal yang butuh sertifikat hanya punya satu loket. Kalau loket itu tutup, kapalnya berangkat tanpa dia. Itu yang saya ingat setiap kali tergoda bilang “segini juga cukup”.'],
  ],
  [
    ['h', 'Aslinya anak matematika'],
    ['lead', 'S.Mat di belakang nama saya itu gelar matematika, bukan informatika. Orang sering bertanya apakah ilmunya terpakai. Teoremanya jarang. Yang tertinggal adalah refleksnya.'],
    ['p', 'Matematika mengajari kita bertanya apa yang sedang diandaikan, lalu betah menemani satu masalah sampai ternyata ia lebih kecil dari dugaan. Kebanyakan bug persis seperti itu: pengandaian yang lupa ditulis, menunggu hari ketika ia tidak lagi benar.'],
    ['aside', 'Ada papan tulis di dinding seberang. Coba lihat yang digarisbawahi merah.'],
  ],
  'status',
  [
    ['h', 'Sebelum buku ini kamu taruh'],
    ['p', 'Masih ada lima buku lagi berserakan di sini. Niat merapikannya sudah lama ada.'],
    ['p', '“Perjalanan Saya” ada di dekat sofa, dan itu versi yang jujur. “Keahlian” di meja kerja, di antara perkakas. “Perkakas” di atas rak server yang roboh tapi lampunya tetap berkedip. “Daftar Karya” di meja saya, berisi semua proyek dengan tautan yang bisa dibuka. “Kontak” di atas perahu dekat pintu, supaya terlewati waktu kamu pulang.'],
    ['sticky', 'Buru-buru? Ambil Daftar Karya. Ia lebih pandai meyakinkan daripada saya.'],
  ],
];

export const about = [
  [['year', '2020'], ['sketch', 'night', 560]],
  [
    ['h', 'Satu kompiler dan malam yang panjang'],
    ['lead', 'Tahun 2020 semua pintu ditutup dan malam jadi panjang sekali. Umur saya belum dua puluh, ada satu laptop, dan saya ingin tahu cara kerja satu hal kecil.'],
    ['p', 'Hal kecil itu ternyata ditopang hal lain, yang ditopang hal lain lagi, terus ke bawah. Dasarnya tidak pernah ketemu. Tidak ada bootcamp, tidak ada gelar informatika. Yang ada cuma kompiler yang dengan sabar bilang saya salah, sebanyak apa pun saya bertanya malam itu.'],
    ['p', 'Entah di malam yang mana, rasa penasaran berubah jadi kebiasaan: cari masalah nyata, buat sesuatu yang menyelesaikannya, lalu cari tahu kenapa ia rusak.'],
  ],
  [
    ['h', 'Ongkosnya, dan sisanya'],
    ['p', 'Belajar sendiri ada harganya. Tidak ada yang memberi peta, jadi semua rawa kamu datangi langsung. Kamu paham apa itu indeks karena satu kueri lebih lama dari secangkir kopi. Soal cadangan data, kamu belajar dengan cara yang sama seperti semua orang belajar soal cadangan data.'],
    ['p', 'Tapi ada yang tertinggal. Kalau tidak ada guru yang bilang suatu pola itu bagus, kamu harus mencari tahu sendiri bagusnya untuk apa. Pertanyaan itu ternyata lebih berharga daripada semua jawabannya, karena jawaban bisa basi dan pertanyaan tidak.'],
  ],
  [
    ['gap', 230],
    ['quote', 'Tapi kenapa?'],
    ['p', 'Tulisan itu masih ada di papan tulis saya. Biasanya saya tulis di sebelah diagram arsitektur, dan biasanya diagram saya sendiri.'],
    ['p', 'Paham sintaks membuatmu bisa membangun yang diminta. Paham alasannya membuatmu bisa bilang, sejak awal dan dengan sopan, bahwa yang dibutuhkan sebenarnya lain.'],
    ['stain'],
  ],
  [['year', '2023'], ['sketch', 'toll', 560]],
  [
    ['h', 'Jalan tol'],
    ['lead', 'Sistem pertama saya yang akibatnya nyata adalah milik salah satu perusahaan jalan tol terbesar di Indonesia. Saya masuk sebagai software engineer magang, waktu masih kuliah.'],
    ['p', 'Pekerjaannya pengembangan backend dan integrasi sistem. Integrasi adalah kata sopan untuk membujuk dua program yang belum pernah bertemu supaya saling percaya. Masing-masing merasa benar menurut aturannya sendiri, dan aturannya tidak pernah sama.'],
    ['p', 'Ini diplomasi, hanya saja pakai stack trace. Dan ternyata saya menikmatinya.'],
  ],
  [
    ['h', 'Pelajaran dari satu pembelian'],
    ['p', 'Sebagian tahun itu habis untuk platform pemantauan pengadaan, yang mengikuti pembelian di seluruh organisasi.'],
    ['p', 'Dari luar, pembelian kelihatan seperti satu kejadian. Dari dalam, ia obrolan panjang: permintaan, persetujuan, kontrak, pengiriman, tagihan, masing-masing disimpan meja berbeda di berkas berbeda. Memantaunya berarti membuat semua meja itu menyelesaikan kalimat yang sama.'],
    ['p', 'Sejak itu saya terus membuat versi baru dari kalimat tersebut. Salah satunya ada di Daftar Karya, di bagian E-PROC.'],
  ],
  [
    ['sketch', 'chain', 430],
    ['quote', 'Setiap sistem adalah berkas seseorang yang belajar berjalan.'],
    ['p', 'Karena itu, sebelum membuka editor, saya minta melihat berkasnya dulu: map yang asli, lengkap dengan coretan di pinggirnya. Biasanya kebutuhan yang sebenarnya ada di coretan itu.'],
  ],
  [['year', '2024'], ['sketch', 'boat', 560]],
  [
    ['h', 'Kementerian'],
    ['lead', 'Kementerian Kelautan dan Perikanan merekrut saya tahun 2024, sebelum saya wisuda. Pekerjaannya datang bersama nama jabatan yang panjang dan kapal yang banyak sekali.'],
    ['p', 'Indonesia itu sebagian besar laut. Orang yang bekerja di atasnya butuh pelatihan, ujian, dan surat-surat, dan setiap langkahnya adalah sistem yang harus dibangun seseorang dan dipercaya orang lain. Tahun itu saya merilis beberapa di antaranya, dan membantu satu sistem lama berjalan lebih cepat: yang menerbitkan sertifikat awak kapal perikanan.'],
  ],
  [
    ['h', 'Tanda tangan elektronik'],
    ['sketch', 'certificate', 400],
    ['p', 'Tanda tangan basah mudah ditiru dan susah dibuktikan. Yang elektronik kebalikannya. Saya membangun integrasi dengan BSRE, balai sertifikasi elektronik milik negara, supaya sertifikat bisa membuktikan sendiri siapa yang menandatangani dan bahwa isinya utuh.'],
    ['p', 'Tidak ada yang bertepuk tangan ketika ini berhasil. Dokumennya cuma berhenti jadi bahan perdebatan.'],
  ],
  [
    ['h', 'Awak, taruna, balai'],
    ['p', 'Aplikasi Ujian Awak Kapal Perikanan mengurus hari ujian. Sistem Pengelolaan Taruna Perikanan mencatat anak-anak muda yang beberapa tahun lagi akan berada di kapal-kapal itu. Sistem ketiga memantau kinerja balai pelatihan di seluruh Indonesia.'],
    ['p', 'Tiga layar berbeda untuk tiga ruangan berbeda. Di bawahnya, urusannya sama: orang yang sudah bekerja bisa membuktikannya, dan angka di laporan sama dengan angka di lapangan.'],
  ],
  [['year', 'kini'], ['sketch', 'garage', 560]],
  [
    ['h', 'Posisi saya hari ini'],
    ['lead', 'Sekarang spesialisasi saya di dapur, tapi saya juga bisa melayani di depan: layanan, integrasi sistem, arsitektur microservice, dan antarmuka tempat orang menemuinya.'],
    ['p', 'Yang paling saya pedulikan adalah apa yang terjadi setelah peluncuran. Tepuk tangannya cuma satu sore. Sistemnya harus tetap menjawab jam tujuh pagi, dua tahun kemudian, untuk orang yang tidak pernah dengar nama saya. Untuk orang itulah saya membangun.'],
  ],
  [
    ['p', 'Kamu menyeberangi dermaga sekitar satu menit. Saya butuh sedikit lebih lama, dan rutenya lebih aneh: pandemi, gelar matematika, jalan tol, lalu laut.'],
    ['p', 'Tidak akan saya luruskan. Setiap belokan meninggalkan satu perkakas di meja.'],
    ['sketch', 'anchor', 420],
  ],
];

/** One opening of four pages for each entry in `capabilities`. */
export const capabilityStories = {
  fullstack: {
    says: 'Satu permintaan, turun sampai dasar, lalu naik lagi.',
    story: [
      ['h', 'Dari ujung ke ujung'],
      ['lead', 'Sebuah tombol adalah akhir dari cerita panjang. Seseorang menekannya, lalu permintaan turun melewati antarmuka, layanan, dan skema, dan kembali membawa jawaban.'],
      ['p', 'Saya bekerja di sepanjang perjalanan itu: Next.js di atas, Go atau Node.js di tengah, dan basis data yang sudah dipikirkan sebelum ada yang menggambar layar. Serah terimanya lebih sedikit, dan lebih sedikit pula celah tempat kebutuhan jatuh di antara dua orang yang sama-sama mengira itu tugas temannya.'],
    ],
    practice: [
      ['h', 'Dalam praktik'],
      ['p', 'E-LAUT contoh paling jelas. Platform yang sama melayani pengunjung yang mencari pelatihan, peserta yang mengikutinya, instruktur, balai pelatihan, dan admin di kantor pusat.'],
      ['p', 'Lima orang, lima layar yang sangat berbeda, satu kebenaran di bawahnya. Salah merancang skema, kelimanya akan memberi tahu kamu di hari yang sama.'],
      ['aside', 'Lihat Daftar Karya, bagian E-LAUT.'],
    ],
    rule: 'Gambar tabelnya dulu, baru halamannya.',
    after: 'Layar bisa digambar ulang dalam satu sore. Data yang salah dimodelkan akan menetap, dan ia menagih bunga.',
  },
  backend: {
    says: 'Satu pintu masuk, dan setiap layanan menjaga gudangnya sendiri.',
    story: [
      ['h', 'Bagian yang tidak pernah difoto'],
      ['lead', 'Di sinilah kandang saya: layanan, API, antrean, dan kesepakatan diam-diam di antara mereka.'],
      ['p', 'Saya merancang untuk lalu lintas yang benar-benar akan datang. Bukan sejuta pengguna di slide presentasi, tapi dua ribu orang yang masuk bersamaan jam delapan pagi saat pendaftaran dibuka. Artinya saya harus tahu apa yang terjadi kalau satu layanan melambat, kalau permintaan datang dua kali, dan kalau ada yang menyalakan ulang mesin di tengah jalan.'],
      ['p', 'Detail operasional bukan sepuluh persen terakhir. Itulah pekerjaannya.'],
    ],
    practice: [
      ['h', 'Dalam praktik'],
      ['p', 'Sebagian besar yang saya jalankan ditulis dengan Go dan Fiber, di atas MySQL, di dalam Docker, di belakang Nginx. Susunannya sengaja dibuat membosankan. Tiap bagian sudah dikenal, bisa diganti tanpa membangunkan yang lain, dan rekan baru bisa membaca semuanya dalam sehari.'],
      ['p', 'Ketika sertifikat harus ditandatangani secara elektronik, layanan yang meminta dan lembaga yang menjawab tidak saling kenal. Membuat obrolan mereka bisa diandalkan: itulah kerja backend dalam satu kalimat.'],
    ],
    rule: 'Membosankan di jam tiga pagi adalah sebuah fitur.',
    after: 'Belum pernah ada yang berterima kasih atas gangguan sistem yang cerdas.',
  },
  data: {
    says: 'Enam batang. Keputusan biasanya bertumpu pada salah satunya.',
    story: [
      ['h', 'Angka yang menentukan'],
      ['lead', 'Setiap kantor punya lebih banyak angka daripada yang sanggup dipakai. Kerjanya adalah menemukan satu angka yang jadi tumpuan keputusan, lalu memastikan angka itu benar.'],
      ['p', 'Saya membersihkan data operasional, melihatnya dari beberapa sisi, baru kemudian menggambar. Grafik adalah sebuah klaim. Sebelum menaruhnya di depan pimpinan, saya ingin tahu apa saja yang bisa membuatnya salah.'],
      ['p', 'Di sinilah matematika datang lagi, dan ia selalu senang kalau diajak.'],
    ],
    practice: [
      ['h', 'Dalam praktik'],
      ['p', 'Untuk iseng, kalau itu kata yang tepat, saya mengambil catatan iklim Jakarta selama dua puluh tujuh tahun dan mencoba memahami hujannya. Pertama dibersihkan, lalu diamati, lalu diamati lagi. Regresinya ada di halaman terakhir cerita itu, dan paling pendek.'],
      ['p', 'Di kantor, kebiasaan yang sama masuk ke dasbor: pengadaan dibanding rencana, kinerja dibanding target, dan sisa anggaran ketika masih ada satu triwulan lagi.'],
      ['aside', 'Lihat Daftar Karya, bagian BMKG-EDA dan SICEPATKU.'],
    ],
    rule: 'Bersihkan dulu. Simpulkan nanti.',
    after: 'Kalau jawabannya terlihat terlalu seru, periksa lagi join-nya.',
  },
  ai: {
    says: 'Dari semua jalur yang ada, satu yang layak dinyalakan.',
    story: [
      ['h', 'Hanya kalau memang layak'],
      ['lead', 'Model AI itu seperti rekan kerja yang cepat, banyak membaca, dan kadang salah dengan penuh percaya diri. Kamu tidak akan membiarkannya menandatangani sertifikat. Tapi menyusun draf surat, silakan.'],
      ['p', 'Jadi saya mulai dari tugasnya, bukan dari modelnya. Adakah pola yang tidak bisa ditangkap aturan biasa? Bisakah hasilnya diperiksa seseorang? Apa yang terjadi ketika ia salah? Kalau ketiganya terjawab dengan baik, machine learning atau model bahasa boleh masuk. Kalau tidak, satu baris if tetap karya teknik yang bagus.'],
    ],
    practice: [
      ['h', 'Dalam praktik'],
      ['p', 'Saya mulai dari yang kecil: jaringan saraf yang memilah menu berdasarkan kandungan tehnya. Masalahnya sederhana, dan justru itu yang membuatnya guru yang baik. Pembagian data latih dan data uji yang buruk langsung ketahuan.'],
      ['p', 'Setiap hari saya juga bekerja dengan alat bantu koding berbasis AI. Mereka menulis cepat. Saya membaca pelan. Pembagian tugas yang bagus, asal perannya tidak tertukar.'],
      ['aside', 'Lihat Daftar Karya, bagian ANN-TEA.'],
    ],
    rule: 'Percayai sejauh kamu bisa memeriksanya.',
    after: 'Setelah itu, perluas pemeriksaannya, bukan kepercayaannya.',
  },
};

export const capabilityEnd = [
  ['h', 'Cara saya bekerja'],
  ['p', 'Pertama saya mendengarkan, dan minta ditunjukkan cara kerjanya hari ini. Lalu saya tuliskan yang saya pahami, supaya kamu bisa menunjukkan salahnya selagi masih murah.'],
  ['p', 'Setelah itu saya buat versi terkecil yang benar-benar berguna, menaruhnya di depan orang yang akan memakainya, dan membiarkan mereka mengoreksi kita berdua. Begitu terus sampai sistemnya jadi membosankan, bisa diandalkan, dan milik mereka.'],
  ['sketch', 'cup', 330],
];

export const stackIntro = [[
  ['h', 'Soal memilih perkakas'],
  ['lead', 'Saya setia pada sedikit perkakas dan berterima kasih pada banyak. Buku ini mencatat yang akan saya bawa lagi.'],
  ['p', 'Versi pendeknya muat di satu label: Go dan Fiber untuk layanan, Next.js untuk antarmuka, MySQL di bawahnya, Docker membungkusnya. Python kalau masalahnya berupa kumpulan data, bukan sistem.'],
  ['p', 'Versi panjangnya soal alasan. Deretan logo cuma memberi tahu apa yang pernah disentuh seseorang, bukan apa yang akan ia raih saat keadaan genting.'],
  ['stain'],
], [
  ['gap', 90],
  ['sketch', 'cup', 420],
  ['quote', 'Pilih perkakas yang sanggup dirawat orang berikutnya.'],
  ['p', 'Suatu hari akan ada yang membuka sistem ini setelah saya, mungkin di hari yang buruk. Saya memilih seolah orang itu ada di ruangan ini.'],
]];

export const stackStories = {
  bahasa: [
    ['p', 'Go pilihan pertama saya untuk apa pun yang harus tetap menyala. Ia cukup kecil untuk disimpan di kepala, bicara apa adanya, dan jadi satu berkas yang bisa dibawa ke server lalu dilupakan.'],
    ['p', 'TypeScript untuk semua yang dilihat orang, karena galat tipe di meja saya lebih murah daripada layar kosong di meja mereka. Python untuk bertanya pada data. SQL untuk sebagian besar pertanyaan yang orang kira butuh Python.'],
    ['p', 'PHP mengajari saya bahwa bahasa tidak harus keren untuk menopang separuh web. C++ mengajari saya rendah hati.'],
  ],
  framework: [
    ['p', 'Fiber menjaga layanan Go tetap ramping: rute, middleware, lalu minggir. Next.js menampung halaman, data di belakangnya, dan status memuat di antaranya dalam satu proyek. FastAPI dan Flask memasang pintu yang rapi di depan model Python. Laravel yang diraih ketika tenggatnya nyata dan timnya sudah hafal.'],
    ['p', 'Di permukaan, Tailwind dan Shadcn UI menjaga desain tetap konsisten tanpa perlu bertengkar dengan stylesheet. Sisanya cukup saya kuasai untuk masuk ke kode orang lain dan sudah berguna di sore harinya.'],
  ],
  infrastruktur: [
    ['p', 'Docker, supaya “di laptop saya jalan kok” berubah dari alasan menjadi strategi rilis. Linux di bawahnya, Nginx di pintu, Google Cloud kalau mesinnya lebih baik jadi urusan orang lain.'],
    ['p', 'GitHub Actions yang merilis, karena rilis yang bergantung pada ingatan saya suatu hari akan bergantung pada suasana hati saya. Git mengingat semuanya, termasuk pesan commit yang lebih baik ia lupakan.'],
    ['p', 'Kalau server bisa dibangun ulang dari satu berkas, kamu boleh tidur. Itu seluruh filosofinya.'],
  ],
  'basis data': [
    ['p', 'MySQL ada di bawah sebagian besar sistem yang saya jalankan. Bukan karena kebiasaan: ia sudah dikenal baik, orang yang mewarisi sistemnya sanggup merawatnya, dan ia jarang memberi kejutan.'],
    ['p', 'PostgreSQL ketika datanya punya pendirian sendiri. MongoDB ketika bentuknya memang beragam, yang lebih jarang terjadi daripada kata orang. Redis untuk yang harus cepat dan boleh dilupakan.'],
    ['p', 'Memilih basis data berarti memilih kesalahan mana yang akan sulit dilakukan. Di halaman ini saya selalu paling lama.'],
  ],
  'alat kerja': [
    ['p', 'VS Code bengkelnya. Claude Code, Copilot, Codex, Antigravity, dan ChatGPT anak magangnya: tidak kenal lelah, cepat, dan perlu diawasi.'],
    ['p', 'Mengetik dan draf pertama saya serahkan ke mereka. Keputusan tentang apa yang dibangun, di mana batasnya, dan apa yang tidak boleh terjadi tetap di sisi meja saya, bersama tanggung jawabnya.'],
    ['p', 'Alat tertua tidak ada di daftar. Itu cangkir di sebelah kanan papan ketik.'],
  ],
};

export const stackEnd = [
  ['h', 'Semua ini bukan intinya'],
  ['p', 'Perkakas berganti. Lima tahun lagi separuh buku ini akan terlihat kuno, dan saya harus mencetak yang baru.'],
  ['p', 'Yang terbawa terus lebih lama dipelajari dan lebih susah didaftar: cara memecah masalah, cara memberi nama, cara sadar bahwa dua tim memakai satu kata untuk dua maksud. Saya akan merekrut orang karena itu. Semoga kamu juga.'],
  ['sketch', 'anchor', 420],
];

/** Register: `look` goes under the picture, `story` on the facing page. */
export const projectStories = {
  'E-LAUT': {
    look: 'Pintu depannya. Di baliknya ada peserta, instruktur, balai pelatihan, dan kantor pusat, masing-masing dengan tampilan sendiri.',
    story: [
      'Platform nasional untuk pelatihan dan sertifikasi di sektor kelautan dan perikanan. Orang bisa mencari pelatihan, mendaftar, mengikutinya, lalu pulang membawa sertifikat yang bisa dicek siapa saja lewat nomornya.',
      'Yang sulit bukan layarnya. Yang sulit adalah membiarkan tiap balai bekerja dengan caranya sendiri, sementara kantor pusat tetap melihat satu Indonesia. Sebagian besar kerja tekniknya habis untuk kalimat itu.',
    ],
  },
  'E-LATAR': {
    look: 'Taruna, dosen, magang, alumni: satu kampus utuh, dilipat jadi tabel yang bisa disaring.',
    story: [
      'Kementerian punya sekolah dan akademi sendiri, dan akademi itu ibarat kota kecil. Ada taruna, dosen, pegawai, gedung, mitra, dan banyak sekali sejarah.',
      'E-LATAR adalah buku induk kota itu. Ia mengelola pendidikan dan pembelajaran digital di satu tempat, sehingga pertanyaan seperti “berapa taruna yang sedang magang semester ini?” dijawab oleh satu filter, bukan oleh telepon selama seminggu.',
    ],
  },
  'E-PROC': {
    look: 'Kontrak, progres, dan uang di satu halaman, tempat mereka memang seharusnya bertemu.',
    story: [
      'Membangun satu ruang kelas melibatkan rencana, anggaran, kontrak, kontraktor, dan kalender. Semuanya mulai berjauhan begitu tidak ada yang mengawasi.',
      'Dasbor ini yang mengawasi. Ia mengikuti pengadaan, penganggaran, dan realisasi sarana pendidikan, lalu menyandingkan progres fisik dengan progres keuangan. Kalau keduanya tidak cocok, di baris itulah seseorang perlu menelepon.',
    ],
  },
  SIKAP: {
    look: 'Hari ujian, dilihat dari sisi meja panitia.',
    story: [
      'Sebelum seseorang boleh bertugas di kapal perikanan pada jabatan tertentu, ia harus lulus ujian menurut standar resmi. SIKAP menjalankan proses itu dari awal sampai akhir: penjadwalan, peserta, ujiannya sendiri, dan evaluasi sesudahnya.',
      'Sistem ujian punya satu syarat yang tidak biasa. Ia harus adil, dan harus terlihat adil: standar yang sama, jam yang sama, aturan yang sama, siapa pun yang duduk di sana.',
    ],
  },
  SICEPATKU: {
    look: 'IKU singkatan dari Indikator Kinerja Utama. Dan ya, namanya memang sengaja terdengar “cepat”.',
    story: [
      'Target dibuat bulan Januari dan baru diingat bulan Desember. Sistem ini untuk bulan-bulan di antaranya.',
      'Ia memantau indikator kinerja program pelatihan dan penyuluhan, dari pengisian sampai laporan akhir, sehingga angka di slide bisa ditelusuri ke pekerjaan yang menghasilkannya. Fitur terbaiknya justru soal orang: yang diperdebatkan sekarang langkah berikutnya, bukan lagi spreadsheet siapa yang paling baru.',
    ],
  },
  'BMKG-EDA': {
    look: 'Curah hujan di Jakarta. Kota ini punya banyak pendapat soal itu.',
    story: [
      'Dua puluh tujuh tahun catatan iklim Jakarta. Saya ingin tahu apakah hujannya punya pola yang bisa ditarik garis.',
      'Datanya saya bersihkan, saya jelajahi, lalu saya pasangkan regresi linear untuk memperkirakan curah hujan. Perkiraannya masih perkiraan mahasiswa, jadi jangan membatalkan hajatan gara-gara itu. Tapi pelajarannya menetap: pandangi datanya lama-lama sebelum meminta pendapatnya.',
    ],
  },
  'ANN-TEA': {
    look: 'Jaringan kecil dengan pertanyaan kecil: ada tehnya atau tidak?',
    story: [
      'Jaringan saraf tiruan yang memilah menu Starbucks berdasarkan ada tidaknya kandungan teh, dikerjakan utuh dari tabel mentah sampai evaluasi.',
      'Tidak ada yang membutuhkan ini. Justru itu daya tariknya. Karena tidak ada yang dipertaruhkan, setiap langkah bisa saya jalani pelan-pelan: apa yang diubah prapemrosesan, apa yang dipelajari jaringannya, dan betapa mudahnya skor bagus menipu kita.',
    ],
  },
  'DEMO-ELAUT': {
    look: 'Buka saja dan jalan-jalan. Tombol apa pun yang kamu tekan tidak akan sampai ke server sungguhan.',
    story: [
      'Sistem di kantor menyimpan data orang sungguhan, jadi saya tidak bisa begitu saja memberimu akun. Sebagai gantinya saya buat kembarannya: tampilan depan E-LAUT yang berjalan penuh di browser dengan data karangan.',
      'Kamu bisa menjelajahi dasbor peserta, katalog pelatihan, pengecekan sertifikat, dan data master admin. Perubahanmu tersimpan di browser sendiri, dan hilang kalau kamu bersihkan.',
    ],
  },
  'DEMO-KELAS': {
    look: 'Namanya Kelas Santai. Pembayarannya juga santai: kamu tidak akan pernah ditagih.',
    story: [
      'Platform kursus daring dengan ruangan yang lengkap: katalog, materi dengan kuis, mentor, keranjang, dan panel admin di balik tirai.',
      'Di versi ini pembayaran selalu berhasil, karena memang pura-pura. Sisanya bekerja sebagaimana mestinya, termasuk progres belajarmu, yang diingat sampai kamu kembali.',
    ],
  },
  'DEMO-KNMP': {
    look: 'Petanya adalah pintu masuk. Perbesar terus sampai negara berubah jadi kampung.',
    story: [
      'Dasbor pelatihan warga kampung nelayan di seluruh Nusantara. Peserta, pelatih, kehadiran, dan materi ajar dikumpulkan, lalu dihamparkan di atas peta interaktif.',
      'Orang-orang di demo ini karangan. Masalahnya tidak: kalau programnya mencakup negara yang terdiri dari pulau-pulau, pertanyaan pertama selalu “di mana”. Jadi petalah yang paling banyak bicara.',
    ],
  },
  'DEMO-PUSLAT': {
    look: 'Minggu yang sama, dilihat kepala pusat dan tim kerja, adalah dua minggu yang berbeda.',
    story: [
      'Dasbor manajerial untuk pusat pelatihan: kalender acara besar, kegiatan, anggaran, laporan, dan dokumen.',
      'Pokok bahasannya sebenarnya soal peran. Kepala pusat melihat semuanya dan ingin ringkasan. Tim melihat pekerjaannya sendiri dan ingin laporannya cepat selesai. Satu aplikasi, dua jenis kesabaran. Coba masuk sebagai keduanya.',
    ],
  },
  'DEMO-LMS': {
    look: 'Coba jawab kuisnya asal-asalan. Itu cara tercepat melihat reaksi kelasnya.',
    story: [
      'Situs belajar mandiri. Satu kursus dibagi jadi beberapa bagian, tiap bagian berisi materi dan ditutup dengan tes, dan sertifikatnya menunggu di ujung.',
      'Tampilan depannya berbicara dengan API tiruan, makanya ia bisa berdiri sendiri di sini. Panel adminnya terbuka untuk dibaca. Kalau mau diubah, ia akan menolak dengan sopan.',
    ],
  },
  'DEMO-RAS': {
    look: 'Pelatih, peserta, dan tempat. Serunya ada di upaya mempertemukan ketiganya di minggu yang sama.',
    story: [
      'Misalkan ada pelatih di satu tabel, peserta di tabel lain, dan lokasi yang tersebar di peta. Siapa pergi ke mana, kapan, dan berapa biayanya?',
      'Demo ini mengurus penempatan dan pemantauan: jadwal distribusi, progres, materi ajar, Excel masuk dan keluar, serta simulasi biaya yang membolehkanmu salah di layar sebelum salah dengan anggaran.',
    ],
  },
  'DEMO-ELATAR': {
    look: 'Kembaran E-LATAR. Nama-namanya karangan, filternya sungguhan.',
    story: [
      'Portal akademik lagi, kali ini dalam bentuk yang boleh kamu bongkar. Pendidik, taruna, magang, dan fasilitas kampus, masing-masing punya tabel, formulir, dan halaman detail.',
      'Ubah sesuatu lalu muat ulang. Perubahanmu masih ada, disimpan browser dan bukan server. Trik kecil, tapi membuat demo terasa seperti tempat, bukan sekadar gambar.',
    ],
  },
  'DEMO-PROGLAT': {
    look: 'Katalog tugasnya cuma satu: membantumu berhenti mencari.',
    story: [
      'Katalog program pelatihan, dengan pencarian dan filter di depan serta bengkel kecil di belakang tempat admin menambah, mengubah, dan menghapus program.',
      'Ini yang paling sederhana di buku ini, dan sengaja saya biarkan ada. Daftar yang cepat dimuat, menyaring dengan jujur, dan terus terang soal sisa kursi lebih banyak gunanya daripada kebanyakan dasbor.',
    ],
  },
  'DEMO-SKD': {
    look: 'Seratus sepuluh soal, seratus menit. Siapkan kopi.',
    story: [
      'Latihan untuk seleksi masuk CPNS. Porsinya dibuat seperti aslinya, 110 soal dalam 100 menit untuk TWK, TIU, dan TKP, dan tiap bagian dinilai dengan aturannya sendiri.',
      'Begitu waktu habis, jawabanmu dikumpulkan otomatis, persis seperti ujian sungguhan. Lalu datang bagian yang berguna: semua jawaban dibahas, dan riwayatnya menunjukkan apakah kamu makin baik.',
    ],
  },
};

export const contactPages = [
  [
    ['h', 'Jadi, map itu'],
    ['lead', 'Kamu datang naik kapal, menyeberangi dermaga, dan melangkahi cukup banyak kertas saya, sambil terus memegang map kuning. Dari tadi saya penasaran isinya apa.'],
    ['p', 'Mungkin proses yang masih hidup di tujuh spreadsheet. Mungkin sistem yang jalan terus, kecuali hari Senin. Mungkin cuma satu kalimat dan sebuah tenggat. Semuanya awal yang bagus, dan saya pernah mulai dari yang lebih sedikit.'],
  ],
  'write',
  [
    ['h', 'Apa yang perlu ditulis'],
    ['sketch', 'letter', 420],
    ['p', 'Ceritakan siapa yang akan memakainya, apa yang mereka lakukan hari ini, dan apa yang sering salah. Dua paragraf sudah cukup. Tidak perlu dokumen spesifikasi, tidak perlu tahu istilah yang tepat. Mencarinya bagian dari pekerjaan saya.'],
  ],
  [
    ['h', 'Setelah itu'],
    ['p', 'Saya membalas dalam dua puluh empat jam di hari kerja, waktu Jakarta. Balasan pertama biasanya berisi pertanyaan. Kalau saya bukan orang yang tepat, saya akan bilang, dan kita sama-sama hemat sebulan.'],
    ['p', 'Kalau cocok, kita ngobrol, saya tuliskan yang saya pahami, dan kamu mengoreksinya. Tidak ada yang dibangun sebelum halaman itu benar.'],
    ['sticky', 'Terbuka untuk kerja penuh waktu dan kontrak. Jarak jauh juga boleh.'],
  ],
  'elsewhere',
  [
    ['h', 'Tentang garasi ini'],
    ['p', 'Kapal, dermaga, gudang, dan kita berdua dimodelkan di Blender lewat skrip, lalu digambar di browsermu dengan three.js. Cahayanya dihitung untuk sore yang tidak pernah selesai. Suara mesin yang kamu dengar bukan rekaman: itu hitungan, satu ketukan demi satu ketukan.'],
    ['p', 'Buku-bukunya nyata, setidaknya dalam arti yang penting. Semua tautan di dalamnya bisa dibuka.'],
  ],
  [
    ['quote', 'Hati-hati melangkah waktu keluar.'],
    ['p', 'Nakhodanya akan menunggu, dari dulu begitu. Dan kalau map itu tertinggal di meja saya, kemungkinan besar sudah mulai saya baca.'],
    ['sketch', 'anchor', 420],
  ],
];

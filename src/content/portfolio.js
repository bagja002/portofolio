/** Single source for the portfolio copy: the 3D books and the classic page both read it. */

export const status = [
    ['peran', 'Analis Logika Sistem Informasi'],
    ['instansi', 'KKP · BPPSDM — Kementerian Kelautan dan Perikanan'],
    ['sejak', '2020'],
    ['dirilis', '8 sistem sudah dipakai'],
    ['lokasi', 'Jakarta, Indonesia · GMT+7'],
    ['tersedia', 'ya — penuh waktu atau kontrak'],
];

export const log = [
    {
        stamp: '2020',
        tag: 'mulai',
        heading: 'Belajar sendiri, di masa pandemi',
        body: 'Lahir tahun 2001. Rasa penasaran berubah jadi kebiasaan membangun sistem yang menyelesaikan masalah nyata: tanpa bootcamp, tanpa gelar informatika, hanya kompiler dan malam yang panjang.',
    },
    {
        stamp: '2023',
        tag: 'magang',
        heading: 'Software engineer, sambil kuliah',
        body: 'Magang di salah satu perusahaan jalan tol terbesar di Indonesia. Mengerjakan integrasi sistem dan pengembangan backend, termasuk platform pemantauan pengadaan yang melacak pembelian di seluruh organisasi.',
    },
    {
        stamp: '2024',
        tag: 'direkrut',
        heading: 'Analis Logika Sistem Informasi, KKP',
        body: 'Direkrut Kementerian Kelautan dan Perikanan sebelum lulus. Merilis integrasi tanda tangan elektronik dengan BSRE, Aplikasi Ujian Awak Kapal Perikanan, dan Sistem Pengelolaan Taruna Perikanan, ditambah pemantauan kinerja balai pelatihan secara nasional dan optimasi Sistem Penerbitan Sertifikat Awak Kapal Perikanan.',
    },
    {
        stamp: 'kini',
        tag: 'fokus',
        heading: 'Spesialisasi fullstack dan backend',
        body: 'Integrasi sistem, arsitektur microservice, dan solusi yang dibangun untuk bertahan lama setelah diluncurkan. Belajar sendiri meninggalkan satu kebiasaan yang layak dijaga: memahami alasan di balik keputusan arsitektur, bukan hanya sintaksnya.',
    },
];

export const capabilities = [
    {
        name: 'fullstack',
        title: 'Pengembangan Fullstack',
        detail: 'Aplikasi utuh dengan Next.js, Node.js, dan Go, dari skema sampai antarmuka yang sudah dirilis.',
    },
    {
        name: 'backend',
        title: 'Rekayasa Backend',
        detail: 'Arsitektur layanan dan REST API yang disesuaikan dengan lalu lintas nyata, lengkap dengan urusan operasionalnya.',
    },
    {
        name: 'data',
        title: 'Analisis Data',
        detail: 'Mengubah data operasional menjadi angka yang benar-benar jadi tumpuan keputusan.',
    },
    {
        name: 'ai',
        title: 'Integrasi AI',
        detail: 'Model machine learning dan LLM, dipasang hanya di bagian sistem yang memang membutuhkannya.',
    },
];

export const stack = [
    {
        name: 'bahasa',
        items: ['Go', 'TypeScript', 'JavaScript', 'Python', 'PHP', 'SQL', 'C++', 'HTML/CSS'],
    },
    {
        name: 'framework',
        items: ['Fiber', 'Next.js', 'FastAPI', 'Flask', 'Laravel', 'TailwindCSS', 'Shadcn UI', 'Material-UI', 'Bootstrap', 'Framer Motion'],
    },
    {
        name: 'infrastruktur',
        items: ['Docker', 'Linux', 'Nginx', 'GCP', 'GitHub Actions', 'Git'],
    },
    {
        name: 'basis data',
        items: ['MySQL', 'PostgreSQL', 'MongoDB', 'Redis'],
    },
    {
        name: 'alat kerja',
        items: ['VS Code', 'Claude Code', 'GitHub Copilot', 'Codex', 'Antigravity', 'ChatGPT'],
    },
];

export const projects = [
    {
        id: 1,
        ref: 'E-LAUT',
        year: '2024',
        client: 'BPPSDM KP',
        title: 'Platform E-LAUT',
        category: 'systems',
        image: './shots/elaut.webp',
        description:
            'Platform nasional untuk mengelola pelatihan, sertifikasi, dan pengembangan kompetensi di sektor kelautan dan perikanan.',
        tech: ['Go', 'Fiber', 'Next.js', 'MySQL', 'Docker'],
        href: 'https://elaut-dummy.vercel.app/',
    },
    {
        id: 2,
        ref: 'E-LATAR',
        year: '2024',
        client: 'BPPSDM KP',
        title: 'Platform Akademik E-LATAR',
        category: 'systems',
        image: './shots/elatar.webp',
        description:
            'Pengelolaan pendidikan dan pembelajaran digital untuk akademi kelautan dan perikanan milik kementerian.',
        tech: ['Go', 'Fiber', 'Next.js', 'MySQL', 'Docker'],
        href: 'https://new-elatar-fe-dummy.vercel.app/',
    },
    {
        id: 3,
        ref: 'E-PROC',
        year: '2024',
        client: 'BPPSDM KP',
        title: 'Dasbor Sarpras E-PROC',
        category: 'systems',
        image: './shots/e-proc.webp',
        description:
            'Pemantauan pengadaan, penganggaran, dan realisasi sarana pendidikan: kontrak, progres, dan kinerja keuangan dalam satu tampilan.',
        tech: ['Go', 'Fiber', 'Next.js', 'MySQL', 'Chart.js'],
        href: 'http://eproc-bppsdm.ikulatluh.cloud/',
    },
    {
        id: 4,
        ref: 'SIKAP',
        year: '2024',
        client: 'DPKAKP',
        title: 'SIKAP — Sistem Informasi Ujian AKP',
        category: 'systems',
        image: './shots/sikap.webp',
        description:
            'Pengelolaan ujian awak kapal perikanan: penjadwalan, peserta, pelaksanaan, dan evaluasi menurut standar sertifikasi resmi.',
        tech: ['Go', 'Fiber', 'Next.js', 'MySQL'],
        href: 'https://sikap-dpkakp-dev.vercel.app/',
    },
    {
        id: 5,
        ref: 'SICEPATKU',
        year: '2024',
        client: 'BPPSDM KP',
        title: 'SICEPATKU — Sistem Pengelolaan IKU',
        category: 'systems',
        image: './shots/siceppatku.webp',
        description:
            'Pemantauan indikator kinerja utama program pelatihan dan penyuluhan, dari pengisian sampai pelaporan.',
        tech: ['Go', 'Fiber', 'Next.js', 'MySQL'],
        href: 'https://siceppatku.ikulatluh.cloud/',
    },
    {
        id: 6,
        ref: 'BMKG-EDA',
        year: '2023',
        client: 'mandiri',
        title: 'EDA Data Iklim BMKG Jakarta',
        category: 'data',
        image: './shots/eda-curah-hujan.webp',
        description:
            'Analisis eksploratif dan perkiraan curah hujan dari 27 tahun catatan iklim Jakarta: pembersihan, visualisasi, dan regresi linear.',
        tech: ['Python', 'Pandas', 'Matplotlib', 'Scikit-Learn'],
        href: 'https://bisa.ai/portofolio/detail/Njk4',
    },
    {
        id: 7,
        ref: 'ANN-TEA',
        year: '2023',
        client: 'mandiri',
        title: 'Klasifikasi Teh Starbucks',
        category: 'data',
        image: './shots/klasifikation-tea.webp',
        description:
            'Jaringan saraf tiruan yang mengelompokkan menu berdasarkan kandungan teh, dari prapemrosesan sampai evaluasi.',
        tech: ['Python', 'ANN', 'Machine Learning', 'Data Mining'],
        href: 'https://bisa.ai/portofolio/detail/NTYw',
    },
    {
        id: 8,
        ref: 'DEMO-ELAUT',
        year: '2026',
        client: 'demo · hanya frontend',
        title: 'Portal E-LAUT (Demo)',
        category: 'demo',
        description:
            'Demo tampilan depan portal E-LAUT: dasbor peserta, katalog pelatihan, pengecekan sertifikat, dan data master admin, semuanya dengan data tiruan.',
        tech: ['Next.js', 'React', 'Tailwind', 'Data tiruan'],
        href: 'https://elaut-dummy.vercel.app/',
    },
    {
        id: 9,
        ref: 'DEMO-KELAS',
        year: '2026',
        client: 'demo · hanya frontend',
        title: 'LMS Kelas Santai (Demo)',
        category: 'demo',
        image: './shots/kelas-santai.webp',
        description:
            'Demo platform kursus daring: katalog kursus, halaman belajar dengan kuis, mentor, simulasi pembayaran, dan panel admin.',
        tech: ['Next.js', 'React', 'Radix UI', 'Data tiruan'],
        href: 'https://kelas-santai-dummy.vercel.app/',
    },
    {
        id: 10,
        ref: 'DEMO-KNMP',
        year: '2026',
        client: 'demo · hanya frontend',
        title: 'Dasbor Pelatihan KNMP (Demo)',
        category: 'demo',
        description:
            'Demo dasbor pelatihan dengan pengelolaan peserta, peta interaktif, kehadiran, data pelatih, dan ekspor Excel.',
        tech: ['Next.js', 'Leaflet', 'jsPDF', 'Data tiruan'],
        href: 'https://data-knmp-dummy.vercel.app/',
    },
    {
        id: 11,
        ref: 'DEMO-PUSLAT',
        year: '2026',
        client: 'demo · hanya frontend',
        title: 'Dasbor Manajerial Puslat (Demo)',
        category: 'demo',
        description:
            'Demo dasbor manajerial dengan kalender acara, pemantauan kegiatan, tampilan anggaran dan laporan, serta akses berdasarkan peran untuk tim kerja.',
        tech: ['Next.js', 'Schedule-X', 'Data tiruan'],
        href: 'https://puslat-managerial-dummy.vercel.app/',
    },
    {
        id: 12,
        ref: 'DEMO-LMS',
        year: '2026',
        client: 'demo · hanya frontend',
        title: 'LMS E-LAUT (Demo)',
        category: 'demo',
        description:
            'Demo LMS belajar mandiri: bagian kursus, materi, kuis, sertifikat, dan panel admin yang hanya bisa dibaca.',
        tech: ['Next.js', 'TanStack Query', 'Radix UI', 'Data tiruan'],
        href: 'https://lms-elaut-fe-dummy.vercel.app/',
    },
    {
        id: 13,
        ref: 'DEMO-RAS',
        year: '2026',
        client: 'demo · hanya frontend',
        title: 'Dasbor RAS (Demo)',
        category: 'demo',
        description:
            'Demo pemantauan penempatan dan pelatihan: tabel pelatih dan peserta, jadwal distribusi, peta, unggah materi, dan simulasi biaya.',
        tech: ['Next.js', 'Leaflet', 'ExcelJS', 'Data tiruan'],
        href: 'https://ras-fe-dummy.vercel.app/',
    },
    {
        id: 14,
        ref: 'DEMO-ELATAR',
        year: '2026',
        client: 'demo · hanya frontend',
        title: 'Portal Akademik E-LATAR (Demo)',
        category: 'demo',
        description:
            'Demo pengelolaan akademik untuk pendidik, taruna, magang, dan fasilitas kampus, dengan formulir ubah data dan penyimpanan lokal.',
        tech: ['Next.js', 'NextUI', 'Data tiruan'],
        href: 'https://new-elatar-fe-dummy.vercel.app/',
    },
    {
        id: 15,
        ref: 'DEMO-PROGLAT',
        year: '2026',
        client: 'demo · hanya frontend',
        title: 'Program Pelatihan (Demo)',
        category: 'demo',
        description:
            'Demo katalog program pelatihan dengan pencarian dan filter, detail program, serta panel admin untuk menambah, mengubah, dan menghapus.',
        tech: ['Next.js', 'Radix UI', 'Data tiruan'],
        href: 'https://program-pelatihan-dummy.vercel.app/proglat',
    },
    {
        id: 16,
        ref: 'DEMO-SKD',
        year: '2026',
        client: 'demo · hanya frontend',
        title: 'Tryout SKD CPNS (Demo)',
        category: 'demo',
        image: './shots/test-iq-skd.webp',
        description:
            'Demo tryout SKD CPNS: 110 soal dalam 100 menit, penilaian TWK/TIU/TKP, pembahasan hasil, paket belajar, dan panel admin, semuanya dengan data lokal.',
        tech: ['Next.js', 'React', 'Tailwind', 'Data tiruan'],
        href: 'https://test-iq-skd.vercel.app/',
    },
];

export const intro =
    'Membangun sistem informasi yang menerbitkan sertifikat, menjalankan ujian kompetensi, dan melacak realisasi anggaran di sektor kelautan dan perikanan Indonesia. Integrasi sistem, arsitektur layanan, dan keandalan yang jarang dipuji tapi selalu dibutuhkan layanan publik.';

export const EMAIL = 'barjafaskan9@gmail.com';

export const channels = [
    { key: 'surel', value: EMAIL, href: `mailto:${EMAIL}` },
    { key: 'github', value: 'github.com/bagja002', href: 'https://github.com/bagja002' },
    {
        key: 'linkedin',
        value: 'in/bagja-lazwardi-221935174',
        href: 'https://www.linkedin.com/in/bagja-lazwardi-221935174/',
    },
];

/** What Bagja says from behind his desk, and the line of direction shown while you walk. */
export const talk = {
    first: [
        'Ketemu juga. Kebanyakan orang tidak pernah lebih jauh dari kapalnya.',
        'Saya Bagja. Selamat datang di garasi. Hati-hati lantainya; kode saya lebih rapi dari ini, janji.',
        'Sehari-hari saya membangun sistem untuk Kementerian Kelautan dan Perikanan. Makanya di sini baunya solar.',
        'Semua tentang saya ada di enam buku, dan letaknya di mana pun terakhir saya taruh. Ambil satu, balik halamannya.',
        'Mulai dari “Siapa Saya” kalau mau kenal orangnya. Ambil “Daftar Karya” kalau kamu cuma percaya pada yang bisa dibuka dan diklik.',
        'Dan map yang kamu bawa itu: kalau isinya sistem yang perlu dibangun, buku oranye menjelaskan harus dikirim ke mana. Kopinya masih panas.',
    ],
    again: [
        'Masih di sini? Bagus. Buku oranye ada di atas perahu terbalik, dekat pintu.',
        'Saya di sini saja. Yang ini hampir selesai dikompilasi.',
    ],
};

export const goals = {
    garage: 'Turun ke Garasi Bagja',
    bagja: 'Sapa Bagja, di depan komputer',
    books: 'Baca keenam buku, % sudah dibuka',
};

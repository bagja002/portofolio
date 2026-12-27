/** Single source for the portfolio copy: the 3D books and the classic page both read it. */

export const status = [
    ['role', 'Information System Logic Analyst'],
    ['org', 'KKP · BPPSDM — Ministry of Marine Affairs and Fisheries'],
    ['since', '2020'],
    ['shipped', '8 systems in production'],
    ['location', 'Jakarta, Indonesia · GMT+7'],
    ['available', 'yes — full-time or contract'],
];

export const log = [
    {
        stamp: '2020',
        tag: 'init',
        heading: 'Self-taught, during the pandemic',
        body: 'Born 2001. Curiosity became a habit of building systems that solve real problems — no bootcamp, no CS degree, just a compiler and a lot of evenings.',
    },
    {
        stamp: '2023',
        tag: 'intern',
        heading: 'Software engineer, whilst still at university',
        body: 'Internship at one of Indonesia’s largest toll road companies. System integration and backend development, including a procurement monitoring platform tracking purchasing across the organisation.',
    },
    {
        stamp: '2024',
        tag: 'hired',
        heading: 'Information System Logic Analyst, KKP',
        body: 'Recruited by the Ministry of Marine Affairs and Fisheries before graduating. Shipped electronic signature integration with BSRE, the Fishery Crew Exam Application, and the Fishery Cadets Management System — plus nationwide performance monitoring for training centres, and optimisation of the Fishery Crew Certificate Issuance System.',
    },
    {
        stamp: 'now',
        tag: 'focus',
        heading: 'Fullstack and backend, by specialisation',
        body: 'System integration, microservices architecture, and solutions built to outlast their launch. The self-taught route left a habit worth keeping: understanding the why behind an architectural decision, not just the syntax.',
    },
];

export const capabilities = [
    {
        name: 'fullstack',
        title: 'Fullstack Development',
        detail: 'End-to-end applications on Next.js, Node.js, and Go — from schema through to deployed interface.',
    },
    {
        name: 'backend',
        title: 'Backend Engineering',
        detail: 'Service architecture and REST APIs sized for real traffic, with the operational detail handled.',
    },
    {
        name: 'data',
        title: 'Data Analysis',
        detail: 'Turning operational datasets into the figures a decision actually rests on.',
    },
    {
        name: 'ai',
        title: 'AI Integration',
        detail: 'Machine learning models and LLMs applied where they earn their place in a system.',
    },
];

export const stack = [
    {
        name: 'languages',
        items: ['Go', 'TypeScript', 'JavaScript', 'Python', 'PHP', 'SQL', 'C++', 'HTML/CSS'],
    },
    {
        name: 'frameworks',
        items: ['Fiber', 'Next.js', 'FastAPI', 'Flask', 'Laravel', 'TailwindCSS', 'Shadcn UI', 'Material-UI', 'Bootstrap', 'Framer Motion'],
    },
    {
        name: 'infrastructure',
        items: ['Docker', 'Linux', 'Nginx', 'GCP', 'GitHub Actions', 'Git'],
    },
    {
        name: 'datastores',
        items: ['MySQL', 'PostgreSQL', 'MongoDB', 'Redis'],
    },
    {
        name: 'tooling',
        items: ['VS Code', 'Claude Code', 'GitHub Copilot', 'Codex', 'Antigravity', 'ChatGPT'],
    },
];

export const projects = [
    {
        id: 1,
        ref: 'E-LAUT',
        year: '2024',
        client: 'BPPSDM KP',
        title: 'E-LAUT Platform',
        category: 'systems',
        image: './shots/elaut.webp',
        description:
            'National platform for managing training, certification, and competency development across the marine and fisheries sector.',
        tech: ['Go', 'Fiber', 'Next.js', 'MySQL', 'Docker'],
        href: 'https://elaut-dummy.vercel.app/',
    },
    {
        id: 2,
        ref: 'E-LATAR',
        year: '2024',
        client: 'BPPSDM KP',
        title: 'E-LATAR Academic Platform',
        category: 'systems',
        image: './shots/elatar.webp',
        description:
            'Education management and digital learning for the ministry’s marine and fisheries academies.',
        tech: ['Go', 'Fiber', 'Next.js', 'MySQL', 'Docker'],
        href: 'https://new-elatar-fe-dummy.vercel.app/',
    },
    {
        id: 3,
        ref: 'E-PROC',
        year: '2024',
        client: 'BPPSDM KP',
        title: 'E-PROC Sarpras Dashboard',
        category: 'systems',
        image: './shots/e-proc.webp',
        description:
            'Procurement, budgeting, and realisation monitoring for educational infrastructure — contracts, progress, and financial performance in one view.',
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
            'Examination management for fishing vessel crew: scheduling, participants, execution, and evaluation against official certification standards.',
        tech: ['Go', 'Fiber', 'Next.js', 'MySQL'],
        href: 'https://sikap-dpkakp-dev.vercel.app/',
    },
    {
        id: 5,
        ref: 'SICEPATKU',
        year: '2024',
        client: 'BPPSDM KP',
        title: 'SICEPATKU — IKU Management System',
        category: 'systems',
        image: './shots/siceppatku.webp',
        description:
            'Key performance indicator tracking for training and extension programmes, reported end to end.',
        tech: ['Go', 'Fiber', 'Next.js', 'MySQL'],
        href: 'https://siceppatku.ikulatluh.cloud/',
    },
    {
        id: 6,
        ref: 'BMKG-EDA',
        year: '2023',
        client: 'independent',
        title: 'EDA Climate Data BMKG Jakarta',
        category: 'data',
        image: './shots/eda-curah-hujan.webp',
        description:
            'Exploratory analysis and rainfall forecasting over 27 years of Jakarta climate records — cleaning, visualisation, and linear regression.',
        tech: ['Python', 'Pandas', 'Matplotlib', 'Scikit-Learn'],
        href: 'https://bisa.ai/portofolio/detail/Njk4',
    },
    {
        id: 7,
        ref: 'ANN-TEA',
        year: '2023',
        client: 'independent',
        title: 'Starbucks Tea Classification',
        category: 'data',
        image: './shots/klasifikation-tea.webp',
        description:
            'An artificial neural network classifying menu items by tea content, from preprocessing through to evaluation.',
        tech: ['Python', 'ANN', 'Machine Learning', 'Data Mining'],
        href: 'https://bisa.ai/portofolio/detail/NTYw',
    },
    {
        id: 8,
        ref: 'DEMO-ELAUT',
        year: '2026',
        client: 'demo · frontend only',
        title: 'E-LAUT Portal (Demo)',
        category: 'demo',
        description:
            'Frontend-only demo of the E-LAUT portal: participant dashboard, training catalogue, certificate check, and admin master data, all on mock data.',
        tech: ['Next.js', 'React', 'Tailwind', 'Mock data'],
        href: 'https://elaut-dummy.vercel.app/',
    },
    {
        id: 9,
        ref: 'DEMO-KELAS',
        year: '2026',
        client: 'demo · frontend only',
        title: 'Kelas Santai LMS (Demo)',
        category: 'demo',
        image: './shots/kelas-santai.webp',
        description:
            'Online course platform demo: course catalogue, learning pages with quizzes, mentors, checkout simulation, and an admin panel.',
        tech: ['Next.js', 'React', 'Radix UI', 'Mock data'],
        href: 'https://kelas-santai-dummy.vercel.app/',
    },
    {
        id: 10,
        ref: 'DEMO-KNMP',
        year: '2026',
        client: 'demo · frontend only',
        title: 'Dashboard Pelatihan KNMP (Demo)',
        category: 'demo',
        description:
            'Training dashboard demo with participant management, interactive maps, attendance, trainer data, and Excel export.',
        tech: ['Next.js', 'Leaflet', 'jsPDF', 'Mock data'],
        href: 'https://data-knmp-dummy.vercel.app/',
    },
    {
        id: 11,
        ref: 'DEMO-PUSLAT',
        year: '2026',
        client: 'demo · frontend only',
        title: 'Puslat Managerial Dashboard (Demo)',
        category: 'demo',
        description:
            'Managerial dashboard demo with a calendar of events, activity tracking, budget and report views, and role-based access for work teams.',
        tech: ['Next.js', 'Schedule-X', 'Mock data'],
        href: 'https://puslat-managerial-dummy.vercel.app/',
    },
    {
        id: 12,
        ref: 'DEMO-LMS',
        year: '2026',
        client: 'demo · frontend only',
        title: 'LMS E-LAUT (Demo)',
        category: 'demo',
        description:
            'Self-learning LMS demo: course sections, materials, quizzes, certificates, and a read-only admin panel.',
        tech: ['Next.js', 'TanStack Query', 'Radix UI', 'Mock data'],
        href: 'https://lms-elaut-fe-dummy.vercel.app/',
    },
    {
        id: 13,
        ref: 'DEMO-RAS',
        year: '2026',
        client: 'demo · frontend only',
        title: 'RAS Dashboard (Demo)',
        category: 'demo',
        description:
            'Placement and training monitoring demo: trainer and participant tables, distribution schedules, maps, material uploads, and cost simulation.',
        tech: ['Next.js', 'Leaflet', 'ExcelJS', 'Mock data'],
        href: 'https://ras-fe-dummy.vercel.app/',
    },
    {
        id: 14,
        ref: 'DEMO-ELATAR',
        year: '2026',
        client: 'demo · frontend only',
        title: 'E-LATAR Academic Portal (Demo)',
        category: 'demo',
        description:
            'Academic management demo for educators, students, internships, and campus facilities, with edit forms and local persistence.',
        tech: ['Next.js', 'NextUI', 'Mock data'],
        href: 'https://new-elatar-fe-dummy.vercel.app/',
    },
    {
        id: 15,
        ref: 'DEMO-PROGLAT',
        year: '2026',
        client: 'demo · frontend only',
        title: 'Program Pelatihan (Demo)',
        category: 'demo',
        description:
            'Training program catalogue demo with search and filters, program details, and an admin panel for create, edit, and delete.',
        tech: ['Next.js', 'Radix UI', 'Mock data'],
        href: 'https://program-pelatihan-dummy.vercel.app/proglat',
    },
    {
        id: 16,
        ref: 'DEMO-SKD',
        year: '2026',
        client: 'demo · frontend only',
        title: 'Tryout SKD CPNS (Demo)',
        category: 'demo',
        image: './shots/test-iq-skd.webp',
        description:
            'CPNS SKD tryout demo: 110 questions in 100 minutes, TWK/TIU/TKP scoring, result review, learning packages, and an admin panel, all on local data.',
        tech: ['Next.js', 'React', 'Tailwind', 'Mock data'],
        href: 'https://test-iq-skd.vercel.app/',
    },
];

export const intro =
    'Builds the information systems that issue certificates, run competency examinations, and track budget realisation across Indonesia’s marine and fisheries sector. System integration, service architecture, and the unglamorous reliability that public infrastructure runs on.';

export const EMAIL = 'barjafaskan9@gmail.com';

export const channels = [
    { key: 'email', value: EMAIL, href: `mailto:${EMAIL}` },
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
        'You found it. Most people never make it past the boat.',
        'I’m Bagja. Welcome to the garage. Mind the floor; I keep my code tidier than this, I promise.',
        'By day I build systems for the Ministry of Marine Affairs and Fisheries. That’s why it smells of diesel around here.',
        'Everything about me is in six books, and they’re lying wherever I last put them down. Pick one up, turn the pages.',
        'Start with “Whoami” if you want the person. Take “Register” if you only trust what you can open and click.',
        'And that folder you’re carrying: if there’s a system in it that needs building, the orange book says where to send it. Coffee’s still hot.',
    ],
    again: [
        'Still here? Good. The orange book is on the upturned boat, by the door.',
        'I’ll be right here. This one’s nearly compiling.',
    ],
};

export const goals = {
    garage: 'Go ashore to Bagja’s Garage',
    bagja: 'Say hello to Bagja, at the computer',
    books: 'Read the six books, % opened',
};

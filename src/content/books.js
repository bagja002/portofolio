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
    ['photo', './shots/portrait.webp', 900, 'Self-portrait, somewhere in Jakarta.'],
  ],
  [
    ['h', 'Hello.'],
    ['lead', 'My name is Bagja Lazwardi. I was born in 2001, I studied mathematics, and I build the kind of software nobody notices until the morning it stops working.'],
    ['p', 'If you have ever waited for a certificate that decides whether you may go to sea this season, you have met the sort of problem I work on. Behind the counter there is a form, a queue, a database and a signature. My job is to make sure all four agree with each other before you reach the front of the line.'],
  ],
  [
    ['h', 'What I actually do'],
    ['p', 'My title is Information System Logic Analyst, at the agency of the Ministry of Marine Affairs and Fisheries that trains people for the sea. It is a long title for a simple habit. I sit between the people who know how the work is done and the machines that are supposed to help, and I translate in both directions.'],
    ['p', 'What comes out are systems that issue certificates, run competency examinations, and show where a training budget went. Eight of them are in production. None of them is glamorous, and I like them for it.'],
  ],
  [
    ['sketch', 'counter', 420],
    ['quote', 'Public infrastructure is software whose users have no alternative.'],
    ['p', 'A shopper who meets a bad checkout opens another shop. A deckhand who needs a certificate has exactly one window to stand at. When that window is closed, the boat leaves without him. I try to remember that whenever I am tempted to call something good enough.'],
  ],
  [
    ['h', 'A mathematician, by training'],
    ['lead', 'The S.Mat after my name is a degree in mathematics, not in computer science. People ask whether I use it. Not the theorems, mostly. What stayed is the reflex.'],
    ['p', 'Mathematics teaches you to ask what is being assumed, and to stay with a problem until it turns out to be a smaller one. Most bugs are exactly that: an assumption somebody forgot to write down, waiting for the day it stops being true.'],
    ['aside', 'There is a whiteboard on the far wall. Look at what is underlined in red.'],
  ],
  'status',
  [
    ['h', 'Before you put this down'],
    ['p', 'Five more books are lying about in here. I keep meaning to shelve them.'],
    ['p', '“How I got here” is by the sofa, and it is the honest version. “Capabilities” is on the workbench, among the tools. “Stack” is on the server rack that fell over and never stopped blinking. “Register” is on my desk and holds every project, with links that open. “Contact” is on the hull by the door, so that you pass it on your way out.'],
    ['sticky', 'Pressed for time? Take Register. It argues better than I do.'],
  ],
];

export const about = [
  [['year', '2020'], ['sketch', 'night', 560]],
  [
    ['h', 'A compiler and a lot of evenings'],
    ['lead', 'In 2020 the doors closed and the evenings became very long. I was not yet twenty, I had a laptop, and I wanted to know how one small thing worked.'],
    ['p', 'That thing was held up by another thing, and that one by a third, and so on down. I never found the bottom. There was no bootcamp and no computer science degree; there was a compiler that told me I was wrong, patiently, as many times a night as I cared to ask.'],
    ['p', 'Somewhere in there curiosity stopped being a mood and became a habit: find a real problem, build something that solves it, find out why it broke.'],
  ],
  [
    ['h', 'What it costs, what it leaves'],
    ['p', 'Teaching yourself has a price. Nobody hands you a map, so you visit every swamp in person. You learn what an index is because a query took longer than your coffee. You learn about backups in the way everybody learns about backups.'],
    ['p', 'It leaves you something in return. When no teacher tells you that a pattern is good, you have to work out what it is good for. That question turned out to be worth more than any of the answers, because the answers go out of date and the question does not.'],
  ],
  [
    ['gap', 230],
    ['quote', 'But why?'],
    ['p', 'It is still on my whiteboard. I write it next to architecture diagrams, usually my own.'],
    ['p', 'Knowing the syntax lets you build what was asked for. Knowing the reason lets you say, early and politely, that something else was needed.'],
    ['stain'],
  ],
  [['year', '2023'], ['sketch', 'toll', 560]],
  [
    ['h', 'The toll road'],
    ['lead', 'My first systems with real consequences belonged to one of Indonesia’s largest toll road companies. I joined as a software engineer on an internship, while I was still at university.'],
    ['p', 'The work was backend development and system integration. Integration is the polite word for persuading two programs that have never met to trust each other. Each of them is right, on its own terms, and the terms are never the same.'],
    ['p', 'It is diplomacy with stack traces, and I found that I enjoyed it.'],
  ],
  [
    ['h', 'What a purchase teaches you'],
    ['p', 'Part of that year went into a procurement monitoring platform, one that follows purchasing across the whole organisation.'],
    ['p', 'From outside, a purchase looks like a single event. From inside it is a long conversation: a request, an approval, a contract, a delivery, an invoice, each kept by a different desk in a different file. Monitoring it means getting all of those desks to finish the same sentence.'],
    ['p', 'I have been building versions of that sentence ever since. You will find a later one in the Register, under E-PROC.'],
  ],
  [
    ['sketch', 'chain', 430],
    ['quote', 'Every system is somebody’s paperwork that learned to walk.'],
    ['p', 'So before I open an editor I ask to see the paperwork: the real folder, with the notes in the margin. The notes are usually where the requirements are.'],
  ],
  [['year', '2024'], ['sketch', 'boat', 560]],
  [
    ['h', 'The ministry'],
    ['lead', 'The Ministry of Marine Affairs and Fisheries recruited me in 2024, before I had graduated. The job came with a long title and a great many boats.'],
    ['p', 'Indonesia is mostly sea. The people who work on it need training, examination and papers, and each of those steps is a system somebody has to build and somebody else has to trust. That year I shipped several of them, and helped an older one to run faster: the one that issues certificates to fishing crews.'],
  ],
  [
    ['h', 'A signature you can check'],
    ['sketch', 'certificate', 400],
    ['p', 'Wet ink is easy to copy and hard to verify. An electronic signature is the other way round. I built the integration with BSRE, the national certification authority, so that a certificate can prove by itself who signed it and that nothing in it has been changed.'],
    ['p', 'Nobody applauds when it works. The document simply stops being an argument.'],
  ],
  [
    ['h', 'Crews, cadets, centres'],
    ['p', 'The Fishery Crew Exam Application looks after examination day. The Fishery Cadets Management System keeps track of the young people who will be on those boats a few years from now. A third system follows how training centres are performing, across the whole country.'],
    ['p', 'Three different screens for three different rooms. Underneath they share one concern: that a person who did the work can show it, and that the number in the report is the number on the ground.'],
  ],
  [['year', 'now'], ['sketch', 'garage', 560]],
  [
    ['h', 'Where I stand today'],
    ['lead', 'These days I specialise in the back of the house and can cook in the front: services, system integration, microservice architecture, and the interfaces people meet them through.'],
    ['p', 'What I care about most is what happens after the launch. The applause lasts an afternoon. The system has to answer at seven in the morning, two years later, for someone who has never heard of me. I build for that person.'],
  ],
  [
    ['p', 'You crossed the quay in about a minute. It took me a little longer, and I came by a stranger route: a pandemic, a mathematics degree, a toll road, and then the sea.'],
    ['p', 'I would not straighten it. Every detour left a tool on the bench.'],
    ['sketch', 'anchor', 420],
  ],
];

/** One opening of four pages for each entry in `capabilities`. */
export const capabilityStories = {
  fullstack: {
    says: 'One request, all the way down and back up again.',
    story: [
      ['h', 'The whole length of it'],
      ['lead', 'A button is the end of a long story. Someone presses it, and a request goes down through an interface, a service and a schema, and comes back carrying an answer.'],
      ['p', 'I work along the whole length of that journey, with Next.js at the top, Go or Node.js in the middle, and a database that was thought about before anyone drew a screen. It means fewer hand-overs, and fewer places for a requirement to fall between two people who each believed the other had it.'],
    ],
    practice: [
      ['h', 'In practice'],
      ['p', 'E-LAUT is the clearest example. The same platform serves a visitor looking for a course, a participant following one, an instructor, a training centre, and an administrator at headquarters.'],
      ['p', 'Five people, five very different screens, one truth underneath. Get the schema wrong and all five will tell you about it, on the same day.'],
      ['aside', 'See Register, under E-LAUT.'],
    ],
    rule: 'Draw the table before you draw the page.',
    after: 'A screen can be redrawn in an afternoon. Data that was modelled badly stays, and it charges interest.',
  },
  backend: {
    says: 'One door in, and each service minds its own store.',
    story: [
      ['h', 'The part nobody photographs'],
      ['lead', 'This is my home ground: services, APIs, queues, and the quiet agreements between them.'],
      ['p', 'I design for the traffic a system will really meet. Not the million users on the slide, but the two thousand who all arrive at eight o’clock on the day registration opens. That means knowing what happens when a dependency is slow, when a request arrives twice, and when somebody restarts the machine in the middle of it.'],
      ['p', 'The operational detail is not the last ten per cent. It is the job.'],
    ],
    practice: [
      ['h', 'In practice'],
      ['p', 'Most of what I run in production is written in Go with Fiber, on MySQL, inside Docker, behind Nginx. It is a deliberately unexciting arrangement. Each piece is well understood, each can be replaced without waking the others, and a new colleague can read the whole thing in a day.'],
      ['p', 'When a certificate has to be signed electronically, the service that asks and the authority that answers are strangers to each other. Making that conversation dependable is backend work in one sentence.'],
    ],
    rule: 'Boring at three in the morning is a feature.',
    after: 'Nobody has ever been grateful for a clever outage.',
  },
  data: {
    says: 'Six bars. A decision usually rests on one of them.',
    story: [
      ['h', 'The figure that decides'],
      ['lead', 'Every office has more numbers than it can use. The work is to find the one the decision actually rests on, and then to be sure of it.'],
      ['p', 'I clean operational data, look at it from several sides, and only then draw something. A chart is a claim. Before I put one in front of a director I want to know what it would take for it to be wrong.'],
      ['p', 'This is where the mathematics comes back, and it is always pleased to be asked.'],
    ],
    practice: [
      ['h', 'In practice'],
      ['p', 'For fun, if that is the word, I took twenty-seven years of Jakarta’s climate records and tried to learn something about its rain. Cleaning came first, then looking, then more looking. The regression is the last page of that story and the shortest.'],
      ['p', 'At work the same habit goes into dashboards: procurement against plan, performance against target, and what is left of the budget with a quarter still to go.'],
      ['aside', 'See Register, under BMKG-EDA and SICEPATKU.'],
    ],
    rule: 'Clean first. Conclude later.',
    after: 'If the answer looks exciting, check the join.',
  },
  ai: {
    says: 'Of all the paths through, one is worth lighting.',
    story: [
      ['h', 'Only where it earns its place'],
      ['lead', 'A model is a colleague who is quick, well read, and sometimes confidently mistaken. You would not let that colleague sign a certificate. You might gladly let them draft the letter.'],
      ['p', 'So I start from the task and not from the model. Is there a pattern here that a rule cannot catch? Can somebody check the output? What happens on the day it is wrong? If those three have good answers, machine learning or a language model goes in. If they don’t, an if-statement is still a fine piece of engineering.'],
    ],
    practice: [
      ['h', 'In practice'],
      ['p', 'I began with a small one: a neural network that sorts a menu by its tea content. It is a modest problem, which made it a good teacher. There was nowhere to hide a bad split between training and test.'],
      ['p', 'I also work with AI coding tools every day. They write quickly. I read slowly. It is a good division of labour, provided nobody swaps the roles.'],
      ['aside', 'See Register, under ANN-TEA.'],
    ],
    rule: 'Trust it exactly as far as you can check it.',
    after: 'Then extend the checking, not the trust.',
  },
};

export const capabilityEnd = [
  ['h', 'How a job goes'],
  ['p', 'First I listen, and ask to see how the work is done today, spreadsheet and all. Then I write down what I understood, so that you can tell me where I am wrong while it is still cheap.'],
  ['p', 'After that I build the smallest version that is truly useful, put it in front of the people who will use it, and let them correct us both. It goes on like that until the system has become dull, dependable, and theirs.'],
  ['sketch', 'cup', 330],
];

export const stackIntro = [[
  ['h', 'On choosing tools'],
  ['lead', 'I have been faithful to very few tools and grateful to many. This book lists the ones I would pack again.'],
  ['p', 'The short version fits on a label: Go and Fiber for services, Next.js for interfaces, MySQL underneath, Docker around it. Python when the problem is a dataset rather than a system.'],
  ['p', 'The longer version is about reasons, because a list of logos tells you what someone has touched and nothing about what they would reach for at a bad moment.'],
  ['stain'],
], [
  ['gap', 90],
  ['sketch', 'cup', 420],
  ['quote', 'Pick tools the next person can live with.'],
  ['p', 'Someone will open this system after me, probably on a bad day. I choose with that person in the room.'],
]];

export const stackStories = {
  languages: [
    ['p', 'Go is my first choice for anything that has to stay up. It is small enough to hold in your head, it says what it means, and it compiles to one file that you can carry to a server and forget about.'],
    ['p', 'TypeScript is for wherever people are looking, because a type error at my desk is cheaper than a blank screen at theirs. Python is for questions about data. SQL is for most of the questions people believe need Python.'],
    ['p', 'PHP taught me that a language does not have to be fashionable to be holding up half the web. C++ taught me humility.'],
  ],
  frameworks: [
    ['p', 'Fiber keeps a Go service thin: routes, middleware, and out of the way. Next.js lets one project hold the page, the data behind it and the loading state in between. FastAPI and Flask put a clean door on a Python model. Laravel is what you reach for when the deadline is real and the team already knows it.'],
    ['p', 'On the surface, Tailwind and Shadcn UI let me keep a design consistent without arguing with a stylesheet. The rest I know well enough to walk into someone else’s codebase and be useful by the afternoon.'],
  ],
  infrastructure: [
    ['p', 'Docker, so that “it works on my machine” becomes a deployment strategy rather than an excuse. Linux underneath, Nginx at the door, Google Cloud when the machine should be somebody else’s problem.'],
    ['p', 'GitHub Actions does the releasing, because a release that depends on my memory will one day depend on my mood. Git remembers everything, including the commit messages I would rather it did not.'],
    ['p', 'If a server can be rebuilt from a file, you are allowed to sleep. That is the entire philosophy.'],
  ],
  datastores: [
    ['p', 'MySQL sits under most of the systems I run. It is not there out of habit: it is well understood, the people who inherit the system can look after it, and it rarely surprises anybody.'],
    ['p', 'PostgreSQL when the data has opinions of its own. MongoDB when its shape truly varies, which is less often than people say. Redis for whatever has to be quick and may be forgotten.'],
    ['p', 'Choosing a database is choosing which mistakes will be hard to make. I spend longer on this page than on any other.'],
  ],
  tooling: [
    ['p', 'VS Code is the workshop. Claude Code, Copilot, Codex, Antigravity and ChatGPT are the apprentices: tireless, fast, and in need of supervision.'],
    ['p', 'I let them do the typing and the first draft. The decisions about what to build, where a boundary goes and what must never happen stay on my side of the desk, together with the responsibility.'],
    ['p', 'The oldest tool isn’t on the list. It is the mug to the right of the keyboard.'],
  ],
};

export const stackEnd = [
  ['h', 'None of this is the point'],
  ['p', 'Tools change. In five years half of this book will look quaint, and I will have to print another.'],
  ['p', 'What carries over is slower to learn and harder to list: how to split a problem, how to name a thing, how to notice when two teams use one word for two ideas. I would hire for that. I hope you do too.'],
  ['sketch', 'anchor', 420],
];

/** Register: `look` goes under the picture, `story` on the facing page. */
export const projectStories = {
  'E-LAUT': {
    look: 'The front door. Behind it are participants, instructors, training centres and headquarters, each with a view of their own.',
    story: [
      'The national platform for training and certification in the marine and fisheries sector. A person can find a course, register, attend, and come away with a certificate that anyone can check by its number.',
      'The hard part was never any single screen. It was letting every training centre work in its own way while headquarters still sees one country. Most of the engineering went into that sentence.',
    ],
  },
  'E-LATAR': {
    look: 'Cadets, lecturers, internships, alumni: a whole campus, folded into tables that people can filter.',
    story: [
      'The ministry runs its own academies, and an academy is a small town. It has students, lecturers, staff, buildings, partners, and a great deal of history.',
      'E-LATAR is the town’s register. It manages education and digital learning in one place, so that a question like “how many cadets are on placement this term?” is answered by a filter and not by a week of telephone calls.',
    ],
  },
  'E-PROC': {
    look: 'Contracts, progress and money on one page, which is where they were always supposed to meet.',
    story: [
      'Building a classroom involves a plan, a budget, a contract, a contractor and a calendar, and they drift apart the moment nobody is watching.',
      'This dashboard watches. It follows procurement, budgeting and realisation for educational infrastructure, and sets physical progress next to financial progress. When the two disagree, that is the row somebody should ring about.',
    ],
  },
  SIKAP: {
    look: 'Examination day, seen from the organiser’s side of the table.',
    story: [
      'Before someone may serve on a fishing vessel in certain roles, they have to pass an examination against official standards. SIKAP runs that process from start to finish: scheduling, participants, the exam itself, and the evaluation afterwards.',
      'An exam system has one unusual requirement. It must be fair, and it must be seen to be fair: the same standard, the same clock, the same rules, whoever is sitting there.',
    ],
  },
  SICEPATKU: {
    look: 'IKU stands for key performance indicators. The name is a small joke in Indonesian about being quick.',
    story: [
      'Targets are set in January and remembered in December. This system is for the months in between.',
      'It tracks performance indicators for training and extension programmes from entry to final report, so that a number on a slide can be followed back to the work that produced it. The best feature is a social one: people argue about what to do next, and no longer about whose spreadsheet is current.',
    ],
  },
  'BMKG-EDA': {
    look: 'Rainfall over Jakarta. The city has opinions about this subject.',
    story: [
      'Twenty-seven years of Jakarta’s climate records. I wanted to know whether the rain has a pattern you can put a line through.',
      'I cleaned the records, explored them, and fitted a linear regression to forecast rainfall. The forecast is a student’s forecast, and I would not cancel a wedding over it. The lesson stayed, though: look at the data for a long time before you ask it for an opinion.',
    ],
  },
  'ANN-TEA': {
    look: 'A small network with a small question: is there tea in it?',
    story: [
      'An artificial neural network that sorts items on a Starbucks menu by whether they contain tea, taken the whole way from raw table to evaluation.',
      'Nobody needed this. That was the appeal. With nothing at stake I could take each step slowly and see for myself what preprocessing changes, what the network learns, and how easily a good score can flatter you.',
    ],
  },
  'DEMO-ELAUT': {
    look: 'Open it and wander. Nothing you press can reach a real server.',
    story: [
      'The systems at work hold real people’s data, so I cannot simply hand you a login. I made a double instead: the E-LAUT front end, running entirely in your browser on invented data.',
      'You can walk through the participant’s dashboard, the course catalogue, the certificate check and the admin’s master data. What you change stays in your own browser, and disappears when you clear it.',
    ],
  },
  'DEMO-KELAS': {
    look: 'Kelas Santai means “the relaxed class”. The checkout is relaxed as well: it never charges you.',
    story: [
      'An online course platform with all the usual rooms: a catalogue, lessons with quizzes, mentors, a cart, and an admin panel behind the curtain.',
      'In this version the payment always succeeds, because it is pretending. Everything around it behaves as it should, including the progress you make through a lesson, which is remembered until you come back.',
    ],
  },
  'DEMO-KNMP': {
    look: 'The map is the way in. Zoom in until the country turns into villages.',
    story: [
      'A dashboard for training people in fishing villages across the archipelago. It brings together participants, trainers, attendance and teaching material, and spreads them over an interactive map.',
      'The people in this demo are invented. The problem is not: when a programme covers a country made of islands, “where” is the first question anybody asks, so the map does most of the talking.',
    ],
  },
  'DEMO-PUSLAT': {
    look: 'The same week, seen by the head of the centre and by a working team, is two different weeks.',
    story: [
      'A management dashboard for a training centre: a calendar of major events, activities, budget, reports and documents.',
      'Its real subject is roles. The head of the centre sees everything and wants a summary. A team sees its own work and wants to finish the report. One application, two kinds of patience. Try signing in as each of them.',
    ],
  },
  'DEMO-LMS': {
    look: 'Answer the quiz badly on purpose. It is the quickest way to see how the course reacts.',
    story: [
      'A self-paced learning site. A course is divided into sections, each section holds its material and ends with a test, and the certificate waits at the far end.',
      'The front end talks to a mocked API, which is why it can stand here on its own. The admin panel is open for reading. It will politely decline to be edited.',
    ],
  },
  'DEMO-RAS': {
    look: 'Trainers, participants and places. The interesting part is getting all three into the same week.',
    story: [
      'Suppose you have trainers in one table, participants in another, and sites scattered over the map. Who goes where, when, and what will it cost?',
      'This demo covers placement and monitoring: distribution schedules, progress, teaching materials, Excel in and out, and a cost simulation that lets you be wrong on a screen before you are wrong with a budget.',
    ],
  },
  'DEMO-ELATAR': {
    look: 'The double of E-LATAR. The names are invented, the filters are real.',
    story: [
      'The academic portal again, this time in a form you can take apart. Educators, students, internships and campus facilities, each with a table, a form and a detail page.',
      'Edit something and reload. Your change is still there, kept by the browser and not by a server. It is a small trick, and it makes a demo feel like a place instead of a picture.',
    ],
  },
  'DEMO-PROGLAT': {
    look: 'A catalogue does one thing: it helps you stop looking.',
    story: [
      'The training programme catalogue, with search and filters in front and a small workshop behind, where an administrator can add, edit and remove programmes.',
      'It is the simplest thing in this book, and I left it in on purpose. A list that loads fast, filters honestly and says clearly how many places are left does more good than most dashboards.',
    ],
  },
  'DEMO-SKD': {
    look: 'One hundred and ten questions, one hundred minutes. Bring coffee.',
    story: [
      'A practice run for the civil service entrance test. It keeps the real proportions, with 110 questions in 100 minutes across TWK, TIU and TKP, and scores each part by its own rules.',
      'When the time is up it hands your paper in for you, as the real one does. Then comes the useful half: every answer reviewed, and a history that shows whether you are improving.',
    ],
  },
};

export const contactPages = [
  [
    ['h', 'So, that folder'],
    ['lead', 'You came by boat, crossed the quay, and stepped over a good deal of my paperwork, all the while holding a yellow folder. I have been wondering what is in it.'],
    ['p', 'Perhaps it is a process that still lives in seven spreadsheets. Perhaps it is a system that works, except on Mondays. Perhaps it is one sentence and a deadline. All of those are good beginnings, and I have started from less.'],
  ],
  'write',
  [
    ['h', 'What to put in the letter'],
    ['sketch', 'letter', 420],
    ['p', 'Tell me who will use it, what they do today, and what goes wrong. Two paragraphs are plenty. You don’t need a specification, and you don’t need to know the right words. Finding them is part of the job.'],
  ],
  [
    ['h', 'What happens next'],
    ['p', 'I answer within twenty-four hours on weekdays, Jakarta time. The first reply is usually questions. If I am the wrong person for the work I will say so, and save us both a month.'],
    ['p', 'If I am the right one, we talk, I write down what I understood, and you correct it. Nothing gets built before that page is true.'],
    ['sticky', 'Open to full-time roles and contracts. Remote is welcome.'],
  ],
  'elsewhere',
  [
    ['h', 'About this garage'],
    ['p', 'The boat, the quay, the hall and the two of us were modelled in Blender, by script, and are drawn in your browser with three.js. The light was baked at a quarter past golden hour. The engine you heard is not a recording: it is arithmetic, one stroke at a time.'],
    ['p', 'The books are real, at least in the sense that matters. Everything they link to can be opened.'],
  ],
  [
    ['quote', 'Mind the step on your way out.'],
    ['p', 'The skipper will wait, he always does. And if you left the folder on my desk, I have probably started reading it.'],
    ['sketch', 'anchor', 420],
  ],
];

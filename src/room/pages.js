/**
 * What is printed in each volume. A page is { text, links, draw(ink) };
 * `text` and `links` also feed the HUD, so the books stay readable without sight
 * of the canvas.
 */
import { EMAIL, capabilities, channels, projects, stack, status } from '../content/portfolio';
import * as told from '../content/books';
import { sketches } from './sketches';

export const PAGE_W = 1024;
export const PAGE_H = 1434;
const M = 104;
const INNER = PAGE_W - M * 2;

const PAPER = '#efe6d1';
const INK = '#241d15';
const SOFT = '#75684f';
const RULE = '#c9bb9c';
const SPOT = '#a8480f';
const SERIF = '"IBM Plex Serif", Georgia, serif';
const MONO = '"IBM Plex Mono", ui-monospace, monospace';

export const loadFonts = () => Promise.all(
  [`400 40px ${SERIF}`, `600 40px ${SERIF}`, `400 30px ${MONO}`, `600 30px ${MONO}`, `italic 400 40px ${SERIF}`].map((f) => document.fonts.load(f)),
).catch(() => {});

const images = new Map();
function image(src) {
  if (!images.has(src)) {
    images.set(src, new Promise((done) => {
      const img = new Image();
      img.onload = () => done(img);
      img.onerror = () => done(null);
      img.src = import.meta.env.BASE_URL + src.replace(/^\.\//, '');
    }));
  }
  return images.get(src);
}

/** Drawing cursor over one page canvas. */
function inkFor(ctx, regions) {
  const ink = {
    ctx, y: M + 96,
    font(size, face = SERIF, weight = 400, style = 'normal') {
      ctx.font = `${style} ${weight} ${size}px ${face}`;
      ctx.letterSpacing = '0px';
      return ink;
    },
    lines(text, width) {
      const out = [];
      let line = '';
      for (const word of text.split(' ')) {
        const next = line ? `${line} ${word}` : word;
        if (ctx.measureText(next).width > width && line) {
          out.push(line);
          line = word;
        } else line = next;
      }
      return [...out, line];
    },
    write(text, { size = 38, face = SERIF, weight = 400, style = 'normal', color = INK, lead = 1.5, x = M, width = INNER, after = 0 } = {}) {
      ink.font(size, face, weight, style);
      ctx.fillStyle = color;
      for (const line of ink.lines(text, width)) {
        ink.y += size * lead;
        ctx.fillText(line, x, ink.y - size * (lead - 1) * 0.5);
      }
      ink.y += after;
      return ink;
    },
    title: (t, size = 74) => ink.write(t, { size, weight: 600, lead: 1.14, after: 30 }),
    body: (t, o) => ink.write(t, { size: 45, lead: 1.5, after: 26, ...o }),
    note: (t, o) => ink.write(t, { size: 27, face: MONO, color: SOFT, lead: 1.6, ...o }),
    rule(gap = 30, color = RULE) {
      ink.y += gap;
      ctx.fillStyle = color;
      ctx.fillRect(M, ink.y, INNER, 2);
      ink.y += gap;
      return ink;
    },
    pair(key, value, color = INK) {
      const top = ink.y;
      ink.write(key, { size: 27, face: MONO, color: SOFT, lead: 1.7, width: 200 });
      ink.y = top;
      ink.write(value, { size: 35, color, lead: 1.4, x: M + 218, width: INNER - 218, after: 24 });
      return ink;
    },
    link(label, region, { size = 38, x = M, color = SPOT } = {}) {
      ink.font(size, SERIF, 600);
      ctx.fillStyle = color;
      const w = ctx.measureText(label).width;
      ink.y += size * 1.6;
      ctx.fillText(label, x, ink.y);
      ctx.fillRect(x, ink.y + 9, w, 3);
      regions.push({ x: x - 16, y: ink.y - size * 1.2, w: w + 32, h: size * 1.8, ...region });
      return ink;
    },
    plate(img, h, { fit = 'cover', top = true } = {}) {
      const r = Math[fit === 'cover' ? 'max' : 'min'](INNER / img.width, h / img.height);
      const sw = INNER / r;
      const sh = h / r;
      ctx.drawImage(img, (img.width - sw) / 2, top ? 0 : (img.height - sh) / 2, sw, sh, M, ink.y, INNER, h);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.strokeRect(M, ink.y, INNER, h);
      ink.y += h;
      return ink;
    },
  };
  return ink;
}

let fibre = null;
/** Faint paper tooth, shared by all pages. */
function paperTooth() {
  if (fibre) return fibre;
  fibre = document.createElement('canvas');
  fibre.width = 256;
  fibre.height = 256;
  const c = fibre.getContext('2d');
  const d = c.createImageData(256, 256);
  for (let i = 0; i < d.data.length; i += 4) {
    d.data[i] = 90;
    d.data[i + 1] = 66;
    d.data[i + 2] = 30;
    d.data[i + 3] = Math.random() * 15;
  }
  c.putImageData(d, 0, 0);
  return fibre;
}

export async function paint(canvas, book, index) {
  const page = book.pages[index];
  const ctx = canvas.getContext('2d');
  const regions = [];
  const img = page?.image ? await image(page.image) : null;
  ctx.fillStyle = page ? PAPER : book.end;
  ctx.fillRect(0, 0, PAGE_W, PAGE_H);
  ctx.fillStyle = ctx.createPattern(paperTooth(), 'repeat');
  ctx.fillRect(0, 0, PAGE_W, PAGE_H);
  if (!page) return regions;
  const ink = inkFor(ctx, regions);
  if (index > 0) {
    ink.font(24, MONO);
    ctx.fillStyle = SOFT;
    ctx.fillText(book.title, M, M);
    const folio = String(index + 1);
    const right = index % 2 === 0;
    ctx.fillText(folio, right ? PAGE_W - M - ctx.measureText(folio).width : M, PAGE_H - 70);
  }
  page.draw(ink, img);
  regions.end = ink.y;                         // where the text stopped, for the overflow check
  return regions;
}

// ---------------------------------------------------------------- drawings
const strokes = (ctx, color = INK, w = 4) => {
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
};

const diagrams = {
  /** A request falling through the layers. */
  fullstack({ ctx }) {
    ['antarmuka', 'layanan', 'skema'].forEach((name, i) => {
      const y = 420 + i * 230;
      strokes(ctx);
      ctx.beginPath();
      ctx.moveTo(512, y - 110);
      ctx.lineTo(850, y);
      ctx.lineTo(512, y + 110);
      ctx.lineTo(174, y);
      ctx.closePath();
      ctx.fillStyle = PAPER;
      ctx.fill();
      ctx.stroke();
      ctx.font = `400 30px ${MONO}`;
      ctx.fillStyle = i === 1 ? SPOT : INK;
      ctx.fillText(name, 512 - ctx.measureText(name).width / 2, y + 10);
    });
  },
  /** One gateway, several services, one store each. */
  backend({ ctx }) {
    strokes(ctx);
    const row = [220, 512, 804];
    row.forEach((x) => {
      ctx.beginPath();
      ctx.moveTo(512, 440);
      ctx.bezierCurveTo(512, 560, x, 520, x, 640);
      ctx.moveTo(x, 770);
      ctx.lineTo(x, 890);
      ctx.stroke();
      ctx.strokeRect(x - 100, 640, 200, 130);
      ctx.beginPath();
      ctx.ellipse(x, 910, 80, 26, 0, 0, 7);
      ctx.moveTo(x - 80, 910);
      ctx.lineTo(x - 80, 1010);
      ctx.ellipse(x, 1010, 80, 26, 0, Math.PI, 0, true);
      ctx.lineTo(x + 80, 910);
      ctx.stroke();
    });
    ctx.fillStyle = SPOT;
    ctx.fillRect(392, 330, 240, 110);
  },
  /** Bars, with the one that matters picked out. */
  data({ ctx }) {
    strokes(ctx);
    [230, 340, 300, 470, 430, 640].forEach((h, i) => {
      ctx.fillStyle = i === 5 ? SPOT : 'transparent';
      ctx.fillRect(150 + i * 124, 1030 - h, 96, h);
      ctx.strokeRect(150 + i * 124, 1030 - h, 96, h);
    });
    ctx.beginPath();
    ctx.moveTo(120, 1030);
    ctx.lineTo(904, 1030);
    ctx.stroke();
  },
  /** A small network, one path lit. */
  ai({ ctx }) {
    const layers = [3, 5, 5, 2].map((n, i) => Array.from({ length: n }, (_, k) => [180 + i * 222, 690 + (k - (n - 1) / 2) * 150]));
    layers.slice(1).forEach((layer, i) => layers[i].forEach((a) => layer.forEach((b) => {
      strokes(ctx, RULE, 2.5);
      ctx.beginPath();
      ctx.moveTo(...a);
      ctx.lineTo(...b);
      ctx.stroke();
    })));
    const lit = [layers[0][1], layers[1][3], layers[2][1], layers[3][0]];
    strokes(ctx, SPOT, 6);
    ctx.beginPath();
    lit.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p)));
    ctx.stroke();
    layers.flat().forEach((p) => {
      strokes(ctx, lit.includes(p) ? SPOT : INK);
      ctx.beginPath();
      ctx.arc(...p, 34, 0, 7);
      ctx.fillStyle = lit.includes(p) ? SPOT : PAPER;
      ctx.fill();
      ctx.stroke();
    });
  },
};

// ---------------------------------------------------------------- volumes
const titlePage = (title, lead) => ({
  text: `${title}. ${lead}`,
  draw(ink) {
    ink.y = 420;
    ink.write(title, { size: 98, weight: 600, lead: 1.08, after: 34 });
    ink.ctx.fillStyle = SPOT;
    ink.ctx.fillRect(M, ink.y, 96, 6);
    ink.y += 40;
    ink.body(lead, { color: SOFT });
  },
});

/** Running text sets at this size; about 45 characters to the line. */
const TEXT = { size: 38, lead: 1.46, after: 26 };

const blocks = {
  h: (ink, t) => ink.title(t, 66),
  p: (ink, t) => ink.body(t, TEXT),
  /** Opening paragraph: the first letter stands three lines tall. */
  lead(ink, t) {
    const { ctx } = ink;
    const line = TEXT.size * TEXT.lead;
    const top = ink.y;
    ink.font(162, SERIF, 600);
    const cap = ctx.measureText(t[0]).width + 16;
    ctx.fillStyle = SPOT;
    ctx.fillText(t[0], M - 4, top + line * 2.72);
    ink.font(TEXT.size);
    ctx.fillStyle = INK;
    let rest = t.slice(1).trimStart();
    for (let i = 0; i < 3 && rest; i += 1) {
      const [first] = ink.lines(rest, INNER - cap);
      ink.y += line;
      ctx.fillText(first, M + cap, ink.y - TEXT.size * (TEXT.lead - 1) * 0.5);
      rest = rest.slice(first.length).trimStart();
    }
    if (rest) ink.write(rest, TEXT);
    else ink.y = Math.max(ink.y, top + line * 3) + TEXT.after;
  },
  quote(ink, t) {
    ink.y += 16;
    ink.ctx.fillStyle = SPOT;
    const top = ink.y + 14;
    ink.write(t, { size: 62, weight: 600, lead: 1.2, x: M + 40, width: INNER - 40 });
    ink.ctx.fillStyle = SPOT;
    ink.ctx.fillRect(M, top, 8, ink.y - top);
    ink.y += 48;
  },
  gap(ink, h) { ink.y += h; },
  aside: (ink, t) => ink.write(t, { size: 34, style: 'italic', color: SOFT, lead: 1.45, x: M + 60, width: INNER - 60, after: 24 }),
  sticky(ink, t) {
    const { ctx } = ink;
    ink.font(36, SERIF, 400, 'italic');
    const lines = ink.lines(t, 470);
    const h = lines.length * 50 + 76;
    ctx.save();
    ctx.translate(PAGE_W - M - 300, ink.y + 34 + h / 2);
    ctx.rotate(-0.04);
    ctx.shadowColor = 'rgba(50,35,10,.35)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 9;
    ctx.fillStyle = '#f2cf5b';
    ctx.fillRect(-280, -h / 2, 560, h);
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = INK;
    lines.forEach((l, i) => ctx.fillText(l, -240, -h / 2 + 72 + i * 50));
    ctx.restore();
    ink.y += h + 64;
  },
  sketch(ink, name, h) {
    ink.ctx.save();
    ink.ctx.translate(M, ink.y);
    sketches[name](ink.ctx, INNER, h);
    ink.ctx.restore();
    ink.y += h + 30;
  },
  year(ink, t) {
    ink.y = 170;
    ink.write(t, { size: 300, weight: 600, lead: 1.08, color: SPOT, after: 40 });
  },
  /** A print, taped in at a slight angle. */
  photo(ink, _src, h, caption, img) {
    const { ctx } = ink;
    const w = 720;
    ctx.save();
    ctx.translate(PAGE_W / 2, ink.y + (h + 130) / 2);
    ctx.rotate(-0.022);
    ctx.shadowColor = 'rgba(50,35,10,.4)';
    ctx.shadowBlur = 26;
    ctx.shadowOffsetY = 10;
    ctx.fillStyle = '#fbf8f0';
    ctx.fillRect(-w / 2 - 30, -(h + 130) / 2, w + 60, h + 130);
    ctx.shadowColor = 'transparent';
    if (img) {
      const k = Math.max(w / img.width, h / img.height);
      ctx.drawImage(img, (img.width - w / k) / 2, (img.height - h / k) * 0.72, w / k, h / k, -w / 2, -(h + 130) / 2 + 30, w, h);
    }
    ink.font(32, SERIF, 400, 'italic');
    ctx.fillStyle = INK;
    ctx.fillText(caption, -w / 2 + 4, (h + 130) / 2 - 36);
    ctx.fillStyle = 'rgba(214,190,130,.75)';
    for (const [x, a] of [[-w / 2 + 20, -0.5], [w / 2 - 20, 0.45]]) {
      ctx.save();
      ctx.translate(x, -(h + 130) / 2 + 8);
      ctx.rotate(a);
      ctx.fillRect(-90, -24, 180, 48);
      ctx.restore();
    }
    ctx.restore();
    ink.y += h + 150;
  },
  /** Somebody put a mug down here. */
  stain(ink) {
    const { ctx } = ink;
    ctx.save();
    ctx.translate(PAGE_W - 240, PAGE_H - 250);
    for (let i = 0; i < 90; i += 1) {
      const a = i / 14;
      ctx.beginPath();
      ctx.strokeStyle = `rgba(104,58,20,${0.035 + 0.035 * Math.sin(i * 1.7) ** 2})`;
      ctx.lineWidth = 3 + 5 * Math.sin(i * 2.3) ** 2;
      ctx.ellipse(Math.sin(i) * 2, Math.cos(i * 1.3) * 2, 118 + Math.sin(i * 3.1) * 3, 114 + Math.cos(i * 2.7) * 3, 0, a, a + 1.6 + Math.sin(i));
      ctx.stroke();
    }
    ctx.restore();
  },
};

const spoken = { h: 1, p: 1, lead: 1, quote: 1, aside: 1, sticky: 1, year: 1 };
const sheet = (list, top = 176) => ({
  text: list.filter(([k]) => spoken[k]).map(([, t]) => t).join(' '),
  image: list.find(([k]) => k === 'photo')?.[1],
  draw(ink, img) {
    ink.y = top;
    list.forEach(([kind, ...args]) => blocks[kind](ink, ...args, ...(kind === 'photo' ? [img] : [])));
  },
});

/** Pages that are data rather than prose. */
const special = {
  status: {
    text: status.map((r) => r.join(': ')).join('. '),
    draw(ink) {
      ink.y = 176;
      ink.title('Data singkat', 66);
      ink.body('Untuk yang langsung membuka halaman berisi fakta. Saya juga begitu.', { ...TEXT, color: SOFT });
      ink.rule(18);
      status.forEach(([k, v]) => ink.pair(k, v, k === 'tersedia' ? SPOT : INK));
    },
  },
  write: {
    text: `Tulis ke ${EMAIL}`,
    links: [{ label: EMAIL, href: `mailto:${EMAIL}` }],
    draw(ink) {
      ink.y = 330;
      ink.title('Tulis ke saya', 84);
      ink.body('Satu alamat, satu pembaca. Langsung sampai ke saya, dan semuanya saya baca, kecuali tagihan untuk barang yang tidak pernah saya pesan.', TEXT);
      ink.y += 20;
      ink.link(EMAIL, { href: `mailto:${EMAIL}` }, { size: 50 });
      ink.y += 60;
      ink.note('Jakarta, Indonesia · GMT+7');
    },
  },
  elsewhere: {
    text: 'Di tempat lain: GitHub dan LinkedIn.',
    links: channels.slice(1).map((c) => ({ label: c.key, href: c.href })),
    draw(ink) {
      ink.y = 176;
      ink.title('Di tempat lain', 66);
      ink.body('Kode yang boleh dilihat umum ada di GitHub. Sebagian besar hari kerja saya terjadi di repositori privat, jadi jangan menilai kebunnya dari yang tumbuh melewati pagar.', TEXT);
      ink.link('GitHub', { href: channels[1].href }, { size: 50 });
      ink.y += 16;
      ink.note(channels[1].value, { after: 40 });
      ink.body('Versi saya yang kemejanya disetrika ada di LinkedIn.', TEXT);
      ink.link('LinkedIn', { href: channels[2].href }, { size: 50 });
      ink.y += 16;
      ink.note(channels[2].value);
    },
  },
};
const volume = (pages) => pages.map((p) => (typeof p === 'string' ? special[p] : sheet(p)));

const whoami = [titlePage('Bagja Lazwardi', 'Buku pendek tentang orang yang duduk di depan komputer itu.'), ...volume(told.whoami)];
const about = [titlePage('Perjalanan Saya', 'Dari pintu yang tertutup di tahun 2020 sampai ke pelabuhan, lewat jalan tol.'), ...volume(told.about)];

const capabilityPages = [
  titlePage('Keahlian', 'Apa yang bisa saya angkat dari mejamu, dan bagaimana saya mengerjakannya.'),
  ...capabilities.flatMap((c) => {
    const t = told.capabilityStories[c.name];
    return [
      {
        text: `Diagram: ${c.name}. ${t.says}`,
        draw(ink) {
          diagrams[c.name](ink);
          ink.y = 1130;
          ink.write(t.says, { size: 38, style: 'italic', color: SOFT, lead: 1.4 });
        },
      },
      sheet(t.story),
      sheet(t.practice),
      sheet([['quote', t.rule], ['p', t.after]], 430),
    ];
  }),
  sheet(told.capabilityEnd),
];

const stackPages = [
  titlePage('Perkakas', 'Alat-alat di atas meja kerja, dan kegunaannya masing-masing.'),
  ...told.stackIntro.map((p) => sheet(p)),
  ...stack.flatMap((g) => [
    {
      text: `${g.name}: ${g.items.join(', ')}`,
      draw(ink) {
        ink.y = 180;
        ink.note(g.name, { size: 34, color: SPOT, after: 14 });
        const size = g.items.length > 8 ? 62 : 72;
        g.items.forEach((item) => ink.write(item, { size, weight: 600, lead: 1.42 }));
      },
    },
    sheet(told.stackStories[g.name]),
  ]),
  sheet(told.stackEnd),
];

const OPEN = { systems: 'Buka sistemnya', data: 'Buka proyeknya', demo: 'Buka demonya' };
const half = Math.ceil(projects.length / 2);
const PROJECT_PAGE = 3; // title, two contents pages, then a spread each
const contents = (list, offset) => ({
  text: `Daftar isi: ${list.map((p) => p.title).join(', ')}`,
  links: list.map((p, i) => ({ label: p.title, goto: PROJECT_PAGE + (offset + i) * 2 })),
  draw(ink) {
    ink.y = 180;
    ink.title(offset ? 'Demo' : 'Daftar isi', 60);
    list.forEach((p, i) => {
      const page = PROJECT_PAGE + (offset + i) * 2;
      const { ctx } = ink;
      const top = ink.y;
      ink.link(p.ref, { goto: page }, { size: 36 });
      ink.font(27, MONO);
      ctx.fillStyle = SOFT;
      const right = `${p.year}   ${page + 1}`;
      ctx.fillText(right, PAGE_W - M - ctx.measureText(right).width, ink.y);
      ink.y += 10;
      ink.note(p.client, { size: 24 });
      ink.y = top + 126;
    });
  },
});

const register = [
  titlePage('Daftar Karya', `${projects.length} karya: sistem yang sudah dipakai, olahan data, dan demo yang boleh kamu coba sendiri.`),
  contents(projects.slice(0, half), 0),
  contents(projects.slice(half), half),
  ...projects.flatMap((p) => [
    {
      text: `${p.ref}, ${p.year}, ${p.client}`,
      image: p.image,
      draw(ink, img) {
        ink.y = 200;
        ink.write(p.ref, { size: 76, weight: 600, lead: 1.2, color: SPOT, after: 6 });
        ink.note(`${p.year} · ${p.client}`, { size: 30, after: 60 });
        if (img) ink.plate(img, 510);
        else {
          // No screenshot yet: set the initials as a plate rather than fake one.
          const { ctx } = ink;
          ctx.fillStyle = INK;
          ctx.fillRect(M, ink.y, INNER, 510);
          ink.font(220, SERIF, 600);
          ctx.fillStyle = PAPER;
          const mark = p.ref.replace('DEMO-', '');
          const w = ctx.measureText(mark).width;
          const s = Math.min(220, (220 * (INNER - 90)) / w);
          ink.font(s, SERIF, 600);
          ctx.fillText(mark, M + (INNER - ctx.measureText(mark).width) / 2, ink.y + 255 + s * 0.34);
          ink.y += 510;
        }
        ink.y += 26;
        ink.write(told.projectStories[p.ref].look, { size: 36, style: 'italic', color: SOFT, lead: 1.42 });
      },
    },
    {
      text: `${p.title}. ${told.projectStories[p.ref].story.join(' ')} Dibuat dengan ${p.tech.join(', ')}.`,
      links: [{ label: `${OPEN[p.category]} ↗`, href: p.href }],
      draw(ink) {
        ink.y = 176;
        ink.title(p.title, 60);
        const [first, ...rest] = told.projectStories[p.ref].story;
        blocks.lead(ink, first);
        rest.forEach((t) => blocks.p(ink, t));
        ink.rule(8);
        ink.note(p.tech.join(' · '), { size: 29, after: 14 });
        ink.link(`${OPEN[p.category]} ↗`, { href: p.href }, { size: 46 });
      },
    },
  ]),
];

const contact = [titlePage('Kontak', 'Punya sistem yang perlu dibangun?'), ...volume(told.contactPages)];

/** Page 0 is a right-hand page and the last one a left-hand page, so counts are even. */
const even = (pages) => (pages.length % 2 ? [...pages, {
  text: 'Akhir buku.',
  draw(ink) {
    ink.y = 480;
    blocks.sketch(ink, 'anchor', 420);
  },
}] : pages);

export const BOOKS = [
  { key: 'whoami', title: 'Siapa Saya', cover: '#1f4d53', end: '#d98a2b', pages: even(whoami) },
  { key: 'about', title: 'Perjalanan Saya', cover: '#7a2b22', end: '#d9c49a', pages: even(about) },
  { key: 'capabilities', title: 'Keahlian', cover: '#b9812a', end: '#2c4a4d', pages: even(capabilityPages) },
  { key: 'stack', title: 'Perkakas', cover: '#263650', end: '#c4562f', pages: even(stackPages) },
  { key: 'register', title: 'Daftar Karya', cover: '#33452f', end: '#d6a548', pages: even(register) },
  { key: 'contact', title: 'Kontak', cover: '#c4562f', end: '#1f3f45', pages: even(contact) },
];

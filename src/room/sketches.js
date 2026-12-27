/** Ink drawings for the books. Each draws into a box w × h at the origin, with a slightly unsteady hand. */
const INK = '#241d15';
const SPOT = '#a8480f';
const WASH = 'rgba(168,72,15,.16)';
const SHADE = 'rgba(36,29,21,.09)';

function pen(ctx) {
  let seed = 11;
  const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 - 0.5; };
  const p = {
    color: INK,
    w: 4,
    /** Points joined by lines that wander a little, gone over twice. */
    line(pts, { close = false, fill = null, twice = true, w = p.w, color = p.color } = {}) {
      const all = close ? [...pts, pts[0]] : pts;
      if (fill) {
        ctx.beginPath();
        all.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        ctx.fillStyle = fill;
        ctx.fill();
      }
      ctx.strokeStyle = color;
      ctx.lineWidth = w;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let pass = 0; pass < (twice ? 2 : 1); pass += 1) {
        ctx.globalAlpha = pass ? 0.35 : 1;
        ctx.beginPath();
        all.forEach(([x, y], i) => {
          const q = [x + rand() * 3, y + rand() * 3];
          if (!i) ctx.moveTo(...q);
          else {
            const [a, b] = all[i - 1];
            const l = Math.min(7, Math.hypot(x - a, y - b) * 0.02);
            ctx.quadraticCurveTo((a + x) / 2 + rand() * l * 2, (b + y) / 2 + rand() * l * 2, ...q);
          }
        });
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      return p;
    },
    box: (x, y, w, h, o) => p.line([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], { close: true, ...o }),
    arc(x, y, rx, ry = rx, from = 0, to = Math.PI * 2, o = {}) {
      const n = 26;
      return p.line(Array.from({ length: n + 1 }, (_, i) => {
        const a = from + ((to - from) * i) / n;
        return [x + Math.cos(a) * rx, y + Math.sin(a) * ry];
      }), { ...o });
    },
    hatch(x, y, w, h, gap = 14, o) {
      for (let k = -h; k < w; k += gap) {
        const x0 = Math.max(0, k);
        const x1 = Math.min(w, k + h);
        if (x1 > x0) p.line([[x + x0, y + h - (x0 - k)], [x + x1, y + h - (x1 - k)]], { twice: false, w: 2, ...o });
      }
      return p;
    },
    waves(y, x0, x1, n = 3) {
      for (let r = 0; r < n; r += 1) {
        const pts = [];
        for (let x = x0 + r * 46; x <= x1 - r * 60; x += 16) pts.push([x, y + r * 26 + Math.sin(x / 19 + r) * 6]);
        p.line(pts, { twice: false, w: 3 });
      }
      return p;
    },
  };
  return p;
}

export const sketches = {
  /** A lit screen, a dark window, a moon. */
  night(ctx, w, h) {
    const p = pen(ctx);
    p.box(w * 0.08, h * 0.04, w * 0.38, h * 0.5, { fill: '#2a2f38' });
    p.line([[w * 0.27, h * 0.04], [w * 0.27, h * 0.54]]).line([[w * 0.08, h * 0.29], [w * 0.46, h * 0.29]]);
    ctx.fillStyle = '#e9d9ad';
    ctx.beginPath();
    ctx.arc(w * 0.36, h * 0.16, 30, 0, 7);
    ctx.fill();
    [[0.13, 0.12], [0.2, 0.2], [0.17, 0.42], [0.4, 0.4], [0.32, 0.47]].forEach(([x, y]) => ctx.fillRect(w * x, h * y, 5, 5));
    p.line([[0, h * 0.84], [w, h * 0.84]], { w: 6 });
    p.box(w * 0.5, h * 0.42, w * 0.34, h * 0.33, { fill: '#f3cf86' });
    p.line([[w * 0.62, h * 0.75], [w * 0.6, h * 0.84]]).line([[w * 0.72, h * 0.75], [w * 0.74, h * 0.84]]);
    [0.48, 0.53, 0.58, 0.63, 0.68].forEach((y, i) => p.line([[w * 0.54, h * y], [w * (0.62 + ((i * 37) % 5) * 0.035), h * y]], { twice: false, color: i === 3 ? SPOT : INK }));
    ctx.fillStyle = 'rgba(243,207,134,.35)';
    ctx.beginPath();
    ctx.moveTo(w * 0.5, h * 0.75);
    ctx.lineTo(w * 0.36, h * 0.84);
    ctx.lineTo(w * 0.98, h * 0.84);
    ctx.lineTo(w * 0.84, h * 0.75);
    ctx.fill();
    sketches.mug(ctx, w * 0.9, h * 0.84, 0.8);
    p.line([[w * 0.12, h * 0.84], [w * 0.12, h * 0.77], [w * 0.4, h * 0.77], [w * 0.4, h * 0.84]]).line([[w * 0.14, h * 0.77], [w * 0.16, h * 0.7], [w * 0.36, h * 0.71], [w * 0.38, h * 0.77]]);
  },
  mug(ctx, x, y, s = 1) {
    const p = pen(ctx);
    p.box(x - 34 * s, y - 74 * s, 68 * s, 74 * s, { fill: '#efe6d1' });
    p.arc(x + 40 * s, y - 38 * s, 20 * s, 20 * s, -1.5, 1.5);
    [-14, 4, 20].forEach((dx, i) => p.line(Array.from({ length: 9 }, (_, k) => [x + dx * s + Math.sin(k * 0.9 + i) * 7 * s, y - (86 + k * 10) * s]), { twice: false, w: 2.5 }));
  },
  cup(ctx, w, h) {
    sketches.mug(ctx, w * 0.3, h * 0.92, 1.7);
    const p = pen(ctx);
    p.line([[w * 0.06, h * 0.92], [w * 0.94, h * 0.92]], { w: 5 });
    p.box(w * 0.5, h * 0.72, w * 0.34, h * 0.09, { fill: WASH }).box(w * 0.53, h * 0.81, w * 0.36, h * 0.11, { fill: SHADE }).box(w * 0.55, h * 0.64, w * 0.28, h * 0.08);
  },
  /** Barrier up, lane open. */
  toll(ctx, w, h) {
    const p = pen(ctx);
    p.line([[w * 0.02, h * 0.92], [w * 0.38, h * 0.36]], { w: 5 }).line([[w * 0.98, h * 0.92], [w * 0.62, h * 0.36]], { w: 5 });
    for (let i = 0; i < 5; i += 1) {
      const t = i / 5;
      const y = h * (0.92 - 0.5 * t);
      p.line([[w * 0.5, y], [w * 0.5, y - 44 * (1 - t * 0.7)]], { w: 7 - i });
    }
    p.box(w * 0.1, h * 0.1, w * 0.8, h * 0.12, { fill: SPOT });
    ctx.fillStyle = '#efe6d1';
    ctx.font = '600 40px "IBM Plex Mono", monospace';
    ctx.fillText('GERBANG TOL', w * 0.5 - ctx.measureText('GERBANG TOL').width / 2, h * 0.16 + 14);
    p.line([[w * 0.15, h * 0.22], [w * 0.15, h * 0.7]], { w: 6 }).line([[w * 0.85, h * 0.22], [w * 0.85, h * 0.7]], { w: 6 });
    p.box(w * 0.62, h * 0.4, w * 0.14, h * 0.32, { fill: '#efe6d1' }).box(w * 0.64, h * 0.44, w * 0.1, h * 0.11, { fill: SHADE });
    p.line([[w * 0.62, h * 0.62], [w * 0.4, h * 0.27]], { w: 11, color: SPOT });
    p.line([[w * 0.2, h * 0.86], [w * 0.21, h * 0.77], [w * 0.25, h * 0.7], [w * 0.38, h * 0.7], [w * 0.42, h * 0.77], [w * 0.43, h * 0.86]], { close: true, fill: '#efe6d1' });
    p.line([[w * 0.235, h * 0.77], [w * 0.4, h * 0.77]]).arc(w * 0.25, h * 0.87, 17).arc(w * 0.385, h * 0.87, 17);
  },
  /** Five desks, one sentence. */
  chain(ctx, w, h) {
    const p = pen(ctx);
    const words = ['request', 'approve', 'contract', 'deliver', 'invoice'];
    words.forEach((t, i) => {
      const x = w * (0.02 + i * 0.196);
      const y = h * (i % 2 ? 0.46 : 0.14);
      if (i) {
        const y0 = h * (i % 2 ? 0.14 : 0.46);
        p.line([[x - w * 0.045, y0 + 74], [x + w * 0.03, y + (i % 2 ? -8 : 158)]], { color: SPOT, w: 5 });
      }
      p.line([[x, y], [x + w * 0.12, y], [x + w * 0.155, y + 32], [x + w * 0.155, y + 150], [x, y + 150]], { close: true, fill: i === 2 ? WASH : '#f5eedd' });
      [54, 78, 102].forEach((d) => p.line([[x + 16, y + d], [x + w * 0.125, y + d]], { twice: false, w: 2 }));
      ctx.font = '400 23px "IBM Plex Mono", monospace';
      ctx.fillStyle = INK;
      ctx.fillText(t, x, i % 2 ? y + 184 : y - 16);
    });
  },
  /** The boat you came on. */
  boat(ctx, w, h) {
    const p = pen(ctx);
    p.arc(w * 0.8, h * 0.2, 58, 58, 0, 6.3, { fill: WASH, color: SPOT });
    p.line([[w * 0.08, h * 0.56], [w * 0.14, h * 0.8], [w * 0.74, h * 0.8], [w * 0.94, h * 0.46], [w * 0.7, h * 0.57], [w * 0.3, h * 0.6]], { close: true, fill: '#f5eedd', w: 5 });
    p.line([[w * 0.11, h * 0.68], [w * 0.5, h * 0.7], [w * 0.84, h * 0.62]], { color: SPOT, w: 7 });
    p.box(w * 0.14, h * 0.36, w * 0.22, h * 0.21, { fill: '#f5eedd' }).box(w * 0.17, h * 0.2, w * 0.15, h * 0.15, { fill: '#f5eedd' });
    [0.185, 0.24].forEach((x) => p.box(w * x, h * 0.23, w * 0.045, h * 0.07, { fill: SHADE }));
    p.line([[w * 0.11, h * 0.35], [w * 0.39, h * 0.35]], { w: 6 }).line([[w * 0.15, h * 0.19], [w * 0.34, h * 0.19]], { w: 6 });
    p.line([[w * 0.6, h * 0.58], [w * 0.6, h * 0.06]], { w: 7 }).line([[w * 0.6, h * 0.5], [w * 0.42, h * 0.24]], { w: 5 });
    p.line([[w * 0.6, h * 0.07], [w * 0.92, h * 0.46]], { w: 2 }).line([[w * 0.6, h * 0.07], [w * 0.33, h * 0.19]], { w: 2 });
    for (let i = 1; i < 9; i += 1) {
      const x = w * (0.6 + 0.032 * i);
      const y = h * (0.07 + 0.039 * i);
      p.line([[x, y], [x + 24, y + 22], [x - 2, y + 34]], { close: true, twice: false, w: 2, fill: i % 2 ? WASH : SHADE });
    }
    p.waves(h * 0.86, 0, w);
    [[0.44, 0.1], [0.49, 0.15], [0.37, 0.08]].forEach(([x, y]) => p.line([[w * x - 22, h * y - 8], [w * x, h * y], [w * x + 22, h * y - 8]], { twice: false, w: 3 }));
  },
  certificate(ctx, w, h) {
    const p = pen(ctx);
    p.box(w * 0.1, h * 0.05, w * 0.8, h * 0.86, { fill: '#f8f2e3', w: 5 }).box(w * 0.125, h * 0.09, w * 0.75, h * 0.78, { w: 2 });
    ctx.fillStyle = INK;
    ctx.font = '600 46px "IBM Plex Serif", Georgia, serif';
    ctx.fillText('Sertifikat', w * 0.5 - ctx.measureText('Sertifikat').width / 2, h * 0.28);
    [0.4, 0.49, 0.58].forEach((y, i) => p.line([[w * (0.24 + i * 0.03), h * y], [w * (0.76 - i * 0.03), h * y]], { w: 2.5 }));
    let on = 7;
    for (let i = 0; i < 9; i += 1) for (let j = 0; j < 9; j += 1) {
      on = (on * 73 + 19) % 101;
      const eye = (i < 3 && j < 3) || (i > 5 && j < 3) || (i < 3 && j > 5);
      if (eye ? !(i % 6 === 1 && j % 6 === 1) || true : on > 50) {
        ctx.fillStyle = eye ? SPOT : INK;
        ctx.fillRect(w * 0.18 + i * 9, h * 0.62 + j * 9, 9, 9);
      }
    }
    p.arc(w * 0.72, h * 0.7, 44, 44, 0, 6.3, { fill: WASH, color: SPOT }).line([[w * 0.72 - 20, h * 0.7], [w * 0.72 - 4, h * 0.7 + 18], [w * 0.72 + 26, h * 0.7 - 20]], { color: SPOT, w: 8 });
  },
  /** One window, a long queue. */
  counter(ctx, w, h) {
    const p = pen(ctx);
    p.box(w * 0.66, h * 0.08, w * 0.3, h * 0.84, { fill: SHADE }).box(w * 0.7, h * 0.22, w * 0.22, h * 0.3, { fill: '#f3cf86' });
    p.line([[w * 0.64, h * 0.56], [w * 0.98, h * 0.56]], { w: 8 });
    ctx.fillStyle = INK;
    ctx.font = '600 26px "IBM Plex Mono", monospace';
    ctx.fillText('LOKET 1', w * 0.81 - 55, h * 0.18);
    p.arc(w * 0.81, h * 0.36, 22, 24, 0, 6.3, { fill: '#efe6d1' }).line([[w * 0.755, h * 0.52], [w * 0.77, h * 0.45], [w * 0.85, h * 0.45], [w * 0.865, h * 0.52]]);
    for (let i = 0; i < 5; i += 1) {
      const x = w * (0.56 - i * 0.125);
      const y = h * (0.46 + (i % 2) * 0.03);
      const own = i === 1;
      p.arc(x, y, 21, 24, 0, 6.3, { fill: '#efe6d1', color: own ? SPOT : INK });
      p.line([[x - 30, y + 116], [x - 28, y + 44], [x, y + 32], [x + 28, y + 44], [x + 30, y + 116]], { fill: own ? WASH : '#f5eedd', color: own ? SPOT : INK });
      p.line([[x - 14, y + 116], [x - 16, h * 0.92]], { color: own ? SPOT : INK }).line([[x + 14, y + 116], [x + 16, h * 0.92]], { color: own ? SPOT : INK });
    }
    p.line([[0, h * 0.92], [w, h * 0.92]], { w: 5 });
  },
  letter(ctx, w, h) {
    const p = pen(ctx);
    ctx.save();
    ctx.translate(w * 0.5, h * 0.5);
    ctx.rotate(-0.045);
    ctx.translate(-w * 0.5, -h * 0.5);
    p.box(w * 0.16, h * 0.04, w * 0.6, h * 0.9, { fill: '#fbf6ea' });
    ctx.fillStyle = INK;
    ctx.font = 'italic 400 32px "IBM Plex Serif", Georgia, serif';
    ['Dear Bagja,', 'every Friday, eleven people', 'fill in the same table by hand.', 'On Monday nobody believes it.', 'Can we talk?'].forEach((t, i) => ctx.fillText(t, w * 0.2, h * 0.16 + i * 49));
    p.line([[w * 0.2, h * 0.79], [w * 0.3, h * 0.74], [w * 0.27, h * 0.83], [w * 0.4, h * 0.77], [w * 0.47, h * 0.8]], { color: SPOT, w: 4 });
    ctx.restore();
    p.line([[w * 0.72, h * 0.86], [w * 0.95, h * 0.34]], { w: 15, color: SPOT }).line([[w * 0.72, h * 0.86], [w * 0.7, h * 0.93]], { w: 6 });
  },
  garage(ctx, w, h) {
    const p = pen(ctx);
    p.line([[w * 0.06, h * 0.84], [w * 0.06, h * 0.36], [w * 0.5, h * 0.1], [w * 0.94, h * 0.36], [w * 0.94, h * 0.84]], { fill: '#f5eedd', w: 5 });
    p.line([[w * 0.01, h * 0.38], [w * 0.5, h * 0.08], [w * 0.99, h * 0.38]], { w: 8 });
    for (let i = 0; i < 6; i += 1) {
      const l = w * (0.095 + i * 0.03);
      if (i < 5) p.line([[l, h * 0.42], [l, h * 0.8]], { twice: false, w: 1.6 }).line([[w - l, h * 0.42], [w - l, h * 0.8]], { twice: false, w: 1.6 });
    }
    p.box(w * 0.2, h * 0.32, w * 0.6, h * 0.13, { fill: INK });
    ctx.fillStyle = '#efe6d1';
    ctx.font = '600 42px "IBM Plex Serif", Georgia, serif';
    ctx.fillText('Bagja’s Garage', w * 0.5 - ctx.measureText('Bagja’s Garage').width / 2, h * 0.385 + 14);
    p.box(w * 0.3, h * 0.5, w * 0.4, h * 0.34, { fill: '#f3cf86' });
    [0.52, 0.55, 0.58].forEach((y) => p.line([[w * 0.3, h * y], [w * 0.7, h * y]], { twice: false, w: 2.5 }));
    p.box(w * 0.42, h * 0.74, w * 0.2, h * 0.1, { fill: SHADE }).box(w * 0.5, h * 0.66, w * 0.08, h * 0.08, { fill: '#efe6d1' });
    p.arc(w * 0.45, h * 0.67, 15, 17, 0, 6.3, { fill: '#efe6d1', color: SPOT });
    p.line([[0, h * 0.84], [w, h * 0.84]], { w: 6 });
    p.line([[w * 0.12, h * 0.94], [w * 0.4, h * 0.94]], { color: SPOT, w: 6 }).line([[w * 0.36, h * 0.91], [w * 0.41, h * 0.94], [w * 0.36, h * 0.97]], { color: SPOT, w: 6 });
  },
  anchor(ctx, w, h) {
    const p = pen(ctx);
    const x = w / 2;
    p.arc(x, h * 0.16, 30, 30, 0, 6.3, { color: SPOT, w: 8 });
    p.line([[x, h * 0.24], [x, h * 0.86]], { color: SPOT, w: 9 }).line([[x - 74, h * 0.36], [x + 74, h * 0.36]], { color: SPOT, w: 9 });
    p.arc(x, h * 0.56, 130, h * 0.31, 0.12, Math.PI - 0.12, { color: SPOT, w: 9 });
    [[-1, 0], [1, 0]].forEach(([s]) => p.line([[x + s * 150, h * 0.7], [x + s * 129, h * 0.58], [x + s * 98, h * 0.68]], { color: SPOT, w: 8 }));
    p.waves(h * 0.93, w * 0.2, w * 0.86, 2);
  },
};

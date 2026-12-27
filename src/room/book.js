import * as THREE from 'three';
import { PAGE_H, PAGE_W, paint } from './pages';

export const W = 0.3;
export const H = W * (PAGE_H / PAGE_W);
const LIP = 0.009;          // cover overhang
const BOARD = 0.005;        // cover thickness
const SEG = 40;
const FLIP = 0.72;          // seconds for an unhurried turn

const smooth = (x) => {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
};

/**
 * Height of the page block above the board at arc position s (0 spine, 1 edge).
 * An open block dives into the gutter; a closed one is flat.
 */
const slope = (s, h, open) => {
  const g = 0.1;
  if (s > g) return -open * h * 0.12;
  const t = s / g;
  return (open * h * 6 * t * (1 - t)) / g;
};

/**
 * Bend a strip of paper. `turn` is 0 lying right, 1 lying left; `lead` is how far
 * the outer edge runs ahead of the spine, negative when turning back.
 */
function bend(out, turn, hR, hL, open, lead) {
  let x = 0;
  let y = hR * (1 - open) + 0.0004;
  for (let i = 0; i <= SEG; i += 1) {
    if (i) {
      const m = (i - 0.5) / SEG;
      // The edge you pull goes first; the rest of the sheet follows it over.
      const k = Math.abs(lead);
      const fwd = lead < 0 ? 1 - turn : turn;
      const run = smooth(fwd * (1 + k) - k * (1 - m));
      const local = lead < 0 ? 1 - run : run;
      const right = Math.atan(slope(m, hR, open) / W);
      const left = Math.PI - Math.atan(slope(m, hL, open) / W);
      const a = right + (left - right) * local;
      x += (Math.cos(a) * W) / SEG;
      y += (Math.sin(a) * W) / SEG;
      out[i].a = a;
    }
    out[i].x = x;
    out[i].y = y;
  }
  out[0].a = out[1].a;
}

const strip = () => Array.from({ length: SEG + 1 }, () => ({ x: 0, y: 0, a: 0 }));

/** One printed face following a strip. `back` faces read from the other side. */
function makeFace(back) {
  const g = new THREE.BufferGeometry();
  const n = (SEG + 1) * 2;
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage));
  const uv = new Float32Array(n * 2);
  const idx = [];
  for (let i = 0; i <= SEG; i += 1) {
    const u = back ? 1 - i / SEG : i / SEG;
    uv.set([u, 1, u, 0], i * 4);
    if (i < SEG) {
      const a = i * 2;
      const q = [a, a + 1, a + 2, a + 2, a + 1, a + 3];
      idx.push(...(back ? q.reverse() : q));
    }
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setIndex(idx);
  const mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true }));
  mesh.frustumCulled = false;
  mesh.userData.back = back;
  return mesh;
}

function layFace(mesh, pts, shade) {
  const pos = mesh.geometry.attributes.position;
  const col = mesh.geometry.attributes.color;
  const side = mesh.userData.back ? -1 : 1;
  pts.forEach((p, i) => {
    pos.setXYZ(i * 2, p.x, p.y, -H / 2);
    pos.setXYZ(i * 2 + 1, p.x, p.y, H / 2);
    // Paper lit from upper left, with the gutter falling into shade.
    const lit = side * (Math.cos(p.a) * 0.93 - Math.sin(p.a) * 0.3);
    const gutter = 1 - 0.36 * Math.exp((-i / SEG) * 24);
    const v = Math.min(1, 0.5 + 0.54 * Math.max(0, lit)) * gutter * shade;
    col.setXYZ(i * 2, v, v * (0.985 + 0.015 * v), v * (0.95 + 0.05 * v));
    col.setXYZ(i * 2 + 1, v, v * (0.985 + 0.015 * v), v * (0.95 + 0.05 * v));
  });
  pos.needsUpdate = true;
  col.needsUpdate = true;
  mesh.geometry.computeBoundingSphere();
}

/** Page block: the three cut edges under a face. */
function makeBlock(mat) {
  const g = new THREE.BufferGeometry();
  const n = SEG + 1;
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((n * 4 + 4) * 3), 3));
  const uv = new Float32Array((n * 4 + 4) * 2);
  const idx = [];
  for (let e = 0; e < 2; e += 1) {
    for (let i = 0; i < n; i += 1) {
      uv.set([i / SEG, 0, i / SEG, 1], (e * n + i) * 4);
      if (i < SEG) {
        const a = (e * n + i) * 2;
        idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
      }
    }
  }
  const b = n * 4;
  uv.set([0, 0, 0, 1, 1, 0, 1, 1], b * 2);
  idx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3);
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setIndex(idx);
  const m = new THREE.Mesh(g, mat);
  m.frustumCulled = false;
  return m;
}

function layBlock(mesh, pts) {
  const pos = mesh.geometry.attributes.position;
  const n = SEG + 1;
  [H / 2, -H / 2].forEach((z, e) => pts.forEach((p, i) => {
    pos.setXYZ((e * n + i) * 2, p.x, 0, z);
    pos.setXYZ((e * n + i) * 2 + 1, p.x, p.y, z);
  }));
  const edge = pts[SEG];
  const b = n * 4;
  pos.setXYZ(b, edge.x, 0, H / 2);
  pos.setXYZ(b + 1, edge.x, edge.y, H / 2);
  pos.setXYZ(b + 2, edge.x, 0, -H / 2);
  pos.setXYZ(b + 3, edge.x, edge.y, -H / 2);
  pos.needsUpdate = true;
}

let edgeTex = null;
function edges() {
  if (edgeTex) return edgeTex;
  const c = document.createElement('canvas');
  c.width = 4;
  c.height = 128;
  const x = c.getContext('2d');
  for (let i = 0; i < 128; i += 1) {
    const v = 190 + Math.random() * 50;
    x.fillStyle = `rgb(${v},${v * 0.93},${v * 0.78})`;
    x.fillRect(0, i, 4, 1);
  }
  edgeTex = new THREE.CanvasTexture(c);
  edgeTex.colorSpace = THREE.SRGBColorSpace;
  return edgeTex;
}

function coverTexture(book) {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 1076;
  const x = c.getContext('2d');
  x.fillStyle = book.cover;
  x.fillRect(0, 0, 768, 1076);
  for (let i = 0; i < 9000; i += 1) {           // cloth
    x.fillStyle = Math.random() > 0.5 ? 'rgba(255,240,210,.045)' : 'rgba(0,0,0,.07)';
    x.fillRect(Math.random() * 768, Math.random() * 1076, Math.random() > 0.5 ? 16 : 2, Math.random() > 0.5 ? 2 : 16);
  }
  const edge = x.createLinearGradient(0, 0, 768, 0);
  edge.addColorStop(0, 'rgba(0,0,0,.4)');
  edge.addColorStop(0.07, 'rgba(0,0,0,.05)');
  edge.addColorStop(0.09, 'rgba(0,0,0,.28)');
  edge.addColorStop(0.12, 'rgba(0,0,0,0)');
  x.fillStyle = edge;
  x.fillRect(0, 0, 768, 1076);
  x.strokeStyle = '#efcf8d';
  x.fillStyle = '#f4dba4';
  x.lineWidth = 5;
  x.strokeRect(128, 64, 576, 948);
  // Break the title over lines and set it as large as the plate allows.
  const words = book.title.split(' ');
  const lines = words.length > 2 ? [words.slice(0, 2).join(' '), words.slice(2).join(' ')] : [book.title];
  x.font = '600 100px "IBM Plex Serif", Georgia, serif';
  const widest = Math.max(...lines.map((l) => x.measureText(l).width));
  const size = Math.min(124, (100 * 490) / widest);
  x.font = `600 ${size}px "IBM Plex Serif", Georgia, serif`;
  lines.forEach((l, i) => x.fillText(l, 168, 250 + i * size * 1.12));
  x.fillRect(168, 290 + (lines.length - 1) * size * 1.12, 90, 7);
  x.font = '500 30px "IBM Plex Mono", monospace';
  x.fillText('Bagja Lazwardi', 168, 960);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

export class Book {
  constructor(def, { onTurn, maxAnisotropy = 8 }) {
    this.def = def;
    this.onTurn = onTurn;
    this.last = def.pages.length / 2;        // final spread
    this.spread = 0;
    this.target = 0;
    this.open = 0;
    this.openTarget = 0;
    this.flip = null;                        // { dir, t, held }
    this.thick = 0.024 + Math.min(0.022, def.pages.length * 0.0007);
    this.cache = new Map();
    this.anisotropy = maxAnisotropy;
    this.build();
    this.layout();
  }

  build() {
    this.group = new THREE.Group();
    this.body = new THREE.Group();           // shifts so the book stays centred
    this.group.add(this.body);
    const cloth = new THREE.MeshStandardMaterial({ color: this.def.cover, roughness: 0.78 });
    const front = new THREE.MeshStandardMaterial({ map: coverTexture(this.def), roughness: 0.7 });
    const lining = new THREE.MeshStandardMaterial({ color: this.def.end, roughness: 0.95 });
    const board = new THREE.BoxGeometry(W + LIP, BOARD, H + LIP * 2);
    board.translate((W + LIP) / 2, 0, 0);
    const back = new THREE.Mesh(board, [cloth, cloth, lining, cloth, cloth, cloth]);
    back.position.y = -BOARD / 2;
    // +y of the closed front board is the printed side
    const lid = new THREE.Mesh(board, [cloth, cloth, front, lining, cloth, cloth]);
    this.spine = new THREE.Group();
    const spineMesh = new THREE.Mesh(new THREE.BoxGeometry(this.thick + BOARD, BOARD, H + LIP * 2), cloth);
    spineMesh.position.set(this.thick / 2, BOARD / 2, 0);
    this.lid = new THREE.Group();
    this.lid.position.x = this.thick;
    lid.position.y = BOARD / 2;
    this.lid.add(lid);
    this.spine.add(spineMesh, this.lid);
    this.body.add(back, this.spine);

    const paper = new THREE.MeshStandardMaterial({ map: edges(), roughness: 1, side: THREE.DoubleSide, flatShading: true });
    this.blockR = makeBlock(paper);
    this.blockL = makeBlock(paper);
    this.faceR = makeFace(false);
    this.faceL = makeFace(true);
    this.turnF = makeFace(false);
    this.turnB = makeFace(true);
    this.pts = { r: strip(), l: strip(), t: strip() };
    this.body.add(this.blockR, this.blockL, this.faceR, this.faceL, this.turnF, this.turnB);
    this.group.traverse((o) => {
      if (o.isMesh && o.material !== paper) o.castShadow = true;
      if (o.isMesh) o.userData.book = this;
    });
  }

  /** Texture for a page; out-of-range indexes are the endpapers. */
  texture(index) {
    const i = index >= 0 && index < this.def.pages.length ? index : -1;
    let hit = this.cache.get(i);
    if (!hit) {
      const canvas = document.createElement('canvas');
      canvas.width = PAGE_W;
      canvas.height = PAGE_H;
      const x = canvas.getContext('2d');
      x.fillStyle = i < 0 ? this.def.end : '#efe6d1';
      x.fillRect(0, 0, PAGE_W, PAGE_H);
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = this.anisotropy;
      hit = { tex, regions: [] };
      paint(canvas, this.def, i).then((regions) => {
        hit.regions = regions;
        tex.needsUpdate = true;
      });
    }
    this.cache.delete(i);                    // re-insert: most recent last
    this.cache.set(i, hit);
    if (this.cache.size > 12) {
      const [old, { tex }] = this.cache.entries().next().value;
      tex.dispose();
      this.cache.delete(old);
    }
    return hit;
  }

  setMaps() {
    const s = this.spread;
    const f = this.flip;
    const base = f && f.dir < 0 ? s - 1 : s;  // spread on the right of the moving sheet
    const put = (mesh, i) => {
      const { tex } = this.texture(i);
      if (mesh.material.map !== tex) {
        mesh.material.map = tex;
        mesh.material.needsUpdate = true;
      }
    };
    put(this.faceL, base * 2 - 1);
    put(this.faceR, f ? base * 2 + 2 : base * 2);
    if (f) {
      put(this.turnF, base * 2);
      put(this.turnB, base * 2 + 1);
    } else if (this.openTarget) {
      this.texture(s * 2 + 1);
      this.texture(s * 2 + 2);
    }
    this.turnF.visible = Boolean(f);
    this.turnB.visible = Boolean(f);
  }

  layout() {
    const o = smooth(this.open);
    const f = this.flip;
    const turn = f ? (f.dir > 0 ? f.t : 1 - f.t) : 0;
    const base = f && f.dir < 0 ? this.spread - 1 : this.spread;
    const read = (base + turn) / this.last;
    const min = 0.12;
    const hR = this.thick * (o < 1 ? 1 - (1 - (min + (1 - min) * (1 - read))) * o : min + (1 - min) * (1 - read));
    const hL = this.thick * (min + (1 - min) * read) * o;

    this.spine.rotation.z = Math.PI / 2 + (Math.PI / 2) * o;
    this.lid.rotation.z = -Math.PI / 2 + (Math.PI / 2) * o;
    this.body.position.x = -(W / 2) * (1 - o) + (this.thick / 2) * o;
    const shift = (-this.thick / 2) * o;

    const { r, l, t } = this.pts;
    bend(r, 0, hR, hL, o, 0);
    bend(l, 1, hR, Math.max(hL, 0.0005), o, 0);
    l.forEach((p) => { p.y = Math.max(0.0004, p.y - hR * (1 - o)); });
    layFace(this.faceR, r, 1);
    layFace(this.faceL, l, 1);
    layBlock(this.blockR, r);
    layBlock(this.blockL, l);
    const showLeft = o > 0.55;
    this.faceL.visible = showLeft;
    this.blockL.visible = showLeft;
    if (f) {
      bend(t, turn, hR, hL, 1, 0.55 * f.dir);
      t.forEach((p, i) => { p.y += 0.0012 * (i / SEG); });
      layFace(this.turnF, t, 1);
      layFace(this.turnB, t, 1);
    }
    [this.blockR, this.blockL, this.faceR, this.faceL, this.turnF, this.turnB].forEach((m) => { m.position.x = shift; });
  }

  // ---- reader actions ----------------------------------------------------
  goto(spread) {
    this.target = Math.min(this.last, Math.max(0, spread));
  }

  gotoPage(page) {
    this.goto(Math.ceil(page / 2));
  }

  /** Take hold of the page on one side. Returns false at the covers. */
  grab(dir) {
    if (this.flip || this.open < 0.98) return false;
    const next = this.spread + dir;
    if (next < 0 || next > this.last) return false;
    this.target = next;
    this.flip = { dir, t: 0, held: true };
    this.setMaps();
    return true;
  }

  drag(t) {
    if (this.flip?.held) this.flip.want = Math.min(0.97, Math.max(0.02, t));
  }

  /** Let go: the page falls to whichever side it is nearer. */
  release(commit) {
    if (!this.flip?.held) return;
    this.flip.held = false;
    this.flip.cancel = !commit;
    if (!commit) this.target = this.spread;
    else this.onTurn('page');
  }

  update(dt) {
    let dirty = false;
    if (this.open !== this.openTarget) {
      const d = dt / 0.75;
      this.open = this.openTarget > this.open ? Math.min(1, this.open + d) : Math.max(0, this.open - d);
      dirty = true;
    }
    if (!this.flip && this.open === 1 && this.target !== this.spread) {
      this.flip = { dir: Math.sign(this.target - this.spread), t: 0, held: false };
      this.setMaps();
      this.onTurn('page');
    }
    const f = this.flip;
    if (f) {
      dirty = true;
      if (f.held) f.t += ((f.want ?? 0.04) - f.t) * (1 - Math.exp(-dt * 18));
      else {
        const queue = Math.abs(this.target - this.spread);
        f.t += ((f.cancel ? -1 : 1) * dt * Math.min(7, Math.max(1, queue))) / FLIP;
        if (f.t >= 1 || f.t <= 0) {
          if (f.t >= 1) this.spread += f.dir;
          this.flip = null;
          this.setMaps();
          this.onTurn('spread');
        }
      }
    }
    if (dirty) this.layout();
  }

  setOpen(open) {
    this.openTarget = open ? 1 : 0;
    if (open) this.setMaps();
  }

  /** Printed links under a ray hit, if any. */
  regionAt(hit) {
    const page = hit.object === this.faceR ? this.spread * 2 : hit.object === this.faceL ? this.spread * 2 - 1 : -1;
    if (page < 0 || this.flip) return null;
    const { regions } = this.texture(page);
    const x = hit.uv.x * PAGE_W;
    const y = (1 - hit.uv.y) * PAGE_H;
    return regions.find((r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) ?? null;
  }

  visiblePages() {
    return [this.spread * 2 - 1, this.spread * 2].map((i) => this.def.pages[i]).filter(Boolean);
  }
}

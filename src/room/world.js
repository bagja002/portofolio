import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { createAtmosphere, createFlag, createSmoke, SUN } from './atmosphere';
import { createAudio } from './audio';
import { createBagja } from './bagja';
import { Book, H, W } from './book';
import { createCharacter } from './character';
import { createControls } from './controls';
import { createDecor, createMarker } from './decor';
import { BOOKS, loadFonts } from './pages';
import { clearance, createPlayer } from './player';
import { goals, talk } from '../content/portfolio';

const ROOM = `${import.meta.env.BASE_URL}room/`;
const SPAWN = { x: 35.4, z: 0.15, y: 0.35, yaw: Math.PI / 2 };   // on deck, facing the garage
const DOOR = { x: 12.2, z: 0 };
const SUN_POWER = 9;
const FOV = { walk: 66, run: 74, read: 40 };
const FILL = { hall: 1.7, harbour: 1.5 };   // lifts the shade in each baked space
const EXPOSURE = { hall: 0.92, harbour: 0.4 };
const INTRO = { from: [47.5, 5.4, 14.5], to: [25, 2.4, -1.2], fov: 42, seconds: 2.6 };
// Out on the quay the hall is seen through its door only, so there just these cast; and small wet things never do.
const BULKY = new Set(['wall', 'dado', 'ceiling', 'steel', 'floor', 'teal', 'paint', 'card', 'card2', 'black']);
const SMALL = new Set(['ice', 'fish', 'wet', 'net', 'paper', 'paper2', 'chrome', 'glass', 'bulb']);
const EARSHOT = 3.4;                         // how near you stand to talk to Bagja
const BOOK_SCALE = 1.25;
const REACH = 2.5;

const Grade = {
  uniforms: { tDiffuse: { value: null }, focus: { value: 0 }, texel: { value: new THREE.Vector2() }, time: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float focus, time; uniform vec2 texel; varying vec2 vUv;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
    void main(){
      vec3 c = texture2D(tDiffuse, vUv).rgb;
      if (focus > .01) {
        // Reading: the room falls out of focus behind the page.
        vec3 s = min(c, 3.); float n = 1., spin = hash(vUv) * 6.2831;
        for (int i = 1; i < 28; i++) {
          float r = sqrt(float(i) / 28.) * 15. * focus, a = float(i) * 2.39996 + spin;
          s += min(texture2D(tDiffuse, vUv + vec2(cos(a), sin(a)) * r * texel).rgb, 3.); n += 1.;
        }
        c = s / n * mix(1., .42, focus);
      }
      float l = dot(c, vec3(.2126,.7152,.0722));
      c = mix(c * vec3(.93,1.,1.07), c * vec3(1.05,1.,.94), smoothstep(.02,.7,l));
      vec2 q = vUv - .5;
      c *= 1. - dot(q,q) * .62;
      c += (hash(vUv * 917. + time) - .5) * .012 * (.3 + l);
      gl_FragColor = vec4(max(c, 0.), 1.);
    }`,
};

export function createWorld(canvas, emit) {
  const small = Math.min(window.innerWidth, window.innerHeight) < 620;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.autoClear = false;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  let ratio = Math.min(window.devicePixelRatio, 1.5);

  const scene = new THREE.Scene();
  const stage = new THREE.Scene();             // the open book, drawn sharp over the room
  const camera = new THREE.PerspectiveCamera(INTRO.fov, 1, 0.05, 900);
  scene.fog = new THREE.Fog(new THREE.Color(1.5, 0.95, 0.6), 45, 520);
  scene.add(camera);

  const target = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: small ? 2 : 4 });
  const composer = new EffectComposer(renderer, target);
  composer.renderTarget1.samples = 0;          // only the scene itself needs multisampling, not the passes after it
  const bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.2, 0.6, 1.4);
  const grade = new ShaderPass(Grade);
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(bloom);
  composer.addPass(grade);
  composer.addPass(new OutputPass());

  const sun = new THREE.DirectionalLight('#ffb46e', SUN_POWER);
  sun.castShadow = true;
  scene.add(sun, sun.target);
  const key = new THREE.DirectionalLight('#fff1dc', 2.3);
  key.position.set(-1.2, 2, 2.4);
  stage.add(new THREE.HemisphereLight('#fff3e0', '#6d5a48', 1.7), key);

  const audio = createAudio();
  let atmosphere = null;

  let disposed = false;
  let raf = 0;
  let phase = 'loading';
  let view = 'fps';
  let player = null;
  let character = null;
  let colliders = [];
  let near = null;
  let reading = null;                          // { slot, k, closing, side }
  let focus = 0;
  let eye = 0;
  let boom = 3;
  let steps = 0;
  let clock = 0;
  let beat_ = 0;
  let clutterCasts = true;
  const clutter = [];                          // the hall's small shadow casters
  let flight = 1;                              // 1 on the opening shot, 0 once behind the visitor's eyes
  let boat = null;                             // { group, home, others }
  let bagja = null;
  let folder = null;                           // the visitor's own arm, seen in first person
  let goal_ = '';
  let step = 'garage';                         // garage → bagja → books
  let line = -1;                               // where the conversation is, -1 when silent
  let visits = 0;
  const read = new Set();
  const outdoors = {};                         // environment maps by place
  const local = [];                            // materials that travel between the two
  const slots = [];
  const pointer = new THREE.Vector2();
  const ray = new THREE.Raycaster();
  const ac = new AbortController();

  // ---------------------------------------------------------------- loading
  const manager = new THREE.LoadingManager();
  manager.onProgress = (_url, done, total) => emit({ progress: done / total });
  const textures = new THREE.TextureLoader(manager);
  const tex = (name, srgb) => {
    const t = textures.load(`${ROOM}${name}`);
    t.flipY = false;                           // UVs follow glTF
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };

  function material(spec, light, scale, fill = FILL.hall) {
    const m = new THREE.MeshStandardMaterial({ color: spec.color, roughness: spec.rough ?? 1, metalness: spec.metal ?? 0 });
    if (spec.tex) {
      m.map = tex(`tex/${spec.tex}_d.webp`, true);
      m.normalMap = tex(`tex/${spec.tex}_n.webp`);
      m.normalScale.setScalar(spec.tex === 'concrete' ? 0.22 : 0.4);
      if (spec.tex !== 'fabric' && spec.tex !== 'cardboard') m.roughnessMap = tex(`tex/${spec.tex}_r.webp`);
    }
    if (spec.glow) {
      m.emissive.set(spec.color);
      m.emissiveIntensity = spec.glow < 2 ? 0.45 : Math.min(3.2, spec.glow);
    }
    if (light) {
      m.lightMap = light;
      m.lightMapIntensity = Math.PI * scale * fill;
      // The bake already holds all diffuse bounce; keep the probe for reflections only.
      m.onBeforeCompile = (s) => {
        s.fragmentShader = s.fragmentShader.replace(
          '#include <lights_fragment_maps>',
          THREE.ShaderChunk.lights_fragment_maps.replace(/iblIrradiance \+= [^;]+;/g, ''),
        );
      };
    }
    return m;
  }

  async function load() {
    THREE.Cache.enabled = true;                // materials share their texture files
    const draco = new DRACOLoader(manager);
    const gltf = new GLTFLoader(manager).setDRACOLoader(draco);
    const json = (n) => fetch(`${ROOM}${n}.json`).then((r) => {
      if (!r.ok) throw new Error(`${n}.json: ${r.status}`);
      return r.json();
    });
    const model = (n) => gltf.loadAsync(`${ROOM}${n}.glb`);
    const [meta, port, figure, him, room, harbour, body, host] = await Promise.all([
      json('room'), json('harbour'), json('character'), json('bagja'), model('room'), model('harbour'), model('character'), model('bagja'), loadFonts(),
    ]);
    draco.dispose();
    if (disposed) return;

    /** Swap exported placeholders for real materials; anything with a second UV set is lightmapped. */
    const dress = (root, name, data, fill) => {
      const light = tex(`${name}-light${small ? '-half' : ''}.webp`, true);
      light.channel = 1;
      light.wrapS = THREE.ClampToEdgeWrapping;
      light.wrapT = THREE.ClampToEdgeWrapping;
      light.anisotropy = 1;
      const cache = {};
      root.traverse((o) => {
        if (!o.isMesh) return;
        const n = o.material.name;
        const baked = Boolean(o.geometry.attributes.uv1);
        const spec = data.materials[n];
        cache[n + baked] ??= material(spec, baked && light, data.lightScale ?? 1, fill);
        o.material = cache[n + baked];
        o.castShadow = baked && !spec.glow && !(name === 'harbour' && SMALL.has(n));
        if (name === 'room' && o.castShadow && !BULKY.has(n)) clutter.push(o);
        o.receiveShadow = true;
      });
      Object.values(cache).forEach((m) => { m.shadowSide = THREE.DoubleSide; });
      return Object.values(cache);
    };
    dress(room.scene, 'room', meta, FILL.hall);
    const outside = dress(harbour.scene, 'harbour', port, FILL.harbour);
    scene.add(room.scene, harbour.scene, createDecor(meta.screens));

    // The boat rides the swell on its own; two more like it lie further along the quay.
    const hull = harbour.scene.getObjectByName('boat');
    const others = [[-21.5, '#8c2f22', 1.3], [-43, '#2f6b4a', 2.9]].map(([dz, paint, phase]) => {
      const o = hull.clone();
      o.position.z += dz;
      const repaint = new Map();
      o.traverse((c_) => {
        if (!c_.isMesh) return;
        c_.castShadow = false;
        if (c_.material.color.getHexString() !== new THREE.Color(port.materials.hull.color).getHexString()) return;
        if (!repaint.has(c_.material)) {
          const m = c_.material.clone();
          m.onBeforeCompile = c_.material.onBeforeCompile;
          m.color.set(paint);
          outside.push(m);
          repaint.set(c_.material, m);
        }
        c_.material = repaint.get(c_.material);
      });
      harbour.scene.add(o);
      return { o, home: o.position.clone(), phase };
    });
    boat = { group: hull, home: hull.position.clone(), others, phase: 0, funnel: port.marks.funnel };
    atmosphere = createAtmosphere(small, [boat, ...others].map((s_) => [s_.home.x, s_.home.z]));
    scene.add(atmosphere.group);
    const onBoat = (o, at) => {
      o.position.set(at.x, at.y, at.z).sub(boat.home);
      hull.add(o);
    };
    const flag = createFlag(atmosphere.time);
    flag.rotation.y = -0.5;
    onBoat(flag, port.marks.flag);
    onBoat(createSmoke(atmosphere.time, { count: 44, life: 4.4, rise: 2.6, drift: [-2.6, 0.5, -3.4], size: [0.1, 1.05], color: '#4a4240', alpha: 0.24 }), port.marks.funnel);

    const people = (root, data) => root.traverse((o) => {
      if (o.isMesh) o.material = material(data[o.material.name]);
    });
    people(body.scene, figure);
    people(host.scene, him);
    folder = body.scene.getObjectByName('foreL').clone();
    character = createCharacter(body.scene);
    body.scene.traverse((o) => { if (o.isMesh) local.push(o.material); });
    scene.add(character.root);
    const own = new Map();
    folder.traverse((o) => {
      if (!o.isMesh) return;
      if (!own.has(o.material)) own.set(o.material, o.material.clone());
      o.material = own.get(o.material);
      o.receiveShadow = true;
      o.frustumCulled = false;
      local.push(o.material);
    });
    camera.add(folder);
    bagja = createBagja(host.scene, meta.marks, atmosphere.time);
    scene.add(bagja.root, bagja.fx);
    const tag = createMarker({ title: 'Bagja' });
    tag.glow.visible = false;
    scene.add(tag.group);
    bagja.slot = { npc: true, def: { key: 'bagja' }, home: { position: bagja.head }, marker: tag };

    // Fit the sun's shadow frustum around the hall and the quay.
    sun.position.copy(SUN).multiplyScalar(60);
    sun.target.position.set(12, 2, 0);
    sun.updateMatrixWorld();
    sun.target.updateMatrixWorld();
    const cam = sun.shadow.camera;
    cam.position.copy(sun.position);
    cam.lookAt(sun.target.position);
    cam.updateMatrixWorld();
    const box = new THREE.Box3();
    for (const [x0, x1, y1, z0, z1] of [[-12.6, 13, 6.4, -9.6, 9.6], [12, 38, 6.5, -15, 15.5], [33, 37, 8, -6, 8]]) {
      for (const x of [x0, x1]) for (const y of [0, y1]) for (const z of [z0, z1]) {
        box.expandByPoint(new THREE.Vector3(x, y, z).applyMatrix4(cam.matrixWorldInverse));
      }
    }
    Object.assign(cam, { left: box.min.x, right: box.max.x, bottom: box.min.y, top: box.max.y, near: Math.max(0.5, -box.max.z - 12), far: -box.min.z + 1 });
    cam.updateProjectionMatrix();
    sun.shadow.mapSize.setScalar(small ? 2048 : 4096);
    sun.shadow.normalBias = 0.01;
    sun.shadow.bias = -0.0002;
    sun.shadow.radius = 1.6;

    colliders = [...meta.colliders, ...port.colliders];
    player = createPlayer(colliders, SPAWN);
    for (const def of BOOKS) {
      const at = meta.books[def.key];
      const book = new Book(def, {
        maxAnisotropy: renderer.capabilities.getMaxAnisotropy(),
        onTurn: (kind) => {
          if (kind === 'page') audio.page();
          else report();
        },
      });
      const home = { position: new THREE.Vector3(at.x, at.y + 0.006 * BOOK_SCALE, at.z), quaternion: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), at.yaw) };
      book.group.position.copy(home.position);
      book.group.quaternion.copy(home.quaternion);
      book.group.scale.setScalar(BOOK_SCALE);
      scene.add(book.group);
      const marker = createMarker(def);
      marker.group.position.copy(home.position);
      scene.add(marker.group);
      slots.push({ def, book, home, marker });
    }

    // Reflections come from the places themselves.
    const labels = [...slots, bagja.slot].map((s_) => s_.marker.group);
    labels.forEach((g) => { g.visible = false; });
    character.root.visible = false;
    folder.visible = false;
    renderer.shadowMap.needsUpdate = true;
    const pmrem = new THREE.PMREMGenerator(renderer);
    const probe = (x, y, z) => pmrem.fromScene(scene, 0.02, 0.1, 600, { position: new THREE.Vector3(x, y, z) }).texture;
    outdoors.harbour = probe(23, 3, 0);
    outdoors.hall = probe(0, 2, 0);
    scene.environment = outdoors.hall;
    scene.environmentIntensity = 0.85;
    pmrem.dispose();
    outside.forEach((m) => {
      m.envMap = outdoors.harbour;
      m.envMapIntensity = 0.75;
      m.needsUpdate = true;
    });
    labels.forEach((g) => { g.visible = true; });
    character.root.visible = true;
    renderer.shadowMap.needsUpdate = true;

    resize();
    await renderer.compileAsync(scene, camera).catch(() => {});
    if (disposed) return;
    phase = 'ready';
    emit({ phase, progress: 1 });
  }

  // ---------------------------------------------------------------- reading
  const portrait = () => camera.aspect < 0.95;

  function report() {
    if (!reading) return;
    const { book, def } = reading.slot;
    const pages = book.visiblePages();
    emit({
      reading: {
        key: def.key, title: def.title, spread: book.spread, last: book.last,
        links: pages.flatMap((p) => p.links ?? []), text: pages.map((p) => p.text).join(' '),
      },
    });
  }

  function openBook(keyName) {
    const slot = slots.find((s) => s.def.key === keyName);
    if (!slot || phase === 'loading') return;
    if (reading) {
      if (reading.slot === slot) return;
      settle(reading.slot);                    // swap volumes without walking back
    }
    if (phase === 'ready') start(false);
    flight = 0;
    hush();
    controls.release();
    controls.unlock();
    phase = 'read';
    reading = { slot, k: 0, closing: false, side: 1, from: { position: new THREE.Vector3(), quaternion: new THREE.Quaternion(), scale: 1 } };
    const g = slot.book.group;
    g.getWorldPosition(reading.from.position);
    g.getWorldQuaternion(reading.from.quaternion);
    reading.from.scale = g.scale.x;
    stage.add(g);
    slot.marker.group.visible = false;
    slot.book.setOpen(true);
    audio.thump();
    renderer.shadowMap.needsUpdate = true;
    near = null;
    read.add(keyName);
    emit({ phase, near: null, opened: keyName });
    report();
  }

  /** Put a book back on its spot at once. */
  function settle(slot) {
    const g = slot.book.group;
    slot.book.release(false);
    slot.book.setOpen(false);
    slot.book.open = 0;
    slot.book.flip = null;
    slot.book.setMaps();
    slot.book.layout();
    g.position.copy(slot.home.position);
    g.quaternion.copy(slot.home.quaternion);
    g.scale.setScalar(BOOK_SCALE);
    scene.add(g);
    slot.marker.group.visible = true;
    renderer.shadowMap.needsUpdate = true;
    canvas.style.cursor = '';
  }

  function closeBook() {
    if (!reading || reading.closing) return;
    reading.closing = true;
    reading.slot.book.release(false);
    reading.slot.book.setOpen(false);
    phase = 'walk';
    canvas.style.cursor = '';
    emit({ phase, reading: null });
  }

  /** On a narrow screen one page fills the view, so step across it first. */
  function turn(dir) {
    if (!reading || reading.closing) return;
    const { book } = reading.slot;
    if (portrait()) {
      const can = dir > 0 ? reading.side < 0 : reading.side > 0 && book.spread > 0;
      if (can) {
        reading.side = dir;
        return;
      }
      if (book.target + dir < 0 || book.target + dir > book.last) return;
      reading.side = dir > 0 ? -1 : 1;
    }
    book.goto(book.target + dir);
  }

  function follow(link) {
    if (link.goto !== undefined) {
      reading?.slot.book.gotoPage(link.goto);
      if (reading && portrait()) reading.side = -1;
    } else if (link.href.startsWith('mailto:')) window.location.href = link.href;
    else window.open(link.href, '_blank', 'noopener,noreferrer');
  }

  const cast = (e) => {
    const r = canvas.getBoundingClientRect();
    pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2);
    ray.setFromCamera(pointer, camera);
    const { book } = reading.slot;
    return ray.intersectObjects([book.faceL, book.faceR].filter((m) => m.visible), false)[0] ?? null;
  };
  /** Pointer position across the open spread, -1 (left edge) to 1. */
  const across = (e) => {
    const { book } = reading.slot;
    const a = new THREE.Vector3(-W, 0, 0).applyMatrix4(book.group.matrixWorld).project(camera);
    const b = new THREE.Vector3(W, 0, 0).applyMatrix4(book.group.matrixWorld).project(camera);
    const x = (e.clientX / window.innerWidth) * 2 - 1;
    return ((x - a.x) / (b.x - a.x)) * 2 - 1;
  };

  let press = null;
  const on = (el, type, fn, o) => el.addEventListener(type, fn, { signal: ac.signal, ...o });
  on(canvas, 'pointerdown', (e) => {
    if (phase !== 'read' || !reading || reading.slot.book.open < 0.98) return;
    canvas.setPointerCapture(e.pointerId);
    const hit = cast(e);
    press = { id: e.pointerId, x: e.clientX, u: across(e), region: hit && reading.slot.book.regionAt(hit), onPage: Boolean(hit), dir: 0 };
  });
  on(canvas, 'pointermove', (e) => {
    if (phase !== 'read' || !reading) return;
    if (!press) {
      if (e.pointerType === 'touch') return;
      const hit = cast(e);
      canvas.style.cursor = !hit ? '' : reading.slot.book.regionAt(hit) ? 'pointer' : 'grab';
      return;
    }
    const moved = e.clientX - press.x;
    const { book } = reading.slot;
    if (!press.dir && press.onPage && Math.abs(moved) > 7) {
      const dir = moved < 0 ? 1 : -1;
      if (portrait()) {                        // a swipe, not a page pull
        press.dir = dir;
        press.swiped = true;
        turn(dir);
      } else if (book.grab(dir)) press.dir = dir;
    }
    if (press.dir && !press.swiped) {
      canvas.style.cursor = 'grabbing';
      const u = across(e);
      press.t = press.dir > 0 ? (press.u - u) / (press.u + 1) : (u - press.u) / (1 - press.u);
      press.v = moved * -press.dir;
      book.drag(press.t);
    }
  });
  const lift = (e) => {
    if (!press || press.id !== e.pointerId) return;
    const p = press;
    press = null;
    if (!reading) return;
    canvas.style.cursor = '';
    if (p.dir) {
      if (!p.swiped) reading.slot.book.release(p.t > 0.32);
      return;
    }
    if (e.type === 'pointercancel') return;
    if (p.region) follow(p.region);
    else if (p.onPage) turn(p.u > 0 ? 1 : -1);
    else closeBook();
  };
  on(canvas, 'pointerup', lift);
  on(canvas, 'pointercancel', lift);
  let wheel = 0;
  on(canvas, 'wheel', (e) => {
    if (phase !== 'read') return;
    e.preventDefault();
    wheel += e.deltaY + e.deltaX;
    if (Math.abs(wheel) > 90) {
      turn(Math.sign(wheel));
      wheel = 0;
    }
  }, { passive: false });

  // ---------------------------------------------------------------- walking
  function start(lock = true) {
    if (phase !== 'ready') return;
    phase = 'walk';
    audio.start(boat.funnel);
    emit({ phase });
    if (lock) controls.lock();
  }

  function toggleView() {
    view = view === 'fps' ? 'tps' : 'fps';
    emit({ view });
  }

  // ---------------------------------------------------------------- talking
  function say(i) {
    const lines = visits ? talk.again : talk.first;
    if (i >= lines.length) {
      hush();
      return;
    }
    line = i;
    if (step === 'bagja') step = 'books';
    emit({ talk: { text: lines[i], left: lines.length - 1 - i } });
  }

  function hush() {
    if (line < 0) return;
    line = -1;
    visits += 1;
    emit({ talk: null });
  }

  function act() {
    if (line >= 0) say(line + 1);
    else if (near?.npc) say(0);
    else if (near) openBook(near.def.key);
  }

  const toggleSound = () => emit({ muted: audio.toggle() });

  function onKey(code) {
    if (phase === 'loading') return false;
    const digit = /^Digit([1-6])$/.exec(code);
    if (digit) {
      openBook(BOOKS[digit[1] - 1].key);
      return true;
    }
    if (code === 'KeyM') {
      toggleSound();
      return true;
    }
    if (phase === 'ready') {
      if (code === 'Enter' || code === 'Space' || code === 'KeyW') start(false);
      return code === 'Enter' || code === 'Space';
    }
    if (phase === 'read') {
      if (['ArrowRight', 'KeyD', 'PageDown', 'Space'].includes(code)) turn(1);
      else if (['ArrowLeft', 'KeyA', 'PageUp'].includes(code)) turn(-1);
      else if (['Escape', 'KeyE', 'KeyQ'].includes(code)) {
        closeBook();
        if (code !== 'Escape') controls.lock();
      } else return false;
      return true;
    }
    if (code === 'KeyE' && (near || line >= 0)) {
      act();
      return true;
    }
    if (code === 'KeyV') {
      toggleView();
      return true;
    }
    if (code === 'KeyR') {
      hush();
      Object.assign(player, SPAWN, { vx: 0, vy: 0, vz: 0, pitch: 0, heading: SPAWN.yaw });
      return true;
    }
    return false;
  }

  const controls = createControls(canvas, {
    isWalking: () => phase === 'walk',
    onKey,
    onLock: (locked) => emit({ locked }),
    onPrimary: act,
    onLook: (dx, dy) => {
      if (phase !== 'walk') return;
      player.yaw -= dx;
      player.pitch = Math.max(-1.35, Math.min(1.35, player.pitch - dy));
    },
  });

  const a = new THREE.Vector3();
  const c = new THREE.Vector3();
  const shot = new THREE.Matrix4();
  const e = new THREE.Euler(0, 0, 0, 'YXZ');
  const idle = { x: 0, z: 0, run: false, crouch: false, jump: false };

  function walk(dt) {
    const input = phase === 'walk' ? controls.read() : idle;
    const was = player.grounded;
    player.update(dt, input);
    const beat = Math.floor(player.phase * 2);
    if (beat !== steps) {
      steps = beat;
      if (player.speed > 0.8) audio.step(player.speed > 3.4, player.y > 0.05);
    }
    if (!was && player.grounded) audio.step(true, player.y > 0.05);
    character.update(dt, player);
    // Redrawing every shadow is the dearest thing here, so only while something near is moving.
    const out = player.x > 15;
    if (out === clutterCasts) {
      clutterCasts = !out;
      clutter.forEach((o) => { o.castShadow = clutterCasts; });
    }
    beat_ = (beat_ + 1) % (out && player.speed < 0.02 ? 4 : 2);
    if (!beat_ && (player.speed > 0.02 || !player.grounded || view === 'tps' || player.x > 13 || near?.npc)) renderer.shadowMap.needsUpdate = true;

    const running = Math.min(1, Math.max(0, (player.speed - 2.7) / 2.6));
    eye += (player.y - eye) * (1 - Math.exp(-dt * 16));
    const head = eye + 1.62 - player.crouch * 0.62;
    let fov = FOV.walk + (calm ? 0 : (FOV.run - FOV.walk) * running);
    if (reading && !reading.closing) fov = FOV.read;
    if (camera.aspect < 0.8 && !(reading && !reading.closing)) fov += 8;
    camera.fov += (fov - camera.fov) * (1 - Math.exp(-dt * 6));
    camera.updateProjectionMatrix();

    e.set(player.pitch, player.yaw, 0);
    if (view === 'fps') {
      const ph = player.phase * Math.PI * 2;
      const amp = calm || !player.grounded ? 0 : Math.min(1, player.speed / 2) * (0.018 + running * 0.022);
      const side = Math.cos(ph) * amp * 0.7;
      camera.position.set(player.x + Math.cos(player.yaw) * side, head + Math.cos(ph * 2) * amp, player.z - Math.sin(player.yaw) * side);
      e.z = -side * 0.12;
    } else {
      // Shoulder camera on a boom that shortens when something is in the way.
      c.set(player.x, head - 0.05, player.z);
      const back = 2.9 + running * 0.5;
      const cp = Math.cos(player.pitch);
      a.set(Math.sin(player.yaw) * cp, -Math.sin(player.pitch) + 0.12, Math.cos(player.yaw) * cp).multiplyScalar(back);
      a.x += Math.cos(player.yaw) * 0.5;
      a.z -= Math.sin(player.yaw) * 0.5;
      a.add(c);
      const free = clearance(colliders, c, a);
      boom += (free - boom) * (1 - Math.exp(-dt * (free < boom ? 30 : 5)));
      camera.position.lerpVectors(c, a, Math.max(0.12, Math.min(1, boom)));
      camera.position.y = Math.max(0.2, camera.position.y);
    }
    camera.quaternion.setFromEuler(e);

    // Aboard, the deck carries both the visitor and the view.
    const aboard = Math.min(1, Math.max(0, (player.x - 31) / 1.9));
    if (aboard > 0) {
      const { group, home } = boat;
      a.copy(camera.position).sub(home).applyQuaternion(group.quaternion).add(group.position);
      camera.position.lerp(a, aboard);
      camera.quaternion.premultiply(tilt.identity().slerp(group.quaternion, aboard));
      a.copy(character.root.position).sub(home).applyQuaternion(group.quaternion).add(group.position);
      character.root.position.lerp(a, aboard);
    }

    // Opening shot from the water, then down into his shoes.
    if (flight > 0) {
      if (phase !== 'ready') flight = Math.max(0, flight - dt / INTRO.seconds);
      const k = flight * flight * (3 - 2 * flight);
      const drift = calm ? 0 : clock * 0.05;
      const far = camera.aspect < 0.95 ? 1.35 : 1;
      a.set(INTRO.to[0] + (INTRO.from[0] - INTRO.to[0]) * far, INTRO.from[1] + Math.sin(drift * 3) * 0.25, INTRO.from[2] * far + Math.sin(drift) * 3);
      c.set(...INTRO.to);
      shot.lookAt(a, c, camera.up);
      tilt.setFromRotationMatrix(shot);
      camera.position.lerp(a, k);
      camera.quaternion.slerp(tilt, k);
      camera.fov += (INTRO.fov - camera.fov) * k;
      camera.updateProjectionMatrix();
    }
    const own = view === 'fps' && flight < 0.12;
    character.ghost(own);
    folder.visible = own && !reading && line < 0;
    if (folder.visible) {
      const sway_ = calm ? 0 : Math.min(1, player.speed / 2);
      const ph = player.phase * Math.PI * 2;
      const lag = Math.cos(ph) * 0.006 * sway_;
      folder.position.set(-0.3 * Math.min(1, Math.max(0.42, camera.aspect / 1.4)) + lag, -0.53 - running * 0.06 + Math.cos(ph * 2) * 0.009 * sway_, -0.5);
      folder.rotation.set(-0.42, -1.12 + lag * 3, Math.PI + 0.2);
    }
    camera.updateMatrixWorld();
  }

  function findNear() {
    let best = null;
    let score = 0.8;                           // cosine of the widest angle that still counts
    camera.getWorldDirection(a);
    for (const s of [bagja.slot, ...slots]) {
      if (reading?.slot === s) continue;
      const flat = Math.hypot(s.home.position.x - player.x, s.home.position.z - player.z);
      if (flat > (s.npc ? EARSHOT : REACH)) continue;
      c.copy(s.home.position).sub(camera.position).normalize();
      if (c.dot(a) > score) {
        score = c.dot(a);
        best = s;
      }
    }
    if (best !== near) {
      near = best;
      emit({ near: near?.def.key ?? null });
    }
  }

  /** One line of direction: what to do next, how far, and which way to turn. */
  function guide() {
    const inside = player.x < 11.6;
    if (step === 'garage' && inside) step = 'bagja';
    const spot = step === 'garage' ? DOOR : step === 'bagja' ? bagja.head : slots.find((s) => !read.has(s.def.key))?.home.position;
    let tell = null;
    if (spot) {
      const to = inside || step === 'garage' ? spot : DOOR;
      const dx = to.x - player.x;
      const dz = to.z - player.z;
      const bearing = Math.atan2(-dx, -dz) - player.yaw;
      tell = {
        text: step === 'books' ? goals.books.replace('%', `${read.size} dari ${slots.length}`) : goals[step],
        far: Math.round(Math.hypot(dx, dz)),
        turn: Math.round((Math.atan2(Math.sin(bearing), Math.cos(bearing)) * -180) / Math.PI / 10) * 10,
      };
    }
    const now = JSON.stringify(tell);
    if (now !== goal_) {
      goal_ = now;
      emit({ goal: tell });
    }
  }

  function float(s_, t, y) {
    const calm_ = calm ? 0 : 1;
    s_.group.position.y = s_.home.y + Math.sin(t * 0.9 + s_.phase) * 0.03 * calm_;
    s_.group.rotation.set(Math.sin(t * 0.52 + s_.phase * 2) * 0.004 * calm_, y ?? 0, Math.sin(t * 0.71 + s_.phase) * 0.011 * calm_);
  }

  const goal = { position: new THREE.Vector3(), quaternion: new THREE.Quaternion() };
  const tilt = new THREE.Quaternion();
  const sway = new THREE.Vector2();
  on(window, 'pointermove', (ev) => {
    if (ev.pointerType !== 'touch') sway.set((ev.clientX / window.innerWidth) * 2 - 1, (ev.clientY / window.innerHeight) * 2 - 1);
  });
  let sideX = 1;

  function holdBook(dt) {
    const { slot, closing } = reading;
    const g = slot.book.group;
    reading.k = Math.min(1, Math.max(0, reading.k + ((closing ? -1 : 1) * dt) / 0.85));
    const k = reading.k * reading.k * (3 - 2 * reading.k);
    const tan = Math.tan(THREE.MathUtils.degToRad(FOV.read / 2)) * 2;
    const bar = 92 / window.innerHeight;       // room for the HUD strip
    const top = 60 / window.innerHeight;
    const single = portrait();
    const wide = (single ? W : W * 2) * 1.09;
    const d = Math.max((H * 1.05) / (tan * (1 - bar - top)), wide / (tan * camera.aspect));
    sideX += ((single ? reading.side : 0) - sideX) * (1 - Math.exp(-dt * 9));
    goal.position.set((-sideX * W) / 2, ((bar - top) / 2) * tan * d, -d).applyMatrix4(camera.matrixWorld);
    e.set(Math.PI / 2 - 0.05 + (calm ? 0 : sway.y * 0.035), 0, 0, 'XYZ');
    tilt.setFromEuler(e);
    goal.quaternion.setFromEuler(new THREE.Euler(0, calm ? 0 : sway.x * 0.05, 0)).multiply(tilt).premultiply(camera.quaternion);
    e.order = 'YXZ';
    const from = closing ? { ...slot.home, scale: BOOK_SCALE } : reading.from;
    g.position.lerpVectors(from.position, goal.position, k);
    g.position.y += Math.sin(Math.PI * k) * 0.12;
    g.quaternion.slerpQuaternions(from.quaternion, goal.quaternion, k);
    g.scale.setScalar(from.scale + (1 - from.scale) * k);
    if (closing && reading.k === 0 && slot.book.open === 0) {
      settle(slot);
      audio.thump();
      reading = null;
    }
  }

  // ---------------------------------------------------------------- frame
  function resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    composer.setPixelRatio(ratio);
    composer.setSize(w, h);
    bloom.setSize((w * ratio) / 2, (h * ratio) / 2);
    grade.uniforms.texel.value.set(1 / w, 1 / h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  on(window, 'resize', resize);

  let last = performance.now();
  let slow = 0;
  let frames = 0;

  function frame(now) {
    raf = requestAnimationFrame(frame);
    const real = (now - last) / 1000;
    const dt = Math.min(0.05, real);
    last = now;
    if (phase === 'loading' || !player) return;
    clock += dt;

    // Trade resolution for frame rate when the GPU cannot keep up.
    if (real < 0.25) {
      slow += real;
      frames += 1;
      if (frames === 40) {
        const need = slow / frames / (1 / 50);  // over budget by this much
        if (need > 1.12 && ratio > 0.8) {
          ratio = Math.max(0.75, ratio * Math.max(0.7, 1 / Math.sqrt(need)));
          resize();
        }
        slow = 0;
        frames = 0;
      }
    }

    atmosphere.update(dt, player.x < 16 || flight > 0.5);
    const t = atmosphere.time.value;
    float(boat, t);
    boat.others.forEach((s_) => float({ group: s_.o, home: s_.home, phase: s_.phase }, t));
    walk(dt);
    if (phase === 'walk') {
      findNear();
      guide();
    }
    // Indoors and outdoors differ in reflections, exposure and what is heard.
    const inside = 1 - THREE.MathUtils.smoothstep(camera.position.x, 10.5, 14);
    const place = player.x < 12.2 ? outdoors.hall : outdoors.harbour;
    if (local[0].envMap !== place) local.forEach((m) => { m.envMap = place; });
    renderer.toneMappingExposure = EXPOSURE.harbour + (EXPOSURE.hall - EXPOSURE.harbour) * inside;
    bloom.threshold = 1.4 + 2.4 * (1 - inside);  // bloom runs before exposure, so daylight needs a higher bar
    bloom.strength = 0.2 - 0.06 * (1 - inside);
    camera.getWorldDirection(a);
    audio.listen(dt, camera.position, a, inside, THREE.MathUtils.smoothstep(player.x, 20, 32));

    const apart = Math.hypot(player.x - bagja.head.x, player.z - bagja.head.z);
    if (line >= 0 && apart > EARSHOT + 1.2) hush();
    if (player.x < 16) {
      c.set(player.x, player.y + 1.58, player.z);
      bagja.update(dt, apart < 4.6 && phase === 'walk' ? c : null, line >= 0, () => apart < 7 && audio.key());
      const tag = bagja.slot.marker;
      tag.group.position.copy(bagja.head);
      tag.label.position.y = 0.42;
      const size = Math.min(1.7, Math.max(0.55, camera.position.distanceTo(bagja.head) * 0.15));
      tag.label.scale.set(1.12 * size, 0.28 * size, 1);
      tag.label.material.opacity = line >= 0 || near?.npc ? 0 : 1;
    }
    for (const s of slots) {
      s.book.update(dt);
      const dist = camera.position.distanceTo(s.home.position);
      const lit = near === s ? 1.7 : 1;
      s.marker.glow.material.uniforms.k.value = lit * (0.85 + 0.15 * Math.sin(clock * 2.2)) * Math.min(1, Math.max(0.25, (dist - 0.6) / 2));
      s.marker.label.position.y = 0.66 + Math.sin(clock * 1.6 + s.home.position.x) * 0.025;
      const size = Math.min(1.9, Math.max(0.4, dist * 0.17));
      s.marker.label.scale.set(1.12 * size, 0.28 * size, 1);
      s.marker.label.material.opacity = near === s ? 0 : 1;
    }
    if (reading) holdBook(dt);

    const wantFocus = reading && !reading.closing ? 1 : 0;
    focus += (wantFocus - focus) * (1 - Math.exp(-dt * 6));
    grade.uniforms.focus.value = focus;
    grade.uniforms.time.value = clock % 10;

    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    composer.render(dt);
    if (reading) {
      renderer.setRenderTarget(null);
      renderer.toneMapping = THREE.NoToneMapping;
      renderer.clearDepth();
      renderer.render(stage, camera);
    }
  }

  load().then(() => {
    if (!disposed) raf = requestAnimationFrame(frame);
  }).catch((err) => {
    console.error(err);
    if (!disposed) emit({ phase: 'failed' });
  });

  return {
    start, openBook, closeBook, turn, follow, toggleView, toggleSound,
    resume: () => controls.lock(),
    stick: (el) => controls.stick(el),
    act,
    /** Read-only peek for automated checks. */
    inspect: () => ({ phase, view, x: player?.x, y: player?.y, z: player?.z, yaw: player?.yaw, speed: player?.speed, step, line, near: near?.def.key, spread: reading?.slot.book.spread, open: reading?.slot.book.open, ratio, calls: renderer.info.render.calls }),
    player: () => player,
    /** Skip the opening flight (automated checks). */
    land: () => { flight = 0; },
    slots: () => slots,
    parts: () => ({ scene, renderer, bloom, grade, boat, atmosphere }),
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      ac.abort();
      controls.dispose();
      audio.dispose();
      composer.dispose();
      renderer.dispose();
    },
  };
}

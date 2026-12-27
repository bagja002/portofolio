/** Everything is synthesised: filtered noise makes wind, footsteps and paper, and the boat's diesel is built stroke by stroke. */

const RATE = 5.6;            // power strokes a second at idle: a slow three-cylinder "tuk-tuk"
const LOOP = 24;             // strokes in the loop, enough that the unevenness does not repeat audibly

/**
 * One loop of an idling fishing-boat diesel. Each stroke is an exhaust pulse (a falling
 * low thud plus a puff of noise through the pipe) and a harder mechanical knock.
 */
export function renderDiesel(sampleRate) {
  const n = Math.round((LOOP / RATE) * sampleRate);
  const out = new Float32Array(n);
  let seed = 9;
  const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const put = (i, v) => { out[(i + n) % n] += v; };
  for (let k = 0; k < LOOP; k += 1) {
    const at = Math.round(((k + (rand() - 0.5) * 0.05) / RATE) * sampleRate);
    const hit = [1, 0.74, 0.86][k % 3] * (0.9 + rand() * 0.2);
    let pipe = 0;
    let pipe2 = 0;
    const len = Math.round(0.21 * sampleRate);
    for (let i = 0; i < len; i += 1) {
      const t = i / sampleRate;
      const rise = Math.min(1, t / 0.004);
      const thud = Math.sin(2 * Math.PI * (54 * t + 1.6 * (1 - Math.exp(-t * 34)))) * Math.exp(-t * 17);
      const body = Math.sin(2 * Math.PI * 118 * t + 0.6) * Math.exp(-t * 26) * 0.5;
      pipe += (rand() * 2 - 1 - pipe) * 0.11;
      pipe2 += (pipe - pipe2) * 0.2;
      const puff = pipe2 * Math.exp(-t * 21) * 5.2;
      put(at + i, hit * rise * (thud * 0.85 + body + puff));
    }
    // valve gear, two ticks a stroke
    for (const [when, loud] of [[0.012, 0.15], [0.092, 0.09]]) {
      const from = at + Math.round(when * sampleRate);
      const f = 1500 + rand() * 500;
      for (let i = 0; i < 0.03 * sampleRate; i += 1) {
        const t = i / sampleRate;
        put(from + i, loud * hit * Math.exp(-t * 190) * (Math.sin(2 * Math.PI * f * t) + (rand() * 2 - 1) * 0.7));
      }
    }
  }
  let peak = 0;
  for (const v of out) peak = Math.max(peak, Math.abs(v));
  for (let i = 0; i < n; i += 1) out[i] = Math.tanh((out[i] / peak) * 1.7) * 0.8;
  return out;
}

export function createAudio() {
  let ctx = null;
  let master = null;
  let noise = null;
  let muted = false;
  let engine = null;         // { gain, panner, muffle }
  let water = null;
  let gull = 6;

  const loop = (buffer, ...chain) => {
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    chain.reduce((a, b) => a.connect(b), src).connect(master);
    src.start(0, Math.random() * buffer.duration);
    return src;
  };
  const filter = (type, frequency, q = 0.7) => {
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = frequency;
    f.Q.value = q;
    return f;
  };
  const gain = (v) => {
    const g = ctx.createGain();
    g.gain.value = v;
    return g;
  };
  const wobble = (param, rate, depth) => {
    const lfo = ctx.createOscillator();
    lfo.frequency.value = rate;
    lfo.connect(gain(depth)).connect(param);
    lfo.start();
  };

  function start(engineAt) {
    if (ctx) return;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    ctx = new Ctx();
    master = gain(muted ? 0 : 0.6);
    master.connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
    const d = noise.getChannelData(0);
    let last = 0;
    for (let i = 0; i < d.length; i += 1) {
      last = last * 0.96 + (Math.random() * 2 - 1) * 0.2;
      d[i] = last;
    }
    const wind = gain(0.16);
    wobble(wind.gain, 0.07, 0.07);
    loop(noise, filter('lowpass', 260), wind);

    // Water slapping the hull: two slow swells out of step.
    water = gain(0);
    const lap = gain(0.5);
    wobble(lap.gain, 0.31, 0.34);
    wobble(lap.gain, 0.47, 0.22);
    loop(noise, filter('bandpass', 620, 0.9), lap, water);

    const s = renderDiesel(ctx.sampleRate);
    const buffer = ctx.createBuffer(1, s.length, ctx.sampleRate);
    buffer.copyToChannel(s, 0);
    engine = {
      gain: gain(0),
      muffle: filter('lowpass', 4200),
      panner: new PannerNode(ctx, { panningModel: 'equalpower', distanceModel: 'inverse', refDistance: 4.5, rolloffFactor: 1.15, positionX: engineAt.x, positionY: engineAt.y, positionZ: engineAt.z }),
    };
    loop(buffer, engine.muffle, engine.gain, engine.panner);
    engine.gain.gain.setTargetAtTime(1.15, ctx.currentTime, 0.6);
  }

  function burst({ freq, q = 0.8, gain: loud, attack, decay, sweep = 1, type = 'bandpass' }) {
    if (!ctx || muted) return;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = noise;
    const f = filter(type, freq, q);
    f.frequency.setValueAtTime(freq, t);
    f.frequency.exponentialRampToValueAtTime(freq * sweep, t + attack + decay);
    const g = gain(0.0001);
    g.gain.exponentialRampToValueAtTime(loud, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
    src.connect(f).connect(g).connect(master);
    src.start(t, Math.random() * 3);
    src.stop(t + attack + decay + 0.05);
  }

  /** A gull: a few falling, reedy cries. */
  function cry(loud) {
    if (!ctx || muted) return;
    const out = new StereoPannerNode(ctx, { pan: Math.random() * 1.6 - 0.8 });
    out.connect(master);
    const n = 2 + Math.floor(Math.random() * 3);
    for (let i = 0; i < n; i += 1) {
      const t = ctx.currentTime + i * 0.34;
      const o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(900, t);
      o.frequency.linearRampToValueAtTime(1500, t + 0.06);
      o.frequency.exponentialRampToValueAtTime(820, t + 0.28);
      const g = gain(0);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(loud, t + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
      o.connect(filter('bandpass', 1900, 1.6)).connect(g).connect(out);
      o.start(t);
      o.stop(t + 0.32);
    }
  }

  return {
    start,
    /** Called every frame: ears follow the camera; walls muffle whatever is outdoors. */
    listen(dt, camera, forward, inside, shore) {
      if (!ctx) return;
      const l = ctx.listener;
      const now = ctx.currentTime;
      if (l.positionX) {
        const set = (param, v) => param.setTargetAtTime(v, now, 0.03);
        set(l.positionX, camera.x); set(l.positionY, camera.y); set(l.positionZ, camera.z);
        set(l.forwardX, forward.x); set(l.forwardY, forward.y); set(l.forwardZ, forward.z);
      } else {
        l.setPosition(camera.x, camera.y, camera.z);
        l.setOrientation(forward.x, forward.y, forward.z, 0, 1, 0);
      }
      engine.muffle.frequency.setTargetAtTime(4200 - 3780 * inside, now, 0.15);
      engine.gain.gain.setTargetAtTime(1.15 * (1 - 0.45 * inside), now, 0.3);
      water.gain.setTargetAtTime(0.75 * shore, now, 0.3);
      gull -= dt;
      if (gull < 0) {
        gull = 7 + Math.random() * 12;
        cry(0.05 * (1 - 0.8 * inside));
      }
    },
    step: (run, wood) => burst(wood
      ? { freq: 260 + Math.random() * 60, q: 2.2, gain: run ? 1.5 : 0.95, attack: 0.004, decay: 0.09, sweep: 0.6 }
      : { freq: 190 + Math.random() * 60, gain: run ? 0.9 : 0.5, attack: 0.006, decay: run ? 0.12 : 0.1, sweep: 0.5 }),
    page: () => burst({ freq: 2400 + Math.random() * 500, q: 0.5, gain: 1.1, attack: 0.09, decay: 0.24, sweep: 1.8 }),
    thump: () => burst({ freq: 140, gain: 1.3, attack: 0.008, decay: 0.2, sweep: 0.5, type: 'lowpass' }),
    key: () => burst({ freq: 3000 + Math.random() * 900, q: 3, gain: 0.35, attack: 0.002, decay: 0.03 }),
    toggle() {
      muted = !muted;
      if (master) master.gain.setTargetAtTime(muted ? 0 : 0.6, ctx.currentTime, 0.05);
      return muted;
    },
    dispose() {
      ctx?.close();
      ctx = null;
    },
  };
}

import * as THREE from 'three';

/** Towards the sun; must match SUN in blender/bake.py (Blender x,y,z → x,z,-y). */
export const SUN = new THREE.Vector3(0.52, 0.4, 0.78).normalize();

const SKY = `
  float hash(vec2 p){ return fract(sin(dot(p, vec2(41.3,289.1))) * 43758.5453); }
  float noise(vec2 p){
    vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
    return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y);
  }
  float fbm(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 5; i++) { s += a * noise(p); p = p * 2.03 + 17.; a *= .5; } return s; }
  vec3 sky(vec3 n, vec3 sun){
    float h = clamp(n.y, 0., 1.);
    vec3 c = mix(vec3(2.1,1.12,.52), vec3(1.25,.92,.7), smoothstep(0.,.24,h));
    c = mix(c, vec3(.26,.45,.7), smoothstep(.12,.7,h));
    float s = max(dot(n, sun), 0.);
    c += vec3(2.2,1.05,.36) * pow(s, 11.) * .5;
    return c;
  }`;

function sky(time) {
  return new THREE.Mesh(
    new THREE.SphereGeometry(400, 32, 20),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: { sun: { value: SUN }, time },
      vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: `
        varying vec3 d; uniform vec3 sun; uniform float time; ${SKY}
        void main(){
          vec3 n = normalize(d);
          vec3 c = sky(n, sun);
          float s = max(dot(n, sun), 0.);
          if (n.y > .01) {
            // Flat evening cloud, lit from underneath by the low sun.
            vec2 p = n.xz / (n.y + .16);
            float k = fbm(p * vec2(1.1,1.9) + time * .004);
            float thick = smoothstep(.47, .78, k) * smoothstep(.02, .16, n.y);
            float rim = smoothstep(.47, .6, k) * (1. - smoothstep(.6, .8, k));
            vec3 body = mix(vec3(1.25,.82,.62), vec3(.62,.55,.6), smoothstep(.55,.85,k));
            c = mix(c, body + vec3(1.8,1.,.45) * rim * (.25 + pow(s, 4.)), thick * .82);
          }
          c += vec3(7.,4.6,2.3) * pow(s, 900.);
          gl_FragColor = vec4(c, 1.);
        }`,
    }),
  );
}

/** Wind-ruffled harbour water. `boats` are [x, z] centres of hulls lying along z; `edge` is the quay. */
function sea(time, boats) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(800, 800).rotateX(-Math.PI / 2),
    new THREE.ShaderMaterial({
      uniforms: { sun: { value: SUN }, time, boats: { value: boats.map(([x, z]) => new THREE.Vector2(x, z)) } },
      vertexShader: 'varying vec3 w; void main(){ vec4 p = modelMatrix * vec4(position,1.); w = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }',
      fragmentShader: `
        varying vec3 w; uniform vec3 sun; uniform float time; uniform vec2 boats[${boats.length}]; ${SKY}
        vec2 swell(vec2 p){
          vec2 g = vec2(0.); float a = 1., f = .42; vec2 d = vec2(.8,.6);
          for (int i = 0; i < 7; i++) {
            float ph = dot(p, d) * f + time * sqrt(f * 6.) + sin(dot(p.yx, d) * f * .7) * .9;
            g += d * cos(ph) * a * f; a *= .62; f *= 1.75; d = mat2(.36,.93,-.93,.36) * d;
          }
          return g;
        }
        void main(){
          vec3 v = w - cameraPosition; float dist = length(v); v /= dist;
          float fade = 1. / (1. + dist * .035);
          vec2 g = swell(w.xz) * .085 + (vec2(noise(w.xz*3.1+time*.7), noise(w.zx*3.3-time*.6)) - .5) * .16;
          vec3 n = normalize(vec3(-g.x * fade, 1., -g.y * fade));
          float fres = .03 + .97 * pow(1. - max(dot(-v, n), 0.), 5.);
          vec3 r = reflect(v, n); r.y = abs(r.y) + .015;
          float glint = pow(max(dot(r, sun), 0.), 700.) * 3. + pow(max(dot(r, sun), 0.), 60.) * .3;
          vec3 deep = mix(vec3(.022,.062,.06), vec3(.05,.12,.11), noise(w.xz*.35 + time*.05));
          // Hulls and quay walls: their dark reflection, and slack foam along the edge.
          float hull = 1e3;
          for (int i = 0; i < ${boats.length}; i++) {
            vec2 q = w.xz - boats[i]; float t = clamp((q.y + 7.8) / 17.4, 0., 1.);
            float half_ = 2.2 * (1. - pow(max(0., (t - .5) / .5), 2.3));
            hull = min(hull, max(abs(q.x) - half_, max(-7.9 - q.y, q.y - 9.9)));
          }
          float wall = max(w.x - 32., w.z - 16.);
          float near = min(hull, wall);
          float shade = smoothstep(3.6, .1, near + g.x * 6.);
          vec3 c = mix(deep, sky(r, sun) * mix(1., .16, shade), fres) + vec3(3.2,2.1,1.1) * glint * (1. - shade);
          float lap = near + sin(time * .9 + w.z * .6 + w.x * .8) * .05;
          float foam = smoothstep(.42, .02, lap) * smoothstep(.45, .75, noise(w.xz * 5. + time * .35)) * step(-.2, near);
          c = mix(c, vec3(.85,.72,.6), foam * .55);
          c = mix(c, sky(vec3(v.x, .02, v.z), sun) * .95, smoothstep(70., 330., dist));
          gl_FragColor = vec4(c, 1.);
        }`,
    }),
  );
  m.position.y = -1.7;
  return m;
}

const flat = (color) => new THREE.MeshBasicMaterial({ color, fog: false });

/** Hazy silhouettes: Muara Baru rather than Kōenji. */
function horizon() {
  const g = new THREE.Group();
  const near = flat('#7d5b47');
  const mid = flat(new THREE.Color(0.7, 0.47, 0.33));
  const far = flat(new THREE.Color(1.3, 0.86, 0.56));
  const box = new THREE.BoxGeometry(1, 1, 1);
  const add = (mat, sx, sy, sz, x, y, z, parent = g) => {
    const m = new THREE.Mesh(box, mat);
    m.scale.set(sx, sy, sz);
    m.position.set(x, y + sy / 2, z);
    parent.add(m);
    return m;
  };
  const rand = (() => { let s = 5; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; })();
  const towers = new THREE.InstancedMesh(box, far, 170);
  const o = new THREE.Object3D();
  for (let i = 0; i < 170; i += 1) {
    const a = -1.2 + rand() * 5.4;
    const r = 215 + rand() * 60;
    const h = 8 + rand() * rand() * 62;
    o.position.set(Math.cos(a) * r, h / 2 - 2, Math.sin(a) * r);
    o.rotation.y = -a;
    o.scale.set(6 + rand() * 12, h, 8);
    o.updateMatrix();
    towers.setMatrixAt(i, o.matrix);
  }
  towers.frustumCulled = false;
  g.add(towers);
  const crane = (x, z, s, yaw) => {
    const c = new THREE.Group();
    for (const px of [-3, 3]) for (const pz of [-4, 4]) add(mid, 0.6, 22, 0.6, px, 0, pz, c);
    add(mid, 7, 0.8, 9, 0, 11, 0, c);
    add(mid, 1.2, 1, 46, 0, 22, 8, c);
    add(mid, 0.5, 11, 0.5, 0, 23, -3, c);
    for (const [z0, z1] of [[-3, 28], [-3, -14]]) {
      const l = Math.hypot(z1 - z0, 11);
      const b = add(mid, 0.25, 0.25, l, 0, 28, (z0 + z1) / 2, c);
      b.rotation.x = Math.atan2(11, z1 - z0);
    }
    c.position.set(x, -2, z);
    c.rotation.y = yaw;
    c.scale.setScalar(s);
    g.add(c);
  };
  crane(-46, 102, 1, 1.2);
  crane(-22, 114, 1, 1.2);
  crane(128, -46, 1.1, 0.2);
  crane(134, -10, 1.1, 0.2);
  // phinisi schooners at anchor
  const ship = (x, z, s, yaw, mat) => {
    const c = new THREE.Group();
    const hull = new THREE.Shape();
    hull.moveTo(-9, 2.6);
    hull.quadraticCurveTo(-7.6, -0.6, -5, -0.6);
    hull.lineTo(5, -0.6);
    hull.quadraticCurveTo(8.4, 0, 11, 3.6);
    hull.quadraticCurveTo(3, 1.3, -9, 2.6);
    const hg = new THREE.ExtrudeGeometry(hull, { depth: 3.4, bevelEnabled: false });
    hg.translate(0, 0, -1.7);
    c.add(new THREE.Mesh(hg, mat));
    add(mat, 4.4, 2, 2.6, -5, 2, 0, c);
    for (const [mx, h] of [[-2.4, 13], [4, 15]]) {
      add(mat, 0.26, h, 0.26, mx, 1.5, 0, c);
      add(mat, 0.18, h * 0.62, 0.18, mx + 1.7, 3.2, 0, c).rotation.z = -0.42;
      add(mat, 0.07, h * 1.12, 0.07, mx + 3.1, 1.6, 0, c).rotation.z = 0.44;
    }
    add(mat, 0.24, 7, 0.24, 13, 1.7, 0, c).rotation.z = -1.25;
    c.position.set(x, -1.6, z);
    c.rotation.y = yaw;
    c.scale.setScalar(s);
    g.add(c);
    return c;
  };
  const ships = [ship(-3, 40, 0.8, 0.12, near), ship(22, 58, 1, -0.2, mid), ship(82, 26, 1.1, 0.7, mid), ship(-34, 56, 1, 0.3, mid), ship(74, -34, 1, 1.0, mid)];
  return { group: g, ships };
}

/** Light standing in the dust: thin additive sheets sheared along the sun. */
function shafts(time) {
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: { time },
    vertexShader: 'attribute vec2 k; varying vec2 q; varying vec3 w; void main(){ q = k; w = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `
      varying vec2 q; varying vec3 w; uniform float time;
      void main(){
        float side = smoothstep(0.,.12,q.x) * smoothstep(1.,.88,q.x);
        float mist = .62 + .38 * sin(w.x*.9 + time*.13 + sin(w.y*1.4 - time*.1)*1.3) * sin(w.z*.7 - time*.09);
        float near = smoothstep(.4, 3.2, distance(w, cameraPosition));
        float a = pow(1. - q.y, 1.5) * side * mist * near * .013;
        gl_FragColor = vec4(vec3(1.5,.94,.5) * a, a);
      }`,
  });
  const pos = [];
  const k = [];
  const reach = 13.5;
  const quad = (a, b) => {
    const [a1, b1] = [a, b].map((p) => p.clone().addScaledVector(SUN, -reach));
    const v = [a, b, b1, a, b1, a1];
    const u = [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]];
    v.forEach((p, i) => { pos.push(p.x, p.y, p.z); k.push(...u[i]); });
  };
  for (let i = 0; i < 5; i += 1) {
    const cx = -12 + (i + 0.5) * 4.8;
    for (let j = 0; j < 7; j += 1) {
      const x = cx - 2.05 + (j * 4.1) / 6;
      quad(new THREE.Vector3(x, 1, 8.95), new THREE.Vector3(x, 5, 8.95));
    }
    for (let j = 0; j < 3; j += 1) {
      const y = 1.6 + j * 1.35;
      quad(new THREE.Vector3(cx - 2.05, y, 8.95), new THREE.Vector3(cx + 2.05, y, 8.95));
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('k', new THREE.Float32BufferAttribute(k, 2));
  const m = new THREE.Mesh(g, mat);
  m.frustumCulled = false;
  m.renderOrder = 5;
  return m;
}

function dust(time, count) {
  const p = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) p.set([(Math.random() - 0.5) * 23, Math.random() * 5, -6 + Math.random() * 14.6], i * 3);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { time },
    vertexShader: `
      uniform float time; varying float a;
      void main(){
        vec3 p = position; float s = fract(p.x*7.31 + p.z*3.7)*6.28;
        p += vec3(sin(time*.11+s), sin(time*.17+s*2.)*.6, cos(time*.13+s)) * .5;
        // brightest where the window light passes
        float beam = p.y - (5. - (9. - p.z) * .51);
        a = (.25 + .75*smoothstep(.3,-.6,beam)) * (.4 + .6*sin(time*.8 + s*9.));
        vec4 v = modelViewMatrix * vec4(p,1.);
        gl_PointSize = clamp(16./-v.z, 1., 6.);
        gl_Position = projectionMatrix * v;
      }`,
    fragmentShader: 'varying float a; void main(){ float d = length(gl_PointCoord-.5); gl_FragColor = vec4(vec3(1.7,1.15,.65), smoothstep(.5,.05,d)*max(a,0.)*.5); }',
  }));
  m.frustumCulled = false;
  m.renderOrder = 6;
  return m;
}

/** Gulls wheeling over the basin: two bent wings each. */
function gulls(time) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.12, 0, 0, -0.16, 0.34, 0, 0.02, 0.72, 0, -0.1, -0.34, 0, 0.02, -0.72, 0, -0.1], 3));
  g.setIndex([0, 2, 1, 1, 2, 3, 0, 1, 4, 1, 5, 4]);
  const n = 9;
  const seed = new Float32Array(n * 4);
  for (let i = 0; i < n; i += 1) seed.set([38 + Math.sin(i * 4.1) * 16, 8.5 + (i % 4) * 2.6, 12 + Math.cos(i * 2.3) * 20, i * 1.7], i * 4);
  g.setAttribute('seed', new THREE.InstancedBufferAttribute(seed, 4));
  const m = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { time },
    vertexShader: `
      attribute vec4 seed; uniform float time; varying float wing;
      void main(){
        float t = time * (.22 + fract(seed.w) * .1) + seed.w, r = 7. + fract(seed.w * 3.) * 9.;
        float glide = smoothstep(-.2, .5, sin(time * .5 + seed.w * 5.));
        wing = abs(position.x);
        vec3 p = position; p.y += wing * (.18 + sin(time * 8. + seed.w * 9.) * .75 * glide) * (wing > .5 ? .8 : 1.);
        p.xy = mat2(.94,.34,-.34,.94) * p.xy;
        float a = -t; p.xz = mat2(cos(a), sin(a), -sin(a), cos(a)) * p.xz;
        p += seed.xyz + vec3(cos(t) * r, sin(t * 2.3) * .8, sin(t) * r);
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
      }`,
    fragmentShader: 'varying float wing; void main(){ gl_FragColor = vec4(mix(vec3(1.,.86,.74), vec3(.16,.14,.15), smoothstep(.5,.7,wing)), 1.); }',
  }), n);
  m.frustumCulled = false;
  return m;
}

/**
 * Soft puffs that rise, spread and thin out. Stateless: each particle's life is a
 * function of time, so the stream needs no bookkeeping on the CPU.
 */
export function createSmoke(time, { count, life, rise, drift, size, color, alpha }) {
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  g.setAttribute('seed', new THREE.InstancedBufferAttribute(Float32Array.from({ length: count }, (_, i) => i / count), 1));
  g.instanceCount = count;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { time, tint: { value: new THREE.Color(color) }, power: { value: 1 }, drift: { value: new THREE.Vector3(...drift) } },
    vertexShader: `
      attribute float seed; uniform float time, power; uniform vec3 drift; varying vec2 q; varying float a; varying float s;
      void main(){
        float k = fract(time / ${life.toFixed(2)} + seed); s = seed * 40. + floor(time / ${life.toFixed(2)} + seed) * 7.3; q = position.xy;
        vec4 c = modelMatrix * vec4(0.,0.,0.,1.);
        c.y += ${rise.toFixed(3)} * (1. - pow(1. - k, 1.6));
        c.xyz += drift * k * k;
        c.x += sin(s + k * 5.) * ${size[1].toFixed(3)} * .5 * k; c.z += cos(s * 1.7 + k * 4.) * ${size[1].toFixed(3)} * .5 * k;
        float r = mix(${size[0].toFixed(4)}, ${size[1].toFixed(4)}, sqrt(k));
        a = smoothstep(0., .06, k) * pow(1. - k, 1.7) * power;
        vec4 v = viewMatrix * c; v.xy += position.xy * r;
        gl_Position = projectionMatrix * v;
      }`,
    fragmentShader: `
      varying vec2 q; varying float a; varying float s; uniform vec3 tint;
      void main(){
        float d = length(q + .22 * vec2(sin(q.y*3. + s), cos(q.x*3.4 + s*1.3)));
        float k = smoothstep(1., .1, d) * a * ${alpha.toFixed(3)};
        if (k < .004) discard;
        gl_FragColor = vec4(tint * (1. + .35 * q.x), k);
      }`,
  }));
  m.frustumCulled = false;
  m.renderOrder = 4;
  return m;
}

/** A red-and-white flag on the evening wind. */
export function createFlag(time) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(1.05, 0.7, 18, 6).translate(0.525, 0, 0),
    new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      uniforms: { time },
      vertexShader: `
        uniform float time; varying vec2 k; varying float l;
        void main(){
          k = uv; vec3 p = position; float w = p.x * 5.2 - time * 5.6;
          p.z += sin(w + p.y) * .1 * p.x; p.y -= p.x * p.x * .16; l = cos(w + p.y);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
        }`,
      fragmentShader: 'varying vec2 k; varying float l; void main(){ gl_FragColor = vec4((k.y > .5 ? vec3(.78,.05,.05) : vec3(1.1,1.,.9)) * (.85 + .3 * l), 1.); }',
    }),
  );
  m.frustumCulled = false;
  return m;
}

export function createAtmosphere(small, boats) {
  const time = { value: 0 };
  const group = new THREE.Group();
  const { group: port, ships } = horizon();
  const backdrop = new THREE.Group();
  backdrop.add(sky(time), sea(time, boats), port);
  // Dear shaders, mostly hidden: draw them after everything solid, so only what shows is shaded.
  backdrop.children[1].renderOrder = 1;
  backdrop.children[0].renderOrder = 2;
  const haze = new THREE.Group();
  haze.add(shafts(time), dust(time, small ? 220 : 600));
  group.add(backdrop, haze, gulls(time));
  return {
    group,
    time,
    /** `inside` hides what only shows in the hall when it is far away. */
    update(dt, inside) {
      time.value += dt;
      haze.visible = inside;
      ships.forEach((s, i) => { s.rotation.z = Math.sin(time.value * 0.5 + i) * 0.018; });
    },
  };
}

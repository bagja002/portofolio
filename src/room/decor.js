import * as THREE from 'three';

const plane = (w, h, px, draw, opts = {}) => {
  const c = document.createElement('canvas');
  c.width = px;
  c.height = Math.round((px * h) / w);
  draw(c.getContext('2d'), c.width, c.height);
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, transparent: true, ...opts }));
};

/** Lettering that belongs to the place: lightbox, stencils, whiteboard. */
export function createDecor(screens = []) {
  const g = new THREE.Group();

  // Hanging lightbox, square to the walkway.
  const sign = new THREE.Group();
  const face = () => {
    const m = plane(3.3, 0.96, 1650, (x, w, h) => {
      x.fillStyle = '#f7f0e0';
      x.fillRect(0, 0, w, h);
      x.fillStyle = '#e39a26';
      x.fillRect(0, h * 0.8, w, h * 0.2);
      x.fillStyle = '#1b2526';
      x.font = '600 208px "IBM Plex Serif", Georgia, serif';
      x.fillText('Bagja Lazwardi', 74, h * 0.5);
      x.font = '500 56px "IBM Plex Mono", monospace';
      x.fillText('pengembang backend & sistem', 78, h * 0.71);
      x.font = '600 46px "IBM Plex Mono", monospace';
      x.fillText('6 buku di ruangan ini', 78, h * 0.935);
    }, { transparent: false });
    m.material.color.setScalar(0.72);
    return m;
  };
  const a = face();
  a.position.z = 0.081;
  const b = face();
  b.position.z = -0.081;
  b.rotation.y = Math.PI;
  const shell = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.06, 0.16), new THREE.MeshStandardMaterial({ color: '#2f3b3b', roughness: 0.6, metalness: 0.3 }));
  sign.add(a, b, shell);
  for (const s of [-1.3, 1.3]) {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.5), shell.material);
    rod.position.set(s, 1.25, 0);
    sign.add(rod);
  }
  sign.position.set(-4.8, 3.55, -2.15);
  sign.rotation.y = -Math.PI / 2;
  g.add(sign);

  const stencil = (w, h, px, draw, pos, rot, opacity = 0.62) => {
    const m = plane(w, h, px, (x, cw, ch) => {
      draw(x, cw, ch);
      x.globalCompositeOperation = 'destination-out';     // worn paint
      for (let i = 0; i < 900; i += 1) {
        x.globalAlpha = Math.random() * 0.8;
        x.beginPath();
        x.ellipse(Math.random() * cw, Math.random() * ch, Math.random() * 7, Math.random() * 2.4, Math.random() * 3, 0, 7);
        x.fill();
      }
    }, { opacity, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    m.position.set(...pos);
    m.rotation.set(...rot);
    g.add(m);
  };
  stencil(4.1, 1.14, 1620, (x, w, h) => {
    x.fillStyle = '#1f3335';
    x.font = '600 250px "IBM Plex Mono", monospace';
    x.fillText('8 sistem', 0, h * 0.5);
    x.font = '600 105px "IBM Plex Mono", monospace';
    x.fillText('sudah dipakai', 8, h * 0.82);
  }, [4.8, 3.6, -8.965], [0, 0, 0]);
  stencil(3.4, 1.2, 1020, (x, w, h) => {
    x.fillStyle = '#1f3335';
    x.font = '600 230px "IBM Plex Mono", monospace';
    x.fillText('17:24', 0, h * 0.66);
  }, [11.965, 3.6, -6.1], [0, -Math.PI / 2, 0], 0.5);

  // Whiteboard: how a request travels, half erased.
  const board = plane(3.1, 1.42, 1550, (x) => {
    x.strokeStyle = '#1d4e6b';
    x.fillStyle = '#1d4e6b';
    x.lineWidth = 7;
    x.lineCap = 'round';
    x.font = '500 44px "IBM Plex Mono", monospace';
    const node = (t, cx, cy, bw = 250) => {
      x.strokeRect(cx - bw / 2, cy - 52, bw, 104);
      x.fillText(t, cx - x.measureText(t).width / 2, cy + 15);
    };
    const line = (...p) => {
      x.beginPath();
      p.forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py)));
      x.stroke();
    };
    node('next.js', 230, 340);
    node('gateway', 640, 340);
    line([355, 340], [515, 340]);
    [['sertif', 160], ['ujian', 340], ['dana', 520]].forEach(([t, y]) => {
      node(t, 1060, y, 220);
      line([765, 340], [860, 340], [860, y], [950, y]);
      line([1170, y], [1270, y]);
      x.beginPath();
      x.ellipse(1340, y, 66, 42, 0, 0, 7);
      x.stroke();
    });
    x.strokeStyle = '#b5401f';
    x.fillStyle = '#b5401f';
    x.beginPath();
    x.ellipse(1060, 160, 170, 92, -0.05, 0, 7);
    x.stroke();
    x.fillText('BSRE?', 860, 60);
    x.fillText('tapi kenapa?', 90, 610);
    line([110, 632], [405, 620]);
  }, { opacity: 0.85, depthWrite: false });
  board.position.set(0, 1.94, -8.868);
  g.add(board);

  // Two terminals somebody left running.
  screens.forEach((s, n) => {
    const m = plane(s.w, s.h, 640, (x, w, h) => {
      x.fillStyle = '#120d05';
      x.fillRect(0, 0, w, h);
      x.fillStyle = '#f0a92e';
      x.font = '500 27px "IBM Plex Mono", monospace';
      const lines = n
        ? ['$ docker compose ps', 'gateway    running', 'sertif     running', 'ujian      running', 'dana       running', '', '$ _']
        : ['$ ls ./keahlian', 'fullstack/  backend/', 'data/       ai/', '', '$ whoami', 'bagja', '$ _'];
      lines.forEach((l, i) => x.fillText(l, 34, 58 + i * 46));
    }, { transparent: false });
    m.material.color.setScalar(1.7);
    const right = new THREE.Vector3(...s.right);
    const up = new THREE.Vector3(...s.up);
    m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(right, up, right.clone().cross(up)));
    m.position.set(...s.at);
    g.add(m);
  });
  return g;
}

/** Floating marker that says which book is which from across the room. */
export function createMarker(def) {
  const g = new THREE.Group();
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 160;
  const x = c.getContext('2d');
  x.font = '600 58px "IBM Plex Mono", monospace';
  const w = x.measureText(def.title).width;
  x.fillStyle = 'rgba(11,11,10,.96)';
  x.beginPath();
  x.roundRect(320 - w / 2 - 34, 22, w + 68, 96, 10);
  x.fill();
  x.beginPath();
  x.moveTo(302, 117);
  x.lineTo(338, 117);
  x.lineTo(320, 140);
  x.fill();
  x.fillStyle = '#f5eddc';
  x.fillText(def.title, 320 - w / 2, 90);
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  const label = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false }));
  label.scale.set(1.12, 0.28, 1);
  label.position.y = 0.62;
  label.renderOrder = 8;

  const glow = new THREE.Mesh(
    new THREE.CylinderGeometry(0.4, 0.34, 0.5, 40, 1, true).translate(0, 0.25, 0),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: { k: { value: 1 } },
      vertexShader: 'varying float h; varying float f; void main(){ h = uv.y; vec4 v = modelViewMatrix * vec4(position,1.); f = abs(dot(normalize(normalMatrix * normal), normalize(v.xyz))); gl_Position = projectionMatrix * v; }',
      fragmentShader: 'varying float h; varying float f; uniform float k; void main(){ float a = pow(clamp(1.-h,0.,1.),1.8) * smoothstep(0.,.25,h) * pow(clamp(f,0.,1.),1.6); gl_FragColor = vec4(vec3(1.6,.8,.2), a*.22*k); }',
    }),
  );
  glow.renderOrder = 7;
  g.add(label, glow);
  return { group: g, label, glow };
}

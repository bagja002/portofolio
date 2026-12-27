import * as THREE from 'three';
import { createSmoke } from './atmosphere';

const JOINTS = ['hips', 'spine', 'head', 'armL', 'foreL', 'armR', 'foreR', 'legL', 'shinL', 'footL', 'legR', 'shinR', 'footR'];
const UPPER = 0.266;         // shoulder to elbow
const FORE = 0.3;            // elbow to palm
const smooth = (x) => {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
};

/**
 * What the right hand does, on a loop: [second, where, what it holds].
 * Between two entries the hand travels; the left hand stays with the keyboard.
 */
const ROUTINE = [
  [0, 'keys'], [9.5, 'keys'], [10.6, 'ash'], [11, 'ash', 'cig'], [12.5, 'mouth', 'cig'], [14, 'mouth', 'cig'], [15, 'rest', 'cig'], [18.4, 'rest', 'cig'],
  [19.6, 'ash', 'cig'], [19.9, 'ash'], [20.9, 'keys'], [29.5, 'keys'], [30.5, 'mug'], [30.8, 'mug', 'mug'], [32.1, 'sip', 'mug'], [33.6, 'sip', 'mug'],
  [34.9, 'mug', 'mug'], [35.2, 'mug'], [36.2, 'keys'], [40, 'keys'],
];
const LENGTH = ROUTINE.at(-1)[0];

/** Bagja at his desk: types, smokes, drinks his coffee, and looks up when somebody comes over. */
export function createBagja(scene, marks, time) {
  const root = new THREE.Group();
  root.add(scene);
  const j = Object.fromEntries(JOINTS.map((n) => [n, scene.getObjectByName(n)]));
  const mug = scene.getObjectByName('mug');
  const cig = scene.getObjectByName('cigarette');
  const { seat } = marks;
  root.position.set(seat.x, seat.y + 0.086 - 0.9, seat.z);
  root.rotation.y = seat.yaw;
  root.updateMatrixWorld(true);
  root.attach(mug);
  root.attach(cig);
  root.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = true;
    o.receiveShadow = true;
  });

  // Reach targets in his own frame: x right, y up, -z ahead.
  const local = (m, dx = 0, dy = 0, dz = 0) => root.worldToLocal(new THREE.Vector3(m.x, m.y, m.z)).add(new THREE.Vector3(dx, dy, dz));
  const spots = {
    keys: local(marks.keys, 0.12, 0.055, 0.02),
    ash: local(marks.ash, 0.02, 0.075, 0.05),
    mug: local(marks.mug, 0.075, 0.05, 0.03),
    rest: local(marks.ash, 0.0, 0.2, 0.12),
  };
  const leftKeys = local(marks.keys, -0.12, 0.055, 0.02);
  const mugHome = local(marks.mug);
  const cigHome = local(marks.ash, 0, 0.004, 0);
  const cigLie = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.2, 0.75, 0));
  const mouth = new THREE.Vector3();

  j.hips.rotation.set(0, 0, 0);
  for (const s of ['L', 'R']) {
    const side = s === 'L' ? -1 : 1;
    j[`leg${s}`].rotation.set(1.28, side * -0.12, 0);
    j[`shin${s}`].rotation.x = s === 'L' ? -1.12 : -1.5;
    j[`foot${s}`].rotation.x = s === 'L' ? -0.12 : 0.18;
  }

  const thread = createSmoke(time, { count: 34, life: 4.2, rise: 0.95, drift: [0.1, 0, -0.05], size: [0.0035, 0.085], color: '#cfc4b6', alpha: 0.2 });
  const breath = createSmoke(time, { count: 16, life: 2.1, rise: 0.18, drift: [0, 0, 0], size: [0.015, 0.24], color: '#d6cbbd', alpha: 0.1 });
  const steam = createSmoke(time, { count: 12, life: 2.6, rise: 0.26, drift: [0.03, 0, 0], size: [0.012, 0.055], color: '#e8dccb', alpha: 0.11 });
  const fx = new THREE.Group();
  fx.add(thread, breath, steam);
  const screenGlow = new THREE.PointLight('#ffb347', 1.6, 2.4, 2);
  screenGlow.position.set(marks.screen.x, marks.screen.y, marks.screen.z);
  // Stands between the desk lamp and his face: the baked desk already has the lamp's own light.
  const lamp = new THREE.PointLight('#ffd9a0', 2, 2.4, 1.6);
  root.localToWorld(lamp.position.set(0.42, 1.62, -0.75));
  fx.add(screenGlow, lamp);

  const v = Array.from({ length: 8 }, () => new THREE.Vector3());
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const parentQ = new THREE.Quaternion();
  const rootQ = new THREE.Quaternion();
  root.getWorldQuaternion(rootQ);

  /** Two-bone reach in root space. Rest pose hangs along -y with the elbow folding forward. */
  function reach(arm, fore, target, side, roll) {
    const [s, d, e, n, d2, y, z, pole] = v;
    arm.getWorldPosition(s);
    root.worldToLocal(s);
    d.copy(target).sub(s);
    const len = Math.min(UPPER + FORE - 0.004, d.length());
    d.normalize();
    const along = (UPPER * UPPER - FORE * FORE + len * len) / (2 * len);
    const out = Math.sqrt(Math.max(0, UPPER * UPPER - along * along));
    pole.set(side * 0.55, -1, 0.25);
    pole.addScaledVector(d, -pole.dot(d)).normalize();
    e.copy(s).addScaledVector(d, along).addScaledVector(pole, out);
    const aim = (bone, from, to, twist) => {
      y.copy(from).sub(to).normalize();
      z.crossVectors(n, y);
      m.makeBasis(n, y, z);
      q.setFromRotationMatrix(m).premultiply(rootQ);
      if (twist) q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), twist));
      bone.parent.getWorldQuaternion(parentQ).invert();
      bone.quaternion.copy(q).premultiply(parentQ);
      bone.updateMatrixWorld(true);
    };
    d2.copy(target).sub(e);
    n.copy(e).sub(s).cross(d2).normalize();
    aim(arm, s, e, 0);
    aim(fore, e, target, roll);
  }

  let clock = 2;
  let look = 0;
  let turn = 0;
  let nod = 0;
  const hand = new THREE.Vector3().copy(spots.keys);
  const left = new THREE.Vector3();
  const at = new THREE.Vector3();
  const visitor = new THREE.Vector3();
  const headAt = new THREE.Vector3();

  const where = (name) => {
    if (name === 'mouth') return at.copy(mouth).add(v[7].set(0.045, -0.062, -0.075));
    if (name === 'sip') return at.copy(mouth).add(v[7].set(0.075, -0.045, -0.055));
    return at.copy(spots[name]);
  };

  return {
    root,
    fx,
    head: headAt,
    /** `eyes` is where the visitor's face is, or null; `talking` keeps him turned to them. */
    update(dt, eyes, talking, onKey) {
      clock = (clock + dt * (talking && ROUTINE.find(([t]) => t > clock)?.[1] === 'keys' ? 0.25 : 1)) % LENGTH;
      const next = ROUTINE.findIndex(([t]) => t > clock);
      const [t0, from, held] = ROUTINE[next - 1];
      const [t1, to] = ROUTINE[next];
      const k = smooth((clock - t0) / (t1 - t0));
      const typing = from === 'keys' && to === 'keys' && !talking;
      const wantLook = eyes ? 1 : 0;
      look += (wantLook - look) * (1 - Math.exp(-dt * 3.5));

      // Head and shoulders come round; the chair stays put.
      if (eyes) {
        root.worldToLocal(visitor.copy(eyes));
        const want = Math.max(-1.35, Math.min(1.35, Math.atan2(-visitor.x, -visitor.z)));
        turn += (want - turn) * (1 - Math.exp(-dt * 5));
      }
      nod += dt * (talking ? 1 : 0);
      const sway = Math.sin(time.value * 1.3) * 0.008;
      j.spine.rotation.set(-0.2 + 0.09 * look + sway, turn * 0.28 * look, 0);
      const idle = -0.34 + Math.sin(time.value * 0.37) * 0.03;
      j.head.rotation.set((1 - look) * -0.1 + look * (0.12 + Math.sin(nod * 5.1) * 0.035 * Math.sin(nod * 1.3)), (1 - look) * -idle + look * turn * 0.72, Math.sin(nod * 2.2) * 0.02 * look);
      j.spine.updateMatrixWorld(true);
      j.head.localToWorld(mouth.set(0, 0.07, -0.108));
      root.worldToLocal(mouth);
      j.head.localToWorld(headAt.set(0, 0.13, -0.05));

      hand.copy(where(from)).lerp(v[6].copy(where(to)), k);
      if (from !== to) hand.y += Math.sin(Math.PI * k) * 0.035;
      left.copy(leftKeys);
      if (typing) {
        const tap = (o) => Math.max(0, Math.sin(clock * 13 + o) * Math.sin(clock * 2.9 + o * 2)) * 0.016;
        hand.y += tap(0);
        left.y += tap(2.1);
        hand.x += Math.sin(clock * 3.1) * 0.02;
        left.x += Math.sin(clock * 2.3 + 1) * 0.02;
        if (Math.random() < dt * 5.5 * Math.max(0, Math.sin(clock * 2.9) + 0.4)) onKey();
      }
      // Palm down over the keys, turning up as the hand rises to his face.
      const up = smooth((hand.y - spots.keys.y) / (mouth.y - spots.keys.y));
      reach(j.armR, j.foreR, hand, 1, 1.35 - up * 1.0);
      reach(j.armL, j.foreL, left, -1, -1.35);

      const sip = from === 'sip' || to === 'sip' ? (from === 'sip' && to === 'sip' ? 1 : to === 'sip' ? k : 1 - k) : 0;
      if (held === 'mug') {
        mug.position.copy(hand).add(v[7].set(-0.075, -0.05 + sip * 0.012, -0.03 + sip * 0.005));
        mug.rotation.set(sip * 0.62, 0, 0);
      } else {
        mug.position.copy(mugHome);
        mug.rotation.set(0, -0.5, 0);
      }
      const drag = from === 'mouth' || to === 'mouth' ? (from === 'mouth' && to === 'mouth' ? 1 : to === 'mouth' ? k : 1 - k) : 0;
      if (held === 'cig') {
        cig.quaternion.setFromEuler(new THREE.Euler(-0.1, 0.55 - drag * 0.35, 0));
        cig.position.copy(hand).add(v[7].set(-0.03, 0.045, -0.055)).lerp(mouth, smooth(drag * 1.4 - 0.4));
      } else {
        cig.position.copy(cigHome);
        cig.quaternion.copy(cigLie);
      }

      cig.updateMatrixWorld();
      cig.localToWorld(thread.position.set(0, 0, -0.078));
      thread.material.uniforms.power.value = held === 'cig' ? 0.55 : 1;
      mug.updateMatrixWorld();
      mug.localToWorld(steam.position.set(0, 0.09, 0));
      steam.material.uniforms.power.value = held === 'mug' ? 0.3 : 1;
      root.localToWorld(breath.position.copy(mouth));
      const out = clock - 14.5;
      breath.material.uniforms.power.value = out > 0 && out < 3.4 ? smooth(out / 0.5) * (1 - smooth((out - 1.6) / 1.8)) : 0;
      j.head.getWorldDirection(v[5]).multiplyScalar(-1.1);
      breath.material.uniforms.drift.value.copy(v[5]);
    },
  };
}

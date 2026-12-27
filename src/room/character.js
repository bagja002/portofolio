import * as THREE from 'three';

const JOINTS = ['hips', 'spine', 'head', 'armL', 'foreL', 'armR', 'foreR', 'legL', 'shinL', 'footL', 'legR', 'shinR', 'footR'];
const TAU = Math.PI * 2;
const mix = (a, b, t) => a + (b - a) * t;

/** Gait driven by distance covered, so feet keep pace with the floor. */
export function createCharacter(scene) {
  const root = new THREE.Group();
  root.add(scene);
  const j = Object.fromEntries(JOINTS.map((n) => [n, scene.getObjectByName(n)]));
  const hipY = j.hips.position.y;
  const mats = new Set();
  root.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = true;
    o.receiveShadow = true;
    o.frustumCulled = false;
    mats.add(o.material);
  });
  let blend = 0;     // standing → moving
  let gait = 0;      // walk → run
  let air = 0;
  let t = 0;

  return {
    root,
    /** In first person only the shadow remains. */
    ghost(on) {
      mats.forEach((m) => {
        m.colorWrite = !on;
        m.depthWrite = !on;
      });
    },
    update(dt, p) {
      t += dt;
      const ease = (v, to, k) => v + (to - v) * (1 - Math.exp(-dt * k));
      blend = ease(blend, Math.min(1, p.speed / 1.4), 10);
      gait = ease(gait, Math.min(1, Math.max(0, (p.speed - 2.7) / 2.3)), 8);
      air = ease(air, p.grounded ? 0 : 1, 14);
      const ph = p.phase * TAU;
      const breath = Math.sin(t * 1.7);

      const leg = (hip, knee, foot, a) => {
        const s = Math.sin(a);
        // The knee folds while the leg swings through, much more so at a run.
        const fold = Math.max(0, Math.sin(a + mix(1.15, 0.9, gait)));
        hip.rotation.x = blend * (s * mix(0.46, 0.86, gait) + mix(0.04, 0.2, gait)) + p.crouch * 1.05 + air * 0.5;
        knee.rotation.x = -(blend * (fold * mix(0.85, 1.75, gait) + mix(0.06, 0.22, gait)) + p.crouch * 1.75 + air * 0.9);
        foot.rotation.x = blend * (s * 0.24 - fold * 0.18) + p.crouch * 0.7 - air * 0.4;
      };
      leg(j.legL, j.shinL, j.footL, ph);
      leg(j.legR, j.shinR, j.footR, ph + Math.PI);

      const arm = (up, fore, a, side) => {
        const s = Math.sin(a);
        up.rotation.x = blend * s * mix(0.42, 0.95, gait) + air * 0.4 + p.crouch * 0.35;
        up.rotation.z = side * (0.09 + 0.012 * breath + air * 0.5 + gait * 0.06);
        fore.rotation.x = 0.16 + blend * mix(0.16 + Math.max(0, s) * 0.3, 1.45, gait) + p.crouch * 0.5;
      };
      arm(j.armL, j.foreL, ph + Math.PI, -1);
      // The left arm pins the folder to his side, so it hardly swings.
      j.armL.rotation.x *= 0.28;
      j.armL.rotation.z = -0.05;
      j.foreL.rotation.x = 0.1 + gait * 0.25 + p.crouch * 0.3;
      arm(j.armR, j.foreR, ph, 1);

      const bounce = Math.cos(ph * 2) * blend * mix(0.016, 0.045, gait);
      j.hips.position.y = hipY + bounce - blend * mix(0.012, 0.05, gait) - p.crouch * 0.36;
      j.hips.rotation.y = Math.sin(ph) * blend * -0.1;
      j.hips.rotation.z = Math.cos(ph) * blend * 0.03;
      j.spine.rotation.y = Math.sin(ph) * blend * 0.2;
      j.spine.rotation.x = -(blend * mix(0.04, 0.22, gait) + p.crouch * 0.6) + breath * 0.006;
      j.head.rotation.x = blend * mix(0.02, 0.14, gait) + p.crouch * 0.45 + p.pitch * 0.35;
      j.head.rotation.y = -Math.sin(ph) * blend * 0.1;

      root.position.set(p.x, p.y, p.z);
      root.rotation.y = p.heading;
    },
  };
}

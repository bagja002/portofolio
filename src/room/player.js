/** Movement and collision. No three.js here, so it can be tested on its own. */
export const RADIUS = 0.28;
export const STEP = 0.36;
export const SPEED = { crouch: 1.3, walk: 2.5, run: 5.6 };
const HEIGHT = 1.75;
const GRAVITY = 13;
const JUMP = 4.6;
const MAX_STEP = 1 / 90;

/** Point in the collider's own axes. */
function toLocal(c, x, z) {
  const dx = x - c.x;
  const dz = z - c.z;
  const cos = Math.cos(c.yaw);
  const sin = Math.sin(c.yaw);
  return [dx * cos - dz * sin, dx * sin + dz * cos];
}

/** Height of the walkable surface. A collider with `rise` is a ramp climbing along its local x. */
export function groundAt(colliders, x, z, feet) {
  let ground = 0;
  for (const c of colliders) {
    if (c.air) continue;
    const [lx, lz] = toLocal(c, x, z);
    if (Math.abs(lx) >= c.hx + 0.08 || Math.abs(lz) >= c.hz + 0.08) continue;
    const top = c.rise ? c.bottom + c.rise * Math.min(1, Math.max(0, lx / c.hx / 2 + 0.5)) : c.top;
    if (top > ground && top <= feet + STEP) ground = top;
  }
  return ground;
}

/** Push a circle out of every box it is not standing on. `air` boxes are never stood on. */
export function resolve(colliders, p) {
  for (let pass = 0; pass < 3; pass += 1) {
    let moved = false;
    for (const c of colliders) {
      if (c.rise || (!c.air && c.top <= p.y + STEP) || c.bottom >= p.y + HEIGHT) continue;
      const [lx, lz] = toLocal(c, p.x, p.z);
      const qx = Math.max(-c.hx, Math.min(c.hx, lx));
      const qz = Math.max(-c.hz, Math.min(c.hz, lz));
      let nx = lx - qx;
      let nz = lz - qz;
      const d = Math.hypot(nx, nz);
      if (d >= RADIUS) continue;
      let push;
      if (d > 1e-6) {
        nx /= d;
        nz /= d;
        push = RADIUS - d;
      } else {
        // Centre is inside: leave through the nearest face.
        const ox = c.hx - Math.abs(lx);
        const oz = c.hz - Math.abs(lz);
        nx = ox < oz ? Math.sign(lx) || 1 : 0;
        nz = ox < oz ? 0 : Math.sign(lz) || 1;
        push = Math.min(ox, oz) + RADIUS;
      }
      const cos = Math.cos(c.yaw);
      const sin = Math.sin(c.yaw);
      p.x += (nx * cos + nz * sin) * push;
      p.z += (-nx * sin + nz * cos) * push;
      moved = true;
    }
    if (!moved) return;
  }
}

export function createPlayer(colliders, spawn) {
  const p = {
    y: 0, ...spawn, vx: 0, vy: 0, vz: 0,
    pitch: 0, grounded: true, crouch: 0, speed: 0, phase: 0, heading: spawn.yaw,
  };

  /** input: { x: strafe, z: forward, run, crouch, jump }, axes in -1..1 */
  p.update = (dt, input) => {
    const len = Math.max(1, Math.hypot(input.x, input.z));
    const top = input.crouch ? SPEED.crouch : input.run ? SPEED.run : SPEED.walk;
    const fx = -Math.sin(p.yaw);
    const fz = -Math.cos(p.yaw);
    const wantX = ((fx * input.z - fz * input.x) / len) * top;
    const wantZ = ((fz * input.z + fx * input.x) / len) * top;
    const k = 1 - Math.exp(-dt * (p.grounded ? 11 : 3));
    p.vx += (wantX - p.vx) * k;
    p.vz += (wantZ - p.vz) * k;
    p.crouch += ((input.crouch ? 1 : 0) - p.crouch) * (1 - Math.exp(-dt * 12));
    if (input.jump && p.grounded) {
      p.vy = JUMP;
      p.grounded = false;
    }

    const x0 = p.x;
    const z0 = p.z;
    const n = Math.max(1, Math.ceil(dt / MAX_STEP));
    const h = dt / n;
    for (let i = 0; i < n; i += 1) {
      p.x += p.vx * h;
      p.z += p.vz * h;
      resolve(colliders, p);
      const ground = groundAt(colliders, p.x, p.z, p.y);
      p.vy -= GRAVITY * h;
      p.y += p.vy * h;
      if (p.y <= ground || (p.grounded && p.y - ground < STEP && p.vy <= 0)) {
        p.y = ground;
        p.vy = 0;
        p.grounded = true;
      } else {
        p.grounded = false;
      }
    }
    // Real distance covered, so legs stop when a wall does the stopping.
    p.speed = dt > 0 ? Math.hypot(p.x - x0, p.z - z0) / dt : 0;
    if (p.grounded) p.phase += (p.speed * dt) / (p.speed > 3.4 ? 2.5 : 1.55);
    if (p.speed > 0.3) {
      const target = Math.atan2(-(p.x - x0), -(p.z - z0));
      const diff = Math.atan2(Math.sin(target - p.heading), Math.cos(target - p.heading));
      p.heading += diff * (1 - Math.exp(-dt * 10));
    }
  };
  return p;
}

/** Fraction of the segment a→b that is clear of boxes (camera boom). */
export function clearance(colliders, a, b, steps = 24) {
  for (let i = 1; i <= steps; i += 1) {
    const t = i / steps;
    const x = a.x + (b.x - a.x) * t;
    const y = a.y + (b.y - a.y) * t;
    const z = a.z + (b.z - a.z) * t;
    for (const c of colliders) {
      if (c.air || c.rise) continue;
      if (y < c.bottom - 0.1 || y > c.top + 0.12) continue;
      const [lx, lz] = toLocal(c, x, z);
      if (Math.abs(lx) < c.hx + 0.16 && Math.abs(lz) < c.hz + 0.16) return (i - 1) / steps;
    }
  }
  return 1;
}

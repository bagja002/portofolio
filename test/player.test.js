import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { RADIUS, SPEED, clearance, createPlayer } from '../src/room/player.js';

const room = JSON.parse(readFileSync(new URL('../public/room/room.json', import.meta.url)));
const harbour = JSON.parse(readFileSync(new URL('../public/room/harbour.json', import.meta.url)));
const world = [...room.colliders, ...harbour.colliders];
const idle = { x: 0, z: 0, run: false, crouch: false, jump: false };
const go = (p, input, seconds, dt = 1 / 60) => {
  for (let t = 0; t < seconds; t += dt) p.update(dt, { ...idle, ...input });
};
const spawn = { x: 0, z: 0, yaw: 0 };
const box = (o) => ({ x: 0, z: 0, hx: 1, hz: 0.5, yaw: 0, bottom: 0, top: 1, ...o });

test('forward follows the yaw, and running is faster than walking', () => {
  const walk = createPlayer([], spawn);
  go(walk, { z: 1 }, 2);
  assert.ok(walk.z < -4 && Math.abs(walk.x) < 1e-6);
  assert.ok(Math.abs(walk.speed - SPEED.walk) < 0.05);
  const run = createPlayer([], { ...spawn, yaw: -Math.PI / 2 });
  go(run, { z: 1, run: true }, 2);
  assert.ok(run.x > 9 && Math.abs(run.z) < 1e-6);
  assert.ok(Math.abs(run.speed - SPEED.run) < 0.05);
});

test('strafing right moves to the right of the view', () => {
  const p = createPlayer([], spawn);
  go(p, { x: 1 }, 1);
  assert.ok(p.x > 1.5);
});

test('a running player stops at a rotated box, even at 20 fps', () => {
  const wall = box({ z: -4, hx: 3, hz: 0.1, yaw: 0.4 });
  const p = createPlayer([wall], spawn);
  go(p, { z: 1, run: true }, 0.9, 1 / 20);
  const side = p.x * Math.sin(0.4) + (p.z + 4) * Math.cos(0.4);
  assert.ok(side > 0.1 + RADIUS - 0.03, `went through: ${side}`);
});

test('low things are stepped onto, tall things are jumped onto', () => {
  const kerb = createPlayer([box({ z: -2, top: 0.2 })], spawn);
  go(kerb, { z: 1 }, 0.9);
  assert.equal(kerb.y, 0.2);
  const crate = createPlayer([box({ z: -2, hz: 1, top: 0.8 })], spawn);
  go(crate, { z: 1 }, 1);
  assert.equal(crate.y, 0);
  go(crate, { z: 1, jump: true }, 0.75);
  assert.ok(crate.y >= 0.8);
});

test('a ramp lifts you gently, and invisible fences stop you even in mid-air', () => {
  const ramp = [box({ z: 0, x: 2, hx: 1, hz: 1, bottom: 0, top: 0.2, rise: 0.4 }), box({ x: 4, hx: 1, hz: 1, top: 0.4 })];
  const p = createPlayer(ramp, { ...spawn, yaw: -Math.PI / 2 });
  let last = 0;
  for (let i = 0; i < 100; i += 1) {
    p.update(1 / 60, { ...idle, z: 1 });
    assert.ok(p.y - last < 0.06, `jumped ${p.y - last}`);
    last = p.y;
  }
  assert.ok(Math.abs(p.y - 0.4) < 1e-6 && p.x > 3);
  const fence = createPlayer([box({ z: -2, hx: 5, hz: 0.1, top: 4, air: true })], spawn);
  go(fence, { z: 1, run: true, jump: true }, 3);
  assert.ok(fence.z > -1.7);
});

/** The boat, the quay and the hall: everywhere feet belong. */
const dry = (p) => (p.x > -12 && p.x < 12.4 && Math.abs(p.z) < 9)
  || (p.x > 11.5 && p.x < 32 && p.z > -14.6 && p.z < 15.4)
  || (p.x >= 31.5 && p.x < 32.9 && Math.abs(p.z) < 0.9)
  || (p.x > 32.4 && p.x < 37.8 && p.z > -2.7 && p.z < 5 && p.y > 0.2);

test('nobody ends up in the water or outside the walls, whichever way they run', () => {
  for (const start of [{ x: 35.4, z: 0.15, y: 0.35 }, { x: 24, z: 0, y: 0 }, { x: -10.2, z: 1.05, y: 0 }]) {
    for (let i = 0; i < 20; i += 1) {
      const p = createPlayer(world, { ...start, yaw: (i / 20) * Math.PI * 2 });
      for (let k = 0; k < 14; k += 1) {
        go(p, { z: 1, run: true, jump: k % 3 === 0 }, 1, 1 / 30);
        p.yaw += 1.1;
        assert.ok(dry(p) && p.y < 4, `escaped at ${p.x}, ${p.y}, ${p.z}`);
      }
    }
  }
});

test('from the deck you can walk to the garage, to Bagja and to every book', () => {
  // Flood the ground with the real collision rules, 25 cm at a time.
  const step = 0.25;
  const key = (x, z) => `${Math.round(x / step)},${Math.round(z / step)}`;
  const seen = new Set([key(35.5, 0.25)]);
  const queue = [[35.5, 0.25, 0.35]];
  const goals = { ...room.books, bagja: room.marks.seat };
  const reached = new Set();
  while (queue.length) {
    const [x, z, y] = queue.pop();
    for (const [name, b] of Object.entries(goals)) if (Math.hypot(b.x - x, b.z - z) < (name === 'bagja' ? 3 : 1.7)) reached.add(name);
    for (const yaw of [0, 1, 2, 3].map((q) => (q * Math.PI) / 2)) {
      const nx = x - Math.sin(yaw) * step;
      const nz = z - Math.cos(yaw) * step;
      if (seen.has(key(nx, nz))) continue;
      const p = createPlayer(world, { x: nx, z: nz, y, yaw });
      p.update(1 / 60, idle);
      if (Math.hypot(p.x - nx, p.z - nz) > 0.05 || p.y > 0.42 || !p.grounded) continue;
      seen.add(key(nx, nz));
      queue.push([nx, nz, p.y]);
    }
  }
  assert.deepEqual([...reached].sort(), Object.keys(goals).sort());
});

test('the camera boom shortens in front of a wall', () => {
  const wall = [box({ z: 2, hx: 5, hz: 0.1, top: 3 })];
  const free = clearance(wall, { x: 0, y: 1.5, z: 0 }, { x: 0, y: 1.5, z: 3 });
  assert.ok(free > 0.4 && free < 0.62);
  assert.equal(clearance([], { x: 0, y: 1, z: 0 }, { x: 0, y: 1, z: 3 }), 1);
});

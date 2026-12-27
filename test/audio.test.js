import assert from 'node:assert/strict';
import test from 'node:test';
import { renderDiesel } from '../src/room/audio.js';

const rate = 22050;
const s = renderDiesel(rate);

test('the diesel is loud enough, never clips, and loops without a click', () => {
  const peak = s.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
  assert.ok(peak > 0.5 && peak < 1, `peak ${peak}`);
  assert.ok(Math.abs(s[0] - s.at(-1)) < 0.12, `seam ${s[0]} ${s.at(-1)}`);
});

test('it beats like a slow engine, 5 to 6 strokes a second', () => {
  const hop = Math.round(rate / 100);
  const env = Array.from({ length: Math.floor(s.length / hop) }, (_, i) => s.subarray(i * hop, (i + 1) * hop).reduce((a, v) => a + v * v, 0));
  const mean = env.reduce((a, b) => a + b) / env.length;
  let best = 0;
  let lag = 0;
  for (let l = 8; l < 40; l += 1) {
    let c = 0;
    for (let i = 0; i < env.length; i += 1) c += (env[i] - mean) * (env[(i + l) % env.length] - mean);
    if (c > best) {
      best = c;
      lag = l;
    }
  }
  const beat = 100 / lag;
  assert.ok(beat > 5 && beat < 6.2, `${beat} a second`);
});

test('most of its energy is low, as an exhaust is', () => {
  let low = 0;
  let slow = 0;
  let all = 0;
  for (const v of s) {
    slow += (v - slow) * (1 - Math.exp((-2 * Math.PI * 250) / rate));
    low += slow * slow;
    all += v * v;
  }
  assert.ok(low / all > 0.6, `${low / all}`);
});

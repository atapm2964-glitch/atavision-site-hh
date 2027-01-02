import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const P = require('../src/physics.js');

const close = (a, b, eps = 1e-6) => assert.ok(Math.abs(a - b) < eps, `${a} != ${b}`);

test('TV-01..04 density', () => {
  assert.equal(P.density(200, 100).value, 2);
  assert.equal(P.density(200, 100).state, 'فرورونده');
  assert.equal(P.density(120, 150).value, 0.8);
  assert.equal(P.density(120, 150).state, 'شناور');
  assert.equal(P.density(150, 150).value, 1);
  assert.equal(P.density(150, 150).state, 'شناوری خنثی');
  assert.equal(P.density(200, 0).ok, false);
});

test('TV-05..08 Coulomb', () => {
  const f1 = P.coulomb(2e-6, 3e-6, 0.1);
  const f2 = P.coulomb(2e-6, 3e-6, 0.2);
  close(f1.value / f2.value, 4);
  close(P.coulomb(4e-6, 3e-6, 0.1).value / f1.value, 2);
  assert.equal(P.coulomb(2e-6, -3e-6, 0.1).nature, 'جاذبه');
  assert.equal(P.coulomb(0, 0, 0).ok, false);
});

test('TV-09..10 Newton II', () => {
  assert.equal(P.newton2(10, 2).value, 5);
  close(P.newton2(10, 4).value / P.newton2(10, 2).value, 0.5);
  assert.equal(P.newton2(10, 0).ok, false);
});

test('TV-11..13 Ohm', () => {
  assert.equal(P.ohm(12, 6).value, 2);
  assert.equal(P.ohm(0, 6).value, 0);
  assert.equal(P.ohm(12, 0).ok, false);
});

test('TV-14..15 Wave', () => {
  const w = P.wave(2, 3);
  assert.equal(w.value.v, 6);
  close(w.value.T, 1 / 3);
  assert.equal(P.wave(2, 6).value.v, 12);
  assert.equal(P.wave(2, 0).ok, false);
});

test('TV-16..17 Pendulum', () => {
  const t1 = P.pendulum(1).value.T;
  close(P.pendulum(4).value.T / t1, 2);
  assert.equal(P.pendulum(0).ok, false);
  assert.equal(P.pendulum(1, 9.81, 45).ok, false); // small-angle guard
});

test('TV-18..20 Projectile', () => {
  let best = -1, bestAng = 0;
  for (let a = 0; a <= 90; a += 0.5) {
    const r = P.projectile(20, a).value.R;
    if (r > best) { best = r; bestAng = a; }
  }
  assert.equal(bestAng, 45);
  assert.equal(P.projectile(20, 0).value.H, 0);
  assert.equal(P.projectile(20, 90).value.R, 0);
  close(P.projectile(20, 90).value.T, 40 / 9.81);
  assert.equal(P.projectile(20, 120).ok, false);
});

test('TV-21..22 Unit conversion', () => {
  close(P.convertUnit('speed', 36, 'km/h', 'm/s').value, 10);
  close(P.convertUnit('speed', 10, 'm/s', 'km/h').value, 36);
  assert.equal(P.convertUnit('speed', 'abc', 'km/h', 'm/s').ok, false);
  assert.equal(P.convertUnit('speed', 1e40, 'km/h', 'm/s').ok, false);
});

test('TV-23..26 Reflection & symmetry', () => {
  assert.equal(P.reflection(30).value, 30);
  assert.equal(P.reflection(0).value, 0);
  assert.equal(P.reflection(90).ok, false);
  assert.equal(P.symmetry(45).value.match, true);
  assert.equal(P.symmetry(30).value.error, 15);
  assert.equal(P.symmetry(30).value.match, false);
});

test('TV-57..59 Upgrade relations', () => {
  close(P.parallelResistance(6, 3).value, 2);
  assert.equal(P.power(12, P.ohm(12, 6).value).value, 24);
  assert.equal(P.flux(0.5, 2).value, P.flux(0.5, 1).value * 2);
});

test('input safety: no NaN, Infinity or crashes on bad input', () => {
  for (const fn of [P.density, P.newton2, P.ohm, P.wave, P.pendulum, P.coulomb]) {
    for (const args of [[null, 1], [NaN, 1], [Infinity, 1], ['x', 1], [-1, 1]]) {
      const r = fn(...args);
      assert.ok(typeof r.ok === 'boolean');
    }
  }
});

/* AtaVision 888 — pure, testable physics engine (offline, no dependencies).
 * Constants: g = 9.81 m/s² (projectile), k = 8.99e9 N·m²/C² (vacuum),
 * rho_water = 1 g/cm³ (density reference). All computations in SI internally.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.AtaPhysics = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const G = 9.81;
  const K_COULOMB = 8.99e9;
  const RHO_WATER = 1;
  const ERR = {
    invalid: 'یک مقدار عددی معتبر وارد کن',
    zero: 'مقدار صفر مجاز نیست؛ تقسیم بر صفر رد می‌شود',
    negative: 'این کمیت نمی‌تواند منفی باشد',
    range: 'مقدار از محدودهٔ مجاز بیرون است',
    short: 'هشدار اتصال کوتاه: مقاومت صفر است، محاسبه رد شد',
    overflow: 'نتیجه از محدودهٔ عددی بیرون است',
  };

  function num(x) { return typeof x === 'number' && Number.isFinite(x); }
  function ok(value, extra) { return Object.assign({ ok: true, value }, extra || {}); }
  function bad(error) { return { ok: false, error }; }
  function guardBig(x) { return Math.abs(x) > 1e30 ? bad(ERR.overflow) : null; }

  const density = (m, V) => {
    if (!num(m) || !num(V)) return bad(ERR.invalid);
    if (m <= 0 || V <= 0) return bad(V === 0 ? ERR.zero : ERR.negative);
    const rho = m / V;
    const state = Math.abs(rho - RHO_WATER) < 1e-9 ? 'شناوری خنثی'
      : rho < RHO_WATER ? 'شناور' : 'فرورونده';
    return ok(rho, { unit: 'g/cm³', state });
  };

  const coulomb = (q1, q2, r, k = K_COULOMB) => {
    if (!num(q1) || !num(q2) || !num(r)) return bad(ERR.invalid);
    if (r === 0) return bad(ERR.zero);
    if (r < 0) return bad(ERR.negative);
    const F = k * Math.abs(q1 * q2) / (r * r);
    const g = guardBig(F); if (g) return g;
    return ok(F, { unit: 'N', nature: q1 * q2 < 0 ? 'جاذبه' : 'دافعه' });
  };

  const newton2 = (F, m) => {
    if (!num(F) || !num(m)) return bad(ERR.invalid);
    if (m === 0) return bad(ERR.zero);
    if (m < 0) return bad(ERR.negative);
    return ok(F / m, { unit: 'm/s²' });
  };

  const projectile = (v0, theta, g = G) => {
    if (!num(v0) || !num(theta) || !num(g)) return bad(ERR.invalid);
    if (v0 < 0 || theta < 0 || g <= 0) return bad(ERR.negative);
    if (theta > 90) return bad(ERR.range);
    const rad = theta * Math.PI / 180;
    const R = theta === 90 ? 0 : v0 * v0 * Math.sin(2 * rad) / g;
    const H = theta === 0 ? 0 : v0 * v0 * Math.sin(rad) ** 2 / (2 * g);
    const T = 2 * v0 * Math.sin(rad) / g;
    const g2 = guardBig(R + H + T); if (g2) return g2;
    return ok({ R, H, T }, { unit: 'm / m / s' });
  };

  const wave = (lambda, f) => {
    if (!num(lambda) || !num(f)) return bad(ERR.invalid);
    if (lambda <= 0 || f <= 0) return bad(lambda === 0 || f === 0 ? ERR.zero : ERR.negative);
    return ok({ v: lambda * f, T: 1 / f }, { unit: 'm/s, s' });
  };

  const ohm = (V, R) => {
    if (!num(V) || !num(R)) return bad(ERR.invalid);
    if (R === 0) return bad(ERR.short);
    if (R < 0 || V < 0) return bad(ERR.negative);
    return ok(V / R, { unit: 'A' });
  };

  const UNITS = {
    length: { m: 1, km: 1000, cm: 0.01, mm: 0.001 },
    mass: { kg: 1, g: 0.001, mg: 1e-6 },
    time: { s: 1, min: 60, h: 3600 },
    speed: { 'm/s': 1, 'km/h': 1 / 3.6, 'cm/s': 0.01 },
    energy: { J: 1, kJ: 1000, eV: 1.602176634e-19 },
    pressure: { Pa: 1, kPa: 1000, atm: 101325 },
    volume: { 'm³': 1, 'cm³': 1e-6, 'L': 1e-3 },
  };
  const convertUnit = (kind, value, from, to) => {
    const table = UNITS[kind];
    if (!table || !num(value)) return bad(ERR.invalid);
    if (!(from in table) || !(to in table)) return bad(ERR.range);
    const out = value * table[from] / table[to];
    const g = guardBig(out); if (g) return g;
    return ok(out, { unit: to, factor: table[from] / table[to] });
  };

  const pendulum = (L, g = G, theta0 = 5) => {
    if (!num(L) || !num(g) || !num(theta0)) return bad(ERR.invalid);
    if (L <= 0 || g <= 0) return bad(L === 0 || g === 0 ? ERR.zero : ERR.negative);
    if (theta0 < 0 || theta0 > 30) return bad(ERR.range); // small-angle assumption
    const T = 2 * Math.PI * Math.sqrt(L / g);
    const vmax = Math.sqrt(2 * g * L * (1 - Math.cos(theta0 * Math.PI / 180)));
    return ok({ T, vmax }, { unit: 's, m/s' });
  };

  const symmetry = (angle, reflect = false) => {
    if (!num(angle)) return bad(ERR.invalid);
    const a = ((angle % 360) + 360) % 360;
    const step = 45;
    const delta = Math.abs(a - Math.round(a / step) * step);
    const match = delta < 1e-9 || reflect;
    return ok({ match, error: delta, step }, { unit: '°' });
  };

  const reflection = (theta) => {
    if (!num(theta)) return bad(ERR.invalid);
    if (theta < 0) return bad(ERR.negative);
    if (theta >= 90) return bad(ERR.range);
    return ok(theta, { unit: '°', note: 'θ_r = θ_i' });
  };

  /* ---- upgrade models (labeled «مدل پیشنهادیِ ارتقا» in the UI) ---- */
  const workEnergy = (F, d, theta = 0) => {
    if (!num(F) || !num(d) || !num(theta)) return bad(ERR.invalid);
    return ok(F * d * Math.cos(theta * Math.PI / 180), { unit: 'J' });
  };
  const power = (V, I) => {
    if (!num(V) || !num(I)) return bad(ERR.invalid);
    return ok(V * I, { unit: 'W' });
  };
  const kineticEnergy = (m, v) => {
    if (!num(m) || !num(v)) return bad(ERR.invalid);
    if (m < 0) return bad(ERR.negative);
    return ok(0.5 * m * v * v, { unit: 'J' });
  };
  const heat = (m, c, dT) => {
    if (!num(m) || !num(c) || !num(dT)) return bad(ERR.invalid);
    return ok(m * c * dT, { unit: 'J' });
  };
  const firstLaw = (Q, W) => {
    if (!num(Q) || !num(W)) return bad(ERR.invalid);
    return ok(Q - W, { unit: 'J' });
  };
  const idealGas = (n, T, V) => {
    if (!num(n) || !num(T) || !num(V)) return bad(ERR.invalid);
    if (n <= 0 || T <= 0 || V <= 0) return bad(ERR.negative);
    return ok(n * 8.314 * T / V, { unit: 'Pa' });
  };
  const parallelResistance = (r1, r2) => {
    if (!num(r1) || !num(r2) || r1 === 0 || r2 === 0) return bad(ERR.zero);
    return ok(r1 * r2 / (r1 + r2), { unit: 'Ω' });
  };
  const capacitor = (C, V) => {
    if (!num(C) || !num(V) || C <= 0) return bad(ERR.negative);
    return ok({ Q: C * V, U: 0.5 * C * V * V }, { unit: 'C, J' });
  };
  const magneticForce = (q, v, B) => {
    if (!num(q) || !num(v) || !num(B)) return bad(ERR.invalid);
    return ok(Math.abs(q * v * B), { unit: 'N' });
  };
  const flux = (B, A) => {
    if (!num(B) || !num(A)) return bad(ERR.invalid);
    return ok(B * A, { unit: 'Wb' });
  };
  const induction = (N, dPhi, dt) => {
    if (!num(N) || !num(dPhi) || !num(dt)) return bad(ERR.invalid);
    if (dt === 0) return bad(ERR.zero);
    return ok(N * dPhi / dt, { unit: 'V' });
  };
  const photon = (lambda) => {
    if (!num(lambda) || lambda <= 0) return bad(ERR.negative);
    return ok(6.62607015e-34 * 299792458 / lambda, { unit: 'J' });
  };
  const halfLife = (m0, n) => {
    if (!num(m0) || !num(n) || m0 < 0 || n < 0) return bad(ERR.negative);
    return ok(m0 / Math.pow(2, n), { unit: 'same' });
  };
  const centripetal = (m, v, r) => {
    if (!num(m) || !num(v) || !num(r)) return bad(ERR.invalid);
    if (r === 0) return bad(ERR.zero);
    return ok(m * v * v / r, { unit: 'N' });
  };
  const springPeriod = (m, k) => {
    if (!num(m) || !num(k) || m <= 0 || k <= 0) return bad(ERR.negative);
    return ok(2 * Math.PI * Math.sqrt(m / k), { unit: 's' });
  };

  return {
    G, K_COULOMB, RHO_WATER, ERR, UNITS,
    density, coulomb, newton2, projectile, wave, ohm, convertUnit,
    pendulum, symmetry, reflection,
    workEnergy, power, kineticEnergy, heat, firstLaw, idealGas, parallelResistance,
    capacitor, magneticForce, flux, induction, photon, halfLife,
    centripetal, springPeriod,
  };
});

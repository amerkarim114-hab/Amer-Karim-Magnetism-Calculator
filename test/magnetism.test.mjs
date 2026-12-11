import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const M = require("../lib.js");
const close = (got, want, tol, label) =>
  assert.ok(Math.abs(got - want) <= tol, `${label}: got ${got}, expected ${want}`);
const rel = (got, want, tol, label) =>
  assert.ok(Math.abs(got - want) <= tol * Math.abs(want), `${label}: got ${got}, expected ${want}`);

test("mu nought", () => {
  rel(M.MU0, 4 * Math.PI * 1e-7, 1e-12, "4 pi e-7");
});

test("force on a current carrying wire", () => {
  const f = M.wireForce(0.5, 4, 2);
  close(f.F, 4, 1e-12, "perpendicular by default");
  close(f.max, 4, 1e-12, "the maximum");
  close(f.theta, 90, 1e-12, "default angle");
  close(M.wireForce(0.5, 4, 2, 30).F, 2, 1e-12, "thirty degrees halves it");
  close(M.wireForce(0.5, 4, 2, 0).F, 0, 1e-12, "along the field, no force");
  assert.throws(() => M.wireForce(0.5, 4, 2, 200), /بين 0 و 180/);
  assert.throws(() => M.wireForce(0.5, 4, 0), /أكبر من صفر/);
});

test("force on a moving charge", () => {
  close(M.chargeForce(1e-6, 100, 0.5), 5e-5, 1e-15, "perpendicular");
  close(M.chargeForce(1e-6, 100, 0.5, 90), 5e-5, 1e-15, "the same at 90");
  close(M.chargeForce(1e-6, 100, 0.5, 30), 2.5e-5, 1e-15, "half at 30 degrees");
  close(M.chargeForce(-1e-6, 100, 0.5), -5e-5, 1e-15, "the sign follows the charge");
});

test("field of a long straight wire", () => {
  rel(M.wireField(10, 0.05), (4 * Math.PI * 1e-7 * 10) / (2 * Math.PI * 0.05), 1e-12, "B = mu0 I / 2 pi r");
  rel(M.wireField(10, 0.1), M.wireField(10, 0.05) / 2, 1e-12, "twice the distance, half the field");
  rel(M.wireField(-10, 0.05), M.wireField(10, 0.05), 1e-12, "direction does not change the size");
});

test("field inside a solenoid", () => {
  rel(M.solenoidField(1000, 0.5, 2), (4 * Math.PI * 1e-7 * 2000 * 2) / 1, 1e-12, "B = mu0 n I");
  rel(M.solenoidField(2000, 0.5, 2), 2 * M.solenoidField(1000, 0.5, 2), 1e-12, "twice the turns, twice the field");
  assert.throws(() => M.solenoidField(0, 0.5, 2), /أكبر من صفر/);
});

test("induced emf and motional emf", () => {
  rel(M.inducedEmf(200, 0.01, 0.5), -4, 1e-12, "Faraday with the minus sign");
  rel(M.inducedEmf(100, -0.02, 0.1), 20, 1e-12, "a falling flux reverses the sign");
  rel(M.motionalEmf(0.5, 1, 3), 1.5, 1e-12, "B L v");
  assert.throws(() => M.inducedEmf(0, 0.01, 0.5), /أكبر من صفر/);
  assert.throws(() => M.inducedEmf(100, 0.01, 0), /أكبر من صفر/);
});

test("a transformer conserves power when it is ideal", () => {
  const t = M.transformer(100, 500, 12, 4);
  rel(t.ratio, 5, 1e-12, "turns ratio");
  rel(t.vs, 60, 1e-12, "secondary voltage");
  rel(t.is, 0.8, 1e-12, "secondary current");
  rel(t.powerIn, 48, 1e-12, "power in");
  rel(t.powerOut, 48, 1e-12, "power out equals power in");
  assert.equal(t.stepUp, true, "more secondary turns is step up");
  assert.equal(M.transformer(500, 100, 240).stepUp, false, "fewer secondary turns is step down");
  assert.equal(M.transformer(100, 100, 12).stepUp, false, "equal turns is not step up");
});

test("refusals", () => {
  assert.throws(() => M.wireField(10, 0), /أكبر من صفر/);
  assert.throws(() => M.wireField(NaN, 1), /مش رقم/);
  assert.throws(() => M.motionalEmf(0.5, 0, 3), /أكبر من صفر/);
  assert.throws(() => M.transformer(0, 100, 12), /أكبر من صفر/);
  assert.throws(() => M.transformer(100, 0, 12), /أكبر من صفر/);
  assert.throws(() => M.chargeForce(NaN, 1, 1), /مش رقم/);
});

test("the wire force is largest at 90 degrees over 200 seeded values", () => {
  let seed = 8128;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  for (let i = 0; i < 200; i += 1) {
    const B = rnd() * 2, I = rnd() * 20, L = 0.1 + rnd() * 5;
    const perp = M.wireForce(B, I, L).F;
    for (const th of [0, 15, 30, 45, 60, 90, 120, 150, 180]) {
      const f = M.wireForce(B, I, L, th).F;
      assert.ok(Math.abs(f) <= Math.abs(perp) + 1e-12, `no angle beats 90 degrees (${th})`);
      rel(f, perp * Math.sin(th * Math.PI / 180), 1e-9, `force at ${th} degrees`);
    }
  }
});

test("an ideal transformer conserves power over 200 seeded pairs", () => {
  let seed = 6324;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  for (let i = 0; i < 200; i += 1) {
    const np = 50 + Math.floor(rnd() * 1000);
    const ns = 50 + Math.floor(rnd() * 1000);
    const vp = 5 + rnd() * 240;
    const ip = 0.1 + rnd() * 10;
    const t = M.transformer(np, ns, vp, ip);
    rel(t.powerOut, t.powerIn, 1e-9, "power in equals power out");
    rel(t.vs / t.vp, ns / np, 1e-9, "voltage ratio follows the turns");
    rel(t.ip / t.is, ns / np, 1e-9, "current ratio is the inverse");
  }
});

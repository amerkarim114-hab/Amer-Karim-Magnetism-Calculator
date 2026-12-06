const M = require('./lib.js');
const a = require('assert');
const close = (x, y, e) => a.ok(Math.abs(x - y) < (e || 1e-9), x + ' != ' + y);

// force on a wire at right angles and parallel
close(M.wireForce(0.5, 2, 1).F, 1);
close(M.wireForce(0.5, 2, 1, 90).F, 1);
close(M.wireForce(0.5, 2, 1, 30).F, 0.5);
close(M.wireForce(0.5, 2, 1, 0).F, 0, 1e-15);

// force on a charge
close(M.chargeForce(1e-6, 1e5, 0.2), 1e-6 * 1e5 * 0.2);

// field of a long straight wire at 1 cm carrying 10 A
close(M.wireField(10, 0.01), 4e-7 * Math.PI * 10 / (2 * Math.PI * 0.01));
// field halves when the distance doubles
close(M.wireField(10, 0.02) * 2, M.wireField(10, 0.01));

// solenoid: n = N/L turns per metre
close(M.solenoidField(500, 0.5, 2), 4 * Math.PI * 1e-7 * 1000 * 2);

// Faraday and motional emf
close(M.inducedEmf(100, 0.02, 0.5), -4);
close(M.inducedEmf(1, -0.02, 0.5), 0.04);
close(M.motionalEmf(0.5, 0.4, 3), 0.6);

// transformer: step down 10:1 keeps the power
let t = M.transformer(1000, 100, 240, 0.5);
close(t.ratio, 0.1); close(t.vs, 24); close(t.is, 5);
close(t.powerIn, t.powerOut, 1e-9);
a.strictEqual(t.stepUp, false);
a.strictEqual(M.transformer(100, 1000, 12).stepUp, true);

// validation
a.throws(() => M.wireForce(1, 1, 0));
a.throws(() => M.wireField(1, 0));
a.throws(() => M.inducedEmf(1, 1, 0));
a.throws(() => M.transformer(0, 10, 5));
a.throws(() => M.solenoidField(100, 0, 1));

// random: linearity, inverse laws, transformer power balance
let seed = 1234;
const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
for (let i = 0; i < 500; i++) {
  const B = 0.01 + rnd() * 2, I = 0.1 + rnd() * 20, L = 0.05 + rnd() * 5;
  close(M.wireForce(2 * B, I, L).F, 2 * M.wireForce(B, I, L).F, 1e-12);
  close(M.wireForce(B, I, L, 90).F, B * I * L, 1e-12);
  const r = 0.001 + rnd() * 2;
  close(M.wireField(I, 3 * r) * 3, M.wireField(I, r), 1e-15);
  const N = 100 + Math.floor(rnd() * 5000), len = 0.1 + rnd() * 2;
  close(M.solenoidField(N, len, 2 * I), 2 * M.solenoidField(N, len, I), 1e-12);
  const np = 10 + Math.floor(rnd() * 1000), ns = 10 + Math.floor(rnd() * 1000);
  const V = 5 + rnd() * 400, Ip = 0.01 + rnd() * 10;
  const tr = M.transformer(np, ns, V, Ip);
  close(tr.powerIn, tr.powerOut, 1e-9);
  close(tr.vs / tr.vp, ns / np, 1e-12);
  // motional emf doubles with speed
  const v = 0.1 + rnd() * 10;
  close(M.motionalEmf(B, L, 2 * v), 2 * M.motionalEmf(B, L, v), 1e-12);
}
console.log('magnetism tests passed (500 random cases)');

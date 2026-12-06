// Amer Karim Magnetism and Induction Calculator (no DOM, SI units)
(function (root) {
  'use strict';
  var MU0 = 4 * Math.PI * 1e-7;

  function real(v, name) {
    var n = Number(v);
    if (!isFinite(n)) throw new Error('القيمة ' + name + ' مش رقم');
    return n;
  }
  function pos(v, name) {
    var n = real(v, name);
    if (n <= 0) throw new Error('القيمة ' + name + ' لازم تكون أكبر من صفر');
    return n;
  }

  // Force on a current carrying wire: F = B I L sin(theta)
  function wireForce(B, I, L, thetaDeg) {
    B = real(B, 'B'); I = real(I, 'I'); L = pos(L, 'L');
    var th = thetaDeg === undefined || thetaDeg === '' ? 90 : real(thetaDeg, 'theta');
    if (th < 0 || th > 180) throw new Error('الزاوية لازم تكون بين 0 و 180');
    return { F: B * I * L * Math.sin(th * Math.PI / 180), max: Math.abs(B * I * L), theta: th };
  }

  // Force on a moving charge: F = q v B sin(theta)
  function chargeForce(q, v, B, thetaDeg) {
    q = real(q, 'q'); v = real(v, 'v'); B = real(B, 'B');
    var th = thetaDeg === undefined || thetaDeg === '' ? 90 : real(thetaDeg, 'theta');
    return q * v * B * Math.sin(th * Math.PI / 180);
  }

  function wireField(I, r) { I = real(I, 'I'); r = pos(r, 'r'); return MU0 * Math.abs(I) / (2 * Math.PI * r); }
  function solenoidField(turns, length, I) {
    turns = pos(turns, 'N'); length = pos(length, 'L'); I = real(I, 'I');
    return MU0 * (turns / length) * I;
  }

  // Faraday: emf = -N dPhi/dt ; motional emf = B L v
  function inducedEmf(turns, fluxChange, dt) {
    turns = pos(turns, 'N'); fluxChange = real(fluxChange, 'dPhi'); dt = pos(dt, 'dt');
    return -turns * fluxChange / dt;
  }
  function motionalEmf(B, L, v) { return real(B, 'B') * pos(L, 'L') * real(v, 'v'); }

  function transformer(np, ns, vp, ip) {
    np = pos(np, 'Np'); ns = pos(ns, 'Ns');
    var ratio = ns / np;
    var out = { ratio: ratio };
    if (vp !== undefined && vp !== '') { out.vp = real(vp, 'Vp'); out.vs = out.vp * ratio; }
    if (ip !== undefined && ip !== '') { out.ip = real(ip, 'Ip'); out.is = out.ip / ratio; }
    if (out.vp !== undefined && out.ip !== undefined) { out.powerIn = out.vp * out.ip; out.powerOut = out.vs * out.is; }
    out.stepUp = ratio > 1;
    return out;
  }

  var api = {
    MU0: MU0, wireForce: wireForce, chargeForce: chargeForce, wireField: wireField,
    solenoidField: solenoidField, inducedEmf: inducedEmf, motionalEmf: motionalEmf, transformer: transformer
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.MagCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);

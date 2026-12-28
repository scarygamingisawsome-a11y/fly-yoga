/* Plesačica: izmišljen 3D lik bez lica, i svila koja je nosi. Ovdje se računa kostur I put svile oko njega:
   svila ide ispod bokova, uz tijelo, kroz šaku pa u strop, zato se nikad ne sijeku. Tijelo i tkaninu crta svila.js. */
'use strict';
(() => {
const dod = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], raz = (a, b) => dod(a, b, -1), sk = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const duz = a => Math.hypot(a[0], a[1], a[2]), nor = a => { const l = duz(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, vek = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), meko = x => { x = Math.min(1, Math.max(0, x)); return x * x * x * (x * (x * 6 - 15) + 10); }, ste = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

/* Tijelo gleda u +z, svila se diže lijevo i desno (±x), pa se ruke, noge i trup slobodno kreću između traka.
   p karlica, u gore, f naprijed, c prsa gore, cf prsa naprijed, h glava gore, hf lice;
   la lb lijeva ruka, ra rb desna; lt ls lijeva noga, rt rs desna; g hvat [lijevo, desno, visina lijevo, visina desno]
   z svila: [okret cijelog prizora, ugao na kojem svila drži tijelo (0 ispod, 1.57 iza leđa), širina sjedišta, dubina luka]
   v: [koliko traka stoji iza nogu, pomak sjedišta duž tijela, oslonac] */
const OSN = { p: [0, 0, 0], u: [0, 1, 0], f: [0, 0, 1], c: [0, 1, 0], cf: [0, 0, 1], h: [0, 1, 0], hf: [0, 0, 1], la: [.35, .8, .25], lb: [.2, .9, .1], ra: [-.35, .8, .25], rb: [-.2, .9, .1], lt: [.2, -.2, .9], ls: [.1, -.9, .1], rt: [-.2, -.2, .9], rs: [-.1, -.9, .1], g: [1, 1, .3, .3], z: [.4, .2, .27, .17], v: [0, 0, 0] };
const POZE = {
  // sjedeće i na leđima
  sjedi: { u: [0, .97, -.24], f: [0, .24, .97], c: [.02, 1, -.14], cf: [.06, .14, 1], h: [.05, 1, -.02], hf: [.22, .04, 1], lt: [.06, .12, 1], ls: [.02, -.14, 1], rt: [-.07, .02, 1], rs: [.05, -.52, .86], g: [1, 1, .84, .80], z: [.78, .24, .23, .17] },
  nasloni: { u: [0, .66, -.75], f: [0, .75, .66], c: [.02, .76, -.65], cf: [.04, .65, .76], h: [.04, .90, -.42], hf: [.14, .42, .90], lt: [.06, .52, .85], ls: [.03, .46, .89], rt: [-.08, .30, .95], rs: [.03, -.04, 1], ra: [-.25, .45, .85], rb: [-.10, .75, .65], g: [1, 1, .74, .70], z: [.86, .34, .22, .17] },
  luk: { u: [0, .44, -.90], f: [0, .90, .44], c: [0, -.10, -1], cf: [0, 1, -.10], h: [.02, -.62, -.78], hf: [.04, .78, -.62], lt: [.07, .10, 1], ls: [.03, -.10, 1], rt: [-.10, .36, .93], rs: [.02, -.70, .71], ra: [-.24, .02, -.97], rb: [-.10, -.26, -.96], g: [1, 0, .34, .30], z: [.98, .12, .20, .17] },
  noga: { u: [0, .86, -.50], f: [0, .50, .86], c: [.02, .92, -.38], cf: [.04, .38, .92], h: [.04, .98, -.18], hf: [.14, .22, 1], lt: [.08, .80, .60], ls: [.03, .86, .50], rt: [-.08, -.26, .96], rs: [-.02, -.60, .80], ra: [-.25, .45, .85], rb: [-.10, .75, .65], g: [1, 1, .80, .76], z: [.80, .32, .22, .17] },
  spagat: { u: [0, 1, .02], f: [0, -.02, 1], c: [0, .98, -.18], cf: [0, .18, .98], h: [.02, .98, -.16], hf: [.10, .18, .98], lt: [.09, .05, 1], ls: [.03, .10, 1], rt: [-.09, -.10, -1], rs: [-.03, .12, -1], g: [1, 1, .84, .82], z: [.92, .02, .20, .17] },
  jelen: { u: [0, 1, .06], f: [0, -.06, 1], c: [0, .94, -.32], cf: [0, .32, .94], h: [.02, .90, -.42], hf: [.10, .42, .90], lt: [.09, .07, 1], ls: [.03, .10, 1], rt: [-.09, -.12, -1], rs: [.02, .86, -.50], g: [1, 1, .84, .80], z: [.92, .02, .20, .17] },
  pruza: { u: [0, 1, .06], f: [0, -.06, 1], c: [.02, .99, -.12], cf: [0, .12, .99], h: [.03, .97, -.22], hf: [.14, .26, .95], lt: [.09, .08, 1], ls: [.03, .12, 1], rt: [-.09, -.08, -1], rs: [-.03, .22, -.97], la: [.20, .44, .87], lb: [.08, .54, .84], g: [0, 1, .84, .80], z: [.92, .02, .20, .17] },
  // na stomaku
  labud: { u: [0, .34, .94], f: [0, -.94, .34], c: [0, .66, .75], cf: [0, -.75, .66], h: [0, .94, .34], hf: [.06, -.30, .95], lt: [.06, -.06, -1], ls: [.03, .06, -1], rt: [-.06, .10, -1], rs: [-.03, .26, -.96], g: [1, 1, .68, .64], z: [.95, -.05, .20, .16] },
  strijela: { u: [0, .22, .98], f: [0, -.98, .22], c: [0, .48, .88], cf: [0, -.88, .48], h: [0, .86, .50], hf: [.04, -.44, .90], lt: [.06, .02, -1], ls: [.03, .12, -1], rt: [-.06, .24, -.97], rs: [-.03, .42, -.90], la: [.18, .42, .89], lb: [.03, .52, .85], g: [0, 1, .60, .60], z: [1.0, -.05, .20, .16] },
  plesac: { u: [0, .48, .88], f: [0, -.88, .48], c: [0, .92, .40], cf: [0, -.40, .92], h: [0, 1, -.06], hf: [.06, .08, 1], lt: [.06, -.12, -1], ls: [.03, 0, -1], rt: [-.08, .06, -1], rs: [.03, .96, -.26], g: [1, 1, .82, .78], z: [.92, -.05, .20, .16] },
  // mirno sjedenje, noge zajedno
  mir: { u: [0, .99, -.10], f: [0, .10, .99], c: [.01, 1, -.05], cf: [.03, .05, 1], h: [.02, 1, .02], hf: [.10, .02, 1], lt: [.05, .02, 1], ls: [0, -.93, .36], rt: [-.05, .06, 1], rs: [.02, -.97, .22], g: [1, 1, .86, .82], z: [.74, .10, .23, .17] },
  dah: { u: [0, .98, -.18], f: [0, .18, .98], c: [.03, .97, -.22], cf: [.04, .22, .97], h: [.06, .97, -.22], hf: [.16, .24, .96], lt: [.05, .08, 1], ls: [0, -.42, .91], rt: [-.05, .12, .99], rs: [.02, -.52, .85], g: [1, 1, .84, .80], z: [.68, .14, .23, .17] },
  dohvat: { u: [0, .98, -.18], f: [0, .18, .98], c: [.02, .99, -.10], cf: [.03, .10, .99], h: [.03, .97, -.22], hf: [.10, .24, .97], lt: [.05, .10, .99], ls: [.01, .02, 1], rt: [-.05, .12, .99], rs: [.02, -.10, .99], la: [.16, .66, .74], lb: [.05, .78, .62], g: [0, 1, .84, .80], z: [.68, .14, .23, .17] },
  koljeno: { u: [0, .97, -.24], f: [0, .24, .97], c: [.01, .98, -.18], cf: [.03, .18, .98], h: [.02, 1, -.06], hf: [.10, .08, 1], lt: [.05, .10, .99], ls: [.01, .02, 1], rt: [-.05, .52, .85], rs: [.03, -.80, .60], g: [1, 1, .84, .80], z: [.72, .14, .23, .17] },
  // naglavce
  leptir: { p: [0, .06, 0], u: [0, -1, .10], f: [0, .10, 1], c: [.02, -1, -.08], cf: [0, -.08, 1], h: [.02, -1, -.12], hf: [.12, -.12, 1], lt: [-.76, .56, .34], ls: [.66, .75, .02], rt: [.76, .56, .34], rs: [-.66, .75, .02], la: [-.52, -.84, .10], lb: [.66, -.74, .12], ra: [.52, -.84, .10], rb: [-.66, -.74, .12], g: [0, 0, .2, .2], z: [.46, 1.34, .15, .06], v: [1, 0, 0] },
  drvo: { p: [0, .06, 0], u: [0, -1, .10], f: [0, .10, 1], c: [-.05, -1, -.08], cf: [0, -.08, 1], h: [-.04, -1, -.12], hf: [.10, -.12, 1], lt: [-.52, .82, .24], ls: [-.48, .87, .10], rt: [.76, .56, .34], rs: [-.92, .36, -.04], la: [-.86, -.50, .12], lb: [-.86, -.50, .12], ra: [.72, -.68, .12], rb: [.36, -.92, .12], g: [0, 0, .2, .2], z: [.42, 1.34, .15, .06], v: [1, 0, 0] },
  drvo2: { p: [0, .06, 0], u: [0, -1, .10], f: [0, .10, 1], c: [.05, -1, -.08], cf: [0, -.08, 1], h: [.04, -1, -.12], hf: [.10, -.12, 1], lt: [-.76, .56, .34], ls: [.92, .36, -.04], rt: [.52, .82, .24], rs: [.48, .87, .10], la: [-.72, -.68, .12], lb: [-.36, -.92, .12], ra: [.86, -.50, .12], rb: [.86, -.50, .12], g: [0, 0, .2, .2], z: [.38, 1.34, .15, .06], v: [1, 0, 0] },
  zvijezda: { p: [0, .06, 0], u: [0, -1, .10], f: [0, .10, 1], c: [0, -1, -.10], cf: [0, -.10, 1], h: [0, -1, -.16], hf: [.10, -.16, 1], lt: [-.76, .62, .22], ls: [-.74, .67, .08], rt: [.76, .62, .22], rs: [.74, .67, .08], la: [-.92, -.36, .14], lb: [-.96, -.22, .12], ra: [.92, -.36, .14], rb: [.96, -.22, .12], g: [0, 0, .2, .2], z: [.38, 1.34, .15, .06], v: [1, 0, 0] },
  // uz jednu svilu
  penje: { p: [0, .95, -.20], u: [0, .97, -.24], f: [0, .24, .97], c: [0, 1, -.02], cf: [0, .02, 1], h: [.02, 1, -.12], hf: [.10, .36, .93], lt: [.34, .34, .88], ls: [-.26, -.92, -.30], rt: [-.36, .02, .93], rs: [.26, -.92, -.30], ra: [-.60, -.35, .50], rb: [-.50, -.15, .80], g: [1, 1, .84, .54], z: [1.05, 0, 0, 0] },
  stoji: { p: [0, 1.10, -.17], u: [0, 1, -.04], f: [0, .04, 1], c: [0, 1, -.12], cf: [0, .12, 1], h: [.02, 1, -.12], hf: [.10, .20, .97], lt: [.20, -.62, .76], ls: [-.12, -.97, -.18], rt: [-.12, -.88, .44], rs: [.04, -.96, -.28], ra: [-.60, -.35, .50], rb: [-.50, -.15, .80], g: [1, 1, .84, .54], z: [1.08, 0, 0, 0] },
  zastava: { p: [0, 1.06, -.20], u: [0, .97, .24], f: [0, -.24, .97], c: [0, .97, -.22], cf: [0, .22, .97], h: [0, .94, -.34], hf: [.04, .34, .94], lt: [.22, -.20, .95], ls: [-.16, -.95, -.26], rt: [-.08, -.34, -.94], rs: [-.02, -.02, -1], ra: [-.30, .16, -.94], rb: [-.14, .26, -.95], g: [1, 0, .82, .4], z: [1.10, 0, 0, 0] },
};
for (const n in POZE) { const o = POZE[n]; if (!o.cf && o.f) o.cf = o.f; POZE[n] = { ...OSN, ...o }; }
const KASNI = { p: 0, u: 0, f: 0, c: .14, cf: .14, h: .46, hf: .50, la: .30, lb: .54, ra: .30, rb: .54, lt: .10, ls: .34, rt: .26, rs: .50, g: .16, z: 0, v: 0 };
const IME = Object.keys(OSN), BROJ = { p: 1, g: 1, z: 1, v: 1 }, TRAJE = 8.8, STOJI = 3.85; // vrijeme ide .66 u sekundi: poza miruje 5 s, prelaz traje oko 7,5 s

/* smjerovi idu po kugli, jednakom brzinom: dužina se ne mijenja i ništa ne "propada" kroz sredinu */
const preko = (n, a, b, k) => { if (BROJ[n]) return mix(a, b, k); a = nor(a); b = nor(b); const d = Math.max(-1, Math.min(1, sk(a, b))); if (d > .9995) return nor(mix(a, b, k)); const o = Math.acos(d), s = Math.sin(o); return s < .02 ? nor(mix(a, b, k)) : nor(dod(a.map(v => v * Math.sin((1 - k) * o) / s), b, Math.sin(k * o) / s)); };
/* ruka od slobodnog položaja do svile: luk preko strane v, nikad naglo kad su smjerovi suprotni */
const lukom = (a, b, v, k) => { if (k <= 0) return a; if (k >= 1) return b; const m = nor(dod(dod(a, b), v, 1.5 * ste(.2, -.8, sk(a, b)))); return preko('la', preko('la', a, m, k), preko('la', m, b, k), k); };
/* mirno kreće, dugo se smiruje */
const lagano = x => meko(1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 1.2));
/* poza niza u trenutku t */
function kanal(niz, n, t) {
  const q = (t - KASNI[n]) / TRAJE + 100 * niz.length, i = Math.floor(q), k = lagano(((q - i) * TRAJE - STOJI) / (TRAJE - STOJI));
  return preko(n, POZE[niz[i % niz.length]][n], POZE[niz[(i + 1) % niz.length]][n], k);
}
const NJISE = { c: .024, h: .04, la: .03, lb: .05, ra: .03, rb: .05, lt: .012, ls: .024, rt: .012, rs: .024 };
const N = 37, NR = 281, PIV = 4.3, SJ = .22; // kosti, redovi tkanine, visina stropa, dio reda koji pripada sjedištu
const C = new Float32Array(NR * 3), R = new Float32Array(NR), D = new Float32Array(NR * 3);

/* okreti kao kvaternioni [x, y, z, w] i kosti tijela u mirovanju (tijelo.js) */
const NB = 42, Q = [], O = []; let Mz, MR, MN;
const kv = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] + a[1] * b[3] + a[2] * b[0] - a[0] * b[2], a[3] * b[2] + a[2] * b[3] + a[0] * b[1] - a[1] * b[0], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]], kon = q => [-q[0], -q[1], -q[2], q[3]];
const nq = q => { const l = Math.hypot(q[0], q[1], q[2], q[3]) || 1; return [q[0] / l, q[1] / l, q[2] / l, q[3] / l]; }, nl = (a, b, k) => { const s = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -k : k; return nq(a.map((v, i) => v * (1 - k) + b[i] * s)); };
const rot = (q, v) => { const t = vek(q, v), a = [2 * t[0], 2 * t[1], 2 * t[2]], b = vek(q, a); return [v[0] + q[3] * a[0] + b[0], v[1] + q[3] * a[1] + b[1], v[2] + q[3] * a[2] + b[2]]; }, oko = (o, a) => { const s = Math.sin(a / 2); return [o[0] * s, o[1] * s, o[2] * s, Math.cos(a / 2)]; };
const luk = (a, b) => { const c = vek(a, b), w = 1 + sk(a, b); return w < 1e-4 ? [1, 0, 0, 0] : nq([c[0], c[1], c[2], w]); }, uvoj = (q, o, k) => { const s = sk(q, o); let a = 2 * Math.atan2(s, q[3]); if (a > Math.PI) a -= 6.28318; if (a < -Math.PI) a += 6.28318; return oko(o, a * k); };
/* okvir: y duž kosti, x bočna osa */
const okv = (y, xh) => { const x = nor(dod(xh, y, -sk(xh, y))), z = vek(x, y), t = x[0] + y[1] + z[2]; if (t > 0) { const s = Math.sqrt(t + 1) * 2; return nq([(y[2] - z[1]) / s, (z[0] - x[2]) / s, (x[1] - y[0]) / s, s / 4]); } if (x[0] > y[1] && x[0] > z[2]) { const s = Math.sqrt(1 + x[0] - y[1] - z[2]) * 2; return nq([s / 4, (y[0] + x[1]) / s, (z[0] + x[2]) / s, (y[2] - z[1]) / s]); } if (y[1] > z[2]) { const s = Math.sqrt(1 + y[1] - x[0] - z[2]) * 2; return nq([(y[0] + x[1]) / s, s / 4, (z[1] + y[2]) / s, (z[0] - x[2]) / s]); } const s = Math.sqrt(1 + z[2] - x[0] - y[1]) * 2; return nq([(z[0] + x[2]) / s, (z[1] + y[2]) / s, s / 4, (x[1] - y[0]) / s]); };
function mirno() {
  Mz = Array.from({ length: TIJELO.Z.length / 3 }, (_, i) => TIJELO.Z.slice(i * 3, i * 3 + 3)); const d = (a, b) => nor(raz(Mz[b], Mz[a]));
  MR = [6, 18].map((i, k) => { const e = 42 + k * 6, d1 = d(i + 2, i + 4), d2 = d(i + 4, i + 6), n = nor(vek(d1, d2)), sa = d(i + 6, i + 7), kr = d(e + 1, e + 2), g = k ? -1 : 1; return { kl: d(i, i + 2), d1, d2, n, sa, kr, le: vek(sa, kr).map(v => v * g), f1: kon(okv(d1, n)), f2: kon(okv(d2, n)), fs: kon(okv(sa, kr)) }; });
  MN = [30, 36].map(i => { const d1 = d(i, i + 2), d2 = d(i + 2, i + 4), n = [1, 0, 0]; return { d1, n, f1: kon(okv(d1, n)), f2: kon(okv(d2, n)), f3: kon(okv(d(i + 4, i + 5), n)) }; });
}
/* s: {niz, niz2, k, t, p(svila), uze, B, zr (-1 okreće sliku u ogledalu), dy (pomak po užetu), ul:[pomak, visina]} -> out: kosti [a, r1, b, r2]; tx: redovi svile */
function kostur(s, out, tx) {
  const t = s.t, B = s.B || .84, q = {}, uze = s.uze, sp = s.p; let sj = 0;
  for (const n of IME) { let v = kanal(s.niz, n, t); if (s.k > .001 && s.niz2 && s.niz2 !== s.niz) v = preko(n, v, kanal(s.niz2, n, t), s.k); sj += 1.7; const a = NJISE[n]; if (a) v = [v[0] + a * .6 * Math.sin(t * .83 + sj), v[1] + a * .8 * Math.sin(t * .61 + sj * 2), v[2] + a * Math.sin(t * .47 + sj * 3)]; q[n] = BROJ[n] ? v : nor(v); }
  const ravan = (u, f) => nor(dod(f, u, -sk(f, u)));
  const u = q.u, f = ravan(u, q.f), x = vek(u, f), P = [q.p[0], -1 + .125 * B + q.p[1] * B + (s.dy || 0), q.p[2] * B];
  const struk = dod(P, nor(mix(u, q.c, .3)), .135 * B), c = q.c, cf = ravan(c, q.cf), cx = vek(c, cf), dis = 1 + .02 * Math.sin(t * 1.5);
  const vrat = dod(struk, c, .315 * B), grudi = dod(struk, c, .16 * B), h = q.h, hf = ravan(h, q.hf); let j = 0;
  const kost = (a, r1, b, r2) => { out.set(a, j); out[j + 3] = r1 * B; out.set(b, j + 4); out[j + 7] = r2 * B; j += 8; }, T = (o, ...p) => { for (let i = 0; i < p.length; i += 2) o = dod(o, p[i], p[i + 1] * B); return o; };
  for (const g of [1, -1]) {
    kost(T(P, x, .052 * g, u, -.012), .083, T(struk, x, .030 * g), .060);
    kost(T(struk, cx, .030 * g), .061, T(grudi, cx, .052 * g, c, .055), .070 * dis);
    kost(T(vrat, c, -.050), .050, T(vrat, cx, .150 * g, c, -.052), .043);
    kost(T(grudi, cx, .055 * g, c, .035, cf, .040), .047, T(grudi, cx, .060 * g, c, .080, cf, .022), .040);
    kost(T(P, x, .058 * g, u, -.030, f, -.036), .072, T(P, x, .060 * g, u, .02, f, -.02), .066);
  }
  const lice = T(vrat, h, .134, hf, .010), tj = T(vrat, h, .168, hf, -.044);
  kost(T(vrat, c, -.03), .046, T(vrat, h, .080), .037);
  kost(T(vrat, h, .154, hf, .010), .067, T(vrat, h, .092, hf, .040), .036);
  kost(T(lice, hf, .054, h, .022), .012, T(lice, hf, .066, h, -.012), .012);
  kost(T(vrat, h, .184, hf, -.022), .070, T(vrat, h, .136, hf, -.040), .066);
  // rep prati glavu sa zakašnjenjem i pada nadole
  const g1 = nor([-hf[0] * .7 + h[0] * .25 + .12 * Math.sin(t * .9), -hf[1] * .7 + h[1] * .25 - .55, -hf[2] * .7 + h[2] * .25]), hz = kanal(s.niz, 'c', t - .7), g2 = nor([.12 * Math.sin(t * .8 - .8) + g1[0] * .35, -1, (c[2] - hz[2]) * -1.6 + g1[2] * .35 + .15 * Math.sin(t * .6)]), g3 = nor([g2[0] * .6 + .20 * Math.sin(t * .8 - 1.7), -1, g2[2] * .5 + .12 * Math.sin(t * .7)]);
  const k0 = T(tj, h, .055, hf, -.030), k1 = T(k0, g1, .075), k2 = T(k1, g2, .15), k3 = T(k2, g3, .17);
  kost(k0, .026, k1, .034); kost(k1, .036, k2, .031); kost(k2, .031, k3, .006);

  // sjedište: luk svile ispod ili iza bokova
  const th = q.z[1], Ds = [0, -Math.cos(th), -Math.sin(th)], sir = q.z[2] * (sp[3] || 1), dub = q.z[3], iza = q.v[0], ax = .150 * B + .020, Cs = dod(dod(P, Ds, .060 * B), u, q.v[1] * B);
  const S0 = g => [g * ax, Cs[1] - Ds[1] * dub, Cs[2] - Ds[2] * dub], slob = (g, y) => { const o = S0(g), k = Math.max(0, (y - o[1]) / (PIV - o[1])), e = k * k / (k + .22) * 1.22; return [o[0] + g * (sp[1] - ax) * e + g * .10 * ste(0, .5, k * 4), y, o[2] * (1 - ste(0, .30, k))]; };
  if (!Mz) mirno(); const dq = out.dq || (out.dq = new Float32Array(NB * 8)); out.B = B; out.zr = s.zr || 1;
  const qk = okv(u, x), qg = okv(c, cx), qh = okv(h, vek(h, hf)); trup();
  const hvat = [];
  for (const g of [1, -1]) {
    const L = g > 0, dz = ste(-.2, .9, mix([sk(L ? q.la : q.ra, c)], [Math.max(0, c[1])], meko(L ? q.g[0] : q.g[1]))[0]), S = T(vrat, cx, (.155 - .012 * dz) * g, c, -.060 + .034 * dz), a = .250 * B, b = .232 * B; let d1 = L ? q.la : q.ra, d2 = L ? q.lb : q.rb; const w = Math.min(1, Math.max(0, L ? q.g[0] : q.g[1]));
    let ax1, E = dod(S, d1, a), Z = dod(E, d2, b), G = null, tr = [0, 1, 0], iz = null, nap = null, od = [0, 0, 0];
    if (w > .001) { // dvije kosti do hvata na svili
      const y = P[1] + (L ? q.g[2] : q.g[3]) * B; G = uze ? [0, y, 0] : slob(g, y); if (!uze) tr = nor(raz(slob(g, y + .1), slob(g, y - .1)));
      let m = raz(S, G); m = nor(dod(m, tr, -sk(m, tr))); if (!uze) m = nor(dod(m, [-g, 0, 0], .5)); iz = m; nap = vek(tr, iz); if (nap[2] < 0) nap = nap.map(v => -v);
      ax1 = nor(dod(tr, vek(tr, iz), -g * .95)); const cz = T(G, iz, .031, ax1, -.047), v = raz(cz, S), l = Math.min(duz(v), (a + b) * .992), vn = nor(v), ca = (a * a + l * l - b * b) / (2 * a * l), o = uze ? [g * .35, -.9, .15] : [cf[0] * .55 + g * .12, cf[1] * .55 - 1, cf[2] * .55], n0 = nor(dod(o, vn, -sk(o, vn)));
      const Zh = dod(S, vn, l), Eh = dod(dod(S, vn, a * ca), n0, a * Math.sqrt(Math.max(0, 1 - ca * ca))); G = dod(G, raz(Zh, cz));
      const via = uze ? [g, 0, 0] : [g * .5, .85, 0]; d1 = lukom(d1, nor(raz(Eh, S)), via, w); E = dod(S, d1, a); Z = dod(E, lukom(d2, nor(raz(Zh, E)), via, w), b); if (w > .999) Z = Zh; od = raz(Z, Zh); }
    const sak = nor(raz(Z, E)), kr = nor(vek(sak, Math.abs(sak[1]) < .8 ? [0, 1, 0] : [0, 0, 1])), dl = nor(vek(kr, sak));
    const sl = [T(Z, sak, .055), T(Z, sak, .075, kr, .010), T(Z, sak, .140, kr, .014, dl, -.012), T(Z, sak, .072, kr, -.010), T(Z, sak, .128, kr, -.016, dl, -.016), T(Z, sak, .030, kr, .020), T(Z, sak, .078, kr, .034, dl, -.010)];
    const st = G && [T(G, iz, .036, tr, .012), T(G, iz, .024, nap, .025, tr, .018), T(G, iz, -.022, nap, .021, tr, .014), T(G, iz, .024, nap, .025, tr, -.010), T(G, iz, -.020, nap, .021, tr, -.014), T(G, iz, .026, nap, -.018, tr, .006), T(G, iz, -.016, nap, -.023, tr, .022)];
    const wz = w * w * w, A = i => st ? mix(sl[i], dod(st[i], od), wz) : sl[i]; // šaka uvijek ostaje na zglobu, prsti se sklapaju tek uz svilu
    kost(S, .041, E, .031); kost(E, .032, Z, .021); kost(Z, .020, A(0), .022); kost(A(1), .013, A(2), .009); kost(A(3), .013, A(4), .009); kost(A(5), .012, A(6), .008);
    hvat.push({ G, w, tr }); ruka(g, S, E, Z, w, iz, ax1);
  }
  const nogeK = [];
  for (const g of [1, -1]) {
    const L = g > 0, K0 = T(P, x, .089 * g, u, -.035), d1 = L ? q.lt : q.rt, fk = dod(f, raz(d1, u), -sk(d1, f) / Math.max(.15, 1 - sk(u, d1))), d20 = L ? q.ls : q.rs, d2 = nor(dod(d20, fk, -Math.max(0, sk(d20, fk) - .07))), K = dod(K0, d1, .405 * B), F = dod(K, d2, .41 * B);
    const izk = nor(dod(raz(d2, d1), fk, -.30));
    const st = nor(dod(d2, izk, -.30));
    kost(K0, .080, K, .046); kost(K, .045, F, .026); kost(dod(dod(K, d2, .07 * B), izk, .016 * B), .038, dod(dod(K, d2, .17 * B), izk, .014 * B), .036); kost(dod(F, st, .01), .027, dod(F, st, .150 * B), .012);
    nogeK.push({ K0, K, F, d1, d2, st }); noga(g, K0, K, F, d1, d2, st);
  }
  if (tx) (uze ? putUzeta : putMreze)();

  // zajednički okret, ogledalo i zamah oko tačke na stropu: tijelo i svila uvijek zajedno
  const fi = q.z[0] * (s.fi || 1), cy = Math.cos(fi), sy = Math.sin(fi), zr = s.zr || 1, X = s.ul ? s.ul[0] : 0, dY = s.ul ? s.ul[1] : 0, al = Math.asin(Math.max(-.6, Math.min(.6, .5 * X / 5.3))), ca = Math.cos(al), sa = Math.sin(al);
  const okr = (o, i, tac) => { let a = o[i], b = o[i + 1], d = o[i + 2], e = a * cy + d * sy; d = -a * sy + d * cy; a = e * zr; if (tac) b -= PIV; e = a * ca - b * sa; b = a * sa + b * ca; if (tac) { e += .5 * X; b += PIV + dY; } o[i] = e; o[i + 1] = b; o[i + 2] = d; };
  for (let i = 0; i < N * 8; i += 4) okr(out, i, true);
  sveKosti();
  if (tx) { for (let r = 0; r < NR; r++) { okr(tx, r * 4, true); okr(tx, (NR + 3 + r) * 4, false); okr(tx, ((NR + 3) * 2 + r) * 4, false); } tx.set(out, (NR + 3) * 3 * 4); }
  return out;

  /* prave kosti tijela: trup se savija kroz tri pršljena, ramena i kukovi dijele okret s udovima */
  function trup() {
    const o = [P]; Q[0] = qk; Q[1] = nl(qk, qg, .34); Q[2] = nl(qk, qg, .72); Q[3] = qg; Q[5] = qh; Q[4] = nl(qg, qh, .46);
    for (let i = 1; i < 4; i++) o[i] = dod(o[i - 1], rot(Q[i - 1], raz(Mz[i], Mz[i - 1])), B);
    const os = raz(vrat, dod(o[3], rot(qg, raz([0, .45, 0], Mz[3])), B)); O[0] = P; for (let i = 1; i < 4; i++) O[i] = dod(o[i], os, [0, .25, .6, 1][i]);
    O[4] = dod(O[3], rot(qg, raz(Mz[4], Mz[3])), B); O[5] = dod(O[4], rot(Q[4], raz(Mz[5], Mz[4])), B);
  }
  function ruka(g, S, E, Z, w, iz, ax1) {
    const i = g > 0 ? 6 : 18, m = MR[g > 0 ? 0 : 1], d1 = nor(raz(E, S)), d2 = nor(raz(Z, E)), wz = w * w * w;
    O[i] = dod(O[3], rot(qg, raz(Mz[i], Mz[3])), B); const qa = kv(luk(rot(qg, m.kl), nor(raz(S, O[i]))), qg), qA = kv(luk(rot(qa, m.d1), d1), qa), n0 = rot(qA, m.n), hx = vek(d1, d2), hl = duz(hx);
    const nf = nor(mix(n0, nor(hx), ste(.10, .55, hl) * ste(-.95, -.4, sk(n0, nor(hx))))), qU = kv(okv(d1, nf), m.f1), qL = kv(okv(d2, nf), m.f2);
    let qH = kv(luk(rot(qL, m.sa), nor(dod(d2, rot(qL, m.le), .16))), qL), qp = qH; if (iz) { const q1 = kv(okv(ax1, vek(iz, ax1).map(v => v * g)), m.fs); qH = nl(qH, q1, wz); }
    Q[i] = qa; Q[i + 2] = nl(qA, qU, .5); Q[i + 1] = nl(qa, Q[i + 2], .42); Q[i + 3] = qU; Q[i + 4] = qL; Q[i + 5] = kv(qL, uvoj(kv(kon(qL), qH), m.d2, .6)); Q[i + 6] = qH;
    O[i + 1] = dod(O[i], rot(qa, raz(Mz[i + 1], Mz[i])), B); O[i + 2] = S; O[i + 3] = dod(S, rot(qU, raz(Mz[i + 3], Mz[i + 2])), B); O[i + 4] = E; O[i + 5] = dod(E, rot(qL, raz(Mz[i + 5], Mz[i + 4])), B); O[i + 6] = Z;
    // prsti: opušteni ili sklopljeni oko svile
    const lij = [.16, .22, .16], ste1 = [1.05, 1.45, 1.0], kr = rot(qH, m.kr); let qq = qH;
    for (let e = 0; e < 3; e++) { const j = i + 7 + e; O[j] = dod(O[j - 1], rot(qq, raz(Mz[j], Mz[j - 1])), B); qq = kv(oko(kr, g * (lij[e] + (ste1[e] - lij[e]) * wz)), qq); Q[j] = qq; }
    const ha = rot(qH, m.sa); qq = kv(oko(ha, -g * (.10 + .30 * wz)), qH); O[i + 10] = dod(Z, rot(qH, raz(Mz[i + 10], Mz[i + 6])), B); Q[i + 10] = qq; O[i + 11] = dod(O[i + 10], rot(qq, raz(Mz[i + 11], Mz[i + 10])), B); Q[i + 11] = kv(oko(kr, g * 1.0 * wz), qq);
  }
  function noga(g, K0, K, F, d1, d2, st) {
    const i = g > 0 ? 30 : 36, m = MN[g > 0 ? 0 : 1], qA = kv(luk(rot(qk, m.d1), d1), qk), n0 = rot(qA, m.n), hx = vek(d1, d2), hl = duz(hx), nf = nor(mix(n0, nor(hx), ste(.12, .6, hl) * ste(-.95, -.4, sk(n0, nor(hx)))));
    const qT = kv(okv(d1, nf), m.f1), qS = kv(okv(d2, nf), m.f2), qF = kv(okv(st, nf), m.f3); Q[i] = nl(qA, qT, .5); Q[i + 1] = qT; Q[i + 2] = Q[i + 3] = qS; Q[i + 4] = qF; Q[i + 5] = kv(oko(nf, .16), qF);
    O[i] = K0; O[i + 1] = dod(K0, rot(qT, raz(Mz[i + 1], Mz[i])), B); O[i + 2] = K; O[i + 3] = dod(K, rot(qS, raz(Mz[i + 3], Mz[i + 2])), B); O[i + 4] = F; O[i + 5] = dod(F, rot(qF, raz(Mz[i + 5], Mz[i + 4])), B);
  }
  /* zajednički okret, ogledalo i zamah, pa u oblik koji čita sjenčar: okret i pomak svake kosti */
  function sveKosti() {
    const qy = [0, Math.sin(fi / 2), 0, Math.cos(fi / 2)], qz = [0, 0, Math.sin(al / 2), Math.cos(al / 2)];
    for (let i = 0; i < NB; i++) { const p = [...O[i]]; okr(p, 0, true); let a = kv(qy, Q[i]); if (zr < 0) a = [a[0], -a[1], -a[2], a[3]]; a = kv(qz, a); const m = Mz[i], t = raz(p, rot(a, [m[0] * B * zr, m[1] * B, m[2] * B])), e = i * 8; dq.set(a, e); dq[e + 4] = .5 * (t[0] * a[3] + t[1] * a[2] - t[2] * a[1]); dq[e + 5] = .5 * (t[1] * a[3] + t[2] * a[0] - t[0] * a[2]); dq[e + 6] = .5 * (t[2] * a[3] + t[0] * a[1] - t[1] * a[0]); dq[e + 7] = -.5 * (t[0] * a[0] + t[1] * a[1] + t[2] * a[2]); }
  }
  /* mreža: strop, šaka, bok, ispod tijela, bok, šaka, strop */
  function putMreze() {
    const sr = NR - 1 >> 1, H = [];
    for (let r = 0; r < NR; r++) {
      const v = r / (NR - 1) * 2 - 1, g = v < 0 ? -1 : 1, Q = Math.abs(v), hv = hvat[g > 0 ? 0 : 1], i = r * 3; let w, gg = 0;
      if (Q <= SJ) { const a = Q / SJ * 1.5708, sn = Math.sin(a), cs = Math.cos(a); C[i] = g * ax * sn; C[i + 1] = Cs[1] - Ds[1] * dub * (1 - cs); C[i + 2] = Cs[2] - Ds[2] * dub * (1 - cs); w = sir * (1 - .42 * ste(.35, 1, sn)); const m = ste(0, 1, sn); D[i] = g * (1 - iza) * m; D[i + 1] = Ds[1] * (1 - m); D[i + 2] = Ds[2] * (1 - m) - iza * m; H[r] = 0; }
      else {
        const k = (Q - SJ) / (1 - SJ), o = S0(g), kk = .22 * k + .78 * k * k, y = o[1] + (PIV - o[1]) * kk, s1 = slob(g, y), hh = y - o[1]; H[r] = hh; gg = ste(0, .8, hh);
        let a = [s1[0], y, s1[2]]; w = sir * .58 + (.066 - sir * .58) * ste(0, .42, hh) + .062 * (sp[3] || 1) * ste(.55, 1.6, hh);
        if (hv.w > .001) { const yg = hv.G[1], hg = Math.max(.12, yg - o[1]), sg = slob(g, yg), of = [(hv.G[0] - sg[0]) * hv.w, 0, (hv.G[2] - sg[2]) * hv.w]; const ob = y < yg ? hh / hg : Math.max(0, 1 - (y - yg) / (PIV - yg) * 1.25), m = y < yg ? 1 - Math.min(1, hh / hg) : ste(.02, .75, y - yg);
          const prav = [o[0] + (hv.G[0] - o[0]) * hh / hg, y, o[2] + (hv.G[2] - o[2]) * hh / hg]; a = y < yg ? mix(a, prav, hv.w) : dod(a, of, ob); w = w + ((y < yg ? .017 + (sir * .58 - .017) * m * (.35 + .65 * m) : .017 + (Math.max(.10, w) - .017) * m) - w) * hv.w; }
        C[i] = a[0]; C[i + 1] = a[1]; C[i + 2] = a[2]; D[i] = g * (1 - iza); D[i + 1] = 0; D[i + 2] = -iza; }
      R[r] = w; tx[(NR + 3 + r) * 4 + 3] = gg;
    }
    glatko(sr - 60, sr + 60, 14);
    okviri((r, g) => { const hv = hvat[g > 0 ? 0 : 1], od = Math.max(.62, hv.w * (hv.G ? hv.G[1] - S0(g)[1] + .12 : 0)); return -.95 * ste(od, od + .9, H[r]); });
  }
  /* uže: strop, šaka, uz grudi, između koljena, krug oko lijevog lista, preko stopala, rep */
  function putUzeta() {
    const n = nogeK[0], T0 = [], rr = sp[0], y1 = hvat[0].G ? hvat[0].G[1] : 0, pr = P[2] + .105 * B + rr; T0.push([0, PIV, 0], [0, PIV - 1, 0], [0, PIV - 2, 0], [0, Math.max(y1 + .9, vrat[1] + .5), 0], [0, Math.max(y1 + .35, vrat[1] + .3), 0]);
    T0.push([0, y1, 0], [0, y1 - .12, 0]); const dol = Math.max(P[1] + .02, n.K[1] + .12); T0.push([0, mix([y1], [dol], .5)[0], Math.max(0, pr * .5)], [.0, dol, Math.max(0, pr)]);
    // zavoj oko lista
    const o = n.d2, e1 = nor(dod([-1, 0, 0], o, sk([1, 0, 0], o))), e2 = nor(vek(o, e1)), KR = 1.25, br = 11, rk = .046 * B + rr * .80;
    for (let i = 0; i <= br; i++) { const a = i / br, fi = -.5 + a * KR * 6.2832, m = dod(n.K, o, (.05 + .27 * a) * B); T0.push(dod(dod(m, e1, Math.cos(fi) * rk), e2, Math.sin(fi) * rk)); }
    const z = T0[T0.length - 1]; T0.push([z[0] * .75, z[1] - .16, z[2] + .01], [z[0] * .35 + .02 * Math.sin(t * .5), z[1] - .5, z[2] * .8], [.05 * Math.sin(t * .5), z[1] - 1.1, z[2] * .6 + .05 * Math.sin(t * .37)], [.09 * Math.sin(t * .5 - .5), z[1] - 3.4, z[2] * .5]);
    // jednako po dužini
    const du = [0]; for (let i = 1; i < T0.length; i++) du.push(du[i - 1] + duz(raz(T0[i], T0[i - 1]))); const uk = du[du.length - 1], od = 1.6; let m = 1;
    for (let r = 0; r < NR; r++) { const v = r / (NR - 1), l = v < .06 ? v / .06 * od : od + (v - .06) / .94 * (uk - od); while (m < du.length - 1 && du[m] < l) m++; const a = T0[Math.max(0, m - 2)], b = T0[m - 1], cc = T0[m], dd = T0[Math.min(T0.length - 1, m + 1)], k = (l - du[m - 1]) / (du[m] - du[m - 1]), i = r * 3;
      const d0 = du[m] - du[m - 1], da = m > 1 ? du[m - 1] - du[m - 2] : d0, dc = m < du.length - 1 ? du[m + 1] - du[m] : d0;
      for (let e = 0; e < 3; e++) { const m1 = ((b[e] - a[e]) / da + (cc[e] - b[e]) / d0) * .5 * d0, m2 = ((cc[e] - b[e]) / d0 + (dd[e] - cc[e]) / dc) * .5 * d0, k2 = k * k, k3 = k2 * k; C[i + e] = (2 * k3 - 3 * k2 + 1) * b[e] + (k3 - 2 * k2 + k) * (m > 1 ? m1 : 0) + (-2 * k3 + 3 * k2) * cc[e] + (k3 - k2) * m2; }
      let w = rr; for (const hv of hvat) if (hv.w > .001) { const e = (C[i + 1] - hv.G[1]) / .10; w += (.019 - w) * hv.w * Math.exp(-e * e); } R[r] = w; tx[(NR + 3 + r) * 4 + 3] = v; }
    // iz tijela napolje, pa zagladi
    for (let pas = 0; pas < 3; pas++) { for (let r = 20; r < NR; r++) { const i = r * 3; let g0 = 0, g1 = 0, g2 = 0; for (let b = 0; b < N; b++) { if (b > 17 && b < 23 || b > 23 && b < 29) continue; const e = b * 8, ax = out[e], ay = out[e + 1], az = out[e + 2], bx = out[e + 4] - ax, by = out[e + 5] - ay, bz = out[e + 6] - az, px = C[i] - ax, py = C[i + 1] - ay, pz = C[i + 2] - az; let k = (px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz || 1); k = k < 0 ? 0 : k > 1 ? 1 : k; const qx = px - bx * k, qy = py - by * k, qz = pz - bz * k, l = Math.hypot(qx, qy, qz) || 1e-4, gr = (out[e + 3] + (out[e + 7] - out[e + 3]) * k + R[r] * .92 + .006 - l) / l; if (gr > 0) { g0 += qx * gr; g1 += qy * gr; g2 += qz * gr; } } C[i] += g0 * .8; C[i + 1] += g1 * .8; C[i + 2] += g2 * .8; } glatko(20, NR - 2, 3); }
    for (let i = 0; i < NR; i++) { D[i * 3] = 0; D[i * 3 + 1] = 0; D[i * 3 + 2] = 1; } okviri(null);
  }
  function glatko(a, b, n) { for (; n--;) { let p0 = C[a * 3 - 3], p1 = C[a * 3 - 2], p2 = C[a * 3 - 1]; for (let r = a; r <= b; r++) { const i = r * 3, x0 = C[i], x1 = C[i + 1], x2 = C[i + 2]; C[i] = (p0 + x0 * 2 + C[i + 3]) * .25; C[i + 1] = (p1 + x1 * 2 + C[i + 4]) * .25; C[i + 2] = (p2 + x2 * 2 + C[i + 5]) * .25; p0 = x0; p1 = x1; p2 = x2; } } }
  /* za svaki red: mjesto, smjer širine i smjer od tijela */
  function okviri(uvrni) {
    let pr = null;
    for (let r = 0; r < NR; r++) {
      const i = r * 3, a = Math.max(0, r - 1) * 3, b = Math.min(NR - 1, r + 1) * 3, tt = nor([C[b] - C[a], C[b + 1] - C[a + 1], C[b + 2] - C[a + 2]]); let d = uvrni ? [D[i], D[i + 1], D[i + 2]] : pr || [D[i], D[i + 1], D[i + 2]]; d = nor(dod(d, tt, -sk(d, tt))); let w = nor(vek(d, tt)); pr = d;
      if (uvrni) { const g = r * 2 < NR - 1 ? -1 : 1, ug = uvrni(r, g); if (ug < -.001) { const cs = Math.cos(ug), sn = Math.sin(ug), w2 = [w[0] * cs + d[0] * sn, w[1] * cs + d[1] * sn, w[2] * cs + d[2] * sn]; d = [d[0] * cs - w[0] * sn, d[1] * cs - w[1] * sn, d[2] * cs - w[2] * sn]; w = w2; } }
      const o = r * 4, o1 = (NR + 3 + r) * 4, o2 = ((NR + 3) * 2 + r) * 4; tx[o] = C[i]; tx[o + 1] = C[i + 1]; tx[o + 2] = C[i + 2]; tx[o + 3] = R[r]; tx[o1] = w[0]; tx[o1 + 1] = w[1]; tx[o1 + 2] = w[2]; tx[o2] = d[0]; tx[o2 + 1] = d[1]; tx[o2 + 2] = d[2]; tx[o2 + 3] = Math.min(1, R[r] / .10);
    }
  }
}
window.Plesacica = { TRAJE, STOJI, kostur, POZE, N, NR, SIR: NR + 3, RED: 4 };
})();

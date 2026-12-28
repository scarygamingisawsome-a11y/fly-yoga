/* Koreografija: listanje vodi svilu kroz prizore, zid mijenja boju tačno na rubu sekcije. */
'use strict';
(() => {
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], kor = document.documentElement;
const mirno = matchMedia('(prefers-reduced-motion:reduce)').matches;
const mix = (a, b, k) => a + (b - a) * k, ste = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, og = (x, a, b) => Math.min(b, Math.max(a, x));

/* zaglavlje, mapa, dolazak bez animation-timeline */
const vrh = $('#vrh'), sekcije = $$('[data-boja]');
const POD = { malina: '#a90d49', malina2: '#8c0a3c', smaragd: '#0f6a5b', papir: '#f3ebe0', vino: '#3d0819' }, TAMNO = { papir: 1 };
if (!CSS.supports('animation-timeline:view()')) { const o = new IntersectionObserver(l => l.forEach(e => e.target.classList.toggle('tu', e.isIntersecting || e.boundingClientRect.top < 0)), { rootMargin: '0px 0px -8% 0px' }); $$('.d,.visi').forEach(e => o.observe(e)); }
const mapa = $('#mapa');
mapa.addEventListener('toggle', () => {
  const m = $('#mapa-okvir'); if (!mapa.open || m.firstChild) return;
  const f = document.createElement('iframe'); f.title = 'Fly Yoga Sarajevo, Grbavica'; f.referrerPolicy = 'strict-origin-when-cross-origin';
  f.src = 'https://www.openstreetmap.org/export/embed.html?bbox=18.3872%2C43.8456%2C18.3982%2C43.8519&layer=mapnik&marker=43.8487606%2C18.3927957'; m.append(f);
});

/* mjere: čitaju se samo kad se raspored promijeni */
const doc = e => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top + scrollY, w: r.width, h: r.height }; };
let vw = 1, vh = 1, mob = true, tops = [], M = {}, kljucevi = [], zidovi = [];
const E = { krila: $('#krila'), prvi: $('#k-prvi'), yoga: $('#k-yoga'), fit: $('#k-fitness'), ples: $('#k-ples'), grupa: $('#k-grupa'), rodj: $('#k-rodj'), cinj: $('.cinjenice'), upit: $('#upit'), pismo: $('#pismo'), lok: $('#lokacija') };
const prorez = $('.krila figure');

let S = null; try { S = window.Svila && Svila($('#svila')); } catch (e) { console.error(e); }
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const ZID = { malina: ['#c3134f', '#3f0319'], malina2: ['#a50e44', '#2b0212'], smaragd: ['#14806d', '#05302b'], papir: ['#fbf5ec', '#dccdbd'], vino: ['#5d0f2d', '#120106'] };
for (const k in ZID) ZID[k] = ZID[k].map(hex);
const SV = { malina: hex('#ff2a68'), zlato: hex('#ffb524'), pismo: hex('#b80f4b'), vino: hex('#e01a55') };
const RED = ['#f0225f', '#ffb524', '#5cc2ab', '#ff86a8', '#ec6a34'].map(hex);

/* Prizori. y: visina; od/vez: prizor putuje sa stranicom prije i poslije te tačke, pa nikad ne prelazi preko teksta.
   ta-tb dolazak, tc-te odlazak (mjesta u listanju). Dva prizora smiju biti na sceni: jedna odlazi dok druga dolazi.
   ul/iz strana: d desno, l lijevo, g sa stropa, u penje se po užetu, o svaka sa svoje strane, 0 sa stranicom. pu/pi: poza u letu, zr -1: gleda lijevo */
const T = (o) => ({ id: 0, p: [.36, 1.7, 0, 1], x: 0, y: 0, z: 0, s: 1, yaw: 0, pit: .08, spr: 0, raz: 1, lept: 0, sw: 1, c: SV.malina, mat: 1, sj: .95, zr: 1, ul: 0, iz: 0, pu: ['nasloni'], pi: ['nasloni'], t0: 0, vr: 0, ...o });
const KRILA = [1, .34, .13, 0], SKLOP = [.8, 1.42, .03, 0], UZE = [.05, 3.2, 0, 0], KESA = [.2, .05, .34, .62], LIST = [1, 1, 0, 0];
const PL = { hero: ['sjedi', 'nasloni', 'luk', 'noga'], prvi: ['labud', 'strijela', 'plesac'], yoga: ['mir', 'dah', 'dohvat', 'koljeno'], fit: ['penje', 'stoji', 'zastava', 'stoji'], ples: ['spagat', 'jelen', 'spagat', 'pruza'], lok: ['sjedi', 'nasloni', 'luk', 'nasloni'] };
const ODIJELO = { tamno: hex('#3a0a20'), malina: hex('#8f0f40') };
/* zlatni presjek: sredina prizora je na 61,8 % širine (ZR) ili 38,2 % (-ZR), a na telefonu gornjih 61,8 % visine pripada svili */
const ZR = .236;
// grupa: x (dio širine), y, z, faza. Dovoljno razmaka da nijedna ne dira tuđu svilu
const RED5 = new Float32Array([0, -.06, .30, 0, -.40, .20, -.40, 1, .41, .12, -.30, 2, -.80, -.10, .35, 3, .80, .02, .25, 4]), RED3 = new Float32Array([.02, -.34, .55, 0, -.65, .36, -.20, 1, .65, .16, -.60, 2, 0, 0, 0, 0, 0, 0, 0, 0]);
function prizori() {
  const t = k => M[k].y, H = vh, kraj = k => M[k].y + Math.max(0, M[k].h - H), od = t('krila'), dok = od + E.krila.firstElementChild.offsetHeight - H, nis = H < 740, max = kor.scrollHeight - H;
  const hero = mob ? { p: [0, nis ? 3 : 2.6, 0, 1.4], y: nis ? .245 : .345, s: nis ? .70 : .92 } : { p: [0, 1.7, 0, 1.45], x: ZR + .10, y: .55, s: 1.62 };
  const sv = 1.3, ti = (n, a, b, c, e) => ({ ta: t(n) + a * H, tb: t(n) + b * H, tc: kraj(n) + c * H, te: kraj(n) + e * H });
  const pw = M.pismo.w / vh * 1.9, ph = M.pismo.h / vh * 1.9, px = (M.pismo.x + M.pismo.w / 2) / vw * 2 - 1, pk = Math.max(t('pismo') + M.pismo.h + 20, kraj('rodj') + .7 * H), la = Math.max(pk, t('lok') - .42 * H);
  const zl = { p: [0, 1.7, 0, sv], c: SV.zlato, odijelo: ODIJELO.malina };
  const stari = kljucevi; kljucevi = [
    // sleti s vanjske strane, licem prema naslovu; odlazi unazad, istim putem
    T({ ...hero, hero: 1, ta: -2, tb: -1, tc: .16 * H, te: .92 * H, ul: 'd', iz: 'd', zr: -1, vez: 1, sw: .65, pl: PL.hero, t0: -3.2 }),
    T({ id: 1, p: KRILA, z: mob ? -.4 : -.6, s: mob ? .61 : .66, pit: 0, sw: 0, mat: .5, lept: 1, od, vez: dok, ta: od - .5 * H, tb: od, tc: dok + .5 * H, te: dok + 1.1 * H }),
    T({ ...zl, ...ti('prvi', -.30, .46, -.34, .14), ...(mob ? { y: nis ? .55 : .62, s: nis ? .98 : 1.1, ul: 'l', iz: 'd' } : { x: ZR, y: .46, s: 1.62, ul: 'd', iz: 'd', zr: -1 }), pl: PL.prvi }),
    // visi naglavce, zato se spušta sa stropa i tamo se vraća
    T({ ...zl, ...ti('yoga', -.10, .56, -.32, .16), ...(mob ? { x: -.07, y: nis ? .56 : .60, s: nis ? 1.02 : 1.12 } : { x: ZR, y: .50, s: 1.70 }), ul: 'g', iz: 'g', pu: ['mir'], pi: ['mir'], pl: PL.yoga }),
    // penje se odozdo uz svilu i ispenje se van
    T({ ...zl, ...ti('fit', -.20, .56, -.40, .10), id: 2, p: UZE, ...(mob ? { x: .48, y: nis ? .30 : .32, s: nis ? .86 : .94, zr: -1, fi: .66 } : { x: -ZR + .04, y: .08, s: 1.6 }), sw: .5, ul: 'u', iz: 'u', pu: ['penje'], pi: ['penje'], pl: PL.fit }),
    // srednja prva, pa susjede, pa krajnje: svaka sa svoje strane
    T({ ...ti('ples', -.04, .74, .9, 1.2), p: [0, mob ? .5 : 1.0, 0, 1.1], red: mob ? RED3 : RED5, br: mob ? 3 : 5, fi: mob ? .44 : .86, y: mob ? .48 : .48, s: mob ? .64 : 1.02, spr: 1, raz: 0, sw: .6, c: RED[0], sj: .7, vez: kraj('ples'), ul: 'o', pl: PL.ples }),
    T({ ...ti('rodj', -.34, .20, .9, 1.2), id: 3, p: KESA, ...(mob ? { y: .42, s: .80, spr: 1 } : { x: .56, y: .3, s: 1.08, spr: .5 }), yaw: 1.05, pit: .05, sw: .8, c: RED[0], sj: .5, lept: .8, vez: kraj('rodj'), ul: 'g' }),
    // pismo prati okvir na stranici
    T({ id: 4, p: [pw * 1.02, ph * 1.03, 0, 0], x: px, prati: 1, pit: 0, sw: 0, c: SV.pismo, mat: .3, sj: .62, ta: kraj('rodj') + .6 * H, tb: kraj('rodj') + .61 * H, tc: pk, te: pk + 1 }),
    T({ ...hero, ...(mob ? { p: [0, 2.6, 0, 1.4], x: .46, y: .30, s: .62, fi: .8, ul: 'd', zr: -1 } : { ul: 'd', zr: -1 }), ta: la, tb: Math.max(la + .3 * H, Math.min(la + .8 * H, max - .1 * H)), tc: 1e9, te: 2e9, c: SV.vino, vez: t('lok') + .1 * H, vf: mob ? 1 : .35, sw: .65, pl: PL.lok }),
  ];
  if (stari.length) kljucevi.forEach((s, i) => { s.vr = stari[i].vr; s.zadnji = stari[i].zadnji; });
}
/* dva mjesta na sceni, svako sa do pet plesačica */
const F = n => new Float32Array(n), KOZA = [hex('#e2a688'), hex('#c98a68'), hex('#efbb9c'), hex('#a96a4c'), hex('#e8b090')], KOSA = [hex('#2a1210'), hex('#1c0d0c'), hex('#6b3418'), hex('#160a0a'), hex('#43200f')];
const SCENE = [0, 1].map(() => ({ p: F(4), boje: F(18), leptZ: F(4), mis: F(4), rol: 0, tj: Array.from({ length: 5 }, () => ({ i: null, kosti: F(296), put: F(284 * 16), boje: F(12) })) }));
/* zamah: dolazi u luku, malo prebaci i smiri se; odlazak kreće polako */
const zamah = e => e <= 0 ? 1 : e >= 1 ? 0 : Math.pow(1 - e, 2.1) * Math.cos(e * 2.5), odlaz = e => e <= 0 ? 0 : e >= 1 ? 1 : e * e * (1.7 - .7 * e);
function slozi(o, s, y, Y, ch, dt) {
  const as = vw / vh, py = 1 - (M.pismo.y + M.pismo.h / 2 - Y) / vh * 2, dl = mirno ? 1 : (y - s.ta) / (s.tb - s.ta), od = mirno ? 0 : (y - s.tc) / (s.te - s.tc), ulaz = s.hero ? Math.min(dl, spust) : dl;
  o.id = s.id; o.x = s.x; o.z = s.z; o.s = s.s; o.yaw = s.yaw; o.pit = s.pit; o.rol = 0; o.spr = s.spr; o.raz = s.raz; o.sw = s.sw * (mirno ? .5 : 1); o.mat = s.mat; o.red = s.red; o.t = vrijeme; o.vel = brz * .2; o.gruba = st.gruba; o.p.set(s.p);
  o.y = (s.prati ? py : s.y) + (s.vez ? Math.max(0, Y - s.vez) / vh * 2 * (s.vf || 1) : 0) + (s.od ? Math.min(0, Y - s.od) / vh * 2 : 0); o.boje.set(st.red); o.boje.set(s.c, 0);
  o.mis[0] = prst.x; o.mis[1] = prst.y; o.mis[2] = s.prati ? 0 : prst.dx; o.mis[3] = s.prati ? 0 : prst.dy;
  if (s.id === 1) { const k = ste(s.od + .2 * vh, s.od + 1.2 * vh, y); for (let j = 0; j < 4; j++) o.p[j] = mix(SKLOP[j], KRILA[j], k); o.p[0] *= ste(s.od + .12 * vh, s.od + .66 * vh, y); }
  if (s.prati && slovo > .002) { const f = ste(0, .5, slovo), l = ste(.62, 1, slovo); o.p[2] = f; o.y = mix(o.y, mob ? .2 : o.y, f) + l * l * 3.4; o.z += f * .5; o.rol = l * .5; o.yaw += l * 1.2; o.s *= 1 - .25 * l; }
  const pr = Math.min(ste(0, 1, dl), 1 - ste(0, 1, od)); o.lept = s.lept * (s.id === 1 ? ste(s.od - .1 * vh, s.od + .5 * vh, y) : pr);
  if (o.lept > .01) { const pom = (s.od && Y < s.od ? Y - s.od : Y > s.vez ? Y - s.vez : 0) / vh * 3.8, w = s.id === 1; o.leptZ[0] = o.x * 1.9 * as; o.leptZ[1] = (w ? (mob ? .4 : .1) : .7) + pom; o.leptZ[2] = w ? 1 : .9; o.leptZ[3] = w ? (mob ? 1.2 : 1.5) : .8; }
  const iu = odlaz(od); if (s.iz) o.z -= .7 * iu;
  if (s.ul === 'g' && !s.pl) o.y += 1.8 * Math.max(0, 1 - ste(0, 1, ulaz));
  o.ples = null;
  if (s.pl) {
    if (s.zadnji !== brKadra - 1) s.vr = s.t0; s.zadnji = brKadra; s.vr += dt * (mirno ? .28 : .66); const n = s.br ? (st.gruba ? Math.min(3, s.br) : s.br) : 1, uze = s.id === 2; o.ples = o.tj.slice(0, n);
    o.ples.forEach((d, i) => {
      const ix = n > 1 ? s.red[i * 4] : 0, iy = n > 1 ? s.red[i * 4 + 1] : 0, kas = n > 1 ? (i + 1 >> 1) * .13 : 0, e = n > 1 ? og((ulaz - kas) / (1 - .26), 0, 1) : ulaz, zr = n > 1 && ix ? -Math.sign(ix) : s.zr, X = o.x + ix * s.spr;
      const van = g => g * (1.9 * as * (1 - g * X) + .95 * s.s) / s.s / .60, gore = (1.9 - (s.y * 1.9 + iy * s.spr - s.s)) / s.s + 1.1, ub = [0, 0]; let dy = 0;
      const smjer = (v, a, izl) => { if (v === 'd') ub[0] += van(1) * a; else if (v === 'l') ub[0] += van(-1) * a; else if (v === 'g') ub[1] += gore * a; else if (v === 'o') { if (ix) ub[0] += van(Math.sign(ix)) * a; else ub[1] += gore * a; } else if (v === 'u') { if (izl) dy = 8 * a; else { ub[0] += van(X < 0 ? -1 : 1) * zamah(og(e / .55, 0, 1)); const q = 1 - og((e - .12) / .88, 0, 1), r = q * q * (1 + .06 * Math.sin(q * 21)); dy = -((s.y * 1.9 + 1.9) / s.s + 1.4) * r; } } };
      if (s.ul && e < 1) smjer(s.ul, zamah(e), false); if (s.iz && iu > 0) smjer(s.iz, iu, true);
      const uk = 1 - ste(.25, .95, e), ik = ste(0, .5, od); d.i = n > 1 ? i : null;
      Plesacica.kostur({ niz: s.pl, niz2: uk > .001 ? s.pu : s.pi, k: Math.max(uk, ik), t: s.vr - i * .34, p: s.p, uze, B: .84, zr, fi: mob && n > 1 && !ix ? .85 : s.fi, ul: ub, dy }, d.kosti, d.put);
      const sv = n > 1 ? RED[i] : s.c; d.boje.set(s.odijelo || ODIJELO.tamno, 0); d.boje.set(KOZA[i], 3); d.boje.set(KOSA[i], 6); d.boje.set(sv, 9);
    });
  }
  o.y = 1 - (1 - o.y) * vh / ch; // platno je možda više od vidljivog dijela
  if (s.id === 1) uLedja(o, s, ch);
  return pr;
}
/* Žena s fotografije i krila: jedno njihanje za oboje. Ovdje se računa gdje su joj lopatice i koliko je nagnuta,
   slika dobije taj položaj kroz --t i --n, a krila rastu iz iste tačke. Mjere (vm) čita samo mjeri(). */
const vila = $('.vila'), LOP = [.54, .65], RAD = Math.PI / 180, vs = { t: 1.5, x: 0, y: 0, a: 0, k: 1, ima: false, vrh: 0, brv: 0, zao: 0, bilo: false }; let vm = null;
function mjeriVilu() {
  const c = getComputedStyle(vila), ok = doc(E.krila.firstElementChild), w = parseFloat(c.width), v = parseFloat(c.height), f = prorez.offsetHeight;
  vm = { y: ok.y, dno: ok.y + ok.h - f, f, x: parseFloat(c.left) + w / 2, t: parseFloat(c.top), w, sh: w * 2750 / 968, st: v - w * 2750 / 968, van: innerWidth * .62 + f * .26 };
}
function njisi(dt, Y) {
  const m = vm, ft = Y < m.y ? m.y - Y : Math.min(0, m.dno - Y), u = mirno ? 0 : zamah((y - M.krila.y + .42 * vh) / (.95 * vh)); vs.t += dt * (mirno ? .4 : 1);
  // slobodno njihanje oko 3 stepena, pun zamah za 8,8 s; dolazak s lijeve strane ide kroz u
  const a = (mirno ? 1.1 * Math.sin(vs.t * .714) : 2.8 * Math.sin(vs.t * .714) + .25 * Math.sin(vs.t * .43 + 1)) * RAD, b = 1.011 - .011 * Math.cos(vs.t * .515), B = 9 * u * RAD, s = .88 + .12 * ste(-.4, .7, (Y - M.krila.y) / vh), tx = -.52 * m.w - m.van * u;
  const px = (LOP[0] - .5) * m.w, py = LOP[1] * m.sh, x2 = b * (px * Math.cos(a) - py * Math.sin(a)), y2 = b * (px * Math.sin(a) + py * Math.cos(a)) + m.st;
  vs.x = m.x + tx + s * (x2 * Math.cos(B) - y2 * Math.sin(B)); vs.y = m.t + ft + s * (x2 * Math.sin(B) + y2 * Math.cos(B)); vs.a = a + B; vs.k = s * b;
  // vrhovi krila kasne za leđima kao na mekoj opruzi; korijen nikad
  vs.brv += ((vs.a - vs.vrh) * 6.8 - vs.brv * 2.1) * dt; vs.vrh += vs.brv * dt; vs.zao = og(vs.vrh - vs.a, -.07, .07);
  vs.ima = ft < .6 * m.f && ft > -1.05 * m.f; const blizu = ft < 1.6 * m.f && ft > -1.5 * m.f;
  if (blizu || vs.bilo !== blizu || !vs.t0) { vs.t0 = 1; vila.style.setProperty('--t', `translate(${tx.toFixed(2)}px,${(mirno ? 0 : og(ft, -1.5 * m.f, 1.6 * m.f)).toFixed(2)}px) rotate(${B.toFixed(5)}rad) scale(${s.toFixed(4)})`); vila.style.setProperty('--n', `rotate(${a.toFixed(5)}rad) scale(${b.toFixed(4)})`); } vs.bilo = blizu;
  // fotografija se jednom nevidljivo iscrta dok naslov ulazi, da prvo listanje ne zastane na njoj
  if (vs.grij) { const g = --vs.grij && ft > .8 * m.f; vila.style.opacity = g ? '.002' : ''; if (g) vila.style.setProperty('--t', `translate(${(-.52 * m.w).toFixed(2)}px,0)`); else { vs.grij = 0; vs.t0 = 0; } }
}
function uLedja(o, s, ch) {
  const D = 7, d = (D - s.z) / D; o.x = (2 * vs.x / vw - 1) * d; o.y = (1 - 2 * vs.y / ch) * d; o.rol = -vs.a; o.s = s.s * vm.w * vs.k * 3.8 / ch * d; o.sw = o.vel = 0;
  // brži zamah krila malo povije, na krajevima se otvore; prst ih zatalasa, a ne pomjera
  const px = prst.x - o.x * 1.9 * vw / ch, py = prst.y - o.y * 1.9, g = Math.exp(-(px * px + py * py) * .8), v = vs.brv / .037;
  o.p[1] += .08 * Math.min(1.6, v * v) + .5 * g * Math.min(.4, Math.hypot(prst.dx, prst.dy)) + .03 * og(brz, -2, 2); o.p[3] = -vs.zao * 2.6 + .3 * g * og(prst.dx, -.3, .3); o.mis[2] = o.mis[3] = 0;
}
let rijecBroj = -1;
function mjeri() {
  vw = kor.clientWidth; vh = innerHeight; mob = vw < 900;
  for (const k in E) M[k] = doc(E[k]); tops = sekcije.map(e => doc(e).y); zidovi = [$('#naslov'), $('#lok-naslov')].map(e => ({ e, ...doc(e) }));
  mjeriVilu(); prizori(); rijecBroj = -1;
}
/* naslov se crta na zidu, iza svile; u stranici ostaje pravi tekst */
const rp = document.createElement('canvas');
function naZid(i) {
  if (rijecBroj === i) return; rijecBroj = i; const z = zidovi[i], r = Math.min(2.5, Math.max(NIVOI[nivo], devicePixelRatio)), pad = z.h * .12;
  rp.width = Math.ceil(z.w * r); rp.height = Math.ceil((z.h + pad * 2) * r); const c = rp.getContext('2d'); c.scale(r, r); c.fillStyle = '#fff';
  const cs = getComputedStyle(z.e); c.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; if ('letterSpacing' in c) c.letterSpacing = cs.letterSpacing; c.textAlign = 'left';
  z.e.querySelectorAll('[data-zid]').forEach(s => { const q = document.createRange(); q.selectNodeContents(s); const b = q.getBoundingClientRect(), m = c.measureText(s.textContent), v = m.fontBoundingBoxAscent + m.fontBoundingBoxDescent; c.fillText(s.textContent, b.left - z.x, b.top + scrollY - z.y + pad + (b.height - v) / 2 + m.fontBoundingBoxAscent); });
  z.pad = pad; S.rijec(rp);
}

/* petlja */
const st = { sc: [], x: .3, red: F(18), zid: F(18), rub: F(2), rr: F(4), rb: F(3), lp: F(2), sj: .95, vid: 1, ra: 1 }; st.rb.set(hex('#fff1e3')); st.lp.set([.42, .3]);
RED.forEach((c, i) => st.red.set(c, (i + 1) * 3)); let brKadra = 0;
let t0 = 0, zad = 0, vrijeme = 0, y = 0, brz = 0, prosliY = 0, spust = 0, slovo = 0, slovoCilj = 0, spreman = false, radi = false;
const prst = { x: 0, y: 0, dx: 0, dy: 0, tx: 0, ty: 0 };
addEventListener('pointermove', e => { const x = (e.clientX / vw * 2 - 1) * 1.9 * vw / vh, q = (1 - e.clientY / vh * 2) * 1.9; prst.tx += og((x - prst.x) * .5, -.25, .25); prst.ty += og((q - prst.y) * .35, -.2, .2); prst.x = x; prst.y = q; }, { passive: true });

const NIVOI = [2, 1.7, 1.4, 1.15, .9, .7]; let nivo = Math.max(0, NIVOI.findIndex(n => n <= Math.max(1.4, Math.min(2, devicePixelRatio)))), zbirDt = 0, brojDt = 0, sporo = 0;
const platno = () => { const r = $('#svila').getBoundingClientRect(); S.velicina(r.width, r.height, NIVOI[nivo]); };

function kadar(sad) {
  if (!radi) return; requestAnimationFrame(kadar);
  const dt = Math.min(.05, (sad - zad) / 1000 || .016), pravi = sad - zad; zad = sad; crtajKadar(dt);
  // sporiji uređaj dobija manju rezoluciju, ne manje pokreta
  if (pravi < 400) { zbirDt += pravi; brojDt++; if (zbirDt > 600) { const p = zbirDt / brojDt; if (p > 21 && ++sporo > (p > 34 ? 0 : 1) && nivo < NIVOI.length - 1) { nivo = Math.min(NIVOI.length - 1, nivo + (p > 34 ? 2 : 1)); sporo = 0; st.gruba = NIVOI[nivo] < 1; platno(); } else if (p <= 21) sporo = 0; zbirDt = brojDt = 0; } }
}
function crtajKadar(dt) {
  const Y = scrollY; vrijeme += dt * (mirno ? .28 : .66); y += (Y - y) * (1 - Math.exp(-dt * 3)); if (Math.abs(Y - y) > vh * 2.5) y = Y - Math.sign(Y - y) * vh * .8;
  brz += (og((Y - prosliY) / vh / dt, -4, 4) - brz) * (1 - Math.exp(-dt * 3.5)); prosliY = Y; spust = Math.min(1, spust + dt / 6.5); slovo += og(slovoCilj - slovo, -dt * .8, dt * .62); if (slovoCilj < slovo && (M.pismo.y - Y > vh * .7 || M.pismo.y + M.pismo.h < Y)) slovo = slovoCilj;
  prst.dx += (prst.tx - prst.dx) * (1 - Math.exp(-dt * 9)); prst.dy += (prst.ty - prst.dy) * (1 - Math.exp(-dt * 9)); const pr = Math.exp(-dt * 3); prst.tx *= pr; prst.ty *= pr;
  // ko je na sceni: najviše dvije, jedna odlazi dok druga dolazi
  brKadra++; njisi(dt, Y); const ch = canvasH, na = kljucevi.filter(s => s.id === 1 ? vs.ima : y > s.ta && y < s.te).slice(-2); st.sc.length = 0; let zb = 0, zx = 0, zs = 0, naj = 0;
  na.forEach((s, j) => { const o = SCENE[j], p = slozi(o, s, y, Y, ch, dt) + .001; zb += p; zx += s.x * p; zs += s.sj * p; if (mirno) { const v = Math.min(ste(s.ta, s.tb, y), 1 - ste(s.tc, s.te, y)); if (!st.sc.length || v > naj) { naj = v; st.sc[0] = o; } } else st.sc.push(o); });
  st.vid = mirno ? naj : 1; st.t = vrijeme; st.ra = 1; if (zb) { const k = 1 - Math.exp(-dt * 2.5); st.x += (zx / zb - st.x) * k; st.sj += (zs / zb - st.sj) * k; }
  // zid
  let n = 0; while (n < tops.length - 1 && tops[n + 1] - Y < -.32 * vh) n++;
  for (let j = 0; j < 3; j++) { const z = ZID[sekcije[Math.min(n + j, sekcije.length - 1)].dataset.boja]; st.zid.set(z[0], j * 6); st.zid.set(z[1], j * 6 + 3); }
  st.naprijed = mob; st.sag = mob ? .035 : .06;
  st.rub[0] = n + 1 < tops.length ? (tops[n + 1] - Y) / ch : 9; st.rub[1] = n + 2 < tops.length ? (tops[n + 2] - Y) / ch : 9;
  st.lp[0] = mix(.5, st.x * .5 + .5, .55); st.lp[1] = .32;
  const zi = Y < vh * 1.3 ? 0 : 1, z = zidovi[zi]; if (z.y - Y < vh * 1.2 && z.y + z.h - Y > -50) { naZid(zi); st.rr[0] = z.x / vw; st.rr[1] = (z.y - z.pad - Y) / ch; st.rr[2] = z.w / vw; st.rr[3] = (z.h + z.pad * 2) / ch; } else st.rr[0] = 9;
  S.crtaj(st);
}
let canvasH = 1;

/* prorez krila i zaglavlje: samo kad se lista */
const KOR = ['prvi', 'yoga', 'fit', 'ples', 'rodj'].map((k, n) => ({ k, n, e: E[k].firstElementChild, o: -1 }));
let zy = 0, tik = false, dolje = false, bojaZ = '';
function lista() {
  tik = false; const Y = scrollY, r = (Y - M.krila.y) / vh;
  for (const e of KOR) { const m = M[e.k], a = (Y - m.y) / vh, c = (m.h - vh) / vh, ul = e.n > 0 && e.n < 4 ? ste(0, .24, a) : ste(-.5, -.08, a), o = ul * (1 - (e.n < 3 ? ste(c - .24, c - .01, a) : ste(c + .10, c + .56, a))); if (o !== e.o) { e.o = o; e.e.style.opacity = o.toFixed(3); e.e.style.translate = mirno ? 'none' : '0 ' + ((1 - ul) * 1.618).toFixed(3) + 'rem'; } }
  if (r > -1.2 && r < 3) { const o = ste(-.4, .7, r); prorez.style.setProperty('--o', o.toFixed(4)); prorez.style.setProperty('--ot', ste(1, 1.5, r).toFixed(3)); }
  if (Math.abs(Y - zy) > 6) { dolje = Y > zy && Y > 120; zy = Y; vrh.classList.toggle('dolje', dolje); }
  let n = 0; while (n < tops.length - 1 && tops[n + 1] - Y < 40) n++; const b = sekcije[n].dataset.boja;
  vrh.classList.toggle('podloga', Y > 40); if (b !== bojaZ) { bojaZ = b; vrh.style.setProperty('--pod', POD[b]); vrh.classList.toggle('tamno', !!TAMNO[b]); }
}
addEventListener('scroll', () => { if (!tik) { tik = true; requestAnimationFrame(lista); } }, { passive: true });

let zadW = 0; const raspored = () => { mjeri(); if (S && spreman) { platno(); canvasH = $('#svila').getBoundingClientRect().height || vh; } lista(); };
const foto = $('.vila img'); foto.decode().catch(() => {}).then(() => { foto.parentNode.classList.add('spremna'); vs.grij = 20; }); // slika se pripremi unaprijed, da listanje ne zastane
let odg; new ResizeObserver(() => { clearTimeout(odg); odg = setTimeout(raspored, zadW ? 60 : 0); zadW = vw; }).observe(document.body);
addEventListener('resize', () => { clearTimeout(odg); odg = setTimeout(raspored, 120); });
raspored();

window.Pismo = { savij: v => { slovoCilj = v; } };
const bezSvile = () => { kor.classList.add('bez'); if ($('.mirna-svila')) return; const i = new Image(900, 1200); i.className = 'mirna-svila'; i.alt = ''; i.src = 'slike/svila.webp'; $('.hero').prepend(i); };
if (!S) { bezSvile(); return; }
const kreni = () => { if (radi || document.hidden) return; radi = true; zad = performance.now(); requestAnimationFrame(kadar); };
document.addEventListener('visibilitychange', () => { if (document.hidden) radi = false; else if (spreman) kreni(); });
$('#svila').addEventListener('webglcontextlost', e => { e.preventDefault(); radi = false; spreman = false; kor.classList.remove('gl'); bezSvile(); });
const cekaj = () => { if (!S.spremno()) return setTimeout(cekaj, 16); try { spreman = true; raspored(); y = prosliY = scrollY; if (scrollY > vh * .5) spust = 1; crtajKadar(.016); S.crtaj({ ...st, sc: [{ ...SCENE[0], id: 1, x: 0, y: 0, z: 0, s: 1, p: new Float32Array(KRILA), spr: 0, lept: 1, leptZ: new Float32Array([0, .1, 1, 1]), ples: null }] }); crtajKadar(.016); kor.classList.add('gl'); kreni(); } catch (e) { console.error(e); bezSvile(); } };
Promise.race([document.fonts.load('350 100px Imbue', 'Pokret'), new Promise(r => setTimeout(r, 1500))]).then(cekaj, cekaj);
if (location.hostname === 'localhost') window.__s = { crtajKadar, K: () => kljucevi, st, S, skoci: (v) => { spust = 1; if (v != null) scrollTo({ top: v, behavior: 'instant' }); y = scrollY; }, M, nivo: () => NIVOI[nivo], vs, SCENE };
})();

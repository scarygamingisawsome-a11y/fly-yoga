/* Upit: polja -> pismo -> korisnikov mail. Stranica ništa ne šalje sama i to jasno kaže. */
'use strict';
(() => {
const ADRESA = 'fly.yoga.sarajevo@gmail.com', KLJUC = 'fly-upit';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const f = {}; for (const i of ['tema', 'datum', 'dio', 'program', 'uzrast', 'djeca', 'ime', 'telefon', 'napomena']) f[i] = $('#' + i);
const obrazac = $('#obrazac'), posalji = $('#posalji'), sacuvano = $('#sacuvano'), obrisi = $('#obrisi'), potvrda = $('#potvrda');
const taknuto = new Set(), rodj = () => f.tema.value === 'rodjendan', t = i => f[i].value.trim();
const danas = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Sarajevo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());

/* datum: dan, mjesec i godina. Godina je unaprijed tekuća; ako je taj dan već prošao, sama pređe na narednu */
const D = ['dan', 'mjesec', 'godina'].map(i => $('#' + i)), MJ = ['januar', 'februar', 'mart', 'april', 'maj', 'juni', 'juli', 'august', 'septembar', 'oktobar', 'novembar', 'decembar'], SED = ['nedjelja', 'ponedjeljak', 'utorak', 'srijeda', 'četvrtak', 'petak', 'subota'];
const sad = +danas().slice(0, 4), uDan = s => new Date(s + 'T12:00:00Z'), dva = n => String(n).padStart(2, '0'); let rucno = false, pomak = false;
for (let i = 1; i < 32; i++) D[0].add(new Option(i + '.', i)); MJ.forEach((m, i) => D[1].add(new Option(m, i + 1))); for (const g of [sad, sad + 1]) D[2].add(new Option(g + '.', g));
function slozi() {
  const [d, m] = [+D[0].value, +D[1].value]; let g = rucno ? +D[2].value : sad; const iso = () => `${g}-${dva(m)}-${dva(d)}`; pomak = !rucno && !!d && !!m && iso() < danas(); if (pomak) g++; D[2].value = g;
  const n = m ? new Date(Date.UTC(g, m, 0)).getUTCDate() : 31; for (const o of D[0].options) o.hidden = o.disabled = +o.value > n; if (d > n) D[0].value = '';
  f.datum.value = d && m && d <= n ? iso() : '';
}
const razlozi = () => { const [g, m, d] = f.datum.value.split('-').map(Number); if (g < sad) { f.datum.value = ''; return; } D[0].value = d || ''; D[1].value = m || ''; rucno = g > sad; if (g) D[2].value = g; slozi(); };
const vikend = () => { const d = uDan(f.datum.value), n = d.getUTCDay(), na = q => { const x = new Date(+d + q * 864e5); return x.toISOString().slice(0, 10); }; let s = na(6 - n); if (n < 3 && na(-n) >= danas()) s = na(-n); const x = uDan(s); return `${SED[x.getUTCDay()]}, ${x.getUTCDate()}.${x.getUTCMonth() + 1}.`; };

/* provjera: vraća poruku greške ili prazno */
const cijeli = (i, od, d, sta) => { const v = f[i]; if (v.validity.badInput) return `Upišite ${sta} brojem.`; if (!v.value) return `Upišite ${sta}.`; const n = +v.value; return Number.isInteger(n) && n >= od && n <= d ? '' : `Upišite ${sta} od ${od} do ${d}.`; };
const PRAVILA = {
  datum() {
    if (!f.datum.value) return D[0].value ? 'Odaberite i mjesec.' : D[1].value ? 'Odaberite i dan.' : '';
    if (f.datum.value < danas()) return 'Taj datum je prošao. Odaberite neki naredni.';
    const d = uDan(f.datum.value).getUTCDay(); return rodj() && d && d !== 6 ? `Rođendani su vikendom, a to je ${SED[d]}. Najbliže: ${vikend()}` : '';
  },
  uzrast: () => rodj() ? cijeli('uzrast', 1, 17, 'uzrast') : '', djeca: () => rodj() ? cijeli('djeca', 1, 99, 'broj djece') : '',
  telefon: () => !t('telefon') ? 'Upišite broj telefona.' : /^[+\d][\d\s/().-]+$/.test(t('telefon')) && t('telefon').replace(/\D/g, '').length > 7 ? '' : 'Broj nije potpun. Primjer: 061 123 456.',
};
const SAVJET = {
  datum: () => f.datum.value && !PRAVILA.datum() ? `Vaš dan je ${SED[uDan(f.datum.value).getUTCDay()]}.${pomak ? ` U ${sad}. je taj datum prošao, pa je upisana ${sad + 1}.` : ''}` : rodj() ? 'Subota ili nedjelja. Ako ste fleksibilni, ostavite prazno.' : 'Aktuelni termini su na Sportinu. Datum možete ostaviti prazan.',
  uzrast: () => t('uzrast') && +t('uzrast') < 8 && !PRAVILA.uzrast() ? 'Najava studija navodi uzrast 8+. Pošaljite upit, pa studio kaže postoji li opcija za mlađu djecu.' : '',
  djeca: () => '', telefon: () => '',
};
function pokazi(i) { const g = taknuto.has(i) ? PRAVILA[i]() : '', e = $(`#${i}-h`), s = g || SAVJET[i](); if (e.textContent !== s) e.textContent = s; e.classList.toggle('greska', !!g); for (const p of i === 'datum' ? D : [f[i]]) if (g) p.setAttribute('aria-invalid', 'true'); else p.removeAttribute('aria-invalid'); return g; }

/* pismo */
const datumTekst = () => { const [g, m, d] = f.datum.value.split('-'); return `${d}.${m}.${g}.`; };
function pismo() {
  const n = t('napomena').replace(/\s*\n\s*/g, ' '), r = [], prazno = null;
  if (rodj()) {
    r.push(['Pozdrav, zanimaju me detalji za Fly Birthday Party.'], [''], ['Željeni termin: ', (f.datum.value ? datumTekst() : 'fleksibilan vikend') + (f.dio.value ? ', ' + f.dio.value.toLowerCase() : '')], ['Uzrast slavljenika: ', t('uzrast') ? t('uzrast') + ' god.' : prazno], ['Broj djece: ', t('djeca') || prazno]);
    if (n) r.push(['Napomena: ', n]); r.push([''], ['Možete li potvrditi termin, uzrast, trajanje i cijenu proslave?']);
  } else {
    r.push(['Pozdrav, želim prvi put doći na trening.'], [''], ['Program: ', f.program.value || 'nisam sigurna, molim za prijedlog'], ['Željeni datum: ', f.datum.value ? datumTekst() : 'fleksibilno']);
    if (n) r.push(['Napomena: ', n]); r.push([''], ['Možete li mi reći koji termin i program odgovaraju za prvi dolazak?']);
  }
  r.push([''], ['Hvala!']); if (t('ime')) r.push(['', t('ime')]); r.push(['Telefon: ', t('telefon') || prazno]);
  return { naslov: (rodj() ? 'Upit za rođendan' : 'Upit za prvi trening') + (f.datum.value && !PRAVILA.datum() ? ', ' + datumTekst() : '') + (t('ime') ? ', ' + t('ime') : ''), r };
}
let staro = {};
function nacrtaj() {
  const p = pismo(), novo = {}; $('#p-naslov').textContent = p.naslov;
  $('#p-tekst').replaceChildren(...p.r.map(([a, b]) => { const e = document.createElement('p'); e.append(a); if (b === null) { const x = document.createElement('span'); x.className = 'prazno'; x.innerHTML = '&nbsp;'; e.append(x); } else if (b) { const x = document.createElement(staro[a] !== undefined && staro[a] !== b ? 'mark' : 'b'); x.textContent = b; e.append(x); } if (b !== undefined) novo[a] = b; return e; }));
  staro = novo; $('#broj').textContent = `${f.napomena.value.length} od 240 znakova`;
}
const veze = () => { const p = pismo(), s = encodeURIComponent(p.naslov), b = encodeURIComponent(p.r.map(x => x.map(v => v ?? '').join('')).join('\r\n')); return { mail: `mailto:${ADRESA}?subject=${s}&body=${b}`, gmail: `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(ADRESA)}&su=${s}&body=${b}` }; };

/* lijeva navigacija: šta je popunjeno, šta nedostaje */
function stanje() {
  const g = PRAVILA.datum(), s = { termin: [g && taknuto.has('datum') ? 'provjerite datum' : f.datum.value && !g ? datumTekst() : 'fleksibilno', g && taknuto.has('datum')], kontakt: [!t('telefon') ? 'nedostaje telefon' : PRAVILA.telefon() && taknuto.has('telefon') ? 'provjerite telefon' : t('ime') || t('telefon'), PRAVILA.telefon() && taknuto.has('telefon')] };
  const u = PRAVILA.uzrast(), d = PRAVILA.djeca(); s.detalji = [u && d ? 'uzrast i broj djece' : u ? 'nedostaje uzrast' : d ? 'nedostaje broj djece' : `${t('uzrast')} god., djece: ${t('djeca')}`, (u && taknuto.has('uzrast')) || (d && taknuto.has('djeca'))];
  for (const k in s) { const e = $(`[data-stanje=${k}]`); e.textContent = s[k][0]; e.style.cssText = 'display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap'; e.classList.toggle('greska', !!s[k][1]); }
  obrisi.disabled = !Object.keys(f).some(i => i !== 'tema' && f[i].value);
}

/* nacrt se čuva samo na ovom uređaju */
let cek;
function cuvaj() {
  clearTimeout(cek); if (obrisi.disabled) { try { localStorage.removeItem(KLJUC); } catch { } sacuvano.textContent = ''; return; }
  sacuvano.textContent = 'Čuvam nacrt…';
  cek = setTimeout(() => { try { localStorage.setItem(KLJUC, JSON.stringify(Object.fromEntries(Object.keys(f).map(i => [i, f[i].value])))); sacuvano.textContent = 'Nacrt je sačuvan na ovom uređaju.'; } catch { sacuvano.textContent = 'Ovaj preglednik ne dozvoljava čuvanje nacrta.'; } }, 600);
}
function tema() {
  const r = f.tema.value; $$('[data-za]').forEach(e => { e.hidden = e.dataset.za !== r; }); $('.upit-nav a[href="#dio-detalji"]').hidden = !rodj();
  f.napomena.placeholder = rodj() ? 'Npr. šta je uključeno i koliko traje proslava?' : 'Npr. šta da ponesem i obučem?';
}
const osvjezi = () => { tema(); for (const i in PRAVILA) pokazi(i); nacrtaj(); stanje(); if (!Object.keys(PRAVILA).some(i => taknuto.has(i) && PRAVILA[i]())) $('#zbir').textContent = ''; };

obrazac.addEventListener('input', e => { if (D.includes(e.target)) { if (e.target === D[2]) rucno = true; slozi(); if (f.datum.value) taknuto.add('datum'); } osvjezi(); cuvaj(); });
obrazac.addEventListener('focusout', e => { const i = e.target.id; if (D.includes(e.target) && !D.includes(e.relatedTarget) && (D[0].value || D[1].value)) { taknuto.add('datum'); osvjezi(); } if (PRAVILA[i] && (e.target.value || e.target.validity.badInput)) { taknuto.add(i); osvjezi(); } });
f.uzrast.addEventListener('wheel', e => e.target.blur(), { passive: true }); f.djeca.addEventListener('wheel', e => e.target.blur(), { passive: true });

obrazac.addEventListener('submit', e => {
  e.preventDefault(); if (posalji.disabled) return; for (const i in PRAVILA) taknuto.add(i); osvjezi();
  const lose = Object.keys(PRAVILA).filter(i => PRAVILA[i]());
  if (lose.length) { $('#zbir').textContent = lose.length === 1 ? PRAVILA[lose[0]]() : 'Provjerite polja označena crveno.'; (lose[0] === 'datum' ? D[+!!(D[0].value && !D[1].value)] : f[lose[0]]).focus({ preventScroll: true }); f[lose[0]].closest('fieldset').scrollIntoView({ block: 'start' }); return; }
  const v = veze(); $('#gmail').href = v.gmail; location.href = v.mail; // odmah, dok klik još važi
  posalji.disabled = true; posalji.textContent = 'Otvaram vaš mail…'; $('.pismo-red').classList.add('odlazi'); window.Pismo?.savij(1);
  setTimeout(() => { $('#prije').hidden = true; $('#poslije').hidden = false; $('#poslije h3').focus({ preventScroll: true }); posalji.disabled = false; posalji.textContent = 'Pošalji upit'; }, 2000);
  clearTimeout(vrati); vrati = setTimeout(() => { $('.pismo-red').classList.remove('odlazi'); window.Pismo?.savij(0); }, 7000);
});
let vrati; const nazad = () => { clearTimeout(vrati); $('#prije').hidden = false; $('#poslije').hidden = true; $('.pismo-red').classList.remove('odlazi'); window.Pismo?.savij(0); };
$('#uredi').addEventListener('click', () => { nazad(); f.tema.focus({ preventScroll: true }); $('#dio-termin').scrollIntoView(); });

obrisi.addEventListener('click', () => { obrisi.hidden = true; potvrda.hidden = false; $('#obrisi-ne').focus(); });
const zatvori = () => { potvrda.hidden = true; obrisi.hidden = false; };
$('#obrisi-ne').addEventListener('click', () => { zatvori(); obrisi.focus(); });
potvrda.addEventListener('keydown', e => { if (e.key === 'Escape') { zatvori(); obrisi.focus(); } });
$('#obrisi-da').addEventListener('click', () => { const x = f.tema.value; obrazac.reset(); f.tema.value = x; f.datum.value = ''; rucno = false; slozi(); taknuto.clear(); clearTimeout(cek); try { localStorage.removeItem(KLJUC); } catch { } zatvori(); osvjezi(); nazad(); sacuvano.textContent = 'Unos je obrisan.'; f.tema.focus(); });

$$('[data-upit]').forEach(a => a.addEventListener('click', () => { f.tema.value = a.dataset.upit; osvjezi(); nazad(); }));
const nav = $$('.upit-nav a'), po = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) nav.forEach(a => a.hash === '#' + e.target.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); }), { rootMargin: '-30% 0px -60% 0px' }); $$('fieldset').forEach(x => po.observe(x));

try { const s = JSON.parse(localStorage.getItem(KLJUC) || 'null'); if (s) { for (const i in f) if (typeof s[i] === 'string') f[i].value = s[i]; razlozi(); if (f.datum.value) taknuto.add('datum'); sacuvano.textContent = 'Vraćen je vaš sačuvani nacrt.'; } } catch { }
osvjezi();
})();

/* Atomun yapısı: slaytların sahneleri. Yerleri ve sözleri ders/atom.html içinde.
   Çekirdek tablosu gerçektir (hangi proton ve nötron sayısı bir arada durur, hangisi kararlıdır). Atomun levhalar arasındaki yolu hesaplanır: ivme = yük x levhanın gücü / kütle.
   Renkler: kırmızı proton ve artı, mavi elektron ve eksi, gri nötron, mor çekirdeği tutan kuvvet, yeşil ok atomun hızı. Elektronlar yörüngede dönmez: bir belirir bir söner. */
(function () {
  'use strict';
  var A = window.Sunum, R = A.renk, el = A.el, ver = A.ver, $ = A.$, PI = Math.PI, TAU = 2 * PI;
  var NOTR = '#C3CBD8', YESIL = '#57B894', MOR = '#9A7BDB', IZ = '#9AA8C4';
  var resim = function (kok) { return $('.resim svg', kok); }, no = 0;
  function rastgele(t) { return function () { return (t = t * 16807 % 2147483647) / 2147483647; }; }
  function karis(a, b, k) { return a + (b - a) * k; }

  /* ---- elementler: ad, en yaygın çeşidin nötronu, gündelik yeri ---- */
  var EL = { 1: ['Hidrojen', 0, 'Güneş’in çoğu'], 2: ['Helyum', 2, 'uçan balon'], 3: ['Lityum', 4, 'telefon pili'], 4: ['Berilyum', 5, 'uzay teleskobu'], 5: ['Bor', 6, 'bor madeni'], 6: ['Karbon', 6, 'kalem ucu'], 7: ['Azot', 7, 'cips paketi'], 8: ['Oksijen', 8, 'soluduğun hava'], 9: ['Flor', 10, 'diş macunu'], 10: ['Neon', 10, 'ışıklı tabela'], 11: ['Sodyum', 12, 'sofra tuzu'], 12: ['Magnezyum', 12, 'yeşil yaprak'], 13: ['Alüminyum', 14, 'içecek kutusu'], 14: ['Silisyum', 14, 'bilgisayar çipi'], 15: ['Fosfor', 16, 'kibrit kutusu'], 16: ['Kükürt', 16, 'araba lastiği'], 17: ['Klor', 18, 'havuz suyu'], 18: ['Argon', 22, 'ampulün içi'], 19: ['Potasyum', 20, 'muz'], 78: ['Platin'], 79: ['Altın'], 80: ['Cıva'], 81: ['Talyum'], 82: ['Kurşun'] };

  /* ---- çekirdek tablosu. BAG: o protonla bir arada duran nötron sayıları; dışındakiler anında parça salar. KAR: kararlı olanlar; BAG içinde olup KAR içinde olmayan bir süre sonra değişir ---- */
  function say(s) { var L = []; s.split(',').forEach(function (q) { var a = q.split('-').map(Number); for (var i = a[0]; i <= (a.length > 1 ? a[1] : a[0]); i++) L.push(i); }); return L; }
  var BAG = [null, '0-2', '1-2,4,6', '3-6,8', '3,5-8,10', '3,5-10,12,14', '3-14,16', '5-16', '5-16', '8-18,20,22', '7-22', '9-22', '8-22', '9-22', '8-22', '11-22', '11-22', '14-22', '13-22', '16-22'].map(function (s) { return s && say(s); });
  var KAR = [null, '0-1', '1-2', '3-4', '5', '5-6', '6-7', '7-8', '8-10', '10', '10-12', '12', '12-14', '14', '14-16', '16', '16-18,20', '18,20', '18,20,22', '20,22'].map(function (s) { return s && say(s); });
  var TUTAR = [1, 3, 5, 6, 8, 9, 11, 13, 14, 15, 16, 17, 19];                                        // tek başına dururken bir elektron fazla tutabilen elementler
  function bagli(p, n) { return !!BAG[p] && BAG[p].indexOf(n) >= 0; }
  function kararli(p, n) { return !!KAR[p] && KAR[p].indexOf(n) >= 0; }
  function eCok(p) { return p + (TUTAR.indexOf(p) >= 0 ? 1 : 0); }
  /* bir arada durmayan çekirdeğin salacağı ilk parça: p, n ya da a (iki proton iki nötron) */
  function salar(p, n) { return p === 4 && n === 4 ? 'a' : n < BAG[p][0] || (p === 5 && n === 4) ? 'p' : 'n'; }
  function coz(p, n) { var L = [], t; while (!bagli(p, n)) { t = salar(p, n); L.push(t); if (t === 'a') { p -= 2; n -= 2; } else if (t === 'p') p--; else n--; } return { p: p, n: n, at: L }; }
  /* kararsız çekirdeğin dönüşü: 1 nötron protona döner (elektron çıkar), -1 proton nötrona döner */
  function yon(p, n) { if (kararli(p, n)) return 0; if ((n === 19 && (p === 16 || p === 17)) || (n === 21 && p > 17)) return 1; return n > KAR[p][KAR[p].length - 1] ? 1 : -1; }
  function titreme(h) { return !bagli(h.p, h.n) ? 1.7 : kararli(h.p, h.n) ? 0 : 1; }                       // bir arada durmayan daha çok titrer
  function uzaklik(p, n) { var k = 0, y, c; while (!kararli(p, n) && k < 12) { y = yon(p, n); p += y; n -= y; c = coz(p, n); p = c.p; n = c.n; k++; } return k; }
  function sure(p, n) { return [1e9, 1.35, .85, .6, .45][Math.min(4, uzaklik(p, n))]; }                 // kararlıdan uzak olan daha çabuk değişir (gerçekte saniyenin binde birinden milyonlarca yıla kadar)

  /* ---- levhaların arasındaki uçuş: yol 10 birim, levhalar ortadan 3 birim uzakta. x sağa, y aşağı ---- */
  var YOL = 10, YARI = 3, CAP = .6, KUVVET = 4.6, GUC = [0, 1, 2.5], H = 1 / 480;
  /* D bir arada durmayan bir çekirdek ya da fazla elektron da taşıyabilir: Fazlası yolda fırlar */
  function Ucus(D) {
    var U = { x: 0, y: 0, vy: 0, p: D.p, n: D.n, e: D.e, t: 0, son: null, olay: [], iz: [[0, 0]] }, bek = !bagli(D.p, D.n) || D.e > eCok(D.p) ? .4 : kararli(D.p, D.n) ? null : sure(D.p, D.n), art = 0, sayi = 0;
    function olay(t) { var f = Math.max(0, U.e - eCok(U.p)); U.e -= f; U.olay.push({ tur: t, fe: f, t: U.t, x: U.x, y: U.y, p: U.p, n: U.n, e: U.e }); }
    function bozun() {
      var y, t; if (!bagli(U.p, U.n)) { t = salar(U.p, U.n); if (t === 'a') { U.p -= 2; U.n -= 2; } else if (t === 'p') U.p--; else U.n--; olay(t); }
      else if (U.e > eCok(U.p)) { U.e--; olay('e'); }
      else { y = yon(U.p, U.n); if ((U.p === 4 && U.n === 3) || (U.p === 18 && U.n === 19)) { if (!U.e) { bek = null; return; } U.e--; t = 'yut'; } else t = y > 0 ? 'e' : 'b'; U.p += y; U.n -= y; olay(t); }        // yut: çekirdek buluttan bir elektron yakalar
      bek = !bagli(U.p, U.n) || U.e > eCok(U.p) ? .12 : kararli(U.p, U.n) ? null : sure(U.p, U.n);
    }
    function adim() {
      if (U.son) return; var a = KUVVET * GUC[D.guc] * (D.ters ? -1 : 1) * (U.p - U.e) / (U.p + U.n); U.y += U.vy * H + a * H * H / 2; U.vy += a * H; U.x += D.v * H; U.t += H;
      if (++sayi % 12 === 0) U.iz.push([U.x, U.y]); if (bek !== null && (bek -= H) <= 0) bozun();
      if (Math.abs(U.y) >= YARI - CAP) { U.y = (U.y > 0 ? 1 : -1) * (YARI - CAP); U.son = 'levha'; } else if (U.x >= YOL) { U.x = YOL; U.son = 'ekran'; } if (U.son) U.iz.push([U.x, U.y]);
    }
    U.adim = function (dt) { art += dt; while (art >= H) { art -= H; adim(); } }; U.bitir = function () { while (!U.son) adim(); return U; };
    return U;
  }

  /* ---- gündelik resimler: 100 birimlik karenin içinde, ortası (0, 0) ---- */
  var I = R.ink;
  function P(d, f, w) { return '<path d="' + d + '" fill="' + (f || 'none') + '" stroke="' + (w === 0 ? 'none' : I) + '" stroke-width="' + (w || 4) + '" stroke-linejoin="round" stroke-linecap="round"/>'; }
  function Z(d, w, r) { return '<path d="' + d + '" fill="none" stroke="' + (r || I) + '" stroke-width="' + (w || 4) + '" stroke-linejoin="round" stroke-linecap="round"/>'; }
  function C(x, y, r, f, w) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"' + (w === 0 ? '' : ' stroke="' + I + '" stroke-width="' + (w || 4) + '"') + '/>'; }
  function B(x, y, w, h, r, f, k) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '" fill="' + f + '"' + (k === 0 ? '' : ' stroke="' + I + '" stroke-width="' + (k || 4) + '"') + '/>'; }
  function don(a, s, x, y) { return '<g transform="translate(' + (x || 0) + ' ' + (y || 0) + ') rotate(' + a + ')">' + s + '</g>'; }
  function kulce(f, ust, yan) { return P('M-40 26-30-2H20L30 26Z', f) + P('M-30-2-18-18H32L20-2Z', ust) + P('M20-2 32-18 44 10 30 26Z', yan); }
  function altigen(x, y, s, f) { var d = '', i, a; for (i = 0; i < 6; i++) { a = PI / 6 + i * PI / 3; d += (i ? 'L' : 'M') + (x + Math.cos(a) * s).toFixed(1) + ' ' + (y + Math.sin(a) * s).toFixed(1); } return P(d + 'Z', f, 3.4); }
  var TON = { 78: ['#D9E0EA', '#F2F5F9', '#AEB9C9'], 79: ['#FFC93C', '#FFE28F', '#E0A21F'], 81: ['#B3BAC6', '#CDD3DC', '#8E97A6'], 82: ['#8A92A3', '#A9B0BE', '#666E80'] };
  var IK = {
    1: ['#BFE3F5', function () { var s = '', i, a; for (i = 0; i < 8; i++) { a = i * PI / 4; s += 'M' + (Math.cos(a) * 30).toFixed(1) + ' ' + (Math.sin(a) * 30).toFixed(1) + 'L' + (Math.cos(a) * 39).toFixed(1) + ' ' + (Math.sin(a) * 39).toFixed(1); } return Z(s, 5) + C(0, 0, 21, '#FFC93C'); }],
    2: ['#D5EBF8', function () { return Z('M0 20C8 28-7 34 1 45', 3) + P('M-5 24 0 16 5 24Z', '#1F7E73', 3) + P('M0 18C-25 6-28-40 0-40S25 6 0 18Z', '#2A9D8F'); }],
    3: ['#E1EFD8', function () { return B(-20, -40, 40, 80, 8, '#3A4A7A') + B(-13, -31, 26, 58, 2, '#fff', 0) + B(-8, -14, 16, 30, 3, '#fff', 3) + B(-3.5, -20, 7, 5, 1, I, 0) + B(-5, -1, 10, 14, 1, '#57B894', 0); }],
    4: ['#34406E', function () { var s = 13.2, w = s * Math.sqrt(3), t = altigen(0, 0, s, '#FFC93C'), i, a; for (i = 0; i < 6; i++) { a = i * PI / 3; t += altigen(Math.cos(a) * w, Math.sin(a) * w, s, i % 2 ? '#FFC93C' : '#FFE28F'); } return t; }],
    5: ['#F3E6CB', function () { return don(-24, P('M-9 4V-30L0-42 9-30V4Z', '#D8E9E2') + Z('M2 2V-34', 2.6), -14, 30) + don(26, P('M-8 4V-24L0-34 8-24V4Z', '#C4DCD2') + Z('M2 2V-27', 2.6), 16, 30) + P('M-10 34V-10L1-26 12-10V34Z', '#F4FAF6') + Z('M4 32V-18', 2.6) + Z('M-36 35H36', 4.5); }],
    6: ['#FBF1D2', function () { return Z('M-38 30C-26 12-22 40-12 27', 4.5, '#5B6478') + don(-45, P('M0 0 17-8V8Z', '#F0D2A8') + P('M0 0 7-3.300V3.300Z', '#3A4152', 2) + B(17, -8, 36, 16, 0, '#7FB069') + B(53, -8, 9, 16, 2, '#C3CBD8'), -14, 27); }],
    7: ['#D5EBF8', function () { return P('M-27-38-20-33-13-38-6-33 1-38 8-33 15-38 22-33 27-38C20-14 22 14 27 38L22 33 15 38 8 33 1 38-6 33-13 38-20 33-27 38C-20 14-22-14-27-38Z', '#8E6BBF') + '<ellipse cx="0" cy="1" rx="14" ry="10.500" fill="#FFE28F" stroke="' + I + '" stroke-width="3.400" transform="rotate(-18)"/>' + Z('M-6-1Q-2-5 3-3M-3 5Q2 2 7 4', 2.4, '#D9A437'); }],
    8: ['#D3EEEA', function () { return Z('M-44-10C-36-18-30-4-22-11M-44 6C-36-2-30 12-22 5M-42 21C-35 14-30 26-23 20', 4, '#4E9BC4') + C(15, 2, 26, '#E9B48C') + P('M-10-6C-14-34 14-34 22-31 40-26 43-8 41 0 28-1 20-8 16-15 8-8 0-5-10-6Z', '#4A2C22') + C(9, 5, 3, I, 0) + C(26, 5, 3, I, 0) + '<ellipse cx="6" cy="17" rx="4" ry="4.600" fill="' + I + '"/>'; }],
    9: ['#D5EBF8', function () { return don(-32, B(-42, -14, 6, 28, 2, '#C3CBD8') + P('M-36-14 18-10V10L-36 14Z', '#fff') + P('M-26-13.300-8-12V12L-26 13.300Z', '#2A9D8F', 3) + B(18, -8, 12, 16, 3, '#2A9D8F'), 0, 2) + P('M31-24C38-30 42-24 38-20 46-18 42-8 34-12 28-10 25-18 31-24Z', '#fff', 3); }],
    10: ['#33294F', function () { var d = '', i, a, r; for (i = 0; i < 10; i++) { a = -PI / 2 + i * PI / 5; r = i % 2 ? 15 : 34; d += (i ? 'L' : 'M') + (Math.cos(a) * r).toFixed(1) + ' ' + (3 + Math.sin(a) * r).toFixed(1); } return Z(d + 'Z', 8, '#FF6FA0') + Z(d + 'Z', 2.4, '#FFE3EC'); }],
    11: ['#CFE0F2', function () { return don(142, P('M-14 8-18 38H18L14 8Z', '#fff') + P('M-16.400 24-18 38H18L16.400 24Z', '#E9EEF6', 3) + P('M-16 8C-16-12 16-12 16 8Z', '#8C9BB5') + C(-6, 0, 1.900, I, 0) + C(1, -2.500, 1.900, I, 0) + C(7, 1, 1.900, I, 0), 9, -4) + '<g fill="#fff" stroke="' + I + '" stroke-width="2.200"><rect x="-24" y="14" width="6" height="6"/><rect x="-14" y="22" width="6" height="6"/><rect x="-28" y="28" width="6" height="6"/><rect x="-17" y="35" width="6" height="6"/></g>'; }],
    12: ['#EFF5D6', function () { return don(-42, Z('M-44 0H-28', 5, '#4C7A34') + P('M-32 0C-18-27 18-27 38 0 18 27-18 27-32 0Z', '#7CC05F') + Z('M-30 0H28M-14 0-5-11M2 0 12-11M-14 0-5 11M2 0 12 11', 3, '#4C8A3B')); }],
    13: ['#F1DCE5', function () { return P('M-22-29V29C-14 37 14 37 22 29V-29C14-36-14-36-22-29Z', '#D9E0EA') + P('M-22-14Q0-5 22-14V14Q0 23-22 14Z', '#2A9D8F', 3) + '<ellipse cx="0" cy="-29" rx="22" ry="7" fill="#F2F5F9" stroke="' + I + '" stroke-width="4"/><ellipse cx="3" cy="-29" rx="6" ry="2" fill="' + I + '"/>'; }],
    14: ['#CBE7D9', function () { var s = '', i; for (i = -2; i <= 2; i++) s += 'M' + i * 10 + '-26V-37M' + i * 10 + ' 26V37M-26 ' + i * 10 + 'H-37M26 ' + i * 10 + 'H37'; return Z(s, 6.500) + Z(s, 2.600, '#FFC93C') + B(-26, -26, 52, 52, 5, '#3A4152') + B(-12, -12, 24, 24, 3, '#7F8AA3', 3); }],
    15: ['#DCE6EE', function () { return P('M-34 2H22V30H-34Z', '#F6E3B4') + P('M-34 2-22-12H34L22 2Z', '#FFF3D0') + P('M22 2 34-12V16L22 30Z', '#7A4B3A') + don(-58, Z('M0 0H34', 8) + Z('M0 0H34', 3.400, '#E8C48E') + '<ellipse cx="36" cy="0" rx="7" ry="5" fill="#A8475A" stroke="' + I + '" stroke-width="3"/>', -14, 4); }],
    16: ['#E8E3D8', function () { var s = '', i, a; for (i = 0; i < 16; i++) { a = i * TAU / 16; s += 'M' + (Math.cos(a) * 33).toFixed(1) + ' ' + (Math.sin(a) * 33).toFixed(1) + 'L' + (Math.cos(a) * 38).toFixed(1) + ' ' + (Math.sin(a) * 38).toFixed(1); } return Z(s, 7.500) + C(0, 0, 34, '#4A5163') + C(0, 0, 19, '#D9E0EA') + C(0, 0, 5, '#8C9BB5', 3) + [0, 1, 2, 3, 4].map(function (k) { var a = -PI / 2 + k * TAU / 5; return C((Math.cos(a) * 12).toFixed(1), (Math.sin(a) * 12).toFixed(1), 2.400, I, 0); }).join(''); }],
    17: ['#A9DDF0', function () { return Z('M-40 14C-33 7-27 7-20 14S-7 21 0 14 13 7 20 14 33 21 40 14M-40 32C-33 25-27 25-20 32S-7 39 0 32 13 25 20 32 33 39 40 32', 4.500, '#fff') + ['M-10 24V-24C-10-38-28-38-28-24', 'M16 24V-24C16-38-2-38-2-24'].map(function (d) { return Z(d, 10); }).join('') + Z('M-10-12H16M-10 6H16', 9) + Z('M-10-12H16M-10 6H16', 3.600, '#D9E0EA') + ['M-10 24V-24C-10-38-28-38-28-24', 'M16 24V-24C16-38-2-38-2-24'].map(function (d) { return Z(d, 4.200, '#D9E0EA'); }).join(''); }],
    18: ['#3F4B7A', function () { return P('M-11 18C-11 6-27 2-27-14-27-30-14-39 0-39S27-30 27-14C27 2 11 6 11 18Z', '#FFE9A6') + Z('M-6 16-9-6-3-12 3-6 9-12 9-6 6 16', 3, '#C98A2B') + B(-11, 18, 22, 18, 3, '#C3CBD8') + Z('M-11 27H11', 3); }],
    19: ['#DDF0D6', function () { return P('M-30-22C-26 8-2 22 28 12 33 10 38 14 35 19 14 42-34 28-39-16-40-23-31-28-30-22Z', '#FFDB5C') + P('M-39-18C-41-27-36-34-31-34L-29-22Z', '#7A5B34', 3) + Z('M-32-10C-24 14 2 26 26 20', 2.800, '#D9A437'); }],
    80: ['#DDE3F0', function () { return P('M-30 22C-36 10-20 4-10 8-2-4 18 0 22 10 36 8 38 24 26 27 10 33-22 32-30 22Z', '#D9E0EA') + C(-20, -14, 8, '#D9E0EA') + C(8, -20, 11, '#D9E0EA') + C(29, -6, 5.500, '#D9E0EA', 3.400) + Z('M-20 17Q-14 13-8 16M3-24Q5-27 9-27', 3, '#fff'); }]
  };
  [78, 79, 81, 82].forEach(function (z) { IK[z] = [z === 79 ? '#4A5C94' : z === 78 ? '#6E7FA8' : '#E3E8F1', function () { return kulce.apply(null, TON[z]); }]; });
  /* resmi (x, y) ortasına, b genişliğinde çizer */
  function ikon(ust, Z, x, y, b) { var g = el('g', { transform: 'translate(' + x + ' ' + y + ') scale(' + b / 100 + ')' }, ust); g.innerHTML = '<rect x="-50" y="-50" width="100" height="100" rx="14" fill="' + IK[Z][0] + '"/>' + IK[Z][1](); return g; }

  /* ---- tanecikler: p proton, n nötron, e elektron, b artı yüklü elektron (pozitron), a iki proton iki nötron ---- */
  function isaret(g, r, arti, renk) { el('path', { d: 'M' + -r + ' 0H' + r + (arti ? 'M0 ' + -r + 'V' + r : ''), stroke: renk || '#fff', 'stroke-width': r * .56, 'stroke-linecap': 'round', fill: 'none' }, g); }
  function top(ust, t, r) {
    var g = el('g', {}, ust), w = Math.max(1.1, r * .17); if (t === 'a') { [['n', -.8, -.5], ['p', .8, -.62], ['p', -.62, .8], ['n', .74, .72]].forEach(function (q) { ver(top(g, q[0], r), { transform: 'translate(' + q[1] * r + ' ' + q[2] * r + ')' }); }); return g; }
    el('circle', { r: r - w / 2, fill: t === 'n' ? NOTR : t === 'e' ? R.mavi : R.kirmizi, stroke: I, 'stroke-width': w }, g); if (t !== 'n') isaret(g, r * .42, t !== 'e'); return g;
  }
  function yerKoy(g, x, y, k) { g.setAttribute('transform', 'translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ')' + (k === undefined || k === 1 ? '' : ' scale(' + k.toFixed(4) + ')')); }

  /* bir yerden bir yere giden şeyler. o.sol: giderken söner, o.gel: belirerek gelir, o.bitti: varınca */
  function Ucan(ust) {
    var L = []; function ciz(q) { var k = A.yumusak(q.t / q.s); yerKoy(q.e, karis(q.a[0], q.b[0], k), karis(q.a[1], q.b[1], k)); if (q.o.sol) q.e.style.opacity = 1 - A.sinir((q.t / q.s - .45) / .55, 0, 1); if (q.o.gel) q.e.style.opacity = A.sinir(q.t / q.s * 4, 0, 1); }
    return { ust: ust, L: L, ekle: function (e, a, b, s, o) { var q = { e: e, a: a, b: b, s: s, t: 0, o: o || {} }; L.push(q); ciz(q); return q; },
      kare: function (dt) { for (var i = L.length - 1; i >= 0; i--) { var q = L[i]; q.t += dt; if (q.t >= q.s) { L.splice(i, 1); if (!q.o.kal) q.e.remove(); if (q.o.bitti) q.o.bitti(); } else ciz(q); } },
      bosalt: function () { L.splice(0).forEach(function (q) { q.e.remove(); }); } };
  }

  /* bulut: ortası koyu, kenarı kaybolan mavi; kenar çizgisi yoktur */
  function bulut(g, r, koyu) { var k = 'blt' + (++no), q = el('radialGradient', { id: k }, g); [[0, koyu || .5], [.45, (koyu || .5) * .62], [.8, (koyu || .5) * .22], [1, 0]].forEach(function (s) { el('stop', { offset: s[0], 'stop-color': R.mavi, 'stop-opacity': s[1] }, q); }); return el('circle', { r: r, fill: 'url(#' + k + ')' }, g); }

  /* ---- atom: tek tek duran proton ve nötronlar merkeze çekilir, birbirinin içine giremez, yerleşince durur (üç boyutlu; birim: tanecik yarıçapı). Elektronlar bulutun içinde belirip söner.
     o: { r: bulutun yarıçapı, t: tanecik yarıçapı, e: elektron yarıçapı, ucan }. Yerler üstteki kümenin birimiyledir ---- */
  function Atom(ust, o) {
    var S = { g: el('g', {}, ust), x: 0, y: 0, k: 1, r: o.r, p: 0, n: 0, e: 0, L: [], E: [], titre: 0, dur: false, ham: null, oldu: null }, bek = [], uyku = 0, tit = 0, t = 0, yog = 0, sira = '', dondu = false, art = 0, boyu = 0, rn = rastgele(o.tohum || 77), uc = o.ucan;
    var bul = bulut(S.g, o.r), ek = el('g', {}, S.g), sal = A.cizgi(S.g, '', Math.max(1.6, o.t * .26), I), cek = el('g', {}, S.g); sal.style.opacity = 0; bul.style.opacity = 0;
    function yeniTop(b) { if (b.el) b.el.remove(); b.el = top(cek, b.t, o.t); sira = ''; }
    function topKoy(ty, x, y, z) { var b = { t: ty, x: x, y: y, z: z, vx: 0, vy: 0, vz: 0, f: rn() * TAU }; yeniTop(b); S.L.push(b); uyku = 0; return b; }
    function elek(sn) { var q = Math.pow(rn(), .8), a = rn() * TAU, ic = o.t * 4.6, d = ic + (o.r * .86 - ic) * q; return { x: Math.cos(a) * d, y: Math.sin(a) * d, t: sn, s: 2 + rn() * 1.8 }; }
    function elekKoy(sn) { var b = elek(sn); b.el = top(ek, 'e', o.e || o.t * .62); b.el.style.opacity = 0; S.E.push(b); }
    function adim(h) {
      var L = S.L, n = L.length, i, j, it, b, q, c = Math.exp(-13 * h), en = 0, kz = 55 * A.sinir(30 / (n || 1), 1, 7), cz = Math.exp(-(kz > 60 ? 2 * Math.sqrt(kz) * .9 : 13) * h);          // hafif çekirdek yassı durur ki her tanesi sayılabilsin
      for (i = 0; i < n; i++) { b = L[i]; b.a = b.x; b.b = b.y; b.c = b.z; b.vx = (b.vx - 55 * b.x * h) * c; b.vy = (b.vy - 55 * b.y * h) * c; b.vz = (b.vz - kz * b.z * h) * cz; b.x += b.vx * h; b.y += b.vy * h; b.z += b.vz * h; }
      for (it = 0; it < 6; it++) for (i = 0; i < n; i++) for (j = 0; j < i; j++) { b = L[i]; q = L[j]; var dx = b.x - q.x, dy = b.y - q.y, dz = b.z - q.z, d = dx * dx + dy * dy + dz * dz, m = b.t === 'p' && q.t === 'p' ? 2.1 : 2; if (d >= m * m) continue; d = Math.sqrt(d); if (d < 1e-3) { dx = .01 + .003 * i; dy = .013; dz = .007 + .002 * j; d = Math.hypot(dx, dy, dz); } var k = (m - d) / d * .5; b.x += dx * k; b.y += dy * k; b.z += dz * k; q.x -= dx * k; q.y -= dy * k; q.z -= dz * k; }
      for (i = 0; i < n; i++) { b = L[i]; b.vx = (b.x - b.a) / h; b.vy = (b.y - b.b) / h; b.vz = (b.z - b.c) / h; en = Math.max(en, Math.abs(b.vx), Math.abs(b.vy), Math.abs(b.vz)); } if (en > 70) for (i = 0; i < n; i++) { b = L[i]; c = Math.min(1, 70 / (Math.hypot(b.vx, b.vy, b.vz) || 1)); b.vx *= c; b.vy *= c; b.vz *= c; } uyku = en < .12 ? uyku + h : 0;
    }
    function ciz() {
      if (uyku < .3 || tit || !sira || !dondu) { S.L.forEach(function (b) { var u = tit * .17; yerKoy(b.el, (b.x + Math.sin(t * 31 + b.f) * u) * o.t, (b.y + Math.sin(t * 27 + b.f * 2.3) * u) * o.t); });
      var y = S.L.map(function (b, i) { return i; }).sort(function (a, b) { return S.L[a].z - S.L[b].z; }), s = y.join(); if (s !== sira) { sira = s; y.forEach(function (i) { cek.appendChild(S.L[i].el); }); } dondu = uyku >= .3 && !tit; }
      S.E.forEach(function (b) { yerKoy(b.el, b.x, b.y); b.el.style.opacity = A.az ? .85 : Math.sin(PI * A.sinir(b.t, 0, 1)); }); bul.style.opacity = yog; sal.style.opacity = Math.min(1, tit);
      if (tit > .01) { var m = Math.pow(S.L.length, 1 / 3) * 1.12 + .35, d = ''; m = boyu = boyu ? karis(boyu, m, .12) : m; [1.25, 1.75].forEach(function (k) { var q = (m + k) * o.t, a = .42; [-1, 1].forEach(function (y) { d += 'M' + (y * q * Math.cos(a)).toFixed(1) + ' ' + (-q * Math.sin(a)).toFixed(1) + 'A' + q.toFixed(1) + ' ' + q.toFixed(1) + ' 0 0 ' + (y > 0 ? 1 : 0) + ' ' + (y * q * Math.cos(a)).toFixed(1) + ' ' + (q * Math.sin(a)).toFixed(1); }); }); ver(sal, { d: d }); }
    }
    S.yer = function (x, y, k) { S.x = x; S.y = y; S.k = k === undefined ? S.k : k; yerKoy(S.g, x, y, S.k); };
    S.kare = function (dt) {
      t += dt; if (!S.dur) bek.slice().forEach(function (q) { if (bek.indexOf(q) < 0) return; q.t -= dt; if (q.t <= 0) { bek.splice(bek.indexOf(q), 1); q.f(true); if (S.ham) { azalt(S.ham, q.ty, -1); if (!bek.length) S.ham = null; if (S.oldu) S.oldu(); } } });
      art = Math.min(.05, art + dt); while (art >= 1 / 120) { if (uyku < .3) adim(1 / 120); art -= 1 / 120; }
      tit += ((S.L.length ? S.titre : 0) - tit) * (1 - Math.exp(-dt * 6)); if (tit < .004) tit = 0; if (A.az && tit) { tit = S.titre; t = 0; } yog += ((S.E.length ? .5 + .5 * Math.min(1, S.E.length / 9) : 0) - yog) * (1 - Math.exp(-dt * 4));
      S.E.forEach(function (b) { if (A.az) return; b.t += dt / b.s; if (b.t > 1) { var y = elek(0); b.x = y.x; b.y = y.y; b.s = y.s; b.t = 0; } }); ciz();
    };
    function azalt(o, ty, s) { if (ty === 'a') { o.p += 2 * s; o.n += 2 * s; } else o[ty] += s; }
    /* bekleyen ayrılıkları geri alır */
    S.vazgec = function () { bek.splice(0).forEach(function (q) { azalt(S, q.ty, 1); }); S.ham = null; };
    function mutlak(x, y) { return [S.x + x * S.k, S.y + y * S.k]; }
    /* ekle: a noktasından gelir. Sayılar (S.p, S.n, S.e) hemen değişir, tanecik yolda olabilir */
    S.ekle = function (ty, a) {
      if (ty === 'e') { S.e++; if (!a) elekKoy(rn()); else { var y = elek(0), h = mutlak(y.x, y.y); uc.ekle(top(uc.ust, 'e', (o.e || o.t * .62) * S.k), a, h, .7, { gel: true, bitti: function () { if (S.E.length < S.e + bek.filter(function (q) { return q.ty === 'e'; }).length) { elekKoy(.5); var b = S.E[S.E.length - 1]; b.x = y.x; b.y = y.y; } } }); } return; }
      S[ty]++; if (a) topKoy(ty, (a[0] - S.x) / S.k / o.t, (a[1] - S.y) / S.k / o.t, 5); else topKoy(ty, rn() * 5 - 2.5, rn() * 5 - 2.5, rn() * 5 - 2.5);
    };
    /* at: bir parça s saniye sonra yön doğrultusunda gider ve söner */
    S.at = function (ty, s, yn, uzak) {
      azalt(S, ty, -1);
      function f(goster) {
        if (ty === 'e') { var b = S.E.slice().sort(function (a, b) { return Math.abs(a.t - .5) - Math.abs(b.t - .5); })[0]; if (!b) return; S.E.splice(S.E.indexOf(b), 1); b.el.remove(); if (goster) git('e', b.x, b.y, (o.e || o.t * .62)); return; }
        (ty === 'a' ? ['p', 'p', 'n', 'n'] : [ty]).forEach(function (u) { var en = -1e9, s2 = null; S.L.forEach(function (b) { if (b.t !== u) return; var d = Math.hypot(b.x, b.y) + b.z * .6; if (d > en) { en = d; s2 = b; } }); if (!s2) return; S.L.splice(S.L.indexOf(s2), 1); s2.el.remove(); sira = ''; uyku = 0; if (goster && ty !== 'a') git(u, s2.x * o.t, s2.y * o.t, o.t); }); if (goster && ty === 'a') git('a', 0, 0, o.t);
      }
      function git(u, x, y, r) { var a = mutlak(x, y), q = yn === undefined ? Math.atan2(y, x || .01) : yn; if (yn === undefined && Math.hypot(x, y) < o.t * .5) q = -.7 + rn(); var L = (uzak || o.r * 1.5) * S.k; uc.ekle(top(uc.ust, u, r * S.k * (S.k < .6 ? 1.6 : 1)), a, [a[0] + Math.cos(q) * L, a[1] + Math.sin(q) * L], .9, { sol: true }); }
      if (s) bek.push({ t: s, f: f, ty: ty }); else f(true);
    };
    /* sayıları istenen yere hemen getirir: nötron protona dönebilir, fazlası gider, eksiği gelir */
    S.esitle = function (p, n, e, zorla) {
      if (!zorla && S.p === p && S.n === n && S.e === e) return; bek.splice(0).forEach(function (q) { q.f(false); }); S.ham = null;
      function cevir(a, b) { var c = S.L.filter(function (q) { return q.t === a; }).sort(function (x, y) { return y.z - x.z; })[0]; if (!c) return false; c.t = b; yeniTop(c); S[a]--; S[b]++; uyku = 0; return true; }
      S.p = S.L.filter(function (b) { return b.t === 'p'; }).length; S.n = S.L.length - S.p; S.e = S.E.length;
      while (S.p < p && S.n > n) cevir('n', 'p'); while (S.p > p && S.n < n) cevir('p', 'n');
      [['p', p], ['n', n], ['e', e]].forEach(function (q) { while (S[q[0]] < q[1]) S.ekle(q[0]); while (S[q[0]] > q[1]) { var u = uc, z = q[0]; uc = { ekle: function (g) { g.remove(); }, ust: u.ust }; S.at(z, 0); uc = u; } });
    };
    S.kur = function (p, n, e) { S.esitle(p, n, e, true); for (var i = 0; i < 260; i++) adim(1 / 120); yog = S.E.length ? .5 + .5 * Math.min(1, S.E.length / 9) : 0; tit = S.titre ? tit : 0; ciz(); return S; };
    S.boy = function () { var m = 0; S.L.forEach(function (b) { m = Math.max(m, Math.hypot(b.x, b.y) + 1); }); return m * o.t; };
    S.bekleyen = function () { return bek.length; }; S.yaricap = o.t;
    return S;
  }

  /* ---- ağır atom: çekirdeği hazır dizilir (önceden hesaplanmış, birbirine değen 208 top), içi kıpırdamaz. Yalnız önde görünenler çizilir. Bulut noktaları kümeler hâlinde belirip söner ---- */
  var PAKET = '1,-9,5,-6,10,-4,11,2,-9,-7,-8,-13,-1,8,15,18,9,8,-16,-5,15,10,-18,-11,21,-11,4,5,24,4,-5,8,-24,-6,-25,-3,-22,-13,-2,-26,6,-1,8,-6,-26,12,-15,21,2,25,-15,20,20,-8,-6,-23,17,-19,14,17,-2,-6,30,-14,27,3,-24,0,-19,11,-28,5,-19,19,-15,31,3,-6,16,3,27,14,13,-26,13,23,22,-6,28,20,-21,-20,-20,-10,-8,-33,-2,-25,-25,30,-17,-13,32,-1,18,-1,13,35,28,-2,-26,-35,1,16,-20,3,33,-31,-18,16,-18,-17,32,-22,-33,7,36,18,7,22,34,6,19,-23,-28,29,-25,15,4,42,-4,20,-35,-12,-3,-41,8,-8,26,-32,-36,21,8,-13,38,-14,2,-41,-11,41,-13,4,-42,-11,2,-21,11,-36,2,-24,36,-18,-38,-13,12,-36,24,-2,10,-43,-43,5,-10,-39,-12,-18,32,17,27,-34,-28,-7,-18,23,35,-25,33,19,29,-15,32,-31,33,-7,12,-8,43,38,14,-21,25,29,-25,5,-17,-42,9,42,18,-9,44,10,15,0,-44,-36,17,-25,-29,-10,-35,18,18,41,37,30,-8,-6,-1,48,45,-4,-17,-36,17,28,7,42,-24,11,28,-39,-7,-40,28,37,-32,-2,5,32,37,-17,-26,-40,-36,-9,33,29,13,-39,23,-45,5,-26,33,-28,23,44,-12,30,2,41,-26,-35,27,10,-40,-31,51,2,11,51,13,-5,-51,8,8,30,-13,-42,-16,-2,-51,-10,-42,-31,47,-14,23,25,35,33,38,34,18,42,-21,-28,-34,-30,-31,-49,24,-7,20,-31,41,-51,-11,19,-46,-29,9,-46,1,-32,-12,-22,50,-6,47,30,-13,-55,-2,-25,-7,50,47,5,30,3,15,54,-19,-51,17,-27,50,2,8,-56,1,17,54,4,-9,56,-6,-21,12,52,44,0,-37,-32,-47,-2,29,-40,-29,53,-21,-10,31,-43,24,-42,40,10,52,20,19,19,-31,-46,-1,-36,-47,2,-1,-59,-44,-27,29,-54,-23,-9,15,17,-55,48,-32,15,15,-55,-18,-39,7,45,-31,-25,44,-35,4,-48,37,47,2,-9,53,-26,-35,23,-43,-10,30,51,-2,27,-54,-1,43,-42,8,-24,55,-53,7,28,0,-57,20,-27,51,-18,-8,-20,-57,-58,-6,-17,-20,17,-55,9,59,-14,-52,25,19,27,50,21,33,-50,-11,-23,42,38,28,-16,52,-19,35,-46,42,28,-35,2,-41,46,-45,34,-23,42,-30,34,-5,-58,-20,-23,53,21,61,-3,-5,-61,-9,2,17,-15,-58,1,60,15,22,45,-37,52,33,4,21,8,58,-29,-49,-25,-39,-46,16,-18,-40,44,-41,37,30,39,43,-23,60,-18,9,57,9,-25,7,-5,62,13,51,35,45,-11,43,-34,26,46,47,-38,-19,-28,-18,-54,32,2,-55,-45,-41,-18,54,28,-19,-56,16,-25,28,30,-49,-52,-23,-29,14,-52,34,45,29,35,35,19,50,-63,10,-7,18,34,52,19,-60,17,42,-50,7,-44,47,-8,-46,-14,-46,-25,-43,-44,38,-31,-45,-13,-9,65,60,-11,-29,-55,-10,39'.split(',').map(Number);
  /* her karede değişen küçük şeyler için resmin üstünde ikinci bir kat: Alttaki yüzlerce top yeniden boyanmaz */
  function ikinciKat(svg) { var k = $('.ikinci', svg.parentNode); if (!k) { k = el('svg', { 'class': 'ikinci', 'aria-hidden': 'true' }, svg.parentNode); k.style.pointerEvents = 'none'; k.style.willChange = 'transform'; } k.textContent = ''; ver(k, { viewBox: svg.getAttribute('viewBox') }); return k; }
  function Agir(ust, o) {
    var S = { g: el('g', {}, ust), x: 0, y: 0, k: 1, r: o.r }, rn = rastgele(o.tohum || 211), N = o.p + o.n, T = [], i, j, t, L = [], P2 = []; bulut(S.g, o.r, .62); var ek = el('g', {}, o.ust2 || S.g), cek = el('g', {}, S.g);
    for (i = 0; i < N; i++) T.push(i < o.p ? 'p' : 'n'); for (i = N - 1; i > 0; i--) { j = Math.floor(rn() * (i + 1)); t = T[i]; T[i] = T[j]; T[j] = t; }
    for (i = 0; i < N; i++) L.push({ t: T[i], x: PAKET[i * 3] / 10, y: PAKET[i * 3 + 1] / 10, z: PAKET[i * 3 + 2] / 10 });
    S.L = L = L.filter(function (b) { var ort = 0; L.forEach(function (c) { if (c.z > b.z && Math.hypot(c.x - b.x, c.y - b.y) < 1.15) ort++; }); return ort < 2 && b.z > -3.5; }).sort(function (a, b) { return a.z - b.z; }); L.forEach(function (b) { b.el = top(cek, b.t, o.t); yerKoy(b.el, b.x * o.t, b.y * o.t); });
    function serp(q) { var d = '', i; for (i = 0; i < 8; i++) { var a = rn() * TAU, u = o.t * 7.6 + (o.r * .9 - o.t * 7.6) * Math.pow(rn(), .9); d += 'M' + (Math.cos(a) * u).toFixed(1) + ' ' + (Math.sin(a) * u).toFixed(1) + 'h.01'; } ver(q.el, { d: d }); }
    for (i = 0; i < 9; i++) { var q = { el: A.cizgi(ek, '', o.e || o.t * .9, R.mavi), t: i / 9, s: 2.6 + rn() }; serp(q); P2.push(q); }
    S.yer = function (x, y) { S.x = x; S.y = y; yerKoy(S.g, x, y); if (o.ust2) yerKoy(ek, x, y); };
    S.kare = function (dt) { P2.forEach(function (q) { if (!A.az) { q.t += dt / q.s; if (q.t > 1) { q.t = 0; serp(q); } } q.el.style.opacity = A.az ? .8 : Math.sin(PI * q.t) * .95; }); };
    /* t türünden, önü açık, istenen yana en yakın topu verir ve çizimden çıkarır */
    S.al = function (t, ux, uy) { var en = -1e9, s = null; L.forEach(function (b) { if (b.t !== t || b.gitti || b.z < 0) return; var p = b.x * ux + b.y * uy - Math.abs(b.x * uy - b.y * ux) * .8 - Math.max(0, Math.hypot(b.x, b.y) - 6) * 2 + b.z * .15; if (p > en) { en = p; s = b; } }); if (!s) return [S.x, S.y]; s.gitti = true; s.el.style.display = 'none'; return [S.x + s.x * o.t, S.y + s.y * o.t]; };
    S.doldur = function () { L.forEach(function (b) { b.gitti = false; b.el.style.display = ''; }); };
    S.kare(0); return S;
  }

  /* ---- element kartı: resim, ad, gündelik yeri; element değişince döner. dik: resim üstte. K.yaz(Z, hemen) ---- */
  function Kart(ust, o) {
    var g = el('g', {}, ust), ic = el('g', {}, g), K = { g: g, Z: 0, gor: 0 }, u = 1, w = o.w, h = o.h, b = o.b, cx = w / 2, cy = h / 2;
    function ciz() {
      ic.textContent = ''; A.kutu(ic, 0, 0, w, h, Math.min(w, h) * .09, '#fff', o.k || 4); var e = EL[K.gor];
      if (o.dik) { var r = Math.min(w - 24, h - b * (e[2] ? 3.1 : 1.9) - 12); ikon(ic, K.gor, cx, 12 + r / 2, r); A.yazi(ic, cx, h - b * (e[2] ? 1.62 : .62), e[0], { b: b * 1.15, k: 700 }); if (e[2]) A.yazi(ic, cx, h - b * .5, e[2], { b: b * .96 }); }
      else { var q = h - 12; ikon(ic, K.gor, 6 + q / 2, cy, q); A.yazi(ic, 6 + q + b * .55, cy - b * .16, e[0], { b: b * 1.12, k: 700, yer: 'start' }); if (e[2]) A.yazi(ic, 6 + q + b * .55, cy + b * 1.02, e[2], { b: b, yer: 'start' }); }
    }
    K.yaz = function (Z, hemen) { if (Z === K.Z) return; K.Z = Z; if (hemen || A.az || !K.gor) { u = 1; K.gor = Z; ciz(); don(); } else u = 0; };
    function don() { var k = u < 1 ? Math.max(.02, Math.abs(Math.cos(PI * u))) : 1; ver(ic, { transform: 'translate(' + cx * (1 - k) + ' 0) scale(' + k + ' 1)' }); A.$$('text', ic).forEach(function (t) { t.style.visibility = k < .93 ? 'hidden' : ''; }); }
    K.kare = function (dt) { if (u >= 1) return; u = Math.min(1, u + dt * 3); if (u >= .5 && K.gor !== K.Z) { K.gor = K.Z; ciz(); } don(); };
    K.yer = function (x, y) { ver(g, { transform: 'translate(' + x + ' ' + y + ')' }); }; if (o.x !== undefined) K.yer(o.x, o.y); return K;
  }

  /* ---- artı eksi düğmeleri ve ortalarında sayılan tanecik. o: { tur, ad, b, ara, dikey, bas(±1) }. Dönen: { g, yaz(sayı, eksi olur mu, artı olur mu), top } ---- */
  var ADLAR = { p: 'proton', n: 'nötron', e: 'elektron' }, BUYUK = { p: 'Proton', n: 'Nötron', e: 'Elektron' };
  function Tepsi(ust, x, y, o) {
    var g = el('g', { transform: 'translate(' + x + ' ' + y + ')' }, ust), b = o.b, w = o.w || b * 1.9, D = {}, rt = o.r || b * .62, yy = o.yigin ? -b * 1.12 : o.adli === false ? 0 : -b * .5;
    [-1, 1].forEach(function (s) { var d = D[s] = A.dugme(g, o.dikey ? 0 : s * o.ara, o.dikey ? -s * o.ara : o.yigin ? b * .62 : 0, '', function () { if (!d.kapali) o.bas(s, t.topYer); }, { b: b, w: w }); isaret(d.g, b * .36, s > 0, I); d.g.lastChild.setAttribute('stroke-width', b * .19); d.g.setAttribute('aria-label', BUYUK[o.tur] + (s > 0 ? ' ekle' : ' çıkar')); });
    var tp = el('g', { transform: 'translate(' + -b * .72 + ' ' + yy + ')' }, g); top(tp, o.tur, rt); var sy = A.yazi(g, b * .32, yy + b * .36, '', { b: b * 1.06, k: 700, yer: 'start' }); if (o.adli !== false) A.yazi(g, 0, Math.max(b * 1.12, yy + rt + b * .92), ADLAR[o.tur], { b: o.yazi || b });
    var t = { g: g, tur: o.tur, top: tp, topYer: [x - b * .72, y + yy], salla: function (k) { yerKoy(tp, -b * .72, yy - k * b * .2, 1 + k * .2); }, yaz: function (n, az, cok) { sy.textContent = n; [[-1, az], [1, cok]].forEach(function (q) { var d = D[q[0]]; d.kapali = q[1] === false; d.g.style.opacity = d.kapali ? .3 : 1; }); } }; return t;
  }

  /* bir tanecik ekler (s: 1) ya da çıkarır (-1). Çekirdek bir arada durmuyorsa titrer, BEKLE saniye sonra parça salar; elektronun fazlası da tutunmaz. O arada başka bir tanecik eklenirse birlikte tutunabilirler
     (gerçekte de helyuma tek proton ya da tek nötron eklenemez, ikisi birlikte lityum olur). at.ham: o anda elde duran, daha dağılmamış hâl. D hep olabilecek bir atomu anlatır.
     tur 'ad': elementi yalnız proton düğmesi değiştirir, tutunmayacak şey hiç eklenmez (5. ekran); tur 'p': proton sayısını değiştirecek hamle yapılmaz (11. ekran) */
  var BEKLE = 5, BEKLE_E = 1.6, COK = { p: 18, n: 22, e: 24 };
  function olur(D, at, k, s, tur) {
    var h = at.ham || D, v = h[k] + s, y = { p: h.p, n: h.n }, c; if (v < (k === 'p' ? 1 : 0) || v > COK[k]) return false; if (!tur) return true; if (k === 'e') return tur !== 'ad' || s < 0 || v <= eCok(h.p);
    y[k] = v; c = coz(y.p, y.n); return tur === 'p' ? c.p === h.p : c.p === y.p && (c.p !== h.p || c.n !== h.n);
  }
  function degistir(D, at, k, s, yer, tur) {
    if (!olur(D, at, k, s, tur)) return; var h = at.ham || { p: D.p, n: D.n, e: D.e }, w = tur === 'ad' ? .5 : BEKLE, c, e, i; at.vazgec(); h[k] += s; if (s > 0) at.ekle(k, yer); else at.at(k, 0);
    c = coz(h.p, h.n); e = Math.min(h.e, eCok(c.p)); at.ham = c.at.length || e < h.e ? h : null; c.at.forEach(function (t, i) { at.at(t, w + .22 * i); }); for (i = 0; i < h.e - e; i++) at.at('e', (c.at.length ? w + .15 : Math.min(w, BEKLE_E)) + .1 * i);
    D.p = c.p; D.n = c.n; D.e = e;
  }
  /* tepsinin sayıları (gor: yoldaki atom) ve düğmelerin sönüklüğü */
  function sinirYaz(L, D, at, tur, gor) { var h = gor || at.ham || D; L.forEach(function (t) { var k = t.tur; t.yaz(h[k], olur(D, at, k, -1, tur), olur(D, at, k, 1, tur)); }); }

  /* fazla yük: bulutun kenarında kalın bir artı ya da eksi, birden çoksa yanında kaç tane olduğu. Yuvarlak değildir ki fazladan bir proton ya da elektron sanılmasın */
  function Yuk(ust, b) {
    var g = el('g', { 'stroke-linejoin': 'round' }, ust), son = null; return { g: g, yaz: function (q) {
      if (q === son) return; son = q; g.textContent = ''; if (!q) return; var r = b * .74, u = b * .25, f = q > 0 ? R.kirmizi : R.mavi, w = b * .15; el('path', { d: q > 0 ? 'M' + -u + ' ' + -r + 'H' + u + 'V' + -u + 'H' + r + 'V' + u + 'H' + u + 'V' + r + 'H' + -u + 'V' + u + 'H' + -r + 'V' + -u + 'H' + -u + 'Z' : 'M' + -r + ' ' + -u + 'H' + r + 'V' + u + 'H' + -r + 'Z', fill: f, stroke: I, 'stroke-width': w }, g);
      if (Math.abs(q) > 1) { var t = A.yazi(g, r + b * .2, b * .56, String(Math.abs(q)), { b: b * 1.55, k: 700, renk: f, yer: 'start' }); ver(t, { stroke: '#fff', 'stroke-width': w * 1.6, 'paint-order': 'stroke' }); }
    } };
  }

  /* iki levha ve sondaki ekran. (x0, x1) levhaların uçları, y ortası, h yarı aralık, k kalınlık. guc 0, 1, 2; ters: eksi üstte */
  function levhaCiz(g, x0, x1, y, h, k, guc, ters) {
    g.textContent = ''; [-1, 1].forEach(function (s) { var art = (s < 0) !== !!ters, Y = y + s * (h + k / 2), n = guc ? [0, 5, 13][guc] : 0, i; A.kutu(g, x0, Y - k / 2, x1 - x0, k, k * .3, !guc ? '#D3DBE8' : art ? R.kirmizi : R.mavi, Math.max(2, k * .15)); for (i = 0; i < n; i++) { var q = el('g', { transform: 'translate(' + (x0 + (x1 - x0) * (i + .5) / n) + ' ' + Y + ')' }, g); isaret(q, k * .24, art); } });
  }

  /* ---- 1. Kapak ve kapanış: büyüteç altının, kalemin ve balonun üstünde gezer, içinde o şeyin atomu görünür ---- */
  function buyutec(ust, r) { var g = el('g', {}, ust), s = el('g', { transform: 'rotate(38)' }, g); A.kutu(s, r - 2, -11, 26, 22, 4, '#8C9BB5', 5); A.kutu(s, r + 22, -16, r * .7, 32, 14, '#C08A55', 6); el('circle', { r: r, fill: '#fff', stroke: I, 'stroke-width': 13 }, g); return g; }
  function esya(ust, Z, x, y, b) {
    var g = el('g', { transform: 'translate(' + x + ' ' + y + ') scale(' + b / 100 + ')' }, ust);
    if (Z === 79) g.innerHTML = '<g transform="translate(-30 -26)">' + kulce.apply(null, TON[79]) + '</g><g transform="translate(34 -26)">' + kulce.apply(null, TON[79]) + '</g><g transform="translate(4 -70)">' + kulce.apply(null, TON[79]) + '</g>';
    if (Z === 6) g.innerHTML = don(-38, P('M0 0 26-12V12Z', '#F0D2A8') + P('M0 0 10-4.600V4.600Z', '#3A4152', 3) + B(26, -12, 88, 24, 0, '#7FB069', 5) + Z6('M28-3.500H112M28 4H112', 2.6, '#5F8F4C') + B(114, -12, 9, 24, 0, '#C3CBD8', 4) + B(123, -11, 14, 22, 5, '#E58CA4', 4), -54, -3);
    if (Z === 2) g.innerHTML = Z6('M0-42C10-28-10-16 0 0', 3.4) + P('M-7-38 0-49 7-38Z', '#1F7E73', 3.6) + P('M0-46C-40-64-42-138 0-138S40-64 0-46Z', '#2A9D8F', 5);
    return g;
  }
  var Z6 = Z;
  function merak(kok, yatay, dik) {
    var svg = resim(kok), Q, cam, L, t, i0, kon;
    function bas() { t = 0; i0 = Q.bas; kon = Q.yer[i0]; ciz(); }
    function ciz() { yerKoy(cam, kon, Q.cy); L.forEach(function (q, i) { var u = Math.abs(kon - Q.yer[i]), a = A.sinir(1.25 - u / (Q.r * .75), 0, 1); q.g.style.opacity = a; q.g.style.display = a > .01 ? '' : 'none'; q.a.yer(0, 0); }); }
    return {
      boy: function () {
        var V = A.tuval(svg, yatay.boy, dik.boy); Q = V.dik ? dik : yatay; el('rect', { x: -900, y: Q.y, width: V.w + 1800, height: V.h * 2, fill: R.zemin }, svg); A.cizgi(svg, 'M-900 ' + Q.y + 'H' + (V.w + 900), 6); Q.sey.forEach(function (z, i) { esya(svg, z, Q.yer[i], Q.y - 2, Q.b); });
        cam = buyutec(svg, Q.r); L = Q.sey.map(function (z) { var g = el('g', {}, cam), r = Q.r * .93, a = z > 50 ? Agir(g, { p: 79, n: 118, r: r, t: r / 17.5, e: r / 19 }) : Atom(g, { r: r, t: r * (z === 2 ? .12 : .105), e: r * .062, ucan: Ucan(g), tohum: 9 + z }).kur(z, EL[z][1], z); return { g: g, a: a }; }); bas();
      },
      git: function () { bas(); },
      kare: function (dt) {
        if (!A.az) { t += dt; var n = Q.yer.length, s = 4.4, d = 1.7, f = t % (s + d), m = Math.floor(t / (s + d)), sr = Q.sira, a = sr[m % sr.length], b = sr[(m + 1) % sr.length]; kon = f < s ? Q.yer[a] : karis(Q.yer[a], Q.yer[b], A.yumusak((f - s) / d)); }
        ciz(); L.forEach(function (q) { if (q.g.style.display !== 'none') q.a.kare(dt); });
      }
    };
  }
  A.sahne('kapak', function (kok) { return merak(kok, { boy: [1366, 470], y: 330, b: 118, r: 138, cy: 44, sey: [6, 79, 2], yer: [566, 852, 1140], bas: 1, sira: [1, 2, 1, 0] }, { boy: [480, 400], y: 262, b: 84, r: 92, cy: 56, sey: [79, 2], yer: [140, 350], bas: 0, sira: [0, 1] }); });
  A.sahne('kapanis', function (kok) { return merak(kok, { boy: [1366, 420], y: 292, b: 118, r: 138, cy: 4, sey: [6, 79, 2], yer: [590, 876, 1160], bas: 1, sira: [1, 0, 1, 2] }, { boy: [480, 330], y: 232, b: 74, r: 78, cy: 62, sey: [79, 2], yer: [140, 350], bas: 0, sira: [0, 1] }); });

  /* ---- 2. Atoma parçacık yolla: artı yüklü parçacıkları artı yüklü çekirdek uzaklığın karesiyle azalan kuvvetle iter; atomun dışında elektronlar çekirdeğin etkisini örter ---- */
  var ITER = .0015;
  function sacilma(b, x0, son) {                                                                     // birim: atomun yarıçapı. Dönen: noktalar ve boyca toplam yol
    var x = x0, y = b, vx = 1, vy = 0, n = [[x, y]], u = [0], j = 0, i; for (i = 0; i < 60000; i++) {
      var r = Math.hypot(x, y), h = Math.min(.01, r * .02 + .0004), F = function () { r = Math.hypot(x, y); return r < 1 ? ITER * (1 - r * r * r) / (r * r * r) : 0; }, a = F(); vx += a * x * h / 2; vy += a * y * h / 2; x += vx * h; y += vy * h; a = F(); vx += a * x * h / 2; vy += a * y * h / 2;
      if (++j % 4 === 0 || r < .1) { var q = n[n.length - 1]; n.push([x, y]); u.push(u[u.length - 1] + Math.hypot(x - q[0], y - q[1])); } if (x > son || x < x0 || Math.abs(y) > 1.25) break;
    }
    return { n: n, u: u, L: u[u.length - 1], s: 0, geri: vx < 0, aci: Math.atan2(vy, vx) };
  }
  A.sacilma = sacilma;
  /* 37 parçacık: 34'ü eşit aralıklı, ikisi ortanın çok yakınından geçip biraz sapar, biri tam ortaya gelip geri döner. Geri dönen sona doğru gider: O zamana kadar hepsi geçiyor sanılır */
  var DEMET = (function () { var L = [], i, j; for (i = 0; i < 37; i++) { j = (i * 11 + 4) % 37; if (j !== 18) L.push(j === 17 ? .006 : j === 19 ? -.012 : -.94 + 1.88 * j / 36 + ((j * 29) % 7 - 3) * .003); } L.splice(27, 0, .0003); return L; })(); A.demet = DEMET;
  A.sahne('isinma', function (kok) {
    var svg = resim(kok), V, Q, kat, izler, isaretler = [], hazir = [], atis = [], bek = 0, sirada = 0, hal = 0;
    function im() {
      kat.textContent = ''; var r = V.dik ? 17 : 23; if (!isaretler.length && !A.k) el('circle', { cx: Q.x, cy: Q.y, r: Q.r, fill: 'none', stroke: R.tut, 'stroke-width': V.dik ? 9 : 12, 'class': 'halka' }, kat);
      isaretler.forEach(function (q) { var g = el('g', { transform: 'translate(' + (Q.x + q.x * Q.r) + ' ' + (Q.y + q.y * Q.r) + ')' }, kat); A.sekil(g, 'M0 0L' + -r * .62 + ' ' + -r * 1.15 + 'H' + r * .62 + 'Z', '#fff', 4); el('circle', { cy: -r * 1.75, r: r, fill: '#fff', stroke: I, 'stroke-width': 4 }, g); A.yazi(g, 0, -r * 1.75 + r * .42, String(q.no), { b: r * 1.25, k: 700 }); });
    }
    svg.addEventListener('pointerdown', function (e) {
      if (A.k) return; var p = A.nokta(svg, e), x = (p.x - Q.x) / Q.r, y = (p.y - Q.y) / Q.r, u = Math.hypot(x, y), i; if (u > 1.25) return; if (u > .96) { x *= .96 / u; y *= .96 / u; }
      var eski = isaretler.filter(function (s) { var a = p.x - Q.x - s.x * Q.r, b = p.y - Q.y - s.y * Q.r, r = V.dik ? 17 : 23; return Math.hypot(a, b) < r * .8 || Math.hypot(a, b + r * 1.75) < r; })[0];
      if (eski) isaretler.splice(isaretler.indexOf(eski), 1); else if (isaretler.length < 9) { for (i = 1; isaretler.some(function (s) { return s.no === i; });) i++; isaretler.push({ x: x, y: y, no: i }); } im();
    });
    /* bütün yollar ekran açılırken bir kez hesaplanır, çizgi sonra yalnız açılır */
    function hesap(b) {
      var a = sacilma(b, -Q.sol, Q.sag), N = [], u = [0], o = null, d = ''; a.n.forEach(function (q, i) { if (o && i < a.n.length - 1 && Math.hypot(q[0] - o[0], q[1] - o[1]) < (Math.hypot(q[0], q[1]) < .2 ? .012 : .1)) return; o = q; N.push([Q.x + q[0] * Q.r, Q.y + q[1] * Q.r]); });
      N.forEach(function (q, i) { d += (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1); if (i) u.push(u[i - 1] + Math.hypot(q[0] - N[i - 1][0], q[1] - N[i - 1][1])); }); return { n: N, u: u, L: u[u.length - 1], d: d, geri: a.geri };
    }
    function kon(h) { var a = { h: h, s: 0, j: 1 }; a.el = A.cizgi(izler, h.d, h.geri ? (V.dik ? 4 : 5.5) : (V.dik ? 1.8 : 2.4), h.geri ? R.kirmizi : IZ); a.el.style.strokeDasharray = h.L + ' ' + (h.L + 20); a.nk = el('circle', { r: V.dik ? 4.5 : 6, fill: R.kirmizi, stroke: I, 'stroke-width': 2 }, izler); atis.push(a); return a; }
    function kos(a, ds) {
      var h = a.h, k, p, q; a.s = Math.min(h.L, a.s + ds * Q.r); while (a.j < h.n.length - 1 && h.u[a.j] < a.s) a.j++; p = h.n[a.j - 1]; q = h.n[a.j]; k = A.sinir((a.s - h.u[a.j - 1]) / (h.u[a.j] - h.u[a.j - 1] || 1), 0, 1); ver(a.nk, { cx: karis(p[0], q[0], k).toFixed(1), cy: karis(p[1], q[1], k).toFixed(1) });
      a.el.style.strokeDashoffset = h.L - a.s; if (a.s >= h.L) { a.bitti = true; a.el.style.strokeDasharray = a.el.style.strokeDashoffset = ''; a.nk.style.display = h.geri ? '' : 'none'; }
    }
    function bas() { izler.textContent = ''; atis = []; sirada = 0; hal = 0; bek = 0; }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 330], [480, 330]); Q = V.dik ? { x: 262, y: 165, r: 128, sol: 1.42, sag: 1.68 } : { x: 640, y: 165, r: 158, sol: 2.32, sag: 3.75 }; var g = el('g', { transform: 'translate(' + Q.x + ' ' + Q.y + ')' }, svg); el('circle', { r: Q.r, fill: '#C9D9F2' }, g); bulut(g, Q.r * 1.02, .3);
        izler = el('g', {}, svg); var x = Q.x - Q.sol * Q.r, w = V.dik ? 40 : 92; A.kutu(svg, x - w, Q.y - Q.r * 1.02, w, Q.r * 2.04, 12, '#8C9BB5', 5); for (var i = 0; i < 5; i++) el('circle', { cx: x - w * (V.dik ? .62 : .58), cy: Q.y + (i - 2) * Q.r * .4, r: V.dik ? 4.5 : 6, fill: R.kirmizi, stroke: I, 'stroke-width': 2 }, svg); A.kutu(svg, x - (V.dik ? 12 : 20), Q.y - Q.r * .95, V.dik ? 12 : 20, Q.r * 1.9, 4, '#fff', 4); kat = el('g', {}, svg); hazir = DEMET.map(hesap); bas(); im();
      },
      git: function (k, canli) { bas(); im(); if (k) { if (canli) { hal = 1; A.beklet(); } else hazir.forEach(function (h) { kos(kon(h), 1e9); }); } },
      kare: function (dt) {
        if (hal !== 1) return; bek -= dt; if (bek <= 0 && sirada < DEMET.length) { kon(hazir[sirada++]); bek += .11; } var bitti = sirada === DEMET.length; atis.forEach(function (a) { if (!a.bitti) { kos(a, dt * 3.1); bitti = false; } }); if (bitti) { hal = 2; A.goster(); }
      }
    };
  });

  /* ---- 3. Atom stadyum kadar olsa: çocuk ortadaki topun boyunu ayarlar, Devam gerçeğini gösterir ---- */
  A.sahne('stadyum', function (kok) {
    var svg = resim(kok), V, Q, r, top2, tut, cam, bez, GR;
    function ciz() { ver(top2, { r: r, 'stroke-width': Math.min(5, r * .5) }); ver(tut, { transform: 'translate(' + (Q.x + r + (V.dik ? 13 : 16)) + ' ' + Q.y + ')' }); }
    function cami(k) { cam.style.display = k > .01 ? '' : 'none'; yerKoy(bez, karis(Q.x, Q.bx, k), karis(Q.y, Q.by, k), Math.max(.01, k)); var dx = Q.bx - Q.x, dy = Q.by - Q.y, D = Math.hypot(dx, dy), u = dx / D, w = dy / D, R2 = Q.br * k * .97; ver(cam.firstChild, { d: 'M' + Q.x + ' ' + Q.y + 'L' + (Q.x + dx * k - w * R2) + ' ' + (Q.y + dy * k + u * R2) + 'L' + (Q.x + dx * k + w * R2) + ' ' + (Q.y + dy * k - u * R2) + 'Z' }); }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 350], [480, 330]); Q = V.dik ? { x: 240, y: 196, a: 226, b: 128, bx: 392, by: 60, br: 56 } : { x: 520, y: 175, a: 330, b: 170, bx: 1010, by: 160, br: 118 }; GR = V.dik ? 3 : 4; var o = function (k, f, w) { el('ellipse', { cx: Q.x, cy: Q.y, rx: Q.a * k - (1 - k) * 0, ry: Q.b * (k - (1 - k) * .28), fill: f, stroke: w ? I : 'none', 'stroke-width': w || 0 }, svg); };
        o(.985, '#C5CEDF', V.dik ? 4 : 5); o(.9, '#A9B7D0'); o(.815, '#C5CEDF'); o(.735, '#A9B7D0'); o(.66, '#8CC98F', V.dik ? 3 : 4); var w = Q.a * .92, h = Q.b * .8, x = Q.x - w / 2, y = Q.y - h / 2, c = V.dik ? 2 : 3, d = 'M' + x + ' ' + y + 'h' + w + 'v' + h + 'h' + -w + 'ZM' + Q.x + ' ' + y + 'v' + h; [[x, 1], [x + w, -1]].forEach(function (k) { d += 'M' + k[0] + ' ' + (Q.y - h * .27) + 'h' + k[1] * w * .13 + 'v' + h * .54 + 'h' + -k[1] * w * .13; }); el('path', { d: d, fill: 'none', stroke: '#fff', 'stroke-width': c }, svg); el('circle', { cx: Q.x, cy: Q.y, r: h * .2, fill: 'none', stroke: '#fff', 'stroke-width': c }, svg);
        top2 = el('circle', { cx: Q.x, cy: Q.y, fill: R.kirmizi, stroke: I }, svg); cam = el('g', {}, svg); el('path', { fill: '#fff', opacity: .55 }, cam); bez = el('g', {}, cam); var b = Q.br; el('circle', { r: b, fill: '#8CC98F', stroke: I, 'stroke-width': V.dik ? 5 : 8 }, bez); A.cizgi(bez, [-.62, -.3, .34, .66].map(function (u, i) { return 'M' + u * b + ' ' + b * (.5 + (i % 2) * .12) + 'l-5-14M' + (u * b + 7) + ' ' + b * (.5 + (i % 2) * .12) + 'l3-12'; }).join(''), 3, '#4C8A3B'); el('circle', { cy: b * .12, r: b * .33, fill: '#B9D94A', stroke: I, 'stroke-width': V.dik ? 3 : 5 }, bez); if (!V.dik) A.yazi(svg, Q.bx, Q.by + b + 46, 'bezelye', { b: 30, k: 700 }).setAttribute('class', 'bzl');
        tut = el('g', {}, svg); el('circle', { r: V.dik ? 34 : 38, fill: 'transparent' }, tut); el('circle', { r: V.dik ? 16 : 19, fill: R.tut, stroke: I, 'stroke-width': 4 }, tut); A.cizgi(tut, 'M-8 0H8M-4-4-9 0-4 4M4-4 9 0 4 4', 2.8);
        A.tut(svg, tut, { ad: 'Topun boyu', cek: function (X) { r = A.sinir(X - Q.x - (V.dik ? 13 : 16), GR, Q.b * .5); ciz(); }, tus: function (d) { r = A.sinir(r + d * 5, GR, Q.b * .5); ciz(); } }); if (!r) r = Q.b * .2; ciz(); cami(0);
      },
      git: function (k, canli) {
        var yz = $('.bzl', svg); if (yz) yz.style.display = 'none'; if (!k) { if (r <= GR + .01) r = Q.b * .2; tut.style.display = ''; cami(0); ciz(); return; } tut.style.display = 'none'; var r0 = r;
        function son() { r = GR; ciz(); cami(1); if (yz) yz.style.display = ''; } if (!canli) return son(); A.beklet(); A.yuru(1.1, function (q) { r = karis(r0, GR, A.yumusak(q)); ciz(); }, function () { A.sonra(.35, function () { A.yuru(.8, function (q) { cami(A.yumusak(q)); }, function () { son(); A.goster(); }); }); });
      }
    };
  });

  /* ---- 4. Proton sayısı elementi belirler. Siz deneyin: iki atomun da protonu değişir, nötron ve elektron kendiliğinden tamamlanır ---- */
  A.sahne('proton', function (kok) {
    var svg = resim(kok), V, L, uc, elle = false;
    A.protonGoster = function () { L[0].git(10); L[1].git(16); };
    function sutun(i) {
      var P0 = V.dik ? { x: 92, y: 96 + i * 198, r: 88, t: 8.6, kx: 194, ky: 14 + i * 198, kw: 150, kh: 168, b: 24, tx: 416, ty: 98 + i * 198 } : { x: 170 + i * 640, y: 142, r: 138, t: 12.5, kx: 326 + i * 640, ky: 14, kw: 232, kh: 262, b: 30, tx: 170 + i * 640, ty: 314 };
      var q = { P: P0, Z: 6 }; q.at = Atom(svg, { r: P0.r, t: P0.t, ucan: uc, tohum: 31 + i }); q.at.yer(P0.x, P0.y, 1); q.at.kur(6, 6, 6); q.kart = Kart(svg, { dik: true, w: P0.kw, h: P0.kh, b: P0.b, x: P0.kx, y: P0.ky }); q.kart.yaz(6, true);
      q.tp = Tepsi(svg, P0.tx, P0.ty, { tur: 'p', b: V.dik ? 33 : 32, ara: V.dik ? 61 : 92, dikey: V.dik, adli: false, r: V.dik ? 15 : 17, bas: function (s) { q.git(q.Z + s); } });
      q.git = function (z) { z = A.sinir(z, 1, 18); var a = q.at, yer = q.tp.topYer, n = EL[z][1]; q.Z = z; for (; a.p < z;) a.ekle('p', yer); for (; a.p > z;) a.at('p', 0); for (; a.e < z;) a.ekle('e', yer); for (; a.e > z;) a.at('e', .15); for (; a.n < n;) a.ekle('n', [yer[0] + 20, yer[1] + 10]); for (; a.n > n;) a.at('n', .1); q.kart.yaz(z); q.yaz(); };
      q.yaz = function () { q.tp.yaz(q.Z, q.Z > 1, q.Z < 18); }; q.yaz(); L.push(q);
    }
    function sifirla() { uc.bosalt(); L.forEach(function (q) { q.Z = 6; q.at.kur(6, 6, 6); q.kart.yaz(6, true); q.yaz(); }); }
    return {
      boy: function () { V = A.tuval(svg, [1240, 350], [480, 392]); L = []; uc = Ucan(el('g', {}, svg)); sutun(0); sutun(1); svg.appendChild(uc.ust); },
      git: function (k, canli) {
        elle = k > 1; if (!canli || k < 2) sifirla(); L.forEach(function (q) { q.tp.g.style.display = elle ? '' : 'none'; }); if (k === 1) { var q = L[1]; if (canli) { A.sonra(.15, function () { if (elle) return; q.at.ekle('p', [q.P.x - q.P.r * 1.1, q.P.y - q.P.r * .9]); }); A.sonra(.95, function () { if (q.Z === 6 && !elle) { q.Z = 7; q.kart.yaz(7); } }); } else { q.Z = 7; q.at.kur(7, 6, 6); q.kart.yaz(7, true); } }
        if (k === 2 && canli) { L[1].git(7); L[0].yaz(); }
      },
      kare: function (dt) { L.forEach(function (q) { q.at.kare(dt); q.kart.kare(dt); }); uc.kare(dt); }
    };
  });

  /* ---- 5. Terazi: kütle proton ve nötrondan gelir, elektronunki onların yaklaşık iki binde biridir ---- */
  A.sahne('notron', function (kok) {
    var svg = resim(kok), V, Q, kol, kefe, uc, sol, sag, tp, aci = 0, hiz = 0, D, ad, elle = false, X0, govde;
    function kutle(p, n, e) { return p + n + e / 1836; }
    function hedef() { var h = sol.ham || sol, d = kutle(h.p, h.n, h.e) - 12.0033; return .3 * d / (Math.abs(d) + 2.2); }
    function ciz() {
      yerKoy(govde, Q.x - X0, 0); ver(kol, { transform: 'translate(' + Q.x + ' ' + Q.y + ') rotate(' + (-aci * 180 / PI).toFixed(3) + ')' });
      [-1, 1].forEach(function (s, i) { var x = Q.x + s * Q.L * Math.cos(aci), y = Q.y - s * Q.L * Math.sin(aci); yerKoy(kefe[i], x, y); (i ? sag : sol).yer(x, y + Q.ip - Q.r * .78, 1); });
    }
    function yaz() { sinirYaz(tp, D, sol, 'ad'); ad[0].textContent = EL[(sol.ham || D).p][0]; }
    function degis(k, s, yer) { degistir(D, sol, k, s, yer, 'ad'); yaz(); }
    function bas() { uc.bosalt(); D = { p: 6, n: 6, e: 6 }; sol.kur(6, 6, 6); sag.kur(6, 6, 6); aci = hiz = 0; yaz(); ciz(); }
    function yuru(dt) { for (var h = dt; h > 0; h -= 1 / 240) { hiz += ((hedef() - aci) * 26 - hiz * 4.2) / 240; aci += hiz / 240; } }
    A.teraziBekle = function () { yuru(12); return aci; };
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 350], [480, 400]); Q = V.dik ? { x: 240, y: 34, L: 132, ip: 158, r: 62, t: 6.6, b: 27 } : { x: 790, y: 50, L: 262, ip: 204, r: 86, t: 9.4, b: 32 }; X0 = Q.x; var x = Q.x, y = Q.y, w = V.dik ? 4 : 5, alt = V.dik ? 246 : 336;
        govde = el('g', {}, svg); A.kutu(govde, x - 7, y, 14, alt - y - 8, 3, '#8C9BB5', w); A.kutu(govde, x - (V.dik ? 60 : 90), alt - 12, V.dik ? 120 : 180, 16, 6, '#8C9BB5', w);
        kefe = [0, 1].map(function () { var g = el('g', {}, svg), q = Q.r * 1.12; A.cizgi(g, 'M0 0L' + -q + ' ' + Q.ip + 'M0 0L' + q + ' ' + Q.ip, 3); return g; }); uc = Ucan(el('g', {}, svg)); sol = Atom(svg, { r: Q.r, t: Q.t, ucan: uc, tohum: 5 }); sag = Atom(svg, { r: Q.r, t: Q.t, ucan: uc, tohum: 6 });
        ad = kefe.map(function (g) { var q = Q.r * 1.12, h = Q.b * 1.62; var k = el('g', {}, svg); g.kap = k; A.sekil(g, 'M' + -q + ' ' + Q.ip + 'H' + q + 'L' + (q - 14) + ' ' + (Q.ip + h) + 'H' + (14 - q) + 'Z', '#fff', w); return A.yazi(g, 0, Q.ip + h * .7, 'Karbon', { b: Q.b, k: 700 }); });
        kol = el('g', {}, svg); A.kutu(kol, -Q.L - 10, -7, 2 * Q.L + 20, 14, 7, '#8C9BB5', w); el('circle', { r: V.dik ? 9 : 12, fill: '#fff', stroke: I, 'stroke-width': w }, kol);
        tp = ['p', 'n', 'e'].map(function (k, i) { var bs = function (s, yer) { degis(k, s, yer); }; return V.dik ? Tepsi(svg, 84 + i * 156, 338, { tur: k, b: 32, w: 58, ara: 37, adli: false, yigin: true, r: 15, bas: bs }) : Tepsi(svg, 190, 62 + i * 112, { tur: k, b: 32, ara: 104, r: 19, yazi: 30, bas: bs }); }); svg.appendChild(uc.ust); sol.oldu = yaz; bas();
      },
      git: function (k, canli) {
        elle = k > 1; var orta = V.dik ? 240 : 620; if (!canli || k < 2) { Q.x = elle ? X0 : orta; bas(); } tp.forEach(function (t) { t.g.style.display = elle ? '' : 'none'; }); if (k === 2 && canli) { var u = Q.x; A.yuru(.7, function (q) { Q.x = karis(u, X0, A.yumusak(q)); ciz(); }); } if (k === 1) { if (canli) A.sonra(.2, function () { degis('n', 1, [Q.x - Q.L * 1.35, Q.y + 20]); }); else { degis('n', 1); sol.kur(6, 7, 6); aci = hedef(); ciz(); } }
      },
      kare: function (dt) { yuru(dt); ciz(); sol.kare(dt); sag.kare(dt); uc.kare(dt); }
    };
  });

  /* ---- 6. İki levhanın arasından geçen atom: her tur aynı yerden başlar, sondaki ekrana ya da levhaya varır, solar, yenisi gelir ---- */
  A.sahne('elektron', function (kok) {
    var svg = resim(kok), V, Q, at, uc, U, D, hal = 'bek', sayac = 0, yk, lev, tp, dg, iz, izler = [], elle = false, dur = false, gec = 0, soz, yan = -1;
    function X(x) { return Q.x0 + x * Q.sx; } function Y(y) { return Q.y + y * Q.sy; }
    function sifir() { U = null; hal = 'bek'; sayac = 1; at.yer(Q.bx, Q.y, 1); at.g.style.opacity = 1; }
    function levha() { levhaCiz(lev, Q.x0, Q.x1, Q.y, Q.h, Q.k, 1, D.ters); }
    function yaz() { sinirYaz([tp], D, at); }
    function izKoy() { iz.textContent = ''; izler.forEach(function (d, i) { A.cizgi(iz, d, V.dik ? 3 : 4, i === izler.length - 1 ? '#8C9BB5' : '#D3DBE8'); }); }
    function bas(e) { D = { p: 6, n: 6, e: e, v: 3.5, guc: 1, ters: 0 }; uc.bosalt(); at.kur(6, 6, e); izler = []; izKoy(); levha(); yaz(); sifir(); }
    var K; A.elektronGoster = function () { for (var i = 0; i < 150; i++) K.kare(.02); };          // öğretmen sayfasının resmi için
    return K = {
      boy: function () {
        V = A.tuval(svg, [1240, 350], [480, 372]); Q = V.dik ? { x0: 128, x1: 440, bx: 62, y: 132, h: 96, k: 26, r: 54, t: 5.6 } : { x0: 470, x1: 1160, bx: 372, y: 175, h: 134, k: 34, r: 82, t: 8.6 }; Q.sy = Q.h / YARI; Q.sx = (Q.x1 - CAP * Q.sy - Q.x0) / YOL; Q.kc = CAP * Q.sy / Q.r * 1.8;
        lev = el('g', {}, svg); iz = el('g', {}, svg); A.kutu(svg, Q.x1 + (V.dik ? 8 : 14), Q.y - Q.h - Q.k, V.dik ? 14 : 22, 2 * (Q.h + Q.k), 5, '#8C9BB5', V.dik ? 4 : 5); uc = Ucan(el('g', {}, svg)); at = Atom(svg, { r: Q.r, t: Q.t, e: V.dik ? 6 : 8.5, ucan: uc, tohum: 12 }); yk = Yuk(svg, V.dik ? 20 : 27); soz = A.yazi(svg, 0, 0, '', { b: V.dik ? 24 : 30, k: 700 });
        tp = V.dik ? Tepsi(svg, 128, 330, { tur: 'e', b: 32, w: 58, ara: 84, adli: false, r: 16, bas: function (s, yer) { degistir(D, at, 'e', s, yer); yaz(); } }) : Tepsi(svg, 150, 130, { tur: 'e', b: 32, ara: 104, r: 19, yazi: 30, bas: function (s, yer) { degistir(D, at, 'e', s, yer); yaz(); } });
        dg = V.dik ? A.dugme(svg, 368, 330, 'ters çevir', function () { D.ters = 1 - D.ters; levha(); }, { b: 27 }) : A.dugme(svg, 150, 240, 'ters çevir', function () { D.ters = 1 - D.ters; levha(); }, { b: 30 }); svg.appendChild(uc.ust); at.oldu = yaz; bas(6);
      },
      git: function (k, canli) {
        elle = k > 1; if (!canli || k < 1) bas(k ? 5 : 6); [tp.g, dg.g].forEach(function (g) { g.style.display = elle ? '' : 'none'; }); if (k === 1 && canli) { if (hal !== 'bek') { gec = .01; } sayac = 2; dur = true; A.sonra(hal === 'bek' ? .2 : .5, function () { sifir(); gec = 0; sayac = 1.7; dur = false; D.e = 5; at.at('e', .01, -2.2, Q.r * 1.7); yaz(); }); }
        if (sayac > 100) sayac = 1;
      },
      kare: function (dt) {
        at.kare(dt); uc.kare(dt); var q = D.p - D.e;
        if (gec) { gec += dt; at.g.style.opacity = A.sinir(1 - gec / .4, 0, 1); }
        else if (hal === 'bek') { if (!dur && (sayac -= dt) <= 0) { hal = 'gir'; sayac = 0; } }
        else if (hal === 'gir') { sayac += dt; var T = .75, k = Math.min(1, sayac / T), d = X(0) - Q.bx, m = D.v * Q.sx * T, h = (3 * k * k - 2 * k * k * k) * d + (k * k * k - k * k) * m; at.yer(Q.bx + h, Q.y, karis(1, Q.kc, A.yumusak(k))); if (k >= 1) { hal = 'uc'; U = Ucus(D); } }
        else if (hal === 'uc') { if (D.e !== U.e || D.ters !== U.ters) { U.e = D.e; } U.adim(dt); at.yer(X(U.x), Y(U.y), Q.kc); if (U.son) { hal = 'son'; sayac = 0; var a = U.iz.map(function (p, i) { return (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1); }).join(''); izler = izler.filter(function (z) { return z !== a; }).concat(a).slice(-3); izKoy(); } }
        else if (hal === 'son') { sayac += dt; at.g.style.opacity = A.sinir(1 - (sayac - .7) / .4, 0, 1); if (sayac > 1.15) { sifir(); hal = 'don'; sayac = 0; } }
        else if (hal === 'don') { sayac += dt; at.g.style.opacity = A.sinir(sayac / .4, 0, 1); if (sayac >= .4) { hal = 'bek'; sayac = A.az && !A.k ? 1e9 : .55; } }          // hareketi azaltılmış bilgisayarda ilk parçada bir kez geçer, izi kalır
        yk.yaz(q); var r = at.k * Q.r; var m = A.sinir((1 - at.k) / (1 - Q.kc), 0, 1), b = V.dik ? 24 : 30; yan += ((U && U.y + U.vy * .5 < -.15 ? 1 : -1) - yan) * (1 - Math.exp(-dt * 7)); yerKoy(yk.g, at.x + r * karis(.74, .5, m), at.y + yan * (r * karis(.74, .95, m) + (V.dik ? 2 : 4))); yk.g.style.opacity = at.g.style.opacity;
        soz.textContent = q > 0 ? 'artı yüklü' : q < 0 ? 'eksi yüklü' : ''; soz.style.opacity = at.g.style.opacity * A.sinir(1 - m * 3, 0, 1); ver(soz, { x: Math.max(at.x, V.dik ? 64 : 0), y: at.y + r + b * .95 });          // yazı atom beklerken görünür, yolda işaret yeter
      }
    };
  });

  /* ---- 7. Çekirdeği bir arada tutan kuvvet. Solda iki proton, sağda iki proton iki nötron; hepsi aynı süratle yaklaşır.
     Hesap: protonlar uzaklığın karesiyle azalan kuvvetle iter; bütün tanecikler yalnız çok yakındayken çeker, dokununca birbirinin içine giremez. Değerken çeken kuvvet itenden büyüktür;
     iki proton yine de geldikleri hızla geri sıçrar, dördü birbirine takılıp kalır. Protonlar değerken zaman yavaşlar ki oklar görülsün ---- */
  A.sahne('cekirdek', function (kok) {
    var svg = resim(kok), V, K, hal = 0; var IT = 52, CEK = 24, MEN = 3;
    function kur(P, L) { P.L.forEach(function (b) { b.g.remove(); b.i.g.remove(); b.c.g.remove(); }); P.L = L.map(function (q) { var b = { t: q[0], x: q[1], y: q[2], vx: q[3], vy: q[4], g: top(P.kat, q[0], P.r) }; b.i = A.ok(P.oklar, R.kirmizi, V.dik ? 9 : 13); b.c = A.ok(P.oklar, MOR, V.dik ? 9 : 13); return b; }); ciz(P); }
    function kuvvet(P) {
      var L = P.L, i, j; L.forEach(function (b) { b.ix = b.iy = b.cx = b.cy = b.fx = b.fy = 0; });
      for (i = 0; i < L.length; i++) for (j = 0; j < i; j++) { var a = L[i], b = L[j], dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy) || 1e-3, u = dx / d, w = dy / d, f = 0, k; if (a.t === 'p' && b.t === 'p') { f = IT / (d * d); a.ix += u * f; a.iy += w * f; b.ix -= u * f; b.iy -= w * f; }
        k = d < MEN + .6 ? CEK * A.yumusak((MEN + .6 - d) / 1.1) : 0; if (k) { a.cx -= u * k; a.cy -= w * k; b.cx += u * k; b.cy += w * k; } f -= k; if (d < 2.02) f += 6000 * (2.02 - d); a.fx += u * f; a.fy += w * f; b.fx -= u * f; b.fy -= w * f; a.yk = Math.min(a.yk || 9, d); }
    }
    function adim(P, h) {
      kuvvet(P); P.L.forEach(function (b) { var yk = Math.min.apply(null, P.L.map(function (c) { return c === b ? 99 : Math.hypot(c.x - b.x, c.y - b.y); })), s = yk < 3.2 && P.L.length > 2 ? 3.4 : P.t > 1.2 ? .55 : 0; b.vx = (b.vx + b.fx * h) * Math.exp(-s * h); b.vy = (b.vy + b.fy * h) * Math.exp(-s * h); b.x += b.vx * h; b.y += b.vy * h; var m = P.gen; if (Math.abs(b.x) > m) { b.x = m * Math.sign(b.x); b.vx = 0; } }); P.t += h;
    }
    /* iten kuvvet dışa doğru kırmızı, tutan kuvvet dıştan içe mor: ikisi topun dış yanında yan yana durur */
    function ciz(P) {
      P.L.forEach(function (b) {
        var x = P.x + b.x * P.r, y = P.y + b.y * P.r, s = V.dik ? 2.2 : 3.6, d = Math.hypot(b.x, b.y) || 1, u = b.x / d, w = b.y / d, r = P.r, yn = b.t === 'p' ? .5 : 0; yerKoy(b.g, x, y);
        function boy(fx, fy) { var L = Math.hypot(fx || 0, fy || 0); return L < .25 ? 0 : Math.min(r * 2.9, L * s + r * .3); } var k = r * 1.16, i = boy(b.ix, b.iy), c = Math.max(0, Math.min(boy(b.cx, b.cy), b.t === 'n' ? P.yh - Math.abs(b.y) * r - k - r * .3 : 1e9));
        b.i.ciz(x + u * k - w * yn * -r, y + w * k - yn * r * (c ? 1 : 0), u * i, w * i); b.c.ciz(x + u * (k + c + r * .1), y + w * (k + c + r * .1) + yn * r, -u * c, -w * c);
      });
    }
    var V0 = 5.6;
    function bas() { hal = 0; K.forEach(function (P, i) { P.t = 0; kur(P, i ? [['p', -5, 0, 0, 0], ['p', 5, 0, 0, 0], ['n', 0, -2.7, 0, 0], ['n', 0, 2.7, 0, 0]] : [['p', -5, 0, 0, 0], ['p', 5, 0, 0, 0]]); kuvvet(P); ciz(P); }); }
    function it() { hal = 1; K.forEach(function (P) { P.L.forEach(function (b) { var d = Math.hypot(b.x, b.y); b.vx = -b.x / d * V0; b.vy = -b.y / d * V0; }); }); }
    A.cekirdekK = function () { return K; };
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 330], [480, 392]); K = [0, 1].map(function (i) { var w = V.dik ? 480 : 604, h = V.dik ? 188 : 330, x = V.dik ? 0 : i * 636, y = V.dik ? i * 204 : 0, r = V.dik ? 20 : 34; el('rect', { x: x, y: y, width: w, height: h, rx: 16, fill: '#EAF0FA' }, svg); var P = { x: x + w / 2, y: y + h / 2, yh: h / 2, r: r, gen: (w / 2) / r - 1.5, L: [], t: 0 }; P.oklar = el('g', {}, svg); P.kat = el('g', {}, svg); return P; }); bas();
      },
      git: function (k, canli) { if (k === 2 && canli) { if (K[0].t < 2.2) A.beklet(); return; } bas(); if (k) { it(); if (!canli) K.forEach(function (P) { for (var i = 0; i < 480 * 5; i++) adim(P, 1 / 480); ciz(P); }); } },
      kare: function (dt) { if (!hal) return; var L = K[0].L, h = dt * karis(.2, .8, A.yumusak((Math.hypot(L[0].x - L[1].x, L[0].y - L[1].y) - 3.3) / 2)), n = Math.max(1, Math.round(h * 480)); K.forEach(function (P) { for (var i = 0; i < n; i++) adim(P, h / n); ciz(P); }); if (K[0].t > 2.2) A.goster(); }
    };
  });

  /* ---- 8. Üç altın atomundan birer parça alınır: elektron, nötron, proton ---- */
  A.sahne('altin', function (kok) {
    var svg = resim(kok), V, L, uc, TUR = ['e', 'n', 'p'];
    function yaz(q, z, m) { q.im.textContent = ''; ikon(q.im, z, 0, 0, q.b); q.ad.textContent = m; }
    function bas() { uc.bosalt(); L.forEach(function (q) { q.a.doldur(); yaz(q, 79, 'Altın'); q.yk.yaz(0); q.parca.style.display = 'none'; }); }
    function yer(q) { return [q.x + q.r * .9, q.y + q.r * (V.dik ? .62 : .8)]; }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 420], [480, 400]); var ust2 = ikinciKat(svg); uc = Ucan(el('g', {}, svg)); L = TUR.map(function (t, i) {
          var q = V.dik ? { x: 78, y: 66 + i * 134, r: 66, t: 4.1, b: 62, ix: 262, iy: 66 + i * 134 } : { x: 207 + i * 413, y: 150, r: 146, t: 8.6, b: 82, ix: 150 + i * 413, iy: 366 }; q.tur = t; q.a = Agir(svg, { p: 79, n: 118, r: q.r, t: q.t, e: V.dik ? 4.4 : 7.6, tohum: 211 + i, ust2: ust2 }); q.a.yer(q.x, q.y); q.im = el('g', { transform: 'translate(' + q.ix + ' ' + q.iy + ')' }, svg); q.ad = A.yazi(svg, q.ix + q.b * .5 + 16, q.iy + 11, '', { b: V.dik ? 27 : 34, k: 700, yer: 'start' }); q.yk = Yuk(svg, V.dik ? 20 : 32); yerKoy(q.yk.g, q.x + q.r * .78, q.y - q.r * .72); q.rp = V.dik ? 14 : 22; q.parca = top(svg, t, q.rp); return q;
        }); svg.appendChild(uc.ust); bas();
      },
      git: function (k, canli) {
        if (k === 2 && canli) { if (uc.L.length) A.beklet(); return; } bas(); if (!k) return; L.forEach(function (q) {
          var a = q.tur === 'e' ? [q.x + q.r * .5, q.y + q.r * .42] : q.a.al(q.tur, .75, .66), b = yer(q); function son() { q.parca.style.display = ''; yerKoy(q.parca, b[0], b[1]); if (q.tur === 'e') q.yk.yaz(1); if (q.tur === 'p') yaz(q, 78, 'Platin'); }
          if (canli) { var e = top(uc.ust, q.tur, q.rp); uc.ekle(e, a, b, 1.5, { gel: q.tur === 'e', bitti: son }); } else son();
        });
      },
      kare: function (dt) { L.forEach(function (q) { q.a.kare(dt); }); uc.kare(dt); if (!uc.L.length) A.goster(); }
    };
  });

  /* ---- 10. Kurşundan altın: çekirdekten üç proton çıkar ---- */
  A.sahne('kursun', function (kok) {
    var svg = resim(kok), V, L, uc, cikan, kos = false;
    function yaz(q, z) { q.Z = z; q.kart.yaz(z); q.py.textContent = z + ' proton'; }
    function bas() { uc.bosalt(); cikan.textContent = ''; L[0].a.doldur(); L[0].kart.yaz(82, true); L[1].kart.yaz(79, true); yaz(L[0], 82); yaz(L[1], 79); }
    function yer(i) { return V.dik ? [L[0].x + L[0].r * 1.05 + (i % 2) * 6, L[0].y - 44 + i * 44] : [L[0].x + L[0].r * 1.14, L[0].y - 62 + i * 62]; }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 420], [480, 400]); var ust2 = ikinciKat(svg); uc = Ucan(el('g', {}, svg)); cikan = el('g', {}, svg); L = [82, 79].map(function (z, i) {
          var q = V.dik ? { x: 104, y: 98 + i * 204, r: 96, t: 6, kx: 262, ky: 8 + i * 200, kw: 160, kh: 146, b: 26 } : { x: 170 + i * 640, y: 176, r: 170, t: 10.4, kx: 418 + i * 640, ky: 62, kw: 176, kh: 176, b: 32 };
          q.a = Agir(svg, { p: z, n: z === 82 ? 126 : 118, r: q.r, t: q.t, e: V.dik ? 5.6 : 9, tohum: 300 + i, ust2: ust2 }); q.a.yer(q.x, q.y); q.kart = Kart(svg, { dik: true, w: q.kw, h: V.dik ? q.kh : q.kh + 30, b: V.dik ? 26 : 32, x: V.dik ? q.kx - 24 : q.kx, y: q.ky }); q.py = A.yazi(svg, V.dik ? q.kx - 24 + q.kw / 2 : q.x, V.dik ? q.ky + q.kh + 32 : q.y + q.r + 48, '', { b: V.dik ? 26 : 34, k: 700 }); return q;
        }); svg.appendChild(uc.ust); bas();
      },
      git: function (k, canli) {
        if (k === 2 && canli) { if (L[0].Z !== 79) { kos = true; A.beklet(); } return; } bas(); kos = false; if (!k) return; var q = L[0]; [0, 1, 2].forEach(function (i) {
          function son() { var g = top(cikan, 'p', V.dik ? 13 : 20); yerKoy(g, yer(i)[0], yer(i)[1]); yaz(q, 81 - i); }
          function cik() { var a = q.a.al('p', .9, -.5 + i * .5); uc.ekle(top(uc.ust, 'p', V.dik ? 13 : 20), a, yer(i), .8, { bitti: son }); } if (canli) A.sonra(.2 + i * 1.15, cik); else { q.a.al('p', .9, -.5 + i * .5); son(); }
        }); if (!canli) q.kart.yaz(79, true);
      },
      kare: function (dt) { L.forEach(function (q) { q.a.kare(dt); q.kart.kare(dt); }); uc.kare(dt); if (L[0].Z === 79) A.goster(); }
    };
  });

  /* ---- 9 ve 11. Kendi atomunu kur ve levhaların arasından yolla. Levhaların boyu 10, aralığı 6 birimdir; ekran ölçüsü yalnız ölçeği değiştirir ---- */
  A.ucus = Ucus; A.cekirdek = { bagli: bagli, kararli: kararli, eCok: eCok, coz: coz, yon: yon, uzaklik: uzaklik, EL: EL, BAG: BAG, KAR: KAR };
  A.deneme({
    ad: 'Atom kurma ve yollama alanı', bas: 'Yolla',
    sorular: ['Kendi atomunu kur. Kurcala, bak ne oluyor.', 'Atom hedefe varsın. Kaç yol bulursun?', 'Adı değişsin, yine aynı yere varsın. Olur mu?', 'Yolda başka bir elemente dönüşsün. Olur mu?', 'Arkadaşına atom kur: Nereye varır?'],
    kur: { p: 6, n: 6, e: 6, v: 4, guc: 1, ters: 0, hedef: 1.9 },
    kod: [['p', 1, 18, 1], ['n', 0, 22, 1], ['e', 0, 19, 1], ['v', 2, 8, .5], ['guc', 0, 2, 1], ['ters', 0, 1, 1], ['hedef', -2.4, 2.4, .1]],
    ayar: [{ ad: 'Levhalar', k: 'guc', sec: ['kapalı', 'zayıf', 'güçlü'] }, { ad: 'Ters çevir', k: 'ters' }],
    kipirda: function (T) { return function (k) { T.sahne.uzat = k * 2.5; T.sahne.salla(k); T.sahne.ciz(); }; },
    sahne: function (T) {
      var D = T.D, G, svg, S = T.sahne = {}, kat = {}, at, uc, kart, U = null, gir = 0, tp = [], izler = [], gorulen = 0, TG = .7, TUR = T.kilitli('p') ? 'p' : '', yan = 1;
      function X(x) { return G.x0 + x * G.sx; } function Y(y) { return G.y + y * G.sy; }
      S.denetle = function (Y) { return bagli(Y.p, Y.n) && Y.p < 19 && Y.e <= eCok(Y.p); };
      S.degis = function (k) { if (!k) izler = []; }; S.salla = function (k) { tp.forEach(function (t) { t.salla(k); }); };          // açılışta hız oku uzar, tepsideki toplar biraz kalkar: tutulabildikleri görülsün
      function dugme(k, s, yer) { if (T.kilitli(k)) return; T.kipBitir(); if (T.gidiyor) T.hazir(); degistir(D, at, k, s, yer, TUR); T.degisti(k); }
      S.dugme = function (k, s) { var t = tp.filter(function (q) { return q.tur === k; })[0]; dugme(k, s, t ? t.topYer : [0, 0]); };
      S.boy = function (g, s) {
        G = g; svg = s; var i = G.ince, b = G.yazi, bw = Math.max(34, b * 1.75), orta = Math.max(32, b * 2.28); G.bos = i ? 12 : G.en * .032; var tw = 2 * bw + 2 * orta + 14, tx = G.bos + tw / 2;
        G.k = i ? 14 : 30; G.y = G.h * (i ? .46 : .455); G.yh = Math.min(G.y - G.k - 5, G.h - G.y - G.k - 5); G.ra = Math.min(G.yh + G.k * .7, (G.en - tw) * .185); G.yh = Math.min(G.yh, (G.en - G.bos - tw - 2 * G.ra) * .42); G.sy = G.yh / YARI; G.ax = G.bos + tw + G.ra * .98 + (i ? 2 : 14);
        G.dw = i ? 10 : 20; G.r2 = i ? 15 : 24; G.x0 = G.ax + G.ra * 1.02 + (i ? 14 : 26); G.x1 = G.en - (i ? 10 : 40) - 2 * G.r2 - 10 - G.dw - CAP * G.sy; G.sx = (G.x1 - G.x0) / YOL; G.kc = CAP * G.sy / G.ra * 1.85; G.t = G.ra * .1;
        kat.lev = el('g', {}, svg); kat.onceki = el('g', {}, svg); kat.iz = A.cizgi(svg, '', i ? 2.4 : 4, IZ); kat.iz.style.opacity = .9;
        var ex = G.x1 + CAP * G.sy; A.kutu(svg, ex, G.y - G.yh - G.k, G.dw, 2 * (G.yh + G.k), i ? 3 : 5, '#D3DBE8', i ? 2.5 : 4); G.ex = ex;
        kat.hedef = el('g', {}, svg); (function () { var h = .45 * G.sy, w = G.dw + (i ? 8 : 14), n = 4, k = 2 * h / n, a, c; el('rect', { x: -w / 2, y: -h, width: w, height: 2 * h, fill: '#fff', stroke: I, 'stroke-width': i ? 2.5 : 4 }, kat.hedef); for (a = 0; a < n; a++) { c = a % 2; el('rect', { x: c ? 0 : -w / 2, y: -h + a * k, width: w / 2, height: k, fill: I }, kat.hedef); } })();
        if (!T.kilitli('hedef')) kat.htut = T.tutamak(svg, { yon: 'dikey', r: G.r2, ad: 'Hedef', cek: function (x, y) { T.koy('hedef', (y - G.y) / G.sy); T.degisti('hedef'); }, tus: function (d) { T.koy('hedef', D.hedef - d * .2); T.degisti('hedef'); } }); else kat.htut = null;
        kat.ok = A.ok(svg, YESIL, i ? 10 : 18); kat.hiz = A.yazi(svg, 0, 0, 'hız', { b: b, k: 700 }); uc = Ucan(el('g', {}, svg));
        tp = ['p', 'n', 'e'].map(function (k, j) { var hh = G.h / 3, t = Tepsi(svg, tx, hh * (j + .5) - (i ? 0 : 2), { tur: k, b: b, w: bw, ara: orta + bw / 2 + 3, r: i ? 11.5 : b * .66, yazi: b, bas: function (s, yer) { dugme(k, s, yer); } }), kl = T.kilitli(k); if (kl) A.$$('[role=button]', t.g).forEach(function (d) { d.style.display = 'none'; }); else surukle(t, k); return t; });
        at = S.atom = Atom(svg, { r: G.ra, t: G.t, e: i ? 4.6 : 9.5, ucan: uc, tohum: 21 }); at.kur(D.p, D.n, D.e); at.oldu = function () { if (!U) eldeki(); }; kat.yuk = Yuk(svg, i ? 14.5 : 26); kat.ad = A.yazi(svg, 0, 0, '', { b: b * 1.05, k: 700 }); kat.adw = 0;
        G.kw = i ? 164 : b * 11.2; kart = Kart(svg, { w: G.kw, h: i ? 44 : b * 2.9, b: i ? 14 : b * .96, k: i ? 2.5 : 4 });  kart.yer(A.sinir(G.ax - G.kw / 2, G.bos + tw + 2, G.x0 - G.kw - 8), G.h - (i ? 47 : b * 2.9 + 4)); kart.yaz(D.p, true);
        kat.tut = T.tutamak(svg, { yon: 'yatay', ad: 'Hız', cek: function (x) { T.koy('v', (x - okBas() - 18 - G.r) / okBoy() * 6 + 2); T.degisti('v'); }, tus: function (d) { T.koy('v', D.v + d * .5); T.degisti('v'); } }); svg.appendChild(uc.ust);
      };
      function okBas() { return G.ax + G.ra * .98; } function okBoy() { return Math.min((G.x1 - G.x0) * .42, 300); } function okL(v) { return 18 + (v - 2) / 6 * okBoy(); }
      /* tepsideki top parmakla atoma taşınır; yalnız dokunulursa da atoma gider. Taşınırken tutunmayan tanecik bekler (at.dur): Yetişsin diye acele etmek gerekmez */
      function surukle(t, k) {
        var g = el('g', { transform: 'translate(' + t.topYer[0] + ' ' + t.topYer[1] + ')' }, svg), elde = null, son2 = null, oynadi = false, r = G.ince ? 11.5 : G.yazi * .66, or = Math.max(32, G.yazi * 2.28) - 2; el('rect', { x: G.yazi * .72 - or, y: -Math.max(18, r * 1.2), width: or * 2, height: Math.max(48, r * 2.9), fill: 'transparent' }, g);
        g.addEventListener('pointerdown', function () { oynadi = false; }, true); T.tut(g, { ad: BUYUK[k], al: function () { }, cek: function (x, y) { if (!oynadi) { oynadi = at.dur = true; elde = top(uc.ust, k, r); } son2 = [x, y]; yerKoy(elde, x, y); }, tus: function (d) { oynadi = false; dugme(k, d, t.topYer); }, koy: function () { at.dur = false; if (!elde) return; elde.remove(); elde = null; if (Math.hypot(son2[0] - G.ax, son2[1] - G.y) < G.ra * 1.15) dugme(k, 1, son2); else uc.ekle(top(uc.ust, k, r), son2, t.topYer, .45, {}); } });
        g.addEventListener('pointerup', function () { if (!oynadi) dugme(k, 1, t.topYer); });
      }

      /* tepsinin sayıları, kart ve titreme: hep görünen atomu anlatır (yoldaki, daha dağılmamış ya da duran) */
      function eldeki() { var h = U || at.ham || D; at.titre = titreme(h); sinirYaz(tp, D, at, TUR, U); kart.yaz(h.p); }
      S.hazir = function () {
        U = null; gir = 0; gorulen = 0; yan = 1; at.dur = false; at.esitle(D.p, D.n, D.e); at.yer(G.ax, G.y, 1); eldeki(); levhaCiz(kat.lev, G.x0, G.x1 + CAP * G.sy, G.y, G.yh, G.k, D.guc, D.ters);
        /* önceki en çok üç atomun izi; en yenisinin ucunda adı da yazar */
        kat.onceki.textContent = ''; izler.forEach(function (q, i) {
          var yeni = i === izler.length - 1, z = q.iz[q.iz.length - 1], x = X(z[0]), y = Y(z[1]), b = G.yazi, r = yeni ? '#9AA8C4' : '#C3CBD8'; A.cizgi(kat.onceki, yolu(q.iz), G.ince ? 2.4 : 4, yeni ? '#C3CBD8' : '#E0E6F0'); el('circle', { cx: x, cy: y, r: G.ince ? 5 : 9, fill: '#fff', stroke: r, 'stroke-width': G.ince ? 2.4 : 4 }, kat.onceki);
          if (yeni) kat.eski = A.yazi(kat.onceki, x - (G.ince ? 9 : 16), A.sinir(y + (z[1] >= 0 ? b * 1.05 : -b * .4), G.y - G.yh + b * .95, G.y + G.yh - b * .28 - 3), q.ad, { b: b, k: 700, yer: 'end', renk: '#66718C' }), ver(kat.eski, { stroke: '#F7F9FC', 'stroke-width': b * .28, 'stroke-linejoin': 'round', 'paint-order': 'stroke' });
        });
      };
      function yolu(iz) { return iz.map(function (q, i) { return (i ? 'L' : 'M') + X(q[0]).toFixed(1) + ' ' + Y(q[1]).toFixed(1); }).join(''); }
      /* titrerken yollanırsa bir arada durmayan hâliyle yola çıkar, fazlası yolda fırlar. yan: ad, atomun varacağı yanın öteki yanında yazar ki levhaya binmesin */
      S.basla = function () { var h = at.ham, d = {}, k; for (k in D) d[k] = D[k]; if (h) { d.p = h.p; d.n = h.n; d.e = h.e; at.vazgec(); } else at.esitle(D.p, D.n, D.e, true); U = Ucus(d); S.U = U; gir = 1e-6; yan = Ucus(d).bitir().y > .15 ? -1 : 1; if (kat.eski) kat.eski.style.display = 'none'; eldeki(); };
      S.yer = function () { return U && { x: U.x, y: U.y, son: U.son, p: U.p, n: U.n, e: U.e, X: at.x, Y: at.y, gir: gir }; };
      S.ciz = function () {
        var git = !!U, L = okL(Math.min(8, D.v + (S.uzat || 0))), q = git ? U : at.ham || D, r = at.r * at.k; kat.ok.g.style.opacity = git ? 0 : 1; if (!git) kat.ok.ciz(okBas(), G.y, L, 0); kat.tut.g.style.display = git ? 'none' : ''; kat.tut.yer(okBas() + L + G.r, G.y); kat.hiz.style.display = git ? 'none' : ''; ver(kat.hiz, { x: okBas() + Math.max(L / 2, G.yazi), y: G.y - (G.ince ? 20 : 34) });
        yerKoy(kat.hedef, G.ex + G.dw / 2, Y(D.hedef)); if (kat.htut) kat.htut.yer(G.ex + G.dw + (G.ince ? 6 : 10) + G.r2, Y(D.hedef));
        ver(kat.iz, { d: git ? yolu(U.iz.concat([[U.x, U.y]])) : '' });
        /* yük işareti atom dururken bulutun kenarında, yolda adının yanındadır */
        kat.yuk.yaz(q.p - q.e); var m = 0, ax = 0, ay = 0, c = G.yazi, iw = q.p === q.e ? 0 : c * (Math.abs(q.p - q.e) > 9 ? 3.3 : Math.abs(q.p - q.e) > 1 ? 2.4 : 1.7), ad = EL[q.p][0];
        if (git) { kat.ad.style.display = ''; if (kat.ad.textContent !== ad) { kat.ad.textContent = ad; kat.adw = kat.ad.getComputedTextLength(); } kat.ad.style.opacity = A.sinir(gir * 4 - 3, 0, 1); m = A.yumusak(gir); ax = A.sinir(at.x, G.ax, G.ex - 6 - kat.adw / 2 - iw); ay = at.y + c * .35 + yan * (r * .84 + c * .78); ver(kat.ad, { x: ax, y: ay }); } else kat.ad.style.display = 'none';
        yerKoy(kat.yuk.g, karis(at.x + r * .74, ax + kat.adw / 2 + c * .95, m), karis(at.y - r * .74, ay - c * .36, m), 1 - .2 * m);
      };

      /* yolda fırlayanlar: çekirdekten çıkan, bir de artık tutunamayan elektronlar */
      function parca(o) {
        var x = X(o.x), y = Y(o.y), r = G.ince ? 5.2 : 9, L = G.ince ? 62 : 120, a = -1.1 - (gorulen % 3) * .5, yn = o.y < -1 ? -1 : 1, i; function git(t, a, L, s) { uc.ekle(top(uc.ust, t, s), [x, y], [x + Math.cos(a) * L, y + Math.sin(a) * L * yn], 1.1, { sol: true }); }
        for (i = 0; i < Math.min(o.fe, 6); i++) git('e', a - .7 - i * .45, L * .8, r * .8); if (o.tur === 'yut') return; git(o.tur, a, L * (o.tur === 'a' ? 1.1 : 1), r);
        var h = el('circle', { r: r * 1.6, fill: 'none', stroke: I, 'stroke-width': 2 }, el('g', {}, uc.ust)); uc.ekle(h.parentNode, [x, y], [x, y], .5, { sol: true });
      }
      S.kare = function (dt) {
        if (U) {
          if (gir < 1) { gir = Math.min(1, gir + dt / TG); var k = gir, d = X(0) - G.ax, m = D.v * G.sx * TG; at.yer(G.ax + (3 * k * k - 2 * k * k * k) * d + (k * k * k - k * k) * Math.min(m, d * 2.8), G.y, karis(1, G.kc, A.yumusak(k))); }
          else if (!U.son) { U.adim(dt); while (gorulen < U.olay.length) { var o = U.olay[gorulen]; parca(o); gorulen++; at.esitle(o.p, o.n, o.e); eldeki(); } at.yer(X(U.x), Y(U.y), G.kc); if (U.son) { var ad = EL[U.p][0], z = JSON.stringify(U.iz); izler = izler.filter(function (q) { return q.ad !== ad || JSON.stringify(q.iz) !== z; }).concat({ iz: U.iz, ad: ad }).slice(-3); T.soyle(ad + (U.son === 'levha' ? ' levhaya yapıştı.' : ' ekrana vardı.')); } }
          S.ciz();
        } else if (kat.yuk) { var h = at.ham || D; kat.yuk.yaz(h.p - h.e); }
        at.kare(dt); uc.kare(dt); kart.kare(dt);
      };
      return S;
    }
  }, { gorev: { soru: 'Karbon karbon kalsın. Hedefe nasıl varır?', kur: { p: 6, n: 6, e: 6, v: 4, guc: 1, ters: 0, hedef: -2 }, kilit: ['p', 'hedef'] } });

  $('#phet').onclick = function () { A.ac({ baslik: 'PhET: Atom kur', phet: 'https://phet.colorado.edu/sims/html/build-an-atom/latest/build-an-atom_tr.html' }); };
  A.basla({ dosya: '__AD__', yol: ['Giriş', 'Kavramlar', 'Deney', 'Tartışma'] });
})();

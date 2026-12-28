/* Kütle ve ağırlık: slaytların sahneleri. Yerleri ve sözleri ders/agirlik.html içinde.
   Yük birimi elmadır (çanta 5, kavun 6 elma). Uzama birimi: ince ayarlı (sertliği 1 olan) yayı bir elmanın Dünya'da uzattığı kadar, gerçekte 4 santimetre.
   Renkler: kırmızı ok ağırlık, sarı ok itme, mavi çanta ve kütle, yeşil elma. */
(function () {
  'use strict';
  var A = window.Sunum, R = A.renk, el = A.el, ver = A.ver, $ = A.$, RAD = Math.PI / 180, ADIM = 1 / 480;
  var YERLER = [
    { ad: 'Dünya', g: 1, gok: '#EAF4FB', toprak: '#B9DDB0' }, { ad: 'Ay', g: .165, gok: '#E4E6ED', toprak: '#B4B9C7' },
    { ad: 'Mars', g: .38, gok: '#FBE9DE', toprak: '#E0A582' }, { ad: 'Jüpiter', g: 2.53, gok: '#F8EFE0', toprak: '#D9B98F' }];
  var ELMA = '#8CC04B', YAPRAK = '#3F7F3A', TAHTA = '#DDB07A', TAHTA2 = '#A56F2C', METAL = '#C6CFE4', SOLUK = '#B9C5DA', CANTA = 5, KAVUN = 6;
  var resim = function (kok) { return $('.resim svg', kok); };
  function ekle() { var s = {}; Array.prototype.forEach.call(arguments, function (o) { for (var k in o) s[k] = o[k]; }); return s; }
  function yerles(g, x, y, a, b) { ver(g, { transform: 'translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ')' + (a ? ' rotate(' + a.toFixed(2) + ')' : '') + (b !== undefined && b !== 1 ? ' scale(' + b.toFixed(3) + ')' : '') }); }
  function goster(g, v) { g.style.display = v ? '' : 'none'; }

  /* ================= hesap =================
     Yay: (M + BOS) x'' = 245 (M g - K x) - c x'.  245 = 9,8 / 0,04. BOS: boş sepetin ataleti; sepetin kendi ağırlığı sayılmaz (sıfır çizgisi boş sepete göredir).
     d: telin kalınlığı 1..2. Aynı boyda, aynı halkalı yayda sertlik telin dördüncü kuvvetiyle büyür. */
  var BOS = .5, XMAX = 6.5, OM = 245, ENHIZ = 32;                               // ENHIZ: sert yayda bütün yük birden kalkınca sepet göz izleyemeyecek kadar hızlı fırlamasın
  function sertlik(d) { return .5 * d * d * d * d; }
  function uzama(M, g, d) { return Math.min(XMAX, M * g / sertlik(d)); }
  function Asili(o) {
    var S = { x: 0, v: 0, M: o.M || 0, g: YERLER[o.yer || 0].g, d: o.d || 1.19, elle: null, son: XMAX }, art = 0; S.gh = S.g; S.dh = S.d;
    S.yuk = function (M) { if (M > S.M) S.v *= (S.M + BOS) / (M + BOS); S.M = M; };                      // duran bir şey eklenince sürat paylaşılır
    S.denge = function () { return Math.min(S.son, S.M * S.gh / sertlik(S.dh)); };
    S.otur = function () { S.g = S.gh; S.d = S.dh; S.x = S.denge(); S.v = 0; };
    S.durdu = function () { return S.elle === null && Math.abs(S.v) < .03 && Math.abs(S.x - S.denge()) < .012; };
    function adim(h) {
      S.g += (S.gh - S.g) * h * 7; S.d += (S.dh - S.d) * h * 14; if (S.elle !== null) { var e = S.x; S.x += (S.elle - S.x) * h * 26; S.v = (S.x - e) / h * .4; return; }
      var K = sertlik(S.d), m = S.M + BOS, w = Math.sqrt(OM * m), a = OM * (S.M * S.g - K * S.x) - Math.max(Math.sqrt(K) * Math.max(26, .8 * w), 14 * K) * S.v; if (S.x < 0) a -= OM * 40 * S.x + 1.8 * w * 6.3 * S.v;      // yayın halkaları birbirine değer: sertçe durur
      S.v = A.sinir(S.v + a / m * h, -ENHIZ, ENHIZ); S.x += S.v * h; if (S.x > S.son) { S.x = S.son; S.v = S.v > 3 ? -S.v * .12 : 0; }              // sepet yere değer
    }
    S.adim = function (dt) { art += dt; while (art >= ADIM) { art -= ADIM; adim(ADIM); } }; return S;
  }
  /* eşit kollu terazi: iki yanın farkı kolu eğer, kolun kendi ağırlığı ortaya getirir. Çekim ikisini de aynı ölçüde değiştirir: durduğu yer değişmez, yalnız yavaşlar */
  function Kol() {
    var T = { a: 0, v: 0, sol: 0, sag: 0, g: 1 }, art = 0, SON = .27; T.denge = function () { return A.sinir(Math.atan2(T.sol - T.sag, 14), -SON, SON); };
    T.durdu = function () { return Math.abs(T.v) < .012 && Math.abs(T.a - T.denge()) < .006; }; T.otur = function () { T.a = T.denge(); T.v = 0; };
    function adim(h) { T.v += (11.7 * T.g * ((T.sol - T.sag) * Math.cos(T.a) - 14 * Math.sin(T.a)) / (6 + T.sol + T.sag) - 2 * T.v) * h; T.a += T.v * h; if (Math.abs(T.a) > SON) { T.a = T.a > 0 ? SON : -SON; T.v *= -.15; } }
    T.adim = function (dt) { art += dt; while (art >= ADIM) { art -= ADIM; adim(ADIM); } }; return T;                    // a > 0: sol ağır
  }

  /* ================= çizim ================= */
  var ELMAP = 'M0-46C22-70 74-57 71-4 69 41 38 70 16 65Q0 59-16 65C-38 70-69 41-71-4-74-57-22-70 0-46Z', YAPP = 'M7-65C20-94 52-90 61-79 50-59 24-53 7-65Z';
  /* ortası (0, 0), yarıçapı r */
  function elma(ust, r) { var g = el('g', {}, ust), k = r / 69, i = el('g', { transform: 'scale(' + k + ')', stroke: R.ink, 'stroke-width': Math.max(2, r * .16) / k, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, g); el('path', { d: 'M0-44Q1-65 9-80', fill: 'none' }, i); el('path', { d: ELMAP, fill: ELMA }, i); el('path', { d: YAPP, fill: YAPRAK }, i); return g; }
  /* (0, 0) sapının tepesi, b boyu. acilir: önü aşağı katlanır, içindekiler görünür: g.ac(0..1), g.ic: içindeki eşyalar */
  function canta(ust, b, acilir) {
    var g = el('g', {}, ust), w = acilir ? Math.max(2.6, b * .031) : Math.max(2.2, b * .045), K = '#2B5FAE', dis = g, kapak, s = 'M' + -b * .13 + ' ' + b * .22 + 'C' + -b * .13 + ' ' + -b * .03 + ' ' + b * .13 + ' ' + -b * .03 + ' ' + b * .13 + ' ' + b * .22; A.cizgi(g, s, b * .06 + w * 1.6); A.cizgi(g, s, b * .06, K);
    A.kutu(g, -b * .47, b * .56, b * .2, b * .36, b * .07, K, w); A.kutu(g, b * .27, b * .56, b * .2, b * .36, b * .07, K, w);
    if (acilir) {
      kapak = A.kutu(g, -b * .25, b * .86, b * .5, b * .14, b * .09, '#8FB8EC', w); A.kutu(g, -b * .37, b * .14, b * .74, b * .86, b * .25, '#1F4480', w); dis.ic = [];
      var esya = function (x, y, a) { var q = el('g', {}, dis); dis.ic.push({ g: q, x: x * b, y: y * b, a: a }); return q; }, q = esya(.215, .5, 14);
      A.sekil(q, 'M' + -b * .03 + ' ' + b * .24 + 'V' + -b * .13 + 'L0 ' + -b * .21 + 'L' + b * .03 + ' ' + -b * .13 + 'V' + b * .24 + 'Z', R.sari, w * .7); q = esya(-.2, .655, -5); A.kutu(q, -b * .105, -b * .24, b * .21, b * .5, b * .02, '#D9546B', w * .8); A.cizgi(q, 'M' + -b * .055 + ' ' + -b * .24 + 'V' + b * .26, w * .7);
      q = esya(.03, .63, 3); A.kutu(q, -b * .055, -b * .3, b * .11, b * .09, b * .02, R.sari, w * .8); A.kutu(q, -b * .085, -b * .22, b * .17, b * .5, b * .05, '#CFE8F7', w * .8); elma(esya(.235, .795, 8), b * .108);
      A.kutu(g, -b * .37, b * .14, b * .74, b * .86, b * .25, 'none', w); g = el('g', {}, g);
      dis.ac = function (u) { var c = 1 - 1.36 * A.yumusak(u); goster(g, c > .02); ver(g, { transform: 'translate(0 ' + (b * (1 - c)).toFixed(2) + ') scale(1 ' + Math.max(.02, c).toFixed(3) + ')' }); goster(kapak, c < 0); ver(kapak, { height: (b * (.14 + .86 * Math.max(0, -c))).toFixed(2) }); };
    }
    A.kutu(g, -b * .37, b * .14, b * .74, b * .86, b * .25, R.mavi, w); A.cizgi(g, 'M' + -b * .27 + ' ' + b * .47 + 'C' + -b * .25 + ' ' + b * .24 + ' ' + b * .25 + ' ' + b * .24 + ' ' + b * .27 + ' ' + b * .47, w * .9, K);
    A.kutu(g, -b * .26, b * .57, b * .52, b * .32, b * .08, '#8FB8EC', w * .9); A.cizgi(g, 'M' + -b * .17 + ' ' + b * .66 + 'H' + b * .17, w * .8, K); if (acilir) dis.ac(0); return dis;
  }
  /* ortası (0, 0) */
  function kavun(ust, r) { var g = el('g', {}, ust), w = Math.max(2.2, r * .09), d = ''; A.cizgi(g, 'M0 ' + -r * .9 + 'Q' + r * .02 + ' ' + -r * 1.14 + ' ' + r * .2 + ' ' + -r * 1.16, w * 1.5, YAPRAK); el('ellipse', { rx: r, ry: r * .92, fill: '#F3D98B', stroke: R.ink, 'stroke-width': w }, g); [-.62, -.22, .22, .62].forEach(function (k) { d += 'M' + k * r * .35 + ' ' + -r * .78 + 'Q' + k * r * 1.35 + ' 0 ' + k * r * .35 + ' ' + r * .78; }); A.cizgi(g, d, w * .8, '#C9A24A'); return g; }
  /* tabanının ortası (0, 0); en: b, boy: b * .8. acik: içi görünür, n elma */
  var KBOY = .82;
  /* kutudaki n elmanın ortaları: üst sıra da ortalıdır; r elmanın yarıçapı */
  function kutuYigin(n, r) { var L = [], i, m; for (i = 0; i < n; i++) { m = i > 2 ? n - 3 : Math.min(n, 3); L.push(i > 2 ? [(i - 3 - (m - 1) / 2) * r * 1.93, -r * 3.04] : [(n < 3 ? i - (m - 1) / 2 : i - 1) * r * 2.05, -r * 1.18]); } return L; }
  function kutu(ust, b, acik, n) {
    var g = el('g', {}, ust), h = b * KBOY, w = Math.max(2.2, b * .032), r = b * .148, K = '#D9A76A', K2 = '#F0D9AE';
    if (!acik) { A.kutu(g, -b / 2, -h, b, h, b * .03, K, w); el('rect', { x: -b * .09, y: -h + w / 2, width: b * .18, height: h * .24, fill: K2 }, g); A.cizgi(g, 'M' + -b / 2 + ' ' + -h * .76 + 'H' + b / 2, w * .8, TAHTA2); A.yazi(g, 0, -h * .14, '?', { b: b * .54, k: 700 }); return g; }
    el('rect', { x: -b / 2, y: -h, width: b, height: h, fill: '#8A5A2B' }, g); kutuYigin(n, r).forEach(function (p) { yerles(elma(g, r), p[0], p[1]); });
    A.sekil(g, 'M' + -b / 2 + ' ' + -h + 'l' + -b * .1 + ' ' + -b * .17 + 'h' + b * .16 + 'l' + b * .1 + ' ' + b * .17 + 'ZM' + b / 2 + ' ' + -h + 'l' + b * .1 + ' ' + -b * .17 + 'h' + -b * .16 + 'l' + -b * .1 + ' ' + b * .17 + 'Z', K, w); el('path', { d: 'M' + -b / 2 + ' ' + -h + 'V0H' + b / 2 + 'V' + -h, fill: 'none', stroke: R.ink, 'stroke-width': w, 'stroke-linejoin': 'round' }, g); A.cizgi(g, 'M' + -b / 2 + ' ' + -h + 'H' + b / 2, w * .7); return g;
  }
  /* elma kasası; tabanının ortası (0, 0), eni 5.6 r */
  function kasa(ust, r) { var g = el('g', {}, ust), w = Math.max(2, r * .15); [[-1.55, 3.3], [0, 3.42], [1.55, 3.3], [-.8, 4.3], [.8, 4.3]].reverse().forEach(function (p) { yerles(elma(g, r * .92), p[0] * r, -p[1] * r); }); A.kutu(g, -2.8 * r, -2.75 * r, 5.6 * r, 2.75 * r, r * .16, TAHTA, w); A.cizgi(g, 'M' + -2.8 * r + ' ' + -1.38 * r + 'H' + 2.8 * r, w * .8, TAHTA2); return g; }
  /* n elmanın yığını: tabanı y = 0, ortası x = 0. [[x, y], ...] r cinsinden */
  function yigin(n) { var L = [], b = n <= 3 ? n : n <= 6 ? 3 : 4, y = -1, i, s; while (n > 0) { s = Math.min(b, n); for (i = 0; i < s; i++) L.push([(i - (b - 1) / 2) * 2, y]); n -= s; b--; y -= 1.72; } return L; }
  /* gezegen: ortası (0, 0) */
  function gezegen(ust, n, r) {
    var g = el('g', {}, ust), w = A.sinir(r * .1, 2.2, 5), I = R.ink;
    function kusak(a, b, renk) { var p = Math.sqrt(1 - a * a) * r, q = Math.sqrt(1 - b * b) * r; el('path', { d: 'M' + -p + ' ' + a * r + 'H' + p + 'A' + r + ' ' + r + ' 0 0 1 ' + q + ' ' + b * r + 'H' + -q + 'A' + r + ' ' + r + ' 0 0 1 ' + -p + ' ' + a * r + 'Z', fill: renk }, g); }
    function leke(L, renk) { L.forEach(function (q) { el('ellipse', { cx: q[0] * r, cy: q[1] * r, rx: q[2] * r, ry: (q[3] || q[2]) * r, fill: renk }, g); }); }
    el('circle', { r: r, fill: ['#8FB8EC', '#DADDE6', '#D98A66', '#EBD2B0'][n] }, g);
    if (n === 0 && r > 75) el('path', { d: 'M-9.500-7.200C-8-8.800-5.500-8.300-4-8.700-2.300-9-1.500-7.300 .3-7.200 1.800-7 2-5 3-3.700 3.700-2.900 5.300-3.200 5.200-2.300 4.600-.6 2.400.6 2.100 2.500 1.900 4.600 .9 6.900-.7 7.600-2.500 7.900-2.500 5-3 3.300-3.300 2.200-4.400 1.700-4.500.3-5.500-.8-7.800.3-9.300-.9-11.200-2.500-11-5.500-9.500-7.200ZM-9.600-9.700C-10.600-11.200-8.600-11.700-7.600-12.400-6.800-13.300-7.500-14.600-6.300-15.700-4.700-17-2.300-17.300-.5-16.700 2-17.400 5.500-16.600 8-14.700 11.200-13 14.300-9.700 15.900-6.300 16-4.700 14.400-4.900 13.500-5.500 12.900-4 12.300-2 11.200-1.300 10-1.600 10.200-3.800 9.200-5 8-5.300 7.300-4.500 6.200-5 5.200-5.900 5.300-7.700 3.800-8.300 2-8.400.5-8.900-.8-9.900-2.200-10.600-3-9.600-4.400-9.900-5.900-10.800-6.600-9.800-7.800-9.300-8.500-9.100-9.200-9.100-9.600-9.700ZM11.500 4.500C13-.0 15.700 1.500 16.200 4.300 15.900 7 13.300 9 11.600 7.900 10.600 7 10.700 5.600 11.500 4.500ZM-15.700-9.200C-14.700-10.500-13.700-10-13.600-8.900-13.900-7.500-15.400-7.300-15.700-9.200Z', transform: 'scale(' + r / 20 + ')', fill: '#8CCB9B' }, g); else if (n === 0) el('path', { d: 'M-14-6Q-6-16 4-12 8-4 0 0-10 4-14-6ZM4 8Q12 2 14 8 10 16 4 8ZM-9 11Q-4 8-3 13-5 17-9 11Z', transform: 'scale(' + r / 20 + ')', fill: '#8CCB9B' }, g);
    if (n === 1) leke([[-.35, -.3, .24], [.38, .06, .3], [-.25, .5, .18], [.3, -.6, .13], [-.7, .15, .1]], '#B4B9C7');
    if (n === 2) { leke([[-.3, -.2, .4, .18], [.35, .3, .42, .2], [-.35, .55, .22, .1]], '#B9644A'); leke([[0, -.88, .3, .08]], '#F7E8DC'); }
    if (n === 3 && r > 300) { kusak(-.94, -.87, '#C99873'); kusak(-.79, -.72, '#D5A67F'); kusak(-.66, -.56, '#C99873'); } else if (n === 3) { kusak(-.72, -.45, '#C99873'); kusak(-.2, .08, '#D5A67F'); kusak(.36, .62, '#C99873'); leke([[.36, .22, .24, .13]], '#A9533F'); }
    el('circle', { r: r, fill: 'none', stroke: I, 'stroke-width': w }, g); return g;
  }
  /* sarmal yay (sarkaç ve yay dersindeki çizim): arkadaki yarımlar koyu, öndekiler açık. ciz(x, y0, y1, n halka, w telin kalınlığı) */
  function Yay(ust, r) {
    var y = [R.ink, '#9AA3B8', R.ink, '#9AA3B8', R.ink, '#EDF0F6'].map(function (k) { return el('path', { fill: 'none', stroke: k, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, ust); }), S = [], i; for (i = 0; i <= 8; i++) S.push([Math.cos(Math.PI * i / 8), Math.sin(Math.PI * i / 8)]);
    return { ciz: function (x, y0, y1, n, w) {
      var c = Math.max(2, w * .5), uc = Math.min(r * .8, (y1 - y0) * .14), a = y0 + uc, p = (y1 - uc - a) / n, e = Math.min(r * .32, p * .45), on = '', ar = '', i, k, f = function (v) { return v.toFixed(1); };
      for (i = 0; i < n; i++) for (k = 0; k <= 8; k++) { on += (k ? 'L' : 'M') + f(x - r * S[k][0]) + ' ' + f(a + p * (i + k / 16) + e * S[k][1]); ar += (k ? 'L' : 'M') + f(x + r * S[k][0]) + ' ' + f(a + p * (i + .5 + k / 16) - e * S[k][1]); }
      var u = 'M' + x + ' ' + f(y0) + 'V' + f(y0 + uc * .3) + 'L' + f(x - r) + ' ' + f(a) + 'M' + f(x - r) + ' ' + f(y1 - uc) + 'L' + x + ' ' + f(y1 - uc * .3) + 'V' + f(y1); [ar, ar, u, u, on, on].forEach(function (d, j) { ver(y[j], { d: d, 'stroke-width': (j % 2 ? w : w + c).toFixed(2) }); });
    } };
  }
  /* sepet: (0, 0) kancası, r elmanın yarıçapı, k yarı eni, h yüzeyinin derinliği (r cinsinden) */
  function sepet(ust, r, k, h) { var g = el('g', {}, ust), w = Math.max(2, r * .15); k *= r; h *= r; A.cizgi(g, 'M' + -k * .94 + ' ' + h + 'L0 0L' + k * .94 + ' ' + h, w * .8); A.sekil(g, 'M' + -k + ' ' + h + 'H' + k + 'Q' + k * .86 + ' ' + (h + r * 1.05) + ' ' + k * .62 + ' ' + (h + r * 1.05) + 'H' + -k * .62 + 'Q' + -k * .86 + ' ' + (h + r * 1.05) + ' ' + -k + ' ' + h + 'Z', METAL, w); return g; }
  /* bir yaylı tartı. o: x, y (asıldığı yer), L0 (boş yayın boyu), U (bir birim uzama), R (yayın yarıçapı), w (en ince tel), uc (ibrenin ucunun x'i), r, k, h (sepet), M, yer, d */
  function Tarti(ust, o) {
    var Z = { S: Asili(o), o: o }, S = Z.S, g = el('g', {}, ust), kalin = Math.max(2.4, o.w * 1.1), once = ''; if (o.r) Z.sepet = sepet(g, o.r, o.k, o.h); var y = Yay(g, o.R), ib = el('g', {}, g), yon = o.uc > o.x ? 1 : -1, b = kalin * 3.2;
    A.cizgi(ib, 'M0 0H' + (o.uc - o.x - yon * b * .8), kalin); A.sekil(ib, 'M' + (o.uc - o.x) + ' 0l' + -yon * b * 1.25 + ' ' + -b * .62 + 'v' + b * 1.24 + 'Z', R.ink, 1.5); el('circle', { r: kalin * 1.35, fill: '#fff', stroke: R.ink, 'stroke-width': kalin * .8 }, ib);
    Z.uc = function (x) { return o.y + o.L0 + (x === undefined ? S.x : x) * o.U; };
    Z.ciz = function () { var u = Z.uc(), a = u.toFixed(2) + '/' + S.d.toFixed(3); if (a === once) return; once = a; y.ciz(o.x, o.y, u, 6, o.w * S.d); yerles(ib, o.x, u); if (Z.sepet) yerles(Z.sepet, o.x, u); }; Z.g = g; return Z;
  }
  /* boş çubuk: ibreler ona değer. (x, y0) sıfırın yeri, k yarı eni, boy: sıfırdan aşağısı */
  function cubuk(ust, x, y0, k, boy, w) { var g = el('g', {}, ust); A.kutu(g, x - k, y0 - k * .55, 2 * k, boy + k * .55, Math.min(8, k * .3), '#fff', w); A.cizgi(g, 'M' + (x - k + w) + ' ' + y0 + 'H' + (x + k - w), w * .7, '#8C9BB5'); return g; }
  /* telin kalınlığını gösteren yol: soldan sağa kalınlaşır */
  function kama(ust, x0, x1, y, r) { var a = r * .12, b = r * .5; return el('path', { d: 'M' + x0 + ' ' + (y - a) + 'L' + x1 + ' ' + (y - b) + 'V' + (y + b) + 'L' + x0 + ' ' + (y + a) + 'Z', fill: SOLUK, stroke: SOLUK, 'stroke-width': 3, 'stroke-linejoin': 'round' }, ust); }
  /* konu ekranlarının turuncu tutamağı */
  function turuncu(svg, ust, r, p) { var g = el('g', {}, ust); el('circle', { r: r * 1.9, fill: 'transparent' }, g); el('circle', { r: r, fill: R.tut, stroke: R.ink, 'stroke-width': r * .2 }, g); A.cizgi(g, 'M-7 0H7M-3-4-8 0-3 4M3-4 8 0 3 4', 2.6).setAttribute('transform', 'scale(' + r / 16 + ')'); A.tut(svg, g, p); return { g: g, yer: function (x, y) { yerles(g, x, y); } }; }
  /* eşit kollu terazi. o: x, y (yer), kol, h (dayandığı yerin yüksekliği), r (elma), b (çantanın boyu) */
  function Terazi(ust, o) {
    var Z = { T: Kol(), o: o }, r = o.r, w = Math.max(2.4, r * .2), g = el('g', {}, ust), Y = o.y - o.h, ip = o.h * .6, L = o.kol; Z.g = g;
    A.sekil(g, 'M' + (o.x - r * 3) + ' ' + o.y + 'l' + r * .8 + ' ' + -r * 1.1 + 'h' + r * 4.4 + 'l' + r * .8 + ' ' + r * 1.1 + 'Z', TAHTA, w); A.kutu(g, o.x - r * .42, Y, r * .84, o.h - r * 1.1, 2, TAHTA, w);
    var kefe = [0, 1].map(function () { var q = el('g', {}, g), s = sepet(q, r, 3.9, ip / r); q.yuk = el('g', { transform: 'translate(0 ' + ip + ')' }, q); q.s = s; return q; }); var kol = el('g', {}, g); A.kutu(kol, -L - r * .35, -r * .38, 2 * L + r * .7, r * .76, r * .38, TAHTA, w); el('circle', { cx: o.x, cy: Y, r: r * .62, fill: '#fff', stroke: R.ink, 'stroke-width': w }, g); el('circle', { cx: o.x, cy: Y, r: r * .16, fill: R.ink }, g);
    Z.uc = function (i, a) { a = a === undefined ? Z.T.a : a; var s = i ? 1 : -1; return { x: o.x + s * L * Math.cos(a), y: Y - s * L * Math.sin(a) }; };
    Z.kefe = kefe; Z.ip = ip; Z.ciz = function () { yerles(kol, o.x, Y, -Z.T.a / RAD); kefe.forEach(function (q, i) { var u = Z.uc(i); yerles(q, u.x, u.y); }); };
    Z.elmaYer = function (n, i) { var p = yigin(n)[i], u = Z.uc(1); return [u.x + p[0] * r, u.y + ip + p[1] * r]; };
    return Z;
  }
  /* bir yerin göğü, toprağı ve sol üst ya da sağ üst köşede adı ile resmi */
  function yer(ust, n, x, y, w, h, ty) { var g = el('g', {}, ust); el('rect', { x: x, y: y, width: w, height: h, fill: YERLER[n].gok }, g); el('rect', { x: x - 4, y: ty, width: w + 8, height: y + h - ty + 4, fill: YERLER[n].toprak, stroke: R.ink, 'stroke-width': 4 }, g); return g; }
  function levha(svg, ad, x, y, w, h) { el('rect', { x: x, y: y, width: w, height: h, rx: 14 }, el('clipPath', { id: ad }, svg)); return el('g', { 'clip-path': 'url(#' + ad + ')' }, svg); }
  function etiket(ust, n, x, y, r, b) { yerles(gezegen(ust, n, r), x, y); A.yazi(ust, x, y + r + b * 1.12, YERLER[n].ad, { b: b, k: 700 }); }
  /* boyu L olacak kırmızı ok: kısa ok ince olur, yoksa başı gövdesinden dar kalır */
  function agirlikOku(ust, L, w) { return A.ok(ust, R.kirmizi, Math.min(w, L * .68)); }
  function sar(dt, L) { L.forEach(function (S) { S.adim(dt); }); }

  /* uzay giysili çocuk: kollar da giysili, kask öndeki kolun arkasında */
  function uzayli(o) {
    o = ekle({ ust: '#F3F6FB', alt: '#C9D3E6', sac: '#4A2C22', kal: [0, -48], om: [0, -80] }, o); var L = A.cocuk(o).split('<path'), n = L.length, i, ax = o.om[0] - o.kal[0], ay = o.om[1] - o.kal[1], l = Math.hypot(ax, ay); for (i = 1; i < n; i++) if (i < 5 || i > n - 5) L[i] = L[i].replace(/#E9B48C/g, '#DCE4F0');
    L[n - 5] += '<circle cx="' + (o.om[0] + ax / l * 22).toFixed(1) + '" cy="' + (o.om[1] + ay / l * 22).toFixed(1) + '" r="23.500" fill="#CFE8F7" fill-opacity=".3" stroke="' + R.ink + '" stroke-width="3.200"/>'; return L.join('<path');
  }
  var COCUK1 = { ust: '#7259B8', sac: '#4A2C22' };
  function kisi(n, o) { return n ? uzayli(o) : A.cocuk(ekle(COCUK1, o)); }
  /* kişiyi yazar: Çizimin iskeleti aynıysa yalnız değişen yerler değişir, her karede baştan kurulmaz (yavaş bilgisayar) */
  function kisiYaz(g, s) {
    var AD = / (d|transform|cx|cy)="([^"]*)"/g, isk = s.replace(AD, ''), L = [], m; while ((m = AD.exec(s))) L.push(m[2]);
    if (g.isk !== isk) { g.isk = isk; g.innerHTML = s; g.yeri = []; Array.prototype.forEach.call(g.querySelectorAll('*'), function (e) { Array.prototype.forEach.call(e.attributes, function (a) { if (/^(d|transform|cx|cy)$/.test(a.name)) g.yeri.push([e, a.name]); }); }); }
    else L.forEach(function (v, i) { if (v !== g.son[i]) g.yeri[i][0].setAttribute(g.yeri[i][1], v); }); g.son = L;
  }

  /* ---- 1. Kapak ve 11. Kapanış: çantayı havaya atıp tutan çocuk. Atış sürati iki yerde aynı (saniyede 1,7 metre), gerisini çekim yapar ---- */
  var HIZ = 1.7, CEKIS = .24;                                                   // CEKIS: çantayı tutarken indiği yol (metre)
  function Atan(ust, s, uzay) {
    var g = el('g', {}, ust), ic = el('g', { transform: 'scale(' + s + ')' }, g), govde = el('g', {}, ic), torba = el('g', {}, ic), M = 91, z = 0, gg = 9.8 * (uzay ? .165 : 1), tut = 4 * CEKIS / HIZ, uc = 2 * HIZ / gg, B = 62; canta(torba, B); var once = '';
    function ciz() {
      var t = z % (tut + uc), h = t < tut ? -HIZ * t + HIZ * HIZ / (4 * CEKIS) * t * t : HIZ * (t - tut) - gg * (t - tut) * (t - tut) / 2, c = Math.max(0, -h) * M, y = -129 - h * M, k = Math.max(-121 + c, y + 8);     // c: dizlerin bükülmesi, k: ellerin yeri
      if (once !== (once = c.toFixed(1) + '/' + k.toFixed(1))) kisiYaz(govde, kisi(uzay, { kal: [-c * .22, -48 + c * .78], om: [c * .05, -80 + c * .95], el: [[19, k], [-19, k]] })); yerles(torba, 0, y - B);
    }
    return { g: g, ciz: ciz, adim: function (dt) { z += dt; ciz(); }, koy: function (t) { z = t; ciz(); }, tut: tut, uc: uc };
  }
  function krater(ust, L, k) { L.forEach(function (q) { el('ellipse', { cx: q[0], cy: q[1], rx: q[2] * k, ry: q[2] * k * .27, fill: '#9BA2B5' }, ust); }); }
  A.sahne('kapak', function (kok) {
    var svg = resim(kok), a;
    return {
      boy: function () { var V = A.tuval(svg, [1366, 470], [480, 400]), Q = V.dik ? { x: 270, y: 262, s: 1.02, d: [424, 36, 23] } : { x: 900, y: 338, s: 1.27, d: [1200, 74, 44] }; el('rect', { x: -900, y: Q.y, width: V.w + 1800, height: V.h * 2, fill: YERLER[1].toprak }, svg); A.cizgi(svg, 'M-900 ' + Q.y + 'H' + (V.w + 900), 5); krater(svg, V.dik ? [[60, 292, 60], [410, 288, 44]] : [[210, 386, 74], [560, 372, 44], [1230, 382, 66], [-160, 380, 50], [1560, 384, 60]], 1); yerles(gezegen(svg, 0, Q.d[2]), Q.d[0], Q.d[1]); a = Atan(svg, Q.s, 1); yerles(a.g, Q.x, Q.y); a.koy(A.az ? a.tut + a.uc / 2 : 0); },
      kare: function (dt) { if (!A.az) a.adim(dt); }
    };
  });
  A.sahne('kapanis', function (kok) {
    var svg = resim(kok), L = [];
    return {
      boy: function () {
        var V = A.tuval(svg, [1366, 420], [480, 330]), y = V.dik ? 246 : 306, o = V.w / 2, s = V.dik ? .9 : 1.12; L = [0, 1].map(function (n) { var x0 = n ? o : -900; el('rect', { x: x0, y: y, width: o + 900, height: V.h * 2, fill: YERLER[n].toprak }, svg); return Atan(svg, s, n); }); krater(svg, V.dik ? [[420, 276, 36]] : [[790, 352, 40], [1240, 360, 62], [1560, 356, 60]], 1); A.cizgi(svg, 'M-900 ' + y + 'H' + (V.w + 900) + 'M' + o + ' ' + y + 'V' + (V.h * 2), 5);
        L.forEach(function (a, n) { yerles(a.g, o + (n ? 1 : -1) * (V.dik ? 112 : 250), y); a.koy(A.az ? a.tut + a.uc / 2 : 0); svg.appendChild(a.g); }); var r = V.dik ? 19 : 34; yerles(gezegen(svg, 0, r), V.w - (V.dik ? 40 : 130), V.dik ? 40 : 96);
      },
      kare: function (dt) { if (!A.az) L.forEach(function (a) { a.adim(dt); }); }
    };
  });

  /* ---- 2. Tahmin: aynı çanta, aynı yay, Ay'da ---- */
  A.sahne('isinma', function (kok) {
    var svg = resim(kok), V, Q, T, torba, kat, kosu = 0, t = 0, tah = A.tahmin(svg, { bas: 0, son: 1, uzak: 200, w: A.dik() ? 9 : 14, yer: function (k) { return { x: Q.cx - Q.ck * .56, y: Q.y0 + k * 5.6 * Q.U, a: 0 }; } });
    function ciz() { T.forEach(function (z) { z.ciz(); }); yerles(torba[0], T[0].o.x, T[0].uc()); var u = kosu === 2 ? 1 : kosu === 1 ? A.yumusak(t / .9) : 0, y = Q.yer - Q.b; yerles(torba[1], T[1].o.x, y + (T[1].uc() - y) * u); }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 380], [480, 330]); Q = V.dik ? { cx: 240, ck: 42, x: 122, y: 24, L0: 42, U: 24, b: 62, yer: 292, w: 2.2, R: 9, uc: 0 } : { cx: 620, ck: 66, x: 330, y: 32, L0: 58, U: 32, b: 86, yer: 346, w: 3.1, R: 15 }; Q.y0 = Q.y + Q.L0;
        var g = levha(svg, 'agis', 0, 0, V.w, V.h); yer(g, 0, 0, 0, Q.cx, V.h, Q.yer); yer(g, 1, Q.cx, 0, V.w - Q.cx + 10, V.h, Q.yer); el('rect', { x: -10, y: Q.y - (V.dik ? 11 : 16), width: V.w + 20, height: V.dik ? 11 : 16, fill: TAHTA, stroke: R.ink, 'stroke-width': V.dik ? 3 : 4 }, g);
        cubuk(g, Q.cx, Q.y0, Q.ck, 6.3 * Q.U, V.dik ? 3 : 4); var e = V.dik ? [40, 120, 20, 20] : [120, 128, 42, 30]; etiket(g, 0, e[0], e[1], e[2], e[3]); etiket(g, 1, V.w - e[0], e[1], e[2], e[3]);
        torba = [canta(g, Q.b), canta(g, Q.b)]; T = [0, 1].map(function (n) { return Tarti(g, { x: n ? V.w - Q.x : Q.x, y: Q.y, L0: Q.L0, U: Q.U, R: Q.R, w: Q.w, uc: Q.cx + (n ? 1 : -1) * (Q.ck + 2), yer: n, M: n ? 0 : CANTA }); }); kat = el('g', {}, g);
      },
      git: function (k, canli) { T[0].S.otur(); T[1].S.M = 0; T[1].S.otur(); kosu = 0; t = 0; if (k) { if (canli) { kosu = 1; A.beklet(); } else { kosu = 2; T[1].S.M = CANTA; T[1].S.otur(); } } tah.ciz(kat); ciz(); },
      kare: function (dt) { if (kosu === 1) { t += dt; if (t >= .9) { kosu = 2; T[1].S.yuk(CANTA); } } else if (kosu === 2) { sar(dt, [T[1].S]); if (A.bekler && T[1].S.durdu()) A.goster(); } else return; ciz(); }
    };
  });

  /* ---- 3. Uzay istasyonunda süzülen çanta. Devam önünü açar: içindekiler yerinde, dışarıda çantadan çıkmış sanılacak bir şey yok ---- */
  A.sahne('istasyon', function (kok) {
    var svg = resim(kok), V, L = [], cnt, t = 0, u = 0, acil = false;
    function ciz() { L.forEach(function (q) { var a = t * q.h + q.f; yerles(q.g, q.x + Math.sin(a) * q.r, q.y + Math.cos(a * .8) * q.r * .8, q.a + Math.sin(a * .6) * q.d, q.s); }); cnt.ac(u); cnt.ic.forEach(function (q, i) { var a = t * .7 + i * 1.9; yerles(q.g, q.x + Math.sin(a) * cnt.b * .008, q.y + Math.cos(a * .8) * cnt.b * .012, q.a + Math.sin(a * .7) * 1.5); }); }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 440], [480, 400]); var d = V.dik, w = d ? 480 : 1000, x = (V.w - w) / 2, h = d ? 370 : 420, y = d ? 14 : 10, e = d ? 3 : 4; L = [];
        A.kutu(svg, x + 4, y, w - 8, h, d ? 60 : 110, '#fff', d ? 5 : 6); A.kutu(svg, x + (d ? 18 : 26), y + (d ? 16 : 22), w - (d ? 36 : 52), h - (d ? 32 : 44), d ? 46 : 90, '#F1F4FA', e);
        var px = d ? 372 : 912, py = d ? 106 : 152, pr = d ? 54 : 88, gz = el('g', { transform: 'translate(' + px + ' ' + py + ')' }, svg); el('circle', { r: pr }, el('clipPath', { id: 'pencere' }, svg)); el('circle', { r: pr + (d ? 9 : 13), fill: METAL, stroke: R.ink, 'stroke-width': e }, gz); el('circle', { r: pr, fill: R.ink }, gz); var ic = el('g', { 'clip-path': 'url(#pencere)' }, gz); yerles(gezegen(ic, 0, pr * 1.5), pr * .55, pr * 1.18); [[-.5, -.55], [.1, -.7], [-.72, -.05], [.55, -.62]].forEach(function (q) { el('circle', { cx: q[0] * pr, cy: q[1] * pr, r: d ? 1.8 : 2.6, fill: '#fff' }, ic); }); el('circle', { r: pr, fill: 'none', stroke: R.ink, 'stroke-width': e }, gz);
        function koy(g, x2, y2, a, r, d2, h2, s) { L.push({ g: g, x: x2, y: y2, a: a, r: r, d: d2, h: h2, f: L.length * 1.7, s: s || 1 }); }
        var k = el('g', {}, svg); k.innerHTML = '<g transform="translate(0 60)">' + A.cocuk(ekle(COCUK1, { el: [[-34, -92], [42, -78]], ayak: [[-26, -8], [12, -4]], kal: [-4, -48], om: [0, -80] })) + '</g>'; koy(k, d ? 122 : 350, d ? 218 : 232, 14, d ? 6 : 10, 6, .5, d ? 1.25 : 1.75);
        var b = d ? 124 : 196, c = el('g', {}, svg); cnt = canta(c, b, 1); cnt.b = b; ver(cnt, { transform: 'translate(0 ' + -b * .62 + ')' }); koy(c, d ? 316 : 632, d ? 268 : 232, 12, d ? 5 : 9, 6, .42); ciz();
      },
      git: function (k, canli) { acil = k > 0; u = acil && !canli ? 1 : 0; if (acil && canli) A.beklet(); ciz(); },
      kare: function (dt) { if (!A.az) t += dt; else if (!acil || u >= 1) return; if (acil && u < 1) { u = Math.min(1, u + dt / 1.1); if (u >= 1) A.goster(); } ciz(); }
    };
  });

  /* ---- 4. Aynı iki yay, ayrı yükler. elle: turuncu yuvarlak teli kalınlaştırır, düğmeler elma ekler. En ince telde (INCE) altı elma bile sınıra değmez: Uzama hep yükle orantılı kalır ---- */
  A.sahne('yay', function (kok) {
    var INCE = 1.19, svg = resim(kok), V, Q, T, L, D = { n: [1, 3], d: [INCE, INCE] }, elle = false, asili = false, iz, izk = 0;
    function elmalar(i) { var g = L[i].yuk; g.textContent = ''; yigin(D.n[i]).forEach(function (p) { yerles(elma(g, Q.r), p[0] * Q.r, p[1] * Q.r); }); }
    function kur(i) { elmalar(i); T[i].S.dh = D.d[i]; T[i].S.yuk(asili ? D.n[i] : 0); L[i].dug.yaz(D.n[i] + ' elma'); goster(L[i].dug.g, elle); goster(L[i].tut.g, elle); goster(L[i].kama, elle); L[i].tut.yer(L[i].k0 + (D.d[i] - INCE) / (2 - INCE) * L[i].kw, Q.ty); }
    function ciz() {
      T.forEach(function (z, i) { z.ciz(); yerles(L[i].yuk, z.o.x, z.uc() + Q.h * Q.r); }); iz.textContent = ''; if (izk > 0) { var n = Math.round(izk * 3), a, d = ''; for (a = 1; a <= n; a++) d += 'M' + (Q.cx - Q.ck * .55) + ' ' + (Q.y0 + a * Q.U) + 'H' + (Q.cx + Q.ck * .55); if (d) A.cizgi(iz, d, V.dik ? 3 : 4, '#8C9BB5'); }
      Q.el.style.opacity = asili ? 0 : 1;
    }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 390], [480, 432]); Q = V.dik ? { cx: 240, ck: 27, x: 112, y: 22, L0: 56, U: 30, r: 11.5, h: 7.4, w: 2.4, R: 11, b: 24, kw: 66 } : { cx: 620, ck: 44, x: 370, y: 28, L0: 66, U: 26, r: 14.5, h: 7.4, w: 3.1, R: 15, b: 29, kw: 130 }; Q.y0 = Q.y + Q.L0; Q.ty = Q.y + Q.L0 * .52;
        el('rect', { x: V.dik ? -60 : -900, y: Q.y - (V.dik ? 13 : 18), width: V.w + (V.dik ? 120 : 1800), height: V.dik ? 13 : 18, fill: TAHTA, stroke: R.ink, 'stroke-width': V.dik ? 3 : 4 }, svg); cubuk(svg, Q.cx, Q.y0, Q.ck, 6.5 * Q.U + 8, V.dik ? 3 : 4); iz = el('g', {}, svg);
        T = [0, 1].map(function (n) { return Tarti(svg, { x: n ? V.w - Q.x : Q.x, y: Q.y, L0: Q.L0, U: Q.U, R: Q.R, w: Q.w, uc: Q.cx + (n ? 1 : -1) * (Q.ck + 2), r: Q.r, k: 3.9, h: Q.h, d: D.d[n] }); });
        Q.el = el('g', { style: 'transition:opacity .25s' }, svg); T.forEach(function (z) { var y = z.uc(0) + (Q.h + 1.05) * Q.r, w = V.dik ? 3 : 4; A.sekil(Q.el, 'M' + (z.o.x - Q.r * 1.6) + ' ' + y + 'h' + Q.r * 3.2 + 'v' + Q.r * .7 + 'h' + -Q.r * 3.2 + 'Z', TAHTA, w); A.sekil(Q.el, 'M' + (z.o.x - Q.r * .4) + ' ' + (y + Q.r * .7) + 'h' + Q.r * .8 + 'V' + (V.h - 4) + 'h' + -Q.r * .8 + 'Z', TAHTA, w); });
        L = [0, 1].map(function (i) {
          var q = { yuk: el('g', {}, svg), kw: Q.kw }, x = T[i].o.x, u = V.dik ? 30 : 46; q.k0 = i ? x + u : x - u - Q.kw; q.kama = kama(svg, q.k0, q.k0 + Q.kw, Q.ty, V.dik ? 13 : 16); q.tut = turuncu(svg, svg, V.dik ? 14 : 17, { ad: (i ? 'Sağdaki' : 'Soldaki') + ' yayın telinin kalınlığı', cek: function (X) { D.d[i] = A.sinir(INCE + (X - q.k0) / Q.kw * (2 - INCE), INCE, 2); kur(i); ciz(); }, tus: function (d) { D.d[i] = A.sinir(D.d[i] + d * .1, INCE, 2); kur(i); ciz(); } });
          q.dug = A.dugme(svg, V.dik ? (i ? V.w - 60 : 60) : (i ? V.w - 150 : 150), V.dik ? V.h - 26 : 190, '1 elma', function () { D.n[i] = D.n[i] % 6 + 1; kur(i); ciz(); }, { b: Q.b, w: Q.b * 4.4 }); return q;
        }); [0, 1].forEach(function (i) { kur(i); T[i].S.otur(); }); ciz();
      },
      git: function (k, canli) {
        var e = k > 1; if (!canli || k < 2 || e !== elle) { elle = e; D = { n: e ? [2, 2] : [1, 3], d: [INCE, INCE] }; } asili = k > 0; izk = 0; [0, 1].forEach(function (i) { kur(i); if (!canli || !k) T[i].S.otur(); }); if (k === 1 && !canli) izk = 1; ciz();
      },
      kare: function (dt) { if (!asili) return; sar(dt, [T[0].S, T[1].S]); if (!elle && izk < 1 && T[0].S.durdu() && T[1].S.durdu()) izk = Math.min(1, izk + dt * 1.4); ciz(); }
    };
  });

  /* ---- terazinin sağ kefesine elmalar tek tek uçar: 5. ve 7. ekranlar ---- */
  function Elmaci(Z, ust, kx, ky, kasaR) {                                  // (kx, ky): elmaların çıktığı yer
    var E = { n: 0, L: [] }, r = Z.o.r; if (kasaR) yerles(kasa(ust, r), kx, ky); var kat = el('g', {}, ust);
    function duz() { E.L.forEach(function (q) { if (!q.ucan) { var i = q.i, p = yigin(Math.max(E.n, i + 1))[i]; q.hx = p[0] * r; q.hy = p[1] * r; } }); }
    E.koy = function () { if (E.n >= 8) return; var q = { g: elma(kat, r), i: E.n, ucan: 1, t: 0 }; E.n++; E.L.push(q); };
    E.al = function () { var q = E.L.filter(function (z) { return !z.don; }).pop(); if (!q) return; E.n--; if (!q.ucan) Z.T.sag--; var u = Z.uc(1); q.x0 = !q.ucan ? u.x + q.ox : q.x === undefined ? kx : q.x; q.y0 = !q.ucan ? u.y + Z.ip + q.oy : q.x === undefined ? ky - r * 3.4 : q.y; q.don = 1; q.ucan = 1; q.t = 0; duz(); };      // uçarken geri çağrılan, bulunduğu yerden döner
    E.kur = function (n) { kat.textContent = ''; E.L = []; E.n = n; for (var i = 0; i < n; i++) { var p = yigin(n)[i]; E.L.push({ g: elma(kat, r), i: i, ox: p[0] * r, oy: p[1] * r, hx: p[0] * r, hy: p[1] * r }); } Z.T.sag = n; };
    E.adim = function (dt) {
      var u = Z.uc(1); E.L = E.L.filter(function (q) {
        if (q.ucan) { q.t += dt / .55; var k = A.yumusak(q.t), p = yigin(Math.max(E.n, q.i + 1))[q.i], ax = kx, ay = ky - r * 3.4, bx = u.x + p[0] * r, by = u.y + Z.ip + p[1] * r; if (q.don) { bx = kx; by = ay; ax = q.x0; ay = q.y0; } q.x = ax + (bx - ax) * k; q.y = ay + (by - ay) * k - Math.sin(Math.PI * k) * r * 4.5; if (q.t >= 1) { if (q.don) { kat.removeChild(q.g); return false; } q.ucan = 0; q.ox = p[0] * r; q.oy = p[1] * r; Z.T.sag++; Z.T.v *= .7; duz(); } }
        return true;
      }); E.L.forEach(function (q) { if (!q.ucan) { var k = 1 - Math.exp(-dt * 12); q.ox += (q.hx - q.ox) * k; q.oy += (q.hy - q.oy) * k; } });
    };
    E.ciz = function () { var u = Z.uc(1); E.L.forEach(function (q) { if (q.ucan && q.x === undefined) { q.x = kx; q.y = ky - r * 3.4; } if (q.ucan) yerles(q.g, q.x, q.y); else yerles(q.g, u.x + q.ox, u.y + Z.ip + q.oy); }); }; E.bos = function () { return !E.L.some(function (q) { return q.ucan; }); }; return E;
  }

  /* ---- 5. Aynı yük: solda yay, sağda terazi. elle: düğmeler yükü ve elma sayısını değiştirir ---- */
  A.sahne('terazi', function (kok) {
    var svg = resim(kok), V, Q, T, Z, E, L, tur = 0, elle = false, evre = 0, t = 0, dug, TUR = [['çanta', CANTA], ['kavun', KAVUN], ['kitap', 2]];
    function nesne(ust, n, b) { if (n === 0) return canta(ust, b); var g = el('g', {}, ust); if (n === 1) { A.cizgi(g, 'M0 0L' + -b * .3 + ' ' + b * .5 + 'M0 0L' + b * .3 + ' ' + b * .5, 2.6); kavun(g, b * .36).setAttribute('transform', 'translate(0 ' + b * .66 + ')'); } else { A.cizgi(g, 'M' + -b * .16 + ' ' + b * .5 + 'L0 0L' + b * .16 + ' ' + b * .5, 2.6); A.kutu(g, -b * .3, b * .42, b * .6, b * .5, b * .05, '#D9546B', Math.max(2.4, b * .04)); A.cizgi(g, 'M' + -b * .19 + ' ' + b * .42 + 'V' + b * .92, Math.max(2.4, b * .04)); } return g; }
    function nesneKur() { L.forEach(function (g) { g.textContent = ''; nesne(g, tur, Q.b); }); dug[0].yaz(TUR[tur][0]); }
    function ciz() {
      T.ciz(); Z.ciz(); E.ciz(); var u = evre === 1 ? A.yumusak(t / .9) : evre ? 1 : 0, p = Z.uc(0), y = Q.yer - Q.b, dy = tur === 1 ? Q.b * .02 : tur === 2 ? -Q.b * .08 : 0; yerles(L[0], T.o.x, y + (T.uc() - y) * u); yerles(L[1], Q.bx + (p.x - Q.bx) * u, y + (p.y + Z.ip - Q.b - dy - y) * u - Math.sin(Math.PI * u) * Q.b * .5);
      dug.forEach(function (d) { goster(d.g, elle); });
    }
    function yukle() { T.S.yuk(TUR[tur][1]); Z.T.sol = TUR[tur][1]; }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 390], [480, 420]); Q = V.dik ? { x: 78, y: 22, L0: 44, U: 27, b: 68, yer: 358, w: 2.3, R: 10, cx: 138, ck: 15, tx: 316, kol: 88, h: 196, r: 11, bx: 206, kx: 446, ky: 358, bb: 23 } : { x: 250, y: 26, L0: 60, U: 28, b: 92, yer: 364, w: 3.1, R: 15, cx: 362, ck: 24, tx: 760, kol: 168, h: 268, r: 16.5, bx: 480, kx: 1090, ky: 364, bb: 31 };
        el('rect', { x: V.dik ? 0 : -900, y: Q.yer, width: V.w + (V.dik ? 0 : 1800), height: V.dik ? 10 : 16, fill: R.zemin }, svg); A.cizgi(svg, 'M' + (V.dik ? 0 : -900) + ' ' + Q.yer + 'H' + (V.w + (V.dik ? 0 : 900)), 4); var kw = V.dik ? 4 : 5, px = Q.x - (V.dik ? 58 : 110); A.kutu(svg, px, Q.y - (V.dik ? 13 : 18), V.dik ? 11 : 17, Q.yer - Q.y + (V.dik ? 13 : 18), 3, TAHTA, V.dik ? 3 : 4); A.kutu(svg, px, Q.y - (V.dik ? 13 : 18), Q.cx + Q.ck - px + 4, V.dik ? 13 : 18, 4, TAHTA, V.dik ? 3 : 4);
        cubuk(svg, Q.cx, Q.y + Q.L0, Q.ck, 6.5 * Q.U + 8, V.dik ? 3 : 4); T = Tarti(svg, { x: Q.x, y: Q.y, L0: Q.L0, U: Q.U, R: Q.R, w: Q.w, uc: Q.cx - Q.ck - 2 }); Z = Terazi(svg, { x: Q.tx, y: Q.yer, kol: Q.kol, h: Q.h, r: Q.r }); L = [el('g', {}, svg), el('g', {}, svg)]; E = Elmaci(Z, svg, Q.kx, Q.ky, 1);
        dug = [A.dugme(svg, V.dik ? 74 : 66, V.dik ? V.h - 24 : 200, 'çanta', function () { tur = (tur + 1) % 3; nesneKur(); yukle(); ciz(); }, { b: Q.bb, w: Q.bb * 3.9 }), A.dugme(svg, V.dik ? 224 : 1090, V.dik ? V.h - 24 : 130, 'elma koy', function () { E.koy(); }, { b: Q.bb, w: Q.bb * 5.2 }), A.dugme(svg, V.dik ? 382 : 1090, V.dik ? V.h - 24 : 196, 'elma al', function () { E.al(); }, { b: Q.bb, w: Q.bb * 5.2 })]; nesneKur(); ciz();
      },
      git: function (k, canli) {
        var e = k > 1; if (canli && e) { if (!elle) { elle = true; if (evre === 2) { evre = 3; while (E.n < CANTA) E.koy(); } ciz(); } return; } elle = e; t = 0; evre = k ? 1 : 0; tur = 0; nesneKur(); T.S.M = 0; Z.T.sol = Z.T.sag = 0; E.kur(0); if (k > 1) { evre = 3; t = 1; yukle(); E.kur(CANTA); } if (k === 1 && !canli) { evre = 3; t = 1; yukle(); E.kur(CANTA); } T.S.otur(); Z.T.otur(); ciz();
      },
      kare: function (dt) {
        if (!evre) return; t += dt; if (evre === 1 && t >= .9) { evre = 2; yukle(); Z.T.v = 0; if (elle) { evre = 3; while (E.n < CANTA) E.koy(); } } if (evre === 2 && t > 2.4 + E.n * .75) { if (E.n < CANTA) E.koy(); else evre = 3; } T.S.adim(dt); Z.T.adim(dt); E.adim(dt); ciz();
      }
    };
  });

  /* ---- 6. Dört yerde aynı çanta, üstünde ağırlık oku. Okun boyu gerçek çekimle orantılı ---- */
  A.sahne('oklar', function (kok) {
    var svg = resim(kok), V, L, u = 0, git = false, SIRA = [[1, .62], [2, .82], [0, 1.2], [3, 3.4]];
    function ciz() { L.forEach(function (q, i) { q.ok.ciz(q.x, q.y, 0, q.g * q.birim * A.yumusak(A.sinir(u * 1.6 - i * .2, 0, 1))); }); }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 420], [480, 470]); L = SIRA.map(function (s, i) {
          var d = V.dik, w = d ? 232 : 298, h = d ? 229 : 420, x = d ? (i % 2) * 248 : i * 314, y = d ? (i >> 1) * 241 : 0, cx = x + w / 2, b = d ? 62 : 116, yz = y + (d ? 104 : 196), rr = s[1] * (d ? 112 : 170), g = levha(svg, 'dort' + i, x, y, w, h); el('rect', { x: x, y: y, width: w, height: h, fill: YERLER[s[0]].gok }, g);
          yerles(gezegen(g, s[0], rr), cx, yz + rr); canta(g, b).setAttribute('transform', 'translate(' + cx + ' ' + (yz - b - (d ? 1 : 2)) + ')'); A.yazi(g, x + (d ? 12 : 20), y + (d ? 28 : 42), YERLER[s[0]].ad, { yer: 'start', b: d ? 22 : 30, k: 700 });
          return { x: cx, y: yz - b * .42, g: YERLER[s[0]].g, birim: d ? 55 : 98, ok: agirlikOku(g, YERLER[s[0]].g * (d ? 55 : 98), d ? 12 : 20) };
        }); ciz();
      },
      git: function (k, canli) { git = k > 0; if (!canli || !k) u = k ? 1 : 0; ciz(); }, kare: function (dt) { if (git && u < 1) { u = Math.min(1, u + dt / 1.5); ciz(); } }
    };
  });

  /* ---- 7. Aynı terazi Dünya'da ve Ay'da: elmalar tek tek konur ---- */
  A.sahne('ay', function (kok) {
    var svg = resim(kok), V, L, t = 0, git = false;
    function ciz() { L.forEach(function (q) { q.Z.ciz(); q.E.ciz(); }); }
    function bitti() { var q = L[1]; return q.E.n === CANTA && q.E.bos() && q.Z.T.durdu(); }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 430], [480, 470]); var d = V.dik; L = [0, 1].map(function (n) {
          var w = d ? 480 : 612, h = d ? 229 : 430, x = d ? 0 : n * 628, y = d ? n * 241 : 0, r = d ? 11 : 17, yy = y + h - (d ? 18 : 34), g = levha(svg, 'aya' + n, x, y, w, h); yer(g, n, x, y, w, h, yy); etiket(g, n, x + (d ? 44 : 74), y + (d ? 34 : 60), d ? 20 : 38, d ? 20 : 30);
          var Z = Terazi(g, { x: x + (d ? 236 : 316), y: yy, kol: d ? 98 : 142, h: d ? 168 : 288, r: r }), b = d ? 60 : 96; canta(Z.kefe[0].yuk, b).setAttribute('transform', 'translate(0 ' + -b + ')'); Z.T.g = YERLER[n].g; Z.T.sol = CANTA; return { Z: Z, E: Elmaci(Z, g, x + (d ? 428 : 548), yy, 1) };
        });
      },
      git: function (k, canli) { if (!canli || k < 2) { t = 0; L[0].E.kur(CANTA); L[1].E.kur(k ? (canli ? 0 : CANTA) : 0); L.forEach(function (q) { q.Z.T.otur(); }); } git = k > 0; if (k > 1 && canli && !bitti()) A.beklet(); ciz(); },
      kare: function (dt) { if (!git) return; if (A.bekler && bitti()) A.goster(); t += dt; var q = L[1]; if (q.E.n < CANTA && t > .2 + q.E.n * .7) q.E.koy(); L.forEach(function (z) { z.Z.T.adim(dt); z.E.adim(dt); }); ciz(); }
    };
  });

  /* ---- 9. Tekerlekli dolap: aynı itiş iki yerde aynı süratlendirir; kaldırmak yalnız Ay'da kolay ---- */
  A.sahne('dolap', function (kok) {
    var svg = resim(kok), V, L, Q, x = 0, v = 0, t = 0, ev = 0, kal = 0, ITME = .62, SURE = 2.6, bit = SURE, sirada = false, dingin = false;     // ev: 0 bekler, 1 iter (bit: itişin sonu), 2 kaldırır; sirada: önce durur, sonra kaldırır; dingin: kıpırdayan yok, çizim durur
    function dolapCiz(ust, s) { var g = el('g', {}, ust), w = 92 * s, h = 116 * s, k = Math.max(2.6, 4 * s), a = 9 * s; A.kutu(g, 0, -h, w, h - a, 5 * s, '#9BB5D9', k); [0, 1].forEach(function (i) { A.kutu(g, 6 * s + i * (w / 2 - 3 * s), -h + 7 * s, w / 2 - 9 * s, h - a - 14 * s, 3 * s, '#B9CDE8', k * .8); }); A.cizgi(g, 'M' + (w / 2 - 7 * s) + ' ' + -h * .74 + 'v' + 13 * s + 'M' + (w / 2 + 7 * s) + ' ' + -h * .74 + 'v' + 13 * s, k); [16, 76].forEach(function (q) { el('circle', { cx: q * s, cy: -a * .62, r: a * .62, fill: '#fff', stroke: R.ink, 'stroke-width': k * .9 }, g); }); return g; }
    function itis() { return ev === 1 ? A.sinir(Math.min(t, bit - t) * 5, 0, 1) : 0; }
    function ciz() {
      var u = A.yumusak(kal), z = ev === 2 && !A.az ? Math.sin(t * 9) * A.sinir(4 - t, 0, 1) : 0; L.forEach(function (q, n) {
        var X = Q.x + x * Q.m, y = n ? u * 25 * Q.s : 0, f = x * 5.6, ay = function (p) { return [Math.sin(p) * 15 - 16, -Math.max(0, Math.cos(p)) * 8]; }, alt = n ? y / Q.s : 0; yerles(q.dolap, X, q.y - y);
        var g = Math.min(1, x / .2), a = [-10, -45, 6, -73, 34, -66, 34, -54].concat([[-30, -4], [f, f + Math.PI]].reduce(function (o, q) { var u = ay(q[0]), v = ay(q[1]); return [o[0] + (u[0] - o[0]) * g, u[1] * g, o[1] + (v[0] - o[1]) * g, v[1] * g]; }));
        var c = [-12 + (n ? alt * .2 : z * .3), -38 - alt * .35, 6 + (n ? 0 : z * .5), -62 - alt * .6, 36, -12 - alt, 38, -12 - alt, -22, 0, 6, 0], e = ev === 2 ? A.yumusak(t / .45) : 0; a = a.map(function (v, i) { return v + (c[i] - v) * e; });
        kisiYaz(q.kisi, '<g transform="translate(' + (X - 36 * Q.s * 1.06).toFixed(2) + ' ' + q.y + ') scale(' + Q.s * 1.06 + ')">' + kisi(n, { agiz: n && kal > .6 ? 1 : 0, kal: [a[0], a[1]], om: [a[2], a[3]], el: [[a[4], a[5]], [a[6], a[7]]], ayak: [[a[8], a[9]], [a[10], a[11]]] }) + '</g>');
        q.it.ciz(X + 92 * Q.s + 6, q.y - 62 * Q.s, Q.s * 52 * itis(), 0); q.ag.ciz(X + 46 * Q.s, q.y - y - 62 * Q.s, 0, ev === 2 ? YERLER[n].g * 82 * Q.s * Math.min(1, t * 2.5) : 0);
      });
    }
    function adim(dt) { t += dt; if (ev === 1) { v = Math.max(0, v + (t < bit ? ITME * itis() : -ITME * 1.5) * dt); x += v * dt; if (sirada && t >= bit && !v) { sirada = false; ev = 2; t = 0; } } else if (ev === 2 && t > .5) kal = Math.min(1, kal + dt / 1.5); }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 420], [480, 400]); var d = V.dik, H = d ? 194 : 202; Q = d ? { s: 1, m: 48, x: 110 } : { s: 1.14, m: 150, x: 330 }; L = [0, 1].map(function (n) {
          var y = n * (H + (d ? 12 : 16)), yy = y + H - (d ? 26 : 32), g = levha(svg, 'dola' + n, 0, y, V.w, H); yer(g, n, 0, y, V.w, H, yy); etiket(g, n, V.w - (d ? 44 : 76), y + (d ? 34 : 56), d ? 19 : 34, d ? 20 : 30); var q = { y: yy, kisi: null }; q.dolap = dolapCiz(g, Q.s); q.kisi = el('g', {}, g); q.it = A.ok(g, R.sari, d ? 12 : 15); q.ag = agirlikOku(g, YERLER[n].g * 82 * Q.s, d ? 12 : 15); return q;
        });
      },
      git: function (k, canli) { if (k === 3 && canli) { if (kal < 1) A.beklet(); return; } dingin = false; if (k === 2 && canli && ev === 1 && (v || t < bit)) { bit = Math.min(bit, t + .2); sirada = true; return; } sirada = false; bit = SURE; t = 0; v = 0; kal = 0; if (k < 2) x = 0; ev = Math.min(k, 2); if (!canli && k) { x = 0; ev = 1; for (var i = 0; i < 500; i++) adim(.01); if (k > 1) { ev = 2; t = 2; kal = 1; } } ciz(); },
      kare: function (dt) { if (A.bekler && kal >= 1) A.goster(); if (!ev || dingin) return; for (var i = 0; i < 4; i++) adim(dt / 4); ciz(); dingin = ev === 1 ? t >= bit && !v && !sirada : kal >= 1 && t > 4; }
    };
  });

  /* ---- 8 ve 10. Kendi tartını kur: iki yaylı tartı, ortada boş çubuk. Her yanın yeri (gezegen), telinin kalınlığı ve sepetindekiler ayrı; çubuktaki çizgileri çocuk koyar; kutunun içini çocuk doldurur.
     Bir birim uzama her ekranda sepetin inebileceği yolun 6,5'ta biridir: Aynı kurulum her ekranda aynı oranda uzar ---- */
  var CIZ = 6;
  A.deneme({
    ad: 'İki yaylı tartı, ortada boş çubuk', bas: null,
    sorular: ['Kendi tartını kur. Kurcala, bak ne oluyor.', 'Kavun kaç elma eder? Tartarak bul.', 'Biri Dünya’da, biri Ay’da. Yaylar eşit uzasın.', 'Üç elma yayı bir elmadan az uzatsın. Olur mu?', 'Arkadaşına kur: Kutuda kaç elma var?'],
    kur: { yer: [0, 1], d: [1.2, 1.2], e: [2, 2], kavun: 0, kutu: 0, ici: 4, c: [0, 0, 0, 0, 0, 0], acik: 0 },
    kod: [['yer', 0, 3, 1, 2], ['d', 1, 2, .01, 2], ['e', 0, 6, 1, 2], ['kavun', 0, 2, 1], ['kutu', 0, 2, 1], ['ici', 0, 6, 1], ['c', 0, 6.5, .05, CIZ]],
    kipirda: function (T) { return function (k) { T.sahne.zipla(k); }; },
    sahne: function (T) {
      var S = T.sahne = {}, D = T.D, G, svg, P, Q, kat, elmalar = [[], []], ucan = [], eller = [], kavunS, kutuS, cizgiG, zip, sonCizgi = -1; T.svg.parentNode.parentNode.classList.add('dugmesiz');
      S.yuk = function (i) { return D.e[i] + (D.kavun === i + 1 ? KAVUN : 0) + (D.kutu === i + 1 ? D.ici : 0); };
      /* ---- yerleşim: sepetteki kavun, elma yığını ve kutu yan yana, ortalanmış ---- */
      function diz(i) {
        var r = Q.r, a = D.kavun === i + 1 ? 3.9 : 0, b = Math.min(3, D.e[i]) * 2, c = D.kutu === i + 1 ? 4.9 : 0, x = -(a + b + c) / 2, Y = yigin(D.e[i]); if (a) { kavunS.hx = (x + a / 2) * r; kavunS.hy = -1.85 * r; }
        elmalar[i].forEach(function (s, n) { s.hx = (x + a + b / 2 + Y[n][0]) * r; s.hy = Y[n][1] * r; }); if (c) { kutuS.hx = (x + a + b + c / 2) * r; kutuS.hy = 0; }
      }
      function capa(s) { return s.yer === 'el' ? [0, 0] : s.yer ? [P[s.yer - 1].o.x, P[s.yer - 1].uc() + 7 * Q.r] : [Q.cx, Q.raf]; }
      function yeri(s) { var c = capa(s); return [c[0] + s.ox, c[1] + s.oy]; }
      function gec(s, yer) { var p = yeri(s); s.yer = yer; var c = capa(s); s.ox = p[0] - c[0]; s.oy = p[1] - c[1]; }
      function evi(s) { s.hx = s === kavunS ? Q.kavunX : Q.kutuX; s.hy = s === kavunS ? -1.85 * Q.r : 0; }
      function yenile() { [0, 1].forEach(function (i) { diz(i); P[i].S.yuk(S.yuk(i)); }); if (!kavunS.yer) evi(kavunS); if (!kutuS.yer) evi(kutuS); }
      function yeniElma(x, y) { return { g: elma(kat.elma, Q.r), yer: 'el', ox: x, oy: y, hx: x, hy: y, b: 1 }; }

      S.boy = function (g, s) {
        G = g; svg = s; eller = []; ucan = []; var r = A.sinir(Math.min(G.en * .0145, G.h * .043), 8, 24), w = A.sinir(r * .2, 2.2, 4), kb = r * 1.15, yb = kb + 1, L0 = Math.max(G.h * .13, G.r * 2 + 6), yer = G.h - r * 1.5, U = (yer - 8.1 * r - yb - L0) / XMAX, cx = G.en / 2, dw = Math.max(5.2 * r, G.yazi * 3.4), rafW = 5.6 * r + Math.max(44, 3.9 * r) + 4.9 * r + dw + 2.6 * r;
        Q = S.Q = { r: r, w: w, U: U, y0: yb + L0, yb: yb, L0: L0, cx: cx, yer: yer, raf: yer - .75 * r, ck: r * 2.5 }; var px = Q.px = Math.min(cx - 7.6 * r - 6, rafW / 2 + 7.5 * r + r * .6), sol = -rafW / 2 + .4 * r; Q.kasaX = sol + 2.8 * r; Q.kavunX = Q.kasaX + 2.8 * r + .6 * r + Math.max(44, 3.9 * r) / 2; Q.kutuX = Q.kavunX + Math.max(44, 3.9 * r) / 2 + .6 * r + 2.45 * r; Q.dugX = Q.kutuX + 2.45 * r + .6 * r + dw / 2; Q.dis = cx - px - 7.5 * r;
        kat = { gok: [0, 1].map(function (i) { return el('rect', { 'class': 'gecis', x: i * cx - 2, y: 0, width: cx + 4, height: G.h }, svg); }), top: [0, 1].map(function (i) { return el('rect', { 'class': 'gecis', x: i * cx - 2, y: yer, width: cx + 4, height: G.h }, svg); }) }; A.cizgi(svg, 'M-5 ' + yer + 'H' + (G.en + 5) + 'M' + cx + ' ' + yer + 'V' + G.h, w);
        el('rect', { x: -9, y: yb - kb, width: G.en + 18, height: kb, fill: TAHTA, stroke: R.ink, 'stroke-width': w }, svg); kat.gez = [0, 1].map(function () { return el('g', {}, svg); });
        /* ortadaki çubuk: dokununca çizgi */
        Q.boy = XMAX * U + r * 2.3; kat.cetvel = el('g', { 'class': 'cetvel' }, svg); cubuk(kat.cetvel, cx, Q.y0, Q.ck, Q.boy, w); el('rect', { x: cx - Math.max(24, Q.ck + 4), y: Q.y0 - 4, width: 2 * Math.max(24, Q.ck + 4), height: Q.boy + 4, fill: 'transparent' }, kat.cetvel); cizgiG = el('g', {}, kat.cetvel); kat.iz = el('path', { fill: 'none', stroke: '#8C9BB5', 'stroke-width': w, 'stroke-linecap': 'round' }, kat.cetvel); var kl = kat.kalem = el('g', { 'pointer-events': 'none' }, kat.cetvel), kk = Q.kk = r * .1; yerles(kl, cx - r * .85, Q.y0 + Q.boy - r * .5, -32, kk); A.sekil(kl, 'M0 0 6-3.500H22V3.500H6Z', R.sari, w * .7 / kk); A.sekil(kl, 'M0 0 6-3.500V3.500Z', '#F3E3C3', w * .7 / kk);
        cetvelTut();
        A.kutu(svg, cx - rafW / 2, Q.raf, rafW, .75 * r, 2, TAHTA, w); kat.kasa = el('g', {}, svg); yerles(kat.kasa, cx + Q.kasaX, Q.raf); zip = elma(kat.kasa, r * .92); goster(zip, false); kasa(kat.kasa, r); el('rect', { x: -Math.max(22, 2.9 * r), y: -Math.max(44, 5.2 * r), width: 2 * Math.max(22, 2.9 * r), height: Math.max(44, 5.2 * r), fill: 'transparent' }, kat.kasa);
        kat.bos = [Q.kavunX, Q.kutuX].map(function (x, i) { var d = i ? 'M' + -2.35 * r + ' 0V' + -3.85 * r + 'H' + 2.35 * r + 'V0' : 'M' + -1.35 * r + ' ' + -.55 * r + 'A' + 1.9 * r + ' ' + 1.75 * r + ' 0 1 1 ' + 1.35 * r + ' ' + -.55 * r, p = A.cizgi(svg, d, w * .8, '#8C9BB5'); ver(p, { 'stroke-dasharray': w * 1.6 + ' ' + w * 2.2 }); yerles(p, cx + x, Q.raf); return p; });
        kat.ac = A.dugme(svg, cx + Q.dugX, Q.raf - Math.max(24, 2.1 * r), 'aç', function () { D.acik = D.acik ? 0 : 1; kutuYap(); T.kipBitir(); }, { b: G.yazi, w: dw, renk: '#8C9BB5' });
        P = S.P = [0, 1].map(function (i) { return Tarti(svg, { x: cx + (i ? px : -px), y: yb, L0: L0, U: U, R: r * .95, w: r * .165, uc: cx + (i ? 1 : -1) * (Q.ck + w * .4), r: r, k: 7.4, h: 7, yer: D.yer[i], d: D.d[i] }); });
        kat.sepet = [0, 1].map(function (i) { return el('rect', { x: P[i].o.x - 7.6 * r, width: 15.2 * r, height: 8.4 * r, fill: 'transparent' }, svg); }); kat.elma = el('g', { 'pointer-events': 'none' }, svg);
        kavunS = { g: el('g', {}, svg), yer: 0, b: 1 }; el('rect', { x: -Math.max(22, 2 * r), y: -Math.max(22, 2.1 * r), width: 2 * Math.max(22, 2 * r), height: 2 * Math.max(22, 2 * r), fill: 'transparent' }, kavunS.g); kavun(kavunS.g, 1.9 * r); kutuS = { g: el('g', {}, svg), yer: 0, b: 1 };
        tutmalar(); yanlar();
      };
      /* gezegen düğmesi ile telin kalınlığı */
      function yanlar() {
        kat.tel = [0, 1].map(function (i) {
          var ad = i ? 'Sağdaki' : 'Soldaki', r = Q.r, x = P[i].o.x, u = Math.max(G.r + r * 1.4, r * 2.2), kw = Math.min(cx() - Q.px - u - G.r - 10, r * 9), k0 = i ? x + u : x - u - kw, y = Q.yb + Q.L0 * .5, z = { k0: k0, kw: kw, y: y }; if (!T.kilitli('d' + i)) { kama(svg, k0, k0 + kw, y, G.r * .95); z.t = T.tutamak(svg, { yon: 'yatay', ad: ad + ' yayın telinin kalınlığı', esik: 0, cek: function (X) { T.koy('d', 1 + (X - k0) / kw, i); T.degisti('d'); }, tus: function (d) { T.koy('d', D.d[i] + d * .05, i); T.degisti('d'); } }); }
          var gx = i ? G.en - Q.dis * .5 : Q.dis * .5, gr = Math.min(Q.dis * .3, G.h * .085, 40), gy = Q.y0 + (Q.yer - Q.y0) * .4; kat.gez[i].b = [gx, gy - gr * .45, gr]; function f() { if (T.kilitli('yer' + i)) return; T.koy('yer', (D.yer[i] + 1) % 4, i); T.degisti('yer'); }
          if (!T.kilitli('yer' + i)) { z.ad = A.dugme(svg, gx, gy + gr + G.yazi * .72, 'Jüpiter', f, { b: G.yazi, w: Math.min(Q.dis - 14, G.yazi * 4.4), renk: '#8C9BB5' }); kat.gez[i].style.cursor = 'pointer'; kat.gez[i].addEventListener('click', f); } else z.yazi = A.yazi(svg, gx, gy + gr + G.yazi * 1.07, '', { b: G.yazi, k: 700 }); return z;
        });
      }
      function cx() { return Q.cx; }
      S.degis = function () { D = T.D; if (!G || !P) return; [0, 1].forEach(function (i) { P[i].S.dh = D.d[i]; P[i].S.gh = YERLER[D.yer[i]].g; }); yazlar(); };
      function yazlar() { [0, 1].forEach(function (i) { var n = D.yer[i], b = kat.gez[i].b, z = kat.tel[i]; ver(kat.gok[i], { fill: YERLER[n].gok }); ver(kat.top[i], { fill: YERLER[n].toprak }); if (kat.gez[i].n !== n) { kat.gez[i].n = n; kat.gez[i].textContent = ''; yerles(gezegen(kat.gez[i], n, b[2]), b[0], b[1]); } if (z.ad) z.ad.yaz(YERLER[n].ad); else z.yazi.textContent = YERLER[n].ad; if (z.t) z.t.yer(z.k0 + (D.d[i] - 1) * z.kw, z.y); }); }
      function kutuYap() { var g = kutuS.g, r = Q.r; g.textContent = ''; kutu(g, 4.7 * r, D.acik, D.ici); el('rect', { x: -Math.max(22, 2.4 * r), y: -Math.max(44, 4.4 * r), width: 2 * Math.max(22, 2.4 * r), height: Math.max(44, 4.5 * r), fill: 'transparent' }, g); kat.ac.yaz(D.acik ? 'kapat' : 'aç'); }

      /* ---- çubuktaki çizgiler: boş yere dokununca yenisi, çizgiye dokununca kalkar, çekince kayar ---- */
      function cizgiler() { cizgiG.textContent = ''; D.c.forEach(function (c, i) { if (c) { var y = Q.y0 + c * Q.U, p = A.cizgi(cizgiG, 'M' + (Q.cx - Q.ck + Q.w * 1.6) + ' ' + y + 'H' + (Q.cx + Q.ck - Q.w * 1.6), Math.max(3.4, Q.w * 1.25)); if (i === sonCizgi) p.setAttribute('class', 'yenisi'); } }); }
      /* parmak ibrenin yanına gelince yeni çizgi ibrenin tam hizasına konur; bu, eski çizgiyi seçmekten önce gelir: Elmaları birer birer asıp çizen çocuk bir öncekini silmesin */
      function cetvelTut() {
        var eski = false, y0 = 0, c0 = 0, kay = false; function ibre(u, pay) { var v = 0; P.forEach(function (z) { var x = z.S.denge(); if (Math.abs(z.S.x - x) * Q.U > 3) x = z.S.x; if (x > .1 && Math.abs(u - x) * Q.U < pay) { pay = Math.abs(u - x) * Q.U; v = x; } }); return v; }
        T.tut(kat.cetvel, { ad: 'Çubuk: dokununca çizgi koyar', esik: 0, canli: true, al: function (x, y) {
          if (!y) return; var u = (y - Q.y0) / Q.U, en = 1e9, n = -1, i = ibre(u, Math.max(11, Q.r * .8)); D.c.forEach(function (c, j) { if (c && Math.abs(c - u) < en) { en = Math.abs(c - u); n = j; } if (c && Math.abs(c - i) * Q.U < 2.5) i = 0; });
          eski = en * Q.U < Math.min(Math.max(9, Q.r * .8), Math.max(7, Q.U * .55)) && !(i && Math.abs(i - u) < en + 4 / Q.U); y0 = y; kay = false; if (!eski) { n = D.c.indexOf(0); if (n < 0) { D.c.shift(); D.c.push(0); n = CIZ - 1; } T.koy('c', A.sinir(i || u, .1, XMAX), n); } c0 = D.c[n]; sonCizgi = n; cizgiler(); },
          cek: function (x, y) { if (sonCizgi < 0) return; if (!kay) { if (Math.abs(y - y0) < 5) return; kay = true; y0 = y; } var u = c0 + (y - y0) / Q.U; T.koy('c', A.sinir(ibre(u, Math.max(5, Q.r * .45)) || u, .1, XMAX), sonCizgi); cizgiler(); }, koy: function () { if (eski && !kay && sonCizgi >= 0) T.koy('c', 0, sonCizgi); sonCizgi = -1; cizgiler(); },
          tus: function (d) { var n = D.c.reduce(function (a, c, i) { return c ? i : a; }, -1); if (n < 0) { n = 0; T.koy('c', 3, 0); } else T.koy('c', Math.max(.1, D.c[n] - d * .1), n); eski = false; cizgiler(); } });
      }

      /* ---- eşyalar: tutulunca ele gelir, sepetin üstünde bırakılınca oraya, açık kutunun üstünde bırakılan elma kutuya, başka yerde bırakılan rafa döner ---- */
      function sepeti(p) { for (var i = 0; i < 2; i++) if (Math.abs(p[0] - P[i].o.x) < 8.6 * Q.r && p[1] > P[i].uc() - Q.r * 2 && p[1] < Q.yer + Q.r * 3) return i + 1; return 0; }
      function kutuda(p) { if (!D.acik) return false; var q = yeri(kutuS); return Math.abs(p[0] - q[0]) < 3.2 * Q.r && p[1] > q[1] - 7 * Q.r && p[1] < q[1] + 1.4 * Q.r; }
      /* her parmağın elindeki ayrıdır (eller): iki çocuk aynı anda taşıyabilir */
      function elmaAl(x, y, s) { if (s) gec(s, 'el'); else s = yeniElma(x, y); s.tur = 'elma'; s.hx = x; s.hy = y; eller.push(s); return s; }
      function gotur(s, x, y) { if (s) { s.hx = x; s.hy = y; } }
      function don(s) { s.ucus = 1; gec(s, 0); s.hx = Q.kasaX; s.hy = -3.6 * Q.r; ucan.push(s); }
      function birak(s) {
        var p, n; if (!s || eller.indexOf(s) < 0) return; eller.splice(eller.indexOf(s), 1); p = [s.hx, s.hy]; n = sepeti(p);
        if (s.tur === 'elma') { if (kutuda(p) && D.ici < 6) { T.koy('ici', D.ici + 1); s.kutuya = 1; gec(s, kutuS.yer); ucan.push(s); } else if (n && D.e[n - 1] < 6) { gec(s, n); elmalar[n - 1].push(s); T.koy('e', D.e[n - 1] + 1, n - 1); } else don(s); }
        else { T.koy(s.tur, n); gec(s, n); } yenile(); T.soyle(n ? (n === 1 ? 'Soldaki' : 'Sağdaki') + ' tartıda.' : 'Rafta.');
      }
      function sepettenAl(i, x, y) { var L = elmalar[i], en = 2.4 * Q.r, k = -1; L.forEach(function (s, n) { var p = yeri(s), u = Math.hypot(p[0] - x, p[1] - y); if (u < en) { en = u; k = n; } }); if (k < 0) return null; var s = L.splice(k, 1)[0]; T.koy('e', D.e[i] - 1, i); elmaAl(x, y, s); yenile(); return s; }
      /* açık kutuda elmanın üstünden tutan elmayı alır; mukavvadan, kapaktan, boş yerden tutan kutuyu taşır */
      function kutuElma(x, y) { var p = yeri(kutuS), r = 4.7 * Q.r * .148; return !!D.acik && kutuYigin(D.ici, r).some(function (q) { return Math.hypot(p[0] + q[0] - x, p[1] + q[1] - y) < Math.max(9, r * 1.3); }); }
      function tasi(s, tur) {                                                   // kavun ile kutu
        var el2 = null; s.tur = tur; T.tut(s.g, { ad: tur === 'kavun' ? 'Kavun' : 'Kutu', canli: true, al: function (x, y) { el2 = null; if (!y) return; if (tur === 'kutu' && kutuElma(x, y)) { var p = yeri(s), q = kutuYigin(D.ici, 4.7 * Q.r * .148).pop(); T.koy('ici', D.ici - 1); el2 = elmaAl(x, y); el2.ox = p[0] + q[0]; el2.oy = p[1] + q[1]; el2.b = .7; kutuYap(); yenile(); return; } el2 = s; s.dy = tur === 'kutu' ? 2 * Q.r : 0; T.koy(tur, 0); gec(s, 'el'); eller.push(s); gotur(s, x, y + s.dy); yenile(); },
          cek: function (x, y) { gotur(el2, x, y + (el2 && el2.dy || 0)); }, koy: function () { birak(el2); el2 = null; kutuYap(); }, tus: function (d) { var n = [1, 0, 2][A.sinir([1, 0, 2].indexOf(D[tur]) + d, 0, 2)]; T.koy(tur, n); gec(s, n); yenile(); } });
      }
      function tutmalar() {
        var kasadan = null; function ekleElma(i) { if (D.e[i] > 5) return; var s = yeniElma(Q.cx + Q.kasaX, Q.raf - 4 * Q.r); s.tur = 'elma'; gec(s, i + 1); elmalar[i].push(s); T.koy('e', D.e[i] + 1, i); yenile(); }
        T.tut(kat.kasa, { ad: 'Elma kasası', canli: true, al: function (x, y) { kasadan = y ? elmaAl(x, y) : null; }, cek: function (x, y) { gotur(kasadan, x, y); }, koy: function () { birak(kasadan); kasadan = null; }, tus: function (d) { ekleElma(d > 0 ? 1 : 0); } });
        [0, 1].forEach(function (i) { var cek = null, s = null; T.tut(kat.sepet[i], { ad: (i ? 'Sağdaki' : 'Soldaki') + ' sepet', canli: true, al: function (x, y) { cek = s = null; if (!y) return; s = sepettenAl(i, x, y); if (!s) cek = y - P[i].S.x * Q.U; }, cek: function (x, y) { if (s) gotur(s, x, y); else if (cek !== null) P[i].S.elle = A.sinir((y - cek) / Q.U, 0, XMAX); }, koy: function () { P[i].S.elle = null; cek = null; birak(s); s = null; }, tus: function (d) { if (d > 0) ekleElma(i); else if (D.e[i]) { var L = elmalar[i].pop(); T.koy('e', D.e[i] - 1, i); don(L); yenile(); } } }); });
        tasi(kavunS, 'kavun'); tasi(kutuS, 'kutu');
      }
      /* açılışta bir kez: kasadan elma zıplar, kalem çubuğa bir çizgi çeker gibi yapıp yerine döner */
      S.zipla = function (k) { if (!Q) return; goster(zip, k > .01); yerles(zip, 0, -(3.42 + k * 5) * Q.r); var r = Q.r, b = Q.cx - r * .85, y = Q.y0 + Q.boy - r * .5, yy = y - A.yumusak(k * 2) * r * 2.6, u = A.yumusak(k * 2 - 1) * r * 1.8; yerles(kat.kalem, b - r * .7 * A.yumusak(k * 2) + u, yy, -32, Q.kk); goster(kat.iz, u > .5); ver(kat.iz, { d: 'M' + (b - r * .7) + ' ' + yy + 'h' + u }); };

      S.hazir = function () {
        D = T.D; eller = []; ucan = []; if (!P) return; kat.elma.textContent = ''; elmalar = [0, 1].map(function (i) { var L = []; for (var n = 0; n < D.e[i]; n++) { var s = yeniElma(0, 0); s.yer = i + 1; s.tur = 'elma'; L.push(s); } return L; }); kavunS.yer = D.kavun; kutuS.yer = D.kutu; [0, 1].forEach(function (i) { var z = P[i].S; z.gh = YERLER[D.yer[i]].g; z.dh = D.d[i]; z.elle = null; z.M = S.yuk(i); z.otur(); }); yenile(); elmalar[0].concat(elmalar[1], [kavunS, kutuS]).forEach(function (s) { s.ox = s.hx; s.oy = s.hy; }); kutuYap(); cizgiler(); yazlar(); S.zipla(0);
      };
      S.ciz = function () {
        if (!P) return; goster(kat.bos[0], kavunS.yer); goster(kat.bos[1], kutuS.yer); P.forEach(function (z, i) { z.ciz(); ver(kat.sepet[i], { y: z.uc().toFixed(1) }); }); elmalar[0].concat(elmalar[1], ucan, eller, [kavunS, kutuS]).forEach(function (s) { var p = yeri(s); yerles(s.g, p[0], p[1], 0, s.b); });
      };
      S.ileri = function (sn) { P.forEach(function (z) { z.S.adim(sn); }); };
      S.kare = function (dt) {
        if (!P) return; S.ileri(dt); var k = 1 - Math.exp(-dt * 15), h = 1 - Math.exp(-dt * 34); function yak(s, k) { s.ox += (s.hx - s.ox) * k; s.oy += (s.hy - s.oy) * k; if (!s.kutuya) s.b += (1 - s.b) * k; } elmalar[0].concat(elmalar[1]).forEach(function (s) { yak(s, k); }); [kavunS, kutuS].forEach(function (s) { if (s.yer !== 'el') yak(s, k); }); eller.forEach(function (s) { yak(s, h); });
        ucan = ucan.filter(function (s) { if (s.kutuya) { if (s.yer !== kutuS.yer) gec(s, kutuS.yer); s.hx = kutuS.ox; s.hy = kutuS.oy - 2 * Q.r; s.b += (.7 - s.b) * k; } yak(s, k); if (Math.hypot(s.hx - s.ox, s.hy - s.oy) > Q.r * .35) return true; kat.elma.removeChild(s.g); if (s.kutuya) kutuYap(); return false; }); S.ciz();
      };
      S.durum = function () { return P.map(function (z, i) { return { x: z.S.x, v: z.S.v, son: z.S.denge(), M: z.S.M, uc: z.uc() }; }); };
      return S;
    }
  }, { gorev: { soru: 'Biri Jüpiter’de. Yaylar nasıl eşit uzar?', kur: { yer: [0, 3], d: [1.5, 1.5], e: [3, 3] }, kilit: ['yer1', 'd1'] } });
  A.agirlikHesap = { uzama: uzama, sertlik: sertlik, Asili: Asili, Kol: Kol };

  $('#phet').onclick = function () { A.ac({ baslik: 'PhET: Kütleler ve Yaylar', phet: 'https://phet.colorado.edu/sims/html/masses-and-springs-basics/latest/masses-and-springs-basics_tr.html' }); };
  A.basla({ dosya: '__AD__', yol: ['Giriş', 'Kavramlar', 'Deney', 'Tartışma'] });
})();

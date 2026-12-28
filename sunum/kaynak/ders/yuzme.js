/* Yüzme ve batma: slaytların sahneleri. Yerleri ve sözleri ders/yuzme.html içinde.
   Hesap: Kaldırma kuvveti, cismin suyun içindeki parçasının yerini dolduracak suyun ağırlığıdır; cisim dik yönde hareket eder. Yoğunluklar suya göredir (su 1).
   Renkler: kırmızı ağırlık, mavi kaldırma, sarı yük; turuncu yalnız tutulan ve basılan şey. */
(function () {
  'use strict';
  var A = window.Sunum, R = A.renk, el = A.el, ver = A.ver, $ = A.$, sinir = A.sinir, yum = A.yumusak, PI = Math.PI;
  var SU = '#C3E4F6', SUON = '#6DBBE4', YUZ = '#4E9FD0', TAS = '#CBD5E4', KUM = '#EBD6A6', GOK = '#F7F9FC';
  var MADDE = { tahta: { rho: .6, r: '#DDB07A', c: '#A97B45' }, buz: { rho: .92, r: '#EDF8FE', c: '#9CCBE4' }, demir: { rho: 7.8, r: '#9DAAC0', c: '#6B7A94' }, tugla: { rho: 1.8, r: '#CB8166', c: '#9A563F' }, plastik: { rho: .94, r: '#93D6B2', c: '#5DA883' } };
  var resim = function (kok) { return $('.resim svg', kok); }, f1 = function (v) { return v.toFixed(1); };
  function yer(g, x, y, a) { ver(g, { transform: 'translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ')' + (a ? ' rotate(' + a.toFixed(2) + ')' : '') }); }
  function goster(e, v) { e.style.display = v ? '' : 'none'; }

  /* ---- su yüzü: yan yana sütunlar. Batan cismin ittiği su iki yanındaki sütunlara eklenir, dalga bundan çıkar. Yükseklikler yukarı artı ---- */
  function Dalga(x0, x1, n, c) {
    var hy = new Float64Array(n), hv = new Float64Array(n), dx = (x1 - x0) / (n - 1), D = { x0: x0, x1: x1, n: n, dx: dx, t: 0, hafif: 0, hiz: 1 };
    D.adim = function (h) {
      var k = c * c * D.hiz * D.hiz / (dx * dx) * h, i; D.t += h;
      for (i = 0; i < n; i++) hv[i] += k * ((i ? hy[i - 1] : hy[i]) + (i < n - 1 ? hy[i + 1] : hy[i]) - 2 * hy[i]);
      for (i = 0; i < n; i++) { hv[i] += .02 * ((i ? hv[i - 1] : hv[i]) + (i < n - 1 ? hv[i + 1] : hv[i]) - 2 * hv[i]); hv[i] *= 1 - 1.3 * h; }
      var o = 0; for (i = 0; i < n; i++) { hy[i] += hv[i] * h; o += hy[i]; } o /= n; for (i = 0; i < n; i++) hy[i] = sinir(hy[i] - o * h * 2, -D.en, D.en);
    };
    D.en = 1e9; D.it = function (x, w, v) { var a = Math.max(0, Math.round((x - w / 2 - x0) / dx)), b = Math.min(n - 1, Math.round((x + w / 2 - x0) / dx)), i; for (i = a; i <= b; i++) hy[i] += v / dx / (b - a + 1); };
    D.y = function (x) { var q = sinir((x - x0) / dx, 0, n - 1.001), i = Math.floor(q), f = q - i; return hy[i] * (1 - f) + hy[i + 1] * f + (A.az ? 0 : D.hafif * (Math.sin(x * D.k + D.t * 1.3) + .6 * Math.sin(x * D.k * 2.1 - D.t * 1.9))); }; D.k = 12 / (x1 - x0);
    return D;
  }
  /* su dolu kap: arka su, içindekiler (ara), öndeki saydam su, cam. Y: su yüzü, dip: taban; cam: üst kenarı (yazılmazsa açık deniz) */
  function Kap(svg, o) {
    var K = { D: Dalga(o.x0, o.x1, Math.max(24, Math.round((o.x1 - o.x0) / 13)), o.c || 230), ara: null, sev: 0, oran: o.oran || 0 }, D = K.D, arka = el('path', { fill: o.su || SU }, svg); K.ara = el('g', {}, svg); D.hafif = o.hafif === undefined ? 1.1 : o.hafif; D.en = 16; D.k = .012;
    var on = el('path', { fill: o.on || SUON, opacity: .34 }, svg), yz = el('path', { fill: 'none', stroke: o.yuz || YUZ, 'stroke-width': 4, 'stroke-linejoin': 'round' }, svg);
    if (o.cam !== undefined) A.cizgi(svg, 'M' + o.x0 + ' ' + o.cam + 'V' + (o.dip - 8) + 'Q' + o.x0 + ' ' + (o.dip + 3) + ' ' + (o.x0 + 11) + ' ' + (o.dip + 3) + 'H' + (o.x1 - 11) + 'Q' + o.x1 + ' ' + (o.dip + 3) + ' ' + o.x1 + ' ' + (o.dip - 8) + 'V' + o.cam, 7);
    K.ciz = function () { var d = '', i, x; for (i = 0; i < D.n; i++) { x = D.x0 + i * D.dx; d += (i ? 'L' : 'M') + f1(x) + ' ' + (o.Y - K.sev - D.y(x)).toFixed(2); } ver(yz, { d: d }); d += 'V' + o.dip + 'H' + o.x0 + 'Z'; ver(arka, { d: d }); ver(on, { d: d }); };
    /* suyun düzeyi, içindeki cisimlerin kapladığı yer kadar yükselir. adim: bu adımda ne kadar yükseldiğini verir; durgun cisim yerinde kalsın diye derinliğine eklenir */
    K.Y = function () { return o.Y - K.sev; }; K.duz = function (yer) { K.sev = yer * K.oran; };
    K.adim = function (h, yer) { D.adim(h); var e = K.sev; K.sev += (yer * K.oran - K.sev) * (1 - Math.exp(-7 * h)); return K.sev - e; };
    K.ciz(); return K;
  }

  /* ---- dik yönde yüzen cisim. d: altının su yüzünden derinliği. o: alan(d) suyun içindeki parça, A bütün parça, rho, en, dip; hiz: iple bu süratten hızlı indirilmez ---- */
  function Yuzen(o) {
    var C = { d: o.d, v: 0, o: o, sub: 0, dur: 0, t: 0 }; C.sub = o.alan(o.d);
    C.adim = function (h) {
      var s = o.alan(C.d), S = o.sivi || 1, f = s / o.A, F = (o.rho * o.A - S * s) * (o.g || 980), v0 = C.v, dip = o.dip + (o.K ? o.K.sev : 0); C.F = F; C.v += F / (o.rho * o.A + .5 * S * s) * h; C.v /= 1 + f * ((o.suruk || 1) * 3 + (o.kare || 1.2) * Math.abs(C.v) / (o.olcu || Math.sqrt(o.A))) * h;
      if (o.hiz) { if (C.v > o.hiz) C.v = o.hiz; C.gergin = C.v >= o.hiz - 1e-6 && C.d < dip; } C.d += C.v * h; C.dipte = C.d >= dip; if (C.dipte) { C.d = dip; C.v = 0; } C.dur = Math.abs(C.v) < 4 && Math.abs(C.v - v0) < 60 * h ? C.dur + h : 0; C.t += h;
      if (o.K && !C.sessiz && Math.abs(s - C.sub) > 1e-9) { var q = (s - C.sub) * .13; o.K.D.it(o.x - o.en / 2 - 14, 30, q); o.K.D.it(o.x + o.en / 2 + 14, 30, q); } C.sub = s;
    };
    C.otur = function () { C.sessiz = 1; for (var i = 0; i < 9600; i++) C.adim(1 / 240); C.sessiz = 0; };
    return C;
  }
  /* bir kaptaki cisimler: suyun düzeyi ile birlikte yürütmek (hepsi yerinde kalır, su yükselir) ve son hâline getirmek */
  function kapladigi(L) { return L.reduce(function (t, c) { return t + c.sub; }, 0); }
  function kapAdim(K, L, h) { var ds = K.adim(h, kapladigi(L)); L.forEach(function (c) { c.d += ds; }); }
  function kapOtur(K, L) { for (var i = 0; i < 3; i++) { L.forEach(function (c) { c.otur(); }); K.duz(kapladigi(L)); } L.forEach(function (c) { c.otur(); }); }
  function saat(f) { var art = 0; return function (dt) { art = Math.min(art + dt, .12); while (art > 1 / 240) { f(1 / 240); art -= 1 / 240; } }; }          // sabit küçük adım: sonuç bilgisayarın hızına bağlı olmaz
  function daire(r, d) { d = sinir(d, 0, 2 * r); return r * r * Math.acos((r - d) / r) - (r - d) * Math.sqrt(Math.max(0, 2 * r * d - d * d)); }
  function kure(r, d) { d = sinir(d, 0, 2 * r); return PI * d * d * (3 * r - d) / 3; }

  /* ---- çizimler: hepsinin (0, 0) noktası ortasıdır ---- */
  function kutuk(ust, L, r) {
    var g = el('g', {}, ust), e = r * .36, a = -L / 2 + e, b = L / 2 - e, w = Math.max(3.5, r * .06), i, d = '', u = 'M' + f1(a) + ' ' + -r + 'H' + f1(b) + 'A' + e + ' ' + r + ' 0 0 1 ' + f1(b) + ' ' + r + 'H' + f1(a) + 'A' + e + ' ' + r + ' 0 0 1 ' + f1(a) + ' ' + -r + 'Z';
    A.sekil(g, u, '#A67450', w); for (i = 0; i < 13; i++) { var y = [-.66, -.36, -.06, .26, .6][i % 5] * r, x = a + ((i * .381) % 1) * (b - a) * .8, l = r * (.5 + (i * .27) % .6); if (x + l < b - e * 1.4) d += 'M' + f1(x) + ' ' + f1(y) + 'q' + f1(l / 2) + ' ' + f1(r * .05) + ' ' + f1(l) + ' 0'; } A.cizgi(g, d, Math.max(2.5, r * .045), '#7A5135');
    el('ellipse', { cx: b, cy: 0, rx: e, ry: r, fill: '#EFCB95', stroke: R.ink, 'stroke-width': w }, g); [.7, .4].forEach(function (k) { el('ellipse', { cx: b, cy: 0, rx: e * k, ry: r * k, fill: 'none', stroke: '#BF8E58', 'stroke-width': Math.max(2.5, r * .04) }, g); }); return g;
  }
  function civi(ust, b) { var g = el('g', {}, ust), w = b * .09; A.sekil(g, 'M' + -w + ' ' + -b * .42 + 'V' + b * .32 + 'L0 ' + b * .52 + 'L' + w + ' ' + b * .32 + 'V' + -b * .42 + 'H' + b * .2 + 'V' + -b * .54 + 'H' + -b * .2 + 'V' + -b * .42 + 'Z', MADDE.demir.r, Math.max(3, b * .055)); return g; }
  function top(ust, r) { var g = el('g', {}, ust); el('circle', { r: r, fill: '#fff' }, g); el('path', { d: 'M' + -r * .5 + ' ' + -r * .866 + 'Q' + r * .1 + ' 0 ' + -r * .5 + ' ' + r * .866 + 'A' + r + ' ' + r + ' 0 0 1 ' + -r * .5 + ' ' + -r * .866 + 'ZM' + r * .5 + ' ' + -r * .866 + 'Q' + r * 1.02 + ' 0 ' + r * .5 + ' ' + r * .866 + 'A' + r + ' ' + r + ' 0 0 0 ' + r * .5 + ' ' + -r * .866 + 'Z', fill: '#2A9D8F', stroke: R.ink, 'stroke-width': Math.max(2, r * .05) }, g); el('circle', { r: r, fill: 'none', stroke: R.ink, 'stroke-width': Math.max(3.5, r * .09) }, g); return g; }
  /* içindeki madde: nokta sayısı yoğunluk x alan. birim: 10 noktalık suyun kenarı (buz 9, tahta 6, demir 78). Seyrek madde ayçiçeği gibi içten dışa, demir sık sıralar hâlinde dizilir; ikisinde de blok büyüyünce noktalar yerinde kalır, kenardan yenisi eklenir.
     sira: demirin bir sırasındaki nokta (blok boy değiştirirken arada bir değer olabilir) */
  function sayi(a, rho, birim) { return Math.max(1, Math.round(10 * rho * a * a / (birim * birim))); }
  function noktalar(a, rho, birim, sira) {
    var n = sayi(a, rho, birim), N = Math.max(10 * rho * a * a / (birim * birim), n - .5), r = birim * .031, ic = a / 2 - r - Math.max(3.4, a * .055), d = '', k, c, q, p, x, y, m = sira || Math.ceil(Math.sqrt(n)), ara = 2 * ic / Math.max(1, m - 1);
    for (k = 1; k <= n; k++) {
      if (rho > 2) { q = Math.ceil(Math.sqrt(k)) - 1; p = k - 1 - q * q; x = (p <= q ? q : 2 * q - p) * ara - ic; y = ic - (p <= q ? p : q) * ara; if (x > ic + ara * .6 || y < -ic - ara * .6) continue; x = Math.min(x, ic); y = Math.max(y, -ic); }
      else { c = k === 1 ? 0 : ic * Math.sqrt((k - .5) / N); q = (k * .6180339887 % 1) * 4; p = (q % 1) * 2 - 1; q = Math.floor(q); x = c * [1, -p, -1, p][q]; y = c * [p, 1, -p, -1][q]; }
      d += 'M' + f1(x - r) + ' ' + f1(y) + 'a' + f1(r) + ' ' + f1(r) + ' 0 1 0 ' + f1(2 * r) + ' 0a' + f1(r) + ' ' + f1(r) + ' 0 1 0 ' + f1(-2 * r) + ' 0';
    }
    return d;
  }
  function blok(ust, ne, a, o) {
    o = o || {}; var g = el('g', {}, ust), m = MADDE[ne], h = a / 2, w = Math.max(3, Math.min(5, a * .05)), d = ''; el('rect', { x: -h, y: -h, width: a, height: a, rx: Math.min(6, a * .06), fill: m ? m.r : 'none', stroke: m ? R.ink : YUZ, 'stroke-width': w, 'stroke-dasharray': m ? 'none' : '9 8' }, g);
    if (o.nokta) { el('path', { d: noktalar(a, ne === 'su' ? 1 : m.rho, o.birim, o.sira), fill: R.ink, 'class': 'nokta' }, g); return g; }
    if (ne === 'tahta') { [-.24, .04, .3].forEach(function (y, i) { d += 'M' + f1(-h * .78) + ' ' + f1(y * a) + 'q' + f1(h * .5) + ' ' + f1((i % 2 ? .09 : -.09) * a) + ' ' + f1(h * .85) + ' 0t' + f1(h * .7) + ' 0'; }); A.cizgi(g, d, Math.max(2.5, a * .03), m.c); }
    if (ne === 'tugla') { A.cizgi(g, 'M' + (-h + w) + ' ' + f1(-a / 6) + 'H' + (h - w) + 'M' + (-h + w) + ' ' + f1(a / 6) + 'H' + (h - w) + 'M' + f1(-a * .1) + ' ' + (-h + w) + 'V' + f1(-a / 6) + 'M' + f1(a * .2) + ' ' + f1(-a / 6) + 'V' + f1(a / 6) + 'M' + f1(-a * .1) + ' ' + f1(a / 6) + 'V' + (h - w), Math.max(3, a * .04), '#F0C9B8'); }
    return g;
  }
  function yumurta(ust, a) { var g = el('g', {}, ust), b = a * .76; el('path', { d: 'M' + -a + ' 0C' + -a + ' ' + -b * .82 + ' ' + -a * .42 + ' ' + -b + ' ' + a * .06 + ' ' + -b + 'C' + a * .62 + ' ' + -b + ' ' + a + ' ' + -b * .58 + ' ' + a + ' 0C' + a + ' ' + b * .58 + ' ' + a * .62 + ' ' + b + ' ' + a * .06 + ' ' + b + 'C' + -a * .42 + ' ' + b + ' ' + -a + ' ' + b * .82 + ' ' + -a + ' 0Z', fill: '#F7DCC0', stroke: R.ink, 'stroke-width': 4.5 }, g); return g; }
  /* turuncu yuvarlak: tutulan yer. yon: 'dikey' ya da 'kose' */
  function topuz(ust, r, yon) { var g = el('g', {}, ust); el('circle', { r: Math.max(r + 12, 30), fill: 'transparent' }, g); el('circle', { r: r, fill: R.tut, stroke: R.ink, 'stroke-width': 4 }, g); el('path', { d: yon === 'dikey' ? 'M0-7V7M-4-3 0-8 4-3M-4 3 0 8 4 3' : 'M-6 6 6-6M-1-7H7V1M1 7H-7V-1', fill: 'none', stroke: R.ink, 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', transform: 'scale(' + r / 17 + ')' }, g); return g; }

  /* ---- 1. Kapak ve 11. Kapanış: kütük yüzer, çocuk iskeleden çivi bırakır, çivi dibe iner ---- */
  function manzara(kok, yatay, dik) {
    var svg = resim(kok), Q, K, kt, kisi, L = [], el1, t = 0, sira = 0, evre = 0;
    function cocuk(a) { kisi.innerHTML = A.cocuk({ ust: '#7259B8', kal: [-2, -48], om: [3, -79], el: [[-12, -46], [38 - a * 6, -62 - a * 6]], ayak: [[-10, 0], [8, 0]], agiz: a ? 0 : 1 }); }
    function yeni() { var c = L[sira % 4]; sira++; c.hal = 1; c.y = Q.ey + Q.b * .34; c.v = 0; c.a = 0; c.ic = 0; c.x = Q.ex - 3; c.g.style.opacity = 0; A.yuru(.35, function (k) { c.g.style.opacity = k; }); el1 = c; evre = 0; }
    /* dört çivi sırayla kullanılır: sıradaki dipte yatıyorsa ele gelmeden önce yavaşça solar */
    function soldur() { var c = L[sira % 4]; if (c.hal !== 3) return; A.yuru(1, function (k) { c.g.style.opacity = 1 - k; }, function () { c.hal = 0; }); }
    var ilerle = saat(function (h) {
      t += h; K.D.adim(h); L.forEach(function (c) {
        if (c.hal !== 2) return; var ic = c.y + Q.b * .5 > Q.Y, g0 = c.v; c.v += (ic ? 830 : 980) * h; if (ic) c.v /= 1 + (2 + c.v / 26) * h; if (ic && !c.ic) { c.ic = 1; K.D.it(c.x - 16, 26, -90); K.D.it(c.x + 16, 26, -90); K.D.it(c.x, 20, 260); } c.y += c.v * h; if (ic && c.hal === 2) c.x += (Q.ex - 3 + c.git - c.x) * 1.7 * h; if (ic) c.a += (c.son - c.a) * 2.6 * h;
        var alt = Q.dip - Q.b * (.2 + .32 * Math.abs(Math.cos(c.a * PI / 180))); if (c.y > alt) { c.y = alt; c.v = 0; if (Math.abs(c.son - c.a) < 1) c.hal = 3; }
      });
    });
    function ciz() { var e = Q.r * .24; yer(kt, Q.lx + Math.sin(t * .5) * 5, Q.Y + e - Math.sin(t * 1.25) * 2.6 - K.D.y(Q.lx) * .6, Math.sin(t * .9) * .7); L.forEach(function (c) { goster(c.g, c.hal); if (c.hal) yer(c.g, c.x, c.y, c.a); }); K.ciz(); }
    function dongu() { yeni(); A.sonra(1.1, function () { if (A.az) return; el1.hal = 2; el1.ic = 0; cocuk(0); A.sonra(3.2, soldur); A.sonra(4.4, dongu); }); }
    return {
      boy: function () {
        var V = A.tuval(svg, yatay.boy, dik.boy), i; Q = V.dik ? dik : yatay; L = []; el('rect', { x: -900, y: Q.dip - 2, width: V.w + 1800, height: V.h * 2, fill: KUM }, svg); K = Kap(svg, { x0: -900, x1: V.w + 900, Y: Q.Y, dip: Q.dip, hafif: 1.6 }); A.cizgi(svg, 'M-900 ' + Q.dip + 'H' + (V.w + 900), 5);
        var is = el('g', {}, svg), y = Q.iy; for (i = 0; i < 12; i++) A.kutu(is, Q.ix + 70 * Q.ks + i * 150 * Q.ks, y + 10, 16, Q.dip - y - 10, 2, '#B98A55', 4); A.kutu(is, Q.ix, y, 1500, 18, 3, MADDE.tahta.r, 5); svg.insertBefore(is, K.ara);
        kt = kutuk(K.ara, Q.L, Q.r); for (i = 0; i < 4; i++) L.push({ g: civi(K.ara, Q.b), hal: 0, x: Q.ex - 6, son: [82, -78, 86, -84][i] }); 
        kisi = el('g', { transform: 'translate(' + Q.kx + ' ' + y + ') scale(' + -Q.ks + ' ' + Q.ks + ')' }, svg); cocuk(0); Q.ex = Q.kx - 38 * Q.ks; Q.ey = y - 62 * Q.ks; L.forEach(function (c, i) { c.x = Q.ex - 3; c.git = [-34, -96, -62, -128][i] * Q.ks; }); ciz();
      },
      git: function () { L.forEach(function (c) { c.hal = 0; c.g.style.opacity = 1; }); sira = 0; dongu(); ciz(); }, kare: function (dt) { ilerle(dt); ciz(); }
    };
  }
  A.sahne('kapak', function (kok) { return manzara(kok, { boy: [1366, 470], Y: 214, dip: 356, lx: 560, L: 500, r: 66, b: 54, ix: 1080, iy: 152, kx: 1108, ks: 1.16 }, { boy: [480, 400], Y: 216, dip: 306, lx: 170, L: 260, r: 42, b: 38, ix: 366, iy: 168, kx: 386, ks: .9 }); });
  A.sahne('kapanis', function (kok) { return manzara(kok, { boy: [1366, 420], Y: 180, dip: 312, lx: 560, L: 500, r: 62, b: 52, ix: 1080, iy: 122, kx: 1108, ks: 1.1 }, { boy: [480, 330], Y: 150, dip: 236, lx: 170, L: 260, r: 42, b: 36, ix: 366, iy: 106, kx: 386, ks: .86 }); });

  /* ---- 2. Tahmin: kütüğe dokunulur, sonra kütük suya bırakılır; işaretler kütükle birlikte iner ---- */
  A.sahne('isinma', function (kok) {
    var svg = resim(kok), Q, K, C, kt, g, ip, T = A.tahmin(svg, { bas: .03, son: .97, uzak: 330, yer: function (k) { return { x: Q.x - Q.r * .3, y: Q.Y + Q.d0 - 2 * Q.r + k * 2 * Q.r, a: 0 }; } });
    function bas() { C = Yuzen({ d: Q.d0, A: PI * Q.r * Q.r, alan: function (d) { return daire(Q.r, d); }, rho: .64, en: Q.L, x: Q.x, dip: Q.dip - Q.Y, K: K }); }
    function ciz() { var y = K.Y() + C.d - Q.r; yer(kt, Q.x, y); yer(g, 0, K.Y() + C.d - Q.Y - Q.d0); goster(ip, !A.k); K.ciz(); }
    var ilerle = saat(function (h) { kapAdim(K, [C], h); if (A.k) C.adim(h); });
    return {
      boy: function () {
        var V = A.tuval(svg, [1240, 372], [480, 360]); Q = V.dik ? { x: 240, Y: 200, dip: 338, d0: -18, r: 62, L: 370, x0: 14, x1: 466, cam: 146, yuk: 17 } : { x: 620, Y: 208, dip: 356, d0: -20, r: 88, L: 620, x0: 150, x1: 1090, cam: 146, yuk: 26 };
        K = Kap(svg, { x0: Q.x0, x1: Q.x1, Y: Q.Y, dip: Q.dip, cam: Q.cam, oran: Q.yuk / (.64 * PI * Q.r * Q.r) }); ip = el('g', {}, K.ara); [-.27, .27].forEach(function (k) { A.cizgi(ip, 'M' + (Q.x + k * Q.L) + ' -14V' + (Q.Y + Q.d0 - 2 * Q.r), 5); }); kt = kutuk(K.ara, Q.L, Q.r); g = el('g', {}, svg); bas(); ciz();
      },
      git: function (k, canli) { bas(); K.duz(0); if (k) { if (canli) A.beklet(); else kapOtur(K, [C]); } T.ciz(g); ciz(); },
      kare: function (dt) { ilerle(dt); ciz(); if (A.k && (C.dur > .35 || C.t > 3.8)) A.goster(); }
    };
  });

  /* ---- 3. Havuzda topu bastıran çocuk: top suyun altında tutulur, elinden kaçar, fırlar ---- */
  A.sahne('top', function (kok) {
    var svg = resim(kok), Q, K, C, kisi, tp, t = 0, x = 0, son = null, el0 = [[8, -50], [24, -56]], yuzD, B;
    function durum() {
      var e = t, d; if (e < 1.3) { d = yuzD + (Q.d1 - yuzD) * yum(e / 1.3); x = 0; } else if (e < 3.6) { d = Q.d1 + Math.sin(e * 31) * 1.1 + Math.sin(e * 23) * .9; x = Math.sin(e * 27) * .9; } else if (e < 8) { d = C.d; x = 92 * Q.q * yum((e - 3.6) / .8); } else { d = C.d; x = 92 * Q.q * (1 - yum((e - 8) / 1.1)); }
      return d;
    }
    function ciz() {
      var d = durum(), bx = Q.bx + x, by = Q.Y + d - Q.r, tut = t < 3.6 ? 1 : t < 8 ? 1 - yum((t - 3.6) / .25) : yum((t - 8.3) / .8), ux = (Q.bx - Q.x) / Q.s, uy = (Q.Y + (t < 3.6 ? d : t < 8 ? Q.d1 : d) - 2 * Q.r - Q.dip) / Q.s + 1.5, bir = function (a, b) { return a + (b - a) * tut; };
      yer(tp, bx, by, x * .9 + (t < 3.6 ? 0 : 0)); kisi.innerHTML = '<g transform="translate(' + Q.x + ' ' + Q.dip + ') scale(' + Q.s + ')">' + A.cocuk({ ust: '#7259B8', kal: [bir(-1, -5), -47], om: [bir(3, 9), bir(-79, -75)], el: [[bir(10, ux - 8), bir(-54, uy + 1)], [bir(26, ux + 7), bir(-62, uy + 1)]], ayak: [[-13, 0], [9, 0]], agiz: t > 3.6 && t < 5 ? -1 : t < 3.6 && t > .8 ? 0 : 1 }) + '</g>'; K.ciz();
    }
    var ilerle = saat(function (h) { K.D.adim(h); if (A.az) return; t += h; if (t >= 3.6 && !B) { B = 1; C = Yuzen({ d: Q.d1, A: 4 / 3 * PI * Math.pow(Q.r, 3), alan: function (d) { return kure(Q.r, d); }, rho: .09, en: Q.r * 1.4, x: Q.bx + 60 * Q.q, dip: Q.dip - Q.Y, g: 620, suruk: 1.5, olcu: Q.r * 1.8 }); } if (B) { var s = C.sub; C.adim(h); var q = (C.sub - s) / (Q.r * Q.r * 4) * 1.6; K.D.it(Q.bx + x, Q.r * 2, q * 2); } if (t > 9.6) { t = 0; B = 0; } });
    return {
      boy: function () {
        var V = A.tuval(svg, [1240, 440], [480, 380]); Q = V.dik ? { s: 1.7, x: 150, dip: 350, Y: 268, r: 29, x0: 14, x1: 466, cam: 214, q: .8 } : { s: 2.75, x: 500, dip: 424, Y: 276, r: 50, x0: 190, x1: 1050, cam: 190, q: 1.6 }; Q.bx = Q.x + 42 * Q.s; Q.d1 = 2 * Q.r + 7; yuzD = Q.r * .36;
        K = Kap(svg, { x0: Q.x0, x1: Q.x1, Y: Q.Y, dip: Q.dip, cam: Q.cam }); tp = top(K.ara, Q.r); kisi = el('g', {}, K.ara); if (A.az) t = 2; ciz();
      }, git: function (k) { if (!k) { t = A.az ? 2 : 0; B = 0; } ciz(); }, kare: function (dt) { ilerle(dt); ciz(); }
    };
  });

  /* ---- 4. Küçük ve büyük top: kaldırma, suyun içindeki parça kadardır. elle: toplar yukarı aşağı çekilir ---- */
  A.sahne('batan', function (kok) {
    var svg = resim(kok), Q, K, L = [], acik = 0, elle = false;
    function ciz() {
      L.forEach(function (q) { yer(q.g, q.x, q.y); ver(q.cub, { d: 'M' + q.x + ' ' + 12 + 'V' + Math.max(12, q.y - q.r).toFixed(1) }); var v = kure(q.r, q.y + q.r - K.Y()) / kure(Q.R, 2 * Q.R); q.ok.ciz(q.x, q.y - (elle ? q.k + 3 : 0), 0, -v * Q.L * acik); goster(q.tz, elle); yer(q.tz, q.x, q.y); }); K.ciz();
    }
    function kur(q) { q.y = q.h = Q.Y + q.r + (q.r < Q.R ? Q.R - q.r : 0) + 16; q.v = 0; }
    function icinde() { return L.reduce(function (t, q) { return t + kure(q.r, q.y + q.r - K.Y()); }, 0); }
    var ilerle = saat(function (h) { K.adim(h, icinde()); L.forEach(function (q) { var e = q.y, s = kure(q.r, e + q.r - K.Y()); q.y += (q.h - q.y) * (1 - Math.exp(-16 * h)); s = (kure(q.r, q.y + q.r - K.Y()) - s) / (q.r * q.r * 4) * .5; if (Math.abs(s) > 1e-9) { K.D.it(q.x - q.r - 8, 26, s); K.D.it(q.x + q.r + 8, 26, s); } }); });
    return {
      boy: function () {
        var V = A.tuval(svg, [1240, 350], [480, 390]); Q = V.dik ? { Y: 140, dip: 366, L: 92, R: 54, x0: 14, x1: 466, X: [132, 330], r: [35, 54], w: 15, k: 14 } : { Y: 146, dip: 338, L: 116, R: 70, x0: 130, x1: 1110, X: [400, 820], r: [44, 70], w: 20, k: 17 }; L = [];
        el('rect', { x: Q.x0 - 22, y: 0, width: Q.x1 - Q.x0 + 44, height: 14, rx: 5, fill: '#B9C5DA', stroke: R.ink, 'stroke-width': 4 }, svg); K = Kap(svg, { x0: Q.x0, x1: Q.x1, Y: Q.Y, dip: Q.dip, cam: 92, oran: 9 / (kure(Q.R, 2 * Q.R) + kure(Q.r[0], 2 * Q.r[0])) }); var on = el('g', {}, svg);
        Q.r.forEach(function (r, n) {
          var q = { r: r, x: Q.X[n], k: Q.k, dy: 0 }; q.cub = A.cizgi(K.ara, '', 9, '#8C9BB5'); q.g = top(K.ara, r); q.ok = A.ok(on, R.mavi, Q.w); q.tz = topuz(on, Q.k, 'dikey'); el('circle', { r: r, fill: 'transparent' }, q.tz); function koy(y) { q.h = sinir(y, r + 3, Q.dip - r - 5); }
          A.tut(svg, q.tz, { ad: n ? 'Büyük top' : 'Küçük top', al: function (x, y) { q.dy = y - q.h; }, cek: function (x, y) { koy(y - q.dy); }, tus: function (d) { koy(q.h - d * 14); } }); L.push(q); kur(q);
        }); ciz();
      },
      git: function (k, canli) { var e = k > 1; if (e !== elle || !canli) { L.forEach(kur); K.duz(icinde()); K.duz(icinde()); } elle = e; if (k === 1 && canli) A.yuru(.8, function (q) { acik = yum(q); }); else acik = k ? 1 : 0; ciz(); },
      kare: function (dt) { ilerle(dt); ciz(); }
    };
  });

  /* ---- 5. Yoğunluk: aynı boyda tahta, buz, demir. Noktalar maddeyi gösterir. elle: boyu ve maddesi değişen iki blok ---- */
  A.sahne('yogunluk', function (kok) {
    var svg = resim(kok), V, Q, K, L = [], B = [], g1, g2, elle = null, raf = 0, SEC = ['tahta', 'buz', 'demir'];
    function yeni(ne, a, x, d) { var o = { d: d, A: a * a, alan: function (q) { return o.a * sinir(q, 0, o.a); }, rho: MADDE[ne].rho, en: a, x: x, dip: Q.dip - Q.Y, K: K, a: a, g: 900, suruk: 1.25 }, C = Yuzen(o); C.ne = ne; C.h = a; return C; }
    function ciz() { var su = K.Y(); if (!elle) { yer(Q.raf, raf * (Q.x1 - Q.X[0]), 0); Q.raf.style.opacity = 1 - yum((raf - .7) / .3); yer(Q.suad, Q.xs, su); } (elle ? B : L).forEach(function (c) { yer(c.g, c.o.x, su + c.d - c.o.a / 2); if (c.yz) yer(c.yz, c.o.x, su + c.d - c.o.a - (V.dik ? 9 : 13)); if (c.tz) yer(c.tz, c.o.x + c.o.a / 2 + 9, su + c.d - c.o.a - 9); }); K.ciz(); }
    function sirasi(c) { return Math.ceil(Math.sqrt(sayi(c.o.a, c.o.rho, Q.a))); }
    function yap(c) { c.kap.textContent = ''; blok(c.kap, c.ne, c.o.a, { nokta: 1, birim: Q.a, sira: c.sira || (c.sira = sirasi(c)) }); c.cizilen = c.o.a; }
    function kur() {
      g1.textContent = ''; g2.textContent = ''; Q.on.textContent = ''; L = []; B = [];
      raf = A.k ? 1 : 0; if (!elle) {
        Q.raf = el('g', {}, Q.on); A.kutu(Q.raf, Q.X[0] - Q.a * .72, Q.Y - Q.kalk, Q.x1 - Q.X[0] + Q.a * .72 + (V.dik ? 8 : 70), 11, 3, '#B9C5DA', 4);
        SEC.forEach(function (ne, i) { var c = yeni(ne, Q.a, Q.X[i], -Q.kalk); c.g = blok(g1, ne, Q.a, { nokta: 1, birim: Q.a }); c.yz = el('g', {}, Q.on); var yw = (ne.length * 16.5 + 14) * Q.q; el('rect', { x: -yw / 2, y: -25 * Q.q, width: yw, height: 32 * Q.q, rx: 6, fill: '#fff', opacity: .86 }, c.yz); A.yazi(c.yz, 0, 0, ne, { b: 30 * Q.q, k: 600 }); L.push(c); });
        var s = blok(g1, 'su', Q.a, { nokta: 1, birim: Q.a }); yer(s, Q.xs, Q.Y + 22 + Q.a / 2); Q.suad = el('g', {}, Q.on); A.yazi(Q.suad, 0, -14, 'su', { b: 30 * Q.q, k: 600 });
      } else [['demir', Q.bk], ['tahta', Q.bb]].forEach(function (b, n) {
        var x = Q.BX[n], c = yeni(b[0], b[1], x, b[0] === 'demir' ? Q.dip - Q.Y : b[1] * .6); c.kap = c.g = el('g', {}, g2); yap(c); c.tz = topuz(Q.on, V.dik ? 14 : 16, 'kose'); function koy(a) { c.h = sinir(a, Q.en[0], Q.en[1]); }
        A.tut(svg, c.tz, { ad: n ? 'Sağdaki bloğun boyu' : 'Soldaki bloğun boyu', al: function (X) { c.dx = X - x - c.o.a / 2; }, cek: function (X) { koy((X - x - c.dx) * 2); }, tus: function (d) { koy(c.h + d * 10); } });
        var dg = A.dugme(Q.on, x, Q.dip + (V.dik ? 30 : 34), b[0], function () { c.ne = SEC[(SEC.indexOf(c.ne) + 1) % 3]; c.o.rho = MADDE[c.ne].rho; dg.yaz(c.ne); c.sira = 0; yap(c); }, { b: V.dik ? 22 : 30, w: V.dik ? 100 : 136 }); B.push(c);
      }); if (elle) kapOtur(K, B); else K.duz(0); ciz();
    }
    var ilerle = saat(function (h) { kapAdim(K, elle ? B : L, h); if (elle) B.forEach(function (c) { var a = c.o.a; c.o.a += (c.h - c.o.a) * (1 - Math.exp(-14 * h)); c.o.A = c.o.a * c.o.a; c.o.en = c.o.a; if (Math.abs(a - c.o.a) > 1e-5) c.sub = c.o.alan(c.d); c.adim(h); }); else if (A.k) { raf = Math.min(1, raf + h * 2.4); L.forEach(function (c, i) { if (raf * (Q.x1 - Q.X[0]) > Q.X[i] - Q.X[0] + Q.a * .3) c.adim(h); }); } });
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 350], [480, 390]); Q = V.dik ? { a: 74, q: .74, Y: 168, dip: 322, kalk: 22, xs: 66, X: [180, 290, 400], x0: 14, x1: 466, BX: [130, 330], bk: 27, bb: 124, en: [22, 132], yuk: 13 } : { a: 96, q: 1, Y: 152, dip: 296, kalk: 25, xs: 290, X: [510, 730, 950], x0: 130, x1: 1110, BX: [410, 830], bk: 30, bb: 134, en: [26, 138], yuk: 15 };
        K = Kap(svg, { x0: Q.x0, x1: Q.x1, Y: Q.Y, dip: Q.dip, cam: Q.Y - 48, oran: Q.yuk / (2.52 * Q.a * Q.a) }); g1 = el('g', {}, K.ara); g2 = el('g', {}, K.ara); Q.on = el('g', {}, svg); kur();
      },
      git: function (k, canli) { var e = k > 1; if (e !== elle || !canli || !k) { elle = e; kur(); } if (k === 1) { if (canli) raf = 0; else kapOtur(K, L); } ciz(); },
      kare: function (dt) { ilerle(dt); if (elle) B.forEach(function (c) { var m = sirasi(c), e = m - c.sira; if (Math.abs(e) > .01) c.sira += e * (1 - Math.exp(-12 * dt)); else c.sira = m; if (Math.abs(c.o.a - c.cizilen) > .3 || e) yap(c); }); ciz(); }
    };
  });

  /* ---- 6. İple yavaş yavaş indirilen tahta ve tuğla: mavi ok suyun içindeki parçayla uzar, kırmızı hep aynı ---- */
  A.sahne('oklar', function (kok) {
    var svg = resim(kok), Q, K, L = [], soru = $('.tugla', kok), renkler = $('.renkler', kok), kural = $('.kural-soz', kok);
    /* tuğla dibe varmadan ne soru sonucu söyler ne kural görünür */
    function sozler() { var alt = L[1].C.d > Q.a * 1.05; soru.textContent = alt ? 'Tuğla neden durmadı?' : 'Tuğla da durur mu?'; if (A.k === 3) { renkler.hidden = !A.bekler; kural.hidden = !!A.bekler; } }
    function bas() { L.forEach(function (c, i) { c.C = Yuzen({ d: -Q.kalk, A: Q.a * Q.a, alan: function (d) { return Q.a * sinir(d, 0, Q.a); }, rho: MADDE[c.ne].rho, en: Q.a, x: Q.X[i], dip: Q.dip - Q.Y, hiz: Q.hiz, K: K, suruk: 1.4 }); c.op = 1; c.son = 0; }); }
    function ciz() { L.forEach(function (c, i) { var y = K.Y() + c.C.d - Q.a / 2, x = Q.X[i]; yer(c.g, x, y); ver(c.ip, { d: 'M' + x + ' -14V' + f1(y - Q.a / 2), opacity: c.op }); c.kir.ciz(x, y, 0, MADDE[c.ne].rho * Q.u); c.mav.ciz(x, y, 0, -Q.u * sinir(c.C.d / Q.a, 0, 1)); }); K.ciz(); }
    function hepsi() { return L.map(function (c) { return c.C; }); }
    var ilerle = saat(function (h) { kapAdim(K, hepsi(), h); L.forEach(function (c, i) { if (A.k <= i) return; c.C.adim(h); if (!c.C.gergin && c.C.t > .3) c.son = 1; if (c.son) c.op = Math.max(0, c.op - h * 2); }); });
    return {
      boy: function () {
        var V = A.tuval(svg, [1240, 452], [480, 420]); Q = V.dik ? { a: 84, Y: 136, dip: 306, kalk: 18, X: [140, 340], x0: 14, x1: 466, u: 68, hiz: 36, w: 15 } : { a: 106, Y: 150, dip: 336, kalk: 20, X: [410, 830], x0: 170, x1: 1070, u: 88, hiz: 44, w: 19 };
        K = Kap(svg, { x0: Q.x0, x1: Q.x1, Y: Q.Y, dip: Q.dip, cam: Q.Y - 48, oran: 14 / (1.6 * Q.a * Q.a) }); var on = el('g', {}, svg); L = ['tahta', 'tugla'].map(function (ne) { var c = { ne: ne }; c.ip = A.cizgi(K.ara, '', 4); c.g = blok(K.ara, ne, Q.a); c.kir = A.ok(on, R.kirmizi, Q.w); c.mav = A.ok(on, R.mavi, Q.w); return c; }); bas(); ciz();
      },
      git: function (k, canli) {
        if (!canli || !k) { bas(); K.duz(0); var son = L.filter(function (c, i) { return k > i; }); kapOtur(K, son.map(function (c) { return c.C; })); L.forEach(function (c, i) { if (k > i) { c.op = 0; c.son = 1; } else c.C.d = K.sev - Q.kalk; }); }
        if (k === 3 && canli && !L[1].C.dipte) A.beklet(); sozler(); ciz();
      },
      kare: function (dt) { ilerle(dt); if (L[1].C.dipte) A.goster(); sozler(); ciz(); }
    };
  });

  /* ---- 7. Aynı yumurta tatlı suda ve çok tuzlu suda ---- */
  A.sahne('yumurta', function (kok) {
    var svg = resim(kok), Q, L = [];
    function bas() { L.forEach(function (c) { c.C = Yuzen({ d: -Q.kalk, A: kure(1, 2), alan: function (d) { return kure(1, d / Q.b); }, rho: 1.09, sivi: c.n ? 1.2 : 1, en: Q.r * 1.6, x: c.x, dip: Q.dip - Q.Y, suruk: .2, kare: 1.3, g: 980, olcu: Q.r * 1.6 }); c.op = 1; }); }
    function ciz() { L.forEach(function (c) { yer(c.g, c.x, c.K.Y() + c.C.d - Q.b, Math.sin(c.C.d / 34) * (c.C.d > 0 ? 5 : 0) * Math.min(1, Math.abs(c.C.v) / 12)); yer(c.ks, c.x, Q.Y - Q.kalk + (1 - c.op) * -26); c.ks.style.opacity = c.op; c.K.ciz(); }); }
    var ilerle = saat(function (h) { L.forEach(function (c) { kapAdim(c.K, [c.C], h); if (!A.k) return; c.op = Math.max(0, c.op - h * 3); if (c.op) return; var s = c.C.sub; c.C.adim(h); s = (c.C.sub - s) * Q.r * 9; c.K.D.it(c.x - Q.r, 22, s); c.K.D.it(c.x + Q.r, 22, s); }); });
    return {
      boy: function () {
        var V = A.tuval(svg, [1240, 410], [480, 410]); Q = V.dik ? { X: [126, 354], g: 96, Y: 140, dip: 348, r: 40, kalk: 15, ma: 374, yb: 22, yy: 402 } : { X: [430, 810], g: 134, Y: 132, dip: 344, r: 50, kalk: 15, ma: 0, yb: 32, yy: 398 }; Q.b = Q.r * .76; L = [];
        A.cizgi(svg, 'M' + (Q.X[0] - Q.g - (V.dik ? 20 : 90)) + ' ' + (Q.dip + 10) + 'H' + (Q.X[1] + Q.g + (V.dik ? 20 : 90)), 7);
        Q.X.forEach(function (x, n) {
          var c = { n: n, x: x, K: Kap(svg, { x0: x - Q.g, x1: x + Q.g, Y: Q.Y, dip: Q.dip, cam: Q.Y - 34, su: n ? '#A9D6EE' : SU, oran: Q.b * .16 / kure(1, 2) }) }, d = '', i; if (n) { for (i = 0; i < 46; i++) { var X = x - Q.g + 14 + ((i * .7549 + .5) % 1) * (Q.g * 2 - 28), Y = Q.Y + 16 + ((i * .5698 + .5) % 1) * (Q.dip - Q.Y - 28); d += 'M' + f1(X) + ' ' + f1(Y) + 'h.1'; } var tz = A.cizgi(c.K.ara, d, V.dik ? 5 : 6, '#fff'); tz.setAttribute('stroke-linecap', 'square'); }
          c.g = yumurta(c.K.ara, Q.r); c.ks = el('g', {}, svg); A.cizgi(c.ks, 'M' + -Q.r * .86 + ' ' + -Q.b * .34 + 'Q' + -Q.r * .5 + ' ' + Q.b * .22 + ' 0 ' + Q.b * .22 + 'T' + Q.r * .86 + ' ' + -Q.b * .34 + 'L' + Q.r * (V.dik ? 1.7 : 2.5) + ' ' + -Q.b * .62, 6); A.yazi(svg, x, Q.yy, n ? 'Çok tuzlu su' : 'Tatlı su', { b: Q.yb, k: 700 }); L.push(c);
        }); bas(); ciz();
      },
      git: function (k, canli) { if (!canli || !k) { bas(); L.forEach(function (c) { c.K.duz(0); if (k) { c.op = 0; kapOtur(c.K, [c.C]); } }); } ciz(); }, kare: function (dt) { ilerle(dt); ciz(); }
    };
  });

  /* ---- 9. Denizaltı: deposu su alınca ağırlaşır, dalar; kaptan depoyu ayarlayıp istediği derinlikte durur; hava basınca çıkar ---- */
  A.sahne('denizalti', function (kok) {
    var svg = resim(kok), Q, K, g, su, suy, d, v, f, hedef, t = 0, kb, B = [], per, bek = 0;
    function bas(k) { hedef = k === 1 ? 1 : 0; d = k === 1 ? Q.dd : Q.H * .78; f = k === 1 ? .55 : 0; v = 0; B = []; }
    function adim(h) {
      t += h; var fh = hedef ? sinir(.55 + (Q.dd - d) / Q.H * 1.2 - v / Q.H * 1.6, 0, 1) : 0; if (bek > 0) bek -= h; f += sinir(fh - f, -.5 * h, .5 * h); var s = sinir(d / Q.H, 0, 1), m = .78 + .4 * f; v += (m - s) / (m + .5 * s) * 640 * h; v /= 1 + s * (1.1 + Math.abs(v) / 60) * h; d += v * h; K.D.adim(h);
      if (Math.abs(v) > .4 && d < Q.H + 40) { K.D.it(Q.x - Q.L / 2, 40, v * h * 3.2); K.D.it(Q.x + Q.L / 2, 40, v * h * 3.2); }
      if (!hedef && f > .02 && !A.az && B.length < 14 && Math.random() < h * 9) B.push({ x: (Math.random() - .5) * Q.L * .44, y: Q.Y + d + 4, r: 4 + Math.random() * 5, f: Math.random() * 9 }); B = B.filter(function (b) { b.y -= (70 + b.r * 6) * h; b.f += h * 6; return b.y > Q.Y + 10; });
    }
    function ciz() {
      yer(g, Q.x, Q.Y + d - Q.H / 2, Math.sin(t * .8) * .5); var y1 = Q.t1 - 4, y0 = Q.t0 + 4, y = y1 - (y1 - y0) * f; ver(su, { y: y, height: Math.max(0, y1 - y) }); ver(suy, { d: f > .03 ? 'M' + -Q.tw + ' ' + f1(y) + 'H' + Q.tw : '' }); var p = ''; B.forEach(function (b) { var X = Q.x + b.x + Math.sin(b.f) * 4; p += 'M' + f1(X - b.r) + ' ' + f1(b.y) + 'a' + f1(b.r) + ' ' + f1(b.r) + ' 0 1 0 ' + f1(2 * b.r) + ' 0a' + f1(b.r) + ' ' + f1(b.r) + ' 0 1 0 ' + f1(-2 * b.r) + ' 0'; }); ver(kb, { d: p }); ver(per, { transform: 'scale(' + (A.az ? 1 : Math.cos(t * PI * 3).toFixed(2)) + ' 1)' }); K.ciz();
    }
    var ilerle = saat(adim);
    return {
      boy: function () {
        var V = A.tuval(svg, [1240, 420], [480, 400]), q; Q = V.dik ? { x: 246, Y: 130, dip: 372, L: 300, H: 88, dd: 186 } : { x: 640, Y: 122, dip: 398, L: 460, H: 124, dd: 226 }; q = Q.H / 136; Q.t0 = 16 * q; Q.t1 = 58 * q; Q.tw = 150 * q;
        el('rect', { x: V.dik ? -20 : -44, y: Q.dip - 2, width: V.w + (V.dik ? 40 : 88), height: V.h - Q.dip + 30, fill: KUM }, svg); K = Kap(svg, { x0: V.dik ? -20 : -44, x1: V.w + (V.dik ? 20 : 44), Y: Q.Y, dip: Q.dip, hafif: 2 }); A.cizgi(svg, 'M' + (V.dik ? -20 : -44) + ' ' + Q.dip + 'H' + (V.w + 44), 5);
        g = el('g', {}, K.ara); var w = 5, h = Q.H / 2, l = Q.L / 2; A.cizgi(g, 'M' + 14 * q + ' ' + (-h - 40 * q) + 'V' + (-h - 74 * q) + 'H' + 40 * q, 9 * q); A.sekil(g, 'M' + -46 * q + ' ' + (-h + 6) + 'L' + -34 * q + ' ' + (-h - 44 * q) + 'H' + 44 * q + 'L' + 58 * q + ' ' + (-h + 6) + 'Z', '#238579', w);
        A.sekil(g, 'M' + (-l + 30 * q) + ' ' + -14 * q + 'L' + (-l - 24 * q) + ' ' + -52 * q + 'V' + 52 * q + 'L' + (-l + 30 * q) + ' ' + 14 * q + 'Z', '#238579', w); per = el('g', {}, el('g', { transform: 'translate(' + (-l - 34 * q) + ' 0)' }, g)); el('ellipse', { cx: 0, cy: -20 * q, rx: 7 * q, ry: 20 * q, fill: '#C9D3E6', stroke: R.ink, 'stroke-width': 3.5 }, per); el('ellipse', { cx: 0, cy: 20 * q, rx: 7 * q, ry: 20 * q, fill: '#C9D3E6', stroke: R.ink, 'stroke-width': 3.5 }, per);
        A.sekil(g, 'M' + (-l + 60 * q) + ' ' + -h + 'H' + (l - h) + 'A' + h + ' ' + h + ' 0 0 1 ' + (l - h) + ' ' + h + 'H' + (-l + 60 * q) + 'Q' + (-l - 6) + ' ' + h * .5 + ' ' + (-l - 6) + ' 0Q' + (-l - 6) + ' ' + -h * .5 + ' ' + (-l + 60 * q) + ' ' + -h + 'Z', '#2A9D8F', w);
        [-120, -40, 40, 120].forEach(function (x) { el('circle', { cx: x * q, cy: -24 * q, r: 19 * q, fill: '#FFF6D8', stroke: R.ink, 'stroke-width': w }, g); }); el('path', { d: 'M' + (l - h * .75) + ' ' + -h * .62 + 'Q' + (l - h * .12) + ' ' + -h * .3 + ' ' + (l - h * .1) + ' ' + h * .1 + 'H' + (l - h * .75) + 'Z', fill: '#CFE8F7', stroke: R.ink, 'stroke-width': w, 'stroke-linejoin': 'round' }, g);
        A.kutu(g, -Q.tw, Q.t0, Q.tw * 2, Q.t1 - Q.t0, 8 * q, '#fff', w); su = el('rect', { x: -Q.tw + 3, width: Q.tw * 2 - 6, fill: '#8CCBEB', rx: 4 }, g); suy = A.cizgi(g, '', 3, YUZ); el('rect', { x: -Q.tw, y: Q.t0, width: Q.tw * 2, height: Q.t1 - Q.t0, rx: 8 * q, fill: 'none', stroke: R.ink, 'stroke-width': w }, g);
        kb = el('path', { fill: '#fff', 'fill-opacity': .75, stroke: YUZ, 'stroke-width': 2.5 }, K.ara); bas(A.k); ciz();
      },
      git: function (k, canli) { if (!canli || !k) bas(k); else hedef = k === 1 ? 1 : 0; ciz(); }, kare: function (dt) { ilerle(dt); ciz(); }
    };
  });

  /* ---- 8 ve 10. Kendi gemini yap: en, yükseklik, madde, duvar, delik, sıvı, yük, Ay. Gemi asansörle suya indirilir ve yüzerken de değiştirilebilir.
     Metre, ton ve saniye; geminin bir metrelik dilimi hesaplanır. Su yüzü 0, yukarı artı. Duvar hesapta KAL kadar ince, görünsün diye resimde KALC kadar kalındır ---- */
  var EN = 19, OX = 9.1, DIP = 2.6, UST = 3, RX = 3, RY = .45, KB = .68, KP = .71, KM = .8, HAZ = .24, ALT = -DIP + .15, YERC = 9.8, BUR = .42;
  var GEMI = ['tahta', 'plastik', 'demir'], ICI = { tahta: '#F3E2C8', plastik: '#DDF1E5', demir: '#E1E6EE' }, KAL = [.05, .1], KALC = [.17, .27], SIVI = [{ ad: 'tatlı su', rho: 1, su: SU, on: SUON, yuz: YUZ, koyu: 1 }, { ad: 'tuzlu su', rho: 1.2, su: '#A5D3EC', on: '#4FA3D3', yuz: '#3987BA', koyu: 1 }, { ad: 'yağ', rho: .9, su: '#F6E8B4', on: '#E3C557', yuz: '#C6A63C', koyu: 1.5 }, { ad: 'bal', rho: 1.4, su: '#F3C878', on: '#DE9726', yuz: '#B97A1C', koyu: 3.4 }];
  A.deneme({
    ad: 'Suya indirilecek gemi', bas: 'Suya indir',
    sorular: ['Kendi gemini yap. Kurcala, bak ne oluyor.', 'Altı kutuyu taşıyan en küçük gemi nasıl olur?', 'Gemi delik olsun, yine de batmasın. Olur mu?', 'Sıvı değişsin, gemi yine aynı yere kadar batsın.', 'Arkadaşına gemi yap: Yüzer mi, batar mı?'],
    kur: { en: 4, boy: 1.2, madde: 2, kal: 0, sivi: 0, n: 2, delik: 0, ay: 0 },
    kod: [['en', 2, 6, .1], ['boy', .6, 2.1, .1], ['madde', 0, 2, 1], ['kal', 0, 1, 1], ['sivi', 0, 3, 1], ['n', 0, 6, 1], ['delik', 0, 1, 1], ['ay', 0, 1, 1]],
    ayar: [{ ad: 'Madde', k: 'madde', sec: GEMI }, { ad: 'Duvar', k: 'kal', sec: ['ince', 'kalın'] }, { ad: 'Delik', k: 'delik' }, { ad: 'Ay', k: 'ay' }],
    /* açılışta gemi bir uzayıp kısalır, ardından rıhtımdaki üst kutu sıçrar: ikisi de tutulur */
    kipirda: function (T) { var e = 0; return function (k) { T.sahne.zip = k && k < e ? Math.sin(PI * k) : 0; T.sahne.ek = k; e = k; }; },
    sahne: function (T) {
      var D = T.D, G, svg, kat = {}, S = T.sahne = { ek: 0, zip: 0 }, Z, g = null, git = false, bekle = false, kostu = false, canli = false, once = null, eldeki = null, parmak = { x: 0, y: 0 }, surdu = false, kutular = [], R1 = [], S1 = [], anahtar = '', kapali = false, dur = 0, soz = '', zaman = 0, sonAyar = 0, durgun = null, say = 0;
      var toplam = T.kilitli('n') ? D.n : 6, X = function (m) { return G.x + m * G.s; }, Y = function (m) { return G.y - m * G.s; };

      /* yüzerken değişen ayar denemeyi başa almasın: T.degisti'nin çağırdığı T.hazir bir kez atlanır */
      var basaAl = T.hazir; T.hazir = function () { if (canli) { canli = false; if (G) S.ciz(); return; } basaAl(); }; 
      /* gemi yüzerken bir ayar değişince, değişmeden önce durduğu yer soluk gemi olarak kalır */
      S.degis = function (k) { canli = T.gidiyor && !!k; if (canli && durgun && zaman - sonAyar > 1.2 && G) { once = durgun; solukGemi(); } durgun = null; sonAyar = zaman; esitle(!k); };
      function degisti(k, v) { if (T.koy(k, v)) T.degisti(k); }

      /* ---- kutular: rıhtımdaki yığın (R1) ile gemideki yığın (S1). Her kutu yerine kavis çizerek gider ---- */
      function sutun() { return Math.max(1, Math.floor((g.w - 2 * g.T - .02) / KP + 1e-6)); }
      function yeri(c) {                                                       // yığındaki yeri: gemidekiler geminin tabanına göre
        if (c.r) return { x: .56 + KB / 2 + (c.i % 3) * (KP + .03), y: RY + KB / 2 + Math.floor(c.i / 3) * KP, sut: c.i % 3 };
        var n = sutun(), s = Math.floor(c.i / n), m = Math.min(n, S1.length - s * n); return { x: (c.i % n - (m - 1) / 2) * KP, y: g.T + KB / 2 + s * KP + .01, sut: s * 10 + n };
      }
      function kok(c) { return c.r ? { x: 0, y: 0 } : { x: OX, y: g.y }; }
      function uc(c, x, y) { var p = yeri(c); c.u = { k: 0, x: x, y: y, tx: p.x, ty: p.y, tepe: null, s: .55 + Math.min(.6, Math.abs(kok(c).x + p.x - x) * .06) }; c.otur = 0; }
      function sirala() { R1.forEach(function (c, i) { c.i = i; c.r = 1; }); S1.forEach(function (c, i) { var e = c.i; c.i = i; if (c.r) { c.r = 0; } else if (e !== i && !c.u) { c.sut = -1; } }); }
      function tasi(yukle) { var a = yukle ? R1 : S1, b = yukle ? S1 : R1, c = a.pop(); if (!c) return; b.push(c); sirala(); c.sut = yeri(c).sut; uc(c, c.x, c.y); }
      function esitle(hemen) {                                                  // T.D.n başka yerden değiştiyse (bağlantı) kutular da değişsin
        if (!g) return; var n = D.n + (eldeki ? 0 : 0); while (S1.length < n && R1.length) tasi(1); while (S1.length > n) tasi(0); if (hemen) kutular.forEach(function (c) { var p = yeri(c), k = kok(c); c.u = null; c.otur = 1; c.sut = p.sut; c.rx = p.x; c.ry = p.y; c.x = k.x + p.x; c.y = k.y + p.y; c.yuk = c.r ? 0 : 1; });
      }
      function kutuAdim(h) {
        kutular.forEach(function (c) {
          if (c === eldeki) { var q = 1 - Math.exp(-26 * h); c.x += (parmak.x - c.x) * q; c.y += (parmak.y - c.y) * q; c.yuk = Math.max(0, c.yuk - h * 7); return; }
          var p = yeri(c), k = kok(c), bx = k.x + p.x, by = k.y + p.y;
          if (!c.u && c.sut !== p.sut) { c.sut = p.sut; if (!c.r && Math.hypot(c.rx - p.x, c.ry - p.y) > KB * 1.2) uc(c, c.x, c.y); }
          if (c.u) {
            var u = c.u, r1 = 1 - Math.exp(-12 * h); u.k = Math.min(1, u.k + h / u.s); u.tx += (p.x - u.tx) * r1; u.ty += (p.y - u.ty) * r1; bx = k.x + u.tx; by = k.y + u.ty; var e = u.k, tepe = Math.max(u.y, by, g.y + Math.max(g.h, g.T + KP * Math.ceil(S1.length / sutun())) + KB * .5) + .22, sn = Math.sin(PI * e); u.tepe = u.tepe === null ? tepe : u.tepe + (tepe - u.tepe) * r1; tepe = u.tepe; c.x = u.x + (bx - u.x) * yum((e - .2) / .6); c.y = e < .5 ? u.y + (tepe - u.y) * sn : by + (tepe - by) * sn;
            if (e >= 1) { c.u = null; c.rx = u.tx; c.ry = u.ty; c.otur = 1; if (!c.r && git) g.v -= .1; }
          } else { var r = 1 - Math.exp(-13 * h); c.rx += (p.x - c.rx) * r; c.ry += (p.y - c.ry) * r; c.x = k.x + c.rx; c.y = k.y + c.ry; }
          c.yuk = sinir(c.yuk + (!c.r && !c.u ? 5 : -7) * h, 0, 1);
        });
      }

      /* ---- gemi ---- */
      function icAlan(L) { var a = (g.w - 2 * g.t) * L; S1.forEach(function (c) { if (c.u || c === eldeki) return; a -= KB * sinir(L - (c.ry - KB / 2 - g.T), 0, KB) * c.yuk; }); return a; }
      function seviye(V) { var a = 0, b = g.h - g.t, i, m; for (i = 0; i < 22; i++) { m = (a + b) / 2; if (icAlan(m) < V) a = m; else b = m; } return (a + b) / 2; }
      function asama(a, b, k) { return a + (b - a) * k; }
      function gemiAdim(h) {
        var m = MADDE[GEMI[D.madde]], s = SIVI[D.sivi], q = 1 - Math.exp(-16 * h), q2 = 1 - Math.exp(-6 * h); g.w += (sinir(D.en + S.ek * .9, 2, 6.4) - g.w) * q; g.h += (D.boy - g.h) * q; g.t += (KAL[D.kal] - g.t) * q; g.T += (KALC[D.kal] - g.T) * q; g.rm += (m.rho - g.rm) * q2; g.rs += (s.rho - g.rs) * q2; g.gy += ((D.ay ? YERC / 6 : YERC) - g.gy) * q2; g.vis += (s.koyu - g.vis) * q2;
        /* asansör */
        var hd = git && !bekle ? ALT : HAZ, pv = sinir((hd - g.p) * 5, -.75, 2.1); g.pv += (pv - g.pv) * (1 - Math.exp(-9 * h)); g.p += g.pv * h;
        if (bekle && g.p > HAZ - .03 && g.V < .03) bekle = false;
        /* içeri giren su: ağzından ve delikten */
        var d = -g.y, kap2 = Math.max(.01, icAlan(g.h - g.t)), H = d - g.h, L = g.L = seviye(g.V), kg = Math.sqrt(2 * g.gy), a = 0, b = 0; if (H > 0) a = 5 * kg * Math.pow(H, 1.5);
        if (D.delik && (d > 0 || g.V > 0)) { var e = Math.max(0, d - g.t) - L; b = .062 * g.w * kg * e / Math.pow(Math.abs(e) + .002, .8) / Math.sqrt(g.vis); } g.agiz += (a - g.agiz) * q; g.fis += (Math.max(0, b) - g.fis) * q; if (g.V >= kap2) { g.agiz *= 1 - q; g.fis *= 1 - q; }
        g.V += (a + b) * h; if (!git || bekle) g.V -= g.V * 5 * h; g.V = sinir(g.V, 0, kap2); if (H > 0 && g.V > kap2 * .985) kapali = true; if (H < 0) kapali = false; g.ort = sinir(g.ort + (kapali ? h : -h) / .34, 0, 1);
        /* kuvvetler */
        var Am = g.w * g.t + 2 * (g.h - g.t) * g.t, n = 0, ek = 0; S1.forEach(function (c) { n += c.yuk; if (H > 0 && !c.u && c !== eldeki) ek += KB * c.yuk * Math.max(0, sinir(d - (c.ry - KB / 2), 0, KB) - sinir(g.h - (c.ry - KB / 2), 0, KB)); });
        var kuru = g.rm * Am + KM * n, kutle = kuru + g.rs * g.V, tas = g.rs * (g.w * sinir(d, 0, g.h) + ek), wet = sinir(d / .08, 0, 1), us = 1 - sinir((d - g.h) / .1, 0, .9), me = kutle + .35 * g.rs * g.w * sinir(d, 0, 1.2) * wet; g.agir = kutle * g.gy / YERC; g.kal = tas * g.gy / YERC;
        var bos = Math.max(.04, g.y - g.p), c = wet * g.vis * (us * 1.05 * Math.sqrt(g.rs * g.gy * g.w * me) + g.rs * g.w * Math.abs(g.v) * (1 + g.w * .16 / bos)); g.v = (g.v + (tas - kutle) * g.gy / me * h) / (1 + c / me * h); g.y += g.v * h; if (H <= 0 && d > 0) g.y -= b * h / g.w; g.yerde = g.y <= g.p; if (g.yerde) { g.y = g.p; g.v = Math.max(g.v, g.pv); }
        var yeniAlan = g.w * sinir(-g.y, 0, g.h), de = (yeniAlan - g.once) * .22; g.once = yeniAlan; if (Math.abs(de) > 1e-7) { Z.it(OX - g.w / 2 - .15, .35, de / 2); Z.it(OX + g.w / 2 + .15, .35, de / 2); }
        Z.hiz = Math.sqrt(g.gy / YERC) / Math.sqrt(g.vis); Z.adim(h);
        dur = Math.abs(g.v) < (H > 0 ? .002 : .012) && Math.abs(g.pv) < .01 && !kutular.some(function (c) { return c.u; }) && (g.V >= kap2 * .999 || Math.abs(a) + Math.abs(b) < .004) && (g.yerde || Math.abs(tas - kutle) < (H > 0 ? .0006 : .008) * kutle) || (kapali && g.yerde && g.pv > -.01) ? dur + h : 0;
      }
      var ilerle = saat(function (h) { zaman += h; kutuAdim(h); gemiAdim(h); });

      /* ---- resim ---- */
      S.boy = function (G0, s) {
        if (eldeki) { var birakilan = eldeki; eldeki = null; uc(birakilan, birakilan.x, birakilan.y); }       // sürüklerken ekran döndü: eldeki kutu rıhtıma döner
        G = G0; svg = s; G.s = Math.min(G.en / EN, G.h / (DIP + UST + .26)); G.x = (G.en - EN * G.s) / 2; var bos = G.h - (DIP + UST + .26) * G.s; G.y = UST * G.s + bos * .6; anahtar = '';
        if (!g) { g = { w: D.en, h: D.boy, t: KAL[D.kal], T: KALC[D.kal], rm: MADDE[GEMI[D.madde]].rho, rs: SIVI[D.sivi].rho, gy: D.ay ? YERC / 6 : YERC, vis: SIVI[D.sivi].koyu, y: HAZ, v: 0, V: 0, L: 0, p: HAZ, pv: 0, agiz: 0, fis: 0, once: 0, agir: 0, kal: 0, ort: 0 }; for (var i = 0; i < toplam; i++) { var c = { yuk: 0, r: 1, i: i, x: 0, y: 0, rx: 0, ry: 0 }; kutular.push(c); R1.push(c); } esitle(true); }
        Z = Dalga(RX, (G.en - G.x) / G.s, 72, 3); Z.hafif = .012; Z.k = 1.5; Z.en = .09;
        var w = G.kalin; ['gok', 'arka', 'once', 'asansor', 'pan', 'ic', 'fis', 'kutu', 'icon', 'govde', 'on', 'yuz', 'kiyi', 'ok', 'tut'].forEach(function (k) { kat[k] = el('g', {}, svg); });
        kat.sud = el('rect', { 'class': 'sivi' }, kat.arka); kat.sua = el('path', { 'class': 'sivi' }, kat.arka); kat.suo = el('path', { 'class': 'sivi', opacity: .34, 'fill-rule': 'evenodd' }, kat.on); kat.suq = el('path', { 'class': 'sivi', opacity: .34 }, kat.on); kat.cz = el('path', { fill: 'none', 'stroke-width': w * .85, 'stroke-linejoin': 'round', 'class': 'sivi' }, kat.yuz); kat.isu = el('path', { 'class': 'sivi' }, kat.ic); kat.icz = el('path', { fill: 'none', 'stroke-width': w * .6, 'class': 'sivi' }, kat.icon); kat.iso = el('path', { 'class': 'sivi', opacity: .34 }, kat.on); kat.fp = el('path', { 'class': 'sivi' }, kat.fis);
        el('rect', { x: 0, y: Y(-DIP), width: G.en, height: G.h, 'class': 'kum' }, kat.kiyi); A.cizgi(kat.kiyi, 'M0 ' + Y(-DIP) + 'H' + G.en, w);
        /* rıhtım: taş duvar */
        var a = X(RX), b = Y(RY), d = '', j, sr = .52; el('rect', { x: -20, y: b, width: a + 20, height: Y(-DIP) - b, fill: TAS }, kat.kiyi); for (j = 1; RY - j * sr > -DIP + .1; j++) { d += 'M0 ' + Y(RY - j * sr) + 'H' + a; for (i = 0; RX - (i + (j % 2 ? .5 : 1)) * 1.1 > -G.x / G.s; i++) d += 'M' + X(RX - (i + (j % 2 ? .5 : 1)) * 1.1) + ' ' + Y(RY - j * sr) + 'v' + Math.min(sr, RY - j * sr + DIP) * G.s; } A.cizgi(kat.kiyi, d, Math.max(1.5, w * .5), '#A9B7CD'); A.cizgi(kat.kiyi, 'M-20 ' + b + 'H' + a + 'V' + Y(-DIP), w);
        kat.direk = el('rect', { width: .24 * G.s, fill: '#A9B7CD', stroke: R.ink, 'stroke-width': w * .8 }, kat.asansor); kat.tabla = A.kutu(kat.asansor, X(OX - .6), 0, 1.2 * G.s, .14 * G.s, 3, '#8C9BB5', w * .8);
        kutular.forEach(function (c) { var q = KB * G.s, h = q / 2, k = Math.max(2, w * .75); c.g = el('g', {}, kat.kutu); el('rect', { x: -h + k / 2, y: -h + k / 2, width: q - k, height: q - k, rx: q * .07, fill: R.sari, stroke: R.ink, 'stroke-width': k }, c.g); A.cizgi(c.g, [-.22, 0, .22].map(function (x) { return 'M' + f1(x * q) + ' ' + f1(-q * .25) + 'V' + f1(q * .25); }).join(''), Math.max(2, q * .06), '#B98509'); });
        kat.pv = el('path', { 'stroke-width': w * .6, 'stroke-linejoin': 'round' }, kat.pan); kat.pc = el('path', { fill: 'none', 'stroke-width': Math.max(1.5, w * .5), 'stroke-linecap': 'round' }, kat.pan);
        kat.bu = el('path', { stroke: R.ink, 'stroke-width': G.ince ? 2.6 : w * .9, 'stroke-linejoin': 'round' }, kat.govde); kat.gv = el('path', { stroke: R.ink, 'stroke-width': G.ince ? 2.6 : w * .9, 'stroke-linejoin': 'round' }, kat.govde); kat.gd = el('path', { fill: 'none', 'stroke-width': Math.max(2, w * .6), 'stroke-linecap': 'round' }, kat.govde); kat.gh = el('path', { fill: 'none', stroke: R.ink, 'stroke-width': w * .8, 'stroke-linecap': 'round' }, kat.govde); kat.by = el('path', { fill: '#fff', stroke: R.ink, 'stroke-width': w * .75, 'stroke-linejoin': 'round' }, kat.govde);
        kat.kir = A.ok(kat.ok, R.kirmizi, sinir(G.s * .2, 9, 17)); kat.mav = A.ok(kat.ok, R.mavi, sinir(G.s * .2, 9, 17)); kat.ad = ['ağırlık', 'kaldırma'].map(function (m) { var a = el('g', {}, kat.ok), L = m.length * G.yazi * .57; el('rect', { x: -L - G.yazi * .2, y: -G.yazi * .62, width: L + G.yazi * .4, height: G.yazi * 1.24, rx: 5, fill: '#fff', opacity: .86 }, a); A.yazi(a, -L / 2, G.yazi * .36, m, { b: G.yazi, k: 700 }); return a; });
        /* tutulan yerler */
        if (!T.kilitli('n')) { kat.hr = yigin(1); kat.hs = yigin(0); }
        kat.en = T.tutamak(kat.tut, { yon: 'yatay', canli: true, ad: 'Geminin eni', al: function (x) { kat.dx = (x - G.x) / G.s - OX - g.w / 2; }, cek: function (x) { degisti('en', ((x - G.x) / G.s - OX - kat.dx) * 2); }, tus: function (d) { degisti('en', D.en + d * .2); } });
        kat.bo = T.tutamak(kat.tut, { yon: 'dikey', canli: true, ad: 'Geminin yüksekliği', al: function (x, y) { kat.dy = (G.y - y) / G.s - g.y - g.h; }, cek: function (x, y) { degisti('boy', (G.y - y) / G.s - g.y - kat.dy); }, tus: function (d) { degisti('boy', D.boy + d * .1); } });
        kat.siv = A.dugme(kat.tut, Math.max(X(RX) / 2, X(RX) - 1.5 * G.s - 20), Y(RY - 1.7), SIVI[D.sivi].ad, function () { if (T.kilitli('sivi')) return; T.kipBitir(); degisti('sivi', (D.sivi + 1) % 4); }, { b: Math.max(G.yazi, 17), w: Math.min(Math.max(G.yazi, 17) * 6.4, X(RX) - 10) });
      };
      /* yığına dokununca üstteki kutu karşıya geçer; sürüklenince parmağı izler, geminin üstünde bırakılırsa yüklenir */
      function yigin(r) {
        var h = el('g', {}, kat.tut); el('rect', { fill: 'transparent' }, h);
        T.tut(h, { canli: true, ad: r ? 'Rıhtımdaki kutular' : 'Gemideki kutular', al: function () { surdu = false; }, cek: function (x, y) { var a = r ? R1 : S1; surdu = true; if (!eldeki) { if (!a.length) return; eldeki = a[a.length - 1]; eldeki.u = null; if (!r) { a.pop(); R1.push(eldeki); sirala(); eldeki.sut = yeri(eldeki).sut; degisti('n', S1.length); } } parmak.x = (x - G.x) / G.s; parmak.y = (G.y - y) / G.s; }, tus: function (d) { if (d > 0 && R1.length || d < 0 && S1.length) { tasi(d > 0); degisti('n', S1.length); } },
          koy: function () { var c = eldeki; if (!c) return; eldeki = null; if (Math.abs(c.x - OX) < g.w / 2 + .5 && c.y > g.y - .4) { R1.splice(R1.indexOf(c), 1); S1.push(c); sirala(); c.sut = yeri(c).sut; uc(c, c.x, c.y); degisti('n', S1.length); } else uc(c, c.x, c.y); } });
        h.addEventListener('pointerdown', function () { surdu = false; }); h.addEventListener('click', function () { if (surdu) return; T.kipBitir(); if ((r ? R1 : S1).length) { tasi(r); degisti('n', S1.length); } }); return h;
      }
      function govdeYolu(w, h, t, s) { var a = w / 2 * s, r = .24 * s, q = Math.max(2, r - t * s * .8), T0 = t * s, H = h * s; return 'M' + f1(-a) + ' ' + f1(-H) + 'V' + f1(-r) + 'Q' + f1(-a) + ' 0 ' + f1(-a + r) + ' 0H' + f1(a - r) + 'Q' + f1(a) + ' 0 ' + f1(a) + ' ' + f1(-r) + 'V' + f1(-H) + 'H' + f1(a - T0) + 'V' + f1(-T0 - q) + 'Q' + f1(a - T0) + ' ' + f1(-T0) + ' ' + f1(a - T0 - q) + ' ' + f1(-T0) + 'H' + f1(-a + T0 + q) + 'Q' + f1(-a + T0) + ' ' + f1(-T0) + ' ' + f1(-a + T0) + ' ' + f1(-T0 - q) + 'V' + f1(-H) + 'Z'; }
      /* burun yalnız gemi gemiye benzesin diyedir, hesaba girmez. (0, 0) geminin tabanının ortası */
      function burunYolu(w, h, s) { var a = -w / 2 * s, H = -h * s, b = BUR * s; return 'M' + f1(a) + ' ' + f1(H) + 'L' + f1(a - b) + ' ' + f1(H - .13 * s) + 'Q' + f1(a - b * .72) + ' ' + f1(H * .42) + ' ' + f1(a) + ' ' + f1(H * .22) + 'Z'; }
      function delikX() { return Math.max(.78, g.w * .3); }

      S.hazir = function () {
        if (kostu) { once = { w: g.w, h: g.h, T: g.T, y: g.y, n: S1.length, s: sutun() }; kostu = false; } git = false; bekle = false; soz = ''; durgun = null; boya(); solukGemi();
      };
      function solukGemi() {
        kat.once.textContent = ''; if (kat.oad && kat.oad.parentNode) kat.oad.parentNode.removeChild(kat.oad); if (!once) return;
        var gri = { fill: '#E3E9F2', stroke: '#8C9BB5', 'stroke-width': G.kalin * .7, 'stroke-linejoin': 'round' }, q = el('g', { transform: 'translate(' + X(EN - 3.1) + ' ' + Y(once.y) + ')', 'class': 'belir' }, kat.once), i, u = KB * G.s; for (i = 0; i < once.n; i++) { var st = Math.floor(i / once.s), m = Math.min(once.s, once.n - st * once.s); el('rect', { x: ((i % once.s - (m - 1) / 2) * KP - KB / 2) * G.s + 1, y: -(once.T + st * KP + KB) * G.s, width: u - 2, height: u - 2, rx: 3, fill: '#E3E9F2', stroke: '#8C9BB5', 'stroke-width': 2 }, q); }
        ver(el('path', { d: burunYolu(once.w, once.h, G.s) }, q), gri); ver(el('path', { d: govdeYolu(once.w, once.h, once.T, G.s) }, q), gri);
        kat.oad = A.yazi(kat.yuz, X(EN - 3.1), Y(once.y + Math.max(once.h, once.T + Math.ceil(once.n / once.s) * KP)) - G.yazi * .5, 'önceki', { b: G.yazi, renk: '#4B5670' }); kat.oad.setAttribute('class', 'belir');
      }
      function boya() {
        var s = SIVI[D.sivi], m = MADDE[GEMI[D.madde]]; kat.pv.style.fill = ICI[GEMI[D.madde]]; kat.pv.style.stroke = kat.pc.style.stroke = m.c; kat.bu.style.fill = m.r; ['sud', 'sua', 'isu', 'fp'].forEach(function (k) { kat[k].style.fill = s.su; }); ['suo', 'suq', 'iso'].forEach(function (k) { kat[k].style.fill = s.on; }); ['cz', 'icz'].forEach(function (k) { kat[k].style.stroke = s.yuz; }); kat.gv.style.fill = m.r; kat.gd.style.stroke = m.c; kat.siv.yaz(s.ad); $('.kum', svg).style.fill = D.ay ? '#D4D4DA' : KUM;
        kat.gok.textContent = ''; if (D.ay) { var r = sinir(G.s * .34, 13, 26), x = X(EN - 1.6), y = r + 6; el('circle', { cx: x, cy: y, r: r, fill: '#8FB8EC', stroke: R.ink, 'stroke-width': 3 }, kat.gok); el('path', { d: 'M-14-6Q-6-16 4-12 8-4 0 0-10 4-14-6ZM4 8Q12 2 14 8 10 16 4 8Z', transform: 'translate(' + x + ' ' + y + ') scale(' + r / 21 + ')', fill: '#8CCB9B' }, kat.gok); }
      }
      S.basla = function () { git = true; kostu = true; dur = 0; bekle = !(g.p > HAZ - .03 && g.V < .03); };
      /* sınama için: geminin hâli */
      S.yer = function () { return { d: -g.y, h: g.h, batti: git && !bekle && g.yerde && g.p < ALT + .02, dolu: g.V / Math.max(.01, icAlan(g.h - g.t)), V: g.V, dur: git && !bekle && g.p < ALT + .01 && dur > .6, agir: g.agir, kal: g.kal, v: g.v, y: g.y, p: g.p, kutu: kutular.map(function (c) { return { x: c.x, y: c.y, r: c.r, u: !!c.u }; }), w: g.w, T: g.T }; };

      /* aynı değer yeniden yazılmaz: duran parça yavaş bilgisayara iş çıkarmasın */
      function koy(e, o) { var b = e.eski || (e.eski = {}), k; for (k in o) if (b[k] !== o[k]) { b[k] = o[k]; e.setAttribute(k, o[k]); } }
      function tasin(e, x, y) { koy(e, { transform: 'translate(' + f1(x) + ' ' + f1(y) + ')' }); }
      function okCiz(o, x, y, dy) { var k = f1(x) + ' ' + f1(y) + ' ' + f1(dy); if (o.eski !== k) { o.eski = k; o.ciz(+f1(x), +f1(y), 0, +f1(dy)); } }
      function tutYer(o, x, y) { var k = f1(x) + ' ' + f1(y); if (o.eski !== k) { o.eski = k; o.yer(f1(x), f1(y)); } }

      S.ciz = function () {
        if (!g || !Z) return; var s = G.s, i, x, w2 = g.w / 2, u = g.y + g.h, H = Math.max(0, -u), ort = yum(g.ort), sol = OX - w2, sag = OX + w2, ic = sol + g.T * .6, id = sag - g.T * .6, tb = g.y + g.T * .6, dip = Y(-DIP), egim = yum(H / .12), d;
        /* su yüzü. Geminin ağzı suyun altındaysa yüzey ağza doğru eğilir; gemi dolunca bu çukur yavaşça kapanır (ort 0'dan 1'e gider) */
        function yy(x) { var v = Z.y(x), q; if (!H) return v; q = Math.max(0, Math.abs(x - OX) - w2); v += Math.min(0, u - v) * Math.exp(-q * 5) * (1 - ort) * egim; return q ? v : Math.max(v, u); }
        var ya = yy(sol), yb = yy(sag), enAlt = Math.min(ya, yb), c1 = '', cm = '', c2 = '', n = function (x, y) { return 'L' + f1(X(x)) + ' ' + f1(Y(y)); };
        for (i = 0; i < Z.n; i++) { x = Z.x0 + i * Z.dx; var v = yy(x); enAlt = Math.min(enAlt, v); if (x < sol) c1 += n(x, v); else if (x > sag) c2 += n(x, v); else cm += n(x, v); }
        c1 = 'M' + (c1 + n(sol, ya)).slice(1); c2 = n(sag, yb) + c2;
        /* su iki parçadır: her karede değişen ince yüzey şeridi ile altındaki durgun derin su. Öndeki saydam suyun içi, kuru gemi kadar oyulur */
        var bol = Math.ceil(Y(Math.min(-.5, enAlt - .12, H && ort < 1 ? u - .12 : 0))), x0 = f1(X(Z.x0)), x1 = f1(X(Z.x1)), ka = f1(X(ic)), kb = f1(X(id)), kt = Y(tb), son = 'V' + bol + 'H' + x0 + 'Z', oyuk = tb < Math.min(ya, yb) && ort < 1;
        koy(kat.sud, { x: x0, y: bol - 1, width: f1(x1 - x0), height: f1(dip - bol + 1) }); koy(kat.sua, { d: c1 + cm + c2 + son });
        koy(kat.suo, { d: !oyuk ? c1 + cm + c2 + son : H ? c1 + cm + c2 + son + 'M' + ka + ' ' + f1(Y(u)) + 'H' + kb + 'V' + f1(Math.min(kt, bol)) + 'H' + ka + 'Z' : c1 + 'H' + ka + 'V' + f1(Math.min(kt, bol)) + 'H' + kb + 'V' + f1(Y(yb)) + c2 + son });
        koy(kat.suq, { d: 'M' + x0 + ' ' + bol + (oyuk && kt > bol ? 'H' + ka + 'V' + f1(kt) + 'H' + kb + 'V' + bol : '') + 'H' + x1 + 'V' + f1(dip) + 'H' + x0 + 'Z' });
        var tam = H && ort > 0; koy(kat.cz, { d: g.y >= .02 || tam ? c1 + cm + c2 : c1 + 'M' + c2.slice(1) });
        /* geminin içindeki su, ağızdan akan su, delikten fışkıran su */
        var lm = g.y + g.T + g.L * (g.h - g.T) / (g.h - g.t); lm += (Math.min(u, yy(OX)) - lm) * ort; var ly = f1(Y(lm)), a = X(ic), b = X(id), islak = g.V > .015; d = islak ? 'M' + ka + ' ' + ly + 'H' + kb + 'V' + f1(kt) + 'H' + ka + 'Z' : '';
        koy(kat.isu, { d: d }); koy(kat.iso, { d: ort < 1 ? d : '' }); koy(kat.icz, { d: islak && !tam ? 'M' + ka + ' ' + ly + 'H' + kb : '' });
        var ak = Math.min(.2, g.agiz * .16) * s * (1 - ort), yu = Y(u); ly = Y(lm);
        var fd = ak > 1 && ly > yu + 3 ? 'M' + f1(a) + ' ' + f1(yu) + 'Q' + f1(a + s * g.T * .4 + ak * 1.6) + ' ' + f1(yu) + ' ' + f1(a + s * g.T * .4 + ak * 2) + ' ' + f1(ly) + 'H' + f1(a) + 'ZM' + f1(b) + ' ' + f1(yu) + 'Q' + f1(b - s * g.T * .4 - ak * 1.6) + ' ' + f1(yu) + ' ' + f1(b - s * g.T * .4 - ak * 2) + ' ' + f1(ly) + 'H' + f1(b) + 'Z' : '';
        if (g.fis > .04 && ort < 1) { var fh = Math.min(.62, g.fis * .6) * s * (1 - ort), fx = X(OX + delikX()), fy = Y(g.y + g.T); fd += 'M' + f1(fx - .08 * s) + ' ' + f1(fy) + 'C' + f1(fx - .1 * s) + ' ' + f1(fy - fh * 1.1) + ' ' + f1(fx - .3 * s) + ' ' + f1(fy - fh * 1.15) + ' ' + f1(fx - .32 * s) + ' ' + f1(fy - fh * .35) + 'C' + f1(fx - .24 * s) + ' ' + f1(fy - fh * .8) + ' ' + f1(fx - .1 * s) + ' ' + f1(fy - fh * .8) + ' ' + f1(fx) + ' ' + f1(fy - fh * .55) + 'C' + f1(fx + .1 * s) + ' ' + f1(fy - fh * .8) + ' ' + f1(fx + .24 * s) + ' ' + f1(fy - fh * .8) + ' ' + f1(fx + .32 * s) + ' ' + f1(fy - fh * .35) + 'C' + f1(fx + .3 * s) + ' ' + f1(fy - fh * 1.15) + ' ' + f1(fx + .1 * s) + ' ' + f1(fy - fh * 1.1) + ' ' + f1(fx + .08 * s) + ' ' + f1(fy) + 'Z'; } koy(kat.fp, { d: fd, stroke: SIVI[D.sivi].yuz, 'stroke-width': G.kalin * .5 });
        /* asansör, kutular */
        koy(kat.tabla, { y: f1(Y(g.p)) }); koy(kat.direk, { x: f1(X(OX) - .12 * s), y: f1(Y(g.p - .1)), height: f1(Math.max(0, dip - Y(g.p - .1))) }); var ust = S.zip && R1[R1.length - 1]; kutular.forEach(function (c) { tasin(c.g, X(c.x), Y(c.y + (c === ust ? S.zip * .42 : 0))); });
        /* gövde */
        var k = [g.w.toFixed(3), g.h.toFixed(3), g.T.toFixed(3), D.madde, D.delik, s].join(); if (k !== anahtar) {
          anahtar = k; ver(kat.gv, { d: govdeYolu(g.w, g.h, g.T, s) }); ver(kat.bu, { d: burunYolu(g.w, g.h, s) }); d = ''; var ns = Math.round((g.w - .5) / .5), ne = GEMI[D.madde], tt = g.T * s / 2; for (i = 0; i <= ns; i++) { x = (-g.w / 2 + .25 + (g.w - .5) * i / ns) * s; if (D.delik && Math.abs(x / s - delikX()) < .2) continue; d += ne === 'demir' ? 'M' + f1(x) + ' ' + f1(-tt) + 'h.1' : ne === 'tahta' && i % 2 ? 'M' + f1(x - .16 * s) + ' ' + f1(-tt) + 'h' + f1(.32 * s) : ''; } var ny = Math.max(1, Math.round((g.h - .4) / .5)); if (ne === 'demir') for (i = 0; i <= ny; i++) { var yk = -(.38 + (g.h - .5) * i / ny) * s; d += 'M' + f1(-g.w / 2 * s + tt) + ' ' + f1(yk) + 'h.1M' + f1(g.w / 2 * s - tt) + ' ' + f1(yk) + 'h.1'; } ver(kat.gd, { d: d });
          /* arka yüzün içi: açık renk, kaburgalı; dolmayan boşluk böyle görünür */
          var pa = (g.w / 2 - g.T * .5) * s, pu = (g.h - .05) * s; ver(kat.pv, { d: 'M' + f1(-pa) + ' ' + f1(-pu) + 'H' + f1(pa) + 'V' + f1(-g.T * .5 * s) + 'H' + f1(-pa) + 'Z' }); d = ''; var nk = Math.max(2, Math.round(g.w / .9)); for (i = 1; i < nk; i++) { x = f1(-pa + 2 * pa * i / nk); d += 'M' + x + ' ' + f1(-pu) + 'V' + f1(-g.T * s); } ver(kat.pc, { d: d });
          var dx = delikX() * s, dw = .11 * s; ver(kat.gh, { d: D.delik ? 'M' + f1(dx - dw) + ' 0V' + f1(-g.T * s) + 'M' + f1(dx + dw) + ' 0V' + f1(-g.T * s) : '' }); ver(kat.by, { d: 'M' + f1((-g.w / 2 + g.T / 2) * s) + ' ' + f1(-g.h * s) + 'v' + f1(-.62 * s) + 'l' + f1(.46 * s) + ' ' + f1(.16 * s) + 'l' + f1(-.46 * s) + ' ' + f1(.16 * s) });
        }
        tasin(kat.govde, X(OX), Y(g.y)); tasin(kat.pan, X(OX), Y(g.y)); if (!kat.dl || kat.dl.parentNode !== kat.govde) kat.dl = el('path', { 'class': 'sivi', stroke: 'none' }, kat.govde);
        var dr = g.y < 0 ? SIVI[D.sivi].su : GOK; if (kat.dl.renk !== dr) kat.dl.style.fill = kat.dl.renk = dr; koy(kat.dl, { d: D.delik ? 'M' + f1((delikX() - .09) * s) + ' ' + f1(G.kalin * .6) + 'h' + f1(.18 * s) + 'V' + f1(-g.T * s - G.kalin * .6) + 'h' + f1(-.18 * s) + 'Z' : '' });
        /* oklar: ortadan başlar, yalnız gemi sudayken. İki okun oranı kuvvetlerin oranıdır; Ay'da ikisi birlikte kısalır */
        var gor = git && g.y < .02, la = Math.max(.32 * s, 17) + g.agir * .19 * s, lk = g.agir > 0 ? la * Math.max(0, g.kal) / g.agir : 0, sg = Math.min(1, (dip - 8) / (la + lk)), ax = X(sol - BUR) - Math.max(.3 * s, 14), ay; la *= sg; lk *= sg; ay = Math.max(Math.min(Y(g.y + g.h * .5), dip - la - 3), lk + 4); okCiz(kat.kir, ax, ay, gor ? la : 0); okCiz(kat.mav, ax, ay, gor ? -lk : 0);
        var lb = sinir(s * .2, 9, 17) * 1.25 + G.yazi * .45; tasin(kat.ad[0], ax - lb, ay + Math.max(la * .55, G.yazi * .75)); tasin(kat.ad[1], ax - lb, ay - Math.max(lk * .55, G.yazi * .75)); goster(kat.ad[0], gor); goster(kat.ad[1], gor && lk > 6); S.oklar = [la, lk];
        /* tutamaklar ve yığınların dokunma yeri */
        tutYer(kat.en, X(sag) + G.r + 8, Y(g.y + Math.min(.12, g.h / 2))); tutYer(kat.bo, X(sag) - g.T * s / 2, Math.max(G.r + 3, Y(u) - G.r - 6));
        if (kat.hr && !eldeki) { alanKoy(kat.hr, R1); alanKoy(kat.hs, S1); }
      };
      function alanKoy(h, L) { var a = 1e9, b = -1e9, c = 1e9, d = -1e9; L.forEach(function (k) { if (k.u && L.length > 1) return; a = Math.min(a, k.x); b = Math.max(b, k.x); c = Math.min(c, k.y); d = Math.max(d, k.y); }); goster(h, L.length); if (b < a) return; var p = Math.max(.42, 23 / G.s); koy(h.firstChild, { x: f1(X(a - p)), y: f1(Y(d + p)), width: f1((b - a + 2 * p) * G.s), height: f1((d - c + 2 * p) * G.s) }); }
      S.kare = function (dt) {
        ilerle(dt); boyaGerek(); var duruyor = git && dur > .6 && g.p < ALT + .01; if (duruyor) durgun = { w: g.w, h: g.h, T: g.T, y: g.y, n: S1.length, s: sutun() };
        /* gemi durmuşken yalnız suyun yüzü hafifçe oynar: bunun için üç karede bir çizmek yeter */
        if (!duruyor && (git || Math.abs(g.pv) > .002 || S.ek || kutular.some(function (c) { return c.u || c === eldeki; }) || zaman - sonAyar < 1.5) || !(++say % 3)) S.ciz();
        if (git && dur > .6 && g.p < ALT + .01) { var m = g.yerde ? 'Gemi battı.' : 'Gemi yüzüyor.'; if (m !== soz) { soz = m; T.soyle(m); } }
      };
      var sonBoya = ''; function boyaGerek() { var k = D.sivi + '' + D.madde + D.ay; if (k !== sonBoya) { sonBoya = k; boya(); } }
      return S;
    }
  }, { gorev: { soru: 'Demirden gemi üç kutuyu nasıl taşır?', kur: { en: 3, boy: 1.1, madde: 2, kal: 0, sivi: 0, n: 3, delik: 0, ay: 0 }, kilit: ['madde', 'n'] } });

  $('#phet').onclick = function () { A.ac({ baslik: 'PhET: Yoğunluk', phet: 'https://phet.colorado.edu/sims/html/density/latest/density_tr.html' }); };
  A.basla({ dosya: '__AD__', yol: ['Giriş', 'Kavramlar', 'Deney', 'Tartışma'] });
})();

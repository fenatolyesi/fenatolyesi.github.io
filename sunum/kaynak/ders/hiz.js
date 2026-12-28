/* Sürat ve hız: slaytların sahneleri. Yerleri ve sözleri ders/hiz.html içinde.
   Hesap: yer = yön x sürat x zaman. Ok, iki zil arasında alınan yolun kendisidir (boyu sürat, ucu yön). Zil hep aynı aralıkla çalar.
   Renkler: sarı hız oku, mavi su ve akıntı, mor ve kırmızı iki bisikletli, yeşil park. Üstten görünen parkta bisikletli de üstten çizilir. */
(function () {
  'use strict';
  var A = window.Sunum, R = A.renk, el = A.el, ver = A.ver, $ = A.$, PI = Math.PI;
  var CIM = '#DFF0DA', CIMK = '#BBDDB4', AGAC = '#93C98F', KUM = '#F3E4BF', KUMK = '#CDB57E', SU = '#BBDCF7', MOR = '#7259B8', KIR = '#D9364F', TEN = '#E9B48C', GRI = '#8C9BB5';
  var resim = function (kok) { return $('.resim svg', kok); };
  function yer(g, x, y, ek) { ver(g, { transform: 'translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ')' + (ek || '') }); }
  function don(a) { return ' rotate(' + (a * 180 / PI).toFixed(2) + ')'; }
  /* açıyı en kısa yandan hedefe yaklaştırır: bisikletli köşede yumuşak döner */
  function donus(a, hedef, dt) { var f = Math.atan2(Math.sin(hedef - a), Math.cos(hedef - a)); return a + f * (1 - Math.exp(-dt * 13)); }

  /* ================= çizimler ================= */
  /* yandan bisikletli: b = boydan boya eni, (0, 0) tekerleklerin yere değdiği çizginin ortası. ciz(x, y, m, yon): m gidilen yol, yon 1 sağa, -1 sola */
  function yandan(ust, b, o) {
    o = o || {}; var g = el('g', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, ust), renk = o.gri ? '#C3CDDF' : o.renk || MOR, I = o.gri ? GRI : R.ink, ten = o.gri ? '#E3E9F2' : TEN, pant = o.gri ? '#D3DBE8' : '#3A4A7A', w = 3.4;
    function uzuv(ic, renk2) { var d = o.gri ? I : R.ink; return [el('path', { fill: 'none', stroke: d, 'stroke-width': ic + w * 1.7 }, g), el('path', { fill: 'none', stroke: renk2, 'stroke-width': ic }, g)]; }
    function koy(u, L) { var d = 'M' + L.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('L'); u.forEach(function (e) { e.setAttribute('d', d); }); }
    function sabit(ic, renk2, L) { koy(uzuv(ic, renk2), L); }
    var arka = [-31, -23], on = [32, -23], gob = [-3, -22], sele = [-13, -55], gid = [21, -60], kalca = [-13, -64], omuz = [7, -95], cark = [arka, on].map(function (t) { var k = el('g', {}, g); el('circle', { r: 22, fill: '#fff', stroke: I, 'stroke-width': 4.6 }, k); return el('path', { d: 'M-20 0H20M0-20V20M-14-14 14 14M-14 14 14-14', stroke: I, 'stroke-width': 1.7, fill: 'none', transform: '' }, el('g', { 'class': 'c' }, k)).parentNode; });
    [arka, on].forEach(function (t, i) { cark[i].parentNode.setAttribute('transform', 'translate(' + t[0] + ' ' + t[1] + ')'); });
    function diz(a, c) { var u = 28.5, v = 29, dx = c[0] - a[0], dy = c[1] - a[1], d = Math.min(u + v - .01, Math.hypot(dx, dy)), k = (u * u - v * v + d * d) / (2 * d), h = Math.sqrt(Math.max(0, u * u - k * k)); return [a[0] + dx / d * k + dy / d * h, a[1] + dy / d * k - dx / d * h]; }
    var bacak2 = uzuv(6.4, o.gri ? pant : '#2C3860'), ayak2 = uzuv(3, I);
    sabit(3, renk, [arka, gob, sele, arka]); sabit(3, renk, [gob, [19, -50], sele]); sabit(3, renk, [on, gid]); sabit(2.4, I, [[17, -63], [27, -62]]); sabit(3.4, I, [[-20, -57], [-7, -57]]);
    if (o.uzun) el('path', { d: 'M4-116Q-16-112-20-92-10-94 4-104Z', fill: o.gri ? '#D3DBE8' : '#7A4A21', stroke: I, 'stroke-width': 3 }, g);
    sabit(14, o.gri ? '#EEF2F8' : renk, [kalca, omuz]); var bacak = uzuv(7, pant), ayak = uzuv(3.2, I); sabit(5.4, ten, [[omuz[0] - 1, omuz[1] + 5], [13, -76], [24, -64]]);
    var kafa = el('g', { transform: 'translate(15 -112)' }, g); el('circle', { r: 14.5, fill: ten, stroke: I, 'stroke-width': 3.2 }, kafa); el('path', { d: 'M-16.500 0Q-17-18 1-18.500 17-18 17-2Z', fill: renk, stroke: I, 'stroke-width': 3.2 }, kafa); el('path', { d: 'M-5-12Q1-15 8-13', fill: 'none', stroke: '#fff', 'stroke-width': 2.4, opacity: .85 }, kafa);
    if (!o.gri) { el('circle', { cx: 2.5, cy: 4, r: 1.8, fill: I }, kafa); el('circle', { cx: 10, cy: 4, r: 1.8, fill: I }, kafa); el('path', { d: 'M3 8.500Q7 11.500 10.500 8', fill: 'none', stroke: I, 'stroke-width': 2 }, kafa); }
    return { g: g, ciz: function (x, y, m, yon) {
      var s = b / 108, a = (m || 0) / (23 * s), p = a * .5 + .6, f = function (q) { return [gob[0] + Math.cos(q) * 8.5, gob[1] + Math.sin(q) * 8.5]; }, f1 = f(p), f2 = f(p + PI);
      cark.forEach(function (c) { ver(c, { transform: 'rotate(' + (a * 180 / PI % 360).toFixed(1) + ')' }); }); koy(bacak2, [kalca, diz(kalca, f2), f2]); koy(ayak2, [[f2[0] - 2, f2[1] + 1.5], [f2[0] + 5, f2[1] + 1.5]]); koy(bacak, [kalca, diz(kalca, f1), f1]); koy(ayak, [[f1[0] - 2, f1[1] + 1.5], [f1[0] + 5, f1[1] + 1.5]]);
      yer(g, x, y, ' scale(' + (s * (yon || 1)).toFixed(4) + ' ' + s.toFixed(4) + ')');
    } };
  }
  /* üstten bisikletli: b = boyu; (0, 0) ortası, sağa bakar. ciz(x, y, a, m): a yönü (radyan), m gidilen yol (pedal döner).
     ok(w).ciz(L): hız oku bisikletlinin ortasından, baktığı yöne. Tekerin üstünde, kaskın altında durur: Boyunun tamamına yakını görünür */
  function ustten(ust, b, renk) {
    var g = el('g', {}, ust), I = R.ink, acik = renk === MOR ? '#A995DE' : '#F0899A', c = function (d, w, r) { return A.cizgi(g, d, w, r); }; c('M-48 0H-26M30 0H48', 10); c('M-26 0H32', 9.500); c('M-26 0H32', 4, renk);
    var ayak = [-1, 1].map(function (s) { var k = el('g', {}, g); A.cizgi(k, 'M-6 0H7', 12.500); A.cizgi(k, 'M-6 0H7', 6.500, '#fff'); return [k, s]; });
    c('M20-27Q28-25 28-16V16Q28 25 20 27', 6.500); [-1, 1].forEach(function (s) { var kol = 'M-6 ' + s * 13 + 'Q8 ' + s * 25 + ' 26 ' + s * 19; c(kol, 12); c(kol, 6.500, TEN); });
    var ara = el('g', { 'pointer-events': 'none' }, g); el('path', { d: 'M-27 0Q-28-11-17-15-6-20 3-13 7-7 7 0 7 7 3 13-6 20-17 15-28 11-27 0Z', fill: acik, stroke: I, 'stroke-width': 4, 'stroke-linejoin': 'round' }, g); el('ellipse', { cx: 5, rx: 14.500, ry: 11.500, fill: renk, stroke: I, 'stroke-width': 4 }, g); c('M-3-4H12M-3 4H12', 2.4, '#fff').setAttribute('opacity', .85);
    return { g: g, ok: function (w) { var o = A.ok(ara, R.sari, w * 105 / b); return { g: o.g, ciz: function (L) { o.ciz(0, 0, L * 105 / b, 0); } }; }, ciz: function (x, y, a, m) { yer(g, x, y, don(a) + ' scale(' + (b / 105).toFixed(4) + ')'); var p = (m || 0) / b * 5.2; ayak.forEach(function (k) { yer(k[0], -5 + k[1] * Math.cos(p) * 9, k[1] * 13); }); } };
  }
  /* üstten köpek, b = boyu. ciz(x, y, a, m, {kuyruk, suda}) */
  function kopek(ust, b) {
    var g = el('g', {}, ust), su = [0, 1].map(function () { return el('ellipse', { rx: 40, ry: 22, fill: 'none', stroke: '#fff', 'stroke-width': 4 }, g); }), I = R.ink, K = '#C98F52', K2 = '#8E5B2A', pat = [[16, -1, 0], [16, 1, PI], [-20, -1, PI], [-20, 1, 0]].map(function (p) { var k = el('g', {}, g); el('ellipse', { rx: 8, ry: 5.500, fill: '#fff', stroke: I, 'stroke-width': 3.4 }, k); return [k, p]; }), kuy = [A.cizgi(g, '', 11), A.cizgi(g, '', 5, K)];
    el('path', { d: 'M-34 0Q-34-15-16-15 0-13 14-15 28-14 28 0 28 14 14 15 0 13-16 15-34 15-34 0Z', fill: K, stroke: I, 'stroke-width': 4 }, g); el('path', { d: 'M-22-8Q-10-14-2-6-6 4-18 3-24 0-22-8Z', fill: '#F3E0C4' }, g);
    var kafa = el('g', { transform: 'translate(34 0)' }, g); el('path', { d: 'M-6-12Q-18-22-16-6ZM-6 12Q-18 22-16 6Z', fill: K2, stroke: I, 'stroke-width': 3.6, 'stroke-linejoin': 'round' }, kafa); el('path', { d: 'M-12 0Q-12-14 2-13 10-9 17-6 22 0 17 6 10 9 2 13-12 14-12 0Z', fill: K, stroke: I, 'stroke-width': 3.8 }, kafa); el('circle', { cx: 18, r: 3.8, fill: I }, kafa); el('circle', { cx: 6, cy: -5.500, r: 1.9, fill: I }, kafa); el('circle', { cx: 6, cy: 5.500, r: 1.9, fill: I }, kafa); el('path', { d: 'M-15-9Q-7-9-3-15M-15 9Q-7 9-3 15', fill: 'none', stroke: I, 'stroke-width': 0 }, kafa);
    return { g: g, ciz: function (x, y, a, m, o) { o = o || {}; yer(g, x, y, don(a) + ' scale(' + (b / 92).toFixed(4) + ')'); var p = (m || 0) / b * 9, q = o.kuyruk || 0, d = 'M-33 0Q-42 ' + (q * 3).toFixed(1) + '-49 ' + (q * 11).toFixed(1); kuy.forEach(function (e) { e.setAttribute('d', d); }); su.forEach(function (e, i) { var u = (p * .09 + i / 2) % 1; ver(e, { rx: 42 + u * 20, ry: 20 + u * 16, opacity: o.suda ? (.9 * (1 - u)).toFixed(2) : 0 }); }); pat.forEach(function (k) { yer(k[0], k[1][0] + Math.cos(p + k[1][2]) * 7, k[1][1] * 13); k[0].style.display = o.suda ? 'none' : ''; }); } };
  }
  function agac(ust, x, y, r) { var d = '', n = 8, i, a, u = r * .8; for (i = 0; i <= n; i++) { a = i * 2 * PI / n + .3; d += (i ? 'A' + r * .36 + ' ' + r * .36 + ' 0 0 1 ' : 'M') + (x + Math.cos(a) * u).toFixed(1) + ' ' + (y + Math.sin(a) * u).toFixed(1); } var g = el('g', {}, ust); el('path', { d: d + 'Z', fill: AGAC, stroke: R.ink, 'stroke-width': Math.max(2.5, r * .1), 'stroke-linejoin': 'round' }, g); A.cizgi(g, 'M' + (x - r * .34) + ' ' + (y - r * .1) + 'q' + r * .12 + ' ' + -r * .2 + ' ' + r * .32 + ' ' + -r * .14 + 'M' + (x + r * .02) + ' ' + (y + r * .34) + 'q' + r * .2 + ' ' + r * .02 + ' ' + r * .3 + ' ' + -r * .18, Math.max(2, r * .075), '#5E9E62'); return g; }
  /* evin çatısı üstten: s = eni; kapı yolu y yönünde. duman(t) bacadan duman çıkarır */
  function evCiz(ust, s) {
    var g = el('g', {}, ust), w = Math.max(2.5, s * .035), a = s / 2, b = s * .4, m = s * .2; A.kutu(g, -a * .26, b - 2, a * .52, s * .14, 2, KUM, w); el('rect', { x: -a, y: -b, width: s, height: b * 2, rx: s * .03, fill: '#C9805E', stroke: R.ink, 'stroke-width': w * 1.4 }, g); el('path', { d: 'M' + -a + ' ' + b + 'L' + (-a + m) + ' 0H' + (a - m) + 'L' + a + ' ' + b + 'Z', fill: '#E2A184', stroke: R.ink, 'stroke-width': w, 'stroke-linejoin': 'round' }, g); el('path', { d: 'M' + -a + ' ' + -b + 'L' + (-a + m) + ' 0M' + a + ' ' + -b + 'L' + (a - m) + ' 0', fill: 'none', stroke: R.ink, 'stroke-width': w }, g);
    var bx = a * .42, by = -b * .5, k = s * .13; A.kutu(g, bx - k / 2, by - k / 2, k, k, 1, '#F7F9FC', w); var du = [0, 1, 2].map(function () { return el('circle', { fill: '#fff', stroke: GRI, 'stroke-width': w * .8, opacity: 0 }, g); });
    return { g: g, duman: function (t) { du.forEach(function (c, i) { var u = t === null ? 0 : (t * .55 + i / 3) % 1; ver(c, { cx: bx + u * s * .62, cy: by - u * s * .16, r: s * (.045 + .06 * u), opacity: t === null || t < i * .6 ? 0 : Math.min(1, 4 * u, 2.4 * (1 - u)).toFixed(2) }); }); } };
  }
  /* göl: kenarı her yönde ayrı uzaklıkta; hesap da çizim de aynı biçimi kullanır */
  function golB(q) { return 1 + .07 * Math.cos(2 * q + .6) + .06 * Math.cos(3 * q - .8); }
  var GEN = 1.35;
  function golYol(r) { var d = '', i, q, u, L = []; for (i = 0; i < 48; i++) { q = i * PI / 24; u = golB(q) * r; L.push([(Math.cos(q) * u * GEN).toFixed(1), (Math.sin(q) * u).toFixed(1)]); } L.forEach(function (p, i) { d += (i ? 'L' : 'M') + p[0] + ' ' + p[1]; }); return d + 'Z'; }
  function golCiz(ust, r, w) { var g = el('g', {}, ust); el('path', { d: golYol(r), fill: SU, stroke: R.ink, 'stroke-width': w, 'stroke-linejoin': 'round' }, g); A.cizgi(g, [[-.75, -.28, .36], [.3, -.48, .3], [.42, .4, .4], [-.5, .5, .3]].map(function (k) { return 'M' + (k[0] * r).toFixed(1) + ' ' + (k[1] * r).toFixed(1) + 'q' + (k[2] * r / 2).toFixed(1) + ' ' + (-.09 * r).toFixed(1) + ' ' + (k[2] * r).toFixed(1) + ' 0'; }).join(''), w * .8, '#fff'); return g; }
  function cimen(ust, L, s) { return A.cizgi(ust, L.map(function (p) { return 'M' + (p[0] - s * .5) + ' ' + (p[1] - s * .6) + 'l' + s * .3 + ' ' + s * .6 + 'M' + p[0] + ' ' + (p[1] - s) + 'v' + s + 'M' + (p[0] + s * .5) + ' ' + (p[1] - s * .6) + 'l' + -s * .3 + ' ' + s * .6; }).join(''), Math.max(2.5, s * .2), CIMK); }
  function patika(ust, d, w) { return [A.cizgi(ust, d, w + Math.max(5, w * .14), KUMK), A.cizgi(ust, d, w, KUM)]; }
  /* zil: çevresindeki halka iki zil arasında dolar, dolunca zil sallanır ve çalar (calan sıfırlanan yerde A.ses.zil). parca > 1: halka o kadar dilime bölünür. ciz(zil sayısı, sallan) */
  function zilCiz(ust, x, y, r, parca) {
    var g = el('g', { transform: 'translate(' + x + ' ' + y + ')', 'pointer-events': 'none' }, ust), w = Math.max(2.5, r * .1), n = parca || 1, ra = r * .84, L = [], i; el('circle', { r: r, fill: '#fff', stroke: R.ink, 'stroke-width': w }, g); for (i = 0; i < n; i++) L.push(el('path', { fill: 'none', stroke: MOR, 'stroke-width': r * .2 }, g));
    for (i = 0; n > 1 && i < n; i++) { var q = i / n * 2 * PI; el('path', { d: 'M' + Math.sin(q) * r * .72 + ' ' + -Math.cos(q) * r * .72 + 'L' + Math.sin(q) * r + ' ' + -Math.cos(q) * r, stroke: R.ink, 'stroke-width': w * .7 }, g); }
    L.forEach(function (e) { e.setAttribute('stroke', GRI); }); var k = el('g', {}, g); el('path', { d: 'M-.4 .3Q-.28 .14-.28-.1-.26-.42 0-.42 .26-.42 .28-.1 .28 .14 .4 .3Z', transform: 'scale(' + r + ')', fill: R.ink }, k); el('circle', { cy: r * .42, r: r * .1, fill: R.ink }, k); el('circle', { cy: -r * .44, r: r * .07, fill: R.ink }, k);
    function yay(a, b) { if (b - a < .002) return ''; if (b - a > .998) return 'M0 ' + -ra + 'A' + ra + ' ' + ra + ' 0 1 1 0 ' + ra + 'A' + ra + ' ' + ra + ' 0 1 1 0 ' + -ra; var f = function (u) { u *= 2 * PI; return (Math.sin(u) * ra).toFixed(2) + ' ' + (-Math.cos(u) * ra).toFixed(2); }; return 'M' + f(a) + 'A' + ra + ' ' + ra + ' 0 ' + (b - a > .5 ? 1 : 0) + ' 1 ' + f(b); }
    return { g: g, ciz: function (t, s) { L.forEach(function (e, i) { e.setAttribute('d', yay(i / n, (i + A.sinir(t - i, 0, 1)) / n)); }); ver(k, { transform: 'rotate(' + (s > 0 && s < 1 ? Math.sin(s * 26) * 22 * (1 - s) : 0).toFixed(1) + ' 0 ' + -r * .44 + ')' }); } };
  }
  /* turuncu tutamak: d çekme yönünü gösteren oklar */
  var OKLAR = { yatay: 'M-7 0H7M-3-4-8 0-3 4M3-4 8 0 3 4', dikey: 'M0-7V7M-4-3 0-8 4-3M-4 3 0 8 4 3', her: 'M0-8V8M-8 0H8M-3-5 0-8 3-5M-3 5 0 8 3 5M-5-3-8 0-5 3M5-3 8 0 5 3' };
  function tutac(ust, yon, r) { var g = el('g', {}, ust); el('circle', { r: Math.max(34, r * 1.8), fill: 'transparent' }, g); el('circle', { r: r, fill: R.tut, stroke: R.ink, 'stroke-width': 4 }, g); ver(A.cizgi(g, OKLAR[yon], 2.8), { transform: 'scale(' + r / 16 + ')' }); return g; }

  /* numaralı iğne: sivri ucu (0, 0) okun bittiği yerdir, yuvarlağı a yönünde d uzağında durur, numarası hep dik okunur. r: yuvarlağın yarıçapı */
  function igne(ust, r, no, w) {
    var g = el('g', { 'class': 'tutamak igne' }, ust), eski = 0, bic = el('path', { stroke: R.ink, 'stroke-width': w, 'stroke-linejoin': 'round' }, g), bas = el('g', {}, g); el('circle', { r: Math.max(r + 6, 23), fill: 'transparent', 'class': 'bos' }, bas); A.yazi(bas, 0, r * .46, String(no), { b: r * 1.3, k: 700 });
    return { g: g, ciz: function (x, y, a, d) {
      if (d !== eski) { eski = d; var t = Math.sqrt(d * d - r * r), u = (t * r / d).toFixed(1), v = (-t * t / d).toFixed(1); ver(bic, { d: 'M0 0L' + u + ' ' + v + 'A' + r + ' ' + r + ' 0 1 0 -' + u + ' ' + v + 'Z' }); }
      yer(g, x, y); ver(bic, { transform: don(a + PI / 2).trim() }); yer(bas, Math.cos(a) * d, Math.sin(a) * d);
    } };
  }
  /* (x, y) ile a-b doğru parçası arası */
  function uzak(x, y, a, b) { var dx = b[0] - a[0], dy = b[1] - a[1], k = A.sinir(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(x - a[0] - k * dx, y - a[1] - k * dy); }

  /* ================= 1. Kapak ve 12. Kapanış: aynı süratle, ayrı yollardan ================= */
  function catal(kok, yatay, dik) {
    var svg = resim(kok), Q, L = [], iz, t = 0, bekle = 0, ZL = .62;
    function bas() { t = 0; bekle = 0; if (iz) iz.textContent = ''; L.forEach(function (q) { q.n = 0; }); ciz(); }
    function ciz() { L.forEach(function (q) { var s = Math.min(Q.yol, t * Q.v), a = q.d.getPointAtLength(Q.once + s), b = q.d.getPointAtLength(Q.once + s + 6), n; for (n = q.n; n * ZL * Q.v < s - 1; n++) { var p = q.d.getPointAtLength(Q.once + n * ZL * Q.v); el('circle', { cx: p.x, cy: p.y, r: Q.b * .055, fill: q.renk, stroke: R.ink, 'stroke-width': Q.b * .02 }, iz); } q.n = n; q.b.ciz(a.x, a.y, Math.atan2(b.y - a.y, b.x - a.x), s); }); }
    return {
      boy: function () {
        var V = A.tuval(svg, yatay.boy, dik.boy); Q = V.dik ? dik : yatay; cimen(svg, Q.ot, Q.b * .2); Q.yollar.forEach(function (d) { A.cizgi(svg, d, Q.b * .62 + 7, KUMK); }); Q.yollar.forEach(function (d) { A.cizgi(svg, d, Q.b * .62, KUM); });
        yer(golCiz(svg, Q.gol[2], Q.b * .045), Q.gol[0], Q.gol[1]); var e = evCiz(svg, Q.ev[2]); yer(e.g, Q.ev[0], Q.ev[1]); Q.agac.forEach(function (a) { agac(svg, a[0], a[1], a[2]); }); iz = el('g', {}, svg);
        L = Q.yollar.map(function (d, i) { return { d: el('path', { d: d, fill: 'none' }, svg), renk: i ? KIR : MOR, b: ustten(svg, Q.b, i ? KIR : MOR), n: 0 }; }); bas(); if (A.az) { t = Q.yol / Q.v; ciz(); } A.catalGoster = function (u) { t = u; bekle = 0; ciz(); };
      },
      git: function () { if (!A.az) bas(); },
      kare: function (dt) { if (A.az) return; if (t < .001 && bekle < .8) { bekle += dt; return; } if (t * Q.v < Q.yol) { t += dt; ciz(); bekle = 0; return; } bekle += dt; if (bekle > 2.4) { var k = Math.min(1, (bekle - 2.4) / .4); [iz].concat(L.map(function (q) { return q.b.g; })).forEach(function (g) { g.style.opacity = 1 - k; }); if (k >= 1) { bas(); [iz].concat(L.map(function (q) { return q.b.g; })).forEach(function (g) { g.style.opacity = 1; }); } } }
    };
  }
  A.sahne('kapak', function (kok) {
    return catal(kok, { boy: [1366, 553], b: 106, once: 190, yol: 1010, v: 200, yollar: ['M-90 262H180C440 262 560 236 720 176S1010 62 1210 60', 'M-90 314H180C440 314 560 330 720 362S1010 412 1210 372'], ev: [1246, 42, 130], gol: [1254, 366, 56], agac: [[850, 262, 50], [1080, 230, 40], [96, 400, 44]], ot: [[420, 400], [700, 90], [960, 330], [1300, 210], [260, 190]] },
      { boy: [480, 470], b: 74, once: 100, yol: 330, v: 95, yollar: ['M-50 172H20C110 172 160 150 220 118S330 50 420 52', 'M-50 208H20C110 208 160 230 220 262S330 326 420 318'], ev: [410, 34, 88], gol: [412, 316, 36], agac: [[300, 190, 36], [76, 300, 30]], ot: [[180, 60], [210, 340], [400, 180]] });
  });
  A.sahne('kapanis', function (kok) {
    return catal(kok, { boy: [1366, 440], b: 104, once: 190, yol: 1010, v: 200, yollar: ['M-90 172H180C440 172 560 146 720 106S1010 46 1210 50', 'M-90 224H180C440 224 560 240 720 272S1010 322 1210 282'], ev: [1246, 32, 126], gol: [1254, 276, 54], agac: [[850, 190, 46], [1080, 172, 36], [96, 310, 40]], ot: [[420, 310], [560, 60], [960, 230], [1300, 160], [260, 90]] },
      { boy: [480, 360], b: 70, once: 106, yol: 322, v: 95, yollar: ['M-50 142H20C110 142 160 124 220 96S330 40 420 44', 'M-50 178H20C110 178 160 198 220 226S330 284 420 274'], ev: [408, 28, 80], gol: [412, 278, 34], agac: [[300, 160, 32], [76, 260, 28]], ot: [[180, 40], [210, 300], [400, 150]] });
  });

  /* ================= 2. Tahmin: iki zil geçti, üçüncü zilde nerede? ================= */
  A.sahne('isinma', function (kok) {
    var svg = resim(kok), V, Q, SN = 1.35, t = 0, hedef = 0, bis, zil, direk, g, calan = 9, T = A.tahmin(svg, { bas: 0, son: 1, uzak: 200, yer: function (k) { return { x: Q.x + Q.d * (2.3 + k * Q.son), y: Q.y + 4 }; } });
    function ciz() { direk.forEach(function (e, i) { var n = i + 1; e.style.opacity = t < n ? 0 : t < n + .2 && calan < .25 ? A.yumusak(calan / .25) : 1; }); bis.ciz(Q.x + t * Q.d, Q.y, t * Q.d); zil.ciz(t > 0 && t === Math.round(t) ? 1 : t % 1, calan); }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 370], [480, 330]); Q = V.dik ? { x: 46, y: 216, d: 100, b: 76, son: 1.95, r: 26, h: 146 } : { x: 90, y: 262, d: 256, b: 122, son: 2.1, r: 42, h: 218 };
        el('rect', { x: 0, y: Q.y, width: V.w, height: V.dik ? 20 : 28, fill: '#D8E2EF' }, svg); A.cizgi(svg, 'M0 ' + Q.y + 'H' + V.w, 5); g = el('g', {}, svg);
        direk = [1, 2, 3].map(function (n) { var k = el('g', { transform: 'translate(' + (Q.x + n * Q.d) + ' ' + Q.y + ')' }, svg), r = V.dik ? 15 : 22; A.cizgi(k, 'M0 0V' + -(Q.h - r), 5); zilCiz(k, 0, -Q.h, r).ciz(1); return k; });
        bis = yandan(svg, Q.b); zil = zilCiz(svg, V.dik ? 440 : 1186, V.dik ? 40 : 48, Q.r);
      },
      git: function (k, canli) { if (!k) { t = canli && !A.az ? 0 : 2; hedef = 2; } else { hedef = 3; if (canli) A.beklet(); else t = 3; } calan = 9; T.ciz(g); if (!k && t < 2) g.textContent = ''; ciz(); },
      kare: function (dt) { calan += dt; if (t < hedef) { var b = Math.floor(t + 1e-6); t = Math.min(hedef, t + dt / SN); if (hedef - t < 1e-6) t = hedef; if (Math.floor(t + 1e-6) > b) { calan = 0; A.ses.zil(); } if (t === hedef) { if (hedef === 2) T.ciz(g); else A.goster(); } ciz(); } else if (calan < 1.2) ciz(); }
    };
  });

  /* ================= 3. Fotoğraf: tek karede sürat görünmez, ikinci kare gösterir ================= */
  A.sahne('foto', function (kok) {
    var svg = resim(kok), V, F = [], olcu;
    function foto(n, x1, x2) {
      var w = V.fw, h = V.fh, g = el('g', {}, svg), kes = 'fo' + n; A.kutu(g, -w / 2 - 14, -h / 2 - 14, w + 28, h + 28, 10, '#fff', 4); el('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 4 }, el('clipPath', { id: kes }, svg)); var ic = el('g', { 'clip-path': 'url(#' + kes + ')' }, g); el('rect', { x: -w / 2, y: -h / 2, width: w, height: h, fill: '#F1F6FC' }, ic);
      [0, 1].forEach(function (i) { var y = -h / 2 + h * [.46, .93][i], s = V.fb; [[.58, .86], [.36, .58]][i].forEach(function (k) { var X = -w / 2 + w * k, H = s * 1.08; A.cizgi(ic, 'M' + X + ' ' + y + 'V' + (y - H), s * .05, '#B9C5DA'); el('circle', { cx: X, cy: y - H, r: s * .1, fill: '#D3DBE8' }, ic); }); el('rect', { x: -w / 2, y: y, width: w, height: h * .07 + 2, fill: '#D8E2EF' }, ic); A.cizgi(ic, 'M' + -w / 2 + ' ' + y + 'H' + w / 2, 4); });
      var b = [[x1, MOR], [x2, KIR]].map(function (q, i) { var y = -h / 2 + h * [.46, .93][i], X = function (k) { return -w / 2 + w * k; }; if (n) { yandan(ic, V.fb, { gri: true, uzun: i }).ciz(X([.2, .17][i]), y, 0); } var B = yandan(ic, V.fb, { renk: q[1], uzun: i }); B.ciz(X(q[0]), y, X(q[0]) * 1.3); return B; });
      if (n) olcu = [[.2, x1], [.17, x2]].map(function (q, i) { var y = -h / 2 + h * [.46, .93][i] + h * .035, X = function (k) { return -w / 2 + w * k; }; return A.cizgi(ic, 'M' + X(q[0]) + ' ' + y + 'H' + X(q[1]) + 'M' + X(q[0]) + ' ' + (y - 7) + 'v14M' + X(q[1]) + ' ' + (y - 7) + 'v14', V.dik ? 4 : 6, i ? KIR : MOR); });
      return { g: g };
    }
    function koy(k) { var a = V.yer; yer(F[0].g, a[0][0] + (a[1][0] - a[0][0]) * k, a[0][1] + (a[1][1] - a[0][1]) * k); yer(F[1].g, a[2][0], a[2][1], ' translate(' + ((1 - k) * 60).toFixed(1) + ' 0)'); F[1].g.style.opacity = A.yumusak(k * 1.6 - .6); }
    return {
      boy: function () { V = A.tuval(svg, [1240, 440], [480, 440]); if (V.dik) { V.fw = 372; V.fh = 176; V.fb = 54; V.yer = [[240, 220], [240, 106], [240, 326]]; } else { V.fw = 560; V.fh = 372; V.fb = 110; V.yer = [[620, 212], [306, 212], [934, 212]]; } F = [foto(0, .2, .17), foto(1, .42, .76)]; koy(0); },
      git: function (k, canli) { olcu.forEach(function (o) { o.style.opacity = k > 1 ? 1 : 0; }); if (k === 1 && canli && !A.az) A.yuru(.8, function (q) { koy(A.yumusak(q)); }); else koy(k ? 1 : 0); }
    };
  });

  /* ================= 4. Sürat: iki yarışçı. elle: okun ucu sürati, yolun altındaki tutamak çıkış yerini değiştirir =================
     Tutamaklar yarış sürerken de çıkış yerinde durur: Dokununca yarış başa döner. Biri bitişe varınca ötekinin o anki yeri gri kalır */
  A.sahne('surat', function (kok) {
    var svg = resim(kok), V, L = [], elle = false, kos = false, t = 0, bek = null, ILK = [{ x: 0, v: 1.7 }, { x: .25, v: 1 }], ZL = .8, VEN = [.4, 2.2];
    function X(q) { return V.x0 + (q.x + q.yol) * V.W; }
    function kur(n) {
      var q = { x: ILK[n].x, v: ILK[n].v, yol: 0, no: n, son: false, op: 1 }, y = V.y[n], w = V.dik ? 11 : 15; q.y = y; el('rect', { x: 0, y: y, width: V.w, height: V.kal, fill: '#D8E2EF' }, svg); A.cizgi(svg, 'M0 ' + y + 'H' + V.w, 5); q.iz = el('g', {}, svg); var bx = V.x0 + V.W + V.b * .55; A.cizgi(svg, 'M' + bx + ' ' + y + 'V' + (y - V.b * 1.2), 6); A.sekil(svg, 'M' + bx + ' ' + (y - V.b * 1.2) + 'h' + V.b * .5 + 'v' + V.b * .34 + 'h' + -V.b * .5 + 'Z', '#fff', 4); var k = V.b * .125; el('path', { d: [0, 1, 2, 3].map(function (i) { return 'M' + (bx + i * k) + ' ' + (y - V.b * 1.2 + (i % 2) * V.b * .17) + 'h' + k + 'v' + V.b * .17 + 'h' + -k + 'Z'; }).join(''), fill: R.ink }, svg);
      q.golge = yandan(svg, V.b, { gri: true, uzun: n }); q.golge.g.style.display = 'none'; q.soluk = A.ok(svg, R.sari, w); q.soluk.g.setAttribute('opacity', .38); q.uc = tutac(svg, 'yatay', V.r); q.alt = tutac(svg, 'yatay', V.r);
      q.g = el('g', { 'pointer-events': 'none' }, svg); q.ok = A.ok(q.g, R.sari, w); q.b = yandan(q.g, V.b, { renk: n ? KIR : MOR, uzun: n }); var ad = n ? 'Kırmızı bisikletli' : 'Mor bisikletli', fark = 0, fark2 = 0;
      A.tut(svg, q.uc, { ad: ad + ', sürat', al: function (x) { fark = x ? x - q.ux : 0; basaAl(); }, cek: function (x) { q.v = A.sinir((x - fark - V.x0 - q.x * V.W - V.on - V.r) / V.ok, VEN[0], VEN[1]); ciz(); }, tus: function (d) { q.v = A.sinir(q.v + d * .15, VEN[0], VEN[1]); ciz(); }, koy: birak });
      A.tut(svg, q.alt, { ad: ad + ', çıkış yeri', al: function (x) { fark2 = x ? x - V.x0 - q.x * V.W : 0; basaAl(); }, cek: function (x) { q.x = A.sinir((x - fark2 - V.x0) / V.W, 0, .72); ciz(); }, tus: function (d) { q.x = A.sinir(q.x + d * .04, 0, .72); ciz(); }, koy: birak }); return q;
    }
    function dur() { A.birak(bek); bek = null; kos = false; t = 0; L.forEach(function (q) { q.yol = 0; q.son = false; q.op = 1; q.golge.g.style.display = 'none'; }); ciz(); }
    /* çocuk tutamağa dokundu: yoldaki bisikletliler çıkış yerinde yumuşakça belirir */
    function basaAl() { var uzakta = L.some(function (q) { return q.yol > .01; }); dur(); if (uzakta) A.yuru(.25, function (u) { L.forEach(function (q) { q.op = u; }); ciz(); }); }
    function basla() { dur(); L.forEach(function (q) { q.iz.textContent = ''; nokta(q, 0); }); kos = true; ciz(); }
    function birak() { A.birak(bek); bek = A.sonra(.45, basla); }
    function nokta(q, n) { el('circle', { cx: V.x0 + (q.x + q.v * .165 * ZL * n) * V.W, cy: q.y + V.kal / 2, r: V.dik ? 5 : 7, fill: q.no ? KIR : MOR }, q.iz); }
    function ciz() { L.forEach(function (q) { var x = X(q), x0 = V.x0 + q.x * V.W, u = q.v * V.ok, y = q.y - V.b * .5; q.g.style.opacity = q.op; q.b.ciz(x, q.y, q.yol * V.W + q.x * V.W); q.ok.ciz(x + V.on, y, q.son ? 0 : u, 0); q.soluk.ciz(x0 + V.on, y, elle && q.yol > 0 ? u : 0, 0); [q.uc, q.alt].forEach(function (g) { g.style.display = elle ? '' : 'none'; }); q.ux = x0 + V.on + u + V.r; yer(q.uc, q.ux, y); yer(q.alt, x0, q.y + V.kal / 2); }); }
    return {
      boy: function () { V = A.tuval(svg, [1240, 372], [480, 372]); if (V.dik) { V.y = [128, 300]; V.b = 70; V.x0 = 42; V.W = 312; V.ok = 35; V.on = 42; V.kal = 34; V.r = 14; } else { V.y = [146, 324]; V.b = 104; V.x0 = 76; V.W = 916; V.ok = 76; V.on = 66; V.kal = 36; V.r = 17; } L = []; L.push(kur(0)); L.push(kur(1)); ciz(); },       // en uzun ok bitişte de resmin içinde kalır
      git: function (k, canli) { var e = k > 1; if (e !== elle || !canli || k < 1) { elle = e; dur(); L.forEach(function (q, n) { q.x = ILK[n].x; q.v = ILK[n].v; q.iz.textContent = ''; }); } if (k === 1) { basla(); if (!canli) while (kos) ilerle(.02); } ciz(); },
      kare: function (dt) { if (kos) { ilerle(dt); ciz(); } }
    };
    function ilerle(dt) {
      var z = Math.floor(t / ZL + 1e-9), ilk = !L[0].son && !L[1].son; t += dt; var y = Math.floor(t / ZL + 1e-9); L.forEach(function (q) { if (q.son) return; q.yol += q.v * dt * .165; if (q.x + q.yol >= 1) { q.yol = 1 - q.x; q.son = true; } if (y > z && !q.son) nokta(q, y); });
      if (ilk && L[0].son !== L[1].son) { var o = L[0].son ? L[1] : L[0]; o.golge.ciz(X(o), o.y, (o.yol + o.x) * V.W); o.golge.g.style.display = ''; } if (L[0].son && L[1].son) kos = false;
    }
  });

  /* ================= 5. Kayan kâğıt: bisikletliye bağlı kalem, sürati çizginin dikliğine çevirir =================
     Bisikletli bırakılınca kâğıt az sonra durur: Çizilen dağ önlerinde kalır. Yeniden tutunca kaldığı yerden sürer */
  A.sahne('kagit', function (kok) {
    var svg = resim(kok), V, bis, kol, cizik, cizgiler, P = [], yol = 0, y = 0, hy = 0, v = 0, a = -PI / 2, hedefA = a, elle = false, kayar = false, t = 0, oyna = false, tutar = false, bos = 0, halka, m = 0;
    /* kendi kendine gidiş: önce yavaş, sonra hızlı, sonra durur */
    function surat(t) { return t < 2.3 ? .15 : t < 2.7 ? .15 + (t - 2.3) / .4 * .37 : t < 3.65 ? .52 : t < 3.9 ? .52 * (1 - (t - 3.65) / .25) : 0; }
    function Y(u) { return V.alt - u * V.H; }
    function ciz() {
      bis.ciz(V.yx, Y(y), a, m * V.H); ver(kol, { d: 'M' + (V.kx + V.kol[0]) + ' ' + (Y(y) - V.kol[1]) + 'L' + (V.kx + V.kol[0] * 2) + ' ' + Y(y) + 'H' + (V.yx - V.b * .16) }); yer(V.kalem, V.kx, Y(y)); if (halka) yer(halka, V.yx, Y(y)); var d = '', i; for (i = 0; i < P.length; i++) d += (i ? 'L' : 'M') + (V.kx - (yol - P[i][0])).toFixed(1) + ' ' + Y(P[i][1]).toFixed(1); if (P.length) d += 'L' + V.kx + ' ' + Y(y).toFixed(1); ver(cizik, { d: d });
      d = ''; for (i = V.kag[0] + V.ara - yol % V.ara; i < V.kag[1]; i += V.ara) d += 'M' + i.toFixed(1) + ' ' + V.ust0 + 'V' + V.alt0; ver(cizgiler, { d: d });
    }
    function sil() { P = []; yol = 0; y = 0; hy = 0; v = 0; a = hedefA = -PI / 2; t = 0; m = 0; oyna = false; kayar = false; bos = 0; }
    function ilerle(dt) {
      if (oyna) { t += dt; v = surat(t); y = Math.min(1, y + v * dt); if (t > 5) { oyna = false; kayar = false; } } else if (elle) { var h = A.sinir((hy - y) * 9, -1.1, 1.1); v += (h - v) * Math.min(1, dt * 14); y = A.sinir(y + v * dt, 0, 1); bos = tutar || Math.abs(v) > .01 ? 0 : bos + dt; if (bos > .5) kayar = false; }
      m += v * dt; if (Math.abs(v) > .06) hedefA = v > 0 ? -PI / 2 : PI / 2 - .001; a = donus(a, hedefA, dt * .8);
      if (kayar) { yol += V.hiz * dt; var s = P[P.length - 1]; if (!s || yol - s[0] > 3) P.push([yol, y]); while (P.length > 2 && yol - P[1][0] > V.kx - V.kag[0]) P.shift(); }
    }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 380], [480, 380]); if (V.dik) { V.kag = [6, 340]; V.kx = 300; V.yx = 410; V.b = 66; V.hiz = 56; V.yw = 62; V.ara = 66; } else { V.kag = [60, 880]; V.kx = 800; V.yx = 1040; V.b = 96; V.hiz = 126; V.yw = 92; V.ara = 151; } V.kol = V.dik ? [21, 17] : [28, 22]; V.ust0 = 12; V.alt0 = 366; V.alt = 316; V.H = 256;
        el('rect', { x: V.yx - V.yw * 1.15, y: 0, width: V.yw * 2.3, height: 380, rx: 14, fill: CIM }, svg); patika(svg, 'M' + V.yx + ' ' + V.yw * .5 * 0 + 'V380', V.yw * .8).forEach(function (e) { e.setAttribute('stroke-linecap', 'butt'); });
        var kes = 'kagitkes'; el('rect', { x: V.kag[0], y: V.ust0, width: V.kag[1] - V.kag[0], height: V.alt0 - V.ust0, rx: 6 }, el('clipPath', { id: kes }, svg)); el('rect', { x: V.kag[0], y: V.ust0, width: V.kag[1] - V.kag[0], height: V.alt0 - V.ust0, rx: 6, fill: '#fff' }, svg); var ic = el('g', { 'clip-path': 'url(#' + kes + ')' }, svg); cizgiler = A.cizgi(ic, '', 3, '#D3DBE8'); cizik = A.cizgi(ic, '', V.dik ? 6 : 8, MOR); A.kutu(svg, V.kag[0], V.ust0, V.kag[1] - V.kag[0], V.alt0 - V.ust0, 6, 'none', 4);
        kol = A.cizgi(svg, '', V.dik ? 6 : 8, R.ink); V.kalem = el('g', {}, svg); var s = V.dik ? .75 : 1; ver(V.kalem, {}); var kk = el('g', { transform: 'scale(' + s + ') rotate(-38)' }, V.kalem); A.sekil(kk, 'M0 0L14-8H62V8H14Z', '#fff', 4); A.sekil(kk, 'M0 0L14-8V8Z', '#F3D9A0', 3.4); el('path', { d: 'M0 0L6-3.400V3.400Z', fill: MOR, stroke: MOR, 'stroke-width': 3 }, kk); A.kutu(kk, 50, -8, 14, 16, 3, MOR, 3.4);
        halka = el('g', {}, svg); el('circle', { r: V.b * .62, fill: 'transparent' }, halka); el('circle', { r: V.b * .6, fill: 'none', stroke: R.tut, 'stroke-width': V.dik ? 5 : 7, 'class': 'halka' }, halka); bis = ustten(svg, V.b, MOR); bis.g.style.pointerEvents = 'none'; var fark = 0;
        A.tut(svg, halka, { ad: 'Bisikletlinin yeri', al: function (x, yy) { fark = yy ? yy - Y(y) : 0; tutar = true; kayar = true; bos = 0; }, cek: function (x, yy) { hy = A.sinir((V.alt - yy + fark) / V.H, 0, 1); }, tus: function (d) { hy = A.sinir(hy + d * .14, 0, 1); kayar = true; }, koy: function () { tutar = false; } }); ciz();
      },
      git: function (k, canli) { var e = k > 1; if (e !== elle || !canli || k < 1) sil(); elle = e; halka.style.display = e ? '' : 'none'; tutar = false; if (k === 1) { sil(); oyna = kayar = true; if (!canli) while (oyna) ilerle(.02); } if (e && !P.length) hy = y = .12; ciz(); },
      kare: function (dt) { if (oyna || (elle && (kayar || Math.abs(hy - y) > .001 || Math.abs(a - hedefA) > .01))) { ilerle(dt); ciz(); } }
    };
  });

  /* ================= 6. Yön: aynı sürat, ayrı yön. Ok bir zilde alınan yoldur, iki zil gidilir =================
     Tutamaklar ve soluk oklar yolda da çıkış yerinde durur: Dokununca başa döner, dokunulmazsa vardıkları yer kalır */
  A.sahne('yon', function (kok) {
    var svg = resim(kok), V, L = [], elle = false, kos = false, t = 0, zil, calan = 9, bek = null, SN = 1.45, SON = 2;
    function kur(n) {
      var q = { no: n, x: 0, y: 0, dx: 0, dy: 0, a: 0, yol: 0, op: 1 }; q.iz = el('g', {}, svg); return q;
    }
    function ilk() { var c = V.w / 2, y = V.h / 2, u = V.L; if (elle) { L[0].x0 = V.w * .16; L[0].y0 = V.h * .74; L[0].dx = u * 1.05; L[0].dy = -u * .1; L[1].x0 = V.w * .84; L[1].y0 = V.h * .3; L[1].dx = -u * .75; L[1].dy = -u * .1; } else { [-.26, 2.9].forEach(function (a, n) { var q = L[n]; q.x0 = c + Math.cos(a) * V.b * .62; q.y0 = y + Math.sin(a) * V.b * .62; q.dx = Math.cos(a) * u; q.dy = Math.sin(a) * u; }); } }
    function dur() { A.birak(bek); bek = null; kos = false; t = 0; calan = 9; L.forEach(function (q) { q.x = q.x0; q.y = q.y0; q.a = Math.atan2(q.dy, q.dx); q.yol = 0; q.op = 1; q.dur = false; }); }
    function basaAl() { var uzakta = t > 0; dur(); ciz(); if (uzakta) A.yuru(.25, function (u) { L.forEach(function (q) { q.op = u; }); ciz(); }); }
    function basla() { dur(); L.forEach(function (q) { q.iz.textContent = ''; nokta(q, 1, 0); }); kos = true; }
    function birak() { A.birak(bek); bek = A.sonra(.45, basla); }
    function nokta(q, buyuk, u) { el('circle', { cx: q.x0 + q.dx * u, cy: q.y0 + q.dy * u, r: buyuk ? V.b * .09 : V.b * .06, fill: buyuk ? '#fff' : q.no ? KIR : MOR, stroke: q.no ? KIR : MOR, 'stroke-width': buyuk ? V.b * .05 : 0 }, q.iz); }
    function ciz() { L.forEach(function (q) { var u = Math.hypot(q.dx, q.dy), bit = q.dur || (t > 0 && !kos), sol = elle && t > 0 ? 1 : 0; q.g.style.opacity = q.op; q.b.ciz(q.x, q.y, q.a, q.yol); q.ok.ciz(bit ? 0 : u); q.soluk.ciz(q.x0, q.y0, q.dx * sol, q.dy * sol); q.uc.style.display = elle ? '' : 'none'; yer(q.uc, q.x0 + q.dx + q.dx / u * V.r, q.y0 + q.dy + q.dy / u * V.r); }); zil.ciz(t, calan); }
    function ilerle(dt, sesli) {
      var n = Math.floor(t * 4 + 1e-6), z = Math.floor(t + 1e-6); t = Math.min(SON, t + dt / SN); if (SON - t < 1e-6) t = SON; var d = dt / SN; if (Math.floor(t + 1e-6) > z) { calan = 0; if (sesli) A.ses.zil(); }
      L.forEach(function (q) { if (q.dur) return; var x = q.x0 + q.dx * t, y = q.y0 + q.dy * t, k = V.b * .5; if (x < k || x > V.w - k || y < k * .7 || y > V.h - k * .7) { q.dur = true; return; } q.x = x; q.y = y; q.yol += Math.hypot(q.dx, q.dy) * d; });
      if (elle && Math.hypot(L[0].x - L[1].x, L[0].y - L[1].y) < V.b) L.forEach(function (q) { if (!q.dur) q.dur = true; }); if (Math.floor(t * 4 + 1e-6) > n) L.forEach(function (q) { if (!q.dur) nokta(q, Math.floor(t + 1e-6) > z, Math.floor(t * 4 + 1e-6) / 4); });
      if (t >= SON || (L[0].dur && L[1].dur)) kos = false;
    }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 390], [480, 390]); V.b = V.dik ? 66 : 100; V.L = V.dik ? 65 : 185; V.r = V.dik ? 15 : 19; el('rect', { x: 0, y: 0, width: V.w, height: V.h, rx: 16, fill: CIM }, svg); cimen(svg, V.dik ? [[150, 60], [330, 350], [420, 200]] : [[330, 70], [420, 340], [800, 60], [1130, 330], [90, 230]], V.dik ? 14 : 20);
        el('rect', { x: 0, y: 0, width: V.w, height: V.h, rx: 16 }, el('clipPath', { id: 'yonkes' }, svg)); L = [kur(0), kur(1)]; L.forEach(function (q) { q.soluk = A.ok(svg, R.sari, V.dik ? 11 : 16); q.soluk.g.setAttribute('opacity', .38); q.uc = tutac(svg, 'her', V.r); }); L.forEach(function (q, n) { q.g = el('g', { 'clip-path': 'url(#yonkes)', 'pointer-events': 'none' }, svg); q.b = ustten(q.g, V.b, n ? KIR : MOR); q.ok = q.b.ok(V.dik ? 11 : 16); }); zil = zilCiz(svg, V.dik ? 36 : 54, V.dik ? 36 : 54, V.dik ? 24 : 36, 2);
        L.forEach(function (q, n) { A.tut(svg, q.uc, { ad: (n ? 'Kırmızı' : 'Mor') + ' bisikletlinin hız oku', al: basaAl, cek: function (x, y) { x = A.sinir(x, V.r, V.w - V.r); y = A.sinir(y, V.r, V.h - V.r); koy(q, x - q.x0, y - q.y0); }, tus: function (d) { var a = Math.atan2(q.dy, q.dx) + d * .12, u = Math.hypot(q.dx, q.dy); q.dx = Math.cos(a) * u; q.dy = Math.sin(a) * u; q.a = a; ciz(); }, koy: birak }); }); ilk(); dur(); ciz();
        function koy(q, dx, dy) { var u = Math.hypot(dx, dy) || 1, w = A.sinir(u - V.r, V.b * .85, V.L * 1.9); q.dx = dx / u * w; q.dy = dy / u * w; q.a = Math.atan2(dy, dx); ciz(); }
      },
      git: function (k, canli) { var e = k > 1; if (e !== elle || !canli || k < 1) { elle = e; ilk(); dur(); L.forEach(function (q) { q.iz.textContent = ''; }); } if (k === 1) { basla(); if (!canli) { while (kos) ilerle(.02); calan = 9; } } ciz(); },
      kare: function (dt) { calan += dt; if (kos) { ilerle(dt, true); ciz(); } else if (calan < 1.2) ciz(); }
    };
  });

  /* ================= 7. Tur: sürat göstergesi kıpırdamaz, ok virajda döner ================= */
  A.sahne('tur', function (kok) {
    var svg = resim(kok), V, bis, ok, izler, s = 0, tur = 0, n = 0, C, HIZ;
    /* koşu yolu: iki düz, iki yarım daire. s boyunca yer ve yön */
    function P(s) { var a = V.a, r = V.r, c = PI * r, x; s = (s % C + C) % C; if (s < 2 * a) return [V.cx - a + s, V.cy + r, 0]; s -= 2 * a; if (s < c) { x = PI / 2 - s / r; return [V.cx + a + Math.cos(x) * r, V.cy + Math.sin(x) * r, x - PI / 2]; } s -= c; if (s < 2 * a) return [V.cx + a - s, V.cy - r, PI]; s -= 2 * a; x = -PI / 2 - s / r; return [V.cx - a + Math.cos(x) * r, V.cy + Math.sin(x) * r, x - PI / 2]; }
    function ciz() { var p = P(s); bis.ciz(p[0], p[1], p[2], s); ok.ciz(V.ok); }
    function golge() { var p = P(n * C / 12), g = A.ok(izler, R.sari, V.dik ? 10 : 14), e = V.b * .1; g.g.setAttribute('opacity', .38); g.ciz(p[0] + Math.cos(p[2]) * e, p[1] + Math.sin(p[2]) * e, Math.cos(p[2]) * (V.ok - e), Math.sin(p[2]) * (V.ok - e)); }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 420], [480, 400]); if (V.dik) { V.cx = 240; V.cy = 200; V.a = 60; V.r = 120; V.b = 66; V.ok = 78; V.yw = 46; V.g = 54; } else { V.cx = 620; V.cy = 212; V.a = 250; V.r = 146; V.b = 96; V.ok = 128; V.yw = 66; V.g = 74; } C = 4 * V.a + 2 * PI * V.r; HIZ = C / 8.5;
        el('rect', { x: 0, y: 0, width: V.w, height: V.h, rx: 16, fill: CIM }, svg); var d = 'M' + (V.cx - V.a) + ' ' + (V.cy + V.r) + 'h' + 2 * V.a + 'a' + V.r + ' ' + V.r + ' 0 0 0 0 ' + -2 * V.r + 'h' + -2 * V.a + 'a' + V.r + ' ' + V.r + ' 0 0 0 0 ' + 2 * V.r + 'Z'; patika(svg, d, V.yw);
        if (!V.dik) { agac(svg, 120, 90, 46); agac(svg, 1140, 336, 52); cimen(svg, [[110, 330], [1120, 90], [400, 212], [850, 222]], 20); }
        var g = V.g, k = el('g', { transform: 'translate(' + V.cx + ' ' + (V.cy + g * .3) + ')' }, svg), i, q; el('path', { d: 'M' + -g + ' 0A' + g + ' ' + g + ' 0 0 1 ' + g + ' 0Z', fill: '#fff', stroke: R.ink, 'stroke-width': 5, 'stroke-linejoin': 'round' }, k); d = ''; for (i = 1; i < 6; i++) { q = PI * (1 + i / 6); d += 'M' + Math.cos(q) * g * .78 + ' ' + Math.sin(q) * g * .78 + 'L' + Math.cos(q) * g * .92 + ' ' + Math.sin(q) * g * .92; } A.cizgi(k, d, 3); q = PI * 1.62; A.cizgi(k, 'M0 0L' + Math.cos(q) * g * .7 + ' ' + Math.sin(q) * g * .7, 6); el('circle', { r: 8, fill: R.ink }, k); A.yazi(k, 0, V.dik ? 28 : 40, 'sürat', { b: V.dik ? 22 : 32, k: 700 });
        izler = el('g', {}, svg); bis = ustten(svg, V.b, MOR); ok = bis.ok(V.dik ? 12 : 17); s = 0; n = 0; ciz();
      },
      git: function (k, canli) { if (!k || !canli) { s = 0; n = 0; izler.textContent = ''; } if (k && !canli) { for (n = 0; n < 12; n++) golge(); s = C * .4; } ciz(); },
      kare: function (dt) { if (!A.k || (A.az && s > C)) return; s += HIZ * dt; while (n < 12 && s > n * C / 12 + V.b * .9) { golge(); n++; } ciz(); }
    };
  });

  /* ================= 8. Aynı kayık durgun gölde ve akıntılı nehirde: iki hız toplanır ================= */
  function kayik(ust, b, renk) {
    var g = el('g', {}, ust), I = R.ink, kur = [-1, 1].map(function (s) { var k = el('g', {}, g); A.cizgi(k, 'M0 ' + -s * 6 + 'V' + s * 44, 8); A.cizgi(k, 'M0 ' + -s * 6 + 'V' + s * 44, 3, '#E9C48E'); A.kutu(k, -6, s > 0 ? 34 : -54, 12, 20, 5, '#E9C48E', 3.4); return [k, s]; });
    var ara = el('g', {}, g); el('path', { d: 'M54 0Q34-25-6-25-40-24-46-14V14Q-40 24-6 25 34 25 54 0Z', fill: '#B5713E', stroke: I, 'stroke-width': 4.4, 'stroke-linejoin': 'round' }, g); el('path', { d: 'M42 0Q26-16-6-16-32-15-37-9V9Q-32 15-6 16 26 16 42 0Z', fill: '#E3B27C', stroke: I, 'stroke-width': 3 }, g); A.cizgi(g, 'M20-13V13M-26-14V14', 7, '#B5713E');
    var kol = [-1, 1].map(function (s) { return [A.cizgi(g, '', 10.500), A.cizgi(g, '', 5.500, TEN), s]; }); el('ellipse', { cx: -8, rx: 11, ry: 16, fill: renk || '#A995DE', stroke: I, 'stroke-width': 3.8 }, g); el('circle', { cx: -4, r: 10.500, fill: '#4A2C22', stroke: I, 'stroke-width': 3.6 }, g);
    /* yana giden ok küreklerin üstünde, gövdenin altında durur. Kayığın burnu yukarı bakar: resimde sağ, kayığın kendi ölçüsünde +y */
    return { g: g, yanOk: function (renk2, w) { var o = A.ok(ara, renk2, w * 100 / b); return { ciz: function (L) { o.ciz(0, 0, 0, L * 100 / b); } }; }, ciz: function (x, y, a, f) { yer(g, x, y, don(a) + ' scale(' + (b / 100).toFixed(4) + ')'); var q = Math.sin(f) * .5; kur.forEach(function (k) { ver(k[0], { transform: 'translate(8 ' + k[1] * 20 + ')' + don(-k[1] * q) }); }); kol.forEach(function (k) { var s = k[2], ux = 8 + Math.sin(-q) * -6 * 1, uy = s * 13, d = 'M-6 ' + s * 13 + 'L' + (4 + Math.sin(q) * 5).toFixed(1) + ' ' + s * 17 + 'L' + ux.toFixed(1) + ' ' + uy; k[0].setAttribute('d', d); k[1].setAttribute('d', d); }); } };
  }
  A.sahne('nehir', function (kok) {
    var svg = resim(kok), V, L = [], t = 0, kos = false, akar = 0, SN = 3.2;
    function ciz() {
      L.forEach(function (q) {
        var u = q.n ? V.kay * t : 0, x = q.x + u, y = V.y0 + (V.y1 - V.y0) * t, d = '', i, bit = t >= 1; q.kay.ciz(x, y, -PI / 2, t * 19); q.kur.ciz(x, y, 0, bit ? 0 : -V.ok); if (q.n) { q.ak.ciz(bit && t ? 0 : V.kay / (V.y0 - V.y1) * V.ok); }
        for (i = q.iz; i <= Math.floor(t * 8 + 1e-6); i++) { el('circle', { cx: q.x + (q.n ? V.kay * i / 8 : 0), cy: V.y0 + (V.y1 - V.y0) * i / 8, r: V.dik ? 4.5 : 6.5, fill: '#fff', stroke: R.ink, 'stroke-width': 2.5 }, q.izg); q.iz = i + 1; }
        if (q.n) { for (i = 0; i < V.dalga.length; i++) { var p = V.dalga[i], X = (p[0] + akar) % (V.pw + 90) - 60; d += 'M' + (q.x0 + X).toFixed(1) + ' ' + p[1] + 'h' + V.dl; } ver(q.dalga, { d: d }); }
      });
    }
    function sil() { t = 0; kos = false; L.forEach(function (q) { q.iz = 0; q.izg.textContent = ''; }); }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 430], [480, 430]); if (V.dik) { V.pw = 232; V.b = 60; V.ok = 88; V.kiyi = 54; V.dl = 26; V.kay = 126; } else { V.pw = 612; V.b = 92; V.ok = 104; V.kiyi = 62; V.dl = 54; V.kay = 230; } V.y0 = V.h - V.kiyi - V.b * .62; V.y1 = V.kiyi + V.b * .66; V.dalga = []; for (var i = 0; i < (V.dik ? 9 : 14); i++) V.dalga.push([(i * 163) % (V.pw + 90), V.kiyi + 22 + (i * 71) % (V.h - 2 * V.kiyi - 44)]);
        L = [0, 1].map(function (n) {
          var q = { n: n, x0: n ? V.w - V.pw : 0, iz: 0 }, kes = 'ne' + n, kap = el('g', {}, svg); q.x = q.x0 + V.pw * (V.dik ? .22 : .36); el('rect', { x: q.x0, y: 0, width: V.pw, height: V.h, rx: 16 }, el('clipPath', { id: kes }, svg)); var ic = el('g', { 'clip-path': 'url(#' + kes + ')' }, kap); el('rect', { x: q.x0, y: 0, width: V.pw, height: V.h, fill: SU }, ic);
          if (n) q.dalga = A.cizgi(ic, '', V.dik ? 4 : 5, '#7FB4EA'); else A.cizgi(ic, V.dalga.slice(0, V.dik ? 5 : 8).map(function (p) { return 'M' + (p[0] % (V.pw - 80) + 20) + ' ' + p[1] + 'q' + V.dl * .3 + ' -7 ' + V.dl * .6 + ' 0'; }).join(''), V.dik ? 3 : 4, '#fff');
          [0, 1].forEach(function (u) { var y = u ? V.h - V.kiyi : 0; el('rect', { x: q.x0, y: y, width: V.pw, height: V.kiyi, fill: CIM }, ic); A.cizgi(ic, 'M' + q.x0 + ' ' + (u ? y : V.kiyi) + 'h' + V.pw, 5); var iw = V.b * .62, ih = V.b * .5, iy = u ? y - ih * .35 : V.kiyi - ih * .65; A.kutu(ic, q.x - iw / 2, iy, iw, ih, 4, '#DDB07A', 4); A.cizgi(ic, [1, 2, 3].map(function (i) { return 'M' + (q.x - iw / 2 + iw * i / 4) + ' ' + (iy + 3) + 'v' + (ih - 6); }).join(''), 2.5, '#A97B45'); });
          A.yazi(ic, q.x0 + V.pw - 18, V.h - V.kiyi / 2 + (V.dik ? 8 : 11), n ? 'Nehir' : 'Göl', { yer: 'end', b: V.dik ? 22 : 32, k: 700 }); q.izg = el('g', {}, ic); q.kur = A.ok(ic, R.sari, V.dik ? 11 : 15); q.kay = kayik(ic, V.b); if (n) q.ak = q.kay.yanOk(R.mavi, V.dik ? 11 : 15); return q;
        }); ciz();
      },
      git: function (k, canli) { if (!k || !canli) sil(); if (k) { if (canli) kos = true; else t = 1; } ciz(); },
      kare: function (dt) { if (!A.az || kos) akar += V.kay / SN * dt; if (kos) { t = Math.min(1, t + dt / SN); if (t >= 1) kos = false; } if (!A.az || kos) ciz(); }
    };
  });

  /* ================= 9 ve 11. Kendi turunu kur ================= */
  /* Park 20 x 6,4 birim, her ekranda aynı. Bisikletli beş zil boyunca gider: Her zilin oku bir yoldur, ucu o zilde olduğu yerdir.
     Arkadaş hep aynı hızla gider. Köpeğin sürati hep aynıdır ama yönü her an bisikletliye döner; suda yavaş yüzer. */
  var EN = 20, BOY = 6.4, ZIL = 1.5, N = 5, ENB = 4.5, BAS = [1.4, 3.2], EVR = .95, GOLR = [0, 1.05, 1.6], YUZ = .4, KOP = .72;
  function golde(d, x, y, pay) { if (!d.gol) return false; var dx = (x - d.gx) / GEN, dy = y - d.gy; return Math.hypot(dx, dy) < GOLR[d.gol] * golB(Math.atan2(dy, dx)) + pay; }
  function Tur(d) {
    var P = [BAS].concat(d.x.map(function (x, i) { return [x, d.y[i]]; })), B = { x: BAS[0], y: BAS[1], a: 0, v: 0, yol: 0, son: '' }, K = d.kim ? { x: d.dx, y: d.dy, a: 0, v: 0, yol: 0, son: '' } : null, Q = { B: B, K: K, t: 0, bitti: false, bulus: false }, i;
    for (i = 0; i < N; i++) if (Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]) > .01) { B.a = Math.atan2(P[i + 1][1] - P[i][1], P[i + 1][0] - P[i][0]); break; }
    if (K) K.a = d.kim === 1 ? (d.vx || d.vy ? Math.atan2(d.vy, d.vx) : d.dx > EN / 2 ? PI : 0) : Math.atan2(B.y - K.y, B.x - K.x);
    /* bisikletin önü göle ya da eve değdi mi? */
    function degdi(c) { var u = Math.cos(c.a), w = Math.sin(c.a), i, x, y; for (i = -1; i < 2; i++) { x = c.x + u * .72 - w * .3 * i; y = c.y + w * .72 + u * .3 * i; if (golde(d, x, y, 0)) return 'göl'; if (Math.hypot(x - d.ex, y - d.ey) < EVR) return 'ev'; } return ''; }
    /* bisikletlinin ortasından kenarına, q yönünde (boyu eninden uzun) */
    function kenar(c, q) { return Math.hypot(.74 * Math.cos(q - c.a), .4 * Math.sin(q - c.a)); }
    Q.adim = function (h) {
      if (Q.bitti) return; Q.t = Math.min(N * ZIL, Q.t + h); var i = Math.min(N - 1, Math.floor(Q.t / ZIL + 1e-9)), f = Q.t / ZIL - i, dx, dy, L, x, y, s, u;
      if (!B.son) { dx = P[i + 1][0] - P[i][0]; dy = P[i + 1][1] - P[i][1]; L = Math.hypot(dx, dy); B.v = L; if (L > .01) { x = B.x; y = B.y; B.a = Math.atan2(dy, dx); B.x = P[i][0] + dx * f; B.y = P[i][1] + dy * f; s = degdi(B); if (s) { B.x = x; B.y = y; B.son = s; B.v = 0; } else B.yol += L / ZIL * h; } }
      if (K && !K.son && d.kim === 1) { K.v = Math.hypot(d.vx, d.vy); if (K.v > .01) { x = K.x + d.vx / ZIL * h; y = K.y + d.vy / ZIL * h; if (x < .7 || x > EN - .7 || y < .5 || y > BOY - .5) { K.son = 'kenar'; K.v = 0; } else { dx = K.x; dy = K.y; K.x = x; K.y = y; s = degdi(K); if (s) { K.x = dx; K.y = dy; K.son = s; K.v = 0; } else K.yol += K.v / ZIL * h; } } }
      if (K && !K.son && d.kim === 2) { dx = B.x - K.x; dy = B.y - K.y; u = Math.hypot(dx, dy) || 1; K.suda = golde(d, K.x, K.y, -.12); s = d.hk * (K.suda ? YUZ : 1); K.v += (s - K.v) * Math.min(1, h * 9); K.a = Math.atan2(dy, dx); K.x += dx / u * K.v / ZIL * h; K.y += dy / u * K.v / ZIL * h; K.yol += K.v / ZIL * h; x = K.x - d.ex; y = K.y - d.ey; L = Math.hypot(x, y); if (L < EVR + .4) { K.x = d.ex + x / L * (EVR + .4); K.y = d.ey + y / L * (EVR + .4); } }
      if (K) { u = Math.hypot(B.x - K.x, B.y - K.y); x = Math.atan2(K.y - B.y, K.x - B.x); if (d.kim === 1 && u < kenar(B, x) + kenar(K, x) + .06 && !Q.bulus) { Q.bulus = true; B.v = K.v = 0; if (!B.son) B.son = 'buluştu'; K.son = 'buluştu'; } if (d.kim === 2 && u < kenar(B, x) + KOP && !K.son) { K.son = B.son === 'ev' ? 'ev' : 'yetişti'; K.v = 0; if (!B.son) { B.son = 'yetişti'; B.v = 0; } } }
      if (Q.t >= N * ZIL - 1e-9 || (B.son && (!K || K.son || (d.kim === 2 && B.son === 'ev')))) { Q.bitti = true; B.v = 0; if (K) K.v = 0; }
    };
    return Q;
  }

  A.deneme({ ses: true,
    ad: 'Üstten görünen park: bisikletli, beş hız oku, göl ve ev', bas: 'Yola çık',
    sorular: ['Kendi turunu kur. Kurcala, bak ne oluyor.', 'Süratini hiç değiştirmeden eve varabilir misin?', 'Yönünü hiç değiştirmeden eve varabilir misin?', 'Arkadaşını çağır. Yolda nasıl buluşursunuz?', 'Arkadaşına tur kur: Neler olacak?'],
    kur: { x: [3.6, 6.6, 10.4, 12.9, 13.6], y: [2.3, 1.45, 1.35, 2.2, 3.7], ex: 17.9, ey: 1.9, gx: 9, gy: 3.4, gol: 1, kim: 0, dx: 17.4, dy: 5.2, vx: -1.8, vy: -.4, hk: 2.4 },
    kod: [['x', 0, EN, .05, 5], ['y', 0, BOY, .05, 5], ['ex', 0, EN, .05], ['ey', 0, BOY, .05], ['gx', 0, EN, .05], ['gy', 0, BOY, .05], ['gol', 0, 2, 1], ['kim', 0, 2, 1], ['dx', 0, EN, .05], ['dy', 0, BOY, .05], ['vx', -4.5, 4.5, .05], ['vy', -4.5, 4.5, .05], ['hk', 0, 4.5, .05]],
    ayar: [{ ad: 'Göl', k: 'gol', sec: ['yok', 'küçük', 'büyük'] }, { ad: 'Kim gelsin', k: 'kim', sec: ['hiç kimse', 'arkadaş', 'köpek'] }],
    kipirda: function (T) { return function (k) { T.sahne.oynat = k; T.sahne.ciz(); }; },
    sahne: function (T) {
      var D = T.D, G, svg, kat = {}, Q = null, S = T.sahne = { oynat: 0 }, art = 0, son = 0, calan = 9, gosA = 0, gosK = 0, hedefA = 0, duman = null, kuy = 0, izB = [], izK = [], eski = [[], []], evKilit = T.kilitli('ev'), golKilit = T.kilitli('golyeri'), dostKilit = T.kilitli('dost'), yon = [0, 0, 0, 0, 0].map(function () { return -PI / 2; }), aci = yon.slice(), boy = [], uz = [], yeni = true;
      function X(m) { return G.x + m * G.s; } function Y(m) { return G.y + m * G.s; }

      /* ---- yerler: hiçbir şey ötekinin üstüne konamaz; tutulan şey parmağa en yakın boş yere gider ---- */
      function gecer(d, ne) {
        if (ne === 'ev') return d.ex >= 1.1 && d.ex <= EN - 1.1 && d.ey >= .95 && d.ey <= BOY - 1 && Math.hypot(d.ex - BAS[0], d.ey - BAS[1]) >= 3 && !golde(d, d.ex, d.ey, EVR + .2) && (!d.kim || Math.hypot(d.ex - d.dx, d.ey - d.dy) >= EVR + 1);
        if (ne === 'gol') return !d.gol || (d.gx >= 1.2 && d.gx <= EN - 1.2 && d.gy >= .8 && d.gy <= BOY - .8 && !golde(d, BAS[0], BAS[1], .95) && !golde(d, BAS[0] + .9, BAS[1], .3) && !golde(d, d.ex, d.ey, EVR + .2) && (!d.kim || !golde(d, d.dx, d.dy, .95)));
        return !d.kim || (d.dx >= .9 && d.dx <= EN - .9 && d.dy >= .9 && d.dy <= BOY - .9 && Math.hypot(d.dx - BAS[0], d.dy - BAS[1]) >= 2.4 && !golde(d, d.dx, d.dy, .95) && Math.hypot(d.ex - d.dx, d.ey - d.dy) >= EVR + 1);
      }
      var AD = { ev: ['ex', 'ey'], gol: ['gx', 'gy'], dost: ['dx', 'dy'] };
      function yerlestir(ne, x, y) {
        var a = AD[ne], d = {}, r, n, m, q, k; for (k in D) d[k] = D[k]; x = A.sinir(x, 0, EN); y = A.sinir(y, 0, BOY);
        for (r = 0; r < 14; r += .1) for (m = r ? Math.ceil(r * 40) : 1, n = 0; n < m; n++) { q = n / m * 2 * PI; d[a[0]] = Math.round((x + Math.cos(q) * r) * 20) / 20; d[a[1]] = Math.round((y + Math.sin(q) * r) * 20) / 20; if (d[a[0]] >= 0 && d[a[0]] <= EN && d[a[1]] >= 0 && d[a[1]] <= BOY && gecer(d, ne)) { T.koy(a[0], d[a[0]]); T.koy(a[1], d[a[1]]); return true; } }
        return false;
      }
      /* zil noktaları: komşusundan en çok ENB uzakta olur, arkadan gelenler ip gibi çekilir. Çok yakına bırakılan öncekinin üstüne oturur: O zilde bekler */
      function onceki(i) { return i ? [D.x[i - 1], D.y[i - 1]] : BAS; }
      function dugum(i, x, y) {
        var p = onceki(i), j, u, dx, dy; x = A.sinir(x, .5, EN - .5); y = A.sinir(y, .5, BOY - .5); u = Math.hypot(x - p[0], y - p[1]); if (u > ENB) { x = p[0] + (x - p[0]) / u * ENB; y = p[1] + (y - p[1]) / u * ENB; } if (u < .5) { x = p[0]; y = p[1]; } T.koy('x', x, i); T.koy('y', y, i);
        for (j = i + 1; j < N; j++) { p = onceki(j); dx = D.x[j] - p[0]; dy = D.y[j] - p[1]; u = Math.hypot(dx, dy); if (u > ENB) { T.koy('x', p[0] + dx / u * ENB, j); T.koy('y', p[1] + dy / u * ENB, j); } }
      }
      S.denetle = function (d) { var p = BAS, i, u; for (i = 0; i < N; i++) { u = Math.hypot(d.x[i] - p[0], d.y[i] - p[1]); if (u > ENB + .1 || d.x[i] < .4 || d.x[i] > EN - .4 || d.y[i] < .4 || d.y[i] > BOY - .4) return false; p = [d.x[i], d.y[i]]; } return Math.hypot(d.vx, d.vy) <= ENB + .1 && gecer(d, 'ev') && gecer(d, 'gol') && gecer(d, 'dost'); };
      S.degis = function (k) { if (k === 'gol' && D.gol && !gecer(D, 'gol')) yerlestir('gol', D.gx, D.gy); if ((k === 'kim' || k === 'gol') && D.kim && !gecer(D, 'dost')) yerlestir('dost', D.dx, D.dy); if (k === 'kim' && !gecer(D, 'gol')) yerlestir('gol', D.gx, D.gy); if (k === '') { Q = null; eski = [[], []]; } };
      S.kos = function (d) { var q = Tur(d || D), iz = []; while (!q.bitti) { q.adim(1 / 240); iz.push([q.t, q.B.x, q.B.y, q.K ? q.K.x : 0, q.K ? q.K.y : 0]); } q.iz = iz; return q; };          // aynı hesap, çizmeden: sınama için

      /* arkadaşın oku: bir zilde alacağı yol. Köpeğinki hep bisikletliye döner */
      function dostOku() { var a, v; if (D.kim === 2) { a = Math.atan2(BAS[1] - D.dy, BAS[0] - D.dx); v = D.hk; } else { v = Math.hypot(D.vx, D.vy); a = v > .01 ? Math.atan2(D.vy, D.vx) : D.dx > EN / 2 ? PI : 0; } return { a: a, v: v }; }

      /* köpeğin oku başının altından başlar: Görünen boyu bisikletlininki kadar eksilir */
      function dostUc(o) { var r = G.r + 2, b = D.kim === 2 ? .5 * G.s : 0; return b + Math.max(o.v * G.s + r, (1.05 - b / G.s) * G.s); }

      /* numaraların yeri: Oklar noktadan noktaya tam boy çizilir, numara okun ucuna iğne gibi batar. Yuvarlağı okları, bisikletliyi, evi ve öteki numaraları örtmeyen yöne döner (boşsa yukarı);
         aynı yere bırakılanlar yelpaze gibi açılır, gelen oktan başlayıp saat yönünde sıralanır: O zillerde orada beklediği görülür */
      function dizNumara() {
        var r = G.r, i, ok = [], P = D.x.map(function (x, i) { return [X(x), Y(D.y[i])]; }), B = [X(BAS[0]), Y(BAS[1])], a = Tur(D).B.a, u = G.s * .7, b1 = [B[0] - Math.cos(a) * u, B[1] - Math.sin(a) * u], b2 = [B[0] + Math.cos(a) * u, B[1] + Math.sin(a) * u], o = D.kim ? dostOku() : null, K = o && [X(D.dx), Y(D.dy)], KU = o && [K[0] + Math.cos(o.a) * dostUc(o), K[1] + Math.sin(o.a) * dostUc(o)];
        var ayni = P.map(function (p) { var L = []; P.forEach(function (q, k) { if (Math.hypot(p[0] - q[0], p[1] - q[1]) < r) L.push(k); }); return L; }); boy = ayni.map(function (L) { return r * (L.length > 3 ? 2.3 : 1.75); });
        var gelen = P.map(function (p, i) { var k = ayni[i][0], q = k ? P[k - 1] : B; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 1 ? Math.atan2(q[1] - p[1], q[0] - p[0]) : PI / 2; }); function sira(i, q) { return ((q - gelen[i]) % (2 * PI) + 2 * PI) % (2 * PI); }
        for (i = 0; i < N; i++) { u = i ? P[i - 1] : B; if (Math.hypot(P[i][0] - u[0], P[i][1] - u[1]) > 1) ok.push([u, P[i]]); }
        function kare2(v) { return v > 0 ? v * v / (r * r) : 0; }
        /* YON yönün her birinde yuvarlağın yeri ve tek başına yükü bir kez hesaplanır; sonra yalnız numaralar arası yük değişir */
        var YON = 36, yer2 = P.map(function (p, i) {
          var L = [], n, q, x, y, c; for (n = 0; n < YON; n++) {
            q = -PI / 2 + n * 2 * PI / YON; x = p[0] + Math.cos(q) * boy[i]; y = p[1] + Math.sin(q) * boy[i]; c = (1 + Math.sin(q)) * .1 + (1 - Math.cos(q - yon[i])) * .06; ok.forEach(function (s) { c += 3 * kare2(r + G.w * 1.1 + 1 - uzak(x, y, s[0], s[1])); }); P.forEach(function (o, k) { if (k !== i) c += kare2(r + 4 - Math.hypot(x - o[0], y - o[1])); });
            c += 60 * (kare2(r + 3 - x) + kare2(r + 3 - y) + kare2(x + r + 3 - G.en) + kare2(y + r + 3 - G.h)) + 2 * kare2(r + G.s * .42 - uzak(x, y, b1, b2)) + .5 * kare2(r + G.s * .75 - Math.hypot(x - X(D.ex), y - Y(D.ey))); if (o) c += 2 * kare2(r + G.s * .6 - Math.hypot(x - K[0], y - K[1])) + 3 * kare2(2 * r + 3 - Math.hypot(x - KU[0], y - KU[1])) + 2 * kare2(r + G.w - uzak(x, y, K, KU)); L.push([x, y, c, sira(i, q)]);
          } return L;
        });
        function yuk(L, i, n) { var a = yer2[i][n], c = a[2], k, b; for (k = 0; k < N; k++) if (k !== i) { b = yer2[k][L[k]]; c += 6 * kare2(2 * r + 4 - Math.hypot(a[0] - b[0], a[1] - b[1])); if (ayni[i].indexOf(k) >= 0 && k > i !== b[3] > a[3]) c += .8; } return c; }
        /* her numara sırayla en boş yöne döner, birkaç turda yerleşirler */
        function indir(L) { var t, i, c, en, n; L = L.map(function (q) { return ((Math.round((q + PI / 2) * YON / 2 / PI) % YON) + YON) % YON; }); for (t = 0; t < 4; t++) for (i = 0; i < N; i++) { en = 1e9; for (n = 0; n < YON; n++) { c = yuk(L, i, n); if (c < en - 1e-9) { en = c; L[i] = n; } } } L.top = 0; for (i = 0; i < N; i++) L.top += yuk(L, i, L[i]); return L; }
        /* yan -1: yelpaze yukarı açılır, 1: aşağı */
        function yelpaze(yan) { return ayni.map(function (L, i) { return yan * (PI / 2 - (L.indexOf(i) - (L.length - 1) / 2) * (L.length > 3 ? 1 : 1.4)); }); }
        var en = indir(yon); en.top *= .8; [yelpaze(-1), yelpaze(1)].forEach(function (L) { L = indir(L); if (L.top < en.top - 1e-6) en = L; }); yon = en.map(function (n) { return -PI / 2 + n * 2 * PI / YON; }); if (yeni || A.az) { aci = yon.slice(); uz = boy.slice(); yeni = false; }
      }
      S.numara = function () { return D.x.map(function (x, i) { return [X(x), Y(D.y[i]), X(x) + Math.cos(yon[i]) * boy[i], Y(D.y[i]) + Math.sin(yon[i]) * boy[i]]; }); };          // sınama için: okun ucu ve numaranın ortası

      S.boy = function (g, s) {
        G = g; svg = s; G.s = Math.min(G.en / EN, G.h / BOY); G.x = (G.en - EN * G.s) / 2; G.y = (G.h - BOY * G.s) / 2; G.w = A.sinir(G.s * .2, 8, 15); G.c = A.sinir(G.s * .065, 2.5, 5);
        el('rect', { x: 0, y: 0, width: G.en, height: G.h, fill: CIM }, svg); cimen(svg, [[3, .9], [6.2, 5.7], [12.2, 5.9], [15.6, .7], [18.8, 4.2], [-1.4, 4.8], [21.3, 2], [10.8, .6], [2.2, 5.6]].map(function (p) { return [X(p[0]), Y(p[1])]; }), G.s * .26);
        kat.yol = [A.cizgi(svg, '', G.s * .78 + G.c * 1.4, KUMK), A.cizgi(svg, '', G.s * .78, KUM)]; kat.gol = el('g', { 'class': 'yer' }, svg); kat.golBoy = -1; kat.ev = el('g', { 'class': 'yer' }, svg); kat.evim = evCiz(kat.ev, EVR * 1.86 * G.s); isaret(kat.ev, evKilit);
        kat.eski = [A.cizgi(svg, '', Math.max(2.5, G.s * .06), GRI), A.cizgi(svg, '', Math.max(2.5, G.s * .06), GRI)]; kat.eski.forEach(function (e) { ver(e, { 'stroke-dasharray': '.1 ' + G.s * .17 }); }); kat.iz = el('g', {}, svg); kat.oklar = []; for (var i = N - 1; i > 0; i--) kat.oklar[i] = A.ok(svg, R.sari, G.w);
        kat.dostOk = A.ok(svg, R.sari, G.w); kat.dost = el('g', { 'class': 'yer' }, svg); el('circle', { r: Math.max(26, G.s * .8), fill: 'transparent' }, kat.dost); kat.kisi = ustten(kat.dost, G.s * 1.5, KIR); kat.kopek = kopek(kat.dost, G.s * 1.35); kat.kisiOk = kat.kisi.ok(G.w); kat.bis = ustten(svg, G.s * 1.5, MOR); kat.hiz = kat.bis.ok(G.w); kat.bis.g.style.pointerEvents = 'none';
        if (!golKilit) T.tut(kat.gol, { ad: 'Gölün yeri', al: tuttu('gol'), cek: function (x, y) { if (cek('gol', x, y)) T.degisti('gx'); }, tus: function (d) { yerlestir('gol', D.gx + d * .4, D.gy); T.degisti('gx'); } }); if (!evKilit) T.tut(kat.ev, { ad: 'Evin yeri', al: tuttu('ev'), cek: function (x, y) { if (cek('ev', x, y)) T.degisti('ex'); }, tus: function (d) { yerlestir('ev', D.ex + d * .4, D.ey); T.degisti('ex'); } });
        if (!dostKilit) T.tut(kat.dost, { ad: 'Arkadaşın çıkış yeri', al: tuttu('dost'), cek: function (x, y) { if (cek('dost', x, y)) T.degisti('dx'); }, tus: function (d) { yerlestir('dost', D.dx + d * .4, D.dy); T.degisti('dx'); } });
        kat.uc = T.tutamak(svg, { ad: 'Arkadaşın hız oku', yon: 'her', al: function (x, y) { var o = dostOku(), u = dostUc(o); fark.uc = x || y ? [x - X(D.dx) - Math.cos(o.a) * u, y - Y(D.dy) - Math.sin(o.a) * u] : [0, 0]; }, cek: function (x, y) {
          var u = x - fark.uc[0] - X(D.dx), w = y - fark.uc[1] - Y(D.dy), o = dostOku(), L = Math.hypot(u, w), v; if (D.kim === 2) { v = (u * Math.cos(o.a) + w * Math.sin(o.a) - G.r - 2) / G.s - .5; T.koy('hk', v < .35 ? 0 : v); } else { v = Math.min(ENB, (L - G.r - 2) / G.s); if (v < .35) v = 0; T.koy('vx', u / (L || 1) * v); T.koy('vy', w / (L || 1) * v); } T.degisti('vx');
        }, tus: function (d) { if (D.kim === 2) T.koy('hk', D.hk + d * .3); else { var o = dostOku(); T.koy('vx', Math.cos(o.a + d * .15) * o.v); T.koy('vy', Math.sin(o.a + d * .15) * o.v); } T.degisti('vx'); } });
        /* numara iğnesi de okun ucu da tutulur: Uca dokunan parmak iğneye aktarılır */
        kat.dip = D.x.map(function (_, i) { var c = el('circle', { r: Math.max(18, G.r), fill: 'transparent' }, svg); c.style.cursor = 'grab'; c.style.touchAction = 'none'; c.addEventListener('pointerdown', function (e) { e.preventDefault(); kat.dug[i].g.dispatchEvent(new PointerEvent('pointerdown', { pointerId: e.pointerId, clientX: e.clientX, clientY: e.clientY, bubbles: true, cancelable: true })); }); return c; });
        kat.dug = D.x.map(function (_, i) { var q = igne(svg, G.r, i + 1, G.ince ? 2.5 : 4); T.tut(q.g, { ad: (i + 1) + '. zilde olacağı yer', al: function (x, y) { fark[i] = x || y ? [x - X(D.x[i]), y - Y(D.y[i])] : [0, 0]; }, cek: function (x, y) { dugum(i, (x - fark[i][0] - G.x) / G.s, (y - fark[i][1] - G.y) / G.s); T.degisti('x'); }, tus: function (d) { dugum(i, D.x[i] + d * .5, D.y[i]); T.degisti('x'); } }); return q; });
        /* zil parkın dışında, düğmelerin yanında: Hiçbir yeri örtmez */
        if (!S.zil) S.zil = zilCiz(el('svg', { 'class': 'zil', viewBox: '-40 -40 80 80', 'aria-hidden': 'true' }, $('.dugmeler', T.svg.parentNode.parentNode)), 0, 0, 37, N); yeni = true;
        kat.kart = el('g', { 'pointer-events': 'none' }, svg); kat.kart.style.display = 'none'; kat.kartKutu = el('rect', { rx: G.yazi * .45, fill: '#fff', stroke: R.ink, 'stroke-width': G.ince ? 2 : 3 }, kat.kart); kat.soz = A.yazi(kat.kart, 0, 0, '', { b: G.yazi, k: 700 });
      };
      /* parmağın tutulan şeyin neresinden tuttuğu: Şey sıçramadan gelir. Her birinin payı ayrıdır, iki çocuk aynı anda iki şeyi çekebilir */
      var fark = {}; function tuttu(ne) { return function (x, y) { var a = AD[ne]; fark[ne] = x || y ? [x - X(D[a[0]]), y - Y(D[a[1]])] : [0, 0]; }; } function cek(ne, x, y) { return yerlestir(ne, (x - fark[ne][0] - G.x) / G.s, (y - fark[ne][1] - G.y) / G.s); }
      function isaret(g, kilit) { if (!kilit) ver(A.cizgi(g, 'M0-11V11M-11 0H11M-4-7 0-11 4-7M-4 7 0 11 4 7M-7-4-11 0-7 4M7-4 11 0 7 4', 2.6, '#fff'), { transform: 'scale(' + (G.ince ? 1 : 1.55) + ')', 'pointer-events': 'none' }); }

      S.hazir = function () {
        if (Q && izB.length > 4) eski = [izB, izK]; Q = null; art = 0; son = 0; calan = 9; duman = null; izB = []; izK = []; kat.iz.textContent = ''; kat.soz.textContent = ''; kat.kart.style.display = 'none'; kat.evim.duman(null); eski.forEach(function (L, i) { ver(kat.eski[i], { d: cizYol(L) }); });
        if (kat.golBoy !== D.gol) { kat.golBoy = D.gol; kat.gol.textContent = ''; if (D.gol) { golCiz(kat.gol, GOLR[D.gol] * G.s, G.c); isaret(kat.gol, golKilit); } } kat.kisi.g.style.display = D.kim === 1 ? '' : 'none'; kat.kopek.g.style.display = D.kim === 2 ? '' : 'none'; kat.dost.style.display = D.kim ? '' : 'none'; var q = Tur(D); gosA = q.B.a; gosK = q.K ? q.K.a : 0; dizNumara();
      };
      function cizYol(L) { return L.map(function (p, i) { return (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1); }).join(''); }
      S.basla = function () { Q = Tur(D); izB = [[Q.B.x, Q.B.y]]; izK = Q.K ? [[Q.K.x, Q.K.y]] : []; son = 0; nokta(0); };
      S.yer = function () { return Q ? { x: Q.B.x, y: Q.B.y, son: Q.B.son, kx: Q.K && Q.K.x, ky: Q.K && Q.K.y, kson: Q.K && Q.K.son, t: Q.t, bitti: Q.bitti, bulus: Q.bulus } : null; };
      function nokta(n) { [[Q.B, MOR], [Q.K, D.kim === 2 ? '#8E5B2A' : KIR]].forEach(function (p) { if (!p[0] || p[0].son) return; var b = n % 4 === 0; el('circle', { cx: X(p[0].x), cy: Y(p[0].y), r: b ? G.s * .13 : G.s * .06, fill: b ? '#fff' : p[1], stroke: p[1], 'stroke-width': b ? G.s * .07 : 0 }, kat.iz); }); }

      S.ciz = function () {
        var i, p, x, y, u, dx, dy, d = 'M' + X(BAS[0]) + ' ' + Y(BAS[1]), gid = !!Q, ox = [], oy = [], b = Q ? Q.B : { x: BAS[0], y: BAS[1], yol: 0, v: 0 }, o = dostOku();
        for (i = 0; i < N; i++) { ox.push(D.x[i]); oy.push(D.y[i] + (i === 2 ? S.oynat * .9 : 0)); d += 'L' + X(ox[i]).toFixed(1) + ' ' + Y(oy[i]).toFixed(1); } kat.yol.forEach(function (e) { e.setAttribute('d', d); });
        yer(kat.gol, X(D.gx - S.oynat * .5), Y(D.gy)); yer(kat.ev, X(D.ex + S.oynat * .35), Y(D.ey));
        for (i = 0; i < N; i++) { p = i ? [ox[i - 1], oy[i - 1]] : BAS; x = X(ox[i]); y = Y(oy[i]); if (i) kat.oklar[i].ciz(X(p[0]), Y(p[1]), gid ? 0 : x - X(p[0]), gid ? 0 : y - Y(p[1])); kat.dug[i].ciz(x, y, aci[i], uz[i]); yer(kat.dip[i], x, y); }
        /* birinci ok bisikletlinin kendi okudur; yolda da aynı ok kalır, boyu o zilin süratidir */
        kat.bis.ciz(X(b.x), Y(b.y), gosA, b.yol * G.s); kat.hiz.ciz((gid ? b.v : Math.hypot(ox[0] - BAS[0], oy[0] - BAS[1])) * G.s);
        if (D.kim) {
          var k = Q ? Q.K : { x: D.dx, y: D.dy, yol: 0, v: o.v }, L = k.v * G.s, c = Math.cos(gosK), w = Math.sin(gosK); yer(kat.dost, X(k.x), Y(k.y)); if (D.kim === 1) { kat.kisi.ciz(0, 0, gosK, k.yol * G.s); kat.kisiOk.ciz(L); } else kat.kopek.ciz(0, 0, gosK, k.yol * G.s, { kuyruk: Math.sin(kuy), suda: k.suda });
          kat.dostOk.ciz(X(k.x) + c * .5 * G.s, Y(k.y) + w * .5 * G.s, D.kim === 2 ? c * L : 0, D.kim === 2 ? w * L : 0); u = dostUc(o); kat.uc.yer(X(D.dx) + Math.cos(o.a) * u, Y(D.dy) + Math.sin(o.a) * u);
        } else kat.dostOk.ciz(0, 0, 0, 0);
        kat.uc.g.style.display = D.kim && !gid && !dostKilit ? '' : 'none'; kat.dug.forEach(function (q, i) { q.g.style.display = kat.dip[i].style.display = gid ? 'none' : ''; }); S.zil.ciz(Q ? Q.t / ZIL : 0, calan);
      };
      S.kare = function (dt) {
        calan += dt; kuy += dt * (Q && Q.K && Q.K.son ? 17 : Q ? 11 : A.az ? 0 : 5); if (duman !== null) { duman += dt; kat.evim.duman(duman); }
        if (Q && T.gidiyor && !Q.bitti) {
          art += dt; while (art > 1 / 240 && !Q.bitti) { Q.adim(1 / 240); art -= 1 / 240; var n = Math.floor(Q.t / ZIL * 4 + 1e-6); if (n > son) { son = n; nokta(n); if (n % 4 === 0) { calan = 0; A.ses.zil(.8); } } } izB.push([Q.B.x, Q.B.y]); if (Q.K) izK.push([Q.K.x, Q.K.y]);
          /* göle gelene köpek sonradan yetişirse kart da değişir */
          var yetis = Q.K && Q.K.son === 'yetişti', m = yetis ? 'Köpek yetişti' : { 'ev': 'Eve vardı', 'göl': 'Göle geldi', 'buluştu': 'Buluştular' }[Q.B.son];
          if (m && m !== kat.soz.textContent) { var iki = Q.bulus || yetis, f = G.yazi, x = iki ? (Q.B.x + Q.K.x) / 2 : Q.B.x, y = Y(iki ? Math.min(Q.B.y, Q.K.y) : Q.B.y) - G.s * .8 - f * .75, alt = Y(iki ? Math.max(Q.B.y, Q.K.y) : Q.B.y) + G.s * .8 + f * .75; if (Q.B.son === 'ev') { x = D.ex; y = Y(D.ey) - G.s * .85 - f; duman = 0; }
            kat.soz.textContent = m; kat.kart.style.display = ''; var w = kat.soz.getBBox().width / 2 + f * .55; if (y < f) y = alt; ver(kat.soz, { x: 0, y: f * .35 }); ver(kat.kartKutu, { x: -w, y: -f * .8, width: 2 * w, height: f * 1.6 }); yer(kat.kart, A.sinir(X(x), w + 6, G.en - w - 6), y); T.soyle(m + '.'); }
        }
        if (Q) { gosA = donus(gosA, Q.B.a, dt); if (Q.K) gosK = donus(gosK, Q.K.a, dt); } var doner = false; if (!Q) aci = aci.map(function (a, i) { uz[i] += (boy[i] - uz[i]) * (1 - Math.exp(-dt * 10)); if (Math.abs(boy[i] - uz[i]) < .3) uz[i] = boy[i]; var k = donus(a, yon[i], dt * .8), son = Math.abs(k - a) < .002; if (!son || uz[i] !== boy[i]) doner = true; return son ? yon[i] : k; }); if (Q || doner || D.kim === 2 || calan < 1.2) S.ciz();
      };
      return S;
    }
  }, { gorev: { soru: 'Köpek yetişmeden eve nasıl varır?', kur: { x: [3.1, 4.7, 6.3, 7.9, 9.5], y: [3.2, 3.2, 3.2, 3.2, 3.2], ex: 18, ey: 3.2, gx: 9.6, gy: 3.3, gol: 2, kim: 2, dx: 13.6, dy: 3.2, hk: 2.6 }, kilit: ['ev', 'gol', 'golyeri', 'kim', 'dost'] } });

  /* ================= 10. Uçak: aynı çocuk, önce içeriden, sonra dışarıdan ================= */
  A.sahne('ucak', function (kok) {
    var svg = resim(kok), V, kamera, dis, bulut, yerg, zz, z = 0, t = 0, UC = [[0, .3, 1], [330, .12, .8], [640, .4, 1.15], [980, .16, .9], [1240, .34, .7]];
    function bulutCiz(ust, r) { var g = el('g', {}, ust); el('path', { d: 'M' + -r * 1.5 + ' ' + r * .5 + 'a' + r * .5 + ' ' + r * .5 + ' 0 0 1 ' + r * .3 + ' ' + -r * .95 + 'a' + r * .85 + ' ' + r * .85 + ' 0 0 1 ' + r * 1.6 + ' ' + -r * .15 + 'a' + r * .55 + ' ' + r * .55 + ' 0 0 1 ' + r * 1 + ' ' + r * 1.1 + 'Z', fill: '#fff', stroke: '#B9C5DA', 'stroke-width': 4, 'stroke-linejoin': 'round' }, g); return g; }
    function ciz() {
      var k = A.yumusak(z), s = V.s0 * Math.pow(V.s1 / V.s0, k); yer(kamera, V.x0 + (V.x1 - V.x0) * k, V.y0 + (V.y1 - V.y0) * k, ' scale(' + s.toFixed(4) + ')'); dis.style.opacity = k; bulut.forEach(function (b, i) { var p = UC[i], w = V.w + 320; yer(b, w - 160 - ((p[0] * w / 1400 + t * 150 * p[2]) % w), V.h * p[1]); }); var W = V.tur; yer(yerg, -(t * 210 % W), 0);
      zz.forEach(function (e, i) { var u = (t * .3 + i / 3) % 1; yer(e, 34 + u * 30, -168 - u * 46, ' scale(' + (.6 + u * .5).toFixed(3) + ')'); e.style.opacity = A.az ? 1 : Math.min(1, u * 5, (1 - u) * 3); });
    }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 420], [480, 420]); if (V.dik) { V.s0 = 1.02; V.x0 = 232; V.y0 = 276; V.s1 = .235; V.x1 = 232; V.y1 = 190; } else { V.s0 = 1.08; V.x0 = 620; V.y0 = 286; V.s1 = .42; V.x1 = 600; V.y1 = 196; }
        var kes = 'uckes', dt = [], i; el('rect', { x: 0, y: 0, width: V.w, height: V.h, rx: 16 }, el('clipPath', { id: kes }, svg)); var ic = el('g', { 'clip-path': 'url(#' + kes + ')' }, svg); el('rect', { x: 0, y: 0, width: V.w, height: V.h, fill: '#CFE5F8' }, ic); dis = el('g', {}, ic); bulut = UC.map(function (p) { return bulutCiz(dis, (V.dik ? 24 : 34) * p[2]); });
        V.tur = 640; yerg = el('g', {}, dis); var yy = V.h - 50, n = Math.ceil(V.w / V.tur) + 1, d = 'M0 ' + (V.h + 20) + 'V' + yy; for (i = 0; i < n; i++) d += 'q160 -46 320 0t320 0'; el('path', { d: d + 'V' + (V.h + 20) + 'Z', fill: CIM, stroke: R.ink, 'stroke-width': 4, 'stroke-linejoin': 'round' }, yerg); for (i = 0; i < n; i++) [[90, -14], [138, -18], [430, 16], [560, 12]].forEach(function (p) { var x = i * V.tur + p[0], y = yy + p[1] + 4; A.cizgi(yerg, 'M' + x + ' ' + y + 'v-10', 4); el('circle', { cx: x, cy: y - 18, r: 11, fill: AGAC, stroke: R.ink, 'stroke-width': 3 }, yerg); });
        kamera = el('g', {}, ic); var g = kamera, I = R.ink;                      // uçak: (0, 0) kabin zemininin ortası, kabin 760 x 330
        A.sekil(g, 'M-900-120L-1130-430H-990L-700-250Z', '#C3D3EA', 9); A.sekil(g, 'M-1080 20Q-1010-250-620-270H640Q980-262 1090-60 1090 20 900 60 760 92 560 96H-560Q-900 86-1080 20Z', '#fff', 9); el('path', { d: 'M-1058 22Q-850 40-560 40H-430M430 40H700Q900 36 1062 0', fill: 'none', stroke: MOR, 'stroke-width': 22 }, g); A.sekil(g, 'M905-196Q1000-168 1046-102L930-108Q908-150 905-196Z', '#BBDCF7', 8); A.sekil(g, 'M-1000-70L-1190-130H-1080L-860-70Z', '#C3D3EA', 8);
        [-640, -540, 540, 640, 740].forEach(function (x) { A.kutu(g, x - 24, -160, 48, 66, 22, '#BBDCF7', 7); }); A.kutu(g, -400, -250, 800, 268, 34, '#F7F9FC', 7); el('path', { d: 'M-396-6H396V-2Q392 14 366 14H-366Q-392 14-396-2Z', fill: '#D8E2EF' }, g); A.cizgi(g, 'M-396-6H396', 5); A.cizgi(g, 'M-372-212H372', 5, '#D3DBE8');
        [-230, 20, 250].forEach(function (x) { A.kutu(g, x - 32, -186, 56, 76, 24, '#E3E9F2', 5); A.cizgi(g, 'M' + (x - 14) + '-128h20', 5, GRI); });
        [-200, 0, 200].forEach(function (x) { A.cizgi(g, 'M' + (x - 34) + '-8V-46M' + (x + 14) + '-8V-46', 8); el('path', { d: 'M' + (x - 62) + '-160Q' + (x - 42) + '-172 ' + (x - 30) + '-156L' + (x - 16) + '-70H' + (x + 28) + 'Q' + (x + 38) + '-58 ' + (x + 28) + '-44H' + (x - 36) + 'Q' + (x - 46) + '-46 ' + (x - 48) + '-58Z', fill: '#7FA8DC', stroke: I, 'stroke-width': 5, 'stroke-linejoin': 'round' }, g); });
        var c = A.cocuk({ ust: '#A995DE', uzun: true, sac: '#4A2C22', kal: [0, -44], om: [-9, -75], el: [[16, -46], [18, -44]], ayak: [[27, -12], [32, -12]], agiz: 0 }).replace(/<circle cx="(2|10\.500)" cy="2" r="1\.900"[^>]*>/g, function (m, x) { return '<path d="M' + (x - 3) + ' 2q3 3 6 0" fill="none" stroke="' + I + '" stroke-width="2.200"/>'; }).replace(/<path d="M2\.500 9H11"[^>]*>/, '<path d="M5 9.500H9" fill="none" stroke="' + I + '" stroke-width="2.200"/>');
        var ck = el('g', { transform: 'translate(-6 6) scale(1.42)' }, g); ck.innerHTML = c; A.cizgi(g, 'M96-8V-84M66-84H132', 7); A.kutu(g, 100, -112, 22, 26, 4, '#fff', 4.5);
        zz = [0, 1, 2].map(function () { return A.cizgi(g, 'M-9-10H9L-9 10H9', 5, '#4B5670'); }); A.sekil(g, 'M-330 74H-60L-250 210H-350Z', '#C3D3EA', 9); A.sekil(g, 'M-250 118q0-22 22-22h96q26 0 26 24t-26 24h-96q-22 0-22-26Z', '#fff', 8); ciz();
      },
      git: function (k, canli) { if (!k) { z = 0; } else if (k === 1 && canli && !A.az) { z = 0; A.yuru(1.8, function (q) { z = q; }); } else z = 1; ciz(); },
      kare: function (dt) { if (A.az) return; t += dt; ciz(); }
    };
  });

  $('#phet').onclick = function () { A.ac({ baslik: 'PhET: Vektör Toplama', phet: 'https://phet.colorado.edu/sims/html/vector-addition/latest/vector-addition_tr.html' }); };
  A.basla({ dosya: '__AD__', yol: ['Giriş', 'Kavramlar', 'Deney', 'Tartışma'] });
})();

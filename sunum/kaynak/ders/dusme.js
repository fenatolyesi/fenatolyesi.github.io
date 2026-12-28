/* Düşme ve atış: slaytların sahneleri. Yerleri ve sözleri ders/dusme.html içinde.
   Hesap metre ve saniyeyledir, yukarısı artıdır. Hava, süratin karesiyle artan bir kuvvetle geri iter (a = -k u |u|). Renkler: mavi yana gidiş, kırmızı aşağı yukarı gidiş, mor çekim, yeşil havanın direnci, sarı atış. */
(function () {
  'use strict';
  var A = window.Sunum, R = A.renk, el = A.el, ver = A.ver, $ = A.$, YER = 9.8, AYG = 1.62, PI = Math.PI, RUZGAR = 4;
  var YESIL = '#2E9E6B', MOR = '#8A63D2', SOLUK = '#AEBDD6', GRI = '#8C9BB5';
  /* r: çizilen ve çarpan yarıçap; gr, m: havanın direnci için gerçek yarıçap ve kütle; e: sekme; b: dönmeye direnme (içi boş 2/3, dolu 2/5) */
  var TOP = [{ ad: 'basket', r: .12, gr: .12, m: .6, e: .76, b: .667 }, { ad: 'pinpon', r: .07, gr: .02, m: .0027, e: .82, b: .667 }, { ad: 'gülle', r: .085, gr: .05, m: 4, e: .12, b: .4 }, { ad: 'plaj', r: .15, gr: .15, m: .06, e: .6, b: .667 }, { ad: 'bilye', r: .1, gr: .1, m: 2, e: .34, b: .4 }];          // sonuncusu yalnız 5. ekranda
  TOP.forEach(function (t) { t.k = .5 * 1.2 * .5 * PI * t.gr * t.gr / t.m; });
  var CEMBER = .3, PANYA = CEMBER + .062, DIREK = .88, FILE = .42,          // çember gerçekten (0,23) biraz geniştir: telefonda parmakla nişan alınabilsin
     resim = function (kok) { return $('.resim svg', kok); };
  function ekle() { var s = {}; Array.prototype.forEach.call(arguments, function (o) { for (var k in o) s[k] = o[k]; }); return s; }
  function ara(a, b, k) { return a + (b - a) * k; }
  function gec(k) { return k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k); }

  /* ================= HESAP =================
     Bir atışın bütün yolu baştan hesaplanır (saniyede 480 adım), sahne bu yolu oynatır: Sonuç bilgisayarın hızına bağlı olmaz.
     o: { x, y, vx, vy, w, top, g, hava, ruzgar (1, -1), pota: {x, y}, engel: [...], e, yuv, sure, kisa: yere değince biter }
     engel: { a: [x, y], b: [x, y], r, e } iki ucu yuvarlak çubuk ya da { x0, y0, x1, y1, e } kutu. Yer y = 0 */
  function At(o) {
    var B = TOP[o.top || 0], g = o.g || YER, k = o.hava === 0 ? 0 : o.k === undefined ? B.k : o.k, r = B.r, rz = k ? (o.ruzgar || 0) * RUZGAR : 0, L = o.engel || [], P = o.pota, eTop = o.e === undefined ? B.e : o.e, yuv = (o.yuv || .35) * g / YER, sure = o.sure || 40;
    var x = o.x, y = o.y, vx = o.vx, vy = o.vy, w = o.w === undefined ? 2.5 : o.w, aci = 0, t = 0, h = 1 / 480, n = 0, yol = [x, y, 0], duran = 0, U = { ilk: null, girdi: null, dur: false, carp: 0, enUst: y }, yerde = false, duz = false, deg = 0, enHz = 0, sx = x, sy = y, tut = B.m < .1 ? 1.15 : B.m > 2 ? .15 : 1;
    function carp(nx, ny, d, e, zemin) {
      x += nx * d; y += ny * d; var vn = vx * nx + vy * ny; if (vn >= 0) return; var otur = -vn < .3, jn = -(1 + (otur ? 0 : e * eTop)) * vn; vx += jn * nx; vy += jn * ny;
      var tx = ny, ty = -nx, s = vx * tx + vy * ty + w * r, jt = A.sinir(-s / (1 + 1 / B.b), -.45 * jn, .45 * jn); vx += jt * tx; vy += jt * ty; w += jt / (B.b * r); if (!otur) U.carp++;
      if (otur) { deg++; if (ny > .5) yerde = true; if (ny > .9999) duz = true; } if (otur && ny > .9999) { if (zemin && U.iz === undefined) U.iz = t; var v = vx * tx + vy * ty, y2 = Math.max(0, Math.abs(v) - (yuv + .3 * Math.abs(v)) * h) * (v < 0 ? -1 : 1); vx += (y2 - v) * tx; vy += (y2 - v) * ty; if (Math.abs(w * r + v) < .05) w = -y2 / r; else w *= 1 - 2 * h; }
      if (zemin && U.ilk === null) { U.ilk = t; U.ilkX = x; } else if (zemin && !otur && t - U.ilk > .1 && U.iz === undefined) U.iz = t;
    }
    function cubuk(q) { var ax = q.a[0], ay = q.a[1], bx = q.b[0] - ax, by = q.b[1] - ay, m = bx * bx + by * by, u = m ? A.sinir(((x - ax) * bx + (y - ay) * by) / m, 0, 1) : 0, dx = x - ax - bx * u, dy = y - ay - by * u, d = Math.hypot(dx, dy), R2 = r + q.r; if (d < R2 && d > 1e-9) carp(dx / d, dy / d, R2 - d, q.e); }
    function kutu(q) {
      if (x + r <= q.x0 || x - r >= q.x1 || y + r <= q.y0 || y - r >= q.y1) return; var cx = A.sinir(x, q.x0, q.x1), cy = A.sinir(y, q.y0, q.y1), dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy);
      if (d > 1e-9) { if (d < r) carp(dx / d, dy / d, r - d, q.e); return; } var s = x - q.x0, a = q.x1 - x, u = q.y1 - y, en = Math.min(s, a, u); if (en === u) carp(0, 1, u + r, q.e); else if (en === s) carp(-1, 0, s + r, q.e); else carp(1, 0, a + r, q.e);
    }
    while (t < sure) {
      var ru = rz * (y < 1 ? .3 + .7 * Math.max(0, y) : 1), ux = vx - ru, u = Math.hypot(ux, vy), ax = -k * u * ux, ay = -g - k * u * vy;                  // yere yakın rüzgâr daha zayıftır
      if (P && y < P.y + .02 && y > P.y - FILE && Math.abs(x - P.x) < CEMBER + .02) { var f = tut * gec((P.y + .02 - y) / .1) * gec((y - P.y + FILE) / .1) * gec((CEMBER + .02 - Math.abs(x - P.x)) / .05); ax -= f * ((x - P.x) * 170 + vx * 34); if (vy < 0) ay -= f * vy * 3; }          // file topu ortaya toplar, biraz yavaşlatır
      var oy = y; vx += ax * h; vy += ay * h; x += vx * h; y += vy * h; aci += w * h; t += h; yerde = duz = false; deg = 0; if (y > U.enUst && U.ilk === null) U.enUst = y;
      if (P && oy >= P.y && y < P.y && Math.abs(x - P.x) < CEMBER && U.girdi === null) { U.girdi = t; U.once = U.carp; }
      for (var i = 0; i < L.length; i++) if (L[i].a) cubuk(L[i]); else kutu(L[i]);
      if (y < r) carp(0, 1, r - y, 1, true);
      if (++n % 2 === 0) yol.push(x, y, aci);
      var hz = Math.hypot(vx, vy); duran = yerde && (duz || deg > 1) && hz < .03 ? duran + h : 0; enHz = Math.max(enHz, hz); if (n % 240 === 0) { if (yerde && (duz || deg > 1) && enHz < .3 && Math.hypot(x - sx, y - sy) < .003) duran = 1; sx = x; sy = y; enHz = 0; }          // rüzgârla bir köşeye dayanmış, yerinde titreyen top da durmuş sayılır
      if (duran > .15) { U.dur = true; break; } if (o.kisa && U.ilk !== null) break; if (x > 70 || x < -14) break;
    }
    U.sure = t; U.x = x; U.y = y; U.r = r; U.son = yol.length / 3 - 1;
    U.an = function (z) { var i = A.sinir(z * 240, 0, U.son), a = Math.floor(i), c = Math.min(U.son, a + 1), q = i - a; a *= 3; c *= 3; return { x: ara(yol[a], yol[c], q), y: ara(yol[a + 1], yol[c + 1], q), a: ara(yol[a + 2], yol[c + 2], q) }; };
    return U;
  }
  /* (x, y) noktasından aci ile atılan top (px, py) noktasından inerken geçsin: sürati arayarak bulur */
  function nisan(o, px, py, aci) {
    var a = 1, b = 20, i, v; for (i = 0; i < 30; i++) { v = (a + b) / 2; if (gider(v) < px) a = v; else b = v; } return { vx: v * Math.cos(aci), vy: v * Math.sin(aci), v: v };
    function gider(v) { var x = o.x, y = o.y, ux = v * Math.cos(aci), uy = v * Math.sin(aci), h = 1 / 480, k = o.hava === 0 ? 0 : TOP[o.top || 0].k, s; for (var j = 0; j < 9600; j++) { s = Math.hypot(ux, uy); ux -= k * s * ux * h; uy -= ((o.g || YER) + k * s * uy) * h; x += ux * h; y += uy * h; if (uy < 0 && y < py) return x; } return x; }
  }
  /* potanın çarpan yerleri: çemberin iki ucu, panya, eğik kol, direk */
  function potaEngel(p) { return [{ a: [p.x - CEMBER, p.y], b: [p.x - CEMBER, p.y], r: .01, e: .75 }, { a: [p.x + CEMBER, p.y], b: [p.x + CEMBER + .05, p.y], r: .01, e: .75 }, { a: [p.x + PANYA, p.y - .04], b: [p.x + PANYA, p.y + .74], r: .03, e: .85 }, { a: [p.x + PANYA + .02, p.y + .3], b: [p.x + DIREK, p.y - .12], r: .035, e: .7 }, { a: [p.x + DIREK, p.y - .12], b: [p.x + DIREK, 0], r: .045, e: .7 }]; }
  function cocukEngel(x, h) { return [{ a: [x, h + .25], b: [x, h + .95], r: .13, e: .5 }, { a: [x, h + 1.16], b: [x, h + 1.16], r: .14, e: .5 }]; }
  /* topun elden çıktığı yer: çocuğun ayaklarına göre */
  var EL = { x: .215, y: 1.42 };

  /* ================= ÇİZİMLER ================= */
  /* top: yarıçapı p piksel; yer(x, y, açı) */
  function topKur(ust, tur, p, w) {
    var g = el('g', {}, ust), ic = el('g', {}, g); w = w || A.sinir(p * .16, 1.6, 5); var ince = Math.max(1.1, w * .72), k = p - w / 2;
    if (tur === 3) { el('circle', { r: k, fill: '#fff' }, ic); [0, 1, 2].forEach(function (i) { var a = i * 2 * PI / 3, b = a + PI / 3; el('path', { d: 'M0 0L' + k * Math.cos(a) + ' ' + k * Math.sin(a) + 'A' + k + ' ' + k + ' 0 0 1 ' + k * Math.cos(b) + ' ' + k * Math.sin(b) + 'Z', fill: '#2A9D8F', stroke: R.ink, 'stroke-width': ince * .8, 'stroke-linejoin': 'round' }, ic); }); el('circle', { r: k, fill: 'none', stroke: R.ink, 'stroke-width': w }, g); }
    else { el('circle', { r: k, fill: ['#D08A4E', '#fff', '#55617A', '', '#2A9D8F'][tur], stroke: R.ink, 'stroke-width': w }, g); if (tur === 0) A.cizgi(ic, 'M0 ' + -k + 'V' + k + 'M' + -k + ' 0H' + k + (p > 7 ? 'M' + -k * .72 + ' ' + -k * .7 + 'Q' + -k * .12 + ' 0 ' + -k * .72 + ' ' + k * .7 + 'M' + k * .72 + ' ' + -k * .7 + 'Q' + k * .12 + ' 0 ' + k * .72 + ' ' + k * .7 : ''), ince); if (tur === 1 && p > 7) A.cizgi(ic, 'M' + -k * .8 + ' ' + -k * .3 + 'Q0 ' + k * .15 + ' ' + k * .8 + ' ' + -k * .3, ince * .7, GRI); g.appendChild(ic); }
    return { g: g, yer: function (x, y, a) { ver(g, { transform: 'translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ')' }); if (a !== undefined) ver(ic, { transform: 'rotate(' + (-a * 180 / PI % 360).toFixed(1) + ')' }); } };
  }
  function tuy(ust, p) {
    var g = el('g', {}, ust); el('path', { d: 'M-1.150 .1C-.7-.62 .5-.66 1.250-.16 .75 .42-.4 .5-1.150 .1Z', transform: 'scale(' + p + ')', fill: '#fff', stroke: R.ink, 'stroke-width': .13, 'stroke-linejoin': 'round' }, g);
    el('path', { d: 'M-1.600 .26Q-.2-.02 .85-.13M-.3 0-.02-.34M.2-.06 .46-.34M-.1 0 .22 .24', transform: 'scale(' + p + ')', fill: 'none', stroke: R.ink, 'stroke-width': .12, 'stroke-linecap': 'round' }, g);
    return { g: g, yer: function (x, y, a) { ver(g, { transform: 'translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ') rotate(' + (a || 0).toFixed(1) + ')' }); } };
  }
  /* zemin: parke ya da Ay toprağı; üst yüzü y'de, k kalınlığında */
  function zemin(ust, x0, x1, y, k, s, ay, dolgu) {
    var g = el('g', {}, ust), i, d = ''; el('rect', { x: x0, y: y, width: x1 - x0, height: k, fill: ay ? '#CDD1DC' : '#DDB07A' }, g); if (dolgu) el('rect', { x: x0, y: y + k, width: x1 - x0, height: dolgu, fill: ay ? '#CDD1DC' : R.zemin }, g);
    if (ay) { for (i = x0 + s * .5; i < x1 - s * .5; i += s * 1.7) d += 'M' + (i - s * .2) + ' ' + (y + k * .5) + 'a' + s * .2 + ' ' + k * .16 + ' 0 1 0 ' + s * .4 + ' 0a' + s * .2 + ' ' + k * .16 + ' 0 1 0 ' + -s * .4 + ' 0'; el('path', { d: d, fill: '#AEB4C4' }, g); }
    else { for (i = x0 + s * .6; i < x1 - 3; i += s * .95) d += 'M' + i + ' ' + (y + 2) + 'V' + (y + k); A.cizgi(g, d, Math.max(1.4, k * .06), '#A97B45'); }
    A.cizgi(g, 'M' + x0 + ' ' + y + 'H' + x1, Math.max(2.5, Math.min(5, s * .05))); return g;
  }
  /* atan çocuk: (x, y) ayaklarının ortası, s: metrenin pikseli. dip: dizini kırışı, sal: topu bırakışı, din: kollarını indirişi (hepsi 0..1), rr: tuttuğu topun yarıçapı (metre) */
  function atanKur(ust, s, gorunus) {
    var g = el('g', {}, ust), ic = el('g', { transform: 'scale(' + s * .01125 + ')' }, g), son = '';
    return { g: g, ciz: function (x, y, dip, sal, din, rr) {
      ver(g, { transform: 'translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ')' }); var q = (rr || .12) / .01125, cx = 19, cy = -126 + dip * 11, om = [0, -82 + dip * 10], kal = [-dip * 4, -50 + dip * 11];
      var e = [[cx - q * .72, cy + q * .7], [cx + q * .78, cy + q * .62]], b = [[27, -112], [37, -103]], d = [[-9, -35], [13, -36]]; e = e.map(function (p, i) { return [0, 1].map(function (j) { return ara(ara(p[j], b[i][j], sal), d[i][j], din); }); });
      var m = A.cocuk(ekle({ ust: '#7259B8', sac: '#4A2C22' }, gorunus, { kal: kal, om: om, el: e, ayak: [[-11, 0], [9, 0]] })); if (gorunus && gorunus.kask) m += '<circle cx="' + (om[0] + 1) + '" cy="' + (om[1] - 22) + '" r="22.500" fill="rgba(207,232,247,.22)" stroke="#C9D3E6" stroke-width="3.600"/>'; if (m !== son) { son = m; ic.innerHTML = m; }
    } };
  }
  var ASTRONOT = { ust: '#F3F6FB', alt: '#C9D3E6', kask: 1 };
  function atisPoz(t) { return { dip: t < 0 ? Math.sin(PI * A.sinir((t + .3) / .3, 0, 1)) : 0, sal: gec(t / .12), din: gec((t - .8) / .5) }; }          // t: topun elden çıkmasından beri geçen süre
  /* pota: arka (direk, panya, çemberin arkası) topun ardında, ön (file, çemberin önü) topun önünde durur */
  function potaKur(arka, on, p, s, koyu) {
    var X = function (m) { return (p.x + m) * s; }, Y = function (m) { return -(p.y + m) * s; }, w = A.sinir(s * .045, 2, 4.5), ry = s * .05, n = s < 70 ? 3 : 4, KOL = '#B9C5DA', C = koyu ? '#E8EEF8' : R.ink;
    var d = 'M' + X(DIREK) + ' 0V' + Y(-.12) + 'L' + X(PANYA + .04) + ' ' + Y(.3); A.cizgi(arka, d, s * .09 + w * 1.4); A.cizgi(arka, d, s * .09 - w * .4, KOL);
    ver(A.kutu(arka, X(PANYA - .03), Y(.77), s * .06, s * .84, s * .02, koyu ? GRI : '#fff', w), { stroke: C }); A.cizgi(arka, 'M' + X(CEMBER) + ' ' + Y(0) + 'H' + X(PANYA - .03), w * 1.6, C); A.cizgi(arka, 'M' + X(-CEMBER) + ' ' + Y(0) + 'A' + CEMBER * s + ' ' + ry + ' 0 0 1 ' + X(CEMBER) + ' ' + Y(0), w * 1.25, C);
    var file = el('path', { fill: 'none', stroke: C, 'stroke-width': Math.max(1.1, w * .42), 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, on); A.cizgi(on, 'M' + X(-CEMBER) + ' ' + Y(0) + 'A' + CEMBER * s + ' ' + ry + ' 0 0 0 ' + X(CEMBER) + ' ' + Y(0), w * 1.25, C);
    /* b: top (metre) ya da null; c: çemberden geçeli kaç saniye oldu */
    return { ciz: function (b, c) {
      var J = 4, N = [], j, i, yayin = c > .1 ? Math.exp(-(c - .1) * 5) * Math.sin((c - .1) * 17) : 0, top = b && b.y < p.y + b.r * .4 && b.y > p.y - FILE - b.r && Math.abs(b.x - p.x) < CEMBER + .05;
      for (j = 0; j <= J; j++) { var f = j / J, my = -FILE * f * (1 + .16 * yayin * f), gen = ara(CEMBER, .135, Math.pow(f, .8)) * (1 + .22 * yayin * f), sl = gen, sa = gen; if (top && j) { var dy = p.y + my - b.y, q = b.r * b.r - dy * dy, bx = b.x - p.x; if (q > 0) { q = Math.sqrt(q) + .012; if (c !== undefined && c >= 0) { sl = Math.max(sl, q - bx); sa = Math.max(sa, q + bx); } } } N.push([my, -sl, sa]); }
      function nokta(j, f) { return X(ara(N[j][1], N[j][2], f)).toFixed(1) + ' ' + (Y(N[j][0]) + ry * Math.sin(PI * f) * (1 - j / J * .4)).toFixed(1); }
      var d = ''; [0, 1].forEach(function (yon) { for (i = 0; i <= n; i++) { var u = i / n, y = yon ? 1 : -1, s2 = 'M' + nokta(0, u); for (j = 1; j <= J; j++) { u += y / n / 2; if (u > 1.0001) { u = 1 - (u - 1); y = -y; } if (u < -.0001) { u = -u; y = -y; } s2 += 'L' + nokta(j, A.sinir(u, 0, 1)); } d += s2; } }); ver(file, { d: d });
    } };
  }
  function duvarKur(ust, x, h, s) { var w = .3 * s, g = el('g', {}, ust), d = '', t = .2 * s, n = Math.ceil(h / .2 - .01), i, k = A.sinir(s * .045, 2, 4.5); if (h < .05) return g; el('rect', { x: x * s - w / 2, y: -h * s, width: w, height: h * s, fill: '#DDA58F' }, g); for (i = 1; i < n + 1; i++) { var y = -Math.min(i * .2, h) * s; if (i < n) d += 'M' + (x * s - w / 2) + ' ' + y + 'h' + w; d += 'M' + (x * s + (i % 2 ? -.12 : .2) * w) + ' ' + y + 'V' + -(i - 1) * t; } A.cizgi(g, d, k * .5, '#A86A55'); A.kutu(g, x * s - w / 2, -h * s, w, h * s, k * .6, 'none', k); return g; }
  /* çocuğun üstünde durduğu yükseltici */
  function yukseltici(ust, x, h, s) { var w = 1.06 * s, g = el('g', {}, ust), k = A.sinir(s * .045, 2, 4.5), d = '', i; if (h > .02) { A.kutu(g, x * s - w * .4, -h * s, w * .8, h * s, 0, '#C9D3E6', k); for (i = .2; i < h - .05; i += .2) d += 'M' + (x * s - w * .4) + ' ' + -i * s + 'h' + w * .8; A.cizgi(g, d, k * .5, GRI); } A.kutu(g, x * s - w / 2, -h * s, w, .09 * s, k * .8, '#5B6E94', k); return g; }
  /* eşit zaman aralıklarıyla konan noktalar: seyrekse hızlı gidiyor demektir. N: [[x, y], ...] metre */
  function izCiz(yol, N, s) { ver(yol, { d: N.map(function (q) { return 'M' + (q[0] * s).toFixed(1) + ' ' + (-q[1] * s).toFixed(1) + 'h.01'; }).join('') }); }
  function izYolu(ust, renk, w) { return el('path', { fill: 'none', stroke: renk, 'stroke-width': w, 'stroke-linecap': 'round' }, ust); }

  /* ================= 1. Kapak ve 11. Kapanış: çocuk atar, top potadan geçer ================= */
  function basket(kok, yatay, dik, izli) {
    var svg = resim(kok), Q, U, t = -1, kisi, topu, pota, iz, cam, N, don = 0;
    function ciz() {
      if (!topu) return; var z = Math.max(0, t), q = U.an(z), p = atisPoz(t); kisi.ciz(Q.c * Q.s, 0, p.dip, p.sal, p.din); topu.yer(q.x * Q.s, -(q.y - (t < 0 ? p.dip * .124 : 0)) * Q.s, q.a); topu.g.style.opacity = t < -.9 ? A.sinir((t + 1.3) / .3, 0, 1) : t > Q.son ? A.sinir(1 - (t - Q.son) / .4, 0, 1) : 1; pota.ciz({ x: q.x, y: q.y, r: U.r }, U.girdi === null ? undefined : t - U.girdi);
      if (izli) { while (t > 0 && N.length * .06 < Math.min(t, U.ilk || t)) { var a = U.an(N.length * .06); N.push([a.x, a.y]); } izCiz(iz, N, Q.s); }
    }
    return {
      boy: function () {
        var V = A.tuval(svg, yatay.boy, dik.boy); Q = V.dik ? dik : yatay; cam = el('g', { transform: 'translate(' + Q.x + ' ' + Q.y + ')' }, svg); zemin(cam, -1400, V.w + 1400, 0, Q.s * .26, Q.s, 0, V.h * 2); iz = izYolu(cam, GRI, Q.s * .075); var P = { x: Q.p, y: Q.py }, arka = el('g', {}, cam); kisi = atanKur(cam, Q.s); topu = topKur(cam, 0, TOP[0].r * Q.s); pota = potaKur(arka, el('g', {}, cam), P, Q.s);
        var b = { x: Q.c + EL.x, y: EL.y }, v = nisan(b, P.x + .01, P.y, Q.aci); U = At({ x: b.x, y: b.y, vx: v.vx, vy: v.vy, pota: P, engel: potaEngel(P).concat(cocukEngel(Q.c, 0)), sure: 12 }); Q.son = Math.min(U.sure, U.ilk + 3.4) + .4; N = []; t = -1; ciz();
      },
      git: function () { t = A.az && izli ? Q.son - .5 : -1; N = []; ciz(); }, kare: function (dt) { if (A.az) return; t += dt * (t > U.ilk ? .9 : .72); if (t > Q.son + .8) { t = -1.3; N = []; } ciz(); }
    };
  }
  A.sahne('kapak', function (kok) { return basket(kok, { boy: [1366, 470], x: 0, y: 330, s: 100, c: 6.3, p: 11.3, py: 2.55, aci: .98 }, { boy: [480, 400], x: 0, y: 250, s: 82, c: .75, p: 4.3, py: 2.25, aci: 1.05 }); });
  A.sahne('kapanis', function (kok) { return basket(kok, { boy: [1366, 420], x: 0, y: 292, s: 98, c: 5.9, p: 11.2, py: 2.5, aci: .93 }, { boy: [480, 330], x: 0, y: 200, s: 80, c: .75, p: 4.4, py: 2.1, aci: 1.02 }, true); });

  /* ================= 2. Tahmin: masadan yuvarlanan top nereye düşer? ================= */
  A.sahne('isinma', function (kok) {
    var svg = resim(kok), Q, U, t = -1, kisi, topu, iz, g, son, cam, bitti, T = A.tahmin(svg, { bas: 0, son: 1, uzak: 150, yer: function (k) { return { x: Q.x + (Q.m1 + .02 + k * (Q.W - Q.m1 - .1)) * Q.s, y: Q.y + 3 }; } });
    var ITME = .42;                                                                                  // topun elle itildiği yol (metre)
    function an() { var a = Q.v * Q.v / (2 * ITME), t1 = Q.v / a, yolu = Q.m1 - Q.t0 - ITME, t2 = t1 + yolu / Q.v; if (t <= 0) return { x: Q.t0, y: Q.m + .12, a: 0, u: -1 }; if (t < t1) return { x: Q.t0 + a * t * t / 2, y: Q.m + .12, a: -a * t * t / 2 / .12, u: -1 }; if (t < t2) { var x = Q.t0 + ITME + Q.v * (t - t1); return { x: x, y: Q.m + .12, a: -(x - Q.t0) / .12, u: -1 }; } var q = U.an(t - t2); q.a -= (Q.m1 - Q.t0) / .12; q.u = t - t2; return q; }
    function ciz() {
      var q = an(), i, N = [], tx = Math.min(q.x - .13, Q.t0 + ITME - .12), din = gec((q.x - Q.t0 - ITME - .1) / .5), hx = (tx - Q.c) / .01125, hy = -(Q.m + .13) / .01125; kisi.innerHTML = A.cocuk({ ust: '#7259B8', sac: '#4A2C22', kal: [ara(-3, 0, din), -50], om: [ara(A.sinir((hx - 30) * .5, 0, 16), 0, din), -81], el: [[ara(hx - 8, -9, din), ara(hy + 8, -34, din)], [ara(hx, 12, din), ara(hy, -35, din)]], ayak: [[-12, 0], [10, 0]] });
      topu.yer(q.x * Q.s, -q.y * Q.s, q.a); if (q.u > 0) for (i = 0; i * .045 < Math.min(q.u, U.ilk); i++) { var p = U.an(i * .045); N.push([p.x, p.y]); } izCiz(iz, N, Q.s); son.style.display = q.u > U.ilk ? '' : 'none'; if (q.u > U.ilk + .35 && !bitti) { bitti = true; A.goster(); }
    }
    return {
      boy: function () {
        var V = A.tuval(svg, [1240, 330], [480, 300]); Q = V.dik ? { x: 0, y: 205, s: 118, W: 4.05, m: .72, c: .28, m0: .6, m1: 1.5, t0: .76, v: 2.5 } : { x: 0, y: 262, s: 190, W: 6.5, m: .72, c: .36, m0: .7, m1: 1.95, t0: .87, v: 3.3 };
        cam = el('g', { transform: 'translate(0 ' + Q.y + ')' }, svg); zemin(cam, 0, V.w, 0, Q.s * .13, Q.s); g = el('g', {}, svg); iz = izYolu(cam, GRI, Q.s * .045); kisi = el('g', { transform: 'translate(' + Q.c * Q.s + ' 0) scale(' + Q.s * .01125 + ')' }, cam);
        var w = V.dik ? 3.5 : 5, a = Q.m0 * Q.s, b = Q.m1 * Q.s, h = Q.m * Q.s, k = Q.s * .075; [a + k * .7, b - k * 1.7].forEach(function (x) { A.kutu(cam, x, -h + k, k, h - k, 0, '#B9CDE8', w); }); A.kutu(cam, a, -h, b - a, k, k * .2, '#9BB5D9', w);
        U = At({ x: Q.m1, y: Q.m + .12, vx: Q.v, vy: 0, w: -Q.v / .12, e: V.dik ? .25 : .36, yuv: V.dik ? 3 : 2.2, sure: 9 }); topu = topKur(cam, 0, .12 * Q.s); son = el('g', {}, cam); A.sekil(son, 'M' + U.ilkX * Q.s + ' -8l' + -w * 2.6 + ' ' + -w * 4.2 + 'h' + w * 5.2 + 'Z', R.ink, 3);
      },
      git: function (k, canli) { bitti = false; t = k ? canli ? 0 : 30 : -1; if (k && canli) A.beklet(); if (k && !canli) bitti = true; T.ciz(g); ciz(); },
      kare: function (dt) { if (!A.k || t > 20) return; t += dt * .62; ciz(); }
    };
  });

  /* ================= 3. Tüy ile taş: çocuk ikisini tutuyor ================= */
  A.sahne('tuy', function (kok) {
    var svg = resim(kok), t = 0, Q, kisi, tuyu, tas, ok, k0 = 0;
    function ciz() {
      var u = A.az ? 0 : Math.sin(t * 1.7), s = Q.s, e = [[-42, -83 + u], [42, -83 - u * .6]]; kisi.innerHTML = A.cocuk({ ust: '#7259B8', sac: '#4A2C22', el: e, om: [0, -80], ayak: [[-12, 0], [12, 0]] }); tuyu.yer(Q.x + (e[0][0] - 3) * s, Q.y + (e[0][1] + 13) * s, 74 + u * 5); ver(tas, { transform: 'translate(' + (Q.x + (e[1][0] + 3) * s) + ' ' + (Q.y + (e[1][1] + 12) * s) + ') scale(' + s + ')' });
      ok[0].ciz(Q.x + (e[0][0] - 3) * s, Q.y + (e[0][1] + 30) * s, 0, k0 * 15 * s); ok[1].ciz(Q.x + (e[1][0] + 3) * s, Q.y + (e[1][1] + 25) * s, 0, k0 * 47 * s);
    }
    return {
      boy: function () { var V = A.tuval(svg, [1240, 430], [480, 380]); Q = V.dik ? { x: 240, y: 350, s: 2.7 } : { x: 620, y: 396, s: 3 }; zemin(svg, V.dik ? 0 : 200, V.dik ? 480 : 1040, Q.y, V.dik ? 22 : 28, V.dik ? 90 : 110); ok = [A.ok(svg, MOR, 12), A.ok(svg, MOR, 20)]; kisi = el('g', { transform: 'translate(' + Q.x + ' ' + Q.y + ') scale(' + Q.s + ')' }, svg); tuyu = tuy(svg, 14 * Q.s); tas = el('g', {}, svg); el('path', { d: 'M-12 4Q-13-7-3-10 8-12 12-3 14 6 6 9-8 12-12 4Z', fill: '#8E99B0', stroke: R.ink, 'stroke-width': 3, 'stroke-linejoin': 'round' }, tas); A.cizgi(tas, 'M-5-3 1-5M3 4 7 2', 2, '#5B6884'); ciz(); },
      git: function (k, canli) { if (!k) k0 = 0; else if (canli) A.yuru(.7, function (q) { k0 = A.yumusak(q); ciz(); }); else k0 = 1; ciz(); }, kare: function (dt) { t += dt; ciz(); }
    };
  });

  /* ================= 4. Havalı ve havasız kutu. elle: her kutuda bir cisim, yüksekliği, havası ve türü değişir ================= */
  var CISIM = [{ ad: 'gülle', k: .0006, e: .1, r: 22 }, { ad: 'pinpon', k: TOP[1].k, e: .72, r: 13 }, { ad: 'tüy', k: 3.2, e: 0, r: 26 }], DUS = 2.4;          // tüyün havadaki en büyük sürati yaklaşık 1,75 m/s
  A.sahne('hava', function (kok) {
    var svg = resim(kok), V, L = [], elle = false, kos = false, bas, saat = 0;
    function cisim(q, c, x) { var o = { c: c, x: x, h: DUS, kat: el('g', {}, q.ic) }; o.asi = A.cizgi(o.kat, '', V.dik ? 3.5 : 5, '#5B6E94'); o.iz = izYolu(o.kat, GRI, V.dik ? 5 : 7); q.L.push(o); tur(o, c); return o; }
    function tur(o, c) { o.c = c; if (o.r) o.kat.removeChild(o.r.g); var p = CISIM[c].r * V.o; o.r = c === 2 ? tuy(o.kat, p) : topKur(o.kat, c ? 1 : 2, p); o.p = c === 2 ? p * .5 : p; }
    function sifirla() { kos = false; L.forEach(function (q) { q.L.forEach(function (o) { o.y = o.h; o.v = o.t = o.a = 0; o.dx = 0; o.N = []; o.indi = false; }); }); }
    function Y(q, y) { return q.y + q.h - 4 - y * q.m; }
    function adim(q, o, h) { if (o.dur) return; var k = q.hava ? CISIM[o.c].k : 0; o.v += (-YER - k * o.v * Math.abs(o.v)) * h; o.y += o.v * h; if (!o.indi) o.t += h; if (o.y <= 0) { o.y = 0; o.indi = true; o.v = -o.v * CISIM[o.c].e; if (o.v < .25) { o.v = 0; o.dur = true; } } }
    function ilerle(dt) { for (var h = 1 / 480; dt > 1e-6; dt -= h) L.forEach(function (q) { q.L.forEach(function (o) { adim(q, o, h); if (!o.indi && o.N.length * .1 < o.t) o.N.push(o.y); }); }); }
    function ciz() {
      L.forEach(function (q) {
        q.L.forEach(function (o) { var b = o.c === 2 && q.hava ? gec(o.t * 2) : 0, x = o.x + Math.sin(o.t * 3.6) * 20 * V.o * b, hed = o.indi || !kos ? 0 : Math.cos(o.t * 3.6) * 24 * b; o.a += (hed - o.a) * .16; o.r.yer(x, Y(q, o.y) - o.p, o.c === 2 ? o.a - 8 : 0); ver(o.iz, { d: o.N.map(function (y) { return 'M' + o.x + ' ' + (Y(q, y) - 15 * V.o) + 'h.01'; }).join('') });
          var ust = Y(q, o.h) - o.p - (o.c === 2 ? o.p * .5 : o.p * .92); ver(o.asi, { d: elle ? 'M' + q.tx + ' ' + (Y(q, o.h) - 2 * o.p - 13 * V.o) + 'H' + o.x + 'V' + ust : 'M' + o.x + ' ' + q.y + 'V' + ust }); });
        if (elle) q.tut.yer(q.tx, Y(q, q.L[0].h) - 2 * q.L[0].p - 13 * V.o); q.tut.g.style.display = q.ray.style.display = elle ? '' : 'none'; q.bh.g.style.display = q.bc.g.style.display = elle ? '' : 'none'; q.soz.style.display = elle ? 'none' : ''; q.soz.textContent = q.hava ? 'havalı' : 'havasız';
        q.dolgu.style.opacity = q.hava;
      }); bas.g.style.display = elle ? '' : 'none';
    }
    function sahne() { L.forEach(function (q, n) { while (q.ic.firstChild) q.ic.removeChild(q.ic.firstChild); q.L = []; q.hava = elle ? 1 : 1 - n; q.bh.yaz(q.hava ? 'havalı' : 'havasız'); if (elle) { cisim(q, n ? 0 : 2, q.x + q.w / 2); q.bc.yaz(CISIM[q.L[0].c].ad); } else { cisim(q, 0, q.x + q.w * .3); cisim(q, 2, q.x + q.w * .7); } }); sifirla(); }
    function birak() { sifirla(); L.forEach(function (q) { q.L.forEach(function (o) { o.dur = false; }); }); kos = true; ciz(); }
    return {
      boy: function () {
        var eski = L.map(function (q) { return { hava: q.hava, L: q.L }; }), surer = kos; V = A.tuval(svg, [1240, 350], [480, 400]); V.o = V.dik ? .72 : 1; L = []; var w = V.dik ? 172 : 400, h = V.dik ? 226 : 278, y = 5;
        [0, 1].forEach(function (n) {
          var q = { n: n, x: V.dik ? (n ? 262 : 46) : n ? 760 : 80, y: y, w: w, h: h, L: [] }, i, d = '', tohum = 7 + n; q.m = (h - 4 - (V.dik ? 66 : 82)) / DUS; el('rect', { x: q.x, y: y, width: w, height: h, rx: 14, fill: '#fff' }, svg); q.dolgu = el('g', {}, svg); q.dolgu.style.transition = 'opacity .5s'; el('rect', { x: q.x, y: y, width: w, height: h, rx: 14, fill: '#DCE9F6' }, q.dolgu);
          for (i = 0; i < (V.dik ? 34 : 70); i++) { tohum = tohum * 16807 % 2147483647; var a = tohum / 2147483647; tohum = tohum * 16807 % 2147483647; d += 'M' + (q.x + 12 + a * (w - 24)).toFixed(1) + ' ' + (y + 12 + tohum / 2147483647 * (h - 24)).toFixed(1) + 'h.01'; } izYolu(q.dolgu, '#A9BFDB', V.dik ? 4 : 5.5).setAttribute('d', d);
          A.kutu(svg, q.x, y, w, h, 14, 'none', V.dik ? 4 : 5); q.ic = el('g', {}, svg); q.tx = n ? q.x + w + (V.dik ? 23 : 40) : q.x - (V.dik ? 23 : 40); q.ray = A.cizgi(svg, 'M' + q.tx + ' ' + (y + 14) + 'V' + (y + h - 4), V.dik ? 5 : 7, '#D3DBE8');
          var by = y + h + (V.dik ? 27 : 37), b = V.dik ? 24 : 31; q.soz = A.yazi(svg, q.x + w / 2, by + b * .3, '', { b: V.dik ? 24 : 32, k: 700 }); q.bh = A.dugme(svg, V.dik ? q.x + w / 2 : q.x + w * .27, by, 'havalı', function () { q.hava = 1 - q.hava; q.bh.yaz(q.hava ? 'havalı' : 'havasız'); sifirla(); ciz(); }, { b: b, w: V.dik ? 150 : 172 }); q.bc = A.dugme(svg, V.dik ? q.x + w / 2 : q.x + w * .73, by + (V.dik ? 50 : 0), 'tüy', function () { var o = q.L[0]; tur(o, (o.c + 1) % 3); q.bc.yaz(CISIM[o.c].ad); sifirla(); ciz(); }, { b: b, w: V.dik ? 150 : 172 });
          var g = el('g', {}, svg), bs, y0; el('circle', { r: V.dik ? 31 : 36, fill: 'transparent' }, g); el('circle', { r: V.dik ? 15 : 18, fill: R.tut, stroke: R.ink, 'stroke-width': 4 }, g); A.cizgi(g, 'M0-7V7M-4-3 0-8 4-3M-4 3 0 8 4 3', 2.6); function koy(h2) { q.L[0].h = A.sinir(h2, .3, DUS); sifirla(); ciz(); } A.tut(svg, g, { ad: n ? 'Sağdaki yükseklik' : 'Soldaki yükseklik', al: function (x, yy) { y0 = yy; bs = q.L[0].h; if (kos) { sifirla(); ciz(); } }, cek: function (x, yy) { koy(bs - (yy - y0) / q.m); }, tus: function (d) { koy(q.L[0].h + d * .15); } }); q.tut = { g: g, yer: function (x, yy) { ver(g, { transform: 'translate(' + x + ' ' + yy + ')' }); } }; L.push(q);
        });
        bas = A.dugme(svg, V.dik ? 240 : 620, V.dik ? 372 : y + h / 2, 'Bırak', birak, { b: V.dik ? 25 : 34, w: V.dik ? 150 : 170 }); sahne();
        if (eski.length) { L.forEach(function (q, n) { q.hava = eski[n].hava; q.bh.yaz(q.hava ? 'havalı' : 'havasız'); q.L.forEach(function (o, i) { var b = eski[n].L[i]; tur(o, b.c); ['h', 'y', 'v', 't', 'a', 'N', 'indi', 'dur'].forEach(function (a) { o[a] = b[a]; }); if (elle) q.bc.yaz(CISIM[o.c].ad); }); }); kos = surer; } ciz();
      },
      git: function (k, canli) { var e = k > 1; if (e !== elle || !canli) { elle = e; sahne(); } if (k === 1) { birak(); if (!canli) ilerle(6); } if (k === 0) sifirla(); ciz(); },
      kare: function (dt) { if (!kos) return; ilerle(dt * .55); ciz(); if (L.every(function (q) { return q.L.every(function (o) { return o.dur && Math.abs(o.a) < .3; }); })) kos = false; }
    };
  });

  /* ================= 5. Biri bırakılır, biri yana atılır. Eşit zamanlarda çekilmiş gibi izler kalır ================= */
  A.sahne('yana', function (kok) {
    var svg = resim(kok), V, B = [], v = 3.6, elle = false, kos = false, t = 0, bas, ok, tut, izler, gecen, topr = .1, once = [], PAY = 26;          // once: bir önceki atışın izi; PAY: topuzun topa en yakın hâli
    function X(b, x) { return b.x + x * V.s; } function yy(y) { return V.y - y * V.s; }
    /* hızlı atılan top resmin kenarına varmadan yumuşakça durur: gerektiği kadar az seker, zemin onu biraz daha çok yavaşlatır. İki top hep aynı biçimde seker */
    function hesap() { for (var i = 0, b = B[1]; i < 10; i++) { for (var n = 0; n < 2; n++) B[n].U = At({ x: 0, y: B[n].h + topr, vx: n ? v : 0, vy: 0, w: 0, hava: 0, top: 4, e: .34 * Math.pow(.84, i), yuv: 2.4 * Math.pow(1.35, i), sure: 8 }); if (X(b, b.U.x + topr) < V.w - 6) break; } }
    function enCok() { return V.dik ? 3 : 5.8; }
    function boyu(q) { return q * (V.dik ? 30 : 38); }
    function indi() { return kos && t > Math.max(B[0].U.ilk, B[1].U.ilk) + .45; }                  // iki top da yere değdi: ok ile topuz geri gelir, çocuk yeniden dener
    function ciz() {
      izler.textContent = ''; var z = Math.max(0, t), D = .09, i; B.forEach(function (b, n) { var q = b.U.an(z); b.top.yer(X(b, q.x), yy(q.y), q.a); ver(b.raf, { transform: 'translate(0 ' + yy(b.h) + ')' }); ver(b.tut, { transform: 'translate(' + b.d + ' ' + yy(b.h) + ')' }); b.tut.style.display = elle ? '' : 'none'; if (kos) b.kapak = Math.min(1, z / .08); ver(b.dil, { transform: 'rotate(' + (n ? 0 : (b.kapak || 0) * 78) + ')' }); });
      for (i = 0; kos && i * D <= z; i++) { var s = i * D, p = B.map(function (b) { return s <= b.U.ilk ? b.U.an(s) : null; }); if (p[0] && p[1]) A.cizgi(izler, 'M' + X(B[0], p[0].x) + ' ' + yy(p[0].y) + 'L' + X(B[1], p[1].x) + ' ' + yy(p[1].y), V.dik ? 2 : 3, '#D3DBE8').setAttribute('stroke-dasharray', V.dik ? '2 7' : '2 10'); p.forEach(function (q, n) { if (q) el('circle', { cx: X(B[n], q.x), cy: yy(q.y), r: topr * V.s * .8, fill: '#CFE9E4', stroke: '#9BB8B4', 'stroke-width': V.dik ? 2 : 3 }, izler); }); }
      var b = B[1], L = boyu(v), ac = !kos || (elle && indi()), kenar = X(b, topr); ok.ciz(kenar - 4, yy(b.h + topr), ac && L > 5 ? L + 4 : 0, 0); izCiz(gecen, once, V.s); tut.style.display = elle && ac ? '' : 'none'; ver(tut, { transform: 'translate(' + (kenar + L + PAY) + ' ' + yy(b.h + topr) + ')' }); bas.g.style.display = elle ? '' : 'none';
    }
    function sifir() { if (elle && indi()) { var b = B[1]; once = []; for (var i = 0; i * .045 < b.U.ilk; i++) { var q = b.U.an(i * .045); once.push([b.x / V.s + q.x, q.y - V.y / V.s]); } } kos = false; t = 0; B.forEach(function (b) { b.kapak = 0; }); hesap(); }
    function birak() { sifir(); kos = true; ciz(); }
    function tutacak(o, isaret) { var g = el('g', {}, svg); el('circle', { r: V.dik ? 31 : 36, fill: 'transparent' }, g); el('circle', { r: V.dik ? 15 : 18, fill: R.tut, stroke: R.ink, 'stroke-width': 4 }, g); A.cizgi(g, isaret, 2.6); return A.tut(svg, g, o); }
    return {
      boy: function () {
        var eski = B, surer = kos, t0 = t; V = A.tuval(svg, [1240, 350], [480, 400]); V.s = V.dik ? 124 : 176; V.y = V.dik ? 330 : 312; B = []; once = []; zemin(svg, V.dik ? -40 : -900, V.w + (V.dik ? 40 : 900), V.y, V.dik ? 20 : 26, V.s * .8); gecen = izYolu(svg, SOLUK, V.dik ? 4 : 6); izler = el('g', {}, svg); v = Math.min(v, enCok());
        [0, 1].forEach(function (n) {
          var b = { x: V.dik ? [66, 162][n] : [150, 350][n], h: 1.5 }, w = V.dik ? 3.5 : 5, k = V.s * .24, dy, y0; b.d = b.x - (V.dik ? 46 : 76); A.kutu(svg, b.d - w, yy(1.72), w * 2, V.y - yy(1.72), 2, '#B9C5DA', w * .7); b.raf = el('g', {}, svg); A.cizgi(b.raf, 'M' + b.d + ' ' + w * .6 + 'H' + (b.x - (n ? -k * .3 : k * .55)), w * 2.2); b.dil = el('g', {}, el('g', { transform: 'translate(' + (b.x - k * .55) + ' ' + w * .6 + ')' }, b.raf)); if (!n) A.cizgi(b.dil, 'M0 0H' + k * 1.1, w * 1.4, '#5B6E94');
          b.top = topKur(svg, 4, topr * V.s, w); b.tut = tutacak({ ad: n ? 'Atılan topun yüksekliği' : 'Bırakılan topun yüksekliği', al: function (x, y) { y0 = y; dy = b.h; if (kos) { sifir(); ciz(); } }, cek: function (x, y) { koy(dy - (y - y0) / V.s); }, tus: function (d) { koy(b.h + d * .1); } }, 'M0-7V7M-4-3 0-8 4-3M-4 3 0 8 4 3'); function koy(h) { b.h = A.sinir(h, .3, 1.6); sifir(); ciz(); } B.push(b);
        });
        ok = A.ok(svg, R.mavi, V.dik ? 11 : 15); svg.appendChild(B[1].top.g); var x0, v0, kat = V.dik ? 30 : 38; tut = tutacak({ ad: 'Atış sürati', al: function (x) { x0 = x; v0 = v; if (kos) { sifir(); ciz(); } }, cek: function (x) { koyV(v0 + (x - x0) / kat); }, tus: function (d) { koyV(v + d * .4); } }, 'M-7 0H7M-3-4-8 0-3 4M3-4 8 0 3 4'); function koyV(q) { v = q < .15 ? 0 : Math.min(q, enCok()); sifir(); ciz(); }
        bas = A.dugme(svg, V.dik ? 390 : 1130, V.dik ? 40 : 46, 'Bırak', birak, { b: V.dik ? 25 : 34, w: V.dik ? 150 : 170 }); eski.forEach(function (b, n) { B[n].h = b.h; }); kos = false; sifir(); kos = surer; t = t0; ciz();
      },
      git: function (k, canli) { var e = k > 1; if (e !== elle || !canli || k < 2) { if (e !== elle || !canli) { v = V.dik ? 2 : 3.4; B.forEach(function (b) { b.h = 1.5; }); } kos = false; sifir(); once = []; } elle = e; if (k === 1) { birak(); if (!canli) t = 9; } ciz(); },
      kare: function (dt) { if (!kos || t > 9) return; t += dt * .42; ciz(); }
    };
  });

  /* ================= 6. Atılan topun okları: mavi hep aynı, kırmızı kısalır, tepede biter, aşağı uzar. Ağır çekim ================= */
  A.sahne('oklar', function (kok) {
    var svg = resim(kok), V, Q, U, t = -1, kisi, topu, cam, mv, kr, izler, kac, H = A.$$('h2', kok);
    function sor(b) { H[0].hidden = b; H[1].hidden = !b; }                                          // ikinci soru sonucu ele verir: top yere değmeden görünmez
    function hizlar(z) { return { x: Q.vx, y: Q.vy - YER * z }; }
    function golge(z) { var q = U.an(z), h = hizlar(z), g = el('g', { opacity: .42 }, izler), x = q.x * Q.s, y = -q.y * Q.s; topKur(g, 0, .12 * Q.s * Q.b).yer(x, y); A.ok(g, R.mavi, Q.w * .8).ciz(x, y, h.x * Q.o, 0); A.ok(g, R.kirmizi, Q.w * .8).ciz(x, y, 0, -h.y * Q.o); }
    function ciz() {
      var z = Math.max(0, t), q = U.an(z), p = atisPoz(t * 1.6), u = t >= 0 && t < U.ilk, h = hizlar(z); kisi.ciz(Q.c * Q.s, 0, t < 0 ? p.dip : 0, p.sal, p.din, .12 * Q.b); topu.yer(q.x * Q.s, -(q.y - (t < 0 ? p.dip * .124 : 0)) * Q.s, q.a); topu.g.style.opacity = t < -.7 ? A.sinir((t + 1) / .3, 0, 1) : t > U.ilk + .8 ? A.sinir(1 - (t - U.ilk - .8) / .3, 0, 1) : 1;
      mv.ciz(q.x * Q.s, -q.y * Q.s, u ? h.x * Q.o : 0, 0); kr.ciz(q.x * Q.s, -q.y * Q.s, 0, u ? -h.y * Q.o : 0); while (kac < Q.t.length && t > Q.t[kac]) golge(Q.t[kac++]);
    }
    A.oklarGoster = function () { t = U.ilk * .78; ciz(); };                                          // öğretmen sayfasının resmi
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 440], [480, 400]); Q = V.dik ? { y: 356, s: 66, c: .45, vx: 3.7, vy: 7, o: 8, w: 10, b: 1.35 } : { y: 404, s: 98, c: .75, vx: 7.1, vy: 6.6, o: 12, w: 15, b: 1.35 }; cam = el('g', { transform: 'translate(0 ' + Q.y + ')' }, svg); zemin(cam, 0, V.w, 0, Q.s * .3, Q.s); izler = el('g', {}, cam); kisi = atanKur(cam, Q.s); mv = A.ok(cam, R.mavi, Q.w); kr = A.ok(cam, R.kirmizi, Q.w); topu = topKur(cam, 0, .12 * Q.s * Q.b);
        U = At({ x: Q.c + EL.x, y: EL.y, vx: Q.vx, vy: Q.vy, hava: 0, e: .6, sure: 6 }); var tepe = Q.vy / YER, a = tepe / 3; Q.t = [.02, a, 2 * a, tepe, 4 * a, 5 * a, 6 * a].filter(function (z) { return z < U.ilk - .04; }); kac = 0;
      },
      git: function (k, canli) { if (!k) { t = -.5; kac = 0; izler.textContent = ''; } else if (!canli) { t = U.ilk + 3; } else if (k === 1) { t = -.3; kac = 0; izler.textContent = ''; sor(false); A.bekler = function () { A.bekler = null; sor(true); }; } ciz(); },
      kare: function (dt) { if (!A.k) return; t += dt * (t > U.ilk ? .7 : .4); if (t > U.ilk + .1) A.goster(); if (t > U.ilk + 3.2) t = -1; ciz(); }
    };
  });

  /* ================= 7. Aynı atış, Dünya ve Ay. İki resmin ölçeği aynı ================= */
  A.sahne('ay', function (kok) {
    var svg = resim(kok), V, L = [], t = -.6;
    function ciz() { L.forEach(function (q) { var z = Math.max(0, t), a = q.U.an(z), p = atisPoz(t); q.kisi.ciz(q.c * q.s, 0, p.dip, p.sal, p.din); q.top.yer(a.x * q.s, -(a.y - (t < 0 ? p.dip * .124 : 0)) * q.s, a.a); var N = []; for (var i = 1; i * .1 < Math.min(z, q.U.ilk); i++) { var b = q.U.an(i * .1); N.push([b.x, b.y]); } izCiz(q.iz, N, q.s); }); }
    A.ayGoster = function () { t = 3.1; ciz(); };
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 410], [480, 420]); L = []; var K = V.dik ? [[0, 0, 480, 134], [0, 146, 480, 274]] : [[0, 0, 344, 410], [360, 0, 880, 410]], s = V.dik ? 50 : 78, v = V.dik ? { x: 1.75, y: 2.6 } : { x: 2.1, y: 3 };
        K.forEach(function (k, n) {
          var kes = 'ay' + n, kap = el('g', {}, svg), q = { s: s, c: V.dik ? .55 : .75 }; el('rect', { x: k[0], y: k[1], width: k[2], height: k[3], rx: 14 }, el('clipPath', { id: kes }, svg)); var ic = el('g', { 'clip-path': 'url(#' + kes + ')' }, kap); el('rect', { x: k[0], y: k[1], width: k[2], height: k[3], fill: n ? '#1B2544' : '#DCE9F6' }, ic);
          if (n) { var d = '', to = 5; for (var i = 0; i < (V.dik ? 14 : 26); i++) { to = to * 16807 % 2147483647; var a = to / 2147483647; to = to * 16807 % 2147483647; d += 'M' + (k[0] + a * k[2]).toFixed(1) + ' ' + (k[1] + 10 + to / 2147483647 * (k[3] - 90)).toFixed(1) + 'h.01'; } izYolu(ic, '#fff', V.dik ? 3 : 4).setAttribute('opacity', .6); ic.lastChild.setAttribute('d', d); }
          var cam = el('g', { transform: 'translate(' + k[0] + ' ' + (k[1] + k[3] - (V.dik ? 24 : 38)) + ')' }, ic); zemin(cam, 0, k[2], 0, V.dik ? 24 : 38, s, n); q.iz = izYolu(cam, n ? '#9FB4DA' : GRI, V.dik ? 5 : 7); q.kisi = atanKur(cam, s, n ? ASTRONOT : null); q.top = topKur(cam, 0, .12 * s * 1.15); q.U = At({ x: q.c + EL.x, y: EL.y, vx: v.x, vy: v.y, g: n ? AYG : YER, hava: n ? 0 : 1, sure: 30, e: .4, yuv: n ? 9 : 2 });
          A.yazi(ic, k[0] + k[2] - 18, k[1] + (V.dik ? 30 : 42), n ? 'Ay' : 'Dünya', { yer: 'end', b: V.dik ? 22 : 32, k: 700, renk: n ? '#fff' : R.ink }); L.push(q);
        }); ciz();
      },
      git: function (k, canli) { if (!k || (!canli && k)) t = k ? 4 : -.6; else if (k === 1) t = -.3; ciz(); if (k && !canli) t = 60, ciz(); }, kare: function (dt) { if (!A.k || t > 40) return; t += dt * .8; ciz(); }
    };
  });

  /* ================= 8 ve 10. Kendi atışını yap =================
     Alanın ölçüsü metredir ve her ekranda aynıdır; yalnız ölçek değişir. Top yükseğe ya da uzağa giderse resim yumuşakça küçülür ki top görünür kalsın;
     beklerken de okun ucu, duvar ve pota alana sığacak kadar küçülür (sigar). Tutulan şey hep parmağın altındadır: Parmak alanın kenarını geçince resim küçülerek yer açar. */
  var AYAK = 1.12, ENI = 10, BOYU = 4.2, TEMPO = .85, ARALIK = .08;                       // ARALIK: izdeki noktaların arası (saniye)
  A.deneme({
    ad: 'Pota, duvar ve top atan çocuk', bas: 'At',
    sorular: ['Kendi atışını yap. Kurcala, bak ne oluyor.', 'Top potaya girsin. Kaç ayrı yol bulursun?', 'Topu değiştir, oka dokunma. Yine girsin. Olur mu?', 'Önce bir yere çarpsın, sonra girsin. Olur mu?', 'Arkadaşına bir atış kur: Top nereye düşer?'],
    kur: { v: 6, aci: 45, yuk: 0, px: 5.8, py: 2.4, dx: 3.6, dy: .8, top: 0, hava: 1, ruzgar: 0, ay: 0 },
    kod: [['v', 0, 10, .05], ['aci', -30, 90, 1], ['yuk', 0, 1.2, .02], ['px', 3.4, 8.8, .02], ['py', 1.3, 3.2, .02], ['dx', 2.4, 8, .02], ['dy', 0, 3.6, .02], ['top', 0, 3, 1], ['hava', 0, 1, 1], ['ruzgar', 0, 2, 1], ['ay', 0, 1, 1]],
    ayar: [{ ad: 'Top', k: 'top', sec: TOP.slice(0, 4).map(function (t) { return t.ad; }) }, { ad: 'Hava', k: 'hava' }, { ad: 'Rüzgâr', k: 'ruzgar', sec: ['yok', 'arkadan', 'önden'] }, { ad: 'Ay', k: 'ay' }],
    kipirda: function (T) { return function (k) { T.sahne.kipir = k * 16; T.sahne.ciz(); }; },          // yalnız resim kıpırdar, kurulum değişmez
    sahne: function (T) {
      var D = T.D, G, svg, kat = {}, S = T.sahne = {}, U = null, t = 0, z = 1, zh = 1, zd = 1, hal = 0, N = [], son = [], bek = null, yel = 0, kam = null, kisi, topu, pota, tus = '', el0 = null, donus = false, taze = true;          // hal: 0 bekliyor, 1 uçuyor, 2 bitti; z: resmin küçülmesi, zh: beklerken, zd: top durunca varacağı değer; el0: tutulan şey; donus: atıştan sonra resim eski boyuna dönüyor
      T.svg.addEventListener('keydown', function (e) { tus = e.key; }, true);                          // tutamakta yukarı aşağı ile sağ sol ayrı şeyleri değiştirir
      function X(m) { return G.x + m * G.s * z; } function Y(m) { return G.y - m * G.s * z; }
      function uzun() { return .2 + D.v * .25; }                                                       // atış okunun boyu (metre)
      function sigar() { var c = cikis(), u = Math.max(0, Math.sin(D.aci * PI / 180)), H = G.y - 3, r = G.r; return Math.min(1, (H - r - u * r * .9) / ((c.y + u * uzun()) * G.s), (T.kilitli('duvar') ? H : H - 2 * r - 5) / (D.dy * G.s + .01), H / ((D.py + .79) * G.s), (G.en - G.x - (T.kilitli('pota') ? 6 : r * 1.4)) / ((D.px + DIREK) * G.s)); }
      function cikis() { return { x: AYAK + EL.x, y: D.yuk + EL.y }; }
      function hesap(kisa) {
        var c = cikis(), a = D.aci * PI / 180, P = { x: D.px, y: D.py }, E = potaEngel(P).concat(cocukEngel(AYAK, D.yuk)); if (D.dy > .05) E.push({ x0: D.dx - .15, x1: D.dx + .15, y0: 0, y1: D.dy, e: .8 }); if (D.yuk > .02) E.push({ x0: AYAK - .53, x1: AYAK + .53, y0: 0, y1: D.yuk, e: .8 });
        return At({ x: c.x, y: c.y, vx: D.v * Math.cos(a), vy: D.v * Math.sin(a), top: D.top, g: D.ay ? AYG : YER, hava: D.hava && !D.ay ? 1 : 0, ruzgar: [0, 1, -1][D.ruzgar], pota: P, engel: E, kisa: kisa === true });
      }
      S.hesap = hesap; S.yer = function () { var q = U ? U.an(t) : cikis(); return { x: q.x, y: q.y, girdi: !!U && U.girdi !== null && t >= U.girdi, dur: hal === 2, ekran: [X(q.x), Y(q.y)], z: z }; };
      /* birbirine bağlı şeyler: Ay'da hava, havasız yerde rüzgâr olmaz; duvar potanın içine girmez */
      S.degis = function (k) {
        if (k === 'ay') { D.hava = D.ay ? 0 : 1; if (D.ay) D.ruzgar = 0; } else if (k === 'hava') { if (D.hava) D.ay = 0; else D.ruzgar = 0; } else if (k === 'ruzgar') { if (D.ruzgar) { D.hava = 1; D.ay = 0; } } else if (k === '') { if (D.ay) D.hava = 0; if (!D.hava) D.ruzgar = 0; }
        if (D.dx > D.px - .8) T.koy('dx', D.px - .8);
      };
      /* Tutulan şeyin yeri parmaktan bulunur: yer() şimdiki yeri, koy(x, y) o yere götürür (piksel). Tutulduğu nokta korunur, parmağın altına zıplamaz */
      function tutacak(yon, ad, k, yer, koy, oyna) {
        function al(x, y) { var p = yer(); el0 = { x: null, git: function () { if (koy(el0.x - x + p[0], el0.y - y + p[1])) T.degisti(k); } }; }
        var g = T.tutamak(kat.tut, { yon: yon, ad: ad, esik: 0, al: al, cek: function (x, y) { if (donus || hal === 1) { el0 = null; return; } if (!el0) al(x, y); el0.x = x; el0.y = y; el0.git(); }, tus: function (d) { el0 = null; if (oyna(d, /Up|Down/.test(tus))) T.degisti(k); }, koy: function () { el0 = null; } });
        return { yer: g.yer, ciz: function () { var p = yer(); g.yer(p[0], p[1]); } };
      }
      function iki(a, x, b, y) { var i = T.koy(a, x), j = T.koy(b, y); return i || j; }
      function duvar(x, y) { return iki('dx', Math.min(x, D.px - .8), 'dy', y < .15 ? 0 : y); }
      S.boy = function (g, s) {
        G = g; svg = s; taze = true; el0 = null; G.bant = A.sinir(G.h * .1, 20, 46); G.y = G.h - G.bant; G.boyu = G.ince ? 3.6 : BOYU; G.s = Math.min((G.y - 4) / G.boyu, (G.en - 16) / ENI); G.x = 8 + Math.max(0, G.en - 16 - ENI * G.s) * .3; G.nokta = A.sinir(G.s * .07, 2.8, 6.5);
        kat = {}; kat.gok = el('g', {}, svg); kat.yel = el('path', { fill: 'none', stroke: GRI, 'stroke-width': G.ince ? 2.5 : 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: .75 }, svg); kat.cam = el('g', {}, svg); ['zemin', 'iz0', 'iz1', 'arka', 'kisi', 'top', 'on'].forEach(function (a) { kat[a] = el('g', {}, kat.cam); }); kat.n0 = izYolu(kat.iz0, SOLUK, 1); kat.n1 = izYolu(kat.iz1, GRI, 1);
        kat.isaret = el('g', {}, svg); kat.ok = A.ok(svg, R.sari, A.sinir(G.s * .15, 8, 15)); kat.tut = el('g', {}, svg);
        kat.yuk = tutacak('dikey', 'Çocuğun yüksekliği', 'yuk', function () { return [X(AYAK - .53) - G.r * .75, Y(D.yuk) + 3]; }, function (x, y) { return T.koy('yuk', (G.y + 3 - y) / G.s / z); }, function (d) { return T.koy('yuk', D.yuk + d * .1); });
        kat.duvar = T.kilitli('duvar') ? null : tutacak('her', 'Duvar', 'dx', function () { return [X(D.dx), Y(D.dy) - G.r - 5]; }, function (x, y) { return duvar((x - G.x) / G.s / z, (G.y - y - G.r - 5) / G.s / z); }, function (d, dik) { return dik ? duvar(D.dx, D.dy < .15 && d > 0 ? .2 : D.dy + d * .1) : duvar(D.dx + d * .1, D.dy); });
        kat.pota = T.kilitli('pota') ? null : tutacak('her', 'Pota', 'px', function () { return [X(D.px + DIREK) + G.r * .3, Y(D.py - .12)]; }, function (x, y) { return iki('px', (x - G.r * .3 - G.x) / G.s / z - DIREK, 'py', (G.y - y) / G.s / z + .12); }, function (d, dik) { return dik ? T.koy('py', D.py + d * .1) : T.koy('px', D.px + d * .1); });
        kat.uc = tutacak('her', 'Atış oku', 'v', function () { var c = cikis(), a = D.aci * PI / 180, L = uzun() * G.s * z + G.r * .9; return [X(c.x) + Math.cos(a) * L, Y(c.y) - Math.sin(a) * L]; }, function (x, y) { var c = cikis(), dx = x - X(c.x), dy = Y(c.y) - y, L = (Math.hypot(dx, dy) - G.r * .9) / G.s / z, a = Math.atan2(dy, dx) * 180 / PI, u = L < .1 ? D.aci : a > 135 || a < -90 ? (dy > 0 ? 90 : -30) : a; return iki('v', (L - .2) / .25, 'aci', u); }, function (d, dik) { return dik ? T.koy('aci', D.aci + d) : T.koy('v', D.v + d * .1); });
      };
      S.hazir = function () {
        A.birak(bek); bek = null; if (hal && N.length > 2) son = N; hal = 0; zh = sigar(); if (taze) { z = zh; taze = donus = false; } U = null; t = 0; N = []; var ay = !!D.ay, s = G.s, P = { x: D.px, y: D.py }, i; ['gok', 'zemin', 'arka', 'kisi', 'top', 'on', 'isaret'].forEach(function (a) { kat[a].textContent = ''; });
        el('rect', { x: 0, y: 0, width: G.en, height: G.h, fill: ay ? '#1B2544' : D.hava ? '#E1ECF8' : '#fff' }, kat.gok);
        if (ay) { var to = 9, d = ''; for (i = 0; i < 26; i++) { to = to * 16807 % 2147483647; var a = to / 2147483647; to = to * 16807 % 2147483647; d += 'M' + (a * G.en).toFixed(1) + ' ' + (to / 2147483647 * G.y * .8).toFixed(1) + 'h.01'; } izYolu(kat.gok, '#fff', G.ince ? 2.5 : 4).setAttribute('d', d); kat.gok.lastChild.setAttribute('opacity', .55); var r = A.sinir(s * .32, 14, 30), e = el('g', { transform: 'translate(' + (G.x + s * 2.6) + ' ' + (r + 10) + ') scale(' + r / 21 + ')' }, kat.gok); el('circle', { r: 21, fill: '#8FB8EC', stroke: '#fff', 'stroke-width': 2 }, e); el('path', { d: 'M-14-6Q-6-16 4-12 8-4 0 0-10 4-14-6ZM4 8Q12 2 14 8 10 16 4 8Z', fill: '#8CCB9B' }, e); }
        zemin(kat.zemin, -20 * s, 60 * s, 0, G.bant * .55, s, ay, G.bant * 4); yukseltici(kat.arka, AYAK, D.yuk, s); duvarKur(kat.arka, D.dx, D.dy, s); pota = potaKur(kat.arka, kat.on, P, s, ay); kisi = atanKur(kat.kisi, s, ay ? ASTRONOT : null); topu = topKur(kat.top, D.top, cap() * s);
        ver(kat.n0, { stroke: ay ? '#52648C' : SOLUK }); ver(kat.n1, { stroke: ay ? '#C9D3E6' : '#5F7093' });
      };
      function cap() { return Math.max(TOP[D.top].r, (G.ince ? 4.6 : 3.4) / G.s); }                     // topun çizilen yarıçapı (metre): küçük telefonda pinpon da seçilsin
      S.basla = function () {
        U = hesap(); t = -.26; hal = 1; donus = true; el0 = null; N = []; var L = [], en = zh, az = .32 * BOYU / G.boyu, i, q, n = Math.ceil((U.ilk === null ? U.sure : U.ilk) * 30), r = TOP[D.top].r;                    // topun her an görünmesi için resmin ne kadar küçülmesi gerektiği önceden bulunur, sonra yumuşatılır
        for (i = 0; i <= n; i++) { q = U.an(i / 30); en = Math.min(en, (G.y - 22) / ((q.y + r) * G.s), q.x > 0 ? (G.en - G.x - 20) / ((q.x + r) * G.s) : 1); L.push(Math.max(Math.min(zh, az), en)); }
        kam = function (a) { var W = A.sinir((a + .26) * 1.2, 0, .8), T2 = 0, j; for (j = 0; j < 20; j++) { var c = A.sinir((a + W * j / 19) * 30, 0, n), e = Math.floor(c); T2 += ara(L[e], L[Math.min(n, e + 1)], c - e); } return T2 / 20; };
      };
      S.ciz = function () {
        var uc = hal === 1, c = cikis(), q = U ? U.an(Math.max(0, t)) : { x: c.x, y: c.y, a: 0 }, p = uc ? atisPoz(t) : hal ? { dip: 0, sal: 1, din: 1 } : { dip: 0, sal: 0, din: 0 }, B = TOP[D.top], s = G.s, k = z / zh, kalk = cap() - B.r; ver(kat.cam, { transform: 'translate(' + G.x + ' ' + G.y + ') scale(' + z.toFixed(4) + ')' });
        kisi.ciz(AYAK * s, -D.yuk * s, p.dip, p.sal, p.din, B.r); var by = 1 + (Math.max(1, Math.pow(k, -.6)) - 1) * gec((q.y - B.r) / 1.5); topu.yer(q.x * s, -(q.y + kalk - p.dip * .124) * s, q.a); if (by > 1.001) topu.g.setAttribute('transform', topu.g.getAttribute('transform') + ' scale(' + by.toFixed(3) + ')'); pota.ciz({ x: q.x, y: q.y, r: B.r }, U && U.girdi !== null && t > U.girdi ? t - U.girdi : undefined);
        ver(kat.n0, { 'stroke-width': G.nokta / z }); ver(kat.n1, { 'stroke-width': G.nokta / z }); izCiz(kat.n0, son, s); izCiz(kat.n1, N, s);
        var ust = Y(q.y) < -4 && hal === 1; kat.isaret.style.display = ust ? '' : 'none'; if (ust) { if (!kat.isaret.firstChild) A.sekil(kat.isaret, 'M0-9L11 8H-11Z', R.sari, 3.5); ver(kat.isaret, { transform: 'translate(' + A.sinir(X(q.x), 20, G.en - 20) + ' ' + (G.ince ? 16 : 26) + ') scale(' + (G.ince ? 1.1 : 1.8) + ')' }); }
        var tam = !uc && !donus, a = (D.aci + (S.kipir || 0)) * PI / 180, ux = Math.cos(a), uy = -Math.sin(a), bas = (cap() + .05) * s * z, cx = X(c.x), cy = Y(c.y), L = uzun() * s * z; kat.tut.style.display = tam ? '' : 'none'; kat.ok.g.style.visibility = tam ? '' : 'hidden'; if (!tam) return; kat.ok.g.style.opacity = hal ? .35 : 1;
        kat.ok.ciz(cx + ux * bas, cy + uy * bas, ux * (L - bas), uy * (L - bas)); [kat.yuk, kat.duvar, kat.pota, kat.uc].forEach(function (g) { if (g) g.ciz(); }); if (S.kipir) kat.uc.yer(cx + ux * (L + G.r * .9), cy + uy * (L + G.r * .9));
      };
      S.kare = function (dt) {
        yel += dt; var r = D.ruzgar, d = '', i; if (r) for (i = 0; i < 5; i++) { var u = (i * .23 + yel * (A.az ? 0 : .2)) % 1, y2 = r === 1 ? 1 : -1, w = G.ince ? 44 : 84, px = (r === 1 ? u : 1 - u) * (G.en + 2 * w) - w, py = G.h * .08 + (i * 37 % 60) / 60 * G.y * .62, b = G.ince ? 6 : 9; d += 'M' + px.toFixed(1) + ' ' + py.toFixed(1) + 'h' + y2 * w + 'm' + -y2 * b * 1.4 + ' ' + -b + 'l' + y2 * b * 1.4 + ' ' + b + ' ' + -y2 * b * 1.4 + ' ' + b; } ver(kat.yel, { d: d });
        if (hal !== 1) {                                                                                 // bekleyen resim: tutarken yalnız küçülür, bırakınca tam sığacağı boya gelir. bek: Topun düştüğü yer görülsün diye resim biraz durur
          if (bek) return;
          var tutar = el0 && el0.x !== null, hd = tutar ? Math.min(z, sigar()) : hal ? zd : zh, f = hd - z; if (!f && !donus) return;
          z = Math.abs(f) < .002 ? hd : z + f * (1 - Math.exp(-(tutar ? 5 : 7) * dt)); if (!tutar && z === hd) donus = false; if (tutar) el0.git(); S.ciz(); return;
        }
        t = Math.min(t + dt * TEMPO, U.sure); var h = kam(t), q; z = z < h - .001 || z > h + .025 ? z + (h - z) * (1 - Math.exp(-(z < h ? 5 : 9) * dt)) : h; while (N.length * ARALIK < Math.min(t, U.iz === undefined ? t : U.iz) && N.length < 900) { q = U.an(N.length * ARALIK); N.push([q.x, q.y]); }
        S.ciz(); q = U.an(Math.max(0, t)); var x = X(q.x), kacti = x > G.en + 24 || x < -24;
        if (kacti || t >= U.sure) { hal = 2; T.soyle(U.girdi !== null ? 'Top çemberden geçti.' : 'Top yere düştü.'); zd = z > zh * .7 ? z : zh;          // yol az küçülmüş resme sığıyorsa öyle kalır: Bütün yol görünür
          if (kacti || !U.dur || G.x + q.x * G.s * zd > G.en - 12) bek = A.sonra(kacti ? .8 : 1.6, T.hazir); else if (zd !== z) bek = A.sonra(1.6, function () { bek = null; }); S.ciz(); }
      };
      return S;
    }
  }, { gorev: { soru: 'Duvarı indirmeden topu potaya nasıl atarsın?', kur: { v: 6.5, aci: 45, dx: 3.9, dy: 3.2, px: 6.2, py: 2.4 }, kilit: ['duvar', 'pota'] } });

  /* ================= 9. Paraşüt: açılınca havanın direnci büyür, sürat küçülür, direnç yeniden çekime eşitlenir ================= */
  A.sahne('parasut', function (kok) {
    var svg = resim(kok), V, kisi, kubbe, cek, hava, soz, v = 50, acik = 0, hedef = 0, yol = 0, t = 0, B = [];
    function alan() { return 1 + 90 * Math.pow(acik, 2.2); }                                          // açıldıkça havaya çarpan alan
    function ciz() {
      var yy = ara(V.h * .5 + (V.dik ? 62 : 78), V.y, gec(acik));                                      // kapalıyken çocuk ortada, paraşüt açıldıkça ona yer açılır
      var s = V.dik ? 1.05 : 1.3, sal = A.az ? 0 : Math.sin(t * (acik > .5 ? 1.3 : 5)) * (acik > .5 ? 3.5 : 2), W = V.W * ara(.12, 1, gec(acik)), H = V.H * ara(.35, 1, gec(acik)), ip = 74 * s * gec(acik * 1.6), cy = yy - 112 * s - ip;
      var kol = gec(acik * 1.5), e = [[ara(-44, -15, kol), ara(-96, -118, kol)], [ara(44, 16, kol), ara(-96, -118, kol)]];
      ver(kisi, { transform: 'translate(' + V.x + ' ' + yy + ') rotate(' + sal + ' 0 ' + -150 * s + ') scale(' + s + ')' }); kisi.innerHTML = '<rect x="-22" y="-80" width="16" height="32" rx="6" fill="#2A9D8F" stroke="' + R.ink + '" stroke-width="3.200"/>' + A.cocuk({ ust: '#7259B8', sac: '#4A2C22', el: e, kal: [0, -50], om: [0, -81], ayak: [[ara(-29, -8, kol), ara(-8, 0, kol)], [ara(29, 9, kol), ara(-9, 0, kol)]], agiz: acik > .7 ? 1 : -1 });
      kubbe.style.display = acik > .02 ? '' : 'none'; kubbe.textContent = ''; ver(kubbe, { transform: 'rotate(' + sal + ' ' + V.x + ' ' + (yy - 150 * s) + ')' }); var n = 5, i, d = '', x0 = V.x - W, g = 2 * W / n, el2 = [[V.x + e[0][0] * s, yy + e[0][1] * s], [V.x + e[1][0] * s, yy + e[1][1] * s]];
      for (i = 0; i <= n; i++) { var q = el2[i < n / 2 ? 0 : 1]; d += 'M' + (x0 + i * g) + ' ' + cy + 'L' + q[0] + ' ' + q[1]; } A.cizgi(kubbe, d, V.dik ? 2 : 2.6);
      for (i = 0; i < n; i++) { var a = x0 + i * g, b = a + g, ua = V.x + (a - V.x) * .32, ub = V.x + (b - V.x) * .32; A.sekil(kubbe, 'M' + a + ' ' + cy + 'C' + a + ' ' + (cy - H * .62) + ' ' + ara(a, ua, .6) + ' ' + (cy - H) + ' ' + V.x + ' ' + (cy - H) + 'C' + ara(b, ub, .6) + ' ' + (cy - H) + ' ' + b + ' ' + (cy - H * .62) + ' ' + b + ' ' + cy + 'Q' + (a + g / 2) + ' ' + (cy - H * .16) + ' ' + a + ' ' + cy + 'Z', i % 2 ? '#fff' : '#2A9D8F', V.dik ? 3.5 : 4.5); }
      var k = V.dik ? 58 : 74, F = Math.min(3.1, alan() * v * v / 2500), ox = V.x + ara(V.dik ? 78 : 112, V.W + (V.dik ? 26 : 44), gec(acik)), oy = yy - 62 * s; cek.ciz(ox, oy + 4, 0, k); hava.ciz(ox, oy - 4, 0, -Math.min(k * F, oy - 18)); ver(soz[0], { x: ox + V.b, y: oy + k * .62 }); ver(soz[1], { x: ox + V.b, y: oy - k * .42 });
      B.forEach(function (b2, i) { var h = V.h + 160, y = ((b2.y - yol * b2.d) % h + h) % h - 80; ver(b2.g, { transform: 'translate(' + b2.x + ' ' + y + ') scale(' + b2.s + ')' }); });
    }
    function adim(dt) { acik += A.sinir(hedef - acik, -dt / 1.5, dt / 1.5); for (var h = dt / 20, i = 0; i < 20; i++) v += YER * (1 - alan() * v * v / 2500) * h * 1.6; yol += v * dt * 9; t += dt; }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 420], [480, 420]); V.x = V.dik ? 190 : 600; V.y = V.dik ? 392 : 396; V.W = V.dik ? 118 : 165; V.H = V.dik ? 96 : 116; V.b = V.dik ? 22 : 36; el('rect', { x: 0, y: 0, width: V.w, height: V.h, rx: 14 }, el('clipPath', { id: 'gk' }, svg)); var ic = el('g', { 'clip-path': 'url(#gk)' }, svg); el('rect', { x: 0, y: 0, width: V.w, height: V.h, fill: '#C9E0F6' }, ic);
        B = (V.dik ? [[70, 60, .8], [400, 190, .9], [90, 340, 1], [330, 460, .7]] : [[130, 60, 1.2], [360, 300, .9], [1060, 150, 1.1], [1130, 380, 1.3], [250, 480, 1], [1040, 540, .8]]).map(function (b) { var g = el('g', {}, ic); el('path', { d: 'M-62 18A20 20 0 0 1-50-18 30 30 0 0 1 4-30 24 24 0 0 1 46-12 17 17 0 0 1 58 18Z', fill: '#fff' }, g); return { g: g, x: b[0], y: b[1], s: b[2], d: .6 + b[2] * .4 }; });
        kubbe = el('g', {}, ic); kisi = el('g', {}, ic); cek = A.ok(ic, MOR, V.dik ? 13 : 17); hava = A.ok(ic, YESIL, V.dik ? 13 : 17); soz = ['çekim', 'hava'].map(function (m) { return A.yazi(ic, 0, 0, m, { yer: 'start', b: V.dik ? 22 : 32, k: 700 }); }); ciz();
      },
      git: function (k, canli) { hedef = k ? 1 : 0; if (!canli || !k) { acik = hedef; v = k ? Math.sqrt(2500 / 91) : 50; } ciz(); }, kare: function (dt) { if (A.az && acik === hedef && Math.abs(alan() * v * v / 2500 - 1) < .02) return; adim(dt); ciz(); }
    };
  });

  $('#phet').onclick = function () { A.ac({ baslik: 'PhET: Atış Hareketi', phet: 'https://phet.colorado.edu/sims/html/projectile-motion/latest/projectile-motion_tr.html' }); };
  A.dusme = { At: At, TOP: TOP, nisan: nisan };                                                       // sınama için
  A.basla({ dosya: '__AD__', yol: ['Giriş', 'Kavramlar', 'Deney', 'Tartışma'] });
})();

/* Basınç: slaytların sahneleri. Yerleri ve sözleri ders/basinc.html içinde.
   Fıskiyenin hesabı metre ve saniyeyledir: Delikteki sürat, delikle su yüzü arasındaki yüksekliğin kareköküyle artar (v = kök(2 g d)); her su parçası kendi yolunda düşer.
   Renkler: sarı kuvvet (ağırlık, vuruş), kırmızı basınç, mavi su. Aynı kuvvet geniş yerde çok sayıda kısa, dar yerde az sayıda uzun kırmızı oktur. */
(function () {
  'use strict';
  var A = window.Sunum, R = A.renk, el = A.el, $ = A.$, S3 = A.yumusak, sinir = A.sinir, YER = 9.8, AYG = 1.62;
  var SU = '#A9D2F7', TAHTA = '#DDB07A', TAHTA2 = '#A97B45', TAS = '#B9C5DA', DEMIR = '#5B6E94', TOPRAK = '#E3D2AC';
  var resim = function (kok) { return $('.resim svg', kok); }, f1 = function (v) { return v.toFixed(1); };
  /* A.ver gibi, ama değeri değişmeyen özelliğe dokunmaz: yavaş bilgisayarda kareler akıcı kalsın */
  function ver(e, o) { var y = e._y || (e._y = {}); for (var k in o) { var s = String(o[k]); if (y[k] !== s) { y[k] = s; e.setAttribute(k, s); } } return e; }
  function Ok(ust, renk, w) { var o = A.ok(ust, renk, w), son = ''; return { g: o.g, ciz: function (x, y, dx, dy) { var s = f1(x) + ' ' + f1(y) + ' ' + f1(dx) + ' ' + f1(dy); if (s !== son) { son = s; o.ciz(x, y, dx, dy); } } }; }
  /* pencerenin ölçüsü değişince sahne baştan çizilir ama çocuğun ayarı durur. k: boy() ile git() arasında parça değişmediyse true döner */
  function Yer() { var olctu = false, son = -1; return { boy: function () { olctu = true; }, ayni: function (k) { var a = olctu && k === son; olctu = false; son = k; return a; }, cik: function () { olctu = false; son = -1; } }; }

  /* =============== kar =============== */
  /* kışlık çocuk: bir kez kurulur, sonra yalnız uzuvların yeri değişir. Ölçüleri A.cocuk ile aynıdır: (0, 0) iki ayağın ortası, boyu 120 birim.
     ciz(o): o.kal, o.om, o.el, o.ayak: A.cocuk'taki gibi; o.saskin; o.don: kar ayakkabısının göze dönüşü (0 yandan, 1 tabanı görünür) */
  function Kisli(ust, k, raket) {
    var I = R.ink, g = el('g', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, ust);
    function uzuv(w, renk) { var a = el('path', { fill: 'none', stroke: I, 'stroke-width': w + 5 }, g), b = el('path', { fill: 'none', stroke: renk, 'stroke-width': w }, g); return function (d) { ver(a, { d: d }); ver(b, { d: d }); }; }
    function yol(a, b, B, yon) { var dx = b[0] - a[0], dy = b[1] - a[1], q = Math.hypot(dx, dy) || 1, d = Math.min(B * .995, q), e = Math.sqrt(Math.max(0, B * B / 4 - d * d / 4)) * yon; return 'M' + f1(a[0]) + ' ' + f1(a[1]) + 'L' + f1((a[0] + b[0]) / 2 + dy / q * e) + ' ' + f1((a[1] + b[1]) / 2 - dx / q * e) + 'L' + f1(b[0]) + ' ' + f1(b[1]); }
    function kol() { var u = uzuv(8.5, k.ust), e = el('circle', { r: 6.200, fill: k.bere, stroke: I, 'stroke-width': 3 }, g); return function (om, h) { u(yol([om[0], om[1] + 4], h, 46, -1)); ver(e, { cx: f1(h[0]), cy: f1(h[1]) }); }; }
    function ayak(y) {
      var r = null, dis, ic, ag; if (raket) { r = el('g', {}, g); A.cizgi(r, 'M-19 0H-28', 8, I); A.cizgi(r, 'M-19 0H-28', 3, '#E2A75A'); dis = el('ellipse', { rx: 23, fill: '#E2A75A', stroke: I, 'stroke-width': 3 }, r); ic = el('ellipse', { rx: 18.500, fill: '#FFF6E2', stroke: '#8A5A2B', 'stroke-width': 1.4 }, r); ag = el('path', { d: 'M-12-7.600V7.600M-4-9.800V9.800M4-9.800V9.800M12-7.600V7.600M-17-3.600H17M-17 3.600H17', stroke: '#8A5A2B', 'stroke-width': 1.6 }, r); }
      var u = uzuv(10, '#3A4A7A'), b = el('g', {}, g); el('path', { d: 'M-9-1V-20H6V-11Q15-10 15-1Z', fill: '#8A5A35', stroke: I, 'stroke-width': 3.2 }, b); el('rect', { x: -11, y: -25, width: 19, height: 7.500, rx: 3.700, fill: '#fff', stroke: I, 'stroke-width': 3 }, b);
      return function (kal, f, don) { var t = 'translate(' + f1(f[0]) + ' ' + f1(f[1]) + ')', q = 6.200 + 6.800 * don; if (r) { ver(r, { transform: t }); ver(dis, { ry: f1(q) }); ver(ic, { ry: f1(q * .7) }); ver(ag, { transform: 'scale(1 ' + (q * .7 / 10).toFixed(2) + ')' }); } u(yol([kal[0] + y * 4, kal[1]], [f[0], f[1] - 6], 48, 1)); ver(b, { transform: t }); };
    }
    var k0 = kol(), a0 = ayak(-1), a1 = ayak(1), govde = el('path', { fill: k.ust, stroke: I, 'stroke-width': 3.2 }, g), bas = el('g', {}, g), k1;
    bas.innerHTML = (k.uzun ? '<path d="M-17-4Q-22 14-15 22L2 20 4-10Z" fill="' + k.sac + '" stroke="' + I + '" stroke-width="3.2"/>' : '') + '<circle r="16" fill="#E9B48C" stroke="' + I + '" stroke-width="3.2"/><path d="M-16.500 3Q-19-16 0-18Q14-18 16.500-4Q6-3-1-9Q-5 0-11 1Q-12 5-16.500 3Z" fill="' + k.sac + '" stroke="' + I + '" stroke-width="3.2"/><circle cx="2" cy="2" r="1.900" fill="' + I + '"/><circle cx="10.500" cy="2" r="1.900" fill="' + I + '"/><path d="M2.500 7.500Q7 11.500 11.500 7" fill="none" stroke="' + I + '" stroke-width="2.200"/><ellipse cx="7" cy="9" rx="2.600" ry="3.400" fill="' + I + '"/>' +
      '<path d="M-17-5Q-18-24 0-24Q18-24 17-5Z" fill="' + k.bere + '" stroke="' + I + '" stroke-width="3.200"/><rect x="-20" y="-10" width="40" height="8.500" rx="4.200" fill="#fff" stroke="' + I + '" stroke-width="3"/><circle cy="-27" r="5" fill="#fff" stroke="' + I + '" stroke-width="3"/>';
    var gul = bas.querySelector('path[d^="M2.5"]'), oo = bas.querySelector('ellipse'); k1 = kol();
    return { g: g, ciz: function (o) {
      var ax = o.om[0] - o.kal[0], ay = o.om[1] - o.kal[1], L = Math.hypot(ax, ay) || 1, d = o.don || 0, a = Math.atan2(ax, -ay) * 180 / Math.PI; k0(o.om, o.el[0]); a0(o.kal, o.ayak[0], d); a1(o.kal, o.ayak[1], d); k1(o.om, o.el[1]);
      ver(govde, { d: 'M-11 ' + f1(-L - 2) + 'Q0 ' + f1(-L - 6) + ' 11 ' + f1(-L - 2) + 'L13 5Q0 9-13 5Z', transform: 'translate(' + f1(o.kal[0]) + ' ' + f1(o.kal[1]) + ') rotate(' + f1(a) + ')' }); ver(bas, { transform: 'translate(' + f1(o.om[0] + ax / L * 22) + ' ' + f1(o.om[1] + ay / L * 22) + ') rotate(' + f1(a * .35) + ')' });
      ver(gul, { opacity: o.saskin ? 0 : 1 }); ver(oo, { opacity: o.saskin ? 1 : 0 });
    } };
  }
  var BOTLU = { ust: '#7259B8', bere: '#B9A6E6', sac: '#4A2C22' }, RAKETLI = { ust: '#2A9D8F', bere: '#8ED1C6', sac: '#7A4A21', uzun: true }, IZ = [26, 5.2], EN = [12, 24];      // aynı ağırlık, beş kat geniş taban: beşte bir iz
  /* bir izin kesiti: ortasına q uzaklıkta, yarı eni b, derinliği d, kıyısının genişliği r */
  function cukur(q, b, d, r) { q = Math.abs(q); return q <= b ? d : q >= b + r ? 0 : d * (1 - S3((q - b) / r)); }
  /* izli kar yüzü: C, izler [{ x, b, d, r }]. Nokta yalnız izlerin kıyısına konur, yol kısa kalır. Dönen: 'x yLx y...' */
  function karYuzu(x0, x1, y, C) {
    var X = [x0, x1]; C.forEach(function (c) { if (c.d < .05) return; for (var i = 0; i < 4; i++) { var q = c.b + c.r * i / 3; X.push(c.x - q, c.x + q); } });
    return X.filter(function (x) { return x >= x0 && x <= x1; }).sort(function (a, b) { return a - b; }).map(function (x) { var d = 0, i, c, q; for (i = 0; i < C.length; i++) { c = C[i]; q = x - c.x; if (q < c.b + c.r && -q < c.b + c.r) d = Math.max(d, cukur(q, c.b, c.d, c.r)); } return f1(x) + ' ' + f1(y + d); }).join('L');
  }
  /* yürüyüş: basan ayak karda durur, öteki izden çıkıp öne basar. p: atılan adım, D: izin derinliği, U: adım boyu */
  function yuruyus(p, D, U) {
    var n = Math.floor(p), u = p - n, g = S3((u - .2) / .58), x1 = (n - p + .5) * U, x2 = (n - 1 + 2 * g - p + .5) * U, y2 = u < .2 ? D * (1 - S3(u / .2)) : u > .78 ? D * S3((u - .78) / .22) : -7 * Math.pow(Math.sin(Math.PI * (u - .2) / .58), 2), k = Math.cos(Math.PI * p) * 17, a = n % 2 ? [[x1, D], [x2, y2]] : [[x2, y2], [x1, D]];
    var bob = Math.sin(Math.PI * u) * 3; return { kal: [0, D - 47 - bob], om: [3, D - 79 - bob], ayak: a, el: [[k + 4, D - 48 - bob], [-k + 6, D - 48 - bob]] };
  }
  /* 1. Kapak ve 11. Kapanış: iki çocuk karda yürür, kamera onlarla gider */
  function karYolu(kok, yatay, dik) {
    var svg = resim(kok), Q, V, kat = {}, t = 0, U = 52;
    function cam(b) { var L = [[.06, 0], [.06, .12], [.34, .12], [.17, .4], [.27, .4], [.13, .66], [.2, .66], [0, 1]], s = 'M' + f1(-b * .06) + ' 0'; L.slice(1).forEach(function (k) { s += 'L' + f1(-b * k[0]) + ' ' + f1(-b * k[1]); }); L.slice(0, -1).reverse().forEach(function (k) { s += 'L' + f1(b * k[0]) + ' ' + f1(-b * k[1]); }); return s + 'Z'; }
    function ciz() {
      /* kamera p adım ilerledi; ayak izleri karda kalır */
      var p = t * .92 + .5, s = Q.s, kay = p * U * s, n = Math.floor(p), bas = S3((p - n - .78) / .22), C = [], ar = Q.ara;
      Q.kim.forEach(function (c) { for (var i = n + 1, x = 1e9; x > V.x0 - 90; i--) { x = c.x + ((i - p + .5) * U + 3) * s; if (x < V.x1 + 90) C.push({ x: x, b: EN[c.tur] * s, d: IZ[c.tur] * s * (i > n ? bas : 1), r: 11 * s }); } });
      ver(kat.kar, { d: 'M' + karYuzu(V.x0 - 60, V.x1 + 60, Q.y + 2, C) + 'V' + V.h * 3 + 'H' + f1(V.x0 - 60) + 'Z' }); kat.cam.forEach(function (c, i) { ver(c, { transform: 'translate(' + f1(((Q.cam[i][0] - kay * .35) % ar + ar) % ar - 200) + ' ' + (Q.y + 6) + ')' }); });
      kat.kim.forEach(function (c, i) { c.ciz(yuruyus(p + i, IZ[Q.kim[i].tur], U)); });
    }
    return { boy: function () {
      V = A.tuval(svg, yatay.boy, dik.boy); Q = V.dik ? dik : yatay; var m = svg.getScreenCTM(); V.x0 = m ? Math.min(0, -m.e / m.a) : -420; V.x1 = m ? Math.max(V.w, (innerWidth - m.e) / m.a) : V.w + 420;
      kat.cam = Q.cam.map(function (c) { return el('path', { d: cam(c[1]), fill: '#C9E3D3', stroke: '#9CC4AE', 'stroke-width': 3, 'stroke-linejoin': 'round' }, svg); }); kat.kar = el('path', { fill: '#DCE9F8', stroke: R.ink, 'stroke-width': 5, 'stroke-linejoin': 'round' }, svg);
      kat.kim = Q.kim.map(function (c) { return Kisli(el('g', { transform: 'translate(' + c.x + ' ' + Q.y + ') scale(' + Q.s + ')' }, svg), c.tur ? RAKETLI : BOTLU, c.tur); }); ciz();
    }, git: function () {}, kare: function (dt) { if (A.az) return; t += dt; ciz(); } };
  }
  A.sahne('kapak', function (kok) { return karYolu(kok, { boy: [1366, 470], y: 318, s: 1.5, ara: 1900, cam: [[100, 120], [520, 90], [860, 150], [1240, 105], [1560, 130]], kim: [{ x: 700, tur: 0 }, { x: 1010, tur: 1 }] }, { boy: [480, 400], y: 216, s: 1.12, ara: 760, cam: [[60, 80], [330, 104], [560, 70]], kim: [{ x: 130, tur: 0 }, { x: 330, tur: 1 }] }); });
  A.sahne('kapanis', function (kok) { return karYolu(kok, { boy: [1366, 420], y: 268, s: 1.42, ara: 1900, cam: [[100, 120], [520, 90], [860, 150], [1240, 105], [1560, 130]], kim: [{ x: 420, tur: 0 }, { x: 730, tur: 1 }] }, { boy: [480, 330], y: 212, s: 1.12, ara: 760, cam: [[60, 80], [330, 104], [560, 70]], kim: [{ x: 130, tur: 0 }, { x: 330, tur: 1 }] }); });

  /* ---- 2. Tahmin: iki çocuk kütükten kara atlar. Aynı süratle değerler, kar onları kendi derinliklerinde durdurur ----
     Çocuk kara dokunur: işaretin derinliği dokunulan yerdir, yanı sırasından gelir; aynı derinliği seçenler yan yana durur. Numaranın kendisine dokunan işareti kaldırır */
  A.sahne('isinma', function (kok) {
    var svg = resim(kok), V, Q, t = -1, kat = {}, KH = 40, G = 900, V0 = Math.sqrt(2 * G * 24), VL = Math.sqrt(2 * G * (24 + KH)), TU = (V0 + VL) / G, D = [56, 11.2], BIT = TU + 1.5, L = [], EL = [22, 47];
    function hal(n) {
      if (t < 0) return { x: 0, y: -KH, egil: 0, kol: 0 }; var b = .22; if (t < b) return { x: 0, y: -KH, egil: Math.sin(Math.PI * t / b * .5), kol: 0 }; var a = t - b; if (a < TU) return { x: a / TU, y: -KH - V0 * a + G * a * a / 2, egil: Math.max(0, 1 - a / .12), kol: Math.sin(Math.PI * a / TU) };
      a -= TU; return { x: 1, y: D[n] * (1 - Math.exp(-a * VL / D[n])), egil: 1.15 * Math.sin(Math.PI * sinir(a / .55, 0, 1)), kol: 0, bas: 1 };
    }
    function yer(q) { return { x: Q.ix + Q.ia * (q.no - .1), y: Q.y + q.k * Q.dip }; }
    function isaretle() {
      kat.isaret.textContent = ''; if (!L.length && !A.k) A.cizgi(kat.isaret, 'M' + Q.ix + ' ' + (Q.y + 12) + 'V' + (Q.y + Q.dip), V.dik ? 13 : 20, R.tut).setAttribute('class', 'halka');
      if (t >= BIT && L.length) A.cizgi(kat.isaret, 'M' + Q.ix + ' ' + f1(Q.y + D[0] * Q.s) + 'H' + f1(yer({ no: Math.max.apply(null, L.map(function (q) { return q.no; })), k: 0 }).x + Q.r + 22), V.dik ? 4 : 6).setAttribute('stroke-dasharray', '1 ' + (V.dik ? 9 : 13));
      L.forEach(function (q) { var p = yer(q); A.cizgi(kat.isaret, 'M' + f1(p.x - Q.r * 1.9) + ' ' + f1(p.y) + 'H' + f1(p.x), V.dik ? 4.5 : 6); }); L.forEach(function (q) { var p = yer(q); el('circle', { cx: f1(p.x), cy: f1(p.y), r: Q.r, fill: '#fff', stroke: R.ink, 'stroke-width': 4, 'class': 'isaret' }, kat.isaret); A.yazi(kat.isaret, p.x, p.y + Q.r * .43, String(q.no), { b: Q.r * 1.25, k: 700 }); });
    }
    svg.style.touchAction = 'none'; svg.addEventListener('pointerdown', function (e) {
      if (A.k) return; var p = A.nokta(svg, e), i, eski = L.filter(function (q) { var z = yer(q); return Math.hypot(z.x - p.x, z.y - p.y) < Q.r + 3; })[0]; if (p.y < Q.y - 16 || p.y > Q.yer + 14) return;
      if (eski) L.splice(L.indexOf(eski), 1); else if (L.length < 9) { for (i = 1; L.some(function (q) { return q.no === i; });) i++; L.push({ k: sinir((p.y - Q.y) / Q.dip, .06, 1), no: i }); } isaretle();
    });
    function ciz() {
      var s = Q.s, H = [hal(0), hal(1)], d = karYuzu(-80, V.w + 80, Q.y + 2, H.map(function (h, n) { return { x: Q.x[n] + (Q.dx + 3) * s, b: EL[n] * s, d: h.bas ? h.y * s : 0, r: 7 * s }; })); ver(kat.kar, { d: 'M' + d + 'V' + Q.yer + 'H-80Z' }); ver(kat.yuz, { d: 'M' + d });
      H.forEach(function (h, n) { var e = h.egil * 11, k = h.kol, ay = n ? 25 : 9; ver(kat.g[n], { transform: 'translate(' + f1(Q.x[n] + h.x * Q.dx * s) + ' ' + f1(Q.y + h.y * s) + ') scale(' + s + ')' }); kat.kim[n].ciz({ kal: [-e * .35, -53 + e * 1.3], om: [e * .5, -85 + e * 1.3], ayak: [[-ay, -k * 4], [ay, 0]], el: [[-17 - k * 14, -54 + e * .7 - k * 36], [19 + k * 14, -54 + e * .7 - k * 36]], saskin: k > .3, don: k }); });
    }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 372], [480, 330]); Q = V.dik ? { x: [52, 288], y: 168, yer: 306, s: .76, dx: 112, dip: 125, r: 14, ia: 29 } : { x: [240, 800], y: 208, yer: 356, s: 1.06, dx: 165, dip: 138, r: 21, ia: 47 }; Q.ix = Q.x[0] + (Q.dx + 41) * Q.s;
        Q.x.forEach(function (x) { A.kutu(svg, x - 44 * Q.s, Q.y - (KH - 2) * Q.s, 88 * Q.s, (KH + 30) * Q.s, 6, TAHTA2, 5); el('ellipse', { cx: x, cy: Q.y - (KH - 2) * Q.s, rx: 44 * Q.s, ry: 9 * Q.s, fill: '#F0CD9B', stroke: R.ink, 'stroke-width': 5 }, svg); });
        kat.kar = el('path', { fill: '#fff' }, svg); kat.yuz = A.cizgi(svg, '', 5); el('rect', { x: -80, y: Q.yer, width: V.w + 160, height: 18, fill: TOPRAK }, svg); A.cizgi(svg, 'M-80 ' + Q.yer + 'H' + (V.w + 80), 5); kat.g = [0, 1].map(function () { return el('g', {}, svg); }); kat.kim = kat.g.map(function (g, n) { return Kisli(g, n ? RAKETLI : BOTLU, n); }); kat.isaret = el('g', {}, svg); ciz(); isaretle();
      },
      git: function (k, canli) { t = k ? (canli ? 0 : 99) : -1; if (k && canli) A.beklet(); isaretle(); ciz(); },
      kare: function (dt) { if (t < 0 || t > 90) return; var o = t; t += dt; ciz(); if (o < BIT && t >= BIT) { A.goster(); t = 99; ciz(); isaretle(); } }
    };
  });

  /* ---- 3. Çivi: çekiç vurdukça tahtaya girer. Devam: aynı çivi bir düz, bir ters; ikisini de aynı kuvvet (sarı) iter. Sivri uçta tek uzun kırmızı ok, geniş başın altında yan yana kısa oklar ---- */
  A.sahne('civi', function (kok) {
    var svg = resim(kok), V, Q, t = 0, kat = {}, N = 4, SURE = 1.7, an = 99, P = null, BIT = 2.1, sonK = -1;
    /* döngünün o andaki hâli: çivinin girdiği derinlik, çivinin solukluğu, çekicin yüksekliği ve açısı */
    function dongu() {
      var n = Math.floor(t / SURE), u = t / SURE - n, tur = n % (N + 2), v = Math.min(N, tur), gir = 10 + v * 13 + (tur < N ? 13 * S3((u - .78) / .06) : 0), son = 10 + N * 13;
      if (tur === N + 1) return { gir: u < .5 ? son : 10, sol: u < .5 ? 1 - S3(u / .4) : S3((u - .55) / .4), y: son + (10 - son) * S3(u), a: Math.sin(Math.PI * u) * .25 };
      return { gir: gir, sol: 1, y: gir, a: (tur >= N ? 0 : u < .62 ? S3(u / .62) : u < .78 ? 1 - Math.pow((u - .62) / .16, 2) : 0) * .5 };
    }
    function ciz() {
      var h = A.k ? P || (P = { gir: 14, sol: 1, y: 14, a: 0 }) : dongu(), gir = h.gir, sol = h.sol, y = h.y, a = h.a, git = 0, ok = 0, it = 0; if (!A.k) P = h;
      if (A.k) { git = S3(an / .5); ok = S3((an - .6) / .4); it = S3((an - 1.2) / .7); gir += (14 - gir) * git + 24 * it; sol += (1 - sol) * git; y -= 70 * git; a += (.55 - a) * git; }
      ver(kat.civi, { transform: 'translate(' + Q.x + ' ' + f1(Q.y + gir) + ')', opacity: sol.toFixed(2) }); ver(kat.cekic, { transform: 'translate(' + (Q.x + 300) + ' ' + f1(Q.y - 190 + y) + ') rotate(' + f1(a * 57.3) + ')', opacity: (1 - git).toFixed(2) }); kat.cekic.style.display = git > .99 ? 'none' : '';
      ver(kat.ters, { opacity: S3((an - .3) / .4).toFixed(2) }); kat.ters.style.display = A.k ? '' : 'none'; var L = 74 * ok, kk = 1 - .3 * (1 - it);
      kat.sari[0].ciz(Q.x, Q.y + gir - 160 - L, 0, L); kat.sari[1].ciz(Q.x2, Q.y - 158 - L, 0, L); kat.kir.ciz(Q.x, Q.y + gir + 7, 0, ok * kk * 64); kat.kisa.forEach(function (o, i) { o.ciz(Q.x2 + (i - 1.5) * 16, Q.y + 7, 0, ok * kk * 16); });
    }
    function civi(x) { var g = el('g', {}, x); A.sekil(g, 'M-9-146V-26L0 0 9-26V-146Z', '#C6D0E0', 4.5); A.kutu(g, -32, -156, 64, 13, 5, '#C6D0E0', 4.5); return g; }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 430], [480, 400]); Q = V.dik ? { x: 130, y: 262, x2: 350 } : { x: 600, y: 296, x2: 890 }; var w = V.dik ? 480 : 900, x0 = V.dik ? 0 : 200;
        A.kutu(svg, x0, Q.y, w, 124, 8, TAHTA, 5); A.cizgi(svg, 'M' + (x0 + 40) + ' ' + (Q.y + 104) + 'h' + w * .2 + 'M' + (x0 + w * .62) + ' ' + (Q.y + 98) + 'h' + w * .28 + 'M' + (x0 + w * .8) + ' ' + (Q.y + 34) + 'h' + w * .13 + 'M' + (x0 + 30) + ' ' + (Q.y + 40) + 'h' + w * .1, 4, TAHTA2);
        kat.civi = civi(svg); kat.ters = el('g', {}, svg); ver(civi(kat.ters), { transform: 'translate(' + Q.x2 + ' ' + (Q.y - 1) + ') scale(1 -1) translate(0 156)' });
        kat.cekic = el('g', {}, svg); A.kutu(kat.cekic, -286, -13, 330, 26, 11, TAHTA, 5); A.sekil(kat.cekic, 'M-324-32H-276V10Q-276 40-272 40H-328Q-324 40-324 10Z', '#8C9BB5', 5); A.sekil(kat.cekic, 'M-324-32Q-322-66-292-78Q-280-60-276-32Z', '#8C9BB5', 5);
        kat.sari = [0, 1].map(function () { return Ok(svg, R.sari, 20); }); kat.kir = Ok(svg, R.kirmizi, 15); kat.kisa = [0, 1, 2, 3].map(function () { return Ok(svg, R.kirmizi, 6); }); ciz();
      },
      git: function (k, canli) { an = k && canli ? 0 : 99; if (k && canli) A.beklet(); if (!k && (canli || sonK !== k)) t = 0; sonK = k; ciz(); }, cik: function () { sonK = -1; },          // pencere boyu değişince baştan başlamaz
      kare: function (dt) { if (A.k) { if (an > 90) return; an += dt; if (an >= BIT) { an = 99; A.goster(); } ciz(); } else if (!A.az) { var o = t / SURE, y = (t += dt) / SURE, n = Math.floor(y); if (n < N && y - n >= .78 && o - n < .78) A.ses.tak(.6); ciz(); } }              // yalnız ilk turda duyulur: sonra konuşulur
    };
  });

  /* ---- 4. Sünger: aynı taş yatık ve dik. elle: taban genişler, taş alçalır (büyüklüğü aynı kalır), düğme yük koyar ---- */
  A.sahne('sunger', function (kok) {
    var svg = resim(kok), V, L = [], elle = false, B, yer = Yer(), YUK = ['', 'yük yok', '1 yük', '2 yük'];
    function basinc(q) { return q.n / (q.w / B.b); } function hedef(q) { return B.T * .42 * (1 - Math.exp(-.75 * basinc(q))); } function boy(q) { return B.b * B.b * 1.8 / q.w; }
    function kurSutun(n) {
      var q = { cx: B.cx[n], w: n ? B.b : B.b * 2, n: 1, d: -B.ust, v: 0, hal: 0 }; q.w0 = q.w; q.g = el('g', {}, svg); q.sun = el('path', { fill: '#D5E8D3', stroke: R.ink, 'stroke-width': 5, 'stroke-linejoin': 'round' }, q.g); q.goz = el('path', { fill: '#A9CDAE' }, q.g); q.kir = el('g', {}, q.g); q.oklar = []; q.tas = el('g', {}, q.g); q.sari = Ok(q.g, R.sari, B.b * .2);
      q.tut = el('g', {}, q.g); el('circle', { r: Math.max(30, B.r * 2), fill: 'transparent' }, q.tut); el('circle', { r: B.r, fill: R.tut, stroke: R.ink, 'stroke-width': 4 }, q.tut); A.cizgi(q.tut, 'M-7 0H7M-3-4-8 0-3 4M3-4 8 0 3 4', 2.6);
      A.tut(svg, q.tut, { ad: n ? 'Sağdaki taşın eni' : 'Soldaki taşın eni', cek: function (x) { q.w = sinir((x - q.cx - B.r - 5) * 2, B.b, B.b * 2.8); }, tus: function (d) { q.w = sinir(q.w + d * 10, B.b, B.b * 2.8); } });
      q.dn = A.dugme(q.g, q.cx, B.y + B.dy, 'yük yok', function () { q.n = q.n % 3 + 1; q.dn.yaz(YUK[q.n]); }, { b: B.yazi, w: B.yazi * 5.4 }); L.push(q);
    }
    function yuzey(q, x) { return cukur(x - q.cx, q.w / 2, Math.max(0, q.d), B.b * .5); }
    function ciz(q) {
      var x0 = q.cx - B.en / 2, x1 = q.cx + B.en / 2, d = 'M' + x0 + ' ' + B.y, x, i, h = boy(q), y = B.y - B.T + q.d, g = ''; for (x = x0; x <= x1 + .1; x += 4) d += 'L' + f1(x) + ' ' + f1(B.y - B.T + yuzey(q, x)); ver(q.sun, { d: d + 'L' + x1 + ' ' + B.y + 'Z' });
      for (i = 0; i < 26; i++) { var gx = x0 + B.en * (.05 + .9 * ((i * .7549 + .1) % 1)), k = .12 + .76 * ((i * .5698 + .3) % 1), kal = B.T - yuzey(q, gx), r = (3 + i % 4 * 1.6) * B.b / 80, gy = B.y - kal * k, ry = r * Math.max(.35, kal / B.T); g += 'M' + f1(gx - r) + ' ' + f1(gy) + 'a' + f1(r) + ' ' + f1(ry) + ' 0 1 0 ' + f1(2 * r) + ' 0a' + f1(r) + ' ' + f1(ry) + ' 0 1 0 ' + f1(-2 * r) + ' 0'; } ver(q.goz, { d: g });
      q.tas.textContent = ''; A.kutu(q.tas, q.cx - q.w / 2, y - h, q.w, h, 7, TAS, 5); A.cizgi(q.tas, 'M' + f1(q.cx - q.w * .36) + ' ' + f1(y - h * .72) + 'l' + f1(q.w * .1) + ' ' + f1(-h * .06) + 'M' + f1(q.cx + q.w * .2) + ' ' + f1(y - h * .2) + 'l' + f1(q.w * .12) + ' ' + f1(-h * .05), 4, '#8C9BB5'); var yh = B.b * .34, yw = B.b * .86; for (i = 1; i < q.n; i++) { A.kutu(q.tas, q.cx - yw / 2, y - h - yh * i, yw, yh, yh * .3, DEMIR, 4); }
      q.sari.ciz(q.cx, y - h - yh * (q.n - 1) + 10, 0, B.b * .36 * q.n);
      var m = Math.max(2, Math.round(q.w / B.b * 3)), p = basinc(q) * sinir(q.d / Math.max(4, hedef(q)), 0, 1.15); while (q.oklar.length < m) q.oklar.push(Ok(q.kir, R.kirmizi, B.ok)); q.oklar.forEach(function (o, j) { o.ciz(q.cx - q.w / 2 + (j + .5) * q.w / m, y + 4, 0, j < m && p > 0 ? p * B.b * .34 : 0); });
      q.tut.style.display = q.dn.g.style.display = elle ? '' : 'none'; ver(q.tut, { transform: 'translate(' + f1(q.cx + q.w / 2 + B.r + 5) + ' ' + f1(y - h / 2) + ')' });
    }
    function bas() { L.forEach(function (q) { q.w = q.w0; q.n = 1; q.d = -B.ust; q.v = 0; q.hal = 0; q.dn.yaz('yük yok'); }); }
    return {
      boy: function () { yer.boy(); V = A.tuval(svg, [1240, 372], [480, 330]); var eski = L, b0 = B && B.b; L = []; B = V.dik ? { b: 58, T: 104, en: 214, cx: [118, 362], y: 256, ust: 24, r: 14, ok: 8, yazi: 24, dy: 40 } : { b: 80, T: 150, en: 440, cx: [330, 910], y: 316, ust: 24, r: 17, ok: 9, yazi: 29, dy: 36 }; A.cizgi(svg, 'M' + (V.dik ? 4 : 40) + ' ' + B.y + 'H' + (V.w - (V.dik ? 4 : 40)), 5); kurSutun(0); kurSutun(1); eski.forEach(function (e, n) { var q = L[n], o = B.b / b0; q.w = e.w * o; q.n = e.n; q.d = e.d * o; q.v = e.v * o; q.hal = e.hal; q.dn.yaz(YUK[q.n]); }); L.forEach(ciz); },
      /* yalnız pencerenin ölçüsü değiştiyse çocuğun ayarladığı taşlar olduğu gibi kalır */
      git: function (k, canli) { var ayni = yer.ayni(k), kal = canli || ayni; if (!kal || k < 1) bas(); if (k) L.forEach(function (q) { q.hal = 1; if (!kal) { q.d = hedef(q); q.v = 0; } }); elle = k > 1; L.forEach(ciz); }, cik: yer.cik,
      kare: function (dt) { L.forEach(function (q) { if (!q.hal) return; var kur = q.w + ' ' + q.n; if (q.kur === kur && Math.abs(q.v) < .05 && Math.abs(hedef(q) - q.d) < .02) return; q.kur = kur; for (var h = dt / 8, i = 0; i < 8; i++) { var a = q.d < 0 ? 1500 : (hedef(q) - q.d) * 240 - q.v * 21; q.v += a * h; q.d += q.v * h; } ciz(q); }); }
    };
  });

  /* ---- 5. Balon: itiş derinlikle ve sıvının yoğunluğuyla artar, balonun hacmi havanınkine eklenen basınçla küçülür. Balonun indiği yer yaklaşık 25 metre ---- */
  A.sahne('derin', function (kok) {
    var SIVI = [['su', 1, SU, R.mavi], ['zeytinyağı', .92, '#E9E3A0', '#A79A3C'], ['bal', 1.42, '#F2C46B', '#B07A1E']], svg = resim(kok), V, B, x = 0, y = 0, hx, hy, kx, s = 0, elle = false, kat = {}, YON = [0, 60, 120, 180, 240, 300], yer = Yer(), t = 0;
    function metre(Y) { return (Y - B.y) * B.m; } function basinc(Y) { return Math.max(0, metre(Y)) * SIVI[s][1] / 10.3; }
    function yari() { return B.r * Math.pow(1 / (1 + basinc(y)), 1 / 3); }
    function ciz() {
      var r = yari(), i, d = '', w = A.az ? 0 : t; for (i = 0; i <= 62; i++) d += (i ? 'L' : 'M') + f1(V.w * i / 62) + ' ' + f1(B.y + Math.sin(i * .62 + w * 1.5) * 2.4); ver(kat.yuz, { d: d }); ver(kat.su, { d: d + 'V' + (B.dip - 16) + 'Q' + V.w + ' ' + B.dip + ' ' + (V.w - 16) + ' ' + B.dip + 'H16Q0 ' + B.dip + ' 0 ' + (B.dip - 16) + 'Z' });
      ver(kat.kayik, { transform: 'translate(' + f1(kx) + ' ' + f1(B.y + Math.sin(w * 1.5 + kx * .03) * 2) + ') scale(' + B.k + ') rotate(' + f1(Math.sin(w * 1.1) * 1.2) + ')' });
      var ex = kx + 74 * B.k, ey = B.y - 26 * B.k; ver(kat.ip, { d: 'M' + f1(ex) + ' ' + f1(ey) + 'Q' + f1((ex + x) / 2 + (x - ex) * .2) + ' ' + f1((ey + y) / 2) + ' ' + f1(x) + ' ' + f1(y - r) + 'M' + f1(x) + ' ' + f1(y + r) + 'v' + f1(B.r * .88) });
      ver(kat.balon, { transform: 'translate(' + f1(x) + ' ' + f1(y) + ')' }); ver(kat.deri, { rx: f1(r * .97), ry: f1(r) }); ver(kat.par, { d: 'M' + f1(-r * .5) + ' ' + f1(-r * .3) + 'Q' + f1(-r * .4) + ' ' + f1(-r * .6) + ' ' + f1(-r * .1) + ' ' + f1(-r * .64) }); ver(kat.tas, { transform: 'translate(0 ' + f1(r + B.r * .88) + ')' }); ver(kat.tasG, { fill: elle ? R.tut : DEMIR });
      kat.ok.forEach(function (o, j) { var a = YON[j] * Math.PI / 180, u = Math.cos(a), v = Math.sin(a), L = basinc(y + v * r) * B.ok; o.ciz(x + u * (r + 7 + L), y + v * (r + 7 + L), -u * L, -v * L); }); kat.tut.style.display = elle ? '' : 'none'; kat.dn.g.style.display = elle ? '' : 'none';
    }
    function yerles(a, b) { hx = sinir(a, B.x0, V.w - B.x1); hy = sinir(b, B.y + B.r + 6, B.alt); }
    function bas(k) { yerles(B.x, k ? B.alt : 0); x = hx; y = hy; kx = x - 74 * B.k; }
    function boya() { ver(kat.su, { fill: SIVI[s][2] }); ver(kat.yuz, { stroke: SIVI[s][3] }); kat.dn.yaz('Deniz: ' + SIVI[s][0]); }
    A.derinGoster = function () { yerles(B.x + 130, B.alt); };
    return {
      boy: function () {
        yer.boy(); var o = V && [(hx - B.x0) / (V.w - B.x1 - B.x0), (hy - B.y) / (B.alt - B.y)]; V = A.tuval(svg, [1240, 366], [480, 380]); B = V.dik ? { x: 170, y: 86, r: 34, dip: 326, alt: 238, m: .135, ok: 19.5, k: .62, x0: 92, x1: 92 } : { x: 560, y: 84, r: 38, dip: 366, alt: 262, m: .14, ok: 20.5, k: .72, x0: 140, x1: 112 };
        kat.kayik = el('g', {}, svg); kat.cocuk = el('g', { transform: 'translate(-6 8)' }, kat.kayik); kat.cocuk.innerHTML = A.cocuk({ ust: '#7259B8', kal: [0, -48], om: [8, -79], el: [[52, -58], [62, -50]], ayak: [[-9, 0], [9, 0]] }); A.sekil(kat.kayik, 'M-92-26H86Q78 12 56 18H-62Q-86 10-92-26Z', '#C98F5A', 6); A.cizgi(kat.kayik, 'M-86-10H80', 4, '#8A5A2B');
        kat.su = el('path', { opacity: .82 }, svg); kat.yuz = el('path', { fill: 'none', 'stroke-width': 5, 'stroke-linecap': 'round' }, svg); kat.ip = el('path', { fill: 'none', stroke: R.ink, 'stroke-width': 3 }, svg); kat.balon = el('g', {}, svg); kat.tas = el('g', {}, kat.balon); kat.tasG = A.sekil(kat.tas, 'M-17 0Q-18-4 0-4T17 0L21 18Q15 25 0 25T-21 18Z', DEMIR, 4); kat.tut = A.cizgi(kat.tas, 'M0 2V19M-9 10.500H9M-3 5 0 2 3 5M-3 16 0 19 3 16M-6 7.500-9 10.500-6 13.500M6 7.500 9 10.500 6 13.500', 2.6); kat.deri = el('ellipse', { fill: '#8FD3AE', stroke: R.ink, 'stroke-width': 5 }, kat.balon); kat.par = el('path', { fill: 'none', stroke: '#fff', 'stroke-width': 5, 'stroke-linecap': 'round' }, kat.balon);
        kat.ok = []; YON.forEach(function () { kat.ok.push(Ok(svg, R.kirmizi, V.dik ? 9 : 11)); }); el('circle', { r: 40, fill: 'transparent' }, kat.balon); el('circle', { cy: 10, r: 38, fill: 'transparent' }, kat.tas);        // balon da altındaki taş da tutulur; balonun üstü hep açık kalır
        /* tutulduğu yerden çekilir: balon parmağın altına sıçramaz. Düğme, denizin altında alt cümlenin hizasında durur */
        var tx = 0, ty = 0; A.tut(svg, kat.balon, { ad: 'Balon', al: function (a, b) { tx = hx - a; ty = hy - b; }, cek: function (a, b) { if (elle) yerles(a + tx, b + ty); }, tus: function (d) { yerles(hx, hy - d * 14); } });
        var yb = V.dik ? 24 : 29, dy = 354; if (!V.dik) { var m = svg.getScreenCTM(), a = $('.altsoz', kok).getBoundingClientRect(); dy = m ? (a.top + a.height / 2 - m.f) / m.d : 400; } kat.dn = A.dugme(svg, V.dik ? V.w / 2 : V.w - yb * 5.4, dy, '', function () { s = (s + 1) % 3; boya(); }, { b: yb, w: yb * 10.4 });
        if (o) { x = hx = B.x0 + o[0] * (V.w - B.x1 - B.x0); y = hy = B.y + o[1] * (B.alt - B.y); kx = x - 74 * B.k; } else bas(A.k); boya(); ciz();
      },
      git: function (k, canli) { var kal = yer.ayni(k); if (!kal && (!canli || k < 1)) { s = 0; boya(); bas(k); } if (k === 1 && canli) hy = B.alt; elle = k > 1; kat.balon.style.pointerEvents = elle ? '' : 'none'; ciz(); }, cik: yer.cik,
      kare: function (dt) { t += dt; var q = elle ? 1 - Math.exp(-dt * 14) : 0; if (elle) { x += (hx - x) * q; y += (hy - y) * q; } else { y += sinir(hy - y, -dt * 70, dt * 70); } kx += (x - 74 * B.k - kx) * (1 - Math.exp(-dt * 3.5)); ciz(); }
    };
  });
  /* =============== fışkıran su =============== */
  var PAY = 1 / 90, CAP = .12, DEL = Math.PI / 4 * CAP * CAP;       // su, saniyede 90 parça olarak izlenir; deliğin çapı ve alanı
  function Fis() { return { L: [], n: 0, borc: 0 }; }
  /* c: ağızdan çıkan su { x, y, u, w, v, e } ya da null. dus(p, eskiX, eskiY): parça bittiyse true */
  function fisAdim(f, h, g, c, dus) {
    for (var i = f.L.length - 1; i >= 0; i--) { var p = f.L[i], ox = p.x, oy = p.y; p.x += p.u * h; p.y += p.w * h - g * h * h / 2; p.w -= g * h; if (dus(p, ox, oy)) f.L.splice(i, 1); }
    if (!c || c.v < .06) { f.borc = 0; f.n++; return; } f.borc += h;
    while (f.borc >= PAY) { f.borc -= PAY; var y = f.borc; f.L.push({ x: c.x + c.u * y, y: c.y + c.w * y - g * y * y / 2, u: c.u, w: c.w - g * y, v: c.v, e: c.e, n: ++f.n }); }
  }
  /* ardı ardına çıkan parçalar bir şerit olur; su hızlandıkça şerit incelir (aynı su, daha dar yol). Dönen: [şerit, içinde akan açık çizgiler] */
  function fisYol(f, X, Y, s, c) {
    var L = f.L, i = 0, d = '', p = ''; function bir(q, a, b) { var v = Math.hypot(q.u, q.w) || .01, e = q.e * Math.min(1.3, Math.sqrt(q.v / v)) * s / 2, x = X(q.x), y = Y(q.y); a.push(f1(x + q.w / v * e) + ' ' + f1(y + q.u / v * e)); b.push(f1(x - q.w / v * e) + ' ' + f1(y - q.u / v * e)); }
    while (i < L.length) { var a = [], b = [], j = i, ac = false, o = null; for (; j < L.length && (j === i || L[j].n - L[j - 1].n === 1); j++) { var q = L[j]; if (o && j < L.length - 1 && L[j + 1].n - q.n === 1 && (Math.abs(q.x - o.x) + Math.abs(q.y - o.y)) * s < 5) continue; bir(q, a, b); if (o && q.n % 19 < 7 && !q.yan) { p += (ac ? 'L' : 'M' + f1(X(o.x)) + ' ' + f1(Y(o.y)) + 'L') + f1(X(q.x)) + ' ' + f1(Y(q.y)); ac = true; } else ac = false; o = q; } if (j === L.length && c && c.v >= .06) bir(c, a, b); if (a.length > 1) d += 'M' + a.join('L') + 'L' + b.reverse().join('L') + 'Z'; i = j; }
    return [d, p];
  }
  function fisCizer(ust, s) { var g = el('g', {}, ust), a = el('path', { fill: SU, stroke: R.mavi, 'stroke-width': Math.max(2, s * .028), 'stroke-linejoin': 'round' }, g), b = el('path', { fill: 'none', stroke: '#fff', 'stroke-width': Math.max(1.4, s * .026), 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: .85 }, g); return { g: g, ciz: function (q) { ver(a, { d: q[0] }); ver(b, { d: q[1] }); } }; }
  /* sıçrayan damlalar: {x, y, u, w, r, yer} */
  function sicrat(L, x, y, v, n) { for (var i = 0; i < n && L.length < 90; i++) L.push({ x: x + (Math.random() - .5) * .1, y: y + .01, yer: y - .02, u: (Math.random() - .42) * v * .5, w: v * (.16 + Math.random() * .32), r: .016 + Math.random() * .026 }); }
  function damlaAdim(L, h, g) { for (var i = L.length - 1; i >= 0; i--) { var p = L[i]; p.x += p.u * h; p.y += p.w * h; p.w -= g * h; if (p.y < p.yer && p.w < 0) L.splice(i, 1); } }
  function damlaYol(L, X, Y, s) { return L.map(function (p) { var r = Math.max(1.5, p.r * s); return 'M' + f1(X(p.x) - r) + ' ' + f1(Y(p.y)) + 'a' + f1(r) + ' ' + f1(r) + ' 0 1 0 ' + f1(2 * r) + ' 0a' + f1(r) + ' ' + f1(r) + ' 0 1 0 ' + f1(-2 * r) + ' 0'; }).join(''); }
  /* yan yana dalgalı su yüzü: vur, suyun düştüğü yerler [{ x, g }] (piksel, güç 0..1). Düz yerlerde ara nokta konmaz */
  function dalgali(x0, x1, y, vur, t, b) {
    var d = f1(x0) + ' ' + f1(y), n = Math.max(2, Math.round((x1 - x0) / 7)), i, j, bos = false, x, V = vur.filter(function (v) { return v.g > .01; });
    for (i = 1; i < n; i++) { var z = 0; x = x0 + (x1 - x0) * i / n; for (j = 0; j < V.length; j++) { var q = Math.abs(x - V[j].x) / b; if (q < 70) z += V[j].g * b * Math.exp(-q / 14) * Math.sin(q / 2.6 - t * 11); } if (Math.abs(z) < .06) { bos = true; continue; } if (bos) d += 'L' + f1(x - (x1 - x0) / n) + ' ' + f1(y); bos = false; d += 'L' + f1(x) + ' ' + f1(y + z); }
    return d + 'L' + f1(x1) + ' ' + f1(y);
  }
  function mantar(ust, b, renk) { var g = el('g', {}, ust); A.sekil(g, 'M' + f1(-b * .45) + ' ' + f1(-b * .42) + 'L' + f1(b * .75) + ' ' + f1(-b * .62) + 'V' + f1(b * .62) + 'L' + f1(-b * .45) + ' ' + f1(b * .42) + 'Z', renk, Math.max(2.5, b * .22)); return g; }

  /* musluk borusu: soldan gelir, x'te aşağı kıvrılır. y: borunun ortası, b: kalınlığı. Dönen: { ac(0..1): kolu boru boyunca yatırır (açık) ya da dik indirir (kapalı), agiz: ağzın yeri, en: ağzın eni } */
  function boruCiz(ust, x0, x, y, b, w) {
    var r = b * .6, agiz = y + b * 1.5, d = 'M' + f1(x0) + ' ' + f1(y) + 'H' + f1(x - r) + 'Q' + f1(x) + ' ' + f1(y) + ' ' + f1(x) + ' ' + f1(y + r) + 'V' + f1(agiz); [[b + 2 * w, R.ink], [b, TAS]].forEach(function (q) { A.cizgi(ust, d, q[0], q[1]).setAttribute('stroke-linecap', 'butt'); });
    A.kutu(ust, x - b * .8, agiz - b * .5, b * 1.6, b * .55, b * .15, TAS, w); var g = el('g', { transform: 'translate(' + f1(x - b * 3.4) + ' ' + f1(y) + ')' }, ust), v = el('g', {}, g); A.kutu(v, -b * .45, -b * .32, b * 2.7, b * .64, b * .3, DEMIR, w);
    return { ac: function (k) { ver(v, { transform: 'rotate(' + f1(90 + 90 * k) + ')' }); }, agiz: agiz, en: b * 1.25 };
  }

  /* ---- 6. Üç delikli kap: masa su boyundan yüksek, bu yüzden en derindeki su en uzağa gider. Musluk eksileni tamamlar: su boyu, oklar ve üç su konuşma boyunca olduğu gibi kalır ---- */
  A.sahne('sise', function (kok) {
    var svg = resim(kok), V, B, kat = {}, F, M, tipa, damla = [], t = 0, acik = false, MASA = 2.05, L = 1.95, KB = 2.12, EN = 1.4, DY = [.28, .92, 1.56], QV = 1.6, vana = 0, vur = [0, 0, 0], inis = [1, 1, 1], art = 0, yer = Yer(), H2 = A.$$('h2', kok);
    function X(m) { return B.x + m * B.s; } function Y(m) { return B.y - m * B.s; }
    function cikis(i) { if (!acik) return null; var v = Math.sqrt(2 * YER * (L - DY[i])); return { x: .05, y: MASA + DY[i], u: v, w: 0, v: v, e: CAP }; }
    function bas() { acik = false; vana = 0; F = [Fis(), Fis(), Fis()]; M = Fis(); damla = []; vur = [0, 0, 0]; inis = [0, 0, 0]; tipa = DY.map(function (h, i) { return { x: .1, y: MASA + h, a: 0, u: [2.3, 1.4, .5][i], w: [1.2, 1, .8][i], hal: 0 }; }); }
    function adim(h) {
      var Q = 0; F.forEach(function (f, i) { var c = cikis(i), indi = false; if (c) Q += c.v * DEL; fisAdim(f, h, YER, c, function (p) { if (p.y > -.05) return false; indi = true; inis[i] = p.x; if (Math.random() < .2 && !A.az) sicrat(damla, p.x, 0, 5, 1); return true; }); vur[i] += ((c && inis[i] ? sinir(c.v / 5, 0, 1) : 0) - vur[i]) * Math.min(1, h * 5); if (indi) vur[i] = Math.max(vur[i], .1); });
      if (acik && A.bekler && inis[0] && inis[1] && inis[2]) A.goster();
      fisAdim(M, h, YER, acik ? { x: -EN * .5, y: MASA + B.agiz, u: 0, w: -QV, v: QV, e: Math.min(kat.vana.en / B.s, Math.sqrt(Q * 4 / Math.PI / QV)) } : null, function (p) { return p.y < MASA + L - .03; });
      vana += ((acik ? 1 : 0) - vana) * Math.min(1, h * 12);
      damlaAdim(damla, h, YER); if (acik) tipa.forEach(function (p) { if (p.hal) return; p.w -= YER * h; p.x += p.u * h; p.y += p.w * h; p.a += 5 * h; if (p.y < .02 && p.w < 0) { p.hal = 1; p.y = .02; } });
    }
    function ciz() {
      if (A.k === 1) { H2[0].hidden = !A.bekler; H2[1].hidden = !!A.bekler; }          // yeni soru, sular yere varınca eskisinin yerine geçer
      var y0 = Y(MASA), q = 10, yuz = dalgali(X(-EN), X(0), Y(MASA + L), [{ x: X(-EN * .5), g: M.L.length > 4 ? 1 : 0 }], t, B.s * .022), kap = 'V' + (y0 - q) + 'Q' + X(0) + ' ' + y0 + ' ' + (X(0) - q) + ' ' + y0 + 'H' + (X(-EN) + q) + 'Q' + X(-EN) + ' ' + y0 + ' ' + X(-EN) + ' ' + (y0 - q) + 'Z'; ver(kat.su, { d: 'M' + yuz + kap }); ver(kat.yuz, { d: 'M' + yuz }); kat.musluk.ciz(fisYol(M, X, Y, B.s, null)); kat.vana.ac(vana);
      F.forEach(function (f, i) { kat.fis[i].ciz(fisYol(f, X, Y, B.s, cikis(i))); var d = (L - DY[i]) * B.s * .52; kat.ok[i].ciz(X(0) - 8 - d, Y(MASA + DY[i]), d, 0); ver(kat.tipa[i], { transform: 'translate(' + f1(X(tipa[i].x)) + ' ' + f1(Y(tipa[i].y) + (tipa[i].hal ? Math.sin(t * 3 + i) * 1.6 : 0)) + ') rotate(' + f1(tipa[i].a * 57.3) + ')' }); });
      ver(kat.damla, { d: damlaYol(damla, X, Y, B.s) }); var yol = dalgali(0, V.w, B.y, F.map(function (f, i) { return { x: X(inis[i]), g: vur[i] }; }), t, B.s * .035); ver(kat.havuz, { d: 'M' + yol + 'V' + (B.y + B.hv) + 'H0Z' }); ver(kat.havuzYuz, { d: 'M' + yol });
    }
    return {
      boy: function () {
        yer.boy(); V = A.tuval(svg, [1240, 392], [480, 400]); B = V.dik ? { x: 118, y: 372, s: 74, w: 4, hv: 14 } : { x: 520, y: 372, s: 76, w: 5, hv: 16 }; if (!F) bas(); var x0 = X(-EN), x1 = X(0), y0 = Y(MASA), alt = B.y + B.hv, b = B.s * .17;
        A.kutu(svg, x0 + 8, y0 + 12, 20, alt - y0 - 12, 0, TAHTA2, B.w); A.kutu(svg, x1 - 30, y0 + 12, 20, alt - y0 - 12, 0, TAHTA2, B.w); A.kutu(svg, x0 - 10, y0, x1 - x0 + 12, 15, 3, TAHTA, B.w); el('rect', { x: x0, y: Y(MASA + KB), width: x1 - x0, height: KB * B.s, fill: '#fff' }, svg);
        kat.musluk = fisCizer(svg, B.s); kat.vana = boruCiz(svg, -80, X(-EN * .5), V.dik ? 20 : 16, b, V.dik ? 3 : 4); B.agiz = (Y(0) - kat.vana.agiz) / B.s - MASA; kat.su = el('path', { fill: SU }, svg); kat.yuz = A.cizgi(svg, '', 4, R.mavi); kat.ok = DY.map(function () { return Ok(svg, R.kirmizi, V.dik ? 11 : 14); }); A.cizgi(svg, 'M' + x0 + ' ' + Y(MASA + KB) + 'V' + (y0 - 10) + 'Q' + x0 + ' ' + y0 + ' ' + (x0 + 10) + ' ' + y0 + 'H' + (x1 - 10) + 'Q' + x1 + ' ' + y0 + ' ' + x1 + ' ' + (y0 - 10) + 'V' + Y(MASA + KB), B.w + 1);
        kat.fis = DY.map(function () { return fisCizer(svg, B.s); }); kat.tipa = DY.map(function () { return mantar(svg, V.dik ? 13 : 14, '#C79B69'); }); kat.damla = el('path', { fill: SU, stroke: R.mavi, 'stroke-width': 1.6 }, svg); kat.havuz = el('path', { fill: SU, opacity: .9 }, svg); kat.havuzYuz = A.cizgi(svg, '', 3.5, R.mavi); A.cizgi(svg, 'M0 ' + alt + 'H' + V.w, B.w); ciz();
      },
      git: function (k, canli) { var kal = yer.ayni(k); if (k < 1 || (!canli && !kal) || !acik) bas(); if (k) { var ilk = !acik; acik = true; if (k === 1 && canli) A.beklet(); if (ilk && !canli) for (var i = 0; i < 250; i++) adim(1 / 120); } ciz(); }, cik: yer.cik,
      kare: function (dt) { t += dt; art += dt; while (art > 1 / 120) { adim(1 / 120); art -= 1 / 120; } ciz(); }
    };
  });

  /* suyun dolması: 1. Devam üç saniyede doldurur. Dolarken yeniden Devam'a basılırsa su kaldığı yerden yarım saniyede tamamlanır, sonucu söyleyen cümle ondan sonra açılır */
  function Dolum() {
    var D = { k: 0 }, u = 1, s = 3, bas = 0; D.git = function (n, canli) { if (n < 1) { D.k = 0; u = 1; } else if (!canli) { D.k = 1; u = 1; } else if (n === 1) { bas = 0; u = 0; s = 3; } else if (D.k < 1) { bas = D.k; u = 0; s = .5; A.beklet(); } };
    D.kare = function (dt) { if (u >= 1) return; u = Math.min(1, u + dt / s); D.k = bas + (1 - bas) * (bas ? u * (2 - u) : S3(u)); if (u >= 1) { D.k = 1; if (A.k > 1) A.goster(); } }; return D;
  }


  /* ---- 7. Göl ve ince boru: dipteki eş kapakları eş yaylar tutar. Su boyları eşitse yaylar da eşit sıkışır ---- */
  A.sahne('gol', function (kok) {
    var svg = resim(kok), V, B, k = 0, kat = {}, t = 0, D = Dolum();
    function yay(x, y0, y1, w) { var d = 'M' + x + ' ' + f1(y0), n = 7, i; for (i = 0; i < n; i++) d += 'L' + f1(x + (i % 2 ? -w : w)) + ' ' + f1(y0 + (y1 - y0) * (i + .5) / n); return d + 'L' + x + ' ' + f1(y1); }
    function ciz() {
      var H = B.dip - B.ust, h = H * k, y = B.dip - h, it = B.yay * k, W = B.w, g = B.gol, e = g.eg * h / H, z = A.az || !k ? 0 : Math.sin(t * 1.4) * 1.5; kat.su.forEach(function (p, n) { p[0].style.display = p[1].style.display = k > .01 ? '' : 'none'; });
      ver(kat.su[0][0], { d: 'M' + f1(g.a - e) + ' ' + f1(y) + 'Q' + g.x + ' ' + f1(y + z) + ' ' + f1(g.b + e) + ' ' + f1(y) + 'L' + g.b + ' ' + B.dip + 'H' + (g.x + W) + 'V' + f1(B.dip + it) + 'H' + (g.x - W) + 'V' + B.dip + 'H' + g.a + 'Z' }); ver(kat.su[0][1], { d: 'M' + f1(g.a - e) + ' ' + f1(y) + 'Q' + g.x + ' ' + f1(y + z) + ' ' + f1(g.b + e) + ' ' + f1(y) }); ver(kat.su[1][0], { d: 'M' + (B.bx - W) + ' ' + f1(y) + 'H' + (B.bx + W) + 'V' + f1(B.dip + it) + 'H' + (B.bx - W) + 'Z' }); ver(kat.su[1][1], { d: 'M' + (B.bx - W) + ' ' + f1(y) + 'H' + (B.bx + W) });
      ver(kat.yelken, { transform: 'translate(' + (V.dik ? 96 : 300) + ' ' + f1(y - 3 + z * .6) + ') scale(' + (V.dik ? .8 : 1) + ')' }); [g.x, B.bx].forEach(function (x, n) { ver(kat.kapak[n], { transform: 'translate(' + x + ' ' + f1(B.dip + it) + ')' }); ver(kat.yay[n], { d: yay(x, B.dip + it + 12, B.taban, W * .62) }); kat.ok[n].ciz(x, B.dip + it - 5 - h * .5, 0, h * .5); });
    }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 366], [480, 380]); B = V.dik ? { ust: 74, dip: 252, taban: 344, yay: 38, w: 21, gol: { x: 150, a: 44, b: 256, eg: 26 }, bx: 400, x0: 0, x1: 480, y: 58, yazi: 24 } : { ust: 74, dip: 244, taban: 336, yay: 40, w: 23, gol: { x: 440, a: 170, b: 710, eg: 70 }, bx: 980, x0: 40, x1: 1200, y: 58, yazi: 30 }; var g = B.gol, W = B.w, dip = B.dip;
        A.sekil(svg, 'M' + B.x0 + ' ' + (B.taban + 22) + 'V' + B.y + 'H' + (g.a - g.eg - 8) + 'L' + g.a + ' ' + dip + 'H' + (g.x - W) + 'V' + B.taban + 'H' + (g.x + W) + 'V' + dip + 'H' + g.b + 'L' + (g.b + g.eg + 8) + ' ' + B.y + 'H' + (B.bx - W) + 'V' + B.taban + 'H' + (B.bx + W) + 'V' + B.y + 'H' + B.x1 + 'V' + (B.taban + 22) + 'Z', TOPRAK, 5);
        A.cizgi(svg, 'M' + (g.a - g.eg + 4) + ' ' + B.ust + 'H' + (B.bx + W), 3, R.cizgi).setAttribute('stroke-dasharray', '3 11'); el('rect', { x: g.b + g.eg + 11, y: B.ust - 5, width: B.bx - W - g.b - g.eg - 14, height: 10, fill: TOPRAK }, svg);
        kat.yay = [0, 1].map(function () { return A.cizgi(svg, '', 5); }); kat.su = [0, 1].map(function () { return [el('path', { fill: SU }, svg), A.cizgi(svg, '', 4, R.mavi)]; }); kat.yelken = el('g', {}, svg); A.cizgi(kat.yelken, 'M2-12V-50', 4); A.sekil(kat.yelken, 'M7-47L30-16H7Z', '#fff', 4); A.sekil(kat.yelken, 'M-28-12H34L24 4H-18Z', '#C98F5A', 4.5); kat.kapak = [0, 1].map(function () { var q = el('g', {}, svg); A.kutu(q, -W + 1, 0, 2 * W - 2, 12, 3, DEMIR, 4); return q; }); kat.ok = [0, 1].map(function () { return Ok(svg, R.kirmizi, V.dik ? 13 : 15); });
        A.cizgi(svg, 'M' + (B.bx - W) + ' ' + (B.y - 14) + 'V' + B.taban + 'M' + (B.bx + W) + ' ' + (B.y - 14) + 'V' + B.taban, 6); A.yazi(svg, g.x, B.y - 18, 'göl', { b: B.yazi, k: 700 }); A.yazi(svg, B.bx, B.y - 24, 'ince boru', { b: B.yazi, k: 700 }); ciz();
      },
      git: function (n, canli) { D.git(n, canli); k = D.k; ciz(); }, kare: function (dt) { t += dt; D.kare(dt); k = D.k; if (k) ciz(); }
    };
  });

  /* ---- 8 ve 10. Kendi fıskiyeni kur: su boyu, üç deliğin yeri, tıpalar, masa, bardak, kabın eni, ağzın yönü, su azalır mı, Ay. Her deliğin arkasındaki kırmızı ok oradaki basınçtır ---- */
  var KAP = [1, 2, 4], TABAN = [.45, 1.8, 3.6], KBOY = 2, AGIZ = .42, ARA = .56, BR = .3, BH = .6, BHACIM = .17, TAVAN = 3.32, SAG = 5.1, OKB = .44, ESIK = 14;       // kabın eni ve taban alanı, boyu; ağzın boyu; deliklerin en az aralığı; bardağın yarı eni, boyu, aldığı su; basınç okunun ölçeği; parmak bu kadar piksel kaymadan çekme sayılmaz
  A.deneme({
    ad: 'Fıskiye', bas: 'Fışkırt', dur: 'Durdur',
    sorular: ['Kendi fıskiyeni kur. Kurcala, bak ne oluyor.', 'Suyu bardağa düşür. Kaç yol bulursun?', 'İki su birden bardağa düşsün. Olur mu?', 'Üstteki su daha uzağa düşsün. Olur mu?', 'Arkadaşına fıskiye kur: Su nereye düşer?'],
    kur: { su: 1.7, d: [.3, .9, 1.5], a: [0, 1, 0], masa: .7, bardak: 1.7, kap: 1, ag: 0, musluk: 1, ay: 0 },
    kod: [['su', .4, 1.9, .02], ['d', .16, 1.8, .02, 3], ['a', 0, 1, 1, 3], ['masa', .1, 1, .02], ['bardak', .9, 4.7, .02], ['kap', 0, 2, 1], ['ag', 0, 1, 1], ['musluk', 0, 1, 1], ['ay', 0, 1, 1]],
    ayar: [{ ad: 'Kap', k: 'kap', sec: ['ince', 'orta', 'geniş'] }, { ad: 'Ağız', k: 'ag', sec: ['düz', 'eğik'] }, { ad: 'Su', k: 'musluk', sec: ['azalır', 'azalmaz'] }, { ad: 'Ay', k: 'ay' }],
    kipirda: function (T) { return function (k) { T.sahne.salla = k; }; },          // yalnız görüntü kıpırdar, kurulan değişmez
    sahne: function (T, o) {
      var D = T.D, G, svg, kat = {}, S = T.sahne = {}, Y = null, F = [Fis(), Fis(), Fis()], M = Fis(), damla = [], K = { dolu: 0, tas: 0, dol: false }, vur = [0, 0, 0], inis = [null, null, null], okL = [0, 0, 0], iz = '', art = 0, t = 0, titre = 0, tutan = false, kapali = false, akti = false, bildi = false, gorevde = T.kilitli('d');
      function X(m) { return G.x + m * G.s; } function YY(m) { return G.y - m * G.s; } function cek() { return D.ay ? AYG : YER; }
      function hedef() { var k = S.salla || 0; return { L: D.su - k * .3, masa: D.masa, h: D.d.slice(), aci: D.ag * Math.PI / 4, en: KAP[D.kap], bar: D.bardak + k * .5, tip: D.a.slice(), cek: cek() / YER, vana: M.L.length ? 1 : 0 }; }
      function cikis(i, q) { q = q || Y; if (!D.a[i]) return null; var s = Math.sin(q.aci), c = Math.cos(q.aci), d = q.L - q.h[i] - AGIZ * s; if (d < .002) return null; var v = Math.sqrt(2 * cek() * d); return { x: AGIZ * c, y: q.masa + q.h[i] + AGIZ * s, u: v * c, w: v * s, v: v, e: CAP * Math.min(1, d / .05), d: d }; }
      /* suyun, bardak olmasa yere kadar izleyeceği yol: önceki denemeden kalan noktalı iz */
      function izle() { var d = ''; [0, 1, 2].forEach(function (i) { var c = cikis(i); if (!c) return; var g = cek(), son = (c.w + Math.sqrt(c.w * c.w + 2 * g * c.y)) / g; for (var k = 1; k <= 40; k++) { var z = son * k / 40; d += (k > 1 ? 'L' : 'M') + (c.x + c.u * z).toFixed(3) + ',' + (c.y + c.w * z - g * z * z / 2).toFixed(3); } }); if (d) iz = d; }
      function delikKoy(i, v) { var j; T.koy('d', sinir(v, .16 + i * ARA, 1.8 - (2 - i) * ARA), i); for (j = i + 1; j < 3; j++) if (D.d[j] - D.d[j - 1] < ARA) T.koy('d', D.d[j - 1] + ARA, j); for (j = i - 1; j >= 0; j--) if (D.d[j + 1] - D.d[j] < ARA) T.koy('d', D.d[j + 1] - ARA, j); T.degisti('d'); }
      function delikDegis(i) { if (T.gidiyor) izle(); bildi = true; T.koy('a', D.a[i] ? 0 : 1, i); T.degisti('a'); }
      /* su akarken yapılan değişiklik akışı kesmez: Her şey canlı değişir */
      T.degisti = function (k) { S.degis(k); T.ayarYaz(); if (!T.gidiyor) T.hazir(); };
      S.degis = function (k) { if (k === '') { iz = ''; bildi = true; return; } if (!T.gidiyor || tutan) return; if (k === 'kap' || k === 'ag' || k === 'musluk') izle(); if (k === 'ay') { izle(); kat.eski.ciz(kat.sonYol); kat.eskiK = 1; F.concat(M).forEach(function (f) { f.L = []; f.n++; }); damla = []; } };
      S.denetle = function (y) { return y.d[1] - y.d[0] > ARA - .001 && y.d[2] - y.d[1] > ARA - .001; };
      S.otur = function () { Y = hedef(); };

      S.boy = function (g, s) {
        G = g; svg = s; G.serit = 2 * G.r + 9; G.s = Math.min((G.h - G.serit - 4) / TAVAN, (G.en - 2 * G.r - 24) / (KAP[2] + SAG)); G.x = (G.en - (KAP[2] + SAG) * G.s + 2 * G.r + 14) / 2 + KAP[2] * G.s; G.fl = Math.max(5, G.s * .075); G.y = G.h - G.serit - G.fl; G.w = G.ince ? 3.5 : 5; if (!Y) Y = hedef();
        kat.gok = el('g', {}, svg); kat.zemin = el('rect', { x: 0, y: G.y + G.fl, width: G.en, height: G.h, fill: R.zemin }, svg); kat.iz = el('path', { fill: 'none', stroke: '#A3B0C8', 'stroke-width': G.ince ? 3 : 4.5, 'stroke-linecap': 'round', 'stroke-dasharray': G.ince ? '0.1 8' : '0.1 12' }, svg); kat.bacak = el('path', { fill: TAHTA2, stroke: R.ink, 'stroke-width': G.w * .8, 'stroke-linejoin': 'round' }, svg);
        kat.hava = el('path', { fill: '#fff' }, svg); kat.musluk = fisCizer(svg, G.s); var bw = Math.max(7, G.s * .115); kat.vana = boruCiz(svg, -20, X(-.5), bw * .5 + G.w * .8 + Math.max(1, YY(TAVAN)), bw, G.w * .8); kat.agizY = (G.y - kat.vana.agiz) / G.s;
        kat.su = el('path', { fill: SU }, svg); kat.suYuz = A.cizgi(svg, '', G.w * .75, R.mavi); var okw = sinir(G.s * .13, 7, 15); kat.ok = [0, 1, 2].map(function () { return Ok(svg, R.kirmizi, okw); }); kat.okAd = A.yazi(svg, 0, 0, 'basınç', { b: G.yazi, k: 700, yer: 'end' }); G.adEn = kat.okAd.getComputedTextLength() + 6; kat.cam = A.cizgi(svg, '', G.w); kat.tabla = el('path', { fill: TAHTA, stroke: R.ink, 'stroke-width': G.w * .8, 'stroke-linejoin': 'round' }, svg);
        kat.bArka = el('path', { fill: '#fff' }, svg); kat.eski = fisCizer(svg, G.s); kat.eskiK = 0; kat.fis = [0, 1, 2].map(function () { return fisCizer(svg, G.s); }); var u = AGIZ * G.s, b = Math.max(9, G.s * .17);
        /* ağız ve menteşeli tıpası: turuncu tıpaya dokununca kalkar, yeniden dokununca kapanır */
        kat.agiz = [0, 1, 2].map(function () { var q = el('g', {}, svg); A.kutu(q, -G.w * .3, -b / 2, u + G.w * .3, b, 2, TAS, G.w * .8); A.cizgi(q, 'M' + u + ' ' + -b * .72 + 'V' + b * .72, G.w); q.tipa = el('g', {}, q); A.cizgi(q.tipa, 'M0 0L' + f1(b * .14) + ' ' + f1(b * .4), G.w * .9); ver(mantar(q.tipa, b * 1.15, R.tut), { transform: 'translate(' + f1(b * .56) + ' ' + f1(b * .72) + ')' }); q.x = u; q.y = -b * .72; return q; });
        kat.havuz = el('path', { fill: SU }, svg); kat.havuzYuz = A.cizgi(svg, '', G.w * .6, R.mavi); A.cizgi(svg, 'M0 ' + (G.y + G.fl) + 'H' + G.en, G.w); kat.tasma = el('path', { fill: 'none', stroke: R.mavi, 'stroke-width': Math.max(2.5, G.s * .04), 'stroke-linecap': 'round' }, svg); kat.bSu = el('path', { fill: SU }, svg); kat.bYuz = A.cizgi(svg, '', G.w * .7, R.mavi); kat.bCam = A.cizgi(svg, '', G.w); kat.damla = el('path', { fill: SU, stroke: R.mavi, 'stroke-width': G.ince ? 1 : 1.6 }, svg);
        kat.ipucu = A.yazi(svg, Math.min(X(2.9), G.en - G.yazi * 9), Math.max(G.yazi * 1.4, YY(2.75)), 'Tıpaya dokun: Açılır, kapanır.', { b: G.yazi, renk: '#4B5670' }); if (gorevde) kat.ipucu.style.display = 'none';
        /* tutulan şey, tutulduğu yerden kaydığı kadar yürür: parmağın altına sıçramaz. p.oku: değeri, p.yaz(v): yenisi; p.x: yana çekilir; p.esik */
        function kay(p) {
          var v0, a0 = null; return { canli: true, yon: p.x ? 'yatay' : 'dikey', ad: p.ad, esik: p.esik, al: function (x, y) { if (T.gidiyor && !p.x) izle(); tutan = true; v0 = p.oku(); a0 = p.esik ? null : p.x ? x : -y; }, koy: function () { tutan = false; },
            cek: function (x, y) { var a = p.x ? x : -y; if (a0 === null) a0 = a; p.yaz(v0 + (a - a0) / G.s); }, tus: function (d) { p.yaz(p.oku() + d * .1); tutan = false; } };
        }
        if (!T.kilitli('su')) kat.tSu = T.tutamak(svg, kay({ ad: 'Su boyu', oku: function () { return Y.L; }, yaz: function (v) { T.koy('su', v); K.dol = true; T.degisti('su'); } }));
        if (!T.kilitli('masa')) kat.tMasa = T.tutamak(svg, kay({ ad: 'Masanın yüksekliği', oku: function () { return D.masa; }, yaz: function (v) { T.koy('masa', v); T.degisti('masa'); } }));
        /* delik sırası (ok, düğme, ağız, tıpa) bütünüyle tutulur: çekince kayar, dokununca tıpası açılır ya da kapanır. Titreyen parmak çekme sayılmaz */
        kat.tDelik = [0, 1, 2].map(function (i) {
          if (gorevde) return null; var r = Math.min(G.r, Math.max(12, ARA * G.s * .42)), q = el('g', { 'class': 'tutamak' }, svg), bas = null; q.bos = el('rect', { x: -24, width: 24 + u + b + Math.max(30, b * 1.6), height: 44, y: -22, fill: 'transparent' }, q); q.dug = el('g', {}, q); el('circle', { r: r, stroke: R.ink, 'stroke-width': G.ince ? 2.5 : 4 }, q.dug); el('path', { d: 'M0-10V10M-5-5 0-11 5-5M-5 5 0 11 5 5', transform: 'scale(' + r / 20 + ')', fill: 'none', stroke: R.ink, 'stroke-width': 3.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, q.dug);
          q.r = r; T.tut(q, kay({ ad: (i + 1) + '. delik', esik: ESIK, oku: function () { return D.d[i]; }, yaz: function (v) { delikKoy(i, v); } }));
          q.addEventListener('pointerdown', function (e) { bas = [e.clientX, e.clientY]; }); q.addEventListener('pointermove', function (e) { if (bas && Math.abs(e.clientX - bas[0]) + Math.abs(e.clientY - bas[1]) >= ESIK) bas = null; }); q.addEventListener('pointerup', function () { if (bas) { bas = null; delikDegis(i); } }); q.addEventListener('pointercancel', function () { bas = null; }); q.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); delikDegis(i); } }); return q;
        });
        if (!T.kilitli('bardak')) kat.tBar = T.tutamak(svg, kay({ x: 1, ad: 'Bardağın yeri', oku: function () { return D.bardak; }, yaz: function (v) { T.koy('bardak', v); T.degisti('bardak'); } }));
        kat.izSon = null;
      };
      S.hazir = function () { if (akti) { if (!kapali) izle(); akti = false; } K.dol = false; kapali = false; ayCiz(); };
      function ayCiz() { kat.gok.textContent = ''; ver(kat.zemin, { fill: D.ay ? '#D4D4DA' : R.zemin }); if (!D.ay) return; var r = sinir(G.s * .3, 13, 28), x = X(SAG - .75), y = r + 8; el('circle', { cx: x, cy: y, r: r, fill: '#8FB8EC', stroke: R.ink, 'stroke-width': 3 }, kat.gok); el('path', { d: 'M-14-6Q-6-16 4-12 8-4 0 0-10 4-14-6ZM4 8Q12 2 14 8 10 16 4 8Z', transform: 'translate(' + x + ' ' + y + ') scale(' + r / 21 + ')', fill: '#8CCB9B' }, kat.gok); }
      S.basla = function () {
        /* bütün tıpalar takılıysa fışkıracak yer yok: tıpalar titrer, ipucu yeniden görünür, düğme olduğu gibi kalır */
        if (!D.a[0] && !D.a[1] && !D.a[2]) { titre = 1; bildi = false; T.hazir(); T.soyle('Bütün tıpalar takılı.'); return; }
        akti = true; F.concat(M).forEach(function (f) { f.L = []; f.n++; f.borc = 0; }); damla = []; inis = [null, null, null]; K.dolu = 0; K.tas = 0;
      };
      /* sınama ve öğretmen sayfası için: suyun boyu, bardaktaki su, son düştüğü yerler, basınç oklarının boyu (piksel) */
      S.yer = function () { return { L: Y.L, dolu: K.dolu, inis: inis.slice(), havada: F.reduce(function (a, f) { return a + f.L.length; }, 0), Y: Y, ok: okL.slice() }; };

      function seyrek() { return D.ay ? .3 : 1; }                    // Ay’da damlalar uzun süre havada kalır, az damla yeter
      function yari(y) { return BR * (.8 + .2 * sinir(y / BH, 0, 1)); }                    // bardak dibine doğru daralır
      function dus(i) { return function (p, ox, oy) {
        var a = Y.bar - yari(p.y), b = Y.bar + yari(p.y), yuz = .03 + Math.min(1, K.dolu) * (BH - .05), hiz = Math.hypot(p.u, p.w);
        if (p.yan) p.x = a - .025; else if (!p.ic && p.y < BH) { var kx = oy >= BH ? ox + (p.x - ox) * (oy - BH) / (oy - p.y || 1) : p.x; if (kx > a && kx < b && (oy >= BH || ox > a)) { p.ic = 1; } else if (ox <= a && p.x > a) { p.yan = 1; p.x = a - .025; p.u = 0; p.w *= .4; } }
        if (p.ic) { if (p.x > b - .05) { p.x = b - .05; p.u = 0; } else p.x = Math.max(p.x, a + .02); if (p.y < yuz + (p.u ? 0 : .06)) { inis[i] = { x: p.x, yer: 'bardak' }; if (T.gidiyor) { if (!K.dolu) T.soyle('Su bardağa düşüyor.'); K.dolu += p.v * DEL * PAY / BHACIM; if (K.dolu > 1) { K.dolu = 1; K.tas = 1; } } if (Math.random() < .1 * seyrek()) sicrat(damla, p.x, yuz, Math.min(3.4, hiz) * .8, 1); return true; } return false; }
        if (p.y > -.04) return false; inis[i] = { x: p.x + p.u * p.y / Math.max(.1, -p.w), yer: p.yan ? 'yan' : 'havuz' }; if (Math.random() < .22 * seyrek()) sicrat(damla, p.x, 0, Math.min(6, hiz) * .9, 1); return true;
      }; }
      function adim(h) {
        var H = hedef(), r = 1 - Math.exp(-h * 20), g = cek(), Q = 0, i; ['masa', 'aci', 'en', 'bar', 'cek', 'vana'].forEach(function (k) { Y[k] += (H[k] - Y[k]) * r; }); for (i = 0; i < 3; i++) { Y.h[i] += (H.h[i] - Y.h[i]) * r; Y.tip[i] += (H.tip[i] - Y.tip[i]) * r; } t += h; titre = Math.max(0, titre - h * 1.4);
        F.forEach(function (f, i) { var c = T.gidiyor ? cikis(i) : null, n = f.L.length; if (c) Q += c.v * DEL * (c.e / CAP); fisAdim(f, h, g, c, dus(i)); var var2 = f.L.length < n && inis[i] && inis[i].yer !== 'bardak'; vur[i] += ((var2 || (c && inis[i] && inis[i].yer !== 'bardak' && f.L.length > 8) ? 1 : 0) - vur[i]) * Math.min(1, h * 6); });
        if (!T.gidiyor || tutan && K.dol) { Y.L += (H.L - Y.L) * r; } else if (K.dol) { Y.L += (H.L - Y.L) * r; if (Math.abs(H.L - Y.L) < .003) { Y.L = H.L; K.dol = false; } } else if (D.musluk) Y.L += sinir(H.L - Y.L, -h, h * .55); else { Y.L -= Q * h / TABAN[D.kap]; if (Q > 0) kapali = true; }
        if (!T.gidiyor) K.dolu += (0 - K.dolu) * Math.min(1, h * 7); K.tas = Math.max(0, K.tas - h * 3);
        var qv = T.gidiyor && D.musluk && Q > .001 ? 1.6 : 0, yuz = Y.masa + Y.L - .03; fisAdim(M, h, g, qv ? { x: -.5, y: kat.agizY, u: 0, w: -qv, v: qv, e: Math.min(kat.vana.en / G.s, Math.sqrt(Q * 4 / Math.PI / qv)) } : null, function (p) { return p.y < yuz; }); damlaAdim(damla, h, g); if (kat.eskiK > 0) kat.eskiK = Math.max(0, kat.eskiK - h * 3.5);
      }
      S.kare = function (dt) { if (!Y) return; art += dt; while (art > 1 / 120) { adim(1 / 120); art -= 1 / 120; } S.ciz(); };

      S.ciz = function () {
        if (!Y) return; var s = G.s, y0 = YY(Y.masa), xs = X(-Y.en), xr = X(0), ys = YY(Y.masa + Y.L), yk = YY(Y.masa + KBOY), q = Math.min(10, s * .1), dip = 'V' + f1(y0 - q) + 'Q' + f1(xr) + ' ' + f1(y0) + ' ' + f1(xr - q) + ' ' + f1(y0) + 'H' + f1(xs + q) + 'Q' + f1(xs) + ' ' + f1(y0) + ' ' + f1(xs) + ' ' + f1(y0 - q), yer = G.y + G.fl, k = Math.max(7, s * .09), aki = M.L.length > 6 ? 1 : 0;
        ver(kat.hava, { d: 'M' + f1(xs) + ' ' + f1(yk) + 'H' + f1(xr) + dip + 'Z' }); var yuz = dalgali(xs, xr, ys, [{ x: X(-.5), g: aki }], t, s * .022); ver(kat.su, { d: 'M' + yuz + dip + 'Z' }); ver(kat.suYuz, { d: 'M' + yuz }); ver(kat.cam, { d: 'M' + f1(xr) + ' ' + f1(yk) + dip + 'V' + f1(yk) });
        ver(kat.tabla, { d: 'M' + f1(xs - s * .12) + ' ' + f1(y0) + 'H' + f1(xr + s * .1) + 'v' + f1(k) + 'H' + f1(xs - s * .12) + 'Z' }); var bg = Math.max(6, s * .13), bd = '', n = Y.en > 3 ? 3 : 2; if (yer - y0 - k > 3) for (var i = 0; i < n; i++) { var bx = xs + (xr - xs - bg) * i / (n - 1); bd += 'M' + f1(bx) + ' ' + f1(y0 + k) + 'h' + f1(bg) + 'V' + f1(yer) + 'h' + f1(-bg) + 'Z'; } ver(kat.bacak, { d: bd });
        kat.musluk.ciz(fisYol(M, X, YY, s, null)); kat.vana.ac(Y.vana); if (kat.izSon !== iz) ver(kat.iz, { d: (kat.izSon = iz).replace(/([\d.-]+),([\d.-]+)/g, function (m, a, b) { return f1(X(+a)) + ' ' + f1(YY(+b)); }) });
        var topla = ['', '']; F.forEach(function (f, i) { var c = T.gidiyor ? cikis(i) : null, y = fisYol(f, X, YY, s, c); kat.fis[i].ciz(y); topla[0] += y[0]; topla[1] += y[1]; var g = kat.agiz[i], yy = YY(Y.masa + Y.h[i]); ver(g, { transform: 'translate(' + f1(xr) + ' ' + f1(yy) + ') rotate(' + f1(-Y.aci * 57.296) + ')' }); /* tıpa düz ağızda yukarı, eğik ağızda aşağı açılır: suyun yolunda durmaz */ var yan = Math.cos(Y.aci * 4) || .01; ver(g.tipa, { transform: 'translate(' + f1(g.x) + ' ' + f1(g.y * yan) + ') scale(1 ' + yan.toFixed(2) + ') rotate(' + f1(-100 * Y.tip[i] + (titre && !D.a[i] ? Math.sin(t * 38) * 7 * titre : 0)) + ')' }); g.style.display = gorevde && !D.a[i] ? 'none' : ''; if (gorevde) g.tipa.style.display = 'none';
          /* basınç oku: boyu, delikle su yüzü arasındaki yükseklik ve çekimle uzar; kabın eni onu değiştirmez */
          var der = Y.L - Y.h[i], L = der > .01 && !(gorevde && !D.a[i]) ? (6.200 + der * s * OKB * Y.cek) * Math.min(1, der / .03) : 0; okL[i] = L; kat.ok[i].ciz(xr - G.w - L, yy, L, 0);
          if (kat.tDelik[i]) { ver(kat.tDelik[i], { transform: 'translate(' + f1(xr) + ' ' + f1(yy) + ')' }); var ku = AGIZ * s * .5; ver(kat.tDelik[i].dug, { transform: 'translate(' + f1(Math.cos(Y.aci) * ku) + ' ' + f1(-Math.sin(Y.aci) * ku) + ')' }); var us = i < 2 ? Math.min(28, (Y.h[i + 1] - Y.h[i]) * s / 2) : 34, al = i ? Math.min(28, (Y.h[i] - Y.h[i - 1]) * s / 2) : 34; ver(kat.tDelik[i].bos, { y: f1(-us), height: f1(us + al) }); } });
        var e = okL[0] > okL[1] ? 0 : 1, sol = xr - G.w - okL[e] - 6; kat.okAd.style.display = okL[e] > 7 && sol - G.adEn > xs ? '' : 'none'; ver(kat.okAd, { x: f1(sol), y: f1(YY(Y.masa + Y.h[e]) + G.yazi * .34) });
        kat.sonYol = topla; kat.eski.g.style.opacity = kat.eskiK; kat.eski.g.style.display = kat.eskiK > 0 ? '' : 'none';
        var a = X(Y.bar - BR), b = X(Y.bar + BR), da = X(Y.bar - BR * .8), db = X(Y.bar + BR * .8), bu = YY(BH), dp = yer - G.w * .4, kd = Math.min(1, K.dolu), bs = dp - (dp - bu - G.w) * kd, su = (da - a) * (1 - (dp - bs) / (dp - bu)), alt = 'L' + f1(db) + ' ' + f1(dp) + 'H' + f1(da) + 'Z'; ver(kat.bArka, { d: 'M' + f1(a) + ' ' + f1(bu) + 'H' + f1(b) + alt }); ver(kat.bSu, { d: kd > .005 ? 'M' + f1(a + su) + ' ' + f1(bs) + 'H' + f1(b - su) + alt : '' }); ver(kat.bYuz, { d: kd > .02 ? 'M' + f1(a + su) + ' ' + f1(bs) + 'H' + f1(b - su) : '' }); ver(kat.bCam, { d: 'M' + f1(a) + ' ' + f1(bu) + 'L' + f1(da) + ' ' + f1(dp) + 'H' + f1(db) + 'L' + f1(b) + ' ' + f1(bu) });
        ver(kat.tasma, { d: 'M' + f1(a - 4) + ' ' + f1(bu + 1) + 'L' + f1(da - 4) + ' ' + f1(G.y) + 'M' + f1(b + 4) + ' ' + f1(bu + 1) + 'L' + f1(db + 4) + ' ' + f1(G.y), opacity: f1(Math.min(1, K.tas * 1.4)) }); ver(kat.damla, { d: damlaYol(damla, X, YY, s) }); var hy = dalgali(0, G.en, G.y, F.map(function (f, i) { return { x: inis[i] ? X(inis[i].x) : 0, g: vur[i] }; }), t, Math.max(1.4, s * .026)); ver(kat.havuz, { d: 'M' + hy + 'V' + yer + 'H0Z' }); ver(kat.havuzYuz, { d: 'M' + hy });
        if (kat.tSu) kat.tSu.yer(xs - G.r - 7, ys); if (kat.tMasa) kat.tMasa.yer(xs - G.r - 7, y0 + G.r * 1.25); if (kat.tBar) kat.tBar.yer((a + b) / 2, yer + G.r + 5); if (!gorevde) kat.ipucu.style.display = bildi || T.gidiyor ? 'none' : ''; if ((kat.gok.firstChild ? 1 : 0) !== D.ay) ayCiz();
      };
      return S;
    }
  }, { gorev: { soru: 'Deliğe dokunmadan su bardağa nasıl düşer?', kur: { su: 1, d: [.16, .72, 1.28], a: [1, 0, 0], masa: .7, bardak: 1.8, kap: 0 }, kilit: ['d', 'a', 'bardak'] } });
  A.fiskiyeGoster = function () { var T = A.sonAlan; T.D.a = [1, 1, 0]; T.degisti('a'); T.basla(); };

  /* ---- 9. Baraj: su doldukça duvarı iten oklar dipte uzar ---- */
  A.sahne('baraj', function (kok) {
    var svg = resim(kok), V, B, k = 0, kat = {}, t = 0, D = Dolum();
    function ciz() { var H = (B.y - B.ust) * k, y = B.y - H, i, d = 'M-80 ' + f1(y), z = A.az || !k ? 0 : 1; for (i = 0; i <= 40; i++) d += 'L' + f1(B.x * i / 40) + ' ' + f1(y + z * Math.sin(i * .6 + t * 1.6) * 2); ver(kat.su, { d: k > .01 ? d + 'V' + B.y + 'H-80Z' : '' }); ver(kat.yuz, { d: k > .01 ? d : '' }); kat.ok.forEach(function (o, n) { var yy = B.y - (B.y - B.ust) * (n + .45) / kat.ok.length, L = Math.max(0, yy - y) * B.ok; o.ciz(B.x - 6 - L, yy, L, 0); }); }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 440], [480, 380]); B = V.dik ? { x: 262, y: 330, ust: 96, tepe: 74, w0: 34, w1: 132, ok: .62, n: 6 } : { x: 640, y: 386, ust: 74, tepe: 46, w0: 52, w1: 214, ok: .66, n: 6 };
        el('rect', { x: -80, y: B.y, width: V.w + 160, height: V.h - B.y, fill: TOPRAK }, svg); kat.su = el('path', { fill: SU }, svg); kat.yuz = A.cizgi(svg, '', 4.5, R.mavi);
        if (!V.dik) { [[1010, 74, '#E7B8B0'], [1120, 60, '#F3DDA6']].forEach(function (e) { A.kutu(svg, e[0] - e[1] / 2, B.y - e[1] * .7, e[1], e[1] * .7, 2, e[2], 4.5); A.sekil(svg, 'M' + (e[0] - e[1] * .66) + ' ' + (B.y - e[1] * .68) + 'L' + e[0] + ' ' + (B.y - e[1] * 1.2) + 'L' + (e[0] + e[1] * .66) + ' ' + (B.y - e[1] * .68) + 'Z', DEMIR, 4.5); A.kutu(svg, e[0] - 8, B.y - 26, 16, 26, 1, '#fff', 3.5); }); }
        A.sekil(svg, 'M' + B.x + ' ' + B.y + 'V' + B.tepe + 'h' + B.w0 + 'Q' + (B.x + B.w0 + (B.w1 - B.w0) * .2) + ' ' + (B.y - (B.y - B.tepe) * .42) + ' ' + (B.x + B.w1) + ' ' + B.y + 'Z', '#CBD5E5', 6); A.cizgi(svg, 'M-80 ' + B.y + 'H' + (V.w + 80), 5); kat.ok = []; for (var i = 0; i < B.n; i++) kat.ok.push(Ok(svg, R.kirmizi, V.dik ? 12 : 16)); ciz();
      },
      git: function (n, canli) { D.git(n, canli); k = D.k; ciz(); }, kare: function (dt) { t += dt; D.kare(dt); k = D.k; if (k) ciz(); }
    };
  });

  $('#phet').onclick = function () { A.ac({ baslik: 'PhET: Basınç', phet: 'https://phet.colorado.edu/sims/html/under-pressure/latest/under-pressure_tr.html' }); };
  A.basla({ dosya: '__AD__', yol: ['Giriş', 'Kavramlar', 'Deney', 'Tartışma'] });
})();

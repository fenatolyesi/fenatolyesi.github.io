/* Kara delikler: slaytların sahneleri. Yerleri ve sözleri ders/karadelik.html içinde.
   Hesap: Dönmeyen kara delik (Schwarzschild). M kütledir, uzunluk birimiyle ölçülür: Olay ufku 2M, ışığın çevresinde dönebildiği yer 3M, sağlam yıldız yörüngelerinin en yakını 6M. Işık 3√3 M'den yakına yönelirse kurtulamaz.
   y aşağı doğru artar. Renkler: sarı ışık, mor olay ufku ve kurtulamayan ışık, mavi yıldız. */
(function () {
  'use strict';
  var A = window.Sunum, R = A.renk, el = A.el, ver = A.ver, $ = A.$, PI = Math.PI;
  var GECE = '#1B2544', ESKI = '#5A6BA3', TANE = '#FFF6D2', MOR = '#A78BE0', SIYAH = '#04060D', MAVI = '#9BC1F0', IZ = '#DCE6FA', HIZ = 8;          // HIZ: ışık saniyede kaç birim yol alır; yıldızın saati de budur
  var resim = function (kok) { return $('.resim svg', kok); };
  /* resmin boyu ekrandaki yere uyar. yatay, dik: [en, en az boy, en çok boy]. V.o: bir birim kaç piksel, V.par: parmağa yeten yarıçap (birim) */
  function tuval(svg, yatay, dik) { var q = A.dik() ? dik : yatay, k = svg.parentNode, h = Math.round(A.sinir(q[0] * k.clientHeight / (k.clientWidth || 1), q[1], q[2])), V = A.tuval(svg, [q[0], h], [q[0], h]); V.o = Math.min(k.clientWidth / V.w, k.clientHeight / V.h) || 1; V.par = Math.max(24, 24 / V.o); return V; }

  /* ================= HESAP ================= */
  /* Işığın yolu: u'' + u = 3Mu² denklemi, aynı yolu veren çekim biçiminde (ivme = -3 M h² r / r^5), adımı uzaklıkla küçülen dördüncü derece Runge-Kutta ile çözülür.
     Başlangıç ufkun dışında olmalı. Dönen: n: noktalar, u: o noktaya kadar yol, L: boyu, son: 'yutuldu' ya da 'kacti', don: toplam dönüş (radyan), en: en yakın geçtiği uzaklık */
  function Isik(M, x, y, dx, dy, uzak) {
    var R = 2 * M, u = Math.hypot(dx, dy), vx = dx / u, vy = dy / u, h2 = Math.pow(x * vy - y * vx, 2), K = 3 * M * h2, n = [[x, y]], U = [0], L = 0, son = 'kacti', a0 = Math.atan2(vy, vx), don = 0, px = x, py = y, pd = 0, r = Math.hypot(x, y), en = r; uzak = uzak || 26;
    function f(x, y) { var q = x * x + y * y; return -K / (q * q * Math.sqrt(q)); }
    for (var i = 0; i < 6000; i++) {
      var h = Math.min(.4, .03 * r) / Math.hypot(vx, vy), ox = x, oy = y, ro = r, k = f(x, y), ax = k * x, ay = k * y, x2 = x + vx * h / 2, y2 = y + vy * h / 2, ux = vx + ax * h / 2, uy = vy + ay * h / 2; k = f(x2, y2);
      var bx = k * x2, by = k * y2, x3 = x + ux * h / 2, y3 = y + uy * h / 2, wx = vx + bx * h / 2, wy = vy + by * h / 2; k = f(x3, y3); var cx = k * x3, cy = k * y3, x4 = x + wx * h, y4 = y + wy * h, zx = vx + cx * h, zy = vy + cy * h; k = f(x4, y4);
      x += h / 6 * (vx + 2 * ux + 2 * wx + zx); y += h / 6 * (vy + 2 * uy + 2 * wy + zy); vx += h / 6 * (ax + 2 * bx + 2 * cx + k * x4); vy += h / 6 * (ay + 2 * by + 2 * cy + k * y4); r = Math.hypot(x, y); en = Math.min(en, r);
      if (r <= R) { k = (ro - R) / (ro - r); x = ox + (x - ox) * k; y = oy + (y - oy) * k; k = R / Math.hypot(x, y); x *= k; y *= k; son = 'yutuldu'; } var a = Math.atan2(vy, vx), d = a - a0; if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; don += d; a0 = a;
      if (son === 'yutuldu' || Math.abs(don - pd) > .04 || Math.hypot(x - px, y - py) > .8) { L += Math.hypot(x - px, y - py); n.push([x, y]); U.push(L); px = x; py = y; pd = don; } if (son === 'yutuldu' || (r > uzak && x * vx + y * vy > 0)) break;
    }
    return { n: n, u: U, L: L, son: son, don: don, en: en, aci: a0 };
  }
  /* yolun, ortası (x, y), yarıçapı r olan yuvarlağa ilk girdiği yer (yolun başından uzaklığı); girmezse Infinity. u0: buradan sonrasına bakılır */
  function giris(I, x, y, r, u0) {
    var n = I.n, U = I.u, i, a, b, dx, dy, fx, fy, l, p, q, k; for (i = 1; i < n.length; i++) {
      if (U[i] < (u0 || 0)) continue; a = n[i - 1]; b = n[i]; dx = b[0] - a[0]; dy = b[1] - a[1]; fx = a[0] - x; fy = a[1] - y; l = dx * dx + dy * dy; if (!l) continue; p = (fx * dx + fy * dy) / l; q = p * p - (fx * fx + fy * fy - r * r) / l; if (q < 0) continue; q = Math.sqrt(q); k = -p - q; if (k > 1 || -p + q < 0) continue;
      k = U[i - 1] + Math.max(0, k) * (U[i] - U[i - 1]); if (k >= (u0 || 0)) return k; if (-p + q >= 0 && U[i - 1] + Math.min(1, -p + q) * (U[i] - U[i - 1]) >= u0) return u0;
    } return Infinity;
  }
  function nokta(I, s) { var U = I.u, a = 0, b = U.length - 1, k; if (s <= 0) return I.n[0]; if (s >= I.L) return I.n[b]; while (b - a > 1) { k = (a + b) >> 1; if (U[k] <= s) a = k; else b = k; } k = (s - U[a]) / (U[b] - U[a] || 1); return [I.n[a][0] + (I.n[b][0] - I.n[a][0]) * k, I.n[a][1] + (I.n[b][1] - I.n[a][1]) * k]; }

  /* Kara deliğin çevresinde dönen yıldız: ivme = -M r / r³ (1 + 3h²/r²). Çember hızıyla başlar. 6M'den yakında çember sağlam değildir: En küçük eksik yıldızı içeri düşürür, burada eksiği biz veriyoruz (yüzde bir buçuk). Saat yıldızın kendi saatidir; düşerken çizimde ışıktan hızlı görünmesin diye orada yavaşlatılır */
  function Donen(M, r, aci) {
    var v = Math.min(1, r > 3.2 * M ? Math.sqrt(M / r / (1 - 3 * M / r)) : 1) * (r > 6 * M ? 1 : .985), Y = { x: r * Math.cos(aci), y: r * Math.sin(aci), vx: v * Math.sin(aci), vy: -v * Math.cos(aci), r: r }, h2 = r * r * v * v, art = 0;
    function iv(x, y) { var q = x * x + y * y; return -M / (q * Math.sqrt(q)) * (1 + 3 * h2 / q); }
    Y.ilerle = function (t, yer) { art += t; while (art > .01) { art -= .01 * Math.max(1, Math.hypot(Y.vx, Y.vy)); var k = iv(Y.x, Y.y); Y.vx += k * Y.x * .005; Y.vy += k * Y.y * .005; Y.x += Y.vx * .01; Y.y += Y.vy * .01; k = iv(Y.x, Y.y); Y.vx += k * Y.x * .005; Y.vy += k * Y.y * .005; Y.r = Math.hypot(Y.x, Y.y); if (Y.r < (yer || 2 * M)) { Y.dustu = true; art = 0; return; } } };
    return Y;
  }
  /* Işığın sapma açısı (M = 1 için): b uzaklığından gelen ışık ne kadar bükülür. Gökyüzünün merceklenmesi bundan çizilir */
  var SAPMA = null;
  function sapma() {
    if (SAPMA) return SAPMA; SAPMA = { b: [], a: [] }; for (var q = 0; q < 90; q++) {
      var b = 3 * Math.sqrt(3) * (1 + 5e-4 * Math.exp(q * .1106)), u = 0, v = 1 / b, f = 0, h = .02; for (;;) { var a1 = -u + 3 * u * u, u2 = u + v * h / 2, v2 = v + a1 * h / 2, a2 = -u2 + 3 * u2 * u2, u3 = u + v2 * h / 2, v3 = v + a2 * h / 2, a3 = -u3 + 3 * u3 * u3, u4 = u + v3 * h, v4 = v + a3 * h, a4 = -u4 + 3 * u4 * u4, y = u + h / 6 * (v + 2 * v2 + 2 * v3 + v4); if (y < 0 || f > 40) { f += h * u / (u - y); break; } u = y; v += h / 6 * (a1 + 2 * a2 + 2 * a3 + a4); f += h; }
      SAPMA.b.push(b); SAPMA.a.push(f - PI);
    } return SAPMA;
  }

  A.kd = { Isik: Isik, giris: giris, Donen: Donen, sapma: sapma };          // sınama için

  /* ================= ÇİZİMLER ================= */
  var no = 0;
  function kirp(ust, sekil, o) { var k = 'kd' + (++no); el(sekil, o, el('clipPath', { id: k }, ust)); return el('g', { 'clip-path': 'url(#' + k + ')' }, ust); }
  function yildizlar(g, x, y, w, h, n, bos) { var s = 7 + Math.round(w), r = function () { s = (s * 16807) % 2147483647; return s / 2147483647; }, i = 0, dene = 0, d = ['', '', '']; while (i < n && dene++ < 900) { var a = x + 10 + r() * (w - 20), b = y + 10 + r() * (h - 20), k = r(); if ((bos || []).some(function (q) { return Math.hypot(a - q[0], b - q[1]) < q[2]; })) continue; d[Math.floor(k * 3)] += 'M' + a.toFixed(1) + ' ' + b.toFixed(1) + 'h.01'; i++; } d.forEach(function (m, i) { el('path', { d: m, stroke: '#fff', 'stroke-width': 2.6 + i * .9, 'stroke-linecap': 'round', opacity: .35 + i * .13 }, g); }); }
  /* uzay parçası: koyu, köşesi yuvarlak kutu */
  function uzay(ust, x, y, w, h, bos) { var g = kirp(ust, 'rect', { x: x, y: y, width: w, height: h, rx: 14 }); el('rect', { x: x, y: y, width: w, height: h, fill: GECE }, g); yildizlar(g, x, y, w, h, Math.round(w * h / 10500), bos); return g; }
  function gokYazi(ust, x, y, m, b, yer) { return ver(A.yazi(ust, x, y, m, { b: b, k: 700, renk: '#fff', yer: yer }), { 'paint-order': 'stroke', stroke: GECE, 'stroke-width': b * .4, 'stroke-linejoin': 'round' }); }
  function koy(g, x, y, aci, k) { ver(g, { transform: 'translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ')' + (aci ? ' rotate(' + aci.toFixed(2) + ')' : '') + (k === undefined ? '' : ' scale(' + k.toFixed(4) + ')') }); }
  /* kara delik: siyah yuvarlak, mor kenarı olay ufkudur */
  function delik(ust, w) { var c = el('circle', { fill: SIYAH, stroke: MOR, 'stroke-width': w || 4 }, ust); return { g: c, yer: function (x, y, r) { ver(c, { cx: x.toFixed(2), cy: y.toFixed(2), r: Math.max(0, r).toFixed(2) }); } }; }
  /* fener: (0, 0) ışığın çıktığı yer, sağa bakar; boyu yaklaşık 2,6 b */
  function fener(ust, b) {
    var g = el('g', {}, ust), w = Math.max(2, b * .17), I = { stroke: R.ink, 'stroke-width': w, 'stroke-linejoin': 'round' }; ver(el('path', { d: 'M' + -b * 2.6 + ' ' + -b * .5 + 'H' + -b * .95 + 'L' + -b * .2 + ' ' + -b * .85 + 'V' + b * .85 + 'L' + -b * .95 + ' ' + b * .5 + 'H' + -b * 2.6 + 'Z', fill: '#E3E9F2' }, g), I);
    ver(el('rect', { x: -b * .2, y: -b * .85, width: b * .34, height: b * 1.7, rx: b * .12, fill: '#FFE28F' }, g), I); A.cizgi(g, 'M' + -b * 2.05 + ' ' + -b * .16 + 'V' + b * .16 + 'M' + -b * 1.6 + ' ' + -b * .16 + 'V' + b * .16, w, '#8C9BB5'); return g;
  }
  /* teleskop: (0, 0) ortası, ağzı sağa bakar. T.isik(var mı): ışık gelince camı parlar */
  function teleskop(ust, b) {
    var g = el('g', {}, ust), w = Math.max(1.8, b * .15), I = { stroke: R.ink, 'stroke-width': w, 'stroke-linejoin': 'round' }; [-1, 1].forEach(function (s) { ver(el('rect', { x: -b * .75, y: s > 0 ? b * .5 : -b * 1.4, width: b * .8, height: b * .9, rx: b * .08, fill: '#9DBCEB' }, g), I); });
    ver(el('path', { d: 'M' + -b * 1.15 + ' ' + -b * .42 + 'H' + b * .35 + 'L' + b * .95 + ' ' + -b * .62 + 'V' + b * .62 + 'L' + b * .35 + ' ' + b * .42 + 'H' + -b * 1.15 + 'Z', fill: '#F7F9FC' }, g), I); var cam = ver(el('rect', { x: b * .82, y: -b * .62, width: b * .28, height: b * 1.24, rx: b * .1, fill: '#5A6BA3' }, g), I); return { g: g, isik: function (v) { ver(cam, { fill: v ? '#FFE28F' : '#5A6BA3' }); } };
  }
  function yildizSekli(ust, r) { return el('circle', { r: r, fill: MAVI, stroke: '#fff', 'stroke-width': Math.max(1.5, r * .22) }, ust); }
  var KARA = [[-.42, -.4, .36, .22, .5], [-.2, -.12, .2, .15, -.3], [-.3, .44, .2, .36, .25], [.46, -.5, .36, .2, -.35], [.55, .08, .26, .34, .3], [.36, .68, .2, .12, 0], [0, -.98, .5, .13, 0]];
  function dunya(ust, r) { var g = el('g', { transform: 'scale(' + r + ')' }, ust); el('circle', { r: 1, fill: '#8FB8EC' }, g); var ic = kirp(g, 'circle', { r: 1 }); KARA.forEach(function (k) { el('ellipse', { rx: k[2], ry: k[3], transform: 'translate(' + k[0] + ' ' + k[1] + ') rotate(' + k[4] * 57 + ')', fill: '#8CCB9B' }, ic); }); return ic; }
  /* turuncu halka: tutulacak şeyin çevresinde */
  function halka(ust, r, par) { el('circle', { r: par, fill: 'transparent' }, ust); return el('circle', { r: r, fill: 'none', stroke: R.tut, 'stroke-width': 5 }, ust); }

  /* ---- ışık demeti: önü ışık hızıyla ilerler, içinde ışık tanecikleri akar; önü kesilince kesilen parça yoluna devam eder, söndürülünce ışığın arkası da gider.
     o: { X, Y: birimden resme, s: birimin boyu, w: kalınlık, renk(I), ara: taneciklerin arası } ---- */
  function Huzme(ust, o) {
    var H = { L: [] }, kat = el('g', { fill: 'none', 'stroke-linejoin': 'round', 'stroke-linecap': 'round', 'stroke-width': o.w }, ust), P = [], tane = el('path', { fill: 'none', stroke: TANE, 'stroke-width': o.w * 1.9, 'stroke-linecap': 'round' }, ust), t = 0, ara = o.ara || 3.6;
    H.g = kat;
    function yaz(q, k, v) { if (q[k] !== v) { q[k] = v; q.p.setAttribute(k, v); } }          // yalnız değişen yazılır: çok ışınlı resimde kareler hafif kalır
    /* L: Isik sonuçları. tam: ışık zaten yanıyor, yeni yolun sonuna kadar uzanır */
    H.yol = function (L, tam) {
      while (P.length < L.length) P.push({ p: el('path', {}, kat), g: 0, a: 0, b: 0 }); H.L = L;
      P.forEach(function (q, i) { var I = L[i], d = '', j; if (!I) { q.g = q.a = q.b = 0; yaz(q, 'd', ''); return; } for (j = 0; j < I.n.length; j++) d += (j ? 'L' : 'M') + o.X(I.n[j][0]).toFixed(1) + ' ' + o.Y(I.n[j][1]).toFixed(1); yaz(q, 'd', d); yaz(q, 'stroke', o.renk ? o.renk(I) : R.sari); q.a = q.b = 0; if (tam) q.g = 1e6; });
    };
    H.basa = function () { P.forEach(function (q) { q.g = q.a = q.b = 0; }); H.sonuyor = false; t = 0; H.kare(0); };
    H.sondur = function () { H.sonuyor = true; P.forEach(function (q) { if (q.b <= q.a) { q.a = 0; q.b = q.g; } q.g = 0; }); };
    /* kes(I, i): ışığın önünü kesen şeyin yoldaki yeri */
    H.kare = function (dt, kes) {
      var d = '', s = o.s, c = (o.hiz || HIZ) * dt; t += c; H.L.forEach(function (I, i) {
        var q = P[i], son = Math.min(I.L, kes ? kes(I, i) : Infinity), j, z; if (!H.sonuyor) { if (q.g > son + .3 && q.g < 1e5) { q.a = son; q.b = Math.min(q.g, I.L); } q.g = Math.min(son, q.g + c); } if (q.b > q.a) { q.a += c; q.b = Math.min(I.L, q.b + c); }
        var var2 = q.b > q.a + .02, bir = q.g > .02; yaz(q, 'display', bir || var2 ? 'inline' : 'none'); if (!bir && !var2) return; z = bir ? [q.g * s] : [0, 0]; if (bir) z.push(var2 ? Math.max(0, (q.a - q.g) * s) : 1e5); else if (var2) z[1] = q.a * s; if (var2) z.push((q.b - q.a) * s, 1e5); yaz(q, 'stroke-dasharray', bir && !var2 && q.g >= I.L ? 'none' : z.map(function (v) { return v.toFixed(1); }).join(' ')); yaz(q, 'stroke-linecap', bir ? 'round' : 'butt');
        for (j = t % ara; j < I.L; j += ara) if (j < q.g - .15 || (var2 && j > q.a && j < q.b)) { z = nokta(I, j); d += 'M' + o.X(z[0]).toFixed(1) + ' ' + o.Y(z[1]).toFixed(1) + 'h.01'; }
      }); ver(tane, { d: d });
    };
    H.on = function () { return P.slice(0, H.L.length).map(function (q) { return q.g; }); };
    H.yolu = function () { return H.L.map(function (I, i) { var g = Math.min(P[i].g, I.L), d = '', j; if (g < .1) return ''; for (j = 0; j < I.n.length && I.u[j] < g; j++) d += (j ? 'L' : 'M') + I.n[j][0].toFixed(3) + ' ' + I.n[j][1].toFixed(3); j = nokta(I, g); return d + 'L' + j[0].toFixed(3) + ' ' + j[1].toFixed(3); }).join(''); };
    return H;
  }
  /* kısa kuyruk: dönen yıldızın son geçtiği yerler, ucu solar. sn: kaç saniyelik */
  function Kuyruk(ust, w, sn) {
    var P = [], L = [0, 1, 2, 3].map(function (i) { return el('path', { fill: 'none', stroke: MAVI, 'stroke-width': w, 'stroke-linecap': 'butt', opacity: .2 + i * .22 }, ust); }), t = 0;
    return { sil: function () { P = []; this.ciz(); }, ekle: function (x, y, dt) { t += dt; P.push([x, y, t]); while (P.length && t - P[0][2] > sn) P.shift(); this.ciz(); }, ciz: function () { var n = P.length; L.forEach(function (p, i) { var a = Math.floor(n * i / 4), b = Math.min(n - 1, Math.floor(n * (i + 1) / 4)), d = '', j; for (j = a; j <= b; j++) d += (j > a ? 'L' : 'M') + P[j][0].toFixed(1) + ' ' + P[j][1].toFixed(1); ver(p, { d: b > a ? d : '' }); }); } };
  }

  /* ---- kara deliğin arkasındaki gökyüzü: her noktanın iki görüntüsü çizilir (dıştaki ve içteki). Şekil tam arkadaysa halka olur.
     o: { x, y, w, h, m: M kaç resim birimi, F: uzaklıkların payı, gokada: [x, y, boy] listesi, n: yıldız sayısı, bos: yıldızsız yer (x, y) } ---- */
  function Gokyuzu(ust, o) {
    var S = sapma(), B = S.b.map(function (b) { return b * o.m; }), C = B.map(function (b, i) { return b - o.F * o.m * S.a[i]; }), son = B.length - 1, SEK = [], NOK = [], s = 11, r = function () { s = (s * 16807) % 2147483647; return s / 2147483647; }, i, g = el('g', {}, ust), G = {}, golge = 3 * Math.sqrt(3) * o.m;
    function bul(c) { if (c <= C[0]) return B[0]; if (c >= C[son]) return c + (B[son] - C[son]) * C[son] / c; var a = 0, b = son, k; while (b - a > 1) { k = (a + b) >> 1; if (C[k] <= c) a = k; else b = k; } return B[a] + (B[b] - B[a]) * (c - C[a]) / (C[b] - C[a]); }
    function elips(x, y, a, b, q, n) { var L = [], k; for (k = 0; k < n; k++) { var f = k / n * 2 * PI, u = Math.cos(f) * a, v = Math.sin(f) * b; L.push([x + u * Math.cos(q) - v * Math.sin(q), y + u * Math.sin(q) + v * Math.cos(q)]); } return L; }
    function kol(x, y, R, bas, q) { var L = [], I2 = [], k, n = 30; for (k = 0; k <= n; k++) { var f = k / n * 3.7, rr = R * (.2 + .74 * k / n), w = R * .15 * Math.sin(PI * Math.min(1, k / n * .9 + .1)); [[rr + w, L], [rr - w, I2]].forEach(function (z) { var u = Math.cos(f + bas) * z[0], v = Math.sin(f + bas) * z[0] * .56; z[1].push([x + u * Math.cos(q) - v * Math.sin(q), y + u * Math.sin(q) + v * Math.cos(q)]); }); } return L.concat(I2.reverse()); }
    (o.gokada || []).forEach(function (q) { var z = q[2]; SEK.push([elips(q[0], q[1], z, z * .56, -.42, 48), '#45568F']); if (q[3]) { SEK.push([kol(q[0], q[1], z, 0, -.42), '#8FA2DC']); SEK.push([kol(q[0], q[1], z, PI, -.42), '#8FA2DC']); } SEK.push([elips(q[0], q[1], z * .3, z * .2, -.42, 30), '#FFE9B0']); });
    for (i = 0; i < 900 && NOK.length < o.n; i++) { var x = o.x + r() * o.w, y = o.y + r() * o.h, k = r(); if ((o.bos && o.bos(x, y)) || (o.gokada || []).some(function (q) { return Math.hypot(x - q[0], y - q[1]) < q[2] * .8; })) continue; NOK.push([x, y, Math.floor(k * 3)]); }
    var P = SEK.map(function (q) { return el('path', { fill: q[1], 'fill-rule': 'evenodd' }, g); }), Y = [0, 1, 2].map(function (i) { return el('path', { fill: 'none', stroke: '#fff', 'stroke-width': 2.8 + i, 'stroke-linecap': 'round', opacity: .45 + i * .15 }, g); }), D = el('circle', { fill: SIYAH, r: golge }, g);
    function sekil(L, hx, hy) {
      var n = L.length, a = '', b = '', i, j; function ekle(r, c, s) { var p = bul(r), q = bul(-r); a += (a ? 'L' : 'M') + (hx + c * p).toFixed(1) + ' ' + (hy + s * p).toFixed(1); b += (b ? 'L' : 'M') + (hx - c * q).toFixed(1) + ' ' + (hy - s * q).toFixed(1); }
      for (i = 0; i < n; i++) { var x0 = L[i][0] - hx, y0 = L[i][1] - hy, x1 = L[(i + 1) % n][0] - hx, y1 = L[(i + 1) % n][1] - hy, r0 = Math.hypot(x0, y0) || .01, f0 = Math.atan2(y0, x0), d = Math.atan2(x0 * y1 - y0 * x1, x0 * x1 + y0 * y1), m = Math.min(40, Math.ceil(Math.abs(d) / .12)); ekle(r0, x0 / r0, y0 / r0); for (j = 1; j < m; j++) { var c = Math.cos(f0 + d * j / m), s = Math.sin(f0 + d * j / m), c0 = x0 * s - y0 * c, c1 = x1 * s - y1 * c, t = c0 / (c0 - c1 || 1); ekle(Math.hypot(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t), c, s); } }
      return a + 'Z' + b + 'Z';
    }
    G.halka = bul(0); G.golge = golge;
    G.ciz = function (hx, hy) {
      SEK.forEach(function (q, i) { ver(P[i], { d: sekil(q[0], hx, hy) }); }); var d = ['', '', '']; NOK.forEach(function (q) { var x = q[0] - hx, y = q[1] - hy, r = Math.hypot(x, y) || .01, p = bul(r) / r, u; d[q[2]] += 'M' + (hx + x * p).toFixed(1) + ' ' + (hy + y * p).toFixed(1) + 'h.01'; if (r < G.halka * 1.6) { u = bul(-r) / r; d[0] += 'M' + (hx - x * u).toFixed(1) + ' ' + (hy - y * u).toFixed(1) + 'h.01'; } });
      d.forEach(function (m, i) { ver(Y[i], { d: m }); }); ver(D, { cx: hx.toFixed(1), cy: hy.toFixed(1) });
    };
    return G;
  }

  /* ================= SLAYTLAR ================= */
  /* ---- 1. Kapak: kara delik, arkasındaki galaksinin önünden ağır ağır geçer ---- */
  A.sahne('kapak', function (kok) {
    var svg = resim(kok), V, G, t = 0;
    function ciz() { var q = V.dik ? [262, 176, 92, 56] : [965, 372, 205, 118]; G.ciz(q[0] + q[2] * Math.sin(t * .21 + .5), q[1] + q[3] * Math.sin(t * .33 + 2.6)); }
    return { boy: function () { V = A.tuval(svg, [1366, 768], [480, 560]); G = Gokyuzu(svg, V.dik ? { x: -20, y: -60, w: 520, h: 700, m: 9, F: 17, n: 60, gokada: [[252, 182, 118, 1], [64, 330, 20]], bos: function (x, y) { return y > 400; } } : { x: -200, y: -60, w: 1766, h: 900, m: 15.5, F: 17, n: 130, gokada: [[975, 380, 200, 1], [1290, 560, 30], [560, 520, 24]], bos: function (x, y) { return (x < 700 && x > 40 && y > 60 && y < 330) || y > 655; } }); ciz(); }, kare: function (dt) { if (A.az) return; t += dt; ciz(); } };
  });

  /* ---- 2. Tahmin: resmin kenarına (her yanına) ya da kara deliğe dokunulur, sonra ışık yanar ---- */
  A.sahne('isinma', function (kok) {
    var svg = resim(kok), V, Q, H, D, kat, bitti, cikis, KEN = .93,
      T = A.tahmin(svg, { uzak: 400, yer: function (k) {                                                                     // yolun ilk parçası kenar, sonu kara deliğin çevresi
        if (k > KEN) { var f = PI / 2 + (k - KEN) / (1 - KEN) * 1.86 * PI; return { x: Q.x + Q.s * Math.cos(f), y: Q.y + Q.s * Math.sin(f), a: f }; }
        var x0 = 12, x1 = V.w - 12, y1 = V.h - 12, a = x1 - x0, b = y1 - 12, s = k / KEN * 2 * (a + b); return s < a ? { x: x0 + s, y: 12, a: PI / 2 } : s < a + b ? { x: x1, y: 12 + s - a, a: PI } : s < 2 * a + b ? { x: x1 - (s - a - b), y: y1, a: -PI / 2 } : { x: x0, y: y1 - (s - 2 * a - b), a: 0 };
      } });
    function isaretler() { T.ciz(kat); serit(); }
    function serit() { var h = $('.halka', kat), r = Q.s + (V.dik ? 11 : 16); if (h) ver(h, { d: 'M12 12H' + (V.w - 12) + 'V' + (V.h - 12) + 'H12ZM' + (Q.x + r) + ' ' + Q.y + 'a' + r + ' ' + r + ' 0 1 1 ' + -2 * r + ' 0a' + r + ' ' + r + ' 0 1 1 ' + 2 * r + ' 0' }); }
    svg.addEventListener('pointerdown', serit);
    return {
      boy: function () {
        V = tuval(svg, [1240, 330, 430], [480, 330, 470]); Q = V.dik ? { x: 262, y: V.h * .46, s: 31, b: 13 } : { x: 560, y: V.h * .5, s: V.h / 9.4, b: 19 }; var g = uzay(svg, 0, 0, V.w, V.h, [[Q.x, Q.y, Q.s * 1.6]]), fx = V.dik ? 64 : 92, X = function (x) { return Q.x + x * Q.s; }, Y = function (y) { return Q.y + y * Q.s; };
        H = Huzme(g, { X: X, Y: Y, s: Q.s, w: V.dik ? 4 : 5.5 }); D = delik(g, V.dik ? 3 : 4); D.yer(Q.x, Q.y, Q.s); H.yol([Isik(.5, (fx - Q.x) / Q.s, -3.45, 1, 0, 40)]); cikis = 0; while (cikis < H.L[0].L) { var p = nokta(H.L[0], cikis); if (X(p[0]) > V.w || Y(p[1]) > V.h) break; cikis += .2; } koy(fener(g, Q.b), fx, Y(-3.45)); kat = el('g', { 'class': 'isaretler' }, svg);
      },
      git: function (k, canli) { H.basa(); bitti = false; if (k) { if (canli) A.beklet(); else { H.kare(9); bitti = true; } } isaretler(); },
      kare: function (dt) { if (!A.k) return; H.kare(dt * (A.bekler || bitti ? .75 : 4)); if (!bitti && H.on()[0] > cikis + .4) { bitti = true; A.goster(); } }
    };
  });

  /* ---- 3. Görünmeyen rüzgâr. Devam yanına kara deliği koyar: Gökyüzünün önünde elle gezdirilir ---- */
  A.sahne('ruzgar', function (kok) {
    var svg = resim(kok), V, P, G, t = 0, sol, sag, agac, tac, yaprak, ucurtma, ip, tut, hx, hy, elle = false, ac = 0, B;
    function ruzgarli() { return A.az ? .4 : Math.sin(t * 1.3) * .5 + Math.sin(t * 2.17 + 1) * .3 + Math.sin(t * .47) * .4; }
    function ciz() {
      var r = ruzgarli(), e = 15 + r * 5, i; ver(agac, { d: 'M-13 0Q-8-70 ' + (8 + e * 1.2) + ' -150L' + (22 + e * 1.2) + ' -146Q14-70 15 0Z' }); koy(tac, 15 + e * 1.4, -150, e * .8);
      yaprak.forEach(function (y, i) { var k = (t * .16 + i * .173) % 1, x = -90 + k * 760, z = -70 - i * 38 % 190 + Math.sin(t * 1.7 + i * 2) * 14 + k * 20; koy(y, x, z, t * 130 + i * 70); y.style.opacity = Math.min(1, k * 8, (1 - k) * 8).toFixed(2); });
      var ux = 268 + r * 12, uy = -252 + r * 10 + Math.sin(t * .9) * 8; koy(ucurtma, ux, uy, 28 + r * 6); ver(ip, { d: 'M103-88Q' + (150 + r * 5) + ' ' + (-120 + r * 4) + ' ' + ux + ' ' + uy }); 
    }
    function gok(dt) { if (!elle && !A.az) { var q = Math.min(1, dt * 1.2 || 1); hx += (P.x + P.w * (.5 + .3 * Math.sin(t * .4)) - hx) * q; hy += (P.h * (.5 + .22 * Math.sin(t * .63 + .4)) - hy) * q; } G.ciz(hx, hy); koy(tut, hx, hy); }
    function yan() { var k = A.k && !V.dik ? 1 : 0; koy(sol, V.dik ? 0 : (V.w - B) / 2 * (1 - A.yumusak(ac)), 0); sag.style.opacity = V.dik ? k + (A.k ? 1 : 0) : A.yumusak(ac * 2 - 1).toFixed(3); }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 400], [480, 470]); B = V.dik ? 480 : 611; var h = V.dik ? 226 : 400, y = V.dik ? 186 : 346, s = V.dik ? .6 : 1.06; P = V.dik ? { x: 0, y: 238, w: 480, h: 232 } : { x: 629, y: 0, w: 611, h: 400 }; sol = el('g', {}, svg); var g = kirp(sol, 'rect', { x: 0, y: 0, width: B, height: h, rx: 14 }), i; el('rect', { width: B, height: h, fill: '#D5E6FA' }, g); el('path', { d: 'M0 ' + y + 'Q' + B * .5 + ' ' + (y - 14) + ' ' + B + ' ' + y + 'V' + h + 'H0Z', fill: '#A9D8B4', stroke: R.ink, 'stroke-width': 5 }, g);
        var a = el('g', { transform: 'translate(' + (V.dik ? 340 : 450) + ' ' + (y - 5) + ') scale(' + s + ')' }, g); agac = A.sekil(a, '', '#B07A42', 5); tac = el('g', {}, a); A.sekil(tac, 'M-62 6Q-84-22-54-42Q-52-78-14-74Q14-104 46-78Q86-74 82-40Q108-14 78 8Q58 32 26 18Q-2 36-24 18Q-48 26-62 6Z', '#6FB583', 5); A.cizgi(tac, 'M-24-34q12-16 28-10M22-14q16-12 30-2M34-52q12-6 20 2', 4, '#4E9666');
        var c = el('g', { transform: 'translate(' + (V.dik ? 62 : 72) + ' ' + (y - 5) + ') scale(' + s + ')' }, g); ip = A.cizgi(c, '', 2.5, '#5B6884'); var k = el('g', { transform: 'scale(1.18)' }, c); k.innerHTML = A.cocuk({ ust: '#7259B8', uzun: true, om: [-4, -80], kal: [-1, -48], el: [[74 / 1.18 * .98, -86], [103 / 1.18, -88 / 1.18]], ayak: [[-14, 0], [12, 0]] });
        ucurtma = el('g', {}, c); A.sekil(ucurtma, 'M0-34L25 0 0 42-25 0Z', '#F3C7D3', 4.5); A.cizgi(ucurtma, 'M0-34V42M-25 0H25M0 42q-10 14 2 24t-2 26', 3); yaprak = []; for (i = 0; i < 5; i++) yaprak.push(A.sekil(c, 'M-11 0Q0-11 11 0Q0 11-11 0Z', '#6FB583', 3));
        sag = el('g', {}, svg); g = kirp(sag, 'rect', { x: P.x, y: P.y, width: P.w, height: P.h, rx: 14 }); el('rect', { x: P.x, y: P.y, width: P.w, height: P.h, fill: GECE }, g); g = el('g', { transform: 'translate(0 ' + P.y + ')' }, g); G = Gokyuzu(g, { x: P.x - 60, y: -60, w: P.w + 120, h: P.h + 120, m: V.dik ? 6 : 9.5, F: 17, n: V.dik ? 46 : 78, gokada: [[P.x + P.w * .56, P.h * .5, V.dik ? 74 : 122, 1], [P.x + P.w * .14, P.h * .8, V.dik ? 13 : 22]] });
        if (hx === undefined || !elle) { hx = P.x + P.w * .32; hy = P.h * .42; } hx = A.sinir(hx, P.x + 20, P.x + P.w - 20); hy = A.sinir(hy, 20, P.h - 20); var K = svg.parentNode, o = Math.min(K.clientWidth / V.w, K.clientHeight / V.h) || 1; tut = el('g', {}, g); halka(tut, G.golge + 9, Math.max(G.golge + 14, 24 / o));
        A.tut(svg, tut, { ad: 'Kara delik', al: function () { elle = true; }, cek: function (x, y) { if (!x && !y) return; hx = A.sinir(x, P.x + 20, P.x + P.w - 20); hy = A.sinir(y - P.y, 20, P.h - 20); gok(); }, tus: function (d) { hx = A.sinir(hx + d * 20, P.x + 20, P.x + P.w - 20); gok(); } }); ac = A.k ? 1 : 0; ciz(); gok(); yan();
      }, cik: function () { elle = false; },
      git: function (k, canli) { if (!k) { elle = false; ac = 0; } else if (!canli) ac = 1; yan(); },
      kare: function (dt) { if (!A.az) t += dt; ac = A.sinir(ac + (A.k ? dt : -dt) / 1.1, 0, 1); yan(); ciz(); if (A.k) gok(dt); }
    };
  });

  /* ---- 4. Yakın ve uzak ışık. Sonra tek fener kalır, yukarı aşağı kaydırılır; bıraktığı her yerin yolu soluk iz olarak kalır (son dördü) ---- */
  A.sahne('yakin', function (kok) {
    var svg = resim(kok), V, Q, H, D, F = [], hal = 0, y = -3.5, tut, iz, IZL = [], X, Y, once = null, oklar; var B0 = [-4.5, -3.25];
    function yol(b) { return Isik(.5, Q.fx, b, 1, 0, 40); }
    function izCiz() { iz.textContent = ''; IZL.forEach(function (b, i) { el('path', { d: yol(b).n.map(function (p, j) { return (j ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1); }).join(''), fill: 'none', stroke: ESKI, 'stroke-width': 3, 'stroke-linejoin': 'round', opacity: 1 - (IZL.length - 1 - i) * .22 }, iz); }); }
    function koyF() { var L = hal > 1 ? [y] : B0; F.forEach(function (g, i) { g.style.display = i < L.length ? '' : 'none'; if (i < L.length) koy(g, X(Q.fx), Y(L[i])); }); koy(tut, X(Q.fx) - Q.b * 1.25, Y(y)); tut.style.display = hal > 1 ? '' : 'none'; oklar.forEach(function (o, i) { ver(o, { opacity: A.sinir((i ? Q.y1 - y : y - Q.y0) * Q.s / 14, 0, 1).toFixed(2) }); }); }          // yolun ucunda o yanın oku söner
    function cek(v) { v = Math.round(A.sinir(v, Q.y0, Q.y1) * 100) / 100; if (once === null) once = y; if (v === y) return; y = v; H.yol([yol(y)], true); koyF(); }
    return {
      boy: function () {
        V = tuval(svg, [1240, 330, 420], [480, 330, 470]); Q = V.dik ? { x: 292, s: 28, b: 12, fx: -8.4 } : { x: 610, b: 17, fx: -11.6 }; if (!V.dik) Q.s = Math.min(44, (V.h - Q.b * 3.7) / 7.65); Q.y = V.h - 3.1 * Q.s - Q.b * 2.4; Q.y0 = -Math.min(4.9, (Q.y - Q.b * 2.4) / Q.s); Q.y1 = 3.1; X = function (x) { return Q.x + x * Q.s; }; Y = function (y) { return Q.y + y * Q.s; }; y = A.sinir(y, Q.y0, Q.y1);
        var g = uzay(svg, 0, 0, V.w, V.h, [[Q.x, Q.y, Q.s * 1.6]]); iz = el('g', {}, g); H = Huzme(g, { X: X, Y: Y, s: Q.s, w: V.dik ? 4 : 5 }); D = delik(g, V.dik ? 3 : 4); D.yer(Q.x, Q.y, Q.s); tut = el('g', { 'class': 'tutan' }, g); oklar = [-1, 1].map(function (i) { return A.cizgi(tut, 'M0 ' + i * (Q.b + 38) + 'V' + i * (Q.b + 17) + 'M-9 ' + i * (Q.b + 28) + 'l9 ' + i * 10 + ' 9 ' + -i * 10, 5, R.tut); }); halka(tut, Q.b * 1.95, Math.max(V.par, Q.b * 2.4)); F = [fener(g, Q.b), fener(g, Q.b)]; F.forEach(function (f) { f.style.pointerEvents = 'none'; });
        A.tut(svg, tut, { ad: 'Fener', cek: function (_, py) { cek((py - Q.y) / Q.s); }, tus: function (d) { cek(y - d * .1); }, koy: function () { if (once !== null && Math.abs(once - y) > .04) { IZL.push(once); if (IZL.length > 4) IZL.shift(); izCiz(); } once = null; } });
        if (hal > 1) H.yol([yol(y)], true); else { H.yol(B0.map(yol), hal === 1); } izCiz(); koyF(); H.kare(0);
      }, cik: function () { hal = 0; IZL = []; y = -3.5; once = null; },
      git: function (k, canli) {
        if (k > 1) { if (hal < 2) { hal = 2; y = -3.5; IZL = []; H.yol([yol(y)], true); } izCiz(); koyF(); return; }
        hal = k; IZL = []; izCiz(); H.yol(B0.map(yol)); H.basa(); if (k && !canli) H.kare(9); koyF();
      }, kare: function (dt) { if (hal) H.kare(dt * .8); }
    };
  });

  /* ---- 5. Kara deliği beslemek: düşen her yıldız kütleyi, kütle de ufku büyütür. Işıklar aynı yerden gelmeyi sürdürür ---- */
  A.sahne('besle', function (kok) {
    var svg = resim(kok), V, Q, H, D, M = .2, Mh = .2, Y4 = [], hal = 0, X, Y, dg, ISI = [-.6, -1.4, -2.2, -3, -3.8];          // kütle .2, .35, .5, .65, .8 iken kurtulma sınırı 1,04 1,82 2,60 3,38 4,16: her yıldız bir ışık daha götürür
    function isiklar() { H.yol(ISI.map(function (b) { return Isik(M, -Q.sol, b, 1, 0, Q.sol + 6); }), true); D.yer(Q.x, Q.y, 2 * M * Q.s); }
    A.besle = function () { return H.L.map(function (I) { return I.son === 'yutuldu' ? 1 : 0; }).join(''); };          // sınama için
    function basla() { M = Mh = .2; Y4.forEach(function (y) { y.hal = 0; y.x = y.x0; y.y = y.y0; y.v = 0; y.b = 1; }); isiklar(); }
    function dus(y) { var r = Math.max(Math.hypot(y.x, y.y), .01); y.hal = 2; y.v = 0; y.hiz = 1.571 * Math.sqrt(r * r * r / 2 / M) / (.9 + r * .17); }          // ışınsal serbest düşüş; saati, düşüş birkaç saniye sürsün diye hızlandırılır
    function ciz() { Y4.forEach(function (y) { koy(y.g, X(y.x), Y(y.y), 0, y.b); y.g.style.display = y.hal === 3 ? 'none' : ''; y.h.style.display = hal > 1 && y.hal < 2 ? '' : 'none'; y.g.style.pointerEvents = hal > 1 && y.hal < 2 ? '' : 'none'; }); dg.g.style.display = hal > 1 ? '' : 'none'; }
    return {
      boy: function () {
        V = tuval(svg, [1240, 330, 420], [480, 370, 480]); Q = V.dik ? { x: 206, s: Math.min(48, V.h / 7.4), r: 11, yer: [[4.6, -3.5], [4.9, -1.3], [4.7, .9], [2.9, 2.5]] } : { x: 520, s: V.h / 7.2, r: 14, yer: [[8.2, -3], [10.9, -2.1], [8.7, .5], [11.2, .1]] }; Q.y = Q.s * 4.3; Q.sol = Q.x / Q.s + .5; X = function (x) { return Q.x + x * Q.s; }; Y = function (y) { return Q.y + y * Q.s; };
        var g = uzay(svg, 0, 0, V.w, V.h, [[Q.x, Q.y, Q.s * 1.8]]); H = Huzme(g, { X: X, Y: Y, s: Q.s, w: V.dik ? 3.5 : 4.5 }); D = delik(g, V.dik ? 3 : 4); var eski = Y4; Y4 = Q.yer.map(function (p, i) {
          var y = eski[i] && eski.dik === V.dik ? eski[i] : { hal: 0, x: p[0], y: p[1], v: 0, b: 1 }; y.x0 = p[0]; y.y0 = p[1]; y.g = el('g', {}, g); y.h = el('g', {}, y.g); halka(y.h, Q.r * 1.75, Math.max(V.par, Q.r * 2)); yildizSekli(y.g, Q.r);
          A.tut(svg, y.g, { ad: 'Yıldız ' + (i + 1), al: function () { if (y.hal === 0) y.hal = 1; }, cek: function (px, py) { if (y.hal !== 1) return; y.x = (A.sinir(px, Q.r, V.w - Q.r) - Q.x) / Q.s; y.y = (A.sinir(py, Q.r, V.h - Q.r) - Q.y) / Q.s; ciz(); }, tus: function (d) { if (y.hal === 1) { y.x += d * .3; ciz(); } }, koy: function () { if (y.hal === 1) dus(y); } }); return y;
        }); Y4.dik = V.dik; dg = A.dugme(g, V.w - (V.dik ? 74 : 92), V.h - (V.dik ? 34 : 38), 'Baştan', function () { basla(); ciz(); }, { b: V.dik ? 22 : 28, w: V.dik ? 116 : 140 }); dg.g.insertBefore(el('rect', { x: -70, y: -V.par, width: 140, height: 2 * V.par, fill: 'transparent' }), dg.g.firstChild); isiklar(); ciz(); H.kare(0);
      }, cik: function () { hal = 0; basla(); },
      git: function (k, canli) { if (k < 2 || !canli && hal < 2) { basla(); if (k === 1) { if (canli) dus(Y4[0]); else { Y4[0].hal = 3; M = Mh = .35; isiklar(); } } } if (k > 1 && hal < 2 && !canli) { Y4[0].hal = 3; M = Mh = .35; isiklar(); } hal = k; ciz(); },
      kare: function (dt) {
        H.kare(dt * .6); Y4.forEach(function (y) {
          if (y.hal !== 2) return; var t = dt * y.hiz, n = 24, h = t / n, r = Math.hypot(y.x, y.y) || .01, ux = y.x / r, uy = y.y / r; while (n-- && r > 2 * M) { y.v += M / (r * r) * h; r -= y.v * h; }
          if (r <= 2 * M + .02) { y.hal = 2.5; r = 2 * M; } y.x = ux * r; y.y = uy * r;
        });
        Y4.forEach(function (y) { if (y.hal !== 2.5) return; y.b -= dt / .3; y.x *= 1 - dt * 3; y.y *= 1 - dt * 3; if (y.b <= .03) { y.b = 0; y.hal = 3; Mh = Math.min(.8, Mh + .15); } });
        if (M !== Mh) { M = Math.min(Mh, M + dt * .15); isiklar(); } ciz();
      }
    };
  });

  /* ---- 6. Her yana ışık saçan lamba. Işınlar lambanın kendi yerinde eşit aralıklıdır; ufka yaklaştıkça kurtulanı azalır, ufkun içinden hiçbiri çıkmaz ---- */
  A.sahne('kacis', function (kok) {
    var svg = resim(kok), V, Q, H, D, L = [9.6, 0], hal = 0, X, Y, isikli, lamba, hal2, soz, N = 24, icte = 0, gor = 1, ICI = 2.004, kirli = false;
    function isinlar(x, y) {                                                                                                   // yerel açıdan resme: ışınsal doğrultu kök(1 - 2M/r) kadar kısalır
      var r = Math.hypot(x, y), a = Math.atan2(y, x), k = Math.sqrt(1 - 2 / r), O = [], i; for (i = 0; i < N; i++) { var f = i / N * 2 * PI, c = k * Math.cos(f), s = Math.sin(f); O.push(Isik(1, x, y, c * Math.cos(a) - s * Math.sin(a), c * Math.sin(a) + s * Math.cos(a), Q.uzak)); } return O;
    }
    function yenile() { kirli = false; var ic = Math.hypot(L[0], L[1]) <= ICI; H.yol(ic ? [] : isinlar(L[0], L[1]), true); H.kare(0); koy(lamba, X(L[0]), Y(L[1])); koy(hal2, X(L[0]), Y(L[1])); lamba.style.display = ic ? 'none' : ''; hal2.style.display = hal > 1 ? '' : 'none'; ver(isikli, { opacity: gor.toFixed(2) }); }
    A.kacis = function (r) { return isinlar(r, 0).filter(function (I) { return I.son !== 'yutuldu'; }).length / N; };          // sınama için: r uzaklığındaki lambanın ışığının ne kadarı kurtulur
    function uzaga() { icte = 0; gor = 1; L = [Q.bas, 0]; yenile(); }
    return {
      boy: function () {
        V = tuval(svg, [1240, 330, 430], [480, 350, 480]); Q = V.dik ? { x: 160, y: V.h / 2, s: 27, r: 9, bas: 8.8 } : { x: 470, y: V.h / 2, s: V.h / 10.6, r: 12, bas: 9.6 }; Q.uzak = Math.hypot(V.w - Q.x, V.h / 2) / Q.s + 1; X = function (x) { return Q.x + x * Q.s; }; Y = function (y) { return Q.y + y * Q.s; }; if (!hal) L = [Q.bas, 0];
        var g = uzay(svg, 0, 0, V.w, V.h, [[Q.x, Q.y, Q.s * 2.5]]), b = V.dik ? 22 : 30; isikli = el('g', {}, g); H = Huzme(isikli, { X: X, Y: Y, s: Q.s, w: V.dik ? 2.8 : 3.6, ara: 4.4, renk: function (I) { return I.son === 'yutuldu' ? MOR : R.sari; } }); D = delik(g, V.dik ? 4 : 5); D.yer(Q.x, Q.y, 2 * Q.s); lamba = el('g', {}, isikli); el('circle', { r: Q.r, fill: '#FFF6D2', stroke: R.ink, 'stroke-width': 3 }, lamba); g.appendChild(isikli); g.insertBefore(D.g, isikli);
        hal2 = el('g', {}, g); halka(hal2, Q.r * 2.1, Math.max(V.par, Q.r * 2.4)); A.tut(svg, hal2, { ad: 'Lamba', al: function () { icte = 0; gor = 1; }, cek: function (px, py) { L = [(A.sinir(px, 14, V.w - 14) - Q.x) / Q.s, (A.sinir(py, 14, V.h - 14) - Q.y) / Q.s]; kirli = true; }, tus: function (d) { var r = Math.hypot(L[0], L[1]) || 1, k = A.sinir(r + d * .25, 1.6, 12) / r; L = [L[0] * k, L[1] * k]; yenile(); }, koy: function () { if (Math.hypot(L[0], L[1]) <= ICI) icte = .001; } });
        soz = el('g', {}, g); A.cizgi(soz, 'M' + X(-1.42) + ' ' + Y(-1.42) + 'L' + X(-2.6) + ' ' + Y(-3), 3, MOR); gokYazi(soz, X(-2.6) - (V.dik ? 0 : 6), Y(-3) - b * .3, 'olay ufku', b, V.dik ? 'middle' : 'end'); soz.style.display = 'none'; yenile();
      }, cik: function () { hal = 0; },
      git: function (k, canli) {
        var once = hal; hal = k; soz.style.display = k > 2 ? '' : 'none'; if (k === 0) return uzaga(); if (k === 1) { uzaga(); if (!canli) { L = [2.3, 0]; return yenile(); } A.yuru(5, function (q) { if (A.k !== 1) return; L = [Q.bas + (2.3 - Q.bas) * A.yumusak(q), 0]; yenile(); }); return; } if (once < 2 && !canli) L = [4.5, -1.5]; yenile();
      },
      kare: function (dt) { if (icte) { icte += dt; if (icte > 1.3) { icte = 0; L = [Q.bas, 0]; gor = 0; } } if (gor < 1 || icte || kirli) { gor = Math.min(1, gor + dt / .5); yenile(); } H.kare(dt * .55); }          // ufkun içinde bırakılan lamba geri gelmez; başta yenisi yanar
    };
  });

  /* ---- 7. Görünmeyen kütle: iki eş yıldız, eş yollar; sağdaki kara deliğin kütlesi dört kat, yıldızı iki kat hızlı döner ---- */
  A.sahne('yildiz', function (kok) {
    var svg = resim(kok), V, P = [], t = 0, gor = 0;
    function ciz(dt) {
      P.forEach(function (p) { var a = 2 * PI * t / p.T + p.f, x = p.x + p.r * Math.cos(a), y = p.y - p.r * Math.sin(a); if (dt) p.iz.ekle(x, y, dt); koy(p.yil, x, y); p.D.yer(p.x, p.y, 2 * p.m * A.yumusak(gor)); p.D.g.style.display = gor > .01 ? '' : 'none'; p.soru.style.opacity = Math.max(0, 1 - gor * 3).toFixed(2); });
    }
    return {
      boy: function () {
        V = tuval(svg, [1240, 330, 420], [480, 440, 520]); var h = V.dik ? (V.h - 14) / 2 : V.h, w = V.dik ? 480 : 611, r = Math.min(h * .37, 150); P = [0, 1].map(function (i) {
          var x0 = V.dik || !i ? 0 : V.w - w, y0 = V.dik && i ? h + 14 : 0, g = uzay(svg, x0, y0, w, h, [[x0 + w / 2, y0 + h / 2, r * .45]]), p = { x: x0 + w / 2, y: y0 + h / 2, r: r, m: r / 7 * (i ? 1 : .25), T: i ? 3.6 : 7.2, f: i ? 2.2 : 1 }; el('circle', { cx: p.x, cy: p.y, r: r, fill: 'none', stroke: ESKI, 'stroke-width': 2.5, 'stroke-dasharray': '1 9', 'stroke-linecap': 'round' }, g); p.iz = Kuyruk(g, V.dik ? 4 : 6, 1); p.D = delik(g, V.dik ? 3 : 4); p.soru = gokYazi(g, p.x, p.y + 15, '?', V.dik ? 34 : 44); p.yil = el('g', {}, g); yildizSekli(p.yil, V.dik ? 10 : 14); return p;
        }); gor = A.k ? 1 : 0; ciz();
      }, git: function (k, canli) { gor = !k ? 0 : canli && k === 1 ? 0 : 1; ciz(); },
      kare: function (dt) { if (A.az && !A.k) return; t += dt; if (A.k) gor = Math.min(1, gor + dt / .9); ciz(dt); }
    };
  });

  /* ---- 8. Güneş'in yerine aynı kütlede kara delik: çekim değişmediği için yollar da değişmez, yalnız ışık gider. İki yanın saati birdir ---- */
  A.sahne('gunes', function (kok) {
    var svg = resim(kok), V, P = [], t = 0, k = 0, hedef = 0;
    function ciz() {
      P.forEach(function (p, i) {
        var q = i ? A.yumusak(k) : 0; ver(p.gun, { r: (p.g * (1 - q) + .01).toFixed(2) }); p.gun.style.display = q > .985 ? 'none' : ''; ver(p.isin, { opacity: Math.max(0, 1 - q * 2.2).toFixed(2) }); if (p.D) { p.D.yer(p.x, p.y, q > .8 ? 5 : 0); p.D.g.style.display = q > .8 ? '' : 'none'; p.soz.style.opacity = A.sinir((k - .85) / .15, 0, 1).toFixed(2); }
        p.gez.forEach(function (z) { var a = 2 * PI * t / z.T + z.f, x = p.x + z.r * Math.cos(a), y = p.y - z.r * Math.sin(a); koy(z.g, x, y); ver(z.gece, { transform: 'rotate(' + (-a * 180 / PI).toFixed(2) + ')' }); z.kar.style.opacity = (q * .62).toFixed(2); });
      });
    }
    return {
      boy: function () {
        V = tuval(svg, [1240, 330, 420], [480, 440, 520]); var h = V.dik ? (V.h - 14) / 2 : V.h, w = V.dik ? 480 : 611, R2 = h * .42; P = [0, 1].map(function (i) {
          var x0 = V.dik || !i ? 0 : V.w - w, y0 = V.dik && i ? h + 14 : 0, p = { x: x0 + w / 2, y: y0 + h / 2, g: h * .115 }, g = uzay(svg, x0, y0, w, h, [[p.x, p.y, h * .2]]), d = '', j; [R2, R2 * .62].forEach(function (r) { el('circle', { cx: p.x, cy: p.y, r: r, fill: 'none', stroke: ESKI, 'stroke-width': 2.5 }, g); });
          for (j = 0; j < 12; j++) { var a = j * PI / 6; d += 'M' + (p.x + Math.cos(a) * p.g * 1.3) + ' ' + (p.y + Math.sin(a) * p.g * 1.3) + 'L' + (p.x + Math.cos(a) * p.g * 1.62) + ' ' + (p.y + Math.sin(a) * p.g * 1.62); } p.isin = A.cizgi(g, d, h * .017, R.sari); p.gun = el('circle', { cx: p.x, cy: p.y, r: p.g, fill: R.sari, stroke: R.ink, 'stroke-width': 3 }, g);
          if (i) { p.D = delik(g, 3); p.soz = el('g', {}, g); var b = V.dik ? 22 : 28, sx = x0 + w - 18, sy = y0 + b * 1.3; A.cizgi(p.soz, 'M' + (p.x + 8) + ' ' + (p.y - 6) + 'L' + (sx - b * 4.6) + ' ' + (sy + b * .45), 2.5, '#fff'); gokYazi(p.soz, sx, sy, 'kara delik', b, 'end'); }
          p.gez = [{ r: R2, b: h * .062, T: 11, f: .6, d: 1 }, { r: R2 * .62, b: h * .042, T: 11 * Math.pow(.62, 1.5), f: 3.4 }].map(function (z) { z.g = el('g', {}, g); if (z.d) dunya(z.g, z.b); else el('circle', { r: z.b, fill: '#E4CF9F' }, z.g); z.gece = el('path', { d: 'M0 ' + -z.b + 'A' + z.b + ' ' + z.b + ' 0 0 1 0 ' + z.b + 'Z', fill: R.ink, opacity: .5 }, z.g); z.kar = el('circle', { r: z.b + .4, fill: R.ink }, z.g); return z; }); return p;
        }); ciz();
      }, git: function (q, canli) { hedef = q ? 1 : 0; if (!canli) k = hedef; ciz(); },
      kare: function (dt) { if (A.az && !A.k) return; t += dt; var h = dt * (A.k > 1 ? 1.5 : .5); k += A.sinir(hedef - k, -h, h); ciz(); }
    };
  });

  /* ---- 9 ve 11. Kendi kara deliğini kur. Alan her ekranda 24,6 x 9,2 birimdir, kara delik ortadadır. m: kütle; nötron yıldızının yüzeyi 4M'dedir, dışındaki uzay kara deliğinkiyle aynıdır ----
     Işık yanarken her şey elde değişir, yol anında izler.
     Elde tutulan kazanır, ötekiler ona yer açar: Büyüyen kara delik ve yıldızın yolu feneri, teleskopu iter; fenerin yönü, kütle ve yıldızın uzaklığı için duran küçük tutamaklar da boş yere kayar */
  var EX = 12.3, EY = 4.6, RT = .7, RY = .3, UZ = 30, BES = .4, YEL = 8;
  A.deneme({
    ad: 'Kara delik, fener ve teleskop', bas: 'Işığı yak', dur: 'Söndür',
    sorular: ['Kendi kara deliğini kur. Kurcala, bak ne oluyor.', 'Işık teleskopa varsın. Kaç yol bulursun?', 'Kütleyi büyüt. Işık yine teleskopa varsın. Olur mu?', 'Dönen yıldız yutulmadan ne kadar yaklaşabilir?', 'Arkadaşına kur: Işık nereye gider?'],
    kur: { fx: -9, fy: -2.7, yon: 0, m: .4, isik: 0, cisim: 0, tx: 5.5, ty: 2.8, yil: 0, yr: 3.4 },
    kod: [['fx', -11, 11, .05], ['fy', -3.4, 3.4, .02], ['yon', 0, 359.5, .5], ['m', .15, .7, .005], ['isik', 0, 2, 1], ['cisim', 0, 1, 1], ['tx', -11, 11, .1], ['ty', -3.8, 3.8, .1], ['yil', 0, 1, 1], ['yr', .9, 4.3, .05]],
    ayar: [{ ad: 'Işık', k: 'isik', sec: ['tek', 'beş', 'yelpaze'] }, { ad: 'Cisim', k: 'cisim', sec: ['kara delik', 'nötron yıldızı'] }, { ad: 'Dönen yıldız', k: 'yil' }],
    kipirda: function (T) { return function (k) { T.sahne.kip = k * .8; T.sahne.ciz(); }; },          // yalnız çizimde kıpırdar, kurulum değişmez
    sahne: function (T, o) {
      var D = T.D, G, svg, kat = {}, S = T.sahne = {}, H, H2, X, Y, L = [], yanik = false, sure = 0, eski = '', kf = D.cisim ? 4 : 2, Yl = null, kay = [0, 0], dus = 0, taci = null, dondur = !T.kilitli('yon'), haber = '', KAY = {}, TUT, kirli = true, tak = true, tutulu = 0;
      function govde(d) { return (d.cisim ? 4 : 2) * d.m; }
      function azF(d) { return govde(d) + (d.isik === 1 ? 1.05 : .5); }
      function azT(d) { return govde(d) + .95; }
      function isinlar(d) { var a = d.yon * PI / 180, c = Math.cos(a), s = Math.sin(a), O = [], i; if (d.isik === 1) for (i = -2; i <= 2; i++) O.push(Isik(d.m, d.fx - s * i * BES, d.fy + c * i * BES, c, s, UZ)); else if (d.isik === 2) for (i = -4; i <= 4; i++) O.push(Isik(d.m, d.fx, d.fy, Math.cos(a + i * YEL * PI / 180), Math.sin(a + i * YEL * PI / 180), UZ)); else O.push(Isik(d.m, d.fx, d.fy, c, s, UZ)); return O; }
      /* ışığın önünü ilk kesen: kara delik ya da nötron yıldızı, teleskop, fenerin kendisi */
      function kesen(d, I) { var g = d.cisim ? giris(I, 0, 0, govde(d), 0) : I.son === 'yutuldu' ? I.L : Infinity, t = giris(I, d.tx, d.ty, RT, 0), f = giris(I, d.fx, d.fy, .42, 2.4), u = Math.min(g, t, f); return { u: u, nere: u === Infinity ? 'kacti' : u === t ? 'teleskop' : u === f ? 'fener' : d.cisim ? 'carpti' : 'yutuldu' }; }
      /* fener (f) ile teleskopun (t) durabileceği yer: kara deliğin dışı, birbirinden uzak, dönen yıldızın yolundan uzak. Yıldız düşecekse (6M'den yakın) yolunun içi de kapalıdır, düşerken içlerinden geçmesin. pay: güvenlik payı */
      function bant(d, ad) { return !d.yil ? 0 : ad === 't' ? RT + RY : d.isik === 1 ? 1.35 : .95; }
      function sinir(d, ad) { var o = ad === 'f' ? 't' : 'f', b = bant(d, ad), r = ad === 'f' ? azF(d) : azT(d); if (b && d.yr < 6 * d.m + .001) { r = Math.max(r, d.yr + b); b = 0; } return { x: 11, y: ad === 'f' ? 3.4 : 3.8, r: r, yr: d.yr, b: b, ox: d[o + 'x'], oy: d[o + 'y'] }; }
      function uygun(q, x, y, ara, pay) { var r = Math.hypot(x, y); return Math.abs(x) <= q.x + .01 && Math.abs(y) <= q.y + .01 && r >= q.r + pay && Math.hypot(x - q.ox, y - q.oy) >= ara && (!q.b || Math.abs(r - q.yr) >= q.b + pay); }
      /* istenen yere en yakın uygun yer. Sınırlar çember ve doğru parçalarıdır: en yakın nokta ya birinin üstünde ya da ikisinin kesişimindedir. (sx, sy): şimdiki yer, eşitlikte onun yanı seçilir */
      function yerBul(q, x, y, sx, sy) {
        if (uygun(q, x, y, 1.75, .03)) return [x, y]; var C = [[0, 0, q.r + .04], [q.ox, q.oy, 1.76]], K = [[A.sinir(x, -q.x, q.x), A.sinir(y, -q.y, q.y)], [q.x, q.y], [-q.x, q.y], [q.x, -q.y], [-q.x, -q.y]], en = 1e9, iyi = null; if (q.b) C.push([0, 0, q.yr - q.b - .04], [0, 0, q.yr + q.b + .04]);
        C.forEach(function (c, i) {
          if (c[2] <= 0) return; var dx = x - c[0], dy = y - c[1], u = Math.hypot(dx, dy); if (u < .01) { dx = sx - c[0]; dy = sy - c[1]; u = Math.hypot(dx, dy) || 1; } K.push([c[0] + dx / u * c[2], c[1] + dy / u * c[2]]);
          [-1, 1].forEach(function (z) { var v = q.x * z - c[0], w = q.y * z - c[1]; if (Math.abs(v) < c[2]) { v = Math.sqrt(c[2] * c[2] - v * v); K.push([q.x * z, c[1] + v], [q.x * z, c[1] - v]); } if (Math.abs(w) < c[2]) { w = Math.sqrt(c[2] * c[2] - w * w); K.push([c[0] + w, q.y * z], [c[0] - w, q.y * z]); } });
          for (var j = 0; j < i; j++) { var e = C[j], ex = e[0] - c[0], ey = e[1] - c[1], l = Math.hypot(ex, ey), a, h; if (e[2] <= 0 || l < .01 || l > c[2] + e[2] || l < Math.abs(c[2] - e[2])) continue; a = (l * l + c[2] * c[2] - e[2] * e[2]) / 2 / l; h = Math.sqrt(Math.max(0, c[2] * c[2] - a * a)); [-1, 1].forEach(function (z) { K.push([c[0] + (ex * a - ey * h * z) / l, c[1] + (ey * a + ex * h * z) / l]); }); }
        });
        K.push([A.sinir(x, -q.x, q.x), q.y], [A.sinir(x, -q.x, q.x), -q.y], [q.x, A.sinir(y, -q.y, q.y)], [-q.x, A.sinir(y, -q.y, q.y)]); K.forEach(function (p) { if (!uygun(q, p[0], p[1], 1.74, .02)) return; var u = Math.hypot(p[0] - x, p[1] - y) + .12 * Math.hypot(p[0] - sx, p[1] - sy); if (u < en) { en = u; iyi = p; } }); return iyi;
      }
      /* KAY: çizilen yerin asıl yerden farkı (uzaklık, açı). Bir şey engelin öbür yanına geçince sıçramaz, kara deliğin çevresinden kayarak gelir */
      function acik(a) { a %= 2 * PI; return a > PI ? a - 2 * PI : a < -PI ? a + 2 * PI : a; }
      function gor(ad) { var x = D[ad + 'x'], y = D[ad + 'y'], k = KAY[ad]; if (!k) return [x, y]; var r = Math.hypot(x, y) + k[0], a = Math.atan2(y, x) + k[1], h = ad === 'f' ? 3.4 : 3.8; return [A.sinir(r * Math.cos(a), -11, 11), A.sinir(r * Math.sin(a), -h, h)]; }
      function tasi(ad, x, y, serbest) {          // serbest: parmağın bu adımda gittiği yol; bundan çok kayan yumuşakça gider
        var e = [D[ad + 'x'], D[ad + 'y']], g = gor(ad), p = yerBul(sinir(D, ad), x, y, e[0], e[1]); if (!p) return; T.koy(ad + 'x', p[0]); T.koy(ad + 'y', p[1]); p = [D[ad + 'x'], D[ad + 'y']];
        if (Math.hypot(p[0] - e[0], p[1] - e[1]) > (serbest || 0) + .4) KAY[ad] = [Math.hypot(g[0], g[1]) - Math.hypot(p[0], p[1]), acik(Math.atan2(g[1], g[0]) - Math.atan2(p[1], p[0]))];
      }
      /* kütle, cisim, ışık ya da yıldızın yolu değişince içeride kalan şeyler dışarı itilir */
      function sigdir() { if (D.yr < govde(D) + .35) T.koy('yr', govde(D) + .4); ['f', 't'].forEach(function (ad) { if (!uygun(sinir(D, ad), D[ad + 'x'], D[ad + 'y'], 1.5, 0)) tasi(ad, D[ad + 'x'], D[ad + 'y']); }); }
      S.denetle = function (d) { return uygun(sinir(d, 'f'), d.fx, d.fy, 1.35, -.1) && uygun(sinir(d, 't'), d.tx, d.ty, 1.35, -.15) && d.yr >= govde(d) + .28; };
      S.degis = function (k) { if (k) sigdir(); else { KAY = {}; tak = true; } if (k === 'cisim' || k === 'yil' || !k) yildizKur(k === 'yil' || !k ? -2.2 : null); };
      /* ışık yanarken ayar düğmesi onu söndürmez: yol o anda değişir */
      var kapaliyken = T.degisti; T.degisti = function (k) { if (!T.gidiyor) return kapaliyken(k); S.degis(k); T.ayarYaz(); S.yenile(); };
      function yildizKur(aci) { if (!D.yil) { Yl = null; return; } var e = Yl && !dus ? [Yl.x + kay[0], Yl.y + kay[1]] : null; if (aci === null || aci === undefined) aci = Yl ? Math.atan2(Yl.y, Yl.x) : -2.2; Yl = Donen(D.m, D.yr, aci); kay = e ? [e[0] - Yl.x, e[1] - Yl.y] : [0, 0]; dus = 0; S.dog = e ? 1 : 0; }
      S.yenile = function () { var f = gor('f'), t = gor('t'), d = { m: D.m, cisim: D.cisim, isik: D.isik, yon: D.yon, fx: f[0], fy: f[1], tx: t[0], ty: t[1] }; L = isinlar(d); L.forEach(function (I) { I.kes = kesen(d, I); }); if (yanik) H.yol(L, sure > 3); S.ciz(); };

      S.boy = function (g, s) {
        G = g; svg = s; G.s = Math.min(G.en / (2 * EX), G.h / (2 * EY)); X = function (x) { return G.en / 2 + x * G.s; }; Y = function (y) { return G.h / 2 + y * G.s; }; G.b = A.sinir(G.s * .36, 9.5, 18); G.kol = Math.max(G.r + G.b * 2 + 18, G.s * 1.9); kat = {};
        el('rect', { width: G.en, height: G.h, fill: GECE }, svg); yildizlar(svg, 0, 0, G.en, G.h, G.ince ? 34 : 58, [[G.en / 2, G.h / 2, G.s * 1.6]]);
        kat.eski = el('path', { fill: 'none', stroke: ESKI, 'stroke-width': G.ince ? 2.2 : 3.2, 'stroke-linejoin': 'round', 'vector-effect': 'non-scaling-stroke', transform: 'translate(' + X(0) + ' ' + Y(0) + ') scale(' + G.s + ')', d: eski }, svg);
        kat.cember = el('circle', { cx: X(0), cy: Y(0), fill: 'none', stroke: ESKI, 'stroke-width': 2.5, 'stroke-dasharray': '1 8', 'stroke-linecap': 'round' }, svg); kat.kuyruk = Kuyruk(svg, G.ince ? 3 : 5, .8); var h = { X: X, Y: Y, s: G.s, w: G.ince ? 3 : 4.6 }; H2 = Huzme(svg, h); H = Huzme(svg, h);
        kat.notron = el('g', {}, svg); el('circle', { r: 1, fill: '#CFE3FA', stroke: '#fff', 'stroke-width': .05 }, kat.notron); el('circle', { r: .72, fill: '#E6F1FD' }, kat.notron); kat.delik = delik(svg, G.ince ? 2.6 : 4); kat.yil = el('g', {}, svg); yildizSekli(kat.yil, Math.max(6, RY * G.s));
        kat.nisan = el('path', { fill: 'none', stroke: '#fff', 'stroke-width': G.ince ? 2 : 3, 'stroke-dasharray': '1 ' + (G.ince ? 6 : 9), 'stroke-linecap': 'round', opacity: .75 }, svg);
        kat.bag = el('path', { fill: 'none', stroke: '#fff', 'stroke-opacity': .6, 'stroke-width': G.ince ? 2 : 3, 'stroke-linecap': 'round' }, svg); G.f = G.b * 1.95;
        /* fener ve teleskop: tutulduğu noktadan taşınır, parmağın altına sıçramaz */
        function tutulan(ad, k, tus) { var q = el('g', { 'class': 'tutamak' }, svg), son, fark; el('circle', { r: Math.max(25, G.f + 6), fill: 'transparent', 'class': 'bos' }, q); el('circle', { r: G.f, fill: 'none', stroke: '#fff', 'stroke-opacity': .55, 'stroke-width': G.ince ? 2 : 3, 'class': 'bos halkasi' }, q); q.halka = q.lastChild; T.tut(q, { ad: ad, canli: true, al: function (x, y) { son = [x, y]; fark = [X(D[k + 'x']) - x, Y(D[k + 'y']) - y]; }, cek: function (x, y) { tasi(k, (x + fark[0] - G.en / 2) / G.s, (y + fark[1] - G.h / 2) / G.s, Math.hypot(x - son[0], y - son[1]) / G.s); son = [x, y]; S.yenile(); }, tus: function (d) { tasi(k, D[k + 'x'], D[k + 'y'] - d * tus); S.yenile(); } }); return q; }
        kat.tele = tutulan('Teleskop', 't', .2); kat.teleIc = el('g', { style: 'pointer-events:none' }, kat.tele); kat.cam = teleskop(kat.teleIc, G.b * .92);
        kat.fener = tutulan('Fenerin yeri', 'f', .1); kat.fenerIc = el('g', { style: 'pointer-events:none' }, kat.fener); kat.tekler = [0, 1].map(function (i) { var q = el('g', {}, kat.fenerIc); if (!i) { koy(el('g', {}, q), 0, 0); koy(fener(q, G.b), G.b * 1.2, 0); } else { var u = BES * 2.35 * G.s, w = Math.max(2, G.b * .17), j; A.kutu(q, -G.b * 1.75, -G.b * .5, G.b * 1.1, G.b, G.b * .15, '#C9D3E6', w); A.kutu(q, -G.b * .95, -u, G.b * 1.2, 2 * u, G.b * .25, '#E3E9F2', w); for (j = -2; j <= 2; j++) A.kutu(q, G.b * .16, (j - .36) * BES * G.s, G.b * .42, .72 * BES * G.s, G.b * .1, '#FFE28F', w); } return q; });          // beş ışıklı fener: beş camı ışıkların çıktığı yerdedir
        /* küçük tutamaklar. a, l: çizildiği açı ve uzaklık (yön için fenere ve ışığa, ötekiler için kara deliğe göre), ha, hl: kaydığı yer, bas: rahatsa duracağı açı */
        var yonFark = 0, kB = null, yB = 0; TUT = { yon: { bas: 0 }, m: { bas: PI / 4 }, yr: { bas: -PI / 4 } }; tak = kirli = true; function aci(x, y) { return Math.atan2(y - G.h / 2, x - G.en / 2); } function uzak(x, y) { return Math.hypot(x - G.en / 2, y - G.h / 2); }
        kat.yon = T.tutamak(svg, { yon: 'don', ad: 'Fenerin yönü', canli: true, al: function (x, y) { yonFark = D.yon - yonu(x, y); }, cek: function (x, y) { T.koy('yon', ((yonu(x, y) + yonFark + 720) % 360 + .24) % 360 - .24); S.yenile(); }, tus: function (d) { T.koy('yon', (D.yon - d + 360) % 360); S.yenile(); } }); if (!dondur) kat.yon.g.style.display = 'none';
        function yonu(x, y) { var f = gor('f'); return Math.atan2(y - Y(f[1]), x - X(f[0])) * 180 / PI; }
        /* kütle tutamağı parmakla gider, kara delik ondan yavaş büyür: ışık kütleye çok duyarlı, ince ayar elde kalsın */
        kat.pay = G.r + (G.ince ? 5 : 8); kat.m = T.tutamak(svg, { yon: 'yatay', ad: 'Kütle', canli: true, al: function (x, y) { var t = TUT.m; kB = { m: D.m, l: t.l, dl: t.l - uzak(x, y), da: acik(t.a - aci(x, y)) }; }, cek: function (x, y) {
          var l = Math.max(6, uzak(x, y) + kB.dl), h = G.s * (D.cisim ? 4 : 2), v = Math.min(1 / h, .55 / (G.ince ? 75 : 115)), t = TUT.m; if (l < kB.l) v = Math.max(v, (kB.m - .15) / Math.max(10, kB.l - 10)); t.l = l; t.a = t.bas = acik(aci(x, y) + kB.da); kutle(kB.m + (l - kB.l) * v); S.ciz(); }, tus: function (d) { kutle(D.m + d * .015); } });
        kat.mSoz = gokYazi(svg, 0, 0, 'kütle', G.yazi); kat.mSoz.style.pointerEvents = 'none'; try { kat.sozEn = kat.mSoz.getComputedTextLength(); } catch (e) {} kat.sozEn = kat.sozEn || G.yazi * 2.6;
        kat.yr = T.tutamak(svg, { yon: 'yatay', ad: 'Yıldızın uzaklığı', canli: true, al: function (x, y) { yB = { r: D.yr - uzak(x, y) / G.s, a: acik(TUT.yr.a - aci(x, y)) }; }, cek: function (x, y) { TUT.yr.a = TUT.yr.bas = acik(aci(x, y) + yB.a); yr(uzak(x, y) / G.s + yB.r); S.ciz(); }, tus: function (d) { yr(D.yr + d * .1); } });
        if (yanik) { yanik = false; } taci = null; if (D.yil && !Yl) yildizKur(-2.2);
      };
      function kutle(m) { if (!T.koy('m', m)) return; sigdir(); yildizKur(null); S.yenile(); }
      function yr(r) { if (T.koy('yr', Math.max(r, govde(D) + .4))) { sigdir(); yildizKur(null); S.yenile(); } }
      /* küçük tutamakların yeri: aday yerler arasından en rahatı. Bir yerin bedeli ötekilerin üstüne taştığı kadardır; yeri belirgin kötüleşmeyen tutamak kıpırdamaz */
      function fenerR() { return D.isik === 1 ? Math.max(G.f, BES * 2.6 * G.s) : G.f; }
      function elde(q) { return q.g.classList.contains('tutuldu'); }
      function merkez(ad, a, l) { if (ad !== 'yon') return [X(0) + l * Math.cos(a), Y(0) + l * Math.sin(a)]; var f = gor('f'), q = D.yon * PI / 180 + a; return [X(f[0]) + l * Math.cos(q), Y(f[1] + (S.kip || 0)) + l * Math.sin(q)]; }
      function soz(p, E, sec) {          // 'kütle' yazısı tutamağın sağında, solunda, altında ya da üstünde
        var w = kat.sozEn / 2 + 3, h = G.yazi * .45, K = [[G.r + 6 + w, 0, 0], [-G.r - 6 - w, 0, 1], [0, G.r + 5 + h, 2], [0, -G.r - 5 - h, 2]], en = 1e9, iyi = 0; K.forEach(function (k, i) {
          var x = p[0] + k[0], y = p[1] + k[1], c = k[2] + (i === sec ? 0 : 3), yk, ut; if (x - w < 4 || x + w > G.en - 4 || y - h < 4 || y + h > G.h - 4) c += 60; E.forEach(function (e) { c += Math.max(0, e[2] + 3 - Math.hypot(Math.max(0, Math.abs(e[0] - x) - w), Math.max(0, Math.abs(e[1] - y) - h))) * .8; });
          if (D.yil) { yk = Math.hypot(Math.max(0, Math.abs(X(0) - x) - w), Math.max(0, Math.abs(Y(0) - y) - h)); ut = Math.hypot(Math.abs(X(0) - x) + w, Math.abs(Y(0) - y) + h); if (yk < (D.yr + RY) * G.s && ut > (D.yr - RY) * G.s) c += 14; } if (c < en) { en = c; iyi = i; }
        }); return { c: en, i: iyi, x: K[iyi][0], y: K[iyi][1] };
      }
      function yerSec() {
        kirli = false; var rb = govde(D) * G.s, ry = D.yr * G.s, yl = Math.max(6, RY * G.s), p = G.r + 4, i, j, F = [X(D.fx), Y(D.fy), fenerR(), 1], E = [F, [X(D.tx), Y(D.ty), G.f, 1]], DELIK = [X(0), Y(0), rb, .4], KT = { yon: kat.yon, m: kat.m, yr: kat.yr }, sira = ['yon', 'm', 'yr'].filter(function (k) { return k === 'yon' ? dondur : k === 'yr' ? D.yil : true; }).sort(function (a, b) { return elde(KT[b]) - elde(KT[a]); });
        sira.forEach(function (ad) {
          var t = TUT[ad], K = [], en = 1e9, iyi; if (!elde(KT[ad])) {
            if (ad === 'yon') { var az = F[2] + G.r + 3, kol = Math.max(G.kol, az); [0, PI].forEach(function (a) { for (j = 0; j < 14; j++) { var l = j < 9 ? kol + j * 12 : kol - (j - 8) * 9; if (l >= az) K.push([a, l, (a ? 24 : 0) + Math.abs(l - kol) * .12, a + '/' + j]); } }); }
            else { var ic = ad === 'm' ? rb + kat.pay : ry + yl + G.r + 4, U = [ic]; if (ad === 'm') { if (D.yil && ic + G.r + yl > ry) U.push(ry + yl + G.r + 5); U.push(U[U.length - 1] + G.r * 1.4, U[U.length - 1] + G.r * 3); } else U.push(ic + G.r * 1.5, ic + G.r * 3); for (i = 0; i < 24; i++) U.forEach(function (l, j) { var a = i * PI / 12; K.push([acik(t.bas + a), l, Math.min(a, 2 * PI - a) * 4 + (l - ic) * .1, i + '/' + j]); }); }
            K.forEach(function (k) {
              if (k[2] >= en) return;
              var f = ad === 'yon' ? D.yon * PI / 180 : 0, x = (ad === 'yon' ? F[0] : X(0)) + k[1] * Math.cos(k[0] + f), y = (ad === 'yon' ? F[1] : Y(0)) + k[1] * Math.sin(k[0] + f), c = k[2] + (k[3] === t.ad ? 0 : 5), z; if (x < p || x > G.en - p || y < p || y > G.h - p) c += 1e3;
              E.concat([DELIK]).forEach(function (e) { if (ad === 'yon' && e === F) return; c += Math.max(0, e[2] + G.r + 5 - Math.hypot(x - e[0], y - e[1])) * 3 * e[3]; }); if (D.yil) c += Math.max(0, G.r + yl + 2 - Math.abs(Math.hypot(x - X(0), y - Y(0)) - ry)) * (ad === 'yon' ? .8 : 2); if (c >= en) return;
              if (ad === 'm') { z = soz([x, y], E.concat([DELIK]), t.soz ? t.soz.i : 0); c += z.c; if (c >= en) return; k.soz = z; } en = c; iyi = k;
            }); t.ha = iyi[0]; t.hl = iyi[1]; t.ad = iyi[3]; if (iyi.soz) t.soz = iyi.soz;
          } else if (ad === 'yon') { t.ha = Math.abs(acik(t.a)) > PI / 2 ? PI : 0; t.hl = t.l; t.ad = ''; } else { t.ha = t.a; t.hl = ad === 'yr' ? ry + yl + G.r + 4 : t.l; t.ad = ''; if (ad === 'm') t.soz = soz(merkez('m', t.a, t.l), E.concat([DELIK]), t.soz ? t.soz.i : 0); }
          var m = merkez(ad, t.ha, t.hl); E.push([m[0], m[1], G.r, 1]); if (ad === 'm' && t.soz) E.push([m[0] + t.soz.x - kat.sozEn / 4, m[1] + t.soz.y, G.yazi * .5, .7], [m[0] + t.soz.x + kat.sozEn / 4, m[1] + t.soz.y, G.yazi * .5, .7]);
        });
      }
      S.yerles = function (dt) {          // dt yoksa hemen yerinde
        if (!G || !kat.yr) return false; if (kirli || tak) yerSec(); var q = dt === undefined || tak ? 1 : 1 - Math.exp(-11 * dt), oyna = tak; tak = false; ['yon', 'm', 'yr'].forEach(function (ad) { var t = TUT[ad], a, l; if (ad === 'yr' && !D.yil) { t.l = undefined; return; } if (t.ha === undefined) return; if (t.l === undefined) { t.a = t.ha; t.l = t.hl; t.sx = undefined; oyna = true; } a = acik(t.ha - t.a); l = t.hl - t.l; if (Math.abs(a) > .001 || Math.abs(l) > .05) { t.a = acik(t.a + a * q); t.l += l * q; oyna = true; } if (t.soz) { if (t.sx === undefined || q === 1) { t.sx = t.soz.x; t.sy = t.soz.y; } a = t.soz.x - t.sx; l = t.soz.y - t.sy; if (Math.abs(a) + Math.abs(l) > .1) { t.sx += a * q; t.sy += l * q; oyna = true; } } }); return oyna;
      };
      S.hazir = function () { if (yanik) { eski = H.yolu(); ver(kat.eski, { d: eski }); H.sondur(); var q = H2; H2 = H; H = q; H.yol([]); H.sonuyor = false; yanik = false; } haber = ''; S.yenile(); };
      S.basla = function () { yanik = true; sure = 0; S.yenile(); H.basa(); };
      /* sınama için: verilen kurulumda ışıklar nereye varır */
      S.hesap = function (d) { return isinlar(d).map(function (I) { var k = kesen(d, I), n = I.n[I.n.length - 1]; return { nere: k.nere, don: I.don, en: I.en, L: I.L, u: k.u, x: n[0], y: n[1] }; }); };
      S.isinlar = isinlar; S.yil = function () { return Yl && { x: Yl.x + kay[0], y: Yl.y + kay[1], r: Yl.r, dus: dus }; }; S.on = function () { return H.on(); }; S.isiklar = function () { return L; };
      S.ciz = function () {
        if (!G || !kat.fener) return; kirli = true; if (tak || (D.yil && TUT.yr.l === undefined)) S.yerles(0); var a = D.yon * PI / 180, c = Math.cos(a), s = Math.sin(a), gf = gor('f'), gt = gor('t'), fy = gf[1] + (S.kip || 0), x = X(gf[0]), y = Y(fy), rb = kf * D.m * G.s;
        koy(kat.fener, x, y); if (kat.fr !== D.isik) { kat.fr = D.isik; ver(kat.fener.halka, { r: fenerR() }); ver(kat.fener.firstChild, { r: Math.max(25, fenerR() + 6) }); } koy(kat.fenerIc, 0, 0, D.yon); kat.tekler.forEach(function (q, i) { q.style.display = (D.isik === 1) === !!i ? '' : 'none'; }); koy(kat.tele, X(gt[0]), Y(gt[1]));
        kat.delik.yer(X(0), Y(0), 2 * D.m * G.s); koy(kat.notron, X(0), Y(0), 0, Math.max(.01, rb)); kat.notron.style.display = kf > 2.02 ? '' : 'none'; ver(kat.delik.g, { opacity: kf > 3.98 ? 0 : 1 }); if (kf > 2.02 && kf < 3.98) ver(kat.notron, { opacity: A.sinir((kf - 2) / 1, 0, 1).toFixed(2) }); else ver(kat.notron, { opacity: 1 }); svg.insertBefore(kat.notron, kat.delik.g.nextSibling);
        if (!yanik) isinlariGoster(); ver(kat.nisan, { d: yanik ? '' : S.nisan });
        function isinlariGoster() { S.nisan = ''; var U = Math.max(dondur && Math.abs(TUT.yon.a) < 1 ? TUT.yon.l + G.r : 0, G.kol + G.r) / G.s + (G.ince ? .9 : .8), K = [[0, 0]]; if (D.isik === 1) K = [-2, -1, 0, 1, 2].map(function (i) { return [i * BES, 0]; }); if (D.isik === 2) K = [-4, -2, 0, 2, 4].map(function (i) { return [0, i * YEL * PI / 180]; }); K.forEach(function (q) { var e = a + q[1], x0 = gf[0] - s * q[0], y0 = fy + c * q[0], u0 = fenerR() / G.s + .1; S.nisan += 'M' + X(x0 + Math.cos(e) * u0).toFixed(1) + ' ' + Y(y0 + Math.sin(e) * u0).toFixed(1) + 'L' + X(x0 + Math.cos(e) * U).toFixed(1) + ' ' + Y(y0 + Math.sin(e) * U).toFixed(1); }); }
        var v = D.yil ? '' : 'none'; kat.cember.style.display = kat.yr.g.style.display = v; if (D.yil) ver(kat.cember, { r: D.yr * G.s }); tutamaklar(); yildizCiz();
      };
      /* küçük tutamaklar ve onları sahibine bağlayan kısa çizgi */
      function tutamaklar() {
        var p = G.r + 4, d = '', rb = kf * D.m * G.s; function yer(q, ad) { var t = TUT[ad], m = merkez(ad, t.a, t.l), x = A.sinir(m[0], p, G.en - p), y = A.sinir(m[1], p, G.h - p); q.yer(x, y); return [x, y]; } function bag(m, x0, y0, r0) { var u = Math.hypot(m[0] - x0, m[1] - y0), e = u - G.r; if (e - r0 > 4) d += 'M' + (x0 + (m[0] - x0) / u * r0).toFixed(1) + ' ' + (y0 + (m[1] - y0) / u * r0).toFixed(1) + 'L' + (x0 + (m[0] - x0) / u * e).toFixed(1) + ' ' + (y0 + (m[1] - y0) / u * e).toFixed(1); }
        function don(q, a) { ver(q.g.querySelector('path'), { transform: 'rotate(' + (a * 180 / PI).toFixed(1) + ') scale(' + G.r / 20 + ')' }); }
        var m = yer(kat.m, 'm'), t = TUT.m, f = gor('f'); bag(m, X(0), Y(0), rb + 2); don(kat.m, t.a); ver(kat.mSoz, { x: (m[0] + t.sx).toFixed(1), y: (m[1] + t.sy + G.yazi * .35).toFixed(1) }); if (dondur) { m = yer(kat.yon, 'yon'); if (Math.abs(TUT.yon.a) > .3) bag(m, X(f[0]), Y(f[1]), fenerR()); } if (D.yil) { m = yer(kat.yr, 'yr'); bag(m, X(0), Y(0), D.yr * G.s); don(kat.yr, TUT.yr.a); } ver(kat.bag, { d: d });
      }
      function parla(q, v) { if (q.parlak === v) return; q.parlak = v; ver(q.halka, v ? { stroke: R.sari, 'stroke-opacity': 1, 'stroke-width': G.ince ? 3.5 : 6 } : { stroke: '#fff', 'stroke-opacity': .55, 'stroke-width': G.ince ? 2 : 3 }); }          // ışık gelince halkası sarı olur
      function yildizCiz() { var y = Yl && S.yil(); kat.yil.style.display = y ? '' : 'none'; if (y) koy(kat.yil, X(y.x), Y(y.y), 0, dus ? Math.max(.01, 1 - dus / .3) : Math.max(.01, S.dog)); }
      S.kare = function (dt) {
        var h = D.cisim ? 4 : 2, i, en = false; if (kf !== h) { kf += A.sinir(h - kf, -dt * 5, dt * 5); S.ciz(); }
        if (KAY.f || KAY.t) { ['f', 't'].forEach(function (ad) { var k = KAY[ad], u = Math.exp(-13 * dt); if (!k) return; k[0] *= u; k[1] *= u; if (Math.abs(k[0]) + Math.abs(k[1]) * Math.hypot(D[ad + 'x'], D[ad + 'y']) < .01) delete KAY[ad]; }); S.yenile(); } var tn = svg.querySelectorAll('.tutuldu').length; if (tn !== tutulu) { tutulu = tn; kirli = true; } if (S.yerles(dt)) { S.ciz(); kirli = false; }
        if (Yl) {
          if (!dus) { Yl.ilerle(dt * HIZ, govde(D)); S.dog = Math.min(1, S.dog + dt / .3); kay[0] *= Math.exp(-8 * dt); kay[1] *= Math.exp(-8 * dt); if (Yl.dustu) dus = .001; var y = S.yil(); kat.kuyruk.ekle(X(y.x), Y(y.y), dt); } else { dus += dt; if (dus < .3) { Yl.x *= 1 - dt * 2.5; Yl.y *= 1 - dt * 2.5; } kat.kuyruk.ekle(X(Yl.x), Y(Yl.y), dt); if (dus > 1.4) { var a = Math.atan2(Yl.y, Yl.x); Yl = null; yildizKur(a); kat.kuyruk.sil(); } }
        } else kat.kuyruk.sil(); yildizCiz();
        var yy = Yl && !dus ? S.yil() : null; if (yanik) sure += dt; H.kare(yanik ? dt : 0, function (I) { return Math.min(I.kes ? I.kes.u : Infinity, yy ? giris(I, yy.x, yy.y, RY + .04, 0) : Infinity); }); H2.kare(dt);
        /* teleskop gelen ışığa döner, camı parlar; ışık yokken kara deliğe bakar */
        var gt = gor('t'), hd = Math.atan2(-gt[1], -gt[0]), on = H.on(), t; if (yanik) for (i = 0; i < L.length; i++) if (L[i].kes.nere === 'teleskop' && on[i] > L[i].kes.u - .05) { t = [nokta(L[i], L[i].kes.u - .4), nokta(L[i], L[i].kes.u)]; hd = Math.atan2(t[0][1] - t[1][1], t[0][0] - t[1][0]); en = true; break; }
        if (taci === null) taci = hd; t = (hd - taci) % (2 * PI); if (t > PI) t -= 2 * PI; if (t < -PI) t += 2 * PI; taci += t * Math.min(1, dt * 7); koy(kat.teleIc, 0, 0, taci * 180 / PI); kat.cam.isik(en); parla(kat.tele, en); parla(kat.fener, yanik && L.some(function (I, i) { return I.kes.nere === 'fener' && on[i] > I.kes.u - .05; }));
        if (yanik && sure > 3 && !haber) { haber = en ? 'Işık teleskopa vardı.' : L.every(function (I) { return I.son === 'yutuldu'; }) ? 'Işık geri çıkamadı.' : 'Işık uzaklaşıyor.'; T.soyle(haber); }
      };
      return S;
    }
  }, { gorev: { soru: 'Feneri çevirmeden ışığı nasıl geri döndürürsün?', kur: { fx: -9, fy: -3.2, m: .3, tx: -10.5, ty: 2.6 }, kilit: ['yon'] } });

  /* ---- 10. İlk fotoğraf: teleskoplar birleştikçe resim keskinleşir. Resim gerçek hesaptır: parlak bir gaz halkası, teleskopun ayırabildiği en küçük ayrıntı kadar bulanıklaştırılır ---- */
  A.sahne('foto', function (kok) {
    var svg = resim(kok), V, k = 0, hedef = 0, N = 31, HUC = [], KAT = ['#0A0E1A', '#2A1A1E', '#55301F', '#8A4E1E', '#C07B26', '#E9AE3C', '#FFD572', '#FFF1C4'], ISTAS = [-68, -46, -23, 0, 20, 40, 60, 80], can = [], soz, sonk = -1, TEK = 3;
    function resimCiz() {
      var q = Math.round(k * 60) / 60; if (q === sonk) return; sonk = q; var n = 1 + q * 7, s = 1.5 * Math.pow(n, -.92), t = 2 * (s * s + .03), P = [], i, j, m, en = 0, B = [], d = KAT.map(function () { return ''; }); for (i = 0; i < 48; i++) { var a = i / 48 * 2 * PI; P.push([Math.cos(a), Math.sin(a), 1 + .55 * Math.sin(a + .5)]); }
      P.forEach(function (p) { p.x = []; p.y = []; for (i = 0; i < N; i++) { var z = (i - (N - 1) / 2) / N * 4.6; p.x.push(p[2] * Math.exp(-(z - p[0]) * (z - p[0]) / t)); p.y.push(Math.exp(-(z - p[1]) * (z - p[1]) / t)); } });
      for (j = 0; j < N; j++) for (i = 0; i < N; i++) { var b = 0; for (m = 0; m < 48; m++) b += P[m].x[i] * P[m].y[j]; B.push(b); en = Math.max(en, b); }
      B.forEach(function (b, z) { var l = Math.min(7, Math.floor(b / en * 7.999)); d[l] += V.goz[z]; }); HUC.forEach(function (p, i) { ver(p, { d: d[i] }); });
    }
    function ciz() { can.forEach(function (c, i) { var u = i === TEK ? 1 : A.sinir(k * 7.6 - (i < TEK ? i : i - 1), 0, 1); ver(c.g, { opacity: u.toFixed(2) }); ver(c.l, { opacity: (u * .8).toFixed(2) }); }); var n = can.filter(function (c, i) { return i === TEK || k * 7.6 - (i < TEK ? i : i - 1) > .5; }).length; soz.textContent = n === 1 ? '1 teleskop' : n + ' teleskop birlikte'; resimCiz(); }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 400], [480, 470]); var h = V.dik ? 220 : 400, w = V.dik ? 480 : 740, g = uzay(svg, 0, 0, w, h), r = V.dik ? 82 : 142, cx = V.dik ? 200 : 300, cy = V.dik ? 128 : 236, f = V.dik ? 200 : 344, x = V.dik ? 140 : 818; koy(el('g', {}, g), 0, 0); var kup = el('g', {}, g); dunya(el('g', { transform: 'translate(' + cx + ' ' + cy + ')' }, g), r); sonk = -1;
        can = ISTAS.map(function (a, i) { var q = (a - 38) * PI / 180, X = cx + r * Math.cos(q), Y = cy + r * Math.sin(q), z = V.dik ? .62 : 1, u = -34 * PI / 180, l = A.cizgi(kup, 'M' + X + ' ' + Y + 'l' + Math.cos(u) * 900 + ' ' + Math.sin(u) * 900, 2.5, '#FFE28F'), c = el('g', { transform: 'translate(' + X + ' ' + Y + ') scale(' + z + ')' }, g); ver(l, { 'stroke-dasharray': '2 11' }); A.cizgi(c, 'M0 0L' + 17 * Math.cos(q) + ' ' + 17 * Math.sin(q), 6, '#C9D3E6'); var e = el('g', { transform: 'translate(' + 17 * Math.cos(q) + ' ' + 17 * Math.sin(q) + ') rotate(-34)' }, c); A.cizgi(e, 'M7-13L22 0L7 13', 2.2, '#C9D3E6'); el('circle', { cx: 22, r: 3.2, fill: '#C9D3E6' }, e); A.sekil(e, 'M8-18Q-13-14-13 0Q-13 14 8 18Z', '#F7F9FC', 3); A.cizgi(e, 'M8-18V18', 4, '#9DBCEB'); return { g: c, l: l }; });
        V.p = f / N; V.fx = x; V.fy = V.dik ? 232 : 0; A.kutu(svg, V.fx - 6, V.fy, f + 12, f + 12, 10, KAT[0], 5); V.fy += 6; V.goz = []; for (var z = 0; z < N * N; z++) V.goz.push('M' + (V.fx + z % N * V.p).toFixed(1) + ' ' + (V.fy + Math.floor(z / N) * V.p).toFixed(1) + 'h' + (V.p + .4) + 'v' + (V.p + .4) + 'h' + -(V.p + .4) + 'Z'); HUC = KAT.map(function (c) { return el('path', { fill: c }, svg); }); soz = A.yazi(svg, V.fx + f / 2, V.fy + f + (V.dik ? 32 : 42), '', { b: V.dik ? 22 : 30, k: 700 }); ciz();
      }, git: function (q, canli) { hedef = q ? 1 : 0; if (!canli) k = hedef; ciz(); },
      kare: function (dt) { if (k === hedef) return; k = hedef ? Math.min(1, k + dt / (A.k > 1 ? 1 : 4.6)) : 0; ciz(); }
    };
  });

  /* ---- 12. Kapanış: kara deliğe yönelen ışıklar girer, hiçbiri çıkmaz ---- */
  A.sahne('kapanis', function (kok) {
    var svg = resim(kok), V, Q, H, D, t = 0;
    function kur() { var k = Math.sin(t * .3) * .22; H.yol([-2.3, -1.15, 0, 1.15, 2.3].map(function (b) { return Isik(.5, -Q.sol, b + k, 1, 0, Q.sol + 6); }), true); }
    return {
      boy: function () { V = A.tuval(svg, [1366, 620], [480, 400]); Q = V.dik ? { x: 300, y: 205, s: 36 } : { x: 905, y: 318, s: 56 }; Q.sol = Q.x / Q.s + 6; yildizlar(svg, -200, V.dik ? -20 : -60, V.w + 400, V.h + 90, V.dik ? 36 : 80, [[Q.x, Q.y, Q.s * 2]].concat(V.dik ? [] : [[300, 0, 420]])); var X = function (x) { return Q.x + x * Q.s; }, Y = function (y) { return Q.y + y * Q.s; }; H = Huzme(svg, { X: X, Y: Y, s: Q.s, w: V.dik ? 3.5 : 5 }); D = delik(svg, V.dik ? 3 : 5); D.yer(Q.x, Q.y, Q.s); kur(); H.kare(0); },
      kare: function (dt) { if (A.az) return; t += dt; kur(); H.kare(dt * .5); }
    };
  });

  $('#phet').onclick = function () { A.ac({ baslik: 'PhET: Kütle Çekimi ve Yörüngeler', phet: 'https://phet.colorado.edu/sims/html/gravity-and-orbits/latest/gravity-and-orbits_tr.html' }); };
  A.basla({ dosya: '__AD__', yol: ['Giriş', 'Kavramlar', 'Deney', 'Tartışma'] });
})();

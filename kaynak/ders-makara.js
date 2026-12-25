// başlık: Ağır kovayı tek başına nasıl kaldırırsın?
// araç
(function () {
  'use strict';
  var KAGIT = '#F0DBB2', INK = '#3A2711', TUT = '#FF7033', BEYAZ = '#FFFFFF', TEPE = '#E3CF9C', CIM = '#C5C57F', CIM2 = '#B0B369', YAPRAK = '#B3C67A', YAPRAK2 = '#9DB565', GOVDE = '#A5774C', GOVDE2 = '#88603B', TAHTA = '#DDB783', TAHTA2 = '#BD8B58', CATI = '#A8455A', ISIK = '#FFE79A', HALAT = '#FFF4DC', BURGU = '#B58A4E', KOVA = '#5B9BD5', KOVA2 = '#3C78B0', TEKER = '#3F8F8A', TEKER2 = '#2C6A66', DEMIR = '#C6CFE4', DEMIR2 = '#8D99BC', TAS = '#AEB5A8', TAS3 = '#D3D9CC', MAVI = '#2F62B5', KIZIL = '#C2415B', GRI = '#8F97AD', GRI2 = '#6D758D', PEMBE = '#F0A9B6', BALIK = '#E4ECF1', BALIK2 = '#7F9FB6';
  var COCUK = { tip: 'kivir', ust: '#7259B8', ten: '#B97B4E', sac: '#23180F', alt: '#4B4A78' };   // tahterevalli dersindeki çocuk
  var G = {}, sahne = 'agac', D = null, P = null, R = null, tahmin = null, kol = null, secki = null, arka = { k: '' };
  function r2(a, x, y) { var c = Math.cos(a), s = Math.sin(a); return [x * c - y * s, x * s + y * c]; }
  // Değişmeyen zemin bir kez çizilir, sonra kopyalanır
  function zemin(g, ad, is) { var o = Math.min(2, window.devicePixelRatio || 1), k = [ad, S.w, S.h, o, G.yer, G.dal].join(); if (arka.k !== k) { arka.k = k; arka.c = arka.c || document.createElement('canvas'); arka.c.width = Math.round(S.w * o); arka.c.height = Math.round(S.h * o); var q = arka.c.getContext('2d'); q.setTransform(o, 0, 0, o, 0, 0); is(q); } g.drawImage(arka.c, 0, 0, S.w, S.h); }

  /* ---- insan: tahterevalli dersindeki eklemli çizim ---- */
  function eklem(a, c, u, s) { var x = c[0] - a[0], y = c[1] - a[1], d = Math.hypot(x, y) || 1, E = Math.min(d, u * 1.996), X = x / d, Y = y / d, h = Math.sqrt(u * u - E * E / 4); return [a, [a[0] + X * E / 2 - s * Y * h, a[1] + Y * E / 2 + s * X * h], [a[0] + X * E, a[1] + Y * E]]; }
  function uzuv(g, L, k, renk, w, egri) { [[k + 2 * w, INK], [k, renk]].forEach(function (c) { g.strokeStyle = c[1]; g.lineWidth = c[0]; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(L[0][0], L[0][1]); if (egri) g.quadraticCurveTo(2 * L[1][0] - (L[0][0] + L[2][0]) / 2, 2 * L[1][1] - (L[0][1] + L[2][1]) / 2, L[2][0], L[2][1]); else { g.lineTo(L[1][0], L[1][1]); g.lineTo(L[2][0], L[2][1]); } g.stroke(); }); }
  function insan(g, o) {
    var b = o.b, t = o.tip, w = Math.max(2.4, b * .022), y = o.yon, e = o.egim || 0;
    function N(x, z) { var q = r2(e, x * b, -z * b); return [o.x + q[0], o.y + q[1]]; }
    function bacak(i) { var f = o.ayak[i], L = eklem(N((i ? .035 : -.035) * y, .02), [f[0], f[1] - .07 * b], .19 * b, -y); uzuv(g, L, .1 * b, t.alt, w); S.kart(g, L[2][0] - (y > 0 ? .062 : .093) * b, L[2][1] + .004 * b, .155 * b, .066 * b, .03 * b, INK); }
    function kolu(i) { uzuv(g, eklem(N((i ? .1 : -.1) * y, .3), o.el[i], .19 * b, o.dirsek || y), .062 * b, t.ten || '#E9B48C', w, true); }
    bacak(0); kolu(0); S.sekil(g, [N(-.14, .36), N(.14, .36), N(.18, -.025), N(-.18, -.025)], t.ust, INK, w); bacak(1); kolu(1);
    var K = N(.02 * y, .49), yz = {}, k; for (k in t) yz[k] = t[k]; yz.ink = INK; yz.bak = o.bak || [y * .8, 0]; yz.agiz = o.agiz; yz.saskin = o.saskin; g.save(); g.translate(K[0], K[1]); g.rotate(e * .5); S.yuz(g, 0, 0, .135 * b, yz); g.restore();
  }

  /* ---- halat dersindeki ip: burgular ipin kendisine bağlı, ip kayınca onlar da kayar ---- */
  function ip(g, N, k, w) {
    [[k + w * 1.7, INK], [k, HALAT]].forEach(function (c) { g.strokeStyle = c[1]; g.lineWidth = c[0]; g.lineCap = 'round'; g.lineJoin = 'miter'; g.beginPath(); N.forEach(function (p, i) { g[i ? 'lineTo' : 'moveTo'](p[0], p[1]); }); g.stroke(); });
    var ad = k * 1.7, kal = ad * .6; g.lineCap = 'butt'; g.strokeStyle = BURGU; g.lineWidth = Math.max(1.3, k * .24); g.beginPath();
    for (var i = 1; i < N.length; i++) { var a = N[i - 1], X = N[i][0] - a[0], Y = N[i][1] - a[1], L = Math.hypot(X, Y) || 1, u = X / L * k, v = Y / L * k; for (; kal < L; kal += ad) { var x = a[0] + X * kal / L, y = a[1] + Y * kal / L; g.moveTo(x - .26 * u + .3 * v, y - .26 * v - .3 * u); g.lineTo(x + .26 * u - .3 * v, y + .26 * v + .3 * u); } kal -= L; }
    g.stroke();
  }

  /* ---- Makaralar. n: kovayı taşıyan ip sayısı, h: kovanın yükselmesi. İpin boyu hiç değişmez: kova h yükselince öteki uçtan n x h ip gelir, her ip parçası yükün n'de birini taşır. ---- */
  function kemer(L, x, y, r, a0, a1) { for (var i = 1; i <= 14; i++) { var a = a0 + (a1 - a0) * i / 14; L.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } }
  function sistem(n, h) {
    var r = G.r, x = G.xB, t = G.dal, p = Math.PI, hy = G.yer - h - 6.3 * r, Y = [], T = [], K = [], B, y, m;
    if (n === 1) { B = 2.5 * r; y = t + .4 * r + B; Y.push([x, hy], [x, y]); kemer(Y, x - B, y, B, 0, -p); T.push({ x: x - B, y: y, R: B, a: -h / B, sabit: true }); K.push([x, y, hy]); }
    if (n === 2) { B = 2 * r; y = t + .4 * r + B; m = hy - 1.55 * r; Y.push([x + r, t], [x + r, m]); kemer(Y, x, m, r, 0, p); Y.push([x - r, y]); kemer(Y, x - 3 * r, y, B, 0, -p); T.push({ x: x, y: m, R: r, a: h / r }, { x: x - 3 * r, y: y, R: B, a: -2 * h / B, sabit: true }); K.push([x + r, y, m], [x - r, y, m]); }
    if (n === 4) { var q = .8 * r; B = 1.3 * r; y = t + 1.7 * r; m = hy - 1.8 * r; Y.push([x + 3 * q, t], [x + 3 * q, m]); kemer(Y, x + 2 * q, m, q, 0, p); Y.push([x + q, y]); kemer(Y, x, y, q, 0, -p); Y.push([x - q, m]); kemer(Y, x - 2 * q, m, q, 0, p); Y.push([x - 3 * q, y]); kemer(Y, x - 3 * q - B, y, B, 0, -p); T.push({ x: x + 2 * q, y: m, R: q, a: h / q }, { x: x, y: y, R: q, a: -2 * h / q, sabit: true }, { x: x - 2 * q, y: m, R: q, a: 3 * h / q }, { x: x - 3 * q - B, y: y, R: B, a: -4 * h / B, sabit: true }); K.push([x + 3 * q, y, m], [x + q, y, m], [x - q, y, m], [x - 3 * q, y, m]); }
    return { ip: Y, T: T, K: K, halka: [x, hy], n: n };
  }
  function teker(g, t) { var w = G.w, i, a; S.daire(g, t.x, t.y, t.R, TEKER, INK, w); S.daire(g, t.x, t.y, t.R * .82, null, TEKER2, Math.max(1.6, t.R * .05)); for (i = 0; i < 5; i++) { a = t.a + i * 1.25664; S.daire(g, t.x + Math.cos(a) * t.R * .52, t.y + Math.sin(a) * t.R * .52, t.R * .14, TEKER2); } }
  function askilar(g, Z) {                                         // makaraları dala ya da kovaya bağlayan demirler
    var r = G.r, w = G.w; Z.T.forEach(function (t) { var e = .2 * r; if (t.sabit) S.kart(g, t.x - e, G.dal - r * .5, 2 * e, t.y - G.dal + r * .85, e * .7, DEMIR, INK, w); else S.kart(g, t.x - e, t.y - r * .35, 2 * e, r * (Z.n === 4 ? 1.75 : 1.7), e * .7, DEMIR, INK, w); S.daire(g, t.x, t.y, r * .1, INK); });
    if (Z.n === 4) S.kart(g, G.xB - 2.15 * r, Z.halka[1] - .72 * r, 4.3 * r, .46 * r, .2 * r, DEMIR2, INK, w);
  }

  /* ---- nesneler ---- */
  function tas(g, x, y, r, i, don) {
    var w = Math.max(1.8, Math.min(G.w, r * .17)), q = [1, .93, 1.05, .92, 1.02, .95, 1.04], L = [], k; for (k = 0; k < 7; k++) { var a = k * .8976 + i * 1.3 + (don || 0); L.push([x + Math.cos(a) * r * q[(k + i) % 7], y + Math.sin(a) * r * q[(k + i) % 7]]); }
    g.beginPath(); for (k = 0; k < 7; k++) { var A = L[k], B = L[(k + 1) % 7], m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; if (!k) { var Z = L[6]; g.moveTo((A[0] + Z[0]) / 2, (A[1] + Z[1]) / 2); } g.quadraticCurveTo(A[0], A[1], m[0], m[1]); } g.closePath(); g.fillStyle = TAS; g.fill(); g.strokeStyle = INK; g.lineWidth = w; g.stroke(); S.oval(g, x - r * .26, y - r * .36, r * .34, r * .17, -.45, TAS3);
  }
  var GOZ = [[0, -.2], [-1.8, -.25], [1.8, -.25], [.1, -1.85]];     // taşların kovadaki yerleri (taş yarıçapı cinsinden)
  function kova(g, x, y, ic, on) {                                 // (x, y): asıldığı halka
    var r = G.r, w = G.w, ry = y + 3 * r, a = 1.95 * r, b = 1.5 * r, h = 3.3 * r, e = .36 * r; g.strokeStyle = INK; g.lineWidth = w * 1.1; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - a * .96, ry); g.lineTo(x, y); g.lineTo(x + a * .96, ry); g.stroke(); S.daire(g, x, y, r * .24, DEMIR, INK, w);
    S.oval(g, x, ry, a, e, 0, '#2F6296', INK, w); if (ic) ic(x, ry);
    g.beginPath(); g.moveTo(x - a, ry); g.ellipse(x, ry, a, e, 0, Math.PI, 0, true); g.lineTo(x + b, ry + h - e * .7); g.ellipse(x, ry + h - e * .7, b, e * .7, 0, 0, Math.PI); g.closePath(); g.fillStyle = KOVA; g.fill(); g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = 'round'; g.stroke();
    g.strokeStyle = KOVA2; g.lineWidth = w * 1.1; [.34, .74].forEach(function (k) { var q = S.ara(a, b, k) - w * 1.6; g.beginPath(); g.ellipse(x, ry + h * k, q, e * .85, 0, .12, Math.PI - .12); g.stroke(); }); if (on) on(x, ry + e * .8);
  }
  function kediCiz(g, x, y, u, sepette, sasir) {                   // yay dersindeki kedi. (x, y): oturduğu yer ya da kovanın ağzı
    var w = Math.max(2.2, u * .15), kirp = !S.az && S.t % 4.1 < .13, N = function (a, b) { return [x + a * u, y + b * u]; }, hy = sepette ? -1.42 : -3.02, e = function (a, b, rx, ry, aci, d, c, k) { S.oval(g, x + a * u, y + b * u, rx * u, ry * u, aci, d, c, k); }; g.lineCap = g.lineJoin = 'round'; var s = S.az ? 0 : Math.sin(S.t * 1.7) * .16;
    var kuyruk = sepette ? [N(1.3, .1), N(2.3, -.2 + s), N(2.05 + s, -1.5), N(2.45 + s * 2, -2.05)] : [N(.7, -.35), N(2.35, -.15), N(1.7 + s, -1.75), N(2.45 + s * 2, -2.35)];
    [[.56 * u + 2 * w, INK], [.56 * u, GRI]].forEach(function (k) { g.strokeStyle = k[1]; g.lineWidth = k[0]; g.beginPath(); g.moveTo(kuyruk[0][0], kuyruk[0][1]); g.bezierCurveTo(kuyruk[1][0], kuyruk[1][1], kuyruk[2][0], kuyruk[2][1], kuyruk[3][0], kuyruk[3][1]); g.stroke(); });
    if (!sepette) {
      g.beginPath(); g.moveTo(x - .62 * u, y - 2.35 * u); g.bezierCurveTo(x - 1.1 * u, y - 1.7 * u, x - 1.55 * u, y - .05 * u, x - .8 * u, y); g.lineTo(x + .8 * u, y); g.bezierCurveTo(x + 1.55 * u, y - .05 * u, x + 1.1 * u, y - 1.7 * u, x + .62 * u, y - 2.35 * u); g.closePath(); g.fillStyle = GRI; g.fill(); g.strokeStyle = INK; g.lineWidth = w; g.stroke();
      e(0, -1.32, .56, .78, 0, BEYAZ); [-1, 1].forEach(function (k) { S.kart(g, x + (k * .4 - .29) * u, y - 1.12 * u, .58 * u, 1.12 * u, .28 * u, GRI, INK, w); e(k * .4, -.2, .25, .18, 0, BEYAZ); });
    }
    [-1, 1].forEach(function (k) { S.sekil(g, [N(k * 1.4, hy - .2), N(k * 1.3, hy - 1.72), N(k * .3, hy - 1.02)], GRI, INK, w); S.sekil(g, [N(k * 1.18, hy - .62), N(k * 1.14, hy - 1.32), N(k * .66, hy - .96)], PEMBE); });
    e(0, hy, 1.52, 1.22, 0, GRI, INK, w); g.strokeStyle = GRI2; g.lineWidth = w * 1.25; [[0, -1.02, 0, -.62], [-.42, -.95, -.34, -.62], [.42, -.95, .34, -.62]].forEach(function (c) { var a = N(c[0], hy + c[1]), b = N(c[2], hy + c[3]); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); });
    e(-.3, hy + .5, .46, .37, 0, BEYAZ); e(.3, hy + .5, .46, .37, 0, BEYAZ);
    [-1, 1].forEach(function (k) {
      if (kirp && !sasir) { g.strokeStyle = INK; g.lineWidth = w; g.beginPath(); g.arc(x + k * .66 * u, y + (hy + .02) * u, .24 * u, .2, Math.PI - .2); g.stroke(); } else { e(k * .66, hy + .02, sasir ? .33 : .28, sasir ? .4 : .35, 0, INK); S.daire(g, x + (k * .66 + .1) * u, y + (hy - .12) * u, .115 * u, BEYAZ); }
      g.strokeStyle = INK; g.lineWidth = Math.max(1.4, w * .55); [-.1, .16].forEach(function (d) { g.beginPath(); g.moveTo(x + k * .92 * u, y + (hy + .46 + d * .5) * u); g.lineTo(x + k * 1.86 * u, y + (hy + .4 + d * 1.5) * u); g.stroke(); });
    });
    S.sekil(g, [N(-.15, hy + .27), N(.15, hy + .27), N(0, hy + .44)], '#D9677E', INK, Math.max(1.4, w * .5)); g.strokeStyle = INK; g.lineWidth = Math.max(1.6, w * .7); g.beginPath(); g.arc(x - .16 * u, y + (hy + .5) * u, .16 * u, 0, Math.PI * .85); g.stroke(); g.beginPath(); g.arc(x + .16 * u, y + (hy + .5) * u, .16 * u, Math.PI * .15, Math.PI); g.stroke();
  }
  function balik(g, x, y, s, a) {                                  // s: yarım boy, burnu a yönünde
    var w = Math.max(1.7, Math.min(G.w, s * .11)); g.save(); g.translate(x, y); g.rotate(a); if (Math.cos(a) < 0) g.scale(1, -1); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = w; g.beginPath(); g.moveTo(-s * .55, 0); g.lineTo(-s * 1.1, -s * .4); g.quadraticCurveTo(-s * .9, 0, -s * 1.1, s * .4); g.closePath(); g.fillStyle = BALIK2; g.fill(); g.stroke();
    g.beginPath(); g.moveTo(s, 0); g.bezierCurveTo(s * .62, -s * .52, -s * .3, -s * .48, -s * .72, 0); g.bezierCurveTo(-s * .3, s * .48, s * .62, s * .52, s, 0); g.closePath(); g.fillStyle = BALIK; g.fill(); g.stroke(); g.beginPath(); g.moveTo(s * .84, -s * .12); g.bezierCurveTo(s * .5, -s * .43, -s * .28, -s * .4, -s * .6, -s * .08); g.quadraticCurveTo(s * .1, -s * .2, s * .84, -s * .12); g.closePath(); g.fillStyle = BALIK2; g.fill(); g.lineWidth = w * .8; g.beginPath(); g.arc(s * .52, 0, s * .3, 2.3, 3.98); g.stroke(); S.daire(g, s * .62, s * .02, s * .085, INK); g.restore();
  }
  var AV = [[-1.02, -.2, -1.86], [.96, -.25, -1.3], [.42, -.62, -1.42], [-.34, -.55, -1.68]];   // kovadaki dört balık
  function patiler(g, x, y, u) { var w = Math.max(2.2, u * .15); [-1, 1].forEach(function (k) { S.oval(g, x + k * .98 * u, y, .42 * u, .36 * u, 0, BEYAZ, INK, w); g.strokeStyle = INK; g.lineWidth = Math.max(1.4, w * .6); [-.12, .12].forEach(function (d) { g.beginPath(); g.moveTo(x + (k * .98 + d) * u, y + .08 * u); g.lineTo(x + (k * .98 + d) * u, y + .26 * u); g.stroke(); }); }); }

  /* ---- ağaç ev ---- */
  function agacEv(g) {
    var W = S.w, H = S.h, r = G.r, w = G.w, y = G.yer, t = G.dal, xt = G.xt, wt = 3.4 * r, yp = G.yp, xp = G.xp, i, z = y - 1.5 * r; g.fillStyle = KAGIT; g.fillRect(0, 0, W, H);
    g.fillStyle = TEPE; g.beginPath(); g.moveTo(0, H); g.lineTo(0, z - 2.2 * r); g.bezierCurveTo(W * .2, z - 5 * r, W * .38, z - 1.2 * r, W * .58, z - 2.4 * r); g.bezierCurveTo(W * .75, z - 3.4 * r, W * .9, z - 1 * r, W, z - 2.6 * r); g.lineTo(W, H); g.closePath(); g.fill(); g.fillStyle = CIM; g.fillRect(0, z, W, H - z);
    g.strokeStyle = CIM2; g.lineWidth = Math.max(2.4, w * .9); g.lineCap = 'round'; var rn = S.rasgele(31); g.beginPath(); for (i = 0; i < Math.round(W / 90) + 5; i++) { var x = rn() * W, q = z + r * .5 + rn() * (H - z - r), k = r * .26; g.moveTo(x - k, q - k); g.lineTo(x, q); g.lineTo(x + k, q - k * 1.3); } g.stroke();
    // yaprak kümeleri dalın arkasında ve üstünde
    var kume = function (L) { L.forEach(function (c) { S.daire(g, G.xB + c[0] * r, t + c[1] * r, c[2] * r, c[3] ? YAPRAK : YAPRAK2); }); }, dar = S.dik; kume(dar ? [[-6.9, -.7, 1.3, 1], [-4.6, -1.3, 1.9, 0], [-1.8, -1.7, 2.3, 1], [1.4, -1.8, 2.5, 0], [4.4, -.6, 2.3, 1]] : [[-7.6, -.6, 1.7, 1], [-4.6, -2.1, 2.7, 1], [-1.2, -3, 3.4, 0], [2.4, -3.8, 4, 1], [3.6, -.4, 2.6, 0], [8.2, .8, 2.8, 0]]);
    // gövde ve dal: altı düz, makaralar oraya asılır
    var x0 = G.xc - 2.1 * r; g.beginPath(); g.moveTo(xt - wt * .82, y + .5 * r); g.quadraticCurveTo(xt - wt * .5, y - 1.4 * r, xt - wt * .5, y - 5 * r); g.lineTo(xt - wt * .5, t + 1.5 * r); g.quadraticCurveTo(xt - wt * .55, t, xt - wt * .9, t); g.lineTo(x0 + .5 * r, t); g.quadraticCurveTo(x0 - .35 * r, t - .1 * r, x0 - .3 * r, t - .55 * r); g.quadraticCurveTo(x0, t - 1 * r, x0 + 1.2 * r, t - .92 * r); g.bezierCurveTo(xt - 6 * r, t - 1.1 * r, xt - wt * .7, t - 1.5 * r, xt - wt * .45, t - (dar ? 2.1 : 3.6) * r); g.lineTo(xt - wt * .4, t - (dar ? 2.4 : 4.4) * r); g.lineTo(xt + wt * .45, t - (dar ? 2.4 : 4.4) * r); g.lineTo(xt + wt * .5, y - 5 * r); g.quadraticCurveTo(xt + wt * .5, y - 1.4 * r, xt + wt * .85, y + .5 * r); g.closePath(); g.fillStyle = GOVDE; g.fill(); g.strokeStyle = INK; g.lineWidth = w * 1.1; g.lineJoin = 'round'; g.stroke();
    g.strokeStyle = GOVDE2; g.lineWidth = w; g.beginPath(); [[-.22, 9.5, 6.4], [.1, 7.2, 3.4], [.26, 11, 8.6], [-.12, 4.4, 2]].forEach(function (c) { g.moveTo(xt + c[0] * wt, y - c[1] * r); g.lineTo(xt + c[0] * wt, y - c[2] * r); }); g.moveTo(x0 + 1.6 * r, t - .5 * r); g.lineTo(x0 + 4.6 * r, t - .5 * r); g.moveTo(x0 + 6.4 * r, t - .55 * r); g.lineTo(x0 + 8 * r, t - .55 * r); g.stroke();
    [[-.75, -.95, -.7], [-1.05, -.1, .25]].forEach(function (c) { g.save(); g.translate(x0 + (c[0] + .6) * r, t + (c[1] - .4) * r); g.rotate(c[2]); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-.55 * r, -.5 * r, -1.25 * r, 0); g.quadraticCurveTo(-.55 * r, .5 * r, 0, 0); g.fillStyle = YAPRAK2; g.fill(); g.strokeStyle = INK; g.lineWidth = w * .9; g.stroke(); g.restore(); });
    kume(dar ? [[(xt - G.xB) / r, -2, 2.7, 1], [(xt - G.xB) / r - 2.9, -2.1, 2.1, 0]] : [[5.4, -4.2, 3.4, 0], [11.4, -2.2, 3.3, 1], [8.2, -3.6, 3.6, 0]]);
    // taban ve ev
    g.lineCap = 'round'; [[.55 * r + 2 * w, INK], [.55 * r, TAHTA2]].forEach(function (c) { g.strokeStyle = c[1]; g.lineWidth = c[0]; g.beginPath(); g.moveTo(xp + 1.2 * r, yp + .4 * r); g.lineTo(xt - wt * .3, yp + 4.2 * r); g.stroke(); });
    var xh = xp + 3.7 * r, eh = 8.6 * r, yh = yp - 4.7 * r; S.kart(g, xh, yh, eh, 4.8 * r, 2, TAHTA, INK, w); g.strokeStyle = TAHTA2; g.lineWidth = w * .8; g.beginPath(); for (i = 1; i < 5; i++) { g.moveTo(xh + w, yh + i * .95 * r); g.lineTo(xh + eh - w, yh + i * .95 * r); } g.stroke();
    S.sekil(g, [[xh - .9 * r, yh + .25 * r], [xh + eh * .5, yh - 2.7 * r], [xh + eh + .9 * r, yh + .25 * r]], CATI, INK, w * 1.1); var px = xh + (dar ? 1.75 : 2) * r, py = yh + 2.3 * r; S.daire(g, px, py, 1.12 * r, ISIK, INK, w * 1.1); g.strokeStyle = INK; g.lineWidth = w; g.beginPath(); g.moveTo(px - 1.12 * r, py); g.lineTo(px + 1.12 * r, py); g.moveTo(px, py - 1.12 * r); g.lineTo(px, py + 1.12 * r); g.stroke(); S.kart(g, xh + 4.6 * r, yh + 1.35 * r, 2.2 * r, 3.4 * r, .9 * r, CATI, INK, w); S.daire(g, xh + 6.3 * r, yh + 3.2 * r, .14 * r, ISIK);
    S.kart(g, xp, yp, W + 40 - xp, .62 * r, 3, TAHTA2, INK, w * 1.05); g.strokeStyle = INK; g.lineWidth = w * .7; g.beginPath(); for (i = 1; i < 14; i++) { g.moveTo(xp + i * 1.7 * r, yp + w); g.lineTo(xp + i * 1.7 * r, yp + .62 * r - w); } g.stroke();
  }
  function boncuk(g, Z, k, solda) {                                // her ip parçasına düşen yük: taş sayısı
    if (k < .01) return; var n = 4 / Z.n, r = G.r * .4, i; Z.K.forEach(function (q) { if (q[2] - q[1] < G.r * 1.3) return; var y = (q[1] + q[2]) / 2 - (n - 1) * r * 1.05; if (Z.n === 1) y = q[2] - n * r * 2.1 - r; for (i = 0; i < n; i++) tas(g, q[0], y + i * r * 2.1, r * k, i); });
  }
  function oks(g, x, y0, y1, renk) { var w = Math.max(3.4, G.w * 1.25), u = w * 2.2, c = (y0 + y1) / 2; g.strokeStyle = g.fillStyle = renk; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y0 + u); g.lineTo(x, y1 - u); g.stroke(); [[y0, 1], [y1, -1]].forEach(function (k) { g.beginPath(); g.moveTo(x, k[0]); g.lineTo(x - u, k[0] + k[1] * u * 1.7); g.lineTo(x + u, k[0] + k[1] * u * 1.7); g.closePath(); g.fill(); }); return c; }

  /* ---- 1. ve 2. adım: iki kova dengede ---- */
  function yigin(i) { var r = G.rs, s = [[-3, 0], [-1, 0], [1, 0], [3, 0], [-2, 1], [0, 1], [2, 1], [-1, 2]][i], k = D.yer <= 4 ? [[-1.5, 0], [.5, 0], [2.5, 0], [-.5, 1]][i] : s; return [G.xy + k[0] * r, G.yer - r * .8 - k[1] * r * 1.62]; }
  function solY() { return G.yer - G.hr + D.p - 6.3 * G.r; }       // sol kovanın halkası: başta en yukarıda
  function dengeSahne(g, dt) {
    var r = G.r, i; if (D.v > 0) { D.p += D.v * dt; D.v -= D.f * dt; if (D.v <= 0) { D.v = 0; D.p = D.son; } } D.bk += ((D.bon ? 1 : 0) - D.bk) * Math.min(1, dt * 6);
    D.ucan = D.ucan.filter(function (u) { u.t += dt / .5; if (u.t >= 1) { u.bit(); return false; } return true; });
    zemin(g, 'agac', agacEv); var Z = sistem(D.n, D.p / D.n), y = solY(); Z.T.forEach(function (t) { teker(g, t); }); ip(g, Z.ip.concat([[G.xc, y]]), G.ki, G.w); askilar(g, Z);
    if (tahmin) { var bb = S.dik || S.kisa ? 48 : 60 * Math.max(1, S.b), bx = G.xy - (D.yer > 4 ? 4.4 : 3) * G.rs, by = G.yer - (D.yer > 4 ? 5.6 : 4) * G.rs + bb * .47; g.strokeStyle = INK; g.lineWidth = Math.max(3.5, bb * .06); g.lineCap = 'round'; g.beginPath(); g.moveTo(bx, G.yer + 2); g.lineTo(bx, by); g.stroke(); S.pankart(g, bx, by, bb, tahmin, INK, 1); }
    kova(g, Z.halka[0], Z.halka[1], function (X, Y) { [3, 1, 2, 0].forEach(function (k) { tas(g, X + GOZ[k][0] * G.rs, Y + GOZ[k][1] * G.rs, G.rs, k); }); });
    kova(g, G.xc, y, function (X, Y) { [3, 1, 2, 0].forEach(function (k) { if (k < D.sol) tas(g, X + GOZ[k][0] * G.rs, Y + GOZ[k][1] * G.rs, G.rs, k + 4); }); });
    boncuk(g, Z, D.bk); for (i = 0; i < D.kalan; i++) { var q = yigin(i); tas(g, q[0], q[1], G.rs, i + 2); }
    D.ucan.forEach(function (u) { var a = yigin(u.i), b = [G.xc + GOZ[u.s][0] * G.rs, y + 3 * r + GOZ[u.s][1] * G.rs], k = S.yumusak(u.t); tas(g, S.ara(a[0], b[0], k), S.ara(a[1], b[1], k) - Math.sin(k * Math.PI) * r * 2.4, G.rs, u.i + 2, u.t * 3); });
  }
  function dengeKur(n, yer) { D = { n: n, p: 0, v: 0, f: 1, son: 0, sol: 0, kalan: yer, yer: yer, ucan: [], bk: 0, bon: false }; }
  function tasAs(gerek, sonra) {                                   // sonra(kaç taş, dengede mi)
    if (D.sol + D.ucan.length >= gerek) return false; D.kalan--; var s = D.sol + D.ucan.length; D.ucan.push({ t: 0, i: D.kalan, s: s, bit: function () { D.sol++; var tam = D.sol === gerek; if (tam) { D.son = G.hr * (D.n === 1 ? .5 : .667); var T = 1.5; D.v = 2 * D.son / T; D.f = D.v / T; } sonra(D.sol, tam); } }); return true;
  }

  /* ---- 3. adım: kediyi palangayla çıkar ---- */
  function elY() { return S.ara(G.e0, G.e1, P.el); }
  function cekis(dk) {                                             // el dk kadar (yolun oranı) aşağı indi
    if (P.bitti) return; if (P.n < 4) { P.el = S.sinir(P.el + dk * .06, 0, .07); P.kalk = S.sinir(P.kalk + dk * .34, 0, .2); return; }
    P.el = S.sinir(P.el + dk, 0, 1); if (dk > 0) P.L = Math.min(4 * G.hr, P.L + dk * (G.e1 - G.e0));
  }
  function serili(n) {                                             // yere serilen ip: her sıra, kovanın çıktığı yol kadar uzun
    var L = [[G.xc, G.yer + G.r * .55]], kal = n, i, j, dy = G.sr, y = G.yer + G.r * .55, yon = -1, x = G.xs; if (n <= 0) return L; L.push([x, y]);
    for (i = 0; i < 4 && kal > 0; i++) { var u = Math.min(kal, G.hr); x += yon * u; L.push([x, y]); kal -= u; if (kal > 0 && i < 3) { for (j = 1; j <= 6; j++) { var a = Math.PI * j / 6; L.push([x + yon * Math.sin(a) * dy / 2, y + (1 - Math.cos(a)) * dy / 2]); } y += dy; yon = -yon; } } return L;
  }
  function palangaSahne(g, dt) {
    var r = G.r, w = G.w, h = P.n === 4 ? P.L / 4 : 0, b = G.b; if (G.bak) G.bak(dt); if (!P.tutuldu && !P.oto) { P.el += (0 - P.el) * Math.min(1, dt * 9); P.kalk += (0 - P.kalk) * Math.min(1, dt * 7); } P.vur += ((P.bitti ? 1 : 0) - P.vur) * Math.min(1, dt * 5);
    zemin(g, 'agac', agacEv); var Z = sistem(P.n, h), y = elY(), k = P.kalk * b; Z.T.forEach(function (t) { teker(g, t); });
    var yer = serili(P.L); ip(g, Z.ip.concat([[G.xc, G.yer + r * .55]]), G.ki, w); ip(g, yer, G.ki, w); askilar(g, Z);
    if (P.vur > .02) { g.save(); g.globalAlpha = P.vur; oks(g, G.xB, G.yer - h + .3 * r, G.yer, BEYAZ); g.strokeStyle = BEYAZ; g.lineWidth = G.ki * .75; g.lineCap = 'round'; for (var i = 0; i < 4; i++) { var Y = G.yer + r * .55 + i * G.sr; g.beginPath(); g.moveTo(G.xs, Y); g.lineTo(G.xs - G.hr, Y); g.stroke(); } g.restore(); }
    var X1 = G.xp + 1.65 * r, u = r * .72, Q = P.zip; kediCiz(g, X1, G.yp, u, false, Q > 0 && Q < 1); kova(g, Z.halka[0], Z.halka[1], function (X, Y) { AV.forEach(function (b, i) { if (i < 3 || !Q) balik(g, X + b[0] * r, Y + b[1] * r, r * 1.3, b[2]); }); });
    boncuk(g, Z, 1); if (Q > 0) balik(g, S.ara(G.xB + AV[3][0] * r, X1, Q), S.ara(Z.halka[1] + (3 + AV[3][1]) * r, G.yp - 2.42 * u, Q) - Math.sin(Q * Math.PI) * r * 2.2, S.ara(1.3, 1.02, Q) * r, S.ara(AV[3][2], .12, Q));
    // çocuk: iki eliyle ipe asılır; yükü kaldıramazsa kendisi havalanır
    var eh = G.yer - y, kal = G.yer - k - .43 * b + S.sinir((.66 * b - eh) * .6, 0, .28 * b), hx = G.xc - .21 * b, sal = S.az || k < 4 ? 0 : Math.sin(S.t * 6) * .04; g.save(); var tu = b * .062;
    S.kart(g, G.xc - tu, y - b * .19, 2 * tu, b * .27, tu * .8, kol && kol.acik ? TUT : HALAT, INK, w);
    insan(g, { x: hx, y: kal, b: b, yon: 1, egim: -.06 - P.el * .1, tip: COCUK, el: [[G.xc, y - b * .1], [G.xc, y + b * .02]], ayak: k > 2 ? [[hx - (.05 + sal) * b, kal + .43 * b], [hx + (.09 + sal) * b, kal + .41 * b]] : [[hx - .13 * b, G.yer], [hx + .11 * b, G.yer]], agiz: P.bitti ? 1 : k > 2 ? -.4 : P.tutuldu ? .2 : 1, bak: [.8, -.5], saskin: k > b * .1 }); g.restore();
    if (kol && kol.acik) kol.yer(G.xc, y); if (secki) secki.ciz(g);
  }
  function ipResmi(n) { return function (g, x, y, r) { g.strokeStyle = INK; g.lineCap = 'round'; g.lineWidth = Math.max(2.4, r * .09); var a = r * .23, i; for (i = 0; i < n; i++) { var X = x + (i - (n - 1) / 2) * a; g.beginPath(); g.moveTo(X, y - r * .58); g.lineTo(X, y + r * .08); g.stroke(); } S.sekil(g, [[x - r * .44, y + r * .1], [x + r * .44, y + r * .1], [x + r * .33, y + r * .58], [x - r * .33, y + r * .58]], KOVA, INK, Math.max(2.2, r * .075)); }; }

  /* ---- 4. adım: rampa. Eğim azaldıkça fıçıyı geri çeken kuvvet küçülür (ağırlık x yükseklik / boy); çocuğun gücü hep 1, fıçının ağırlığı 3. ---- */
  var AGIR = 3;
  function egim() { return Math.atan2(G.hb, G.xk - R.x); }
  function cekim() { return AGIR * Math.sin(egim()); }
  function boyu() { return Math.hypot(G.hb, G.xk - R.x); }
  function bas(x) { return x < R.x ? G.yer : x > G.xk ? G.yer - G.hb : G.yer - (x - R.x) * Math.tan(egim()); }
  function fici(g, x, y, r, a) { var w = G.w, i; S.daire(g, x, y, r, '#B98352', INK, w * 1.1); S.daire(g, x, y, r * .8, '#D9AE78', INK, w * .8); g.save(); g.beginPath(); g.arc(x, y, r * .78, 0, 7); g.clip(); g.translate(x, y); g.rotate(a); g.strokeStyle = '#A97B4B'; g.lineWidth = w * .9; g.beginPath(); for (i = -1; i < 2; i++) { g.moveTo(-r, (i + .5) * r * .5); g.lineTo(r, (i + .5) * r * .5); } g.moveTo(-r, -r * .75); g.lineTo(r, -r * .75); g.stroke(); S.daire(g, r * .42, 0, r * .12, INK); g.restore(); S.daire(g, x, y, r * .8, null, INK, w * .8); }
  function yolZemini(g) {
    var W = S.w, H = S.h, y = G.yer, b = G.b4, w = G.w, i, z = y - b * .22; g.fillStyle = KAGIT; g.fillRect(0, 0, W, H); g.fillStyle = TEPE; g.beginPath(); g.moveTo(0, H); g.lineTo(0, z - b * .5); g.bezierCurveTo(W * .2, z - b * 1.05, W * .36, z - b * .3, W * .55, z - b * .5); g.bezierCurveTo(W * .75, z - b * .7, W * .9, z - b * 1.1, W, z - b * .7); g.lineTo(W, H); g.closePath(); g.fill();
    [[.06, 1.5], [.3, 1.15], [.56, 1.35], [.93, 1.7]].forEach(function (k, j) { var x = W * k[0], q = b * k[1]; g.fillStyle = '#D6C48C'; g.fillRect(x - q * .035, z - q * .45, q * .07, q * .5); if (j % 2) [[.14, .3], [.38, .25], [.6, .19]].forEach(function (c) { S.sekil(g, [[x - q * c[1], z - q * c[0]], [x + q * c[1], z - q * c[0]], [x, z - q * (c[0] + .4)]], '#D6C48C', '#D6C48C', q * .03); }); else [[-.19, .5, .19], [.19, .5, .19], [0, .72, .23]].forEach(function (c) { S.daire(g, x + q * c[0], z - q * c[1], q * c[2], '#D6C48C'); }); });
    g.fillStyle = CIM; g.fillRect(0, z, W, H - z);
    // kamyon: kasa, teker, kabin
    var x = G.xk, h = G.hb, t = h * .3; S.kart(g, x + h * .04, y - h * .52, h * 3.5, h * .2, 3, '#6B5A4B', INK, w); S.kart(g, x, y - h, h * 2.35, h * .52, 4, KIZIL, INK, w * 1.1); g.strokeStyle = '#9E2F4A'; g.lineWidth = w; g.beginPath(); for (i = 1; i < 4; i++) { g.moveTo(x + i * h * .59, y - h + w * 1.5); g.lineTo(x + i * h * .59, y - h * .5 - w); } g.stroke(); S.kart(g, x + h * 2.18, y - h * 1.62, h * .14, h * .66, 2, KIZIL, INK, w);
    g.beginPath(); g.moveTo(x + h * 2.42, y - h * .34); g.lineTo(x + h * 2.42, y - h * 1.75); g.quadraticCurveTo(x + h * 2.44, y - h * 1.9, x + h * 2.6, y - h * 1.9); g.lineTo(x + h * 3.2, y - h * 1.9); g.quadraticCurveTo(x + h * 3.34, y - h * 1.88, x + h * 3.42, y - h * 1.65); g.lineTo(x + h * 3.62, y - h * 1.08); g.lineTo(x + h * 3.7, y - h * .34); g.closePath(); g.fillStyle = '#E9C46A'; g.fill(); g.strokeStyle = INK; g.lineWidth = w * 1.1; g.lineJoin = 'round'; g.stroke(); S.sekil(g, [[x + h * 2.66, y - h * 1.68], [x + h * 3.16, y - h * 1.68], [x + h * 3.4, y - h * 1.08], [x + h * 2.66, y - h * 1.08]], '#CFE6F5', INK, w); [[.62, 0], [3.02, 0]].forEach(function (k) { var X = x + h * k[0]; S.daire(g, X, y - t, t, '#4A4038', INK, w * 1.1); S.daire(g, X, y - t, t * .45, DEMIR, INK, w); });
  }
  function rampaSahne(g, dt) {
    var w = G.w, a = egim(), r = G.rf, b = G.b4, L = boyu(); if (G.bak) G.bak(dt); zemin(g, 'yol', yolZemini); R.vur += ((R.bitti ? 1 : 0) - R.vur) * Math.min(1, dt * 5); R.gor += ((R.kos || R.bitti ? 0 : 1) - R.gor) * Math.min(1, dt * 7);
    var s = R.s + r * Math.tan(a / 2), c = Math.cos(a), n = Math.sin(a), fx, fy; if (s <= L) { fx = R.x + s * c - r * n; fy = G.yer - s * n - r * c; } else { fx = G.xk + (s - L) - r * n * Math.max(0, 1 - (s - L) / (r * .8)); fy = G.yer - G.hb - r * Math.max(c, Math.min(1, c + (s - L) / r)); }
    // çocuk fıçının arkasında: elleri fıçıda, gövdesi öne yatık
    var ex = fx - r * .86, ey = fy - r * .5, e = .34, hx = ex - .42 * b, hy = bas(hx) - .415 * b, faz = R.s / (b * .13), adim = R.kos && !S.az ? .09 : 0, A = function (dx, k) { var X = hx + dx * b; return [X, bas(X) - k * b]; };
    g.lineCap = 'round'; S.sekil(g, [[R.x - 2, G.yer], [G.xk + 2, G.yer - G.hb], [G.xk + 2, G.yer - G.hb + G.kr], [R.x + G.kr / Math.tan(a) * .9, G.yer]], '#E8BE6A', INK, w);
    if (R.vur > .02) { g.save(); g.globalAlpha = R.vur; g.strokeStyle = BEYAZ; g.lineWidth = Math.max(4, w * 1.7); g.beginPath(); g.moveTo(R.x, G.yer - 1); g.lineTo(G.xk, G.yer - G.hb - 1); g.stroke(); g.setLineDash([3, 10]); g.beginPath(); g.moveTo(G.xk - w, G.yer - 4); g.lineTo(G.xk - w, G.yer - G.hb); g.stroke(); g.restore(); }
    if (kol) kol.ciz(g); fici(g, fx, fy, r, s / r);
    insan(g, { x: hx, y: hy, b: b, yon: 1, egim: e, tip: COCUK, el: [[ex + r * .13, ey - r * .17], [ex - r * .06, ey + r * .14]], ayak: [A(-.2 - adim * Math.sin(faz), Math.max(0, Math.cos(faz)) * adim * .5), A(.09 + adim * Math.sin(faz), Math.max(0, -Math.cos(faz)) * adim * .5)], agiz: R.bitti ? 1 : R.kos ? .1 : 1, bak: [.9, 0] });
    if (R.gor > .02) {                                             // iki kuvvet: fıçı geri çeker, çocuk iter
      var k = Math.max(6.5, G.ok * .14), F = cekim() * G.ok, f = G.ok, yz = Math.max(S.dik ? 13.5 : 16, 17 * S.b), U = function (l, m) { return [fx + c * (r + k + l) - n * m, fy - n * (r + k + l) - c * m]; }, m1 = r * .72, m2 = m1 + k * 3.1, a0 = U(F, m1), a1 = U(0, m1), b0 = U(0, m2), b1 = U(f, m2), t0 = U(F + k * 1.4, m1), t1 = U(f * 1.12, m2 + k * 1.4 + yz * (.4 + .8 * n)); g.save(); g.globalAlpha = R.gor; S.ok(g, a0[0], a0[1], a1[0], a1[1], KIZIL, k); S.ok(g, b0[0], b0[1], b1[0], b1[1], MAVI, k);
      S.yaz(g, 'fıçı', t0[0], t0[1], yz, 'left', INK); S.yaz(g, 'çocuk', t1[0], t1[1], yz, 'center', INK); g.restore();
    }
  }

  /* ---- 5. adım: dağ yolu. Yol tek bir eğri: kollar yatık, virajlar dar, yukarı çıktıkça incelir. ---- */
  var DAG = [[-1.12, -.04], [-.95, .1], [-.8, .2], [-.66, .33], [-.5, .5], [-.37, .68], [-.25, .8], [-.12, .93], [-.01, 1], [.055, .955], [.16, .88], [.29, .73], [.43, .6], [.6, .42], [.72, .3], [.92, .14], [1.14, -.04]], SIRT = [[-.01, 1], [.05, .9], [.02, .82], [.1, .72], [.07, .62], [.17, .5], [.14, .38], [.27, .24], [.24, .12], [.36, -.04]], yolN = [], camN = [];
  function dag(p) { return [G.dx + p[0] * G.dw, G.dy - p[1] * G.dh]; }
  function kenar(v) { var e = [0, 0], i; for (i = 1; i < DAG.length; i++) { var a = DAG[i - 1], b = DAG[i]; if ((a[1] - v) * (b[1] - v) <= 0 && a[1] !== b[1]) e[b[1] > a[1] ? 0 : 1] = S.ara(a[0], b[0], (v - a[1]) / (b[1] - a[1])); } return e; }
  function yolKur() {
    var N = 620, T0 = .36, T1 = 6.94, q = .865, Q = -Math.log(q), K = .77 / ((Math.pow(q, T0) - Math.pow(q, T1)) / Q), v = .03, i, m = 0, dt = (T1 - T0) / N, on = []; yolN = [];
    for (i = 0; i <= N; i++) { var t = T0 + i * dt, a = K * Math.pow(q, t), u = -Math.asin(.975 * Math.cos(Math.PI * t)) / 1.3467, e = kenar(Math.max(0, v)), son = Math.max(0, t - 6), pay = S.ara(.24, .1, Math.min(1, v / .7)) * (1 - 2.6 * son), x = (e[0] + e[1]) / 2 + ((e[1] - e[0]) / 2 - pay) * u, p = dag([x, v - .2 * a * (1 - u * u)]); yolN.push([p[0], p[1], a * .4 * G.dh]); v += a * (1 + .74 * Math.cos(2 * Math.PI * t)) * dt; }
    var J = yolN[0], X = yolN[6][0] - J[0], Y = yolN[6][1] - J[1], l = Math.hypot(X, Y), z = S.dik ? G.dw * .5 : G.dw * .52, C = [J[0] - X / l * z, J[1] - Y / l * z], P0 = S.dik ? [-40, G.dy + G.dh * .15] : [G.dx - G.dw * 1.12, S.h + 50];   // ön çimenden dağa giren parça
    for (i = 0; i < 110; i++) { var k0 = i / 110, k1 = 1 - k0; on.push([k1 * k1 * P0[0] + 2 * k0 * k1 * C[0] + k0 * k0 * J[0], k1 * k1 * P0[1] + 2 * k0 * k1 * C[1] + k0 * k0 * J[1], J[2] * (1 + .45 * k1 * k1)]); }
    yolN = on.concat(yolN); yolN.forEach(function (p, i) { if (i) m += Math.hypot(p[0] - yolN[i - 1][0], p[1] - yolN[i - 1][1]) / Math.pow(p[2], .8); p[3] = m; });
    var rn = S.rasgele(57), j; camN = [];
    for (i = 0; i < 420 && camN.length < 30; i++) {
      var y = .015 + rn() * .6, k = kenar(y), c = dag([S.ara(k[0] + .07, k[1] - .07, rn()), y]), b = G.dh * .098 * (1 - y * .8), ok = true;
      for (j = 0; j < yolN.length && ok; j += 5) { var r = yolN[j]; ok = Math.abs(r[0] - c[0]) > b * .36 + r[2] * .5 || r[1] < c[1] - b - r[2] * .56 || r[1] > c[1] + r[2] * .62 + 3; }
      for (j = 0; j < camN.length && ok; j++) ok = Math.abs(camN[j][0] - c[0]) > (b + camN[j][2]) * .3 || Math.abs(camN[j][1] - c[1]) > (b + camN[j][2]) * .34;
      if (ok) camN.push([c[0], c[1], b]);
    }
    camN.sort(function (a, b) { return a[1] - b[1]; });
  }
  function cam(g, x, y, b, w) { S.kart(g, x - b * .07, y - b * .22, b * .14, b * .24, 1, GOVDE2, INK, w); [[.14, .33, '#5F8650'], [.42, .25, '#6F975C']].forEach(function (u) { S.sekil(g, [[x - b * u[1], y - b * u[0]], [x + b * u[1], y - b * u[0]], [x, y - b * (u[0] + .56)]], u[2], INK, w); }); }
  function dagZemini(g) {
    var W = S.w, H = S.h, w = G.w, i, M = function (L) { return L.map(dag); }, y0 = dag([0, 0])[1]; g.fillStyle = KAGIT; g.fillRect(0, 0, W, H);
    [[-.92, .84, .9], [.82, .9, 1.1]].forEach(function (b) { var c = dag([b[0], b[1]]), q = G.dh * .045 * b[2]; [[-1.2, .15, .7], [-.3, -.3, 1], [.75, -.02, .82], [0, .3, .8], [1.4, .3, .5]].forEach(function (k) { S.daire(g, c[0] + k[0] * q, c[1] + k[1] * q, k[2] * q, '#FBF3DE'); }); });
    S.sekil(g, M([[-2.1, -.2], [-1.75, .16], [-1.45, .3], [-1.18, .24], [-.8, .5], [-.4, .3], [.5, .4], [.86, .58], [1.1, .44], [1.5, .56], [2.1, -.2]]), '#E3CF9F'); S.sekil(g, M([[-1.75, -.2], [-1.35, .12], [-1.08, .22], [-.7, .1], [.7, .1], [1.02, .3], [1.3, .2], [1.8, -.2]]), '#D3BF86');
    S.sekil(g, M(DAG), '#ABBB74'); S.sekil(g, M(SIRT.concat([[1.14, -.04], [.92, .14], [.72, .3], [.6, .42], [.43, .6], [.29, .73], [.16, .88], [.055, .955]])), '#96A761');
    S.sekil(g, M([[-.29, .76], [-.25, .8], [-.12, .93], [-.01, 1], [.055, .955], [.16, .88], [.27, .752], [.19, .8], [.13, .74], [.05, .82], [-.04, .75], [-.12, .83], [-.2, .75]]), BEYAZ); S.sekil(g, M([[-.01, 1], [.055, .955], [.16, .88], [.27, .752], [.19, .8], [.13, .74], [.05, .82], [.03, .87], [.05, .9]]), '#DCE6EF');
    S.sekil(g, M(DAG), null, INK, w * 1.15); g.fillStyle = CIM; g.beginPath(); g.moveTo(0, H); g.lineTo(0, y0 + G.dh * .012); g.quadraticCurveTo(W * .5, y0 - G.dh * .022, W, y0 + G.dh * .012); g.lineTo(W, H); g.closePath(); g.fill();
    g.save(); g.beginPath(); M(DAG).forEach(function (p, i) { g[i ? 'lineTo' : 'moveTo'](p[0], p[1]); }); g.closePath(); g.rect(0, dag([0, .3])[1], W, H); g.clip(); g.lineCap = g.lineJoin = 'round';
    [[2.3 * w, INK, 1], [0, '#8B8792', 1]].forEach(function (k) { g.strokeStyle = k[1]; for (i = 1; i < yolN.length; i++) { var a = yolN[i - 1], b = yolN[i]; g.lineWidth = b[2] + k[0]; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); } });
    g.strokeStyle = BEYAZ; g.lineCap = 'butt'; var faz = 0; for (i = 1; i < yolN.length; i++) { var a = yolN[i - 1], b = yolN[i]; faz += Math.hypot(b[0] - a[0], b[1] - a[1]) / b[2]; if (faz % 1.05 < .5) { g.lineWidth = Math.max(1.3, b[2] * .1); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0] + (b[0] - a[0]) * .15, b[1] + (b[1] - a[1]) * .15); g.stroke(); } }
    g.restore(); g.save(); g.beginPath(); g.rect(0, 0, W, dag([0, .5])[1]); g.clip(); S.sekil(g, M(DAG), null, INK, w * 1.15); g.restore(); camN.forEach(function (c) { cam(g, c[0], c[1], c[2], Math.max(1.5, w * .72)); });
  }
  function dagSahne(g) {
    zemin(g, 'dag', dagZemini); var n = yolN.length - 1, u = S.az ? .27 : (S.t / 40 + .1) % 1, h = u * yolN[n][3], a = 0, b = n; while (b - a > 1) { var c = (a + b) >> 1; if (yolN[c][3] < h) a = c; else b = c; }
    var p = yolN[a], q = yolN[Math.min(n, a + 7)], o = yolN[Math.max(0, a - 7)], X = q[0] - o[0], Y = q[1] - o[1], L = Math.hypot(X, Y) || 1, s = p[2] * 1.45, w = Math.max(1.6, Math.min(G.w, s * .07)), yon = X < 0 ? -1 : 1, en = Math.max(.5, Math.min(1, Math.abs(X) / L * 1.25)), sol = Math.min(1, u / .025, (1 - u) / .02);
    g.save(); g.globalAlpha = Math.max(0, sol); g.translate(p[0], p[1] + p[2] * .2); g.scale(yon * en, 1); g.rotate(S.sinir(Math.atan2(Y, Math.abs(X)), -.2, .2));
    g.beginPath(); g.moveTo(-s * .62, 0); g.lineTo(-s * .62, -s * .26); g.quadraticCurveTo(-s * .56, -s * .36, -s * .38, -s * .37); g.lineTo(-s * .22, -s * .62); g.lineTo(s * .16, -s * .62); g.lineTo(s * .34, -s * .37); g.quadraticCurveTo(s * .62, -s * .34, s * .64, -s * .2); g.lineTo(s * .64, 0); g.closePath(); g.fillStyle = KIZIL; g.fill(); g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = 'round'; g.stroke(); S.sekil(g, [[-s * .16, -s * .53], [s * .1, -s * .53], [s * .22, -s * .36], [-s * .27, -s * .36]], '#CFE6F5', INK, w * .7); [-.34, .36].forEach(function (k) { S.daire(g, k * s, 0, s * .15, '#4A4038', INK, w); S.daire(g, k * s, 0, s * .055, DEMIR); }); g.restore();
  }

  function ciz(g, dt) { if (sahne === 'denge') dengeSahne(g, dt); else if (sahne === 'palanga') palangaSahne(g, dt); else if (sahne === 'rampa') rampaSahne(g, dt); else dagSahne(g); }
  function yerles() {
    var d = S.dik, k = S.kisa, W = S.w, H = S.h, alt = H - S.altta, bos = alt - S.ust, h;
    if (sahne === 'rampa') {
      G.yer = d ? S.ust + bos * .74 : k ? H - 92 : H - S.altta - 34; G.hb = d ? W * .116 : k ? 62 : Math.min(W * .09, bos * .33); G.xk = d ? W * .625 : Math.min(W * .71, W - 3.86 * G.hb); G.rf = G.hb * .47; G.b4 = G.hb * (d ? 2.1 : 1.6); G.kr = Math.max(8, G.hb * .1); G.w = Math.max(2.4, G.b4 * .021); G.ok = G.hb * (d ? .66 : .56); G.x0 = d ? W * .235 : W * .2; G.x1 = G.xk - G.hb * .95;
    } else if (sahne === 'dag') { G.dx = d ? W * .5 : W * .705; G.dw = d ? W * .47 : W * .275; G.dy = d ? alt - 10 : H * (k ? .88 : .9); G.dh = d ? Math.min(bos * .96, W * 1.12) : Math.min(H * (k ? .78 : .84), G.dw * 1.75); G.w = Math.max(2.2, G.dh * .0068); G.yer = G.dy; yolKur(); }
    else {
      G.dal = d ? S.ust + 12 : k ? 74 : Math.max(98, H * .15); G.yer = d ? alt - (sahne === 'palanga' ? 58 : 22) : k ? H - (sahne === 'palanga' ? 54 : 34) : H - (sahne === 'palanga' ? 84 : 62) * Math.max(1, S.b * .8); h = G.yer - G.dal; G.r = Math.min(h / 18.2, W * (d ? .043 : .0195)); G.hr = Math.min(6.7 * G.r, h - 11.4 * G.r); G.xB = d ? W * .578 : W * .726; G.xc = G.xB - 5 * G.r; G.rs = G.r * .6; G.ki = Math.max(4.2, G.r * .25); G.w = Math.max(2.2, G.r * .115); G.xt = d ? W * .97 : W * .925; G.xp = G.xB + 3.1 * G.r; G.yp = G.yer - G.hr - 3.3 * G.r; G.xy = G.xc - 5.2 * G.r; G.b = 7.3 * G.r; G.e0 = G.yer - .98 * G.b; G.e1 = G.yer - .2 * G.b; G.sr = Math.max(12, G.r * .62); G.xs = d ? Math.max(G.xc - .9 * G.r, G.hr + 16) : G.xc - .9 * G.r;
    }
    if (secki) secki.duzelt(); if (kol && kol.duzelt) kol.duzelt();
  }
  function sifirla(s) { sahne = s; D = P = R = null; tahmin = null; kol = secki = null; G.bak = null; }

  /* 1. ve 2. adımın ortak akışı: tahmin, taş taş dene, denge */
  function dengeAdimi(self, o) {
    var bitti = false; sifirla('denge'); dengeKur(o.n, o.yer); yerles(); S.de(o.soru, 'Kovada ' + (o.n > 1 ? 'yine ' : '') + '4 taş var.'); S.secenek(o.sec, sec);
    function sec(i) { tahmin = o.sec[i] + ' taş'; self.dogru = o.sec[i] === String(o.gerek); self.ileri = null; S.de('Taşları boş kovaya tek tek koy.'); S.dugme('Taş koy', koy); }
    function koy() { tasAs(o.gerek, function (n, tam) { if (bitti) return; if (!tam) { S.de(n + ' taş yetmedi. Devam et.'); return; } bitti = true; S.dugme(null); S.de('Dolu kova yerden kalktı!'); S.sonra(1750, function () { D.bon = o.n > 1; S.sonra(o.n > 1 ? 450 : 0, function () { S.de((self.dogru ? 'Bildin: ' : '') + o.sonuc, o.ad); S.devam(); }); }); }); if (D.sol + D.ucan.length >= o.gerek) S.dugme(null); }
    self.ileri = function () { sec(o.sec.indexOf(String(o.gerek))); };
  }

  var adimlar = [
    /* 1. Tahmin et: sabit makara */
    { gir: function () { dengeAdimi(this, { n: 1, gerek: 4, yer: 8, sec: ['2', '4', '8'], soru: 'Dolu kovayı kaç taş dengeler?', sonuc: '4 taşı 4 taş dengeledi.', ad: 'Sabit makara yükü hafifletmez, yalnız çekişin yönünü değiştirir.' }); } },
    /* 2. Dene: hareketli makara */
    { gir: function () { dengeAdimi(this, { n: 2, gerek: 2, yer: 4, sec: ['1', '2', '4'], soru: 'Kova da bir makaraya asıldı. Şimdi kaç taş dengeler?', sonuc: '2 taş yetti!', ad: 'Hareketli makara: Yükü iki ip paylaştı, her birine 2 taş düştü.' }); } },
    /* 3. Görev: palanga */
    { gir: function () {
        sifirla('palanga'); P = { n: 1, L: 0, el: 0, kalk: 0, bitti: false, zip: 0, vur: 0, tutuldu: false, oto: false }; yerles(); var bitti = false, zor = 0, son = '', y0 = 0, self = this;
        S.de('Balık kovasını kediye çıkar.', 'Kova 4 taş ağırlığında, çocuğun gücü 1 taşa yeter. İp sayısını seç, sonra ipi çek.');
        kol = S.tut({ ad: 'İp', cap: Math.max(64, G.b * .4), basla: function () { P.tutuldu = true; y0 = null; }, cek: function (x, y) { if (y0 !== null) cekis((y - y0) / (G.e1 - G.e0)); y0 = y; }, birak: function () { P.tutuldu = false; }, tus: function (dx, dy) { P.tutuldu = true; if (dy > 0) { if (P.el > .8) P.el = 0; cekis(.25); } clearTimeout(P.z); P.z = setTimeout(function () { if (P) P.tutuldu = false; }, 700); } });
        secki = S.secki({ k: 1, liste: [[1, '1 ip', ipResmi(1)], [2, '2 ip', ipResmi(2)], [4, '4 ip', ipResmi(4)]], yer: function (i) { var r = S.kisa ? 25 : S.dik ? 31 : 34 * S.sinir(S.b, .9, 1.3), a = r * 2.5; return S.dik ? [S.w / 2 + (i - 1) * a, S.h - r - 16, r] : [S.sol + r + i * a, S.h - r - (S.kisa ? 14 : 24), r]; }, deg: function (n) { if (P.n === n) return; P.n = n; P.L = 0; P.el = P.kalk = 0; zor = 0; son = ''; S.de('Şimdi ipi aşağı çek.'); } });
        G.bak = function (dt) {
          if (bitti) return; zor = P.kalk > .12 ? zor + dt : Math.max(0, zor - dt); if (zor > .35 && son !== P.n) { son = P.n; S.de(P.n === 1 ? 'Kova çocuktan ağır: Çocuk havaya kalktı!' : '2 ip de yetmedi, çocuk yine kalktı.', 'Yükü daha çok ipe böl.'); }
          if (P.L > G.hr * .3 && son !== 'kalk') { son = 'kalk'; S.de('Kova yükseliyor! Çekmeye devam et.'); }
          if (P.L >= 4 * G.hr - .5) { bitti = P.bitti = true; kol.goster(false); secki.goster(false); P.tutuldu = P.oto = false; S.sonra(250, function () { S.yuru(0, 1, 800, function (u) { P.zip = Math.max(.001, u); }, function () { S.de('1 taşlık çekişle 4 taşlık kova kalktı!', 'Bu düzene palanga denir. Karşılığında ipi 4 kat uzun çektin.'); S.devam(); }); }); }
        };
        this.ileri = function () { if (bitti || P.oto) return true; if (P.n !== 4) secki.sec(4); P.oto = true; var a = P.L, t = 4 * G.hr, K = G.e1 - G.e0; S.yuru(0, 1, 500 + 2600 * (1 - a / t), function (u) { if (!P || bitti) return; P.L = S.ara(a, t, u); var q = P.L / K % 1; P.el = q < .8 ? q / .8 : (1 - q) / .2; P.kalk = 0; }); return true; };
      } },
    /* 4. Adını koy: rampa ve basit makineler */
    { gir: function () {
        sifirla('rampa'); R = { x: 0, s: 0, kos: false, bitti: false, vur: 0, gor: 1 }; yerles(); R.x = G.x1; var bitti = false, mesgul = false, hal = null, self = this;
        S.de('Fıçıyı kamyona çıkar.', 'Rampanın ucunu çek, sonra it.');
        kol = S.topuz({ ad: 'Rampanın ucu', k: 1, ink: INK, ray: false, adim: .08, yer: function () { var y = G.yer + (S.dik ? 30 : 34 * Math.max(.8, S.b)); return [G.x0, y, G.x1, y]; }, deg: function (k) { R.x = S.ara(G.x0, G.x1, k); } }); var duz = kol.duzelt; kol.duzelt = function () { duz(); R.x = S.ara(G.x0, G.x1, kol.k); }; S.dugme('İt', it);
        function it() { if (mesgul || bitti) return; mesgul = true; S.dugme(null); kol.tut.goster(false); if (S._bas === S.t && cekim() > .93) S.yuru(kol.k, hedef(), 1000, kol.koy, git); else git(); }
        function hedef() { return S.sinir((G.xk - Math.sqrt(Math.pow(AGIR * G.hb / .84, 2) - G.hb * G.hb) - G.x0) / (G.x1 - G.x0), 0, 1); }
        function git() { hal = cekim() < 1 ? 'cik' : 'kay'; R.kos = true; R.t = 0; S._yol = S.t + 1.4; }
        G.bak = function (dt) {
          if (!hal) return; R.t += dt; var L = boyu();
          if (hal === 'cik') { R.s += G.hb * (1.5 + 1.9 * (1 - cekim())) * dt; if (R.s >= L + G.hb * .75) { hal = null; bitti = R.bitti = true; R.kos = false; S.sonra(350, function () { S.de('Az kuvvet, uzun yol: Palanga da rampa da böyle çalışır.', 'Rampaya eğik düzlem, işi kolaylaştıran araçlara basit makine denir.'); S.devam(); }); } return; }
          var T = 1.5; R.s = Math.sin(Math.min(1, R.t / T) * Math.PI) * L * .13; if (R.t >= T) { R.s = 0; hal = null; R.kos = false; mesgul = false; S.de('Fıçı geri yuvarlandı.', 'Kızıl ok maviden kısa olsun: Rampayı uzat.'); kol.tut.goster(true); S.dugme('İt', it); }
        };
        this.ileri = function () { return true; };                 // düğme görünürken kumanda onu basar, rampayı da kendisi uzatır
      } },
    /* 5. Son soru */
    { son: true, gir: function () { sifirla('dag'); yerles(); S.de('Dağ yolu neden dümdüz değil de kıvrıla kıvrıla çıkar?', 'Yanındakiyle konuş.'); S.bitir({}); } }
  ];
  S.kur({ sutun: true, kagit: KAGIT, altyazi: INK, yazi: INK, odak: INK, yerles: yerles, ciz: ciz, adimlar: adimlar });
  window.__D = { G: G, D: function () { return D; }, P: function () { return P; }, R: function () { return R; }, kol: function () { return kol; }, sistem: sistem, cekim: cekim, boyu: boyu, insan: insan, kova: kova, ip: ip, tas: tas, teker: teker, kedi: kediCiz, balik: balik, askilar: askilar, tip: COCUK };
})();

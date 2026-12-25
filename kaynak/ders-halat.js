// başlık: Halat hangi yana gider?
// araç
(function () {
  'use strict';
  var KAGIT = '#F9D976', INK = '#3B2A10', TUT = '#FF7033', CIM = '#A9CB74', YOL = '#C6E095', MAVI = '#2F6FB5', KIZIL = '#B93B57', HALAT = '#FFF4DC', BURGU = '#B58A4E', TAHTA = '#A9713F', ARABA = '#5B9BD5', TEKER = '#F3E3B4', KEDI = '#85779B', KEDI2 = '#6B5E82', BEYAZ = '#FFFFFF';
  var G = {}, sahne = 'yaris', C = [], araba = { ox: 0, v: 0, don: 0 }, uyku = 1, hizli = 0, ok = { k: 0, t: 0, L: 0, R: 0 }, tahmin = null, yaris = null, sayac = 0;

  /* ---- Fizik: herkes aynı güçte çeker (büyük çocuk iki katı). Arabayı artan kuvvet yürütür: a = F / m, yarışta sürtünme yok.
     Dizme adımlarında tekerler biraz sürtünür: araba çabucak, artan kuvvetle orantılı bir sürate varır, kuvvet kalmayınca durur. ---- */
  var TIP = [
    { tip: 'kivir', ust: '#3F8F8A', ten: '#B97B4E', sac: '#23180F', alt: '#4B4A78' }, { tip: 'uzun', ust: '#B93B57', sac: '#5A3420', alt: '#3E5C8A' }, { tip: 'topuz', ust: '#7259B8', sac: '#2E211B', alt: '#3F6F63' },
    { ust: '#3D78B8', sac: '#7A4A22', alt: '#5C4A3A' }, { tip: 'kivir', ust: '#5E9A4B', sac: '#8A4B22', alt: '#4B4A78' }, { tip: 'uzun', ust: '#8A4E8C', ten: '#C98F62', sac: '#1F1712', alt: '#3E5C8A' }];
  var UST = [{ ust: '#2F6E8E', sac: '#2E211B', alt: '#4A3B57' }, { tip: 'uzun', ust: '#A33F6F', sac: '#6A3A1C', alt: '#2F4A6B', ten: '#C98F62' }];
  function yerel(e, X, Y) { return [X * Math.cos(e) - Y * Math.sin(e), X * Math.sin(e) + Y * Math.cos(e)]; }       // yatık gövdede eli ve ayağı istenen yere koyar

  /* ---- çizim ---- */
  function kedi(g, x, y, b, u) {                                  // u: 1 uyuyor, 0 uyanık
    var w = Math.max(2.4, b * .045), bas = [x - b * .27, y - b * S.ara(.62, .3, u)]; g.lineJoin = g.lineCap = 'round';
    S.oval(g, x + b * .08, y - b * .2, b * .46, b * .31, 0, KEDI, INK, w); g.strokeStyle = KEDI2; g.lineWidth = w * 1.4; [[.16, -.46], [.31, -.42], [.43, -.33]].forEach(function (k) { g.beginPath(); g.moveTo(x + b * k[0], y + b * k[1]); g.lineTo(x + b * (k[0] - .03), y + b * (k[1] + .13)); g.stroke(); });
    [-1, 1].forEach(function (s) { S.sekil(g, [[bas[0] + s * b * .19, bas[1] - b * .06], [bas[0] + s * b * .19, bas[1] - b * .31], [bas[0] + s * b * .03, bas[1] - b * .18]], KEDI, INK, w); });
    S.oval(g, bas[0], bas[1], b * .225, b * .195, 0, KEDI, INK, w); g.strokeStyle = INK; g.lineWidth = w;
    [-.095, .095].forEach(function (d) { if (u > .5) { g.beginPath(); g.arc(bas[0] + d * b, bas[1] - b * .035, b * .05, .25, Math.PI - .25); g.stroke(); } else { S.daire(g, bas[0] + d * b, bas[1] - b * .02, b * .062, BEYAZ, INK, w * .8); S.daire(g, bas[0] + d * b, bas[1] - b * .02, b * .028, INK); } });
    S.sekil(g, [[bas[0] - b * .028, bas[1] + b * .055], [bas[0] + b * .028, bas[1] + b * .055], [bas[0], bas[1] + b * .085]], '#E9A3AC', INK, w * .5);
  }
  function arabaCiz(g, x, y, B, u, don) {
    var w = Math.max(2.6, B * .024); kedi(g, x, y - B * .4, B * .6, u);
    S.sekil(g, [[x - B * .37, y - B * .45], [x + B * .37, y - B * .45], [x + B * .31, y - B * .15], [x - B * .31, y - B * .15]], ARABA, INK, w); g.strokeStyle = INK; g.lineWidth = w * .7; g.beginPath(); g.moveTo(x - B * .35, y - B * .36); g.lineTo(x + B * .35, y - B * .36); g.stroke();
    [-.2, .2].forEach(function (k) { S.daire(g, x + B * k, y - B * .115, B * .115, TEKER, INK, w * 1.2); g.save(); g.translate(x + B * k, y - B * .115); g.rotate(don); g.beginPath(); for (var i = 0; i < 3; i++) { var a = i * Math.PI / 3; g.moveTo(-Math.cos(a) * B * .1, -Math.sin(a) * B * .1); g.lineTo(Math.cos(a) * B * .1, Math.sin(a) * B * .1); } g.lineWidth = w * .7; g.strokeStyle = INK; g.stroke(); g.restore(); S.daire(g, x + B * k, y - B * .115, B * .03, INK); });
    [-1, 1].forEach(function (s) { S.daire(g, x + s * B * .385, y - B * .33, B * .03, null, INK, w); });
  }
  // Çeken çocuk: yön = 1 arabaya sağa bakar (sol takım), -1 sola bakar. c.k: ne kadar çekiyor (0 durur, 1 asılır)
  function cocukCiz(g, c, x, y, B, yon, k, faz, yuru) {
    var b = B * c.boy, e = -.24 * k, H = .5 / c.boy, o = {}, a; for (a in c.tip) o[a] = c.tip[a];
    if (c.suruk) { o.el = [[-.26, .84], [.26, .84]]; o.ayak = [[-.09, .02], [.09, .02]]; o.egim = S.az ? 0 : Math.sin(S.t * 7) * .05; }
    else {
      var A = .1 * Math.min(1, Math.abs(yuru)), s = Math.sin(faz), h = Math.cos(faz);
      o.egim = yon * e; o.el = [arada([-.26, .44], yerel(e, .34 / c.boy, H), k), arada([.27, .44], yerel(e, .2 / c.boy, H), k)];
      o.ayak = [arada([-.08, 0], yerel(e, .19 + A * s, Math.max(0, h) * A * .5), k), arada([.08, 0], yerel(e, -.1 - A * s, Math.max(0, -h) * A * .5), k)];
    }
    o.ink = INK; o.yon = yon; o.bak = [k * .9, 0]; o.agiz = k > .5 ? .25 : 1; S.cocuk(g, x, y, b, o);
  }
  function arada(a, b, k) { return [S.ara(a[0], b[0], k), S.ara(a[1], b[1], k)]; }
  function ip(g, N, k, w) {                                       // halat: krem rengi, burgu çizgili; burgular arabayla birlikte gider
    [[k + w * 1.7, INK], [k, HALAT]].forEach(function (c) { g.strokeStyle = c[1]; g.lineWidth = c[0]; g.lineCap = g.lineJoin = 'round'; g.beginPath(); N.forEach(function (p, i) { g[i ? 'lineTo' : 'moveTo'](p[0], p[1]); }); g.stroke(); });
    var ad = k * 1.2, kal = ad * .6; g.strokeStyle = BURGU; g.lineWidth = Math.max(1.3, k * .22); g.beginPath();
    for (var i = 1; i < N.length; i++) { var a = N[i - 1], X = N[i][0] - a[0], Y = N[i][1] - a[1], L = Math.hypot(X, Y) || 1, u = X / L * k, v = Y / L * k; for (; kal < L; kal += ad) { var x = a[0] + X * kal / L, y = a[1] + Y * kal / L; g.moveTo(x - .26 * u + .3 * v, y - .26 * v - .3 * u); g.lineTo(x + .26 * u - .3 * v, y + .26 * v + .3 * u); } kal -= L; }
    g.stroke();
  }
  function egri(L, n) { var N = [L[0]], i, j; for (i = 1; i < L.length; i += 3) for (j = 1; j <= n; j++) { var q = j / n, r = 1 - q; N.push([0, 1].map(function (m) { return r * r * r * L[i - 1][m] + 3 * r * r * q * L[i][m] + 3 * r * q * q * L[i + 1][m] + q * q * q * L[i + 2][m]; })); } return N; }
  // Bir takım: s = -1 sol, 1 sağ. L: [{c, x, y}] arabaya yakından uzağa. Halat gövdelerin arkasından geçer, yumruklar üstünü kavrar
  function takim(g, L, s, ax, y, B, faz, yuru, canli) {
    var w = Math.max(2.6, B * .024), k = Math.max(5, B * .062), n = function (a, b) { return [ax + s * B * a, y - B * b]; };
    if (!L.length) { if (canli) ip(g, egri([n(.4, .33), n(.7, .3), n(.62, -.02), n(.95, -.01), n(1.2, 0), n(1.3, -.07), n(1.62, -.02)], 10), k, w); return; }   // boş uç yerde durur: çocuk buraya konacak
    var yh = y - B * .5, uc = L.reduce(function (m, q) { return q.c.k > .5 && s * (q.x - m) > 0 ? q.x : m; }, ax);
    if (uc !== ax) { var yk = L.filter(function (q) { return q.c.k > .5; }).reduce(function (m, q) { return s * (q.x - m) < 0 ? q.x : m; }, uc), e = function (a, b) { return [uc + s * B * a, yh + B * b]; }; ip(g, [n(.4, .33), [yk - s * B * .37, yh]].concat(egri([e(.3, 0), e(.46, 0), e(.47, .1), e(.47, .32)], 8)), k, w); }
    L.slice().sort(function (p, q) { return s * (q.x - p.x); }).forEach(function (q) { if (canli && !q.c.sabit) S.oval(g, q.x, q.y - 1, B * .3, B * .075, 0, TUT, INK, w * .7); cocukCiz(g, q.c, q.x, q.y, B, -s, q.c.k, faz, yuru); });
    if (uc !== ax) L.forEach(function (q) { if (q.c.k > .5) [.34, .2].forEach(function (h) { S.daire(g, q.x - s * h * B, yh, B * .055, q.c.tip.ten || '#E9B48C', INK, w * .85); }); });
  }
  // Oklar: her birim çekiş bir ok. k ilerledikçe karşılıklı çiftler ortada birbirini siler, artanlar ortaya kayar
  function oklar(g, x, y, u, L, R, k, gor) {
    var p = Math.min(L, R), w = u * .15, i; g.globalAlpha = gor;
    [[L, -1, MAVI], [R, 1, KIZIL]].forEach(function (m) { for (i = 0; i < m[0]; i++) { var s = m[1], a, b; if (i < p) { a = i * u * (1 - k); b = (i + 1) * u * (1 - k); if (k > .97) continue; } else { a = (i - p * k) * u; b = a + u; } var ince = i < p ? 1 - k * .6 : 1 + k * .35; if ((b - a) > 6) S.ok(g, x + s * (a + u * .08), y, x + s * (b - u * .02), y, m[2], Math.max(3, w * ince)); } });
    if (L === R && L && k > .97) { S.daire(g, x, y, u * .42, KAGIT, INK, Math.max(2.4, u * .06)); S.yaz(g, '0', x, y + u * .02, Math.max(15, u * .5), 'center', INK); } else S.daire(g, x, y, w * .75, INK); g.globalAlpha = 1;
  }
  function cimen(g, ys, B) {                                      // çayır ve üstünde açık renk şeritler
    var y0 = ys[0] - B * .3; g.fillStyle = KAGIT; g.fillRect(0, 0, S.w, S.h); g.fillStyle = CIM; g.beginPath(); g.moveTo(0, S.h); g.lineTo(0, y0); g.quadraticCurveTo(S.w * .3, y0 - B * .16, S.w * .6, y0); g.quadraticCurveTo(S.w * .82, y0 + B * .1, S.w, y0 - B * .03); g.lineTo(S.w, S.h); g.closePath(); g.fill();
    ys.forEach(function (y) { g.fillStyle = YOL; g.fillRect(0, y - B * .1, S.w, B * .24); });
  }

  /* ---- 1. adım: iki şeritte yarış ---- */
  var UCLER = [{ sol: [0, 1, 3], sag: [2, 4] }, { sol: [5], sag: [] }].map(function (o) { var y = function (i) { return { tip: TIP[i], boy: 1, k: 1, sabit: true }; }; return { sol: o.sol.map(y), sag: o.sag.map(y) }; });
  function bitis(g, x, ys, B) {                                   // şeritleri kesen damalı bitiş çizgisi
    var q = B * .06; ys.forEach(function (y) { for (var i = 0; i < 4; i++) for (var j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? INK : '#EFF5DA'; g.fillRect(x + (j - 1) * q, y - B * .1 + i * q, q, q); } }); g.setLineDash([3, 10]); g.strokeStyle = INK; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, ys[0] - B * 1.2); g.lineTo(x, ys[ys.length - 1] + B * .1); g.stroke(); g.setLineDash([]);
  }
  function yarisSahne(g, dt) {
    var B = G.B1, Y = yaris;
    if (Y.kos) { if (Y.x < Y.D) { Y.v += 2 * Y.D / (Y.T * Y.T) * dt; Y.x = Math.min(Y.D, Y.x + Y.v * dt); if (Y.x >= Y.D && !Y.bitti) { Y.bitti = true; if (Y.is) S.sonra(500, Y.is); } } else { Y.v *= Math.max(0, 1 - dt * 9); Y.x += Y.v * dt; } }
    if (Y.bitti) { Y.o += dt; ok.k = S.yumusak((Y.o - 1.1) / .7); }
    var ox = Y.x * G.DP, faz = ox / (B * .16); cimen(g, G.ya, B);
    bitis(g, G.xf, G.ya, B);
    if (tahmin === 2) S.pankart(g, G.xf - B * .1, G.ya[0] + B * .72, B * .62, S.esit(INK), INK, -1);
    G.ya.forEach(function (y, i) {
      var ax = G.x0 - ox, L = UCLER[i]; if (tahmin === i) S.bayrak(g, ax + B * .335, y - B * .3, B * .78, 1, INK); arabaCiz(g, ax, y, B, 1, -ox / (B * .115));   // bayrak, önce varacağını sandığı arabada; onunla gider
      [[L.sol, -1], [L.sag, 1]].forEach(function (t) { takim(g, t[0].map(function (c, k) { return { c: c, x: ax + t[1] * B * (.86 + k * G.sik1), y: y }; }), t[1], ax, y, B, faz + 1, Y.kos && Y.v > 4 / G.DP ? 1 : 0, false); });
      if (Y.bitti) oklar(g, ax, y - B * 1.22, B * .4, i ? 1 : 3, i ? 0 : 2, ok.k, Math.min(1, Y.o * 2.4));
    });
  }

  /* ---- 2., 3. ve 4. adım: çocukları halata diz ---- */
  function takimlar() { var o = { sol: [], sag: [] }; C.forEach(function (c) { if (c.yan && !c.suruk) o[c.yan < 0 ? 'sol' : 'sag'].push(c); }); ['sol', 'sag'].forEach(function (k) { o[k].sort(function (a, b) { return a.sira - b.sira; }); }); return o; }
  function hedefler() {
    var T = takimlar(), B = G.B; [['sol', -1], ['sag', 1]].forEach(function (m) { var L = T[m[0]], x = .86 * B, bos = (m[1] < 0 ? G.cx : S.w - G.cx) - G.R - B * .5 - x, top = 0; L.forEach(function (c, i) { if (i) top += (c.boy + L[i - 1].boy) / 2; }); var a = Math.min(G.sik, bos / Math.max(1, top)); L.forEach(function (c, i) { if (i) x += a * (c.boy + L[i - 1].boy) / 2; c.hx = m[1] * x; c.hy = G.y1; }); });
    var n = C.filter(function (c) { return !c.sabit; }), ara = G.bara / Math.max(1, n.length - 1); n.forEach(function (c, i) { if (!c.yan) { c.hx = G.bx + (i - (n.length - 1) / 2) * Math.min(ara, B * .95); c.hy = G.y2; } });
  }
  function say() { var L = 0, R = 0, s = 0; C.forEach(function (c) { if (c.suruk) return; if (c.yan < 0) L += c.kuv; if (c.yan > 0) R += c.kuv; if (c.yan && !c.sabit) s++; }); return { L: L, R: s ? R : 0, var: s }; }
  function degisti() { var n = say(); if (n.L !== ok.L || n.R !== ok.R) { ok.L = n.L; ok.R = n.R; ok.k = 0; ok.t = 0; G.sure = 0; } hedefler(); }
  function koy(c, yan) { if (c.yan !== yan) { c.yan = yan; c.sira = ++sayac; } c.suruk = false; degisti(); }
  function gonder(c, yan) { if (!c) return; var x0 = c.x, y0 = c.y, x1 = G.cx + araba.ox + yan * G.B * 1.7; c.suruk = true; degisti(); S.yuru(0, 1, 800, function (u) { c.x = S.ara(x0, x1, u); c.y = S.ara(y0, G.y1, u) - Math.sin(u * Math.PI) * G.B * .3; }, function () { koy(c, yan); }); S._yol = S.t + 2.1; }
  function cekSahne(g, dt) {
    var B = G.B, F = ok.R - ok.L, V = G.R / 2.1; araba.v += ((G.dur ? 0 : F * V) - araba.v) * Math.min(1, dt / .3); var o0 = araba.ox; araba.ox = S.sinir(araba.ox + araba.v * dt, -G.R, G.R); if (G.geri) araba.ox += (0 - araba.ox) * Math.min(1, dt * 4); araba.don += (araba.ox - o0) / (B * .115); if (Math.abs(araba.ox) >= G.R) araba.v = 0;
    var gercek = (araba.ox - o0) / Math.max(dt, .001); hizli = Math.abs(gercek) > V * 1.5 ? hizli + dt : Math.max(0, hizli - dt * .5); uyku += ((hizli > .22 ? 0 : 1) - uyku) * Math.min(1, dt * (hizli > .22 ? 14 : 2)); hizli = Math.min(hizli, 1);
    ok.t += dt; ok.k = S.yumusak((ok.t - .7) / .55); G.sure = (G.sure || 0) + dt;
    C.forEach(function (c) { var tx = c.yan ? G.cx + araba.ox + c.hx : c.hx, d = Math.hypot(tx - c.x, c.hy - c.y); if (!c.suruk) { var m = Math.min(1, dt * 9); c.yuru = d > 5 ? 1 : 0; if (c.yan && (d < 7 || c.sabit)) { c.x = tx; c.y = c.hy; d = 0; } else { c.x += (tx - c.x) * m; c.y += (c.hy - c.y) * m; } } var cek = c.yan && !c.suruk && d < B * .3 && (!c.sabit || ok.R > 0 || ok.L > 0); c.k += ((cek ? 1 : c.yan && !c.suruk && d < B * .3 ? .55 : 0) - c.k) * Math.min(1, dt * 9); if (c.T && !c.suruk) c.T.yer(c.x, c.y - B * c.boy * .45); });
    if (G.bak) G.bak(dt, F);
    cimen(g, [G.y1], B);
    [-1, 1].forEach(function (s) { var x = G.cx + s * (G.R + B * .4), w = Math.max(3, B * .028); if (G.cizgi && s < 0) bitis(g, x, [G.y1], B); else S.sekil(g, [[x, G.y1 + B * .11], [x + s * B * .24, G.y1 + B * .11], [x + s * B * .24, G.y1 - B * .05]], TAHTA, INK, w); });         // takozlar: araba en çok buraya kadar gider
    var ax = G.cx + araba.ox, T = takimlar(), ver = function (c) { return { c: c, x: c.x, y: c.y }; }, faz = araba.ox / (B * .16) + 1, yu = Math.abs(gercek) > 5 ? 1 : 0;
    arabaCiz(g, ax, G.y1, B, uyku, araba.don); takim(g, T.sol.map(ver), -1, ax, G.y1, B, faz, yu, !G.dur); takim(g, T.sag.map(ver), 1, ax, G.y1, B, faz, yu, !G.dur);
    if (ok.L + ok.R) oklar(g, ax, G.y1 - B * G.okY, G.ok, ok.L, ok.R, ok.k, 1);
    C.forEach(function (c) { if (!c.yan && !c.suruk) { S.oval(g, c.x, c.y - 1, B * .3, B * .075, 0, G.dur ? '#8FB35C' : TUT, INK, Math.max(1.8, B * .017)); cocukCiz(g, c, c.x, c.y, B, 1, c.k, S.t * 9, 0); } });
    C.forEach(function (c) { if (c.suruk) { S.oval(g, c.x, c.y + B * .14, B * .24, B * .06, 0, 'rgba(59,42,16,.2)'); cocukCiz(g, c, c.x, c.y, B, 1, 0, 0, 0); } });
  }
  function ekle(liste, rakip) {                                   // liste: küçük çocuk 0..5, büyük çocuk 10, 11
    C = rakip.map(function (i, k) { return { tip: i > 9 ? UST[i - 10] : TIP[i], boy: i > 9 ? 1.3 : 1, kuv: i > 9 ? 2 : 1, yan: 1, sabit: true, sira: k, k: .55, x: 0, y: 0 }; }); sayac = 9;
    liste.forEach(function (i, k) {
      var c = { tip: i > 9 ? UST[i - 10] : TIP[i], boy: i > 9 ? 1.3 : 1, kuv: i > 9 ? 2 : 1, yan: 0, sira: 0, k: 0, x: 0, y: 0 };
      c.T = S.tut({ ad: (i > 9 ? 'Büyük çocuk ' : 'Çocuk ') + (k + 1), cap: Math.max(56, G.B * .8), basla: function () { c.suruk = true; degisti(); }, cek: function (x, y) { c.x = S.sinir(x, 14, S.w - 14); c.y = S.sinir(y + G.B * c.boy * .45, G.B, S.h - 4); c.T.yer(c.x, c.y - G.B * c.boy * .45); },
        birak: function () { koy(c, c.y < (G.y1 + G.y2) / 2 + G.B * .12 ? (c.x < G.cx + araba.ox ? -1 : 1) : 0); }, tus: function (dx, dy) { if (dx) koy(c, dx); else if (dy > 0) koy(c, 0); } });
      c.T.davet(k === 0); C.push(c);
    });
    hedefler(); C.forEach(function (c) { c.x = c.yan ? G.cx + c.hx : c.hx; c.y = c.hy; if (c.T) c.T.yer(c.x, c.y - G.B * c.boy * .45); });
  }
  // Kumanda: sol yan sağdan 'fark' kadar fazla olana dek çocukları yerleştirir; yanlış duranı önce geri alır
  function siradaki(fark) {
    if (C.some(function (c) { return c.suruk; })) return; var L = 0, R = 0; C.forEach(function (c) { if (c.yan < 0) L += c.kuv; else if (c.yan > 0) R += c.kuv; });
    var y = C.filter(function (c) { return !c.sabit && (c.yan > 0 || (c.yan < 0 && L > R + fark)); })[0]; if (y) { koy(y, 0); return; }
    var b = C.filter(function (c) { return !c.sabit && !c.yan && c.kuv <= R + fark - L; })[0]; if (b) gonder(b, -1);
  }
  function kilitle() { G.dur = true; C.forEach(function (c) { if (c.T) c.T.goster(false); }); }
  function evlerine() { C.forEach(function (c) { if (!c.sabit) c.yan = 0; }); degisti(); }

  /* ---- 5. adım: masadaki kitap ---- */
  function kitapSahne(g) {
    g.fillStyle = KAGIT; g.fillRect(0, 0, S.w, S.h); var d = S.dik, x = S.w * (d ? .5 : .69), y = d ? S.ust + (S.h - S.altta - S.ust) * .52 : S.h * (S.kisa ? .62 : .58), u = d ? S.w * .36 : Math.min(S.w * .185, S.h * .42), w = Math.max(3.4, u * .017), y1 = d ? S.h - S.altta - 8 : S.h * .95;
    g.fillStyle = '#EBC65C'; g.fillRect(0, d ? y1 - 22 : S.h * .87, S.w, S.h); [-.98, .84].forEach(function (k) { S.sekil(g, [[x + k * u, y], [x + (k + .14) * u, y], [x + (k + .12) * u, y1], [x + (k + .02) * u, y1]], '#9C6B42', INK, w); }); S.kart(g, x - 1.12 * u, y - .035 * u, 2.24 * u, .15 * u, 6, '#B98352', INK, w * 1.2);
    // kitap: kapak, sayfalar, sırt
    var L = x - .84 * u, W = .82 * u, H = .235 * u, t = y - .035 * u; S.kart(g, L, t - H, W, H, H * .2, MAVI, INK, w * 1.1); S.kart(g, L + W * .12, t - H * .8, W * .9, H * .6, 3, '#FBF6E6', INK, w * .8); g.strokeStyle = '#C9BE9C'; g.lineWidth = w * .5; [.36, .52, .66].forEach(function (k) { g.beginPath(); g.moveTo(L + W * .16, t - H * k); g.lineTo(L + W * .99, t - H * k); g.stroke(); }); S.kart(g, L, t - H, W * .15, H, H * .2, '#255A94', INK, w * 1.1);
    kedi(g, x + .5 * u, t - .083 * u, .78 * u, 1);
  }

  function ciz(g, dt) { if (sahne === 'kitap') kitapSahne(g); else if (sahne === 'yaris') yarisSahne(g, dt); else cekSahne(g, dt); }
  function yerles() {
    var d = S.dik, k = S.kisa, u, a;
    // yarış
    u = d ? S.ust + 2 : k ? 104 : S.ust - 6; a = S.h - (d ? S.altta + 8 : k ? 72 : 100 * S.sinir(S.b, .9, 1.25)); G.sik1 = d ? .5 : .56; G.B1 = Math.min((a - u) / 2 / 1.6, S.w * (d ? .158 : .088)); G.ya = [u + (a - u) * .5 - G.B1 * .16 - Math.max(0, (a - u) / 2 - G.B1 * 1.6) * .3, a - G.B1 * .16 - Math.max(0, (a - u) / 2 - G.B1 * 1.6) * .3];
    G.xf = d ? G.B1 * 2.2 + 6 - G.B1 * .4 : S.w * .3; G.x0 = d ? S.w - G.B1 * 1.98 : S.w * .76; G.DP = G.x0 - G.xf - G.B1 * .4;
    // dizme
    G.B = d ? Math.min(S.w * .19, (S.h - S.ust - S.altta) / 4.1) : k ? S.h * .185 : Math.min(S.h * .222, S.w * .105); G.cx = S.w * .5; G.R = d ? S.w * .075 : S.w * .1; G.sik = G.B * (d ? .5 : .56); G.ok = Math.min(G.B * .44, S.w * .07); G.okY = 1.42;
    if (d) { var bos = Math.max(0, S.h - S.ust - S.altta - G.B * 4.05); G.y1 = S.ust + G.B * 1.62 + bos * .4; G.y2 = G.y1 + G.B * 2.2 + bos * .22; } else { G.y1 = (k ? 100 : S.ust - 8) + G.B * 1.62; G.y2 = S.h - (k ? 12 : 26 * S.sinir(S.b, .8, 1.3)); }
    G.bx = d ? S.w * .5 : S.w * (k ? .66 : .62); G.bara = d ? S.w - G.B * 1.1 : S.w * .5;
    if (sahne === 'cek' && C.length) { hedefler(); C.forEach(function (c) { c.x = c.yan ? G.cx + araba.ox + c.hx : c.hx; c.y = c.hy; }); }
  }
  function sifirla(s) { sahne = s; C = []; araba = { ox: 0, v: 0, don: 0 }; uyku = 1; hizli = 0; ok = { k: 0, t: 0, L: 0, R: 0 }; tahmin = null; G.bak = null; G.dur = G.geri = G.cizgi = false; G.sure = 0; yaris = { x: 0, v: 0, D: 1, T: 3, kos: false, bitti: false, o: 0, is: null }; }

  var adimlar = [
    /* 1. Tahmin: hangi araba önce varır? */
    { iki: true, gir: function () {
        sifirla('yaris'); var self = this, kalkti = false;
        S.de('Hangi araba çizgiye önce varır?', 'Üstte 3 çocuğa karşı 2, altta tek çocuk. Hepsi aynı güçte.'); S.secenek(['Üstteki', 'Alttaki', 'Aynı anda'], sec);
        function sec(i) { tahmin = i; S.dugmeSayisi(1); S.de('Bayrak tahminini gösteriyor. Bakalım öyle mi?'); S.dugme('Başlat', at); self.ileri = null; }
        function at() { if (kalkti) return; kalkti = true; S.dugme(null); yaris.is = son; yaris.kos = true; S._yol = S.t + yaris.T + 1.2; }
        function son() { S.de(tahmin === 2 ? 'Bildin: Aynı anda vardılar!' : 'Aynı anda vardılar!', '3 çocuğa karşı 2 çocuk, tek çocuk gibi çekti.'); S.devam(); }
        this.ileri = function () { sec(2); };
      } },
    /* 2. Dene: oklar birbirini götürür */
    { gir: function () {
        sifirla('cek'); yerles(); ekle([0, 1, 2, 3, 4], []); var esit = false, fazla = false, bitti = false;
        S.de('Çocukları halatın iki yanına diz, okları izle.', 'Her çocuk aynı güçte çeker.');
        G.bak = function (dt, F) {
          if (bitti || !ok.L || !ok.R || ok.k < 1 || G.sure < 1.9) return;
          if (!F && !esit) { esit = true; if (!fazla) S.de('Eşit çektiler: Oklar birbirini götürdü, araba durdu.', 'Şimdi bir yana fazladan çocuk koy.'); }
          if (F && !fazla) { fazla = true; if (!esit) S.de('Karşılıklı oklar silindi, artan ok arabayı çekti.', 'Şimdi iki yanı eşitle.'); }
          if (esit && fazla) { bitti = true; S.de('Karşılıklı oklar birbirini götürüyor.', 'Arabayı artan ok çekiyor.'); S.devam(); }
        };
        this.ileri = function () { if (bitti) return true; var b = C.filter(function (c) { return !c.yan && !c.suruk; }), f = ok.L > ok.R ? 1 : -1; if (b.length) gonder(b[0], f); else koy(C.filter(function (c) { return c.yan === -f; })[0], 0); return true; };
      } },
    /* 3. Görev: kediyi uyandırma */
    { gir: function () {
        sifirla('cek'); G.cizgi = true; yerles(); ekle([10, 11, 0, 5], [1, 3, 2]); var bitti = false, kalkti = false, son = '';
        S.de('Kediyi uyandırmadan arabayı çizgiye götür.', 'Geriye tek ok kalsın. Büyük çocuk iki ok çeker.');
        function soyle(k, a, b) { if (son !== k) { son = k; S.de(a, b); } }
        G.bak = function (dt, F) {
          if (bitti || kalkti || !ok.L) return;
          if (hizli > .22 && F < -1) { kalkti = true; soyle('uyandi', 'Kedi uyandı! Çok hızlı çektiler.', 'Geriye yalnız bir ok kalsın.'); S.sonra(1700, function () { evlerine(); G.geri = true; S.sonra(1000, function () { G.geri = false; kalkti = false; }); }); return; }
          if (F === -1 && araba.ox <= -G.R + 1) { bitti = true; kilitle(); S.de('Kedi uyanmadı! Dörde karşı üç: Geriye tek ok kaldı.'); S.devam(); return; }
          if (G.sure > 1.7) { if (F > 0) soyle('sag', 'Araba sağa gidiyor. Daha çok çeken gerek.', 'Büyük çocuk iki ok çeker.'); else if (!F) soyle('esit', 'Eşit çekiyorlar, araba durdu.', 'Sola bir ok fazla gerek.'); }
        };
        this.ileri = function () { if (!bitti && !kalkti) siradaki(1); return true; };
      } },
    /* 4. Adını koy: bileşke kuvvet */
    { gir: function () {
        sifirla('cek'); yerles(); ekle([10, 4, 1, 0], [11, 2]); var bitti = false, bk = 0;
        S.de('Artan bu kuvvete bileşke kuvvet denir.', 'Şimdi onu sıfırla: Arabayı durdur.');
        G.bak = function (dt, F) { if (bitti) return; bk = ok.L && !F && ok.k >= 1 && Math.abs(araba.v) < 2 ? bk + dt : 0; if (bk > .7) { bitti = true; kilitle(); S.de('Bileşke sıfır: Kuvvetler dengelendi.', 'Herkes çekiyor ama araba kıpırdamıyor.'); S.devam(); } };
        this.ileri = function () { if (!bitti) siradaki(0); return true; };
      } },
    /* 5. Son soru */
    { son: true, gir: function () {
        sifirla('kitap'); S.de('Masada duran kitaba hiç kuvvet etki etmiyor mu?', 'Yanındakiyle konuş. İpucu: Masayı çeksek ne olur?');
        S.bitir({ devam: [{ ad: 'Halat çekme oyunu', baslik: 'PhET: Kuvvet ve Hareket, Temel', phet: 'https://phet.colorado.edu/sims/html/forces-and-motion-basics/latest/forces-and-motion-basics_tr.html?screens=1' }] });
      } }
  ];
  S.kur({ kagit: KAGIT, altyazi: INK, yazi: INK, odak: INK, yerles: yerles, ciz: ciz, adimlar: adimlar });
  window.__D = { G: G, C: function () { return C; }, ok: function () { return ok; }, araba: function () { return araba; }, yaris: function () { return yaris; }, uyku: function () { return uyku; }, koy: function (i, yan) { koy(C.filter(function (c) { return !c.sabit; })[i], yan); } };
})();

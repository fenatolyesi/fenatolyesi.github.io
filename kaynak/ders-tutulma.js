// başlık: Güneş gündüz vakti neden kararır?
// araç
(function () {
  'use strict';
  var GECE = '#101733', INK = '#060A1C', TUT = '#FF7033', AK = '#F4F7FF', SARI = '#FFD25E', UZAY = '#22316B', GOLGE = '#090D25', YOL = '#7485C6', DENIZ = '#3E8FD0', KARA = '#8CCB9B', AYDIN = '#F4EFE0', KARANLIK = '#46528C', KIZIL = '#A23A48', YILDIZ = '#8F9DD6';
  var TAU = Math.PI * 2, RAD = Math.PI / 180, G = {}, sahne = 'gok', tahmin = null, kol = null, topuz = null, yildiz = [], r0 = S.rasgele(23), i;
  for (i = 0; i < 90; i++) yildiz.push([r0(), r0(), .7 + (i % 5) * .32, r0() * 6]);
  var norm = function (a) { a %= TAU; return a < 0 ? a + TAU : a; }, fark = function (a, b) { var d = norm(a - b); return d > Math.PI ? d - TAU : d; };

  /* ---- Güneş ile Ay gökte. Güneş'in yarıçapı 1, Ay'ınki k, merkezleri arası d ---- */
  function ortuk(d, k) {                                          // Güneş yuvarlağının örtülen oranı (iki çemberin kesişimi)
    if (d >= 1 + k) return 0; if (k >= 1 && d <= k - 1) return 1; if (k < 1 && d <= 1 - k) return k * k;
    var a = Math.acos((d * d + 1 - k * k) / (2 * d)), b = Math.acos((d * d + k * k - 1) / (2 * d * k)); return (a + k * k * b - .5 * Math.sqrt((1 + k - d) * (d + 1 - k) * (d - 1 + k) * (d + 1 + k))) / Math.PI;
  }
  function isik(v) { return v > 0 ? Math.pow(v, .3) : 0; }         // gözün algıladığı aydınlık, kalan ışığa göre: gök ancak son anlarda kararır
  var GN = [11, 17, 48], GD = [42, 114, 180], GK = [6, 10, 28];
  function gokRengi(p, koyu) { p = S.sinir(p, 0, 1); koyu = koyu || 0; return 'rgb(' + [0, 1, 2].map(function (i) { return Math.round(S.ara(S.ara(GN[i], GD[i], p), GK[i], koyu)); }).join(',') + ')'; }

  /* taç küre bir kez çizilir, her yerde bu resim kullanılır: yarıçapı 150, tuval 1000 */
  var TAC = (function () {
    var n = 1000, R = 150, c = document.createElement('canvas'), r = S.rasgele(41), g, i, a, e; c.width = c.height = n; g = c.getContext('2d'); g.translate(n / 2, n / 2); g.rotate(-.34);
    var h = g.createRadialGradient(0, 0, R * .96, 0, 0, R * 2.7); h.addColorStop(0, 'rgba(255,255,255,.95)'); h.addColorStop(.05, 'rgba(240,246,255,.62)'); h.addColorStop(.2, 'rgba(214,228,255,.25)'); h.addColorStop(.5, 'rgba(190,210,255,.08)'); h.addColorStop(1, 'rgba(180,200,255,0)'); S.daire(g, 0, 0, R * 2.7, h);
    var KOL = [[.08, .3, 2.1], [-.5, .2, 1.35], [.62, .2, 1.05], [3.05, .32, 2.2], [3.66, .2, 1.4], [2.48, .2, 1]];
    g.globalCompositeOperation = 'lighter';
    for (i = 0; i < 1500; i++) {                                  // ekvator çevresinde uzun demetler, kutuplarda kısa ince tüyler
      a = r() * TAU; e = 0; KOL.forEach(function (k) { var d = fark(a, k[0]); e += k[2] * Math.exp(-d * d / (2 * k[1] * k[1])); }); var L = R * (1.18 + .34 * r() + e * Math.pow(r(), .7)), w = R * (.008 + .022 * r()), al = .05 + .1 * r(), eg = (r() - .5) * R * .16, q = g.createLinearGradient(R * .95, 0, L, 0);
      q.addColorStop(0, 'rgba(236,243,255,' + al + ')'); q.addColorStop(.4, 'rgba(216,229,255,' + al * .5 + ')'); q.addColorStop(1, 'rgba(196,212,255,0)'); g.save(); g.rotate(a); g.fillStyle = q; g.beginPath(); g.moveTo(R * .95, -w); g.quadraticCurveTo(R + (L - R) * .4, -w * .8 + eg * .3, L, eg); g.quadraticCurveTo(R + (L - R) * .4, w * .8 + eg * .3, R * .95, w); g.closePath(); g.fill(); g.restore();
    }
    return c;
  })();
  var TACLAR = {};
  function tac(R) {                                                // istenen boyda hazır taç küre: her karede yeniden ölçeklenmesin
    var o = Math.min(2, window.devicePixelRatio || 1), n = Math.max(8, Math.round(R * 20 / 3 * o)), c = TACLAR[n]; if (!c) { if (Object.keys(TACLAR).length > 5) TACLAR = {}; c = TACLAR[n] = document.createElement('canvas'); c.width = c.height = n; c.getContext('2d').drawImage(TAC, 0, 0, n, n); } return { c: c, b: n / o };
  }
  function gunesAy(g, x, y, R, dx, dy, k, saydam) {               // dx, dy: Ay'ın Güneş'e göre yeri (Güneş yarıçapı cinsinden)
    var d = Math.hypot(dx, dy), v = 1 - ortuk(d, k), p = isik(v), c = k >= 1 ? S.yumusak((.011 - v) / .011) : 0, mx = x + dx * R, my = y + dy * R, h, t = S.az ? 0 : S.t, i;
    if (v > 0) { h = g.createRadialGradient(x, y, R * .9, x, y, R * (1.5 + 1.5 * p)); h.addColorStop(0, 'rgba(255,236,166,' + .8 * p + ')'); h.addColorStop(.16, 'rgba(255,236,166,' + .42 * p + ')'); h.addColorStop(.45, 'rgba(255,238,180,' + .14 * p + ')'); h.addColorStop(1, 'rgba(255,240,190,0)'); S.daire(g, x, y, R * (1.5 + 1.5 * p), h); }
    if (c > .01) { var T = tac(R); g.save(); g.globalAlpha *= c * (.96 + .04 * Math.sin(t * 1.1)); g.drawImage(T.c, Math.round(x - T.b / 2), Math.round(y - T.b / 2), T.b, T.b); g.restore(); }
    if (v > 0) S.daire(g, x, y, R, '#FFDF70');
    if (c > .3) { g.save(); g.globalAlpha *= S.yumusak((c - .3) / .5); S.daire(g, x, y, R * 1.01, null, '#F27BA6', Math.max(1.4, R * .035)); [[-.5, .09], [.32, .06], [2.3, .1], [4.05, .07]].forEach(function (q) { S.daire(g, x + Math.cos(q[0]) * R * (k + .01), y + Math.sin(q[0]) * R * (k + .01), R * q[1], '#F27BA6'); }); g.restore(); }      // renk küre ve fışkırmalar
    if (d < 1 + k || !saydam) S.daire(g, mx, my, R * k, gokRengi(p, S.ara(.95, .4, p))); else { g.save(); g.globalAlpha *= .5; S.daire(g, mx, my, R * k, INK); g.restore(); }
    if (v > 0 && v < .022 && k >= 1) {                              // elmas yüzük: Güneş'ten görünen son parça
      var e = S.yumusak((.022 - v) / .017) * Math.min(1, v / .0007), ux = -dx / (d || 1), uy = -dy / (d || 1), ex = x + ux * R, ey = y + uy * R, q = R * (.42 + 9 * Math.sqrt(v)); g.save(); g.globalAlpha *= e;
      h = g.createRadialGradient(ex, ey, 0, ex, ey, q); h.addColorStop(0, 'rgba(255,255,255,1)'); h.addColorStop(.2, 'rgba(255,255,255,.95)'); h.addColorStop(.42, 'rgba(236,243,255,.42)'); h.addColorStop(1, 'rgba(220,232,255,0)'); S.daire(g, ex, ey, q, h);
      g.fillStyle = 'rgba(255,255,255,.92)'; for (i = 0; i < 4; i++) { g.save(); g.translate(ex, ey); g.rotate(i * Math.PI / 4 + .12); var u = R * (i % 2 ? .62 : 1.35) * (.7 + 4 * Math.sqrt(v)), w = R * .035; g.beginPath(); g.moveTo(-u, 0); g.quadraticCurveTo(0, -w * .4, 0, -w); g.quadraticCurveTo(0, -w * .4, u, 0); g.quadraticCurveTo(0, w * .4, 0, w); g.quadraticCurveTo(0, w * .4, -u, 0); g.fill(); g.restore(); } g.restore();
    }
    return p;
  }
  function yildizlar(g, al, bos) { if (al <= .01) return; g.save(); g.globalAlpha *= al; yildiz.forEach(function (z, i) { var x = z[0] * S.w, y = z[1] * S.h; if (bos(x, y)) return; S.daire(g, x, y, z[2] * (i % 17 === 0 ? 1.9 : 1), i % 17 === 0 ? AK : YILDIZ); }); g.restore(); }

  /* ---- 1. adım: kasaba. Gündüz ve gece hâli iki ayrı tuvalde durur, ışığa göre biri ötekine geçer ---- */
  var KAS = null;
  function kasabaKur() {
    var q = G.q, Y = G.yer, ust = Math.max(0, Math.floor(Y - 215 * q)), o = Math.min(2, window.devicePixelRatio || 1), c = document.createElement('canvas'), g, pen = [], X = function (x) { return G.kx + (x - 560) * q; }, w = Math.max(2.4, 3.4 * q);
    c.width = Math.ceil(S.w * o); c.height = Math.ceil((S.h - ust) * o); g = c.getContext('2d'); g.scale(o, o); g.translate(0, -ust); g.lineJoin = g.lineCap = 'round';
    g.fillStyle = '#4E93A0'; g.beginPath(); g.moveTo(0, S.h); g.lineTo(0, Y - 62 * q); g.bezierCurveTo(S.w * .16, Y - 128 * q, S.w * .28, Y - 20 * q, S.w * .46, Y - 66 * q); g.bezierCurveTo(S.w * .62, Y - 118 * q, S.w * .78, Y - 30 * q, S.w, Y - 96 * q); g.lineTo(S.w, S.h); g.fill();
    function pencere(x, y, a, b, es) { S.kart(g, x, y, a, b, 2 * q, '#5E86A8', INK, w * .7); pen.push([x, y, a, b, es]); }
    function ev(x, en, boy, cati, duvar, renk, sut, sat, duz) {
      var x0 = X(x), W = en * q, H = boy * q, i, j, a = 12.5 * q, b = 15 * q; g.beginPath(); g.rect(x0, Y - H, W, H + 14 * q); g.fillStyle = duvar; g.fill(); g.strokeStyle = INK; g.lineWidth = w; g.stroke();
      if (duz) S.kart(g, x0 - 5 * q, Y - H - 9 * q, W + 10 * q, 11 * q, 2 * q, renk, INK, w); else S.sekil(g, [[x0 - 8 * q, Y - H], [x0 + W / 2, Y - H - cati * q], [x0 + W + 8 * q, Y - H]], renk, INK, w);
      for (j = 0; j < sat; j++) for (i = 0; i < sut; i++) pencere(x0 + W * (i + .5) / sut - a / 2, Y - H + (15 + j * 28) * q, a, b, .16 + .3 * r1());
    }
    var r1 = S.rasgele(77);
    ev(560, 74, 60, 38, '#F1E3CB', '#8F4660', 2, 1); ev(646, 58, 98, 0, '#CFE0EA', '#4B5F95', 2, 3, 1); ev(714, 90, 64, 44, '#EBC6CB', '#6D4A7C', 2, 1);
    // saat kulesi: öğle vakti
    var kx = X(822), kw = 46 * q, kh = 122 * q; g.beginPath(); g.rect(kx, Y - kh, kw, kh + 14 * q); g.fillStyle = '#EADFC9'; g.fill(); g.strokeStyle = INK; g.lineWidth = w; g.stroke(); S.sekil(g, [[kx - 7 * q, Y - kh], [kx + kw / 2, Y - kh - 44 * q], [kx + kw + 7 * q, Y - kh]], '#8F4660', INK, w); var sx = kx + kw / 2, sy = Y - kh + 24 * q; S.daire(g, sx, sy, 14 * q, '#FFFFFF', INK, w * .8); g.lineWidth = w * .7; g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + 1.2 * q, sy - 7 * q); g.moveTo(sx, sy); g.lineTo(sx - 10.5 * q, sy + 1 * q); g.stroke(); pen.saat = [sx, sy, 14 * q]; pencere(kx + kw / 2 - 6 * q, Y - 58 * q, 12 * q, 18 * q, .3);
    ev(886, 78, 82, 36, '#DCE7C8', '#4F7F7B', 2, 2); ev(976, 94, 60, 46, '#F2E3B0', '#7D4666', 3, 1); ev(1084, 62, 108, 0, '#D9CDEB', '#4B5F95', 2, 3, 1); ev(1160, 84, 66, 40, '#F1E3CB', '#8F4660', 2, 1); ev(1258, 66, 90, 32, '#CFE0EA', '#6D4A7C', 2, 2); ev(1338, 90, 62, 44, '#EBC6CB', '#4F7F7B', 2, 1);
    var on = []; function agac(x, b, y) { var a = X(x), y0 = y || Y + 12 * q; on.push([a - b * .36 * q, y0 - b * 1.18 * q, a + b * .36 * q, y0]); g.strokeStyle = INK; g.lineWidth = w * 3; g.beginPath(); g.moveTo(a, y0); g.lineTo(a, y0 - b * .4 * q); g.stroke(); g.strokeStyle = '#8A6248'; g.lineWidth = w * 1.4; g.stroke(); S.oval(g, a, y0 - b * .72 * q, b * .32 * q, b * .42 * q, 0, '#3C9163', INK, w); }
    agac(545, 74); agac(702, 58); agac(872, 60); agac(1066, 64); agac(1242, 60);
    g.fillStyle = '#4DA06B'; g.strokeStyle = INK; g.lineWidth = w; g.beginPath(); g.moveTo(-20, S.h + 40); g.lineTo(-20, Y - 8 * q); g.bezierCurveTo(S.w * .2, Y - 30 * q, S.w * .4, Y + 14 * q, S.w * .6, Y + 6 * q); g.bezierCurveTo(S.w * .8, Y - 2 * q, S.w * .9, Y + 12 * q, S.w + 20, Y + 2 * q); g.lineTo(S.w + 20, S.h + 40); g.closePath(); g.fill(); g.stroke();
    // iki çocuk, gözlerinde tutulma gözlüğü
    G.cocuk.forEach(function (o, i) {
      S.cocuk(g, o[0], o[1], o[2], { ust: i ? '#F2C14E' : '#D65A7C', alt: i ? '#4A3B7A' : '#2F4A7A', tip: i ? 'uzun' : 'kivir', sac: i ? '#5A3423' : '#23180F', ten: i ? '#E9B48C' : '#C78B5E', bak: [-.7, -1], saskin: G.saskin, el: i ? [[-.27, .44], [.3, .86]] : [[-.3, .84], [.26, .44]], ink: INK });
      var b = o[2], cx = o[0], cy = o[1] - .885 * b; on.push([cx - .36 * b, cy - .22 * b, cx + .36 * b, o[1]]); S.kart(g, cx - .13 * b, cy - .036 * b, .26 * b, .086 * b, .02 * b, '#F4F7FF', INK, Math.max(1.8, b * .016)); [-.064, .064].forEach(function (d) { S.kart(g, cx + d * b - .046 * b, cy - .018 * b, .092 * b, .05 * b, .012 * b, '#20263F'); });
    });
    var n = document.createElement('canvas'), k; n.width = c.width; n.height = c.height; k = n.getContext('2d'); k.drawImage(c, 0, 0); k.globalCompositeOperation = 'source-atop'; k.fillStyle = 'rgba(9,14,42,.78)'; k.fillRect(0, 0, n.width, n.height);
    if (tahmin) {                                                 // bayrak karartmadan sonra çizilir: gece de beyaz bayrak, koyu yazı; yalnız hafifçe mavimsi
      S.pankart(g, G.bx, G.by, G.pan, tahmin, INK, 1); on.push([G.bx, G.by - G.pan, G.bx + g.measureText(tahmin).width + G.pan * .4, G.by - G.pan * .4]);
      var f = document.createElement('canvas'), m; f.width = c.width; f.height = c.height; m = f.getContext('2d'); m.scale(o, o); m.translate(0, -ust); S.pankart(m, G.bx, G.by, G.pan, tahmin, INK, 1);
      m.setTransform(1, 0, 0, 1, 0, 0); m.globalCompositeOperation = 'source-atop'; m.fillStyle = 'rgba(112,142,228,.17)'; m.fillRect(0, 0, f.width, f.height); k.globalCompositeOperation = 'source-over'; k.drawImage(f, 0, 0);
    }
    var st = pen.saat; pen = pen.filter(function (q) { return !on.some(function (k) { return q[0] < k[2] && q[0] + q[2] > k[0] && q[1] < k[3] && q[1] + q[3] > k[1]; }); }); pen.saat = st;
    KAS = { gun: c, gece: n, ust: ust, pen: pen };
  }
  function kasaba(g, p) {
    var n = S.yumusak((1 - p) / .92), h = S.h - KAS.ust; if (n < .995) g.drawImage(KAS.gun, 0, KAS.ust, S.w, h); if (n > .005) { g.globalAlpha = n > .995 ? 1 : n; g.drawImage(KAS.gece, 0, KAS.ust, S.w, h); }
    KAS.pen.forEach(function (q) { var a = S.yumusak((q[4] + .04 - p) / .05); if (a <= 0) return; g.globalAlpha = a; g.fillStyle = SARI; g.fillRect(q[0], q[1], q[2], q[3]); });
    var t = KAS.pen.saat, a = S.yumusak((.4 - p) / .1); if (a > 0) { g.globalAlpha = a; S.daire(g, t[0], t[1], t[2], '#FFF0BF', INK, Math.max(2, 2.7 * G.q)); g.strokeStyle = INK; g.lineWidth = Math.max(1.8, 2.4 * G.q); g.beginPath(); g.moveTo(t[0], t[1]); g.lineTo(t[0] + 1.2 * G.q, t[1] - 7 * G.q); g.moveTo(t[0], t[1]); g.lineTo(t[0] - 10.5 * G.q, t[1] + G.q); g.stroke(); }
    g.globalAlpha = 1;
  }
  var ay = { x: 2.2, y: .5, kilit: false };
  function gokSahne(g, dt) {
    var d = Math.hypot(ay.x, ay.y), K = G.K;
    if (ay.kilit && d > 0) { var hz = d > .15 ? .2 : d > K - 1 ? .07 : .05, y = Math.max(0, d - hz * dt); ay.x *= y / d; ay.y *= y / d; if (y <= K - 1 && !ay.tam) { ay.tam = true; G.saskin = true; kasabaKur(); if (G.tamOldu) G.tamOldu(); } d = y; }
    var v = 1 - ortuk(d, K), p = isik(v), n = S.yumusak((.34 - p) / .3); g.fillStyle = gokRengi(p); g.fillRect(0, 0, S.w, S.h);
    yildizlar(g, n, function (x, y) { return y > G.yer - 60 * G.q || (S.dik ? y < S.ust + 6 : x < S.w * .43 && y < S.h * .56) || y < 58 || Math.hypot(x - G.sx, y - G.sy) < G.rs * 2.1; });
    if (p < .5) { var h = g.createLinearGradient(0, G.yer - 210 * G.q, 0, G.yer - 30 * G.q); h.addColorStop(0, 'rgba(232,170,196,0)'); h.addColorStop(1, 'rgba(236,182,200,' + .42 * S.yumusak((.5 - p) / .45) + ')'); g.fillStyle = h; g.fillRect(0, G.yer - 210 * G.q, S.w, 260 * G.q); }      // tam tutulmada ufkun her yanı alacakaranlık
    gunesAy(g, G.sx, G.sy, G.rs, ay.x, ay.y, K, true); if (!KAS) kasabaKur(); kasaba(g, p);
    if (kol && kol.acik) S.daire(g, G.sx + ay.x * G.rs, G.sy + ay.y * G.rs, G.rs * K + 8, null, TUT, 6);
  }

  /* ---- 2. adım: göz, Ay, Güneş yandan. s: gözden uzaklık, o: eksenden sapma ---- */
  function P(s, o) { return S.dik ? [G.ex - o, G.ey - s] : [G.ex + s, G.ey + o]; }
  function uz(k) { return S.ara(G.D * .76, G.D * .15, k); }
  function gorus() { return G.rm / uz(topuz ? topuz.k : 0) / (G.Rs / G.D); }       // Ay'ın görünen boyu / Güneş'in görünen boyu
  function gozSahne(g) {
    g.fillStyle = GECE; g.fillRect(0, 0, S.w, S.h); yildizlar(g, .8, function (x, y) { return y < S.ust + 4 || Math.hypot(x - G.vx, y - G.vy) < G.rv + 12; });
    var d = uz(topuz ? topuz.k : 0), oran = gorus(), as = Math.asin(G.Rs / G.D), am = Math.asin(G.rm / d), c = P(G.D, 0), m = P(d, 0), w = Math.max(3, 3.6 * S.b), n = 13, i;
    S.daire(g, c[0], c[1], G.Rs * 1.22, 'rgba(255,210,94,.2)');
    for (i = 0; i < n; i++) {                                      // Güneş'in her yerinden göze dümdüz gelen ışık; Ay'a çarpan göze varamaz
      var b = as * .96 * (i / (n - 1) * 2 - 1), C = Math.cos(b), s = Math.sin(b), s0 = G.D * C - Math.sqrt(Math.max(0, G.Rs * G.Rs - G.D * G.D * s * s)), kes = Math.abs(b) < am, s1 = kes ? d * C + Math.sqrt(G.rm * G.rm - d * d * s * s) : 0;
      S.sekil(g, [P(s0 * C, s0 * s), P(s1 * C, s1 * s)], null, SARI, Math.max(2.4, 2.8 * S.b), true);
    }
    S.daire(g, c[0], c[1], G.Rs, SARI, INK, w);
    yarimAy(g, m[0], m[1], G.rm, S.dik ? -Math.PI / 2 : 0, 0);
    if (topuz && topuz.tut.acik) { var r = G.rm + 9; S.daire(g, m[0], m[1], r, null, TUT, 5.5); [-1, 1].forEach(function (q) { S.sekil(g, [P(d + q * (r + 8), 9), P(d + q * (r + 17), 0), P(d + q * (r + 8), -9)], null, TUT, Math.max(4, 4.6 * S.b), true); }); }
    goz(g); pencere(g, G.vx, G.vy, G.rv, function () { return gunesAy(g, G.vx, G.vy, G.rv * .46, 0, 0, oran, false); }, 1 - Math.min(1, oran * oran)); S.yaz(g, 'gözün gördüğü', G.lx, G.ly, G.boy, G.lh, AK);
  }
  function pencere(g, x, y, r, ic, v) { g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.clip(); g.fillStyle = gokRengi(isik(v)); g.fillRect(x - r, y - r, 2 * r, 2 * r); ic(); g.restore(); S.daire(g, x, y, r, null, AK, Math.max(3.4, 4 * S.b)); }
  function goz(g) {
    var r = G.gz, w = Math.max(3, r * .1); g.save(); g.translate(G.ex, G.ey); if (S.dik) g.rotate(-Math.PI / 2); g.translate(-r * 1.02, 0); S.daire(g, 0, 0, r, '#FFFFFF', INK, w);
    g.save(); g.beginPath(); g.arc(0, 0, r, 0, 7); g.clip(); S.oval(g, r * .82, 0, r * .3, r * .56, 0, '#4E86C9', INK, w * .8); S.oval(g, r * .96, 0, r * .16, r * .27, 0, INK); g.restore(); S.daire(g, 0, 0, r, null, INK, w);
    g.beginPath(); g.arc(0, 0, r * 1.05, Math.PI * 1.04, Math.PI * 1.78); g.quadraticCurveTo(r * .1, -r * .72, -r * 1.04, -r * .14); g.closePath(); g.fillStyle = '#E9B48C'; g.fill(); g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = 'round'; g.stroke();
    g.beginPath(); [[1.3, 1.05], [1.45, .98], [1.6, .9]].forEach(function (k) { var a = Math.PI * (k[0] + .14), x = Math.cos(a) * r * 1.05, y = Math.sin(a) * r * 1.05; g.moveTo(x, y); g.lineTo(x + r * .2, y - r * .3); }); g.lineWidth = w * 1.1; g.stroke(); g.restore();
  }

  /* ---- 3. ve 4. adım: uzaydan. Işık sağdan gelir, gölgeler sola uzanır ---- */
  function yarimAy(g, x, y, r, a, kizil) {
    var w = Math.max(2.4, r * .13); S.daire(g, x, y, r, S.karis(KARANLIK, '#5A2333', kizil)); g.beginPath(); g.arc(x, y, r, a - Math.PI / 2, a + Math.PI / 2); g.closePath(); g.fillStyle = S.karis(AYDIN, '#C4525A', kizil); g.fill();
    if (r > 11) { g.save(); g.clip(); g.fillStyle = S.karis('#D5CDB8', '#9F3B49', kizil); [[.42, -.34, .2], [.6, .28, .26], [.16, .5, .15]].forEach(function (k) { var c = Math.cos(a), s = Math.sin(a); S.daire(g, x + (k[0] * c - k[1] * s) * r, y + (k[0] * s + k[1] * c) * r, k[2] * r, g.fillStyle); }); g.restore(); } S.daire(g, x, y, r, null, INK, w);
  }
  function dunya(g, x, y, r) {
    S.daire(g, x, y, r, DENIZ); g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.clip(); g.fillStyle = KARA; [[-.42, -.4, .4, .24, .5], [.38, -.42, .36, .24, -.3], [.1, .1, .2, .14, .2], [-.12, .56, .3, .28, .2], [.62, .3, .24, .26, 0]].forEach(function (k) { g.beginPath(); g.ellipse(x + k[0] * r, y + k[1] * r, k[2] * r, k[3] * r, k[4], 0, 7); g.fill(); });
    g.fillStyle = 'rgba(6,10,28,.66)'; g.fillRect(x - r, y - r, r, 2 * r); g.restore(); S.daire(g, x, y, r, null, INK, Math.max(3, r * .06));
  }
  function gunes(g, x0) {
    var x = S.w + G.gr * .5; S.daire(g, x, G.y, G.gr * 1.18, 'rgba(255,210,94,.2)'); S.daire(g, x, G.y, G.gr, SARI);
    var x1 = S.w - G.gr * .7, a = S.az ? .5 : (S.t * .35) % 1; if (x1 - x0 > 24) for (var i = 0; i < 5; i++) { var y = G.y + (i - 2) * G.ok, L = Math.min(44, x1 - x0), X = S.ara(x1, x1 - 8, a); S.ok(g, X, y, X - L, y, SARI, Math.max(3.2, 3.8 * S.b)); }
  }
  /* (x, y) cismin merkezi, r yarıçapı, eg: ışığın açılımı (Güneş'in yarı açısının tanjantı). Tam gölge daralır, yarı gölge genişler. */
  function golgeler(g, x, y, r, eg, son, al) {
    var L = r / eg, X = Math.max(son, x - L), q = r - (x - X) * eg, yx = x - son, sol; g.save(); g.globalAlpha *= al; sol = g.createLinearGradient(x, 0, son, 0); sol.addColorStop(0, 'rgba(9,13,37,.5)'); sol.addColorStop(.7, 'rgba(9,13,37,.4)'); sol.addColorStop(1, 'rgba(9,13,37,0)');
    S.sekil(g, [[x, y - r], [son, y - r - yx * eg], [son, y + r + yx * eg], [x, y + r]], sol); var uc = GOLGE; if (X > x - L + 1) { uc = g.createLinearGradient(x, 0, X, 0); uc.addColorStop(0, 'rgba(9,13,37,1)'); uc.addColorStop(.62, 'rgba(9,13,37,1)'); uc.addColorStop(1, 'rgba(9,13,37,0)'); if (son > X - 1 && son >= G.x) uc = GOLGE; } S.sekil(g, [[x, y - r], [X, y - q], [X, y + q], [x, y + r]], uc); g.restore();
  }
  function leke(g, y, r, eg, tam) {                                // gölgenin Dünya'ya düştüğü yer: yarı gölge ve ortasında tam gölge
    var rd = G.rd, x = G.x + Math.sqrt(Math.max(0, rd * rd - y * y)), yari = r + (G.R - rd) * eg; g.save(); g.beginPath(); g.arc(G.x, G.y, rd, 0, 7); g.clip(); S.oval(g, x, G.y - y, rd * .24, yari, 0, 'rgba(6,10,28,.42)'); if (tam > 0) S.oval(g, x, G.y - y, Math.max(6, rd * .17), Math.max(4, tam), 0, INK); g.restore(); S.daire(g, G.x, G.y, rd, null, INK, Math.max(3, rd * .06));
  }
  var aci = 60 * RAD, uzGoz = { g: 0, a: 0, d: 0, k: 0 };
  function egim() { return G.rm / ((G.R - G.rd) * 1.2); }
  function olc() {                                                // Ay'ın eksene uzaklığından: gölge nereye düşüyor, Ay gölgenin neresinde
    var e = egim(), y = G.R * Math.sin(aci), on = Math.cos(aci) > 0, a = Math.abs(y), acik = Math.max(0, a - G.rd) / (G.R * e), u = G.rd - G.R * e;
    return { e: e, y: y, on: on, gunes: on ? S.sinir((2.04 - acik) / .3, 0, 1) : 0, sapma: acik, vurdu: on && a < G.rd * .82, ay: on ? 0 : S.sinir((u + G.rm - a) / (2 * G.rm), 0, 1), girdi: !on && a + G.rm < u, u: u };
  }
  function uzYol(g, o, x, y) {
    var b = Math.max(uzGoz.g, uzGoz.a); if (b < .02) return; var gun = uzGoz.g >= uzGoz.a, f = Math.asin(S.sinir(o.y / G.rd, -1, 1)), a = S.dik ? -1 : 1, rd = G.rd, hx, hy, k1, k2;
    if (gun) { hx = G.x + Math.cos(f) * (rd + 12); hy = G.y - Math.sin(f) * (rd + 12); k1 = [G.x - rd * .2, G.y + a * rd * 2.7]; k2 = [G.x + rd * 2.5, G.y + a * rd * 2.1]; }      // Dünya'nın çevresinden dolaşıp gölgenin düştüğü yere varır
    else { var ux = G.vx - x, uy = G.vy - y, L0 = Math.hypot(ux, uy); hx = x + ux / L0 * (G.rm + 17); hy = y + uy / L0 * (G.rm + 17); k1 = k2 = [(hx + G.vx) / 2, (hy + G.vy) / 2]; }
    var dx = k1[0] - G.vx, dy = k1[1] - G.vy, L = Math.hypot(dx, dy) || 1; g.save(); g.globalAlpha = b; g.setLineDash([1, 9]); g.lineCap = 'round'; g.strokeStyle = AK; g.lineWidth = 3.2; g.beginPath(); g.moveTo(G.vx + dx / L * (G.rv + 7), G.vy + dy / L * (G.rv + 7)); g.bezierCurveTo(k1[0], k1[1], k2[0], k2[1], hx, hy); g.stroke(); g.restore();
  }
  function uzaySahne(g, dt) {
    g.fillStyle = UZAY; g.fillRect(0, 0, S.w, S.h); yildizlar(g, .55, function (x, y) { return (S.dik ? y < G.vy + G.rv + 8 : x < S.w * .43) || y < 60 || Math.hypot(x - G.x, y - G.y) < G.rd * 1.2; });
    var o = olc(), x = G.x + G.R * Math.cos(aci), y = G.y - o.y, son = S.dik ? -10 : S.w * .4, sonAy = x - G.R * 1.5; gunes(g, G.x + G.R + G.rm * 2.6);
    golgeler(g, G.x, G.y, G.rd, o.e, Math.max(son, G.x - G.R * 1.55), 1);
    S.daire(g, G.x, G.y, G.R, null, YOL, Math.max(2.4, 2.8 * S.b));
    if (o.on || Math.abs(o.y) > G.rd * 1.4) golgeler(g, x, y, G.rm, o.e, o.on && Math.abs(o.y) < G.rd ? G.x : sonAy, o.on ? 1 : .55);
    uzYol(g, o, x, y); dunya(g, G.x, G.y, G.rd); if (o.on && Math.abs(o.y) < G.rd * .999) leke(g, o.y, G.rm, o.e, G.rm - (G.R - G.rd) * o.e);
    yarimAy(g, x, y, G.rm, 0, o.ay); if (kol && kol.acik) S.daire(g, x, y, G.rm + 9, null, TUT, 5.5);
    // Dünya'dan görünen: gölgenin düştüğü yerden Güneş, ya da gece yarısındaki Ay
    var hg = o.gunes > .02 ? 1 : 0, ha = o.ay > .01 ? 1 : 0, h = Math.min(1, dt * 7); uzGoz.g += (hg - uzGoz.g) * h; uzGoz.a += (ha - uzGoz.a) * h; if (hg) uzGoz.d = o.sapma; if (ha) uzGoz.k = o.ay;
    var b = Math.max(uzGoz.g, uzGoz.a); if (b < .02) return; g.save(); g.globalAlpha = b; var gun = uzGoz.g >= uzGoz.a;
    if (gun) pencere(g, G.vx, G.vy, G.rv, function () { gunesAy(g, G.vx, G.vy, G.rv * .44, uzGoz.d * .9, -uzGoz.d * .43, 1.05, false); }, 1 - ortuk(uzGoz.d, 1.05)); else pencere(g, G.vx, G.vy, G.rv, function () { ayYuzu(g, G.vx, G.vy, G.rv * .66, uzGoz.k); }, 0);
    S.yaz(g, 'Dünya’dan görünen', G.lx, G.ly, G.boy, G.lh, AK); g.restore();
  }
  function ayYuzu(g, x, y, r, k) {                                 // dolunay: Dünya'nın gölgesi yandan girer, tam girince kızarır
    var kz = S.yumusak((k - .82) / .18); S.daire(g, x, y, r, S.karis(AYDIN, '#B5475A', kz)); g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.clip(); [[-.34, -.34, .27], [.12, -.5, .17], [.36, -.12, .22], [-.12, .1, .16], [-.46, .3, .13], [.22, .46, .14], [.62, .24, .09]].forEach(function (c) { S.daire(g, x + c[0] * r, y + c[1] * r, c[2] * r, S.karis('#D9D0BC', '#96364A', kz)); });
    var R = r * 2.65, u = S.ara(R + r * 1.02, R - r * 1.6, k); S.daire(g, x - u * .92, y - u * .38, R, 'rgba(58,16,34,' + S.ara(.86, .2, kz) + ')'); g.restore(); S.daire(g, x, y, r, null, INK, Math.max(2.5, r * .05));
  }

  /* ---- gerçek yeni aylar: gölgenin ekseni Dünya'nın merkezinden kaç Dünya yarıçapı açıktan geçiyor (gama). Meeus, Astronomical Algorithms, 49. ve 54. bölüm ---- */
  function yeniAy(k) {
    var T = k / 1236.85, s = function (d) { return Math.sin(d * RAD); }, c = function (d) { return Math.cos(d * RAD); }, E = 1 - .002516 * T, M = 2.5534 + 29.1053567 * k, m = 201.5643 + 385.81693528 * k + .0107582 * T * T, F = 160.7108 + 390.67050284 * k - .0016118 * T * T, F1 = F - .02665 * s(124.7746 - 1.56375588 * k);
    var j = 2451550.09766 + 29.530588861 * k + .00015437 * T * T - .4075 * s(m) + .1721 * E * s(M) + .0161 * s(2 * m) - .0097 * s(2 * F1) + .0073 * E * s(m - M) - .005 * E * s(m + M) - .0023 * s(m - 2 * F1) + .0021 * E * s(2 * M) + .0012 * s(m + 2 * F1) + .0003 * s(299.77 + .107408 * k);
    var p = .207 * E * s(M) + .0024 * E * s(2 * M) - .0392 * s(m) + .0116 * s(2 * m) - .0073 * E * s(m + M) + .0067 * E * s(m - M) + .0118 * s(2 * F1), q = 5.2207 - .0048 * E * c(M) + .002 * E * c(2 * M) - .3299 * c(m) - .006 * E * c(m + M) + .0041 * E * c(m - M);
    var y = { ms: (j - 2440587.5) * 86400000 - 70000, gama: (p * c(F1) + q * s(F1)) * (1 - .0048 * Math.abs(c(F1))), u: .0059 + .0046 * E * c(M) - .0182 * c(m) + .0004 * c(2 * m) - .0005 * c(M + m), F: F }; y.tutulma = Math.abs(y.gama) < 1.5433 + y.u; y.halkali = Math.abs(y.gama) < 1 && y.u > .0047; return y;
  }
  function ilkYeniAy(ms) { var k = Math.floor((ms / 86400000 + 2440587.5 - 2451550.1) / 29.530588861) - 1; while (yeniAy(k).ms < ms) k++; return k; }
  var AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  function tarih(ms) { var t = new Date(ms + 10800000); return t.getUTCDate() + '\u00a0' + AYLAR[t.getUTCMonth()] + '\u00a0' + t.getUTCFullYear(); }   // Türkiye saati
  function simdi() { var q = /[?&]gun=(\d{4}-\d\d-\d\d)/.exec(location.search); return q ? Date.parse(q[1] + 'T09:00:00Z') : Date.now(); }     // ?gun= yalnız deneme için

  /* Ankara'dan Güneş ile Ay (Meeus, 25. ve 47. bölüm, başlıca terimler; gözlemcinin yeri hesaba katılır) */
  var BOY = [[0, 0, 1, 0, 6288774], [2, 0, -1, 0, 1274027], [2, 0, 0, 0, 658314], [0, 0, 2, 0, 213618], [0, 1, 0, 0, -185116], [0, 0, 0, 2, -114332], [2, 0, -2, 0, 58793], [2, -1, -1, 0, 57066], [2, 0, 1, 0, 53322], [2, -1, 0, 0, 45758], [0, 1, -1, 0, -40923], [1, 0, 0, 0, -34720], [0, 1, 1, 0, -30383], [2, 0, 0, -2, 15327], [0, 0, 1, 2, -12528], [0, 0, 1, -2, 10980], [4, 0, -1, 0, 10675], [0, 0, 3, 0, 10034], [4, 0, -2, 0, 8548], [2, 1, -1, 0, -7888], [2, 1, 0, 0, -6766], [1, 0, -1, 0, -5163], [1, 1, 0, 0, 4987], [2, -1, 1, 0, 4036], [2, 0, 2, 0, 3994], [4, 0, 0, 0, 3861], [2, 0, -3, 0, 3665], [0, 1, -2, 0, -2689], [2, 0, -1, 2, -2602], [2, -1, -2, 0, 2390], [1, 0, 1, 0, -2348], [2, -2, 0, 0, 2236], [0, 1, 2, 0, -2120], [0, 2, 0, 0, -2069], [2, -2, -1, 0, 2048], [2, 0, 1, -2, -1773], [2, 0, 0, 2, -1595], [4, -1, -1, 0, 1215], [0, 0, 2, 2, -1110]];
  var EN = [[0, 0, 0, 1, 5128122], [0, 0, 1, 1, 280602], [0, 0, 1, -1, 277693], [2, 0, 0, -1, 173237], [2, 0, -1, 1, 55413], [2, 0, -1, -1, 46271], [2, 0, 0, 1, 32573], [0, 0, 2, 1, 17198], [2, 0, 1, -1, 9266], [0, 0, 2, -1, 8822], [2, -1, 0, -1, 8216], [2, 0, -2, -1, 4324], [2, 0, 1, 1, 4200], [2, 1, 0, -1, -3359], [2, -1, -1, 1, 2463], [2, -1, 0, 1, 2211], [2, -1, -1, -1, 2065], [0, 1, -1, -1, -1870], [4, 0, -1, -1, 1828], [0, 1, 0, 1, -1794], [0, 0, 0, 3, -1749], [0, 1, -1, 1, -1565], [1, 0, 0, 1, -1491], [0, 1, 1, 1, -1475], [0, 1, 1, -1, -1410], [0, 1, 0, -1, -1344], [1, 0, 0, -1, -1335]];
  var UZ = [[0, 0, 1, 0, -20905355], [2, 0, -1, 0, -3699111], [2, 0, 0, 0, -2955968], [0, 0, 2, 0, -569925], [0, 1, 0, 0, 48888], [2, 0, -2, 0, 246158], [2, -1, -1, 0, -152138], [2, 0, 1, 0, -170733], [2, -1, 0, 0, -204586], [0, 1, -1, 0, -129620], [1, 0, 0, 0, 108743], [0, 1, 1, 0, 104755], [2, 0, 0, -2, 10321], [0, 0, 1, -2, 79661], [4, 0, -1, 0, -34782], [0, 0, 3, 0, -23210], [4, 0, -2, 0, -21636]];
  function ankara(ms) {
    var jd = ms / 86400000 + 2440587.5, T = (jd + .00081 - 2451545) / 36525, s = function (d) { return Math.sin(d * RAD); }, c = function (d) { return Math.cos(d * RAD); }, D = 297.8501921 + 445267.1114034 * T, M = 357.5291092 + 35999.0502909 * T, m = 134.9633964 + 477198.8675055 * T, F = 93.272095 + 483202.0175233 * T;
    var top = function (L, f) { return L.reduce(function (t, q) { return t + q[4] * f(q[0] * D + q[1] * M + q[2] * m + q[3] * F); }, 0) / 1e6; }, eps = 23.4393 - .013 * T;
    var ol = 218.3164477 + 481267.88123421 * T, ek = 119.75 + 131.849 * T, ab = ol + top(BOY, s) + (3958 * s(ek) + 1962 * s(ol - F) + 318 * s(53.09 + 479264.29 * T)) / 1e6, ae = top(EN, s) + (-2235 * s(ol) + 382 * s(313.45 + 481266.484 * T) + 175 * s(ek - F) + 175 * s(ek + F) + 127 * s(ol - m) - 115 * s(ol + m)) / 1e6, ad = 385000.56 + top(UZ, c) * 1000, O = (1.914602 - .004817 * T) * s(M) + .019993 * s(2 * M) + .000289 * s(3 * M), gb = 280.46646 + 36000.76983 * T + O - .00569, gd = (1 - .016708634 * .016708634) / (1 + .016708634 * c(M + O));
    var t = 280.46061837 + 360.98564736629 * (jd - 2451545) + 32.86, u = Math.atan(.99664719 * Math.tan(39.93 * RAD)), gz = [Math.cos(u) * c(t), Math.cos(u) * s(t), .99664719 * Math.sin(u)];
    var bak = function (l, b, r) { var x = r * c(b) * c(l), y = r * c(b) * s(l), z = r * s(b), Y = y * c(eps) - z * s(eps), Z = y * s(eps) + z * c(eps), v = [x - gz[0], Y - gz[1], Z - gz[2]], n = Math.hypot(v[0], v[1], v[2]), e = -v[0] * s(t) + v[1] * c(t), h = v[0] * c(t) + v[1] * s(t), kz = -s(39.93) * h + c(39.93) * v[2], yk = c(39.93) * h + s(39.93) * v[2]; return { n: n, az: Math.atan2(e, kz) / RAD, yuk: Math.asin(yk / n) / RAD }; };
    var A = bak(ab, ae, ad / 6378.14), B = bak(gb, 0, gd * 23454.8), rg = .26656 / gd, ra = Math.asin(.27249 / A.n) / RAD; return { dx: fark(A.az * RAD, B.az * RAD) / RAD * c(B.yuk) / rg, dy: -(A.yuk - B.yuk) / rg, k: ra / rg, yuk: B.yuk };
  }
  function siradaki(ms) {                                         // Ankara'dan görülecek ilk Güneş tutulması ve en çok kapandığı an
    for (var k = ilkYeniAy(ms - 10800000), i = 0; i < 260; i++, k++) { var y = yeniAy(k); if (!y.tutulma) continue; var en = null; for (var d = -210; d <= 210; d += 2) { var t = y.ms + d * 60000, a = ankara(t); if (a.yuk < 1) continue; var o = (1 + a.k - Math.hypot(a.dx, a.dy)) / 2; if (o > .04 && (!en || o > en.o)) en = { o: o, ms: t, dx: a.dx, dy: a.dy, k: a.k }; } if (en) return en; } return null;
  }

  /* ---- 4. adım: aylar. Ay her ay bir tur atar; yolu eğik olduğu için aradan kâh üstten kâh alttan geçer ---- */
  var LIS = [], gay = 0, bekle = 0, ADET = 13;
  function sikis(x) { return 2.25 * Math.tanh(x / 2.25) * G.rd; }    // gerçekte 5 Dünya yarıçapına çıkar; ekrana sığsın diye uzaklar sıkıştırıldı, küçük sapmalar gerçek
  function ayHal() {
    var a = S.sinir(Math.floor(gay), 0, ADET - 1), b = Math.min(ADET - 1, a + 1), t = gay - a, f = S.ara(LIS[a].F, LIS[a].F + 390.67050284 - 360, t), th = TAU * t, yk = Math.round(gay), Y = LIS[yk];
    var ga = S.ara(LIS[a].gama, LIS[b].gama, S.yumusak(t)); return { z0: sikis(ga), z1: sikis(5.3 * Math.cos(f * RAD)), th: th, y: Y, i: yk, tam: Math.abs(gay - yk) < .012 };
  }
  function aylarSahne(g, dt) {
    if (LIS.length) {
      var hd = topuz ? Math.round(topuz.k * (ADET - 1)) : 0, once = gay; if (bekle > 0) bekle -= dt; else if (gay !== hd) { var f = Math.abs(hd - gay), v = S.az ? 40 : S.sinir(f * 1.5, 1.5, 3), y = gay + (hd > gay ? 1 : -1) * Math.min(f, v * dt), alt = Math.min(once, y), ust = Math.max(once, y), kes = null; for (var n = Math.ceil(alt - 1e-9); n <= ust + 1e-9; n++) if (LIS[n] && LIS[n].tutulma && !LIS[n].bulundu && n !== once) { kes = n; break; } gay = kes !== null ? kes : y; if (Math.abs(gay - Math.round(gay)) < 1e-6) gay = Math.round(gay); }
      if (LIS[gay] && LIS[gay].tutulma && !LIS[gay].bulundu) { LIS[gay].bulundu = true; bekle = 1.3; if (G.buldu) G.buldu(LIS[gay]); }
    }
    g.fillStyle = UZAY; g.fillRect(0, 0, S.w, S.h); yildizlar(g, .5, function (x, y) { return (S.dik ? y < S.ust + 6 : x < S.w * .43) || y < 60 || y > G.ty - 70 || Math.hypot(x - G.x, y - G.y) < G.rd * 1.2; });
    var o = ayHal(), e = egim(), c = Math.cos(o.th), s = Math.sin(o.th), x = G.x + G.R * c, dy = o.z0 * c + o.z1 * s, yy = G.y - dy; gunes(g, G.x + G.R + G.rm * 2.4);
    g.setLineDash([2, 11]); S.sekil(g, [[S.dik ? 14 : S.w * .43, G.y], [G.x + G.R - 4, G.y]], null, 'rgba(255,210,94,.6)', 2.6, true); g.setLineDash([]);
    golgeler(g, G.x, G.y, G.rd, e, Math.max(S.dik ? -10 : S.w * .4, G.x - G.R * .8), 1); yorunge(g, o, -1); if (s < 0) yarimAy(g, x, yy, G.rm, 0, 0);
    var gl = c > 0 ? S.yumusak(1 - Math.abs(s) / .4) : 0, eg = LIS.length && o.y.halkali ? G.rm / ((G.R - G.rd) * .9) : e, dus = Math.abs(o.z0) < G.rd * .999; if (gl > .01 && !(gl > .5 && dus)) golgeler(g, x, yy, G.rm, e, S.dik ? -10 : S.w * .4, gl); if (gl > .5 && dus) golgeler(g, x, yy, G.rm, eg, G.x, gl);
    dunya(g, G.x, G.y, G.rd); if (gl > .5) { var ps = Math.abs(o.z0); if (ps < G.rd) leke(g, S.sinir(o.z0, -G.rd * .98, G.rd * .98), G.rm, e, G.rm - (G.R - G.rd) * e); else if (ps < G.rd + G.rm * 1.8) leke(g, (o.z0 > 0 ? 1 : -1) * G.rd * .97, G.rm * .6, e, 0); }
    yorunge(g, o, 1); if (s >= 0) yarimAy(g, x, yy, G.rm, 0, 0);
    // aylar: her nokta bir yeni ay
    if (!topuz) return; var p = G.ray(), b = Math.max(18, 25 * S.b), i, X = function (n) { return S.ara(p[0], p[2], n / (ADET - 1)); }; g.lineCap = 'round'; g.lineWidth = 5; g.strokeStyle = '#4D5EA6'; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[2], p[1]); g.stroke(); g.strokeStyle = AK; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(X(gay), p[1]); g.stroke();
    for (i = 0; i < ADET; i++) { var q = X(i), r = Math.max(4.5, 5.5 * S.b); S.daire(g, q, p[1], r, i <= gay + .01 ? AK : '#4D5EA6'); if (LIS[i].bulundu) { var R = Math.max(10, 14 * S.b), Y = p[1] - 23 * Math.max(.86, S.b) - R - 5; S.daire(g, q, Y, R, SARI); S.daire(g, q, Y, R * .74, INK); } }
    topuz.ciz(g); S.yaz(g, tarih(o.y.ms), (p[0] + p[2]) / 2, p[1] + 42 * Math.max(.86, S.b), b, 'center', AK);
  }
  function yorunge(g, o, on) {                                     // yörüngenin arka yarısı Dünya'nın arkasında, ön yarısı önünde
    g.beginPath(); for (var i = 0; i <= 40; i++) { var t = Math.PI * i / 40 * on, x = G.x + G.R * Math.cos(t), y = G.y - (o.z0 * Math.cos(t) + o.z1 * Math.sin(t)); g[i ? 'lineTo' : 'moveTo'](x, y); } g.strokeStyle = on > 0 ? YOL : '#4D5EA6'; g.lineWidth = Math.max(2.4, 2.8 * S.b); g.lineJoin = 'round'; g.stroke();
  }

  /* ---- 5. adım: Ay uzaklaşıyor; düğmeyle sıradaki gerçek tutulma ---- */
  function sonSahne(g) {
    if (G.sira) { var e = G.sira, d = Math.hypot(e.dx, e.dy), p = isik(1 - ortuk(d, e.k)); g.fillStyle = gokRengi(p); g.fillRect(0, 0, S.w, S.h); gunesAy(g, G.sx2, G.sy2, G.rs2, e.dx, e.dy, e.k, false); return; }
    g.fillStyle = GECE; g.fillRect(0, 0, S.w, S.h); yildizlar(g, 1, function (x, y) { return (S.dik ? y < S.ust + 6 : x < S.w * .43) || y < 60 || Math.hypot(x - G.x, y - G.y) < G.rd * 1.2; });
    var a = .62 - (S.az ? 0 : S.t * .12), R = G.R * .62, c = Math.cos(a), s = Math.sin(a), k = Math.max(3.4, 4.4 * S.b), x = G.x + R * c, y = G.y - R * s; S.daire(g, G.x, G.y, R, null, YOL, Math.max(2.4, 3 * S.b)); g.fillStyle = '#5A6AAE'; g.beginPath(); [.82, 1.02].forEach(function (q) { var r = Math.max(1.4, 1.8 * S.b), n = Math.round(TAU * G.R * q / (7.6 * r)), i, X, Y; for (i = 0; i < n; i++) { X = G.x + G.R * q * Math.cos(i / n * TAU); Y = G.y + G.R * q * Math.sin(i / n * TAU); g.moveTo(X + r, Y); g.arc(X, Y, r, 0, TAU); } }); g.fill();
    dunya(g, G.x, G.y, G.rd * .92); S.ok(g, x + c * (G.rm * 1.2 + 9), y - s * (G.rm * 1.2 + 9), x + c * (G.rm * 1.2 + G.R * .25), y - s * (G.rm * 1.2 + G.R * .25), AK, k); yarimAy(g, x, y, G.rm * 1.2, 0, 0);
  }

  function ciz(g, dt) { if (G.bak) G.bak(dt); ({ gok: gokSahne, goz: gozSahne, uzay: uzaySahne, aylar: aylarSahne, son: sonSahne })[sahne](g, dt); }
  function yerles() {
    G.K = 1.045; G.boy = Math.max(S.kisa ? 15 : 17, 21 * S.b); KAS = null;
    // 1. adım: gök ve kasaba
    if (S.dik) { G.q = S.w / 600; G.yer = S.h - S.altta - 40 * G.q - S.h * .02; G.kx = S.w / 2 - 405 * G.q; var alan = G.yer - 120 * G.q - S.ust; G.rs = Math.min(S.w * .17, alan * .27); G.sx = S.w * .42; G.sy = S.ust + G.rs * 1.45 + Math.max(0, alan - G.rs * 3) * .4; G.cocuk = [[S.w * .77, G.yer + 74 * G.q, 148 * G.q], [S.w * .91, G.yer + 72 * G.q, 138 * G.q]]; G.bx = S.w * .07; G.by = G.yer + 56 * G.q; G.pan = 130 * G.q; }
    else { G.q = Math.min(S.w / 1366, S.h / 600); G.yer = S.h * .86; G.kx = S.w * .41; G.rs = Math.min(S.h * .15, S.w * .088); G.sx = S.w * .715; G.sy = S.h * (S.kisa ? .36 : .4); G.cocuk = [[S.w * .875, S.h - 8 * G.q, 138 * G.q], [S.w * .945, S.h - 10 * G.q, 128 * G.q]]; G.bx = S.w * (S.kisa ? .3 : .265); G.by = G.yer + 26 * G.q; G.pan = S.kisa ? 58 : 118 * G.q; }
    // 2. adım: yandan
    if (sahne === 'goz') {
      if (S.dik) { G.ex = S.w * .66; G.Rs = Math.min(S.w * .15, S.h * .085); G.ey = S.h - S.altta - S.w * .13; G.D = G.ey - S.ust - G.Rs * 1.15; G.gz = S.sinir(S.w * .058, 20, 40); G.rv = S.w * .17; G.vx = S.w * .245; G.vy = S.ara(S.ust, S.h - S.altta, .52); G.lx = G.vx; G.ly = G.vy + G.rv + 22; G.lh = 'center'; }
      else { G.Rs = Math.min(S.h * .19, S.w * .1); G.ey = S.h * (S.kisa ? .58 : .5) + (S.kisa ? 0 : 6); G.ex = S.w * .13; G.D = S.w * .875 - G.ex; G.gz = S.sinir(46 * S.b, 26, 68); G.rv = S.h * (S.kisa ? .125 : .145); G.vx = S.w * (S.kisa ? .46 : .47); G.vy = S.h - G.rv - (S.kisa ? 8 : 24); G.lx = G.vx + G.rv + 14; G.ly = G.vy + G.rv * .3; G.lh = 'left'; }
      G.rm = G.Rs * .2 * 1.02;
    } else {
      // 3. ve 4. adım, bir de son soru
      if (sahne === 'aylar') {
        if (S.dik) { G.ty = S.h - S.altta - 58; var b = G.ty - 34 - S.ust; G.rd = Math.min(b / 5.4, S.w * .088); G.y = S.ust + b / 2; G.x = S.w * .43; G.R = S.w * .37; G.gr = S.w * .1; }
        else { G.ty = S.h - 76 * Math.max(.72, S.b); var b2 = G.ty - 40 * Math.max(.7, S.b) - 26; G.rd = Math.min(b2 / 5.2, S.w * .05); G.y = 26 + b2 / 2; G.x = S.w * .657; G.R = S.w * .22; G.gr = S.w * .055; }
        G.rm = G.rd * .3; G.ok = G.rd * 1.05; G.ray = function () { return S.dik ? [S.w * .1, G.ty, S.w * .9, G.ty] : [S.w * .47, G.ty, S.w * .95, G.ty]; };
      } else {
        if (S.dik) { var ust = S.ust, alt = S.h - S.altta - 4, son = sahne === 'son'; G.rv = son ? 0 : S.sinir((alt - ust) * .14, 40, 74); G.vy = ust + G.rv + 2; G.vx = S.w * .5 - G.rv * 1.35; var y0 = son ? ust : G.vy + G.rv + 10; G.R = Math.min(S.w * .39, (alt - y0) / 2 - 14); G.x = S.w * (son ? .5 : .455); G.y = (y0 + alt) / 2; G.lx = G.vx + G.rv + 14; G.ly = G.vy; G.lh = 'left'; G.gr = S.w * .13; }
        else { G.R = Math.min(S.h * .5 - 36 * Math.max(.7, S.b), S.w * .195); G.x = S.w * (sahne === 'son' ? .71 : .675); G.y = S.h * .5; G.rv = S.kisa ? S.h * .13 : Math.min(S.h * .155, S.w * .095); G.vx = S.sol + Math.max(G.rv, 92 * S.b) + (S.kisa ? 92 : 0); G.vy = S.h - (S.kisa ? 12 : S.altta + 44 * Math.max(.9, S.b)) - G.rv; G.lx = S.kisa ? G.vx + G.rv + 10 : G.vx; G.ly = S.kisa ? G.vy + G.rv * .5 : G.vy + G.rv + 25 * Math.max(.9, S.b); G.lh = S.kisa ? 'left' : 'center'; G.gr = S.w * .07; }
        G.rd = G.R * .215; G.rm = G.rd * .3; G.ok = G.R * .42;
        G.rs2 = S.dik ? S.w * .24 : Math.min(S.h * .24, S.w * .15); G.sx2 = S.w * (S.dik ? .5 : .71); G.sy2 = S.dik ? S.ara(S.ust, S.h - S.altta, .48) : S.h * .48;
      }
    }
    if (kol) kol.duzelt(); if (topuz) topuz.duzelt();
  }
  function sifirla(s) { sahne = s; kol = null; topuz = null; tahmin = null; KAS = null; G.bak = G.tamOldu = G.buldu = null; G.saskin = false; G.sira = null; ay = { x: 2.15, y: .62, kilit: false, tam: false };  uzGoz = { g: 0, a: 0, d: 0, k: 0 }; bekle = 0; S.sutun(s !== 'goz'); yerles(); if (G.rs) ay.x = Math.min(2.15, (S.w - G.sx - 14) / G.rs - G.K); }

  var adimlar = [
    /* 1. Gündüz vakti gece */
    { iki: true, gir: function () {
        sifirla('gok'); var self = this;
        S.de('Ay, Güneş’ten 400 kat küçük. Onu bütünüyle kapatabilir mi?');
        S.secenek(['Kapatamaz', 'Kapatır'], sec);
        function sec(i) {
          tahmin = i ? 'kapatır' : 'kapatamaz'; S.dugmeSayisi(1); S.de('Bakalım: Ay’ı Güneş’in tam önüne getir.', 'Turuncu halkadan tut.');
          kol = S.tut({ ad: 'Ay', cap: Math.max(84, 2 * G.rs * G.K), cek: function (x, y) { koy((x - G.sx) / G.rs, (y - G.sy) / G.rs); }, tus: function (dx, dy) { koy(ay.x + dx * .14, ay.y + dy * .14); } });
          kol.duzelt = function () { kol.yer(G.sx + ay.x * G.rs, G.sy + ay.y * G.rs); }; kol.duzelt();
          function koy(x, y) { if (ay.kilit) return; var a = G.rs; ay.x = S.sinir(x, (8 - G.sx) / a + (S.dik ? 0 : S.w * .42 / a), (S.w - 8 - G.sx) / a); ay.y = S.sinir(y, ((S.dik ? S.ust : 20) - G.sy) / a, (G.yer - 40 * G.q - G.sy) / a); kol.duzelt(); if (Math.hypot(ay.x, ay.y) < .42) { ay.kilit = true; self.ileri = null; kol.goster(false); S._yol = S.t + 4.6; } }      // son santimi gök kendi ağırlığınca tamamlar: kararmayı kaçırma
          self.ileri = function () { if (!ay.kilit) { var x0 = ay.x, y0 = ay.y; S.yuru(1, 0, 2100, function (k) { koy(x0 * k, y0 * k); }); } return true; };
        }
        G.tamOldu = function () { S._yol = Math.max(S._yol, S.t + 2.2); S.sonra(1500, function () { S.de('Gündüz gece oldu! Küçücük Ay koca Güneş’i kapattı.', 'Gerçek Güneş’e asla çıplak gözle bakma.'); S.devam(); }); };
        this.ileri = function () { sec(1); };
      } },
    /* 2. Neden? Yakınlık */
    { gir: function () {
        sifirla('goz'); var self = this, bitti = false, sure = 0;
        S.de('Küçük Ay bunu nasıl yapıyor? Onu göze yaklaştır.');
        topuz = S.topuz({ ad: 'Ay', k: 0, ink: INK, yer: function () { var a = P(uz(0), 0), b = P(uz(1), 0); return [a[0], a[1], b[0], b[1]]; } });
        G.bak = function (dt) { sure = gorus() >= 1 ? sure + dt : 0; if (sure > .55 && !bitti) { bitti = true; self.ileri = null; S.de('Yakındaki küçük şey, uzaktaki büyük şeyi kapatabilir.', 'Ay 400 kat küçük ama 400 kat da yakın.'); S.devam(); } };
        this.ileri = function () { if (!bitti) S.yuru(topuz.k, .97, 2600, topuz.koy); return true; };
      } },
    /* 3. Görev: iki gölge, iki tutulma */
    { gir: function () {
        sifirla('uzay'); aci = -58 * RAD; var self = this, g1 = false, a1 = false, dur = 0;
        S.de('Ay’ın gölgesini Dünya’ya düşür.', 'Ay’ı çemberin üstünde gezdir.');
        kol = S.tut({ ad: 'Ay', cap: 92, cek: function (x, y) { koy(Math.atan2(G.y - y, x - G.x)); }, tus: function (dx, dy) { koy(aci + (dx - dy) * -5 * RAD); } }); kol.duzelt = function () { kol.yer(G.x + G.R * Math.cos(aci), G.y - G.R * Math.sin(aci)); }; kol.duzelt();
        function koy(a) { aci = norm(a); kol.duzelt(); }
        G.bak = function (dt) {
          var o = olc(), h = !g1 && o.vurdu ? 1 : !a1 && o.girdi ? 2 : 0; dur = h ? dur + dt : 0; if (dur < .45) return; dur = 0; if (h === 1) g1 = true; else a1 = true;
          if (g1 && a1) { G.bak = null; self.ileri = null; if (h === 2) S.de('Ay, Dünya’nın gölgesinde kızardı: Ay tutulması.', 'Dünya’nın havasından süzülen kızıl ışık ona ulaşıyor.'); else S.de('Gölgenin düştüğü yer Güneş’i göremiyor: Güneş tutulması.', 'Öteki yerlerde gündüz sürüyor.'); S.devam(); }
          else if (h === 1) S.de('Gölgenin düştüğü yer Güneş’i göremiyor: Güneş tutulması.', 'Şimdi Ay’ı Dünya’nın gölgesine sok.'); else S.de('Ay, Dünya’nın gölgesinde kızardı: Ay tutulması.', 'Şimdi Ay’ın gölgesini Dünya’ya düşür.');
          S._yol = Math.max(S._yol, S.t + 1.2);
        };
        this.ileri = function () { if (!(g1 && a1)) S.yuru(aci, aci + fark(g1 ? Math.PI : 0, aci), g1 ? 2600 : 1700, koy); return true; };
      } },
    /* 4. Neden her ay değil? */
    { gir: function () {
        sifirla('aylar'); var self = this, bitti = false, k0 = ilkYeniAy(simdi()), n = 0, kac = 0; while (yeniAy(k0).tutulma) k0--; LIS = []; for (var i = 0; i < ADET; i++) { LIS.push(yeniAy(k0 + i)); if (LIS[i].tutulma) kac++; } gay = 0;
        S.de('Ay her ay aradan geçiyor. Gölgesi hangi aylarda Dünya’ya düşüyor?', 'Şimdi yandan bakıyoruz. Turuncu düğmeyi aylar boyunca gezdir.');
        topuz = S.topuz({ ad: 'Aylar', k: 0, adim: 1 / (ADET - 1), ink: INK, ray: false, yer: function () { return G.ray(); }, birak: function (k) { topuz.koy(Math.round(k * (ADET - 1)) / (ADET - 1)); } });
        G.buldu = function (y) { n++; if (bitti) return; if (n < kac) S.de(tarih(y.ms) + ': Gölge Dünya’ya düştü!', kac - n > 1 ? 'Daha var, aramayı sürdür.' : 'Bir tutulma daha var, aramayı sürdür.'); else { bitti = true; self.ileri = null; S.sonra(1100, function () { S.de('Ay’ın yolu biraz eğik: Gölgesi çoğu ay Dünya’yı ıskalıyor.', 'Bu yüzden Güneş tutulması yılda birkaç kez olur.'); S.devam(); }); } };
        this.ileri = function () { if (!bitti) { S.yuru(topuz.k, 1, 2600, topuz.koy); S._yol = S.t + 3; } return true; };
      } },
    /* 5. Son soru */
    { son: true, gir: function () {
        sifirla('son');
        S.de('Ay her yıl 4 santimetre uzaklaşıyor. Çok ileride tutulma nasıl görünür?', 'Yanındakiyle konuş. İpucu: Uzaklaşan şey nasıl görünür?');
        S.bitir({ devam: [{ ad: 'Sıradaki tutulma ne zaman?', is: function (b) {
          var e = siradaki(simdi()); if (!e) return; G.sira = e; b.hidden = true; var t = new Date(Math.round(e.ms / 300000) * 300000 + 10800000), dk = t.getUTCMinutes();
          S.de('Türkiye’den görünecek sıradaki Güneş tutulması: ' + tarih(e.ms), 'Ankara’da saat ' + t.getUTCHours() + '.' + (dk < 10 ? '0' : '') + dk + ' dolayında böyle görünecek. Yalnız tutulma gözlüğüyle bakılır.');
        } }] });
      } }
  ];
  S.kur({ sutun: true, kagit: GECE, yazi: AK, altyazi: AK, odak: SARI, yerles: yerles, ciz: ciz, adimlar: adimlar });
  window.__D = { G: G, ay: function () { return ay; }, ortuk: ortuk, isik: isik, yeniAy: yeniAy, ilkYeniAy: ilkYeniAy, siradaki: siradaki, ankara: ankara, tarih: tarih, olc: olc, aci: function () { return aci / RAD; }, gorus: gorus, gay: function () { return gay; }, LIS: function () { return LIS; } };
})();

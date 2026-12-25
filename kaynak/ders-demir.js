// başlık: Demir neden tahtadan daha soğuk gelir?
// araç
(function () {
  'use strict';
  var KAGIT = '#A9BCD6', INK = '#16233F', TUT = '#FF7033', BEYAZ = '#FFFFFF', DEMIR = '#6F7E9B', DEMIR2 = '#A5B2C9', TAHTA = '#C79B69', TAHTA2 = '#9F7648', TEN = '#F0BF98', KOL = '#3D5A96', YER = '#8DA3C5', KART = '#EAF1FB', BUZ = '#E6F5FC', BUZ2 = '#C5E4F1', SU = '#86C8EA', ISI = '#D3315F', KIRMIZI = '#B8324F', SARI = '#FFE79A';
  var G = {}, sahne = 'sira', tahmin = null, tut = null;
  var px = function (x) { return G.x + x * G.u; }, py = function (y) { return G.y - y * G.u; }, bx = function (X) { return (X - G.x) / G.u; }, by = function (Y) { return (G.y - Y) / G.u; };
  function kalin(k) { return Math.max(3, G.u * (k || .065)); }
  function uzak(x, y, a, b, c, d) { var dx = c - a, dy = d - b, L = dx * dx + dy * dy, t = L ? S.sinir(((x - a) * dx + (y - b) * dy) / L, 0, 1) : 0; return Math.hypot(x - a - t * dx, y - b - t * dy); }
  function nokta(L) { return L.map(function (p) { return [px(p[0]), py(p[1])]; }); }

  /* ---- Isı denklemi: her hücre komşularıyla ısı alışverişi yapar. Demir ısıyı tahtadan 100 kat hızlı yayar (çelik ile tahtanın gerçek oranı).
     T: 0 oda sıcaklığı. D: birim kare / saniye, hücre 0,1 birim ---- */
  function Levha(nx, ny, D) {
    var A = new Float32Array(nx * ny), B = new Float32Array(nx * ny), Q = { nx: nx, ny: ny, T: A };
    Q.adim = function (dt, kayip) {
      var n = Math.max(1, Math.ceil(D * 100 * dt / .22)), r = D * 100 * dt / n, s = 1 - (kayip || 0) * dt / n, i, j, q, c, u, d;
      while (n--) { for (j = 0; j < ny; j++) { u = j ? -nx : 0; d = j < ny - 1 ? nx : 0; for (i = 0; i < nx; i++) { q = j * nx + i; c = A[q]; B[q] = (c + r * (A[i ? q - 1 : q] + A[i < nx - 1 ? q + 1 : q] + A[q + u] + A[q + d] - 4 * c)) * s; } } c = A; A = B; B = c; } Q.T = A;
    }; return Q;
  }
  var DD = 1.1, DT = .011;                                          // demirin ve tahtanın yayması
  /* ısı kamerasının renkleri: lacivert, mor, kızıl, sarı */
  var DURAK = [[0, '#22347A'], [.3, '#5E2F97'], [.56, '#D3315F'], [.8, '#F793A5'], [1, '#FFE79A']];
  function isiRenk(k) { k = S.sinir(k, 0, 1); for (var i = 1; i < DURAK.length; i++) if (k <= DURAK[i][0]) return S.karis(DURAK[i - 1][1], DURAK[i][1], (k - DURAK[i - 1][0]) / (DURAK[i][0] - DURAK[i - 1][0])); return DURAK[4][1]; }
  var RENK = new Uint32Array(256); (function () { for (var i = 0; i < 256; i++) { var v = isiRenk(i / 255).match(/\d+/g); RENK[i] = (255 << 24 | v[2] << 16 | v[1] << 8 | +v[0]) >>> 0; } })();
  function Resim(nx, ny) { var c = document.createElement('canvas'); c.width = nx; c.height = ny; var g = c.getContext('2d'), im = g.createImageData(nx, ny), p = new Uint32Array(im.data.buffer); return { c: c, p: p, yaz: function () { g.putImageData(im, 0, 0); } }; }

  /* ---- el: üstten görünüş, kapsüllerden ---- */
  var EK = .88, KAP = [[0, .2, 0, -1.1, .56], [0, .78, 0, 1.3, 1], [-.6, 1.85, -1, 3.28, .275], [-.12, 2, -.2, 3.72, .285], [.42, 1.95, .7, 3.46, .275], [.82, 1.5, 1.46, 2.68, .235], [-.66, .72, -1.84, 1.66, .29]].map(function (k) { return k.map(function (v) { return v * EK; }); });
  function kapsul(g, x1, y1, x2, y2, r) { var a = Math.atan2(y2 - y1, x2 - x1), q = Math.PI / 2; g.moveTo(x2 + r * Math.cos(a - q), y2 + r * Math.sin(a - q)); g.arc(x2, y2, r, a - q, a + q); g.arc(x1, y1, r, a + q, a + 3 * q); g.closePath(); }
  function elYol(g, X, Y, u, ek) { g.beginPath(); KAP.forEach(function (k) { kapsul(g, X + k[0] * u, Y - k[1] * u, X + k[2] * u, Y - k[3] * u, k[4] * u + ek); }); }
  function elde(x, y) { return KAP.some(function (k, i) { return i && uzak(x, y, k[0], k[1], k[2], k[3]) <= k[4]; }); }

  /* ---- 1. adım: sıra ve termometre ---- */
  var BORU = [[[-3.75, .32], [3.6, .32]], [[-2.35, .32], [-2.35, 4.45]], [[2.05, .32], [2.05, 2.6]], [[-2.35, 1.5], [2.05, 1.5]], [[2.95, 2.85], [3.42, 4.9]]], BR = .21, KALAS = [[-4.15, 4.52, -.2, 4.98, .27], [.95, 2.82, 3.3, 2.82, .24], [3.28, 3.72, 3.62, 5.12, .2]];
  var ter = null, okunan = [];
  function neye(x, y) { if (BORU.some(function (L) { return uzak(x, y, L[0][0], L[0][1], L[1][0], L[1][1]) < BR + .12; }) && !KALAS.some(function (k) { return uzak(x, y, k[0], k[1], k[2], k[3]) < k[4]; })) return 'demir'; return KALAS.some(function (k) { return uzak(x, y, k[0], k[1], k[2], k[3]) < k[4] + .13; }) ? 'tahta' : ''; }
  function kalas(g, x1, y1, x2, y2, r) {
    var L = Math.hypot(x2 - x1, y2 - y1), u = G.u; g.save(); g.translate(px(x1), py(y1)); g.rotate(-Math.atan2(y2 - y1, x2 - x1)); S.kart(g, 0, -r * u, L * u, 2 * r * u, .09 * u, TAHTA, INK, kalin()); g.strokeStyle = TAHTA2; g.lineWidth = Math.max(2, u * .04); g.lineCap = 'round';
    for (var i = 0; i < L * 1.6; i++) { var a = (i * .61 + .18) % (L - .8), y = ((i * .37) % 1 - .5) * 1.1 * r; g.beginPath(); g.moveTo((a + .15) * u, y * u); g.lineTo((a + .5 + (i % 3) * .12) * u, y * u); g.stroke(); } g.restore();
  }
  function siraSahne(g, dt) {
    var u = G.u, w = kalin(); g.fillStyle = YER; g.fillRect(0, py(.1), S.w, S.h); g.lineCap = g.lineJoin = 'round';
    [[INK, 2 * BR * u + 2 * w], [DEMIR, 2 * BR * u]].forEach(function (k) { g.strokeStyle = k[0]; g.lineWidth = k[1]; BORU.forEach(function (L) { g.beginPath(); g.moveTo(px(L[0][0]), py(L[0][1])); g.lineTo(px(L[1][0]), py(L[1][1])); g.stroke(); }); });
    g.strokeStyle = DEMIR2; g.lineWidth = Math.max(2.4, u * .06); [[-3.5, .4, 3.3, .4], [-2.44, .7, -2.44, 4.1], [1.96, .7, 1.96, 2.4], [-1.9, 1.58, 1.7, 1.58]].forEach(function (k) { g.beginPath(); g.moveTo(px(k[0]), py(k[1])); g.lineTo(px(k[2]), py(k[3])); g.stroke(); });
    // kitap, tahtalar
    KALAS.forEach(function (k) { kalas(g, k[0], k[1], k[2], k[3], k[4]); }); g.save(); g.translate(px(-3.5), py(4.86)); g.rotate(-Math.atan2(.46, 3.95)); S.kart(g, 0, -.34 * u, 1.45 * u, .34 * u, .06 * u, KIRMIZI, INK, w * .9); g.fillStyle = KART; g.fillRect(.12 * u, -.25 * u, 1.28 * u, .15 * u); g.restore();
    if (tahmin) S.pankart(g, px(-1.75), py(5.02), G.pan, tahmin, INK, 1);
    okunan.forEach(function (o) { etiket(g, px(o.x), py(o.y), o.n === 'tahta' && o.y > 4); }); if (ter) termo(g, dt);
  }
  function etiket(g, X, Y, alt) { var b = Math.max(15, G.u * .34), e = b * 2.5, u = G.u, cx = alt ? X : X - .38 * u - e / 2, cy = alt ? Y + .5 * u + b * .85 : Y; S.daire(g, X, Y, Math.max(4, u * .075), INK); g.strokeStyle = INK; g.lineWidth = Math.max(2.6, u * .045); g.beginPath(); g.moveTo(X, Y); g.lineTo(alt ? X : X - u * .4, alt ? Y + u * .52 : Y); g.stroke(); S.kart(g, cx - e / 2, cy - b * .85, e, b * 1.7, b * .4, KART, INK, Math.max(2.6, u * .045)); S.yaz(g, '20°', cx, cy + b * .06, b, 'center', INK); }
  function termo(g, dt) {
    var u = Math.max(G.u, 46), X = px(ter.x), Y = py(ter.y), w = kalin(.055), n = neye(ter.x, ter.y); if (n !== ter.n) { ter.n = n; ter.sure = 0; } if (n) ter.sure += dt;
    if (n && ter.sure > .85 && !okunan.some(function (o) { return o.n === n; })) { okunan.push({ n: n, x: ter.x, y: ter.y }); }
    var B = [X + 1.9 * u, Y - .62 * u]; g.lineCap = 'round'; [[INK, .17 * u + 2 * w], [KART, .17 * u]].forEach(function (k) { g.strokeStyle = k[0]; g.lineWidth = k[1]; g.beginPath(); g.moveTo(X + .05 * u, Y - .02 * u); g.lineTo(B[0] - .7 * u, B[1] + .22 * u); g.stroke(); });
    S.kart(g, B[0] - .88 * u, B[1] - .54 * u, 1.76 * u, 1.08 * u, .3 * u, TUT, INK, w); S.kart(g, B[0] - .64 * u, B[1] - .34 * u, 1.28 * u, .68 * u, .12 * u, '#E3EFE4', INK, w * .8); var s = !n ? '' : ter.sure > .85 ? '20°' : ['·', '··', '···'][Math.floor(ter.sure * 6) % 3]; S.yaz(g, s, B[0], B[1] + .02 * u, .48 * u, 'center', INK);
  }

  /* ---- 2. adım: ısı kamerası ---- */
  var LX = 44, LY = 58, LEV = [], EL = { x: 0, y: 0 }, HU = [], HX = 36, HY = 52, HT = null, HM = null, lres = [Resim(LX, LY), Resim(LX, LY)], hres = Resim(HX, HY), PL = [-4.6, .2], PY = 1.1, sicrat = 0;
  (function () {                                                  // elin hücreleri; elin dışındaki hücreler en yakın el hücresinin rengini alır
    HM = new Int16Array(HX * HY); var L = [], i, j; for (j = 0; j < HY; j++) for (i = 0; i < HX; i++) { var x = -1.95 + (i + .5) * .1, y = 3.68 - (j + .5) * .1; if (elde(x, y)) { L.push([i, j]); HU.push({ i: i, j: j, c: 1 - .09 * S.yumusak((y - .7) / 1.9) }); } }
    for (j = 0; j < HY; j++) for (i = 0; i < HX; i++) { var e = 1e9, b = 0; for (var k = 0; k < L.length; k++) { var d = (L[k][0] - i) * (L[k][0] - i) + (L[k][1] - j) * (L[k][1] - j); if (d < e) { e = d; b = k; if (!d) break; } } HM[j * HX + i] = b; }
  })();
  function kameraKur() { LEV = [Levha(LX, LY, DD), Levha(LX, LY, DT)]; HT = new Float32Array(HU.length); HU.forEach(function (h, i) { HT[i] = h.c; }); LEV.forEach(function (l) { l.degen = 0; l.sure = 0; }); EL.x = null; }
  function isiAdim(dt) {
    var n = Math.max(1, Math.ceil(dt / .017)), h = dt / n, i, k; LEV.forEach(function (l, k) { l.degen = 0; l.a0 = Math.floor((EL.x - 1.95 - PL[k]) / .1 + .5); l.b0 = Math.floor((EL.y + 3.68 - PY) / .1 - .5); });
    while (n--) {
      for (i = 0; i < HU.length; i++) {
        var d = 0; for (k = 0; k < 2; k++) { var l = LEV[k], a = l.a0 + HU[i].i, b = l.b0 - HU[i].j; if (a < 0 || b < 0 || a >= LX || b >= LY) continue; var q = (LY - 1 - b) * LX + a, f = HT[i] - l.T[q]; l.T[q] += 4.2 * f * h; d = (k ? 1.2 : 3.6) * f; l.degen++; }
        HT[i] += (.9 * (HU[i].c - HT[i]) - d) * h;
      }
      LEV[0].adim(h, .15); LEV[1].adim(h, .05);
    }
    LEV.forEach(function (l) { l.oran = l.degen / HU.length / Math.max(1, Math.ceil(dt / .017)); if (l.oran > .55) l.sure += dt; });
  }
  function kolCiz(g, X, Y, isi) {                                // gömlek kolu ve turuncu manşet
    var u = G.u, w = kalin(.06), a = X - .66 * u, b = X + .66 * u, y = Y + 1.32 * u, B = S.h + 40, ox = S.dik ? px(0) * .55 + X * .45 : X * .8 + S.w * .06; S.sekil(g, [[a, y], [b, y], [ox + 1.05 * u, Math.max(B, y + 60)], [ox - 1.05 * u, Math.max(B, y + 60)]], isi ? isiRenk(.2) : KOL, INK, w); S.kart(g, X - .8 * u, Y + .72 * u, 1.6 * u, .72 * u, .16 * u, TUT, INK, w);
  }
  function kameraSahne(g, dt) {
    var u = G.u, w = kalin(.06), X = px(EL.x), Y = py(EL.y), sx = px(-4.95), sy = py(7.2), sw = 9.9 * u, sh = 5.45 * u, i, k; isiAdim(dt);
    // çıplak gözle: levhaların alt ucu, el
    S.kart(g, px(PL[0]), py(PY + 5.8), 4.4 * u, 5.8 * u, .16 * u, DEMIR, INK, w); S.kart(g, px(PL[1]), py(PY + 5.8), 4.4 * u, 5.8 * u, .16 * u, TAHTA, INK, w); g.strokeStyle = TAHTA2; g.lineWidth = Math.max(2, u * .04); g.lineCap = 'round'; [[.5, 1.28, 1.2], [3.2, 1.3, 4.2], [.8, 1.6, 1.3], [3.5, 1.58, 4.35]].forEach(function (c) { g.beginPath(); g.moveTo(px(c[0]), py(c[1])); g.lineTo(px(c[2]), py(c[1])); g.stroke(); }); S.daire(g, px(-4.25), py(1.42), u * .1, DEMIR2, INK, w * .6); S.daire(g, px(-.55), py(1.42), u * .1, DEMIR2, INK, w * .6);
    var by0 = Math.max(14, u * .36); S.yaz(g, 'demir', px(-2.4), py(1.4), by0, 'center', BEYAZ); S.yaz(g, 'tahta', px(2.4), py(1.4), by0, 'center', INK);
    kolCiz(g, X, Y); elYol(g, X, Y, u, w); g.fillStyle = INK; g.fill(); elYol(g, X, Y, u, 0); g.fillStyle = TEN; g.fill(); [[2, -.27], [3, -.05], [4, .18], [5, .5]].forEach(function (t) { var c = KAP[t[0]]; S.oval(g, X + c[2] * u, Y - (c[3] + .04) * u, .135 * u, .17 * u, t[1], '#FBE3D2', null); }); kolCiz(g, X, Y);
    // kameranın ekranı
    S.kart(g, sx, sy, sw, sh, .34 * u, '#131D3F', INK, Math.max(8, u * .2)); g.save(); S.kart(g, sx, sy, sw, sh, .34 * u); g.clip(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    for (k = 0; k < 2; k++) {
      var T = LEV[k].T, p = lres[k].p; for (i = 0; i < T.length; i++) p[i] = RENK[T[i] <= 0 ? 0 : T[i] >= 1 ? 255 : T[i] * 255 | 0]; lres[k].yaz(); g.drawImage(lres[k].c, px(PL[k]), py(PY + 5.8), 4.4 * u, 5.8 * u); S.kart(g, px(PL[k]), py(PY + 5.8), 4.4 * u, 5.8 * u, .16 * u, null, '#6E82C4', Math.max(2.4, u * .05));
    }
    g.strokeStyle = 'rgba(160,178,235,.28)'; g.lineWidth = Math.max(1.6, u * .035); [[.5, 6.3, 1.7], [2.3, 6.45, 3.9], [.6, 5.1, 1.1], [3.4, 5.3, 4.3], [1.2, 3.9, 2.6], [.45, 2.8, 1.4], [3, 2.7, 4.2], [1.9, 2.1, 2.9]].forEach(function (c) { g.beginPath(); g.moveTo(px(c[0]), py(c[1])); g.lineTo(px(c[2]), py(c[1])); g.stroke(); }); [[-4.25, 6.55], [-.55, 6.55]].forEach(function (c) { S.daire(g, px(c[0]), py(c[1]), u * .1, null, 'rgba(160,178,235,.6)', Math.max(1.6, u * .035)); });
    for (i = 0; i < HM.length; i++) { var t = HT[HM[i]]; hres.p[i] = RENK[t <= 0 ? 0 : t >= 1 ? 255 : t * 255 | 0]; } hres.yaz(); elYol(g, X, Y, u, w); g.fillStyle = INK; g.fill(); g.save(); elYol(g, X, Y, u, 0); g.clip(); g.drawImage(hres.c, X - 1.95 * u, Y - 3.68 * u, HX * .1 * u, HY * .1 * u); g.restore(); kolCiz(g, X, Y, true); g.restore();
    S.kart(g, sx, sy, sw, sh, .34 * u, null, INK, Math.max(8, u * .2));
  }

  /* ---- 3. adım: iki eş buz. Blokların kesiti de aynı ısı denklemiyle hesaplanır; buz -1, oda 0 ---- */
  var BX = 40, BY = 13, BLK = [], ERI = 300, raf = 0, dus = 0, saat = 0, damla = [], yarisB = 1.3;
  function buzKur() { BLK = [[Levha(BX, BY, DD), 9, 1, -2.35], [Levha(BX, BY, DT), 3, .33, 2.35]].map(function (k) { return { l: k[0], h: k[1], C: k[2], x: k[3], m: 1, aki: 0, y: 2.95, vy: 0 }; }); raf = 0; dus = 0; saat = 0; damla = []; }
  function erit(b, dt) {
    var n = Math.max(1, Math.ceil(dt / .017)), h = dt / n, i, j, q = 0, T;
    while (n-- && b.m > 0) {
      T = b.l.T; var e = 1.7 * Math.pow(Math.max(b.m, .02), .45), c = Math.max(1, Math.round(e / .1)), i0 = Math.round((BX - c) / 2), o = 1 - 12 / b.C * h; q = 0; for (i = i0; i < i0 + c; i++) { var d = b.h * (T[i] + 1) * h; T[i] -= d / b.C; q += d; }
      for (i = 0; i < BX; i++) T[(BY - 1) * BX + i] *= o; for (j = 0; j < BY; j++) { T[j * BX] *= o; T[j * BX + BX - 1] *= o; } b.l.adim(h, 0); b.aki += (q / h / 90 - b.aki) * Math.min(1, h * 9); b.m = Math.max(0, b.m - (q + 2 * Math.sqrt(b.m) * h) / ERI);
    } if (b.m <= 0) b.aki *= 1 - Math.min(1, dt * 6);
  }
  function blok(g, b, i) {
    var u = G.u, w = kalin(), X = px(b.x - 2), Y = py(yarisB); S.kart(g, X, Y, 4 * u, yarisB * u, .12 * u, i ? TAHTA : DEMIR, INK, w); g.lineCap = 'round';
    if (i) { g.strokeStyle = TAHTA2; g.lineWidth = Math.max(2, u * .045); [[.3, .3, 1.2], [1.9, .25, 3.1], [.7, .62, 2.1], [2.9, .66, 3.7], [.3, .98, 1], [1.7, 1.02, 3]].forEach(function (c) { g.beginPath(); g.moveTo(X + c[0] * u, Y + c[1] * u); g.lineTo(X + c[2] * u, Y + c[1] * u); g.stroke(); }); }
    else { g.strokeStyle = DEMIR2; g.lineWidth = Math.max(3, u * .08); g.beginPath(); g.moveTo(X + .3 * u, Y + .28 * u); g.lineTo(X + 2.6 * u, Y + .28 * u); g.moveTo(X + 2.95 * u, Y + .28 * u); g.lineTo(X + 3.3 * u, Y + .28 * u); g.stroke(); }
    if (b.aki > .02) [-.5, 0, .5].forEach(function (k) { var bo = .28 + .62 * Math.min(1, b.aki * 1.15), kal = Math.max(2.4, u * (.05 + .1 * Math.min(1, b.aki * 1.2))), y = .26 + (S.az ? 0 : .05 * Math.sin(S.t * 6 + k * 5)); S.ok(g, px(b.x + k), py(y), px(b.x + k), py(y + bo * .98), ISI, kal); });
  }
  function buzKup(g, b) {
    var u = G.u, w = kalin(), m = b.m, p = 1 - m; if (p > .015) { var W = (.9 + 2.7 * Math.sqrt(p)) * u, hh = (.07 + .1 * p) * u; g.beginPath(); g.moveTo(px(b.x) - W / 2, py(yarisB)); g.quadraticCurveTo(px(b.x) - W / 2, py(yarisB) - hh, px(b.x) - W / 2 + hh * 1.6, py(yarisB) - hh); g.lineTo(px(b.x) + W / 2 - hh * 1.6, py(yarisB) - hh); g.quadraticCurveTo(px(b.x) + W / 2, py(yarisB) - hh, px(b.x) + W / 2, py(yarisB)); g.closePath(); g.fillStyle = SU; g.fill(); g.strokeStyle = INK; g.lineWidth = w * .7; g.stroke(); }
    if (m <= .004) return; var e = 1.7 * Math.pow(m, .45) * u, h = 1.7 * Math.pow(m, .55) * u, X = px(b.x) - e / 2, Y = py(b.y) - h, r = Math.min(e, h) * (.12 + .3 * p); S.kart(g, X, Y, e, h, r, BUZ, null); g.save(); S.kart(g, X, Y, e, h, r); g.clip(); g.fillStyle = BUZ2; g.beginPath(); g.moveTo(X + e * .55, Y); g.lineTo(X + e * .8, Y); g.lineTo(X + e * .35, Y + h); g.lineTo(X + e * .1, Y + h); g.fill(); g.restore(); S.kart(g, X, Y, e, h, r, null, INK, w); g.strokeStyle = BEYAZ; g.lineCap = 'round'; g.lineWidth = Math.max(3, u * .08) * Math.min(1, m * 3); g.beginPath(); g.moveTo(X + e * .17, Y + h * .22); g.lineTo(X + e * .17, Y + h * .45); g.stroke();
  }
  function buzSahne(g, dt) {
    var u = G.u, w = kalin(), i; if (dus) { raf = Math.min(1, raf + dt * 2.6); BLK.forEach(function (b) { if (b.y > yarisB || b.vy > 0) { b.vy -= 34 * dt; b.y += b.vy * dt; if (b.y < yarisB) { b.y = yarisB; b.vy = b.vy < -4 ? -b.vy * .16 : 0; } } else if (!b.vy) erit(b, dt); }); if (BLK[0].y === yarisB && BLK[0].m > 0) saat += dt; }
    g.fillStyle = YER; g.fillRect(0, py(0), S.w, S.h); g.strokeStyle = INK; g.lineWidth = w; g.beginPath(); g.moveTo(0, py(0)); g.lineTo(S.w, py(0)); g.stroke();
    BLK.forEach(function (b, i) { blok(g, b, i); buzKup(g, b); }); if (raf < 1) { var k = raf * raf * (S.w - px(-3.6) + 40); S.kart(g, px(-3.6) + k, py(2.95), S.w - px(-3.6) + 80, .24 * u, .08 * u, DEMIR2, INK, w); }
    // saat: bir dönüşü bir dakika
    var X = px(0), Y = py(G.sy), r = .72 * u, a = saat * 2 * Math.PI, d = saat * Math.PI / 30; S.daire(g, X, Y, r, KART, INK, w); g.strokeStyle = INK; g.lineCap = 'round'; for (i = 0; i < 12; i++) { var q = i * Math.PI / 6; g.lineWidth = Math.max(1.6, u * .035); g.beginPath(); g.moveTo(X + Math.sin(q) * r * .8, Y - Math.cos(q) * r * .8); g.lineTo(X + Math.sin(q) * r * .68, Y - Math.cos(q) * r * .68); g.stroke(); } g.lineWidth = Math.max(3, u * .075); g.beginPath(); g.moveTo(X, Y); g.lineTo(X + Math.sin(d) * r * .52, Y - Math.cos(d) * r * .52); g.stroke(); g.lineWidth = Math.max(2, u * .04); g.beginPath(); g.moveTo(X, Y); g.lineTo(X + Math.sin(a) * r * .74, Y - Math.cos(a) * r * .74); g.stroke(); S.daire(g, X, Y, u * .07, INK);
    if (tahmin !== null) [0, 1].forEach(function (i) { if (tahmin === i || tahmin === 2) S.bayrak(g, px(BLK[i].x + (i ? 1.82 : -1.82)), py(yarisB), G.bb, i ? -1 : 1, INK); });
  }

  /* ---- 4. adım: kaynayan çorba ve kaşık. Sap, bir boyutlu ısı denklemi: ucu 100 derecede ---- */
  var SN = 48, sapT = new Float64Array(SN), kas = null, kx = -.6, kyy = 0, kyon = 1, kar = 0, yan = 0, elS = 2.95, kabarcik = [], ot = [], corA = 0;
  function sapKur(k) { kas = k; sapT.fill(0); kx = -.6; kyy = 0; kyon = 1; kar = 0; yan = 0; }
  function sapAdim(dt) { var D = (kas === 'demir' ? 1.75 : .0175) * 100, n = Math.max(1, Math.ceil(D * dt / .22)), a = D * dt / n, kay = 1 - .04 * dt / n; while (n--) { var o = sapT[0] = 1; for (var i = 1; i < SN; i++) { var c = sapT[i], s = i < SN - 1 ? sapT[i + 1] : c; sapT[i] = (c + a * (o + s - 2 * c)) * kay; o = c; } } }
  function kasikYer() { var P = [-.55 + 1.3 * kx, 3.74 - .27 * kyy], a = .3 + .1 * kx, d = [Math.sin(a), Math.cos(a)]; return { P: P, d: d, a: a, E: [P[0] + d[0] * elS, P[1] + d[1] * elS] }; }
  function sicakRenk(ad, T) { var c = ad === 'demir' ? DEMIR : TAHTA; return T < .4 ? S.karis(c, ISI, T / .4) : T < .75 ? S.karis(ISI, '#F793A5', (T - .4) / .35) : S.karis('#F793A5', SARI, S.sinir((T - .75) / .25, 0, 1)); }
  function yumruk(g, K, arka) {                                  // sapı kavrayan el; önce avuç (arka), sonra parmaklar
    var u = G.u, w = kalin(.06), c = Math.cos(K.a), s = Math.sin(K.a), kc = yan ? Math.min(1, yan * 5) : 0, tit = yan && !S.az ? Math.sin(yan * 46) * .09 * Math.max(0, 1 - yan / 1.1) : 0, O = [K.E[0] + 1.35 * kc + tit, K.E[1] + .05 * kc], N = function (x, y) { return [px(O[0] + x * c + y * s), py(O[1] - x * s + y * c)]; }, kap = function (L, ek) { g.beginPath(); L.forEach(function (k) { var a = N(k[0], k[1]), b = N(k[2], k[3]); kapsul(g, a[0], a[1], b[0], b[1], k[4] * u + ek); }); }, renk = kc ? '#EE8D86' : TEN;
    if (arka) { var a = N(1.45, .1), b = N(1.45, -.75), d = [Math.max(S.w + 60, px(6)), py(7.4)], e = [Math.max(S.w + 60, px(6)), py(5.4)]; S.sekil(g, [a, d, e, b], KOL, INK, w); var L = [[.62, -.28, .62, .3, .52], [.8, -.3, 1.3, -.32, .36]]; kap(L, w); g.fillStyle = INK; g.fill(); kap(L, 0); g.fillStyle = renk; g.fill(); S.sekil(g, [N(1.24, .24), N(1.86, .28), N(1.86, -.94), N(1.24, -.9)], TUT, INK, w); return; }
    [[.55, -.5, -.14, -.52, .175], [.55, -.17, -.19, -.18, .185], [.55, .16, -.19, .16, .185], [.55, .48, -.12, .5, .175]].forEach(function (k) { kap([k], w); g.fillStyle = INK; g.fill(); kap([k], 0); g.fillStyle = renk; g.fill(); }); var B = [[.66, -.27, .66, .3, .45]]; kap(B, 0); g.fillStyle = renk; g.fill();
    if (kc && yan < 1.5) { g.strokeStyle = ISI; g.lineWidth = Math.max(3, u * .07); g.lineCap = 'round'; [[-.05, .95, -.2, 1.3], [.38, 1, .42, 1.38], [.8, .86, 1.02, 1.17]].forEach(function (q) { var p = N(q[0], q[1]), r = N(q[2], q[3]); g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(r[0], r[1]); g.stroke(); }); S.yaz(g, 'Ay!', px(O[0] - 2.35), py(O[1] + .55), Math.max(20, u * .6), 'center', INK); }
  }
  function corbaSahne(g, dt) {
    var u = G.u, w = kalin(), X = px(-.3), Yk = py(3.74), rx = 2.5 * u, ry = .52 * u, K = kas ? kasikYer() : null, i, t = S.az ? 0 : S.t; if (kas) { sapAdim(dt); if (yan) yan += dt; kyy += (kyon * Math.sqrt(Math.max(0, 1 - kx * kx)) - kyy) * Math.min(1, dt * 9); }
    g.fillStyle = YER; g.fillRect(0, py(0), S.w, S.h); g.strokeStyle = INK; g.lineWidth = w; g.beginPath(); g.moveTo(0, py(0)); g.lineTo(S.w, py(0)); g.stroke();
    // ocak, alevler
    g.lineCap = 'round'; for (i = 0; i < 5; i++) S.alev(g, X + (i - 2) * .82 * u, py(.3), .62 * u); g.lineWidth = Math.max(6, u * .15); g.beginPath(); g.moveTo(X - 2.3 * u, py(.22)); g.lineTo(X + 2.3 * u, py(.22)); g.moveTo(X - 2.3 * u, py(.22)); g.lineTo(X - 2.3 * u, py(1.0)); g.moveTo(X + 2.3 * u, py(.22)); g.lineTo(X + 2.3 * u, py(1.0)); g.stroke();
    // tencere
    [-1, 1].forEach(function (y) { g.strokeStyle = INK; g.lineWidth = .24 * u + 2 * w; g.beginPath(); g.moveTo(X + y * 2.5 * u, py(3.05)); g.quadraticCurveTo(X + y * 3.35 * u, py(3.05), X + y * 2.55 * u, py(2.45)); g.stroke(); g.strokeStyle = '#4E6491'; g.lineWidth = .24 * u; g.stroke(); });
    g.beginPath(); g.moveTo(X - rx, Yk); g.lineTo(X - rx, py(1.45)); g.quadraticCurveTo(X - rx, py(1), X - rx + .5 * u, py(1)); g.lineTo(X + rx - .5 * u, py(1)); g.quadraticCurveTo(X + rx, py(1), X + rx, py(1.45)); g.lineTo(X + rx, Yk); g.closePath(); g.fillStyle = '#5D76A8'; g.fill(); g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = 'round'; g.stroke(); g.strokeStyle = '#8CA3CF'; g.lineWidth = Math.max(4, u * .13); g.beginPath(); g.moveTo(X - rx + .42 * u, py(2.75)); g.lineTo(X - rx + .42 * u, py(1.75)); g.stroke();
    S.oval(g, X, Yk, rx, ry, 0, '#3E5383', INK, w); S.oval(g, X, Yk + .06 * u, rx * .925, ry * .82, 0, '#E9DD94', null); g.save(); g.beginPath(); g.ellipse(X, Yk + .06 * u, rx * .925, ry * .82, 0, 0, 7); g.clip();
    // çorbanın dönüşü, otlar, kabarcıklar
    if (kas && !yan) corA += Math.abs(kx - (corbaSahne.kx === undefined ? kx : corbaSahne.kx)) * .5; corbaSahne.kx = kx; g.strokeStyle = '#CDBE6C'; g.lineWidth = Math.max(2.5, u * .06); for (i = 0; i < 3; i++) { var a0 = corA * (1.2 - i * .2) + i * 2.1; g.beginPath(); g.ellipse(X, Yk + .06 * u, rx * (.3 + .21 * i), ry * (.26 + .19 * i), 0, a0, a0 + 2.2); g.stroke(); }
    for (i = 0; i < 9; i++) { var q = i * 2.4 + corA * (.9 + (i % 3) * .15), R = .25 + .6 * ((i * .37) % 1); S.oval(g, X + Math.cos(q) * R * rx * .92, Yk + .06 * u + Math.sin(q) * R * ry * .8, .09 * u, .045 * u, q, '#5E8F4E', null); }
    for (i = 0; i < 7; i++) { var f = (t * .9 + i * .37) % 1, bxx = ((i * .618 + Math.floor(t * .9 + i * .37) * .31) % 1 - .5) * 1.5, byy = ((i * .41 + Math.floor(t * .9 + i * .37) * .53) % 1 - .5) * 1.1; if (f < .8) S.oval(g, X + bxx * rx * .85, Yk + .06 * u + byy * ry * .7, .17 * u * f, .1 * u * f, 0, '#F6EFBF', '#B9A955', Math.max(1.6, u * .03)); } g.restore();
    if (K) {
      var ha = kas === 'demir' ? .125 : .17, n = [K.d[1], -K.d[0]], T = function (s, y) { return [px(K.P[0] + K.d[0] * s + n[0] * y), py(K.P[1] + K.d[1] * s + n[1] * y)]; }, UZ = 4; yumruk(g, K, true); g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 2 * ha * u + 2 * w; var A = T(0, 0), B = T(UZ, 0); g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.stroke(); S.daire(g, B[0], B[1], ha * u, sicakRenk(kas, sapT[40])); g.lineWidth = 2 * ha * u; g.lineCap = 'butt';
      for (i = 0; i < 40; i++) { A = T(i * .1, 0); B = T(Math.min(UZ, (i + 1.25) * .1), 0); g.strokeStyle = sicakRenk(kas, sapT[i]); g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.stroke(); } g.beginPath(); g.ellipse(px(K.P[0]), py(K.P[1]) - 1, .36 * u, .24 * u, 0, 0, Math.PI); g.fillStyle = '#E9DD94'; g.fill(); g.strokeStyle = '#CDBE6C'; g.lineWidth = Math.max(2.5, u * .05); g.lineCap = 'round'; g.beginPath(); g.ellipse(px(K.P[0]), py(K.P[1]), .38 * u, .12 * u, 0, -.35, Math.PI + .35); g.stroke(); yumruk(g, K, false);
    }
    // buhar
    g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = Math.max(4, u * .1); g.lineCap = 'round'; [-1.75, 1.5].forEach(function (x, i) { var y0 = 4.5 + (S.az ? 0 : .12 * Math.sin(t * 1.6 + i * 2)); g.beginPath(); for (var j = 0; j <= 12; j++) { var y = y0 + j * .1; g.lineTo(X + (x + .14 * Math.sin(j * .55 - t * 3 + i)) * u, py(y)); } g.stroke(); });
  }

  /* ---- 5. adım: iki kardan adam ---- */
  function kardan(g, x, palto) {
    var u = G.u, w = kalin(), X = px(x), K = '#F6FAFE', t = S.az ? 0 : S.t, y1 = 1.12, y2 = 2.86, y3 = 4.18; if (!palto) { g.strokeStyle = '#6B4A35'; g.lineWidth = Math.max(4.5, u * .11); g.lineCap = 'round'; [-1, 1].forEach(function (d) { g.beginPath(); g.moveTo(X + d * .75 * u, py(3)); g.lineTo(X + d * 1.65 * u, py(3.62)); g.moveTo(X + d * 1.32 * u, py(3.4)); g.lineTo(X + d * 1.38 * u, py(3.85)); g.stroke(); }); }
    S.daire(g, X, py(y1), 1.28 * u, K, INK, w); S.daire(g, X, py(y2), .96 * u, K, INK, w);
    if (palto) {
      g.lineCap = g.lineJoin = 'round'; [-1, 1].forEach(function (d) { [[INK, .56 * u + 2 * w], [KIRMIZI, .56 * u]].forEach(function (k) { g.strokeStyle = k[0]; g.lineWidth = k[1]; g.beginPath(); g.moveTo(X + d * .72 * u, py(3.12)); g.quadraticCurveTo(X + d * 1.5 * u, py(2.75), X + d * 1.52 * u, py(1.95)); g.stroke(); }); S.daire(g, X + d * 1.52 * u, py(1.62), .24 * u, '#3D5A96', INK, w * .8); });
      g.beginPath(); g.moveTo(X - .66 * u, py(3.6)); g.quadraticCurveTo(X - 1.08 * u, py(3.1), X - 1.02 * u, py(2.5)); g.lineTo(X - 1.42 * u, py(.82)); g.quadraticCurveTo(X, py(.5), X + 1.42 * u, py(.82)); g.lineTo(X + 1.02 * u, py(2.5)); g.quadraticCurveTo(X + 1.08 * u, py(3.1), X + .66 * u, py(3.6)); g.closePath(); g.fillStyle = KIRMIZI; g.fill(); g.strokeStyle = INK; g.lineWidth = w; g.stroke(); g.beginPath(); g.moveTo(X, py(3.4)); g.lineTo(X, py(.68)); g.stroke(); [2.75, 2.1, 1.45].forEach(function (y) { S.daire(g, X + .24 * u, py(y), .105 * u, SARI, INK, w * .7); });
      var s = Math.sin(t * 2) * .05; S.sekil(g, [[X - .5 * u, py(3.62)], [X - .12 * u, py(3.55)], [X + (-.24 + s) * u, py(2.62)], [X + (-.62 + s) * u, py(2.68)]], '#3D5A96', INK, w * .8); S.kart(g, X - .74 * u, py(3.8), 1.48 * u, .42 * u, .2 * u, '#3D5A96', INK, w * .9);
    } else [2.55, 3.05].forEach(function (y) { S.daire(g, X, py(y), .1 * u, INK); });
    S.daire(g, X, py(y3), .7 * u, K, INK, w); if (palto) S.kart(g, X - .74 * u, py(3.8), 1.48 * u, .4 * u, .2 * u, '#3D5A96', INK, w * .9); var goz = (t % 4.2) > 4.05 ? .02 : .085; [-1, 1].forEach(function (d) { S.oval(g, X + d * .24 * u, py(4.42), .085 * u, goz * u, 0, INK, null); }); S.sekil(g, [[X, py(4.33)], [X + .62 * u, py(4.19)], [X, py(4.14)]], '#E0708B', INK, w * .75); g.beginPath(); g.arc(X - .02 * u, py(4.24), .32 * u, .7, 2.1); g.strokeStyle = INK; g.lineWidth = Math.max(2.6, u * .05); g.stroke();
    S.kart(g, X - .46 * u, py(5.5), .92 * u, .78 * u, .08 * u, INK, INK, 1); S.kart(g, X - .8 * u, py(4.82), 1.6 * u, .18 * u, .09 * u, INK, INK, 1); g.fillStyle = palto ? SARI : '#7C93BF'; g.fillRect(X - .46 * u, py(5.02), .92 * u, .15 * u);
  }
  function kardanSahne(g) { var u = G.u; S.gunes(g, G.gx, G.gy, G.gr); g.fillStyle = '#EDF3FA'; g.beginPath(); g.moveTo(0, S.h); g.lineTo(0, py(.5)); g.quadraticCurveTo(px(-4), py(-.02), px(0), py(.16)); g.quadraticCurveTo(px(3.6), py(.3), S.w, py(.05)); g.lineTo(S.w, S.h); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = kalin(); g.beginPath(); g.moveTo(-9, py(.5)); g.quadraticCurveTo(px(-4), py(-.02), px(0), py(.16)); g.quadraticCurveTo(px(3.6), py(.3), S.w + 9, py(.05)); g.stroke(); kardan(g, -2.05, false); kardan(g, 2.1, true); }

  function ciz(g, dt) { g.fillStyle = KAGIT; g.fillRect(0, 0, S.w, S.h); if (G.bak) G.bak(dt); ({ sira: siraSahne, kamera: kameraSahne, buz: buzSahne, corba: corbaSahne, kardan: kardanSahne })[sahne](g, dt); }
  function yerles() {
    var ust = S.dik ? S.ust + 6 : S.kisa ? 40 : 46, alt = S.h - (S.dik ? (sahne === 'sira' ? 190 : sahne === 'buz' && S.w >= 350 ? 190 : S.altta + 4) : S.kisa ? 12 : 20), en = S.dik ? S.w - 18 : S.w * .555, orta = S.dik ? S.w / 2 : S.w * .708;
    function kur(h, w, y0, k) { var u = G.u = Math.min((alt - ust) / h, en / w); G.x = orta + (k || 0) * u; G.y = alt - ((alt - ust) - h * u) * (S.dik ? .5 : .5) - y0 * u; }
    if (sahne === 'sira') { kur(6.7, 8.6, .35, .2); G.pan = Math.max(44, G.u * 1.3); if (tut) tutYer(); }
    if (sahne === 'kamera') { if (S.dik) { kur(10.6, 10.3, 3.05); G.y = ust + 7.4 * G.u + Math.max(0, (S.h - 90 - ust - 10.9 * G.u) * .3); } else kur(6.5, 10.3, -.95); G.el0 = S.dik ? [0, -2.35] : [bx(S.w * (S.kisa ? .21 : .235)), by(S.h - (S.kisa ? 1.3 : 1.75) * G.u)]; if (EL.x === null || !EL.oynadi) { EL.x = G.el0[0]; EL.y = G.el0[1]; } if (tut) tutYer(); }
    if (sahne === 'buz') { kur(6.1, 8.9, .45); G.sy = 4.45; G.bb = Math.max(38, G.u * .95); }
    if (sahne === 'corba') { kur(8.2, 7.6, .35, -.2); if (tut) tutYer(); }
    if (sahne === 'kardan') { kur(6.2, 8, .45); G.gr = S.sinir(G.u * .5, 20, 60); G.gx = px(.02); G.gy = py(S.dik ? 6.2 : 5.35); }
  }
  function tutYer() { if (sahne === 'sira') { var tu = Math.max(G.u, 46); tut.yer(px(ter.x) + 1.9 * tu, py(ter.y) - .62 * tu); } if (sahne === 'kamera') tut.yer(px(EL.x), py(EL.y - .75)); if (sahne === 'corba') { var E = kasikYer().E; tut.yer(px(E[0]), py(E[1])); } }
  function sifirla(s) { sahne = s; tahmin = null; tut = null; ter = null; okunan = []; kas = null; yan = 0; corA = 0; G.bak = null; yerles(); }

  var adimlar = [
    /* 1. Termometre ne diyor? */
    { iki: 2, gir: function () {
        sifirla('sira'); var self = this, bitti = false;
        S.de('Sıranın önce demirine, sonra tahtasına dokun. Hangisi daha soğuk?');
        S.secenek(['Demir', 'Tahta', 'Aynı'], sec);
        function koy(x, y) { ter.x = S.sinir(x, -4.3, 1.42); ter.y = S.sinir(y, .2, 5.5); tutYer(); }
        function sec(i) {
          S.dugmeSayisi(1); tahmin = ['demir', 'tahta', 'aynı'][i]; ter = { x: -1.2, y: 3.35, n: '', sure: 0 }; S.de('Bakalım termometre ne diyor?', 'Ucunu önce demire, sonra tahtaya değdir.');
          tut = S.tut({ ad: 'Termometre', cap: 96, cek: function (X, Y) { var u = Math.max(G.u, 46); koy(bx(X - 1.9 * u), by(Y + .62 * u)); }, tus: function (a, b) { koy(ter.x + a * .25, ter.y - b * .25); } }); tutYer(); var bek = 0;
          G.bak = function (dt) { if (okunan.length < 2) return; bek += dt; if (bek < .5) return; G.bak = null; bitti = true; self.ileri = null; S.de(i === 2 ? 'Bildin, ikisi de aynı sıcaklıkta!' : 'İkisi de aynı sıcaklıkta!', 'Peki demire dokununca elin neden üşüdü?'); S.devam(); };
          self.ileri = function () { if (!bitti) { var h = okunan.some(function (o) { return o.n === 'demir'; }) ? [-.75, 4.92] : [-2.3, 2.6], a = [ter.x, ter.y]; S.yuru(0, 1, 800, function (k) { koy(S.ara(a[0], h[0], k), S.ara(a[1], h[1], k)); }); S._yol = S.t + 2.2; } return true; };
        }
        this.ileri = function () { sec(0); };
      } },
    /* 2. Isı kamerası */
    { gir: function () {
        kameraKur(); EL.oynadi = false; sifirla('kamera'); var self = this, bitti = false, ilk = null, bek = 0;
        S.de('Elini ikisine de koy, biraz bekle.', 'Isı kamerasında sarı sıcak, lacivert soğuk.');
        function koy(x, y) { EL.oynadi = true; EL.x = S.sinir(x, Math.min(-4, G.el0[0]), 4); EL.y = S.sinir(y, G.el0[1] - .2, 3.6); tutYer(); }
        tut = S.tut({ ad: 'Elin', cap: Math.max(92, Math.min(150, G.u * 2.3)), cek: function (X, Y) { koy(bx(X), by(Y) + .75); }, tus: function (a, b) { koy(EL.x + a * .3, EL.y - b * .3); } }); tutYer();
        G.bak = function (dt) {
          var a = LEV[0].sure, b = LEV[1].sure; if (!ilk && Math.max(a, b) > 1.6) { ilk = a > b ? 'demir' : 'tahta'; if (Math.min(a, b) < .8) S.de(a > b ? 'Isı demirin her yanına yayıldı, elin soğudu.' : 'Tahtada ısı elinin altında kaldı.', a > b ? 'Şimdi tahtaya koy.' : 'Şimdi demire koy.'); }
          if (a < 1.5 || b < 1.5) return; bek += dt; if (bek < .4) return; G.bak = null; bitti = true; self.ileri = null; S.de('Demir, elinin ısısını hemen alıp götürüyor.', 'Üşüten soğukluk değil, giden ısı.'); S.devam(); };
        this.ileri = function () { if (!bitti) { var h = LEV[0].sure < 1.5 ? [-2.4, 2.45] : [2.4, 2.45], a = [EL.x, EL.y]; S.yuru(0, 1, 900, function (k) { koy(S.ara(a[0], h[0], k), S.ara(a[1], h[1], k)); }); S._yol = S.t + 3; } return true; };
      } },
    /* 3. İki eş buz */
    { iki: true, gir: function () {
        buzKur(); sifirla('buz'); var self = this;
        S.de('İki eş buz. Hangisi önce erir?'); S.secenek(['Demirdeki', 'Tahtadaki', 'Aynı anda'], sec);
        function sec(i) { S.dugmeSayisi(1); tahmin = i; S.de('Bayrak tahmininde. Buzları koy.'); S.dugme('Koy', birak); self.ileri = null; }
        function birak() {
          S.dugme(null); dus = 1; S.de('Kızıl oklar, buza giden ısıyı gösteriyor.', 'Saate bak: Zaman hızlı akıyor.'); self.ileri = function () { return true; }; var bek = 0;
          G.bak = function (dt) { if (BLK[0].m > 0) return; bek += dt; if (bek < .5) return; G.bak = null; self.ileri = null; S.de(tahmin === 0 ? 'Bildin! Soğuk gelen demir buzu daha çabuk eritti.' : 'Soğuk gelen demir buzu daha çabuk eritti!', 'Demir, ısıyı buza da çabucak taşıyor.'); S.devam(); };
        }
        this.ileri = function () { sec(1); };
      } },
    /* 4. İletken ve yalıtkan */
    { gir: function () {
        sifirla('corba'); var self = this, denendi = {}, bitti = false, bekliyor = false, AD = { demir: 'Demir kaşık', tahta: 'Tahta kaşık' };
        S.de('Kaynayan çorbayı elin yanmadan karıştır. Hangi kaşık?'); goster(['demir', 'tahta']);
        function goster(L) { if (L.length > 1) S.secenek(['Demir', 'Tahta'], function (i) { sec(L[i]); }); else S.dugme(AD[L[0]], function () { S.dugme(null); sec(L[0]); }); bekliyor = true; }
        function kaydir(k) { var e = S.sinir(k, -1, 1), d = e - kx; if (yan || bitti && !kas) return; if (Math.abs(d) > .004) kyon = d > 0 ? 1 : -1; kx = e; kar += Math.min(Math.abs(d), .12); tutYer(); }
        function sec(k) {
          bekliyor = false; S.dugmeSayisi(1); sapKur(k); yerles(); S.de(k === 'demir' ? 'Demir kaşıkla karıştır.' : 'Tahta kaşıkla karıştır.', 'Kaşığı tut, bir sağa bir sola götür.'); if (tut) tut.sil(); var x0 = 0, sure = 0;
          tut = S.tut({ ad: AD[k], cap: 104, cek: function (X) { kaydir((bx(X) + .55 - Math.sin(.3) * elS) / (1.3 + .1 * elS)); }, tus: function (a) { kaydir(kx + a * .3); } }); tutYer();
          G.bak = function (dt) {
            sure += dt; if (k === 'demir' && !yan && sapT[Math.round(elS / .1)] > .35) { yan = .001; tut.sil(); tut = null; denendi.demir = true; G.bak = null; S.de('Isı demir saptan eline geldi!'); if (denendi.tahta) S.sonra(2300, sonuc); else S.sonra(1300, function () { S.de('Isı demir saptan eline geldi!', 'Bir de tahta kaşıkla dene.'); goster(['tahta']); }); }
            if (k === 'tahta' && kar > 9 && sure > 3.6) { denendi.tahta = true; G.bak = null; S.de('Karıştırdın, elin yanmadı!'); if (denendi.demir) S.sonra(1700, sonuc); else S.sonra(1300, function () { S.de('Karıştırdın, elin yanmadı!', 'Demir kaşıkla ne olurdu? Dene.'); tut.sil(); tut = null; goster(['demir']); }); }
          };
        }
        function sonuc() { bitti = true; self.ileri = null; S.de('Isıyı çabuk taşıyana ısı iletkeni, zor taşıyana ısı yalıtkanı denir.', 'Demir iletken, tahta yalıtkan.'); S.devam(); }
        this.ileri = function () { if (!bitti) { if (bekliyor || !kas) { S.dugme(null); sec(denendi.demir ? 'tahta' : 'demir'); } S.yuru(0, 1, 4200, function (k) { if (!yan && !bitti) kaydir(-.6 * Math.cos(k * 26) - .3 * Math.sin(k * 26)); }); S._yol = S.t + 5.2; } return true; };
      } },
    /* 5. Son soru */
    { son: true, gir: function () { sifirla('kardan'); S.de('Kardan adama palto giydirsek daha çabuk mu erir?', 'Yanındakiyle konuş. Palto ısıyı ne yapar?'); S.bitir({}); } }
  ];
  S.kur({ sutun: true, kagit: KAGIT, yazi: INK, altyazi: INK, odak: INK, yerles: yerles, ciz: ciz, adimlar: adimlar });
  window.__D = { G: G, LEV: function () { return LEV; }, HT: function () { return HT; }, EL: EL, ter: function () { return ter; }, okunan: function () { return okunan; }, BLK: function () { return BLK; }, sapT: sapT, kasikYer: kasikYer, tut: function () { return tut; }, kar: function () { return kar; } };
})();

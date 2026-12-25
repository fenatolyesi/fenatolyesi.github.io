// başlık: Beyaz ışığın içinde ne var?
// araç
(function () {
  'use strict';
  var KAGIT = '#241B2E', YAZI = '#F6F2FA', INK = '#0E0914', TUT = '#FF7033', CAM = '#D3E2FF', DUVAR = '#41355A', METAL = '#9A90B6', MAVI = '#4E8FD0';
  var G = {}, sahne = 'isik', RAD = Math.PI / 180, kirli = true, netle = 0, tahmin = null, kol = null, topuz = null, faz = 0, hiz = 0, damla = [], K = null, YW = [], NW = 0;
  var px = function (x) { return G.x + x * G.u; }, py = function (y) { return G.y + y * G.u; };

  /* ---- Işığın renkleri: göz duyarlığından (CIE 1931, Wyman ve ark. yaklaşımı). Hepsi üst üste gelince tam beyaz eder. ---- */
  var N = 104, KIR = [], C = [[], [], []], M = 8;
  (function () {
    var b = function (x, m, s1, s2) { var t = (x - m) / (x < m ? s1 : s2); return Math.exp(-.5 * t * t); }, i, k;
    for (i = 0; i < N; i++) {
      var l = 410 + 282 * i / (N - 1), X = 1.056 * b(l, 599.8, 37.9, 31) + .362 * b(l, 442, 16, 26.7) - .065 * b(l, 501.1, 20.4, 26.2), Y = .821 * b(l, 568.8, 46.9, 40.5) + .286 * b(l, 530.9, 16.3, 31.1), Z = 1.217 * b(l, 437, 11.8, 36) + .681 * b(l, 459, 26, 13.8);
      var c = [3.2406 * X - 1.5372 * Y - .4986 * Z, -.9689 * X + 1.8758 * Y + .0415 * Z, .0557 * X - .204 * Y + 1.057 * Z], m = Math.min(c[0], c[1], c[2], 0), e; c = c.map(function (v) { return Math.max(0, v - m * .04); }); e = Math.pow(Math.max(c[0], c[1], c[2], .02), -.55) * S.yumusak(i / 9) * S.yumusak((N - 1 - i) / 7);   // uçlardaki mor ve kızıl da seçilsin
      for (k = 0; k < 3; k++) C[k].push(c[k] * e); KIR.push(1.0337 + 273 / l);            // kırılma indisi: camdaki gibi mora doğru artar, fark göz için büyütüldü
    }
    for (k = 0; k < 3; k++) { var s = 0; C[k].forEach(function (v) { s += v; }); C[k] = C[k].map(function (v) { return v / s; }); }
  })();
  var gama = function (v) { return Math.pow(S.sinir(v, 0, 1), 1 / 2.2); };
  function renk(k, a) { var i = S.sinir(k, 0, 1) * (N - 1), j = Math.floor(i), f = i - j, c = [0, 1, 2].map(function (q) { return S.ara(C[q][j], C[q][Math.min(N - 1, j + 1)], f); }), m = Math.max(c[0], c[1], c[2]), s = Math.min(1, m * N * .9); c = c.map(function (v) { return Math.round(255 * gama(v / m * s)); }); return 'rgba(' + c.join() + ',' + (a === undefined ? 1 : a) + ')'; }

  /* ---- Işın izleme: Snell yasası, tam yansıma, ince mercek, delikli kart ---- */
  function ucgen(p) { var a = p.a, t = p.ters ? -1 : 1, h = a / Math.sqrt(3) * t; return [[p.x, p.y - h], [p.x + a / 2 * t, p.y + h / 2], [p.x - a / 2 * t, p.y + h / 2]]; }      // saat yönünde
  function gec(p, d, T, n, P) {                                   // ışını prizmadan geçirir, köşe noktalarını P'ye ekler; yolun adını döndürür
    var ic = false, ad = '';
    for (var tur = 0; tur < 6; tur++) {
      var en = 1e9, NN = null, i, e = -1; for (i = 0; i < 3; i++) { var A = T[i], B = T[(i + 1) % 3], ex = B[0] - A[0], ey = B[1] - A[1], L = Math.hypot(ex, ey), nx = ey / L, ny = -ex / L, c = d[0] * nx + d[1] * ny; if (ic ? c <= 1e-9 : c >= -1e-9) continue; var t = ((A[0] - p[0]) * nx + (A[1] - p[1]) * ny) / c; if (t < 1e-6 || t >= en) continue; var qx = p[0] + d[0] * t - A[0], qy = p[1] + d[1] * t - A[1], s = (qx * ex + qy * ey) / (L * L); if (s < -1e-9 || s > 1 + 1e-9) continue; en = t; NN = [nx, ny]; e = i; }
      if (!NN) return ad; p = [p[0] + d[0] * en, p[1] + d[1] * en]; P.push(p); ad += e;
      var yn = ic ? -1 : 1, Nx = NN[0] * yn, Ny = NN[1] * yn, ci = -(d[0] * Nx + d[1] * Ny), r = ic ? n : 1 / n, k = 1 - r * r * (1 - ci * ci);
      if (k < 0) { d = [d[0] + 2 * ci * Nx, d[1] + 2 * ci * Ny]; ad += 'r'; continue; }
      var q = r * ci - Math.sqrt(k); d = [r * d[0] + q * Nx, r * d[1] + q * Ny]; ic = !ic; G.d = d; if (!ic) return ad;
    }
    return ad + '!';
  }
  function yol(p, d, n) {
    var P = [p], ad = '';
    for (var i = 0; i < K.el.length; i++) {
      var o = K.el[i], s = P[P.length - 1], t, y;
      if (o.tur === 'prizma') { G.d = null; var a = gec(s, d, o.T, n, P); if (a) { if (!G.d || a.slice(-1) === '!') return { P: P, ad: a + 'x', d: null }; d = G.d; } ad += '|' + a; }
      else { if (d[0] < .02) return { P: P, ad: ad + 'x', d: null }; t = (o.x - s[0]) / d[0]; y = s[1] + d[1] * t; if (t <= 0) { ad += '|'; continue; }
        if (o.tur === 'kart') { P.push([o.x, y]); if (Math.abs(y - o.y) > o.bos / 2 && Math.abs(y - o.y) < o.h / 2) return { P: P, ad: ad + 'k', d: null }; ad += '|'; }
        else if (Math.abs(y - o.y) < o.h / 2) { P.push([o.x, y]); var m = d[1] / d[0] - (y - o.y) / o.f, L = Math.hypot(1, m); d = [1 / L, m / L]; ad += '|m'; } else ad += '|'; }
    }
    s = P[P.length - 1]; if (d[0] < .02) return { P: P, ad: ad + 'x', d: null }; t = (K.xw - s[0]) / d[0]; P.push([K.xw, s[1] + d[1] * t]); return { P: P, ad: ad + 'w', d: d };
  }

  /* ---- Işık alanı: her renk için demetin iki kenarı izlenir, sütun sütun toplanır. Toplama ışıkta yapılır, sonra ekrana çevrilir; bu yüzden renkler basamaksız geçer. ---- */
  var alan = document.createElement('canvas'), KC = [0, 1, 2, 3, 4].map(function () { return document.createElement('canvas'); }), serit = document.createElement('canvas'), actx = alan.getContext('2d'), sctx = serit.getContext('2d'), ID = null, SD = null, D = null, C0 = null, C1 = null, bw = 0, bh = 0, EN = 24;
  var LUT = new Uint8ClampedArray(4096 * 1), LF = new Float32Array(4097), GUR = new Float32Array(2048); (function () { var r = S.rasgele(77), i; for (i = 0; i <= 4096; i++) LF[i] = 255 * Math.pow(1 - Math.exp(-i / 512), 1 / 2.2); for (i = 0; i < 2048; i++) GUR[i] = r() - .5; })();
  var ton = function (e) { e *= 512; return e >= 4095 ? 255 : LF[e | 0] + (LF[(e | 0) + 1] - LF[e | 0]) * (e - (e | 0)); };
  var kat = 1, sureO = 0;                                         // yavaş bilgisayarda hareket ederken çözünürlük kendiliğinden düşer, durunca yine keskinleşir
  function isikla(ince) {                                         // ince: hareket durunca ekranın gerçek pikselleriyle bir kez daha
    kirli = false; var T0 = performance.now(), F = K.fener, x0 = F.x, en = K.xw - x0, a = F.a, d0 = [Math.cos(a), Math.sin(a)], i, j, w = F.w, pk = Math.min(2, window.devicePixelRatio || 1), W = Math.round(ince ? Math.min(1150, en * G.u * pk) : Math.min(680, en * G.u * Math.min(1.4, pk)) * kat), q = W / en, H = Math.round(K.h * q), sat = (H + 3) * 3;
    if (W !== bw || H !== bh) { bw = alan.width = W; bh = alan.height = H; serit.width = EN; serit.height = H; ID = actx.createImageData(W, H); SD = sctx.createImageData(EN, H); D = new Float32Array(W * sat); C0 = new Int32Array(W); C1 = new Int32Array(W); }
    C0.fill(H); C1.fill(-1); K.el.forEach(function (o) { if (o.tur === 'prizma') o.T = ucgen(o); }); YW = []; NW = 0;
    for (i = 0; i < N; i++) {
      var R = []; for (j = 0; j <= M; j++) { var s = w * (j / M - .5); R.push(yol([x0 - d0[1] * s, F.y + d0[0] * s], d0, KIR[i])); }
      var o0 = R[M / 2]; YW.push(o0.d ? o0.P[o0.P.length - 1][1] : null); if (o0.d) NW++; G.ad = o0.ad;
      for (j = 0; j < M;) { var j1 = j; while (j1 < M && R[j1 + 1].ad === R[j].ad) j1++; if (j1 > j) kosu(R[j].P, R[j1].P, i, q, x0, sat); j = Math.max(j1, j + 1); if (j1 === j - 1 && j1 < M && R[j].ad !== R[j1].ad) continue; }
    }
    // sütunları topla, ekrana çevir
    var V = ID.data, SV = SD.data, X, y, o, r, g, b, z = 0, y1; V.fill(0); SV.fill(0);
    for (X = 0; X < W; X++) {
      if (C1[X] < 0) continue; r = g = b = 0; o = X * sat + C0[X] * 3; y1 = Math.min(H + 2, C1[X] + 1);
      for (y = C0[X]; y <= y1; y++) {
        r += D[o]; g += D[o + 1]; b += D[o + 2]; D[o] = D[o + 1] = D[o + 2] = 0; o += 3; if (y >= H || (r < 1e-5 && g < 1e-5 && b < 1e-5)) continue; var p = (y * W + X) * 4, n = GUR[z = (z + 1) & 2047]; V[p] = ton(r > 0 ? r : 0) + n; V[p + 1] = ton(g > 0 ? g : 0) + n; V[p + 2] = ton(b > 0 ? b : 0) + n; V[p + 3] = 255;
        if (X === W - 1) for (var e = 0; e < EN; e++) { var pr = Math.min(1, 5 * (e + .5) / EN, 5 * (1 - (e + .5) / EN)) * 2, u = (y * EN + e) * 4, R1 = ton(Math.max(0, r) * pr), G1 = ton(Math.max(0, g) * pr), B1 = ton(Math.max(0, b) * pr), m = Math.max(R1, G1, B1, 1); SV[u] = R1 / m * 255; SV[u + 1] = G1 / m * 255; SV[u + 2] = B1 / m * 255; SV[u + 3] = m; }   // duvarın rengi ışığa karışmasın
      }
    }
    actx.putImageData(ID, 0, 0); sctx.putImageData(SD, 0, 0); if (ince) return; netle = .12; KC.forEach(function (c, i) { c.width = Math.ceil(W / (2 << i)); c.height = Math.ceil(H / (2 << i)); var x = c.getContext('2d'); x.globalCompositeOperation = 'copy'; x.drawImage(i ? KC[i - 1] : alan, 0, 0, c.width, c.height); }); for (i = 3; i >= 0; i--) { var c = KC[i], x = c.getContext('2d'); x.globalCompositeOperation = 'source-over'; x.globalAlpha = i ? .62 : .85; x.drawImage(KC[i + 1], 0, 0, c.width, c.height); x.globalAlpha = 1; }
    T0 = performance.now() - T0; sureO = sureO ? S.ara(sureO, T0, .3) : T0; if (sureO > 13 && kat > .62) { kat *= .88; sureO = 0; }
  }
  function kosu(U, L, i, q, x0, sat) {                            // U ve L arasını i rengiyle doldur (x artarak giden iki kırık çizgi)
    var a = Math.max(U[0][0], L[0][0]), b = Math.min(U[U.length - 1][0], L[L.length - 1][0]), X0 = Math.max(0, Math.ceil((a - x0) * q - .5)), X1 = Math.min(bw - 1, Math.floor((b - x0) * q - .5)), ku = 0, kl = 0, cr = C[0][i] * PARLA / 2, cg = C[1][i] * PARLA / 2, cb = C[2][i] * PARLA / 2; if (b >= K.xw - .01) X1 = bw - 1;
    for (var X = X0; X <= X1; X++) {
      var x = x0 + (X + .5) / q; while (ku < U.length - 2 && U[ku + 1][0] < x) ku++; while (kl < L.length - 2 && L[kl + 1][0] < x) kl++;
      var A = U[ku], B = U[ku + 1], y1 = (A[1] + (B[1] - A[1]) * (x - A[0]) / ((B[0] - A[0]) || 1e-9)) * q, E = L[kl], F = L[kl + 1], y2 = (E[1] + (F[1] - E[1]) * (x - E[0]) / ((F[0] - E[0]) || 1e-9)) * q; if (y2 < y1) { var t = y1; y1 = y2; y2 = t; }
      if (y2 - y1 < 1.6) { var m = (y1 + y2) / 2; y1 = m - .8; y2 = m + .8; } if (y2 <= 0 || y1 >= bh) continue; y1 -= .5; y2 -= .5; if (y1 < 0) y1 = 0; if (y2 > bh) y2 = bh;   // kenarlar iki piksele yayılır, basamak görünmez
      var o = X * sat, ia = y1 | 0, f = y1 - ia; if (ia < C0[X]) C0[X] = ia; if ((y2 | 0) + 2 > C1[X]) C1[X] = (y2 | 0) + 2; var p = o + ia * 3, e = 1 - f; D[p] += cr * e; D[p + 1] += cg * e; D[p + 2] += cb * e; D[p + 3] += cr; D[p + 4] += cg; D[p + 5] += cb; D[p + 6] += cr * f; D[p + 7] += cg * f; D[p + 8] += cb * f;
      ia = y2 | 0; f = y2 - ia; p = o + ia * 3; e = 1 - f; D[p] -= cr * e; D[p + 1] -= cg * e; D[p + 2] -= cb * e; D[p + 3] -= cr; D[p + 4] -= cg; D[p + 5] -= cb; D[p + 6] -= cr * f; D[p + 7] -= cg * f; D[p + 8] -= cb * f;
    }
  }
  var PARLA = 3;

  /* ---- çizim ---- */
  function fener(g) {
    var F = K.fener, u = G.u; g.save(); g.translate(px(F.x), py(F.y)); g.rotate(F.a); g.lineJoin = 'round'; var h = g.createRadialGradient(0, 0, 3 * u, 0, 0, 44 * u); h.addColorStop(0, 'rgba(255,255,255,.55)'); h.addColorStop(1, 'rgba(255,255,255,0)'); S.daire(g, 0, 0, 44 * u, h);
    S.kart(g, -88 * u, -15 * u, 62 * u, 30 * u, 8 * u, MAVI, INK, 5 * u); S.kart(g, -70 * u, -6 * u, 22 * u, 12 * u, 6 * u, INK); S.sekil(g, [[-30 * u, -15 * u], [-6 * u, -24 * u], [0, -24 * u], [0, 24 * u], [-6 * u, 24 * u], [-30 * u, 15 * u]], '#C9D5DA', INK, 5 * u); g.fillStyle = '#FFFFFF'; g.fillRect(-4 * u, -19 * u, 6 * u, 38 * u); g.restore();
  }
  function camYol(g, L) { g.beginPath(); L.forEach(function (p, i) { g[i ? 'lineTo' : 'moveTo'](px(p[0]), py(p[1])); }); g.closePath(); }
  function prizmaCiz(g, o) {
    var T = ucgen(o), u = G.u, h = g.createLinearGradient(px(o.x - o.a / 2), 0, px(o.x + o.a / 2), 0); h.addColorStop(0, 'rgba(190,212,255,.26)'); h.addColorStop(.5, 'rgba(190,212,255,.10)'); h.addColorStop(1, 'rgba(190,212,255,.18)'); camYol(g, T); g.fillStyle = h; g.fill(); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 12 * u; g.stroke(); g.strokeStyle = CAM; g.lineWidth = 5 * u; g.stroke();
    var c = [o.x, o.y], ic = function (p, k) { return [S.ara(c[0], p[0], k), S.ara(c[1], p[1], k)]; }, a = ic(T[0], .74), b = ic(T[2], .74), s = o.ters ? 1 : 0; g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 4.5 * u; g.lineCap = 'round'; g.beginPath(); g.moveTo(px(S.ara(a[0], b[0], .04 + s * .5)), py(S.ara(a[1], b[1], .04 + s * .5))); g.lineTo(px(S.ara(a[0], b[0], .42 + s * .5)), py(S.ara(a[1], b[1], .42 + s * .5))); g.stroke();
  }
  function mercekYol(g, o) { var h = o.h / 2, e = 21, R = (h * h + e * e) / (2 * e), t = Math.asin(h / R), X = px(o.x), Y = py(o.y), u = G.u; g.beginPath(); g.arc(X - (R - e) * u, Y, R * u, -t, t); g.arc(X + (R - e) * u, Y, R * u, Math.PI - t, Math.PI + t); g.closePath(); }
  function mercekCiz(g, o) { var u = G.u, h = g.createLinearGradient(px(o.x - 20), 0, px(o.x + 20), 0); h.addColorStop(0, 'rgba(190,212,255,.34)'); h.addColorStop(.5, 'rgba(190,212,255,.12)'); h.addColorStop(1, 'rgba(190,212,255,.26)'); mercekYol(g, o); g.fillStyle = h; g.fill(); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 12 * u; g.stroke(); g.strokeStyle = CAM; g.lineWidth = 5 * u; g.stroke(); }
  function sap(g, x, y0, y1) { var u = G.u; g.lineCap = 'round'; [[INK, 15], [METAL, 6]].forEach(function (c) { g.strokeStyle = c[0]; g.lineWidth = c[1] * u; g.beginPath(); g.moveTo(px(x), py(y0)); g.lineTo(px(x), py(y1)); g.stroke(); }); }
  function tutamak(g, X, Y, dort) {                               // dort: her yöne, değilse yukarı aşağı
    var r = 24 * Math.max(.86, S.b); S.daire(g, X, Y, r, TUT); g.strokeStyle = INK; g.lineWidth = Math.max(3, 3.6 * S.b); g.lineCap = g.lineJoin = 'round'; for (var i = 0; i < 4; i++) { if (!dort && i % 2 === 0) continue; g.save(); g.translate(X, Y); g.rotate(i * Math.PI / 2); g.beginPath(); g.moveTo(r * .42, -r * .19); g.lineTo(r * .63, 0); g.lineTo(r * .42, r * .19); g.stroke(); g.restore(); }
  }
  function duvarCiz(g) { var u = G.u; S.kart(g, px(K.xw), py(K.d0), 70 * u, (K.d1 - K.d0) * u, 5 * u, DUVAR, INK, 5 * u); }
  function isikCiz(g, dt) {
    if (kirli) isikla(); else if (netle > 0) { netle -= dt; if (netle <= 0) isikla(true); } var u = G.u, F = K.fener, X = px(F.x), W = (K.xw - F.x) * u, H = K.h * u; duvarCiz(g);
    if (tahmin) { var bx = px(K.bx), by = py(K.h) - 6; S.pankart(g, bx, by, G.pan, tahmin, INK, 1); g.strokeStyle = YAZI; g.lineCap = 'round'; g.lineWidth = Math.max(3.5, G.pan * .06) + 2; g.beginPath(); g.moveTo(bx, by); g.lineTo(bx, by - G.pan); g.stroke(); }
    // saplar ışığın arkasında
    K.el.forEach(function (o) { if (o.sap) sap(g, o.x, o.tur === 'mercek' ? o.y + o.h / 2 : o.y + (o.ters ? o.a / Math.sqrt(3) * 0 : o.a / Math.sqrt(12)), o.y + o.sap); });
    g.save(); g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = true; g.drawImage(alan, X, py(0), W, H); g.save(); S.kartYolu(g, px(K.xw), py(K.d0), 70 * u, (K.d1 - K.d0) * u, 5 * u); g.clip(); g.globalCompositeOperation = 'source-over'; g.drawImage(serit, px(K.xw) + 5 * u, py(0), 60 * u, H); g.restore(); g.globalAlpha = .5; g.drawImage(KC[0], X, py(0), W, H); g.restore();
    duvarKenar(g);
    K.el.forEach(function (o) { if (o.tur === 'prizma') prizmaCiz(g, o); else if (o.tur === 'mercek') mercekCiz(g, o); else kartCiz(g, o); }); fener(g);
    if (kol && kol.acik) tutamak(g, kol.x, kol.y, kol.dort);
  }
  function duvarKenar(g) { var u = G.u; S.kart(g, px(K.xw), py(K.d0), 70 * u, (K.d1 - K.d0) * u, 5 * u, null, INK, 5 * u); }
  function kartCiz(g, o) { var u = G.u, y0 = o.y - o.h / 2, y1 = o.y + o.h / 2, b = o.bos / 2; sap(g, o.x, y1 - 6, o.y + o.sap); [[y0, o.y - b], [o.y + b, y1]].forEach(function (q) { S.kart(g, px(o.x - 7.5), py(q[0]), 15 * u, (q[1] - q[0]) * u, 4 * u, METAL, INK, 5 * u); }); }

  /* ---- Newton çarkı: gözün birleştirme süresi kadar bulanıklaşır ---- */
  var DILIM = ['#FF4A48', '#FF9434', '#FFE647', '#45D465', '#35BEFF', '#6A78F5', '#BE66EE'], PC = null, GOZ = .13;
  function dogrusal(h) { return [1, 3, 5].map(function (i) { return Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2); }); }
  (function () { var L = DILIM.map(dogrusal), a = [.761, .761, 1.014, 1.471, 1.471, .761, .761], T = 0, s = 0, B = []; a.forEach(function (v) { T += v; }); G.bas = a.map(function (v) { var b = s; s += v / T; return b; }); G.pay = a.map(function (v) { return v / T; }); PC = [[0, 0, 0]]; for (var i = 0; i < 720; i++) { var t = (i + .5) / 720, j = 0; while (j < 6 && t >= G.bas[j + 1]) j++; var o = PC[i]; PC.push([o[0] + L[j][0] / 720, o[1] + L[j][1] / 720, o[2] + L[j][2] / 720]); } })();
  function top(t) { var n = Math.floor(t), f = (t - n) * 720, i = Math.floor(f), k = f - i, a = PC[i], b = PC[i + 1], s = PC[720]; return [0, 1, 2].map(function (q) { return n * s[q] + a[q] + (b[q] - a[q]) * k; }); }
  function cark(g, X, Y, R, f, b) {                               // b: bulanıklık (tur)
    var n = b < .002 ? 0 : 160, i, u = R / 200; g.save();
    if (!n) DILIM.forEach(function (r, i) { g.beginPath(); g.moveTo(X, Y); g.arc(X, Y, R, (f + G.bas[i]) * 6.28318530718, (f + G.bas[i] + G.pay[i]) * 6.28318530718 + .006); g.closePath(); g.fillStyle = r; g.fill(); });
    else for (i = 0; i < n; i++) { var t = (i + .5) / n - f, a = top(((t % 1) + 1) % 1 + 2 - b / 2), c = top(((t % 1) + 1) % 1 + 2 + b / 2), k = 1.05 + .5 * Math.min(1, b); g.beginPath(); g.moveTo(X, Y); g.arc(X, Y, R, i / n * 6.28318530718, (i + 1.5) / n * 6.28318530718); g.closePath(); g.fillStyle = 'rgb(' + [0, 1, 2].map(function (q) { return Math.round(255 * gama((c[q] - a[q]) / b * k)); }).join() + ')'; g.fill(); }
    var cz = 1 - S.sinir(b / .1, 0, 1); if (cz > .01) { g.globalAlpha = cz; g.strokeStyle = INK; g.lineWidth = 6 * u; DILIM.forEach(function (r, i) { var t = (f + G.bas[i]) * 6.28318530718; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + Math.cos(t) * R, Y + Math.sin(t) * R); g.stroke(); }); g.globalAlpha = 1; }
    S.daire(g, X, Y, R, null, INK, 9 * u); S.daire(g, X, Y, 20 * u, METAL, INK, 6 * u); g.restore();
  }
  function carkSahne(g, dt) {
    var h = 10 * topuz.k * topuz.k; hiz += (h - hiz) * Math.min(1, dt * 1.6); faz = (faz + hiz * dt) % 1; var R = G.R, X = G.cx, Y = G.cy, u = R / 200, b = Math.min(1, hiz * GOZ); G.bulan = b;
    var L = g.createRadialGradient(X, Y, R * .8, X, Y, R * 1.55); L.addColorStop(0, 'rgba(255,255,255,' + (.06 + .2 * b) + ')'); L.addColorStop(1, 'rgba(255,255,255,0)'); S.daire(g, X, Y, R * 1.55, L);
    g.lineCap = 'round'; [[INK, 24], [METAL, 14]].forEach(function (c) { g.strokeStyle = c[0]; g.lineWidth = c[1] * u; g.beginPath(); g.moveTo(X, Y); g.lineTo(X, Y + R + 34 * u); g.stroke(); }); S.kart(g, X - 74 * u, Y + R + 24 * u, 148 * u, 22 * u, 8 * u, METAL, INK, 6 * u); cark(g, X, Y, R, faz, b); topuz.ciz(g);
  }

  /* ---- son soru: yağmur ve gökkuşağı (güneş arkamızda, bu yüzden görünmüyor) ---- */
  var gokT = null, gokA = '';
  function yagmur(g, dt) {                                        // gök, gökkuşağı ve tepeler değişmez: bir kez çizilip saklanır
    var pk = g.getTransform ? g.getTransform().a : 1, an = [S.w, S.h, pk, G.ufuk, G.kx, G.ky, G.kr, G.tep].join(), w = S.w, h = S.h;
    if (an !== gokA) { gokA = an; gokT = document.createElement('canvas'); gokT.width = Math.round(w * pk); gokT.height = Math.round(h * pk); var c = gokT.getContext('2d'); c.scale(pk, pk); gokCiz(c); }
    g.drawImage(gokT, 0, 0, w, h);
    // yağmur
    if (!S.az) damla.forEach(function (o) { o.y += o.v * dt * h * .9; o.x -= o.v * dt * h * .11; if (o.y > 1.04 * h) { o.y -= 1.08 * h; o.x = o.x0 * w * 1.1; } }); g.lineCap = 'round'; [0, 1].forEach(function (z) { g.beginPath(); damla.forEach(function (o, i) { if (i % 2 !== z || (o.y < G.sozA && o.x < G.sozS)) return; var L = (z ? 15 : 24) * Math.max(.7, S.b); g.moveTo(o.x, o.y); g.lineTo(o.x + L * .12, o.y - L); }); g.strokeStyle = z ? 'rgba(214,226,255,.30)' : 'rgba(224,234,255,.55)'; g.lineWidth = (z ? 2.2 : 3.2) * Math.max(.8, S.b); g.stroke(); });
  }
  function gokCiz(g) {
    var w = S.w, h = S.h, y = G.ufuk, a = g.createLinearGradient(0, 0, 0, y); a.addColorStop(0, '#241B2E'); a.addColorStop(.6, '#3A3558'); a.addColorStop(1, '#6A6F95'); g.fillStyle = a; g.fillRect(0, 0, w, y + 4);
    var X = G.kx, Y = G.ky, R = G.kr, d = R * .13, ic = R - d, k = g.createRadialGradient(X, Y, ic - d * .5, X, Y, R + d * .25), T = d * 1.75, i; k.addColorStop(0, 'rgba(255,255,255,0)'); for (i = 0; i <= 40; i++) { var t = i / 40; k.addColorStop(.286 + t * .571, renk(.06 + t * .9, .74 * Math.pow(Math.sin(Math.PI * S.sinir(t, .001, .999)), .32))); } k.addColorStop(1, 'rgba(255,0,0,0)');
    g.save(); g.beginPath(); g.rect(0, 0, w, y + 6); g.clip(); g.globalCompositeOperation = 'lighter'; var p = g.createRadialGradient(X, Y, ic * .2, X, Y, ic); p.addColorStop(0, 'rgba(160,165,215,.20)'); p.addColorStop(1, 'rgba(160,165,215,.13)'); S.daire(g, X, Y, ic, p); g.beginPath(); g.arc(X, Y, R + d * .25, 0, 7); g.arc(X, Y, ic - d * .5, 0, 7, true); g.fillStyle = k; g.fill();
    // ikinci gökkuşağı: daha geniş, daha soluk, renkleri ters
    var R2 = R * 1.215, d2 = d * 1.5, k3 = g.createRadialGradient(X, Y, R2, X, Y, R2 + d2); for (i = 0; i <= 24; i++) { t = i / 24; k3.addColorStop(t, renk(.95 - t * .88, .10 * Math.sin(Math.PI * t))); } g.beginPath(); g.arc(X, Y, R2 + d2, 0, 7); g.arc(X, Y, R2, 0, 7, true); g.fillStyle = k3; g.fill(); g.restore();
    // tepeler
    [['#4B5B62', -.035, .05, 1.3], ['#3E5A50', .03, .06, 4.1], ['#2C463E', .115, .05, 2.2]].forEach(function (q) { g.beginPath(); g.moveTo(-12, h + 12); for (var i = 0; i <= 40; i++) g.lineTo(-12 + (w + 24) * i / 40, y + G.tep * q[1] + Math.sin(i / 40 * 5 + q[3]) * G.tep * q[2]); g.lineTo(w + 12, h + 12); g.closePath(); g.fillStyle = q[0]; g.fill(); g.strokeStyle = INK; g.lineWidth = Math.max(3, 4.5 * S.b); g.stroke(); });
    G.agac.forEach(function (o) { var b = o[2] * G.tep * .11, x = o[0] * w, z = y + G.tep * o[1]; g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = b * .34; g.beginPath(); g.moveTo(x, z); g.lineTo(x, z - b * 1.3); g.stroke(); S.oval(g, x, z - b * 1.9, b * .78, b * 1.05, 0, '#5A8A66', INK, Math.max(2.6, 4 * S.b)); });
  }

  function ciz(g, dt) { g.fillStyle = KAGIT; g.fillRect(0, 0, S.w, S.h); if (sahne === 'isik') isikCiz(g, dt); else if (sahne === 'cark') carkSahne(g, dt); else yagmur(g, dt); if (G.bak) G.bak(dt); }

  /* ---- yerleşim ---- */
  function yerles() {
    var x0, y0, x1, y1; if (S.dik) { x0 = 16; x1 = S.w - 16; y0 = S.ust + 6; y1 = S.h - S.altta - 10; } else if (S.kisa) { x0 = S.w * .43; x1 = S.w - 18; y0 = 50; y1 = S.h - 26; } else { x0 = S.w * .425; x1 = S.w - 44; y0 = 66; y1 = S.h - 36; }
    if (K) { if (G.kur) G.kur(); G.u = Math.min((x1 - x0) / K.w, (y1 - y0) / K.h); G.x = (x0 + x1) / 2 - K.w * G.u / 2; G.y = (y0 + y1) / 2 - K.h * G.u / 2; if (S.dik) G.y = Math.min(G.y, y0 + 30); G.pan = S.sinir(100 * G.u, 56, 120); kirli = true; if (kol) kol.duzelt(); }
    var r = 70 * Math.max(.8, S.b); G.R = Math.min((x1 - x0) * (S.dik ? .4 : .42), (y1 - y0 - r) / 2.32); G.cx = (x0 + x1) / 2; G.cy = y0 + G.R + (y1 - y0 - r - 2.3 * G.R) / 2; G.ray = function () { var y = G.cy + G.R * 1.235 + 40 * Math.max(.8, S.b), e = G.R * .95; return [G.cx - e, y, G.cx + e, y]; }; if (topuz) topuz.duzelt();
    // gökkuşağı
    G.ufuk = S.dik ? S.h - S.altta - S.h * .12 : S.h * .8; G.tep = S.dik ? S.h * .62 : S.h; if (S.dik) { G.kx = S.w * .5; G.kr = Math.min(S.w * .47, (G.ufuk - S.ust) * .92); G.ky = G.ufuk + G.kr * .05; } else { G.kr = Math.min(S.w * .29, S.h * .63); G.kx = S.w * .69; G.ky = G.ufuk + G.kr * .06; } G.sozS = S.dik ? S.w : S.w * .42; G.sozA = S.dik ? S.ust * .8 : S.kisa ? 150 : S.h * .36; G.agac = S.dik ? [[.72, .13, .86], [.83, .15, .6]] : [[.8, .1, .84], [.84, .115, .58], [.36, .075, .58]];
  }
  function sifirla(s) { sahne = s; tahmin = null; kol = null; topuz = null; G.bak = null; G.kur = null; K = null; }

  // Turuncu topuzdan tutulup gezdirilen cisim (prizma, mercek ya da kart)
  function tasi(o, ad, dort, sinir) {
    kol = S.tut({ ad: ad, cap: 92, cek: function (x, y) { x = (x - G.x) / G.u; y = (y - G.y) / G.u - o.sap; if (o.dur && Math.abs(y - o.dur) < 10) y = o.dur + (y - o.dur) * Math.abs(y - o.dur) / 10; koy(x, y); }, tus: function (dx, dy) { koy(o.x + dx * 12, o.y + dy * 12); }, birak: function () { if (G.birak) G.birak(); } }); kol.dort = dort;
    function koy(x, y) { var s = sinir(); o.x = S.sinir(x, s[0], s[2]); o.y = S.sinir(y, s[1], s[3]); kirli = true; kol.duzelt(); } kol.koy = koy;
    kol.duzelt = function () { kol.yer(px(o.x), py(o.y + o.sap)); }; kol.duzelt();
  }

  var adimlar = [
    /* 1. Tahmin et, prizmayı ışığın önüne taşı */
    { iki: 3, gir: function () {
        sifirla('isik'); var self = this, bitti = false, sure = 0, pr = { tur: 'prizma', x: 0, y: 392, a: 214, sap: 104 }, ilk = true;
        G.kur = function () { var d = S.dik; K = { w: d ? 560 : 660, h: 520, bx: d ? 26 : 30, xw: d ? 486 : 588, d0: d ? 62 : 58, d1: 500, fener: { x: 92, y: 292, a: -20 * RAD, w: 11 }, el: [pr] }; if (ilk) { pr.x = d ? 262 : 300; ilk = false; } }; G.kur(); yerles();
        S.de('Cam prizma beyaz ışığa ne yapar?'); S.secenek(['Hiçbir şey', 'Renge boyar', 'Renklerine ayırır'], sec);
        function sec(i) {
          S.dugmeSayisi(1); tahmin = ['hiçbir şey', 'boyar', 'ayırır'][i]; S.de('Prizmayı ışığın önüne taşı.', 'Bayrakta tahminin yazıyor.');
          tasi(pr, 'Prizma', true, function () { return S.dik ? [228, 226, 300, 392] : [236, 226, 372, 392]; }); self.ileri = function () { S.yuru(0, 1, 1500, function (k) { kol.koy(S.ara(pr.x, S.dik ? 250 : 286, k * .2), S.ara(392, 246, k)); }); return true; };
          G.bak = function (dt) { var y = YW.filter(function (v) { return v !== null; }), f = y.length > N * .97 ? Math.max.apply(null, y) - Math.min.apply(null, y) : 0; sure = f > 50 ? sure + dt : 0; if (sure > .7 && !bitti) { bitti = true; self.ileri = null; S.de('Duvarda bütün renkler çıktı!', 'Prizma mı boyadı, yoksa hepsi ışıkta mıydı?'); S.devam(); } };
        }
        this.ileri = function () { sec(2); };
      } },
    /* 2. Prizma renk katıyor mu? İkinci prizma */
    { gir: function () {
        sifirla('isik'); var bitti = false, sure = 0, kart = { tur: 'kart', x: 378, y: 354, h: 290, bos: 9, sap: 168, dur: 279 };
        G.kur = function () { K = { w: 760, h: 530, xw: 690, d0: 40, d1: 510, fener: { x: 71, y: 231.5, a: -20 * RAD, w: 6.5 }, el: [{ tur: 'prizma', x: 168, y: 207, a: 142 }, kart, { tur: 'prizma', x: 516, y: 312, a: 244, ters: true }] }; }; G.kur(); yerles();
        S.de('Yalnız yeşili ikinci prizmaya yolla.', 'Sence yeni bir renk çıkar mı?');
        tasi(kart, 'Delikli kart', false, function () { return [378, 236, 378, 354]; });
        G.bak = function (dt) { var s = 0, n = 0; YW.forEach(function (v, i) { if (v !== null) { s += i; n++; } }); var l = n ? 410 + 282 * s / n / (N - 1) : 0; G.nm = l; sure = l > 512 && l < 548 ? sure + dt : 0; if (sure > .6 && !bitti) { bitti = true; S.de('Yeşil yine yeşil çıktı.', 'Prizma renk katmıyor, ışığın içindekileri ayırıyor.'); S.devam(); } };
        this.ileri = function () { if (!bitti) S.yuru(kart.y, 279, 1500, function (y) { kol.koy(378, y); }); return true; };
      } },
    /* 3. Görev: renkleri yeniden beyaz yap */
    { gir: function () {
        sifirla('isik'); var bitti = false, sure = 0, yari = 0, m = { tur: 'mercek', x: 330, y: 456, h: 196, f: 88, sap: 130 };
        G.kur = function () { K = { w: 680, h: 596, xw: 610, d0: 40, d1: 550, fener: { x: 90, y: 262, a: -20 * RAD, w: 11 }, el: [{ tur: 'prizma', x: 206, y: 232, a: 180 }, m] }; }; G.kur(); yerles();
        S.de('Renkleri yeniden beyaz yap.', 'Merceği renklerin önüne götür.');
        tasi(m, 'Mercek', true, function () { return [316, 236, 540, 456]; });
        G.bak = function (dt) { var y = YW.filter(function (v) { return v !== null; }), o = 0, s = 0; y.forEach(function (v) { o += v / y.length; }); y.forEach(function (v) { s += (v - o) * (v - o) / y.length; }); s = Math.sqrt(s); G.sac = s; if (bitti) return; sure = y.length > N * .95 && s < 4 ? sure + dt : 0; if (sure > .5) { bitti = true; S.de('Bütün renkler buluştu: yine beyaz!'); S.devam(); return; }
          if (s < 30) { yari += dt; if (yari > 3.5) S.de('Renkleri yeniden beyaz yap.', 'Az kaldı. Merceği biraz ileri ya da geri götür.'); } };
        this.ileri = function () { if (!bitti) { var x = m.x, y = m.y; S.yuru(0, 1, 1800, function (k) { kol.koy(S.ara(x, 420, k), S.ara(y, 290, k)); }); } return true; };
      } },
    /* 4. Adını koy: Newton çarkı */
    { gir: function () {
        sifirla('cark'); faz = .02; hiz = 0; var bitti = false, sure = 0; S.de('Renkli çarkı hızla çevir.'); topuz = S.topuz({ ad: 'Çarkın hızı', k: 0, ink: INK, ray: METAL, yer: function () { return G.ray(); } }); yerles();
        G.bak = function (dt) { sure = G.bulan > .92 ? sure + dt : 0; if (sure > .6 && !bitti) { bitti = true; S.de('Renkler gözünde karıştı, beyaza döndü.', 'Beyaz ışık bütün renklerin karışımıdır. Bu renkli tekerleğe Newton çarkı denir.'); S.devam(); } };
        this.ileri = function () { if (!bitti) S.yuru(topuz.k, 1, 1600, topuz.koy); return true; };
      } },
    /* 5. Son soru */
    { son: true, gir: function () {
        sifirla('yagmur'); yerles(); var r = S.rasgele(5); damla = []; for (var i = 0; i < 84; i++) { var a = r(); damla.push({ x0: a, x: a * S.w * 1.1, y: r() * S.h * 1.05, v: i % 2 ? .75 + r() * .2 : 1.05 + r() * .25 }); }
        S.de('Gökkuşağında prizma yok. Renkleri kim ayırıyor?', 'Yanındakiyle konuş. Gökkuşağı hangi havada çıkar?'); S.bitir({}); } }
  ];
  S.kur({ sutun: true, kagit: KAGIT, yazi: YAZI, altyazi: YAZI, odak: YAZI, yerles: yerles, ciz: ciz, adimlar: adimlar });
  window.__D = { G: G, ince: function () { isikla(true); }, YW: function () { return YW.slice(); }, K: function () { return K; }, px: px, py: py, kol: function () { return kol; }, renk: renk, isikla: function () { var t = performance.now(); isikla(); return performance.now() - t; } };
})();

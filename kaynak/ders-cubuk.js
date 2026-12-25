// başlık: Suya giren çubuk neden kırık görünür?
// araç
(function () {
  'use strict';
  var KAGIT = '#A6D8D2', INK = '#123B3E', TUT = '#FF7033', BEYAZ = '#FFFFFF', SU = '#4C9FC8', SU2 = '#2F7FAE', YUZEY = '#E6F7FB', TAS = '#F6F0DF', TAS2 = '#D2CAB4', KIZIL = '#CB3257', KREM = '#FFF3DC', ISIK = '#FFD94D', KUM = '#C9B48C', TAHTA = '#A9794F', GECE = '#143138', GECESU = '#1D5F7E', ACIK = '#E9F7F5';
  var G = {}, sahne = 'havuz', RAD = Math.PI / 180, NS = 1.33, tahmin = null, kol = null;
  var px = function (x) { return G.x + x * G.u; }, py = function (y) { return G.y + y * G.u; };

  /* ---- Kırılma (Snell): sudaki noktanın ışığı yüzeyi nerede geçip göze gelir? H: gözün, d: noktanın yüzeye uzaklığı, r: aralarındaki yatay yol. Dönen: gözden kesme yerine yatay uzaklık ---- */
  function gecis(H, d, r) { var a = 0, b = r, s, i; for (i = 0; i < 34; i++) { s = (a + b) / 2; if (s / Math.hypot(s, H) < NS * (r - s) / Math.hypot(r - s, d)) a = s; else b = s; } return (a + b) / 2; }
  function gorunen(E, P, Y) {                                     // yandan bakış: q ışının yüzeyi geçtiği yer, a gözün noktayı sandığı yer (geriye uzantı, noktanın düşeyi üstünde)
    var H = Y - E[1], d = P[1] - Y, r = Math.abs(E[0] - P[0]), s; if (d <= 0) return { q: P, a: P }; if (r < .5) return { q: [P[0], Y], a: [P[0], Y + d / NS] };
    s = gecis(H, d, r); return { q: [E[0] + (P[0] > E[0] ? s : -s), Y], a: [P[0], Y + (r - s) * H / s] };
  }

  /* ================= 1. adım: havuza göz hizasından, eğik bakış. Suyun altındaki her nokta kırılan ışığının geldiği yerde çizilir ================= */
  var GOZ = [0, 62, -88], EG = Math.atan2(62, 88), CE = Math.cos(EG), SE = Math.sin(EG), UZ = Math.hypot(62, 88);
  var HV = { w: 34, on: -27, ar: 21, d: 24, r: 3, k: 5 }, CB = { x: -4, y: 6, z: 1, L: 48, a: 57 * RAD, r: 1.45, n: 8 }, halka = [], halkaT = 0;
  function ekran(x, y, z) { var a = y - GOZ[1], b = z - GOZ[2], k = UZ * G.s / (b * CE - a * SE); return [G.hx + x * k, G.hy - (a * CE + b * SE) * k, k]; }
  function gor(x, y, z) { if (y >= 0) return ekran(x, y, z); var b = z - GOZ[2], r = Math.hypot(x, b), s = gecis(GOZ[1], -y, r) / r; return ekran(x * s, 0, GOZ[2] + b * s); }
  function tersi(X, Y, z) { var V = (G.hy - Y) / (UZ * G.s), b = z - GOZ[2], a = b * (V * CE - SE) / (CE + V * SE); return [(X - G.hx) * (b * CE - a * SE) / (UZ * G.s), a + GOZ[1]]; }
  function cizgi3(a, b, n) { var L = []; for (var i = 0; i <= n; i++) { var k = i / n; L.push(gor(S.ara(a[0], b[0], k), S.ara(a[1], b[1], k), S.ara(a[2], b[2], k))); } return L; }
  var havuzT = null, havuzA = '';
  function havuzCiz(g) {                                          // havuz değişmez: bir kez çizilip saklanır
    var w = HV.w, a = HV.on, b = HV.ar, d = HV.d, r = HV.r, k = HV.k, n = 14, W = Math.max(3, .62 * G.s), i, dis = [[-w - k, r, a - k], [w + k, r, a - k], [w + k, r, b + k], [-w - k, r, b + k]], ic = [[-w, r, a], [w, r, a], [w, r, b], [-w, r, b]], E = function (p) { return ekran(p[0], p[1], p[2]); };
    S.sekil(g, [[-w - k, r, a - k], [w + k, r, a - k], [w + k, -1.5, a - k], [-w - k, -1.5, a - k]].map(E), TAS2, INK, W); S.sekil(g, dis.map(E), TAS, INK, W);
    [-2, -1, 0, 1, 2].forEach(function (i) { [[a - k, a], [b, b + k]].forEach(function (z) { S.sekil(g, [E([i * w * .4, r, z[0]]), E([i * w * .4, r, z[1]])], null, TAS2, W * .8, true); }); });   // taşların araları
    g.save(); S.sekil(g, ic.map(E)); g.clip();
    S.sekil(g, [[-w, r, b], [w, r, b], [w, 0, b], [-w, 0, b]].map(E), TAS2); [-1, 1].forEach(function (y) { S.sekil(g, [[y * w, r, a], [y * w, r, b], [y * w, 0, b], [y * w, 0, a]].map(E), '#BDB59E'); });
    g.save(); S.sekil(g, [[-w, 0, a], [w, 0, a], [w, 0, b], [-w, 0, b]].map(E), '#5FB4D6'); g.clip();
    S.sekil(g, cizgi3([-w, 0, b], [w, 0, b], 1).concat(cizgi3([w, 0, b], [w, -d, b], n), cizgi3([w, -d, b], [-w, -d, b], n), cizgi3([-w, -d, b], [-w, 0, b], n)), '#4497BF');
    [-1, 1].forEach(function (y) { S.sekil(g, cizgi3([y * w, 0, b], [y * w, -d, b], n).concat(cizgi3([y * w, -d, b], [y * w, -d, a], n), [E([y * w, 0, a])]), '#4DA3CA'); });
    var ci = function (p, q, al) { g.globalAlpha = al || 1; S.sekil(g, cizgi3(p, q, n), null, '#8CCFE6', Math.max(1.3, .24 * G.s), true); g.globalAlpha = 1; }, t = w / 3;
    for (i = -2; i <= 2; i++) { ci([i * t, 0, b], [i * t, -d, b]); ci([i * t, -d, b], [i * t, -d, a]); } for (i = 1; i <= 3; i++) { ci([-w, -d * i / 3, b], [w, -d * i / 3, b]); [-1, 1].forEach(function (y) { ci([y * w, -d * i / 3, b], [y * w, -d * i / 3, a]); }); }
    for (i = 0; i <= 5; i++) { var z = b - i * 9.6; ci([-w, -d, z], [w, -d, z]); [-1, 1].forEach(function (y) { ci([y * w, 0, z], [y * w, -d, z]); }); } [-1, 1].forEach(function (y) { ci([y * w, 0, b], [y * w, -d, b]); });
    // yüzeyin parıltısı
    [[-.62, -8, 5], [-.44, -13, 3.4], [.5, -10, 5.5], [.68, 4, 4], [-.74, 8, 3.4], [.2, 14, 4.4]].forEach(function (p) { var L = []; for (var j = 0; j <= 8; j++) { var u = j / 8 - .5; L.push(E([p[0] * w + u * p[2] * 2, 0, p[1] + Math.cos(u * 3.1) * .9])); } g.globalAlpha = .8; S.sekil(g, L, null, YUZEY, Math.max(2, .4 * G.s), true); }); g.globalAlpha = 1; g.restore();
    S.sekil(g, [[-w, 0, a], [-w, 0, b], [w, 0, b], [w, 0, a]].map(E), null, YUZEY, W * .75, true); g.restore(); S.sekil(g, ic.map(E), null, INK, W);
  }
  function cubukNokta(k) { var h = CB.L * k; return [CB.x + Math.cos(CB.a) * h, CB.y + Math.sin(CB.a) * h, CB.z]; }
  function serit(g, k0, k1, suda) {                                // çubuğun k0-k1 arası, kuşak kuşak
    var n = 14, i, L = [], R = [], C = []; for (i = 0; i <= n; i++) { var p = cubukNokta(S.ara(k0, k1, i / n)); C.push(gor(p[0], Math.min(p[1], suda ? -1e-4 : p[1]), p[2])); }
    for (i = 0; i <= n; i++) { var A = C[Math.max(0, i - 1)], B = C[Math.min(n, i + 1)], h = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, w = CB.r * C[i][2]; L.push([C[i][0] - (B[1] - A[1]) / h * w, C[i][1] + (B[0] - A[0]) / h * w]); R.push([C[i][0] + (B[1] - A[1]) / h * w, C[i][1] - (B[0] - A[0]) / h * w]); }
    var yol = L.concat(R.slice().reverse()), ink = Math.max(2.6, .52 * G.s); g.save(); S.sekil(g, yol, suda ? S.karis(KREM, SU, .3) : KREM); g.clip();
    var ara = function (k) { var t = S.sinir((k - k0) / (k1 - k0), 0, 1) * n, i = Math.min(n - 1, Math.floor(t)), f = t - i, q = function (M) { return [S.ara(M[i][0], M[i + 1][0], f), S.ara(M[i][1], M[i + 1][1], f)]; }; return [q(L), q(R)]; };
    for (i = 0; i < CB.n; i += 2) { var a = i / CB.n, b = (i + 1) / CB.n; if (b <= k0 || a >= k1) continue; var s0 = ara(Math.max(a, k0)), s1 = ara(Math.min(b, k1)), m = ara((Math.max(a, k0) + Math.min(b, k1)) / 2); S.sekil(g, [s0[0], m[0], s1[0], s1[1], m[1], s0[1]], suda ? S.karis(KIZIL, SU, .26) : KIZIL); }
    g.restore(); S.sekil(g, yol, null, suda ? S.karis(INK, SU, .2) : INK, ink);
  }
  function halkalar(g, dt) {                                      // çubuk oynadıkça suda halkalar açılır
    var a = -CB.y / Math.sin(CB.a), x = CB.x + Math.cos(CB.a) * a, ic = CB.y < 0; halkaT -= dt; if (ic && G.oynadi > 0 && halkaT < 0 && !S.az) { halka.push({ x: x, z: CB.z, t: 0 }); halkaT = .3; } G.oynadi = Math.max(0, (G.oynadi || 0) - dt);
    var cem = function (x, z, r, al, w) { var L = []; for (var i = 0; i < 40; i++) { var t = i / 40 * 6.2832; L.push(ekran(S.sinir(x + Math.cos(t) * r, -HV.w, HV.w), 0, S.sinir(z + Math.sin(t) * r, HV.on + 3.6, HV.ar))); } g.globalAlpha = al; S.sekil(g, L, null, YUZEY, w); g.globalAlpha = 1; };
    halka = halka.filter(function (h) { h.t += dt; if (h.t > 1.5) return false; cem(h.x, h.z, 2.2 + h.t * 8.5, .75 * (1 - h.t / 1.5), Math.max(1.6, .34 * G.s)); return true; }); if (ic) cem(x, CB.z, 2.5, .95, Math.max(2, .42 * G.s));
  }
  function havuzSahne(g, dt) {
    var pk = g.getTransform ? g.getTransform().a : 1, an = [S.w, S.h, pk, G.hx, G.hy, G.s, HV.w].join(); if (an !== havuzA) { havuzA = an; havuzT = document.createElement('canvas'); havuzT.width = Math.round(S.w * pk); havuzT.height = Math.round(S.h * pk); var c = havuzT.getContext('2d'); c.scale(pk, pk); havuzCiz(c); }
    g.drawImage(havuzT, 0, 0, S.w, S.h); if (tahmin) { var f = ekran(-HV.w - 1.5, HV.r, HV.ar + 1.5); S.pankart(g, f[0], f[1], G.pan, kirik(tahmin), INK, 1); }
    var ks = S.sinir(-CB.y / (Math.sin(CB.a) * CB.L), 0, 1); if (ks > .002) serit(g, 0, ks, true); halkalar(g, dt); serit(g, ks, 1, false); if (kol) tutamak(g, kol.x, kol.y, true);
  }
  function kirik(ad) {                                            // seçenek ve bayrak resmi: su çizgisi, üstte ve altta çubuk
    var a = { duz: 57, yukari: 22, asagi: 97 }[ad] * RAD; return function (g, x, y, r) {
      var q = .64 * r, c = Math.cos(57 * RAD), s = Math.sin(57 * RAD), R = .84 * r; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.arc(x, y, R, 0, Math.PI); g.closePath(); g.fillStyle = '#8FD0EA'; g.fill(); g.strokeStyle = INK; g.lineWidth = r * .07; g.beginPath(); g.moveTo(x - R, y); g.lineTo(x + R, y); g.stroke();
      [[.29, INK], [.15, KREM]].forEach(function (k) { g.strokeStyle = k[1]; g.lineWidth = r * k[0]; g.beginPath(); g.moveTo(x + c * q, y - s * q); g.lineTo(x, y); g.lineTo(x - Math.cos(a) * q, y + Math.sin(a) * q); g.stroke(); });
    };
  }

  /* ---- ortak çizim ---- */
  function tutamak(g, X, Y, dort, aci) {                          // dort: her yöne; değilse aci yönünde iki ok
    var r = 24 * Math.max(.86, S.b); S.daire(g, X, Y, r, TUT); g.strokeStyle = INK; g.lineWidth = Math.max(3, 3.6 * S.b); g.lineCap = g.lineJoin = 'round'; for (var i = 0; i < 4; i++) { if (!dort && i % 2) continue; g.save(); g.translate(X, Y); g.rotate(i * Math.PI / 2 + (aci || 0)); g.beginPath(); g.moveTo(r * .42, -r * .19); g.lineTo(r * .63, 0); g.lineTo(r * .42, r * .19); g.stroke(); g.restore(); }
  }
  function cizik(g, L) { g.beginPath(); L.forEach(function (p, i) { g[i ? 'lineTo' : 'moveTo'](px(p[0]), py(p[1])); }); }
  function isin(g, L, w) { g.lineCap = g.lineJoin = 'round'; [[2.1, INK], [1, ISIK]].forEach(function (k) { cizik(g, L); g.strokeStyle = k[1]; g.lineWidth = Math.max(k[0] * 2.6, k[0] * w * G.u); g.stroke(); }); }
  function okBasi(g, a, b, k) { var x = px(S.ara(a[0], b[0], k)), y = py(S.ara(a[1], b[1], k)), t = Math.atan2(b[1] - a[1], b[0] - a[0]), r = Math.max(9, 13 * G.u); S.sekil(g, [[x + Math.cos(t) * r, y + Math.sin(t) * r], [x + Math.cos(t + 2.4) * r, y + Math.sin(t + 2.4) * r], [x - Math.cos(t) * r * .2, y - Math.sin(t) * r * .2], [x + Math.cos(t - 2.4) * r, y + Math.sin(t - 2.4) * r]], ISIK, INK, Math.max(2, 2.6 * G.u)); }
  function noktali(g, L, renk, w) { g.save(); g.setLineDash([1, w * 2.5]); g.lineCap = 'round'; g.lineWidth = w; g.strokeStyle = renk; cizik(g, L); g.stroke(); g.restore(); }
  function duzCubuk(g, a, b, n, kr) {                      // yandan görünen kuşaklı çubuk: L orta çizgisinin noktaları
    var w = 19 * G.u, i, P = function (k) { var t = k * (a.length - 1), i = Math.min(a.length - 2, Math.floor(t)); return [px(S.ara(a[i][0], a[i + 1][0], t - i)), py(S.ara(a[i][1], a[i + 1][1], t - i))]; }; g.lineJoin = 'round'; g.lineCap = 'round'; cizik(g, a); g.strokeStyle = kr ? S.karis(INK, SU, kr * .7) : INK; g.lineWidth = w + 8 * G.u; g.stroke(); g.lineCap = 'butt';
    for (i = 0; i < n; i++) { var k0 = i / n, k1 = (i + 1) / n + .004, m = (k0 + k1) / 2, p = P(k0), q = P(m), r = P(Math.min(1, k1)); g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.lineTo(r[0], r[1]); g.strokeStyle = S.karis((i + b) % 2 ? KREM : KIZIL, SU, kr); g.lineWidth = w; g.stroke(); }
  }
  function hayalCubuk(g, L, n) {                                  // gözün sandığı çubuk: soluk kuşaklar, beyaz noktalı kenar
    var w = 11.5 * G.u, A = [], B = [], i, N = L.length; for (i = 0; i < N; i++) { var p = L[Math.max(0, i - 1)], q = L[Math.min(N - 1, i + 1)], h = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, x = -(q[1] - p[1]) / h * w, y = (q[0] - p[0]) / h * w; A.push([px(L[i][0]) + x, py(L[i][1]) + y]); B.push([px(L[i][0]) - x, py(L[i][1]) - y]); }
    var yol = A.concat(B.slice().reverse()); S.sekil(g, yol, 'rgba(255,255,255,.42)'); for (i = 0; i < n; i += 2) { var a = Math.round(i / n * (N - 1)), b = Math.round((i + 1) / n * (N - 1)); S.sekil(g, A.slice(a, b + 1).concat(B.slice(a, b + 1).reverse()), 'rgba(203,50,87,.4)'); }
    g.save(); g.setLineDash([1, 9 * u1()]); S.sekil(g, A.concat(B.slice().reverse()), null, BEYAZ, Math.max(2.6, 4 * G.u), true); g.restore();
  }
  function u1() { return Math.max(.6, G.u); }
  function gozCiz(g, X, Y, r, dx, dy) {                            // göz bebeği (X, Y) noktasında, (dx, dy) yönüne bakar
    var w = Math.max(2.6, r * .1), y = dx < 0 ? -1 : 1; g.save(); g.translate(X, Y); g.scale(y, 1); g.rotate(Math.atan2(dy, dx * y)); g.translate(-r * 1.02, 0); S.daire(g, 0, 0, r, BEYAZ, INK, w);
    g.save(); g.beginPath(); g.arc(0, 0, r, 0, 7); g.clip(); S.oval(g, r * .82, 0, r * .3, r * .56, 0, '#4E86C9', INK, w * .8); S.oval(g, r * .96, 0, r * .16, r * .27, 0, INK); g.restore(); S.daire(g, 0, 0, r, null, INK, w);
    g.beginPath(); g.arc(0, 0, r * 1.05, Math.PI * 1.04, Math.PI * 1.78); g.quadraticCurveTo(r * .1, -r * .72, -r * 1.04, -r * .14); g.closePath(); g.fillStyle = '#E9B48C'; g.fill(); g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; g.stroke();
    g.beginPath(); [[1.3, 1.05], [1.45, .98], [1.6, .9]].forEach(function (k) { var a = Math.PI * (k[0] + .14), x = Math.cos(a) * r * 1.05, z = Math.sin(a) * r * 1.05; g.moveTo(x, z); g.lineTo(x + r * .2, z - r * .3); }); g.lineWidth = w * 1.1; g.stroke(); g.restore();
  }
  function baliq(g, X, Y, b, yon, renk, o) {                      // b: yarı boy (px)
    o = o || {}; var w = Math.max(2.4, b * .06), k = S.az ? 0 : Math.sin(S.t * 7 * (o.hizli || 1)) * .16; g.save(); g.translate(X, Y); g.rotate(o.a || 0); g.scale(yon, 1); g.lineJoin = 'round';
    if (o.hayal) { g.setLineDash([b * .02, b * .15]); g.lineCap = 'round'; g.strokeStyle = o.hayal; g.lineWidth = w * 1.1; g.beginPath(); g.moveTo(-.5 * b, 0); g.quadraticCurveTo(-.05 * b, -.6 * b, .66 * b, 0); g.quadraticCurveTo(-.05 * b, .6 * b, -.5 * b, 0); g.moveTo(-.5 * b, 0); g.lineTo(-.95 * b, -.34 * b); g.lineTo(-.82 * b, 0); g.lineTo(-.95 * b, .34 * b); g.closePath(); g.stroke(); g.restore(); return; }
    S.sekil(g, [[-.42 * b, 0], [-1 * b, (-.36 + k) * b], [-.84 * b, k * .4 * b], [-1 * b, (.36 + k) * b]], renk, INK, w); g.beginPath(); g.moveTo(-.12 * b, -.3 * b); g.quadraticCurveTo(.02 * b, -.62 * b, .3 * b, -.3 * b); g.closePath(); g.fillStyle = renk; g.fill(); g.strokeStyle = INK; g.lineWidth = w; g.stroke(); g.beginPath(); g.moveTo(-.55 * b, 0); g.quadraticCurveTo(-.05 * b, -.6 * b, .66 * b, 0); g.quadraticCurveTo(-.05 * b, .6 * b, -.55 * b, 0); g.closePath(); g.fillStyle = renk; g.fill(); g.stroke();
    S.daire(g, .3 * b, -.08 * b, .12 * b, BEYAZ, INK, w * .7); var bk = o.bak || [1, 0]; S.daire(g, (.3 + .03 * bk[0]) * b, (-.08 + .035 * bk[1]) * b, .055 * b, INK); g.lineCap = 'round'; g.beginPath(); g.moveTo(.02 * b, .02 * b); g.quadraticCurveTo(-.12 * b, .16 * b, -.2 * b, .03 * b); g.stroke(); g.restore();
  }

  /* ================= 2. adım: yandan. Ucun ışığı, göz, gözün sandığı yer ================= */
  var YU = { Y: 290, uc: [296, 502], ust: [72, 82], C: [318, 290], R: 214, f: 40 * RAD }, SON = null;
  function gozYeri() { return [YU.C[0] + Math.sin(YU.f) * YU.R, YU.C[1] - Math.cos(YU.f) * YU.R]; }
  function yandan(g) {
    var u = G.u, Y = YU.Y, E = gozYeri(), T = YU.uc, U = YU.ust, ks = (Y - U[1]) / (T[1] - U[1]), A = [S.ara(U[0], T[0], ks), Y], i, L = [], o = gorunen(E, T, Y); SON = o;
    // kap ve su
    S.kart(g, px(-14), py(532), 628 * u, 15 * u, 5 * u, INK); g.fillStyle = SU; g.fillRect(px(16), py(Y), 568 * u, (526 - Y) * u);
    // gözün gezdiği yay
    L = []; for (i = 0; i <= 24; i++) { var t = S.ara(YU.a0, YU.a1, i / 24); L.push([YU.C[0] + Math.sin(t) * YU.R, YU.C[1] - Math.cos(t) * YU.R]); } noktali(g, L, '#5E9C9A', Math.max(2.6, 4 * u));
    // gerçek çubuk
    duzCubuk(g, [A, T], 0, 4, .34); duzCubuk(g, [U, A], 0, 4, 0);
    // gözün gördüğü çubuk: sudaki her nokta, ışığının geldiği doğrultuda
    L = []; for (i = 0; i <= 12; i++) { var p = [S.ara(A[0], T[0], i / 12), S.ara(A[1], T[1], i / 12)]; L.push(gorunen(E, p, Y).a); } hayalCubuk(g, L, 4);
    // yüzey ve cam
    g.strokeStyle = YUZEY; g.lineWidth = 5 * u; g.lineCap = 'butt'; cizik(g, [[16, Y], [584, Y]]); g.stroke(); g.lineCap = g.lineJoin = 'round'; [[15, INK], [7, ACIK]].forEach(function (k) { g.strokeStyle = k[1]; g.lineWidth = k[0] * u; cizik(g, [[16, Y - 26], [16, 526], [584, 526], [584, Y - 26]]); g.stroke(); });
    // ışık: uçtan göze gerçek yol, geriye doğru gözün sandığı yol
    noktali(g, [o.q, o.a], BEYAZ, Math.max(3.2, 5.4 * u)); isin(g, [T, o.q, E], 6); okBasi(g, T, o.q, .5); okBasi(g, o.q, E, .44); S.daire(g, px(T[0]), py(T[1]), Math.max(5, 8 * u), ISIK, INK, Math.max(2, 3 * u)); S.daire(g, px(o.a[0]), py(o.a[1]), Math.max(5, 8 * u), BEYAZ, INK, Math.max(2, 3 * u));
    // göz
    var r = G.rg, dx = o.q[0] - E[0], dy = o.q[1] - E[1], h = Math.hypot(dx, dy); gozCiz(g, px(E[0]), py(E[1]), r, dx / h, dy / h); if (kol) { var X = px(E[0]) - dx / h * r, Z = py(E[1]) - dy / h * r; S.daire(g, X, Z, r * 1.42, null, TUT, Math.max(5, r * .17)); [-1, 1].forEach(function (s) { var a = YU.f + (s > 0 ? 0 : Math.PI), c = Math.cos(a), n = Math.sin(a), q = r * 1.42 + 9, m = 9; S.sekil(g, [[X + c * q - n * -m, Z + n * q + c * -m], [X + c * (q + 9), Z + n * (q + 9)], [X + c * q - n * m, Z + n * q + c * m]], null, TUT, Math.max(4, 4.6 * S.b), true); }); }
  }

  /* ================= 3. adım: balıkçıl. Boyun, sabit uzunlukta; gaga dümdüz iner ================= */
  var BK = { Y: 62, H0: [-92, -96], N: [-50, -4], GAGA: 92, H: null, d: [-1, 0], k: 0 }, BAL = { F: [-290, 224], g: 1, ger: 0, renk: '#FFD25E', b: 46, A: null, ag: 0 }, hedef = [-200, 130], YERLER = [[-290, 224], [-238, 246], [-330, 206], [-262, 214]];
  function yatak(x) { var k = S.sinir((x + 170) / 130, 0, 1); return S.ara(292, 128, S.yumusak(k)) + Math.sin(x * .03) * 4; }                      // nehir yatağı: kıyıda sığ
  function kusCiz(g) {
    var u = G.u, H = BK.H, d = BK.d, w = 5 * u, e = BK.k, bx = -e * 34, by = e * 12, N = [BK.N[0] + bx, BK.N[1] + by], P = function (p) { return [px(p[0]), py(p[1])]; }, i;
    // bacaklar
    g.lineCap = g.lineJoin = 'round'; [[-8, 30, 6, 84, -4], [22, 30, 34, 88, 26]].forEach(function (b) { [[11, INK], [5, '#A89A62']].forEach(function (k) { g.strokeStyle = k[1]; g.lineWidth = k[0] * u; cizik(g, [[b[0] + bx * .6, b[1]], [b[2] + bx * .3, b[3]], [b[4], yatak(b[4]) - 4], [b[4] - 20, yatak(b[4]) - 2]]); g.stroke(); }); });
    // kuyruk, gövde, kanat
    g.save(); g.translate(px(bx), py(by)); g.rotate(-e * .16); var q = function (a) { for (var i = 0; i < a.length; i++) a[i] *= u; return a; }, eg = function (a) { q(a); g.bezierCurveTo(a[0], a[1], a[2], a[3], a[4], a[5]); };
    g.beginPath(); g.moveTo(-60 * u, -8 * u); eg([-46, -46, 26, -52, 112, 22]); g.lineTo(76 * u, 30 * u); eg([44, 50, -40, 52, -60, -8]); g.closePath(); g.fillStyle = '#DDE6EC'; g.fill(); g.strokeStyle = INK; g.lineWidth = w; g.stroke();
    g.beginPath(); g.moveTo(-34 * u, -24 * u); eg([-6, -48, 48, -34, 116, 24]); eg([70, 22, 10, 34, -30, 8]); eg([-40, -2, -42, -16, -34, -24]); g.closePath(); g.fillStyle = '#7C93AB'; g.fill(); g.stroke(); g.lineWidth = w * .7; [[[0, 4], [44, 6], [84, 16]], [[-8, -10], [36, -10], [70, 4]]].forEach(function (c) { g.beginPath(); g.moveTo(c[0][0] * u, c[0][1] * u); g.quadraticCurveTo(c[1][0] * u, c[1][1] * u, c[2][0] * u, c[2][1] * u); g.stroke(); }); g.restore();
    // boyun
    var B = [H[0] - d[0] * 15, H[1] - d[1] * 15 + 3], m = S.yumusak(S.sinir((Math.hypot(B[0] - N[0], B[1] - N[1]) - 95) / 130, 0, 1)), c1 = [S.ara(N[0] - 84, S.ara(N[0], B[0], .34), m), S.ara(N[1] - 32, S.ara(N[1], B[1], .34), m)], c2 = [S.ara(B[0] + 86, S.ara(N[0], B[0], .67), m), S.ara(B[1] + 16, S.ara(N[1], B[1], .67), m)];
    [[29, INK], [20, '#F1F5F7']].forEach(function (k) { g.strokeStyle = k[1]; g.lineWidth = k[0] * u; g.beginPath(); g.moveTo(px(N[0]), py(N[1])); g.bezierCurveTo(px(c1[0]), py(c1[1]), px(c2[0]), py(c2[1]), px(B[0]), py(B[1])); g.stroke(); }); void P; void i;
    // baş: gagası hep nişan aldığı yere bakar
    g.save(); g.translate(px(H[0]), py(H[1])); g.scale(-1, 1); g.rotate(Math.atan2(d[1], -d[0])); var ag = BK.ag || 0; [[-1, [[14, -9], [96, -1], [20, 2]]], [1, [[20, 1], [92, 2], [14, 10]]]].forEach(function (k) { g.save(); g.rotate(k[0] * ag); S.sekil(g, k[1].map(function (p) { return [p[0] * u, p[1] * u]; }), '#F3D872', INK, w * .8); g.restore(); });
    g.save(); g.translate(-18 * u, -7 * u); g.rotate(-.62 * Math.atan2(d[1], -d[0])); g.beginPath(); g.moveTo(4 * u, -7 * u); g.quadraticCurveTo(-22 * u, -10 * u, -50 * u, 9 * u); g.quadraticCurveTo(-22 * u, 6 * u, 2 * u, 9 * u); g.closePath(); g.fillStyle = INK; g.fill(); g.restore();
    S.oval(g, 0, 0, 25 * u, 17 * u, 0, '#F1F5F7', INK, w); g.beginPath(); g.moveTo(14 * u, -9 * u); g.quadraticCurveTo(-6 * u, -19 * u, -23 * u, -7 * u); g.quadraticCurveTo(-24 * u, 3 * u, -20 * u, 4 * u); g.quadraticCurveTo(-10 * u, -8 * u, 14 * u, -9 * u); g.closePath(); g.fillStyle = INK; g.fill(); S.daire(g, 9 * u, -3 * u, 5.6 * u, '#FFE27A', INK, w * .5); S.daire(g, 10.5 * u, -3 * u, 2.4 * u, INK); g.restore();
  }
  function balikcil(g, dt) {
    var u = G.u, Y = BK.Y, sol = G.sol, sag = (S.w - G.x) / u + 20, alt = (S.h - G.y) / u + 10, i, x, L = [];
    BAL.A = gorunen(BK.H0, BAL.F, Y).a; var sal = S.az ? 0 : Math.sin(S.t * 1.7) * 3;
    // su, yatak, kıyı otları
    g.fillStyle = SU; g.fillRect(0, py(Y), S.w, S.h - py(Y)); for (x = sol; x <= sag; x += 12) L.push([px(x), py(yatak(x))]); L.push([S.w + 30, S.h + 30], [-30, S.h + 30], [-30, L[0][1]]); S.sekil(g, L, KUM, INK, 5 * u);
    [[-352, .9], [-332, .7], [-118, .5], [-404, .6], [66, .6], [84, .8]].forEach(function (o) { var X = px(o[0]), Z = py(yatak(o[0])) + 4, s = S.az ? 0 : Math.sin(S.t * 1.2 + o[0]) * .12; g.lineCap = 'round'; g.strokeStyle = '#2E7D6B'; g.lineWidth = 7 * u; [-12, 0, 12].forEach(function (k, j) { g.beginPath(); g.moveTo(X + k * u, Z); g.quadraticCurveTo(X + (k - s * 14) * u, Z - o[1] * 34 * u, X + (k * 1.5 + s * 44) * u, Z - o[1] * (j === 1 ? 70 : 52) * u); g.stroke(); }); });
    if (tahminYol()) { noktali(g, [BK.H0, hedef], BEYAZ, Math.max(3, 4.6 * u)); }
    kusCiz(g);
    // balık: dalmadan önce yalnız görüntüsü; gaga suya girince gerçeği
    var b = BAL.b * u, yon = 1; if (BAL.g > .01) { g.globalAlpha = BAL.g * (1 - BAL.ger); baliq(g, px(BAL.A[0]), py(BAL.A[1] + sal), b, yon, BAL.renk); g.globalAlpha = 1; } if (BAL.ger > .01) { g.globalAlpha = BAL.ger; if (BAL.g > .01) { baliq(g, px(BAL.A[0]), py(BAL.A[1]), b, yon, null, { hayal: BEYAZ }); if (!BAL.tut) noktali(g, [[BAL.A[0], BAL.A[1] + 10], [BAL.F[0], BAL.F[1] - 16]], BEYAZ, Math.max(2.6, 4 * u)); }
      var X = BAL.F[0] + (BAL.kac || 0), Z = BAL.F[1]; baliq(g, px(BAL.tut ? BAL.tut[0] : X), py(BAL.tut ? BAL.tut[1] : Z), b, BAL.kac < -1 ? -1 : yon, BAL.renk, { hizli: 2, a: BAL.ag }); g.globalAlpha = 1; }
    // suyun üstü: gagayı da örten ince örtü
    g.globalAlpha = .16; g.fillStyle = SU2; g.fillRect(0, py(Y), S.w, S.h); g.globalAlpha = 1; g.strokeStyle = YUZEY; g.lineWidth = 5 * u; g.beginPath(); for (i = 0; i <= 80; i++) { X = i / 80 * S.w; g[i ? 'lineTo' : 'moveTo'](X, py(Y) + (S.az ? 0 : Math.sin(X * .021 / Math.max(.6, S.b) + S.t * 1.4) * 1.8 * u)); } g.stroke();
    if (kol && kol.acik) { var r = G.rh; X = kol.x; Z = kol.y; S.daire(g, X, Z, r, null, INK, r * .36); S.daire(g, X, Z, r, null, TUT, r * .22); g.strokeStyle = TUT; g.lineCap = 'round'; for (i = 0; i < 4; i++) { var a = i * Math.PI / 2; [[r * .32, INK], [r * .18, TUT]].forEach(function (k) { g.strokeStyle = k[1]; g.lineWidth = k[0]; g.beginPath(); g.moveTo(X + Math.cos(a) * r * .62, Z + Math.sin(a) * r * .62); g.lineTo(X + Math.cos(a) * r * 1.34, Z + Math.sin(a) * r * 1.34); g.stroke(); }); } }
  }
  function tahminYol() { return kol && kol.acik; }
  function nisan() { var dx = hedef[0] - BK.H0[0], dy = hedef[1] - BK.H0[1], h = Math.hypot(dx, dy); BK.d = [dx / h, dy / h]; return h; }

  /* ================= 4. adım: karanlık kap, el feneri ================= */
  var FE = { O: [320, 292], R: 168, f: -50 * RAD };
  function karanlik(g) {
    var u = G.u, O = FE.O, a = FE.f, d = [-Math.sin(a), Math.cos(a)], P = [O[0] - d[0] * FE.R, O[1] - d[1] * FE.R], b = Math.asin(Math.sin(a) / NS), e = [-Math.sin(b), Math.cos(b)], T = 540, kes = function (v) { var t = (T - O[1]) / v[1]; if (Math.abs(v[0]) > 1e-6) t = Math.min(t, ((v[0] > 0 ? 624 : 16) - O[0]) / v[0]); return [O[0] + v[0] * t, O[1] + v[1] * t]; }, q = kes(e), r = kes(d);
    S.kart(g, px(0), py(-34), 640 * u, 592 * u, 22 * u, GECE, INK, 6 * u); g.save(); S.kartYolu(g, px(0), py(-34), 640 * u, 592 * u, 22 * u); g.clip(); g.fillStyle = GECESU; g.fillRect(px(0), py(O[1]), 640 * u, 400 * u); g.strokeStyle = '#8FD3E8'; g.lineWidth = 5 * u; g.beginPath(); g.moveTo(px(0), py(O[1])); g.lineTo(px(640), py(O[1])); g.stroke(); g.fillStyle = '#0E262C'; g.fillRect(px(0), py(T), 640 * u, 40 * u);
    // sapma: dümdüz gitseydi ile gittiği yol arasında kalan dilim
    var X = px(O[0]), Z = py(O[1]), D = 150 * u, a0 = Math.atan2(d[1], d[0]), a1 = Math.atan2(e[1], e[0]); if (Math.abs(a0 - a1) > .004) { g.beginPath(); g.moveTo(X, Z); g.arc(X, Z, D, a0, a1, a0 > a1); g.closePath(); g.fillStyle = 'rgba(143,211,232,.34)'; g.fill(); }
    noktali(g, [O, r], ACIK, Math.max(3.2, 5.2 * u)); demet(g, [P, O, q]); leke(g, q, 52); g.restore(); fener(g, P[0], P[1], Math.atan2(d[1], d[0])); if (kol) tutamak(g, kol.x, kol.y, false, a);
  }
  function demet(g, L) { g.lineJoin = g.lineCap = 'round'; [[24, 'rgba(255,226,122,.16)'], [13, 'rgba(255,226,122,.42)'], [6.5, '#FFE27A'], [2.6, '#FFFBE8']].forEach(function (w) { cizik(g, L); g.strokeStyle = w[1]; g.lineWidth = Math.max(1.4, w[0] * G.u); g.stroke(); }); }
  function leke(g, p, r) { var X = px(p[0]), Y = py(p[1]), R = r * G.u, h = g.createRadialGradient(X, Y, R * .08, X, Y, R); h.addColorStop(0, 'rgba(255,251,232,.95)'); h.addColorStop(.3, 'rgba(255,226,122,.6)'); h.addColorStop(1, 'rgba(255,226,122,0)'); S.daire(g, X, Y, R, h); }
  function fener(g, x, y, a) {                                    // (x, y) camın ortası
    g.save(); g.translate(px(x), py(y)); g.rotate(a); var u = G.u, h = g.createRadialGradient(0, 0, 4 * u, 0, 0, 46 * u); g.lineJoin = 'round'; h.addColorStop(0, 'rgba(255,226,122,.75)'); h.addColorStop(1, 'rgba(255,226,122,0)'); S.daire(g, 0, 0, 46 * u, h);
    S.kart(g, -92 * u, -15 * u, 66 * u, 30 * u, 8 * u, '#4E8FD0', INK, 5 * u); S.sekil(g, [[-30 * u, -15 * u], [-6 * u, -25 * u], [0, -25 * u], [0, 25 * u], [-6 * u, 25 * u], [-30 * u, 15 * u]], '#C9D5DA', INK, 5 * u); g.fillStyle = '#FFFBE8'; g.fillRect(-4 * u, -20 * u, 6 * u, 40 * u); g.restore();
  }

  /* ================= 5. adım: balık da bakıyor ================= */
  /* ---- Duran görüntü saklanır: anahtar iki karede aynı kalınca sahne bir kez ayrı tuvale çizilir, sonra yalnız kopyalanır (eski bilgisayarlar için) ---- */
  var KAT = { t: null, a: '', son: '' };
  function oran() { return Math.min(2, window.devicePixelRatio || 1); }
  function zemin(g) { g.fillStyle = KAGIT; g.fillRect(0, 0, S.w, S.h); }
  function katman(g, anahtar, is) {
    var o = oran(), a = [anahtar, S.w, S.h, o, G.u, G.x, G.y, G.s, G.hy, !document.fonts || !document.fonts.check || document.fonts.check('16px Lexend')].join('|'), c; if (a !== KAT.son) { KAT.son = a; is(g); return; }
    if (KAT.a !== a) { KAT.a = a; KAT.t = KAT.t || document.createElement('canvas'); KAT.t.width = Math.round(S.w * o); KAT.t.height = Math.round(S.h * o); c = KAT.t.getContext('2d'); c.scale(o, o); is(c); } g.drawImage(KAT.t, 0, 0, S.w, S.h);
  }
  function iskele(g) {                                             // yalnız su yüzeyi oynar
    katman(g, ['isk', G.dip].join(), iskCiz); var u = G.u, Y = S.dik ? 262 : 226, X, i; g.strokeStyle = YUZEY; g.lineWidth = 5 * u; g.beginPath(); for (i = 0; i <= 80; i++) { X = i / 80 * S.w; g[i ? 'lineTo' : 'moveTo'](X, py(Y) + (S.az ? 0 : Math.sin(X * .021 / Math.max(.6, S.b) + S.t * 1.4) * 1.8 * u)); } g.stroke();
  }
  function iskCiz(g) {
    zemin(g); var u = G.u, D = S.dik, Y = D ? 262 : 226, Z = D ? 196 : 164, alt = S.h + 20, X, i; g.fillStyle = SU; g.fillRect(0, py(Y), S.w, S.h); var L = []; for (i = 0; i <= 40; i++) { X = i / 40 * S.w; L.push([X, py(G.dip) + Math.sin(X * .012) * 6 * u]); } L.push([S.w + 30, alt], [-30, alt]); S.sekil(g, L, KUM, INK, 5 * u);
    // iskele ve çocuk
    [34, 196].forEach(function (x) { S.kart(g, px(x), py(Z + 16), 20 * u, (G.dip - Z - 4) * u, 4 * u, '#7F5A3A', INK, 5 * u); }); S.kart(g, D ? -30 : px(-10), py(Z), (D ? px(244) + 30 : 254 * u), 24 * u, 5 * u, TAHTA, INK, 5 * u);
    S.cocuk(g, px(150), py(Z), (D ? 216 : 196) * u, { ink: INK, tip: 'kivir', sac: '#23180F', ten: '#B97B4E', ust: '#E9C23F', alt: '#3C5B93', bak: [1, .9], agiz: 1, el: [[-.24, .44], [.24, .44]] });
    // yüzey
    g.globalAlpha = .16; g.fillStyle = SU2; g.fillRect(0, py(Y), S.w, S.h); g.globalAlpha = 1;
    baliq(g, px(G.fx), py(G.fy), 74 * u, -1, '#FFD25E', { a: .2, bak: [1, -.9] });
    // balığın aklından geçen: başı yukarıda mı, aşağıda mı?
    [[G.bx - G.br * .62 + 6, G.by + G.br + 34, 8], [G.bx - G.br * .3, G.by + G.br + 12, 12]].forEach(function (c) { S.daire(g, px(c[0]), py(c[1]), c[2] * u, BEYAZ, INK, 4 * u); }); S.daire(g, px(G.bx), py(G.by), G.br * u, BEYAZ, INK, 6 * u);
    S.yuz(g, px(G.bx), py(G.by + 2), G.br * .33 * u, { ink: INK, tip: 'kivir', sac: '#23180F', ten: '#B97B4E' }); g.setLineDash([]); [-1, 1].forEach(function (s) { var x = px(G.bx), y0 = py(G.by + s * G.br * .53), y1 = py(G.by + s * G.br * .84), m = 11 * u; S.sekil(g, [[x, y0], [x, y1]], null, SU2, 7 * u, true); S.sekil(g, [[x - m, y1 - s * m], [x, y1], [x + m, y1 - s * m]], null, SU2, 7 * u, true); }); [-1, 1].forEach(function (s) { S.yaz(g, '?', px(G.bx + s * G.br * .68), py(G.by + 4), G.br * .5 * u, 'center', INK); });
  }

  var SAHNE = { havuz: havuzSahne, yandan: yandan, balikcil: balikcil, karanlik: karanlik, iskele: iskele };
  function ciz(g, dt) { g.fillStyle = KAGIT; g.fillRect(0, 0, S.w, S.h); if (G.bak) G.bak(dt); SAHNE[sahne](g, dt); }

  /* ---- yerleşim ---- */
  function yerles() {
    var x0, y0, x1, y1, K; if (S.dik) { x0 = 10; x1 = S.w - 10; y0 = S.ust + 4; y1 = S.h - S.altta - 6; } else if (S.kisa) { x0 = S.w * .43; x1 = S.w - 12; y0 = 44; y1 = S.h - 12; } else { x0 = S.w * .425; x1 = S.w - 36; y0 = 58; y1 = S.h - 22; }
    var ort = function (w, h, ox, oy) { G.u = Math.min((x1 - x0) / w, (y1 - y0) / h); G.x = (x0 + x1) / 2 - (w / 2 + ox) * G.u; G.y = (y0 + y1) / 2 - (h / 2 + oy) * G.u; if (S.dik) G.y = Math.min(G.y, y0 + 34 - oy * G.u); };
    if (sahne === 'havuz') { var r = 26 * Math.max(.86, S.b); HV.w = S.dik ? 25 : 34; K = (HV.w + HV.k) * 2 * 1.338; G.s = Math.min((x1 - x0) / K, (y1 - y0 - r) / 75); G.hx = (x0 + x1) / 2; G.hy = (y0 + r + y1) / 2 + 12.5 * G.s; if (S.dik) G.hy = Math.min(G.hy, y0 + r + 30 + 50 * G.s); G.pan = S.sinir(15 * G.s, 58, 128); }
    else if (sahne === 'yandan') { ort(640, 566, -20, -18); G.rg = Math.max(20, 27 * G.u); }
    else if (sahne === 'balikcil') { if (S.dik) ort(476, 440, -362, -124); else ort(560, 446, -436, -124); G.sol = -G.x / G.u - 20; G.rh = Math.max(24, 27 * G.u); }
    else if (sahne === 'karanlik') ort(652, 604, -6, -40);
    else { if (S.dik) { ort(500, 560, -4, -24); G.fx = 330; G.fy = 402; G.bx = 384; G.by = 88; G.br = 92; G.dip = (S.h - S.altta - 6 - G.y) / G.u; } else { ort(640, 484, 0, -36); G.fx = 446; G.fy = 316; G.bx = 520; G.by = 78; G.br = 96; if (S.kisa) G.y += 20; G.dip = (S.h - (S.kisa ? 62 : S.altta + 8) - G.y) / G.u; } }
    if (kol) kol.duzelt();
  }
  function sifirla(s) { sahne = s; tahmin = null; kol = null; G.bak = null; halka = []; }

  var adimlar = [
    /* 1. Tahmin et, sonra daldır */
    { gir: function () {
        sifirla('havuz'); CB.x = -4; CB.y = 6; yerles(); var self = this, bitti = false, sure = 0; S.de('Bu düz çubuğu suya daldırınca nasıl görünür?');
        S.resimli([['duz', 'Düz', kirik('duz')], ['yukari', 'Yukarı kırık', kirik('yukari')], ['asagi', 'Aşağı kırık', kirik('asagi')]], sec);
        function koy(x, y) { var e = Math.hypot(x - CB.x, y - CB.y); CB.x = S.sinir(x, S.dik ? -12 : -18, S.dik ? 2 : 8); CB.y = S.sinir(y, -20.5, 6); if (e > .15) G.oynadi = .25; kol.duzelt(); }
        function sec(k) {
          tahmin = k; S.de('Çubuğu suya daldır.', 'Turuncu ucundan tut.');
          kol = S.tut({ ad: 'Çubuğun ucu', cap: 92, cek: function (X, Y) { var p = tersi(X, Y, CB.z); koy(p[0] - Math.cos(CB.a) * CB.L, p[1] - Math.sin(CB.a) * CB.L); }, tus: function (dx, dy) { koy(CB.x + dx * 2, CB.y - dy * 2.6); } });
          kol.duzelt = function () { var p = cubukNokta(1), q = ekran(p[0], p[1], p[2]); kol.yer(q[0], q[1]); }; kol.koy = koy; kol.duzelt();
          G.bak = function (dt) { sure = CB.y < -12.5 ? sure + dt : 0; if (sure > .75 && !bitti) { bitti = true; S.de(k === 'yukari' ? 'Bildin: Suda yukarı kırık göründü. Çıkarınca yine dümdüz.' : 'Suda yukarı kırık göründü. Çıkarınca yine dümdüz.', 'Çubuk kırılmadı. Peki ne oldu?'); S.devam(); } };
          self.ileri = function () { if (!bitti) { var x = CB.x; S.yuru(CB.y, -19, 1700, function (y) { koy(S.ara(x, -6, .2), y); }); } return true; };
        }
        this.ileri = function () { S.resimsil(); sec('yukari'); };
      } },
    /* 2. Neden? Işığın yolunu izle */
    { gir: function () {
        sifirla('yandan'); YU.a0 = 9 * RAD; YU.a1 = 63 * RAD; YU.f = 20 * RAD; yerles(); var bitti = false, enAz = 9, enCok = 0; S.de('Gözü gezdir, ışığı izle.');
        kol = S.tut({ ad: 'Göz', cap: 92, cek: function (X, Y) { koy(Math.atan2((X - G.x) / G.u - YU.C[0], YU.C[1] - (Y - G.y) / G.u)); }, tus: function (dx, dy) { koy(YU.f + (dx || dy) * 3 * RAD); } });
        function koy(a) { if (a < -Math.PI / 2) a = 9; YU.f = S.sinir(a, YU.a0, YU.a1); enAz = Math.min(enAz, YU.f); enCok = Math.max(enCok, YU.f); kol.duzelt(); if (enCok - enAz > 33 * RAD && !bitti) { bitti = true; S.sonra(550, function () { S.de('Işık sudan çıkarken yön değiştiriyor.', 'Göz, ışık düz geldi sanır, ucu yukarıda görür.'); S.devam(); }); } }
        kol.duzelt = function () { var E = gozYeri(), o = gorunen(E, YU.uc, YU.Y), dx = o.q[0] - E[0], dy = o.q[1] - E[1], h = Math.hypot(dx, dy); kol.yer(px(E[0]) - dx / h * G.rg, py(E[1]) - dy / h * G.rg); }; kol.duzelt();
        this.ileri = function () { if (!bitti) S.yuru(YU.f, enCok < 55 * RAD ? 61 * RAD : 11 * RAD, 2000, koy); return true; };
      } },
    /* 3. Görev: balıkçıl nereye dalsın? */
    { gir: function () {
        sifirla('balikcil'); var mesgul = false, bitti = false, oynadi = false, n = 0; BK.H = BK.H0.slice(); BK.k = 0; BK.ag = 0; hedef = [-206, 128]; balikKoy(0); yerles(); S.de('Balıkçıl balığı yakalayacak. Gagasını nereye daldırsın?', 'Balığı onun gözüyle görüyorsun.');
        kol = S.tut({ ad: 'Nişan', cap: 92, cek: function (X, Y) { oynadi = true; koy((X - G.x) / G.u, (Y - G.y) / G.u); }, tus: function (dx, dy) { oynadi = true; koy(hedef[0] + dx * 12, hedef[1] + dy * 12); } }); kol.duzelt = function () { kol.yer(px(hedef[0]), py(hedef[1])); }; kol.koy = koy;
        function koy(x, y) { hedef = [S.sinir(x, -388, -140), S.sinir(y, 84, 282)]; nisan(); kol.duzelt(); } koy(hedef[0], hedef[1]);
        function balikKoy(i) { BAL.F = YERLER[i % YERLER.length].slice(); BAL.ger = 0; BAL.tut = null; BAL.ag = 0; BAL.kac = 0; BAL.g = i ? 0 : 1; }
        function vurdu() {                                         // gaganın ucunun geçtiği yol balığa değiyor mu? Dönen: yolun değdiği yer (0-1) ya da null; ust: üstünden mi geçti
          var a = [BK.H0[0] + BK.d[0] * BK.GAGA, BK.H0[1] + BK.d[1] * BK.GAGA], en = 1e9, k = 0; for (var i = 0; i <= 80; i++) { var x = S.ara(a[0], hedef[0], i / 80) - BAL.F[0] - 4, y = S.ara(a[1], hedef[1], i / 80) - BAL.F[1], q = x * x / 1156 + y * y / 324; if (q < en) { en = q; k = i / 80; G.ustten = y < 0; } } return en <= 1 ? k : null;
        }
        function dal() {
          if (mesgul || bitti) return; if (S._bas === S.t && !oynadi) { goster(); return; } oynadi = false; mesgul = true; S.dugme(null); kol.goster(false); var L = nisan() - BK.GAGA, v = vurdu(), D = L * (v === null ? 1 : v), t = 0, faz = 0, sak = D + BK.GAGA; n++;
          var uca = function (k) { BK.H = [BK.H0[0] + BK.d[0] * D * k, BK.H0[1] + BK.d[1] * D * k]; BK.k = k; };
          G.bak = function (dt) {
            t += dt; if (faz === 0) { var k = Math.min(1, t / .42); uca(k * k * (2.2 - 1.2 * k)); BK.ag = .1 * Math.sin(k * 3.1416); BAL.ger = S.sinir((k - .55) / .4, 0, 1); if (k === 1) { faz = 1; t = 0; if (v !== null) BAL.tut = [BK.H0[0] + BK.d[0] * sak, BK.H0[1] + BK.d[1] * sak]; } }
            else if (faz === 1) { if (v === null && t > .25) BAL.kac = -Math.pow(Math.max(0, t - .7), 2) * 520; if (t > (v === null ? .95 : .4)) { faz = 2; t = 0; if (v === null) { S.de(G.ustten ? 'Kaçtı! Balık göründüğünden daha derindeymiş.' : 'Kaçtı! Bu kez altından geçti.', G.ustten ? 'Biraz daha aşağıya nişan al.' : 'Biraz daha yukarıya nişan al.'); } } }
            else if (faz === 2) { k = S.yumusak(t / .9); uca(1 - k); BK.k = 1 - k; if (v === null) { BAL.kac = -Math.pow(t + .25, 2) * 520; BAL.ger = 1 - S.sinir((t - .3) / .5, 0, 1); BAL.g = BAL.ger; } else { var y = k * .9; BAL.tut = [BK.H[0] + BK.d[0] * (BK.GAGA - 6), BK.H[1] + BK.d[1] * (BK.GAGA - 6)]; BAL.g = 1 - k; BAL.ag = -y * .5; } if (t > .9) { faz = 3; t = 0; if (v === null) balikKoy(n); } }
            else if (v === null) { BAL.g = Math.min(1, t / .5); if (t > .5) { G.bak = null; mesgul = false; kol.goster(true).davet(true); S.dugme('Dal', dal); } }
            else { G.bak = null; bitti = true; S.de('Yakaladı! Göründüğü yerin altına daldı.', 'Işık suda yön değiştirdi, gaga ise dümdüz indi.'); S.devam(); }
          };
        }
        function goster() { if (mesgul || bitti) return; var a = hedef.slice(); mesgul = true; S.dugme(null); S.yuru(0, 1, 1100, function (k) { koy(S.ara(a[0], BAL.F[0], k), S.ara(a[1], BAL.F[1] + 6, k)); }, function () { mesgul = false; oynadi = true; dal(); }); }       // kumanda: nişanı balığın gerçek yerine götürür
        S.dugme('Dal', dal); kol.duzelt(); this.ileri = function () { goster(); return true; };
      } },
    /* 4. Adını koy: kırılma */
    { gir: function () {
        sifirla('karanlik'); FE.f = -52 * RAD; yerles(); var bitti = false, sure = 0; S.de('Işığı öyle tut ki suya girerken hiç yön değiştirmesin.', 'Noktalı çizgi, dümdüz gitseydi izleyeceği yol.');
        kol = S.tut({ ad: 'El feneri', cap: 92, cek: function (X, Y) { var a = Math.atan2((X - G.x) / G.u - FE.O[0], FE.O[1] - (Y - G.y) / G.u); if (Math.abs(a) < 5 * RAD) a = a * Math.abs(a) / (5 * RAD); koy(a); }, tus: function (dx, dy) { koy(FE.f + (dx || (FE.f > 0 ? dy : -dy)) * 3 * RAD); } });
        function koy(a) { FE.f = S.sinir(a, -64 * RAD, 64 * RAD); kol.duzelt(); } kol.duzelt = function () { kol.yer(px(FE.O[0] + Math.sin(FE.f) * (FE.R + 116)), py(FE.O[1] - Math.cos(FE.f) * (FE.R + 116))); }; kol.koy = koy; kol.duzelt();
        G.bak = function (dt) { sure = Math.abs(FE.f) < 2.6 * RAD ? sure + dt : 0; if (sure > .6 && !bitti) { bitti = true; S.de('Dik gelen ışık yön değiştirmedi.', 'Işığın maddeden maddeye geçerken yön değiştirmesine kırılma denir.'); S.devam(); } };
        this.ileri = function () { if (!bitti) S.yuru(FE.f, 0, 1600, koy); return true; };
      } },
    /* 5. Son soru */
    { son: true, gir: function () { sifirla('iskele'); yerles(); S.de('Balık da sana bakıyor. Başını olduğundan yüksekte mi görür, alçakta mı?', 'Yanındakiyle konuş. Işığın yolunu tersine çevir.'); S.bitir({ devam: [{ ad: 'Işık laboratuvarı', baslik: 'PhET: Bükülen Işık', phet: 'https://phet.colorado.edu/sims/html/bending-light/latest/bending-light_tr.html?screens=1' }] }); } }
  ];
  S.kur({ sutun: true, kagit: KAGIT, yazi: INK, altyazi: INK, odak: INK, yerles: yerles, ciz: ciz, adimlar: adimlar });
  window.__D = { G: G, CB: CB, YU: YU, BAL: BAL, BK: BK, FE: FE, gor: gor, ekran: ekran, gorunen: gorunen, gecis: gecis, son: function () { return SON; }, hedef: function () { return hedef; }, kol: function () { return kol; }, px: px, py: py };
})();

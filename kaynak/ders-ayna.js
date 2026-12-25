// başlık: Işığı köşenin arkasına nasıl gönderirsin?
// araç
(function () {
  'use strict';
  var KAGIT = '#1F3D3A', YAZI = '#F1FAF4', INK = '#0B1D1B', TUT = '#FF7033', ISIK = '#FFE27A', OZ = '#FFFBE8', YER = '#2F5A54', DUVAR = '#5C8C83', GUMUS = '#EAF4F7', ARKA = '#8AA7AC', DILIM = '#7FD8C4', MAVI = '#4E8FD0', KEDI = '#A99BD6';
  var G = {}, sahne = 'oda', RAD = Math.PI / 180, DIK = Math.PI / 2;
  var AYNALAR = [], DUVARLAR = [], HEDEF = null, isik = 0, bayrakA = null, bayrakAcik = false, aydin = 0, iz = null, kutu = [560, 440];
  var px = function (x) { return G.x + x * G.u; }, py = function (y) { return G.y + y * G.u; };

  /* ---- Işın izleme: ayna yansıtır, duvar ve hedef durdurur. Bütün yollar buradan çıkar. ---- */
  function kes(p, d, a, b) {
    var ex = b[0] - a[0], ey = b[1] - a[1], D = d[0] * ey - d[1] * ex; if (Math.abs(D) < 1e-9) return -1;
    var t = ((a[0] - p[0]) * ey - (a[1] - p[1]) * ex) / D, s = ((a[0] - p[0]) * d[1] - (a[1] - p[1]) * d[0]) / D; return t > 1e-6 && s >= 0 && s <= 1 ? t : -1;
  }
  function uclar(m) { var c = Math.cos(m.a + DIK) * m.L, s = Math.sin(m.a + DIK) * m.L; return [[m.x - c, m.y - s], [m.x + c, m.y + s]]; }
  function izle(p, d) {
    var P = [p.slice()], son = '', V = [];
    for (var i = 0; i < 9; i++) {
      var en = 1e9, ne = null; DUVARLAR.forEach(function (w) { var t = kes(p, d, w[0], w[1]); if (t > 0 && t < en) { en = t; ne = 'duvar'; } });
      AYNALAR.forEach(function (m) { var u = uclar(m), t = kes(p, d, u[0], u[1]); if (t > 0 && t < en) { en = t; ne = m; } });
      if (HEDEF) { var fx = HEDEF.x - p[0], fy = HEDEF.y - p[1], b = fx * d[0] + fy * d[1], q = HEDEF.r * HEDEF.r - (fx * fx + fy * fy - b * b); if (b > 0 && q > 0 && b - Math.sqrt(q) * .6 < en) { en = b - Math.sqrt(q) * .6; ne = 'hedef'; } }
      if (!ne) break; p = [p[0] + d[0] * en, p[1] + d[1] * en]; P.push(p); if (typeof ne === 'string') { son = ne; break; }
      var n = [Math.cos(ne.a), Math.sin(ne.a)], c = d[0] * n[0] + d[1] * n[1]; if (c > -.02) { son = 'arka'; break; } V.push(ne); d = [d[0] - 2 * c * n[0], d[1] - 2 * c * n[1]];
    }
    return { P: P, son: son, V: V };
  }
  function dik(x0, y0, x1, y1) { return [[[x0, y0], [x1, y0]], [[x1, y0], [x1, y1]], [[x1, y1], [x0, y1]], [[x0, y1], [x0, y0]]]; }

  /* ---- çizim ---- */
  function yol(g, L, kapa) { g.beginPath(); L.forEach(function (p, i) { g[i ? 'lineTo' : 'moveTo'](px(p[0]), py(p[1])); }); if (kapa) g.closePath(); }
  function oda(g, L) { g.lineJoin = 'round'; yol(g, L, 1); g.strokeStyle = INK; g.lineWidth = 34 * G.u; g.stroke(); g.strokeStyle = DUVAR; g.lineWidth = 24 * G.u; g.stroke(); g.fillStyle = YER; g.fill(); g.save(); yol(g, L, 1); g.clip(); g.strokeStyle = INK; g.lineWidth = 10 * G.u; g.stroke(); g.fillStyle = YER; g.restore(); yol(g, L, 1); g.fillStyle = YER; }
  function isin(g, P, k, ince) {                                  // k: yolun ne kadarı görünsün
    var U = 0, i; for (i = 1; i < P.length; i++) U += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); var kal = U * k, Q = [P[0]];
    for (i = 1; i < P.length && kal > 0; i++) { var b = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]), s = Math.min(1, kal / (b || 1)); Q.push([S.ara(P[i - 1][0], P[i][0], s), S.ara(P[i - 1][1], P[i][1], s)]); kal -= b; }
    g.lineJoin = g.lineCap = 'round'; [[24, 'rgba(255,226,122,.16)'], [13, 'rgba(255,226,122,.42)'], [6.5, ISIK], [2.6, OZ]].forEach(function (w) { yol(g, Q); g.strokeStyle = w[1]; g.lineWidth = Math.max(1.4, w[0] * G.u * (ince || 1)); g.stroke(); });
    return Q[Q.length - 1];
  }
  function leke(g, p, r) { var X = px(p[0]), Y = py(p[1]), R = r * G.u, h = g.createRadialGradient(X, Y, R * .08, X, Y, R); h.addColorStop(0, 'rgba(255,251,232,.95)'); h.addColorStop(.3, 'rgba(255,226,122,.6)'); h.addColorStop(1, 'rgba(255,226,122,0)'); S.daire(g, X, Y, R, h); }
  function okBasi(g, a, b, k) { var x = S.ara(a[0], b[0], k), y = S.ara(a[1], b[1], k), t = Math.atan2(b[1] - a[1], b[0] - a[0]), r = 15; yol(g, [[x + Math.cos(t) * r, y + Math.sin(t) * r], [x + Math.cos(t + 2.45) * r, y + Math.sin(t + 2.45) * r], [x + Math.cos(t) * -3, y + Math.sin(t) * -3], [x + Math.cos(t - 2.45) * r, y + Math.sin(t - 2.45) * r]], 1); g.fillStyle = OZ; g.fill(); g.strokeStyle = INK; g.lineWidth = 3 * G.u; g.lineJoin = 'round'; g.stroke(); }
  function ayna(g, m) {                                            // ön yüzü parlak, arkası koyu
    g.save(); g.translate(px(m.x), py(m.y)); g.rotate(m.a); var u = G.u, L = m.L * u, k = 13 * u; S.kart(g, -k, -L - 2 * u, k + 2.5 * u, 2 * L + 4 * u, 5 * u, ARKA, INK, 4.5 * u); g.fillStyle = GUMUS; g.fillRect(-4.5 * u, -L, 6 * u, 2 * L); g.restore();
  }
  function fener(g, x, y, a, acik) {                               // (x, y) camın ortası
    g.save(); g.translate(px(x), py(y)); g.rotate(a); var u = G.u; g.lineJoin = 'round';
    if (acik) { var h = g.createRadialGradient(0, 0, 4 * u, 0, 0, 46 * u); h.addColorStop(0, 'rgba(255,226,122,.75)'); h.addColorStop(1, 'rgba(255,226,122,0)'); S.daire(g, 0, 0, 46 * u, h); }
    S.kart(g, -92 * u, -15 * u, 66 * u, 30 * u, 8 * u, MAVI, INK, 5 * u); S.kart(g, -74 * u, -6 * u, 22 * u, 12 * u, 6 * u, INK);
    S.sekil(g, [[-30 * u, -15 * u], [-6 * u, -25 * u], [0, -25 * u], [0, 25 * u], [-6 * u, 25 * u], [-30 * u, 15 * u]], '#C9D5DA', INK, 5 * u); g.fillStyle = acik ? OZ : ARKA; g.fillRect(-4 * u, -20 * u, 6 * u, 40 * u); g.restore();
  }
  function topuzCiz(g, X, Y, a) { var r = 23 * Math.max(.86, S.b); S.daire(g, X, Y, r, TUT); g.save(); g.translate(X, Y); g.rotate(a); g.strokeStyle = INK; g.lineWidth = Math.max(3.4, 4 * S.b); g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(-r * .2, -r * .32); g.lineTo(-r * .52, 0); g.lineTo(-r * .2, r * .32); g.moveTo(r * .2, -r * .32); g.lineTo(r * .52, 0); g.lineTo(r * .2, r * .32); g.stroke(); g.restore(); }
  function kol(g, m) { var t = m.tut; if (!t || !t.acik) return; var c = Math.cos(m.a + t.yon * DIK), s = Math.sin(m.a + t.yon * DIK), a = [m.x + c * m.L * .8, m.y + s * m.L * .8], b = [m.x + c * t.R, m.y + s * t.R]; g.lineCap = 'round'; yol(g, [a, b]); g.strokeStyle = INK; g.lineWidth = 15 * G.u; g.stroke(); g.strokeStyle = ARKA; g.lineWidth = 6 * G.u; g.stroke(); topuzCiz(g, t.x, t.y, m.a); }

  function kediCiz(g, x, y, b, k) {                                // k: ne kadar aydınlık. Karanlıkta yalnız gözleri görünür
    g.save(); g.translate(px(x), py(y)); var u = b * G.u, w = Math.max(2.4, u * .05);
    if (k > .01) {
      g.globalAlpha = k; g.lineCap = g.lineJoin = 'round';
      [[w * 2 + u * .2, INK], [u * .2, KEDI]].forEach(function (c) { g.beginPath(); g.moveTo(u * .36, u * .8); g.bezierCurveTo(u * 1.1, u * .8, u * .95, u * .1, u * .72, -u * .02); g.strokeStyle = c[1]; g.lineWidth = c[0]; g.stroke(); });
      g.beginPath(); g.moveTo(-u * .32, -u * .1); g.bezierCurveTo(-u * .7, u * .5, -u * .62, u * .9, -u * .45, u * .9); g.lineTo(u * .45, u * .9); g.bezierCurveTo(u * .62, u * .9, u * .7, u * .5, u * .32, -u * .1); g.closePath(); g.fillStyle = KEDI; g.fill(); g.strokeStyle = INK; g.lineWidth = w; g.stroke();
      S.oval(g, 0, u * .56, u * .26, u * .32, 0, '#E9E2FA'); [-.2, .2].forEach(function (d) { S.oval(g, d * u, u * .86, u * .16, u * .09, 0, '#E9E2FA', INK, w * .8); });
      [-1, 1].forEach(function (s) { S.sekil(g, [[s * u * .47, -u * .3], [s * u * .46, -u * .98], [s * u * .08, -u * .72]], KEDI, INK, w); S.sekil(g, [[s * u * .38, -u * .56], [s * u * .39, -u * .8], [s * u * .23, -u * .69]], '#F2B8C9'); });
      S.oval(g, 0, -u * .36, u * .52, u * .43, 0, KEDI, INK, w); g.strokeStyle = INK; g.lineWidth = w * .8;
      S.sekil(g, [[-u * .06, -u * .28], [u * .06, -u * .28], [0, -u * .2]], '#F2B8C9', INK, w * .6); g.beginPath(); g.moveTo(0, -u * .2); g.quadraticCurveTo(-u * .02, -u * .1, -u * .13, -u * .12); g.moveTo(0, -u * .2); g.quadraticCurveTo(u * .02, -u * .1, u * .13, -u * .12); g.stroke();
      g.beginPath(); [-1, 1].forEach(function (s) { [[-.05, -.03], [.03, .05]].forEach(function (d) { g.moveTo(s * u * .24, -u * (.24 + d[0])); g.lineTo(s * u * .66, -u * (.24 + d[0] * 2.6 - d[1])); }); }); g.lineWidth = w * .6; g.stroke();
    }
    // gözler: karanlıkta parlar, ışık gelince keyifle kısılır
    [-1, 1].forEach(function (s) { var X = s * u * .2, Y = -u * .4; g.globalAlpha = 1 - k; if (k < .99) { S.oval(g, X * 1.15, Y, u * .19, u * .15 * goz(), s * .25, '#D6F59B'); if (goz() > .4) S.oval(g, X * 1.15, Y, u * .045, u * .13, 0, INK); } if (k > .01) { g.globalAlpha = k; g.strokeStyle = INK; g.lineWidth = w; g.beginPath(); g.arc(X, Y + u * .05, u * .1, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); } });
    g.restore();
  }
  function goz() { if (S.az) return 1; var t = S.t % 4.2; return t > 4 ? Math.abs(t - 4.1) * 10 : 1; }
  function baykus(g, X, Y, u) {                                    // u: boy (px)
    var w = Math.max(2.2, u * .05); g.save(); g.translate(X, Y); g.lineJoin = g.lineCap = 'round';
    [-1, 1].forEach(function (s) { S.sekil(g, [[s * u * .42, -u * .3], [s * u * .4, -u * .74], [s * u * .1, -u * .5]], '#9A7657', INK, w); });
    S.oval(g, 0, u * .06, u * .46, u * .56, 0, '#9A7657', INK, w); S.oval(g, 0, u * .24, u * .28, u * .34, 0, '#E8D3B4'); g.strokeStyle = '#9A7657'; g.lineWidth = w * .9; [[-.12, .14], [.1, .14], [-.02, .3], [-.16, .4], [.14, .38]].forEach(function (p) { g.beginPath(); g.arc(p[0] * u, p[1] * u, u * .06, .2, Math.PI - .2); g.stroke(); });
    [-1, 1].forEach(function (s) { S.oval(g, s * u * .4, u * .16, u * .14, u * .34, s * -.12, '#7E5E44', INK, w); S.daire(g, s * u * .19, -u * .2, u * .2, '#FFF6DE', INK, w); S.daire(g, s * u * .17, -u * .2, u * .095, INK); S.daire(g, s * u * .17 + u * .03, -u * .235, u * .03, '#FFFFFF'); });
    S.sekil(g, [[-u * .07, -u * .1], [u * .07, -u * .1], [0, u * .05]], '#FFC93C', INK, w * .8); g.restore();
  }

  /* ---- sahneler ---- */
  var FEN = [102, 316], AYN = [262, 428];                           // 1. adım: fener ve aynanın ortası
  function duvarda(a) { var d = [Math.cos(a), Math.sin(a)], en = 1e9; DUVARLAR.forEach(function (w) { var t = kes([AYN[0], AYN[1] - 2], d, w[0], w[1]); if (t > 0 && t < en) en = t; }); return [AYN[0] + d[0] * en, AYN[1] - 2 + d[1] * en]; }
  var SAHNE = {
    oda: function (g, dt) {
      oda(g, [[0, 0], [560, 0], [560, 440], [0, 440]]); var a = Math.atan2(AYN[1] - FEN[1], AYN[0] - FEN[0]); iz = izle(FEN, [Math.cos(a), Math.sin(a)]);
      if (isik > 0) { var u = isin(g, iz.P, isik); if (isik >= 1) leke(g, u, 56); } AYNALAR.forEach(function (m) { ayna(g, m); }); fener(g, FEN[0], FEN[1], a, isik > 0);
      if (bayrakA !== null) { var p = duvarda(bayrakA), X = px(p[0]), Y = py(p[1]), b = S.sinir(G.u * 84, 50, 100); g.save(); g.translate(X, Y); if (p[1] < 2) g.scale(1, -1); S.bayrak(g, 0, 0, b, p[0] > 540 ? 1 : p[0] < 20 ? -1 : 1, YAZI); g.restore(); if (bayrakAcik) topuzCiz(g, X, Y, p[1] < 2 ? 0 : DIK); else S.daire(g, X, Y, 7 * G.u, YAZI); }
    },
    aci: function (g) {
      oda(g, [[0, 0], [560, 0], [560, 460], [0, 460]]); var m = AYNALAR[0], P; iz = izle([96, 230], [1, 0]); P = iz.P;
      if (iz.V.length) { // iki açı, aynı renk; ortada normal
        var X = px(m.x), Y = py(m.y), R = 128 * G.u, o = P[2], r = Math.atan2(o[1] - m.y, o[0] - m.x), ge = Math.PI, fark = function (b) { var d = b - m.a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };
        [ge, r].forEach(function (b) { var d = fark(b); g.beginPath(); g.moveTo(X, Y); g.arc(X, Y, R, m.a, m.a + d, d < 0); g.closePath(); g.fillStyle = 'rgba(127,216,196,.42)'; g.fill(); g.beginPath(); g.arc(X, Y, R, m.a, m.a + d, d < 0); g.strokeStyle = DILIM; g.lineWidth = 6 * G.u; g.lineCap = 'butt'; g.stroke(); if (Math.abs(d) > .12) { var o1 = m.a + d / 2; g.beginPath(); g.moveTo(X + Math.cos(o1) * R * .88, Y + Math.sin(o1) * R * .88); g.lineTo(X + Math.cos(o1) * R * 1.12, Y + Math.sin(o1) * R * 1.12); g.stroke(); } });
        isin(g, P, 1); leke(g, P[2], 50); g.setLineDash([1, 13 * G.u]); g.lineCap = 'round'; g.strokeStyle = YAZI; g.lineWidth = 5.5 * G.u; yol(g, [[m.x, m.y], [m.x + Math.cos(m.a) * 178, m.y + Math.sin(m.a) * 178]]); g.stroke(); g.setLineDash([]);
        okBasi(g, P[0], P[1], .3); okBasi(g, P[1], P[2], Math.max(.62, Math.min(.8, 170 / Math.hypot(P[2][0] - P[1][0], P[2][1] - P[1][1]))));
      } else isin(g, P, 1);
      ayna(g, m); kol(g, m); fener(g, 96, 230, 0, true);
    },
    kose: function (g, dt) {
      oda(g, KOR); iz = izle([112, 440], [1, 0]); var v = iz.son === 'hedef'; aydin += ((v ? 1 : 0) - aydin) * Math.min(1, dt * 6);
      if (aydin > .02) { var h = g.createRadialGradient(px(HEDEF.x), py(HEDEF.y), 10 * G.u, px(HEDEF.x), py(HEDEF.y), 120 * G.u); h.addColorStop(0, 'rgba(255,226,122,' + .42 * aydin + ')'); h.addColorStop(1, 'rgba(255,226,122,0)'); g.save(); yol(g, KOR, 1); g.clip(); g.fillStyle = h; g.fillRect(px(-20), py(-20), 540 * G.u, 540 * G.u); g.restore(); }
      isin(g, iz.P, 1); if (!v) leke(g, iz.P[iz.P.length - 1], 46); kediCiz(g, HEDEF.x, HEDEF.y - 6, 52, aydin); AYNALAR.forEach(function (m) { ayna(g, m); }); AYNALAR.forEach(function (m) { kol(g, m); }); fener(g, 112, 440, 0, true);
    },
    periskop: function (g, dt) {
      AYNALAR.forEach(function (m) { m.a += (m.h - m.a) * (1 - Math.exp(-dt * 11)); }); var u = G.u, Z = 470; iz = izle([462, 92], [-1, 0]); var v = iz.son === 'hedef'; aydin += ((v ? 1 : 0) - aydin) * Math.min(1, dt * 5);
      // yer, ay, direk
      S.daire(g, px(386), py(8), 27 * u, '#F3EBCF'); S.daire(g, px(398), py(0), 23 * u, KAGIT); g.fillStyle = '#16302D'; g.fillRect(0, py(Z), S.w, S.h); g.fillStyle = INK; g.fillRect(0, py(Z), S.w, 5 * u);
      S.kart(g, px(476), py(150), 26 * u, (Z - 150) * u, 4 * u, '#6B5138', INK, 5 * u);
      // duvar
      var DX = 292, DY = 150; S.kart(g, px(DX), py(DY), 46 * u, (Z - DY) * u, 3 * u, '#A8656B', INK, 5 * u); g.strokeStyle = INK; g.globalAlpha = .45; g.lineWidth = 3 * u; g.beginPath(); for (var i = 1; i < 10; i++) { var y = py(DY + i * 32); g.moveTo(px(DX), y); g.lineTo(px(DX + 46), y); g.moveTo(px(DX + (i % 2 ? 30 : 14)), y - 32 * u); g.lineTo(px(DX + (i % 2 ? 30 : 14)), y); } g.stroke(); g.globalAlpha = 1;
      // boru: önü kesilmiş gibi, içi görünür
      var B = [[176, 52], [254, 52], [254, 66]], T = 215; yol(g, [[T - 39, 50], [T + 39, 50], [T + 39, 342], [T - 39, 342]], 1); g.fillStyle = '#2F5A54'; g.fill();
      isin(g, iz.P, 1, .8); if (!v) leke(g, iz.P[iz.P.length - 1], 34);
      g.strokeStyle = INK; g.lineWidth = 15 * u; g.lineCap = 'butt'; g.lineJoin = 'miter'; [[INK, 15], ['#C9D5DA', 6]].forEach(function (c) { g.strokeStyle = c[0]; g.lineWidth = c[1] * u; yol(g, [[T + 39, 58], [T + 39, 50], [T - 39, 50], [T - 39, 262]]); g.stroke(); yol(g, [[T + 39, 128], [T + 39, 342], [T - 39, 342], [T - 39, 334]]); g.stroke(); });
      AYNALAR.forEach(function (m) { ayna(g, m); }); baykus(g, px(489), py(104), 80 * u);
      S.cocuk(g, px(92), py(Z), 200 * u, { ink: INK, tip: 'uzun', ust: '#E3A72F', alt: '#3C5B93', bak: [1, -.1], agiz: v ? 1 : 0, saskin: aydin > .6, el: [[-.24, .42], [.3, .6]] });
      // gözün gördüğü
      var cx = px(66), cy = py(84), R = 76 * u; [[96, 208, 7], [84, 184, 11]].forEach(function (c) { S.daire(g, px(c[0]), py(c[1]), c[2] * u, '#F1FAF4', INK, 3.5 * u); }); g.save(); g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fillStyle = '#081412'; g.fill(); g.clip(); if (aydin > .02) { g.globalAlpha = aydin; g.fillStyle = '#2A4E63'; g.fillRect(cx - R, cy - R, 2 * R, 2 * R); baykus(g, cx, cy + 10 * u, 104 * u); g.globalAlpha = 1; } g.restore(); S.daire(g, cx, cy, R, null, INK, 13 * u); S.daire(g, cx, cy, R, null, '#F1FAF4', 6 * u);
    },
    boy: function (g) {
      var u = G.u, Z = 450; g.fillStyle = '#16302D'; g.fillRect(0, py(Z), S.w, S.h); g.fillStyle = INK; g.fillRect(0, py(Z), S.w, 5 * u);
      var t0 = S.dik ? S.ust - 4 : -40; S.kart(g, px(404), t0, 90 * u, py(Z) - t0, 0, DUVAR, INK, 5 * u);
      S.cocuk(g, px(120), py(Z), 350 * u, { ink: INK, tip: 'kivir', sac: '#23180F', ten: '#B97B4E', ust: '#7C62D0', alt: '#3C5B93', bak: [1, .1], agiz: 0, el: [[-.25, .43], [.07, .75]] });
      // aynanın ortası belli, uçları öğrencinin
      S.kart(g, px(390), py(170), 16 * u, 90 * u, 3 * u, ARKA, INK, 5 * u); g.fillStyle = GUMUS; g.fillRect(px(392), py(173), 6 * u, 84 * u); g.setLineDash([1, 15 * u]); g.lineCap = 'round'; g.lineWidth = 6 * u; g.strokeStyle = YAZI; yol(g, [[396, 158], [396, 40]]); g.stroke(); yol(g, [[396, 272], [396, 430]]); g.stroke(); g.setLineDash([]);
      g.lineJoin = 'round'; [[40, -1], [430, 1]].forEach(function (c) { yol(g, [[382, c[0] - c[1] * 14], [396, c[0]], [410, c[0] - c[1] * 14]]); g.stroke(); }); S.yaz(g, '?', px(318), py(222), 96 * u, 'center', YAZI);
    }
  };
  var KOR = [[0, 380], [330, 380], [330, 120], [90, 120], [90, 0], [450, 0], [450, 500], [0, 500]];

  function ciz(g, dt) { g.fillStyle = KAGIT; g.fillRect(0, 0, S.w, S.h); if (G.bak) G.bak(dt); SAHNE[sahne](g, dt); }
  function yerles() {
    var b = kutu, x0, y0, x1, y1; if (S.dik) { x0 = 26; x1 = S.w - 26; y0 = S.ust + 14; y1 = S.h - S.altta - 16; } else if (S.kisa) { x0 = S.w * .45; x1 = S.w - 26; y0 = 56; y1 = S.h - 20; } else { x0 = S.w * .435; x1 = S.w - 52; y0 = Math.max(62, S.h * .085); y1 = S.h - 44; }
    G.u = Math.min((x1 - x0) / b[0], (y1 - y0) / b[1]); G.x = (x0 + x1) / 2 - b[0] * G.u / 2 - (b[2] || 0) * G.u; G.y = (y0 + y1) / 2 - b[1] * G.u / 2 - (b[3] || 0) * G.u; if (S.dik && b[1] * G.u < y1 - y0) G.y = Math.min(G.y, y0 + (y1 - y0 - b[1] * G.u) * .42 - (b[3] || 0) * G.u);
    AYNALAR.forEach(function (m) { if (m.tut) m.tut.duzelt(); if (m.alan) m.alan.duzelt(); }); if (G.bay) G.bay.duzelt();
  }
  function sifirla(s, K, D) { sahne = s; kutu = K; DUVARLAR = D; AYNALAR = []; HEDEF = null; isik = 0; bayrakA = null; bayrakAcik = false; aydin = 0; G.bak = null; G.bay = null; }

  // Aynayı ucundaki topuzdan çevir. Doğru açının çevresinde (dogru) topuz biraz ağırlaşır, parmakla da tutturulabilsin.
  function dondur(m, ad, yon, R, alt, ust, dogru, deg) {
    var T = S.tut({ ad: ad, cap: 88, cek: function (x, y) { var a = Math.atan2((y - G.y) / G.u - m.y, (x - G.x) / G.u - m.x) - yon * DIK; while (a - m.a > Math.PI) a -= 2 * Math.PI; while (a - m.a < -Math.PI) a += 2 * Math.PI; if (dogru !== null) { var d = a - dogru, s = 6 * RAD; if (Math.abs(d) < s) a = dogru + d * Math.abs(d) / s; } T.koy(a); },
      tus: function (dx, dy) { var t = m.a + yon * DIK, s = -Math.sin(t) * dx + Math.cos(t) * dy; T.koy(m.a + (s < 0 ? -1 : 1) * 2.5 * RAD); }, birak: function () { if (G.birak) G.birak(); } });
    T.yon = yon; T.R = R; T.koy = function (a) { m.a = S.sinir(a, alt, ust); T.duzelt(); if (deg) deg(m.a); }; T.duzelt = function () { T.yer(px(m.x + Math.cos(m.a + yon * DIK) * R), py(m.y + Math.sin(m.a + yon * DIK) * R)); }; m.tut = T; T.duzelt(); return T;
  }

  var adimlar = [
    /* 1. Tahmin et: ışık nereye gider? */
    { gir: function () {
        sifirla('oda', [560, 440], dik(0, 0, 560, 440)); AYNALAR = [{ x: AYN[0], y: AYN[1], L: 82, a: -DIK }]; bayrakA = -DIK; bayrakAcik = true; yerles(); var self = this, acti = false, bitti = false, dogru = -Math.atan2(AYN[1] - FEN[1], AYN[0] - FEN[0]);
        S.de('Işık aynaya çarpınca duvarın neresine gider?', 'Bayrağı koy, sonra ışığı aç.');
        var b = S.tut({ ad: 'Bayrak', cap: 84, cek: function (x, y) { koy(Math.atan2((y - G.y) / G.u - AYN[1], (x - G.x) / G.u - AYN[0])); }, tus: function (dx, dy) { var t = bayrakA; koy(bayrakA + ((-Math.sin(t) * dx + Math.cos(t) * dy) < 0 ? -1 : 1) * 4 * RAD); } });
        b.duzelt = function () { var p = duvarda(bayrakA); b.yer(px(p[0]), py(p[1])); }; G.bay = b; b.duzelt();
        function koy(a) { if (a > 0) a = a > DIK ? -Math.PI : 0; bayrakA = S.sinir(a, -172 * RAD, -8 * RAD); b.duzelt(); }
        function ac() { if (acti) return; acti = true; S.dugme(null); b.goster(false); bayrakAcik = false; G.bak = function (dt) { isik = Math.min(1, isik + dt / 1.15); if (isik >= 1) { G.bak = null; S.sonra(450, tam); } }; }
        function tam() { if (bitti) return; bitti = true; var f = Math.abs(bayrakA - dogru) / RAD; S.de('Işık, geldiği eğimle sekti.', f < 5 ? 'Bayrağın tam yerinde.' : f < 13 ? 'Bayrağın çok yakın.' : 'Bayrağınla ışığın arasına bak.'); S.devam(); }
        S.dugme('Işığı aç', ac);
        this.ileri = function () { if (!acti) S.yuru(bayrakA, dogru - 3 * RAD, 1000, koy, ac); return true; };
      } },
    /* 2. Aynayı çevir: iki açı hep eşit */
    { gir: function () {
        sifirla('aci', [560, 460], dik(0, 0, 560, 460)); var m = { x: 348, y: 230, L: 88, a: -Math.PI + 34 * RAD }, self = this, enAz = 99, enCok = 0, bitti = false; AYNALAR = [m]; S.de('Aynayı çevir, iki açıya bak.');
        dondur(m, 'Aynanın ucu', -1, 122, -Math.PI - 66 * RAD, -Math.PI + 66 * RAD, null, function (a) { var i = Math.abs(a + Math.PI) / RAD; enAz = Math.min(enAz, i); enCok = Math.max(enCok, i); if (enAz < 16 && enCok > 50 && !bitti) { bitti = true; S.sonra(500, tam); } }); yerles();
        function tam() { S.de('İki açı hep eşit.', 'Ortadaki dik çizgiye normal denir. Gelen ve yansıyan ışın onun iki yanındadır.'); S.devam(); }
        this.ileri = function () { if (!bitti) S.yuru(m.a, -Math.PI + 58 * RAD, 1100, m.tut.koy, function () { S.yuru(m.a, -Math.PI - 36 * RAD, 2000, m.tut.koy); }); return true; };
      } },
    /* 3. Görev: ışığı köşenin arkasına götür */
    { gir: function () {
        sifirla('kose', [450, 500], KOR.map(function (p, i) { return [p, KOR[(i + 1) % KOR.length]]; })); var A = { x: 390, y: 440, L: 54, a: -163 * RAD }, B = { x: 390, y: 60, L: 54, a: 101 * RAD }, self = this, sure = 0, bitti = false; AYNALAR = [A, B]; HEDEF = { x: 152, y: 62, r: 40 };
        S.de('Işığı köşenin arkasındaki kediye ulaştır.', 'İki aynayı da çevir.');
        dondur(A, 'Alttaki ayna', 1, 84, -178 * RAD, -96 * RAD, -135 * RAD); dondur(B, 'Üstteki ayna', 1, 84, 94 * RAD, 178 * RAD, 135 * RAD); yerles();
        G.bak = function (dt) { if (iz && iz.son === 'hedef') sure += dt; else sure = 0; if (sure > .5 && !bitti) { bitti = true; AYNALAR.forEach(function (m) { m.tut.goster(false); }); S.sonra(250, function () { S.de('Işık köşeyi döndü!', 'Her aynada, geldiği açıyla sekti.'); S.devam(); }); } };
        this.ileri = function () { if (!bitti) S.yuru(A.a, -135 * RAD, 1300, A.tut.koy, function () { S.yuru(B.a, 135 * RAD, 1300, B.tut.koy); }); return true; };
      } },
    /* 4. Adını koy: periskop */
    { gir: function () {
        sifirla('periskop', [545, 500, -6, -22], []); var self = this, sure = 0, bitti = false, T = 215;
        // duvarlar: borunun içi (iki ağzı açık), tuğla duvar, çocuğun başının arkası
        DUVARLAR = [[[T + 39, 50], [T + 39, 58]], [[T + 39, 128], [T + 39, 342]], [[T - 39, 50], [T - 39, 262]], [[T - 39, 334], [T - 39, 342]], [[T - 39, 50], [T + 39, 50]], [[T - 39, 342], [T + 39, 342]], [[20, 0], [20, 470]], [[440, 0], [600, 0]], [[600, -60], [600, 470]], [[466, 60], [466, 150]]];
        var ust = { x: T, y: 92, L: 40, a: -45 * RAD, h: -45 * RAD, n: 0, D: [-45, 0, 45] }, alt = { x: T, y: 298, L: 40, a: -DIK, h: -DIK, n: 1, D: [-45, -90, -135] }; AYNALAR = [ust, alt]; HEDEF = { x: 104, y: 298, r: 20 };
        S.de('Duvarın öte yanını gör.', 'Aynalara dokun, dönsünler.');
        AYNALAR.forEach(function (m, i) { m.yon = 1; var s = S.sec(i ? 'Alttaki aynayı çevir' : 'Üstteki aynayı çevir', function () { cevir(m); }); s.el.className = 'sec tut davet'; s.el.style.cssText = 'margin:0;cursor:pointer'; s.duzelt = function () { var r = Math.max(34, 56 * G.u); s.yer(px(m.x) - r, py(m.y) - r, 2 * r, 2 * r); s.el.style.borderRadius = '50%'; }; m.alan = s; }); yerles();
        function cevir(m) { if (bitti) return; if (m.n + m.yon > 2 || m.n + m.yon < 0) m.yon = -m.yon; m.n += m.yon; m.h = m.D[m.n] * RAD; }
        G.bak = function (dt) { if (iz && iz.son === 'hedef') sure += dt; else sure = 0; if (sure > .55 && !bitti) { bitti = true; AYNALAR.forEach(function (m) { m.alan.el.style.display = 'none'; }); S.de('Baykuşu gördün! Bu araca periskop denir.', 'Denizaltılar da böyle bakar.'); S.devam(); } };
        this.ileri = function () { if (!bitti) { S._yol = S.t + 1.1; cevir(ust.n < 2 ? ust : alt); } return true; };
      } },
    /* 5. Son soru */
    { son: true, gir: function () { sifirla('boy', [500, 460, 0, -10], []); yerles(); S.de('Kendini baştan ayağa görmek için ayna ne kadar uzun olmalı?', 'Yanındakiyle konuş, sonra evde deneyin.'); S.bitir({}); } }
  ];
  S.kur({ sutun: true, kagit: KAGIT, yazi: YAZI, altyazi: YAZI, odak: YAZI, yerles: yerles, ciz: ciz, adimlar: adimlar });
  window.__D = { G: G, iz: function () { return iz; }, aynalar: function () { return AYNALAR.map(function (m) { return +(m.a / RAD).toFixed(1); }); }, bayrak: function () { return bayrakA / RAD; }, px: px, py: py, A: function (i) { return AYNALAR[i]; } };
})();

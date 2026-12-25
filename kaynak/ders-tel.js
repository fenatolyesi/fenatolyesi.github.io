// başlık: Hangi tel ampulü daha parlak yakar?
// araç
(function () {
  'use strict';
  var KARA = [74, 34, 51], AYDIN = [255, 224, 168], INK = '#240D18', TUT = '#FF7033', BEYAZ = '#FFFFFF', KABLO = '#EDE7F2', METAL = '#C9CFDD', ACIK = '#FFFFFF', KOYU = '#1C0912', GRI = '#8C93AD', PIL = '#3F8F7A', PIRINC = '#E3B55B', NOKTA = '#2F6FE0', TAHTA = '#B98A56', TAHTA2 = '#9B7044', SERIT = '#FFF1D6';
  var G = {}, sahne = 'tek', isik = 0, akis = 0, tahmin = null, kol = null, acikYazi = null;
  // Bütün ölçüler 620 x 580'lik bir kutuya göre
  var px = function (x) { return G.x + x * G.u; }, py = function (y) { return G.y + y * G.u; }, bx = function (X) { return (X - G.x) / G.u; }, by = function (Y) { return (Y - G.y) / G.u; };

  /* ---- devre hesabı: pil, ampul (6 ohm) ve deneme teli art arda. Telin direnci boyla artar, kesitle azalır, maddeye bağlıdır ---- */
  var AMPUL = 6, INCE = 12, TAMBOY = 1.2, CAP = [6, 12, 24];       // ohm, ohm/metre (ince krom-nikel tel), metre, çizilen çaplar
  function direnc(boy, cap, oz) { return INCE * (oz || 1) * boy * (CAP[0] / cap) * (CAP[0] / cap); }
  function akim(R) { return AMPUL / (AMPUL + R); }                 // telsiz duruma göre akım
  function parlak(R) { return Math.pow(akim(R), 1.2); }            // ampulün gücü akımın karesiyle gider; göze gelen parlaklık onun 0,6 kuvvetiyle
  var R = Infinity;                                               // o andaki deneme telinin direnci; Infinity: yol açık
  var MADDE = [['bakır', '#C26B55', .0155], ['demir', '#D5D9E0', .09], ['krom-nikel', '#93A3C9', 1]];      // öz direnç oranları: 1,7 / 9,7 / 110

  function oda(b) { return [0, 1, 2].map(function (i) { return Math.round(S.ara(KARA[i], AYDIN[i], S.sinir(b, 0, 1))); }); }
  function rgb(c) { return 'rgb(' + c.join(',') + ')'; }

  /* ---- teller: Bezier eğrisi, noktalar bu yolun üstünde akar ---- */
  function egri(a, b, da, db, L) {
    L = L || Math.max(50, Math.hypot(b[0] - a[0], b[1] - a[1]) * .5); var P = [a, [a[0] + da[0] * L, a[1] + da[1] * L], [b[0] + db[0] * L, b[1] + db[1] * L], b], n = [];
    for (var i = 0; i <= 28; i++) { var t = i / 28, u = 1 - t, k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]; n.push([k[0] * P[0][0] + k[1] * P[1][0] + k[2] * P[2][0] + k[3] * P[3][0], k[0] * P[0][1] + k[1] * P[1][1] + k[2] * P[2][1] + k[3] * P[3][1]]); }
    return n;
  }
  function ciz1(g, n, renk, w) { g.beginPath(); n.forEach(function (p, i) { g[i ? 'lineTo' : 'moveTo'](px(p[0]), py(p[1])); }); g.strokeStyle = renk; g.lineWidth = w * G.u; g.lineJoin = g.lineCap = 'round'; g.stroke(); }
  function kablo(g, n) { ciz1(g, n, INK, 14); ciz1(g, n, KABLO, 7.5); }
  function noktalar(g, gidis, donus) {                            // elektronlar: eksi uçtan çıkar, artı uca döner; sürat akımla orantılı ve her yerde aynı
    var a = akis - Math.floor(akis), tam = Math.floor(akis);
    [gidis, donus].forEach(function (yol, d) {                    // gidiş yolunda aralık baştan, dönüşte sondan sayılır: mandal kayarken noktalar yerinden oynamaz
      var u = [0], i; for (i = 1; i < yol.length; i++) u.push(u[i - 1] + Math.hypot(yol[i][0] - yol[i - 1][0], yol[i][1] - yol[i - 1][1]));
      var L = u[u.length - 1], n = Math.floor(L / AR) + 2;
      for (var k = 0; k < n; k++) {
        var s = d ? L - (k + 1 - a) * AR : (k + a) * AR, j = 1; if (s < 0 || s > L) continue; while (j < u.length - 1 && u[j] < s) j++;
        var p = yol[j - 1], q = yol[j], f = (s - u[j - 1]) / ((u[j] - u[j - 1]) || 1), y = S.ara(p[2] || 0, q[2] || 0, f) * KAY[((k - tam) % 7 + 7) % 7];
        S.daire(g, px(S.ara(p[0], q[0], f)), py(S.ara(p[1], q[1], f) + y), 5.6 * G.u, NOKTA, BEYAZ, 2.2 * G.u);
      }
    });
  }

  /* ---- parçalar ---- */
  function kutu(g, x, y, w, h, renk, k) { g.beginPath(); g.rect(px(x), py(y), w * G.u, h * G.u); g.fillStyle = renk; g.fill(); if (k !== 0) { g.strokeStyle = INK; g.lineWidth = (k || 5) * G.u; g.lineJoin = 'round'; g.stroke(); } }
  function pil(g, x, y, L) {
    var h = 88; kutu(g, x + L / 2, y - 18, 17, 36, METAL); kutu(g, x - L / 2, y - h / 2, L, h, PIL); kutu(g, x + L / 2 - 56, y - h / 2, 56, h, PIRINC); kutu(g, x - L / 2, y - h / 2, 15, h, METAL);
    g.strokeStyle = BEYAZ; g.lineWidth = 6.5 * G.u; g.lineCap = 'round'; g.beginPath(); g.moveTo(px(x - L / 2 + 36), py(y)); g.lineTo(px(x - L / 2 + 60), py(y)); g.stroke(); S.yaz(g, '+', px(x + L / 2 - 28), py(y - 3), 48 * G.u, 'center', INK);
  }
  function hale(g, X, Y, r, b) { if (b < .01) return; var h = g.createRadialGradient(X, Y, r * .5, X, Y, r * 3.1); h.addColorStop(0, 'rgba(255,250,220,' + .95 * b + ')'); h.addColorStop(.36, 'rgba(255,238,170,' + .5 * b + ')'); h.addColorStop(1, 'rgba(255,229,160,0)'); g.fillStyle = h; g.fillRect(X - r * 3.1, Y - r * 3.1, r * 6.2, r * 6.2); }
  function ampul(g, x, y, r, b) {                                  // x, y: camın ortası (kutu birimi); b: parlaklık
    var k = r / 105, X = px(x), Y = py(y), q = r * G.u; hale(g, X, Y, q, b);
    g.beginPath(); g.arc(X, Y, q, Math.PI * .72, Math.PI * 2.28); g.bezierCurveTo(X + q * .5, Y + q * .92, X + q * .37, Y + q * .96, X + q * .36, Y + q * 1.12); g.lineTo(X - q * .36, Y + q * 1.12); g.bezierCurveTo(X - q * .37, Y + q * .96, X - q * .5, Y + q * .92, X + Math.cos(Math.PI * .72) * q, Y + Math.sin(Math.PI * .72) * q); g.closePath();
    g.fillStyle = 'rgba(255,' + Math.round(S.ara(255, 246, b)) + ',' + Math.round(S.ara(250, 190, b)) + ',' + S.ara(.2, .96, Math.min(1, b * 1.15)) + ')'; g.fill(); g.strokeStyle = INK; g.lineWidth = 5 * G.u; g.stroke();
    var ic = [[x - 19 * k, y + 118 * k], [x - 24 * k, y + 60 * k], [x - 42 * k, y + 6 * k]], son = [[x + 42 * k, y + 6 * k], [x + 24 * k, y + 60 * k], [x + 19 * k, y + 118 * k]], sar = []; for (var i = 0; i <= 14; i++) sar.push([x + (-42 + 6 * i) * k, y + (6 + (i === 0 || i === 14 ? 0 : i % 2 ? -11 : 9)) * k]);
    ciz1(g, ic, INK, 4.6 * k); ciz1(g, son, INK, 4.6 * k); var a = S.sinir((b - .05) / .3, 0, 1); ciz1(g, sar, a > 0 ? S.karis('#6B1524', '#D8422E', a) : INK, (4.6 + 3 * b) * k); if (b > .3) { g.globalAlpha = S.sinir((b - .3) / .25, 0, 1); ciz1(g, sar, '#FFF6CF', (1.4 + 2.4 * b) * k); g.globalAlpha = 1; }
    kutu(g, x - 38 * k, y + 116 * k, 76 * k, 66 * k, METAL); g.strokeStyle = INK; g.lineWidth = 3.4 * G.u; [133, 149, 165].forEach(function (s) { g.beginPath(); g.moveTo(px(x - 38 * k), py(y + (s + 5) * k)); g.lineTo(px(x + 38 * k), py(y + (s - 5) * k)); g.stroke(); });
    return { ic: ic, sar: sar, son: son };
  }
  function mandal(g, x, y, yatay, renk) {                          // (x, y): tele değdiği yer
    g.save(); g.translate(px(x), py(y)); g.scale(G.u, G.u); if (yatay) g.rotate(Math.PI / 2); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 5;
    [-1, 1].forEach(function (s) { S.sekil(g, [[s * 2, 9], [s * 10, 7], [s * 15, -30], [s * 1.5, -30]], METAL, INK, 4.5); }); S.kart(g, -18, -84, 36, 58, 11, renk, INK, 5);
    g.strokeStyle = INK; g.lineWidth = 4.6; g.beginPath(); [-1, 1].forEach(function (s) { g.moveTo(s * 4, -62); g.lineTo(s * 10, -55); g.lineTo(s * 4, -48); }); if (!yatay || G.oklu) g.stroke(); g.restore();
  }

  /* ---- ortak devre: üstte pil ile ampul, altta deneme teli ---- */
  var AX = 430, AY = 104, SOL = 64, SAG = 572, TY = 452, SIRA = [398, 459, 520], SAG3 = 498, AR = 44, KAY = [-.9, .5, -.25, 1, -.6, .15, .8];
  function ustDevre(g, b) {                                        // pilin iki ucundan çıkan kablolar, pil, ampul
    var arti = egri([287, 252], [AX - 70, AY + 145], [.7, .5], [-.7, .45], 40), eksi = sahne === 'uc' ? egri([60, 252], [SOL, SIRA[0] - 8], [-1, .1], [0, -1], 58) : egri([60, 252], [SOL, TY], [-1, .1], [-.55, -.75], 92); kablo(g, arti); kablo(g, eksi);
    return { arti: arti, eksi: eksi, ciz: function () { kutu(g, AX - 96, AY + 130, 192, 30, '#8C93AD'); var A = ampul(g, AX, AY, 74, b); [-70, 70].forEach(function (d) { S.daire(g, px(AX + d), py(AY + 145), 9 * G.u, PIRINC, INK, 3.4 * G.u); }); pil(g, 165, 252, 210); return A; } };
  }
  function ampulYolu(A) { return [[AX + 70, AY + 145], [AX + 13, AY + 145]].concat(A.son.slice().reverse(), A.sar.slice().reverse(), A.ic.slice().reverse(), [[AX - 13, AY + 145], [AX - 70, AY + 145]]); }
  function telCiz(g, x0, x1, y, cap, renk, al) { g.globalAlpha = al === undefined ? 1 : al; ciz1(g, [[x0, y], [x1, y]], INK, cap + 7); ciz1(g, [[x0, y], [x1, y]], renk, cap); g.globalAlpha = 1; }

  /* ---- tek tel: mandal telin üstünde kayar, yalnız soldan mandala kadar olan parça devrededir ---- */
  var mx = 116, TELR = '#93A3C9';
  function boy() { return (mx - SOL) / (SAG - SOL) * TAMBOY; }
  function tekSahne(g) {
    var U = ustDevre(g, isik), i, x;
    kutu(g, 22, 484, 592, 46, TAHTA); g.fillStyle = TAHTA2; g.fillRect(px(24.5), py(514), 587 * G.u, 13.5 * G.u); kutu(g, SOL, 491, mx - SOL, 15, SERIT, 3.4);      // mezura: devredeki boy
    g.strokeStyle = INK; g.lineCap = 'round'; for (i = 0; i <= 12; i++) { x = SOL + (SAG - SOL) * i / 12; g.lineWidth = (i % 3 ? 2.6 : 4) * G.u; g.beginPath(); g.moveTo(px(x), py(491)); g.lineTo(px(x), py(i % 3 ? 500 : 506)); g.stroke(); }
    [SOL, SAG].forEach(function (x) { kutu(g, x - 7, TY - 2, 14, 36, PIRINC, 4); });
    telCiz(g, mx, SAG, TY, CAP[0], TELR, .38); telCiz(g, SOL, mx, TY, CAP[0], TELR); [SOL, SAG].forEach(function (x) { S.daire(g, px(x), py(TY), 10 * G.u, PIRINC, INK, 4 * G.u); });
    var yk = Math.hypot(mx - AX - 70, TY - 84 - AY - 145), ip = egri([AX + 70, AY + 145], [mx, TY - 84], [.12, 1], [0, -S.ara(1, .52, S.sinir((AX - mx) / 300, 0, 1))], Math.max(56, yk * .4)); kablo(g, ip); var A = U.ciz();
    if (G.foto) fotograf(g);
    if (isik > .04) noktalar(g, [[270, 252], [60, 252]].concat(U.eksi, [[SOL, TY], [mx, TY]]), ip.slice().reverse().concat(ampulYolu(A), U.arti.slice().reverse()));
    G.oklu = !!(kol && kol.acik); mandal(g, mx, TY, false, G.oklu ? TUT : GRI);
    if (tahmin) S.pankart(g, px(112), py(208), G.pan, tahmin, INK, 1);
  }
  function fotograf(g) {                                           // örnek ışık: odanın rengiyle birlikte. Işık tutunca fotoğrafın zemini odaya karışır; altında, kullanılan uzun ve daha kalın tel
    var b = G.foto, x = 26, y = -2, w = 212, h = 194, i = 10, H = h - 56; g.save(); g.translate(px(x + w / 2), py(y + h / 2)); g.rotate(-.035); g.translate(-px(x + w / 2), -py(y + h / 2)); S.kart(g, px(x), py(y), w * G.u, h * G.u, 7 * G.u, BEYAZ, INK, 5 * G.u);
    g.save(); g.beginPath(); g.rect(px(x + i), py(y + i), (w - 2 * i) * G.u, H * G.u); g.clip(); g.fillStyle = rgb(oda(b)); g.fill(); ampul(g, x + w / 2, y + 62, 37, b); kutu(g, x + w / 2 - 62, y + 128, 124, 30, GRI); g.restore(); g.beginPath(); g.rect(px(x + i), py(y + i), (w - 2 * i) * G.u, H * G.u); g.strokeStyle = INK; g.lineWidth = 4 * G.u; g.stroke();
    telCiz(g, x + 24, x + w - 24, y + h - 23, CAP[1], TELR); [x + 22, x + w - 22].forEach(function (X) { S.daire(g, px(X), py(y + h - 23), 10 * G.u, PIRINC, INK, 3.6 * G.u); }); g.restore();
  }

  /* ---- üç tel: mandal, denenecek telin ucuna takılır ---- */
  var TEL3 = [], takili = -1, BX = 502, BY = 312, ux = BX, uy = BY, hx = BX, hy = BY, sure = 0;
  function ucSahne(g, dt) {
    if (!(kol && kol.tutuldu)) { var h = Math.min(1, dt * 9); ux += (hx - ux) * h; uy += (hy - uy) * h; if (kol) kol.duzelt(); }
    var U = ustDevre(g, isik), acik = !!(kol && kol.acik); kutu(g, 2, 352, 534, 206, TAHTA); g.fillStyle = TAHTA2; g.fillRect(px(4.5), py(543), 529 * G.u, 12.5 * G.u);
    TEL3.forEach(function (q, i) { var y = SIRA[i]; telCiz(g, SOL + q.cap / 2, SAG3, y, q.cap, q.renk); S.daire(g, px(SAG3), py(y), Math.max(11, q.cap / 2 + 5) * G.u, PIRINC, INK, 4 * G.u); if (q.ad) S.yaz(g, q.ad, px(92), py(y - 23), Math.max(S.kisa ? 13 : 15, 24 * G.u), 'left', INK); if (q.b !== undefined) kucuk(g, 30, y - 4, q.b); });
    kutu(g, SOL - 8, SIRA[0] - 16, 16, SIRA[2] - SIRA[0] + 32, PIRINC, 4.4); ciz1(g, U.eksi.slice(-7), INK, 14); ciz1(g, U.eksi.slice(-8), KABLO, 7.5);
    if (G.bayrak >= 0) S.bayrak(g, px(270), py(SIRA[G.bayrak] - TEL3[G.bayrak].cap / 2 - 3), 37 * G.u, 1, INK);
    var A = U.ciz(), ip = egri([AX + 70, AY + 145], [ux + 84, uy], [1, .1], [1, 0], 30 + Math.abs(uy - 249) * .16); kablo(g, ip);
    if (isik > .04 && takili >= 0) { var y = SIRA[takili], e = Math.max(0, TEL3[takili].cap / 2 - 6.2); noktalar(g, [[270, 252], [60, 252]].concat(U.eksi, [[SOL, y], [SOL + 18, y, e], [SAG3, y, e]]), ip.slice().reverse().concat(ampulYolu(A), U.arti.slice().reverse())); }
    mandal(g, ux, uy, true, acik ? TUT : GRI);
  }
  function kucuk(g, x, y, b) {                                     // denenen telin yanında kalan iz: küçük ampul, ışınları parlaklığı kadar uzun
    var r = 13, X = px(x), Y = py(y), i; if (b > .3) for (i = 0; i < 7; i++) { var a = Math.PI * (.92 + i / 6 * 1.16), u = r + 5, v = u + 11 * (b - .2); S.sekil(g, [[X + Math.cos(a) * u * G.u, Y + Math.sin(a) * u * G.u], [X + Math.cos(a) * v * G.u, Y + Math.sin(a) * v * G.u]], null, '#FFF0B4', Math.max(1.8, 4 * G.u), true); }
    kutu(g, x - 5.5, y + r - 3, 11, 11, METAL, 3.2); S.daire(g, X, Y, r * G.u, S.karis('#6A4A50', '#FFF3B8', Math.pow(b, .8)), INK, Math.max(1.6, 3.4 * G.u));
  }

  /* ---- 5. adım: ampulün içindeki tel ---- */
  function ipSahne(g) {
    var X = S.w * (S.dik ? .4 : .63), r = S.dik ? Math.min(S.w * .3, (S.h - S.ust - S.altta) * .27) : Math.min(S.h * .27, S.w * .16), Y = S.dik ? S.ust + r * 1.08 : S.h * .4, u0 = G.u, x0 = G.x, y0 = G.y; G.u = r / 105; G.x = X; G.y = Y; ampul(g, 0, 0, 105, .78); S.daire(g, px(0), py(200), 13 * G.u, METAL, INK, 4.5 * G.u); S.sekil(g, [[px(-34), py(182)], [px(-18), py(199)], [px(18), py(199)], [px(34), py(182)]], INK); G.u = u0; G.x = x0; G.y = y0;
    // büyütülmüş parça: kalın taşıyıcı tel ile incecik sarmal
    var R1 = r * (S.dik ? .78 : .84), mx1 = S.dik ? S.w * .73 : S.w * .85, my = S.dik ? Y + r * 1.42 : S.h * .67, w = Math.max(4, r * .05), k = R1 / 100, a = Math.atan2(my - Y, mx1 - X), kx = X + r * .3, ky = Y + r * .05, t;
    S.daire(g, kx, ky, r * .2, null, INK, w); S.sekil(g, [[kx + Math.cos(a) * r * .2, ky + Math.sin(a) * r * .2], [mx1 - Math.cos(a) * R1, my - Math.sin(a) * R1]], null, INK, w, true);
    S.daire(g, mx1, my, R1, '#FFE9AE'); g.save(); g.beginPath(); g.arc(mx1, my, R1, 0, 7); g.clip(); g.translate(mx1, my); g.scale(k, k);
    var sar = []; for (t = 0; t <= 240; t++) { var f = t / 240, q = f * TAU2 * 9; sar.push([-130 + f * 172 + Math.sin(q) * 13, -8 - Math.cos(q) * 30]); }
    S.sekil(g, [[46, -4], [70, 4], [64, 130]], null, INK, 31, true); S.sekil(g, [[46, -4], [70, 4], [64, 130]], null, '#8C93AD', 21, true); S.sekil(g, sar, null, INK, 9, true); S.sekil(g, sar, null, '#FFFBE8', 4, true); g.restore(); S.daire(g, mx1, my, R1, null, INK, w * 1.7); S.daire(g, mx1, my, R1, null, BEYAZ, w * .7);
  }
  var TAU2 = Math.PI * 2;

  function yazi() { var c = oda(isik), l = [0, 1, 2].reduce(function (t, i) { return t + [.2126, .7152, .0722][i] * Math.pow(c[i] / 255, 2.2); }, 0), a = l > .185; if (a === acikYazi) return; acikYazi = a; S.yaziRengi(a ? KOYU : ACIK, a ? KOYU : ACIK); }
  function ciz(g, dt) {
    if (sahne === 'tek') R = direnc(boy(), CAP[0]); else if (sahne === 'uc') R = takili < 0 ? Infinity : TEL3[takili].R;
    var h = sahne === 'ip' ? .9 : R === Infinity ? 0 : parlak(R); isik += (h - isik) * Math.min(1, dt * 7); if (R !== Infinity) akis += dt * akim(R) * 2.1; if (G.bak) G.bak(dt, h);
    yazi(); g.fillStyle = rgb(oda(isik)); g.fillRect(0, 0, S.w, S.h); if (sahne === 'tek') tekSahne(g); else if (sahne === 'uc') ucSahne(g, dt); else ipSahne(g);
  }
  function yerles() {
    var ust = S.dik ? S.ust - 2 : S.kisa ? 34 : 22, alt = S.h - (S.dik ? S.altta + 2 : S.kisa ? 6 : 18), H = 556; G.u = Math.min((S.dik ? S.w - 10 : S.w * .575) / 632, (alt - ust) / H); G.x = S.dik ? (S.w - 624 * G.u) / 2 : S.w * .705 - 312 * G.u; G.y = ust + ((alt - ust) - H * G.u) / 2 + 2 * G.u; G.pan = S.sinir(118 * G.u, 58, 140); if (kol) kol.duzelt();
  }
  function sifirla(s) { sahne = s; tahmin = null; kol = null; G.bak = null; G.foto = 0; G.bayrak = -1; G.oklu = false; takili = -1; R = Infinity; yerles(); }
  function kaydir(is, birak) {
    kol = S.tut({ ad: 'Mandal', cap: 92, cek: function (x) { koy(bx(x)); }, tus: function (dx, dy) { koy(mx + (dx - dy) * 22); if (birak) birak(); }, birak: birak });
    kol.duzelt = function () { kol.yer(px(mx), py(TY - 50)); }; kol.duzelt(); function koy(x) { mx = S.sinir(x, SOL + 30, SAG - 1); kol.duzelt(); if (is) is((mx - SOL) / (SAG - SOL)); } G.koy = koy;
  }
  /* Üç teli de dene. olunca: hepsi denenince; yandi(i): biri yanınca */
  function tak(olunca) {
    var bitti = false, n = 0; ux = hx = BX; uy = hy = BY; takili = -1; sure = 0;
    kol = S.tut({ ad: 'Mandal', cap: 92, cek: function (x, y) { cek(bx(x) - 52, by(y)); kol.duzelt(); }, birak: function () { if (takili < 0) { hx = BX; hy = BY; if (!bitti) S.de('Mandalı bir telin sağ ucuna tak.'); } }, tus: function (dx, dy) { var i = S.sinir(takili + (dy || dx), 0, 2); git(i); } });
    kol.duzelt = function () { kol.yer(px(ux + 52), py(uy)); }; kol.duzelt();
    function cek(x, y) { var en = 1e9, s = -1; SIRA.forEach(function (q, i) { var d = Math.hypot((x - SAG3) * .55, y - q); if (d < en) { en = d; s = i; } }); if (en < 36) git(s, true); else { if (takili >= 0) sure = 0; takili = -1; ux = hx = S.sinir(x, 90, 530); uy = hy = S.sinir(y, 60, 560); } }
    function git(i, hemen) { if (takili !== i) { sure = 0; takili = i; } hx = SAG3; hy = SIRA[i]; if (hemen) { ux = hx; uy = hy; } }
    G.git = git;
    G.bak = function (dt, h) { if (takili < 0) return; sure += dt; if (sure > .6 && TEL3[takili].b === undefined) { TEL3[takili].b = h; n++; if (n === 3) { bitti = true; S.sonra(350, olunca); } else S.de(n === 1 ? 'İki tel daha var, onlara da tak.' : 'Son bir tel kaldı.'); } };
  }
  function sirayla() { [0, 1, 2].forEach(function (i) { S.sonra(i * 1500, function () { G.git(i); }); }); S._yol = S.t + 4.2; }        // kumanda: üçünü de takar
  function cizTel(w) { return function (g, x, y, r) { S.sekil(g, [[x - r * .56, y], [x + r * .56, y]], null, INK, r * w, true); }; }

  var adimlar = [
    /* 1. Boyu */
    { iki: true, gir: function () {
        sifirla('tek'); mx = 116; var self = this, bitti = false; if (S.i === 0 && isik < .1) isik = parlak(direnc(boy(), CAP[0]));
        S.de('Teli uzatırsan ampulün ışığı ne olur?'); S.secenek(['Azalır', 'Aynı kalır', 'Artar'], sec);
        function sec(i) {
          S.dugmeSayisi(1); tahmin = ['azalır', 'aynı kalır', 'artar'][i]; S.de('Turuncu mandalı kaydır, teli uzat.', 'Elektrik yalnız soldan mandala kadar olan parçadan geçiyor.');
          kaydir(function (k) { if (k > .86) tam(i); }); self.ileri = function () { if (!bitti) S.yuru(mx, SAG - 1, 2600, G.koy); return true; };
        }
        function tam(i) { if (bitti) return; bitti = true; self.ileri = null; S.sonra(450, function () { S.de((i === 0 ? 'Bildin: Tel' : 'Tel') + ' uzadıkça ışık azaldı.', 'Noktalara bak: Uzun telde elektrik zorlanıyor, her yerde yavaşlıyor.'); S.devam(); }); }
        this.ileri = function () { sec(0); };
      } },
    /* 2. Kalınlığı */
    { gir: function () {
        sifirla('uc'); TEL3 = CAP.map(function (c) { return { cap: c, renk: TELR, R: direnc(TAMBOY, c) }; }); var self = this, bitti = false;
        S.de('Boyları aynı üç tel. En parlak hangisi yakar?', 'Tahminine dokun.');
        S.resimli([['0', 'İnce tel', cizTel(.1)], ['1', 'Orta tel', cizTel(.24)], ['2', 'Kalın tel', cizTel(.46)]], sec);
        function sec(k) {
          G.bayrak = +k; S.de('Şimdi mandalı sırayla üçüne de tak.', 'Bayrak tahminini gösteriyor.');
          tak(function () { bitti = true; self.ileri = null; S.de((k === '2' ? 'Bildin: En' : 'En') + ' kalın tel en parlak yaktı.', 'Kalın tel, elektriğe daha geniş yol açıyor.'); S.devam(); }); self.ileri = function () { if (!bitti) sirayla(); return true; };
        }
        this.ileri = function () { S.resimsil(); sec('2'); };
      } },
    /* 3. Görev: ince telle aynı ışık */
    { gir: function () {
        sifirla('tek'); mx = SAG - 1; var ORN = parlak(direnc(TAMBOY, CAP[1])), self = this, bitti = false, dur = 0; G.foto = ORN; G.ORN = ORN;
        S.de('Bu ince telle, fotoğraftaki kadar parlak ışık yap.', 'Fotoğraftaki tel hem uzun hem daha kalındı.');
        kaydir(null, function () { if (bitti) return; var b = parlak(direnc(boy(), CAP[0])); if (b < ORN - .035) S.de('Fotoğraftakinden sönük.', 'Teli biraz daha kısalt.'); else if (b > ORN + .035) S.de('Fotoğraftakinden parlak oldu.', 'Teli biraz uzat.'); });
        G.bak = function (dt, h) { dur = Math.abs(h - ORN) < .035 ? dur + dt : 0; if (dur < .7 || bitti) return; bitti = true; self.ileri = null; S.de('Oldu! İnce tel kısalınca, uzun ve kalın tel kadar iyi iletti.'); S.devam(); };
        this.ileri = function () { if (!bitti) S.yuru(mx, SOL + (SAG - SOL) * (CAP[0] / CAP[1]) * (CAP[0] / CAP[1]), 2200, G.koy); return true; };
      } },
    /* 4. Maddesi, adı */
    { gir: function () {
        sifirla('uc'); TEL3 = MADDE.map(function (m) { return { cap: CAP[0] + 2, renk: m[1], ad: m[0], R: direnc(TAMBOY, CAP[0], m[2]) }; }); var self = this, bitti = false;
        S.de('Boy da kalınlık da aynı, yalnız madde değişiyor. Üçünü de dene.');
        tak(function () { bitti = true; self.ileri = null; S.de('Telin elektriğe karşı koymasına direnç denir.', 'Kısa, kalın ya da bakır tel daha az direnir.'); S.devam(); }); this.ileri = function () { if (!bitti) sirayla(); return true; };
      } },
    /* 5. Son soru */
    { son: true, gir: function () {
        sifirla('ip'); isik = .9; S.de('Ampulün içindeki tel neden saç gibi ince?', 'Yanındakiyle konuş. İpucu: İnce tel elektriğe ne yapıyordu? Evde yalnız pille dene.');
        S.bitir({ devam: [{ ad: 'Devre laboratuvarı', baslik: 'PhET: Devre Kurma Kiti, Doğru Akım', phet: 'https://phet.colorado.edu/sims/html/circuit-construction-kit-dc/latest/circuit-construction-kit-dc_tr.html' }] });
      } }
  ];
  S.kur({ sutun: true, kagit: rgb(KARA), yazi: ACIK, altyazi: ACIK, odak: '#FF7033', yerles: yerles, ciz: ciz, adimlar: adimlar });
  window.__D = { G: G, px: px, py: py, bx: bx, SIRA: SIRA, SAG3: SAG3, durum: function () { return { isik: +isik.toFixed(3), R: R, akim: R === Infinity ? 0 : +akim(R).toFixed(3), mx: Math.round(mx), takili: takili, b: TEL3.map(function (q) { return q.b === undefined ? null : +q.b.toFixed(2); }) }; } };
})();

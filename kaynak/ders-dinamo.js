// başlık: Mıknatısı oynatınca ampul nasıl yanar?
// araç
(function () {
  'use strict';
  var KAGIT = '#4A2A50', INK = '#1D0C22', TUT = '#FF7033', BEYAZ = '#FFFFFF', YAZI = '#FBF3FA', KUTUPN = '#C8324B', KUTUPS = '#2F62B5', PIRINC = '#E3B55B', METAL = '#C9CFDD', GRI = '#8C93AD', NOKTA = '#2F6FE0', TAHTA = '#B98A56', TAHTA2 = '#9B7044', YER = '#33193A', TAS = '#7E7390', SU = '#5FB4E5', KANAT = '#F2EEF8', KAYIS = '#2B1631', GOVDE = '#6E4F80', DIREK = '#6A5C78', TAM = 6.28318530718;
  var G = {}, sahne = 'bobin', tahmin = null, DT = 0, isik = 0, hale = 0, bekle = 0, akis = 0, TM = null, KOL = null, KAPAK = null, SEC = null, TY = 456;
  // Bütün ölçüler 620 birim genişliğinde bir sahneye göre
  var px = function (x) { return G.x + x * G.u; }, py = function (y) { return G.y + y * G.u; }, bx = function (X) { return (X - G.x) / G.u; }, by = function (Y) { return (Y - G.y) / G.u; };

  /* ---- fizik: çubuk mıknatısın iki kutbu, halkanın merkezinden z kadar uzaktayken halkanın içinden geçen akı.
     Gerilim, bütün halkalardaki akının bir saniyedeki değişimidir (Faraday). Mıknatıs durunca değişim de gerilim de sıfırdır ---- */
  var H = 64, A = 52, CX = 430, CY = 330, N = 6, HIZ = 950, M = { x: 175, h: 175, tut: false }, once = null;
  function halkalar() { var p = N > 4 ? 23 : 30, L = [], i; for (i = 0; i < N; i++) L.push(CX + (i - (N - 1) / 2) * p); return L; }
  function aki(x) { return halkalar().reduce(function (t, c) { var z = x - c; return t + (z + H) / Math.sqrt(A * A + (z + H) * (z + H)) - (z - H) / Math.sqrt(A * A + (z - H) * (z - H)); }, 0); }
  function parla(E) { return Math.min(1, Math.pow(Math.abs(E), 1.05)); }                                    // gerilimden göze gelen parlaklık (1: tam parlak)
  // İnce tel çabuk ısınır, geç soğur: Çeyrek saniye parlaklığını korur. Hızlı sallarken ışık titreyip göz yormasın diye bu süre biraz uzun tutuldu
  function isit(b) { bekle = b >= isik * .94 ? .28 : bekle - DT; if (b > isik) isik += (b - isik) * Math.min(1, DT * 24); else if (bekle <= 0) isik += (b - isik) * Math.min(1, DT * 6); hale += (isik - hale) * Math.min(1, DT * 7); }

  /* ---- parçalar ---- */
  function kutu(g, x, y, w, h, c, k, r) { S.kart(g, px(x), py(y), w * G.u, h * G.u, (r || 0) * G.u, c, INK, (k || 5) * G.u); }
  function cizgi(g, n, c, w) { g.beginPath(); n.forEach(function (p, i) { g[i ? 'lineTo' : 'moveTo'](px(p[0]), py(p[1])); }); g.strokeStyle = c; g.lineWidth = w * G.u; g.lineJoin = g.lineCap = 'round'; g.stroke(); }
  function tel(g, n, k) { cizgi(g, n, INK, k + 7); cizgi(g, n, PIRINC, k); }
  function egri(a, b, da, db, L) { var n = [], i; for (i = 0; i <= 16; i++) { var t = i / 16, u = 1 - t, k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]; n.push([0, 1].map(function (j) { return k[0] * a[j] + k[1] * (a[j] + da[j] * L) + k[2] * (b[j] + db[j] * L) + k[3] * b[j]; })); } return n; }
  var HALE = null;                                                 // halenin resmi bir kez hazırlanır, sonra kopyalanır (eski bilgisayarlar için)
  function haleCiz(g, x, y, r, b) {
    if (b < .01) return; var q = 3.2 * r * G.u, d = Math.min(2, window.devicePixelRatio || 1), n = Math.round(2 * q * d);
    if (!HALE || HALE.width !== n) { HALE = document.createElement('canvas'); HALE.width = HALE.height = n; var c = HALE.getContext('2d'), h = c.createRadialGradient(n / 2, n / 2, n / 12.8, n / 2, n / 2, n / 2); h.addColorStop(0, 'rgba(255,248,205,.92)'); h.addColorStop(.36, 'rgba(255,230,150,.46)'); h.addColorStop(1, 'rgba(255,214,130,0)'); c.fillStyle = h; c.fillRect(0, 0, n, n); }
    g.globalAlpha = b; g.drawImage(HALE, Math.round((px(x) - q) * d) / d, Math.round((py(y) - q) * d) / d, n / d, n / d); g.globalAlpha = 1;
  }
  function camRengi(b) { var s = b < .3 ? b / .3 : (1 - b) / .7; return 'rgba(255,' + Math.round(b < .3 ? S.ara(253, 214, s) : S.ara(246, 214, s)) + ',' + Math.round(b < .3 ? S.ara(246, 138, s) : S.ara(190, 138, s)) + ',' + S.ara(.17, .97, Math.min(1, b * 1.2)).toFixed(3) + ')'; }
  var SAR = [], IC; (function () { for (var i = 0; i <= 14; i++) SAR.push([(-42 + 6 * i) / 105, (6 + (i === 0 || i === 14 ? 0 : i % 2 ? -11 : 9)) / 105]); IC = [[-.18, 1.124], [-.229, .571]].concat(SAR, [[.229, .571], [.18, 1.124]]); })();
  function ampul(g, x, y, r, b, ters) {                            // x, y: camın ortası; ters: dibi yukarıda
    var q = r * G.u, w = G.u / q, k = Math.max(.62, r / 64); g.save(); g.translate(px(x), py(y)); g.scale(q, ters ? -q : q); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INK;
    g.beginPath(); g.arc(0, 0, 1, Math.PI * .72, Math.PI * 2.28); g.bezierCurveTo(.5, .92, .37, .96, .36, 1.12); g.lineTo(-.36, 1.12); g.bezierCurveTo(-.37, .96, -.5, .92, Math.cos(Math.PI * .72), Math.sin(Math.PI * .72)); g.closePath(); g.fillStyle = camRengi(b); g.fill(); g.lineWidth = 5 * k * w; g.stroke();
    g.beginPath(); g.rect(-.362, 1.105, .724, .628); g.fillStyle = METAL; g.fill(); g.stroke(); g.lineWidth = 3.4 * k * w; [1.267, 1.419, 1.571].forEach(function (s) { g.beginPath(); g.moveTo(-.362, s + .048); g.lineTo(.362, s - .048); g.stroke(); });
    function hat(L, c, l) { g.beginPath(); L.forEach(function (p, i) { g[i ? 'lineTo' : 'moveTo'](p[0], p[1]); }); g.strokeStyle = c; g.lineWidth = l * w; g.stroke(); }
    hat([IC[0], IC[1], SAR[0]], INK, 2.6 * k); hat([SAR[14], IC[17], IC[18]], INK, 2.6 * k); var a = S.sinir((b - .05) / .3, 0, 1); hat(SAR, a > 0 ? S.karis('#6B1524', '#D8422E', a) : INK, (2.8 + 1.6 * b) * k); if (b > .3) { g.globalAlpha = S.sinir((b - .3) / .25, 0, 1); hat(SAR, '#FFF6CF', (.9 + 1.4 * b) * k); g.globalAlpha = 1; }
    g.restore();
  }
  function kucukAmpul(g, X, Y, r, b) {                             // deneme izi: ışınları, o seçimle ulaşılan en büyük parlaklık kadar uzun
    var i; if (b > .12) for (i = 0; i < 7; i++) { var a = Math.PI * (.92 + i / 6 * 1.16), u = r * 1.42, v = u + r * 1.25 * b; S.sekil(g, [[X + Math.cos(a) * u, Y + Math.sin(a) * u], [X + Math.cos(a) * v, Y + Math.sin(a) * v]], null, '#FFEFB0', Math.max(2, r * .3), true); }
    S.kart(g, X - r * .42, Y + r * .8, r * .84, r * .85, 2, METAL, INK, Math.max(1.6, r * .24)); S.daire(g, X, Y, r, S.karis('#6B4E72', '#FFF3B8', Math.pow(b, .8)), INK, Math.max(1.8, r * .26));
  }
  function miknatis(g, x, y, boy, h, a) {                          // ortası (x, y); N kutbu +x yönünde
    g.save(); g.translate(px(x), py(y)); g.rotate(a); g.scale(G.u, G.u); g.lineJoin = 'round'; g.beginPath(); g.rect(-boy / 2, -h / 2, boy / 2, h); g.fillStyle = KUTUPS; g.fill(); g.beginPath(); g.rect(0, -h / 2, boy / 2, h); g.fillStyle = KUTUPN; g.fill(); g.strokeStyle = INK; g.lineWidth = 5; g.strokeRect(-boy / 2, -h / 2, boy, h); g.lineWidth = 3.4; g.beginPath(); g.moveTo(0, -h / 2); g.lineTo(0, h / 2); g.stroke();
    [['S', -1], ['N', 1]].forEach(function (k) { g.save(); g.translate(k[1] * boy * .29, 0); g.rotate(-a); S.yaz(g, k[0], 0, h * .03, h * .83, 'center', BEYAZ); g.restore(); }); g.restore();
  }
  // sarım: halkaların arka yarısı mıknatısın arkasında, ön yarısı önünde kalır. ex, ey: halkanın yandan görünen yarı boyları
  function sarmal(L, cy, ex, ey, p, x) { var n = []; L.forEach(function (c) { for (var i = n.length ? 1 : 0; i <= 24; i++) { var t = i / 24; n.push([(x || 0) + c + p * (t - .5) + ex * Math.sin(t * TAM), cy - ey * Math.cos(t * TAM), t > .5]); } }); return n; }
  function sarmalCiz(g, n, arka, k) { [[k + 7, INK], [k, arka ? '#A9853F' : PIRINC]].forEach(function (c) { g.strokeStyle = c[1]; g.lineWidth = c[0] * G.u; g.lineCap = 'butt'; g.lineJoin = 'round'; var d = false; g.beginPath(); for (var i = 1; i < n.length; i++) { if (n[i][2] !== arka) { d = false; continue; } if (!d) g.moveTo(px(n[i - 1][0]), py(n[i - 1][1])); g.lineTo(px(n[i][0]), py(n[i][1])); d = true; } g.stroke(); }); }
  /* elektronlar: telin içinde zaten vardırlar. Kaymaları akıyla orantılı: Mıknatıs girerken bir yana, çıkarken öteki yana */
  function dizilis(Y) {
    var u = [0], i, n = Y.length, c, j = 1, P = []; for (i = 1; i < n; i++) u.push(u[i - 1] + Math.hypot(Y[i][0] - Y[i - 1][0], Y[i][1] - Y[i - 1][1])); var L = u[n - 1], m = Math.round(L / 74), ar = L / m, f = akis / ar; f -= Math.floor(f);
    for (c = 0; c < m; c++) { var s = (c + f) * ar; while (j < n - 1 && u[j] < s) j++; var p = Y[j - 1], q = Y[j], t = (s - u[j - 1]) / ((u[j] - u[j - 1]) || 1); P.push([S.ara(p[0], q[0], t), S.ara(p[1], q[1], t), !!q[2]]); } return P;
  }
  function noktalar(g, P, arka) { P.forEach(function (p) { if (p[2] === arka) S.daire(g, px(p[0]), py(p[1]), 6 * G.u, NOKTA, BEYAZ, 2.3 * G.u); }); }
  function zemin(g, y) { g.fillStyle = KAGIT; g.fillRect(0, 0, S.w, S.h); g.fillStyle = YER; g.fillRect(0, py(y), S.w, S.h); }

  /* ---- 1. ve 2. adım: borunun üstüne sarılmış tel, içine giren mıknatıs ---- */
  function bobinSahne(g) {
    var sn = HIZ * DT, f; M.x += S.sinir((M.h - M.x) * Math.min(1, DT * (M.tut ? 34 : 14)), -sn, sn); f = aki(M.x);
    if (once !== null && DT > 0) { akis += (f - once) * 15; isit(parla((f - once) / DT / 48)); if (G.bak) G.bak(DT); } once = f;
    var n = sarmal(halkalar(), CY, 13, 57, N > 4 ? 23 : 30), son = n[n.length - 1], AY = 108, R = 64, T = 238, X0 = CX - 66, X1 = CX + 66;
    var a = egri([X0, T + 2], n[0], [0, 1], [-.2, -1], 26), b = egri(son, [X1, T + 2], [.2, -1], [0, 1], 26), P = dizilis([[X0, T]].concat(a, n.slice(1), b.slice(1), [[X1, T], [CX + 12, T - 10]], IC.slice().reverse().map(function (q) { return [CX + q[0] * R, AY + q[1] * R]; }), [[CX - 12, T - 10], [X0, T]]));
    zemin(g, TY + 18); haleCiz(g, CX, AY, R, hale); kutu(g, -30, TY, 1200, 26, TAHTA); g.fillStyle = TAHTA2; g.fillRect(px(-27), py(TY + 17), 1200 * G.u, 6.5 * G.u); [372, 488].forEach(function (x) { kutu(g, x - 15, 372, 30, TY - 372, TAHTA2); });
    // boru, arkada kalan yarım halkalar, mıknatıs, öndekiler
    S.oval(g, px(516), py(CY), 11 * G.u, 45 * G.u, 0, 'rgba(255,255,255,.1)', INK, 4 * G.u); sarmalCiz(g, n, true, 8); noktalar(g, P, true);
    kutu(g, M.x - 118, CY - 7, 46, 14, METAL, 4.5); miknatis(g, M.x, CY, 150, 52, 0); g.fillStyle = 'rgba(236,226,246,.2)'; g.fillRect(px(346), py(CY - 45), 170 * G.u, 90 * G.u); [-45, 45].forEach(function (d) { cizgi(g, [[346, CY + d], [516, CY + d]], INK, 4.5); }); S.oval(g, px(346), py(CY), 11 * G.u, 45 * G.u, 0, null, INK, 4.5 * G.u);
    tutamac(g, M.x - 137, CY); tel(g, a, 8); tel(g, b, 8); sarmalCiz(g, n, false, 8);
    kutu(g, CX - 94, T - 16, 188, 30, GRI); ampul(g, CX, AY, R, isik); [X0, X1].forEach(function (x) { S.daire(g, px(x), py(T), 9 * G.u, PIRINC, INK, 3.4 * G.u); }); noktalar(g, P, false);
    if (tahmin) { var fb = S.sinir(62 * G.u, 50, 110), sag = px(526) + fb * 1.5 < S.w - 10; S.pankart(g, px(sag ? 526 : 16), py(TY), fb, tahmin, INK, 1); }
    if (SEC) { SEC.ciz(g); izler(g, [1, 3, 6]); }
  }
  function izler(g, L) { L.forEach(function (q, i) { var y = secYer(i); if (G.en[q] !== undefined) kucukAmpul(g, y[0], y[1] - y[2] * 1.62, y[2] * .3, G.en[q]); }); }
  function tutamac(g, x, y) { var r = 23 * G.u, X = px(x), Y = py(y); S.kart(g, px(x - 27), py(y - 21), 54 * G.u, 42 * G.u, 13 * G.u, TM && TM.acik ? TUT : GRI, INK, 5 * G.u); g.strokeStyle = INK; g.lineWidth = Math.max(2.6, 4 * G.u); g.lineCap = g.lineJoin = 'round'; g.beginPath(); [-1, 1].forEach(function (s) { g.moveTo(X + s * r * .25, Y - r * .34); g.lineTo(X + s * r * .6, Y); g.lineTo(X + s * r * .25, Y + r * .34); }); g.stroke(); }
  function miknatisTut() {
    TM = S.tut({ ad: 'Mıknatıs', cap: 84, basla: function () { M.tut = true; }, cek: function (x) { koy(bx(x) + 137); }, birak: function () { M.tut = false; }, tus: function (dx, dy) { koy(M.h + (dx - dy) * 60); } });
    TM.duzelt = function () { TM.yer(px(M.h - 137), py(CY)); }; TM.koy = koy; TM.duzelt(); function koy(x) { M.h = S.sinir(x, 175, 474); TM.duzelt(); }
  }
  function salla(kac, ms, bitince) { var x0 = M.h; M.tut = true; S.yuru(0, 1, ms, function (k) { TM.koy(k < .12 ? S.ara(x0, 360, k / .12) : 360 + 74 * Math.sin((k - .12) / .88 * TAM * kac)); }, function () { M.tut = false; if (bitince) bitince(); }); }
  function halkaResmi(n) { return function (g, x, y, r) { g.strokeStyle = INK; g.lineWidth = r * .13; for (var i = 0; i < n; i++) { g.beginPath(); g.ellipse(x + (i - (n - 1) / 2) * r * (n > 4 ? .2 : .3), y, r * .15, r * .5, 0, 0, TAM); g.stroke(); } }; }
  function secR() { return S.kisa ? 25 : S.dik && S.h < 620 ? 26 : 34 * S.sinir(S.b, .9, 1.25); }
  function secYer(i) { var r = secR(); return [(S.dik ? S.w / 2 : px(370)) + (i - 1) * r * 2.7, S.dik ? S.h - 98 - r : S.h - r - (S.kisa ? 8 : 16), r]; }

  /* ---- 3. ve 4. adım: dönen mıknatıs. Onu el, su, rüzgâr ya da buhar çevirir; kayış iki makarayı birbirine bağlar ---- */
  var WX = 188, WY = 372, GX = 392, GY = 372, ORAN = 40 / 13, YERI = { su: [188, 372], ruzgar: [188, 214], buhar: [206, 372] }, W = { a: 0, om: 0, h: 0, k: 0, kh: 0, tur: null, al: 1, elle: true, oto: false };
  function donus(dt) {
    var t = W.tur, n = Math.max(1, Math.ceil(dt * 60)), h = dt / n, b = 0;
    if (W.elle && KOL && KOL.tutuldu) { var ad = S.sinir((W.h - W.a) * Math.min(1, dt * 22), -9 * dt, 9 * dt); W.a += ad; if (dt > 0) W.om += (ad / dt - W.om) * Math.min(1, dt * 9); W.h = S.sinir(W.h, W.a - 2.4, W.a + 2.4); }
    else { W.k += (W.kh - W.k) * Math.min(1, dt * 6); var hedef = W.oto ? 6.6 : t === 'su' ? -5.6 * W.k : t === 'ruzgar' ? 5.2 : t === 'buhar' ? 6.4 : 0, kuvvet = W.oto || t && (t !== 'su' || W.k > .03) ? 2.2 : .75; W.om += (hedef - W.om) * Math.min(1, dt * kuvvet); W.a += W.om * dt; W.h = W.a; }
    var wm = W.om * ORAN, th = W.a * ORAN; for (var i = 0; i < n; i++) b = Math.max(b, Math.abs(wm * Math.sin(th - wm * h * i))); isit(parla(b / 15.5)); akis = 26 * Math.cos(th); G.th = th;                  // akı cos ile, gerilim onun değişimiyle gider
    G.yanik = isik > .42 ? G.yanik + dt : 0; if (KOL) KOL.duzelt(); if (G.bak) G.bak(dt);
  }
  function kayis(g, x, y, r, hayal) {                              // büyük makara (x, y, r) ile jeneratörün küçük makarası arasında; çizgileri makarayla birlikte yürür
    var dx = GX - x, dy = GY - y, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx), q = Math.acos((r - 13) / d);
    function yolu(c, k) { g.beginPath(); g.moveTo(px(x + Math.cos(a - q) * r), py(y + Math.sin(a - q) * r)); g.lineTo(px(GX + Math.cos(a - q) * 13), py(GY + Math.sin(a - q) * 13)); g.arc(px(GX), py(GY), 13 * G.u, a - q, a + q); g.lineTo(px(x + Math.cos(a + q) * r), py(y + Math.sin(a + q) * r)); g.arc(px(x), py(y), r * G.u, a + q, a - q + TAM); g.closePath(); g.strokeStyle = c; g.lineWidth = k * G.u; g.lineJoin = 'round'; g.stroke(); }
    if (hayal) { g.setLineDash([11 * G.u, 12 * G.u]); yolu(hayal, 4.5); g.setLineDash([]); return; }
    yolu(INK, 10.5); yolu('#8D7A9A', 4.8); g.setLineDash([9 * G.u, 15 * G.u]); g.lineDashOffset = -W.a * r * G.u; yolu(BEYAZ, 3.6); g.setLineDash([]);
  }
  var BUYUK = { boy: 108, h: 37, R: 62, L: [79, 92, 105, 118, 131], ey: 42, uc: 146 }, KUCUK = { boy: 88, h: 36, R: 51, L: [66, 80, 94], ey: 37, uc: 106 };
  function govde(g, x, y, k, P) { S.daire(g, px(x), py(y), k.R * G.u, GOVDE, INK, 5 * G.u); var n = sarmal(k.L, y, 8, k.ey, 13, x); sarmalCiz(g, n, true, 6.5); if (P) noktalar(g, P(n), true); kutu(g, x + k.R, y - 15, k.uc - k.R, 30, METAL, 4.5); sarmalCiz(g, n, false, 6.5); return n; }            // mıknatısın yuvası, demir göbek, sarım
  function lambaDirek(g) {
    var b = hale; if (b > .02) { g.fillStyle = 'rgba(255,238,160,' + (.3 * b).toFixed(3) + ')'; g.beginPath(); [[487, 128], [553, 128], [640, 500], [398, 500]].forEach(function (p, i) { g[i ? 'lineTo' : 'moveTo'](px(p[0]), py(p[1])); }); g.fill(); S.oval(g, px(519), py(502), 122 * G.u, 13 * G.u, 0, 'rgba(255,238,160,' + (.42 * b).toFixed(3) + ')'); }
    haleCiz(g, 520, 150, 27, hale); kutu(g, 583, 90, 15, 412, DIREK); kutu(g, 574, 484, 33, 18, DIREK, 5, 4); g.lineCap = 'round'; [[17, INK], [8, DIREK]].forEach(function (c) { g.strokeStyle = c[1]; g.lineWidth = c[0] * G.u; g.beginPath(); g.moveTo(px(590.5), py(96)); g.quadraticCurveTo(px(590.5), py(56), px(552), py(56)); g.lineTo(px(520), py(56)); g.lineTo(px(520), py(80)); g.stroke(); });
    ampul(g, 520, 150, 27, isik, true); S.sekil(g, [[px(502), py(82)], [px(538), py(82)], [px(562), py(128)], [px(478), py(128)]], '#8E5B7E', INK, 5 * G.u);
    if (G.sayac && G.yanik > .12) { g.beginPath(); g.arc(px(520), py(150), 47 * G.u, .35, .35 + 2.45 * Math.min(1, G.yanik / 3)); g.strokeStyle = '#FFF3B8'; g.lineWidth = 6 * G.u; g.lineCap = 'round'; g.stroke(); }
  }
  function cark(g, x, y) {
    var i, a, k, R = 86; function kol(a, r0, r1, c, w) { S.sekil(g, [[px(x + Math.cos(a) * r0), py(y + Math.sin(a) * r0)], [px(x + Math.cos(a) * r1), py(y + Math.sin(a) * r1)]], null, c, w * G.u, true); }
    for (i = 0; i < 10; i++) { a = W.a + i * TAM / 10; kol(a, 80, 106, INK, 20); kol(a, 80, 106, TAHTA, 11); } for (k = 0; k < 2; k++) for (i = 0; i < 5; i++) kol(W.a + .314 + i * TAM / 10, -R, R, k ? TAHTA2 : INK, k ? 7 : 15);
    S.daire(g, px(x), py(y), R * G.u, null, INK, 21 * G.u); S.daire(g, px(x), py(y), R * G.u, null, TAHTA, 12 * G.u);
  }
  function suCiz(g, k) {                                           // bent, kapak ve çarkın altından geçen su
    var y1 = 494, t = S.az ? 0 : S.t, i, d = 40 * k; kutu(g, -12, 470, 356, 30, TAS); g.fillStyle = '#54486A'; g.fillRect(px(76), py(452), 262 * G.u, 42 * G.u);
    if (d > 1) { g.beginPath(); g.moveTo(px(74), py(y1)); g.lineTo(px(74), py(y1 - d)); for (i = 0; i <= 26; i++) g.lineTo(px(74 + i * 10.2), py(y1 - d + Math.sin(i * .9 - t * 9) * 2.6 * k + i * .1)); g.lineTo(px(339), py(y1)); g.closePath(); g.fillStyle = SU; g.fill(); if (d > 12) for (i = 0; i < 6; i++) { var X = 84 + ((i * 47 + t * 150 * k) % 236), Y = y1 - d * (.35 + (i * 7 % 3) * .16); S.sekil(g, [[px(X), py(Y)], [px(X + 16), py(Y)]], null, 'rgba(255,255,255,.75)', 3.4 * G.u, true); } }
    cizgi(g, [[76, 496], [340, 496]], INK, 5); cizgi(g, [[76, 452], [92, 452]], INK, 5); cizgi(g, [[290, 452], [340, 452]], INK, 5); cizgi(g, [[340, 452], [340, 498]], INK, 5);
    g.fillStyle = SU; g.beginPath(); g.moveTo(px(2), py(496)); for (i = 0; i <= 8; i++) g.lineTo(px(2 + i * 8.6), py(330 + Math.sin(i * .9 + t * 2) * 1.6)); g.lineTo(px(71), py(496)); g.closePath(); g.fill(); kutu(g, -14, 312, 18, 190, TAS); cizgi(g, [[4, 330], [71, 330]], INK, 4);
    var kal = 78 * k; kutu(g, 66, 318 - kal, 15, 178, '#9B7F9E'); kutu(g, 60, 300, 7, 116, METAL, 3.4); kutu(g, 80, 300, 7, 116, METAL, 3.4); cizgi(g, [[73.5, 318 - kal], [73.5, 296 - kal]], INK, 12); cizgi(g, [[73.5, 318 - kal], [73.5, 296 - kal]], METAL, 5); S.kart(g, px(46), py(276 - kal), 55 * G.u, 25 * G.u, 11 * G.u, KAPAK && KAPAK.acik ? TUT : GRI, INK, 5 * G.u);
  }
  function sicrat(g) { var i, t = S.az ? 0 : S.t; for (i = 0; i < 7; i++) { var k = (t * 1.5 + i / 7) % 1, x = 214 + (i * 31 % 58) + k * 34, y = 452 - 46 * k * (1 - k) * (2 + i % 3) * .8; S.daire(g, px(x), py(y), (3.4 + i % 3) * G.u, SU, INK, 2.2 * G.u); } }
  function ruzgarCiz(g, x, y) {
    var i, t = S.az ? .5 : S.t, u = G.u; S.sekil(g, [[px(x - 7), py(y)], [px(x + 7), py(y)], [px(x + 15), py(500)], [px(x - 15), py(500)]], KANAT, INK, 5 * u);
    for (i = 0; i < 6; i++) { var k = (t * .62 + i * .173) % 1, yy = y - 96 + i * 38, xx = S.ara(-40, x + 96, k), L = 74 * Math.sin(Math.PI * k); if (L > 14) { g.strokeStyle = 'rgba(255,255,255,' + (.75 * Math.sin(Math.PI * k)).toFixed(2) + ')'; g.lineWidth = 4 * u; g.lineCap = 'round'; g.beginPath(); g.moveTo(px(xx - L), py(yy)); g.bezierCurveTo(px(xx - L * .6), py(yy - 9), px(xx - L * .4), py(yy + 9), px(xx), py(yy)); g.stroke(); } }
    for (i = 0; i < 3; i++) { g.save(); g.translate(px(x), py(y)); g.scale(u, u); g.rotate(W.a + i * TAM / 3); S.sekil(g, [[10, -7], [34, -17], [128, -4], [128, 3], [12, 8]], KANAT, INK, 5); g.restore(); }
  }
  function buharCiz(g, x, y) {                                     // ateş suyu kaynatır, borudan çıkan buhar kanatlara çarpar
    var i, a, k, t = S.az ? .4 : S.t, u = G.u; [24, 62, 100].forEach(function (X) { S.alev(g, px(X), py(499), 34 * u); }); [2, 122].forEach(function (X) { kutu(g, X - 6, 430, 12, 72, GRI, 4.5); }); kutu(g, -8, 330, 140, 116, METAL, 5, 22);
    g.save(); S.kartYolu(g, px(4), py(342), 116 * u, 92 * u, 14 * u); g.clip(); g.fillStyle = '#E7ECF6'; g.fillRect(px(4), py(342), 116 * u, 92 * u); g.fillStyle = SU; g.fillRect(px(4), py(384), 116 * u, 60 * u); for (i = 0; i < 7; i++) { k = (t * .8 + i * .37) % 1; S.daire(g, px(16 + i * 15), py(430 - 44 * k), (3 + 3 * k) * u, BEYAZ, INK, 2 * u); } g.restore(); S.kart(g, px(4), py(342), 116 * u, 92 * u, 14 * u, null, INK, 4 * u);
    [[25, INK], [15, METAL]].forEach(function (c) { g.strokeStyle = c[1]; g.lineWidth = c[0] * u; g.lineCap = 'butt'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(px(62), py(332)); g.lineTo(px(62), py(y - 62)); g.quadraticCurveTo(px(62), py(y - 82), px(82), py(y - 82)); g.lineTo(px(c[1] === INK ? 136 : 133.5), py(y - 82)); g.stroke(); });
    for (i = 0; i < 9; i++) { k = (t * 1.5 + i / 9) % 1; a = Math.min(1, k * 3) * (1 - k); S.daire(g, px(140 + k * 190), py(y - 82 - k * k * 66 + Math.sin(i * 2.4) * 7 * k), (6 + 21 * k) * u, 'rgba(255,255,255,' + (.8 * a).toFixed(2) + ')'); }
    S.daire(g, px(x), py(y), 78 * u, '#5C4A70', INK, 5 * u); for (i = 0; i < 14; i++) { g.save(); g.translate(px(x), py(y)); g.scale(u, u); g.rotate(W.a + i * TAM / 14); g.beginPath(); g.moveTo(44, 0); g.quadraticCurveTo(66, -16, 88, -6); g.quadraticCurveTo(68, -2, 46, 11); g.closePath(); g.fillStyle = KANAT; g.fill(); g.strokeStyle = INK; g.lineWidth = 3.6; g.lineJoin = 'round'; g.stroke(); g.restore(); } S.daire(g, px(x), py(y), 48 * u, METAL, INK, 5 * u);
  }
  function carkSahne(g, dt) {
    donus(dt); zemin(g, 500); lambaDirek(g); var t = sahne === 'cark' ? 'su' : W.tur, c = YERI[t || 'su'], i, a, P = null, y0, y1; W.al += (1 - W.al) * Math.min(1, dt * 7);
    kutu(g, 346, 446, 190, 54, TAS); kutu(g, 368, 426, 48, 22, GRI, 4.5); kutu(g, 489, 418, 28, 30, GRI, 4.5);
    // sarımın iki ucu direğin üstündeki kutuya, oradan lambaya gider
    var n = govde(g, GX, GY, BUYUK, function (n) { y0 = egri([574, 284], n[0], [-1, 0], [0, -1], 58); y1 = egri(n[n.length - 1], [574, 304], [0, -1], [-1, 0], 24); return P = dizilis(y0.concat(n.slice(1), y1.slice(1))); }); tel(g, y0, 6.5); tel(g, y1, 6.5); sarmalCiz(g, n.slice(0, 13), false, 6.5); noktalar(g, P, false); kutu(g, 572, 268, 37, 52, GRI, 5, 5);
    if (t) {
      g.save(); g.globalAlpha = W.al; if (t === 'su') { suCiz(g, W.k); cark(g, c[0], c[1]); if (W.k > .3) sicrat(g); } else if (t === 'ruzgar') ruzgarCiz(g, c[0], c[1]); else buharCiz(g, c[0], c[1]);
      kayis(g, c[0], c[1], 40); S.daire(g, px(c[0]), py(c[1]), 35 * G.u, KAYIS, INK, 4 * G.u); for (i = 0; i < 3; i++) { a = W.a + i * TAM / 6; cizgi(g, [[c[0] - Math.cos(a) * 24, c[1] - Math.sin(a) * 24], [c[0] + Math.cos(a) * 24, c[1] + Math.sin(a) * 24]], '#8D7A9A', 5); } S.daire(g, px(c[0]), py(c[1]), 8 * G.u, METAL, INK, 3.6 * G.u); g.restore();
    } else { kayis(g, c[0], c[1], 40, 'rgba(255,255,255,.42)'); g.setLineDash([14 * G.u, 14 * G.u]); S.daire(g, px(c[0]), py(c[1]), 92 * G.u, null, 'rgba(255,255,255,.42)', 4.5 * G.u); g.setLineDash([]); }          // boş yer: Buraya döndüren bir şey gelecek
    miknatis(g, GX, GY, BUYUK.boy, BUYUK.h, G.th); S.daire(g, px(GX), py(GY), 7 * G.u, METAL, INK, 3 * G.u);
    if (sahne === 'cark' && W.elle) { var kx = c[0] + Math.cos(W.a) * 68, ky = c[1] + Math.sin(W.a) * 68; cizgi(g, [c, [kx, ky]], INK, 19); cizgi(g, [c, [kx, ky]], METAL, 10); S.daire(g, px(c[0]), py(c[1]), 9 * G.u, METAL, INK, 3.6 * G.u); S.daire(g, px(kx), py(ky), Math.max(17, 21 * G.u), KOL && KOL.acik ? TUT : GRI, INK, 5 * G.u); }
    if (SEC) { SEC.ciz(g); izler(g, ['su', 'ruzgar', 'buhar']); }
  }
  function kolTut() {
    KOL = S.tut({ ad: 'Çarkın kolu', cap: 84, cek: function (x, y) { var d = Math.atan2(by(y) - WY, bx(x) - WX) - W.h; W.h += d - Math.round(d / TAM) * TAM; }, tus: function (dx, dy) { W.om = S.sinir(W.om + (dx || dy) * 2.6, -9, 9); } });
    KOL.duzelt = function () { KOL.yer(px(WX + Math.cos(W.a) * 68), py(WY + Math.sin(W.a) * 68)); }; KOL.duzelt();
  }
  function kapakTut() {
    KAPAK = S.tut({ ad: 'Suyun kapağı', cap: 78, cek: function (x, y) { koy((288 - by(y)) / 78); }, tus: function (dx, dy) { koy(W.kh + (dx - dy) * .2); } }); KAPAK.koy = koy; KAPAK.duzelt = function () { KAPAK.yer(px(73.5), py(288 - 78 * W.kh)); }; KAPAK.duzelt(); function koy(k) { W.kh = S.sinir(k, 0, 1); KAPAK.duzelt(); }
  }
  function cizSu(g, x, y, r) { g.beginPath(); g.moveTo(x, y - r * .56); g.bezierCurveTo(x + r * .18, y - r * .2, x + r * .4, y, x + r * .4, y + r * .18); g.arc(x, y + r * .18, r * .4, 0, Math.PI); g.bezierCurveTo(x - r * .4, y, x - r * .18, y - r * .2, x, y - r * .56); g.closePath(); g.fillStyle = INK; g.fill(); }
  function cizRuzgar(g, x, y, r) { g.fillStyle = INK; for (var i = 0; i < 3; i++) { g.save(); g.translate(x, y); g.rotate(-TAM / 4 + i * TAM / 3); g.beginPath(); g.moveTo(0, -r * .07); g.quadraticCurveTo(r * .3, -r * .22, r * .66, -r * .03); g.lineTo(r * .66, r * .05); g.lineTo(0, r * .09); g.closePath(); g.fill(); g.restore(); } S.daire(g, x, y, r * .13, INK); }
  function cizBuhar(g, x, y, r) { g.strokeStyle = INK; g.lineWidth = r * .12; g.lineCap = 'round'; [-.3, 0, .3].forEach(function (d) { g.beginPath(); g.moveTo(x + d * r, y + r * .1); g.bezierCurveTo(x + (d - .16) * r, y - r * .1, x + (d + .16) * r, y - r * .28, x + d * r, y - r * .5); g.stroke(); }); g.beginPath(); g.moveTo(x - r * .5, y + r * .26); g.lineTo(x + r * .5, y + r * .26); g.lineTo(x + r * .4, y + r * .56); g.lineTo(x - r * .4, y + r * .56); g.closePath(); g.fillStyle = INK; g.fill(); }

  /* ---- 5. adım: dinamolu bisiklet, gece ---- */
  function uzuv(g, L, k, renk, w) { [[k + w * 1.7, INK], [k, renk]].forEach(function (c) { g.strokeStyle = c[1]; g.lineWidth = c[0]; g.lineCap = g.lineJoin = 'round'; g.beginPath(); L.forEach(function (p, i) { g[i ? 'lineTo' : 'moveTo'](p[0], p[1]); }); g.stroke(); }); }
  function diz(a, c, u, v) { var dx = c[0] - a[0], dy = c[1] - a[1], d = Math.min(u + v - .001, Math.hypot(dx, dy)), k = (u * u - v * v + d * d) / (2 * d), h = Math.sqrt(Math.max(0, u * u - k * k)), ex = dx / d, ey = dy / d; return [a[0] + ex * k + ey * h, a[1] + ey * k - ex * h]; }
  function bisikletSahne(g, dt) {
    if (!S.az) G.yol += dt * .62; var i, u = G.u, b = 372 * u, x = px(252), Y0 = 478, yer0 = py(Y0), w = .0125, r = .225, m = G.yol / r, pe = m * .5; zemin(g, Y0);
    g.fillStyle = '#6B5276'; for (i = -8; i < 14; i++) { var X = x + (i * .3 - G.yol % .3) * b, X2 = X + .16 * b; if (!S.dik) X = Math.max(X, px(112)); if (X2 > X) g.fillRect(X, yer0 + 15 * u, X2 - X, 5 * u); }
    // farın ışığı
    var f = [x + .3 * b, yer0 - .62 * b], gr = g.createLinearGradient(f[0], 0, f[0] + 1.1 * b, 0); gr.addColorStop(0, 'rgba(255,240,170,.75)'); gr.addColorStop(1, 'rgba(255,240,170,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(f[0], f[1] - .02 * b); g.lineTo(f[0] + 1.1 * b, f[1] - .16 * b); g.lineTo(f[0] + 1.1 * b, yer0 + 6 * u); g.lineTo(f[0] + .5 * b, yer0 + 6 * u); g.lineTo(f[0], f[1] + .035 * b); g.closePath(); g.fill();
    g.save(); g.translate(x, yer0); g.scale(b, b); var arka = [-.3, -r], on = [.32, -r], gob = [-.03, -r * .98], sele = [-.13, -.56], gid = [.22, -.6], kalca = [-.13, -.66], omuz = [.08, -.97], TEN = '#E9B48C', PEDAL = function (q) { return [gob[0] + Math.cos(q) * .085, gob[1] + Math.sin(q) * .085]; }, renk = '#3E8E86', ust = '#D8B24A';
    [arka, on].forEach(function (t) { S.daire(g, t[0], t[1], r - .006, 'rgba(255,255,255,.1)', INK, .036); S.daire(g, t[0], t[1], r - .006, null, '#8D7A9A', .012); g.strokeStyle = METAL; g.lineWidth = .008; g.beginPath(); for (var i = 0; i < 5; i++) { var q = m + i * Math.PI / 5; g.moveTo(t[0] - Math.cos(q) * (r - .024), t[1] - Math.sin(q) * (r - .024)); g.lineTo(t[0] + Math.cos(q) * (r - .024), t[1] + Math.sin(q) * (r - .024)); } g.stroke(); S.daire(g, t[0], t[1], .022, METAL, INK, .008); });
    var f2 = PEDAL(pe + Math.PI), d2 = diz(kalca, f2, .285, .29); uzuv(g, [kalca, d2, f2], .062, '#3A4258', w); uzuv(g, [arka, gob, sele, arka], .026, renk, w); uzuv(g, [gob, [.19, -.5], sele], .026, renk, w); uzuv(g, [on, gid], .026, renk, w); uzuv(g, [[.17, -.635], [.27, -.62]], .024, METAL, w * .7); uzuv(g, [[-.2, -.58], [-.07, -.58]], .034, INK, w * .5);
    uzuv(g, [kalca, omuz], .15, ust, w); var f1 = PEDAL(pe), d1 = diz(kalca, f1, .285, .29); uzuv(g, [kalca, d1, f1], .068, '#4B546E', w); uzuv(g, [[f1[0] - .02, f1[1] + .012], [f1[0] + .045, f1[1] + .012]], .032, INK, w * .4); S.daire(g, gob[0], gob[1], .034, METAL, INK, w * .8); uzuv(g, [[omuz[0] - .01, omuz[1] + .04], [.14, -.77], [.24, -.635]], .055, TEN, w);
    S.daire(g, .155, -1.125, .13, TEN, INK, w); g.beginPath(); g.arc(.145, -1.17, .138, Math.PI * .96, Math.PI * 2.02); g.closePath(); g.fillStyle = '#B8405E'; g.fill(); g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = 'round'; g.stroke(); S.daire(g, .215, -1.115, .017, INK); g.beginPath(); g.arc(.19, -1.092, .042, .45, 1.95); g.lineWidth = w * .8; g.stroke();
    // dinamo: lastiğe değen küçük makara; kablosu fara gider
    var da = -2.05, dx = on[0] + Math.cos(da) * (r + .024), dy = on[1] + Math.sin(da) * (r + .024); g.strokeStyle = INK; g.lineWidth = .014; g.lineCap = 'round'; g.beginPath(); g.moveTo(dx - .02, dy - .1); g.bezierCurveTo(dx - .02, dy - .17, .2, -.52, .27, -.6); g.stroke(); g.save(); g.translate(dx, dy); g.rotate(-.42); S.kart(g, -.026, -.125, .052, .1, .016, METAL, INK, w); S.daire(g, 0, 0, .027, KAYIS, INK, w); g.restore(); uzuv(g, [[.265, -.61], [.3, -.62]], .02, METAL, w * .8); S.oval(g, .305, -.62, .024, .042, 0, '#FFF3B8', INK, w); g.restore();
    // büyüteç: dinamonun içi
    var MX = 526, MY = 122, R = 82, TX = 252 + 372 * dx, TY1 = Y0 + 372 * (dy - .05), an = Math.atan2(TY1 - MY, TX - MX), L = [[MX + Math.cos(an) * R, MY + Math.sin(an) * R], [TX - Math.cos(an) * 30, TY1 - Math.sin(an) * 30]]; cizgi(g, L, INK, 11); S.daire(g, px(TX), py(TY1), 30 * u, null, INK, 11 * u); cizgi(g, L, BEYAZ, 4.5); S.daire(g, px(TX), py(TY1), 30 * u, null, BEYAZ, 4.5 * u);
    S.daire(g, px(MX), py(MY), R * u, '#7A5C8C'); g.save(); g.beginPath(); g.arc(px(MX), py(MY), (R - 2) * u, 0, 7); g.clip(); govde(g, MX - 25, MY, KUCUK); miknatis(g, MX - 25, MY, KUCUK.boy, KUCUK.h, m * 3); S.daire(g, px(MX - 25), py(MY), 7 * u, METAL, INK, 3 * u); g.restore(); S.daire(g, px(MX), py(MY), R * u, null, INK, 11 * u); S.daire(g, px(MX), py(MY), R * u, null, BEYAZ, 4.5 * u);
  }

  function ciz(g, dt) { DT = dt; if (sahne === 'bobin') bobinSahne(g); else if (sahne === 'bisiklet') bisikletSahne(g, dt); else carkSahne(g, dt); }
  function yerles() {
    var bo = sahne === 'bobin', bi = sahne === 'bisiklet', sec = sahne === 'santral' || G.secili, r = secR(), ust = S.dik ? S.ust + 2 : bi ? (S.kisa ? 34 : 20) : S.kisa ? 42 : bo ? 20 : 50, alt = S.h - (S.dik ? (sec ? 98 + r * 3.9 : S.altta + 2) : sec ? 2 * r + (S.kisa ? 38 : 62) : bi ? (S.kisa ? 62 : 92) : S.kisa ? 4 : 14);
    TY = S.dik ? 478 : 456; var T0 = bo ? 36 : bi ? -14 : 40, H1 = (bo ? TY + 26 : bi ? 498 : 512) - T0, sol = S.dik ? (sahne === 'cark' ? 18 : sahne === 'santral' ? -16 : -8) : -7, sag = S.dik ? (bo ? 552 : 618) : 627;               // telefonda sahnenin boş kenarı ekranın dışında kalır
    G.u = Math.min((S.dik ? S.w : S.w * .575) / (sag - sol), (alt - ust) / H1); G.x = S.dik ? S.w / 2 - (sol + sag) / 2 * G.u : S.w * .705 - 310 * G.u; G.y = ust + ((alt - ust) - H1 * G.u) / 2 - T0 * G.u; [TM, KOL, KAPAK, SEC].forEach(function (t) { if (t) t.duzelt(); });
  }
  function sifirla(s) { sahne = s; tahmin = null; isik = hale = bekle = akis = 0; once = null; TM = KOL = KAPAK = SEC = null; G.bak = null; G.en = {}; G.secili = G.sayac = false; G.yanik = G.yol = 0; N = 6; M.x = M.h = 175; M.tut = false; W.a = W.h = -.6; G.th = W.a * ORAN; W.om = W.k = W.kh = 0; W.tur = null; W.al = 1; W.elle = true; W.oto = false; yerles(); }

  var adimlar = [
    /* 1. Dursa da yanar mı? */
    { gir: function () {
        sifirla('bobin'); var self = this, asama = 0, dur = 0, yandi = 0, yavas = 0, mesgul = false;
        S.de('Bu devrede pil yok. Mıknatısı tellerin içine koyup bekletsen ampul yanar mı?'); S.secenek(['Yanar', 'Yanmaz'], sec);
        function sec(i) {
          asama = 1; tahmin = ['yanar', 'yanmaz'][i]; S.de('Mıknatısı tellerin içine it, sonra bekle.', 'Bayrakta tahminin yazıyor.'); miknatisTut();
          G.bak = function (dt) {
            if (asama === 1) { dur = M.x > 335 && Math.abs(M.h - M.x) < .6 && isik < .06 ? dur + dt : 0; if (dur > .8) { asama = 2; S.de(i ? 'Bildin: Dururken yanmadı.' : 'Dururken yanmadı.', 'Şimdi mıknatısı ileri geri oynat.'); } }
            else if (asama === 2) {
              if (isik > .3) yandi += dt; if (isik > .02) yavas += dt; if (yavas > 3.5 && yandi < .4) { yavas = 0; S.de('Çok sönük yandı.', 'Mıknatısı daha hızlı oynat.'); }
              if (yandi > 1.7) { asama = 3; self.ileri = null; S.sonra(400, function () { S.de('Yandı! Ama yalnız mıknatıs hareket ederken.', 'Mıknatıs durunca noktalar da duruyor.'); S.devam(); }); }
            }
          };
          self.ileri = function () { if (mesgul) return true; if (asama === 1) { if (Math.abs(M.h - CX) > 2) { mesgul = true; S.yuru(M.h, CX, 1100, TM.koy, function () { mesgul = false; }); } return true; } if (asama === 2) { mesgul = true; salla(6, 3000, function () { mesgul = false; }); return true; } return false; };
        }
        this.ileri = function () { sec(1); };
      } },
    /* 2. Görev: en parlak ışık */
    { gir: function () {
        sifirla('bobin'); G.secili = true; yerles(); N = 1; var self = this, bitti = false, mesgul = false, iyi = false, sure = {}; S.de('Ampulü en parlak hâline getir.', 'Mıknatısı oynat, sarım sayısını da dene.'); miknatisTut();
        SEC = S.secki({ liste: [[1, 'Bir sarım', halkaResmi(1)], [3, 'Üç sarım', halkaResmi(3)], [6, 'Altı sarım', halkaResmi(6)]], k: 1, yer: secYer, deg: function (k) { if (N !== k) { N = k; once = null; isik = bekle = 0; } } });
        G.bak = function (dt) {
          if (isik > .04) { G.en[N] = Math.max(G.en[N] || 0, isik); sure[N] = (sure[N] || 0) + dt; } if (bitti) return; var az = Math.max(sure[1] || 0, sure[3] || 0);
          if (N === 6 && isik > .72 && !iyi) { iyi = true; if (az < .3) S.de('Çok parlak! Az sarımla da böyle yanar mı?', 'Bir sarımı seç, aynı hızla oynat.'); }
          if (iyi && az > .3 && (N === 6 || sure[N] > 1)) { bitti = true; self.ileri = null; S.sonra(700, function () { S.de('Hızlı hareket ve çok sarım, çok ışık demek.'); S.devam(); }); }
          else if (!iyi && N < 6 && sure[N] > 2.4) S.de('Ampulü en parlak hâline getir.', N === 1 ? 'Bir sarım az geldi. Sarımı çoğalt.' : 'Biraz arttı. Sarımı daha da çoğalt.');
          else if (!iyi && N === 6 && sure[6] > 2.4) S.de('Ampulü en parlak hâline getir.', 'Az kaldı: Mıknatısı daha hızlı oynat.');
        };
        this.ileri = function () { if (bitti) return false; if (mesgul) return true; mesgul = true; var ilk = !sure[1] && !sure[3]; SEC.sec(ilk ? 1 : 6); salla(ilk ? 4 : 7, ilk ? 1700 : 2600, function () { mesgul = false; }); return true; };
      } },
    /* 3. Görev: kolu çevir, sonra suya çevirt */
    { gir: function () {
        sifirla('cark'); G.sayac = true; var self = this, asama = 0, az = 0, yavas = 0, mesgul = false; S.de('Kolu çevir, sokak lambası 3 saniye hiç sönmesin.', 'Kayış, çarkı mıknatısa bağlıyor.'); kolTut();
        G.bak = function (dt) {
          if (asama === 0 && isik > .05 && isik < .42 && KOL.tutuldu) { yavas += dt; if (yavas > 2.5) { yavas = 0; S.de('Lamba çok sönük. Kolu daha hızlı çevir.', 'Lamba 3 saniye hiç sönmesin.'); } }
          if (asama === 0 && G.yanik > 3) { asama = 1; G.sayac = W.elle = W.oto = false; G.yanik = 0; KOL.goster(false); S.de('Yoruldun mu? Suyu aç, çarkı o çevirsin.', 'Barajın kapağını yukarı çek.'); W.tur = 'su'; kapakTut(); }
          else if (asama === 1) { az = W.kh > .05 && W.kh < .5 ? az + dt : 0; if (az > 1.6) S.de('Su az geldi. Kapağı biraz daha kaldır.'); if (W.kh >= .5 && W.om < -1.5 && G.yanik > 2) { asama = 2; self.ileri = null; S.de('Su çarkı, çark da mıknatısı çevirdi. Lamba hiç sönmedi.'); S.devam(); } }
        };
        this.ileri = function () { if (asama === 0) { W.oto = true; return true; } if (asama === 1) { if (W.kh < .95 && !mesgul) { mesgul = true; S.yuru(W.kh, 1, 1000, KAPAK.koy, function () { mesgul = false; }); } return true; } return false; };
      } },
    /* 4. Üç santral, adını koy */
    { gir: function () {
        sifirla('santral'); W.elle = false; W.kh = 1; var self = this, bitti = false, n = 0; S.de('Santrallerde mıknatısı ne çevirir? Üçünü de dene.');
        SEC = S.secki({ liste: [['su', 'Su', cizSu], ['ruzgar', 'Rüzgâr', cizRuzgar], ['buhar', 'Buhar', cizBuhar]], yer: secYer, deg: function (k) { if (W.tur === k) return; W.tur = k; W.om *= .15; W.k = k === 'su' ? .2 : 0; W.al = 0; G.yanik = 0; } });
        G.bak = function () { if (!W.tur || G.yanik < 1 || G.en[W.tur] !== undefined) return; G.en[W.tur] = isik; n++; if (n === 3) { bitti = true; self.ileri = null; S.sonra(400, function () { S.de('Hepsi aynı işi yapıyor: Mıknatısı döndürüyor.', 'Hareketi elektriğe çeviren makineye jeneratör denir.'); S.devam(); }); } };
        this.ileri = function () { if (bitti) return false; var L = ['su', 'ruzgar', 'buhar'].filter(function (k) { return G.en[k] === undefined; }); if (L.length && L.indexOf(W.tur) < 0) SEC.sec(L[0]); return true; };
      } },
    /* 5. Son soru */
    { son: true, gir: function () {
        sifirla('bisiklet'); S.de('Dinamolu bisiklette farı yakınca pedal neden ağırlaşır?', 'Yanındakiyle konuş. Işığın enerjisi nereden geliyor?');
        S.bitir({ devam: [{ ad: 'Jeneratör laboratuvarı', baslik: 'PhET: Jeneratör', phet: 'https://phet.colorado.edu/sims/html/generator/latest/generator_tr.html' }] });
      } }
  ];
  S.kur({ sutun: true, kagit: KAGIT, yazi: YAZI, altyazi: YAZI, odak: '#FF7033', yerles: yerles, ciz: ciz, adimlar: adimlar });
  window.__D = { G: G, M: M, W: W, px: px, py: py, WX: WX, WY: WY, aki: aki, durum: function () { return { isik: +isik.toFixed(2), N: N, mx: Math.round(M.x), om: +W.om.toFixed(2), k: +W.k.toFixed(2), yanik: +(G.yanik || 0).toFixed(1), en: G.en, tur: W.tur }; } };
})();

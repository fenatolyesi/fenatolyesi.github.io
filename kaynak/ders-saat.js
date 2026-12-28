// başlık: Hızlı giden saat neden yavaş işler?
// paket: ileri
// araç
(function () {
  'use strict';
  var KAGIT = '#0E4350', INK = '#062028', TUT = '#FF7033', AK = '#F1FAFB', ISIK = '#FFE07A', IZ = '#C9A93F', GOVDE = '#E9F1F3', KANAT = '#E4577A', CAM = '#0A2F39', YER = '#0A3440', SOLUK = '#5E98A3', TEN = '#F0C39A', DENIZ = '#3E8FD0', KARA = '#8CCB9B';
  var G = {}, sahne = 'saat', v = .8, t = 0, kos = false, tahmin = null, bitince = null, sinirTik = 10, topuz = null, kol = null, iz = [], x0 = 0, yildiz = [], r0 = S.rasgele(31), p = 0, donus = false, sayilar = false, elle = false, park = true, tp = 0;
  for (var i = 0; i < 80; i++) yildiz.push([r0(), r0(), .7 + (i % 5) * .3]);
  /* Işık saati: aynalar arası L, ışığın sürati C (piksel/s) her yerde aynı. Roketteki ışık eğik gider, düşey payı kök(1 - v²) kadardır. */
  var dusey = function (b) { return Math.sqrt(1 - b * b); }, evre = function (b) { return park ? G.C * tp / (2 * G.L) : G.C * t * dusey(b) / (2 * G.L); }, sayi = function (b) { return park ? 0 : tik(b); }, tik = function (b) { return Math.floor(evre(b) + 1e-6); }, ucgen = function (f) { f -= Math.floor(f); return f < .5 ? 2 * f : 2 - 2 * f; };
  var rx = function (T) { return x0 + v * G.C * T; };             // roketin yeri

  function ayna(g, x, y, w) { g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = G.L * .13; g.beginPath(); g.moveTo(x - w, y); g.lineTo(x + w, y); g.stroke(); g.strokeStyle = '#BFD9E0'; g.lineWidth = G.L * .06; g.stroke(); }
  function isikTop(g, x, y) { var r = G.L * .085; S.daire(g, x, y, r * 2.1, 'rgba(255,224,122,.3)'); S.daire(g, x, y, r, ISIK, INK, 2.4); }
  function roket(g, x, y, k, yolcu) {                              // x,y: pencerenin ortası
    var L = G.L * k, w = Math.max(3, L * .035); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = w;
    [-1, 1].forEach(function (s) { g.beginPath(); g.moveTo(x - L * .95, y + s * L * .5); g.lineTo(x - L * 1.62, y + s * L * 1.02); g.lineTo(x - L * 1.4, y + s * L * .3); g.closePath(); g.fillStyle = KANAT; g.fill(); g.stroke(); });
    if (kos || elle) { var a = S.az ? 1 : 1 + Math.sin(S.t * 31) * .12; g.beginPath(); g.moveTo(x - L * 1.42, y - L * .24); g.lineTo(x - L * (1.42 + .62 * a), y); g.lineTo(x - L * 1.42, y + L * .24); g.closePath(); g.fillStyle = ISIK; g.fill(); }
    g.beginPath(); g.moveTo(x - L * 1.45, y - L * .4); g.quadraticCurveTo(x - L * .7, y - L * .78, x + L * .55, y - L * .74); g.quadraticCurveTo(x + L * 1.3, y - L * .6, x + L * 1.72, y); g.quadraticCurveTo(x + L * 1.3, y + L * .6, x + L * .55, y + L * .74); g.quadraticCurveTo(x - L * .7, y + L * .78, x - L * 1.45, y + L * .4); g.closePath(); g.fillStyle = GOVDE; g.fill(); g.stroke();
    if (yolcu) { S.daire(g, x + L * .12, y, L * .52, CAM, INK, w); yuz(g, x + L * .12, y + L * .07, L * .36, yolcu); return; }
    g.beginPath(); g.rect(x - L * .46, y - L * .6, L * .92, L * 1.2); g.fillStyle = CAM; g.fill(); g.stroke();
  }
  function saat(g, x, y, f) { ayna(g, x, y - G.L / 2, G.L * .3); ayna(g, x, y + G.L / 2, G.L * .3); isikTop(g, x, y + G.L / 2 - G.L * ucgen(f)); }
  function ev(g, x, y, r) { g.beginPath(); g.moveTo(x - r, y); g.lineTo(x, y - r * .95); g.lineTo(x + r, y); g.lineTo(x + r * .72, y); g.lineTo(x + r * .72, y + r * .8); g.lineTo(x - r * .72, y + r * .8); g.lineTo(x - r * .72, y); g.closePath(); g.fill(); }
  function mini(g, x, y, r) { g.beginPath(); g.moveTo(x - r * .8, y - r * .3); g.quadraticCurveTo(x + r * .4, y - r * .62, x + r * 1.15, y); g.quadraticCurveTo(x + r * .4, y + r * .62, x - r * .8, y + r * .3); g.closePath(); g.fill(); g.beginPath(); g.moveTo(x - r * .5, y - r * .3); g.lineTo(x - r * 1.05, y - r * .78); g.lineTo(x - r * .8, y); g.lineTo(x - r * 1.05, y + r * .78); g.lineTo(x - r * .5, y + r * .3); g.closePath(); g.fill(); }
  function yuz(g, x, y, r, yas) {                                  // ikizler: aynı yüz, yaş ilerledikçe uzar
    var k = (yas - 12) / 10; S.daire(g, x, y, r, TEN, INK, Math.max(2.5, r * .1)); g.beginPath(); g.arc(x, y - r * .04, r * 1.02, Math.PI * (1.04 - .1 * k), Math.PI * (1.96 + .1 * k)); g.quadraticCurveTo(x + r * .3, y - r * .62, x - r * .1, y - r * .42); g.quadraticCurveTo(x - r * .6, y - r * .4, x - r * 1.02, y + r * (.02 - .1 * k)); g.closePath(); g.fillStyle = '#5A3420'; g.fill();
    S.daire(g, x - r * .34, y + r * .08, r * .09, INK); S.daire(g, x + r * .34, y + r * .08, r * .09, INK); g.strokeStyle = INK; g.lineWidth = Math.max(2, r * .08); g.lineCap = 'round'; g.beginPath(); g.arc(x, y + r * .3, r * .3, .35, Math.PI - .35); g.stroke();
  }
  function satirlar(g) {                                           // tıklar: her tık bir nokta, iki satır yan yana karşılaştırılsın
    var r = G.nr, a = r * 2.75, n = [Math.min(sayi(v), sinirTik), Math.min(sayi(0), sinirTik)]; [0, 1].forEach(function (s) { var y = G.sy + s * r * 5; g.fillStyle = s ? SOLUK : GOVDE; if (s) ev(g, G.sx, y + r * .2, r * 1.5); else mini(g, G.sx, y, r * 1.55); for (var i = 0; i < sinirTik; i++) S.daire(g, G.sx + r * 4 + i * a, y, r, i < n[s] ? ISIK : null, i < n[s] ? INK : SOLUK, 2.6); });
    if (tahmin) S.bayrak(g, G.sx - r * 3.1, G.sy + (tahmin === 'roket' ? r * 1.7 : tahmin === 'yer' ? r * 6.7 : r * 4.2), r * 4.6, -1, INK);
  }
  function saatSahne(g, dt) {
    if (park) tp += dt; if (kos) { var y0 = tik(0), r0t = tik(v); t += dt; if (tik(0) > y0) S.ses.tik({ ince: 1 }); if (tik(v) > r0t) S.ses.tik(); if (tik(0) >= sinirTik) { t = 2 * G.L * sinirTik / G.C + .0001; kos = false; var f = bitince; bitince = null; if (f) S.sonra(500, f); } }
    // yer
    g.fillStyle = YER; g.fillRect(0, G.yy, S.w, S.h); g.fillStyle = SOLUK; g.fillRect(0, G.yy, S.w, 3);
    // roketteki ışığın izi
    var X = rx(t), tur = 0, W = G.W; if (!elle) { while (X > S.w + G.L * 1.65) { X -= W; tur += W; } }
    var s = dusey(v), T1 = G.L / (G.C * s), k0 = Math.max(0, Math.floor((tur ? (tur - x0 - G.L * 1.65) / (v * G.C) : 0) / T1)), k1 = Math.floor(t / T1), Y = function (T) { return G.ry + G.L / 2 - G.L * ucgen(G.C * T * s / (2 * G.L)); };
    if (sahne === 'saat') roket(g, X, G.ry, 1); ayna(g, X, G.ry - G.L / 2, G.L * .34); ayna(g, X, G.ry + G.L / 2, G.L * .34);
    if (!park && v > 0 && t > 0) { g.beginPath(); for (var k = k0; k <= k1; k++) { var xx = rx(k * T1) - tur; g[k === k0 ? 'moveTo' : 'lineTo'](xx, Y(k * T1)); } g.lineTo(X, Y(t)); g.strokeStyle = ISIK; g.lineWidth = Math.max(3, G.L * .035); g.lineJoin = g.lineCap = 'round'; g.stroke(); }
    if (elle) {                                                     // eşit zaman aralıklarında iki ışığın yeri: adımlar eşit
      var d = G.L / (G.C * 3), n = Math.floor(t / d + 1e-6); for (var j = 0; j <= n; j++) { S.daire(g, rx(j * d), Y(j * d), G.L * .05, ISIK, INK, 2); }
      var u = G.L * ucgen(G.C * t / (2 * G.L)); g.beginPath(); g.moveTo(G.ex, G.ey + G.L / 2); g.lineTo(G.ex, t > G.L / G.C ? G.ey - G.L / 2 : G.ey + G.L / 2 - u); g.strokeStyle = ISIK; g.lineWidth = Math.max(3, G.L * .035); g.stroke(); for (j = 0; j <= Math.min(3, n); j++) S.daire(g, G.ex, G.ey + G.L / 2 - G.L * j / 3, G.L * .05, ISIK, INK, 2);
    }
    isikTop(g, X, park ? G.ry + G.L / 2 - G.L * ucgen(evre(0)) : Y(t)); if (kol) { S.daire(g, X, G.ry, G.L * .98, null, TUT, 6); }
    // yerdeki saat ve sehpası
    g.fillStyle = '#1C5E6C'; g.strokeStyle = INK; g.lineWidth = 3.5; g.beginPath(); g.rect(G.ex - G.L * .5, G.ey - G.L * .66, G.L, G.L * 1.32); g.fill(); g.stroke(); if (elle && t > 0) { g.beginPath(); g.moveTo(G.ex, G.ey + G.L / 2); g.lineTo(G.ex, t > G.L / G.C ? G.ey - G.L / 2 : G.ey + G.L / 2 - G.L * ucgen(G.C * t / (2 * G.L))); g.strokeStyle = ISIK; g.lineWidth = Math.max(3, G.L * .035); g.stroke(); for (j = 0; j <= Math.min(3, Math.floor(t / (G.L / (G.C * 3)) + 1e-6)); j++) S.daire(g, G.ex, G.ey + G.L / 2 - G.L * j / 3, G.L * .05, ISIK, INK, 2); } saat(g, G.ex, G.ey, evre(0));
    if (sayilar) satirlar(g);
    if (topuz) { topuz.ciz(g); var q = G.ray(), b = Math.max(15, 18 * S.b), A = S.ara(q[0], q[2], 1); g.strokeStyle = ISIK; g.lineWidth = 5; g.beginPath(); g.moveTo(G.is, q[1] - 15); g.lineTo(G.is, q[1] + 15); g.stroke(); S.yaz(g, 'duruyor', q[0], q[1] + 38 * Math.max(.85, S.b), b, 'center', AK); S.yaz(g, 'ışığın sürati', G.is, q[1] + 38 * Math.max(.85, S.b), b, S.dik ? 'right' : 'center', ISIK); }
  }

  /* ---- ikizler: 4 ışık yılı, 0,8c. Evde 10 yıl, rokette 6 yıl ---- */
  function ikiz(g, dt) {
    var y = G.iy, a = 12 + 5 * p, b = 12 + 3 * p, x = donus ? S.ara(G.i1, G.i0, p - 1) : S.ara(G.i0, G.i1, p), r = G.ir, B = Math.max(20, r * .62);
    g.strokeStyle = SOLUK; g.lineWidth = 3; g.setLineDash([2, 11]); g.lineCap = 'round'; g.beginPath(); g.moveTo(G.i0, y); g.lineTo(G.i1, y); g.stroke(); g.setLineDash([]);
    S.daire(g, G.i1 + r * 3.9, y, r * 1.45, 'rgba(255,224,122,.25)'); S.daire(g, G.i1 + r * 3.9, y, r * .95, ISIK, INK, 3);
    // Dünya ve evdeki ikiz
    var dx = G.i0 - r * 3.6, R = r * 1.25; S.daire(g, dx, y, R, DENIZ, INK, 3.5); g.save(); g.beginPath(); g.arc(dx, y, R, 0, 7); g.clip(); g.fillStyle = KARA; [[-.4, -.4, .42, .25, .5], [.4, .1, .36, .42, .2], [-.3, .55, .4, .22, 0]].forEach(function (k) { g.beginPath(); g.ellipse(dx + k[0] * R, y + k[1] * R, k[2] * R, k[3] * R, k[4], 0, 7); g.fill(); }); g.restore();
    var ey = y + r * 2.9; yuz(g, dx, ey, r * .8, a); S.yaz(g, String(Math.floor(a + 1e-6)), S.kisa ? dx + r * 1.7 : dx, S.kisa ? ey + 1 : ey + r * 1.55, B * 1.25, 'center', AK);      // yan telefonda altta düğme var
    g.save(); if (donus) { g.translate(x, 0); g.scale(-1, 1); g.translate(-x, 0); } var L0 = G.L; G.L = r * 1.5; roket(g, x, y, 1, b); if (kol && kol.acik) S.daire(g, x, y, r * 1.75, null, TUT, 6); G.L = L0; g.restore();
    S.yaz(g, String(Math.floor(b + 1e-6)), x, y - r * 2.35, B * 1.25, 'center', AK);
  }
  function icerisi(g, dt) {                                        // son soru: roketin içi
    var x = S.w * (S.dik ? .5 : .7), y = S.dik ? S.ara(S.ust, S.h - S.altta, .5) : S.h * .5, L = G.L * 1.15, w = S.dik ? S.w * .92 : S.w * .52, h = S.dik ? (S.h - S.altta - S.ust) * .92 : S.h * .8; g.fillStyle = GOVDE; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.rect(x - w / 2, y - h / 2, w, h); g.fill(); g.stroke();
    var cw = w * .4, ch = h * .3, cx = x - w * .22, cy = y - h * .24; g.fillStyle = CAM; g.beginPath(); g.rect(cx - cw / 2, cy - ch / 2, cw, ch); g.fill(); g.stroke(); g.save(); g.beginPath(); g.rect(cx - cw / 2 + 3, cy - ch / 2 + 3, cw - 6, ch - 6); g.clip(); yildiz.slice(0, 26).forEach(function (z) { var X = cx + cw / 2 - ((z[0] * cw + (S.az ? 0 : S.t * 260)) % cw), Y = cy - ch / 2 + z[1] * ch; g.strokeStyle = '#BFD9E0'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + 26, Y); g.stroke(); }); g.restore();
    g.fillStyle = '#A9C3CA'; g.fillRect(x - w / 2 + 3, y + h * .36, w - 6, h * .14 - 3); var L0 = G.L; G.L = L; tp += dt; g.fillStyle = '#1C5E6C'; g.beginPath(); g.rect(x + w * .24 - L * .5, y + h * .36 - L * 1.34, L, L * 1.34); g.fill(); g.strokeStyle = INK; g.lineWidth = 4; g.stroke(); saat(g, x + w * .24, y + h * .36 - L * .67, evre(0)); G.L = L0;
    var u = h / 470, X = x - w * .2, Y = y + h * .37; g.save(); g.translate(X, Y); g.scale(u, u); g.strokeStyle = INK; g.lineWidth = 5; g.lineJoin = g.lineCap = 'round'; g.fillStyle = KANAT; g.beginPath(); g.moveTo(-34, -112); g.lineTo(34, -112); g.lineTo(40, -44); g.lineTo(-40, -44); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#2F4A7A'; g.beginPath(); g.rect(-32, -46, 26, 46); g.rect(6, -46, 26, 46); g.fill(); g.stroke(); g.beginPath(); g.moveTo(30, -100); g.lineTo(66, -128); g.lineWidth = 17; g.stroke(); g.strokeStyle = KANAT; g.lineWidth = 9; g.stroke(); g.restore(); yuz(g, X, Y - 146 * u, 40 * u, 15);
  }

  function ciz(g, dt) {
    g.fillStyle = KAGIT; g.fillRect(0, 0, S.w, S.h); if (sahne !== 'ic') yildiz.forEach(function (z) { var x = z[0] * S.w, y = z[1] * S.h; if (y < S.ust + 4 || (sahne === 'saat' && y > G.yy - 6)) return; S.daire(g, x, y, z[2], SOLUK); });
    if (sahne === 'saat') saatSahne(g, dt); else if (sahne === 'ikiz') ikiz(g, dt); else icerisi(g, dt);
  }
  function yerles() {
    var ust = S.ust + (S.dik ? 0 : -6), alt = S.h - S.altta, H = alt - ust; G.L = S.dik ? Math.min(S.w * .21, H * .19) : Math.min(S.h * .165, S.w * .085); if (elle) G.L = S.dik ? Math.min(S.w * .098, H * .165) : Math.min(S.h * .17, S.w * .082);
    G.C = G.L / .3; G.ry = ust + G.L * (S.dik ? 1.02 : 1.16); G.ey = S.dik ? G.ry + G.L * (elle ? 3 : 2.1) : Math.min(G.ry + G.L * 1.86, S.h - S.altta - 4 - G.L * .66); G.yy = G.ey + G.L * .66; G.ex = S.dik ? Math.max(G.L * .85, S.w * .16) : S.w * .33;
    if (S.kisa) { G.L = Math.min((S.h - 200) / 3.4, S.w * .085); G.C = G.L / .3; G.ry = 116 + G.L * .98; G.ey = G.ry + G.L * 1.72; G.yy = G.ey + G.L * .66; }   // roket üstte, yerdeki saat altta
    var en = S.w + 3.2 * G.L; G.W = 16 * G.L >= en ? 16 * G.L / Math.floor(16 * G.L / en) : en;      // 10 tık sonunda roket yine ekranda olsun
    x0 = elle ? (S.dik ? G.L * 1.3 : S.w * .13) : S.w * .5; G.nr = S.sinir(10.5 * S.b, 5.6, 17); G.sx = S.dik ? G.ex + G.L * .5 + G.nr * 5 : S.w * .46; G.sy = G.ey - G.nr * 2.5; if (S.dik && S.w - G.sx < G.nr * 32) G.nr = (S.w - G.sx) / 32;
    G.ray = function () { return S.dik ? [S.w * .15, G.yy + H * .14, S.w * .9, G.yy + H * .14] : [S.w * .46, S.h - 74 * Math.max(.85, S.b), S.w * .88, S.h - 74 * Math.max(.85, S.b)]; }; var q = G.ray(); G.is = S.ara(q[0], q[2], 1 / .97);
    G.ir = S.dik ? Math.min(S.w * .055, H * .085) : Math.min(S.h * .07, S.w * .035); G.i0 = S.dik ? S.w * .36 : S.w * .25; G.i1 = S.dik ? S.w * .68 : S.w * .8; G.iy = S.dik ? ust + H * .3 : S.h * .51;
    if (topuz) topuz.duzelt(); if (kol) kol.duzelt();
  }
  function sifirla(s) { sahne = s; t = 0; kos = false; tahmin = null; bitince = null; topuz = null; kol = null; sayilar = false; elle = false; v = .8; sinirTik = 10; p = 0; donus = false; park = true; tp = 0; }
  var roS = function (g, x, y, r) { g.fillStyle = INK; mini(g, x, y, r * .5); }, evS = function (g, x, y, r) { g.fillStyle = INK; ev(g, x, y + r * .06, r * .46); };

  var adimlar = [
    /* 1. Tahmin et ve kaldır */
    { gir: function () {
        sifirla('saat'); sayilar = true; yerles(); var self = this;
        S.de('Biri çok hızlı bir rokette. Hangi saat daha çok tıklar?', 'İkisinde de ışık iki ayna arasında gidip geliyor. Her dönüş bir tık.');
        S.resimli([['roket', 'Roketteki', roS], ['yer', 'Yerdeki', evS], ['ayni', 'İkisi eşit', S.esit(INK)]], function (k) { tahmin = k; S.de('Bayrak tahminini gösteriyor. Bakalım öyle mi?', 'Her tıkta bir nokta yanacak.'); S.dugme('Kalkış', at); });
        function at() { self.ileri = null; S.dugme(null); t = 0; kos = true; park = false; bitince = function () { S.de(tahmin === 'yer' ? 'Bildin: Yerdeki 10 kez, roketteki yalnız 6 kez tıkladı.' : 'Yerdeki 10 kez, roketteki yalnız 6 kez tıkladı.', 'Roketteki saat bozuk değil. Peki neden?'); S.devam(); }; }
        this.ileri = function () { S.resimsil(); at(); };
      } },
    /* 2. Neden? Zamanı elinle ilerlet */
    { gir: function () {
        sifirla('saat'); elle = true; park = false; sayilar = true; sinirTik = 5; yerles(); var self = this, bitti = false, TB = 10 * G.L / G.C, enY = 0, enR = 0;
        S.de('Roketi tut, yavaş yavaş ilerlet. Işığın yoluna bak.', 'Roket gittikçe yerdeki saat de işliyor.');
        kol = S.tut({ ad: 'Roket', cap: 120, cek: function (x) { koy((x - x0) / (v * G.C)); }, tus: function (dx, dy) { koy(t + (dx - dy) * TB / 30); } }); kol.duzelt = function () { kol.yer(rx(t), G.ry); }; kol.duzelt();
        function koy(T) { var son = 10 * G.L / G.C, y, r; t = S.sinir(T, 0, son); if (t > .985 * son) t = son; y = tik(0); r = tik(v); if (y > enY) S.ses.tik({ ince: 1 }); if (r > enR) S.ses.tik(); enY = y; enR = r; kol.duzelt(); if (t === son) tam(); }
        function tam() { if (bitti) return; bitti = true; self.ileri = null; S.de('Roket giderken ışık eğik gidiyor: Yolu uzuyor, tık gecikiyor.', 'Giden roketten atılan top hızlanır, ama ışık hızlanmaz. Sürati herkes için aynıdır.'); S.devam(); }
        this.ileri = function () { if (!bitti) S.yuru(t, 10 * G.L / G.C, 3800, koy); return true; };
      } },
    /* 3. Görev: tam yarı hız */
    { gir: function () {
        sifirla('saat'); sayilar = true; v = .5; yerles(); var self = this, mesgul = false;
        S.de('Roketteki saati tam yarı hızda işlet.', 'Yerdeki 10 kez tıklarken o 5 kez tıklasın. Roketin süratini ayarla.');
        topuz = S.topuz({ ad: 'Roketin sürati', k: .5 / .97, ink: INK, ok: INK, ray: SOLUK, adim: .02, yer: function () { return G.ray(); }, deg: function (k) { if (kos) return; v = Math.max(.02, k * .97); t = 0; park = true; S.dugme('Kalkış', at); } }); S.dugme('Kalkış', at);
        function at() {
          S.dugme(null); topuz.tut.goster(false); if (v > .848 && v < .882) v = Math.sqrt(3) / 2; t = 0; kos = mesgul = true; park = false;
          bitince = function () {
            var c = tik(v); if (Math.abs(v - Math.sqrt(3) / 2) < .001) { self.ileri = null; S.de('Oldu: 10’a 5! Roketin sürati ışığınkinin yüzde 87’si.', 'Işığın yarı süratinde bile fark azıcık. Günlük hayatta bu yüzden hiç fark etmeyiz.'); S.devam(); return; }
            S.de('Yerdeki 10, roketteki ' + c + ' kez tıkladı.', v < .86 ? 'Yarıya inmesi için roket daha hızlı gitmeli.' : 'Bu kez fazla yavaşladı. Süratini biraz azalt.'); topuz.tut.goster(true); topuz.duzelt(); mesgul = false;
          };
        }
        this.ileri = function () { if (!mesgul) S.yuru(topuz.k, .866 / .97, 800, topuz.koy, at); return true; };
      } },
    /* 4. Adını koy: ikizler */
    { gir: function () {
        sifirla('ikiz'); yerles(); var self = this, bitti = false;
        S.de('İkizler 12 yaşında. Biri en yakın yıldıza gidip dönsün.', 'Roketi yıldıza götür, sonra eve getir.');
        kol = S.tut({ ad: 'Roket', cap: 110, cek: function (x) { koy(S.sinir((x - G.i0) / (G.i1 - G.i0), 0, 1)); }, tus: function (dx, dy) { koy((donus ? 2 - p : p) + (dx - dy) * .08); } }); kol.duzelt = function () { kol.yer(donus ? S.ara(G.i1, G.i0, p - 1) : S.ara(G.i0, G.i1, p), G.iy); }; kol.duzelt();
        function koy(k) { k = S.sinir(k, 0, 1); if (!donus) { p = Math.max(p, k); if (p > .985) { p = 1; donus = true; S.de('Yıldıza vardı. Şimdi eve dön.', 'Sayılar ikizlerin yaşını gösteriyor.'); } } else { p = Math.max(p, 2 - k); if (p > 1.985) { p = 2; tam(); } } kol.duzelt(); }
        function tam() { if (bitti) return; bitti = true; self.ileri = null; kol.goster(false); S.de('Evdeki 22 yaşına girdi, yolcu daha 18 yaşında!', 'Buna zaman genişlemesi denir. Hızlı parçacıklarda ve uçaktaki saatlerde gerçekten ölçüldü.'); S.devam(); }
        this.ileri = function () { if (!bitti) { if (donus) S.yuru(2 - p, 0, 2600, koy); else S.yuru(p, 1, 2600, koy); } return true; };
      } },
    /* 5. Son soru */
    { son: true, gir: function () { sifirla('ic'); S.sutun(true); S.de('Roketteki biri saatinin yavaşladığını fark eder mi?', 'Yanındakiyle konuş. İpucu: Kalbi ve düşünceleri de aynı rokette.'); S.bitir({}); }, cik: function () { S.sutun(false); } }
  ];
  S.ses.dugme();                                                   // saatler tıklar: yerdeki ince, roketteki kalın
  S.kur({ kagit: KAGIT, yazi: AK, altyazi: AK, odak: ISIK, yerles: yerles, ciz: ciz, adimlar: adimlar });
  window.__D = { G: G, tik: tik, v: function () { return v; }, p: function () { return p; } };
})();

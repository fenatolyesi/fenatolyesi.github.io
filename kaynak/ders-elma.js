// başlık: Kırmızı elma yeşil ışıkta ne renk görünür?
(function () {
  'use strict';
  var INK = '#0F0D16', TUT = '#FF7033', AK = '#F6F4FA', KOYU = '#1D1A28';
  var G = {}, sahne = 'elma', isik = [1, 1, 1], hedef = 'beyaz', tahmin = null, kol = null, top = [], sayac = 0, alanlar = [], lamba = 1, lambaH = 1, kagit = null, goz = 0;

  /* Işık ve yüzey: görünen renk = ışığın rengi x yüzeyin geri yansıttığı pay (doğrusal ışıkta) */
  var ISIK = { beyaz: [1, 1, 1], kirmizi: [1, .015, .01], yesil: [.02, .8, .06], mavi: [.03, .09, 1] };
  var RENK = { beyaz: '#FFFFFF', kirmizi: '#F03A3E', yesil: '#35C46A', mavi: '#3F7BFF' };
  var DUVAR = [.5, .46, .8], MASA = [.42, .25, .13], MASA2 = [.3, .17, .08], ELMA = [.74, .012, .016], ELMA2 = [.5, .006, .01], YAPRAK = [.05, .42, .05], SAP = [.16, .08, .03], YUMURTA = [.92, .88, .82], KOMUR = [.016, .016, .018];
  function g8(v) { v = v < 0 ? 0 : v > 1 ? 1 : v; return Math.round(255 * (v <= .0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - .055)); }
  function R(y, k, a) { k = k === undefined ? 1 : k; return 'rgba(' + g8(y[0] * isik[0] * k + .0022) + ',' + g8(y[1] * isik[1] * k + .002) + ',' + g8(y[2] * isik[2] * k + .0032) + ',' + (a === undefined ? 1 : a) + ')'; }

  function elma(g, x, y, r, k, sabit) {                           // sabit: ışıktan bağımsız tek renk (bayraktaki resim)
    var c = function (n, m) { return sabit ? (n === YAPRAK ? sabit[1] : n === SAP ? sabit[2] : sabit[0]) : R(n, m); };
    g.lineJoin = g.lineCap = 'round'; var w = Math.max(2.4, r * .04);
    g.beginPath(); g.moveTo(x, y - r * .7); g.bezierCurveTo(x + r * .34, y - r * 1.06, x + r * 1.12, y - r * .86, x + r * 1.08, y - r * .06); g.bezierCurveTo(x + r * 1.05, y + r * .62, x + r * .58, y + r * 1.06, x + r * .24, y + r * .98); g.quadraticCurveTo(x, y + r * .9, x - r * .24, y + r * .98); g.bezierCurveTo(x - r * .58, y + r * 1.06, x - r * 1.05, y + r * .62, x - r * 1.08, y - r * .06); g.bezierCurveTo(x - r * 1.12, y - r * .86, x - r * .34, y - r * 1.06, x, y - r * .7); g.closePath();
    if (sabit) g.fillStyle = sabit[0]; else { var h = g.createRadialGradient(x - r * .2, y - r * .7, r * .1, x, y, r * 1.35); h.addColorStop(0, R(ELMA, 1.15)); h.addColorStop(.55, R(ELMA, .82)); h.addColorStop(1, R(ELMA2, .42)); g.fillStyle = h; } g.fill(); g.strokeStyle = INK; g.lineWidth = w; g.stroke();
    g.beginPath(); g.moveTo(x, y - r * .66); g.quadraticCurveTo(x + r * .02, y - r * .98, x + r * .13, y - r * 1.2); g.strokeStyle = INK; g.lineWidth = r * .15; g.stroke(); g.strokeStyle = c(SAP, 1.2); g.lineWidth = r * .08; g.stroke();
    g.beginPath(); g.moveTo(x + r * .1, y - r * .98); g.bezierCurveTo(x + r * .3, y - r * 1.42, x + r * .78, y - r * 1.36, x + r * .92, y - r * 1.2); g.bezierCurveTo(x + r * .76, y - r * .9, x + r * .36, y - r * .8, x + r * .1, y - r * .98); g.closePath(); g.fillStyle = c(YAPRAK, 1.25); g.fill(); g.strokeStyle = INK; g.lineWidth = w; g.stroke();
    if (!sabit) { g.save(); g.translate(x - r * .44, y - r * .46); g.rotate(-.6); g.beginPath(); g.ellipse(0, 0, r * .2, r * .1, 0, 0, 7); g.fillStyle = R([1, 1, 1], .55, .5 * k); g.fill(); g.restore(); }
  }
  function yumurta(g, x, y, r) { g.beginPath(); g.moveTo(x, y - r * 1.2); g.bezierCurveTo(x + r * .78, y - r * 1.2, x + r * .98, y - r * .1, x + r * .9, y + r * .3); g.bezierCurveTo(x + r * .8, y + r * 1.1, x - r * .8, y + r * 1.1, x - r * .9, y + r * .3); g.bezierCurveTo(x - r * .98, y - r * .1, x - r * .78, y - r * 1.2, x, y - r * 1.2); g.closePath(); var h = g.createRadialGradient(x - r * .2, y - r * .8, r * .1, x, y, r * 1.5); h.addColorStop(0, R(YUMURTA, 1.05)); h.addColorStop(.6, R(YUMURTA, .8)); h.addColorStop(1, R(YUMURTA, .4)); g.fillStyle = h; g.fill(); g.strokeStyle = INK; g.lineWidth = Math.max(2.4, r * .04); g.stroke(); }
  function komur(g, x, y, r) { var n = [[-.9, .5], [-.98, -.1], [-.6, -.62], [-.05, -.86], [.56, -.7], [.98, -.18], [.92, .46], [.5, .92], [-.44, .92]]; g.beginPath(); n.forEach(function (p, i) { g[i ? 'lineTo' : 'moveTo'](x + p[0] * r, y + p[1] * r); }); g.closePath(); g.fillStyle = R(KOMUR, 1); g.fill(); g.strokeStyle = INK; g.lineWidth = Math.max(2.4, r * .04); g.lineJoin = 'round'; g.stroke(); g.strokeStyle = R([.06, .06, .07], 1); g.lineWidth = Math.max(2, r * .035); [[[-.6, -.62], [-.2, -.1], [-.44, .92]], [[-.2, -.1], [.56, -.7]], [[-.2, -.1], [.92, .46]]].forEach(function (l) { g.beginPath(); l.forEach(function (p, i) { g[i ? 'lineTo' : 'moveTo'](x + p[0] * r, y + p[1] * r); }); g.stroke(); }); }

  /* ---- ışık taneleri: lambadan çıkar, cisme varır; cismin geri yolladığı renk göze gider, ötekiler yutulur ---- */
  function hangi() { return sahne === 'uc' ? ['yumurta', 'elma', 'komur'][G.neyin] : 'elma'; }
  function yansir(n) { var h = hangi(); return h === 'yumurta' || (h === 'elma' && n === 'kirmizi'); }
  function yagdir(dt) {
    sayac -= dt; if (sayac > 0) return; sayac = .16; var s = ['kirmizi', 'yesil', 'mavi'].filter(function (k, i) { return ISIK[hedef][i] > .3; }); G.sira = (G.sira || 0) + 1; var n = s[G.sira % s.length], c = G.cisim(), a = ((G.sira * 37) % 21 - 10) / 10;
    top.push({ n: n, x: G.lx() + a * G.r * .16, y: G.ly + G.r * .1, hx: c[0] + a * c[2] * .62, hy: c[1] - c[2] * (.62 - Math.abs(a) * .3), d: 0, geri: yansir(n), s: 1 });
  }
  function taneler(g, dt) {
    var hiz = Math.max(260, S.h * .62) * dt; top = top.filter(function (t) { return t.s > .03; });
    top.forEach(function (t) {
      var x0 = t.d < 2 ? t.x : t.hx, y0 = t.d < 2 ? t.y : t.hy, X = t.d < 2 ? t.hx : G.ex, Y = t.d < 2 ? t.hy : G.ey, L = Math.hypot(X - x0, Y - y0); t.p = (t.p || 0) + hiz; if (t.d === 1) { t.s -= dt * 5; t.p = 0; }
      if (t.d === 0 && t.p >= L) { t.p = 0; t.d = t.geri ? 2 : 1; } else if (t.d === 2 && t.p >= L) { t.s = 0; goz = 1; G.gozR = t.n; }
      var k = t.d === 1 ? 1 : Math.min(1, t.p / L), x = S.ara(x0, X, k), y = S.ara(y0, Y, k), ux = (X - x0) / L, uy = (Y - y0) / L, b = G.r * .11; if (t.d === 1) { x = t.hx; y = t.hy; }
      g.globalAlpha = t.s; g.strokeStyle = INK; g.lineCap = 'round'; g.lineWidth = Math.max(8, G.r * .1); g.beginPath(); g.moveTo(x - ux * b, y - uy * b); g.lineTo(x + ux * b, y + uy * b); g.stroke(); g.strokeStyle = RENK[t.n]; g.lineWidth = Math.max(5, G.r * .062); g.stroke(); g.globalAlpha = 1;
    });
  }
  function gozCiz(g) { var x = G.ex, y = G.ey, r = G.r * .3; goz = Math.max(0, goz - .03); g.beginPath(); g.moveTo(x - r * 1.3, y); g.quadraticCurveTo(x, y - r * 1.35, x + r * 1.3, y); g.quadraticCurveTo(x, y + r * 1.35, x - r * 1.3, y); g.closePath(); g.fillStyle = AK; g.fill(); g.strokeStyle = INK; g.lineWidth = Math.max(3, r * .13); g.stroke(); S.daire(g, x - r * .1, y, r * .5, '#6A5A8C', INK, Math.max(2.5, r * .1)); S.daire(g, x - r * .1, y, r * .24, goz > .1 ? RENK[G.gozR] : INK); }

  function lambaCiz(g) {
    var x = G.lx(), y = G.ly, r = G.r * .62; g.strokeStyle = INK; g.lineWidth = Math.max(4, r * .09); var ip = S.dik ? S.ust - 22 : -10; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, ip); g.lineTo(x, y - r * .8); if (S.dik) { g.moveTo(x - r * .3, ip); g.lineTo(x + r * .3, ip); } g.stroke();
    var c = 'rgb(' + isik.map(function (v) { return g8(v); }).join(',') + ')'; S.daire(g, x, y + r * .06, r * .34, c, INK, Math.max(3, r * .06)); g.beginPath(); g.moveTo(x - r * .22, y - r * .82); g.lineTo(x + r * .22, y - r * .82); g.lineTo(x + r * .92, y); g.lineTo(x - r * .92, y); g.closePath(); g.fillStyle = '#4B4566'; g.fill(); g.strokeStyle = INK; g.lineWidth = Math.max(3.5, r * .08); g.lineJoin = 'round'; g.stroke();
    if (sahne === 'uc' && kol && kol.acik) { var q = 23 * Math.max(.86, S.b), Y = y - r * .42; S.daire(g, x, Y, q, TUT, INK, 3); g.strokeStyle = INK; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - q * .2, Y - q * .32); g.lineTo(x - q * .52, Y); g.lineTo(x - q * .2, Y + q * .32); g.moveTo(x + q * .2, Y - q * .32); g.lineTo(x + q * .52, Y); g.lineTo(x + q * .2, Y + q * .32); g.stroke(); }
  }
  var arka = document.createElement('canvas'), arkaK = '';          // duvardaki ışık yalnız değişince yeniden çizilir: eski bilgisayarlar için
  function duvar() {
    var x = G.lx() / 2, y = G.ly / 2, W = Math.ceil(S.w / 2), H = Math.ceil(S.h / 2), k = [W, H, Math.round(x), Math.round(G.my)].concat(isik.map(function (v) { return Math.round(v * 250); })).join(); if (k === arkaK) return; arkaK = k; arka.width = W; arka.height = H;
    var c = arka.getContext('2d'), L = Math.max(W, H) * .62, h = c.createRadialGradient(x, y + G.r * .3, G.r * .1, x, y + G.r * .3, L); [[0, .8, 1], [.12, .62, 1], [.25, .44, 1], [.38, .28, 1], [.5, .17, .94], [.62, .11, .74], [.75, .08, .45], [.88, .06, .18], [1, .05, 0]].forEach(function (d) { h.addColorStop(d[0], R(DUVAR, d[1], d[2])); });
    c.fillStyle = KOYU; c.fillRect(0, 0, W, H); c.beginPath(); c.rect(0, 0, W, G.my / 2); c.clip(); c.fillStyle = h; c.fillRect(0, 0, W, H);
  }
  function oda(g) {
    duvar(); g.drawImage(arka, 0, 0, S.w, S.h); var x = G.lx();
    var m = g.createLinearGradient(x - G.mw, 0, x + G.mw, 0); [[0, .3], [.5, 1.1], [1, .3]].forEach(function (d) { m.addColorStop(d[0], R(MASA, d[1])); }); g.fillStyle = m; g.beginPath(); g.rect(G.cx - G.mw, G.my, 2 * G.mw, G.r * .3); g.fill(); g.strokeStyle = INK; g.lineWidth = Math.max(3.5, G.r * .035); g.stroke(); g.fillStyle = R(MASA2, .28); [-1, 1].forEach(function (s) { g.beginPath(); g.rect(G.cx + s * G.mw * .8 - G.r * .1, G.my + G.r * .3, G.r * .2, S.h); g.fill(); g.stroke(); });
  }
  /* ---- gizli yazı: kâğıt, sıcak renk karalama ve mavi-yeşil mürekkep. Renkler çarpılarak karışır, sonra ışıkla çarpılır ---- */
  function kagitYap() {
    var w = Math.round(G.kw), h = Math.round(G.kh); if (kagit && kagit.width === w && kagit.height === h) return; kagit = document.createElement('canvas'); kagit.width = w; kagit.height = h; var k = kagit.getContext('2d'), r = S.rasgele(77), i;
    k.fillStyle = '#FFFFFF'; k.fillRect(0, 0, w, h); k.globalCompositeOperation = 'multiply'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.font = '400 ' + h * .4 + 'px Lexend, sans-serif'; var boy = h * .4 * Math.min(1, w * .82 / k.measureText('MERAK').width);
    k.lineJoin = 'round';
    var t = document.createElement('canvas'); t.width = w; t.height = h; var u = t.getContext('2d'); u.textAlign = 'center'; u.textBaseline = 'middle'; u.lineJoin = 'round'; u.font = '400 ' + boy + 'px Lexend, sans-serif'; u.fillStyle = u.strokeStyle = '#AEEBF1'; u.lineWidth = h * .035; u.fillText('MERAK', w / 2, h * .53); u.strokeText('MERAK', w / 2, h * .53); k.drawImage(t, 0, 0);     // yazı tek kat mürekkep
    var koyu = ['#FF2440', '#FF3C8E', '#FF4D1F', '#FF2F6A'], renk = ['#FF6B6B', '#FFA392', '#FF8DB8', '#FFC95C', '#FF5C84', '#FF9A55'], harf = function (c, x, y, b, a, r1) { k.save(); k.translate(x, y); k.rotate(a); k.font = '400 ' + b + 'px Lexend, sans-serif'; k.fillStyle = k.strokeStyle = r1; k.lineWidth = h * .03; k.fillText(c, 0, 0); k.strokeText(c, 0, 0); k.restore(); }; k.lineCap = 'round';
    ['S', 'O', 'Z', 'N', 'U', 'B', 'D', 'G'].forEach(function (c, i) { harf(c, w * (.09 + i * .117), h * (.53 + .1 * (r() - .5)), boy * (1 + .15 * r()), (r() - .5) * 1.1, koyu[i % 4]); });
    ['T', 'E', 'V', 'L', 'Y', 'R', 'O', 'U', 'S', 'P', 'N', 'Z'].forEach(function (c, i) { harf(c, w * (.09 + (i % 6) * .165), h * (i < 6 ? .2 : .84) + h * .07 * (r() - .5), boy * (.8 + .4 * r()), (r() - .5) * 1.4, i % 3 ? renk[i % 6] : koyu[i % 4]); });
    for (i = 0; i < 260; i++) { k.strokeStyle = i % 4 ? renk[i % 6] : koyu[i % 3]; k.lineWidth = h * (i % 4 ? .014 + .018 * r() : .034 + .02 * r()); var x = w * r(), y = h * r(), a = 6.28 * r(), L = h * (.1 + .18 * r()); k.beginPath(); k.moveTo(x, y); k.quadraticCurveTo(x + Math.cos(a) * L * .6 + (r() - .5) * L, y + Math.sin(a) * L * .6 + (r() - .5) * L, x + Math.cos(a) * L, y + Math.sin(a) * L); k.stroke(); }
  }
  function kagitCiz(g) { kagitYap(); var x = G.kx, y = G.ky; g.fillStyle = INK; g.fillRect(x - 5, y - 5, G.kw + 10, G.kh + 10); g.drawImage(kagit, x, y); g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgb(' + isik.map(function (v) { return g8(v); }).join(',') + ')'; g.fillRect(x, y, G.kw, G.kh); g.restore(); }

  function dugmeler(g) {                                          // dört ışık: üstündeki halka hangisinin açık olduğunu gösterir
    ['beyaz', 'kirmizi', 'yesil', 'mavi'].forEach(function (n, i) { S.daire(g, G.dx(i), G.dy, G.dr, RENK[n], INK, 4); S.yaz(g, 'BKYM'.charAt(i), G.dx(i), G.dy + 1, G.dr * .95, 'center', INK); if (n === hedef) S.daire(g, G.dx(i), G.dy, G.dr + 9, null, TUT, 6); });
  }
  function ciz(g, dt) {
    var k = Math.min(1, dt * 7); for (var i = 0; i < 3; i++) isik[i] += (ISIK[hedef][i] - isik[i]) * k; if (G.bak) G.bak(dt); if (sahne === 'tisort') { tisort(g); return; }
    oda(g); if (sahne === 'yazi') kagitCiz(g); else if (sahne === 'uc') { yumurta(g, G.cx - G.ara, G.my - G.r2, G.r2); elma(g, G.cx, G.my - G.r2, G.r2, 1); komur(g, G.cx + G.ara, G.my - G.r2 * .94, G.r2); } else elma(g, G.cx, G.my - G.r, G.r, 1);
    if (tahmin) S.pankart(g, G.cx - G.r * (S.dik ? 1.32 : 1.5), G.my - 2, G.pan, function (g, x, y, r) { elma(g, x, y + r * .14, r * .6, 1, SECIM[tahmin]); }, INK, -1);
    lambaCiz(g); if (G.tane) { yagdir(dt); taneler(g, dt); gozCiz(g); } if (G.sec) dugmeler(g);
  }
  function tisort(g) {
    g.fillStyle = '#BFE3F0'; g.fillRect(0, 0, S.w, S.h); var u = S.dik ? Math.min(S.w / 420, (S.h - S.ust - S.altta) / 360) : Math.min(S.w * .56 / 560, S.h / 640), x = S.w * (S.dik ? .5 : .7), y = S.dik ? S.ust + 120 * u : S.h * .46; S.daire(g, S.w * (S.dik ? .82 : .92), S.dik ? S.ust + 26 * u : S.h * .2, 46 * u, '#FFC93C');
    g.fillStyle = '#A9CE7E'; g.fillRect(0, S.h - (S.dik ? S.altta - 6 : S.h * .16), S.w, S.h); g.strokeStyle = '#2A2350'; g.lineWidth = 5 * u; var dx = S.kisa ? S.w * .45 : -10; if (S.kisa) { g.fillStyle = '#C98B4B'; g.beginPath(); g.rect(dx - 9 * u, y - 52 * u, 18 * u, S.h * .9 - y + 52 * u); g.fill(); g.stroke(); } g.beginPath(); g.moveTo(dx, y - 30 * u); g.quadraticCurveTo(x, y - 24 * u, S.w + 10, y - 58 * u); g.stroke();
    [[-1, '#F7F7FA', '#2A2350'], [1, '#1C1A24', '#2A2350']].forEach(function (t) { var X = x + t[0] * (S.dik ? 98 : 128) * u, Y = y - 38 * u, q = (S.dik ? .82 : 1.12) * u, a = S.az ? 0 : Math.sin(S.t * 1.2 + t[0]) * .02; g.save(); g.translate(X, Y); g.rotate(a); g.scale(q, q); g.beginPath(); g.moveTo(-34, 0); g.lineTo(-92, 34); g.lineTo(-70, 78); g.lineTo(-50, 68); g.lineTo(-52, 190); g.lineTo(52, 190); g.lineTo(50, 68); g.lineTo(70, 78); g.lineTo(92, 34); g.lineTo(34, 0); g.quadraticCurveTo(0, 30, -34, 0); g.closePath(); g.fillStyle = t[1]; g.fill(); g.strokeStyle = t[2]; g.lineWidth = 6; g.lineJoin = 'round'; g.stroke(); g.fillStyle = '#C98B4B'; [-34, 34].forEach(function (k) { g.beginPath(); g.rect(k - 5, -16, 10, 30); g.fill(); g.lineWidth = 3.5; g.stroke(); }); g.restore(); });
  }
  var SECIM = { kirmizi: ['#D8202A', '#3F9A3F', '#5A3A22'], yesil: ['#3FA34D', '#2F7F3A', '#5A3A22'], siyah: ['#17151D', '#17151D', '#17151D'] };
  function silu(n) { return function (g, x, y, r) { S.daire(g, x, y, r * .78, '#FFFFFF'); elma(g, x, y + r * .1, r * .42, 1, SECIM[n]); }; }

  function yerles() {
    var ust = S.dik ? S.ust + 4 : 0, alt = S.h - (S.dik ? S.altta : 26), H = alt - ust, sc = G.sec ? 86 * Math.max(.86, S.b) : 0; G.cx = S.w * (S.dik ? (G.tane && sahne !== 'uc' ? .44 : .5) : .68);
    G.r = S.dik ? Math.min(S.w * .19, (H - sc) * .17) : Math.min(S.w * .1, S.h * .165); G.my = S.dik ? alt - sc - G.r * .8 : S.h - sc - S.h * (sc ? .12 : .17); G.mw = S.dik ? S.w * .46 : Math.min(S.w * .25, S.h * .52); G.ly = S.dik ? ust + G.r * .56 : S.h * .16; G.pan = G.r * 1.5;
    G.r2 = G.r * .66; G.ara = G.r2 * 2.75; if (sahne === 'uc') G.mw = Math.max(G.mw * (S.dik ? 1 : .9), G.ara * 1.45); G.lx = function () { return sahne === 'uc' ? S.ara(G.cx - G.ara, G.cx + G.ara, lamba) : G.cx; }; G.cisim = function () { return sahne === 'uc' ? [G.cx + (G.neyin - 1) * G.ara, G.my - G.r2, G.r2] : [G.cx, G.my - G.r, G.r]; };
    G.ex = S.dik ? S.w - G.r * .52 : Math.min(S.w - G.r * .7, G.cx + G.mw + G.r * .5); G.ey = sahne === 'uc' && S.dik ? G.ly + G.r * 1.6 : S.ara(G.ly, G.my, .42);
    G.dr = 21 * Math.max(.9, S.b); G.dy = S.dik ? alt - G.dr - 12 : S.h - 26 - G.dr; G.dx = function (i) { return G.cx + (i - 1.5) * G.dr * 3.3; };
    G.kw = S.dik ? S.w * .86 : Math.min(S.w * .46, S.h * .86); G.kh = G.kw * .5; G.kx = G.cx - G.kw / 2; G.ky = G.my - G.kh - 4;
    if (kol) kol.duzelt(); alanlar.forEach(function (a, i) { a.yer(G.dx(i) - G.dr * 1.5, G.dy - G.dr * 1.5, G.dr * 3, G.dr * 3); });
  }
  function secici(is) {
    G.sec = true; var N = ['beyaz', 'kirmizi', 'yesil', 'mavi'], ADL = ['Beyaz ışık', 'Kırmızı ışık', 'Yeşil ışık', 'Mavi ışık']; yerles();
    alanlar = N.map(function (n, i) { return S.sec(ADL[i], function () { koy(n); }); }); yerles();
    function koy(n) { if (n === hedef) return; hedef = n; top = top.filter(function (t) { return t.d === 2; }); is(n); } G.koy = koy;
  }
  function sifirla(s) { sahne = s; hedef = 'beyaz'; isik = [1, 1, 1]; tahmin = null; kol = null; alanlar = []; top = []; G.sec = false; G.tane = false; G.bak = null; G.koy = null; yerles(); }

  var adimlar = [
    /* 1. Tahmin et */
    { gir: function () {
        sifirla('elma'); var self = this;
        S.de('Odadaki ışığı yeşile çevirirsek kırmızı elma ne renk görünür?', 'Bir elmaya dokun.');
        S.resimli([['kirmizi', 'Kırmızı', silu('kirmizi')], ['yesil', 'Yeşil', silu('yesil')], ['siyah', 'Siyah', silu('siyah')]], function (k) { tahmin = k; S.de('Bayraktaki elma senin tahminin.'); S.dugme('Işığı yeşil yap', at); });
        function at() { self.ileri = null; S.dugme(null); hedef = 'yesil'; S.sonra(1500, function () { S.de(tahmin === 'siyah' ? 'Bildin: Neredeyse simsiyah.' : 'Neredeyse simsiyah göründü!', 'Yaprağı ise hâlâ yeşil.'); S.devam(); }); }
        this.ileri = function () { S.resimsil(); at(); };
      } },
    /* 2. Dene: göze hangi ışık ulaşıyor? */
    { gir: function () {
        sifirla('elma'); G.tane = true; yerles(); var self = this, den = { beyaz: 1 }, n = 1, bitti = false;
        S.de('Beyaz ışıkta kırmızı, yeşil ve mavi ışık birlikte bulunur.', 'Lambanın rengini değiştir. Elmadan göze ne ulaşıyor?');
        secici(function (k) { if (!den[k]) { den[k] = 1; n++; } var g1 = k === 'kirmizi' ? 'Kırmızı ışık elmadan dönüp göze ulaştı.' : k === 'beyaz' ? 'Üçü de geldi, göze yalnız kırmızı ulaştı.' : (k === 'yesil' ? 'Yeşil' : 'Mavi') + ' ışığı elma yuttu, göze hiçbir şey ulaşmadı.'; if (!bitti) S.de(g1, n < 4 ? 'Öteki renkleri de dene.' : ''); if (n === 4) tam(); });
        function tam() { if (bitti) return; bitti = true; self.ileri = null; S.sonra(3200, function () { S.de('Elma yalnız kırmızı ışığı geri yolluyor, ötekileri yutuyor.', 'Yeşil ışıkta geri yollayacak kırmızı yoktu, o yüzden siyah kaldı.'); S.devam(); }); }
        this.ileri = function () { var s = ['kirmizi', 'yesil', 'mavi'].filter(function (k) { return !den[k]; })[0]; if (s) G.koy(s); return true; };
      } },
    /* 3. Görev: gizli yazı */
    { gir: function () {
        sifirla('yazi'); var self = this, sure = 0;
        S.de('Bu karalamanın altında gizli bir sözcük var. Hangi ışık onu gösterir?', 'Lambanın rengini değiştir.');
        secici(function (k) { if (k !== 'kirmizi') S.de(k === 'beyaz' ? 'Beyaz ışıkta her şey üst üste.' : 'Karalama ' + (k === 'yesil' ? 'yeşil' : 'mavi') + ' ışıkta daha da belirgin.', 'Karalama hangi renklerden yapılmış?'); });
        G.bak = function (dt) { sure = hedef === 'kirmizi' ? sure + dt : 0; if (sure < .9) return; G.bak = null; self.ileri = null; S.de('Buldun! Kırmızı ışıkta kâğıt da karalama da kırmızı göründü.', 'Yazının mürekkebi kırmızıyı yutuyor, bu yüzden koyu kaldı.'); S.devam(); };
        this.ileri = function () { G.koy('kirmizi'); return true; };
      } },
    /* 4. Adını koy: yansıtmak, soğurmak */
    { gir: function () {
        sifirla('uc'); G.tane = true; G.neyin = 0; lamba = 0; yerles(); var self = this, gor = {}, bitti = false, son = -1;
        S.de('Lambayı üç cismin üstünde gezdir.', 'Hangisi hangi ışığı geri yolluyor?');
        kol = S.tut({ ad: 'Lamba', cap: 92, cek: function (x) { koy((x - G.cx + G.ara) / (2 * G.ara)); }, birak: function () { lamba = G.neyin / 2; kol.duzelt(); }, tus: function (dx, dy) { koy((G.neyin + (dx - dy)) / 2); } });
        kol.duzelt = function () { kol.yer(G.lx(), G.ly - G.r * .26); }; kol.duzelt();
        var ANLAT = ['Yumurta üç rengi de geri yolluyor: Beyaz görünüyor.', 'Elma yalnız kırmızıyı geri yolluyor: Kırmızı görünüyor.', 'Kömür hiçbirini geri yollamıyor: Siyah görünüyor.'];
        function koy(k) { lamba = S.sinir(k, 0, 1); kol.duzelt(); var n = Math.round(lamba * 2); if (n !== G.neyin) { G.neyin = n; top = top.filter(function (t) { return t.d === 2; }); } }
        G.bak = function (dt) { if (G.neyin === son) { G.sure += dt; if (G.sure > 1.2 && !gor[son]) { gor[son] = 1; if (!bitti) S.de(ANLAT[son], gor[0] && gor[1] && gor[2] ? '' : 'Lambayı ötekilere de götür.'); if (gor[0] && gor[1] && gor[2] && !bitti) { bitti = true; self.ileri = null; S.sonra(3000, function () { S.de('Işığın geri dönmesine yansıma, yutulmasına soğurulma denir.', 'Bir cismi, yansıttığı ışığın renginde görürüz.'); S.devam(); }); } } } else { son = G.neyin; G.sure = 0; } };
        this.ileri = function () { if (!bitti) S.yuru(lamba, !gor[1] ? .5 : !gor[2] ? 1 : 0, 700, koy); return true; };
      } },
    /* 5. Son soru */
    { son: true, gir: function () {
        sifirla('tisort'); S.yaziRengi('#1E2A4F', '#1E2A4F');
        S.de('Siyah tişört güneşte neden beyazdan daha çok ısınır?', 'Yanındakiyle konuş. İpucu: Yutulan ışık nereye gidiyor?');
        S.bitir({ devam: [{ ad: 'Fenerleri karıştır', baslik: 'PhET: Renkli Görme', phet: 'https://phet.colorado.edu/sims/html/color-vision/latest/color-vision_tr.html?screens=2' }] });
      }, cik: function () { S.yaziRengi(AK, AK); } }
  ];
  S.kur({ sutun: true, kagit: KOYU, yazi: AK, altyazi: AK, odak: '#FFD25E', yerles: yerles, ciz: ciz, adimlar: adimlar });
  window.__D = { G: G, R: R, isik: function () { return isik; }, ELMA: ELMA, YAPRAK: YAPRAK };
})();

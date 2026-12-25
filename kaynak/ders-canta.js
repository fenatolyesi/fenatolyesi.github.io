// başlık: Aynı çanta Ay’da neden daha hafif?
// araç
(function () {
  'use strict';
  var KAGIT = '#243B6B', YAZI = '#F4F7FF', INK = '#14213F', TUT = '#FF7033', BEYAZ = '#FFFFFF', DEMIR = '#C6CFE4', DEMIR2 = '#8D99BC', METAL = '#EDF0F6', METAL2 = '#9AA3B8', IGNE = '#2F5AA8', CANTA = '#D93A74', CANTA2 = '#A6285A', CANTA3 = '#F1729F', SARI = '#FFD25E', CUBUK = '#8FD0C4';
  var DUNYA = { dunya: ['Dünya', 1, INK], ay: ['Ay', .165, YAZI], mars: ['Mars', .38, INK], jupiter: ['Jüpiter', 2.53, INK] };
  var KITAP = ['#2E8B7A', '#3E6FD0', '#C2415B', '#F2C14E', '#7A57C9', '#4F9C4B', '#D98BB0', '#5BA7DC'];
  var G = {}, P = [], sahne = 'yay', liste = ['dunya'], yaylar = {}, C = null, tahmin = null, bayrak = null, teraziler = {}, ucan = [], pankart = null, isikli = 1;

  /* ---- Sarmal yay: yay dersindeki çizim ---- */
  function yayCiz(g, x, y0, y1, R, n, w) {
    var uc = Math.min(R * .6, (y1 - y0) * .12), a = y0 + uc, b = y1 - uc, p = (b - a) / n, e = Math.min(R * .32, p * .46), i, k, on = [], ar = [];
    function N(t) { return [x - R * Math.cos(t), a + p * t / 6.28318530718 + e * Math.sin(t)]; }
    for (i = 0; i < n; i++) { var o = [], r = []; for (k = 0; k <= 10; k++) { o.push(N(6.28318530718 * i + Math.PI * k / 10)); r.push(N(6.28318530718 * i + Math.PI * (1 + k / 10))); } on.push(o); ar.push(r); }
    function cek(L, renk, kal) { g.strokeStyle = renk; g.lineWidth = kal; g.beginPath(); L.forEach(function (l) { l.forEach(function (q, j) { g[j ? 'lineTo' : 'moveTo'](q[0], q[1]); }); }); g.stroke(); }
    g.lineCap = g.lineJoin = 'round'; var c = Math.max(3.2, w * .62), uclar = [[[x, y0], [x, y0 + uc * .3], [x - R, a]], [[x - R, b], [x, y1 - uc * .3], [x, y1]]];
    cek(ar, INK, w + c); cek(ar, METAL2, w); cek(uclar, INK, w + c); cek(uclar, METAL2, w); cek(on, INK, w + c); cek(on, METAL, w);
  }

  /* ---- çanta: (x, y) sapının tepesi, b boyu ---- */
  function cantaCiz(g, x, y, b, a) {
    var w = Math.max(2.8, b * .038); g.save(); g.translate(x, y); g.rotate(a || 0); g.lineCap = g.lineJoin = 'round';
    [[b * .075 + w * 1.7, INK], [b * .075, CANTA2]].forEach(function (c) { g.strokeStyle = c[1]; g.lineWidth = c[0]; g.beginPath(); g.moveTo(-b * .13, b * .2); g.bezierCurveTo(-b * .13, b * .0, b * .13, b * .0, b * .13, b * .2); g.stroke(); });
    S.kart(g, -b * .5, b * .56, b * .22, b * .38, b * .08, CANTA2, INK, w); S.kart(g, b * .28, b * .56, b * .22, b * .38, b * .08, CANTA2, INK, w);
    S.kart(g, -b * .39, b * .14, b * .78, b * .86, b * .27, CANTA, INK, w);
    g.strokeStyle = CANTA2; g.lineWidth = b * .045; g.beginPath(); g.moveTo(-b * .29, b * .5); g.bezierCurveTo(-b * .27, b * .25, b * .27, b * .25, b * .29, b * .5); g.stroke(); S.kart(g, b * .2, b * .43, b * .06, b * .13, b * .03, SARI, INK, w * .7);
    S.kart(g, -b * .29, b * .57, b * .58, b * .35, b * .09, CANTA3, INK, w * .9); g.strokeStyle = CANTA2; g.lineWidth = b * .03; g.beginPath(); g.moveTo(-b * .2, b * .64); g.lineTo(b * .2, b * .64); g.stroke();
    var L = []; for (var i = 0; i < 10; i++) { var r = i % 2 ? .045 : .1, t = -Math.PI / 2 + i * Math.PI / 5; L.push([Math.cos(t) * b * r, b * .785 + Math.sin(t) * b * r]); } S.sekil(g, L, SARI, INK, w * .65); g.restore();
  }

  /* ---- dört dünya ---- */
  function tepe(g, p, y, c, renk) { g.beginPath(); g.moveTo(p.x, p.y + p.h); g.lineTo(p.x, y + c[0]); g.bezierCurveTo(p.x + p.w * .3, y + c[1], p.x + p.w * .62, y + c[2], p.x + p.w, y + c[3]); g.lineTo(p.x + p.w, p.y + p.h); g.closePath(); g.fillStyle = renk; g.fill(); }
  function yildizlar(g, p, n, renk) { var r = S.rasgele(p.ad.length * 77 + 5); for (var i = 0; i < n; i++) S.daire(g, p.x + r() * p.w, p.y + r() * p.h, .8 + r() * 1.3, renk); }
  function zemin(g, p) {
    var X = function (k) { return p.x + p.w * k; }, y = G.yer, u = Math.min(p.h * .1, p.w * .16), i;
    if (p.ad === 'dunya') {
      g.fillStyle = '#BCE2F4'; g.fillRect(p.x, p.y, p.w, p.h); [[.8, .2, 1], [.3, .33, .7]].forEach(function (b) { var bx = X(b[0]), by = p.y + p.h * b[1], q = u * .42 * b[2]; [[-1.2, .15, .7], [-.3, -.3, 1], [.75, -.02, .82], [0, .3, .8], [1.4, .3, .5]].forEach(function (k) { S.daire(g, bx + k[0] * q, by + k[1] * q, k[2] * q, '#F2FAFD'); }); });
      tepe(g, p, y, [-u * .5, -u * 1.5, -u * .1, -u * .9], '#9CCF88'); tepe(g, p, y, [0, 0, -u * .1, 0], '#79B665');
      var ax = X(.9), ay = y - u * .05; S.kart(g, ax - u * .1, ay - u * .9, u * .2, u * .95, 2, '#8A5F3C'); [[0, -1.35, .52], [-.38, -1.05, .38], [.38, -1.05, .38]].forEach(function (k) { S.daire(g, ax + k[0] * u, ay + k[1] * u, k[2] * u, '#4F8F55'); });
    } else if (p.ad === 'ay') {
      g.fillStyle = '#0D1430'; g.fillRect(p.x, p.y, p.w, p.h); yildizlar(g, p, Math.round(p.w * p.h / 5200), '#AEB9E2');
      var dx = X(sahne === 'yay' ? .85 : .84), dy = sahne === 'yay' ? y - u * 1.35 : p.y + p.h * (sahne === 'terazi' ? .15 : .27), R = u * .72; g.save(); g.beginPath(); g.arc(dx, dy, R, 0, 7); g.clip(); g.fillStyle = '#3E8FD0'; g.fillRect(dx - R, dy - R, 2 * R, 2 * R); S.oval(g, dx - R * .3, dy - R * .3, R * .5, R * .34, .5, '#8CCB9B'); S.oval(g, dx + R * .45, dy + R * .3, R * .36, R * .5, -.3, '#8CCB9B'); S.oval(g, dx - R * .1, dy + R * .75, R * .7, R * .16, 0, '#F2FAFD'); S.daire(g, dx + R * .95, dy + R * .3, R * 1.05, 'rgba(13,20,48,.72)'); g.restore();
      tepe(g, p, y, [-u * .2, -u * .7, u * .1, -u * .35], '#AEB4C6'); tepe(g, p, y, [0, u * .05, -u * .06, 0], '#CDD1DD'); [[.12, .3, .5], [.52, .62, .72], [.88, .28, .42], [.3, .82, .3]].forEach(function (k) { S.oval(g, X(k[0]), y + (p.y + p.h - y) * k[1], u * k[2], u * k[2] * .27, 0, '#AEB4C6'); });
    } else if (p.ad === 'mars') {
      g.fillStyle = '#F0D3AD'; g.fillRect(p.x, p.y, p.w, p.h); S.daire(g, X(.82), p.y + p.h * .2, u * .24, '#FFF6E2'); g.beginPath(); g.moveTo(X(.3), y); g.lineTo(X(.62), y - u * 1.45); g.lineTo(X(.74), y - u * 1.45); g.lineTo(X(1.14), y); g.closePath(); g.fillStyle = '#D29A79'; g.fill();
      tepe(g, p, y, [-u * .45, -u * .15, -u * .75, -u * .2], '#C06A52'); tepe(g, p, y, [0, u * .06, -u * .08, 0], '#A84C3A'); [[.1, .45, .3], [.6, .7, .24], [.9, .4, .36]].forEach(function (k) { var kx = X(k[0]), ky = y + (p.y + p.h - y) * k[1], r = u * k[2]; S.sekil(g, [[kx - r, ky], [kx - r * .6, ky - r * .8], [kx + r * .3, ky - r], [kx + r, ky - r * .3], [kx + r * .9, ky]], '#7C3427'); });
    } else {
      [['#F3E4CB', -.03, .17], ['#DDB891', .16, .27], ['#F3E4CB', .26, .36], ['#C48E68', .35, .49], ['#EBD2B0', .48, .6], ['#D5A67F', .59, .7], ['#F3E4CB', .69, .8], ['#C99873', .79, 1.01]].forEach(function (b, j) { g.fillStyle = b[0]; g.beginPath(); g.moveTo(p.x, p.y + p.h * b[1]); for (i = 0; i <= 24; i++) { var t = S.az ? 0 : S.t * .25; g.lineTo(p.x + p.w * i / 24, p.y + p.h * b[1] + Math.sin(i * .8 + j * 2 + t) * p.h * .011); } g.lineTo(p.x + p.w, p.y + p.h * b[2] + 3); g.lineTo(p.x, p.y + p.h * b[2] + 3); g.closePath(); g.fill(); });
      S.oval(g, X(.86), p.y + p.h * .425, u * 1.25, u * .56, 0, '#A9533F'); S.oval(g, X(.86), p.y + p.h * .425, u * .8, u * .33, 0, '#C06A52');
      // Jüpiter’de basılacak yer yok: hayalî bir yüzen platform
      var x0 = X(.05), en = p.w * .9, k = u * .3, w = Math.max(3, G.b * .038); for (i = 0; i < 4; i++) S.oval(g, x0 + en * (.13 + i * .247), y + k * 1.5, en * .09, k * .95, 0, '#5B7FC4', INK, w); S.kart(g, x0, y, en, k * 1.15, k * .4, DEMIR, INK, w);
    }
  }
  function cerceve(g, p, ic) {
    var r = Math.min(24, p.w * .09); g.save(); S.kartYolu(g, p.x, p.y, p.w, p.h, r); g.clip(); zemin(g, p); ic(g, p); g.restore(); S.kart(g, p.x, p.y, p.w, p.h, r, null, INK, Math.max(3.5, 5 * S.b));
    var tek = P.length === 1, b = Math.max(16, Math.min(24 * Math.max(1, S.b), p.w * (tek ? .05 : .09))); S.yaz(g, DUNYA[p.ad][0], tek ? p.x + p.w - b * .9 : p.x + b * .8, p.y + b * 1.25, b, tek ? 'right' : 'left', DUNYA[p.ad][2]);
  }

  /* ---- yaylı askı ---- */
  function cz(p) { return p.ad === 'ay' ? '#B9C4E8' : INK; }
  function kanca(p) { return G.y0 + yaylar[p.ad].x * G.E + G.b * .14; }        // çantanın asıldığı yer
  function hareket(dt) {
    P.forEach(function (p) {
      var y = yaylar[p.ad]; if (!y) return; var n = Math.max(1, Math.ceil(dt / .004)), h = dt / n, gr = DUNYA[p.ad][1], dolu = y.yuk, w2 = dolu ? 66 : 420, c = dolu ? 3.2 : 17; y.l += ((dolu ? gr : 0) - y.l) * Math.min(1, dt * (gr > 1 ? 4 : 11)); var en = (G.yer - G.y0 - G.b * 1.16) / G.E;
      while (n--) { y.v += (w2 * (y.l - y.x) - c * y.v) * h; y.x += y.v * h; if (dolu && y.x > en) { y.x = en; y.v *= -.2; } } y.x = Math.max(-.04, y.x);
    });
  }
  function askiCiz(g, p) {
    var y = yaylar[p.ad], b = G.b, w = Math.max(2.8, b * .038), px = p.x + p.cx, rx = px - G.cw / 2, X = p.x + p.yx, d = G.cok * G.E, ust = G.y0 - b * .2;
    S.kart(g, px - b * .36, G.yer - b * .12, b * .72, b * .15, b * .05, DEMIR2, INK, w); S.kart(g, px - b * .06, G.a, b * .12, G.yer - G.a - b * .1, 2, DEMIR, INK, w); S.kart(g, px - b * .15, G.a - b * .08, X - px + b * .3, b * .14, b * .07, DEMIR, INK, w);
    S.kart(g, rx, ust, G.cw, d + b * .4, b * .07, BEYAZ); if (y.iz !== null) { g.fillStyle = CUBUK; g.fillRect(rx, G.y0, G.cw, Math.max(0, y.iz * y.izk * G.E)); }
    g.strokeStyle = INK; g.lineCap = 'round'; g.lineWidth = w * .85; g.beginPath(); g.moveTo(rx + G.cw * .3, G.y0); g.lineTo(rx + G.cw, G.y0); g.stroke(); if (y.iz !== null) { g.beginPath(); g.moveTo(rx, G.y0 + y.iz * y.izk * G.E); g.lineTo(rx + G.cw, G.y0 + y.iz * y.izk * G.E); g.stroke(); }
    if (p.ad === 'jupiter') { g.setLineDash([3, 7]); g.beginPath(); g.moveTo(rx, G.y0 + G.E); g.lineTo(rx + G.cw, G.y0 + G.E); g.stroke(); g.setLineDash([]); S.yaz(g, 'Dünya', rx - b * .1, G.y0 + G.E, Math.max(15, b * .2), 'right', INK); }
    S.kart(g, rx, ust, G.cw, d + b * .4, b * .07, null, INK, w);
    var yy = G.y0 + y.x * G.E; yayCiz(g, X, G.a + b * .04, yy, b * .17, 8, Math.max(2.2, b * .034)); g.strokeStyle = cz(p); g.lineWidth = w * 1.9; g.beginPath(); g.moveTo(X, yy); g.lineTo(rx + G.cw + b * .12, yy); g.stroke(); g.strokeStyle = IGNE; g.lineWidth = w * .8; g.stroke(); S.sekil(g, [[rx + G.cw - b * .05, yy], [rx + G.cw + b * .15, yy - b * .07], [rx + G.cw + b * .15, yy + b * .07]], IGNE, cz(p), w * .7);
    g.strokeStyle = cz(p); g.lineWidth = w * 1.1; g.beginPath(); g.moveTo(X, yy); g.lineTo(X, yy + b * .08); g.arc(X, yy + b * .13, b * .05, -Math.PI / 2, Math.PI * .75); g.stroke();
  }

  /* ---- elde taşınan çanta: bırakılınca çengele takılır ya da oranın çekimiyle yere düşer ---- */
  function cantaKoy(ad) { C = { yer: 'asili', ad: ad, x: 0, y: 0, a: 0, va: 0, vx: 0, vy: 0, px: 0, ox: 0, oy: 0 }; var p = pBul(ad); if (p) { C.x = p.x + p.yx; C.y = kanca(p); yaylar[ad].yuk = 1; } }
  function pBul(ad) { return P.filter(function (p) { return p.ad === ad; })[0]; }
  function pAlt(x) { return P.reduce(function (a, p) { return Math.abs(p.x + p.w / 2 - x) < Math.abs(a.x + a.w / 2 - x) ? p : a; }, P[0]); }
  function cantaVer(takildi) {
    C.takildi = takildi; C.tut = S.tut({ ad: 'Çanta', cap: Math.max(84, G.b * 1.2), basla: al, cek: function (x, y) { git(x, y); }, birak: birak,
      tus: function (dx, dy) { if (C.yer !== 'el') al(); git(C.tut.x + dx * 30, C.tut.y + dy * 30); var no = C.no = (C.no || 0) + 1; S.sonra(650, function () { if (C && C.no === no && C.yer === 'el' && !C.tut.tutuldu) birak(); }); }, gir: function () { if (C.yer === 'el') birak(); } });
    C.tut.yer(C.x, C.y + G.b * .55);
    function al() { if (C.yer === 'asili') yaylar[C.ad].yuk = 0; C.yer = 'el'; C.vx = C.vy = 0; C.px = C.x; }
    function git(x, y) { C.x = S.sinir(x, P[0].x + G.b * .4, P[P.length - 1].x + P[P.length - 1].w - G.b * .4); C.y = S.sinir(y - G.b * .55, P[0].y + 4, G.yer - G.b); C.tut.yer(C.x, C.y + G.b * .55); }
    function birak() { if (C.yer !== 'el') return; var p = pAlt(C.x), h = kanca(p); if (G.tavaya) { var q = tava(p, teraziler[p.ad], -1); if (Math.abs(C.x - q[0]) < G.b * .95 && Math.abs(C.y + G.b - q[1]) < G.b * 1.1) { G.tavaya(); return; } } if (Math.abs(C.x - p.x - p.yx) < Math.max(p.w * .3, G.b * .7) && C.y < h + G.b * .95) tak(p); else { C.yer = 'dus'; C.ad = p.ad; C.vy = 0; } }
    function tak(p) { C.yer = 'asili'; C.ad = p.ad; C.ox = C.x - p.x - p.yx; C.oy = C.y - kanca(p); yaylar[p.ad].yuk = 1; if (C.takildi) C.takildi(p.ad); }
    C.kendi = function (ad, ms) { if (C.yer === 'asili' && C.ad === ad) return; al(); var x0 = C.x, y0 = C.y, p = pBul(ad); S.yuru(0, 1, ms, function (u) { git(S.ara(x0, p.x + p.yx, u), S.ara(y0, kanca(p), u) + G.b * .55 + Math.sin(u * Math.PI) * G.b * .8); }, function () { if (C && C.yer === 'el') tak(p); }); };
    C.tavaya = function (ms) { al(); var x0 = C.x, y0 = C.y, p = P[0]; S.yuru(0, 1, ms, function (u) { var q = tava(p, teraziler[p.ad], -1); if (C) git(S.ara(x0, q[0], u), S.ara(y0, q[1] - G.b, u) + G.b * .55 - Math.sin(u * Math.PI) * G.b * .5); }, function () { if (C && G.tavaya) G.tavaya(); }); };
  }
  function cantaHareket(dt) {
    if (!C) return; var p = pBul(C.ad), k = Math.min(1, dt * 14), hx = (C.x - C.px) / Math.max(dt, .001); C.px = C.x; C.vx += (hx - C.vx) * Math.min(1, dt * 12);
    if (C.yer === 'asili' && p) { C.ox -= C.ox * k; C.oy -= C.oy * k; C.x = p.x + p.yx + C.ox; C.y = kanca(p) + C.oy; }
    if (C.yer === 'dus' && p) { C.vy += DUNYA[C.ad][1] * G.b * 17 * dt; C.y += C.vy * dt; if (C.y > G.yer - G.b * .97) { C.y = G.yer - G.b * .97; C.vy *= -.22; if (Math.abs(C.vy) < G.b * .25) C.yer = 'yerde'; } }
    var h = C.yer === 'el' ? S.sinir(-C.vx * .00085, -.5, .5) : 0; for (var m = Math.max(1, Math.ceil(dt / .01)), j = 0; j < m; j++) { C.va += (90 * (h - C.a) - 9 * C.va) * dt / m; C.a += C.va * dt / m; } if (C.tut && C.yer !== 'el') C.tut.yer(C.x, C.y + G.b * .55);
  }
  function durdu(ad) { var y = yaylar[ad], h = DUNYA[ad][1]; return y.yuk && Math.abs(y.x - h) < .02 && Math.abs(y.v) < .07; }
  function durunca(ad, is) { var t = 0; G.bak = function (dt) { t = durdu(ad) && C.yer === 'asili' ? t + dt : 0; if (t > .12) { G.bak = null; is(); } }; }
  function izle(ad) { yaylar[ad].iz = DUNYA[ad][1]; yaylar[ad].izk = 0; }

  /* ---- eşit kollu terazi: kolu iki yandaki yükün farkı eğer, hızını oranın çekimi belirler ---- */
  function terazi(ad, sag, solda) { return teraziler[ad] = { aci: 0, v: 0, sol: solda === false ? 0 : 6, sag: sag }; }
  function teraziAdim(t, gr, dt) { var n = Math.max(1, Math.ceil(dt / .006)), h = dt / n, f = t.sol - t.sag, e = .27; gr = Math.sqrt(gr * .7); while (n--) { t.v += (30 * gr * (.048 * f * Math.cos(t.aci) - Math.sin(t.aci)) - 5.2 * Math.sqrt(gr) * t.v) * h; t.aci += t.v * h; if (t.aci > e) { t.aci = e; t.v *= -.15; } if (t.aci < -e) { t.aci = -e; t.v *= -.15; } } }
  function tava(p, t, yon) { var L = p.kol, X = p.x + p.tx, Y = G.yer - p.boy, a = t.aci; return [X + yon * L * Math.cos(a), Y - yon * L * Math.sin(a) + p.ip]; }   // açı > 0: sol ağır
  function kitapCiz(g, x, y, b, i) { var h = b * .15, en = b * .66, w = Math.max(2.4, b * .032); S.kart(g, x - en / 2, y - h, en, h, h * .22, KITAP[i % 8], INK, w); g.fillStyle = '#FFF9EC'; g.fillRect(x + en * .5 - h * .75, y - h * .74, h * .6, h * .48); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(x - en * .36, y - h * .62, en * .3, h * .2); }
  function teraziCiz(g, p) {
    var t = teraziler[p.ad]; if (!t) return; var b = G.bt, w = Math.max(2.8, b * .038), X = p.x + p.tx, Y = G.yer - p.boy, i; S.sekil(g, [[X - b * .5, G.yer + 2], [X - b * .34, G.yer - b * .16], [X + b * .34, G.yer - b * .16], [X + b * .5, G.yer + 2]], DEMIR2, INK, w); S.kart(g, X - b * .07, Y, b * .14, p.boy - b * .14, 2, DEMIR, INK, w);
    [-1, 1].forEach(function (yon) {
      var q = tava(p, t, yon), ux = q[0], uy = q[1] - p.ip, r = b * .56; g.strokeStyle = cz(p); g.lineWidth = w * .8; g.lineCap = 'round'; g.beginPath(); g.moveTo(ux - r, q[1]); g.lineTo(ux, uy); g.lineTo(ux + r, q[1]); g.stroke();
      if (yon < 0 ? t.sol : 0) cantaCiz(g, ux, q[1] - b * .99, b, 0); if (yon > 0) for (i = 0; i < t.sag; i++) kitapCiz(g, ux + (i * 37 % 5 - 2) * b * .02, q[1] - i * b * .15, b, i);
      g.beginPath(); g.moveTo(ux - r * 1.08, q[1]); g.lineTo(ux + r * 1.08, q[1]); g.quadraticCurveTo(ux + r * .75, q[1] + b * .19, ux, q[1] + b * .19); g.quadraticCurveTo(ux - r * .75, q[1] + b * .19, ux - r * 1.08, q[1]); g.closePath(); g.fillStyle = DEMIR; g.fill(); g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = 'round'; g.stroke();
    });
    g.save(); g.translate(X, Y); g.rotate(-t.aci); S.kart(g, -p.kol - b * .06, -b * .06, 2 * p.kol + b * .12, b * .12, b * .06, DEMIR, INK, w); g.restore(); S.daire(g, X, Y, b * .1, IGNE, INK, w);
  }
  function yigin(p, i) { return [p.x + p.sx, G.yer + (p.ad === 'ay' ? G.bt * .2 : 0) - i * G.bt * .15]; }

  /* ---- son soru: Ay’da pazar ---- */
  function astronot(g, x, y, b, o) {
    var w = Math.max(3, b * .026), TUL = '#F3F6FC', GOL = '#C6CFE4'; g.lineCap = g.lineJoin = 'round'; S.kart(g, x - b * .26, y - b * .7, b * .52, b * .42, b * .08, GOL, INK, w);
    [-1, 1].forEach(function (k) { S.kart(g, x + k * b * .1 - b * .085, y - b * .34, b * .17, b * .34, b * .06, TUL, INK, w); S.kart(g, x + k * b * .11 - b * .1, y - b * .075, b * .2, b * .08, b * .04, DEMIR2, INK, w); });
    var kol = function (k, el) { [[b * .125 + w * 1.9, INK], [b * .125, TUL]].forEach(function (c) { g.strokeStyle = c[1]; g.lineWidth = c[0]; g.beginPath(); g.moveTo(x + k * b * .16, y - b * .6); g.quadraticCurveTo(x + (k * .3 + el[0] * .2) * b, y - b * (el[1] * .55 + .2), x + el[0] * b, y - el[1] * b); g.stroke(); }); S.daire(g, x + el[0] * b, y - el[1] * b, b * .07, DEMIR2, INK, w); };
    kol(-1, o.sol); S.kart(g, x - b * .2, y - b * .68, b * .4, b * .42, b * .12, TUL, INK, w); S.kart(g, x - b * .1, y - b * .52, b * .2, b * .13, b * .03, '#7FA8E0', INK, w * .8); S.daire(g, x - b * .04, y - b * .455, b * .02, '#C2415B'); S.daire(g, x + b * .04, y - b * .455, b * .02, SARI); kol(1, o.sag);
    S.daire(g, x, y - b * .82, b * .21, '#D8ECFA', INK, w); S.yuz(g, x, y - b * .815, b * .125, o.yuz); g.save(); g.globalAlpha = .75; g.strokeStyle = BEYAZ; g.lineWidth = w * 1.2; g.beginPath(); g.arc(x, y - b * .82, b * .165, -2.6, -1.9); g.stroke(); g.restore();
  }
  var ELMAP = new Path2D('M0-46C22-70 74-57 71-4 69 41 38 70 16 65Q0 59-16 65C-38 70-69 41-71-4-74-57-22-70 0-46Z'), YAPP = new Path2D('M7-65C20-94 52-90 61-79 50-59 24-53 7-65Z');
  function elmaCiz(g, x, y, r) { var k = r / 67; g.save(); g.translate(x, y); g.scale(k, k); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = Math.max(12, 2.6 / k); g.beginPath(); g.moveTo(0, -44); g.quadraticCurveTo(1, -65, 9, -80); g.stroke(); g.fillStyle = '#D2324A'; g.fill(ELMAP); g.stroke(ELMAP); g.fillStyle = '#4F9C4B'; g.fill(YAPP); g.stroke(YAPP); g.restore(); }
  function pazar(g, p) {
    var k = Math.min(p.w / 10.4, p.h / 9.4), x = p.x + p.w * .5, y = G.yer + k * .35, w = Math.max(3, k * .085), i, X = function (a) { return x + a * k; }, Y = function (a) { return y - a * k; };
    astronot(g, X(3.75), Y(-.25), k * 3.9, { sol: [-.36, .62], sag: [.3, .34], yuz: { tip: 'topuz', ink: INK } });
    // tezgâh: iki direk, çizgili tente, sandık
    [-4.05, 1.55].forEach(function (a) { S.kart(g, X(a), Y(5.7), k * .28, k * 5.7, 2, '#A97B4B', INK, w); }); astronot(g, X(-2.7), Y(.55), k * 4, { sol: [-.27, .36], sag: [.33, .66], yuz: { tip: 'kisa', sac: '#7A4A22', ten: '#D79A6C', ink: INK } });
    S.kart(g, X(-4.5), Y(2.15), k * 6.8, k * 2.15, k * .12, '#C2925C', INK, w); g.strokeStyle = '#8A6238'; g.lineWidth = w * .8; g.beginPath(); g.moveTo(X(-4.4), Y(1.4)); g.lineTo(X(2.2), Y(1.4)); g.moveTo(X(-4.4), Y(.7)); g.lineTo(X(2.2), Y(.7)); g.stroke();
    // tepsi tartısı ve elmalar
    S.kart(g, X(-1.75), Y(2.5), k * 1.5, k * .36, k * .08, DEMIR2, INK, w); S.kart(g, X(-1.13), Y(2.85), k * .26, k * .4, 2, DEMIR, INK, w); [[-1.5, 3.34], [-.98, 3.36], [-.46, 3.34], [-1.24, 3.82], [-.72, 3.82]].forEach(function (e) { elmaCiz(g, X(e[0]), Y(e[1]), k * .31); }); S.kart(g, X(-2.15), Y(3.08), k * 2.35, k * .24, k * .12, DEMIR, INK, w);
    for (i = 0; i < 4; i++) elmaCiz(g, X(.45 + i * .5), Y(2.5), k * .3); for (i = 0; i < 3; i++) elmaCiz(g, X(.7 + i * .5), Y(2.96), k * .3);
    function tente() { g.beginPath(); g.moveTo(X(-4.75), Y(5.6)); g.lineTo(X(-4.25), Y(7)); g.lineTo(X(2.05), Y(7)); g.lineTo(X(2.55), Y(5.6)); for (var i = 0; i < 7; i++) { var a = 2.55 - i * 7.3 / 7; g.quadraticCurveTo(X(a - .52), Y(4.95), X(a - 1.043), Y(5.6)); } g.closePath(); }
    g.save(); tente(); g.fillStyle = BEYAZ; g.fill(); g.clip(); g.fillStyle = '#2E8B7A'; for (i = 0; i < 7; i += 2) { g.beginPath(); g.moveTo(X(-4.75 + i * 1.043), Y(4.9)); g.lineTo(X(-4.25 + i * .9), Y(7)); g.lineTo(X(-4.25 + (i + 1) * .9), Y(7)); g.lineTo(X(-4.75 + (i + 1) * 1.043), Y(4.9)); g.fill(); } g.restore(); tente(); g.strokeStyle = INK; g.lineWidth = w; g.stroke();
  }

  function ciz(g, dt) {
    g.fillStyle = KAGIT; g.fillRect(0, 0, S.w, S.h); hareket(dt); cantaHareket(dt); Object.keys(teraziler).forEach(function (k) { teraziAdim(teraziler[k], DUNYA[k][1], dt); }); Object.keys(yaylar).forEach(function (k) { var y = yaylar[k]; if (y.iz !== null) y.izk = Math.min(1, y.izk + dt * 2.6); });
    ucan = ucan.filter(function (u) { u.t += dt / .42; if (u.t >= 1) { u.bit(); return false; } return true; }); if (G.bak) G.bak(dt);
    var r = S.rasgele(41), n = Math.round(S.w * S.h / 26000), i; for (i = 0; i < n; i++) S.daire(g, r() * S.w, r() * S.h, .8 + r() * 1.1, '#5F78B0');
    P.forEach(function (p) {
      cerceve(g, p, function () {
        if (sahne === 'pazar') return pazar(g, p); if (p.yx) askiCiz(g, p); if (p.kol) teraziCiz(g, p);
        if (p.sx && G.kalan) for (i = 0; i < G.kalan; i++) { var q = yigin(p, i); kitapCiz(g, q[0] + (i % 2 ? 2 : -2), q[1], G.bt, 7 - i); }
        ucan.forEach(function (u) { if (u.p !== p.ad) return; var a = yigin(p, u.i), t = tava(p, teraziler[p.ad], 1), k = S.yumusak(u.t); kitapCiz(g, S.ara(a[0], t[0], k), S.ara(a[1], t[1] - teraziler[p.ad].sag * G.bt * .15, k) - Math.sin(k * Math.PI) * G.bt * .7, G.bt, u.n); });
        if (tahmin !== null && p.ad === 'ay' && p.yx) { var y = G.y0 + tahmin * G.E, x1 = p.x + p.cx - G.cw / 2 - 6, x0 = p.x + G.bx; g.strokeStyle = YAZI; g.lineCap = 'round'; g.lineWidth = Math.max(3, G.b * .04); g.beginPath(); g.moveTo(x0, y); g.lineTo(x1 - 5, y); g.stroke(); S.sekil(g, [[x1 + 4, y], [x1 - 7, y - 6], [x1 - 7, y + 6]], YAZI); S.bayrak(g, S.ara(x0, x1, .52), y, G.b * .52, -1, '#8A9AD0'); if (bayrak) bayrak.ciz(g); }
        if (pankart && p.ad === 'ay' && p.kol) { var tx = p.x + p.tx, ty = G.yer - p.boy, b = G.bt, fy = Math.max(15, b * .27), fw; g.font = '400 ' + fy + 'px Lexend, "Segoe UI", sans-serif'; fw = g.measureText(pankart).width + fy * 1.1; g.strokeStyle = '#B9C4E8'; g.lineCap = 'round'; g.lineWidth = Math.max(3, b * .05); g.beginPath(); g.moveTo(tx, ty - b * .1); g.lineTo(tx, ty - b * 1.02); g.stroke(); S.kart(g, tx, ty - b * 1.02, fw, fy * 1.75, 2, BEYAZ, '#B9C4E8', Math.max(2.4, b * .035)); S.yaz(g, pankart, tx + fw / 2, ty - b * 1.02 + fy * .92, fy, 'center', INK); }
      });
    });
    if (C) { if (C.tut && C.tut.acik) S.daire(g, C.x, C.y + G.b * .55, G.b * .72, null, TUT, Math.max(4.5, 6 * S.b)); cantaCiz(g, C.x, C.y, G.b, C.a); }
  }
  function yerles() {
    var X0 = S.dik ? 12 : S.w * .43, X1 = S.w * (S.dik ? 1 : .978) - (S.dik ? 12 : 0), Y0 = S.dik ? S.ust + 2 : S.kisa ? 58 : 68, Y1 = S.dik ? S.h - S.altta + 4 : S.h - (S.kisa ? 12 : 26), n = liste.length, ar = S.dik ? 8 : 12, w = (X1 - X0 - ar * (n - 1)) / n, h = Y1 - Y0;
    var eski = {}; P.forEach(function (p) { eski[p.ad] = p; }); P = liste.map(function (ad, i) { return { ad: ad, x: X0 + i * (w + ar), y: Y0, w: w, h: h }; });
    G.yer = Y1 - h * (sahne === 'pazar' ? .2 : .11); G.a = Y0 + h * (S.kisa ? .16 : .115); var av = G.yer - G.a;
    if (sahne === 'jupiter') { G.b = Math.min(av / 5.85, w * .21); G.cok = 2.75; } else { G.b = Math.min(av / 3.45, w * (n > 2 ? .43 : .33)); G.cok = 1.28; }
    G.E = sahne === 'jupiter' ? S.sinir((av - 1.95 * G.b) / 2.62, 1.2 * G.b, 2.3 * G.b) : S.sinir((av - 1.95 * G.b) / 1.28, 1.2 * G.b, 2.2 * G.b); G.y0 = G.a + G.b * .62; G.cw = S.sinir(G.b * .42, 20, 60); G.bt = S.dik ? Math.min(w * .3, h * .15) : Math.min(w * .25, h * .16);
    P.forEach(function (p) {
      if (sahne === 'yay') { p.yx = w * (n > 2 ? .66 : .7); p.cx = w * (n > 2 ? .22 : .36); } if (n <= 2) G.bx = w * .13;
      if (sahne === 'terazi') { p.tx = w * .5; p.kol = Math.min(w * .29, G.bt * 1.55); p.boy = Math.min(G.bt * 3.1, av * .88); p.ip = p.boy * .62; p.sx = p.ad === 'ay' ? w * (S.dik ? .82 : .86) : 0; }
      if (sahne === 'jupiter') { p.cx = Math.max(w * .2, G.cw / 2 + 66); p.yx = p.cx + Math.max(w * .16, G.b * .78); p.tx = w * .735; p.kol = Math.min(w * .15, G.b * 1.25); p.boy = Math.min(G.b * 2.75, av * .8); p.ip = p.boy * .6; G.bt = G.b; }
    });
    if (bayrak) bayrak.duzelt(); if (C && C.yer !== 'asili') { C.yer = 'dus'; C.ad = pAlt(C.x).ad; C.x = S.sinir(C.x, P[0].x + G.b * .5, P[n - 1].x + P[n - 1].w - G.b * .5); }
  }
  function sifirla(s, l) { sahne = s; liste = l; yaylar = {}; l.forEach(function (a) { yaylar[a] = { x: 0, v: 0, yuk: 0, l: 0, iz: null, izk: 1 }; }); C = null; tahmin = null; bayrak = null; teraziler = {}; ucan = []; pankart = null; G.bak = null; G.tavaya = null; G.kalan = 0; yerles(); }
  function hazir(ad) { var y = yaylar[ad], h = DUNYA[ad][1]; y.x = y.l = h; y.iz = h; y.izk = 1; }

  var adimlar = [
    /* 1. Tahmin et: Ay’da yay ne kadar uzar? */
    { gir: function () {
        sifirla('yay', ['dunya', 'ay']); hazir('dunya'); cantaKoy('dunya'); var self = this, bitti = false, oynadi = false; tahmin = 1;
        S.de('Dünya’da çanta yayı bu kadar uzatıyor. Ay’da ne kadar uzatır?', 'Bayrağı koy, sonra çantayı taşı.');
        bayrak = S.topuz({ ad: 'Tahmin bayrağı', k: 1 / 1.25, ink: INK, ray: false, yer: function () { var x = P[1].x + G.bx; return [x, G.y0, x, G.y0 + 1.25 * G.E]; }, deg: function (k) { tahmin = k * 1.25; }, birak: ver });
        function ver() { if (oynadi) return; oynadi = true; cantaVer(function (ad) { if (ad !== 'ay') { if (!bitti) G.bak = null; return; } bayrak.tut.goster(false); durunca('ay', tam); }); }
        function tam() { if (bitti) return; bitti = true; self.ileri = null; izle('ay'); C.tut.goster(false); S.de(Math.abs(tahmin - .165) < .13 ? 'Bildin: Ay’da yay çok daha az uzadı.' : 'Ay’da yay çok daha az uzadı.', 'Ay çantayı, Dünya’nın altıda biri kadar çekiyor.'); S.devam(); }
        this.ileri = function () { if (bitti) return; if (!oynadi) S.yuru(bayrak.k, .3, 700, bayrak.koy, ver); else C.kendi('ay', 1300); return true; };
      } },
    /* 2. Bir de Mars */
    { gir: function () {
        sifirla('yay', ['dunya', 'ay', 'mars']); hazir('dunya'); hazir('ay'); cantaKoy('ay'); var self = this, bitti = false;
        S.de('Bir de Mars’a as. Yay orada ne kadar uzayacak?', 'Önce yanındakiyle tahmin et.');
        cantaVer(function (ad) { if (bitti) return; if (ad === 'mars') durunca('mars', tam); else G.bak = null; });
        function tam() { if (bitti) return; bitti = true; self.ileri = null; izle('mars'); C.tut.goster(false); S.de('Çanta hep aynı çanta. Dünya, Mars ve Ay onu farklı çekiyor.', 'Çubuklara bak: En çok Dünya çekiyor.'); S.devam(); }
        this.ileri = function () { if (!bitti) C.kendi('mars', 1300); return true; };
      } },
    /* 3. Kollu terazi: kaç kitap? */
    { gir: function () {
        sifirla('terazi', ['dunya', 'ay']); terazi('dunya', 6); var T = terazi('ay', 0), self = this, bitti = false, konan = 0, sectigi = null; T.aci = .27; G.kalan = 8;
        S.de('Dünya’da çantayı 6 kitap dengeliyor. Ay’da kaç kitap dengeler?'); S.secenek(['1', '6', '36'], sec);
        function sec(i) { sectigi = i; pankart = ['1 kitap', '6 kitap', '36 kitap'][i]; S.de('Şimdi Ay’daki teraziye kitapları tek tek koy.'); S.dugme('Kitap koy', koy); }
        function koy() {
          if (konan >= 6 || ucan.length > 1) return; konan++; G.kalan--; var n = konan; ucan.push({ p: 'ay', t: 0, i: G.kalan, n: n - 1, bit: function () { T.sag++; if (T.sag === 6) { S.dugme(null); var t = 0; G.bak = function (dt) { t = Math.abs(T.aci) < .012 && Math.abs(T.v) < .03 ? t + dt : 0; if (t > .2) { G.bak = null; tam(); } }; } } });
          if (konan === 1) S.de('Bir kitap yetmedi. Devam et.');
        }
        function tam() { if (bitti) return; bitti = true; self.ileri = null; S.de(sectigi === 1 ? 'Bildin, yine 6! Ay kitapları da daha az çekiyor.' : 'Yine 6! Ay kitapları da daha az çekiyor.', 'Çantanın içindekiler hiç değişmedi.'); S.devam(); }
        this.ileri = function () { if (bitti) return; if (sectigi === null) sec(1); return true; };
      } },
    /* 4. Jüpiter: hangisi değişir? Kütle ve ağırlık */
    { iki: true, gir: function () {
        sifirla('jupiter', ['jupiter']); var self = this, bitti = false, sectigi = null, T = terazi('jupiter', 6, false); T.aci = -.27; C = { yer: 'yerde', ad: 'jupiter', x: 0, y: 0, a: 0, va: 0, vx: 0, vy: 0, px: 0, ox: 0, oy: 0 }; yerlestir();
        function yerlestir() { var p = P[0]; C.x = C.px = p.x + p.w * .5; C.y = G.yer - G.b * .97; }
        S.de('Jüpiter çok daha kuvvetli çeker. Orada hangisi değişir?'); S.secenek(['Yayın boyu', 'Kitap sayısı', 'İkisi de'], sec);
        function sec(i) { sectigi = i; S.dugmeSayisi(1); yerlestir(); S.de('Bakalım. Çantayı yaya as.'); cantaVer(function () { durunca('jupiter', function () { izle('jupiter'); S.de('Yay iki buçuk kat uzadı. Şimdi çantayı teraziye koy.'); G.tavaya = konuldu; }); }); }
        function konuldu() { G.tavaya = null; C.tut.goster(false); C = null; T.sol = 6; var t = 0; G.bak = function (dt) { t = Math.abs(T.aci) < .012 && Math.abs(T.v) < .04 ? t + dt : 0; if (t > .25) { G.bak = null; tam(); } }; }
        function tam() { if (bitti) return; bitti = true; self.ileri = null; S.de('Yine 6 kitap! Kütle her yerde aynı. Ağırlık ise çekime göre değişiyor.', 'Kitaplarla kütleyi, yayla ağırlığı ölçtün.'); S.devam(); }
        this.ileri = function () { if (bitti) return; if (sectigi === null) sec(0); else if (G.tavaya) C.tavaya(900); else if (C && C.yer !== 'asili') C.kendi('jupiter', 900); return true; };
      } },
    /* 5. Son soru */
    { son: true, gir: function () {
        sifirla('pazar', ['ay']); S.de('Ay’da 1 kilo elma alsan, Dünya’dakinden az mı elma yersin?', 'Yanındakiyle konuş.');
        S.bitir({ devam: [{ ad: 'Yayları gezegenlerde dene', baslik: 'PhET: Kütleler ve Yaylar, Temel', phet: 'https://phet.colorado.edu/sims/html/masses-and-springs-basics/latest/masses-and-springs-basics_tr.html?screens=3' }] });
      } }
  ];
  // son adımdaki iki düğme pencerenin üstüne taşmasın, yazı sütununda alt alta dursun
  var stil = document.createElement('style'); stil.textContent = '@media (min-aspect-ratio:21/20){#son{max-width:36vw}}'; document.head.appendChild(stil);
  S.kur({ sutun: true, kagit: KAGIT, yazi: YAZI, altyazi: YAZI, odak: YAZI, yerles: yerles, ciz: ciz, adimlar: adimlar });
  window.__D = { G: G, P: function () { return P; }, C: function () { return C && { yer: C.yer, ad: C.ad, x: C.x, y: C.y }; }, y: function (a) { var y = yaylar[a]; return { x: +y.x.toFixed(3), v: +y.v.toFixed(2), yuk: y.yuk }; }, T: function (a) { return teraziler[a]; }, kanca: function (a) { var p = pBul(a); return [p.x + p.yx, kanca(p) + G.b * .55]; } };
})();

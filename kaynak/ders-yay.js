// başlık: Kendi kuvvetölçerini yapabilir misin?
// araç
(function () {
  'use strict';
  var KAGIT = '#F8DF8B', INK = '#33270F', TUT = '#FF7033', BEYAZ = '#FFFFFF', TAHTA = '#C2925C', TAHTA2 = '#9C7043', SEPET = '#E2BF82', SEPET2 = '#B98F52', IC = '#6E4F28', METAL = '#EDF0F6', METAL2 = '#9AA3B8', ELMA = '#CF2E44', YAPRAK = '#4F9C4B', IGNE = '#2F5AA8', BLOK = '#BFE3D4', GRI = '#8F97AD', GRI2 = '#6D758D', PEMBE = '#F0A9B6';
  var G = {}, sahne = 'aski', A = { x: 0, v: 0, yuk: 0, l: 0 }, sert = 1, cizgi = [], blok = 0, blokH = 0, elma = [], kedi = null, karpuz = null, tahmin = null, bayrak = null, kalem = null, toz = 0, BUG = 0;
  var ELMAP = new Path2D('M0-46C22-70 74-57 71-4 69 41 38 70 16 65Q0 59-16 65C-38 70-69 41-71-4-74-57-22-70 0-46Z'), YAPP = new Path2D('M7-65C20-94 52-90 61-79 50-59 24-53 7-65Z');

  /* ---- Sarmal yay: arkadaki yarımlar koyu, öndekiler açık. canta dersinde de aynı çizim var. ---- */
  function yayCiz(g, x, y0, y1, R, n, w) {
    var uc = Math.min(R * .6, (y1 - y0) * .12), a = y0 + uc, b = y1 - uc, p = (b - a) / n, e = Math.min(R * .32, p * .46), i, k, on = [], ar = [];
    function N(t) { return [x - R * Math.cos(t), a + p * t / 6.28318530718 + e * Math.sin(t)]; }
    for (i = 0; i < n; i++) { var o = [], r = []; for (k = 0; k <= 10; k++) { o.push(N(6.28318530718 * i + Math.PI * k / 10)); r.push(N(6.28318530718 * i + Math.PI * (1 + k / 10))); } on.push(o); ar.push(r); }
    function cek(L, renk, kal) { g.strokeStyle = renk; g.lineWidth = kal; g.beginPath(); L.forEach(function (l) { l.forEach(function (q, j) { g[j ? 'lineTo' : 'moveTo'](q[0], q[1]); }); }); g.stroke(); }
    g.lineCap = g.lineJoin = 'round'; var c = Math.max(3.4, w * .62), uclar = [[[x, y0], [x, y0 + uc * .3], [x - R, a]], [[x - R, b], [x, y1 - uc * .3], [x, y1]]];
    cek(ar, INK, w + c); cek(ar, METAL2, w); cek(uclar, INK, w + c); cek(uclar, METAL2, w); cek(on, INK, w + c); cek(on, METAL, w);
  }

  /* ---- ölçüler: her şey asılan yükün "elma" sayısıyla ---- */
  function gy(u) { return G.a + G.L0 + u * G.U; }                 // u elmalık uzamada göstergenin yeri
  function kenar() { return gy(A.x) + G.ra * 5.1; }                // sepetin ağzı
  function dip() { return (G.m - gy(0) - G.ra * 7.35) / G.U; }     // sepetin masaya değdiği uzama
  function hareket(dt) {                                           // m x'' = yük - k x: ağır yük yavaş salınır
    A.l += (A.yuk - A.l) * Math.min(1, dt * 9); var n = Math.max(1, Math.ceil(dt / .004)), h = dt / n, w2 = sert * 130 / (.6 + A.yuk), en = dip();
    while (n--) { A.v += (w2 * (A.l / sert - A.x) - 3.7 * A.v) * h; A.x += A.v * h; if (A.x > en) { A.x = en; if (A.v > 3 && !S.az) toz = 1; A.v = -A.v * .16; if (Math.abs(A.v) < .4) A.v = 0; } }
    toz = Math.max(0, toz - dt * 1.7);
  }
  function durdu() { var h = Math.min(A.yuk / sert, dip()); return Math.abs(A.l - A.yuk) < .01 * Math.max(1, A.yuk) && Math.abs(A.x - h) < .022 && Math.abs(A.v) < .1; }

  /* ---- nesneler ---- */
  function elmaCiz(g, x, y, r, a) {
    var k = r / 67; g.save(); g.translate(x, y); if (a) g.rotate(a); g.scale(k, k); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = Math.max(11, 3 / k);
    g.beginPath(); g.moveTo(0, -44); g.quadraticCurveTo(1, -65, 9, -80); g.stroke(); g.fillStyle = ELMA; g.fill(ELMAP); g.stroke(ELMAP); g.fillStyle = YAPRAK; g.fill(YAPP); g.stroke(YAPP);
    g.save(); g.rotate(-.6); g.beginPath(); g.ellipse(-8, -37, 13, 6.5, 0, 0, 7); g.fillStyle = 'rgba(255,255,255,.6)'; g.fill(); g.restore(); g.restore();
  }
  function kediCiz(g, x, y, u, sepette, sasir) {                   // (x, y): oturduğu yer ya da sepetin ağzı
    var w = Math.max(2.6, u * .15), kirp = !S.az && S.t % 4.1 < .13, P = function (a, b) { return [x + a * u, y + b * u]; }, hy = sepette ? -1.42 : -3.02, e = function (a, b, rx, ry, aci, d, c, k) { S.oval(g, x + a * u, y + b * u, rx * u, ry * u, aci, d, c, k); };
    g.lineCap = g.lineJoin = 'round'; var s = S.az ? 0 : Math.sin(S.t * 1.7) * .16;
    var kuyruk = sepette ? [P(1.5, .1), P(2.75, -.2 + s), P(2.5 + s, -1.7), P(2.95 + s * 2, -2.35)] : [P(.7, -.35), P(2.35, -.15), P(1.7 + s, -1.75), P(2.45 + s * 2, -2.35)];
    [[.56 * u + 2 * w, INK], [.56 * u, GRI]].forEach(function (k) { g.strokeStyle = k[1]; g.lineWidth = k[0]; g.beginPath(); g.moveTo(kuyruk[0][0], kuyruk[0][1]); g.bezierCurveTo(kuyruk[1][0], kuyruk[1][1], kuyruk[2][0], kuyruk[2][1], kuyruk[3][0], kuyruk[3][1]); g.stroke(); });
    if (!sepette) {
      S.sekil(g, [], null); g.beginPath(); g.moveTo(x - .62 * u, y - 2.35 * u); g.bezierCurveTo(x - 1.1 * u, y - 1.7 * u, x - 1.55 * u, y - .05 * u, x - .8 * u, y); g.lineTo(x + .8 * u, y); g.bezierCurveTo(x + 1.55 * u, y - .05 * u, x + 1.1 * u, y - 1.7 * u, x + .62 * u, y - 2.35 * u); g.closePath(); g.fillStyle = GRI; g.fill(); g.strokeStyle = INK; g.lineWidth = w; g.stroke();
      e(0, -1.32, .56, .78, 0, BEYAZ); [-1, 1].forEach(function (k) { S.kart(g, x + (k * .4 - .29) * u, y - 1.12 * u, .58 * u, 1.12 * u, .28 * u, GRI, INK, w); e(k * .4, -.2, .25, .18, 0, BEYAZ); });
    }
    [-1, 1].forEach(function (k) { S.sekil(g, [P(k * 1.4, hy - .2), P(k * 1.3, hy - 1.72), P(k * .3, hy - 1.02)], GRI, INK, w); S.sekil(g, [P(k * 1.18, hy - .62), P(k * 1.14, hy - 1.32), P(k * .66, hy - .96)], PEMBE); });
    e(0, hy, 1.52, 1.22, 0, GRI, INK, w); g.strokeStyle = GRI2; g.lineWidth = w * 1.25; [[0, -1.02, 0, -.62], [-.42, -.95, -.34, -.62], [.42, -.95, .34, -.62]].forEach(function (c) { var a = P(c[0], hy + c[1]), b = P(c[2], hy + c[3]); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); });
    e(-.3, hy + .5, .46, .37, 0, BEYAZ); e(.3, hy + .5, .46, .37, 0, BEYAZ);
    [-1, 1].forEach(function (k) {
      if (kirp && !sasir) { g.strokeStyle = INK; g.lineWidth = w; g.beginPath(); g.arc(x + k * .66 * u, y + (hy + .02) * u, .24 * u, .2, Math.PI - .2); g.stroke(); }
      else { e(k * .66, hy + .02, sasir ? .33 : .28, sasir ? .4 : .35, 0, INK); S.daire(g, x + (k * .66 + .1) * u, y + (hy - .12) * u, .115 * u, BEYAZ); S.daire(g, x + (k * .66 - .08) * u, y + (hy + .14) * u, .055 * u, BEYAZ); }
      g.strokeStyle = INK; g.lineWidth = Math.max(1.6, w * .55); [-.1, .16].forEach(function (d) { g.beginPath(); g.moveTo(x + k * .92 * u, y + (hy + .46 + d * .5) * u); g.lineTo(x + k * 1.86 * u, y + (hy + .4 + d * 1.5) * u); g.stroke(); });
      e(k * 1.06, hy + .42, .2, .12, 0, PEMBE);
    });
    S.sekil(g, [P(-.15, hy + .27), P(.15, hy + .27), P(0, hy + .44)], '#D9677E', INK, Math.max(1.6, w * .5));
    g.strokeStyle = INK; g.lineWidth = Math.max(1.8, w * .7); if (sasir) e(0, hy + .68, .12, .15, 0, INK); else { g.beginPath(); g.arc(x - .16 * u, y + (hy + .5) * u, .16 * u, 0, Math.PI * .85); g.stroke(); g.beginPath(); g.arc(x + .16 * u, y + (hy + .5) * u, .16 * u, Math.PI * .15, Math.PI); g.stroke(); }
  }
  function patiler(g, x, y, u) { var w = Math.max(2.6, u * .15); [-1, 1].forEach(function (k) { S.oval(g, x + k * .98 * u, y + .08 * u, .42 * u, .36 * u, 0, BEYAZ, INK, w); g.strokeStyle = INK; g.lineWidth = Math.max(1.6, w * .6); [-.12, .12].forEach(function (d) { g.beginPath(); g.moveTo(x + (k * .98 + d) * u, y + .16 * u); g.lineTo(x + (k * .98 + d) * u, y + .34 * u); g.stroke(); }); }); }
  function karpuzCiz(g, x, y, r) {
    var w = Math.max(3, r * .06); S.daire(g, x, y, r, '#4E9F58'); g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.clip(); g.strokeStyle = '#1F5C38'; g.lineWidth = r * .15; g.lineJoin = 'round';
    [-1.05, -.62, -.2, .22, .64, 1.06].forEach(function (k, j) { g.beginPath(); for (var i = 0; i <= 14; i++) { var t = i / 14 * 2 - 1, X = x + r * k * Math.sqrt(Math.max(0, 1 - t * t * .8)) + (i % 2 ? 1 : -1) * r * .045 * (j % 2 ? 1 : -1), Y = y + t * r; g[i ? 'lineTo' : 'moveTo'](X, Y); } g.stroke(); });
    g.restore(); S.daire(g, x, y, r, null, INK, w); g.strokeStyle = INK; g.lineWidth = w * 1.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y - r); g.quadraticCurveTo(x + r * .02, y - r * 1.13, x + r * .16, y - r * 1.16); g.stroke();
  }

  /* ---- düzenek ---- */
  function askiCiz(g) {
    var w = Math.max(3, G.ra * .17), px = G.cx + G.cw / 2, r = G.ra;
    S.kart(g, px - r * .42, G.a - r * .5, r * .84, G.m - G.a + r * .3, r * .3, TAHTA, INK, w); S.kart(g, px - r * 2.4, G.m - r * .85, r * 4.8, r * .85, r * .22, TAHTA2, INK, w);
    S.kart(g, px - r * .9, G.a - r * .62, G.x - px + r * 2.1, r * .74, r * .3, TAHTA, INK, w); S.daire(g, px, G.a - r * .25, r * .15, INK);
    g.strokeStyle = INK; g.lineWidth = w * 1.5; g.beginPath(); g.moveTo(G.x, G.a + r * .1); g.lineTo(G.x, G.a + r * .3); g.stroke();
  }
  function cetvelCiz(g) {
    var w = Math.max(3, G.ra * .17), x = G.cx, y0 = gy(0) - G.ra * 2.15, y1 = gy(4) + G.U * .55; S.kart(g, x, y0, G.cw, y1 - y0, G.ra * .35, BEYAZ); g.save(); S.kartYolu(g, x, y0, G.cw, y1 - y0, G.ra * .35); g.clip();
    for (var i = 0; i < 4; i++) { var b = S.yumusak(blok - i * .7); if (b > 0 && i < blokH) { g.fillStyle = i % 2 ? '#E4F3EC' : BLOK; g.fillRect(x, gy(i), G.cw * b, G.U); } }
    g.restore(); S.kart(g, x, y0, G.cw, y1 - y0, G.ra * .35, null, INK, w);
    elmaCiz(g, x + G.cw * .5, y0 + G.ra * .98, G.ra * .5);
    var boy = Math.max(15, G.ra * .92), xa = x + G.cw * .4, xb = x + G.cw - w * .5; g.lineCap = 'round';
    cizgi.forEach(function (c) { var y = gy(c.u), k = c.k === undefined ? 1 : c.k; if (k <= 0) return; g.strokeStyle = c.soluk ? '#C9BFA6' : INK; g.lineWidth = Math.max(2.6, G.ra * .13); g.beginPath(); g.moveTo(xa, y); g.lineTo(S.ara(xa, xb, k), y); g.stroke(); if (k >= 1 && c.ad !== '') S.yaz(g, String(c.ad), x + G.cw * .21, y + boy * .05, boy, 'center', INK); });
  }
  function gostergeCiz(g) { var y = gy(A.x), w = Math.max(3, G.ra * .17), x1 = G.cx + G.cw - G.ra * .3, h = G.ra * .34; g.strokeStyle = INK; g.lineCap = 'round'; g.lineWidth = w * 2.2; g.beginPath(); g.moveTo(G.x, y); g.lineTo(x1 + G.ra, y); g.stroke(); g.strokeStyle = IGNE; g.lineWidth = w; g.stroke(); S.sekil(g, [[x1, y], [x1 + G.ra * 1.05, y - h], [x1 + G.ra * 1.05, y + h]], IGNE, INK, w * .8); }
  function sepetArka(g) {
    var y = kenar(), r = G.ra, w = Math.max(3, r * .17), h = gy(A.x) + r * .5; g.strokeStyle = INK; g.lineCap = 'round'; g.lineWidth = w; g.beginPath(); g.moveTo(G.x, gy(A.x)); g.lineTo(G.x, h); g.stroke();
    g.lineWidth = w * .85; g.beginPath(); g.moveTo(G.x - r * 3.05, y); g.lineTo(G.x, h + r * .25); g.lineTo(G.x + r * 3.05, y); g.stroke(); S.daire(g, G.x, h + r * .12, r * .3, METAL, INK, w * .9); S.oval(g, G.x, y, r * 3.15, r * .5, 0, IC, INK, w);
  }
  function sepetOn(g) {
    var y = kenar(), r = G.ra, w = Math.max(3, r * .17), h = r * 2.1, X = G.x, i, k; function yol() { g.beginPath(); g.moveTo(X - r * 3.15, y); g.quadraticCurveTo(X, y + r * .98, X + r * 3.15, y); g.lineTo(X + r * 2.5, y + h * .78); g.quadraticCurveTo(X + r * 2.35, y + h, X + r * 1.9, y + h * 1.02); g.quadraticCurveTo(X, y + h * 1.12, X - r * 1.9, y + h * 1.02); g.quadraticCurveTo(X - r * 2.35, y + h, X - r * 2.5, y + h * .78); g.closePath(); }
    yol(); g.fillStyle = SEPET; g.fill(); g.save(); g.clip(); g.strokeStyle = SEPET2; g.lineWidth = r * .15; for (i = 0; i < 4; i++) { g.beginPath(); g.moveTo(X - r * 3.3, y + r * (.42 + i * .46)); g.quadraticCurveTo(X, y + r * (1.3 + i * .42), X + r * 3.3, y + r * (.42 + i * .46)); g.stroke(); for (k = -7; k <= 7; k++) { var a = (k + (i % 2 ? .5 : 0)) / 7.4, yy = y + r * (.2 + i * .46 + .43 * (1 - a * a)); g.beginPath(); g.moveTo(X + a * r * 3, yy); g.lineTo(X + a * r * 2.95, yy + r * .3); g.stroke(); } } g.restore(); yol(); g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = 'round'; g.stroke();
    // kenar örgüsü
    [[r * .5 + w * 1.6, INK], [r * .5, SEPET2]].forEach(function (c) { g.strokeStyle = c[1]; g.lineWidth = c[0]; g.beginPath(); g.moveTo(X - r * 3.12, y); g.quadraticCurveTo(X, y + r * .98, X + r * 3.12, y); g.stroke(); });
  }
  function masaCiz(g) { var h = Math.max(12, G.ra * .78), x = S.dik ? -30 : G.mx, w = Math.max(3, G.ra * .17); if (!S.dik) { S.kart(g, x + h * 1.6, G.m + h * .6, h * 1.3, S.h - G.m + 40, 4, TAHTA2, INK, w); } S.kart(g, x, G.m, S.w - x + 60, h, S.dik ? 0 : h * .3, TAHTA, INK, w); }
  function yerBul(e) {                                             // masadaki yeri: önce tepedeki elma alınır
    var r = G.ra, j = e.j, x = G.ex; return j === 0 ? [x + 1.03 * r, G.m - 2.72 * r] : [x + (j - 1) * 2.06 * r, G.m - .98 * r];
  }
  function yuva(i, n) { var r = G.ra; return n === 1 ? [0, -.28 * r] : n === 2 ? [(i ? 1 : -1) * 1.04 * r, -.24 * r] : i < 3 ? [(i - 1) * 2.05 * r, -(i === 1 ? .1 : .3) * r] : [-1.03 * r, -1.95 * r]; }

  /* ---- sepete taşınan nesne: sepetin üstünde bırakılınca içine düşer, yoksa yerine döner ---- */
  function tasinir(e, ad, cap, koydu) {
    e.tut = S.tut({ ad: ad, cap: cap, cek: function (x, y) { git(x, y); }, birak: function () { if (e.yer !== 'el') return; if (ustunde()) birak(); else e.yer = 'masa'; },
      tus: function (dx, dy) { git(e.x + dx * 26, e.y + dy * 26); if (ustunde()) birak(); }, gir: function () { e.kendi(700); } });
    function git(x, y) { e.yer = 'el'; e.x = S.sinir(x, 10, S.w - 10); e.y = S.sinir(y, 10, G.m - G.ra * .7); e.tut.yer(e.x, e.y); }
    function ustunde() { return Math.abs(e.x - G.x) < G.ra * 3.7 && e.y > gy(A.x) - G.ra * .2 && e.y < kenar() + G.ra * 2.4; }
    function birak() { if (e.yer === 'sepet') return; e.yer = 'sepet'; e.rx = e.x - G.x; e.ry = Math.min(e.y - kenar(), -G.ra * .2); e.vy = 0; e.tut.goster(false); koydu(e); }
    e.kendi = function (ms) { var x0 = e.x, y0 = e.y; S.yuru(0, 1, ms || 1000, function (u) { if (e.yer !== 'sepet') git(S.ara(x0, G.x, u), S.ara(y0, kenar() - G.ra * 2, u) - Math.sin(u * Math.PI) * G.ra * 2.4); }, birak); };
    e.tut.yer(e.x, e.y); e.tut.goster(true); return e;
  }
  function yerlestir(e, dt, hedef, evi) {                          // masada duran evine, sepetteki yuvasına gider
    var k = Math.min(1, dt * 9); if (e.yer === 'masa') { if (e.x === undefined) { e.x = evi[0]; e.y = evi[1]; } e.x += (evi[0] - e.x) * k; e.y += (evi[1] - e.y) * k; if (e.tut && e.tut.acik && !e.tut.tutuldu) e.tut.yer(e.x, e.y); }
    else if (e.yer === 'sepet') { e.rx += (hedef[0] - e.rx) * k; e.vy = (e.vy || 0) + G.U * 90 * dt; e.ry = Math.min(hedef[1], e.ry + e.vy * dt); if (e.ry === hedef[1]) e.vy = 0; e.x = G.x + e.rx; e.y = kenar() + e.ry; }
  }
  function halka(g, e, r) { if (e.tut && e.tut.acik) S.daire(g, e.x, e.y, r, null, TUT, Math.max(4.5, G.ra * .26)); }

  function kalemCiz(g) {
    var y = gy(kalem.u), x = S.ara(kalem.x0(), kalem.x1(), kalem.k), L = G.ra * 4.1; if (kalem.bos) { g.strokeStyle = '#9A8F78'; g.lineWidth = Math.max(2, G.ra * .1); g.lineCap = 'round'; g.setLineDash([2, 8]); g.beginPath(); g.moveTo(x, y); g.lineTo(G.cx + G.cw - 5, y); g.stroke(); g.setLineDash([]); }
    var w = G.ra * .5, a = -2.42, k = Math.max(3, G.ra * .15); g.save(); g.translate(x, y); g.rotate(a); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = k;
    S.sekil(g, [[0, 0], [w * 1.7, -w * .72], [w * 1.7, w * .72]], '#F3D7A4', INK, k); S.sekil(g, [[0, 0], [w * .62, -w * .27], [w * .62, w * .27]], INK, INK, k * .6); g.beginPath(); g.rect(w * 1.7, -w * .72, L - w * 1.7, w * 1.44); g.fillStyle = TUT; g.fill(); g.stroke(); g.beginPath(); g.moveTo(w * 1.7, 0); g.lineTo(L, 0); g.lineWidth = k * .6; g.stroke(); g.lineWidth = k; g.beginPath(); g.rect(L, -w * .72, w * .6, w * 1.44); g.fillStyle = METAL; g.fill(); g.stroke(); S.kart(g, L + w * .6, -w * .72, w * .9, w * 1.44, w * .3, '#E8879B', INK, k); g.restore();
  }
  function kalemVer(n, bitince, serbest) {                         // serbest: çizginin yüksekliğini de öğrenci seçer
    kalem = { k: 0, u: n, bos: serbest, x0: function () { return G.cx + G.cw * .4; }, x1: function () { return G.cx + G.cw * .97; } }; var c = { u: n, ad: serbest ? '' : n, k: 0 }, K = kalem; cizgi.push(c);
    function git(k) { if (kalem !== K) return; k = S.sinir(Math.max(k, K.k), 0, 1); if (K.bos && k > .16) K.bos = false; K.k = c.k = K.bos ? 0 : k; K.duzelt(); if (k > .96) { c.k = 1; kalem = null; K.tut.goster(false); bitince(c.u); } }
    function kaydir(u) { if (kalem === K && K.bos) { K.u = c.u = S.sinir(u, 3.06, 4.4); K.duzelt(); } }
    var dx = G.ra * 1.9, dy = G.ra * 1.6; K.git = git; K.kaydir = kaydir; K.tut = S.tut({ ad: 'Kalem', cap: 86, cek: function (x, y) { kaydir((y + dy - gy(0)) / G.U); git((x + dx - K.x0()) / (K.x1() - K.x0())); }, tus: function (a, b) { if (b) kaydir(K.u + b * .1); if (a > 0) git(K.k + .34); }, gir: function () { S.yuru(0, 1, 600, git); } });
    K.duzelt = function () { K.tut.yer(S.ara(K.x0(), K.x1(), K.k) - dx, gy(K.u) - dy); }; if (serbest) kaydir(n); K.duzelt();
  }

  function askiSahne(g, dt) {
    hareket(dt); if (blok < 4 && blokH) blok += dt * 2.4; var r = G.ra, i, n = elma.filter(function (e) { return e.yer === 'sepet'; }).length, s = 0;
    elma.forEach(function (e) { yerlestir(e, dt, e.yer === 'sepet' ? yuva(s++, n) : null, yerBul(e)); });
    if (kedi) yerlestir(kedi, dt, [0, 0], [G.ex + r * 1.6, G.m - r * 2.2]); if (karpuz) yerlestir(karpuz, dt, [0, -r * 1.72], [G.ex + r * 1.7, G.m - r * 2.8]);
    if (G.bak) G.bak(dt);
    askiCiz(g); cetvelCiz(g); masaCiz(g);
    if (toz > 0) { g.globalAlpha = toz * .8; [-1, 1].forEach(function (k) { for (i = 0; i < 3; i++) S.daire(g, G.x + k * r * (2.6 + (1 - toz) * (1.6 + i * .7)), G.m - r * (.3 + i * .28), r * (.5 - i * .1), '#EFE0B8'); }); g.globalAlpha = 1; }
    yayCiz(g, G.x, G.a + r * .1, gy(A.x), r * (sert > 1 ? 1.32 : 1.02), sert > 1 ? 6 : 9, r * (sert > 1 ? .46 : .2)); gostergeCiz(g); sepetArka(g);
    elma.forEach(function (e) { if (e.yer === 'sepet') elmaCiz(g, e.x, e.y, r); }); if (karpuz && karpuz.yer === 'sepet') karpuzCiz(g, karpuz.x, karpuz.y, r * 2.72); if (kedi && kedi.yer === 'sepet') kediCiz(g, kedi.x, kenar() + kedi.ry, r * 1.12, true, Math.abs(A.v) > 1.1);
    sepetOn(g); if (kedi && kedi.yer === 'sepet' && kedi.ry > -r * .4) patiler(g, kedi.x, kenar() + r * .42, r * 1.12);
    for (i = elma.length - 1; i >= 0; i--) if (elma[i].yer !== 'sepet') { halka(g, elma[i], r * 1.62); elmaCiz(g, elma[i].x, elma[i].y, r); }
    if (kedi && kedi.yer !== 'sepet') { halka(g, kedi, r * 3.15); kediCiz(g, kedi.x, kedi.y + r * 2.2, r * 1.12, false, kedi.yer === 'el'); }
    if (karpuz && karpuz.yer !== 'sepet') { halka(g, karpuz, r * 3.3); karpuzCiz(g, karpuz.x, karpuz.y, r * 2.72); }
    if (tahmin !== null) { var y = gy(tahmin), x1 = G.cx - r * .42, x0 = bayrak ? G.bx : S.ara(G.bx, G.cx, .3); g.strokeStyle = INK; g.lineCap = 'round'; g.lineWidth = Math.max(3, r * .17); g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); S.sekil(g, [[x1 + r * .3, y], [x1 - r * .4, y - r * .3], [x1 - r * .4, y + r * .3]], INK); S.bayrak(g, S.ara(x0, G.cx, S.dik ? .68 : .6), y, r * 2.5, -1, INK); if (bayrak) bayrak.ciz(g); }
    if (kalem) kalemCiz(g);
  }

  /* ---- son soru: evdeki malzemeyle ---- */
  function evSahne(g) {
    var x = G.kx, y0 = G.kust, k = G.ku, s = S.az ? 0 : Math.sin(S.t * 1.5) * .018, w = Math.max(3, k * .17), i;
    // duvara bantlanmış boş cetvel
    S.kart(g, x - k * 6.6, y0 + k * .9, k * 2.5, k * 14.2, k * .3, BEYAZ, INK, w); [[-6.95, .55, -.1], [-6.95, 14.25, .08]].forEach(function (b) { g.save(); g.translate(x + k * (b[0] + 1.6), y0 + k * (b[1] + .7)); g.rotate(b[2]); S.kart(g, -k * 1.7, -k * .4, k * 3.4, k * .8, 2, '#BFD9EA', INK, w * .7); g.restore(); });
    g.save(); g.translate(x, y0); g.rotate(s); g.lineCap = g.lineJoin = 'round';
    // paket lastiği: ince uzun halka
    [[k * .3 + w * 1.7, INK], [k * .3, '#3F8FBF']].forEach(function (c) { g.strokeStyle = c[1]; g.lineWidth = c[0]; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-k * 1.25, k * 1.4, -k * .5, k * 5.4, 0, k * 6.1); g.bezierCurveTo(k * .5, k * 5.4, k * 1.25, k * 1.4, 0, 0); g.stroke(); });
    // bardağın ipi, ataş, bardak
    g.strokeStyle = INK; g.lineWidth = w * .75; g.beginPath(); g.moveTo(-k * 1.95, k * 11); g.lineTo(0, k * 8.55); g.lineTo(k * 1.95, k * 11); g.stroke();
    [[k * .2 + w * 1.2, INK], [k * .2, METAL]].forEach(function (c) { g.strokeStyle = c[1]; g.lineWidth = c[0]; g.beginPath(); g.moveTo(-k * .16, k * 7.9); g.lineTo(-k * .16, k * 6.5); g.quadraticCurveTo(-k * .16, k * 6.1, k * .12, k * 6.1); g.quadraticCurveTo(k * .44, k * 6.1, k * .44, k * 6.5); g.lineTo(k * .44, k * 8.2); g.quadraticCurveTo(k * .44, k * 8.75, 0, k * 8.75); g.quadraticCurveTo(-k * .46, k * 8.75, -k * .46, k * 8.2); g.lineTo(-k * .46, k * 6.7); g.stroke(); });
    S.sekil(g, [[-k * 2.35, k * 10.6], [k * 2.35, k * 10.6], [k * 1.75, k * 14.6], [-k * 1.75, k * 14.6]], BEYAZ, INK, w); S.sekil(g, [[-k * 2.2, k * 11.7], [k * 2.2, k * 11.7], [k * 1.96, k * 13.2], [-k * 1.96, k * 13.2]], '#4FA3A0'); S.kart(g, -k * 2.55, k * 10.3, k * 5.1, k * .62, k * .3, BEYAZ, INK, w); [-1.95, 1.95].forEach(function (q) { S.daire(g, q * k, k * 11.05, k * .13, INK); });
    g.restore(); S.daire(g, x, y0, k * .52, '#C2415B', INK, w); S.daire(g, x - k * .14, y0 - k * .16, k * .13, BEYAZ);
    // bozuk paralar
    var mx = x + k * 4.6, my = y0 + k * 15.1; for (i = 0; i < 4; i++) { S.oval(g, mx, my - i * k * .5, k * 1.05, k * .4, 0, i % 2 ? '#E8C04E' : '#F2D777', INK, w * .9); } S.oval(g, mx, my - 3 * k * .5, k * .66, k * .22, 0, null, INK, w * .6); S.daire(g, mx + k * 2.3, my - k * .72, k * .98, '#F2D777', INK, w * .9); S.daire(g, mx + k * 2.3, my - k * .72, k * .66, null, INK, w * .6);
    g.strokeStyle = INK; g.lineWidth = w; g.beginPath(); g.moveTo(x - k * 8.2, y0 + k * 15.55); g.lineTo(x + k * 8.6, y0 + k * 15.55); g.stroke();
  }

  function ciz(g, dt) { g.fillStyle = KAGIT; g.fillRect(0, 0, S.w, S.h); if (sahne === 'aski') askiSahne(g, dt); else evSahne(g); }
  function yerles() {
    if (S.dik) { G.a = S.ust + 16; G.m = S.h - S.altta - 20; G.x = S.w * .65; G.bx = S.w * .1; }
    else { G.a = S.kisa ? 26 : 48; G.m = S.h - (S.kisa ? 40 : S.sinir(S.h * .13, 62, 104)); G.x = S.w * .735; G.bx = S.w * .478; }
    var H = G.m - G.a; if (S.dik) H = Math.min(H, S.w * 1.32); else H = Math.min(H, S.w * .62); G.a = S.dik ? G.m - H : G.a + (G.m - G.a - H) * .5; G.ra = H * .0415; G.L0 = H * .155; G.U = H * .115; G.cw = S.dik ? S.w * .185 : S.w * .083; G.cx = S.dik ? S.w * .262 : S.w * .553; G.mx = S.w * .44;
    G.ex = S.dik ? Math.min(S.w - G.ra * 5.5, G.x + G.ra * .6) : Math.max(G.x + G.ra * 5.1, S.w * .845);
    G.kx = S.w * (S.dik ? .5 : .71); var t = S.dik ? S.ust + 26 : S.kisa ? 34 : 62, al = S.dik ? S.h - S.altta - 16 : S.h - (S.kisa ? 26 : 50); G.ku = Math.min((al - t) / 15.8, (S.dik ? S.w - 30 : S.w * .5) / 17.4); G.kust = t + (al - t - G.ku * 15.6) / 2;
    [bayrak, kalem].forEach(function (e) { if (e) e.duzelt(); }); elma.concat([kedi, karpuz]).forEach(function (e) { if (e && e.yer === 'masa') e.x = undefined; });
  }
  function sifirla(s) { sahne = s || 'aski'; A = { x: 0, v: 0, yuk: 0, l: 0 }; sert = 1; cizgi = [{ u: 0, ad: 0 }]; blok = blokH = 0; elma = []; kedi = karpuz = tahmin = bayrak = kalem = null; toz = 0; G.bak = null; }
  function yukle(n) { A.yuk = A.l = n; A.x = n; A.v = 0; }
  function elmaKoy(j) { var e = { j: j, yer: 'masa' }, p = yerBul(e); e.x = p[0]; e.y = p[1]; elma.push(e); return e; }
  function durunca(is) { var t = 0; G.bak = function (dt) { t = durdu() ? t + dt : 0; if (t > .15) { G.bak = null; is(); } }; }

  var adimlar = [
    /* 1. Tahmin et: ikinci elma nereye indirir? */
    { gir: function () {
        sifirla(); var self = this, bitti = false, a = elmaKoy(1), b = elmaKoy(2), oynadi = false;
        S.de('Bir elma yayı buraya indirdi. İkincisi nereye indirir?', 'Bayrağı koy, sonra elmayı as.');
        a.yer = 'sepet'; a.rx = 0; a.ry = -G.ra * 2.2; A.yuk = 1; S._yol = S.t + 1.6;
        S.sonra(1500, function () {
          cizgi.push({ u: 1, ad: 1 }); tahmin = 1;
          bayrak = S.topuz({ ad: 'Tahmin bayrağı', k: 1 / 4.4, ink: INK, ray: false, yer: function () { return [G.bx, gy(0), G.bx, gy(4.4)]; }, deg: function (k) { tahmin = k * 4.4; }, birak: function () { elmaVer(); } });
        });
        function elmaVer() { if (oynadi) return; oynadi = true; tasinir(b, 'Elma', Math.max(80, G.ra * 3.6), function () { A.yuk = 2; if (bayrak) bayrak.tut.goster(false); durunca(tam); }); }
        function tam() { if (bitti) return; bitti = true; self.ileri = null; cizgi.push({ u: 2, ad: 2 }); blokH = 2; S.de('İki elma, iki kat uzama.', Math.abs(tahmin - 2) < .28 ? 'Bayrağın tam yerinde.' : 'Bayrağınla göstergenin arasına bak.'); S.devam(); }
        this.ileri = function () { if (bitti) return; if (!oynadi) { if (bayrak) S.yuru(bayrak.k, 2 / 4.4, 900, bayrak.koy, elmaVer); } else if (b.yer !== 'sepet') b.kendi(900); return true; };
      } },
    /* 2. Boş cetveli kendin çiz */
    { gir: function () {
        sifirla(); var self = this, n = 0, bitti = false, simdi = null, oto = false, SOZ = ['Boş cetveli sen dolduracaksın. Sepete bir elma koy.', 'Bir elma daha koy.', 'Üçüncü elmayı koy.', 'Şimdi son elmayı koy. Çizgin tutacak mı?']; for (var j = 0; j < 4; j++) elmaKoy(j);
        sirada();
        function sirada() { S.de(SOZ[n]); simdi = tasinir(elma[n], 'Elma', Math.max(80, G.ra * 3.6), function () { n++; A.yuk = n; durunca(n < 4 ? ciz1 : tam); }); }
        function ciz1() { S.de('Gösterge durdu. Kalemi sağa çek, çizgiyi çiz.'); kalemVer(n, function () { S.sonra(250, n < 3 ? sirada : tahminEt); }); if (oto) { oto = false; S.yuru(0, 1, 420, kalem.git); } }
        function tahminEt() { S.de('Dördüncü çizgiyi elma koymadan çiz.', 'Kalemi doğru yere getir, sonra sağa çek.'); kalemVer(3.4, function (u) { tahmin = u; S.sonra(250, function () { sirada(); if (oto) { oto = false; simdi.kendi(620); } }); }, true); }
        function tam() {
          if (bitti) return; bitti = true; self.ileri = null; var c = cizgi[cizgi.length - 1], tuttu = Math.abs(c.u - 4) < .2; if (tuttu) { c.u = tahmin = 4; c.ad = 4; } else { c.soluk = true; cizgi.push({ u: 4, ad: 4 }); } blokH = 4;
          S.de(tuttu ? 'Tuttu! Çizgilerin arası hep eşit.' : 'Gösterge burada durdu. Çizgilerin arası hep eşit.', 'Her elma yayı aynı kadar uzatıyor.'); S.devam();
        }
        this.ileri = function () { if (bitti) return; if (kalem && kalem.bos) { oto = true; var K = kalem; S.yuru(K.u, 4, 500, K.kaydir, function () { S.yuru(0, 1, 400, K.git); }); } else if (kalem) S.yuru(kalem.k, 1, 420, kalem.git); else if (simdi && simdi.yer !== 'sepet') { oto = true; simdi.kendi(620); } return true; };
      } },
    /* 3. Görev: kediyi kendi cetvelinle tart */
    { gir: function () {
        sifirla(); cizgi = [0, 1, 2, 3, 4].map(function (u) { return { u: u, ad: u }; }); var self = this, bitti = false, sordu = false;
        kedi = { yer: 'masa' }; yerlestir(kedi, 0, null, [G.ex + G.ra * 1.6, G.m - G.ra * 2.2]); S.de('Yavru kedi kaç elma çekiyor?', 'Onu sepete koy, kendi cetvelinle tart.');
        tasinir(kedi, 'Yavru kedi', Math.max(90, G.ra * 6), function () { A.yuk = 3.5; durunca(sor); });
        function sor() { if (sordu) return; sordu = true; S.de('Gösterge durdu. Kedi kaç elma çekiyor?'); S.secenek(['3', '3 buçuk', '4'], cevap); }
        function cevap(i) { if (bitti) return; bitti = true; self.ileri = null; S.de(i === 1 ? '3 buçuk elma! Cetvelin işe yaradı.' : 'Göstergeye bak: 3 ile 4’ün tam ortasında.', i === 1 ? 'Çizgiler eşit aralıklı, o yüzden arasını da okuyabildin.' : 'Kedi 3 buçuk elma çekiyor.'); S.devam(); }
        this.ileri = function () { if (bitti) return; if (sordu) cevap(1); else if (kedi.yer !== 'sepet') kedi.kendi(1100); return true; };
      } },
    /* 4. Karpuz için hangi yay? Aracın adı */
    { gir: function () {
        sifirla(); var self = this, bitti = false, soruyor = false; cizgi = [0, 1, 2, 3, 4].map(function (u) { return { u: u, ad: u }; }); ev(); S.de('Karpuzu tartacaksın. Hangi yayı seçersin?'); sor();
        function ev() { karpuz = { yer: 'masa' }; yerlestir(karpuz, 0, null, [G.ex + G.ra * 1.7, G.m - G.ra * 2.8]); }
        function sor() { soruyor = true; S.resimli([['ince', 'İnce yay', function (g, x, y, r) { yayCiz(g, x, y - r * .72, y + r * .72, r * .3, 7, r * .08); }], ['kalin', 'Kalın yay', function (g, x, y, r) { yayCiz(g, x, y - r * .72, y + r * .72, r * .38, 4, r * .18); }]], tak); }
        function tak(k) { soruyor = false; if (karpuz.yer !== 'masa') ev(); sert = k === 'kalin' ? 10 : 1; yukle(0); cizgi = [0, 1, 2, 3, 4].map(function (u) { return { u: u, ad: u * sert }; }); S.de('Şimdi karpuzu sepete koy.'); tasinir(karpuz, 'Karpuz', Math.max(90, G.ra * 6), function () { A.yuk = 33; durunca(sonuc); }); }
        function sonuc() { if (sert === 1) { S.de('İnce yay cetvele sığmadı, masaya kadar uzadı.', 'Öteki yayı dene.'); S.sonra(300, sor); } else tam(); }
        function tam() { if (bitti) return; bitti = true; self.ileri = null; S.de('Kalın yay zor uzar, büyük kuvveti ölçer.', 'Kuvveti ölçen bu araca dinamometre denir. Kuvvetin birimi newtondur.'); S.devam(); }
        this.ileri = function () { if (bitti) return; if (soruyor) { S.resimsil(); tak(self.bir ? 'kalin' : 'ince'); self.bir = true; } else if (karpuz.yer !== 'sepet') karpuz.kendi(900); return true; }; self.bir = false;
      } },
    /* 5. Son soru */
    { son: true, gir: function () {
        sifirla('ev'); S.de('Yay yerine paket lastiği kullansan çizgiler yine eşit aralıklı olur mu?', 'Evde ya da sınıfta yapıp dene.');
        S.bitir({ devam: [{ ad: 'Yay laboratuvarı', baslik: 'PhET: Kütleler ve Yaylar, Temel', phet: 'https://phet.colorado.edu/sims/html/masses-and-springs-basics/latest/masses-and-springs-basics_tr.html' }] });
      } }
  ];
  S.kur({ sutun: true, kagit: KAGIT, yazi: INK, altyazi: INK, odak: INK, yerles: yerles, ciz: ciz, adimlar: adimlar });
  window.__D = { G: G, A: function () { return { x: +A.x.toFixed(3), v: +A.v.toFixed(2), yuk: A.yuk }; }, durdu: durdu, sepet: function () { return [G.x, kenar() - G.ra]; }, dip: dip };
})();

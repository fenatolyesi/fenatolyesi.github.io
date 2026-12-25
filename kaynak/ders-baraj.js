// başlık: Baraj duvarının altı neden daha kalın?
// araç
(function () {
  'use strict';
  var KAGIT = '#D5CBE6', INK = '#2A1F4A', BEYAZ = '#FFFFFF', YER = '#BFB1DA', TAS = '#AB9ACB', TAS2 = '#9784BC', SU = '#8CCBEA', SU2 = '#3F97C9', YUZEY = '#1F6391', HAVA = '#F3EEFA', BETON = '#D3CFDF', BETON2 = '#A9A3BD', TAHTA = '#D9A566', TAHTA2 = '#A8743C', KUVVET = '#D3315F', SARI = '#F9DC5C', KIZIL = '#C2415B', CIM = '#8CC084', CIM2 = '#64A063', TUT = '#FF7033';
  var G = {}, sahne = 'sise', tahmin = null, topuz = null, damla = [], rnd = S.rasgele(23), YG = 14;
  var px = function (x) { return G.x + x * G.u; }, py = function (y) { return G.y - y * G.u; };
  function kalin(k) { return Math.max(3, G.u * (k || .07)); }
  var SAK = {};
  function sakla(g, ad, an, is) {                                  // kıpırdamayan arka plan bir kez çizilir, her karede hazır resim basılır
    var o = Math.min(2, window.devicePixelRatio || 1), k = [S.w, S.h, o, G.u, G.x, G.y, an].join(), c = SAK[ad] = SAK[ad] || { t: document.createElement('canvas') }, q; if (c.k !== k) { c.k = k; c.t.width = Math.round(S.w * o); c.t.height = Math.round(S.h * o); q = c.t.getContext('2d', { alpha: false }); q.scale(o, o); q.fillStyle = KAGIT; q.fillRect(0, 0, S.w, S.h); is(q); } g.drawImage(c.t, 0, 0, S.w, S.h);
  }
  function cizgi(g, L, renk, w) { g.strokeStyle = renk; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); L.forEach(function (p, i) { g[i ? 'lineTo' : 'moveTo'](p[0], p[1]); }); g.stroke(); }
  function suYuzu(g, x0, x1, y, f, dip) {                          // hafifçe dalgalanan su; dip verilirse içi dolar
    var a = S.az ? 0 : .035 * G.u, n = Math.max(6, Math.round((x1 - x0) / 9)), i, X; g.beginPath(); for (i = 0; i <= n; i++) { X = x0 + (x1 - x0) * i / n; g[i ? 'lineTo' : 'moveTo'](X, y + Math.sin(X / G.u * 2.1 + S.t * 1.7 + f) * a); }
    if (dip !== undefined) { g.lineTo(x1, dip); g.lineTo(x0, dip); g.closePath(); g.fillStyle = SU; g.fill(); return; } g.strokeStyle = YUZEY; g.lineWidth = Math.max(3, G.u * .06); g.lineCap = 'round'; g.stroke();
  }

  /* ---- fışkıran su: ağızdan ardı ardına çıkan parçalar, her biri kendi yolunda düşer (yatay hız sabit, düşey hız yerçekimiyle artar) ---- */
  function Fis(e) { return { e: e, L: [], n: 0, borc: 0, v: -1 }; }
  function fisAdim(f, dt, x, y, v, yer) {                          // v: ağızdaki sürat, yer: düştüğü yükseklik
    var D = 1 / 75; f.L.forEach(function (p) { p.x += p.u * dt; p.y += p.w * dt - YG * dt * dt / 2; p.w -= YG * dt; }); f.borc += dt;
    while (f.borc >= D) { f.borc -= D; f.n++; var s = f.v > .3 && v > .3 ? S.ara(v, f.v, Math.min(1, f.borc / dt)) : v; if (s > .3) f.L.push({ x: x + s * f.borc, y: y - YG * f.borc * f.borc / 2, u: s, w: -YG * f.borc, n: f.n }); } f.v = v;
    f.L = f.L.filter(function (p) { if (p.y > yer) return true; if (!S.az && rnd() < .3 && damla.length < 70) damla.push({ x: p.x, y: yer + .02, vx: (rnd() - .4) * 2.4, vy: 1.4 + rnd() * 2.6, r: .035 + rnd() * .05, yer: yer }); return false; });
  }
  function fisCiz(g, f, yer) {
    var u = G.u, i = 0, L = f.L; while (i < L.length) {
      var j = i, A = [], B = []; while (j < L.length && (j === i || L[j].n - L[j - 1].n === 1)) { var p = L[j], s = Math.hypot(p.u, p.w), e = f.e * Math.sqrt(p.u / s) / 2; A.push([px(p.x - p.w / s * e), py(p.y + p.u / s * e)]); B.push([px(p.x + p.w / s * e), py(p.y - p.u / s * e)]); j++; }
      if (A.length > 1) { S.sekil(g, A.concat(B.reverse()), SU, YUZEY, Math.max(2, u * .045)); g.strokeStyle = BEYAZ; g.lineWidth = Math.max(2, f.e * u * .3); g.lineCap = 'round'; g.beginPath(); for (var k = i; k < j; k++) if (L[k].n % 9 === 0) { var q = L[k], h = Math.hypot(q.u, q.w); g.moveTo(px(q.x), py(q.y)); g.lineTo(px(q.x + q.u / h * .24), py(q.y + q.w / h * .24)); } g.stroke(); } i = j;
    }
  }
  function damlalar(g, dt) { damla = damla.filter(function (d) { d.vy -= YG * dt; d.x += d.vx * dt; d.y += d.vy * dt; return d.y > d.yer - .05; }); damla.forEach(function (d) { S.daire(g, px(d.x), py(d.y), Math.max(2, d.r * G.u), SU, YUZEY, 1.6); }); }

  /* ---- 1. adım: üç delikli kap. Suyun sürati, deliğin üstündeki suyun yüksekliğinden çıkar: v = karekök(2 g derinlik).
     Kap, su boyundan daha yüksek bir masada durur; bu yüzden en alttaki hem en hızlı hem en uzağa gider ---- */
  var H0 = 3.9, ST = 4.05, DEL = [3, 1.68, .35], KW = 2.6, TX = .75, TW = 7.95, K1 = null;
  function siseKur() { damla = []; K1 = { L: H0, acik: false, t: 0, tepsi: .2, f: DEL.map(function () { return Fis(.19); }), tipa: DEL.map(function (h, i) { return { x: .1, y: ST + h, a: 0, vx: [1.75, 3.2, 5.4][i], vy: 2.2 - i * .6, w: 4 - i * 3 }; }) }; }
  function mantar(g, x, y, a) { var u = G.u; g.save(); g.translate(px(x), py(y)); g.rotate(a); S.sekil(g, [[-.12 * u, -.11 * u], [.36 * u, -.17 * u], [.36 * u, .17 * u], [-.12 * u, .11 * u]], '#C79B69', INK, kalin(.055)); g.restore(); }
  function kapResmi(i) { return function (g, x, y, r) { var a = r * .66, b = r * 1.2, X = x - r * .62, Y = y - b / 2, w = Math.max(2.4, r * .1), h = Y + b * [.27, .54, .81][i], jet = function (renk, k) { g.strokeStyle = renk; g.lineWidth = k; g.lineCap = 'round'; g.beginPath(); g.moveTo(X + a, h); g.quadraticCurveTo(X + a + r * .4, h, X + a + r * .52, h + r * .3); g.stroke(); }; g.fillStyle = SU; g.fillRect(X, Y + b * .1, a, b * .9); cizgi(g, [[X, Y], [X, Y + b], [X + a, Y + b], [X + a, Y]], INK, w); jet(INK, r * .3); jet(SU, r * .3 - 1.6 * w); }; }
  var DELIK = [['ust', 'Üstteki delik', kapResmi(0)], ['orta', 'Ortadaki delik', kapResmi(1)], ['alt', 'Alttaki delik', kapResmi(2)]];
  function siseSahne(g, dt) {
    var c = K1, u = G.u, w = kalin(), i, X0 = px(-KW), X1 = px(0), Y0 = py(ST), q = .3 * u, ck = topuz && !c.acik ? topuz.k * .22 : 0;
    if (c.acik) { c.t += dt; c.f.forEach(function (f, i) { var d = c.L - DEL[i], v = d > .015 ? Math.sqrt(2 * YG * d) : 0, m = .021 * v * dt; c.L -= m / KW; c.tepsi += m / TW; fisAdim(f, dt, .2, ST + DEL[i], v, c.tepsi); });
      c.tipa.forEach(function (t, i) { if (!t.yuz) { t.vy -= YG * dt; t.x += t.vx * dt; t.y += t.vy * dt; t.a += t.w * dt; if (t.y <= c.tepsi + .1 && t.vy < 0) { t.yuz = true; t.a %= Math.PI; } } else { t.y = c.tepsi + .1 + (S.az ? 0 : .03 * Math.sin(S.t * 3 + i * 2)); t.a += (0 - t.a) * Math.min(1, dt * 2); t.x = Math.min(TX + TW - .8, t.x + dt * .05); } }); }
    g.fillStyle = YER; g.fillRect(0, py(0), S.w, S.h); cizgi(g, [[-9, py(0)], [S.w + 9, py(0)]], INK, w);
    // masa
    [-3.05, -.2].forEach(function (x) { S.kart(g, px(x), Y0, .34 * u, ST * u, 2, TAHTA2, INK, w); }); S.kart(g, px(-2.9), py(1.5), 2.9 * u, .26 * u, 2, TAHTA2, INK, w); S.kart(g, px(-3.3), Y0, 3.6 * u, .34 * u, .07 * u, TAHTA, INK, w);
    // tepsi: suyun toplandığı kap
    var TY = 1.42, TA = px(TX), TB = px(TX + TW); g.fillStyle = HAVA; g.fillRect(TA, py(TY), TB - TA, TY * u); suYuzu(g, TA, TB, py(c.tepsi), 1, py(.02)); c.tipa.forEach(function (t) { if (c.acik) mantar(g, t.x, t.y, t.a); });
    c.f.forEach(function (f) { fisCiz(g, f); }); suYuzu(g, TA, TB, py(c.tepsi), 1); damlalar(g, dt); cizgi(g, [[TA, py(TY)], [TA, py(.06)], [TB, py(.06)], [TB, py(TY)]], INK, w * 1.3);
    // kap ve içindeki su
    function ic() { g.beginPath(); g.moveTo(X0, py(ST + 4.5)); g.lineTo(X0, Y0 - q); g.quadraticCurveTo(X0, Y0, X0 + q, Y0); g.lineTo(X1 - q, Y0); g.quadraticCurveTo(X1, Y0, X1, Y0 - q); g.lineTo(X1, py(ST + 4.5)); }
    ic(); g.closePath(); g.fillStyle = HAVA; g.fill(); g.save(); ic(); g.closePath(); g.clip(); suYuzu(g, X0 - 4, X1 + 4, py(ST + c.L), 0, Y0 + 9); suYuzu(g, X0 - 4, X1 + 4, py(ST + c.L), 0); g.restore();
    g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = Math.max(3, u * .09); g.lineCap = 'round'; g.beginPath(); g.moveTo(X0 + .36 * u, py(ST + 3.3)); g.lineTo(X0 + .36 * u, py(ST + 1.5)); g.moveTo(X0 + .72 * u, py(ST + 3.3)); g.lineTo(X0 + .72 * u, py(ST + 2.5)); g.stroke();
    ic(); g.strokeStyle = INK; g.lineWidth = w * 1.3; g.lineJoin = 'round'; g.stroke(); DEL.forEach(function (h, i) { g.fillStyle = c.L > h ? SU : HAVA; g.fillRect(X1 - w * .9, py(ST + h + .1), w * 1.9, .2 * u); });
    if (!c.acik) { var kx = topuz ? topuz.tut.x : px(2.2), ky = topuz ? topuz.tut.y : py(ST + 1.7); DEL.forEach(function (h) { cizgi(g, [[px(.45 + ck), py(ST + h)], [kx, ky]], INK, Math.max(2.4, u * .05)); }); DEL.forEach(function (h) { mantar(g, .1 + ck, ST + h, 0); }); if (topuz) topuz.ciz(g); else S.daire(g, kx, ky, 13 * Math.max(.9, S.b), YER, INK, w); }
    if (tahmin !== null) { var fy = ST + DEL[tahmin]; cizgi(g, [[X0 - w, py(fy)], [X0 - .62 * u, py(fy)]], INK, w); S.bayrak(g, X0 - .42 * u, py(fy), Math.max(34, 1.02 * u), -1, INK); }
  }

  /* ---- 2. adım: denize indirilen balon. Suyun itişi derinlikle artar; balonun hacmi basınçla ters orantılı küçülür. 1 birim 5,7 metre ---- */
  var R0 = 1.5, D2 = null;
  function yari(y) { return R0 * Math.pow(1 / (1 + Math.max(0, -y) * .57), 1 / 3); }
  var USTY = -1.45, ALTY = -5.2, IPT = 1.6;
  function balonY() { return S.ara(USTY, ALTY, D2.k); }
  function balik(g, x, y, b, yon, renk) { g.save(); g.translate(x, y); g.scale(yon, 1); g.fillStyle = renk; g.beginPath(); g.ellipse(0, 0, b, b * .5, 0, 0, 7); g.fill(); var s = S.az ? 0 : Math.sin(S.t * 7 + x * .02) * .16; g.beginPath(); g.moveTo(-b * .8, 0); g.lineTo(-b * 1.5, -b * (.5 + s)); g.lineTo(-b * 1.5, b * (.5 - s)); g.closePath(); g.fill(); S.daire(g, b * .5, -b * .1, b * .09, 'rgba(255,255,255,.85)'); g.restore(); }
  function tekne(g, X, Y, b) {
    var w = kalin(), P = function (x, y) { return [X + x * b, Y - y * b]; }; g.lineJoin = 'round'; cizgi(g, [P(-.02, .1), P(-.02, .52)], INK, w * 1.5); cizgi(g, [P(-.02, .5), P(.76, .5)], INK, w * 1.5); cizgi(g, [P(-.02, .3), P(.3, .5)], INK, w);
    S.kart(g, X - .36 * b, Y - .36 * b, .28 * b, .28 * b, 3, BEYAZ, INK, w); S.kart(g, X - .31 * b, Y - .31 * b, .15 * b, .11 * b, 2, SU, INK, w * .7); S.kart(g, X - .4 * b, Y - .41 * b, .36 * b, .06 * b, 2, KIZIL, INK, w);
    g.beginPath(); g.moveTo(X - .52 * b, Y - .13 * b); g.lineTo(X + .42 * b, Y - .13 * b); g.quadraticCurveTo(X + .36 * b, Y + .12 * b, X + .26 * b, Y + .13 * b); g.lineTo(X - .4 * b, Y + .13 * b); g.quadraticCurveTo(X - .5 * b, Y + .08 * b, X - .52 * b, Y - .13 * b); g.closePath(); g.fillStyle = KIZIL; g.fill(); g.strokeStyle = INK; g.lineWidth = w; g.stroke(); cizgi(g, [P(-.45, .04), P(.33, .04)], BEYAZ, Math.max(3, b * .035)); S.daire(g, X + .76 * b, Y - .5 * b, b * .05, BETON, INK, w);
  }
  function denizArka(g) {                                          // gök, derinlik kuşakları, dip
    var u = G.u, P = G.pen, i; g.save(); S.kart(g, P[0], P[1], P[2], P[3], .45 * u, '#EFE9FA', null); g.clip(); g.fillStyle = '#B5E1F4'; g.fillRect(P[0], py(-.35), P[2], P[3]);
    [[-1.9, '#97D0EC'], [-3.9, '#79BCE0'], [-5.9, '#5FA8D3']].forEach(function (k, i) { g.fillStyle = k[1]; g.beginPath(); g.moveTo(P[0], P[1] + P[3]); for (var x = 0; x <= P[2] + 20; x += 20) g.lineTo(P[0] + x, py(k[0]) + Math.sin(x / u * .7 + i * 2 + 2) * .09 * u); g.lineTo(P[0] + P[2], P[1] + P[3]); g.closePath(); g.fill(); });
    g.beginPath(); g.moveTo(P[0], P[1] + P[3]); for (i = 0; i <= 24; i++) g.lineTo(P[0] + P[2] * i / 24, py(-8.35 + .16 * Math.sin(i * .9))); g.lineTo(P[0] + P[2], P[1] + P[3]); g.closePath(); g.fillStyle = '#E3CF9F'; g.fill(); g.restore();
  }
  function denizSahne(g, dt) {
    var u = G.u, w = kalin(), P = G.pen, X = px(G.ipx), y = balonY(), r = yari(y), i, t = S.az ? 0 : S.t, sal = Math.sin(t * 1.3) * .04, d = SU;
    sakla(g, 'deniz', 0, denizArka); g.save(); S.kart(g, P[0], P[1], P[2], P[3], .45 * u); g.clip(); SU = '#B5E1F4'; suYuzu(g, P[0], P[0] + P[2], py(0), 0, py(-.4)); SU = d;
    G.balik.forEach(function (b, i) { var L = P[2] + 4 * u, x = ((b[0] * L + b[3] * t * .35 * u) % L + L) % L - 2 * u; balik(g, P[0] + x, py(b[1] + Math.sin(t * .8 + i) * .1), b[2] * u, b[3] < 0 ? -1 : 1, b[4]); });
    [[.1, 1.1], [.16, .8], [.86, 1.2], [.92, .85]].forEach(function (k, j) { var x = P[0] + P[2] * k[0]; g.strokeStyle = '#3F8F86'; g.lineWidth = Math.max(4, u * .13); g.lineCap = 'round'; g.beginPath(); for (i = 0; i <= 10; i++) g.lineTo(x + Math.sin(i * .7 + t * 1.4 + j) * .09 * u * i / 5, py(-8.3 + k[1] * i / 10)); g.stroke(); });
    suYuzu(g, P[0], P[0] + P[2], py(0), 0); var ty = py(.16 + sal); tekne(g, px(G.ipx) - .76 * 3.5 * u, ty, 3.5 * u);
    // ip, taş, balon; ilk boyu yüzeyde kesik çizgiyle kalır
    var ys = USTY, r0 = yari(ys); if (D2.k > .16) { g.globalAlpha = S.yumusak((D2.k - .16) / .15); g.setLineDash([3, 9]); S.daire(g, X, py(ys), r0 * u, null, INK, Math.max(2.4, u * .05)); g.setLineDash([]); g.globalAlpha = 1; }
    cizgi(g, [[X, ty - .5 * 3.5 * u], [X, py(y + r)]], INK, Math.max(2.6, u * .055)); cizgi(g, [[X, py(y - r)], [X, py(y - r - IPT)]], INK, Math.max(2.6, u * .055));
    var Yt = py(y - r - IPT); S.sekil(g, [[X - .3 * u, Yt], [X + .24 * u, Yt - .04 * u], [X + .46 * u, Yt + .3 * u], [X + .28 * u, Yt + .58 * u], [X - .26 * u, Yt + .6 * u], [X - .47 * u, Yt + .28 * u]], '#8D87A6', INK, w); S.daire(g, X, py(y), r * u, SARI, INK, w); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = Math.max(4, u * .11); g.lineCap = 'round'; g.beginPath(); g.arc(X, py(y), r * u * .7, 3.45, 4.2); g.stroke(); S.sekil(g, [[X, py(y + r) + 2], [X - .15 * u, py(y + r + .2)], [X + .15 * u, py(y + r + .2)]], SARI, INK, w * .8);
    for (i = 0; i < 12; i++) { var a = (i + .5) * Math.PI / 6, yy = y + r * Math.sin(a), L = .215 * Math.max(0, -yy); if (L < .12) continue; var c = Math.cos(a), s = Math.sin(a), q = r + .09; S.ok(g, X + c * (q + L) * u, py(y) - s * (q + L) * u, X + c * q * u, py(y) - s * q * u, KUVVET, Math.max(3.4, u * .1)); }
    g.restore(); S.kart(g, P[0], P[1], P[2], P[3], .45 * u, null, INK, w); if (topuz) { topuz.duzelt(); topuz.ciz(g); }
  }

  /* ---- 3. adım: 12 blok betondan baraj. Suyun bir sırayı itişi derinliğiyle artar; o sıra itiş kadar blok ister ---- */
  var BH = 1.3, IT = 1.19, B3 = null, blokTut = [];
  function barajKur() { damla = []; B3 = { n: [3, 3, 3, 3], L: 0, hal: 'bekle', kir: -1, t: 0, f: Fis(.34), sec: null, kay: 0, al: 0 }; }
  function itis(r) { return IT * Math.max(0, B3.L - r - .5); }
  function barajAdim(dt) {
    var c = B3, i; c.t += dt; if (c.hal === 'dol') { c.L = Math.min(3.9, c.L + dt * 1.5); for (i = 0; i < 4; i++) if (itis(i) > c.n[i]) { c.hal = 'pat'; c.kir = i; c.t = 0; if (G.patladi) G.patladi(i); return; } if (c.L === 3.9) { c.hal = 'dur'; c.t = 0; if (G.durdu) G.durdu(); } }
    if (c.hal === 'pat') { var d = c.L - c.kir - .4; c.kay = Math.min(1, c.kay + dt * 7); if (d > .02) c.L -= .62 * Math.sqrt(d) * dt; fisAdim(c.f, dt, c.n[c.kir] + .1, (c.kir + .5) * BH, d > .03 ? Math.sqrt(2 * YG * d * BH) * .8 : 0, .02); }
    else if (c.f.L.length) fisAdim(c.f, dt, 0, 0, 0, .02); if (c.hal === 'bos') { c.L = Math.max(0, c.L - dt * 5); if (c.L === 0) { c.hal = 'bekle'; c.kir = -1; c.kay = 0; if (G.hazir) G.hazir(); } }
  }
  function blok(g, X, Y, renk) {                                  // (X, Y): sol üst köşe
    var u = G.u, w = kalin(), h = BH * u; S.kart(g, X, Y, u, h, .08 * u, renk || BETON, INK, w); g.fillStyle = BETON2; [[.24, .3, .05], [.62, .22, .035], [.42, .55, .04], [.76, .7, .05], [.22, .78, .035], [.55, .86, .03]].forEach(function (k) { S.daire(g, X + k[0] * u, Y + k[1] * h, k[2] * u, BETON2); });
  }
  function barajSahne(g, dt) {
    barajAdim(dt); var c = B3, u = G.u, w = kalin(), i, j, sal = c.hal === 'pat' && !S.az ? Math.sin(c.t * 60) * .03 * Math.exp(-c.t * 2.5) : 0;
    // uzak tepeler, sol yamaç, göl
    g.fillStyle = '#C6BADC'; g.beginPath(); g.moveTo(px(-7), py(0)); g.quadraticCurveTo(px(-1), py(7.4), px(5), py(0)); g.moveTo(px(1.2), py(0)); g.quadraticCurveTo(px(8), py(6), px(15), py(0)); g.fill();
    if (c.L > .02) { suYuzu(g, px(-5.6), px(.2), py(c.L * BH), 0, py(-.2)); suYuzu(g, px(-5.6), px(.2), py(c.L * BH), 0); }
    g.beginPath(); g.moveTo(-20, S.h + 20); if (S.dik) g.lineTo(-20, py(5.6)); else { g.lineTo(-20, py(.1)); g.lineTo(px(-11.5), py(.1)); if (S.kisa) g.bezierCurveTo(px(-8), py(.1), px(-7), py(4.6), px(-5.75), py(5.45)); else g.bezierCurveTo(px(-8.6), py(.1), px(-7.6), py(4.9), px(-5.8), py(5.5)); g.quadraticCurveTo(px(-5.6), py(5.62), px(-5.35), py(5.6)); }  if (S.dik) g.lineTo(px(-5.35), py(5.6)); g.quadraticCurveTo(px(-4.95), py(5.55), px(-4.85), py(4.3)); g.quadraticCurveTo(px(-4.5), py(.5), px(-3.2), py(0)); g.lineTo(S.w + 20, py(0)); g.lineTo(S.w + 20, S.h + 20); g.closePath(); g.fillStyle = TAS; g.fill(); g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = 'round'; g.stroke();
    g.strokeStyle = TAS2; g.lineWidth = Math.max(3, u * .08); g.lineCap = 'round'; g.beginPath(); [[-5.7, 4.2, .5], [-5.3, 2.4, .6], [-4.5, .9, .5], [-3, -.45, .9], [1.6, -.4, 1.1], [5.2, -.5, .8], [-5.5, 1.1, .6], [-6.6, 2.6, .6], [-7.4, .7, .7]].forEach(function (k) { g.moveTo(px(k[0]), py(k[1])); g.lineTo(px(k[0] + k[2]), py(k[1] - .1)); }); g.stroke(); ev(g, px(G.evx), py(0), 1.5 * u, KIZIL, '#FBEFD9'); fisCiz(g, c.f);
    // suyun duvarı itişi
    if (c.hal !== 'bekle') for (i = 0; i < 8; i++) { var yy = (i + .5) / 2, d = c.L - yy; if (d > .28) S.ok(g, px(-.12 - .47 * d), py(yy * BH), px(-.1), py(yy * BH), KUVVET, Math.max(3.4, u * .095)); }
    // bloklar
    for (i = 0; i < 4; i++) { var son = c.n[i] - (c.sec && c.sec.r === i ? 1 : 0), dx = c.kir === i ? .13 * c.kay + sal : 0; for (j = 0; j < son; j++) blok(g, px(j + dx), py((i + 1) * BH)); }
    if (c.kir >= 0) { var k = c.kir, n = c.n[k], A = [], N = n * 3, y0 = (k + .52) * BH; for (j = 0; j <= N; j++) A.push([px(j / N * (n + .1) + .05), py(y0 + (j % 2 ? .2 : -.2) * (.6 + .4 * Math.sin(j * 5.1)))]); cizgi(g, A, INK, w * 2.4); if (c.hal === 'pat') cizgi(g, A, SU, w * 1.1); }
    if (c.sec) { var h = c.sec, s = Math.max(4, u * .09); if (h.hedef !== null) { g.setLineDash([3, 10]); S.kart(g, px(c.n[h.hedef] - (h.hedef === h.r ? 1 : 0)) + 3, py((h.hedef + 1) * BH) + 3, u - 6, BH * u - 6, .08 * u, 'rgba(255,255,255,.35)', INK, w); g.setLineDash([]); } blok(g, h.x - u / 2, h.y - BH * u / 2, '#E6E2F0'); S.kart(g, h.x - u / 2, h.y - BH * u / 2, u, BH * u, .08 * u, null, TUT, s); }
    else if (c.hal === 'bekle') blokTut.forEach(function (T) { if (T.acik) S.kart(g, T.x - u / 2, T.y - BH * u / 2, u, BH * u, .08 * u, null, TUT, Math.max(4, u * .09)); }); damlalar(g, dt);
  }
  function ev(g, x, y, b, cati, duvar) { var w = kalin(.06); S.kart(g, x - b * .36, y - b * .5, b * .72, b * .5, 2, duvar, INK, w); S.sekil(g, [[x - b * .48, y - b * .48], [x + b * .48, y - b * .48], [x, y - b * .9]], cati, INK, w); S.kart(g, x - b * .09, y - b * .27, b * .18, b * .27, 2, TAHTA2, INK, w * .8); S.kart(g, x + b * .16, y - b * .36, b * .13, b * .13, 1, SU, INK, w * .7); S.kart(g, x - b * .29, y - b * .36, b * .13, b * .13, 1, SU, INK, w * .7); }
  function bloklariKoy() { blokTut.forEach(function (T, r) { T.goster(B3.hal === 'bekle' && B3.n[r] > 1); T.yer(px(B3.n[r] - .5), py((r + .5) * BH)); var cap = Math.max(44, Math.min(1.25 * G.u, 92)); T.el.style.width = T.el.style.height = cap + 'px'; T.el.style.margin = -cap / 2 + 'px 0 0 ' + -cap / 2 + 'px'; }); }

  /* ---- 4. adım: ucu görünmeyen göl, incecik boru, aradaki geçidi tıkayan top. Topu iki yanındaki suyun derinliği iter ---- */
  var GL = 14, BL = .82, PH = .98, GB = -1.5, BX = 4.05, UST = 5.1, BT = 6.45, TX4 = 1.35, DOK = 1.5, D0 = 4.4, K4 = null;
  function kapKur() { K4 = { a: D0, b: D0, x: 0, v: 0, kilit: 0, serbest: false, dok: 0, dolu: 1, ok: 0, egim: 0, bardak: false, gel: 0 }; }
  function kapAdim(dt) {
    var c = K4, n = 8, h = dt / n, i; if (c.dok > 0 && c.egim > .8) { var q = Math.min(c.dok, 1.7 * dt); c.dok -= q; c.b += q / BL; c.dolu = c.dok / DOK; } c.egim += ((c.dok > 0 ? 1 : 0) - c.egim) * Math.min(1, dt * 7); if (c.bardak) c.gel = Math.min(1, c.gel + dt * 3); if (!c.serbest) return; c.ok = Math.min(1, c.ok + dt * 2.6);
    for (i = 0; i < n; i++) { c.v += (12 * (c.a - c.b) - 11 * c.v) * h; var d = c.v * h; if (c.x + d < -2.2 || c.x + d > 1.7) { d = 0; c.v = 0; } c.x += d; c.a -= d * PH / GL; c.b += d * PH / BL; }      // top gölün suyunu iterse göl yükselir, boru alçalır
  }
  function yonResmi(k) { return function (g, x, y, r) { var R = r * (k ? .36 : .5), X = x - k * r * .34; S.daire(g, X, y, R, KIZIL); g.fillStyle = '#F4D9E0'; g.fillRect(X - R * .22, y - R * .95, R * .44, R * 1.9); S.daire(g, X, y, R, null, INK, Math.max(2.2, r * .1)); if (k) S.ok(g, X + k * R * 1.35, y, x + k * r * .82, y, INK, Math.max(2.6, r * .13)); }; }
  var YON = [['sol', 'Sola kayar', yonResmi(-1)], ['dur', 'Kıpırdamaz', yonResmi(0)], ['sag', 'Sağa kayar', yonResmi(1)]];
  function agac(g, x, y, b) { S.kart(g, x - b * .05, y - b * .4, b * .1, b * .42, 1, TAHTA2, INK, kalin(.05)); [[-.2, .52, .2], [.2, .52, .2], [0, .76, .25]].forEach(function (k) { S.daire(g, x + b * k[0], y - b * k[1], b * k[2] + kalin(.05), INK); }); [[-.2, .52, .2], [.2, .52, .2], [0, .76, .25]].forEach(function (k) { S.daire(g, x + b * k[0], y - b * k[1], b * k[2], CIM2); }); }
  function kapSahne(g, dt) {
    kapAdim(dt); var c = K4, u = G.u, w = kalin(), X = px(TX4 + c.x), Y = py(PH / 2), GY = py(UST), KX = px(GB) + .34 * u, kx = px(TX4);
    // toprak kesiti: solu göl, ortasında geçit, sağında boru
    g.fillStyle = TAS; g.fillRect(-20, GY, S.w + 40, S.h); g.fillStyle = CIM; g.fillRect(KX, GY - .02 * u, S.w, .32 * u);
    [[.2, 3.5, .26], [2.6, 3.9, .28], [-.4, 2.3, .22], [3.1, 2.3, .24], [2.2, 1.7, .18], [6.1, 3.4, .3], [6.7, 1.6, .22], [5.7, .6, .2], [-3.4, -.62, .22], [2.6, -.6, .22], [6.4, -.5, .2]].forEach(function (k) { S.oval(g, px(k[0]), py(k[1]), k[2] * u, k[2] * .7 * u, .3, TAS2); });
    agac(g, px(-.35), GY, 1.75 * u); if (!S.dik) agac(g, px(6.1), GY, 1.15 * u);
    function oyuk(ac) { g.beginPath(); g.moveTo(-20, py(0)); g.lineTo(px(BX + BL), py(0)); g.lineTo(px(BX + BL), py(BT)); g[ac ? 'moveTo' : 'lineTo'](px(BX), py(BT)); g.lineTo(px(BX), py(PH)); g.lineTo(px(GB), py(PH)); g.quadraticCurveTo(px(GB) + .03 * u, py(3), KX, GY); if (!ac) { g.lineTo(KX, GY - .1 * u); g.lineTo(-20, GY - .1 * u); g.closePath(); } }
    g.save(); oyuk(false); g.clip(); g.fillStyle = KAGIT; g.fillRect(-20, GY - u, KX + 40, 3 * u); g.fillStyle = HAVA; g.fillRect(px(BX), py(BT), BL * u, BT * u); suYuzu(g, -20, KX + 4, py(c.a), 0, py(-.1)); g.fillStyle = SU; g.fillRect(px(GB) - 4, py(PH), px(BX) - px(GB) + 8, PH * u + 9);
    if (c.dok > 0 && c.egim > .8) { g.fillStyle = SU; g.fillRect(px(BX + BL * .42), py(BT), .2 * u, (BT - c.b) * u + 4); } suYuzu(g, px(BX) - 2, px(BX + BL) + 2, py(c.b), 2, py(-.1)); suYuzu(g, -20, KX + 4, py(c.a), 0); suYuzu(g, px(BX) - 2, px(BX + BL) + 2, py(c.b), 2);
    g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = Math.max(3, u * .08); g.lineCap = 'round'; g.beginPath(); [[-5.6, 3.3, 1.2], [-3.6, 2.4, .9], [-6.7, 1.5, 1.1], [-9.6, 2.6, 1.2], [-11.8, 1.3, 1], [-4.4, .9, .8]].forEach(function (k) { g.moveTo(px(k[0]), py(k[1])); g.lineTo(px(k[0] + k[2]), py(k[1])); }); g.stroke(); g.restore();
    cizgi(g, [[KX, GY], [px(BX), GY]], INK, w); cizgi(g, [[px(BX + BL), GY], [S.w + 20, GY]], INK, w); oyuk(true); g.strokeStyle = INK; g.lineWidth = w * 1.2; g.lineJoin = g.lineCap = 'round'; g.stroke();
    g.setLineDash([2, 9]); cizgi(g, [[KX + .1 * u, py(c.a)], [px(BX + BL) - w, py(c.a)]], INK, Math.max(2.4, u * .045)); g.setLineDash([]);      // gölün su boyu: boruyla karşılaştırmak için
    // gölde kayık: tahmin bayrağı onun direğidir
    var tx = px(-5.4), ty = py(c.a) + (S.az ? 0 : Math.sin(S.t * 1.4) * .04 * u); if (tahmin) S.pankart(g, tx, ty - .12 * u, G.pan, tahmin, INK, 1); g.beginPath(); g.moveTo(tx - 1.05 * u, ty - .42 * u); g.quadraticCurveTo(tx, ty - .22 * u, tx + 1.05 * u, ty - .42 * u); g.quadraticCurveTo(tx + .8 * u, ty + .26 * u, tx + .45 * u, ty + .28 * u); g.lineTo(tx - .45 * u, ty + .28 * u); g.quadraticCurveTo(tx - .8 * u, ty + .26 * u, tx - 1.05 * u, ty - .42 * u); g.closePath(); g.fillStyle = TAHTA; g.fill(); g.strokeStyle = INK; g.lineWidth = w; g.stroke();
    // kilit çubuğu, top, itişler
    g.fillStyle = TAS2; g.fillRect(kx - .17 * u, GY + w * .4, .34 * u, (UST - PH) * u - w); var ka = py(PH * .62 + 1.3 * c.kilit); S.kart(g, kx - .09 * u, py(UST + .95 + 1.3 * c.kilit), .18 * u, (UST + .95 - PH * .62) * u, .05 * u, BETON, INK, w * .8);
    S.daire(g, X, Y, PH * u / 2 - w * .3, KIZIL); g.save(); g.beginPath(); g.arc(X, Y, PH * u / 2 - w * .6, 0, 7); g.clip(); g.translate(X, Y); g.rotate(c.x / (PH / 2)); g.fillStyle = '#F4D9E0'; g.fillRect(-.11 * u, -u, .22 * u, 2 * u); g.restore(); S.daire(g, X, Y, PH * u / 2 - w * .3, null, INK, w); if (c.kilit < .1) S.kart(g, kx - .09 * u, ka - .3 * u, .18 * u, .3 * u, .05 * u, BETON, INK, w * .8);
    if (c.ok > 0) { var s = .38 * c.ok, r = PH / 2 + .1; S.ok(g, X - (r + c.a * s) * u, Y, X - r * u, Y, KUVVET, Math.max(4, u * .13)); S.ok(g, X + (r + c.b * s) * u, Y, X + r * u, Y, KUVVET, Math.max(4, u * .13)); }
    if (topuz && !c.serbest) topuz.ciz(g); else S.daire(g, kx, py(UST + .95 + 1.3 * c.kilit), 11 * Math.max(.9, S.b), YER, INK, w);
    if (c.gel > 0) { var sk = S.dik ? 1.05 : 1.3, s4 = sk * u, dl = c.dolu; g.save(); g.globalAlpha = c.gel; var gx = S.dik ? 5.02 : BX + BL + 1.05, gy = S.dik ? 8.35 : 7.62; g.translate(px(S.ara(gx, BX + BL * .52 + .516 * sk, c.egim)), py(S.ara(gy, BT + .38 + .52 * sk, c.egim))); g.rotate(-1.75 * c.egim); var B = [[-.42, -.6], [.42, -.6], [.34, .55], [-.34, .55]].map(function (p) { return [p[0] * s4, p[1] * s4]; }); S.sekil(g, B, HAVA); if (dl > .03) S.sekil(g, [[(-.34 - .066 * dl) * s4, (.55 - .95 * dl) * s4], [(.34 + .066 * dl) * s4, (.55 - .95 * dl) * s4], B[2], B[3]], SU); cizgi(g, [B[0], B[3], B[2], B[1]], INK, w); g.restore(); }
  }

  /* ---- 5. adım: tepedeki su deposu ve aşağıdaki köy ---- */
  function depoSahne(g) {
    var u = G.u, w = kalin(), t = S.az ? 0 : S.t, yol = function () { g.beginPath(); g.moveTo(-20, py(0)); g.lineTo(px(-1.2), py(0)); g.bezierCurveTo(px(1.6), py(0), px(1.7), py(4), px(4.2), py(4)); g.bezierCurveTo(px(5.8), py(4), px(6.6), py(3.6), S.w + 20, py(2.7)); }; S.gunes(g, px(-2.2), py(G.gy), G.gr); g.fillStyle = '#C6BADC'; g.beginPath(); g.moveTo(-20, py(0)); g.quadraticCurveTo(px(-5), py(3.6), px(-1), py(1.2)); g.quadraticCurveTo(px(1), py(.4), px(3), py(0)); g.closePath(); g.fill();
    // depo: ayaklar, gövde, külah
    [[-1.05, 3.9], [-.35, 4], [.35, 4], [1.05, 3.85]].forEach(function (k) { cizgi(g, [[px(4.5 + k[0]), py(k[1])], [px(4.5 + k[0] * .86), py(5.6)]], INK, w * 1.7); }); cizgi(g, [[px(3.5), py(4.2)], [px(5.4), py(5.4)]], INK, w); cizgi(g, [[px(5.5), py(4.2)], [px(3.6), py(5.4)]], INK, w); S.kart(g, px(3.25), py(7.7), 2.5 * u, 2.2 * u, .16 * u, BETON, INK, w); g.save(); S.kart(g, px(3.25), py(7.7), 2.5 * u, 2.2 * u, .16 * u); g.clip(); g.fillStyle = SU; g.fillRect(px(3.2), py(7), 2.6 * u, 1.6 * u); cizgi(g, [[px(3.2), py(7)], [px(5.8), py(7)]], YUZEY, w * .8); g.restore(); S.kart(g, px(3.25), py(7.7), 2.5 * u, 2.2 * u, .16 * u, null, INK, w); S.sekil(g, [[px(3), py(7.68)], [px(6), py(7.68)], [px(4.5), py(8.7)]], KIZIL, INK, w);
    yol(); g.lineTo(S.w + 20, S.h + 20); g.lineTo(-20, S.h + 20); g.closePath(); g.fillStyle = CIM; g.fill(); yol(); g.strokeStyle = INK; g.lineWidth = w; g.stroke();
    // toprağın altından köye inen boru
    [[INK, .3 * u + 2 * w * .8], [SU, .3 * u]].forEach(function (k) { g.strokeStyle = k[0]; g.lineWidth = k[1]; g.lineCap = 'butt'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(px(4.5), py(5.55)); g.lineTo(px(4.5), py(3.2)); g.bezierCurveTo(px(4.4), py(1), px(3.2), py(-.75), px(1), py(-.75)); g.lineTo(px(-2.55), py(-.75)); g.lineTo(px(-2.55), py(.3)); g.stroke(); }); [[2.1, 1.75, 1.05], [6.3, 3.4, 1.25]].forEach(function (k) { agac(g, px(k[0]), py(k[1]), k[2] * 1.2 * u); });
    ev(g, px(-5.1), py(0), 2.5 * u, KIZIL, '#FBEFD9'); ev(g, px(-.15), py(0), 2.3 * u, '#7A5BA6', '#F7E6EC');
    // çeşme
    var cx = px(-2.55); S.kart(g, cx - .55 * u, py(1.75), 1.1 * u, 1.75 * u, .1 * u, BETON, INK, w); S.kart(g, cx - .7 * u, py(1.95), 1.4 * u, .3 * u, .08 * u, KIZIL, INK, w); cizgi(g, [[cx, py(1.15)], [cx - .62 * u, py(1.15)], [cx - .62 * u, py(1.0)]], INK, w * 2.2); g.beginPath(); g.moveTo(cx - .62 * u, py(.95)); for (var i = 0; i <= 10; i++) g.lineTo(cx - .62 * u + Math.sin(i * 1.3 - t * 14) * .02 * u, py(.95 - .06 * i)); g.strokeStyle = SU2; g.lineWidth = Math.max(4, u * .13); g.stroke(); S.kart(g, cx - 1.2 * u, py(.38), 1.1 * u, .38 * u, .06 * u, BETON2, INK, w); g.fillStyle = SU; g.fillRect(cx - 1.2 * u + w, py(.34), 1.1 * u - 2 * w, .1 * u);
  }

  function ciz(g, dt) { g.fillStyle = KAGIT; g.fillRect(0, 0, S.w, S.h); if (G.bak) G.bak(dt); ({ sise: siseSahne, deniz: denizSahne, duvar: barajSahne, kap: kapSahne, depo: depoSahne })[sahne](g, dt); }

  function yerles() {
    var ust = S.dik ? S.ust + 6 : S.kisa ? 38 : 50, alt = S.h - (S.dik ? S.altta + 4 : S.kisa ? 10 : 16), en = S.dik ? S.w - 14 : S.w * .585, orta = S.dik ? S.w / 2 : S.w * .697, u;
    function kur(h, w, y0, x0, k) { u = G.u = Math.min((alt - ust) / h, en / w); G.x = orta - (x0 || 0) * u; G.y = alt - ((alt - ust) - h * u) * (k === undefined ? (S.dik ? .42 : .5) : k) - y0 * u; }
    if (sahne === 'sise') { if (!S.dik) alt = S.h - (S.kisa ? 74 : S.sinir(S.h * .172, 106, 146)); kur(8.75, 12.9, 0, 2.35, S.dik ? .3 : 0); }
    if (sahne === 'deniz') { if (S.kisa) ust = 58; var W = S.dik ? S.w - 20 : S.w * .5, H = alt - ust; if (S.dik) H = Math.min(H, W * 1.25); u = G.u = H / 10.9; G.pen = [orta - W / 2 + (S.dik ? 0 : S.w * .02), S.dik ? ust + (alt - ust - H) * .4 : ust, W, H]; G.x = G.pen[0] + W / 2; G.y = G.pen[1] + 2.15 * u; G.ipx = S.dik ? 1.1 : 1.3; G.balik = [[.12, -2.4, .3, 1, '#6FB3D9'], [.55, -4.7, .42, -1, '#4F98C6'], [.8, -6.9, .34, 1, '#3F86B6'], [.3, -7.1, .24, -1, '#3F86B6'], [.92, -3.1, .22, 1, '#6FB3D9']]; }
    if (sahne === 'duvar') { kur(S.dik ? 7.7 : 7.9, S.dik ? 13 : 13.2, 1, 1.05); G.evx = 6.75; bloklariKoy(); }
    if (sahne === 'kap') { if (!S.dik) alt = S.h - (S.kisa ? 74 : S.sinir(S.h * .172, 106, 146)); if (S.kisa) ust = 54; kur(S.dik ? 10 : 8.5, S.dik ? 12.1 : 14.1, S.dik ? .9 : 0, S.dik ? -.35 : -.55, S.dik ? .42 : 0); G.pan = S.sinir(1.25 * u, 46, 92); }
    if (sahne === 'depo') { if (S.kisa) ust = 50; kur(S.dik ? 10.6 : 10.6, 13.6, S.dik ? 1.6 : 1.7, .25, S.dik ? .1 : .5); G.gr = S.sinir(.62 * u, 18, 46); G.gy = 7.1; }
    if (topuz) topuz.duzelt();
  }
  function sifirla(s) { sahne = s; tahmin = null; topuz = null; blokTut = []; damla = []; G.bak = G.patladi = G.durdu = G.hazir = null; yerles(); }

  var adimlar = [
    /* 1. Üç delik */
    { gir: function () {
        siseKur(); sifirla('sise'); var self = this, mesgul = false; S.de('Üç tıpa birden çıkarsa su en hızlı hangi delikten fışkırır?'); S.resimli(DELIK, sec);
        function sec(k) {
          tahmin = { ust: 0, orta: 1, alt: 2 }[k]; S.de('İpi çek, üç tıpa birden çıksın.');
          topuz = S.topuz({ ad: 'Tıpaların ipi', k: 0, ink: INK, ray: false, adim: .4, yer: function () { return [px(2.2), py(ST + 1.7), px(3.9), py(ST + 1.7)]; }, deg: function (k) { if (k > .6) cikar(); }, birak: function () { if (!K1.acik) { if (topuz.k < .06) cek(); else topuz.koy(0); } } }); self.ileri = cek;
        }
        function cek() { if (!mesgul && !K1.acik) { mesgul = true; S.yuru(topuz.k, 1, 420, function (k) { if (!K1.acik) topuz.koy(k); }); } return true; }
        function cikar() { if (K1.acik) return; K1.acik = true; topuz.tut.goster(false); S.sonra(2300, function () { S.de(tahmin === 2 ? 'Bildin: En hızlı alttakinden fışkırdı!' : 'En hızlı alttakinden fışkırdı!', 'Derindeki suyu, üstündeki su sıkıştırıyor.'); S.devam(); }); }
        this.ileri = function () { S.resimsil(); sec('alt'); };
      } },
    /* 2. Derine inen balon */
    { gir: function () {
        D2 = { k: 0 }; sifirla('deniz'); var bitti = false, mesgul = false, bek = 0; S.de('Balonu derine indir. Su onu hangi yandan itiyor?', 'Oklara bak.');
        topuz = S.topuz({ ad: 'Balonun ipi', k: 0, ink: INK, ray: false, adim: .08, yer: function () { var d = yari(USTY) + .95; return [px(G.ipx), py(USTY + d), px(G.ipx), py(ALTY + d)]; }, deg: function (k) { D2.k = k; } });
        G.bak = function (dt) { if (D2.k < .9) { bek = 0; return; } bek += dt; if (bek < .55) return; G.bak = null; bitti = true; S.de('Su her yandan itiyor, derinde daha kuvvetli.', 'Balon bu yüzden küçüldü.'); S.devam(); };
        this.ileri = function () { if (!bitti && !mesgul) { mesgul = true; S.yuru(topuz.k, 1, 1700, topuz.koy, function () { mesgul = false; }); } return true; };
      } },
    /* 3. Barajı kur */
    { gir: function () {
        barajKur(); sifirla('duvar'); var mesgul = false, bitti = false, AD = ['En alttaki sıra', 'Alttan ikinci sıra', 'Üstten ikinci sıra', 'En üstteki sıra']; S.de('12 blokla bir baraj ördün. Suyu tutabilecek mi?'); S.dugme('Su doldur', dol);
        function gorus(b) { if (b) bloklariKoy(); else blokTut.forEach(function (T) { T.goster(false); }); }
        for (var r = 0; r < 4; r++) (function (r) { var T = S.tut({ ad: (r + 1) + '. sıranın son bloğu', cap: 60, basla: function () { if (!mesgul) B3.sec = { r: r, x: T.x, y: T.y, hedef: r }; }, cek: function (x, y) { if (B3.sec) tasi(x, y); }, birak: function () { var h = B3.sec; B3.sec = null; if (h && h.hedef !== null && h.hedef !== r) koy(r, h.hedef); bloklariKoy(); },
          tus: function (dx, dy) { var h = r - dy; if (!mesgul && dy && h >= 0 && h < 4 && B3.n[r] > 1) { koy(r, h); bloklariKoy(); } } }); blokTut.push(T); })(r);
        function tasi(x, y) { var h = B3.sec, X = (x - G.x) / G.u, Y = (G.y - y) / G.u; h.x = S.sinir(x, px(-4), px(8)); h.y = S.sinir(y, py(6.2), py(.3)); blokTut[h.r].yer(h.x, h.y); var s = S.sinir(Math.floor(Y / BH), 0, 3); h.hedef = X > -1.4 && X < 9 && (B3.n[s] < 6 || s === h.r) ? s : null; }
        function koy(a, b) { if (B3.n[a] < 2 || B3.n[b] > 5) return; B3.n[a]--; B3.n[b]++; if (!mesgul) S.dugme('Su doldur', dol); }
        function dol() { if (mesgul || B3.hal !== 'bekle') return; mesgul = true; B3.sec = null; S.dugme(null); gorus(false); B3.hal = 'dol'; }
        bloklariKoy(); blokTut.forEach(function (T) { T.goster(false); });
        G.patladi = function (i) { S.sonra(500, function () { S.de(AD[i] + ' dayanamadı.', i < 2 ? 'Üstten blok al, oraya koy.' : 'Oraya bir blok daha koy.'); }); S.sonra(2300, function () { B3.hal = 'bos'; }); };
        G.hazir = function () { mesgul = false; gorus(true); };
        G.durdu = function () { bitti = true; S.sonra(800, function () { S.de('Dayandı! Altı kalın, üstü ince duvar yetti.', 'Beton aynı, yalnız yeri değişti.'); S.devam(); }); };
        this.ileri = function () {
          if (mesgul || bitti || B3.hal !== 'bekle') return true; mesgul = true; var H = [5, 4, 2, 1], L = []; B3.sec = null; var n = B3.n.slice(); for (var k = 0; k < 14; k++) { var a = -1, b = -1; for (var i = 3; i >= 0; i--) if (n[i] > H[i] && a < 0) a = i; for (i = 0; i < 4; i++) if (n[i] < H[i] && b < 0) b = i; if (a < 0 || b < 0) break; n[a]--; n[b]++; L.push([a, b]); }
          gorus(false); S._yol = S.t + L.length * .5; (function siradaki() { if (!L.length) { mesgul = false; dol(); return; } var h = L.shift(), x0 = px(B3.n[h[0]] - .5), y0 = py((h[0] + .5) * BH), x1 = px(B3.n[h[1]] + .5), y1 = py((h[1] + .5) * BH); B3.sec = { r: h[0], x: x0, y: y0, hedef: h[1] }; S.yuru(0, 1, 430, function (q) { if (B3.sec) { B3.sec.x = S.ara(x0, x1, q) + Math.sin(q * Math.PI) * G.u * .8; B3.sec.y = S.ara(y0, y1, q); } }, function () { B3.sec = null; B3.n[h[0]]--; B3.n[h[1]]++; siradaki(); }); })(); return true;
        };
      } },
    /* 4. Adını koy: göl ile boru */
    { gir: function () {
        kapKur(); sifirla('kap'); var self = this, mesgul = false, bildi = false; S.de('Göl kocaman, boru incecik ama derinlikleri aynı. Top hangi yana kayar?'); S.resimli(YON, sec);
        function sec(k) {
          bildi = k === 'dur'; YON.forEach(function (o) { if (o[0] === k) tahmin = o[2]; }); S.de('Kilidi yukarı çek, topu serbest bırak.');
          topuz = S.topuz({ ad: 'Kilit', k: 0, ink: INK, ray: false, adim: .4, yer: function () { var x = px(TX4), y = py(UST + .95); return [x, y, x, y - 1.3 * G.u]; }, deg: function (k) { K4.kilit = k; if (k > .75) ac(); }, birak: function () { if (!K4.serbest) { if (topuz.k < .06) cek(); else topuz.koy(0); } } }); self.ileri = cek;
        }
        function cek() { if (!mesgul && !K4.serbest) { mesgul = true; S.yuru(topuz.k, 1, 420, function (k) { if (!K4.serbest) topuz.koy(k); }); } return true; }
        function ac() { if (K4.serbest) return; K4.serbest = true; S.yuru(K4.kilit, 1, 160, function (k) { K4.kilit = k; }); topuz.tut.goster(false); S.sonra(1500, function () { S.de((bildi ? 'Bildin: ' : '') + 'Top kıpırdamadı, kuvvetler eşit.', 'Peki boruya bir bardak su eklersek?'); K4.bardak = true; S.dugme('Su ekle', ekle); }); }
        function ekle() { S.dugme(null); K4.dok = DOK; S.sonra(4000, function () { S.de('Top kaydı, derinlikler eşitlenince durdu.', 'Basıncı suyun çokluğu değil, derinliği belirler.'); S.devam(); }); }
        this.ileri = function () { S.resimsil(); sec('dur'); };
      } },
    /* 5. Son soru */
    { son: true, gir: function () {
        sifirla('depo'); S.de('Köyün su deposu neden tepeye kurulur?', 'Yanındakiyle konuş.');
        S.bitir({ devam: [{ ad: 'Basınç laboratuvarı', baslik: 'PhET: Basınç', phet: 'https://phet.colorado.edu/sims/html/under-pressure/latest/under-pressure_tr.html' }] });
      } }
  ];
  S.kur({ sutun: true, kagit: KAGIT, altyazi: INK, odak: INK, yerles: yerles, ciz: ciz, adimlar: adimlar });
  window.__D = { G: G, K1: function () { return K1; }, D2: function () { return { k: D2.k, y: balonY(), r: yari(balonY()) }; }, B3: function () { return B3; }, K4: function () { return K4; }, tut: function () { return blokTut.map(function (T) { return [T.x, T.y, T.acik]; }); }, topuz: function () { return topuz; } };
})();

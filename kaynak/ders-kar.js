// başlık: Kar ayakkabısı neden kara gömülmez?
// araç
(function () {
  'use strict';
  var KAGIT = '#A8C8EA', INK = '#17304F', BEYAZ = '#FFFFFF', TEPE = '#97BAE1', CAM = '#86ABD6', KAR2 = '#DDE9F7', DUVAR = '#C5D8EF', KUVVET = '#D3315F', TAHTA = '#D9A566', TAHTA2 = '#A8743C', KABUK = '#94623F', KABUK2 = '#6C4226', OZ = '#EFCB95', HALKA = '#B88450', BOT = '#7A4B3A', DEMIR2 = '#C3CBD9', KIZIL = '#C8324B', MASA = '#8DB1DA', TEN = '#F0BF98', KUM = '#F0DCA9', KUM2 = '#DCC284', FIL = '#9CACC9', FIL2 = '#8294B5';
  var G = {}, sahne = 'atla', tahmin = null, topuz = null, toz = [], rnd = S.rasgele(41);
  var px = function (x) { return G.x + x * G.u; }, py = function (y) { return G.y - y * G.u; };
  function kalin(k) { return Math.max(3, G.u * (k || .065)); }
  var SAK = {};
  function sakla(g, ad, an, is) {                                  // kıpırdamayan arka plan bir kez çizilir, her karede hazır resim basılır
    var o = Math.min(2, window.devicePixelRatio || 1), k = [S.w, S.h, o, G.u, G.x, G.y, an].join(), c = SAK[ad] = SAK[ad] || { t: document.createElement('canvas') }, q; if (c.k !== k) { c.k = k; c.t.width = Math.round(S.w * o); c.t.height = Math.round(S.h * o); q = c.t.getContext('2d', { alpha: false }); q.scale(o, o); q.fillStyle = KAGIT; q.fillRect(0, 0, S.w, S.h); is(q); } g.drawImage(c.t, 0, 0, S.w, S.h);
  }

  /* ---- ortak çizimler ---- */
  function cam(g, x, y, b) { g.fillStyle = CAM; g.fillRect(x - b * .035, y - b * .3, b * .07, b * .32); [[.14, .3], [.38, .25], [.6, .19]].forEach(function (k) { S.sekil(g, [[x - b * k[1], y - b * k[0]], [x + b * k[1], y - b * k[0]], [x, y - b * (k[0] + .4)]], CAM, CAM, b * .03); }); }
  // ağırlığın bir parçası: aşağı bakan ok. (x, y) üst kenarının ortası
  function parca(g, x, y, e, h) { S.sekil(g, [[x - e / 2, y], [x, y + h * .42], [x + e / 2, y], [x + e / 2, y + h * .58], [x, y + h], [x - e / 2, y + h * .58]], KUVVET, KUVVET, Math.max(1, h * .06)); }
  function sutunlar(g, n, adet, y, x0, k) {                        // n yan yana kare, her birinde adet parça; k: yükün ne kadarı bindi
    var u = G.u; g.globalAlpha = S.sinir(k * 1.4 - .2, 0, 1); for (var i = 0; i < n; i++) for (var j = 0; j < adet; j++) parca(g, x0 + (i - (n - 1) / 2) * u, y + (.14 + j * .42 * S.ara(.6, 1, k)) * u, .62 * u, .4 * u); g.globalAlpha = 1;
  }

  /* ---- kışlık giysili çocuklar. b: boy, (x, y): ayakların ortası ---- */
  var OGLAN = { sac: '#2E2230', ten: '#C98F63', ust: '#C2415B', alt: '#3D4E7C', bere: '#2F62B5', bere2: '#CFE0F7', atki: '#F2C94C' }, KIZ = { tip: 'uzun', sac: '#5A3220', ten: '#EDBB94', ust: '#2E8B7A', alt: '#4B3F72', bere: '#8E5BB5', bere2: '#EBDCF6', atki: '#F2C94C' };
  function bot(g, x, y, b, w) {
    g.save(); g.translate(x, y); g.beginPath(); g.moveTo(-.078 * b, 0); g.lineTo(-.07 * b, -.15 * b); g.lineTo(.055 * b, -.15 * b); g.lineTo(.056 * b, -.088 * b); g.quadraticCurveTo(.118 * b, -.082 * b, .118 * b, 0); g.closePath(); g.fillStyle = BOT; g.fill(); g.strokeStyle = INK; g.lineWidth = w; g.stroke();
    g.lineWidth = w * 2.1; g.beginPath(); g.moveTo(-.07 * b, -w * .5); g.lineTo(.11 * b, -w * .5); g.stroke(); S.kart(g, -.088 * b, -.188 * b, .162 * b, .052 * b, .024 * b, '#F7F2EA', INK, w * .9); g.restore();
  }
  function raket(g, x, y, r, w) {                                  // kar ayakkabısı: ahşap çember, içi ip örgü; biraz üstten görünür
    var q = r * .27; g.save(); g.translate(x, y - q * .82); S.oval(g, 0, 0, r, q, 0, '#FBF1D8', INK, w * 3.3); g.save(); g.beginPath(); g.ellipse(0, 0, r, q, 0, 0, 7); g.clip(); g.strokeStyle = TAHTA2; g.lineWidth = Math.max(1.3, w * .5); g.beginPath(); for (var i = -3; i <= 3; i++) { g.moveTo(i * r * .3 - q * .6, -q); g.lineTo(i * r * .3 + q * .6, q); g.moveTo(i * r * .3 + q * .6, -q); g.lineTo(i * r * .3 - q * .6, q); } g.stroke(); g.restore(); S.oval(g, 0, 0, r, q, 0, null, TAHTA, w * 1.5); g.restore();
  }
  function kisi(g, k, x, y, b, o) {
    var w = Math.max(2.4, b * .022), A = o.ayak, P = { ink: INK, el: o.el, ayak: A, egim: o.egim || 0, saskin: o.saskin, agiz: o.agiz, bak: o.bak }, i; for (i in k) P[i] = k[i];
    function yerel(is) { g.save(); g.translate(x, y); g.rotate(P.egim); g.lineJoin = g.lineCap = 'round'; is(); g.restore(); }
    if (o.raket) yerel(function () { A.forEach(function (f) { raket(g, (f[0] + .015) * b, -f[1] * b, b * .186, w); }); });
    S.cocuk(g, x, y, b, P);
    yerel(function () {
      A.forEach(function (f) { bot(g, f[0] * b, -f[1] * b - (o.raket ? b * .034 : 0), b, w); }); var r = .135 * b, Y = -.87 * b;
      [0, 1].forEach(function (i) {                                // montun kolları ve eldivenler
        var s = i ? .125 : -.125, h = o.el[i], q = Math.max(0, .36 - Math.hypot(h[0] - s, h[1] - .69)) * .9; [[.07 * b + 2 * w, INK], [.07 * b, k.ust]].forEach(function (c) { g.strokeStyle = c[1]; g.lineWidth = c[0]; g.beginPath(); g.moveTo(s * b, -.68 * b); g.quadraticCurveTo(((s + h[0]) / 2 + (i ? .5 : -.5) * q) * b, -((.68 + h[1]) / 2 - q) * b, h[0] * b, -h[1] * b); g.stroke(); }); S.daire(g, h[0] * b, -h[1] * b, .053 * b, k.atki, INK, w);
      });
      S.kart(g, .035 * b, -.735 * b, .075 * b, .19 * b, .02 * b, k.atki, INK, w); S.kart(g, -.135 * b, -.77 * b, .27 * b, .078 * b, .036 * b, k.atki, INK, w);
      g.beginPath(); g.arc(0, Y - r * .4, r * 1.1, Math.PI, 0); g.closePath(); g.fillStyle = k.bere; g.fill(); g.strokeStyle = INK; g.lineWidth = w; g.stroke(); S.daire(g, 0, Y - r * 1.62, r * .31, k.bere2, INK, w); S.kart(g, -r * 1.22, Y - r * .74, r * 2.44, r * .46, r * .2, k.bere2, INK, w);
    });
  }

  /* ---- kar: önden kesilmiş gibi; basılan yerde çukur açılır. L: [{a, b, d}] soldan sağa ---- */
  function karCiz(g, L) {
    var u = G.u, Y = py(0), w = kalin(.075), i;
    L.forEach(function (c) { if (c.d > .01) { g.fillStyle = DUVAR; g.fillRect(px(c.a), Y - 1, (c.b - c.a) * u, c.d * u + 2); } });
    return function () {                                          // çocuklar çizildikten sonra: karın kendisi
      function yol() { g.beginPath(); g.moveTo(-20, Y); L.forEach(function (c) { if (c.d <= .01) return; var k = Math.min(.13, c.d * .5) * u, a = px(c.a), b = px(c.b), D = Y + c.d * u; g.lineTo(a - .34 * u, Y); g.quadraticCurveTo(a - .1 * u, Y - k, a, Y + k * .5); g.lineTo(a, D); g.lineTo(b, D); g.lineTo(b, Y + k * .5); g.quadraticCurveTo(b + .1 * u, Y - k, b + .34 * u, Y); }); g.lineTo(S.w + 20, Y); }
      yol(); g.lineTo(S.w + 20, S.h + 20); g.lineTo(-20, S.h + 20); g.closePath(); g.fillStyle = BEYAZ; g.fill();
      g.strokeStyle = KAR2; g.lineCap = 'round'; g.lineWidth = Math.max(3, u * .1); G.izler.forEach(function (c) { if (L.some(function (p) { return c[0] < p.b + .3 && c[0] + c[2] > p.a - .3 && c[1] < p.d + 2.1; })) return; g.beginPath(); g.moveTo(px(c[0]), Y + c[1] * u); g.lineTo(px(c[0] + c[2]), Y + c[1] * u); g.stroke(); });
      L.forEach(function (c) { if (c.d > .02) { var h = Math.min(.5, .1 + c.d * .28) * u; g.beginPath(); g.moveTo(px(c.a), Y + c.d * u); g.lineTo(px(c.b), Y + c.d * u); g.quadraticCurveTo(px(c.b), Y + c.d * u + h, px(c.b) - .3 * u, Y + c.d * u + h); g.lineTo(px(c.a) + .3 * u, Y + c.d * u + h); g.quadraticCurveTo(px(c.a), Y + c.d * u + h, px(c.a), Y + c.d * u); g.closePath(); g.fillStyle = KAR2; g.fill(); } });
      yol(); g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = 'round'; g.stroke();
      toz.forEach(function (t) { S.daire(g, px(t.x), py(t.y), Math.max(2.4, t.r * u), BEYAZ, '#7C9FCB', Math.max(1.5, u * .03)); });
    };
  }
  function pufla(x, e, n) { if (S.az) return; for (var i = 0; i < n; i++) { var s = i % 2 ? 1 : -1; toz.push({ x: x + s * e * (.7 + rnd() * .3), y: .05, vx: s * (.6 + rnd() * 2.6), vy: 2.2 + rnd() * 4.4, r: .06 + rnd() * .09 }); } }
  function tozAdim(dt) { toz = toz.filter(function (t) { t.vy -= 20 * dt; t.x += t.vx * dt; t.y += t.vy * dt; return t.y > -.05 || t.vy > 0; }); }
  function manzara(g) {                                            // uzak tepe ve çamlar, hep kâğıdın bir ton koyusu
    var Y = py(0), h = G.tb; g.fillStyle = TEPE; g.beginPath(); g.moveTo(0, S.h); g.lineTo(0, Y - h * .34); g.bezierCurveTo(S.w * .2, Y - h * .62, S.w * .34, Y - h * .12, S.w * .52, Y - h * .3); g.bezierCurveTo(S.w * .7, Y - h * .5, S.w * .86, Y - h * .1, S.w, Y - h * .42); g.lineTo(S.w, S.h); g.fill();
    G.camlar.forEach(function (c) { cam(g, S.w * c[0], Y + 3, h * c[1]); });
  }

  /* ---- 1. adım: iki kütük, iki çocuk. Ağırlık aynı; batma = ağırlık / alan ---- */
  var B1 = 5.7, KY = 1.05, XS = 4.8, XL = 2.62, UT = .6, GR = 27.8, V0 = Math.sqrt(2 * GR * .8), VL = Math.sqrt(2 * GR * (.8 + KY)), BATMA = 1.52, ALAN = [1, 5], at1 = null, K = [];
  function atlaKur() { at1 = null; toz = []; K = [{ k: OGLAN, s: -1 }, { k: KIZ, s: 1, raket: true }]; K.forEach(function (c, i) { c.x = c.s * XS; c.y = KY; c.hal = 'bekle'; c.D = BATMA / ALAN[i]; c.t = 0; }); UT = (V0 + VL) / GR; }
  function atlaAdim(dt) {
    if (at1 === null) return; at1 += dt; K.forEach(function (c) {
      if (at1 < UT) { c.hal = 'uc'; c.x = c.s * S.ara(XS, XL, at1 / UT); c.y = KY + V0 * at1 - GR * at1 * at1 / 2; return; }
      if (c.hal === 'uc') { c.hal = 'bat'; pufla(c.s * XL, c.raket ? 2.2 : 1.3, c.raket ? 8 : 16); } c.x = c.s * XL; c.t = at1 - UT; c.y = -c.D * (1 - Math.exp(-c.t * VL / c.D));      // aynı süratle düşerler, kar onları kendi derinliğinde durdurur
    });
  }
  function kutukCiz(g, X, W) {
    var u = G.u, Y = py(KY), w = kalin(.07), H = (KY + 1) * u, q = W * .115; g.beginPath(); g.moveTo(X - W / 2, Y); g.lineTo(X - W * .54, Y + H); g.lineTo(X + W * .54, Y + H); g.lineTo(X + W / 2, Y); g.closePath(); g.fillStyle = KABUK; g.fill(); g.strokeStyle = KABUK2; g.lineWidth = Math.max(2.4, u * .06); g.lineCap = 'round'; g.beginPath(); [[-.36, .3, .5], [-.17, .36, .85], [.05, .32, .55], [.24, .4, .9], [.39, .3, .6]].forEach(function (c) { g.moveTo(X + c[0] * W, Y + c[1] * u); g.lineTo(X + c[0] * W, Y + c[2] * u); }); g.stroke();
    g.beginPath(); g.moveTo(X - W / 2, Y); g.lineTo(X - W * .54, Y + H); g.moveTo(X + W / 2, Y); g.lineTo(X + W * .54, Y + H); g.strokeStyle = INK; g.lineWidth = w; g.stroke(); S.oval(g, X, Y, W / 2, q, 0, OZ, INK, w); [.62, .3].forEach(function (k) { S.oval(g, X, Y, W / 2 * k, q * k, 0, null, HALKA, Math.max(1.8, u * .04)); });
  }
  function atlaSahne(g, dt) {
    atlaAdim(dt); tozAdim(dt); var u = G.u, b = B1 * u, L = [], A = [[-.155, 0], [.105, 0]], R = [[-.208, 0], [.178, 0]], dur = at1 === null;      // atlayana kadar çocuklar da kıpırdamaz, hazır resme katılırlar
    sakla(g, 'atla', dur, function (g) { manzara(g); [-1, 1].forEach(function (s) { kutukCiz(g, px(s * XS), 3.2 * u); }); if (dur) cocuklar(g); }); K.forEach(function (c) { (c.raket ? R : A).forEach(function (f) { L.push(c.raket ? { a: c.x + (f[0] + .015 - .193) * B1, b: c.x + (f[0] + .015 + .193) * B1, d: Math.max(0, -c.y) } : { a: c.x + (f[0] - .088) * B1, b: c.x + (f[0] + .128) * B1, d: Math.max(0, -c.y) }); }); });
    if (tahmin) { var f; UC.forEach(function (o) { if (o[0] === tahmin) f = o[2]; }); S.pankart(g, px(-.78), py(-.1), 2.3 * u, function (g, x, y, r) { f(g, x, y, r * 1.45); }, INK, 1); }
    var on = karCiz(g, L); if (!dur) cocuklar(g); on();
    function cocuklar(g) { K.forEach(function (c) {
      var uc = c.hal === 'uc', son = c.hal === 'bat', t = S.yumusak(c.t / .5), f = c.raket ? R : A, el = uc ? [[-.36, .84], [.36, .84]] : son ? (c.raket ? [[S.ara(-.36, -.3, t), S.ara(.84, .5, t)], [S.ara(.36, .3, t), S.ara(.84, .5, t)]] : [[-.36, S.ara(.84, .74, t)], [.36, S.ara(.84, .74, t)]]) : [[-.26, .45], [.26, .45]];
      kisi(g, c.k, px(c.x), py(c.y), b, { raket: c.raket, el: el, ayak: uc ? [[f[0][0], f[0][1] + .05], [f[1][0], f[1][1] + .015]] : f, saskin: son && !c.raket, bak: son ? [c.raket ? -1 : .4, c.raket ? .5 : 1] : [0, .3] });
    }); }
  }
  function kucukBot(g, x, y, r) { bot(g, x - r * .1, y + r * .5, r * 6, Math.max(2, r * .09)); }
  function kucukRaket(g, x, y, r) { var w = Math.max(2, r * .09); g.save(); g.translate(x, y); g.rotate(-.5); S.oval(g, 0, 0, r * .76, r * .4, 0, '#FBF1D8', INK, w * 3); g.save(); g.beginPath(); g.ellipse(0, 0, r * .76, r * .4, 0, 0, 7); g.clip(); g.strokeStyle = INK; g.lineWidth = w * .6; g.beginPath(); for (var i = -4; i < 5; i++) { g.moveTo(i * r * .2 - r * .2, -r * .4); g.lineTo(i * r * .2 + r * .2, r * .4); g.moveTo(i * r * .2 + r * .2, -r * .4); g.lineTo(i * r * .2 - r * .2, r * .4); } g.stroke(); g.restore(); S.oval(g, 0, 0, r * .76, r * .4, 0, null, TAHTA, w * 1.5); g.restore(); }
  var UC = [['dar', 'Botlu çocuk', kucukBot], ['genis', 'Kar ayakkabılı çocuk', kucukRaket], ['esit', 'İkisi de aynı', S.esit(INK)]];

  /* ---- 2. adım: genişliği değişen taban. Ağırlık 12 parça; her kareye 12 / n parça düşer, batma da o kadar ---- */
  var T2 = null, genis = S.yaylan(3, 190, 25);
  function derin(n) { return .54 * 12 / n; }
  function tabanKur() { T2 = { n: 3, y: -derin(3), v: 0, hal: 'dur', t: 0, pit: { e: 3, d: derin(3) }, yuk: 1 }; genis.koy(3); toz = []; }
  function kaldir() { if (T2.hal === 'dur' || T2.hal === 'bat') { T2.hal = 'kalk'; T2.pit = { e: genis.x, d: -T2.y }; } }
  function indir() { T2.hal = 'dus'; T2.v = 0; }
  function tabanAdim(dt) {
    var c = T2; genis.adim(dt); if (c.hal === 'kalk') { c.y += (1.15 - c.y) * Math.min(1, dt * 11); c.yuk = Math.max(0, c.yuk - dt * 7); c.pit.d *= Math.exp(-dt * 7); }
    if (c.hal === 'dus') { if (c.y < .7 && c.v === 0) { c.y += (1.15 - c.y) * Math.min(1, dt * 16); if (c.y < .7) return; } c.yuk = 0; c.pit.d *= Math.exp(-dt * 12); c.v -= 26 * dt; c.y += c.v * dt; if (c.y <= 0) { c.y = 0; c.hal = 'bat'; c.t = 0; c.v = Math.max(4, -c.v); genis.koy(c.n); pufla(0, c.n / 2, 14); } }
    if (c.hal === 'bat') { var D = derin(c.n), a = Math.max(.05, D / c.v); c.t += dt; c.y = -D * (1 - Math.exp(-c.t / a)); c.yuk = -c.y / D; c.pit = { e: c.n, d: -c.y }; if (c.t > a * 6) { c.y = -D; c.yuk = 1; c.hal = 'dur'; if (G.oturdu) G.oturdu(c.n); } }
  }
  function tabanSahne(g, dt) {
    tabanAdim(dt); tozAdim(dt); sakla(g, 'taban', 0, manzara); var u = G.u, c = T2, e = genis.x, w = kalin(.07), b = G.b2, Y = py(c.y), h = .34 * u, i, havada = c.y > .02, L = [{ a: -c.pit.e / 2, b: c.pit.e / 2, d: Math.max(0, c.pit.d) }], on = karCiz(g, L), hop = c.hal === 'kalk' || c.hal === 'dus' ? 1 : 0;
    function tahta() { var X = px(-e / 2), E = e * u; g.beginPath(); g.moveTo(X, Y - h * 1.5); g.quadraticCurveTo(X + .06 * u, Y - h, X + .4 * u, Y - h); g.lineTo(X + E - .4 * u, Y - h); g.quadraticCurveTo(X + E - .06 * u, Y - h, X + E, Y - h * 1.5); g.lineTo(X + E, Y); g.lineTo(X, Y); g.closePath(); g.fillStyle = TAHTA; g.fill(); g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = 'round'; g.stroke(); g.lineWidth = Math.max(2, w * .6); g.beginPath(); for (i = 1; i < c.n; i++) { var x = X + E * i / c.n; g.moveTo(x, Y - h * .62); g.lineTo(x, Y); } g.stroke(); }
    if (!havada) on(); tahta(); kisi(g, OGLAN, px(0), Y - h, b, { el: hop ? [[-.34, .78], [.34, .78]] : c.y < -1.5 ? [[-.35, .7], [.35, .7]] : [[-.27, .45], [.27, .45]], ayak: [[-.105, 0], [.065, 0]], saskin: c.hal === 'dur' && c.n === 3, agiz: 1, bak: [0, 1] });
    if (havada) on(); if (c.yuk > .05) sutunlar(g, c.n, 12 / c.n, Y, px(0), c.yuk); topuz.duzelt(); topuz.ciz(g);
  }

  /* ---- 3. adım: çiviler, balon, kitap. Kitabın ağırlığı 12 birim; bir çiviye 0,6 birimden çoğu düşerse balon patlar ---- */
  var KENAR = [1, 2, 3, 5, 10], C = null, SINIR = .6, BR = 1.62, CB = 1.1, TB = .5, DX = 1.7, DY = 1.45;
  function P3(X, J, z) { return [px(X + (J - .5) * DX), py(TB + J * DY + z)]; }
  function civiKur() { C = { i: 0, boy: 1, y: 6.75, hal: 'bekle', s: 0, t: 0, v: 0, egim: 0, sis: 1, par: [] }; toz = []; }
  function balonOlc(s) { var r = BR * C.sis, a = r * (1 - .2 * s), alt = TB + DY / 2 + CB * C.boy, c = alt + a * (1 - .13 * s); return { rx: r * (1 + .15 * s), ry: a, alt: alt, cy: c, ust: c + a * (1 - .1 * s) }; }
  function civiAdim(dt) {
    var c = C, n = KENAR[c.i] * KENAR[c.i], o; c.boy = Math.min(1, c.boy + dt * 4.5); if (c.sis < 1 && c.hal === 'bekle') c.sis = Math.min(1, c.sis + dt * 2.6); c.t += dt;
    if (c.hal === 'in') { o = balonOlc(c.s); if (c.s === 0 && c.y > o.ust) c.y = Math.max(o.ust, c.y - 3.4 * dt); else { c.s = Math.min(1, c.s + dt * 1.7); if (12 * c.s / n > SINIR) { patla(o); return; } c.y = balonOlc(c.s).ust; if (c.s === 1) { c.hal = 'dur'; if (G.durdu) G.durdu(n); } } }
    if (c.hal === 'pat') { o = TB + DY / 2 + CB; c.v -= 24 * dt; c.y += c.v * dt; if (c.y < o) { c.y = o; c.v = c.v < -2 ? -c.v * .22 : 0; c.egim = .035; } c.par = c.par.filter(function (p) { p.vy -= 11 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.w * dt; return p.y > -3; }); }
    if (c.hal === 'don') { c.egim *= 1 - Math.min(1, dt * 9); c.y += (6.75 - c.y) * Math.min(1, dt * 7); if (c.y > 6.6) { c.y = 6.75; c.egim = 0; c.hal = 'bekle'; c.sis = .12; c.s = 0; c.par = []; if (G.hazir) G.hazir(); } }
  }
  function patla(o) { var i, a; C.hal = 'pat'; S.ses.pat(); C.t = 0; C.v = 0; C.sis = 0; for (i = 0; i < 11; i++) { a = i / 11 * 6.283 + .2; C.par.push({ x: Math.cos(a) * o.rx, y: o.cy + Math.sin(a) * o.ry, vx: Math.cos(a) * (4 + rnd() * 3), vy: Math.sin(a) * (4 + rnd() * 2.5) + 1.5, a: a, w: (rnd() - .5) * 14, b: .32 + rnd() * .3 }); } if (G.patladi) G.patladi(KENAR[C.i] * KENAR[C.i]); }
  function civi(g, p, h, e, w) { S.sekil(g, [[p[0] - e / 2, p[1]], [p[0] - e / 2, p[1] - h * .74], [p[0], p[1] - h], [p[0] + e / 2, p[1] - h * .74], [p[0] + e / 2, p[1]]], DEMIR2, INK, w); }
  function civiler(g, on) {                                       // on: balonun önündeki sıralar mı, arkadakiler mi
    var m = KENAR[C.i], i, j, u = G.u, e = (m > 5 ? .17 : .21) * u, w = Math.max(1.7, u * (m > 5 ? .035 : .045)); for (j = m - 1; j >= 0; j--) { var J = (j + .5) / m; if ((J < .5) !== on) continue; for (i = 0; i < m; i++) civi(g, P3(((i + .5) / m - .5) * 7.4, J, 0), CB * C.boy * u, e, w); }
  }
  function kitap(g, x, y, a) {                                     // (x, y): alt kenarının ortası
    var u = G.u, w = kalin(.065), E = 4.5 * u, H = .86 * u; g.save(); g.translate(x, y); g.rotate(a); S.kart(g, -E / 2 + .1 * u, -H + .11 * u, E - .16 * u, H - .22 * u, .04 * u, '#FBF8EE', INK, w * .8); g.strokeStyle = '#B9B4A2'; g.lineWidth = Math.max(1.4, u * .028); g.beginPath(); [.34, .5, .66].forEach(function (k) { g.moveTo(-E / 2 + .7 * u, -H * k); g.lineTo(E / 2 - .16 * u, -H * k); }); g.stroke();
    S.kart(g, -E / 2, -H, E, .17 * u, .07 * u, '#2F62B5', INK, w); S.kart(g, -E / 2, -.17 * u, E, .17 * u, .07 * u, '#2F62B5', INK, w); g.beginPath(); g.moveTo(-E / 2 + .42 * u, -H); g.quadraticCurveTo(-E / 2 - .22 * u, -H, -E / 2 - .22 * u, -H / 2); g.quadraticCurveTo(-E / 2 - .22 * u, 0, -E / 2 + .42 * u, 0); g.closePath(); g.fillStyle = '#2F62B5'; g.fill(); g.stroke(); g.strokeStyle = '#F2C94C'; g.lineWidth = Math.max(2.4, u * .07); g.beginPath(); g.moveTo(-E / 2 + .08 * u, -H * .3); g.lineTo(-E / 2 + .08 * u, -H * .7); g.stroke(); g.restore();
  }
  function civiSahne(g, dt) {
    civiAdim(dt); var u = G.u, w = kalin(.065), o = balonOlc(C.s), i, q = [P3(-4.15, 0, 0), P3(4.15, 0, 0), P3(4.15, 1, 0), P3(-4.15, 1, 0)], t = TB * u; g.fillStyle = MASA; g.fillRect(0, py(0), S.w, S.h); g.strokeStyle = INK; g.lineWidth = w; g.beginPath(); g.moveTo(0, py(0)); g.lineTo(S.w, py(0)); g.stroke();
    S.sekil(g, [q[1], q[2], [q[2][0], q[2][1] + t], [q[1][0], q[1][1] + t]], TAHTA2, INK, w); S.sekil(g, q, TAHTA, INK, w); S.sekil(g, [q[0], q[1], [q[1][0], q[1][1] + t], [q[0][0], q[0][1] + t]], '#C48F52', INK, w); g.strokeStyle = TAHTA2; g.lineWidth = Math.max(2, u * .045); g.lineCap = 'round'; g.beginPath(); [[-3.6, .3, 1.5], [.6, .22, 2.2], [-1.4, .34, 1]].forEach(function (c) { g.moveTo(px(c[0] - DX / 2), py(c[1])); g.lineTo(px(c[0] + c[2] - DX / 2), py(c[1])); }); g.stroke();
    civiler(g, false);
    if (C.sis > 0) {                                              // balon: altı çivilerde, üstü kitapta yassılır
      var N = 72, y0 = py(o.ust), y1 = py(o.alt); g.beginPath(); for (i = 0; i <= N; i++) { var a = i / N * 6.28318; g[i ? 'lineTo' : 'moveTo'](px(0) + Math.cos(a) * o.rx * u, S.sinir(py(o.cy) - Math.sin(a) * o.ry * u, y0, y1)); } g.closePath(); g.fillStyle = KIZIL; g.fill(); g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = 'round'; g.stroke();
      var r = o.rx * u, k = [px(0) + r * .985, py(o.cy) + r * .18]; S.sekil(g, [k, [k[0] + .24 * u, k[1] - .1 * u], [k[0] + .2 * u, k[1] + .2 * u]], KIZIL, INK, w * .9); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = Math.max(4, u * .13); g.lineCap = 'round'; g.beginPath(); g.ellipse(px(0), py(o.cy), r * .72, o.ry * u * .72, 0, 3.4, 4.15); g.stroke();
    }
    civiler(g, true); g.strokeStyle = INK; g.lineCap = 'round'; g.lineWidth = Math.max(2.2, u * .05); [-1.7, 1.7].forEach(function (x) { g.beginPath(); g.moveTo(px(x), G.kiris); g.lineTo(px(x), py(C.y + .8)); g.stroke(); }); g.lineWidth = Math.max(8, u * .2); g.beginPath(); g.moveTo(px(-2.5), G.kiris); g.lineTo(px(2.5), G.kiris); g.stroke(); kitap(g, px(0), py(C.y), C.egim);
    C.par.forEach(function (p) { g.save(); g.translate(px(p.x), py(p.y)); g.rotate(-p.a); g.beginPath(); g.ellipse(0, 0, p.b * u, p.b * u * .5, 0, -.2, 3.4); g.quadraticCurveTo(0, -.02 * u, p.b * u, -p.b * u * .1); g.closePath(); g.fillStyle = KIZIL; g.fill(); g.strokeStyle = INK; g.lineWidth = w * .8; g.stroke(); g.restore(); });
    if (C.hal === 'pat' && C.t < .95) { var s = S.yumusak(C.t / .12); g.globalAlpha = 1 - S.yumusak((C.t - .7) / .25); S.yaz(g, 'Pat!', px(S.dik ? -3.2 : -4.1), py(5.35), Math.max(24, u * 1.1) * s, 'center', INK); g.globalAlpha = 1; }
    topuz.ciz(g); var p = G.ray(), r2 = Math.max(15.5, 20 * S.b); [1, 4, 9, 25, 100].forEach(function (n, i) { S.yaz(g, String(n), S.ara(p[0], p[2], i / 4), p[1] + Math.max(S.kisa ? 32 : 37, 43 * S.b), i === C.i ? r2 * 1.35 : r2, 'center', INK); });
  }

  /* ---- 4. adım: raptiye. Parmağın itişi 6 parça: başta 6 kareye birer, uçta tek kareye altısı ---- */
  var R4 = null, GIR = 1.65, YUK = 3.7;
  function rapKur() { R4 = { f: 4.55, g: 0, yuk: 0 }; }
  function rapSahne(g, dt) {
    var u = G.u, w = kalin(.075), P = G.pen, X = px(0), c = R4, bas = YUK - c.g, dey = c.f < bas + .04, i; c.yuk += ((dey ? 1 : 0) - c.yuk) * Math.min(1, dt * 9); var yas = S.sinir((bas + .5 - c.f) / .5, 0, 1);
    S.kart(g, P[0], P[1], P[2], P[3], .5 * u, '#CFE1F6', null); g.save(); S.kart(g, P[0], P[1], P[2], P[3], .5 * u); g.clip();
    g.fillStyle = TAHTA; g.fillRect(P[0], py(0), P[2], S.h); g.strokeStyle = '#C08A4C'; g.lineWidth = Math.max(2.4, u * .07); g.lineCap = 'round'; [[-1.1, .16, 0], [-2.3, .2, 1.4], [-3.5, .14, 2.6]].forEach(function (k) { [-1, 1].forEach(function (s) { g.beginPath(); for (i = 0; i <= 16; i++) { var x = X + s * (.95 * u + i / 16 * (P[2] / 2)); g[i ? 'lineTo' : 'moveTo'](x, py(k[0] + k[1] * Math.sin(i * .5 + k[2] + s))); } g.stroke(); }); }); g.strokeStyle = INK; g.lineWidth = w; g.beginPath(); g.moveTo(P[0], py(0)); g.lineTo(P[0] + P[2], py(0)); g.stroke();
    // iğne ve baş
    S.sekil(g, [[X - .24 * u, py(bas - .4)], [X - .24 * u, py(bas - 2.6)], [X, py(bas - YUK)], [X + .24 * u, py(bas - 2.6)], [X + .24 * u, py(bas - .4)]], DEMIR2, INK, w); if (c.g > .1) { g.lineWidth = Math.max(2, w * .6); g.beginPath(); [-1, 1].forEach(function (s) { g.moveTo(X + s * .3 * u, py(0)); g.lineTo(X + s * .55 * u, py(-.22)); g.lineTo(X + s * .44 * u, py(-.42)); }); g.stroke(); }
    // başparmak
    var fy = py(c.f), e = 2.62 * u, sis = yas * .62 * u, Yt = P[1] - 20; g.beginPath(); g.moveTo(X - e, Yt); g.lineTo(X - e, fy - 2.3 * u); g.bezierCurveTo(X - e - sis, fy - 1.1 * u, X - e * .96 - sis, fy, X - e * S.ara(.45, .9, yas), fy); g.lineTo(X + e * S.ara(.45, .9, yas), fy); g.bezierCurveTo(X + e * .96 + sis, fy, X + e + sis, fy - 1.1 * u, X + e, fy - 2.3 * u); g.lineTo(X + e, Yt); g.closePath(); g.fillStyle = TEN; g.fill(); g.strokeStyle = INK; g.lineWidth = w; g.stroke();
    g.beginPath(); g.moveTo(X - 1.35 * u, fy - 3.1 * u); g.quadraticCurveTo(X - 1.55 * u, fy - 1.1 * u, X, fy - 1.02 * u); g.quadraticCurveTo(X + 1.55 * u, fy - 1.1 * u, X + 1.35 * u, fy - 3.1 * u); g.quadraticCurveTo(X, fy - 3.7 * u, X - 1.35 * u, fy - 3.1 * u); g.closePath(); g.fillStyle = '#FBE3D2'; g.fill(); g.lineWidth = w * .75; g.stroke();
    S.kart(g, X - 3 * u, py(bas), 6 * u, .46 * u, .16 * u, KIZIL, INK, w); g.lineWidth = Math.max(2, w * .6); g.beginPath(); for (i = 1; i < 6; i++) { g.moveTo(X + (i - 3) * u, py(bas) + .04 * u); g.lineTo(X + (i - 3) * u, py(bas) + .42 * u); } g.stroke();
    if (c.yuk > .05) { sutunlar(g, 6, 1, py(bas) - .66 * u, X, c.yuk); sutunlar(g, 1, 6, py(bas - YUK), X, c.yuk); }
    g.restore(); S.kart(g, P[0], P[1], P[2], P[3], .5 * u, null, INK, w); topuz.duzelt(); topuz.ciz(g);
    if (tahmin) S.pankart(g, P[0] + .5 * u, P[1] + P[3] - 2, G.pan, tahmin, INK, 1);
  }

  /* ---- 5. adım: kumda bir fil ve bir sivri topuk ---- */
  function yol(g, d, renk, w) { var p = new Path2D(d); if (renk) { g.fillStyle = renk; g.fill(p); } if (w) { g.lineWidth = w; g.stroke(p); } }
  function filCiz(g, X, Y, k) {
    var t = S.az ? 0 : S.t, w = Math.max(3, 4.6 * k) / k, i, N = [], s = Math.sin(t * 1.15); g.save(); g.translate(X, Y); g.scale(k, k); g.strokeStyle = INK; g.lineJoin = g.lineCap = 'round';
    g.save(); g.translate(121, -142); g.rotate(-.12 + .16 * Math.sin(t * 2.1)); g.lineWidth = w; g.beginPath(); g.moveTo(-4, 0); g.quadraticCurveTo(20, 14, 18, 52); g.stroke(); S.oval(g, 18, 58, 6, 11, 0, INK); g.restore();
    yol(g, 'M-20 4V-62H18V4Z', FIL2, w); yol(g, 'M52 4V-62H88V4Z', FIL2, w);
    yol(g, 'M-62 4L-58-74C-84-104-78-158-34-176 6-190 74-190 104-166 132-142 130-96 120-62L122 4H82L80-50C56-42 8-42-20-52L-18 4Z', FIL, w); [[-52, 9], [-28, 9], [92, 9], [113, 9]].forEach(function (c) { S.oval(g, c[0], -5, 7, 8, 0, '#E8EDF6', INK, w * .6); });
    // baş, hortum, kulak
    var BAS = 'M-60-196C-104-204-138-176-136-136-134-104-112-86-84-88-54-90-34-112-32-146-30-174-42-192-60-196Z'; for (i = 0; i <= 20; i++) { var a = i / 20, x = -122 - 22 * Math.sin(a * 2.4) + s * 9 * a * a, y = -142 + 128 * a - 26 * Math.pow(Math.max(0, a - .72) / .28, 2); x -= 30 * Math.pow(Math.max(0, a - .66) / .34, 1.6); N.push([x, y, 21 - 11.5 * a]); }
    function kenar(q) { return N.map(function (p, i) { var o = N[Math.max(0, i - 1)], n = N[Math.min(N.length - 1, i + 1)], dx = n[0] - o[0], dy = n[1] - o[1], L = Math.hypot(dx, dy) || 1; return [p[0] - dy / L * p[2] * q, p[1] + dx / L * p[2] * q]; }); }
    var A = kenar(1), B = kenar(-1); var H = A.concat(B.slice().reverse()); yol(g, BAS, null, w * 2); S.sekil(g, H, null, INK, w * 2); yol(g, BAS, FIL); S.sekil(g, H, FIL); g.lineWidth = w * .6; for (i = 6; i < 19; i += 3) { g.beginPath(); g.moveTo(A[i][0] * .3 + B[i][0] * .7, A[i][1] * .3 + B[i][1] * .7); g.lineTo(B[i][0], B[i][1]); g.stroke(); }
    yol(g, 'M-112-104C-120-96-132-90-142-92-140-104-130-112-120-116Z', BEYAZ, w * .8); g.save(); g.translate(-48, -160); g.rotate(.06 * Math.sin(t * 1.7)); yol(g, 'M-8-26C24-46 56-22 54 20 52 54 26 76 6 66-14 56-18 20-20 0Z', FIL2, w); g.restore();
    S.daire(g, -101, -150, 5.6, INK); g.lineWidth = w * .7; g.beginPath(); g.arc(-101, -154, 13, 3.7, 5.2); g.stroke(); g.restore();
  }
  function topukCiz(g, X, Y, k) {
    var w = Math.max(3, 4.4 * k) / k; g.save(); g.translate(X, Y); g.scale(k, k); g.strokeStyle = INK; g.lineJoin = g.lineCap = 'round'; yol(g, 'M-34-16C-14-24 0-42 11-60 20-76 38-88 51-78 44-60 20-34 4-22-10-14-24-13-34-16Z', '#7E1E33', w);
    yol(g, 'M-60-1C-59-12-47-18-34-16-22-12-8-17 4-27 18-39 33-62 51-78 58-66 57-52 51-42L45.500 7H41L36-31C23-27 8-10-8-2L-40 1Q-54 2-60-1Z', KIZIL, w); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(48.5, -63); g.quadraticCurveTo(50, -55, 46.5, -47); g.stroke(); g.restore();
  }
  function filSahne(g) {
    var Y = py(0), w = kalin(.075), u = G.u; S.gunes(g, G.gx, G.gy, G.gr); g.fillStyle = '#7FC0E4'; g.fillRect(0, Y - 1.25 * u, S.w, 2 * u); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = Math.max(3, u * .08); g.lineCap = 'round'; [[.06, .3], [.33, .7], [.47, .28], [.93, .62]].forEach(function (c) { g.beginPath(); g.moveTo(S.w * c[0], Y - (1.1 - c[1]) * u); g.lineTo(S.w * c[0] + 1.3 * u, Y - (1.1 - c[1]) * u); g.stroke(); });
    function kum(y, a, renk, cizgi) { g.beginPath(); g.moveTo(-10, S.h + 10); for (var x = -10; x <= S.w + 14; x += 12) g.lineTo(x, y + Math.sin(x / u * .55 + a) * .07 * u); g.lineTo(S.w + 14, S.h + 10); g.closePath(); g.fillStyle = renk; g.fill(); if (cizgi) { g.beginPath(); for (x = -10; x <= S.w + 14; x += 12) g[x > -10 ? 'lineTo' : 'moveTo'](x, y + Math.sin(x / u * .55 + a) * .07 * u); g.strokeStyle = INK; g.lineWidth = w; g.stroke(); } }
    kum(Y - .55 * u, 1, KUM, true); filCiz(g, px(G.fil), Y + .16 * u, G.fk); kum(Y, 2.2, KUM); g.fillStyle = KUM2; [[-6.1, .5], [-3.2, .8], [.4, .42], [2.6, 1.02], [5.4, .5], [-1.6, 1.3], [6.4, 1.25], [-4.9, 1.2]].forEach(function (c) { S.oval(g, px(c[0]), Y + c[1] * u, .13 * u, .05 * u, 0, KUM2); });
    topukCiz(g, px(G.topuk), Y + 1.02 * u, G.tk); kum(Y + 1.0 * u, .4, KUM);
  }

  function ciz(g, dt) { g.fillStyle = KAGIT; g.fillRect(0, 0, S.w, S.h); if (G.bak) G.bak(dt); ({ atla: atlaSahne, taban: tabanSahne, civi: civiSahne, rap: rapSahne, fil: filSahne })[sahne](g, dt); }

  function yerles() {
    var ust = S.dik ? S.ust + 6 : S.kisa ? 38 : 50, alt = S.h - (S.dik ? S.altta + 4 : S.kisa ? 10 : 16), en = S.dik ? S.w - 14 : S.w * .585, orta = S.dik ? S.w / 2 : S.w * .697, u;
    function kur(h, w, y0, k) { u = G.u = Math.min((alt - ust) / h, en / w); G.x = orta + (k || 0) * u; G.y = alt - ((alt - ust) - h * u) * (S.dik ? .42 : .5) - y0 * u; }
    G.camlar = S.dik ? [[.05, .62], [.5, .5], [.97, .66]] : [[.045, .62], [.115, .44], [.335, .5], [.71, .62], [.985, .7]];
    if (sahne === 'atla') { kur(S.dik ? 11.4 : 10.9, S.dik ? 14.4 : 14.2, S.dik ? 3 : 2.6, S.dik ? 0 : -.12); G.tb = 5.6 * G.u; }
    if (sahne === 'taban') { u = G.u = en / (S.dik ? 13.6 : 13.9); var pay = (alt - ust) / u - 4.3 - 1.35; if (pay < 4.1) { u = G.u = (alt - ust) / 9.75; pay = 4.1; } G.b2 = Math.min(pay, 7.4) * u; G.x = orta - .2 * u; G.y = alt - 4.3 * u - Math.max(0, (pay - 7.4) * .4) * u; G.tb = 5 * u; }
    if (S.kisa && (sahne === 'civi' || sahne === 'rap')) ust = 58;
    if (sahne === 'civi') { var kay = (S.dik ? 84 : S.kisa ? 66 : 92 * Math.max(.9, S.b)); kur((alt - ust) > 0 ? 8.75 * (alt - ust) / (alt - ust - kay) : 9, 10.6, 0); G.y = alt - kay - (S.dik ? Math.max(0, (alt - ust - kay - 8.75 * G.u) * .4) : 0); G.kiris = Math.max(ust + 6, py(8.62)); G.ray = function () { var e = Math.min(3.9 * G.u, S.w * .36), y = G.y + (S.kisa ? 21 : 32 * Math.max(.95, S.b)); return [px(0) - e, y, px(0) + e, y]; }; }
    if (sahne === 'rap') { var W = S.dik ? S.w - 20 : S.w * .5, H = alt - ust; if (S.dik) H = Math.min(H, W * 1.22); u = G.u = Math.min(H / 12.6, W / 9.2); G.pen = [orta - W / 2 + (S.dik ? 0 : S.w * .02), S.dik ? ust + (alt - ust - H) * .4 : ust, W, H]; G.x = G.pen[0] + W / 2; G.y = G.pen[1] + H - 4.6 * u; G.pan = S.dik ? 50 : S.sinir(S.h * .13, 50, 96); }
    if (sahne === 'fil') { kur(S.dik ? 9 : 9.6, 14, 2.6); if (S.dik) { G.y = alt - Math.max(2.3 * u, S.h * .06); } G.fk = 5.35 * u / 190; G.fil = S.dik ? 1.75 : 2.6; G.topuk = S.dik ? -4.3 : -4.35; G.tk = 2.9 * u / 100; G.gr = S.sinir(u * .72, 20, 54); G.gx = S.dik ? S.w * .84 : px(-5.2); G.gy = S.dik ? py(6.9) : py(5.9); }
    var r = S.rasgele(8), i; G.izler = []; for (i = 0; i < 44; i++) G.izler.push([(r() - .5) * 2.1 * S.w / G.u, .55 + r() * 4.6, .5 + r() * 1.1]); if (topuz) topuz.duzelt();
  }
  function sifirla(s) { sahne = s; tahmin = null; topuz = null; toz = []; G.bak = G.oturdu = G.durdu = G.patladi = G.hazir = null; yerles(); }

  var adimlar = [
    /* 1. Hangisi daha çok gömülür? */
    { gir: function () {
        atlaKur(); sifirla('atla'); var self = this;
        S.de('İki çocuğun ağırlığı aynı. Kara atlarlarsa hangisi daha çok gömülür?'); S.resimli(UC, sec);
        function sec(k) { tahmin = k; S.de('Bayrakta tahminin var. Bakalım öyle mi?'); S.dugme('Atlasınlar', at); }
        function at() { S.dugme(null); self.ileri = null; at1 = 0; S.sonra(1500, function () { S.de(tahmin === 'dar' ? 'Bildin: Botlu çocuk dizine kadar battı!' : 'Botlu çocuk dizine kadar battı!', 'Ağırlıkları aynı, yalnız tabanları farklı.'); S.devam(); }); }
        this.ileri = function () { S.resimsil(); sec('dar'); };
      } },
    /* 2. Tabanı genişlet */
    { gir: function () {
        tabanKur(); sifirla('taban'); var son = 3, gordu = {}, bitti = false, mesgul = false, el = false;
        S.de('Çocuğun tabanını genişlet. Ne kadar batıyor?', 'Tahtanın ucunu çek, sonra bırak.');
        function kOf(n) { return (n / 2 - 1.5) / 4.5; } function enYakin(k) { var e = 3 + 9 * k; return e < 3.5 ? 3 : e < 5 ? 4 : e < 9 ? 6 : 12; }
        topuz = S.topuz({ ad: 'Tabanın ucu', k: 0, ink: INK, ray: false, adim: .35, yer: function () { var y = py(T2.y) - .2 * G.u, r = .42 * G.u; return [px(1.5) + r, y, px(6) + r, y]; }, basla: function () { el = true; kaldir(); }, deg: function (k) { if (T2.hal !== 'kalk') kaldir(); genis.h = 3 + 9 * k; if (el) genis.koy(3 + 9 * k); T2.n = enYakin(k); },
          birak: function (k) { el = false; var n = enYakin(k); T2.n = n; genis.h = n; topuz.koy(kOf(n)); T2.n = n; if (T2.hal === 'kalk') indir(); } });
        G.oturdu = function (n) {
          mesgul = false; gordu[n] = 1; if (bitti) return; if (n === 12) { bitti = true; S.sonra(450, function () { S.de('Aynı ağırlık daha çok kareye paylaşıldı, daha az battı.', 'Ok parçalarını say: Toplam hep 12.'); S.devam(); }); }
          else S.sonra(250, function () { if (!bitti) S.de(n > son ? 'Daha az battı.' : n < son ? 'Daha derine battı.' : 'Yine aynı kadar battı.', 'Tahtayı daha da genişlet.'); son = n; });
        };
        this.ileri = function () { if (!mesgul && !bitti && !topuz.tut.tutuldu) { mesgul = true; kaldir(); S.yuru(topuz.k, 1, 900, function (k) { topuz.koy(k); genis.koy(3 + 9 * k); }, function () { T2.n = 12; indir(); }); } return true; };
      } },
    /* 3. Çiviler ve balon */
    { gir: function () {
        civiKur(); sifirla('civi'); var mesgul = false, bitti = false, dene = 0;
        S.de('Kitabı balonun üstüne koy ama balon patlamasın.', 'Altındaki çivi sayısını ayarla.');
        topuz = S.topuz({ ad: 'Çivi sayısı', k: 0, ink: INK, ray: '#5E86B8', adim: .25, yer: function () { return G.ray(); }, deg: function (k) { var i = Math.round(k * 4); if (i !== C.i && C.hal === 'bekle') { C.i = i; C.boy = .55; if (!bitti && !mesgul) S.dugme('Kitabı bırak', at); } }, birak: function () { topuz.koy(C.i / 4); } }); S.dugme('Kitabı bırak', at);
        function at() { if (mesgul || C.hal !== 'bekle') return; mesgul = true; dene++; S.dugme(null); topuz.koy(C.i / 4); topuz.tut.goster(false); C.hal = 'in'; C.t = 0; }
        G.patladi = function (n) { S.sonra(650, function () { S.de(n === 1 ? 'Bütün ağırlık tek çiviye bindi.' : 'Ağırlığı yalnız ' + n + ' çivi paylaştı.', 'Çivi sayısını değiştir, yeniden dene.'); }); S.sonra(1500, function () { C.hal = 'don'; }); };
        G.hazir = function () { mesgul = false; topuz.tut.goster(true); topuz.tut.davet(true); };
        G.durdu = function (n) { bitti = true; S.sonra(650, function () { S.de('Ağırlık ' + n + ' çiviye paylaşıldı: Hiçbiri balonu delemedi.'); S.devam(); }); };
        this.ileri = function () { if (!mesgul && !bitti && C.hal === 'bekle') { mesgul = true; S.yuru(topuz.k, 1, 900, topuz.koy, function () { mesgul = false; at(); }); } return true; };
      } },
    /* 4. Adını koy: raptiye */
    { iki: 2, gir: function () {
        rapKur(); sifirla('rap'); var self = this, bitti = false, mesgul = false; topuz = S.topuz({ ad: 'Başparmak', k: 0, ink: INK, ray: false, adim: .12, yer: function () { var a = 4.55, b = YUK - GIR, d = 2.25 * G.u; return [px(0), py(a) - d, px(0), py(b) - d]; }, deg: function (k) { if (bitti) { k = 1; } R4.f = S.ara(4.55, YUK - GIR, k); R4.g = S.sinir(Math.max(R4.g, YUK - R4.f), 0, GIR); if (k > .985 && !bitti && tahmin) son(); } }); topuz.tut.goster(false);
        S.de('Raptiyeyi tahtaya iteceksin. Kuvvet nerede daha büyük?'); S.secenek(['Parmakta', 'Uçta', 'İkisinde aynı'], sec);
        function sec(i) { S.dugmeSayisi(1); tahmin = ['parmakta', 'uçta', 'aynı'][i]; self.sec = i; S.de('Parmağı aşağı çek, raptiyeyi tahtaya bas.', 'Ok parçalarına bak.'); topuz.tut.goster(true); self.ileri = it; }
        function son() { bitti = true; topuz.tut.goster(false); S.sonra(750, function () { S.de((self.sec === 2 ? 'Bildin: İ' : 'İ') + 'ki uçta da kuvvet aynı. Ama sivri uçta tek kareye bindi.', 'Bir kareye düşen kuvvete basınç denir.'); S.devam(); }); }
        function it() { if (!mesgul && !bitti) { mesgul = true; S.yuru(topuz.k, 1, 1300, topuz.koy, function () { mesgul = false; }); } return true; }
        this.ileri = function () { sec(2); };
      } },
    /* 5. Son soru */
    { son: true, gir: function () {
        sifirla('fil'); S.de('Kumda hangisi daha derin iz bırakır: fil mi, sivri topuk mu?', 'Yanındakiyle konuş.'); S.bitir({});
      } }
  ];
  S.ses.dugme();                                                   // balon patlar
  S.kur({ sutun: true, kagit: KAGIT, altyazi: INK, odak: INK, yerles: yerles, ciz: ciz, adimlar: adimlar });
  window.__D = { G: G, K: function () { return K; }, T2: function () { return T2; }, C: function () { return C; }, R4: function () { return R4; }, topuz: function () { return topuz; } };
})();

// başlık: İtmeyi bırakınca kutu neden durur?
// araç
(function () {
  'use strict';
  var KAGIT = '#D8DDF2', INK = '#232A55', TUT = '#FF7033', TEPE = '#C6CDEB', ALT = '#BCC4E6', BEYAZ = '#FFFFFF', KIZIL = '#D9364F';
  var TAHTA = '#CFA06B', TAHTA2 = '#B4824F', HALI = '#B93B57', HALI2 = '#EDB4BC', PARKE = '#DDB889', PARKE2 = '#C2976A', BUZ = '#E2F5FC', BUZ2 = '#A5D5EA', DUZ = '#A3AEDB', YAPRAK = '#A9B6DC', GECE = '#141A3C';
  var G = {}, sahne = 'kutu', zemin = 'parke', eskiZemin = null, silme = 1, topuz = null, secki = null, sup = null, bayrak = null, tahmin = '', iz = {}, puruz = 0, kam = 0, izle = false;

  /* ---- Fizik: çocuk kutuyu hep aynı süratle (3 m/s) çizgiye getirir. Sonra kutuyu yalnız sürtünme yavaşlatır: a = sürtünme katsayısı x 9,8 ---- */
  var V0 = 3, YAVAS = { hali: 9.8 * .51, parke: 9.8 * .204, buz: 9.8 * .073 }, K = { s: 0, v: 0, hal: 'bekle', a: 2, is: null }, poz = 1, faz = 0;
  function kur(a) { K.s = -G.L0; K.v = 0; K.a = a; K.hal = 'bekle'; K.is = null; poz = 1; faz = 0; kam = 0; }
  function it(a, is) { kur(a); K.hal = 'it'; K.is = is; }
  function kutuAdim(dt) {
    if (K.hal === 'it') { K.v = Math.min(V0, K.v + V0 * V0 / (2 * G.L0) * dt); K.s += K.v * dt; faz += K.v * dt; if (K.s >= 0) { K.s = 0; K.v = V0; K.hal = 'kay'; } }
    else if (K.hal === 'kay') {
      if (K.a > 0 && K.v <= K.a * dt) { K.s += K.v * K.v / (2 * K.a); K.v = 0; K.hal = 'dur'; var f = K.is; K.is = null; if (f) S.sonra(350, f); }
      else { K.s += K.v * dt - .5 * K.a * dt * dt; K.v -= K.a * dt; }
    }
    poz += ((K.hal === 'it' || K.hal === 'bekle' ? 1 : 0) - poz) * Math.min(1, dt * 7);
    if (izle) kam = Math.max(0, X(K.s) + G.kw / 2 - S.w * (S.dik ? .56 : .5));
  }
  function X(s) { return G.x0 + s * G.d; }                        // kutunun arka kenarı

  /* ---- çizim: zemin ---- */
  function tepeler(g) { g.fillStyle = TEPE; g.beginPath(); g.moveTo(0, G.y); for (var x = 0; x <= S.w + 14; x += 14) { var u = (x + kam * .22) / G.boy; g.lineTo(x, G.y - G.boy * (.4 + .17 * Math.sin(u * .8 + 1.2) + .08 * Math.sin(u * 1.9 + .3))); } g.lineTo(S.w + 14, G.y); g.closePath(); g.fill(); }
  function serit(g, tur, a, b) {                                  // a, b: ekranda hangi aralık
    var y = G.y, h = G.bant, w = G.lw, p, x; if (b <= a) return; g.save(); g.beginPath(); g.rect(a, y - h, b - a, h * 2 + w); g.clip(); g.lineJoin = g.lineCap = 'round';
    if (tur === 'hali') {
      p = Math.max(8, G.boy * .062); x = -(kam % p) - p; g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y); for (; x < S.w + p; x += p) g.arc(x + p / 2, y, p / 2, Math.PI, 0); g.lineTo(x, y + h); g.closePath(); g.fillStyle = HALI; g.fill(); g.strokeStyle = INK; g.lineWidth = w * .8; g.stroke();
      p = h * 1.7; for (x = -(kam % p); x < S.w + p; x += p) { S.sekil(g, [[x, y + h * .26], [x + h * .5, y + h * .58], [x, y + h * .9], [x - h * .5, y + h * .58]], HALI2); S.sekil(g, [[x, y + h * .44], [x + h * .22, y + h * .58], [x, y + h * .72], [x - h * .22, y + h * .58]], HALI); }
    } else if (tur === 'parke') {
      g.fillStyle = PARKE; g.fillRect(a, y, b - a, h); p = G.boy * 1.05; g.strokeStyle = PARKE2; g.lineWidth = w * .7;
      for (x = -(kam % p) - p; x < S.w + p; x += p) { g.beginPath(); g.moveTo(x + p * .12, y + h * .4); g.lineTo(x + p * .5, y + h * .4); g.moveTo(x + p * .42, y + h * .7); g.lineTo(x + p * .86, y + h * .7); g.stroke(); }
      g.strokeStyle = INK; g.lineWidth = w * .7; for (x = -(kam % p) - p; x < S.w + p; x += p) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + h); g.stroke(); }
      g.lineWidth = w; g.beginPath(); g.moveTo(a - 9, y); g.lineTo(b + 9, y); g.stroke();
    } else if (tur === 'buz') {
      g.fillStyle = BUZ; g.fillRect(a, y, b - a, h); p = G.boy * .8; g.strokeStyle = BUZ2; g.lineWidth = w * .9; for (x = -(kam % p); x < S.w + p; x += p) { g.beginPath(); g.moveTo(x, y + h * .78); g.lineTo(x + h * .42, y + h * .3); g.moveTo(x + h * .42, y + h * .78); g.lineTo(x + h * .66, y + h * .5); g.stroke(); }
      g.strokeStyle = INK; g.lineWidth = w; g.beginPath(); g.moveTo(a - 9, y); g.lineTo(b + 9, y); g.stroke();
    } else {                                                      // 4. adım: çıkıntıları topuzla azalan zemin
      p = G.boy * .1; var t = G.boy * .055 * puruz; g.beginPath(); x = -(kam % p) - p; g.moveTo(x, y + h * 1.2); for (; x < S.w + p; x += p) { g.lineTo(x, y); g.quadraticCurveTo(x + p / 2, y - t * 2, x + p, y); } g.lineTo(x, y + h * 1.2); g.closePath(); g.fillStyle = DUZ; g.fill(); g.strokeStyle = INK; g.lineWidth = w; g.stroke();
    }
    g.restore();
  }
  function zeminCiz(g, dt) {
    g.fillStyle = ALT; g.fillRect(0, G.y + G.bant, S.w, S.h); silme = Math.min(1, silme + dt * 3.2); var m = S.w * S.yumusak(silme);
    if (silme < 1 && eskiZemin) serit(g, eskiZemin, m, S.w); serit(g, zemin, 0, silme < 1 && eskiZemin ? m : S.w);
    g.strokeStyle = INK; g.lineWidth = G.lw; g.beginPath(); g.moveTo(0, G.y + G.bant); g.lineTo(S.w, G.y + G.bant); g.stroke();
    var c = X(0) - kam, e = Math.max(8, G.boy * .06); if (c > -20) { g.fillStyle = INK; g.fillRect(c - e / 2 - G.lw * .7, G.y - (zemin === 'hali' ? G.boy * .031 : 0), e + G.lw * 1.4, G.bant + (zemin === 'hali' ? G.boy * .031 : 0)); g.fillStyle = BEYAZ; g.fillRect(c - e / 2, G.y + G.lw * .5 - (zemin === 'hali' ? G.boy * .031 : 0), e, G.bant - G.lw + (zemin === 'hali' ? G.boy * .031 : 0)); }
  }

  /* ---- çizim: çocuk, kutu, ağaç ---- */
  var EGIM = .13, ELB = [.35, .49], ELU = ELB[0] * Math.cos(EGIM) + ELB[1] * Math.sin(EGIM);
  function cocuk(g) {
    var x = (K.hal === 'it' || K.hal === 'bekle' ? X(K.s) : X(0)) - ELU * G.boy - kam; if (x < -G.boy) return; var u = K.hal === 'it' ? 1 : 0, f = faz * 6.2, A = .17 * u, p = S.yumusak(poz);
    var L = u ? [[Math.sin(f) * A - .05, Math.max(0, Math.cos(f)) * .05], [-Math.sin(f) * A - .02, Math.max(0, -Math.cos(f)) * .05]] : [[S.ara(-.08, -.16, p), 0], [S.ara(.08, .07, p), 0]];
    S.cocuk(g, x, G.y, G.boy, { egim: EGIM * p, el: [[S.ara(-.26, .34, p), S.ara(.44, .55, p)], [S.ara(.27, ELB[0], p), S.ara(.44, ELB[1], p)]], ayak: L, ust: '#3F8F8A', alt: '#5B4A86', sac: '#3A2622', tip: 'kivir', bak: [1, 0], agiz: 1, ink: INK });
  }
  function kasa(g, x, y, w, h) {                                  // x: sol kenar, y: taban
    var k = w * .15, l = G.lw; S.kart(g, x, y - h, w, h, w * .04, TAHTA2, INK, l); S.sekil(g, [[x + k, y - h + k], [x + w - k, y - h + k], [x + w - k, y - k], [x + k, y - k]], TAHTA, INK, l * .7);
    g.save(); g.beginPath(); g.rect(x + k, y - h + k, w - 2 * k, h - 2 * k); g.clip(); var q = k * .62, a = [x + k, y - k], b = [x + w - k, y - h + k]; S.sekil(g, [[a[0] - q, a[1]], [a[0], a[1] + q], [a[0] + q, a[1]], [b[0] + q, b[1]], [b[0], b[1] - q], [b[0] - q, b[1]]], TAHTA2, INK, l * .7); g.restore();
    S.sekil(g, [[x + k, y - h + k], [x + w - k, y - h + k], [x + w - k, y - k], [x + k, y - k]], null, INK, l * .7); [[.075, .075], [.925, .075], [.075, .925], [.925, .925]].forEach(function (c) { S.daire(g, x + w * c[0], y - h + h * c[1], l * .6, INK); });
  }
  function agac(g, x, b, cam) {
    var y = G.y; g.fillStyle = YAPRAK; g.fillRect(x - b * .035, y - b * .4, b * .07, b * .42);
    if (cam) [[.14, .3], [.38, .25], [.6, .19]].forEach(function (k) { S.sekil(g, [[x - b * k[1], y - b * k[0]], [x + b * k[1], y - b * k[0]], [x, y - b * (k[0] + .4)]], YAPRAK, YAPRAK, b * .03); });
    else [[-.19, .5, .19], [.19, .5, .19], [0, .72, .23]].forEach(function (k) { S.daire(g, x + b * k[0], y - b * k[1], b * k[2], YAPRAK); });
  }
  function agaclar(g) { var a = G.boy * 2.1, i0 = Math.floor((kam - G.boy) / a), i1 = Math.ceil((kam + S.w + G.boy) / a); for (var i = i0; i <= i1; i++) { var r = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1; agac(g, (i + .28 + r * .4) * a - kam, G.boy * (.86 + r * .3), i % 2 !== 0); } }

  /* ---- yüzey resimleri: seçkide ve duran kutunun altındaki izlerde ---- */
  function yuzey(tur) { return function (g, x, y, r) {
    r *= .62; g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.clip(); var w = Math.max(1.6, r * .09);
    if (tur === 'hali') { g.fillStyle = HALI; g.fillRect(x - r, y - r, 2 * r, 2 * r); [[0, 0]].forEach(function () { S.sekil(g, [[x, y - r * .66], [x + r * .66, y], [x, y + r * .66], [x - r * .66, y]], HALI2); S.sekil(g, [[x, y - r * .3], [x + r * .3, y], [x, y + r * .3], [x - r * .3, y]], HALI); }); }
    if (tur === 'parke') { g.fillStyle = PARKE; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.strokeStyle = INK; g.lineWidth = w; g.beginPath(); g.moveTo(x - r, y - r * .34); g.lineTo(x + r, y - r * .34); g.moveTo(x - r, y + r * .34); g.lineTo(x + r, y + r * .34); g.moveTo(x - r * .3, y - r); g.lineTo(x - r * .3, y - r * .34); g.moveTo(x + r * .35, y - r * .34); g.lineTo(x + r * .35, y + r * .34); g.moveTo(x - r * .2, y + r * .34); g.lineTo(x - r * .2, y + r); g.stroke(); }
    if (tur === 'buz') { g.fillStyle = BUZ; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.strokeStyle = BUZ2; g.lineWidth = w * 1.9; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - r * .55, y + r * .3); g.lineTo(x + r * .1, y - r * .5); g.moveTo(x - r * .1, y + r * .5); g.lineTo(x + r * .5, y - r * .2); g.stroke(); }
    g.restore(); S.daire(g, x, y, r, null, INK, w * 1.3);
  }; }
  var YUZEY = { hali: yuzey('hali'), parke: yuzey('parke'), buz: yuzey('buz') };

  function kutuSahne(g, dt) {
    kutuAdim(dt); g.fillStyle = KAGIT; g.fillRect(0, 0, S.w, S.h); tepeler(g); if (izle) agaclar(g);
    if (bayrak !== null) S.bayrak(g, X(bayrak) + G.kw / 2 - kam, G.y + G.lw, G.boy * .74, 1, INK);
    if (tahmin) { var bx = S.w - (S.dik ? 14 : 30), yk = Math.max(0, G.kh - G.pan * .475 + 9); g.strokeStyle = INK; g.lineCap = 'round'; g.lineWidth = Math.max(3.5, G.pan * .06); g.beginPath(); g.moveTo(bx, G.y); g.lineTo(bx, G.y - yk); g.stroke(); S.pankart(g, bx, G.y - yk, G.pan, tahmin, INK, -1); }   // kumaş, önünden geçen kutunun üstünde kalsın
    cocuk(g); var x = X(K.s) - kam; kasa(g, x, G.y, G.kw, G.kh); zeminCiz(g, dt);
    if (izle && K.hal === 'kay' && K.a > 0) { var L = G.boy * (.16 + .5 * puruz); S.ok(g, x + G.kw * .5, G.y - G.kh * .16, x + G.kw * .5 - L, G.y - G.kh * .16, KIZIL, Math.max(5, G.boy * .038)); }
    for (var k in iz) { var X0 = X(iz[k]) + G.kw / 2, r = G.ir; g.strokeStyle = INK; g.lineWidth = G.lw * .9; g.beginPath(); g.moveTo(X0, G.y + G.bant); g.lineTo(X0, G.y + G.bant + r * .7); g.stroke(); YUZEY[k](g, X0, G.y + G.bant + r * 1.5, r / .62); }
    if (topuz) { topuz.ciz(g); if (izle) { var p = G.ray(), b = Math.max(17, 21 * S.b); S.yaz(g, 'çok', p[0] - 34 * Math.max(.9, S.b), p[1], b, 'right', INK); S.yaz(g, 'yok', p[2] + 34 * Math.max(.9, S.b), p[1], b, 'left', INK); } }
    if (secki) secki.ciz(g);
  }

  /* ---- 3. adım: körling. Yukarıdan bakış; geniş ekranda soldan sağa, telefonda aşağıdan yukarı ---- */
  var A0 = 1.1, A1 = .66, HEDEF = 5.2, PAY = .58, T = { u: -.8, v: 0, hal: 'bekle', is: null }, gayret = 0, yol = 0, salla = 0, oto = false, cila = [], el = 0;
  function P(u, e) { return S.dik ? [G.cx + (e || 0), G.c0 - u * G.cd] : [G.c0 + u * G.cd, G.cx + (e || 0)]; }     // u: yol boyunca metre, e: yana doğru piksel
  function yolla(is) { T.u = -.8; T.v = 0; T.hal = 'it'; T.is = is; cila = []; gayret = yol = salla = 0; }
  function tasAdim(dt) {
    var h = dt > 0 ? yol / dt : 0; yol = 0; if (oto && T.hal === 'kay') { h = durak() < HEDEF ? 1e4 : 0; salla = h ? Math.sin(S.t * 24) : 0; }
    gayret += (S.sinir(h / G.ref, 0, 1) - gayret) * Math.min(1, dt * 7); if (T.hal !== 'kay') gayret *= Math.max(0, 1 - dt * 6); salla *= Math.max(0, 1 - dt * 5);
    if (T.hal === 'it') { T.v = Math.min(V0, T.v + V0 * V0 / 1.6 * dt); T.u += T.v * dt; if (T.u >= 0) { T.u = 0; T.v = V0; T.hal = 'kay'; } }
    else if (T.hal === 'kay') { var a = S.ara(A0, A1, gayret); if (T.v <= a * dt) { T.u += T.v * T.v / (2 * a); T.v = 0; T.hal = 'dur'; var f = T.is; T.is = null; if (f) S.sonra(300, f); } else { T.u += T.v * dt - .5 * a * dt * dt; T.v -= a * dt; } if (gayret > .12) cila.push([T.u + G.tr * 1.62 / G.cd, gayret, salla]); }
    el += ((T.hal === 'bekle' || T.hal === 'it' ? 1 : 0) - el) * Math.min(1, dt * 6); if (sup) sup.duzelt();
  }
  function durak() { return T.u + T.v * T.v / (2 * A0); }          // şimdi süpürmeyi bıraksan taş nerede durur?
  function tasCiz(g, x, y, r, a) {
    S.daire(g, x, y, r, '#7F87A6', INK, G.lw); S.daire(g, x, y, r * .72, '#C5CBDE', INK, G.lw * .7); g.save(); g.translate(x, y); g.rotate(a); g.lineCap = 'round';
    [[r * .34, INK], [r * .2, KIZIL]].forEach(function (c) { g.strokeStyle = c[1]; g.lineWidth = c[0]; g.beginPath(); g.moveTo(-r * .06, 0); g.quadraticCurveTo(r * .3, -r * .04, r * .52, r * .02); g.stroke(); }); S.daire(g, -r * .06, 0, r * .19, KIZIL, INK, G.lw * .7); g.restore();
  }
  function supYeri() { var r = G.tr, p = P(Math.max(0, T.u) + (r * 1.62) / G.cd, 0); return S.dik ? [p[0] + r * 2.7, p[1] - r * .9] : [p[0] + r * 1.5, p[1] + r * 2.6]; }
  function korling(g, dt) {
    tasAdim(dt); g.fillStyle = KAGIT; g.fillRect(0, 0, S.w, S.h); var h = G.cy, w = G.lw, r = G.tr, c = P(HEDEF, 0);
    if (S.dik) S.kart(g, G.cx - h, S.ust - 2, 2 * h, S.h - S.altta - S.ust + 6, 22, BUZ, INK, w * 1.2); else { g.fillStyle = BUZ; g.fillRect(-9, G.cx - h, S.w + 18, 2 * h); g.strokeStyle = INK; g.lineWidth = w * 1.2; g.strokeRect(-9, G.cx - h, S.w + 18, 2 * h); }
    // buzun ortasındaki ince çizgi, bırakma çizgisi, hedef halkaları
    var a = P(-.3, 0), b = P(9, 0), l0 = P(0, -h), l1 = P(0, h); g.save(); if (S.dik) { g.beginPath(); g.rect(G.cx - h, S.ust, 2 * h, S.h - S.altta - S.ust); g.clip(); }
    g.strokeStyle = BUZ2; g.lineWidth = w * .8; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
    S.daire(g, c[0], c[1], G.hr, '#4C86D8', INK, w); S.daire(g, c[0], c[1], G.hr * .72, BUZ, INK, w * .7); S.daire(g, c[0], c[1], PAY * G.cd, KIZIL, INK, w * .8); S.daire(g, c[0], c[1], PAY * G.cd * .24, BUZ, INK, w * .6);
    g.strokeStyle = '#6F78A8'; g.lineWidth = w * 1.5; g.beginPath(); g.moveTo(l0[0], l0[1]); g.lineTo(l1[0], l1[1]); g.stroke();
    // süpürülen yer parlar
    g.lineCap = 'butt'; g.lineWidth = r * .1; [-.72, -.43, -.14, .14, .43, .72].forEach(function (m, n) { for (var i = 1; i < cila.length; i++) { var c0 = cila[i - 1], c1 = cila[i]; if (c1[0] - c0[0] > .3) continue; var q0 = P(c0[0], m * r + c0[2] * r * .2), q1 = P(c1[0] + .01, m * r + c1[2] * r * .2); g.strokeStyle = 'rgba(255,255,255,' + (.35 + .6 * c1[1]).toFixed(2) + ')'; g.beginPath(); g.moveTo(q0[0], q0[1]); g.lineTo(q1[0], q1[1]); g.stroke(); } });
    g.restore();
    if (T.hal === 'kay') { var d = P(durak(), 0); g.globalAlpha = .55; g.setLineDash([r * .22, r * .26]); S.daire(g, d[0], d[1], r, null, INK, w); g.setLineDash([]); g.globalAlpha = 1; }   // soluk taş: duracağı yer
    var t = P(T.u, 0), dn = (T.u + .8) * .9;
    if (el > .02) { var yon = S.dik ? [0, 1] : [-1, 0], uz = r * 1.02 + (1 - el) * r * 4, e0 = [t[0] + yon[0] * uz, t[1] + yon[1] * uz], e1 = [t[0] + yon[0] * (uz + S.w), t[1] + yon[1] * (uz + S.w)]; g.save(); if (S.dik) { g.beginPath(); g.rect(0, 0, S.w, S.h - S.altta + 3); g.clip(); } g.lineCap = 'round'; [[r * .86, INK], [r * .86 - w * 2, '#3F8F8A']].forEach(function (k) { g.strokeStyle = k[1]; g.lineWidth = k[0]; g.beginPath(); g.moveTo(e0[0] + yon[0] * r * .7, e0[1] + yon[1] * r * .7); g.lineTo(e1[0], e1[1]); g.stroke(); }); S.daire(g, e0[0] + yon[0] * r * .22, e0[1] + yon[1] * r * .22, r * .4, '#B97B4E', INK, w); g.restore(); }
    tasCiz(g, t[0], t[1], r, dn);
    // süpürge: başı taşın önünde, sapı turuncu
    if (sup) {
      var s = supYeri(), f = P(Math.max(0, T.u) + r * 1.62 / G.cd, salla * r * .62), k = S.dik ? 0 : Math.PI / 2; g.lineCap = 'round'; [[r * .4, INK], [r * .4 - w * 1.8, TUT]].forEach(function (m) { g.strokeStyle = m[1]; g.lineWidth = m[0]; g.beginPath(); g.moveTo(f[0], f[1]); g.lineTo(s[0], s[1]); g.stroke(); });
      g.save(); g.translate(f[0], f[1]); g.rotate(k); S.kart(g, -r * .86, -r * .3, r * 1.72, r * .6, r * .24, '#EBCB6B', INK, w); g.strokeStyle = INK; g.lineWidth = w * .6; [-.5, -.17, .17, .5].forEach(function (n) { g.beginPath(); g.moveTo(n * r, -r * .12); g.lineTo(n * r, r * .14); g.stroke(); }); g.restore();
      var R = 25 * Math.max(.9, S.b); S.daire(g, s[0], s[1], R, TUT, INK, w * .9); g.save(); g.translate(s[0], s[1]); g.rotate(S.dik ? 0 : Math.PI / 2); g.strokeStyle = INK; g.lineWidth = Math.max(3.2, 4 * S.b); g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(-R * .2, -R * .32); g.lineTo(-R * .52, 0); g.lineTo(-R * .2, R * .32); g.moveTo(R * .2, -R * .32); g.lineTo(R * .52, 0); g.lineTo(R * .2, R * .32); g.stroke(); g.restore();
    }
  }

  /* ---- 5. adım: Voyager ---- */
  var YILDIZ = (function () { var r = S.rasgele(19), n = []; for (var i = 0; i < 90; i++) n.push([r(), r(), r()]); return n; })();
  function uzay(g) {
    g.fillStyle = GECE; g.fillRect(0, 0, S.w, S.h); YILDIZ.forEach(function (p) { var h = 5 + 13 * p[2], x = (p[0] * (S.w + 40) - (S.az ? 0 : S.t * h)) % (S.w + 40); if (x < 0) x += S.w + 40; S.daire(g, x - 20, p[1] * S.h, .8 + p[2] * 1.6, '#8D98D6'); });
    var x = S.w * (S.dik ? .415 : S.kisa ? .66 : .64), y = S.dik ? (S.ust + S.h - S.altta) / 2 : S.kisa ? S.h * .57 : S.h * .53, u = S.dik ? Math.min(S.w * .225, (S.h - S.ust - S.altta) * .32) : Math.min(S.h * .24, S.w * .14), w = Math.max(3, u * .035), M = '#05081C', GR = '#B9C1DC';
    g.save(); g.translate(x, y); g.rotate(-.12); var cubuk = function (L, k, c) { g.lineCap = 'round'; [[k + w * 2, M], [k, c]].forEach(function (m) { g.strokeStyle = m[1]; g.lineWidth = m[0]; g.beginPath(); g.moveTo(L[0] * u, L[1] * u); g.lineTo(L[2] * u, L[3] * u); g.stroke(); }); };
    // uzun ince kol: iki çubuk arasında zikzak
    var A = [.2, .3], B = [2.35, 1.12], n = 16, i, p, q, D = [B[0] - A[0], B[1] - A[1]], U = Math.hypot(D[0], D[1]), N = [-D[1] / U * .05, D[0] / U * .05]; g.strokeStyle = GR; g.lineWidth = Math.max(1.6, w * .55); g.lineJoin = 'round'; g.beginPath(); for (i = 0; i <= n; i++) { p = i / n; q = i % 2 ? 1 : -1; g[i ? 'lineTo' : 'moveTo']((A[0] + D[0] * p + N[0] * q) * u, (A[1] + D[1] * p + N[1] * q) * u); } g.stroke(); [-1, 1].forEach(function (k) { g.beginPath(); g.moveTo((A[0] + N[0] * k) * u, (A[1] + N[1] * k) * u); g.lineTo((B[0] + N[0] * k) * u, (B[1] + N[1] * k) * u); g.stroke(); }); S.kart(g, (B[0] - .07) * u, (B[1] - .07) * u, .16 * u, .16 * u, 4, GR, M, w);
    // enerji kolu ve alet kolu
    cubuk([-.1, .35, -1.35, .95], u * .05, GR); [[-.72, .65], [-.98, .775], [-1.24, .9]].forEach(function (k) { g.save(); g.translate(k[0] * u, k[1] * u); g.rotate(2.695); S.kart(g, -.115 * u, -.12 * u, .23 * u, .24 * u, 4, '#7C86B0', M, w); g.beginPath(); g.moveTo(-.04 * u, -.12 * u); g.lineTo(-.04 * u, .12 * u); g.moveTo(.04 * u, -.12 * u); g.lineTo(.04 * u, .12 * u); g.strokeStyle = M; g.lineWidth = w * .6; g.stroke(); g.restore(); });
    cubuk([.2, .12, 1.18, -.42], u * .055, GR); S.kart(g, .98 * u, -.72 * u, .34 * u, .3 * u, 5, '#8E98C2', M, w); S.kart(g, 1.2 * u, -.46 * u, .26 * u, .22 * u, 5, GR, M, w); S.daire(g, 1.33 * u, -.35 * u, .055 * u, M); S.daire(g, 1.12 * u, -.57 * u, .075 * u, M);
    // gövde ve altın plak
    S.sekil(g, [[-.42, .1], [.42, .1], [.52, .3], [.42, .52], [-.42, .52], [-.52, .3]].map(function (k) { return [k[0] * u, k[1] * u]; }), '#A8B0CE', M, w * 1.2); g.beginPath(); g.moveTo(-.2 * u, .1 * u); g.lineTo(-.24 * u, .52 * u); g.moveTo(.2 * u, .1 * u); g.lineTo(.24 * u, .52 * u); g.strokeStyle = M; g.lineWidth = w * .7; g.stroke(); S.oval(g, 0, .31 * u, .13 * u, .15 * u, 0, '#EBCB6B', M, w * .8); S.daire(g, 0, .31 * u, .03 * u, M);
    // büyük çanak anten
    S.oval(g, -.06 * u, -.12 * u, 1.02 * u, .5 * u, -.16, '#C5CCE4', M, w * 1.4); S.oval(g, -.08 * u, -.19 * u, .98 * u, .43 * u, -.16, '#F1F4FF', M, w); S.oval(g, -.08 * u, -.17 * u, .52 * u, .21 * u, -.16, null, '#C5CCE4', w); [[-.72, -.12], [.5, -.36], [-.02, .1]].forEach(function (k) { cubuk([k[0], k[1], -.2, -.78], u * .022, GR); }); S.oval(g, -.2 * u, -.8 * u, .16 * u, .075 * u, -.16, '#F1F4FF', M, w);
    g.restore();
  }

  function ciz(g, dt) { if (sahne === 'uzay') uzay(g); else if (sahne === 'buz') korling(g, dt); else kutuSahne(g, dt); }
  function yerles() {
    var d = S.dik, k = S.kisa; G.boy = d ? Math.min(S.w * .33, (S.h - S.ust - S.altta) * .42) : k ? S.h * .4 : Math.min(S.h * .36, S.w * .18); G.kw = G.boy * .6; G.kh = G.boy * .55; G.lw = Math.max(2.6, G.boy * .021); G.pan = S.sinir(G.boy * .62, 62, 150);
    G.x0 = S.w * (d ? .4 : .27); G.d = (S.w - G.x0 - G.kw - (d ? 10 : 36)) / 6.35; G.bant = d ? 24 : k ? 20 : S.h * .062; G.y = d ? S.ust + (S.h - S.altta - S.ust) * (sahne === 'kutu' && izle ? .62 : .58) : S.h * (k ? .735 : .735); G.ir = d ? 11 : k ? 10 : 15 * S.sinir(S.b, .9, 1.4);
    G.L0 = Math.max(.8, (G.x0 - ELU * G.boy - (d ? G.boy * .24 : S.w * .05)) / G.d); if (K.hal === 'bekle') K.s = -G.L0;
    G.ray = function () { return d ? [78, S.h - S.altta - 34, S.w - 78, S.h - S.altta - 34] : [S.w * .56, S.h - (k ? 36 : 58 * S.sinir(S.b, .9, 1.3)), S.w * .86, S.h - (k ? 36 : 58 * S.sinir(S.b, .9, 1.3))]; };
    // körling pisti
    if (d) { G.cx = S.w * .5; G.tr = S.sinir(S.w * .068, 20, 46); G.c0 = S.h - S.altta - G.tr * 1.2 - 40; G.cd = (G.c0 - S.ust - G.tr - 8) / 6.75; G.cy = S.w * .4; }
    else { var ust = k ? 112 : S.ust + 4, alt = S.h - (k ? 70 : 104 * S.sinir(S.b, .9, 1.2)); G.cx = (ust + alt) / 2; G.cy = (alt - ust) / 2; G.tr = S.sinir(Math.min(G.cy * .27, S.w * .046), 16, 62); G.c0 = S.w * .135 + G.tr; G.cd = (S.w - G.c0 - G.tr - 14) / 6.75; }
    G.hr = Math.min(G.cy * .86, G.cd * 1.75); G.ref = 310 * S.sinir(S.b, .55, 1.2);
    if (topuz) topuz.duzelt(); if (secki) secki.duzelt(); if (sup) sup.duzelt();
  }
  function sifirla(s) { sahne = s; topuz = secki = sup = null; bayrak = null; tahmin = ''; iz = {}; izle = false; puruz = 0; eskiZemin = null; silme = 1; zemin = 'parke'; oto = false; T.hal = 'bekle'; T.u = -.8; T.v = 0; cila = []; el = 1; G.dene = 0; yerles(); kur(2); }
  function degis(z) { if (z !== zemin) { eskiZemin = zemin; zemin = z; silme = 0; } }

  var adimlar = [
    /* 1. Tahmin et, sonra it */
    { gir: function () {
        sifirla('kutu'); bayrak = .25; var self = this, itildi = false;
        S.de('Çocuk kutuyu çizgide bırakacak. Kutu nerede durur?', 'Bayrağı oraya götür.');
        topuz = S.topuz({ ad: 'Bayrak', k: .04, ink: INK, ray: false, yer: function () { var y = G.y + G.bant * .5; return [X(0) + G.kw / 2, y, X(6.3) + G.kw / 2, y]; }, deg: function (k) { bayrak = 6.3 * k; }, birak: function () { if (!itildi) S.dugme('İt', bas); } }); bayrak = 6.3 * .04;
        function bas() { if (itildi) return; itildi = true; S.dugme(null); topuz.tut.goster(false); S.de('Bakalım kutu bayrağında mı duracak?'); it(YAVAS.parke, son); }
        function son() { var f = K.s - bayrak; S.de('Çocuk bıraktı, kutu biraz daha kayıp durdu.', Math.abs(f) < .5 ? 'Tahminin çok yakın.' : f > 0 ? 'Bayrağını geçti.' : 'Bayrağına varamadı.'); S.devam(); }
        this.ileri = function () { if (!itildi) S.yuru(topuz.k, .3, 900, topuz.koy, function () { S.dugme('İt', bas); }); return true; };
      } },
    /* 2. Kutuyu ne durduruyor? Üç zemin, hep aynı itiş */
    { iki: true, gir: function () {
        sifirla('kutu'); K.s = V0 * V0 / (2 * YAVAS.parke); K.hal = 'dur'; poz = 0; var self = this, secim = 1, bitti = false;
        S.de('Sence kutuyu ne durdurdu?'); S.secenek(['İtme bitti', 'Zemin tuttu'], cevap);
        function cevap(i) {
          secim = i; tahmin = ['itme bitti', 'zemin tuttu'][i]; S.dugmeSayisi(1); S.de('Zemini değiştirip bakalım.', 'Üçünü de dene. İtiş hep aynı.');
          secki = S.secki({ liste: [['hali', 'Halı', YUZEY.hali], ['parke', 'Parke', YUZEY.parke], ['buz', 'Buz', YUZEY.buz]], deg: dene }); self.ileri = sirada;
        }
        function dene(z) { degis(z); it(YAVAS[z], function () { iz[z] = V0 * V0 / (2 * YAVAS[z]); if (iz.hali && iz.parke && iz.buz) tam(); }); S._yol = S.t + V0 / YAVAS[z] + 2 * G.L0 / V0 + .5; }
        function sirada() { if (!bitti && K.hal !== 'it' && K.hal !== 'kay') secki.sec(!iz.hali ? 'hali' : !iz.parke ? 'parke' : 'buz'); return true; }
        function tam() { if (bitti) return; bitti = true; S.de('İtiş aynıydı. Az tutan zeminde kutu uzağa gitti.', secim ? 'Bildin: Kutuyu zemin durduruyor.' : 'Kutuyu durduran zeminmiş.'); S.devam(); }
        this.ileri = function () { cevap(1); };
      } },
    /* 3. Görev: körling */
    { gir: function () {
        sifirla('buz');
        S.de('Taşı kırmızı dairede durdur.', 'Taş kayarken önünü hızlı hızlı süpür: Buz onu daha az tutar.');
        var ox = 0, oy = 0; sup = S.tut({ ad: 'Süpürge', cap: 130, basla: function () { ox = null; }, cek: function (x, y) { if (ox !== null) { var a = x - ox, b = y - oy; yol += Math.hypot(a, b); salla = S.sinir(salla + (S.dik ? a : b || a) / (G.tr * .9), -1, 1); } ox = x; oy = y; }, tus: function (a, b) { yol += G.ref * .2; salla = S.sinir(salla + (a || b) * .9, -1, 1); } });
        sup.duzelt = function () { var p = supYeri(); sup.yer(p[0], p[1]); }; sup.duzelt(); S.dugme('Yolla', at);
        function at() { oto = S._bas === S.t; if (oto) S._yol = S.t + 5.2; S.dugme(null); yolla(son); if (G.dene) S.de('Taşı kırmızı dairede durdur.', 'Soluk halka, şimdi bıraksan duracağı yeri gösterir.'); G.dene++; }
        function son() {
          var f = T.u - HEDEF; if (Math.abs(f) <= PAY) { oto = false; S.de('Oldu! Taşı kimse itmedi, buz onu daha az tuttu.', 'Süpürünce buz biraz ısınır, taş daha kolay kayar.'); S.devam(); return; }
          S.de(f < 0 ? 'Varmadı. Biraz daha süpür.' : 'Geçti. Bu kez daha az süpür.'); S.dugme('Yeniden', at);
        }
        this.ileri = function () { return true; };                 // düğme görünürken kumanda onu basar, süpürgeyi de kendisi oynatır
      } },
    /* 4. Adını koy: sürtünme. Sürtünme hiç olmasa? */
    { gir: function () {
        sifirla('kutu'); izle = true; zemin = 'puruz'; puruz = 1; yerles(); kur(2); var bitti = false;
        S.de('Zeminin tutmasına sürtünme denir.', 'Topuzla sürtünmeyi yok et, sonra it.');
        topuz = S.topuz({ ad: 'Sürtünme', k: 0, ink: INK, ray: INK, yer: function () { return G.ray(); }, deg: function (k) { puruz = k > .94 ? 0 : 1 - k * .9; if (K.hal !== 'it' && K.hal !== 'kay') { kur(2); } }, birak: function (k) { if (k > .86) topuz.koy(1); } });
        S.dugme('İt', bas);
        function bas() { S.dugme(null); if (S._bas === S.t && puruz) S.yuru(topuz.k, 1, 1000, topuz.koy, git); else git(); }
        function git() { S.de(puruz ? 'Bakalım nereye kadar gidecek?' : 'Şimdi zemin kutuyu hiç tutmuyor.'); topuz.tut.goster(false); var a = puruz ? S.ara(.42, 3, (puruz - .15) / .85) : 0; it(a, durdu); if (!a) { S.sonra(2 * G.L0 / V0 * 1000 + 3600, tam); S._yol = S.t + 2 * G.L0 / V0 + 3.7; } }
        function durdu() { S.de('Sürtünme kutuyu yine durdurdu.', 'Topuzu “yok” yazısına kadar götür.'); topuz.tut.goster(true); S.dugme('İt', bas); }
        function tam() { if (bitti) return; bitti = true; S.de('Durduracak bir şey yok: Kutu hep gidiyor.', 'Kutuyu durduran itmenin bitmesi değil, sürtünmedir.'); S.devam(); }
        this.ileri = function () { return true; };
      } },
    /* 5. Son soru */
    { son: true, gir: function () {
        sifirla('uzay'); S.yaziRengi('#F4F7FF', '#F4F7FF');
        S.de('Bu uzay aracını kimse itmiyor. Neden durmuyor?', 'Voyager 1977’den beri yolda. Yanındakiyle konuş.');
        S.bitir({ devam: [{ ad: 'Kuvvet laboratuvarı', baslik: 'PhET: Kuvvet ve Hareket, Temel', phet: 'https://phet.colorado.edu/sims/html/forces-and-motion-basics/latest/forces-and-motion-basics_tr.html?screens=3' }] });
      }, cik: function () { S.yaziRengi(INK, INK); } }
  ];
  S.kur({ kagit: KAGIT, altyazi: INK, yazi: INK, odak: INK, yerles: yerles, ciz: ciz, adimlar: adimlar });
  window.__D = { G: G, K: K, T: T, X: X, durak: durak, gayret: function () { return gayret; }, HEDEF: HEDEF, PAY: PAY, iz: function () { return iz; } };
})();

// başlık: Buzda neden kayarız, halıda neden kaymayız?
// araç
(function () {
  'use strict';
  var KAGIT = '#CDE7F5', INK = '#17324D', TUT = '#FF7033', BEYAZ = '#FFFFFF', TAHTA = '#C2925C', TAHTA2 = '#A87A48', BUZ = '#EAF8FE', BUZ2 = '#B5DDF1', HALI = '#B8324A', HALI2 = '#8A2138', KREM = '#F7E7C6', YAY = '#7FA9C4', TABAN = '#46566F', TEAL = '#2E8B7A', TEAL2 = '#1F6458', SARI = '#FFD25E', DERI = '#4C567C', DERI2 = '#2E3759', DEMIR = '#C6CFE4';
  var RAD = Math.PI / 180, ENCOK = 47, G = {}, sahne = 'rampa', zemin = 'buz', ayak = 'spor', aci = 0, hedefAci = null, s = 0, v = 0, kayiyor = false, vardi = false, kol = null, bayrak = null, tahmin = null, izler = [], buyutec = null, secki = null, dus = 0, bakis = { buz: 0, hali: 0 };
  // Kaymanın başladığı açı: tan(açı) = o iki yüzey arasındaki sürtünme katsayısı
  var ACI = { buz: { spor: 5 }, hali: { spor: 38, deri: 26, patik: 18 } };

  /* ---- rampa: önden, biraz üstten bakış. s tahta boyunca, d derinliğe doğru ---- */
  function P(q, d) { var c = Math.cos(aci * RAD), n = Math.sin(aci * RAD); return [G.x + q * c + d * G.dx, G.y - q * n + d * G.dy]; }
  function yayN(a, r) { return [G.x + r * Math.cos(a * RAD), G.y - r * Math.sin(a * RAD)]; }
  function dortlu(g, a, b, d0, d1, renk) { S.sekil(g, [P(a, d0), P(b, d0), P(b, d1), P(a, d1)], renk); }
  function hareket(dt) {
    if (hedefAci !== null) { aci += (hedefAci - aci) * Math.min(1, dt * 9); if (Math.abs(aci - hedefAci) < .2) { aci = hedefAci; hedefAci = null; } kolYer(); }
    dus = Math.max(0, dus - dt * 3.4); if (hedefAci !== null || dus > 0) return;
    var mu = Math.tan(ACI[zemin][ayak] * RAD), n = Math.max(1, Math.ceil(dt / .004)), h = dt / n, t = aci * RAD;
    if (!kayiyor && !vardi && Math.tan(t) >= mu) { kayiyor = true; if (G.kaydi) G.kaydi(); }
    if (kayiyor) while (n--) { v += G.L * 9.8 / .95 * (Math.sin(t) - mu * .76 * Math.cos(t)) * h; if (v < 0) { v = 0; kayiyor = false; break; } s -= v * h; if (s < G.son) { s = G.son; if (v > G.L * .25) v *= -.2; else { v = 0; kayiyor = false; vardi = true; if (G.bitti) S.sonra(280, G.bitti); break; } } }
  }
  function yuzey(g) {
    var L = G.L, t = G.t, w = G.w, i, k, a = L * .015, b = L * .985, buz = zemin === 'buz', kal = t * .62, alt = function (q, d, y) { var p = P(q, d); return [p[0], p[1] + y]; };
    // destek çubuğu
    if (aci > .8) { var u = P(L * .8, .5), y0 = G.y + t; g.strokeStyle = INK; g.lineCap = 'round'; g.lineWidth = w * 3.4; g.beginPath(); g.moveTo(u[0], y0 - t * .4); g.lineTo(u[0], u[1] + t * .6); g.stroke(); g.strokeStyle = DEMIR; g.lineWidth = w * 1.5; g.stroke(); S.kart(g, u[0] - t * 1.6, y0 - t * .5, t * 3.2, t * .5, 3, DEMIR, INK, w); }
    // tahtanın önü, ucu; üstündeki kaplama
    S.sekil(g, [P(0, 0), P(L, 0), alt(L, 0, t), alt(0, 0, t)], TAHTA, INK, w); S.sekil(g, [P(L, 0), P(L, 1), alt(L, 1, t), alt(L, 0, t)], TAHTA2, INK, w); S.sekil(g, [P(0, 0), P(L, 0), P(L, 1), P(0, 1)], TAHTA, INK, w);
    g.save(); g.translate(0, -kal * .9);
    S.sekil(g, [P(a, 0), P(b, 0), alt(b, 0, kal), alt(a, 0, kal)], buz ? BUZ2 : HALI2, INK, w); S.sekil(g, [P(b, 0), P(b, 1), alt(b, 1, kal), alt(b, 0, kal)], buz ? '#93C9E4' : HALI2, INK, w); S.sekil(g, [P(a, 0), P(b, 0), P(b, 1), P(a, 1)], buz ? BUZ : HALI);
    if (buz) { [[.05, .3, .72], [.36, .52, .72], [.12, .2, .3], [.62, .92, .34], [.44, .58, .28], [.74, .82, .74]].forEach(function (c) { g.strokeStyle = BUZ2; g.lineWidth = Math.max(3, t * .24); g.lineCap = 'round'; var p = P(L * c[0], c[2]), q = P(L * c[1], c[2]); g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); }); }
    else {
      dortlu(g, a, b, .1, .2, KREM); dortlu(g, a, b, .8, .9, KREM); var n = 15, e = (b - a) / n; for (i = 0; i < n; i++) { var m = a + e * (i + .5); S.sekil(g, [P(m - e * .46, .5), P(m, .27), P(m + e * .46, .5), P(m, .73)], i % 2 ? '#23406B' : KREM); S.sekil(g, [P(m - e * .2, .5), P(m, .4), P(m + e * .2, .5), P(m, .6)], i % 2 ? KREM : HALI); }
      // ön kenarda ilmekler, iki uçta saçak
      g.strokeStyle = '#D35A70'; g.lineWidth = Math.max(2, t * .13); g.lineCap = 'round'; g.beginPath(); for (i = 0; i < 46; i++) { var q0 = P(a + (b - a) * (i + .5) / 46, 0); g.moveTo(q0[0], q0[1] + kal * .3); g.lineTo(q0[0], q0[1] + kal * .72); } g.stroke();
      g.strokeStyle = KREM; g.lineWidth = Math.max(2, t * .15); g.beginPath(); for (k = 0; k < 7; k++) [[a, -1], [b, 1]].forEach(function (u) { var q1 = P(u[0], (k + .5) / 7), q2 = P(u[0] + u[1] * L * .022, (k + .5) / 7); g.moveTo(q1[0], q1[1]); g.lineTo(q2[0], q2[1] + 2); }); g.stroke();
    }
    S.sekil(g, [P(a, 0), P(b, 0), P(b, 1), P(a, 1)], null, INK, w); g.restore();
    // menteşe, önündeki durdurucu
    S.daire(g, G.x, G.y + t * .5, t * .95, DEMIR, INK, w); S.daire(g, G.x, G.y + t * .5, t * .24, INK);
  }

  /* ---- ayakkabılar: burun solda, boy 100 birim, (0, 0) tabanın ortası ---- */
  function yol(g, d, renk, w) { var p = new Path2D(d); if (renk) { g.fillStyle = renk; g.fill(p); } if (w !== 0) { g.lineWidth = w; g.stroke(p); } }
  function ayakkabi(g, tip, x, y, boy, a, kalin) {
    var k = boy / 100, w = (kalin || Math.max(2.8, boy * .02)) / k, i; g.save(); g.translate(x, y); g.rotate(-(a || 0)); g.scale(k, k); g.strokeStyle = INK; g.lineJoin = g.lineCap = 'round';
    if (tip === 'spor') {
      for (i = 0; i < 9; i++) { g.fillStyle = TABAN; g.beginPath(); g.rect(-45.5 + i * 10.4, -4.4, 7, 4.4); g.fill(); g.lineWidth = w * .8; g.stroke(); }
      yol(g, 'M-47-4Q-53-8-50-12L47-13Q52-9 47-4Z', TABAN, w); yol(g, 'M-3-57L-1-73Q3-78 11-76 15-74 15-64Z', '#57B3A2', w);
      yol(g, 'M-50-17C-53-28-44-35-32-38-19-41-12-48-6-57L1-66C5-71 12-70 14-65 18-57 27-55 34-60 39-65 46-66 48-60 51-49 47-36 49-20L0-18Z', TEAL, w); yol(g, 'M3-67C9-73 36-74 46-63 40-66 37-63 34-60 27-55 18-57 14-65 12-69 7-70 3-67Z', TEAL2, w * .8);
      yol(g, 'M-50-17C-53-28-44-35-35-37.500-30-32-27-25-28-17Z', '#F4F7FB', w); yol(g, 'M37-62C43-66 47-64 48-60 51-49 47-36 49-20L37-19.500C34-33 35-48 37-62Z', SARI, w); yol(g, 'M-50-10Q-54-15-50-20.500-28-23 0-21.500L48-23Q53-17 48-10.500Z', BEYAZ, w); g.strokeStyle = '#D0455F'; yol(g, 'M-47-15.300Q-24-17.300 0-16.300L47-17.300', null, 2.500); g.strokeStyle = INK;
      for (i = 0; i < 4; i++) { var ax = -22 + i * 7, ay = -36.500 - i * 5.8; g.strokeStyle = INK; g.lineWidth = w + 3.4; g.beginPath(); g.moveTo(ax - 2, ay - 3.500); g.lineTo(ax + 8.500, ay + 1.500); g.stroke(); g.strokeStyle = BEYAZ; g.lineWidth = 3.4; g.stroke(); } g.strokeStyle = INK;
      yol(g, 'M20-49.500L23-42.500 30.500-42 24.500-37.300 26.500-30 20-34 13.500-30 15.500-37.300 9.500-42 17-42.500Z', SARI, w * .75);
    } else if (tip === 'deri') {
      yol(g, 'M22-9H47V0H22Z', DERI2, w); yol(g, 'M-47-1Q-53-4-49-8L47-9.500V-6L20-5.500 18-1Z', '#D8B486', w);
      yol(g, 'M-49-8C-53-19-43-26-30-29-17-32-9-38-2-46 4-53 13-52 16-46 23-40 34-42 42-49 47-50 50-46 49-36L48-9.500Z', DERI, w); yol(g, 'M1-47.500C7-54 36-56 45-49 41-49 34-42 30-42 23-41 18-43 16-46 13-52 5-52 1-47.500Z', DERI2, w * .8);
      yol(g, 'M-31-29C-25-24-23-16-24-8.500', null, w * .8); yol(g, 'M30-42C28-32 29-20 32-9', null, w * .8); g.save(); g.setLineDash([.1, 4]); yol(g, 'M-20-25C-6-24 8-24 26-26', null, w * .8); g.restore(); for (i = 0; i < 3; i++) { g.strokeStyle = INK; g.lineWidth = w + 2.6; g.beginPath(); g.moveTo(-13 + i * 7.500, -35 - i * 5); g.lineTo(-4 + i * 7.500, -31 - i * 4.500); g.stroke(); g.strokeStyle = DERI2; g.lineWidth = 2.6; g.stroke(); } g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 3; g.beginPath(); g.moveTo(-43, -17); g.quadraticCurveTo(-40, -22, -35, -23); g.stroke();
    } else {
      yol(g, 'M-45 0C-55-6-52-24-38-29-22-33-10-37-3-52V-62H39V-24C43-14 45-3 37 0Z', '#8E6FD0', w); g.save(); g.clip(new Path2D('M-45 0C-55-6-52-24-38-29-22-33-10-37-3-52V-62H39V-24C43-14 45-3 37 0Z'));
      g.strokeStyle = '#F2C6DA'; g.lineWidth = 5; [[-9, 0], [-20, 1]].forEach(function (b) { g.beginPath(); for (i = 0; i <= 26; i++) g[i ? 'lineTo' : 'moveTo'](-52 + i * 4, b[0] + (i % 2 ? -4 : 0)); g.stroke(); }); g.strokeStyle = '#6B4FB0'; g.lineWidth = 1.6; for (var c = 0; c < 6; c++) for (i = 0; i < 22; i++) { var px = -50 + i * 4.500, py = -32 - c * 6; g.beginPath(); g.moveTo(px, py); g.lineTo(px + 1.900, py + 2.900); g.lineTo(px + 3.800, py); g.stroke(); } g.restore(); g.strokeStyle = INK; yol(g, 'M-45 0C-55-6-52-24-38-29-22-33-10-37-3-52V-62H39V-24C43-14 45-3 37 0Z', null, w);
      S.kart(g, -8, -73, 52, 15, 7, '#F2C6DA', INK, w); g.lineWidth = w * .7; for (i = 0; i < 7; i++) { g.beginPath(); g.moveTo(-2 + i * 6.700, -70); g.lineTo(-2 + i * 6.700, -61); g.stroke(); } S.daire(g, -15, -41, 8.500, SARI, INK, w); [[-3, -2], [2.500, 2], [2, -4]].forEach(function (b) { g.lineWidth = w * .6; g.beginPath(); g.moveTo(-15 + b[0], -41 + b[1]); g.lineTo(-15 + b[0] * 1.700, -41 + b[1] * 1.700); g.stroke(); });
    }
    g.restore();
  }
  function simge(g, tip, x, y, r) { if (tip === 'buz') S.kar(g, x, y, r * .95, '#2F7FB8'); else if (tip === 'hali') { S.kart(g, x - r * 1.05, y - r * .62, r * 2.1, r * 1.24, 3, HALI, INK, Math.max(2, r * .16)); S.sekil(g, [[x - r * .62, y], [x, y - r * .4], [x + r * .62, y], [x, y + r * .4]], KREM); } else ayakkabi(g, tip, x, y + r * .72, r * 2.5, 0, Math.max(1.6, r * .11)); }

  function kolYer() { if (!kol) return; var p = P(G.L, .5); kol.yer(p[0], p[1]); }
  function kolVer() {
    kol = S.tut({ ad: 'Tahtanın ucu', cap: 92, cek: function (x, y) { koy(Math.atan2(G.y + G.dy * .5 - y, x - G.x - G.dx * .5) / RAD); }, tus: function (dx, dy) { koy(aci + (dx - dy) * 1.6); } });
    function koy(a) { if (a < -90) a = ENCOK; hedefAci = null; aci = S.sinir(a, 0, ENCOK); kolYer(); if (aci < 1 && vardi) yenile(); } kol.koy = koy; kolYer();
  }
  function yenile() { s = G.L * .76; v = 0; kayiyor = vardi = false; dus = 1; }
  function yuvarlak(g, x, y, a) { var r = 23 * Math.max(.86, S.b); S.daire(g, x, y, r, TUT); g.save(); g.translate(x, y); g.rotate(a); g.strokeStyle = INK; g.lineWidth = Math.max(3.4, 4 * S.b); g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(-r * .2, -r * .32); g.lineTo(-r * .52, 0); g.lineTo(-r * .2, r * .32); g.moveTo(r * .2, -r * .32); g.lineTo(r * .52, 0); g.lineTo(r * .2, r * .32); g.stroke(); g.restore(); }

  function rampaSahne(g, dt) {
    hareket(dt); var R = G.R, w = G.w, i;
    g.strokeStyle = INK; g.lineWidth = w * 1.3; g.lineCap = 'round'; g.beginPath(); g.moveTo(G.x - G.L * .07, G.y + G.t * 1.05); g.lineTo(G.x + R * 1.04, G.y + G.t * 1.05); g.stroke();
    g.setLineDash([2, 11]); g.strokeStyle = YAY; g.lineWidth = Math.max(3.4, w); g.beginPath(); g.arc(G.x, G.y, R, -ENCOK * RAD, 0); g.stroke(); g.setLineDash([]);
    izler.forEach(function (z) { var uz = tahmin !== null && z.a > 10 && z.a > tahmin + 1.9 && z.a < tahmin + 13 ? G.t * 3.4 : 0, a = yayN(z.a, R - G.t * .75), b = yayN(z.a, R + G.t * .75 + uz), c = yayN(z.a, R + G.t * .9 + G.ib * 1.3 + uz); g.strokeStyle = INK; g.lineWidth = w * 1.25; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); simge(g, z.tip, c[0], c[1], G.ib); });
    yuzey(g); var p = P(s, .36), y = p[1] - G.t * .56; if (dus > 0) y -= G.L * .16 * dus * dus; ayakkabi(g, ayak, p[0], y, G.boy, aci * RAD);
    if (tahmin !== null) { var f = yayN(tahmin, R); S.bayrak(g, f[0], f[1] - (bayrak && bayrak.acik ? 12 : 0), G.t * 4.2, 1, INK); if (bayrak && bayrak.acik) yuvarlak(g, f[0], f[1], -(90 + tahmin) * RAD); else S.daire(g, f[0], f[1], w * 1.5, INK); }
    if (kol && kol.acik) yuvarlak(g, kol.x, kol.y, -(90 + aci) * RAD); if (secki) secki.ciz(g);
  }

  /* ---- büyüteçle: tabanla yüzeyin değdiği yer. Desenler bloğa bağlıdır, mercek gezdikçe kayar ---- */
  function mikro(g, x, y, r) {
    var b = G.blok, X = function (u) { return x + (u - x) * 3; }, Y = function (u) { return y + (u - y) * 1.9; }; g.fillStyle = '#E6F4FB'; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.lineCap = g.lineJoin = 'round';
    [b.x0, b.x1].forEach(function (bx, k) { if (X(bx) < x + r + 9 && X(bx + b.w) > x - r - 9) kesit(g, x, y, r, X(bx), X(bx + b.w), X(bx + (b.w - b.boy * .94) / 2), X(bx + (b.w + b.boy * .94) / 2), Y(b.y), Y(b.y + b.h), !k); });
  }
  function kesit(g, x, y, r, L, R, tl, tr, cy, alt, buz) {
    var w = Math.max(3, r * .032), st = r * .235, T = st * 4, dis = st * 1.9, der = r * .36, t = S.az ? 0 : S.t, wig = Math.sin(t * 2.3) * r * (buz ? .3 : .05), a0 = Math.max(L, x - r - 12), a1 = Math.min(R, x + r + 12), i, u, s0 = L + Math.round((tl - L) / st) * st;
    if (buz) {                                                    // buz: neredeyse dümdüz, birkaç yerde değiyor
      var yz = function (u) { u = (u - L) / r; return cy + r * .035 + Math.sin(u * 5.1) * r * .02 - Math.pow(Math.max(0, Math.sin(u * 2.4)), 14) * r * .05; };
      g.beginPath(); g.moveTo(a0, alt); for (i = 0; i <= 44; i++) { u = S.ara(a0, a1, i / 44); g.lineTo(u, yz(u)); } g.lineTo(a1, alt); g.closePath(); g.fillStyle = BUZ2; g.fill(); g.strokeStyle = INK; g.lineWidth = w; g.stroke();
      g.strokeStyle = '#8CCDEB'; g.lineWidth = r * .05; g.beginPath(); for (i = 0; i <= 44; i++) { u = S.ara(a0 + w, a1 - w, i / 44); g[i ? 'lineTo' : 'moveTo'](u, yz(u) + r * .045); } g.stroke();
      g.strokeStyle = '#E4F5FC'; g.lineWidth = r * .045; var e = r * .62; for (i = Math.max(0, Math.floor((a0 - L) / e) - 1); L + i * e < a1; i++) { var q = L + (i + .2) * e, en = r * (.2 + i % 2 * .16), d = cy + r * (.26 + i * 7 % 3 * .22); if (q + en < R - r * .1 && d < alt - r * .08) { g.beginPath(); g.moveTo(q, d); g.lineTo(q + en, d); g.stroke(); } }
    } else {                                                      // halı: ilmekler dişlerin arasına girip tutunuyor
      var ta = cy + r * .52, renk = ['#D34D66', '#EE93A4', '#C23A53', '#E57F92']; g.fillStyle = HALI2; g.fillRect(a0, ta - r * .12, a1 - a0, alt - ta + r * .12); g.strokeStyle = '#B8324A'; g.lineWidth = r * .04; g.setLineDash([r * .12, r * .11]); [.16, .32, .48].forEach(function (k, j) { if (ta + r * k > alt - r * .06) return; g.lineDashOffset = (j % 2 ? r * .115 : 0) - (L - a0); g.beginPath(); g.moveTo(a0, ta + r * k); g.lineTo(a1, ta + r * k); g.stroke(); }); g.setLineDash([]); g.lineDashOffset = 0;
      for (i = Math.max(0, Math.floor((a0 - L) / st) - 1); L + (i + 1) * st < R + 2 && L + i * st < a1 + st; i++) {
        var xb = L + (i + .5) * st, ph = Math.round((xb - s0) / st - .5), bos = xb < s0 || xb > tr || (ph % 4 + 4) % 4 > 1, tepe = bos ? cy - der * .74 : cy + st * .2 + w * .5, n = st * (bos ? .24 : .27), eg = wig * (bos ? 1.5 : 1), o1 = S.ara(ta, tepe, .45), o2 = S.ara(ta, tepe, .65);
        [[st * .37 + 2 * w, INK], [st * .37, renk[i % 4]]].forEach(function (c) { g.strokeStyle = c[1]; g.lineWidth = c[0]; g.beginPath(); g.moveTo(xb - n, ta); g.bezierCurveTo(xb - n, o1, xb - n + eg, o2, xb - n + eg, tepe + n); g.arc(xb + eg, tepe + n, n, Math.PI, 0); g.bezierCurveTo(xb + n + eg, o2, xb + n, o1, xb + n, ta); g.stroke(); });
      }
      g.strokeStyle = INK; g.lineWidth = w; g.beginPath(); g.moveTo(L, cy); g.lineTo(L, alt); g.lineTo(R, alt); g.lineTo(R, cy); g.stroke();
    }
    // ayakkabının dişli tabanı, üstünde beyaz orta taban
    var n2 = Math.max(1, Math.round((tr - s0 - dis) / T)), k1 = s0 + wig, k2 = k1 + n2 * T + dis, us = cy - der - r * .34, o = r * .05; g.strokeStyle = INK; g.lineWidth = w; g.fillStyle = TEAL; g.fillRect(k1, us - r * 3, k2 - k1, r * 3); S.kart(g, k1 - r * .07, us - r * .52, k2 - k1 + r * .14, r * .6, r * .1, BEYAZ, INK, w);
    g.beginPath(); g.moveTo(k1, us); for (i = 0; i <= n2; i++) { var a = k1 + i * T; g.lineTo(a, cy - der); g.arcTo(a, cy, a + dis / 2, cy, o); g.arcTo(a + dis, cy, a + dis, cy - der, o); g.lineTo(a + dis, cy - der); } g.lineTo(k2, us); g.closePath(); g.fillStyle = TABAN; g.fill(); g.strokeStyle = INK; g.lineWidth = w; g.stroke();
  }
  function bakisSahne(g, dt) {
    var b = G.blok, w = G.w, i;
    [[b.x0, true], [b.x1, false]].forEach(function (q) {
      var x = q[0], buz = q[1]; S.kart(g, x, b.y, b.w, b.h, 8, buz ? BUZ2 : HALI, INK, w * 1.2);
      if (buz) { S.kart(g, x + w, b.y + w, b.w - 2 * w, b.h * .16, 5, BUZ); g.strokeStyle = BUZ; g.lineCap = 'round'; g.lineWidth = Math.max(4, b.h * .06); [[.1, .46, .3], [.55, .62, .28], [.2, .78, .16]].forEach(function (c) { g.beginPath(); g.moveTo(x + b.w * c[0], b.y + b.h * c[1]); g.lineTo(x + b.w * (c[0] + c[2]), b.y + b.h * c[1]); g.stroke(); }); }
      else { g.save(); S.kartYolu(g, x, b.y, b.w, b.h, 8); g.clip(); g.fillStyle = KREM; g.fillRect(x, b.y + b.h * .24, b.w, b.h * .06); g.fillRect(x, b.y + b.h * .86, b.w, b.h * .06); var n = 5, e = b.w / n, m = b.y + b.h * .58; for (i = 0; i < n; i++) { var c0 = x + e * (i + .5); S.sekil(g, [[c0 - e * .44, m], [c0, m - b.h * .22], [c0 + e * .44, m], [c0, m + b.h * .22]], i % 2 ? '#23406B' : KREM); S.sekil(g, [[c0 - e * .18, m], [c0, m - b.h * .09], [c0 + e * .18, m], [c0, m + b.h * .09]], i % 2 ? KREM : HALI); } g.restore(); g.strokeStyle = INK; g.lineCap = 'round'; for (i = 0; i < 26; i++) { var xx = x + b.w * (i + .5) / 26; [[w * 2.2, INK], [w * 1.1, '#D35A70']].forEach(function (c) { g.strokeStyle = c[1]; g.lineWidth = c[0]; g.beginPath(); g.moveTo(xx, b.y + b.h * .07); g.lineTo(xx, b.y - w * .6); g.stroke(); }); } S.kart(g, x, b.y, b.w, b.h, 8, null, INK, w * 1.2); }
      ayakkabi(g, 'spor', x + b.w * .5, b.y - (buz ? 1 : w * .6), b.boy, 0);
    });
    if (buyutec) {
      var uz = Math.abs(buyutec.y - b.y) < b.r * .55, x = buyutec.x; if (uz && x > b.x0 && x < b.x0 + b.w) bakis.buz += dt; if (uz && x > b.x1 && x < b.x1 + b.w) bakis.hali += dt; if (G.bak) G.bak(uz ? (x < b.orta ? 'buz' : 'hali') : ''); buyutec.ciz(g);
    }
  }

  /* ---- son soru: sürtünmesiz sokak ---- */
  function sokak(g) {
    var y = G.sy, b = G.sb, w = Math.max(3, b * .02), x = G.sx, i, t = S.az ? .6 : S.t * 7;
    var ox = G.ox, ow = b * 1.32, oh = b * 1.02; S.kart(g, ox, y - oh, ow, oh, 3, '#F7E7C6', INK, w); S.sekil(g, [[ox - b * .07, y - oh], [ox + ow / 2, y - oh - b * .34], [ox + ow + b * .07, y - oh]], '#C2415B', INK, w); S.kart(g, ox + ow * .39, y - b * .44, ow * .22, b * .44, 2, TEAL, INK, w); for (i = 0; i < 4; i++) S.kart(g, ox + ow * [.08, .23, .66, .81][i], y - b * .74, ow * .11, b * .24, 2, BEYAZ, INK, w * .8); S.kart(g, ox + ow * .33, y - oh + b * .06, ow * .34, b * .17, 3, INK); S.yaz(g, 'OKUL', ox + ow * .5, y - oh + b * .15, b * .115, 'center', BEYAZ);
    g.fillStyle = '#A9C9DA'; g.fillRect(0, y, S.w, S.h); g.strokeStyle = INK; g.lineWidth = w * 1.2; g.beginPath(); g.moveTo(0, y); g.lineTo(S.w, y); g.stroke();
    // adım atıyor ama yer ayağını tutmuyor
    var a = Math.sin(t), c = Math.cos(t); g.save(); g.translate(x, y); S.kart(g, -b * .3, -b * .72, b * .24, b * .34, b * .07, '#D93A74', INK, w); g.restore();
    S.cocuk(g, x, y, b, { ink: INK, ust: TEAL, saskin: true, tip: 'kivir', sac: '#3A2418', ten: '#C98A5B', egim: -.1 + .05 * Math.sin(t * .5), ayak: [[-.02 - .26 * a, .02 + .09 * Math.max(0, c)], [.02 + .26 * a, .02 + .09 * Math.max(0, -c)]], el: [[-.36, .86 + .1 * a], [.38, .82 - .1 * a]] });
    g.strokeStyle = '#6E97AE'; g.lineCap = 'round'; g.lineWidth = w; for (i = 0; i < 3; i++) { var u = S.az ? .4 : (S.t * 1.8 + i / 3) % 1; g.globalAlpha = 1 - u; g.beginPath(); g.moveTo(x - b * (.38 + u * .3), y - b * (.05 + i * .05)); g.lineTo(x - b * (.5 + u * .34), y - b * (.05 + i * .05)); g.stroke(); } g.globalAlpha = 1;
  }

  function ciz(g, dt) { g.fillStyle = KAGIT; g.fillRect(0, 0, S.w, S.h); if (sahne === 'rampa') rampaSahne(g, dt); else if (sahne === 'bakis') bakisSahne(g, dt); else sokak(g); }
  function yerles() {
    var pay = G.L ? s / G.L : .76, sec = G.secili, x0, x1, ust, alt;
    if (S.dik) { x0 = S.w * .075; x1 = S.w - 46; ust = S.ust + 34; alt = S.h - S.altta - (sec ? 104 : 34); } else { x0 = S.w * .455; x1 = S.w * .968 - (S.kisa ? 36 : 52); ust = S.kisa ? 68 : 84; alt = S.h - (S.kisa ? 84 : sec ? 128 : 92); }
    G.t = S.sinir(Math.min(S.w * .5, S.h) * .032, 9, 26); G.y = alt - G.t * 1.05; var R = Math.min(x1 - x0, (G.y - ust) / Math.sin(ENCOK * RAD)); var bosluk = G.y - ust - R * Math.sin(ENCOK * RAD); if (bosluk > 0) G.y -= bosluk * (S.dik ? .5 : .4); G.ib = Math.max(G.t * .95, 13); G.R = R; G.L = R - G.t * 1.9; G.x = x0 + (S.dik ? (x1 - x0 - R) * .5 : (x1 - x0 - R) * .6); G.dx = -G.L * .05; G.dy = -G.L * .066; G.w = Math.max(2.8, G.t * .19); G.boy = G.L * .37; G.son = G.boy * .5 + G.t * 1.5; s = pay * G.L;
    // büyüteç adımı
    var bx0 = S.dik ? 14 : S.w * .445, bx1 = S.w * (S.dik ? 1 : .975) - (S.dik ? 14 : 0), ara = (bx1 - bx0) * .06, bw = (bx1 - bx0 - ara) / 2, us = S.dik ? S.ust : S.kisa ? 50 : 70, al = S.dik ? S.h - S.altta : S.h - 30, bh = Math.min(bw * .5, (al - us) * .27), boy = Math.min(bw * .84, (al - us) * .62); G.blok = { x0: bx0, x1: bx0 + bw + ara, w: bw, h: bh, orta: bx0 + bw + ara / 2, y: us + (al - us + boy * .74 - bh) / 2, boy: boy, r: S.sinir(Math.min(bw * .43, S.h * .215), 54, 150) };
    // sokak
    G.sy = S.h - (S.dik ? S.altta + 44 : S.h * .23); G.sb = S.dik ? Math.min((G.sy - S.ust) * .72, S.w * .4) : Math.min(S.h * .4, S.w * .23); G.sx = S.w * (S.dik ? .21 : .54); G.ox = Math.min(S.w - G.sb * 1.4 - 14, S.w * .7);
    if (kol) kolYer(); if (bayrak) bayrak.duzelt(); if (buyutec) buyutec.koy(G.bk ? G.bk[0] * S.w : buyutec.x, G.bk ? G.bk[1] * S.h : buyutec.y); if (secki) secki.duzelt();
  }
  function sifirla(ad) { sahne = ad; kol = bayrak = buyutec = secki = tahmin = null; izler = []; aci = 0; hedefAci = null; G.secili = false; G.kaydi = G.bitti = G.bak = G.bk = null; ayak = 'spor'; bakis = { buz: 0, hali: 0 }; yerles(); s = G.L * .76; v = 0; kayiyor = vardi = false; dus = 0; }
  function bayrakVer(ilk, konunca) {
    tahmin = ilk; function git(a) { if (a < -90) a = ENCOK; tahmin = S.sinir(a, 1, ENCOK - 1); bayrak.duzelt(); }
    bayrak = S.tut({ ad: 'Tahmin bayrağı', cap: 84, cek: function (x, y) { git(Math.atan2(G.y - y, x - G.x) / RAD); }, birak: konunca, tus: function (dx, dy) { git(tahmin + (dx - dy) * 2); konunca(); } }); bayrak.koy = git; bayrak.duzelt = function () { var p = yayN(tahmin, G.R); bayrak.yer(p[0], p[1]); }; bayrak.duzelt();
  }

  var adimlar = [
    /* 1. Buz kaplı tahta */
    { gir: function () {
        sifirla('rampa'); zemin = 'buz'; var self = this, bitti = false; S.de('Tahta buz kaplı. Ucunu yavaşça kaldır, ayakkabı ne zaman kayacak?'); kolVer();
        G.kaydi = function () { izler = [{ a: ACI.buz.spor, tip: 'buz' }]; };
        G.bitti = function () { if (bitti) return; bitti = true; self.ileri = null; kol.davet(false); S.de('Tahta azıcık kalkınca hemen kaydı.', 'Kaymaya başladığı yer işaretlendi.'); S.devam(); };
        this.ileri = function () { if (!bitti && !kayiyor) S.yuru(aci, 8, 900, kol.koy); return true; };
      } },
    /* 2. Halı kaplı tahta: önce tahmin */
    { gir: function () {
        sifirla('rampa'); zemin = 'hali'; izler = [{ a: ACI.buz.spor, tip: 'buz' }]; var self = this, bitti = false, kondu = false; S.de('Şimdi tahta halı kaplı. Ayakkabı nerede kayar?', 'Önce bayrağı koy, sonra tahtayı kaldır.');
        bayrakVer(12, function () { if (kondu) return; kondu = true; kolVer(); });
        G.kaydi = function () { izler.push({ a: ACI.hali.spor, tip: 'hali' }); bayrak.goster(false); };
        G.bitti = function () { if (bitti) return; bitti = true; self.ileri = null; kol.davet(false); S.de('Halıda çok daha dik olana dek tutundu.', Math.abs(tahmin - ACI.hali.spor) < 4.5 ? 'Bayrağın çok yakın.' : 'Bayrağınla çizginin arasına bak.'); S.devam(); };
        this.ileri = function () { if (bitti || kayiyor) return true; if (!kondu) S.yuru(tahmin, 30, 700, bayrak.koy, function () { if (!kondu) { kondu = true; kolVer(); } }); else S.yuru(aci, 40, 1700, kol.koy); return true; };
      } },
    /* 3. Neden? Büyüteçle bak */
    { gir: function () {
        sifirla('bakis'); var self = this, bitti = false, son = ''; S.de('Neden? Büyüteçle tabanların altına bak.', 'İkisine de bak.'); var b = G.blok;
        buyutec = S.buyutec({ ad: 'Büyüteç', r: function () { return G.blok.r; }, ink: INK, ic: mikro, sinir: function () { var c = G.blok; return S.dik ? [c.r * .8, S.ust + c.r, S.w - c.r * .8, S.h - S.altta - c.r * .3] : [bitti ? c.x0 + c.r * .2 : S.w * .2, 60 + c.r, S.w - c.r * .9, S.h - c.r * 1.25]; }, deg: function (x, y) { var c = G.blok, e = S.h * .56; if (!S.dik && x < c.x0 + c.r * .2 && y < e) { buyutec.y = y = Math.min(e, S.h - c.r * 1.25); buyutec.duzelt(); } G.bk = [x / S.w, y / S.h]; } });
        if (S.dik) buyutec.koy(b.orta, b.y + b.h + b.r + 14); else buyutec.koy(S.w * .27, S.h * .7);
        G.bak = function (n) {
          if (bitti) return; if (n && n !== son && bakis[n] > .35) { son = n; S.de(n === 'buz' ? 'Buz neredeyse dümdüz. Taban üstünde rahatça kayıyor.' : 'Halının ilmekleri tabanın dişlerine takılıyor.', bakis[n === 'buz' ? 'hali' : 'buz'] < .35 ? 'Bir de ötekine bak.' : ''); }
          if (bakis.buz > 1.3 && bakis.hali > 1.3) { bitti = true; self.ileri = null; S.sonra(1500, function () { S.de('Halıda tabanın takılacağı çok yer var. Buzda neredeyse hiç yok.'); S.devam(); }); }
        };
        this.ileri = function () { if (bitti) return true; var c = G.blok, x0 = buyutec.x, y0 = buyutec.y, h = bakis.buz < 1.3 ? c.x0 + c.w * .5 : c.x1 + c.w * .5; S.yuru(0, 1, 900, function (u) { buyutec.koy(S.ara(x0, h, u), S.ara(y0, c.y, u)); }); S._yol = S.t + 2.4; return true; };
      } },
    /* 4. Görev: taban değişsin. Adını koy */
    { gir: function () {
        sifirla('rampa'); zemin = 'hali'; izler = [{ a: ACI.hali.spor, tip: 'spor' }]; G.secili = true; yerles(); s = G.L * .76; var self = this, bitti = false; S.de('Aynı halıda daha erken kayan bir ayakkabı bul.', 'Ayakkabıyı değiştir, tahtayı kaldır.'); kolVer();
        secki = S.secki({ k: 'spor', liste: [['spor', 'Spor ayakkabı', kucuk('spor')], ['deri', 'Deri tabanlı ayakkabı', kucuk('deri')], ['patik', 'Yün patik', kucuk('patik')]], deg: function (k) { if (kol.tutuldu) return; ayak = k; yenile(); hedefAci = 0; } });
        function kucuk(t) { return function (g, x, y, r) { ayakkabi(g, t, x, y + r * .42, r * 1.42, 0, Math.max(1.8, r * .055)); }; }
        G.kaydi = function () { if (!izler.some(function (z) { return z.tip === ayak; })) izler.push({ a: ACI.hali[ayak], tip: ayak }); };
        G.bitti = function () { if (ayak === 'spor') { if (!bitti) S.de('Bu, önceki ayakkabı. Başka birini dene.'); return; } if (bitti) return; bitti = true; self.ileri = null; kol.davet(false); S.de('Halı aynı, taban değişti: Sürtünme azaldı.', 'Değen iki yüzeyin birbirini tutmasına sürtünme denir.'); S.devam(); };
        this.ileri = function () { if (bitti || kayiyor) return true; if (ayak !== 'patik') { secki.sec('patik'); S._yol = S.t + .9; S.sonra(850, function () { S.yuru(0, 21, 1100, kol.koy); }); } else S.yuru(aci, 21, 900, kol.koy); return true; };
      } },
    /* 5. Son soru */
    { son: true, gir: function () {
        sifirla('sokak'); S.de('Bir sabah sürtünme yok olsa okula yürüyebilir misin?', 'Yanındakiyle konuş. Adım atarken ayağın yeri hangi yana iter?');
        S.bitir({ devam: [{ ad: 'Sürtünme laboratuvarı', baslik: 'PhET: Sürtünme', phet: 'https://phet.colorado.edu/sims/html/friction/latest/friction_tr.html' }] });
      } }
  ];
  S.kur({ sutun: true, kagit: KAGIT, yazi: INK, altyazi: INK, odak: INK, yerles: yerles, ciz: ciz, adimlar: adimlar });
  window.__D = { G: G, hal: function () { return { aci: +aci.toFixed(1), s: +(s / G.L).toFixed(2), v: Math.round(v), kayiyor: kayiyor, vardi: vardi, ayak: ayak }; }, uc: function (a) { return [G.x + G.L * Math.cos(a * RAD) + G.dx * .5, G.y - G.L * Math.sin(a * RAD) + G.dy * .5]; }, yay: function (a) { return yayN(a, G.R); }, bakis: function () { return bakis; } };
})();

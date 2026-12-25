// başlık: Kaşıkta neden baş aşağısın?
// araç
(function () {
  'use strict';
  var KAGIT = '#E2D4F0', INK = '#33214F', TUT = '#FF7033', GUMUS = '#C9CFDD', ACIK = '#F1F4F9', KOYU = '#9AA2BA', YER = '#CBB6E3', RAY = '#A48CC5', PEMBE = '#E0457B', MAVI = '#2F7FD0', BEYAZ = '#FFFFFF', BALON = '#F3ECFA';
  var G = {}, sahne = 'ayna', topuz = null, cevir = null, tahmin = null, d = 330, don = 0, isin = 0, isinH = 0, acik = 1, acikH = 1, kirli = true, netle = 0, SX = 392, SY = 300, ZEMIN = 500;
  var px = function (x) { return G.x + x * G.u; }, py = function (y) { return G.y + y * G.u; };

  /* ---- Kaşık gerçek bir küresel ayna gibi hesaplanır. Birim: çocuk 230 birim boyunda, kaşığın çukuru 100 birim.
     Çocuk kendi yüzünden bakıyor: göz, yüzün ortasında ve kaşıktan d kadar uzakta. ---- */
  var BOY = 230, RY = 130, RX = 114, BX = 37.5, POZ = { ink: INK, tip: 'topuz', ust: '#2E8B7A', alt: '#2F4A7A', el: [[-.2, .42], [.2, .42]], bak: [1, 0] }, V = { X: 0, Y: 0, ax: 0, ay: 0, az: 0, z: 0 };
  function esle(x, y, s) {                                        // kaşığın (x, y) noktasında görünen şey, çocuğun durduğu düzlemin neresinde? s: 1 çukur, -1 tümsek
    var z = (x * x / RX + y * y / RY) / 2 * s, nx = -x / RX * s, ny = -y / RY * s, vz = z - d, k = 2 * (x * nx + y * ny + vz) / (nx * nx + ny * ny + 1); V.z = z; V.ax = x - k * nx; V.ay = y - k * ny; V.az = vz - k; var t = (d - z) / V.az; V.X = x + t * V.ax; V.Y = y + t * V.ay; return V;
  }
  function sekme(h) {                                             // h yüksekliğindeki noktanın ışığı kaşığın neresinden sekip göze gelir?
    var s = don < .5 ? 1 : -1, a = -50, b = 50, fa = esle(0, a, s).Y - h, fb = esle(0, b, s).Y - h; if (fa * fb > 0) return null; for (var i = 0; i < 40; i++) { var m = (a + b) / 2, fm = esle(0, m, s).Y - h; if (fa * fm <= 0) b = m; else { a = m; fa = fm; } } return (a + b) / 2;
  }

  /* ---- görüntü: çocuğun ve odanın resmi, kaşığın her noktası için ışın izlenerek bükülür ---- */
  var TK = 3.4, DK = .8, HK = 230, COCUK = null, ODA = null, noktali = null, yan = document.createElement('canvas'), yctx = yan.getContext('2d');
  function mip(c) {                                               // gitgide küçülen (bulanıklaşan) kopyalar
    var L = [], w = c.width, h = c.height; for (;;) { var v = c.getContext('2d').getImageData(0, 0, w, h).data, f = new Float32Array(w * h * 4); for (var i = 0; i < f.length; i += 4) { var a = v[i + 3] / 255; f[i] = v[i] * a; f[i + 1] = v[i + 1] * a; f[i + 2] = v[i + 2] * a; f[i + 3] = a; } L.push({ w: w, h: h, v: f }); if (w < 8 || h < 8) return L; var k = document.createElement('canvas'), x = k.getContext('2d'); w = k.width = w >> 1; h = k.height = h >> 1; x.imageSmoothingEnabled = true; x.drawImage(c, 0, 0, w, h); c = k; }
  }
  function dokuCiz(nokta) {
    if (noktali === nokta) return; noktali = nokta; kirli = true;
    var c = document.createElement('canvas'), x; c.width = 220 * TK; c.height = 256 * TK; x = c.getContext('2d'); var P = {}; for (var k in POZ) P[k] = POZ[k]; P.bak = [0, 0]; S.cocuk(x, 110 * TK, 246 * TK, BOY * TK, P); if (nokta) { S.daire(x, 110 * TK, 19 * TK, 5.5 * TK, PEMBE, INK, 1.6 * TK); S.daire(x, 110 * TK, 73 * TK, 5.5 * TK, MAVI, INK, 1.6 * TK); } COCUK = mip(c);
    if (ODA) return; c = document.createElement('canvas'); c.width = 960 * DK; c.height = 840 * DK; x = c.getContext('2d'); x.scale(DK, DK); x.fillStyle = '#F6F0FB'; x.fillRect(0, 0, 960, 840); x.fillStyle = '#E3D6F1'; x.fillRect(0, 0, 960, 150); x.fillStyle = '#A98CCB'; x.fillRect(0, 620, 960, 220); x.fillStyle = INK; x.fillRect(0, 614, 960, 9); x.fillStyle = '#9478BA'; for (var i = 0; i < 9; i++) x.fillRect(i * 120, 623, 5, 220);
    S.kart(x, 60, 236, 176, 190, 6, '#8FD0F0', INK, 12); x.strokeStyle = INK; x.lineWidth = 9; x.beginPath(); x.moveTo(148, 236); x.lineTo(148, 426); x.moveTo(60, 331); x.lineTo(236, 331); x.stroke();
    S.kart(x, 722, 250, 150, 150, 6, '#F4D35E', INK, 12); S.daire(x, 797, 325, 38, '#C2415B', INK, 8);
    x.lineCap = 'round'; [['#3E8E5A', -34, -92], ['#4FA56C', 34, -96], ['#3E8E5A', 0, -124]].forEach(function (q) { S.oval(x, 800 + q[1], 640 + q[2], 22, 52, q[1] / 70, q[0], INK, 8); }); S.sekil(x, [[752, 596], [848, 596], [834, 676], [766, 676]], '#D9774A', INK, 10);
    x.strokeStyle = INK; x.lineWidth = 26; x.beginPath(); x.moveTo(196, 670); x.quadraticCurveTo(250, 664, 240, 610); x.stroke(); S.oval(x, 158, 640, 48, 44, 0, '#4B4460', INK, 9); S.sekil(x, [[106, 584], [102, 528], [130, 552], [156, 552], [184, 528], [180, 584]], '#4B4460', INK, 9); S.oval(x, 143, 580, 42, 34, 0, '#4B4460', INK, 9); S.daire(x, 128, 576, 8, '#F4E27A'); S.daire(x, 158, 576, 8, '#F4E27A'); ODA = mip(c);
  }
  var R0 = new Float32Array(4);
  function ornek(L, u, v) { u -= .5; v -= .5; var w = L.w, h = L.h, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, i1 = i + 1, j1 = j + 1, F = L.v; if (i < 0) i = i1 = 0; else if (i1 >= w) i = i1 = w - 1; if (i1 < 0) i1 = 0; if (j < 0) j = j1 = 0; else if (j1 >= h) j = j1 = h - 1; var p = (j * w + i) * 4, q = (j * w + i1) * 4, r = (j1 * w + i) * 4, s = (j1 * w + i1) * 4, A = (1 - a) * (1 - b), B = a * (1 - b), C = (1 - a) * b, D = a * b; R0[0] = F[p] * A + F[q] * B + F[r] * C + F[s] * D; R0[1] = F[p + 1] * A + F[q + 1] * B + F[r + 1] * C + F[s + 1] * D; R0[2] = F[p + 2] * A + F[q + 2] * B + F[r + 2] * C + F[s + 2] * D; R0[3] = F[p + 3] * A + F[q + 3] * B + F[r + 3] * C + F[s + 3] * D; }
  function yansit(H) {
    H = Math.max(80, Math.round(H)); var W = Math.round(H * .84), s = don < .5 ? 1 : -1, f = RY / 2 * s, bir = 100 / H; if (yan.width !== W || yan.height !== H) { yan.width = W; yan.height = H; }
    var ID = yctx.createImageData(W, H), O = ID.data, ZW = 440;
    // göz yalnız 45 birimden sonsuza kadar olan uzaklığa odaklanır; görüntü başka yere düşerse bulanık görünür (ayna bağıntısı)
    var L = d * (d - 2 * f) / ((d - f) || 1e-6), D = L > 0 ? Math.max(0, 1 / L - 1 / 45) : 1 / Math.max(3, -L), bul = 4.4 * D * d * Math.abs(2 * f - d) / Math.abs(f); G.bul = bul;
    var lod = Math.log(Math.max(1, Math.abs(2 - d / f) * bir * TK, bul * TK)) / Math.LN2, l0 = Math.min(COCUK.length - 1, Math.floor(lod)), l1 = Math.min(COCUK.length - 1, l0 + 1), fr = S.sinir(lod - l0, 0, 1), A = COCUK[l0], B = COCUK[l1], a0 = TK / Math.pow(2, l0), a1 = TK / Math.pow(2, l1), lw = Math.min(ODA.length - 1, Math.max(0, Math.round(Math.log(Math.max(1, Math.abs((2 * f - d) / f) * (ZW / d) * bir * DK * .8)) / Math.LN2))), OD = ODA[lw], aw = DK / Math.pow(2, lw);
    for (var j = 0; j < H; j++) {
      var y = (j + .5) * bir - 50, v = y / 50, en = BX * Math.sqrt(1 - v * v) * (1 + .1 * v), en2 = en + 1.2 * bir + .6; for (var i = 0; i < W; i++) {
        var x = (i + .5) * bir - 42; if (x > en2 || x < -en2) continue; esle(x, y, s); var r, g, b, al, u = 110 - V.X, w = 46 + V.Y;
        if (u < -2 || w < -2 || u > 222 || w > 258) r = g = b = al = 0; else { ornek(A, u * a0, w * a0); r = R0[0]; g = R0[1]; b = R0[2]; al = R0[3]; if (fr > .02) { ornek(B, u * a1, w * a1); r += (R0[0] - r) * fr; g += (R0[1] - g) * fr; b += (R0[2] - b) * fr; al += (R0[3] - al) * fr; } }
        if (al < .995) { var t = (ZW - V.z) / V.az; ornek(OD, (480 - (x + t * V.ax)) * aw, (420 + (y + t * V.ay)) * aw); al = 1 - al; r += R0[0] * al; g += R0[1] * al; b += R0[2] * al; }
        var ro = Math.sqrt(x * x / (en * en + .1) * (1 - v * v) + v * v), k = 1 - .3 * S.yumusak((ro - .74) / .26), p = (j * W + i) * 4; O[p] = (r * .88 + 201 * .12) * k; O[p + 1] = (g * .88 + 207 * .12) * k; O[p + 2] = (b * .88 + 221 * .12) * k; O[p + 3] = 255;
      }
    }
    yctx.putImageData(ID, 0, 0);
  }

  /* ---- çizim ---- */
  function kepce(g, X, Y, k, a, n) { g.beginPath(); for (var i = 0; i <= 72; i++) { var t = i / 72 * 6.28318530718, v = Math.sin(t), x = BX * Math.cos(t) * (1 + .1 * v) * n * a, y = 50 * v * n; g[i ? 'lineTo' : 'moveTo'](X + x * k, Y + y * k); } g.closePath(); }
  function buyukKasik(g) {
    var X = px(G.bx), Y = py(G.by), k = G.bk * G.u, c = Math.cos(don * Math.PI), a = Math.max(.07, Math.abs(c)), on = c > 0, ink = Math.max(3.5, 1.9 * k), alt = py(G.sap);
    // sap
    var w0 = 7 * k * (.4 + .6 * a), w1 = 4.6 * k * (.5 + .5 * a), w2 = 6.6 * k * (.5 + .5 * a), y0 = Y + 48 * k, bo = alt - y0; g.beginPath(); g.moveTo(X - w0 * 1.5, y0 - 4 * k); g.bezierCurveTo(X - w0 * .9, y0 + 4 * k, X - w1, y0 + 8 * k, X - w1, y0 + 14 * k); g.lineTo(X - w2, alt - w2); g.quadraticCurveTo(X - w2, alt, X, alt); g.quadraticCurveTo(X + w2, alt, X + w2, alt - w2); g.lineTo(X + w1, y0 + 14 * k); g.bezierCurveTo(X + w1, y0 + 8 * k, X + w0 * .9, y0 + 4 * k, X + w0 * 1.5, y0 - 4 * k); g.closePath(); g.fillStyle = GUMUS; g.fill(); g.strokeStyle = INK; g.lineWidth = ink; g.lineJoin = 'round'; g.stroke(); g.strokeStyle = ACIK; g.lineWidth = ink * .8; g.lineCap = 'round'; g.beginPath(); g.moveTo(X - w1 * .3, y0 + 18 * k); g.lineTo(X - w2 * .4, Math.max(y0 + 20 * k, alt - 8 * k)); g.stroke();
    // çukur
    kepce(g, X, Y, k, a, 1.075); g.fillStyle = on ? ACIK : GUMUS; g.fill(); g.strokeStyle = INK; g.lineWidth = ink; g.stroke();
    var n = on ? 1 : 1.055; g.save(); kepce(g, X, Y, k, a, n); g.fillStyle = GUMUS; g.fill(); g.clip(); if (acik > .01) { g.globalAlpha = acik; g.imageSmoothingEnabled = true; if ('imageSmoothingQuality' in g) g.imageSmoothingQuality = 'high'; g.drawImage(yan, X - 42 * k * a * n, Y - 50 * k * n, 84 * k * a * n, 100 * k * n); g.globalAlpha = 1; }
    // parıltı
    g.globalAlpha = .5; g.strokeStyle = BEYAZ; g.lineCap = 'round'; g.lineWidth = 3.4 * k; g.beginPath(); for (var i = 0; i <= 12; i++) { var t = 3.5 + i / 12 * .8, x = X + BX * Math.cos(t) * .84 * k * a, y = Y + 50 * Math.sin(t) * .86 * k; g[i ? 'lineTo' : 'moveTo'](x, y); } g.stroke(); g.globalAlpha = 1; g.restore();
    if (on) { kepce(g, X, Y, k, a, 1); g.lineWidth = ink * .62; g.strokeStyle = INK; g.stroke(); }
    if (acik < .99) { g.globalAlpha = 1 - acik; S.yaz(g, '?', X, Y + 3 * k, 46 * k, 'center', INK); g.globalAlpha = 1; }
  }
  function yanKasik(g) {                                          // yandan görünüş: aynı kaşık, ayakta
    var u = G.u, c = Math.cos(don * Math.PI), e = Math.sqrt(1 - c * c), i, y, on = [], ar = [], eg = function (y) { return -c * y * y / (2 * RY); }; for (i = 0; i <= 20; i++) { y = -54 + 108 * i / 20; on.push([px(SX + eg(y)), py(SY + y)]); ar.unshift([px(SX + eg(y) + 11 * (1 - Math.pow(y / 56, 2)) + 1), py(SY + y)]); }
    g.lineCap = g.lineJoin = 'round'; [[19, INK], [10, GUMUS]].forEach(function (q) { g.strokeStyle = q[1]; g.lineWidth = q[0] * u; g.beginPath(); g.moveTo(px(SX + eg(50) + 5), py(SY + 50)); g.bezierCurveTo(px(SX + eg(50) + 6 + c * 9), py(SY + 82), px(SX + 6), py(SY + 96), px(SX + 6), py(ZEMIN - 10)); g.stroke(); });
    S.kart(g, px(SX - 24), py(ZEMIN - 15), 60 * u, 15 * u, 6 * u, KOYU, INK, 5 * u);
    if (e > .15) S.oval(g, px(SX + 3), py(SY), 40 * e * u, 54 * u, 0, GUMUS, INK, 5 * u); else { S.sekil(g, on.concat(ar), GUMUS, INK, 5 * u); g.strokeStyle = BEYAZ; g.lineWidth = 3.6 * u; g.beginPath(); on.slice(2, 19).forEach(function (p, i) { g[i ? 'lineTo' : 'moveTo'](p[0] + (c > 0 ? 3.6 : 3.6) * u, p[1]); }); g.stroke(); }
  }
  function isinCiz(g) {                                           // tepeden ve çeneden çıkıp kaşıktan göze gelen ışınlar
    var u = G.u, x0 = SX - d, s = don < .5 ? 1 : -1; [[-27, PEMBE], [27, MAVI]].forEach(function (q) {
      var y = sekme(q[0]), A = [px(x0), py(SY + q[0])], E = [px(x0 + 6), py(SY)]; if (y !== null) { var M = [px(SX - s * y * y / (2 * RY)), py(SY + y)]; g.globalAlpha = isin; g.lineCap = g.lineJoin = 'round'; [[8.5, BEYAZ], [4.6, q[1]]].forEach(function (c) { g.strokeStyle = c[1]; g.lineWidth = c[0] * u; g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(M[0], M[1]); g.lineTo(E[0], E[1]); g.stroke(); });
        [[A, M, .56], [M, E, .5]].forEach(function (p) { var t = Math.atan2(p[1][1] - p[0][1], p[1][0] - p[0][0]), X = S.ara(p[0][0], p[1][0], p[2]), Y = S.ara(p[0][1], p[1][1], p[2]), r = 9 * u; if (Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]) < 60 * u) return; g.beginPath(); g.moveTo(X + Math.cos(t) * r, Y + Math.sin(t) * r); g.lineTo(X + Math.cos(t + 2.5) * r, Y + Math.sin(t + 2.5) * r); g.lineTo(X + Math.cos(t - 2.5) * r, Y + Math.sin(t - 2.5) * r); g.closePath(); g.fillStyle = q[1]; g.fill(); }); S.daire(g, M[0], M[1], 5.5 * u, q[1], BEYAZ, 2.4 * u); }
      g.globalAlpha = isin; S.daire(g, A[0], A[1], 6 * u, q[1], INK, 2.6 * u); g.globalAlpha = 1;
    });
  }
  function aynaSahne(g, dt) {
    var u = G.u, bmax = 2 * 50 * G.bk * u; acik += (acikH - acik) * Math.min(1, dt * 5); isin += (isinH - isin) * Math.min(1, dt * 5); dokuCiz(isinH > 0);
    if (kirli) { kirli = false; netle = .1; var t0 = performance.now(); yansit(Math.min(HK, bmax)); HK = (HK + S.sinir(HK * Math.sqrt(13 / Math.max(3, performance.now() - t0)), 110, 240)) / 2; } else if (netle > 0) { netle -= dt; if (netle <= 0) yansit(Math.min(640, bmax * Math.min(2, window.devicePixelRatio || 1))); }
    S.kart(g, S.dik ? -40 : px(-22), py(ZEMIN), S.w + 80, S.h, (S.dik ? 0 : 26) * u, YER, INK, 5 * u);
    // küçük kaşığın çukuru büyütülmüş olarak yanda; telefonda bir konuşma balonunun içinde
    if (!S.dik) { g.setLineDash([1, 11 * u]); g.lineCap = 'round'; g.strokeStyle = RAY; g.lineWidth = 4 * u; g.beginPath(); [[SX + 14, SY - 60, 516, 120], [SX + 14, SY + 60, 520, 316]].forEach(function (c) { g.moveTo(px(c[0]), py(c[1])); g.lineTo(px(c[2]), py(c[3])); }); g.stroke(); g.setLineDash([]); }
    yanKasik(g); if (topuz) topuz.ciz(g); S.cocuk(g, px(SX - d), py(ZEMIN), BOY * u, POZ); if (isin > .02) isinCiz(g);
    if (tahmin) S.pankart(g, px(G.fx), py(G.fy), G.fb * u, tahmin === 'ters' ? tersYuz : duzYuz, INK, 1);
    if (S.dik) { balon(g, BALON, INK, 5 * u); g.save(); balon(g); g.clip(); buyukKasik(g); g.restore(); balon(g, null, INK, 5 * u); } if (cevir) { var c = cevirYer(); g.strokeStyle = RAY; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(c[0], c[1]); g.lineTo(c[2], c[3]); g.stroke(); } if (!S.dik) buyukKasik(g); if (cevir) cevir.ciz(g);
    G.ad.forEach(function (s, i) { S.yaz(g, s, px(G.adx), py(G.ady) + i * G.adb * 1.25, G.adb, 'center', INK); });
  }
  function balon(g, dolgu, cizgi, w) {                            // ucu küçük kaşığı gösteren balon
    var a = px(G.bx - 112), b = px(G.bx + 112), c = py(-14), d = py(258), r = 18 * G.u; g.beginPath(); g.moveTo(a + r, c); g.arcTo(b, c, b, c + r, r); g.lineTo(b, py(166)); g.lineTo(px(SX - 17), py(236)); g.lineTo(b, py(212)); g.arcTo(b, d, b - r, d, r); g.arcTo(a, d, a, d - r, r); g.arcTo(a, c, a + r, c, r); g.closePath(); if (dolgu) { g.fillStyle = dolgu; g.fill(); } if (cizgi) { g.strokeStyle = cizgi; g.lineWidth = w; g.lineJoin = 'round'; g.stroke(); }
  }
  function cevirYer() { var x = px(G.bx), y = S.dik ? py(ZEMIN) + 30 * Math.max(.72, G.u) : py(444), e = 78 * Math.max(G.u, .8); return [x - e, y, x + e, y]; }
  function duzYuz(g, x, y, r) { S.yuz(g, x, y + r * .06, r * .58, { ink: INK, tip: 'topuz' }); }
  function tersYuz(g, x, y, r) { g.save(); g.translate(x, y); g.rotate(Math.PI); S.yuz(g, 0, r * .06, r * .58, { ink: INK, tip: 'topuz' }); g.restore(); }

  /* ---- son soru: kör viraj, yukarıdan ---- */
  function araba(g, x, y, a, renk) { var u = G.u * (S.dik ? .74 : 1); g.save(); g.translate(px(x), py(y)); g.rotate(a); [[-36, -28], [20, -28], [-36, 19], [20, 19]].forEach(function (t) { S.kart(g, t[0] * u, t[1] * u, 22 * u, 9 * u, 4 * u, INK); }); S.kart(g, -52 * u, -24 * u, 104 * u, 48 * u, 16 * u, renk, INK, 5 * u); S.kart(g, 6 * u, -17 * u, 18 * u, 34 * u, 6 * u, '#CFE6F5', INK, 3.6 * u); S.kart(g, -36 * u, -16 * u, 12 * u, 32 * u, 5 * u, '#CFE6F5', INK, 3.6 * u); [-14, 14].forEach(function (k) { S.oval(g, 47 * u, k * u, 4 * u, 6 * u, 0, '#FFF3C4', INK, 2.6 * u); }); g.restore(); }
  function virajSahne(g) {
    var u = G.u, D = S.dik, m = D ? function (x) { return px(375 - x); } : px, uz = D ? -60 : S.w + 60, alt = S.h + 40, A = D ? { d: 4, i: 98, o: 51, y: 100, z: 194, q: 147, r: 58, s: 26, t: 48 } : { d: 110, i: 270, o: 190, y: 90, z: 250, q: 170, r: 80, s: 30, t: 60 };
    g.beginPath(); g.moveTo(m(A.d), alt); g.lineTo(m(A.d), py(A.y + A.r)); g.quadraticCurveTo(m(A.d), py(A.y), m(A.d + A.r), py(A.y)); g.lineTo(uz, py(A.y)); g.lineTo(uz, py(A.z)); g.lineTo(m(A.i + A.s), py(A.z)); g.quadraticCurveTo(m(A.i), py(A.z), m(A.i), py(A.z + A.s)); g.lineTo(m(A.i), alt); g.closePath(); g.fillStyle = '#8E86A8'; g.fill(); g.strokeStyle = INK; g.lineWidth = (D ? 5 : 6) * u; g.lineJoin = 'round'; g.stroke();
    g.setLineDash(D ? [18 * u, 15 * u] : [26 * u, 22 * u]); g.lineCap = 'butt'; g.strokeStyle = BEYAZ; g.lineWidth = (D ? 4.4 : 6) * u; g.beginPath(); g.moveTo(m(A.o), alt - 20); g.lineTo(m(A.o), py(A.q + A.t)); g.quadraticCurveTo(m(A.o), py(A.q), m(A.o + A.t), py(A.q)); g.lineTo(uz, py(A.q)); g.stroke(); g.setLineDash([]);
    // virajı kapatan ev
    var E = D ? [26, 224, 214, 104, 58] : [312, 292, 230, 190, 72], ex = E[0], ey = E[1], ew = E[2], eh = E[3], ek = E[4]; S.kart(g, px(ex), py(ey), ew * u, eh * u, 8 * u, '#B5566B', INK, 6 * u); g.strokeStyle = INK; g.lineWidth = 5 * u; g.beginPath(); g.moveTo(px(ex), py(ey)); g.lineTo(px(ex + ek), py(ey + eh / 2)); g.lineTo(px(ex + ew - ek), py(ey + eh / 2)); g.lineTo(px(ex + ew), py(ey)); g.moveTo(px(ex + ek), py(ey + eh / 2)); g.lineTo(px(ex), py(ey + eh)); g.moveTo(px(ex + ew - ek), py(ey + eh / 2)); g.lineTo(px(ex + ew), py(ey + eh)); g.stroke();
    if (D) { araba(g, 348, 296, -Math.PI / 2, MAVI); araba(g, 96, 171, 0, '#F4D35E'); } else { araba(g, 230, 420, -Math.PI / 2, MAVI); araba(g, 470, 130, Math.PI, '#F4D35E'); }
    // boş direk
    var bx = D ? 318 : 84, by = D ? 42 : 56, br = D ? 40 : 58, ba = D ? 96 : 196; g.lineCap = 'round'; [[20, INK], [10, KOYU]].forEach(function (c) { g.strokeStyle = c[1]; g.lineWidth = c[0] * u * (D ? .74 : 1); g.beginPath(); g.moveTo(px(bx), py(ba)); g.lineTo(px(bx), py(by)); g.stroke(); }); S.daire(g, px(bx), py(by), br * u, BEYAZ, INK, br * .12 * u); S.daire(g, px(bx), py(by), br * .81 * u, GUMUS, INK, br * .07 * u); S.yaz(g, '?', px(bx), py(by + br * .07), br * 1.14 * u, 'center', INK);
  }

  function ciz(g, dt) { g.fillStyle = KAGIT; g.fillRect(0, 0, S.w, S.h); if (G.bak) G.bak(dt); if (sahne === 'ayna') aynaSahne(g, dt); else virajSahne(g); }
  function yerles() {
    var x0, y0, x1, y1, K, v = sahne === 'viraj'; if (S.dik) { x0 = v ? 0 : 10; x1 = S.w - x0; y0 = S.ust + 2; y1 = S.h - S.altta - 6; } else if (S.kisa) { x0 = S.w * .44; x1 = S.w - 10; y0 = 40; y1 = S.h; } else { x0 = S.w * (v && S.w < 1.5 * S.h ? .5 : .425); x1 = S.w - 36; y0 = 46; y1 = S.h - 18; }
    G.by0 = 0; if (v) K = S.dik ? [375, 336] : [570, 500]; else if (S.dik) { K = [440, 570]; G.by0 = 16; G.bx = 190; G.by = 116; G.bk = 2.3; G.sap = 330; G.fx = 250; G.fy = 548; G.fb = 100; G.ad = ['Kaşıkta', 'görünen']; G.adx = 372; G.ady = 14; } else { K = [764, 576]; G.bx = 606; G.by = 214; G.bk = 3.06; G.sap = 572; G.fx = 452; G.fy = 546; G.fb = 112; G.ad = ['Kaşıkta görünen']; G.adx = 606; G.ady = 22; }
    G.u = Math.min((x1 - x0) / K[0], (y1 - y0) / K[1]); G.x = (x0 + x1) / 2 - K[0] * G.u / 2; G.y = (y0 + y1) / 2 - K[1] * G.u / 2; if (S.dik) G.y = Math.min(G.y, y0 + 24); G.y += G.by0 * G.u; G.adb = Math.max(S.dik ? 14 : 15, 19 * G.u); kirli = true; if (topuz) topuz.duzelt(); if (cevir) cevir.duzelt();
  }
  function sifirla(s) { sahne = s; topuz = null; cevir = null; tahmin = null; don = 0; isin = isinH = 0; acik = acikH = 1; d = 330; kirli = true; G.bak = null; }
  function yuruyus(yakin, is) {                                   // çocuğu kaşığa yaklaştıran topuz
    topuz = S.topuz({ ad: 'Çocuğu yürüt', k: (330 - d) / (330 - yakin), ink: INK, ray: RAY, yer: function () { var y = py(ZEMIN) + 30 * Math.max(.72, G.u); return [px(SX - 330), y, px(SX - yakin), y]; }, deg: function (k) { d = 330 + (yakin - 330) * k; kirli = true; if (is) is(d); } });
  }

  var adimlar = [
    /* 1. Tahmin et, sonra yaklaş */
    { gir: function () {
        sifirla('ayna'); acik = acikH = 0; yerles(); var self = this, bitti = false, sure = 0; S.de('Dev kaşığın çukuruna uzaktan bakınca kendini nasıl görürsün?');
        S.resimli([['duz', 'Düz', duzYuz], ['ters', 'Baş aşağı', tersYuz]], sec);
        function sec(k) { tahmin = k; acikH = 1; S.de('Çocuğu kaşığa doğru yürüt.'); yuruyus(205); self.ileri = function () { if (!bitti) S.yuru(topuz.k, 1, 1800, topuz.koy); return true; }; G.bak = function (dt) { sure = d < 262 ? sure + dt : 0; if (sure > .7 && !bitti) { bitti = true; S.de(tahmin === 'ters' ? 'Bildin: Baş aşağı!' : 'Baş aşağı!', 'Yanında kaşık varsa hemen dene.'); S.devam(); } }; }
        this.ileri = function () { S.resimsil(); sec('ters'); };
      } },
    /* 2. Neden? Işınları izle */
    { gir: function () {
        sifirla('ayna'); isinH = 1; yerles(); var bitti = false, enAz = 999, enCok = 0; S.de('Tependen ve çenenden çıkan ışınları izle.', 'Çocuğu ileri geri yürüt.'); d = 300;
        yuruyus(186, function (v) { enAz = Math.min(enAz, v); enCok = Math.max(enCok, v); if (enCok - enAz > 70 && !bitti) { bitti = true; S.sonra(700, function () { S.de('Işınlar yolda kesişiyor: Tepen altta, çenen üstte görünüyor.'); S.devam(); }); } });
        this.ileri = function () { if (!bitti) S.yuru(topuz.k, topuz.k > .5 ? .03 : .95, 1900, topuz.koy); return true; };
      } },
    /* 3. Görev: kendini düz gör */
    { gir: function () {
        sifirla('ayna'); isinH = 1; yerles(); var bitti = false, sure = 0, ara = false; S.de('Kaşıkta kendini düz gör.', 'Nerede durman gerek?'); d = 270; yuruyus(52);
        G.bak = function (dt) { if (bitti) return; if (!ara && d < 106 && d > 78) { ara = true; S.de('Döndün ama bulanıksın.', 'Biraz daha yaklaş.'); } sure = d < 73 ? sure + dt : 0; if (sure > .6) { bitti = true; S.de('Çok yaklaşınca düz ve kocaman oldun.', 'Işınlar artık yolda kesişmiyor.'); S.devam(); } };
        this.ileri = function () { if (!bitti) S.yuru(topuz.k, .965, 3000, topuz.koy); return true; };
      } },
    /* 4. Adını koy: çukur ve tümsek ayna */
    { gir: function () {
        sifirla('ayna'); d = 210; yerles(); var self = this, bitti = false, dondu = false, enAz = 999, enCok = 0; S.de('Kaşığı çevir, arkasına bak.');
        cevir = S.topuz({ ad: 'Kaşığı çevir', k: 0, ink: INK, ray: false, yer: cevirYer, deg: function (k) { var o = don < .5; don = k; if (o !== (don < .5)) kirli = true; if (k > .97 && !dondu) { dondu = true; S.sonra(350, yuru); } } });
        function yuru() { don = 1; cevir.tut.goster(false); cevir = null; kirli = true; S.de('Şimdi yaklaş, uzaklaş. Baş aşağı dönüyor mu?'); yuruyus(84, function (v) { enAz = Math.min(enAz, v); enCok = Math.max(enCok, v); if (enCok - enAz > 110 && !bitti) { bitti = true; S.sonra(600, tam); } }); }
        function tam() { S.de('Arkası hep düz ve küçük gösterir ama her yanı sığdırır.', 'İçi çukur ayna, arkası tümsek ayna.'); S.devam(); }
        this.ileri = function () { if (!dondu) S.yuru(cevir.k, 1, 1400, function (k) { if (cevir) cevir.koy(k); }); else if (topuz && !bitti) S.yuru(topuz.k, topuz.k > .6 ? .03 : 1, 1700, topuz.koy); return true; };
      } },
    /* 5. Son soru */
    { son: true, gir: function () { sifirla('viraj'); yerles(); S.de('Bu kör viraja hangi aynayı koyarsın: düz, çukur, tümsek?', 'Yanındakiyle konuş: Neden?'); S.bitir({ devam: [{ ad: 'Ayna laboratuvarı', baslik: 'PhET: Geometrik Optik', phet: 'https://phet.colorado.edu/sims/html/geometric-optics/latest/geometric-optics_tr.html?screens=2' }] }); } }
  ];
  S.kur({ sutun: true, kagit: KAGIT, yazi: INK, altyazi: INK, odak: INK, yerles: yerles, ciz: ciz, adimlar: adimlar });
  window.__D = { G: G, d: function () { return d; }, sekme: sekme, topuz: function () { return topuz; }, cevir: function () { return cevir; }, yansit: function (h) { var t = performance.now(); yansit(h); return performance.now() - t; } };
})();

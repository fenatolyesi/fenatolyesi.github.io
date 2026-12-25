// başlık: Sıcak suyla soğuk su karışınca ne olur?
// araç
(function () {
  'use strict';
  var KAGIT = '#CFC4EC', INK = '#2A1F55', TUT = '#FF7033', SICAK = '#E0433F', ORTA = '#9A5BC6', SOGUK = '#3E7BE0', MASA = '#A998DF', BOS = '#E4DDF6', BEYAZ = '#FFFFFF', ISI = '#FFD25E', SONUK = '#8F80C4', METAL = '#C9CFDD', BUZ = '#DDF1FB', TEN = '#F0BF98';
  var G = {}, sahne = 'kap', tahmin = null, topuz = null, kol = null, musluk = null, kapak = 0, kapakH = 0, metal = false;

  /* sıcaklığın rengi: soğuk mavi, sıcak kırmızı, arası mor. k: 0 (20 derece) ile 1 (60 derece) */
  function renk(k) { return k < .5 ? S.karis(SOGUK, ORTA, k * 2) : S.karis(ORTA, SICAK, k * 2 - 1); }
  var RENK = new Uint32Array(1024); (function () { for (var i = 0; i < 1024; i++) { var v = renk(i / 1023).match(/\d+/g); RENK[i] = (255 << 24 | v[2] << 16 | v[1] << 8 | +v[0]) >>> 0; } })();

  /* ---- karışan su: sıcak su hafif olduğu için üstten, soğuk su alttan kayar. Akış (dönme, akış çizgisi) ve ısının yayılması hesaplanır.
     Toplam ısı hiç değişmez. Birim: kabın eni 1 ---- */
  function Karis(nx, ny) {
    var f = function (n) { return new Float32Array(n); }, n = nx * ny, mx = nx >> 1, my = ny >> 1, m = mx * my, h = 1 / mx, c = f(n), c2 = f(n), w = f(m), w2 = f(m), P = f(m), U = f(m), V = f(m), sat = f(Math.max(nx, ny));
    var tv = document.createElement('canvas'); tv.width = nx; tv.height = ny; var tg = tv.getContext('2d'), im = tg.createImageData(nx, ny), px = new Uint32Array(im.data.buffer), Q = { H: ny / nx, akis: false, nu: .0001, tit: 50 };
    function poisson(k) { var p = P, W = w, a = mx, hh = h * h, q, i, j; while (k--) for (j = 1; j < my - 1; j++) for (q = j * a + 1, i = q + a - 2; q < i; q++) p[q] += 1.72 * ((p[q - 1] + p[q + 1] + p[q - a] + p[q + a] + hh * W[q]) * .25 - p[q]); }
    function hiz() { var p = P, u1 = U, v1 = V, a = mx, k = 1 / (2 * h), e = 0, q, i, j, u, v; for (j = 1; j < my - 1; j++) for (q = j * a + 1, i = q + a - 2; q < i; q++) { u = (p[q + a] - p[q - a]) * k; v = (p[q - 1] - p[q + 1]) * k; u1[q] = u; v1[q] = v; u = u * u + v * v; if (u > e) e = u; } return Math.sqrt(e); }
    function akit(dt, kaldir, sonum) {
      var C = c, C2 = c2, W = w, W2 = w2, u1 = U, v1 = V, A = mx, B = my, N = nx, M = ny, i, j, q, k = dt * A, nu = Math.min(.23, Q.nu * dt / (h * h)), ag = kaldir * dt * A * .165, son = Math.exp(-sonum * dt), x, y, I, J, a, b, o;
      for (j = 1; j < B - 1; j++) for (i = 1; i < A - 1; i++) {
        q = j * A + i; x = i - u1[q] * k; y = j - v1[q] * k; if (x < 0) x = 0; else if (x > A - 1.001) x = A - 1.001; if (y < 0) y = 0; else if (y > B - 1.001) y = B - 1.001;
        I = x | 0; J = y | 0; a = x - I; b = y - J; o = J * A + I; a = (W[o] * (1 - a) + W[o + 1] * a) * (1 - b) + (W[o + A] * (1 - a) + W[o + A + 1] * a) * b; W2[q] = a > 1e-6 || a < -1e-6 ? a : 0;
      }
      for (j = 1; j < B - 1; j++) for (i = 1; i < A - 1; i++) { q = j * A + i; a = W2[q]; o = 2 * (j * N + i); W[q] = (a + nu * (W2[q - 1] + W2[q + 1] + W2[q - A] + W2[q + A] - 4 * a) - ag * (C[o + 2] + C[o + 2 + N] - C[o - 1] - C[o - 1 + N])) * son; }
      var K = dt * N, t = 0;
      for (j = 0; j < M; j++) {
        var Y = j * .5 - .25; if (Y < 0) Y = 0; else if (Y > B - 1.001) Y = B - 1.001; var J1 = Y | 0, fy = Y - J1;
        for (i = 0; i < N; i++) {
          var X = i * .5 - .25; if (X < 0) X = 0; else if (X > A - 1.001) X = A - 1.001; var I1 = X | 0, fx = X - I1; o = J1 * A + I1;
          x = i - ((u1[o] * (1 - fx) + u1[o + 1] * fx) * (1 - fy) + (u1[o + A] * (1 - fx) + u1[o + A + 1] * fx) * fy) * K; y = j - ((v1[o] * (1 - fx) + v1[o + 1] * fx) * (1 - fy) + (v1[o + A] * (1 - fx) + v1[o + A + 1] * fx) * fy) * K;
          if (x < 1) x = 1; else if (x > N - 2.001) x = N - 2.001; if (y < 1) y = 1; else if (y > M - 2.001) y = M - 2.001;
          I = x | 0; J = y | 0; o = J * N + I; a = x - I; b = y - J; var p0 = C[o], p1 = C[o + 1], p2 = C[o + N], p3 = C[o + N + 1], s = p0 - p1, r = p2 - p3, z = p0 - p2;
          if (s < .03 && s > -.03 && r < .03 && r > -.03 && z < .03 && z > -.03) s = (p0 * (1 - a) + p1 * a) * (1 - b) + (p2 * (1 - a) + p3 * a) * b;
          else {                                                 // kübik ara değer: girdapların kıvrımı bulanmasın
            var a2 = a * a, a3 = a2 * a, b2 = b * b, b3 = b2 * b, A0 = -.5 * a3 + a2 - .5 * a, A1 = 1.5 * a3 - 2.5 * a2 + 1, A2 = -1.5 * a3 + 2 * a2 + .5 * a, A3 = .5 * a3 - .5 * a2, az = Math.min(p0, p1, p2, p3), cok = Math.max(p0, p1, p2, p3); r = o - N;
            s = (-.5 * b3 + b2 - .5 * b) * (A0 * C[r - 1] + A1 * C[r] + A2 * C[r + 1] + A3 * C[r + 2]) + (1.5 * b3 - 2.5 * b2 + 1) * (A0 * C[o - 1] + A1 * p0 + A2 * p1 + A3 * C[o + 2]);
            r = o + N; s += (-1.5 * b3 + 2 * b2 + .5 * b) * (A0 * C[r - 1] + A1 * p2 + A2 * p3 + A3 * C[r + 2]); r += N; s += (.5 * b3 - .5 * b2) * (A0 * C[r - 1] + A1 * C[r] + A2 * C[r + 1] + A3 * C[r + 2]); if (s < az) s = az; else if (s > cok) s = cok;
          }
          C2[j * N + i] = s; t += s;
        }
      }
      c = C2; c2 = C; t = .5 - t / n; for (q = 0; q < n; q++) C2[q] += t;      // ısı ne artar ne eksilir
    }
    function yay(a) {
      var C = c, s = sat, N = nx, M = ny, i, j, q, b, d, r, b0 = 1 / (1 + a), ia = 1 / a; if (a < 1e-3) return;
      s[0] = a * b0; for (i = 1; i < N; i++) s[i] = a / (1 + (i < N - 1 ? 2 : 1) * a - a * s[i - 1]);
      for (j = 0; j < M; j++) { q = j * N; d = C[q] *= b0; for (i = 1; i < N; i++) { r = s[i]; d = C[q + i] * r * ia + d * r; C[q + i] = d; } for (i = N - 2; i >= 0; i--) { d = C[q + i] + s[i] * d; C[q + i] = d; } }
      for (j = 1; j < M; j++) s[j] = a / (1 + (j < M - 1 ? 2 : 1) * a - a * s[j - 1]);
      for (i = 0; i < N; i++) C[i] *= b0; for (j = 1; j < M; j++) { r = s[j]; b = r * ia; for (q = j * N, i = q + N; q < i; q++) C[q] = C[q] * b + C[q - N] * r; } for (j = M - 2; j >= 0; j--) { r = s[j]; for (q = j * N, i = q + N; q < i; q++) C[q] += r * C[q + N]; }
    }
    function boya() { var C = c, p = px, R = RENK, N = n, k; for (var q = 0; q < N; q++) { k = C[q] * 1023; p[q] = R[k < 0 ? 0 : k > 1023 ? 1023 : k | 0]; } tg.putImageData(im, 0, 0); }
    Q.kur = function () { var i, j, r = S.rasgele(5); for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) c[j * nx + i] = i < nx / 2 ? 1 : 0; w.fill(0); for (j = 1; j < my - 1; j++) for (i = -3; i < 4; i++) w[j * mx + (mx >> 1) + i] = (r() - .5) * Q.tit; P.fill(0); U.fill(0); V.fill(0); Q.akis = false; boya(); };
    Q.ac = function () { Q.akis = true; poisson(40); hiz(); };
    Q.adim = function (dt, D, kaldir, sonum) { if (Q.akis) { akit(Math.min(dt, .05), kaldir, sonum); poisson(D > .003 ? 4 : 7); if (hiz() < .02 && D > .003) Q.akis = false; } yay(D * dt * nx * nx); boya(); };
    Q.oku = function (x, y) { var i0 = S.sinir(Math.round(x * nx), 3, nx - 4), j0 = S.sinir(Math.round(y * nx), 3, ny - 4), t = 0; for (var j = -3; j < 4; j++) for (var i = -3; i < 4; i++) t += c[(j0 + j) * nx + i0 + i]; return t / 49; };
    Q.yan = function () { var s = 0; for (var j = 2; j < ny; j += 4) for (var i = 2; i < nx; i += 4) s += i < nx / 2 ? c[j * nx + i] : -c[j * nx + i]; return s / (Math.ceil((ny - 2) / 4) * Math.ceil((nx - 2) / 4)) * 2; };      // sıcaklık yana eğik mi?
    Q.fark = function () { var az = 9, cok = -9; for (var j = 2; j < ny; j += 5) for (var i = 2; i < nx; i += 7) { var v = c[j * nx + i]; if (v < az) az = v; if (v > cok) cok = v; } return cok - az; };
    Q.ciz = function (g, x, y, en, boy) { g.imageSmoothingEnabled = true; g.drawImage(tv, x, y, en, boy); }; Q.kur(); return Q;
  }
  var SU = null, denk = -1, st = -1, T1 = 60, T2 = 20, TA = null, TB = null;      // st: kapak açılalı geçen süre; T1, T2: iki termometrenin gösterdiği
  function K(T) { return (T - 20) / 40; }

  /* ---- ortak çizimler ---- */
  function masaCiz(g) { g.fillStyle = MASA; g.fillRect(0, G.masa, S.w, S.h - G.masa); g.fillStyle = INK; g.fillRect(0, G.masa - 2, S.w, Math.max(4, 5 * S.b)); }
  function isitma(g, x, y, y0, y1, T, o) {                       // termometre: hazne suyun içinde (y), ölçek y0 (0 derece) ile y1 (80 derece) arasında
    var e = G.te, k0 = (y - e * .57 - y0) / (y - e * .57 - y1), h = (y - e * .57 - y1) + e * .6, r = S.termometre(g, x, y, h, S.sinir(k0 + (1 - k0) * T / 80, 0, 1), { en: e, renk: renk(S.sinir(K(T), 0, 1)), ink: INK }); g.strokeStyle = INK; g.lineCap = 'round';
    (o.say || ((y0 - y1) / 4 < G.yb * 1.1 ? [20, 80] : [20, 40, 60, 80])).forEach(function (t) { var Y = S.ara(y0, y1, t / 80); g.lineWidth = Math.max(2.4, e * .13); g.beginPath(); g.moveTo(x + o.yon * e * .5, Y); g.lineTo(x + o.yon * e * .95, Y); g.stroke(); S.yaz(g, t + '°', x + o.yon * e * 1.25, Y + 1, G.yb, o.yon > 0 ? 'left' : 'right', INK); });
    return r;
  }
  function tutacak(g, x, y, en, acik) { g.lineCap = 'round'; var w = Math.max(16, 21 * S.b); g.lineWidth = w; g.strokeStyle = INK; g.beginPath(); g.moveTo(x - en, y); g.lineTo(x + en, y); g.stroke(); g.lineWidth = w - Math.max(6, 7.5 * S.b); g.strokeStyle = acik ? TUT : SONUK; g.beginPath(); g.moveTo(x - en, y); g.lineTo(x + en, y); g.stroke(); }
  function isiOku(g, x0, x1, y, q, w) { var u = x1 - q * 1.5, b = q * 1.12, s = q * .42; S.sekil(g, [[x0, y - s], [u, y - s], [u, y - b], [x1, y], [u, y + b], [u, y + s], [x0, y + s]], ISI, INK, w); }
  function dalga(g, x, y, b, f) { g.strokeStyle = BEYAZ; g.lineWidth = Math.max(4, b * .1); g.lineCap = 'round'; g.beginPath(); for (var i = 0; i <= 16; i++) { var q = i / 16; g[i ? 'lineTo' : 'moveTo'](x + Math.sin(q * 6 - (S.az ? 0 : S.t * 2) + f) * b * .12 * (.4 + q), y - q * b); } g.stroke(); }

  /* ---- 1. ve 2. adım: ortasında kapak olan kap ---- */
  function arkaBayrak(g) {                                       // dik ekran: direği kabın arkasında, bezi kalkmış kapağın üstünde
    var b = 45, boy = b * .3; g.font = '400 ' + boy + 'px Lexend, "Segoe UI", sans-serif'; var x = G.x - (g.measureText(tahmin).width + boy * 1.1) / 2, y = G.agiz - G.kb - G.kal - Math.max(8, 10.5 * S.b) - 13 - boy * 1.75;
    g.strokeStyle = INK; g.lineWidth = 3.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y + 20); g.lineTo(x, G.agiz + 12); g.stroke(); S.pankart(g, x, y + b, b, tahmin, INK, 1);
  }
  function kapCiz(g, dt) {
    var L = G.x - G.en / 2, R = G.x + G.en / 2, A = G.masa, k = Math.max(4.5, G.en * .013), r = G.en * .05, y = G.su, yol = function (i) { g.beginPath(); g.moveTo(L + i, G.agiz); g.lineTo(L + i, A - i - r); g.quadraticCurveTo(L + i, A - i, L + i + r, A - i); g.lineTo(R - i - r, A - i); g.quadraticCurveTo(R - i, A - i, R - i, A - i - r); g.lineTo(R - i, G.agiz); };
    kapak += (kapakH - kapak) * Math.min(1, dt * (kapakH === 1 ? 7 : 30));
    if (st >= 0) {
      st += dt;
      if (!metal) { if (denk < 0 && st > .6 && Math.abs(SU.yan()) < .05) denk = st; var d = denk < 0 ? 0 : S.yumusak((st - denk - .3) / 1.6), e = denk < 0 ? 0 : S.yumusak((st - denk + .25) / .7); SU.adim(dt, .09 * d * d, 9, 6 * e); T1 = 20 + 40 * SU.oku(.16, .19); T2 = 20 + 40 * SU.oku(.84, .19); }      // sıcak su üste yerleşince iki katman birbirine karışır
      else { var f = (T1 - T2) * (1 - Math.exp(-dt / 1.35)) / 2; T1 -= f; T2 += f; }
    }
    if (tahmin && S.dik) arkaBayrak(g);
    g.save(); yol(k / 2); g.closePath(); g.clip(); g.fillStyle = BOS; g.fillRect(L, G.agiz, G.en, A - G.agiz);
    if (metal) { g.fillStyle = renk(K(T1)); g.fillRect(L, y, G.en / 2, A - y); g.fillStyle = renk(K(T2)); g.fillRect(G.x, y, G.en / 2, A - y); } else SU.ciz(g, L + k / 2, y, G.en - k, A - y - k / 2);
    if (metal) [[TA, L + k, T1], [TB, G.x + Math.max(6, G.en * .017) + k, T2]].forEach(function (q) { var s = q[0], u = G.u; s.hiz(.9 + (q[2] - 20) * .125); s.adim(Math.min(dt, .1)); for (var i = 0; i < s.n; i++) S.daire(g, q[1] + s.X[i] * u, y + u * .25 + s.Y[i] * u, s.R[i] * u, 'rgba(255,255,255,.82)', INK, Math.max(1.5, u * .1)); });
    g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(L, y - 1.5, G.en, 3.5); g.restore();
    // metal duvar ve ısı okları
    var mw = Math.max(6, G.en * .017) + Math.max(4, k * .8); if (metal) { g.fillStyle = METAL; g.fillRect(G.x - mw, G.agiz + 8, mw * 2, A - k * .6 - G.agiz - 8); g.strokeStyle = INK; g.lineWidth = Math.max(2.4, k * .45); g.strokeRect(G.x - mw, G.agiz + 8, mw * 2, A - k * .6 - G.agiz - 8); }
    var F = (T1 - T2) / 40; if (metal && st > .15 && F > .03) [.24, .5, .76].forEach(function (q, i) { var Y = S.ara(y, A, q), b = G.en * (.05 + .1 * F), kay = S.az ? 0 : Math.sin(S.t * 5 + i) * G.en * .008, q2 = Math.max(8, G.en * .046 * (.42 + .58 * F)); isiOku(g, G.x - mw - b * .8 + kay, G.x + mw + b * 1.1 + q2 * .8 + kay, Y, q2, Math.max(2.4, k * .55)); });
    yol(0); g.strokeStyle = INK; g.lineWidth = k * 1.5; g.lineJoin = g.lineCap = 'round'; g.stroke();
    // kapak
    var ky = -kapak * G.kal, w = Math.max(6, G.en * .017); g.fillStyle = METAL; g.fillStyle = '#6D5FB0'; g.beginPath(); g.rect(G.x - w, G.agiz - G.kb + ky, 2 * w, A - k - G.agiz + G.kb); g.fill(); g.strokeStyle = INK; g.lineWidth = Math.max(3, k * .7); g.stroke(); tutacak(g, G.x, G.agiz - G.kb + ky, G.en * .058, kol && kol.acik);
    var tx = G.en * .34, hz = S.ara(y, A, .56); isitma(g, G.x - tx, hz, G.y0, G.y1, T1, { yon: -1 }); isitma(g, G.x + tx, hz, G.y0, G.y1, T2, { yon: 1 });
    if (G.bay !== null && G.bay !== undefined) { var Y = S.ara(G.y0, G.y1, G.bay / 80), X = G.bx; g.strokeStyle = INK; g.lineWidth = Math.max(3, 3.6 * S.b); g.lineCap = 'round'; g.beginPath(); g.moveTo(G.x - tx + G.te * .5, Y); g.lineTo(X, Y); g.stroke(); S.pankart(g, X, Y, G.pb, Math.round(G.bay) + '°', INK, 1); if (topuz) topuz.ciz(g); else S.daire(g, X, Y, 5 * S.b + 2, INK); }
    if (tahmin && !S.dik) S.pankart(g, G.pan[0], G.pan[1], G.pan[2], tahmin, INK, G.pan[3]);
  }

  /* ---- 3. adım: bebeğin banyosu ---- */
  var KV = { V: 0, T: 37, g: 37, ac: [0, 0], bas: [false, false], kayit: 0 }, bebek = 0;
  function dok(i, dt) { var d = Math.min(1 - KV.V, dt * .13); if (d <= 0) return; KV.T = (KV.V * KV.T + d * (i ? 20 : 60)) / (KV.V + d); KV.V += d; }
  function bebekCiz(g, x, y, r, mutlu, kol) {
    var w = Math.max(3, r * .1); g.lineJoin = g.lineCap = 'round';
    S.kart(g, x - r * .85, y + r * .72, r * 1.7, r * 1.7, r * .6, TEN, INK, w);
    if (kol) [-1, 1].forEach(function (s) { [[r * .5, INK], [r * .5 - 2 * w, TEN]].forEach(function (c) { g.strokeStyle = c[1]; g.lineWidth = c[0]; g.beginPath(); g.moveTo(x + s * r * .8, y + r * 1.25); g.quadraticCurveTo(x + s * r * 1.5, y + r * 1.1, x + s * r * 1.55, y + r * (.25 + .12 * Math.sin((S.az ? 0 : S.t * 7) + s))); g.stroke(); }); });
    [-1, 1].forEach(function (s) { S.daire(g, x + s * r * .98, y + r * .12, r * .2, TEN, INK, w); }); S.daire(g, x, y, r, TEN, INK, w); g.strokeStyle = '#6B4A35'; g.lineWidth = w * 1.1; g.beginPath(); g.moveTo(x - r * .1, y - r * .98); g.quadraticCurveTo(x - r * .1, y - r * 1.42, x + r * .2, y - r * 1.3); g.quadraticCurveTo(x + r * .34, y - r * 1.2, x + r * .16, y - r * 1.12); g.stroke();
    [-1, 1].forEach(function (s) { S.daire(g, x + s * r * .38, y + r * .08, r * .11, INK); S.oval(g, x + s * r * .6, y + r * .36, r * .16, r * .1, 0, '#EE9C8C'); });
    g.strokeStyle = INK; g.lineWidth = w; if (mutlu > .5) { g.beginPath(); g.moveTo(x - r * .3, y + r * .34); g.quadraticCurveTo(x, y + r * .42, x + r * .3, y + r * .34); g.quadraticCurveTo(x + r * .2, y + r * .74, x, y + r * .74); g.quadraticCurveTo(x - r * .2, y + r * .74, x - r * .3, y + r * .34); g.closePath(); g.fillStyle = '#A8324A'; g.fill(); g.stroke(); } else { g.beginPath(); g.moveTo(x - r * .2, y + r * .48); g.quadraticCurveTo(x, y + r * (.48 + .2 * mutlu), x + r * .2, y + r * .48); g.stroke(); }
  }
  function ordek(g, x, y, r) { var w = Math.max(2.6, r * .1), s = '#FFD84D'; g.save(); g.translate(x, y); g.rotate(S.az ? 0 : Math.sin(S.t * 2.2) * .07); g.beginPath(); g.moveTo(-r, -r * .35); g.quadraticCurveTo(-r * 1.25, -r * .95, -r * .95, -r * .85); g.quadraticCurveTo(-r * .3, -r * .35, r * .2, -r * .45); g.quadraticCurveTo(r * 1.1, -r * .3, r * .9, r * .3); g.quadraticCurveTo(0, r * .75, -r * .8, r * .3); g.quadraticCurveTo(-r * 1.05, 0, -r, -r * .35); g.closePath(); g.fillStyle = s; g.fill(); g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = 'round'; g.stroke(); S.daire(g, r * .48, -r * .82, r * .5, s, INK, w); S.sekil(g, [[r * .92, -r * .92], [r * 1.4, -r * .72], [r * .9, -r * .58]], '#D9364F', INK, w); S.daire(g, r * .6, -r * .92, r * .09, INK); g.restore(); }
  function kuvetYolu(g, L, R, U, A, i) { var r = (R - L) * .17; g.beginPath(); g.moveTo(L + i, U); g.bezierCurveTo(L + i, A - r * .4, L + i + r * .35, A - i, L + i + r * 1.1, A - i); g.lineTo(R - i - r * 1.1, A - i); g.bezierCurveTo(R - i - r * .35, A - i, R - i, A - r * .4, R - i, U); }
  function muslukCiz(g, i, dt) {
    var m = G.mus[i], u = G.mu, w = Math.max(3.4, u * .1), x = m[0], y = m[1], a = KV.ac[i], yon = i ? -1 : 1; a += ((KV.bas[i] && KV.V < 1 ? 1 : 0) - a) * Math.min(1, dt * 14); KV.ac[i] = a;
    if (a > .04) { var X = x + yon * u * 1.02, Y = G.kU + (G.kA - G.kU) * (1 - .88 * KV.V) - 2, e = u * .3 * a; g.fillStyle = i ? SOGUK : SICAK; g.beginPath(); g.moveTo(X - e, y + u * .72); g.lineTo(X + e, y + u * .72); g.lineTo(X + e * .8, Y); g.lineTo(X - e * .8, Y); g.closePath(); g.fill(); for (var q = 0; q < 3; q++) { var f = (S.t * 2.6 + q / 3) % 1; g.globalAlpha = 1 - f; S.oval(g, X, Y, e + u * 1.1 * f, u * .2 * (.4 + f), 0, null, BEYAZ, w * .8); g.globalAlpha = 1; } }
    g.lineJoin = g.lineCap = 'round'; g.beginPath(); g.moveTo(x - yon * u * .5, y - u * .34); g.lineTo(x + yon * u * .8, y - u * .34); g.quadraticCurveTo(x + yon * u * 1.42, y - u * .34, x + yon * u * 1.42, y + u * .3); g.lineTo(x + yon * u * 1.42, y + u * .74); g.lineTo(x + yon * u * .62, y + u * .74); g.lineTo(x + yon * u * .62, y + u * .42); g.quadraticCurveTo(x + yon * u * .6, y + u * .34, x + yon * u * .4, y + u * .34); g.lineTo(x - yon * u * .5, y + u * .34); g.closePath(); g.fillStyle = METAL; g.fill(); g.strokeStyle = INK; g.lineWidth = w; g.stroke();
    S.kart(g, x - u * .16, y - u * .78, u * .32, u * .46, 2, METAL, INK, w); S.daire(g, x, y, u * .2, i ? SOGUK : SICAK, INK, w * .8);
    g.save(); g.translate(x, y - u * 1.02); g.rotate(a * .45 * yon); var acik = musluk && musluk[i].acik; [[u * .52, INK], [u * .52 - w * 1.5, acik ? TUT : SONUK]].forEach(function (c) { g.lineWidth = c[0]; g.strokeStyle = c[1]; g.beginPath(); g.moveTo(-u * .62, 0); g.lineTo(u * .62, 0); g.stroke(); }); g.restore();
    S.yaz(g, i ? '20°' : '60°', x, y - u * 1.6 - G.yb * .66, G.yb, 'center', INK);
  }
  function banyoCiz(g, dt) {
    var L = G.kL, R = G.kR, U = G.kU, A = G.kA, w = Math.max(5, (R - L) * .014), i; for (i = 0; i < 2; i++) if (KV.bas[i]) dok(i, dt * Math.min(1, .15 + KV.ac[i])); KV.g += (KV.T - KV.g) * Math.min(1, dt * 9);
    // duvar borusu
    g.strokeStyle = INK; g.lineWidth = G.mu * .74; g.lineCap = 'butt'; g.beginPath(); g.moveTo(G.mus[0][0] - G.mu * .5, G.mus[0][1]); g.lineTo(G.mus[1][0] + G.mu * .5, G.mus[1][1]); g.stroke(); g.strokeStyle = METAL; g.lineWidth = G.mu * .74 - 2 * Math.max(3.4, G.mu * .1); g.stroke();
    // ayaklar, küvet, su
    [.2, .8].forEach(function (k) { S.daire(g, S.ara(L, R, k), A + w * .5, w * 2.6, INK); }); kuvetYolu(g, L, R, U, A, 0); g.closePath(); g.fillStyle = BEYAZ; g.fill(); g.save(); kuvetYolu(g, L, R, U, A, w * 1.7); g.closePath(); g.fillStyle = BOS; g.fill(); g.clip();
    var Y = U + (A - U) * (1 - .88 * KV.V), su = renk(S.sinir(K(KV.g), 0, 1));
    if (bebek > 0) { var bk = S.yumusak(bebek), bx = S.ara(G.bk[0], G.bk2[0], bk), by = S.ara(G.bk[1], Y - G.br * .9 + (S.az ? 0 : Math.sin(S.t * 2.6) * G.br * .06), bk) - Math.sin(Math.PI * bk) * G.br * 3.4; }
    g.restore(); S.kart(g, L - w * 2.6, U - w * 1.6, R - L + w * 5.2, w * 3.2, w * 1.6, BEYAZ, INK, w); if (bebek > .5) { g.save(); g.beginPath(); g.rect(0, 0, S.w, A - w * 2); g.clip(); bebekCiz(g, bx, by, G.br, 1, true); g.restore(); }
    g.save(); kuvetYolu(g, L, R, U, A, w * 1.7); g.closePath(); g.clip(); if (KV.V > 0) { g.globalAlpha = bebek > .5 ? .86 : 1; g.fillStyle = su; g.beginPath(); g.moveTo(L, A); for (i = 0; i <= 30; i++) g.lineTo(S.ara(L, R, i / 30), Y + (S.az ? 0 : Math.sin(i * .7 + S.t * 3.4) * 2.4 * (KV.ac[0] + KV.ac[1] + .5))); g.lineTo(R, A); g.closePath(); g.fill(); g.globalAlpha = 1; } g.restore();
    if (KV.V > .12) ordek(g, S.ara(L, R, .7), Y - G.br * .1, G.br * .62);
    kuvetYolu(g, L, R, U, A, w * 1.7); g.strokeStyle = INK; g.lineWidth = w * .5; g.stroke(); kuvetYolu(g, L, R, U, A, 0); g.lineWidth = w; g.stroke();
    if (KV.V > .1 && KV.g > 43) { dalga(g, S.ara(L, R, .3), U - w * 4, G.br * 1.1, 0); dalga(g, S.ara(L, R, .38), U - w * 4, G.br * .9, 2); }
    if (bebek <= .5) { if (bebek > 0) bebekCiz(g, bx, by, G.br, 1, true); else { bebekCiz(g, G.bk[0], G.bk[1], G.br, KV.V > .15 && Math.abs(KV.g - 37) > 5 ? -1 : .3, false); S.kart(g, G.bk[0] - G.br * 1.05, G.bk[1] + G.br * 1.02, G.br * 2.1, G.br * 1.9, G.br * .5, '#F6A9B8', INK, Math.max(3, G.br * .1)); } }
    for (i = 0; i < 2; i++) muslukCiz(g, i, dt);
    // termometre: 37 derecenin yeri işaretli
    var t = G.kt, e = G.te, Yh = S.ara(t[1], t[2], 37 / 80); isitma(g, t[0], t[3], t[1], t[2], KV.V > .01 ? KV.g : 20, { yon: 1, say: [20, 60] }); S.sekil(g, [[t[0] + e * .8, Yh], [t[0] + e * 1.5, Yh - e * .5], [t[0] + e * 1.5, Yh + e * .5]], INK); S.yaz(g, '37°', t[0] + e * 1.75, Yh + 1, G.yb * 1.28, 'left', INK);
  }

  /* ---- 4. adım: bir bardak kaynar su, bir küvet ılık su. Buz 30 gram, bardak 200 gram, küvet 100 litre ---- */
  var BZ = null;
  function buzKur() { BZ = { t: -1, i: 0, B: [{ E: 200 * 4.19 * 100, m: 200, erir: 0, duran: 0, T: 100, g: 100 }, { E: 100000 * 4.19 * 35, m: 100000, erir: 0, duran: 0, T: 35, g: 35 }], d: [] }; }
  function buzYurut(dt) {
    var q, k; if (BZ.t >= 0) { BZ.t += dt; while (BZ.t > BZ.i * .115 && BZ.i < 48) { for (k = 0; k < 2; k++) if (k || BZ.i < 11) BZ.d.push({ k: k, y: 0, v: 0, r: 1, x: ((BZ.i * .618 + .2) % 1) - .5, a: BZ.i * 1.3, su: false }); BZ.i++; } }
    BZ.d.forEach(function (d) {
      var b = BZ.B[d.k]; if (!d.su) { d.v += dt * 5; d.y += d.v * dt; if (d.y >= 1) { d.y = 1; d.su = true; var iste = 30 * 334; if (b.E > iste * .97) { b.E = Math.max(0, b.E - iste); b.m += 30; b.erir++; b.T = b.E / (b.m * 4.19); d.er = true; } else { b.duran++; d.sira = b.duran; b.E = 0; b.T = 0; } } }
      else if (d.er) d.r -= dt * 1.9;
    }); BZ.d = BZ.d.filter(function (d) { return d.r > 0; }); BZ.B.forEach(function (b) { b.g += (b.T - b.g) * Math.min(1, dt * 7); });
  }
  function buzTane(g, x, y, r, a, w) { g.save(); g.translate(x, y); g.rotate(a); S.kart(g, -r, -r, 2 * r, 2 * r, r * .35, BUZ, INK, w || Math.max(2.4, r * .2)); g.strokeStyle = BEYAZ; g.lineWidth = Math.max(1.6, r * .18); g.lineCap = 'round'; g.beginPath(); g.moveTo(-r * .45, r * .1); g.lineTo(-r * .45, -r * .45); g.lineTo(r * .1, -r * .45); g.stroke(); g.restore(); }
  function buzCiz(g, dt) {
    buzYurut(dt); masaCiz(g); var A = G.masa, b = G.bar, w = Math.max(4.5, b[1] * .05), i, m = BZ.B;
    // küvet
    var L = G.cL, R = G.cR, U = G.cU, W = Math.max(5, (R - L) * .014), Y1 = U + (A - U) * .22, c = function (T) { return renk(S.sinir((T - 10) / 70, 0, 1)); }; [.16, .84].forEach(function (k) { S.daire(g, S.ara(L, R, k), A - W * 1.6, W * 2, INK); }); var AA = A - W * 2.6;
    kuvetYolu(g, L, R, U, AA, 0); g.closePath(); g.fillStyle = BEYAZ; g.fill(); g.save(); kuvetYolu(g, L, R, U, AA, W * 1.7); g.closePath(); g.fillStyle = BOS; g.fill(); g.clip(); g.fillStyle = c(m[1].g); g.fillRect(L, Y1, R - L, A - Y1);
    BZ.d.forEach(function (d) { if (d.k && d.su) buzTane(g, S.ara(L, R, .5 + d.x * .72), Y1 + G.bz * (.35 + (1 - d.r) * 1.4), G.bz * d.r, d.a); }); g.restore(); kuvetYolu(g, L, R, U, AA, W * 1.7); g.strokeStyle = INK; g.lineWidth = W * .5; g.stroke(); kuvetYolu(g, L, R, U, AA, 0); g.lineWidth = W; g.stroke(); S.kart(g, L - W * 2.4, U - W * 1.6, R - L + W * 4.8, W * 3.2, W * 1.6, BEYAZ, INK, W);
    // bardak
    var x = b[0], en = b[1], h = b[2], y = A - h * .8 - Math.min(m[0].duran, 3) * h * .015, yol = function () { g.beginPath(); g.moveTo(x - en * .5, A - h); g.lineTo(x - en * .4, A - w * .6); g.lineTo(x + en * .4, A - w * .6); g.lineTo(x + en * .5, A - h); };
    yol(); g.closePath(); g.fillStyle = BOS; g.fill(); g.save(); g.clip(); g.fillStyle = c(m[0].g); g.fillRect(x - en, y, en * 2, h); g.restore(); BZ.d.forEach(function (d) { if (!d.k && d.su) { if (d.er) buzTane(g, x + (d.x * .45 + .12) * en, y + G.bz * (.3 + (1 - d.r) * 1.2), G.bz * d.r, d.a); else buzTane(g, x + ((d.sira - 1) % 2 - .5) * G.bz * 2.05 * Math.min(1, en * .36 / G.bz), y - G.bz * .1 - Math.floor((d.sira - 1) / 2) * G.bz * 1.7, G.bz * .92, d.a * .12); } }); yol(); g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; g.stroke();
    if (m[0].g > 55) { var bu = (m[0].g - 55) / 45; g.globalAlpha = Math.min(1, bu * 1.4); dalga(g, x + en * .06, A - h - 10, h * .46, 0); dalga(g, x + en * .36, A - h - 10, h * .38, 2); g.globalAlpha = 1; }
    BZ.d.forEach(function (d) { if (!d.su) { var X = d.k ? S.ara(L, R, .5 + d.x * .72) : x + (d.x * .45 + .12) * en, y0 = G.say[d.k][1] + G.bz * 2, y1 = d.k ? Y1 : y; buzTane(g, X, S.ara(y0, y1, d.y), G.bz, d.a + d.y * 2); } });
    // eriyen buzların sayısı ve sıcaklıklar
    m.forEach(function (q, k) { var s = G.say[k], n = s[3], a = s[2]; for (i = 0; i < q.erir; i++) buzTane(g, s[0] + ((i % n) - (n - 1) / 2) * a * 2.35, s[1] - Math.floor(i / n) * a * 2.35, a, 0, Math.max(1.8, a * .2)); var z = G.der[k]; g.save(); g.translate(z[0], z[1]); g.rotate(z[3]); S.termometre(g, 0, 0, z[2], q.g / 100, { en: G.te * 1.1, renk: c(q.g), ink: INK }); g.restore(); S.yaz(g, Math.round(q.g) + '°', Math.max(G.yb * 1.6 + 6, z[0] + Math.sin(z[3]) * (z[2] + G.yb * 1.6)), z[1] - Math.cos(z[3]) * (z[2] + G.yb * 1.6), G.yb * 1.25, 'center', INK); });
    if (tahmin) S.pankart(g, G.pan[0], G.pan[1], G.pan[2], tahmin, INK, G.pan[3]);
  }

  /* ---- 5. adım: buzlu limonata ---- */
  function limonCiz(g) {
    masaCiz(g); var x = G.lx, A = G.masa, h = G.lh, en = h * .52, w = Math.max(4.5, h * .017), u = h * .01, y = A - h * .82, i;
    // pipet, bardağın arkasında
    g.save(); g.lineCap = 'butt'; g.beginPath(); g.moveTo(x - en * .05, A - h * .1); g.lineTo(x + en * .4, A - h * 1.22); g.strokeStyle = INK; g.lineWidth = en * .13; g.stroke(); g.strokeStyle = BEYAZ; g.lineWidth = en * .13 - w * 1.3; g.stroke(); g.setLineDash([en * .1, en * .1]); g.strokeStyle = '#D9364F'; g.stroke(); g.restore();
    var yol = function () { g.beginPath(); g.moveTo(x - en * .5, A - h); g.lineTo(x - en * .4, A - w); g.lineTo(x + en * .4, A - w); g.lineTo(x + en * .5, A - h); };
    yol(); g.closePath(); g.fillStyle = 'rgba(255,255,255,.55)'; g.fill(); g.save(); g.clip(); g.fillStyle = 'rgba(255,226,92,.88)'; g.fillRect(x - en, y, en * 2, h);
    [[-.2, .1, -.2], [.16, .06, .25], [-.03, .3, .5], [.2, .36, -.1], [-.24, .42, .3]].forEach(function (b, k) { buzTane(g, x + b[0] * en, y + b[1] * h * .8 + h * .03 + (S.az ? 0 : Math.sin(S.t * 1.3 + k * 2) * u * .8), en * .15, b[2], w * .75); }); g.restore();
    yol(); g.strokeStyle = INK; g.lineWidth = w * 1.4; g.lineJoin = g.lineCap = 'round'; g.stroke();
    // limon dilimi ve terleyen bardak
    var X = x - en * .5, Y = A - h * .98, r = en * .27; S.daire(g, X, Y, r, '#FFD84D', INK, w); S.daire(g, X, Y, r * .78, '#FFF6C9'); g.strokeStyle = '#FFD84D'; g.lineWidth = r * .1; for (i = 0; i < 4; i++) { var a = i * Math.PI / 4 + .3; g.beginPath(); g.moveTo(X - Math.cos(a) * r * .76, Y - Math.sin(a) * r * .76); g.lineTo(X + Math.cos(a) * r * .76, Y + Math.sin(a) * r * .76); g.stroke(); }
    [[-.52, .5], [-.5, .3], [.52, .42], [.5, .22], [-.49, .68]].forEach(function (d) { var q = A - h * (1 - d[1]), m = en * .035; g.beginPath(); g.moveTo(x + d[0] * en * .98, q - m * 2.2); g.quadraticCurveTo(x + d[0] * en * .98 + m * 1.6, q, x + d[0] * en * .98, q + m); g.quadraticCurveTo(x + d[0] * en * .98 - m * 1.6, q, x + d[0] * en * .98, q - m * 2.2); g.fillStyle = BUZ; g.fill(); g.strokeStyle = INK; g.lineWidth = w * .55; g.stroke(); });
  }

  function ciz(g, dt) {
    g.fillStyle = KAGIT; g.fillRect(0, 0, S.w, S.h);
    if (sahne === 'kap') { masaCiz(g); kapCiz(g, dt); } else if (sahne === 'banyo') { masaCiz(g); banyoCiz(g, dt); } else if (sahne === 'buz') buzCiz(g, dt); else limonCiz(g);
    if (G.bak) G.bak(dt);
  }

  /* ---- yerleşim ---- */
  function yerles() {
    var ust, T, m; G.masa = S.dik ? S.h - S.altta - 6 : S.h - (S.kisa ? 65 : 90); ust = S.dik ? S.ust + 2 : S.kisa ? 58 : 66; T = G.masa - ust; G.yb = S.sinir(20 * S.b, 15, 28);
    // kap
    G.en = Math.min(S.dik ? S.w - 30 : S.w * .465, T * 1.32); G.x = S.dik ? S.w / 2 : S.w * .712; G.te = Math.max(13, G.en * .034); var sb = Math.min(G.en * .4, T * .42); G.su = G.masa - sb; G.agiz = G.su - sb * .16; G.y0 = G.agiz - G.te * .5; G.kb = sb * .12; G.kal = Math.min(sb * .98, G.agiz - G.kb - ust - 6);
    G.bx = G.x - G.en * .34 + Math.max(G.te * 2.4, 32); G.pb = S.sinir(G.en * .13, 42, 78); G.y1 = S.dik ? ust + G.pb - 6 : Math.max(ust + G.te * .6, G.pb + 12); G.u = (G.en / 2 - Math.max(4.5, G.en * .013) * 2 - Math.max(6, G.en * .017)) / 11.7;
    G.pan = S.dik ? [G.x - G.en * .19, G.agiz - 6, 44, 1] : [G.x - G.en / 2 - 26 * S.b, G.masa, S.kisa ? 58 : 100 * S.b, -1];
    // banyo
    var kw = Math.min(S.dik ? S.w * .69 : S.w * .37, T * .98); m = S.dik ? S.w - 36 - kw / 2 : S.w * .7; G.kL = m - kw / 2; G.kR = m + kw / 2; G.kA = G.masa - Math.max(8, kw * .03); G.kU = G.kA - Math.min(kw * .46, T * .44); G.mu = Math.max(17, Math.min(kw * .088, T * .085)); var my = Math.max(ust + (S.kisa ? 0 : G.yb * .9) + G.mu * 1.4, G.kU - G.mu * 3.6);
    G.mus = [[S.ara(G.kL, G.kR, .17), my], [S.ara(G.kL, G.kR, S.dik ? .6 : .66), my]]; G.br = Math.max(17, kw * .075); G.bk = [G.kL - G.br * 1.9, G.masa - G.br * 2.75]; G.bk2 = [S.ara(G.kL, G.kR, .43), 0]; G.kt = [G.kR - kw * (S.dik ? .18 : .13), G.kU - G.te * 1.1, S.dik ? ust + 8 : Math.max(ust, 74), G.kA - kw * .12];
    // bardak ve küvet
    var bh = Math.min(T * .33, S.dik ? S.w * .28 : S.w * .115); G.bar = [S.dik ? S.w * .15 : S.w * .5, bh * .82, bh]; G.cL = S.dik ? S.w * .36 : S.w * .59; G.cR = S.dik ? S.w - 27 : S.w * .965; G.cU = G.masa - Math.min(T * .42, (G.cR - G.cL) * .46); G.bz = Math.max(8, bh * .13);
    var sa = S.dik ? 5.2 : S.sinir((G.cR - G.cL) / 36, 6, 14); G.say = [[G.bar[0], G.masa - bh - bh * .95, sa * .95, 4], [(G.cL + G.cR) / 2, G.cU - Math.max(S.dik ? 72 : 66, T * .19), sa, 12]]; G.der = [[G.bar[0] - bh * .04, G.masa - bh * .2, bh * 1.08, -.26], [S.ara(G.cL, G.cR, .87), G.masa - (G.masa - G.cU) * .42, (G.masa - G.cU) * .58 + bh * .16, .1]]; if (sahne === 'buz') G.pan = S.dik ? [G.cL + 4, G.cU - 6, 44, 1] : [G.bar[0] - bh * .82 * .5 - 34 * S.b, G.masa, S.kisa ? 50 : 86 * S.b, -1];
    if (TA) [TA, TB].forEach(function (q) { var h = tanBoy(), k = h / q.h; q.h = h; for (var i = 0; i < q.n; i++) q.Y[i] *= k; });      // kap büyüyünce tanecikler de yayılır
    G.lh = Math.min(T * .84, S.w * (S.dik ? .85 : .4)); G.lx = S.dik ? S.w * .5 : S.w * .7;
    if (topuz) topuz.duzelt(); if (kol) kol.duzelt(); if (musluk) musluk.forEach(function (q) { q.duzelt(); });
  }
  function sifirla(s) { sahne = s; tahmin = null; topuz = kol = musluk = null; G.bay = null; G.bak = null; st = -1; kapak = kapakH = 0; metal = false; T1 = 60; T2 = 20; bebek = 0; yerles(); }
  function kapakKolu(is) {                                       // turuncu tutacak: yukarı çekilince kapak kalkar
    var y0 = 0; kol = S.tut({ ad: 'Kapağı kaldır', cap: 110, cek: function (x, y) { git((G.agiz - G.kb - y) / G.kal); }, tus: function (dx, dy) { git(kapakH + (dy < 0 || dx > 0 ? .25 : -.25)); }, birak: function () { if (kapakH < 1) kapakH = 0; kol.duzelt(); } });
    function git(k) { if (kapakH === 1) return; k = S.sinir(k, 0, 1); kapakH = k > .62 ? 1 : k; kol.duzelt(); if (kapakH === 1) { kol.goster(false); is(); } }
    kol.duzelt = function () { kol.yer(G.x, G.agiz - G.kb - kapakH * G.kal); }; kol.git = git; kol.duzelt();
  }
  function kapakAc() { S.yuru(0, .7, 700, function (k) { kol.git(k); }); }

  var adimlar = [
    /* 1. Tahmin et, sonra kapağı kaldır */
    { gir: function () {
        if (!SU) SU = Karis(208, 80); SU.kur(); sifirla('kap'); G.bay = 72; var self = this, acildi = false;
        S.de('Eşit miktarda 60 ve 20 derecelik su. Kapak açılınca kaç derece olur?', 'Bayrağı tahmin ettiğin dereceye götür.');
        topuz = S.topuz({ ad: 'Bayrak: tahmini sıcaklık', k: .9, ray: false, ink: INK, adim: .025, yer: function () { return [G.bx, G.y0, G.bx, G.y1]; }, deg: function (k) { G.bay = Math.round(80 * k); }, birak: hazir }); topuz.duzelt();
        function hazir() { if (kol) return; S.de('Eşit miktarda 60 ve 20 derecelik su. Kapak açılınca kaç derece olur?', 'Şimdi turuncu kapağı yukarı çek.'); kapakKolu(ac); }
        function ac() { if (acildi) return; acildi = true; var t = G.bay; S.de('Karışıyorlar. Termometreleri izle.'); topuz.tut.sil(); topuz = null; S.sonra(260, function () { SU.ac(); st = 0; denk = -1; });
          self.ileri = function () { return true; };
          G.bak = function () { if (st < 2.6 || SU.fark() > .09) return; G.bak = null; self.ileri = null; S.sonra(400, function () { S.de(Math.abs(t - 40) <= 3 ? 'Bildin: İkisi ortada, 40 derecede buluştu.' : t >= 74 ? '80 olmadı. İkisi ortada, 40 derecede buluştu.' : 'İkisi ortada, 40 derecede buluştu.', 'Sıcak su soğudu, soğuk su ısındı.'); S.devam(); }); };
        }
        this.ileri = function () { if (!kol) { S.yuru(topuz.k, .5, 900, topuz.koy, hazir); } else if (!acildi) kapakAc(); return true; };
      } },
    /* 2. Isı hangi yana akar? */
    { iki: true, gir: function () {
        sifirla('kap'); metal = true; var self = this, acildi = false; TA = S.tanecik({ n: 48, w: 12 - .3, h: tanBoy(), r: .5, v: 5.9, tohum: 3 }); TB = S.tanecik({ n: 48, w: 12 - .3, h: tanBoy(), r: .5, v: .9, tohum: 8 });
        S.de('Bu kez arada metal duvar var. Isı hangi yana akar?', 'Sular birbirine karışamaz.');
        S.secenek(['Soğuğa', 'Sıcağa', 'İki yana da'], sec);
        function sec(i) {
          S.dugmeSayisi(1); tahmin = ['soğuğa', 'sıcağa', 'iki yana da'][i]; S.de('Bayrakta tahminin yazıyor. Kapağı kaldır.', 'Metal duvar kalacak, ısı onun içinden geçebilir.'); kapakKolu(function () { acildi = true; st = 0; S.de('Okları ve termometreleri izle.'); self.ileri = function () { return true; }; });
          self.ileri = function () { if (!acildi) kapakAc(); return true; };
          G.bak = function () { if (st < 1 || T1 - T2 > 1.2) return; G.bak = null; T1 = T2 = 40; self.ileri = null; S.sonra(450, function () { S.de((i ? 'Isı' : 'Bildin: Isı') + ' sıcaktan soğuğa aktı, sıcaklıklar eşitlenince durdu.', 'Hızlı tanecikler yavaşladı, yavaşlar hızlandı.'); S.devam(); }); };
        }
        this.ileri = function () { sec(0); };
      } },
    /* 3. Görev: bebeğin banyosu */
    { gir: function () {
        sifirla('banyo'); KV.V = 0; KV.T = KV.g = 37; KV.ac = [0, 0]; KV.bas = [false, false]; var self = this, bitti = false;
        S.de('Bebeğin banyosu tam 37 derece olsun.', 'Musluklara basılı tut.');
        musluk = [0, 1].map(function (i) {
          var m = S.tut({ ad: i ? 'Soğuk su musluğu' : 'Sıcak su musluğu', cap: 88, basla: function () { bas(i, true); }, cek: function () {}, birak: function () { bas(i, false); }, tus: function () { damla(i); }, gir: function () { damla(i); } });
          m.duzelt = function () { m.yer(G.mus[i][0], G.mus[i][1] - G.mu * 1.02); }; m.duzelt(); m.el.addEventListener('contextmenu', function (e) { e.preventDefault(); }); return m;
        });
        G.bak = function () { if (KV.V >= 1 && (KV.bas[0] || KV.bas[1])) { KV.bas = [false, false]; bak(); } };
        function bas(i, b) { if (bitti) return; KV.bas[i] = b; if (b) { if (KV.V < 1) S.dugme(null); } else bak(); }
        function damla(i) { if (bitti) return; dok(i, .3); KV.ac[i] = 1; bak(); }
        function bak() {
          if (bitti || KV.bas[0] || KV.bas[1]) return; var f = KV.T - 37;
          if (KV.V >= .5 && Math.abs(f) <= 1.1) return tam();
          if (KV.V > .995) { S.de('Küvet doldu ama su ' + Math.round(KV.T) + ' derece.', 'Boşaltıp yeniden dene.'); S.dugme('Boşalt', bosalt); return; }
          if (Math.abs(f) <= 1.1) S.de('Tam 37! Şimdi küveti yarısına kadar doldur.', 'Sıcaklık değişmesin.'); else S.de(f > 0 ? 'Çok sıcak. Biraz soğuk su ekle.' : 'Soğuk oldu. Biraz sıcak su ekle.', 'Bebeğe 37 derece gerek.');
        }
        function bosalt() { S.dugme(null); S.yuru(KV.V, 0, 700, function (v) { KV.V = Math.max(0, v); }); S.de('Bebeğin banyosu tam 37 derece olsun.', 'Musluklara basılı tut.'); }
        function tam() { bitti = true; KV.T = 37; self.ileri = null; KV.bas = [false, false]; musluk.forEach(function (m) { m.goster(false); }); S.de('Tam 37! Bebek suya giriyor.', 'Sıcak suyun verdiği ısıyı soğuk su aldı.'); G.bak = function (dt) { bebek = Math.min(1, bebek + dt * 1.3); }; S.sonra(1300, S.devam); }
        this.ileri = function () {
          if (bitti) return true; var V = KV.V, T = KV.T, h0 = V > .02 ? V * S.sinir((T - 20) / 40, 0, 1) : 0, c0 = V - h0, hedef = Math.max(.72, V, h0 / .425, c0 / .575), h1 = hedef * .425, c1 = hedef * .575; if (hedef > 1) { bosalt(); return true; }
          var koy = function (h, c) { KV.V = h + c; KV.T = KV.V > 0 ? (h * 60 + c * 20) / KV.V : 37; };
          S.yuru(0, 1, 1300, function (k) { KV.ac[0] = k < 1 && h1 > h0 ? 1 : 0; koy(S.ara(h0, h1, k), c0); }, function () { S.yuru(0, 1, 1500, function (k) { KV.ac[1] = k < 1 && c1 > c0 ? 1 : 0; koy(h1, S.ara(c0, c1, k)); }, bak); }); return true;
        };
      } },
    /* 4. Isı ve sıcaklık */
    { iki: true, gir: function () {
        sifirla('buz'); buzKur(); var self = this; S.de('Hangisi daha çok buz eritir?', 'Bardakta kaynar su, küvette ılık su var.');
        S.secenek(['Bir bardak kaynar su', 'Bir küvet ılık su'], sec);
        function sec(i) {
          S.dugmeSayisi(1); tahmin = i ? 'küvet' : 'bardak'; S.de('Bayrakta tahminin yazıyor. Buzları bırak.', 'Yukarıda eriyen buzlar dizilecek.'); S.dugme('Bırak', at); self.ileri = null;
          function at() { S.dugme(null); S.de('Eriyen buzları say.'); BZ.t = 0; self.ileri = function () { return true; }; G.bak = function () { if (BZ.i < 48 || BZ.d.some(function (d) { return !d.su; })) return; G.bak = null; self.ileri = null; S.sonra(500, function () { S.de('Bardak daha sıcaktı, küvet daha çok ısı verdi.', 'Termometrede okuduğun sıcaklıktır. Buza akan enerjiye ısı denir.'); S.devam(); }); }; }
        }
        this.ileri = function () { sec(1); };
      } },
    /* 5. Son soru */
    { son: true, gir: function () {
        sifirla('limon'); S.de('Buz limonatayı soğutur. Buzdan limonataya soğukluk mu geçer?', 'Yanındakiyle konuş.');
        S.bitir({ devam: [{ ad: 'Isı laboratuvarı', baslik: 'PhET: Enerji Biçimleri ve Dönüşümleri', phet: 'https://phet.colorado.edu/sims/html/energy-forms-and-changes/latest/energy-forms-and-changes_tr.html' }] });
      } }
  ];
  function tanBoy() { return S.sinir((G.masa - G.su - G.en * .013) / G.u - .5, 4, 16); }
  S.kur({ sutun: true, kagit: KAGIT, yazi: INK, altyazi: INK, odak: INK, yerles: yerles, ciz: ciz, adimlar: adimlar });
  window.__D = { G: G, KV: KV, Karis: Karis, su: function () { return SU; }, T: function () { return [T1, T2, st]; }, buz: function () { return BZ; } };
})();

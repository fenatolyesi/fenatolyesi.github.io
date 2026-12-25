// başlık: Damlayan boya kendi kendine nasıl yayılır?
// araç
(function () {
  'use strict';
  var KAGIT = '#BFE6E1', INK = '#143C44', TUT = '#FF7033', BOYA = '#B4235A', SU = '#E8F6FA', BOS = '#D5F0EC', MASA = '#8FCDC4', TANE = '#5FB0DC', BEYAZ = '#FFFFFF', KOLONYA = '#F2C230', SONUK = '#86B5B0';
  var G = {}, sahne = 'tek', tahmin = null, B = [], buyu = null, topuz = null, dugmecik = null, sicak = .4, hizli = 0, saatA = 0, oda = null;

  /* boyalı suyun rengi: boya arttıkça ışığın daha çoğunu yutar */
  var RENK = new Uint32Array(4096); (function () { var a = [232, 246, 250], b = [180, 35, 90]; for (var i = 0; i < 4096; i++) { var s = 1 - Math.exp(-1.7 * i / 900), v = a.map(function (x, k) { return Math.round(x * Math.pow(b[k] / x, s)); }); RENK[i] = (255 << 24 | v[2] << 16 | v[1] << 8 | v[0]) >>> 0; } })();

  /* ---- su ve boya. Damla suya girerken küçük bir girdap çifti yapar (dönme ve akış çizgisi hesaplanır),
     boya bu akışla taşınır, sonra gerçek yayılma denklemiyle dağılır. Birim: kabın eni 1 ---- */
  function Su(nx, ny) {
    var f = function (n) { return new Float32Array(n); }, n = nx * ny, mx = nx >> 1, my = ny >> 1, m = mx * my, H = ny / nx, h = 1 / mx, IZ = 1e-7;      // IZ: sıfıra çok yakın sayılar işlemciyi yavaşlatmasın
    var c = f(n), c2 = f(n), w = f(m), w2 = f(m), P = f(m), U = f(m), V = f(m), sat = f(Math.max(nx, ny)), akis = false, kutle = 0, hizi = 0, agirlik = 0, kut = [0, 0, 0, 0];
    var tv = document.createElement('canvas'); tv.width = nx; tv.height = ny; var tg = tv.getContext('2d'), im = tg.createImageData(nx, ny), px = new Uint32Array(im.data.buffer);
    var Q = { tv: tv, H: H, nu: .0006, agir: 0, sonum: 0 };
    function poisson(k) { var p = P, W = w, a = mx, hh = h * h, q, i, j; while (k--) for (j = 1; j < my - 1; j++) for (q = j * a + 1, i = q + a - 2; q < i; q++) p[q] += 1.72 * ((p[q - 1] + p[q + 1] + p[q - a] + p[q + a] + hh * W[q]) * .25 - p[q]); }
    function hiz() { var p = P, u1 = U, v1 = V, a = mx, k = 1 / (2 * h), e = 0, q, i, j, u, v; for (j = 1; j < my - 1; j++) for (q = j * a + 1, i = q + a - 2; q < i; q++) { u = (p[q + a] - p[q - a]) * k; v = (p[q - 1] - p[q + 1]) * k; u1[q] = u; v1[q] = v; u = u * u + v * v; if (u > e) e = u; } return (hizi = Math.sqrt(e)); }
    function boyali() { var C = c, x0 = nx, x1 = 0, y0 = ny, y1 = 0, a = nx, b = ny; for (var j = 0, q = 0; j < b; j++) for (var i = 0; i < a; i++, q++) if (C[q] > 1e-4) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (j < y0) y0 = j; y1 = j; } kut[0] = x0; kut[1] = x1; kut[2] = y0; kut[3] = y1; }
    function akit(dt, kaba) {                                    // girdabı ve boyayı akışla taşı (geriye izleme)
      var C = c, C2 = c2, W = w, W2 = w2, u1 = U, v1 = V, A = mx, B = my, N = nx, M = ny, i, j, q, k = dt * A, nu = Math.min(.23, Q.nu * dt / (h * h)), ag = Q.agir * dt * A * .165, son = Math.exp(-Q.sonum * dt), x, y, I, J, a, b, o;
      for (j = 1; j < B - 1; j++) for (i = 1; i < A - 1; i++) {
        q = j * A + i; x = i - u1[q] * k; y = j - v1[q] * k; if (x < 0) x = 0; else if (x > A - 1.001) x = A - 1.001; if (y < 0) y = 0; else if (y > B - 1.001) y = B - 1.001;
        I = x | 0; J = y | 0; a = x - I; b = y - J; o = J * A + I; a = (W[o] * (1 - a) + W[o + 1] * a) * (1 - b) + (W[o + A] * (1 - a) + W[o + A + 1] * a) * b; W2[q] = a > 1e-6 || a < -1e-6 ? a : 0;
      }
      for (j = 1; j < B - 1; j++) for (i = 1; i < A - 1; i++) {
        q = j * A + i; a = W2[q]; a += nu * (W2[q - 1] + W2[q + 1] + W2[q - A] + W2[q + A] - 4 * a);
        if (ag) { o = 2 * (j * N + i); x = C[o + 2] + C[o + 2 + N]; y = C[o - 1] + C[o - 1 + N]; if (x + y > .001) a += ag * ((x > 6 ? 6 : x) - (y > 6 ? 6 : y)); }      // boya sudan azıcık ağır: kıvrılarak iner
        W[q] = a * son;
      }
      var K = dt * N, t = 0, pay = Math.ceil(hizi * K) + 3; boyali(); C2.fill(IZ); var i0 = Math.max(0, kut[0] - pay), i1 = Math.min(N - 1, kut[1] + pay), j0 = Math.max(0, kut[2] - pay), j1 = Math.min(M - 1, kut[3] + pay);
      for (j = j0; j <= j1; j++) {
        var Y = j * .5 - .25; if (Y < 0) Y = 0; else if (Y > B - 1.001) Y = B - 1.001; var J1 = Y | 0, fy = Y - J1;
        for (i = i0; i <= i1; i++) {
          var X = i * .5 - .25; if (X < 0) X = 0; else if (X > A - 1.001) X = A - 1.001; var I1 = X | 0, fx = X - I1; o = J1 * A + I1;
          x = i - ((u1[o] * (1 - fx) + u1[o + 1] * fx) * (1 - fy) + (u1[o + A] * (1 - fx) + u1[o + A + 1] * fx) * fy) * K; y = j - ((v1[o] * (1 - fx) + v1[o + 1] * fx) * (1 - fy) + (v1[o + A] * (1 - fx) + v1[o + A + 1] * fx) * fy) * K;
          if (x < 1) x = 1; else if (x > N - 2.001) x = N - 2.001; if (y < 1) y = 1; else if (y > M - 2.001) y = M - 2.001;
          I = x | 0; J = y | 0; o = J * N + I; var p0 = C[o], p1 = C[o + 1], p2 = C[o + N], p3 = C[o + N + 1], cok = p0 > p1 ? p0 : p1, az = p0 < p1 ? p0 : p1, s; if (p2 > cok) cok = p2; if (p3 > cok) cok = p3;
          if (cok < 1e-5) continue; if (p2 < az) az = p2; if (p3 < az) az = p3; a = x - I; b = y - J;
          if (kaba || cok - az < .02) s = (p0 * (1 - a) + p1 * a) * (1 - b) + (p2 * (1 - a) + p3 * a) * b;
          else {                                                 // kübik ara değer: ince kıvrımlar bulanmasın
            var a2 = a * a, a3 = a2 * a, b2 = b * b, b3 = b2 * b, A0 = -.5 * a3 + a2 - .5 * a, A1 = 1.5 * a3 - 2.5 * a2 + 1, A2 = -1.5 * a3 + 2 * a2 + .5 * a, A3 = .5 * a3 - .5 * a2, r = o - N;
            s = (-.5 * b3 + b2 - .5 * b) * (A0 * C[r - 1] + A1 * C[r] + A2 * C[r + 1] + A3 * C[r + 2]) + (1.5 * b3 - 2.5 * b2 + 1) * (A0 * C[o - 1] + A1 * p0 + A2 * p1 + A3 * C[o + 2]);
            r = o + N; s += (-1.5 * b3 + 2 * b2 + .5 * b) * (A0 * C[r - 1] + A1 * p2 + A2 * p3 + A3 * C[r + 2]); r += N; s += (.5 * b3 - .5 * b2) * (A0 * C[r - 1] + A1 * C[r] + A2 * C[r + 1] + A3 * C[r + 2]); if (s < az) s = az; else if (s > cok) s = cok;
          }
          C2[j * N + i] = s; t += s;
        }
      }
      c = C2; c2 = C; if (t > 0 && kutle) { t = kutle / t; for (q = 0; q < n; q++) C2[q] *= t; }      // boya ne artar ne eksilir
    }
    function yay(a) {                                            // yayılma denklemi, kapalı çözüm: önce satırlar, sonra sütunlar
      var C = c, s = sat, N = nx, M = ny, i, j, q, b, d, r, b0 = 1 / (1 + a), ia = 1 / a; if (a < 1e-3) return;
      s[0] = a * b0; for (i = 1; i < N; i++) s[i] = a / (1 + (i < N - 1 ? 2 : 1) * a - a * s[i - 1]);
      for (j = 0; j < M; j++) { q = j * N; d = C[q] *= b0; for (i = 1; i < N; i++) { r = s[i]; d = C[q + i] * r * ia + d * r; C[q + i] = d; } for (i = N - 2; i >= 0; i--) { d = C[q + i] + s[i] * d; C[q + i] = d; } }
      for (j = 1; j < M; j++) s[j] = a / (1 + (j < M - 1 ? 2 : 1) * a - a * s[j - 1]);
      for (i = 0; i < N; i++) C[i] *= b0; for (j = 1; j < M; j++) { r = s[j]; b = r * ia; for (q = j * N, i = q + N; q < i; q++) C[q] = C[q] * b + C[q - N] * r; } for (j = M - 2; j >= 0; j--) { r = s[j]; for (q = j * N, i = q + N; q < i; q++) C[q] += r * C[q + N]; }
    }
    Q.temizle = function () { c.fill(IZ); w.fill(0); P.fill(0); U.fill(0); V.fill(0); akis = false; kutle = 0; boyaCiz(); };
    Q.damla = function (x, y, r, cok, guc) {                      // boya damlası ve onu aşağı taşıyan girdap çifti
      var i, j, q, d; for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) { d = Math.hypot((i + .5) / nx - x, (j + .5) / nx - y) / r; if (d < 1.35) { d = S.sinir((1.35 - d) / .5, 0, 1); c[j * nx + i] += cok * d * d * (3 - 2 * d); } }
      for (j = 1; j < my - 1; j++) for (i = 1; i < mx - 1; i++) { q = j * mx + i; var X = (i + .5) * h - x, Y = (j + .5) * h - y, e = guc * (Math.exp(-(Math.pow(X + r * .98, 2) + Y * Y) / (r * r * .5)) - Math.exp(-(Math.pow(X - r * 1.02, 2) + Y * Y) / (r * r * .5))); if (Math.abs(e) > 1e-6) w[q] += e; }
      kutle = 0; for (q = 0; q < n; q++) kutle += c[q]; akis = true; poisson(160); hiz();
    };
    Q.adim = function (dt, D) { if (akis) { var k = dt > .036 ? 2 : 1; agirlik += ((dt > .03 ? 1 : 0) - agirlik) * .1; for (var i = 0; i < k; i++) { akit(dt / k, D > .004 || agirlik > .7);      // yavaş bilgisayarda daha kolay hesap
      poisson(D > .004 ? 4 : 7); if (hiz() < (D > .004 ? .03 : .003)) { akis = false; break; } } } yay(D * dt * nx * nx); boyaCiz(); };
    Q.oku = function (x, y) { var i = S.sinir(Math.round(x * nx - .5), 0, nx - 1), j = S.sinir(Math.round(y * nx - .5), 0, ny - 1); return c[j * nx + i]; };
    Q.duz = function () { var e = 1e9; if (!kutle) return 0; for (var j = 1; j < ny; j += 6) for (var i = 1; i < nx; i += 6) if (c[j * nx + i] < e) e = c[j * nx + i]; return e * n / kutle; };      // en açık yerin ortalamaya oranı: 1 ise her yer aynı
    function boyaCiz() { var C = c, p = px, R = RENK, N = n, k; for (var q = 0; q < N; q++) { k = C[q] * 900; p[q] = R[k > 4095 ? 4095 : k | 0]; } tg.putImageData(im, 0, 0); }
    Q.ciz = function (g, x, y, en) { g.imageSmoothingEnabled = true; g.drawImage(tv, x, y, en, en * H); };
    return Q;
  }

  /* ---- bardak: x orta, y masa, w en. Su, boya, cam ---- */
  function Bardak(nx, ny) { return { su: Su(nx, ny), x: 0, y: 0, w: 100, h: 100, damla: null, t: -1, D: 1, dalga: 9, bitti: false, sure: 0, saat: 0 }; }
  function bosalt(b) { b.su.temizle(); b.damla = null; b.t = -1; b.dalga = 9; b.bitti = false; b.sure = 0; b.saat = 0; }
  function kalin(b) { return Math.max(3.6, b.w * .021); }
  function suUst(b) { return b.y - kalin(b) - (b.w - kalin(b)) * b.su.H; }
  function damlat(b) { b.damla = { y: b.uc + b.w * .03, v: 0 }; }
  function yurut(b, dt) {                                        // damla düşer, suya girer, zaman hızlanır, boya yayılır
    if (b.damla) { b.damla.v += dt * b.w * 6.5; b.damla.y += b.damla.v * dt; if (b.damla.y >= suUst(b)) { b.damla = null; b.t = 0; b.dalga = 0; b.su.damla(.5 + (b.kay || .012), .064, .066, 7, 40); } }
    if (b.dalga < 9) b.dalga += dt;
    if (b.t < 0) return; b.t += dt; b.hiz = b.dur ? 0 : S.yumusak((b.t - 1.75) / 1.3); var d = S.yumusak((b.t - 1.55) / 1); b.su.agir = 1.5 * (1 - d); b.su.sonum = 4.5 * d; b.su.adim(dt, (b.dur ? .0002 * d : 0) + .05 * b.D * b.hiz * b.hiz);
    if (!b.bitti) { b.saat += dt * b.hiz; if (b.su.duz() > .6) { b.bitti = true; b.sure = b.t; } }
  }
  function camYolu(g, b, i) { var L = b.x - b.w / 2 + i, R = b.x + b.w / 2 - i, U = b.y - b.h, A = b.y - i, r = b.w * .11 - i; g.beginPath(); g.moveTo(L, U); g.lineTo(L, A - r); g.quadraticCurveTo(L, A, L + r, A); g.lineTo(R - r, A); g.quadraticCurveTo(R, A, R, A - r); g.lineTo(R, U); }
  function bardakCiz(g, b) {
    var k = kalin(b), y = suUst(b), L = b.x - b.w / 2, U = b.y - b.h, u = b.w / 340, t = b.dalga, i;
    g.save(); camYolu(g, b, k / 2); g.closePath(); g.clip(); g.fillStyle = BOS; g.fillRect(L, U, b.w, b.h);
    g.beginPath(); g.moveTo(L, b.y); for (i = 0; i <= 40; i++) { var q = i / 40 - .5, A = t < 3 ? 7 * u * Math.exp(-t * 2.2) * Math.min(1, t * 9) : 0; g.lineTo(L + b.w * i / 40, y - A * Math.cos(Math.abs(q) * 34 - t * 15) * Math.exp(-Math.abs(q) * 2)); } g.lineTo(L + b.w, b.y); g.closePath(); g.fillStyle = SU; g.fill(); g.clip();
    b.su.ciz(g, L + k / 2, y, b.w - k); g.restore();
    g.strokeStyle = '#6FAFBC'; g.lineWidth = Math.max(2.4, 3.2 * u); g.lineCap = 'round'; g.beginPath(); for (i = 0; i <= 40; i++) { q = i / 40 - .5; A = t < 3 ? 7 * u * Math.exp(-t * 2.2) * Math.min(1, t * 9) : 0; g[i ? 'lineTo' : 'moveTo'](L + k / 2 + (b.w - k) * i / 40, y - A * Math.cos(Math.abs(q) * 34 - t * 15) * Math.exp(-Math.abs(q) * 2)); } g.stroke();
    camYolu(g, b, 0); g.strokeStyle = INK; g.lineWidth = k * 1.5; g.lineJoin = 'round'; g.stroke();
    g.strokeStyle = BEYAZ; g.globalAlpha = .85; g.lineWidth = Math.max(4, b.w * .022); g.beginPath(); g.moveTo(L + b.w * .075, U + b.h * .3); g.lineTo(L + b.w * .075, U + b.h * .62); g.moveTo(L + b.w * .075, U + b.h * .7); g.lineTo(L + b.w * .075, U + b.h * .74); g.stroke(); g.globalAlpha = 1;
  }
  function damlaYolu(g, x, y, r) { g.beginPath(); g.moveTo(x, y - r * 2.1); g.bezierCurveTo(x + r * .35, y - r * 1.2, x + r, y - r * .7, x + r, y); g.arc(x, y, r, 0, Math.PI); g.bezierCurveTo(x - r, y - r * .7, x - r * .35, y - r * 1.2, x, y - r * 2.1); g.closePath(); }
  function damlalik(g, x, y, b, sik, tutulur, asili) {            // y: ucun yeri, b: boyu
    var e = b * .085, w = Math.max(3.4, b * .03); g.lineJoin = g.lineCap = 'round';
    if (asili) { damlaYolu(g, x, y + b * .075, b * .055); g.fillStyle = BOYA; g.fill(); g.strokeStyle = INK; g.lineWidth = w * .8; g.stroke(); }
    var yol = function () { g.beginPath(); g.moveTo(x - e, y - b * .6); g.lineTo(x - e, y - b * .24); g.lineTo(x - e * .36, y - b * .1); g.lineTo(x - e * .36, y); g.lineTo(x + e * .36, y); g.lineTo(x + e * .36, y - b * .1); g.lineTo(x + e, y - b * .24); g.lineTo(x + e, y - b * .6); g.closePath(); };
    yol(); g.fillStyle = BEYAZ; g.fill(); g.save(); yol(); g.clip(); g.fillStyle = BOYA; g.fillRect(x - e, y - b * (.44 - .1 * sik), e * 2, b); g.restore(); yol(); g.strokeStyle = INK; g.lineWidth = w; g.stroke();
    var s = 1 - .3 * sik, q = b * .15; g.beginPath(); g.moveTo(x - q * .62, y - b * .62); g.bezierCurveTo(x - q * 1.25 * s, y - b * .72, x - q * .95 * s, y - b, x, y - b); g.bezierCurveTo(x + q * .95 * s, y - b, x + q * 1.25 * s, y - b * .72, x + q * .62, y - b * .62); g.closePath(); g.fillStyle = tutulur ? TUT : SONUK; g.fill(); g.stroke();
    S.kart(g, x - e * 1.55, y - b * .645, e * 3.1, b * .07, b * .03, INK);
  }
  function saat(g, x, y, r, a) {
    S.daire(g, x, y, r, BEYAZ, INK, Math.max(3, r * .16)); g.strokeStyle = INK; g.lineCap = 'round'; [[a, .66, .11], [a / 12, .42, .15]].forEach(function (k) { g.lineWidth = Math.max(2.4, r * k[2]); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(k[0]) * r * k[1], y - Math.cos(k[0]) * r * k[1]); g.stroke(); });
  }
  function kronometre(g, x, y, r, k, bitti) {                    // geçen süre: boya her yere yayılınca durur
    var a = -Math.PI / 2 + Math.min(.97, k) * 6.2832, w = Math.max(3, r * .15); S.kart(g, x - r * .2, y - r * 1.34, r * .4, r * .4, 2, INK); S.daire(g, x, y, r, BEYAZ); g.beginPath(); g.moveTo(x, y); g.arc(x, y, r, -Math.PI / 2, a); g.closePath(); g.fillStyle = bitti ? '#E08DB2' : '#BFE0DD'; g.fill(); S.daire(g, x, y, r, null, INK, w); g.strokeStyle = INK; g.lineCap = 'round'; g.lineWidth = w * .9; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * r * .72, y + Math.sin(a) * r * .72); g.stroke(); S.daire(g, x, y, w * .8, INK);
  }
  function masaCiz(g, y) { g.fillStyle = MASA; g.fillRect(0, y, S.w, S.h - y); g.fillStyle = INK; g.fillRect(0, y - 2, S.w, Math.max(4, 5 * S.b)); }
  function direk(g) {                                            // tahmin bayrağı
    if (!tahmin) return; var p = G.pan; if (p[1] < G.masa - 2) { g.strokeStyle = INK; g.lineCap = 'round'; g.lineWidth = Math.max(3.5, p[2] * .06); g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[0], G.masa); g.stroke(); } S.pankart(g, p[0], p[1], p[2], tahmin, INK, p[3]);
  }

  /* ---- büyüteçteki dünya: çarpışan su ve boya tanecikleri. Kutunun karşı kenarları birbirine bağlı, kenardan çıkan öte yandan girer ---- */
  function Dunya(N, L, tohum) {
    var X = [], Y = [], VX = [], VY = [], R = [], E = [], BO = [], rnd = S.rasgele(tohum), i, j, k, yan = Math.ceil(Math.sqrt(N)), D = { oran: 0, v: 2.3, boyali: 0 };
    for (i = 0; i < N; i++) { X.push(((i % yan) + .5 + .5 * (Math.floor(i / yan) % 2)) / yan * L); Y.push((Math.floor(i / yan) + .5) / Math.ceil(N / yan) * L); k = rnd() * 6.2832; VX.push(Math.cos(k) * 2); VY.push(Math.sin(k) * 2); R.push(.45); E.push((i * .6180339 + .33) % 1); BO.push(false); }
    D.adim = function (dt) {
      var h, n = Math.max(1, Math.min(4, Math.ceil(dt * D.v / .055))), e = 0, m = 0; h = Math.min(dt, .1) / n;
      for (i = 0; i < N; i++) { if (D.oran !== null) BO[i] = E[i] < D.oran; k = BO[i] ? .68 : .45; R[i] += S.sinir(k - R[i], -dt * 1.4, dt * 1.4); }
      while (n--) {
        for (i = 0; i < N; i++) { X[i] += VX[i] * h; Y[i] += VY[i] * h; if (X[i] < 0) X[i] += L; else if (X[i] >= L) X[i] -= L; if (Y[i] < 0) Y[i] += L; else if (Y[i] >= L) Y[i] -= L; }
        for (i = 1; i < N; i++) for (j = 0; j < i; j++) {
          var dx = X[i] - X[j], dy = Y[i] - Y[j]; if (dx > L / 2) dx -= L; else if (dx < -L / 2) dx += L; if (dy > L / 2) dy -= L; else if (dy < -L / 2) dy += L;
          var q = R[i] + R[j], u = dx * dx + dy * dy; if (u >= q * q || u < 1e-12) continue;
          var l = Math.sqrt(u), nx = dx / l, ny = dy / l, a = R[i] * R[i], b = R[j] * R[j], p = a + b, o = (q - l) / p * .8; X[i] += nx * o * b; Y[i] += ny * o * b; X[j] -= nx * o * a; Y[j] -= ny * o * a;
          var vn = (VX[i] - VX[j]) * nx + (VY[i] - VY[j]) * ny; if (vn < 0) { o = 2 * vn / p; VX[i] -= o * b * nx; VY[i] -= o * b * ny; VX[j] += o * a * nx; VY[j] += o * a * ny; }
        }
      }
      for (i = 0; i < N; i++) { k = R[i] * R[i]; m += k; e += k * (VX[i] * VX[i] + VY[i] * VY[i]); } k = D.v / Math.sqrt(e / m); k = 1 + (k - 1) * .2; for (i = 0; i < N; i++) { VX[i] *= k; VY[i] *= k; }
    };
    // yeri(a, b): merceğin ortasından a, b birim ötedeki boya oranı. Mercek dururken tanecik kimliğini korur, itile itile dağılır
    D.ata = function (kx, ky, birim, yeri, pay) { var s = 0, t = 0; for (i = 0; i < N; i++) { var a = (((X[i] - kx) % L) + 1.5 * L) % L - L / 2, b = (((Y[i] - ky) % L) + 1.5 * L) % L - L / 2; if (pay === undefined || rnd() < pay) BO[i] = E[i] < yeri(a, b); if (a * a + b * b < birim * birim) { t++; if (BO[i]) s++; } } D.boyali = s / Math.max(1, t); };
    D.ciz = function (g, x, y, r, birim, kx, ky) {               // birim: yarıçapa kaç birim sığsın
      var s = r / birim, w = Math.max(1.6, s * .085), t; g.fillStyle = '#F4FBFD'; g.fillRect(x - r, y - r, 2 * r, 2 * r);
      for (t = 0; t < 2; t++) for (i = 0; i < N; i++) { if (BO[i] !== !!t) continue; var a = (((X[i] - kx) % L) + 1.5 * L) % L - L / 2, b = (((Y[i] - ky) % L) + 1.5 * L) % L - L / 2, q = R[i]; if (Math.hypot(a, b) > birim + q) continue; S.daire(g, x + a * s, y + b * s, q * s, t ? BOYA : TANE, INK, w); }
    };
    return D;
  }
  function oranla(c) { return .42 * (1 - Math.exp(-c * 3)); }

  /* ---- 3. adım: suyun sıcaklığı boyayı ne kadar hızlandırır? Suyun ölçülmüş akmazlığından ---- */
  function derece(k) { return 5 + 80 * k; }
  function cabuk(k) { var T = derece(k) + 273.15, n = function (t) { return 2.414e-5 * Math.pow(10, 247.8 / (t - 140)); }; return T / 293.15 * n(293.15) / n(T); }

  /* ---- 4. adım: oda, kolonya, havada seyrek tanecikler ---- */
  var ODA = null;
  function odaKur() {
    var w = S.dik ? 9.6 : 14, h = S.dik ? 10.4 : 10, NH = S.dik ? 34 : 46, NK = 20, o = { w: w, h: h, NH: NH, NK: NK, dik: S.dik, cik: 0, var_: [], acik: false, kt: 0, geldi: 0, mutlu: 0 };
    o.s = S.tanecik({ n: NH + NK, w: w, h: h, r: function (i) { return i < NH ? .17 : .27; }, v: 4.4, tohum: 23, r0: .17 }); for (var i = 0; i < NK; i++) o.var_.push(false); return o;
  }
  function odaYurut(o, dt) {
    if (o.acik) { o.kt += dt; while (o.cik < o.NK && o.kt > .15 + o.cik * .075) { var i = o.NH + o.cik, a = -Math.PI / 2 + (Math.random() - .5) * 2.4, v = 3.6 + Math.random() * 1.6; o.s.X[i] = G.agiz[0]; o.s.Y[i] = G.agiz[1] - .2; o.s.VX[i] = Math.cos(a) * v; o.s.VY[i] = Math.sin(a) * v; o.var_[o.cik++] = true; } }
    o.s.adim(Math.min(dt, .1));
    for (var k = 0; k < o.cik; k++) { var q = o.NH + k; if (o.s.X[q] > G.burun[0] - .75 && Math.abs(o.s.Y[q] - G.burun[1]) < .95 && o.s.X[q] < G.burun[0] + .5) { if (o.var_[k] === true) { o.var_[k] = 2; o.geldi++; } } }
    if (o.geldi) o.mutlu = Math.min(1, o.mutlu + dt * 3);
  }
  function odaCiz(g, dt) {
    var o = ODA, u = G.u, X0 = G.ox, Y0 = G.oy, W = o.w * u, H = o.h * u, k = Math.max(5, u * .13), i;
    odaYurut(o, dt); g.fillStyle = '#E9F7F4'; g.fillRect(X0, Y0, W, H); g.fillStyle = '#A9D9D1'; g.fillRect(X0, Y0 + H - u * .55, W, u * .55);
    // pencere
    var px = X0 + W * .5, py = Y0 + H * .3, pw = u * 2.5, ph = u * 2.9; g.fillStyle = '#BFE3F0'; g.fillRect(px - pw / 2, py - ph / 2, pw, ph); g.strokeStyle = '#7FB6B8'; g.lineWidth = k * .8; g.strokeRect(px - pw / 2, py - ph / 2, pw, ph); g.beginPath(); g.moveTo(px, py - ph / 2); g.lineTo(px, py + ph / 2); g.moveTo(px - pw / 2, py); g.lineTo(px + pw / 2, py); g.stroke();
    for (i = 0; i < o.NH; i++) S.daire(g, X0 + o.s.X[i] * u, Y0 + o.s.Y[i] * u, o.s.R[i] * u, '#FFFFFF', '#7FB6B8', Math.max(1.6, u * .05));
    // sehpa ve kolonya
    var sx = G.sx, sy = G.sy, zem = Y0 + H - u * .3, w = Math.max(3.4, u * .085); g.strokeStyle = INK; g.lineCap = g.lineJoin = 'round'; [[-1, -1.15], [1, 1.15]].forEach(function (b) { g.lineWidth = w * 2.4; g.beginPath(); g.moveTo(sx + b[0] * u * .75, sy); g.lineTo(sx + b[1] * u * .75, zem); g.stroke(); }); S.kart(g, sx - u * 1.3, sy, u * 2.6, u * .3, u * .12, '#B98A56', INK, w);
    var bw = u * .82, bh = u * 1.75, by = sy - bh; S.kart(g, sx - bw, by, bw * 2, bh, u * .26, '#FFFFFF', INK, w); g.save(); S.kartYolu(g, sx - bw, by, bw * 2, bh, u * .26); g.clip(); g.fillStyle = KOLONYA; g.fillRect(sx - bw, by + bh * (o.acik ? .3 : .22), bw * 2, bh); g.restore(); S.kartYolu(g, sx - bw, by, bw * 2, bh, u * .26); g.strokeStyle = INK; g.lineWidth = w; g.stroke();
    S.oval(g, sx, by + bh * .6, u * .42, u * .33, -.35, '#FFF3B8', INK, w * .8); g.fillStyle = '#5E9E4E'; g.beginPath(); g.ellipse(sx + u * .4, by + bh * .38, u * .26, u * .13, -.6, 0, 7); g.fill(); g.lineWidth = w * .7; g.stroke();
    S.kart(g, sx - u * .26, by - u * .36, u * .52, u * .38, u * .05, '#FFFFFF', INK, w);
    var kk = o.acik ? Math.min(1, o.kt * 2.6) : 0, kx = sx + kk * u * 1.05, ky = by - u * .36 - Math.sin(Math.PI * Math.min(1, kk)) * u * .9 + kk * (bh + u * .36 - u * .27); g.save(); g.translate(kx, ky); g.rotate(kk * 6.283); S.kart(g, -u * .36, -u * .5, u * .72, u * .54, u * .1, dugmecik && dugmecik.acik ? TUT : SONUK, INK, w); g.restore();
    // kokuyu alan çocuk
    var ma = o.mutlu > .5, hr = G.cb * .135, hy = zem - .87 * G.cb; S.cocuk(g, G.cx, zem, G.cb, { yon: -1, tip: 'topuz', ust: '#5B63C7', agiz: ma ? 1.2 : 0, bak: [ma ? 0 : .5, 0], el: [[-.2, .42], [.2, .42]] });
    g.strokeStyle = INK; g.lineWidth = Math.max(2, hr * .12); g.beginPath(); g.arc(G.cx - hr * (ma ? 0 : .08), hy + hr * .24, hr * .15, .1, Math.PI - .1); g.stroke(); if (ma) [-.36, .36].forEach(function (d) { S.daire(g, G.cx + d * hr, hy + hr * .12, hr * .19, '#E9B48C'); g.beginPath(); g.arc(G.cx + d * hr, hy + hr * .2, hr * .17, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); });
    for (i = 0; i < o.cik; i++) { var q = o.NH + i; S.daire(g, X0 + o.s.X[q] * u, Y0 + o.s.Y[q] * u, o.s.R[q] * u, KOLONYA, INK, Math.max(1.8, u * .06)); }
    g.strokeStyle = INK; g.lineWidth = k * 1.3; g.lineJoin = 'round'; g.strokeRect(X0, Y0, W, H);
  }

  /* ---- 5. adım: çay ---- */
  function cayCiz(g) {
    masaCiz(g, G.masa); var u = G.cu, X = G.cayx, Y = G.masa, w = Math.max(3.4, u * .045), t = S.az ? 1.3 : S.t;
    var buhar = function (x, y, b, f) { g.strokeStyle = '#FFFFFF'; g.globalAlpha = .9; g.lineWidth = w * 1.9; g.lineCap = 'round'; g.beginPath(); for (var i = 0; i <= 18; i++) { var q = i / 18; g[i ? 'lineTo' : 'moveTo'](x + Math.sin(q * 6.5 - t * 2.1 + f) * b * .11 * (.35 + q), y - q * b); } g.stroke(); g.globalAlpha = 1; };
    g.lineJoin = g.lineCap = 'round';
    // ocak, çaydanlık (altta su, üstte demlik)
    var oy = Y - u * .1; S.kart(g, X - u * .95, oy - u * .1, u * 1.9, u * .2, u * .06, INK); [-.5, -.17, .17, .5].forEach(function (d, i) { S.alev(g, X + d * u, oy - u * .08, u * .24); });
    [-.72, .72].forEach(function (d) { g.strokeStyle = INK; g.lineWidth = w * 2; g.beginPath(); g.moveTo(X + d * u, oy); g.lineTo(X + d * u, oy - u * .4); g.stroke(); }); g.beginPath(); g.moveTo(X - u * .84, oy - u * .42); g.lineTo(X + u * .84, oy - u * .42); g.stroke();
    var ay = oy - u * .46;
    g.beginPath(); g.moveTo(X + u * .6, ay - u * .82); g.bezierCurveTo(X + u * 1.28, ay - u * .98, X + u * 1.3, ay - u * .2, X + u * .72, ay - u * .2); g.strokeStyle = INK; g.lineWidth = w * 4.2; g.stroke();
    g.beginPath(); g.moveTo(X - u * .64, ay - u * .44); g.quadraticCurveTo(X - u * 1.02, ay - u * .52, X - u * 1.16, ay - u * .98); g.lineTo(X - u * .98, ay - u * 1.0); g.quadraticCurveTo(X - u * .86, ay - u * .74, X - u * .6, ay - u * .72); g.closePath(); g.fillStyle = '#D6DEE6'; g.fill(); g.lineWidth = w; g.stroke();
    g.beginPath(); g.moveTo(X - u * .62, ay); g.quadraticCurveTo(X - u * .86, ay - u * .42, X - u * .52, ay - u * .98); g.lineTo(X + u * .52, ay - u * .98); g.quadraticCurveTo(X + u * .86, ay - u * .42, X + u * .62, ay); g.closePath(); g.fillStyle = '#E8EDF2'; g.fill(); g.lineWidth = w; g.stroke();
    var by = ay - u * 1.0;
    g.beginPath(); g.moveTo(X + u * .4, by - u * .62); g.bezierCurveTo(X + u * .92, by - u * .72, X + u * .92, by - u * .14, X + u * .46, by - u * .14); g.lineWidth = w * 3.4; g.stroke();
    g.beginPath(); g.moveTo(X - u * .44, by - u * .3); g.quadraticCurveTo(X - u * .72, by - u * .36, X - u * .84, by - u * .68); g.lineTo(X - u * .7, by - u * .7); g.quadraticCurveTo(X - u * .6, by - u * .52, X - u * .4, by - u * .5); g.closePath(); g.fillStyle = BEYAZ; g.fill(); g.lineWidth = w; g.stroke();
    g.beginPath(); g.moveTo(X - u * .4, by); g.quadraticCurveTo(X - u * .66, by - u * .34, X - u * .36, by - u * .72); g.lineTo(X + u * .36, by - u * .72); g.quadraticCurveTo(X + u * .66, by - u * .34, X + u * .4, by); g.closePath(); g.fillStyle = BEYAZ; g.fill(); g.save(); g.clip(); g.fillStyle = BOYA; g.fillRect(X - u, by - u * .3, u * 2, u * .11); g.restore(); g.stroke();
    g.beginPath(); g.moveTo(X - u * .42, by - u * .73); g.quadraticCurveTo(X, by - u * .98, X + u * .42, by - u * .73); g.closePath(); g.fillStyle = BEYAZ; g.fill(); g.stroke(); S.daire(g, X, by - u * .94, u * .08, INK);
    buhar(X - u * .82, by - u * .82, u * .55, 0);
    // ince belli bardak
    var bx = G.bx, B0 = Y - u * .02, s = G.bs; S.oval(g, bx, B0, s * .62, s * .1, 0, BEYAZ, INK, w); S.oval(g, bx, B0 - s * .02, s * .3, s * .045, 0, '#E3EBEE');
    var cam = function () { g.beginPath(); g.moveTo(bx - s * .36, B0 - s * 1.24); g.bezierCurveTo(bx - s * .34, B0 - s * .92, bx - s * .17, B0 - s * .82, bx - s * .2, B0 - s * .62); g.bezierCurveTo(bx - s * .24, B0 - s * .42, bx - s * .4, B0 - s * .12, bx - s * .22, B0 - s * .04); g.lineTo(bx + s * .22, B0 - s * .04); g.bezierCurveTo(bx + s * .4, B0 - s * .12, bx + s * .24, B0 - s * .42, bx + s * .2, B0 - s * .62); g.bezierCurveTo(bx + s * .17, B0 - s * .82, bx + s * .34, B0 - s * .92, bx + s * .36, B0 - s * 1.24); };
    cam(); g.closePath(); g.fillStyle = 'rgba(255,255,255,.72)'; g.fill(); g.save(); g.clip(); g.fillStyle = '#9C2A17'; g.fillRect(bx - s, B0 - s * 1.06, s * 2, s * 1.1); g.fillStyle = '#C24A2C'; g.fillRect(bx - s, B0 - s * 1.06, s * 2, s * .07); g.restore(); cam(); g.strokeStyle = INK; g.lineWidth = w; g.stroke();
    g.strokeStyle = BEYAZ; g.globalAlpha = .7; g.lineWidth = w * 1.2; g.beginPath(); g.moveTo(bx - s * .24, B0 - s * .3); g.quadraticCurveTo(bx - s * .3, B0 - s * .2, bx - s * .24, B0 - s * .13); g.stroke(); g.globalAlpha = 1; buhar(bx - s * .12, B0 - s * 1.32, s * .5, 2); buhar(bx + s * .14, B0 - s * 1.36, s * .44, 4);
  }

  function ciz(g, dt) {
    g.fillStyle = KAGIT; g.fillRect(0, 0, S.w, S.h); if (sikma > 0) sikma = Math.max(0, sikma - dt * 2.6);
    if (sahne === 'cay') { cayCiz(g); return; }
    if (sahne === 'oda') { odaCiz(g, dt); if (G.bak) G.bak(dt); return; }
    masaCiz(g, G.masa); direk(g);
    B.forEach(function (b, i) {
      yurut(b, dt); if (b.t >= 0 && b.hiz) saatA += dt * b.hiz * 14 / B.length;
      if (b.damla) { damlaYolu(g, b.x + b.w * (b.kay || .012), b.damla.y, b.w * .036); g.fillStyle = BOYA; g.fill(); g.strokeStyle = INK; g.lineWidth = Math.max(2.4, b.w * .009); g.stroke(); }
      bardakCiz(g, b); damlalik(g, b.x + b.w * (b.kay || .012), b.uc, b.db, Math.sin(sikma * Math.PI), dugmecik && dugmecik.acik, !b.damla && b.t < 0);
    });
    if (sahne === 'cift') ciftCiz(g, dt);
    if (sahne === 'tek' && G.saat && !B[0].dur && B[0].t > 1.7) saat(g, G.saat[0], G.saat[1], G.saat[2], saatA);
    if (buyu) { bakis(B[0].dur ? 0 : dt * 1.4); DB.adim(dt); buyu.ciz(g); }
    if (G.bak) G.bak(dt);
  }
  var bx0 = 0, by0 = 0;
  function bakis(pay) { var b = B[0], x = buyu.x, y = buyu.y, k = b.w * (S.dik ? .3 : .285) / 4.7, oyn = Math.hypot(x - bx0, y - by0) > .5 || b.t < 2.4; bx0 = x; by0 = y; DB.durgun = !oyn; DB.oran = null; DB.ata(-x / b.w * 9, -y / b.w * 9, 4.7, function (p, q) { var X = x + p * k, Y = y + q * k; return Y < suUst(b) ? 0 : oranla(yerdeki(X, Y)); }, oyn ? undefined : pay); }
  function yerdeki(x, y) { var b = B[0], k = kalin(b); return b.su.oku((x - b.x + b.w / 2 - k / 2) / (b.w - k), (y - suUst(b)) / (b.w - k)); }
  function ciftCiz(g, dt) {
    var p = G.ray, r = 16 * S.sinir(S.b, .85, 1.3), n = 3, w = Math.max(4, B[0].w * .024);
    B.forEach(function (b, i) {
      g.strokeStyle = INK; g.lineCap = 'round'; g.lineWidth = w * 1.5; g.beginPath(); g.moveTo(b.x - b.w * .56, b.y + w); g.lineTo(b.x + b.w * .56, b.y + w); [-.48, .48].forEach(function (d) { g.moveTo(b.x + d * b.w, b.y + w); g.lineTo(b.x + d * b.w * 1.06, G.masa - 2); }); g.stroke();
      if (i) for (var a = 0; a < n; a++) { var X0 = b.x + (a - 1) * b.w * .26, o = G.masa - b.y; if (sicak > K0 + .05) S.alev(g, X0, G.masa - 3, o * .66 * (.35 + .65 * (sicak - K0) / (1 - K0))); else if (sicak < K0 - .04) S.kar(g, X0, G.masa - o * .42, o * .26, INK); }
      var D = DC[i], q = b.w * .235, X = b.x + (i ? 1 : -1) * b.w * .5, Y = b.y - b.w * .3, kk = kalin(b), yan = i ? 1 - q / b.w * .5 : q / b.w * .5; D.oran = oranla(b.su.oku(yan, b.su.H - .3)); D.v = i ? 1.15 + 3.1 * sicak : 1.15 + 3.1 * K0; D.adim(dt);
      g.save(); g.beginPath(); g.arc(X, Y, q, 0, 7); g.clip(); D.ciz(g, X, Y, q, 3.1, 0, 0); g.restore(); S.daire(g, X, Y, q, null, INK, Math.max(5, q * .11));
      kronometre(g, b.x + (i ? 1 : -1) * b.w * .34, b.uc - b.db * .5, Math.max(13, b.w * .1), b.saat / (G.tam || 9), b.bitti);
    });
    if (topuz) { topuz.ciz(g); S.kar(g, p[0] - r * 2.7, p[1], r, INK); S.alev(g, p[2] + r * 2.8, p[1] + r * .95, r * 1.7); }
  }

  /* ---- yerleşim ---- */
  var TEK = Bardak(160, 144), CIFT = [Bardak(112, 100), Bardak(112, 100)], DB = Dunya(104, 11.4, 11), DC = [Dunya(58, 8.5, 5), Dunya(58, 8.5, 19)], K0 = .19, sikma = 0;
  CIFT[0].kay = .012; CIFT[1].kay = .012;
  function yerles() {
    var ust, T, b, cift = sahne === 'cift';
    G.masa = S.dik ? S.h - S.altta - (cift ? 74 : 6) : S.h - (S.kisa ? 65 : 90); ust = S.dik ? S.ust - 2 : S.kisa ? (cift ? 56 : 12) : 24; T = G.masa - ust;      // masa çizgisi iki düğme sırasının arasından geçer
    b = TEK; b.w = Math.min(T * .66, S.dik ? S.w * (tahmin ? .5 : .62) : S.w * .3); b.h = b.w * 1.1; b.x = S.dik ? S.w * (tahmin ? .66 : .5) : S.w * .715; b.y = G.masa; b.uc = b.y - b.h + b.w * .045; b.db = Math.min(b.uc - ust, b.w * .62);
    G.pan = S.dik ? [18, b.y - b.h - 4, S.sinir(T * .13, 44, 60), 1] : [b.x - b.w / 2 - 30 * S.b, G.masa, S.kisa ? 66 : 118 * S.b, -1];
    G.saat = S.dik ? [S.w - 40, b.uc - b.db * .5, 24] : [b.x + (S.kisa ? -.34 : .5) * b.w, b.uc - b.db * .62, S.kisa ? 17 : 32 * S.b];
    CIFT.forEach(function (b, i) { b.w = Math.min(T * .49, S.dik ? S.w * .345 : S.w * .19); b.h = b.w * 1.1; b.x = S.dik ? S.w * (i ? .725 : .275) : S.w * (i ? .835 : .57); b.y = G.masa - b.w * .25; b.uc = b.y - b.h + b.w * .045; b.db = Math.min(b.uc - ust, b.w * .56); });
    var u = CIFT[1], p = Math.max(56, 62 * S.b), y = S.dik ? G.masa + 40 : S.ara(G.masa, S.h, S.kisa ? .52 : .5), en = S.dik ? 72 : Math.max(u.w * .44, 60), m = S.dik ? S.w - en - 62 : u.x - (S.kisa ? 12 : 0); G.ray = [m - en, y, m + en, y];
    if (sahne === 'oda' && ODA) {
      if (ODA.dik !== S.dik) ODA = odaKur(); var X0 = S.dik ? 14 : S.w * (S.kisa ? .46 : .44), X1 = S.w - (S.dik ? 14 : S.w * .03), Y0 = S.dik ? S.ust : S.kisa ? 50 : 62, Y1 = S.h - (S.dik ? S.altta : S.kisa ? 16 : 34); G.u = Math.min((X1 - X0) / ODA.w, (Y1 - Y0) / ODA.h); G.ox = X0 + ((X1 - X0) - ODA.w * G.u) / 2; G.oy = Y0 + ((Y1 - Y0) - ODA.h * G.u) * .5;
      G.cb = G.u * ODA.h * .6; G.cx = G.ox + ODA.w * G.u - G.cb * .27; G.sx = G.ox + G.u * 1.85; G.sy = G.oy + (ODA.h - 3) * G.u; G.agiz = [1.85, ODA.h - 3 - 1.75 - .4]; var zem = ODA.h - .3; G.burun = [(G.cx - G.ox) / G.u - .135 * G.cb / G.u, zem - .87 * G.cb / G.u];
      if (dugmecik) dugmecik.duzelt();
    }
    G.cu = Math.min(T * .37, S.dik ? S.w * .24 : S.w * .135); G.cayx = S.dik ? S.w * .63 : S.w * .78; G.bs = G.cu * .86; G.bx = S.dik ? S.w * .2 : S.w * .575;
    if (buyu) buyu.duzelt(); if (topuz) topuz.duzelt(); if (dugmecik && sahne !== 'oda') dugmecik.duzelt();
  }
  function sifirla(s) { sahne = s; tahmin = null; buyu = topuz = dugmecik = null; G.bak = null; G.saat = null; saatA = 0; sikma = 0; B = s === 'tek' ? [TEK] : s === 'cift' ? CIFT : []; TEK.dur = false; TEK.D = 1; B.forEach(bosalt); if (s === 'oda') ODA = odaKur(); yerles(); }
  function sikDugme(is) { dugmecik = S.tut({ ad: 'Damlalığı sık', cap: 104, basla: is, cek: function () {}, gir: is, tus: is }); dugmecik.duzelt = function () { dugmecik.yer(TEK.x + TEK.w * TEK.kay, TEK.uc - TEK.db * .8); }; dugmecik.duzelt(); }
  function sik() { if (sikma || B[0].damla || B[0].t >= 0) return; sikma = 1; if (dugmecik) dugmecik.goster(false); S.sonra(150, function () { B.forEach(damlat); }); }
  TEK.kay = .012;

  var adimlar = [
    /* 1. Tahmin et, damlat, izle */
    { iki: 3, gir: function () {
        sifirla('tek'); var b = TEK, self = this;
        S.de('Suyu hiç karıştırmazsak bu damlaya ne olur?');
        S.secenek(['Olduğu yerde kalır', 'Dibe çöker', 'Her yere yayılır'], sec);
        function sec(i) {
          tahmin = ['yerinde kalır', 'dibe çöker', 'her yere yayılır'][i]; S.dugmeSayisi(1); var soz = false;
          S.de('Bayrakta tahminin yazıyor. Damlalığı sık.', 'Sonra hiç dokunma, yalnız izle.'); sikDugme(sik); self.ileri = function () { sik(); return true; };
          G.bak = function () {
            if (!soz && b.t > 1.6) { soz = true; S.de('Kimse dokunmuyor. Bakalım ne olacak?', 'Zamanı hızlandırdık.'); }
            if (!b.bitti) return; G.bak = null; S.sonra(350, function () { S.de(i === 2 ? 'Bildin. Kimse karıştırmadı ama boya her yere yayıldı.' : 'Kimse karıştırmadı ama boya her yere yayıldı.', 'Peki onu kim dağıttı?'); S.devam(); });
          };
        }
        this.ileri = function () { sec(2); };
      } },
    /* 2. Büyüteçle bak */
    { gir: function () {
        sifirla('tek'); var b = TEK, gordu = 0, self = this, bitti = false; b.dur = true; sikma = 1; damlat(b);
        S.de('Boyayı kim dağıttı?', 'Büyüteci boyanın kenarına götür.');
        buyu = S.buyutec({ ad: 'Büyüteç', ink: INK, r: function () { return b.w * (S.dik ? .3 : .285); }, ic: function (g, x, y, r) { DB.ciz(g, x, y, r, 4.7, -x / b.w * 9, -y / b.w * 9); }, sinir: function () { return [b.x - b.w * .47, suUst(b) + b.w * .03, b.x + b.w * .47, b.y - b.w * .05]; } }); buyu.koy(b.x + b.w * .4, b.y - b.w * .16);
        G.bak = function (dt) { if (DB.durgun && DB.boyali > .05) gordu += dt; if (gordu > 2.4 && !bitti) tam(); };
        function tam() { bitti = true; self.ileri = null; S.de('Su tanecikleri hiç durmuyor. Boyayı her yandan itip dağıtıyorlar.', 'Bu yüzden boya kendi kendine yayılıyor.'); b.t = 1.75; b.dur = false; b.D = .6; S.devam(); }
        this.ileri = function () { if (!bitti) { var x = buyu.x, y = buyu.y, h = kenar(); S.yuru(0, 1, 1300, function (k) { buyu.koy(S.ara(x, h[0], k), S.ara(y, h[1], k)); }); } return true; };
        function kenar() { var y = suUst(b) + b.w * .42; for (var k = 0; k < 40; k++) { var x = b.x + b.w * (.42 - k * .01); if (yerdeki(x, y) > .3) return [x, y]; } return [b.x + b.w * .12, y]; }
      } },
    /* 3. Görev: sağdaki daha çabuk yayılsın */
    { gir: function () {
        sifirla('cift'); sicak = K0; var self = this, bitti = false, kos = false;
        S.de('Sağdaki bardakta boya daha çabuk yayılsın.', 'Suyunun sıcaklığını ayarla.');
        topuz = S.topuz({ ad: 'Sağdaki suyun sıcaklığı', k: K0, yer: function () { return G.ray; }, ink: INK, ray: '#4E8F8C', sonuk: '#4E8F8C', deg: function (k) { sicak = k; if (!kos) S.dugme(Math.abs(k - K0) > .1 ? 'Damlat' : null, at); } });
        function hazir() { kos = false; CIFT.forEach(bosalt); topuz.tut.goster(true); topuz.koy(K0); S.de('Sağdaki bardakta boya daha çabuk yayılsın.', 'Suyunun sıcaklığını ayarla.'); S.dugme(null); self.ileri = isit; }
        function at() {
          if (kos) return; kos = true; S.dugme(null); topuz.tut.goster(false); var d = cabuk(sicak), o = 1.55 / Math.max(1, d); CIFT[0].D = o; CIFT[1].D = o * d; G.tam = 5.2; sik(); self.ileri = function () { return true; };
          G.bak = function () {
            if (!CIFT[0].bitti && !CIFT[1].bitti) return; G.bak = null; var iyi = CIFT[1].bitti; self.ileri = null;
            S.sonra(450, function () { if (iyi) { bitti = true; S.de('Sıcak suda tanecikler daha hızlı: Boya daha çabuk yayıldı.', 'Soldaki hâlâ yayılıyor.'); S.devam(); } else { S.de('Soğuk suda tanecikler yavaş: Boya geç kaldı.', 'Bir de ısıtmayı dene.'); S.dugme('Yeniden', hazir); } });
          };
        }
        function isit() { if (!kos && !bitti) S.yuru(topuz.k, .96, 1000, topuz.koy); return true; }
        this.ileri = isit;
      } },
    /* 4. Adını koy: havada da öyle */
    { gir: function () {
        sifirla('oda'); var self = this, bitti = false, o = ODA;
        S.de('Kapağı aç. Kokuyu uzaktaki çocuk nasıl alır?', 'Beyaz yuvarlaklar havanın tanecikleri.');
        dugmecik = S.tut({ ad: 'Kolonyanın kapağını aç', cap: 92, basla: ac, cek: function () {}, gir: ac, tus: ac }); dugmecik.duzelt = function () { dugmecik.yer(G.sx, G.sy - G.u * 2.35); }; dugmecik.duzelt();
        function ac() { if (ODA.acik) return; ODA.acik = true; dugmecik.goster(false); self.ileri = function () { return true; }; }
        G.bak = function () { if (ODA.geldi < 2 && !(ODA.geldi && ODA.kt > 5)) return; if (bitti) return; bitti = true; G.bak = null; self.ileri = null; S.sonra(500, function () { S.de('Kolonyanın tanecikleri uçuşup burna vardı.', 'Bütün maddeler, durmadan hareket eden taneciklerden oluşur.'); S.devam(); }); };
        this.ileri = function () { ac(); return true; };
      } },
    /* 5. Son soru */
    { son: true, gir: function () {
        sifirla('cay'); S.de('Çayı neden sıcak suyla demleriz?', 'Yanındakiyle konuş. Soğuk suda ne olurdu?');
        S.bitir({ devam: [{ ad: 'Yayılma laboratuvarı', baslik: 'PhET: Difüzyon', phet: 'https://phet.colorado.edu/sims/html/diffusion/latest/diffusion_tr.html' }] });
      } }
  ];
  S.kur({ sutun: true, kagit: KAGIT, yazi: INK, altyazi: INK, odak: INK, yerles: yerles, ciz: ciz, adimlar: adimlar });
  window.__D = { Su: Su, G: G, TEK: TEK, CIFT: CIFT, DB: DB, cabuk: cabuk, oda: function () { return ODA; }, odaKur: odaKur, odaYurut: odaYurut, yerdeki: yerdeki, buyu: function () { return buyu; }, topuz: function () { return topuz; } };
})();

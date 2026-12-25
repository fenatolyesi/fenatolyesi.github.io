// başlık: Buz neden suyun üstünde durur?
// araç
(function () {
  'use strict';
  var KAGIT = '#0F3B57', YAZI = '#F2FAFF', INK = '#07202F', TUT = '#FF7033', BEYAZ = '#FFFFFF', SU = '#2F8BBE', SU2 = '#1F6F9F', YUZEY = '#A9E1F5', BUZ = '#E6F5FC', BUZ2 = '#C5E4F1', CAM = '#D3ECF6', SARI = '#FFD25E', TANE = '#3E95CC', KAR = '#F2FAFF', TOPRAK = '#5B4A48', TOPRAK2 = '#46383A', OT = '#3F8F6B';
  var G = {}, sahne = 'sise', tahmin = null, topuz = null, lup = null, donma = 0, hedefK = 0, t0 = 0;
  var px = function (x) { return G.x + x * G.u; }, py = function (y) { return G.y - y * G.u; }, bx = function (X) { return (X - G.x) / G.u; }, by = function (Y) { return (G.y - Y) / G.u; };

  /* ---- Su: yüzey, yan yana sütunlardan oluşur. Batan cismin ittiği su iki yanındaki sütunlara eklenir. (kutuk dersindeki hesap) ---- */
  var DN = 150, hy = new Float64Array(DN), hv = new Float64Array(DN), TK = { g: 12, d: 5.2, r: .95 }, YC = 13, DER = .2, H = 1 / 240, damla = [], kabar = [], CIS = [], rnd = S.rasgele(71), ort = 0, artan = 0, esinti = 0;
  function sut(x) { return S.sinir((x / TK.g + .5) * DN - .5, 0, DN - 1); }
  function yuzey(x) { var k = sut(x), i = Math.floor(k), f = k - i; return hy[i] * (1 - f) + hy[Math.min(DN - 1, i + 1)] * f; }
  function suEkle(x, w, v) { var a = Math.round(sut(x - w / 2)), b = Math.round(sut(x + w / 2)), k = v * DN / (TK.g * (b - a + 1)); for (var i = a; i <= b; i++) hy[i] += k; }
  function dalga(h) {
    var dx = TK.g / DN, c = Math.min(24 / (dx * dx) * h, .3 / h), i, l, r;
    for (i = 0; i < DN; i++) { l = i ? i - 1 : 0; r = i < DN - 1 ? i + 1 : i; hv[i] += c * (hy[l] + hy[r] - 2 * hy[i]); }
    for (i = 0; i < DN; i++) { l = i ? i - 1 : 0; r = i < DN - 1 ? i + 1 : i; hv[i] += .03 * (hv[l] + hv[r] - 2 * hv[i]); hv[i] *= 1 - .95 * h; }
    for (i = 0; i < DN; i++) { hy[i] += hv[i] * h; if (hy[i] > TK.r + .1) { hy[i] = TK.r + .1; hv[i] = Math.min(0, hv[i]); } }
  }

  /* ---- Katı cisim: kaldırma kuvveti batan parçanın alanı kadar, o parçanın ortasından yukarı. Buzdağı bu yüzden kendi kendine döner. ---- */
  function govde(P, rho, ciz) {
    var A = 0, X = 0, Y = 0, J = 0, n = P.length; P.forEach(function (p, i) { var q = P[(i + 1) % n], k = p[0] * q[1] - q[0] * p[1]; A += k / 2; X += (p[0] + q[0]) * k / 6; Y += (p[1] + q[1]) * k / 6; }); X /= A; Y /= A;
    P = P.map(function (p) { return [p[0] - X, p[1] - Y]; }); P.forEach(function (p, i) { var q = P[(i + 1) % n]; J += (p[0] * q[1] - q[0] * p[1]) * (p[0] * p[0] + p[0] * q[0] + q[0] * q[0] + p[1] * p[1] + p[1] * q[1] + q[1] * q[1]) / 12; });
    return { P: P, A: Math.abs(A), J: Math.abs(J), rho: rho, ciz: ciz, ox: X, oy: Y, x: X, y: Y, a: 0, vx: 0, vy: 0, w: 0, sub: 0, serit: null, yas: 0, degdi: false, fren: 1 };
  }
  function dunya(c) { var C = Math.cos(c.a), N = Math.sin(c.a); return c.P.map(function (p) { return [c.x + p[0] * C - p[1] * N, c.y + p[0] * N + p[1] * C]; }); }
  function batan(W, yl) {
    var R = [], n = W.length, A = 0, X = 0, i; for (i = 0; i < n; i++) { var p = W[i], q = W[(i + 1) % n], a = p[1] <= yl, b = q[1] <= yl; if (a) R.push(p); if (a !== b) R.push([p[0] + (q[0] - p[0]) * (yl - p[1]) / (q[1] - p[1]), yl]); }
    for (i = 0; i < R.length; i++) { var s = R[i], t = R[(i + 1) % R.length], k = s[0] * t[1] - t[0] * s[1]; A += k / 2; X += (s[0] + t[0]) * k / 6; } return { A: Math.abs(A), x: Math.abs(A) > 1e-9 ? X / A : 0 };
  }
  function sicra(l, r, hiz) {
    if (S.az) return; var n = Math.min(24, Math.round(4 + hiz * (r - l) * .8)), i;
    for (i = 0; i < n; i++) { var y = i % 2 ? 1 : -1; damla.push({ x: (y < 0 ? l : r) + y * rnd() * .3, y: yuzey(y < 0 ? l : r) + .05, vx: y * (.15 + rnd() * .5) * hiz * .55, vy: (.35 + rnd() * .75) * hiz * .8, r: .05 + rnd() * .09 }); }
    for (i = 0; i < n; i++) kabar.push({ x: S.ara(l, r, rnd()), y: -.2 - rnd() * 1.6, r: .04 + rnd() * .085, f: rnd() * 9 });
  }
  function adimAt(c, h) {
    var W = dunya(c), l = 1e9, r = -1e9, i; for (i = 0; i < W.length; i++) { l = Math.min(l, W[i][0]); r = Math.max(r, W[i][0]); }
    var yl = 0, n = 7; for (i = 0; i < n; i++) yl += yuzey(S.ara(l, r, (i + .5) / n)) / n; yl = S.ara(yl, ort, .7);
    var K = batan(W, yl), f = K.A / c.A, m = c.rho * c.A + .5 * K.A, J = c.rho * c.J + .4 * c.J * f, s = Math.sqrt(c.A);
    if (!c.degdi && K.A > 0) { c.degdi = true; if (c.vy < -1.5) sicra(l, r, -c.vy); }
    if (c.canli) suSurukle(c, W, h); var dV = (K.A - c.sub) * (c.canli ? .5 : DER); c.sub = K.A; if (Math.abs(dV) > 1e-8) { suEkle(l - .3, .8, dV / 2); suEkle(r + .3, .8, dV / 2); }
    var yc = c.yc || YC; c.vy += (K.A - c.rho * c.A) * yc / m * h; c.w += K.A * yc * (K.x - c.x) / J * h; if (c.serit !== null) c.vx += (c.serit - c.x) * 3 * f * h;
    var v = Math.hypot(c.vx, c.vy), k = f * (1.55 + v / s) * c.fren * h; c.vx /= 1 + k; c.vy /= 1 + k; c.w /= 1 + f * (c.don ? c.don + .7 * Math.abs(c.w) : 1.15 + 1.4 * Math.abs(c.w)) * c.fren * h;
    if (c.son) c.w += ((c.son.a - c.a) * 9 - c.w * 4) * h; c.x += c.vx * h; c.y += c.vy * h; c.a += c.w * h; c.yas += h; var E = TK.g / 2 - .05; if (l < -E && c.vx < 0) c.vx = 0; if (r > E && c.vx > 0) c.vx = 0;
  }
  // Yüzeye yakın köşeler suyu kendi hızlarıyla sürükler; hızla girip çıkan köşe damla sıçratır
  function suSurukle(c, W, h) {
    var D = c.dis || (c.dis = []), n = W.length; c.bek = (c.bek || 0) - h;
    for (var i = 0; i < n; i++) {
      var p = W[i], q = W[(i + 1) % n], m = Math.max(1, Math.min(6, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / .35))), j;
      for (j = 0; j < m; j++) { var x = p[0] + (q[0] - p[0]) * j / m, y = p[1] + (q[1] - p[1]) * j / m, z = Math.abs(y - yuzey(x)); if (z > .9 || Math.abs(x) > TK.g / 2) continue; var k = Math.round(sut(x)), v = S.sinir(c.vy + c.w * (x - c.x), -4, 4); hv[k] += (v * .9 - hv[k]) * Math.min(.5, 7 * h * (1 - z / .9)); }
      var hiz = c.vy + c.w * (p[0] - c.x), dis = p[1] > yuzey(p[0]); if (D[i] !== undefined && D[i] !== dis && Math.abs(hiz) > .9 && c.bek <= 0 && !S.az) { c.bek = .05; for (j = 0; j < 5; j++) damla.push({ x: p[0] + (rnd() - .5) * .3, y: yuzey(p[0]) + .05, vx: (rnd() - .5) * 2.6 + (p[0] > c.x ? .8 : -.8), vy: 1.6 + rnd() * 1.6 * Math.min(2, Math.abs(hiz)), r: .05 + rnd() * .08 }); if (!dis) for (j = 0; j < 4; j++) kabar.push({ x: p[0] + (rnd() - .5) * .8, y: -.2 - rnd() * .9, r: .04 + rnd() * .07, f: rnd() * 9 }); } D[i] = dis;
    }
  }
  function suIle(dt) {
    artan = Math.min(artan + dt, .2); while (artan > H) { artan -= H; ort = 0; for (var i = 0; i < DN; i++) ort += hy[i] / DN; for (i = 0; i < CIS.length; i++) adimAt(CIS[i], H); dalga(H); if (sahne === 'deniz') for (i = 0; i < DN; i++) hy[i] -= ort * .6 * H; }
    esinti -= dt; if (esinti < 0 && !S.az) { esinti = .45 + rnd() * .7; var x = (rnd() - .5) * TK.g * .9, v = (rnd() < .5 ? -1 : 1) * G.esinti; suEkle(x, 1.5, v); suEkle(x + (x > 0 ? -2 : 2), 1.5, -v); }
    damla = damla.filter(function (d) { d.vy -= YC * dt; d.x += d.vx * dt; d.y += d.vy * dt; if (d.vy < 0 && Math.abs(d.x) < TK.g / 2 && d.y < yuzey(d.x)) { hv[Math.round(sut(d.x))] -= d.r * 3; return false; } return d.y > -20; });
    kabar = kabar.filter(function (b) { b.y += (1 + b.r * 14) * dt; b.f += dt * 7; return b.y < yuzey(b.x) - b.r; });
  }
  function suKur(t) { TK = t; hy.fill(0); hv.fill(0); CIS = []; damla = []; kabar = []; artan = 0; rnd = S.rasgele(71); G.esinti = .02; }
  function icinde(W, x, y) { var ic = false; for (var i = 0, j = W.length - 1; i < W.length; j = i++) if ((W[i][1] > y) !== (W[j][1] > y) && x < (W[j][0] - W[i][0]) * (y - W[i][1]) / (W[j][1] - W[i][1]) + W[i][0]) ic = !ic; return ic; }

  /* ---- 1. adım: şişe. Donan suyun alanı yüzde 9 büyür, fazlası dar boğazda yükselir ---- */
  var SB = 2.9, SO = 1.05, YG = 4.5, YO = 5.8, YA = 7.5, ISARET = 6.75, SALAN = 2 * SB * YG + (SB + SO) * (YO - YG) + 2 * SO * (ISARET - YO);
  function siseEn(y) { return y < .5 ? SB - .5 + Math.sqrt(Math.max(0, .25 - (.5 - y) * (.5 - y))) : y < YG ? SB : y < YO ? S.ara(SB, SO, S.yumusak((y - YG) / (YO - YG))) : SO; }
  function siseYol(g, a, b) { g.beginPath(); var i, n = 70, y, yn = function (i) { var k = i / n; return a < .5 ? (k < .25 ? S.ara(a, .5, Math.pow(k / .25, 2)) : S.ara(.5, Math.max(.5, b), (k - .25) / .75)) : S.ara(a, b, k); }; if (b <= .5) yn = function (i) { return S.ara(a, b, i / n); }; for (i = 0; i <= n; i++) { y = yn(i); g[i ? 'lineTo' : 'moveTo'](G.sx - siseEn(y) * G.u, G.sy - y * G.u); } for (i = n; i >= 0; i--) { y = yn(i); g.lineTo(G.sx + siseEn(y) * G.u, G.sy - y * G.u); } }
  function alanUstu(d) { var y = ISARET, A = 0, h = .04; while (A < d && y > 0) { A += 2 * siseEn(y) * h; y -= h; } return y; }
  function siseSahne(g, dt) {
    var hiz = S.sinir((hedefK - .5) * 2.2, -1, 1); donma = S.sinir(donma + (Math.abs(hiz) < .12 ? 0 : hiz) * dt * .42, 0, 1);
    var u = G.u, X = G.sx, Y = G.sy, top = ISARET + SALAN * .09 * donma / (2 * SO), sinir = donma > .995 ? 0 : alanUstu(SALAN * donma), w = Math.max(4, u * .09), soguk = S.sinir((hedefK - .35) / .5, 0, 1);
    karYagdir(g, dt, soguk, S.h); g.fillStyle = S.karis('#2B5A4B', '#DDF0F8', S.yumusak(G.beyaz)); G.beyaz += (soguk - G.beyaz) * Math.min(1, dt * .9); g.fillRect(0, Y + u * .02, S.w, S.h); g.fillStyle = INK; g.globalAlpha = .28; g.beginPath(); g.ellipse(X, Y + u * .14, SB * 1.25 * u, u * .24, 0, 0, 7); g.fill(); g.globalAlpha = 1;
    if (tahmin) S.pankart(g, X - (SB + (S.dik ? .3 : 1.1)) * u, Y + u * .2, G.pan, tahmin, INK, -1);
    var yan = [], i, y; for (i = 0; i <= 40; i++) yan.push(S.ara(YA, .5, i / 40)); for (i = 1; i <= 16; i++) yan.push(.5 * Math.pow(1 - i / 16, 2));
    g.beginPath(); yan.forEach(function (y, i) { g[i ? 'lineTo' : 'moveTo'](X - siseEn(y) * u, Y - y * u); }); yan.slice().reverse().forEach(function (y) { g.lineTo(X + siseEn(y) * u, Y - y * u); }); g.strokeStyle = CAM; g.lineWidth = w * 2; g.lineJoin = 'round'; g.lineCap = 'butt'; g.stroke();   // camın yalnız dış yarısı görünür
    siseYol(g, 0, YA); g.closePath(); g.fillStyle = KAGIT; g.fill(); g.fillStyle = 'rgba(211,236,246,.14)'; g.fill();
    if (sinir > .02) { siseYol(g, 0, sinir); g.closePath(); g.fillStyle = SU; g.fill(); }
    if (donma > .004) { g.save(); siseYol(g, sinir, Math.min(top, YA)); g.closePath(); g.fillStyle = BUZ; g.fill(); if (top > YA) { g.fillRect(X - SO * u, Y - top * u, 2 * SO * u, (top - YA) * u + 2); } g.clip(); g.strokeStyle = BUZ2; g.lineWidth = Math.max(3, u * .1); g.lineCap = g.lineJoin = 'round'; [[-2.2, 4.2, -1.5, 3.4, -1.9, 2.6], [1.2, 4.9, 1.9, 3.9, 1.4, 3], [-.3, 5.9, .3, 5.1, -.1, 4.2], [-1.2, 1.9, -.4, 1.2, -.9, .5], [.8, 2.2, 1.7, 1.5, 1.4, .7]].forEach(function (c) { g.beginPath(); g.moveTo(X + c[0] * u, Y - c[1] * u); g.lineTo(X + c[2] * u, Y - c[3] * u); g.lineTo(X + c[4] * u, Y - c[5] * u); g.stroke(); }); g.restore(); }
    g.lineCap = 'round'; if (donma > .004 && sinir > .02) { var e = siseEn(sinir); g.strokeStyle = YUZEY; g.lineWidth = Math.max(3, u * .07); g.beginPath(); g.moveTo(X - e * u, Y - sinir * u); g.lineTo(X + e * u, Y - sinir * u); g.stroke(); }
    if (donma < .004) { g.strokeStyle = YUZEY; g.lineWidth = Math.max(3, u * .07); g.beginPath(); g.moveTo(X - SO * u, Y - ISARET * u); g.lineTo(X + SO * u, Y - ISARET * u); g.stroke(); }
    g.strokeStyle = CAM; g.lineWidth = w * 2.3; g.beginPath(); g.moveTo(X - SO * u - w * .6, Y - YA * u); g.lineTo(X - SO * u - w * .6, Y - (YA - .28) * u); g.moveTo(X + SO * u + w * .6, Y - YA * u); g.lineTo(X + SO * u + w * .6, Y - (YA - .28) * u); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = Math.max(3.5, u * .11); g.beginPath(); g.moveTo(X - (SB - .42) * u, Y - 4 * u); g.lineTo(X - (SB - .42) * u, Y - 2.3 * u); g.moveTo(X - (SB - .42) * u, Y - 1.8 * u); g.lineTo(X - (SB - .42) * u, Y - 1.5 * u); g.stroke();
    // sarı işaret ve kapak
    var k = Math.max(top, YA) + .02; g.strokeStyle = INK; g.lineWidth = Math.max(9, u * .2); g.lineCap = 'butt'; g.beginPath(); g.moveTo(X - (SO + .22) * u, Y - ISARET * u); g.lineTo(X + (SO + .22) * u, Y - ISARET * u); g.stroke(); g.strokeStyle = SARI; g.lineWidth = Math.max(4.5, u * .1); g.beginPath(); g.moveTo(X - (SO + .18) * u, Y - ISARET * u); g.lineTo(X + (SO + .18) * u, Y - ISARET * u); g.stroke();
    S.sekil(g, [[X - (SO + .2) * u, Y - k * u], [X + (SO + .2) * u, Y - k * u], [X + (SO - .05) * u, Y - (k + .36) * u], [X - (SO - .05) * u, Y - (k + .36) * u]], '#E86A92', INK, Math.max(3, u * .07));
    if (topuz) topuzCiz(g);
  }
  function topuzCiz(g) { var p = G.ray(), r = 17 * Math.max(.85, S.b); topuz.ciz(g); S.gunes(g, p[0] - r * 2.9, p[1], r * .66); S.daire(g, p[2] + r * 2.9, p[1], r * 1.3, INK); S.kar(g, p[2] + r * 2.9, p[1], r * .86, KAR); }
  var KARLAR = (function () { var r = S.rasgele(33), L = []; for (var i = 0; i < 90; i++) L.push([r(), r(), 1.8 + r() * 2.6, r() * 7, .6 + r() * .6]); return L; })(), karT = 0;
  function karYagdir(g, dt, k, alt) { if (!S.az) karT += dt * .11; KARLAR.forEach(function (n, i) { if (i >= 90 * k) return; var y = (n[1] + karT * n[4]) % 1, x = (n[0] + Math.sin(karT * 14 + n[3]) * .006) * S.w; if (S.dik ? y * alt < S.ust - 6 : x < S.w * .43 && y * alt < S.h * .36) return; S.daire(g, x, y * alt, n[2] * Math.max(.8, S.b), 'rgba(242,250,255,.75)'); }); }

  /* ---- 2. adım: suda ve buzda tanecikler. Uzunluk birimi büyütecin yarıçapı; pencerede suda ortalama 48, buzda 44 tanecik (gerçek oran). ---- */
  var NS = 138, KU = 3, XS = [], YS = [], VXS = [], VYS = [], SG = .212, AB = Math.sqrt(4 / (3 * Math.sqrt(3)) * Math.PI / 44), TR = .091;
  (function () { var r = S.rasgele(4), k = Math.ceil(Math.sqrt(NS)); for (var i = 0; i < NS; i++) { XS.push(((i % k) + .5 + (r() - .5) * .3) / k * KU); YS.push((Math.floor(i / k) + .5 + (r() - .5) * .3) / k * KU); VXS.push((r() - .5)); VYS.push((r() - .5)); } })();
  var KOM = [], komN = 0;                                         // yakın çiftler listesi, 8 adımda bir yenilenir
  function akis(dt) {                                             // periyodik kutuda birbirini iten diskler, sabit sıcaklıkta
    var n = Math.min(4, Math.max(1, Math.round(dt / .008))), h = Math.min(.01, dt / n), i, j, c = Math.exp(-2.2 * h), b = Math.sqrt((1 - c * c)) * .36; if (S.az) n = 1;
    while (n--) {
      var dx, dy, m; if (komN-- <= 0) { komN = 7; KOM.length = 0; for (i = 0; i < NS; i++) for (j = 0; j < i; j++) { dx = XS[i] - XS[j]; dy = YS[i] - YS[j]; dx -= KU * Math.round(dx / KU); dy -= KU * Math.round(dy / KU); if (dx * dx + dy * dy < .1) KOM.push(i, j); } }
      for (m = 0; m < KOM.length; m += 2) { i = KOM[m]; j = KOM[m + 1]; dx = XS[i] - XS[j]; dy = YS[i] - YS[j]; dx -= KU * Math.round(dx / KU); dy -= KU * Math.round(dy / KU); var d2 = dx * dx + dy * dy; if (d2 > SG * SG) continue; var d = Math.sqrt(d2) || 1e-6, F = 700 * (SG - d) * h / d; VXS[i] += F * dx; VYS[i] += F * dy; VXS[j] -= F * dx; VYS[j] -= F * dy; }
      for (i = 0; i < NS; i++) { var u = Math.sqrt(-2 * Math.log(Math.random() + 1e-12)), a = 6.2831853 * Math.random(); VXS[i] = VXS[i] * c + b * u * Math.cos(a); VYS[i] = VYS[i] * c + b * u * Math.sin(a); XS[i] = (XS[i] + VXS[i] * h + KU) % KU; YS[i] = (YS[i] + VYS[i] * h + KU) % KU; }
    }
  }
  function pencere(g, x, y, r) {
    var W = dunya(CIS[0]), buzda = function (X, Y) { return icinde(W, bx(X), by(Y)); }, w = Math.max(1.8, r * .022), tr = TR * r, i, j, k, L = [];
    g.fillStyle = '#C4E6F4'; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.beginPath(); W.forEach(function (p, i) { g[i ? 'lineTo' : 'moveTo'](px(p[0]), py(p[1])); }); g.closePath(); g.fillStyle = '#F7FCFE'; g.fill();
    var yu = py(yuzey(bx(x))); if (yu > y - r) { g.fillStyle = '#245A78'; g.save(); g.beginPath(); g.rect(x - r, y - r, 2 * r, yu - y + r); W.forEach(function (p, i) { g[i ? 'lineTo' : 'moveTo'](px(p[0]), py(p[1])); }); g.closePath(); g.clip('evenodd'); g.fillRect(x - r, y - r, 2 * r, yu - y + r); g.restore(); }
    // buz: petek diziliş, buza bağlı, yerinde titrer
    var c = CIS[0], a = AB * r, ox = px(c.x), oy = py(c.y), t = S.az ? 0 : S.t, J0 = Math.floor((y - r - oy) / (1.5 * a)) - 2, J1 = Math.ceil((y + r - oy) / (1.5 * a)) + 1, s3 = Math.sqrt(3) * a; g.strokeStyle = '#9CCBE0'; g.lineWidth = Math.max(2.5, r * .035); g.lineCap = 'round';
    for (j = J0; j <= J1; j++) for (i = Math.floor((x - r - ox) / s3 - j / 2) - 1; i <= (x + r - ox) / s3 - j / 2 + 1; i++) { var X = ox + s3 * (i + j / 2), Y = oy + 1.5 * a * j, f = i * 2.4 + j * 5.1, tx = Math.sin(t * 9 + f) * .012 * r, ty = Math.cos(t * 10 + f * 1.7) * .012 * r, ic = buzda(X, Y), ic2 = buzda(X, Y + a); if (ic) L.push([X + tx, Y + ty]); if (ic2) L.push([X - ty, Y + a + tx]); if (ic && ic2) cizgi(g, X, Y, X, Y + a); if (ic2) [[.5, 1.5], [-.5, 1.5]].forEach(function (q) { var X2 = X + q[0] * s3, Y2 = Y + q[1] * a; if (buzda(X2, Y2)) cizgi(g, X, Y + a, X2, Y2); }); }
    // su
    var K0 = Math.floor((x - r) / (KU * r)), M0 = Math.floor((y - r) / (KU * r)); for (i = 0; i < NS; i++) for (j = K0; j <= K0 + 1; j++) for (k = M0; k <= M0 + 1; k++) { var sx = (XS[i] + j * KU) * r, sy = (YS[i] + k * KU) * r; if (Math.hypot(sx - x, sy - y) > r * 1.15 || buzda(sx, sy) || sy < py(yuzey(bx(sx))) + tr) continue; L.push([sx, sy]); }
    L.forEach(function (p) { S.daire(g, p[0], p[1], tr, TANE, INK, w); });
  }
  function cizgi(g, a, b, c, d) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }
  function neresi() {                                            // büyüteç bütünüyle suda mı, buzda mı?
    var W = dunya(CIS[0]), r = G.lr * .9, b = 0, s = 0, n = 16; for (var i = 0; i < n; i++) { var a = i / n * 6.2832, X = bx(lup.x + Math.cos(a) * r), Y = by(lup.y + Math.sin(a) * r); if (icinde(W, X, Y)) b++; else if (Y < yuzey(X) && Y > -TK.d && Math.abs(X) < TK.g / 2) s++; } var m = icinde(W, bx(lup.x), by(lup.y)); return b > n * .85 && m ? 'buz' : s > n * .8 && !m ? 'su' : '';
  }

  /* ---- buz parçalarının çizimi: düz yüzeyler ve kalın çizgi ---- */
  function buzCiz(P, seri) { return function (g, u, c) { var w = Math.max(3.5, u * .085), yol = function () { g.beginPath(); c.P.forEach(function (p, i) { g[i ? 'lineTo' : 'moveTo'](p[0] * u, -p[1] * u); }); g.closePath(); }; yol(); g.fillStyle = BUZ; g.fill(); g.save(); g.clip(); g.fillStyle = BUZ2; var b = Math.sqrt(c.A) * u; [[-.35, -.05, .16], [.12, .5, .2]].forEach(function (k) { g.beginPath(); g.moveTo(k[0] * b, -1.6 * b); g.lineTo((k[0] + k[2]) * b, -1.6 * b); g.lineTo((k[0] + k[2] - .55) * b, 1.6 * b); g.lineTo((k[0] - .55) * b, 1.6 * b); g.closePath(); g.fill(); });
    if (c.dilim) { g.globalAlpha = c.gor; g.strokeStyle = '#1F6F9F'; g.lineWidth = Math.max(2.5, u * .05); g.lineCap = 'butt'; c.dilim.forEach(function (d) { cizgi(g, d[0] * u, -d[1] * u, d[2] * u, -d[3] * u); }); g.globalAlpha = 1; }
    g.restore(); yol(); g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = 'round'; g.stroke(); }; }
  function cisCiz(g, c) { g.save(); g.translate(px(c.x), py(c.y)); g.rotate(-c.a); c.ciz(g, G.u, c); g.restore(); }
  function suCiz(g, dip, on) {                                    // on: cisimlerin önündeki ince su katı
    var u = G.u, E = TK.g / 2, q = sahne === 'deniz' ? 0 : .3 * u, D = sahne === 'deniz' ? S.h + 9 : py(-TK.d); g.beginPath(); g.moveTo(px(-E), py(hy[0])); for (var i = 0; i < DN; i++) g.lineTo(px((i + .5) / DN * TK.g - E), py(hy[i])); g.lineTo(px(E), py(hy[DN - 1])); g.lineTo(px(E), D - q); g.quadraticCurveTo(px(E), D, px(E) - q, D); g.lineTo(px(-E) + q, D); g.quadraticCurveTo(px(-E), D, px(-E), D - q); g.closePath(); g.globalAlpha = on ? .42 : 1; g.fillStyle = on ? SU2 : SU; g.fill(); g.globalAlpha = 1;
    if (on) { g.beginPath(); for (i = 0; i < DN; i++) g[i ? 'lineTo' : 'moveTo'](px((i + .5) / DN * TK.g - E), py(hy[i])); g.strokeStyle = YUZEY; g.lineWidth = Math.max(3, u * .07); g.lineJoin = 'round'; g.stroke(); kabar.forEach(function (b) { S.daire(g, px(b.x + Math.sin(b.f) * .05), py(b.y), Math.max(2, b.r * u), 'rgba(255,255,255,.5)', YUZEY, 1.6); }); damla.forEach(function (d) { S.daire(g, px(d.x), py(d.y), Math.max(2.2, d.r * u), YUZEY, INK, 1.6); }); }
  }
  function kap(g, egim) {                                         // cam kap
    var u = G.u, w = Math.max(4.5, u * .11), E = TK.g / 2, L = px(-E) - w / 2 + 1, R = px(E) + w / 2 - 1, A = py(-TK.d) + w / 2 - 1, U = py(TK.r), q = .3 * u; g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineCap = g.lineJoin = 'round'; g.lineWidth = Math.max(3, u * .085); var yk = sahne === 'bardak' ? -2.6 : -1; cizgi(g, px(-E) + .45 * u, py(yk), px(-E) + .45 * u, py(yk - 1.4)); cizgi(g, px(-E) + .85 * u, py(yk), px(-E) + .85 * u, py(yk - .6)); g.strokeStyle = CAM; g.lineWidth = w; g.beginPath(); g.moveTo(L, U); g.lineTo(L, A - q); g.quadraticCurveTo(L, A, L + q, A); g.lineTo(R - q, A); g.quadraticCurveTo(R, A, R, A - q); g.lineTo(R, U); g.stroke(); g.fillStyle = INK; g.fillRect(L - u * .5, A + w * .5, R - L + u, Math.max(8, u * .2));
  }
  function tankSahne(g, dt) {
    if (!S.az || dt) akis(Math.min(dt, .04)); g.fillStyle = 'rgba(211,236,246,.12)'; g.fillRect(px(-TK.g / 2), py(TK.r), TK.g * G.u, TK.r * G.u + 4); suCiz(g); CIS.forEach(function (c) { cisCiz(g, c); }); suCiz(g, 0, true); kap(g);
    if (lup) { lup.ciz(g); if (G.sayac) { var s = G.sayac + ' tanecik', b = Math.max(16, 21 * S.b), y = lup.y - G.lr - b * 1.25, e; if (y < (S.dik ? S.ust : 30)) y = lup.y + G.lr + b * 1.25; g.font = '400 ' + b + 'px Lexend, "Segoe UI", sans-serif'; e = g.measureText(s).width + b * 1.4; S.kart(g, lup.x - e / 2, y - b * .85, e, b * 1.7, b * .85, INK); S.yaz(g, s, lup.x, y + 1, b, 'center', YAZI); } }
  }

  /* ---- 3. adım: çizilen buzdağı ---- */
  // Çizginin dış kabuğu: şekli küçük bir resme doldurup en büyük parçanın kenarını izler. Kendini kesen, ucu açık kalan çizimde de çalışır.
  function kabuk(L) {
    var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; L.forEach(function (p) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }); var en = Math.max(x1 - x0, y1 - y0); if (en < 8) return null;
    var k = 190 / en, W = Math.ceil((x1 - x0) * k) + 12, Hh = Math.ceil((y1 - y0) * k) + 12, cv = document.createElement('canvas'), i, j, q; cv.width = W; cv.height = Hh; var c = cv.getContext('2d', { willReadFrequently: true }); c.lineJoin = 'round'; c.lineWidth = 2; c.beginPath(); L.forEach(function (p, i) { c[i ? 'lineTo' : 'moveTo']((p[0] - x0) * k + 6, (p[1] - y0) * k + 6); }); c.closePath(); c.fill('nonzero'); c.stroke();
    var d = c.getImageData(0, 0, W, Hh).data, M = new Uint8Array(W * Hh); for (i = 0; i < M.length; i++) M[i] = d[i * 4 + 3] > 110 ? 1 : 0;
    var sur = function (M, v) { var N = M.slice(); for (var y = 1; y < Hh - 1; y++) for (var x = 1; x < W - 1; x++) { var i = y * W + x; if (M[i] !== v && (M[i - 1] === v || M[i + 1] === v || M[i - W] === v || M[i + W] === v)) N[i] = v; } return N; }; for (i = 0; i < 3; i++) M = sur(M, 0); for (i = 0; i < 3; i++) M = sur(M, 1);       // saç gibi uzantılar silinir
    var E = new Int32Array(W * Hh), n = 0, enB = 0, enN = 0, ilk = 0; for (i = 0; i < M.length; i++) if (M[i] && !E[i]) { n++; var y = [i], s = 0; E[i] = n; while (y.length) { q = y.pop(); s++; [q - 1, q + 1, q - W, q + W].forEach(function (z) { if (M[z] && !E[z]) { E[z] = n; y.push(z); } }); } if (s > enB) { enB = s; enN = n; ilk = i; } }
    if (enB < 60) return null; var KO = [1, W + 1, W, W - 1, -1, -W - 1, -W, -W + 1], R = [], p = ilk, yon = 6, bas = -1; for (i = 0; i < 6000; i++) { for (j = 0; j < 8; j++) { q = (yon + 6 + j) % 8; if (E[p + KO[q]] === enN) break; } if (j === 8) return null; if (p === ilk && q === bas) break; if (bas < 0) bas = q; R.push([p % W, Math.floor(p / W)]); p += KO[q]; yon = q; }
    if (R.length < 12) return null; var m = R.length, T = R.map(function (p, i) { var X = 0, Y = 0; for (var z = -2; z <= 2; z++) { var o = R[(i + z + m) % m]; X += o[0] / 5; Y += o[1] / 5; } return [(X + .5 - 6) / k + x0, (Y + .5 - 6) / k + y0]; });
    var esik = .55 / k * 1.6, sade = function (a, b, D) { var A = T[a], B = T[b % m], dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy) || 1, e = 0, s = -1; for (var i = a + 1; i < b; i++) { var u = Math.abs((T[i][0] - A[0]) * dy - (T[i][1] - A[1]) * dx) / L; if (u > e) { e = u; s = i; } } if (e > esik) { sade(a, s, D); sade(s, b, D); } else D.push(T[a]); }, D = [], uz = 0, or = 0; for (i = 0; i < m; i++) { q = Math.hypot(T[i][0] - T[0][0], T[i][1] - T[0][1]); if (q > uz) { uz = q; or = i; } } sade(0, or, D); sade(or, m, D); return D.length > 3 ? D : null;
  }
  function dagYap(L) {                                           // L: ekrandaki noktalar. Çok küçükse null
    var K = kabuk(L); if (!K) return null; var P = K.map(function (p) { return [bx(p[0]), by(p[1])]; }), A = 0, uz = 0, i, j; for (i = 0; i < P.length; i++) { var q = P[(i + 1) % P.length]; A += (P[i][0] * q[1] - q[0] * P[i][1]) / 2; for (j = 0; j < i; j++) uz = Math.max(uz, Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1])); }
    if (Math.abs(A) < 1.5) return null; if (A < 0) P.reverse(); var c = govde(P, .9, null), k = Math.min(1, G.enUzun / uz); if (k < 1) { var x = c.x, y = c.y; c = govde(c.P.map(function (p) { return [p[0] * k, p[1] * k]; }), .9, null); c.x = x; c.y = y; } c.ciz = buzCiz(); c.canli = true; c.yc = 44; c.don = .8; c.fren = .8; c.serit = S.sinir(c.x, G.cx0 + 1.6, G.cx1 - 1.6); c.w = c.x > (G.cx0 + G.cx1) / 2 ? .32 : -.32; c.sub = batan(dunya(c), 0).A; c.degdi = c.sub > 0; return c;
  }
  function denge(c) {                                            // dalgasız suda nerede durur? Aynı hesabı hızlı ve sönümlü yürütür
    var d = { P: c.P, A: c.A, J: c.J, x: 0, y: c.y, a: c.a, vy: c.vy, w: Math.abs(c.w) > .03 ? c.w : c.w < 0 ? -.05 : .05 }, h = 1 / 90; for (var i = 0; i < 2600; i++) { var K = batan(dunya(d), 0); d.vy += (K.A - .9 * d.A) * YC / (1.35 * d.A) * h; d.w += K.A * YC * K.x / (1.25 * d.J) * h; d.vy /= 1 + 3 * h; d.w /= 1 + 1.6 * h; d.y += d.vy * h; d.a += d.w * h; if (i > 300 && Math.abs(d.w) < 1e-4 && Math.abs(d.vy) < 1e-4) break; } return d;
  }
  function dilimle(c) {                                          // yatay çizgilerle on eşit parça (cisme bağlı)
    c = Object.create(c, { a: { value: c.son.a } }); var ana = Object.getPrototypeOf(c), W = dunya(c), lo = 1e9, hi = -1e9, R = [], C = Math.cos(c.a), N = Math.sin(c.a); W.forEach(function (p) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); });
    for (var i = 1; i < 10; i++) { var a = lo, b = hi; for (var j = 0; j < 26; j++) { var m = (a + b) / 2; if (batan(W, m).A < c.A * i / 10) a = m; else b = m; } var X = []; for (j = 0; j < W.length; j++) { var p = W[j], q = W[(j + 1) % W.length]; if ((p[1] > a) !== (q[1] > a)) X.push(p[0] + (q[0] - p[0]) * (a - p[1]) / (q[1] - p[1])); } X.sort(function (s, t) { return s - t; }); for (j = 0; j + 1 < X.length; j += 2) { var s = function (x) { var dx = x - c.x, dy = a - c.y; return [dx * C + dy * N, -dx * N + dy * C]; }, e = s(X[j]), f = s(X[j + 1]); R.push([e[0], e[1], f[0], f[1]]); } } ana.dilim = R; ana.gor = 0;
  }
  var ORNEK = [[[-2.5, -.6], [-1.9, .5], [-1.2, .35], [-.6, 1.5], [.1, 2.2], [.7, 1.2], [1.3, 1.3], [2.1, .2], [2.6, -.9], [1.8, -1.9], [.4, -2.6], [-1.1, -2.2], [-2.1, -1.5]], [[-.9, -2.7], [-1.2, -.4], [-.7, 1.6], [.1, 2.6], [.7, 1.3], [1.15, -.5], [.8, -2.6]], [[-2.8, .9], [-2.2, -.6], [-.9, -1.5], [.9, -1.6], [2.3, -.7], [2.9, 1], [2, .5], [.9, .1], [-.7, 0], [-1.9, .4]]];
  function penguen(g, c, dt) {
    var C = Math.cos(c.a), N = Math.sin(c.a), T = null; if (!c.tepe) { c.P.forEach(function (p) { var y = p[0] * N + p[1] * C; if (!T || y > T[1]) T = [p, y]; }); c.tepe = T[0]; c.zip = 0; } c.zip = S.az ? 1 : Math.min(1, c.zip + dt / .85);
    var k = c.zip, u = G.u * .5, w = Math.max(2.4, G.u * .055), tx = px(c.x + c.tepe[0] * C - c.tepe[1] * N), ty = py(c.y + c.tepe[0] * N + c.tepe[1] * C), bas = tx + 2.4 * G.u * (c.x > (G.cx0 + G.cx1) / 2 ? -1 : 1), X = S.ara(bas, tx, k), Y = S.ara(G.y + .5 * G.u, ty, k) - Math.sin(k * Math.PI) * 1.5 * G.u; if (k <= 0) return;
    g.save(); g.translate(X, Y); g.rotate((1 - k) * (bas < tx ? 1 : -1) * 1.1); g.lineJoin = 'round'; [-.3, .3].forEach(function (d) { S.oval(g, d * u, -.05 * u, .27 * u, .12 * u, 0, SARI, INK, w); }); var kan = k < 1 ? .9 : .18 + (S.az ? 0 : Math.max(0, Math.sin(S.t * 2.2) - .8) * 2); [-1, 1].forEach(function (d) { g.save(); g.translate(d * .5 * u, -1.1 * u); g.rotate(-d * kan); S.oval(g, d * .1 * u, .38 * u, .16 * u, .48 * u, 0, '#2C4A60', INK, w); g.restore(); });
    S.oval(g, 0, -.85 * u, .62 * u, .84 * u, 0, '#2C4A60', INK, w); S.oval(g, 0, -.68 * u, .42 * u, .6 * u, 0, BEYAZ); S.daire(g, 0, -1.72 * u, .44 * u, '#2C4A60', INK, w); S.oval(g, -.15 * u, -1.68 * u, .19 * u, .23 * u, 0, BEYAZ); S.oval(g, .15 * u, -1.68 * u, .19 * u, .23 * u, 0, BEYAZ); S.daire(g, -.15 * u, -1.72 * u, .07 * u, INK); S.daire(g, .15 * u, -1.72 * u, .07 * u, INK); S.sekil(g, [[-.13 * u, -1.6 * u], [.13 * u, -1.6 * u], [0, -1.4 * u]], SARI, INK, w * .7); g.restore();
  }
  function denizSahne(g, dt) {
    var u = G.u; yildiz(g); suCiz(g); CIS.forEach(function (c) { if (c.dilim) c.gor = Math.min(1, c.gor + dt * 1.6); if (c.dilim && c.gor >= 1 && !(c.zip >= .5)) penguen(g, c, dt); cisCiz(g, c); }); suCiz(g, 0, true); CIS.forEach(function (c) { if (c.zip >= .5) penguen(g, c, dt); });
    if (G.cizgi) { if (G.cizgi.length > 1) { S.sekil(g, G.cizgi, 'rgba(230,245,252,.28)', null); S.sekil(g, G.cizgi, null, BEYAZ, Math.max(5, u * .11), true); } if (G.cizgi.length) kalem(g, G.cizgi[G.cizgi.length - 1]); }
    else if (!CIS.length) { var O = ORNEK[0].map(function (p) { return [px(G.cxo + p[0] * G.ol), py(G.cyo + p[1] * G.ol)]; }); g.setLineDash([2, 13]); S.sekil(g, O, null, YUZEY, 4); g.setLineDash([]); var t = S.az ? 0 : (S.t * .11) % 1, n = O.length, i = Math.floor(t * n), f = t * n - i; kalem(g, [S.ara(O[i][0], O[(i + 1) % n][0], f), S.ara(O[i][1], O[(i + 1) % n][1], f)]); }
  }
  function kalem(g, p) { var b = 62 * Math.max(.75, S.b); g.save(); g.translate(p[0], p[1]); g.rotate(.62); S.sekil(g, [[0, 0], [-b * .15, -b * .34], [b * .15, -b * .34]], '#F3D9B5', INK, 3); S.sekil(g, [[-b * .15, -b * .34], [b * .15, -b * .34], [b * .15, -b * 1.25], [-b * .15, -b * 1.25]], TUT, INK, 3); S.sekil(g, [[-b * .15, -b * 1.25], [b * .15, -b * 1.25], [b * .15, -b * 1.45], [-b * .15, -b * 1.45]], BEYAZ, INK, 3); g.restore(); }
  var YIL = (function () { var r = S.rasgele(12), L = []; for (var i = 0; i < 46; i++) L.push([r(), r(), 1 + r() * 1.5]); return L; })();
  function yildiz(g) { var h = (sahne === 'gol' ? G.gs : G.y) * .92; YIL.forEach(function (y) { if (S.dik ? y[1] * h < S.ust - 24 : y[0] < .43 && y[1] * h < S.h * .4) return; S.daire(g, y[0] * S.w, y[1] * h, y[2], 'rgba(200,232,246,.55)'); }); }   // yazının üstüne düşmez

  /* ---- 4. adım: göl. Buzun kalınlığı, soğudukça gitgide yavaşlayarak artar: kalın buz altını korur ---- */
  var BAL = [], buzK = 0, yig = new Float64Array(60), dusen = [], ters = false, golT = 0;
  function golKur() { buzK = 0; ters = false; dusen = []; yig.fill(0); golT = 0; var r = S.rasgele(8); BAL = [['#FFD25E', 1.05], ['#E86A92', .8], ['#8FD6B4', .92], ['#C6B5F2', .7]].map(function (k, i) { return { renk: k[0], b: k[1], x: S.ara(-.32, .34, i / 3), d: [.1, .52, .3, .86][i], y: i % 2 ? -1 : 1, v: .032 + r() * .02, f: r() * 7, Y: 0 }; }); }
  function dipY(x) { var k = Math.abs(x / S.w - .5) * 2, q = S.sinir((k - .6) / .34, 0, 1); return S.ara(G.gb, G.gs - 4, Math.pow(q, 1.9)); }       // göl tabanı: kıyılara doğru yükselir
  function balik(g, b, saskin) {
    var u = G.bu * b.b, w = Math.max(2.4, G.bu * .06), k = S.az ? 0 : Math.sin(S.t * 7 * (saskin ? 1.8 : 1) + b.f) * .16; g.save(); g.translate(b.x * S.w + S.w / 2, b.Y); g.scale(b.y, 1); g.lineJoin = 'round';
    S.sekil(g, [[-.42 * u, 0], [-1 * u, (-.36 + k) * u], [-.84 * u, k * .4 * u], [-1 * u, (.36 + k) * u]], b.renk, INK, w); g.beginPath(); g.moveTo(-.12 * u, -.3 * u); g.quadraticCurveTo(.02 * u, -.62 * u, .3 * u, -.3 * u); g.closePath(); g.fillStyle = b.renk; g.fill(); g.strokeStyle = INK; g.lineWidth = w; g.stroke(); g.beginPath(); g.moveTo(-.55 * u, 0); g.quadraticCurveTo(-.05 * u, -.6 * u, .66 * u, 0); g.quadraticCurveTo(-.05 * u, .6 * u, -.55 * u, 0); g.closePath(); g.fillStyle = b.renk; g.fill(); g.stroke();
    S.daire(g, .3 * u, -.08 * u, .12 * u, BEYAZ, INK, w * .7); S.daire(g, .32 * u, -.08 * u, (saskin ? .04 : .055) * u, INK); if (saskin) S.daire(g, .55 * u, .1 * u, .055 * u, INK); g.lineCap = 'round'; g.beginPath(); g.moveTo(.02 * u, .02 * u); g.quadraticCurveTo(-.12 * u, .16 * u, -.2 * u, .03 * u); g.stroke(); g.restore();
  }
  function cam(g, x, y, b) { g.lineJoin = 'round'; S.kart(g, x - b * .05, y - b * .16, b * .1, b * .17, 1, '#7A5B4A', INK, 3); [[.3, .1, .5], [.24, .36, .72], [.17, .6, .98]].forEach(function (k) { S.sekil(g, [[x - b * k[0], y - b * k[1]], [x + b * k[0], y - b * k[1]], [x, y - b * k[2]]], '#2F6E5A', INK, 3); if (G.beyaz > .05) { g.globalAlpha = Math.min(1, G.beyaz); S.sekil(g, [[x - b * k[0] * .42, y - b * S.ara(k[1], k[2], .58)], [x + b * k[0] * .42, y - b * S.ara(k[1], k[2], .58)], [x, y - b * k[2]]], KAR, INK, 3); g.globalAlpha = 1; } }); }
  function golSahne(g, dt) {
    var u = G.u, sog = S.sinir((hedefK - .4) / .5, 0, 1), D = (G.gb - G.gs) / u, i, x; golT += dt; G.beyaz += ((ters ? 1 : sog) - G.beyaz) * Math.min(1, dt * .8); yildiz(g); karYagdir(g, dt, ters ? 1 : sog, G.gs);
    if (!ters) buzK = Math.sqrt(Math.max(0, buzK * buzK + (sog > .02 ? sog * .62 : hedefK < .3 ? -.9 : 0) * dt)); buzK = Math.min(buzK, D * .34);
    // toprak, kıyılar, kar, çamlar
    var ky = function (x) { return G.gs - u * (.42 + .16 * Math.sin(x / S.w * 11)); }; g.fillStyle = TOPRAK; g.beginPath(); g.moveTo(0, S.h); g.lineTo(0, G.gs - u * .4); g.lineTo(S.w * .035, G.gs - u * .42); for (x = 0; x <= 60; x++) { var X = S.w * (.05 + .9 * x / 60); g.lineTo(X, dipY(X)); } g.lineTo(S.w * .965, G.gs - u * .42); g.lineTo(S.w, G.gs - u * .4); g.lineTo(S.w, S.h); g.closePath(); g.fill();
    var kiyi = function (a, b) { g.beginPath(); g.moveTo(a, G.gs - u * .4); g.lineTo(b, G.gs - u * .42); g.strokeStyle = S.karis('#4F8F5D', '#F2FAFF', S.yumusak(G.beyaz)); g.lineWidth = u * .26; g.lineCap = 'round'; g.stroke(); }; kiyi(-9, S.w * .036); kiyi(S.w * .964, S.w + 9);
    // su
    var su = function () { g.beginPath(); g.moveTo(S.w * .042, G.gs); for (var x = 0; x <= 60; x++) { var X = S.w * (.05 + .9 * x / 60); g.lineTo(X, dipY(X)); } g.lineTo(S.w * .958, G.gs); g.closePath(); }; su(); g.fillStyle = SU; g.fill(); g.save(); g.clip();
    [[.2, 1.1], [.24, .7], [.66, .9], [.8, 1.25], [.76, .8]].forEach(function (o) { var X = o[0] * S.w, Y = dipY(X) + 4, s = S.az ? 0 : Math.sin(S.t * 1.3 + o[0] * 20) * .18; g.strokeStyle = OT; g.lineWidth = u * .13; g.lineCap = 'round'; [-.22, 0, .22].forEach(function (k, j) { g.beginPath(); g.moveTo(X + k * u, Y); g.quadraticCurveTo(X + (k - s * .4) * u, Y - o[1] * .5 * u, X + (k * 1.6 + s) * u, Y - o[1] * (j === 1 ? 1 : .72) * u); g.stroke(); }); }); g.restore();
    // batan buz (hayal)
    if (ters) {
      if (golT > .4 && golT < 6 && rnd() < dt * 15) dusen.push({ x: .13 + rnd() * .74, y: 0, v: 1.7 + rnd() * .7, b: .75 + rnd() * .8, a: rnd() * 3 }); var Dp = D * u; dusen = dusen.filter(function (d) { d.y += d.v * u * dt * 1.5; d.a += dt * .7; var i = Math.floor(d.x * 60), X = d.x * S.w, ta = dipY(X) - yig[i] * u; if (G.gs + d.y < ta) return true; for (var j = -4; j <= 4; j++) if (yig[i + j] !== undefined) yig[i + j] += .44 * d.b * Math.exp(-j * j / 7) * D / 4.6; return false; });
      var ys = yig.slice(); for (i = 1; i < 59; i++) yig[i] += (ys[i - 1] + ys[i + 1] - 2 * ys[i]) * Math.min(.24, dt * 2.6); g.save(); su(); g.clip(); g.beginPath(); g.moveTo(0, S.h); for (i = 0; i < 60; i++) { X = (i + .5) / 60 * S.w; yig[i] = Math.min(yig[i], (dipY(X) - G.gs) / u * .76); g.lineTo(X, dipY(X) - yig[i] * u); } g.lineTo(S.w, S.h); g.closePath(); g.fillStyle = BUZ; g.fill(); g.strokeStyle = INK; g.lineWidth = Math.max(3, u * .07); g.stroke(); g.restore(); dusen.forEach(function (d) { g.save(); g.translate(d.x * S.w, G.gs + d.y); g.rotate(Math.sin(d.a) * .5); S.kart(g, -d.b * u / 2, -.13 * u, d.b * u, .26 * u, .07 * u, BUZ, INK, Math.max(2.4, u * .05)); g.restore(); });
    }
    // balıklar
    BAL.forEach(function (b) { var X = b.x * S.w + S.w / 2, v = G.bu, ust = G.gs + (ters ? .42 * v * b.b : buzK * u + .75 * b.b * v), alt = dipY(X) - (ters ? yig[S.sinir(Math.floor(X / S.w * 60), 0, 59)] * u : 0) - .5 * b.b * v, y = S.ara(ust, alt, b.d) + (S.az ? 0 : Math.sin(S.t * .9 + b.f) * .1 * v); if (alt < ust) y = ust; b.Y = b.Y ? b.Y + (y - b.Y) * Math.min(1, dt * 3) : y; b.x += b.y * b.v * dt * (S.az ? 0 : ters ? 1.5 : 1); if (b.x > .33) b.y = -1; if (b.x < -.33) b.y = 1; balik(g, b, ters && golT > 3); });
    // buz örtüsü
    var L = S.w * .044, R = S.w * .956; if (!ters && buzK > .02) { S.kart(g, L, G.gs - buzK * .09 * u, R - L, buzK * 1.0 * u, Math.min(.18 * u, buzK * .4 * u), BUZ, INK, Math.max(3, u * .07)); if (buzK > .35) { g.strokeStyle = BUZ2; g.lineWidth = Math.max(3, u * .08); g.lineCap = 'round'; [.14, .31, .47, .62, .83].forEach(function (k, i) { var X = S.w * k; cizgi(g, X, G.gs + buzK * .2 * u, X + u * .5, G.gs + buzK * (.5 + .08 * (i % 3)) * u); }); } }
    else { g.strokeStyle = YUZEY; g.lineWidth = Math.max(3, u * .07); g.lineCap = g.lineJoin = 'round'; g.beginPath(); for (i = 0; i <= 90; i++) { X = S.ara(L, R, i / 90); g.lineTo(X, G.gs + (S.az ? 0 : (Math.sin(i * .5 + S.t * 1.7) + Math.sin(i * .31 - S.t * 1.2)) * u * .022 * Math.min(1, i / 6, (90 - i) / 6))); } g.stroke(); }
    G.cam.forEach(function (c) { cam(g, c[0], G.gs - u * .36, c[1]); });
    if (tahmin) { var ux = G.bx; S.bayrak(g, ux, tahmin === 'ust' ? G.gs + (ters ? 0 : -buzK * .09 * u) : dipY(ux) - (ters ? yig[Math.floor(ux / S.w * 60)] * u : 0), G.bb, 1, INK); } if (topuz) topuzCiz(g);
  }

  /* ---- 5. adım: ağzına kadar dolu bardak ---- */
  function bardakSahne(g) { suCiz(g); CIS.forEach(function (c) { cisCiz(g, c); }); suCiz(g, 0, true); kap(g); g.fillStyle = INK; g.fillRect(S.dik ? 0 : S.w * .42, py(-TK.d) + Math.max(4.5, G.u * .11), S.w, Math.max(8, G.u * .2)); }

  function ciz(g, dt) {
    t0 += dt; if (sahne === 'tank' || sahne === 'deniz' || sahne === 'bardak') suIle(dt); if (G.bak) G.bak(dt); g.fillStyle = KAGIT; g.fillRect(0, 0, S.w, S.h);
    ({ sise: siseSahne, tank: tankSahne, deniz: denizSahne, gol: golSahne, bardak: bardakSahne })[sahne](g, dt);
  }
  function yerles() {
    var ust = S.dik ? S.ust + 6 : S.kisa ? 40 : 46, alt = S.h - (S.dik ? S.altta + 2 : S.kisa ? 12 : 22), orta = S.dik ? S.w / 2 : S.w * .706, en = S.dik ? S.w - 22 : S.w * .55, sb = Math.max(.85, S.b); G.pan = S.dik ? S.sinir(S.h * .08, 48, 84) : S.sinir(S.h * .2, 84, 200);
    if (sahne === 'sise') { var ry = S.dik ? 0 : 62 * sb, al = S.dik ? S.h - 196 : alt; G.u = Math.min((al - ust - ry) / 8.95, en / 7); var pay = (al - ust - ry - 8.95 * G.u) / 2; G.sx = S.dik ? S.w * .62 : orta; G.sy = ust + pay + 8.75 * G.u; if (S.dik) G.pan = S.sinir(S.w * .14, 40, 90); G.ray = function () { var e = Math.min(2.5 * G.u, S.w * .24), y = S.dik ? S.h - 130 : alt - 27 * sb, x = S.dik ? S.w / 2 : orta; return [x - e, y, x + e, y]; }; }
    if (sahne === 'tank') { G.u = Math.min((alt - ust) / (TK.d + TK.r + .4), en / (TK.g + 1)); G.x = orta; G.y = ust + (alt - ust - (TK.d + TK.r + .4) * G.u) / 2 + TK.r * G.u; G.lr = 1.82 * G.u; }
    if (sahne === 'deniz') { G.y = S.dik ? S.ust + S.h * .05 : S.h * (S.kisa ? .42 : .37); var ta = S.dik ? S.h - S.altta - 6 : S.h - 14, a = S.dik ? 14 : S.w * .43, b = S.w - 14; G.u = Math.min((ta - G.y) / 6.6, (b - a) / 8); G.x = S.w / 2; TK.g = S.w / G.u + .6; TK.d = 60; TK.r = 9; G.cx0 = bx(a); G.cx1 = bx(b); G.cxo = (G.cx0 + G.cx1) / 2; G.cyo = -2.2; G.ol = 1; G.enUzun = 6.1; var yu = Math.max(S.dik ? S.ust - 4 : 66, G.y - 2.3 * G.u); if (G.alan) G.alan.yer(a, yu, b - a, ta - yu); }
    if (sahne === 'gol') { G.gs = S.dik ? S.ust + 108 : S.h * (S.kisa ? .5 : .45); G.gb = S.dik ? S.h - 102 : S.h - (S.kisa ? 66 : 104); G.u = (G.gb - G.gs) / 4.6; G.bu = Math.min(G.u, S.w * .115); var c1 = Math.min(G.u * 1.5, S.w * .16); G.cam = [[S.w * .014, c1], [S.w * .985, c1 * 1.36]]; G.bx = S.w * (S.dik ? .36 : .5); G.bb = S.dik ? 46 : S.sinir(G.u * 1.05, 34, 76); G.ray = function () { var y = S.dik ? S.ust + 24 : G.gs - (S.kisa ? 46 : 88), e = S.w * (S.dik ? .235 : .11), x = S.w * (S.dik ? .5 : S.kisa ? .755 : .77); return [x - e, y, x + e, y]; }; }
    if (sahne === 'bardak') { G.u = Math.min((alt - ust) / (TK.d + 1.9), en / (TK.g + 1.6)); G.x = orta; G.y = alt - (TK.d + .4) * G.u - (S.dik ? Math.max(0, (alt - ust - (TK.d + 1.9) * G.u) / 2) : 0); }
    if (topuz) topuz.duzelt(); if (lup) { if (G.lx !== undefined) { lup.x = px(G.lx); lup.y = py(G.ly); } lup.duzelt(); }
  }
  function sifirla(s) { sahne = s; tahmin = null; topuz = null; lup = null; donma = 0; hedefK = .12; G.bak = null; G.alan = null; G.cizgi = null; G.sayac = 0; G.beyaz = 0; G.lx = undefined; suKur(s === 'tank' ? { g: 11, d: 6.3, r: .8 } : s === 'bardak' ? { g: 5.6, d: 6.2, r: .02 } : { g: 26, d: 60, r: 9 }); yerles(); }
  function sogut(ad) { topuz = S.topuz({ ad: ad, k: hedefK, ink: INK, ray: '#5E93AE', yer: function () { return G.ray(); }, deg: function (k) { hedefK = k; } }); }

  var adimlar = [
    /* 1. Donan su */
    { iki: 2, gir: function () {
        sifirla('sise'); var self = this, sure = 0;
        S.de('Şişedeki su donunca ne kadar yer kaplar?', 'Sarı çizgi, suyun şimdiki yeri.');
        S.secenek(['Daha az', 'Aynı', 'Daha çok'], sec);
        function sec(i) {
          S.dugmeSayisi(1); tahmin = ['daha az', 'aynı', 'daha çok'][i]; S.de('Bayrakta tahminin yazıyor. Şimdi suyu dondur.', 'Topuzu kar tanesine doğru çek.'); sogut('Isıt ya da soğut'); self.ileri = function () { if (topuz) S.yuru(topuz.k, 1, 1100, topuz.koy); return true; };
          G.bak = function (dt) { if (donma > .995) sure += dt; if (sure < .6) return; G.bak = null; self.ileri = null; S.de(i === 2 ? 'Bildin: Aynı su, donunca daha çok yer kapladı.' : 'Aynı su, donunca daha çok yer kapladı.', 'Dolu cam şişeyi buzluğa koyma, çatlar.'); S.devam(); };
        }
        this.ileri = function () { sec(2); };
      } },
    /* 2. Büyüteçle bak */
    { gir: function () {
        sifirla('tank'); var self = this, su = 0, buz = 0, bitti = false, P = [[-3.15, -2.1], [-2.95, 2], [-1.2, 2.4], [1.3, 2.3], [3, 1.9], [3.2, -1.8], [2.5, -2.4], [-2.4, -2.45]], c = govde(P, .915, buzCiz()); c.x = c.serit = -1.95; c.y = -2; c.sub = c.A * .9; c.degdi = true; CIS = [c]; for (var i = 0; i < 700; i++) adimAt(c, H); hy.fill(0); hv.fill(0); yerles();
        S.de('Büyüteci önce suda, sonra buzda gezdir.', 'Su da buz da aynı taneciklerden yapılmış.');
        lup = S.buyutec({ ad: 'Büyüteç', r: function () { return G.lr; }, ink: INK, ic: pencere, sinir: function () { return [px(-TK.g / 2) + G.lr * .6, py(.4), px(TK.g / 2) - G.lr * .75, py(-TK.d) - G.lr * .8]; }, deg: function (x, y) { G.lx = bx(x); G.ly = by(y); } }); lup.koy(px(3.4), py(-3.6));
        G.bak = function (dt) { var n = neresi(); G.sayac = n === 'su' ? 48 : n === 'buz' ? 44 : 0; if (n === 'su') su += dt; if (n === 'buz') buz += dt; if (!bitti && su > 1.1 && buz > 1.5) { bitti = true; self.ileri = null; S.de('Buzda tanecikler seyrek dizilmiş: Aynı yere daha azı sığıyor.', 'Bu yüzden buz, aynı boydaki sudan hafif.'); S.devam(); } };
        this.ileri = function () { if (!bitti) { var a = [G.lx, G.ly]; if (su < 1.1) { S.yuru(0, 1, 700, function (k) { lup.koy(px(S.ara(a[0], 3.4, k)), py(S.ara(a[1], -3.6, k))); }); S._yol = S.t + 2; } else { S.yuru(0, 1, 1500, function (k) { lup.koy(px(S.ara(a[0], -1.95, k)), py(S.ara(a[1], -2.1, k))); }); S._yol = S.t + 3.2; } } return true; };
      } },
    /* 3. Kendi buzdağını çiz */
    { gir: function () {
        sifirla('deniz'); var self = this, n = 0, L = null, kim = null, sira = 0;
        S.de('Suya bir buzdağı çiz.', 'Bakalım nasıl duracak?');
        G.alan = S.sec('Buzdağı çiz. Enter hazır bir buzdağı çizer.', function (e) { if (!e.detail) hazir(); }); var el = G.alan.el; el.style.touchAction = 'none'; el.style.cursor = 'crosshair'; yerles();
        var ekle = function (e) { var x = S.sinir(e.clientX, 8, S.w - 8), y = S.sinir(e.clientY, 8, S.h - 8), s = L[L.length - 1]; if (!s || Math.hypot(x - s[0], y - s[1]) > 3) L.push([x, y]); };
        el.addEventListener('pointerdown', function (e) { if (e.button > 0 || L) return; e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (x) {} CIS = []; G.bak = null; L = []; kim = e.pointerId; G.cizgi = L; ekle(e); });
        el.addEventListener('pointermove', function (e) { if (L && e.pointerId === kim) (e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]).forEach(ekle); });   // yalnız çizmeye başlayan parmak
        var birak = function (e) { if (!L || e.pointerId !== kim) return; var K = L; L = null; kim = null; G.cizgi = null; suya(K); }; el.addEventListener('pointerup', birak); el.addEventListener('pointercancel', birak);
        function suya(K) {
          var c = dagYap(K); if (!c) { S.de('Biraz daha büyük çiz.', 'Çizgiyi koparmadan bir tur dolaş.'); if (n) S.devam(); return; }
          CIS = [c]; var s = 0, durgun = 0, bak = .5;
          G.bak = function (dt) {
            s += dt; bak -= dt;
            if (!c.son) { if (bak > 0 || Math.abs(c.vy) > .5 || Math.abs(c.w) > .6) return; bak = .15; var d = denge(c), fark = d.a - c.a; if (Math.abs(fark) < .17 || s > 7) c.son = d; else if (Math.abs(c.w) < .12) c.w += fark > 0 ? .3 : -.3; return; }
            durgun = Math.abs(c.a - c.son.a) < .012 && Math.abs(c.w) < .03 && Math.abs(c.vy) < .2 ? durgun + dt : 0; if (durgun < .12 && s < 9) return; G.bak = null; dilimle(c); n++; self.ileri = null;
            S.sonra(500, function () { if (CIS[0] !== c) return; if (n < 2) S.de('On eşit parçadan yalnız biri suyun üstünde.', 'Başka bir biçim çiz. Yine öyle mi?'); else S.de('Ne çizersen çiz, onda dokuzu suyun altında kalıyor.', 'Buz sudan yalnız azıcık daha az yoğun.'); S.devam(); });
          };
        }
        function hazir() {                                        // klavye ve kumanda: hazır bir biçimi kalemle çizer
          if (L) return; var O = ORNEK[sira++ % ORNEK.length], N = O.length, k = 0; CIS = []; G.bak = null; L = []; G.cizgi = L;
          S.yuru(0, 1, 1500, function (u) { var h = u * N; for (; k <= h; k += .1) { var i = Math.floor(k) % N, f = k - Math.floor(k), a = O[i], b = O[(i + 1) % N]; L.push([px(G.cxo + S.ara(a[0], b[0], f)), py(G.cyo + S.ara(a[1], b[1], f))]); } }, function () { var K = L; L = null; G.cizgi = null; suya(K); }); S._yol = S.t + 4;
        }
        this.ileri = function () { if (!CIS.length) hazir(); return true; }; G.hazir = hazir; G.suya = suya;
      } },
    /* 4. Göl */
    { gir: function () {
        sifirla('gol'); golKur(); var self = this, bitti = false;
        S.de('Kış geldi. Göl nereden donmaya başlar?');
        S.secenek(['Üstten', 'Dipten'], sec);
        function sec(i) {
          S.dugmeSayisi(1); tahmin = i ? 'alt' : 'ust'; S.de('Bayrak tahmininde. Şimdi havayı soğut.', 'Topuzu kar tanesine doğru çek.'); sogut('Havayı soğut'); self.ileri = function () { if (topuz) S.yuru(topuz.k, 1, 1100, topuz.koy); return true; };
          G.bak = function () { if (buzK < 1.12) return; G.bak = null; self.ileri = null; S.de(i ? 'Buz üstte kaldı. Balıklar altta yüzüyor.' : 'Bildin. Buz üstte, balıklar altta yüzüyor.', 'Peki buz sudan ağır olsaydı?'); S.dugme('Buz batsaydı?', batsa); S._yol = S.t + .8; };
        }
        function batsa() {
          if (bitti) return; bitti = true; S.dugme(null); topuz.tut.goster(false); topuz = null; tahmin = null; ters = true; golT = 0; dusen = []; S.de('Hayal et: Oluşan her buz dibe batıyor.');
          G.bak = function () { if (golT < 7.4) return; G.bak = null; S.de('Buz batsaydı göl dipten yukarı donardı.', 'Balıklara yer kalmazdı. Neyse ki buz yüzüyor.'); S.devam(); };
        }
        this.ileri = function () { sec(0); };
      } },
    /* 5. Son soru */
    { son: true, gir: function () {
        sifirla('bardak'); [[-1.32, 2.15, .04], [1.28, 1.9, -.05]].forEach(function (k) { var b = k[1] / 2, q = b * .16, c = govde([[-b + q, -b], [b - q, -b], [b, -b + q], [b, b - q], [b - q, b], [-b + q, b], [-b, b - q], [-b, -b + q]], .915, buzCiz()); c.x = c.serit = k[0]; c.y = -b * .8; c.a = k[2]; c.degdi = true; c.sub = c.A; CIS.push(c); }); for (var i = 0; i < 900; i++) CIS.forEach(function (c) { adimAt(c, H); }); hy.fill(0); hv.fill(0); G.esinti = .006;
        S.de('Ağzına kadar dolu bardakta buz yüzüyor. Buz eriyince su taşar mı?', 'Önce konuşun, sonra evde deneyin.'); S.bitir({});
      } }
  ];
  S.kur({ sutun: true, kagit: KAGIT, yazi: YAZI, altyazi: YAZI, odak: SARI, yerles: yerles, ciz: ciz, adimlar: adimlar });
  window.__D = { G: G, CIS: function () { return CIS; }, suIle: suIle, lup: function () { return lup; }, kabuk: kabuk, dagYap: dagYap, batan: batan, dunya: dunya, donma: function () { return donma; }, buzK: function () { return buzK; }, topuz: function () { return topuz; }, YC: YC, ort: function () { return ort; } };
})();

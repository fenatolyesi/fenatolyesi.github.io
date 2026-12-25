// başlık: Koca kütük yüzerken küçük çivi neden batar?
// araç
(function () {
  'use strict';
  var KAGIT = '#F3D5DF', INK = '#45172E', BEYAZ = '#FFFFFF', SU = '#92CDEA', SU2 = '#3F97C9', YUZEY = '#1F6391', HAVA = '#FCEFF4', KABUK = '#94623F', KABUK2 = '#6C4226', OZ = '#EFCB95', HALKA = '#B88450', DEMIR = '#8E99AE', DEMIR2 = '#C3CBD9', TAHTA = '#D9A566', TAHTA2 = '#A8743C', MUM = '#F8E9A8', ACIK = '#5A2A42';
  var G = {}, sahne = 'tank', tahmin = null, topuz = null, asili = null, civi = false, testere = null, sayi = 0, hedef = false, kupler = [], tart = null, t0 = 0;
  var px = function (x) { return G.x + x * G.u; }, py = function (y) { return G.y - y * G.u; };

  /* ---- Su: yüzey, yan yana sütunlardan oluşur. Batan cismin ittiği su iki yanındaki sütunlara eklenir; dalga da su düzeyinin yükselmesi de bundan çıkar. ---- */
  var DN = 96, hy = new Float64Array(DN), hv = new Float64Array(DN), TK = { g: 12, d: 5.2, r: .95 }, YC = 13, DER = .2, H = 1 / 240, damla = [], kabar = [], CIS = [], rnd = S.rasgele(71);
  function sut(x) { return S.sinir((x / TK.g + .5) * DN - .5, 0, DN - 1); }
  function yuzey(x) { var k = sut(x), i = Math.floor(k), f = k - i; return hy[i] * (1 - f) + hy[Math.min(DN - 1, i + 1)] * f; }
  function suEkle(x, w, v) { var a = Math.round(sut(x - w / 2)), b = Math.round(sut(x + w / 2)), k = v * DN / (TK.g * (b - a + 1)); for (var i = a; i <= b; i++) hy[i] += k; }
  function dalga(h) {
    var dx = TK.g / DN, c = 24 / (dx * dx) * h, i, l, r;
    for (i = 0; i < DN; i++) { l = i ? i - 1 : 0; r = i < DN - 1 ? i + 1 : i; hv[i] += c * (hy[l] + hy[r] - 2 * hy[i]); }
    for (i = 0; i < DN; i++) { l = i ? i - 1 : 0; r = i < DN - 1 ? i + 1 : i; hv[i] += .03 * (hv[l] + hv[r] - 2 * hv[i]); hv[i] *= 1 - .95 * h; }
    for (i = 0; i < DN; i++) { hy[i] += hv[i] * h; if (hy[i] > TK.r + .1) { hy[i] = TK.r + .1; hv[i] = Math.min(0, hv[i]); } }
  }

  /* ---- Katı cisim: kaldırma kuvveti batan parçanın alanı kadar, o parçanın ortasından yukarı. Dönmesi de buradan çıkar. ---- */
  function govde(P, rho, ciz) {
    var A = 0, X = 0, Y = 0, J = 0, n = P.length; P.forEach(function (p, i) { var q = P[(i + 1) % n], k = p[0] * q[1] - q[0] * p[1]; A += k / 2; X += (p[0] + q[0]) * k / 6; Y += (p[1] + q[1]) * k / 6; }); X /= A; Y /= A;
    P = P.map(function (p) { return [p[0] - X, p[1] - Y]; }); P.forEach(function (p, i) { var q = P[(i + 1) % n]; J += (p[0] * q[1] - q[0] * p[1]) * (p[0] * p[0] + p[0] * q[0] + q[0] * q[0] + p[1] * p[1] + p[1] * q[1] + q[1] * q[1]) / 12; });
    return { P: P, A: Math.abs(A), J: Math.abs(J), rho: rho, ciz: ciz, ox: X, oy: Y, x: 0, y: 0, a: 0, vx: 0, vy: 0, w: 0, sub: 0, serit: null, yas: 0, degdi: false };
  }
  function dunya(c) { var C = Math.cos(c.a), N = Math.sin(c.a); return c.P.map(function (p) { return [c.x + p[0] * C - p[1] * N, c.y + p[0] * N + p[1] * C]; }); }
  function batan(W, yl) {
    var R = [], n = W.length, A = 0, X = 0, i; for (i = 0; i < n; i++) { var p = W[i], q = W[(i + 1) % n], a = p[1] <= yl, b = q[1] <= yl; if (a) R.push(p); if (a !== b) R.push([p[0] + (q[0] - p[0]) * (yl - p[1]) / (q[1] - p[1]), yl]); }
    for (i = 0; i < R.length; i++) { var s = R[i], t = R[(i + 1) % R.length], k = s[0] * t[1] - t[0] * s[1]; A += k / 2; X += (s[0] + t[0]) * k / 6; } return { A: Math.abs(A), x: Math.abs(A) > 1e-9 ? X / A : 0 };
  }
  function sicra(c, l, r, hiz) {
    var n = Math.min(24, Math.round(4 + hiz * (r - l) * .8)), i; if (S.az) return;
    for (i = 0; i < n; i++) { var y = i % 2 ? 1 : -1; damla.push({ x: (y < 0 ? l : r) + y * rnd() * .3, y: yuzey(y < 0 ? l : r) + .05, vx: y * (.15 + rnd() * .5) * hiz * .55, vy: (.35 + rnd() * .75) * hiz * .8, r: .05 + rnd() * .09 }); }
    for (i = 0; i < n * .8; i++) kabar.push({ x: S.ara(l, r, rnd()), y: yuzey(c.x) - .15 - rnd() * 1.1 * (r - l > 2 ? 1 : .8), r: .04 + rnd() * .085, f: rnd() * 9 });
  }
  function adimAt(c, h) {
    var W = dunya(c), l = 1e9, r = -1e9, i; W.forEach(function (p) { l = Math.min(l, p[0]); r = Math.max(r, p[0]); });
    var yl = 0, n = 7; for (i = 0; i < n; i++) yl += yuzey(S.ara(l, r, (i + .5) / n)) / n; yl = S.ara(yl, ort, .7);
    var K = batan(W, yl), f = K.A / c.A, m = c.rho * c.A + .5 * K.A, J = c.rho * c.J + .4 * c.J * f, s = Math.sqrt(c.A);
    if (!c.degdi && K.A > 0) { c.degdi = true; if (c.vy < -1.5) sicra(c, l, r, -c.vy); }
    var dV = (K.A - c.sub) * DER * (c.der || 1); c.sub = K.A; if (Math.abs(dV) > 1e-8) { suEkle(l - .3, .8, dV / 2); suEkle(r + .3, .8, dV / 2); }
    c.vy += (K.A - c.rho * c.A) * YC / m * h; c.w += K.A * YC * (K.x - c.x) / J * h; if (c.serit !== null) c.vx += (c.serit - c.x) * 3 * f * h;
    var v = Math.hypot(c.vx, c.vy), k = f * (1.55 + (c.suruk || 1) * v / s) * h; c.vx /= 1 + k; c.vy /= 1 + k; c.w /= 1 + f * (1.7 + 1.1 * Math.abs(c.w)) * h;
    c.x += c.vx * h; c.y += c.vy * h; c.a += c.w * h; c.yas += h;
    // cam: taban ve iki yan
    W = dunya(c); var D = -TK.d, E = TK.g / 2, der = 0, yan = 0; c.yerde = 0;
    for (var tur = 0; tur < 3; tur++) for (i = 0; i < W.length; i++) {
      var X = W[i][0] - c.x, Y = W[i][1] - c.y, j;
      if (W[i][1] < D) { if (!tur) { c.yerde++; der = Math.max(der, D - W[i][1]); } var vn = c.vy + c.w * X; if (vn < 0) { j = -(vn < -.6 ? 1.18 : 1) * vn / (1 / m + X * X / J); c.vy += j / m; c.w += X * j / J; var vt = c.vx - c.w * Y, jt = S.sinir(-vt / (1 / m + Y * Y / J), -.4 * j, .4 * j); c.vx += jt / m; c.w -= Y * jt / J; } }
      var sg = W[i][0] < -E ? 1 : W[i][0] > E ? -1 : 0; if (sg) { if (!tur) yan = sg * Math.max(Math.abs(yan), Math.abs(W[i][0]) - E); vn = (c.vx - c.w * Y) * sg; if (vn < 0) { j = -vn / (1 / m + Y * Y / J); c.vx += sg * j / m; c.w -= sg * Y * j / J; } }
    }
    c.y += der * .5; c.x += yan * .5; if (c.yerde > 1 && Math.abs(c.w) < .25 && v < .25) { c.w *= .9; c.vx *= .9; }
    if (!S.az && c.rho > 1.5 && c.degdi && c.yas < 2.2 && !c.yerde && rnd() < .06) kabar.push({ x: c.x + (rnd() - .5) * .4 * s, y: c.y + .3 * s, r: .035 + rnd() * .06, f: rnd() * 9 });
  }
  var ort = 0, artan = 0, esinti = 0;
  function suIle(dt) {
    artan = Math.min(artan + dt, .2); while (artan > H) { artan -= H; ort = 0; for (var i = 0; i < DN; i++) ort += hy[i] / DN; for (i = 0; i < CIS.length; i++) adimAt(CIS[i], H); dalga(H); }
    esinti -= dt; if (esinti < 0 && !S.az) { esinti = .5 + rnd() * .8; var x = (rnd() - .5) * TK.g * .9, v = (rnd() < .5 ? -1 : 1) * .02 * TK.g / 12; suEkle(x, 1.3, v); suEkle(x + (x > 0 ? -2 : 2) * TK.g / 12, 1.3, -v); }   // hafif esinti: su hiç cansız durmasın
    damla = damla.filter(function (d) { d.vy -= YC * dt; d.x += d.vx * dt; d.y += d.vy * dt; if (d.vy < 0 && Math.abs(d.x) < TK.g / 2 && d.y < yuzey(d.x)) { hv[Math.round(sut(d.x))] -= d.r * 3; return false; } return d.y > -TK.d - 1; });
    kabar = kabar.filter(function (b) { b.y += (1 + b.r * 14) * dt; b.f += dt * 7; return b.y < yuzey(b.x) - b.r; });
  }
  function suKur(t) { TK = t; hy.fill(0); hv.fill(0); CIS = []; damla = []; kabar = []; artan = 0; rnd = S.rasgele(71); }

  /* ---- çizim ---- */
  function suYolu(g, dip) { g.beginPath(); var u = G.u, E = TK.g / 2, q = .34 * u; g.moveTo(px(-E), py(hy[0])); for (var i = 0; i < DN; i++) g.lineTo(px((i + .5) / DN * TK.g - E), py(hy[i])); g.lineTo(px(E), py(hy[DN - 1])); if (dip) { g.lineTo(px(E), py(-TK.d) - q); g.quadraticCurveTo(px(E), py(-TK.d), px(E) - q, py(-TK.d)); g.lineTo(px(-E) + q, py(-TK.d)); g.quadraticCurveTo(px(-E), py(-TK.d), px(-E), py(-TK.d) - q); g.closePath(); } }
  function tankArka(g) { var E = TK.g / 2, u = G.u, q = .34 * u; g.fillStyle = HAVA; g.fillRect(px(-E), py(TK.r), TK.g * u, TK.r * u + 2 + .3 * u); g.fillStyle = HAVA; suYolu(g, true); g.fill(); g.fillStyle = SU; g.fill(); }
  function tankOn(g) {
    var E = TK.g / 2, u = G.u, q = .34 * u, w = Math.max(4.5, u * .115), L = px(-E) - w / 2 + 1, R = px(E) + w / 2 - 1, A = py(-TK.d) + w / 2 - 1, U = py(TK.r);
    g.save(); g.globalAlpha = .26; g.fillStyle = SU2; suYolu(g, true); g.fill(); g.restore(); suYolu(g, false); g.strokeStyle = YUZEY; g.lineWidth = Math.max(3, u * .07); g.lineJoin = g.lineCap = 'round'; g.stroke();
    kabar.forEach(function (b) { S.daire(g, px(b.x + Math.sin(b.f) * .05), py(b.y), Math.max(2, b.r * u), 'rgba(255,255,255,.55)', YUZEY, 1.6); });
    damla.forEach(function (d) { S.daire(g, px(d.x), py(d.y), Math.max(2.2, d.r * u), SU, YUZEY, 2); });
    g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = Math.max(3, u * .085); [[.45, 1.05, 2.5], [.85, 1.05, 1.65]].forEach(function (k) { g.beginPath(); g.moveTo(px(-E) + k[0] * u, py(-k[1])); g.lineTo(px(-E) + k[0] * u, py(-Math.min(TK.d - .8, k[2]))); g.stroke(); });
    g.strokeStyle = INK; g.lineWidth = w; g.beginPath(); g.moveTo(L, U); g.lineTo(L, A - q); g.quadraticCurveTo(L, A, L + q, A); g.lineTo(R - q, A); g.quadraticCurveTo(R, A, R, A - q); g.lineTo(R, U); g.stroke(); g.fillStyle = INK; g.fillRect(L - u * .3, A + w * .3, R - L + u * .6, Math.max(7, u * .17));
  }
  function cisCiz(g, c) { g.save(); g.translate(px(c.x), py(c.y)); g.rotate(-c.a); g.translate(-c.ox * G.u, c.oy * G.u); c.ciz(g, G.u, c); g.restore(); }

  // Kütük: kendi boyunca -3,5 ile 3,5 arası; a ile b arasındaki parçası çizilir
  var CATLAK = (function () { var r = S.rasgele(5), L = []; for (var i = 0; i < 30; i++) { var y = [-.66, -.36, -.05, .27, .58][i % 5], x = -3.4 + Math.floor(i / 5) * 1.18 + r() * .6; L.push([x, y + (r() - .5) * .1, .35 + r() * .6]); } return L; })(), YR = .95;
  function kutukCiz(g, u, a, b) {
    var m = (a + b) / 2, r = YR * u, e = .33 * u, A = (a - m) * u, B = (b - m) * u, w = Math.max(3, u * .075); g.lineJoin = g.lineCap = 'round';
    var yol = function () { g.beginPath(); g.moveTo(A, -r); g.lineTo(B, -r); g.ellipse(B, 0, e, r, 0, -Math.PI / 2, Math.PI / 2); g.lineTo(A, r); g.ellipse(A, 0, e, r, 0, Math.PI / 2, Math.PI * 1.5); g.closePath(); };
    yol(); g.fillStyle = KABUK; g.fill(); g.save(); g.clip(); g.strokeStyle = KABUK2; g.lineWidth = Math.max(2.4, u * .06); CATLAK.forEach(function (c) { var x = (c[0] - m) * u, y = c[1] * u; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + c[2] * u * .5, y + u * .05, x + c[2] * u, y); g.stroke(); }); var bx = (-.75 - m) * u; S.oval(g, bx, -.1 * u, .34 * u, .2 * u, -.1, OZ, KABUK2, Math.max(2.4, u * .06)); S.oval(g, bx, -.1 * u, .13 * u, .07 * u, -.1, KABUK2); g.restore();
    yol(); g.strokeStyle = INK; g.lineWidth = w; g.stroke(); S.oval(g, B, 0, e, r, 0, OZ, INK, w); [.68, .38].forEach(function (k) { S.oval(g, B, 0, e * k, r * k, 0, null, HALKA, Math.max(2, u * .05)); }); S.oval(g, B, 0, e * .1, r * .1, 0, HALKA);
  }
  function kutukParca(a, b, x, y) { var l = (b - a) / 2, c = govde([[-l - .2, -YR], [l + .2, -YR], [l + .33, -.4], [l + .33, .4], [l + .2, YR], [-l - .2, YR], [-l - .33, .4], [-l - .33, -.4]], .65, function (g, u) { kutukCiz(g, u, a, b); }); c.x = x; c.y = y; return c; }
  var CIVI = [[-.075, .5], [-.075, -.42], [0, -.66], [.075, -.42], [.075, .5], [.23, .5], [.23, .62], [-.23, .62], [-.23, .5]];
  function civiCiz(g, u) { S.sekil(g, CIVI.map(function (p) { return [p[0] * u, -p[1] * u]; }), DEMIR, INK, Math.max(2.4, u * .06)); }
  function kucukKutuk(g, x, y, r, renk) { g.save(); g.translate(x - r * .05, y); kutukCiz(g, r * .34, -1.35, 1.35); g.restore(); }
  function kucukCivi(g, x, y, r) { g.save(); g.translate(x, y); g.rotate(.6); civiCiz(g, r * .92); g.restore(); }
  var UC = [['kutuk', 'Kütük batar', kucukKutuk], ['civi', 'Çivi batar', kucukCivi], ['ikisi', 'İkisi de batar', function (g, x, y, r) { kucukKutuk(g, x - r * .12, y + r * .22, r * .72); g.save(); g.translate(x + r * .16, y - r * .38); g.rotate(1.25); civiCiz(g, r * .66); g.restore(); }]];
  function pankartCiz(g) { var f; UC.forEach(function (o) { if (o[0] === tahmin) f = o[2]; }); if (S.dik) S.pankart(g, px(-3.95) + 5, G.kiris - 3, G.pan, function (g, x, y, r) { f(g, x, y, r * 1.5); }, INK, 1); else S.pankart(g, px(-TK.g / 2) - G.u * .62, py(-TK.d) + G.u * .2, G.pan, function (g, x, y, r) { f(g, x, y, r * 1.5); }, INK, -1); }

  var IP = [-3.55, -.3];
  function askiCiz(g) {                                          // kirişe asılı kütük ve çivi
    if (!asili && !civi) return; var u = G.u, y = G.kiris, w = Math.max(3, u * .07), x0 = px(-3.95), x1 = px(civi ? 4.7 : .12);
    if (asili) IP.forEach(function (x) { var X = px(x); g.strokeStyle = INK; g.lineWidth = w; g.beginPath(); g.moveTo(X, y); g.lineTo(X, py(asili.y)); g.stroke(); });
    if (civi) { g.strokeStyle = INK; g.lineWidth = Math.max(2, w * .6); g.beginPath(); g.moveTo(px(4.35), y); g.lineTo(px(4.35), py(asili.y) - .3 * u); g.stroke(); g.save(); g.translate(px(4.35), py(asili.y) + .3 * u); civiCiz(g, u); g.restore(); }
    g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = Math.max(9, u * .24); g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke();
    if (asili) { g.save(); g.translate(px(-1.3 + (asili.a + asili.b) / 2), py(asili.y)); kutukCiz(g, u, asili.a, asili.b); g.restore(); IP.forEach(function (x) { var X = px(x); g.strokeStyle = INK; g.lineWidth = w * 2.2; g.lineCap = 'butt'; g.beginPath(); g.moveTo(X, py(asili.y + YR)); g.quadraticCurveTo(X + u * .26, py(asili.y), X, py(asili.y - YR)); g.stroke(); g.lineCap = 'round'; }); }
  }
  function testereCiz(g) {
    var u = G.u, X = px(-1.3 + testere.x), Y = py(asili.y + YR) + testere.y * u, w = Math.max(3, u * .065), i, L = [[-.13, 0]]; for (i = 0; i < 12; i++) { L.push([-.13, i * .2]); L.push([-.3, i * .2 + .1]); } L.push([-.13, 2.4]); L.push([.16, 2.2]); L.push([.16, 0]);
    g.save(); g.translate(X, Y - 2.4 * u); S.sekil(g, L.map(function (p) { return [p[0] * u, p[1] * u]; }), DEMIR2, INK, w); S.kart(g, -.46 * u, -.92 * u, .92 * u, 1.02 * u, .36 * u, '#C2415B', INK, w); S.kart(g, -.17 * u, -.66 * u, .34 * u, .5 * u, .17 * u, KAGIT, INK, w); g.restore();
  }
  function kesimCiz(g) { var X = px(-1.3 + testere.x), u = G.u; g.lineCap = 'round'; g.setLineDash([.1, Math.max(9, u * .21)]); [[INK, 9], [BEYAZ, 4.6]].forEach(function (k) { g.strokeStyle = k[0]; g.lineWidth = k[1] * Math.max(.85, S.b); g.beginPath(); g.moveTo(X, py(asili.y + YR + .42)); g.lineTo(X, py(asili.y - YR - .42)); g.stroke(); }); g.setLineDash([]); topuz.ciz(g); }
  function tankSahne(g) {
    askiCiz(g); tankArka(g); if (hedef) noktaSu(g); CIS.forEach(function (c) { cisCiz(g, c); }); tankOn(g); if (hedef) hedefCiz(g); if (testere) { if (topuz && topuz.tut.acik) kesimCiz(g); else testereCiz(g); } if (tahmin) pankartCiz(g);
    if (topuz && hedef) { var p = rayYer(), r = 21 * Math.max(.86, S.b); topuz.ciz(g); [[p[0] - r * 2.55, 3], [p[2] + r * 2.55, 14]].forEach(function (k) { S.kart(g, k[0] - r * .8, p[1] - r * .8, r * 1.6, r * 1.6, r * .16, KUP4, INK, 3); for (var i = 0; i < k[1]; i++) S.daire(g, k[0] + (r2(i)[0] - .5) * r * 1.2, p[1] + (r2(i)[1] - .5) * r * 1.2, r * .11, INK); }); }
  }

  /* ---- 3. adım: eşit kollu terazi ve aynı boyda küpler ---- */
  var KB = 1.25, KUP = { tahta: [.65, 'Tahta', 'tahta'], demir: [7.9, 'Demir', 'demir'], mum: [.9, 'Mum', 'mum'], cam: [2.5, 'Cam', 'cam'] }, SIRA = ['tahta', 'demir', 'mum', 'cam'], ter = S.yaylan(-.976, 24, 3.4);
  function kupCiz(g, u, ne, b) {                                  // ortası (0, 0), kenarı b birim
    var a = (b || KB) * u, h = a / 2, w = Math.max(3, u * .07), ince = Math.max(2.2, u * .05), r = a * .07;
    if (ne === 'mum') { g.strokeStyle = INK; g.lineWidth = Math.max(3, u * .07); g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -h); g.quadraticCurveTo(a * .03, -h - a * .06, 0, -h - a * .13); g.stroke(); }
    S.kart(g, -h, -h, a, a, r, { tahta: TAHTA, demir: DEMIR, mum: MUM, cam: 'rgba(225,246,248,.72)', su: '#7CC3E6' }[ne], null); g.lineCap = g.lineJoin = 'round';
    if (ne === 'tahta') { g.strokeStyle = TAHTA2; g.lineWidth = ince; [-.27, 0, .27].forEach(function (y, i) { g.beginPath(); g.moveTo(-h * .82, y * a); g.bezierCurveTo(-h * .3, (y - .09) * a, h * .2, (y + .1 - i * .05) * a, h * .82, (y - .02) * a); g.stroke(); }); }
    if (ne === 'demir') { g.strokeStyle = DEMIR2; g.lineWidth = ince * 1.7; g.beginPath(); g.moveTo(-h * .55, -h * .62); g.lineTo(h * .2, -h * .62); g.stroke(); [[-1, 1], [1, 1], [1, -1]].forEach(function (k) { S.daire(g, k[0] * h * .64, k[1] * h * .64, a * .055, INK); }); }
    if (ne === 'mum') { g.fillStyle = '#FFF7D6'; g.beginPath(); g.moveTo(-h, -h * .86); g.lineTo(-h, -h * .2); g.quadraticCurveTo(-h * .82, h * .1, -h * .66, -h * .24); g.quadraticCurveTo(-h * .5, -h * .5, -h * .32, -h * .2); g.quadraticCurveTo(-h * .16, h * .42, h * .04, -h * .16); g.quadraticCurveTo(h * .2, -h * .55, h * .42, -h * .3); g.quadraticCurveTo(h * .62, h * .05, h * .8, -h * .34); g.lineTo(h, -h * .5); g.lineTo(h, -h * .86); g.closePath(); g.fill(); }
    if (ne === 'cam') { g.strokeStyle = BEYAZ; g.lineWidth = ince * 2; g.beginPath(); g.moveTo(-h * .55, h * .1); g.lineTo(-h * .05, -h * .55); g.moveTo(-h * .4, h * .55); g.lineTo(h * .45, -h * .5); g.stroke(); }
    if (ne === 'su') { g.strokeStyle = BEYAZ; g.lineWidth = ince * 1.5; g.beginPath(); g.moveTo(-h * .62, -h * .55); g.quadraticCurveTo(-h * .31, -h * .82, 0, -h * .55); g.quadraticCurveTo(h * .31, -h * .28, h * .62, -h * .55); g.stroke(); S.yaz(g, 'su', 0, h * .2, a * .44, 'center', INK); }
    S.kart(g, -h, -h, a, a, r, null, INK, w);
  }
  function kefe(i) { var a = .3 * ter.x, u = G.u; return [G.tx + i * 2.25 * Math.cos(a) * u, G.ty - 4.35 * u + i * 2.25 * Math.sin(a) * u + 1.95 * u]; }
  function teraziCiz(g) {
    var u = G.u, w = Math.max(3.5, u * .085), a = .3 * ter.x, X = G.tx, Y = G.ty, T = Y - 4.35 * u; g.lineCap = g.lineJoin = 'round';
    S.sekil(g, [[X - 1.25 * u, Y], [X + 1.25 * u, Y], [X + .8 * u, Y - .34 * u], [X - .8 * u, Y - .34 * u]], ACIK, INK, w); g.strokeStyle = INK; g.lineWidth = .3 * u; g.beginPath(); g.moveTo(X, Y - .34 * u); g.lineTo(X, T); g.stroke(); g.strokeStyle = ACIK; g.lineWidth = .3 * u - w * 1.6; g.stroke();
    [-1, 1].forEach(function (i) { var p = kefe(i), ex = X + i * 2.25 * Math.cos(a) * u, ey = T + i * 2.25 * Math.sin(a) * u; g.strokeStyle = INK; g.lineWidth = Math.max(2.2, w * .55); g.beginPath(); g.moveTo(p[0] - .92 * u, p[1]); g.lineTo(ex, ey); g.lineTo(p[0] + .92 * u, p[1]); g.stroke(); });
    [-1, 1].forEach(function (i) { var p = kefe(i), k = i < 0 ? 'su' : tart; if (k) { g.save(); g.translate(p[0], p[1] - KB * u / 2); kupCiz(g, u, k); g.restore(); } });
    [-1, 1].forEach(function (i) { var p = kefe(i); g.beginPath(); g.moveTo(p[0] - 1.05 * u, p[1]); g.lineTo(p[0] + 1.05 * u, p[1]); g.quadraticCurveTo(p[0] + .7 * u, p[1] + .42 * u, p[0], p[1] + .42 * u); g.quadraticCurveTo(p[0] - .7 * u, p[1] + .42 * u, p[0] - 1.05 * u, p[1]); g.closePath(); g.fillStyle = DEMIR2; g.fill(); g.strokeStyle = INK; g.lineWidth = w; g.stroke(); });
    g.save(); g.translate(X, T); g.rotate(a); g.strokeStyle = INK; g.lineWidth = .34 * u; g.beginPath(); g.moveTo(-2.25 * u, 0); g.lineTo(2.25 * u, 0); g.stroke(); g.strokeStyle = DEMIR2; g.lineWidth = .34 * u - w * 1.7; g.stroke(); g.restore(); S.daire(g, X, T, .27 * u, INK);
  }
  function rafYer(i) { return [G.rx + (i - 1.5) * G.ra * G.u, G.ry - KB * G.u / 2]; }
  function teraziSahne(g) {
    var u = G.u, w = Math.max(3.5, u * .085), boy = Math.max(14, u * .4), y = G.ry, e = 2 * G.ra * u;
    S.kart(g, G.rx - e, y, 2 * e, Math.max(9, u * .2), 3, TAHTA2, INK, w); SIRA.forEach(function (k, i) { var p = rafYer(i); S.yaz(g, KUP[k][2], p[0], y + Math.max(9, u * .2) + boy * .85, boy, 'center', INK); });
    tankArka(g); CIS.forEach(function (c) { cisCiz(g, c); }); tankOn(g); teraziCiz(g); g.fillStyle = INK; if (S.dik) g.fillRect(G.tx - 1.6 * u, G.ty, 3.2 * u, Math.max(5, u * .14)); else g.fillRect(G.tx - 3.3 * u, G.ty, px(TK.g / 2) + .42 * u - G.tx + 3.3 * u, Math.max(7, u * .17));
    kupler.forEach(function (k) { if (k.yer) { g.save(); g.translate(k.yer[0], k.yer[1]); g.rotate(k.a || 0); kupCiz(g, u, k.ad); if (k.tut && k.tut.acik) { var q = Math.max(6, u * .15); S.kart(g, -KB * u / 2 - q, -KB * u / 2 - q, KB * u + 2 * q, KB * u + 2 * q, q * 1.5, null, '#FF7033', Math.max(4, u * .085)); } g.restore(); } });
  }

  /* ---- 4. adım: boyu değişmeyen küp, içinde ayarlanan madde. Her nokta aynı miktarda madde. ---- */
  var KB4 = 2.3, KUP4 = '#F1E4F7', SUN = 20, YUV = [];
  function r2(i) { return [(.5 + .7548776662 * (i + 1)) % 1, (.5 + .5698402910 * (i + 1)) % 1]; }       // kaç nokta olursa olsun eşit dağılan dizi
  (function () { var r = S.rasgele(9), k = KB4 / Math.sqrt(SUN), y, x, i = 0; for (y = -.3; y > -5.7; y -= k) for (x = -5.9 + (i++ % 2) * k * .5; x < 5.9; x += k) YUV.push([x + (r() - .5) * k * .42, y + (r() - .5) * k * .42, r() * 7]); })();
  function rayYer() { var e = Math.min(3.4 * G.u, S.w * .28); return [px(0) - e, G.ray, px(0) + e, G.ray]; }
  function noktaSu(g) { var t = S.az ? 0 : S.t; YUV.forEach(function (n) { var x = n[0] + Math.sin(t * .8 + n[2]) * .05, y = n[1] + Math.cos(t * .7 + n[2] * 1.7) * .05; if (Math.abs(x) > TK.g / 2 - .1 || y < -TK.d + .1 || y > yuzey(x) - .08) return; S.daire(g, px(x), py(y), Math.max(1.8, G.u * .058), YUZEY); }); }
  function kup4Ciz(g, u) { var a = KB4 * u; S.kart(g, -a / 2, -a / 2, a, a, a * .05, KUP4, INK, Math.max(3.5, u * .085)); for (var i = 0; i < sayi; i++) { var p = r2(i); S.daire(g, (p[0] - .5) * a * .92, (p[1] - .5) * a * .92, Math.max(2, u * .072), INK); } }
  function hedefCiz(g) { if (hedef === 'oldu') return; var a = KB4 * G.u + 12, y = py(-TK.d * .5); g.setLineDash([3, 11]); S.kart(g, px(0) - a / 2, y - a / 2, a, a, 8, null, INK, 4); g.setLineDash([]); }

  /* ---- 5. adım: demir gemi ---- */
  function gemi(g) {
    var t = S.az ? 0 : S.t, Y = G.deniz, b = G.gb, X = G.gx, d = function (x, f, k) { return Math.sin(x / b * 9 * k - t * .9 + f) * b * .008 + Math.sin(x / b * 17 * k + t * .6 + f) * b * .004; }, w = Math.max(3.5, b * .0075), dy = d(X, 0, 1) * .8, a = Math.sin(t * .6) * .012;
    var deniz = function (f, renk, yy, al) { g.beginPath(); g.moveTo(0, S.h); for (var x = 0; x <= S.w + 12; x += 12) g.lineTo(x, yy + d(x, f, 1)); g.lineTo(S.w, S.h); g.closePath(); g.globalAlpha = al; g.fillStyle = renk; g.fill(); g.globalAlpha = 1; };
    S.daire(g, G.gunx, Y - b * .35, b * .08, '#F9E7A0'); deniz(2.1, '#8CCBE6', Y - b * .018, 1);
    g.save(); g.translate(X, Y + dy); g.rotate(a); g.lineJoin = g.lineCap = 'round'; var P = function (x, y) { return [x * b, -y * b]; }, kutu = function (x, y, en, boy, renk) { S.kart(g, x * b, -(y + boy) * b, en * b, boy * b, b * .004, renk, INK, w); };
    // üst yapı, baca, direk, sandıklar
    g.strokeStyle = INK; g.lineWidth = w; g.beginPath(); g.moveTo(-.3 * b, -.3 * b); g.lineTo(-.3 * b, -.385 * b); g.moveTo(-.325 * b, -.362 * b); g.lineTo(-.275 * b, -.362 * b); g.stroke();
    kutu(-.425, .1, .06, .2, '#C2415B'); g.fillStyle = BEYAZ; g.fillRect(-.425 * b + w / 2, -.265 * b, .06 * b - w, .035 * b); kutu(-.36, .1, .15, .13, BEYAZ); kutu(-.345, .23, .12, .07, BEYAZ); for (var i = 0; i < 4; i++) S.kart(g, (-.337 + i * .0275) * b, -.283 * b, .02 * b, .03 * b, 2, SU2, INK, w * .7); for (i = 0; i < 4; i++) S.daire(g, (-.335 + i * .033) * b, -.165 * b, b * .0105, SU2, INK, w * .7);
    var R = ['#4B7F8C', '#D7A93B', '#C2415B', '#6B8F4E', '#7A5BA6', '#4B7F8C', '#D7A93B', '#6B8F4E', '#C2415B', '#7A5BA6', '#4B7F8C']; [[-.17, 0], [-.045, 1], [.08, 2], [.205, 3], [-.17, 4], [-.045, 5], [.08, 6], [-.17, 7], [-.045, 8]].forEach(function (k) { var kat = k[1] < 4 ? 0 : k[1] < 7 ? 1 : 2; kutu(k[0], .1 + kat * .062, .115, .06, R[k[1]]); g.lineWidth = w * .55; g.beginPath(); for (var j = 1; j < 5; j++) { g.moveTo((k[0] + j * .023) * b, -(.112 + kat * .062) * b); g.lineTo((k[0] + j * .023) * b, -(.148 + kat * .062) * b); } g.stroke(); });
    // demir gövde
    g.beginPath(); [[-.48, .1], [.36, .1], [.5, .165]].forEach(function (p, j) { var q = P(p[0], p[1]); g[j ? 'lineTo' : 'moveTo'](q[0], q[1]); }); g.quadraticCurveTo(.44 * b, .02 * b, .4 * b, .115 * b); g.lineTo(-.41 * b, .115 * b); g.quadraticCurveTo(-.47 * b, .08 * b, -.48 * b, -.1 * b); g.closePath(); g.fillStyle = '#5D6880'; g.fill(); g.save(); g.clip(); g.fillStyle = '#A8364C'; g.fillRect(-.5 * b, .012 * b, b, .2 * b); g.strokeStyle = '#434D64'; g.lineWidth = w * .7; [-.055, -.01].forEach(function (y) { g.beginPath(); g.moveTo(-.5 * b, y * b); g.lineTo(.5 * b, y * b); g.stroke(); }); for (i = -9; i < 8; i++) { g.beginPath(); g.moveTo((i * .05 + .02) * b, (i % 2 ? -.055 : -.1) * b); g.lineTo((i * .05 + .02) * b, (i % 2 ? -.01 : -.055) * b); g.stroke(); } g.restore(); g.strokeStyle = INK; g.lineWidth = w; g.stroke();
    g.beginPath(); [[-.48, .1], [.36, .1], [.5, .165]].forEach(function (p, j) { var q = P(p[0], p[1]); g[j ? 'lineTo' : 'moveTo'](q[0], q[1]); }); g.quadraticCurveTo(.44 * b, .02 * b, .4 * b, .115 * b); g.lineTo(-.41 * b, .115 * b); g.quadraticCurveTo(-.47 * b, .08 * b, -.48 * b, -.1 * b); g.closePath(); g.stroke();
    g.lineWidth = w; g.beginPath(); g.arc(.36 * b, -.035 * b, .018 * b, 0, Math.PI); g.moveTo(.36 * b, -.075 * b); g.lineTo(.36 * b, -.017 * b); g.moveTo(.348 * b, -.062 * b); g.lineTo(.372 * b, -.062 * b); g.stroke(); g.restore();
    deniz(0, '#3F97C9', Y, .62); g.beginPath(); for (var x = 0; x <= S.w + 12; x += 12) g[x ? 'lineTo' : 'moveTo'](x, Y + d(x, 0, 1)); g.strokeStyle = YUZEY; g.lineWidth = w; g.stroke();
  }

  function ciz(g, dt) {
    t0 += dt; if (sahne !== 'gemi') suIle(dt); if (sahne === 'terazi') { ter.h = Math.tanh(2.2 * ((tart ? KUP[tart][0] : 0) - 1)); ter.adim(dt); } if (G.bak) G.bak(dt);
    g.fillStyle = KAGIT; g.fillRect(0, 0, S.w, S.h); if (sahne === 'tank') tankSahne(g); else if (sahne === 'terazi') teraziSahne(g); else gemi(g);
  }
  function yerles() {
    var ust = S.dik ? S.ust + 8 : S.kisa ? 58 : 68, alt = S.h - (S.dik ? S.altta + 4 : S.kisa ? 16 : 26), en = S.dik ? S.w - 22 : S.w * .55, orta = S.dik ? S.w / 2 : S.w * .706, pay;
    G.pan = S.dik ? S.sinir(S.h * .072, 46, 78) : S.sinir(S.h * .16, 62, 170);
    if (sahne === 'tank') {
      var ray = hedef ? 74 * Math.max(.8, S.b) : 0, boy = hedef ? TK.r + TK.d + .3 : 3.55 + TK.r + TK.d + .3; G.u = Math.min((alt - ust - ray) / boy, en / (TK.g + .6)); pay = (alt - ust - ray - boy * G.u) * (S.dik ? .5 : .6); G.x = orta; G.kiris = ust + pay + 6; G.ustBos = G.kiris / G.u; G.y = ust + pay + (boy - TK.d - .3) * G.u; G.ray = py(-TK.d) + .3 * G.u + ray * .56;
    } else if (sahne === 'terazi') {
      if (S.dik) { var bb = 1.5 + 6.45 + .3 + TK.r + TK.d + .35; G.u = Math.min((alt - ust) / bb, en / 7.6); pay = (alt - ust - bb * G.u) / 2; G.ra = Math.min(2.4, (S.w - 40) / G.u / 4); G.rx = orta; G.ry = ust + pay + 1.5 * G.u; G.tx = orta - .1 * G.u; G.ty = G.ry + 6.45 * G.u; G.x = orta; G.y = G.ty + (.3 + TK.r) * G.u; }
      else { G.u = Math.min((alt - ust) / 8.2, en / 13.5); pay = (alt - ust - 8.2 * G.u) / 2; G.ra = 3.1; G.rx = orta; G.ry = ust + pay + 1.55 * G.u; G.ty = alt - pay * .8 - .2 * G.u; G.tx = orta - 3.35 * G.u; G.x = orta + 3.4 * G.u; G.y = G.ty - TK.d * G.u - Math.max(4.5, G.u * .115) * .8; }
    }
    G.gb = S.dik ? S.w * .93 : Math.min(S.w * .55, S.h * 1.25); G.gx = S.dik ? S.w * .5 : S.w * .705; G.deniz = S.dik ? S.h - S.altta - S.w * .16 : S.h - S.altta * (S.kisa ? .3 : .95) - G.gb * .125; G.gunx = S.dik ? S.w * .82 : S.w * .87;
    if (topuz) topuz.duzelt(); kupler.forEach(function (k) { if (k.dur === 'raf') { k.yer = rafYer(k.i); k.tut.yer(k.yer[0], k.yer[1]); } });
  }
  function sifirla(s, t) { sahne = s; tahmin = null; topuz = null; asili = null; civi = false; testere = null; hedef = false; kupler = []; tart = null; G.bak = null; suKur(t || { g: 12, d: 5.2, r: .95 }); yerles(); }
  function dur(c, e) { return c.degdi && Math.abs(c.vy) < e && Math.abs(c.w) < e; }

  var ASIL = 2.6;                                                // asılı kütüğün ortası, su düzeyinden yukarı
  var adimlar = [
    /* 1. Hangisi batar? */
    { gir: function () {
        sifirla('tank'); asili = { a: -3.5, b: 3.5, y: ASIL }; civi = true; var self = this;
        S.de('Kütük kocaman, çivi küçücük. Suya bırakınca hangisi batar?', 'Birini ya da ikisini birden seç.');
        S.resimli(UC, sec);
        function sec(k) { tahmin = k; S.de('Bayrakta tahminin var. Bakalım öyle mi?'); S.dugme('Bırak', at); }
        function at() {
          S.dugme(null); self.ileri = null; var a = kutukParca(-3.5, 3.5, -1.3, asili.y), b = govde(CIVI, 7.9, civiCiz); a.serit = -1.3; b.x = 4.35; b.y = asili.y - .3; b.a = .05; b.suruk = .8; CIS = [a, b]; asili = null; civi = false; var s = 0;
          G.bak = function (dt) { if (b.yerde && b.degdi) s += dt; if (s < 1.5) return; G.bak = null; S.de('Koca kütük yüzdü, küçücük çivi battı.', tahmin === 'civi' ? 'Bildin. Demek önemli olan büyüklük değil.' : 'Demek önemli olan büyüklük değil.'); S.devam(); };
        }
        this.ileri = function () { S.resimsil(); sec('civi'); };
      } },
    /* 2. Küçültmek işe yarar mı? */
    { gir: function () {
        sifirla('tank'); asili = { a: -3.5, b: 3.5, y: ASIL }; testere = { x: 2.5, y: -1.6 }; var self = this, bitti = false;
        S.de('Kütükten küçücük bir parça kessen, parça batar mı?', 'Kesilecek yeri seç, sonra kes.');
        topuz = S.topuz({ ad: 'Kesilecek yer', k: .45, ink: INK, ray: false, adim: .12, yer: function () { return [px(-1.3 + 1.6), py(ASIL), px(-1.3 + 3), py(ASIL)]; }, deg: function (k) { testere.x = S.ara(1.6, 3, k); } });
        testere.x = S.ara(1.6, 3, .45); S.dugme('Kes', kes);
        function kes() {
          if (bitti) return; bitti = true; self.ileri = null; S.dugme(null); topuz.tut.goster(false); var s = 0, c = null, x = testere.x;
          G.bak = function (dt) {
            s += dt; if (!c) { testere.y = s < .3 ? S.ara(-1.6, 0, S.yumusak(s / .3)) : S.ara(0, 2.05, S.yumusak((s - .3) / 1.1)) + (S.az ? 0 : Math.sin(s * 34) * .17); if (s < 1.45) return; c = kutukParca(x, 3.5, -1.3 + (x + 3.5) / 2 + .03, asili.y); c.w = -.5; c.vx = .25; asili.b = x; CIS = [c]; s = 0; return; }
            testere.y = S.ara(2.05, -1.6 - G.ustBos, S.yumusak(s / .7)); if (s < 2.6 || !dur(c, .3)) { if (s < 5) return; } G.bak = null;
            S.de('Parça da yüzdü.', 'Küçülmek hiçbir şeyi değiştirmedi. Demek önemli olan başka bir şey.'); S.devam();
          };
        }
        this.ileri = function () { S.yuru(topuz.k, .8, 800, topuz.koy, kes); };
      }, cik: function () { testere = null; } },
    /* 3. Aynı boyda küpleri suyla tart */
    { gir: function () {
        sifirla('terazi', { g: 6.3, d: 3.6, r: .8 }); ter.koy(-.976); var self = this, n = 0, mesgul = false, bekle = null;
        S.de('Bu küplerin hepsi aynı boyda. Hangileri sudan ağır?', 'Bir küpü boş kefeye koy.');
        kupler = SIRA.map(function (ad, i) {
          var k = { ad: ad, i: i, dur: 'raf', yer: rafYer(i), a: 0 };
          k.tut = S.tut({ ad: KUP[ad][1] + ' küp', cap: Math.max(64, KB * G.u + 18), cek: function (x, y) { k.yer = [x, y]; k.dur = 'el'; k.tut.yer(x, y); }, birak: function () { var p = kefe(1); if (Math.hypot(k.yer[0] - p[0], k.yer[1] - p[1] + KB * G.u / 2) < 2.3 * G.u) koy(k); else { k.dur = 'raf'; k.yer = rafYer(i); k.tut.yer(k.yer[0], k.yer[1]); } }, tus: function () { koy(k); }, gir: function () { koy(k); } });
          k.tut.yer(k.yer[0], k.yer[1]); if (i) k.tut.davet(false); return k;
        });
        function acik(b) { kupler.forEach(function (k) { k.tut.goster(b && k.dur === 'raf'); }); }
        function koy(k) {
          if (mesgul || k.dur === 'kefe') return; mesgul = true; k.dur = 'kefe'; k.yer = null; tart = k.ad; acik(false); ter.v += KUP[k.ad][0] > 1 ? 3 : 1; var hafif = KUP[k.ad][0] < 1; n++;
          S.sonra(1000, function () {
            var s = KUP[k.ad][1] + ', aynı boydaki sudan ' + (hafif ? 'hafif.' : 'ağır.');
            if (n < 3) { S.de(s); S.sonra(1100, function () { at(k); }); }
            else { S.de(s, 'Suda ne yapar?'); bekle = function (i) { bekle = null; at(k, i); }; S.secenek(['Yüzer', 'Batar'], function (i) { if (bekle) bekle(i); }); }
          });
        }
        function at(k, bil) {                                     // kefeden suya: yay çizerek suyun üstüne, oradan serbest
          var p = kefe(1), h = 0, x = [-2.2, -.74, .74, 2.2][k.i], hafif = KUP[k.ad][0] < 1; tart = null; k.dur = 'ucus'; k.yer = [p[0], p[1] - KB * G.u / 2]; var bas = k.yer.slice();
          G.bak = function (dt) {
            h = Math.min(1, h + dt / .62); var u = S.yumusak(h), X = px(x), Y = py(TK.r + 1.05); k.yer = [S.ara(bas[0], X, u), S.ara(bas[1], Y, u) - Math.sin(u * Math.PI) * G.u * (S.dik ? .1 : 1)]; if (h < 1) return;
            var c = govde([[-KB / 2, -KB / 2], [KB / 2, -KB / 2], [KB / 2, KB / 2], [-KB / 2, KB / 2]], KUP[k.ad][0], function (g, u) { kupCiz(g, u, k.ad); }); c.x = x; c.y = TK.r + 1.05; c.serit = x; c.a = .06; c.der = 1.4; if (!hafif) c.suruk = 1.7; CIS.push(c); k.yer = null; k.dur = 'su'; var s = 0;
            G.bak = function (dt) { s += dt; if (s < (hafif ? 2 : 1.6)) return; G.bak = null; sonuc(k, hafif, bil); };
          };
        }
        function sonuc(k, hafif, bil) {
          mesgul = false; if (n < 4) { S.de((bil !== undefined && (bil === 0) === hafif ? 'Bildin, ' : '') + (bil !== undefined && (bil === 0) === hafif ? (hafif ? 'yüzdü.' : 'battı.') : hafif ? 'Yüzdü.' : 'Battı.'), n < 3 ? 'Şimdi başka bir küp tart.' : 'Son küpü de tart.'); acik(true); return; }
          self.ileri = null; S.de('Aynı boydaki sudan hafifse yüzüyor, ağırsa batıyor.', bil !== undefined && (bil === 0) === hafif ? 'Terazi sana suda ne olacağını önceden söyledi.' : 'Terazi suda ne olacağını önceden söylüyor.'); S.devam();
        }
        this.ileri = function () {
          if (bekle) { S.secenek(null); bekle(KUP[tart][0] < 1 ? 0 : 1); return true; } if (mesgul) return true; var k = kupler.filter(function (q) { return q.dur === 'raf'; })[0]; if (!k) return true;
          var p = k.yer.slice(), q = kefe(1); S.yuru(0, 1, 700, function (u) { if (k.dur === 'kefe') return; k.yer = [S.ara(p[0], q[0], u), S.ara(p[1], q[1] - KB * G.u / 2, u)]; k.tut.yer(k.yer[0], k.yer[1]); }, function () { koy(k); }); return true;
        };
      } },
    /* 4. Asılı bırak: yoğunluk */
    { gir: function () {
        sifirla('tank'); hedef = true; TK = { g: 10.6, d: 5.7, r: .7 }; yerles(); var self = this, bitti = false, s = 0, c = govde([[-KB4 / 2, -KB4 / 2], [KB4 / 2, -KB4 / 2], [KB4 / 2, KB4 / 2], [-KB4 / 2, KB4 / 2]], 1.5, kup4Ciz); sayi = 30; c.x = 0; c.y = -TK.d + KB4 / 2; c.serit = 0; c.suruk = 1.5; c.degdi = true; c.sub = c.A; c.der = 1; CIS = [c]; G.c4 = c;
        S.de('Küpü kesik çizginin içinde asılı bırak.', 'Boyu hep aynı. Her nokta bir parça madde.');
        topuz = S.topuz({ ad: 'Küpün içindeki madde', k: (30 - 8) / 24, ink: INK, ray: '#B98AA0', adim: 1 / 24, yer: rayYer, deg: function (k) { sayi = Math.round(8 + 24 * k); c.rho = sayi / SUN; } });
        G.bak = function (dt) {
          c.w -= c.a * 5 * dt; c.w *= 1 - 2 * dt; var orta = Math.abs(c.y + TK.d / 2); if (bitti) { c.vy += (-TK.d / 2 - c.y) * 2.5 * dt; c.vy *= 1 - 2.2 * dt; return; }
          s = Math.abs(sayi - SUN) < 1.5 && orta < 1.05 && Math.abs(c.vy) < .55 ? s + dt : 0; if (s > 1.1) tam();
        };
        function tam() { if (bitti) return; bitti = true; self.ileri = null; topuz.koy((SUN - 8) / 24); topuz.tut.goster(false); hedef = 'oldu'; S.de('Oldu! İçindeki madde, aynı boydaki sudaki kadar.', 'Aynı yere sığan madde miktarına yoğunluk denir.'); S.devam(); }
        var asil = G.bak;
        this.ileri = function () { if (!bitti) { var yon = c.y > -TK.d / 2 ? -1 : 1, y = false; S.yuru(topuz.k, (SUN - 3 * yon - 8) / 24, 900, topuz.koy); S._yol = S.t + 6; G.bak = function (dt) { if (!y && (c.y + TK.d / 2) * yon > -.7) { y = true; topuz.koy((SUN - 8) / 24); } asil(dt); }; } return true; };   // küp alttaysa hafifletir, üstteyse ağırlaştırır
      } },
    /* 5. Son soru */
    { son: true, gir: function () {
        sifirla('gemi'); S.de('Demirden yapılmış koca gemi neden batmıyor?', 'Yanındakiyle konuş. İpucu: Geminin içinde ne var?');
        S.bitir({ devam: [{ ad: 'Yoğunluk laboratuvarı', baslik: 'PhET: Yoğunluk', phet: 'https://phet.colorado.edu/sims/html/density/latest/density_tr.html' }] });
      } }
  ];
  S.kur({ sutun: true, kagit: KAGIT, altyazi: INK, yazi: INK, odak: INK, yerles: yerles, ciz: ciz, adimlar: adimlar });
  window.__D = { G: G, suIle: suIle, CIS: function () { return CIS; }, hy: hy, kefe: kefe, kup: function () { return kupler; }, sayi: function () { return sayi; }, topuz: function () { return topuz; }, batanKesri: function (i) { var c = CIS[i]; return c.sub / c.A; }, damla: function () { return damla.length; } };
})();

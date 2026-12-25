// başlık: Küçük çocuk babasını tahterevallide nasıl kaldırır?
// araç
(function () {
  'use strict';
  var KAGIT = '#BFE08E', INK = '#1F3B12', TUT = '#FF7033', BEYAZ = '#FFFFFF', TEPE = '#AED87B', CIM = '#93C75F', CIM2 = '#84BA50', GOLGE = '#9DCD69', TAHTA = '#FFE08A', TAHTA2 = '#F3C453', MAVI = '#3D78B8', DEMIR = '#C6CFE4', DEMIR2 = '#8D99BC', MINDER = '#5B8F8A', ODUN = '#B98352', ODUN2 = '#8F5F37', KESIT = '#EBCB99', KAYA = '#AEB5A8', KAYA2 = '#8F978B', KAYA3 = '#CDD3C6', KIZIL = '#C2415B', FARE = '#A9A3B8', PEMBE = '#E9A3AC';
  var BABA = { ust: '#2F6E8E', sac: '#3A2A20', alt: '#4A3B57', biyik: true }, KIZ = { tip: 'topuz', ust: '#C2415B', sac: '#2E211B', alt: '#3E5C8A' }, IKILI = [{ tip: 'kivir', ust: '#7259B8', ten: '#B97B4E', sac: '#23180F', alt: '#4B4A78' }, { tip: 'uzun', ust: '#3F8F8A', sac: '#7A4A22', alt: '#5C4A3A' }];
  var G = {}, sahne = 'tahta', T = { a: 0, v: 0, kilit: false, vurgu: null }, B = [], tahmin = null, vurgu = 0, takoz = 0, kalas = null, kapi = null, kol = null;
  function r2(a, x, y) { var c = Math.cos(a), s = Math.sin(a); return [x * c - y * s, x * s + y * c]; }

  /* ---- insan: kalçası, elleri ve ayakları istenen yere konur, dizler ve dirsekler kendiliğinden bükülür. Oranlar S.cocuk ile aynı ---- */
  function eklem(a, c, u, s) { var x = c[0] - a[0], y = c[1] - a[1], d = Math.hypot(x, y) || 1, D = Math.min(d, u * 1.996), X = x / d, Y = y / d, h = Math.sqrt(u * u - D * D / 4); return [a, [a[0] + X * D / 2 - s * Y * h, a[1] + Y * D / 2 + s * X * h], [a[0] + X * D, a[1] + Y * D]]; }
  function uzuv(g, L, k, renk, w, egri) { [[k + 2 * w, INK], [k, renk]].forEach(function (c) { g.strokeStyle = c[1]; g.lineWidth = c[0]; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(L[0][0], L[0][1]); if (egri) g.quadraticCurveTo(2 * L[1][0] - (L[0][0] + L[2][0]) / 2, 2 * L[1][1] - (L[0][1] + L[2][1]) / 2, L[2][0], L[2][1]); else { g.lineTo(L[1][0], L[1][1]); g.lineTo(L[2][0], L[2][1]); } g.stroke(); }); }
  // o: x, y kalça; b boy; yon 1 sağa bakar; el, ayak: ikişer nokta (0 arkadaki). kat 0: tahtanın arkasında kalan bacak, 1: geri kalanı
  function insan(g, o, kat) {
    var b = o.b, t = o.tip, w = Math.max(2.4, b * .022), y = o.yon, e = o.egim || 0;
    function P(x, z) { var q = r2(e, x * b, -z * b); return [o.x + q[0], o.y + q[1]]; }
    function bacak(i) { var f = o.ayak[i], L = eklem(P((i ? .035 : -.035) * y, .02), [f[0], f[1] - .07 * b], .19 * b, -y); uzuv(g, L, .1 * b, t.alt, w); S.kart(g, L[2][0] - (y > 0 ? .062 : .093) * b, L[2][1] + .004 * b, .155 * b, .066 * b, .03 * b, INK); }
    function kolu(i) { uzuv(g, eklem(P((i ? .1 : -.1) * y, .3), o.el[i], .19 * b, o.dirsek || y), .062 * b, t.ten || '#E9B48C', w, true); }
    if (!kat) { bacak(0); return; } kolu(0); S.sekil(g, [P(-.14, .36), P(.14, .36), P(.18, -.025), P(-.18, -.025)], t.ust, INK, w); if (!o.arkada) bacak(1); kolu(1);
    var K = P(.02 * y, .49), yz = {}, k; for (k in t) yz[k] = t[k]; yz.ink = INK; yz.bak = o.bak || [y * .8, 0]; yz.agiz = o.agiz; yz.saskin = o.saskin; g.save(); g.translate(K[0], K[1]); g.rotate(e); S.yuz(g, 0, 0, .135 * b, yz);
    if (t.biyik) { var r = .135 * b, X = yz.bak[0] * .16 * r, Y = r * .34; g.beginPath(); g.moveTo(X, Y - r * .08); g.bezierCurveTo(X + r * .2, Y - r * .2, X + r * .46, Y - r * .02, X + r * .52, Y + r * .16); g.bezierCurveTo(X + r * .34, Y + r * .16, X + r * .14, Y + r * .14, X, Y + r * .06); g.bezierCurveTo(X - r * .14, Y + r * .14, X - r * .34, Y + r * .16, X - r * .52, Y + r * .16); g.bezierCurveTo(X - r * .46, Y - r * .02, X - r * .2, Y - r * .2, X, Y - r * .08); g.fillStyle = t.sac; g.fill(); } g.restore();
  }

  /* ---- park ---- */
  function agac(g, x, y, b, cam) { g.fillStyle = GOLGE; g.fillRect(x - b * .035, y - b * .45, b * .07, b * .5); if (cam) [[.14, .3], [.38, .25], [.6, .19]].forEach(function (k) { S.sekil(g, [[x - b * k[1], y - b * k[0]], [x + b * k[1], y - b * k[0]], [x, y - b * (k[0] + .4)]], GOLGE, GOLGE, b * .03); }); else [[-.19, .5, .19], [.19, .5, .19], [0, .72, .23]].forEach(function (k) { S.daire(g, x + b * k[0], y - b * k[1], b * k[2], GOLGE); }); }
  function park(g, yer, b) {
    var W = S.w, y = yer - b * .3; g.fillStyle = KAGIT; g.fillRect(0, 0, W, S.h); g.fillStyle = TEPE; g.beginPath(); g.moveTo(0, S.h); g.lineTo(0, y - b * .5); g.bezierCurveTo(W * .2, y - b * .95, W * .36, y - b * .3, W * .55, y - b * .42); g.bezierCurveTo(W * .75, y - b * .55, W * .86, y - b * .95, W, y - b * .6); g.lineTo(W, S.h); g.closePath(); g.fill();
    agac(g, W * .06, y, b * 1.7); agac(g, W * (S.dik ? .3 : .235), y, b * 1.45, true); agac(g, W * (S.dik ? .72 : .665), y, b * 1.3); agac(g, W * .93, y, b * 1.75, true);
    g.fillStyle = CIM; g.fillRect(0, y, W, S.h - y); g.strokeStyle = CIM2; g.lineWidth = Math.max(2.4, b * .022); g.lineCap = 'round'; var r = S.rasgele(23), i, n = Math.round(W / 90) + 4; g.beginPath(); for (i = 0; i < n; i++) { var x = r() * W, q = y + b * .12 + r() * (S.h - y - b * .2), k = b * .05; g.moveTo(x - k, q - k); g.lineTo(x, q); g.lineTo(x + k, q - k * 1.3); } g.stroke();
  }

  /* ---- Tahterevalli: a > 0 sağ uç aşağıda. Dönmeyi ağırlık x uzaklık belirler; tahtanın kendisi ortadan azıcık sallanır (denge kararlı olsun diye). ---- */
  function fark() { return B.reduce(function (s, p) { return s + p.m * p.x; }, 0); }
  function sinirAci() { var a = 0, i; for (i = 0; i < 6; i++) a = Math.asin((G.H - 2 - G.d / 2 * Math.cos(a)) / G.L); return a; }
  function salla(dt) {
    if (T.kilit) { T.v = 0; T.a += (0 - T.a) * Math.min(1, dt * 7); return; }
    var n = Math.max(1, Math.ceil(dt / .004)), h = dt / n, I = B.reduce(function (s, p) { return s + p.m * p.x * p.x; }, 7), F = fark();
    while (n--) { T.v += (26 * (F * Math.cos(T.a) - 2 * Math.sin(T.a)) / I - 1.1 * T.v) * h; T.a += T.v * h; if (T.a > G.am) { T.a = G.am; T.v *= -.22; } if (T.a < -G.am) { T.a = -G.am; T.v *= -.22; } }
  }
  function ustu(x, y) { var q = r2(T.a, x * G.u, y); return [G.cx + q[0], G.cy + q[1]]; }
  function tutulur(p) { return p.T && p.T.acik; }
  function binici(g, p, kat) {                                    // tahtaya ata biner gibi oturur: bir bacağı arkada, bir bacağı önde
    var b = p.b, y = p.yon, q = ustu(p.x, -G.d / 2 - b * .115), e = T.a * .35, yerde = S.sinir((q[1] + .4 * b - G.yer) / (.34 * b), 0, 1), s = S.az || yerde > 0 ? 0 : Math.sin(S.t * 2.4 + p.x) * .025, uz = Math.min(G.yer, q[1] + .4 * b), t = ustu(p.x, -G.d / 2 - b * .2);
    var kol = p.sarilir ? [q[0] + y * b * .33, q[1] - b * .1] : [t[0] + y * b * .29, t[1]];
    insan(g, { x: q[0], y: q[1], b: b, yon: y, egim: e, tip: p.tip, el: [kol, kol], ayak: [[q[0] + y * (.05 + .2 * yerde - s) * b, uz], [q[0] + y * (.12 + .22 * yerde + s) * b, uz]], agiz: p.agiz, saskin: p.saskin }, kat);
  }
  function minder(g, x, b, yon, renk, en) {                       // oturulan yer ve tutamağı
    var w = Math.max(2.4, b * .022), k = -G.d / 2; g.save(); g.translate(G.cx, G.cy); g.rotate(T.a); x *= G.u; if (!en) { S.kart(g, x + yon * b * .29 - b * .022, k - b * .2, b * .044, b * .2, 2, renk, INK, w); S.daire(g, x + yon * b * .29, k - b * .2, b * .042, renk, INK, w); }
    S.kart(g, x - (en || b * .34) / 2, k - b * .062, en || b * .34, b * .075, b * .03, renk, INK, w); g.restore();
  }
  function takozCiz(g) { [-1, 1].forEach(function (s) { var x = G.cx + s * G.u * (5.4 + takoz * 1.9), h = G.H - G.d / 2, k = G.u * .42, w = G.w; if (takoz > .98) g.globalAlpha = 1; S.sekil(g, [[x - k, G.yer], [x + k, G.yer], [x + k * .45, G.yer - h], [x - k * .45, G.yer - h]], ODUN, INK, w); g.strokeStyle = ODUN2; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - k * .5, G.yer - h * .28); g.lineTo(x + k * .5, G.yer - h * .28); g.moveTo(x - k * .32, G.yer - h * .62); g.lineTo(x + k * .32, G.yer - h * .62); g.stroke(); }); }
  function bayrak(g) {                                            // tahmin: tahtanın hiç örtmeyeceği kadar yüksekte
    var b = G.pk; g.font = '400 ' + b * .3 + 'px Lexend, "Segoe UI", sans-serif'; var en = g.measureText(tahmin).width + b * .33, y = Math.min(G.yer - G.H - G.d - en * Math.tan(G.am) - 8, S.dik ? G.cy - G.bb * .47 : 1e4) + b * .47; g.strokeStyle = INK; g.lineWidth = Math.max(3.5, b * .06); g.lineCap = 'round'; g.beginPath(); g.moveTo(G.cx, G.yer - 4); g.lineTo(G.cx, y); g.stroke(); S.pankart(g, G.cx, y, b, tahmin, INK, 1);
  }
  function tahtaSahne(g, dt) {
    salla(dt); vurgu += ((T.vurgu ? 1 : 0) - vurgu) * Math.min(1, dt * 5); takoz += ((T.kilit ? 0 : 1) - takoz) * Math.min(1, dt * 9);
    park(g, G.yer, G.bc); if (G.bak) G.bak(dt);
    var w = G.w, L = G.L, d = G.d, cx = G.cx, cy = G.cy, y = G.yer, i, s;
    if (tahmin) bayrak(g); if (G.takoz) takozCiz(g);
    S.sekil(g, [[cx - .035 * L, cy], [cx + .035 * L, cy], [cx + .15 * L, y], [cx + .1 * L, y], [cx, cy + G.H * .34], [cx - .1 * L, y], [cx - .15 * L, y]], MAVI, INK, w);
    B.forEach(function (p) { binici(g, p, 0); if (p.T) { var q = ustu(p.x, -G.d / 2 - p.b * .3); p.T.yer(q[0], q[1]); } });
    g.save(); g.translate(cx, cy); g.rotate(T.a); S.kartYolu(g, -L, -d / 2, 2 * L, d, d * .28); g.fillStyle = TAHTA; g.fill(); g.save(); g.clip();
    for (s = -1; s < 2; s += 2) for (i = 0; i < 7; i++) if (i % 2) { g.fillStyle = TAHTA2; g.fillRect(s > 0 ? i * G.u : -(i + 1) * G.u, -d, G.u, 2 * d); }
    if (vurgu > .01) { var x0 = T.vurgu[0] * G.u, x1 = T.vurgu[1] * G.u; g.globalAlpha = vurgu; g.fillStyle = BEYAZ; g.fillRect(x0, -d, x1 - x0, 2 * d); g.globalAlpha = 1; } g.restore();
    g.strokeStyle = INK; g.lineWidth = Math.max(1.8, w * .62); g.beginPath(); for (i = -6; i <= 6; i++) { g.moveTo(i * G.u, -d / 2); g.lineTo(i * G.u, d / 2); } g.stroke(); S.kart(g, -L, -d / 2, 2 * L, d, d * .28, null, INK, w); g.restore();
    B.forEach(function (p) { if (!p.arkadaki) minder(g, p.ortak ? -2 : p.x, p.b, p.yon, tutulur(p) ? TUT : MINDER, p.ortak ? G.u * 1.25 + p.b * .3 : 0); }); B.forEach(function (p) { binici(g, p, 1); });
    S.daire(g, cx, cy, d * .62, DEMIR, INK, w); S.daire(g, cx, cy, d * .18, INK);
  }
  function bin(tip, m, x, b, yon, ad) { var p = { tip: tip, m: m, x: x, b: b, yon: yon, agiz: 1 }; if (ad) { p.T = S.tut({ ad: ad, cap: Math.max(62, b * .62), cek: function (X, Y) { var q = r2(-T.a, X - G.cx, Y - G.cy); surukle(p, q[0] / G.u); }, tus: function (dx, dy) { surukle(p, p.x + dx * (p.adim || .5), true); } }); } B.push(p); return p; }
  function surukle(p, x, tus) { var s = x < 0 ? -1 : 1; if (s !== -p.yon) x = 0; x = Math.abs(x); p.x = -p.yon * S.sinir(p.adim ? Math.round(x) : x, p.enaz || 1, 6); if (p.oldu) p.oldu(); }

  /* ---- Kaya ile kalas: çocuğun ağırlığı 1, kayanın kalasa bindirdiği yük YUK. Kalas, desteğin (kütüğün) tepesinde döner; uzunluklar kalas boyunun oranı. ---- */
  var YUK = 1.75, GEREK = .24;                                   // destek GEREK'ten uzaksa top çıkacak kadar yükselir, 1 / (1 + YUK)'ten uzaksa hiç kalkmaz
  function kUclar(s, a) { var r = G.kr, T0 = [G.kx + s * G.P + r * Math.sin(a), G.yer - r - r * Math.cos(a)], c = Math.cos(a), n = Math.sin(a), l = s * G.P, q = G.P - l; return { t: T0, sol: [T0[0] - l * c, T0[1] - l * n], sag: [T0[0] + q * c, T0[1] + q * n] }; }
  function kDur(s) { var a = 0, i; for (i = 0; i < 7; i++) a = Math.asin(S.sinir((G.ke - G.kr * (1 + Math.cos(a))) / (s * G.P), -.9, .9)); return a; }          // kalasın ucu kayanın altına değiyor
  function kSon(s) { var a = 0, i; for (i = 0; i < 7; i++) a = Math.asin((G.kr * (1 + Math.cos(a)) - G.P * .035) / ((1 - s) * G.P)); return a; }                    // öteki uç yere indi
  function kalkis(s, a) { return (G.yer - kUclar(s, a).sol[1]) - G.ke; }
  function kayaAcisi() { return Math.asin(S.sinir(kalkis(kalas.s, kalas.a) / (G.Rw * .9), 0, .6)); }
  function kalasAdim(dt) {
    var K = kalas, n = Math.max(1, Math.ceil(dt / .004)), h = dt / n, e = kDur(K.s), f = kSon(K.s), s = K.s; if (!K.kos) { K.a = e; K.v = 0; }
    else while (n--) { var yuk = K.bin > .97 ? 1 : 0, M = yuk * (1 - s) - YUK * s, M = !K.v && M > 0 && M < .012 ? 0 : M, I = yuk * (1 - s) * (1 - s) + YUK * s * s + .16; K.v += (3.6 * M * Math.cos(K.a) / I - .9 * K.v) * h; K.a += K.v * h; if (K.a < e) { K.a = e; K.v = 0; } if (K.a > f) { K.a = f; K.v *= -.12; } }
    K.bin += S.sinir((K.binsin ? 1 : 0) - K.bin, -dt * 3.2, dt * 2.7);
  }
  function kayaCiz(g, a) {
    var R = G.Rw, h = (G.ke + G.kk) / R, w = G.w * 1.15; g.save(); g.translate(G.kx - R * .9, G.yer); g.rotate(-a); var P = function (L) { return L.map(function (p) { return [p[0] * R, -p[1] * R]; }); };
    var D = [[0, 0], [-.05, .2], [-.01, .46], [.13, .7], [.36, .83], [.62, .79], [.87, .64], [1.02, .45], [1.04, h + .05], [.98, h], [.6, h], [.52, 0]]; S.sekil(g, P(D), KAYA); S.sekil(g, P([[0, 0], [-.05, .2], [-.01, .46], [.12, .3], [.2, 0]]), KAYA2); S.sekil(g, P([[-.01, .46], [.13, .7], [.36, .83], [.62, .79], [.5, .62], [.26, .6]]), KAYA3); S.sekil(g, P([[1.02, .45], [1.04, h + .05], [.98, h], [.6, h], [.7, h + .09], [.9, .47]]), KAYA2);
    g.strokeStyle = KAYA2; g.lineWidth = w * .9; g.lineCap = 'round'; S.sekil(g, P([[.36, .42], [.45, .33], [.43, .2]]), null, KAYA2, w * .9, true); S.sekil(g, P([[.62, .55], [.7, .5]]), null, KAYA2, w * .9, true); S.sekil(g, P(D), null, INK, w); g.restore();
  }
  function topCiz(g, x, y, rx, ry, a) {                           // deniz topu: altı dilim
    var R = [KIZIL, BEYAZ, MAVI, BEYAZ, '#F2C14E', BEYAZ], i; g.save(); g.translate(x, y); g.scale(rx, ry); g.rotate(a); for (i = 0; i < 6; i++) { g.beginPath(); g.moveTo(.12, -.1); g.arc(0, 0, 1, i * Math.PI / 3, (i + 1) * Math.PI / 3 + .02); g.closePath(); g.fillStyle = R[i]; g.fill(); } g.restore(); g.save(); g.translate(x, y); g.rotate(0); S.oval(g, 0, 0, rx, ry, 0, null, INK, G.w); var q = r2(a, .12, -.1); S.oval(g, q[0] * rx, q[1] * ry, rx * .16, ry * .16, 0, BEYAZ, INK, G.w * .8); g.restore();
  }
  function kayaSahne(g, dt) {
    var K = kalas, w = G.w; if (G.bak) G.bak(dt); kalasAdim(dt); park(g, G.yer, G.bk); var U = kUclar(K.s, K.a), a = kayaAcisi(), R = G.Rw, xb = G.kx - R * .9 + R * .74, bosluk = (G.ke + G.kk) * Math.cos(a) + R * .74 * Math.sin(a), rt = G.top / 2;
    // top: kaya bastırdığı sürece ezik; yeterince kalkınca yuvarlanıp çıkar
    var ry = Math.min(rt, bosluk / 2 - 1), rx = rt * (1 + .75 * (1 - ry / rt)), tx = xb + (K.topX || 0), titre = K.takildi && !S.az ? Math.sin(S.t * 34) * 2.2 : 0;
    if (!K.cikti) topCiz(g, tx + titre, G.yer - ry, rx, ry, .4);
    kayaCiz(g, a);
    var c = Math.cos(K.a), s = Math.sin(K.a), k = G.kk, b = G.bk, sx = U.sag[0] - c * b * .2, sy = U.sag[1] - s * b * .2, ot = [sx + s * (k + b * .05), sy - c * (k + b * .05)], dur = [U.sag[0] - b * .12, G.yer - b * .435], q = S.yumusak(K.bin);
    var hx = S.ara(dur[0], ot[0], q), hy = S.ara(dur[1], ot[1], q) - Math.sin(q * Math.PI) * b * .3, yerde = S.sinir((hy + .4 * b - G.yer) / (.34 * b), 0, 1), uz = Math.min(G.yer, hy + .435 * b), sal = S.az || K.bin < 1 || yerde > 0 ? 0 : Math.sin(S.t * 5) * .05, el = [U.sag[0] - c * b * .44 + s * k, U.sag[1] - s * b * .44 - c * k];
    var o = { x: hx, y: hy, b: b, yon: -1, tip: KIZ, el: [S_ara(q, [hx + .21 * b, hy + .04 * b], el), S_ara(q, [hx - .21 * b, hy + .04 * b], el)], ayak: [[hx + S.ara(.08, -.05 - .2 * yerde + sal, q) * b, uz], [hx - S.ara(.08, .12 + .22 * yerde + sal, q) * b, uz]], agiz: K.cikti ? 1 : K.binsin ? .1 : 1, bak: [-.9, 0] };
    if (q > .5) insan(g, o, 0);
    // destek: kütük; üstünde kalas
    var X = G.kx + K.s * G.P, r = G.kr; S.daire(g, X, G.yer - r, r, ODUN, INK, w); S.daire(g, X, G.yer - r, r * .8, KESIT); g.strokeStyle = ODUN; g.lineWidth = Math.max(1.6, w * .55); g.beginPath(); g.arc(X, G.yer - r, r * .6, 0, 6.3); g.stroke(); if (!kol || !kol.tut.acik) { g.beginPath(); g.arc(X, G.yer - r, r * .36, 0, 6.3); g.stroke(); S.daire(g, X, G.yer - r, r * .1, ODUN); }
    g.save(); g.translate(U.sol[0], U.sol[1]); g.rotate(K.a); S.kart(g, -G.P * .02, -k, G.P * 1.02, k, k * .2, TAHTA2, INK, w); g.strokeStyle = '#C99632'; g.lineWidth = Math.max(1.5, w * .55); g.lineCap = 'round'; g.beginPath(); g.moveTo(G.P * .06, -k * .62); g.lineTo(G.P * .4, -k * .62); g.moveTo(G.P * .48, -k * .36); g.lineTo(G.P * .92, -k * .36); g.stroke(); g.restore();
    if (kol) kol.ciz(g); if (q <= .5) insan(g, o, 0); insan(g, o, 1);
    if (K.cikti) { var z = K.topZ || 0; topCiz(g, tx, G.yer - rt - z, rt, rt, .4 + (K.topX || 0) / rt); }
  }
  function S_ara(k, a, b) { return [S.ara(a[0], b[0], k), S.ara(a[1], b[1], k)]; }

  /* ---- Kapı, yukarıdan: fare hep aynı kuvvetle iter. Paslı menteşe ancak kuvvet x uzaklık yeterliyse döner. Geniş ekranda sahne çeyrek tur döner. ---- */
  var ESIK = .64, KAYMA = .5;                                    // duran menteşe daha çok tutar: kıpırdadıktan sonra daha kolay döner
  function kapiNokta(x, y) { return G.yan ? [G.mx - y, G.my + x] : [G.mx + x, G.my + y]; }
  function kapiAdim(dt) {
    var K = kapi, n = Math.max(1, Math.ceil(dt / .005)), h = dt / n; if (K.bitti) return; while (n--) { var M = K.r - (K.v > 0 ? KAYMA : ESIK); if (M > 0 || K.v > 0) K.v = Math.max(0, K.v + (3.2 * M - .25 * K.v) * h); K.a = Math.min(K.son, K.a + K.v * h); if (K.a >= K.son) K.v = 0; }
    K.zor = K.v < .02 && K.a < K.son ? Math.min(1, K.zor + dt * 3) : Math.max(0, K.zor - dt * 5);
  }
  function fareYeri() { var K = kapi, x = K.r * G.D, y = G.kd / 2 + G.m * .56, c = Math.cos(-K.a), s = Math.sin(-K.a); return [x * c - y * s, x * s + y * c]; }
  function fareCiz(g, x, y, m, a, kos) {
    var w = Math.max(2.4, m * .035), t = S.az ? 0 : S.t, k = kos ? Math.sin(t * 22) * .05 : 0, s = kos ? Math.sin(t * 9) * .1 : 0; g.save(); g.translate(x, y); g.rotate(a); g.scale(m, m); w /= m; g.lineCap = g.lineJoin = 'round';
    [[.075 + 2 * w, INK], [.075, PEMBE]].forEach(function (c) { g.strokeStyle = c[1]; g.lineWidth = c[0]; g.beginPath(); g.moveTo(0, .5); g.bezierCurveTo(.02 + s, .72, -.26 + s, .7, -.2 - s, .98); g.stroke(); });
    [-1, 1].forEach(function (d) { S.oval(g, d * .27, .4 + d * k, .1, .14, d * .3, PEMBE, INK, w); [[.1 + 2 * w, INK], [.1, FARE]].forEach(function (c) { g.strokeStyle = c[1]; g.lineWidth = c[0]; g.beginPath(); g.moveTo(d * .2, -.06); g.quadraticCurveTo(d * .34, -.24, d * .2, -.44 - d * k); g.stroke(); }); S.oval(g, d * .19, -.5 - d * k, .06, .05, 0, PEMBE, INK, w); });
    S.oval(g, 0, .14, .3, .42, 0, FARE, INK, w); S.oval(g, 0, .2, .13, .28, 0, '#BBB6C8'); [-1, 1].forEach(function (d) { S.daire(g, d * .2, -.2, .13, FARE, INK, w); S.daire(g, d * .2, -.2, .065, PEMBE); });
    g.beginPath(); g.moveTo(-.19, -.2); g.quadraticCurveTo(-.17, -.46, 0, -.54); g.quadraticCurveTo(.17, -.46, .19, -.2); g.quadraticCurveTo(0, -.06, -.19, -.2); g.closePath(); g.fillStyle = FARE; g.fill(); g.strokeStyle = INK; g.lineWidth = w; g.stroke(); [-1, 1].forEach(function (d) { S.daire(g, d * .085, -.35, .026, INK); }); S.daire(g, 0, -.535, .04, PEMBE, INK, w * .9); g.restore();
  }
  function peynir(g, x, y, r) {
    var w = G.w; S.daire(g, x, y, r * 1.35, BEYAZ, INK, w); S.daire(g, x, y, r * 1.08, null, '#D9DDE6', w); var P = [[-.86, -.1], [.8, -.62], [.92, .3], [-.8, .52]].map(function (p) { return [x + p[0] * r, y + p[1] * r]; });
    S.sekil(g, [P[0], P[1], P[2], P[3]], '#F2B632', INK, w); S.sekil(g, [P[0], P[1], [x + .92 * r, y - .16 * r]], '#FFDB66', INK, w); [[.1, .2, .15], [.55, .1, .1], [-.35, .27, .09]].forEach(function (h) { S.oval(g, x + h[0] * r, y + h[1] * r, h[2] * r, h[2] * r * .9, 0, '#C98A1E'); });
  }
  function kapiSahne(g, dt) {
    var K = kapi, w = G.w, D = G.D, k = G.kd, i, j; if (G.bak) G.bak(dt); kapiAdim(dt); g.fillStyle = KAGIT; g.fillRect(0, 0, S.w, S.h);
    g.strokeStyle = CIM2; g.lineWidth = Math.max(2.4, w * .8); g.lineCap = 'round'; var r = S.rasgele(9); g.beginPath(); for (i = 0; i < 40; i++) { var x = r() * S.w, y = S.ust + r() * (S.h - S.ust), q = 7 * Math.max(1, S.b); if (G.yan ? x > G.mx - G.m * 1.7 || y > S.h - 100 : y < G.my + G.m * 1.5 || y > S.h - S.altta) continue; g.moveTo(x - q, y - q); g.lineTo(x, y); g.lineTo(x + q, y - q * 1.3); } g.stroke();
    // oda: karo zemin, tahta duvar
    var R = G.oda, n = Math.round(R[2] / (G.D * .235)), e = R[2] / n, m2 = Math.round(R[3] / e), e2 = R[3] / m2, dv = G.dv; g.save(); g.beginPath(); g.rect(R[0], R[1], R[2], R[3]); g.clip(); g.fillStyle = '#FBF3DF'; g.fillRect(R[0], R[1], R[2], R[3]); g.fillStyle = '#EFE2C2'; for (i = 0; i < n; i++) for (j = 0; j < m2; j++) if ((i + j) % 2) g.fillRect(R[0] + i * e, R[1] + j * e2, e + .5, e2 + .5); g.restore();
    var uc = kapiNokta(D, 0), h0 = kapiNokta(0, 0); g.save(); g.setLineDash([2, 9]); g.strokeStyle = '#B7A67F'; g.lineWidth = Math.max(2.4, w * .8); g.beginPath(); if (G.yan) g.arc(h0[0], h0[1], D, 0, Math.PI / 2); else g.arc(h0[0], h0[1], D, -Math.PI / 2, 0); g.stroke(); g.restore();
    var p = kapiNokta(G.py[0] * D, G.py[1] * D); if (!K.yedi) peynir(g, p[0], p[1], D * .16);
    var duvar = function (x0, y0, x1, y1) { S.kart(g, Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0), Math.abs(y1 - y0), 2, ODUN, INK, w); }, a = R[0], b = R[1], c = R[0] + R[2], d = R[1] + R[3];
    duvar(a - dv, b - dv, c + dv, b); duvar(c, b - dv, c + dv, d + dv); if (G.yan) { duvar(a - dv, d, c + dv, d + dv); duvar(a - dv, b - dv, a, h0[1] - dv * .2); duvar(a - dv, uc[1] + dv * .35, a, d + dv); } else { duvar(a - dv, b - dv, a, d + dv); duvar(a - dv, d, h0[0] - dv * .2, d + dv); duvar(uc[0] + dv * .35, d, c + dv, d + dv); }
    // kapı: tahterevalli tahtası gibi eşit bölmeli
    var don = G.yan ? Math.PI / 2 : 0, ti = K.zor * (S.az ? 0 : 1); g.save(); g.translate(h0[0], h0[1]); g.rotate(don - K.a); S.kartYolu(g, 0, -k / 2, D, k, k * .25); g.fillStyle = TAHTA; g.fill(); g.save(); g.clip(); g.fillStyle = TAHTA2; for (i = 1; i < 6; i += 2) g.fillRect(i * D / 6, -k, D / 6, 2 * k); g.restore(); g.strokeStyle = INK; g.lineWidth = Math.max(1.8, w * .62); g.beginPath(); for (i = 1; i < 6; i++) { g.moveTo(i * D / 6, -k / 2); g.lineTo(i * D / 6, k / 2); } g.stroke(); S.kart(g, 0, -k / 2, D, k, k * .25, null, INK, w); g.restore();
    S.daire(g, h0[0], h0[1], k * .72, DEMIR, INK, w); S.daire(g, h0[0], h0[1], k * .22, INK); var yz = Math.max(S.dik ? 13.5 : 16, 17 * S.b); if (G.yan) S.yaz(g, 'menteşe', h0[0] - k * 1.1 - dv * .4, h0[1] - k * 1.5, yz, 'right', INK); else S.yaz(g, 'menteşe', 14, h0[1] + k * 1.9, yz, 'left', INK);
    var f = K.fx ? [K.fx, K.fy] : fareYeri(), F = kapiNokta(f[0], f[1]), fa = K.fx ? K.fa : -K.a, m = G.m, t1 = ti * Math.sin(S.t * 38) * m * .012; if (kol && kol.acik) { S.oval(g, F[0], F[1], m * .56, m * .56, 0, TUT, INK, w); kol.yer(F[0], F[1]); }
    var U = r2(don, t1, 0); fareCiz(g, F[0] + U[0], F[1] + U[1], m, don + fa, K.v > .02 || K.fx);
    if (ti > .5) { g.strokeStyle = INK; g.lineWidth = Math.max(2.2, w * .7); g.lineCap = 'round'; [-1, 1].forEach(function (s) { [.52, .68].forEach(function (z, i) { var A = r2(don + fa, s * m * z * .8, -m * (.3 - i * .06)), C = r2(don + fa, s * m * (z + .1) * .8, -m * (.42 - i * .06)); g.beginPath(); g.moveTo(F[0] + A[0], F[1] + A[1]); g.lineTo(F[0] + C[0], F[1] + C[1]); g.stroke(); }); }); }
  }

  /* ---- Makas: karton, iki ağzın arası kendi kalınlığına indiği yerde sıkışır; açı oradan hesaplanır ---- */
  function makas(g, x, y, s, yer, renk, renk2, soz) {
    var kal = s * .1, a = Math.atan(kal / 2 / (yer * s)) * (1 + (S.az ? 0 : .5 + .5 * Math.sin(S.t * 1.6)) * .1), w = Math.max(3, s * .0135), i;
    function yarim(on) {                                            // on = 1 öndeki yarı: ağzı yukarıda, sapı aşağıda
      g.save(); g.scale(1, on); g.rotate(-a); g.lineJoin = g.lineCap = 'round';
      g.beginPath(); g.moveTo(-.06 * s, .035 * s); g.lineTo(-.34 * s, .15 * s); g.lineTo(-.38 * s, .06 * s); g.lineTo(-.1 * s, -.075 * s); g.closePath(); g.fillStyle = on > 0 ? renk : renk2; g.fill(); g.strokeStyle = INK; g.lineWidth = w; g.stroke();
      g.save(); g.translate(-.56 * s, .19 * s); g.rotate(-.24); [[.235, .152, INK], [.235 - w / s, .152 - w / s, on > 0 ? renk : renk2], [.165, .085, INK], [.165 - w / s, .085 - w / s, KAGIT]].forEach(function (e) { S.oval(g, 0, 0, e[0] * s, e[1] * s, 0, e[2]); }); g.restore();
      g.beginPath(); g.moveTo(-.1 * s, .05 * s); g.lineTo(-.11 * s, -.075 * s); g.quadraticCurveTo(.05 * s, -.125 * s, .4 * s, -.118 * s); g.quadraticCurveTo(.8 * s, -.1 * s, 1.0 * s, 0); g.lineTo(.02 * s, .012 * s); g.closePath(); g.fillStyle = on > 0 ? '#DDE4EE' : '#B4BED0'; g.fill(); g.stroke(); g.beginPath(); g.moveTo(.1 * s, -.03 * s); g.lineTo(.9 * s, -.018 * s); g.strokeStyle = on > 0 ? BEYAZ : '#CFD7E4'; g.lineWidth = w * 1.1; g.stroke(); g.restore();
    }
    g.save(); g.translate(x, y); yarim(-1);
    var x0 = yer * s, x1 = 1.32 * s, n = Math.round((x1 - x0) / (kal * .62)), P = []; S.kart(g, x0, -kal / 2, x1 - x0, kal, 3, '#D9B27C', INK, w); for (i = 0; i <= n * 2; i++) P.push([x0 + w + (x1 - x0 - 2 * w) * i / (2 * n), (i % 2 ? 1 : -1) * kal * .24]); S.sekil(g, P, null, '#8F5F37', w * .75, true); g.strokeStyle = INK; g.lineWidth = w * .8; g.beginPath(); g.moveTo(x0, -kal * .3); g.lineTo(x1, -kal * .3); g.moveTo(x0, kal * .3); g.lineTo(x1, kal * .3); g.stroke();
    yarim(1); S.daire(g, 0, 0, .05 * s, DEMIR, INK, w); g.strokeStyle = INK; g.lineWidth = w; g.beginPath(); g.moveTo(-.022 * s, -.022 * s); g.lineTo(.022 * s, .022 * s); g.stroke(); g.restore(); S.yaz(g, soz, x + yer * s + (yer > .5 ? .1 : .1) * s, y + (yer > .5 ? Math.max(.24 * s, .06 * s + 15) : Math.max(.27 * s, .175 * s + 14)), Math.max(S.dik ? 14 : 16, s * .068), 'center', INK);
  }
  function makasSahne(g) { g.fillStyle = KAGIT; g.fillRect(0, 0, S.w, S.h); makas(g, G.sx, G.sy[0], G.ss, .88, KIZIL, '#9E2F4A', 'ucuyla'); makas(g, G.sx, G.sy[1], G.ss, .3, MAVI, '#2C5C92', 'dibiyle'); }

  function ciz(g, dt) { if (sahne === 'tahta') tahtaSahne(g, dt); else if (sahne === 'kaya') kayaSahne(g, dt); else if (sahne === 'kapi') kapiSahne(g, dt); else makasSahne(g); }
  function yerles() {
    var d = S.dik, k = S.kisa, W = S.w, H = S.h, alt = H - S.altta, bos = alt - S.ust;
    // tahterevalli
    G.cx = k ? W * .56 : W * .5; G.L = d ? W * .465 : k ? Math.min(W * .38, 330) : Math.min(W * .41, bos * 1.32); G.u = G.L / 6.62; G.H = G.L * (d ? .42 : k ? .2 : .235); G.d = Math.max(12, G.L * .046); G.yer = d ? alt - 14 - Math.max(0, bos - G.L * 1.75) * .55 : k ? H - 74 : alt - 8; G.cy = G.yer - G.H; G.bc = G.L * (d ? .56 : k ? .3 : .345); G.bb = G.bc * 1.45; G.w = Math.max(2.6, G.bc * .022); G.pk = Math.max(d ? 50 : 60, G.L * .13); G.am = sinirAci();
    // kaya
    if (sahne === 'kaya') { G.P = d ? W * .575 : k ? Math.min(W * .46, 400) : Math.min(W * .52, bos * 1.72); G.kx = d ? W * .325 : k ? W * .4 : W * .355; G.Rw = G.P * (d ? .54 : .5); G.kr = G.P * (d ? .085 : .068); G.kk = Math.max(11, G.P * .036); G.ke = G.kr * 1.88; G.bk = d ? W * .33 : k ? 98 : G.P * .3; G.w = Math.max(2.6, G.bk * .022); G.yer = d ? S.ust + bos * .74 : k ? H - 40 : alt - 8; var e = kalkis(GEREK, kSon(GEREK)), a = Math.asin(e / (G.Rw * .9)); G.top = (G.ke + G.kk) * Math.cos(a) + G.Rw * .74 * Math.sin(a); if (kalas && !kalas.kos) kalas.a = kDur(kalas.s); }
    // kapı: geniş ekranda menteşe yukarıda, kapı sağa açılır; telefonda menteşe solda, kapı yukarı açılır
    G.yan = !d; if (sahne === 'kapi') { G.dv = Math.max(12, (d ? W * .045 : 20 * S.b)); if (d) { G.D = Math.min(W * .62, bos * .6); G.mx = W * .16; var oy = S.ust + G.dv + 4, oh = G.D * 1.08; G.my = oy + oh + G.dv / 2; G.oda = [G.dv + 8, oy, W - 2 * G.dv - 16, oh]; G.py = [1.0, -.84]; } else { var y0 = k ? 92 : S.ust - 4, y1 = H - (k ? 14 : 30); G.D = (y1 - y0) * .66; G.my = y0 + G.dv + (y1 - y0) * .13; G.mx = W * (k ? .5 : .475) - G.dv / 2; G.oda = [W * (k ? .5 : .475), y0 + G.dv, Math.min(W * .46, G.D * 2.05), y1 - y0 - 2 * G.dv]; G.py = [.86, -(G.oda[2] / G.D) + .42]; } G.kd = Math.max(12, G.D * .056); G.m = G.D * (d ? .38 : .4); G.w = Math.max(2.6, G.D * .0125); }
    // makas
    G.ss = d ? Math.min(W * .4, bos * .5) : Math.min(W * .215, bos * (k ? .78 : .72)); G.sx = d ? W * .42 : W * .63; G.sy = d ? [S.ust + bos * .24, S.ust + bos * .77] : [S.ust + (H - S.ust) * (k ? .1 : .17), S.ust + (H - S.ust) * (k ? .68 : .67)];
    B.forEach(function (p) { p.b = p.baba ? G.bb : G.bc; if (p.T) p.T.el.style.width = p.T.el.style.height = Math.max(62, p.b * .62) + 'px', p.T.el.style.margin = -Math.max(62, p.b * .62) / 2 + 'px 0 0 ' + -Math.max(62, p.b * .62) / 2 + 'px'; }); if (kol && kol.duzelt) kol.duzelt();
  }
  function sifirla(s) { sahne = s; B = []; T = { a: 0, v: 0, kilit: false, vurgu: null }; tahmin = null; vurgu = 0; takoz = 0; kalas = null; kapi = null; kol = null; G.bak = null; G.takoz = false; yerles(); }

  var adimlar = [
    /* 1. Tahmin et: çocuk babasını kaldırabilir mi? */
    { iki: true, gir: function () {
        sifirla('tahta'); var self = this, bitti = false, secim = null, t = 0, yuruyor = false, b = bin(BABA, 3, -6, G.bb, 1, 'Baba'), c = bin(KIZ, 1, 6, G.bc, -1, 'Çocuk'); b.baba = true; b.enaz = 1.1; c.enaz = 1; T.a = -G.am; b.T.goster(false); c.T.goster(false); c.T.davet(false);
        S.de('Küçük çocuk babasını kaldırabilir mi?', 'Baba, çocuğun üç katı ağır.'); S.secenek(['Kaldıramaz', 'Kaldırır'], sec);
        function sec(i) { secim = i; tahmin = i ? 'kaldırır' : 'kaldıramaz'; b.T.goster(true); c.T.goster(true); S.de('Bir yolu var mı? Oturdukları yerleri kaydır.'); self.ileri = yap; }
        G.bak = function (dt) { b.saskin = T.a > 0; if (bitti || secim === null) return; t = T.a >= G.am - .004 ? t + dt : 0; if (t > .45) son(); };
        function son() { bitti = true; T.vurgu = [b.x, c.x]; b.T.goster(false); c.T.goster(false); S.de('Baba ortaya yaklaşınca çocuk onu kaldırdı!', secim ? 'Bildin: Yolu buymuş.' : 'Çoğu insan kaldıramaz sanır.'); S.devam(); }
        function yap() { if (bitti || yuruyor) return true; yuruyor = true; var x0 = b.x, y0 = c.x; S.yuru(0, 1, 1300, function (u) { b.x = S.ara(x0, -1.5, u); c.x = S.ara(y0, 6, u); }, function () { yuruyor = false; }); S._yol = S.t + 2.6; return true; }
        this.ileri = function () { sec(1); };
      } },
    /* 2. Dene: dengede tut */
    { gir: function () {
        sifirla('tahta'); G.takoz = true; T.kilit = true; var bitti = false, mesgul = false, t = 0, a = bin(IKILI[0], 1, -2.5, G.bc, 1), b = bin(IKILI[1], 1, -1.5, G.bc, 1), c = bin(KIZ, 1, 2, G.bc, -1, 'Tek çocuk'); a.ortak = true; a.sarilir = true; b.arkadaki = true; b.ortak = true; a.x = -2.52; b.x = -1.48; c.adim = 1; a.ortak = b.ortak = true;
        S.de('Tek çocuk nereye otursun ki tahta dengede kalsın?', 'Solda iki çocuk var, ortadan 2 çizgi ötede.'); S.dugme('Takozu çek', cek);
        function cek() { if (mesgul || bitti) return; S.dugme(null); if (S._bas === S.t && c.x !== 4) { mesgul = true; var x0 = c.x; S.yuru(0, 1, 800, function (u) { c.x = S.ara(x0, 4, u); }, birak); S._yol = S.t + 1; } else birak(); }
        function birak() { mesgul = true; c.x = Math.round(c.x); c.T.goster(false); T.kilit = false; t = 0; T.v = fark() ? 0 : .055; S._yol = S.t + 1.2; }
        G.bak = function (dt) { c.saskin = false; if (T.kilit || bitti) return; t += dt; if (!fark()) { if (t > 1.9) { bitti = true; T.vurgu = [-2, 4]; S.de('Yarı ağırlık, iki kat uzaklık: Dengede!', 'İki çocuk 2 çizgide, tek çocuk 4 çizgide.'); S.devam(); } return; } if (Math.abs(T.a) >= G.am - .004 && t > .9 && mesgul) { mesgul = false; var sol = T.a < 0; S.de(sol ? 'Sol yan ağır bastı. Tek çocuk daha uzağa otursun.' : 'Sağ yan ağır bastı. Tek çocuk ortaya yaklaşsın.'); S.sonra(1300, function () { T.kilit = true; S.sonra(550, function () { c.T.goster(true); S.dugme('Takozu çek', cek); }); }); } };
        this.ileri = function () { return true; };                 // düğme görünürken kumanda onu basar, çocuğu da doğru yere kendisi oturtur
      } },
    /* 3. Görev: kayayı kaldır, topu kurtar */
    { gir: function () {
        kalas = null; sifirla('kaya'); kalas = { s: .5, a: 0, v: 0, bin: 0, binsin: false, kos: false, cikti: false, takildi: false }; yerles(); var K = kalas, bitti = false, mesgul = false, t = 0;
        S.de('Kayanın altındaki topu kurtar.', 'Desteği kaydır, sonra bastır.');
        kol = S.topuz({ ad: 'Destek', k: (.5 - .09) / .53, ink: INK, ray: false, adim: .05, yer: function () { return [G.kx + .09 * G.P, G.yer - G.kr, G.kx + .62 * G.P, G.yer - G.kr]; }, deg: function (k) { K.s = .09 + .53 * k; } });
        S.dugme('Bastır', bas);
        function bas() { if (mesgul || bitti) return; S.dugme(null); mesgul = true; kol.tut.goster(false); if (S._bas === S.t && (K.s < .26 || K.s > .33)) S.yuru(kol.k, (.3 - .09) / .53, 900, kol.koy, otur); else otur(); }
        function otur() { K.binsin = true; K.kos = true; t = 0; S._yol = S.t + 1.5; }
        G.bak = function (dt) {
          if (!K.kos || bitti || K.bin < 1 || !K.binsin) return; t += dt; var yukselir = (1 - K.s) - YUK * K.s > .012, son = K.a >= kSon(K.s) - .003;
          if (!yukselir) { if (t > 1.3) olmadi('Kaya kıpırdamadı.', 'Desteği kayaya yaklaştır.'); return; }
          if (!son) { t = Math.min(t, 1); return; }
          if (kalkis(K.s, K.a) >= kalkis(GEREK, kSon(GEREK)) - .5) { bitti = true; S.sonra(260, cikar); } else { K.takildi = true; if (t > 2) olmadi('Kaya kalktı ama az. Top hâlâ sıkışık.', 'Desteği biraz uzaklaştır.'); }
        };
        function olmadi(a, b) { K.binsin = false; K.takildi = false; S.de(a, b); S.sonra(750, function () { K.kos = false; mesgul = false; kol.tut.goster(true); S.dugme('Bastır', bas); }); }
        function cikar() { K.cikti = true; var y = G.P * .56 + G.Rw * .16; S.yuru(0, 1, 1700, function (u) { K.topX = y * u; K.topZ = Math.abs(Math.sin(u * Math.PI * 2.5)) * G.top * .42 * (1 - u); }, function () { S.de('Top kurtuldu!', 'Destek kayaya yakınsa kaya kolay kalkar ama az yükselir.'); S.devam(); }); }
        this.ileri = function () { return true; };
      } },
    /* 4. Adını koy: kaldıraç */
    { gir: function () {
        sifirla('kapi'); kapi = { r: .36, a: 0, v: 0, son: 1.24, zor: 0, bitti: false }; var K = kapi, bitti = false, yuruyor = false, duran = 0, soylendi = false; yerles();
        S.de('Fare itiyor ama kapı kıpırdamıyor. Nereden itsin?', 'Fareyi kapı boyunca kaydır.');
        kol = S.tut({ ad: 'Fare', cap: Math.max(72, G.m * 1.1), cek: function (x, y) { var X = G.yan ? y - G.my : x - G.mx, Y = G.yan ? G.mx - x : y - G.my, q = r2(K.a, X, Y); K.r = S.sinir(q[0] / G.D, .12, .96); }, tus: function (dx, dy) { K.r = S.sinir(K.r + (dx + dy > 0 ? 1 : -1) * .08, .12, .96); } });
        G.bak = function (dt) {
          if (bitti) return; if (K.a >= K.son - .002) { bitti = K.bitti = true; kol.goster(false); kos(); return; }
          duran = K.v < .02 && !kol.tutuldu && Math.abs(K.r - .36) > .04 ? duran + dt : 0; if (duran > .9 && !soylendi) { soylendi = true; S.de('Burada da gücü yetmedi. Nereden itsin?', 'Fareyi kapı boyunca kaydır.'); }
        };
        function kos() { var f = fareYeri(), h = [G.py[0] * G.D - (G.yan ? 0 : G.D * .05), G.py[1] * G.D + G.D * .42], a0 = -K.a; S.yuru(0, 1, 900, function (u) { K.fx = S.ara(f[0], h[0], u); K.fy = S.ara(f[1], h[1], u) - Math.sin(u * Math.PI) * G.D * .06; K.fa = S.ara(a0, 0, u); }, function () { S.de('Menteşeden uzakta küçük kuvvet yetti.', 'Böyle çalışan araçlara kaldıraç denir.'); S.devam(); }); }
        this.ileri = function () { if (!bitti && !yuruyor) { yuruyor = true; S.yuru(K.r, .94, 1000, function (r) { if (!bitti) K.r = r; }, function () { yuruyor = false; }); S._yol = S.t + 2.4; } return true; };
      } },
    /* 5. Son soru */
    { son: true, gir: function () {
        sifirla('makas'); S.de('Kalın kartonu makasın ucuyla mı kesersin, dibiyle mi?', 'Yanındakiyle konuş, sonra dene.');
        S.bitir({ devam: [{ ad: 'Denge oyunu', baslik: 'PhET: Denge Hareketi', phet: 'https://phet.colorado.edu/sims/html/balancing-act/latest/balancing-act_tr.html?screens=3' }] });
      } }
  ];
  S.kur({ kagit: KAGIT, altyazi: INK, yazi: INK, odak: INK, yerles: yerles, ciz: ciz, adimlar: adimlar });
  window.__D = { G: G, T: function () { return T; }, B: function () { return B; }, kalas: function () { return kalas; }, kapi: function () { return kapi; }, kDur: kDur, kSon: kSon, kalkis: kalkis, fark: fark, ustu: ustu, insan: insan, minder: minder, YUK: YUK, GEREK: GEREK };
})();

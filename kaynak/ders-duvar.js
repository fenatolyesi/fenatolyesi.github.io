// başlık: Balon duvara neden yapışır?
// araç
(function () {
  'use strict';
  var KAGIT = '#CBE3B4', INK = '#1F3A1C', TUT = '#FF7033', BEYAZ = '#FFFFFF', ARTI = '#C8324B', EKSI = '#2F62B5', YER = '#A5C688', YER2 = '#94B878', DUV = '#F7EEDC', DUV2 = '#C9B795', TEN = '#E9B48C', SAC = '#5A3828', KAZAK = '#7C5AA8', PANT = '#35507E', METAL = '#C9CFDD', PIRINC = '#E3B55B', SU = '#63B7E6', CAM = 'rgba(255,255,255,.45)', MOR = '#8E6BBF';
  var G = {}, sahne = 'oda', tahmin = null, F = 520, WX = 520, KX = 118, KY = 232, KR = 44, R = 52, DT = 0, yuk = 0, YUK = [], SACLAR = [], ND = 11, SUY = null, ASILI = null, goster = false;
  var B = { x: 330, y: F - R, vx: 0, vy: 0, T: null, tusSon: 0, durak: false, duvarda: false, cubuk: false, var: true };
  // Bütün ölçüler 620 x 556'lık bir kutuya göre
  var px = function (x) { return G.x + x * G.u; }, py = function (y) { return G.y + y * G.u; }, bx = function (X) { return (X - G.x) / G.u; }, by = function (Y) { return (Y - G.y) / G.u; };

  /* ---- saç: her tel, birbirine bağlı 11 düğümlük bir zincir (Verlet). Yerçekimi aşağı çeker, kafanın içine giremez;
     yüklenince balona doğru, bir de kendi artı yükü yüzünden kafadan dışarı itilir ---- */
  function sacKur() {
    SACLAR = []; var n = 22, i, j;
    for (i = 0; i < n; i++) {
      var t = i / (n - 1), a = Math.PI * (1.03 + .94 * t), yan = t < .5 ? -1 : 1, sira = Math.round(Math.min(t, 1 - t) * (n - 1)), R0 = KR + 2 + sira * 2.6, iner = yan < 0 ? a - Math.PI : 2 * Math.PI - a, boy = 100 + R0 * iner + (i * 7 % 5) * 3, P = [];
      for (j = 0; j < ND; j++) { var s = boy * j / (ND - 1), q = s / R0, x, y; if (q < iner) { q = yan < 0 ? a - q : a + q; x = Math.cos(q) * R0; y = Math.sin(q) * R0; } else { x = yan * R0; y = s - iner * R0; } P.push({ x: KX + x, y: KY + y, ox: KX + x, oy: KY + y }); }
      P[0].x = KX + Math.cos(a) * (KR - 4); P[0].y = KY + Math.sin(a) * (KR - 4); SACLAR.push({ yan: yan, R0: R0, sira: sira, d: boy / (ND - 1), boy: boy, P: P });
    }
    for (i = 0; i < 90; i++) sacAdim(1 / 60, 0, true);
  }
  function sacAdim(dt, q, sessiz) {
    var n = Math.max(1, Math.min(36, Math.round(dt * 120))), h = 1 / 120, m, i, j, k, p, dx, dy, d, e, var1 = B.var && !sessiz;
    for (m = 0; m < n; m++) for (i = 0; i < SACLAR.length; i++) {
      var s = SACLAR[i], P = s.P;
      for (j = 1; j < ND; j++) {
        p = P[j]; var vx = (p.x - p.ox) * .962, vy = (p.y - p.oy) * .962, ax = s.yan * 70, ay = 1500;
        if (q > 0) { dx = p.x - KX; dy = p.y - KY; d = Math.hypot(dx, dy) || 1; e = 330 * q * q / Math.pow(d / 100, 2); e = Math.min(e, 900); ax += e * dx / d + (S.az ? 0 : Math.sin(S.t * 2.1 + i * 1.7) * 60 * q); ay += e * dy / d; if (var1) { dx = B.x - p.x; dy = B.y - p.y; d = Math.max(40, Math.hypot(dx, dy)); e = 6400 * q * q / Math.pow(d / 100, 2); ax += e * dx / d; ay += e * dy / d; } }
        p.ox = p.x; p.oy = p.y; p.x += S.sinir(vx + ax * h * h, -14, 14); p.y += S.sinir(vy + ay * h * h, -14, 14);
      }
      for (k = 0; k < 3; k++) {
        for (j = 1; j < ND; j++) { var a = P[j - 1], b = P[j]; dx = b.x - a.x; dy = b.y - a.y; d = Math.hypot(dx, dy) || 1e-6; e = (d - s.d) / d; if (j === 1) { b.x -= dx * e; b.y -= dy * e; } else { a.x += dx * e * .5; a.y += dy * e * .5; b.x -= dx * e * .5; b.y -= dy * e * .5; } }
        for (j = 1; j < ND; j++) { p = P[j]; dx = p.x - KX; dy = p.y - KY; d = Math.hypot(dx, dy) || 1e-6; if (d < s.R0) { p.x = KX + dx / d * s.R0; p.y = KY + dy / d * s.R0; } if (var1) { dx = p.x - B.x; dy = p.y - B.y; d = Math.hypot(dx, dy) || 1e-6; if (d < R - 2) { p.x = B.x + dx / d * (R - 2); p.y = B.y + dy / d * (R - 2); } } }
      }
    }
  }
  function sacYer(i, f) { var P = SACLAR[i].P, t = f * (ND - 1), j = Math.min(ND - 2, Math.floor(t)), k = t - j; return [S.ara(P[j].x, P[j + 1].x, k), S.ara(P[j].y, P[j + 1].y, k)]; }
  function sacCiz(g) {
    [[11, INK], [6, SAC]].forEach(function (c) { g.strokeStyle = c[1]; g.lineWidth = c[0] * G.u; g.lineCap = g.lineJoin = 'round'; SACLAR.forEach(function (s) { var P = s.P, j; g.beginPath(); g.moveTo(px(P[0].x), py(P[0].y)); for (j = 1; j < ND - 1; j++) g.quadraticCurveTo(px(P[j].x), py(P[j].y), px((P[j].x + P[j + 1].x) / 2), py((P[j].y + P[j + 1].y) / 2)); g.lineTo(px(P[ND - 1].x), py(P[ND - 1].y)); g.stroke(); }); });
  }

  /* ---- çizim ---- */
  function kutu(g, x, y, w, h, c, k, r) { S.kart(g, px(x), py(y), w * G.u, h * G.u, (r || 0) * G.u, c, k === 0 ? null : INK, (k || 5) * G.u); }
  function uzuv(g, L, k, c) { [[k + 9.5, INK], [k, c]].forEach(function (q) { g.strokeStyle = q[1]; g.lineWidth = q[0] * G.u; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(px(L[0][0]), py(L[0][1])); if (L.length > 2) g.quadraticCurveTo(px(L[1][0]), py(L[1][1]), px(L[2][0]), py(L[2][1])); else g.lineTo(px(L[1][0]), py(L[1][1])); g.stroke(); }); }
  function cocukCiz(g, o) {                                        // ayakta duran çocuk; o.el: iki elin yeri, o.adim: ayakların açıklığı
    o = o || {}; var x = KX, el = o.el || [[x - 66, 410], [x + 66, 410]], ad = o.adim || 22; sacCiz(g);
    uzuv(g, [[x - 18, 420], [x - ad, 498]], 27, PANT); uzuv(g, [[x + 18, 420], [x + ad, 498]], 27, PANT); [-1, 1].forEach(function (s) { kutu(g, x + s * ad - 21 + (o.bak && o.bak[0] > 0 ? 5 : 0), 499, 44, 21, INK, 2, 9); });
    if (o.arka) uzuv(g, [[x - 36, 316], [x - 58, 366], el[0]], 17, TEN);
    uzuv(g, [[x, 270], [x, 292]], 19, TEN); g.beginPath(); g.moveTo(px(x - 42), py(294)); g.quadraticCurveTo(px(x), py(282), px(x + 42), py(294)); g.lineTo(px(x + 50), py(428)); g.lineTo(px(x - 50), py(428)); g.closePath(); g.fillStyle = KAZAK; g.fill(); g.strokeStyle = INK; g.lineWidth = 5 * G.u; g.lineJoin = 'round'; g.stroke();
    if (!o.arka) kol(-1, el[0]); kol(1, el[1]);
    function kol(s, h) { var a = [x + s * 38, 312], m = [(a[0] + h[0]) / 2 + s * (o.duz ? 0 : 9), (a[1] + h[1]) / 2 + (o.duz ? 10 : 0)]; uzuv(g, [a, m, h], 17, TEN); uzuv(g, [a, [S.ara(a[0], m[0], .75), S.ara(a[1], m[1], .75)]], 22, KAZAK); }
    S.yuz(g, px(x), py(KY), KR * G.u, { sac: SAC, ten: TEN, ink: INK, bak: o.bak, agiz: o.agiz === undefined ? 1 : o.agiz, saskin: o.saskin });
  }
  function balon(g, x, y, renk, a, ez) {                           // a: düğümün yönü (0 aşağı), ez: duvara yaslanınca yassılma
    var u = R * G.u, w = 5 * G.u; g.save(); g.translate(px(x), py(y)); g.rotate(a || 0); g.lineJoin = g.lineCap = 'round'; S.sekil(g, [[0, u * 1.02], [-u * .13, u * 1.2], [u * .13, u * 1.2]], renk, INK, w); g.rotate(-(a || 0)); g.scale(1 - .05 * (ez || 0), 1 + .03 * (ez || 0)); g.rotate(a || 0);
    g.beginPath(); g.moveTo(0, u * 1.06); g.bezierCurveTo(-u * .3, u * 1.02, -u, u * .62, -u, 0); g.arc(0, 0, u, Math.PI, 0); g.bezierCurveTo(u, u * .62, u * .3, u * 1.02, 0, u * 1.06); g.closePath(); g.fillStyle = renk; g.fill(); g.strokeStyle = INK; g.lineWidth = w; g.stroke(); g.restore();
    g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = u * .09; g.lineCap = 'round'; g.beginPath(); g.arc(px(x), py(y), u * .74, 3.5, 4.25); g.stroke();
  }
  function yukCiz(g, x, y, art, al) {                              // artı kızıl, eksi mavi
    var r = G.yr * G.u, X = px(x), Y = py(y); if (al !== undefined) g.globalAlpha = al; S.daire(g, X, Y, r, art ? ARTI : EKSI, BEYAZ, Math.max(1.4, r * .2)); g.strokeStyle = BEYAZ; g.lineWidth = Math.max(1.6, r * .27); g.lineCap = 'round'; g.beginPath(); g.moveTo(X - r * .5, Y); g.lineTo(X + r * .5, Y); if (art) { g.moveTo(X, Y - r * .5); g.lineTo(X, Y + r * .5); } g.stroke(); g.globalAlpha = 1;
  }
  function zemin(g, duvar) {
    g.fillStyle = KAGIT; g.fillRect(0, 0, S.w, S.h); g.fillStyle = YER; g.fillRect(0, py(F), S.w, S.h); g.fillStyle = INK; g.fillRect(0, py(F) - 2.5 * G.u, S.w, 5 * G.u);
    if (duvar) { var x = px(WX), y0 = S.dik ? py(-30) : -10, y1 = py(F); g.fillStyle = DUV; g.fillRect(x, y0, S.w - x + 10, y1 - y0); g.fillStyle = DUV2; g.fillRect(x, py(F - 30), S.w - x + 10, 30 * G.u); g.strokeStyle = INK; g.lineWidth = 5 * G.u; g.lineJoin = 'miter'; g.beginPath(); g.moveTo(S.w + 20, y0); g.lineTo(x, y0); g.lineTo(x, y1); g.moveTo(x, py(F - 30)); g.lineTo(S.w + 20, py(F - 30)); g.stroke(); }
  }

  /* ---- yükler: sayıları hiç değişmez, yalnız yer değiştirirler. Saçta 6 artı 6 eksi, balonda 2 artı 2 eksi ---- */
  var BYER = []; (function () { for (var k = 0; k < 10; k++) { var r = .76 * Math.sqrt((k + .5) / 10), a = k * 2.4 + .6; BYER.push([Math.cos(a) * r, Math.sin(a) * r]); } })();
  function yukKur(gecen) {
    YUK = []; var k, s; [-1, 1].forEach(function (yan) { for (k = 0; k < 6; k++) { s = yan < 0 ? 8 - k % 3 : 13 + k % 3; YUK.push({ art: k % 2 === 0, ev: 'sac', i: s, t: 14 + 27 * k, x: 0, y: 0, ilk: true }); } });
    [[1, true], [2, false], [6, true], [5, false]].forEach(function (b) { YUK.push({ art: b[1], ev: 'balon', i: b[0], x: 0, y: 0, ilk: true }); }); G.gecen = 0; for (k = 0; k < gecen; k++) gecir(true);
  }
  function gecir(hemen) { var bos = [0, 3, 4, 7, 8, 9][G.gecen], L = YUK.filter(function (y) { return y.ev === 'sac' && !y.art; }), y; if (!L.length) return; L.sort(function (a, b) { return Math.hypot(a.x - B.x, a.y - B.y) - Math.hypot(b.x - B.x, b.y - B.y); }); y = L[0]; y.ev = 'balon'; y.i = bos; y.ilk = !!hemen; G.gecen++; }
  function yukler(g) {
    YUK.forEach(function (y) { var h = y.ev === 'sac' ? sacYer(y.i, 1 - y.t / SACLAR[y.i].boy) : [B.x + BYER[y.i][0] * R, B.y + BYER[y.i][1] * R]; if (y.ilk) { y.x = h[0]; y.y = h[1]; } else { var k = Math.min(1, DT * 9); y.x += (h[0] - y.x) * k; y.y += (h[1] - y.y) * k; if (Math.hypot(h[0] - y.x, h[1] - y.y) < 2) y.ilk = true; } });
    YUK.forEach(function (y) { yukCiz(g, y.x, y.y, y.art); });
  }
  function duvarYuk(g) {                                          // duvar yüksüz: her artının yanında bir eksi. Yaklaşan balon eksileri azıcık geri iter
    var i, j, q = G.gecen / 6; for (i = 0; i < 2; i++) for (j = 0; j < 9; j++) {
      var x = WX + 30 + i * 54, y = 68 + j * 51 + (i ? 25 : 0), dx, dy, d, k; if (y > F - 50) continue; dx = x + 10 - B.x; dy = y - B.y; d = Math.hypot(dx, dy); k = Math.min(17, 17 * q * Math.pow(112 / d, 2)); yukCiz(g, x - 9, y, true); yukCiz(g, x + 11 + dx / d * k, y + dy / d * k, false);
    }
  }

  /* ---- balonun hareketi: elde, düşerken, duvara yapışınca ---- */
  function balonAdim(dt) {
    if (B.T && B.T.tutuldu || S.t < B.tusSon || B.cubuk) { B.vx = B.vy = 0; B.duvarda = false; B.havada = !B.cubuk; return; }
    var n = Math.max(1, Math.ceil(dt * 120)), h = dt / n, q = yuk, duv = sahne === 'oda';
    while (n--) {
      var ara = WX - R - B.x, N = duv ? 9000 * q * q / Math.pow((Math.max(0, ara) + 26) / 26, 2) : 0, ay = 900 - 3.4 * B.vy, ax = N - 3.4 * B.vx;
      if (duv && ara <= .5) { ax = 0; B.vx = 0; B.x = WX - R; if (.6 * N > 900) { ay = 0; B.vy = 0; } else ay -= Math.min(.6 * N, 600) * (B.vy > 0 ? 1 : 0); }
      B.vx += ax * h; B.vy += ay * h; B.x += B.vx * h; B.y += B.vy * h; if (duv) B.x = Math.min(B.x, WX - R); if (B.y > F - R) { B.y = F - R; B.vy = 0; B.vx *= 1 - 3 * h; }
    }
    B.duvarda = duv && B.x > WX - R - 1 && Math.abs(B.vy) < 1 && B.y < F - R - 2; var yerde = B.y > F - R - 1; if (yerde && B.havada) { B.havada = false; if (G.dustu) G.dustu(); } if (B.duvarda && B.havada) { B.havada = false; if (G.yapisti) G.yapisti(); }
    if (B.T) B.T.yer(px(B.x), py(B.y));
  }
  function sacta(x, y) { return Math.hypot(x - KX, y - KY) < KR + R + 34 || (Math.abs(x - KX) < 112 && y > KY - 40 && y < KY + 96); }
  function balonTut(o) {
    o = o || {}; B.T = S.tut({ ad: 'Balon', cap: 2.1 * R * G.u, basla: function () { B.tusSon = 0; G.birakDuvar = false; }, cek: function (x, y) { koy(bx(x), by(y)); }, birak: function () { biraktim(); }, tus: function (dx, dy) { koy(B.x + dx * 26, B.y + dy * 26); B.tusSon = S.t + 1.1; biraktim(); }, gir: function () { B.tusSon = 0; } });
    B.T.koy = koy; B.T.birak = function () { B.tusSon = 0; biraktim(); };
    function koy(x, y) {
      var sag = sahne === 'oda' ? WX - R : 640; x = S.sinir(x, -20, sag); y = S.sinir(y, 8, F - R); var L = Math.hypot(x - B.x, y - B.y);
      if (o.surt && yuk < 1 && sacta(x, y) && sacta(B.x, B.y)) { yuk = Math.min(1, yuk + L / 820); while (goster && G.gecen < Math.floor(yuk * 6 + 1e-6)) gecir(); if (yuk >= 1 && o.dolu) o.dolu(); }
      B.x = x; B.y = y; B.vx = B.vy = 0; B.T.yer(px(x), py(y)); if (o.cek) o.cek();
    }
    function biraktim() { G.birakDuvar = sahne === 'oda' && WX - R - B.x < 42 && B.y < F - R - 40; if (o.birak) o.birak(); }
    B.T.yer(px(B.x), py(B.y));
  }
  /* Kumanda: önce saça sürter (o.surt), sonra (x, y) noktasına götürüp bırakır */
  function gotur(surt, x, y, ms, bitince) {
    var x0 = B.x, y0 = B.y, sx = KX + 74, sy = KY - 40; B.tusSon = S.t + ms / 1000 + .2;
    S.yuru(0, 1, ms, function (k) { var X, Y, q; if (surt && k < .2) { q = k / .2; X = S.ara(x0, sx, q); Y = S.ara(y0, sy, q) - 60 * Math.sin(Math.PI * q); } else if (surt && k < .68) { q = (k - .2) / .48; X = sx + Math.sin(q * 6.2832 * 5) * 34; Y = sy + 62 * (1 - Math.cos(q * 6.2832 * 5)) / 2; } else { q = surt ? (k - .68) / .32 : k; X = S.ara(surt ? sx : x0, x, q); Y = S.ara(surt ? sy : y0, y, q) - 40 * Math.sin(Math.PI * q); if (surt && yuk < 1) { yuk = .999; B.T.koy(B.x + 1, B.y); yuk = 1; } } B.T.koy(X, Y); }, function () { B.T.birak(); if (bitince) bitince(); });
  }

  /* ---- 1. ve 2. adım: oda ---- */
  function odaSahne(g) {
    zemin(g, true); if (tahmin) S.pankart(g, px(232), py(F), G.pan, tahmin, INK, 1);
    var dx = B.x - KX, dy = B.y - KY, d = Math.hypot(dx, dy) || 1; cocukCiz(g, { bak: [dx / d, dy / d], agiz: 1 }); if (goster) duvarYuk(g); balon(g, B.x, B.y, TUT, 0, B.duvarda ? 1 : 0); if (goster) yukler(g);
  }

  /* ---- 3. adım: musluktan akan ince su. Su damla damla izlenir: yerçekimi aşağı, yüklü balon kendine çeker ---- */
  var MX = 268, MY = 118, BARX = 366, BARY = 398, BARH = 104;
  function suKur() { SUY = { P: [], t: 0, dol: 0, dokun: 0, dam: [], son: -9 }; for (var i = 0; i < 120; i++) suAdim(1 / 60); }
  function suAdim(dt) {
    var n = Math.max(1, Math.round(dt * 120)), h = dt / n, P = SUY.P, i, p, r = S.rasgele(Math.floor(S.t * 997) + 13), ust = BARY + BARH - 8 - SUY.dol * (BARH - 26);
    while (n--) {
      SUY.t += h; if (SUY.t > 1 / 70) { SUY.t -= 1 / 70; P.push({ x: MX, y: MY, u: 0, v: 130, d: 0 }); }
      for (i = P.length - 1; i >= 0; i--) {
        p = P[i]; var dx = B.x - p.x, dy = B.y - p.y, d = Math.hypot(dx, dy) || 1, a = p.d ? 0 : 1000 / Math.pow(Math.max(d, 50) / 100, 2.5); p.u += a * dx / d * h; p.v += (900 + a * dy / d) * h;
        if (d < R + 5) { var vn = (p.u * dx + p.v * dy) / d; if (vn > 0) { p.u -= vn * dx / d; p.v -= vn * dy / d; } p.x = B.x - dx / d * (R + 5); p.y = B.y - dy / d * (R + 5); if (!p.d) { p.d = 1; SUY.son = S.t; if (SUY.dam.length < 26) SUY.dam.push({ x: p.x, y: p.y, u: -dx / d * 150 + (r() - .5) * 190, v: -90 - r() * 130, t: 0 }); } }
        p.x += p.u * h; p.y += p.v * h; if (!p.k && p.y >= BARY) p.k = Math.abs(p.x - BARX) < 35 ? 1 : 2;                     // 1: ağzından içeri girdi, 2: dışında kaldı
        if (p.k && p.y < BARY + BARH) { var e = 40 - 9 * (p.y - BARY) / BARH + (p.k === 1 ? -8 : 9), q = p.x - BARX; if (p.k === 1 ? Math.abs(q) > e : Math.abs(q) < e) { p.x = BARX + (q < 0 ? -e : e); p.u = 0; } }
        if (p.k === 1 && p.y > ust) { P.splice(0, i + 1); SUY.dol = Math.min(1, SUY.dol + h * .47 * (i + 1) * 1.2); break; } else if (p.y > F - 12) { P.splice(0, i + 1); break; }
      }
      for (i = SUY.dam.length - 1; i >= 0; i--) { p = SUY.dam[i]; p.v += 900 * h; p.x += p.u * h; p.y += p.v * h; if (p.y > F - 12) SUY.dam.splice(i, 1); }
    }
    SUY.dokun = S.t - SUY.son < .25 ? SUY.dokun + dt : Math.max(0, SUY.dokun - dt * 2);
  }
  function suSahne(g) {
    zemin(g, false); var P = SUY.P, i, u = G.u, X0 = px(70), X1 = px(560);
    // lavabo
    g.beginPath(); g.moveTo(px(84), py(486)); g.lineTo(px(556), py(486)); g.quadraticCurveTo(px(552), py(548), px(486), py(550)); g.lineTo(px(154), py(550)); g.quadraticCurveTo(px(88), py(548), px(84), py(486)); g.closePath(); g.fillStyle = '#DDE7EE'; g.fill(); g.strokeStyle = INK; g.lineWidth = 5 * u; g.lineJoin = 'round'; g.stroke();
    // bardak
    bardak(g, true);
    // musluk
    g.lineCap = 'butt'; [[36, INK], [26, METAL]].forEach(function (c) { g.strokeStyle = c[1]; g.lineWidth = c[0] * u; g.lineJoin = 'round'; g.beginPath(); g.moveTo(px(112), py(486)); g.lineTo(px(112), py(92)); g.quadraticCurveTo(px(112), py(48), px(160), py(48)); g.lineTo(px(222), py(48)); g.quadraticCurveTo(px(MX), py(48), px(MX), py(94)); g.lineTo(px(MX), py(c[1] === INK ? MY + 2 : MY - 3)); g.stroke(); }); kutu(g, 88, 470, 48, 20, METAL); kutu(g, 100, 6, 24, 44, METAL); kutu(g, 76, -6, 72, 20, '#8C93AD', 5, 9);
    // su
    if (P.length > 1) { [[1.5, INK], [0, SU]].forEach(function (c) { for (i = 1; i < P.length; i++) { var a = P[i], b = P[i - 1]; if (a.k && b.k && a.k !== b.k) continue; var v = Math.hypot(a.u, a.v), w = Math.max(6.5, 15 * Math.sqrt(130 / Math.max(130, v))); g.strokeStyle = c[1]; g.lineWidth = (w + c[0] * 5) * u; g.lineCap = 'round'; g.beginPath(); g.moveTo(px(a.x), py(a.y)); g.lineTo(px(b.x), py(b.y)); g.stroke(); } }); }
    var son = P[0]; if (son && son.k !== 1 && son.y > F - 50) { S.oval(g, px(son.x), py(506), 34 * u, 7 * u, 0, SU, INK, 3.4 * u); }
    SUY.dam.forEach(function (d) { S.daire(g, px(d.x), py(d.y), 5 * u, SU, INK, 2.6 * u); });
    bardak(g, false); g.strokeStyle = INK; g.lineWidth = 15 * u; g.lineCap = 'round'; g.beginPath(); g.moveTo(px(B.x + R), py(B.y)); g.lineTo(S.w + 30, py(B.y + 26)); g.stroke(); g.strokeStyle = BEYAZ; g.lineWidth = 6 * u; g.stroke(); balon(g, B.x, B.y, TUT, -Math.PI / 2, 0); YUK.forEach(function (y) { if (y.ev === 'balon') { y.x = B.x + BYER[y.i][0] * R; y.y = B.y + BYER[y.i][1] * R; yukCiz(g, y.x, y.y, y.art); } });
  }
  function bardak(g, arka) {
    var u = G.u, x = BARX, y = BARY, d = SUY.dol; if (arka) { if (d > .02) { var h = d * (BARH - 26), Y = y + BARH - 8 - h, e = 30 + (h / BARH) * 8; S.sekil(g, [[px(x - e), py(Y)], [px(x + e), py(Y)], [px(x + 30), py(y + BARH - 6)], [px(x - 30), py(y + BARH - 6)]], SU); } return; }
    S.sekil(g, [[px(x - 40), py(y)], [px(x - 31), py(y + BARH)], [px(x + 31), py(y + BARH)], [px(x + 40), py(y)]], null, INK, 5 * u, true); g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.moveTo(px(x - 38), py(y)); g.lineTo(px(x - 30), py(y + BARH - 3)); g.lineTo(px(x + 30), py(y + BARH - 3)); g.lineTo(px(x + 38), py(y)); g.closePath(); g.fill(); g.strokeStyle = BEYAZ; g.lineWidth = 4 * u; g.beginPath(); g.moveTo(px(x - 27), py(y + 18)); g.lineTo(px(x - 23), py(y + 62)); g.stroke();
  }

  /* ---- 4. adım: tavandan sarkan yüklü balon. Coulomb itmesi, sarkaç ---- */
  function asiliAdim(dt) {
    var A = ASILI, n = Math.max(1, Math.ceil(dt * 120)), h = dt / n; while (n--) {
      A.x = A.px + Math.sin(A.a) * A.L; A.y = A.py + Math.cos(A.a) * A.L; var dx = A.x - B.x, dy = A.y - B.y, d = Math.hypot(dx, dy) || 1, f = 900 / Math.pow(Math.max(d, 2 * R) / 100, 2) * Math.max(0, 1 - Math.pow(d / 262, 4)), c = Math.cos(A.a), s = Math.sin(A.a); if (d < 2 * R) f += (2 * R - d) * 90;
      A.v += ((f * (dx / d * c - dy / d * s) - 480 * s) / A.L - 1.5 * A.v) * h; A.a += A.v * h; if (A.a < -.42) { A.a = -.42; A.v = Math.max(0, A.v); } if (A.a > .9) { A.a = .9; A.v = Math.min(0, A.v); }
    }
    A.x = A.px + Math.sin(A.a) * A.L; A.y = A.py + Math.cos(A.a) * A.L;
  }
  function ikiSahne(g) {
    zemin(g, false); if (tahmin) S.pankart(g, px(236), py(F), G.pan, tahmin, INK, 1); var A = ASILI, dx = B.x - KX, dy = B.y - KY, d = Math.hypot(dx, dy) || 1; kutu(g, A.px - 46, -8, 92, 18, '#8A5A48'); g.strokeStyle = INK; g.lineWidth = 4 * G.u; g.lineCap = 'round'; g.beginPath(); g.moveTo(px(A.px), py(10)); g.lineTo(px(A.x - Math.sin(A.a) * R), py(A.y - Math.cos(A.a) * R)); g.stroke();
    cocukCiz(g, { bak: [dx / d, dy / d], agiz: 1 }); balon(g, A.x, A.y, MOR, Math.PI - A.a, 0); BYER.forEach(function (b, k) { yukCiz(g, A.x + b[0] * R, A.y + b[1] * R, k === 1 || k === 6); });
    g.strokeStyle = INK; g.lineWidth = 15 * G.u; g.beginPath(); g.moveTo(px(B.x + R), py(B.y)); g.lineTo(S.w + 30, py(B.y + 26)); g.stroke(); g.strokeStyle = BEYAZ; g.lineWidth = 6 * G.u; g.stroke(); balon(g, B.x, B.y, TUT, -Math.PI / 2, 0); yukler(g);
  }

  /* ---- 5. adım: halı, kapı kolu, kıvılcım ---- */
  function kapiSahne(g) {
    var u = G.u, t = S.az ? .1 : S.t % 3.1, cak = t < .34; zemin(g, false); kutu(g, 402, 34, 196, F - 34, '#8A5A48', 6); kutu(g, 384, 22, 232, 18, '#6E4437', 5); [384, 598].forEach(function (x) { kutu(g, x, 22, 18, F - 22, '#6E4437', 5); }); [[430, 70, 140, 170], [430, 330, 140, 160]].forEach(function (k) { kutu(g, k[0], k[1], k[2], k[3], '#9B6A56', 4, 4); });
    kutu(g, 412, 264, 22, 58, PIRINC, 4.5, 6); [[17, INK], [9, PIRINC]].forEach(function (c) { g.strokeStyle = c[1]; g.lineWidth = c[0] * u; g.lineCap = 'round'; g.beginPath(); g.moveTo(px(423), py(284)); g.lineTo(px(466), py(284)); g.stroke(); }); S.daire(g, px(423), py(284), 9 * u, PIRINC, INK, 4 * u);
    // halı
    S.kart(g, px(66), py(F - 6), 314 * u, 22 * u, 5 * u, '#B0405C', INK, 5 * u); g.strokeStyle = '#F3DDB0'; g.lineWidth = 4 * u; g.beginPath(); for (var i = 0; i < 11; i++) { g.moveTo(px(72 + i * 27.5), py(F + 1)); g.lineTo(px(85.7 + i * 27.5), py(F + 9)); g.lineTo(px(99.5 + i * 27.5), py(F + 1)); } g.stroke();
    var KX0 = KX; KX = G.kx; cocukCiz(g, { el: [[KX - 60, 408], [394, 286]], arka: true, duz: true, adim: 34, bak: [1, .1], saskin: cak, agiz: 0 }); KX = KX0;
    var mx = 405, my = 284; if (cak) { var r = (S.az ? 26 : 16 + 60 * t) * u, L = []; for (i = 0; i < 16; i++) { var a = i / 16 * 6.2832 + .2, q = i % 2 ? r * .42 : r * (i % 4 ? 1 : 1.35); L.push([px(mx) + Math.cos(a) * q, py(my) + Math.sin(a) * q]); } S.sekil(g, L, '#FFF3A6', INK, 4 * u); }
  }

  function ciz(g, dt) {
    DT = dt; if (sahne === 'oda' || sahne === 'iki') balonAdim(dt); if (sahne === 'oda' || sahne === 'iki' || sahne === 'kapi') sacAdim(dt, sahne === 'oda' ? yuk : sahne === 'kapi' ? 2.1 : 1); if (sahne === 'su') suAdim(dt); if (sahne === 'iki') asiliAdim(dt); if (G.bak) G.bak(dt);
    if (sahne === 'oda') odaSahne(g); else if (sahne === 'su') suSahne(g); else if (sahne === 'iki') ikiSahne(g); else kapiSahne(g);
  }
  function yerles() {
    var ust = S.dik ? S.ust + 4 : S.kisa ? 34 : 20, son = sahne === 'kapi', alt = S.h - (S.dik ? S.altta + 2 : son ? (S.kisa ? 66 : 100) : S.kisa ? 4 : 14), H = son ? F + 18 : 556;       // son adımda zemin düğmelerin üstünde kalsın
     G.u = Math.min((S.dik ? S.w - 8 : S.w * .575) / 634, (alt - ust) / H); G.x = S.dik ? (S.w - 620 * G.u) / 2 : S.w * .705 - 310 * G.u; G.y = ust + ((alt - ust) - H * G.u) / 2; G.pan = S.sinir(104 * G.u, 52, 132); G.yr = Math.max(9.6, 6.4 / G.u);
    if (B.T) { var c = Math.max(66, 2.1 * R * G.u); B.T.el.style.width = B.T.el.style.height = c + 'px'; B.T.el.style.margin = -c / 2 + 'px 0 0 ' + -c / 2 + 'px'; B.T.yer(px(B.x), py(B.y)); }
  }
  function sifirla(s) { sahne = s; tahmin = null; yuk = 0; YUK = []; goster = false; SUY = ASILI = null; G.bak = G.dustu = G.yapisti = null; G.birakDuvar = false; G.gecen = 0; B.x = 330; B.y = F - R; B.vx = B.vy = 0; B.T = null; B.tusSon = 0; B.duvarda = B.havada = B.cubuk = false; B.var = s !== 'kapi'; KX = 118; yerles(); if (s === 'kapi') KX = G.kx = 268; if (s !== 'su') sacKur(); }

  var adimlar = [
    /* 1. Sürtmeden, sürtünce */
    { gir: function () {
        sifirla('oda'); var self = this, asama = 0, mesgul = false; S.de('Balonu duvara tutup bırak.');
        balonTut({ surt: false }); G.dustu = function () { if (asama === 0) { if (!G.birakDuvar) { S.de('Balonu duvara tutup bırak.', 'Duvara değdir, sonra bırak.'); return; } asama = 1; mesgul = true; S.sonra(500, sor); } else if (asama === 2 && G.birakDuvar) S.de('Düştü. Saça biraz daha uzun sürt.'); };
        function sor() { mesgul = false; if (asama !== 1) return; B.T.goster(false); S.de('Düştü. Önce saça sürtsen ne olurdu?'); S.secenek(['Yine düşerdi', 'Yapışırdı'], sec); }
        function sec(i) {
          asama = 2; tahmin = ['düşer', 'yapışır'][i]; B.T.sil(); balonTut({ surt: true, dolu: function () { if (asama === 2) S.de('Saç balona uzanıyor! Şimdi duvara bırak.'); } }); S.de('Balonu saça sürt, sonra duvara bırak.', 'Bayrakta tahminin yazıyor.');
          G.yapisti = function () { if (asama !== 2) return; asama = 3; self.ileri = null; S.sonra(1000, function () { S.de((i ? 'Bildin: Balon' : 'Balon') + ' duvara yapıştı!', 'Saç da balonun peşinden kalktı.'); S.devam(); }); };
        }
        self.ileri = function () {
          if (asama === 0) { if (B.havada) return true; gotur(false, WX - R, 200, 1100); return true; }
          if (asama === 1) { if (mesgul) return true; S.secenek(null); sec(1); }
          if (asama === 2 && !B.duvarda) gotur(true, WX - R, 190, 3600); return asama < 3;
        };
      } },
    /* 2. Görünmeyen yükler */
    { gir: function () {
        sifirla('oda'); goster = true; yukKur(0); var self = this, asama = 0, sure = 0; S.de('Görünmeyen yüklere bak. Balonu saça sürt.');
        balonTut({ surt: true, dolu: function () { asama = 1; S.de('Eksi yükler saçtan balona geçti.', 'Şimdi balonu duvara götür.'); } });
        G.bak = function (dt) { if (asama !== 1) return; sure = WX - R - B.x < 26 && B.y < F - R - 30 ? sure + dt : 0; if (sure < 1.1) return; asama = 2; self.ileri = null; S.de('Duvar yüksüz ama eksileri azıcık geri kaydı.', 'Artıları balona yakın kaldı, bu yüzden çekti.'); S.devam(); };
        self.ileri = function () { if (asama < 2 && !B.duvarda) gotur(asama === 0, WX - R, 230, asama ? 1200 : 3600); return asama < 2; };
      } },
    /* 3. Görev: suyu dokunmadan bük */
    { gir: function () {
        sifirla('su'); goster = true; B.cubuk = true; B.x = 548; B.y = 262; yukKur(6); suKur(); var self = this, bitti = false, dedi = false; S.de('Akan suyu bardağa düşür ama balonu suya değdirme.', 'Balon hâlâ eksi yüklü.');
        balonTut({}); G.bak = function () { if (bitti) return; if (SUY.dokun > .3 && !dedi) { dedi = true; S.de('Balon suya değdi. Biraz uzaktan dene.'); } if (dedi && SUY.dokun <= 0) { dedi = false; S.de('Akan suyu bardağa düşür ama balonu suya değdirme.', 'Balon hâlâ eksi yüklü.'); } if (SUY.dol >= 1) { bitti = true; self.ileri = null; S.sonra(400, function () { S.de('Yüklü balon, yüksüz suyu da çekti.', 'Evde saçına sürttüğün tarakla dene.'); S.devam(); }); } };
        self.ileri = function () { if (bitti) return false; var x0 = B.x, y0 = B.y; if (Math.hypot(x0 - 408, y0 - 200) > 4) S.yuru(0, 1, 1400, function (k) { B.T.koy(S.ara(x0, 408, k), S.ara(y0, 200, k) - (x0 < 380 ? 130 * Math.sin(Math.PI * k) : 0)); }); return true; };
      } },
    /* 4. İki yüklü balon, adını koy */
    { gir: function () {
        sifirla('iki'); goster = true; B.cubuk = true; B.x = 568; B.y = 454; ASILI = { px: 372, py: 10, L: 262, a: 0, v: 0, x: 372, y: 272 }; yukKur(6); var self = this, itti = 0, cekti = 0, bitti = false, dedi = false, acik = false;
        S.de('İki balonu da saça sürttük. Yaklaştırınca ne olur?'); S.secenek(['Çekerler', 'İterler'], sec);
        function sec(i) {
          acik = true; tahmin = ['çeker', 'iter'][i]; S.de('Turuncu balonu mor balona yaklaştır.', 'Bayrakta tahminin yazıyor.'); balonTut({});
          G.bak = function (dt) {
            if (bitti) return; if (Math.abs(ASILI.a) > .15) itti += dt; if (Math.hypot(B.x - KX, B.y - KY) < 178) cekti += dt;
            if (itti > .8 && !dedi && cekti < .9) { dedi = true; S.de((i ? 'Bildin: Birbirini' : 'Birbirini') + ' ittiler. İkisi de eksi yüklü.', 'Şimdi turuncu balonu saça yaklaştır.'); }
            if (cekti > .9 && itti <= .8 && !dedi) { dedi = true; S.de('Saç balona çekildi. Biri artı, biri eksi yüklü.', 'Şimdi turuncu balonu mor balona yaklaştır.'); }
            if (itti > .8 && cekti > .9) { bitti = true; self.ileri = null; S.sonra(700, function () { S.de('Aynı yükler iter, zıt yükler çeker.', 'Cismin yük kazanmasına elektriklenme denir.'); S.devam(); }); }
          };
          self.ileri = kos;
        }
        function kos() { if (bitti) return false; var x0 = B.x, y0 = B.y, ilk = itti <= .8, x1 = ilk ? 486 : 236, y1 = ilk ? 300 : 150; if (Math.hypot(x1 - x0, y1 - y0) > 5) S.yuru(0, 1, 1300, function (k) { B.T.koy(S.ara(x0, x1, k), S.ara(y0, y1, k) + (ilk ? 0 : 130 * Math.sin(Math.PI * k))); }); return true; }
        this.ileri = function () { if (!acik) sec(1); return true; };
      } },
    /* 5. Son soru */
    { son: true, gir: function () {
        sifirla('kapi'); S.de('Halıda yürüyüp kapı koluna dokundun, kıvılcım çaktı. Ne oldu?', 'Yanındakiyle konuş. Yıldırım da böyle bir şey.');
        S.bitir({ devam: [{ ad: 'Kapı kolu deneyi', baslik: 'PhET: Elektrikli Travolta', phet: 'https://phet.colorado.edu/sims/html/john-travoltage/latest/john-travoltage_tr.html' }] });
      } }
  ];
  S.kur({ sutun: true, kagit: KAGIT, yazi: INK, altyazi: INK, odak: INK, yerles: yerles, ciz: ciz, adimlar: adimlar });
  window.__D = { G: G, B: B, px: px, py: py, WX: WX, R: R, durum: function () { return { yuk: +yuk.toFixed(2), x: Math.round(B.x), y: Math.round(B.y), duvarda: B.duvarda, gecen: G.gecen, artı: YUK.filter(function (y) { return y.art; }).length, eksi: YUK.filter(function (y) { return !y.art; }).length, balonEksi: YUK.filter(function (y) { return y.ev === 'balon' && !y.art; }).length, dol: SUY && +SUY.dol.toFixed(2), dokun: SUY && +SUY.dokun.toFixed(2), son: SUY && SUY.P[0] && Math.round(SUY.P[0].x), aci: ASILI && +ASILI.a.toFixed(2) }; } };
})();

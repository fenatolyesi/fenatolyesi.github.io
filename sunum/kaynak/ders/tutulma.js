/* Tutulmalar: slaytların sahneleri. Yerleri ve sözleri ders/tutulma.html içinde.
   Hesap her ekranda aynıdır. Uzunluk birimi Dünya'nın yarıçapı. Eksenler: X sağa (Güneş soldadır, (-D, 0, 0)), V yukarı, P bize doğru; Dünya ortada.
   Kâğıda dik bakılır, bu yüzden bir kürenin resmi hep daire, gölge konisinin kenarı da o dairelere teğet çizgidir: Resimdeki gölgeler ölçülmüş gibi doğrudur.
   Çocuk Dünya'nın kenarında (kâğıdın düzleminde) durur, yeri f açısıdır: 0 Güneş'e en yakın yer, artı yukarı, 180 gece yarısı. Pencerede onun gördüğü gök, gerçek açılarla.
   Renkler: sarı Güneş, koyu ve soluk gölge, kırmızı kızaran Ay, mor ve yeşil çocuklar. */
(function () {
  'use strict';
  var A = window.Sunum, R = A.renk, el = A.el, ver = A.ver, $ = A.$, PI = Math.PI, RAD = PI / 180, sin = Math.sin, cos = Math.cos;
  var UZAY = '#34468A', SOLUK = '#222F62', KOYU = '#0B1029', GECE = '#101836', GUNDUZ = '#5FA9EC', MOR = '#8E6BE0', YESIL = '#2FA98C', AYDIN = '#F1EDDD', KARANLIK = '#56649A', BAKIR = '#CF5440', OPAK = .38;
  var resim = function (kok) { return $('.resim svg', kok); };
  function ara(a, b, k) { return a + (b - a) * k; }
  function yum(x, a, b) { return A.yumusak((x - a) / (b - a)); }          // a'dan b'ye giderken 0'dan 1'e yumuşak geçiş
  function renk(a, b, k) { var q = function (h, i) { return parseInt(h.substr(1 + i * 2, 2), 16); }; k = A.sinir(k, 0, 1); return '#' + [0, 1, 2].map(function (i) { return ('0' + Math.round(ara(q(a, i), q(b, i), k)).toString(16)).slice(-2); }).join(''); }

  /* ---- hesap ---- */
  function cik(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; } function carp(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; } function boyu(a) { return Math.sqrt(carp(a, a)); } function birim(a) { var n = boyu(a) || 1; return [a[0] / n, a[1] / n, a[2] / n]; }
  function dikme(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  /* a yarıçaplı yuvarlağın ne kadarı, merkezi d uzakta duran b yarıçaplı yuvarlağın altında kalır (0..1) */
  function ortuk(d, a, b) {
    if (d >= a + b) return 0; if (d <= b - a) return 1; if (d <= a - b) return b * b / (a * a);
    var p = Math.acos(A.sinir((d * d + a * a - b * b) / (2 * d * a), -1, 1)), q = Math.acos(A.sinir((d * d + b * b - a * a) / (2 * d * b), -1, 1)); return (a * a * p + b * b * q - .5 * Math.sqrt(Math.max(0, (a + b - d) * (d + a - b) * (d - a + b) * (d + a + b)))) / (PI * a * a);
  }
  function goz(v) { return v > 0 ? Math.pow(v, .3) : 0; }          // gözün gördüğü aydınlık: gök ancak son anda kararır
  function yer(f) { return [-cos(f), sin(f), 0]; }
  /* r yarıçaplı cismin x kadar gerisinde koyu ve soluk gölgenin yarıçapı; L: Güneş'e uzaklığı. Koyu eksi çıkarsa gölgenin ucu daha önce bitmiştir */
  function koyuYar(r, x, Rs, L) { var s = (Rs - r) / L; return (r - x * s) / Math.sqrt(1 - s * s); }
  function solukYar(r, x, Rs, L) { var s = (Rs + r) / L; return (r + x * s) / Math.sqrt(1 - s * s); }
  /* f'deki çocuk göğe bakıyor. M Ay'ın yeri; q: { D, Rs, rm }. Açılar radyan; x sağa, y yukarı */
  function bak(f, M, q) {
    var E = yer(f), S = [-q.D, 0, 0], s = cik(S, E), m = cik(M, E), ds = boyu(s), dm = boyu(m), us = birim(s), um = birim(m), G = { as: Math.asin(q.Rs / ds), am: Math.asin(q.rm / dm) };
    function ust(u) { return birim([-u[0] * u[1], 1 - u[1] * u[1], -u[2] * u[1]]); }
    var y = ust(us), x = dikme(us, y), a = Math.atan2(boyu(dikme(us, um)), carp(us, um)), ox = carp(um, x), oy = carp(um, y), n = Math.hypot(ox, oy) || 1; G.x = ox / n * a; G.y = oy / n * a; G.ara = a;
    G.gunes = carp(us, E); G.ay = carp(um, E); G.v = 1 - ortuk(a, G.as, G.am);                 // Güneş'in ve Ay'ın ufuktan yüksekliği (sinüs), Güneş'in açıkta kalan oranı
    y = ust(um); x = dikme(um, y); var sm = birim(cik(S, M)), e = [0, -M[1], -M[2]]; G.faz = -carp(sm, um); G.yon = Math.atan2(-carp(sm, y), carp(sm, x)); G.gx = carp(e, x) / dm; G.gy = carp(e, y) / dm; G.gr = Math.max(0, koyuYar(1, M[0], q.Rs, q.D)) / dm; G.koyu = golgede(M, q); return G;
  }
  /* Ay'ın ne kadarı Dünya'nın koyu gölgesinde */
  function golgede(M, q) { return M[0] <= 0 ? 0 : ortuk(Math.hypot(M[1], M[2]), q.rm, Math.max(0, koyuYar(1, M[0], q.Rs, q.D))); }
  /* f'deki çocuk için Ay tam Güneş'in önüne gelsin: Ay, Dünya'nın çevresinde d yarıçaplı çemberde; dönen açı da yukarı artıdır */
  function hiza(f, d, D) { var E = yer(f), a = -1.2, b = 1.2, i, k; for (i = 0; i < 40; i++) { k = (a + b) / 2; if ((-D - E[0]) * (d * sin(k) - E[1]) + E[1] * (-d * cos(k) - E[0]) > 0) a = k; else b = k; } return (a + b) / 2; }

  /* ---- küçük çizimler ---- */
  var no = 0;
  function kirp(ust, sekil, o) { var k = 'tk' + (++no); var c = el('clipPath', { id: k }, ust), s = el(sekil, o, c), g = el('g', { 'clip-path': 'url(#' + k + ')' }, ust); g.kes = s; return g; }
  function yildizlar(g, x, y, w, h, n, bos) { var s = 11 + Math.round(w + n), r = function () { s = (s * 16807) % 2147483647; return s / 2147483647; }, i = 0, dene = 0; while (i < n && dene++ < 900) { var a = x + 8 + r() * (w - 16), b = y + 8 + r() * (h - 16), k = r(); if (bos && bos(a, b)) continue; el('circle', { cx: a.toFixed(1), cy: b.toFixed(1), r: (1.2 + k * 1.3).toFixed(1), fill: '#fff', opacity: (.35 + k * .4).toFixed(2) }, g); i++; } }
  var KARA = [[-.42, -.4, .36, .22, .5], [-.2, -.12, .2, .15, -.3], [-.3, .44, .2, .36, .25], [.46, -.5, .36, .2, -.35], [.55, .08, .26, .34, .3], [.36, .68, .2, .12, 0], [0, -.98, .5, .13, 0]], CUKUR = [[-.35, -.3, .24], [.38, .28, .2], [.2, -.55, .13], [-.3, .45, .15], [.62, -.18, .1]];
  /* Dünya: yarıçapı 1 birim çizilir. Sağ yarısı gecedir */
  function dunyaCiz(ust) { var g = el('g', {}, ust), ic; el('circle', { r: 1, fill: '#7DB3F0' }, g); ic = kirp(g, 'circle', { r: 1 }); KARA.forEach(function (k) { el('ellipse', { rx: k[2], ry: k[3], transform: 'translate(' + k[0] + ' ' + k[1] + ') rotate(' + k[4] * 57 + ')', fill: '#7CC48E' }, ic); }); el('rect', { x: 0, y: -1.1, width: 1.2, height: 2.2, fill: KOYU, opacity: .62 }, ic); return g; }
  /* Ay: yarıçapı 1 birim. Güneş'e bakan yarısı (sol) aydınlık. boya(k, h): k Dünya'nın gölgesinde kalan oranı, h hava (0 yok, 1 var) */
  function ayCiz(ust) {
    var g = el('g', {}, ust), t = el('circle', { r: 1, fill: KARANLIK }, g), y = el('path', { d: 'M0-1A1 1 0 0 0 0 1Z' }, g), ic = kirp(g, 'circle', { r: 1 }), c = CUKUR.map(function (k) { return el('circle', { cx: k[0], cy: k[1], r: k[2] }, ic); });
    return { g: g, boya: function (k, h) { var kz = yum(k, .55, 1), a = renk(renk(AYDIN, '#8B7F86', k), renk('#1A2040', BAKIR, h), kz); ver(y, { fill: a }); ver(t, { fill: renk(KARANLIK, renk('#1A2040', '#A93E33', h), kz) }); c.forEach(function (o) { ver(o, { fill: renk(a, KOYU, .16) }); }); } };
  }
  /* karşıdan görünen küçük çocuk: ayakları (0, 0)'da, boyu 112 birim. Gündüz tutulma gözlüğü takar, gece takmaz (Ay tutulmasına çıplak gözle bakılır) */
  function kisi(ust, ren, gece) {
    var g = el('g', { 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, ust), I = R.ink; A.cizgi(g, 'M-9-2V-30M9-2V-30', 18, I); A.cizgi(g, 'M-9-3V-30M9-3V-30', 10, '#DCE4F2');
    A.cizgi(g, 'M-15-62L-29-74-20-92M15-62L29-74 20-92', 15, I); A.cizgi(g, 'M-15-62L-29-74-20-92M15-62L29-74 20-92', 8, '#E9B48C'); el('path', { d: 'M-17-66Q0-73 17-66L20-26H-20Z', fill: ren, stroke: I, 'stroke-width': 5 }, g);
    el('circle', { cy: -90, r: 21, fill: '#E9B48C', stroke: I, 'stroke-width': 5 }, g); el('path', { d: 'M-21-91Q-22-113 0-113T21-91Q12-100 0-100T-21-91Z', fill: '#5A3423', stroke: I, 'stroke-width': 5 }, g); var gz = el('rect', { x: -19, y: -95, width: 38, height: 12, rx: 4, fill: I, stroke: '#fff', 'stroke-width': 3.500 }, g), g2 = el('path', { d: 'M-7-90v.1M7-90v.1', fill: 'none', stroke: I, 'stroke-width': 6 }, g); A.cizgi(g, 'M-5-76H5', 3.500, I); g.gozluk = function (v) { gz.style.display = v ? '' : 'none'; g2.style.display = v ? 'none' : ''; }; g.gozluk(!gece); return g;
  }
  /* tutulan şeyin turuncu halkası; dokunma alanı en az enaz yarıçaplıdır */
  function halka(ust, r, enaz) { var g = el('g', {}, ust); el('circle', { r: Math.max(enaz || 34, r), fill: 'transparent' }, g); el('circle', { r: r, fill: 'none', stroke: R.tut, 'stroke-width': r > 26 ? 5 : 3.500 }, g); return g; }
  /* taç küre: Güneş bütünüyle örtülünce çevresinde görünen soluk ışık. Güneş'in yarıçapı 1 birim; ince ışık demetleri, kollarda (KOL: yön, genişlik, uzunluk) uzun, kutuplarda kısa */
  var KOL = [[-.3, .34, 1.35], [.45, .26, .8], [2.78, .32, 1.4], [3.6, .28, 1], [1.62, .5, .3], [4.75, .5, .36]];
  function tacYolu(n, oran, tohum) { var s = tohum, r = function () { s = (s * 16807) % 2147483647; return s / 2147483647; }, i, d = ''; for (i = 0; i < n; i++) { var a = (i + r() * .7) / n * 2 * PI, L = .12, w = .035 + .05 * r(); KOL.forEach(function (k) { var f = Math.atan2(sin(a - k[0]), cos(a - k[0])) / k[1]; L += k[2] * Math.exp(-f * f); }); L = 1.06 + L * oran * (.45 + .55 * r()); var e = a + (r() - .5) * .1, m = 1 + (L - 1) * .4; d += 'M' + [[cos(a - w) * .97, sin(a - w) * .97], [cos(ara(a, e, .4) - w * .45) * m, sin(ara(a, e, .4) - w * .45) * m], [cos(e) * L, sin(e) * L], [cos(ara(a, e, .4) + w * .45) * m, sin(ara(a, e, .4) + w * .45) * m], [cos(a + w) * .97, sin(a + w) * .97]].map(function (q) { return q[0].toFixed(3) + ' ' + q[1].toFixed(3); }).join('L') + 'Z'; } return d; }

  /* ---- gök: Güneş, önünden geçen Ay, tam örtülünce taç küre; gecede dolunay ve Dünya'nın gölgesi. (x, y) ortası
     o.kg, o.ka: bir radyanın gündüz ve gece kaç birim çizileceği; o.zemin: rengi değişen zemin; o.renkler: [gündüz, gece]
     o.yer: ufuktaki yer (yoksa çizilmez), o.pay: Güneş ya da Ay alçalınca ufkun ortadan uzaklığı. Pencere Güneş'e, gece Ay'a bakar ama ufkun altına inmez: Batan onun ardında kaybolur, doğan ardından çıkar ---- */
  function havasi(q) { return q.hava === undefined ? 1 : q.hava; }
  function Gok(ust, x, y, o) {
    var K = {}, dis = el('g', { transform: 'translate(' + x + ' ' + y + ')' }, ust), g = el('g', {}, dis), Z = o.renkler || [GUNDUZ, GECE], tac = el('g', { opacity: 0 }, g), gun = el('circle', { fill: R.sari }, g), ay = el('circle', {}, g), elmas = el('path', { d: 'M0-1Q.09-.09 1 0 .09.09 0 1-.09.09-1 0-.09-.09 0-1Z', fill: '#fff', opacity: 0 }, g);
    [[1.27, .1], [1.15, .22], [1.07, .75]].forEach(function (t) { el('circle', { r: t[0], fill: '#E3ECFF', opacity: t[1] }, tac); }); [[96, 1, 7, .28], [84, .6, 31, .4]].forEach(function (t) { el('path', { d: tacYolu(t[0], t[1], t[2]), fill: '#E9F0FF', opacity: t[3] }, tac); });
    var gece = el('g', { opacity: 0 }, dis), no2 = 'tk' + (++no), tum = el('circle', {}, gece), isikli = el('path', {}, el('clipPath', { id: no2 }, gece)), yuz = el('g', { 'clip-path': 'url(#' + no2 + ')' }, gece), taban = el('circle', {}, yuz), cukur = CUKUR.map(function () { return el('circle', {}, yuz); }), ortu = kirp(gece, 'circle', {}), golge = el('circle', {}, ortu);
    K.ciz = function (G, q) {
      var h = havasi(q), yg = Math.asin(A.sinir(G.gunes, -1, 1)), ya = Math.asin(A.sinir(G.ay, -1, 1)), bg = o.yer ? Math.max(yg, o.pay / o.kg) : yg, ba = o.yer ? Math.max(ya, o.pay / o.ka) : ya, gn = yum(yg, -G.as - .1, -G.as - .01), gc = 1 - gn;          // yg, ya: Güneş'in ve Ay'ın ufuktan yüksekliği; bg, ba: pencerenin baktığı yükseklik; gn: 1 gündüz, 0 gece
      var aydin = goz(G.v) * yum(G.gunes, -.06, .22), isik = aydin * h, v = G.v, tam = G.am >= G.as ? yum(.01 - v, 0, .01) : 0, gok = renk(renk(Z[1], renk(Z[1], o.kara || '#243472', h), gn), Z[0], isik), b, al = h * gn * yum(.26 - G.gunes, 0, .2) * goz(v);          // havasız Dünya'da gündüz göğü de kapkaradır
      if (al > 0) { gok = renk(renk(gok, '#F6CDA9', 1.8 * al), '#E08A6B', 1.7 * al - .85); } b = yum(-G.gunes, -.08, .13); gok = renk(renk(gok, '#7A4E7E', 1.7 * b * h * goz(v)), Z[1], h * yum(b, .35, 1)); if (o.zemin) ver(o.zemin, { fill: gok }); if (o.yildiz) ver(o.yildiz, { opacity: yum(.42 - Math.max(isik, h * gn * yum(G.gunes, -.12, .02) * goz(v)), 0, .35).toFixed(3) }); K.isik = isik;
      var dg = (bg - yg) * o.kg, da = (ba - ya) * o.ka, ufuk = ara(ba * o.ka, bg * o.kg, gn); K.hal = { gok: gok, ay: renk(gok, KOYU, ara(.92, .24, isik)), ufuk: ufuk, gun: gn, dg: dg, da: da, rm: G.am * o.kg };          // dg, da: Güneş'in ve Ay'ın pencerenin ortasından ne kadar aşağıda çizildiği
      if (o.yer) ver(o.yer, { transform: 'translate(' + x + ' ' + (y + Math.min(o.pay * 3, ufuk)).toFixed(2) + ')', fill: renk('#1D4744', '#5DB075', aydin) });
      ver(g, { transform: 'translate(0 ' + dg.toFixed(2) + ')' }); ver(gece, { transform: 'translate(0 ' + da.toFixed(2) + ')' });
      var rs = G.as * o.kg, rm = G.am * o.kg, mx = G.x * o.kg, my = -G.y * o.kg; ver(gun, { r: rs.toFixed(2), opacity: v > 0 ? gn.toFixed(3) : 0, fill: renk(R.sari, '#FF9E55', al) }); ver(tac, { transform: 'scale(' + rs.toFixed(3) + ')', opacity: (tam * gn).toFixed(3) }); ver(ay, { cx: mx.toFixed(2), cy: my.toFixed(2), r: rm.toFixed(2), fill: K.hal.ay, opacity: (gn * (o.solma || 1)).toFixed(3) });          // aydınlık gökte Ay'ın Güneş'e değmeyen yanı güçlükle seçilir
      var e = G.am >= G.as && v > 0 ? yum(.022 - v, 0, .02) * Math.min(1, v / .0012) : 0; if (e > .01) { b = rs * (.2 + 2.2 * Math.sqrt(v)); ver(elmas, { transform: 'translate(' + (-G.x / G.ara * rs).toFixed(2) + ' ' + (G.y / G.ara * rs).toFixed(2) + ') scale(' + b.toFixed(2) + ') rotate(20)' }); } ver(elmas, { opacity: (e * gn).toFixed(3) });
      ver(gece, { opacity: gc.toFixed(3) }); if (gc <= 0) return; var a = G.am * o.ka, k = G.koyu, kz = yum(k, .7, 1), c = renk(AYDIN, renk('#232A4D', BAKIR, h), kz);
      ver(tum, { r: a.toFixed(2), fill: renk('#2B3766', renk('#171D3B', '#8C3630', h), kz), stroke: '#45528A', 'stroke-width': (2.500 * kz * (1 - h)).toFixed(2) }); ver(taban, { r: a.toFixed(2), fill: c }); cukur.forEach(function (n, i) { ver(n, { cx: (CUKUR[i][0] * a).toFixed(2), cy: (CUKUR[i][1] * a).toFixed(2), r: (CUKUR[i][2] * a).toFixed(2), fill: renk(c, KOYU, .14) }); });
      var w = Math.abs(G.faz) * a; ver(isikli, { d: 'M0 ' + -a + 'A' + a + ' ' + a + ' 0 0 1 0 ' + a + 'A' + w + ' ' + a + ' 0 0 ' + (G.faz > 0 ? 1 : 0) + ' 0 ' + -a + 'Z', transform: 'rotate(' + (G.yon / RAD).toFixed(2) + ')' });
      ver(ortu.kes, { r: (a + .3).toFixed(2) }); ver(golge, { cx: (G.gx * o.ka).toFixed(2), cy: (-G.gy * o.ka).toFixed(2), r: (G.gr * o.ka).toFixed(2), fill: renk('#0D1430', '#3A1526', h), opacity: k <= 0 ? 0 : ara(.9, ara(.9, .12, h), kz).toFixed(3) });
    };
    return K;
  }
  /* çocuğun gördüğü gök, yuvarlak pencerede. renk: çerçevenin rengi (çocuğun giysisiyle aynı) */
  function Pencere(ust, x, y, r, ren, o) {
    var g = el('g', {}, ust), ic = kirp(g, 'circle', { cx: x, cy: y, r: r }), zemin = el('rect', { x: x - r, y: y - r, width: 2 * r, height: 2 * r, fill: GUNDUZ }, ic), yil = el('g', { opacity: 0 }, ic); yildizlar(yil, x - r, y - r, 2 * r, 2 * r, 16, function (a, b) { return Math.hypot(a - x, b - y) < r * .62; });
    var s = { kg: o.kg * r, ka: o.ka * r, zemin: zemin, yildiz: yil, pay: r * .54 }, K = Gok(ic, x, y, s), w = Math.max(4, r * .055), n = function (a) { return (a * r).toFixed(1); }; s.yer = el('path', { d: 'M' + n(-1.2) + ' ' + n(.03) + 'C' + n(-.7) + ' ' + n(-.07) + ' ' + n(-.35) + ' ' + n(.05) + ' 0 0S' + n(.7) + ' ' + n(.07) + ' ' + n(1.2) + ' ' + n(-.03) + 'V' + n(3) + 'H' + n(-1.2) + 'Z', stroke: R.ink, 'stroke-width': Math.max(2.5, r * .035) }, ic); el('circle', { cx: x, cy: y, r: r, fill: 'none', stroke: R.ink, 'stroke-width': w * 1.9 }, g); el('circle', { cx: x, cy: y, r: r, fill: 'none', stroke: ren, 'stroke-width': w }, g); K.g = g; return K;
  }

  /* ---- uzay: Güneş, Ay, Dünya ve gölgeleri. o: x, y, w, h (kutu), u (birimin boyu), ex, ey (Dünya'nın ortası), D, yildiz, kose, boy (çocuğun boyu), renkler (çocukların)
     ciz(q): q = { M, rm, Rs, f: [...], hava, yol: { a, b, d }, golge: gölgelerin görünürlüğü, soluk: false ise yalnız koyu gölge } ---- */
  function koni(x1, y1, R1, x2, y2, r2, uz) {
    var dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), w = [dx / L, dy / L], p = [-w[1], w[0]], s = (R1 - r2) / L, c = Math.sqrt(1 - s * s), S = (R1 + r2) / L, C = Math.sqrt(1 - S * S);
    function n(a, b) { return [x2 + a * w[0] + b * p[0], y2 + a * w[1] + b * p[1]]; } function y(L) { return 'M' + L.map(function (q) { return q[0].toFixed(2) + ' ' + q[1].toFixed(2); }).join('L') + 'Z'; }
    var t1 = n(r2 * s, r2 * c), t2 = n(r2 * s, -r2 * c), k = s > 0 ? Math.min(uz, r2 * c / s) : uz, koyu = y([t1, n(r2 * s + k * c, r2 * c - k * s), n(r2 * s + k * c, -r2 * c + k * s), t2]), q1 = n(-r2 * S, r2 * C), q2 = n(-r2 * S, -r2 * C);
    return { koyu: koyu, soluk: y([q1, n(-r2 * S + uz * C, r2 * C + uz * S), n(-r2 * S + uz * C, -r2 * C - uz * S), q2]), uc: s > 0 ? r2 / s : Infinity, t: [t1, t2], q: [q1, q2], isin: [[[x1 + R1 * (w[0] * s + p[0] * c), y1 + R1 * (w[1] * s + p[1] * c)], t1], [[x1 + R1 * (w[0] * s - p[0] * c), y1 + R1 * (w[1] * s - p[1] * c)], t2]], yon: [[w[0] * c - p[0] * s, w[1] * c - p[1] * s], [w[0] * c + p[0] * s, w[1] * c + p[1] * s]] };
  }
  /* Ay'ın gölgesinin Dünya'nın yüzünde kapladığı yer, bizden görünen parçası. Koninin kenarındaki ışınlar küreyle kesişir; küreyi ıskalayanın yanında gölge gece sınırına kadar uzanır (kıl payı ıskalayan sınıra yumuşakça kayar) */
  function leke(M, q, tur) {
    var ek = cik(M, [-q.D, 0, 0]), L = boyu(ek), w = birim(ek), e1 = birim(dikme(w, [0, 0, 1])), e2 = dikme(w, e1), s = (tur ? q.Rs + q.rm : q.Rs - q.rm) / L, c = Math.sqrt(1 - s * s), N = 56, H = [], i, j, vuran = 0;
    if (!tur && s > 0 && q.rm / s < boyu(M) - 1) return null;          // koyu gölgenin ucu Dünya'ya varmıyor
    for (i = 0; i < N; i++) { var t = i / N * 2 * PI, e = [0, 1, 2].map(function (j) { return e1[j] * cos(t) + e2[j] * sin(t); }), k = tur ? -1 : 1, Q = M.map(function (m, j) { return m + q.rm * (k * w[j] * s + e[j] * c); }), g = w.map(function (v, j) { return v * c - k * e[j] * s; }), b = carp(Q, g), d = b * b - carp(Q, Q) + 1, z = d > 0 ? -b - Math.sqrt(d) : -b, n = Q.map(function (v, j) { return v + g[j] * z; }); if (d > 0) vuran++; else n[0] *= 1 - yum(boyu(n), 1, 1.012); H.push(birim(n)); }
    var T = -carp(M, w), O = M.map(function (m, j) { return m + w[j] * T; }), uz = boyu(O), ic = uz < (tur ? solukYar(q.rm, T, q.Rs, L) : koyuYar(q.rm, T, q.Rs, L)); if (!vuran && !ic) return null;
    if (uz < 1) { var z2 = Math.sqrt(1 - uz * uz); O = O.map(function (v, j) { return v - w[j] * z2; }); } else O = birim(O);          // gölgenin ortasının değdiği yer
    var gor = H.map(function (n) { return n[2] >= 0; }), kac = gor.filter(Boolean).length, Y = []; if (!kac) return { nokta: [], orta: O }; if (kac === N) return { nokta: H, orta: O };
    for (i = 0; i < N; i++) if (gor[i] && !gor[(i + N - 1) % N]) break; for (j = 0; j < N && gor[(i + j) % N]; j++) Y.push(H[(i + j) % N]);          // görünen kenar, sonra Dünya'nın kenarı boyunca geri
    var a = Math.atan2(Y[Y.length - 1][1], Y[Y.length - 1][0]), b2 = Math.atan2(Y[0][1], Y[0][0]), git = function (x) { x %= 2 * PI; return x < 0 ? x + 2 * PI : x; }, yol = git(b2 - a); if (cos(a + yol / 2) * O[0] + sin(a + yol / 2) * O[1] < 0) yol -= 2 * PI; for (i = 0; i <= 14; i++) Y.push([cos(a + yol * i / 14), sin(a + yol * i / 14), 0]); return { nokta: Y, orta: O };
  }
  function alanYon(L) { var s = 0, i, a, b; for (i = 0; i < L.length; i++) { a = L[i]; b = L[(i + 1) % L.length]; s += a[0] * b[1] - a[1] * b[0]; } return s; }
  function Uzay(ust, o) {
    var u = o.u, Z = { u: u, X: function (x) { return o.ex + x * u; }, Y: function (v) { return o.ey - v * u; } }, g = kirp(ust, 'rect', { x: o.x, y: o.y, width: o.w, height: o.h, rx: o.kose === undefined ? 14 : o.kose }), i; Z.g = g;
    el('rect', { x: o.x, y: o.y, width: o.w, height: o.h, fill: UZAY }, g); var golge = el('g', {}, g), as = el('path', { fill: SOLUK }, golge), ds = el('path', { fill: SOLUK }, golge), ak = el('path', { fill: KOYU }, golge), dk = el('path', { fill: KOYU }, golge); Z.golge = golge;
    yildizlar(g, o.x, o.y, o.w, o.h, o.yildiz === undefined ? Math.round(o.w * o.h / 11000) : o.yildiz, function (a, b) { return Math.hypot(a - Z.X(0), b - Z.Y(0)) < u * 1.2 || Math.hypot(a - Z.X(-o.D), b - Z.Y(0)) < u * 2.1 || (o.bos && o.bos(a, b)); });
    var hale = el('circle', { cx: Z.X(-o.D), cy: Z.Y(0), fill: R.sari, opacity: .28 }, g), gun = el('circle', { cx: Z.X(-o.D), cy: Z.Y(0), fill: R.sari }, g); Z.isin = el('path', { fill: 'none', stroke: R.sari, 'stroke-width': Math.max(3, u * .05), 'stroke-linecap': 'round' }, g);
    var W = Math.max(2.4, u * .045), acik = el('circle', { fill: UZAY }, g), arka = el('path', { fill: 'none', stroke: '#7C8DCB', 'stroke-width': W, 'stroke-linecap': 'round' }, g), ayA = ayCiz(g), hava = el('circle', { cx: Z.X(0), cy: Z.Y(0), r: u * 1.1, fill: '#A9CDF7', opacity: .34 }, g), dunya = el('g', { transform: 'translate(' + Z.X(0) + ' ' + Z.Y(0) + ') scale(' + u + ')' }, g); dunyaCiz(dunya);
    var yuz = kirp(g, 'circle', { cx: Z.X(0), cy: Z.Y(0), r: u }), ys = el('path', { fill: KOYU, opacity: .42 }, yuz), yk = el('path', { fill: KOYU, opacity: .94 }, yuz); Z.kat = el('g', {}, g); var cocuk = (o.renkler || []).map(function (r) { return kisi(g, r); }), on = el('path', { fill: 'none', stroke: '#B9C6F2', 'stroke-width': W, 'stroke-linecap': 'round' }, g), ayO = ayCiz(g);
    /* gölgenin Dünya'nın önünden geçen parçası ile değdiği yer tek yol olur: iki kez kararmasın */
    function yuzYolu(L, t) { if (!L || !L.nokta.length) return ''; var P = L.nokta.map(function (n) { return [Z.X(n[0]), Z.Y(n[1])]; }), y = function (Q) { return 'M' + Q.map(function (q) { return q[0].toFixed(2) + ' ' + q[1].toFixed(2); }).join('L') + 'Z'; }, d = y(P); if (L.orta[2] <= 0) return d; var az = 1e9, cok = -1e9, a, b, wx = t[0][0] - t[1][0], wy = t[0][1] - t[1][1]; P.forEach(function (q) { var k = q[0] * wx + q[1] * wy; if (k < az) { az = k; a = q; } if (k > cok) { cok = k; b = q; } }); var D4 = [t[1], a, b, t[0]]; if (alanYon(D4) * alanYon(P) < 0) D4.reverse(); return d + y(D4); }
    Z.ciz = function (q) {
      var M = q.M, x = Z.X(M[0]), y = Z.Y(M[1]), sx = Z.X(-o.D), sy = Z.Y(0), uz = o.w * 1.3, G = { D: o.D, Rs: q.Rs, rm: q.rm }, ek = birim(cik(M, [-o.D, 0, 0])), T = -carp(M, ek), Pe = M[2] + ek[2] * T, gen = solukYar(q.rm, Math.max(0, T), q.Rs, o.D - Math.abs(M[0])), sol = yum(-M[0], .2, 1.6) * (q.golge === undefined ? 1 : q.golge), gor = (1 - yum(Math.abs(Pe), gen - .1, gen + .5)) * sol, yz = (1 - yum(Math.abs(Pe), gen + .6, gen + 1)) * sol, k1 = koni(sx, sy, q.Rs * u, x, y, q.rm * u, uz), k2 = koni(sx, sy, q.Rs * u, Z.X(0), sy, u, uz); Z.koni = k1;
      ver(gun, { r: (q.Rs * u).toFixed(2) }); ver(hale, { r: (q.Rs * u * 1.12 + 3).toFixed(2) }); ver(as, { d: k1.soluk, opacity: q.soluk === false ? 0 : gor.toFixed(3) }); ver(ak, { d: k1.koyu, opacity: gor.toFixed(3) }); ver(ds, { d: k2.soluk, opacity: q.soluk === false ? 0 : 1 }); ver(dk, { d: k2.koyu });
      var s = q.soluk === false || yz < .01 ? null : leke(M, G, 1), k = yz < .01 ? null : leke(M, G, 0); ver(ys, { d: yuzYolu(s, k1.q), opacity: (.36 * yz).toFixed(3) }); ver(yk, { d: yuzYolu(k, k1.t), opacity: (.94 * yz).toFixed(3) }); Z.leke = { soluk: s, koyu: k, yol: [ys, yk] };
      ver(hava, { opacity: (.34 * havasi(q)).toFixed(3) }); (q.f || []).forEach(function (f, i) { var b = (o.boy || u * .7) / 112, gun = cos(f) > 0; if (cocuk[i].gun !== gun) { cocuk[i].gun = gun; cocuk[i].gozluk(gun); } ver(cocuk[i], { transform: 'translate(' + Z.X(-cos(f)).toFixed(2) + ' ' + Z.Y(sin(f)).toFixed(2) + ') rotate(' + (Math.atan2(-cos(f), sin(f)) / RAD).toFixed(2) + ') scale(' + b.toFixed(4) + ')' }); });
      /* Ay resimde koyu şeridin üstüne geliyor ama aslında gölgenin önünden ya da arkasından geçiyorsa çevresinde aydınlık bir boşluk kalır: gölgede olmadığı belli olsun */
      var kg = golgede(M, G), one = M[2] >= 0 || Math.hypot(M[0], M[1]) > 2 + q.rm, kr = Math.max(0, koyuYar(1, Math.max(0, M[0]), q.Rs, o.D)) + q.rm, ac = yum(M[0], .3, 1.4) * yum(Math.hypot(M[1], M[2]), kr - .06, kr + .16) * yum(Math.abs(M[2]), .4, .95) * (1 - yum(Math.abs(M[1]), kr - q.rm, kr + .2)); Z.acik = ac; ver(acik, { cx: x.toFixed(2), cy: y.toFixed(2), r: (q.rm * u * 1.7).toFixed(2), opacity: ac.toFixed(3) }); [[ayA, !one], [ayO, one]].forEach(function (a) { a[0].g.style.display = a[1] ? '' : 'none'; if (a[1]) { ver(a[0].g, { transform: 'translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ') scale(' + (q.rm * u).toFixed(3) + ')' }); a[0].boya(kg, havasi(q)); } });
      if (q.yol) { var c = [], i2, n = 90; for (i2 = 0; i2 <= n; i2++) c.push(yolda(q.yol, i2 / n * 2 * PI)); var da = '', db = '', oa = 0, ob = 0; for (i2 = 0; i2 < n; i2++) { var p1 = c[i2], p2 = c[i2 + 1], z = Z.X(p1[0]).toFixed(1) + ' ' + Z.Y(p1[1]).toFixed(1), z2 = Z.X(p2[0]).toFixed(1) + ' ' + Z.Y(p2[1]).toFixed(1); if (p1[2] + p2[2] < 0) { da += (oa ? '' : 'M' + z) + 'L' + z2; oa = 1; ob = 0; } else { db += (ob ? '' : 'M' + z) + 'L' + z2; ob = 1; oa = 0; } } ver(arka, { d: da }); ver(on, { d: db }); } else { ver(arka, { d: '' }); ver(on, { d: '' }); }
      Z.ayYeri = [x, y]; Z.kisiYeri = (q.f || []).map(function (f) { var b = (o.boy || u * .7) * .52; return [Z.X(-cos(f)) - cos(f) * b, Z.Y(sin(f)) - sin(f) * b]; });
    };
    Z.kisiler = cocuk; Z.kes = function (id) { [as, ak, ys, yk].forEach(function (e) { ver(e, { 'clip-path': 'url(#' + id + ')' }); }); }; return Z;
  }
  /* Ay'ın yolu: a ve b birbirine dik iki yön, d yarıçap. t = 0 sağda (dolunay), pi solda (yeni ay) */
  function yolda(y, t) { var c = cos(t), s = sin(t); return [0, 1, 2].map(function (j) { return y.d * (c * y.a[j] + s * y.b[j]); }); }
  /* e: yolun eğikliği (radyan), artı ise sol ucu yukarıda. Yola biraz yukarıdan bakılır, bu yüzden basık bir çember görünür (OPAK) */
  function yolKur(d, e) { return { d: d, a: [cos(e), -sin(e), 0], b: [sin(e) * OPAK, cos(e) * OPAK, -Math.sqrt(1 - OPAK * OPAK)] }; }

  /* ---- 1. Kapak ve 11. Kapanış: tepede çocuklar tutulmayı izliyor. s: -1'den 1'e, 0'da Güneş bütünüyle örtülü ---- */
  var sonGok = null; A.gokGoster = function (k) { if (sonGok) sonGok(k); };
  function manzara(kok, yatay, dik) {
    var svg = resim(kok), Q, V, K, yer, zemin, yil, kat, s = -.62, dur = false, sonK = -1, HTML = '';
    function kisiler() { return Q.kisi.map(function (k) { var om = k.om || [-5, -79], ax = om[0], ay = om[1] + 48, L = Math.hypot(ax, ay), bx = om[0] + ax / L * 22, by = om[1] + ay / L * 22; return '<g transform="translate(' + k.x + ' ' + k.y + ') scale(' + k.b + ')">' + A.cocuk(k) + '<g transform="translate(' + bx + ' ' + by + ') rotate(' + (Math.atan2(ax, -ay) / RAD - 8) + ')"><rect x="-6" y="-5" width="24" height="12" rx="3" fill="#1B2544" stroke="#F4F7FF" stroke-width="3"/></g></g>'; }).join(''); }
    function agac(x, y, b) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + b + ')" stroke="#1B2544" stroke-width="5" stroke-linejoin="round"><path d="M-9 4L-6-60H6L9 4Z" fill="#9A6B45"/><path d="M0-172C34-172 44-146 40-132 66-126 66-84 36-76 26-56-26-56-36-76-66-84-66-126-40-132-44-146-34-172 0-172Z" fill="#4FA56E"/></g>'; }
    function kararan(k) { if (Math.abs(k - sonK) < .012) return; sonK = k; yer.innerHTML = HTML.replace(/#[0-9A-Fa-f]{6}/g, function (h) { return h === '#1B2544' ? renk(h, '#070B1C', k) : renk(h, '#1D2A5C', k * .74); }); }
    function ciz() {
      var x = 3.3 * (.13 * s + .87 * s * s * s), as = .1, am = .1075, d = Math.hypot(x * as, .012 * x), G = { as: as, am: am, x: -x * as, y: .012 * x, ara: d || 1e-6, gunes: 1, ay: 1, v: 1 - ortuk(d, as, am), faz: 0, koyu: 0 }; K.ciz(G, {}); kararan(1 - K.isik); ver(kat, { opacity: (.85 * yum(.5 - K.isik, 0, .45)).toFixed(3) });
    }
    return {
      boy: function () {
        V = A.tuval(svg, yatay.boy, dik.boy); Q = V.dik ? dik : yatay; ver(svg, { preserveAspectRatio: V.dik ? 'xMidYMid meet' : Q.kon || 'xMaxYMax meet' }); zemin = el('rect', { x: -2500, y: -2500, width: 6500, height: 5000 }, svg); yil = el('g', { opacity: 0 }, svg); yildizlar(yil, -400, -120, V.w + 500, Q.yer + 60, Q.n, function (a, b) { return Math.hypot(a - Q.x, b - Q.y) < Q.r * 2.4 || (Q.bos && Q.bos(a, b)); });
        kat = el('g', { opacity: 0 }, svg); [[96, '#5B4A78'], [52, '#A8616A'], [20, '#E39A6B']].forEach(function (b) { el('rect', { x: -2500, y: Q.yer - b[0] * Q.b, width: 6500, height: b[0] * Q.b + 90, fill: b[1], opacity: .55 }, kat); });          // tam tutulmada ufuk her yanda alacakaranlıktır
        K = Gok(svg, Q.x, Q.y, { kg: Q.r / .1, ka: 1, zemin: zemin, yildiz: yil, renkler: ['#2C74C4', '#0E1634'], kara: '#0E1634' }); yer = el('g', {}, svg); var y = Q.yer;
        HTML = '<path d="M-2500 ' + (y + 30) + 'L-400 ' + (y + 6) + 'C' + V.w * .15 + ' ' + (y - 52 * Q.b) + ' ' + V.w * .3 + ' ' + (y + 26 * Q.b) + ' ' + V.w * .52 + ' ' + (y + 4 * Q.b) + 'S' + V.w * .86 + ' ' + (y - 36 * Q.b) + ' ' + (V.w + 60) + ' ' + (y - 4) + 'L4000 ' + (y + 20) + 'V3000H-2500Z" fill="#2F8A5B" stroke="#1B2544" stroke-width="5"/>' + Q.agac.map(function (a) { return agac(a[0], a[1], a[2]); }).join('') + kisiler(); sonK = -1; ciz();
        sonGok = function (k) { dur = true; s = k; ciz(); };
      },
      git: function () { s = A.az ? -.42 : -.62; dur = false; ciz(); }, kare: function (dt) { if (A.az || dur) return; s += dt / 15; if (s > 1.08) s = -1.08; ciz(); }
    };
  }
  var UCLU = [{ ust: '#7259B8', sac: '#4A2C22', el: [[-14, -46], [20, -54]], agiz: 1 }, { ust: '#2A9D8F', sac: '#7A4A21', uzun: true, el: [[-14, -50], [36, -96]], agiz: -1 }, { ust: '#E8A33D', sac: '#23180F', ten: '#C78B5E', el: [[-16, -46], [18, -46]], agiz: 1 }];
  function ucle(L) { return L.map(function (k, i) { var o = {}; for (var a in UCLU[i]) o[a] = UCLU[i][a]; o.x = k[0]; o.y = k[1]; o.b = k[2]; return o; }); }
  A.sahne('kapak', function (kok) { return manzara(kok, { boy: [1366, 768], x: 1010, y: 292, r: 92, yer: 612, b: 1, n: 46, bos: function (a, b) { return a < 700 && b < 330; }, agac: [[1262, 612, .95], [150, 618, .72]], kisi: ucle([[640, 632, 1.12], [748, 634, 1.05], [560, 634, .86]]) }, { boy: [480, 420], x: 300, y: 116, r: 48, yer: 262, b: .6, n: 16, agac: [[428, 264, .56]], kisi: ucle([[126, 278, .74], [196, 279, .69], [70, 279, .57]]) }); });
  A.sahne('kapanis', function (kok) { return manzara(kok, { boy: [1366, 500], x: 1010, y: 150, r: 74, yer: 360, b: .9, n: 34, bos: function (a, b) { return a < 760 && b < 190; }, agac: [[1262, 360, .8], [150, 364, .6]], kisi: ucle([[640, 378, .98], [736, 380, .92], [566, 380, .76]]) }, { boy: [480, 330], x: 300, y: 76, r: 42, yer: 218, b: .6, n: 14, agac: [[428, 220, .5]], kisi: ucle([[126, 234, .68], [190, 235, .63], [76, 235, .53]]) }); });

  /* ---- 2. Gölge nereye düşer: Dünya'nın kenarına tahmin işareti konur, sonra ışınlar ve gölge çizilir ---- */
  A.sahne('isinma', function (kok) {
    var svg = resim(kok), V, Z, g, Q, a, kes, T = A.tahmin(svg, { uzak: 110, yer: function (k) { var f = (78 - 156 * k) * RAD; return { x: Z.X(-cos(f)), y: Z.Y(sin(f)), a: Math.atan2(-sin(f), -cos(f)) }; } });
    function ciz(k) {          // k: 0 gölge yok, .5 ışınlar Ay'a vardı, 1 gölge Dünya'da
      Z.ciz({ M: [-Q.d * cos(a), Q.d * sin(a), 0], rm: Q.rm, Rs: Q.Rs }); var K = Z.koni, x0 = Z.ayYeri[0], x1 = Z.X(-.7), q = A.sinir(k * 2 - 1, 0, 1), d = ''; ver(kes, { x: x0 - 60, width: q > 0 ? 60 + (x1 - x0) * q + (q >= 1 ? 999 : 0) : 0 });
      K.isin.forEach(function (i, n) { var u = A.sinir(k * 2, 0, 1), L = Math.max(0, (Z.X(-.86) - i[1][0]) / K.yon[n][0]) * q; if (!k) return; d += 'M' + i[0].map(function (v) { return v.toFixed(1); }).join(' ') + 'L' + (ara(i[0][0], i[1][0], u) + K.yon[n][0] * L).toFixed(1) + ' ' + (ara(i[0][1], i[1][1], u) + K.yon[n][1] * L).toFixed(1); }); ver(Z.isin, { d: d, opacity: .9 });
    }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 330], [480, 300]); Q = V.dik ? { u: 44, ex: 380, D: 8.9, d: 2.95, rm: .36, Rs: 1.12 } : { u: 76, ex: 950, D: 12.7, d: 3.5, rm: .38, Rs: 1.22 }; Z = Uzay(svg, { x: 0, y: 0, w: V.w, h: V.h, u: Q.u, ex: Q.ex, ey: V.h / 2 + (V.dik ? 12 : 14), D: Q.D });
        var id = 'tk' + (++no); kes = el('rect', { x: 0, y: -50, width: 10, height: V.h + 100 }, el('clipPath', { id: id }, svg)); Z.kes(id); a = hiza(33 * RAD, Q.d, Q.D); g = el('g', {}, svg);
      },
      git: function (k, canli) { if (k && canli) { ciz(0); A.beklet(); A.yuru(3.1, function (q) { ciz(q); }, A.goster); } else ciz(k ? 1 : 0); T.ciz(g); }, kare: function () {}
    };
  });

  /* ---- 3. Göze yakın para, uzaktaki ağacı örter. Bakış çizgileri gözden çıkar, paranın kenarından geçer ---- */
  A.sahne('para', function (kok) {
    var svg = resim(kok), V, Q, kol, para, cizgi, kor, hal, w, c; A.paraOran = function () { return Q.oran; };          // paranın örttüğü yer / ağacın boyu
    function agac(ust, x, y, b) { var g = el('g', { transform: 'translate(' + x + ' ' + y + ') scale(' + b + ')' }, ust); A.sekil(g, 'M-11 100L-8 20H8L11 100Z', '#A9743F', 5); A.sekil(g, 'M0-100C44-100 58-66 52-48 88-40 88 18 48 28 34 54-34 54-48 28-88 18-88-40-52-48-58-66-44-100 0-100Z', '#5DB075', 5); return g; }          // 200 birim boyunda, ortası (0, 0)
    function ciz() {
      var ex = Q.x + 10.5 * Q.s, ey = Q.ey, px = ex + c, h = [(px - Q.x) / Q.s, -100 - 1]; kol.innerHTML = '<g transform="translate(' + Q.x + ' ' + (ey + 100 * Q.s) + ') scale(' + Q.s + ')">' + A.cocuk({ ust: '#7259B8', agiz: 0, el: [[-15, -46], [h[0], h[1] + 6]], ayak: [[-9, 0], [9, 0]] }) + '</g>';
      ver(para, { cx: px, cy: ey, rx: Math.max(3.4, Q.r * .3), ry: Q.r }); ver(hal, { transform: 'translate(' + px + ' ' + ey + ')' }); var t = Q.r / Math.sqrt(c * c - Q.r * Q.r), X = Q.ax, y = t * (X - ex); ver(cizgi, { d: 'M' + ex + ' ' + ey + 'L' + X + ' ' + (ey - y) + 'M' + ex + ' ' + ey + 'L' + X + ' ' + (ey + y) }); ver(kor, { d: 'M' + px + ' ' + (ey - t * c) + 'L' + X + ' ' + (ey - y) + 'V' + (ey + y) + 'L' + px + ' ' + (ey + t * c) + 'Z' });
      ver(w, { r: Q.ab * 100 * (t / (100 * Q.ab / (X - ex))) * Q.wk }); Q.oran = y / (100 * Q.ab);
    }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 394], [480, 430]); Q = V.dik ? { x: 48, s: 2.1, ey: 118, ax: 356, ab: .94, r: 11.5, w: V.w, h: 236, wx: 240, wy: 334, wr: 88, wk: .6 } : { x: 110, s: 3.300, ey: 178, ax: 660, ab: 1.58, r: 19, w: 930, h: 394, wx: 1096, wy: 178, wr: 134, wk: .56 };
        var g = kirp(svg, 'rect', { x: 0, y: 0, width: Q.w, height: Q.h, rx: 14 }), yy = Q.ey + 100 * Q.ab - 4; el('rect', { width: Q.w, height: Q.h, fill: '#CFE6FA' }, g); el('rect', { x: -10, y: yy, width: Q.w + 20, height: 400, fill: '#A9D8A4', stroke: R.ink, 'stroke-width': 5 }, g); kor = el('path', { fill: R.ink, opacity: .16 }, g); agac(g, Q.ax, Q.ey, Q.ab); cizgi = el('path', { fill: 'none', stroke: R.ink, 'stroke-width': V.dik ? 2.500 : 3.500, 'stroke-dasharray': V.dik ? '3 8' : '4 11', 'stroke-linecap': 'round' }, g); kol = el('g', {}, g); para = el('ellipse', { fill: '#C9D3E6', stroke: R.ink, 'stroke-width': V.dik ? 3 : 4 }, g);
        var p = el('g', {}, svg), ic = kirp(p, 'circle', { cx: Q.wx, cy: Q.wy, r: Q.wr }), yb = Q.wy + 96 * Q.ab * Q.wk; el('rect', { x: Q.wx - Q.wr, y: Q.wy - Q.wr, width: 2 * Q.wr, height: 2 * Q.wr, fill: '#CFE6FA' }, ic); el('rect', { x: Q.wx - Q.wr - 9, y: yb, width: 2 * Q.wr + 18, height: Q.wr, fill: '#A9D8A4', stroke: R.ink, 'stroke-width': 4 }, ic); agac(ic, Q.wx, Q.wy, Q.ab * Q.wk); w = el('circle', { cx: Q.wx, cy: Q.wy, fill: '#C9D3E6', stroke: R.ink, 'stroke-width': 5 }, ic); el('circle', { cx: Q.wx, cy: Q.wy, r: Q.wr, fill: 'none', stroke: R.ink, 'stroke-width': 13 }, p); el('circle', { cx: Q.wx, cy: Q.wy, r: Q.wr, fill: 'none', stroke: MOR, 'stroke-width': 7 }, p);
        A.yazi(svg, Q.wx, Q.wy + Q.wr + (V.dik ? 0 : 46), V.dik ? '' : 'çocuğun gördüğü', { b: 30, k: 600 }); Q.c0 = 28 * Q.s; Q.c1 = 13 * Q.s; c = Q.c0; hal = halka(svg, Q.r + (V.dik ? 9 : 13), V.dik ? 30 : 36); function koy(v) { c = A.sinir(v, Q.c1, Q.c0); ciz(); }
        A.tut(svg, hal, { ad: 'Para', cek: function (x) { koy(x - Q.x - 10.5 * Q.s); }, tus: function (d) { koy(c + d * 4); } }); ciz();
      },
      git: function (k, canli) { if (!k) { c = Q.c0; ciz(); return; } var a = c, b = Math.min(c, 15 * Q.s); if (!canli) { c = b; ciz(); return; } A.yuru(1.7, function (q) { c = ara(a, b, A.yumusak(q)); ciz(); }); }
    };
  });

  /* ---- 4. Güneş tutulması: iki çocuk, iki pencere ---- */
  A.sahne('gunes', function (kok) {
    var svg = resim(kok), V, Z, Q, W, a, f, elle = false, hc, ha, yur, S = A.gunesSahne = {};
    function M() { return [-Q.d * cos(a), Q.d * sin(a), 0]; }
    function ciz() { var q = { M: M(), rm: Q.rm, Rs: Q.Rs, D: Q.D, f: f }; Z.ciz(q); S.G = f.map(function (x, i) { var G = bak(x, q.M, q); W[i].ciz(G, q); return G; }); hc.forEach(function (h, i) { h.style.display = elle ? '' : 'none'; ver(h, { transform: 'translate(' + Z.kisiYeri[i][0] + ' ' + Z.kisiYeri[i][1] + ')' }); }); ha.style.display = elle ? '' : 'none'; ver(ha, { transform: 'translate(' + Z.ayYeri[0] + ' ' + Z.ayYeri[1] + ')' }); }
    function bas() { f = [12 * RAD, -52 * RAD]; a = Q.bas; }
    S.koy = function (x, y, z) { f = [x * RAD, y * RAD]; if (z !== undefined) a = z * RAD; ciz(); return S.G.map(function (g) { return g.v; }); }; S.hiza = function (x) { return hiza(x * RAD, Q.d, Q.D) / RAD; };
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 330], [480, 420]); Q = V.dik ? { u: 43, ex: 388, D: 9.1, d: 3, rm: .34, Rs: 1.08, h: 226, w: 480, bas: 36 * RAD, boy: 34 } : { u: 80, ex: 795, D: 10.1, d: 3.200, rm: .34, Rs: 1.16, h: 330, w: 985, bas: 31 * RAD, boy: 58 };
        Z = Uzay(svg, { x: 0, y: 0, w: Q.w, h: Q.h, u: Q.u, ex: Q.ex, ey: Q.h / 2, D: Q.D, renkler: [MOR, YESIL], boy: Q.boy }); var kg = .46 * (Q.D - 1) / Q.Rs, yer = V.dik ? [[142, 326, 78, 34], [390, 326, 78, 282]] : [[1158, 81, 76, 1040], [1158, 249, 76, 1040]];
        W = yer.map(function (p, i) { ver(kisi(svg, [MOR, YESIL][i]), { transform: 'translate(' + p[3] + ' ' + (p[1] + (V.dik ? 34 : 42)) + ') scale(' + (V.dik ? .6 : .76) + ')' }); return Pencere(svg, p[0], p[1], p[2], [MOR, YESIL][i], { kg: kg, ka: kg }); });
        ha = halka(svg, Q.rm * Q.u + 9, V.dik ? 28 : 34); A.tut(svg, ha, { ad: 'Ay', al: function () { A.birak(yur); }, cek: function (x, y) { a = A.sinir(Math.atan2(Q.h / 2 - y, Q.ex - x), -32 * RAD, 32 * RAD); ciz(); }, tus: function (d) { a = A.sinir(a + d * RAD, -32 * RAD, 32 * RAD); ciz(); } });
        hc = [0, 1].map(function (i) { var h = halka(svg, Q.boy * .62, V.dik ? 26 : 36); function koy(v) { f[i] = A.sinir(v, -84 * RAD, 84 * RAD); ciz(); } return A.tut(svg, h, { ad: i ? 'Yeşil giysili çocuk' : 'Mor giysili çocuk', cek: function (x, y) { koy(Math.atan2(Q.h / 2 - y, Q.ex - x)); }, tus: function (d) { koy(f[i] + 3 * d * RAD); } }); }); bas(); ciz();
      },
      git: function (k, canli) {
        var son = hiza(12 * RAD, Q.d, Q.D); if (!canli || k < 1) { A.birak(yur); bas(); if (k) a = son; } else if (k === 1) { bas(); yur = A.yuru(5, function (q) { var z = 1 - q; a = son + (Q.bas - son) * (.35 * z + .65 * z * z * z); ciz(); }); } elle = k > 1; ciz();          // yürüyüş bitmeden Devam'a basılırsa Ay yoluna gider; çocuk Ay'ı tutarsa durur
      }, kare: function () {}
    };
  });

  /* ---- 5. Ay tutulması: Ay, Dünya'nın gölgesinden geçer ---- */
  A.sahne('ay', function (kok) {
    var svg = resim(kok), V, Z, Q, W, a, f, elle = false, hc, ha, yur, S = A.aySahne = {};
    function ciz() { var q = { M: [Q.d * cos(a), Q.d * sin(a), 0], rm: Q.rm, Rs: Q.Rs, D: Q.D, f: [f] }; Z.ciz(q); S.G = bak(f, q.M, q); W.ciz(S.G, q); hc.style.display = ha.style.display = elle ? '' : 'none'; ver(hc, { transform: 'translate(' + Z.kisiYeri[0][0] + ' ' + Z.kisiYeri[0][1] + ')' }); ver(ha, { transform: 'translate(' + Z.ayYeri[0] + ' ' + Z.ayYeri[1] + ')' }); }
    function bas() { f = 150 * RAD; a = Q.bas; } S.koy = function (x, z) { f = x * RAD; a = z * RAD; ciz(); return S.G; };
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 330], [480, 420]); Q = V.dik ? { u: 38, ex: 296, D: 7.6, d: 3.9, rm: .34, Rs: 1.3, h: 226, w: 480, bas: 30 * RAD, boy: 32 } : { u: 62, ex: 690, D: 11.1, d: 4.1, rm: .34, Rs: 1.5, h: 330, w: 985, bas: 29 * RAD, boy: 48 };
        Z = Uzay(svg, { x: 0, y: 0, w: Q.w, h: Q.h, u: Q.u, ex: Q.ex, ey: Q.h / 2, D: Q.D, renkler: [MOR], boy: Q.boy }); W = Pencere(svg, V.dik ? 262 : 1122, V.dik ? 326 : 165, V.dik ? 86 : 110, MOR, { kg: .42 * (Q.D - 1) / Q.Rs, ka: .56 * (Q.d - 1) / Q.rm }); if (V.dik) ver(kisi(svg, MOR, true), { transform: 'translate(120 360) scale(.6)' });
        ha = halka(svg, Q.rm * Q.u + 9, V.dik ? 28 : 34); A.tut(svg, ha, { ad: 'Ay', al: function () { A.birak(yur); }, cek: function (x, y) { a = A.sinir(Math.atan2(Q.h / 2 - y, x - Q.ex), -30 * RAD, 30 * RAD); ciz(); }, tus: function (d) { a = A.sinir(a + d * RAD, -30 * RAD, 30 * RAD); ciz(); } });
        hc = halka(svg, Q.boy * .62, V.dik ? 26 : 34); A.tut(svg, hc, { ad: 'Çocuk', cek: function (x, y) { f = Math.atan2(Q.h / 2 - y, Q.ex - x); ciz(); }, tus: function (d) { f += 4 * d * RAD; ciz(); } }); bas(); ciz();
      },
      git: function (k, canli) { if (!canli || k < 1) { A.birak(yur); bas(); if (k) a = 0; } else if (k === 1) { bas(); yur = A.yuru(6, function (q) { var z = 1 - q; a = Q.bas * (.7 * z + .3 * z * z); ciz(); }); } elle = k > 1; ciz(); }, kare: function () {}
    };
  });

  /* ---- 6. Eğik yol: on iki ay. Yolun eğikliği hep aynıdır; Güneş'i hep solda çizdiğimiz için yol her ay biraz dönmüş görünür. Alttaki sırada her ay bir yuvarlak.
     Yeni ayda Ay yavaşlar, geçen ayların gölgesi soluk iz kalır. Turuncu halka yılın neresinde olduğumuzdur: Tutulunca Ay hep yeni ayda durur, halka kaydıkça gölgesinin yukarı aşağı gittiği görülür ---- */
  A.sahne('egik', function (kok) {
    var svg = resim(kok), V, Z, Q, ay = [], OP = .2, N = [0, Math.sqrt(1 - OP * OP), OP], q0 = [0, OP, -Math.sqrt(1 - OP * OP)], EG = 25 * RAD, isaret, S = A.egikSahne = {};
    /* m: yılın neresi (0..12, yolun dönüklüğü), z: Ay'ın turdaki yeri (0 dolunay, .5 yeni ay), hiz: ay/saniye, elde: halka tutuluyor, hedef: gidilen ay, bekle: yeniden yürümeye kalan süre, ac: gölgelerin görünürlüğü */
    var m = .5, z = 0, hiz = 0, elde = false, hedef = null, bekle = 0, ac = 0, kay = 0, hx = 0;
    function yolu(m) { var w = PI - (m - .5) * PI / 6, e = EG, a0 = [cos(w), sin(w) * q0[1], sin(w) * q0[2]], b0 = [-sin(w), cos(w) * q0[1], cos(w) * q0[2]]; return { d: Q.d, w: w, b: b0, a: a0.map(function (v, j) { return v * cos(e) + N[j] * sin(e); }) }; }
    function yeri(m, z) { var y = yolu(m); return yolda(y, z * 2 * PI - y.w); }
    function vurur(n) { var M = yeri(n + .5, .5), e = birim(cik(M, [-Q.D, 0, 0])), T = -carp(M, e); return boyu(M.map(function (v, j) { return v + e[j] * T; })) < 1; }
    function yanar(i) { return A.k > 1 || (A.k > 0 && m >= i + .49) ? 1 : 0; }          // bu ayın yuvarlağı ve izi görünür mü
    function ciz() {
      Z.ciz({ M: yeri(m + kay, z), rm: Q.rm, Rs: Q.Rs, yol: yolu(m + kay), soluk: false, golge: ac }); ay.forEach(function (o) { ver(o.ic, { opacity: o.g.toFixed(2) }); ver(o.tac, { opacity: o.v ? o.g.toFixed(2) : 0 }); ver(o.iz, { opacity: (.4 * o.g).toFixed(3) }); }); ver(isaret, { transform: 'translate(' + hx.toFixed(1) + ' ' + Q.sy + ')', opacity: ac.toFixed(2) }); isaret.style.display = A.k ? '' : 'none';
    }
    function yerX() { return ay[0].x + A.sinir(m - .5, 0, 11) * Q.ar; }
    function otur() { ay.forEach(function (o, i) { o.g = yanar(i); }); ac = A.k ? 1 : 0; kay = hiz = 0; hx = yerX(); ciz(); }
    /* Ay'ın hızı (derece/saniye): yeni ay yaklaşırken iyice yavaşlar, gölgenin nereye gittiği görülsün */
    S.hiz = function (z) { var x = (z - .5) * 360; return 230 - 220 * Math.exp(-x * x / 1550); };
    S.vurur = function () { return ay.map(function (_, i) { return vurur(i); }); }; S.hal = function () { return { m: m, z: z, ac: ac, ay: Z.ayYeri.slice(), iz: ay.map(function (o) { return o.g; }), gor: +Z.golge.children[3].getAttribute('opacity') }; }; S.git = function (n) { m = n + .5; z = .5; elde = false; hedef = null; bekle = 9; otur(); }; A.yilGoster = function () { S.git(9); };
    S.kare = function (dt) {
      if (A.az && !A.k) return; var y = 1 - Math.exp(-dt * 10);
      if (!A.k) { z = (z + dt * 130 / 360) % 1; ciz(); return; }
      ac += (1 - ac) * y; kay *= 1 - y * .4; ay.forEach(function (o, i) { o.g += (yanar(i) - o.g) * y; });
      if (hedef !== null) { var f = hedef - m, u = .5 - z; hiz = 0; m += A.sinir(f * y, -dt * 9, dt * 9); z += A.sinir(u * y, -dt * .9, dt * .9); if (!elde && Math.abs(f) < .002 && Math.abs(u) < .001) { bekle -= dt; if (bekle <= 0) { m = hedef; z = .5; hedef = null; } } }          // halka tutuldu: Ay yeni ayda, yıl ileri geri
      else if (bekle > 0) { bekle -= dt; hiz = 0; if (bekle <= 0 && m >= 12) { m = 0; z = 0; } }
      else { var n = Math.max(1, Math.ceil(dt * 240)), i, h = dt / n; for (i = 0; i < n; i++) { hiz += (Math.min(S.hiz(z) / 360, Math.max(.02, (12 - m) * 5)) - hiz) * (1 - Math.exp(-h * 12)); m += hiz * h; z = m - Math.floor(m); if (m >= 12) { m = 12; z = 0; bekle = 6; break; } } }
      var s = yerX() - hx; hx = Math.abs(s) < .05 ? yerX() : hx + s * (1 - Math.exp(-dt * 16)); ciz();
    };
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 420], [480, 390]); Q = V.dik ? { u: 25, ex: 318, ey: 136, D: 13.4, d: 4.300, rm: .4, Rs: 1.12, h: 270 } : { u: 56, ex: 880, ey: 168, D: 15.9, d: 4.500, rm: .37, Rs: 1.12, h: 336 };
        Z = Uzay(svg, { x: 0, y: 0, w: V.w, h: Q.h, u: Q.u, ex: Q.ex, ey: Q.ey, D: Q.D }); ay = []; var r = V.dik ? 13 : 24, ar = Q.ar = V.dik ? 38 : 96, x0 = V.w / 2 - 5.500 * ar, y = Q.sy = Q.h + (V.h - Q.h) / 2 + 2, izler = el('g', {}); Z.golge.insertBefore(izler, Z.golge.firstChild);
        for (var i = 0; i < 12; i++) { var x = x0 + i * ar, g = el('g', {}, svg), v = vurur(i), M = yeri(i + .5, .5), k = koni(Z.X(-Q.D), Q.ey, Q.Rs * Q.u, Z.X(M[0]), Z.Y(M[1]), Q.rm * Q.u, V.w * 1.3), iz = el('g', { opacity: 0 }, izler); el('path', { d: k.koyu, fill: KOYU }, iz); el('circle', { cx: Z.X(M[0]), cy: Z.Y(M[1]), r: Q.rm * Q.u, fill: '#8C9BD0' }, iz); el('circle', { cx: x, cy: y, r: r, fill: '#fff', stroke: '#B9C5DA', 'stroke-width': 3 }, g); var tac = el('circle', { cx: x, cy: y, r: r + (V.dik ? 1.500 : 3), fill: '#fff', stroke: R.sari, 'stroke-width': V.dik ? 4 : 7, opacity: 0 }, g), ic = el('circle', { cx: x, cy: y, r: r - 1, fill: v ? KOYU : R.sari, stroke: R.ink, 'stroke-width': V.dik ? 2 : 3, opacity: 0 }, g); ay.push({ x: x, ic: ic, tac: tac, v: v, g: 0, iz: iz }); }
        isaret = halka(svg, r + (V.dik ? 6 : 12), V.dik ? 30 : 42); A.tut(svg, isaret, { ad: 'Yılın hangi ayı', al: function () { elde = true; if (hedef === null) hedef = m; }, cek: function (x) { hedef = A.sinir((x - x0) / ar, 0, 11) + .5; }, tus: function (d) { hedef = A.sinir(Math.round(hedef - .5) + d, 0, 11) + .5; }, koy: function () { elde = false; hedef = Math.round(hedef - .5) + .5; bekle = 5; } }); if (elde) { elde = false; hedef = Math.round(hedef - .5) + .5; bekle = 5; } otur();
      },
      git: function (k, canli) {
        if (canli && k === 1) { m = z > .5 ? z - 1 : z; kay = .5 - m; hx = yerX(); hedef = null; bekle = 0; }          // Ay kaldığı yerden sürer, yol yerini yumuşakça bulur
        else if (!canli || !k) { elde = false; hedef = null; if (k) { m = 12; z = 0; bekle = 6; } else { m = .5; z = .1; bekle = 0; } otur(); } ciz();
      },
      kare: function (dt) { S.kare(dt); }
    };
  });

  /* ---- 7. Aynı geçiş, Ay yakında ve uzakta ---- */
  A.sahne('uzak', function (kok) {
    var svg = resim(kok), V, L = [], Q, a, BAS = 1.42, S = A.uzakSahne = {};          // a: Ay'ın Güneş ile Dünya'yı birleştiren çizgiden yüksekliği
    function ciz() { S.G = L.map(function (l) { var q = { M: [-Math.sqrt(l.d * l.d - a * a), a, 0], rm: Q.rm, Rs: Q.Rs, D: Q.D, f: [0] }, G = bak(0, q.M, q); l.Z.ciz(q); l.W.ciz(G, q); return G; }); }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 392], [480, 420]); Q = V.dik ? { u: 25, ex: 268, D: 10.7, d: [3.150, 4.3], rm: .3, Rs: 1.12, w: 330, h: 200, r: 64, wx: 409 } : { u: 50, ex: 836, D: 16.700, d: [4.400, 5.9], rm: .36, Rs: 1.500, w: 1000, h: 189, r: 86, wx: 1130 }; L = [];
        [0, 1].forEach(function (n) { var y = n * (V.h - Q.h), g = el('g', {}, svg), Z = Uzay(g, { x: 0, y: y, w: Q.w, h: Q.h, u: Q.u, ex: Q.ex, ey: y + Q.h / 2, D: Q.D, renkler: [MOR], boy: V.dik ? 22 : 38, bos: function (a, b) { return b < y + 56 && a > Q.w * .08 && a < Q.w * .62; } }); A.yazi(svg, V.dik ? 100 : 330, y + (V.dik ? 32 : 44), n ? 'Ay uzakta' : 'Ay yakında', { b: V.dik ? 22 : 30, k: 700, renk: '#fff' }); L.push({ Z: Z, d: Q.d[n], W: Pencere(g, Q.wx, y + Q.h / 2, Q.r, MOR, { kg: .5 * (Q.D - 1) / Q.Rs, ka: 1 }) }); }); a = BAS; ciz();
      },
      git: function (k, canli) { if (!k || !canli) a = k ? 0 : BAS; if (k === 1 && canli) A.yuru(5, function (q) { var z = 1 - q; a = BAS * (.35 * z + .65 * z * z * z); ciz(); }); else if (k === 2 && canli && a > 0) { var b = a; A.yuru(.3 + 2 * b / BAS, function (q) { a = b * (1 - A.yumusak(q)); ciz(); }); } ciz(); }, kare: function () {}
    };
  });

  /* ---- 8 ve 10. Kendi tutulmanı kur: Ay'ın yeri, uzaklığı, yolunun eğikliği, çocuğun yeri, Ay'ın ve Güneş'in boyu, Dünya'nın havası. Uzayın ölçüleri her ekranda aynıdır ---- */
  var D0 = 16, AYB = [.24, .34, .46], GUNB = [.9, 1.3, 1.75], EN = 24.1, BOY = 7.1, PAY = 1.15;
  function donus(a) { a = ((a + 180) % 360 + 360) % 360 - 180; return a; }          // -180..180
  A.deneme({
    ad: 'Güneş, Ay ve Dünya', bas: 'Ay’ı yürüt', dur: 'Durdur',
    sorular: ['Kendi tutulmanı kur. Kurcala, bak ne oluyor.', 'Çocuk Güneş’i halka gibi görsün. Kaç yol bulursun?', 'Ay tutulsun. Çocuk nerede durursa görür?', 'Ay dönsün ama hiç tutulma olmasın. Olur mu?', 'Arkadaşına tutulma kur: Çocuk gökte ne görür?'],
    kur: { yer: 160, uz: 4.4, eg: 4, goz: 0, ay: 1, gun: 1, hava: 1 },
    kod: [['yer', 0, 359, 1], ['uz', 3.4, 6, .1], ['eg', -22, 22, .5], ['goz', -179, 180, 1], ['ay', 0, 2, 1], ['gun', 0, 2, 1], ['hava', 0, 1, 1]],
    ayar: [{ ad: 'Ay', k: 'ay', sec: ['küçük', 'orta', 'büyük'] }, { ad: 'Güneş', k: 'gun', sec: ['küçük', 'orta', 'büyük'] }, { ad: 'Dünya’nın havası', k: 'hava' }],
    kipirda: function (T) { return function (k) { T.sahne.kip = k; }; },
    sahne: function (T) {
      var D = T.D, S = T.sahne = { kip: 0 }, G, svg, Z, W, h = {}, g = null, kosu = false, sur = false, yeni = false, son = '', soz = '';
      /* çizilen değerler (g), kurulan değerlere (D) yumuşakça yaklaşır: hiçbir düğme sıçratmaz */
      function hedef() { return { a: kosu ? g.a : D.yer, uz: D.uz, eg: D.eg, f: D.goz, rm: AYB[D.ay], Rs: GUNB[D.gun], hv: D.hava }; }
      S.otur = function () { g = hedef(); son = ''; S.ciz(); }; S.degis = function (k) { if (k === '') { kosu = false; g = null; return; } if (T.gidiyor && k !== 'yer') sur = true; };
      S.durum = function () { var y = yolKur(g.uz, (g.eg + S.kip * 5) * RAD), M = yolda(y, g.a * RAD), q = { M: M, D: D0, rm: g.rm, Rs: g.Rs, hava: g.hv, f: [g.f * RAD], yol: y }; return q; };
      S.bak = function () { var q = S.durum(); return bak(q.f[0], q.M, q); }; S.gor = function () { return { g: g, Z: Z, G: G, W: W }; };
      S.hizala = function () { T.koy('yer', 180); S.otur(); };
      S.boy = function (q, s) {
        yeni = kosu; G = q; svg = s; var kol = G.en / G.h > 3.35, r = kol ? Math.min(G.h * .4, G.en * .1) : 0, w = G.en - (kol ? 2 * r + 16 : 0), u = Math.min(w / EN, G.h / BOY), ek = Math.max(0, w - u * EN), ex = w - ek * .45 - (6 + PAY + .7) * u, ey = G.h / 2, wx, wy; G.u = u;
        if (kol) { wx = G.en - r - 12; wy = ey - G.yazi * .75; } else { ey = Math.max(G.h / 2, Math.min(G.h - 3.450 * u, G.h * .56)); r = Math.min((ey - .5 * u - 14) / 2, 2.9 * u); wx = ex - 9.6 * u; wy = 10 + r; }
        Z = Uzay(svg, { x: 0, y: 0, w: G.en, h: G.h, kose: 0, u: u, ex: ex, ey: ey, D: D0, renkler: [MOR], boy: Math.max(u * .8, 26), yildiz: Math.round(G.en * G.h / 12000), bos: function (a, b) { return Math.hypot(a - wx, b - wy) < r + 8 || (A.dene && a < G.yazi * 18 && b > G.h - G.yazi * 2.5) || (kol ? Math.abs(a - wx) < r + 10 && b > wy : a < wx && a > wx - r - G.yazi * 6 && Math.abs(b - wy) < G.yazi * 2); } });
        W = Pencere(svg, wx, wy, r, MOR, { kg: 4, ka: 4 }); h.soz = kol ? A.yazi(svg, wx, wy + r + G.yazi * 1.25, 'çocuğun gördüğü', { b: G.yazi, k: 600, renk: '#fff' }) : A.yazi(svg, wx - r - G.yazi * .7, wy - G.yazi * .1, 'çocuğun', { b: G.yazi, k: 600, renk: '#fff', yer: 'end' }); if (!kol) A.yazi(svg, wx - r - G.yazi * .7, wy + G.yazi * 1.1, 'gördüğü', { b: G.yazi, k: 600, renk: '#fff', yer: 'end' }); G.pen = { x: wx, y: wy, r: r };
        if (A.dene) A.yazi(svg, G.yazi, G.h - G.yazi * .8, 'Güneş’e çıplak gözle bakılmaz.', { b: G.yazi, k: 600, renk: '#fff', yer: 'start' });
        h.sap = el('path', { fill: 'none', stroke: '#B9C6F2', 'stroke-width': 2, 'stroke-dasharray': '2 6', 'stroke-linecap': 'round' }, svg);
        if (!T.kilitli('yol')) h.yol = T.tutamak(svg, { yon: 'her', ad: 'Ay’ın yolu', canli: true, cek: function (x, y) { var dx = Math.max(.5, (x - ex) / u), dy = (y - ey) / u; T.koy('uz', Math.hypot(dx, dy) - PAY); T.koy('eg', Math.atan2(dy, dx) / RAD); }, tus: function (d) { T.koy('eg', D.eg + d); } }); else h.yol = null;
        if (!T.kilitli('goz')) { h.goz = halka(svg, Math.max(u * .52, 17), 26); T.tut(h.goz, { ad: 'Çocuk', canli: true, cek: function (x, y) { T.koy('goz', donus(Math.atan2(ey - y, ex - x) / RAD)); }, tus: function (d) { T.koy('goz', donus(D.goz + 3 * d)); } }); } else h.goz = null;
        h.ay = halka(svg, 20, 26); /* bir derece parmak için çok ince: hizaya iki dereceden çok yaklaşan Ay hizaya oturur */ T.tut(h.ay, { ad: 'Ay', cek: function (x, y) { var e = D.eg * RAD, dx = x - ex, dy = ey - y, p = dx * cos(e) - dy * sin(e), q = (dx * sin(e) + dy * cos(e)) / OPAK; if (Math.hypot(p, q) < u * .4) return; var w = (Math.round(Math.atan2(q, p) / RAD) + 360) % 360; if (Math.abs(w - 180) < 3) w = 180; if (Math.abs(donus(w)) < 3) w = 0; T.koy('yer', w); T.degisti('yer'); }, tus: function (d) { T.koy('yer', (D.yer + d * 2 + 360) % 360); T.degisti('yer'); } }); son = '';
      };
      S.hazir = function () { if (yeni) { yeni = kosu = false; sur = true; } if (kosu) {          // yeni: yürürken telefon döndü, kurulan değişmeden yürümeyi sürdürür
          T.koy('yer', (Math.round(g.a) % 360 + 360) % 360); kosu = false; } if (!g) g = hedef(); if (sur) { sur = false; A.sonra(0, function () { if (!T.gidiyor) T.basla(); }); } };
      S.basla = function () { kosu = true; };
      /* Ay hizaya gelirken yavaşlar: tutulma birkaç saniye izlensin (derece/saniye) */
      S.hiz = function (a) { var x = Math.abs(donus(a - 180)), y = Math.abs(donus(a)); return 34 - 32.8 * Math.exp(-x * x / 110) - 28 * Math.exp(-y * y / 260); };
      S.ciz = function () {
        if (!Z) return; if (!g) g = hedef(); var q = S.durum(), im = [q.M.join(), q.rm, q.Rs, g.f, g.hv, S.kip].join('|'); if (im === son) return; son = im; Z.ciz(q); W.ciz(bak(q.f[0], q.M, q), q);
        var e = (g.eg + S.kip * 5) * RAD, k = g.uz + PAY; if (h.yol) { h.yol.yer(Z.X(k * cos(e)), Z.Y(-k * sin(e))); ver(h.sap, { d: 'M' + Z.X((g.uz + .1) * cos(e)) + ' ' + Z.Y(-(g.uz + .1) * sin(e)) + 'L' + Z.X((k - .4) * cos(e)) + ' ' + Z.Y(-(k - .4) * sin(e)) }); }
        if (h.goz) ver(h.goz, { transform: 'translate(' + Z.kisiYeri[0].join(' ') + ')' }); ver(h.ay, { transform: 'translate(' + Z.ayYeri.join(' ') + ')' }); ver(h.ay.lastChild, { r: Math.max(13, g.rm * G.u + 6) });
      };
      S.kare = function (dt) {
        if (!g) g = hedef(); if (kosu) { var n = Math.max(1, Math.ceil(dt * 240)), i; for (i = 0; i < n; i++) g.a += S.hiz(g.a) * dt / n; if (g.a > 720) g.a -= 720; }
        var b = hedef(), k = 1 - Math.exp(-dt * 14); ['uz', 'eg', 'rm', 'Rs', 'hv'].forEach(function (n) { var f = b[n] - g[n]; g[n] = Math.abs(f) < 1e-4 ? b[n] : g[n] + f * k; }); [['a', b.a], ['f', b.f]].forEach(function (p) { if (p[0] === 'a' && kosu) return; var f = donus(p[1] - g[p[0]]); g[p[0]] = Math.abs(f) < .01 ? p[1] : g[p[0]] + f * k; }); S.ciz();
        if (kosu) { var B = S.bak(), y = B.gunes > 0 ? (B.v === 0 ? 'Güneş bütünüyle örtüldü.' : B.v < .98 ? 'Güneş’in bir parçası örtülü.' : '') : B.ay > 0 && B.koyu === 1 ? 'Ay gölgenin içinde.' : ''; if (y !== soz) { soz = y; if (y) T.soyle(y); } }
      };
      return S;
    }
  }, { gorev: { soru: 'Çocuk yerinde dursun. Güneş ona nasıl bütünüyle kapanır?', kur: { yer: 160, uz: 5.1, eg: 0, goz: 14, ay: 1, gun: 1, hava: 1 }, kilit: ['goz'] } });

  /* ---- 9. Kızıl Ay: ışık havadan geçerken bükülür, mavisi dağılır ---- */
  A.sahne('kizil', function (kok) {
    var svg = resim(kok), V, Q, t = 0, gel = 0, sari, kir, mavi, ay, HV = 1.16, kap;
    function ciz() {
      var x0 = Q.sx, xe = Q.ex, r = Q.r, ym = Q.y, a = A.sinir(gel * 2, 0, 1), b = A.sinir(gel * 2 - 1, 0, 1), ds = '', dk = '', dm = ''; ver(kap, { opacity: gel > 0 ? 1 : 0 });
      [-1, 1].forEach(function (s) { [0, 1, 2].forEach(function (n) {
        var h = r * (1.035 + n * .045), y1 = ym + s * h, ys = ym + s * Q.sr * (.5 + n * .2), yb = ym + s * (n - 1) * Q.ar * .5, xa = xe - r * .3, xb = xe + r * .3; ds += 'M' + x0 + ' ' + ys + 'L' + ara(x0, xa, a) + ' ' + ara(ys, y1, a); if (a >= 1) ds += 'Q' + xe + ' ' + (y1 + s * r * .012) + ' ' + xb + ' ' + (y1 - s * r * .02);
        if (b > 0) dk += 'M' + xb + ' ' + (y1 - s * r * .02) + 'L' + ara(xb, Q.ax, b) + ' ' + ara(y1 - s * r * .02, yb, b);
      }); if (a >= 1) for (var i = 0; i < 9; i++) { var k = (i * .37 + t * .22) % 1, th = (i - 4) * .1, L = r * (HV + .04 + .5 * k), yn = th * 2.3, o = r * .1 * Math.min(1, 6 * k * (1 - k)); dm += 'M' + (xe + sin(th) * r * HV + sin(yn) * (L - r * HV)).toFixed(1) + ' ' + (ym + s * (cos(th) * r * HV + cos(yn) * (L - r * HV))).toFixed(1) + 'l' + (sin(yn) * o).toFixed(1) + ' ' + (s * cos(yn) * o).toFixed(1); } });
      ver(sari, { d: ds, 'stroke-dashoffset': (-t * 46) % 28 }); ver(kir, { d: dk, 'stroke-dashoffset': (-t * 46) % 28 }); ver(mavi, { d: dm });
    }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 392], [480, 360]); Q = V.dik ? { sx: 0, sr: 74, ex: 210, r: 58, ax: 420, ar: 21, y: 180 } : { sx: 0, sr: 150, ex: 560, r: 112, ax: 1080, ar: 40, y: 196 }; var g = kirp(svg, 'rect', { width: V.w, height: V.h, rx: 14 }), k = koni(Q.sx, Q.y, Q.sr, Q.ex, Q.y, Q.r, V.w); el('rect', { width: V.w, height: V.h, fill: UZAY }, g); el('path', { d: k.soluk, fill: SOLUK }, g); el('path', { d: k.koyu, fill: KOYU }, g);
        [0, 1, 2].forEach(function (n) { yildizlar(g, n * V.w / 3, 0, V.w / 3, V.h, V.dik ? 4 : 5 + n * 2, function (a, b) { var y = Math.abs(b - Q.y); return Math.hypot(a, y) < Q.sr * 1.25 || Math.hypot(a - Q.ex, y) < Q.r * 1.8 || Math.hypot(a - Q.ax, y) < Q.ar * 1.6 || (a < Q.ex ? y > Q.r * .3 && y < Q.r * 1.25 : a < Q.ax && y < ara(Q.r * 1.3, Q.ar * 1.2, (a - Q.ex) / (Q.ax - Q.ex))); }); });          /* ışınların geçtiği yer boş kalır */ el('circle', { cx: Q.sx, cy: Q.y, r: Q.sr * 1.12, fill: R.sari, opacity: .28 }, g); el('circle', { cx: Q.sx, cy: Q.y, r: Q.sr, fill: R.sari }, g); el('circle', { cx: Q.ex, cy: Q.y, r: Q.r * HV, fill: '#BFDCFB' }, g); dunyaCiz(el('g', { transform: 'translate(' + Q.ex + ' ' + Q.y + ') scale(' + Q.r + ')' }, g));
        kap = el('g', { fill: 'none', 'stroke-linecap': 'round', 'stroke-width': V.dik ? 3 : 5 }, g); sari = el('path', { stroke: R.sari, 'stroke-dasharray': '18 10' }, kap); kir = el('path', { stroke: '#F0604C', 'stroke-dasharray': '18 10' }, kap); mavi = el('path', { stroke: '#6FB4FF' }, kap); ay = ayCiz(g); ver(ay.g, { transform: 'translate(' + Q.ax + ' ' + Q.y + ') scale(' + Q.ar + ')' }); ay.boya(1, 1); ciz();
      },
      git: function (k, canli) { if (!k) gel = 0; else if (k === 1 && canli) A.yuru(3, function (q) { gel = q; }); else if (canli && gel < 1) { var b = gel; A.yuru(.2 + 2 * (1 - b), function (q) { gel = ara(b, 1, q); }); } else gel = 1; ciz(); }, kare: function (dt) { if (!A.k) return; if (!A.az) t += dt; ciz(); }
    };
  });

  $('#phet').onclick = function () { A.ac({ baslik: 'PhET: Kütle Çekimi ve Yörüngeler', phet: 'https://phet.colorado.edu/sims/html/gravity-and-orbits/latest/gravity-and-orbits_tr.html' }); };
  A.basla({ dosya: '__AD__', yol: ['Giriş', 'Kavramlar', 'Deney', 'Tartışma'] });
})();

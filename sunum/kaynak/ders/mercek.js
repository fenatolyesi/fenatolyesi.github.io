/* Ayna ve mercek: slaytların sahneleri. Yerleri ve sözleri ders/mercek.html içinde.
   Her ekrandaki ışın aynı hesaptan çıkar (izle): Aynada geliş açısı dönüş açısına eşittir, camda Snell yasası (cam 1,5; su 1,33) ve tam yansıma. Renkler: sarı ışık, kırmızı yukarıdan çıkan ışın, mavi aşağıdan çıkan ışın, yeşil açı, mor gözün arka duvarı. */
(function () {
  'use strict';
  var A = window.Sunum, R = A.renk, el = A.el, ver = A.ver, $ = A.$, PI = Math.PI, RAD = PI / 180;
  var KOYU = R.ink, SU = '#1E527F', CAMR = '#A9D6F2', KENAR = '#E8F5FD', SOLUK = '#8C9BB5', YESIL = '#7CCB98', MOR = '#B79AF0', TEN = '#E9B48C', SAC = '#4A2C22';
  var resim = function (kok) { return $('.resim svg', kok); };
  function ekle() { var s = {}; Array.prototype.forEach.call(arguments, function (o) { for (var k in o) s[k] = o[k]; }); return s; }
  function s1(v) { return v.toFixed(1); }

  /* ================= Işın izleme =================
     Parça: { tur, x, y, a, ... }. Yerel eksenler: u, parçanın baktığı yön (a açısı); v, boyu.
     ayna { A yarı boy, c bombe (ortası +u yanına çıkar) }: iki yüzü de yansıtan ince parlak sac, kesiti parabol
     mercek { A, c, e kenarın yarı kalınlığı }: c > 0 ortası kalın, c < 0 ortası ince; odak uzaklığı yaklaşık 1 / c
     kup { h yarı kenar, k }: cam küp; k > 0 ise +u yüzü, k < 0 ise -u yüzü daralır, 1 olunca üçgen prizma      kutu { kut: [[u0, u1, v0, v1], ...] } ve daire { r }: ışığı durdurur */
  var CAM = 1.5, SUDA = 1.33, KM = -3.1;                              // KM: mercek yüzeyi, paralel gelen ışınlar tek noktada buluşsun diye biçilmiştir (iyi mercekler gibi)
  function egri(c, K, v) { return c * v * v / (1 + Math.sqrt(1 - (1 + K) * c * c * v * v)); }         // yüzün v yüksekliğinde ortasından ne kadar geride kaldığı
  function bombe(p) { return p.e + Math.max(0, egri(p.c, KM, p.A)); }                                   // merceğin ortasının yarı kalınlığı
  function kalin(p, v) { return bombe(p) - egri(p.c, KM, v); }
  function konik(u, v, du, dv, u0, c, K, B) {                          // u = u0 - w, c v² - 2 w + (1 + K) c w² = 0
    var q = (1 + K) * c, w0 = u0 - u, a = c * dv * dv + q * du * du, b = 2 * c * v * dv + 2 * du - 2 * q * w0 * du, k = c * v * v - 2 * w0 + q * w0 * w0, T, en = null;
    if (Math.abs(a) < 1e-12) { if (Math.abs(b) < 1e-12) return null; T = [-k / b]; } else { var D = b * b - 4 * a * k; if (D < 0) return null; var h = -(b + (b < 0 ? -1 : 1) * Math.sqrt(D)) / 2; T = h ? [h / a, k / h] : [0]; }
    T.forEach(function (t) { if (!(t > 1e-6)) return; var V = v + dv * t, w = w0 - du * t; if (Math.abs(V) > B + 1e-9 || q * w >= 1) return; if (!en || t < en.t) en = { t: t, nu: 1 - q * w, nv: c * V }; }); return en;
  }
  function koseler(p) { var h = p.h, k = p.k || 0, a = h * (1 - Math.max(0, k)), b = h * (1 - Math.max(0, -k)); return [[-h, -b], [h, -a], [h, a], [-h, b]]; }
  function kes(p, u, v, du, dv) {                                      // yerel ışının parçaya ilk değdiği yer: { t, nu, nv (dışa bakan dik), ne }
    var en = null; function al(h, ne) { if (h && (!en || h.t < en.t)) { h.ne = ne; en = h; } }
    function duz(u0, u1, v0, v1, ne) {                                 // eksenlere paralel kutu
      [[u0, -1], [u1, 1]].forEach(function (q) { var t = (q[0] - u) / du, V = v + dv * t; if (t > 1e-6 && V >= v0 - 1e-9 && V <= v1 + 1e-9) al({ t: t, nu: q[1], nv: 0 }, ne); });
      [[v0, -1], [v1, 1]].forEach(function (q) { var t = (q[0] - v) / dv, U = u + du * t; if (t > 1e-6 && U >= u0 - 1e-9 && U <= u1 + 1e-9) al({ t: t, nu: 0, nv: q[1] }, ne); });
    }
    if (p.tur === 'ayna') al(konik(u, v, du, dv, p.c * p.A * p.A / 4, p.c, -1, p.A), 'ayna');
    else if (p.tur === 'mercek') {
      var t0 = bombe(p), e = kalin(p, p.A), h; al(konik(u, v, du, dv, t0, p.c, KM, p.A), 'cam'); h = konik(-u, v, -du, dv, t0, p.c, KM, p.A); if (h) h.nu = -h.nu; al(h, 'cam');
      [-1, 1].forEach(function (s) { var t = (s * p.A - v) / dv; if (t > 1e-6 && Math.abs(u + du * t) <= e + 1e-9) al({ t: t, nu: 0, nv: s }, 'cam'); });
    } else if (p.tur === 'kup') koseler(p).forEach(function (a, i, K) { var b = K[(i + 1) % 4], eu = b[0] - a[0], ev = b[1] - a[1], t = ((a[0] - u) * ev - (a[1] - v) * eu) / (du * ev - dv * eu), w = ((u + du * t - a[0]) * eu + (v + dv * t - a[1]) * ev) / (eu * eu + ev * ev); if (t > 1e-6 && w >= -1e-9 && w <= 1 + 1e-9) al({ t: t, nu: ev, nv: -eu }, 'cam'); });
    else if (p.tur === 'kutu') p.kut.forEach(function (k) { duz(k[0], k[1], k[2], k[3], 'dur'); });
    else if (p.tur === 'daire') { var b = u * du + v * dv, D = b * b - (u * u + v * v - p.r * p.r); if (D > 0 && -b - Math.sqrt(D) > 1e-6) al({ t: -b - Math.sqrt(D), nu: 1, nv: 0 }, 'dur'); }
    return en;
  }
  /* bas: [x, y], a: yönü, L: parçalar, O: { oda: [x0, y0, x1, y1], n: ortam (1 hava) }. Dönen: { P: köşeler, son: 'oda' | parça | null, yuz: durduran yüzün dikinin yerel u'su, boy, kir: kaç kez yön değişti } */
  function izle(bas, a, L, O) {
    var x = bas[0], y = bas[1], dx = Math.cos(a), dy = Math.sin(a), P = [[x, y]], S = { P: P, son: null, boy: 0, kir: 0 }, K = O.oda, n = O.n || 1, i;
    for (i = 0; i < 60; i++) {
      var en = 1e9, ne = 'oda', H = null; if (dx) en = Math.min(en, ((dx > 0 ? K[2] : K[0]) - x) / dx); if (dy) en = Math.min(en, ((dy > 0 ? K[3] : K[1]) - y) / dy);
      L.forEach(function (p) { var c = Math.cos(p.a || 0), s = Math.sin(p.a || 0), X = x - p.x, Y = y - p.y, h = kes(p, X * c + Y * s, Y * c - X * s, dx * c + dy * s, dy * c - dx * s); if (h && h.t < en) { en = h.t; ne = p; H = h; H.c = c; H.s = s; } });
      en = Math.max(0, en); x += dx * en; y += dy * en; S.boy += en; P.push([x, y]); if (ne === 'oda' || H.ne === 'dur') { S.son = ne; S.yuz = H && H.nu; return S; }
      var l = Math.hypot(H.nu, H.nv), nx = (H.nu * H.c - H.nv * H.s) / l, ny = (H.nu * H.s + H.nv * H.c) / l, k = dx * nx + dy * ny; S.kir++;
      if (H.ne === 'ayna') { dx -= 2 * k * nx; dy -= 2 * k * ny; }
      else { var g = k < 0 ? n / CAM : CAM / n, ic = 1 - g * g * (1 - k * k); if (k > 0) { nx = -nx; ny = -ny; } k = Math.abs(k); if (ic < 0) { dx += 2 * k * nx; dy += 2 * k * ny; } else { var m = g * k - Math.sqrt(ic); dx = g * dx + m * nx; dy = g * dy + m * ny; } }
      l = Math.hypot(dx, dy); dx /= l; dy /= l;
    }
    return S;                                                         // camın içinde dolanıp duran ışın 60 sekmeden sonra bırakılır
  }
  A.optik = { izle: izle, konik: konik, koseler: koseler };

  /* ================= Çizim ================= */
  /* ışık: aynı renkteki ışınlar tek çizgi; üstünde yürüyen açık benekler ışığın yönünü gösterir. L: ışığın ucu nereye vardı */
  function Isik(ust, renk, w) {
    var g = el('g', { 'pointer-events': 'none' }, ust), yap = function (k, r, o, d) { return el('path', { fill: 'none', stroke: r, 'stroke-width': k, 'stroke-opacity': o, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-dasharray': d || 'none' }, g); };
    var hale = yap(w * 3.6, renk, .2), uc = yap(w * 4.2, renk, .5), oz = yap(w, renk, 1), ak = A.az ? null : yap(w * .55, '#fff', .85, w * 2.4 + ' ' + w * 13), t = 0;
    return {
      g: g, ciz: function (S, L, bekle) {                              // S: izle() sonuçları
        var d = '', u = ''; if (L === undefined) L = 1e9; if (L > 0) S.forEach(function (s) { var P = s.P, k = L, i; d += 'M' + s1(P[0][0]) + ' ' + s1(P[0][1]); for (i = 1; i < P.length && k > 0; i++) { var a = P[i - 1], b = P[i], m = Math.hypot(b[0] - a[0], b[1] - a[1]), o = m > k ? k / m : 1; d += 'L' + s1(a[0] + (b[0] - a[0]) * o) + ' ' + s1(a[1] + (b[1] - a[1]) * o); k -= m; } if (k >= 0 && i === P.length && s.leke !== false) u += 'M' + s1(P[i - 1][0]) + ' ' + s1(P[i - 1][1]) + 'h.01'; });
        [hale, oz].concat(ak || []).forEach(function (e) { ver(e, { d: d }); }); ver(uc, { d: u });
      }, kare: function (dt) { if (ak) { t = (t + dt * w * 26) % (w * 15.4); ver(ak, { 'stroke-dashoffset': s1(-t) }); } }, gor: function (k) { g.style.opacity = k; }
    };
  }
  function enUzun(S) { return Math.max.apply(null, S.map(function (s) { return s.boy; })); }

  /* parçaların resmi. (0, 0) parçanın ortası, s: ölçek; yer(x, y, derece, büyüklük) */
  function yerli(g) { return { g: g, yer: function (x, y, a, k) { ver(g, { transform: 'translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ') rotate(' + (a / RAD).toFixed(2) + ')' + (k === undefined || k === 1 ? '' : ' scale(' + k.toFixed(3) + ')') }); } }; }
  function aynaYol(p, s) { var d = '', i, v; for (i = 0; i <= 24; i++) { v = p.A * (i / 12 - 1); d += (i ? 'L' : 'M') + s1((p.c * p.A * p.A / 4 - p.c * v * v / 2) * s) + ' ' + s1(v * s); } return d; }
  function mercekYol(p, s) { var d = '', i, v; for (i = 0; i <= 24; i++) { v = p.A * (i / 12 - 1); d += (i ? 'L' : 'M') + s1(kalin(p, v) * s) + ' ' + s1(v * s); } for (; i--;) { v = p.A * (i / 12 - 1); d += 'L' + s1(-kalin(p, v) * s) + ' ' + s1(v * s); } return d + 'Z'; }
  function Ayna(ust, w) { var g = el('g', {}, ust), a = A.cizgi(g, '', w * 1.9, SOLUK), b = A.cizgi(g, '', w, '#fff'), o = yerli(g); o.ciz = function (p, s) { var d = aynaYol(p, s); ver(a, { d: d }); ver(b, { d: d }); }; return o; }
  function Cam(ust, w) { var g = el('g', {}, ust), a = el('path', { fill: CAMR, 'fill-opacity': .42, stroke: KENAR, 'stroke-width': w, 'stroke-linejoin': 'round' }, g), o = yerli(g); o.ciz = function (p, s) { ver(a, { d: p.tur === 'kup' ? 'M' + koseler(p).map(function (k) { return s1(k[0] * s) + ' ' + s1(k[1] * s); }).join('L') + 'Z' : mercekYol(p, s) }); }; return o; }
  /* fener: ışığı (+1.15, 0) noktasından çıkar */
  var FENER = [[-1.15, .55, -.46, .46], [.55, 1.15, -.88, .88]];
  function Fener(ust, s) {
    var g = el('g', {}, ust), o = yerli(g), k = Math.max(2.5, s * .09); el('path', { d: 'M' + -1.15 * s + ' ' + -.46 * s + 'H' + .3 * s + 'L' + .72 * s + ' ' + -.88 * s + 'H' + 1.1 * s + 'V' + .88 * s + 'H' + .72 * s + 'L' + .3 * s + ' ' + .46 * s + 'H' + -1.15 * s + 'Z', fill: '#B9C5DA', stroke: R.ink, 'stroke-width': k, 'stroke-linejoin': 'round' }, g);
    A.cizgi(g, 'M' + .3 * s + ' ' + -.46 * s + 'V' + .46 * s, k); el('rect', { x: -.62 * s, y: -.13 * s, width: .5 * s, height: .26 * s, rx: .13 * s, fill: R.ink }, g); var c = el('rect', { x: .95 * s, y: -.88 * s, width: .2 * s, height: 1.76 * s, rx: .08 * s, fill: SOLUK, stroke: R.ink, 'stroke-width': k }, g); o.yak = function (a) { ver(c, { fill: a ? '#FFF1B8' : SOLUK }); }; return o;
  }
  function fenerUc(x, y, a, s, n) { return n.map(function (h) { return [x + Math.cos(a) * 1.16 * s - Math.sin(a) * h * s, y + Math.sin(a) * 1.16 * s + Math.cos(a) * h * s]; }); }
  /* karanlık oda: köşesi yuvarlak koyu kutu; içindekiler taşmaz */
  var no = 0; function oda(svg, x, y, w, h, renk) { var id = 'oda' + ++no, g; el('rect', { x: x, y: y, width: w, height: h, rx: 14 }, el('clipPath', { id: id }, svg)); g = el('g', { 'clip-path': 'url(#' + id + ')' }, svg); el('rect', { x: x, y: y, width: w, height: h, fill: renk || KOYU }, g); g.k = [x, y, x + w, y + h]; return g; }
  function dalgalar(ust, x0, y0, x1, y1, b) { var d = '', i, j, n = 0; for (j = y0 + b * 1.2; j < y1 - b * .5; j += b * 2.3) for (i = x0 + b * (1 + (n++ % 2) * 2.6); i < x1 - b * 2; i += b * 5.2) d += 'M' + s1(i) + ' ' + s1(j) + 'q' + b * .3 + ' ' + -b * .3 + ' ' + b * .6 + ' 0t' + b * .6 + ' 0'; return A.cizgi(ust, d, Math.max(2, b * .1), '#5B95C6'); }
  /* turuncu tutamak (kavram ekranları) */
  function topuz(svg, V, yon, o) { var g = el('g', {}, svg), r = V.dik ? 15 : 18; el('circle', { r: V.dik ? 32 : 34, fill: 'transparent' }, g); el('circle', { r: r, fill: R.tut, stroke: '#fff', 'stroke-width': 3 }, g); el('path', { d: yon === 'yatay' ? 'M-8 0H8M-4-4-9 0-4 4M4-4 9 0 4 4' : yon === 'dikey' ? 'M0-8V8M-4-4 0-9 4-4M-4 4 0 9 4 4' : 'M6-6A8.500 8.500 0 1 0 8 3M7-11V-5H1', fill: 'none', stroke: R.ink, 'stroke-width': 2.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g); A.tut(svg, g, o); return { g: g, yer: function (x, y) { ver(g, { transform: 'translate(' + s1(x) + ' ' + s1(y) + ')' }); } }; }

  /* karşıdan bakan çocuk (kaşıkta görünen): yüzün ortası (0, 0), yarıçapı 50. Tepesindeki topuz baş aşağı olduğunu hemen gösterir */
  function yuz(ust) {
    var g = el('g', {}, ust), I = R.ink, k = 5;
    A.sekil(g, 'M-58 220V480H58V220ZM0 300V480', '#3A4A7A', k); [-1, 1].forEach(function (s) { el('circle', { cx: s * 73, cy: 240, r: 15, fill: TEN, stroke: I, 'stroke-width': k }, g); });      // gövdesi ve bacakları yalnız tümsek yüzde, küçücük görünürken sığar
    A.sekil(g, 'M-88 150Q-86 78-26 68H26Q86 78 88 150V236H-88ZM-58 150V236M58 150V236', '#7259B8', k); el('path', { d: 'M-17 40V74Q0 90 17 74V40Z', fill: TEN, stroke: I, 'stroke-width': k, 'stroke-linejoin': 'round' }, g);
    el('circle', { cx: 0, cy: -66, r: 19, fill: SAC, stroke: I, 'stroke-width': k }, g); [-1, 1].forEach(function (s) { el('circle', { cx: s * 50, cy: 8, r: 10, fill: TEN, stroke: I, 'stroke-width': k }, g); }); el('circle', { r: 50, fill: TEN, stroke: I, 'stroke-width': k }, g);
    el('path', { d: 'M-51 2Q-58-56 0-56 58-56 51 2 42-22 12-32-18-10-51 2Z', fill: SAC, stroke: I, 'stroke-width': k, 'stroke-linejoin': 'round' }, g); var goz = el('g', {}, g); [-1, 1].forEach(function (s) { el('ellipse', { cx: s * 19, cy: 8, rx: 5.5, ry: 6.5, fill: I }, goz); }); A.cizgi(g, 'M-15 25Q0 38 15 25', 5);
    return { g: g, kirp: function (k) { ver(goz, { transform: 'translate(0 8) scale(1 ' + Math.max(.12, k) + ') translate(0 -8)' }); } };
  }
  /* kaşığın önden görünüşü; b: çukurun yarı boyu, sap: sapın boyu. don(c): 1 çukur yüzü, -1 arkası, arada yandan. İçindeki görüntü çukurda ters, tümsekte düz */
  function Kasik(ust, b, sap, w) {
    var g = el('g', {}, ust), id = 'kas' + ++no, en = b * .76, yol = 'M0 ' + -b + 'C' + en * .82 + ' ' + -b + ' ' + en * 1.02 + ' ' + -b * .28 + ' ' + en + ' ' + b * .12 + 'C' + en * .96 + ' ' + b * .66 + ' ' + en * .5 + ' ' + b + ' 0 ' + b + 'C' + -en * .5 + ' ' + b + ' ' + -en * .96 + ' ' + b * .66 + ' ' + -en + ' ' + b * .12 + 'C' + -en * 1.02 + ' ' + -b * .28 + ' ' + -en * .82 + ' ' + -b + ' 0 ' + -b + 'Z';
    var s = b * .1; el('path', { d: 'M' + -s * 1.3 + ' ' + b * .96 + 'Q' + -s * .7 + ' ' + b * 1.2 + ' ' + -s * .8 + ' ' + b * 1.4 + 'L' + -s * 1.2 + ' ' + (b + sap - s) + 'Q' + -s * 1.2 + ' ' + (b + sap) + ' 0 ' + (b + sap) + 'T' + s * 1.2 + ' ' + (b + sap - s) + 'L' + s * .8 + ' ' + b * 1.4 + 'Q' + s * .7 + ' ' + b * 1.2 + ' ' + s * 1.3 + ' ' + b * .96 + 'Z', fill: '#C6D0E0', stroke: R.ink, 'stroke-width': w, 'stroke-linejoin': 'round' }, g);
    var yan = el('path', { fill: '#C6D0E0', stroke: R.ink, 'stroke-width': w, 'stroke-linejoin': 'round' }, g), ic = el('g', {}, g); el('path', { d: yol, transform: 'scale(.9)' }, el('clipPath', { id: id }, ic)); el('path', { d: yol, fill: '#C6D0E0', stroke: R.ink, 'stroke-width': w, 'vector-effect': 'non-scaling-stroke' }, ic);
    var kes = el('g', { 'clip-path': 'url(#' + id + ')' }, ic); el('path', { d: yol, transform: 'scale(.9)', fill: '#E6EEF8' }, kes); var Y = yuz(kes), kenar = el('path', { d: yol, transform: 'scale(.9)', fill: 'none', stroke: R.ink, 'stroke-width': w * .7, 'vector-effect': 'non-scaling-stroke' }, ic);
    return { g: g, ic: ic, yuz: Y, ciz: function (c, kay, boy) {      // boy: [yer, büyüklük] verilirse yüz oraya çizilir (eksi büyüklük: baş aşağı)
       var m = Math.max(.02, Math.abs(c)), on = c > 0, q = (1 - m) * b * .1; ver(yan, { d: 'M0 ' + -b * .99 + 'Q' + b * .2 * (1 - m) + ' 0 0 ' + b * .99 + 'Q' + -b * .2 * (1 - m) + ' 0 0 ' + -b * .99 + 'Z' }); ver(ic, { transform: 'scale(' + m.toFixed(3) + ' 1)' }); kenar.style.display = on ? '' : 'none'; ver(Y.g, { transform: boy ? 'translate(0 ' + s1(boy[0]) + ') scale(' + boy[1].toFixed(3) + ')' : on ? 'translate(' + s1(-kay) + ' ' + -b * .06 + ') scale(' + -b / 138 + ')' : 'translate(' + s1(kay * .5) + ' ' + b * .02 + ') scale(' + b / 260 + ')' }); return q; } };
  }

  /* ================= 1. Kapak ve 12. Kapanış: kaşık yavaşça döner; çukurunda baş aşağı, arkasında düz ================= */
  function kasikSahne(kok, yatay, dik) {
    var svg = resim(kok), K, t = 0, Q;
    function ciz() { var T = t % 11, a = T < 4.2 ? 0 : T < 5.8 ? A.yumusak((T - 4.2) / 1.6) : T < 9.4 ? 1 : 1 - A.yumusak((T - 9.4) / 1.6), g = t % 3.7; K.ciz(Math.cos(a * PI), A.az ? 0 : Math.sin(t * .9) * Q.b * .06); K.yuz.kirp(g > 3.5 ? Math.abs(g - 3.6) * 10 : 1); }
    return { boy: function () { var V = A.tuval(svg, yatay.boy, dik.boy); Q = V.dik ? dik : yatay; K = Kasik(svg, Q.b, Q.sap, Q.w); ver(K.g, { transform: 'translate(' + Q.x + ' ' + Q.y + ') rotate(' + Q.a + ')' }); ciz(); }, git: function () { t = 0; ciz(); }, kare: function (dt) { if (A.az) return; t += dt; ciz(); } };
  }
  A.sahne('kapak', function (kok) { return kasikSahne(kok, { boy: [1366, 553], x: 962, y: 128, b: 212, sap: 400, w: 7, a: 5 }, { boy: [480, 400], x: 250, y: 62, b: 142, sap: 260, w: 6, a: 5 }); });
  A.sahne('kapanis', function (kok) { return kasikSahne(kok, { boy: [1366, 470], x: 962, y: 130, b: 186, sap: 400, w: 7, a: 5 }, { boy: [480, 330], x: 250, y: 70, b: 130, sap: 260, w: 6, a: 5 }); });

  /* ================= 2. Fener yerdeki aynaya tutulur: duvarda nereye düşer? ================= */
  A.sahne('isinma', function (kok) {
    var svg = resim(kok), V, Q, g, I, S, F, L = 0, T = A.tahmin(svg, { bas: .02, son: .98, uzak: 170, yer: function (k) { return { x: Q.dx + 10, y: Q.yer - k * (Q.yer - Q.ust), a: 0 }; } });
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 350], [480, 330]); Q = V.dik ? { yer: 282, ust: 20, dx: 388, kx: 58, s: 1.3, ax: 214, fs: 18 } : { yer: 304, ust: 16, dx: 1096, kx: 130, s: 1.95, ax: 570, fs: 28 };
        var en = V.dik ? 20 : 26, o = oda(svg, 0, 0, Q.dx + en, V.h); el('rect', { x: 0, y: Q.yer, width: V.w, height: V.h, fill: '#3C4A78' }, o); el('rect', { x: Q.dx, y: 0, width: en, height: V.h, fill: '#C9D3E6' }, o);
        var h = [Q.kx + 40 * Q.s, Q.yer - 66 * Q.s], ay = Q.yer - 5, a = Math.atan2(ay - h[1], Q.ax - h[0]), c = el('g', { transform: 'translate(' + Q.kx + ' ' + Q.yer + ') scale(' + Q.s + ')' }, o); c.innerHTML = A.cocuk({ ust: '#7259B8', alt: '#6F86C6', el: [[26, -61], [31, -62]] }); F = Fener(o, Q.fs); F.yer(h[0], h[1], a);
        var ayn = { tur: 'ayna', x: Q.ax, y: ay, a: -PI / 2, A: V.dik ? 52 : 95, c: 0 }, m = Ayna(o, 6); m.ciz(ayn, 1); m.yer(ayn.x, ayn.y, ayn.a); S = [izle(fenerUc(h[0], h[1], a, Q.fs, [0])[0], a, [ayn], { oda: [0, 0, Q.dx, Q.yer] })]; I = Isik(o, R.sari, V.dik ? 3.5 : 5); g = el('g', {}, svg);
      },
      git: function (k, canli) { L = 0; F.yak(k); if (k) { L = canli ? 0 : 1e9; if (canli) { A.beklet(); var b = S[0].boy; A.yuru(2, function (q) { L = b * q; }, function () { L = 1e9; A.goster(); }); } } I.ciz(S, L); T.ciz(g); },
      kare: function (dt) { if (!A.k) return; I.ciz(S, L); I.kare(dt); }
    };
  });

  /* ================= 3. Aynadaki sen: saçından ve ayağından çıkan ışık aynadan göze döner, göz onu düz uzatır ================= */
  A.sahne('sen', function (kok) {
    var svg = resim(kok), V, Q, g, I, S, hayal, uz, k = 0, T = A.tahmin(svg, { bas: 0, son: 1, uzak: 200, yer: function (q) { return { x: Q.x0 + q * (Q.x1 - Q.x0), y: Q.yer }; } });
    function ciz() { var b = Math.min(1, k); I[0].ciz([S[0]], S[0].boy * b); I[1].ciz([S[1]], S[1].boy * b); var u = A.yumusak(k - 1.1); ver(hayal, { opacity: .5 * u }); uz.forEach(function (d) { ver(d, { opacity: u }); }); }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 350], [480, 330]); Q = V.dik ? { yer: 262, x: 105, m: 240, s: 1.7, x0: 150, x1: 460 } : { yer: 282, x: 400, m: 640, s: 2.15, x0: 470, x1: 1150 };
        el('rect', { x: 0, y: Q.yer, width: V.w, height: V.dik ? 14 : 18, rx: 6, fill: '#C3CFE2' }, svg); A.cizgi(svg, 'M3 ' + Q.yer + 'H' + (V.w - 3), 4);
        hayal = el('g', { transform: 'translate(' + (2 * Q.m - Q.x) + ' ' + Q.yer + ') scale(' + -Q.s + ' ' + Q.s + ')' }, svg); var POZ = { ust: '#7259B8', uzun: true }; hayal.innerHTML = A.cocuk(POZ);
        var goz = [Q.x + 11 * Q.s, Q.yer - 100 * Q.s], u = [[Q.x + 2 * Q.s, Q.yer - 119 * Q.s], [Q.x + 21 * Q.s, Q.yer - 4 * Q.s]]; S = u.map(function (p) { var ix = 2 * Q.m - p[0], y = goz[1] + (p[1] - goz[1]) * (Q.m - goz[0]) / (ix - goz[0]); return { P: [p, [Q.m, y], goz], boy: Math.hypot(Q.m - p[0], y - p[1]) + Math.hypot(goz[0] - Q.m, goz[1] - y), leke: false, ix: ix }; });
        uz = S.map(function (s, i) { return el('path', { d: 'M' + Q.m + ' ' + s.P[1][1] + 'L' + s.ix + ' ' + s.P[0][1], fill: 'none', stroke: i ? R.mavi : R.kirmizi, 'stroke-width': 4, 'stroke-dasharray': '2 11', 'stroke-linecap': 'round' }, svg); });
        el('rect', { x: Q.m, y: Q.yer - 134 * Q.s, width: 13, height: 134 * Q.s - 2, rx: 4, fill: '#9C6B3E', stroke: R.ink, 'stroke-width': 4 }, svg); el('rect', { x: Q.m - 5, y: Q.yer - 131 * Q.s, width: 8, height: 128 * Q.s, rx: 3, fill: '#DCEBF7', stroke: R.ink, 'stroke-width': 3 }, svg);
        A.yazi(svg, Q.m + 22, Q.yer - 16, 'ayna', { b: V.dik ? 20 : 30, yer: 'start', renk: '#4B5670' }); var c = el('g', { transform: 'translate(' + Q.x + ' ' + Q.yer + ') scale(' + Q.s + ')' }, svg); c.innerHTML = A.cocuk(POZ); I = [Isik(svg, R.kirmizi, V.dik ? 3.5 : 4.5), Isik(svg, R.mavi, V.dik ? 3.5 : 4.5)]; g = el('g', {}, svg);
      },
      git: function (n, canli) { k = n ? canli ? 0 : 3 : 0; if (n && canli) { A.beklet(); A.yuru(3.4, function (q) { k = q * 2.2; }, A.goster); } ciz(); T.ciz(g); }, kare: function (dt) { if (!A.k) return; ciz(); I[0].kare(dt); I[1].kare(dt); }
    };
  });

  /* ================= 4. Geliş ve dönüş açısı eş. elle: fener aynanın çevresinde gezer, ayna eğilir ================= */
  A.sahne('ayna', function (kok) {
    var svg = resim(kok), V, L = [], elle = false, isik = 0, is = null;
    function kur(q) {                                                  // f: fenerin, m: aynanın düşeyden açısı (derece)
      var X = q.cx, Y = q.cy, f = (q.f - 90) * RAD, D = q.D, a = f + PI, ayn = { tur: 'ayna', x: X, y: Y, a: (q.m - 90) * RAD, A: q.A, c: 0 }, F = { tur: 'kutu', x: X + D * Math.cos(f), y: Y + D * Math.sin(f), a: a, kut: FENER.map(function (k) { return k.map(function (z) { return z * q.fs; }); }) };
      q.F.yer(F.x, F.y, a); q.M.yer(X, Y, ayn.a); q.par.yer(F.x, F.y, a); var S = izle(fenerUc(F.x, F.y, a, q.fs, [0])[0], a, [ayn, F], { oda: q.o.k }), sap = q.f - q.m; q.S = [S]; q.geri = S.son === F && S.yuz === 1;
      if (Math.abs(sap) > .01) q.yan = sap < 0 ? -1 : 1; if (q.geri && Math.abs(sap) < 3) {      // dönen ışın gidenin tam üstüne binerdi: ikisi noktalı çizginin iki yanına azıcık açılır
        var o = q.yan * q.ara * (1 - Math.abs(sap) / 3), tx = Math.cos(q.m * RAD) * o, ty = Math.sin(q.m * RAD) * o, B = S.P; S.P = [[B[0][0] + tx, B[0][1] + ty], [B[1][0] + tx, B[1][1] + ty], [B[1][0] - tx, B[1][1] - ty], [B[2][0] - tx, B[2][1] - ty]];
      }
      if (q.f > 45) q.uc = -1; else if (q.f < -45) q.uc = 1; ucYer(q); q.tf.yer(F.x + Math.cos(f) * (q.fs * 1.15 + q.u - 9), F.y + Math.sin(f) * (q.fs * 1.15 + q.u - 9));
      var n = (q.m - 90) * RAD, d = (q.f - q.m) * RAD, r = q.r; function dilim(e) { var x = X + r * Math.cos(n + e), y = Y + r * Math.sin(n + e); return 'M' + X + ' ' + Y + 'L' + s1(X + r * Math.cos(n)) + ' ' + s1(Y + r * Math.sin(n)) + 'A' + r + ' ' + r + ' 0 0 ' + (e > 0 ? 1 : 0) + ' ' + s1(x) + ' ' + s1(y) + 'Z'; } ver(q.aci, { d: Math.abs(d) < .01 ? '' : dilim(d) + dilim(-d) }); ver(q.dik, { d: 'M' + X + ' ' + Y + 'L' + s1(X + r * 1.45 * Math.cos(n)) + ' ' + s1(Y + r * 1.45 * Math.sin(n)) });
    }
    function ucYer(q) { var r = (q.A + q.u) * q.k; q.tm.yer(q.cx + Math.cos(q.m * RAD) * r, q.cy + Math.sin(q.m * RAD) * r); }        // aynanın tutamağı fenerin olmadığı uçta durur
    function ciz() { L.forEach(function (q) { var b = q.D; q.I.ciz(q.S, isik * 1300); var a = A.yumusak((isik * 1300 - b) / 160); ver(q.aciG, { opacity: a }); [q.tf, q.tm].forEach(function (t) { t.g.style.display = elle ? '' : 'none'; }); q.F.yak(isik); }); }
    function sinirla(q) { q.m = A.sinir(q.m, -32, 32); q.f = A.sinir(q.f, Math.max(-82, q.m - 80), Math.min(82, q.m + 80)); }
    function panel(n) {
      var w = V.dik ? 480 : 612, h = V.dik ? 224 : 340, o = oda(svg, V.dik ? 0 : n * 628, V.dik ? n * 236 : 0, w, h), q = { o: o, cx: o.k[0] + w / 2, cy: o.k[3] - (V.dik ? 62 : 84), D: V.dik ? 100 : 178, A: V.dik ? 58 : 92, fs: V.dik ? 21 : 32, r: V.dik ? 52 : 84, u: V.dik ? 22 : 28, n: n, ara: V.dik ? 5 : 7, yan: -1, uc: 1, k: 1, isi: 0, geri: false };
      A.cizgi(o, 'M' + q.cx + ' ' + q.cy + 'V' + (o.k[3] + 9), V.dik ? 9 : 13, '#5B6E94'); q.aciG = el('g', { opacity: 0 }, o); q.aci = el('path', { fill: YESIL, 'fill-opacity': .75 }, q.aciG); q.dik = el('path', { stroke: '#fff', 'stroke-width': 3.5, 'stroke-dasharray': '1 10', 'stroke-linecap': 'round' }, q.aciG); q.I = Isik(o, R.sari, V.dik ? 3.5 : 5); q.M = Ayna(o, V.dik ? 6 : 8); q.M.ciz({ A: q.A, c: 0 }, 1); q.par = isilti(o, q.fs); q.F = Fener(o, q.fs);
      function aci(x, y) { return Math.atan2(y - q.cy, x - q.cx) / RAD + 90; } function sar(b) { return b > 180 ? b - 360 : b; }
      q.tf = topuz(svg, V, 'don', { ad: 'Fener', cek: function (x, y) { q.f = sar(aci(x, y)); if (Math.abs(q.f - q.m) < 1.5) q.f = q.m; sinirla(q); kur(q); ciz(); }, tus: function (d) { q.f += d * 4; sinirla(q); kur(q); ciz(); } });
      q.tm = topuz(svg, V, 'don', { ad: 'Ayna', cek: function (x, y) { q.m = A.sinir(Math.atan2((y - q.cy) * q.uc, Math.max(1, (x - q.cx) * q.uc)) / RAD, Math.max(-32, q.f - 80), Math.min(32, q.f + 80)); if (Math.abs(q.f - q.m) < 1.5) q.m = A.sinir(q.f, -32, 32); kur(q); ciz(); }, tus: function (d) { q.m = A.sinir(q.m + d * 3, Math.max(-32, q.f - 80), Math.min(32, q.f + 80)); kur(q); ciz(); } }); return q;
    }
    /* ışık fenere geri varınca camının çevresinde beliren kısa çizgiler */
    function isilti(ust, s) { var g = el('g', { opacity: 0 }, ust), d = '', o = yerli(g); [-1, 1].forEach(function (y) { [62, 88, 114].forEach(function (a) { var c = Math.cos(a * RAD), n = Math.sin(a * RAD) * y; d += 'M' + s1((1.05 + c * 1.35) * s) + ' ' + s1(n * 1.35 * s) + 'L' + s1((1.05 + c * 1.9) * s) + ' ' + s1(n * 1.9 * s); }); }); A.cizgi(g, d, s * .15, R.sari); return o; }
    function sifir() { L.forEach(function (q) { q.f = q.n ? -62 : -26; q.m = 0; q.k = q.uc = 1; q.isi = 0; kur(q); }); }
    A.aynaGoster = function () { L[0].f = -18; L[0].m = 20; L[1].f = -40; L[1].m = -26; L.forEach(kur); ciz(); };
    return {
      boy: function () { V = A.tuval(svg, [1240, 340], [480, 460]); L = [0, 1].map(panel); sifir(); },
      git: function (k, canli) { A.birak(is); elle = k > 1; if (k < 2 || !canli) sifir(); isik = k ? 1 : 0; if (k === 1 && canli) is = A.yuru(1.7, function (q) { isik = q; ciz(); }); ciz(); }, kare: function (dt) {
        L.forEach(function (q) {
          if (isik) q.I.kare(dt); var h = q.geri && isik === 1 ? 1 : 0, y = A.az ? 1 : 1 - Math.exp(-dt * 12); if (Math.abs(h - q.isi) > .002) { q.isi += (h - q.isi) * y; ver(q.par.g, { opacity: q.isi.toFixed(3) }); }
          if (Math.abs(q.uc - q.k) > .002) { q.k += (q.uc - q.k) * y; if (Math.abs(q.uc - q.k) <= .002) q.k = q.uc; ucYer(q); }
        });
      }
    };
  });

  /* ================= 5. Ortası kalın ve ortası ince mercek. elle: cam şişer, incelir; fener yukarı aşağı kayar ================= */
  A.sahne('mercek', function (kok) {
    var svg = resim(kok), V, L = [], elle = false, isik = 0, is = null;
    function kur(q) {
      var P = q.P, p = { tur: 'mercek', x: P.mx, y: q.y0, a: 0, A: P.A, c: q.b * P.c, e: P.e }, y = q.y0 + q.y; q.C.ciz(p, 1); q.C.yer(p.x, p.y, 0); q.F.yer(P.fx, y, 0); q.S = fenerUc(P.fx, y, 0, P.fs, P.h).map(function (b) { return izle(b, 0, [p], { oda: q.o.k }); }); q.tf.yer(P.fx - P.fs * .35, y); q.tc.yer(P.mx + q.b * P.yol, q.y0 + P.A + P.ta); ver(q.ray, { d: 'M' + (P.mx - P.yol) + ' ' + (q.y0 + P.A + P.ta) + 'h' + P.yol * 2 });
    }
    function ciz() { L.forEach(function (q) { q.I.ciz(q.S, isik * 760); [q.tf, q.tc].forEach(function (t) { t.g.style.display = elle ? '' : 'none'; }); q.ray.style.display = elle ? '' : 'none'; q.F.yak(isik); }); }
    function panel(n) {
      var w = V.dik ? 480 : 612, h = V.dik ? 224 : 340, o = oda(svg, V.dik ? 0 : n * 628, V.dik ? n * 236 : 0, w, h), q = { o: o, n: n, y0: o.k[1] + h / 2 - (V.dik ? 22 : 24), P: V.dik ? { mx: 190, A: 62, c: 1 / 105, e: 5, fx: 58, fs: 40, h: [-.62, 0, .62], ta: 30, yol: 44, k: 22 } : { mx: o.k[0] + 268, A: 96, c: 1 / 155, e: 7, fx: o.k[0] + 84, fs: 62, h: [-.62, 0, .62], ta: 34, yol: 60, k: 38 } };
      q.I = Isik(o, R.sari, V.dik ? 3.2 : 4.5); q.C = Cam(o, V.dik ? 3 : 4); q.F = Fener(o, q.P.fs); q.ray = el('path', { stroke: '#5B6E94', 'stroke-width': V.dik ? 4 : 5, 'stroke-linecap': 'round' }, svg);
      q.tf = topuz(svg, V, 'dikey', { ad: 'Fener', al: function (x, y) { q.t = y ? y - q.y : 0; }, cek: function (x, y) { q.y = A.sinir(y - q.t, -q.P.k, q.P.k); kur(q); ciz(); }, tus: function (d) { q.y = A.sinir(q.y - d * 8, -q.P.k, q.P.k); kur(q); ciz(); } });
      q.tc = topuz(svg, V, 'yatay', { ad: 'Camın ortası', al: function (x) { q.u = x ? x - q.b * q.P.yol : 0; }, cek: function (x) { q.b = A.sinir((x - q.u) / q.P.yol, -1, 1); if (Math.abs(q.b) < .04) q.b = 0; kur(q); ciz(); }, tus: function (d) { q.b = A.sinir(q.b + d * .1, -1, 1); kur(q); ciz(); } }); return q;
    }
    function sifir() { L.forEach(function (q) { q.b = q.n ? -.8 : .8; q.y = 0; kur(q); }); }
    return {
      boy: function () { V = A.tuval(svg, [1240, 340], [480, 460]); L = [0, 1].map(panel); sifir(); },
      git: function (k, canli) { A.birak(is); elle = k > 1; if (k < 2 || !canli) sifir(); isik = k ? 1 : 0; if (k === 1 && canli) is = A.yuru(1.3, function (q) { isik = q; ciz(); }); ciz(); }, kare: function (dt) { if (isik) L.forEach(function (q) { q.I.kare(dt); }); }
    };
  });

  /* ================= 6. Odak: kâğıt uzaklaştıkça benekler yaklaşır, birleşir, yer değiştirir ================= */
  A.sahne('odak', function (kok) {
    var svg = resim(kok), V, P, I, F, kag, ben, tut, x = 0, m, o, is = null;
    /* asıl soru sonucu söyler: hareket bitene ya da çocuk kâğıdı buluşma yerinden öteye çekene kadar eski başlık durur */
    function soz(k) { A.$$('[data-yalniz]', kok).forEach(function (e) { e.hidden = e.getAttribute('data-yalniz').split(' ').indexOf(String(k)) < 0; }); }
    function bekle() { soz(0); A.bekler = function () { A.bekler = null; soz(A.k); }; }
    function ciz() {
      var y = P.h.map(function (h, i) { var s = izle(fenerUc(P.fx, P.y, 0, P.fs, [h])[0], 0, [m], { oda: [0, 0, x, P.oh] }); s.leke = false; I[i].ciz([s]); return s.P[s.P.length - 1][1] - P.y; });
      ver(kag, { transform: 'translate(' + s1(x) + ' ' + P.y + ')' }); tut.yer(x + 2, P.y + P.kh + (V.dik ? 20 : 26)); tut.g.style.display = A.k ? '' : 'none'; y.forEach(function (d, i) { ver(ben[i], { cy: s1(P.ky + d * P.kk) }); }); if (A.bekler && !is && y[0] - y[2] > P.r) A.goster();
    }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 350], [480, 440]); P = V.dik ? { ow: 480, oh: 232, y: 100, fx: 56, fs: 42, mx: 150, A: 70, c: 1 / 128, e: 5, h: [-.8, 0, .8], x0: 192, x1: 440, kh: 74, kx: 240, ky: 340, kb: 164, kk: 1.5, r: 15 } : { ow: 900, oh: 350, y: 152, fx: 92, fs: 66, mx: 292, A: 110, c: 1 / 262, e: 8, h: [-.8, 0, .8], x0: 372, x1: 856, kh: 116, kx: 1080, ky: 160, kb: 250, kk: 1.55, r: 22 };
        o = oda(svg, 0, 0, P.ow, P.oh); m = { tur: 'mercek', x: P.mx, y: P.y, a: 0, A: P.A, c: P.c, e: P.e }; I = [R.kirmizi, R.sari, R.mavi].map(function (r, i) { return Isik(o, i === 2 ? '#5B9BF0' : i ? r : '#F0506A', V.dik ? 3.2 : 4.5); }); var C = Cam(o, V.dik ? 3 : 4); C.ciz(m, 1); C.yer(m.x, m.y, 0); F = Fener(o, P.fs); F.yer(P.fx, P.y, 0); F.yak(1);
        kag = el('g', {}, o); el('rect', { x: 0, y: -P.kh, width: V.dik ? 7 : 9, height: 2 * P.kh, fill: '#fff' }, kag); A.kutu(svg, P.kx - P.kb / 2, P.ky - P.kb / 2, P.kb, P.kb, 8, '#fff', 4); ben = [2, 0, 1].map(function (i) { return el('circle', { cx: P.kx, r: P.r, fill: ['#F0506A', R.sari, '#5B9BF0'][i] }, svg); }); ben = [ben[1], ben[2], ben[0]]; A.yazi(svg, P.kx, P.ky + P.kb / 2 + (V.dik ? 20 : 36), 'kâğıdın önü', { b: V.dik ? 18 : 28 });
        tut = topuz(svg, V, 'yatay', { ad: 'Kâğıt', al: function (X) { tut.u = X ? X - x : 0; A.birak(is); is = null; }, cek: function (X) { x = A.sinir(X - tut.u, P.x0, P.x1); ciz(); }, tus: function (d) { x = A.sinir(x + d * 12, P.x0, P.x1); ciz(); } }); x = P.x0; ciz();
      },
      git: function (k, canli) { if (k < 2) A.birak(is); if (k < 1) x = P.x0; else if (!canli) { A.birak(is); x = P.x1; } else if (k === 1) { bekle(); is = A.yuru(4, function (q) { x = P.x0 + (P.x1 - P.x0) * A.yumusak(q); ciz(); }, A.goster); } ciz(); },
      kare: function (dt) { I.forEach(function (i) { i.kare(dt); }); }
    };
  });

  /* ================= 7. Aynı mercek havada ve suda ================= */
  A.sahne('su', function (kok) {
    var svg = resim(kok), V, L = [], isik = 0;
    function ciz() { L.forEach(function (q) { q.I.ciz(q.S, isik * (V.w + 40)); q.F.yak(isik); }); }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 400], [480, 400]); var h = 192, D = V.dik; L = [0, 1].map(function (n) {
          var o = oda(svg, 0, n * 208, V.w, h, n ? SU : KOYU), y = o.k[1] + (D ? 104 : 96), m = { tur: 'mercek', x: D ? 138 : 330, y: y, a: 0, A: D ? 56 : 76, c: 1 / (D ? 76 : 188), e: D ? 4 : 6 }, q = { I: null }, fs = D ? 34 : 46, fx = D ? 48 : 96; if (n) dalgalar(o, 0, o.k[1], V.w, o.k[3], D ? 24 : 34);
          q.S = fenerUc(fx, y, 0, fs, [-.68, 0, .68]).map(function (b) { return izle(b, 0, [m], { oda: o.k, n: n ? SUDA : 1 }); }); q.I = Isik(o, R.sari, D ? 3 : 4.2); var C = Cam(o, D ? 3 : 4); C.ciz(m, 1); C.yer(m.x, m.y, 0); q.F = Fener(o, fs); q.F.yer(fx, y, 0); A.yazi(o, V.w - 18, o.k[1] + (D ? 30 : 42), n ? 'Suda' : 'Havada', { yer: 'end', b: D ? 22 : 30, k: 700, renk: '#fff' }); return q;
        });
      },
      git: function (k, canli) { if (k === 1 && canli) { isik = 0; A.yuru(1.6, function (q) { isik = q; ciz(); }); } else isik = k ? 1 : 0; ciz(); }, kare: function (dt) { if (isik) L.forEach(function (q) { q.I.kare(dt); }); }
    };
  });
  /* ================= 8 ve 11. Kendi ışık yolunu kur: üstten görünen karanlık masa (21 x 8 birim, her ekranda aynı), yanında raf =================
     Nesneler: 0, 1, 2 ayna; 3, 4 mercek; 5 cam küp; 6 fener; 7 duvar; 8, 9 çiçek. Raftaki parça masaya sürüklenir, rafa geri konur. Ayna da mercek de elle bükülür.
     Hiçbir şey iç içe geçmez: Her nesne küçük dairelerle kaplıdır, sürüklenen ötekinin çevresinden kayar. Işık her değişmede yeniden izlenir. */
  var EN = 21, BOY = 8, PA = 1.3, AC = .36, MC = .4, KH = .85, CI = .58, CR = .78, BF = [0, 0, 0, .7, -.7, 0], DEMET = [[0], [-.62, 0, .62], [-.72, -.36, 0, .36, .72]], AD = ['Ayna', 'Ayna', 'Ayna', 'Mercek', 'Mercek', 'Cam blok', 'Fener', 'Duvar', 'Çiçek', 'Çiçek'], UZUN = [PA, PA, PA, PA, PA, KH, .88, 1.7, 0, 0];
  function durum(D, i) { return i < 6 ? { m: D.m[i], x: D.x[i], y: D.y[i], a: D.a[i], b: D.b[i] } : i === 6 ? { m: 1, x: D.fx, y: D.fy, a: D.fa, b: 0 } : i === 7 ? { m: 1, x: D.dx, y: D.dy, a: D.da, b: 0 } : { m: 1, x: D.cx[i - 8], y: D.cy[i - 8], a: 0, b: 0 }; }
  function parca(i, s) {
    var p = { x: s.x, y: s.y, a: s.a * RAD, i: i }; if (i < 3) { p.tur = 'ayna'; p.A = PA; p.c = s.b * AC; } else if (i < 5) { p.tur = 'mercek'; p.A = PA; p.c = s.b * MC; p.e = .09; } else if (i === 5) { p.tur = 'kup'; p.h = KH; p.k = s.b; } else if (i < 8) { p.tur = 'kutu'; p.kut = i === 6 ? FENER : [[-.24, .24, -1.7, 1.7]]; } else { p.tur = 'daire'; p.r = CI; } return p;
  }
  function daireler(i, s) {                                            // nesneyi kaplayan daireler: [x, y, yarıçap]
    var p = parca(i, s), L = [], k, v, j; if (i < 3) for (k = -5; k <= 5; k++) { v = k / 5 * (PA - .05); L.push([p.c * PA * PA / 4 - p.c * v * v / 2, v, .17]); } else if (i < 5) for (k = -5; k <= 5; k++) { v = k / 5 * (PA - .08); L.push([0, v, Math.max(.16, kalin(p, v) + .04)]); }
    else if (i === 5) [-.74, -.55, -.275, 0, .275, .55, .74].forEach(function (u) {      // cam blok: dar yanına doğru küçülen daireler
      var t = KH * (1 - Math.abs(p.k) * (1 + (p.k < 0 ? -u : u) / KH) / 2), r = Math.min(.25, KH - Math.abs(u), t * .94), n1 = Math.max(1, Math.ceil((t - r) / .32)); for (j = -n1; j <= n1; j++) L.push([u, (t - r) * j / n1, r]);
    }); else if (i === 6) { for (k = 0; k < 5; k++) L.push([-.68 + k * .28, 0, .5]); for (k = -2; k <= 2; k++) L.push([.84, k * .3, .33]); } else if (i === 7) for (k = -6; k <= 6; k++) { L.push([0, k * .245, .26]); if (Math.abs(k) === 6) L.push([.16, k * .27, .1], [-.16, k * .27, .1]); } else return [[s.x, s.y, CR]];
    var c = Math.cos(p.a), n = Math.sin(p.a); return L.map(function (q) { return [s.x + q[0] * c - q[1] * n, s.y + q[0] * n + q[1] * c, q[2]]; });
  }
  /* i nesnesi s durumunda ötekilere ve kenarlara değmeyecek en yakın yere kaydırılır; yer yoksa null */
  function yerlestir(i, s, ote) {
    var D = daireler(i, s), x = 0, y = 0, n, a, b; for (n = 0; n < 60; n++) {
      var en = 1e-4, ux = 0, uy = 0; for (a = 0; a < D.length; a++) { var X = D[a][0] + x, Y = D[a][1] + y, r = D[a][2]; [[r + .03 - X, 1, 0], [X - EN + r + .03, -1, 0], [r + .03 - Y, 0, 1], [Y - BOY + r + .03, 0, -1]].forEach(function (k) { if (k[0] > en) { en = k[0]; ux = k[1]; uy = k[2]; } }); for (b = 0; b < ote.length; b++) { var dx = X - ote[b][0], dy = Y - ote[b][1], u = Math.hypot(dx, dy) || 1e-6, g = r + ote[b][2] + .08 - u; if (g > en) { en = g; ux = dx / u; uy = dy / u; } } }
      if (!ux && !uy) return { x: s.x + x, y: s.y + y }; x += ux * (en + .004); y += uy * (en + .004);
    } return null;
  }
  function Cicek(ust, s) {
    var g = el('g', {}, ust), hale = el('circle', { fill: R.sari, 'fill-opacity': .2, 'pointer-events': 'none' }, g), d = '', i, o = yerli(g), k = Math.max(1.6, s * .055); for (i = 0; i < 3; i++) { var a = .5 + i * 2.094, c = Math.cos(a), n = Math.sin(a), f = function (r, t) { return s1((r * c - t * n) * s) + ' ' + s1((r * n + t * c) * s); }; d += 'M' + f(.1, 0) + 'C' + f(.29, .27) + ' ' + f(.5, .2) + ' ' + f(.64, 0) + 'C' + f(.5, -.2) + ' ' + f(.29, -.27) + ' ' + f(.1, 0) + 'Z'; }
    el('path', { d: d, fill: '#5FA97C', stroke: R.ink, 'stroke-width': k, 'stroke-linejoin': 'round' }, g); var alt = el('path', { stroke: R.ink, 'stroke-width': k, 'stroke-linejoin': 'round' }, g), us = el('path', { stroke: R.ink, 'stroke-width': k, 'stroke-linejoin': 'round' }, g), orta = el('circle', { fill: '#FFE9B8', stroke: R.ink, 'stroke-width': k }, g);
    o.ciz = function (q) {                                             // q: 0 kapalı, 1 bütün ışık üstünde
      function yap(j0) { var d = '', j; for (j = j0; j < 8; j += 2) { var a = j * PI / 4, c = Math.cos(a), n = Math.sin(a), r1 = .4 + .35 * q, t = .13 + .115 * q, f = function (r, v) { return s1((r * c - v * n) * s) + ' ' + s1((r * n + v * c) * s); }; d += 'M' + f(.06, 0) + 'C' + f(r1 * .5, t * 1.3) + ' ' + f(r1 * .98, t * 1.35) + ' ' + f(r1, 0) + 'C' + f(r1 * .98, -t * 1.35) + ' ' + f(r1 * .5, -t * 1.3) + ' ' + f(.06, 0) + 'Z'; } return d; }
      var m = function (a, b) { return Math.round(a + (b - a) * Math.min(1, q * 1.6)); }; ver(alt, { d: yap(0), fill: 'rgb(' + m(118, 240) + ',' + m(130, 122) + ',' + m(168, 178) + ')' }); ver(us, { d: yap(1), fill: 'rgb(' + m(138, 255) + ',' + m(150, 160) + ',' + m(188, 204) + ')' }); ver(orta, { r: s1((.13 + .09 * q) * s) }); ver(hale, { r: s1(q * 1.15 * s) });
    }; o.ciz(0); return o;
  }

  A.deneme({
    ad: 'Karanlık masa: fener, aynalar, mercekler, duvar ve iki çiçek', bas: null,
    sorular: ['Kendi ışık yolunu kur. Kurcala, bak ne oluyor.', 'İki çiçek birden açsın. Kaç yol bulursun?', 'Bütün ışınlar tek çiçekte toplansın. Nasıl?', 'Işık masada en uzun yolu gitsin. Kaç parçayla?', 'Arkadaşına kur: Işık nereye varır?'],
    kur: { isik: 1, n: 1, su: 0, m: [1, 0, 0, 1, 0, 0], x: [13.5, 10.5, 10.5, 6.5, 10.5, 10.5], y: [4.4, 4, 4, 4.4, 4, 4], a: [128, 0, 0, 0, 0, 0], b: BF, fx: 1.9, fy: 4.4, fa: 0, dx: 16.8, dy: 5.4, da: 0, cx: [9.6, 19.4], cy: [1.2, 5.8] },
    kod: [['isik', 0, 1, 1], ['n', 0, 2, 1], ['su', 0, 1, 1], ['m', 0, 1, 1, 6], ['x', 0, EN, .05, 6], ['y', 0, BOY, .05, 6], ['a', 0, 359.5, .5, 6], ['b', -1, 1, .05, 6], ['fx', 0, EN, .05], ['fy', 0, BOY, .05], ['fa', 0, 359.5, .5], ['dx', 0, EN, .05], ['dy', 0, BOY, .05], ['da', 0, 359.5, .5], ['cx', 0, EN, .05, 2], ['cy', 0, BOY, .05, 2]],
    ayar: [{ ad: 'Fener', k: 'isik' }, { ad: 'Işın', k: 'n', sec: ['1', '3', '5'] }, { ad: 'Su', k: 'su' }],
    kipirda: function (T) { return function (k) { T.sahne.kip(k); }; },
    sahne: function (T) {
      var D = T.D, G, svg, S = T.sahne = {}, N = [], V = [], kat = {}, sec = -1, elde = {}, L = 0, son = null, YOL = [], dirty = true, kipti = 0, uzun = { ac: false, k: 0, en: 0 }, acik = [0, 0], soz = [false, false], H = { don: null, buk: null, yd: 1, yb: 1 }, tek = T.kilitli('tek');
      function kilitli(i) { return i === 6 ? T.kilitli('fener') : i === 7 ? T.kilitli('duvar') : i > 7 ? T.kilitli('cicek') : false; }
      function var_(i) { return !(i === 9 && tek); }
      function X(x) { return G.ox + x * G.s; } function Y(y) { return G.oy + y * G.s; }
      function mod(a) { a = Math.round(a * 2) / 2 % 360; return a < 0 ? a + 360 : a; }
      /* durumu koda oturtarak yazar */
      function koy(i, o) { var k; if (i < 6) for (k in o) T.koy(k, k === 'a' ? mod(o[k]) : o[k], i); else if (i < 8) for (k in o) T.koy((i === 6 ? 'f' : 'd') + k, k === 'a' ? mod(o[k]) : o[k]); else for (k in o) T.koy('c' + k, o[k], i - 8); dirty = true; }
      function otekiler(i) { var O = [], j; for (j = 0; j < 10; j++) if (j !== i && var_(j)) { var s = durum(D, j); if (s.m) O = O.concat(daireler(j, s)); } return O; }

      /* ışığı D'den ya da görünen durumdan izler */
      function isikIzle(al, n, su) {
        var P = [], i, s; for (i = 0; i < 10; i++) if (var_(i)) { s = al(i); if (s.m) P.push(parca(i, s)); } s = al(6); var Q = fenerUc(s.x, s.y, s.a * RAD, 1, DEMET[n]).map(function (b) { return izle(b, s.a * RAD, P, { oda: [0, 0, EN, BOY], n: su ? SUDA : 1 }); }); return Q;
      }
      function say(Q, L) { var c = [0, 0], f = 0; Q.forEach(function (q) { if (q.boy > L || !q.son || q.son === 'oda') return; if (q.son.i > 7) c[q.son.i - 8]++; else if (q.son.i === 6 && q.yuz === 1) f++; }); return { cicek: c.map(function (k) { return k / Q.length; }), fener: f / Q.length }; }
      S.olc = function (D2) { D2 = D2 || D; var Q = isikIzle(function (i) { return durum(D2, i); }, D2.n, D2.su), o = say(Q, 1e9); o.boy = enUzun(Q); o.kir = Q.map(function (q) { return q.kir; }); o.S = Q; return o; };
      S.sigar = function (D2, pay) { for (var i = 0; i < 10; i++) { if (!var_(i)) continue; var s = durum(D2, i), a = daireler(i, s), j; if (!s.m) continue; if (a.some(function (q) { return q[0] < q[2] - pay || q[0] > EN - q[2] + pay || q[1] < q[2] - pay || q[1] > BOY - q[2] + pay; })) return false; for (j = 0; j < i; j++) { var t = durum(D2, j); if (!t.m || !var_(j)) continue; if (daireler(j, t).some(function (p) { return a.some(function (q) { return Math.hypot(p[0] - q[0], p[1] - q[1]) < p[2] + q[2] - pay; }); })) return false; } } return true; };
      S.denetle = function (Y) { return S.sigar(ekle(D, Y), .2); };

      function yuva(i) { var c = i < 3 ? 0 : 1, r = i % 3, q = G.raf; return G.alt ? { x: q.x + q.w * (i + .5) / 6, y: q.y + q.h / 2 } : { x: q.x + q.w * (c ? .69 : .27), y: q.y + q.h * (r + .5) / 3 }; }
      function hedef(i) {                                              // nesnenin duracağı yer, piksel
        var s = durum(D, i), e = elde[i], y; if (s.m) return { x: X(s.x), y: Y(s.y), a: s.a + (i === 0 ? kipti * 16 : 0), b: s.b, k: 1, m: 1 }; if (e && e.p) return { x: e.p.x, y: e.p.y, a: s.a, b: s.b, k: 1, m: 0 }; y = yuva(i); return { x: y.x, y: y.y, a: 0, b: BF[i], k: G.rk, m: 0 };
      }
      S.kip = function (k) { kipti = k; dirty = true; };
      S.degis = function (k) { if (k === 'isik' && D.isik) L = A.az ? 1e9 : 0; dirty = true; };

      S.boy = function (g, s) {
        G = g; svg = s; var h = G.h, yan = Math.max(100, G.en * .14), alt = 104, s1a = Math.min(h / BOY, (G.en - yan) / EN), s2 = Math.min((h - alt) / BOY, G.en / EN); G.alt = s2 > s1a; G.s = G.alt ? s2 : s1a; var W = EN * G.s, B = BOY * G.s;
        if (G.alt) { G.ox = (G.en - W) / 2; G.oy = 0; G.raf = { x: G.ox, y: B, w: W, h: Math.min(h - B, 190) }; } else { var rw = Math.min(G.en - W, G.s * 8.6); G.ox = (G.en - W - rw) / 2; G.oy = (h - B) / 2; G.raf = { x: G.ox + W, y: G.oy, w: rw, h: B }; }
        G.rk = G.alt ? .74 : .68;
        el('rect', { x: 0, y: 0, width: G.en, height: h, fill: '#34426F' }, svg); kat.zemin = el('rect', { x: G.ox, y: G.oy, width: W, height: B, fill: KOYU, style: 'transition:fill .5s' }, svg); kat.dalga = dalgalar(svg, G.ox, G.oy, G.ox + W, G.oy + B, G.s * .62); ver(kat.dalga, { style: 'transition:opacity .5s', 'pointer-events': 'none' });
        var bos = el('rect', { x: 0, y: 0, width: G.en, height: h, fill: 'transparent' }, svg); bos.addEventListener('pointerdown', function () { if (mesgul()) return; sec = -1; dirty = true; });
        yolKur();
        kat.isik = Isik(svg, R.sari, A.sinir(G.s * .085, 2.4, 4.8)); N = []; for (var i = 7; i < 10; i++) if (var_(i)) nesne(i); for (i = 6; i >= 0; i--) nesne(i);
        kat.cubuk = el('path', { stroke: '#fff', 'stroke-width': G.ince ? 2 : 3, 'stroke-opacity': .6, 'stroke-linecap': 'round', fill: 'none', 'pointer-events': 'none' }, svg); kat.buk = T.tutamak(svg, bukum()); kat.don = T.tutamak(svg, donme()); H.don = H.buk = null;
      };
      function nesne(i) {
        var g = el('g', { 'class': 'nesne' }, svg), s = G.s, o = { g: g, hit: null }, w = A.sinir(s * .07, 2.2, 4); N[i] = o; o.hit = el('rect', { fill: 'transparent' }, g);
        if (i < 3) o.c = Ayna(g, A.sinir(s * .13, 4, 8)); else if (i < 6) o.c = Cam(g, w); else if (i === 6) o.c = Fener(g, s); else if (i === 7) { var q = el('g', {}, g), a = -.24 * s, b = -1.7 * s, d = '', j; o.c = yerli(q); el('rect', { x: a, y: b, width: .48 * s, height: 3.4 * s, rx: 2, fill: '#C08A5E', stroke: R.ink, 'stroke-width': w }, q); for (j = 1; j < 6; j++) d += 'M' + a + ' ' + (b + j * 3.4 / 6 * s) + 'h' + .48 * s; A.cizgi(q, d, w * .7); } else o.c = Cicek(g, s);
        if (kilitli(i)) { ver(g, { 'pointer-events': 'none' }); return; }
        g.addEventListener('pointerdown', function () { if (sec !== i && !mesgul()) { sec = i; H.don = H.buk = null; dirty = true; } });
        T.tut(g, { ad: AD[i], al: function (x, y) { var e = elde[i] = { x: V[i].x - x, y: V[i].y - y, p: null }; if (!mesgul()) sec = i; if (!durum(D, i).m) { e.x *= .5; e.y *= .5; } }, cek: function (x, y) { var e = elde[i]; if (e) suru(i, x + e.x, y + e.y, x, y); }, tus: function (d) { klavye(i, d); }, koy: function () { birak(i); } });
      }
      /* her nesnenin kendi tutuluşu vardır (elde[i]): iki parmak ya da iki çocuk iki ayrı şeyi birlikte taşıyabilir. Bir tutamak tutuluyken seçili parça değişmez */
      function mesgul() { return [kat.don, kat.buk].some(function (t) { return t && t.g.classList.contains('tutuldu'); }); }
      function suru(i, x, y, px, py) {
        var s = durum(D, i), wx = (x - G.ox) / G.s, wy = (y - G.oy) / G.s, ic = i > 5 || (G.alt ? (py - G.oy) / G.s < BOY + .15 : (px - G.ox) / G.s < EN + .15); dirty = true; elde[i].p = { x: x, y: y };
        if (!ic) { if (s.m) T.koy('m', 0, i); return; } var q = yerlestir(i, ekle(s, { x: A.sinir(wx, 0, EN), y: A.sinir(wy, 0, BOY) }), otekiler(i)); if (!q) return; if (i < 6) T.koy('m', 1, i); koy(i, q);
      }
      function birak(i) { delete elde[i]; dirty = true; if (i < 6 && !D.m[i]) { koy(i, { x: EN / 2, y: BOY / 2, a: 0, b: BF[i] }); if (sec === i) sec = -1; } }
      function klavye(i, d) { var s = durum(D, i), q; delete elde[i]; if (!s.m) { q = yerlestir(i, ekle(s, { x: 10.5, y: 2 }), otekiler(i)); if (q) { T.koy('m', 1, i); koy(i, q); } return; } q = yerlestir(i, ekle(s, { x: s.x + d * .5 }), otekiler(i)); if (q) koy(i, q); }
      /* çevirme: parmağın parçanın ortası çevresinde döndüğü kadar */
      function dondur(a) { var s = durum(D, sec), q = yerlestir(sec, ekle(s, { a: a }), otekiler(sec)); if (q) koy(sec, { a: a, x: q.x, y: q.y }); }
      function donme() { var a0, b0, top; function aci(x, y) { return Math.atan2(y - V[sec].y, x - V[sec].x) / RAD; } return { yon: 'don', ad: 'Çevir', al: function (x, y) { if (sec < 0) return; a0 = durum(D, sec).a; b0 = aci(x, y); top = 0; }, cek: function (x, y) { if (sec < 0) return; var b = aci(x, y), d = b - b0; d -= Math.round(d / 360) * 360; top += d; b0 = b; dondur(a0 + top); }, tus: function (d) { if (sec >= 0) dondur(durum(D, sec).a + d * 3); } }; }
      function yonu() { return sec < 3 || sec === 5 ? H.yb : 1; }      // aynada tutamak yanına çekilen orta o yana çıkar; mercekte iki yüz birden şişer; cam blokta tutamağın yanı sivrilir
      function bukum() {
        var u0, taban = function () { return G.r * (sec === 5 ? 2.6 : 3.1) + (sec === 5 ? KH * G.s : 0); }, yol = function () { return G.r * 1.3; }; function iz(x, y) { var a = V[sec].a * RAD; return ((x - V[sec].x) * Math.cos(a) + (y - V[sec].y) * Math.sin(a)) * H.yb; } H.yer = function (b) { return taban() + b * yonu() * yol(); };
        function yap(b) { b = A.sinir(b, -1, 1); if (Math.abs(b) < .06) b = 0; var s = durum(D, sec), q = yerlestir(sec, ekle(s, { b: b }), otekiler(sec)); if (q) koy(sec, { b: b, x: q.x, y: q.y }); }
        return { yon: 'yatay', ad: 'Bük', al: function (x, y) { if (sec < 0) return; u0 = iz(x, y) - H.yer(durum(D, sec).b); }, cek: function (x, y) { if (sec < 0) return; yap((iz(x, y) - u0 - taban()) / yol() * yonu()); }, tus: function (d) { if (sec >= 0) yap(durum(D, sec).b + d * .1); } };
      }

      S.hazir = function () { var i; elde = {}; for (i = 0; i < 10; i++) V[i] = hedef(i); if (sec < 0 || !durum(D, sec).m) sec = [0, 1, 2, 3, 4, 5].filter(function (i) { return D.m[i]; })[0]; if (sec === undefined) sec = -1; H.don = H.buk = null; L = A.az ? 1e9 : 0; dirty = true; };
      S.ciz = function () { if (!V.length) return; ver(kat.zemin, { fill: D.su ? SU : KOYU }); ver(kat.dalga, { opacity: D.su ? .7 : 0 }); hepsi(); };
      function yaz(e, k, v) { if (e['_' + k] !== v) { e['_' + k] = v; e.setAttribute(k, v); } }            // değişmeyen şey yeniden yazılmaz: yavaş telefon da yetişsin
      function goster(e, k) { k = k ? '' : 'none'; if (e.style.display !== k) e.style.display = k; }
      function izSur() {
        son = isikIzle(function (i) { var v = V[i]; return { m: i > 5 || (v.m && v.k > .97), x: (v.x - G.ox) / G.s, y: (v.y - G.oy) / G.s, a: v.a, b: v.b }; }, D.n, D.su);
        YOL = son.map(function (q) { return { boy: q.boy * G.s, leke: !!q.son && !(q.son.i > 7), P: q.P.map(function (p) { return [X(p[0]), Y(p[1])]; }) }; });
      }
      function isikCiz() { kat.isik.gor(D.isik ? 1 : 0); kat.isik.ciz(YOL, D.isik ? L * G.s : 0); }
      function hepsi() {
        var i, v; izSur(); isikCiz(); N[6].c.yak(D.isik);
        for (i = 0; i < 10; i++) {
          if (!N[i]) continue; v = V[i]; if (i < 6 && N[i].b !== v.b) { N[i].b = v.b; N[i].c.ciz(parca(i, { x: 0, y: 0, a: 0, b: v.b }), G.s); } N[i].c.yer(v.x, v.y, i > 7 ? 0 : v.a * RAD, v.k);
          var raf = i < 6 && !v.m, w = Math.max(24, (i === 5 ? KH : i === 6 ? 1.15 : .4) * G.s), h = Math.max(24, (i > 7 ? .7 : UZUN[i]) * G.s); if (raf) { w = Math.min(G.alt ? G.raf.w / 12 : G.raf.w / 4, 70) - 1; h = Math.max(23, UZUN[i] * G.s * v.k); } if (i > 7) w = h;
          ver(N[i].hit, { x: -w, y: -h, width: 2 * w, height: 2 * h, transform: 'translate(' + s1(v.x) + ' ' + s1(v.y) + ') rotate(' + (i > 7 ? 0 : s1(v.a)) + ')' }); ver(N[i].g, { opacity: i < 6 && !v.m && elde[i] ? .75 : 1 });
        }
      }
      /* 4. soru: rafın kenarındaki sarı sütun, ışığın gittiği yol kadar uzar; ince çizgi şimdiye kadarki en uzun yolun izidir */
      function yolKur() {
        var q = G.raf, w = A.sinir(G.s * .16, 5, 10), b = G.alt ? q.w - 24 : q.h - 24, g = kat.yol = el('g', { 'pointer-events': 'none', style: 'transition:opacity .4s', transform: G.alt ? 'translate(' + (q.x + 12) + ' ' + (q.y + w * 1.6) + ')' : 'translate(' + (q.x + w * 1.8) + ' ' + (q.y + q.h - 12) + ') rotate(-90)' }, svg);
        uzun.b = b; A.cizgi(g, 'M0 0H' + s1(b), w, KOYU); uzun.iz = A.cizgi(g, '', w * .5, SOLUK); uzun.dolu = A.cizgi(g, '', w, R.sari); uzun.w = w; yolCiz();
      }
      function yolCiz() { yaz(kat.yol, 'opacity', uzun.ac ? 1 : 0); yaz(uzun.dolu, 'd', uzun.k > .004 ? 'M0 0H' + s1(uzun.b * uzun.k) : ''); yaz(uzun.iz, 'd', uzun.en > .004 ? 'M' + s1(uzun.b * uzun.en) + ' ' + s1(-uzun.w * 1.1) + 'V' + s1(uzun.w * 1.1) : ''); }
      function yolYuru(dt) { if (!uzun.ac || !son) return; var h = D.isik ? 1 - Math.exp(-Math.min(L, enUzun(son)) / 110) : 0; uzun.k += (h - uzun.k) * (A.az ? 1 : 1 - Math.exp(-dt * 9)); uzun.en = Math.max(uzun.en, uzun.k); yolCiz(); }
      if (!tek) { var soruYaz = T.soru; T.soru = function (n) { soruYaz(n); uzun.ac = n === 3; uzun.k = uzun.en = 0; if (kat.yol) yolCiz(); }; }
      /* tutamakların yeri: parçanın ucunda (çevir) ve önünde (bük). Dışarı taşacaksa ya da başka bir şeyin üstüne gelecekse öteki yana geçer; yer değişince yavaşça kayar */
      function tutamaklar(dt) {
        var a = sec >= 0 && V[sec] && V[sec].m && !(elde[sec] && elde[sec].p && !D.m[sec]) && !kilitli(sec) && sec < 8, b = a && sec < 6; goster(kat.don.g, a); goster(kat.cubuk, a); goster(kat.buk.g, b); if (!a) { H.don = H.buk = null; return; }
        var v = V[sec], c = Math.cos(v.a * RAD), s = Math.sin(v.a * RAD), r = G.r + 5, x0 = G.ox + r, x1 = G.ox + EN * G.s - r, y0 = G.oy + r, y1 = G.oy + BOY * G.s - r; var O = otekiler(sec); function tas(x, y) { var q = 0; O.forEach(function (c) { q = Math.max(q, c[2] * G.s + G.r - Math.hypot(X(c[0]) - x, Y(c[1]) - y)); }); return Math.max(0, x0 - x, x - x1, y0 - y, y - y1) + q * .7; } function kis(p) { return { x: A.sinir(p.x, x0, x1), y: A.sinir(p.y, y0, y1) }; }
        function sar(p, q) { if (!p) return q; var k = 1 - Math.exp(-dt * 20); return { x: p.x + (q.x - p.x) * k, y: p.y + (q.y - p.y) * k }; } var tutuk = kat.don.g.classList.contains('tutuldu'), tutukb = kat.buk.g.classList.contains('tutuldu');
        var R1 = UZUN[sec] * G.s + G.r * 1.9, u = function (y) { return { x: v.x - s * R1 * y, y: v.y + c * R1 * y }; }, p1 = u(H.yd), p2 = u(-H.yd); if (!tutuk && tas(p1.x, p1.y) > tas(p2.x, p2.y) + 6) { H.yd = -H.yd; p1 = p2; } p1 = kis(p1); H.don = tutuk ? p1 : sar(H.don, p1); yaz(kat.don.g, 'transform', 'translate(' + s1(H.don.x) + ' ' + s1(H.don.y) + ')'); var d = 'M' + s1(v.x) + ' ' + s1(v.y) + 'L' + s1(H.don.x) + ' ' + s1(H.don.y);
        if (b) { var f = function () { var q = H.yer(v.b); return { x: v.x + c * q * H.yb, y: v.y + s * q * H.yb }; }, q1 = f(), eski = H.yb, q2; H.yb = -H.yb; q2 = f(); H.yb = eski; if (!tutukb && tas(q1.x, q1.y) > tas(q2.x, q2.y) + 6) { H.yb = -H.yb; q1 = q2; } q1 = kis(q1); H.buk = tutukb ? q1 : sar(H.buk, q1); yaz(kat.buk.g, 'transform', 'translate(' + s1(H.buk.x) + ' ' + s1(H.buk.y) + ') rotate(' + s1(v.a) + ')'); d += 'M' + s1(v.x) + ' ' + s1(v.y) + 'L' + s1(H.buk.x) + ' ' + s1(H.buk.y); } yaz(kat.cubuk, 'd', d);
      }
      S.kare = function (dt) {
        if (!V.length) return; var i, k = A.az ? 1 : 1 - Math.exp(-dt * 26), oyna = false;
        for (i = 0; i < 10; i++) { var h = hedef(i), v = V[i], da = h.a - v.a; da -= Math.round(da / 360) * 360; var fark = Math.abs(h.x - v.x) + Math.abs(h.y - v.y) + Math.abs(da) + Math.abs(h.b - v.b) * 20 + Math.abs(h.k - v.k) * 50; if (fark > .02) { oyna = true; v.x += (h.x - v.x) * k; v.y += (h.y - v.y) * k; v.a += da * k; v.b += (h.b - v.b) * k; v.k += (h.k - v.k) * k; } else if (fark) { oyna = true; v.x = h.x; v.y = h.y; v.a = h.a; v.b = h.b; v.k = h.k; } v.m = h.m; }
        if (dirty || oyna) { dirty = false; hepsi(); } if (D.isik && L < 1e8) { L += dt * 22; if (L >= enUzun(son)) L = 1e9; isikCiz(); } if (D.isik) kat.isik.kare(dt); yolYuru(dt); tutamaklar(dt);
        var c = D.isik && son ? say(son, L).cicek : [0, 0]; for (i = 0; i < 2; i++) if (N[8 + i]) { var q = c[i] ? .45 + .55 * c[i] : 0; if ((q > 0) !== soz[i]) { soz[i] = q > 0; T.soyle(q ? 'Işık çiçeğe vardı, çiçek açıyor.' : 'Çiçek kapanıyor.'); } if (Math.abs(q - acik[i]) > .002) { acik[i] += (q - acik[i]) * (A.az ? 1 : 1 - Math.exp(-dt * 7)); N[8 + i].c.ciz(acik[i]); } }
      };
      S.V = V; return S;
    }
  }, { gorev: { soru: 'Işık duvarın arkasındaki çiçeğe nasıl varır?', kur: { n: 1, m: [0, 0, 0, 0, 0, 0], x: [10.5, 10.5, 10.5, 10.5, 10.5, 10.5], y: [4, 4, 4, 4, 4, 4], a: [0, 0, 0, 0, 0, 0], fx: 1.9, fy: 4, fa: 0, dx: 10.5, dy: 4.6, da: 0, cx: [18.4, 19.8], cy: [3.2, 1] }, kilit: ['fener', 'duvar', 'cicek', 'tek'] } });

  /* ================= 9. Kaşığın çukuru ve arkası: saçtan ve çeneden çıkan ışık kaşıkta sekip göze gelir ================= */
  A.sahne('kasik', function (kok) {
    var svg = resim(kok), V, L = [], k = 0;
    /* p noktasından çıkıp kaşıktan sekerek göze gelen ışının kaşıktaki yeri: ikiye bölerek aranır */
    function bul(p, goz, m) { function sap(v) { var u = m.c * m.A * m.A / 4 - m.c * v * v / 2, c = Math.cos(m.a), s = Math.sin(m.a), h = [m.x + u * c - v * s, m.y + u * s + v * c], S = izle(p, Math.atan2(h[1] - p[1], h[0] - p[0]), [m], { oda: [-4000, -4000, 4000, 4000] }), P = S.P, q; if (P.length < 3) return [1e6, h]; if (P[2][0] > P[1][0] - 1) return [(P[2][1] - P[1][1]) * 1e3, h]; q = (goz[0] - P[1][0]) / (P[2][0] - P[1][0]); return [P[1][1] + (P[2][1] - P[1][1]) * q - goz[1], P[1]]; } var a = -m.A * .98, b = m.A * .98, fa = sap(a)[0], i, o, f; for (i = 0; i < 50; i++) { o = (a + b) / 2; f = sap(o)[0]; if (fa * f <= 0) b = o; else { a = o; fa = f; } } return sap((a + b) / 2)[1]; }
    function ciz() { L.forEach(function (q) { q.I.forEach(function (I, i) { I.ciz([q.S[i]], q.S[i].boy * Math.min(1, k)); ver(q.iz[i], { opacity: A.sinir(k * 8 - 7, 0, 1).toFixed(2) }); }); }); }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 400], [480, 440]); var D = V.dik; L = [0, 1].map(function (n) {
          var w = D ? 480 : 612, h = D ? 214 : 400, o = oda(svg, D ? 0 : n * 628, D ? n * 226 : 0, w, h, '#fff'), s = D ? 2.1 : 3.4, X = o.k[0], Y = o.k[1] + (D ? 88 : 158), x = X + (D ? 72 : 112), c = el('g', { transform: 'translate(' + x + ' ' + (Y + 102 * s) + ') scale(' + s + ')' }, o); el('circle', { cx: -3, cy: -123, r: 7.5, fill: SAC, stroke: R.ink, 'stroke-width': 3.2 }, c); var ck = el('g', {}, c); ck.innerHTML = A.cocuk({ ust: '#7259B8', el: [[-16, -46], [18, -46]] });      // topuzu kaşıkta görünen yüzünküyle aynı
          var goz = [x + 11 * s, Y + 2 * s], m = { tur: 'ayna', x: X + (D ? 268 : 404), y: goz[1], a: PI, A: D ? 60 : 108, c: (n ? 1 : -1) / (D ? 104 : 172) }, uc = [[x - 3 * s, Y - 21 * s], [x + 7 * s, Y + 16 * s]], sag = m.c * m.A * m.A / 4;
          var b = [m.x + sag, m.y + m.A], z = D ? 9 : 14, d = 'M' + s1(b[0]) + ' ' + s1(b[1]) + 'C' + s1(b[0] + 3) + ' ' + s1(b[1] + 26) + ' ' + s1(m.x + 6) + ' ' + s1(b[1] + 30) + ' ' + (m.x + 6) + ' ' + (o.k[3] + 20); var K = [z + 7, z].map(function (w, j) { var r = j ? '#C6D0E0' : R.ink; A.cizgi(o, d, w, r); var y = yerli(A.cizgi(o, aynaYol(m, 1), w, r)); y.yer(m.x, m.y, m.a); return y; });
          var S = uc.map(function (p) { var h = bul(p, goz, m); return { P: [p, h, goz], boy: Math.hypot(h[0] - p[0], h[1] - p[1]) + Math.hypot(h[0] - goz[0], h[1] - goz[1]), leke: false }; }), I = [Isik(o, R.kirmizi, D ? 3 : 4.2), Isik(o, R.mavi, D ? 3 : 4.2)]; uc.forEach(function (p, i) { el('circle', { cx: p[0], cy: p[1], r: D ? 6 : 9, fill: i ? R.mavi : R.kirmizi, stroke: '#fff', 'stroke-width': 3 }, o); });
          var G = Kasik(o, D ? 64 : 104, D ? 90 : 170, D ? 4 : 5.5); ver(G.g, { transform: 'translate(' + (X + (D ? 398 : 516)) + ' ' + m.y + ')' });
          /* kaşıktaki yüz ışınların kaşığa değdiği yerlere çizilir: topuzu kırmızının, çenesi mavinin yüksekliğinde. Tümsekte de bu yüzden küçücüktür */
          var hy = S.map(function (q) { return q.P[1][1] - m.y; }), olc = (hy[1] - hy[0]) / 116; G.ciz(n ? -1 : 1, 0, [hy[0] + 66 * olc, olc]); var iz = hy.map(function (h, i) { return el('circle', { cy: s1(h), r: n ? D ? 2.2 : 3.6 : D ? 6 : 9, fill: i ? R.mavi : R.kirmizi, stroke: '#fff', 'stroke-width': n ? 1.2 : 3, opacity: 0 }, G.g); });
          return { S: S, I: I, iz: iz };
        });
      },
      git: function (n, canli) { if (n === 1 && canli) { k = 0; A.yuru(2, function (q) { k = q; }); } else k = n ? 1 : 0; ciz(); }, kare: function (dt) { if (!A.k) return; ciz(); L.forEach(function (q) { q.I.forEach(function (i) { i.kare(dt); }); }); }
    };
  });

  /* ================= 10. Göz ve gözlük: ışınlar ağ tabakaya varmadan buluşuyor; çocuk gözlük camını biçimlendirir ================= */
  A.sahne('gozluk', function (kok) {
    var svg = resim(kok), V, P, I, C, S, tut, ray, bul, b = 0, cam = 0, is = null, is2 = null;
    function iz() { var L = [{ tur: 'mercek', x: P.gx, y: P.y, a: 0, A: P.gA, c: P.gc, e: 5 }]; if (cam > .5) L.push({ tur: 'mercek', x: P.cx, y: P.y, a: 0, A: P.cA, c: b * P.cc, e: 5 }); return P.h.map(function (h) { var s = izle([-10, P.y + h], 0, L, { oda: [-20, -500, P.ag, 900] }); s.leke = false; return s; }); }
    function leke() { var S = iz(); return S[2].P[S[2].P.length - 1][1] - P.y; }
    function ciz() { S = iz(); I.ciz(S); var r = Math.abs(S[2].P[S[2].P.length - 1][1] - P.y); ver(bul, { stdDeviation: Math.max(0, r * P.bk - .15).toFixed(2) }); C.ciz({ tur: 'mercek', A: P.cA, c: b * P.cc, e: 5 }, 1); ver(C.g, { opacity: cam }); C.yer(P.cx, P.y, 0); tut.yer(P.cx + b * P.yol, P.y + P.cA + P.ta); ver(ray, { d: 'M' + (P.cx - P.yol) + ' ' + (P.y + P.cA + P.ta) + 'h' + P.yol * 2 }); tut.g.style.display = ray.style.display = A.k ? '' : 'none'; }
    function uygun() { var a = -1, z = 1, i, eski = b, m; for (i = 0; i < 40; i++) { m = b = (a + z) / 2; if (leke() < 0) z = m; else a = m; } b = eski; return m; }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 400], [480, 440]); var D = V.dik; P = D ? { ow: 480, oh: 232, y: 98, cx: 146, cA: 62, cc: 1 / 150, gx: 268, gA: 43, gc: 1 / 112, r: 92, ex: 344, ag: 432, h: [-23, 0, 23], ta: 30, yol: 44, bk: .5, rx: 130, ry: 248, rw: 220, rh: 186 } : { ow: 860, oh: 400, y: 172, cx: 290, cA: 104, cc: 1 / 210, gx: 480, gA: 74, gc: 1 / 180, r: 158, ex: 612, ag: 764, h: [-37, 0, 37], ta: 34, yol: 60, bk: .3, rx: 890, ry: 30, rw: 350, rh: 300 };
        var o = oda(svg, 0, 0, P.ow, P.oh), g; el('circle', { cx: P.ex, cy: P.y, r: P.r, fill: '#3A4B82', stroke: '#F3F6FB', 'stroke-width': D ? 7 : 11 }, o); el('path', { d: 'M' + (P.gx - 6) + ' ' + (P.y - P.gA) + 'Q' + (P.gx - P.gA * 1.02) + ' ' + P.y + ' ' + (P.gx - 6) + ' ' + (P.y + P.gA) + 'Z', fill: '#3A4B82', stroke: '#F3F6FB', 'stroke-width': D ? 4 : 6, 'stroke-linejoin': 'round' }, o);
        var a = .85; A.cizgi(o, 'M' + (P.ex + P.r * Math.cos(a)) + ' ' + (P.y - P.r * Math.sin(a)) + 'A' + P.r + ' ' + P.r + ' 0 0 1 ' + (P.ex + P.r * Math.cos(a)) + ' ' + (P.y + P.r * Math.sin(a)), D ? 8 : 12, MOR); I = Isik(o, R.sari, D ? 3 : 4.2); g = Cam(o, D ? 3 : 4); g.ciz({ tur: 'mercek', A: P.gA, c: P.gc, e: 5 }, 1); g.yer(P.gx, P.y, 0); [-1, 1].forEach(function (s) { A.cizgi(o, 'M' + (P.gx - 4) + ' ' + (P.y + s * (P.gA + 1)) + 'v' + s * (D ? 8 : 13), D ? 9 : 14, '#2A9D8F'); });
        C = Cam(o, D ? 3 : 4); ray = el('path', { stroke: '#5B6E94', 'stroke-width': D ? 4 : 5, 'stroke-linecap': 'round' }, svg); tut = topuz(svg, V, 'yatay', { ad: 'Gözlük camının ortası', al: function (x) { tut.u = x ? x - b * P.yol : 0; A.birak(is2); }, cek: function (x) { b = A.sinir((x - tut.u) / P.yol, -1, 1); ciz(); }, tus: function (d) { b = A.sinir(b + d * .06, -1, 1); ciz(); } });
        /* gördüğü: uzaktaki ağaç ve ev */
        var id = 'bul' + ++no, f = el('filter', { id: id, x: '-20%', y: '-20%', width: '140%', height: '140%' }, svg); bul = el('feGaussianBlur', { stdDeviation: 0 }, f); var kk = oda(svg, P.rx, P.ry, P.rw, P.rh, '#CFE8F7'), G = el('g', { filter: 'url(#' + id + ')' }, kk), x = P.rx, y = P.ry, w = P.rw, h = P.rh, u = w / 350; el('rect', { x: x - 30, y: y - 30, width: w + 60, height: h + 60, fill: '#CFE8F7' }, G); el('rect', { x: x - 30, y: y + h * .78, width: w + 60, height: h, fill: '#8CCB9B' }, G);
        A.kutu(G, x + 168 * u, y + h * .78 - 100 * u, 130 * u, 104 * u, 3, '#F3D9A0', 5 * u); A.sekil(G, 'M' + (x + 154 * u) + ' ' + (y + h * .78 - 98 * u) + 'l' + 79 * u + ' ' + -66 * u + ' ' + 79 * u + ' ' + 66 * u + 'Z', '#B9785A', 5 * u); A.kutu(G, x + 190 * u, y + h * .78 - 76 * u, 32 * u, 32 * u, 2, '#fff', 4 * u); A.kutu(G, x + 246 * u, y + h * .78 - 64 * u, 32 * u, 68 * u, 2, '#7D8FB3', 4 * u);
        A.kutu(G, x + 72 * u, y + h * .78 - 70 * u, 18 * u, 78 * u, 2, '#9C6B3E', 5 * u); el('circle', { cx: x + 81 * u, cy: y + h * .78 - 106 * u, r: 50 * u, fill: '#4FA56C', stroke: R.ink, 'stroke-width': 5 * u }, G); el('rect', { x: x, y: y, width: w, height: h, rx: 14, fill: 'none', stroke: R.ink, 'stroke-width': 5 }, svg); if (!D) A.yazi(svg, x + w / 2, y + h + 42, 'gördüğü', { b: 28 });
      },
      git: function (k, canli) {
        A.birak(is); A.birak(is2); if (k < 2) b = 0; cam = k ? 1 : 0; if (k === 1 && canli) is = A.yuru(.5, function (q) { cam = q; ciz(); }); if (k === 2) { var h = uygun(), ilk = b; if (canli) is2 = A.yuru(1.4, function (q) { b = ilk + (h - ilk) * A.yumusak(q); ciz(); }); else b = h; } ciz();
      }, kare: function (dt) { I.kare(dt); }
    };
  });

  $('#phet').onclick = function () { A.ac({ baslik: 'PhET: Geometrik Optik', phet: 'https://phet.colorado.edu/sims/html/geometric-optics-basics/latest/geometric-optics-basics_tr.html' }); };
  A.basla({ dosya: '__AD__', yol: ['Giriş', 'Kavramlar', 'Deney', 'Tartışma'] });
})();

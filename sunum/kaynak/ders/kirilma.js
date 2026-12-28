/* Işığın kırılması: slaytların sahneleri. Yerleri ve sözleri ders/kirilma.html içinde.
   Her ekrandaki ışın aynı hesaptan çıkar (izle): Snell yasası, tam yansıma ve yüzeyden geri dönen ışığın payı (Fresnel). Işık, kırılma indisi büyük olan maddede yavaş gider: Üstünde yürüyen benekler orada sıklaşır.
   Renkler: sarı ışık, mavi su, yeşil dik çizgiyle yapılan açı, mor gözün gördüğü yer, kırmızı sıcak hava. */
(function () {
  'use strict';
  var A = window.Sunum, R = A.renk, el = A.el, ver = A.ver, $ = A.$, PI = Math.PI, RAD = PI / 180;
  var KOYU = R.ink, YESIL = '#7CCB98', MOR = '#7B52C7', SOLUK = '#8C9BB5', KENAR = '#E8F5FD', GUNSU = '#A9D3F0', BOZ = '#C9D3E6';
  /* maddeler: kırılma indisi, karanlıktaki rengi, dokusunun rengi */
  var MADDE = [{ ad: 'hava', n: 1, r: KOYU }, { ad: 'su', n: 1.33, r: '#1F5C90', d: '#4687BC' }, { ad: 'yağ', n: 1.47, r: '#6B5A22', d: '#9A8644' }, { ad: 'cam', n: 1.52, r: '#2A6A64', d: '#5DA39A' }, { ad: 'elmas', n: 2.42, r: '#5C6D98', d: '#93A5D2' }], CAM = 1.52;
  var resim = function (kok) { return $('.resim svg', kok); };
  function s1(v) { return v.toFixed(1); }
  function ara(a, b, k) { return a + (b - a) * k; }

  /* ================= Işın izleme =================
     gecis: d yönündeki ışık, diki (nx, ny) olan yüzeyden n1'den n2'ye geçer. R: geri yansıyan pay, gec: geçenin yönü (tam yansımada null), don: yansıyanın yönü */
  function gecis(dx, dy, nx, ny, n1, n2) {
    var c = dx * nx + dy * ny; if (c > 0) { nx = -nx; ny = -ny; } else c = -c; var don = [dx + 2 * c * nx, dy + 2 * c * ny], g = n1 / n2, k = 1 - g * g * (1 - c * c); if (k <= 0) return { R: 1, gec: null, don: don };
    var q = Math.sqrt(k), m = g * c - q, rs = (n1 * c - n2 * q) / (n1 * c + n2 * q), rp = (n1 * q - n2 * c) / (n1 * q + n2 * c); return { R: (rs * rs + rp * rp) / 2, gec: [g * dx + m * nx, g * dy + m * ny], don: don };
  }
  /* biçimler: { tur: 'cok', K: köşeler (dışbükey) } ya da { tur: 'top', x, y, r }. uzak: noktanın biçime uzaklığı (içerideyse eksi) ve dışa bakan yön */
  function uzak(b, x, y) {
    if (b.tur === 'top') { var X = x - b.x, Y = y - b.y, L = Math.hypot(X, Y); return L < 1e-9 ? { d: -b.r, nx: 0, ny: -1 } : { d: L - b.r, nx: X / L, ny: Y / L }; }
    var K = b.K, ic = { d: -1e9 }, dis = { d: 1e9 }, i, n = K.length, yon = b.yon || (b.yon = alan(K) > 0 ? 1 : -1);
    for (i = 0; i < n; i++) { var a = K[i], c = K[(i + 1) % n], ex = c[0] - a[0], ey = c[1] - a[1], l = Math.hypot(ex, ey), nx = ey / l * yon, ny = -ex / l * yon, d = (x - a[0]) * nx + (y - a[1]) * ny; if (d > ic.d) ic = { d: d, nx: nx, ny: ny }; var t = A.sinir(((x - a[0]) * ex + (y - a[1]) * ey) / l / l, 0, 1), px = x - a[0] - ex * t, py = y - a[1] - ey * t, u = Math.hypot(px, py); if (u < dis.d) dis = { d: u, nx: px / (u || 1), ny: py / (u || 1) }; }
    return ic.d <= 0 ? ic : dis;
  }
  function alan(K) { var t = 0; K.forEach(function (a, i) { var b = K[(i + 1) % K.length]; t += a[0] * b[1] - b[0] * a[1]; }); return t; }
  /* D: { kutu: [x0, y0, x1, y1] görünen yer, sinir: [y, ...] yatay yüzeyler, n: [en üstteki, ...], yan: [x0, x1] (dışı hava), duvar: [[x0, y0, x1, y1], ...], dipsiz: alt kenar da açık, cam: biçim, engel: [{ x, y, r } | biçim] } */
  function ortam(D, x, y) { if (D.cam && uzak(D.cam, x, y).d < 0) return CAM; if (D.yan && (x < D.yan[0] || x > D.yan[1])) return 1; for (var i = 0; i < D.sinir.length && y > D.sinir[i]; i++); return D.n[i]; }
  function gor(I) { return A.yumusak((I - .15) / .4); }             // ışığın payından görünürlüğe: azalan ışın yavaşça silinir, birden yok olmaz
  function dogru(x, y, dx, dy, a) { var ex = a[2] - a[0], ey = a[3] - a[1], q = dx * ey - dy * ex; if (Math.abs(q) < 1e-12) return -1; var X = a[0] - x, Y = a[1] - y, w = (X * dy - Y * dx) / q; return w < -1e-9 || w > 1 + 1e-9 ? -1 : (X * ey - Y * ex) / q; }
  function yuvar(x, y, dx, dy, c, cik) { var X = x - c.x, Y = y - c.y, b = X * dx + Y * dy, q = b * b - (X * X + Y * Y - c.r * c.r); if (q <= 0) return -1; q = Math.sqrt(q); return -b - q > 1e-7 ? -b - q : cik ? -b + q : -1; }
  /* Dönen: dallar [{ P: köşeler, n: her parçadaki indis, v: her parçanın görünürlüğü, t0: başındaki ışık süresi, son, sonT }]. İlk dal en parlak yoldur */
  function izle(x, y, a, D, guc) {
    var B = [], yigin = [{ x: x, y: y, dx: Math.cos(a), dy: Math.sin(a), I: guc === undefined ? 1 : guc, t: 0 }], toplam = 0, K = D.kutu, e = 1e-6 * (D.olcek || 1), i;
    while (yigin.length && toplam < 160) {
      var s = yigin.shift(), b = { P: [[s.x, s.y]], n: [], v: [], t0: s.t, son: null }; B.push(b);
      for (i = 0; i < 90 && toplam < 160; i++, toplam++) {
        var en = 1e9, ne = null, N = null, t, al = function (q, ad, n) { if (q > e / 2 && q < en) { en = q; ne = ad; N = n; } };
        al(((s.dx > 0 ? K[2] : K[0]) - s.x) / s.dx, 'kutu'); al(((s.dy > 0 ? K[3] : K[1]) - s.y) / s.dy, 'kutu');
        (D.duvar || []).forEach(function (w) { al(dogru(s.x, s.y, s.dx, s.dy, w), 'duvar'); }); D.sinir.forEach(function (q) { al((q - s.y) / s.dy, 'yuzey', [0, 1]); });
        (D.engel || []).forEach(function (c) { if (c.K) c.K.forEach(function (p, j) { var r = c.K[(j + 1) % c.K.length], yon = alan(c.K) > 0 ? 1 : -1; if ((s.dx * (r[1] - p[1]) - s.dy * (r[0] - p[0])) * yon < 0) al(dogru(s.x, s.y, s.dx, s.dy, [p[0], p[1], r[0], r[1]]), c); }); else al(yuvar(s.x, s.y, s.dx, s.dy, c), c); });
        if (D.cam) { if (D.cam.K) D.cam.K.forEach(function (p, j) { var r = D.cam.K[(j + 1) % D.cam.K.length], l = Math.hypot(r[0] - p[0], r[1] - p[1]); al(dogru(s.x, s.y, s.dx, s.dy, [p[0], p[1], r[0], r[1]]), 'yuzey', [(r[1] - p[1]) / l, (p[0] - r[0]) / l]); }); else { t = yuvar(s.x, s.y, s.dx, s.dy, D.cam, true); al(t, 'yuzey', [(s.x + s.dx * t - D.cam.x) / D.cam.r, (s.y + s.dy * t - D.cam.y) / D.cam.r]); } }
        var n1 = ortam(D, s.x + s.dx * Math.min(e, en / 2), s.y + s.dy * Math.min(e, en / 2)); s.x += s.dx * en; s.y += s.dy * en; var v = gor(s.I), m = b.n.length;
        if (m && s.duz && b.n[m - 1] === n1) b.P[m] = [s.x, s.y]; else { b.P.push([s.x, s.y]); b.n.push(n1); b.v.push(v); } s.duz = false; s.t += en * n1; b.sonT = s.t;
        if (ne !== 'yuzey') { b.son = ne === 'kutu' && s.y > K[3] - 10 * e && D.dipsiz !== true ? 'dip' : ne; break; }
        var n2 = ortam(D, s.x + s.dx * e, s.y + s.dy * e); if (Math.abs(n1 - n2) < 1e-9) { s.duz = true; continue; }
        var g = gecis(s.dx, s.dy, N[0], N[1], n1, n2), Ig = s.I * (1 - g.R), Id = s.I * g.R, cok = g.gec && Ig >= Id, asil = cok ? g.gec : g.don, oteki = cok ? g.don : g.gec, Io = cok ? Id : Ig;
        if (oteki && gor(Io) > .01) yigin.push({ x: s.x, y: s.y, dx: oteki[0], dy: oteki[1], I: Io, t: s.t }); s.dx = asil[0]; s.dy = asil[1]; s.I = cok ? Ig : Id; if (gor(s.I) < .01) break;
      }
    }
    return B;
  }
  /* sudaki P noktasından havadaki E'ye varan ışık yüzeyi nerede geçer? H: E'nin, d: P'nin yüzeye uzaklığı, r: aralarındaki yatay yol. Dönen: E'den geçiş yerine yatay uzaklık */
  function nerede(H, d, r) { var a = 0, b = r, i, s; for (i = 0; i < 40; i++) { s = (a + b) / 2; if (s / Math.hypot(s, H) < 1.33 * (r - s) / Math.hypot(r - s, d)) a = s; else b = s; } return (a + b) / 2; }
  /* q: ışığın yüzeyi geçtiği yer, a: gözün noktayı sandığı yer (geri uzatılan çizgi, noktanın düşeyinde) */
  function gorunen(E, P, Y) { var H = Y - E[1], d = P[1] - Y, r = Math.abs(E[0] - P[0]), s, y = P[0] > E[0] ? 1 : -1; if (d <= 0) return { q: P, a: P }; if (r < .01) return { q: [P[0], Y], a: [P[0], Y + d / 1.33] }; s = nerede(H, d, r); return { q: [E[0] + y * s, Y], a: [P[0], Y + (r - s) * H / s] }; }
  A.kirilma = { gecis: gecis, izle: izle, nerede: nerede, gorunen: gorunen, ortam: ortam, uzak: uzak };

  /* ================= Çizim ================= */
  /* ışık: ince parlak çizgi, çevresinde soluk ışıltı, üstünde yürüyen benekler. o: { w kalınlık, p beneklerin arası (ışık yolu), gun: açık zeminde koyu kenarlı, X, Y: birimden piksele } */
  function Isik(ust, o) {
    var g = el('g', { 'pointer-events': 'none' }, ust), L = [], w = o.w, X = o.X || Number, Y = o.Y || Number, nokG = null, t = 0, B = [], son = 1e9;
    function yol(u, k, r, p) { return el('path', { fill: 'none', stroke: r, 'stroke-width': k, 'stroke-opacity': p, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, u); }
    function kume(i) { while (L.length <= i) { var q = el('g', {}, cizG); L.push({ g: q, hale: o.gun ? yol(q, w * 2.1, R.ink, 1) : yol(q, w * 3.4, R.sari, .2), uc: o.gun ? null : yol(q, w * 4.2, R.sari, .55), oz: yol(q, w, R.sari, 1) }); } return L[i]; }
    var cizG = el('g', {}, g); nokG = yol(g, w * .55, '#fff', o.gun ? 1 : .9); if (A.az) nokG.style.display = 'none';
    function nokta(p) { return s1(X(p[0])) + ' ' + s1(Y(p[1])); }
    function ciz(dallar, sinir) {
      B = dallar; son = sinir === undefined ? 1e9 : sinir; var n = 0;
      B.forEach(function (b) {
        var i, T = b.t0, d = '', v = -1, uc = null; function bitir() { if (!d) return; if (v < .05) { d = ''; uc = null; return; } var q = kume(n++); ver(q.oz, { d: d }); ver(q.hale, { d: d }); if (q.uc) ver(q.uc, { d: uc ? 'M' + nokta(uc) + 'h.01' : '' }); q.g.style.opacity = v.toFixed(2); q.g.style.display = ''; d = ''; uc = null; }
        for (i = 0; i < b.n.length && T < son; i++) { var p = b.P[i], q = b.P[i + 1], l = Math.hypot(q[0] - p[0], q[1] - p[1]) * b.n[i], k = Math.min(1, (son - T) / (l || 1e-9)); if (Math.abs(b.v[i] - v) > .04) { bitir(); v = b.v[i]; d = 'M' + nokta(p); } q = [ara(p[0], q[0], k), ara(p[1], q[1], k)]; d += 'L' + nokta(q); T += l; if (k < 1 || (i === b.n.length - 1 && (b.son === 'duvar' || b.son === 'dip') && b.leke !== false)) uc = q; }
        bitir();
      });
      for (; n < L.length; n++) L[n].g.style.display = 'none'; benek();
    }
    function benek() {
      if (A.az) return; var d = '', p = o.p, z = p * .2; B.forEach(function (b) { var T = b.t0, i; for (i = 0; i < b.n.length && T < son; i++) { var a = b.P[i], c = b.P[i + 1], l = Math.hypot(c[0] - a[0], c[1] - a[1]) * b.n[i], u; if (b.v[i] > .45 && l > 0) for (u = Math.ceil((T - z - t) / p) * p + t; u < T + l && u < son - z; u += p) { var k0 = Math.max(0, (u - T) / l), k1 = Math.min(1, (u + z - T) / l); if (k1 > k0) d += 'M' + nokta([ara(a[0], c[0], k0), ara(a[1], c[1], k0)]) + 'L' + nokta([ara(a[0], c[0], k1), ara(a[1], c[1], k1)]); } T += l; } }); ver(nokG, { d: d });
    }
    return { g: g, ciz: ciz, kare: function (dt) { t = (t + dt * p()) % o.p; benek(); } }; function p() { return o.hiz || o.p * .8; }
  }
  /* maddenin dokusu: satir bir sıra işaret çizer (y ortası, n sıra numarası), dokuYol bütün kabı doldurur */
  function satir(m, x0, x1, y0, n, b) {
    var d = '', i, dx = b * 2.7, y = s1(y0), q = b * .11; if (!m) return d;
    for (i = x0 + dx * (n % 2 ? .22 : .72); i < x1 - b * .5; i += dx) { var x = s1(i);
      if (m === 1) d += 'M' + x + ' ' + y + 'q' + s1(b * .13) + ' ' + s1(-b * .13) + ' ' + s1(b * .26) + ' 0t' + s1(b * .26) + ' 0';
      if (m === 2) d += 'M' + s1(i - q) + ' ' + y + 'a' + s1(q) + ' ' + s1(q) + ' 0 1 0 ' + s1(2 * q) + ' 0a' + s1(q) + ' ' + s1(q) + ' 0 1 0 ' + s1(-2 * q) + ' 0';
      if (m === 3) d += 'M' + x + ' ' + s1(y0 + b * .13) + 'l' + s1(b * .26) + ' ' + s1(-b * .26) + 'm' + s1(b * -.02) + ' ' + s1(b * .22) + 'l' + s1(b * .13) + ' ' + s1(-b * .13);
      if (m === 4) d += 'M' + s1(i - b * .17) + ' ' + s1(y0 - b * .07) + 'l' + s1(b * .08) + ' ' + s1(-b * .09) + 'h' + s1(b * .18) + 'l' + s1(b * .08) + ' ' + s1(b * .09) + 'l' + s1(-b * .17) + ' ' + s1(b * .2) + 'ZM' + s1(i - b * .17) + ' ' + s1(y0 - b * .07) + 'h' + s1(b * .34);
    }
    return d;
  }
  function dokuYol(m, x0, y0, x1, y1, b) { var d = '', j, n = 0; for (j = y0 + b * .34; j < y1; j += b * .62) d += satir(m, x0, x1, j, n++, b); return d; }
  function doldur(ust, m, x0, y0, x1, y1, b) { var g = el('g', {}, ust); el('rect', { x: x0, y: y0, width: x1 - x0, height: y1 - y0, fill: MADDE[m].r }, g); if (m) A.cizgi(g, dokuYol(m, x0, y0, x1, y1, b), Math.max(1.6, b * .045), MADDE[m].d); return g; }
  function yerli(g) { return { g: g, yer: function (x, y, a) { ver(g, { transform: 'translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ')' + (a === undefined ? '' : ' rotate(' + (a / RAD).toFixed(2) + ')') }); } }; }
  /* fener: camının ortası (0, 0), ışığı +x yönüne gider, gövdesi arkada; s: bir birimin pikseli */
  function Fener(ust, s, dugme) {
    var g = el('g', {}, ust), o = yerli(g), k = Math.max(2, s * .075), p = function (x) { return s1(x * s) + ' '; };
    el('path', { d: 'M' + p(-1.24) + p(-.29) + 'H' + p(-.62) + 'L' + p(-.3) + p(-.5) + 'H' + p(-.04) + 'V' + p(.5) + 'H' + p(-.3) + 'L' + p(-.62) + p(.29) + 'H' + p(-1.24) + 'Z', fill: '#B9C5DA', stroke: R.ink, 'stroke-width': k, 'stroke-linejoin': 'round' }, g);
    A.cizgi(g, 'M' + p(-.62) + p(-.29) + 'V' + p(.29), k); if (dugme !== false) el('rect', { x: -1.04 * s, y: -.09 * s, width: .28 * s, height: .18 * s, rx: .09 * s, fill: R.ink }, g);
    var c = el('rect', { x: -.13 * s, y: -.52 * s, width: .15 * s, height: 1.04 * s, rx: .06 * s, fill: SOLUK, stroke: R.ink, 'stroke-width': k }, g); o.yak = function (a) { ver(c, { fill: a ? '#FFF1B8' : SOLUK }); }; return o;
  }
  /* istiridye: dipte durur, (0, 0) tabanının ortası. Işık değince açılır. İki parça: arka (ışının altında), on (üstünde) */
  function Istiridye(arka, on, s) {
    var a = el('g', {}, arka), b = el('g', {}, on), k = Math.max(1.8, s * .058), n = 5, p = function (x, y) { return s1(x * s) + ' ' + s1(y * s); };
    var hale = el('circle', { cy: -.48 * s, r: .8 * s, fill: '#FFE9A3', opacity: 0 }, a), kap = A.sekil(a, '', '#F2B8AC', k), dil = A.cizgi(a, '', k * .8, '#C9857A');
    var inci = el('circle', { cy: -.39 * s, r: .23 * s, stroke: R.ink, 'stroke-width': k }, b), par = el('circle', { cx: -.08 * s, cy: -.46 * s, r: .055 * s, fill: '#fff' }, b);
    A.sekil(b, 'M' + p(-.66, -.34) + 'Q' + p(-.62, -.04) + ' ' + p(-.26, 0) + 'H' + s1(.26 * s) + 'Q' + p(.62, -.04) + ' ' + p(.66, -.34) + 'Q' + p(.5, -.24) + ' ' + p(.33, -.32) + 'Q' + p(.17, -.2) + ' ' + p(0, -.3) + 'Q' + p(-.17, -.2) + ' ' + p(-.33, -.32) + 'Q' + p(-.5, -.24) + ' ' + p(-.66, -.34) + 'Z', '#E59C8F', k); A.cizgi(b, 'M' + p(-.34, -.2) + 'L' + p(-.17, -.08) + 'M' + p(0, -.18) + 'V' + s1(-.08 * s) + 'M' + p(.34, -.2) + 'L' + p(.17, -.08), k * .75, '#B96F65');
    /* üst kabuk: beş dilimli yelpaze, açıldıkça yükselir */
    function yelpaze(h) { var d = '', t = '', i, q = function (a, r) { return p(Math.cos(a) * .62 * r, Math.sin(a) * .74 * r * h - .26); }; for (i = 0; i <= n; i++) { var u = PI + PI * i / n; d += i ? 'Q' + q(u - PI / n / 2, 1.25) + ' ' + q(u, 1) : 'M' + p(0, -.2) + 'L' + q(u, 1); if (i && i < n) t += 'M' + p(0, -.24) + 'L' + q(u, .9); } ver(kap, { d: d + 'Z' }); ver(dil, { d: t }); }
    var q = { arka: a, on: b, yer: function (x, y) { [a, b].forEach(function (g) { ver(g, { transform: 'translate(' + s1(x) + ' ' + s1(y) + ')' }); }); }, ac: function (v) { yelpaze(.58 + .44 * v); ver(hale, { opacity: (v * .5).toFixed(2) }); ver(inci, { fill: renkAra([172, 182, 204], [255, 255, 255], v) }); par.style.opacity = v; } }; q.ac(0); return q;
  }
  function renkAra(a, b, k) { return 'rgb(' + a.map(function (x, i) { return Math.round(ara(x, b[i], k)); }).join() + ')'; }
  /* köşesi yuvarlak kutu; içindekiler taşmaz */
  var no = 0; function oda(svg, x, y, w, h, renk) { var id = 'kr' + ++no, g; el('rect', { x: x, y: y, width: w, height: h, rx: 14 }, el('clipPath', { id: id }, svg)); g = el('g', { 'clip-path': 'url(#' + id + ')' }, svg); el('rect', { x: x, y: y, width: w, height: h, fill: renk || KOYU }, g); g.k = [x, y, x + w, y + h]; return g; }
  function noktali(ust, renk, w) { return el('path', { fill: 'none', stroke: renk, 'stroke-width': w, 'stroke-dasharray': '.1 ' + w * 2.6, 'stroke-linecap': 'round' }, ust); }
  /* turuncu tutamak (kavram ekranları) */
  function topuz(svg, V, o) { var g = el('g', {}, svg), r = V.dik ? 15 : 18; el('circle', { r: V.dik ? 32 : 34, fill: 'transparent' }, g); el('circle', { r: r, fill: R.tut, stroke: '#fff', 'stroke-width': 3 }, g); el('path', { d: 'M6-6A8.500 8.500 0 1 0 8 3M7-11V-5H1', fill: 'none', stroke: R.ink, 'stroke-width': 2.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g); A.tut(svg, g, o); return yerli(g); }
  /* süren hareketler: Geri'ye basılınca hepsi birden bırakılır (bu ekranlarda Devam onları kesmez) */
  function Isler() { var L = []; return { yuru: function (s, f, b) { var o = A.yuru(s, f, b); L.push(o); return o; }, sonra: function (s, f) { var o = A.sonra(s, f); L.push(o); return o; }, dur: function () { L.forEach(A.birak); L = []; } }; }
  function sozler(kok, k) { A.$$('[data-yalniz]', kok).forEach(function (e) { e.hidden = e.getAttribute('data-yalniz').split(' ').indexOf(String(k)) < 0; }); }

  /* ================= 1. Kapak ve 11. Kapanış: çubuk su dolu leğene girer çıkar. Suyun altındaki her nokta, ışığının kırılıp geldiği doğrultuda çizilir ================= */
  var GOZ = [0, 62, -88], EG = Math.atan2(62, 88), CE = Math.cos(EG), SE = Math.sin(EG), UZ = Math.hypot(62, 88), LG = { r: 30, k: 3, ust: 4, dip: -19, taban: 22 };
  function legen(kok, yatay, dik) {
    var svg = resim(kok), Q, t = 0, cub, su, hava, halka, SU;
    function ekran(x, y, z) { var a = y - GOZ[1], b = z - GOZ[2], k = UZ * Q.s / (b * CE - a * SE); return [Q.x + x * k, Q.y - (a * CE + b * SE) * k, k]; }
    function goster(x, y, z) { if (y >= 0) return ekran(x, y, z); var b = z - GOZ[2], r = Math.hypot(x, b), s = nerede(GOZ[1], -y, r) / r; return ekran(x * s, 0, GOZ[2] + b * s); }
    function cember(r, y, f) { var L = [], i; for (i = 0; i < 48; i++) L.push((f || ekran)(Math.cos(i * PI / 24) * r, y, Math.sin(i * PI / 24) * r)); return L; }
    function yol(L, acik) { return L.map(function (p, i) { return (i ? 'L' : 'M') + s1(p[0]) + ' ' + s1(p[1]); }).join('') + (acik ? '' : 'Z'); }
    function kabuk(L) { L = L.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }); function yari(M) { var S = []; M.forEach(function (p) { while (S.length > 1 && (S[S.length - 1][0] - S[S.length - 2][0]) * (p[1] - S[S.length - 2][1]) - (S[S.length - 1][1] - S[S.length - 2][1]) * (p[0] - S[S.length - 2][0]) <= 0) S.pop(); S.push(p); }); S.pop(); return S; } return yari(L).concat(yari(L.slice().reverse())); }
    /* çubuk: alt ucu (x, y), eğimi 57 derece */
    var a0 = 57 * RAD, BOY = 50, KUSAK = 9; function nok(k, y) { return [-9 + (y + 15) / Math.tan(a0) + Math.cos(a0) * BOY * k, y + Math.sin(a0) * BOY * k, 2]; }
    function serit(ust, k0, k1, y, suda) {
      ust.textContent = ''; if (k1 - k0 < .002) return; var n = 16, C = [], S = [[], []], i; for (i = 0; i <= n; i++) { var p = nok(ara(k0, k1, i / n), y); C.push(goster(p[0], suda ? Math.min(-1e-4, p[1]) : Math.max(0, p[1]), p[2])); }
      for (i = 0; i <= n; i++) { var u = C[Math.max(0, i - 1)], v = C[Math.min(n, i + 1)], h = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1, w = 1.25 * C[i][2]; [-1, 1].forEach(function (s, j) { S[j].push([C[i][0] - (v[1] - u[1]) / h * w * s, C[i][1] + (v[0] - u[0]) / h * w * s]); }); }
      function yer(k) { var t = A.sinir((k - k0) / (k1 - k0), 0, 1) * n, i = Math.min(n - 1, Math.floor(t)), f = t - i; return S.map(function (M) { return [ara(M[i][0], M[i + 1][0], f), ara(M[i][1], M[i + 1][1], f)]; }); }
      var kenar = yol(S[0].concat(S[1].slice().reverse())); el('path', { d: kenar, fill: '#FFF3DC' }, ust); for (i = 0; i < KUSAK; i += 2) { var a = Math.max(k0, i / KUSAK), b = Math.min(k1, (i + 1) / KUSAK); if (b <= a) continue; var p0 = yer(a), p1 = yer((a + b) / 2), p2 = yer(b); el('path', { d: yol([p0[0], p1[0], p2[0], p2[1], p1[1], p0[1]]), fill: '#B5743C' }, ust); }
      el('path', { d: kenar, fill: 'none', stroke: R.ink, 'stroke-width': Q.w, 'stroke-linejoin': 'round' }, ust);
    }
    function ciz() { var y = A.az ? -12 : -5.5 - 9.5 * Math.cos(t * .62), k = A.sinir(-y / (Math.sin(a0) * BOY), 0, 1); serit(su, 0, k, y, true); serit(hava, k, 1, y, false); var p = nok(k, y); ver(halka, { d: k > .002 ? yol(cember(2.5, 0, function (x, q, z) { return ekran(p[0] + x, 0, p[2] + z); })) : '' }); }
    return {
      boy: function () {
        var V = A.tuval(svg, yatay.boy, dik.boy); Q = V.dik ? dik : yatay; el('rect', { x: -900, y: Q.masa, width: V.w + 1800, height: V.h * 2, fill: R.zemin }, svg); A.cizgi(svg, 'M-900 ' + Q.masa + 'H' + (V.w + 900), Q.w);
        var dis = cember(LG.r + LG.k, LG.ust), agiz = cember(LG.r, LG.ust), yuz = cember(LG.r - .6, 0); A.sekil(svg, yol(kabuk(dis.concat(cember(LG.taban + 2, LG.dip - 3)))), '#C6D0E0', Q.w); A.sekil(svg, yol(dis), '#F3F6FB', Q.w);
        var id = 'lg' + ++no, ic; el('path', { d: yol(agiz) }, el('clipPath', { id: id }, svg)); el('path', { d: yol(yuz) }, el('clipPath', { id: id + 's' }, svg)); ic = el('g', { 'clip-path': 'url(#' + id + ')' }, svg); el('path', { d: yol(agiz), fill: '#DCE4F0' }, ic);
        SU = el('g', { 'clip-path': 'url(#' + id + 's)' }, ic); el('path', { d: yol(yuz), fill: '#8CC3E8' }, SU); el('path', { d: yol(cember(LG.taban, LG.dip, goster)), fill: '#A9D8F2', stroke: '#6FB0DB', 'stroke-width': Q.w * .7 }, SU);
        su = el('g', { opacity: .92 }, SU); var d = ''; [[-19, -10, 7], [-14, -15, 4.5], [15, 12, 6], [8, 17, 4], [17, -9, 4.5]].forEach(function (q) { d += yol([-1, -.5, 0, .5, 1].map(function (u) { return ekran(q[0] + u * q[2], 0, q[1] + Math.cos(u * 1.6) * 1.2); }), true); }); A.cizgi(SU, d, Q.w * .7, '#E6F6FD');
        el('path', { d: yol(yuz), fill: 'none', stroke: '#E6F6FD', 'stroke-width': Q.w }, ic); halka = el('path', { fill: 'none', stroke: '#E6F6FD', 'stroke-width': Q.w * .8 }, ic); A.cizgi(svg, yol(agiz), Q.w); hava = el('g', {}, svg); ciz();
      }, git: function () { t = 0; ciz(); }, kare: function (dt) { if (A.az) return; t += dt; ciz(); }
    };
  }
  A.sahne('kapak', function (kok) { return legen(kok, { boy: [1366, 553], x: 905, y: 172, s: 7.4, w: 5, masa: 140 }, { boy: [480, 400], x: 240, y: 88, s: 5.3, w: 4, masa: 66 }); });
  A.sahne('kapanis', function (kok) { return legen(kok, { boy: [1366, 470], x: 905, y: 128, s: 6, w: 5, masa: 104 }, { boy: [480, 330], x: 240, y: 110, s: 5, w: 4, masa: 92 }); });

  /* ================= 2. Gece havuzu: fener suya eğik tutulur, dipte nereye değer? ================= */
  A.sahne('isinma', function (kok) {
    var svg = resim(kok), V, Q, F, I, B, g, duz, bos, L = 0, T = A.tahmin(svg, { bas: .02, son: .98, uzak: 170, yer: function (k) { return { x: ara(Q.x0, Q.x1, k), y: Q.dip }; } });
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 370], [480, 330]); Q = V.dik ? { k: 58, s: .82, yer: 126, su: 144, dip: 262, x0: 96, x1: 470, fs: 21, qx: 208 } : { k: 215, s: 1.18, yer: 154, su: 176, dip: 300, x0: 300, x1: 1190, fs: 32, qx: 478 };
        var o = oda(svg, 0, 0, V.w, V.h), h = [Q.k + 40 * Q.s, Q.yer - 64 * Q.s], a = Math.atan2(Q.su - h[1], Q.qx - h[0]), D = { kutu: [0, 0, V.w, Q.dip], sinir: [Q.su], n: [1, 1.33], duvar: [[Q.x0, Q.su, Q.x0, Q.dip], [Q.x1, Q.su, Q.x1, Q.dip]] };
        doldur(o, 1, Q.x0, Q.su, Q.x1, Q.dip, V.dik ? 34 : 50); A.cizgi(o, 'M' + Q.x0 + ' ' + Q.su + 'H' + Q.x1, V.dik ? 3 : 4, '#BFE3F5');
        el('path', { d: 'M-20 ' + Q.yer + 'H' + Q.x0 + 'V' + Q.dip + 'H' + Q.x1 + 'V' + Q.yer + 'H' + (V.w + 20) + 'V' + (V.h + 20) + 'H-20Z', fill: '#7F8FB0', stroke: '#C9D3E6', 'stroke-width': V.dik ? 4 : 6, 'stroke-linejoin': 'round' }, o);
        el('g', { transform: 'translate(' + Q.k + ' ' + Q.yer + ') scale(' + Q.s + ')' }, o).innerHTML = A.cocuk({ ust: '#7259B8', alt: '#6F86C6', el: [[24, -60], [30, -62]] });
        F = Fener(o, Q.fs); var u = [h[0] + Math.cos(a) * Q.fs * .72, h[1] + Math.sin(a) * Q.fs * .72]; F.yer(u[0], u[1], a); B = izle(u[0], u[1], a, D); A.kirilma.isinma = { B: B, Q: Q, a: a }; bos = noktali(o, '#fff', V.dik ? 3 : 4); ver(bos, { d: 'M' + s1(u[0] + Math.cos(a) * 12) + ' ' + s1(u[1] + Math.sin(a) * 12) + 'L' + s1(Q.qx) + ' ' + Q.su, 'stroke-opacity': .75 });
        duz = el('g', { opacity: 0 }, o); var x2 = Q.qx + (Q.dip - Q.su) / Math.tan(a); ver(noktali(duz, '#fff', V.dik ? 3 : 4), { d: 'M' + s1(Q.qx) + ' ' + Q.su + 'L' + s1(x2) + ' ' + Q.dip }); I = Isik(o, { w: V.dik ? 3.5 : 5, p: V.dik ? 60 : 90 }); g = el('g', {}, svg);
      },
      git: function (k, canli) { L = 0; F.yak(k); bos.style.display = k ? 'none' : ''; ver(duz, { opacity: 0 }); if (k) { if (canli) { A.beklet(); var b = B[0].sonT; A.yuru(2, function (q) { L = b * q; I.ciz(B, L); }, function () { I.ciz(B); A.yuru(.7, function (q) { ver(duz, { opacity: q }); }, A.goster); }); } else { L = 1e9; ver(duz, { opacity: 1 }); } } I.ciz(B, L); T.ciz(g); },
      kare: function (dt) { if (A.k) I.kare(dt); }
    };
  });

  /* ================= 3. Havuzun dibi: kenardaki çocuğun gördüğü dip, gerçek dipten yukarıda ================= */
  A.sahne('havuz', function (kok) {
    var svg = resim(kok), V, Q, t = 0, cck, yuzey;
    function ciz() { var k = A.az ? 0 : Math.sin(t * 1.5); cck.innerHTML = A.cocuk({ ust: '#2A9D8F', sac: '#7A4A21', uzun: true, agiz: -1, el: [[-34, -88 - k * 2], [36, -90 + k * 2]] }); var d = '', i, n = 24; for (i = 0; i <= n; i++) d += (i ? 'L' : 'M') + s1(ara(Q.x0, Q.x1, i / n)) + ' ' + s1(Q.su + (A.az || !i || i === n ? 0 : Math.sin(i * .9 + t * 1.6) * 1.6)); ver(yuzey, { d: d }); }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 440], [480, 390]); Q = V.dik ? { k: 44, s: 1.28, yer: 190, su: 207, dip: 318, x0: 72, x1: 466, c2: 214, b: 20 } : { k: 268, s: 1.66, yer: 236, su: 258, dip: 394, x0: 318, x1: 1160, c2: 700, b: 30 };
        el('rect', { x: Q.x0, y: Q.su, width: Q.x1 - Q.x0, height: Q.dip - Q.su, fill: GUNSU }, svg); var i, E = [Q.k + 10.5 * Q.s, Q.yer - 100 * Q.s], d = '', w = V.dik ? 4 : 6, n = 50, y1;
        el('path', { d: 'M-20 ' + Q.yer + 'H' + Q.x0 + 'V' + Q.dip + 'H' + Q.x1 + 'V' + Q.yer + 'H' + (V.w + 20) + 'V' + (V.h + 10) + 'H-20Z', fill: BOZ, stroke: R.ink, 'stroke-width': V.dik ? 4 : 5, 'stroke-linejoin': 'round' }, oda(svg, 0, 0, V.w, V.h, 'none'));
        for (i = 0; i <= n; i++) { var x = ara(Q.x0 + 8, Q.x1 - 8, i / n), a = gorunen(E, [x, Q.dip], Q.su).a; d += (i ? 'L' : 'M') + s1(x) + ' ' + s1(a[1]); if (i === 40) y1 = a[1]; }
        ver(noktali(svg, MOR, w), { d: d }); cck = el('g', { transform: 'translate(' + Q.c2 + ' ' + (Q.dip - 3) + ') scale(' + Q.s + ')' }, svg); el('rect', { x: Q.c2 - 34 * Q.s, y: Q.su, width: 68 * Q.s, height: Q.dip - Q.su - 3, fill: GUNSU, opacity: .62 }, svg); yuzey = A.cizgi(svg, '', V.dik ? 3.5 : 5, R.mavi);
        el('g', { transform: 'translate(' + Q.k + ' ' + Q.yer + ') scale(' + Q.s + ')' }, svg).innerHTML = A.cocuk({ ust: '#7259B8' });
        A.yazi(svg, Q.x1 - (V.dik ? 8 : 24), y1 + (V.dik ? 26 : 42), 'gördüğü dip', { b: Q.b, k: 700, renk: MOR, yer: 'end' }); A.yazi(svg, Q.x1 - (V.dik ? 8 : 24), Q.dip + (V.dik ? 28 : 34), 'asıl dip', { b: Q.b, k: 700, yer: 'end' }); ciz();
      }, kare: function (dt) { if (A.az) return; t += dt; ciz(); }
    };
  });

  /* ================= 4 ve 5: yan yana iki kap, üstlerinde birer fener. a: fenerin düşeyden açısı, m: kaptaki madde ================= */
  function Kap(svg, V, n, o) {
    var w = V.dik ? 234 : 610, h = V.h, u = V.dik ? 26 : 44, od = oda(svg, n * (V.w - w), 0, w, h), q = { cx: n * (V.w - w) + w / 2, y: Math.round(h * o.y), u: u, a: 0, m: 1 }, X0 = n * (V.w - w), ic = el('g', {}, od), kum = el('g', {}, od), dik = V.dik;
    q.R = o.R * u; q.dip = h - (dik ? 10 : 14); if (o.taban === false) q.dip = h; q.taban = el('rect', { x: X0, y: q.dip, width: w, height: 30, fill: '#CDB98A' }, od); q.ust = el('path', { d: 'M' + X0 + ' ' + q.y + 'H' + (X0 + w), stroke: '#CFE9F7', 'stroke-width': dik ? 3 : 4 }, od);
    q.dikG = noktali(od, '#fff', dik ? 3 : 4); ver(q.dikG, { d: 'M' + q.cx + ' ' + (q.y - u * 1.9) + 'V' + (q.y + u * 1.9), 'stroke-opacity': .65, 'stroke-width': dik ? 2 : 3, 'stroke-linecap': 'butt', 'stroke-dasharray': dik ? '7 5' : '11 8' }); q.dilim = el('path', { fill: YESIL, 'fill-opacity': .82, opacity: 0 }, od); q.duz = noktali(od, '#fff', dik ? 3 : 4); ver(q.duz, { opacity: 0 }); if (o.inci) { q.incX = q.cx + (q.dip - q.y) * .335; q.isti = Istiridye(od, el('g', {}, od), u); }
    q.arka = el('g', {}, od); q.I = Isik(od, { w: dik ? 3.5 : 5, p: u * 2 }); if (q.isti) { od.appendChild(q.isti.on); q.isti.yer(q.incX, q.dip); } q.ek = el('g', {}, od); q.F = Fener(od, u, o.elle ? false : undefined);
    q.madde = function (m) { q.m = m; ic.textContent = ''; doldur(ic, m, X0, q.y, X0 + w, q.dip, u); q.ust.style.display = m ? '' : 'none'; };
    q.kur = function () {
      var a = q.a * RAD, s = o.alttan ? -1 : 1, fx = q.cx - Math.sin(a) * q.R, fy = q.y - Math.cos(a) * q.R * s, d = Math.atan2(Math.cos(a) * s, Math.sin(a)); q.F.yer(fx, fy, d); if (q.tut) q.tut.yer(fx - Math.cos(d) * u * 1.42, fy - Math.sin(d) * u * 1.42); var i = MADDE[q.m].n;
      var D = { kutu: [X0, 0, X0 + w, q.dip], dipsiz: o.taban === false, sinir: [q.y], n: [1, i], engel: q.isti ? [{ x: q.incX, y: q.dip - .42 * u, r: .4 * u }] : [] }; q.B = izle(fx + Math.cos(d) * 2, fy + Math.sin(d) * 2, d, D);
      q.degdi = 0; q.B.forEach(function (b) { if (b.son && b.son.r) q.degdi = Math.max(q.degdi, b.v[b.v.length - 1]); });
      if (o.aci) { var r = u * 1.35, al = Math.asin(A.sinir(Math.sin(a) / i, -1, 1)), pay = function (e, yon) { return Math.abs(e) < .004 ? '' : 'M' + q.cx + ' ' + q.y + 'V' + (q.y + yon * r) + 'A' + r + ' ' + r + ' 0 0 ' + (e > 0 ? 0 : 1) + ' ' + s1(q.cx + yon * Math.sin(e) * r) + ' ' + s1(q.y + yon * Math.cos(e) * r) + 'Z'; }; ver(q.dilim, { d: pay(a, -1) + pay(al, 1) }); q.kiri = al / RAD; ver(q.duz, { d: 'M' + q.cx + ' ' + q.y + 'L' + s1(q.cx + Math.tan(a) * (q.dip - q.y)) + ' ' + q.dip }); }
    };
    q.ciz = function (L) { q.F.yak(L > 0); q.I.ciz(L > 0 ? q.B : [], L); if (o.aci) { var g = A.yumusak((L - q.R) / 120); ver(q.dilim, { opacity: g }); ver(q.duz, { opacity: g * A.sinir((Math.abs(q.a - q.kiri) - 2) / 6, 0, 1) * .8 }); } if (!o.aci) q.dikG.style.display = 'none'; };
    q.ac = 0; q.hedef = null; q.kare = function (dt, L) { if (q.hedef !== null) { var f = q.hedef - q.a, m = 480 * dt; if (Math.abs(f) <= m) { q.a = q.hedef; q.hedef = null; } else q.a += f > 0 ? m : -m; q.kur(); o.elle(q); } q.I.kare(dt);       // fener parmağa yetişir ama hiç sıçramaz: Parmak öte yana geçince dönerek geçer
      if (q.isti) { var h2 = L >= q.B[0].sonT ? q.degdi : 0, y = q.ac + (h2 - q.ac) * Math.min(1, dt * 7); if (Math.abs(y - q.ac) > 1e-4) { q.ac = y; q.isti.ac(y); } } };
    if (o.elle) q.tut = topuz(svg, V, { ad: n ? 'Sağdaki fener' : 'Soldaki fener', cek: function (x, y) { var g = q.y - y, a = Math.atan2(q.cx - x, Math.max(g, 1e-3)) / RAD; q.hedef = A.sinir(Math.abs(a) < 1.2 ? 0 : a, -o.en, o.en); }, tus: function (d) { q.hedef = null; q.a = A.sinir(q.a + d * 3, -o.en, o.en); q.kur(); o.elle(q); } });
    q.X0 = X0; q.w = w; return q;
  }
  function ikiKap(ad, o) {
    A.sahne(ad, function (kok) {
      var svg = resim(kok), V, L = [], elle = false, isik = 0, is = Isler(), suren = false;
      function ciz() { L.forEach(function (q) { q.ciz(isik); if (q.tut) q.tut.g.style.display = elle ? '' : 'none'; if (q.dg) q.dg.g.style.display = elle ? '' : 'none'; }); }
      function sifir() { L.forEach(function (q, n) { q.hedef = null; q.a = o.a[n]; q.madde(o.m[n]); if (q.dg) q.dg.yaz(MADDE[q.m].ad); q.kur(); }); }
      return {
        boy: function () { V = A.tuval(svg, o.yatay, o.dik); L = [0, 1].map(function (n) { var q = Kap(svg, V, n, { y: o.y, R: o.R, en: o.en, inci: o.inci, aci: o.aci, elle: ciz }); if (o.dugme) q.dg = A.dugme(svg, q.X0 + (V.dik ? 51 : 84), q.dip - (V.dik ? 28 : 40), '', function () { q.madde((q.m + 1) % 5); q.dg.yaz(MADDE[q.m].ad); q.kur(); ciz(); }, { b: V.dik ? 22 : 30, w: V.dik ? 82 : 128 }); if (V.dik && q.dg) q.dg.g.insertBefore(el('rect', { x: -44, y: -31, width: 92, height: 62, fill: 'transparent' }), q.dg.g.firstChild); return q; }); A.kirilma[ad] = L; sifir(); ciz(); },
        git: function (k, canli) {
          var e = k > 1; if (!canli || !k) { is.dur(); suren = false; } if (!canli || k < 2) sifir(); elle = e;
          if (k === 1 && canli) { suren = true; isik = 0; is.yuru(1.7, function (q) { isik = q * V.h * 2.6; ciz(); }, function () { suren = false; isik = 1e9; ciz(); }); } else if (!suren) isik = k ? 1e9 : 0;
          if (!k) L.forEach(function (q) { q.ac = 0; if (q.isti) q.isti.ac(0); }); ciz();
        },
        kare: function (dt) { if (A.k) L.forEach(function (q) { q.kare(dt, isik); }); }
      };
    });
  }
  /* ekran 4: açı, ekran 5: madde */
  ikiKap('aci', { yatay: [1240, 360], dik: [480, 330], y: .56, R: 2.1, en: 72, a: [0, 58], m: [1, 1], aci: true });
  ikiKap('madde', { yatay: [1240, 360], dik: [480, 330], y: .56, R: 2.1, en: 72, a: [50, 50], m: [1, 4], inci: true, dugme: true });

  /* ================= 6. Kaptaki para: su dolunca paradan çıkan ışık kenarda bükülüp göze varır ================= */
  A.sahne('goz', function (kok) {
    var svg = resim(kok), V, Q, I, suR, suC, akan, surahi, ici, cck, uz, hayal, agiz = null, t = 0, su = 0, is = Isler(), soz = 0, suren = false;
    function kisi(a) { if (a === agiz) return; agiz = a; cck.innerHTML = A.cocuk({ ust: '#7259B8', agiz: a, om: [4, -79], el: [[-6, -48], [30, -46]] }); }
    /* paradan çıkan ışığın yolu: görünmüyorsa kabın kenarını sıyıran, görünüyorsa göze varan ışın */
    function yolu(su) {
      var P = Q.para, K = [Q.x1, Q.ag], E = Q.E, Y = Q.dip - su, r = K[0] - P[0], q, dx, dy; if (Y >= P[1] - 1) { q = null; dx = r; dy = K[1] - P[1]; } else { var s = nerede(Math.max(.5, Y - K[1]), P[1] - Y, r); q = [K[0] - s, Y]; dx = s; dy = K[1] - Y; if (s < .01) { dx = r; dy = K[1] - P[1]; } }
      var y = K[1] + (E[0] - K[0]) * dy / dx, goz = y >= E[1]; if (goz && q) { var g = gorunen(E, P, Y); return { P: [P, g.q, E], n: [1.33, 1], v: [1, 1], t0: 0, leke: false, goz: true, a: g.a }; }
      var ey = Q.ust, ex = K[0] + (ey - K[1]) * dx / dy; if (ex > V.w + 60) { ex = V.w + 60; ey = K[1] + (ex - K[0]) * dy / dx; } 
      var hx = E[0] + 10.4 * Q.s - K[0], hy = E[1] - 2.5 * Q.s - K[1], l = Math.hypot(ex - K[0], ey - K[1]), ux = (ex - K[0]) / l, uy = (ey - K[1]) / l, b = hx * ux + hy * uy, f = b * b - hx * hx - hy * hy + 324 * Q.s * Q.s; if (f > 0) { b -= Math.sqrt(f); ex = K[0] + ux * b; ey = K[1] + uy * b; }       // saçına çarpan ışık orada biter
      var L = q ? [P, q, [ex, ey]] : [P, K, [ex, ey]]; return { P: L, n: q ? [1.33, 1] : [1, 1], v: [1, 1], t0: 0, leke: false, goz: false };
    }
    function ciz() {
      var h = Q.derin * su, Y = Q.dip - h, y = yolu(h), i, d; ver(suR, { y: Y, height: h }); ver(suC, { d: h > 2 ? 'M' + Q.x0 + ' ' + Y + 'H' + Q.x1 : '' }); I.ciz([y]); kisi(y.goz ? 1 : 0);
      ver(hayal, { opacity: soz }); if (y.goz) { ver(uz, { d: 'M' + s1(y.P[1][0]) + ' ' + s1(y.P[1][1]) + 'L' + s1(y.a[0]) + ' ' + s1(y.a[1]) }); ver(hayal.lastChild, { transform: 'translate(' + s1(y.a[0]) + ' ' + s1(y.a[1]) + ')' }); }
      /* sürahi: masadan kalkar, döker, yerine döner. İçindeki su hep yatay durur; dudağa varınca akar */
      var k = t < .9 ? A.yumusak(t / .9) : t < 4.4 ? 1 : 1 - A.yumusak((t - 4.4) / .9), J = Q.J, kx = A.yumusak((k - .35) / .65), dok = A.sinir((t - .9) / 3.2, 0, 1), eg = A.yumusak((k - .3) / .7) * ara(46, 84, dok), e = eg * RAD, x0 = ara(J[0], J[2], kx), y0 = ara(J[1], J[3], A.yumusak(k / .6)), agx = 52 * Math.cos(e) + 116 * Math.sin(e), agy = 52 * Math.sin(e) - 116 * Math.cos(e), duz = ara(t < 2 ? -74 : -14, agy, A.sinir(eg / 46, 0, 1));
      ver(surahi, { transform: 'translate(' + s1(x0) + ' ' + s1(y0) + ') scale(' + Q.js + ') rotate(' + s1(eg) + ')' }); ver(ici, { transform: 'rotate(' + s1(-eg) + ') translate(0 ' + s1(duz) + ')' }); d = '';
      if (t > .95 && t < 4.3) { var ax = x0 + agx * Q.js + 3, ay = y0 + agy * Q.js, b = Y - 2, bas = ay + Math.max(0, t - 4.05) / .25 * (b - ay), son = ay + Math.min(1, (t - .95) / .25) * (b - ay); if (son > bas) d = 'M' + s1(ax) + ' ' + s1(bas) + 'V' + s1(son); } ver(akan, { d: d });
    }
    function sureye(x) { t = x; su = A.sinir((x - 1.2) / 3.05, 0, 1); su = ara(su, A.yumusak(su), .5); }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 440], [480, 400]); Q = V.dik ? { x0: 92, x1: 262, ag: 236, dip: 348, masa: 366, w: 9, para: [146, 343], E: [388, 168], s: 2.35, mx: [10, 316], ust: -20, J: [47, 366, 50, 150], js: .52 } : { x0: 330, x1: 612, ag: 206, dip: 382, masa: 400, w: 13, para: [414, 375], E: [850, 104], s: 3.72, mx: [120, 720], ust: -30, J: [218, 400, 238, 132], js: 1 }; Q.derin = Q.dip - Q.ag - (V.dik ? 7 : 9);
        var o = oda(svg, 0, 0, V.w, V.h, '#EAF0FA'); cck = el('g', { transform: 'translate(' + (Q.E[0] + 17.2 * Q.s) + ' ' + (Q.E[1] + 98.3 * Q.s) + ') scale(' + -Q.s + ' ' + Q.s + ')' }, o); agiz = null;
        el('rect', { x: Q.mx[0], y: Q.masa, width: Q.mx[1] - Q.mx[0], height: V.dik ? 14 : 18, rx: 5, fill: '#D9A766', stroke: R.ink, 'stroke-width': V.dik ? 4 : 5 }, o); el('path', { d: [Q.mx[0] + 34, Q.mx[1] - 52].map(function (x) { return 'M' + x + ' ' + (Q.masa + (V.dik ? 14 : 18)) + 'v80h18v-80Z'; }).join(''), fill: '#D9A766', stroke: R.ink, 'stroke-width': V.dik ? 4 : 5 }, o);
        akan = A.cizgi(o, '', V.dik ? 8 : 13, '#7DBBE8'); suR = el('rect', { x: Q.x0, y: 0, width: Q.x1 - Q.x0, height: 0, fill: GUNSU }, o); suC = A.cizgi(o, '', V.dik ? 3 : 4, R.mavi);
        var w = Q.w; el('path', { d: 'M' + Q.x0 + ' ' + Q.ag + 'V' + Q.dip + 'H' + Q.x1 + 'V' + Q.ag + 'h' + w + 'V' + (Q.masa - 3) + 'H' + (Q.x0 - w) + 'V' + Q.ag + 'Z', fill: '#7F8FB0', stroke: R.ink, 'stroke-width': V.dik ? 3.5 : 4.5, 'stroke-linejoin': 'round' }, o);
        var pr = V.dik ? .62 : 1; function para(u, renk, dolu) { el('ellipse', { rx: 33 * pr, ry: 9 * pr, fill: dolu || 'none', stroke: renk, 'stroke-width': (dolu ? 4 : 3.5) * pr + .5, 'stroke-dasharray': dolu ? 'none' : '7 6' }, u); if (dolu) el('ellipse', { rx: 21 * pr, ry: 4.6 * pr, cy: -.6, fill: 'none', stroke: renk, 'stroke-width': 2 * pr }, u); } para(el('g', { transform: 'translate(' + Q.para[0] + ' ' + (Q.para[1] - 2) + ')' }, o), R.ink, '#DDE4EF');
        hayal = el('g', { opacity: 0 }, o); uz = noktali(hayal, MOR, V.dik ? 4 : 5.5); var hp = el('g', {}, hayal); el('ellipse', { rx: 33 * pr, ry: 9 * pr, fill: '#DDD0F5', 'fill-opacity': .9, stroke: MOR, 'stroke-width': 4 * pr + .5 }, hp); el('ellipse', { rx: 21 * pr, ry: 4.6 * pr, cy: -.6, fill: 'none', stroke: MOR, 'stroke-width': 2 * pr }, hp);
        I = Isik(o, { w: V.dik ? 3.5 : 5, p: V.dik ? 60 : 90, gun: true });
        surahi = el('g', {}, o); var SY = 'M-40-104Q-34-60-44-34-50-6-34 0H34Q50-6 44-34 34-60 38-100L54-118 34-112H-36Z', id = 'su' + ++no; A.cizgi(surahi, 'M-39-94Q-82-92-78-58-74-32-45-34', 9); el('path', { d: SY, fill: '#F3F8FD' }, surahi); el('path', { d: SY }, el('clipPath', { id: id }, surahi)); ici = el('rect', { x: -200, y: 0, width: 400, height: 300, fill: '#7DBBE8' }, el('g', { 'clip-path': 'url(#' + id + ')' }, surahi)); A.cizgi(surahi, SY, 5); A.kirilma.goz = { yolu: yolu, Q: Q, su: function () { return Q.derin * su; }, mor: function () { return soz; } }; ciz();
      },
      git: function (k, canli) {
        /* su dökülürken gelen Devam deneyi kesmez: ışığın göze varışı hep görülür. İlk basış yutulur (çift basan kumanda), ikincisi özeti deneyin sonuna bırakır */
        if (k === 2 && canli && suren) { sozler(kok, 0); return; }
        is.dur(); suren = false; soz = 0; function mor() { is.yuru(1, function (q) { soz = A.yumusak(q); ciz(); }); }
        if (k === 1 && canli) {
          var yut = function () { A.bekler = null; }; suren = true; A.bekler = yut; sozler(kok, 0);
          is.yuru(5.4, function (q) { sureye(q * 5.4); ciz(); }, function () { suren = false; if (A.bekler === yut) A.bekler = null; sozler(kok, A.k); if (A.k > 1) mor(); }); return;       // yeni soru, para görününce yazılır
        }
        sureye(k ? 6 : 0); if (k > 1 && canli) mor(); else { soz = k > 1 ? 1 : 0; ciz(); }
      }, kare: function (dt) { I.kare(dt); }
    };
  });

  /* ================= 7. Havadan suya, sudan havaya: fenerler birlikte yavaşça eğilir. Sudaki ışık bir eğimden sonra çıkamaz ================= */
  A.sahne('ters', function (kok) {
    var svg = resim(kok), V, L = [], isik = 0, a = 14, is = Isler(), suren = false;
    function ciz() { L.forEach(function (q) { q.a = a; q.kur(); q.ciz(isik); }); }
    return {
      boy: function () { V = A.tuval(svg, [1240, 400], [480, 340]); L = [0, 1].map(function (n) { var q = Kap(svg, V, n, { y: .5, R: V.dik ? 2.4 : 2.1, alttan: n === 1, taban: false }); if (!n) A.kirilma.ters = []; A.kirilma.ters.push(q); q.madde(1); q.taban.style.display = 'none'; A.yazi(q.ek, q.X0 + (V.dik ? 12 : 24), V.dik ? 30 : 46, n ? 'Sudan havaya' : 'Havadan suya', { yer: 'start', b: V.dik ? 20 : 30, k: 700, renk: '#fff' }); return q; }); ciz(); },
      git: function (k, canli) {
        if (k === 2 && canli && suren) { A.beklet(); return; } is.dur(); suren = false; a = k ? 62 : 14; isik = k ? 1e9 : 0;
        if (k === 1 && canli) { a = 14; suren = true; is.yuru(1.2, function (q) { isik = q * V.h * 1.9; ciz(); }, function () { isik = 1e9; is.yuru(5.5, function (q) { a = ara(14, 62, A.yumusak(q)); ciz(); }, function () { suren = false; A.goster(); }); }); } else ciz();
      }, kare: function (dt) { if (A.k) L.forEach(function (q) { q.kare(dt, isik); }); }
    };
  });

  /* ================= 8 ve 10. Kendi katmanlarını diz =================
     Kabın eni W, boyu H birim; üstünde UST kadar açık hava. Dört katmanın maddesi ve kalınlığı, fenerin yeri ve yönü, üç istiridyenin yeri, içeride gezen cam parça değişir. Ölçüler her ekranda aynıdır, yalnız ölçek değişir. */
  var W = 18, H = 4.8, UST = -2.05, INCE = .7, YELPAZE = 13, INCI = { y: H - .36, r: .5 }, KABUK = { y: H - .3, r: .64 }, GOVDE = [0, .36, .72, 1.08, 1.42], ARA = 1.4;
  function camParca(D) {
    var c = Math.cos(D.ca * RAD), s = Math.sin(D.ca * RAD), K; if (!D.cam) return null; if (D.cam === 3) return { tur: 'top', x: D.cx, y: D.cy, r: 1 };
    K = D.cam === 1 ? [[-1.4, -.55], [1.4, -.55], [1.4, .55], [-1.4, .55]] : [0, 120, 240].map(function (a) { return [Math.cos(a * RAD) * 1.45, Math.sin(a * RAD) * 1.45]; }); return { tur: 'cok', K: K.map(function (p) { return [D.cx + p[0] * c - p[1] * s, D.cy + p[0] * s + p[1] * c]; }) };
  }
  function camUc(D, u) { return D.cam === 1 ? 1.52 + .43 * Math.cos(2 * (u || 0) * RAD) : 1.66 + .34 * Math.cos(3 * (u || 0) * RAD); }          // cam parçanın tutamağının ortadan uzaklığı; u: parçanın hangi yanında durduğu
  function fenerler(D) { var c = Math.cos(D.fa * RAD), s = Math.sin(D.fa * RAD); return GOVDE.map(function (k) { return [D.fx - c * k, D.fy - s * k]; }); }          // fenerin gövdesi: yarıçapı 0,5 olan beş daire
  function kabuklar(D) { return (D.tek ? [D.inci[0]] : D.inci).map(function (x) { return [x, KABUK.y]; }); }
  /* bir şeyin kabın içinde kalması için ne kadar itilmesi gerekir */
  function kenarda(P) { var ax = 0, bx = 0, ay = 0, by = 0; P.forEach(function (p) { ax = Math.max(ax, p[2] - p[0]); bx = Math.max(bx, p[0] - (W - p[2])); ay = Math.max(ay, UST + p[3] - p[1]); by = Math.max(by, p[1] - (H - p[4])); }); return [ax - bx, ay - by]; }
  function fenerKenar(D) { return kenarda(fenerler(D).map(function (p, i) { return [p[0], p[1], i ? .5 : .56, .5, .52]; })); }
  function camKenar(D) { var c = camParca(D), P = c.K ? c.K.map(function (p) { return [p[0], p[1], .06, .1, .04]; }) : [[c.x, c.y, c.r + .06, c.r + .1, c.r + .04]]; if (D.cam < 3) P.push([D.cx + Math.cos(D.ca * RAD) * camUc(D), D.cy + Math.sin(D.ca * RAD) * camUc(D), .1, .5, .2]); return kenarda(P); }
  /* iki şey birbirine girmişse, a'nın itileceği yön ve miktar */
  function itme(D, kim) {
    var c = camParca(D), en = 0, x = 0, y = 0; function al(e, nx, ny) { if (e > en) { en = e; x = nx * e; y = ny * e; } } var F = fenerler(D), K = kabuklar(D);
    if (kim === 'fener') { if (c) F.forEach(function (p) { var u = uzak(c, p[0], p[1]); al(.54 - u.d, u.nx, u.ny); }); F.forEach(function (p) { K.forEach(function (k) { var X = p[0] - k[0], Y = p[1] - k[1], l = Math.hypot(X, Y) || 1; al(.5 + KABUK.r - l, X / l, Y / l); }); }); }
    else if (c) { F.forEach(function (p) { var u = uzak(c, p[0], p[1]); al(.54 - u.d, -u.nx, -u.ny); }); K.forEach(function (k) { var u = uzak(c, k[0], k[1]); al(KABUK.r - u.d, -u.nx, -u.ny); }); }
    return { d: en, x: x, y: y };
  }
  function sigar(D, pay) {
    pay = pay || 0; var k = fenerKenar(D), i, S = D.inci.slice(0, D.tek ? 1 : 3).sort(function (a, b) { return a - b; }); if (Math.hypot(k[0], k[1]) > pay || itme(D, 'fener').d > pay) return false; if (D.cam) { k = camKenar(D); if (Math.hypot(k[0], k[1]) > pay || itme(D, 'cam').d > pay) return false; }
    for (i = 0; i < 4; i++) if ((i < 3 ? D.sin[i] : H) - (i ? D.sin[i - 1] : 0) < INCE - 1e-6) return false; for (i = 1; i < S.length; i++) if (S[i] - S[i - 1] < ARA - pay - 1e-6) return false; return true;
  }
  /* kim ('fener' ya da 'cam') bulunduğu yerden en yakın boş yere itilir; bulunamazsa false */
  function yerles(D, kim) {
    var x = kim === 'fener' ? 'fx' : 'cx', y = kim === 'fener' ? 'fy' : 'cy', i, k, q; for (i = 0; i < 60; i++) { k = (kim === 'fener' ? fenerKenar : camKenar)(D); D[x] += k[0]; D[y] += k[1]; q = itme(D, kim); if (q.d < .004) { if (Math.hypot(k[0], k[1]) < .004) return true; continue; } D[x] += q.x * 1.02; D[y] += q.y * 1.02; } return false;
  }
  function kopya(o) { return JSON.parse(JSON.stringify(o)); }
  A.deneme({
    ad: 'Üst üste dizilen saydam maddeler, fener ve dipteki istiridyeler',
    sorular: ['Kendi katmanlarını diz. Kurcala, bak ne oluyor.', 'Işığı bir inciye değdir. Kaç yol bulursun?', 'Üç inci birden parlasın. Nasıl?', 'Işık bir katmanda seke seke gitsin. Nasıl?', 'Arkadaşına kur: Işık nereye değer?'],
    kur: { f: 1, kat: [1, 4, 0, 2], sin: [1.3, 2.4, 3.5], fx: 4, fy: -.46, fa: 48, inci: [3.2, 9.4, 15.4], cam: 1, cx: 12.6, cy: 1.5, ca: 155, isin: 0 },
    kod: [['f', 0, 1, 1], ['isin', 0, 1, 1], ['cam', 0, 3, 1], ['kat', 0, 4, 1, 4], ['sin', 0, H, .02, 3], ['fx', 0, W, .02], ['fy', -2, 5, .02], ['fa', 0, 359.5, .5], ['inci', 0, W, .02, 3], ['cx', 0, W, .02], ['cy', -2, 5, .02], ['ca', 0, 359.5, .5]],
    ayar: [{ ad: 'Fener', k: 'f' }, { ad: 'Işın', k: 'isin', sec: ['1', '3'] }, { ad: 'Cam', k: 'cam', sec: ['yok', 'blok', 'üçgen', 'top'] }],
    kipirda: function (T) { return function (k) { T.sahne.kip = k * 7; T.sahne.ciz(); }; },
    sahne: function (T) {
      var D = T.D, G, svg, kat = {}, S = T.sahne = { kip: 0 }, iyi = kopya(D), I, B = [], L = 1e9, sonT = 0, ac = [0, 0, 0], ist = [], F, onceki = '', tut = {}, kes = [], no0 = 'kt' + ++no, eskiF = D.f, ucH = 0, ucG = 0, ucTut = false, kay = {};
      function X(x) { return G.x + x * G.s; } function Y(y) { return G.y + y * G.s; } function ters(x, y) { return { x: (x - G.x) / G.s, y: (y - G.y) / G.s }; }
      function don(a) { return ((Math.round(a * 2) / 2) % 360 + 360) % 360; } function DB() { return Math.max(G.s, 26); }
      /* deneme: D'nin kopyası üstünde oynanır, sığıyorsa D'ye geçer; sığmıyorsa son iyi hâl durur */
      function dene(f) { var E = kopya(D), k; if (f(E) === false) return false; var eski = kopya(D); for (k in E) if (Array.isArray(E[k])) E[k].forEach(function (v, i) { T.koy(k, v, i); }); else T.koy(k, E[k]); if (!sigar(D, .035)) { for (k in eski) D[k] = eski[k]; return false; } iyi = kopya(D); return true; }
      function son(k) { T.degisti(k); }

      /* ---- ışık ---- */
      function dunya(E) {
        E = E || D; var y0 = G ? -G.y / G.s : UST - .3, x0 = G ? -G.x / G.s : -4, a = E.fa * RAD, c = Math.cos(a), s = Math.sin(a), gov = [[-.06, .5], [-1.24, .3], [-1.24, -.3], [-.06, -.5]].map(function (p) { return [E.fx + p[0] * c - p[1] * s, E.fy + p[0] * s + p[1] * c]; });
        return { kutu: [x0, y0, W - x0, H + 1], dipsiz: true, sinir: [0].concat(E.sin), n: [1].concat(E.kat.map(function (m) { return MADDE[m].n; })), yan: [0, W], duvar: [[0, 0, 0, H], [W, 0, W, H], [0, H, W, H]], cam: camParca(E), engel: kabuklar(E).map(function (k, i) { return { x: k[0], y: INCI.y, r: INCI.r, no: i }; }).concat([{ tur: 'cok', K: gov }]) };
      }
      /* Fenerin camı bir yüzeyi geçerken ışığın bir bölümü üstten, bir bölümü alttan çıkar: Yol böylece birden değil, yumuşakça değişir */
      function isinlar(E, kip) {
        E = E || D; var W2 = dunya(E), a = E.fa + (kip || 0), y = E.fy, x = E.fx, pay = Math.max(.12, Math.abs(Math.cos(a * RAD)) * .5), K = [[x, y, 1]], C = [];
        W2.sinir.forEach(function (b, i) { if (W2.n[i] === W2.n[i + 1] || Math.abs(y - b) >= pay) return; var u = A.yumusak((b - y + pay) / (2 * pay)); K = [[x, Math.min(y, b - .002), u], [x, Math.max(y, b + .002), 1 - u]]; });
        (E.isin ? [-YELPAZE, 0, YELPAZE] : [0]).forEach(function (d) { K.forEach(function (k) { if (k[2] > .01) C = C.concat(izle(k[0], k[1], (a + d) * RAD, W2, k[2])); }); }); return C;
      }
      /* sınama ve istiridyeler için: her inciye düşen ışık (0..1) ve ışığın gezdiği yer */
      function olc(E, C) { var v = [0, 0, 0], y0 = 1e9, y1 = -1e9; C = C || isinlar(E); C.forEach(function (b) { b.P.forEach(function (p, i) { if (b.v[Math.max(0, i - 1)] > .5) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } }); if (b.son && b.son.no !== undefined && b.sonT <= L) v[b.son.no] = Math.max(v[b.son.no], b.v[b.v.length - 1]); }); return { inci: v, y0: y0, y1: y1 }; }
      S.olc = function (E) { var l = L; L = 1e9; var r = olc(E || D); L = l; return r; }; S.isinlar = isinlar; S.sigar = sigar; S.gorunur = gorunur; S.yerles = yerles; S.dunya = dunya;
      S.denetle = function (E) { E.tek = D.tek; return sigar(E, .036); };

      /* ---- resim ---- */
      S.boy = function (g, s) {
        G = g; svg = s; kes = []; var pay = G.ince ? 8 : 26, sol = Math.max(G.yazi * 5.2, 78) + 22 + pay, sag = G.r * 4 + 26 + pay; G.s = Math.min((G.en - sol - sag) / W, G.h / (H - UST + .36)); G.x = sol + (G.en - sol - sag - W * G.s) / 2; G.y = (G.h - G.s * (H - UST + .36)) / 2 - UST * G.s; var w = G.ince ? 3 : 5;
        el('rect', { width: G.en, height: G.h, fill: KOYU }, svg); kat.kat = el('g', {}, svg); kat.es = el('path', { fill: 'none', stroke: '#CFE9F7', 'stroke-width': G.ince ? 1.5 : 2, 'stroke-opacity': .4, 'stroke-dasharray': G.ince ? '2 7' : '3 10' }, svg); kat.yuz = el('path', { fill: 'none', stroke: '#CFE9F7', 'stroke-width': G.ince ? 2 : 3 }, svg);
        el('rect', { x: X(0), y: Y(H), width: W * G.s, height: .3 * G.s, fill: '#CDB98A' }, svg); kat.arka = el('g', {}, svg); kat.camG = el('g', {}, svg); kat.once = el('path', { fill: 'none', stroke: '#fff', 'stroke-width': G.ince ? 1.5 : 2.2, 'stroke-opacity': .38, 'stroke-dasharray': G.ince ? '3 5' : '5 8' }, svg);
        kat.isik = el('g', {}, svg); kat.on = el('g', {}, svg); A.cizgi(svg, 'M' + X(0) + ' ' + Y(-.35) + 'V' + Y(H + .3) + 'H' + X(W) + 'V' + Y(-.35), w, '#AFC0DC');
        /* katmanlar: işaret sıraları katmanın üst yüzüne bağlıdır, onunla kayar; alttaki sınıra sığmayan sıra yavaşça silinir, hiçbir işaret yarım kesilmez */
        var df = el('defs', {}, svg), i; for (i = 0; i < 5; i++) { var id = no0 + 'k' + i + (S.sayac = (S.sayac || 0) + 1); kes.push({ r: el('rect', { x: X(i ? 0 : -9), width: (i ? W : W + 18) * G.s }, el('clipPath', { id: id }, df)), id: id }); }
        kat.k = [0, 1, 2, 3].map(function (n) { return { g: el('g', { 'clip-path': 'url(#' + kes[n + 1].id + ')' }, kat.kat), m: -1, s: [] }; }); kat.cam = kes.map(function (k) { var q = el('g', { 'clip-path': 'url(#' + k.id + ')' }, kat.camG); return el('path', { fill: '#BFE6EE', 'fill-opacity': .34, stroke: KENAR, 'stroke-width': G.ince ? 2.5 : 3.5, 'stroke-linejoin': 'round' }, q); });
        I = Isik(kat.isik, { w: G.ince ? 2.6 : 4, p: 1.9, X: X, Y: Y });
        /* cam parça */
        kat.camT = el('g', { 'class': 'nesne' }, svg); kat.camB = el('path', { fill: 'transparent', stroke: 'transparent', 'stroke-width': G.ince ? 14 : 6 }, kat.camT); T.tut(kat.camT, tasi('cam', 'cx', 'cy', 'Cam parça'));
        /* istiridyeler */
        ist = [0, 1, 2].map(function (n) { var q = Istiridye(kat.arka, kat.on, G.s); if (D.tek && n) { q.arka.style.display = q.on.style.display = 'none'; } if (!T.kilitli('inci')) { var t = el('g', { 'class': 'nesne' }, svg); el('rect', { x: -Math.max(.7 * G.s, 23), y: -Math.max(1.1 * G.s, 40), width: 2 * Math.max(.7 * G.s, 23), height: Math.max(1.1 * G.s, 40) + 10, fill: 'transparent' }, t); if (D.tek && n) t.style.display = 'none'; var kay = 0; T.tut(t, { ad: 'İstiridye', al: function (x) { iz(); kay = D.inci[n] - ters(x, 0).x; }, cek: function (x) { inciKoy(n, ters(x, 0).x + kay); }, tus: function (d) { inciKoy(n, D.inci[n] + d * .3); } }); q.t = t; } q.ac(ac[n]); return q; });
        /* fener */
        var fg = el('g', { 'class': 'nesne' }, svg), kayA = 0; F = Fener(fg, G.s, T.kilitli('fener')); el('circle', { cx: -.35 * G.s, r: Math.max(.62 * G.s, 24), fill: 'transparent' }, F.g); if (!T.kilitli('fener')) { T.tut(fg, tasi('fener', 'fx', 'fy', 'Fener')); tut.fener = T.tutamak(svg, { yon: 'don', ad: 'Feneri çevir', al: function (x, y) { iz(); kayA = D.fa - yonu(x, y, 'f') - 180; }, cek: function (x, y) { dondur('fener', 'fa', yonu(x, y, 'f') + 180 + kayA); }, tus: function (d) { dondur('fener', 'fa', D.fa + d * 3); } }); } else { tut.fener = null; fg.style.pointerEvents = 'none'; }
        /* cam parçanın tutamağı en üstte durur: önünde ne olursa olsun tutulur */
        tut.cam = T.tutamak(svg, { yon: 'don', ad: 'Cam parçayı çevir', al: function (x, y) { iz(); ucTut = true; ucH = ucG; kayA = D.ca - yonu(x, y, 'c'); }, cek: function (x, y) { dondur('cam', 'ca', yonu(x, y, 'c') + kayA); }, tus: function (d) { dondur('cam', 'ca', D.ca + d * 3); }, koy: function () { ucTut = false; ucSec(); } });
        /* sağda sınırların tutamakları, solda maddelerin düğmeleri */
        kat.bag = el('path', { fill: 'none', stroke: SOLUK, 'stroke-width': G.ince ? 1.5 : 2.5 }, svg);
        tut.sin = [0, 1, 2].map(function (n) { var kay = 0; return T.tutamak(svg, { yon: 'dikey', ad: (n + 1) + '. sınır', al: function (x, y) { iz(); kay = D.sin[n] - ters(0, y).y; }, cek: function (x, y) { sinKoy(n, ters(0, y).y + kay); }, tus: function (d) { sinKoy(n, D.sin[n] - d * .1); } }); });
        var ad = Math.min(Math.max(H * G.s / 4, 47), (G.h - 4) / 4), or = A.sinir(Y(H / 2), 2 * ad + 2, G.h - 2 * ad - 2); G.dw = sol - 22 - pay; G.dx = Math.max(pay, X(0) - 26 - G.dw); kat.dug = [0, 1, 2, 3].map(function (n) { var b = A.dugme(svg, G.dx + G.dw / 2, or + (n - 1.5) * ad, '', function () { iz(); T.koy('kat', (D.kat[n] + 1) % 5, n); son('kat'); }, { b: G.yazi, w: G.dw, renk: SOLUK }), t = $('text', b.g), r = G.yazi * .36; b.y = or + (n - 1.5) * ad; ver(t, { 'text-anchor': 'start', x: -G.dw / 2 + r * 3.6 }); b.renk = el('circle', { cx: -G.dw / 2 + r * 2, r: r, stroke: R.ink, 'stroke-width': 1.5, 'pointer-events': 'none' }, b.g); return b; });
      };
      function yonu(x, y, k) { var p = ters(x, y); return Math.atan2(p.y - D[k + 'y'], p.x - D[k + 'x']) / RAD; }
      /* cam parçanın tutamağı bir şeyin üstüne düşerse öteki uca, orası da doluysa bir kenarın ortasına yürür */
      function ucYer(E, u) { var a = (E.ca + u) * RAD; return [E.cx + Math.cos(a) * camUc(E, u), E.cy + Math.sin(a) * camUc(E, u)]; }
      function ucSec() {
        if (ucTut || !D.cam || D.cam === 3) return; var r = G.r / G.s, F = fenerler(D).map(function (p) { return [p[0], p[1], .5 + r]; }), a = D.fa * RAD, en = 1e9, bu = 1e9, iyi = 0; if (tut.fener) F.push([D.fx - Math.cos(a) * 1.42, D.fy - Math.sin(a) * 1.42, 2 * r + .12]); kabuklar(D).forEach(function (k) { F.push([k[0], INCI.y, .5 + r]); });
        (D.cam === 1 ? [0, 180, 90, 270] : [0, 120, 240, 60, 180, 300]).forEach(function (u, i) { var p = ucYer(D, u), c = i < (D.cam === 1 ? 2 : 3) ? 0 : .15; F.forEach(function (f) { c += Math.max(0, f[2] - Math.hypot(p[0] - f[0], p[1] - f[1])); }); if (u && (p[0] < r || p[0] > W - r || p[1] < UST + r || p[1] > H - .2)) c += 9; if (u === ucH) bu = c; if (c < en - 1e-6) { en = c; iyi = u; } });
        if (bu > .04 && en < bu - .12) ucH = iyi; if (A.az) ucG = ucH;
      }
      function ucCiz(E) { if (E.cam && E.cam !== 3) { var p = ucYer(E, ucG); tut.cam.yer(X(p[0]), Y(p[1])); } }
      /* parça engelin öte yanına geçince çizimi oraya kayarak varır */
      function kaydir(kim, dx, dy) { if (A.az) return; var o = kayan(kim); kay[kim] = { x: dx + o[0], y: dy + o[1], t: 0 }; }
      function kayan(kim) { var q = kay[kim], k = q ? 1 - A.yumusak(q.t / .26) : 0; return q ? [q.x * k, q.y * k] : [0, 0]; }
      function gorunur() { if (!kay.fener && !kay.cam) return D; var E = kopya(D), f = kayan('fener'), c = kayan('cam'); E.fx += f[0]; E.fy += f[1]; E.cx += c[0]; E.cy += c[1]; return E; }
      /* tutulan parçanın sürüklenmesi */
      function tasi(kim, ax, ay, ad) {
        var kx = 0, ky = 0; return { ad: ad, al: function (x, y) { iz(); var p = ters(x, y); kx = D[ax] - p.x; ky = D[ay] - p.y; }, cek: function (x, y) { var p = ters(x, y); gotur(kim, ax, ay, p.x + kx, p.y + ky); }, tus: function (d) { gotur(kim, ax, ay, D[ax] + d * .25, D[ay]); } };
      }
      /* hedefe doğru küçük adımlarla gider, engelin kenarından kayar. Parmak engelin öte yanına geçtiyse ve orası boşsa parça da oraya geçer: arkada takılıp kalmaz */
      function gotur(kim, ax, ay, x, y) {
        var i, oldu = false; for (i = 0; i < 90; i++) { var d = Math.hypot(x - D[ax], y - D[ay]), x0 = D[ax], y0 = D[ay], k = Math.min(1, .3 / d); if (d < .015 || !dene(function (E) { E[ax] = ara(x0, x, k); E[ay] = ara(y0, y, k); return yerles(E, kim); })) break; if (Math.hypot(D[ax] - x0, D[ay] - y0) < .015 || Math.hypot(x - D[ax], y - D[ay]) > d - .004) { oldu = true; break; } oldu = true; }
        var ox = D[ax], oy = D[ay]; if (Math.hypot(x - ox, y - oy) > .9 && dene(function (E) { E[ax] = x; E[ay] = y; return yerles(E, kim) && Math.hypot(E[ax] - x, E[ay] - y) < .4; })) { oldu = true; kaydir(kim, ox - D[ax], oy - D[ay]); } if (oldu) son(ax);
      }
      function dondur(kim, k, a) { var f = don(a) - D[k], i, n; f = (f % 360 + 540) % 360 - 180; n = Math.max(1, Math.ceil(Math.abs(f) / 6)); var bas = D[k]; for (i = 1; i <= n; i++) if (!dene(function (E) { E[k] = don(bas + f * i / n); return yerles(E, kim); })) break; son(k); }
      function inciKoy(n, x) {
        dene(function (E) { var q = E.inci, m = E.tek ? 1 : 3, s = [0, 1, 2].slice(0, m).sort(function (a, b) { return D.inci[a] - D.inci[b]; }), k = s.indexOf(n), j; q[n] = A.sinir(x, .75 + k * ARA, W - .75 - (m - 1 - k) * ARA); for (j = k + 1; j < m; j++) q[s[j]] = Math.max(q[s[j]], q[s[j - 1]] + ARA); for (j = k - 1; j >= 0; j--) q[s[j]] = Math.min(q[s[j]], q[s[j + 1]] - ARA); }); son('inci');
      }
      function sinKoy(n, y) { var j, s = D.sin.slice(); s[n] = A.sinir(y, (n + 1) * INCE, H - (3 - n) * INCE); for (j = n + 1; j < 3; j++) s[j] = Math.max(s[j], s[j - 1] + INCE); for (j = n - 1; j >= 0; j--) s[j] = Math.min(s[j], s[j + 1] - INCE); s.forEach(function (v, i) { T.koy('sin', v, i); }); son('sin'); }
      /* bir önceki kurulumun ışığı soluk kesik çizgi olarak durur: neyin değiştiği görülsün */
      function iz() { onceki = ''; if (!D.f) return; B.forEach(function (b) { b.n.forEach(function (n, i) { if (b.v[i] > .5) onceki += 'M' + s1(b.P[i][0] * 100) + ' ' + s1(b.P[i][1] * 100) + 'L' + s1(b.P[i + 1][0] * 100) + ' ' + s1(b.P[i + 1][1] * 100); }); }); }

      S.degis = function (k) {
        if (k === 'cam') iz();
        if (k === 'cam' && D.cam && !sigar(D, .035)) { var i, j, E, bul = false; for (i = 0; i < 40 && !bul; i++) for (j = 0; j < 8 && !bul; j++) { E = kopya(D); E.cx += Math.cos(j * PI / 4) * i * .3; E.cy += Math.sin(j * PI / 4) * i * .15; if (yerles(E, 'cam') && Math.abs(E.cy) < 9) { T.koy('cx', E.cx); T.koy('cy', E.cy); bul = sigar(D, .035); } } }
        if (D.f !== eskiF) { eskiF = D.f; onceki = ''; if (D.f) { L = A.az ? 1e9 : 0; sonT = 0; } }
      };
      S.hazir = function () { S.kip = 0; kay = {}; ucTut = false; ucH = 0; ucSec(); ucG = ucH; eskiF = D.f; onceki = ''; L = 1e9; };
      S.ciz = function () {
        var y = [0].concat(D.sin, [H]), i, d = '', es = '', E = gorunur(), a = D.fa * RAD; B = D.f ? isinlar(E, S.kip) : []; ucSec();
        ver(kes[0].r, { y: Y(UST - 9), height: Y(0) - Y(UST - 9) }); for (i = 0; i < 4; i++) { ver(kes[i + 1].r, { y: Y(y[i]), height: (y[i + 1] - y[i]) * G.s }); var q = kat.k[i]; if (q.m !== D.kat[i]) { q.m = D.kat[i]; q.g.textContent = ''; el('rect', { x: X(0), y: Y(0), width: W * G.s, height: H * G.s, fill: MADDE[q.m].r }, q.g); q.ic = el('g', {}, q.g); q.s = !q.m ? [] : [0, 1, 2, 3, 4].map(function (j) { return A.cizgi(q.ic, satir(q.m, X(0), X(W), DB() * (.33 + .56 * j), j + i, DB()), Math.max(1.6, DB() * .045), MADDE[q.m].d); }); kat.dug[i].yaz(MADDE[q.m].ad); ver(kat.dug[i].renk, { fill: MADDE[q.m].r }); } ver(q.ic, { transform: 'translate(0 ' + s1(Y(y[i])) + ')' }); q.s.forEach(function (e, j) { e.style.opacity = A.yumusak(((y[i + 1] - y[i]) * G.s / DB() - .33 - .56 * j - .13) / .08).toFixed(2); }); if (D.kat[i] !== (i ? D.kat[i - 1] : 0)) d += 'M' + X(0) + ' ' + Y(y[i]) + 'H' + X(W); else if (i) es += 'M' + X(0) + ' ' + Y(y[i]) + 'H' + X(W); } ver(kat.yuz, { d: d }); ver(kat.es, { d: es });
        /* bağ çizgileri: düğmeden katmana, sınırdan tutamağa */
        d = ''; for (i = 0; i < 4; i++) d += 'M' + (G.dx + G.dw) + ' ' + s1(kat.dug[i].y) + 'L' + X(0) + ' ' + s1(Y((y[i] + y[i + 1]) / 2)); tut.sin.forEach(function (t, n) { var x = X(W) + G.r + 10 + (n % 2) * (G.r * 2 + 6), yy = Y(D.sin[n]); d += 'M' + X(W) + ' ' + s1(yy) + 'H' + x; t.yer(x, yy); }); ver(kat.bag, { d: d });
        /* cam parça: çevresindeki maddeye benzedikçe görünmez olur */
        var c = camParca(E), yol = !c ? '' : c.K ? 'M' + c.K.map(function (p) { return s1(X(p[0])) + ' ' + s1(Y(p[1])); }).join('L') + 'Z' : 'M' + s1(X(c.x - c.r)) + ' ' + s1(Y(c.y)) + 'a' + s1(c.r * G.s) + ' ' + s1(c.r * G.s) + ' 0 1 0 ' + s1(2 * c.r * G.s) + ' 0a' + s1(c.r * G.s) + ' ' + s1(c.r * G.s) + ' 0 1 0 ' + s1(-2 * c.r * G.s) + ' 0Z';
        kat.cam.forEach(function (e, n) { ver(e, { d: yol }); e.style.opacity = Math.min(1, .16 + Math.abs((n ? MADDE[D.kat[n - 1]].n : 1) - CAM) * 2.3).toFixed(2); }); ver(kat.camB, { d: yol }); kat.camT.style.display = c ? '' : 'none'; tut.cam.g.style.display = c && c.K ? '' : 'none'; ucCiz(E);
        F.yer(X(E.fx), Y(E.fy), a + S.kip * RAD); F.yak(D.f); if (tut.fener) tut.fener.yer(X(E.fx - Math.cos(a + S.kip * RAD) * 1.42), Y(E.fy - Math.sin(a + S.kip * RAD) * 1.42));
        ist.forEach(function (q, n) { q.yer(X(D.inci[n]), Y(H)); if (q.t) ver(q.t, { transform: 'translate(' + s1(X(D.inci[n])) + ' ' + s1(Y(H)) + ')' }); });
        I.ciz(B, L); ver(kat.once, { d: onceki, transform: 'translate(' + s1(G.x) + ' ' + s1(G.y) + ') scale(' + G.s / 100 + ')', 'vector-effect': 'non-scaling-stroke' });
      };
      S.kare = function (dt) {
        if (kay.fener || kay.cam) { ['fener', 'cam'].forEach(function (k) { if (kay[k] && (kay[k].t += dt) >= .26) kay[k] = null; }); S.ciz(); }
        if (ucG !== ucH) { var f = ((ucH - ucG) % 360 + 540) % 360 - 180, m = 700 * dt; ucG = Math.abs(f) <= m ? ucH : ucG + (f > 0 ? m : -m); ucCiz(gorunur()); }
        if (L < 1e9) { sonT += dt; L = sonT * 11; var en = 0; B.forEach(function (b) { en = Math.max(en, b.sonT); }); if (L > en) L = 1e9; I.ciz(B, L); }             // yanınca ışık yol alır: elmasta gerçekten yavaşlar
        I.kare(dt); var v = D.f ? olc(D, B).inci : [0, 0, 0]; ist.forEach(function (q, n) { var y = ac[n] + (v[n] - ac[n]) * Math.min(1, dt * 7); if (Math.abs(v[n] - y) < .003) y = v[n]; if (y !== ac[n]) { ac[n] = y; q.ac(y); } });
      };
      return S;
    }
  }, { gorev: { soru: 'Feneri kıpırdatmadan ışık inciye nasıl değer?', kur: { kat: [0, 0, 1, 1], sin: [1.2, 2.4, 3.6], fx: 3.6, fy: -.6, fa: 38, inci: [6.4, 9.4, 15.4], tek: 1, cam: 0, cx: 12, cy: 1.4, ca: 20 }, kilit: ['fener', 'inci', 'isin'] } });

  /* ================= 9. Serap: yola yakın sıcak hava ışığı yukarı büker ================= */
  A.sahne('asfalt', function (kok) {
    var svg = resim(kok), V, Q, I, B, t = 0, L = 0, isi, uz, sicak = 0, is = Isler(), suren = false;
    function ciz() { ver(isi, { opacity: sicak }); var d = '', i, j, n = Math.ceil((Q.g1 - Q.g0) / Q.dal / .35); for (j = 0; j < 3; j++) for (i = 0; i <= n; i++) { var x = ara(Q.g0, Q.g1, i / n); d += (i ? 'L' : 'M') + s1(x) + ' ' + s1(Q.yol - Q.ara * (j + .8) + (A.az ? Math.sin(x / Q.dal) : Math.sin(x / Q.dal - t * 2.2 + j * 1.7)) * Q.ara * .22); } ver(isi, { d: d }); }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 420], [480, 370]); Q = V.dik ? { k: 52, s: 1.32, yol: 312, ara: 15, dal: 9, g0: 96, g1: 474, bx: 424, by: 60, bs: .6, aci: 29, h: 28, K: .3 } : { k: 150, s: 1.75, yol: 352, ara: 20, dal: 13, g0: 230, g1: 1236, bx: 560, by: 74, bs: 1, aci: 16, h: 40, K: .16 };
        var o = oda(svg, 0, 0, V.w, V.h, '#CFE6F8'), g = el('g', { transform: 'translate(' + Q.bx + ' ' + Q.by + ') scale(' + Q.bs + ')' }, o); el('path', { d: 'M-70 30Q-92 28-90 6-86-16-60-12-50-46-14-40 14-58 38-32 72-38 78-8 98 0 92 18 88 30 70 30Z', fill: '#fff', stroke: R.ink, 'stroke-width': 5, 'stroke-linejoin': 'round' }, g);
        el('rect', { x: -10, y: Q.yol, width: V.w + 20, height: 200, fill: '#5E6A85' }, o); A.cizgi(o, 'M-10 ' + Q.yol + 'H' + (V.w + 10), V.dik ? 4 : 5); A.cizgi(o, 'M' + (V.dik ? 10 : 30) + ' ' + (Q.yol + (V.h - Q.yol) / 2) + 'H' + V.w, V.dik ? 6 : 8, '#E9EEF6').setAttribute('stroke-dasharray', V.dik ? '34 32' : '70 60');
        isi = A.cizgi(o, '', V.dik ? 2.5 : 3.5, R.kirmizi); isi.setAttribute('stroke-opacity', .75);
        /* gözden geriye doğru izlenen ışık: havanın kırıcılığı yola yaklaştıkça azalır (gerçekte çok daha az), n(y) cos(eğim) hep aynı kalır */
        var E = [Q.k + 10.5 * Q.s, Q.yol - 100 * Q.s], a = Q.aci * RAD, x = E[0], y = E[1], P = [[x, y]], n = function (y) { return 1 - Q.K * Math.exp(-(Q.yol - y) / Q.h); }, dn = function (y) { return -Q.K / Q.h * Math.exp(-(Q.yol - y) / Q.h); }, i, dx = Math.cos(a), dy = Math.sin(a), T = 0;
        for (i = 0; i < 8000 && x < V.w + 30 && y > -30; i++) { var k = n(y), q = dn(y) / k; dx -= q * dy * dx * .5; dy += q * dx * dx * .5; var l = Math.hypot(dx, dy); dx /= l; dy /= l; x += dx * .5; y += dy * .5; if (i % 12 === 11) P.push([x, y]); } Q.enalt = 0; P.forEach(function (p) { if (p[1] > Q.enalt) { Q.enalt = p[1]; Q.altx = p[0]; } }); Q.son = P[P.length - 1]; P.reverse(); for (i = 1; i < P.length; i++) T += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
        B = [{ P: P, n: P.slice(1).map(function () { return 1; }), v: P.slice(1).map(function () { return 1; }), t0: 0, sonT: T, leke: false }]; var yx = E[0] + (Q.yol + 14 - E[1]) / Math.tan(a); Q.yx = yx; A.kirilma.serap = { P: P, n: n, Q: Q, yol: function () { return Math.min(1, L / T); }, isi: isi };
        el('ellipse', { cx: yx, cy: Q.yol + (V.dik ? 13 : 16), rx: V.dik ? 58 : 118, ry: V.dik ? 8 : 10, fill: '#CFE6F8', stroke: '#fff', 'stroke-width': V.dik ? 2 : 3 }, o);
        uz = noktali(o, MOR, V.dik ? 4 : 5.5); ver(uz, { d: 'M' + s1(E[0] + 22 * Q.s * .6) + ' ' + s1(E[1] + 22 * Q.s * .6 * Math.tan(a)) + 'L' + s1(yx) + ' ' + (Q.yol + 14), opacity: 0 }); I = Isik(o, { w: V.dik ? 3.5 : 5, p: V.dik ? 60 : 90, gun: true });
        el('g', { transform: 'translate(' + Q.k + ' ' + Q.yol + ') scale(' + Q.s + ')' }, o).innerHTML = A.cocuk({ ust: '#2A9D8F', agiz: 0 }); ciz();
      },
      git: function (k, canli) {
        if (k === 2 && canli && suren) { A.beklet(); return; } is.dur(); suren = false;       // ışık yoldayken gelen Devam onu kesmez, söz ışık göze varınca açılır
        if (k === 1 && canli) { suren = true; L = 0; ver(uz, { opacity: 0 }); is.yuru(2.8, function (q) { sicak = Math.min(1, q * 4); L = Math.max(0, q - .2) / .8 * B[0].sonT; I.ciz(B, L); }, function () { L = 1e9; I.ciz(B); is.yuru(.8, function (q) { ver(uz, { opacity: q }); }, function () { suren = false; A.goster(); }); }); return; } sicak = k ? 1 : 0; ciz(); L = k ? 1e9 : 0; ver(uz, { opacity: k ? 1 : 0 }); I.ciz(k ? B : [], L); },
      kare: function (dt) { if (!A.az) { t += dt; ciz(); } if (A.k) I.kare(dt); }
    };
  });

  $('#phet').onclick = function () { A.ac({ baslik: 'PhET: Işığın Bükülmesi', phet: 'https://phet.colorado.edu/sims/html/bending-light/latest/bending-light_tr.html' }); };
  A.basla({ dosya: '__AD__', yol: ['Giriş', 'Kavramlar', 'Deney', 'Tartışma'] });
})();

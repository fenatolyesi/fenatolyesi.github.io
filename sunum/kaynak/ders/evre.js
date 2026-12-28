/* Ay’ın evreleri: slaytların sahneleri. Yerleri ve sözleri ders/evre.html içinde.
   Açılar derecedir, kuzeyden bakınca saatin tersine artar. Güneş çok uzaktır: Işığı her yere aynı yönden gelir. Ay’ın görünen biçimi, ışığın küreye vuran yarısının bakan göze düşen izdüşümüdür (evreYolu).
   Gökyüzü penceresi (Gok): çocuğun ufkuna göre gerçek yer hesabı; açıları bozmayan (stereografik) izdüşüm, bu yüzden Ay’ın eğikliği de doğrudur. Renkler: sarı Güneş ve ışığı, turuncu tutulan şey. */
(function () {
  'use strict';
  var A = window.Sunum, R = A.renk, el = A.el, ver = A.ver, $ = A.$, PI = Math.PI, RAD = PI / 180, UZAY = '#1B2544', AYD = '#F7F2E4', LEKE = '#DCD6C5', KOYU = '#323E69', KLEKE = '#2B365D', IZ = '#5A6BA3', no = 0;
  var resim = function (kok) { return $('.resim svg', kok); };
  function ekle() { var s = {}; Array.prototype.forEach.call(arguments, function (o) { for (var k in o) s[k] = o[k]; }); return s; }
  function norm(a) { a %= 360; return a < 0 ? a + 360 : a; } function fark(a, b) { var d = norm(a - b); return d > 180 ? d - 360 : d; }
  function n2(v) { return v.toFixed(2); }
  function kar(a, b, k) { var s = '#', i; k = A.sinir(k, 0, 1); for (i = 1; i < 7; i += 2) s += ('0' + Math.round(parseInt(a.substr(i, 2), 16) * (1 - k) + parseInt(b.substr(i, 2), 16) * k).toString(16)).slice(-2); return s; }
  function basamak(L, h) { for (var i = 1; i < L.length; i++) if (h < L[i][0]) return kar(L[i - 1][1], L[i][1], (h - L[i - 1][0]) / (L[i][0] - L[i - 1][0])); return L[L.length - 1][1]; }
  /* baştan ve sondan yumuşak, ortada düzgün hızla akan zaman */
  function akis(k, e) { e = e || .15; var v = 1 / (1 - e); return k < e ? v * k * k / (2 * e) : k > 1 - e ? 1 - v * (1 - k) * (1 - k) / (2 * e) : v * (k - e / 2); }

  /* ---- ışık ve küre: Güneş +x yönündeyken, yarıçapı r olan kürenin aydınlık yarısından görünen yer. sz: ışığın geldiği yönün göze doğru payı (-1 arkadan, 1 göz tarafından) ---- */
  function evreYolu(r, sz) { sz = A.sinir(sz, -1, 1); return 'M0 ' + -r + 'A' + r + ' ' + r + ' 0 0 1 0 ' + r + 'A' + Math.max(1e-4, Math.abs(sz) * r).toFixed(4) + ' ' + r + ' 0 0 ' + (sz > 0 ? 1 : 0) + ' 0 ' + -r + 'Z'; }
  /* Ay’ın koyu düzlükleri: [boylam, enlem, yarıçap], gerçek yerlerine yakın. Kürenin üstünde durdukları için kenara doğru basılır */
  var DUZLUK = [[-18, 33, 17], [18, 27, 11], [30, 9, 13], [59, 17, 7.5], [51, -4, 10], [35, -15, 6], [4, 13, 6], [-52, 24, 14], [-57, 6, 13], [-40, -2, 12], [-38, 14, 10], [-22, -10, 10], [-16, -21, 9], [-39, -24, 7], [-14, 57, 6], [6, 57, 5], [26, 55, 5]];
  function duzlukler(ust) { DUZLUK.forEach(function (q) { var x = Math.cos(q[1] * RAD) * Math.sin(q[0] * RAD), y = -Math.sin(q[1] * RAD), d = Math.hypot(x, y), r = Math.sin(q[2] * RAD); el('ellipse', { rx: n2(r * Math.sqrt(1 - d * d)), ry: n2(r), transform: 'translate(' + x.toFixed(3) + ' ' + y.toFixed(3) + ') rotate(' + (Math.atan2(y, x) / RAD).toFixed(1) + ')' }, ust); }); }
  /* Ay (ya da top). D.ciz(x, y, r, sz, beta, kuzey): beta ışığın geldiği yön, kuzey Ay’ın kuzeyinin yukarıdan sapması; ikisi de ekranda saat yönünde derece. o.duz: üstünde leke yok */
  function Ay(ust, o) {
    o = o || {}; var k = 'evay' + (++no), g = el('g', {}, ust), yol = el('path', {}, el('clipPath', { id: k }, g)), koyu = el('circle', { r: .985, fill: o.koyu || KOYU }, g), kl = el('g', { fill: o.kleke || KLEKE }, g), ac = el('g', { 'clip-path': 'url(#' + k + ')' }, g), yuz = el('circle', { r: 1.02, fill: o.renk || AYD }, ac), al = el('g', { fill: o.leke || LEKE }, ac), D = { g: g, ac: ac, yol: yol };
    if (!o.duz) { duzlukler(kl); duzlukler(al); }
    D.ciz = function (x, y, r, sz, beta, kuzey) { ver(g, { transform: 'translate(' + n2(x) + ' ' + n2(y) + ') scale(' + n2(r) + ')' }); ver(yol, { d: evreYolu(1, sz), transform: 'rotate(' + n2(beta) + ')' }); if (!o.duz) [kl, al].forEach(function (q) { ver(q, { transform: 'rotate(' + n2(kuzey || 0) + ')' }); }); };
    /* Dünya’dan, kuzey yukarıdayken: a Ay’ın Güneş’ten açısı (0 yeni ay, 90 ilk dördün, 180 dolunay) */
    D.evre = function (x, y, r, a) { D.ciz(x, y, r, -Math.cos(a * RAD), Math.sin(a * RAD) >= 0 ? 0 : 180, 0); };
    D.renk = function (k2, l2, a2, d2) { ver(koyu, { fill: k2 }); ver(kl, { fill: l2 }); ver(yuz, { fill: a2 }); ver(al, { fill: d2 }); };
    return D;
  }

  /* ---- Dünya: karalar gerçek yerlerinde (boylam, enlem), küreye izdüşürülür ---- */
  var KARA = [
    [-168, 66, -156, 71, -130, 70, -115, 68, -95, 69, -84, 69, -82, 64, -94, 60, -92, 57, -82, 55, -79, 52, -78, 58, -77, 62, -70, 61, -65, 59, -61, 55, -56, 52, -60, 47, -66, 44, -70, 42, -75, 38, -76, 35, -81, 31, -80, 26, -83, 29, -90, 29, -97, 27, -97, 21, -94, 18, -90, 21, -87, 21, -88, 16, -83, 14, -82, 9, -79, 9, -82, 7, -87, 12, -95, 15, -105, 20, -109, 25, -112, 30, -114, 30, -110, 23, -116, 30, -119, 34, -124, 41, -124, 48, -130, 54, -138, 59, -150, 60, -158, 57, -164, 55, -160, 59, -165, 62],
    [-79, 8, -72, 12, -62, 10, -51, 4, -44, -2, -35, -6, -38, -13, -41, -22, -48, -27, -53, -34, -58, -36, -62, -39, -65, -43, -66, -48, -69, -53, -74, -51, -73, -42, -71, -30, -70, -18, -76, -14, -81, -6, -80, 0, -77, 4],
    [-17, 15, -17, 21, -10, 30, -6, 35, 10, 37, 11, 33, 20, 31, 25, 32, 33, 31, 35, 27, 39, 16, 43, 12, 51, 12, 49, 7, 42, -1, 40, -5, 40, -15, 35, -20, 35, -25, 32, -29, 27, -34, 19, -35, 15, -27, 12, -17, 13, -8, 9, -1, 9, 4, 4, 6, -5, 5, -9, 5, -13, 9],
    [-9, 37, -9, 43, -2, 44, -4, 48, 2, 51, 8, 54, 9, 57, 12, 54, 20, 55, 23, 59, 29, 60, 22, 61, 25, 65, 21, 65, 17, 61, 16, 57, 12, 56, 10, 59, 6, 58, 5, 62, 13, 67, 20, 70, 28, 71, 41, 67, 45, 67, 55, 69, 68, 69, 73, 73, 82, 74, 104, 78, 113, 74, 130, 71, 142, 73, 160, 70, 179, 69, 190, 66, 180, 63, 170, 60, 163, 58, 158, 51, 155, 57, 162, 62, 155, 59, 142, 59, 136, 54, 141, 51, 137, 45, 130, 42, 128, 39, 129, 35, 126, 35, 125, 39, 118, 39, 122, 37, 119, 34, 121, 29, 116, 23, 109, 21, 106, 19, 109, 12, 105, 9, 101, 13, 100, 8, 104, 1, 100, 4, 98, 9, 97, 16, 91, 22, 87, 21, 80, 15, 79, 9, 77, 8, 73, 17, 71, 21, 66, 25, 57, 26, 51, 29, 49, 29, 52, 24, 57, 25, 59, 22, 54, 17, 44, 13, 39, 21, 35, 28, 36, 36, 30, 36, 27, 37, 27, 40, 23, 40, 23, 37, 20, 41, 13, 46, 18, 40, 16, 38, 11, 43, 8, 44, 3, 43, 0, 39, -5, 36],
    [114, -22, 115, -34, 124, -33, 132, -32, 138, -35, 146, -39, 151, -36, 153, -27, 146, -19, 143, -11, 140, -17, 136, -12, 130, -13, 122, -18], [-5, 50, 1, 51, 0, 54, -3, 58, -6, 57, -4, 54], [130, 32, 137, 34, 141, 37, 145, 43, 141, 45, 139, 39, 133, 35], [109, 1, 114, -4, 118, 1, 117, 7], [95, 5, 101, 1, 106, -6, 100, -1], [131, -1, 141, -3, 150, -10, 140, -8], [44, -17, 50, -15, 47, -25, 44, -23], [172, -34, 178, -38, 169, -47, 171, -41], [-24, 65, -17, 66.5, -14, 65, -19, 63]
  ], BUZ = [[-45, 60, -53, 66, -56, 71, -68, 76, -60, 82, -35, 83.5, -19, 80, -22, 71, -33, 68, -41, 64], [0, 86, 60, 84, 120, 85, 180, 83, 240, 84, 300, 86]], SU = [[28, 42, 31, 46.5, 38, 47, 42, 42, 35, 42], [48, 41, 50, 46.5, 54, 46, 53, 37, 50, 37]], GUNEY = []; for (var gi = 0; gi < 24; gi++) GUNEY.push(gi * 15, -70 - 4 * Math.sin(gi * 2.4) + (gi > 18 && gi < 22 ? 5 : 0)); BUZ.push(GUNEY);
  function sikla(L) {                                             // köşeleri bir kez yuvarlat, uzun kenarları böl
    var p = [], q = [], i, j, n; for (i = 0; i < L.length; i += 2) p.push([L[i], L[i + 1]]); n = p.length;
    for (i = 0; i < n; i++) { var a = p[i], b = p[(i + 1) % n], d = b[0] - a[0]; if (d < -180) d += 360; q.push([a[0] + d * .22, a[1] + (b[1] - a[1]) * .22], [a[0] + d * .78, a[1] + (b[1] - a[1]) * .78]); }
    p = []; n = q.length; for (i = 0; i < n; i++) { a = q[i]; b = q[(i + 1) % n]; d = b[0] - a[0]; if (d < -180) d += 360; if (d > 180) d -= 360; var m = Math.max(1, Math.ceil((Math.abs(d) * Math.cos(a[1] * RAD) + Math.abs(b[1] - a[1])) / 9)); for (j = 0; j < m; j++) p.push([a[0] + d * j / m, a[1] + (b[1] - a[1]) * j / m]); } return p;
  }
  KARA = KARA.map(sikla); BUZ = BUZ.map(sikla); SU = SU.map(sikla);
  function harita(L, boy, en) {                                   // (boy, en) enlem ve boylamı ortada; arkada kalan noktalar kenara çekilir
    var d = '', se = Math.sin(en * RAD), ce = Math.cos(en * RAD); L.forEach(function (P) {
      var s = '', on = false; P.forEach(function (p, i) { var f = p[1] * RAD, l = (p[0] - boy) * RAD, cf = Math.cos(f), x = cf * Math.sin(l), y = ce * Math.sin(f) - se * cf * Math.cos(l), z = se * Math.sin(f) + ce * cf * Math.cos(l); if (z < 0) { var h = Math.hypot(x, y) || 1; x /= h; y /= h; } else on = true; s += (i ? 'L' : 'M') + x.toFixed(3) + ' ' + (-y).toFixed(3); }); if (on) d += s + 'Z';
    }); return d;
  }
  /* D.ciz(x, y, r, boy, sz, beta, en): gece yarısı koyulaşır; en: bakan gözün enlemi. ustten: hep kuzey kutbundan bakış, boy: ekranda sağa düşen boylam */
  function Dunya(ust, ustten) {
    var g = el('g', {}, ust); el('circle', { r: 1, fill: '#8FB8EC' }, g); var don = el('g', {}, g), kara = el('path', { fill: '#8CCB9B' }, don), su = el('path', { fill: '#8FB8EC' }, don), buz = el('path', { fill: '#F7F9FC' }, don), gece = el('path', { fill: '#1B2544', opacity: .66 }, g), son = null, D = { g: g, gece: gece };
    function yaz(boy, en) { ver(kara, { d: harita(KARA, boy, en) }); ver(su, { d: harita(SU, boy, en) }); ver(buz, { d: harita(BUZ, boy, en) }); } if (ustten) yaz(-90, 90);
    D.ciz = function (x, y, r, boy, sz, beta, en) { ver(g, { transform: 'translate(' + n2(x) + ' ' + n2(y) + ') scale(' + n2(r) + ')' }); if (en === undefined) en = 12; if (ustten) ver(don, { transform: 'rotate(' + n2(boy) + ')' }); else if (son === null || Math.abs(boy - son[0]) > .4 || Math.abs(en - son[1]) > .4) { son = [boy, en]; yaz(boy, en); } ver(gece, { d: evreYolu(1.01, -sz), transform: 'rotate(' + n2(beta + 180) + ')' }); };
    return D;
  }

  /* ---- küçük parçalar ---- */
  function kirp(ust, x, y, w, h, rx) { var k = 'evk' + (++no); el('rect', { x: x, y: y, width: w, height: h, rx: rx || 0 }, el('clipPath', { id: k }, ust)); return el('g', { 'clip-path': 'url(#' + k + ')' }, ust); }
  function yildizlar(g, x, y, w, h, n, bos) { var s = 11 + Math.round(w), d = ['', ''], i = 0, dene = 0, r = function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; while (i < n && dene++ < 800) { var a = x + 8 + r() * (w - 16), b = y + 8 + r() * (h - 16); if ((bos || []).some(function (q) { return Math.hypot(a - q[0], b - q[1]) < q[2]; })) continue; d[i % 3 ? 0 : 1] += 'M' + a.toFixed(1) + ' ' + b.toFixed(1) + 'h0'; i++; } d.forEach(function (p, k) { el('path', { d: p, stroke: '#fff', 'stroke-width': k ? 4 : 2.8, 'stroke-linecap': 'round', opacity: k ? .6 : .4, fill: 'none' }, g); }); }
  function gunesDisk(ust, x, y, r) { return el('circle', { cx: x, cy: y, r: r, fill: R.sari }, ust); }
  /* yan yana gelen ışık: uzunluğu L olan ince oklar, (x, y) başlangıç, sola doğru */
  function isinlar(ust, L2, L, w) { var d = ''; L2.forEach(function (p) { d += 'M' + p[0] + ' ' + p[1] + 'h' + -L + 'm' + w * 2.6 + ' ' + -w * 2.2 + 'l' + -w * 2.6 + ' ' + w * 2.2 + ' ' + w * 2.6 + ' ' + w * 2.2; }); return A.cizgi(ust, d, w, R.sari); }
  function beyaz(ust, x, y, m, b, yer) { return A.yazi(ust, x, y, m, { b: b, k: 700, renk: '#fff', yer: yer }); }

  /* ---- Uzay: kuzeyden, yukarıdan bakış. Her cismin Güneş’e bakan yarısı aydınlıktır.
     o: x, y (Dünya’nın ortası), yol, ay (Ay’ın yolunun ve kendisinin yarıçapı), dunya, cocuk (çocuğun boyu; 0: çocuk yok), gu, gr (Güneş’in uzaklığı ve yarıçapı), isin: [[x, y]...] Güneş sağdayken, isinL; yol2: ikinci Ay’ın yolu ---- */
  function Uzay(ust, o) {
    var U = { o: o }, gunes = el('g', {}, ust), isin = el('g', {}, ust), yollar = el('g', { fill: 'none', stroke: IZ, 'stroke-width': o.ince ? 1.8 : 3 }, ust), bak = el('path', { fill: 'none', stroke: '#fff', opacity: .65, 'stroke-width': o.ince ? 2 : 3, 'stroke-linecap': 'round', 'stroke-dasharray': o.ince ? '.1 6' : '.1 10' }, ust), y2; U.kat = el('g', {}, ust);
    if (o.gr) { U.gunes = gunesDisk(gunes, 0, 0, o.gr); if (o.isin) isinlar(isin, o.isin, o.isinL, o.ince ? 2.2 : 3.4); }
    el('circle', { cx: o.x, cy: o.y, r: o.yol }, yollar); if (o.yol2) y2 = el('circle', { cx: o.x, cy: o.y, r: o.yol2 }, yollar);
    var d = Dunya(ust, true), kisi = o.cocuk ? el('g', {}, ust) : null, ay2 = o.yol2 ? Ay(ust, { duz: true, renk: '#EBC9A6' }) : null, ay = Ay(ust, { duz: true });
    if (kisi) el('g', { transform: 'scale(' + (o.cocuk / 120).toFixed(3) + ')' }, kisi).innerHTML = A.cocuk({ ust: '#7259B8', el: [[-17, -50], [17, -50]] });
    U.yer = function (a, r) { return { x: o.x + r * Math.cos(a * RAD), y: o.y - r * Math.sin(a * RAD) }; };
    /* s: g Güneş’in, ay, ay2 Ay’ların, c çocuğun yönü; boy: çocuğun boylamı; o2: ikinci Ay’ın görünürlüğü, r2: yarıçapı */
    U.ciz = function (s) {
      var p = U.yer(s.ay, o.yol), gp; if (o.gr) { gp = U.yer(s.g, o.gu); ver(U.gunes, { cx: n2(gp.x), cy: n2(gp.y) }); ver(isin, { transform: 'rotate(' + n2(-s.g) + ' ' + o.x + ' ' + o.y + ')' }); }
      ay.ciz(p.x, p.y, o.ay, 0, -s.g, 0); d.ciz(o.x, o.y, o.dunya, (s.boy === undefined ? 35 : s.boy) - (s.c || 0), 0, -s.g);
      if (kisi) { var q = U.yer(s.c, o.dunya - .5), b = ''; ver(kisi, { transform: 'translate(' + n2(q.x) + ' ' + n2(q.y) + ') rotate(' + n2(90 - s.c) + ')' }); q = U.yer(s.c, o.dunya + o.cocuk * .92); [[s.ay, o.yol, o.ay, 1], [s.ay2, o.yol2, s.r2, s.o2]].forEach(function (k) { if (!k[1] || !(k[3] > .5) || Math.abs(fark(k[0], s.c)) >= 90) return; var m = U.yer(k[0], k[1]), dx = m.x - q.x, dy = m.y - q.y, L = Math.hypot(dx, dy), a = o.cocuk * .16, e = L - k[2] - 4; if (e > a + 4) b += 'M' + n2(q.x + dx / L * a) + ' ' + n2(q.y + dy / L * a) + 'L' + n2(q.x + dx / L * e) + ' ' + n2(q.y + dy / L * e); }); ver(bak, { d: b }); }
      if (ay2) { ver(y2, { opacity: s.o2 }); ay2.g.style.display = s.o2 > .01 ? '' : 'none'; p = U.yer(s.ay2, o.yol2); ay2.ciz(p.x, p.y, Math.max(.1, s.r2 * s.o2), 0, -s.g, 0); }
    };
    return U;
  }

  /* ---- Gök: çocuğun gördüğü yer. Ülkenin enlemi gerçek; Güneş ile Ay gök eşleğinde durur. Pencerenin ortası güney (güney yarımkürede kuzey) ufku ---- */
  var ULKE = [{ ad: 'Türkiye', en: 39, boy: 35 }, { ad: 'Kenya', en: 0, boy: 37 }, { ad: 'Avustralya', en: -33, boy: 150 }];
  var GOKR = [[-16, UZAY], [-7, '#3A4880'], [-1, '#7C8CC6'], [7, '#93C1EF']];
  function yon(en, H) { var c = Math.cos(H * RAD), f = Math.abs(en) * RAD, s = en < 0 ? -1 : 1; return [s * Math.sin(H * RAD), Math.cos(f) * c, Math.sin(f) * c]; }           // [ekranda sağ, yukarı, karşı]
  function yukseklik(en, H) { return Math.asin(A.sinir(yon(en, H)[1], -1, 1)) / RAD; }
  function duz(v) { var k = 1 + v[2]; return [v[0] / k, v[1] / k]; }
  /* M noktasından T’ye doğru gökte gidilen yönün ekrandaki açısı (saat yönünde, sağdan) */
  function yonAci(M, T) { var d = M[0] * T[0] + M[1] * T[1] + M[2] * T[2], t = [0, 1, 2].map(function (i) { return T[i] - d * M[i]; }), L = Math.hypot(t[0], t[1], t[2]); if (L < 1e-6) return null; var a = duz(M), b = duz([0, 1, 2].map(function (i) { return M[i] + t[i] / L * 1e-4; })); return Math.atan2(-(b[1] - a[1]), b[0] - a[0]) / RAD; }
  function gokYeri(en, c, g, a) {                                 // Ay’ın gökteki yeri ve görünüşü: c çocuğun, g Güneş’in, a Ay’ın yönü
    var M = yon(en, c - a), S = yon(en, c - g), P = duz(M), s = en < 0 ? -1 : 1, N = [0, Math.sin(en * RAD), -s * Math.cos(en * RAD)], b = yonAci(M, S), k = yonAci(M, N);
    if (b === null) { b = yonAci(M, yon(en, c - g + 1)); if (b === null) b = 0; }
    var e = Math.abs(fark(a, g)), Q = duz(S), w = e < .5 ? 0 : A.yumusak((75 - e) / 45) * fark(Math.atan2(P[1] - Q[1], Q[0] - P[0]) / RAD, b);       // hilal: pencerede çizilen Güneş’e tam bakar; yoksa geniş göğü tek resme sığdırmak onu yükseldikçe eğik gösterirdi
    return { x: P[0], y: P[1], v: M, sz: -Math.cos((a - g) * RAD), beta: b + w, kuzey: k + 90 + w, yuk: Math.asin(A.sinir(M[1], -1, 1)) / RAD };
  }
  var YILDIZ = (function () { var s = 77, r = function () { s = (s * 16807) % 2147483647; return s / 2147483647; }, L = []; for (var i = 0; i < 90; i++) { var z = -1 + 2 * r(), a = r() * 2 * PI, q = Math.sqrt(1 - z * z); L.push([q * Math.cos(a), q * Math.sin(a), z, i % 4 ? 0 : 1]); } return L; })();
  function saatAdi(H) { return Math.abs(H) <= 12 ? 'öğle' : H > 0 ? H < 72 ? 'öğleden sonra' : H < 112 ? 'akşam' : H < 165 ? 'gece' : 'gece yarısı' : H > -60 ? 'öğleden önce' : H > -98 ? 'sabah' : H > -135 ? 'sabaha karşı' : H > -165 ? 'gece' : 'gece yarısı'; }

  function manzara(uz, g, cam, i, x, y, u, w, r) {                // uz: uzak tepeler, g: yakındakiler; (x, y) ufkun ortası, u ölçek, w pencerenin yarı eni, r doğu ile batının ortadan uzaklığı: Ay ufka orada yaklaşır, önü boş durur
    function yer(X, d, k) { return el('path', { d: d, transform: 'translate(' + (x + X) + ' ' + y + ') scale(' + u + ')' }, k || g); } function cizgi(X, d, k) { ver(yer(X, d), { fill: 'none', 'stroke-width': k, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }); }
    function pen(X, a, b, q, r) { el('rect', { x: a, y: b, width: q, height: r, rx: 1, transform: 'translate(' + (x + X) + ' ' + y + ') scale(' + u + ')' }, cam); }
    if (i === 0) {
      yer(0, 'M' + -w / u + ' 9V-2Q' + -w * .74 / u + '-7 ' + -w * .5 / u + '-14T' + -w * .1 / u + ' 4ZM' + w * .16 / u + ' 4Q' + w * .42 / u + '-28 ' + w * .66 / u + '-12T' + w / u + '-2V9Z', uz);
      var a = -r * .25; yer(a, 'M-34 14V-26H34V14ZM-42-24 0-54 42-24ZM16-60H26V-34L16-42Z'); pen(a, -20, -14, 13, 14); pen(a, 8, -14, 13, 14); [[-66, 58], [-82, 74], [-99, 52]].forEach(function (k) { yer(a, 'M' + (k[0] - 8) + ' 8Q' + (k[0] - 11) + ' ' + -k[1] * .55 + ' ' + k[0] + ' ' + -k[1] + 'Q' + (k[0] + 11) + ' ' + -k[1] * .55 + ' ' + (k[0] + 8) + ' 8Z'); });
    } else if (i === 1) {
      var b = -r * .5, z = r * .5; yer(b, 'M-6 14Q-2-14-10-34L-4-36Q0-26 3-34L9-32Q2-12 7 14ZM-62-34Q-54-48-24-48 0-60 30-50 60-50 62-36 30-40 0-38T-62-34Z');
      yer(z, 'M-24-34Q-22-44 0-43L12-46 21-86 27-84 23-40Q20-30 12-27L-16-25Q-24-26-24-34ZM19-88 22-96 25-89 40-83Q42-77 34-78L22-79Z'); cizgi(z, 'M-20-30-21 12M-13-28-12 12M11-30 11 12M18-32 20 12M-24-38-30-20', 4.6);
    } else {
      var c = -r * .42, e = r * .45; yer(c, 'M-104 10-92-24Q-84-37-58-35L-14-39Q30-41 62-34 82-32 90-16L104 10Z', uz);
      yer(e, 'M-20 8Q-26-14-10-32-2-44 4-56L2-70 8-62 13-72 15-60Q26-58 30-51 28-46 18-47 14-40 16-30 18-18 8-6L12 4 22 8Z'); cizgi(e, 'M-14-8Q-26 10-56 6M12-34 23-28 25-22', 6);
    }
  }
  /* pencere: o: x, y, w, h, b (yazı boyu), kose, ulke, cer (çerçevenin kalınlığı). P.ciz({ c, g, ay: [{ a, b, o }] }): b boy çarpanı, o görünürlük */
  function Gok(ust, o) {
    var P = {}, g = kirp(ust, o.x, o.y, o.w, o.h, o.kose), gok = el('rect', { x: o.x, y: o.y, width: o.w, height: o.h }, g), kiz = 'evt' + (++no), t = el('linearGradient', { id: kiz, x1: 0, y1: 0, x2: 0, y2: 1 }, el('defs', {}, g)), zh = A.sinir(o.h * .19, o.b * 1.9, 84), ufuk = o.y + o.h - zh, cx = o.x + o.w / 2, U, r, rm = A.sinir(o.h * .088, 15, 36), i = -1;
    [[0, 0], [1, 1]].forEach(function (q) { el('stop', { offset: q[0], 'stop-color': '#FFB27A', 'stop-opacity': q[1] }, t); }); var yil = [0, 1].map(function (k) { return el('path', { stroke: '#fff', fill: 'none', 'stroke-linecap': 'round', 'stroke-width': (k ? 1.5 : 1) * (o.h < 260 ? 1.9 : 2.8) }, g); }), kizil = el('rect', { x: o.x, y: ufuk - o.h * .42, width: o.w, height: o.h * .42 + 2, fill: 'url(#' + kiz + ')' }, g);
    var aylar = el('g', {}, g), ay = [Ay(aylar), Ay(aylar, { renk: '#EBC9A6', leke: '#D3AE88' })], gunes = gunesDisk(g, 0, 0, rm), sekil = el('g', { 'stroke-width': 0 }, g), yer = el('rect', { x: o.x, y: ufuk, width: o.w, height: zh }, g), on = el('g', { 'stroke-width': 0 }, g), cam = el('g', {}, g), yz = [0, 1, 2].map(function () { return beyaz(g, 0, ufuk + zh / 2 + o.b * .36, '', o.b); });
    aylar.insertBefore(ay[1].g, null); g.insertBefore(kizil, gunes);          // alacakaranlığın rengi havadadır, Ay’ın önünde kalır
    var hap = el('g', {}, g), hw = o.b * 7.7, hh = o.b * 1.62, hx = o.x + o.b * .55, hy = o.y + o.b * .55; var hk = el('rect', { x: hx, y: hy, width: hw, height: hh, rx: hh / 2, fill: UZAY, opacity: .5 }, hap), hs = beyaz(hap, hx + o.b * .7, hy + hh * .69, '', o.b, 'start'); if (o.sade) hap.style.display = 'none';
    P.g = g; P.ay = ay; P.gunes = gunes; P.rm = rm; P.ufuk = ufuk; if (o.cer) el('rect', { x: o.x, y: o.y, width: o.w, height: o.h, rx: o.kose, fill: 'none', stroke: '#F7F9FC', 'stroke-width': o.cer }, ust);
    P.ulke = function (n) {
      i = n; U = ULKE[n]; var f = Math.abs(U.en) * RAD, k = Math.cos(f) / (1 + Math.sin(f)); r = Math.min(o.w / 2 - rm * .7, (ufuk - o.y - rm - 8) / k); sekil.textContent = on.textContent = cam.textContent = ''; manzara(sekil, on, cam, n, cx, ufuk + zh * .06, A.sinir(Math.min(o.h / 400, r / 340), .5, 1.05), o.w / 2, r);
      ['doğu', 'güney', 'batı'].forEach(function (m, j) { if (U.en < 0) m = ['batı', 'kuzey', 'doğu'][j]; ver(yz[j], { x: cx + (j - 1) * Math.min(r, o.w / 2 - o.b * 2.1) }); yz[j].textContent = m; });
    };
    P.ciz = function (s) {
      var h = yukseklik(U.en, s.c - s.g), L = A.sinir((h + 7) / 13, 0, 1), renk = basamak(GOKR, h), G = yon(U.en, s.c - s.g), q = duz(G); P.renk = renk; ver(gok, { fill: renk }); ver(yer, { fill: kar('#2A3763', '#4F9468', L) }); ver(sekil, { fill: kar('#232E56', '#78B58E', L) }); ver(on, { fill: kar('#3D4C80', '#34734E', L), stroke: kar('#3D4C80', '#34734E', L) }); ver(cam, { fill: kar(R.sari, '#CFE4F9', A.sinir((h + 4) / 8, 0, 1)) }); ver(kizil, { opacity: (.8 * Math.exp(-Math.pow((h + 1) / 6.5, 2))).toFixed(3) });
      gunes.style.display = G[1] > -.3 ? '' : 'none'; ver(gunes, { cx: n2(cx + q[0] * r), cy: n2(ufuk - q[1] * r) }); var y = A.sinir((-h - 6) / 9, 0, 1), d = ['', ''];
      if (y > 0) { var W = (s.c * RAD), e = U.en * RAD, sg = U.en < 0 ? -1 : 1, ce = Math.cos(e), se = Math.sin(e); YILDIZ.forEach(function (z) { var bw = z[1] * Math.cos(W) + z[0] * Math.sin(W), m = z[0] * Math.cos(W) - z[1] * Math.sin(W), up = ce * m + se * z[2], gn = se * m - ce * z[2], v = [sg * bw, up, sg * gn]; if (up < .02 || v[2] < -.55) return; var p = duz(v), X = cx + p[0] * r, Y = ufuk - p[1] * r; if (X < o.x || X > o.x + o.w || Y < o.y) return; d[z[3]] += 'M' + X.toFixed(1) + ' ' + Y.toFixed(1) + 'h0'; }); } yil.forEach(function (p, j) { ver(p, { d: d[j], opacity: (y * (j ? .85 : .55)).toFixed(2) }); });
      ay.forEach(function (D, j) { var k = s.ay[j]; if (!k || k.o < .02) { D.g.style.display = 'none'; return; } var p = gokYeri(U.en, s.c, s.g, k.a); D.g.style.display = p.v[1] > -.3 ? '' : 'none'; var kk = A.sinir((h + 16) / 9, 0, 1); D.renk(kar(KOYU, renk, kk), kar(KLEKE, renk, kk), kar(j ? '#F0CFAC' : AYD, '#FFFFFF', L * .8), kar(j ? '#D6B28D' : LEKE, j ? '#EAD9CC' : '#D3E0EE', L)); D.ciz(cx + p.x * r, ufuk - p.y * r, rm * (k.b || 1) * k.o, p.sz, p.beta, p.kuzey); });
      var m = saatAdi(fark(s.c, s.g)); if (hs.textContent !== m) { hs.textContent = m; ver(hk, { width: o.b * (1.4 + m.length * .555) }); } ver(hk, { opacity: (.5 * L).toFixed(2) });
    };
    P.ulke(o.ulke || 0); return P;
  }

  /* ---- 1. Kapak: Ay bir ay boyunca değişir (hızlandırılmış) ---- */
  function tepeler(svg, V, y, k) { el('path', { d: 'M-900 ' + (V.h + 700) + 'V' + (y + 30 * k) + 'Q' + V.w * .1 + ' ' + (y - 60 * k) + ' ' + V.w * .42 + ' ' + (y + 10 * k) + 'T' + V.w * .95 + ' ' + (y - 6 * k) + 'T' + (V.w + 900) + ' ' + (y + 20 * k) + 'V' + (V.h + 700) + 'Z', fill: '#2A3763' }, svg); }
  function evcik(ust, x, y, k) { var g = el('g', { transform: 'translate(' + x + ' ' + y + ') scale(' + k + ')' }, ust); el('path', { d: 'M-34 14V-28H34V14ZM-44-25 0-58 44-25ZM16-66H27V-36L16-44Z', fill: '#4A5990' }, g); el('path', { d: 'M-21-15H-7V0H-21ZM8-15H22V0H8Z', fill: R.sari }, g); }
  A.sahne('kapak', function (kok) {
    var svg = resim(kok), V, ay, a = 52;
    function ciz() { if (V) ay.evre(V.dik ? 330 : 1010, V.dik ? 96 : 262, V.dik ? 74 : 146, a); }
    return {
      boy: function () {
        V = A.tuval(svg, [1366, 768], [480, 420]); var d = V.dik, kisi; yildizlar(svg, d ? -20 : -500, d ? -60 : -150, d ? 520 : 2366, d ? 330 : 720, d ? 22 : 60, d ? [[330, 96, 100]] : [[1010, 262, 200], [260, 190, 330], [500, 120, 200]]); ay = Ay(svg); tepeler(svg, V, d ? 292 : 640, d ? .5 : 1); evcik(svg, d ? 92 : 210, d ? 276 : 606, d ? .62 : 1.1);
        kisi = el('g', { transform: d ? 'translate(200 294) scale(.62)' : 'translate(706 650) scale(1.12)' }, svg); kisi.innerHTML = A.cocuk({ ust: '#7259B8', alt: '#7D8FC4', kal: [0, -53], om: [-3, -85], el: [[-14, -43], [29, -117]] }); ciz();
      },
      git: function () { ciz(); }, kare: function (dt) { if (A.az) return; a = norm(a + dt * 11); ciz(); }
    };
  });

  /* ---- 11. Kapanış: her akşam aynı saatte Ay’ın yeri ve biçimi (gerçek yer hesabı); geceler sırayla eklenir ---- */
  A.sahne('kapanis', function (kok) {
    var svg = resim(kok), V, L = [], t = 0, C = 98;
    function ciz() { L.forEach(function (q, i) { var o = A.yumusak((t - i * .75) / .8) * (1 - A.yumusak((t - 15) / 1.2)); q.g.style.opacity = o; q.ciz(q.X, q.Y, V.r * (.7 + .3 * o), q.p.sz, q.p.beta, q.p.kuzey); }); }
    return {
      boy: function () {
        V = A.tuval(svg, [1366, 560], [480, 330]); var d = V.dik, y = d ? 262 : 448, s = d ? 214 : 610; V.r = d ? 17 : 36; yildizlar(svg, d ? -20 : -500, d ? 20 : 30, d ? 520 : 2366, d ? 200 : 380, d ? 16 : 44, []); L = [];
        for (var i = 0; i < 8; i++) { var D = Ay(svg), p = gokYeri(39, C, 0, 22 + i * 22.4); D.p = p; D.X = V.w / 2 + p.x * s; D.Y = y - p.y * s; L.push(D); } tepeler(svg, V, y + (d ? 8 : 14), d ? .4 : .8); evcik(svg, d ? 104 : 300, y + (d ? 0 : -8), d ? .5 : .95); t = A.az ? 9 : 0; ciz();
      },
      git: function () { t = A.az ? 9 : 0; if (V) ciz(); }, kare: function (dt) { if (A.az) return; t += dt; if (t > 17) t = 0; ciz(); }
    };
  });

  /* ---- 2. Tahmin: Ay’ın yoluna dokunulur; Ay bir tur atar, küçük resimde Dünya’dan görünüşü ---- */
  A.sahne('isinma', function (kok) {
    var svg = resim(kok), V, Q, U, kat, damga, bak, soru, ad, a = 60, BAS = 60, SON = 540, T = A.tahmin(svg, { bas: 0, son: .999, uzak: 90, get r() { return A.dik() ? 17 : 21; }, get yak() { return A.dik() ? 15 : 18; }, yer: function (k) { var t = -k * 2 * PI; return { x: Q.x + Q.yol * Math.cos(t), y: Q.y + Q.yol * Math.sin(t), a: t + itme(k) }; } });
    /* yakın iki işaretin numaraları ve küçük Ay’ları birbirini örtmesin: aralarında gerek derece açılana kadar birbirinden uzaklaşırlar */
    function arala(k, gerek) { var s = 0; T.isaret.forEach(function (q) { var d = fark(q.k * 360, k * 360), b = gerek - Math.abs(d); if (d && b > 0) s += (d > 0 ? -b : b) / 2; }); return s; }
    function itme(k) { var r = A.dik() ? 17 : 21, u = Q.yol + r * 1.9; return -arala(k, (2 * r + 5) / u / RAD) * RAD * u / (r * 1.9); }
    function ciz() {
      U.ciz({ g: 0, ay: a }); var acik = !!A.k; soru.style.display = acik ? 'none' : ''; bak.g.style.display = acik ? '' : 'none'; if (acik) bak.evre(Q.bx, Q.by, Q.br, a); damga.textContent = '';
      if (acik) T.isaret.forEach(function (q) { var m = q.k * 360, w = m < BAS ? m + 360 : m, o = A.yumusak((a - w) / 14); if (o <= 0) return; var p = U.yer(m + arala(q.k, (Q.ay * 1.84 + 2) / (Q.yol * .63) / RAD), Q.yol * .63); Ay(damga, { duz: true }).evre(p.x, p.y, Q.ay * .92 * o, m); });
    }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 344], [480, 430]); Q = V.dik ? { x: 214, y: 286, yol: 84, ay: 12, dunya: 25, bx: 88, by: 82, br: 60 } : { x: 640, y: 172, yol: 108, ay: 15, dunya: 31, bx: 158, by: 144, br: 100 };
        var g = kirp(svg, 0, 0, V.w, V.h, 14), d = V.dik; el('rect', { x: 0, y: 0, width: V.w, height: V.h, fill: UZAY }, g); yildizlar(g, 0, 0, V.w, V.h, d ? 26 : 50, [[Q.x, Q.y, Q.yol + 60], [Q.bx, Q.by, Q.br + (d ? 20 : 60)], [Q.bx + 170, Q.by, d ? 100 : 0], [Q.bx, Q.by + 150, d ? 0 : 165]]);
        U = Uzay(g, ekle(Q, d ? { gu: 306, gr: 92, isinL: 44, isin: [-66, 0, 66].map(function (y) { return [Q.x + 200, Q.y + y]; }), ince: true } : { gu: 640, gr: 190, isinL: 78, isin: [-108, -54, 0, 54, 108].map(function (y) { return [Q.x + 400, Q.y + y]; }) }));
        bak = Ay(g); soru = el('g', {}, g); el('circle', { cx: Q.bx, cy: Q.by, r: Q.br, fill: 'none', stroke: IZ, 'stroke-width': 3.5, 'stroke-dasharray': '1 10', 'stroke-linecap': 'round' }, soru); beyaz(soru, Q.bx, Q.by + Q.br * .3, '?', Q.br * .9); ad = d ? beyaz(g, Q.bx + Q.br + 16, Q.by + 8, 'bizim gördüğümüz', 22, 'start') : beyaz(g, Q.bx, Q.by + Q.br + 58, 'bizim gördüğümüz', 30); damga = el('g', {}, g); kat = el('g', { 'class': 'isaretler' }, g); ciz();
      },
      git: function (k, canli) { if (!k) a = BAS; else if (canli) { A.beklet(); A.yuru(8.5, function (q) { a = BAS + (SON - BAS) * akis(q); ciz(); }, A.goster); } else a = SON; T.ciz(kat); ciz(); }
    };
  });

  /* ---- 3. Gece, sokak lambası, Ay: Güneş sönünce hangisi kararır? ---- */
  A.sahne('isik', function (kok) {
    var svg = resim(kok), V, ay, yer, k = 1, a = 180, Q, kalan = 0;          // kalan: hareketi azaltılmış bilgisayarda Devam’ın başlattığı bir turdan geriye kalan yol
    function ciz() { ay.evre(Q.ax, Q.ay, Q.ar, a); ay.ac.style.opacity = k; ay.renk(kar('#141B35', KOYU, k), kar('#141B35', KLEKE, k), AYD, LEKE); ver(yer, { fill: kar('#222D54', '#33437A', k) }); }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 440], [480, 400]); var d = V.dik, s = d ? 1.15 : 1.72, y = d ? 338 : 384, lx = d ? 88 : 330, g = kirp(svg, 0, 0, V.w, V.h, 14); Q = d ? { ax: 366, ay: 96, ar: 54 } : { ax: 880, ay: 138, ar: 92 }; el('rect', { x: 0, y: 0, width: V.w, height: V.h, fill: UZAY }, g);
        yildizlar(g, 0, 0, V.w, y - 60, d ? 26 : 56, [[Q.ax, Q.ay, Q.ar + 24], [lx, y - 165 * s, 60 * s], [lx + 40 * s, y - 60 * s, 90 * s]]); yer = el('path', { d: 'M0 ' + V.h + 'V' + (y - 6) + 'Q' + V.w * .3 + ' ' + (y - 14) + ' ' + V.w * .55 + ' ' + (y - 4) + 'T' + V.w + ' ' + (y - 14) + 'V' + V.h + 'Z' }, g);
        el('path', { d: 'M' + (lx + 16 * s) + ' ' + (y - 172 * s) + 'H' + (lx + 46 * s) + 'L' + (lx + 104 * s) + ' ' + (y + 6) + 'H' + (lx - 42 * s) + 'Z', fill: '#FFE28F', opacity: .36 }, g); A.cizgi(g, 'M' + lx + ' ' + (y + 6) + 'V' + (y - 168 * s) + 'Q' + lx + ' ' + (y - 188 * s) + ' ' + (lx + 20 * s) + ' ' + (y - 188 * s) + 'H' + (lx + 31 * s), 7 * s * .8, '#8C9BB5'); el('path', { d: 'M' + (lx + 12 * s) + ' ' + (y - 173 * s) + 'Q' + (lx + 14 * s) + ' ' + (y - 192 * s) + ' ' + (lx + 31 * s) + ' ' + (y - 192 * s) + 'T' + (lx + 50 * s) + ' ' + (y - 173 * s) + 'Z', fill: '#8C9BB5' }, g); el('path', { d: 'M' + (lx + 19 * s) + ' ' + (y - 173 * s) + 'a' + 12 * s + ' ' + 9 * s + ' 0 0 0 ' + 24 * s + ' 0Z', fill: R.sari }, g);
        el('g', { transform: 'translate(' + (lx + (d ? 92 : 108) * s) + ' ' + y + ') scale(' + s + ')' }, g).innerHTML = A.cocuk({ ust: '#7259B8', alt: '#7D8FC4', kal: [0, -53], om: [-3, -85], el: [[-13, -43], [14, -43]], agiz: 0 }); ay = Ay(g); ciz();
      },
      git: function (p, canli) { var h = p === 1 ? 0 : 1; if (p < 2) a = 180; else if (!canli) a = 90; kalan = p === 2 && canli ? 270 : 0; if (canli && p) { var b = k; if (p === 1) A.beklet(); A.yuru(1.3, function (q) { k = b + (h - b) * A.yumusak(q); ciz(); }, A.goster); } else k = h; ciz(); },
      kare: function (dt) { if (A.k !== 2 || k < .99 || (A.az && !kalan)) return; var d = dt * 11; if (A.az) { d = Math.min(d, kalan); kalan -= d; } a = norm(a + d); ciz(); }
    };
  });

  /* ---- 4. Lamba ve top. Solda yukarıdan bakış, sağda çocuğun gördüğü. Lamba yakındadır: Işığın yönü topun yerinden hesaplanır ---- */
  A.sahne('top', function (kok) {
    var svg = resim(kok), V, Q, a = 62, top, buyuk, kisi, tut, lamba, sap, elle = false, is = null;
    function ciz() {
      var c = Math.cos(a * RAD), s = Math.sin(a * RAD), bx = Q.x + Q.yol * c, by = Q.y - Q.yol * s, lx = Q.lx - bx, ly = by - Q.y, L = Math.hypot(lx, ly); lx /= L; ly /= L;               // topun yeri; toptan lambaya giden yön (y yukarı)
      top.ciz(bx, by, Q.r, 0, -Math.atan2(ly, lx) / RAD, 0); ver(kisi, { transform: 'translate(' + Q.x + ' ' + Q.y + ') rotate(' + n2(-a) + ') scale(' + Q.k + ')' }); ver(tut, { transform: 'translate(' + n2(bx) + ' ' + n2(by) + ')' }); tut.style.display = elle ? '' : 'none';
      buyuk.ciz(Q.X, Q.Y, Q.br, -(lx * c + ly * s), lx * s - ly * c >= 0 ? 0 : 180, 0); Q.sz = -(lx * c + ly * s);
      var f = fark(a, 0), g = Math.abs(f) < 62; lamba.style.display = g ? '' : 'none'; if (g) ver(lamba, { transform: 'translate(' + n2(Q.X + Q.f * Math.tan(f * RAD)) + ' ' + Q.Y + ')' });
    }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 336], [480, 470]); var d = V.dik; Q = d ? { x: 176, y: 128, yol: 88, r: 17, lx: 418, k: .82, X: 240, Y: 346, br: 62, f: 250 } : { x: 250, y: 168, yol: 122, r: 24, lx: 560, k: 1.12, X: 955, Y: 146, br: 104, f: 430 };
        var s = kirp(svg, 0, 0, d ? 480 : 640, d ? 254 : 336, 14), b = kirp(svg, d ? 0 : 656, d ? 266 : 0, d ? 480 : 584, d ? 204 : 336, 14), i; el('rect', { x: 0, y: 0, width: 640, height: 350, fill: '#26325A' }, s);
        el('circle', { cx: Q.x, cy: Q.y, r: Q.yol, fill: 'none', stroke: IZ, 'stroke-width': 3, 'stroke-dasharray': '1 9', 'stroke-linecap': 'round' }, s); var l = el('g', { transform: 'translate(' + Q.lx + ' ' + Q.y + ') scale(' + (d ? .7 : 1) + ')' }, s), di = ''; for (i = 0; i < 12; i++) di += 'M' + n2(42 * Math.cos(i * PI / 6)) + ' ' + n2(42 * Math.sin(i * PI / 6)) + 'L' + n2(56 * Math.cos(i * PI / 6)) + ' ' + n2(56 * Math.sin(i * PI / 6)); el('circle', { r: 31, fill: R.sari }, l); A.cizgi(l, di, 5, R.sari);
        kisi = el('g', {}, s); var U = function (y, w, r) { A.cizgi(kisi, y, w + 5, R.ink); A.cizgi(kisi, y, w, r); }; el('ellipse', { cx: -4, cy: 0, rx: 19, ry: 40, fill: '#7259B8', stroke: R.ink, 'stroke-width': 4 }, kisi); U('M2 32Q38 34 60 10L' + (Q.yol / Q.k - Q.r / Q.k - 6) + ' 1', 9, '#E9B48C'); U('M2 32Q22 34 36 26', 13, '#7259B8'); el('circle', { cx: 3, r: 25, fill: '#E9B48C', stroke: R.ink, 'stroke-width': 4 }, kisi); el('path', { d: 'M27-3 35 0 27 3Z', fill: '#E9B48C', stroke: R.ink, 'stroke-width': 3, 'stroke-linejoin': 'round' }, kisi); el('path', { d: 'M15-22A25 25 0 1 0 15 22Q4 0 15-22Z', fill: '#4A2C22', stroke: R.ink, 'stroke-width': 4, 'stroke-linejoin': 'round' }, kisi);
        top = Ay(s, { duz: true, renk: '#fff', koyu: '#111932' }); el('rect', { x: d ? 0 : 656, y: d ? 266 : 0, width: 600, height: 350, fill: '#26325A' }, b); lamba = el('g', {}, b); di = ''; var q = d ? .62 : 1; for (i = 0; i < 12; i++) di += 'M' + n2(48 * Math.cos(i * PI / 6)) + ' ' + n2(48 * Math.sin(i * PI / 6)) + 'L' + n2(64 * Math.cos(i * PI / 6)) + ' ' + n2(64 * Math.sin(i * PI / 6)); var lg = el('g', { transform: 'scale(' + q + ')' }, lamba); A.cizgi(lg, 'M0 30V300', 10, '#8C9BB5'); el('circle', { r: 35, fill: R.sari }, lg); A.cizgi(lg, di, 6, R.sari);
        sap = el('g', {}, b); A.cizgi(sap, 'M' + Q.X + ' ' + (Q.Y + Q.br - 6) + 'V' + (V.h + 20), d ? 9 : 14, R.ink); A.cizgi(sap, 'M' + Q.X + ' ' + (Q.Y + Q.br - 6) + 'V' + (V.h + 20), d ? 5 : 8, '#DDB07A'); buyuk = Ay(b, { duz: true, renk: '#fff', koyu: '#111932' }); el('ellipse', { cx: Q.X, cy: V.h + (d ? 2 : 4), rx: d ? 24 : 40, ry: d ? 20 : 34, fill: '#E9B48C', stroke: R.ink, 'stroke-width': 4 }, b);
        tut = el('g', {}, s); el('circle', { r: 40, fill: 'transparent' }, tut); el('circle', { r: Q.r + 8, fill: 'none', stroke: R.tut, 'stroke-width': d ? 5 : 6 }, tut); A.tut(svg, tut, { ad: 'Top', cek: function (x, y) { if (Math.hypot(x - Q.x, y - Q.y) < 18) return; a = norm(Math.atan2(Q.y - y, x - Q.x) / RAD); ciz(); }, tus: function (v) { a = norm(a + v * 8); ciz(); } }); ciz();
      },
      git: function (k, canli) { A.birak(is); elle = k > 1; if (k < 2) a = 62; if (k === 1 && canli) is = A.yuru(11, function (q) { a = norm(62 + 360 * akis(q)); ciz(); }); ciz(); },
      sz: function () { return Q.sz; }, koy: function (v) { a = v; ciz(); }
    };
  });

  /* ---- 5. Bir gün: Dünya döner, Ay doğar ve batar ---- */
  A.sahne('gun', function (kok) {
    var svg = resim(kok), V, Q, U, G, s = { g: 0, ay: 90, c: -88 }, elle = false, tut, is = null, gunde = false, el2 = false;          // is: süren gün; gunde: gün daha bitmeden Devam’a basıldı; el2: çocuk bir şeyi tuttu
    function ciz() { U.ciz(s); G.ciz({ c: s.c, g: 0, ay: [{ a: s.ay, o: 1 }] }); tut.forEach(function (t) { t.style.display = elle ? '' : 'none'; }); var p = U.yer(s.ay, Q.yol), q = U.yer(s.c, Q.dunya + Q.cocuk * .52); ver(tut[0], { transform: 'translate(' + n2(p.x) + ' ' + n2(p.y) + ')' }); ver(tut[1], { transform: 'translate(' + n2(q.x) + ' ' + n2(q.y) + ')' }); }
    function kol(ust, ad, r, k) { var g = el('g', {}, ust), bas = 0; el('circle', { r: Math.max(r + 8, 34), fill: 'transparent' }, g); el('circle', { r: r, fill: 'none', stroke: R.tut, 'stroke-width': V.dik ? 4 : 5 }, g); function ac(x, y) { return Math.atan2(Q.y - y, x - Q.x) / RAD; } return A.tut(svg, g, { ad: ad, al: function (x, y) { el2 = true; bas = x || y ? fark(s[k], ac(x, y)) : 0; }, cek: function (x, y) { if (Math.hypot(x - Q.x, y - Q.y) < 12) return; s[k] = norm(ac(x, y) + bas); ciz(); }, tus: function (d) { s[k] = norm(s[k] + d * 8); ciz(); } }); }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 336], [480, 470]); var d = V.dik, g = kirp(svg, 0, 0, d ? 480 : 470, d ? 236 : 336, 14); Q = d ? { x: 190, y: 118, yol: 94, ay: 12, dunya: 24, cocuk: 34 } : { x: 196, y: 168, yol: 140, ay: 17, dunya: 35, cocuk: 56 }; el('rect', { x: 0, y: 0, width: 480, height: 350, fill: UZAY }, g); yildizlar(g, 0, 0, d ? 480 : 470, d ? 236 : 336, d ? 22 : 32, [[Q.x, Q.y, Q.yol + 20]]);
        U = Uzay(g, ekle(Q, d ? { gu: 322, gr: 78, isinL: 34, isin: [-72, 72].map(function (y) { return [Q.x + 168, Q.y + y]; }), ince: true } : { gu: 338, gr: 112, isinL: 48, isin: [-122, 122].map(function (y) { return [Q.x + 254, Q.y + y]; }) }));
        G = Gok(svg, d ? { x: 0, y: 248, w: 480, h: 222, b: 22, kose: 14 } : { x: 486, y: 0, w: 754, h: 336, b: 29, kose: 14 }); tut = [kol(g, 'Ay', Q.ay + 8, 'ay'), kol(g, 'Çocuk', Q.cocuk * .62, 'c')]; ciz();
      },
      git: function (k, canli) {
        elle = k > 1; if (!canli || k < 3) A.birak(is); if (!canli || k < 2) { gunde = false; s.ay = 90; s.c = k ? 50 : -88; }
        if (k === 1 && canli) { gunde = true; is = A.yuru(12, function (q) { s.c = -88 + 498 * akis(q, .1); ciz(); }, function () { gunde = false; }); }
        if (k === 2 && canli && gunde) { gunde = el2 = false; var c0 = s.c, f = norm(50 - c0); is = A.yuru(.6 + f / 200, function (q) { if (el2) return; s.c = c0 + f * akis(q); ciz(); }); } ciz();
      }
    };
  });

  /* ---- 6. Dünya’nın gölgesi ve bir ay. Yukarıdan bakarız: Yarım Ay gölgenin çok uzağındadır. Ay dolunaya yaklaşırken göz yavaşça yana iner, Ay’ın gölgenin üstünden geçtiği görülür; sonra yeniden yukarı çıkar.
     Işık gözün indiği yöne hep dik kaldığı için aydınlık yarı değişmez. Ay’ın yolunun eğikliği büyütülmüştür ---- */
  A.sahne('golge', function (kok) {
    var svg = resim(kok), V, Q, ay, bak, ad, gol, yol, tak = [], isaret, dunya, N = 30, BAS = 90, a = BAS, kg = 0, bitti = false, yurur = false, ivme = 0;
    function goz(a) { var d = fark(a, 180); return 90 - 84 * (d < 0 ? A.yumusak((d + 56) / 38) : 1 - A.yumusak((d - 15) / 30)); }          // gözün yüksekliği: 90 tam yukarıdan, 6 yandan
    function yer(a) { var f = goz(a) * RAD, c = Math.cos(a * RAD), s = Math.sin(a * RAD), z = -Q.egik * c; return { x: Q.en * c, y: Q.en * s * Math.sin(f) + z * Math.cos(f), r: Q.ay * (1 + .2 * (z * Math.sin(f) - Q.en * s * Math.cos(f)) / Q.en) }; }
    function hiz(a) { return 27 * (1 - .87 * A.yumusak(1 - Math.abs(fark(a, 180)) / 26)); }                                                    // saniyede derece; dolunayda ağırlaşır
    /* sınama için: Ay ile gölge şeridi arasında resimde kalan boşluk (eksiyse Ay şeridin üstünde), Dünya ile arası, gözün yüksekliği, o andaki sürat */
    A.evre.golge = function (a) { var p = yer(a); return { bosluk: p.x > Q.dunya ? 99 : Math.abs(p.y) - p.r - Q.dunya * (1 + .5 * Math.min(0, p.x) / Q.golL), dunya: Math.hypot(p.x, p.y) - p.r - Q.dunya, goz: goz(a), hiz: hiz(a), a: a }; }; A.evre.golgeA = function () { return a; };
    function ciz() {
      var p = yer(a), f = goz(a), n = A.k === 2 ? (a - BAS) / 360 * N : -1, s = f > 48 ? 'yukarıdan bakış' : 'yandan bakış'; ay.ciz(Q.x + p.x, Q.y - p.y, p.r, 0, 0, 0); dunya.ciz(Q.x, Q.y, Q.dunya, 20, 0, 0, f);
      ver(yol, { transform: 'matrix(' + Q.en + ' ' + n2(Q.egik * Math.cos(f * RAD)) + ' 0 ' + n2(Q.en * Math.sin(f * RAD)) + ' ' + Q.x + ' ' + Q.y + ')' }); if (ad.textContent !== s) ad.textContent = s; ver(ad, { opacity: A.yumusak(Math.abs(f - 48) / 26).toFixed(2) });
      ver(gol, { opacity: kg }); ver(Q.kirp, { width: n2(Q.golL * kg), x: n2(Q.x - Q.golL * kg) }); bak.evre(Q.bx, Q.by, Q.br, a);
      tak.forEach(function (q, i) { q.g.style.opacity = A.sinir(bitti ? 1 : n - i + 1, 0, 1); }); var j = Math.floor(((n % N) + N) % N); isaret.style.display = bitti ? '' : 'none'; if (tak[j]) ver(isaret, { cx: tak[j].X, cy: tak[j].Y });
    }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 372], [480, 470]); var d = V.dik, g = kirp(svg, 0, 0, V.w, V.h, 14), i, k = 'evg' + (++no); el('rect', { x: 0, y: 0, width: V.w, height: V.h, fill: UZAY }, g);
        Q = d ? { x: 246, y: 258, en: 102, egik: 50, ay: 11, dunya: 21, bx: 76, by: 78, br: 56, golL: 236 } : { x: 670, y: 156, en: 128, egik: 62, ay: 14, dunya: 26, bx: 158, by: 126, br: 92, golL: 372 }; yildizlar(g, 0, 0, V.w, d ? 380 : 300, d ? 20 : 40, [[Q.bx, Q.by, Q.br + (d ? 14 : 50)], [Q.x, Q.y, Q.en + 20], [Q.bx + (d ? 150 : 0), Q.by + (d ? 0 : 130), d ? 90 : 150], [d ? 396 : 906, d ? 142 : 40, 100]]);
        gunesDisk(g, d ? 536 : 1330, Q.y, d ? 96 : 190); isinlar(g, (d ? [-30, 30] : [-84, -42, 0, 42, 84]).map(function (y) { return [d ? 436 : 1116, Q.y + y]; }), d ? 30 : 78, d ? 2.4 : 3.4);
        Q.kirp = el('rect', { x: Q.x, y: 0, width: 0, height: V.h }, el('clipPath', { id: k }, g)); gol = el('g', { 'clip-path': 'url(#' + k + ')' }, g); el('path', { d: 'M' + Q.x + ' ' + (Q.y - Q.dunya) + 'L' + (Q.x - Q.golL) + ' ' + (Q.y - Q.dunya * .5) + 'V' + (Q.y + Q.dunya * .5) + 'L' + Q.x + ' ' + (Q.y + Q.dunya) + 'Z', fill: '#080C1C' }, gol); beyaz(gol, Q.x - (d ? 178 : 262), Q.y + (d ? 40 : 9), 'gölge', d ? 21 : 27);
        yol = el('circle', { r: 1, fill: 'none', stroke: IZ, 'stroke-width': d ? 2 : 3, 'vector-effect': 'non-scaling-stroke' }, g); dunya = Dunya(g); ay = Ay(g, { duz: true });
        bak = Ay(g); if (d) beyaz(g, Q.bx + Q.br + 18, Q.by + 8, 'bizim gördüğümüz', 22, 'start'); else beyaz(g, Q.bx, Q.by + Q.br + 46, 'bizim gördüğümüz', 30); ad = beyaz(g, d ? 384 : 906, d ? 146 : 48, '', d ? 21 : 27);
        tak = []; for (i = 0; i < N; i++) { var D = Ay(g, { duz: true }), sut = d ? 15 : 30, w = V.w - (d ? 34 : 60); D.X = (d ? 17 : 30) + w / (sut - 1) * (i % sut) * (sut - 1) / sut + w / sut / 2; D.Y = d ? 402 + Math.floor(i / sut) * 36 : 338; D.evre(D.X, D.Y, d ? 11.5 : 15.5, BAS + (i + .5) * 360 / N); tak.push(D); } isaret = el('circle', { r: d ? 15 : 20, fill: 'none', stroke: '#fff', 'stroke-width': 2.6 }, g); ciz();
      },
      git: function (k, canli) {
        bitti = yurur = false; ivme = 0; a = BAS; kg = k ? 1 : 0; if (k === 1 && canli) A.yuru(1.5, function (q) { kg = A.yumusak(q); ciz(); });
        if (k === 2) { if (canli) { yurur = true; A.beklet(); } else { bitti = true; yurur = !A.az; a = A.az ? 180 : BAS + 360; } } ciz();
      },
      kare: function (dt) {
        if (!yurur || A.k !== 2) return; ivme += ((bitti ? .75 : 1) - ivme) * (1 - Math.exp(-dt * 2.5)); var v = hiz(a) * ivme, son = BAS + 360; if (A.az) v *= Math.min(1, .05 + (son - a) / 30); a += v * dt;
        if (!bitti && a >= son) { bitti = true; A.goster(); if (A.az) { a = son; yurur = false; } } if (a > BAS + 3600) a -= 3240; ciz();
      }
    };
  });

  /* ---- 7. Dünya’dan Ay, Ay’dan Dünya: aynı anda ---- */
  function astronot(o) { return '<rect x="-31" y="-90" width="20" height="38" rx="5" fill="#C9D3E6" stroke="' + R.ink + '" stroke-width="3.2"/>' + A.cocuk(ekle({ ust: '#F7F9FC', alt: '#E1E7F2', ten: '#F7F9FC' }, o)) + '<circle cx="-3" cy="-107" r="22" fill="#F7F9FC" stroke="' + R.ink + '" stroke-width="3.2"/><rect x="-8" y="-119" width="26" height="22" rx="10" fill="#5B8FDB" stroke="' + R.ink + '" stroke-width="3"/>'; }
  A.sahne('aydan', function (kok) {
    var svg = resim(kok), V, Q, ay, dunya, soru, a = 46, boy = 20, k = 0, kalan = 0;
    function ciz() { ay.evre(Q.ax, Q.ay, Q.ar, a); dunya.ciz(Q.dx, Q.dy, Q.dr, boy, Math.cos(a * RAD), Math.sin(a * RAD) >= 0 ? 180 : 0); dunya.g.style.opacity = k; soru.style.opacity = 1 - k; }          // Dünya’nın evresi Ay’ınkinin tersi, aydınlık yanı da öbür yandadır
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 420], [480, 470]); var d = V.dik, w = d ? 480 : 612, h = d ? 229 : 420, X = d ? 0 : 628, Y = d ? 241 : 0, s = kirp(svg, 0, 0, w, h, 14), b = kirp(svg, X, Y, w, h, 14); Q = d ? { ax: 318, ay: 84, ar: 25, dx: 300, dy: 241 + 96, dr: 84 } : { ax: 400, ay: 150, ar: 37, dx: 628 + 392, dy: 158, dr: 132 };
        el('rect', { x: 0, y: 0, width: w, height: h, fill: UZAY }, s); yildizlar(s, 0, 0, w, h * .75, d ? 16 : 30, [[Q.ax, Q.ay, Q.ar + 16], [90, 30, d ? 80 : 110]]); el('path', { d: 'M0 ' + h + 'V' + h * .84 + 'Q' + w * .3 + ' ' + h * .74 + ' ' + w * .6 + ' ' + h * .82 + 'T' + w + ' ' + h * .8 + 'V' + h + 'Z', fill: '#2A3763' }, s); evcik(s, d ? 60 : 92, h * .8, d ? .5 : .85);
        el('g', { transform: 'translate(' + (d ? 178 : 222) + ' ' + h * .84 + ') scale(' + (d ? .82 : 1.4) + ')' }, s).innerHTML = A.cocuk({ ust: '#7259B8', alt: '#7D8FC4', kal: [0, -53], om: [-3, -85], el: [[-14, -43], [28, -115]] }); ay = Ay(s); beyaz(s, 20, d ? 32 : 46, 'Dünya’dan', d ? 22 : 30, 'start');
        el('rect', { x: X, y: Y, width: w, height: h, fill: '#0E1530' }, b); yildizlar(b, X, Y, w, h * .75, d ? 14 : 26, [[Q.dx, Q.dy, Q.dr + 14], [X + 70, Y + 30, d ? 70 : 100]]); dunya = Dunya(b); soru = el('g', {}, b); el('circle', { cx: Q.dx, cy: Q.dy, r: Q.dr, fill: 'none', stroke: IZ, 'stroke-width': 3.5, 'stroke-dasharray': '1 10', 'stroke-linecap': 'round' }, soru); beyaz(soru, Q.dx, Q.dy + Q.dr * .28, '?', Q.dr * .8);
        el('path', { d: 'M' + X + ' ' + (Y + h) + 'V' + (Y + h * .8) + 'Q' + (X + w * .3) + ' ' + (Y + h * .74) + ' ' + (X + w * .55) + ' ' + (Y + h * .81) + 'T' + (X + w) + ' ' + (Y + h * .79) + 'V' + (Y + h) + 'Z', fill: '#C4CAD8' }, b); [[.36, .9, 44], [.62, .94, 30], [.86, .88, 38], [.5, .845, 16]].forEach(function (q) { el('ellipse', { cx: X + w * q[0], cy: Y + h * q[1], rx: q[2] * (d ? .6 : 1), ry: q[2] * (d ? .6 : 1) * .24, fill: '#A9B1C4' }, b); });
        el('g', { transform: 'translate(' + (X + (d ? 92 : 116)) + ' ' + (Y + h * .84) + ') scale(' + (d ? .82 : 1.4) + ')' }, b).innerHTML = astronot({ kal: [0, -53], om: [-3, -85], el: [[-16, -46], [29, -110]] }); beyaz(b, X + 20, Y + (d ? 32 : 46), 'Ay’dan', d ? 22 : 30, 'start'); ciz();
      },
      git: function (p, canli) { if (!canli) kalan = 0; else if (p === 1) kalan = 360; if (!p) { k = 0; a = 46; } else if (canli && p === 1) A.yuru(1, function (q) { k = A.yumusak(q); ciz(); }); else k = 1; ciz(); },
      kare: function (dt) { if (!A.k || k < 1 || (A.az && kalan <= 0)) return; kalan -= dt * 10; a = norm(a + dt * 10); boy = norm(boy - dt * 26); ciz(); }          // hareketi azaltılmış bilgisayarda düğme bir ay oynatır, sonra durur
    };
  });

  /* ---- 9. Bu geceki Ay: bilgisayarın tarihinden, internetsiz (Meeus, Astronomical Algorithms, 48. bölüm). Dönen: Ay’ın Güneş’ten açısı ---- */
  function gercekAci(ms) {
    var T = (ms / 86400000 + 2440587.5 - 2451545) / 36525, s = function (d) { return Math.sin(d * RAD); }, D = 297.8501921 + 445267.1114034 * T, M = 357.5291092 + 35999.0502909 * T, m = 134.9633964 + 477198.8675055 * T;
    return norm(D + 6.289 * s(m) - 2.1 * s(M) + 1.274 * s(2 * D - m) + .658 * s(2 * D) + .214 * s(2 * m) + .11 * s(D));
  }
  A.evre = { aci: gercekAci, yol: evreYolu, gok: gokYeri, ulke: ULKE, neZaman: neZaman };          // sınama için
  function neZaman(a) { var k = (1 - Math.cos(a * RAD)) / 2; return k < .015 ? 'Bu gece göremeyiz: Ay, Güneş’le aynı yanda.' : a < 80 ? 'Güneş batınca batıda. Erken batar.' : a < 101 ? 'Akşam güneyde. Gece yarısına doğru batar.' : a < 165 ? 'Akşam doğu yanında. Gecenin çoğunda gökte.' : a < 195 ? 'Güneş batarken doğar, bütün gece gökte.' : a < 259 ? 'Akşamdan sonra doğar, sabah da gökte.' : a < 281 ? 'Gece yarısı doğar, sabah güneyde.' : 'Sabaha karşı doğuda.'; }
  A.sahne('bugece', function (kok) {
    var svg = resim(kok), V, Q, tah, ger, soru, ad, kol, g0 = 0, k = 0, gun = 0, simdi = null;
    function an() { var t = simdi === null ? new Date() : new Date(simdi); t.setHours(21, 0, 0, 0); return +t; }
    function ciz() { tah.evre(Q.x1, Q.y, Q.r, g0); ver(kol, { transform: 'translate(' + n2(Q.x1 - Q.w / 2 + Q.w * g0 / 360) + ' ' + Q.ys + ')' }); ger.evre(Q.x2, Q.y, Q.r, gercekAci(an() + gun * 86400000)); ger.g.style.opacity = k; soru.style.opacity = 1 - k; ad.textContent = gun > .5 ? 'haftaya' : 'bu gece'; }
    function soz() { var s = neZaman(gercekAci(an())); $('#buak').innerHTML = /göremeyiz/.test(s) ? '<b>' + s + '</b>' : '<b>Bu gece böyle.</b> ' + s; }
    A.evre.an = function (ms) { simdi = ms; soz(); if (V) ciz(); };
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 420], [480, 420]); var d = V.dik, g = kirp(svg, 0, 0, V.w, V.h, 14); Q = d ? { x1: 124, x2: 356, y: 150, r: 84, w: 190, ys: 330 } : { x1: 370, x2: 870, y: 150, r: 112, w: 340, ys: 356 }; el('rect', { x: 0, y: 0, width: V.w, height: V.h, fill: UZAY }, g); yildizlar(g, 0, 0, V.w, V.h, d ? 26 : 60, [[Q.x1, Q.y, Q.r + 20], [Q.x2, Q.y, Q.r + 20], [Q.x1, Q.ys, d ? 100 : 180], [Q.x1, Q.y + Q.r + 40, 100], [Q.x2, Q.y + Q.r + 40, 90]]);
        tah = Ay(g); ger = Ay(g); soru = el('g', {}, g); el('circle', { cx: Q.x2, cy: Q.y, r: Q.r, fill: 'none', stroke: IZ, 'stroke-width': 3.5, 'stroke-dasharray': '1 10', 'stroke-linecap': 'round' }, soru); beyaz(soru, Q.x2, Q.y + Q.r * .3, '?', Q.r * .85); beyaz(g, Q.x1, Q.y + Q.r + (d ? 40 : 50), 'tahminimiz', d ? 22 : 30); ad = beyaz(g, Q.x2, Q.y + Q.r + (d ? 40 : 50), 'bu gece', d ? 22 : 30);
        A.cizgi(g, 'M' + (Q.x1 - Q.w / 2) + ' ' + Q.ys + 'h' + Q.w, 6, IZ); kol = el('g', {}, g); el('circle', { r: d ? 32 : 36, fill: 'transparent' }, kol); el('circle', { r: d ? 16 : 20, fill: R.tut, stroke: '#fff', 'stroke-width': 4 }, kol); A.cizgi(kol, 'M-9 0H9M-4-5-10 0-4 5M4-5 10 0 4 5', 3); A.tut(svg, kol, { ad: 'Tahminimiz', cek: function (x) { g0 = A.sinir((x - Q.x1 + Q.w / 2) / Q.w * 360, 0, 360); ciz(); }, tus: function (v) { g0 = A.sinir(g0 + v * 12, 0, 360); ciz(); } }); soz(); ciz();
      },
      git: function (p, canli) { gun = p === 2 && !canli ? 7 : 0; if (canli && p === 1) A.yuru(.8, function (q) { k = A.yumusak(q); ciz(); }); else k = p ? 1 : 0; if (canli && p === 2) { A.beklet(); A.yuru(3.6, function (q) { gun = 7 * akis(q); ciz(); }, A.goster); } ciz(); }
    };
  });

  /* ---- 8 ve 10. Kendi göğünü kur: Güneş’in, Ay’ın, çocuğun yeri, ülke, ikinci bir Ay ve yeri, perde. Zaman akınca Dünya döner, Ay’lar yolunda ilerler ---- */
  var GUN = 7, HIZ = 12.19, YOL2 = .69, HIZ2 = 360 * (1 / (27.32 * Math.pow(YOL2, 1.5)) - 1 / 365.25), BOY2 = [.62, .62, 1.05];          // bir gün kaç saniye; Ay’ın Güneş’e göre bir günde aldığı yol; ikinci Ay içeride olduğu için daha hızlı (Kepler)
  function Perde(ust, x, y, w, h, rx, b, ac) {
    var g = kirp(ust, x, y, w, h, rx), P = {}, L = [0, 1].map(function (n) { var q = el('g', {}, g), i, X = x + n * w / 2, d = ''; el('rect', { x: X - 2, y: y, width: w / 2 + 4, height: h, fill: '#B9C5DA' }, q); for (i = 1; i < 6; i++) d += 'M' + (X + i * w / 12) + ' ' + y + 'V' + (y + h); A.cizgi(q, d, Math.max(2, w * .008), '#93A2BF'); A.cizgi(q, 'M' + (x + w / 2) + ' ' + y + 'V' + (y + h), Math.max(2, w * .005), '#6B7BA0'); return q; }), ort = el('g', {}, g);
    el('rect', { x: x, y: y, width: w, height: h, fill: 'transparent' }, ort); A.dugme(ort, x + w / 2, y + h / 2, 'Perdeyi aç', ac, { b: b, w: b * 7 }); P.ciz = function (p) { g.style.display = p > .005 ? '' : 'none'; L.forEach(function (q, n) { ver(q, { transform: 'translate(' + n2((n ? 1 : -1) * (1 - p) * w / 2) + ' 0)' }); }); ort.style.display = p > .97 ? '' : 'none'; }; P.g = g; return P;
  }
  A.deneme({
    ad: 'Solda uzay: Güneş, Dünya, Ay ve bir çocuk; sağda çocuğun gördüğü gökyüzü', bas: 'Zaman aksın', dur: 'Durdur',
    sorular: ['Kendi göğünü kur. Kurcala, bak ne oluyor.', 'Ay’ı güpegündüz göğe çıkar. Kaç yol bulursun?', 'Biri hilal, biri dolunay: İki Ay aynı gökte. Olur mu?', 'Hilali sandal gibi yatır. En çok nerede yatıyor?', 'Arkadaşına kur, perdeyi çek: Ay nasıl görünür?'],
    kur: { ay: 118, gunes: 0, cocuk: 146, ay2: 200, ulke: 0, iki: 0, perde: 0 },
    kod: [['ay', 0, 359, 1], ['gunes', 0, 359, 1], ['cocuk', 0, 359, 1], ['ay2', 0, 359, 1], ['ulke', 0, 2, 1], ['iki', 0, 2, 1], ['perde', 0, 2, 1]],
    ayar: [{ ad: 'Ülke', k: 'ulke', sec: ULKE.map(function (u) { return u.ad; }) }, { ad: '2. Ay', k: 'iki', sec: ['yok', 'küçük', 'büyük'] }, { ad: 'Perde', k: 'perde', sec: ['yok', 'gökte', 'uzayda'] }],
    kipirda: function (T) { return function (k) { T.sahne.kip = k * 22; }; },
    sahne: function (T) {
      var D = T.D, S = T.sahne = { kip: 0 }, G, U, P, Q, t = 0, V = null, o2 = 0, r2 = BOY2[0], p1 = 0, p2 = 0, perde, perde2, ulke = -1, kapa = 0, kapak, kol = {}, bagli = null, ADIM = ['ay2', 'ay', 'gunes', 'cocuk'], alt = $('.dugmeler', T.svg.parentNode.parentNode), basan = false, surer = null, ilk = ekle(D), geri = null;
      function hedef() { return { ay: D.ay + t * HIZ + S.kip, ay2: D.ay2 + t * HIZ2, gunes: D.gunes, cocuk: D.cocuk + t * 360, boy: ULKE[D.ulke].boy }; }
      function anlik() { V = hedef(); o2 = D.iki ? 1 : 0; r2 = BOY2[D.iki]; p1 = D.perde === 1 ? 1 : 0; p2 = D.perde === 2 ? 1 : 0; if (P) { ulke = D.ulke; P.ulke(ulke); kapa = 0; } }
      function devral() { if (!V || !t) return; ADIM.forEach(function (k) { T.koy(k, Math.round(norm(V[k])) % 360); }); t = 0; }          // akan zaman, görünen anda durur
      /* "Durdur" göğü o anda bırakır. Zaman akarken ülke, 2. Ay ya da perde değişirse, telefon dönerse zaman akmayı sürdürür (surer) */
      alt.addEventListener('click', function () { basan = true; }, true); alt.addEventListener('click', function () { basan = false; geriYaz(); });
      S.degis = function (k) { if (T.gidiyor) { devral(); if (k && ADIM.indexOf(k) < 0) surer = 0; } if (k === '') { t = 0; ilk = ekle(D); anlik(); } };
      /* Ay kilitliyken (görev) akan zaman onu yerinden oynatır, elle geri konamaz: Durunca "Başa al" belirir */
      if (T.kilitli('ay')) { geri = document.createElement('button'); geri.type = 'button'; geri.className = 'geri'; geri.textContent = 'Başa al'; geri.hidden = true; $('.ayar', alt).appendChild(geri); geri.onclick = function () { for (var k in ilk) T.koy(k, ilk[k]); T.degisti('ay'); T.ayarYaz(); }; }
      function geriYaz() { if (geri) geri.hidden = T.gidiyor || D.ay === ilk.ay; }
      function kolKur(ust, ad, k, r) {
        var g = el('g', { 'class': 'tutulur' }, ust), bas = 0; el('circle', { r: Math.max(r, 24), fill: 'transparent' }, g); el('circle', { r: r, fill: 'none', stroke: R.tut, 'stroke-width': G.ince ? 2.6 : 4, 'class': 'halkasi' }, g); function ac(x, y) { return Math.atan2(Q.y - y, x - Q.x) / RAD; }
        T.tut(g, { ad: ad, canli: true, al: function (x, y) { if (T.gidiyor) { devral(); T.hazir(); } bas = x || y ? fark(V[k], ac(x, y)) : 0; }, cek: function (x, y) { if (Math.hypot(x - Q.x, y - Q.y) < Q.dunya * .4) return; if (T.koy(k, Math.round(norm(ac(x, y) + bas)) % 360)) T.degisti(k); }, tus: function (d) { T.koy(k, Math.round(norm(D[k] + d * 5)) % 360); T.degisti(k); } });
        kol[k] = { g: g, x: 0, y: 0 }; return g;
      }
      function kolYer(k, p) { if (!kol[k]) return; kol[k].x = p.x; kol[k].y = p.y; ver(kol[k].g, { transform: 'translate(' + n2(p.x) + ' ' + n2(p.y) + ')' }); }
      /* küçük ekranda dokunma alanları üst üste gelebilir: parmağa en yakın olan tutulur */
      function sec(e) {
        if (e.yeniden || D.perde === 2 || !Q) return; var p = T.nokta(e), en = 1e9, k, y = null; if (p.x > Q.sol) return; for (k in kol) { if (k === 'ay2' && !D.iki) continue; var d = Math.hypot(kol[k].x - p.x, kol[k].y - p.y) - (k === 'gunes' ? Q.gr * .8 : 0); if (d < en) { en = d; y = kol[k]; } }
        if (!y || en > (G.ince ? 30 : 44)) { e.stopPropagation(); return; } if (y.g.contains(e.target)) return; e.stopPropagation(); e.preventDefault(); var n = new PointerEvent('pointerdown', { pointerId: e.pointerId, clientX: e.clientX, clientY: e.clientY, bubbles: true, cancelable: true, pointerType: e.pointerType, isPrimary: e.isPrimary }); n.yeniden = true; y.g.dispatchEvent(n);
      }
      S.boy = function (g, svg) {
        G = g; surer = T.gidiyor ? t : null; kol = {}; if (bagli !== svg) { svg.addEventListener('pointerdown', sec, true); bagli = svg; } var m = G.ince ? 8 : 16, sol = Math.min(G.en * .38, G.h * 1.2), B = Math.min(G.h, sol) / 2;
        Q = { x: sol / 2, y: G.h / 2, sol: sol, dunya: B * .16, cocuk: B * .25, yol2: B * YOL2 * .74, yol: B * .74, ay: B * .085, gu: B * 1.22, gr: B * .34, ince: G.ince }; Q.isinL = B * .13; Q.isin = [-.47, .47].map(function (y) { return [Q.x + B * .99, Q.y + B * y]; });
        el('rect', { x: 0, y: 0, width: G.en, height: G.h, fill: UZAY }, svg); var u = kirp(svg, 0, 0, sol - 2, G.h, 0); yildizlar(u, 0, 0, sol, G.h, G.ince ? 22 : 36, [[Q.x, Q.y, Q.yol + 8]]); U = Uzay(u, Q);
        if (!T.kilitli('gunes')) kolKur(u, 'Güneş', 'gunes', Q.gr); kolKur(u, 'Çocuk', 'cocuk', Q.cocuk * .62); kolKur(u, '2. Ay', 'ay2', Math.max(B * .1, 9)); if (!T.kilitli('ay')) kolKur(u, 'Ay', 'ay', Q.ay + (G.ince ? 4.5 : 8));
        var x = sol, w = G.en - sol - m, k = G.ince ? 8 : 14; P = Gok(svg, { x: x, y: m, w: w, h: G.h - 2 * m, b: G.yazi, kose: k, cer: G.ince ? 3 : 5 }); kapak = el('rect', { x: x, y: m, width: w, height: G.h - 2 * m, rx: k, fill: UZAY, opacity: 0, 'pointer-events': 'none' }, svg);
        var ac = function () { T.koy('perde', 0); T.degisti('perde'); }; perde = Perde(svg, x, m, w, G.h - 2 * m, k, G.yazi, ac); perde2 = Perde(svg, G.ince ? 4 : 8, m, sol - (G.ince ? 12 : 24), G.h - 2 * m, k, G.yazi, ac); S.P = P; S.U = U; if (ulke >= 0) P.ulke(ulke); if (!V) anlik(); else if (ulke < 0) anlik();
      };
      S.hazir = function () { var s = surer; surer = null; if (basan) devral(); t = 0; if (s !== null) { T.basla(); t = s; } geriYaz(); }; S.basla = function () { t = 0; };
      S.ciz = function () {
        if (!V) return; var y = Math.min(Q.ay * r2, Q.yol2 * .3); U.ciz({ g: V.gunes, ay: V.ay, ay2: V.ay2, c: V.cocuk, boy: V.boy, o2: o2, r2: y }); P.ciz({ c: V.cocuk, g: V.gunes, ay: [{ a: V.ay, o: 1, b: 1 }, { a: V.ay2, o: o2, b: r2 }] });
        kolYer('ay', U.yer(V.ay, Q.yol)); kolYer('ay2', U.yer(V.ay2, Q.yol2)); kolYer('gunes', U.yer(V.gunes, Q.gu)); kolYer('cocuk', U.yer(V.cocuk, Q.dunya + Q.cocuk * .5)); if (kol.ay2) kol.ay2.g.style.display = o2 > .5 ? '' : 'none'; perde.ciz(A.yumusak(p1)); perde2.ciz(A.yumusak(p2)); ver(kapak, { opacity: kapa.toFixed(2) });
      };
      S.kare = function (dt) {
        if (!V) return; if (T.gidiyor) t += dt / GUN; var H = hedef(), u = 1 - Math.exp(-dt * 13), oyna = false, k, d; for (k in H) { d = fark(H[k], V[k]); if (Math.abs(d) < .02) { if (d) { V[k] = H[k]; oyna = true; } } else { V[k] += d * (k === 'boy' ? 1 - Math.exp(-dt * 4) : u); oyna = true; } }
        function git(v, h, hiz) { if (v === h) return v; oyna = true; return v < h ? Math.min(h, v + dt * hiz) : Math.max(h, v - dt * hiz); } o2 = git(o2, D.iki ? 1 : 0, 4); if (D.iki) r2 = git(r2, BOY2[D.iki], 2.4); p1 = git(p1, D.perde === 1 ? 1 : 0, 1.7); p2 = git(p2, D.perde === 2 ? 1 : 0, 1.7);
        if (ulke !== D.ulke) { oyna = true; kapa = Math.min(1, kapa + dt * 5); if (kapa === 1) { ulke = D.ulke; P.ulke(ulke); } } else kapa = git(kapa, 0, 4); if (oyna) S.ciz();
      };
      /* sınama ve merak için: kurulan göğün hesabı (derece) */
      S.durum = function (d, gun) { d = d || D; gun = gun || 0; var en = ULKE[d.ulke].en, c = d.cocuk + gun * 360, L = [['ay', HIZ]]; if (d.iki) L.push(['ay2', HIZ2]); return { gunes: yukseklik(en, c - d.gunes), aylar: L.map(function (q) { var a = d[q[0]] + gun * q[1], p = gokYeri(en, c, d.gunes, a); return { ad: q[0], uzanim: norm(a - d.gunes), pay: (1 + p.sz) / 2, yuk: p.yuk, beta: p.beta, kuzey: p.kuzey, x: p.x, y: p.y }; }) }; };
      S.an = function () { return { V: V, t: t, o2: o2, p1: p1, p2: p2, ulke: ulke }; };
      return S;
    }
  }, { gorev: { soru: 'Ay’a dokunmadan göğe hilal nasıl getirirsin?', kur: { ay: 176, gunes: 0, cocuk: 186, ay2: 200 }, kilit: ['ay'] } });

  $('#phet').onclick = function () { A.ac({ baslik: 'PhET: Kütle Çekimi ve Yörüngeler', phet: 'https://phet.colorado.edu/sims/html/gravity-and-orbits/latest/gravity-and-orbits_tr.html' }); };
  A.basla({ dosya: '__AD__', yol: ['Giriş', 'Kavramlar', 'Deney', 'Tartışma'] });
})();

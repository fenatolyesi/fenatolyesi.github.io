/* Mıknatıs ve elektrik: slaytların sahneleri. Yerleri ve sözleri ders/miknatis.html içinde.
   Mıknatıs iki kutup sayılır: Alan çizgileri, pusulalar, bobinden geçen alan ve ampulün ışığı hep aynı hesaptan çıkar. Akım, bobinden geçen alanın bir saniyedeki değişimidir (Faraday).
   Renkler: kırmızı ve mavi mıknatısın iki ucu, yeşil manyetik alan, sarı elektrik ve ışık, mor döndüren güç (rüzgâr, su). */
(function () {
  'use strict';
  var A = window.Sunum, R = A.renk, el = A.el, ver = A.ver, $ = A.$, TAM = Math.PI * 2, YESIL = '#2E9E6B', ACIK = '#A8DCC1', MOR = '#9C86E0', METAL = '#C9D3E6', DEMIR = '#8C9BB5', BAKIR = '#C08457', BAKIR2 = '#8E5B36', TAHTA = '#DDB07A', CAM = '#F7FAFE', ISIK = '#FFE9A6', SU = '#9FD3EE';
  var resim = function (kok) { return $('.resim svg', kok); };
  /* sahneler ada göre de tutulur: Sunum.sar('ad', sn) sahneyi o kadar ileri sarar (öğretmen sayfasının resimleri için) */
  var SAHNE = {}; function sahne(ad, kur) { A.sahne(ad, function (kok) { return SAHNE[ad] = kur(kok); }); } A.sar = function (ad, sn) { for (var t = 0; t < sn; t += 1 / 60) SAHNE[ad].kare(1 / 60); };
  function f1(v) { return Math.round(v * 10) / 10; }
  function yerles(g, x, y, a, s) { ver(g, { transform: 'translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ')' + (a ? ' rotate(' + a.toFixed(2) + ')' : '') + (s === undefined ? '' : ' scale(' + s + ')') }); }
  function karis(a, b, k) { k = A.sinir(k, 0, 1); var s = '#', i; for (i = 1; i < 7; i += 2) s += ('0' + Math.round(parseInt(a.substr(i, 2), 16) * (1 - k) + parseInt(b.substr(i, 2), 16) * k).toString(16)).slice(-2); return s; }
  function yaklas(v, h, dt, hiz) { v += (h - v) * Math.min(1, dt * hiz); return Math.abs(h - v) < 1e-3 ? h : v; }

  /* ================= HESAP ================= */
  /* mıknatısın kutupları ortasından H kadar uzakta. z: halkanın mıknatısın ortasına uzaklığı, r: halkanın yarıçapı. Halkanın içinden geçen alan, 0 ile 2 arası */
  function aki(z, r, H) { return (z + H) / Math.sqrt(r * r + (z + H) * (z + H)) - (z - H) / Math.sqrt(r * r + (z - H) * (z - H)); }
  function akiBobin(z, r, H, n, boy) { for (var t = 0, i = 0; i < n; i++) t += aki(z + ((i + .5) / n - .5) * boy, r, H); return t; }
  /* bir noktadaki alanın yönü ve büyüklüğü; N ucu +x yanında */
  function alanda(x, y, H) { var a = x - H, b = x + H, p = Math.pow(a * a + y * y + 1, -1.5), q = Math.pow(b * b + y * y + 1, -1.5); return [a * p - b * q, y * p - y * q]; }
  /* alan çizgileri: eşit aralıklı n çizginin üst yarısı. Dönen: [{ c, P }], c: çizginin içinde kalan alan (aki ile aynı ölçü) */
  function cizgiler(H, n, uzak) {
    var L = [], i, k; for (i = 0; i < n; i++) {
      var c = (i + .5) * 2 / n, a = Math.acos(1 - c), x = H + 3 * Math.cos(a), y = -3 * Math.sin(a), P = [[H, 0], [x, y]], acik = false;
      for (k = 0; k < 900; k++) { var v = alanda(x, y, H), s = Math.hypot(v[0], v[1]), h = Math.max(1.5, Math.min(12, Math.hypot(x - H, y) * .12)), w = alanda(x + v[0] / s * h / 2, y + v[1] / s * h / 2, H); s = Math.hypot(w[0], w[1]); var x0 = x, y0 = y; x += w[0] / s * h; y += w[1] / s * h; if (x <= 0) { P.push([0, y0 + (y - y0) * x0 / (x0 - x)]); break; } P.push([x, y]); if (Math.hypot(x, y) > uzak) { acik = true; break; } }
      L.push({ c: c, sag: P, acik: acik });
    }
    return L.map(function (q) { var d = function (yon) { var s = function (p, j, x) { return (j ? 'L' : 'M') + f1(p[0] * x) + ' ' + f1(p[1] * yon); }, A1 = q.sag.map(function (p, j) { return s(p, j, 1); }).join(''), B1 = q.sag.map(function (p, j) { return s(p, j, -1); }).join(''); return A1 + B1; }; return { c: q.c, d: d(1) + d(-1) }; });
  }
  /* ampulün ışığı. Isik(): titremesin diye çeyrek saniye bekler, sonra yumuşakça söner (kapak, santral). Isik(1): beklemez, akım kesilince hemen söner; mıknatıs dururken yanık görünmez (2., 6. ve 7. ekran) */
  function Isik(tez) { var B = tez ? 0 : .28, son = tez ? 26 : 6, I = { b: 0, bek: 0, sifir: function () { I.b = I.bek = 0; }, ver: function (h, dt) { I.bek = h >= I.b * .94 ? B : I.bek - dt; if (h > I.b) I.b += (h - I.b) * Math.min(1, dt * 16); else if (I.bek <= 0) I.b += (h - I.b) * Math.min(1, dt * son); if (I.b < .003) I.b = 0; return I.b; } }; return I; }
  function parla(E) { return Math.min(1.15, Math.pow(Math.abs(E), 1.1)); }

  /* ================= ÇİZİM ================= */
  /* çubuk mıknatıs, ortası (0, 0), N ucu sağda. Harfler çizgidir. o.duz: harfsiz */
  function miknatis(ust, boy, h, w, o) {
    o = o || {}; var g = el('g', {}, ust), b = boy / 2, y = h / 2, r = Math.min(6, h * .12), k = h * .24, x = boy * .29;
    el('path', { d: 'M0 ' + -y + 'H' + (-b + r) + 'Q' + -b + ' ' + -y + ' ' + -b + ' ' + (-y + r) + 'V' + (y - r) + 'Q' + -b + ' ' + y + ' ' + (-b + r) + ' ' + y + 'H0Z', fill: R.mavi }, g); el('path', { d: 'M0 ' + -y + 'H' + (b - r) + 'Q' + b + ' ' + -y + ' ' + b + ' ' + (-y + r) + 'V' + (y - r) + 'Q' + b + ' ' + y + ' ' + (b - r) + ' ' + y + 'H0Z', fill: R.kirmizi }, g);
    el('rect', { x: -b, y: -y, width: boy, height: h, rx: r, fill: 'none', stroke: R.ink, 'stroke-width': w }, g); A.cizgi(g, 'M0 ' + -y + 'V' + y, w * .7);
    if (!o.duz) { var N = el('g', {}, g), Z = el('g', {}, g); A.cizgi(N, 'M' + -k * .66 + ' ' + k + 'V' + -k + 'L' + k * .66 + ' ' + k + 'V' + -k, h * .1, '#fff'); A.cizgi(Z, 'M' + k * .68 + ' ' + -k * .62 + 'C' + k * .4 + ' ' + -k * 1.2 + ' ' + -k * .75 + ' ' + -k * 1.2 + ' ' + -k * .68 + ' ' + -k * .5 + 'C' + -k * .6 + ' ' + k * .1 + ' ' + k * .72 + ' ' + -k * .1 + ' ' + k * .7 + ' ' + k * .52 + 'C' + k * .65 + ' ' + k * 1.2 + ' ' + -k * .5 + ' ' + k * 1.2 + ' ' + -k * .72 + ' ' + k * .58, h * .1, '#fff'); g.harf = function (a) { yerles(N, x, 0, -a); yerles(Z, -x, 0, -a); }; g.harf(0); }
    return g;
  }
  /* bobin: ekseni yatay tel sarımı. Arkadaki yarımlar ile öndekiler ayrı katlardadır, mıknatıs aralarından geçer.
     o: x, y ortası, ey: yarı boyu, ex: halkanın yandan görünen yarı eni, alt: uçlar altta. ciz(n, L, dx): n sarım, L uzunluk. uc: tellerin çıktığı iki yer. o.yarim: son sarım yarımdır, ucu öteki yanda kalır */
  function Bobin(arka, on, o) {
    var B = { uc: [[0, 0], [0, 0]] }, p = [[arka, R.ink, 1], [arka, BAKIR2, 0], [on, R.ink, 1], [on, BAKIR, 0]].map(function (q) { return el('path', { fill: 'none', stroke: q[1], 'stroke-linejoin': 'round' }, q[0]); }), sg = o.alt ? -1 : 1;
    B.ciz = function (n, L, dx) {
      var ad = L / n, k = o.k || Math.min(9, ad * .56), d = ['', ''], i, X = o.x + (dx || 0) - L / 2, ex = o.ex || o.ey * .2, Y0 = o.y - sg * o.ey, Y1 = o.y + sg * o.ey, q = .5523, dy = sg * o.ey * q;
      /* yarım sarım: x0'dan x1'e, yanı xy'ye kadar şişer; uçlarında yatay gider, arka ile ön birbirine düzgün bağlanır */
      function yarim(x0, y0, xy, x1, y1, e, u) { return 'M' + f1(x0 - u) + ' ' + f1(y0) + 'L' + f1(x0) + ' ' + f1(y0) + 'C' + f1(x0 + (xy - x0) * q) + ' ' + f1(y0) + ' ' + f1(xy) + ' ' + f1(o.y - e) + ' ' + f1(xy) + ' ' + f1(o.y) + 'S' + f1(x1 + (xy - x1) * q) + ' ' + f1(y1) + ' ' + f1(x1) + ' ' + f1(y1) + 'L' + f1(x1 - u) + ' ' + f1(y1); }
      for (i = 0; i < n; i++) { var a = X + ad * i; d[1] += yarim(a, Y0, a + ad / 4 + ex, a + ad / 2, Y1, dy, .6); if (!o.yarim || i < n - 1) d[0] += yarim(a + ad / 2, Y1, a + ad * .75 - ex, a + ad, Y0, -dy, -.6); }
      B.uc = [[X, Y0], o.yarim ? [X + L - ad / 2, Y1] : [X + L, Y0]];
      p.forEach(function (e, m) { ver(e, { d: d[m > 1 ? 1 : 0], 'stroke-width': m % 2 ? k : k + (o.w || 6) }); }); return B;
    };
    return B;
  }
  /* köşeleri yuvarlak kırık çizgi */
  function yol(P, r) { var d = 'M' + f1(P[0][0]) + ' ' + f1(P[0][1]), i; for (i = 1; i < P.length - 1; i++) { var a = P[i - 1], b = P[i], c = P[i + 1], u = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, v = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1, q = Math.min(r, u / 2, v / 2); d += 'L' + f1(b[0] + (a[0] - b[0]) / u * q) + ' ' + f1(b[1] + (a[1] - b[1]) / u * q) + 'Q' + f1(b[0]) + ' ' + f1(b[1]) + ' ' + f1(b[0] + (c[0] - b[0]) / v * q) + ' ' + f1(b[1] + (c[1] - b[1]) / v * q); } i = P.length - 1; return d + 'L' + f1(P[i][0]) + ' ' + f1(P[i][1]); }
  /* tel: içindeki sarı tanecikler elektriğin gidişini gösterir. ciz(P, kay): kay kadar ilerlemiş */
  function Tel(ust, k, r) {
    var ar = k * 4.6, e = [[R.ink, k + 6], [BAKIR, k], [R.ink, k + 6.5], [R.sari, k + 1.5]].map(function (q) { return el('path', { fill: 'none', stroke: q[0], 'stroke-width': q[1], 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, ust); }); [e[2], e[3]].forEach(function (q) { q.setAttribute('stroke-dasharray', '0.01 ' + (ar - .01)); });
    return { ciz: function (P, kay) { if (P) { var d = yol(P, r || 18); e.forEach(function (q) { q.setAttribute('d', d); }); } var v = ((-(kay || 0)) % ar + ar) % ar; e[2].setAttribute('stroke-dashoffset', v.toFixed(2)); e[3].setAttribute('stroke-dashoffset', v.toFixed(2)); } };
  }
  /* ampul: duyunun ortası (0, 0), cam yukarıda. ciz(b): 0 sönük, 1 parlak; KOR'a kadar yalnız tel kızarır, sonra cam sararır ve ışınlar çıkar. o.kisa: ışınlar kısa, o.duysuz */
  var KOR = .08;
  var KIVRIM = 'M-5-20-10-44-6.7-53-3.3-43 0-53 3.3-43 6.7-53 10-44 5-20';
  function Ampul(ust, x, y, s, o) {
    o = o || {}; var g = el('g', {}, ust), hale = el('circle', { cx: 0, cy: -50, r: 0, fill: ISIK }, g), isin = A.cizgi(g, '', 5, '#F2B211'), cam = A.sekil(g, 'M-10-22C-10-27-12-27.500-16.700-30.100A26 26 0 1 1 16.700-30.100C12-27.500 10-27 10-22Z', CAM, 4), tel = A.cizgi(g, KIVRIM, 2.6), eski = -1;
    el('rect', { x: -10.5, y: -23, width: 21, height: 16, rx: 2, fill: METAL, stroke: R.ink, 'stroke-width': 3.4 }, g); A.cizgi(g, 'M-10-16.500 10-18.500M-10-11.500 10-13.500', 2.4); if (!o.duysuz) el('rect', { x: -20, y: -8.5, width: 40, height: 17, rx: 5, fill: DEMIR, stroke: R.ink, 'stroke-width': 4 }, g); yerles(g, x, y, 0, s);
    return { g: g, ciz: function (b) {
      if (Math.abs(b - eski) < .003 && b) return; eski = b; var k = (b - KOR) / (1 - KOR); ver(cam, { fill: k < .06 ? karis(CAM, '#FFF0C2', k / .06) : karis('#FFF0C2', R.sari, (k - .06) / .7) }); ver(tel, { stroke: karis(R.ink, '#C2410C', b / KOR) }); ver(hale, { r: k <= 0 ? 0 : f1(27 + 17 * Math.min(1, k)) }); var d = '', i, L = (o.kisa ? 9 : 15) * Math.min(1.15, .22 + .8 * k); if (k > .02) for (i = -4; i <= 4; i++) { if (o.kisa && Math.abs(i) > 2) continue; var a = i * Math.PI / 5.4 - Math.PI / 2, c = Math.cos(a), t = Math.sin(a); d += 'M' + f1(c * 36) + ' ' + f1(-50 + t * 36) + 'L' + f1(c * (37 + L)) + ' ' + f1(-50 + t * (37 + L)); } ver(isin, { d: d, opacity: f1(A.sinir((k - .02) * 12, 0, 1)) });
    } };
  }
  /* turuncu tutma yeri, iki yana gider */
  function topuz(ust, r) { var g = el('g', {}, ust); el('circle', { r: Math.max(r * 2, 34), fill: 'transparent' }, g); el('circle', { r: r, fill: R.tut, stroke: R.ink, 'stroke-width': 4 }, g); A.cizgi(g, 'M-8 0H8M-4-4-9 0-4 4M4-4 9 0 4 4', 2.8); return g; }
  /* resmin basılan yeri: görünmez dikdörtgen; altındaki çizimi ders yapar */
  function basilan(ust, x, y, w, h, ad, f) { var g = el('g', { role: 'button', tabindex: 0, 'aria-label': ad }, ust); el('rect', { x: x, y: y, width: w, height: h, fill: 'transparent' }, g); g.style.cursor = 'pointer'; g.addEventListener('click', function (e) { e.stopPropagation(); f(); }); g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); f(); } }); return g; }
  function ray(ust, x0, x1, y, dip, s) { [x0 + 26 * s, x1 - 26 * s].forEach(function (x) { A.kutu(ust, x - 7 * s, y, 14 * s, dip - y, 0, '#B98A52', 4); }); A.kutu(ust, x0, y - 6 * s, x1 - x0, 12 * s, 5 * s, TAHTA, 4); }
  function pil(ust, x, y, s) { var g = el('g', { transform: 'translate(' + x + ' ' + y + ') scale(' + s + ')' }, ust); el('rect', { x: 32, y: -7, width: 8, height: 14, rx: 2, fill: METAL, stroke: R.ink, 'stroke-width': 4 }, g); el('rect', { x: -34, y: -17, width: 67, height: 34, rx: 5, fill: '#fff' }, g); el('path', { d: 'M-34-12Q-34-17-29-17H8V17H-29Q-34 17-34 12Z', fill: '#5B6E94' }, g); el('rect', { x: -34, y: -17, width: 67, height: 34, rx: 5, fill: 'none', stroke: R.ink, 'stroke-width': 4 }, g); A.cizgi(g, 'M8-17V17M14 0H27M20.500-6.500V6.500', 3.6); return g; }

  /* ---- bisikletli: ölçüler çocuğun biriminde (boyu 120). yol: gidilen yol, b: ışık, bak: büyüteçte dinamonun içi görünür ---- */
  var TEK = 26, ARKA = [-31, -TEK], ON = [34, -TEK], GOB = [-2, -23], SELE = [-13, -54], GID = [21, -58];
  function Bisiklet(ust, s, bak) {
    var g = el('g', {}, ust), ic = el('g', { transform: 'scale(' + s + ')' }, g), isik = el('path', { d: 'M33-60 236 0H84L33-54Z', fill: '#FFE28F' }, ic), teker = [ARKA, ON].map(function (t) { var q = el('g', {}, ic), i, d = ''; el('circle', { r: TEK - 2, fill: '#fff', stroke: R.ink, 'stroke-width': 4.6 }, q); for (i = 0; i < 6; i++) d += 'M' + f1(Math.cos(i * Math.PI / 6) * 21) + ' ' + f1(Math.sin(i * Math.PI / 6) * 21) + 'L' + f1(-Math.cos(i * Math.PI / 6) * 21) + ' ' + f1(-Math.sin(i * Math.PI / 6) * 21); A.cizgi(q, d, 1.1, DEMIR); el('circle', { r: 3, fill: R.ink }, q); return q; });
    function boru(P, w, r) { var d = 'M' + P.map(function (p) { return p.join(' '); }).join('L'); A.cizgi(ic, d, w + 2.6); A.cizgi(ic, d, w, r); }
    var pedal = el('g', {}, ic); boru([ARKA, GOB, SELE, ARKA], 3.4, METAL); boru([GOB, [18, -48], SELE], 3.4, METAL); boru([ON, GID], 3.4, METAL); boru([[16, -61], [25, -60]], 2.6, METAL); A.cizgi(ic, 'M-20-56H-6', 6);
    var da = -2.2, dx = ARKA[0] + Math.cos(da) * (TEK + 3.4), dy = ARKA[1] + Math.sin(da) * (TEK + 3.4), sise = el('g', { transform: 'translate(' + f1(dx) + ' ' + f1(dy) + ') rotate(-36)' }, ic); A.cizgi(ic, 'M' + f1(dx - 9) + ' ' + f1(dy - 14) + 'C' + f1(dx - 4) + ' ' + f1(dy - 27) + ' -34-58 -26-46S6-40 16-50 26-56 29-57', 1.8); el('rect', { x: -5.5, y: -21, width: 11, height: 16, rx: 2.5, fill: METAL, stroke: R.ink, 'stroke-width': 2.4 }, sise); el('rect', { x: -3.4, y: -5.5, width: 6.8, height: 8, rx: 2, fill: R.ink }, sise);
    var lamba = el('path', { d: 'M26-61H32Q35-61 35-57.500T32-54H26Z', stroke: R.ink, 'stroke-width': 2, 'stroke-linejoin': 'round' }, ic), kisi = el('g', {}, ic), kol = el('g', {}, ic), icinde = null;
    if (bak) { var BX = bak.x, BY = bak.y, r = bak.r, a = Math.atan2((dy - 8) * s - BY, (dx - 6) * s - BX), q = [(dx - 6) * s - Math.cos(a) * 15 * s, (dy - 8) * s - Math.sin(a) * 15 * s]; A.cizgi(g, 'M' + f1(BX + Math.cos(a) * r) + ' ' + f1(BY + Math.sin(a) * r) + 'L' + f1(q[0]) + ' ' + f1(q[1]), 5); el('circle', { cx: f1((dx - 6) * s), cy: f1((dy - 8) * s), r: 15 * s, fill: 'none', stroke: R.ink, 'stroke-width': 5 }, g); el('circle', { cx: BX, cy: BY, r: r, fill: '#fff', stroke: R.ink, 'stroke-width': 6 }, g); icinde = Uretec(g, BX, BY, r * .82); }
    return { g: g, ciz: function (x, y, yolu, b) {
      yerles(g, x, y); ver(isik, { opacity: (Math.min(1, b) * .9).toFixed(3) }); ver(lamba, { fill: karis('#E3E9F2', R.sari, b * 1.6) }); teker.forEach(function (t, i) { var c = i ? ON : ARKA; yerles(t, c[0], c[1], yolu / (TEK * s) * 180 / Math.PI % 360); });
      var p = yolu / (TEK * s) * .5, P = function (q) { return [GOB[0] + Math.cos(q) * 8.5, GOB[1] + Math.sin(q) * 8.5]; }, u = P(p), v = P(p + Math.PI); pedal.textContent = ''; el('circle', { cx: GOB[0], cy: GOB[1], r: 5, fill: '#fff', stroke: R.ink, 'stroke-width': 2.4 }, pedal); A.cizgi(pedal, 'M' + f1(u[0]) + ' ' + f1(u[1]) + 'L' + f1(v[0]) + ' ' + f1(v[1]), 2.8);
      kisi.innerHTML = A.cocuk({ ust: '#7259B8', kal: [-13, -60], om: [6, -90], el: [[20, -62], [21, -62]], ayak: [[v[0] - 3, v[1] + 1], [u[0] - 3, u[1] + 1]] }); if (icinde) icinde(yolu / (TEK * s) * 3, 1);
    } };
  }
  /* küçük üreteç: iki bobin parçası arasında dönen mıknatıs */
  function Uretec(ust, x, y, r) {
    var g = el('g', { transform: 'translate(' + x + ' ' + y + ') scale(' + r / 100 + ')' }, ust); [-1, 1].forEach(function (s) { el('rect', { x: s * 80 - 15, y: -20, width: 30, height: 40, rx: 3, fill: DEMIR, stroke: R.ink, 'stroke-width': 6 }, g); [-1, 0, 1].forEach(function (i) { el('rect', { x: s * 80 - 6 + i * 11, y: -34, width: 11, height: 68, rx: 5, fill: BAKIR, stroke: R.ink, 'stroke-width': 5 }, g); }); });
    var m = miknatis(g, 104, 38, 6, { duz: true }); el('circle', { r: 6, fill: '#fff', stroke: R.ink, 'stroke-width': 5 }, g); return function (a, k) { yerles(m, 0, 0, a * 180 / Math.PI % 360); g.style.opacity = k; };
  }

  /* ---- 1. Kapak ve 11. Kapanış: hızlanıp yavaşlayan bisiklet; lambası da onunla parlar, kısılır ---- */
  function gezinti(kok, yatay, dik) {
    var svg = resim(kok), Q, B, t = 0, x = 0, arka, V, isik = Isik();
    function ciz() { B.ciz(Q.x, Q.y, x, isik.b); var ar = Q.ar, o = -(x * .5) % ar; arka.setAttribute('transform', 'translate(' + o.toFixed(1) + ' 0)'); Q.serit.setAttribute('transform', 'translate(' + (-x % Q.ser).toFixed(1) + ' 0)'); }
    return {
      boy: function () {
        V = A.tuval(svg, yatay.boy, dik.boy); Q = V.dik ? dik : yatay; Q.ar = Q.s * 230; Q.ser = Q.s * 60; arka = el('g', {}, svg); var i, X, k = Q.s;
        for (i = -5; i < 9; i++) { X = i * Q.ar + Q.ar * .2; [[0, 1], [Q.ar * .42, .72]].forEach(function (q) { var s = k * q[1], x0 = X + q[0]; el('rect', { x: x0 - 4 * s, y: Q.y - 44 * s, width: 8 * s, height: 44 * s, fill: '#D3DBE8' }, arka); el('circle', { cx: x0, cy: Q.y - 66 * s, r: 32 * s, fill: '#E1E8F1' }, arka); }); }
        el('rect', { x: -900, y: Q.y, width: V.w + 1800, height: V.h * 2, fill: R.zemin }, svg); A.cizgi(svg, 'M-900 ' + Q.y + 'H' + (V.w + 900), 5); Q.serit = el('g', {}, svg); var d = ''; for (i = -20; i < 60; i++) d += 'M' + i * Q.ser + ' ' + (Q.y + 17 * k) + 'h' + Q.ser * .42; A.cizgi(Q.serit, d, 3.4 * k, '#B9C5DA'); B = Bisiklet(svg, k, Q.bak); isik.b = .9; ciz();
      },
      git: function () { t = 0; isik.b = .9; ciz(); }, kare: function (dt) { if (A.az) return; t += dt; var v = .56 + .44 * Math.cos(t * .62); x += v * dt * 62 * Q.s; isik.ver(Math.pow(v, 1.4), dt); ciz(); }
    };
  }
  sahne('kapak', function (kok) { return gezinti(kok, { boy: [1366, 470], x: 860, y: 338, s: 2.3 }, { boy: [480, 400], x: 200, y: 262, s: 1.5 }); });
  sahne('kapanis', function (kok) { return gezinti(kok, { boy: [1366, 420], x: 700, y: 296, s: 1.95, bak: { x: -330, y: -120, r: 92 } }, { boy: [480, 330], x: 270, y: 218, s: 1.3, bak: { x: -172, y: -96, r: 58 } }); });

  /* ---- 2. Tahmin: çocuk mıknatısın duracağı yerleri işaretler; mıknatıs hepsinde durur, sonra rayın sonuna gider ---- */
  sahne('isinma', function (kok) {
    var svg = resim(kok), V, Q, g, mik, bob, amp, tel, x, eski, isik = Isik(1), kay = 0, plan = null, t = 0, T = A.tahmin(svg, { uzak: 150, w: 11, yer: function (k) { return { x: Q.x0 + k * (Q.x1 - Q.x0), y: Q.ray }; } });
    function F(X) { return akiBobin(X - Q.cx, Q.ey, Q.H, 6, Q.L); }
    /* duraklar arası yolculuk: her biri yumuşak kalkar, yumuşak durur */
    function planla() { var L = T.isaret.map(function (i) { return Q.x0 + i.k * (Q.x1 - Q.x0); }), a = Q.x0, z = 0; if (!L.length) L = [.24, .5, .76].map(function (k) { return Q.x0 + k * (Q.x1 - Q.x0); }); L.sort(function (p, q) { return p - q; }); var bek = L.length > 4 ? .95 : 1.15; plan = []; L.concat(Q.x1).forEach(function (b) { var s = Math.abs(b - a) < 1 ? 0 : .25 + Math.abs(b - a) / Q.s / 700; plan.push([z, s, a, b]); z += s + bek; a = b; }); plan.son = z - bek; t = 0; }
    function nerede() { var i = plan.length - 1; while (i && plan[i][0] > t) i--; var p = plan[i]; return p[2] + (p[3] - p[2]) * (p[1] ? A.yumusak((t - p[0]) / p[1]) : 1); }
    function ciz() { yerles(mik, x, Q.cy); amp.ciz(isik.b); tel[0].ciz(null, kay); tel[1].ciz(null, -kay); }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 350], [480, 320]); Q = V.dik ? { s: .66, cx: 240, cy: 210, x0: 52, x1: 428 } : { s: 1, cx: 620, cy: 232, x0: 120, x1: 1120 }; var s = Q.s; Q.ey = 62 * s; Q.H = 62 * s; Q.L = 132 * s; Q.ray = Q.cy + 34 * s; var arka = el('g', {}, svg), orta = el('g', {}, svg), on = el('g', {}, svg);
        bob = Bobin(arka, on, { x: Q.cx, y: Q.cy, ey: Q.ey, k: 9 * s }).ciz(6, Q.L); ray(orta, V.dik ? 4 : 30, V.dik ? 476 : 1210, Q.ray, V.dik ? 292 : 326, s); mik = miknatis(orta, 148 * s, 54 * s, 4.5); var ay = Q.cy - 100 * s; tel = [Tel(on, 7 * s + .5), Tel(on, 7 * s + .5)]; tel[0].ciz([bob.uc[0], [bob.uc[0][0], ay + 0], [Q.cx - 24 * s, ay]], 0); tel[1].ciz([bob.uc[1], [bob.uc[1][0], ay + 0], [Q.cx + 24 * s, ay]], 0); amp = Ampul(on, Q.cx, ay, 1.32 * s); g = el('g', {}, svg); x = Q.x0; eski = F(x); ciz();
      },
      git: function (k, canli) { plan = null; isik.sifir(); kay = 0; x = k ? Q.x1 : Q.x0; if (k && canli) { planla(); x = Q.x0; A.beklet(); } eski = F(x); T.ciz(g); ciz(); },
      kare: function (dt) { if (!dt) return; if (plan) { t += dt; x = nerede(); if (t > plan.son + .8) { plan = null; x = Q.x1; A.goster(); } } var y = F(x); kay += (y - eski) * 9; isik.ver(parla((y - eski) / dt / 26), dt); eski = y; ciz(); }
    };
  });

  /* ---- 3. Havada duran ataş; sonra pusulalar ve alan çizgileri. Ataş ipe bağlı bir sarkaç gibi davranır, kuvveti mıknatısın yakın ucundan gelir ---- */
  function atasCiz(ust, s) { var g = el('g', {}, ust), d = 'M4-9V11A5 5 0 0 1-6 11V-13A7.500 7.500 0 0 1 9-13V14A10 10 0 0 1-11 14V-6'; A.cizgi(g, d, 6.4).setAttribute('transform', 'scale(' + s + ')'); A.cizgi(g, d, 2.6, METAL).setAttribute('transform', 'scale(' + s + ')'); return g; }
  sahne('atas', function (kok) {
    var svg = resim(kok), V, Q, mik, ip, ats, t = 0, a = 0, v = 0, P = [], cz, goster = 0, hedef = 0, kat;
    function ciz() { var x = Q.x + Q.gen * Math.sin(t * .8), i; yerles(mik, x, Q.my, 90); yerles(cz, x, Q.my, 90); ver(kat, { opacity: goster.toFixed(3) }); var ux = Q.x + Math.sin(a) * Q.ip, uy = Q.masa - Math.cos(a) * Q.ip; ver(ip, { d: 'M' + Q.x + ' ' + Q.masa + 'L' + f1(ux) + ' ' + f1(uy) }); yerles(ats, ux + Math.sin(a) * 24 * Q.s, uy - Math.cos(a) * 24 * Q.s, a * 180 / Math.PI, Q.s); for (i = 0; i < P.length; i++) yerles(P[i].ig, 0, 0, P[i].a * 180 / Math.PI); }
    function ilerle(dt) {
      if (!A.az) t += dt; var x = Q.x + Q.gen * Math.sin(t * .8), h = Math.min(dt, .05) / 4, i, k; for (k = 0; k < 4; k++) { var ux = Q.x + Math.sin(a) * (Q.ip + 40 * Q.s), uy = Q.masa - Math.cos(a) * (Q.ip + 40 * Q.s), dx = x - ux, dy = Q.my + 55 * Q.s - uy, yon = Math.atan2(dx, -dy); v += (Math.sin(yon - a) * 60 + Math.sin(a) * 9 - 5 * v) * h; a += v * h; }
      goster = yaklas(goster, hedef, dt, 3); P.forEach(function (p) { var A1 = hedefi(p, x), d = Math.atan2(Math.sin(A1 - p.a), Math.cos(A1 - p.a)); if (!hedef) return; p.v += (d * 60 - 7 * p.v) * Math.min(dt, .03); p.a += p.v * Math.min(dt, .03); });
    }
    /* mıknatısın N ucu aşağıda: resmin (x, y)'si mıknatısın kendi eksenine çevrilir. Dünya'nın alanı katılmaz: iğneler çizgilere tam uyar */
    function hedefi(p, x) { var b = alanda(p.y - Q.my, -(p.x - x), 46 * Q.s); return Math.atan2(b[0], -b[1]); }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 440], [480, 400]); Q = V.dik ? { s: .74, x: 240, my: 84, masa: 366, ip: 118, gen: 26, y: [[92, 60], [92, 170], [388, 60], [388, 170], [130, 290], [350, 290]], r: 30 } : { s: 1, x: 620, my: 82, masa: 408, ip: 162, gen: 46, y: [[400, 70], [400, 210], [840, 70], [840, 210], [230, 130], [1010, 130], [460, 340], [780, 340]], r: 38 };
        kat = el('g', {}, svg); var kes = el('clipPath', { id: 'atkes' }, svg); el('rect', { x: V.dik ? 0 : 90, y: -14, width: V.dik ? 480 : 1060, height: Q.masa + 10 }, kes); cz = el('g', {}, el('g', { 'clip-path': 'url(#atkes)' }, kat)); cizgiler(46 * Q.s, 10, 900).forEach(function (q) { A.cizgi(cz, q.d, 4, ACIK); });
        P = Q.y.map(function (y) { var g = el('g', { transform: 'translate(' + y[0] + ' ' + y[1] + ') scale(' + Q.r / 38 + ')' }, kat), ig; el('circle', { r: 36, fill: '#fff', stroke: R.ink, 'stroke-width': 5 }, g); ig = el('g', {}, g); A.sekil(ig, 'M0-9 27 0 0 9Z', R.kirmizi, 3); A.sekil(ig, 'M0-9-27 0 0 9Z', R.mavi, 3); el('circle', { r: 3.4, fill: '#fff', stroke: R.ink, 'stroke-width': 2.6 }, ig); return { x: y[0], y: y[1], ig: ig, a: -Math.PI / 2, v: 0 }; });
        var u = V.dik ? 440 : 820; A.kutu(svg, Q.x - u / 2, Q.masa, u, 20, 4, TAHTA, 5); [-1, 1].forEach(function (k) { A.kutu(svg, Q.x + k * (u / 2 - 50) - 9, Q.masa + 20, 18, V.dik ? 20 : 26, 0, '#B98A52', 5); }); el('path', { d: 'M' + (Q.x - 13) + ' ' + Q.masa + 'q13-20 26 0Z', fill: DEMIR, stroke: R.ink, 'stroke-width': 4 }, svg);
        ip = A.cizgi(svg, '', 3.4); ats = atasCiz(svg, 1.1); mik = miknatis(svg, 118 * Q.s, 58 * Q.s, 5); mik.harf(90); a = v = 0; for (var i = 0; i < 90; i++) ilerle(.03); t = 0; ciz();
      },
      git: function (k, canli) { hedef = k ? 1 : 0; if (!canli || !k) { goster = hedef; P.forEach(function (p) { p.a = k ? hedefi(p, Q.x) : -Math.PI / 2; p.v = 0; }); } ciz(); }, kare: function (dt) { ilerle(dt); ciz(); }
    };
  });

  /* ---- 4. Elektrikten mıknatıs: sarım, pil ve çubuk; güçle orantılı sayıda ataş tutar ---- */
  var SARIM = [4, 8, 12];
  function tutar(q) { return Math.min(9, Math.round(SARIM[q.n] * q.p * (q.c ? .1 : 1) / 2.7)); } A.tutar = tutar;          // tahta çubuklu bobinin alanı demirliye göre çok zayıftır
  sahne('sarim', function (kok) {
    var svg = resim(kok), V, L = [], elle = false;
    function birim(no, cx, s) {
      var q = { n: no ? 2 : 0, p: 1, c: 0, bag: 0, no: no, cx: cx, s: s, kay: 0, lev: 1 }, g = el('g', { transform: 'translate(' + cx + ' 0) scale(' + s + ')' }, svg); q.arka = el('g', { transform: 'rotate(90)' }, g); q.cubuk = el('g', {}, g); q.on = el('g', { transform: 'rotate(90)' }, g); q.telg = el('g', {}, g); q.pilg = el('g', {}, g); q.lever = el('g', {}, g); q.masa = 344; q.anah = basilan(g, -182, 30, 84, 116, 'Anahtar', function () { q.bag = 1 - q.bag; say(q); });
      q.bob = Bobin(q.arka, q.on, { x: 142, y: 0, ey: 36, ex: 9, yarim: true, w: 5 }); q.tel = [Tel(q.telg, 7), Tel(q.telg, 7)]; A.kutu(g, -150, q.masa, 300, 16, 4, TAHTA, 5);
      q.at = []; var X = [-6, -96, 74, -52, 34, 108, -122, 58, -30], AC = [82, 96, 101, 78, 94, 85, 88, 100, 90]; for (var i = 0; i < 9; i++) { var sut = [0, -1, 1][i % 3], sat = Math.floor(i / 3); q.at.push({ g: atasCiz(g, .92), x: X[i], y: q.masa - 11, a: AC[i], x0: X[i], a0: AC[i], X: sut * 23, Y: 205 + 23 + sat * 33, A: sut * -4 + (sat % 2 ? 5 : -3), v: 0, gec: 0, tut: false }); }
      var b = V.dik ? 21 : 31, w = b * 4.7, dg = function (i, f) { return A.dugme(svg, V.dik ? cx : cx + 222 * s, V.dik ? 324 + i * 55 : 112 + i * 66, '', f, { b: b, w: V.dik ? 170 : w }); };
      q.d = [dg(0, function () { q.n = (q.n + 1) % 3; kur(q); }), dg(1, function () { q.p = q.p % 3 + 1; kur(q); }), dg(2, function () { q.c = 1 - q.c; kur(q); })]; L.push(q); kur(q); return q;
    }
    function kur(q) {
      q.bob.ciz(SARIM[q.n], 104); q.cubuk.textContent = ''; A.kutu(q.cubuk, -19, 76, 38, 129, 4, q.c ? TAHTA : DEMIR, 5); if (q.c) A.cizgi(q.cubuk, 'M-7 86V196M7 92V188', 2.4, '#A97B45'); q.pilg.textContent = ''; for (var i = 0; i < q.p; i++) pil(q.pilg, (i - (q.p - 1) / 2) * 73, 26, 1);
      var u = q.p * 36.5, a = q.bob.uc; q.P = [[[u + 2, 26], [132, 26], [132, a[0][0]], [-a[0][1], a[0][0]]], [[-u + 2, 26], [-132, 26], [-132, 62]], [[-132, 112], [-132, a[1][0]], [-a[1][1], a[1][0]]]]; if (!q.tel[2]) q.tel.push(Tel(q.telg, 7)); q.tel.forEach(function (t, i) { t.ciz(q.P[i], 0); });
      q.d[0].yaz(SARIM[q.n] + ' sarım'); q.d[1].yaz(q.p + ' pil'); q.d[2].yaz(q.c ? 'tahta' : 'demir'); say(q); ciz(q);
    }
    function say(q) { var n = q.bag ? tutar(q) : 0, k = 0; q.at.forEach(function (c, i) { var t = i < n; if (t !== c.tut) { c.tut = t; c.v = 0; c.gec = t ? .05 + k++ * .09 : 0; } }); }
    function yurut(q, dt) {
      q.lev = yaklas(q.lev, q.bag ? 0 : 1, dt, 10); if (q.bag) q.kay += dt * 34 * q.p; q.at.forEach(function (c) { if (c.gec > 0) { c.gec -= dt; return; } if (c.tut) { var h = Math.min(1, dt * 8); c.x += (c.X - c.x) * h; c.y += (c.Y - c.y) * h; c.a += (c.A - c.a) * h; } else { c.v += 1500 * dt; c.y = Math.min(q.masa - 11, c.y + c.v * dt); if (c.y === q.masa - 11) c.v = 0; var z = Math.min(1, dt * 9); c.x += (c.x0 - c.x) * z; c.a += (c.a0 - c.a) * z; } });
    }
    function ciz(q) { q.at.forEach(function (c) { yerles(c.g, c.x, c.y, c.a); }); q.tel[0].ciz(null, q.kay); q.tel[1].ciz(null, -q.kay); q.tel[2].ciz(null, -q.kay); q.lever.textContent = ''; var l = el('g', { transform: 'translate(-132 112) rotate(' + f1(-34 * q.lev) + ')' }, q.lever); A.cizgi(l, 'M0 0V-48', elle ? 19 : 11); A.cizgi(l, 'M0 0V-48', elle ? 12 : 5, elle ? R.tut : '#fff'); [62, 112].forEach(function (y) { el('circle', { cx: -132, cy: y, r: 7.5, fill: METAL, stroke: R.ink, 'stroke-width': 4 }, q.lever); }); q.anah.style.display = elle ? '' : 'none'; q.d.forEach(function (d) { d.g.style.display = elle ? '' : 'none'; }); }
    function otur(q) { q.at.forEach(function (c) { c.gec = 0; if (c.tut) { c.x = c.X; c.y = c.Y; c.a = c.A; } else { c.x = c.x0; c.y = q.masa - 11; c.a = c.a0; } }); q.lev = q.bag ? 0 : 1; }
    return {
      boy: function () { V = A.tuval(svg, [1240, 366], [480, 466]); L = []; if (V.dik) { birim(0, 124, .76); birim(1, 362, .76); } else { birim(0, 290, 1); birim(1, 860, 1); } },
      git: function (k, canli) { var e = k > 1; if (e !== elle || !canli) { elle = e; if (!canli || k < 2) L.forEach(function (q) { q.n = q.no ? 2 : 0; q.p = 1; q.c = 0; }); } if (!canli || k < 2) L.forEach(function (q) { q.bag = k ? 1 : 0; }); L.forEach(function (q) { kur(q); if (!canli && k) otur(q); ciz(q); }); /* Geri ile pil ayrılınca ataşlar düşer */ },
      kare: function (dt) { L.forEach(function (q) { yurut(q, dt); ciz(q); }); }
    };
  });

  /* ---- 5. Mıknatıstan elektrik: ibre akımı gösterir; sarı çentik ibrenin en uzağa gittiği yerdir ---- */
  function Ibre(ust, x, y, r) {
    var g = el('g', { transform: 'translate(' + x + ' ' + y + ') scale(' + r / 80 + ')' }, ust), i, d = ''; el('path', { d: 'M-92 14V0A92 92 0 0 1 92 0V14Q92 24 82 24H-82Q-92 24-92 14Z', fill: '#fff', stroke: R.ink, 'stroke-width': 5, 'stroke-linejoin': 'round' }, g);
    for (i = -4; i <= 4; i++) { var a = i * .27; d += 'M' + f1(Math.sin(a) * 68) + ' ' + f1(-Math.cos(a) * 68) + 'L' + f1(Math.sin(a) * (i ? 77 : 81)) + ' ' + f1(-Math.cos(a) * (i ? 77 : 81)); } A.cizgi(g, d, 4, DEMIR); var cen = [0, 1].map(function () { return el('path', { fill: 'none', stroke: R.sari, 'stroke-width': 13 }, g); }), ig = el('g', {}, g); A.cizgi(ig, 'M0 6V-62', 6); el('circle', { r: 9, fill: R.ink }, g);
    var I = { a: 0, v: 0, en: [0, 0], sifir: function () { I.a = I.v = 0; I.en = [0, 0]; }, ver: function (h, dt) { var n = Math.ceil(dt * 240), k = dt / n; while (n-- > 0) { I.v += ((h - I.a) * 420 - 34 * I.v) * k; I.a += I.v * k; } if (Math.abs(I.a) < 1e-4 && Math.abs(I.v) < 1e-3) I.a = I.v = 0; I.en = [Math.min(I.en[0], I.a), Math.max(I.en[1], I.a)]; }, ciz: function () { ver(ig, { transform: 'rotate(' + (I.a * 62).toFixed(2) + ')' }); cen.forEach(function (c, j) { var u = I.en[j] * 1.08, s = Math.abs(u); ver(c, { d: s < .03 ? '' : 'M0-52A52 52 0 0 ' + j + ' ' + f1(Math.sin(u) * 52) + ' ' + f1(-Math.cos(u) * 52) }); }); } };
    return I;
  }
  /* mıknatıs uzun bir çubuğun ucundadır: çubuk bobinin içinden geçer, tutma yeri hep bobinin solunda kalır. Mıknatıs bobinin öteki yanına bütünüyle çıkabilir; gösterge yolun altındadır */
  sahne('ibre', function (kok) {
    var svg = resim(kok), V, L = [], elle = false;
    function birim(no, ox, oy) {
      var d = V.dik, s = d ? .74 : 1, q = { no: no, n: 1, s: s, cx: ox + 388 * s, cy: oy + 84 * s, boy: 230 * s, sur: null }; q.bas = q.cx - 138 * s; q.son = q.cx + 138 * s; q.ey = 54 * s; q.H = 52 * s; var arka = el('g', {}, svg), orta = el('g', {}, svg), on = el('g', {}, svg);
      q.bob = Bobin(arka, on, { x: q.cx, y: q.cy, ey: q.ey, alt: true, yarim: false, w: 5.5 }); q.kol = el('g', {}, orta); q.mk = el('g', {}, orta); q.tel = [Tel(on, d ? 6 : 7), Tel(on, d ? 6 : 7)]; q.ix = q.cx; q.iy = oy + 252 * s; q.ib = Ibre(on, q.ix, q.iy, 80 * s);
      A.cizgi(q.kol, 'M' + -q.boy + ' 0H0', 9 * s + 5); A.cizgi(q.kol, 'M' + -q.boy + ' 0H0', 9 * s, METAL); el('circle', { cx: -q.boy, r: 11 * s, fill: METAL, stroke: R.ink, 'stroke-width': 4 }, q.kol); q.m = miknatis(q.mk, 124 * s, 46 * s, 4.5);
      q.tut = topuz(on, d ? 15 : 19); el('rect', { x: 0, y: -34 * s, width: q.boy + 66 * s, height: 68 * s, fill: 'transparent' }, q.tut); A.tut(svg, q.tut, { ad: no ? 'İkinci mıknatıs' : 'Birinci mıknatıs', al: function (x) { if (q.sur) { q.sur = null; q.h = q.x; } q.dx = x ? x - q.h : 0; q.ib.en = [0, 0]; }, cek: function (x) { q.h = A.sinir(x - q.dx, q.bas, q.son); }, tus: function (y) { q.h = A.sinir(q.h + y * 69 * s, q.bas, q.son); } });
      var b = d ? 21 : 28, bx = ox + (d ? 98 : 126); q.d = [A.dugme(svg, bx, oy + (d ? 142 : 200), '', function () { q.n = (q.n + 1) % 3; sar(q); }, { b: b, w: b * 6.4 }), A.dugme(svg, bx, oy + (d ? 193 : 264), '', function () { q.sur = null; q.don = 1; q.h = q.x > q.cx + 100 * s ? q.son : q.bas; }, { b: b, w: b * 6.4 })]; q.d[1].yaz('ters çevir'); L.push(q); sifir(q);
    }
    function sar(q) {
      q.bob.ciz(SARIM[q.n], 104 * q.s); q.eski = null; q.d[0].yaz(SARIM[q.n] + ' sarım');
      var s = q.s, y = q.cy + q.ey + 21 * s, u = q.bob.uc; q.tel.forEach(function (t, i) { var k = i ? 1 : -1; t.ciz([u[i], [u[i][0], y], [q.cx + k * 122 * s, y], [q.cx + k * 122 * s, q.iy + 8 * s], [q.cx + k * 90 * s, q.iy + 8 * s]], 0); });
    }
    function sifir(q) { q.n = 1; q.a = 0; q.don = 0; q.x = q.h = q.bas; q.sur = null; q.kay = 0; q.ib.sifir(); sar(q); }
    /* ters çevirme yalnız bobinin dışında olur: mıknatıs önce en yakın uca gider, orada döner, sonra elin olduğu yere gelir. Dönerken bobindeki alan cos ile değişir, bu da ibreyi oynatır */
    function yurut(q, dt) {
      if (!dt) return; if (q.sur) { q.sur.t += dt; var k = Math.min(1, q.sur.t / q.sur.s); q.x = q.h = q.bas + (q.cx - q.bas) * A.yumusak(k); if (k >= 1) q.sur = null; } else { var en = 950 * q.s * dt, yer = q.don ? q.don > 1 ? q.x : q.x > q.cx + 100 * q.s ? q.son : q.bas : q.h; q.x += A.sinir((yer - q.x) * Math.min(1, dt * 26), -en, en); if (q.don === 1 && Math.abs(q.x - yer) < 1) { q.x = yer; q.don = 2; q.a0 = q.a; q.dt = 0; } }
      if (q.don > 1) { q.dt = Math.min(1, q.dt + dt / .5); q.a = q.a0 + 180 * A.yumusak(q.dt); if (q.dt >= 1) { q.a = (q.a0 + 180) % 360; q.don = 0; } }
      var F = akiBobin(q.x - q.cx, q.ey, q.H, SARIM[q.n], 104 * q.s) * Math.cos(q.a * Math.PI / 180), E = q.eski === null ? 0 : (F - q.eski) / dt; if (q.eski !== null) q.kay += (F - q.eski) * 5; q.eski = F; q.ib.ver(Math.tanh(E / 48), dt);
    }
    function ciz(q) { yerles(q.mk, q.x, q.cy, q.a); q.m.harf(q.a); yerles(q.kol, q.x, q.cy); yerles(q.tut, q.x - q.boy, q.cy); q.tut.style.display = elle ? '' : 'none'; q.d.forEach(function (d) { d.g.style.display = elle ? '' : 'none'; }); q.tel[0].ciz(null, -q.kay); q.tel[1].ciz(null, q.kay); q.ib.ciz(); }
    return {
      boy: function () { V = A.tuval(svg, [1240, 292], [480, 442]); L = []; if (V.dik) { birim(0, 18, 4); birim(1, 18, 228); } else { birim(0, 0, 2); birim(1, 622, 2); } },
      /* Siz deneyin: mıknatıslar girdikleri yerde kalır, çocuk oradan sürdürür */
      git: function (k, canli) { elle = k > 1; if (!canli || k < 2) L.forEach(sifir); if (k === 1) L.forEach(function (q) { if (canli) q.sur = { t: -.15, s: q.no ? .5 : 3 }; else { q.x = q.h = q.cx; q.ib.en = [0, q.no ? .95 : .3]; } }); L.forEach(ciz); },
      kare: function (dt) { L.forEach(function (q) { yurut(q, dt); ciz(q); }); }
    };
  });

  /* ---- 6. Bobinden geçen alan ve ampul yan yana: sütun alanın çokluğu, ışık onun değişimi ---- */
  sahne('cizgiler', function (kok) {
    var svg = resim(kok), V, Q, C = [], grup, mik, bob, amp, tel, sutun, t = 0, x, eski, isik = Isik(1), kay = 0;
    function F(X) { return aki(Q.cx - X, Q.ey, Q.H); }
    function yer() { var u = t % 6.4, k = u < .95 ? A.yumusak(u / .95) : u < 3.5 ? 1 : u < 4.45 ? 1 - A.yumusak((u - 3.5) / .95) : 0; return Q.x0 + (Q.cx - Q.x0) * k; }
    function ciz() { yerles(mik, x, Q.cy); yerles(grup, x, Q.cy); var f = F(x), h = Math.max(0, f / 1.5) * Q.sh; C.forEach(function (c) { var o = A.yumusak((f - c.c) / .09 + .5); if (Math.abs(o - c.o) > .004 || (o !== c.o && (o === 0 || o === 1))) { c.o = o; ver(c.e, { opacity: o.toFixed(3) }); } }); ver(sutun, { y: Q.sy - h, height: h }); amp.ciz(isik.b); tel[0].ciz(null, kay); tel[1].ciz(null, -kay); }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 390], [480, 420]); Q = V.dik ? { s: .62, cx: 214, cy: 132, x0: 64, kes: [0, 0, 480, 262], ax: 150, ay: 398, as: 1.15, sx: 330, sy: 404, sh: 118, sw: 52 } : { s: 1, cx: 520, cy: 186, x0: 170, kes: [0, 0, 760, 372], ax: 890, ay: 330, as: 2, sx: 1080, sy: 338, sh: 268, sw: 78 }; var s = Q.s; Q.ey = 88 * s; Q.H = 76 * s; C = [];
        var id = 'czkes', cp = el('clipPath', { id: id }, svg); el('rect', { x: Q.kes[0], y: Q.kes[1], width: Q.kes[2], height: Q.kes[3], rx: 14 }, cp); el('rect', { x: Q.kes[0], y: Q.kes[1], width: Q.kes[2], height: Q.kes[3], rx: 14, fill: '#EEF7F2' }, svg); var arka = el('g', {}, svg), alan = el('g', { 'clip-path': 'url(#' + id + ')' }, svg), on = el('g', {}, svg); grup = el('g', {}, alan);
        var L = cizgiler(Q.H, 12, 1200 * s); L.forEach(function (q) { A.cizgi(grup, q.d, 3 * s + .6, ACIK); }); L.forEach(function (q) { C.push({ c: q.c, o: 0, e: A.cizgi(grup, q.d, 5.4 * s + .6, YESIL) }); C[C.length - 1].e.setAttribute('opacity', 0); }); mik = miknatis(el('g', { 'clip-path': 'url(#' + id + ')' }, svg), 176 * s, 58 * s, 5); on = el('g', {}, svg);
        bob = Bobin(arka, on, { x: Q.cx, y: Q.cy, ey: Q.ey, ex: 20 * s, k: 10 * s, alt: true }).ciz(3, 48 * s); tel = [Tel(on, 8 * s + 1), Tel(on, 8 * s + 1)];
        var u = bob.uc, w = 20 * Q.as; if (V.dik) { tel[0].ciz([u[0], [u[0][0], 290], [Q.ax - w - 24, 290], [Q.ax - w - 24, Q.ay], [Q.ax - w, Q.ay]], 0); tel[1].ciz([u[1], [u[1][0], Q.ay], [Q.ax + w, Q.ay]], 0); } else { tel[0].ciz([u[0], [u[0][0], 380], [Q.ax + w + 30, 380], [Q.ax + w + 30, Q.ay], [Q.ax + w, Q.ay]], 0); tel[1].ciz([u[1], [u[1][0], Q.ay], [Q.ax - w, Q.ay]], 0); }
        amp = Ampul(on, Q.ax, Q.ay, Q.as); A.kutu(svg, Q.sx, Q.sy - Q.sh, Q.sw, Q.sh, 8, '#fff', 5); sutun = el('rect', { x: Q.sx + 5, width: Q.sw - 10, fill: YESIL }, svg); el('rect', { x: Q.sx, y: Q.sy - Q.sh, width: Q.sw, height: Q.sh, rx: 8, fill: 'none', stroke: R.ink, 'stroke-width': 5 }, svg); x = Q.x0; eski = F(x); ciz();
      },
      git: function (k, canli) { if (k < 2 || !canli) { t = k && !canli ? 2.4 : 0; x = k ? yer() : Q.x0; eski = F(x); isik.sifir(); kay = 0; } ciz(); },
      kare: function (dt) { if (!A.k || !dt) return; t += dt; x = yer(); var f = F(x); kay += (f - eski) * 46; isik.ver(parla((f - eski) / dt / 1.5), dt); eski = f; ciz(); }
    };
  });

  /* ---- 7. Mıknatıs durur, bobin gider; sonra ikisi birlikte gider ---- */
  sahne('bobin', function (kok) {
    var svg = resim(kok), V, Q, mik, bob, amp, tel, X = [0, 0], eski, isik = Isik(1), kay = 0, hareket = null, t = 0, onn, arkk, teker;
    function F() { return akiBobin(X[1] - X[0], Q.ey, Q.H, 6, Q.L); }
    /* yol: [mıknatıs, bobin] duraklarının sırası; arada .85 saniyelik yolculuk ve 1,1 saniyelik durak */
    function basla(L) { hareket = L; t = 0; }
    function yurut() { var i = Math.floor(t / 1.95), u = (t - i * 1.95) / .85, k = A.yumusak(u); if (i >= hareket.length - 1) { X = hareket[hareket.length - 1].slice(); hareket = null; return; } X = [0, 1].map(function (j) { return hareket[i][j] + (hareket[i + 1][j] - hareket[i][j]) * k; }); }
    function ciz() { yerles(mik, X[0], 0); yerles(arkk, X[1], 0); yerles(onn, X[1], 0); teker.forEach(function (e) { e.g.setAttribute('transform', 'translate(' + e.x + ' ' + e.y + ') rotate(' + f1((e.m ? X[0] : X[1]) / (13 * Q.s) * 57.3 % 360) + ')'); }); amp.ciz(isik.b); tel[0].ciz(null, kay); tel[1].ciz(null, -kay); }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 400], [480, 330]); Q = V.dik ? { s: .62, cy: 178, ray: 270, M: 150, B: 350, G: 120 } : { s: 1, cy: 222, ray: 366, M: 420, B: 820, G: 330 }; var s = Q.s; Q.ey = 66 * s; Q.H = 62 * s; Q.L = 120 * s; teker = [];
        arkk = el('g', {}, svg); A.kutu(svg, -30, Q.ray, V.w + 60, 14 * s + 2, 0, TAHTA, 5); mik = el('g', {}, svg); onn = el('g', {}, svg); function tk(g, x, m) { var q = el('g', {}, g); el('circle', { r: 13 * s, fill: '#fff', stroke: R.ink, 'stroke-width': 4.5 }, q); A.cizgi(q, 'M' + -9 * s + ' 0H' + 9 * s, 3, DEMIR); teker.push({ g: q, x: x, y: Q.ray - 14 * s, m: m }); }
        var alt = Q.ray - 26 * s; A.cizgi(mik, 'M' + -70 * s + ' ' + Q.cy + 'H' + -150 * s + 'V' + alt, 15 * s + 3); A.cizgi(mik, 'M' + -70 * s + ' ' + Q.cy + 'H' + -150 * s + 'V' + alt, 8 * s, METAL); A.kutu(mik, -194 * s, alt - 12 * s, 88 * s, 18 * s, 4, '#5B6E94', 4.5); tk(mik, -174 * s, 1); tk(mik, -126 * s, 1); el('g', { transform: 'translate(0 ' + Q.cy + ')' }, mik).appendChild(miknatis(mik, 148 * s, 54 * s, 4.5));
        bob = Bobin(arkk, onn, { x: 0, y: Q.cy, ey: Q.ey, k: 9 * s }).ciz(6, Q.L); A.kutu(onn, -84 * s, alt - 16 * s, 168 * s, 20 * s, 4, '#5B6E94', 4.5); [-46, 46].forEach(function (x) { A.kutu(arkk, x * s - 5 * s, Q.cy + Q.ey - 6 * s, 10 * s, alt - Q.cy - Q.ey - 4 * s, 0, METAL, 4); }); tk(onn, -56 * s, 0); tk(onn, 56 * s, 0);
        var ay = Q.cy - 108 * s; tel = [Tel(onn, 7 * s + .5), Tel(onn, 7 * s + .5)]; tel[0].ciz([bob.uc[0], [bob.uc[0][0], ay], [-26 * s, ay]], 0); tel[1].ciz([bob.uc[1], [bob.uc[1][0], ay], [26 * s, ay]], 0); amp = Ampul(onn, 0, ay, 1.32 * s); X = [Q.M, Q.B]; eski = F(); ciz();
      },
      git: function (k, canli) {
        var M = Q.M, B = Q.B, G = Q.G; if (k < 4 || !canli) hareket = null; if (k === 0) X = [M, B]; else if (k === 1) { if (canli) { X = [M, B]; basla([[M, B], [M, M], [M, B], [M, M]]); } else X = [M, M]; } else if (k === 2) { if (!canli || X[1] !== X[0]) X = canli ? X : [M, M]; if (canli && Math.abs(X[1] - M) > 1) basla([X.slice(), [M, M]]); } else if (k === 3) { if (canli) basla((Math.abs(X[1] - M) + Math.abs(X[0] - M) > 1 ? [X.slice()] : []).concat([[M, M], [M + G, M + G], [M, M], [M + G, M + G]])); else X = [M + G, M + G]; } else { if (!canli) X = [M + G, M + G]; }
        if (!canli) isik.sifir(); eski = F(); ciz();
      },
      kare: function (dt) { if (!dt) return; if (hareket) { t += dt; yurut(); } var f = F(); kay += (f - eski) * 9; isik.ver(parla((f - eski) / dt / 26), dt); eski = f; ciz(); }
    };
  });

  /* ================= SANTRAL: 8. ve 10. ekranlar =================
     Çarkı rüzgâr ya da su döndürür: Çarka uygulanan etki güçle artar, çark hızlandıkça azalır. Kayış mıknatısı çarktan kasnak kadar hızlı döndürür.
     Bobindeki gerilim sarım sayısı, bobinden geçen alan ve dönme süratiyle artar. Ampuller yan yana bağlıdır. Harcanan enerji çarkı yavaşlatır: Ampul, sarım, mıknatıs çoğaldıkça çark ağırlaşır.
     Çok zayıf rüzgârda çok güçlü üreteç çarkı neredeyse durdurur, ışık azalır (en uygun yükün iki yanı). */
  var KASNAK = [{ g: 1, ad: 'küçük kasnak' }, { g: 1.35, ad: 'orta kasnak' }, { g: 1.7, ad: 'büyük kasnak' }], CARK = [{ ad: 'rüzgâr', T: 1, W: 6, J: .085, yon: 1 }, { ad: 'su', T: 3.4, W: 4.2, J: .4, yon: -1 }], MIK = [0, 1, 1.6, 2];
  var KY = 80, KL = 84, KARA = 92, KBOS = 9, KATSAYI = .22, PF = .21;                // bobinin yarıçapı, boyu, mıknatısa en yakın yeri, bir basamak uzaklığı; bir ampulü iyice parlatan güç
  function uretec(D) {
    var d0 = KARA + D.ara * KBOS, n = SARIM[D.sarim], t = 0, i, R1 = .012 * n, R2 = 1 / D.ampul;
    for (i = 0; i < 8; i++) { var d = d0 + (i + .5) / 8 * KL * (D.demir ? .4 : 1); t += Math.pow(1 + d * d / KY / KY, -1.5) / 8; }           // demir çekirdek alanı toplar, uzak sarımlara da ulaştırır
    return { K: KATSAYI * n * t * MIK[D.mik] * (D.demir ? 1.3 : 1), R: R1 + R2, pay: R2 / (R1 + R2) };
  }
  function esinti(D) { return .25 + .075 * D.guc; }                                 // en kısa ok hafif bir esinti, en uzunu kuvvetli rüzgâr
  function ampulIsigi(U, om) { var v = U.K * Math.abs(om) / Math.SQRT2 * U.pay / Math.sqrt(PF); return 1.2 * (1 - Math.exp(-Math.pow(v, 2.9) / 1.2)); }          // om: mıknatısın dönme sürati. Az akımda tel ısınmaz, ışık akımla dik artar
  /* göze görünen ışık: .16'nın altında yalnız tel kızarır (KOR), üstünde ampul açıkça yanar */
  function gorunen(b) { return b < .05 ? 0 : b < .16 ? (b - .05) / .11 * KOR : Math.min(1.1, KOR + .92 * Math.pow((b - .16) / .74, .6)); }

  A.deneme({
    ad: 'Santral: çark, kayış, dönen mıknatıs, bobin ve ampuller', bas: 'Çalıştır', dur: 'Durdur',
    sorular: ['Kendi santralini kur. Kurcala, bak ne oluyor.', 'Hafif rüzgârda ampulü yak. Kaç yol bulursun?', 'Ampulleri çoğalt. Başka neler değişiyor?', 'Mıknatısı çoğalt, ışık azalsın. Olur mu?', 'Arkadaşına santral kur: Ampuller yanar mı?'],
    kur: { guc: 5, cark: 0, kasnak: 1, mik: 1, ara: 4, sarim: 1, demir: 0, ampul: 1 },
    kod: [['guc', 0, 10, .5], ['cark', 0, 1, 1], ['kasnak', 0, 2, 1], ['mik', 1, 3, 1], ['ara', 0, 10, .5], ['sarim', 0, 2, 1], ['demir', 0, 1, 1], ['ampul', 1, 4, 1]],
    ayar: [{ ad: 'Mıknatıs', k: 'mik', sec: ['', '1', '2', '3'] }, { ad: 'Sarım', k: 'sarim', sec: ['4', '8', '12'] }, { ad: 'Ampul', k: 'ampul', sec: ['', '1', '2', '3', '4'] }, { ad: 'Demir', k: 'demir' }],
    kipirda: function (T) { return function (k) { T.sahne.oyna(k * 2.5); }; },
    sahne: function (T) {
      var D = T.D, G, svg, S = T.sahne = {}, kat = {}, Y = {}, W = { a: -.5, om: 0, m: .4, el: null, b: 0 }, isik = Isik(), art = 0, canli = false, surukle = false, once = null, sonB = null, zaman = 0;
      var E = { kasnak: KASNAK[D.kasnak].g, mik: D.mik, ara: D.ara, demir: D.demir, cark: D.cark, es: 0, ok: 0, amp: [1, 0, 0, 0], sal: 0, oyun: 0 };           // ekranda görünen değerler, ayarları yumuşakça izler
      var basaAl = T.hazir; T.hazir = function () { if (canli) { canli = false; if (G) { etiket(); S.ciz(); } return; } if (T.gidiyor) sonB = isik.b; basaAl(); };
      S.degis = function (k) { if (!D.mik) D.mik = 1; if (!D.ampul) D.ampul = 1; if (T.gidiyor && k && !surukle) once = isik.b; canli = T.gidiyor && !!k; if (!k) { once = sonB = null; for (var a in { mik: 1, ara: 1, demir: 1, cark: 1 }) E[a] = D[a]; E.kasnak = KASNAK[D.kasnak].g; } };
      function deg(k, v) { if (T.koy(k, v)) T.degisti(k); }
      function tuttu() { if (T.gidiyor) once = isik.b; surukle = true; } function birakti() { surukle = false; }

      S.boy = function (g, s) {
        G = g; svg = s; var bant = Math.max(36, G.yazi * 2), u = Math.min((G.h - bant) / 384, G.en / 1240), en = G.en / u, ek = Math.max(0, en - 1240), rr = G.r / u; Y = { u: u, en: en, rr: rr, yer: Math.min((G.h - bant) / u, 384 + ((G.h - bant) / u - 384) * .72), yz: G.yazi / u }; Y.oy = Y.yer - 372; Y.hx = 336 + ek * .25; Y.hy = Y.oy + 178; Y.mx = Y.hx + 284 + ek * .08; Y.ok0 = 20; Y.okL = Y.hx - 160 - 20 - 2 * rr - 16; Y.as = Math.min(1.25, .9 + ek * .0007); Y.ad = 70 * Y.as / .9; Y.px = en - 40 - 4 * Y.ad;
        var K = el('g', { transform: 'scale(' + u.toFixed(5) + ')' }, svg), yer = Y.yer, hx = Y.hx, hy = Y.hy, mx = Y.mx, i, a, d; el('rect', { x: -10, y: yer, width: en + 20, height: 900, fill: R.zemin }, K); kat.yel = el('path', { fill: 'none', stroke: MOR, 'stroke-width': 5, 'stroke-linecap': 'round' }, K);
        /* rüzgâr çarkı kepçelidir: yandan esen rüzgâr üstteki kepçelerin çukuruna dolar, çarkı gerçekten döndürür */
        kat.ruz = el('g', {}, K); A.sekil(kat.ruz, 'M' + (hx - 8) + ' ' + hy + 'H' + (hx + 8) + 'L' + (hx + 17) + ' ' + yer + 'H' + (hx - 17) + 'Z', '#E3E9F2', 5); kat.kanat = el('g', {}, kat.ruz); for (i = 0; i < 6; i++) { var kp = el('g', { transform: 'rotate(' + (30 + i * 60) + ')' }, kat.kanat); A.cizgi(kp, 'M0 0H96', 12); A.cizgi(kp, 'M0 0H96', 4, METAL); A.sekil(kp, 'M92 0C90 46 150 46 148 0Z', '#fff', 5); el('ellipse', { cx: 120, cy: 0, rx: 28, ry: 9, fill: '#C3CEE2', stroke: R.ink, 'stroke-width': 5 }, kp); }
        /* su çarkı */
        kat.suc = el('g', {}, K); [-64, 64].forEach(function (x) { A.cizgi(kat.suc, 'M' + hx + ' ' + hy + 'L' + (hx + x) + ' ' + yer, 17); A.cizgi(kat.suc, 'M' + hx + ' ' + hy + 'L' + (hx + x) + ' ' + yer, 9, METAL); }); kat.tekne = el('g', {}, kat.suc); kat.kepce = el('g', {}, kat.suc); d = ''; for (i = 0; i < 10; i++) { a = i * TAM / 10; d += 'M' + f1(Math.cos(a) * 104) + ' ' + f1(Math.sin(a) * 104) + 'L' + f1(Math.cos(a) * 146) + ' ' + f1(Math.sin(a) * 146); } A.cizgi(kat.kepce, d, 17); A.cizgi(kat.kepce, d, 8, '#C98F4E'); d = ''; for (i = 0; i < 5; i++) { a = (i + .5) * Math.PI / 5; d += 'M' + f1(Math.cos(a) * 110) + ' ' + f1(Math.sin(a) * 110) + 'L' + f1(-Math.cos(a) * 110) + ' ' + f1(-Math.sin(a) * 110); } A.cizgi(kat.kepce, d, 13); A.cizgi(kat.kepce, d, 5, TAHTA); el('circle', { r: 112, fill: 'none', stroke: R.ink, 'stroke-width': 22 }, kat.kepce); el('circle', { r: 112, fill: 'none', stroke: TAHTA, 'stroke-width': 12 }, kat.kepce);
        kat.su = el('path', { fill: SU, 'fill-opacity': .82, stroke: '#5FA9CF', 'stroke-width': 4 }, kat.suc); kat.dalga = el('path', { fill: 'none', stroke: '#fff', 'stroke-width': 4, 'stroke-linecap': 'round', opacity: .8 }, kat.suc); A.kutu(kat.suc, hx + 166, yer - 84, 14, 84, 2, METAL, 5);
        /* mıknatısın ayağı, kayış, büyük kasnak ve kol */
        A.sekil(K, 'M' + (mx - 9) + ' ' + hy + 'H' + (mx + 9) + 'L' + (mx + 13) + ' ' + (yer - 12) + 'H' + (mx - 13) + 'Z', '#5B6E94', 5); A.kutu(K, mx - 46, yer - 14, 92, 14, 3, '#5B6E94', 5); el('circle', { cx: mx, cy: hy, r: 24, fill: '#fff', stroke: R.ink, 'stroke-width': 5 }, K);
        kat.kay = [[R.ink, 13], ['#5B6E94', 6]].map(function (q) { return el('path', { fill: 'none', stroke: q[0], 'stroke-width': q[1], 'stroke-linejoin': 'round' }, K); }); kat.kay.push(el('path', { fill: 'none', stroke: '#fff', 'stroke-width': 3.4, 'stroke-dasharray': '9 17' }, K));
        kat.kasnak = el('g', {}, K); kat.kd = el('circle', { fill: '#fff', stroke: R.ink, 'stroke-width': 5 }, kat.kasnak); kat.kc = A.cizgi(kat.kasnak, '', 4, DEMIR); el('circle', { r: 7, fill: R.ink }, kat.kasnak); kat.kol = el('g', {}, K); A.cizgi(kat.kol, 'M0 0H78', 14); A.cizgi(kat.kol, 'M0 0H78', 6, METAL); el('circle', { r: 6, fill: '#fff', stroke: R.ink, 'stroke-width': 4 }, kat.kol);
        /* bobin, demiri, arabası, teller, ampuller */
        kat.bg = el('g', {}, K); var b1 = el('g', {}, kat.bg), dem = kat.dem = el('g', {}, kat.bg), b2 = el('g', {}, kat.bg); A.cizgi(kat.tray = el('g', {}, K), 'M' + (mx + KARA - 14) + ' ' + (yer - 3) + 'H' + (mx + KARA + 10 * KBOS + KL + 14), 5, DEMIR); K.insertBefore(kat.tray, kat.bg);
        [18, KL - 18].forEach(function (x) { A.kutu(b1, x - 5, hy + KY - 4, 10, yer - 26 - hy - KY, 0, METAL, 4); }); A.kutu(b1, -8, yer - 26, KL + 16, 18, 4, '#5B6E94', 5); A.kutu(dem, -7, hy - 21, KL + 21, 42, 4, DEMIR, 5); kat.bob = Bobin(b1, b2, { x: KL / 2, y: hy, ey: KY, ex: 11, w: 5 }); [0, KL].forEach(function (x) { A.kutu(b2, x - 5, hy - KY - 12, 10, 2 * KY + 24, 4, '#fff', 4.5); });
        kat.tel = [Tel(K, 6.5), Tel(K, 6.5)]; A.kutu(K, en - 32, Y.oy + 22, 14, yer - Y.oy - 22, 0, '#5B6E94', 5); kat.amp = [0, 1, 2, 3].map(function (n) { var g = el('g', { transform: 'translate(' + (Y.px + (n + .5) * Y.ad) + ' ' + (Y.oy + 66) + ') scale(1 -1)' }, K), p = Ampul(g, 0, 0, Y.as, { kisa: true, duysuz: true }); el('rect', { x: -14, y: -4, width: 28, height: 36, rx: 5, fill: DEMIR, stroke: R.ink, 'stroke-width': 4.5 }, g); p.dis = g; return p; });
        /* ışık sütunu; gri çizgi son değişiklikten önceki ışık */
        var sx = en - 118, sy = yer - 136; Y.sy = sy; Y.sh = 136; A.kutu(K, sx, sy, 42, 136, 5, '#fff', 5); kat.isik = el('rect', { x: sx + 4, width: 34, fill: R.sari }, K); el('rect', { x: sx, y: sy, width: 42, height: 136, rx: 5, fill: 'none', stroke: R.ink, 'stroke-width': 5 }, K); kat.once = el('g', {}, K); A.cizgi(kat.once, 'M' + (sx - 12) + ' 0H' + (sx + 42), 5, DEMIR); A.yazi(kat.once, sx - 20, Y.yz * .34, 'önceki', { b: Y.yz, yer: 'end', renk: '#5B6884' }); A.yazi(K, sx + 21, sy - Y.yz * .5, 'ışık', { b: Y.yz, k: 700 });
        /* mıknatıs */
        kat.mik = el('g', {}, K); kat.dilim = [0, 1, 2].map(function () { var g = el('g', {}, kat.mik); return g; }); el('circle', { r: 7, fill: '#fff', stroke: R.ink, 'stroke-width': 4.5 }, kat.gob = el('g', {}, K)); yerles(kat.gob, mx, hy);
        /* tutamaklar */
        kat.ok = A.ok(K, MOR, 17); kat.tg = el('g', { 'class': 'canli' }, svg); if (!T.kilitli('guc')) { kat.guc = T.tutamak(kat.tg, { yon: 'yatay', canli: true, ad: 'Rüzgârın ya da suyun gücü', al: function (x) { tuttu(); kat.dx = x ? x / u - okUcu() - rr : 0; }, cek: function (x) { deg('guc', (x / u - kat.dx - rr - Y.ok0 - 16) / Y.okL * 10); }, tus: function (q) { deg('guc', D.guc + q * .5); }, koy: birakti }); }
        kat.ara = T.tutamak(kat.tg, { yon: 'yatay', canli: true, ad: 'Bobinin yeri', al: function (x) { tuttu(); kat.dy = x ? x / u - mx - KARA - D.ara * KBOS : 0; }, cek: function (x) { deg('ara', (x / u - kat.dy - mx - KARA) / KBOS); }, tus: function (q) { deg('ara', D.ara + q * .5); }, koy: birakti });
        kat.elg = el('g', {}, svg); kat.el = T.tutamak(kat.elg, { yon: 'don', ad: 'Çarkın kolu', al: function () { W.el = 0; }, cek: function (x, y) { if (T.gidiyor) return; var q = Math.atan2(y / u - hy, x / u - hx) - W.a - W.el; W.el = A.sinir(W.el + q - Math.round(q / TAM) * TAM, -1.8, 1.8); }, tus: function (q) { W.el = null; W.om = A.sinir(W.om + q * 2.4, -5, 5); }, koy: function () { W.el = null; } });
        var by = yer * u + Math.max(G.yazi * 1.15, (G.h - yer * u) / 2), dkx = (hx + (mx - hx) * .66) * u; kat.dc = A.dugme(svg, Math.min(hx * u, dkx - G.yazi * 6.7 - 10), by, '', function () { T.kipBitir(); D.cark = 1 - D.cark; T.degisti('cark'); }, { b: G.yazi, w: G.yazi * 5, renk: DEMIR }); kat.dk = A.dugme(svg, dkx, by, '', function () { T.kipBitir(); D.kasnak = (D.kasnak + 1) % 3; T.degisti('kasnak'); }, { b: G.yazi, w: G.yazi * 8.4, renk: DEMIR }); if (T.kilitli('cark')) { kat.dc.g.style.display = 'none'; }
        kat.n = null; E.miky = null; telKur();
      };
      function okUcu() { return Y.ok0 + 16 + (D.guc + E.oyun) / 10 * Y.okL; } S.oyna = function (k) { E.oyun = Math.min(k, 10 - D.guc); S.ciz(); };
      function telKur() { var x = Y.mx + KARA + E.ara * KBOS, t = Y.oy + 178 - KY - 8, a = Y.oy + 40, b = Y.oy + 66, s = Y.en - 25; if (kat.telx === x) return; kat.telx = x; kat.tel[0].ciz([[x, t], [x, a], [s, a]], 0); kat.tel[1].ciz([[x + KL, t], [x + KL, b], [s, b]], 0); }

      function etiket() { kat.dc.yaz(CARK[D.cark].ad); kat.dk.yaz(KASNAK[D.kasnak].ad); }
      S.hazir = function () { etiket(); W.el = null; };
      S.basla = function () { once = sonB; W.el = null; };
      /* bir adım: çarkın dönmesi */
      function adim(h) {
        var c = CARK[D.cark], w = esinti(D), U = uretec(D), g = E.kasnak, t = 0; if (T.gidiyor) t = c.yon * c.T * w * w * A.sinir(1 - W.om * c.yon / (c.W * w), -1, 2);
        if (W.el !== null) t += A.sinir(W.el * 2.6 - W.om * .35, -.9, .9); W.om = (W.om + t / c.J * h) / (1 + ((T.gidiyor ? .004 : .05) + g * g * U.K * U.K / (2 * U.R)) / c.J * h); if (Math.abs(W.om) < 1e-4) W.om = 0; W.a += W.om * h; if (W.el !== null) W.el = A.sinir(W.el - W.om * h, -1.8, 1.8); W.m += W.om * g * h; W.b = ampulIsigi(U, W.om * g);
      }
      function izle(dt) { var i; E.kasnak = yaklas(E.kasnak, KASNAK[D.kasnak].g, dt, 6); E.mik = yaklas(E.mik, D.mik, dt, 8); E.ara = yaklas(E.ara, D.ara, dt, 22); E.demir = yaklas(E.demir, D.demir, dt, 7); E.cark = yaklas(E.cark, D.cark, dt, 7); E.es = yaklas(E.es, T.gidiyor ? esinti(D) : 0, dt, 3); E.ok = yaklas(E.ok, D.cark, dt, 8); for (i = 0; i < 4; i++) E.amp[i] = yaklas(E.amp[i], i < D.ampul ? 1 : 0, dt, 9); var U = uretec(D); E.sal = yaklas(E.sal, 34 * U.K / (U.K + .35), dt, 6); }
      S.kare = function (dt) { zaman += dt; art += dt; while (art > 1 / 240) { adim(1 / 240); art -= 1 / 240; } izle(dt); isik.ver(gorunen(W.b), dt); S.ciz(); };
      S.kat = function () { return kat; };
      S.yer = function () { return { b: W.b, isik: isik.b, om: W.om, m: W.om * E.kasnak }; };

      S.ciz = function () {
        if (!Y.u) return; var u = Y.u, hx = Y.hx, hy = Y.hy, mx = Y.mx, der = W.a * 180 / Math.PI, i, d = '', su = E.cark;
        ver(kat.ruz, { opacity: f1((1 - su) * 100) / 100 }); ver(kat.suc, { opacity: f1(su * 100) / 100 }); yerles(kat.kanat, hx, hy, der % 360); yerles(kat.kepce, hx, hy, der % 360);
        /* rüzgâr çizgileri ve su */
        var e = E.es, ka = A.az ? .3 : zaman; if (e * (1 - su) > .02) for (i = 0; i < 6; i++) { var p = (ka * (.12 + .5 * e) + i * .173) % 1, x = -120 + p * (hx + 210), yy = Y.oy + 40 + i * 52 % 290, L = (40 + 90 * e) * Math.sin(Math.PI * p); if (L > 8) d += 'M' + f1(x) + ' ' + f1(yy) + 'c' + f1(L * .3) + ' -10 ' + f1(L * .6) + ' 10 ' + f1(L) + ' 0'; }
        ver(kat.yel, { d: d, opacity: f1(Math.min(.7, e * 3) * (1 - su) * 100) / 100 });
        if (su > .01) { var ys = Y.yer - 34 - 34 * Math.min(1, e * 1.6), t = ka * 5, s = 'M-20 ' + Y.yer, w = ''; for (i = 0; i <= 24; i++) { x = -20 + i * (hx + 190) / 24; s += 'L' + f1(x) + ' ' + f1(ys + Math.sin(i * .9 - t) * (1.5 + 3 * e)); } ver(kat.su, { d: s + 'V' + Y.yer + 'Z' }); for (i = 0; i < 6; i++) { p = (ka * .9 * e + i / 6) % 1; x = p * (hx + 110); w += 'M' + f1(x) + ' ' + f1(ys + 14 + i % 3 * 11) + 'h' + f1(26 * Math.min(1, Math.min(p, 1 - p) * 6)); } ver(kat.dalga, { d: w, opacity: f1(Math.min(.85, e * 3) * 100) / 100 }); }
        /* kayış: iki ortak teğet ve iki yay */
        var r1 = 24 * E.kasnak, r2 = 24, D1 = mx - hx, q = Math.acos((r1 - r2) / D1), c = Math.cos(q), n = Math.sin(q), yol2 = 'M' + f1(hx + c * r1) + ' ' + f1(hy - n * r1) + 'L' + f1(mx + c * r2) + ' ' + f1(hy - n * r2) + 'A' + r2 + ' ' + r2 + ' 0 0 1 ' + f1(mx + c * r2) + ' ' + f1(hy + n * r2) + 'L' + f1(hx + c * r1) + ' ' + f1(hy + n * r1) + 'A' + f1(r1) + ' ' + f1(r1) + ' 0 1 1 ' + f1(hx + c * r1) + ' ' + f1(hy - n * r1) + 'Z';
        if (kat.yl !== yol2) { kat.yl = yol2; kat.kay.forEach(function (k) { k.setAttribute('d', yol2); }); ver(kat.kd, { r: f1(r1) }); d = ''; for (i = 0; i < 3; i++) d += 'M' + f1(Math.cos(i * Math.PI / 3) * (r1 - 5)) + ' ' + f1(Math.sin(i * Math.PI / 3) * (r1 - 5)) + 'L' + f1(-Math.cos(i * Math.PI / 3) * (r1 - 5)) + ' ' + f1(-Math.sin(i * Math.PI / 3) * (r1 - 5)); ver(kat.kc, { d: d }); }
        W.kay = W.m * r2; ver(kat.kay[2], { 'stroke-dashoffset': f1(-(W.kay % 26)) }); yerles(kat.kasnak, hx, hy, der % 360); yerles(kat.kol, hx, hy, der % 360);
        /* mıknatıs: üst üste dilimler */
        if (E.miky !== E.mik) { E.miky = E.mik; var h = 25, top = E.mik * h, y = -top / 2; kat.dilim.forEach(function (g, j) { var f = A.sinir(E.mik - j, 0, 1); g.textContent = ''; if (f > .04) { miknatis(g, 122, h * f, 4.5, { duz: true }); yerles(g, 0, y + h * f / 2); } y += h * f; }); } yerles(kat.mik, mx, hy, W.m * 180 / Math.PI % 360);
        /* bobin */
        var bx = mx + KARA + E.ara * KBOS; yerles(kat.bg, bx, 0); if (kat.n !== D.sarim) { kat.n = D.sarim; kat.bob.ciz(SARIM[D.sarim], KL - 12); } ver(kat.dem, { transform: 'translate(' + f1((1 - E.demir) * 70) + ' 0)', opacity: f1(Math.min(1, E.demir * 1.4) * 100) / 100 }); telKur(); var ks = E.sal * Math.cos(W.m); kat.tel[0].ciz(null, ks); kat.tel[1].ciz(null, -ks);
        kat.amp.forEach(function (a, j) { a.dis.style.opacity = f1(E.amp[j] * 100) / 100; if (E.amp[j]) a.ciz(isik.b * (E.amp[j] > .5 ? 1 : 0)); }); var sh = Math.min(1, isik.b / 1.1) * (Y.sh - 6); ver(kat.isik, { y: f1(Y.yer - 3 - sh), height: f1(sh) }); kat.once.style.display = once === null ? 'none' : ''; if (once !== null) yerles(kat.once, 0, Y.yer - 3 - Math.min(1, once / 1.1) * (Y.sh - 6));
        /* tutamaklar */
        var oy = hy + (Y.yer - 40 - hy) * E.ok; kat.ok.ciz(Y.ok0, oy, okUcu() - Y.ok0, 0); if (kat.guc) kat.guc.yer((okUcu() + Y.rr) * u, oy * u); kat.ara.yer((bx + KL / 2) * u, (Y.yer - 17) * u); kat.el.yer((hx + Math.cos(W.a) * 78) * u, (hy + Math.sin(W.a) * 78) * u); kat.elg.style.display = T.gidiyor ? 'none' : '';
      };
      A.santralGoster = function () { var B = A.sonAlan, q = { guc: 8, mik: 2, ara: 2, demir: 1, ampul: 3 }, k; for (k in q) B.D[k] = q[k]; B.ayarYaz(); B.hazir(); B.basla(); };
      return S;
    }
  }, { gorev: { soru: 'Rüzgârı artırmadan üç ampulü nasıl yakarsın?', kur: { guc: 5, ampul: 3, sarim: 0, ara: 6, kasnak: 0 }, kilit: ['guc', 'ampul'] } });

  /* ---- 9. Gece şehir: üç santral tek ağa bağlı. Biri durunca ötekilere daha çok su ve buhar verilir; mıknatısların dönme sürati değişmez. Hepsi kapanınca şehir kararır ---- */
  sahne('sehir', function (kok) {
    var svg = resim(kok), V, Q, P = [], kare = [], b = 1, t = 0, hat, GECE = '#33426F', kasa;
    function hedefler() { var n = P.filter(function (p) { return p.acik; }).length, h = n ? Math.min(1.7, 3 / n) : 0; P.forEach(function (p) { p.h = p.acik ? h : 0; }); }
    function santral(no, x, s) {
      var p = { no: no, x: x, s: s, acik: true, k: 1, h: 1, a: no, d: 0 }, g = el('g', { transform: 'translate(' + x + ' ' + Q.yer + ') scale(' + s + ')' }, kasa), i;
      if (no === 0) { p.yel = A.cizgi(g, '', 4, MOR); A.sekil(g, 'M-6-134H6L11 0H-11Z', '#fff', 5); A.kutu(g, -16, -150, 48, 20, 7, '#fff', 4.5); p.don = [0, 1, 2].map(function () { return A.sekil(g, '', '#fff', 4.2); }); el('ellipse', { cx: -20, cy: -140, rx: 7, ry: 10, fill: '#fff', stroke: R.ink, 'stroke-width': 4.5 }, g); }
      if (no === 1) { el('path', { d: 'M-112 0V-108H-14V0Z', fill: SU }, g); A.cizgi(g, 'M-112-108H-16', 4, '#fff'); A.sekil(g, 'M-20 0V-128H8L46 0Z', '#C9D3E6', 5); A.cizgi(g, 'M-20-92H19M-20-56H29M-20-24H39', 2.6, '#8C9BB5'); p.fis = A.cizgi(g, '', 15, SU); p.kop = A.cizgi(g, '', 3.6, '#fff'); }
      if (no === 2) { p.buhar = el('g', {}, g); A.sekil(g, 'M-58 0C-40-52-40-84-46-122H18C12-84 12-52 30 0Z', '#E3E9F2', 5); A.cizgi(g, 'M-43-100H15M-50-28H22', 3, '#B9C5DA'); A.kutu(g, 26, -58, 56, 58, 3, '#C9D3E6', 5); A.cizgi(g, 'M42-40V-22M54-40V-22M66-40V-22', 5, R.sari); }
      el('circle', { cx: x, cy: Q.gy, r: Q.gr, fill: '#fff', stroke: R.ink, 'stroke-width': 5 }, svg); p.ur = Uretec(svg, x, Q.gy, Q.gr * .84);
      p.dg = A.dugme(svg, x, Q.by, ['rüzgâr', 'su', 'buhar'][no], function () { p.acik = !p.acik; hedefler(); ciz(); }, { b: Q.b, w: Q.b * 5 }); P.push(p);
    }
    function ciz() {
      P.forEach(function (p) {
        var k = p.k, i, d = '', q, bh = ''; if (p.no === 0) { p.don.forEach(function (e, j) { var a = p.d + j * TAM / 3, S = Math.sin(a), C = Math.cos(a); e.setAttribute('d', 'M' + [[7, -6], [26, -13], [50, -11], [84, -3], [84, 3], [8, 7]].map(function (n) { return f1(-20 + (n[0] * S + n[1] * C) * .42) + ' ' + f1(-140 - n[0] * C + n[1] * S); }).join('L') + 'Z'); }); for (i = 0; i < 4; i++) { q = ((A.az ? .4 : t * .4) + i * .27) % 1; var L = 46 * Math.sin(Math.PI * q) * Math.min(1, k); if (L > 7) d += 'M' + f1(-118 + q * 190) + ' ' + (-200 + i * 38) + 'h' + f1(L); } ver(p.yel, { d: d, opacity: f1(Math.min(1, k) * 10) / 10 }); }
        if (p.no === 1) { ver(p.fis, { d: k > .02 ? 'M44-10Q66-8 74 -3H118' : '', 'stroke-width': f1(3 + 13 * k), opacity: f1(Math.min(1, k * 3) * 10) / 10 }); for (i = 0; i < 3; i++) { q = ((A.az ? .3 : p.d * .16) + i / 3) % 1; d += 'M' + f1(76 + q * 34) + ' -3h' + f1(10 * Math.sin(Math.PI * q)); } ver(p.kop, { d: d, opacity: f1(Math.min(1, k * 2) * 10) / 10 }); }
        if (p.no === 2) { p.buhar.textContent = ''; for (i = 0; i < 6; i++) { q = ((A.az ? .3 : p.d * .05) + i / 6) % 1; bh = Math.min(1, k * 1.2) * Math.sin(Math.PI * Math.min(1, q * 1.15)); if (bh > .02) el('circle', { cx: f1(-14 + q * 44 + Math.sin(i * 2.3) * 8), cy: f1(-122 - q * 62), r: f1((9 + 13 * q) * (.45 + .6 * k)), fill: '#fff', opacity: (bh * .85).toFixed(2) }, p.buhar); } }
        p.ur(p.a, 1); p.dg.g.firstChild.nextSibling.setAttribute('fill', p.acik ? '#fff' : '#AEB9D0'); p.dg.g.setAttribute('aria-pressed', p.acik); p.hat.setAttribute('stroke', karis('#5B6A9A', R.sari, p.k * 1.4));
      });
      hat.setAttribute('stroke', karis('#5B6A9A', R.sari, b * 1.2)); kare.forEach(function (e) { e.setAttribute('fill', karis('#4A5888', R.sari, b)); });
    }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 420], [480, 430]); P = []; kare = []; Q = V.dik ? { yer: 150, gy: 192, gr: 27, by: 246, b: 21, x: [84, 236, 392], s: .62, sx: 40, sy: 414, ss: .82, hy: 282 } : { yer: 236, gy: 282, gr: 37, by: 380, b: 30, x: [126, 392, 660], s: 1, sx: 830, sy: 420, ss: 1.12, hy: 338 };
        var kes = el('clipPath', { id: 'skes' }, svg); el('rect', { x: 0, y: 0, width: V.w, height: V.h, rx: 14 }, kes); el('rect', { width: V.w, height: V.h, rx: 14, fill: GECE }, svg); kasa = el('g', { 'clip-path': 'url(#skes)' }, svg); if (V.dik) el('rect', { x: 0, y: Q.yer, width: 480, height: 126, fill: '#232F57' }, kasa); else el('rect', { x: 0, y: Q.yer, width: 800, height: 200, fill: '#232F57' }, kasa); A.cizgi(kasa, 'M0 ' + Q.yer + 'H' + (V.dik ? 480 : 800), 5);
        [[40, 26], [250, 40], [520, 22], [770, 60], [860, 34], [1010, 20], [1150, 52], [330, 16]].forEach(function (y) { if (y[0] < V.w) el('circle', { cx: y[0], cy: y[1], r: 2.6, fill: '#fff', opacity: .7 }, kasa); }); var hx = V.dik ? 240 : 850; hat = A.cizgi(kasa, V.dik ? 'M' + Q.x[0] + ' ' + Q.hy + 'H' + Q.x[2] + 'M240 ' + Q.hy + 'V320' : 'M' + Q.x[0] + ' ' + Q.hy + 'H' + hx + 'V360', 7);
        var hatlar = Q.x.map(function (x) { return A.cizgi(kasa, 'M' + x + ' ' + (Q.gy + Q.gr) + 'V' + Q.hy, 7); }); kasa.appendChild(hat); Q.x.forEach(function (x, i) { santral(i, x, Q.s); P[i].hat = hatlar[i]; });
        /* şehir: [x, en, boy, sütun] */
        [[0, 74, 150, 2], [66, 92, 236, 3], [150, 70, 178, 2], [212, 96, 268, 3], [300, 74, 132, 2]].forEach(function (y, n) { var s = Q.ss * (V.dik ? .98 : 1), h = y[2] * (V.dik ? .42 : 1) * s, w = y[1] * s, x = Q.sx + y[0] * s * (V.dik ? 1.24 : 1), i, j, sut = y[3] + (V.dik ? 1 : 0), ks = 14 * s, sat = Math.max(1, Math.floor((h - 14 * s) / (30 * s))); if (V.dik) w *= 1.22; A.kutu(kasa, x, Q.sy - h, w, h + 40, 3, n % 2 ? '#7484B0' : '#62719F', 4.5); for (j = 0; j < sat; j++) for (i = 0; i < sut; i++) { if ((i * 7 + j * 5 + n * 3) % 11 === 0) continue; kare.push(el('rect', { x: x + (i + .5) * (w - 10 * s) / sut + 5 * s - ks / 2, y: Q.sy - h + 13 * s + j * 30 * s, width: ks, height: ks * 1.15, rx: 2 }, kasa)); } }); ciz();
      },
      git: function (k, canli) { if (!canli || !k) P.forEach(function (p) { p.acik = !(k && p.no === 0); }); else { if (k === 1 || !(P[1].acik || P[2].acik)) P[1].acik = P[2].acik = true; if (k === 1) P[0].acik = false; } hedefler(); if (!canli) { P.forEach(function (p) { p.k = p.h; }); b = 1; } ciz(); },
      kare: function (dt) { t += dt; var top = 0; P.forEach(function (p) { p.k = yaklas(p.k, p.h, dt, p.h > p.k ? 2.4 : 1.7); top += p.k; if (!A.az || A.k) { p.d += dt * p.k * 2.6; p.a += dt * Math.min(1, p.k * 1.25) * 5; } }); b = yaklas(b, Math.pow(Math.min(1, top / 3), 1.3), dt, 4); ciz(); }
    };
  });

  $('#phet').onclick = function () { A.ac({ baslik: 'PhET: Jeneratör', phet: 'https://phet.colorado.edu/sims/html/generator/latest/generator_tr.html' }); };
  A.basla({ dosya: '__AD__', yol: ['Giriş', 'Kavramlar', 'Deney', 'Tartışma'] });
})();

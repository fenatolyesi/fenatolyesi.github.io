/* Basit makineler: slaytların sahneleri. Yerleri ve sözleri ders/makine.html içinde.
   Kuvvet birimi bir çocuğun çekişidir. Bir kutu 1,4 birim ağırdır, bir taş onun iki katı. Uzunluklar metredir, yalnız çizerken piksele çevrilir.
   İp gerçekten hesaplanır: Yolu, sırayla geçtiği makaraların ortak teğetlerinden kurulur (ipYolu); boyu hiç değişmez, makaralar üstlerinden geçen ip kadar döner, ipin çizgileri ipe bağlıdır.
   Renkler: sarı çekme ve itme (kuvvet), mavi yol ve çekilen ip, mor alan. */
(function () {
  'use strict';
  var A = window.Sunum, R = A.renk, el = A.el, ver = A.ver, $ = A.$, PI = Math.PI, cos = Math.cos, sin = Math.sin, hyp = Math.hypot;
  var KUTU = 1.4, GUC = 1, ASILI = 1.15, MU = [.3, .03], AHSAP = '#DDB07A', AHSAP2 = '#A97B45', DEMIR = '#C9D3E6', IPR = '#FFF1CF', BURGU = '#B98A48', CARK = '#8CC7BD', CARK2 = '#3E8579', TAS = '#B4BBC9', MOR = '#B79AEB';
  var KIM = [{ ust: '#7259B8', sac: '#4A2C22' }, { ust: '#2A9D8F', sac: '#7A4A21', uzun: true }, { ust: '#DE7FA6', sac: '#1F1A24' }, { ust: '#8A9A3B', sac: '#B5652B', uzun: true }];
  var resim = function (kok) { return $('.resim svg', kok); }, f1 = function (v) { return v.toFixed(1); }, ara = function (a, b, k) { return a + (b - a) * k; };
  function ekle() { var s = {}; Array.prototype.forEach.call(arguments, function (o) { for (var k in o) s[k] = o[k]; }); return s; }
  function tasi(g, x, y, ek) { ver(g, { transform: 'translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ')' + (ek || '') }); }

  /* çocuğun parçaları bir kez kurulur, sonra yalnız değişen d ve transform yazılır: Her karede dört çocuğu baştan kurmak yavaş bilgisayarı yoruyordu */
  function cocukYaz(g, m) {
    if (m === g.son) return; var D = m.match(/ (?:d|transform)="[^"]*"/g), i; g.son = m;
    if (!g.par || g.par.length !== D.length) { g.innerHTML = m; g.par = Array.prototype.slice.call(g.querySelectorAll('[d],[transform]')); }
    else for (i = 0; i < D.length; i++) if (D[i] !== g.dun[i]) { var ad = D[i].charAt(1) === 'd' ? 'd' : 'transform'; g.par[i].setAttribute(ad, D[i].slice(ad.length + 3, -1)); }
    g.dun = D;
  }

  /* ---- ip ve makaralar ---- */
  /* N: ipin sırayla geçtiği yerler. Nokta { x, y } ya da makara { x, y, r, d }; d 1 ise ip onu saat yönünde dolanır. Dönen: çizilecek yol, boy, gec[i]: i'ye kadar olan ip */
  function ipYolu(N) {
    var L = [], i, d, boy = 0, gec = [0];
    for (i = 0; i < N.length - 1; i++) { var a = N[i], b = N[i + 1], x = b.x - a.x, y = b.y - a.y, ra = (a.r || 0) * (a.d || 0), rb = (b.r || 0) * (b.d || 0), e = Math.atan2(y, x) - Math.asin(A.sinir((rb - ra) / (hyp(x, y) || 1e-6), -1, 1)), c = cos(e), s = sin(e); L.push([a.x + ra * s, a.y - ra * c, b.x + rb * s, b.y - rb * c]); }
    d = 'M' + f1(L[0][0]) + ' ' + f1(L[0][1]);
    for (i = 0; i < L.length; i++) {
      var q = L[i], m = N[i + 1]; d += 'L' + f1(q[2]) + ' ' + f1(q[3]); boy += hyp(q[2] - q[0], q[3] - q[1]); gec.push(boy); if (!m.r || !L[i + 1]) continue;
      var u = Math.atan2(q[3] - m.y, q[2] - m.x), v = Math.atan2(L[i + 1][1] - m.y, L[i + 1][0] - m.x), w = (((v - u) * m.d) % (2 * PI) + 2 * PI) % (2 * PI); if (w > 2 * PI - .02) w = 0;
      d += 'A' + f1(m.r) + ' ' + f1(m.r) + ' 0 ' + (w > PI ? 1 : 0) + ' ' + (m.d > 0 ? 1 : 0) + ' ' + f1(L[i + 1][0]) + ' ' + f1(L[i + 1][1]); boy += w * m.r;
    }
    return { d: d, boy: boy, gec: gec };
  }
  /* ipin çizimi: koyu kenar, açık iç, ipe bağlı çizgiler (yolun başından ölçülür, ip kayınca onlar da kayar) */
  function ip(ust, k, renk) {
    var g = el('g', { fill: 'none', 'stroke-linejoin': 'round', 'class': renk ? 'yerde' : 'ip' }, ust), a = el('path', { stroke: R.ink, 'stroke-width': k + Math.max(2, k * .62), 'stroke-linecap': 'round' }, g), b = el('path', { stroke: renk || IPR, 'stroke-width': k, 'stroke-linecap': 'round' }, g), c = renk ? null : el('path', { stroke: BURGU, 'stroke-width': k, 'stroke-dasharray': f1(k * .42) + ' ' + f1(k * 1.9) }, g);
    return { g: g, ciz: function (d) { g.style.display = d ? '' : 'none'; if (!d) return; ver(a, { d: d }); ver(b, { d: d }); if (c) ver(c, { d: d }); } };
  }
  function cubuk(ust, k, renk, w) { var a = el('path', { fill: 'none', stroke: R.ink, 'stroke-width': k + 2 * (w || 2), 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, ust), b = el('path', { fill: 'none', stroke: renk || DEMIR, 'stroke-width': k, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, ust); return { ciz: function (d) { a.style.display = b.style.display = d ? '' : 'none'; if (d) { ver(a, { d: d }); ver(b, { d: d }); } } }; }
  function cark(ust, r, k) {                                       // r: ipin döndüğü yarıçap, k: ipin kalınlığı. Üstündeki delikler döndüğünü gösterir
    var g = el('g', { 'class': 'cark' }, ust), q = Math.max(2, r - k * .3), i; el('circle', { r: q, fill: CARK, stroke: R.ink, 'stroke-width': Math.max(1.6, Math.min(4, r * .13)) }, g);
    for (i = 0; i < 4; i++) el('circle', { cx: cos(i * PI / 2) * q * .56, cy: sin(i * PI / 2) * q * .56, r: q * .17, fill: i ? CARK2 : R.ink }, g); return { r: r, yer: function (x, y, a) { tasi(g, x, y, ' rotate(' + (a * 180 / PI % 360).toFixed(1) + ')'); } };
  }
  /* yere serilen ip: (x, y) noktasından yon yönünde başlar, sol ile sag arasında kıvrıla kıvrıla uzar; toplam boyu tam L */
  function serili(x, y, yon, sol, sag, dy, L) {
    if (L < .5) return ''; var d = 'M' + f1(x) + ' ' + f1(y), yay = PI * dy / 2;
    while (L > .5) { var u = Math.min(L, Math.abs((yon < 0 ? sol : sag) - x)); x += yon * u; d += 'H' + f1(x); L -= u; if (L <= .5) break; var a = Math.min(PI, L / yay * PI), X = x + yon * sin(a) * dy / 2, Y = y + (1 - cos(a)) * dy / 2; d += 'A' + dy / 2 + ' ' + dy / 2 + ' 0 0 ' + (yon < 0 ? 0 : 1) + ' ' + f1(X) + ' ' + f1(Y); L -= yay; y += dy; yon = -yon; }
    return d;
  }

  /* Makara takımı: A0 yükün halkası, F asıldığı yer, n yükü taşıyan ip sayısı. Taşıyan ipler hep yan yana ve A0-F doğrultusundadır.
     o.q: küçük makaranın yarıçapı (iki ipin arası 2q), o.k: ipin kalınlığı, o.yan: boştaki ipin çıktığı yan (1 sol, -1 sağ)
     dik: son makara takımın dışındadır, ip ondan aşağı iner; değilse (rampa) son makara ipin altında durur */
  function palanga(ust, o) {
    var P = {}, n = -1, kap = el('g', {}, ust), q = o.q, yan = o.yan || 1, C, ipc, bag, w = Math.max(1.4, Math.min(3, q * .2)), kb = q * .5;
    function kur(m) { n = m; kap.textContent = ''; ipc = ip(kap, o.k); C = []; for (var i = 0; i < n - 1; i++) C.push(cark(kap, q, o.k)); C.push(cark(kap, o.B(n), o.k)); bag = cubuk(kap, kb, DEMIR, w); P.mil = el('path', { fill: 'none', stroke: R.ink, 'stroke-width': kb * .62, 'stroke-linecap': 'round' }, kap); }
    P.of = function (i) { return (2 * i - (n - 1)) * q; };
    P.ciz = function (A0, F, m, son) {
      if (m !== n) kur(m); var x = F[0] - A0[0], y = F[1] - A0[1], D = hyp(x, y) || 1, u = [x / D, y / D], B = o.B(n), N = [], i, s = '', mil = '';
      function h(e) { return function (p, a, b) { return { x: p[0] + e[0] * a + e[1] * yan * b, y: p[1] + e[1] * a - e[0] * yan * b }; }; }
      var hu = h(u), cift = n % 2 === 0, bi = q * 1.25, bm = q * 3, yz = o.dik ? q * 1.9 : o.yz, p, c, lo = P.of(0), nok = function (p) { return f1(p.x) + ' ' + f1(p.y); };
      p = cift ? hu(F, o.dik ? 0 : -q * .2, lo) : n === 1 ? hu(A0, 0, 0) : hu(A0, bi, lo); N.push(p); mil += 'M' + nok(p) + 'h.01';
      for (i = 0; i < n - 1; i++) {
        var hareketli = cift ? i % 2 === 0 : i % 2 === 1; c = hareketli ? hu(A0, bm, P.of(i) + q) : hu(F, -yz, P.of(i) + q); c.r = q; c.d = hareketli ? yan : -yan; N.push(c); mil += 'M' + nok(c) + 'h.01';
        s += 'M' + nok(c) + 'L' + nok(hareketli ? hu(A0, n === 2 ? 0 : bi, n === 2 ? 0 : P.of(i) + q) : hu(F, o.dik ? 0 : -q * .2, P.of(i) + q));
      }
      if (cift && !o.dik) s += 'M' + nok(hu(F, -q * .2, 0)) + 'L' + nok(p);                         // ipin bağlı ucu kola tutunur
      if (n > 2) s += 'M' + nok(hu(A0, bi, n === 3 ? lo : lo + q)) + 'L' + nok(hu(A0, bi, n === 3 ? q : -lo - q)) + 'M' + nok(hu(A0, bi, 0)) + 'L' + nok(hu(A0, 0, 0));
      c = o.dik ? hu(F, -B - q * .9, P.of(n - 1) + B) : { x: o.son[0], y: o.son[1] }; c.r = B; c.d = o.dik ? -yan : yan; N.push(c); mil += 'M' + nok(c) + 'h.01'; if (o.dik) s += 'M' + nok(c) + 'L' + nok(hu(F, 0, P.of(n - 1) + B));
      var Y = ipYolu(N.concat(son)); ipc.ciz(Y.d + (P.kuyruk || '')); C.forEach(function (k, j) { var e = N[j + 1]; k.yer(e.x, e.y, -e.d * Y.gec[j + 1] / e.r); }); bag.ciz(s); ver(P.mil, { d: mil }); P.N = N; P.boy = Y.boy; P.u = u; return Y;
    };
    return P;
  }

  /* ---- nesneler ---- */
  function kutucuk(g, x, y, b, w) { el('rect', { x: x - b / 2, y: y - b, width: b, height: b, rx: b * .06, fill: '#E2A75A', stroke: R.ink, 'stroke-width': w }, g); A.cizgi(g, 'M' + f1(x - b * .32) + ' ' + f1(y - b * .8) + 'h' + f1(b * .64) + 'M' + f1(x - b * .32) + ' ' + f1(y - b * .2) + 'h' + f1(b * .64) + 'M' + f1(x - b * .3) + ' ' + f1(y - b * .24) + 'L' + f1(x + b * .3) + ' ' + f1(y - b * .76), Math.max(1.2, w * .85), '#A56F2C'); }
  /* asılacak yük: n kutu ya da ağır kova. (0, 0) tabanın ortası; H: halkasının yüksekliği (piksel) */
  function asilanYuk(ust, ne, s) {
    var g = el('g', {}, ust), w = Math.max(2, s * .028), H, b = .42 * s, i;
    if (ne === 'kova') { H = .82 * s; var a = .29 * s, t = .22 * s, h = .5 * s; A.cizgi(g, 'M' + -a * .94 + ' ' + -h + 'L0 ' + -H + 'L' + a * .94 + ' ' + -h, w); [[-.55, .1, .36], [.5, .12, .38], [0, .24, .42]].forEach(function (c) { el('circle', { cx: c[0] * a, cy: -h - c[1] * a, r: c[2] * a, fill: TAS, stroke: R.ink, 'stroke-width': w }, g); }); A.sekil(g, 'M' + -a + ' ' + -h + 'H' + a + 'L' + t + ' 0H' + -t + 'Z', '#8FA3C7', w); A.kutu(g, -a * 1.08, -h - .035 * s, a * 2.16, .09 * s, .04 * s, '#B9C7E0', w); A.cizgi(g, 'M' + -a * .82 + ' ' + -h * .42 + 'H' + a * .82, w, '#5F76A3'); }
    else { var L = ne === 1 ? [[0, 0]] : ne === 2 ? [[-.5, 0], [.5, 0]] : [[-1, 0], [0, 0], [1, 0]], en = b * [.5, 1, 1.2][ne - 1]; H = b + (ne === 3 ? .24 : .3) * s; A.cizgi(g, 'M' + -en + ' ' + -b + 'L0 ' + -H + 'L' + en + ' ' + -b, w); for (i = 0; i < ne; i++) kutucuk(g, L[i][0] * b, 0, b, w); }
    el('circle', { cx: 0, cy: -H, r: .055 * s, fill: DEMIR, stroke: R.ink, 'stroke-width': w }, g); return { g: g, H: H };
  }
  function zemin(ust, x, en, y, kal, renk) { el('rect', { x: x, y: y, width: en, height: kal, fill: renk || R.zemin }, ust); A.cizgi(ust, 'M' + x + ' ' + y + 'h' + en, 5); }
  function cerceve(ust, x0, x1, tavan, yer, s, direk) { var k = .17 * s; (direk || [x0 + k * 1.4, x1 - k * 1.4]).forEach(function (x) { A.kutu(ust, x - k / 2, tavan - k * .4, k, yer - tavan + k * .4, 0, AHSAP, Math.max(3, s * .032)); }); A.kutu(ust, x0, tavan - k, x1 - x0, k, k * .25, AHSAP, Math.max(3, s * .032)); }

  /* ---- ipi elden ele çeken çocuk. Bir el ipe yapışıp K metre onunla gider, öteki el o sırada geri uzanır. p: geçen ip ---- */
  var K = .42;
  function eller(p) { return [0, .5].map(function (b) { var f = ((p / (2 * K) + b) % 1 + 1) % 1; return f < .5 ? [f * 2, 0] : [1 - A.yumusak(f * 2 - 1), sin(PI * (f * 2 - 1))]; }); }
  /* dik inen ipi çeken: rx ipin yeri, yan 1 ise ipin solunda durur. as: 0..1 bütün ağırlığıyla asılıp havaya kalkmış. tut: halkanın yüksekliği (birim), elle çekilen ekranda */
  function dikCeken(ust, s, kim, yan) {
    var g = el('g', {}, ust), k = s * 1.32 / 120; return { g: g, k: k, ciz: function (rx, y, p, as, tut) {
      var E = eller(p), h = (as || 0) * 24, a = as || 0, q = tut === undefined ? 0 : A.sinir((tut + 78) / 44, 0, 1);
      var H = tut === undefined ? E.map(function (e, i) { return [25 - 7 * e[1] * (1 - a), ara(-106 + 38.2 * e[0], [-108, -97][i], a)]; }) : [[25, tut - 5], [25, tut + 7]];
      var m = A.cocuk(ekle(kim, { agiz: a > .3 ? -1 : tut === undefined ? 1 : 1, el: H, om: [4 + 5 * q, -79 - h + 20 * q], kal: [-3 * a - 7 * q, -47 - h * .95 + 13 * q], ayak: [[-8 - 3 * a, -h], [8 + 5 * a, -h * .72]] })); cocukYaz(g, m); tasi(g, rx - (yan || 1) * 25 * k, y, ' scale(' + (yan || 1) * k + ' ' + k + ')');
    } };
  }

  /* ---- dik kaldırma takımı: kiriş, makaralar, yük, çocuk, oklar. o: { x, yer, tavan, s, n, yuk, yan, kim, U: bir birim kuvvetin oku, okX: büyük okun yeri (yazılmazsa çekilen ipin üstü) } ---- */
  function asili(ust, o) {
    var s = o.s, KK = (o.K || .88) * s, q = (o.q || .125) * s, yan = o.yan || 1, T = { n: o.n, h: 0, rx: o.x - yan * KK }, k = Math.max(3.6, .05 * s), pal, yuk, kisi, mavi, yk = el('g', { 'class': 'yuk' }, ust), pg, okT;
    pal = palanga(ust, { dik: true, q: q, k: k, yan: yan, B: function (n) { return (KK - (n - 1) * q) / 2; } }); mavi = ip(ust, k, R.mavi); T.yerde = ip(ust, k, R.mavi); pg = el('g', {}, ust); okT = A.ok(ust, R.sari, .1 * s); if (o.kim) kisi = dikCeken(ust, s, o.kim, yan);
    T.yukle = function (ne) { yk.textContent = ''; yuk = asilanYuk(yk, ne, s); T.H = yuk.H; T.agir = (ne === 'kova' ? 2 : ne) * KUTU; }; T.yukle(o.yuk);
    /* h: yükün yükselişi (m), z: { as, tut, T: ipteki çekme, mavi: ipin yere inecek bölümü (m), p } */
    T.ciz = function (h, z) {
      z = z || {}; T.h = h; var a = [o.x, o.yer - h * s - yuk.H], p = z.p === undefined ? h * T.n : z.p, i; tasi(yk, o.x, o.yer - h * s); pal.ciz(a, [o.x, o.tavan], T.n, [{ x: T.rx, y: o.yer }]);
      mavi.ciz(z.mavi > .01 ? 'M' + T.rx + ' ' + o.yer + 'V' + (o.yer - z.mavi * s) : ''); if (kisi) kisi.ciz(T.rx, o.yer, p, z.as, z.tut === undefined ? undefined : (z.tut - o.yer) / kisi.k);
      /* her ipteki ok: Yük yükselip yer kalmayınca silinir, kısalmaz */
      pg.textContent = ''; var y0 = a[1] - q * (T.n > 1 ? 4.6 : 1.2), L = z.T * o.U, Bn = (KK - (T.n - 1) * q) / 2, eb = .11 * s, bos = y0 - L - o.tavan - q * .9 - Bn - Math.sqrt(Math.max(0, (2 * Bn - eb) * eb)); pg.style.opacity = A.sinir(bos / 14 + 1, 0, 1); if (z.T && o.U && !o.sade && bos > -14) for (i = 0; i < T.n; i++) A.ok(pg, R.sari, .075 * s).ciz(o.x - yan * pal.of(i), y0, 0, -L);
      if (z.T && o.U) { var alt = z.okAlt === undefined ? o.yer - 1.42 * s : z.okAlt; okT.ciz(o.okX || T.rx, alt - z.T * o.U, 0, z.T * o.U); } else okT.g.style.display = 'none';
    };
    return T;
  }

  /* ---- 1. Kapak ve 11. Kapanış. Kapakta kova tek ipte: Çocuk asılır, kendisi kalkar, kova kıpırdamaz. Kapanışta dört ip var: Kova çıkar ---- */
  function manzara(kok, yatay, dik, n) {
    var svg = resim(kok), Q, T, t = 0, yer;
    function ciz() {
      if (n === 1) { var u = t % 4.4, a = u < .9 ? 0 : u < 1.7 ? A.yumusak((u - .9) / .8) : u < 3 ? 1 : u < 3.6 ? 1 - A.yumusak((u - 3) / .6) : 0; T.ciz(0, { as: A.az ? 0 : a }); return; }
      var v = t % 13, h = (v < 1 ? 0 : v < 8 ? A.yumusak((v - 1) / 7) : v < 10 ? 1 : 1 - A.yumusak((v - 10) / 2.4)) * Q.cik; if (A.az) h = Q.cik * .6; T.ciz(h, {}); T.yerde.ciz(serili(T.rx, Q.yer + Q.s * .16, -1, T.rx - Q.s * Q.sira, T.rx, Q.s * .13, h * 4 * Q.s));
    }
    return { boy: function () { var V = A.tuval(svg, yatay.boy, dik.boy); Q = V.dik ? dik : yatay; zemin(svg, -900, V.w + 1800, Q.yer, V.h * 2); cerceve(svg, Q.x - Q.sol * Q.s, Q.x + Q.sag * Q.s, Q.yer - Q.boyu * Q.s, Q.yer, Q.s); T = asili(svg, { x: Q.x, yer: Q.yer, tavan: Q.yer - Q.boyu * Q.s, s: Q.s, n: n, yuk: 'kova', kim: KIM[0] }); ciz(); }, git: function () { t = 0; ciz(); }, kare: function (dt) { t += dt; if (!A.az) ciz(); } };
  }
  A.sahne('kapak', function (kok) { return manzara(kok, { boy: [1366, 470], x: 1010, yer: 336, s: 122, sol: 2.1, sag: 1.05, boyu: 3 }, { boy: [480, 400], x: 285, yer: 262, s: 82, sol: 2.1, sag: 1.05, boyu: 2.9 }, 1); });
  A.sahne('kapanis', function (kok) { return manzara(kok, { boy: [1366, 420], x: 1040, yer: 292, s: 116, sol: 2.1, sag: 1.05, boyu: 3.1, cik: 1.15, sira: 6 }, { boy: [480, 330], x: 285, yer: 205, s: 78, sol: 2.1, sag: 1.05, boyu: 3.1, cik: 1.15, sira: 2.4 }, 4); });

  /* ---- 2. Tahmin: ipin mavi bölümü yere inene kadar çekilir, kova bunun yarısı kadar çıkar ---- */
  A.sahne('isinma', function (kok) {
    var svg = resim(kok), Q, T, g, cub, iz, t = -1, D = 1.9, SN = 3.9, W;
    W = A.tahmin(svg, { bas: 0, son: 1, uzak: 130, yer: function (k) { return { x: Q.bx, y: Q.yer - k * 1.95 * Q.s, a: 0 }; } });
    function ciz() { var p = t < 0 ? 0 : A.yumusak(t / SN) * D, h = p / 2; T.ciz(h, { mavi: D - p }); T.yerde.ciz(serili(T.rx, Q.yer + Q.s * .2, -1, 14, T.rx, Q.s * .16, p * Q.s)); cub.ciz(h > .02 ? 'M' + (Q.bx - .16 * Q.s) + ' ' + Q.yer + 'V' + (Q.yer - h * Q.s) : ''); iz.style.opacity = A.sinir(p * 3, 0, 1); }
    return {
      boy: function () {
        var V = A.tuval(svg, [1240, 420], [480, 400]); Q = V.dik ? { x: 285, yer: 345, s: 104 } : { x: 640, yer: 372, s: 112 }; Q.bx = Q.x + .62 * Q.s; var tv = Q.yer - 3.05 * Q.s; zemin(svg, V.dik ? 0 : 60, V.dik ? V.w : V.w - 120, Q.yer, V.h - Q.yer);
        cerceve(svg, Q.x - 1.95 * Q.s, Q.x + 1.72 * Q.s, tv, Q.yer, Q.s); iz = el('path', { d: 'M' + (Q.x - .88 * Q.s) + ' ' + Q.yer + 'v' + -D * Q.s, stroke: '#9CC0F2', 'stroke-width': .17 * Q.s, 'stroke-linecap': 'round' }, svg); T = asili(svg, { x: Q.x, yer: Q.yer, tavan: tv, s: Q.s, n: 2, yuk: 'kova', kim: KIM[0] }); cub = cubuk(svg, .09 * Q.s, R.mavi, 2.6); g = el('g', {}, svg); t = -1; ciz();
      },
      git: function (k, canli) { if (!k) t = -1; else if (canli) { t = 0; A.beklet(); } else t = SN; W.ciz(g); ciz(); },
      kare: function (dt) { if (t < 0 || t >= SN) return; t = Math.min(SN, t + dt); ciz(); if (t >= SN) A.goster(); }
    };
  });

  /* ---- 3. Dağ yolu: araba kıvrılarak çıkar ---- */
  A.sahne('dag', function (kok) {
    var svg = resim(kok), yol, L, araba, x = 0, N = [[215, 400], [925, 338], [425, 268], [798, 214], [532, 170], [686, 138]];
    function ciz() {
      function P(l) { return yol.getPointAtLength(A.sinir(l, 0, L)); } var l = x * L, p = P(l), a = P(l - 13), b = P(l + 13), dx = b.x - a.x, dy = b.y - a.y, k = 1 - .38 * x, yon = A.sinir(dx / 17, -1, 1), eg = Math.atan2(dy, Math.max(8, Math.abs(dx))) * 180 / PI; if (Math.abs(yon) < .16) yon = yon < 0 ? -.16 : .16;
      tasi(araba, p.x, p.y + 3, ' scale(' + (yon * k).toFixed(3) + ' ' + k.toFixed(3) + ') rotate(' + eg.toFixed(1) + ')'); araba.style.opacity = A.sinir(Math.min(x, 1 - x) * 25, 0, 1);
    }
    return {
      boy: function () {
        var V = A.tuval(svg, [1240, 430], [480, 330]), g = el('g', V.dik ? { transform: 'translate(-50 34) scale(.47 .66)' } : {}, svg), i, d;
        A.sekil(g, 'M120 408L352 226Q372 206 396 222L438 246 610 44Q628 22 648 44L776 190 812 166Q834 152 854 172L1116 408Z', '#B9D6BE', 5); A.sekil(g, 'M567 94L610 44Q628 22 648 44L691 95 666 86 648 108 626 86 604 110 588 88Z', '#fff', 5);
        d = 'M' + N[0]; for (i = 1; i < N.length - 1; i++) { var a = N[i - 1], b = N[i], c = N[i + 1], r = 30 - i * 3, u = hyp(b[0] - a[0], b[1] - a[1]), v = hyp(c[0] - b[0], c[1] - b[1]); d += 'L' + f1(b[0] - (b[0] - a[0]) / u * r) + ' ' + f1(b[1] - (b[1] - a[1]) / u * r) + 'C' + b + ' ' + b + ' ' + f1(b[0] + (c[0] - b[0]) / v * r) + ' ' + f1(b[1] + (c[1] - b[1]) / v * r); } d += 'L' + N[i];
        yol = A.cizgi(g, d, 27, R.ink); A.cizgi(g, d, 18, '#DCE3EE'); ver(A.cizgi(g, d, 2.6, '#8C9BB5'), { 'stroke-dasharray': '11 12' }); L = yol.getTotalLength(); A.cizgi(g, 'M40 408H1200', 5);
        araba = el('g', {}, g); A.sekil(araba, 'M-34-10V-24Q-34-29-28-30L-17-32-9-45Q-7-48-3-48H11Q15-48 17-45L25-31 32-28Q36-26 36-21V-10Z', '#7259B8', 4); A.sekil(araba, 'M-10-32L-4-42H4V-32ZM10-42L16-32H10Z', '#DCEBFA', 2.6); [-19, 20].forEach(function (c) { el('circle', { cx: c, cy: -9, r: 8.5, fill: '#fff', stroke: R.ink, 'stroke-width': 4 }, araba); }); ciz();
      },
      git: function () { if (A.az) x = .42; ciz(); }, kare: function (dt) { if (A.az) return; x += dt / 17; if (x > 1.04) x = 0; ciz(); }
    };
  });

  /* ---- rampada duran yük: tekerlekli araba ya da kızak, üstünde kutular ya da fıçı. (0, 0) tabanın ortası, birim metre x s ---- */
  var KUT = .37;
  function araba(ust, n, teker, s, fici) {
    var g = el('g', { 'class': 'yuk' }, ust), w = Math.max(1.8, s * .028), L = [[[0, 0]], [[-.52, 0], [.52, 0]], [[-.52, 0], [.52, 0], [0, 1]], [[-.52, 0], [.52, 0], [-.52, 1], [.52, 1]]][n - 1];
    if (fici) { var b = .33 * s, h = .84 * s, y = -.28 * s; A.sekil(g, 'M' + -b * .82 + ' ' + y + 'Q' + -b * 1.25 + ' ' + (y - h / 2) + ' ' + -b * .82 + ' ' + (y - h) + 'H' + b * .82 + 'Q' + b * 1.25 + ' ' + (y - h / 2) + ' ' + b * .82 + ' ' + y + 'Z', '#C98B4B', w); A.cizgi(g, 'M' + -b * .3 + ' ' + (y - h * .06) + 'V' + (y - h * .94) + 'M' + b * .34 + ' ' + (y - h * .06) + 'V' + (y - h * .94), w * .7, '#8F5C28'); [.2, .8].forEach(function (k) { A.cizgi(g, 'M' + -b * .98 + ' ' + (y - h * k) + 'H' + b * .98, w * 2.6); A.cizgi(g, 'M' + -b * .95 + ' ' + (y - h * k) + 'H' + b * .95, w * 1.1, DEMIR); }); }
    else L.forEach(function (c) { kutucuk(g, c[0] * KUT * s, (-.28 - c[1] * KUT) * s, KUT * s, w); });
    if (teker) { A.kutu(g, -.41 * s, -.285 * s, .82 * s, .085 * s, .02 * s, '#A9B7D1', w); [-.25, .25].forEach(function (x) { el('circle', { cx: x * s, cy: -.105 * s, r: .1 * s, fill: '#fff', stroke: R.ink, 'stroke-width': w * 1.3 }, g); el('circle', { cx: x * s, cy: -.105 * s, r: .025 * s, fill: R.ink }, g); }); }
    else { A.cizgi(g, 'M' + -.25 * s + ' ' + -.04 * s + 'V' + -.22 * s + 'M' + .22 * s + ' ' + -.04 * s + 'V' + -.22 * s, w * 1.6); A.kutu(g, -.41 * s, -.285 * s, .82 * s, .085 * s, .02 * s, AHSAP, w); A.cizgi(g, 'M' + -.4 * s + ' ' + -.03 * s + 'H' + .3 * s + 'Q' + .42 * s + ' ' + -.03 * s + ' ' + .42 * s + ' ' + -.17 * s, .06 * s + w); A.cizgi(g, 'M' + -.4 * s + ' ' + -.03 * s + 'H' + .3 * s + 'Q' + .42 * s + ' ' + -.03 * s + ' ' + .42 * s + ' ' + -.17 * s, Math.max(1, .06 * s - w * .6), AHSAP2); }
    return { g: g, yer: function (x, y, a) { tasi(g, x, y, ' rotate(' + (-a * 180 / PI).toFixed(2) + ')'); } };
  }
  var DON = .3, SON = .47;
  /* rampanın üst köşesi (0, h). s: yükün ortasının yolu, 0 köşe. Köşeyi geçince köşenin üstünde devrilir, düzlüğe oturur */
  function yolda(s, a, h) { var b = s <= 0 ? a : a * (1 - A.yumusak(s / DON)); return { x: s * cos(b), y: h + s * sin(b), a: b }; }
  function kalas(ust, x, y, a, h, s, w) { var t = .075, L = Math.atan2(h, a), alt = h - t / cos(L); A.sekil(ust, 'M' + x + ' ' + (y - h * s) + 'L' + (x - a * s) + ' ' + y + 'H' + (x - a * alt / h * s) + 'L' + x + ' ' + (y - alt * s) + 'Z', AHSAP, w); }

  /* ---- 4. Rampa: dik ve uzun. Çocuk hep aynı kuvvetle itebilir (GUC). Siz deneyin: rampanın ayağı çekilir, bırakınca çocuk iter ---- */
  A.sahne('rampa', function (kok) {
    var svg = resim(kok), V, L = [], elle = false, H = 1.25;
    function gerek(q) { var a = Math.atan2(H, q.a); return q.n * KUTU * (sin(a) + MU[1] * cos(a)); }
    function kur(x, y, a, s, kim, tut) { var q = { x: x, y: y, a: a, s: s, n: 2, kim: kim, tut: tut, g: el('g', {}, svg), hal: 0, p: 0, t: 0, zor: 0 }; L.push(q); q.cz = el('g', {}, q.g); q.hr = el('g', {}, q.g); q.yk = el('g', {}, q.hr); q.kisi = el('g', {}, q.hr); q.ok = A.ok(q.g, R.sari, s * .11); yap(q); return q; }
    function yap(q) {
      var s = q.s, w = Math.max(3, s * .034); q.cz.textContent = ''; var pw = (q.pw || 1.25) * s; A.kutu(q.cz, q.x, q.y - H * s, pw, H * s, 0, '#D3DBE8', w); A.kutu(q.cz, q.x - .02 * s, q.y - H * s, pw + .04 * s, .11 * s, 2, '#A9B7D1', w); kalas(q.cz, q.x, q.y, q.a, H, s, w);
      A.cizgi(q.cz, 'M' + (q.x - q.a * s) + ' ' + q.y + 'L' + q.x + ' ' + (q.y - H * s), s * .075 + 5); A.cizgi(q.cz, 'M' + (q.x - q.a * s) + ' ' + q.y + 'L' + q.x + ' ' + (q.y - H * s), s * .075, R.mavi); q.yk.textContent = ''; q.ar = araba(q.yk, q.n, 1, s); q.L = hyp(H, q.a); if (q.dn) q.dn.yaz(q.n + ' kutu'); if (q.ayak) tasi(q.ayak, q.x - q.a * s, q.y + .3 * s); ciz(q);
    }
    function ciz(q) {
      var a = Math.atan2(H, q.a), s = q.s, S = Math.min(SON, -(q.L - .95) + q.p), r = yolda(S, a, H), k = s * 1.32 / 120, X = q.x + r.x * s, Y = q.y - r.y * s; q.ar.yer(X, Y, r.a);
      /* iten: ayağı rampada (köşeyi geçerken düzlükte), elleri arabanın arkasında */
      var d = S - .92, o = d <= 0 ? { x: d * cos(a), y: H + d * sin(a) } : { x: d, y: H }, E = [-.4, .42], hx = r.x + E[0] * cos(r.a) - E[1] * sin(r.a), hy = r.y + E[0] * sin(r.a) + E[1] * cos(r.a), lx = (hx - o.x) * s / k, ly = -(hy - o.y) * s / k, z = q.zor;
      function yerde(dx) { var u = d + dx / 120 * 1.32, xx = u <= 0 ? u * cos(a) : u, yy = u <= 0 ? H + u * sin(a) : H; if (u < -q.L) { xx = -q.a + (u + q.L); yy = 0; } return [(xx - o.x) * s / k, -(yy - o.y) * s / k]; }
      var ad = [0, .5].map(function (b) { var f = ((q.p / 1.05 + b) % 1 + 1) % 1, u = f < .5 ? 24 - 96 * f * .5 * 2 + 0 : -24 + 48 * A.yumusak(f * 2 - 1), kk = f < .5 ? 0 : sin(PI * (f * 2 - 1)) * 9, y = yerde(u - 12); return [y[0], y[1] - kk]; });
      var tit = z > .5 && !A.az ? sin(q.t * 38) * .8 * z : 0, m = A.cocuk(ekle(q.kim, { agiz: z > .5 ? -1 : 1, kal: [-8 - 6 * z, -44 + 2 * z], om: [ara(8, 13, z) + tit, ara(-74, -68, z)], el: [[lx, ly - 3], [lx, ly + 7]], ayak: z > .5 && q.p < .01 ? [yerde(-40), yerde(-8)] : ad })); cocukYaz(q.kisi, m); tasi(q.kisi, q.x + o.x * s, q.y - o.y * s, ' scale(' + k + ')');
      var F = gerek(q) * s * .72, ox = r.x + .5 * cos(r.a) - .5 * sin(r.a), oy = r.y + .5 * sin(r.a) + .5 * cos(r.a); if (q.hal === 2) q.ok.g.style.display = 'none'; else q.ok.ciz(q.x + ox * s, q.y - oy * s, F * cos(r.a), -F * sin(r.a));
    }
    function tekYap() { L[0].hal = 0; L[0].p = 0; L[0].zor = 0; yap(L[0]); }
    function dizayn() {
      svg.textContent = ''; L = []; zemin(svg, V.dik ? 0 : -20, V.w + (V.dik ? 0 : 40), V.y, V.h - V.y); if (V.dik && !elle) zemin(svg, -400, V.w + 800, V.y1, 34);
      if (!elle) { var s = V.dik ? 70 : 112; kur(V.dik ? 190 : 300, V.dik ? V.y1 : V.y, 1.5, s, KIM[0]); kur(V.dik ? 362 : 1070, V.y, V.dik ? 4.1 : 4.6, s, KIM[0]); return; }
      var z = V.dik ? 74 : 142, q = kur(V.dik ? 392 : 1010, V.y, 1.9, z, KIM[0], 1); q.ayak = el('g', {}, svg); el('circle', { r: 34, fill: 'transparent' }, q.ayak); el('circle', { r: V.dik ? 16 : 19, fill: R.tut, stroke: R.ink, 'stroke-width': 4 }, q.ayak); A.cizgi(q.ayak, 'M-8 0H8M-4-4-9 0-4 4M4-4 9 0 4 4', 2.8);
      var kay = 0; A.tut(svg, q.ayak, { ad: 'Rampanın ayağı', al: function (x) { kay = x ? x - (q.x - q.a * q.s) : 0; tekYap(); }, cek: function (x) { q.a = A.sinir((q.x - x + kay) / q.s, 1.5, V.dik ? 4.7 : 6.2); yap(q); }, tus: function (d) { q.a = A.sinir(q.a - d * .3, 1.5, V.dik ? 4.7 : 6.2); yap(q); }, koy: function () { q.hal = 1; q.t = 0; } });
      var b = V.dik ? 25 : 30; q.dn = A.dugme(svg, V.dik ? 400 : 1098, V.y + (V.dik ? 40 : 44), '2 kutu', function () { q.n = q.n % 3 + 1; tekYap(); A.birak(q.is); q.is = A.sonra(.5, function () { if (!q.hal) { q.hal = 1; q.t = 0; } }); }, { b: b, w: b * 4.6 }); yap(q);
    }
    return {
      boy: function () { V = A.tuval(svg, [1240, 370], [480, 400]); V.y = V.dik ? 330 : 290; V.y1 = 150; elle = A.k > 1; dizayn(); },
      git: function (k, canli) { var e = k > 1; if (e !== elle || !canli) { elle = e; dizayn(); } if (k === 1) L.forEach(function (q) { q.hal = 1; q.t = 0; if (!canli) { for (var i = 0; i < 900; i++) ilerle(q, .02); ciz(q); } }); },
      kare: function (dt) { L.forEach(function (q) { if (q.hal) { ilerle(q, dt); ciz(q); } }); }
    };
    /* gereken itme çocuğun gücünü aşmıyorsa yük çıkar; ne kadar rahatsa o kadar çabuk. Çıkan yük tepede kalır, yeni denemede (ayak tutulunca, kutu değişince) başa döner */
    function ilerle(q, dt) {
      if (q.hal === 2) return; q.t += dt; var g = gerek(q), v = g < GUC ? 1.5 * Math.pow(1 - g / GUC, .4) : 0; q.v = (q.v || 0) + (v - (q.v || 0)) * Math.min(1, dt * 3.5); if (!v) q.v = 0; q.zor += ((v ? .25 * g : 1) - q.zor) * Math.min(1, dt * 5);
      var son = q.L - .95 + SON; if (q.p > son - .3 && q.v) q.v = Math.min(q.v, .12 + (son - q.p) * 4); q.p += q.v * dt; if (q.p >= son) { q.p = son; q.hal = 2; q.t = 0; q.v = 0; }
    }
  });

  /* ---- 5. Makara: bir ip ve iki ip. Siz deneyin: ip elle çekilir; bırakınca yük durduğu yerde kalır, halka yukarı döner.
     Sarı oklar hep gereken çekmedir (kutu / ip sayısı); büyük okun yanındaki kesik çizgi çocuğun gücü. Ok çizgiyi aşınca çocuk kendisi kalkar ---- */
  A.sahne('makara', function (kok) {
    var svg = resim(kok), V, L = [], elle = false, t = -1, SN = 3.2, Q, tutuldu = false, halka, dn, dk, BIR = .33;
    function ciz() {
      if (!elle) { var h = t < 0 ? 0 : A.yumusak(t / SN) * .5, a = t < 0 ? 0 : A.yumusak(t / .8); L[0].ciz(0, { as: a, T: t < 0 ? 0 : KUTU * a, okAlt: Q.yer - 1.62 * Q.s }); L[1].ciz(h, { T: t < 0 ? 0 : KUTU / 2 * a, okAlt: Q.yer - 1.62 * Q.s }); L[1].yerde.ciz(serili(L[1].rx, Q.yer + Q.s * .2, -1, L[1].rx - 2.2 * Q.s, L[1].rx, Q.s * .16, h * 2 * Q.s)); return; }
      var T = L[0], gr = Q.n * KUTU / Q.ip, y = ara(Q.y0, Q.y1, Q.el); T.ciz(Q.p / Q.ip, { p: Q.p, as: Q.as, tut: y, T: gr, okAlt: Q.yer - 9 }); T.yerde.ciz(serili(T.rx, Q.yer + Q.s * .19, -1, Q.sol, T.rx, Q.s * .15, Q.p * Q.s)); tasi(halka, T.rx, y);
    }
    function cek(d) {                                              // el d kadar (yolun oranı) aşağı iner
      var gr = Q.n * KUTU / Q.ip; if (gr > ASILI) { Q.el = A.sinir(Q.el + d * .07, 0, .07); Q.asH = A.sinir((Q.asH || 0) + d * 3, 0, 1); return; }
      var e = A.sinir(Q.el + d, 0, 1), m = (e - Q.el) * (Q.y1 - Q.y0) / Q.s; if (m > 0) { var tam = Q.cik * Q.ip; if (Q.p + m > tam) m = tam - Q.p; Q.p += m; Q.el += m * Q.s / (Q.y1 - Q.y0); } else Q.el = e;
    }
    function sifir() { Q.p = 0; Q.el = 0; Q.as = 0; Q.asH = 0; Q.iner = 0; L[0].n = Q.ip; L[0].yukle(Q.n); dn.yaz(Q.ip + ' ip'); dk.yaz(Q.n + ' kutu'); ciz(); }
    function dizayn() {
      svg.textContent = ''; L = []; var s = V.s, y = V.y, tv = y - 3.05 * s; zemin(svg, V.dik ? 0 : 30, V.dik ? V.w : V.w - 60, y, V.h - y);
      if (!elle) { Q = { yer: y, s: s }; var X = V.dik ? [168, 396] : [430, 960]; cerceve(svg, V.dik ? 4 : 120, V.dik ? 476 : 1120, tv, y, s); [0, 1].forEach(function (i) { L.push(asili(svg, { x: X[i], yer: y, tavan: tv, s: s, n: i + 1, yuk: 1, kim: KIM[i], U: s * BIR })); }); ciz(); return; }
      var x = V.dik ? 262 : 640; Q = { yer: y, s: s, n: 1, ip: 1, p: 0, el: 0, as: 0, y0: y - 1.18 * s, y1: y - .46 * s, cik: 1.05, sol: V.dik ? 8 : 190 }; cerceve(svg, x - 2.2 * s, x + 1.05 * s, tv, y, s); var ox = x - 1.7 * s; L.push(asili(svg, { x: x, yer: y, tavan: tv, s: s, n: 1, yuk: 1, kim: KIM[0], U: s * BIR, okX: ox })); ver(A.cizgi(svg, 'M' + (ox - .2 * s) + ' ' + (y - 9 - ASILI * BIR * s) + 'h' + .4 * s, 4), { 'stroke-dasharray': '7 8', 'class': 'guc' });
      halka = el('g', {}, svg); el('circle', { r: 34, fill: 'transparent' }, halka); el('circle', { r: V.dik ? 16 : 19, fill: R.tut, stroke: R.ink, 'stroke-width': 4 }, halka); A.cizgi(halka, 'M0-8V8M-4-4 0-9 4-4M-4 4 0 9 4 4', 2.8); var sy = 0;
      A.tut(svg, halka, { ad: 'İpin ucu', al: function (a, b) { tutuldu = true; sy = b; if (Q.p >= Q.cik * Q.ip - .001) Q.iner = 1; }, cek: function (a, b) { var d = (b - sy) / (Q.y1 - Q.y0); sy = b; if (!Q.iner) cek(d); ciz(); }, tus: function (d) { if (Q.p >= Q.cik * Q.ip - .001) Q.iner = 1; else { cek(d < 0 ? .5 : -.5); if (d < 0 && Q.el > .95) { Q.el = 0; } } ciz(); }, koy: function () { tutuldu = false; } });
      var b = V.dik ? 25 : 30, bx = V.dik ? 424 : 930; dn = A.dugme(svg, bx, V.dik ? 150 : 150, '1 ip', function () { Q.ip = Q.ip % 4 + 1; sifir(); }, { b: b, w: b * 3.9 }); dk = A.dugme(svg, bx, V.dik ? 215 : 222, '1 kutu', function () { Q.n = Q.n % 3 + 1; sifir(); }, { b: b, w: b * (V.dik ? 3.9 : 4.6) }); sifir();
    }
    return {
      boy: function () { V = A.tuval(svg, [1240, 420], [480, 390]); V.s = V.dik ? (A.k > 1 ? 104 : 90) : 111; V.y = V.dik ? 330 : 360; elle = A.k > 1; t = -1; dizayn(); },
      git: function (k, canli) { var e = k > 1; if (e !== elle || !canli) { elle = e; t = -1; if (V.dik) V.s = e ? 104 : 90; dizayn(); } if (k === 1) t = canli ? 0 : SN; ciz(); },
      kare: function (dt) {
        if (!elle) { if (t >= 0 && t < SN) { t = Math.min(SN, t + dt); ciz(); } return; } var es = [Q.p, Q.el, Q.as].join();
        if (!tutuldu) { Q.el += (0 - Q.el) * Math.min(1, dt * 7); if (Q.el < .002) Q.el = 0; Q.asH = 0; } Q.as += ((Q.asH || 0) - Q.as) * Math.min(1, dt * 9); if (Q.as < .003) Q.as = 0; if (Q.iner) { Q.p -= Math.min(Q.p, dt * 1.5 * Q.ip * A.sinir(Q.p / Q.ip * 5 + .15, 0, 1)); if (Q.p <= 0) { Q.p = 0; Q.iner = 0; } } if (es !== [Q.p, Q.el, Q.as].join()) ciz();
      }
    };
  });

  /* ---- 6. Üç makine, üç dikdörtgen: boy çekme, en çekilen ip. Her gözün eni yükün çıktığı yol, boyu çekmenin dörtte biridir ---- */
  A.sahne('kare', function (kok) {
    var svg = resim(kok), L = [], t = -1, SN = 3.6, GZ = 38;
    function ciz() {
      var h = t < 0 ? 0 : A.yumusak(t / SN); L.forEach(function (q) {
        var T = q.T, e = q.en, b = q.boy, p = h * e * T.n; T.ciz(h * e / q.s, { T: 4 / T.n, okAlt: q.y }); q.g.textContent = ''; var x = T.rx - 15 * q.m, yy = 4 * b / T.n; if (p < 1) return;
        el('rect', { x: x - p, y: q.y - yy, width: p, height: yy, fill: MOR, stroke: R.ink, 'stroke-width': 3.5 }, q.g); var d = '', i; for (i = 1; i < 4 / T.n; i++) d += 'M' + f1(x - p) + ' ' + (q.y - i * b) + 'H' + x; for (i = 1; i * e < p - 1; i++) d += 'M' + (x - i * e) + ' ' + (q.y - yy) + 'V' + q.y; if (d) A.cizgi(q.g, d, 2.6, '#6E4FB0'); A.cizgi(q.g, 'M' + f1(x - p) + ' ' + (q.y + 15 * q.m) + 'H' + x, 9 * q.m + 5); A.cizgi(q.g, 'M' + f1(x - p) + ' ' + (q.y + 15 * q.m) + 'H' + x, 9 * q.m, R.mavi);
      });
    }
    return {
      boy: function () {
        var V = A.tuval(svg, [1240, 440], [480, 440]); L = []; function koy(n, x, y, s, m) { var g = el('g', {}, svg), T = asili(svg, { x: x, yer: y, tavan: y - 3.05 * s, s: s, n: n, yuk: 1, U: GZ * m, K: .8, sade: 1 }); L.push({ T: T, g: g, y: y, s: s, m: m, en: 70 * m, boy: GZ * m }); }
        if (V.dik) { var s = 62, m = .64; [[178, 4, 476], [410, 4, 476]].forEach(function (c) { zemin(svg, 0, 480, c[0], 24); cerceve(svg, c[1], c[2], c[0] - 3.05 * s, c[0], s); }); koy(1, 150, 178, s, m); koy(2, 384, 178, s, m); koy(4, 330, 410, s, m); }
        else { zemin(svg, 0, V.w, 386, 54); cerceve(svg, 10, 1230, 386 - 3.05 * 112, 386, 112); koy(1, 252, 386, 112, 1); koy(2, 610, 386, 112, 1); koy(4, 1096, 386, 112, 1); } ciz();
      },
      git: function (k, canli) { if (!k) t = -1; else if (k === 1 && canli) t = 0; else if (!canli) t = SN; ciz(); }, kare: function (dt) { if (t >= 0 && t < SN) { t = Math.min(SN, t + dt); ciz(); } }
    };
  });

  /* ---- 7. Aynı makine Dünya'da ve Ay'da: gereken çekme altıda bire iner, çekilen ip değişmez ---- */
  A.sahne('ay', function (kok) {
    var svg = resim(kok), L = [], t = -1, SN = 4, TS = [[52, 150], [120, 96], [214, 26], [452, 60], [530, 28], [560, 120], [330, 100]];
    function ciz() { var h = t < 0 ? 0 : A.yumusak(t / SN) * .36, a = t < 0 ? 0 : A.sinir(t * 3, 0, 1); L.forEach(function (T, i) { T.ciz(h, { T: a * KUTU / 2 / (i ? 6 : 1) }); T.yerde.ciz(serili(T.rx, T.y + T.s * .2, -1, T.x0, T.rx, T.s * .15, h * 2 * T.s)); }); }
    return {
      boy: function () {
        var V = A.tuval(svg, [1240, 420], [480, 430]); L = []; [0, 1].forEach(function (i) {
          var s = V.dik ? 53 : 108, w = V.dik ? 480 : 608, h = V.dik ? 208 : 420, x0 = V.dik ? 0 : i * 632, y0 = V.dik ? i * 222 : 0, y = y0 + h - (V.dik ? 26 : 48), kes = 'ayk' + i, xm = x0 + (V.dik ? 290 : 372); el('rect', { x: x0, y: y0, width: w, height: h, rx: 14 }, el('clipPath', { id: kes }, svg)); var g = el('g', { 'clip-path': 'url(#' + kes + ')' }, svg); el('rect', { x: x0, y: y0, width: w, height: h, fill: i ? '#5868A3' : '#F7F9FC' }, g);
          if (i) { TS.forEach(function (c) { el('circle', { cx: x0 + c[0] * w / 608, cy: y0 + c[1] * h / 420, r: 2.6, fill: '#fff', opacity: .75 }, g); }); var d = el('g', { transform: 'translate(' + (x0 + w - (V.dik ? 40 : 58)) + ' ' + (y0 + (V.dik ? 38 : 58)) + ') scale(' + (V.dik ? .9 : 1.35) + ')' }, g); el('circle', { r: 21, fill: '#8FB8EC', stroke: R.ink, 'stroke-width': 3 }, d); el('path', { d: 'M-14-6Q-6-16 4-12 8-4 0 0-10 4-14-6ZM4 8Q12 2 14 8 10 16 4 8Z', fill: '#8CCB9B' }, d); }
          zemin(g, x0 - 10, w + 20, y, 80, i ? '#C9C7CF' : R.zemin); cerceve(g, xm - 1.95 * s, xm + 1.05 * s, y - 3.05 * s, y, s); A.yazi(g, x0 + 20, y0 + (V.dik ? 34 : 44), i ? 'Ay' : 'Dünya', { yer: 'start', b: V.dik ? 23 : 30, k: 700, renk: i ? '#fff' : R.ink });
          var T = asili(g, { x: xm, yer: y, tavan: y - 3.05 * s, s: s, n: 2, yuk: 1, U: s * .9, kim: i ? ekle(KIM[0], { ust: '#F3F6FB', alt: '#C9D3E6' }) : KIM[0] }); T.y = y; T.s = s; T.x0 = x0 + 14; L.push(T);
        }); ciz();
      },
      git: function (k, canli) { if (!k) t = -1; else if (k === 1 && canli) t = 0; else if (!canli) t = SN; ciz(); }, kare: function (dt) { if (t >= 0 && t < SN) { t = Math.min(SN, t + dt); ciz(); } }
    };
  });

  /* ---- 8 ve 10. Kendi makineni kur. Uzunluklar metre, yukarısı artı, rampanın üst köşesi x = 0.
     Yükü yukarı çeken: taşıyan ipler (sayısı x bir ipteki çekme) ve ayrı bir iple bağlı karşı ağırlık. Geri çeken: ağırlığın rampa boyunca parçası ve sürtünme.
     Karşı ağırlık 2. ekrandaki kova gibi iki ipe asılıdır: Yükü ağırlığının yarısıyla çeker, yükün yolunun yarısı kadar iner. Taşların altı hep aynı yükseklikte başlar, düşecekleri yol sayılarına bağlı değildir.
     Taş yere değince ipi gevşer, artık çekmez. Çocukların çekişi hızlandıkça azalır, bu yüzden yük kaçmaz, sınırdaki yük ağır ağır çıkar ---- */
  var QM = .09, BM = .15, RT = .12, XM = 1.5, XF = 2.08, XP = 1.92, XT = 2.17, XS = 2.4, RS = .085, VIP = 2.1, G0 = 9.8, TASB = .11, TASA = 2 * KUTU;
  function enAz(h) { return Math.ceil(h * 14.3 - 1e-9) / 10; }                                     // rampa en çok 35 derece eğilir
  function Makine(o) {
    var M = { o: o, v: 0, hal: 0, dur: 0, cek: 0 }, a = Math.atan2(o.h, o.a), c = cos(a), s = sin(a), L = hyp(o.h, o.a), W = o.n * KUTU, mu = MU[o.teker ? 1 : 0], C = (o.tas || 0) * TASA, n = o.ip, P = o.cocuk * GUC, dn = Math.max(.25, .17 + (n - 1) * QM), art = 0;
    function cizgi(x, e) { return o.h + x * s / c + e / c; }                                       // rampaya koşut, ondan e uzakta giden doğru
    M.a = a; M.L = L; M.s0 = M.s = -(L - .52); M.F = [XF, cizgi(XF, dn)]; M.direk = cizgi(XM, dn); M.T = [XT, cizgi(XT, .075 - RT)]; M.S = [XS, cizgi(XS, dn + (n - 1) * QM - BM)];
    M.yer = function (q) { return yolda(q, a, o.h); };
    function bag(q, x, y) { var r = yolda(q, a, o.h); return [r.x + x * cos(r.a) - y * sin(r.a), r.y + x * sin(r.a) + y * cos(r.a)]; }
    M.halka = function (q) { return bag(q, .47, dn); }; M.alt = function (q) { return bag(q, .4, .075); };
    function l1(q) { var h = M.halka(q); return hyp(M.F[0] - h[0], M.F[1] - h[1]); } function l2(q) { var h = M.alt(q); return hyp(M.T[0] - h[0], M.T[1] - h[1]); }
    var l10 = l1(M.s0), l20 = l2(M.s0); M.tasBoy = (o.tas || 0) * TASB; M.inis = Math.max(0, M.T[1] - RT - 2 * RS - .09 - 3 * TASB); M.bosluk = 2 * M.inis;          // inis: taşın düşeceği yol, bosluk: o sırada yükün ipinden geçen
    M.ip = function () { return n * (l10 - l1(M.s)); }; M.in = function () { return l20 - l2(M.s); };
    /* yol boyunca net kuvvet; v: sürat, tasli: karşı ağırlık çekiyor mu */
    M.kuvvet = function (q, v, tasli) {
      var e = 1e-4, k1 = (l1(q - e) - l1(q + e)) / 2 / e, k2 = (l2(q - e) - l2(q + e)) / 2 / e, r = yolda(q, a, o.h), dy = (yolda(q + e, a, o.h).y - yolda(q - e, a, o.h).y) / 2 / e, z = Math.max(0, v * n * k1 / VIP), T = P * Math.max(0, 1 - Math.pow(z, 6)), t = tasli ? C / 2 : 0, h = M.halka(q), g = M.alt(q);
      var f = Math.atan2(M.F[1] - h[1], M.F[0] - h[0]) - r.a, f2 = Math.atan2(M.T[1] - g[1], M.T[0] - g[0]) - r.a, N = Math.max(0, W * cos(r.a) - n * T * sin(f) - t * sin(f2)), fren = t ? .3 * v + .9 * v * Math.abs(v) : .12 * v;
      return { it: n * T * k1 + t * k2 - W * dy - fren, sur: mu * N, T: T, kutle: W + t / 2 * k2 * k2, sert: (z < 1 ? 6 * P * Math.pow(z, 5) * n * k1 * n * k1 / VIP : 0) + (t ? .3 + 1.8 * Math.abs(v) : .12) };          // sert: net kuvvetin süratle azalma hızı
    };
    M.it = function () { M.hal = 1; M.dur = 0; };
    function adim(h) {
      if (M.hal !== 1 && M.hal !== 3) return; var tasli = C > 0 && M.in() < M.bosluk, k = M.kuvvet(M.s, M.v, tasli), once = tasli; M.cek = k.T;
      if (Math.abs(M.v) < .02) {
        var kalk = k.it > k.sur + (M.v ? 0 : .03), kay = k.it < -k.sur && M.s > M.s0 + 1e-6; if (C > 0 && M.bosluk > 0 && Math.abs(M.in() - M.bosluk) < .006) { var var1 = M.kuvvet(M.s, 0, true), yok = M.kuvvet(M.s, 0, false); if (var1.it > -var1.sur && yok.it < yok.sur) kalk = kay = false; }
        if (!kalk && !kay) { M.v = 0; M.dur += h; if (M.dur > .3) M.hal = M.s > DON / 2 ? 2 : 3; if (M.hal === 2) M.cek = 0; return; }
      }
      M.dur = 0; M.hal = 1; var yon = Math.abs(M.v) < 1e-9 ? (k.it > 0 ? 1 : -1) : M.v > 0 ? 1 : -1, v = M.v + G0 * (k.it - k.sur * yon) * h / (k.kutle + G0 * k.sert * h); if (M.v && v * M.v < 0 && Math.abs(k.it) <= k.sur) v = 0;
      if (M.s > 0) v = Math.min(v, Math.sqrt(9 * Math.max(0, SON - M.s)) + .06);                   // düzlükte yavaşlatırlar
      M.v = v; M.s += v * h; if (M.s >= SON) { M.s = SON; M.v = 0; M.hal = 2; M.cek = 0; return; } if (M.s <= M.s0) { M.s = M.s0; if (M.v < 0) M.v = 0; }
      if (C > 0 && !once && M.v < 0 && M.in() < M.bosluk) M.v *= W / (W + C / 4);                      // geri kayan yük, yerdeki taşı yeniden kaldırır
    }
    M.adim = function (dt) { art += dt; while (art > 1 / 480) { adim(1 / 480); art -= 1 / 480; } };
    return M;
  }
  A.Makine = Makine;

  /* yatay ipi çeken çocuklar: yere basar, geriye yaslanır. zor: 0..1 */
  function yatayCeken(ust, kim) {
    var g = el('g', {}, ust); return { g: g, ciz: function (x, y, k, p, zor, canli, fark) {
      var E = eller(p + fark), H = E.map(function (e) { return [ara(33, 33 - 38.2, e[0]), -64 - 9 * e[1]]; }), z = canli ? .35 + .65 * zor : .12, t = canli && zor > .97 ? 1 : 0;
      var m = A.cocuk(ekle(kim, { agiz: t ? -1 : 1, el: H, om: [ara(-3, -25, z), ara(-79, -68, z)], kal: [ara(0, -15, z), ara(-47, -41, z)], ayak: [[ara(-10, -7, z), 0], [ara(9, 19, z), 0]] })); cocukYaz(g, m); tasi(g, x, y, ' scale(' + -k + ' ' + k + ')');
    } };
  }

  var KOSE = 6.45, EN = 13, BOY = 5, YERALTI = .78, ILK = 3.5, ARA = .66;
  A.deneme({
    ad: 'Yükü rampadan yukarı çeken makine', bas: 'Başlat',
    sorular: ['Kendi makineni kur. Kurcala, bak ne oluyor.', 'Tek çocuk dört kutuyu çıkarsın. Kaç yol bulursun?', 'Hiç çocuk olmasın, yük yine çıksın. Olur mu?', 'Üç kutu çıksın, yere en az ip düşsün. Nasıl?', 'Arkadaşına makine kur: Yük çıkar mı?'],
    kur: { h: 1.1, a: 3.2, n: 2, teker: 0, ip: 1, tas: 0, cocuk: 1 },
    kod: [['h', .6, 1.5, .1], ['a', .9, 6, .1], ['n', 1, 4, 1], ['teker', 0, 1, 1], ['ip', 1, 4, 1], ['tas', 0, 3, 1], ['cocuk', 0, 4, 1]],
    ayar: [{ ad: 'Kutu', k: 'n', sec: ['', '1', '2', '3', '4'] }, { ad: 'İp', k: 'ip', sec: ['', '1', '2', '3', '4'] }, { ad: 'Çocuk', k: 'cocuk', sec: ['yok', '1', '2', '3', '4'] }, { ad: 'Taş', k: 'tas', sec: ['yok', '1', '2', '3'] }, { ad: 'Tekerlek', k: 'teker' }],
    kipirda: function (T) { return function (k) { T.sahne.kip = k * .8; T.sahne.hazir(); T.sahne.ciz(); }; },
    sahne: function (T, o) {
      var D = T.D, G, svg, S = T.sahne = { kip: 0 }, M, kat = {}, pal, yuk, tasip, tcark, kisi = [], ser, onc, ok, tkas, son = null, zor = 0, t = 0, kayma = 0;
      function X(m) { return G.x + (KOSE + m) * G.s; } function Y(m) { return G.y - m * G.s; } function P(q) { return [X(q[0]), Y(q[1])]; }
      S.makine = function () { return M; }; S.olcu = function () { return { s: G.s, kose: X(0), y: G.y, pal: pal }; };
      S.degis = function (k) { if (!D.n) D.n = 1; if (!D.ip) D.ip = 1; if (D.a < enAz(D.h)) T.koy('a', enAz(D.h)); if (k === '') son = null; };
      S.denetle = function (Y) { return Y.a >= enAz(Y.h) - 1e-6; };
      S.boy = function (g, v) {
        G = g; svg = v; G.s = Math.min(G.en / EN, G.h / BOY); G.x = (G.en - EN * G.s) / 2; G.y = G.h - YERALTI * G.s - (G.h - BOY * G.s) * .4; var w = G.w = A.sinir(G.s * .032, 1.8, 4); kat = {}; G.k = Math.max(2.4, .045 * G.s);
        kat.yer = el('g', {}, svg); el('rect', { x: 0, y: G.y, width: G.en, height: G.h, fill: R.zemin }, kat.yer); kat.arka = el('g', {}, svg); A.cizgi(svg, 'M0 ' + G.y + 'H' + G.en, G.ince ? 3.5 : 5); kat.on = el('g', {}, svg); kat.tas = el('g', {}, svg); kat.pal = el('g', {}, svg); kat.yuk = el('g', {}, svg); kat.kol = el('g', {}, svg); kat.kisi = el('g', {}, svg); onc = el('path', { fill: 'none', stroke: '#AEBBD0', 'stroke-width': G.k + 1, 'stroke-linecap': 'round' }, svg); ser = ip(svg, G.k, R.mavi); ok = A.ok(svg, R.sari, A.sinir(G.s * .13, 7, 14)); kat.ad = A.yazi(svg, 0, 0, 'çekme', { b: G.yazi, k: 700 }); pal = null;
        kat.ayak = T.tutamak(svg, { yon: 'yatay', ad: 'Rampanın ayağı', al: function (x) { kayma = x ? x - X(-D.a) : 0; }, cek: function (x) { T.koy('a', Math.max(enAz(D.h), (X(0) - x + kayma) / G.s)); T.degisti('a'); }, tus: function (d) { T.koy('a', Math.max(enAz(D.h), D.a - d * .2)); T.degisti('a'); } });
        if (!T.kilitli('h')) kat.boy = T.tutamak(svg, { yon: 'dikey', ad: 'Yükseklik', al: function (x, y) { kayma = y ? y - Y(D.h) : 0; }, cek: function (x, y) { T.koy('h', (G.y - y + kayma) / G.s); T.degisti('h'); }, tus: function (d) { T.koy('h', D.h + d * .1); T.degisti('h'); } });
      };
      function basamak() {                                         // rampanın dayandığı yer: taş duvar ya da römork
        var s = G.s, w = G.w, g = kat.on; g.textContent = '';
        if (o.romork) { A.kutu(g, X(XP - .09), Y(D.h + .3), .09 * s, .34 * s, .02 * s, '#8E9FC0', w); A.kutu(g, X(0), Y(D.h), XP * s, .24 * s, .03 * s, '#8E9FC0', w); [.5, 1.42].forEach(function (x) { el('circle', { cx: X(x), cy: Y(.32), r: .31 * s, fill: '#4B5670', stroke: R.ink, 'stroke-width': w * 1.2 }, g); el('circle', { cx: X(x), cy: Y(.32), r: .14 * s, fill: DEMIR, stroke: R.ink, 'stroke-width': w }, g); }); A.cizgi(g, 'M' + X(.5) + ' ' + Y(.7) + 'V' + Y(D.h - .24) + 'M' + X(1.42) + ' ' + Y(.7) + 'V' + Y(D.h - .24), w * 1.6); }
        else { A.kutu(g, X(0), Y(D.h), XP * s, D.h * s, 0, '#D3DBE8', w); A.kutu(g, X(-.02), Y(D.h), (XP + .04) * s, .1 * s, 1, '#A9B7D1', w); }
        kalas(g, X(0), G.y, D.a + S.kip, D.h, s, w); var e = M.yer(M.s0), c = cos(e.a), z = sin(e.a), q = function (x, y) { return f1(X(e.x + x * c - y * z)) + ' ' + f1(Y(e.y + x * z + y * c)); }; var takoz = function (x) { return A.sekil(g, 'M' + q(x, 0) + 'L' + q(x, .1) + 'L' + q(x + .07, .1) + 'L' + q(x + .07, 0) + 'Z', '#8C9BB5', w * .8); }; takoz(-.5); kat.on2 = D.tas ? takoz(.44) : null;
      }
      S.hazir = function () {
        M = Makine(ekle(D, { a: D.a + S.kip })); zor = 0; var s = G.s, w = G.w, F = P(M.F), Z = P(M.S), TT = P(M.T), i; kat.arka.textContent = '';
        /* direk ve kolları yükün arkasında durur */
        var dir = cubuk(kat.arka, .12 * s, '#A9B7D1', w); dir.ciz('M' + X(XM) + ' ' + (G.y - .1 * s) + 'V' + Y(M.direk)); var kol = cubuk(kat.arka, .075 * s, '#A9B7D1', w), kd = 'M' + X(XM) + ' ' + Y(M.direk) + 'L' + F + 'L' + Z; if (D.tas) kd += 'M' + X(XM) + ' ' + Math.min(G.y - .2 * s, TT[1] + .3 * s) + 'L' + TT + 'M' + TT + 'L' + (TT[0] - .05 * s) + ' ' + (TT[1] + .17 * s); kol.ciz(kd); basamak();
        kat.pal.textContent = ''; pal = palanga(kat.pal, { q: QM * s, k: G.k, yan: 1, B: function () { return BM * s; }, son: Z, yz: .2 * s }); kat.yuk.textContent = ''; kat.kanca = cubuk(kat.yuk, .045 * s, DEMIR, w * .8); yuk = araba(kat.yuk, D.n, D.teker, s, o.fici);
        kat.tas.textContent = ''; tasip = null; if (D.tas) { tasip = el('path', { fill: 'none', stroke: R.ink, 'stroke-width': Math.max(1.8, G.k * .7), 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, kat.tas); tcark = cark(kat.tas, RT * s, 1.5); el('circle', { cx: TT[0], cy: TT[1], r: Math.max(1.6, .028 * s), fill: R.ink }, kat.tas);
          kat.agir = el('g', { 'class': 'agir' }, kat.tas); A.cizgi(kat.agir, 'M0 ' + -D.tas * TASB * s + 'v' + -(RS + .05) * s, w * 1.8); for (i = 0; i < D.tas; i++) A.kutu(kat.agir, -.235 * s, -(i + 1) * TASB * s, .47 * s, TASB * s, .04 * s, TAS, w); tkas = cark(kat.agir, RS * s, 1.5); }
        kat.kisi.textContent = ''; kisi = []; for (i = D.cocuk - 1; i >= 0; i--) kisi[i] = yatayCeken(kat.kisi, KIM[i]);
        kat.on2 && (kat.on2.style.display = ''); ver(onc, { d: son && yerIpi(son.c, son.L) || 'M-99-99' }); ok.g.style.display = 'none'; kat.ad.style.display = 'none';
      };
      S.basla = function () { M.it(); if (kat.on2) kat.on2.style.display = 'none'; };
      S.yer = function () { return { s: M.s, hal: M.hal, v: M.v, ip: M.ip(), cek: M.cek, son: SON, bas: M.s0 }; };
      function yerIpi(c, L) { var s = G.s; return serili(c ? X(ILK + (c - 1) * ARA + .62) : X(XS + BM), G.y + .13 * s, c ? -1 : 1, X(.35), X(6.38), .125 * s, L * s); }          // c: çocuk sayısı, L: çekilen ip
      S.ciz = function () {
        var s = G.s, e = M.yer(M.s), h = P(M.halka(M.s)), k = s * 1.32 / 120, p = M.ip(), i, c = cos(e.a), z = sin(e.a), q = function (x, y) { return f1(X(e.x + x * c - y * z)) + ' ' + f1(Y(e.y + x * z + y * c)); }; yuk.yer(X(e.x), Y(e.y), e.a); kat.kanca.ciz('M' + q(.4, .24) + 'L' + h);
        var yE = G.y - 64 * k, son2 = []; if (D.cocuk) { son2.push({ x: X(ILK), y: yE }, { x: X(ILK + (D.cocuk - 1) * ARA + .3), y: yE }); var x2 = X(ILK + (D.cocuk - 1) * ARA + .3); pal.kuyruk = 'C' + f1(x2 + .3 * s) + ' ' + f1(yE) + ' ' + f1(x2 + .34 * s) + ' ' + f1(yE + .3 * s) + ' ' + f1(x2 + .32 * s) + ' ' + f1(G.y + .13 * s); } else { son2.push({ x: X(XS + BM), y: G.y + .13 * s }); pal.kuyruk = ''; }
        pal.ciz(h, P(M.F), D.ip, son2);
        if (D.tas) {                                                // yükün ipi: makaranın üstünden iner, taşın makarasının altından dolanır, kola bağlanır
          var a = P(M.alt(M.s)), ds = M.in(), in2 = Math.min(ds, M.bosluk), bos = Math.max(0, ds - in2), xs = X(XT + RT - RS), yt = Y(M.inis - in2 / 2), us = yt - M.tasBoy * s, ym = us - (RS + .05) * s, xb = X(XT - .05), yb = Y(M.T[1] - .17);
          var Yt = ipYolu([{ x: a[0], y: a[1] }, { x: X(M.T[0]), y: Y(M.T[1]), r: RT * s, d: 1 }, { x: xs, y: ym, r: RS * s, d: 1 }, { x: xb, y: yb }]), dd = 'M' + (D.teker ? q(.25, .105) : q(.3, .03)) + 'L' + Yt.d.slice(1), nn = Math.min(5, bos / .32, Math.max(1, (us - Y(M.T[1])) / s / .05 - 2));
          for (i = 0; i < nn; i++) { var kk = Math.min(1, nn - i), yy = us - (i + .5) * .05 * s; dd += 'M' + f1(xs - .17 * s * kk) + ' ' + f1(yy) + 'a' + f1(.17 * s * kk) + ' ' + f1(.035 * s) + ' 0 1 0 ' + f1(.34 * s * kk) + ' 0a' + f1(.17 * s * kk) + ' ' + f1(.035 * s) + ' 0 1 0 ' + f1(-.34 * s * kk) + ' 0'; }
          ver(tasip, { d: dd }); tcark.yer(X(M.T[0]), Y(M.T[1]), -Yt.gec[1] / (RT * s)); tasi(kat.agir, xs, yt); tkas.yer(0, ym - yt, in2 / 2 / RS);
        }
        var canli = M.hal === 1 || M.hal === 3; kisi.forEach(function (q, i) { q.ciz(X(ILK + .27 + i * ARA) + (canli && zor > .97 && !A.az ? sin(t * 40 + i) * .5 : 0), G.y, k, p, zor, canli, i * .29); });
        ser.ciz(yerIpi(D.cocuk, p)); var L = M.cek * D.ip ? M.cek * s * .62 : 0, gor = canli && D.cocuk > 0 && L > .15 * s; ok.g.style.opacity = kat.ad.style.opacity = A.sinir((L / s - .15) / .12, 0, 1); if (gor) ok.ciz(X(ILK), G.y - 1.66 * s, L, 0); else ok.g.style.display = 'none'; kat.ad.style.display = gor ? '' : 'none'; ver(kat.ad, { x: X(ILK) + G.yazi * 1.6, y: G.y - 1.66 * s - G.yazi * .75 });
        var r = kat.ayak; r.yer(X(-D.a - S.kip), G.y + .4 * s); if (kat.boy) kat.boy.yer(X(XP * .5), Math.min(G.y - G.r - 3, Y(D.h) + .1 * s + G.r + 5));
      };
      S.kare = function (dt) {
        t += dt; if (!T.gidiyor || M.hal === 2 && zor === 0) return; var h = M.hal, hed = M.hal === 2 || !D.cocuk ? 0 : A.sinir(M.cek / (D.cocuk * GUC), 0, 1); M.adim(dt); zor += (hed - zor) * Math.min(1, dt * 6); if (M.hal === 2 && zor < .01) zor = 0; S.ciz();
        if (h !== M.hal && (M.hal === 2 || M.hal === 3)) { son = { c: D.cocuk, L: M.ip() }; T.soyle(M.hal === 2 ? 'Yük yukarı çıktı.' : 'Yük kaldı.'); }
      };
      return S;
    }
  }, { gorev: { soru: 'Tek çocuk fıçıyı römorka nasıl çıkarır?', kur: { h: 1.2, a: 2.6, n: 4, teker: 0, ip: 2, tas: 0, cocuk: 1 }, kilit: ['n', 'cocuk', 'h'], fici: true, romork: true } });

  /* ---- 9. Rampa biçiminde kesilmiş kâğıt kaleme sarılır; üst kenarı (mavi) vidanın dişi gibi dolanır. Sonra gerçek vida döner.
     Kâğıt kalemin soluna açılır (kalem katı aynalanır): Böylece sarılan kenar da vidanın dişi gibi sağa doğru yükselir, ikisi aynı yöne dolanır ---- */
  A.sahne('vida', function (kok) {
    var svg = resim(kok), V, t = 0, sar = 0, don = 0, kay = 0, Q, gk, gv, KG = '#FBE7A8';
    /* çubuğa sarılı mavi çizginin öndeki parçaları. u(l): çizginin l uzunluğundaki yüksekliği, w: sarılan uzunluk, r: yarıçap */
    function dolan(x, y, r, w, u, uz) { var d = '', l, acik = false; for (l = 0; l <= w + .01; l += 3) { var f = (w - l) / r, z = cos(f); if (z > -.02) { d += (acik ? 'L' : 'M') + f1(x - r * sin(f)) + ' ' + f1(y - u(l)); acik = true; } else acik = false; } return d; }
    function kalem() {
      gk.textContent = ''; var x = Q.x, y = Q.y, r = Q.r, H = Q.H, L = Q.L, w = sar * L, u = function (l) { return H * (1 - l / L); };
      A.sekil(gk, 'M' + (x - r) + ' ' + (y + 10) + 'V' + (y - H - 46) + 'L' + (x - r * .3) + ' ' + (y - H - 46 - r * 1.75) + 'H' + (x + r * .3) + 'L' + (x + r) + ' ' + (y - H - 46) + 'V' + (y + 10) + 'Z', '#8CC7BD', 5); A.sekil(gk, 'M' + (x - r * .3) + ' ' + (y - H - 46 - r * 1.75) + 'L' + x + ' ' + (y - H - 46 - r * 2.5) + 'L' + (x + r * .3) + ' ' + (y - H - 46 - r * 1.75) + 'Z', R.ink, 4); A.cizgi(gk, 'M' + (x - r) + ' ' + (y - H - 46) + 'q' + r / 2 + ' 12 ' + r + ' 0t' + r + ' 0', 4);
      /* kalemdeki kâğıt: en içteki sıra en yüksektir */
      if (w > 2) { var ust = 'M' + (x - r) + ' ' + y, i, tepe = []; for (i = 0; i <= 24; i++) { var q = -1 + i / 12, en = 0; for (var m = 0; m < 40; m++) { var f = (q <= 0 ? Math.asin(-q) : 2 * PI - Math.asin(q)) + m * 2 * PI, l = w - f * r; if (l < 0) break; en = u(l); } tepe.push([x + q * r, y - en]); } tepe.forEach(function (p) { ust += 'L' + f1(p[0]) + ' ' + f1(p[1]); }); ust += 'L' + (x + r) + ' ' + y + 'Z'; A.sekil(gk, ust, KG, 4); A.cizgi(gk, dolan(x, y, r, w, u), 6.5 + 5); A.cizgi(gk, dolan(x, y, r, w, u), 6.5, R.mavi); }
      if (w < L - 1) { var h = u(w), k = L - w; A.sekil(gk, 'M' + x + ' ' + y + 'V' + f1(y - h) + 'L' + f1(x + k) + ' ' + y + 'Z', KG, 4); A.cizgi(gk, 'M' + x + ' ' + f1(y - h) + 'L' + f1(x + k) + ' ' + y, 11.5); A.cizgi(gk, 'M' + x + ' ' + f1(y - h) + 'L' + f1(x + k) + ' ' + y, 6.5, R.mavi); }
    }
    function yerles() { ver(gk, { transform: 'translate(' + f1(ara(Q.x, Q.x2, A.yumusak(kay)) + Q.x) + ' 0) scale(-1 1)' }); }          // vida gelince kalem onun yanına kayar
    function vida() {                                              // dönen vidanın dişi yerinde durur gibi görünür, gövdesi iner: Bir turda bir diş boyu
      gv.textContent = ''; if (A.k < 2) return; var x = Q.vx, r = Q.vr, ad = Q.vad, y0 = Q.y - Q.vb, in2 = don * ad, bas = y0 - Q.vb2 + in2, uc = bas + Q.vu, i, d = '', f;
      A.kutu(gv, x - r * 3.4, y0, r * 6.8, Q.vb + 10, 6, AHSAP, 5); A.cizgi(gv, 'M' + (x - r * 2.9) + ' ' + (y0 + 26) + 'h' + r * 1.3 + 'M' + (x + r * 1.6) + ' ' + (y0 + 26) + 'h' + r * 1.2 + 'M' + (x - r * 2.6) + ' ' + (y0 + 64) + 'h' + r + 'M' + (x + r * 1.9) + ' ' + (y0 + 60) + 'h' + r * .9, 3.5, AHSAP2);
      A.sekil(gv, 'M' + (x - r) + ' ' + bas + 'V' + (uc - r) + 'L' + x + ' ' + (uc + r * .9) + 'L' + (x + r) + ' ' + (uc - r) + 'V' + bas + 'Z', DEMIR, 5);
      var kes = 'vdk'; el('rect', { x: x - r * 2, y: bas + 8, width: r * 4, height: Q.vu - r * 1.2 }, el('clipPath', { id: kes }, gv)); var g = el('g', { 'clip-path': 'url(#' + kes + ')' }, gv); for (i = -2; i < 14; i++) { d = ''; for (f = -8; f <= 8; f++) { var q = f / 8 * PI / 2; d += (f > -8 ? 'L' : 'M') + f1(x + 1.16 * r * sin(q)) + ' ' + f1(y0 - 200 + i * ad - ad * q / 2 / PI); } A.cizgi(g, d, 12); A.cizgi(g, d, 6.5, R.mavi); }
      A.sekil(gv, 'M' + (x - r * 1.9) + ' ' + bas + 'Q' + (x - r * 1.7) + ' ' + (bas - r * 1.1) + ' ' + x + ' ' + (bas - r * 1.1) + 'T' + (x + r * 1.9) + ' ' + bas + 'Z', '#A9B7D1', 5); var a = don * 2 * PI, c = cos(a); A.cizgi(gv, 'M' + f1(x - r * (.12 + 1.05 * Math.abs(c))) + ' ' + f1(bas - r * .72) + 'H' + f1(x + r * (.12 + 1.05 * Math.abs(c))), 9);
    }
    return {
      boy: function () { V = A.tuval(svg, [1240, 430], [480, 380]); Q = V.dik ? { x: 420, x2: 340, y: 345, r: 19, H: 150, L: 19 * (6.5 * PI + .06), vx: 135, vr: 24, vad: 45, vb: 130, vb2: 180, vu: 190 } : { x: 1070, x2: 930, y: 400, r: 37, H: 250, L: 37 * (8.5 * PI + .06), vx: 620, vr: 34, vad: 58, vb: 160, vb2: 225, vu: 235 }; gk = el('g', {}, svg); gv = el('g', {}, svg); yerles(); kalem(); vida(); },
      git: function (k, canli) { t = 0; if (k < 1) sar = 0; else if (k > 1 || !canli) sar = 1; else sar = 0; don = 0; kay = k < 2 ? 0 : canli && !A.az ? 0 : 1; yerles(); kalem(); vida(); },
      kare: function (dt) { t += dt; if (A.k === 1 && sar < 1) { sar = A.yumusak(t / 4.2); if (t > 4.2) sar = 1; kalem(); } if (A.k > 1) { if (kay < 1) { kay = Math.min(1, t / .9); yerles(); } var u = t % 9; don = A.az ? 1 : u < .6 ? 0 : u < 6 ? 1.9 * A.yumusak((u - .6) / 5.4) : u < 7.2 ? 1.9 : 1.9 * (1 - A.yumusak((u - 7.2) / 1.8)); vida(); } }
    };
  });

  $('#phet').onclick = function () { A.ac({ baslik: 'PhET: Denge ve kaldıraç', phet: 'https://phet.colorado.edu/sims/html/balancing-act/latest/balancing-act_tr.html' }); };
  A.basla({ dosya: '__AD__', yol: ['Giriş', 'Kavramlar', 'Deney', 'Tartışma'] });
})();

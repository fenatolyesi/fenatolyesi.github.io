/* Enerji dönüşümleri: slaytların sahneleri. Yerleri ve sözleri ders/donusum.html içinde.
   Şeridin genişliği bir saniyede geçen enerjidir; her parçanın payları PARCA tablosundadır (tipik verimler). Bir parçaya giren, çıkanların toplamına eşittir: Kalan pay kırmızı şeritle yukarı ayrılır.
   Renkler: mavi yükseklik, sarı hareket, kırmızı ısı, mor elektrik, yeşil saklı enerji (yay, yemek, akü), soluk sarı ışık, camgöbeği rüzgâr. */
(function () {
  'use strict';
  var A = window.Sunum, R = A.renk, el = A.el, ver = A.ver, $ = A.$, I = R.ink, PI = Math.PI, TEAL = '#2A9D8F', GRI = '#9FB0CC', YESIL = '#3FA66B', MOR = '#8F6FD8', TAHTA = '#DDB07A';
  var resim = function (kok) { return $('.resim svg', kok); };
  function f1(v) { return Math.round(v * 10) / 10; }
  function yaklas(v, h, dt, s) { return h + (v - h) * Math.exp(-dt / s); }
  function yerles(g, x, y, s, a) { ver(g, { transform: 'translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ')' + (s === undefined ? '' : ' scale(' + s.toFixed(4) + ')') + (a ? ' rotate(' + a.toFixed(2) + ')' : '') }); }

  /* ================= TOP ================= */
  /* bırakılan topun kesin hesabı. h0: yükseklik, q: her sekişten sonra kalan pay, g: çekim. hal(t): yükseklik h, hareket k, ezilme e, ısı s (toplamları hep h0), ez: ezilme 0..1, n: kaçıncı sekiş */
  var C = .11;
  function Film(h0, q, g) {
    var P = [], t = Math.sqrt(2 * h0 / g), E = h0, F, r, n = 0; if (h0 < .5) h0 = E = 0; P.push({ t: 0, s: t, E: E, tepe: 0, n: 0 });
    while (E > 0) { F = E * q < .015 * h0 ? 0 : E * q; n++; P.push({ t: t, s: C, yer: true, E: E, F: F, n: n }); t += C; E = F; if (E > 0) { r = Math.sqrt(2 * E / g); P.push({ t: t, s: 2 * r, E: E, tepe: t + r, n: n }); t += 2 * r; } }
    return { P: P, son: t, tepe: function (n) { var p = P.filter(function (p) { return !p.yer && p.n === n; })[0]; return p ? { t: p.tepe, h: p.E } : { t: t, h: 0 }; }, hal: function (z) {
      if (z >= t || !h0) return { h: 0, k: 0, e: 0, s: h0, ez: q ? 0 : 1, n: n }; z = Math.max(0, z); var i = 0, p, d, u, c, Q; while (i < P.length - 1 && z >= P[i].t + P[i].s) i++; p = P[i];
      if (!p.yer) { d = z - p.tepe; d = g * d * d / 2; return { h: p.E - d, k: d, e: 0, s: h0 - p.E, ez: 0, n: p.n }; }
      u = (z - p.t) / p.s; Q = p.E - (p.E - p.F) * (u + Math.sin(2 * PI * u) / (2 * PI)); c = Math.cos(PI * u); c *= c; return q ? { h: 0, k: Q * c, e: Q - Q * c, s: h0 - Q, ez: Math.sqrt(p.E / h0) * Math.sin(PI * u), n: p.n } : { h: 0, k: Q, e: 0, s: h0 - Q, ez: A.yumusak(u), n: p.n };
    } };
  }
  A.film = Film;
  var TOP = [{ ad: 'zıpzıp', q: .82, r: '#2FA79B' }, { ad: 'futbol', q: .66, r: '#FFFFFF' }, { ad: 'tenis', q: .54, r: '#D3E04C' }, { ad: 'hamur', q: 0, r: '#D8A2B4' }];
  /* top: ciz(x, yAlt, ez, dönme) */
  function Top(ust, tur, r, w) {
    var g = el('g', {}, ust), d = el('g', {}, g), T = TOP[tur], k = 'fill="none" stroke-linecap="round"', no = 'tp' + (Top.no = (Top.no || 0) + 1); w = w || Math.max(3, r * .16);
    el('circle', { cy: 0, r: r }, el('clipPath', { id: no }, g)); el('circle', { r: r, fill: T.r }, d); var ic = el('g', {}, el('g', { 'clip-path': 'url(#' + no + ')' }, d));
    ic.innerHTML = tur === 0 ? '<path d="M' + -r * 1.1 + ' ' + -r * .1 + 'Q' + -r * .4 + ' ' + -r * .7 + ' ' + r * .1 + ' 0T' + r * 1.2 + ' ' + r * .1 + '" stroke="#EAF7F5" stroke-width="' + r * .42 + '" ' + k + '/>'
      : tur === 2 ? '<g stroke="#fff" stroke-width="' + r * .2 + '" ' + k + '><circle cx="' + -r * 1.2 + '" r="' + r * .9 + '"/><circle cx="' + r * 1.2 + '" r="' + r * .9 + '"/></g>'
      : tur === 1 ? '<path d="' + besgen(0, 0, r * .4) + besgen(0, -r * 1.02, r * .36) + besgen(r * .97, -r * .32, r * .36) + besgen(r * .6, r * .83, r * .36) + besgen(-r * .6, r * .83, r * .36) + besgen(-r * .97, -r * .32, r * .36) + '" fill="' + I + '"/>'
      : '<path d="M' + -r * .5 + ' ' + -r * .2 + 'q' + r * .35 + ' ' + -r * .4 + ' ' + r * .7 + ' ' + -r * .1 + 'M' + -r * .1 + ' ' + r * .4 + 'q' + r * .3 + ' ' + r * .15 + ' ' + r * .55 + ' ' + -r * .15 + '" stroke="#B87C90" stroke-width="' + r * .14 + '" ' + k + '/>';
    el('circle', { r: r, fill: 'none', stroke: I, 'stroke-width': w }, d);
    return { g: g, r: r, ciz: function (x, y, ez, don) { var h = tur === 3, sy = 1 - (h ? .6 : .3) * ez, sx = 1 + (h ? .6 : .2) * ez; ver(d, { transform: 'translate(' + x.toFixed(2) + ' ' + (y - r * sy).toFixed(2) + ') scale(' + sx.toFixed(4) + ' ' + sy.toFixed(4) + ')' }); if (tur !== 3) ver(ic, { transform: 'rotate(' + (don || 0).toFixed(1) + ')' }); } };
  }
  function besgen(x, y, r) { var d = '', i; for (i = 0; i < 5; i++) d += (i ? 'L' : 'M') + f1(x + r * Math.sin(i * PI * .4)) + ' ' + f1(y - r * Math.cos(i * PI * .4)); return d + 'Z'; }
  /* topun eskiden çıktığı yer: kesik çizgili halka */
  function iz(ust, x, y, r) { return el('circle', { cx: f1(x), cy: f1(y - r), r: r, fill: 'none', stroke: R.cizgi, 'stroke-width': Math.max(2.5, r * .13), 'stroke-dasharray': '.1 ' + f1(r * .39), 'stroke-linecap': 'round' }, ust); }
  /* topu yukarı kaldırmış çocuk. (x, y) ayaklarının yeri; topun altı, elinin HEL x s kadar üstündedir */
  var HEL = 107, KOLX = 34;
  function birakan(ust, x, y, s, o) {
    var g = el('g', { transform: 'translate(' + x + ' ' + y + ') scale(' + s + ')' }, ust), son = -1; o = o || {};
    return { g: g, ciz: function (k) { k = Math.round(A.yumusak(k) * 20) / 20; if (k === son) return; son = k; var u = 1 - k; g.innerHTML = A.cocuk({ ust: o.ust || '#7259B8', sac: o.sac, uzun: o.uzun, agiz: 1, kal: [0, -52], om: [1, -84], el: [[-15, -46], [KOLX - 15 * k, -104 * u - 47 * k]], ayak: [[-8, 0], [8, 0]] }); } };
  }

  /* ---- 1. Kapak ve 11. Kapanış: çocuk topu bırakır, top her sekişte biraz daha alçağa çıkar, sonunda durur ---- */
  function manzara(kok, yatay, dik) {
    var svg = resim(kok), Q, F, top, kisi, kat, t = -1, L, don = 0, n;
    function bas() { t = -1; n = 0; kat.textContent = ''; don = 0; ciz(); }
    function X(z) { return Q.x + (L * (1 - Math.pow(1 - Math.min(1, z / F.son), 1.9))); }
    function ciz() {
      var z = Math.max(0, t), H = F.hal(z), x = X(z); top.ciz(x, Q.y - H.h, H.ez * .9, (x - Q.x) / top.r * 57); kisi.ciz(A.sinir((t - .15) / .5, 0, 1));
      while (n < 9) { var p = F.tepe(n), son = n === 0; if (z < p.t + (son ? .25 : .02) || p.h < Q.r * 1.1 || t < 0) break; iz(kat, X(p.t), Q.y - p.h, Q.r); n++; }
    }
    return {
      boy: function () { var V = A.tuval(svg, yatay.boy, dik.boy); Q = V.dik ? dik : yatay; el('rect', { x: -900, y: Q.y, width: V.w + 1800, height: V.h * 2, fill: R.zemin }, svg); A.cizgi(svg, 'M-900 ' + Q.y + 'H' + (V.w + 900), 5); kat = el('g', {}, svg); kisi = birakan(svg, Q.kx, Q.y, Q.s); Q.x = Q.kx + (KOLX + 5) * Q.s + Q.r * .35; L = Q.son - Q.x; F = Film(HEL * Q.s, .74, Q.g); top = Top(svg, 1, Q.r); bas(); },
      git: function () { bas(); if (A.az) { t = F.son; ciz(); return; } var bek = A.sonra(.9, function () { t = 0; }); A.sar = function (z) { A.birak(bek); t = z; ciz(); }; },          // sar: öğretmen sayfasının resmi için filmi ileri alır
      kare: function (dt) { if (t < 0 || A.az) return; var e = t; t += dt; ciz(); if (e < F.son + 2.6 && t >= F.son + 2.6) { bas(); A.sonra(1.1, function () { t = 0; }); } }
    };
  }
  A.sahne('kapak', function (kok) { return manzara(kok, { boy: [1366, 470], y: 330, s: 2.05, kx: 640, r: 27, son: 1290, g: 760 }, { boy: [480, 400], y: 262, s: 1.35, kx: 70, r: 18, son: 448, g: 520 }); });
  A.sahne('kapanis', function (kok) { return manzara(kok, { boy: [1366, 420], y: 292, s: 1.85, kx: 300, r: 25, son: 1130, g: 700 }, { boy: [480, 330], y: 206, s: 1.25, kx: 70, r: 17, son: 448, g: 480 }); });

  /* ---- 2. Tahmin: direğe dokunulur, sonra top bırakılır ---- */
  A.sahne('isinma', function (kok) {
    var svg = resim(kok), Q, F, top, kisi, kat, isa, t = -1, bitti = false, T = A.tahmin(svg, { bas: .06, son: .97, uzak: 130, r: 20, yak: 26, yer: function (k) { return { x: Q.dx, y: Q.y - k * Q.h, a: 0 }; } });
    function ciz() { var H = F.hal(Math.max(0, t)); top.ciz(Q.tx, Q.y - H.h, H.ez * .9, 0); kisi.ciz(t < 0 ? 0 : (t - .15) / .5); }
    function isaretle() { bitti = true; isa.textContent = ''; var y = Q.y - F.tepe(1).h; iz(isa, Q.tx, y, Q.r); iz(isa, Q.tx, Q.y - F.tepe(0).h, Q.r); ver(A.cizgi(isa, 'M' + (Q.tx + Q.r + 8) + ' ' + y + 'H' + (Q.dx - 12), 5, R.mavi), { 'stroke-dasharray': '.1 11' }); }
    return {
      boy: function () {
        var V = A.tuval(svg, [1240, 330], [480, 300]); Q = V.dik ? { y: 276, s: 1.55, kx: 120, dx: 270, r: 17, g: 620 } : { y: 300, s: 1.95, kx: 440, dx: 660, r: 24, g: 800 }; Q.h = (HEL + 16) * Q.s; Q.tx = Q.kx + (KOLX + 5) * Q.s + Q.r * .35;
        el('rect', { x: V.dik ? 0 : 160, y: Q.y, width: V.dik ? 480 : 920, height: 24, fill: R.zemin }, svg); A.cizgi(svg, 'M' + (V.dik ? 0 : 160) + ' ' + Q.y + 'h' + (V.dik ? 480 : 920), 5); A.kutu(svg, Q.dx - 7, Q.y - Q.h - 8, 14, Q.h + 8, 4, '#fff', 4); isa = el('g', {}, svg); kat = el('g', {}, svg);
        kisi = birakan(svg, Q.kx, Q.y, Q.s); top = Top(svg, 1, Q.r); F = Film(HEL * Q.s, TOP[1].q, Q.g); bitti = false; ciz(); T.ciz(kat);
      },
      git: function (k, canli) { t = -1; bitti = false; isa.textContent = ''; if (k) { if (canli) { t = 0; A.beklet(); } else { t = F.son; isaretle(); } } ciz(); T.ciz(kat); },
      kare: function (dt) { if (t < 0) return; t += dt; ciz(); if (!bitti && t >= F.tepe(1).t) { isaretle(); A.goster(); } }
    };
  });

  /* geniş ok: kenar çizgisi her genişlikte aynıdır. ciz(L): boyu */
  function GenisOk(ust, x, y, aci, w, renk) { var p = el('path', { fill: renk, stroke: I, 'stroke-width': 5, 'stroke-linejoin': 'round', transform: 'translate(' + x + ' ' + y + ') rotate(' + aci + ')' }, ust); return { ciz: function (L) { var b = Math.min(L * .7, Math.max(16, w * .62)), s = w / 2 + Math.max(8, w * .2), m = L - b; p.style.display = L < 4 ? 'none' : ''; ver(p, { d: 'M0 ' + -w / 2 + 'H' + f1(m) + 'V' + -s + 'L' + f1(L) + ' 0L' + f1(m) + ' ' + s + 'V' + w / 2 + 'H0Z' }); } }; }

  /* ---- 3. Oyun oynanan telefon; içine bakınca pildeki enerjinin üç yere gittiği görünür ---- */
  A.sahne('oyun', function (kok) {
    var svg = resim(kok), oyun, ic, ok, ad, t = 0, k = 0, top, F = Film(66, .9999, 190), V, tur = 2 * Math.sqrt(2 * 66 / 190) + C;
    function ciz() {
      var z = (t % tur) + Math.sqrt(2 * 66 / 190), H = F.hal(z), yol = (t * 46) % 150, d = '', i; top.ciz(-70, 52 - H.h, H.ez * .8, t * 150); for (i = -2; i < 3; i++) d += 'M' + (i * 150 - yol + 60) + ' 52v-26h30v26'; ver(oyun.engel, { d: d }); ver(oyun, { opacity: 1 - k }); ver(ic, { opacity: k });
      var e = A.yumusak(k); ok[0].ciz(100 * e); ok[1].ciz((V.dik ? 128 : 160) * e); ok[2].ciz(98 * e); ad.forEach(function (a) { ver(a, { opacity: A.sinir(k * 3 - 2, 0, 1) }); });
    }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 440], [480, 420]); var g = el('g', { transform: V.dik ? 'translate(198 208) scale(.74)' : 'translate(620 222) scale(1.12)' }, svg), deri = '#E9B48C';
        ok = [GenisOk(g, 0, -86, -90, 30, '#FFF4C2'), GenisOk(g, V.dik ? 160 : 176, 6, 0, 9, '#A9BAD6'), GenisOk(g, 0, 84, 90, 96, R.kirmizi)];
        /* avuçlar telefonun arkasında, başparmaklar önünde */
        [-1, 1].forEach(function (y) { A.sekil(el('g', { transform: 'scale(' + y + ' 1)' }, g), 'M150 150L150 40Q150 -46 196 -46Q232 -44 232 0Q236 60 262 96L262 150Z', deri, 5); });
        A.kutu(g, -190, -96, 380, 192, 26, '#33436F', 6); A.kutu(g, -152, -78, 304, 156, 8, '#DCE9FA', 4); el('rect', { x: -150, y: -76, width: 300, height: 152, rx: 6 }, el('clipPath', { id: 'oy1' }, svg)); var ek = el('g', { 'clip-path': 'url(#oy1)' }, g);
        oyun = el('g', {}, ek); el('circle', { cx: 104, cy: -44, r: 15, fill: '#FFF4C2', stroke: I, 'stroke-width': 3 }, oyun); el('rect', { x: -152, y: 52, width: 304, height: 30, fill: '#8CCB9B' }, oyun); A.cizgi(oyun, 'M-152 52H152', 4); oyun.engel = A.sekil(oyun, '', TAHTA, 4); top = Top(oyun, 0, 13);
        ic = el('g', { opacity: 0 }, ek); el('rect', { x: -152, y: -78, width: 304, height: 156, fill: '#4B5C8C' }, ic); A.cizgi(ic, 'M-60 0H-120V-50H-90M60 0H120V50H88M-60 24H-104V56', 4, '#8FA0CB'); A.kutu(ic, 62, -20, 12, 40, 3, GRI, 4); A.kutu(ic, -66, -38, 130, 76, 8, YESIL, 5); A.yazi(ic, -1, 12, 'pil', { b: 36, k: 700, renk: '#fff' });
        [-1, 1].forEach(function (y) { A.sekil(el('g', { transform: 'scale(' + y + ' 1)' }, g), 'M250 92Q214 66 176 40Q150 26 148 12Q152 -4 176 4Q214 16 244 40', deri, 5); });
        var b = V.dik ? 30 : 31; ad = [A.yazi(g, 34, -140, 'ışık', { b: b, k: 700, yer: 'start' }), A.yazi(g, V.dik ? 298 : 348, V.dik ? 16 : 16, 'ses', { b: b, k: 700, yer: 'start' }), A.yazi(g, 80, 156, 'ısı', { b: b, k: 700, yer: 'start' })]; ciz();
      },
      git: function (n, canli) { if (canli && n) { A.yuru(1, function (q) { k = q; ciz(); }); A.sonra(.7, A.ses.oyun); } else { k = n ? 1 : 0; ciz(); } },
      kare: function (dt) { if (A.az || k === 1) return; t += dt; ciz(); }
    };
  });

  /* ---- enerji sütunu: alttan üste yükseklik, yay, hareket, ısı. Boyu piksel, eni w ---- */
  function Sutun(ust, x, y, w) {
    var g = el('g', {}, ust), r = [R.mavi, YESIL, R.sari, R.kirmizi].map(function (c) { return el('rect', { x: x, width: w, fill: c }, g); }), cer = el('rect', { x: x, width: w, fill: 'none', stroke: I, 'stroke-width': 4, 'stroke-linejoin': 'round' }, g);
    return { g: g, taban: function (v) { y = v; }, ver: function (L) { var a = y; L.forEach(function (h, i) { h = Math.max(0, h); a -= h; ver(r[i], { y: a.toFixed(2), height: h.toFixed(2) }); }); ver(cer, { y: a.toFixed(2), height: (y - a).toFixed(2) }); g.style.display = y - a < 1 ? 'none' : ''; } };
  }
  function halka(ust, r) { return el('circle', { r: r, fill: 'none', stroke: R.tut, 'stroke-width': 5, 'class': 'halka' }, ust); }

  /* ---- 4. Yay ve top: sayısal hesap. y: yayın üst ucunun (topun altının) yeri, 0 yayın boş boyu, yukarı artı. Yay ancak y < 0 iken iter, sıkışıp açılırken enerjinin bir payı ısıya gider.
     m: topun kütlesi, x0: bırakıldığı andaki sıkışma, z: enerji sütununun sıfırı (boş boydan bu kadar aşağısı) ---- */
  var YK = 76, YG = 931, YSUR = .9, EN = 84, YIKI = 76;                       // hafif topta yayın sertliği / kütle, çekim, sönme, en çok sıkışma, gösteride sağdaki yayın sıkışması (soldakinin iki katı)
  function yaySag(m) { return YG * m / YK; }                                  // topun ağırlığı yayı bu kadar bastırır
  function Yayli(m, x0, z) {
    var Y = { m: m, y: -x0, v: 0, hal: 0, tepe: null, indi: false, x0: x0 }, art = 0, k = YK / m, c = YSUR / m, E0; if (z === undefined) z = EN;
    function E() { return [Y.y + z, Y.y < 0 ? k * Y.y * Y.y / 2 / YG : 0, Y.v * Y.v / 2 / YG]; } function top() { var e = E(); return e[0] + e[1] + e[2]; } E0 = top();
    function adim(h) { var f = function (y, v) { return -YG + (y < 0 ? -k * y - c * v : 0); }, a = f(Y.y, Y.v), vy = Y.v + a * h / 2, yy = Y.y + Y.v * h / 2, once = Y.v; Y.v += f(yy, vy) * h; Y.y += vy * h; if (once > 0 && Y.v <= 0 && Y.tepe === null) Y.tepe = Y.y; if (Y.tepe !== null && Y.y < 0) Y.indi = true; }
    Y.birak = function () { Y.hal = 1; }; Y.enerji = function () { var e = E(); e.push(Math.max(0, E0 - e[0] - e[1] - e[2])); return e; };
    Y.adim = function (dt) { if (Y.hal !== 1) return; art += dt; while (art > 1 / 960) { adim(1 / 960); art -= 1 / 960; } if (Y.y < 0 && Math.abs(Y.v) < .4 && Math.abs(Y.y + YG / k) < .1) { Y.v = 0; Y.y = -YG / k; Y.hal = 2; if (Y.tepe === null) Y.tepe = Y.y; } }; return Y;
  }
  A.yayli = Yayli;
  /* Gösteride iki top aynı yükseklikten fırlar (sağdaki yay bir kütüğün üstünde durur): Arkadaki eş aralıklı çizgilerden soldaki top birincisine, sağdaki dördüncüsüne çıkar. Hafif topta sütunun kırmızı dışındaki boyu, topun ortasının çıktığı yere kadardır.
     Yayın açılışı saniyenin onda birinde biter: Yeşilin sarıya döndüğü görülsün diye ilk uçuş, top geri inene kadar ağır çekimdir; zaman iki topta hep aynı akar */
  A.sahne('yay', function (kok) {
    var svg = resim(kok), V, L = [], elle = false, hiz = 1, YAVAS = .4, CIZ = 122, ARA = (function () { var y = Yayli(1, YIKI / 2); y.birak(); while (y.tepe === null) y.adim(1 / 480); return y.tepe + YIKI / 2; })();        // CIZ: çizginin, topun ortasının en alttaki yerinden yüksekliği. ARA: soldaki topun çıktığı kadar
    function tur(q) { q.kap.textContent = ''; q.top = q.agir ? Agir(q.kap, q.r) : Top(q.kap, 0, q.r); if (q.dug) q.dug.yaz(q.agir ? 'ağır' : 'hafif'); }
    function kur(q) { var m = q.agir ? 1.5 : 1; q.x0 = A.sinir(q.x0, yaySag(m), EN); q.Y = Yayli(m, q.x0, elle ? EN : q.x0); }
    /* resim, tutulan ya da değişen topun yeni yerine bir anda atlamaz: aradaki fark (of) söner */
    function yenile(q, f) { var e = q.Y.y + q.of; f(); kur(q); q.of = e - q.Y.y; }
    function ciz(q) {
      var o = V.o, yer = q.Y.y + q.of, tb = V.taban - (elle ? 0 : q.n * YIKI / 2 * o), y0 = tb - (EN + 34) * o, y = y0 - Math.min(0, yer) * o, ty = y0 - yer * o, i, d = '', n = 6, w = 25 * o, a = tb - 5 * o, h = a - y - 7 * o; q.y0 = y0; q.kutuk.style.display = !elle && q.n ? '' : 'none'; ver(q.alt, { y: tb - 7 * o });
      for (i = 0; i <= n * 2; i++) d += (i ? 'L' : 'M') + f1(q.x + (i === 0 || i === n * 2 ? 0 : i % 2 ? w : -w)) + ' ' + f1(a - h * i / (n * 2)); ver(q.yay[0], { d: d }); ver(q.yay[1], { d: d }); ver(q.tabla, { y: f1(y) }); q.top.ciz(q.x, ty, 0, 0);
      var gor = elle || A.k > 0; q.sut.g.style.visibility = gor ? '' : 'hidden'; if (gor) { q.sut.taban(y0 + (elle ? EN : q.x0) * o - q.r); q.sut.ver(q.Y.enerji().map(function (e) { return e * q.Y.m * o; })); }
      ver(q.hal, { cx: q.x, cy: f1(ty - q.r) }); q.hal.style.display = elle && q.Y.hal !== 1 ? '' : 'none'; ver(q.tut, { transform: 'translate(' + q.x + ' ' + f1(ty - q.r) + ')' }); q.tut.style.display = elle ? '' : 'none';
      if (q.Y.tepe > 4 && !q.Y.iz) { q.Y.iz = true; q.izler = q.izler.concat(q.Y.tepe).slice(-2); izle(q); }
    }
    /* çıktığı yer noktalı halkayla kalır; bir önceki deneme daha soluktur */
    function izle(q) { q.isa.textContent = ''; q.izler.forEach(function (t, i, D) { ver(iz(q.isa, q.x, q.y0 - t * V.o, q.r), { opacity: i < D.length - 1 ? .4 : 1, stroke: '#6E7FA3' }); }); }
    function yap(n) {
      var o = V.o, q = { n: n, x: V.x[n], r: 22 * o, x0: 0, of: 0, agir: false, izler: [] }, w = 25 * o; q.kutuk = A.kutu(svg, q.x - 46 * o, V.taban - YIKI / 2 * o, 92 * o, YIKI / 2 * o + 3, 4, TAHTA, 5); q.yay = [el('path', { fill: 'none', stroke: I, 'stroke-width': 9.5 * o, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, svg), el('path', { fill: 'none', stroke: '#C9D3E6', 'stroke-width': 4.2 * o, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, svg)];
      q.alt = A.kutu(svg, q.x - w - 13 * o, 0, 2 * w + 26 * o, 12 * o, 3, GRI, 4); q.tabla = A.kutu(svg, q.x - w - 9 * o, 0, 2 * w + 18 * o, 11 * o, 4, GRI, 4); q.sut = Sutun(svg, q.x + V.sx, 0, 38 * o); q.kap = el('g', {}, svg); q.isa = el('g', {}, svg); q.hal = halka(svg, q.r + 9); q.tut = el('g', {}, svg); el('circle', { r: 44 * o, fill: 'transparent' }, q.tut);
      A.tut(svg, q.tut, { ad: n ? 'Sağdaki top' : 'Soldaki top', al: function (x, y) { yenile(q, function () { if (q.Y.hal) q.x0 = -q.Y.y; }); q.bas = q.x0 - y / o; }, cek: function (x, y) { q.x0 = q.bas + y / o; kur(q); ciz(q); }, tus: function (d) { yenile(q, function () { q.x0 -= d * 8; }); ciz(q); }, koy: function () { q.Y.birak(); hiz = YAVAS; } });
      q.dug = A.dugme(svg, q.x + V.dx, V.dy, 'hafif', function () { yenile(q, function () { q.agir = !q.agir; if (q.Y.hal) q.x0 = 0; tur(q); }); ciz(q); }, { b: V.dik ? 26 : 30, w: V.dik ? 104 : 118 }); tur(q); kur(q); L.push(q);
    }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 386], [480, 480]); V.o = V.dik ? 1.16 : 1; V.x = V.dik ? [92, 324] : [430, 830]; V.sx = V.dik ? 58 : 68; V.taban = V.dik ? 412 : 354; V.dx = V.dik ? 0 : -134; V.dy = V.taban + (V.dik ? 38 : -22); L = []; var o = V.o, yr = V.taban - (YIKI / 2 + EN + 34 - YIKI) * o - 22 * o, sol = V.dik ? 0 : 180, en = V.dik ? 480 : 880, i;
        svg.ara = el('g', {}, svg); for (i = 0; i < 5; i++) A.cizgi(svg.ara, 'M' + (V.dik ? 8 : 330) + ' ' + f1(yr - i * ARA * o) + 'H' + (V.dik ? 472 : 1010), 3, R.zemin); svg.cizgi = ver(A.cizgi(svg, 'M' + (V.dik ? 8 : 330) + ' ' + f1(V.taban - (34 + CIZ) * o - 22 * o) + 'H' + (V.dik ? 472 : 1010), 4, R.cizgi), { 'stroke-dasharray': '12 10' });
        el('rect', { x: sol, y: V.taban + 4, width: en, height: V.dik ? 70 : 28, fill: R.zemin }, svg); A.cizgi(svg, 'M' + sol + ' ' + (V.taban + 4) + 'h' + en, 5); yap(0); yap(1);
      },
      git: function (k, canli) {
        var e = k > 1; if (e !== elle || !canli || k < 2) { elle = e; hiz = YAVAS; L.forEach(function (q, n) { q.agir = e && n === 1; q.x0 = e ? 0 : n ? YIKI : YIKI / 2; q.of = 0; q.izler = []; q.isa.textContent = ''; tur(q); kur(q); }); }
        svg.cizgi.style.display = e ? '' : 'none'; svg.ara.style.display = e ? 'none' : ''; L.forEach(function (q) { q.dug.g.style.display = e ? '' : 'none'; if (k === 1) { q.Y.birak(); if (!canli) q.Y.adim(60); } ciz(q); });
      },
      kare: function (dt) {
        hiz = L.some(function (q) { return q.Y.hal === 1 && !q.Y.indi; }) ? YAVAS : Math.min(1, hiz + dt * .5);
        L.forEach(function (q) { if (q.Y.hal !== 1 && !q.of) return; q.of = Math.abs(q.of) < .2 ? 0 : q.of * Math.exp(-dt / .1); q.Y.adim(dt * hiz); ciz(q); });
      }, hal: function () { return L; }, CIZ: CIZ
    };
  });
  /* ağır top: demir gülle */
  function Agir(ust, r) { var g = el('g', {}, ust); el('circle', { r: r, fill: '#5B6E94', stroke: I, 'stroke-width': Math.max(3, r * .16) }, g); A.cizgi(g, 'M' + -r * .5 + ' ' + -r * .3 + 'Q' + -r * .3 + ' ' + -r * .6 + ' ' + r * .05 + ' ' + -r * .62, r * .16, '#C9D3E6'); return { g: g, r: r, ciz: function (x, y) { yerles(g, x, y - r); } }; }

  /* ---- 5. Seken toplar: her sekişte bir pay ısıya gider. Sütunun boyu bırakıldığı yüksekliktir ---- */
  A.sahne('sekis', function (kok) {
    var svg = resim(kok), V, L = [], elle = false, bekle = false, YUK = 246;
    function kur(q) { q.F = Film(q.h, TOP[q.tur].q, YG); q.t = -1; q.bak = false; q.kap.textContent = ''; q.top = Top(q.kap, q.tur, q.r); q.isa.textContent = ''; q.dug.yaz(TOP[q.tur].ad); ciz(q); }
    function ciz(q) {
      var H = q.t < 0 ? { h: q.h, k: 0, e: 0, s: 0, ez: 0 } : q.F.hal(q.t), y = q.y - H.h; q.top.ciz(q.x, y, H.ez, 0); q.sut.ver([H.h, H.e, H.k, H.s]); q.sut.g.style.visibility = elle || A.k ? '' : 'hidden'; ver(q.hal, { cx: q.x, cy: y - q.r }); q.hal.style.display = elle && (q.t < 0 || q.t > q.F.son) ? '' : 'none'; ver(q.tut, { transform: 'translate(' + q.x + ' ' + (y - q.r) + ')' }); q.tut.style.display = elle ? '' : 'none';
      if (!q.bak && q.t >= q.F.tepe(1).t && TOP[q.tur].q) { q.bak = true; var h = q.F.tepe(1).h; iz(q.isa, q.x, q.y - h, q.r); ver(A.cizgi(q.isa, 'M' + (q.x - q.r - 12) + ' ' + (q.y - h) + 'h' + (V.dik ? -26 : -60), 4, R.mavi), { 'stroke-dasharray': '.1 10' }); }
    }
    function yap(n) {
      var q = { x: V.dik ? [92, 328][n] : [430, 830][n], y: V.yer, r: V.dik ? 22 : 24, tur: n ? 2 : 0, h: YUK }; q.isa = el('g', {}, svg); q.sut = Sutun(svg, q.x + (V.dik ? 54 : 76), q.y - 2, 38); q.kap = el('g', {}, svg); q.hal = halka(svg, q.r + 9); q.tut = el('g', {}, svg); el('circle', { r: 42, fill: 'transparent' }, q.tut);
      A.tut(svg, q.tut, { ad: n ? 'Sağdaki top' : 'Soldaki top', al: function () { if (q.t >= 0) { q.h = q.F.hal(q.t).h; kur(q); } }, cek: function (x, y) { q.h = A.sinir(q.y - y - q.r, 0, YUK + 24); kur(q); }, tus: function (d) { q.h = A.sinir(q.h + d * 14, 0, YUK + 24); kur(q); }, koy: function () { if (q.h > 2) q.t = 0; } });
      q.dug = A.dugme(svg, q.x - (V.dik ? 0 : 124), V.dik ? q.y + 40 : q.y - 32, 'futbol', function () { q.tur = (q.tur + 1) % 4; if (q.t >= 0) q.h = q.F.P[0].E || q.h; kur(q); }, { b: V.dik ? 26 : 30, w: V.dik ? 112 : 130 }); L.push(q);
    }
    return {
      boy: function () { V = A.tuval(svg, [1240, 386], [480, 440]); L = []; var y = V.yer = V.dik ? 350 : 354; el('rect', { x: V.dik ? 0 : 180, y: y, width: V.dik ? 480 : 880, height: V.dik ? 84 : 26, fill: R.zemin }, svg); A.cizgi(svg, 'M' + (V.dik ? 0 : 180) + ' ' + y + 'h' + (V.dik ? 480 : 880), 5); yap(0); yap(1); },
      git: function (k, canli) { var e = k > 1; if (e !== elle || !canli || k < 2) { elle = e; L.forEach(function (q, n) { q.tur = n ? 2 : 0; q.h = e ? 150 : YUK; kur(q); }); } L.forEach(function (q) { q.dug.g.style.display = e ? '' : 'none'; if (k === 1) q.t = canli ? 0 : q.F.son + 1; ciz(q); }); bekle = k === 1 && canli; if (bekle) A.beklet(); },
      kare: function (dt) { L.forEach(function (q) { if (q.t >= 0 && q.t < q.F.son + .5) { q.t += dt; ciz(q); } }); if (bekle && L.every(function (q) { return q.t > q.F.tepe(3).t; })) { bekle = false; A.goster(); } }, hal: function () { return L; }
    };
  });

  /* ================= ENERJİ ZİNCİRİ ================= */
  /* türler. r: şeridin rengi, c: yazının altındaki renk */
  var TUR = { isik: { ad: 'ışık', r: '#FFF4C2', c: '#FFF4C2' }, ruzgar: { ad: 'rüzgâr', r: '#4CC5D4', c: '#BDEBF1' }, donme: { ad: 'dönme', r: R.sari, c: '#FFE28F' }, su: { ad: 'akan su', r: R.mavi, c: '#C6DCFA' }, elek: { ad: 'elektrik', r: MOR, c: '#DDD0F5' }, isi: { ad: 'ısı', r: R.kirmizi, c: '#F9C3CB' }, yemek: { ad: 'yemek', r: YESIL, c: '#BFE6CF' }, ses: { ad: 'ses', r: '#A9BAD6', c: '#DCE4F0' } };
  /* çizim kısaltmaları: parçalar 100 x 100'lük karenin içinde, ortası (0, 0) */
  function S(d, dolgu, w) { return '<path d="' + d + '" fill="' + (dolgu || 'none') + '" stroke="' + I + '" stroke-width="' + (w || 3) + '" stroke-linejoin="round" stroke-linecap="round"/>'; }
  function Z(d, renk, w, o) { return '<path d="' + d + '" fill="none" stroke="' + renk + '" stroke-width="' + (w || 3) + '" stroke-linejoin="round" stroke-linecap="round" ' + (o || '') + '/>'; }
  function O(x, y, r, dolgu, w) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + dolgu + '" stroke="' + I + '" stroke-width="' + (w || 3) + '"/>'; }
  function K(x, y, w, h, r, dolgu, k) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '" fill="' + dolgu + '" stroke="' + I + '" stroke-width="' + (k || 3) + '"/>'; }
  function G(sinif, ic, o) { return '<g class="' + sinif + '" ' + (o || '') + '>' + ic + '</g>'; }
  function isinlar(x, y, r0, r1, bas, son, n) { for (var d = '', i = 0; i < n; i++) { var a = (bas + (son - bas) * i / (n - 1)) * PI / 180; d += 'M' + f1(x + r0 * Math.cos(a)) + ' ' + f1(y + r0 * Math.sin(a)) + 'L' + f1(x + r1 * Math.cos(a)) + ' ' + f1(y + r1 * Math.sin(a)); } return d; }
  function bul(g, s) { return g.querySelector('.' + s); }
  function dondur(e, a, x, y) { e.setAttribute('transform', 'rotate(' + (a * 180 / PI % 360).toFixed(2) + ' ' + (x || 0) + ' ' + (y || 0) + ')'); }
  function parlak(P) { return Math.pow(A.sinir(P / .34, 0, 1.2), .42); }        // gözün gördüğü: çok az ışık da fark edilir
  function donus(s, P, dt) { s.a = (s.a || 0) + (P > 2e-4 ? 9 * Math.pow(P, .36) : 0) * dt; }
  function dolu(q, c) { return q / (q + c); }
  function karis(a, b, k) { k = A.sinir(k, 0, 1); var s = '#', i; for (i = 1; i < 7; i += 2) s += ('0' + Math.round(parseInt(a.substr(i, 2), 16) * (1 - k) + parseInt(b.substr(i, 2), 16) * k).toString(16)).slice(-2); return s; }
  var KANAT = 'M0 0C8-6 9-22 2-35C-5-26-5-8 0 0Z', d120 = function (d, r) { return [0, 120, 240].map(function (a) { return '<g transform="rotate(' + a + ')">' + S(d, r) + '</g>'; }).join(''); };

  /* su çarkının gözleri: üstten dolar, altta boşalır */
  var GOZ = [0, 36, 72, 108, 144, 180, 216, 252, 288, 324]; function kutup(r, a) { return f1(r * Math.cos(a * PI / 180)) + ' ' + f1(r * Math.sin(a * PI / 180)); }
  function goz(a) { return 'M' + kutup(20, a) + 'L' + kutup(30, a + 14) + 'A30 30 0 0 1 ' + kutup(30, a + 50) + 'L' + kutup(20, a + 36) + 'A20 20 0 0 0 ' + kutup(20, a) + 'Z'; }

  /* pedal çeviren çocuk: gövde bir kez çizilir, dönerken yalnız iki bacağın altı yolu değişir. Bir tur 72 duruştur, hesaplanan duruş saklanır */
  function pedal(n) { var a = n / 36 * PI, c = Math.cos(a) * 11, q = Math.sin(a) * 11; return A.cocuk({ ust: '#7259B8', kal: [0, -58], om: [9, -90], el: [[42, -76], [44, -76]], ayak: [[20 - c, -17 - q], [20 + c, -17 + q]] }); }
  var BACAK = []; function bacak(n) { return BACAK[n] || (BACAK[n] = pedal(n).match(/ d="[^"]*"/g).slice(4, 10).map(function (d) { return d.slice(4, -1); })); }

  /* parçalar. al: { giren tür: [çıkan tür, payı, yandan geçip giden pay] }, kalanı ısıdır. depo: içinde enerji biriktirir, saniye (verebileceği b = biriken / depo).
     hal(s, gir, cik, dt, b): iç durum; ciz(g, s, gir, cik): resim. s.a açı, s.t zaman */
  var PARCA = [null,
    { ad: 'güneş paneli', ister: 'ışık', al: { isik: ['elek', .2] }, svg: S('M-4 14L-1 35M-15 35H13', null, 4) + S('M-37 16L-20-28H38L21 16Z', '#3F5687') + Z('M-31 1H27M-26-13H32M-18 16L-1-28M2 16L19-28', '#B9CCEE', 2) + '<path class="p" d="M-37 16L-20-28H38L21 16Z" fill="#A9CBFF" opacity="0"/>',
      ciz: function (g, s, gir) { ver(bul(g, 'p'), { opacity: (.45 * Math.min(1, gir)).toFixed(2) }); } },
    { ad: 'pervane', ister: 'rüzgâr', al: { ruzgar: ['donme', .4, .5], donme: ['ruzgar', .6] }, svg: S('M-4 41L-2.200-6H2.200L4 41Z', '#fff') + G('w', d120(KANAT, '#F3F6FB'), 'transform="translate(0-6)"') + O(0, -6, 5, GRI), hal: function (s, gir, cik, dt) { donus(s, gir, dt); }, ciz: function (g, s) { bul(g, 'w').setAttribute('transform', 'translate(0 -6) rotate(' + (s.a * 180 / PI % 360 + 20).toFixed(2) + ')'); } },
    { ad: 'su çarkı', ister: 'akan su', al: { su: ['donme', .85] }, svg: S('M-24 45L0 8 24 45', null, 6) + Z('M-24 45L0 8 24 45', GRI, 2.4) + G('w', '<circle r="31" fill="' + TAHTA + '" stroke="' + I + '" stroke-width="3"/>' + G('c', GOZ.map(function (a) { return '<path d="' + goz(a) + '" fill="' + R.mavi + '" opacity="0"/>'; }).join('')) + S(GOZ.map(function (a) { return 'M' + kutup(20, a) + 'L' + kutup(30, a + 14); }).join(''), null, 2.6) + O(0, 0, 20, '#fff') + S('M-19 0H19M0-19V19', null, 3.4), 'transform="translate(0 8)"') + O(0, 8, 5, GRI) + G('p', Z('M-46-31H-3Q5-31 7-22', R.mavi, 7) + Z('M9 42H46', R.mavi, 5), 'opacity="0"') + S('M-47-25H-8', null, 5), hal: function (s, gir, cik, dt) { donus(s, gir, dt); s.b = yaklas(s.b || 0, gir > 1e-4 ? 1 : 0, dt, .3); },
      ciz: function (g, s, gir) { var a = s.a * 180 / PI % 360, b = s.b || 0; bul(g, 'w').setAttribute('transform', 'translate(0 8) rotate(' + a.toFixed(2) + ')'); [].forEach.call(bul(g, 'c').children, function (e, i) { var u = ((GOZ[i] + 25 + 90 + a) % 360 + 360) % 360; ver(e, { opacity: (b * A.sinir((u - 8) / 24, 0, 1) * A.sinir((165 - u) / 50, 0, 1)).toFixed(2) }); }); ver(bul(g, 'p'), { opacity: b.toFixed(2) }); bul(g, 'p').firstChild.setAttribute('stroke-width', f1(2.5 + 6 * Math.min(1, gir))); } },
    { ad: 'buhar çarkı', ister: 'ısı', al: { isi: ['donme', .35] }, svg: K(-38, 6, 46, 30, 9, GRI) + '<rect class="p" x="-33" y="21" width="36" height="10" rx="4" fill="' + R.kirmizi + '" opacity="0"/>' + S('M-22 6V-20H-12', null, 9) + Z('M-22 6V-20H-12', GRI, 4) + G('b', '<circle r="4" fill="#fff" stroke="' + R.cizgi + '" stroke-width="2"/><circle r="4" fill="#fff" stroke="' + R.cizgi + '" stroke-width="2"/><circle r="4" fill="#fff" stroke="' + R.cizgi + '" stroke-width="2"/>') + G('w', S(isinlar(0, 0, 6, 21, 0, 315, 8), null, 5) + '<circle r="22" fill="none" stroke="' + I + '" stroke-width="3"/>', 'transform="translate(20-10)"') + O(20, -10, 5, '#fff'), hal: function (s, gir, cik, dt) { donus(s, gir, dt); s.t = (s.t || 0) + dt; s.b = yaklas(s.b || 0, gir > .002 ? 1 : 0, dt, .3); }, ciz: function (g, s, gir) { bul(g, 'w').setAttribute('transform', 'translate(20 -10) rotate(' + (s.a * 180 / PI % 360).toFixed(2) + ')'); ver(bul(g, 'p'), { opacity: A.sinir(gir * 2 + (s.b || 0) * .25, 0, 1).toFixed(2) }); var i, c = bul(g, 'b').children; for (i = 0; i < 3; i++) { var u = ((s.t || 0) * .9 + i / 3) % 1; ver(c[i], { cx: f1(-10 + u * 24), cy: f1(-22 - u * 16), r: f1(2.5 + u * 3), opacity: ((s.b || 0) * (1 - u) * Math.min(1, u * 6)).toFixed(2) }); } } },
    { ad: 'dinamo', ister: 'dönme', al: { donme: ['elek', .85] }, svg: O(0, 0, 37, '#E3E9F2') + [-1, 1].map(function (y) { return '<g transform="scale(' + y + ' 1)">' + K(20, -15, 12, 30, 4, '#C98B4E') + Z('M21-7H31M21 0H31M21 7H31', '#8E5B36', 2) + '</g>'; }).join('') + G('w', K(-15, -6.5, 30, 13, 3, '#fff') + S('M0-6.500H12Q15-6.500 15-3.500V3.500Q15 6.500 12 6.500H0Z', '#5B6E94')) + O(0, 0, 2.6, '#fff', 2.4), hal: function (s, gir, cik, dt) { donus(s, gir, dt); }, ciz: function (g, s) { dondur(bul(g, 'w'), s.a || 0); } },
    { ad: 'motor', ister: 'elektrik', al: { elek: ['donme', .85] }, svg: S('M-30 22V32H-18V22M-6 22V32H6V22', '#5B6E94') + K(-39, -23, 52, 46, 8, TEAL) + Z('M-31-13V13M-23-13V13M-15-13V13', '#17635A', 3) + O(14, 0, 25, '#fff') + G('w', S('M0 0V-25M0 0L21.600 12.500M0 0L-21.600 12.500', null, 4), 'transform="translate(14 0)"') + O(14, 0, 5, GRI), hal: function (s, gir, cik, dt) { donus(s, gir, dt); }, ciz: function (g, s) { bul(g, 'w').setAttribute('transform', 'translate(14 0) rotate(' + (s.a * 180 / PI % 360).toFixed(2) + ')'); } },
    { ad: 'akü', ister: 'elektrik', al: { elek: ['elek', .85] }, depo: 9, svg: K(-26, -31, 14, 11, 2, GRI) + K(12, -31, 14, 11, 2, GRI) + '<rect x="-36" y="-21" width="72" height="54" rx="6" fill="#fff"/><rect class="p" x="-35" width="70" y="33" height="0" fill="#7CCB9F"/>' + '<rect x="-36" y="-21" width="72" height="54" rx="6" fill="none" stroke="' + I + '" stroke-width="3.500"/>' + S('M-19-11V1M-25-5H-13M13-5H25', null, 3.4), hal: function (s, gir, cik, dt, b) { s.d = dolu(b * 9, .45); }, ciz: function (g, s) { var h = 52 * (s.d || 0); ver(bul(g, 'p'), { y: f1(32 - h), height: f1(h) }); } },
    { ad: 'ampul', ister: 'elektrik', al: { elek: ['isik', .05] }, svg: G('i', Z(isinlar(0, -9, 31, 39, 160, 380, 8), '#E0A21B', 3.4), 'opacity="0"') + '<path class="p" d="M-9 18C-9 9-25 5-25-10A25 25 0 0 1 25-10C25 5 9 9 9 18Z" fill="#F7FAFE" stroke="' + I + '" stroke-width="3" stroke-linejoin="round"/>' + '<path class="t" d="M-5 18V2L-9-9-3-3 0-10 3-3 9-9 5 2V18" fill="none" stroke="' + I + '" stroke-width="2.200" stroke-linejoin="round"/>' + K(-9, 18, 18, 16, 3, GRI) + S('M-9 24H9M-9 29H9M-4 38H4', null, 2.4), ciz: isikli },
    { ad: 'LED', ister: 'elektrik', al: { elek: ['isik', .4] }, svg: G('i', Z(isinlar(0, -8, 31, 39, 160, 380, 8), '#E0A21B', 3.4), 'opacity="0"') + '<path class="p" d="M-22-2A22 23 0 0 1 22-2Z" fill="#F7FAFE" stroke="' + I + '" stroke-width="3" stroke-linejoin="round"/>' + S('M-22-2H22L10 20H-10Z', '#C9D3E6') + S('M-11 4L-5 16M0 4V16M11 4L5 16', null, 2.2) + K(-9, 20, 18, 14, 3, GRI) + S('M-9 27H9M-4 38H4', null, 2.4), ciz: isikli },
    { ad: 'çaydanlık', ister: 'ısı', al: { isi: ['isi', .5], elek: ['isi', 1] }, svg: Z('M-14-34q-5-5 0-10M0-34q-5-5 0-10M14-34q-5-5 0-10', R.cizgi, 3, 'class="b" opacity="0"') + G('k', S('M-19-22Q0-34 19-22Z', '#5B6E94') + O(0, -29, 3, '#5B6E94')) + '<path d="M-20-20L-27 26H27L20-20Z" fill="#fff"/><path class="p" d="M-22.300-5L-27 26H27L22.300-5Z" fill="#BFDDF3"/>' + G('c', [-15, -5, 6, 16].map(function (x) { return '<circle cx="' + x + '" r="2.500" fill="#fff" stroke="' + I + '" stroke-width="1.500" opacity="0"/>'; }).join('')) + S('M-20-20L-27 26H27L20-20Z') + S('M22-14Q40-14 39 4 38 14 27 17', null, 5) + K(-30, 26, 60, 9, 3, '#5B6E94'), hal: function (s, gir, cik, dt) { s.T = Math.min(1, (s.T || 0) + .9 * (cik - .12 * (s.T || 0)) * dt); s.t = (s.t || 0) + dt * (.35 + .9 * s.T); s.b = yaklas(s.b || 0, s.T > .97 ? 1 : 0, dt, .4); },
      ciz: function (g, s) { var T = s.T || 0, b = s.b || 0, i, c = bul(g, 'c').children; ver(bul(g, 'p'), { fill: karis('#BFDDF3', '#F2A9A4', T) }); ver(bul(g, 'b'), { opacity: b.toFixed(2), transform: 'translate(0 ' + f1(-2 + 2 * Math.sin((s.t || 0) * 5)) + ')' }); ver(bul(g, 'k'), { transform: 'translate(0 ' + f1(-1.6 * b * (1 + Math.sin((s.t || 0) * 11))) + ')' }); for (i = 0; i < 4; i++) { var u = ((s.t || 0) + i * .27) % 1; ver(c[i], { cy: f1(22 - u * 25), opacity: (A.sinir((T - .45) * 3, 0, 1) * A.sinir(Math.min(u, 1 - u) * 8, 0, 1)).toFixed(2) }); } } },
    { ad: 'zil', ister: 'elektrik', al: { elek: ['ses', .05] }, svg: S('M-10-38H10M0-38V-27', null, 4) + G('w', O(0, 22, 6, '#5B6E94') + S('M-25 18Q-19 10-19-8A19 19 0 0 1 19-8Q19 10 25 18Z', '#CFA06A')) + Z('M-33-14Q-39 0-33 14M33-14Q39 0 33 14', '#7F93B8', 3.4, 'class="p" opacity="0"'), hal: function (s, gir, cik, dt) { s.t = (s.t || 0) + dt; s.b = Math.pow(A.sinir(cik / .04, 0, 1), .26); }, ciz: function (g, s) { var b = s.b || 0, q = Math.sin((s.t || 0) * 15); dondur(bul(g, 'w'), .2 * b * q, 0, -27); ver(bul(g, 'p'), { opacity: b.toFixed(2), transform: 'scale(' + (1 + .05 * b * q).toFixed(3) + ' 1)' }); } },
    { ad: 'su pompası', ister: 'dönme', al: { donme: ['su', .7] }, depo: 9, svg: '<rect x="-42" y="16" width="84" height="27" fill="#C9A77C"/><rect x="-36" y="25" width="34" height="18" fill="' + R.mavi + '"/>' + S('M-42 16H-37V42H-1V16H42') + S('M4 16V-6M36 16V-6', null, 3.4) + S('M-19 38V-33H15V-28', null, 9) + Z('M-19 38V-33H15V-28', '#C9D3E6', 4) + '<rect x="2" y="-24" width="36" height="22" fill="#fff"/><rect class="p" x="2" width="36" y="-2" height="0" fill="' + R.mavi + '"/>' + S('M2-24V-2H38V-24', null, 3.4) + '<circle class="b" cx="15" r="2.800" fill="' + R.mavi + '" opacity="0"/>' + G('w', O(0, 0, 13, '#fff') + S('M-13 0H13M0-13V13', null, 2.6), 'transform="translate(-19-3)"') + O(-19, -3, 3, GRI), hal: function (s, gir, cik, dt, b) { donus(s, gir, dt); s.d = dolu(b * 9, .1); s.b = yaklas(s.b || 0, gir > 1e-4 ? 1 : 0, dt, .3); s.t = (s.t || 0) + dt * (.7 + 1.6 * Math.sqrt(gir)); },
      ciz: function (g, s) { bul(g, 'w').setAttribute('transform', 'translate(-19 -3) rotate(' + (s.a * 180 / PI % 360).toFixed(2) + ')'); var h = 20 * (s.d || 0), u = (s.t || 0) % 1; ver(bul(g, 'p'), { y: f1(-2 - h), height: f1(h) }); ver(bul(g, 'b'), { cy: f1(Math.min(-26 + 24 * u * u, -3 - h)), opacity: (-26 + 24 * u * u < -3 - h ? s.b || 0 : 0).toFixed(2) }); } },
    { ad: 'çocuk', ister: 'yemek', al: { yemek: ['donme', .25] }, svg: S('M-22 38H24M-12 38L-6 8M10 38L20-6M14-6H24M-16 6H2', null, 4) + O(24, 22, 14, '#fff') + G('w', S('M-14 0H14M0-14V14', null, 2.2), 'transform="translate(24 22)"') + '<g class="c" transform="translate(-8 41) scale(.62)">' + pedal(0) + '</g>', hal: function (s, gir, cik, dt) { donus(s, gir * .6, dt); },
      ciz: function (g, s) { var a = s.a || 0, n = Math.round(a / (2 * PI) * 72) % 72; bul(g, 'w').setAttribute('transform', 'translate(24 22) rotate(' + (a * 180 / PI * 1.6 % 360).toFixed(2) + ')'); if (g.n === n) return; g.n = n; g.b = g.b || [].slice.call(bul(g, 'c').querySelectorAll('path'), 4, 10); bacak(n).forEach(function (d, i) { g.b[i].setAttribute('d', d); }); } },
    { ad: 'elma ağacı', ister: 'ışık', al: { isik: ['yemek', .02] }, depo: 7, svg: S('M-6 42Q-3 26-5 10H6Q3 26 7 42Z', '#A9794B') + S('M-22 16Q-40 14-37-4-38-20-22-23-14-41 4-38 20-41 26-25 40-20 37-3 38 14 22 16 10 22 0 17-10 22-22 16Z', '#A9DDB5') + G('c', [[-22, 0], [-6, -22], [14, -20], [24, 0], [2, 3]].map(function (p) { return '<g transform="translate(' + p + ')"><g>' + elma(6.5) + '</g></g>'; }).join('')), hal: function (s, gir, cik, dt, b) { s.d = dolu(b * 7, .05); }, ciz: function (g, s) { [].forEach.call(bul(g, 'c').children, function (e, i) { ver(e.firstChild, { transform: 'scale(' + (.35 + .75 * A.sinir((s.d || 0) * 6 - i, 0, 1)).toFixed(3) + ')' }); }); } }
  ];
  function elma(r) { return S('M0 ' + -r * .6 + 'C' + -r * .5 + ' ' + -r * 1.1 + ' ' + -r * 1.15 + ' ' + -r * .7 + ' ' + -r + ' ' + r * .1 + 'C' + -r * .85 + ' ' + r * .9 + ' ' + -r * .3 + ' ' + r * 1.1 + ' 0 ' + r * .85 + 'C' + r * .3 + ' ' + r * 1.1 + ' ' + r * .85 + ' ' + r * .9 + ' ' + r + ' ' + r * .1 + 'C' + r * 1.15 + ' ' + -r * .7 + ' ' + r * .5 + ' ' + -r * 1.1 + ' 0 ' + -r * .6 + 'Z', '#5DBB82', r > 10 ? 3 : 2.2) + S('M0 ' + -r * .6 + 'Q0 ' + -r * 1.1 + ' ' + r * .35 + ' ' + -r * 1.35, null, r > 10 ? 3 : 2.2); }
  function isikli(g, s, gir, cik) { var b = parlak(cik); ver(bul(g, 'p'), { fill: karis('#F7FAFE', '#FFE680', b * 1.05) }); ver(bul(g, 'i'), { opacity: A.sinir((b - .06) * 5, 0, 1).toFixed(2), transform: 'translate(0-9) scale(' + (.86 + .2 * b).toFixed(3) + ') translate(0 9)' }); if (bul(g, 't')) ver(bul(g, 't'), { stroke: karis(I, '#C2410C', gir * 8) }); }

  /* kaynaklar. ciz(g, P, t): P verdiği enerji 0..1 */
  var KAYNAK = [
    { ad: 'Güneş', tur: 'isik', son: ['Güneş batsın', 'Güneş doğsun'], svg: G('w', Z(isinlar(0, 0, 33, 45, 0, 324, 10), '#E0A21B', 4.5)) + O(0, 0, 26, '#FFDF70', 3.5), ciz: function (g, P, t, n) { var s = .72 + .34 * n; ver(g, { opacity: (.3 + .7 * P).toFixed(2) }); g.lastChild.setAttribute('transform', 'scale(' + s + ')'); ver(bul(g, 'w'), { opacity: P.toFixed(2), transform: 'scale(' + s + ') rotate(' + (t * 7 % 36).toFixed(1) + ')' }); } },
    { ad: 'rüzgâr', tur: 'ruzgar', son: ['Rüzgâr dinsin', 'Rüzgâr essin'], svg: S('M-40 12Q-52 10-48-3-46-14-34-13-30-32-11-29 4-27 6-13 20-14 21 0 21 12 8 12Z', '#fff', 3.5) + '<g class="w">' + ['M-24 26H20Q32 26 32 17', 'M-38 36H34Q46 36 45 26', 'M-12 46H12'].map(function (d) { return Z(d, '#2BA3B6', 4, 'pathLength="100"'); }).join('') + '</g>', ciz: function (g, P, t, n) { [].forEach.call(bul(g, 'w').children, function (e, i) { ver(e, { opacity: (P * A.sinir(n * 3.4 - i * .9, 0, 1)).toFixed(2), 'stroke-dasharray': '74 26', 'stroke-dashoffset': (-(t * 46 + i * 31) % 100).toFixed(1) }); }); } },
    { ad: 'akarsu', tur: 'su', son: ['Su kesilsin', 'Su aksın'], svg: S('M-46-22H-2Q4-20 4-10L10 40H-46Z', '#B9A58C', 3.5) + Z('M-46-26H-4', R.mavi, 9, 'class="p"') + Z('M-6-26Q12-26 14-4V38', R.mavi, 14, 'class="q"') + Z('M-6-26Q12-26 14-4V38', '#CFE3FB', 3, 'class="r"') + Z('M-6 40H34', R.mavi, 7, 'class="p2"') + S('M-3-36V-23', null, 5).replace('<path', '<path class="kp"'), ciz: function (g, P, t, n) { var w = P * (5 + 17 * n); ver(bul(g, 'q'), { 'stroke-width': f1(w), opacity: P > .02 ? 1 : 0 }); ver(bul(g, 'kp'), { opacity: (1 - P).toFixed(2), transform: 'translate(0 ' + f1(-7 * P) + ')' }); ver(bul(g, 'p2'), { opacity: P.toFixed(2) }); ver(bul(g, 'r'), { opacity: P.toFixed(2), 'stroke-dasharray': '12 14', 'stroke-dashoffset': f1(-t * 60 % 26) }); } },
    { ad: 'elma', tur: 'yemek', son: ['Elma bitsin', 'Elma gelsin'], svg: G('w', [[0, 17], [-27, 17], [27, 17], [-14, -5], [14, -5], [0, -27]].map(function (p) { return '<g transform="translate(' + p + ')">' + elma(15) + '</g>'; }).join('')) + S('M-44 33H44', null, 4), ciz: function (g, P, t, n) { [].forEach.call(bul(g, 'w').children, function (e, i) { ver(e, { opacity: (i < 1 ? Math.max(.25, P) : P * A.sinir(n * 6.2 - i, 0, 1)).toFixed(2) }); }); } },
    { ad: 'ateş', tur: 'isi', son: ['Ateş sönsün', 'Ateş yansın'], svg: G('w', S('M0 26C-26 26-30 6-19-8-17 0-12 2-11-4-13-22-2-30 3-40 3-28 17-20 18-6 20-10 23-13 23-17 30-2 28 26 0 26Z', '#E8734F', 3.5) + S('M0 26C-13 26-15 12-6 2-2-4 0-8 0-12 6-4 13 4 12 14 12 22 7 26 0 26Z', '#FFD98A', 2.5)) + S('M-30 40L28 26M-28 26L30 40', null, 13) + Z('M-30 40L28 26M-28 26L30 40', '#A9794B', 7), ciz: function (g, P, t, n) { var s = P * (.5 + .62 * n) * (1 + .025 * Math.sin(t * 7)); ver(bul(g, 'w'), { opacity: A.sinir(P * 3, 0, 1).toFixed(2), transform: 'translate(0 30) scale(' + (s * (1 + .02 * Math.sin(t * 5))).toFixed(3) + ' ' + s.toFixed(3) + ') translate(0-26)' }); } },
    { ad: 'priz', tur: 'elek', svg: K(-34, -34, 68, 68, 12, '#fff', 3.5) + O(0, 0, 23, '#E3E9F2', 3) + O(-9, 0, 3.4, I, 1) + O(9, 0, 3.4, I, 1), ciz: function () {} }
  ];

  /* ölçü: kalın yazının piksel eni (etiketlerin zemini için) */
  var OLC = document.createElement('canvas').getContext('2d'); function yaziEni(m, b) { OLC.font = '700 ' + b + 'px "Merriweather Sans", sans-serif'; return OLC.measureText(m).width; }
  function Etiket(ust, b) {
    var g = el('g', {}, ust), r = el('rect', { rx: b * .24, height: b * 1.42, y: -b * .71 }, g), t = A.yazi(g, 0, b * .35, '', { b: b, k: 700 }), E = { en: 0, g: g }, son = '';
    E.yaz = function (m, c) { if (son === m + c) return; son = m + c; t.textContent = m; E.en = yaziEni(m, b) + b * .55; ver(r, { x: -E.en / 2, width: E.en, fill: c }); }; E.yer = function (x, y) { ver(g, { transform: 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')' }); }; E.gor = function (o) { g.style.display = o > .02 ? '' : 'none'; ver(g, { opacity: Math.min(1, o).toFixed(2) }); }; E.gor(0); return E;
  }

  /* zincir: solda kaynak, ardından n yuva. q: { x: [kaynağın ve yuvaların ortası], Y: şeridin yüksekliği, W: tam enerjinin genişliği, yr: ısı şeridinin üst kenarı, B: parçanın boyu, sag: şeritlerin bittiği yer, y1: adların satırı, y2: türlerin satırı, b: yazı, k: çizgi, bir: [x0, x1] ısı ile ışığın sonda birleştiği aralık, enSag }
     Hesap: her parçadan çıkan enerji, girenin payına yumuşakça yaklaşır (.22 saniye). Depo olan parçanın biriktirdiği H.b içinde ayrıca durur: Yeni konan akü boştur, taşınan akü doluluğunu götürür */
  function Hat(ust, q) {
    var n = q.x.length - 1, H = { q: q, k: 0, p: [], guc: 1, canli: 1, ac: false, x: [], t: [], h: [], gc: [], u: [], ut: [], s: [], b: [], bos: -1, t0: 0, sure: 0, of: [], kay: 0 }, kat = {}, i, W = q.W, k = q.k, ad = [], yolda = [], ister = [], parca = [], kaynak, seg = [], ris = [], gec = [], dag = [], uc, isiAd, no = 'ht' + (Hat.no = (Hat.no || 0) + 1);
    ['gec', 'kenar', 'ic', 'desen', 'dag', 'parca', 'yazi'].forEach(function (a) { kat[a] = el('g', {}, ust); }); H.kat = kat;
    function serit() { return { kenar: el('path', { fill: I, stroke: I, 'stroke-width': 2 * k, 'stroke-linejoin': 'round' }, kat.kenar), ic: el('path', {}, kat.ic), des: el('path', { fill: 'none', 'stroke-linecap': 'round' }, kat.desen) }; }
    for (i = 0; i <= n; i++) { seg.push(serit()); H.x[i] = H.h[i] = H.gc[i] = H.u[i] = H.b[i] = 0; H.t[i] = 'elek'; H.ut[i] = 'elek'; H.s[i] = { a: 0 }; H.of[i] = { x: 0, y: 0 }; ris.push(serit()); gec.push(el('path', { fill: TUR.ruzgar.r, opacity: .5 }, kat.gec)); dag.push(i ? Dagilan(i) : null); ad.push(A.yazi(kat.yazi, q.x[i], q.y1, '', { b: q.b, k: 600 })); yolda.push(Etiket(kat.yazi, q.b)); ister.push(Etiket(kat.yazi, q.b)); }
    uc = serit(); isiAd = Etiket(kat.yazi, q.b); kaynak = el('g', { 'class': 'kaynak' }, kat.parca);

    /* yuvaları doldur: yalnız değişen parça yeniden çizilir */
    H.kur = function (kay, p) {
      if (H.k !== kay || !kaynak.firstChild) { H.k = kay; kaynak.innerHTML = '<g>' + KAYNAK[kay].svg + '</g>'; ad[0].textContent = KAYNAK[kay].ad; }
      for (var i = 1; i <= n; i++) { var y = p[i - 1] || 0; if (H.p[i] === y) continue; H.p[i] = y; H.s[i] = { a: 0 }; H.b[i] = 0; if (parca[i]) parca[i].remove(); parca[i] = null; ad[i].textContent = y ? PARCA[y].ad : ''; if (y) parca[i] = tas(kat.parca, y); } H.parca = parca; yerlestir();
    };
    /* iki yuvadaki parça yer değiştirir: aküdeki enerji, çaydanlıktaki sıcaklık parçayla birlikte gider */
    H.tasi = function (i, j) { [H.p, H.s, H.b, parca].forEach(function (d) { var v = d[i]; d[i] = d[j]; d[j] = v; }); [i, j].forEach(function (n) { ad[n].textContent = H.p[n] ? PARCA[H.p[n]].ad : ''; }); };
    function yerlestir() { yerles(kaynak, q.x[0], q.Y, q.B / 100); for (var i = 1; i <= n; i++) if (parca[i]) yerles(parca[i], q.x[i] + H.of[i].x, q.Y + H.of[i].y, q.B / 100); }
    function tau(v, s) { return 1 - Math.exp(-v / s); }

    /* bir tür başka türe dönerken eski şerit önce incelir, sonra yenisi büyür */
    function akit(i, tur, hedef, s, dt) { if (tur && H.t[i] !== tur) { H.x[i] *= Math.exp(-dt / .08); if (H.x[i] > 2e-3) return; H.x[i] = 0; H.t[i] = tur; } H.x[i] += (hedef - H.x[i]) * tau(dt, s); }
    function adim(dt) {
      var S0 = H.kapali ? .09 : .22; H.t0 += dt; H.sure += dt; H.kay += dt; akit(0, KAYNAK[H.k].tur, H.ac ? H.guc : 0, S0, dt);
      for (var i = 1; i <= n; i++) {
        var gir = H.x[i - 1], gt = H.t[i - 1], y = i === H.bos ? 0 : H.p[i], P = PARCA[y], a = P && P.al[gt], isi = 0, gc = 0, uy = 0; if (H.kapali) H.b[i] *= Math.exp(-dt / .09);
        if (a) { gc = gir * (a[2] || 0); isi = gir - gc - gir * a[1]; } else if (P) { uy = gir; if (gir > 3e-4) H.ut[i] = gt; }
        if (!P) akit(i, gt, gir, .07, dt); else if (P.depo) { if (!H.kapali) H.b[i] += ((a ? gir * a[1] : 0) - H.b[i]) * tau(dt, P.depo); akit(i, P.al[Object.keys(P.al)[0]][0], H.b[i], .15, dt); } else akit(i, a ? a[0] : null, a ? gir * a[1] : 0, S0, dt);
        H.h[i] += (isi - H.h[i]) * tau(dt, S0); H.gc[i] += (gc - H.gc[i]) * tau(dt, S0); H.u[i] += (uy - H.u[i]) * tau(dt, .16); if (P && P.hal) { if (H.kapali) H.s[i].T = (H.s[i].T || 0) * Math.exp(-dt / .3); P.hal(H.s[i], a ? gir : 0, H.x[i], dt, H.b[i]); }
      }
    }
    var art = 0; H.adim = function (dt) { art += dt; while (art > 1 / 120) { adim(1 / 120); art -= 1 / 120; } for (var i = 1; i <= n; i++) { var o = H.of[i]; o.x *= Math.exp(-dt / .07); o.y *= Math.exp(-dt / .07); } };
    H.sifirla = function () { for (var i = 0; i <= n; i++) { H.x[i] = H.h[i] = H.gc[i] = H.u[i] = H.b[i] = 0; H.s[i] = { a: 0 }; } art = H.sure = 0; H.kapali = false; };

    /* ---- çizim ---- */
    /* uymayan parça: gelen şerit parçanın ağzında ikiye ayrılıp yukarı ve aşağı döner, dağılarak söner. İki kolun genişliği toplamı gelen kadardır */
    function Dagilan(i) {
      var g = el('g', {}, kat.dag), HH = q.B * .56, renk = [], son = '', xr = q.x[i] - q.B * .55 - k, e, o = k / 5;
      function boya(a, c) { var d = el('linearGradient', { id: no + a + i, gradientUnits: 'userSpaceOnUse', x1: 0, x2: 0, y1: q.Y - HH, y2: q.Y + HH }, g); renk.push([[0, 0], [.18, 1], [.82, 1], [1, 0]].map(function (s) { return el('stop', { offset: s[0], 'stop-color': c, 'stop-opacity': s[1] }, d); })); return 'url(#' + no + a + i + ')'; }
      e = [el('path', { fill: boya('i', '#fff') }, g), el('path', { fill: 'none', stroke: boya('k', I), 'stroke-width': k, 'stroke-linejoin': 'round' }, g), el('path', { fill: 'none', stroke: boya('d', '#fff'), 'stroke-linecap': 'round' }, g)];
      return { ciz: function (u, tur, faz) {
        var w = gen(u); g.style.display = w > .4 ? '' : 'none'; if (w <= .4) return; if (son !== tur) { son = tur; [TUR[tur].r, null, tur === 'isik' ? '#E0A21B' : '#fff'].forEach(function (c, j) { if (c) renk[j].forEach(function (s) { ver(s, { 'stop-color': c }); }); }); }
        var a = Math.max(w / 2, Math.min(w, 5 * o)), h = w / 2, xl = xr - a, r = Math.min(9 * o, HH - h), y = q.Y, us = f1(y - HH), al = f1(y + HH);
        /* sol kenarın üst ve alt yarısı; p: dış çizgi için dışarı kayma */
        function ust(p) { return 'M' + f1(xl - r - p) + ' ' + f1(y - h - p) + 'Q' + f1(xl - p) + ' ' + f1(y - h - p) + ' ' + f1(xl - p) + ' ' + f1(y - h - r - p) + 'V' + us; } function alt(p) { return 'V' + f1(y + h + r + p) + 'Q' + f1(xl - p) + ' ' + f1(y + h + p) + ' ' + f1(xl - r - p) + ' ' + f1(y + h + p); }
        ver(e[0], { d: ust(0) + 'H' + f1(xr) + 'V' + al + 'H' + f1(xl) + alt(0) + 'Z' }); ver(e[1], { d: ust(k / 2) + 'M' + f1(xl - k / 2) + ' ' + al + alt(k / 2) + 'M' + f1(xr + k / 2) + ' ' + us + 'V' + al }); var m = f1(xr - a / 2);
        ver(e[2], a < 4 * o ? { d: '' } : { d: 'M' + m + ' ' + f1(y - 3 * o) + 'V' + us + 'M' + m + ' ' + f1(y + 3 * o) + 'V' + al, 'stroke-width': f1(A.sinir(a * .24, 1.6 * o, 6 * o)), 'stroke-dasharray': '.1 ' + f1(20 * o), 'stroke-dashoffset': f1(-(faz % (20 * o))) });
      } };
    }
    function gen(P) { return P < 1e-5 ? 0 : P * W + 2.2 * k / 3 * (1 - Math.exp(-P / 6e-4)); }
    function desen(e, tur, x0, x1, y, w, faz) {                              // şeridin içindeki işaretler akışın yönünü ve türünü gösterir
      var o = k / 5, d = '', x, r, j, S0 = w < 15 * o ? [0] : w < 42 * o ? [-.23, .23] : [-.3, 0, .3], h = A.sinir(w * .24, 1.6 * o, 6.5 * o); if (w < 4 * o || x1 - x0 < 6) { ver(e, { d: '' }); return; }
      if (tur === 'donme') { r = 20 * o; for (x = x0 + (faz % r) - r; x < x1; x += r) { var a = Math.max(x0, x), b = Math.min(x1, x + 9 * o); if (b - a > 2 * o) d += 'M' + f1(a) + ' ' + f1(y + w / 2 - (a - x) / (9 * o) * w) + 'L' + f1(b) + ' ' + f1(y + w / 2 - (b - x) / (9 * o) * w); } ver(e, { d: d, stroke: '#D99A1C', 'stroke-width': f1(Math.min(4.5 * o, w * .3)), 'stroke-dasharray': 'none' }); return; }
      if (tur === 'ruzgar') { r = 46 * o; S0.forEach(function (s) { for (x = x0, j = 0; x <= x1; x += r / 8, j++) d += (j ? 'L' : 'M') + f1(x) + ' ' + f1(y + s * w + Math.min(w * .09, 5 * o) * Math.sin((x - faz) / r * 2 * PI + s * 9)); }); ver(e, { d: d, stroke: '#fff', 'stroke-width': f1(Math.min(4 * o, w * .22)), 'stroke-dasharray': 'none' }); return; }
      if (tur === 'ses') { r = 24 * o; for (x = x0 + (faz % r); x < x1 - 4 * o; x += r) d += 'M' + f1(x) + ' ' + f1(y - w * .3) + 'q' + 7 * o + ' ' + f1(w * .3) + ' 0 ' + f1(w * .6); ver(e, { d: d, stroke: '#fff', 'stroke-width': f1(Math.min(3.5 * o, w * .3)), 'stroke-dasharray': 'none' }); return; }
      S0.forEach(function (s) { d += 'M' + f1(x0) + ' ' + f1(y + s * w) + 'H' + f1(x1); }); var L = tur === 'isik' ? 13 * o : .1; r = 26 * o; ver(e, { d: d, stroke: tur === 'isik' ? '#E0A21B' : tur === 'yemek' ? '#CFF0DB' : '#fff', 'stroke-width': f1(tur === 'isik' ? Math.min(3.6 * o, w * .3) : h), 'stroke-dasharray': f1(L) + ' ' + f1(r - L), 'stroke-dashoffset': f1(-(faz % r)) });
    }
    function goster(s, on) { var g = on ? '' : 'none'; if (s.g !== g) { s.g = g; s.kenar.style.display = s.ic.style.display = s.des.style.display = g; } }
    H.ciz = function () {
      var i, faz = H.kay * W * .95, r = 0, son = 0, o = k / 5, w, x0, x1, y; KAYNAK[H.k].ciz(kaynak.firstChild, H.canli, H.t0, H.guc); yerlestir();
      var ws = gen(H.x[n]), bir = q.bir, top = 0; for (i = 1; i <= n; i++) top += H.h[i] > 1e-5 ? gen(H.h[i]) : 0;
      for (i = 0; i <= n; i++) {
        w = gen(H.x[i]); x0 = q.x[i]; x1 = i < n ? q.x[i + 1] - (uymaz(i + 1) ? q.B * .55 + k : 0) : q.sag; y = q.Y; goster(seg[i], w > .4);
        if (w > .4) {
          var uc0 = i === n ? Math.max(8 * o, w * .42) : 0, d; if (i === n && bir) { uc0 = 0; var yb = q.Y + (top + ws) / 2 - ws / 2, m = (bir[0] + bir[1]) / 2; d = 'M' + x0 + ' ' + (y - w / 2) + 'H' + bir[0] + 'C' + m + ' ' + (y - w / 2) + ' ' + m + ' ' + (yb - w / 2) + ' ' + bir[1] + ' ' + (yb - w / 2) + 'H' + x1 + 'V' + (yb + w / 2) + 'H' + bir[1] + 'C' + m + ' ' + (yb + w / 2) + ' ' + m + ' ' + (y + w / 2) + ' ' + bir[0] + ' ' + (y + w / 2) + 'H' + x0 + 'Z'; }
          else if (!i) { var tz = q.B * .44, tm = x0 + tz * .5, te = x0 + tz; d = 'M' + f1(x0) + ' ' + f1(y) + 'C' + f1(tm) + ' ' + f1(y) + ' ' + f1(tm) + ' ' + f1(y - w / 2) + ' ' + f1(te) + ' ' + f1(y - w / 2) + 'H' + f1(x1) + 'V' + f1(y + w / 2) + 'H' + f1(te) + 'C' + f1(tm) + ' ' + f1(y + w / 2) + ' ' + f1(tm) + ' ' + f1(y) + ' ' + f1(x0) + ' ' + f1(y) + 'Z'; }          // kaynaktan açılarak çıkar
          else d = 'M' + f1(x0) + ' ' + f1(y - w / 2) + 'H' + f1(x1 - uc0) + (uc0 ? 'L' + f1(x1) + ' ' + f1(y) + 'L' + f1(x1 - uc0) + ' ' + f1(y + w / 2) : 'V' + f1(y + w / 2)) + 'H' + f1(x0) + 'Z';
          ver(seg[i].kenar, { d: d }); ver(seg[i].ic, { d: d, fill: TUR[H.t[i]].r }); desen(seg[i].des, H.t[i], i ? x0 : x0 + q.B * .4, i === n && bir ? bir[0] : x1 - uc0, y, w, faz);
        }
        /* yukarı ayrılan ısı: her yeni pay, üstteki kırmızı şeridin altına eklenir */
        var a = i ? gen(H.h[i]) : 0; goster(ris[i], a > .4);
        if (a > .4) { var y1 = q.yr + r - (r ? .8 : 0), y2 = q.yr + r + a, R1 = 9 * o, R0 = a + R1, xl = x0 - a / 2, xr = x0 + a / 2, sx = bir ? bir[0] : q.sag - uclu(top), d2 = 'M' + f1(xl) + ' ' + f1(y) + 'V' + f1(y1 + R0) + 'Q' + f1(xl) + ' ' + f1(y1) + ' ' + f1(xl + R0) + ' ' + f1(y1) + 'H' + f1(sx) + 'V' + f1(y2) + 'H' + f1(xr + R1) + 'Q' + f1(xr) + ' ' + f1(y2) + ' ' + f1(xr) + ' ' + f1(y2 + R1) + 'V' + f1(y) + 'Z'; ver(ris[i].kenar, { d: d2 }); ver(ris[i].ic, { d: d2, fill: R.kirmizi }); var h = A.sinir(a * .24, 1.6 * o, 6.5 * o); ver(ris[i].des, { d: a < 4 * o ? '' : 'M' + f1(x0) + ' ' + f1(y) + 'V' + f1(y1 + a / 2 + R1 + a / 2) + 'Q' + f1(x0) + ' ' + f1((y1 + y2) / 2) + ' ' + f1(xr + R1) + ' ' + f1((y1 + y2) / 2) + 'H' + f1(sx), stroke: '#fff', 'stroke-width': f1(h), 'stroke-dasharray': '.1 ' + f1(26 * o), 'stroke-dashoffset': f1(-(faz % (26 * o))) }); r += a; son = i; }
        /* pervaneye vurmadan yanından geçip giden rüzgâr */
        a = gen(H.gc[i]) / 2; gec[i].style.display = a > .4 ? '' : 'none'; if (a > .4) { var gx = q.x[i] + q.B * .5, gs = Math.min(q.B * .5 + (q.x[1] - q.x[0] - q.B) * .86, q.sag - q.x[i]), yy = q.B * .5 - a / 2 - 5 * o, dal = function (yb) { return 'M' + f1(gx - 8 * o) + ' ' + f1(yb - a / 2) + 'H' + f1(q.x[i] + gs - a * .5) + 'L' + f1(q.x[i] + gs) + ' ' + f1(yb) + 'L' + f1(q.x[i] + gs - a * .5) + ' ' + f1(yb + a / 2) + 'H' + f1(gx - 8 * o) + 'Z'; }; ver(gec[i], { d: dal(q.Y - yy) + dal(q.Y + yy) }); }
        if (i) dag[i].ciz(H.u[i], H.ut[i], faz);
      }
      goster(uc, top > .4); if (top > .4) {                                      // ısı şeridinin sonu: ok ucu ya da ışıkla birleşme
        if (bir) { var yc = q.Y - (top + ws) / 2 + top / 2, ya = q.yr + top / 2, mm = (bir[0] + bir[1]) / 2, D = 'M' + (bir[0] - 1) + ' ' + f1(ya - top / 2) + 'C' + mm + ' ' + f1(ya - top / 2) + ' ' + mm + ' ' + f1(yc - top / 2) + ' ' + bir[1] + ' ' + f1(yc - top / 2) + 'H' + q.sag + 'V' + f1(yc + top / 2) + 'H' + bir[1] + 'C' + mm + ' ' + f1(yc + top / 2) + ' ' + mm + ' ' + f1(ya + top / 2) + ' ' + (bir[0] - 1) + ' ' + f1(ya + top / 2) + 'Z'; ver(uc.kenar, { d: D }); ver(uc.ic, { d: D, fill: R.kirmizi }); }
        else { var L = uclu(top), U = 'M' + f1(q.sag - L - 1) + ' ' + f1(q.yr) + 'H' + f1(q.sag - L) + 'L' + f1(q.sag) + ' ' + f1(q.yr + top / 2) + 'L' + f1(q.sag - L) + ' ' + f1(q.yr + top) + 'H' + f1(q.sag - L - 1) + 'Z'; ver(uc.kenar, { d: U }); ver(uc.ic, { d: U, fill: R.kirmizi }); }
      }
      if (q.b) yazilar(top, son);
    };
    function uclu(t) { return Math.max(7 * k / 5, t * .42); }
    function yazilar(top, son) {
      var i, x, g; for (i = 0; i <= n; i++) {
        var ilk = i === 0 || (H.p[i] && i !== H.bos), v = H.x[i], o = ilk ? A.sinir((v - 4e-4) * 3000, 0, 1) : 0; if (o > .02) { yolda[i].yaz(TUR[H.t[i]].ad, TUR[H.t[i]].c); g = yolda[i].en / 2; x = i < n ? (q.x[i] + q.x[i + 1]) / 2 : (q.x[n] + q.B / 2 + q.sag) / 2; yolda[i].yer(Math.min(x, (q.enSag || q.sag) - g - 2), q.y2); } yolda[i].gor(o);
        if (i) { o = A.sinir((H.u[i] - 2e-4) * 1500, 0, 1); if (o > .02 && H.p[i]) ister[i].yaz(PARCA[H.p[i]].ister + ' ister', '#E3E9F2'); ister[i].yer(q.x[i], q.y1 - q.b * .35); ister[i].gor(H.p[i] ? o : 0); ad[i].style.display = o > .02 && H.p[i] ? 'none' : ''; }
      }
      if (q.isiAd !== false) { o = A.sinir((top - 2) * .5, 0, 1); isiAd.yaz(TUR.isi.ad, TUR.isi.c); isiAd.yer(q.isiX || Math.min((q.x[n] + q.B / 2 + q.sag) / 2 + 2, q.sag - isiAd.en / 2), q.yr + Math.max(top, 4) + q.b * 1.15); isiAd.gor(o); }
    }
    function uymaz(i) { var P = i !== H.bos && PARCA[H.p[i]]; return !!P && !P.al[H.t[i - 1]]; }
    H.parcaCiz = function () { for (var i = 1; i <= n; i++) if (parca[i]) { var P = PARCA[H.p[i]], a = P.al[H.t[i - 1]]; if (P.ciz) P.ciz(parca[i].firstChild, H.s[i], a ? H.x[i - 1] : 0, H.x[i]); parca[i].classList.toggle('uymaz', H.u[i] > 5e-4); } };
    H.goster = function () { H.parcaCiz(); H.ciz(); };
    return H;
  }
  /* domino taşı gibi parça: solundaki renk aldığı, sağındaki renk verdiği enerjidir. İki tür alanın ağzı iki renktir */
  function tas(ust, y) {
    var P = PARCA[y], T = Object.keys(P.al), g = el('g', { 'class': 'tas' }, ust);
    function agiz(x, c, c2) { return '<g transform="scale(' + x + ' 1)"><rect x="39" y="-17" width="16" height="34" rx="6" fill="' + c + '"/>' + (c2 && c2 !== c ? '<path d="M39 0H55V11Q55 17 49 17H39Z" fill="' + c2 + '"/>' : '') + '<rect x="39" y="-17" width="16" height="34" rx="6" fill="none" stroke="' + I + '" stroke-width="3.400"/></g>'; }
    g.innerHTML = '<g>' + agiz(-1, TUR[T[0]].r, T[1] && TUR[T[1]].r) + agiz(1, TUR[P.al[T[0]][0]].r, T[1] && TUR[P.al[T[1]][0]].r) + '<rect class="zemin" x="-48" y="-50" width="96" height="100" rx="13" stroke="' + I + '" stroke-width="3.400"/>' + P.svg + '</g>';
    if (P.ciz) P.ciz(g.firstChild, { a: 0 }, 0, 0); return g;
  }
  A.parca = PARCA; A.kaynak = KAYNAK;

  /* ---- 6. Zincir: akan su, çark, dinamo, ampul. Sonda ısı ile ışık birleşir, başlangıçtaki genişliği verir ---- */
  A.sahne('zincir', function (kok) {
    var svg = resim(kok), H, V, esit;
    return {
      boy: function () { V = A.tuval(svg, [1240, 430], [480, 430]); esit = el('g', { opacity: 0 }, svg); H = V.dik ? Hat(svg, { x: [54, 168, 274, 380], Y: 206, W: 58, yr: 60, B: 82, sag: 472, y1: 276, y2: 312, b: 20, k: 3.4, enSag: 478 }) : Hat(svg, { x: [110, 360, 590, 820], Y: 240, W: 104, yr: 16, B: 146, sag: 1196, y1: 354, y2: 404, b: 30, k: 5, bir: [912, 1050], isiX: 946 }); H.kur(2, [3, 5, 8]); if (!V.dik) ver(A.cizgi(esit, 'M196 ' + (H.q.Y - 54) + 'H1190M196 ' + (H.q.Y + 54) + 'H1190', 4, R.cizgi), { 'stroke-dasharray': '10 10' }); H.goster(); },
      git: function (k, canli) { H.ac = k > 0; H.guc = 1; H.canli = k && !canli ? 1 : k > 1 ? H.canli : 0; if (!k) H.sifirla(); else if (!canli) { H.adim(6); } if (k === 2 && !V.dik) { if (canli) A.yuru(.6, function (q) { ver(esit, { opacity: q }); }); else ver(esit, { opacity: 1 }); } else ver(esit, { opacity: 0 }); H.goster(); },
      kare: function (dt) { if (!H.ac || A.az && H.sure > 8) return; H.canli = yaklas(H.canli, 1, dt, .25); H.adim(dt); H.goster(); }, hat: function () { return H; }
    };
  });

  /* ---- 7. Aynı elektrik, iki lamba ---- */
  A.sahne('led', function (kok) {
    var svg = resim(kok), L, V;
    return {
      boy: function () { V = A.tuval(svg, [1240, 420], [480, 446]); L = [0, 1].map(function (n) { var g = el('g', { transform: V.dik ? 'translate(0 ' + n * 230 + ')' : 'translate(' + n * 640 + ' 0)' }, svg), H = V.dik ? Hat(g, { x: [80, 236], Y: 112, W: 54, yr: 6, B: 84, sag: 444, y1: 176, y2: 204, b: 20, k: 3.4 }) : Hat(g, { x: [84, 324], Y: 226, W: 104, yr: 10, B: 150, sag: 566, y1: 342, y2: 390, b: 30, k: 5 }); H.kur(5, [n ? 9 : 8]); H.goster(); return H; }); },
      git: function (k, canli) { L.forEach(function (H) { H.ac = k > 0; if (!k) H.sifirla(); else if (!canli) H.adim(4); H.goster(); }); },
      kare: function (dt) { L.forEach(function (H) { if (!H.ac || A.az && H.sure > 6) return; H.adim(dt); H.goster(); }); }, hat: function () { return L; }
    };
  });

  /* ---- 9. Birbirini besleyen motor ile dinamo: dönenlerdeki enerji her turda azalır, eksilen ısıdır ---- */
  A.sahne('durmaz', function (kok) {
    var svg = resim(kok), V, Q, E = 0, t = 0, kay = 0, don = false, tasi, mor, sari, isi, sut, dug, sm = { a: 0 }, sd = { a: 0 }, art = 0, ver_ = 0;
    function ciz() {
      var w = E * Q.w, y = Q.y, b = Q.B / 2, d = 'M' + (Q.b + b - 6) + ' ' + y + 'H' + (Q.b + b + 12) + 'A' + Q.r + ' ' + Q.r + ' 0 0 1 ' + (Q.b + b + 12) + ' ' + (y + 2 * Q.r) + 'H' + (Q.a - b - 12) + 'A' + Q.r + ' ' + Q.r + ' 0 0 1 ' + (Q.a - b - 12) + ' ' + y + 'H' + (Q.a - b + 6), s = 'M' + (Q.a + b - 6) + ' ' + y + 'H' + (Q.b - b + 6), on = w > .5;
      [[mor, d], [sari, s]].forEach(function (p) { p[0].forEach(function (e, i) { e.style.display = on ? '' : 'none'; ver(e, { d: p[1], 'stroke-width': f1(i === 0 ? w + 2 * Q.k : i === 1 ? w : A.sinir(w * .24, 1, Q.k * 1.3)) }); if (i === 2) ver(e, { 'stroke-dashoffset': f1(-kay % (Q.k * 6)) }); }); });
      isi.forEach(function (e, n) { var x = n ? Q.b : Q.a, q = w * .15 + (on ? 2 : 0), u = Q.yk; e.forEach(function (c, i) { c.style.display = on ? '' : 'none'; var L = Math.max(9, q * .9); ver(c, { d: 'M' + f1(x - q / 2) + ' ' + y + 'V' + (u + L) + 'H' + f1(x - L) + 'L' + x + ' ' + u + 'L' + f1(x + L) + ' ' + (u + L) + 'H' + f1(x + q / 2) + 'V' + y + 'Z' }); }); });
      PARCA[6].ciz(tasi[0].firstChild, sm); PARCA[5].ciz(tasi[1].firstChild, sd); sut.ver([0, 0, E * Q.sh, (don || ver_ ? 1 - E : 0) * Q.sh]); dug.g.style.display = A.k ? '' : 'none';
    }
    function cevir() { E = 1; don = true; ver_ = 1; art = 0; ciz(); }
    function adim(h) { if (!don) return; E -= (E / 2.8 + .012) * h; if (E <= 0) { E = 0; don = false; } var w = 9 * Math.sqrt(E) * h; sm.a += w; sd.a += w; }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 350], [480, 390]); Q = V.dik ? { a: 130, b: 286, y: 122, B: 92, r: 50, w: 30, k: 3.4, yk: 34, sx: 426, sy: 236, sh: 160, sw: 32, dx: 208, dy: 300 } : { a: 520, b: 790, y: 146, B: 136, r: 74, w: 50, k: 5, yk: 14, sx: 1040, sy: 290, sh: 220, sw: 44, dx: 200, dy: 146 };
        isi = [0, 1].map(function () { return [el('path', { fill: I, stroke: I, 'stroke-width': 2 * Q.k, 'stroke-linejoin': 'round' }, svg), el('path', { fill: R.kirmizi }, svg)]; });
        function boru(r) { return [el('path', { fill: 'none', stroke: I }, svg), el('path', { fill: 'none', stroke: r }, svg), el('path', { fill: 'none', stroke: '#fff', 'stroke-linecap': 'round', 'stroke-dasharray': '.1 ' + (Q.k * 6 - .1) }, svg)]; } mor = boru(MOR); sari = boru(R.sari);
        tasi = [tas(svg, 6), tas(svg, 5)]; yerles(tasi[0], Q.a, Q.y, Q.B / 100); yerles(tasi[1], Q.b, Q.y, Q.B / 100); var b = V.dik ? 20 : 30; A.yazi(svg, Q.a, Q.y + Q.B / 2 + b * 1.15, 'motor', { b: b, k: 600 }); A.yazi(svg, Q.b, Q.y + Q.B / 2 + b * 1.15, 'dinamo', { b: b, k: 600 });
        sut = Sutun(svg, Q.sx, Q.sy, Q.sw); dug = A.dugme(svg, Q.dx, Q.dy, 'Yine çevir', cevir, { b: V.dik ? 24 : 30 }); ciz();
      },
      git: function (k, canli) { if (!k) { E = 0; don = false; ver_ = 0; } else if (k === 1 && canli) cevir(); else if (!canli) { E = 0; don = false; ver_ = 1; } ciz(); },
      kare: function (dt) { if (!don) return; art += dt; kay += dt * Math.sqrt(E) * Q.w * 3.4; while (art > 1 / 240) { adim(1 / 240); art -= 1 / 240; } ciz(); }, hal: function () { return E; }
    };
  });

  /* ---- 8 ve 10. Kendi zincirini kur: kaynak, kaynağın gücü, beş yuva, kaynağı durdurma. Zincir çalışırken de her şey değiştirilebilir ---- */
  var SIRA = [1, 14, 2, 3, 4, 5, 6, 13, 7, 12, 8, 9, 10, 11], KESME = { ad: KAYNAK[1].son[0], k: 'kes' };
  A.deneme({ ses: true,
    ad: 'Enerji zinciri', bas: 'Çalıştır', dur: 'Durdur',
    sorular: ['Kendi zincirini kur. Kurcala, bak ne oluyor.', 'Zili çal. Kaç ayrı zincirle olur?', 'Suyu en ince şeritle kaynat. Nasıl?', 'Kaynak dursun, lamba yine yansın. Olur mu?', 'Arkadaşına zincir kur: Sonunda ne olur?'],
    kur: { k: 1, g: 7, p: [2, 5, 9, 0, 0], kes: 0 },
    kod: [['k', 0, 4, 1], ['g', 1, 10, .25], ['p', 0, 14, 1, 5]],                          // kes yazılmaz: Bağlantıyı açan, kaynağı duran bir zincir bulmasın
    ayar: [KESME],
    kipirda: function (T) { return function (k) { T.sahne.kip = k; T.sahne.tutamakYer(); }; },
    sahne: function (T) {
      var D = T.D, G, svg, H = null, s = T.sahne = {}, kat = {}, raf = null, sur = null, surdur = false, bosalt, kesD = null;
      /* kaynağı durduran düğme yalnız zincir çalışırken görünür, basılınca karşıtını yazar ("Güneş batsın", "Güneş doğsun"). Çalıştır, Durdur ve yeni kaynak, kaynağı yeniden açar */
      function kes() { KESME.ad = KAYNAK[D.k].son[D.kes]; } kes();
      function kesYaz() { kes(); T.ayarYaz(); if (kesD) kesD.removeAttribute('aria-pressed'); }
      function canliAyar() { if (H) H.ac = T.gidiyor && !D.kes; }
      s.degis = function () { kes(); surdur = T.gidiyor; if (H) { H.kur(D.k, D.p); H.guc = D.g / 10; } };
      s.hazir = function () {
        if (surdur) { surdur = false; T.gidiyor = true; var kap = svg.closest('.alan'), b = $('.birak', kap); kap.classList.add('gidiyor'); b.textContent = 'Durdur'; kesYaz(); canliAyar(); return; }           // ayar düğmesi zinciri durdurmasın
        D.kes = 0; kesYaz(); rafKapat(); H.ac = false; H.kapali = true; H.guc = D.g / 10; H.kur(D.k, D.p);
      };
      s.basla = function () { rafKapat(); H.sifirla(); H.kur(D.k, D.p); H.guc = D.g / 10; canliAyar(); };
      /* parça koymak zinciri durdurmaz: durum doğrudan değişir */
      function koy(i, v) { if (T.kilitli('p' + i)) return; T.koy('p', v, i); H.kur(D.k, D.p); s.tutamakYer(); }

      s.boy = function (g, sv) {
        G = g; svg = sv; svg.style.touchAction = 'none'; sur = null; raf = null; var n = 6, C2 = G.en / 6.36, b = G.yazi, B = Math.min(C2 * .7, G.h * .43), W = Math.min(C2 * .44, G.h * .19), alt = b * 3.4, bos = Math.max(6, G.h - (W + B + alt + 14)), yr = 6 + bos * .16, ara = Math.max(8, bos * .34), x = [], i;
        ara = Math.min(ara, 60); if (bos > 60) yr = 6 + (bos - ara) * .45; for (i = 0; i < n; i++) x.push(C2 * (i + .5)); var Y = yr + W + ara + B / 2, y1 = Y + B / 2 + b * 1.12, y2 = y1 + b * 1.42;
        kat.yol = A.cizgi(svg, 'M' + (x[0] + B * .5) + ' ' + Y + 'H' + (G.en - 8), G.kalin * .8, R.cizgi); ver(kat.yol, { 'stroke-dasharray': '.1 ' + G.kalin * 2.6 }); H = Hat(svg, { x: x, Y: Y, W: W, yr: yr, B: B, sag: G.en - 8, y1: y1, y2: y2, b: b, k: G.kalin, enSag: G.en - 2 }); s.H = H;
        /* boş yuvalar ve dokunma alanları */
        kat.arti = []; kat.dok = []; kat.on = el('g', {}, svg);
        for (i = 0; i < 5; i++) (function (i) {
          var a = el('g', { transform: 'translate(' + x[i + 1] + ' ' + Y + ')' }, kat.on), r = Math.min(B * .24, 30); el('circle', { r: r, fill: '#fff', stroke: R.tut, 'stroke-width': G.kalin }, a); A.cizgi(a, 'M' + -r * .45 + ' 0H' + r * .45 + 'M0 ' + -r * .45 + 'V' + r * .45, G.kalin, R.tut); kat.arti.push(a);
          kat.dok.push(dokunulan(x[i + 1], Y, i));
        })(i);
        kat.dok.push(dokunulan(x[0], Y, -1));
        /* kaynağın gücü: incelip genişleyen kama ve tutamağı */
        kat.kama = el('g', {}, svg); var k0 = x[0] - C2 * .33, kb = C2 * .66, yk = Math.max(G.r + 3, Y - B / 2 - G.r * 1.35); s.kama = [k0, kb, yk]; kat.dolu = el('path', { d: '' }, kat.kama); A.sekil(kat.kama, 'M' + k0 + ' ' + yk + 'L' + (k0 + kb) + ' ' + (yk - G.r * .62) + 'V' + (yk + G.r * .62) + 'Z', 'none', G.kalin * .7);
        kat.guc = T.tutamak(svg, { yon: 'yatay', ad: 'Kaynağın gücü', canli: true, cek: function (px) { T.koy('g', 1 + 9 * (px - k0) / kb); H.guc = D.g / 10; s.tutamakYer(); }, tus: function (d) { T.koy('g', D.g + d); H.guc = D.g / 10; s.tutamakYer(); } });
        kat.tasi = el('g', { opacity: .92 }, svg); kat.raf = el('g', {}, svg);
        if (!bosalt) { var kap = $('.ayar', svg.closest('.alan')); kesD = $('button', kap); kesD.classList.add('kes'); kesYaz(); bosalt = document.createElement('button'); bosalt.type = 'button'; bosalt.textContent = 'Boşalt'; bosalt.className = 'bosalt'; kap.insertBefore(bosalt, kesD); bosalt.onclick = function () { T.kipBitir(); rafKapat(); for (var i = 0; i < 5; i++) koy(i, 0); }; }
        H.guc = D.g / 10; H.kur(D.k, D.p); s.tutamakYer();
      };
      s.tutamakYer = function () {
        if (!H) return; var q = H.q, k0 = s.kama[0], kb = s.kama[1], y = s.kama[2], u = (D.g - 1) / 9, x = k0 + kb * A.sinir(u + (s.kip || 0) * .22, 0, 1), h = G.r * .62 * (x - k0) / kb, t = TUR[KAYNAK[D.k].tur]; kat.guc.yer(x, y); ver(kat.dolu, { d: 'M' + k0 + ' ' + y + 'L' + f1(x) + ' ' + f1(y - h) + 'V' + f1(y + h) + 'Z', fill: t.r });
        kat.arti.forEach(function (a, i) { var bos = !D.p[i] || H.bos === i + 1; a.style.display = bos && !T.kilitli('p' + i) ? '' : 'none'; ver(a, { transform: 'translate(' + q.x[i + 1] + ' ' + q.Y + ') scale(' + (1 + .18 * (s.kip || 0)).toFixed(3) + ')' }); });
        kat.dok.forEach(function (d, i) { var ad = i < 5 ? (i + 1) + '. yuva: ' + (D.p[i] ? PARCA[D.p[i]].ad : 'boş') : 'Kaynak: ' + KAYNAK[D.k].ad; if (d) d.setAttribute('aria-label', ad); });
      };

      /* yuvaya dokununca raf açılır; parça tutulup başka yuvaya sürüklenince ikisi yer değiştirir, yukarı ya da aşağı atılınca kalkar */
      function dokunulan(x, Y, i) {
        var kil = i < 0 ? T.kilitli('k') : T.kilitli('p' + i); if (kil) return null; var B = H.q.B, C2 = H.q.x[1] - H.q.x[0], g = el('rect', { x: x - Math.min(C2, B + 24) / 2, y: Y - B / 2 - 6, width: Math.min(C2, B + 24), height: B + 12, fill: 'transparent', role: 'button', tabindex: 0, 'class': 'yuva' }, svg), kim = null, bas;
        g.style.cursor = 'pointer';
        g.addEventListener('pointerdown', function (e) { if (kim !== null || raf) return; kim = e.pointerId; bas = T.nokta(e); T.kipBitir(); try { g.setPointerCapture(kim); } catch (z) {} e.preventDefault(); });
        g.addEventListener('pointermove', function (e) {
          if (e.pointerId !== kim) return; var p = T.nokta(e), dx = p.x - bas.x, dy = p.y - bas.y; if (!sur && i >= 0 && D.p[i] && Math.hypot(dx, dy) > 18) { sur = { i: i }; H.bos = i + 1; kat.tasi.textContent = ''; sur.g = tas(kat.tasi, D.p[i]); H.parca[i + 1].style.display = 'none'; s.tutamakYer(); }
          if (sur) { sur.x = x + dx; sur.y = Y + dy; yerles(sur.g, sur.x, sur.y, B / 100 * 1.06); }
        });
        function son(e, iptal) {
          if (e.pointerId !== kim) return; kim = null; var v = sur; sur = null; if (!v) { if (!iptal) rafAc(i); return; }
          kat.tasi.textContent = ''; H.bos = -1; if (H.parca[i + 1]) H.parca[i + 1].style.display = ''; var j = Math.round((v.x - H.q.x[1]) / C2), a = D.p[i], b; if (iptal) j = i;
          if (!iptal && (Math.abs(v.y - Y) > B * .8 || j < 0 && v.x < H.q.x[0] + C2 * .3 || j > 4)) { koy(i, 0); return; } j = A.sinir(j, 0, 4); if (T.kilitli('p' + j)) j = i;
          if (j !== i) { b = D.p[j]; T.koy('p', a, j); T.koy('p', b, i); H.tasi(i + 1, j + 1); H.kur(D.k, D.p); H.of[i + 1].x = b ? H.q.x[j + 1] - H.q.x[i + 1] : 0; } H.of[j + 1].x = v.x - H.q.x[j + 1]; H.of[j + 1].y = v.y - Y; s.tutamakYer(); H.goster();
        }
        g.addEventListener('touchend', function (e) { if (e.cancelable) e.preventDefault(); });           // yoksa rafı açan dokunuş, altına gelen parçayı da seçerdi
        g.addEventListener('pointerup', function (e) { son(e); }); g.addEventListener('pointercancel', function (e) { son(e, true); }); g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); rafAc(i); } }); return g;
      }

      /* raf: bütün parçalar (ya da kaynaklar) resimleriyle; dokunulan yuvaya gelir */
      function rafKapat() { if (raf) { raf = null; kat.raf.textContent = ''; } }
      function rafAc(i) {
        T.kipBitir(); rafKapat(); raf = { i: i, an: Date.now() }; var g = kat.raf, L = i < 0 ? [0, 1, 2, 3, 4] : SIRA, sut = i < 0 ? 5 : 7, sat = i < 0 ? 1 : 2, b = G.yazi, x0 = 6, y0 = 4, en = G.en - 12, h = G.h - 8, ek = Math.max(b * 5.6, en * .12), cw = (en - ek - 8) / sut, ch = (h - 8) / sat, by = Math.min(cw * .74, ch - b * 1.9, i < 0 ? 190 : 170);
        el('rect', { x: x0, y: y0, width: en, height: h, rx: 14, fill: '#fff', stroke: R.cizgi, 'stroke-width': G.kalin * .7 }, g);
        L.forEach(function (y, j) {
          var cx = x0 + 6 + cw * (j % sut + .5), cy = y0 + 4 + ch * (Math.floor(j / sut) + .5), ad = i < 0 ? KAYNAK[y].ad : PARCA[y].ad, c = el('g', { role: 'button', tabindex: 0, 'aria-label': ad, 'class': 'secim' }, g), secili = i < 0 ? D.k === y : D.p[i] === y; c.style.cursor = 'pointer';
          el('rect', { x: cx - cw / 2 + 3, y: cy - ch / 2 + 3, width: cw - 6, height: ch - 6, rx: 10, fill: secili ? '#DFE7F4' : 'transparent' }, c); var ic; if (i < 0) { ic = el('g', {}, c); ic.innerHTML = '<g>' + KAYNAK[y].svg + '</g>'; KAYNAK[y].ciz(ic.firstChild, 1, 1.3, .7); } else ic = tas(c, y); yerles(ic, cx, cy - b * .72, by / 100); A.yazi(c, cx, cy - b * .72 + by / 2 + b * 1.12, ad, { b: b * .935, k: 600 });
          function sec(e) { e.preventDefault(); e.stopPropagation(); if (!raf || Date.now() - raf.an < 250) return; if (i < 0) { T.koy('k', y); D.kes = 0; kesYaz(); canliAyar(); H.kur(D.k, D.p); } else koy(i, y); rafKapat(); s.tutamakYer(); H.goster(); } c.addEventListener('click', sec); c.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') sec(e); });
        });
        var dx = x0 + en - ek / 2, dolu = i >= 0 && D.p[i]; if (dolu) A.dugme(g, dx, y0 + h * .3, 'Kaldır', function () { koy(i, 0); rafKapat(); H.goster(); }, { b: b, w: ek - 26 }); A.dugme(g, dx, y0 + h * (dolu ? .7 : .5), 'Kapat', rafKapat, { b: b, w: ek - 26, renk: '#8C9BB5' });
      }
      s.raf = rafAc;

      s.ciz = function () { if (!H) return; s.tutamakYer(); H.goster(); };
      s.kare = function (dt) {
        if (!H) return; canliAyar(); H.guc = D.g / 10; H.canli += ((D.kes ? 0 : 1) - H.canli) * (1 - Math.exp(-dt / .35)); H.adim(dt); zilSesi(dt); if (raf) return; H.goster();
      };
      /* zil: resimde her uca varışında bir vuruş. Zincir değişmeden çaldıkça kısılır ki konuşulsun; değişince yine gür başlar */
      var zilN = {}, zilSure = 0, zilKim = '';
      function zilSesi(dt) {
        var kim = D.k + ' ' + D.p.join(), cal = false; if (kim !== zilKim) { zilKim = kim; zilSure = 0; }
        for (var i = 1; i <= 5; i++) { if (H.p[i] !== 11) continue; var b = H.s[i].b || 0, n = Math.floor((H.s[i].t || 0) * 15 / Math.PI + .5); if (T.gidiyor && b > .12 && i !== H.bos) { cal = true; if (n !== zilN[i]) A.ses.zil((.25 + .75 * b) * (zilSure < 3 ? .5 : zilSure > 5 ? .16 : .5 - .17 * (zilSure - 3)), true); } zilN[i] = n; }
        zilSure = cal ? zilSure + dt : 0;
      }
      /* sınama için: her şeridin türü ve gücü, depolar, suyun sıcaklığı */
      s.hal = function () { var n = 5, top = H.x[n], i; for (i = 1; i <= n; i++) top += H.h[i] + H.gc[i] + H.u[i]; return { x: H.x.slice(), t: H.t.slice(), h: H.h.slice(), gc: H.gc.slice(), u: H.u.slice(), s: H.s.map(function (z) { return { T: z.T || 0, d: z.d || 0, b: z.b || 0 }; }), depo: H.b.slice(), top: top }; };
      return s;
    }
  }, { gorev: { soru: 'Güneş’le kuyudan suyu nasıl çıkarırsın?', kur: { k: 0, g: 7, p: [0, 0, 0, 0, 12] }, kilit: ['k', 'p4'] } });

  $('#phet').onclick = function () { A.ac({ baslik: 'PhET: Enerji Biçimleri ve Değişimleri', phet: 'https://phet.colorado.edu/sims/html/energy-forms-and-changes/latest/energy-forms-and-changes_tr.html' }); };
  A.basla({ dosya: '__AD__', yol: ['Giriş', 'Kavramlar', 'Deney', 'Tartışma'] });
})();

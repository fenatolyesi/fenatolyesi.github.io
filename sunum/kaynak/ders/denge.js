/* Denge ve kaldıraç: slaytların sahneleri. Yerleri ve sözleri ders/denge.html içinde.
   Hesap metre, kilogram ve saniyeyledir: Tahtayı ağırlık çarpı uzaklıkların farkı döndürür, yükler uzaklaştıkça tahta ağırdan alır. Renkler: mavi uzaklık, kırmızı ağırlık, mor ikisinin çarpımı. */
(function () {
  'use strict';
  var A = window.Sunum, R = A.renk, el = A.el, ver = A.ver, $ = A.$, YER = 9.8, AYG = 1.62;
  var H = .42, KAL = .085, KALAS = 25, TOP = 12, SON = 1.4;      // desteğin boyu, tahtanın kalınlığı ve kütlesi, tahtayı düzlüğe çeken küçük etki (uzak ve ağır yüklerde tahtanın ataletiyle büyür: durulma hep birkaç saniye), dönerken yavaşlama (Ay'da çekimle birlikte azalır: hareket aynı, yalnız ağır çekim)
  var AHSAP = '#E2B06A', AHSAP2 = '#A97B45', DESTEK = '#7D8FB3', MOR = '#B79BE8';
  var resim = function (kok) { return $('.resim svg', kok); }, ayni = function (V) { return !!V && V.dik === A.dik(); }, us = function (dt, h) { return 1 - Math.exp(-dt * h); };

  /* kütleler 1, 2, 4, 6 kat 12,5 kg. boy: ayakta boyu, w: tahtada kapladığı yerin yarısı (metre); ötekiler çizim ölçüsü, 120 birim = boy */
  var KISI = {
    baba: { ad: 'Baba', m: 75, boy: 1.76, w: .27, bacak: 56, govde: 35, boyun: 16.5, bas: 12.4, en: 1.2, kalin: 1.12, ust: '#2A9D8F', alt: '#3A4A7A', sac: '#3A2A20', biyik: 1 },
    abla: { ad: 'Büyük çocuk', m: 50, boy: 1.46, w: .22, bacak: 53, govde: 32, boyun: 19.5, bas: 14, en: 1, kalin: 1, ust: '#E58FA6', alt: '#4B5670', sac: '#7A4A21', uzun: 1 },
    kucuk: { ad: 'Küçük çocuk', m: 25, boy: 1.14, w: .19, bacak: 48, govde: 32, boyun: 22, bas: 16, en: 1, kalin: 1, ust: '#FFC93C', alt: '#3A4A7A', sac: '#4A2C22' }
  };
  var ESYA = { kopek: { ad: 'Köpek', m: 12.5, w: .21, boy: .56 }, kutu: { ad: 'Gizli kutu', m: 50, w: .23, boy: .46 }, kaya: { ad: 'Kaya', m: 100, w: .33, boy: .54 }, sandik: { ad: 'Kutu', m: 25, w: .2, boy: .38 } };

  /* ---- insan: kalçası (0, 0), sağa bakar. Ayakların, ellerin yeri verilir; diz ve dirsek kendiliğinden bükülür. Uzak bacak ayrı katta durur: Tahtaya ata biner gibi oturulur ---- */
  function eklem(a, b, B, yon) { var dx = b[0] - a[0], dy = b[1] - a[1], q = Math.hypot(dx, dy) || 1, d = Math.min(B * .995, q), k = Math.sqrt(Math.max(0, B * B - d * d)) / 2; return [(a[0] + b[0]) / 2 + dy / q * k * yon, (a[1] + b[1]) / 2 - dx / q * k * yon]; }
  function n1(v) { return v.toFixed(1); }
  function yol(a, e, b) { return 'M' + n1(a[0]) + ' ' + n1(a[1]) + 'L' + n1(e[0]) + ' ' + n1(e[1]) + (b ? 'L' + n1(b[0]) + ' ' + n1(b[1]) : ''); }
  function Insan(arka, on, t, s, c) {
    var k = s * t.boy / 120, w = c / k, g = el('g', {}, on), ga = el('g', { 'pointer-events': 'none' }, arka), Q = null, sonAgiz = 9;
    el('rect', { 'class': 'bos', x: -Math.max(26, 26 / k), y: -(t.govde + t.boyun + t.bas + 6), width: 2 * Math.max(26, 26 / k), height: t.govde + t.boyun + t.bas + t.bacak + 8, fill: 'transparent' }, g);
    function uzuv(ust, kal, renk) { var a = A.cizgi(ust, '', kal + 2 * w * .8, R.ink), b = A.cizgi(ust, '', kal, renk); return function (d) { a.setAttribute('d', d); b.setAttribute('d', d); }; }
    function ayak(ust) { return el('path', { fill: '#fff', stroke: R.ink, 'stroke-width': w, 'stroke-linejoin': 'round' }, ust); }
    var ten = t.ten || '#E9B48C', bk = 10 * t.kalin, kk = 7.6 * t.kalin, uzak = el('g', {}, ga), kol1 = [uzuv(g, kk, ten), uzuv(g, kk + 2.4, t.ust)], b1 = [uzuv(uzak, bk, t.alt), ayak(uzak)], b2g = el('g', {}, g), b2 = [uzuv(b2g, bk, t.alt), ayak(b2g)];
    var gov = el('g', {}, g), L = t.govde; el('path', { d: 'M-11 ' + (-L - 2) + 'Q0 ' + (-L - 6) + ' 11 ' + (-L - 2) + 'L13 5Q0 9-13 5Z', transform: 'scale(' + t.en + ' 1)', fill: t.ust, stroke: R.ink, 'stroke-width': w, 'stroke-linejoin': 'round' }, gov);
    var bas = el('g', {}, g), ic = el('g', { transform: 'scale(' + t.bas / 16 + ')' }, bas), wb = w * 16 / t.bas, o = { stroke: R.ink, 'stroke-width': wb, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, cizgili = function (d, r) { var e = el('path', o, ic); return ver(e, { d: d, fill: r }); };
    if (t.uzun) cizgili('M-17-4Q-23 16-17 27Q-6 31 2 24L4-10Z', t.sac); ver(el('circle', o, ic), { r: 16, fill: ten }); cizgili('M-16.500 3Q-19-16 0-18Q14-18 16.500-4Q6-3-1-9Q-5 0-11 1Q-12 5-16.500 3Z', t.sac);
    el('circle', { cx: 2, cy: 2, r: 1.9 + (wb - 3) * .15, fill: R.ink }, ic); el('circle', { cx: 10.5, cy: 2, r: 1.9 + (wb - 3) * .15, fill: R.ink }, ic); var agiz = el('path', { stroke: R.ink, 'stroke-width': Math.max(2.2, wb * .7), 'stroke-linecap': 'round' }, ic); if (t.biyik) A.cizgi(ic, 'M1 7.500Q4 4.500 7 6.500Q10 4.500 13 7', 4, t.sac);
    var kol2 = [uzuv(g, kk, ten), uzuv(g, kk + 2.4, t.ust)];
    function bacak(b, x0, fx, fy, sik) { var a = [x0, 0], boy = t.bacak - 5, e = eklem(a, [fx, fy - 6], boy + (Math.min(boy, Math.hypot(fx - x0, fy - 6)) - boy) * sik, 1); b[0](yol(a, e, [fx, fy - 6])); b[1].setAttribute('d', 'M' + n1(fx - 7) + ' ' + n1(fy) + 'V' + n1(fy - 7) + 'H' + n1(fx + 5) + 'Q' + n1(fx + 13) + ' ' + n1(fy - 6) + ' ' + n1(fx + 13) + ' ' + n1(fy) + 'Z'); }
    function kol(p, om, hx, hy) { var e = eklem(om, [hx, hy], L * 1.42, -1), m = [om[0] + (e[0] - om[0]) * .7, om[1] + (e[1] - om[1]) * .7]; p[0](yol(om, e, [hx, hy])); p[1](yol(om, m)); }
    return {
      g: g, k: k, sifirla: function () { Q = null; }, ayir: function (x) { if (x !== (uzak.parentNode === ga)) { if (x) ga.appendChild(uzak); else g.insertBefore(uzak, b2g); } },
      /* X, Y: kalçanın yeri (piksel). h: [uzak ayak x, y, yakın ayak x, y, uzak el x, y, yakın el x, y, eğilme, sıkışıklık (1: önünde biri var, dizini öne çıkarmaz)]. zy: kalçadan yere kadar olan uzaklık; ayak yerin altına giremez */
      ciz: function (X, Y, yon, h, dt, zy, ag) {
        if (!Q) Q = h.slice(); else { var u = us(dt, 13); for (var i = 0; i < 10; i++) Q[i] += (h[i] - Q[i]) * u; } if (zy !== null) { Q[1] = Math.min(Q[1], zy); Q[3] = Math.min(Q[3], zy); }
        var tr = 'translate(' + X.toFixed(2) + ' ' + Y.toFixed(2) + ') scale(' + (yon * k).toFixed(4) + ' ' + k.toFixed(4) + ')', e = Q[8], om = [Math.sin(e) * L, -Math.cos(e) * L]; g.setAttribute('transform', tr); ga.setAttribute('transform', tr);
        bacak(b1, -3, Q[0], Q[1], Q[9]); bacak(b2, 3, Q[2], Q[3], Q[9]); gov.setAttribute('transform', 'rotate(' + n1(e * 57.3) + ')'); bas.setAttribute('transform', 'translate(' + n1(om[0] + Math.sin(e) * t.boyun * .8) + ' ' + n1(om[1] - t.boyun) + ') rotate(' + n1(e * 20) + ')'); kol(kol1, [om[0], om[1] + 4], Q[4], Q[5]); kol(kol2, [om[0], om[1] + 4], Q[6], Q[7]);
        if (ag !== sonAgiz) { sonAgiz = ag; ver(agiz, ag < 0 ? { d: 'M5 11.500Q7 14.500 9 11.500Q7 8.500 5 11.500Z', fill: R.ink } : { d: t.biyik ? 'M4 11.500Q7 13.500 10 11.500' : 'M2.500 7.500Q7 11.500 11.500 7', fill: 'none' }); }
      }
    };
  }
  var poz = {
    ayakta: function (t) { return [-8, t.bacak, 8, t.bacak, -17, 1, 17, 1, 0, 0]; },
    /* pay: ayağın yerden ne kadar yukarıda duracağı */
    otur: function (t, zy, eg, sal, pay, sik) { var b = t.bacak * .86, f = Math.min(b, Math.max(zy - pay, 14)), x = 9 + Math.min(20, (b - f) * .6) * (1 - sik * .75); return [x + 7 - sal, f, x + sal, f, 23, 3 + eg * 23, 17, 5 + eg * 17, eg * .35, sik]; },
    elde: function (t, sal) { return [-3 - sal, t.bacak * .96, 9 - sal * 1.2, t.bacak * .92, -25, -t.govde - 6, 28, -t.govde - 9, 0, 0]; },
    yuru: function (t, f, eg, hiz) { var g = function (q, p) { var x = Math.sin(p) * 15 * hiz + q * (1 - hiz); return [x, t.bacak - 1 + eg * x - Math.max(0, Math.cos(p)) * 11 * hiz]; }, a = g(-8, f), b = g(8, f + Math.PI), u = Math.sin(f) * 15 * hiz; return [a[0], a[1], b[0], b[1], -(1 - hiz) * 26 + u, -8 - (1 - hiz) * 8, (1 - hiz) * 28 - u + 2, -8 - (1 - hiz) * 8, .04 * hiz, 0]; }
  };

  /* ---- eşyalar: tabanlarının ortası (0, 0) ---- */
  function esyaCiz(g, ad, s, c, o, dis) {
    var t = ESYA[ad], w = t.w * s, h = t.boy * s, ig = el('g', {}, g); el('rect', { 'class': 'bos', x: -Math.max(w, 24), y: -Math.max(h, 44) - 2, width: 2 * Math.max(w, 24), height: Math.max(h, 44) + 4, fill: 'transparent' }, ig);
    if (ad === 'kopek') {
      var q = h / 100, k = el('g', { transform: 'scale(' + q + ')' }, ig), z = { stroke: R.ink, 'stroke-width': c / q, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, p = function (d, r) { return ver(el('path', z, k), { d: d, fill: r }); }, T = '#C98F5A', T2 = '#8A5A34';
      A.cizgi(k, 'M-24-8Q-44-12-42-34', 8 + 1.6 * c / q, R.ink); A.cizgi(k, 'M-24-8Q-44-12-42-34', 8, T); p('M-32 0Q-36-32-14-50Q0-62 16-56Q26-40 22 0Z', T); p('M6-30V0H24Q26-8 19-10V-34', T); p('M-30 0Q-32-26-12-26Q4-24 2-8Q8-8 8 0Z', T);
      p('M-4-74Q-2-96 18-97Q34-97 36-80Q50-80 50-69Q48-58 32-57Q18-50 6-56Q-4-62-4-74Z', T); p('M4-90Q-14-92-15-70Q-14-56-6-58Q4-64 8-82Z', T2); el('circle', { cx: 23, cy: -80, r: 3.4, fill: R.ink }, k); el('circle', { cx: 48, cy: -74, r: 5, fill: R.ink }, k); A.cizgi(k, 'M30-64Q36-61 42-65', Math.min(5, c / q * .7));
    } else if (ad === 'kaya') { var f = function (x, y) { return x * w + ' ' + -y * h; }; A.sekil(ig, 'M' + f(-1, 0) + 'L' + f(-.98, .42) + ' ' + f(-.66, .82) + ' ' + f(-.1, 1) + ' ' + f(.48, .9) + ' ' + f(.92, .5) + ' ' + f(1, 0) + 'Z', '#AEB7C8', c); A.sekil(ig, 'M' + f(-.66, .82) + 'L' + f(-.3, .56) + ' ' + f(.36, .6) + ' ' + f(.48, .9) + 'M' + f(-.3, .56) + 'L' + f(-.42, 0) + 'M' + f(.36, .6) + 'L' + f(.92, .5), 'none', c * .7); }
    else if (ad === 'kutu') { A.kutu(ig, -w, -h * .9, 2 * w, h * .9, c, '#F3E3C3', c); A.kutu(ig, -w * 1.06, -h, 2.12 * w, h * .26, c, '#D9BE8C', c); var b = Math.max(14, h * .56); return A.yazi(ig, 0, -h * .16, o || '', { b: b, k: 700 }); }
    else for (var i = 0; i < o; i++) { A.kutu(ig, -w, -h * (i + 1), 2 * w, h, c, '#E2A75A', c); A.cizgi(ig, 'M' + -w * .62 + ' ' + -h * (i + .8) + 'H' + w * .62 + 'M' + -w * .62 + ' ' + -h * (i + .2) + 'H' + w * .62 + 'M' + -w * .6 + ' ' + -h * (i + .24) + 'L' + w * .6 + ' ' + -h * (i + .76), c * .8, '#A56F2C'); }
    if (dis) el('rect', { x: dis * w - (dis > 0 ? w * .36 : 0), y: -h * o, width: w * .36, height: h * o, fill: R.kirmizi, stroke: R.ink, 'stroke-width': c }, ig);
  }

  /* ---- tahterevalli. Tahtanın ortası 0; yükün yeri x, desteğin yeri p metredir. a: eğim, artı ise sağ yan aşağıda. hal 0: iki takoz düz tutar, 1: serbest ----
     o: s (bir metre kaç piksel), x (0'ın yeri), y (yerin çizgisi), c (çizgi kalınlığı), L, p, g, K, tut: false ise takozsuz başlar, son: dönerken yavaşlama */
  function Tahta(ust, o) {
    var s = o.s, c = o.c || 4, B = { L: o.L || 4, p: o.p || 0, ox: 0, a: 0, v: 0, g: o.g || YER, hal: o.tut === false ? 1 : 0, tk: o.tut === false ? 0 : 1, yuk: [], it: 0, t: 0 }, art = 0, kat = B.kat = {}, uc = [-B.L / 2, B.L / 2], pg = B.p;
    ['arka', 'takoz', 'destek', 'tahta', 'on'].forEach(function (k) { kat[k] = el('g', {}, ust); });
    B.X = function (w) { return o.x + (w + B.ox) * s; }; B.Y = function (h) { return o.y - h * s; };
    A.sekil(kat.destek, 'M' + -.3 * s + ' 0L' + -.055 * s + ' ' + -H * s + 'Q0 ' + -(H + .035) * s + ' ' + .055 * s + ' ' + -H * s + 'L' + .3 * s + ' 0Z', DESTEK, c);
    var tg = ver(kat.tahta, { 'class': 'tahta' }), govde = el('rect', { y: -KAL * s, height: KAL * s, rx: Math.min(c * 1.2, KAL * s / 3), fill: AHSAP }, tg), cent = el('path', { fill: 'none', stroke: AHSAP2, 'stroke-width': Math.max(1.4, c * .55) }, tg), serit = el('g', {}, tg), kenar = el('rect', { y: -KAL * s, height: KAL * s, rx: Math.min(c * 1.2, KAL * s / 3), fill: 'none', stroke: R.ink, 'stroke-width': c }, tg), pim = el('circle', { cy: -KAL * s / 2, r: Math.max(2.4, KAL * s * .3), fill: R.ink }, tg), hedef = el('path', { fill: 'none', stroke: R.tut, 'stroke-width': c * 1.6, 'stroke-linecap': 'round' }, tg), tak = [0, 1].map(function () { return el('g', {}, kat.takoz); });
    tak.forEach(function (g) { var w = .055 * s; A.sekil(g, 'M' + -w + ' 0V' + -H * s + 'H' + w + 'V0Z', '#D3DBE8', c); });

    /* tahtanın üstünde, x'teki yerin gerçek noktası; u: tahtanın alt yüzünden yukarı */
    B.nokta = function (x, u) { var C = Math.cos(B.a), S = Math.sin(B.a), r = x - B.p; return { x: B.p + r * C + u * S, h: H - r * S + u * C }; };
    B.sinir = function (yon) { return Math.asin(Math.min(.8, H / (B.L / 2 - yon * B.p))); };
    function ustte(y) { return y.hal === 'otur' || y.hal === 'yuru'; }
    B.moment = function () { return B.yuk.reduce(function (t, y) { return ustte(y) ? t + y.m() * (y.x - B.p) : t; }, -KALAS * B.p); };
    B.atalet = function () { return B.yuk.reduce(function (t, y) { return ustte(y) ? t + y.m() * Math.pow(y.x - B.p, 2) : t; }, KALAS * (B.L * B.L / 12 + B.p * B.p)); };
    B.cek = function (I) { return o.K === undefined ? TOP * Math.max(1, I / 150) : o.K; };
    function adim(h) {
      var i1 = B.sinir(1), i0 = -B.sinir(-1);
      if (B.hal === 0) { B.v = 0; B.a -= B.a * us(h, 7); if (Math.abs(B.a) < .004) { B.a = 0; B.tk = Math.min(1, B.tk + h * 7); } return; }
      if (B.tk > 0) { B.tk = Math.max(0, B.tk - h * 7); return; }
      var I = B.atalet(); B.v += ((B.g * (B.moment() * Math.cos(B.a) - B.cek(I) * Math.sin(B.a)) + B.it) / I - (o.son || SON) * Math.sqrt(B.g / YER) * B.v) * h; B.a += B.v * h;
      if (B.a > i1) { B.a = Math.max(i1, B.a - 1.6 * h); if (B.v > 0) B.v = B.v > .12 ? -.2 * B.v : 0; } if (B.a < i0) { B.a = Math.min(i0, B.a + 1.6 * h); if (B.v < 0) B.v = B.v < -.12 ? -.2 * B.v : 0; }
    }
    B.adim = function (dt) { art += dt; while (art > 1 / 480) { adim(1 / 480); art -= 1 / 480; } };
    B.otur = function (sn) { B.hal = 1; B.tk = 0; for (var i = 0, n = 480 * (sn || 25); i < n; i++) adim(1 / 480); B.v = 0; B.yuk.forEach(function (y) { if (y.I) y.I.sifirla(); }); };
    B.birak = function () { B.hal = 1; }; B.duzelt = function () { B.hal = 0; };
    B.dur = function () { return Math.abs(B.v) < .004 && B.tk === (B.hal ? 0 : 1) && (B.a >= B.sinir(1) - .001 || B.a <= -B.sinir(-1) + .001 || Math.abs(B.moment() * Math.cos(B.a) - B.cek(B.atalet()) * Math.sin(B.a)) < .12 * B.cek(B.atalet()) / TOP); };
    /* üstüne düşen yük tahtayı iter (yapışan çarpışma): w düşme sürati */
    B.carp = function (y, w) { if (B.hal) { var r = (y.x - B.p) * Math.cos(B.a), m = y.m(), I = B.atalet() - m * r * r; B.v = (I * B.v + m * r * w) / (I + m * r * r); } };

    /* ---- yükler. hal: otur, yuru (tahtanın üstünde yürür), bekle (yerde durur), elde, dus, don (yerine döner) ---- */
    B.ekle = function (tip, x, q) {
      q = q || {}; var k = KISI[tip], y = { tip: tip, t: k || ESYA[tip], x: x, hx: x, hal: 'otur', X: x, h: 0, n: q.n || 1, yon: 1, yg: 0, kx: 0, kh: 0, eg: 0, faz: B.yuk.length * 1.7, vh: 0, oyn: [0, 0] };
      y.m = function () { return y.kg || y.t.m * y.n; }; y.taban = k ? (k.bacak - 7) * k.boy / 120 : 0; y.ust = k ? (7 + k.govde + k.boyun + k.bas) * k.boy / 120 : y.t.boy; if (k) { y.I = Insan(kat.arka, kat.on, k, s, c); y.g = y.I.g; } else { y.g = el('g', {}, kat.on); y.yaz = esyaCiz(y.g, tip, s, c, q.o || y.n, q.dis); }
      if (q.serit) y.serit = el('rect', { y: -KAL * s, height: KAL * s, fill: R.mavi }, serit); y.yeniden = function (nn) { y.n = nn; y.g.textContent = ''; esyaCiz(y.g, tip, s, c, nn, q.dis); };
      B.yuk.push(y); return y;
    };
    B.yer = function (y) { return ustte(y) ? B.nokta(y.x, KAL) : { x: y.X, h: y.h }; };
    B.gec = function (y, hal) { var e = B.yer(y); y.hal = hal; if (hal === 'otur') y.x = y.hx; var n = B.yer(y); y.kx += e.x - n.x; y.kh += e.h - n.h; };      // durum değişince görüntü sıçramaz, fark hızla erir
    /* Oturanın ayağı yalnız kendi yanı yere inince basar; tahta kalktıkça ayak da onunla kalkar (en çok 20 santim yukarıda, sonra bacak sarkar). y.iter 1: yeri itiyor, bacağı açılır. İkinci sayı: önündekine yakınlık */
    function ayakPayi(y, yon, f) {
      var r = y.x - B.p, aci = Math.max(0, r > 0 ? B.sinir(1) - B.a : B.a + B.sinir(-1)), bos = 9, uz = 31 * f; B.yuk.forEach(function (q) { var d = (q.x - y.x) * yon; if (q !== y && q.hal === 'otur' && d > 0) bos = Math.min(bos, d - q.t.w); });
      return [Math.max(.1 * Math.min(1, aci / .06), Math.min(.2, Math.abs(r) * Math.sin(aci))) * (1 - (y.iter || 0)), A.sinir((uz - bos) / (uz * .45), 0, 1)];
    }
    function yukCiz(y, dt) {
      var u = us(dt, 15), n = B.yer(y), bin = ustte(y); y.kx -= A.sinir(y.kx * u, -7 * dt, 7 * dt); y.kh -= A.sinir(y.kh * u, -7 * dt, 7 * dt); var X = B.X(n.x + y.kx + y.oyn[0]), h = n.h + y.kh + y.oyn[1], yon = y.hal === 'yuru' ? 1 : bin ? (Math.abs(y.x - B.p) < .04 ? y.yon : y.x < B.p ? 1 : -1) : y.yon; y.yon = yon; y.yg = y.yg ? y.yg + (yon - y.yg) * us(dt, 16) : yon; y.eg += ((bin ? B.a : 0) - y.eg) * (bin && Math.abs(y.eg - B.a) < .03 ? 1 : us(dt, 16)); var z = y.yg < 0 ? Math.min(-.14, y.yg) : Math.max(.14, y.yg);
      if (y.I) {
        var f = y.t.boy / 120, kal = h + (y.hal === 'yuru' ? y.t.bacak - 1 : 7) * f, zy = kal / f, eg = Math.tan(B.a) * yon, p, sal = A.az ? 0 : Math.sin(B.t * 2.3 + y.faz) * 3, q = y.hal === 'otur' ? ayakPayi(y, yon, f) : null; y.I.ayir(y.hal === 'otur');
        p = q ? poz.otur(y.t, zy, eg, sal * (zy > y.t.bacak * .86 + 6 ? 1 : Math.min(1, q[0] / .12)), q[0] / f, q[1]) : y.hal === 'yuru' ? poz.yuru(y.t, y.adim || 0, Math.tan(B.a), y.yuruyor || 0) : y.hal === 'bekle' ? poz.ayakta(y.t) : poz.elde(y.t, sal);
        y.I.ciz(X, B.Y(kal), z, p, dt, y.hal === 'yuru' ? null : zy, y.hal === 'otur' && Math.abs(B.v * (y.x - B.p)) > .9 ? -1 : 1);
      } else ver(y.g, { transform: 'translate(' + X.toFixed(2) + ' ' + B.Y(h).toFixed(2) + ') rotate(' + (y.eg * 57.2958).toFixed(2) + ')' + (y.tip === 'kopek' ? ' scale(' + z.toFixed(3) + ' 1)' : '') });
      if (y.serit) { var r = (y.x - B.p) * s; ver(y.serit, { x: Math.min(0, r), width: Math.abs(r) }); }
    }
    B.isaret = function (x, w) { ver(hedef, { d: x === null ? '' : 'M' + (x - w) * s + ' ' + (-KAL * s - c * 1.6) + 'H' + (x + w) * s }); };
    B.ciz = function (dt) {
      dt = dt || 0; B.t += dt; pg = B.p; var u = us(dt, 14), i; for (i = 0; i < 2; i++) { var hd = (i ? 1 : -1) * B.L / 2; uc[i] = dt ? uc[i] + (hd - uc[i]) * u : hd; }
      ver(kat.destek, { transform: 'translate(' + B.X(pg).toFixed(2) + ' ' + o.y + ')' }); tg.setAttribute('transform', 'translate(' + B.X(pg).toFixed(2) + ' ' + B.Y(H).toFixed(2) + ') rotate(' + (B.a * 57.29578).toFixed(3) + ') translate(' + (-pg * s).toFixed(2) + ' 0)'); var x0 = uc[0] * s, en = (uc[1] - uc[0]) * s; ver(govde, { x: x0, width: en }); ver(kenar, { x: x0, width: en }); ver(pim, { cx: pg * s }); ver(serit, { transform: 'translate(' + pg * s + ' 0)' });
      var d = ''; for (i = Math.ceil((uc[0] + .1) / .2); i * .2 < uc[1] - .1; i++) d += 'M' + (i * .2 * s).toFixed(1) + ' ' + -KAL * s + 'v' + KAL * s * .5; ver(cent, { d: d }); if (o.cent === false) ver(cent, { d: '' });
      tak.forEach(function (g, i) { g.style.display = B.tk > .01 ? '' : 'none'; ver(g, { transform: 'translate(' + B.X((i ? 1 : -1) * (B.L / 2 - .34)).toFixed(1) + ' ' + o.y + ') scale(1 ' + B.tk.toFixed(3) + ')' }); }); B.yuk.forEach(function (y) { yukCiz(y, dt); });
    };
    B.kaydir = function (i, d) { uc[i] += d; };
    return B;
  }
  function yer(ust, x, y, w, h, c, ay) { var g = el('g', {}, ust); el('rect', { x: x, y: y, width: w, height: h, fill: ay ? '#D4D4DA' : R.zemin }, g); A.cizgi(g, 'M' + x + ' ' + y + 'H' + (x + w), c); return g; }
  function dunya(ust, x, y, r) { el('circle', { cx: x, cy: y, r: r, fill: '#8FB8EC', stroke: R.ink, 'stroke-width': 3 }, ust); el('path', { d: 'M-14-6Q-6-16 4-12 8-4 0 0-10 4-14-6ZM4 8Q12 2 14 8 10 16 4 8Z', transform: 'translate(' + x + ' ' + y + ') scale(' + r / 21 + ')', fill: '#8CCB9B' }, ust); }

  /* ---- 1. Kapak ve 11. Kapanış: aşağıdaki, yerde biraz dinlenip ayaklarıyla iter; tahta yine onun yanına iner. guc artı ise baba iter, eksi ise çocuk ---- */
  function manzara(kok, yatay, dik, xb, xc, guc) {
    var svg = resim(kok), Q, B, iten, bek, it;
    return {
      boy: function () { var V = A.tuval(svg, yatay.boy, dik.boy), a, b; Q = V.dik ? dik : yatay; yer(svg, -900, Q.y, V.w + 1800, V.h * 2, 5); B = Tahta(svg, { s: Q.s, x: Q.x, y: Q.y, c: V.dik ? 3.4 : 4.6, tut: false }); a = B.ekle('baba', xb); b = B.ekle('kucuk', xc); iten = guc > 0 ? a : b; B.otur(); B.ciz(); bek = .8; it = 9; },
      kare: function (dt) {
        dt *= .8; if (!A.az) { it += dt; if (it > .4 && (guc > 0 ? B.a <= -B.sinir(-1) + .002 : B.a >= B.sinir(1) - .002) && Math.abs(B.v) < .02) { bek += dt; if (bek > 2.4) bek = it = 0; } B.it = it < .34 ? guc * Math.sin(Math.PI * it / .34) : 0; iten.iter = (iten.iter || 0) + ((it < .5 ? 1 : 0) - (iten.iter || 0)) * us(dt, it < .5 ? 30 : 5); }
        B.adim(dt); B.ciz(dt);
      }
    };
  }
  A.sahne('kapak', function (kok) { return manzara(kok, { boy: [1366, 470], x: 905, y: 372, s: 165 }, { boy: [480, 400], x: 240, y: 262, s: 106 }, -1.7, 1.75, 2150); });
  A.sahne('kapanis', function (kok) { return manzara(kok, { boy: [1366, 420], x: 760, y: 322, s: 150 }, { boy: [480, 330], x: 240, y: 222, s: 106 }, -.5, 1.85, -620); });

  /* ---- 2. Tahmin: Baba 0,6 metrede oturur, çocuk ortadan uca yürür; baba kalkınca sallanan uçta durur.
     Yol kısa, tahminler hep uca yığılır: Aynı yere de işaret konur, numaralar yana, çoksa iki sıraya açılır, işaret yalnız numarasına dokununca kalkar ---- */
  A.sahne('isinma', function (kok) {
    var svg = resim(kok), Q, B, cocuk, g, git = 0, SONU = 1.88, bitti = true, M = [], R0 = function () { return Q.dik ? 17 : 23; };
    svg.addEventListener('pointerdown', function (e) { if (A.k) return; var p = A.nokta(svg, e); for (var i = 0; i < M.length; i++) if (Math.hypot(M[i][0] - p.x, M[i][1] - p.y) < R0() + 4) { T.isaret.splice(i, 1); T.ciz(); e.stopImmediatePropagation(); return; } }, true);
    var T = A.tahmin(svg, { bas: .5, son: 1.96, uzak: 130, yak: -1, yer: function (k) { var n = B.nokta(k, 0); return { x: B.X(n.x), y: B.Y(n.h) + (Q.dik ? 6 : 8) }; } }), yalin = T.ciz;
    function yeri(k) { var n = B.nokta(k, 0); return [B.X(n.x), B.Y(n.h) + (Q.dik ? 6 : 8)]; }
    T.ciz = function (ust) {
      yalin(ust); M = []; if (!T.isaret.length) return; var r = R0(), iki = T.isaret.length > 5, ara = (2 * r + 7) / Q.s / (iki ? 2 : 1), sol = .46, sag = (Q.en - r - 8 - Q.x) / Q.s, G = Array.prototype.slice.call(g.childNodes), alt = el('g', {}), n, i, f;
      var L = T.isaret.map(function (q, i) { return { i: i, no: q.no, k: q.k, x: q.k }; }).sort(function (a, b) { return a.k - b.k || a.no - b.no; }); g.insertBefore(alt, g.firstChild);
      for (n = 0; n < 60; n++) for (i = 0; i < L.length; i++) { if (i && (f = ara - (L[i].x - L[i - 1].x)) > 0) { L[i].x += f / 2; L[i - 1].x -= f / 2; } L[i].x = A.sinir(L[i].x, sol, sag); }
      L.forEach(function (q, j) { var p = yeri(q.k), m = yeri(q.x), t = G[q.i], c = t.childNodes, x = m[0] - p[0], y = m[1] - p[1] + r * 1.9 + (iki && j % 2 ? 2 * r : 0); M[q.i] = [p[0] + x, p[1] + y]; ver(c[1], { cx: x, cy: y }); ver(c[2], { x: x, y: y + r * .42 }); ver(A.cizgi(alt, 'M0 6L' + x.toFixed(1) + ' ' + y.toFixed(1), Q.dik ? 2.6 : 3.6), { transform: t.getAttribute('transform') }); ver(c[0], { d: 'M0-12V8', transform: t.getAttribute('transform') }); alt.appendChild(c[0]); });
    };
    function bas() { B.p = 0; cocuk.x = .45; cocuk.yuruyor = 0; cocuk.adim = 0; B.otur(6); git = 0; bitti = true; }
    return {
      boy: function () { if (ayni(Q)) return; var N = A.tuval(svg, [1240, 372], [480, 330]); Q = N.dik ? { x: 240, y: 250, s: 108 } : { x: 620, y: 312, s: 148 }; Q.dik = N.dik; Q.en = N.w; yer(svg, -44, Q.y, N.w + 88, N.h - Q.y, 5); B = Tahta(svg, { s: Q.s, x: Q.x, y: Q.y, c: N.dik ? 3.2 : 4.4, tut: false, K: 4, son: 1.1 }); B.ekle('baba', -.6); cocuk = B.ekle('kucuk', .45); cocuk.hal = 'yuru'; g = el('g', {}, svg); bas(); B.ciz(); },
      git: function (k, canli) { bas(); if (k) { if (canli) { git = 1; bitti = false; A.beklet(); } else { cocuk.x = SONU; B.otur(); } } T.ciz(g); B.ciz(); },
      kare: function (dt) {
        var h = A.sinir((SONU - cocuk.x) / .12, 0, 1); if (git && cocuk.x < SONU - .002) { cocuk.x = Math.min(SONU, cocuk.x + .42 * dt * Math.max(.12, h)); cocuk.adim += dt * 5.6; } cocuk.yuruyor += ((git ? h : 0) - cocuk.yuruyor) * us(dt, 9);
        B.adim(dt); B.ciz(dt); if (T.isaret.length) T.ciz(); if (!bitti && cocuk.x > SONU - .01 && B.dur()) { bitti = true; A.goster(); }
      }
    };
  });

  /* ---- 3. Kapı: Devam'dan sonra çocuk iter, kapı menteşenin çevresinde döner ---- */
  A.sahne('kapi', function (kok) {
    var svg = resim(kok), V, kapi, kisi, t = 0, ac = 0, hedef = 0, X0, Y0, W = 200, HH = 372, hal;
    function P(u, v) { var a = ac * 1.05, z = u * W * Math.sin(a), q = 1 / (1 + z / 760), vx = X0 + W * .5, vy = Y0 - 190; return [vx + (X0 + u * W * Math.cos(a) - vx) * q, vy + (Y0 - v * HH - vy) * q]; }
    function D(L) { return 'M' + L.map(function (p) { var q = P(p[0], p[1]); return n1(q[0]) + ' ' + n1(q[1]); }).join('L') + 'Z'; } function dort(a, b, c, d) { return D([[a, b], [c, b], [c, d], [a, d]]); }
    function ciz(dt) {
      kapi.textContent = ''; A.sekil(kapi, dort(0, 0, 1, 1), '#C9824E', 5); A.sekil(kapi, dort(.17, .1, .83, .42), '#DDA06C', 4); A.sekil(kapi, dort(.17, .56, .83, .92), '#DDA06C', 4); [.15, .85].forEach(function (v) { A.sekil(kapi, dort(-.05, v - .035, .1, v + .035), '#D3DBE8', 4); });
      var q = P(.9, .49), j = P(.7, .49); A.cizgi(kapi, 'M' + q[0] + ' ' + q[1] + 'L' + j[0] + ' ' + j[1], 17); A.cizgi(kapi, 'M' + q[0] + ' ' + q[1] + 'L' + j[0] + ' ' + j[1], 8, '#FFC93C'); el('circle', { cx: q[0], cy: q[1], r: 13, fill: '#FFC93C', stroke: R.ink, 'stroke-width': 5 }, kapi); if (A.k) [.15, .85].forEach(function (v) { var m = P(0, v); el('circle', { cx: m[0], cy: m[1], r: 27, fill: 'none', stroke: R.ink, 'stroke-width': 5, 'stroke-dasharray': '11 8' }, kapi); });
      var k = kisi.k, x = X0 + W + 88 - (X0 + W * .9 - q[0]) * .8; kisi.ciz(x, Y0 - 53 * k, -1, [-14, 53, 12, 53, 20, 2, (x - q[0] - 21) / k, (q[1] - Y0) / k + 54, .08 + ac * .08, 0], dt, 53, 1);
    }
    return {
      boy: function () {
        if (ayni(V)) return; V = A.tuval(svg, [1240, 440], [480, 440]); X0 = V.dik ? 120 : 480; Y0 = 412; yer(svg, V.dik ? 0 : 260, Y0, V.dik ? 480 : 720, 26, 5); el('rect', { x: X0, y: Y0 - HH, width: W, height: HH, fill: '#C6D6EA' }, svg); el('path', { d: 'M' + X0 + ' ' + Y0 + 'l46-40h' + (W - 92) + 'l46 40Z', fill: '#AFC2DC' }, svg);
        kapi = el('g', {}, svg); [[27, R.ink, 2], [17, '#F1E2C6', -3]].forEach(function (q) { A.cizgi(svg, 'M' + (X0 - 11) + ' ' + (Y0 + q[2]) + 'V' + (Y0 - HH - 11) + 'H' + (X0 + W + 11) + 'V' + (Y0 + q[2]), q[0], q[1]).setAttribute('stroke-linecap', 'butt'); }); svg.appendChild(kapi);
        A.yazi(svg, X0 - 46, Y0 - HH * .85 + 10, 'menteşe', { yer: 'end', b: V.dik ? 21 : 34, k: 600 }); kisi = Insan(svg, svg, KISI.abla, 206, 5); kisi.ayir(false); ac = hedef; ciz(9);
      },
      git: function (k, canli) { hedef = k ? 1 : 0; if (!canli || !k) ac = hedef; kisi.sifirla(); ciz(9); }, kare: function (dt) { if (Math.abs(ac - hedef) > .001) { ac = Math.min(hedef, ac + dt * .55 * Math.max(.1, Math.sin(Math.PI * A.sinir(ac * .92 + .06, 0, 1)))); ciz(dt); } }
    };
  });

  /* ---- 4 ve 5. İki yükü elle kaydırma. Tutulan şey 0,1 metrelik adımlara oturur ---- */
  function ikili(kok, o) {
    var svg = resim(kok), V, B, L = [], elle = false;      // elle: çocuk kaydırıyor; o zaman yerler ve kutu sayıları ekran ölçüsü değişince de, Geri ile dönünce de durur
    function koy(y, x) { var i = L.indexOf(y), s = i ? 1 : -1; y.hx = s * A.sinir(Math.round(x * s * 10) / 10, .3, 1.8); }
    function tutamak(y) {
      var i = L.indexOf(y), dx = 0, p = { ad: i ? 'Sağdaki yük' : 'Soldaki yük', al: function (x) { dx = x ? y.x - (x - B.X(0)) / V.s : 0; }, cek: function (x) { koy(y, (x - B.X(0)) / V.s + dx); }, tus: function (d) { koy(y, y.hx + d * .1); } }, g = y.tut = el('g', {}, svg);
      el('circle', { r: 32, fill: 'transparent' }, g); el('circle', { r: V.dik ? 15 : 18, fill: R.tut, stroke: R.ink, 'stroke-width': 4 }, g); A.cizgi(g, 'M-7 0H7M-3-4-8 0-3 4M3-4 8 0 3 4', 2.6); A.tut(svg, g, p); y.g.setAttribute('pointer-events', elle ? 'auto' : 'none'); var a = y.g; A.tut(svg, a, p); ['role', 'tabindex', 'aria-label', 'aria-valuemin', 'aria-valuemax', 'aria-valuenow'].forEach(function (k) { a.removeAttribute(k); });
    }
    function ciz(dt) { B.ciz(dt); L.forEach(function (y) { ver(y.tut, { transform: 'translate(' + B.X(B.nokta(y.x, 0).x).toFixed(1) + ' ' + (V.y + (V.dik ? 28 : 32)) + ')' }); y.tut.style.display = elle ? '' : 'none'; y.g.setAttribute('pointer-events', elle ? 'auto' : 'none'); if (y.dug) y.dug.g.style.visibility = elle ? '' : 'hidden'; }); }
    function bas() { L.forEach(function (y, i) { y.x = y.hx = o.x[i]; if (o.n) { y.yeniden(o.n[i]); y.dug.yaz(y.n + ' kutu'); } }); B.a = B.v = 0; B.hal = 0; B.tk = 1; }
    return {
      boy: function () {
        if (ayni(V)) return; var eski = elle ? L.map(function (y) { return [y.hx, y.n]; }) : null; V = A.tuval(svg, [1240, o.boy], [480, o.boyDik]); V.s = V.dik ? 108 : o.s; V.y = V.dik ? o.boyDik - (o.n ? 118 : 60) : o.boy - 66; yer(svg, -44, V.y, V.w + 88, V.h - V.y, 5); B = Tahta(svg, { s: V.s, x: V.w / 2, y: V.y, c: V.dik ? 3.2 : 4.4 }); L = o.x.map(function (x, i) { return B.ekle(o.tip, x, { serit: 1, n: o.n && o.n[i], dis: i ? 1 : -1 }); });
        L.forEach(function (y, i) { tutamak(y); if (o.n) { var b = V.dik ? 24 : 30; y.dug = A.dugme(svg, V.dik ? (i ? 350 : 130) : (i ? 1090 : 150), V.dik ? V.y + 84 : V.y - 66, '1 kutu', function () { y.yeniden(y.n % 3 + 1); y.dug.yaz(y.n + ' kutu'); }, { b: b, w: b * 5 }); } }); bas(); if (eski) { L.forEach(function (y, i) { y.x = y.hx = eski[i][0]; if (o.n) { y.yeniden(eski[i][1]); y.dug.yaz(y.n + ' kutu'); } }); B.otur(); } ciz();
      },
      git: function (k, canli) { var e = k > 1; if (e && elle) { ciz(); return; } if (k === 0 || !canli) bas(); elle = e; if (k) { if (canli) B.birak(); else B.otur(); } ciz(); },
      kare: function (dt) { L.forEach(function (y) { y.x += A.sinir((y.hx - y.x) * us(dt, 18), -2.4 * dt, 2.4 * dt); if (Math.abs(y.hx - y.x) < .0008) y.x = y.hx; }); B.adim(dt); ciz(dt); }
    };
  }
  A.sahne('uzaklik', function (kok) { return ikili(kok, { tip: 'kucuk', x: [-.9, 1.6], boy: 372, boyDik: 330, s: 146 }); });
  A.sahne('agirlik', function (kok) { return ikili(kok, { tip: 'sandik', x: [-.8, .8], n: [2, 1], boy: 372, boyDik: 390, s: 146 }); });

  /* ---- 6. Uzaklık çarpı ağırlık bir dikdörtgendir; çocuk uzaklaştıkça onunki uzar. Bir göz: 0,6 metre çarpı bir çocuk ağırlığı ---- */
  A.sahne('etki', function (kok) {
    var svg = resim(kok), V, B, baba, cocuk, dik, git = 0, H2 = A.$$('h2', kok), US = A.$$('.ustsoz', kok);
    /* asıl soru ve özet cümlesi tahta düzelince açılır; beklemeden Devam'a basan önce onu açar */
    function bekle(L) { L[0].hidden = false; L[1].hidden = true; A.bekler = function () { A.bekler = null; L[0].hidden = true; L[1].hidden = false; }; }
    function kutucuk(x, m) {
      var y0 = V.y + (V.dik ? 30 : 34), h = m / 25 * V.b, a = B.X(0) + (x < 0 ? -1 : 1) * (V.dik ? 6 : 9), w = Math.abs(x) * V.s, x0 = x < 0 ? a - w : a, g = el('g', {}, dik), d = '', i; el('rect', { x: x0, y: y0, width: w, height: h, fill: MOR }, g);
      for (i = 1; i < m / 25; i++) d += 'M' + x0 + ' ' + (y0 + i * V.b) + 'h' + w; for (i = 1; i * .6 < Math.abs(x) - .02; i++) d += 'M' + (a + (x < 0 ? -1 : 1) * i * .6 * V.s) + ' ' + y0 + 'v' + h; A.cizgi(g, d, 2.5, '#7F63BD'); var k = V.dik ? 7 : 10; el('rect', { x: x0, y: y0, width: w, height: h, fill: 'none', stroke: R.ink, 'stroke-width': 4 }, g);
      A.cizgi(g, 'M' + x0 + ' ' + (y0 - k) + 'h' + w, k, R.mavi); A.cizgi(g, 'M' + (x < 0 ? x0 - k : x0 + w + k) + ' ' + y0 + 'v' + h, k, R.kirmizi);
    }
    function ciz(dt) { B.ciz(dt); dik.textContent = ''; kutucuk(baba.x, 75); kutucuk(cocuk.x, 25); }
    function bas() { cocuk.x = .6; git = 0; B.otur(6); }
    function duzMu() { return cocuk.x >= 1.8 && Math.abs(B.a) < .01 && Math.abs(B.v) < .03; }
    return {
      boy: function () { if (ayni(V)) return; V = A.tuval(svg, [1240, 452], [480, 430]); V.s = V.dik ? 108 : 150; V.y = V.dik ? 236 : 288; V.b = V.dik ? 38 : 40; A.cizgi(svg, 'M-44 ' + V.y + 'H' + (V.w + 44), 5); dik = el('g', {}, svg); B = Tahta(svg, { s: V.s, x: V.w / 2, y: V.y, c: V.dik ? 3.2 : 4.4, tut: false, K: 45, son: 3 }); baba = B.ekle('baba', -.6, { serit: 1 }); cocuk = B.ekle('kucuk', .6, { serit: 1 }); bas(); ciz(); },
      git: function (k, canli) { if (k === 0) bas(); else if (canli && k === 1) { bas(); git = 1; bekle(H2); } else if (!canli) { cocuk.x = 1.8; git = 0; B.a = B.v = 0; } else if (!duzMu()) { git = 3; bekle(US); } ciz(); },
      kare: function (dt) { if (git && cocuk.x < 1.8) cocuk.x = Math.min(1.8, cocuk.x + dt * .36 * git); B.adim(dt); ciz(dt); if (A.bekler && duzMu()) A.goster(); }
    };
  });

  /* ---- 7. Dünya ve Ay: aynı kişiler, aynı yerler. İkisi de yere değince bir süre sonra yeniden ---- */
  A.sahne('ay', function (kok) {
    var svg = resim(kok), V, L = [], bek = 0, indi = false;      // indi: Ay'daki de bir kez yere değdi, özet cümlesi açılabilir
    function bas() { L.forEach(function (B) { B.a = B.v = 0; B.hal = 0; B.tk = 1; }); bek = 0; indi = false; }
    return {
      boy: function () {
        if (ayni(V)) return; V = A.tuval(svg, [1240, 420], [480, 440]); L = []; [0, 1].forEach(function (n) {
          var w = V.dik ? 480 : 608, h = V.dik ? 212 : 420, x0 = V.dik ? 0 : n * 632, y0 = V.dik ? n * 228 : 0, kes = 'ay' + n; el('rect', { x: x0, y: y0, width: w, height: h, rx: 14 }, el('clipPath', { id: kes }, svg)); var ic = el('g', { 'clip-path': 'url(#' + kes + ')' }, svg); el('rect', { x: x0, y: y0, width: w, height: h, fill: n ? '#56689B' : '#F7F9FC' }, ic);
          if (n) { [[120, 210], [150, 96], [260, 34], [338, 118], [420, 46], [90, 170], [546, 128], [36, 250], [560, 250]].forEach(function (q) { if (q[1] < h - 60) el('circle', { cx: x0 + q[0] * w / 608, cy: y0 + q[1], r: 2.6, fill: '#fff', opacity: .7 }, ic); }); dunya(ic, x0 + w * .5, y0 + (V.dik ? 28 : 44), V.dik ? 17 : 26); }
          var y = y0 + h - (V.dik ? 26 : 52), s = V.dik ? 84 : 134; el('rect', { x: x0, y: y, width: w, height: 80, fill: n ? '#C9CAD3' : R.zemin }, ic); A.cizgi(ic, 'M' + x0 + ' ' + y + 'H' + (x0 + w), V.dik ? 4 : 5); if (n) [[.12, .4], [.3, .7], [.72, .45], [.9, .7]].forEach(function (q) { el('ellipse', { cx: x0 + q[0] * w, cy: y + (V.dik ? 26 : 52) * q[1], rx: V.dik ? 12 : 20, ry: V.dik ? 3 : 5, fill: '#AEB0BD' }, ic); });
          var B = Tahta(ic, { s: s, x: x0 + w / 2, y: y, c: V.dik ? 2.8 : 4.2, g: n ? AYG : YER }); B.ekle('baba', -.8); B.ekle('kucuk', 1.6); L.push(B); A.yazi(ic, x0 + 18, y0 + (V.dik ? 28 : 42), n ? 'Ay' : 'Dünya', { yer: 'start', b: V.dik ? 22 : 30, k: 700, renk: n ? '#fff' : R.ink });
        }); bas(); L.forEach(function (B) { B.ciz(); });
      },
      git: function (k, canli) { if (k < 2 || !canli) bas(); if (k) L.forEach(function (B) { if (canli) B.birak(); else B.otur(); }); if (k === 2 && canli && !indi) A.beklet(); L.forEach(function (B) { B.ciz(); }); },
      kare: function (dt) { L.forEach(function (B) { B.adim(dt); B.ciz(dt); }); if (!A.k) return; if (L[1].hal && L[1].dur()) { indi = true; A.goster(); } if (L[0].hal && L[1].dur()) { bek += dt; if (bek > 2.2) L.forEach(function (B) { B.duzelt(); }); } else if (!L[0].hal && L[1].tk === 1 && L[0].tk === 1) { bek += dt; if (bek > 3) { bek = 0; L.forEach(function (B) { B.birak(); }); } } }
    };
  });

  /* ---- 8 ve 10. Kendi dengeni kur. Yerler tahtanın ortasından metredir; -2,5 "yerde bekliyor" demektir. Alan her ekranda 8,5 metre enindedir.
     Bırakılana kadar iki takoz tahtayı düz tutar; bırakılınca tahta canlıdır, yükler ve destek sallanırken de tutulur. Görevde takoz yoktur ---- */
  var SIRA = ['baba', 'abla', 'kucuk', 'kopek', 'kutu', 'kaya'], YOK = -2.5, BOY = [3, 4, 4.8], KUTU = [50, 37.5, 62.5], EV = [-3.95, -3.42, 2.88, -2.86, 3.5, 0], EVG = [0, -3.55, 3.15, -2.86, 3.8, 0], KEN = [.16, .15, .14, .18, .22, .3], TEPE = 2.42;     // TEPE: En yüksekte duran kişinin başı 2,3 metreye varır
  A.deneme({
    ad: 'Tahterevalli', bas: 'Bırak', dur: 'Tut',
    sorular: ['Kendi dengeni kur. Kurcala, bak ne oluyor.', 'Üç kişiyle denge kur. Kaç yol bulursun?', 'Desteği ortadan al. Yine düz durur mu?', 'Gizli kutu kimin kadar ağır?', 'Arkadaşına kur: Hangi yan iner?'],
    kur: { yer: [-.9, YOK, 1.6, YOK, YOK, YOK], p: 0, boy: 1, kutu: 0, ay: 0 },
    kod: [['yer', YOK, 2.3, .1, 6], ['p', -1.2, 1.2, .1], ['boy', 0, 2, 1], ['kutu', 0, 2, 1], ['ay', 0, 1, 1]],
    ayar: [{ ad: 'Gizli kutu', k: 'kutu', sec: ['A', 'B', 'C'] }, { ad: 'Tahta', k: 'boy', sec: ['kısa', 'orta', 'uzun'] }, { ad: 'Ay', k: 'ay' }],
    kipirda: function (T) { return function (k) { T.sahne.oynat(k); }; },
    sahne: function (T, o) {
      var D = T.D, G, svg, B, Y = [], kat, S = T.sahne = {}, gorev = o.bas === null, devam = false, eskiBoy = D.boy, soylendi = true, dur = 0, suruk = 0, ev = gorev ? EVG : EV;
      function yok(i) { return D.yer[i] < YOK + .05; } function pEn(L) { return Math.round((L / 2 - 1.2) * 10) / 10; } function L() { return BOY[D.boy]; } function gizli(i) { return gorev ? i === 0 : i === 5; }
      function w(i) { return (KISI[SIRA[i]] || ESYA[SIRA[i]]).w; } function kaymaz(i) { return i === 5; }
      function bosMu(i, x, yer, L) { return Math.abs(x) <= L / 2 - KEN[i] + 1e-6 && yer.every(function (v, j) { return j === i || v < YOK + .05 || Math.abs(v - x) >= w(i) + w(j) - 1e-6; }); }
      function yakin(i, x) { var en = null, u = 1e9; for (var n = -23; n <= 23; n++) { var q = n / 10, d = Math.abs(q - x); if (d < u - 1e-9 && bosMu(i, q, D.yer, L())) { u = d; en = q; } } return en; }
      S.denetle = function (Y) { var L = BOY[Y.boy]; if (Math.abs(Y.p) > pEn(L) + 1e-6 || Y.yer[gorev ? 0 : 5] > YOK + .05 || (gorev && Math.abs(Y.yer[5] + L / 2 - .3) > 1e-6)) return false; return Y.yer.every(function (v, i) { return v < YOK + .05 || bosMu(i, v, Y.yer, L); }); };

      /* D ile sahneyi eşler: yeri olan oturur, olmayan yerine döner */
      function esle(hemen) {
        if (!B) return; B.L = L(); B.p2 = D.p; B.g = D.ay ? AYG : YER; if (hemen) B.p = D.p; B.ox = gorev ? B.L / 2 - 2 : 0;
        Y.forEach(function (y, i) { if (y.suruk) return; y.hx = yok(i) ? null : D.yer[i]; if (y.hx === null) { if (hemen) { y.hal = 'bekle'; y.X = ev[i] - B.ox; y.h = y.taban; y.yon = ev[i] < 0 ? 1 : -1; } else if (y.hal !== 'bekle' && y.hal !== 'don') B.gec(y, 'don'); } else if (hemen) { y.x = y.hx; y.hal = 'otur'; } else if (y.hal !== 'otur' && y.hal !== 'dus' && y.hal !== 'asar') B.gec(y, 'otur'); }); Y[4].kg = KUTU[D.kutu]; Y[4].yaz.textContent = 'ABC'[D.kutu];
      }
      S.degis = function (k) {
        devam = k !== '' && T.gidiyor; if (k === 'ay' || k === '') yerCiz();
        if (k === 'boy') {
          var e = BOY[eskiBoy], y = L(), f = gorev ? Math.round((y - e) * 5) / 10 : 0; if (f) { D.yer = D.yer.map(function (v) { return v < YOK + .05 ? v : v - f; }); D.p -= f; if (B) { B.p -= f; Y.forEach(function (q) { q.x -= f; q.X -= f; }); B.kaydir(0, -f); B.kaydir(1, -f); } }       // görevde sol uç, kaya ve destek yerinde kalır; tahta sağa uzar
          T.koy('p', A.sinir(D.p, -pEn(y), pEn(y))); D.yer.map(function (v, i) { return [i, v]; }).filter(function (q) { return q[1] > YOK + .05; }).sort(function (a, b) { return (kaymaz(b[0]) - kaymaz(a[0])) || Math.abs(b[1]) - Math.abs(a[1]); }).forEach(function (q) { if (kaymaz(q[0])) { T.koy('yer', -(y / 2 - .3), q[0]); return; } if (bosMu(q[0], q[1], D.yer, y)) return; var n = yakin(q[0], q[1]); T.koy('yer', n === null ? YOK : n, q[0]); });
        }
        eskiBoy = D.boy; esle(k === ''); if (gorev && k === '' && B) B.otur();
      };

      function yerCiz() { if (!kat) return; kat.yer.textContent = ''; yer(kat.yer, -10, G.y, G.en + 20, G.h, G.kalin, D.ay); kat.gok.textContent = ''; if (D.ay) { var r = A.sinir(G.s * .17, 13, 26); dunya(kat.gok, B.X(gorev ? -.5 : 0) + G.s * (gorev ? 0 : 0), r + 5, r); } }
      S.boy = function (g, s) {
        G = g; svg = s; kat = {}; var bant = G.r * 2 + (G.ince ? 12 : 18); G.s = Math.min((G.h - bant) / TEPE, G.en / 8.5); G.y = G.h - bant; if (G.y > TEPE * G.s + 60) G.y = TEPE * G.s + (G.y - TEPE * G.s) * .6; ['gok', 'yer', 'ip', 'ana'].forEach(function (k) { kat[k] = el('g', {}, svg); }); G.c = A.sinir(G.s * .029, 2.3, 4.6);
        B = Tahta(kat.ana, { s: G.s, x: G.en / 2, y: G.y, c: G.c, L: L(), p: D.p, g: D.ay ? AYG : YER, tut: gorev ? false : undefined }); Y = SIRA.map(function (ad, i) { var y = B.ekle(ad, 0, { o: 'A' }); y.faz = i * 1.9; if (gizli(i)) { y.g.style.display = 'none'; if (y.I) y.I.ayir(false); } return y; }); B.p2 = D.p;
        Y.forEach(function (y, i) { y.g.setAttribute('class', 'yuk'); if (!gizli(i) && !kaymaz(i)) tutulur(y, i); }); kat.duz = el('path', { fill: 'none', stroke: '#A9B6CC', 'stroke-width': G.c, 'stroke-linecap': 'round' }, kat.ip);
        kat.destek = T.tutamak(svg, { yon: 'yatay', ad: 'Destek', canli: true, cek: function (x) { kaydir((x - G.en / 2) / G.s - B.ox); }, tus: function (d) { kaydir(D.p + d * .1); } }); yerCiz(); esle(true);
      };
      function kaydir(p) { var n = pEn(L()); if (T.koy('p', A.sinir(p, -n, n))) { B.p2 = D.p; soylendi = false; } }

      /* ---- bir yükü tutmak: Tahtanın üstünde kayar, yukarı çekilince elde kalır, bırakılınca düşer. Başkasının içinden geçmez, üstünden aşar ---- */
      function ustu(y, x) { var h = y.taban, i = Y.indexOf(y), a = Math.abs(x) <= B.L / 2 + .1; if (a) h = B.nokta(A.sinir(x, -B.L / 2, B.L / 2), KAL).h; Y.forEach(function (q, j) { if (j !== i && !gizli(j) && q.hal === 'otur' && Math.abs(q.x - x) < w(i) + w(j) - .03) h = Math.max(h, B.nokta(q.x, KAL).h + q.ust + .04); }); return h; }
      function koy(y, i, v) { T.koy('yer', v === null ? YOK : v, i); y.hx = v; soylendi = false; }
      function tutulur(y, i) {
        var dx = 0, dh = 0; function yeri(x, py) { return { x: (x - G.en / 2) / G.s - B.ox, h: (G.y - py) / G.s }; }
        y.g.addEventListener('pointerdown', function (e) { if (y.parmak === undefined) y.parmak = e.pointerId; }); ['pointerup', 'pointercancel'].forEach(function (k) { y.g.addEventListener(k, function (e) { if (e.pointerId === y.parmak) y.parmak = undefined; }); });
        y.g.addEventListener('lostpointercapture', function (e) { if (e.pointerId === y.parmak) y.g.dispatchEvent(new PointerEvent('pointercancel', { pointerId: e.pointerId })); });      // parmağını başka yolla kaybeden yük de bırakılmış sayılır
        T.tut(y.g, {
          ad: y.t.ad, canli: true,
          al: function (x, py) { y.suruk = true; suruk = i; oneAl(y); if (!x && !py) return; var q = yeri(x, py), n = B.yer(y); dx = n.x - q.x; dh = n.h - q.h; if (y.hal !== 'otur') { B.gec(y, 'elde'); y.X = n.x; y.h = n.h; y.ex = n.x; y.eh = n.h; } },
          cek: function (x, py) { var q = yeri(x, py); y.ex = q.x + dx; y.eh = q.h + dh; tasi(y, i); },
          koy: function () { if (!y.suruk) return; y.suruk = false; B.isaret(null); if (y.hal === 'otur') return; var v = Math.abs(y.X) <= B.L / 2 + .12 && Math.abs(y.ex) <= B.L / 2 + .3 ? yakin(i, y.X) : null; koy(y, i, v); y.vh = 0; if (v === null) y.hal = 'don'; else y.hal = 'dus'; },
          tus: function (d) { y.suruk = false; var v; if (yok(i)) v = yakin(i, d > 0 ? -B.L / 2 : B.L / 2); else for (v = Math.round((D.yer[i] + d * .1) * 10) / 10; Math.abs(v) < 2.4 && !bosMu(i, v, D.yer, B.L);) v = Math.round((v + d * .1) * 10) / 10; if (v !== null && Math.abs(v) > 2.35) v = null; koy(y, i, v); var h = v === null ? 'don' : 'asar', n = B.yer(y); if (y.hal !== h && !(y.hal === 'otur' && v !== null)) { y.X = n.x; y.h = n.h; y.hal = h; } }
        });
      }
      /* tutulan yük öne gelir. Parmak altındaki öğenin yeri değiştirilmez: Yeri değişen öğe parmağını kaybeder, havada kalır (iki kişi aynı anda tutabilir) */
      function oneAl(y) { var on = B.kat.on, ilk = Y.filter(function (q) { return q === y || q.parmak !== undefined; }).map(function (q) { return q.g; }).sort(function (a, b) { return a.compareDocumentPosition(b) & 4 ? -1 : 1; })[0]; Y.forEach(function (q) { if (q !== y && q.parmak === undefined) on.insertBefore(q.g, ilk); }); }
      function tasi(y, i) {
        var ic = Math.abs(y.ex) <= B.L / 2 + .16, v = ic ? yakin(i, y.ex) : null, yz = ic ? B.nokta(A.sinir(y.ex, -B.L / 2, B.L / 2), KAL).h : 0;
        if (y.hal === 'otur') {
          var asar = v !== null && Y.some(function (q, j) { return j !== i && q.hal === 'otur' && (q.x - y.x) * (q.x - v) < 0; });
          if (v === null || asar || y.eh > yz + .34) { var n = B.yer(y); y.hal = 'elde'; y.X = n.x; y.h = n.h; D.yer[i] = YOK; y.hx = null; soylendi = false; } else if (Math.abs(v - y.ex) < .3 || Math.abs(v) > B.L / 2 - .4) koy(y, i, v);
        } else if (y.hal === 'elde' && v !== null && Math.abs(v - y.ex) < .13 && (y.eh < yz + .1 || y.eh < y.taban + .06)) { koy(y, i, v); B.gec(y, 'otur'); B.carp(y, 0); B.isaret(null); }
        if (y.hal === 'elde') B.isaret(v === null || y.eh < 0 ? null : v, w(i));
      }

      S.hazir = function () { if (devam) { devam = false; A.sonra(0, T.basla); return; } if (gorev) { if (!suruk) B.otur(); } else { B.duzelt(); soylendi = true; } B.ciz(); };
      S.basla = function () { B.birak(); soylendi = false; dur = 0; };
      S.oynat = function (k) { var a = Y[2], b = Y[gorev ? 1 : 4]; a.oyn[0] = -k * .5; b.oyn[1] = k * .3; };
      S.ciz = function () { B.ciz(); yanlar(); };
      function yanlar() { kat.destek.yer(B.X(B.p), G.y + G.r + (G.ince ? 7 : 10)); var d = ''; [-1, 1].forEach(function (k) { var x = B.X(k * (B.L / 2 + .07)), h = B.Y(H + KAL / 2); d += 'M' + x.toFixed(1) + ' ' + h.toFixed(1) + 'h' + k * .1 * G.s; }); ver(kat.duz, { d: d }); }
      S.kare = function (dt) {
        var u = us(dt, 16), g = B.g; B.p += A.sinir((B.p2 - B.p) * u, -2.5 * dt, 2.5 * dt); if (Math.abs(B.p2 - B.p) < .0008) B.p = B.p2; suruk = 0;
        Y.forEach(function (y, i) {
          if (y.suruk) suruk = 1;
          if (y.hal === 'otur' && Y.some(function (q) { return q !== y && q.hal === 'otur' && (q.x - y.x) * (q.x - y.hx) < 0; })) { var n0 = B.yer(y); y.X = n0.x; y.h = n0.h; y.hal = 'asar'; }      // komşusunun içinden geçmez, üstünden aşar
          if (y.hal === 'otur') { y.x += A.sinir((y.hx - y.x) * us(dt, 20), -5 * dt, 5 * dt); if (Math.abs(y.hx - y.x) < .0008) y.x = y.hx; }
          else if (y.hal === 'elde') { y.X += (y.ex - y.X) * us(dt, 30); y.h += (Math.min(TEPE - y.ust, Math.max(y.eh, ustu(y, y.X))) - y.h) * us(dt, 26); }
          else if (y.hal === 'dus') { y.X += A.sinir((y.hx - y.X) * us(dt, 14), -6 * dt, 6 * dt); y.vh += g * dt; y.h -= y.vh * dt; var z = B.nokta(y.hx, KAL); if (y.h <= z.h) { var sur = y.vh; y.h = z.h; B.gec(y, 'otur'); B.carp(y, sur); } }
          else if (y.hal === 'don') { var ex = ev[i] - B.ox, d = Math.abs(ex - y.X), hy = d > .3 ? Math.max(ustu(y, y.X), ustu(y, y.X + (ex > y.X ? .42 : -.42))) : y.taban, hiz = hy - y.h > .15 ? 1.2 : 7; y.X += A.sinir((ex - y.X) * us(dt, 9), -hiz * dt, hiz * dt); y.h += A.sinir((hy - y.h) * us(dt, hy > y.h ? 24 : 10), -7 * dt, 7 * dt); y.yon = ex + B.ox < 0 ? 1 : -1; if (d < .004 && Math.abs(y.h - y.taban) < .004) { y.X = ex; y.h = y.taban; y.hal = 'bekle'; } }
          else if (y.hal === 'asar') { var u1 = Math.abs(y.hx - y.X), h1 = Math.max(ustu(y, y.X), u1 > .03 ? ustu(y, y.X + (y.hx > y.X ? .3 : -.3)) : 0), v1 = h1 - y.h > .1 ? 0 : 5; y.X += A.sinir((y.hx - y.X) * us(dt, 14), -v1 * dt, v1 * dt); y.h += A.sinir((h1 - y.h) * us(dt, 22), -7 * dt, 7 * dt); if (u1 < .02) { y.vh = 0; y.hal = 'dus'; } }
          else { y.X = ev[i] - B.ox; }
        });
        B.adim(dt); B.ciz(dt); yanlar(); if (B.hal && !soylendi && !suruk && B.dur()) { dur += dt; if (dur > .6) { soylendi = true; dur = 0; T.soyle(Math.abs(B.a) < .01 ? 'Tahta düz duruyor.' : B.a > 0 ? 'Sağ yan aşağıda.' : 'Sol yan aşağıda.'); } } else dur = 0;
      };
      S.tahta = function () { return B; }; S.yukler = function () { return Y; };
      return S;
    }
  }, { gorev: { soru: 'Baba yok. Kayayı nasıl kaldırırsınız?', bas: null, kur: { yer: [YOK, YOK, 1.7, YOK, YOK, -1.7] }, kilit: ['kaya'] } });

  /* ---- 9. Üç alet: turuncu yuvarlaktan tutulup açılır, kapanır. Devam destek noktalarını gösterir ---- */
  A.sahne('aletler', function (kok) {
    var svg = resim(kok), V, L = [];
    function parca(ust, d, r, w) { return A.sekil(ust, d, r, w || 5); }
    function destek(ust, x, y, b) { var g = el('g', { transform: 'translate(' + x + ' ' + y + ') scale(' + (b || 1) + ')' }, ust); A.sekil(g, 'M-30 48L-5 4Q0-2 5 4L30 48Z', DESTEK, 5); el('circle', { r: 9, fill: R.ink }, g); return g; }
    /* her alet: k 0 kapalı, 1 açık. ciz(k), uc(k): tutulan yerin noktası, tersi: noktadan k */
    function alet(x, y, olcek, q) {
      var g = el('g', { transform: 'translate(' + x + ' ' + y + ') scale(' + olcek + ')' }, svg), a = { k: q.k, hk: q.k, g: g }, t, dst; q.kur(g); dst = destek(g, 0, 0, q.d); t = el('g', {}, g); el('circle', { r: 36 / olcek, fill: 'transparent' }, t); el('circle', { r: 18, fill: R.tut, stroke: R.ink, 'stroke-width': 4 }, t); A.cizgi(t, 'M0-8V8M-4-4 0-8 4-4M-4 4 0 8 4 4', 2.8); var dy = 0;
      A.tut(svg, t, { ad: q.ad, al: function (px, py) { dy = py ? (py - y) / olcek - q.uc(a.k)[1] : 0; }, cek: function (px, py) { a.hk = A.sinir(q.ters((py - y) / olcek - dy), 0, 1); }, tus: function (d) { a.hk = A.sinir(a.hk + d * .2, 0, 1); } });
      a.ciz = function () { q.ciz(a.k); var u = q.uc(a.k); ver(t, { transform: 'translate(' + u[0].toFixed(1) + ' ' + u[1].toFixed(1) + ')' }); dst.style.display = A.k ? '' : 'none'; }; L.push(a); a.ciz();
    }
    function don(p, a) { var c = Math.cos(a), s = Math.sin(a); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; }
    function makas() {
      var ust, alt, A0 = .06, A1 = .44, U = [-118, -30], aci = function (k) { return A0 + (A1 - A0) * k; }, bicak = 'M-14-9L20-13Q120-9 168 0L20 9L-14 9Z', kolu = 'M8 11L-14 9L-84-22L-78-40L-8-9Z';
      function yarim(g, y) { var h = el('g', {}, g), i = el('g', { transform: 'scale(1 ' + y + ')' }, h); parca(i, bicak, '#D3DBE8'); parca(i, kolu, '#2A9D8F'); el('ellipse', { cx: -112, cy: -38, rx: 36, ry: 27, fill: '#fff', stroke: R.ink, 'stroke-width': 21, transform: 'rotate(12 -112 -38)' }, i); el('ellipse', { cx: -112, cy: -38, rx: 36, ry: 27, fill: 'none', stroke: '#2A9D8F', 'stroke-width': 11, transform: 'rotate(12 -112 -38)' }, i); return h; }
      return { ad: 'Makas', k: .55, d: 1, kur: function (g) { alt = yarim(g, -1); ust = yarim(g, 1); el('circle', { r: 8, fill: '#fff', stroke: R.ink, 'stroke-width': 4 }, g); }, ciz: function (k) { ver(ust, { transform: 'rotate(' + aci(k) * 57.3 + ')' }); ver(alt, { transform: 'rotate(' + -aci(k) * 57.3 + ')' }); }, uc: function (k) { return don([U[0] + 6, U[1] - 36], aci(k)); }, ters: function (y) { var en = 1e9, b = 0; for (var i = 0; i <= 60; i++) { var u = Math.abs(don([U[0] + 6, U[1] - 36], aci(i / 60))[1] - y); if (u < en) { en = u; b = i / 60; } } return b; } };
    }
    function araba() {
      var ic, A1 = -.3, U = [262, -62];
      return { ad: 'El arabası', k: .35, d: .82, kur: function (g) {
        ic = el('g', {}, g); A.cizgi(ic, 'M96-14L112 44M150-28L128 44M104 44H136', 15, R.ink); A.cizgi(ic, 'M96-14L112 44M150-28L128 44M104 44H136', 6, '#7D8FB3'); parca(ic, 'M44-66Q70-116 104-108Q128-134 154-108Q186-108 196-74Z', '#8A6A4B'); parca(ic, 'M24-74H212L170-14H66Z', '#5FA777'); A.cizgi(ic, 'M0 0L262-62', 17, R.ink); A.cizgi(ic, 'M0 0L262-62', 8, AHSAP); A.cizgi(ic, 'M222-52.500L262-62', 21, R.ink); A.cizgi(ic, 'M222-52.500L262-62', 12, '#4B5670');
        el('circle', { r: 40, fill: '#4B5670', stroke: R.ink, 'stroke-width': 5 }, g); el('circle', { r: 24, fill: '#D3DBE8', stroke: R.ink, 'stroke-width': 4 }, g); el('circle', { r: 6, fill: R.ink }, g); A.cizgi(g, 'M-62 43H300', 5);
      }, ciz: function (k) { ver(ic, { transform: 'rotate(' + (A1 * k * 57.3) + ')' }); }, uc: function (k) { return don([U[0] + 6, U[1] - 1], A1 * k); }, ters: function (y) { return (Math.asin(A.sinir(y / 270, -.9, .9)) - Math.atan2(-63, 268)) / A1; } };
    }
    function cimbiz() {
      var u, a, F = .02, S = .15, U = [128, -12], ac = function (k) { return F + (S - F) * k; }, d = 'M0-9Q60-22 130-17L236-3L238 3L128-3Q60-6 0 5Z';
      return { ad: 'Cımbız', k: .8, d: 1, kur: function (g) { a = parca(g, d, '#C3CDDF'); u = parca(g, d, '#D3DBE8'); el('circle', { r: 11, fill: '#C3CDDF', stroke: R.ink, 'stroke-width': 5 }, g); parca(g, 'M250 0Q262-13 276-2Q284 10 268 13Q254 12 250 0Z', '#8CCB9B', 4); }, ciz: function (k) { ver(u, { transform: 'rotate(' + -ac(k) * 57.3 + ')' }); ver(a, { transform: 'rotate(' + ac(k) * 57.3 + ') scale(1 -1)' }); }, uc: function (k) { var q = don([U[0], U[1] - 9], -ac(k)); return [q[0], q[1] - 12]; }, ters: function (y) { return (-(y + 33) / 128 - F) / (S - F); } };
    }
    return {
      boy: function () { if (ayni(V)) return; V = A.tuval(svg, [1240, 400], [480, 470]); L = []; if (V.dik) { alet(190, 78, .72, makas()); alet(120, 262, .72, araba()); alet(110, 412, .9, cimbiz()); } else { alet(205, 210, 1.08, makas()); alet(500, 268, 1.05, araba()); alet(906, 220, 1.12, cimbiz()); } },
      git: function () { L.forEach(function (a) { a.ciz(); }); }, kare: function (dt) { L.forEach(function (a) { if (Math.abs(a.hk - a.k) > .001) { a.k += (a.hk - a.k) * us(dt, 18); a.ciz(); } }); }
    };
  });

  $('#phet').onclick = function () { A.ac({ baslik: 'PhET: Denge', phet: 'https://phet.colorado.edu/sims/html/balancing-act/latest/balancing-act_tr.html' }); };
  A.basla({ dosya: '__AD__', yol: ['Giriş', 'Kavramlar', 'Deney', 'Tartışma'] });
})();

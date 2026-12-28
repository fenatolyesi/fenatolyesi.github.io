/* Kuvvet ve sürtünme: slaytların sahneleri. Yerleri ve sözleri ders/kuvvet.html içinde.
   Hesap metre ve saniyeyledir, bir kutunun kütlesi 1 sayılır: Çocuk kutuyu kısa bir yol boyunca hep aynı kuvvetle iter, sürtünme (mu n g) hareket sürdükçe geri tutar.
   İki ok aynı ölçekle çizilir. Renkler: sarı itme, kırmızı sürtünme, mavi rüzgâr. Kırmızı ok zeminin içindedir: Kutuyu tutan odur, çocuğu da örtmez. */
(function () {
  'use strict';
  var A = window.Sunum, R = A.renk, el = A.el, ver = A.ver, $ = A.$, YER = 9.8, AYG = 1.62;
  var ZEMIN = [{ ad: 'buz', mu: .05, r: '#CFE8F7' }, { ad: 'tahta', mu: .2, r: '#DDB07A' }, { ad: 'halı', mu: .4, r: '#C9788F' }], TEKER = [.01, .02, .05];
  var resim = function (kok) { return $('.resim svg', kok); }, tahta = function () { return ZEMIN[1].mu; };
  function ekle() { var s = {}; Array.prototype.forEach.call(arguments, function (o) { for (var k in o) s[k] = o[k]; }); return s; }
  /* resmin boyu ekrandaki yere uyar. yatay, dik: [en, en az boy, en çok boy]. V.o: bir birim kaç piksel, V.par: parmağa yeten en küçük boy (birim) */
  function tuval(svg, yatay, dik) {
    var q = A.dik() ? dik : yatay, k = svg.parentNode, h = Math.round(A.sinir(q[0] * k.clientHeight / (k.clientWidth || 1), q[1], q[2])), V = A.tuval(svg, [q[0], h], [q[0], h]);
    V.o = Math.min(k.clientWidth / V.w, k.clientHeight / V.h) || 1; V.par = 46 / V.o; return V;
  }

  /* ================= ÇİZİMLER ================= */
  /* zemin parçası: x0'dan x1'e, üst yüzü y'de, k kalınlığında; dokusu da çizilir */
  function doku(ust, x0, x1, y, k, z) {
    var g = el('g', {}, ust), w = x1 - x0, i, d = ''; el('rect', { x: x0, y: y, width: w, height: k, fill: ZEMIN[z].r }, g);
    if (z === 0) { for (i = x0 + k * .5; i < x1 - k * .9; i += k * 2.1) d += 'M' + i + ' ' + (y + k * .68) + 'l' + k * .5 + ' ' + -k * .36; A.cizgi(g, d, Math.max(2, k * .1), '#fff'); }
    if (z === 1) { for (i = x0 + k * 1.8; i < x1 - 4; i += k * 2.7) d += 'M' + i + ' ' + (y + 2) + 'v' + (k - 4); A.cizgi(g, d + 'M' + x0 + ' ' + (y + k * .55) + 'H' + x1, Math.max(1.5, k * .06), '#A97B45'); }
    if (z === 2) { var n = Math.max(3, Math.round(w / (k * .3))); for (i = 0; i < n; i++) d += 'M' + (x0 + (i + .5) * w / n) + ' ' + (y + 1) + 'v' + -k * .2; A.cizgi(g, d, Math.max(2, k * .1), '#8E3F57'); d = ''; for (i = x0 + k * .7; i < x1 - k * .4; i += k * 1.2) d += 'M' + i + ' ' + (y + k * .52) + 'l' + k * .3 + ' ' + -k * .2 + ' ' + k * .3 + ' ' + k * .2 + '-' + k * .3 + ' ' + k * .2 + 'Z'; el('path', { d: d, fill: '#F3D9A0' }, g); }
    A.cizgi(g, 'M' + x0 + ' ' + y + 'H' + x1, Math.max(3, Math.min(5, k * .14))); return g;
  }
  /* n kutu üst üste; (0, 0) alttakinin tabanının ortası, b bir kutunun boyu. teker: altında tekerlek, gri: önceki denemenin izi */
  function sandik(ust, n, b, o) {
    o = o || {}; var g = el('g', {}, ust), w = Math.max(2, b * .045), t = o.teker ? b * .2 : 0, renk = o.gri ? '#E3E9F2' : '#E2A75A', c = o.gri ? '#8C9BB5' : R.ink;
    for (var i = 0; i < n; i++) { var y = -t - b * (i + 1) * .94; el('rect', { x: -b / 2, y: y, width: b, height: b * .94, rx: b * .06, fill: renk, stroke: c, 'stroke-width': w }, g); A.cizgi(g, 'M' + -b * .32 + ' ' + (y + b * .2) + 'H' + b * .32 + 'M' + -b * .32 + ' ' + (y + b * .74) + 'H' + b * .32 + 'M' + -b * .3 + ' ' + (y + b * .7) + 'L' + b * .3 + ' ' + (y + b * .24), w * .9, o.gri ? '#B9C5DA' : '#A56F2C'); }
    if (t) [-.28, .28].forEach(function (x) { el('circle', { cx: x * b, cy: -t * .55, r: t * .55, fill: '#fff', stroke: c, 'stroke-width': w }, g); });
    return { g: g, yer: function (x, y, a) { ver(g, { transform: 'translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ')' + (a ? ' rotate(' + a.toFixed(2) + ' 0 ' + -b * .47 + ')' : '') }); } };
  }
  /* uzay giysili çocuk: kollar da giysili, kask öndeki kolun arkasında */
  function uzayli(o) {
    var L = A.cocuk(ekle(o, { ust: '#F3F6FB', alt: '#C9D3E6' })).split('<path'), n = L.length, i, ax = o.om[0] - o.kal[0], ay = o.om[1] - o.kal[1], l = Math.hypot(ax, ay); for (i = 1; i < n; i++) if (i < 5 || i > n - 5) L[i] = L[i].replace(/#E9B48C/g, '#DCE4F0');
    L[n - 5] += '<circle cx="' + (o.om[0] + ax / l * 22).toFixed(1) + '" cy="' + (o.om[1] + ay / l * 22).toFixed(1) + '" r="23.500" fill="#CFE8F7" fill-opacity=".3" stroke="' + (o.kask || R.ink) + '" stroke-width="3.200"/>'; return L.join('<path');
  }
  /* iten çocuk. s: resmin metresi. ciz(x, y, hal, dt, yol): hal POZ içinden; dt verilirse eski duruştan yenisine yumuşak geçer; yol: ittiği uzaklık (birim), adımlarını o yürütür; titre: itiyor ama kıpırdatamıyor */
  var BOY = 1.32 / 120, POZ = { bekle: [-6, -47, 2, -77, 32, -52, 33, -44, -20, 0, 4, 0], it: [-14, -44, 8, -68, 34, -52, 34, -44, -40, 0, -6, 0], birak: [0, -48, 0, -80, 12, -52, 20, -50, -9, 0, 8, 0], suz: [2, -50, -4, -82, 14, -70, 27, -62, -14, -5, 6, -12] };
  function basar(p, orta, a) { p = ((p % 2) + 2) % 2; return p < 1 ? [orta + a - 2 * a * p, 0] : [orta - a + 2 * a * A.yumusak(p - 1), -a * .5 * Math.sin(Math.PI * (p - 1))]; }          // bir ayağın yeri: yere basarken gövdeye göre geriye gider, sonra öne atılır
  function itici(ust, s, o) {
    var g = el('g', {}, ust), k = s * BOY, ic = el('g', { transform: 'scale(' + k + ')' }, g), P = POZ.bekle, eski = P, hal = 'bekle', w = 1, son = '', t = 0; o = o || {};
    return {
      g: g, gorun: function (y) { o = y || {}; son = ''; },
      ciz: function (x, y, h, dt, yol, titre, a) {
        ver(g, { transform: 'translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ')' + (a ? ' rotate(' + a.toFixed(2) + ' 0 ' + -60 * k + ')' : '') }); if (h !== hal) { eski = P; hal = h; w = 0; } t += dt || 0; w = dt === undefined ? 1 : Math.min(1, w + dt / .2); var H = (typeof h === 'string' ? POZ[h] : h).slice(), q = A.yumusak(w), z = titre ? Math.sin(t * 30) * .8 : 0;
        if (h === 'it' && yol) { var p = yol / k / 34, a1 = basar(p + 1, -23, 17), a2 = basar(p, -23, 17); H[8] = a1[0]; H[9] = a1[1]; H[10] = a2[0]; H[11] = a2[1]; } H[0] += z * .5; H[2] += z;
        P = H.map(function (v, i) { return eski[i] + (v - eski[i]) * q; }); var c = ekle({ ust: '#7259B8', sac: '#4A2C22', agiz: titre ? 0 : 1 }, o, { kal: [P[0], P[1]], om: [P[2], P[3]], el: [[P[4], P[5]], [P[6], P[7]]], ayak: [[P[8], P[9]], [P[10], P[11]]] }), m = o.uzay ? uzayli(c) : A.cocuk(c); if (m !== son) { son = m; ic.innerHTML = m; }
      }
    };
  }
  /* turuncu tutamak: okun ucunda durur. par: dokunulan yerin yarıçapı */
  function tutamak(ust, r, par) { var g = el('g', {}, ust); el('circle', { r: par, fill: 'transparent' }, g); el('circle', { r: r, fill: R.tut, stroke: R.ink, 'stroke-width': 4 }, g); A.cizgi(g, 'M-7 0H7M-3-4-8 0-3 4M3-4 8 0 3 4', 2.6); return g; }
  /* düğmenin dokunulan yerini büyütür: resim küçülünce parmağa dar gelmesin */
  function parmak(d, w, h) { d.g.insertBefore(el('rect', { x: -w / 2, y: -h / 2, width: w, height: h, fill: 'transparent' }), d.g.firstChild); return d; }

  /* ================= HAREKET ================= */
  /* itilen kutu. o: { x0, F: itme, n: kutu sayısı, mu: f(x), g, ruzgar: kuvveti (arkadan artı), itis: kaç metre itilir }
     hal: 0 bekliyor, 1 itiliyor, 2 kendi kendine kayıyor, 3 durdu. K.sur: o andaki sürtünme. İtme sürtünmeye yetmezse kutu kıpırdamaz, sürtünme tam itme kadar olur; biraz uğraşıp bırakır */
  function Kayan(o) {
    var n = o.n || 1, g = o.g || YER, r = o.ruzgar || 0, itis = o.itis || 1, K = { x: o.x0, x0: o.x0, son: o.x0 + itis, v: 0, hal: 0, sur: 0, takildi: 0 }, art = 0;
    K.it = function () { K.hal = 1; };
    function adim(h) {
      var f = o.mu(K.x) * n * g, a, y;
      if (K.hal === 1) {
        a = o.F + r; if (!K.v && a <= f + .1 * n) { K.sur = a; K.takildi += h; if (K.takildi > 1.8) { K.hal = 3; K.sur = 0; } return; }
        K.takildi = 0; K.sur = f; K.v = Math.max(0, K.v + (a - f) / n * h); K.x += K.v * h; if (K.x >= K.son) K.hal = 2; return;
      }
      if (K.hal !== 2) return; K.sur = f;
      if (Math.abs(K.v) < 1e-9 && Math.abs(r) <= f) { K.hal = 3; K.sur = 0; return; } y = Math.abs(K.v) < 1e-9 ? (r > 0 ? 1 : -1) : K.v > 0 ? 1 : -1; a = K.v + (r - f * y) / n * h;
      if (a * y <= 0 && Math.abs(r) <= f) { K.x += K.v * h / 2; K.v = 0; K.hal = 3; K.sur = 0; return; } K.v = a; K.x += a * h;
      if (K.v < 0 && K.x <= K.son) { K.x = K.son; K.v = 0; K.hal = 3; K.sur = 0; K.tutuldu = true; }                          // rüzgâr geri getirdi: çocuk tutar
    }
    K.adim = function (dt) { art += dt; while (art > 1 / 480) { adim(1 / 480); art -= 1 / 480; } };
    return K;
  }
  /* kutu ile çocuğu birlikte oynatır. q: Kayan'ın aldıkları ve { x, y, s: metre, b: kutunun boyu, W: yolun sonu }
     O.dongu [durunca, itmeden önce] saniye bekleyip baştan oynatır; O.donus: durunca bu kadar bekleyip başa döner, itmez. Başa dönüş kararıp açılarak olur, kutu yerinden sıçramaz */
  function Oyun(ust, q, gorunus) {
    var O = { q: q, dongu: null, donus: 0, hiz: 1 }, K, kutu, t = 0, don = 0, g = O.g = el('g', { 'class': 'oyun' }, ust), kisi = O.kisi = itici(g, q.s, gorunus), kap = el('g', { 'class': 'yuk' }, g);
    function yeni() { K = O.K = Kayan(q); kap.textContent = ''; kutu = sandik(kap, q.n || 1, q.b); t = 0; O.ciz(); }
    O.kur = function () { don = 0; ver(g, { opacity: 1 }); yeni(); };
    O.bos = function () { return K.hal === 0 && !don; };
    O.ciz = function (dt) { kutu.yer(q.x + K.x * q.s, q.y); kisi.ciz(q.x + Math.min(K.x, K.son) * q.s - q.b / 2 - 34 * q.s * BOY, q.y, K.hal === 0 || K.tutuldu ? 'bekle' : K.hal === 1 ? 'it' : 'birak', dt, (K.x - K.x0) * q.s, K.hal === 1 && K.takildi > 0); if (O.cizim) O.cizim(K); };
    O.yenile = function () { if (don) return; if (O.donerken) O.donerken(K); don = 1; };
    O.kare = function (dt) {
      t += dt; if (don) { var e = don; don += dt / .3; if (e < 2 && don >= 2) yeni(); if (don >= 3) { don = 0; t = 0; } ver(g, { opacity: don ? Math.abs(2 - don).toFixed(3) : 1 }); if (O.cizim) O.cizim(K); return; }
      if (K.hal === 0) { if (O.dongu && t > O.dongu[1]) K.it(); return; }
      if (K.hal < 3) { K.adim(dt * O.hiz); if (K.x > q.W) { K.hal = 3; K.cikti = true; } if (K.hal === 3) { t = 0; if (O.durdu) O.durdu(K); } } else if ((O.dongu || O.donus) && t > (O.dongu ? O.dongu[0] : O.donus)) return O.yenile();
      O.ciz(dt);
    };
    O.kur(); return O;
  }

  /* ---- 1. Kapak ve 11. Kapanış: çocuk kutuyu iter, kutu kayar, durur ---- */
  function manzara(kok, yatay, dik) {
    var svg = resim(kok), O;
    return {
      boy: function () { var V = A.tuval(svg, yatay.boy, dik.boy), q = V.dik ? dik : yatay; el('rect', { x: -900, y: q.y, width: V.w + 1800, height: V.h * 2, fill: R.zemin }, svg); doku(svg, -900, V.w + 900, q.y, q.s * .3, 1); O = Oyun(svg, ekle(q, { x: 0, b: q.s * .92, mu: tahta })); },
      git: function () { O.kur(); O.dongu = A.az ? null : [2.4, .8]; }, kare: function (dt) { O.kare(dt); }
    };
  }
  A.sahne('kapak', function (kok) { return manzara(kok, { boy: [1366, 470], y: 330, s: 105, x0: 5.4, F: 10.8 }, { boy: [480, 400], y: 250, s: 74, x0: 1.8, F: 6.2 }); });
  A.sahne('kapanis', function (kok) { return manzara(kok, { boy: [1366, 420], y: 292, s: 105, x0: 2.4, F: 14.5 }, { boy: [480, 330], y: 200, s: 74, x0: 1.8, F: 6.2 }); });

  /* ---- 2. Tahmin: yola dokunulur, sonra çocuk iter. Devam'a erken basılırsa kutu çabucak yerine varır: "Burada durdu" yazarken kayıyor olmasın ---- */
  A.sahne('isinma', function (kok) {
    var svg = resim(kok), Q, O, g, son, T = A.tahmin(svg, { bas: .3, son: .97, uzak: 170, yer: function (k) { return { x: k * Q.W * Q.s, y: Q.y + 3 }; } });
    function isaret(K) { son.textContent = ''; if (K.hal === 3) A.sekil(son, 'M' + K.x * Q.s + ' ' + (Q.y - Q.s * 1.06) + 'l-13-22h26Z', R.ink, 3); }
    return {
      boy: function () { var V = A.tuval(svg, [1240, 330], [480, 300]); Q = V.dik ? { y: 190, s: 54, W: 8.9, x0: 1.6, F: 8.1 } : { y: 200, s: 90, W: 13.8, x0: 1.9, F: 16.5 }; doku(svg, 0, V.w, Q.y, Q.s * .3, 1); g = el('g', {}, svg); son = el('g', {}, svg); O = Oyun(svg, { x: 0, y: Q.y, s: Q.s, b: Q.s * .92, x0: Q.x0, F: Q.F, mu: tahta }); O.cizim = isaret; O.durdu = A.goster; },
      git: function (k, canli) { O.hiz = 1; O.kur(); if (k) { O.K.it(); if (canli) A.beklet(); else O.K.adim(30); } T.ciz(g); O.ciz(); },
      kare: function (dt) { if (A.k && !A.bekler) O.hiz = 8; O.kare(dt); }
    };
  });

  /* ---- 3. Kıpırdamayan dolap ---- */
  A.sahne('dolap', function (kok) {
    var svg = resim(kok), kisi, t = 0, Q;
    return {
      boy: function () {
        var V = A.tuval(svg, [1240, 440], [480, 380]), s = V.dik ? 1.45 : 1.75, x = V.dik ? 270 : 640, y = V.dik ? 340 : 400; Q = { x: x, y: y, s: s };
        doku(svg, V.dik ? 0 : 200, V.dik ? 480 : 1040, y, V.dik ? 22 : 28, 1); var w = 118 * s, h = 190 * s; A.kutu(svg, x, y - h - 8 * s, w, h, 8 * s, '#9BB5D9', 5); A.kutu(svg, x + 8 * s, y - h, w / 2 - 10 * s, h - 16 * s, 4 * s, '#B9CDE8', 4); A.kutu(svg, x + w / 2 + 2 * s, y - h, w / 2 - 10 * s, h - 16 * s, 4 * s, '#B9CDE8', 4);
        A.cizgi(svg, 'M' + (x + w / 2 - 9 * s) + ' ' + (y - h * .5) + 'v' + 22 * s + 'M' + (x + w / 2 + 9 * s) + ' ' + (y - h * .5) + 'v' + 22 * s, 5); A.sekil(svg, 'M' + (x + 10 * s) + ' ' + (y - 8 * s) + 'v' + 8 * s + 'h' + 14 * s + 'v' + -8 * s + 'ZM' + (x + w - 24 * s) + ' ' + (y - 8 * s) + 'v' + 8 * s + 'h' + 14 * s + 'v' + -8 * s + 'Z', '#5B6E94', 4);
        kisi = el('g', {}, svg);
      },
      kare: function (dt) { t += dt; var z = A.az ? 0 : Math.sin(t * 9) * .7; kisi.innerHTML = '<g transform="translate(' + (Q.x - 56 * Q.s * 1.15) + ' ' + Q.y + ') scale(' + Q.s * 1.15 + ')">' + A.cocuk({ ust: '#7259B8', agiz: 0, kal: [-6 + z * .4, -44], om: [18 + z, -67], el: [[54, -60], [54, -48]], ayak: [[-40, 0], [-10, 0]] }) + '</g>'; }
    };
  });

  /* ---- 4. Aynı itiş, iki zemin. Sonra çocuk dener: sarı okun ucu itmeyi, düğmeler zemini ve yükü değiştirir. Kutu durunca gri izi kalır, kendisi başa döner, ok yeniden çekilir.
     Ayarlar (L[i].a) ekranın ölçüsü değişince de, Geri ile Devam arasında da durur ---- */
  A.sahne('zemin', function (kok) {
    var svg = resim(kok), L = [], V, elle = false, ayar = hazir();
    function hazir() { return [{ z: 0, n: 1, F: 6, iz: null }, { z: 2, n: 1, F: 6, iz: null }]; }
    function yol(i) {
      var a = ayar[i], d = V.dik, H = V.h / 2, s = d ? 44 : Math.min(72, (H - 14) / 2.36), k = s * .36, y = d ? H * (i + 1) - k - 62 : H * (i + 1) - k - 6, sol = d ? 0 : 176, OL = d ? 4.2 : 9, itis = d ? .7 : 1, b = s * .7, r = d ? 14 : 17, yy = y - b * .5, S = {};
      var zem = el('g', {}, svg), olcu = A.cizgi(svg, '', 4), iz = el('g', {}, svg), O = S.O = Oyun(svg, { x: sol, y: y, s: s, b: b, x0: 1.45, itis: itis, F: a.F, n: a.n, mu: function () { return ZEMIN[a.z].mu; }, W: (V.w - sol) / s + .5 }, i ? { ust: '#2A9D8F', sac: '#7A4A21', uzun: true } : null);
      var sari = A.ok(O.g, R.sari, d ? 10 : 14), kir = A.ok(O.g, R.kirmizi, k * .4), tut = tutamak(svg, r, Math.max(d ? 30 : 34, V.par / 2)), ad = A.yazi(svg, d ? 12 : 84, 0, '', { b: d ? 26 : 32, k: 700, yer: d ? 'start' : 'middle' }), bas = sol + 1.45 * s + b * .5 + 5;
      var bb = d ? 24 : 28, by = d ? [y + k + 28, y + k + 28] : [H * (i + .5) + Math.max(V.par, 54) / 2, H * (i + .5) - Math.max(V.par, 54) / 2], dz = parmak(A.dugme(svg, d ? 66 : 84, by[0], '', function () { a.z = (a.z + 1) % 3; S.kur(); }, { b: bb, w: bb * 4.7 }), bb * 4.9, V.par), dn = parmak(A.dugme(svg, d ? 190 : 84, by[1], '', function () { a.n = a.n % 3 + 1; S.kur(); }, { b: bb, w: bb * 4.7 }), bb * 4.9, V.par);
      ver(ad, { y: d ? y + k + 46 : y - s * .4 + 10 });
      function boy(f) { return 12 + f * OL; }
      S.kur = function () { O.q.F = a.F; O.q.n = a.n; zem.textContent = ''; doku(zem, sol, V.w, y, k, a.z); dz.yaz(ZEMIN[a.z].ad); dn.yaz(a.n + ' kutu'); ad.textContent = ZEMIN[a.z].ad; O.donus = elle ? 1.2 : 0; O.kur(); izCiz(); };
      function izCiz() { iz.textContent = ''; if (elle && a.iz) sandik(iz, a.iz[1], b, { gri: true }).yer(sol + (1.45 + a.iz[0] * itis) * s, y); }
      O.donerken = function (K) { if (K.hal === 3) a.iz = K.cikti || K.x - K.x0 < .05 ? null : [(K.x - K.x0) / itis, a.n]; izCiz(); };
      O.cizim = function (K) {
        var X = sol + K.x * s, h = K.hal, w = boy(a.F); sari.ciz(X + b * .5 + 5, yy, h < 2 ? w : 0, 0); kir.ciz(X, y + k * .52, K.sur ? -boy(K.sur) : 0, 0);
        tut.style.display = elle && O.bos() ? '' : 'none'; ver(tut, { transform: 'translate(' + (bas + w + r - 2) + ' ' + yy + ')' }); ad.style.display = elle ? 'none' : ''; dz.g.style.display = dn.g.style.display = elle ? '' : 'none';
        var u = y + k + 13, x0 = sol + K.x0 * s; ver(olcu, { d: !elle && h > 1 ? 'M' + x0 + ' ' + (u - 7) + 'v14m0-7H' + Math.min(X, V.w - 4) + 'm0-7v14' : '' });
      };
      A.tut(svg, tut, { ad: i ? 'Alttaki itme' : 'Üstteki itme', cek: function (x) { it((x - bas - r + 2 - 12) / OL); }, tus: function (q) { it(a.F + q); }, koy: function () { if (O.bos()) O.K.it(); } });
      function it(f) { if (!O.bos()) return; a.F = O.q.F = A.sinir(f, 2, 24); O.ciz(); }
      S.kur(); return S;
    }
    return {
      boy: function () { V = tuval(svg, [1240, 322, 400], [480, 340, 500]); L = [yol(0), yol(1)]; }, cik: function () { elle = false; ayar = hazir(); },
      git: function (k, canli) {
        if (k < 2) { elle = false; ayar = hazir(); this.boy(); if (k) L.forEach(function (S) { S.O.K.it(); if (!canli) { S.O.K.adim(30); S.O.ciz(); } }); return; }
        if (elle) return; elle = true; L.forEach(function (S) { if (!canli) return S.kur(); S.O.donus = 1.2; S.O.yenile(); });                   // gösteriden denemeye: kutular izini bırakıp başa döner
      }, kare: function (dt) { L.forEach(function (S) { S.O.kare(dt); }); }
    };
  });

  /* ---- 5. Hava yastığındaki araba: iki yandan iki kuvvet. Araba ortada kalır, arkasındaki direkler kayar; arkasındaki çizgiler süratle uzar ---- */
  A.sahne('denk', function (kok) {
    var svg = resim(kok), V, F = [0, 0], v = 0, x = 0, direk, rayli, izler, ok, tut, elle = false, EN = 12, c, y, w, b, ar;
    function ciz() {
      var p = V.dik ? 60 : 90, o = ((-x * p) % ar + ar) % ar, L = Math.abs(v) * (V.dik ? 15 : 40), s = v > 0 ? -1 : 1; ver(direk, { transform: 'translate(' + o.toFixed(2) + ' 0)' }); ver(izler, { d: L > 3 ? [[-1.32, .62], [-1.08, .8], [.02, .92]].map(function (q) { return 'M' + (c + s * w * q[1]) + ' ' + (y + w * q[0]) + 'h' + (s * L * (q[0] < -1.2 ? .7 : 1)).toFixed(1); }).join('') : '' });
      [0, 1].forEach(function (n) { var s = n ? 1 : -1, L2 = F[n] ? 24 + F[n] * b : 0, yy = y - w * .42; ok[n].ciz(c + s * (w + 12 + L2), yy, -s * L2, 0); ver(tut[n], { transform: 'translate(' + (c + s * (w + 12 + L2 + (V.dik ? 16 : 20))) + ' ' + yy + ')' }); tut[n].style.display = elle ? '' : 'none'; });
    }
    function sifir() { v = 0; x = 0; F = [1, 1]; }
    A.denkGoster = function () { F = [1.3, .6]; v = 5; ciz(); };
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 330], [480, 320]); var k = svg.parentNode, par = 23 / (Math.min(k.clientWidth / V.w, k.clientHeight / V.h) || 1), i, araba; c = V.w / 2; y = V.dik ? 230 : 236; w = V.dik ? 62 : 84; b = V.dik ? 70 : 150; ar = V.dik ? 240 : 420; direk = el('g', {}, svg);
        for (i = -1; i * ar < V.w + ar; i++) { var X = i * ar; A.cizgi(direk, 'M' + X + ' ' + (y - (V.dik ? 96 : 130)) + 'V' + (y + 12), 6, '#B9C5DA'); el('circle', { cx: X, cy: y - (V.dik ? 104 : 142), r: V.dik ? 10 : 14, fill: '#D3DBE8' }, direk); A.cizgi(direk, 'M' + X + ' ' + (y + 40) + 'h' + ar * .3, 5, '#B9C5DA'); }
        A.kutu(svg, -60, y + 12, V.w + 120, 16, 0, '#E3E9F2', 4); izler = A.cizgi(svg, '', 5, '#8C9BB5'); izler.setAttribute('class', 'surat');
        araba = el('g', { transform: 'translate(' + c + ' ' + y + ')' }, svg); el('path', { d: 'M' + -w * .8 + ' 4h' + w * 1.6, stroke: '#9BC1F0', 'stroke-width': 7, 'stroke-dasharray': '3 11', 'stroke-linecap': 'round' }, araba); A.sekil(araba, 'M' + -w * .5 + ' ' + -w * .72 + 'q' + w * .1 + ' ' + -w * .5 + ' ' + w * .5 + ' ' + -w * .5 + 't' + w * .5 + ' ' + w * .5 + 'Z', '#CFE8F7', 5); A.kutu(araba, -w, -w * .72, w * 2, w * .62, 14, '#2A9D8F', 5);
        ok = [0, 1].map(function () { return A.ok(svg, R.sari, V.dik ? 15 : 20); }); tut = [0, 1].map(function (n) {
          var g = tutamak(svg, V.dik ? 15 : 18, Math.max(34, par)), s = n ? 1 : -1; function koy(f) { F[n] = A.sinir(f, 0, 2.2); if (Math.abs(F[n] - F[1 - n]) < .12) F[n] = F[1 - n]; ciz(); }
          return A.tut(svg, g, { ad: n ? 'Sağdan itme' : 'Soldan itme', cek: function (X) { var L2 = (X - c) * s - w - 12 - (V.dik ? 16 : 20); koy(L2 < 14 ? 0 : (L2 - 24) / b); }, tus: function (d) { koy(F[n] + d * .2 * s); } });
        }); ciz();
      }, cik: function () { elle = false; },
      git: function (k, canli) { if (k < 2) { elle = false; sifir(); if (!k) F = [0, 0]; else if (canli) { F = [0, 0]; A.yuru(.7, function (q) { if (A.k === 1) { F = [q, q]; ciz(); } }); } } else if (!elle) { elle = true; sifir(); } ciz(); },
      kare: function (dt) { var a = F[0] - F[1]; v = A.sinir(v + a * dt, -EN, EN); x += v * dt; if (a || Math.abs(v) > 1e-4) ciz(); }
    };
  });

  /* ---- 6. Kutunun üstündeki kuvvetler: itme biter, sürtünme kalır. İtme sürtünmenin iki katıdır, bu yüzden kutu itildiği yol kadar da kendi kendine kayar. Ağır çekim, kendi kendine yinelenir ---- */
  A.sahne('oklar', function (kok) {
    var svg = resim(kok), O;
    return {
      boy: function () {
        var V = A.tuval(svg, [1240, 330], [480, 300]), s = V.dik ? 62 : 120, y = V.dik ? 200 : 246, k = s * .5, w = s * .2, OL = V.dik ? 28 : 56; doku(svg, 0, V.w, y, k, 1); O = Oyun(svg, { x: 0, y: y, s: s, b: s * .92, x0: V.dik ? 1.4 : 1.6, itis: V.dik ? 2.5 : 3.5, F: 2 * tahta() * YER, mu: tahta }); O.hiz = .55;
        var it = A.ok(O.g, R.sari, w), su = A.ok(O.g, R.kirmizi, w); O.cizim = function (K) { var X = K.x * s; it.ciz(X, y - s * .62, K.hal === 1 ? 12 + O.q.F * OL : 0, 0); su.ciz(X, y + k * .52, K.sur ? -12 - K.sur * OL : 0, 0); };
      },
      git: function (k, canli) { if (canli && k === 2) return; O.kur(); O.dongu = k ? [1.6, .6] : null; if (k) O.K.it(); if (k === 2) { while (O.K.hal < 2) O.K.adim(.02); O.K.adim(.3); } O.ciz(); },                 // Özetle süren harekete dokunmaz
      kare: function (dt) { O.kare(dt); }
    };
  });

  /* ---- 7. Odada ve uzayda aynı itiş: İki kutu da elden aynı anda, aynı süratle çıkar. Uzayda çocuğun basacağı yer yoktur: Kutu ileri giderken kendisi de geriye süzülür ---- */
  A.sahne('uzay', function (kok) {
    var svg = resim(kok), V, O, Q, t = 0, bekle = 0, uz, kisi, kutu, TAS = [[60, 40], [190, 120], [330, 30], [470, 90], [610, 24], [730, 128], [860, 60], [980, 110], [1110, 36], [1200, 92]], GERI = .15, KOL = .25;
    /* uzaydaki kutunun aldığı yol: kollar açılırken hızlanır, sonra sürati hiç değişmez */
    function yol(z) { z -= Q.gec; return z <= 0 ? 0 : z < Q.kol ? Q.v * z * z / Q.kol / 2 : Q.v * (z - Q.kol / 2); }
    function ciz(dt) {
      var q = yol(t), s = Q.s, X = (Q.x1 + q) * s, C = Q.x1 * s - Q.b / 2 - 17 * s * BOY - q * GERI * s, acik = t > Q.gec + Q.kol, u = (X - Q.b / 2 - C) / (s * BOY), z = A.az ? 0 : Math.sin(t * 1.7) * 2.5; kutu.yer(X, Q.y1, acik ? (q - KOL) * 4 : 0);
      kisi.ciz(C, Q.y1 + 2, acik ? 'suz' : [2, -50, -4, -82, u, -70, u, -58, -14, -5, 6, -12], acik ? dt : undefined, 0, false, acik ? -(q - KOL) * 1.6 + z : 0);
    }
    function bas() { O.kur(); t = 0; bekle = 0; ver(uz, { opacity: 1 }); ciz(); }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 400], [480, 400]); var H = 192, d = V.dik, s = d ? 50 : 76, v = d ? 2.6 : 3.4, x0 = d ? 1.9 : 2.8, kap = [0, 1].map(function (n) {
          var y0 = n * (H + 16), g = el('g', {}, svg), ic; el('rect', { x: 0, y: y0, width: V.w, height: H, rx: 14, fill: n ? R.ink : '#F7F9FC' }, g); el('rect', { x: 0, y: y0, width: V.w, height: H, rx: 14 }, el('clipPath', { id: 'uz' + n }, svg)); ic = el('g', { 'clip-path': 'url(#uz' + n + ')' }, g);
          if (n) TAS.forEach(function (q) { if (q[0] < V.w) el('circle', { cx: q[0], cy: y0 + 14 + q[1], r: 2.6, fill: '#fff', opacity: .7 }, ic); }); else doku(ic, 0, V.w, H - 40, s * .3, 1); A.yazi(ic, V.w - 18, y0 + (d ? 30 : 38), n ? 'Uzay' : 'Oda', { yer: 'end', b: d ? 22 : 30, k: 700, renk: n ? '#fff' : R.ink }); return ic;
        });
        Q = { s: s, b: s * .92, v: v, x1: x0 + .5 - KOL / (1 + GERI), y1: H * 2 + 16 - (d ? 40 : 44), kol: 2 * KOL / (1 + GERI) / v }; Q.gec = 1 / v - Q.kol;                                       // odadaki .5 metre itilir: süresi 1/v
        O = Oyun(kap[0], { x: 0, y: H - 40, s: s, b: Q.b, x0: x0, itis: .5, F: v * v + tahta() * YER, mu: tahta }); uz = el('g', { 'class': 'uzayda' }, kap[1]); kisi = itici(uz, s, { uzay: 1, kask: '#E3E9F2' }); kutu = sandik(uz, 1, Q.b); bas();
      },
      git: function (k, canli) { if (canli && k === 2) return; bas(); if (k) { O.K.it(); if (!canli) { t = 1.5; O.K.adim(1.5); O.ciz(); ciz(); } } },
      kare: function (dt) {
        if (!A.k) return; if (bekle > 1.2) { var e = bekle; bekle += dt; O.kare(dt); ver(uz, { opacity: A.sinir(Math.abs(bekle - 1.5) / .3, 0, 1).toFixed(3) }); if (e < 1.5 && bekle >= 1.5) { t = 0; ciz(); } if (bekle > 2.3) { bas(); O.K.it(); } return; }                    // ikisi birlikte baştan
        t += dt * .8; ciz(dt); O.hiz = .8; O.kare(dt); if ((Q.x1 + yol(t)) * Q.s > V.w + Q.b) { bekle += dt; if (bekle > 1.2) O.yenile(); }
      }
    };
  });

  /* ---- 8 ve 10. Kendi yolunu döşe: 6 parça zemin, itme, yük, tekerlek, Ay, rüzgâr, bayrak. Yol her ekranda 12 metredir. it: itme 0,5 ile 10 arası, kuvveti 2,5 katı ---- */
  var W = 12, ILK = 1.6, KUV = 2.5;
  A.deneme({
    ad: 'Kutunun kayacağı yol', bas: 'İt',
    sorular: ['Kendi yolunu döşe. Kurcala, bak ne oluyor.', 'Kutu bayrakta dursun. Kaç yol bulursun?', 'Yükü artır. Yine aynı yerde dursun. Olur mu?', 'Kutu yoldan çıkmadan buzda dursun. Olur mu?', 'Arkadaşına yol döşe: Nerede durur?'],
    kur: { it: 5, z: [1, 1, 0, 1, 2, 1], n: 1, teker: 0, ay: 0, ruzgar: 0, bayrak: 7.6 },
    kod: [['it', .5, 10, .25], ['z', 0, 2, 1, 6], ['n', 1, 3, 1], ['teker', 0, 1, 1], ['ay', 0, 1, 1], ['ruzgar', 0, 2, 1], ['bayrak', 3, 11.5, .1]],
    ayar: [{ ad: 'Kutu', k: 'n', sec: ['', '1', '2', '3'] }, { ad: 'Rüzgâr', k: 'ruzgar', sec: ['yok', 'arkadan', 'önden'] }, { ad: 'Tekerlek', k: 'teker' }, { ad: 'Ay', k: 'ay' }],
    kipirda: function (T) { return function (k) { T.sahne.kip = k * 2.5; T.sahne.ciz(); }; },          // yalnız çizim kıpırdar, durum değişmez
    sahne: function (T, o) {
      var D = T.D, G, svg, K, E, kat = {}, bek, son = null, S = T.sahne = {}, yel = 0;
      function X(m) { return G.x + m * G.s; }
      function mu(x) { var i = A.sinir(Math.floor(x / W * 6), 0, 5); return D.teker ? TEKER[D.z[i]] : ZEMIN[D.z[i]].mu; }
      function boy(f) { return 12 + f / 25 * G.ok; }                                                                              // iki ok da bu ölçekle çizilir
      function eser() { return D.ay ? 0 : [0, 1, -1][D.ruzgar]; }                                                                 // Ay'da hava yok, rüzgâr da yok
      function cip(m, renk) { var g = el('g', {}, svg), r = el('rect', { rx: G.yazi * .22, fill: renk }, g), t = A.yazi(g, 0, G.yazi * .35, m, { b: G.yazi, k: 700 }), w = (t.getComputedTextLength() || m.length * G.yazi * .6) + G.yazi * .6; ver(r, { x: -w / 2, y: -G.yazi * .62, width: w, height: G.yazi * 1.24 }); return { g: g, w: w, yer: function (x, y) { ver(g, { transform: 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')' }); } }; }
      S.degis = function (k) { if (!D.n) D.n = 1; if (!k) son = null; };                                                          // önceki denemenin izi ayar değişince de kalır: Neyin değiştiği görülsün
      S.boy = function (g, s) {
        G = g; svg = s; G.x = A.sinir(G.en * .012, 6, 18); G.s = (G.en - 2 * G.x) / W; G.ok = Math.min(G.en * .265, 330); G.kal = Math.max(A.sinir(G.s * .36, 14, 34), G.yazi * 1.24 + 5); G.alt = G.ince ? 54 : 60; G.y = Math.min(G.h - G.kal - G.alt, G.h * .7); G.b = Math.min(G.s * .9, (G.y - 8) / 3.05); G.kisi = G.b / .92; kat = {};
        kat.gok = el('g', {}, svg); kat.yel = el('path', { fill: 'none', stroke: R.mavi, 'stroke-width': G.ince ? 3 : 5, 'stroke-linecap': 'round', opacity: .55 }, svg); kat.yer = el('g', {}, svg); kat.onceki = el('g', {}, svg); kat.kisi = itici(svg, G.kisi); kat.kutu = el('g', {}, svg);
        kat.bayrak = el('g', {}, svg); var q = G.ince ? .62 : 1, sabit = T.kilitli('bayrak'); el('rect', { x: -24, y: -96 * q, width: 66, height: 110 * q, fill: 'transparent' }, kat.bayrak); A.cizgi(kat.bayrak, 'M0 0V' + -88 * q, 5 * q + 1); A.sekil(kat.bayrak, 'M0 ' + -88 * q + 'L' + 40 * q + ' ' + -74 * q + 'L0 ' + -58 * q + 'Z', sabit ? '#fff' : R.tut, 4 * q); if (!sabit) T.tut(kat.bayrak, { ad: 'Bayrak', cek: function (x) { T.koy('bayrak', (x - G.x) / G.s); T.degisti('bayrak'); }, tus: function (d) { T.koy('bayrak', D.bayrak + d * .5); T.degisti('bayrak'); } });
        kat.it = A.ok(svg, R.sari, A.sinir(G.b * .2, 8, 18)); kat.su = A.ok(svg, R.kirmizi, G.kal * .4); kat.ad = [cip('itme', '#FFE28F'), cip('sürtünme', '#F9C3CB')];
        kat.tut = T.tutamak(svg, { yon: 'yatay', ad: 'İtme', cek: function (x) { T.koy('it', (x - okBas() - 12 - G.r) / G.ok * 10); T.degisti('it'); }, tus: function (d) { T.koy('it', D.it + d * .5); T.degisti('it'); } });
        kat.pil = D.z.map(function (_, i) { var w = W / 6, kilit = T.kilitli('z' + i), d = A.dugme(svg, X((i + .5) * w), G.y + G.kal + G.alt / 2 + 1, '', function () { if (kilit) return; T.koy('z', (D.z[i] + 1) % 3, i); T.degisti('z'); }, { b: G.yazi, w: Math.min(w * G.s - 10, G.yazi * 5), renk: kilit ? '#D3DBE8' : '#8C9BB5' }); if (kilit) { d.g.removeAttribute('role'); d.g.removeAttribute('tabindex'); d.g.style.cursor = 'default'; } return d; });
      };
      function okBas() { return X(ILK) + G.b * .5 + 5; }
      S.hazir = function () {
        A.birak(bek); bek = null; K = kutu(); kat.kisi.gorun(D.ay ? { uzay: 1 } : null); kat.gok.textContent = ''; if (D.ay) { var r = A.sinir(G.s * .3, 14, 26); el('circle', { cx: X(W * .52), cy: r + 4, r: r, fill: '#8FB8EC', stroke: R.ink, 'stroke-width': 3 }, kat.gok); el('path', { d: 'M-14-6Q-6-16 4-12 8-4 0 0-10 4-14-6ZM4 8Q12 2 14 8 10 16 4 8Z', transform: 'translate(' + X(W * .52) + ' ' + (r + 4) + ') scale(' + r / 21 + ')', fill: '#8CCB9B' }, kat.gok); }
        kat.yer.textContent = ''; el('rect', { x: 0, y: G.y, width: G.en, height: G.kal + G.alt, fill: D.ay ? '#D4D4DA' : R.zemin }, kat.yer); D.z.forEach(function (z, i) { var a = i ? X(i * W / 6) : 0, b = i < 5 ? X((i + 1) * W / 6) : G.en; doku(kat.yer, a, b, G.y, G.kal, z); if (i) A.cizgi(kat.yer, 'M' + a + ' ' + G.y + 'v' + G.kal, 3); kat.pil[i].yaz(ZEMIN[z].ad); });
        kat.kutu.textContent = ''; E = sandik(kat.kutu, D.n, G.b, { teker: D.teker }); kat.onceki.textContent = ''; if (son) { var e = sandik(kat.onceki, son.n, G.b, { gri: true, teker: son.teker }); e.yer(X(son.x), G.y); A.yazi(kat.onceki, X(son.x), Math.max(G.yazi, G.y - G.b * (son.n * .94 + (son.teker ? .2 : 0) + .14)), 'önceki', { b: G.yazi, renk: '#5B6884' }); }
      };
      function kutu() { return Kayan({ x0: ILK, F: D.it * KUV, n: D.n, mu: mu, g: D.ay ? AYG : YER, ruzgar: eser() * .9 }); }
      /* sınama için: çizmeden sonuna kadar yürütür */
      S.hesap = function () { var k = kutu(), t = 0, y = k.x, adim = 0; k.it(); while (k.hal < 3 && k.x <= W + 1 && t < 90) { k.adim(.02); t += .02; adim = Math.max(adim, Math.abs(k.x - y)); y = k.x; } return { x: k.x, t: t, adim: adim, dur: k.hal === 3, cik: k.x > W + 1, takildi: k.hal === 3 && k.x < ILK + .05 }; };
      S.basla = function () { K.it(); }; S.yer = function () { return { x: K.x, v: K.v, hal: K.hal, dur: K.hal === 3, cik: K.x > W + 1, takildi: K.hal === 3 && K.x < ILK + .05 }; };
      S.ciz = function (dt) {
        var x = X(K.x), h = K.hal, git = h === 1 || h === 2, L = boy((D.it + (S.kip || 0)) * KUV), yy = G.y - G.b * .5, bas = x + G.b * .5 + 5, sl = K.sur ? boy(K.sur) : 0, yon = K.v < 0 ? 1 : -1; E.yer(x, G.y); ver(kat.bayrak, { transform: 'translate(' + X(D.bayrak) + ' ' + G.y + ')' });
        kat.kisi.ciz(X(Math.min(K.x, K.son)) - G.b * .5 - 34 * G.kisi * BOY, G.y, h === 0 || K.tutuldu ? 'bekle' : h === 1 ? 'it' : 'birak', dt, (K.x - ILK) * G.s, h === 1 && K.takildi > 0);
        kat.it.ciz(bas, yy, h < 2 ? L : 0, 0); kat.tut.g.style.display = h ? 'none' : ''; kat.tut.yer(okBas() + L + G.r, yy); kat.su.ciz(x, G.y + G.kal * .52, yon * sl, 0);
        kat.ad[0].g.style.display = h < 2 ? '' : 'none'; kat.ad[0].yer(bas + Math.max(L, kat.ad[0].w) / 2, yy - A.sinir(G.b * .2, 8, 18) * 1.25 - G.yazi * .72); kat.ad[1].g.style.display = git && x < G.en ? '' : 'none'; kat.ad[1].yer(x - yon * (kat.ad[1].w / 2 + 6), G.y + G.kal * .54);
      };
      S.kare = function (dt) {
        yel += dt; var r = eser(), d = ''; if (r) for (var i = 0; i < 5; i++) { var u = ((i * .23 + yel * (A.az ? 0 : .16)) % 1), px = (r === 1 ? u : 1 - u) * (G.en + 120) - 60, py = G.h * .06 + (i * 37 % 60) / 60 * Math.max(20, G.y - G.b * 1.6 - G.h * .06), L = G.ince ? 44 : 80; d += 'M' + px.toFixed(1) + ' ' + py.toFixed(1) + 'h' + r * L + 'M' + (px + r * (L - 12)).toFixed(1) + ' ' + (py - 8) + 'l' + r * 12 + ' 8 ' + -r * 12 + ' 8'; } ver(kat.yel, { d: d });
        if (!T.gidiyor || bek) return; if (K.hal === 3) return S.ciz(dt); K.adim(dt); S.ciz(dt);
        if (K.hal === 3) { var kipir = K.x > ILK + .05; son = kipir ? { x: K.x, n: D.n, teker: D.teker } : null; T.soyle(kipir ? 'Kutu durdu.' : 'Kutu kıpırdamadı.'); } else if (K.x > W + 1) { son = null; T.soyle('Kutu yoldan çıktı.'); bek = A.sonra(.9, T.hazir); }
      };
      return S;
    }
  }, { gorev: { soru: 'Halıları kaldırmadan kutu bayrağa nasıl varır?', kur: { it: 4, z: [1, 2, 2, 1, 1, 1], n: 2, bayrak: 7 }, kilit: ['z1', 'z2', 'bayrak'] } });

  /* ---- 9. Yürüyüş. Sürtünme varken ayağı yere tutunur. Kalkınca: yürüyorduysa aynı süratle kayıp gider, sonra dururken yürümeye çalışır, yerinde sayar. Özetle: sürtünme geri gelir, ayağı onu öne iten kırmızı okla görünür ---- */
  A.sahne('yuru', function (kok) {
    var svg = resim(kok), V, zem, kap, ic, ok, x = .2, z = 1, p = 0, v = 0, t = 0, hal = 'yuru', ac = 1, son;
    function hiz() { return 44 * V.s * 1.7; }                                                                                      // saniyede 1,7 adım: basan ayak yerde kaymaz
    function yerCiz() { zem.textContent = ''; doku(zem, -90, V.w + 90, V.y, V.k, z); }
    function ciz() {
      var kay = !z, u = Math.cos(p * Math.PI), a = basar(p, 2, 22), b = basar(p + 1, 2, 22), d = kay ? Math.sin(t * 6) * 5 : 0, X = x * V.w, f = ((p % 1) + 1) % 1, L = z && A.k === 2 && v > 1 && f > .5 ? 74 * V.s / 1.9 * Math.sin((f - .5) * 2 * Math.PI) : 0;
      var m = A.cocuk({ ust: '#7259B8', agiz: kay ? -1 : 1, kal: [0, -46], om: [kay ? 4 + d : 3, -78], el: kay ? [[-30, -74 - d], [34, -72 + d]] : [[u * -20 + 2, -46], [u * 20 + 4, -46]], ayak: [a, b] }); if (m !== son) { son = m; ic.innerHTML = m; }
      ver(kap, { transform: 'translate(' + X.toFixed(1) + ' ' + V.y + ')', opacity: ac.toFixed(3) }); var basan = Math.floor(p % 2) ? b : a; ok.ciz(X + basan[0] * V.s, V.y + V.k * .52, L, 0);
    }
    return {
      boy: function () { V = A.tuval(svg, [1240, 400], [480, 360]); V.y = V.dik ? 280 : 320; V.s = V.dik ? 1.5 : 1.9; V.k = V.dik ? 30 : 42; zem = el('g', {}, svg); kap = el('g', {}, svg); ic = el('g', { transform: 'scale(' + V.s + ')' }, kap); son = ''; ok = A.ok(svg, R.kirmizi, V.k * .4); kap.setAttribute('class', 'yuruyen'); yerCiz(); ciz(); }, cik: function () { x = .2; v = 0; },
      git: function (k, canli) {
        var e = k === 1 ? 0 : 1; if (e !== z) { z = e; yerCiz(); } if (!canli && (k || !v)) x = k ? .4 : .2; if (k === 1) { hal = canli && x > .02 && x < .98 ? 'kay' : 'say'; if (hal === 'say') { x = .4; v = 0; ac = canli ? 0 : 1; } } else { hal = 'yuru'; if (!k) v = hiz(); }
        ciz();
      },
      kare: function (dt) {
        if (A.az && !A.k) return; t += dt; ac = Math.min(1, ac + dt / .4); if (hal === 'yuru') v += (hiz() - v) * Math.min(1, dt * 5); x += v * dt / V.w; p += (hal === 'yuru' ? v / 44 / V.s : 2.6) * dt;
        if (hal === 'yuru' && x > 1.12) x = -.12; if (hal === 'kay' && x > 1.14) { hal = 'say'; x = .4; v = 0; ac = 0; } ciz();
      }
    };
  });

  $('#phet').onclick = function () { A.ac({ baslik: 'PhET: Kuvvet ve Hareket', phet: 'https://phet.colorado.edu/sims/html/forces-and-motion-basics/latest/forces-and-motion-basics_tr.html' }); };
  A.basla({ dosya: '__AD__', yol: ['Giriş', 'Kavramlar', 'Deney', 'Tartışma'] });
})();

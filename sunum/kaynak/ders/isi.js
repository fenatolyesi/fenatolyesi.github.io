/* Isı ve sıcaklık: slaytların sahneleri. Yerleri ve sözleri ders/isi.html içinde.
   Renkler: kırmızı ok akan ısıdır (kalınlığı bir saniyede geçen ısıyla orantılı); mavi, mor, pembe sırasıyla soğuk, ılık, sıcak demektir (termometre, su, evin içi). */
(function () {
  'use strict';
  var A = window.Sunum, R = A.renk, el = A.el, ver = A.ver, $ = A.$, sinir = A.sinir, NO = 0;
  var resim = function (kok) { return $('.resim svg', kok); }, f1 = function (v) { return v.toFixed(1); };
  var DUR = [[104, 165, 232], [183, 158, 226], [243, 128, 142]];
  /* sıcaklığın rengi. k: 0 soğuk, 1 sıcak; ak: beyaza ne kadar yakın (0..1) */
  function renk(k, ak) { k = sinir(k, 0, 1) * 2; var i = k < 1 ? 0 : 1, q = k - i, a = DUR[i], b = DUR[i + 1]; return 'rgb(' + a.map(function (v, n) { var c = v + (b[n] - v) * q; return Math.round(c + (255 - c) * (ak || 0)); }).join(',') + ')'; }
  var KOYU = [[47, 112, 205], [130, 92, 196], [222, 66, 94]];
  function koyu(k) { k = sinir(k, 0, 1) * 2; return k < 1 ? karis(KOYU[0], KOYU[1], k) : karis(KOYU[1], KOYU[2], k - 1); }
  function yaz(e, o) { for (var k in o) if (e['_' + k] !== o[k]) { e['_' + k] = o[k]; e.setAttribute(k, o[k]); } return e; }          // değişmeyen özelliği yeniden yazmaz
  function karis(a, b, k) { return 'rgb(' + a.map(function (v, i) { return Math.round(v + (b[i] - v) * k); }).join(',') + ')'; }
  function yaklas(v, h, dt, hiz) { return v + (h - v) * (1 - Math.exp(-dt * hiz)); }

  function ekle(o) { A.isi = A.isi || {}; for (var k in o) A.isi[k] = o[k]; }          // sinama/ders-isi.js bunlara bakar

  /* ---- ısı oku: boyu hep aynı kalır, kalınlığı değişir. ciz(x, y, boy, açı, kalınlık); eksi kalınlıkta ters yöne döner ---- */
  function akis(ust, kb) {
    var g = el('g', {}, ust), p = el('path', { fill: R.kirmizi, stroke: R.ink, 'stroke-linejoin': 'round' }, g); kb = kb || 1; g.style.display = 'none';
    return { g: g, ciz: function (x, y, L, aci, w) {
      if (w < 0) { x += Math.cos(aci * Math.PI / 180) * L; y += Math.sin(aci * Math.PI / 180) * L; aci += 180; w = -w; }
      if (w < .15 || L < 10) { g.style.display = 'none'; return; } g.style.display = ''; var sol = sinir((w - .15) / 2 / kb, 0, 1), u = Math.max(w, 4.2 * kb) / 2, s = u + sinir(4 * kb + w * .3, 0, 17 * kb), b = Math.min(s * 1.25, L * .5), m = L - b;
      yaz(p, { d: 'M0 ' + f1(-u) + 'H' + f1(m) + 'V' + f1(-s) + 'L' + f1(L) + ' 0L' + f1(m) + ' ' + f1(s) + 'V' + f1(u) + 'H0Z', 'stroke-width': f1(sinir(2.2 + w * .13, 2, 5) * Math.sqrt(kb)) }); yaz(g, { transform: 'translate(' + f1(x) + ' ' + f1(y) + ') rotate(' + aci + ')', opacity: sol.toFixed(2) });
    } };
  }
  /* ---- termometre: (x, y) haznenin ortası, boy: tepesine kadar, r: borunun yarı eni. yer(k): k'nin yüksekliği, ciz(k) ---- */
  function termo(ust, x, y, boy, r, w) {
    var g = el('g', { transform: 'translate(' + x + ' ' + y + ')' }, ust), Q = r * 1.75, c = Math.sqrt(Q * Q - r * r), bas = Q * 1.25, son = boy - r * 1.4, i, d = ''; w = w || 4;
    el('path', { d: 'M' + -r + ' ' + -c + 'V' + (r - boy) + 'A' + r + ' ' + r + ' 0 0 1 ' + r + ' ' + (r - boy) + 'V' + -c + 'A' + Q + ' ' + Q + ' 0 1 1 ' + -r + ' ' + -c + 'Z', fill: '#fff', stroke: R.ink, 'stroke-width': w * 2 }, g);
    var top = el('circle', { r: Q - w * .2 }, g), sut = el('rect', { x: -r * .52, width: r * 1.04 }, g); el('path', { d: 'M' + -r + ' ' + -c + 'V' + (r - boy) + 'A' + r + ' ' + r + ' 0 0 1 ' + r + ' ' + (r - boy) + 'V' + -c + 'A' + Q + ' ' + Q + ' 0 1 1 ' + -r + ' ' + -c + 'Z', fill: 'none', stroke: R.ink, 'stroke-width': w }, g);
    for (i = 1; i < 10; i++) d += 'M' + r + ' ' + f1(-bas - (son - bas) * i / 10) + 'h' + -r * (i % 5 ? .5 : .8); A.cizgi(g, d, Math.max(1.5, w * .45));
    var T = { g: g, x: x, yer: function (k) { return y - bas - (son - bas) * k; }, ters: function (Y) { return (y - bas - Y) / (son - bas); }, ciz: function (k) { var h = bas + (son - bas) * sinir(k, 0, 1); yaz(sut, { y: f1(-h), height: f1(h), fill: koyu(k) }); yaz(top, { fill: koyu(k) }); } }; T.ciz(.5); return T;
  }
  function suYol(x, ys, w, yb, r) { return 'M' + f1(x) + ' ' + f1(ys) + 'V' + f1(yb - r) + 'q0 ' + r + ' ' + r + ' ' + r + 'h' + f1(w - 2 * r) + 'q' + r + ' 0 ' + r + ' ' + -r + 'V' + f1(ys) + 'Z'; }
  function kapYol(x, y, w, yb, r) { return 'M' + x + ' ' + y + 'V' + (yb - r) + 'q0 ' + r + ' ' + r + ' ' + r + 'h' + (w - 2 * r) + 'q' + r + ' 0 ' + r + ' ' + -r + 'V' + y; }
  function topuz(ust, r, yatay) { var g = el('g', {}, ust); el('circle', { r: Math.max(34, r + 14), fill: 'transparent' }, g); el('circle', { r: r, fill: R.tut, stroke: R.ink, 'stroke-width': 4 }, g); A.cizgi(g, yatay ? 'M-7 0H7M-3-4-8 0-3 4M3-4 8 0 3 4' : 'M0-7V7M-4-3 0-8 4-3M-4 3 0 8 4 3', 2.6); g.koy = function (x, y) { ver(g, { transform: 'translate(' + f1(x) + ' ' + f1(y) + ')' }); }; return g; }
  /* alev: tabanı (x, y); h boyu, t zaman */
  function alev(ust, w) {
    var g = el('g', {}, ust), d = el('path', { fill: R.sari, stroke: R.ink, 'stroke-width': w || 4, 'stroke-linejoin': 'round' }, g), i = el('path', { fill: '#FFF3C4' }, g);
    function yol(W, h, s) { return 'M0 0C' + f1(-W * .66) + ' 0 ' + f1(-W * .62) + ' ' + f1(-h * .42) + ' ' + f1(-W * .22 + s * .4) + ' ' + f1(-h * .62) + 'C' + f1(-W * .06 + s * .6) + ' ' + f1(-h * .74) + ' ' + f1(s) + ' ' + f1(-h * .86) + ' ' + f1(s * 1.5) + ' ' + f1(-h) + 'C' + f1(W * .3 + s * .8) + ' ' + f1(-h * .72) + ' ' + f1(W * .66) + ' ' + f1(-h * .48) + ' ' + f1(W * .52) + ' ' + f1(-h * .24) + 'C' + f1(W * .42) + ' ' + f1(-h * .06) + ' ' + f1(W * .22) + ' 0 0 0Z'; }
    return { g: g, ciz: function (x, y, h, t) { if (h < 3) { g.style.display = 'none'; return; } g.style.display = ''; var n = A.az ? 0 : 1, W = Math.min(h * .72, 16 + h * .42), s = Math.sin(t * 5.1) * W * .09 * n, H = h * (1 + n * .05 * Math.sin(t * 7.3 + 1)); ver(d, { d: yol(W, H, s) }); ver(i, { d: yol(W * .5, H * .5, s * .5) }); yaz(g, { transform: 'translate(' + f1(x) + ' ' + f1(y) + ')' }); } };
  }
  /* buhar: üç kıvrım, yavaşça yükselir; k: ne kadar (0..1) */
  function buhar(ust, w) { var p = [0, 1, 2].map(function () { return el('path', { fill: 'none', stroke: '#B4C0D6', 'stroke-width': w || 5, 'stroke-linecap': 'round' }, ust); }); return { ciz: function (x, y, en, boy, k, t) { p.forEach(function (e, n) { var u = A.az ? .4 : (t * .22 + n * .37) % 1, X = x + (n - 1) * en, Y = y - u * boy * .55, d = '', i; for (i = 0; i <= 8; i++) d += (i ? 'L' : 'M') + f1(X + Math.sin(i * .9 + n * 2 + t * (A.az ? 0 : 1.4)) * boy * .06) + ' ' + f1(Y - i / 8 * boy * .42); ver(e, { d: d, opacity: (k * Math.sin(Math.PI * u) * .9).toFixed(2) }); }); } }; }

  function dur(o) { var q = { kal: [0, -53.2], om: [0, -85.2] }; for (var k in o) q[k] = o[k]; return A.cocuk(q); }          // dizleri düz, ayakta

  /* ---- hesap: köşegen üç sıralı denklem takımı (ısı denklemi geriye doğru çözülür, her adım boyunda kararlıdır) ---- */
  function coz(a, b, c, r) { var n = b.length, i, w; for (i = 1; i < n; i++) { w = a[i] / b[i - 1]; b[i] -= w * c[i - 1]; r[i] -= w * r[i - 1]; } r[n - 1] /= b[n - 1]; for (i = n - 2; i >= 0; i--) r[i] = (r[i] - c[i] * r[i + 1]) / b[i]; return r; }

  /* ---- 1. Kapak ve 12. Kapanış: tahta direk ile demir direk. Bir el tahtada rahatça durur, öteki demire dokunup çekilir ---- */
  function direkler(ust, x, y, s) {
    var g = el('g', { transform: 'translate(' + x + ' ' + y + ') scale(' + s + ')' }, ust), w = 5 / Math.max(1, s * .8);
    /* tahta direk, üstünde kuş yuvası */
    A.kutu(g, -66, -178, 24, 178, 2, '#DDB07A', w); A.cizgi(g, 'M-59-160v34M-50-120v44M-58-96v30M-50-40v28M-59-34v22', 2.4, '#A97B45'); A.sekil(g, 'M-78-176V-219L-54-236-30-219V-176Z', '#EBCB97', w); el('circle', { cx: -54, cy: -203, r: 8, fill: R.ink }, g); A.cizgi(g, 'M-54-188v5', 4); A.cizgi(g, 'M-87-214-54-238-21-214', 9 + w * 1.6); A.cizgi(g, 'M-87-214-54-238-21-214', 9, '#7D8FB3'); A.cizgi(g, 'M-85-221-54-243.500-23-221', 5 + w * 1.4); A.cizgi(g, 'M-85-221-54-243.500-23-221', 5, '#fff');
    /* demir direk, tepesinde fener */
    A.kutu(g, 45, -186, 12, 186, 2, '#8D9DBA', w); A.sekil(g, 'M38 0 41-20H61L64 0Z', '#8D9DBA', w); A.cizgi(g, 'M42-150H60M42-40H60', w); A.sekil(g, 'M39-186 34-222H68L63-186Z', '#FFF3C4', w); A.cizgi(g, 'M51-186V-222', 2.6); A.sekil(g, 'M29-222Q51-246 73-222Z', '#8D9DBA', w); A.cizgi(g, 'M36-231Q51-242 66-231', 5 + w * 1.4); A.cizgi(g, 'M36-231Q51-242 66-231', 5, '#fff');
    return el('g', {}, g);
  }
  function manzara(kok, yatay, dik) {
    var svg = resim(kok), t = 0, kisi, son = '';
    function ciz() {
      var q = A.az ? 1 : t % 6.2, k, e = A.yumusak, us = 0; if (q < .7) k = e(q / .7); else if (q < 1.7) k = 1; else if (q < 1.95) k = 1 - e((q - 1.7) / .25); else k = 0; if (q > 1.95 && q < 3.2) us = Math.sin((q - 1.95) * 16) * (3.2 - q) / 1.25;
      var b = -(q > .95 && q < 3.4 ? 1 : 0), x = 22 + 23 * k + us * 2.4, y = -62 - 4 * k + us * 1.6, m = dur({ ust: '#7259B8', agiz: b || 1, om: [-1 + k * 1.5 - (b && k < .5 ? 2 : 0), -84], el: [[-41, -70], [x, y - 4]], ayak: [[-9, 0], [9, 0]] }); if (m !== son) { son = m; kisi.innerHTML = m; }
    }
    return { boy: function () { var V = A.tuval(svg, yatay.boy, dik.boy), Q = V.dik ? dik : yatay; el('rect', { x: -900, y: Q.y, width: V.w + 1800, height: V.h * 2, fill: R.zemin }, svg); A.cizgi(svg, 'M-900 ' + Q.y + 'H' + (V.w + 900), 6); son = ''; kisi = direkler(svg, Q.x, Q.y, Q.s); ciz(); }, git: function () { t = 0; ciz(); }, kare: function (dt) { t += dt; ciz(); } };
  }
  A.sahne('kapak', function (kok) { return manzara(kok, { boy: [1366, 470], x: 960, y: 372, s: 1.55 }, { boy: [480, 400], x: 250, y: 270, s: 1.05 }); });
  A.sahne('kapanis', function (kok) { return manzara(kok, { boy: [1366, 420], x: 960, y: 306, s: 1.2 }, { boy: [480, 330], x: 250, y: 215, s: .84 }); });

  /* ---- 2. ve 4. İki gözlü su kabı: 2. ekranda bölme kalkar, 4. ekranda demir bölme durur ---- */
  var SIC = .82, SOG = .18;
  function kap2(svg, o) {
    var V = A.tuval(svg, [1240, 370], [480, 340]), K = V.dik ? { x: 24, w: 432, y: 108, ys: 136, yb: 318, tx: [108, 372], ty: 286, b: 270, r: 11 } : { x: 290, w: 660, y: 92, ys: 124, yb: 346, tx: [420, 820], ty: 304, b: 292, r: 13 }; K.V = V; K.cx = K.x + K.w / 2; K.bw = V.dik ? 14 : 20;
    if (o.gecis) { var gr = el('linearGradient', { id: 'gecis', x1: 0, x2: 1, y1: 0, y2: 0 }, el('defs', {}, svg)), i; K.dur = []; for (i = 0; i < 24; i++) K.dur.push(el('stop', { offset: i < 12 ? i / 11 * .499 : .501 + (i - 12) / 11 * .499 }, gr)); K.su = [el('path', { d: suYol(K.x, K.ys, K.w, K.yb, 18), fill: 'url(#gecis)' }, svg)]; }
    else K.su = [el('path', { d: 'M' + K.x + ' ' + K.ys + 'V' + (K.yb - 18) + 'q0 18 18 18H' + K.cx + 'V' + K.ys + 'Z' }, svg), el('path', { d: 'M' + (K.x + K.w) + ' ' + K.ys + 'V' + (K.yb - 18) + 'q0 18-18 18H' + K.cx + 'V' + K.ys + 'Z' }, svg)];
    A.cizgi(svg, 'M' + K.x + ' ' + K.ys + 'H' + (K.x + K.w), 3); K.buh = buhar(el('g', {}, svg), V.dik ? 4 : 5); K.iz = el('g', {}, svg); K.t = K.tx.map(function (x) { return termo(svg, x, K.ty, K.b, K.r, V.dik ? 3.5 : 4.5); }); var kes = 'bol' + NO++; el('rect', { x: K.cx - 40, y: 0, width: 80, height: K.yb + 10 }, el('clipPath', { id: kes }, svg)); K.bol = el('g', {}, el('g', { 'clip-path': 'url(#' + kes + ')' }, svg));
    A.kutu(K.bol, K.cx - K.bw / 2, K.y - 26, K.bw, K.yb - K.y + 26, 3, '#A9B6CC', V.dik ? 4 : 5); if (o.demir) A.cizgi(K.bol, 'M' + (K.cx - 1) + ' ' + (K.y - 8) + 'V' + (K.yb - 14), 2.4, '#7D8FB3'); A.cizgi(svg, kapYol(K.x, K.y, K.w, K.yb, 18), V.dik ? 5 : 6);
    K.ad = [A.yazi(svg, V.dik ? 168 : 520, K.yb - 22, 'sıcak', { b: V.dik ? 22 : 30, k: 700 }), A.yazi(svg, V.dik ? 312 : 720, K.yb - 22, 'soğuk', { b: V.dik ? 22 : 30, k: 700 })]; K.kat = el('g', {}, svg); return K;
  }
  A.sahne('isinma', function (kok) {
    var svg = resim(kok), K, C = [], bol = 0, faz = 0, t = 0, N = 60, TO = { yak: 11, bas: .04, son: .96, uzak: 120, yer: function (k) { return { x: K.tx[0] - (K.V.dik ? 22 : 28), y: K.t[0].yer(k), a: Math.PI }; }, w: 10 }, T = A.tahmin(svg, TO);
    ekle({ karisim: function () { return { C: C, faz: faz, sol: yerde(K.tx[0]), sag: yerde(K.tx[1]) }; } });
    /* yakın iki tahminin numarası üst üste binmesin: Sığmayan numara bir sütun sola geçer, çizgisi öndekilerin arkasından uzanır */
    function ayir() {
      var r = TO.r, S = [], L = Array.prototype.slice.call(K.kat.children); T.isaret.forEach(function (q, i) {
        var y = K.t[0].yer(q.k), n = 0, x, dy = 0; function dolu(s) { return s[0] === n && Math.abs(s[1] - y - dy) < 2 * r + 5; } while (n < (K.V.dik ? 1 : 4) && S.some(dolu)) n++; while (dy < 200 && S.some(dolu)) dy += 4; S.push([n, y + dy]); if (!n) return;          // sütun kalmayınca (dar telefon) numara biraz aşağı iner
        x = -r * 1.9 - n * (2 * r + 7); ver(L[i].children[0], { d: 'M12 0L' + (x + r * .7) + ' ' + dy }); ver(L[i].children[1], { cx: x, cy: dy }); ver(L[i].children[2], { x: x, y: dy + r * .42 }); K.kat.insertBefore(L[i], K.kat.firstChild);
      });
    }
    svg.addEventListener('pointerdown', function () { if (!A.k && K) ayir(); });
    function bas() { C = []; for (var i = 0; i < N; i++) C.push(i < N / 2 ? SIC : SOG); bol = 0; }
    function yerde(x) { return C[sinir(Math.round((x - K.x) / K.w * N - .5), 0, N - 1)]; }
    function ciz() {
      K.dur.forEach(function (s, i) { ver(s, { 'stop-color': renk(C[i < 12 ? Math.round(i / 11 * (N / 2 - 1)) : N / 2 + Math.round((i - 12) / 11 * (N / 2 - 1))]) }); }); K.t.forEach(function (q, n) { q.ciz(yerde(K.tx[n])); }); ver(K.bol, { transform: 'translate(0 ' + f1(-A.yumusak(bol) * (K.yb + 60)) + ')', opacity: sinir((.7 - bol) * 4, 0, 1).toFixed(2) });
      K.ad.forEach(function (a) { a.style.opacity = sinir(1 - bol * 2.5, 0, 1); }); K.iz.textContent = ''; if (faz > 1) { var y = K.t[0].yer(.5); el('path', { d: 'M' + (K.tx[0] + 26) + ' ' + y + 'H' + (K.tx[1] - 26), stroke: R.ink, 'stroke-width': 4, 'stroke-dasharray': '2 13', 'stroke-linecap': 'round' }, K.iz); }
      if (faz) A.cizgi(K.iz, 'M' + (K.tx[0] + 20) + ' ' + K.t[0].yer(SIC) + 'h22M' + (K.tx[1] - 20) + ' ' + K.t[1].yer(SOG) + 'h-22', 5, '#5B6884');
    }
    /* bölme kalkınca iki su birbirine karışır: ısı denklemi, toplam ısı hiç değişmez */
    function adim(dt) { if (bol < 1) bol = Math.min(1, bol + dt / .9); if (bol < .35) return; var r = sinir((bol - .35) * 1.6, 0, 1) * 800 * dt, n = Math.ceil(r / .4), i, B; r /= n; while (n--) { B = C.slice(); for (i = 0; i < N; i++) C[i] = B[i] + r * ((i ? B[i - 1] : B[i]) + (i < N - 1 ? B[i + 1] : B[i]) - 2 * B[i]); } }
    return {
      boy: function () { K = kap2(svg, { gecis: true }); TO.r = K.V.dik ? 15 : 22; bas(); faz = 0; ciz(); },
      git: function (k, canli) { bas(); faz = 0; if (k) { faz = 1; if (canli) A.beklet(); else { while (faz < 2) { adim(.02); if (yerde(K.tx[0]) - yerde(K.tx[1]) < .006) faz = 2; } } } T.ciz(K.kat); ayir(); ciz(); },
      kare: function (dt) { t += dt; K.buh.ciz(K.tx[0] - 10, K.ys - 12, K.V.dik ? 26 : 40, 60, Math.max(0, yerde(K.tx[0]) - .5) * 3, t); if (faz === 1) { adim(dt); if (yerde(K.tx[0]) - yerde(K.tx[1]) < .006) { faz = 2; A.goster(); } ciz(); } }
    };
  });
  A.sahne('bolme', function (kok) {
    var svg = resim(kok), K, T = [SIC, SOG], ok, tut = [], elle = false, faz = 0, t = 0, ac = 0, bekle = false, el_ = [false, false];          // ac: ok, Bekle denince yavaşça belirir; bekle: Siz deneyin, ilk dokunuşa kadar sıcak ve soğuk suyla bekler
    ekle({ bolme: function () { return T.slice(); } });
    function ciz() { K.su.forEach(function (s, n) { ver(s, { fill: renk(T[n]) }); K.t[n].ciz(T[n]); }); var L = K.V.dik ? 128 : 200; ok.ciz(K.cx - L / 2, K.V.dik ? 218 : 226, L, 0, ac * (T[0] - T[1]) * (K.V.dik ? 46 : 66)); K.ad.forEach(function (a) { a.style.opacity = elle ? 0 : sinir((Math.abs(T[0] - T[1]) - .3) * 8, 0, 1); }); tut.forEach(function (g, n) { g.style.display = elle ? '' : 'none'; g.koy(K.tx[n] + (n ? 1 : -1) * (K.V.dik ? 38 : 48), K.t[n].yer(T[n])); }); }
    return {
      boy: function () {
        K = kap2(svg, { demir: true }); ok = akis(K.kat, K.V.dik ? .8 : 1); tut = [0, 1].map(function (n) { var g = topuz(K.kat, K.V.dik ? 16 : 18); function koy(v) { T[n] = sinir(v, .03, .97); ciz(); } A.tut(svg, g, { ad: n ? 'Sağdaki suyun sıcaklığı' : 'Soldaki suyun sıcaklığı', al: function () { el_[n] = true; bekle = false; }, cek: function (x, y) { koy(K.t[n].ters(y)); }, tus: function (d) { koy(T[n] + d * .08); }, koy: function () { el_[n] = false; } }); return g; }); T = [SIC, SOG]; ciz();
      },
      git: function (k, canli) { if (k < 2 || !canli) T = [SIC, SOG]; el_ = [false, false]; elle = k > 1; faz = k ? 1 : 0; if (k !== 3 || !canli) bekle = k > 1; if (!k || !canli) ac = k ? 1 : 0; if (k === 1 && !canli) T = [.5, .5]; ciz(); },
      /* iki yanda eşit su: akan ısı sıcaklık farkıyla orantılı */
      kare: function (dt) { t += dt; K.buh.ciz(K.tx[0] - 10, K.ys - 12, K.V.dik ? 26 : 40, 60, Math.max(0, T[0] - .5) * 3, t); if (!faz) return; var eac = ac; ac = Math.min(1, ac + dt * 2); if (bekle) { if (SIC - T[0] > .001 || ac !== eac) { T = [yaklas(T[0], SIC, dt, 5), yaklas(T[1], SOG, dt, 5)]; ciz(); } return; } var d = (T[0] - T[1]) * (1 - Math.exp(-.52 * ac * dt)) / 2; if (!el_[0]) T[0] -= d; if (!el_[1]) T[1] += d; if (Math.abs(d) > 1e-6) ciz(); }
    };
  });

  /* ---- 3. Battaniye: oklar baştan kalın, battaniyenin altından ince çıkar ---- */
  A.sahne('battaniye', function (kok) {
    var svg = resim(kok), V, ok = [], Q, w = 0, h = 0, kar, t = 0;
    function ciz() { var s = Q.s; ok[0].ciz(Q.x + 16 * s, Q.y - 96 * s, 34 * s, -62, w * 22 * s / 3.3); ok[1].ciz(Q.x + 40 * s, Q.y - 34 * s, 34 * s, -8, w * 6.5 * s / 3.3); ok[2].ciz(Q.x - 40 * s, Q.y - 34 * s, 34 * s, 188, w * 6.5 * s / 3.3); }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 430], [480, 390]); Q = V.dik ? { x: 290, y: 350, s: 2.4, px: 14, py: 30, pw: 130, ph: 150 } : { x: 700, y: 392, s: 3.1, px: 270, py: 40, pw: 190, ph: 210 }; el('rect', { x: V.dik ? 0 : 200, y: Q.y, width: V.dik ? 480 : 840, height: 24, fill: '#DDB07A' }, svg); A.cizgi(svg, 'M' + (V.dik ? 0 : 200) + ' ' + Q.y + 'h' + (V.dik ? 480 : 840), 5);
        /* pencere: karlı gece */
        var kes = 'pen' + NO++; el('rect', { x: Q.px, y: Q.py, width: Q.pw, height: Q.ph, rx: 6 }, el('clipPath', { id: kes }, svg)); A.kutu(svg, Q.px, Q.py, Q.pw, Q.ph, 6, '#5E74AE', 0); var ic = el('g', { 'clip-path': 'url(#' + kes + ')' }, svg); el('circle', { cx: Q.px + Q.pw * .72, cy: Q.py + Q.ph * .24, r: Q.pw * .1, fill: '#FFF3C4' }, ic); el('path', { d: 'M' + (Q.px - 5) + ' ' + (Q.py + Q.ph * .8) + 'q' + Q.pw * .3 + ' ' + -Q.ph * .12 + ' ' + Q.pw * .6 + ' 0t' + Q.pw * .6 + ' 0V' + (Q.py + Q.ph + 5) + 'H' + (Q.px - 5) + 'Z', fill: '#fff' }, ic); kar = el('path', { stroke: '#fff', 'stroke-width': V.dik ? 6 : 8, 'stroke-linecap': 'round' }, ic); A.kutu(svg, Q.px, Q.py, Q.pw, Q.ph, 6, 'none', 6); A.cizgi(svg, 'M' + (Q.px + Q.pw / 2) + ' ' + Q.py + 'v' + Q.ph + 'M' + Q.px + ' ' + (Q.py + Q.ph / 2) + 'h' + Q.pw, 5); A.kutu(svg, Q.px - 14, Q.py + Q.ph - 2, Q.pw + 28, 14, 4, '#fff', 5);
        /* sarınmış çocuk */
        ok = [akis(svg, V.dik ? .8 : 1), akis(svg, V.dik ? .8 : 1), akis(svg, V.dik ? .8 : 1)]; var g = el('g', { transform: 'translate(' + Q.x + ' ' + Q.y + ') scale(' + Q.s + ')' }, svg), c = el('g', {}, g); c.innerHTML = A.cocuk({ ust: '#7259B8', kal: [0, -40], om: [0, -46], el: [[-6, -28], [6, -28]], ayak: [[-5, 0], [5, 0]] }); var o = 5 / Q.s;
        A.sekil(g, 'M-17-54C-36-50-44-26-49-5Q-50 1-44 1H44Q50 1 49-5C44-26 36-50 17-54Q8-45 0-45T-17-54Z', '#2A9D8F', o); [['M-46-13Q0-4 46-13', 5.5], ['M-43-24Q0-15 43-24', 2.2]].forEach(function (z) { ver(A.cizgi(g, z[0], z[1], '#8FD0C6'), { 'stroke-linecap': 'butt' }); }); A.cizgi(g, 'M2-45Q16-28 11 0M-17-54Q-9-36 2-34M-26-36Q-33-22-34-9M28-36Q34-22 34-9', o * .8); A.sekil(g, 'M-17-54C-36-50-44-26-49-5Q-50 1-44 1H44Q50 1 49-5C44-26 36-50 17-54Q8-45 0-45T-17-54Z', 'none', o); ciz();
      },
      git: function (k, canli) { h = k; if (!canli) w = k; ciz(); },
      kare: function (dt) { t += dt; if (Math.abs(w - h) > .002) { w = yaklas(w, h, dt, 3); ciz(); } var d = '', i; for (i = 0; i < 12; i++) { var u = (i * .37 + (A.az ? 0 : t * .06) * (1 + i % 3 * .3)) % 1; d += 'M' + f1(Q.px + ((i * 61 % 100) / 100 + Math.sin(u * 6 + i) * .03) * Q.pw) + ' ' + f1(Q.py + u * Q.ph) + 'h.01'; } ver(kar, { d: d }); }
    };
  });

  /* ---- 5. Az su, çok su. Sıcaklık = verilen ısı / su miktarı; kaynayınca artmaz. T: 0,15 musluk suyu, 0,95 kaynama ---- */
  var MUS = .15, KAY = .95;
  A.sahne('ocak', function (kok) {
    var svg = resim(kok), V, L = [], elle = false, yanik = false, t = 0, sure = 0, dug; ekle({ ocak: function () { return L; } });
    function kur() { L.forEach(function (q) { q.T = MUS; q.a = 0; }); yanik = false; sure = 0; }
    function adim(q, dt) { q.a = yaklas(q.a, yanik ? q.P : 0, dt, 7); q.T = Math.min(KAY, q.T + q.a * .058 * dt / q.m); }
    function ciz(q) {
      var P = q.P_, ys = P.yb - 8 - q.m * (P.yb - P.yk - 26); ver(q.su, { d: suYol(q.cx - P.w / 2, ys, P.w, P.yb, 20), fill: renk(q.T) }); ver(q.cz, { d: 'M' + (q.cx - P.w / 2) + ' ' + f1(ys) + 'h' + P.w }); q.t.ciz(q.T); var bek = elle && !yanik; q.al.ciz(q.cx, P.y0 - P.o, (bek ? Math.max(q.a, q.P) : q.a) * P.f, t + q.no); q.al.g.style.opacity = bek ? .3 : 1; q.ok.ciz(q.cx - P.w * .3, P.yb + P.g * .62, P.g * 1.15, -90, q.a * P.k);
      q.ts.style.display = q.ta.style.display = elle ? '' : 'none'; q.ts.koy(q.cx - P.w / 2, ys); var fy = P.y0 - P.o - 6 - (q.P - .3) / 1.7 * P.fs; q.ta.koy(q.cx + P.w / 2 + (V.dik ? 4 : 26), fy); q.ray.style.display = elle ? '' : 'none';
      var d = '', i, b = q.kay || 0; if (b > .02) for (i = 0; i < 9; i++) { var u = (t * .9 + i * .37) % 1; d += 'M' + f1(q.cx + ((i * 47 % 90) / 90 - .5) * P.w * .8) + ' ' + f1(P.yb - 12 - u * Math.max(0, P.yb - 20 - ys)) + 'h.01'; } ver(q.kab, { d: d, opacity: b.toFixed(2) }); q.buh.ciz(q.cx - P.w * .12, ys - 14, P.w * .16, 70, sinir((q.T - .55) * 2.4, 0, 1), t + q.no);
    }
    function yap(n) {
      var P = V.dik ? { w: 150, yk: 118, yb: 262, y0: 362, g: 52, o: 14, f: 44, fs: 60, k: 13, tr: 10 } : { w: 250, yk: 104, yb: 296, y0: 404, g: 58, o: 16, f: 54, fs: 84, k: 18, tr: 12 }, cx = V.dik ? [112, 340][n] : [340, 880][n], q = { P_: P, cx: cx, no: n, m: n ? .9 : .3, P: 1, T: MUS, a: 0 };
      A.kutu(svg, cx - 34, P.y0 - P.o, 68, P.o, 4, '#7D8FB3', 4); A.cizgi(svg, 'M' + (cx - P.w / 2 + 14) + ' ' + (P.yb + 4) + 'V' + P.y0 + 'M' + (cx + P.w / 2 - 14) + ' ' + (P.yb + 4) + 'V' + P.y0, 6); q.al = alev(svg, 4);
      q.su = el('path', {}, svg); q.kab = el('path', { stroke: '#fff', 'stroke-width': V.dik ? 7 : 10, 'stroke-linecap': 'round' }, svg); q.cz = A.cizgi(svg, '', 3); q.buh = buhar(el('g', {}, svg), V.dik ? 4 : 5); q.t = termo(svg, cx + P.w * .24, P.yb - 28, V.dik ? 226 : 262, P.tr, V.dik ? 3.5 : 4.5); A.cizgi(svg, kapYol(cx - P.w / 2, P.yk, P.w, P.yb, 20), V.dik ? 5 : 6); A.cizgi(svg, 'M' + (cx - P.w / 2 - 12) + ' ' + P.yk + 'h12M' + (cx + P.w / 2) + ' ' + P.yk + 'h12', V.dik ? 5 : 6); q.ok = akis(svg, V.dik ? .75 : 1);
      q.ray = A.cizgi(svg, 'M' + (cx + P.w / 2 + (V.dik ? 4 : 26)) + ' ' + (P.y0 - P.o - 6) + 'v' + -P.fs, 5, '#B9C5DA'); q.ts = topuz(svg, V.dik ? 15 : 18); q.ta = topuz(svg, V.dik ? 15 : 18);
      function su(m) { m = sinir(m, .22, 1); if (m > q.m) q.T = (q.T * q.m + MUS * (m - q.m)) / m; q.m = m; ciz(q); } function ates(p) { q.P = sinir(p, .3, 2); ciz(q); }          // eklenen su musluk suyudur
      A.tut(svg, q.ts, { ad: (n ? 'Sağdaki' : 'Soldaki') + ' su', cek: function (x, y) { su((P.yb - 8 - y) / (P.yb - P.yk - 26)); }, tus: function (d) { su(q.m + d * .06); } }); A.tut(svg, q.ta, { ad: (n ? 'Sağdaki' : 'Soldaki') + ' ateş', cek: function (x, y) { ates(.3 + (P.y0 - P.o - 6 - y) / P.fs * 1.7); }, tus: function (d) { ates(q.P + d * .15); } }); L.push(q);
    }
    function dugYaz() { dug.yaz(yanik ? 'Baştan' : 'Yak'); dug.g.style.display = elle ? '' : 'none'; }
    return {
      boy: function () { V = A.tuval(svg, [1240, 410], [480, 370]); L = []; A.cizgi(svg, V.dik ? 'M10 362H470' : 'M150 404H1090', 5); yap(0); yap(1); dug = A.dugme(svg, V.dik ? 226 : 610, V.dik ? 36 : 210, 'Yak', function () { if (yanik) kur(); else yanik = true; dugYaz(); }, { b: V.dik ? 24 : 32, w: V.dik ? 104 : 150 }); kur(); L.forEach(ciz); dugYaz(); },
      git: function (k, canli) { var e = k > 1; if (e !== elle || !canli || k < 2) { kur(); L.forEach(function (q, n) { q.m = n ? .9 : .3; q.P = 1; q.kay = 0; }); } elle = e; if (k === 1) { yanik = true; if (!canli) { L.forEach(function (q) { for (var i = 0; i < 250; i++) adim(q, .02); q.a = 0; }); yanik = false; sure = 9; } } dugYaz(); L.forEach(ciz); },
      kare: function (dt) { t += dt; if (A.k === 1) { sure += dt; if (sure > 5) yanik = false; } L.forEach(function (q) { adim(q, dt); q.kay = yaklas(q.kay || 0, q.T >= KAY - .001 && q.a > .1 ? 1 : 0, dt, 4); ciz(q); }); }
    };
  });

  /* ---- 6. Kaşık: ince çubukta ısı denklemi (gerçek iletkenlikler, sapın kalınlığı, yüzeyden havaya giden pay). Zaman 170 kat hızlı ---- */
  var KASIK = [{ ad: 'demir', k: 50, c: 3.6e6, P: .024, S: 2e-5, r: '#A9B6CC', i: '#7D8FB3' }, { ad: 'tahta', k: .15, c: .8e6, P: .034, S: 6e-5, r: '#DDB07A', i: '#A97B45' }, { ad: 'gümüş', k: 420, c: 2.45e6, P: .024, S: 2e-5, r: '#E9EEF6', i: '#B4C0D6' }, { ad: 'plastik', k: .2, c: 1.8e6, P: .034, S: 6e-5, r: '#8CCB9B', i: '#5FA574' }], BOY = .13, KN = 39, ERI = .2;
  function Sap(no) {
    var m = KASIK[no], dx = BOY / KN, Q = { T: [], akis: 0 }, i; for (i = 0; i < KN; i++) Q.T[i] = 0;
    Q.adim = function (h, dip) { var a = [], b = [], c = [], r = [], C = m.c * m.S * dx / h, g = m.k * m.S / dx, y = 10 * m.P * dx; for (i = 0; i < KN; i++) { a[i] = i ? -g : 0; c[i] = i < KN - 1 ? -g : 0; b[i] = C + y + (i ? g : 2 * g) + (i < KN - 1 ? g : 0); r[i] = C * Q.T[i] + (i ? 0 : 2 * g * dip); } Q.T = coz(a, b, c, r); Q.akis = 2 * g * (dip - Q.T[0]); };
    Q.yerde = function (x) { var u = x / dx - .5, j = sinir(Math.floor(u), 0, KN - 2); return Q.T[j] + (Q.T[j + 1] - Q.T[j]) * sinir(u - j, 0, 1); }; return Q;
  }
  /* Siz deneyin: yağın yerini ve kaşığın maddesini çocuk seçer, suyu kendisi doldurur. Topuz hiç kaybolmaz: Yağ düştükten sonra çekilince aynı sapa yeni yağ gelir */
  A.sahne('kasik', function (kok) {
    var svg = resim(kok), V, L = [], elle = false, dolu = false, t = 0, dug; ekle({ kasik: function () { return L; } });
    function yeniYag(q) { q.hal = 0; q.e = 0; q.v = 0; q.y = null; q.bel = .3; }          // bel: yeni yağ büyüyerek belirir
    function bas(q) { q.S = Sap(q.z); if (q.hal || q.e) yeniYag(q); }
    function sapCiz(q) {          // madenin sapı boyna doğru incelir, tahta ile plastiğinki düzdür
      var P = q.P, m = KASIK[q.z], x = q.cx, ince = m.S < 3e-5, a = P.e * (ince ? .66 : .6), e = P.e * (ince ? .36 : .56), u = P.y0 + 8, w = P.e * 1.3, yb = P.yb - 10, h = yb - u, n = function (X, Y) { return f1(x + X) + ' ' + f1(Y) + ' '; };
      var d = 'M' + n(-e, u) + 'L' + n(-a, P.u + a) + 'A' + a + ' ' + a + ' 0 0 1 ' + n(a, P.u + a) + 'L' + n(e, u) + 'C' + n(e, u + h * .16) + n(w, u + h * .2) + n(w, u + h * .56) + 'C' + n(w, u + h * .84) + n(w * .56, yb) + n(0, yb) + 'S' + n(-w, u + h * .84) + n(-w, u + h * .56) + 'C' + n(-w, u + h * .2) + n(-e, u + h * .16) + n(-e, u) + 'Z';
      q.kas.textContent = ''; el('path', { d: d, fill: m.r }, q.kas); if (q.z === 1) A.cizgi(q.kas, 'M' + (x - 5) + ' ' + (P.u + 26) + 'v44M' + (x + 6) + ' ' + (P.u + 60) + 'v60M' + (x - 6) + ' ' + (P.u + 130) + 'v40', 2.4, m.i); else A.cizgi(q.kas, 'M' + f1(x - a * .4) + ' ' + (P.u + 18) + 'L' + f1(x - e * .4) + ' ' + (P.y0 - 8), 2.6, m.i); el('ellipse', { cx: x, cy: f1(u + h * .58), rx: f1(w * .6), ry: f1(h * .27), fill: m.i, opacity: .55 }, q.kas); el('path', { d: d, fill: 'url(#' + q.id + ')' }, q.kas); A.sekil(q.kas, d, 'none', V.dik ? 4 : 5);
    }
    function xy(q, x) { return q.P.y0 - x / BOY * (q.P.y0 - q.P.u); }
    function yap(n) {
      var P = V.dik ? { u: 26, y0: 262, yb: 346, w: 128, e: 20, by: 377 } : { u: 14, y0: 276, yb: 366, w: 200, e: 24, by: 404 }, q = { P: P, cx: V.dik ? [120, 360][n] : [360, 880][n], z: n, x: .1, no: n, id: 'sap' + n, su: 0, w: 0, leke: 0, hal: 0, e: 0, v: 0, y: null, bel: 1, gor: [] }, gr = el('linearGradient', { id: q.id, gradientUnits: 'userSpaceOnUse', x1: 0, x2: 0, y1: P.y0, y2: P.u }, el('defs', {}, svg)), i; q.dur = []; for (i = 0; i <= 12; i++) { q.gor.push(0); q.dur.push(el('stop', { offset: i / 12, 'stop-color': '#EE5F73', 'stop-opacity': 0 }, gr)); } bas(q);
      q.sup = el('path', { fill: renk(.95) }, svg); q.kas = el('g', {}, svg); q.on = el('path', { fill: renk(.95), opacity: .4 }, svg); q.cz = A.cizgi(svg, '', 3); q.yagsu = el('path', { stroke: '#FFDF7E', 'stroke-width': V.dik ? 7 : 9, 'stroke-linecap': 'round' }, svg); q.buh = buhar(el('g', {}, svg), V.dik ? 4 : 5); A.cizgi(svg, kapYol(q.cx - P.w / 2, P.y0 - 24, P.w, P.yb, 20), V.dik ? 5 : 6); A.cizgi(svg, 'M' + (q.cx + P.w / 2) + ' ' + (P.y0 + 8) + 'c' + P.w * .28 + '-6 ' + P.w * .28 + ' 58 0 52', V.dik ? 5 : 6);
      q.ok = akis(svg, V.dik ? .75 : 1); q.iz = el('path', { fill: 'none', stroke: '#8C9BB5', 'stroke-width': 3, 'stroke-dasharray': '6 6' }, svg); q.yag = el('path', { fill: '#FFDF7E', stroke: R.ink, 'stroke-width': V.dik ? 4 : 5, 'stroke-linejoin': 'round' }, svg); q.tut = topuz(svg, V.dik ? 15 : 18);
      function koy(v) { q.x = sinir(v, .006, .122); ciz(q); } A.tut(svg, q.tut, { ad: (n ? 'Sağdaki' : 'Soldaki') + ' yağ', al: function () { q.tutulu = true; if (q.hal) yeniYag(q); }, cek: function (x, y) { koy((P.y0 - y) / (P.y0 - P.u) * BOY); }, tus: function (d) { koy(q.x + d * .008); }, koy: function () { q.tutulu = false; } });
      q.dug = A.dugme(svg, q.cx, P.by, KASIK[q.z].ad, function () { q.z = (q.z + 1) % 4; q.dug.yaz(KASIK[q.z].ad); bas(q); sapCiz(q); ciz(q); }, { b: V.dik ? 23 : 32, w: V.dik ? 126 : 176 }); sapCiz(q); L.push(q);
    }
    function ciz(q) {
      var P = q.P, ys = P.yb - 8 - q.su * (P.yb - 8 - P.y0), k = V.dik ? .8 : 1, su = q.su > .01 ? suYol(q.cx - P.w / 2, ys, P.w, P.yb, 20) : ''; q.dur.forEach(function (s, i) { yaz(s, { 'stop-opacity': sinir(q.gor[i] * .95, 0, .95).toFixed(3) }); });
      yaz(q.sup, { d: su }); yaz(q.on, { d: su }); yaz(q.cz, { d: su ? 'M' + (q.cx - P.w / 2) + ' ' + f1(ys) + 'h' + P.w : '' });
      q.ok.ciz(q.cx - P.e * 1.25 - 26 * k, P.y0 - 14, 92 * k, -90, q.w); var yy = xy(q, q.x), y = q.y === null ? yy : q.y, b = 1 - q.e * .35, g = 23 * k * (1 + q.e * .15) * (.4 + .6 * q.bel), h = 15 * k * b * q.bel, dam = q.hal === 1 ? 14 * k : 26 * k * q.e, r = 5 * q.bel;
      yaz(q.yag, { d: q.hal === 2 ? '' : 'M' + f1(q.cx - g) + ' ' + f1(y - h + r) + 'q0-' + f1(r) + ' ' + f1(r) + '-' + f1(r) + 'H' + f1(q.cx + g - r) + 'q' + f1(r) + ' 0 ' + f1(r) + ' ' + f1(r) + 'V' + f1(y + h - r) + 'q0 ' + f1(r) + '-' + f1(r) + ' ' + f1(r) + 'h' + f1(-g * .5) + 'q-2 ' + f1(dam) + ' ' + f1(-g * .45) + ' ' + f1(dam) + 'T' + f1(q.cx - g * .3) + ' ' + f1(y + h) + 'H' + f1(q.cx - g + r) + 'q-' + f1(r) + ' 0-' + f1(r) + '-' + f1(r) + 'Z' }); yaz(q.yagsu, { d: q.leke > .01 ? 'M' + f1(q.cx - P.e - 12 - 26 * k * q.leke) + ' ' + f1(ys) + 'H' + f1(q.cx - P.e - 12) + 'M' + f1(q.cx + P.e + 12) + ' ' + f1(ys) + 'h' + f1(22 * k * q.leke) : '' });
      yaz(q.iz, { d: elle && q.hal === 2 ? 'M' + f1(q.cx - 23 * k) + ' ' + f1(yy - 15 * k) + 'h' + 46 * k + 'v' + 30 * k + 'h' + -46 * k + 'Z' : '' });          // düşen yağın yeri
      q.tut.style.display = elle ? '' : 'none'; q.tut.koy(q.cx + 25 * k + (V.dik ? 22 : 28), yy); q.dug.g.style.display = elle ? '' : 'none'; q.buh.ciz(q.cx + P.w * .3, ys - 12, P.w * .1, 60, sinir(q.su * 4 - 3, 0, 1) * .9, t + q.no);
    }
    function adim(q, dt) {
      q.su = dolu ? Math.min(1, q.su + dt / .9) : Math.max(0, q.su - dt / .6); var sic = dolu && q.su > .6, n = 4, i; if (sic) while (n--) q.S.adim(170 * dt / 4, 1); q.w = yaklas(q.w, sic ? Math.min(44, q.S.akis * 1750) * (V.dik ? .72 : 1) : 0, dt, 5); for (i = 0; i < 13; i++) q.gor[i] = yaklas(q.gor[i], q.S.yerde(i / 12 * BOY), dt, 9); q.bel = yaklas(q.bel, 1, dt, 9); if (!dolu) q.leke = Math.min(q.leke, q.su);
      if (!q.hal) { if (q.tutulu) return; var s = q.S.yerde(q.x) - ERI; if (s > 0) q.e = Math.min(1, q.e + dt * (.35 + s * 3)); if (q.e >= 1) { q.hal = 1; q.y = xy(q, q.x); q.v = 20; } } else if (q.hal === 1) { q.v = Math.min(300, q.v + 380 * dt); q.y += q.v * dt; if (q.y > q.P.y0 - 6) q.hal = 2; } else if (sic) q.leke = Math.min(1, q.leke + dt * 2);
    }
    function doldur(v) { dolu = v; if (!v) L.forEach(bas); dug.yaz(v ? 'Baştan' : 'Doldur'); }
    return {
      boy: function () { V = A.tuval(svg, [1240, 430], [480, 396]); L = []; A.cizgi(svg, V.dik ? 'M10 350H470' : 'M150 371H1090', 5); yap(0); yap(1); dug = A.dugme(svg, V.dik ? 246 : 640, V.dik ? 150 : 180, 'Doldur', function () { doldur(!dolu); }, { b: V.dik ? 24 : 32, w: V.dik ? 112 : 160 }); L.forEach(ciz); },
      git: function (k, canli) {
        if (k !== 3 || !canli) { L.forEach(function (q, n) { if (q.z !== n) { q.z = n; q.dug.yaz(KASIK[n].ad); sapCiz(q); } q.x = .1; bas(q); }); doldur(k === 1 || k === 3); }          // Siz deneyin boş bardakla başlar, çocuk doldurur
        elle = k > 1; dug.g.style.display = elle ? '' : 'none'; if (!canli) L.forEach(function (q) { var i; q.bel = 1; q.w = q.leke = 0; if (dolu) for (i = 0; i < 600; i++) adim(q, .02); else { q.su = 0; for (i = 0; i < 13; i++) q.gor[i] = 0; } }); L.forEach(ciz);
      },
      kare: function (dt) { t += dt; L.forEach(function (q) { adim(q, dt); ciz(q); }); }
    };
  });

  /* ---- 7. El: demirle tahta aynı sıcaklıkta. Ölç: Termometreler oturana dek başlık ilk soruda kalır, sonra "Termometre aynı" olur. Dokununca iki yana da ısı akar; tahtanın yüzü hemen ısınır, akış kısılır; demir ısıyı içine taşır, akış sürer.
     Akış = fark / (derinin direnci + maddenin direnci), maddenin direnci kök(pi t / (k rho c)) ile büyür ---- */
  A.sahne('el', function (kok) {
    var svg = resim(kok), bas = A.$$('h2', kok), V, Q, kisi, ok, ter, leke, t = 0, faz = 0, k = 0, olc = 0, w = [0, 0], son = '', ODA = .4;
    ekle({ el: function () { return { t: t, w: w.slice(), guc: guc, ter: ODA * A.yumusak((olc - .2) / .8) }; } }); var ISIL = [.13 * .8e6, 50 * 3.6e6];          // tahta, demir: k rho c
    function baslik(oldu) { bas[0].hidden = oldu; bas[1].hidden = !oldu; }
    function guc(n, s) { return 1 / (1 + Math.sqrt(Math.PI * s * 6 / ISIL[n]) / .01); }
    function ciz() {
      var s = Q.s, u = A.yumusak(k), m = dur({ ust: '#7259B8', agiz: k > .9 ? (t > .5 ? -1 : 0) : 1, el: [[-12 - 32 * u, -38 - 32 * u], [12 + 32 * u, -38 - 32 * u]], ayak: [[-9, 0], [9, 0]] }); if (m !== son) { son = m; kisi.innerHTML = m; }
      [0, 1].forEach(function (n) { var y = n ? 1 : -1; ok[n].ciz(Q.x + y * (Q.b + 6), Q.y - 70 * s, Q.L, n ? 0 : 180, w[n] * Q.k); ver(leke[n], { r: f1((n ? 1.15 : .42) * Q.L * sinir(Math.sqrt(t / 5), 0, 1) + .1), opacity: (k >= 1 ? sinir(t * 1.5, 0, 1) * (n ? .4 : .95) : 0).toFixed(2) }); });
      ter.forEach(function (q) { q.ciz(ODA * A.yumusak((olc - .2) / .8)); q.g.style.opacity = sinir(olc * 5, 0, 1); });
    }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 420], [480, 400]); Q = V.dik ? { x: 240, y: 372, s: 1.85, b: 82, W: 150, h: 250, L: 82, k: 26, tb: 190 } : { x: 620, y: 400, s: 2.55, b: 113, W: 270, h: 330, L: 128, k: 40, tb: 250 }; var x0 = Q.x - Q.b - Q.W, x1 = Q.x + Q.b, yt = Q.y - Q.h, i, d = '', no = NO++; leke = [];
        [x0, x1].forEach(function (x, n) {
          el('rect', { x: x, y: yt, width: Q.W, height: Q.h, rx: 6, fill: n ? '#A9B6CC' : '#DDB07A' }, svg); if (n) { d = ''; for (i = 0; i < 2; i++) d += 'M' + (x + 16 + i * (Q.W - 32)) + ' ' + (yt + 18) + 'h.01M' + (x + 16 + i * (Q.W - 32)) + ' ' + (Q.y - 18) + 'h.01'; A.cizgi(svg, d, 11, '#7D8FB3'); } else { d = ''; for (i = 1; i < 4; i++) d += 'M' + (x + Q.W * i / 4) + ' ' + yt + 'v' + Q.h; for (i = 0; i < 8; i++) d += 'M' + (x + Q.W * (i % 4 + .5) / 4 + (i % 3 - 1) * 5) + ' ' + (yt + 26 + i * 37 % (Q.h - 90)) + 'v' + (26 + i * 13 % 24); A.cizgi(svg, d, 2.6, '#A97B45'); }
          var gr = el('radialGradient', { id: 'leke' + no + n }, el('defs', {}, svg)); el('stop', { offset: 0, 'stop-color': '#EE5F73' }, gr); el('stop', { offset: 1, 'stop-color': '#EE5F73', 'stop-opacity': 0 }, gr); el('rect', { x: x, y: yt, width: Q.W, height: Q.h, rx: 6 }, el('clipPath', { id: 'kes' + no + n }, svg)); leke.push(el('circle', { cx: n ? x : x + Q.W, cy: Q.y - 70 * Q.s, r: 1, fill: 'url(#leke' + no + n + ')' }, el('g', { 'clip-path': 'url(#kes' + no + n + ')' }, svg))); A.kutu(svg, x, yt, Q.W, Q.h, 6, 'none', 5);
          A.yazi(svg, x + Q.W / 2, yt - 12, n ? 'demir' : 'tahta', { b: V.dik ? 23 : 32, k: 700 });
        });
        A.cizgi(svg, 'M' + (x0 - 40) + ' ' + Q.y + 'H' + (x1 + Q.W + 40), 5); var tk = V.dik ? 28 : 46; ter = [x0 + tk, x1 + Q.W - tk].map(function (x) { return termo(svg, x, Q.y - (V.dik ? 34 : 44), Q.tb, V.dik ? 10 : 13, V.dik ? 3.5 : 4.5); }); ok = [akis(svg, V.dik ? .8 : 1), akis(svg, V.dik ? .8 : 1)]; kisi = el('g', { transform: 'translate(' + Q.x + ' ' + Q.y + ') scale(' + Q.s + ')' }, svg); son = ''; ciz();
      },
      git: function (n, canli) { faz = n; if (n === 1 && canli) { baslik(false); A.bekler = function () { A.bekler = null; olc = 1; baslik(true); ciz(); }; } if (n < 2) { k = 0; t = 0; w = [0, 0]; } if (!canli) { olc = n ? 1 : 0; if (n > 1) { k = 1; t = 6; w = [guc(0, t), guc(1, t)]; } } if (!n) olc = 0; ciz(); },
      kare: function (dt) { var d = 0; if (faz && olc < 1) { olc = Math.min(1, olc + dt / 2.4); d = 1; if (olc >= 1) A.goster(); } if (faz > 1) { if (k < 1) k = Math.min(1, k + dt / .5); else if (t < 9) t += dt; w[0] = yaklas(w[0], k < 1 ? 0 : guc(0, t), dt, 6); w[1] = yaklas(w[1], k < 1 ? 0 : guc(1, t), dt, 6); d = t < 9 ? 1 : 0; } if (d) ciz(); }
    };
  });

  /* ---- 8. Aynı iki bardak masada ve köpük kutuda: ısı farkla orantılı akar, köpük akışı on iki kat yavaşlatır.
     Masadakiler oda sıcaklığına gelince (11. saniye) zaman yavaşlayıp durur: Öğretmen ne kadar konuşursa konuşsun iki sıranın farkı ekranda kalır ---- */
  A.sahne('kopuk', function (kok) {
    var svg = resim(kok), V, L = [], t = 0, kos = false, ac = 0, gec = 0; ekle({ kopuk: function () { return L; }, kopukBekle: function (sn) { while (gec < sn) gecir(.05); ciz(); } });
    function ciz() { L.forEach(function (q) { ver(q.su, { fill: renk(q.T) }); q.t.ciz(q.T); q.ok.ciz(q.ox, q.oy, q.oL, 0, ac * (q.T - .5) * q.g * (V.dik ? 62 : 84)); }); }
    function bas() { gec = 0; L.forEach(function (q) { q.T = q.s ? .08 : .92; }); }
    function gecir(dt) { gec += dt; var h = dt * (1 - A.yumusak((gec - 11) / 2)); L.forEach(function (q) { q.T = .5 + (q.T - .5) * Math.exp(-h * .5 * q.g); }); }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 430], [480, 420]); L = []; var H = V.dik ? 202 : 207; [0, 1].forEach(function (n) {
          var y0 = n * (H + 16), yz = y0 + H - (V.dik ? 26 : 28), oda; el('rect', { x: 0, y: y0, width: V.w, height: H, rx: 14, fill: '#F7F9FC' }, svg); A.cizgi(svg, 'M' + (V.dik ? 14 : 130) + ' ' + yz + 'H' + (V.dik ? 466 : 990), 5); A.yazi(svg, V.w - (V.dik ? 14 : 24), y0 + (V.dik ? 28 : 42), n ? 'Köpükte' : 'Masada', { yer: 'end', b: V.dik ? 22 : 30, k: 700 });
          [0, 1].forEach(function (s) {
            var cx = V.dik ? [70, 290][s] : [270, 700][s], w = V.dik ? 72 : 100, b = V.dik ? 13 : 20, yb = yz - (n ? b + 5 : 4), h = V.dik ? 84 : 92, q = { s: s, g: n ? .083 : 1, T: s ? .08 : .92, n: n }, bas = V.dik ? 136 : 140;
            if (n) { var kw = w + 2 * b + 14, kx = cx - kw / 2, ky = yb - h - 14 - b, i, d = ''; el('path', { d: 'M' + kx + ' ' + ky + 'h' + kw + 'V' + yz + 'h' + -kw + 'ZM' + (kx + b) + ' ' + (ky + b) + 'V' + (yz - b) + 'h' + (kw - 2 * b) + 'V' + (ky + b) + 'Z', fill: '#FBF6E6', 'fill-rule': 'evenodd', stroke: R.ink, 'stroke-width': V.dik ? 4 : 5, 'stroke-linejoin': 'round' }, svg); for (i = 0; i < 12; i++) { var u = i / 12; d += 'M' + f1(kx + b * (i % 2 ? .35 : .65)) + ' ' + f1(ky + 10 + u * (yz - ky - 16)) + 'h.01M' + f1(kx + kw - b * (i % 2 ? .65 : .35)) + ' ' + f1(ky + 10 + u * (yz - ky - 16)) + 'h.01'; if (i > 1) d += 'M' + f1(kx + u * kw) + ' ' + f1(ky + b * (i % 2 ? .38 : .64)) + 'h.01M' + f1(kx + u * kw) + ' ' + f1(yz - b * (i % 2 ? .38 : .64)) + 'h.01'; } A.cizgi(svg, d, V.dik ? 3 : 4, '#D8CDA8'); q.kw = kw; }
            var ys = yb - h * .82; q.su = el('path', { d: suYol(cx - w / 2, ys, w, yb, 12) }, svg); A.cizgi(svg, 'M' + (cx - w / 2) + ' ' + ys + 'h' + w, 3); q.t = termo(svg, cx - w * .1, yb - 20, bas, V.dik ? 7.5 : 9.5, V.dik ? 3 : 4); A.cizgi(svg, kapYol(cx - w / 2, yb - h, w, yb, 12), V.dik ? 4 : 5); q.oL = V.dik ? 66 : 128; q.ox = cx + (n ? q.kw / 2 - b - 3 : w / 2 - 8) ; q.oL += n ? b * .6 : 0; q.oy = yb - h * .42; q.ok = akis(svg, V.dik ? .75 : 1); L.push(q);
          });
          oda = L[n * 2].t.yer(.5); el('path', { d: 'M' + (L[n * 2].t.x + 26) + ' ' + oda + 'H' + (L[n * 2 + 1].t.x - 26), stroke: '#8C9BB5', 'stroke-width': 3, 'stroke-dasharray': '2 11', 'stroke-linecap': 'round' }, svg); if (!V.dik) A.yazi(svg, (L[n * 2].t.x + L[n * 2 + 1].t.x) / 2, oda - 12, 'oda', { b: 30, renk: '#5B6884' });
        }); bas(); ciz();
      },
      git: function (k, canli) { if (k < 2 || !canli) bas(); kos = k > 0; if (!k || !canli) ac = k ? 1 : 0; if (k === 2 && !canli) while (gec < 13) gecir(.05); ciz(); },
      kare: function (dt) { t += dt; if (kos) { ac = Math.min(1, ac + dt * 2); if (gec < 13) gecir(dt); ciz(); } }
    };
  });

  /* ---- 9. ve 11. Kendi evini kur. Hesap gerçek ısı dengesidir: soba ve insanlar ısı verir; duvar (çatıyla 40 metrekare) ile pencereden ısı kaçar. Duvar 8 kattır, ısınıp soğuması da hesaptadır.
     Akşam ev 20 derecedir ve duvarın içi buna oturmuştur. Gece 12 saat sürer, 15 saniyede geçer. Sayılar: k W/mK, c J/m3K, yüzey dirençleri m2K/W, güç W ---- */
  var MADDE = [{ ad: 'tuğla', k: .7, c: 1.6e6 }, { ad: 'tahta', k: .13, c: .8e6 }, { ad: 'köpük', k: .035, c: 4.5e4 }, { ad: 'demir', k: 50, c: 3.6e6 }], CAM = [5.7, 2.8], KAT = 8, RIC = .13, RDI = .04, EVC = 1e6, ALAN = 40, GECE = 43200, HIZ = GECE / 15, OCAK = 400, ADAM = 100;
  function Ev(D) {
    var E = { T: 20, W: [], t: 0 };
    E.bas = function () { var r = D.kal / 100 / MADDE[D.duvar].k, q = (20 - D.dis) / (RIC + RDI + r); E.T = 20; E.t = 0; for (var i = 0; i < KAT; i++) E.W[i] = 20 - q * (RIC + (i + .5) / KAT * r); };
    E.soba = function () { return D.soba * OCAK * sinir((45 - E.T) / 12, 0, 1); };                    // ev çok ısınınca soba kısılır
    E.insan = function () { return D.insan * ADAM * sinir((37 - E.T) / 12, 0, 1); };                  // insan, kendi sıcaklığındaki odayı ısıtamaz
    E.pencere = function () { return D.pen * .6 * CAM[D.cam] * (E.T - D.dis); };
    E.duvar = function () { return (ALAN - D.pen * .6) / (RIC + D.kal / 200 / KAT / MADDE[D.duvar].k) * (E.T - E.W[0]); };
    E.adim = function (h) {
      var m = MADDE[D.duvar], dx = D.kal / 100 / KAT, g = m.k / dx, gi = 1 / (RIC + dx / 2 / m.k), go = 1 / (RDI + dx / 2 / m.k), pen = D.pen * .6, S = ALAN - pen, U = pen * CAM[D.cam], c = m.c * dx / h, a = [0], b = [EVC / h + S * gi + U], d = [-S * gi], r = [EVC / h * E.T + E.soba() + E.insan() + U * D.dis], i;
      for (i = 0; i < KAT; i++) { a[i + 1] = i ? -g : -gi; b[i + 1] = c + (i ? g : gi) + (i < KAT - 1 ? g : go); d[i + 1] = i < KAT - 1 ? -g : 0; r[i + 1] = c * E.W[i] + (i === KAT - 1 ? go * D.dis : 0); }
      coz(a, b, d, r); E.T = r[0]; for (i = 0; i < KAT; i++) E.W[i] = r[i + 1]; E.t += h / GECE;
    };
    E.bas(); return E;
  }
  ekle({ Ev: Ev, Sap: Sap, MADDE: MADDE, KASIK: KASIK });

  var DESEN = [
    { b: 30, r: '#DDA48F', c: '#B9765F', d: 'M0 0H30M0 10H30M0 20H30M7 0V10M22 10V20M7 20V30' }, { b: 34, r: '#DDB07A', c: '#A97B45', d: 'M0 0H34M0 17H34M8 5.500h12M20 24h10M4 27h7' }, { b: 26, r: '#FBF6E6', c: '#D8CDA8', d: 'M6 6h.01M19 9h.01M12 17h.01M24 21h.01M4 23h.01', n: 4 }, { b: 40, r: '#A9B6CC', c: '#7D8FB3', d: 'M10 10h.01M30 30h.01', n: 5.5 }];
  var KISI = [{ ust: '#7259B8', sac: '#4A2C22', b: 1 }, { ust: '#2A9D8F', sac: '#7A4A21', uzun: true, b: 1.13 }, { ust: '#E9C46A', sac: '#2B2B33', b: .8 }, { ust: '#5B7DB8', sac: '#5B5F6E', b: 1.18 }, { ust: '#C77DA6', sac: '#2B1D18', uzun: true, b: .92 }];

  A.deneme({
    ad: 'Kendi evin: duvarları, penceresi, sobası, içindekiler ve gece boyunca sıcaklığının izi', bas: 'Geceyi başlat', dur: 'Akşama dön',
    sorular: ['Kendi evini kur. Kurcala, bak ne oluyor.', 'Ev sabah çizgide olsun. Kaç yol bulursun?', 'Sobayı söndür. Ev yine de ısınsın. Olur mu?', 'Dışarısı çok sıcak. Ev serin kalsın. Olur mu?', 'Arkadaşına ev kur: Sabaha ne olur?'],
    kur: { duvar: 1, kal: 12, pen: 5, cam: 0, soba: 3, dis: -10, insan: 2, cizgi: 26 },          // tahta ev: yedi değişkenin yedisi de ilk denemede gözle görülür (tuğlada pencere, cam ve insan neredeyse hiçbir şey değiştirmezdi)
    kod: [['duvar', 0, 3, 1], ['kal', 4, 40, 2], ['pen', 0, 10, .5], ['cam', 0, 1, 1], ['soba', 0, 10, .5], ['dis', -20, 38, 1], ['insan', 0, 5, 1], ['cizgi', 0, 40, 1]],
    ayar: [{ ad: 'Duvar', k: 'duvar', sec: ['tuğla', 'tahta', 'köpük', 'demir'] }, { ad: 'Cam', k: 'cam', sec: ['tek', 'çift'] }, { ad: 'İnsan', k: 'insan', sec: ['yok', '1', '2', '3', '4', '5'] }],
    kipirda: function (T) { var v = T.D.kal; return function (k) { T.D.kal = v + k * 14; T.sahne.ciz(); T.D.kal = v; }; },          // yalnız resim kıpırdar, kurulan ev (ve bağlantısı) değişmez
    sahne: function (T) {
      var D = T.D, G, svg, E = Ev(D), S = T.sahne = {}, kat, iz = [], onceki = null, art = 0, bitti = false, t = 0, no = NO++, eski = '', g = null, izD = '', eskiD = '', kareNo = 0;
      /* g: ekranda görünen değerler. Hesaptaki ani değişiklik (duvarı köpük yapmak gibi) okta ve renkte yumuşayarak görünür */
      function hedef() { return { T: E.T, an: E.t, soba: E.soba(), duvar: E.duvar(), pen: E.pencere(), insan: E.insan(), kar: sinir((3 - D.dis) / 5, 0, 1) }; }
      function X(k) { return G.gx + k * G.gw; } function Y(d) { return G.gy + G.gh * (1 - (d + 20) / 70); }
      T.degisti = function (k) { S.degis(k); T.ayarYaz(); if (T.gidiyor && !bitti) S.ciz(); else T.hazir(); };                            // gece sürerken yapılan değişiklik gecenin ortasında işler
      S.degis = function (k) { if (k === '') { onceki = null; iz = []; izKur(); } };
      S.yer = function () { return { T: E.T, t: E.t, W: E.W.slice(), bitti: bitti, g: g, iz: iz.length, onceki: onceki ? onceki.length : 0 }; };
      S.boy = function (G_, s) {
        G = G_; svg = s; kat = {}; eski = ''; var r = G.r, q = G.ince ? 1 : 1.75, i;
        /* yerleşim: solda dışarının termometresi, ortada ev, sağda gecenin izi */
        G.q = q; G.ew = G.en * (G.ince ? .605 : .6); G.y = G.h - Math.max(13, G.h * .065); G.wm = sinir(G.en * .054, 30, 76); G.ok = sinir(G.en * .066, 36, 92); G.tx = G.ince ? 20 : 46; G.x0 = G.tx + (G.ince ? 8 : 14) + 2 * r + 8 + G.ok + G.wm; G.x1 = G.ew - G.ok - G.wm; G.xc = (G.x0 + G.x1) / 2; G.iw = G.x1 - G.x0;
        G.rr = Math.min(G.iw * .3, G.y * .22); G.m = G.rr / (G.iw / 2); G.e = Math.sqrt(1 + G.m * G.m); G.wh = Math.min(G.iw * .86, G.y - 6 - G.rr - G.wm * G.e - 9 * q); G.yw = G.y - G.wh; G.kw = G.ince ? 6.2 : 13;
        var kx = G.ew + 6, ky = G.ince ? 5 : 8, kw = G.en - kx - (G.ince ? 8 : 20), kh = G.h - 2 * ky; G.gx = kx + (G.ince ? 34 : 62); G.gw = kx + kw - 2 * r - (G.ince ? 12 : 22) - G.gx; G.gy = ky + G.yazi * 1.9; G.gh = kh - G.yazi * (G.ince ? 3.7 : 3.9);
        /* gök, ay, güneş, yer, kar */
        kat.gok = el('rect', { x: 0, y: 0, width: G.en, height: G.h }, svg); kat.yil = el('path', { stroke: '#fff', 'stroke-width': G.ince ? 2.6 : 4, 'stroke-linecap': 'round' }, svg); var d = ''; for (i = 0; i < 26; i++) d += 'M' + f1((i * .754878 % 1) * G.ew) + ' ' + f1((i * .56984 % 1) * G.y * .72) + 'h.01'; ver(kat.yil, { d: d });
        kat.ay = el('circle', { r: G.ince ? 11 : 22, fill: '#FFF3C4', stroke: R.ink, 'stroke-width': G.ince ? 2.5 : 4 }, svg); kat.gun = el('circle', { r: G.ince ? 13 : 27, fill: R.sari, stroke: R.ink, 'stroke-width': G.ince ? 2.5 : 4 }, svg); kat.kar = el('path', { stroke: '#fff', 'stroke-width': G.ince ? 4 : 7, 'stroke-linecap': 'round' }, svg);
        el('rect', { x: 0, y: G.y, width: G.en, height: G.h - G.y + 4, fill: '#B9CFA6' }, svg); kat.beyaz = el('rect', { x: 0, y: G.y, width: G.en, height: G.h - G.y + 4, fill: '#fff' }, svg); A.cizgi(svg, 'M0 ' + G.y + 'H' + G.en, G.kalin);
        /* ev: içi, duvarı (deseni maddesini söyler), çatısı */
        var df = el('defs', {}, svg); DESEN.forEach(function (p, n) { var k = G.ince ? .62 : 1.1, e = el('pattern', { id: 'des' + no + n, width: p.b, height: p.b, patternUnits: 'userSpaceOnUse', patternTransform: 'translate(' + f1(G.x0) + ' ' + f1(G.y) + ') scale(' + k + ')' }, df); el('rect', { width: p.b, height: p.b, fill: p.r }, e); el('path', { d: p.d, fill: 'none', stroke: p.c, 'stroke-width': p.n || 2.2, 'stroke-linecap': 'round' }, e); });
        kat.ic = el('path', { d: 'M' + G.x0 + ' ' + G.y + 'V' + G.yw + 'L' + G.xc + ' ' + (G.yw - G.rr) + 'L' + G.x1 + ' ' + G.yw + 'V' + G.y + 'Z' }, svg); kat.duman = [0, 1, 2].map(function () { return el('circle', { fill: '#E3E9F2', stroke: '#8C9BB5', 'stroke-width': G.ince ? 1.5 : 2.5 }, svg); });
        kat.kabuk = el('path', { 'fill-rule': 'evenodd', stroke: R.ink, 'stroke-width': G.kalin, 'stroke-linejoin': 'round' }, svg); kat.cam = el('g', {}, svg); kat.catiK = el('path', { fill: 'none', stroke: '#fff', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg); kat.cati = [el('path', { fill: 'none', stroke: R.ink, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': 7 * q + G.kalin * 1.6 }, svg), el('path', { fill: 'none', stroke: '#7D8FB3', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': 7 * q }, svg)];
        /* soba */
        var sw = G.iw * (G.ince ? .17 : .2), sh = G.wh * .5, sx = G.x0 + (G.ince ? 7 : 14), bx = sx + sw * .3; G.sx = sx; G.sw = sw; G.sh = sh; G.bx = bx; kat.boru = el('g', {}, svg); A.kutu(svg, sx + sw * .1, G.y - sh * .12, sw * .14, sh * .12, 0, '#5E6D8C', G.kalin * .7); A.kutu(svg, sx + sw * .76, G.y - sh * .12, sw * .14, sh * .12, 0, '#5E6D8C', G.kalin * .7); A.kutu(svg, sx, G.y - sh, sw, sh * .9, 4 * q, '#6C7C9A', G.kalin * .8); A.kutu(svg, sx - 2 * q, G.y - sh - 4 * q, sw + 4 * q, 6 * q, 2, '#5E6D8C', G.kalin * .8);
        var pw = sw * .68, ph = sh * .56; A.kutu(svg, sx + (sw - pw) / 2, G.y - sh * .84, pw, ph, 4 * q, '#3B4664', G.kalin * .7); G.fy = G.y - sh * .84 + ph - 2 * q; G.fh = ph * .86; kat.alev = alev(svg, G.ince ? 1.8 : 3); kat.kisi = el('g', {}, svg);
        kat.ok = { soba: akis(svg, G.ince ? .55 : .9), insan: akis(svg, G.ince ? .55 : .9), duvar: akis(svg, G.ince ? .55 : .9), pen: akis(svg, G.ince ? .55 : .9) };
        /* dışarının termometresi */
        G.db = Math.min(G.y * .74, G.wh * 1.7); kat.dis = termo(svg, G.tx, G.y - (G.ince ? 15 : 26), G.db, G.ince ? 6 : 11, G.ince ? 2.6 : 4);
        /* gecenin izi */
        A.kutu(svg, kx, ky, kw, kh, 10, '#fff', G.ince ? 2.5 : 4); A.yazi(svg, G.gx, ky + G.yazi * 1.3, 'evin sıcaklığı', { yer: 'start', b: G.yazi, k: 700 }); A.yazi(svg, G.gx, ky + kh - G.yazi * .5, 'akşam', { yer: 'start', b: G.yazi }); A.yazi(svg, G.gx + G.gw, ky + kh - G.yazi * .5, 'sabah', { yer: 'end', b: G.yazi });
        var gr = el('linearGradient', { id: 'iz' + no, gradientUnits: 'userSpaceOnUse', x1: 0, x2: 0, y1: Y(40), y2: Y(-10) }, df); [0, .5, 1].forEach(function (k) { el('stop', { offset: k, 'stop-color': renk(1 - k) }, gr); }); kat.disC = el('path', { fill: 'none', 'stroke-width': G.ince ? 2.5 : 4 }, svg); kat.disY = A.yazi(svg, G.gx + G.gw, 0, 'dışarısı', { yer: 'end', b: G.yazi, k: 600 });
        kat.cizgi = el('path', { fill: 'none', stroke: R.ink, 'stroke-width': G.ince ? 2.5 : 4, 'stroke-dasharray': G.ince ? '7 6' : '13 11' }, svg); kat.eski = el('path', { fill: 'none', stroke: '#B9C5DA', 'stroke-width': G.ince ? 3.5 : 6, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, svg); kat.izA = el('path', { fill: 'none', stroke: R.ink, 'stroke-width': G.ince ? 6.5 : 11, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, svg); kat.iz = el('path', { fill: 'none', stroke: 'url(#iz' + no + ')', 'stroke-width': G.ince ? 3.6 : 6, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, svg);
        var tr = G.ince ? 5.5 : 9, tyb = Y(-20) + tr * 1.75 * 1.25; kat.ter = termo(svg, kx + (G.ince ? 17 : 32), tyb, tyb - Y(50) + tr * 1.4, tr, G.ince ? 2.6 : 4); kat.uc = el('circle', { r: G.ince ? 6 : 10, stroke: R.ink, 'stroke-width': G.ince ? 2.5 : 4 }, svg);
        /* tutamaklar: gece sürerken de tutulur (canli) */
        kat.tut = {}; function tut(k, yon, ad, cek, tus) { if (T.kilitli(k)) return; kat.tut[k] = T.tutamak(svg, { canli: true, yon: yon, ad: ad, cek: function (x, y) { if (T.koy(k, cek(x, y))) T.degisti(k); }, tus: function (d) { if (T.koy(k, D[k] + d * tus)) T.degisti(k); } }); }
        if (!T.kilitli('soba')) A.cizgi(svg, 'M' + (sx + sw + r + 5 * q) + ' ' + (G.y - r - 3) + 'v' + -sh, G.ince ? 3 : 5, '#B9C5DA'); if (kat.alev) G.sr = G.y - r - 3;
        tut('kal', 'yatay', 'Duvarın kalınlığı', function (x) { return (G.x0 - x - r - 2) / G.wm * 40; }, 4); tut('pen', 'dikey', 'Pencerenin boyu', function (x, y) { return (y - G.yw - G.pu) / G.pb * 10; }, -1); tut('soba', 'dikey', 'Sobanın ateşi', function (x, y) { return (G.sr - y) / sh * 10; }, 1); tut('dis', 'dikey', 'Dışarının sıcaklığı', function (x, y) { return kat.dis.ters(y) * 70 - 20; }, 2); tut('cizgi', 'dikey', 'Çizgi', function (x, y) { return 50 - (y - G.gy) / G.gh * 70; }, 2);
        G.pu = 5 * q; G.pb = G.wh - G.pu - 2 * r - 12 * q; if (!g) g = hedef(); G.yeni = 1; izKur(); kisiYap(true);
      };
      /* evdekiler: üşüyünce sarınıp titrer, bunalınca kollarını açıp yelpazelenir */
      var poz = [];
      function kisiYap(yeni) {
        if (yeni) { kat.kisi.textContent = ''; poz = []; } var a = G.sx + G.sw + (T.kilitli('soba') ? 6 * G.q : 2 * G.r + 10 * G.q), b = G.x1 - 2 * G.r - 9 * G.q, n = D.insan, i, s = Math.min(G.wh * .7 / 120 / 1.05, (b - a) / 5 / 25), ara = Math.min((b - a) / Math.max(1, n), 46 * s); G.ks = s; G.kx = (a + b) / 2;
        while (poz.length > n) kat.kisi.removeChild(poz.pop().g); for (i = 0; i < n; i++) { var x = G.kx + (i - (n - 1) / 2) * ara; if (!poz[i]) poz.push(kisiEkle({ x: x, b: yeni ? 1 : .5, s: s * KISI[i].b, o: KISI[i] })); poz[i].hx = x; }          // yeni gelen yavaşça büyür, ötekiler kayıp yer açar
      }
      /* küçükler önde durur ki kimse saklanmasın */
      function kisiEkle(p) { p.g = el('g', {}); var on = poz.filter(function (z) { return z.s < p.s; }).sort(function (a, b) { return b.s - a.s; })[0]; kat.kisi.insertBefore(p.g, on ? on.g : null); return p; }
      /* bir duruşun yolları. Yelpazelenirken yalnız öndeki kol oynar: Duruşlar saklanır, resimde yalnız değişen yollar yazılır */
      function durus(p, u, h, n) {
        if (p.kip !== u + ' ' + h) { p.kip = u + ' ' + h; p.sakli = {}; } if (p.sakli[n]) return p.sakli[n]; var y = n / 12, k = function (a, b, c) { return a + (b - a) * u + (c - a) * h; };
        var m = dur({ ust: p.o.ust, sac: p.o.sac, uzun: p.o.uzun, agiz: h > .5 || u > .8 ? -1 : u > .3 || h > .2 ? 0 : 1, kal: [0, k(-53.2, -49, -53.2)], om: [k(0, 3, -1), k(-85.2, -78, -85.2)], el: [[k(-12, 11, -31), k(-38, -62, -62)], [k(12, -5, 24 + y * 5), k(-38, -58, -88 - y * 3)]] });
        return p.sakli[n] = { m: m, d: m.match(/ d="[^"]*"/g).map(function (v) { return v.slice(4, -1); }) };
      }
      function kisiCiz() {
        var u = sinir((15 - g.T) / 8, 0, 1), h = sinir((g.T - 27) / 7, 0, 1); u = Math.round(u * 20) / 20; h = Math.round(h * 20) / 20;
        poz.forEach(function (p, i) {
          var q = durus(p, u, h, A.az ? 0 : Math.round(Math.sin(t * 6.5 + i * 1.7) * h * 12)); if (p.q !== q) { if (p.yol && p.eskiKip === p.kip) q.d.forEach(function (v, n) { if (v !== p.q.d[n]) p.yol[n].setAttribute('d', v); }); else { p.g.innerHTML = q.m; p.yol = p.g.querySelectorAll('path'); p.eskiKip = p.kip; } p.q = q; }
          var tit = A.az ? 0 : Math.sin(t * 38 + i * 2) * u * .9; yaz(p.g, { transform: 'translate(' + (p.x + tit * p.s).toFixed(2) + ' ' + G.y + ') scale(' + (p.s * p.b).toFixed(3) + ')' });
        });
      }
      S.hazir = function () { if (iz.length > 24) onceki = iz; iz = []; izKur(); art = 0; bitti = false; E.bas(); if (!g) g = hedef(); };
      S.basla = function () { iz = [[0, E.T]]; izKur(); bitti = false; };
      function izKur() { izD = iz.length ? yolu(iz) : ''; eskiD = onceki ? yolu(onceki) : ''; }          // izler her karede baştan yazılmaz, yalnız uzar
      function izEkle(z, T) { iz.push([z, T]); izD += 'L' + f1(X(z)) + ' ' + f1(Y(T)); }
      function yolu(L) { return L.map(function (p, i) { return (i ? 'L' : 'M') + f1(X(p[0])) + ' ' + f1(Y(p[1])); }).join(''); }
      function kabuk() {
        var t0 = D.kal / 40 * G.wm, a = G.x0 - t0, b = G.x1 + t0, yo = G.yw + G.m * t0 - t0 * G.e, tep = G.yw - G.rr - t0 * G.e, q = G.q, sac = 9 * q; G.t0 = t0; G.a = a; G.b = b;
        var k = [D.kal, D.duvar, D.pen, D.cam].join(); if (k === eski) return; eski = k;
        ver(kat.kabuk, { d: 'M' + f1(a) + ' ' + G.y + 'V' + f1(yo) + 'L' + G.xc + ' ' + f1(tep) + 'L' + f1(b) + ' ' + f1(yo) + 'V' + G.y + 'ZM' + G.x0 + ' ' + G.y + 'V' + G.yw + 'L' + G.xc + ' ' + (G.yw - G.rr) + 'L' + G.x1 + ' ' + G.yw + 'V' + G.y + 'Z', fill: 'url(#des' + no + D.duvar + ')' });
        var c = 'M' + f1(a - sac) + ' ' + f1(yo + G.m * sac - 3 * q) + 'L' + G.xc + ' ' + f1(tep - 3 * q) + 'L' + f1(b + sac) + ' ' + f1(yo + G.m * sac - 3 * q); kat.cati.forEach(function (p) { ver(p, { d: c }); }); ver(kat.catiK, { d: 'M' + f1(a - sac + 2 * q) + ' ' + f1(yo + G.m * sac - 8.5 * q) + 'L' + G.xc + ' ' + f1(tep - 8.5 * q) + 'L' + f1(b + sac - 2 * q) + ' ' + f1(yo + G.m * sac - 8.5 * q), 'stroke-width': 7 * q });
        /* pencere: duvarda boşluk, ortasında cam */
        kat.cam.textContent = ''; var y0 = G.yw + G.pu, h = D.pen / 10 * G.pb, w = G.kalin * .8; G.py = y0 + h / 2; G.ps = y0 + h; if (h > 1) { el('rect', { x: G.x1 - w * .6, y: y0, width: t0 + w * 1.2, height: h, fill: '#E4F1FC' }, kat.cam); var o = D.cam ? [-.16, .16] : [0], bos = Math.max(t0, 11 * q); o.forEach(function (u) { A.cizgi(kat.cam, 'M' + f1(G.x1 + t0 / 2 + u * bos) + ' ' + f1(y0) + 'v' + f1(h), G.ince ? 4.4 : 8); A.cizgi(kat.cam, 'M' + f1(G.x1 + t0 / 2 + u * bos) + ' ' + f1(y0) + 'v' + f1(h), G.ince ? 1.8 : 3.4, '#9CCBF2'); }); [y0, y0 + h].forEach(function (yy) { A.cizgi(kat.cam, 'M' + f1(G.x1 - 3 * q) + ' ' + f1(yy) + 'H' + f1(b + 3 * q), 4 * q + w); A.cizgi(kat.cam, 'M' + f1(G.x1 - 3 * q) + ' ' + f1(yy) + 'H' + f1(b + 3 * q), 4 * q - w * .4, '#fff'); }); }
        var cy = G.yw - G.m * (G.bx - G.x0) - t0 * G.e; kat.boru.textContent = ''; var bw = G.sw * .2; G.by = cy - 15 * q; A.kutu(kat.boru, G.bx - bw / 2, G.by, bw, G.y - G.sh - G.by, 2, '#8D9DBA', G.kalin * .7);
      }
      S.ciz = function () {
        if (!T.gidiyor && !bitti) E.bas(); kabuk(); if (poz.length !== D.insan) kisiYap(); var r = G.r, q = G.q, L = kat.tut;
        if (L.kal) L.kal.yer(G.a - r - 2, G.y - r - 3); if (L.pen) L.pen.yer(G.x1 - r - 3 * q, G.ps); if (L.soba) L.soba.yer(G.sx + G.sw + r + 5 * q, G.sr - D.soba / 10 * G.sh); var dy = kat.dis.yer((D.dis + 20) / 70); kat.dis.ciz((D.dis + 20) / 70); if (L.dis) L.dis.yer(G.tx + (G.ince ? 8 : 14) + r, dy); if (L.cizgi) L.cizgi.yer(X(1) + r + 4 * q, Y(D.cizgi));
        ver(kat.cizgi, { d: 'M' + G.gx + ' ' + f1(Y(D.cizgi)) + 'H' + f1(X(1) + (L.cizgi ? 0 : r)) }); ver(kat.disC, { d: 'M' + G.gx + ' ' + f1(Y(D.dis)) + 'H' + X(1), stroke: koyu((D.dis + 20) / 70) }); ver(kat.disY, { fill: koyu((D.dis + 20) / 70) });          // dışarının termometresiyle aynı renk
        adYeri(); goster();
      };
      /* "dışarısı" yazısı: çizginin üstünde ya da altında, solda ya da sağda; gecenin geri kalanı önceden hesaplanır ki iz yazının içinden geçmesin */
      function adYeri() {
        var son = [D.duvar, D.kal, D.pen, D.cam, D.soba, D.dis, D.insan, D.cizgi, onceki ? 1 : 0, T.gidiyor].join(); if (son === kat.adSon) return; kat.adSon = son;
        var F = Ev(D), L = iz.concat(onceki || []), i, en = 1e9, z = G.yazi, w = z * 4.3; F.T = E.T; F.W = E.W.slice(); F.t = E.t; for (i = 0; F.t < 1 && i < 400; i++) { L.push([F.t, F.T]); F.adim(120); }
        [[0, 1], [0, -1], [1, 1], [1, -1], [0, -2], [1, -2], [0, 2], [1, 2]].forEach(function (a) {          // 2: bir satır daha uzağa
          var x0 = a[0] ? X(1) - w : G.gx, uz = Math.abs(a[1]) - 1, orta = Y(D.dis) + (a[1] > 0 ? 1 : -1) * z * (.72 + uz * .9), c = a[0] * .1 + (a[1] > 0 ? 0 : .05) + uz * 2.5, k = Math.abs(Y(D.cizgi) - orta); c += sinir(1.1 - k / z, 0, 1) * 6; if (orta > G.gy + G.gh + z * .2) c += 20; if (orta < G.gy) c += 20;
          for (var n = 0, m = 1e9; n < L.length; n++) { var px = X(L[n][0]); if (px > x0 - 8 && px < x0 + w + 8) m = Math.min(m, Math.abs(Y(L[n][1]) - orta)); } c += sinir(1.3 - m / z, 0, 1) * 9; if (c < en) { en = c; ver(kat.disY, { x: f1(a[0] ? X(1) : G.gx), 'text-anchor': a[0] ? 'end' : 'start', y: f1(orta + z * .33) }); }
        });
      }
      function goster() {
        var q = G.q, z = g.an, gece = A.yumusak(z / .16) * (1 - A.yumusak((z - .8) / .2)); yaz(kat.gok, { fill: karis(z < .5 ? [206, 220, 244] : [219, 234, 251], [128, 146, 202], gece) }); yaz(kat.yil, { opacity: (gece * .8).toFixed(2) });
        var u = sinir(z / .86, 0, 1.15), a = Math.PI * (1 - u), ox = G.ew * .5, rx = G.ew * .37; yaz(kat.ay, { cx: f1(ox + Math.cos(a) * rx), cy: f1(G.y * 1.08 - Math.sin(a) * G.y * .96), opacity: sinir(1.15 - (z - .8) * 9, 0, 1).toFixed(2) }); yaz(kat.gun, { cx: f1(G.ew * .17), cy: f1(G.y + 40 * q - A.yumusak((z - .84) / .16) * (G.y * .78 + 40 * q)) });
        yaz(kat.beyaz, { opacity: g.kar.toFixed(2) }); yaz(kat.catiK, { opacity: g.kar.toFixed(2) }); yaz(kat.kar, { opacity: g.kar.toFixed(2) }); yaz(kat.ic, { fill: renk((g.T + 10) / 50, .66) });
        kat.alev.ciz(G.sx + G.sw / 2, G.fy, g.soba > 8 ? G.fh * (.22 + .78 * Math.min(1, g.soba / 4000)) : 0, t); var ys = G.y - G.sh - 6 * q; kat.ok.soba.ciz(G.sx + G.sw * .68, ys, Math.max(26 * q, (ys - G.yw) * .92), -90, g.soba / 1000 * G.kw);
        kat.ok.insan.ciz(G.kx, G.y - G.ks * 146, G.wh * .2 + G.rr * .3, -90, g.insan / 1000 * G.kw + (g.insan > 5 ? (G.ince ? .9 : 1.4) : 0)); var tav = G.wh * .44, d = sinir(g.duvar / 1000 * G.kw, -tav, tav); kat.ok.duvar.ciz(G.x0 - 1, G.yw + G.wh * .32, G.t0 + G.ok * .86, 180, d); kat.ok.pen.ciz(G.x1 + 1, G.py, G.t0 + G.ok * .86, 0, D.pen ? g.pen / 1000 * G.kw : 0);
        kat.ter.ciz((g.T + 20) / 70); yaz(kat.uc, { cx: f1(X(Math.min(1, E.t))), cy: f1(Y(E.T)), fill: renk((E.T + 10) / 50) }); yaz(kat.iz, { d: izD }); yaz(kat.izA, { d: izD });          // ucundaki yuvarlak son noktayla arayı kapatır
        yaz(kat.eski, { d: eskiD }); kisiCiz();
        kareNo++; if (kareNo % 2 && !G.yeni) return; G.yeni = 0;          // kar ile duman ağır gider, iki karede bir çizilir
        var du = sinir(g.soba / 900, 0, 1); kat.duman.forEach(function (c, i) { var u = A.az ? .3 + i * .2 : (t * .28 + i / 3) % 1; yaz(c, { cx: f1(G.bx + u * 26 * q + Math.sin(u * 5 + i) * 3 * q), cy: f1(G.by - 4 * q - u * 34 * q), r: f1((3 + u * 6) * q), opacity: (du * sinir((1 - u) * 1.6, 0, 1)).toFixed(2) }); });
        if (g.kar > .02) { var s = '', i; for (i = 0; i < 22; i++) { var v = ((i * .381) % 1 + (A.az ? 0 : t * .045 * (1 + i % 3 * .35))) % 1; s += 'M' + f1(((i * 73.7 % 100) / 100 + Math.sin(v * 7 + i) * .012) * G.ew) + ' ' + f1(v * G.y) + 'h.01'; } yaz(kat.kar, { d: s }); }
      }
      S.kare = function (dt) {
        t += dt; if (T.gidiyor && !bitti) { art += dt * HIZ; while (art >= 20 && !bitti) { E.adim(20); art -= 20; var son = iz[iz.length - 1]; if (E.t - son[0] >= 1 / 240) izEkle(E.t, E.T); if (E.t >= 1 - 1e-6) { E.t = 1; bitti = true; izEkle(1, E.T); T.soyle('Sabah oldu.'); } } }
        var h = hedef(), k; for (k in h) g[k] = yaklas(g[k], h[k], dt, k === 'an' || k === 'T' ? 14 : 8); poz.forEach(function (p) { p.x = yaklas(p.x, p.hx, dt, 9); p.b = yaklas(p.b, 1, dt, 9); }); goster();
      };
      return S;
    }
  }, { gorev: { soru: 'Sobayı büyütmeden evi çizgide nasıl tutarsın?', kur: { duvar: 0, kal: 10, pen: 8, cam: 0, soba: 3, dis: -10, insan: 1, cizgi: 20 }, kilit: ['soba', 'dis', 'cizgi'] } });

  /* ---- 10. Buzdolabı: içerideki ısıyı alıp arkasından atar. Atılan ısı, içeriden alınanla motorun harcadığının toplamıdır ---- */
  A.sahne('dolap', function (kok) {
    var svg = resim(kok), V, Q, T = .5, ac = 0, k = 0, t = 0, ic, ok = [], boru, motor, kisi, on, son = '';
    function guc() { return k ? .22 + .78 * sinir((T - .12) / .38, 0, 1) : 0; }
    function ciz() {
      var s = Q.s, w = guc() * ac; ver(ic, { fill: renk(T, .35) }); on.style.opacity = 1 - ac; ver(motor, { transform: 'translate(0 ' + (A.az ? 0 : Math.sin(t * 34) * .7 * ac).toFixed(2) + ')' }); ver(boru, { stroke: renk(.5 + .5 * sinir(.55 + w * .5, 0, 1)) });
      [0, 1].forEach(function (n) { ok[n].ciz(Q.x + 112 * s, Q.y - (n ? 74 : 148) * s, 94 * s, 0, w * 12 * s); }); ok[2].ciz(Q.x + 262 * s, Q.y - 236 * s, 116 * s, 0, w * 24 * 1.3 * s);
      var u = A.az ? 0 : Math.sin(t * 1.7) * 1.5, m = dur({ ust: '#7259B8', agiz: -1, om: [2, -84], el: [[-12, -38], [42 + u, -76 + u * .4]], ayak: [[-9, 0], [9, 0]] }); if (m !== son) { son = m; kisi.innerHTML = m; }
    }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 430], [480, 420]); Q = V.dik ? { x: 24, y: 396, s: 1.02 } : { x: 380, y: 408, s: 1.32 }; var g = el('g', { transform: 'translate(' + Q.x + ' ' + Q.y + ') scale(' + Q.s + ')' }, svg), w = 5 / Q.s, i, d; A.cizgi(svg, V.dik ? 'M6 396H474' : 'M280 408H960', 5);
        /* arkadaki boru */
        d = 'M206-250H238'; for (i = 0; i < 7; i++) d += 'a9 9 0 0 1 0 18H222a9 9 0 0 0 0 18H238'; d = 'M208-262H240q10 0 10 10T240-242H228q-10 0-10 10T228-222H240q10 0 10 10T240-202H228q-10 0-10 10T228-182H240q10 0 10 10T240-162H228q-10 0-10 10T228-142H240q10 0 10 10T240-122H228q-10 0-10 10T228-102H240q10 0 10 10T240-82H228q-10 0-10 10T228-62H240q10 0 10 10T240-42H208'; A.cizgi(g, d, 11.5); boru = A.cizgi(g, d, 5.5);
        motor = el('g', {}, g); A.cizgi(motor, 'M231-44V-34', 11.5); A.cizgi(motor, 'M231-46V-34', 5.5, '#8D9DBA'); A.sekil(motor, 'M211-4V-20Q211-36 231-36T251-20V-4Z', '#5E6D8C', w); A.cizgi(motor, 'M213-15H249', w * .7); A.kutu(g, 208, -5, 46, 5, 1.5, '#8D9DBA', w * .8);          // motor, borunun dibinde
        A.kutu(g, 6, -10, 24, 10, 2, '#5E6D8C', w); A.kutu(g, 176, -10, 24, 10, 2, '#5E6D8C', w); el('path', { d: 'M0-280H206V-10H0Z', fill: '#FBF6E6', stroke: R.ink, 'stroke-width': w, 'stroke-linejoin': 'round' }, g); ic = el('rect', { x: 26, y: -254, width: 154, height: 218, rx: 4, stroke: R.ink, 'stroke-width': w * .8 }, g); d = ''; for (i = 0; i < 11; i++) d += 'M' + (i % 2 ? 9 : 16) + ' ' + (-262 + i * 24) + 'h.01M' + (i % 2 ? 189 : 197) + ' ' + (-262 + i * 24) + 'h.01'; for (i = 0; i < 8; i++) d += 'M' + (24 + i * 22) + ' ' + (i % 2 ? -270 : -263) + 'h.01M' + (24 + i * 22) + ' ' + (i % 2 ? -26 : -19) + 'h.01'; A.cizgi(g, d, 3.6, '#D8CDA8');
        A.cizgi(g, 'M28-184H178M28-110H178', w); /* süt, kavanoz, tencere, karpuz */
        A.sekil(g, 'M42-186V-226L50-238H70L78-226V-186Z', '#fff', w * .8); A.cizgi(g, 'M42-226H78', w * .7); el('rect', { x: 45, y: -214, width: 30, height: 14, fill: '#8FB8EC' }, g); A.sekil(g, 'M40-112V-142Q40-148 46-148H84Q90-148 90-142V-112Z', '#2A9D8F', w * .8); A.cizgi(g, 'M34-148H96M61-154h8', w); A.sekil(g, 'M44-38A34 34 0 0 1 112-38Z', '#7DB37A', w * .8); A.cizgi(g, 'M62-40Q62-58 72-68M94-40Q94-58 84-68', 3, '#4E8553');
        on = el('g', {}, g); el('path', { d: 'M0-280H206V-10H0Z', fill: '#E9EEF6', stroke: R.ink, 'stroke-width': w, 'stroke-linejoin': 'round' }, on); A.cizgi(on, 'M30-280V-10M0-176H30', w * .8); A.cizgi(g, 'M-9-160v52M-9-250v42', w * 1.4); A.cizgi(g, 'M-9-160h9M-9-108h9M-9-250h9M-9-208h9', w * .8);
        kisi = el('g', { transform: 'translate(' + (Q.x + (V.dik ? 330 : 334) * Q.s) + ' ' + Q.y + ') scale(' + -1.42 * Q.s + ' ' + 1.42 * Q.s + ')' }, svg); ok = [0, 1, 2].map(function () { return akis(svg, V.dik ? .75 : 1); }); son = ''; ciz();
      },
      git: function (n, canli) { k = n; if (!canli || n < 1) { T = n ? .16 : .5; ac = n ? 1 : 0; } if (n === 1 && canli) T = .5; ciz(); },
      kare: function (dt) { t += dt; ac = yaklas(ac, k ? 1 : 0, dt, 4); if (k) T = yaklas(T, .12, dt, .32); ciz(); }
    };
  });

  $('#phet').onclick = function () { A.ac({ baslik: 'PhET: Enerji Biçimleri ve Değişimleri', phet: 'https://phet.colorado.edu/sims/html/energy-forms-and-changes/latest/energy-forms-and-changes_tr.html' }); };
  A.basla({ dosya: '__AD__', yol: ['Giriş', 'Kavramlar', 'Deney', 'Tartışma'] });
})();

/* Zamanın yönü: slaytların sahneleri. Yerleri ve sözleri ders/zaman.html içinde.
   Filmlerin hepsi gerçek hesaptır: Önce tanecikler çarpıştırılır, kareler saklanır, sonra iki yöne de oynatılır.
   Renkler: mavi ve sarı yalnız iki takımı ayırır, tanecikler eştir. Mor "yol sayısı"dır (5. ve 6. ekran). Delikli koyu çerçeve film demektir, düz çerçeve gerçek kutu. */
(function () {
  'use strict';
  var A = window.Sunum, R = A.renk, el = A.el, ver = A.ver, $ = A.$, PI = Math.PI, MOR = '#DDD0F5', KOYUMOR = '#A98BE0', GRI = '#8C9BB5';
  var resim = function (kok) { return $('.resim svg', kok); };
  /* resmin boyu ekrandaki yere uyar. yatay, dik: [en, en az boy, en çok boy]. V.o: bir birim kaç piksel, V.par: parmağa yeten en küçük boy (birim) */
  function tuval(svg, yatay, dik) {
    var q = A.dik() ? dik : yatay, k = svg.parentNode, h = Math.round(A.sinir(q[0] * k.clientHeight / (k.clientWidth || 1), q[1], q[2])), V = A.tuval(svg, [q[0], h], [q[0], h]);
    V.o = Math.min(k.clientWidth / V.w, k.clientHeight / V.h) || 1; V.par = 46 / V.o; return V;
  }

  /* ================= hesap ================= */
  /* Tanecikler birbirini ve duvarı yakından iter (yumuşak ama sert küreler). Yerler tam sayıdır (bir birim 2^40 parça), sonraki yer yalnız şimdiki ve bir önceki yerden çıkar: yeni = 2 x şimdi - önce + itme.
     Bu yüzden iki yeri değiş tokuş edince hareket aynı kuralla, son basamağına dek aynı yoldan geri döner; geri oynayan film gerçekten aynı hareketin tersidir.
     Yalnız dört işlem ve karekök kullanılır: her tarayıcıda tıpatıp aynı film çıkar. Yükseklik 1 birim, y aşağı doğru */
  var BIR = Math.pow(2, 40), H = 1 / 1200, SERT = 50000, DUVAR = .02;
  function karma(t) { t = Math.imul(t + 77, 2654435761) | 1; return function () { t ^= t << 13; t ^= t >>> 17; t ^= t << 5; return (t >>> 0) / 4294967296; }; }
  /* t numaralı taneciğin ilk hızı: yönü rasgele, sürati v'nin 0,7 ile 1,3 katı arasında */
  function ilkHiz(t, v) { var r = karma(t), a, b, q, i; for (i = 0; i < 6; i++) r(); do { a = 2 * r() - 1; b = 2 * r() - 1; q = a * a + b * b; } while (q > 1 || q < .05); q = v * (.7 + .6 * r()) / Math.sqrt(q); return [a * q, b * q]; }
  /* o: { en, cap: taneciğin çapı, p: [[x, y, u, v], ...], kapi: [a, b] ortadaki perdenin açık yeri (yoksa perde yok) } */
  function Gaz(o) {
    var n = o.p.length, en = o.en, C = o.cap, G = { n: n, en: en, kapi: o.kapi || null, x: new Float64Array(n), y: new Float64Array(n) }, X = new Float64Array(n), Y = new Float64Array(n), P = new Float64Array(n), Q = new Float64Array(n), FX = new Float64Array(n), FY = new Float64Array(n), RX = new Float64Array(n), RY = new Float64Array(n), L = [], K = SERT * H * H * BIR, r = C / 2, DERI = C * .55, i;
    for (i = 0; i < n; i++) { X[i] = Math.round(o.p[i][0] * BIR); Y[i] = Math.round(o.p[i][1] * BIR); P[i] = X[i] - Math.round(o.p[i][2] * H * BIR); Q[i] = Y[i] - Math.round(o.p[i][3] * H * BIR); RX[i] = 9; }
    function oku() { for (var i = 0; i < n; i++) { G.x[i] = X[i] / BIR; G.y[i] = Y[i] / BIR; } }
    /* yakın çiftlerin listesi: biri yeterince yer değiştirince yenilenir */
    function liste() { var x = G.x, y = G.y, i, j, dx, dy, e = C + DERI, q = DERI * DERI / 4, z = false; for (i = 0; i < n && !z; i++) { dx = x[i] - RX[i]; dy = y[i] - RY[i]; z = dx * dx + dy * dy > q; } if (!z) return; L.length = 0; for (i = 0; i < n; i++) { RX[i] = x[i]; RY[i] = y[i]; for (j = 0; j < i; j++) { dx = x[i] - x[j]; if (dx > e || dx < -e) continue; dy = y[i] - y[j]; if (dx * dx + dy * dy < e * e) L.push(i, j); } } }
    function it(i, dx, dy, d, o, k) { FX[i] += Math.round(k * K * o * dx / d); FY[i] += Math.round(k * K * o * dy / d); }
    function perde(i, a, b) { var y = G.y[i], dx = G.x[i] - en / 2, dy = y - (y < a ? a : y > b ? b : y), e = r + DUVAR, q = dx * dx + dy * dy; if (q < e * e) { q = Math.sqrt(q) || 1e-9; it(i, dx, dy, q, e - q, 2); } }
    G.adim = function () {
      var x = G.x, y = G.y, i, j, k, dx, dy, q, fx, fy, w; oku(); liste(); for (i = 0; i < n; i++) { FX[i] = FY[i] = 0; if (x[i] < r) FX[i] += Math.round(2 * K * (r - x[i])); else if (x[i] > en - r) FX[i] -= Math.round(2 * K * (x[i] - en + r)); if (y[i] < r) FY[i] += Math.round(2 * K * (r - y[i])); else if (y[i] > 1 - r) FY[i] -= Math.round(2 * K * (y[i] - 1 + r)); }
      if (G.kapi) for (i = 0; i < n; i++) if (Math.abs(x[i] - en / 2) < r + DUVAR) { if (G.kapi[1] - G.kapi[0] < .001) perde(i, 0, 1); else { if (G.kapi[0] > .001) perde(i, -1, G.kapi[0] - DUVAR); if (G.kapi[1] < .999) perde(i, G.kapi[1] + DUVAR, 2); } }           // perdenin ucu yuvarlaktır ve tam a ile b'de biter
      for (k = 0; k < L.length; k += 2) { i = L[k]; j = L[k + 1]; dx = x[i] - x[j]; dy = y[i] - y[j]; q = dx * dx + dy * dy; if (q >= C * C) continue; q = Math.sqrt(q) || 1e-9; fx = Math.round(K * (C - q) * dx / q); fy = Math.round(K * (C - q) * dy / q); FX[i] += fx; FY[i] += fy; FX[j] -= fx; FY[j] -= fy; }
      for (i = 0; i < n; i++) { w = 2 * X[i] - P[i] + FX[i]; P[i] = X[i]; X[i] = w; w = 2 * Y[i] - Q[i] + FY[i]; Q[i] = Y[i]; Y[i] = w; }
    };
    var art = 0; G.yuru = function (dt) { art += dt; while (art >= H) { G.adim(); art -= H; } oku(); };
    G.cevir = function () { var t = X; X = P; P = t; t = Y; Y = Q; Q = t; oku(); };                 // hızları ters çevirir
    G.surat = function () { for (var i = 0, s = 0; i < n; i++) s += Math.hypot(X[i] - P[i], Y[i] - Q[i]) / BIR / H; return n ? s / n : 0; };
    G.tam = function () { return [Array.from(X), Array.from(Y)]; }; oku(); return G;
  }
  /* film: saniyede 60 kare. F.hazirla(t): en az t saniyesini çeker; F.cek(ms): o kadar süre ayırıp çekmeyi sürdürür; F.yer(t): o andaki yerler */
  function Film(o, sure) {
    var G = Gaz(o), n = G.n, F = { n: n, sure: sure, son: 0, gaz: G, kareler: [], x: new Float64Array(n), y: new Float64Array(n) }, top = Math.round(sure * 60);
    function yaz() { var k = new Float32Array(2 * n); for (var i = 0; i < n; i++) { k[i] = G.x[i]; k[n + i] = G.y[i]; } F.kareler.push(k); F.son = (F.kareler.length - 1) / 60; }
    function bir() { for (var i = 0; i < 20; i++) G.adim(); G.yuru(0); yaz(); } yaz();
    F.bitti = function () { return F.kareler.length > top; };
    F.hazirla = function (t) { while (F.son < t - 1e-9 && !F.bitti()) bir(); return F; };
    F.cek = function (ms) { var t = performance.now(); while (!F.bitti() && performance.now() - t < ms) bir(); return F.bitti(); };
    F.yer = function (t) { t = A.sinir(t, 0, sure); F.hazirla(t + 1 / 60); var i = Math.min(F.kareler.length - 1, Math.floor(t * 60 + 1e-6)), a = F.kareler[i], b = F.kareler[Math.min(i + 1, F.kareler.length - 1)], k = A.sinir(t * 60 - i, 0, 1); for (i = 0; i < n; i++) { F.x[i] = a[i] + (b[i] - a[i]) * k; F.y[i] = a[n + i] + (b[n + i] - a[n + i]) * k; } return F; };
    return F;
  }
  /* yol sayısı: kutu sx x sy odaya bölünür; tanecikler odalara bu sayılarla kaç değişik yoldan dağılabilir? Sayı çok büyük olduğu için logaritması alınır */
  var LF = [0]; for (var lfi = 1; lfi <= 400; lfi++) LF.push(LF[lfi - 1] + Math.log(lfi));
  function yolSay(x, y, n, en, sx, sy) { var c = [], i, s = LF[n]; for (i = 0; i < sx * sy; i++) c.push(0); for (i = 0; i < n; i++) c[Math.min(sx - 1, Math.max(0, Math.floor(x[i] / en * sx))) + sx * Math.min(sy - 1, Math.max(0, Math.floor(y[i] * sy)))]++; for (i = 0; i < c.length; i++) s -= LF[c[i]]; return s; }
  function yolEnCok(n, m) { var s = LF[n], a = Math.floor(n / m), k = n - a * m; return s - k * LF[a + 1] - (m - k) * LF[a]; }

  /* ================= çizim ================= */
  /* çok sayıda yuvarlak tek bir path olur: akıcı kalır */
  function top(x, y, r) { return 'M' + (x - r).toFixed(1) + ' ' + y.toFixed(1) + 'a' + r + ' ' + r + ' 0 1 0 ' + 2 * r + ' 0a' + r + ' ' + r + ' 0 1 0 ' + -2 * r + ' 0'; }
  /* tanecik takımı: s bir birimin boyu, (x, y) kutunun sol üstü, r yarıçap (birim). T.ciz(X, Y, n, renk): renk dizisinde 2 olan sarı, ötekiler mavi */
  function Tane(ust, x, y, s, r, w) {
    var g = el('g', {}, ust), m = el('path', { fill: R.mavi, stroke: R.ink, 'stroke-width': w }, g), t = el('path', { fill: R.sari, stroke: R.ink, 'stroke-width': w }, g), q = +(r * s - w * .3).toFixed(2);
    return { g: g, ciz: function (X, Y, n, renk) { var a = '', b = '', i, d; for (i = 0; i < n; i++) { d = top(x + X[i] * s, y + Y[i] * s, q); if (renk && renk[i] === 2) b += d; else a += d; } ver(m, { d: a }); ver(t, { d: b }); } };
  }
  /* film karesi: delikli koyu şeridin içinde beyaz resim. (x, y, w, h) resmin yeri, b: şeridin kalınlığı */
  function Kare(ust, x, y, w, h, b) {
    var g = el('g', {}, ust), n = Math.round((w + b * .8) / (b * 1.25)), e = (w + b * .8) / n, d = '', i, u = b * .52, v = b * .4; el('rect', { x: x - b * .4, y: y - b, width: w + b * .8, height: h + 2 * b, rx: b * .22, fill: R.ink }, g);
    for (i = 0; i < n; i++) [y - b * .5, y + h + b * .5].forEach(function (Y) { d += 'M' + (x - b * .4 + (i + .5) * e - u / 2).toFixed(1) + ' ' + (Y - v / 2).toFixed(1) + 'h' + u.toFixed(1) + 'v' + v.toFixed(1) + 'h' + -u.toFixed(1) + 'z'; });
    el('path', { d: d, fill: '#fff' }, g); el('rect', { x: x, y: y, width: w, height: h, fill: '#fff' }, g); return g;
  }
  /* filmin yönü: ileri tek üçgen, geri iki üçgen. (x, y) ortası, b boyu */
  function Isaret(ust, x, y, b) { var p = el('path', { fill: R.ink, stroke: R.ink, 'stroke-width': b * .1, 'stroke-linejoin': 'round' }, ust); return { p: p, yaz: function (yon) { ver(p, { d: yon > 0 ? 'M' + (x - b * .36) + ' ' + (y - b * .5) + 'v' + b + 'l' + b * .86 + ' ' + -b * .5 + 'z' : 'M' + x + ' ' + (y - b * .42) + 'v' + b * .84 + 'l' + -b * .72 + ' ' + -b * .42 + 'zM' + (x + b * .72) + ' ' + (y - b * .42) + 'v' + b * .84 + 'l' + -b * .72 + ' ' + -b * .42 + 'z' }); } }; }
  /* düğmenin dokunulan yerini büyütür: resim küçülünce parmağa dar gelmesin */
  function parmak(d, w, h) { d.g.insertBefore(el('rect', { x: -w / 2, y: -h / 2, width: w, height: h, fill: 'transparent' }), d.g.firstChild); return d; }
  /* perdenin bir parçası, y0'dan y1'e; uc: 1 alt ucu, -1 üst ucu yuvarlak, 0 düz */
  function perdeYolu(x, w, y0, y1, uc) { var r = Math.min(w / 2, Math.max(0, y1 - y0)), n = function (v) { return v.toFixed(1); }; return uc > 0 ? 'M' + n(x) + ' ' + n(y0) + 'V' + n(y1 - r) + 'a' + n(w / 2) + ' ' + n(r) + ' 0 0 0 ' + n(w) + ' 0V' + n(y0) + 'Z' : uc < 0 ? 'M' + n(x) + ' ' + n(y1) + 'V' + n(y0 + r) + 'a' + n(w / 2) + ' ' + n(r) + ' 0 0 1 ' + n(w) + ' 0V' + n(y1) + 'Z' : 'M' + n(x) + ' ' + n(y0) + 'h' + n(w) + 'V' + n(y1) + 'h' + n(-w) + 'Z'; }
  function yaklas(v, h, dt, sn) { return h + (v - h) * Math.exp(-dt / sn); }

  /* ---- tanecikle çizilen resimlerin yerleri: 30 sütun, 12 sıra; perdenin geçtiği orta boş kalır ---- */
  var KOL = 30, SAT = 12, AR = .082, CAP = .07, EN = 2.517, YR = .034;
  function yeri(i) { var c = i % KOL; return [c < 15 ? .049 + c * AR : EN / 2 + .0615 + (c - 15) * AR, .049 + Math.floor(i / KOL) * AR]; }
  /* L: [[yer, renk], ...] */
  function kutuHali(L, v, kapi) { return { en: EN, cap: CAP, kapi: kapi, p: L.map(function (q) { var a = yeri(q[0]), h = ilkHiz(q[0], v); return [a[0], a[1], h[0], h[1]]; }) }; }
  function yuz(kay) {                                            // gülen yüz: çevresi sarı, gözleri ve ağzı mavi
    var L = [], r, c, M = { 53: 1, 54: 1, 93: 1, 94: 1, 46: 1, 106: 1, 57: 1, 97: 1, 68: 1, 78: 1, 88: 1 }; for (r = 0; r < SAT; r++) for (c = 0; c < 15; c++) { if (M[c * 10 + r]) L.push([r * KOL + c + kay, 1]); else if (Math.abs(Math.sqrt((c - 7) * (c - 7) + (r - 5.5) * (r - 5.5)) - 5.35) < .5) L.push([r * KOL + c + kay, 2]); } return L;
  }
  function renkler(L) { return L.map(function (q) { return q[1]; }); }

  var AN = A.zamanAn = {};                                     // öğretmen sayfasının resimleri için: sahneyi anlatan ana getirir

  /* ---- 1. Kapak: perdede iki bilye çarpışıp durur, yönü anlaşılmaz. 11. Kapanış: aynı perdede tanecikler kendiliğinden bir yüz olur, yönü hemen anlaşılır ---- */
  function manzara(kok, yatay, dik, geri) {
    var svg = resim(kok), Q, V, gaz, tane, film, renk, t = 0, bekle = 0, SON = 6.4;
    function ciz() { if (geri) { film.yer(t); tane.ciz(film.x, film.y, film.n, renk); } else tane.ciz(gaz.x, gaz.y, gaz.n); }
    if (geri) AN.kapanis = function () { t = .28; ciz(); };
    return {
      boy: function () {
        V = A.tuval(svg, yatay.boy, dik.boy); Q = V.dik ? dik : yatay; var en = geri ? EN / 2 + .02 : 2, w = Q.h * en, b = Q.h * .13, x = Q.x, y = Q.ust, i; el('rect', { x: -900, y: Q.y, width: V.w + 1800, height: V.h * 2, fill: R.zemin }, svg); A.cizgi(svg, 'M-900 ' + Q.y + 'H' + (V.w + 900), 5);
        A.cizgi(svg, 'M' + (x + w * .2) + ' ' + (y + Q.h) + 'L' + (x + w * .12) + ' ' + Q.y + 'M' + (x + w * .8) + ' ' + (y + Q.h) + 'L' + (x + w * .88) + ' ' + Q.y, 9); Kare(svg, x, y, w, Q.h, b);
        if (geri) { var L = yuz(0); renk = renkler(L); if (!film) { var o = kutuHali(L, .62); o.en = EN / 2 - .0125; film = Film(o, SON); } en = o ? o.en : film.gaz.en; tane = Tane(svg, x + (w - en * Q.h) / 2, y, Q.h, YR, Q.h > 170 ? 3 : 2); }
        else { gaz = gaz || Gaz({ en: 2, cap: .19, p: [[.45, .35, .3, .21], [1.5, .6, -.27, .19]] }); tane = Tane(svg, x, y, Q.h, .092, 4.5); }
        var k = el('g', { transform: 'translate(' + Q.kisi + ' ' + Q.y + ') scale(' + Q.s + ')' }, svg); k.innerHTML = A.cocuk({ el: [[8, -44], [24, -58]], sac: '#4A2C22' }) + '<rect x="19" y="-69" width="8" height="17" rx="2.500" fill="' + R.ink + '" transform="rotate(38 23 -60)"/>'; ciz();
      },
      git: function () { if (geri) { t = A.az ? 0 : SON; bekle = 0; } ciz(); },
      kare: function (dt) {
        if (A.az) return; if (!geri) { gaz.yuru(dt); return ciz(); }
        if (t > 0) { t = Math.max(0, t - dt); if (SON - t < .3) ver(tane.g, { opacity: ((SON - t) / .3).toFixed(2) }); else tane.g.removeAttribute('opacity'); ciz(); } else { bekle += dt; if (bekle > 2.6) ver(tane.g, { opacity: Math.max(0, 1 - (bekle - 2.6) / .3).toFixed(2) }); if (bekle > 2.9) { bekle = 0; t = SON; ciz(); } }
      }
    };
  }
  A.sahne('kapak', function (kok) { return manzara(kok, { boy: [1366, 470], y: 345, x: 800, ust: 62, h: 226, kisi: 715, s: 1.25 }, { boy: [480, 400], y: 268, x: 142, ust: 74, h: 150, kisi: 76, s: 1.05 }); });
  A.sahne('kapanis', function (kok) { return manzara(kok, { boy: [1366, 420], y: 300, x: 860, ust: 32, h: 218, kisi: 770, s: 1.2 }, { boy: [480, 330], y: 214, x: 190, ust: 36, h: 140, kisi: 110, s: .95 }, true); });

  /* ---- 2. Mavi ile sarı arasındaki perde kalkar. İki yandaki borular o yandaki mavileri sayar; çocuk sağdaki borunun nereye dolacağını işaretler ---- */
  A.sahne('isinma', function (kok) {
    var svg = resim(kok), V, Q, gaz, tane, perde, boru, dolu = [1, 0], g, t = 0, N = 24, renk = [], SON = 11, T = A.tahmin(svg, { uzak: 110, yer: function (k) { return { x: Q.bx[1] + Q.bw / 2, y: Q.y + Q.h * (1 - k), a: 0 }; } });
    function yeni() { var L = [], r, c; for (c = 0; c < 6; c++) for (r = 0; r < 4; r++) { L.push([(r * 3 + 1 + c % 2) * KOL + 1 + Math.round(c * 2.3), 1]); L.push([(r * 3 + 1 + c % 2) * KOL + 16 + Math.round(c * 2.3), 2]); } renk = renkler(L); gaz = Gaz(kutuHali(L, .74, [1, 1])); t = 0; dolu = [1, 0]; }
    function say() { var i, s = 0; for (i = 0; i < gaz.n; i++) if (renk[i] === 1 && gaz.x[i] > EN / 2) s++; return s / N; }
    function ilerle(dt) { t += dt; gaz.kapi = [1 - A.yumusak(t / .9), 1]; gaz.yuru(dt); var s = say(); dolu[1] = yaklas(dolu[1], s, dt, .35); dolu[0] = 1 - dolu[1]; }
    function ciz() { tane.ciz(gaz.x, gaz.y, gaz.n, renk); var a = 1 - A.yumusak(t / .9); ver(perde, { height: Math.max(0, a * Q.h).toFixed(1) }); perde.style.display = a > .01 ? '' : 'none'; boru.forEach(function (b, i) { ver(b, { y: (Q.y + Q.h * (1 - dolu[i])).toFixed(1), height: (Q.h * dolu[i]).toFixed(1) }); }); }
    AN.isinma = function () { while (t < SON) ilerle(1 / 60); ciz(); };
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 350], [480, 210]); Q = V.dik ? { x: 40, y: 8, h: 142, bw: 22, bx: [6, 410] } : { x: 262, y: 8, h: 284, bw: 50, bx: [168, 1022] }; var w = Q.h * EN; if (!gaz) yeni();
        boru = Q.bx.map(function (x, i) { el('rect', { x: x, y: Q.y, width: Q.bw, height: Q.h, fill: '#fff' }, svg); var b = el('rect', { x: x, y: Q.y, width: Q.bw, height: 0, fill: R.mavi }, svg); el('rect', { x: x, y: Q.y, width: Q.bw, height: Q.h, rx: 6, fill: 'none', stroke: R.ink, 'stroke-width': V.dik ? 3.5 : 5 }, svg); A.yazi(svg, x + Q.bw / 2 + (V.dik ? (i ? 0 : 6) : 0), Q.y + Q.h + (V.dik ? 38 : 53), i ? 'sağda' : 'solda', { b: V.dik ? 19 : 30, k: 600 }); return b; });
        el('rect', { x: Q.x, y: Q.y, width: w, height: Q.h, fill: '#fff' }, svg); tane = Tane(svg, Q.x, Q.y, Q.h, YR, V.dik ? 1.8 : 3.2); perde = el('rect', { x: Q.x + w / 2 - DUVAR * Q.h, y: Q.y, width: 2 * DUVAR * Q.h, height: Q.h, fill: GRI, stroke: R.ink, 'stroke-width': V.dik ? 1.6 : 3 }, svg);
        el('rect', { x: Q.x, y: Q.y, width: w, height: Q.h, rx: 4, fill: 'none', stroke: R.ink, 'stroke-width': V.dik ? 3.5 : 5 }, svg); g = el('g', {}, svg);
      },
      git: function (k, canli) { if (!k || !canli) yeni(); if (k) { if (canli) A.beklet(); else for (var i = 0; i < SON * 60; i++) ilerle(1 / 60); } T.ciz(g); ciz(); },
      kare: function (dt) { if (!A.k) { if (!A.az) { gaz.kapi = [1, 1]; gaz.yuru(dt); ciz(); } return; } for (var i = !A.bekler && t < SON ? 5 : 1; i > 0; i--) ilerle(dt); if (t > SON) A.goster(); ciz(); }
    };
  });

  /* ---- 3. Kedi bardağı iter, bardak düşüp kırılır. Parçaların yolu zamanın işlevidir: Film geri sarılınca her parça aynı yoldan döner ---- */
  var BARDAK = (function () {
    var P = { a: [-21, -31], b: [-6, -31], c: [10, -31], d: [21, -31], e: [-19.8, -10], f: [19.6, -7], g: [-18.6, 13], h: [18.2, 15], i: [-17, 31], j: [3, 31], k: [17, 31], m: [-4, -12], n: [8, 6], o: [-7, 13] };
    var L = ['abme', 'bcm', 'cdfnm', 'emog', 'mno', 'nfh', 'onhkj', 'goji'].map(function (s) { return s.split('').map(function (c) { return P[c]; }); }), G = 1960, H0 = 150, SURAT = 220, KEN = 20, OM = 4.2, F = { sur: 0 };
    var X0 = -46, ivme = SURAT * SURAT / 2 / (KEN - X0), t0 = SURAT / ivme, i;                                                  // kedi iterken bardak hızlanır, tabanı kenardan çıkınca düşer
    function dondur(p, a) { var c = Math.cos(a), s = Math.sin(a); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; }
    function dip(L, a) { return Math.max.apply(null, L.map(function (p) { return dondur(p, a)[1]; })); }                       // en alttaki köşe, ortasından ne kadar aşağıda
    /* bardağın ortası: masanın kenarı x = 0, masanın üstü y = 0 */
    function butun(t) { if (t < t0) { return [X0 + ivme * t * t / 2, -31, 0]; } t -= t0; return [KEN + SURAT * t, -31 + G * t * t / 2, OM * t]; }
    var DIS = [P.a, P.d, P.k, P.i], tc = t0; while (butun(tc)[1] + dip(DIS, butun(tc)[2]) < H0) tc += .0005; var C = butun(tc), YER = [-64, 34, 196, -20, 82, 152, 116, 234], ACI = [-2.1, 3.4, 4.9, -3.6, 2.5, 5.6, 1.35, 6.4], UC = [.34, .5, .56, .42, .62, .47, .3, .66];
    var parca = L.map(function (p, i) { var m = [0, 0]; p.forEach(function (q) { m[0] += q[0] / p.length; m[1] += q[1] / p.length; }); var ic = p.map(function (q) { return [q[0] - m[0], q[1] - m[1]]; }), b = dondur(m, C[2]), x = C[0] + b[0], y = C[1] + b[1], a1 = ACI[i], son = H0 - dip(ic, a1), tl = UC[i], kay = .13; return { ic: ic, x: x, y: y, a: C[2], a1: a1, tl: tl, vy: (son - y - G * tl * tl / 2) / tl, vx: (C[0] + YER[i] - x) / (tl + kay * .97), kay: kay, d: 'M' + ic.map(function (q) { return q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join('L') + 'Z' }; });
    F.sur = tc + 1.3; F.kir = tc; F.t0 = t0; F.parca = parca; F.butun = butun; F.H0 = H0; F.itis = function (t) { return Math.min(t, t0); };
    F.parcaYeri = function (p, t) { t = Math.max(0, t - tc); var u = Math.min(t, p.tl), k = t - u, a = p.a + (p.a1 - p.a) * u / p.tl, x = p.x + p.vx * (u + p.kay * (1 - Math.exp(-k / p.kay))), y = p.y + p.vy * u + G * u * u / 2; return [x, Math.min(y, H0 - dip(p.ic, a)), a]; };
    return F;
  })();
  function kedi(ust) {                                           // oturan kedi, sağa bakar; (0, 0) oturduğu yer. Dönen: pati(x, y)
    var I = R.ink, P = '#A9B4C6', K = '#7F8DA6', g = el('g', { 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, ust);
    function uzuv(d, w) { return [el('path', { d: d, fill: 'none', stroke: I, 'stroke-width': w + 7 }, g), el('path', { d: d, fill: 'none', stroke: P, 'stroke-width': w }, g)]; }
    uzuv('M-44-10C-84-6-92-34-74-52', 11); el('path', { d: 'M-50 0C-60-44-34-78 2-84L22-70C30-44 26-20 26 0Z', fill: P, stroke: I, 'stroke-width': 4 }, g); el('path', { d: 'M-46-36L-30-34M-38-52L-22-48M-24-66L-12-60', stroke: K, 'stroke-width': 5, fill: 'none' }, g);
    el('path', { d: 'M4 0V-26M4 0H28', stroke: I, 'stroke-width': 3.6, fill: 'none' }, g); var kol = uzuv('', 10);
    el('path', { d: 'M-8-104L-10-134 8-122ZM30-122L46-136 48-106Z', fill: P, stroke: I, 'stroke-width': 4 }, g); el('ellipse', { cx: 19, cy: -99, rx: 31, ry: 26, fill: P, stroke: I, 'stroke-width': 4 }, g); el('path', { d: 'M12-125v9M20-126v10M28-125v9', stroke: K, 'stroke-width': 4.500, fill: 'none' }, g);
    el('path', { d: 'M22-92C22-82 46-82 45-95 42-102 26-102 22-92Z', fill: '#fff' }, g); el('path', { d: 'M31-98h7l-3.500 4.500ZM34.500-93c0 5-8 6-10 2M34.500-93c0 5 7 5 9 1', fill: I, 'fill-opacity': 0, stroke: I, 'stroke-width': 2.800 }, g); el('path', { d: 'M31-98h7l-3.500 4.500Z', fill: I, stroke: I, 'stroke-width': 2 }, g);
    [[17, -104], [40, -104]].forEach(function (q) { el('ellipse', { cx: q[0], cy: q[1], rx: 3.2, ry: 4.4, fill: I }, g); });
    return function (x, y) { var d = 'M12-52Q' + ((12 + x) / 2 + 2) + ' ' + (y - 8) + ' ' + x.toFixed(1) + ' ' + y.toFixed(1); kol.forEach(function (k) { k.setAttribute('d', d); }); };
  }
  A.sahne('bardak', function (kok) {
    var svg = resim(kok), V, t = 0, yon = 1, bekle = 0, say = 0, sonK = -1, sahne, pati, bardak, kirik, isaret, HIZ = .55, F = BARDAK;
    function ciz() {
      var b = F.butun(Math.min(t, F.kir)), q = t >= F.kir; bardak.style.display = q ? 'none' : ''; kirik.style.display = q ? '' : 'none'; if (!q) ver(bardak, { transform: 'translate(' + b[0].toFixed(2) + ' ' + b[1].toFixed(2) + ') rotate(' + (b[2] * 180 / PI).toFixed(2) + ')' });
      else F.parca.forEach(function (p, i) { var y = F.parcaYeri(p, t); ver(kirik.childNodes[i], { transform: 'translate(' + y[0].toFixed(2) + ' ' + y[1].toFixed(2) + ') rotate(' + (y[2] * 180 / PI).toFixed(2) + ')' }); });
      var u = F.butun(F.itis(t))[0] - 25 + 116, c = A.yumusak((t - F.t0 - .12) / .5); pati(u + (20 - u) * c, -26 + (18) * c); isaret.p.style.display = A.k ? '' : 'none'; isaret.yaz(yon);
    }
    AN.bardak = function () { t = F.kir + .3; ciz(); };
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 420], [480, 350]); var d = V.dik, q = d ? { x: 12, y: 26, w: 456, h: 300, b: 22, e: 176, m: 142, s: .74 } : { x: 210, y: 40, w: 820, h: 340, b: 36, e: 540, m: 172, s: 1 }, id = 'krb'; Kare(svg, q.x, q.y, q.w, q.h, q.b); el('rect', { x: q.x, y: q.y, width: q.w, height: q.h }, el('clipPath', { id: id }, svg)); var ic = el('g', { 'clip-path': 'url(#' + id + ')' }, svg);
        sahne = el('g', { transform: 'translate(' + q.e + ' ' + (q.y + q.m) + ') scale(' + q.s + ')' }, ic); el('rect', { x: -700, y: F.H0, width: 1500, height: 200, fill: R.zemin }, sahne); A.cizgi(sahne, 'M-700 ' + F.H0 + 'H800', 5); A.cizgi(sahne, 'M-34 16V' + (F.H0 - 4) + 'M-214 16V' + (F.H0 - 4), 13); A.cizgi(sahne, 'M-34 16V' + (F.H0 - 7) + 'M-214 16V' + (F.H0 - 7), 6, '#C98A5E'); A.kutu(sahne, -254, 0, 254, 16, 4, '#DDB07A', 5);
        pati = kedi(el('g', { transform: 'translate(-116 -3)' }, sahne)); bardak = el('g', {}, sahne); A.sekil(bardak, 'M-21-31H21L17 31H-17Z', '#CFE8F7', 4.5); A.cizgi(bardak, 'M-12-18L-10 12', 4, '#fff'); kirik = el('g', {}, sahne); F.parca.forEach(function (p) { A.sekil(kirik, p.d, '#CFE8F7', 3.6); });
        isaret = Isaret(svg, q.x + q.w - (d ? 36 : 56), q.y + (d ? 34 : 52), d ? 28 : 42);
      },
      git: function (k, canli) { if (k === 2 && canli) return; bekle = 0; if (canli || k !== sonK) say = 0; sonK = k; if (canli && k) A.ses.camHazir(); if (!k) { t = F.sur; yon = 1; } else { yon = -1; t = canli ? F.sur : 0; } ciz(); },
      kare: function (dt) {
        if (!A.k) return; if (yon < 0 ? t <= 0 : t >= F.sur) { bekle += dt; if (bekle > 1.5) { bekle = 0; yon = -yon; ciz(); } return; }
        /* ilk iki gidiş dönüşte duyulur. Geri sararken aynı ses tersten çalar ve bardak bütünlendiği anda kesilir */
        var o = t, B = F.kir + A.ses.CAM * HIZ; t = A.sinir(t + yon * dt * HIZ, 0, F.sur); if (yon > 0 ? o < F.kir && t >= F.kir : o > B && t <= B) if (say++ < 4) A.ses.cam(yon < 0, .55); ciz();
      }, cik: function () { sonK = -1; }
    };
  });

  /* ---- 4. İki film: birinde iki, ötekinde kırk bilye. İkisi de geri oynar. Sonra çocuk sayıyı ve yönü değiştirir; film iki ucunda da biraz bekleyip döner ---- */
  var SAYI = [2, 3, 5, 10, 20, 40], BF = {};
  function bilyeFilm(n) { if (!BF[n]) { var p = [], i, k, h; for (i = 0; i < n; i++) { k = (i * 17 + 11) % 40; h = ilkHiz(k + 100, .6); p.push([.07 + (k % 5) * .108, .122 + Math.floor(k / 5) * .108, h[0], h[1]]); } BF[n] = Film({ en: 2, cap: .1, p: p }, 7); } return BF[n]; }
  A.sahne('bilye', function (kok) {
    var svg = resim(kok), V, L = [], elle = false, ayar = sifir();
    function sifir() { return [{ s: 0, yon: -1 }, { s: 5, yon: -1 }]; }
    function panel(i) {
      var a = ayar[i], d = V.dik, b = d ? 15 : 24, w = d ? Math.min(300, 2 * (V.h / 2 - 2 * b - 62)) : Math.min(546, 2 * (V.h - 2 * b - 66)), h = w / 2, x = d ? (480 - w) / 2 : 620 + (i ? 1 : -1) * 310 - w / 2, y = d ? i * V.h / 2 + b + 2 : b + 2, P = { t: 7, bekle: 0, ac: 1, don: 0 }, film, g = el('g', {}, svg); Kare(g, x, y, w, h, b);
      var tane = Tane(g, x, y, h, .049, d ? 2.2 : 3.4), alt = y + h + b + (d ? 25 : 38), yb = d ? 22 : 28, kg = el('g', {}, svg), kx = d ? 50 : x, kw = d ? 380 : w, orta = kx + kw * .27, ad = A.yazi(kg, orta, alt + yb * .35, '', { b: d ? 21 : 32, k: 700 }), ara = d ? 80 : 112, D = [['−', -1], ['+', 1]].map(function (q) { var z = parmak(A.dugme(kg, orta + q[1] * ara, alt, q[0], function () { var y = A.sinir(a.s + q[1], 0, SAYI.length - 1); if (y === a.s) return; a.s = y; P.yeni(); }, { b: yb, w: yb * 1.8 }), Math.max(V.par, yb * 2), Math.max(V.par, yb * 1.6)); z.g.setAttribute('aria-label', q[1] > 0 ? 'bilye ekle' : 'bilye çıkar'); return z; });
      var cevir = parmak(A.dugme(kg, kx + kw * .81, alt, 'yön: ileri', function () { a.yon = -a.yon; P.bekle = 0; yaz(); }, { b: yb, w: yb * 6 }), yb * 6.2, Math.max(V.par, yb * 1.6));
      function yaz() { cevir.yaz(a.yon > 0 ? 'yön: ileri' : 'yön: geri'); ad.textContent = SAYI[a.s] + ' bilye'; D.forEach(function (z, j) { ver(z.g, { opacity: (j ? a.s === SAYI.length - 1 : a.s === 0) ? .35 : 1 }); }); }
      P.yeni = function () { film = bilyeFilm(SAYI[a.s]); P.t = a.yon < 0 ? 7 : 0; P.bekle = 0; P.don = 0; P.ac = 0; yaz(); P.ciz(); };
      P.ciz = function () { film.yer(P.t); tane.ciz(film.x, film.y, film.n); ver(tane.g, { opacity: P.ac.toFixed(2) }); kg.style.display = elle ? '' : 'none'; };
      P.kare = function (dt) {
        if (P.don) { P.ac -= dt / .3; if (P.ac <= 0) { P.ac = 0; P.don = 0; P.t = a.yon < 0 ? 7 : 0; } return P.ciz(); } if (P.ac < 1) P.ac = Math.min(1, P.ac + dt / .3);
        var son = a.yon < 0 ? P.t <= 0 : P.t >= 7; if (son) { P.bekle += dt; if (P.bekle > 1.4) { P.bekle = 0; if (elle) { a.yon = -a.yon; yaz(); } else P.don = 1; } } else P.t = A.sinir(P.t + a.yon * dt, 0, 7); P.ciz();
      };
      P.yeni(); P.ac = 1; P.ciz(); return P;
    }
    AN.bilye = function () { L.forEach(function (P) { P.t = 1.3; P.ciz(); }); };
    return {
      boy: function () { V = tuval(svg, [1240, 330, 400], [480, 400, 520]); L = [panel(0), panel(1)]; }, cik: function () { elle = false; ayar = sifir(); },
      git: function (k, canli) { if (k < 2) { elle = false; ayar = sifir(); this.boy(); if (k && !canli) L.forEach(function (P) { P.t = 1.2; P.ciz(); }); return; } if (elle) return; elle = true; var e = L; this.boy(); if (canli) L.forEach(function (P, i) { P.t = e[i].t; P.ac = e[i].ac; P.don = e[i].don; P.ciz(); }); },
      kare: function (dt) { if (A.k) L.forEach(function (P) { P.kare(dt); }); }
    };
  });

  /* ---- 5. Tanecikler iki odaya kaç değişik yoldan dağılır? Her değişik diziliş bir küçük kutu olur, sağdaki tanecik sayısına göre sütununa girer ---- */
  var YUVA = { 2: [[.5, .27], [.5, .73]], 3: [[.3, .27], [.7, .5], [.3, .73]], 4: [[.28, .27], [.72, .27], [.28, .73], [.72, .73]], 5: [[.24, .25], [.76, .25], [.5, .5], [.24, .75], [.76, .75]], 6: [[.27, .19], [.73, .19], [.27, .5], [.73, .5], [.27, .81], [.73, .81]] };
  function sayac(k) { for (var s = 0; k; k >>= 1) s += k & 1; return s; }
  A.sahne('diz', function (kok) {
    var svg = resim(kok), V, Q, n = 4, k = 0, gor = {}, top_ = [], yer = [], kucuk, alan, dugme, uc, vurgu, mini, adim = -1, t = 0, elle = false;
    function odaYeri(i) { var u = YUVA[n][i], s = Q.b; return [Q.x + (((k >> i) & 1) + u[0]) * s, Q.y + u[1] * s * Q.oran]; }
    function kur() {                                             // n değişince: toplar, küçük kutular
      kucuk.textContent = ''; alan.textContent = ''; vurgu = null; mini = []; var N = 1 << n, C = [], i, m, M = 0; for (i = 0; i <= n; i++) C.push(0); for (m = 0; m < N; m++) { i = sayac(m); mini[m] = [i, C[i]++]; M = Math.max(M, C[i]); }
      var o = Q.oran, enb = Math.min((Q.w - n * 10) / (n + 1) / 2, V.dik ? 38 : 56), bs = Math.min(enb, (Q.h / M - (n > 4 ? 3 : 7)) / o), bx = Math.min(enb, bs * 1.7), mw = 2 * bx, mh = bs * o, ay = Q.h / M, ax = Math.min((Q.w - mw) / n, mw * 1.45), x0 = Q.mx + (Q.w - ax * n - mw) / 2, w = Math.max(1.2, bs * .055); ay = Math.min(ay, mh * 1.16);
      uc.forEach(function (u, i) { var y = V.dik ? 50 : 76; ver(u, { x: A.sinir(x0 + mw / 2 + (i ? ax * n : 0), Q.mx + y - 2, Q.mx + Q.w - y + 2).toFixed(1) }); });        // yazılar ilk ve son sütunun altında durur
      for (m = 0; m < N; m++) { var g = el('g', { transform: 'translate(' + (x0 + mini[m][0] * ax).toFixed(1) + ' ' + (Q.my + Q.h - (mini[m][1] + 1) * ay).toFixed(1) + ')' }, kucuk), d = ''; el('rect', { width: mw, height: mh, rx: Math.min(4, bs * .1), fill: MOR, stroke: R.ink, 'stroke-width': w }, g); A.cizgi(g, 'M' + bx + ' 0v' + mh, w * .8); for (i = 0; i < n; i++) d += top((((m >> i) & 1) + YUVA[n][i][0]) * bx, YUVA[n][i][1] * mh, +(bs * .13).toFixed(2)); el('path', { d: d, fill: R.mavi }, g); mini[m].g = g; mini[m].kare = g.firstChild; }
      top_ = YUVA[n].map(function (_, i) {
        var g = el('g', { role: 'button', tabindex: 0, 'aria-label': (i + 1) + '. taneciği öteki odaya geçir' }, alan), s = Q.b, r = Q.r; el('circle', { r: Math.max(r + 4, V.par / 2), fill: 'transparent' }, g); el('circle', { r: r, fill: R.mavi, stroke: R.ink, 'stroke-width': V.dik ? 3 : 4.5, 'class': 'govde' }, g); A.yazi(g, 0, r * .4, String(i + 1), { b: r * 1.15, k: 700, renk: '#fff' });
        function bas(e) { e.preventDefault(); if (elle) sec(k ^ (1 << i)); } g.addEventListener('click', bas); g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') bas(e); }); return g;
      }); yer = []; sec(k); goster();
    }
    function goster() { mini.forEach(function (m, i) { m.g.style.display = elle || gor[i] ? '' : 'none'; }); dugme.yaz('Tanecik: ' + n); dugme.g.style.display = elle ? '' : 'none'; top_.forEach(function (g) { g.style.cursor = elle ? 'pointer' : 'default'; ver(g.querySelector('.govde'), { stroke: elle ? R.tut : R.ink }); }); }
    function sec(y) { top_.forEach(function (g, i) { if (((y ^ k) >> i) & 1) { var o = document.activeElement === g; alan.appendChild(g); if (o) g.focus(); } }); if (vurgu) { ver(vurgu.kare, { fill: MOR, 'stroke-width': vurgu.w }); } k = y; vurgu = mini[k]; vurgu.w = vurgu.kare.getAttribute('stroke-width'); ver(vurgu.kare, { fill: KOYUMOR, 'stroke-width': +vurgu.w * 2.2 }); gor[k] = 1; vurgu.g.style.display = ''; kucuk.appendChild(vurgu.g); }
    function ciz(dt) { top_.forEach(function (g, i) { var h = odaYeri(i); if (!yer[i] || dt === undefined) yer[i] = h; else { yer[i] = [yaklas(yer[i][0], h[0], dt, .075), yaklas(yer[i][1], h[1], dt, .075)]; } ver(g, { transform: 'translate(' + yer[i][0].toFixed(1) + ' ' + yer[i][1].toFixed(1) + ') scale(' + (1 + .16 * Math.min(1, Math.hypot(yer[i][0] - h[0], yer[i][1] - h[1]) / Q.b * 2)).toFixed(3) + ')' }); }); }                          // oda değiştiren tanecik ötekilerin üstünden, kaldırılmış gibi geçer
    return {
      boy: function () {
        V = tuval(svg, [1240, 330, 400], [480, 400, 520]); var d = V.dik, h; if (d) { h = 184; Q = { x: 40, y: 6, b: 200, oran: .8, r: 22 }; Q.my = 166 + 62; Q.h = V.h - Q.my - 30; Q.mx = 4; Q.w = 472; } else { Q = { x: 30, y: 34, b: 236, oran: 1, r: 33, mx: 560, w: 660, my: 6, h: V.h - 52 }; }
        var w = 2 * Q.b, H = Q.b * Q.oran, kl = d ? 4 : 5; el('rect', { x: Q.x, y: Q.y, width: w, height: H, rx: 6, fill: '#fff', stroke: R.ink, 'stroke-width': kl }, svg); A.cizgi(svg, 'M' + (Q.x + Q.b) + ' ' + Q.y + 'v' + H, kl);
        kucuk = el('g', {}, svg); alan = el('g', {}, svg); dugme = parmak(A.dugme(svg, Q.x + Q.b, Q.y + H + (d ? 30 : 52), 'Tanecik: 4', function () { n = n === 6 ? 2 : n + 1; k = 0; kur(); ciz(); }, { b: d ? 21 : 28, w: d ? 150 : 210 }), d ? 152 : 214, V.par);
        uc = ['hepsi solda', 'hepsi sağda'].map(function (m) { return A.yazi(svg, 0, Q.my + Q.h + (d ? 24 : 38), m, { b: d ? 19 : 28, k: 500 }); }); kur(); ciz();
      }, cik: function () { elle = false; n = 4; k = 0; gor = {}; },
      git: function (a, canli) {
        if (a < 2) { elle = false; if (n !== 4 || !a || !canli) { n = 4; k = 0; gor = {}; if (a && !canli) for (var i = 0; i < 16; i++) gor[i] = 1; kur(); } adim = a && canli ? 0 : -1; t = 0; ciz(); goster(); return; }
        adim = -1; elle = true; goster(); if (!canli) ciz();
      },
      kare: function (dt) { if (adim >= 0) { t += dt; if (t > .62) { t = 0; adim++; sec(adim ^ (adim >> 1)); if (adim === 15) adim = -1; } } ciz(dt); }           // her adımda yalnız bir tanecik oda değiştirir
    };
  });

  /* ---- 6. Köşeden dağılan tanecikler ve yol sayısı. Kutu 4 x 2 odaya bölünür; mor sütun yolSay'ın en büyüğüne oranıdır.
     1. durakta filmin çekilen bölümü (TAM saniye) bitince hesap canlı sürer: sütun ne kadar beklense de kendiliğinden boşalmaz. Geri sarınca filmin çekilen bölümü döner ---- */
  A.sahne('cubuk', function (kok) {
    var svg = resim(kok), V, Q, film, tane, dolu, isaret, s = 0, t = 0, yon = 0, bekle = 0, ac = 1, hiz = 1, canli = false, eski = false, N = 36, ENC = yolEnCok(36, 8), TAM = 14, SON = 9;
    function yeni() { var p = [], i, h; for (i = 0; i < N; i++) { h = ilkHiz(i + 300, .62); p.push([.049 + (i % 6) * AR, .049 + Math.floor(i / 6) * AR, h[0], h[1]]); } film = Film({ en: 2, cap: CAP, p: p }, TAM); canli = eski = false; }
    function oran() { return yolSay(film.x, film.y, N, 2, 4, 2) / ENC; }
    function ilerle(dt) { if (!canli && (t += dt) < TAM) return film.yer(t); if (!canli) { film.hazirla(TAM); canli = eski = true; } film.gaz.yuru(dt); film.x.set(film.gaz.x); film.y.set(film.gaz.y); }
    function ciz() { tane.ciz(film.x, film.y, N); ver(tane.g, { opacity: ac.toFixed(2) }); ver(dolu, { y: (Q.y + Q.h * (1 - s)).toFixed(1), height: (Q.h * s).toFixed(1) }); isaret.p.style.display = A.k ? '' : 'none'; isaret.yaz(yon < 0 ? -1 : 1); }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 350], [480, 300]); var d = V.dik, b = d ? 18 : 28; Q = d ? { x: 14, y: 20, h: 190, bx: 424, bw: 34 } : { x: 246, y: 30, h: 284, bx: 900, bw: 62 }; var w = 2 * Q.h, i, z = ''; if (!film) yeni(); Kare(svg, Q.x, Q.y, w, Q.h, b); for (i = 1; i < 4; i++) z += 'M' + (Q.x + i * w / 4) + ' ' + Q.y + 'v' + Q.h; ver(A.cizgi(svg, z + 'M' + Q.x + ' ' + (Q.y + Q.h / 2) + 'h' + w, d ? 2 : 3, GRI), { 'stroke-dasharray': d ? '6 6' : '9 9', 'stroke-linecap': 'butt' });
        tane = Tane(svg, Q.x, Q.y, Q.h, YR, d ? 1.8 : 3); el('rect', { x: Q.bx, y: Q.y, width: Q.bw, height: Q.h, fill: '#fff' }, svg); dolu = el('rect', { x: Q.bx, y: Q.y, width: Q.bw, height: 0, fill: KOYUMOR }, svg); el('rect', { x: Q.bx, y: Q.y, width: Q.bw, height: Q.h, rx: 6, fill: 'none', stroke: R.ink, 'stroke-width': d ? 3.5 : 5 }, svg);
        if (d) { A.yazi(svg, 466, Q.y + Q.h + 44, 'yol sayısı', { b: 21, k: 700, yer: 'end' }); isaret = Isaret(svg, 40, Q.y + Q.h + 40, 26); } else { A.yazi(svg, Q.bx + Q.bw + 20, Q.y + 34, 'yol', { b: 32, k: 700, yer: 'start' }); A.yazi(svg, Q.bx + Q.bw + 20, Q.y + 72, 'sayısı', { b: 32, k: 700, yer: 'start' }); isaret = Isaret(svg, 140, Q.y + Q.h / 2, 52); }
      },
      git: function (k, gercek) {
        if (k === 3 && gercek) return; bekle = 0; ac = 1; if (k < 2 && eski) yeni();
        if (k < 2) { yon = k; t = k && !gercek ? SON : 0; film.yer(t); } else { yon = -1; if (!gercek) { t = SON; if (eski) canli = false; film.yer(t); } else if (canli) bekle = -.6; hiz = Math.max(1, t / 8); }           // canlı hesaptan geri sarılamaz: tanecikler solup filmin çekilen bölümünde belirir
        if (!gercek || !k) s = k ? oran() : 0; ciz();
      },
      kare: function (dt) {
        if (!yon) return; if (bekle < 0) { bekle = Math.min(0, bekle + dt); ac = Math.abs(bekle + .3) / .3; if (bekle > -.3 && canli) { canli = false; t = SON; hiz = 1; film.yer(t); } s = yaklas(s, oran(), dt, .12); return ciz(); }
        if (A.k === 1) ilerle(dt); else { if (yon < 0) { if (t > 0) t = Math.max(0, t - dt * hiz); else if ((bekle += dt) > 1.8) { bekle = 0; yon = 1; } } else if (t < SON) t += dt; else if ((bekle += dt) > .8) { bekle = 0; yon = -1; hiz = 1.1; } film.yer(t); }
        s = yaklas(s, oran(), dt, .12); ciz();
      }
    };
  });

  /* ---- 7. Dört ve kırk tanecik, ikisi de solda başlar. Alttaki şerit son 40 saniyeyi gösterir: hepsi soldayken mavi ---- */
  A.sahne('dort', function (kok) {
    var svg = resim(kok), V, L = [], SUR = 40;
    function kutu(i) {
      var d = V.dik, n = i ? 40 : 4, w = d ? 318 : 540, h = w / 2, x = d ? 81 : i ? 660 : 40, y = d ? 4 + i * 206 : 4, sy = y + h + (d ? 9 : 16), sh = d ? 16 : 28, K = { t: 0, par: [] }, p = [], j, k, q; for (j = 0; j < n; j++) { k = i ? j : [2, 23, 16, 37][j]; q = ilkHiz(k + (i ? 500 : 706), 1.2); p.push([.09 + (k % 5) * .19, .06 + Math.floor(k / 5) * .125, q[0], q[1]]); }
      var gaz = Gaz({ en: 2, cap: CAP, p: p }); el('rect', { x: x, y: y, width: w, height: h, rx: 4, fill: '#fff' }, svg); ver(A.cizgi(svg, 'M' + (x + w / 2) + ' ' + y + 'v' + h, d ? 2 : 3, GRI), { 'stroke-dasharray': d ? '6 6' : '9 9', 'stroke-linecap': 'butt' }); var tane = Tane(svg, x, y, h, YR, d ? 1.8 : 3); el('rect', { x: x, y: y, width: w, height: h, rx: 4, fill: 'none', stroke: R.ink, 'stroke-width': d ? 3.5 : 5 }, svg);
      el('rect', { x: x, y: sy, width: w, height: sh, fill: '#fff' }, svg); var gecti = el('rect', { x: x, y: sy, width: 0, height: sh, fill: '#D3DBE8' }, svg), mavi = el('path', { fill: R.mavi, d: '' }, svg); el('rect', { x: x, y: sy, width: w, height: sh, rx: 4, fill: 'none', stroke: R.ink, 'stroke-width': d ? 3 : 4 }, svg);
      K.adim = function (dt) { dt = Math.max(0, dt); for (var a = 0; a < 2; a++) { gaz.yuru(dt / 2); K.t += dt / 2; for (var j = 0, sol = true; j < n; j++) if (gaz.x[j] > 1) sol = false; if (sol) { if (K.sol) K.par[K.par.length - 1][1] = K.t; else K.par.push([K.t - dt / 2, K.t]); } K.sol = sol; } if (K.par.length && K.par[0][1] < K.t - SUR) K.par.shift(); };
      K.ciz = function () { tane.ciz(gaz.x, gaz.y, n); var b = Math.max(0, K.t - SUR); ver(gecti, { width: (w * Math.min(1, K.t / SUR)).toFixed(1) }); ver(mavi, { d: K.par.map(function (q) { var u = Math.max(0, (q[0] - b) / SUR) * w, v = (q[1] - b) / SUR * w; return v > u ? 'M' + (x + u).toFixed(1) + ' ' + sy + 'H' + (x + v).toFixed(1) + 'V' + (sy + sh) + 'H' + (x + u).toFixed(1) + 'Z' : ''; }).join('') }); };
      K.say = function () { return K.par.length; }; K.ciz(); return K;
    }
    function yeni() { V = A.tuval(svg, [1240, 330], [480, 410]); L = [kutu(0), kutu(1)]; }
    A.dortSay = function () { return L.map(function (K) { return [K.t, K.say()]; }); };
    return {
      boy: function () { yeni(); }, git: function (k, canli) { if (k === 2 && canli) return; yeni(); if (k && !canli) for (var i = 0; i < 540; i++) L.forEach(function (K) { K.adim(1 / 60); }); L.forEach(function (K) { K.ciz(); }); },
      kare: function (dt) { if (A.k) L.forEach(function (K) { K.adim(dt); K.ciz(); }); }
    };
  });

  /* ---- 9. Oda. Bir hafta boyunca çocuk eşyayı alır, birkaç adım sonra elinden bırakır; pencerede yedi gün geçer. Sonra tek tek toplar. Her şeyin yeri zamanın işlevidir ---- */
  function basar(p, orta, a) { p = ((p % 2) + 2) % 2; return p < 1 ? [orta + a - 2 * a * p, 0] : [orta - a + 2 * a * A.yumusak(p - 1), -a * .5 * Math.sin(PI * (p - 1))]; }          // bir ayağın yeri: yere basarken gövdeye göre geriye gider, sonra öne atılır
  A.sahne('oda', function (kok) {
    var svg = resim(kok), V, Q, esya, kap, kisi, cam, t = 0, hal = 0, acele = false, plan, son = '';                      // plan[1]: hafta, plan[2]: toplama
    var YAP = {
      kitap: function (g, r) { A.kutu(g, -12, -34, 24, 68, 3, r, 4); A.cizgi(g, 'M-12-20H12M-12 20H12', 3.4); },
      top: function (g, r) { el('circle', { r: 25, fill: r, stroke: R.ink, 'stroke-width': 4 }, g); A.cizgi(g, 'M-25 0H25M0-25V25M-18-18Q0 0-18 18M18-18Q0 0 18 18', 3); },
      araba: function (g, r) { A.sekil(g, 'M-20-9L-13-24H12L20-9Z', '#CFE8F7', 4); A.kutu(g, -34, -10, 68, 21, 6, r, 4); [-18, 18].forEach(function (x) { el('circle', { cx: x, cy: 11, r: 9, fill: '#fff', stroke: R.ink, 'stroke-width': 4 }, g); }); },
      kup: function (g, r) { A.kutu(g, -22, -22, 44, 44, 5, r, 4); A.yazi(g, 0, 11, 'A', { b: 32, k: 700 }); }
    };
    function elde(P, i, t) { var c = cocuk(P, t), b = { kup: 84, top: 87, araba: 84 }[Q.esya[i][0]]; return [c.x + c.yon * 34 * Q.s, Q.y - (b || 50) * Q.s, b ? 0 : 90]; }          // kucakta kitap yatık ve altta, öteki eşya üstünde
    function esyaYeri(i) {                                       // [x, y, açı]
      var raf = plan.raf[i], yer = plan.yer[i]; if (!hal) return raf; var P = plan[hal], q = P.G[i], a = hal === 1 ? raf : yer, b = hal === 1 ? yer : raf, u, e; if (t < q.al) return a;
      if (t < q.koy) { e = elde(P, i, t); u = A.yumusak((t - q.al) / .3); return [a[0] + (e[0] - a[0]) * u, a[1] + (e[1] - a[1]) * u, a[2] + (e[2] - a[2]) * u]; }
      e = elde(P, i, q.koy); u = A.sinir((t - q.koy) / .45, 0, 1); var k = A.yumusak(u), dus = hal === 1 ? u * u : k; return [e[0] + (b[0] - e[0]) * k, e[1] + (b[1] - e[1]) * dus, e[2] + (b[2] - e[2]) * k];          // bırakılan yere düşer, rafa konan yavaşça yerleşir
    }
    function cocuk(pl, t) { var P = pl.yol, i = 0; while (i < P.length - 1 && t > P[i].t1) i++; var q = P[i], u = A.sinir((t - q.t0) / Math.max(.001, q.t1 - q.t0), 0, 1); var e = P[i - 1], don = e && e.yon !== q.yon ? A.yumusak((t - q.t0) / .24) : 1; return { x: q.a + (q.b - q.a) * u, yon: q.yon * (2 * don - 1), git: q.a !== q.b && t < q.t1, yol: q.s + Math.abs(q.b - q.a) * u }; }
    function planla() {
      var s = Q.s, HIZ = 430 * s; plan = { raf: Q.esya.map(function (e) { return [e[2], e[3], 0]; }), yer: Q.esya.map(function (e) { return [e[4], Q.y - e[6] * s, e[5]]; }) };
      [1, 2].forEach(function (h) {
        var P = plan[h] = { yol: [], G: [] }, z = .3, x = Q.dur, m = 0;
        function git(b, yon) { var d = Math.abs(b - x); P.yol.push({ t0: z, t1: z + d / HIZ, a: x, b: b, s: m, yon: yon }); z += d / HIZ; m += d; x = b; } function dur(sn, yon) { P.yol.push({ t0: z, t1: z + sn, a: x, b: x, s: m, yon: yon }); z += sn; }
        (h === 1 ? Q.sira.slice().reverse() : Q.sira).forEach(function (c) {
          if (h === 1) { c.forEach(function (i, n) { P.G[i] = { al: z + .05 + n * .3 }; }); dur(.7, 1); } c.forEach(function (i, n) { git(plan.yer[i][0] + 30 * s, -1); if (h === 1) P.G[i].koy = z + .05; else P.G[i] = { al: z + .05 }; dur(h === 1 ? .55 : .4, -1); });
          git(Q.dur, 1); if (h === 2) { c.forEach(function (i, n) { P.G[i].koy = z + .05 + n * .3; }); dur(.6, 1); }
        }); if (h === 1) dur(.3, 1); P.bitis = z + .4;
      });
    }
    /* pencere: g gün sayısı. Sabahtan başlar; güneş batar, ay doğar */
    function gokyuzu(g) {
      var f = 2 * PI * (g + .14), gece = A.yumusak(.5 - Math.sin(f)), renk = [[207, 232, 247], [43, 58, 103]].reduce(function (a, b) { return a.map(function (v, i) { return Math.round(v + (b[i] - v) * gece); }); }), w = Q.cam[2], h = Q.cam[3], yer = function (a) { return 'translate(' + (Q.cam[0] + w / 2 - Math.cos(a) * w * .44).toFixed(1) + ' ' + (Q.cam[1] + h * 1.12 - Math.sin(a) * h * .8).toFixed(1) + ')'; };
      ver(cam.gok, { fill: 'rgb(' + renk.join() + ')' }); ver(cam.gunes, { transform: yer(f) }); ver(cam.ay, { transform: yer(f - PI) }); ver(cam.yildiz, { opacity: gece.toFixed(2) });
    }
    function ciz() {
      Q.esya.forEach(function (e, i) { var y = esyaYeri(i); ver(esya[i], { transform: 'translate(' + y[0].toFixed(1) + ' ' + y[1].toFixed(1) + ') rotate(' + y[2].toFixed(1) + ') scale(' + Q.s + ')' }); });
      var c = { x: Q.dur, yon: 1 }, eller = [[-14, -46], [16, -46]], ayak = [[-9, 0], [9, 0]], om = [0, -80], P = plan[hal]; gokyuzu(hal === 1 ? 7 * A.sinir(t / P.bitis, 0, 1) : 0);
      if (hal) { c = cocuk(P, t); var tasi = P.G.some(function (q) { return t > q.al && t < q.koy + .2; }), adim = c.yol / (44 * Q.s * 1.15); if (tasi) eller = [[26, -52], [30, -54]]; if (c.git) { ayak = [basar(adim, 2, 22), basar(adim + 1, 2, 22)]; om = [4, -79]; if (!tasi) { var sal = 15 * Math.sin(PI * adim); eller = [[-sal, -47], [4 + sal, -47]]; } } else if (t > .3 && t < P.bitis - .7) om = [10, -74]; }
      var m = A.cocuk({ el: eller, ayak: ayak, om: om }), y = (c.yon < 0 ? -1 : 1) * Math.max(.3, Math.abs(c.yon)); if (m !== son) { son = m; kisi.innerHTML = m; } ver(kap, { transform: 'translate(' + c.x.toFixed(1) + ' ' + Q.y + ') scale(' + (y * Q.s * 1.15).toFixed(3) + ' ' + Q.s * 1.15 + ')' });
    }
    AN.oda = function () { t = 60; ciz(); };
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 390], [480, 350]); var d = V.dik, T1 = '#2A9D8F', K1 = '#C9788F', B1 = '#E2A75A', Y1 = '#8CCB9B', G1 = '#A9B4C6';
        Q = d ? { y: 290, s: .72, dur: 306, cam: [82, 66, 128, 92], raf: [348, 472, [96, 172, 248]], esya: [['kitap', K1, 366, 71, 44, 84, 10], ['kitap', T1, 386, 71, 108, 97, 10], ['kup', Y1, 440, 78, 158, 8, 24], ['top', B1, 375, 152, 208, 40, 27], ['araba', K1, 436, 156, 262, -5, 21], ['kitap', G1, 406, 71, 78, 92, 28]], sira: [[4, 1], [3, 5], [2, 0]] }
          : { y: 340, s: 1.08, dur: 868, cam: [330, 28, 220, 136], raf: [932, 1150, [104, 214, 324]], esya: [['kitap', K1, 962, 65, 96, 84, 13], ['kitap', T1, 992, 65, 262, 97, 13], ['kup', Y1, 1094, 77, 396, 8, 24], ['top', B1, 982, 184, 534, 40, 27], ['araba', K1, 1084, 190, 672, -5, 21], ['kitap', G1, 1022, 65, 178, 92, 13]], sira: [[4, 1], [3, 5], [2, 0]] };
        var q = Q.cam, kl = d ? 4 : 5, pay = d ? 7 : 10, ic; A.kutu(svg, q[0] - pay, q[1] - pay, q[2] + 2 * pay, q[3] + 2 * pay, 4, '#F3E3CB', kl); el('rect', { x: q[0], y: q[1], width: q[2], height: q[3] }, el('clipPath', { id: 'kpn' }, svg)); ic = el('g', { 'clip-path': 'url(#kpn)' }, svg);
        cam = { gok: el('rect', { x: q[0], y: q[1], width: q[2], height: q[3] }, ic), yildiz: el('path', { fill: '#fff', d: [[.12, .3], [.3, .16], [.42, .44], [.62, .2], [.8, .4], [.9, .14]].map(function (p) { return top(q[0] + p[0] * q[2], q[1] + p[1] * q[3], d ? 1.6 : 2.6); }).join('') }, ic) };
        cam.gunes = el('g', {}, ic); el('circle', { r: d ? 13 : 20, fill: '#FFE9A8', stroke: R.ink, 'stroke-width': d ? 3 : 4 }, cam.gunes); cam.ay = el('g', {}, ic); el('path', { d: 'M5-17A17 17 0 1 0 17 5 13.500 13.500 0 1 1 5-17Z', transform: 'scale(' + (d ? .75 : 1.15) + ')', fill: '#fff' }, cam.ay);
        A.cizgi(svg, 'M' + (q[0] + q[2] / 2) + ' ' + q[1] + 'v' + q[3], d ? 5 : 7).setAttribute('stroke-linecap', 'butt'); el('rect', { x: q[0], y: q[1], width: q[2], height: q[3], fill: 'none', stroke: R.ink, 'stroke-width': kl }, svg); A.kutu(svg, q[0] - pay * 1.9, q[1] + q[3] + pay, q[2] + pay * 3.8, d ? 8 : 12, 3, '#C98A5E', kl);
        el('rect', { x: d ? 0 : 20, y: Q.y, width: d ? 480 : 1200, height: d ? 26 : 34, fill: '#DDB07A' }, svg); A.cizgi(svg, 'M' + (d ? 0 : 20) + ' ' + Q.y + 'H' + (d ? 480 : 1220), 5);
        var r = Q.raf, k = d ? 7 : 11; el('rect', { x: r[0], y: r[2][0] - (d ? 58 : 82), width: r[1] - r[0], height: Q.y - r[2][0] + (d ? 58 : 82), fill: '#F3E3CB', stroke: R.ink, 'stroke-width': d ? 4 : 5 }, svg); r[2].forEach(function (y) { A.kutu(svg, r[0], y, r[1] - r[0], k, 2, '#C98A5E', d ? 3.4 : 4.5); }); A.kutu(svg, r[0], r[2][2] + k, r[1] - r[0], Q.y - r[2][2] - k, 0, '#C98A5E', d ? 3.4 : 4.5);
        kap = el('g', {}, svg); kisi = el('g', {}, kap); son = ''; esya = Q.esya.map(function (e) { var g = el('g', {}, svg); YAP[e[0]](g, e[1]); return g; }); planla(); ciz();
      },
      git: function (k, canli) { acele = false; if (k === 2 && canli) { A.beklet(); if (hal === 1 && t < plan[1].bitis) { acele = true; return; } } hal = k; t = canli ? 0 : 99; ciz(); },          // hafta bitmeden Topla'ya basılırsa kalanı çabucak geçer
      kare: function (dt) { if (!hal || t > 60) return; t += dt * (acele ? 3 : 1); if (acele && t >= plan[1].bitis) { acele = false; hal = 2; t = 0; } if (hal === 2 && t > plan[2].bitis - .8) A.goster(); ciz(); }
    };
  });

  /* ---- 8 ve 10. Kendi filmini kur: tanecikleri parmağınla diz, perdedeki kapıyı, sıcaklığı, filmin hangi bölümünün oynayacağını ve yönünü seç.
     p: her rakam yan yana iki yerin rengidir (0 boş, 1 mavi, 2 sarı; üçlük sayı). a, b: kapının üstü ve altı. bas, son: filmin oynayan bölümü (saniye) ---- */
  var TAM = 14, ENCOK = 120, KAY = .022;
  function surat(isi) { return .04 + .14 * isi; }
  function paket(L) { var P = [], i; for (i = 0; i < KOL * SAT / 2; i++) P.push(0); L.forEach(function (q) { P[q[0] >> 1] += q[0] & 1 ? 3 * q[1] : q[1]; }); return P; }
  function ac(P) { var L = [], i, a; for (i = 0; i < P.length; i++) { a = P[i] % 3; if (a) L.push([2 * i, a]); a = (P[i] - a) / 3; if (a) L.push([2 * i + 1, a]); } return L; }
  /* taneciklerin başlangıç yerleri: çevresindeki sekiz yer boşsa tanecik ızgaradan biraz kayar. Böylece serpilenler film başa dönünce sıra sıra durmaz, bitişik çizilen resim ise düzgün kalır */
  function yerler(L) {
    var dolu = {}, us = CAP / 2 + .002; L.forEach(function (q) { dolu[q[0]] = 1; });
    return L.map(function (q) { var a = yeri(q[0]), c = q[0] % KOL, r = (q[0] - c) / KOL, i, j, z, sol = c < 15; for (i = -1; i < 2; i++) for (j = -1; j < 2; j++) if ((i || j) && c + i >= 0 && c + i < KOL && r + j >= 0 && r + j < SAT && dolu[(r + j) * KOL + c + i]) return a; z = karma(q[0] + 900); for (i = 0; i < 6; i++) z(); return [A.sinir(a[0] + (2 * z() - 1) * KAY, sol ? us : EN / 2 + DUVAR + us, sol ? EN / 2 - DUVAR - us : EN - us), A.sinir(a[1] + (2 * z() - 1) * KAY, us, 1 - us)]; });
  }
  function alanFilmi(D) { var L = ac(D.p), o = kutuHali(L, surat(D.isi), [D.a, D.b]); yerler(L).forEach(function (y, i) { o.p[i][0] = y[0]; o.p[i][1] = y[1]; }); return Film(o, TAM); }
  /* sınama için: oynayan filmin iki ucunda yol sayısı (5 x 2 oda), her ucun yarım saniyelik ortalaması */
  function uclar(D) { var F = alanFilmi(D).hazirla(TAM), f = function (t) { for (var s = 0, i = 0; i < 6; i++) { F.yer(t + i * .1); s += yolSay(F.x, F.y, F.n, EN, 5, 2) / 6; } return s; }, u = [f(D.bas), f(D.son - .5)]; return D.yon ? u.reverse() : u; }
  A.zaman = { Gaz: Gaz, Film: Film, yolSay: yolSay, ac: ac, paket: paket, yuz: yuz, alanFilmi: alanFilmi, uclar: uclar, kutuHali: kutuHali, surat: surat, yeri: yeri, yerler: yerler, ENCOK: ENCOK, bilyeFilm: bilyeFilm, bardak: BARDAK, EN: EN, CAP: CAP, YR: YR, H: H };

  A.deneme({
    ad: 'Taneciklerle kurulan film', bas: 'Oynat', dur: 'Başa sar',
    sorular: ['Kendi filmini kur. Kurcala, bak ne oluyor.', 'Bir harf çiz, film bitince yine okunsun. Olur mu?', 'Kapıyı kapatmadan maviler solda kalsın. Kaç yol bulursun?', 'Hepsi solda başlasın, bir ara hepsi sağda olsun. Olur mu?', 'Arkadaşına film kur: İleri mi oynuyor, geri mi?'],
    kur: { p: paket(yuz(0)), a: .3, b: .7, isi: 5, bas: 0, son: 10, yon: 0, temiz: 0 },
    kod: [['p', 0, 8, 1, KOL * SAT / 2], ['a', 0, 1, .05], ['b', 0, 1, .05], ['isi', 0, 10, 1], ['bas', 0, 12, .5], ['son', 2, TAM, .5], ['yon', 0, 2, 1]],
    ayar: [{ ad: 'Yön', k: 'yon', sec: ['ileri', 'geri', 'sürpriz'] }, { ad: 'Kutuyu boşalt', k: 'temiz' }],
    kipirda: function (T) { return function (k) { T.sahne.kip = k * .16; T.sahne.ciz(); }; },                                   // açılışta kapı biraz aralanır; yalnız çizim kıpırdar
    sahne: function (T) {
      var D = T.D, G, svg, kat = {}, S = T.sahne = { kip: 0, firca: 1 }, L = [], renk = [], film = null, anahtar = '', t = 0, hal = 0, yon = 1, tutuyor = false, ortu = false, acil = 0, belir = 1, kucuk = 0, saklanan = null, Yer = [], su = {}, solma = false, dur = false, sakli = false, kalk = 0;
      /* hal: 0 kuruluyor, 1 oynuyor, 2 bitti. ortu: bağlantıyla gelen sürpriz film, oynayana dek görünmez. solma: Oynat'a basıldı, kurulan resim soluyor, bu sırada film sonuna dek çekilir. dur: kutuya dokunulunca film durdu. sakli: film biterken örtülüydü. kalk: kutunun örtüsü kalkarken 1'den 0'a iner.
         Yer: taneciklerin başlangıç yerleri, su: o anda çizildikleri yer (yanına tanecik konan, ızgaraya yumuşakça oturur) */
      function X(v) { return G.x + v * G.s; } function Y(v) { return G.y + v * G.s; } function sx(t) { return G.bx + G.bw * t / TAM; }
      function gizli() { return ortu || (hal === 1 && (D.yon === 2 || T.kilitli('yon'))); }                              // görevde de film oynarken yön şeritten okunmasın
      function oku() { L = ac(D.p); renk = renkler(L); Yer = yerler(L); var y = {}; L.forEach(function (q, i) { y[q[0]] = su[q[0]] || Yer[i].slice(); }); su = y; }
      function otur(dt) { var k = false; L.forEach(function (q, i) { var a = su[q[0]], b = Yer[i]; [0, 1].forEach(function (e) { if (a[e] !== b[e]) { k = true; a[e] = Math.abs(a[e] - b[e]) < 2e-4 ? b[e] : yaklas(a[e], b[e], dt, .06); } }); }); return k; }
      function yanip(e) { if (!e) return; e.classList.remove('bak'); void e.getBoundingClientRect(); e.classList.add('bak'); }                             // "buraya bas" der gibi bir kez kıpırdar
      S.denetle = function (q) { return q.b >= q.a && q.son - q.bas >= 2 && ac(q.p).length <= ENCOK && q.p.every(function (v) { return v % 3 < 3 && v < 9; }); };
      S.degis = function (k) { if (k === 'temiz') { D.temiz = 0; if (L.length) { saklanan = D.p.slice(); D.p = paket([]); } else if (saklanan) { D.p = saklanan; saklanan = null; } } if (!k) { ortu = D.yon === 2; saklanan = null; } else if (k === 'yon' || k === 'temiz') ortu = false; };      // yanlışlıkla boşaltan, düğmeye yeniden basınca çizdiğini geri alır
      /* bir yeri boyar: renk 0 siler */
      S.boya = function (i, r) { var q = i >> 1, v = D.p[q], a = v % 3, b = (v - a) / 3, eski = i & 1 ? b : a; if (eski === r) return false; if (r && !eski && L.length >= ENCOK) { yanip(kat.firca[2][1].parentNode); return false; } if (i & 1) b = r; else a = r; T.koy('p', a + 3 * b, q); oku(); fircaYaz(); return true; };
      function yakin(x, y) { x = (x - G.x) / G.s; y = (y - G.y) / G.s; var c = x < EN / 2 ? Math.round((x - .049) / AR) : 15 + Math.round((x - EN / 2 - .0615) / AR), r = Math.round((y - .049) / AR); if (c < 0 || c >= KOL || r < 0 || r >= SAT) return -1; return r * KOL + A.sinir(c, x < EN / 2 ? 0 : 15, x < EN / 2 ? 14 : 29); }
      var iz = null, pas = false, degdi = false;
      /* oynayan filme dokunmak onu durdurur, yeniden dokunmak sürdürür; biten filmi bozmaz. Kurmaya "Başa sar", fırça ya da silgiyle dönülür */
      function boyaAl() { iz = null; degdi = false; pas = T.gidiyor || ortu; if (hal === 1 && !solma) { dur = !dur; T.soyle(dur ? 'Film durdu.' : 'Film sürüyor.'); S.ciz(); } else if (pas && !solma) yanip($('.birak', svg.parentNode.parentNode)); }
      function boyaCek(x, y) { if (pas) return; var a = iz || [x, y], n = Math.max(1, Math.ceil(Math.hypot(x - a[0], y - a[1]) / (G.s * AR * .4))), i, k; for (i = 1; i <= n; i++) { k = yakin(a[0] + (x - a[0]) * i / n, a[1] + (y - a[1]) * i / n); if (k >= 0 && S.boya(k, S.firca)) degdi = true; } iz = [x, y]; if (degdi) { degdi = false; T.degisti('p'); } }

      S.boy = function (g, s) {
        G = g; svg = s; kat = {}; var ince = G.ince, ara = ince ? 9 : 16, i; G.sh = A.sinir(G.h * .18, 46, 82); G.yan = Math.max(ince ? 116 : A.sinir(G.en * .11, 112, 170), 2 * G.r + G.yazi * 4.2 + 24); G.s = Math.min(G.h - G.sh - ara - 8, (G.en - 2 * G.yan) / EN); var ust = (G.h - G.s - ara - G.sh) / 2; G.y = ust; G.x = (G.en - G.s * EN) / 2; G.by = ust + G.s + ara; G.bx = ince ? 50 : 70; G.bw = G.en - 2 * G.bx; G.tw = ince ? 15 : 20;
        var w = G.s * EN, k = G.kalin;
        /* fırçalar */
        kat.firca = [1, 2, 0].map(function (r, j) {
          var gg = el('g', { role: 'button', tabindex: 0, 'aria-label': ['Silgi', 'Mavi fırça', 'Sarı fırça'][r], transform: 'translate(' + (G.x / 2 + (ince ? 0 : 6)).toFixed(1) + ' ' + (G.y + G.s * (j + .5) / 3).toFixed(1) + ')' }, svg), q = Math.min(G.s / 6 - 4, ince ? 17 : 27), h = Math.min(Math.max(48, 2 * q + 12), G.s / 3); gg.style.cursor = 'pointer'; el('rect', { x: -34, y: -h / 2, width: 68, height: h, fill: 'transparent' }, gg);
          var halka = el('circle', { r: q + (ince ? 5 : 8), fill: 'none', stroke: R.ink, 'stroke-width': ince ? 3 : 4 }, gg); if (r) el('circle', { r: q, fill: r === 1 ? R.mavi : R.sari, stroke: R.ink, 'stroke-width': k * .8 }, gg); else { var e = el('g', { transform: 'rotate(-35) scale(' + q / 20 + ')' }, gg); A.kutu(e, -19, -10, 38, 20, 4, '#fff', 4); el('path', { d: 'M-17-8H-2V8H-17Z', fill: '#C9788F' }, e); A.cizgi(e, 'M-2-9V9', 3.4); }
          function bas(ev) { ev.preventDefault(); S.firca = r; T.kipBitir(); if (T.gidiyor) T.hazir(); fircaYaz(); } gg.addEventListener('click', bas); gg.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') bas(ev); }); return [r, halka];
        }); fircaYaz();
        /* kutu */
        el('rect', { x: G.x, y: G.y, width: w, height: G.s, fill: '#fff' }, svg); kat.yer = el('path', { fill: '#C3CEDF', d: '' }, svg); var d = '', b = ince ? 1.6 : 2.6; for (i = 0; i < KOL * SAT; i++) { var q = yeri(i); d += 'M' + (X(q[0]) - b / 2).toFixed(1) + ' ' + (Y(q[1]) - b / 2).toFixed(1) + 'h' + b + 'v' + b + 'h' + -b + 'z'; } ver(kat.yer, { d: d });
        kat.tane = Tane(svg, G.x, G.y, G.s, YR, ince ? 1.5 : 2.8); kat.perde = [0, 1].map(function () { return el('path', { fill: GRI, 'stroke-linejoin': 'round', stroke: R.ink, 'stroke-width': k * .6 }, svg); }); el('rect', { x: G.x, y: G.y, width: w, height: G.s, rx: 3, fill: 'none', stroke: R.ink, 'stroke-width': k }, svg);
        kat.boya = el('rect', { x: G.x, y: G.y, width: w, height: G.s, fill: 'transparent' }, svg); T.tut(kat.boya, { ad: 'Kutu: tanecik diz', canli: true, esik: 0, al: boyaAl, cek: boyaCek, tus: function (yon) { if (pas) return; var i; if (yon > 0) { for (i = 0; i < 360; i++) if (S.boya((i * 7 + 3) % 360, S.firca || 1)) break; } else if (L.length) S.boya(L[L.length - 1][0], 0); T.degisti('p'); } }); kat.boya.style.cursor = 'crosshair';
        /* kapının iki ucu */
        kat.kapi = ['a', 'b'].map(function (ad, j) {              // bir uç ötekine dayanınca onu iter: kapı her durumdan yeniden açılır
          var fark = 0; function koy(v) { T.koy(ad, v); if (j ? D.a > D.b : D.b < D.a) T.koy(j ? 'a' : 'b', D[ad]); T.degisti(ad); }
          return T.tutamak(svg, { yon: 'dikey', ad: j ? 'Kapının altı' : 'Kapının üstü', al: function (x, y) { fark = D[ad] * G.s - (y - G.y); }, cek: function (x, y) { koy((y - G.y + fark) / G.s); }, tus: function (d) { koy(D[ad] - d * .05); } });
        });
        /* termometre */
        G.tx = G.x + w + (G.en - G.x - w - 2 * G.r - 8 - G.yazi * 4.1) / 2 + G.r; G.ty = [G.y + G.r + 2, G.y + G.s - (ince ? 26 : 44)]; var tb = ince ? 7 : 10; el('circle', { cx: G.tx, cy: G.ty[1] + tb * 1.7, r: tb * 1.55, fill: R.kirmizi, stroke: R.ink, 'stroke-width': k * .8 }, svg); el('rect', { x: G.tx - tb * .8, y: G.y + 2, width: tb * 1.6, height: G.ty[1] - G.y + tb, rx: tb * .8, fill: '#fff', stroke: R.ink, 'stroke-width': k * .8 }, svg); kat.cam = el('rect', { x: G.tx - tb * .8 + k * .4, width: tb * 1.6 - k * .8, fill: R.kirmizi }, svg);
        kat.isi = T.tutamak(svg, { yon: 'dikey', ad: 'Sıcaklık', cek: function (x, y) { T.koy('isi', (G.ty[1] - y) / (G.ty[1] - G.ty[0]) * 10); T.degisti('isi'); }, tus: function (d) { T.koy('isi', D.isi + d); T.degisti('isi'); } }); A.yazi(svg, G.tx + G.r + 8, G.ty[1] + tb * 2.2, 'sıcaklık', { b: G.yazi, k: 600, yer: 'start' });
        /* film şeridi */
        var B = G.sh * .17, n = Math.round((G.bw + 2 * G.tw) / (B * 1.7)), e = (G.bw + 2 * G.tw) / n; el('rect', { x: G.bx - G.tw, y: G.by, width: G.bw + 2 * G.tw, height: G.sh, rx: 5, fill: R.ink }, svg); d = ''; for (i = 0; i < n; i++) [G.by + B * .55, G.by + G.sh - B * .55].forEach(function (y) { d += 'M' + (G.bx - G.tw + (i + .5) * e - B * .35).toFixed(1) + ' ' + (y - B * .27).toFixed(1) + 'h' + (B * .7).toFixed(1) + 'v' + (B * .54).toFixed(1) + 'h' + (-B * .7).toFixed(1) + 'z'; }); el('path', { d: d, fill: '#fff' }, svg);
        G.kh = G.sh - 2.2 * B; G.kn = Math.max(4, Math.floor(G.bw / (G.kh * EN + 5))); G.ke = G.bw / G.kn; kat.kareler = el('g', {}, svg); kat.disi = [0, 1].map(function () { return el('rect', { y: G.by, height: G.sh, fill: '#F7F9FC', opacity: .72 }, svg); });
        kat.kes = ['bas', 'son'].map(function (ad, j) {
          var z = el('g', { 'class': 'kes' }, svg), u = j ? 0 : -G.tw; el('rect', { x: j ? -3 : -44, y: -6, width: 47, height: G.sh + 12, fill: 'transparent' }, z); el('rect', { x: u, y: -2, width: G.tw, height: G.sh + 4, rx: 4, stroke: R.ink, 'stroke-width': ince ? 2.5 : 4, 'class': 'govde' }, z); A.cizgi(z, 'M' + (u + G.tw / 2) + ' ' + G.sh * .34 + 'v' + G.sh * .32, ince ? 2.4 : 3.4);
          function koy(v) { T.koy(ad, j ? Math.max(D.bas + 2, v) : Math.min(D.son - 2, v)); T.degisti(ad); } T.tut(z, { ad: j ? 'Filmin sonu' : 'Filmin başı', cek: function (x) { koy((x - G.bx - (j ? 1 : -1) * G.tw / 2) / G.bw * TAM); }, tus: function (q) { koy(D[ad] + q * .5); } }); return z;
        });
        kat.gizle = el('g', {}, svg); el('rect', { x: G.bx - G.tw, y: G.by, width: G.bw + 2 * G.tw, height: G.sh, rx: 5, fill: R.ink }, kat.gizle); A.cizgi(kat.gizle, 'M' + G.bx + ' ' + (G.by + G.sh / 2) + 'h' + G.bw, 4, '#fff');
        kat.imlec = el('g', {}, svg); A.cizgi(kat.imlec, 'M0 ' + (G.by - 5) + 'V' + (G.by + G.sh + 5), ince ? 7 : 9); A.cizgi(kat.imlec, 'M0 ' + (G.by - 5) + 'V' + (G.by + G.sh + 5), ince ? 3 : 4, '#fff'); kat.sar = T.tutamak(kat.imlec, { yon: 'yatay', ad: 'Filmi elinle sar', canli: true, al: function () { tutuyor = true; }, cek: function (x) { if (!hal) return; var u = A.sinir((x - G.bx) / G.bw, 0, 1); t = gizli() ? (yon > 0 ? D.bas + u * (D.son - D.bas) : D.son - u * (D.son - D.bas)) : A.sinir(u * TAM, D.bas, D.son); S.ciz(); }, tus: function (d) { if (hal) { t = A.sinir(t + d * .5, D.bas, D.son); S.ciz(); } }, koy: function () { tutuyor = false; } }); kat.sar.yer(0, G.by + G.sh / 2);
        kat.durdu = el('g', { transform: 'translate(' + (G.x + G.s * .1) + ' ' + (G.y + G.s * .1) + ') scale(' + G.s / 350 + ')' }, svg); el('rect', { x: -22, y: -22, width: 44, height: 44, rx: 8, fill: R.ink }, kat.durdu); el('path', { d: 'M-11-12h7v24h-7zM4-12h7v24h-7z', fill: '#fff' }, kat.durdu);
        kat.pul = el('g', {}, svg); kat.pulK = el('rect', { rx: G.yazi * .5, fill: '#fff', stroke: R.ink, 'stroke-width': ince ? 2.5 : 4 }, kat.pul); kat.pulY = A.yazi(kat.pul, 0, G.yazi * .38, '', { b: G.yazi * 1.12, k: 700 });
        kat.ortu = el('g', {}, svg); el('rect', { x: G.x, y: G.y, width: w, height: G.s, rx: 3, fill: R.ink }, kat.ortu); A.yazi(kat.ortu, G.x + w / 2, G.y + G.s * .68, '?', { b: G.s * .5, k: 700, renk: '#fff' }); film = null;
      };
      function fircaYaz() { if (!kat.firca) return; kat.firca.forEach(function (q) { ver(q[1], { opacity: q[0] === S.firca ? 1 : 0 }); ver(q[1].parentNode, { 'aria-pressed': q[0] === S.firca, opacity: q[0] && L.length >= ENCOK ? .3 : 1 }); }); }          // kutu dolunca fırçalar solar, silgi kalır
      /* şeritteki küçük kareler film çekildikçe belirir */
      function kareler() {
        while (kucuk < G.kn) { var z = kucuk / G.kn * TAM; if (film.son < z + .02 && !film.bitti()) return; film.yer(z); var h = G.kh, w = h * EN, x = G.bx + (kucuk + .5) * G.ke - w / 2, y = G.by + (G.sh - h) / 2, q = Math.max(1.7, h * .068), M = ['', '', ''], i; el('rect', { x: x, y: y, width: w, height: h, fill: '#fff' }, kat.kareler);
          for (i = 0; i < film.n; i++) M[renk[i]] += 'M' + (x + film.x[i] * h - q / 2).toFixed(1) + ' ' + (y + film.y[i] * h - q / 2).toFixed(1) + 'h' + q.toFixed(2) + 'v' + q.toFixed(2) + 'h' + -q.toFixed(2) + 'z'; el('path', { d: M[1], fill: R.mavi }, kat.kareler); el('path', { d: M[2], fill: '#E0A800' }, kat.kareler);
          M = ''; if (D.a > .01) M += 'M' + (x + w / 2) + ' ' + y + 'v' + D.a * h; if (D.b < .99) M += 'M' + (x + w / 2) + ' ' + (y + D.b * h) + 'V' + (y + h); A.cizgi(kat.kareler, M, 1.4, R.ink).setAttribute('stroke-linecap', 'butt'); kucuk++; }
      }
      S.hazir = function () {
        var y = D.p.join('') + [D.a, D.b, D.isi].join(); if (hal) ortu = false; if (y !== anahtar || !film) { anahtar = y; oku(); film = alanFilmi(D); kucuk = 0; kat.kareler.textContent = ''; } var dg = $('.ayar button:last-child span', svg.parentNode.parentNode); fircaYaz(); if (dg) dg.textContent = !L.length && saklanan ? 'Geri getir' : 'Kutuyu boşalt';
        hal = 0; tutuyor = solma = dur = sakli = false; acil = kalk = 0; belir = 1; yon = D.yon === 1 ? -1 : 1; t = D.bas;
      };
      /* baştan ve ileri oynayan film hemen başlar. Ötekilerde kurulan resim solar, film belirir; sürprizde iki yön de aynı süre bekler, yönü ele vermez */
      S.basla = function () { kalk = ortu ? 1 : 0; if (ortu) belir = 0; ortu = false; yon = D.yon === 2 ? (Math.random() < .5 ? 1 : -1) : D.yon ? -1 : 1; t = yon > 0 ? D.bas : D.son; hal = 1; dur = false; sakli = gizli(); solma = !!(D.yon || D.bas); if (!solma) film.hazirla(0); S.ciz(); };
      S.gorevAni = function (z) { T.basla(); t = z; hal = 2; belir = acil = 1; kalk = 0; solma = sakli = false; film.hazirla(TAM); S.ciz(); };
      S.durum = function () { return { t: t, hal: hal, yon: yon, gizli: gizli(), film: film, n: L.length, ortu: ortu, solma: solma, dur: dur }; };
      S.ciz = function () {
        var i, g = gizli(), a = D.a, b = D.b, ed = !hal || solma, acma = hal === 2 && sakli ? acil : 1; if (!hal && S.kip) { a = Math.max(0, a - S.kip); b = Math.min(1, b + S.kip); }
        if (ed) { var P = L.map(function (q) { return su[q[0]]; }); kat.tane.ciz(P.map(function (q) { return q[0]; }), P.map(function (q) { return q[1]; }), P.length, renk); } else { film.yer(t); kat.tane.ciz(film.x, film.y, film.n, renk); }
        ver(kat.tane.g, { opacity: belir.toFixed(2) }); kat.yer.style.display = hal ? 'none' : ''; var px = X(EN / 2 - DUVAR), pw = 2 * DUVAR * G.s, kapali = b - a < .001; ver(kat.perde[0], { d: kapali ? perdeYolu(px, pw, G.y, G.y + G.s, 0) : a > .01 ? perdeYolu(px, pw, G.y, Y(a), 1) : '' }); ver(kat.perde[1], { d: !kapali && b < .99 ? perdeYolu(px, pw, Y(b), G.y + G.s, -1) : '' }); kat.durdu.style.display = dur ? '' : 'none';
        var o = G.r + (G.ince ? 5 : 9); kat.kapi[0].yer(X(EN / 2), G.y + A.sinir(a * G.s - o, o, G.s - 3 * o)); kat.kapi[1].yer(X(EN / 2), G.y + A.sinir(b * G.s + o, 3 * o, G.s - o)); kat.kapi.forEach(function (q) { q.g.style.display = !hal && !ortu ? '' : 'none'; });          // iki tutamak hiçbir zaman üst üste binmez
        var iy = G.ty[1] + (G.ty[0] - G.ty[1]) * D.isi / 10; kat.isi.yer(G.tx, iy); ver(kat.cam, { y: iy.toFixed(1), height: (G.ty[1] - iy + 8).toFixed(1) });
        kareler(); ver(kat.disi[0], { x: G.bx - G.tw - 1, width: Math.max(0, sx(D.bas) - G.bx + 1).toFixed(1) }); ver(kat.disi[1], { x: (sx(D.son) + G.tw).toFixed(1), width: Math.max(0, G.bx + G.bw - sx(D.son) + 1).toFixed(1) }); ver(kat.kes[0], { transform: 'translate(' + sx(D.bas).toFixed(1) + ' ' + G.by + ')' }); ver(kat.kes[1], { transform: 'translate(' + sx(D.son).toFixed(1) + ' ' + G.by + ')' });
        kat.gizle.style.display = g || acma < 1 ? '' : 'none'; ver(kat.gizle, { opacity: g ? 1 : (1 - acma).toFixed(2) }); kat.kes.forEach(function (q) { q.style.display = g ? 'none' : ''; ver(q, { opacity: acma.toFixed(2) }); }); kat.ortu.style.display = ortu || kalk ? '' : 'none'; ver(kat.ortu, { opacity: ortu ? 1 : kalk.toFixed(2) });
        var u = (t - D.bas) / (D.son - D.bas); i = G.bx + G.bw * (yon > 0 ? u : 1 - u); ver(kat.imlec, { transform: 'translate(' + (g ? i : i + (sx(t) - i) * A.yumusak(acma)).toFixed(1) + ' 0)' });        // örtülü filmde imleç hep soldan sağa gider; film bitince örtü açılır, imleç gerçek yerine kayar
         kat.imlec.style.display = hal ? '' : 'none';
        i = hal === 2 && D.yon === 2; kat.pul.style.display = i ? '' : 'none'; if (i) { var m = yon > 0 ? 'ileri oynadı' : 'geri oynadı'; if (kat.pulY.textContent !== m || !G.pulw) { kat.pulY.textContent = m; G.pulw = (kat.pulY.getComputedTextLength() || m.length * G.yazi * .6) + G.yazi * 1.4; ver(kat.pulK, { x: -G.pulw / 2, y: -G.yazi, width: G.pulw, height: 2 * G.yazi }); } ver(kat.pul, { transform: 'translate(' + (G.bx + G.bw * (sx(t) < G.en / 2 ? .75 : .25)).toFixed(1) + ' ' + (G.by + G.sh / 2) + ')', opacity: acil.toFixed(2) }); }
      };
      S.kare = function (dt) {
        if (!film.bitti()) { film.cek(!solma ? 5 : belir > 0 ? 12 : 24); kareler(); } if (!hal) { if (otur(dt)) S.ciz(); return; } if (hal === 2) { if (acil < 1) { acil = Math.min(1, acil + dt / .35); S.ciz(); } return; }
        if (solma) { belir = Math.max(0, belir - dt / .25); kalk = Math.max(0, kalk - dt / .25); if (belir > 0 || kalk > 0 || (film.son < D.son && !film.bitti())) return S.ciz(); solma = false; }
        if (belir < 1) belir = Math.min(1, belir + dt / .3); if (tutuyor || dur) return S.ciz();
        t = A.sinir(t + yon * dt, D.bas, D.son); if (yon > 0 ? t >= D.son : t <= D.bas) { hal = 2; T.soyle('Film bitti.'); } S.ciz();
      };
      oku(); return S;
    }
  }, { gorev: { soru: 'Film geri oynuyor. Nasıl kursan kimse anlamaz?', kur: { yon: 1 }, kilit: ['yon'] } });

  $('#phet').onclick = function () { A.ac({ baslik: 'PhET: Difüzyon', phet: 'https://phet.colorado.edu/sims/html/diffusion/latest/diffusion_tr.html' }); };
  A.basla({ dosya: '__AD__', yol: ['Giriş', 'Kavramlar', 'Deney', 'Tartışma'] });
})();

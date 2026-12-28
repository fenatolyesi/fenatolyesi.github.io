/* Isı ve tanecikler: slaytların sahneleri. Yerleri ve sözleri ders/tanecik.html içinde.
   İki hesap var. Gaz: esnek çarpışan yuvarlak tanecikler; ortalama hızları sıcaklıktan gelir (V2 * sıcaklık / kütle). Yigin: birbirini yakından iten, biraz uzaktan çeken tanecikler (katı, sıvı, buharlaşma).
   Renkler: mavi tanecik, mor ağır tanecik, sarı izlenen tanecik, kırmızı sıcaklık. Taneciğin rengi de boyu da sıcaklıkla değişmez. */
(function () {
  'use strict';
  var A = window.Sunum, R = A.renk, el = A.el, ver = A.ver, $ = A.$, MOR = '#7259B8', BALON = '#2A9D8F', BUZ = '#CFE8F7', TAS = '#A9B4C6', CAM = '#8C9BB5', PI = Math.PI;
  var resim = function (kok) { return $('.resim svg', kok); };
  function ekle() { var s = {}; Array.prototype.forEach.call(arguments, function (o) { for (var k in o) s[k] = o[k]; }); return s; }
  function rasgele(t) { t = Math.imul(t, 2654435761) | 1; return function () { t ^= t << 13; t ^= t >>> 17; t ^= t << 5; return (t >>> 0) / 4294967296; }; }          // her açılışta aynı başlangıç
  function yaklas(v, h, dt, sn) { return h + (v - h) * Math.exp(-dt / sn); }

  /* ================= hesap ================= */
  var V2 = .21, YR = .038;                                       // sıcaklık 1 iken bir yöndeki hızın karesinin ortalaması; taneciğin yarıçapı (kutunun boyu 1)
  function isi(k) { return k < 3 ? .5 + k / 6 : 1 + (k - 3) / 7 * 1.8; }      // tutamak 0 çok soğuk (gerçek buzdan da soğuk, yoksa fark görülmez), 3 oda, 10 alev; 1 oda sıcaklığıdır (mutlak sıcaklık)

  /* esnek çarpışan tanecikler. duvar(p, h): taneciği kutunun içinde tutar */
  function Gaz(r, tohum) {
    var G = { p: [], T: 1, r: r }, rnd = rasgele(tohum || 11);
    function gs() { return Math.sqrt(-2 * Math.log(1 - rnd() * .985)) * Math.cos(2 * PI * rnd()); }
    G.ekle = function (x, y, m, u, v) { var s = Math.sqrt(V2 * G.T / (m || 1)), p = { x: x, y: y, m: m || 1, u: u === undefined ? gs() * s : u, v: v === undefined ? gs() * s : v }; G.p.push(p); return p; };
    /* n taneciği x0..x1, y0..y1 dikdörtgenine dizer. bos(x, y): orası uygun mu */
    G.serp = function (n, x0, x1, y0, y1, m, bos) {
      for (var i = 0; i < n; i++) { var en = -1, X, Y; for (var j = 0; j < 40; j++) { var x = x0 + r + rnd() * (x1 - x0 - 2 * r), y = y0 + r + rnd() * (y1 - y0 - 2 * r), d = 9; if (bos && !bos(x, y)) continue; G.p.forEach(function (q) { d = Math.min(d, Math.hypot(q.x - x, q.y - y)); }); if (d > en) { en = d; X = x; Y = y; } if (d > 5 * r) break; } G.ekle(X, Y, m ? m(i) : 1); }
      return G;
    };
    G.adim = function (h, duvar) {
      var P = G.p, n = P.length, i, j, a, b, dx, dy, q, L, o, c, M, t = {}, D = 4 * r * r;
      for (i = 0; i < n; i++) { a = P[i]; a.x += a.u * h; a.y += a.v * h; duvar(a, h); }
      for (i = 1; i < n; i++) for (a = P[i], j = 0; j < i; j++) {
        b = P[j]; dx = a.x - b.x; if (dx > 2 * r || dx < -2 * r) continue; dy = a.y - b.y; q = dx * dx + dy * dy; if (q >= D) continue; L = Math.sqrt(q); if (L < 1e-6) { dx = 1e-6; dy = 0; L = 1e-6; }
        dx /= L; dy /= L; o = 2 * r - L; M = a.m + b.m; a.x += dx * o * b.m / M; a.y += dy * o * b.m / M; b.x -= dx * o * a.m / M; b.y -= dy * o * a.m / M;
        c = (a.u - b.u) * dx + (a.v - b.v) * dy; if (c < 0) { c *= 2 / M; a.u -= c * b.m * dx; a.v -= c * b.m * dy; b.u += c * a.m * dx; b.v += c * a.m * dy; }
      }
      /* kutunun duvarları taneciklere kendi sıcaklığını verir: hızlar yavaşça o sıcaklığın hızına gelir */
      for (i = 0; i < n; i++) { a = P[i]; duvar(a, 0); o = t[a.m] || (t[a.m] = [0, 0]); o[0] += a.u * a.u + a.v * a.v; o[1]++; }
      for (i in t) { q = 2 * V2 * G.T / i; c = Math.sqrt(q / Math.max(1e-6, t[i][0] / t[i][1])); t[i] = 1 + (Math.min(c, 4) - 1) * Math.min(1, h * 7); }
      for (i = 0; i < n; i++) { a = P[i]; c = t[a.m]; q = Math.hypot(a.u, a.v) * c; o = 4.2 * Math.sqrt(V2 * G.T / a.m); if (q > o) c *= o / q; a.u *= c; a.v *= c; }
    };
    return G;
  }
  function adimla(dt, f, sik) { var n = Math.max(1, Math.ceil(dt * (sik || 240))); for (var i = 0; i < n; i++) f(dt / n); }

  /* pistonlu kutu: genişliği KEN, piston en çok 1 yüksekliğe çıkar. Pistonu yukarı iten, taneciklerin vuruşlarının ortalamasıdır (az sayıdaki vuruşla titremesin diye tek tek değil);
     yük: dışarıdaki hava, pistonun kendisi, taşlar. Yük ile vuruşların itişi aynı birimdedir, bu yüzden taneciklerden ölçülen itiş yüke eşit çıkar */
  var KEN = 1.9, HAVA = V2 * 43, PIST = V2 * 6.4, TASY = V2 * 12.9;
  function itis(n, T, h) { var q = n * PI * YR * YR / (KEN * h); return n * V2 * T / (h - 2 * YR) * (1 + q * q / 8) / ((1 - q) * (1 - q)); }        // sert yuvarlakların durum denklemi (Henderson)
  function enAz(n) { return Math.max(.165, n * PI * YR * YR / (.56 * KEN)); }
  function denge(n, T, yuk) { var a = enAz(n), b = 1; if (itis(n, T, 1) > yuk) return 1; for (var i = 0; i < 40; i++) { var o = (a + b) / 2; if (itis(n, T, o) > yuk) a = o; else b = o; } return a; }
  function Kutu(o) {
    var K = { h: .4, v: 0, T: 1, isi: 1, yuk: HAVA + PIST, el: null, kilit: null, vur: [], itme: 0, gaz: Gaz(YR, o && o.tohum) }, W = KEN / 2 - YR;
    function duvar(p, h) {
      if (p.x < -W) { p.x = -W; if (p.u < 0) p.u = -p.u; } else if (p.x > W) { p.x = W; if (p.u > 0) p.u = -p.u; } if (p.y < YR) { p.y = YR; if (p.v < 0) p.v = -p.v; }
      if (p.y > K.h - YR) { p.y = K.h - YR; if (p.v > K.v) { var g = 2 * (p.v - K.v) * p.m; K.itme += g; if (g > .2) K.vur.push({ x: p.x, t: 0, g: g }); p.v = 2 * K.v - p.v; } }
    }
    K.adim = function (dt) {
      adimla(dt, function (h) {
        var n = K.gaz.p.length, a = enAz(n), y; K.T = yaklas(K.T, K.isi, h, .55); K.gaz.T = K.T;
        if (K.el !== null || K.kilit !== null) { y = A.sinir(K.el !== null ? K.el : K.kilit, a, 1); K.v = A.sinir((y - K.h) * 16, -2.4, 2.4); }
        else { y = Math.max(.03, K.h - 2 * YR); K.v += ((itis(n, K.T, K.h) / K.yuk - 1) / .06 - 2 * .5 * K.v / Math.sqrt(.06 * y)) * h; K.v = A.sinir(K.v, -2.4, 2.4); }
        K.h += K.v * h; if (K.h > 1) { K.h = 1; K.v = Math.min(0, K.v); } if (K.h < a) { K.h = Math.min(a, K.h + 2 * h); K.v = Math.max(0, K.v); }
        K.gaz.adim(h, duvar);
      });
      K.vur = K.vur.filter(function (q) { return (q.t += dt) < .26; });
    };
    K.otur = function () { K.T = K.isi; K.v = 0; K.h = K.kilit !== null ? Math.max(enAz(K.gaz.p.length), K.kilit) : denge(K.gaz.p.length, K.T, K.yuk); };
    return K;
  }

  /* birbirini çeken tanecikler (Lennard-Jones kuvveti, iki boyut). yan: 1 ise sağdan çıkan soldan girer, 2 ise üst ve alt da öyle; ust: üstü açık; Y.g: aşağı çekim; deri: tabanın uzaktan çekişi (ince sıvı kopup havalanmasın); sur: çevresiyle ne sıkı ısı alışverişi yaptığı.
     Y.acik iken üstten çıkan tanecik geri gelmez; Y.gotur: çıkanın sıvıdan götürdüğü enerji. Kalanların sıcaklığı tam o kadar düşer (iki boyutta tanecik başına ısı sığası 2) */
  function Yigin(o) {
    var N = o.n, w = o.w, h = o.h, Y = { n: N, X: new Float64Array(N), Y: new Float64Array(N), U: new Float64Array(N), V: new Float64Array(N), T: o.T, sur: o.sur, g: o.g || 0, kal: N, acik: !!o.ust, gotur: 0, cik: new Uint8Array(N), kom: new Uint8Array(N) }, X = Y.X, Z = Y.Y, U = Y.U, V = Y.V, FX = new Float64Array(N), FY = new Float64Array(N), rnd = rasgele(o.tohum || 7), art = 0, CI = new Uint8Array(N * N), CJ = new Uint8Array(N * N), nc = 0, say = 0, yy = !!o.yan, yd = o.yan === 2, w2 = w / 2, h2 = h / 2, CK = Y.cik, KM = Y.kom;
    /* yalnız dört işlem ve karekök: her tarayıcıda tıpatıp aynı sonuç çıksın (Math.cos ve Math.log tarayıcıdan tarayıcıya son basamakta değişir) */
    function gs() { return (rnd() + rnd() + rnd() + rnd() + rnd() + rnd() - 3) * 1.4142135623730951; }
    function kuvvet() {
      var i, j, dx, dy, q, s, f; for (i = 0; i < N; i++) { FX[i] = 0; FY[i] = CK[i] ? 0 : -Y.g; KM[i] = 0; if (o.yan !== 2) { if (Z[i] < .56) FY[i] += 90 * (.56 - Z[i]); else if (o.taban && Z[i] < 1.6) FY[i] -= o.taban * 4 * (Z[i] - .56) * (1.6 - Z[i]) / 1.0816; if (o.deri && Z[i] < 5) FY[i] -= o.deri * (Z[i] < 3.6 ? 1 : (5 - Z[i]) / 1.4); if (!o.ust && Z[i] > h - .56) FY[i] -= 90 * (Z[i] - h + .56); } if (!o.yan) { if (X[i] < .56) FX[i] += 90 * (.56 - X[i]); if (X[i] > w - .56) FX[i] -= 90 * (X[i] - w + .56); } }
      /* yakın çiftlerin listesi altı adımda bir yenilenir; arada kimse o kadar uzağa gidemez */
      if (say++ % 6 === 0) { nc = 0; for (i = 1; i < N; i++) if (!CK[i]) for (j = 0; j < i; j++) if (!CK[j]) { dx = X[i] - X[j]; dy = Z[i] - Z[j]; if (yy) { if (dx > w2) dx -= w; else if (dx < -w2) dx += w; if (yd) { if (dy > h2) dy -= h; else if (dy < -h2) dy += h; } } if (dx * dx + dy * dy < 10) { CI[nc] = i; CJ[nc++] = j; } } }
      for (var c = 0; c < nc; c++) {
        i = CI[c]; j = CJ[c]; if (CK[i] || CK[j]) continue; dx = X[i] - X[j]; dy = Z[i] - Z[j]; if (yy) { if (dx > w2) dx -= w; else if (dx < -w2) dx += w; if (yd) { if (dy > h2) dy -= h; else if (dy < -h2) dy += h; } } q = dx * dx + dy * dy; if (q > 6.25) continue; if (q < 2.1) { KM[i]++; KM[j]++; } if (q < .74) q = .74; s = 1 / (q * q * q); f = 24 * s * (2 * s - 1) / q - .039 / Math.sqrt(q); FX[i] += f * dx; FY[i] += f * dy; FX[j] -= f * dx; FY[j] -= f * dy;
      }
    }
    function adim(dt) {
      var c = (1 - Y.sur * dt / 2) / (1 + Y.sur * dt / 2), k = Math.sqrt((1 - c * c) * Y.T), i;
      for (i = 0; i < N; i++) { U[i] += FX[i] * dt / 2; V[i] += FY[i] * dt / 2; X[i] += U[i] * dt / 2; Z[i] += V[i] * dt / 2; if (Y.sur && !CK[i] && !(o.ust && !KM[i] && Z[i] > 2)) { U[i] = U[i] * c + k * gs(); V[i] = V[i] * c + k * gs(); } X[i] += U[i] * dt / 2; Z[i] += V[i] * dt / 2; if (o.yan) { if (X[i] < 0) X[i] += w; else if (X[i] >= w) X[i] -= w; if (o.yan === 2) { if (Z[i] < 0) Z[i] += h; else if (Z[i] >= h) Z[i] -= h; } } else if (X[i] < .48) { X[i] = .48; U[i] = Math.abs(U[i]); } else if (X[i] > w - .48) { X[i] = w - .48; U[i] = -Math.abs(U[i]); } if (o.yan !== 2) { if (Z[i] < .48) { Z[i] = .48; V[i] = Math.abs(V[i]); } else if (!o.ust && Z[i] > h - .48) { Z[i] = h - .48; V[i] = -Math.abs(V[i]); } } if (Y.acik && Z[i] > h && V[i] > 0 && !CK[i]) { CK[i] = 1; Y.kal--; Y.T = Math.max(.2, Y.T - Y.gotur / (2 * Y.kal)); } }
      kuvvet(); for (i = 0; i < N; i++) { U[i] += FX[i] * dt / 2; V[i] += FY[i] * dt / 2; }
    }
    Y.adim = function (sure) { art = Math.min(art + sure, .4); while (art > .01) { adim(.01); art -= .01; } };                  // sure: hesabın kendi zamanı
    /* kol sütunlu altıgen diziliş, ortası cx */
    Y.diz = function (kol, cx, y0, d) { d = d || 1.115; for (var i = 0; i < N; i++) { var r = Math.floor(i / kol), k = i % kol; X[i] = cx - (kol - 1) * d / 2 + k * d + (r % 2 ? d / 2 : 0) - d / 4; Z[i] = y0 + r * d * .866; if (o.yan) X[i] = (X[i] + w) % w; U[i] = gs() * Math.sqrt(Y.T); V[i] = gs() * Math.sqrt(Y.T); Y.cik[i] = 0; } Y.kal = N; say = 0; kuvvet(); };
    Y.yenile = function () { say = 0; };
    Y.olc = function () { var e = 0, n = 0; for (var i = 0; i < N; i++) if (!Y.cik[i] && Y.kom[i] > 1) { e += (U[i] * U[i] + V[i] * V[i]) / 2; n++; } return { T: n ? e / n : 0, n: n }; };
    return Y;
  }
  /* 5. ekranın kabı: 50 tanecik, 10 sütun 5 sıra bir katı. Sıvının üstü düz dursun diye aşağı çekim sıvıyken büyütülür, gazda küçültülür */
  var HAL = [[0, .05], [3, .16], [4.4, .44], [6.4, .58], [8, 1.1], [10, 2.6]], CEK = [[.2, .3], [.42, 1.2], [.62, 1.2], [1.4, .12]], HN = 50, HW = 18, HH = 10.6;
  function ara(L, k) { if (k <= L[0][0]) return L[0][1]; for (var i = 1; i < L.length; i++) if (k <= L[i][0]) return L[i - 1][1] + (L[i][1] - L[i - 1][1]) * (k - L[i - 1][0]) / (L[i][0] - L[i - 1][0]); return L[L.length - 1][1]; }
  function halT(k) { return ara(HAL, k); }
  function HalKabi() { var Y = Yigin({ n: HN, w: HW, h: HH, taban: 2.5, T: halT(2), sur: .5, tohum: 234 }); Y.sicak = function (T) { Y.T = T; Y.g = ara(CEK, T); }; Y.sicak(halT(2)); Y.diz(10, HW / 2, .56); return Y; }
  /* 9. ekranın sıvısı: deride üç sıra tanecik. Uçan her tanecik kendi enerjisini götürür, kalanlar o kadar soğur. Yarım dakikada bir yeni, ılık bir damla düşer ve uçanların yerini doldurur */
  var KT = .8, KN = 33, KW = 12, KH = 9.6, TUR = 27;
  function Kolonya() {
    var Y = Yigin({ n: KN, w: KW, h: KH, yan: 1, ust: 1, taban: 2, deri: .6, T: .45, sur: .6, tohum: 375 }), K = { Y: Y, olcu: KT, sure: 0, damla: -1, bir: false }, i; Y.diz(11, 6, .56, KW / 11);
    for (i = 0; i < 80; i++) Y.adim(.1); for (i = 0; i < 30; i++) { Y.T = .45 + (KT - .45) * i / 29; Y.adim(.1); } Y.gotur = 2.4;
    function damlat() {
      var P = [], i, j, k = 0; for (j = -4; j <= 4; j++) for (i = -4; i <= 4; i++) P.push([(i + (j & 1) / 2) * 1.12, j * .97]); P.sort(function (a, b) { return a[0] * a[0] + a[1] * a[1] - b[0] * b[0] - b[1] * b[1] || a[1] - b[1] || a[0] - b[0]; });
      for (i = 0; i < KN; i++) if (Y.cik[i]) { Y.cik[i] = 0; Y.X[i] = KW / 2 + P[k][0]; Y.Y[i] = KH + 3.4 + P[k++][1]; Y.U[i] = 0; Y.V[i] = -2.4; } Y.kal = KN; Y.acik = false; Y.g = 1; Y.yenile(); K.damla = 0; K.ilk = Y.T;
    }
    K.adim = function (dt) {
      K.sure += dt; if (K.damla >= 0) { K.damla += dt; Y.T = K.ilk + (KT - K.ilk) * A.yumusak((K.damla - 1.3) / 1.2); if (K.damla > 2.6) { K.damla = -1; Y.g = 0; Y.acik = true; K.sure = 1; } } else if (K.sure > TUR && !K.bir) damlat();
      Y.adim(dt * 3.4 * Math.min(1, K.sure)); K.olcu = yaklas(Y.T, K.olcu, dt, .45);
    };
    return K;
  }
  A.tanecik = { HalKabi: HalKabi, Kolonya: Kolonya, halT: halT, KT: KT, Gaz: Gaz, Kutu: Kutu, Yigin: Yigin, itis: itis, denge: denge, isi: isi, sabit: { V2: V2, YR: YR, KEN: KEN, HAVA: HAVA, PIST: PIST, TASY: TASY } };

  /* ================= çizim ================= */
  /* çok sayıda yuvarlak tek bir path olur: akıcı kalır */
  function top(x, y, r) { return 'M' + (x - r).toFixed(1) + ' ' + y.toFixed(1) + 'a' + r + ' ' + r + ' 0 1 0 ' + 2 * r + ' 0a' + r + ' ' + r + ' 0 1 0 ' + -2 * r + ' 0'; }
  function toplar(ust, renk, w, kenar) { return el('path', { fill: renk, stroke: kenar || R.ink, 'stroke-width': w, d: '' }, ust); }
  function alevD(x, y, h, w) { var n = function (a, b) { return (x + w * a).toFixed(1) + ' ' + (y - h * b).toFixed(1); }; return 'M' + n(.08, 1) + 'C' + n(.04, .74) + ' ' + n(.66, .56) + ' ' + n(.5, .2) + 'Q' + n(.38, 0) + ' ' + n(0, 0) + 'Q' + n(-.42, 0) + ' ' + n(-.5, .24) + 'C' + n(-.56, .46) + ' ' + n(-.32, .52) + ' ' + n(-.28, .7) + 'C' + n(-.12, .62) + ' ' + n(-.04, .8) + ' ' + n(.08, 1) + 'Z'; }
  function karD(x, y, r) { var d = ''; for (var i = 0; i < 6; i++) { var a = i * PI / 3 + PI / 6, c = Math.cos(a), s = Math.sin(a); d += 'M' + x + ' ' + y + 'l' + (c * r).toFixed(1) + ' ' + (s * r).toFixed(1); [-.6, .6].forEach(function (b) { d += 'M' + (x + c * r * .55).toFixed(1) + ' ' + (y + s * r * .55).toFixed(1) + 'l' + (Math.cos(a + b) * r * .36).toFixed(1) + ' ' + (Math.sin(a + b) * r * .36).toFixed(1); }); } return d; }

  /* alev ya da buz: x ortası, y altı; en: genişliği, h: en büyük boyu. O.ciz(k, t): k 0..10, 3 iken ikisi de yok */
  function Ocak(ust, x, y, en, h, w) {
    var g = el('g', {}, ust), n = Math.max(3, Math.round(en / (h * 1.25))), buz = [], dis = el('path', { fill: R.kirmizi, stroke: R.ink, 'stroke-width': w, 'stroke-linejoin': 'round' }, g), ic = el('path', { fill: R.sari }, g), i;
    for (i = 0; i < n; i++) buz.push(el('rect', { fill: BUZ, stroke: R.ink, 'stroke-width': w, rx: h * .12 }, g));
    return { g: g, ciz: function (k, t) {
      var a = Math.max(0, (k - 3) / 7), b = Math.max(0, (3 - k) / 3), d = '', e = '', i, X, H; for (i = 0; i < n; i++) {
        X = x + ((i + .5) / n - .5) * en; H = h * (.34 + .62 * a) * (1 + (A.az ? 0 : .06 * Math.sin(t * 5 + i * 2.1))) * Math.min(1, a * 7); if (a > .01) { d += alevD(X, y, H, H * .62); e += alevD(X, y, H * .56, H * .34); }
        var q = h * .82 * (.45 + .55 * b) * Math.min(1, b * 5); ver(buz[i], { x: X - q / 2, y: y - q, width: q, height: q, transform: 'rotate(' + [-5, 4, -2, 6, 0][i % 5] + ' ' + X + ' ' + y + ')' }); buz[i].style.display = b > .01 ? '' : 'none';
      } ver(dis, { d: d }); ver(ic, { d: e }); dis.style.display = ic.style.display = d ? '' : 'none';
    } };
  }
  /* buzdan aleve giden kızak: iki ucunda resimleri. Dönen: yer(k) tutamağın x'i, oku(x) değeri */
  function kizak(ust, x0, x1, y, r, w) {
    var a = x0 + r * 3.5, b = x1 - r * 3.5; A.cizgi(ust, 'M' + a + ' ' + y + 'H' + b, w * 1.5, CAM); A.cizgi(ust, karD(x0 + r * .9, y, r * .82), Math.max(2, w * .62)); el('path', { d: alevD(x1 - r * .9, y + r * .95, r * 1.95, r * 1.25), fill: R.kirmizi, stroke: R.ink, 'stroke-width': w * .7, 'stroke-linejoin': 'round' }, ust); el('path', { d: alevD(x1 - r * .9, y + r * .95, r * 1.05, r * .7), fill: R.sari }, ust);
    return { yer: function (k) { return a + (b - a) * k / 10; }, oku: function (x) { return A.sinir((x - a) / (b - a) * 10, 0, 10); } };
  }
  /* slaytlardaki turuncu tutamaklı kızak */
  function slaytKizak(svg, ust, x0, x1, y, dik, ad, al, ver2) {
    var r = dik ? 15 : 18, z = kizak(ust, x0, x1, y, r, 4.5), g = el('g', {}, ust); el('circle', { r: 34, fill: 'transparent' }, g); el('circle', { r: r, fill: R.tut, stroke: R.ink, 'stroke-width': 4 }, g); A.cizgi(g, 'M-7 0H7M-3-4-8 0-3 4M3-4 8 0 3 4', 2.6);
    A.tut(svg, g, { ad: ad, cek: function (x) { ver2(z.oku(x)); }, tus: function (d) { ver2(A.sinir(al() + d * .5, 0, 10)); } });
    return { ciz: function () { ver(g, { transform: 'translate(' + z.yer(al()).toFixed(1) + ' ' + y + ')' }); } };
  }

  /* pistonlu ya da kapalı kutu. x: ortası, y: tabanın iç yüzü, s: bir birimin boyu, o.en: genişliği, o.k: çizgi, o.kapak: kapalı kutunun boyu */
  function Silindir(ust, x, y, s, o) {
    var g = el('g', {}, ust), w = o.en * s / 2, k = o.k, ust1 = (o.kapak || 1.09) * s, r = +((o.r || YR) * s - k * .16).toFixed(2), L = {};
    if (o.ayak) { A.cizgi(g, 'M' + (x - w + k) + ' ' + y + 'V' + (y + o.ayak) + 'M' + (x + w - k) + ' ' + y + 'V' + (y + o.ayak), k * 1.2); if (!o.yersiz) A.cizgi(g, 'M' + (x - w - 4 * k) + ' ' + (y + o.ayak) + 'H' + (x + w + 4 * k), k); }
    el('rect', { x: x - w, y: y - ust1, width: 2 * w, height: ust1, fill: '#fff' }, g); L.arka = el('g', {}, g); var pg = el('g', {}, g), ign = el('g', {}, g), taneg = el('g', {}, g), m = toplar(taneg, R.mavi, Math.max(1.3, k * .42)), a = toplar(taneg, MOR, Math.max(1.3, k * .42)), v = el('path', { fill: 'none', stroke: R.ink, 'stroke-width': Math.max(1.8, k * .55), 'stroke-linecap': 'round' }, taneg);
    if (o.kapak) el('rect', { x: x - w - k / 2, y: y - ust1 - k / 2, width: 2 * w + k, height: ust1 + k, rx: k, fill: 'none', stroke: R.ink, 'stroke-width': k }, g);
    else { A.cizgi(g, 'M' + (x - w + .035 * s) + ' ' + (y - ust1) + 'H' + (x - w - k / 2) + 'V' + (y + k / 2) + 'H' + (x + w + k / 2) + 'V' + (y - ust1) + 'H' + (x + w - .035 * s), k); el('rect', { x: x - w + 1, y: 0, width: 2 * w - 2, height: .07 * s, rx: .015 * s, fill: '#9BB5D9', stroke: R.ink, 'stroke-width': k * .8 }, pg); [-1, 1].forEach(function (q) { A.cizgi(ign, 'M' + (x + q * (w - .05 * s)) + ' 0H' + (x + q * (w + .12 * s)) + 'm0 ' + -.045 * s + 'v' + .09 * s, Math.max(3.5, k * 1.05)); }); }
    L.g = g; L.piston = pg; L.tane = taneg;
    L.ciz = function (K) {
      var P = K.gaz.p, d = '', e = '', i, q; for (i = 0; i < P.length; i++) { q = top(x + P[i].x * s, y - P[i].y * s, r); if (P[i].m > 1) e += q; else d += q; } ver(m, { d: d }); ver(a, { d: e }); if (o.kapak) return;
      var yy = y - K.h * s; ver(pg, { transform: 'translate(0 ' + (yy - .07 * s).toFixed(2) + ')' }); ver(ign, { transform: 'translate(0 ' + (yy - .035 * s).toFixed(2) + ')' }); ign.style.display = K.kilit !== null && K.el === null ? '' : 'none'; d = '';
      K.vur.forEach(function (q) { var u = 1 - q.t / .26, b = Math.min(2.4, .1 + q.g * .74) * s * .05 * u, X = x + q.x * s, Y = yy + k * .7 + 2; if (b > .8) [-1, 1].forEach(function (z) { if (Math.abs(X - x + z * (s * .035 + b)) > w - 2) return; d += 'M' + (X + z * s * .046).toFixed(1) + ' ' + (Y + s * .012).toFixed(1) + 'l' + (z * b).toFixed(1) + ' ' + (b * .42).toFixed(1); }); }); ver(v, { d: d });
    };
    return L;
  }
  function tasD(w, h) { return 'M' + -w * .5 + ' ' + -h * .1 + 'Q' + -w * .52 + ' ' + -h * .62 + ' ' + -w * .26 + ' ' + -h * .9 + 'Q0 ' + -h * 1.08 + ' ' + w * .28 + ' ' + -h * .88 + 'Q' + w * .54 + ' ' + -h * .56 + ' ' + w * .5 + ' ' + -h * .1 + 'Q' + w * .48 + ' 0 ' + w * .38 + ' 0H' + -w * .4 + 'Q' + -w * .5 + ' 0 ' + -w * .5 + ' ' + -h * .1 + 'Z'; }
  function tasCiz(ust, w, h, k) { var g = el('g', {}, ust); A.sekil(g, tasD(w, h), TAS, k); A.cizgi(g, 'M' + -w * .22 + ' ' + -h * .62 + 'l' + w * .12 + ' ' + -h * .1 + 'M' + w * .1 + ' ' + -h * .3 + 'l' + w * .16 + ' ' + -h * .06, k * .7, '#7F8DA6'); return g; }
  function bulutD(x, y, r) { return 'M' + (x - r * 1.5) + ' ' + y + 'a' + r * .55 + ' ' + r * .55 + ' 0 0 1 ' + r * .15 + ' ' + -r * 1.05 + 'a' + r * .8 + ' ' + r * .8 + ' 0 0 1 ' + r * 1.45 + ' ' + -r * .25 + 'a' + r * .62 + ' ' + r * .62 + ' 0 0 1 ' + r * 1.05 + ' ' + r * .5 + 'a' + r * .42 + ' ' + r * .42 + ' 0 0 1 ' + r * .1 + ' ' + r * .8 + 'Z'; }
  /* ipli balon: (0, 0) düğüm, yarıçap r */
  function balonD(r) { var n = function (v) { return (v * r).toFixed(1); }; return 'M0 0C' + n(-.24) + ' ' + n(-.12) + ' ' + n(-1) + ' ' + n(-.5) + ' ' + n(-1) + ' ' + n(-1.24) + 'A' + r + ' ' + r + ' 0 0 1 ' + n(1) + ' ' + n(-1.24) + 'C' + n(1) + ' ' + n(-.5) + ' ' + n(.24) + ' ' + n(-.12) + ' 0 0Z'; }

  /* ---- 1. Kapak ve 11. Kapanış: bulut çekilince balon güneşte şişer, gölgede biraz küçülür ---- */
  function manzara(kok, yatay, dik) {
    var svg = resim(kok), Q, V, t = 0, s = .35, balon, ip, bulut, kisi, hal = 0;
    function ciz() {
      var gx = Q.gx, bx = Q.x + Q.el[0] + (A.az ? 0 : Math.sin(t * .9) * 7), by = Q.y - Q.ip - (A.az ? 0 : Math.sin(t * .6) * 3), r = Q.r * (1 + .16 * s), e = A.az ? 0 : Math.sin(t * .9 - .5) * 3, u = ((t * Q.hiz + Q.b0) % (V.w + 900)) - 300;
      ver(bulut, { transform: 'translate(' + (V.w - u).toFixed(1) + ' 0)' }); hal = A.yumusak((Math.abs(V.w - u - gx) - Q.gr * .7) / (Q.gr * 1.5));
      ver(balon, { transform: 'translate(' + bx.toFixed(1) + ' ' + by.toFixed(1) + ') rotate(' + e.toFixed(2) + ')' }); balon.firstChild.setAttribute('d', balonD(+r.toFixed(2))); ver(ip, { d: 'M' + (Q.x + Q.el[0]) + ' ' + (Q.y + Q.el[1]) + 'Q' + (Q.x + Q.el[0] + 6 + (bx - Q.x - Q.el[0]) * .2).toFixed(1) + ' ' + ((Q.y + Q.el[1] + by) / 2).toFixed(1) + ' ' + bx.toFixed(1) + ' ' + (by + 4).toFixed(1) });
    }
    return {
      boy: function () {
        V = A.tuval(svg, yatay.boy, dik.boy); Q = V.dik ? dik : yatay; Q.el = [19 * Q.s, -92 * Q.s]; var i, d = ''; for (i = 0; i < 10; i++) { var a = i * PI / 5 + .2; d += 'M' + (Q.gx + Math.cos(a) * Q.gr * 1.35) + ' ' + (Q.gy + Math.sin(a) * Q.gr * 1.35) + 'L' + (Q.gx + Math.cos(a) * Q.gr * 1.75) + ' ' + (Q.gy + Math.sin(a) * Q.gr * 1.75); }
        A.cizgi(svg, d, Q.gr * .15); el('circle', { cx: Q.gx, cy: Q.gy, r: Q.gr, fill: R.sari, stroke: R.ink, 'stroke-width': 5 }, svg); bulut = el('g', {}, svg); A.sekil(bulut, bulutD(0, Q.gy + Q.gr * .95, Q.gr * 1.05), '#fff', 5);
        el('rect', { x: -900, y: Q.y, width: V.w + 1800, height: V.h * 2, fill: R.zemin }, svg); A.cizgi(svg, 'M-900 ' + Q.y + 'H' + (V.w + 900), 5);
        ip = A.cizgi(svg, '', 3.2); balon = el('g', {}, svg); el('path', { d: '', fill: BALON, stroke: R.ink, 'stroke-width': 5, 'stroke-linejoin': 'round' }, balon); A.sekil(balon, 'M0-3L-8 9H8Z', BALON, 4);
        kisi = el('g', { transform: 'translate(' + Q.x + ' ' + Q.y + ') scale(' + Q.s + ')' }, svg); kisi.innerHTML = A.cocuk({ ust: '#7259B8', kal: [0, -51], om: [1, -83], el: [[-9, -36], [19, -92]] }); ciz();
      },
      kare: function (dt) { if (A.az) return; t += dt; s = yaklas(s, hal, dt, 1.6); ciz(); }
    };
  }
  A.sahne('kapak', function (kok) { return manzara(kok, { boy: [1366, 470], x: 930, y: 350, s: 1.25, ip: 178, r: 56, gx: 1210, gy: 84, gr: 44, hiz: 34, b0: 780 }, { boy: [480, 400], x: 230, y: 268, s: 1.05, ip: 128, r: 40, gx: 408, gy: 64, gr: 28, hiz: 24, b0: 420 }); });
  A.sahne('kapanis', function (kok) { return manzara(kok, { boy: [1366, 420], x: 560, y: 305, s: 1.2, ip: 168, r: 52, gx: 1090, gy: 74, gr: 42, hiz: 34, b0: 700 }, { boy: [480, 330], x: 200, y: 215, s: .9, ip: 112, r: 34, gx: 400, gy: 50, gr: 25, hiz: 24, b0: 420 }); });

  /* ---- 2. Şişenin ağzındaki balon: sıcak su dökülünce doğrulup şişer. Omurgası bükülen bir torba gibi çizilir ---- */
  function sonukBalon(p, bukum, r) {                             // p: 0 sönük, 1 şişkin; bukum: ne kadar yana düştüğü (radyan); r: şişkinken yarıçapı. Ağız (0, 0), boyun yarı eni 13
    var N = 46, L = 104 + (2 * r + 16 - 104) * p, x = 0, y = 0, a = 0, sol = [], sag = [], i, d; for (i = 0; i <= N; i++) {
      var s = i / N, g = bukum * A.yumusak(s / .42), sonuk = 15 * Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, (s - .82) / .18), 2))) * (.86 + .24 * Math.sin(s * 2.7)), c = 1 - r / L, z = (s - c) * L / r, dolu = Math.max(z > -1 ? Math.sqrt(Math.max(0, 1 - z * z)) * r : 0, 13 * (1 - A.yumusak((s - .12) / .3))), b = sonuk + (dolu - sonuk) * p;
      if (i) { x += Math.sin(a) * L / N; y -= Math.cos(a) * L / N; } a = -g; sol.push([x - Math.cos(a) * b, y - Math.sin(a) * b]); sag.push([x + Math.cos(a) * b, y + Math.sin(a) * b]);
    }
    d = sol.concat(sag.reverse()); return { d: 'M' + d.map(function (q) { return q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join('L') + 'Z', tepe: L };
  }
  A.sahne('isinma', function (kok) {
    var svg = resim(kok), V, Q, g, son, balon, su, akan, cay, buhar, t = -1, sal = 0, SON = 6, T = A.tahmin(svg, { bas: .16, son: 1, uzak: 190, yer: function (k) { return { x: Q.x, y: Q.ag - k * Q.H, a: 0 }; } });
    function ciz() {
      var u = Math.max(0, t), p = A.yumusak((u - 1.9) / 3.3), bk = 2.72 * (1 - A.yumusak((u - 1.6) / 2.1)) + (u > 1.6 && u < SON && !A.az ? Math.sin(u * 4.2) * .06 * (1 - p) : 0) + (A.az ? 0 : Math.sin(sal * 1.1) * .025), S = sonukBalon(p, bk, Q.r);
      ver(balon, { d: S.d, transform: 'translate(' + Q.x + ' ' + (Q.ag + 5) + ') scale(' + Q.z + ')' });
      var q = A.yumusak((u - 1) / 2.2), sy = Q.y - 9 * Q.z - q * 62 * Q.z; ver(su, { y: sy, height: Math.max(0, Q.y - 8 * Q.z - sy) }); su.style.display = q > .002 ? '' : 'none';
      var gel = A.yumusak(u / .9) * (1 - A.yumusak((u - 3.3) / .9)), eg = A.yumusak((u - .7) / .5) * (1 - A.yumusak((u - 3) / .5)), kx = Q.kx + (1 - gel) * Q.uz, ky = Q.ky; ver(cay, { transform: 'translate(' + kx.toFixed(1) + ' ' + ky + ') scale(' + Q.z + ') rotate(' + (-34 * eg).toFixed(1) + ')' }); cay.style.display = u > 0 && gel > .001 ? '' : 'none';
      var ak = A.yumusak((u - 1) / .25), bit = A.yumusak((u - 2.9) / .3), a = -34 * eg * PI / 180, ux = kx + Q.z * (-82 * Math.cos(a) - -52 * Math.sin(a)), uy = ky + Q.z * (-82 * Math.sin(a) + -52 * Math.cos(a)), y0 = uy + (sy - uy) * bit, y1 = uy + (sy - uy) * ak; ver(akan, { d: ak > 0 && bit < 1 ? 'M' + (ux - 9 * Q.z * Math.min(1, bit * 3)).toFixed(1) + ' ' + y0.toFixed(1) + 'Q' + (ux - 14 * Q.z).toFixed(1) + ' ' + y0.toFixed(1) + ' ' + (ux - 14 * Q.z).toFixed(1) + ' ' + Math.max(y0, y1).toFixed(1) : '' });
      var d = '', b = A.yumusak((u - 1.6) / 1.4); if (b > 0) [-1.32, 1.28, 1.72].forEach(function (k, i) { var X = Q.x + k * 92 * Q.z, Y = sy - 12 * Q.z, h = (46 + 8 * i % 14) * Q.z * b; d += 'M' + X.toFixed(1) + ' ' + Y.toFixed(1); for (var j = 1; j <= 12; j++) d += 'L' + (X + Math.sin(j * .62 - (A.az ? 0 : sal * 1.9) + i * 2) * 6.5 * Q.z).toFixed(1) + ' ' + (Y - h * j / 12).toFixed(1); }); ver(buhar, { d: d });
      son.textContent = ''; if (u >= SON) { var ty = Q.ag + 5 - S.tepe * Q.z; A.cizgi(son, 'M' + (Q.x - Q.r * Q.z * 1.35) + ' ' + (ty - 3) + 'H' + (Q.x + Q.r * Q.z * 1.35), 4).setAttribute('stroke-dasharray', '4 11'); }
    }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 370], [480, 330]); Q = V.dik ? { x: 210, y: 300, z: .92, kx: 405, ky: 176, uz: 220 } : { x: 600, y: 344, z: 1.08, kx: 870, ky: 196, uz: 620 }; Q.r = 40; Q.ag = Q.y - (10 + 158) * Q.z; Q.H = Q.ag - 10; var z = Q.z, x = Q.x, y = Q.y;
        el('rect', { x: V.dik ? 0 : 200, y: y, width: V.dik ? 480 : 840, height: V.dik ? 14 : 20, fill: '#DDB07A' }, svg); A.cizgi(svg, 'M' + (V.dik ? 0 : 200) + ' ' + y + 'H' + (V.dik ? 480 : 1040), 5);
        balon = el('path', { fill: BALON, stroke: R.ink, 'stroke-width': 4.6, 'stroke-linejoin': 'round' }, svg);
        var sise = function (d, o) { return el('path', ekle({ d: d, transform: 'translate(' + x + ' ' + (y - 10 * z) + ') scale(' + z + ')', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, o), svg); }, SD = 'M-15-158V-128C-15-108-70-104-70-62V-14Q-70 0-56 0H56Q70 0 70-14V-62C70-104 15-108 15-128V-158';
        sise(SD, { fill: '#EAF4FB', stroke: R.ink, 'stroke-width': 5 }); var kb = el('clipPath', { id: 'kapsu' }, svg); el('path', { d: 'M' + (x - 176 * z) + ' ' + (y - 90 * z) + 'L' + (x - 150 * z) + ' ' + (y - 8 * z) + 'H' + (x + 150 * z) + 'L' + (x + 176 * z) + ' ' + (y - 90 * z) + 'Z' }, kb);
        su = el('rect', { x: x - 190 * z, y: y, width: 380 * z, height: 0, fill: '#9CCBEF', opacity: .72, 'clip-path': 'url(#kapsu)' }, svg); sise('M-24-158H24V-146H-24Z', { fill: BALON, stroke: R.ink, 'stroke-width': 4.6 });
        akan = el('path', { fill: 'none', stroke: '#9CCBEF', 'stroke-width': 13 * z, 'stroke-linecap': 'round' }, svg); A.cizgi(svg, 'M' + (x - 178 * z) + ' ' + (y - 92 * z) + 'L' + (x - 152 * z) + ' ' + (y - 5) + 'H' + (x + 152 * z) + 'L' + (x + 178 * z) + ' ' + (y - 92 * z), 6);
        buhar = A.cizgi(svg, '', 4.5, '#A9B8D0'); cay = el('g', {}, svg); A.cizgi(cay, 'M44-52C86-60 92 8 46 18', 9); A.sekil(cay, 'M-44 2L-84-52-70-56-40-30Z', '#D3DBE8', 4.6); A.sekil(cay, 'M-46-46H46Q58 0 50 40H-50Q-58 0-46-46Z', '#D3DBE8', 5); A.sekil(cay, 'M-46-46Q0-74 46-46Z', '#B9C5DA', 5); el('circle', { cx: 0, cy: -66, r: 6, fill: '#B9C5DA', stroke: R.ink, 'stroke-width': 4 }, cay);
        g = el('g', {}, svg); son = el('g', {}, svg); ciz();
      },
      git: function (k, canli) { if (!k) t = -1; else if (canli) { t = 0; A.beklet(); } else t = SON; T.ciz(g); ciz(); },
      kare: function (dt) { sal += dt; if (t >= 0 && t < SON) { t += dt; if (t >= SON) { t = SON; A.goster(); } } else if (A.az) return; ciz(); }
    };
  });

  /* ---- 3. Duran su: damla kendi ağırlığıyla batar (sönen bir halka girdap), sonra akıntı yoktur: Boya yalnız yayılarak dağılır. Toplamı hep aynı kalır ---- */
  function Boya(nx, ny) {
    var N = nx * ny, c = new Float32Array(N), d = new Float32Array(N), psi = new Float32Array(N), tv = document.createElement('canvas'), g, im, B = { tuval: tv, t: 0 }; tv.width = nx; tv.height = ny; g = tv.getContext('2d'); im = g.createImageData(nx, ny); var H = ny / nx;
    B.temizle = function () { c.fill(0); B.t = 0; B.ciz(); };
    B.damla = function () { for (var j = 0; j < ny; j++) for (var i = 0; i < nx; i++) { var x = (i + .5) / nx - .5, y = (j + .5) / nx - .055; c[j * nx + i] = Math.exp(-(x * x + y * y * 1.2) / .0022); } B.t = 1e-6; norm(); };
    function norm() { var s = 0, i; for (i = 0; i < N; i++) s += c[i]; s = .42 * N / Math.max(1e-6, s); for (i = 0; i < N; i++) c[i] *= s; }
    B.adim = function (dt) {
      if (!B.t) return; dt = Math.min(dt, .04); B.t += dt; var t = B.t, yc = .1 + .72 * H * (1 - Math.exp(-t / 1.9)), G = .034 * Math.exp(-t / 1.7) * (1 - A.yumusak((t - 5) / 3)), i, j, q, x, y, D = (3 + 27 * A.yumusak((t - 2) / 6)) * dt, kez = Math.ceil(D / .2), p = D / kez;
      if (G > 1e-5) {
        for (j = 0, q = 0; j < ny; j++) { y = j / (nx - 1); var KY = Math.min(1, 6 * (H - y) / H) * Math.min(1, 9 * y / H + .02), dy = (y - yc) * (y - yc) + .0035; for (i = 0; i < nx; i++, q++) { x = i / (nx - 1); var a = x - .5 - .012 * Math.sin(t); psi[q] = 4 * x * (1 - x) * KY * G * Math.log(((a - .07) * (a - .07) + dy) / ((a + .07) * (a + .07) + dy)); } }
        for (j = 0, q = 0; j < ny; j++) for (i = 0; i < nx; i++, q++) {
          var u = j > 0 && j < ny - 1 ? (psi[q + nx] - psi[q - nx]) * nx / 2 : 0, v = i > 0 && i < nx - 1 ? -(psi[q + 1] - psi[q - 1]) * nx / 2 : 0, X = A.sinir(i - u * dt * nx, 0, nx - 1.001), Y = A.sinir(j - v * dt * nx, 0, ny - 1.001), I = X | 0, J = Y | 0, fx = X - I, fy = Y - J, k = J * nx + I; d[q] = (c[k] * (1 - fx) + c[k + 1] * fx) * (1 - fy) + (c[k + nx] * (1 - fx) + c[k + nx + 1] * fx) * fy;
        }
        c.set(d);
      }
      while (kez--) { d.set(c); for (j = 0, q = 0; j < ny; j++) for (i = 0; i < nx; i++, q++) { x = d[q]; c[q] = x + p * ((i ? d[q - 1] : x) + (i < nx - 1 ? d[q + 1] : x) + (j ? d[q - nx] : x) + (j < ny - 1 ? d[q + nx] : x) - 4 * x); } } norm();
    };
    /* ne kadar düzgün dağıldı: 0 her yerde aynı */
    B.duzensiz = function () { var o = 0, k = 0, i; for (i = 0; i < N; i++) o += c[i] / N; for (i = 0; i < N; i++) k += (c[i] - o) * (c[i] - o) / N; return Math.sqrt(k) / Math.max(1e-6, o); };
    B.ciz = function () { var p = im.data, i; for (i = 0; i < N; i++) { p[i * 4] = 28; p[i * 4 + 1] = 148; p[i * 4 + 2] = 98; p[i * 4 + 3] = 235 * (1 - Math.exp(-1.15 * c[i])); } g.putImageData(im, 0, 0); };
    return B;
  }
  /* büyüteç: ince bir halkadan büyük yuvarlağa iki çizgi; ic: içi kesilen grup */
  function buyutec(ust, svg, kes, x0, y0, r0, x, y, r, dolgu) {
    var g = el('g', {}, ust), a = Math.atan2(y - y0, x - x0), L = Math.hypot(x - x0, y - y0), b = Math.acos((r - r0) / L); [-1, 1].forEach(function (q) { var c = a + PI - q * (PI - b) + PI, ux = Math.cos(c), uy = Math.sin(c); A.cizgi(g, 'M' + (x0 + ux * r0) + ' ' + (y0 + uy * r0) + 'L' + (x + ux * r) + ' ' + (y + uy * r), 3.5, CAM); });
    el('circle', { cx: x0, cy: y0, r: r0, fill: 'none', stroke: R.ink, 'stroke-width': 4 }, g); el('circle', { cx: x, cy: y, r: r }, el('clipPath', { id: kes }, svg)); el('circle', { cx: x, cy: y, r: r, fill: dolgu }, g); var ic = el('g', { 'clip-path': 'url(#' + kes + ')' }, g); el('circle', { cx: x, cy: y, r: r, fill: 'none', stroke: R.ink, 'stroke-width': 7 }, g); return { g: g, ic: ic };
  }
  A.sahne('bardak', function (kok) {
    var svg = resim(kok), V, Q, B = Boya(76, 82), cam, damla, mer, m1, m2, t = 0, kay = 0, dt0 = -1, Y = Yigin({ n: 80, w: 10, h: 10, yan: 2, T: .62, sur: .3, tohum: 5 }), birim, kayma = null;
    Y.diz(9, 5, .4, 1.1); for (var i = 0; i < 80; i++) { Y.X[i] = (i % 9 + .5 + (Math.floor(i / 9) % 2) * .5) / 9 * 10 % 10; Y.Y[i] = (Math.floor(i / 9) + .5) / 9 * 10; } Y.yenile(); Y.adim(.01); for (i = 0; i < 8; i++) Y.adim(.4);
    B.tuval.style.cssText = 'position:absolute;pointer-events:none;left:0;top:0'; $('.resim', kok).appendChild(B.tuval); B.temizle(); A.tanecik.boya = B;
    function gx() { return Q.x0 + (Q.x1 - Q.x0) * kay; }
    function ciz() {
      ver(cam, { transform: 'translate(' + gx().toFixed(1) + ' 0)' }); var tv = B.tuval.style, w = (Q.w - 9) * birim; tv.width = w + 'px'; tv.height = (Q.su - 5) * birim + 'px'; tv.transform = 'translate(' + (Q.ox + (gx() - (Q.w - 9) / 2) * birim).toFixed(2) + 'px,' + (Q.oy + (Q.y - Q.su) * birim).toFixed(2) + 'px)'; tv.borderRadius = '0 0 ' + 20 * birim + 'px ' + 20 * birim + 'px';
      var s = dt0 < 0 ? 0 : dt0, y0 = Q.uc + 9, y = y0 + 470 * s * s, var2 = A.k > 0 || dt0 > 0; damla.style.display = y < Q.y - Q.su + 6 && dt0 >= 0 ? '' : 'none'; ver(damla, { transform: 'translate(0 ' + y.toFixed(1) + ')' }); mer.g.style.opacity = A.sinir(kay * 5 - 4, 0, 1).toFixed(2); mer.g.style.display = kay > .8 ? '' : 'none';
      if (kay > .8) { var d = '', e = '', r = +(Q.lb * .485).toFixed(1); for (var i = 0; i < 80; i++) for (var a = -1; a < 2; a++) for (var b = -1; b < 2; b++) { var X = Y.X[i] + a * 10, Z = Y.Y[i] + b * 10; if (X < -.6 || X > 10.6 || Z < -.6 || Z > 10.6) continue; var q = top(Q.lx + (X - 5) * Q.lb, Q.ly - (Z - 5) * Q.lb, r); if (i * 37 % 80 < 9) e += q; else d += q; } ver(m1, { d: d }); ver(m2, { d: e }); }
    }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 440], [480, 400]); Q = V.dik ? { x0: 240, x1: 112, y: 372, w: 176, h: 218, su: 178, lx: 345, ly: 222, lr: 118 } : { x0: 620, x1: 400, y: 412, w: 250, h: 296, su: 246, lx: 830, ly: 220, lr: 186 }; Q.uc = Q.y - Q.h - (V.dik ? 28 : 34); Q.lb = Q.lr / 5; var k = $('.resim', kok), cw = k.clientWidth, ch = k.clientHeight; birim = Math.min(cw / V.w, ch / V.h); Q.ox = (cw - V.w * birim) / 2; Q.oy = (ch - V.h * birim) / 2;
        el('rect', { x: V.dik ? 0 : 200, y: Q.y, width: V.dik ? 480 : 840, height: 20, fill: '#DDB07A' }, svg); A.cizgi(svg, 'M' + (V.dik ? 0 : 200) + ' ' + Q.y + 'H' + (V.dik ? 480 : 1040), 5); cam = el('g', {}, svg); var w = Q.w / 2, U = Q.y - Q.h, S = Q.y - Q.su, yol = 'M' + -w + ' ' + U + 'V' + (Q.y - 24) + 'Q' + -w + ' ' + Q.y + ' ' + (-w + 24) + ' ' + Q.y + 'H' + (w - 24) + 'Q' + w + ' ' + Q.y + ' ' + w + ' ' + (Q.y - 24) + 'V' + U;
        el('path', { d: yol + 'Z', fill: '#fff' }, cam); el('path', { d: 'M' + -w + ' ' + S + 'V' + (Q.y - 24) + 'Q' + -w + ' ' + Q.y + ' ' + (-w + 24) + ' ' + Q.y + 'H' + (w - 24) + 'Q' + w + ' ' + Q.y + ' ' + w + ' ' + (Q.y - 24) + 'V' + S + 'Z', fill: '#D3E8F8' }, cam); A.cizgi(cam, 'M' + -w + ' ' + S + 'H' + w, 4, '#7FB2DD'); damla = el('path', { d: 'M0-13C3-5 8-1 8 5A8 8 0 0 1-8 5C-8-1-3-5 0-13Z', fill: '#1C9462', stroke: R.ink, 'stroke-width': 3 }, cam); A.cizgi(cam, yol, 7);
        var p = el('g', { transform: 'translate(0 ' + Q.uc + ')' }, cam); A.sekil(p, 'M-4 0V-16L-10-26V-64H10V-26L4-16V0Z', '#D9F0E4', 4); el('path', { d: 'M-8-44V-27L-3-17V-2H3V-17L8-27V-44Z', fill: '#1C9462' }, p); A.sekil(p, 'M-13-64H13V-72H-13Z', '#8C9BB5', 4);
        mer = buyutec(svg, svg, 'mercek3', Q.x1, Q.y - Q.su * .5, V.dik ? 12 : 16, Q.lx, Q.ly, Q.lr, '#F1F8FD'); m1 = toplar(mer.ic, R.mavi, V.dik ? 2 : 2.8); m2 = toplar(mer.ic, '#1C9462', V.dik ? 2 : 2.8); ciz();
      },
      git: function (k, canli) {
        if (kayma && (!canli || k < 2)) { A.birak(kayma); kayma = null; } if (!k) { B.temizle(); dt0 = -1; kay = 0; } if (k === 1) { if (canli) { B.temizle(); dt0 = 0; } else { olgun(); kay = 0; } } if (k > 1) { if (!B.t) { if (canli && dt0 >= 0) B.damla(); else olgun(); } if (canli && kay < 1) { if (!kayma) kayma = A.yuru(.9, function (q) { kay = Math.max(kay, A.yumusak(q)); }); } else kay = 1; } ciz();
      },
      kare: function (dt) { t += dt; if (dt0 >= 0 && !B.t) { dt0 += dt; if (Q.uc + 9 + 470 * dt0 * dt0 > Q.y - Q.su + 6) B.damla(); } if (B.t) { B.adim(Math.min(dt, .04)); B.ciz(); } if (kay > .8) Y.adim(dt * 2.1); if (dt0 >= 0 || kay > 0) ciz(); }
    };
    function olgun() { B.temizle(); dt0 = 5; B.damla(); for (var i = 0; i < 150; i++) B.adim(.04); B.ciz(); }
  });

  /* ---- 4. Soğuk kutu, sıcak kutu ---- */
  function Kapali(n, en, boy, tohum, YR) {
    var K = { gaz: Gaz(YR, tohum), isi: 1, T: 1, vur: [] }, W = en / 2 - YR; K.gaz.serp(n, -en / 2, en / 2, 0, boy);
    function duvar(p) { if (p.x < -W) { p.x = -W; p.u = Math.abs(p.u); } else if (p.x > W) { p.x = W; p.u = -Math.abs(p.u); } if (p.y < YR) { p.y = YR; p.v = Math.abs(p.v); } else if (p.y > boy - YR) { p.y = boy - YR; p.v = -Math.abs(p.v); } }
    K.adim = function (dt) { adimla(dt, function (h) { K.T = yaklas(K.T, K.isi, h, .6); K.gaz.T = K.T; K.gaz.adim(h, duvar); }, 120); }; return K;
  }
  A.sahne('sicak', function (kok) {
    var svg = resim(kok), V, L = [0, 1].map(function (i) { return { K: Kapali(13, 1.9, .84, 21 + i * 8, .05), k: 3, hedef: 3 }; }), t = 0, elle = false;
    function ciz() { L.forEach(function (q) { q.sil.ciz(q.K); q.ocak.ciz(q.k, t); q.kiz.ciz(); }); }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 350], [480, 400]); var s = V.dik ? 109 : 240, y = V.dik ? 160 : 216, w = V.dik ? 4 : 5; L.forEach(function (q, i) {
          var x = V.dik ? [120, 360][i] : [340, 900][i]; q.sil = Silindir(svg, x, y, s, { en: 1.9, k: w, kapak: .84, r: .05, ayak: V.dik ? 48 : 64 }); q.ocak = Ocak(svg, x, y + (V.dik ? 46 : 61), 1.9 * s * .8, V.dik ? 36 : 52, V.dik ? 3 : 4);
          q.kg = el('g', {}, svg); q.kiz = slaytKizak(svg, q.kg, x - .95 * s, x + .95 * s, y + (V.dik ? 84 : 104), V.dik, i ? 'Sağ kutunun sıcaklığı' : 'Sol kutunun sıcaklığı', function () { return q.hedef; }, function (v) { q.hedef = v; });
        }); ciz();
      },
      git: function (k, canli) { elle = k > 1; L.forEach(function (q, i) { if (k < 2 || !canli) q.hedef = k ? [0, 10][i] : 3; if (!canli) { q.k = q.hedef; q.K.isi = q.K.T = isi(q.k); } q.kg.style.display = elle ? '' : 'none'; }); ciz(); },
      kare: function (dt) { t += dt; L.forEach(function (q) { q.k = elle ? yaklas(q.hedef, q.k, dt, .08) : q.k + A.sinir(q.hedef - q.k, -dt * 4.5, dt * 4.5); q.K.isi = isi(q.k); q.K.adim(dt); }); ciz(); }
    };
  });

  /* ---- 5. Katı, sıvı, gaz: aynı tanecikler ısıtılır, soğutulur. Diziliş, erime, buharlaşma ve donma taneciklerin birbirini çekmesinden çıkar ---- */
  A.sahne('hal', function (kok) {
    var svg = resim(kok), V, Q, Y, k = 2, hedef = 2, sari = 25, m1, m2, ocak, kiz, kg, t = 0, elle = false, akis = -1;
    function kur() { Y = HalKabi(); k = hedef = 2; akis = -1; }
    function ciz() { var d = '', r = +(Q.b * .49).toFixed(1), i, q; for (i = 0; i < HN; i++) { q = top(Q.x + (Y.X[i] - HW / 2) * Q.b, Q.y - Y.Y[i] * Q.b, r); if (i === sari) ver(m2, { d: q }); else d += q; } ver(m1, { d: d }); ocak.ciz(k, t); kiz.ciz(); }
    kur();
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 350], [480, 400]); Q = V.dik ? { x: 240, y: 266, b: 23.4 } : { x: 540, y: 268, b: 24.4 }; var w = HW / 2 * Q.b, h = HH * Q.b, k2 = V.dik ? 5 : 6; el('rect', { x: Q.x - w, y: Q.y - h, width: 2 * w, height: h, fill: '#fff' }, svg);
        m1 = toplar(svg, R.mavi, V.dik ? 2 : 2.6); m2 = toplar(svg, R.sari, V.dik ? 2 : 2.6); A.cizgi(svg, 'M' + (Q.x - w - k2 / 2) + ' ' + (Q.y - h - 6) + 'V' + (Q.y + k2 / 2) + 'H' + (Q.x + w + k2 / 2) + 'V' + (Q.y - h - 6), k2); A.cizgi(svg, 'M' + (Q.x - w - 16) + ' ' + (Q.y - h - 8) + 'H' + (Q.x + w + 16), k2 + 3);
        var ya = Q.y + (V.dik ? 56 : 72); A.cizgi(svg, 'M' + (Q.x - w + 6) + ' ' + Q.y + 'V' + ya + 'M' + (Q.x + w - 6) + ' ' + Q.y + 'V' + ya, k2 * 1.2); A.cizgi(svg, 'M' + (Q.x - w - 24) + ' ' + ya + 'H' + (Q.x + w + 24), k2); ocak = Ocak(svg, Q.x, ya - 3, 2 * w * .8, V.dik ? 42 : 56, V.dik ? 3 : 4); kg = el('g', {}, svg); kiz = slaytKizak(svg, kg, V.dik ? 60 : 845, V.dik ? 420 : 1130, V.dik ? 366 : 300, V.dik, 'Kabın sıcaklığı', function () { return hedef; }, function (v) { hedef = v; akis = -1; }); ciz();
      },
      git: function (p, canli) { if (!p || !canli) kur(); if (p === 1) { if (canli) akis = 0; else { hedef = k = 10; for (var i = 0; i < 90; i++) { Y.sicak(halT(2 + Math.min(8, i * .12))); Y.adim(.4); } } } if (p > 1 && !canli) { hedef = k = 5.4; for (i = 0; i < 90; i++) { Y.sicak(halT(5.4)); Y.adim(.4); } } elle = p > 1; if (elle) akis = -1; kg.style.display = elle ? '' : 'none'; ciz(); },
      kare: function (dt) { t += dt; if (akis >= 0) { akis += dt; hedef = akis < .9 ? 2 + akis / .9 * 3.8 : akis < 5.2 ? 5.8 : Math.min(10, 5.8 + (akis - 5.2) * 2.1); } k = yaklas(hedef, k, dt, .1); Y.sicak(yaklas(halT(k), Y.T, dt, .3)); Y.adim(dt * 5.6); ciz(); }
    };
  });

  /* ---- 6. Pistonu havada tutan vuruşlar ---- */
  A.sahne('vurus', function (kok) {
    var svg = resim(kok), V, Q, K, sil, ocak, tas, t = 0, k = 3, hedef = 3, gor = 0, gorH = 0, bekle = false; K = Kutu({ tohum: 17 }); K.yuk = HAVA + PIST + TASY * 1.4; K.gaz.serp(18, -KEN / 2, KEN / 2, 0, .42); K.otur(); A.tanecik.vurus = K;
    function ciz() { sil.ciz(K); sil.tane.style.opacity = gor; ocak.ciz(k, t); ver(tas, { transform: 'translate(' + Q.x + ' ' + (Q.y - (K.h + .07) * Q.s - Q.k * .3).toFixed(2) + ')' }); }
    return {
      boy: function () { V = A.tuval(svg, [1240, 350], [480, 400]); Q = V.dik ? { x: 240, y: 318, s: 212, k: 5 } : { x: 620, y: 282, s: 226, k: 6 }; sil = Silindir(svg, Q.x, Q.y, Q.s, { en: KEN, k: Q.k, ayak: 62 }); tas = tasCiz(svg, Q.s * .36, Q.s * .25, Q.k * .85); ocak = Ocak(svg, Q.x, Q.y + 59, KEN * Q.s * .8, 50, 4); ciz(); },
      /* 2. parça: piston kilitli ısınır, vuruşlar hem çoğalır hem sertleşir. 3. parça: kilit açılır, piston yükselir, söz ondan sonra gelir */
      git: function (p, canli) {
        gorH = p ? 1 : 0; hedef = p > 1 ? 8.6 : 3; bekle = false; if (!canli) { gor = gorH; k = hedef; K.kilit = null; K.isi = 1; K.otur(); if (p === 2) K.kilit = K.h; K.isi = isi(k); K.otur(); }
        else { K.kilit = p === 2 ? K.h : null; if (p === 3) { bekle = true; A.beklet(); } } ciz();
      },
      kare: function (dt) { t += dt; gor += A.sinir(gorH - gor, -dt * 2, dt * 2); k += A.sinir(hedef - k, -dt * 3.6, dt * 3.6); K.isi = isi(k); K.adim(dt); if (bekle && k === hedef && K.T > K.isi * .985 && Math.abs(K.h - denge(18, K.T, K.yuk)) < .02) { bekle = false; A.goster(); } ciz(); }
    };
  });

  /* ---- 7. Aynı balon kıyıda ve dağda: yukarı çıktıkça dışarıdaki tanecikler azalır, balon büyür (üç boyutlu gerçek oran kadar) ---- */
  var DAGP = .55;                                                // yaklaşık 5000 metrede havanın basıncı, kıyıdakine göre
  A.sahne('dag', function (kok) {
    var svg = resim(kok), V, L = [], NI = 9, ND, t = 0, R0, cikis = null;
    function Balon(i, w, h) {
      var q = { p: 1, r: R0, v: 0, ic: Gaz(YR * .92, 31 + i), dis: Gaz(YR * .92, 47 + i), vur: [], w: w, h: h, u: 0 }, r = YR * .92; q.ic.serp(NI, -R0, R0, -R0, R0, null, function (x, y) { return Math.hypot(x, y) < R0 - 2 * r; }); q.dis.serp(ND, -w / 2, w / 2, -h / 2, h / 2, null, function (x, y) { return Math.hypot(x, y) > R0 + 2.2 * r; });
      function icD(a, h2) { var d = Math.hypot(a.x, a.y), b = q.r - r - .036; if (d > b) { var x = a.x / d, y = a.y / d, c = a.u * x + a.v * y; a.x = x * b; a.y = y * b; if (c > q.v) { if (h2 && c > .25) q.vur.push({ x: x, y: y, t: 0, s: -1 }); c = 2 * (c - q.v); a.u -= c * x; a.v -= c * y; } } }
      function disD(a, h2) {
        var d = Math.hypot(a.x, a.y) || 1e-6, b = q.r + r + .036; if (d < b) { var x = a.x / d, y = a.y / d, c = a.u * x + a.v * y; a.x = x * b; a.y = y * b; if (c < q.v) { if (h2 && c < -.25) q.vur.push({ x: x, y: y, t: 0, s: 1 }); c = 2 * (c - q.v); a.u -= c * x; a.v -= c * y; } }
        if (a.git) return; b = w / 2 - r; if (a.x < -b) { a.x = -b; a.u = Math.abs(a.u); } else if (a.x > b) { a.x = b; a.u = -Math.abs(a.u); } b = h / 2 - r; if (a.y < -b) { a.y = -b; a.v = Math.abs(a.v); } else if (a.y > b) { a.y = b; a.v = -Math.abs(a.v); }
      }
      q.adim = function (dt) {
        adimla(dt, function (h3) { var y = R0 * Math.pow(q.p, -1 / 3); q.v += ((y - q.r) * 60 - q.v * 11) * h3; q.r += q.v * h3; q.ic.adim(h3, icD); q.dis.adim(h3, disD); }, 120);
        /* hava seyreldikçe fazla tanecikler kenardan çıkıp gider */
        var P = q.dis.p, kal = P.filter(function (a) { return !a.git; }), fazla = kal.length - Math.round(ND * q.p); for (var j = 0; j < kal.length && fazla > 0; j++) { var a = kal[j]; if (Math.abs(a.x) > w / 2 - .12 || Math.abs(a.y) > h / 2 - .12) { a.git = 1; var m = Math.hypot(a.x, a.y), s = Math.max(.7, Math.hypot(a.u, a.v)); a.u = a.x / m * s; a.v = a.y / m * s; fazla--; } }
        q.dis.p = P.filter(function (a) { return !a.git || (Math.abs(a.x) < w / 2 + r && Math.abs(a.y) < h / 2 + r); }); q.vur = q.vur.filter(function (a) { return (a.t += dt) < .22; });
      };
      return q;
    }
    function ciz(q) {
      var s = q.s, r = +(YR * .92 * s).toFixed(1), d = '', X = q.x, Y = q.y; q.ic.p.concat(q.dis.p).forEach(function (a) { d += top(X + a.x * s, Y - a.y * s, r); }); ver(q.tane, { d: d }); [q.kenar, q.zar].forEach(function (c) { ver(c, { r: (q.r * s).toFixed(2) }); }); ver(q.dugum, { transform: 'translate(' + X + ' ' + (Y + q.r * s).toFixed(1) + ')' });
      d = ''; q.vur.forEach(function (a) { var u = 1 - a.t / .22, b = q.r + a.s * .05, n = .05 * u; [-1, 1].forEach(function (z) { var x = X + (a.x * b - a.y * z * .03) * s, y = Y - (a.y * b + a.x * z * .03) * s; d += 'M' + x.toFixed(1) + ' ' + y.toFixed(1) + 'l' + ((a.x * a.s * .7 - a.y * z) * n * s).toFixed(1) + ' ' + (-(a.y * a.s * .7 + a.x * z) * n * s).toFixed(1); }); }); ver(q.cz, { d: d });
      if (q.dag) { var e = A.yumusak(q.u); ver(q.dag, { transform: 'translate(0 ' + ((1 - e) * -q.H * 1.5).toFixed(1) + ')', opacity: A.sinir(q.u * 3.2, 0, 1).toFixed(2) }); ver(q.kiyi, { transform: 'translate(0 ' + (e * q.H * 1.4).toFixed(1) + ')' }); ver(q.bulut, { transform: 'translate(0 ' + (-q.H * 1.1 + e * q.H * 2.6).toFixed(1) + ')' }); }
    }
    A.tanecik.dagdaki = function () { return { u: L[1].u, r: L[1].r / R0, dis: L[1].dis.p.length / ND, ic: L[1].ic.p.length }; };
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 400], [480, 420]); L = []; var W = V.dik ? 480 : 610, H = V.dik ? 200 : 396, s = V.dik ? 148 : 268; R0 = .4; ND = Math.round(NI / (PI * R0 * R0) * (W * H / s / s - PI * R0 * R0));
        [0, 1].forEach(function (i) {
          var x0 = V.dik ? 0 : i * 630, y0 = V.dik ? i * 218 : 2, q = Balon(i, W / s, H / s), kes = 'dg' + i; q.s = s; q.H = H; q.x = x0 + W / 2; q.y = y0 + H * .48; el('rect', { x: x0, y: y0, width: W, height: H, rx: 14 }, el('clipPath', { id: kes }, svg)); var ic = el('g', { 'clip-path': 'url(#' + kes + ')' }, svg); el('rect', { x: x0, y: y0, width: W, height: H, fill: '#F7FBFF' }, ic);
          var b = V.dik ? .5 : 1, y1 = y0 + H, cx = x0 + W * .5; var dg = el('g', {}, ic), kr = '#E3E9F2', ck = '#C3CEE0', tp = y1 - 196 * b; if (i) {
            el('path', { d: 'M' + (cx + 10 * b) + ' ' + (tp + 60 * b) + 'L' + (cx + 220 * b) + ' ' + tp + 'L' + (cx + 1200 * b) + ' ' + (tp + H * 2.6) + 'H' + (cx - 1500 * b) + 'Z', fill: kr, stroke: ck, 'stroke-width': 4 }, dg); el('path', { d: 'M' + (cx + 10 * b) + ' ' + (tp + 60 * b) + 'L' + (cx + 220 * b) + ' ' + tp + 'L' + (cx + 332 * b) + ' ' + (tp + 109 * b) + 'l' + -50 * b + ' ' + -14 * b + ' ' + -44 * b + ' ' + 34 * b + ' ' + -60 * b + ' ' + -30 * b + ' ' + -62 * b + ' ' + 40 * b + ' ' + -50 * b + ' ' + -26 * b + ' ' + -96 * b + ' ' + 24 * b + 'Z', fill: '#fff', stroke: ck, 'stroke-width': 4, 'stroke-linejoin': 'round' }, dg); q.dag = dg;
            q.bulut = el('g', {}, ic); [[.2, .1, 34], [.82, .5, 28]].forEach(function (c) { el('path', { d: bulutD(x0 + W * c[0], y0 + H * c[1], c[2] * b), fill: '#fff', stroke: ck, 'stroke-width': 4 }, q.bulut); });
          }
          var ky = el('g', {}, ic), dn = y1 - 58 * b; q.kiyi = i ? ky : null; el('rect', { x: x0, y: dn, width: W, height: H, fill: '#BFDDF3' }, ky); A.cizgi(ky, 'M' + x0 + ' ' + dn + 'H' + (x0 + W), 3, '#8FBDE3'); el('path', { d: 'M' + x0 + ' ' + (y1 - 26 * b) + 'Q' + (x0 + W * .3) + ' ' + (y1 - 44 * b) + ' ' + (x0 + W * .62) + ' ' + (y1 - 18 * b) + 'T' + (x0 + W) + ' ' + (y1 - 8 * b) + 'V' + (y1 + 10) + 'H' + x0 + 'Z', fill: R.kum }, ky);
          q.kenar = el('circle', { cx: q.x, cy: q.y, fill: '#fff', stroke: R.ink, 'stroke-width': V.dik ? 11 : 17 }, ic); q.zar = el('circle', { cx: q.x, cy: q.y, fill: 'none', stroke: BALON, 'stroke-width': V.dik ? 5.5 : 9 }, ic); q.dugum = el('g', {}, ic); A.sekil(q.dugum, 'M0-1L-9 13H9Z', BALON, 3.6); A.cizgi(q.dugum, V.dik ? 'M0 13q5 10 0 22' : 'M0 13q9 18 0 34t2 34', 3.4); q.tane = toplar(ic, R.mavi, V.dik ? 1.6 : 2.6); q.cz = el('path', { fill: 'none', stroke: R.ink, 'stroke-width': V.dik ? 2 : 3, 'stroke-linecap': 'round' }, ic);
          var ad = i ? 'Dağa çıkan' : 'Kıyıda kalan', yb = V.dik ? 20 : 30, yg = ad.length * yb * .56 + yb; el('rect', { x: x0 + 12, y: y0 + 12, width: yg, height: yb * 1.6, rx: 8, fill: '#fff', stroke: ck, 'stroke-width': 3 }, ic); A.yazi(ic, x0 + 12 + yg / 2, y0 + 12 + yb * 1.15, ad, { b: yb, k: 700 }); L.push(q);
        }); L.forEach(ciz);
      },
      git: function (k, canli) { var q = L[1]; if (!q) return; if (cikis && (!canli || k < 2)) { A.birak(cikis); cikis = null; } if (canli && k === 1) cikis = A.yuru(4.6, function (u) { q.u = u; q.p = 1 - (1 - DAGP) * A.yumusak(u); }); else if (!canli) { q.u = k ? 1 : 0; q.p = k ? DAGP : 1; if (!k) { q.r = R0; q.v = 0; q.dis.p.forEach(function (a) { a.git = 0; }); q.dis.serp(ND - q.dis.p.length, -q.w / 2, q.w / 2, -q.h / 2, q.h / 2, null, function (x, y) { return Math.hypot(x, y) > R0 + .08; }); } else for (var i = 0; i < 90; i++) q.adim(1 / 20); L.forEach(ciz); } },
      kare: function (dt) { t += dt; L.forEach(function (q) { q.adim(dt); ciz(q); }); }
    };
  });

  /* ---- 8 ve 10. Kendi kutunu kur. Kutunun boyu 1 birimdir, her ekranda aynı hesap; yalnız ölçek değişir.
     Pompada ve kutuda toplam TOPLAM tanecik vardır: pompadan giren kutuya geçer, kaybolan yoktur ---- */
  var TOPLAM = 34, ENAZ = 10, YUVA = [-.38, .38, -.75, .75], PB = .64, PU = .06, PH = .5, AGIZ = .115;
  A.deneme({
    ad: 'Pistonlu kutu, pompa, taşlar ve ocak', bas: null,
    sorular: ['Kendi kutunu kur. Kurcala, bak ne oluyor.', 'Piston çizgiye gelsin. Kaç yol bulursun?', 'Isıt ama piston yükselmesin. Olur mu?', 'Tanecik ekle ama piston yükselmesin. Olur mu?', 'Arkadaşına kutu kur: Isıtınca nereye çıkar?'],
    kur: { isi: 3, t: [1, 0, 0, 0], n: 18, tur: 0, dag: 0, kl: 0, h: .5, cizgi: .7 },
    kod: [['isi', 0, 10, .5], ['t', 0, 1, 1, 4], ['n', ENAZ, TOPLAM, 1], ['tur', 0, 2, 1], ['dag', 0, 1, 1], ['kl', 0, 1, 1], ['h', .16, 1, .01], ['cizgi', .2, 1, .01]],
    ayar: [{ ad: 'Tanecikler', k: 'tur', sec: ['hafif', 'ağır', 'karışık'] }, { ad: 'Yer', k: 'dag', sec: ['kıyı', 'dağ'] }, { ad: 'Pistonu kilitle', k: 'kl' }],
    kipirda: function (T) { return function (k) { T.sahne.kip = k * 5; }; },
    sahne: function (T, o) {
      var D = T.D, G, svg, kat = {}, S = T.sahne = { kip: 0 }, t = 0, K, P, yol = [], vana = 0, hava = null, HS = 0, HN, HX, HY, bek = 0, pv = 0, pl = 0, yer = 0, ko = 3, tas = [], pay = 0;
      function X(u) { return G.xc + u * G.s; } function Y(u) { return G.y - u * G.s; } function kutle(i) { return D.tur === 1 || (D.tur === 2 && i % 2) ? 4 : 1; }
      /* pompa: sağ ucu kutuya bağlı yatık silindir; kolu soldan itilir. pl: içindeki boyu */
      var PX = -KEN / 2 - .15; function pBoy(n) { return .03 + (TOPLAM - n) / (TOPLAM - ENAZ) * (PB - .03); }
      function pDuvar(p) { var l = PX - pl + YR, r = PX - YR, a = PU + YR, b = PU + PH - YR; if (l > r) l = r = (l + r) / 2; if (p.x < l) { p.x = l; if (p.u < pv) p.u = 2 * pv - p.u; } if (p.x > r) { p.x = r; p.u = -Math.abs(p.u); } if (p.y < a) { p.y = a; p.v = Math.abs(p.v); } else if (p.y > b) { p.y = b; p.v = -Math.abs(p.v); } }
      function pEnAz() { return P.p.length * PI * YR * YR / (.6 * PH) + (P.p.length ? .06 : 0); }
      function yuk() { var y = PIST; tas.forEach(function (q) { if (q.ust && q.k >= 1) y += TASY; }); return y + HAVA * (1 - (1 - DAGP) * yer); }
      function sira() { var i = 0; K.gaz.p.concat(yol.map(function (q) { return q.p; }), P.p).forEach(function (p) { p.m = kutle(i++); }); }
      /* bir taneciği pompadan kutuya (y = 1) ya da kutudan pompaya (y = -1) yola çıkarır */
      function gonder(y) {
        var L = y > 0 ? P.p : K.gaz.p, ax = y > 0 ? PX : -KEN / 2, en = 9, s = -1; L.forEach(function (p, i) { var d = Math.hypot(p.x - ax, p.y - AGIZ); if (d < en) { en = d; s = i; } }); if (s < 0) return; var p = L.splice(s, 1)[0], b = y > 0 ? -KEN / 2 + YR : PX - YR, N = [[p.x, p.y], [ax, AGIZ], [b, AGIZ]], u = Math.hypot(N[1][0] - p.x, N[1][1] - p.y); yol.push({ p: p, y: y, N: N, a: u, b: Math.abs(b - ax), t: 0 });
      }
      function akis(dt) {
        var iste = D.n - K.gaz.p.length - yol.reduce(function (a, q) { return a + (q.y > 0 ? 1 : 0); }, 0); bek -= dt; if (iste && bek <= 0) { gonder(iste > 0 ? 1 : -1); bek = .045; }
        yol = yol.filter(function (q) { q.t += dt * 1.9; var u = q.t, p = q.p, N = q.N; if (u < q.a) { u /= q.a; p.x = N[0][0] + (N[1][0] - N[0][0]) * u; p.y = N[0][1] + (N[1][1] - N[0][1]) * u; } else { u = Math.min(1, (u - q.a) / q.b); p.x = N[1][0] + (N[2][0] - N[1][0]) * u; p.y = AGIZ; if (u >= 1) { var v = Math.sqrt(2 * V2 * K.T / p.m); p.u = q.y * v * .95; p.v = v * .3 * (P.p.length % 2 ? 1 : -1); (q.y > 0 ? K.gaz : P).p.push(p); return false; } } return true; });
      }
      /* dışarıdaki hava: soluk tanecikler. Dağda seyrelir, pistona yukarıdan vuran azalır. Yalnız gösterir: pistonun yükü hesapta zaten var, sayıları az tutuldu */
      function hDuvar(p) {
        var r = YR, C = KEN / 2, L = PX - PB - .06 - r, U = PU + PH + .04 + r, y0 = -(G.yt - G.y) / G.s + r;
        if (p.y < y0) { p.y = y0; p.v = Math.abs(p.v); } if (!p.git) { if (p.x < -HX) { p.x = -HX; p.u = Math.abs(p.u); } else if (p.x > HX) { p.x = HX; p.u = -Math.abs(p.u); } if (p.y > HY) { p.y = HY; p.v = -Math.abs(p.v); } }
        if (Math.abs(p.x) < C) { if (p.y < 1.09 && Math.abs(p.x) > C - r) { p.u = p.x > 0 ? -Math.abs(p.u) : Math.abs(p.u); p.x = p.x > 0 ? C - r : r - C; } y0 = K.h + .07 + r; if (p.y < y0) { p.y = y0; p.v = Math.abs(p.v - K.v) + K.v; } }
        else { if (p.y < 1.09 && Math.abs(p.x) < C + r + .02) { p.u = p.x > 0 ? Math.abs(p.u) : -Math.abs(p.u); p.x = (p.x > 0 ? 1 : -1) * (C + r + .02); } if (p.x > L && p.x < 0 && p.y < U) { if (U - p.y < p.x - L) { p.y = U; p.v = Math.abs(p.v); } else { p.x = L; p.u = -Math.abs(p.u); } } }
      }
      function havaKur() { HX = G.en / 2 / G.s + .1; HY = G.y / G.s - YR - .01; HN = Math.round(4 * (2 * HX * HY - KEN * .6 - PB * .7)); hava = Gaz(YR, 53); hava.serp(Math.round(HN * (1 - (1 - DAGP) * yer)), -HX, HX, 0, HY, null, function (x, y) { return Math.abs(x) < KEN / 2 ? y > K.h + .15 && Math.abs(x) < KEN / 2 - .06 : Math.abs(x) > KEN / 2 + .08 && (x > 0 || x < PX - PB - .12 || y > PU + PH + .1); }); }
      function havaAdim(dt) {
        adimla(dt, function (h) { hava.adim(h, hDuvar); }, 120); var P = hava.p, kal = P.filter(function (a) { return !a.git; }), f = kal.length - Math.round(HN * (1 - (1 - DAGP) * yer)), i, a, y;
        for (i = 0; i < kal.length && f > 0; i++) { a = kal[i]; if (Math.abs(a.x) > HX - .2 || a.y > HY - .2) { a.git = 1; y = a.y > HY - .2; if (y) a.v = Math.max(.8, Math.abs(a.v)); else a.u = (a.x > 0 ? 1 : -1) * Math.max(.8, Math.abs(a.u)); f--; } }
        if (f < 0 && (HS -= dt) <= 0) { HS = .06; i = (P.length * 7 + kal.length * 3) % 11 / 11; a = hava.ekle((i * 2 - 1) * HX * .96, HY, 1); a.v = -Math.abs(a.v) - .2; }
        hava.p = P = hava.p.filter(function (a) { return !a.git || (Math.abs(a.x) < HX + .1 && a.y < HY + .1); }); return P;
      }
      function yeni() {
        ko = D.isi; yer = D.dag; D.t.forEach(function (v, i) { var q = tas[i] || (tas[i] = {}); q.ust = v; q.k = 1; q.x = q.y = q.fx = q.fy = 0; q.tut = false; }); K = Kutu({ tohum: 13 }); K.isi = isi(ko); K.yuk = yuk(); K.kilit = D.kl ? D.h : null; K.gaz.T = K.isi;
        P = Gaz(YR, 29); yol = []; pl = pBoy(D.n); var h = D.kl ? Math.max(D.h, enAz(D.n)) : denge(D.n, K.isi, K.yuk); K.gaz.serp(D.n, -KEN / 2, KEN / 2, 0, h, kutle); K.otur(); P.serp(TOPLAM - D.n, PX - pl, PX, PU, PU + PH, function (i) { return kutle(D.n + i); });
      }
      S.degis = function (k) {
        if (k === '') { yeni(); if (G && G.en) koyTas(); } else if (k === 'tur') sira(); else if (k === 'kl') { if (D.kl) T.koy('h', K.h); K.kilit = D.kl ? D.h : null; }
      };
      S.denetle = function (Y2) { return Y2.n >= ENAZ && Y2.n <= TOPLAM; };
      function evi(i) { return { x: X(KEN / 2) + G.tb + (i + .5) * G.ta, y: G.yt }; }                       // taşın yerdeki yeri
      function ustu(i) { return { x: X(YUVA[i]), y: Y(K.h + .07) - G.kk * .4 }; }
      function koyTas() { tas.forEach(function (q, i) { var p = q.ust ? ustu(i) : evi(i); q.x = p.x; q.y = p.y; }); }
      function tasGec(i, ust) { var q = tas[i]; D.t[i] = q.ust = ust; q.fx = q.x; q.fy = q.y; q.k = 0; T.degisti('t'); }
      S.boy = function (g, s) {
        G = g; svg = s; kat = {}; G.kk = G.kalin * .9; G.band = 2 * G.r + (G.ince ? 9 : 16); G.s = Math.min((G.h - G.band - (G.ince ? 5 : 12)) / 1.50, G.en / 5.2); G.xc = G.en / 2; G.yt = G.h - G.band; G.al = G.s * .17; G.y = G.yt - G.al - G.kk - G.s * .02;
        var kal = G.kk, z = G.s, i; G.tb = z * .13 + G.r * .5; G.ta = Math.min(z * .5, (G.en / 2 - KEN / 2 * z - G.tb - 8) / 4); G.tw = Math.min(z * .3, G.ta - 5); G.th = G.tw * .68; G.t0 = z / 260;
        /* arkada kıyı ya da dağ; hava değişince biri iner, öteki çıkar */
        kat.kiyi = el('g', {}, svg); var hu = G.yt - z * .3; el('rect', { x: 0, y: hu, width: G.en, height: z * .3, fill: '#D3E8F8' }, kat.kiyi); A.cizgi(kat.kiyi, 'M0 ' + hu + 'H' + G.en, G.ince ? 2 : 3, '#A9CDEB'); el('path', { d: 'M0 ' + (G.yt - z * .1) + 'Q' + G.en * .25 + ' ' + (G.yt - z * .16) + ' ' + G.en * .5 + ' ' + (G.yt - z * .1) + 'T' + G.en + ' ' + (G.yt - z * .11) + 'V' + G.yt + 'H0Z', fill: R.kum }, kat.kiyi);
        kat.dag = el('g', {}, svg); [[.09, .62, .75], [.33, .4, .6], [.72, .46, .62], [.93, .7, .8]].forEach(function (d) { var x = G.en * d[0], h = z * d[1], w = z * d[2] * 1.15, y = G.yt; el('path', { d: 'M' + (x - w) + ' ' + y + 'L' + x + ' ' + (y - h) + 'L' + (x + w) + ' ' + y + 'Z', fill: '#E3E9F2', stroke: '#C3CEE0', 'stroke-width': G.ince ? 2 : 3, 'stroke-linejoin': 'round' }, kat.dag); el('path', { d: 'M' + (x - w * .32) + ' ' + (y - h * .68) + 'L' + x + ' ' + (y - h) + 'L' + (x + w * .32) + ' ' + (y - h * .68) + 'L' + (x + w * .14) + ' ' + (y - h * .74) + 'L' + x + ' ' + (y - h * .6) + 'L' + (x - w * .15) + ' ' + (y - h * .74) + 'Z', fill: '#fff', stroke: '#C3CEE0', 'stroke-width': G.ince ? 2 : 3, 'stroke-linejoin': 'round' }, kat.dag); });
        el('rect', { x: 0, y: G.yt, width: G.en, height: G.band + 4, fill: R.zemin }, svg); A.cizgi(svg, 'M0 ' + G.yt + 'H' + G.en, kal);
        kat.dis = el('path', { fill: '#C6D9F1', stroke: '#86A6D3', 'stroke-width': Math.max(1.2, kal * .36), d: '' }, svg);
        /* pompa */
        var py = Y(PU + PH), ph = PH * z, px = X(PX - PB); [-.52, -.12].forEach(function (u) { A.cizgi(svg, 'M' + X(PX + u) + ' ' + Y(PU) + 'V' + G.yt, kal * 1.5); }); el('rect', { x: X(PX) - kal, y: Y(AGIZ + .05), width: .15 * z + 2 * kal, height: .1 * z, fill: '#fff' }, svg); el('rect', { x: px, y: py, width: PB * z, height: ph, fill: '#fff' }, svg);
        kat.kol = el('g', {}, svg); A.cizgi(kat.kol, 'M' + -.05 * z + ' ' + Y(PU + PH / 2) + 'H' + -PB * z, kal * 2.6); A.cizgi(kat.kol, 'M' + -.05 * z + ' ' + Y(PU + PH / 2) + 'H' + -PB * z, kal * 1.1, '#B9C5DA'); el('rect', { x: -.045 * z, y: py + 1, width: .05 * z, height: ph - 2, rx: 2, fill: '#9BB5D9', stroke: R.ink, 'stroke-width': kal * .8 }, kat.kol);
        kat.pt = [toplar(svg, R.mavi, Math.max(1.3, kal * .42)), toplar(svg, MOR, Math.max(1.3, kal * .42))]; A.cizgi(svg, 'M' + px + ' ' + py + 'H' + X(PX) + 'V' + Y(AGIZ + .05) + 'M' + X(PX) + ' ' + Y(AGIZ - .05) + 'V' + (py + ph) + 'H' + px + 'M' + px + ' ' + (py - z * .03) + 'V' + (py + z * .06) + 'M' + px + ' ' + (py + ph + z * .02) + 'V' + (py + ph - z * .06), kal);
        kat.sil = Silindir(svg, G.xc, G.y, z, { en: KEN, k: kal, ayak: G.yt - G.y, yersiz: true }); el('rect', { x: X(-KEN / 2) - kal - 1, y: Y(AGIZ + .05) + kal / 2, width: kal + 3, height: .1 * z - kal, fill: '#fff' }, svg);
        A.cizgi(svg, 'M' + X(PX) + ' ' + Y(AGIZ + .05) + 'H' + (X(-KEN / 2) - kal / 2) + 'M' + X(PX) + ' ' + Y(AGIZ - .05) + 'H' + (X(-KEN / 2) - kal / 2), kal);
        /* borunun sürgüsü: yolda tanecik varken yukarıda, yoksa boruyu kapatır */
        var vx = X(PX + .075), vw = Math.max(4, z * .024), vk = kal * .75; el('rect', { x: vx - z * .038, y: Y(AGIZ + .05 + .125), width: z * .076, height: z * .125, rx: z * .014, fill: '#fff', stroke: R.ink, 'stroke-width': vk }, svg); kat.vana = el('rect', { x: vx - vw / 2, y: Y(AGIZ + .05), width: vw, height: z * .1, fill: '#9BB5D9', stroke: R.ink, 'stroke-width': vk * .8 }, svg);
        kat.gec = [toplar(svg, R.mavi, Math.max(1.3, kal * .42)), toplar(svg, MOR, Math.max(1.3, kal * .42))];
        kat.ocak = Ocak(svg, G.xc, G.yt - kal / 2, KEN * z * .8, G.al * .94, Math.max(2, kal * .7));
        /* çizgi: pistonun ortasının geleceği yer */
        kat.ust = el('path', { fill: '#C6D9F1', stroke: '#86A6D3', 'stroke-width': Math.max(1.2, kal * .36), d: '' }, kat.sil.arka); kat.cizgi = el('g', {}, kat.sil.arka); var cx = KEN / 2 * z + kal; A.cizgi(kat.cizgi, 'M' + -cx + ' 0H' + (cx + z * .06), Math.max(2.5, kal * .75)).setAttribute('stroke-dasharray', '1 ' + Math.max(7, kal * 2.2)); if (T.kilitli('cizgi')) A.sekil(kat.cizgi, 'M' + (cx + z * .06) + ' 0l' + z * .15 + ' ' + -z * .08 + 'v' + z * .16 + 'Z', '#fff', kal * .8); else kat.ct = T.tutamak(svg, { yon: 'dikey', ad: 'Çizgi', cek: function (x, y) { T.koy('cizgi', (G.y - y) / G.s - .035); T.degisti('cizgi'); }, tus: function (d) { T.koy('cizgi', D.cizgi + d * .05); T.degisti('cizgi'); } });
        /* taşlar: dokununca ya da sürükleyince pistona konur, pistondan alınır */
        var kt = T.kilitli('t'); kat.tas = tas.map(function (q, i) { var g = tasCiz(svg, G.tw, G.th, kal * .85), b; if (kt) { if (!q.ust) g.style.display = 'none'; return g; } var bw = Math.max(G.tw + 8, Math.min(G.ta, 52)), bh = Math.max(G.th + 14, 46); el('rect', { x: -bw / 2, y: -bh + 5, width: bw, height: bh, fill: 'transparent' }, g); b = { dx: 0, dy: 0 };
          T.tut(g, { ad: (i + 1) + '. taş', al: function (x, y) { q.tut = true; q.cekildi = true; b.dx = q.x - x; b.dy = q.y - y; if (!x && !y) b.dx = b.dy = 0; if (q.ust && x) { D.t[i] = q.ust = 0; q.k = 1; } }, cek: function (x, y) { q.x = x + b.dx; q.y = Math.min(G.yt, y + b.dy); }, koy: function () { if (!q.tut) return; q.tut = false; if (q.tusla) { q.tusla = false; return; } tasGec(i, Math.abs(q.x - G.xc) < (KEN / 2 + .12) * G.s ? 1 : 0); }, tus: function (d) { q.tut = false; tasGec(i, d > 0 ? 1 : 0); } });
          g.addEventListener('click', function () { if (q.cekildi) { q.cekildi = false; return; } tasGec(i, q.ust ? 0 : 1); }); g.addEventListener('pointerdown', function () { q.cekildi = false; }); return g; });
        /* tutamaklar: piston, pompa, ocak */
        kat.pis = T.tutamak(svg, { yon: 'dikey', ad: 'Piston', al: function (x, y) { pay = x || y ? (G.y - y) / G.s - K.h : 0; K.el = K.h; }, cek: function (x, y) { K.el = A.sinir((G.y - y) / G.s - pay, .1, 1); }, tus: function (d) { K.el = A.sinir((K.el === null ? K.h : K.el) + d * .08, .1, 1); }, koy: function () { if (D.kl) { T.koy('h', K.h); K.kilit = D.h; } K.el = null; } });
        kat.pom = T.tutamak(svg, { yon: 'yatay', ad: 'Pompa', al: function (x) { pay = x ? x - kolX() : 0; }, cek: function (x) { var b = (X(PX - PB) - (x - pay)) / G.s; T.koy('n', Math.round(TOPLAM - (b - .03) / (PB - .03) * (TOPLAM - ENAZ))); T.degisti('n'); }, tus: function (d) { T.koy('n', D.n + d * 2); T.degisti('n'); } });
        kat.kiz = kizak(svg, X(-KEN / 2) - 4, X(KEN / 2) + 4, G.yt + G.band / 2 + kal / 4, G.r * .82, Math.max(3, kal * .8)); kat.isi = T.tutamak(svg, { yon: 'yatay', ad: 'Ocak: buzdan aleve', cek: function (x) { T.koy('isi', kat.kiz.oku(x)); T.degisti('isi'); }, tus: function (d) { T.koy('isi', D.isi + d * .5); T.degisti('isi'); } });
        havaKur(); tas.forEach(function (q) { q.tut = q.cekildi = false; q.k = 1; }); koyTas();                         // ölçü değişirken elde olan taş yere iner
      };
      function kolX() { return X(PX - pl - PB); }
      S.hazir = function () { if (!K) yeni(); K.el = null; };
      S.ciz = function () {
        kat.sil.ciz(K); kat.ocak.ciz(ko, t); ver(kat.kol, { transform: 'translate(' + X(PX - pl).toFixed(2) + ' 0)' }); kat.pom.yer(kolX().toFixed(2), Y(PU + PH / 2)); kat.isi.yer(kat.kiz.yer(ko).toFixed(2), G.yt + G.band / 2 + G.kk / 4); kat.pis.yer(G.xc, (Y(K.h + .035) - G.r * .72).toFixed(2));
        var r = +(YR * G.s - G.kk * .16).toFixed(2), d = ['', '']; P.p.forEach(function (p) { d[p.m > 1 ? 1 : 0] += top(X(p.x), Y(p.y), r); }); kat.pt.forEach(function (e, i) { ver(e, { d: d[i] }); }); d = ['', '']; yol.forEach(function (q) { d[q.p.m > 1 ? 1 : 0] += top(X(q.p.x), Y(q.p.y), r); }); kat.gec.forEach(function (e, i) { ver(e, { d: d[i] }); });
        d = ['', '']; hava.p.forEach(function (p) { d[Math.abs(p.x) < KEN / 2 ? 1 : 0] += top(X(p.x), Y(p.y), r); }); ver(kat.dis, { d: d[0] + d[1] }); ver(kat.ust, { d: d[1] }); ver(kat.vana, { transform: 'translate(0 ' + (-vana * .1 * G.s).toFixed(2) + ')' });
        var cy = Y(D.cizgi + .035); ver(kat.cizgi, { transform: 'translate(' + G.xc + ' ' + cy + ')' }); if (kat.ct) kat.ct.yer(X(KEN / 2) + G.kk + G.s * .06 + G.r, cy);
        ver(kat.kiyi, { transform: 'translate(0 ' + (yer * G.s * .36).toFixed(1) + ')', opacity: 1 - yer }); ver(kat.dag, { transform: 'translate(0 ' + ((1 - yer) * G.s * .5).toFixed(1) + ')', opacity: yer });
        kat.tas.forEach(function (g, i) { var q = tas[i], y = q.y; ver(g, { transform: 'translate(' + q.x.toFixed(2) + ' ' + y.toFixed(2) + ')' }); });
      };
      S.kare = function (dt) {
        t += dt; ko = yaklas(Math.min(10, D.isi + S.kip), ko, dt, .07); yer += A.sinir(D.dag - yer, -dt * 1.1, dt * 1.1); K.isi = isi(ko); akis(dt); K.yuk = yaklas(yuk(), K.yuk, dt, .05); K.adim(dt); vana = yaklas(yol.length || D.n !== K.gaz.p.length ? 1 : 0, vana, dt, yol.length ? .03 : .09); havaAdim(dt);
        var hd = Math.max(pBoy(D.n), Math.min(pl, pEnAz())), e = pl; pl = yaklas(hd, pl, dt, .06); pl = Math.max(e - 1.6 * dt, Math.min(e + 1.6 * dt, pl)); pv = -(pl - e) / Math.max(dt, .001); P.T = 1; adimla(dt, function (h) { P.adim(h, pDuvar); });
        tas.forEach(function (q, i) { if (q.tut) return; var p = q.ust ? ustu(i) : evi(i), k; if (q.k < 1) { q.k = Math.min(1, q.k + dt / .42); k = A.yumusak(q.k); q.x = q.fx + (p.x - q.fx) * k; q.y = q.fy + (p.y - q.fy) * k - Math.sin(PI * k) * G.s * .22 * (q.ust ? 1.5 : 1); } else { q.x = p.x; q.y = p.y; } }); S.ciz();
      };
      S.yer = function () { return { h: K.h, v: K.v, T: K.T, n: K.gaz.p.length, yol: yol.length, pompa: P.p.length, yuk: K.yuk, denge: denge(K.gaz.p.length, K.T, K.yuk), p: K.gaz.p, itme: K.itme, tas: tas, pl: pl, vana: vana, boru: yol.map(function (q) { return q.p.x - PX - .075; }), dis: hava ? hava.p.filter(function (a) { return !a.git; }).length / HN : 0, hava: hava ? hava.p : [], taslar: tas.map(function (q, i) { var p = q.ust ? ustu(i) : evi(i); return Math.hypot(q.x - p.x, q.y - p.y); }) }; }; S.K = function () { return K; };
      yeni(); return S;
    }
  }, { gorev: { soru: 'Taşlara dokunmadan piston çizgiye nasıl çıkar?', kur: { isi: 3, t: [1, 1, 0, 0], n: 12, cizgi: .5 }, kilit: ['t', 'cizgi'] } });

  /* ---- 9. Kolonya: derinin üstünde ince bir sıvı. Hızlı tanecikler öteki taneciklerin çekiminden kurtulup uçar; kalanlar yavaştır, sıvı soğur. Sütun, uçan olmadan inmez ---- */
  A.sahne('kolonya', function (kok) {
    var svg = resim(kok), V, Q, K, Y, t = 0, kay = 0, kap, mer, m1, iz, civa, dam, kayma = null;
    function kur() { K = Kolonya(); K.bir = A.az; Y = K.Y; A.tanecik.kolonya = K; }
    kur();
    function ciz() {
      ver(kap, { transform: 'translate(' + (Q.x0 + (Q.x1 - Q.x0) * kay).toFixed(1) + ' ' + Q.y + ') scale(' + Q.s + ')' }); mer.g.style.opacity = A.sinir(kay * 5 - 4, 0, 1).toFixed(2); mer.g.style.display = kay > .8 ? '' : 'none'; var d = '', i, u; for (i = 0; i < 3; i++) { u = (t * .8 + i / 3) % 1; d += top(43, -88 + 26 * u * u + 1, 2.6 * Math.min(1, u * 5)); } ver(dam, { d: A.az ? top(43, -74, 2.6) : d }); if (kay <= .8) return;
      var e = '', b = Q.b, r = +(b * .485).toFixed(1); d = ''; for (i = 0; i < Y.n; i++) { if (Y.Y[i] > 13) continue; for (var a = -1; a < 2; a++) { var X = Y.X[i] + a * KW; if (X < -.6 || X > KW + .6) continue; var x = Q.lx + (X - 6) * b, y = Q.lt - Y.Y[i] * b; d += top(x, y, r); if (Y.kom[i] < 1 && Y.V[i] > 0 && Y.Y[i] > 3.4) { var L = Math.min(1.7, Math.hypot(Y.U[i], Y.V[i]) * .9), h = Math.hypot(Y.U[i], Y.V[i]) || 1; e += 'M' + (x - Y.U[i] / h * b * .75).toFixed(1) + ' ' + (y + Y.V[i] / h * b * .75).toFixed(1) + 'l' + (-Y.U[i] / h * b * L).toFixed(1) + ' ' + (Y.V[i] / h * b * L).toFixed(1); } } } ver(m1, { d: d }); ver(iz, { d: e });
      u = A.sinir((K.olcu - .35) / (KT - .35), .05, 1); ver(civa, { y: Q.cy - Q.ch * u, height: Q.ch * u + 8 });
    }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 420], [480, 420]); Q = V.dik ? { x0: 225, x1: 72, y: 396, s: 1.5, lx: 305, ly: 200, r: 138, th: 456 } : { x0: 590, x1: 270, y: 400, s: 2.55, lx: 760, ly: 208, r: 196, th: 1040 }; Q.b = Q.r / 5.9; Q.lt = Q.ly + Q.r * .62; Q.cy = Q.ly + Q.r * .52; Q.ch = Q.r * 1.16;
        A.cizgi(svg, 'M' + (V.dik ? 0 : 60) + ' ' + Q.y + 'H' + (V.dik ? 480 : 1180), 5); kap = el('g', {}, svg); kap.innerHTML = A.cocuk({ ust: '#7259B8', kal: [0, -51], om: [1, -82], el: [[36, -97], [43, -60]] });
        var s = el('g', { transform: 'translate(39 -97) rotate(150) scale(.8)' }, kap); A.sekil(s, 'M-8-8H8Q10-8 10-5V22Q10 25 7 25H-7Q-10 25-10 22V-5Q-10-8-8-8Z', '#F6E9A8', 2.6); A.sekil(s, 'M-4-8V-15H4V-8Z', '#fff', 2.4); el('rect', { x: -10, y: 4, width: 20, height: 11, fill: '#fff', stroke: R.ink, 'stroke-width': 1.8 }, s); dam = el('path', { fill: '#E9D26A', stroke: R.ink, 'stroke-width': 1.4 }, kap);
        var ex = Q.x1 + 43 * Q.s, ey = Q.y - 60 * Q.s; mer = buyutec(svg, svg, 'mercek9', ex, ey, V.dik ? 11 : 17, Q.lx, Q.ly, Q.r, '#fff'); el('rect', { x: Q.lx - Q.r, y: Q.lt, width: 2 * Q.r, height: Q.r, fill: '#E9B48C' }, mer.ic); A.cizgi(mer.ic, 'M' + (Q.lx - Q.r) + ' ' + Q.lt + 'H' + (Q.lx + Q.r), 5); iz = el('path', { fill: 'none', stroke: CAM, 'stroke-width': V.dik ? 3.5 : 5, 'stroke-linecap': 'round' }, mer.ic); m1 = toplar(mer.ic, R.mavi, V.dik ? 2 : 2.8);
        /* termometre: kalan sıvının ölçülen sıcaklığı */
        var w = V.dik ? 9 : 14, x = Q.th; el('rect', { x: x - w, y: Q.cy - Q.ch - w, width: 2 * w, height: Q.ch + 2 * w, rx: w, fill: '#fff', stroke: R.ink, 'stroke-width': 5 }, mer.g); civa = el('rect', { x: x - w * .42, width: w * .84, fill: R.kirmizi }, mer.g); el('circle', { cx: x, cy: Q.cy + w * 1.5, r: w * 1.75, fill: R.kirmizi, stroke: R.ink, 'stroke-width': 5 }, mer.g); ciz();
      },
      git: function (k, canli) { if (kayma && (!canli || !k)) { A.birak(kayma); kayma = null; } if (!k) { kay = 0; kur(); } if (k && !canli) { kay = 1; if (K.sure < 5) for (var i = 0; i < 200; i++) K.adim(.05); } if (k && canli && !kayma && kay < 1) kayma = A.yuru(.8, function (q) { kay = Math.max(kay, A.yumusak(q)); }); ciz(); },
      kare: function (dt) { t += dt; if (A.k && kay >= 1) K.adim(dt); else if (A.az) return; ciz(); }
    };
  });

  $('#phet').onclick = function () { A.ac({ baslik: 'PhET: Gazlara Giriş', phet: 'https://phet.colorado.edu/sims/html/gases-intro/latest/gases-intro_tr.html' }); };
  A.basla({ dosya: '__AD__', yol: ['Giriş', 'Kavramlar', 'Deney', 'Tartışma'] });
})();

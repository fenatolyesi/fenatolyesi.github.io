// başlık: Gözlük bulanıklığı nasıl düzeltir?
// araç
(function () {
  'use strict';
  var KAGIT = '#F3D2DB', INK = '#3B1730', TUT = '#FF7033', BEYAZ = '#FFFFFF', RAY = '#C98DA4', ISIK = '#F6C21C', AG = '#C9355F', CERCEVE = '#2B5F8F', MASA = '#C79AAE';
  var G = {}, sahne = 'gorus', topuz = null, kol = null, secki = null, lup = null;
  var px = function (x) { return G.x + x * G.u; }, py = function (y) { return G.y + y * G.u; };

  /* ---- Göz: tek mercek (kuvveti hep aynı), arkasında ağ tabaka. L0: ışınların buluştuğu yer. Uzunluk hatası göz için büyütüldü.
     Işınlar gözlük camında, sonra göz merceğinde kırılır; ağ tabakaya nokta yerine leke düşerse o kadar bulanık görülür. ---- */
  var L0 = 200, BEB = 44, UZAK = 122, YAKIN = 330, ACI = .72, PMAX = .0025;                 // BEB: göz bebeğinin yarısı, UZAK: gözlük camı ile göz arası, ACI: bir bakışta görülen resmin açı eni
  var ELA = { ad: 'ela', L: 246, yakin: false, iris: '#8D9A4A' }, DENIZ = { ad: 'deniz', L: 172, yakin: true, iris: '#7B4B2C' };
  function yol(h, L, P, yakin, x0) {                               // göz bebeğinin h (-1..1) yüksekliğinden geçen ışın; P: gözlük camının kuvveti
    var y2 = h * BEB, y1, m2, bas; if (yakin) { var t = y2 / (YAKIN - UZAK * (YAKIN - UZAK) * P); y1 = t * (YAKIN - UZAK); m2 = t - y1 * P - y2 * (1 / L0 + 1 / YAKIN); bas = [-YAKIN, 0]; } else { y1 = y2 / (1 - UZAK * P); m2 = -y1 * P - y2 / L0; bas = [x0, y1]; }
    return [bas, [-UZAK, y1], [0, y2], [L, y2 + m2 * L]];
  }
  function leke(L, P, yakin) { return Math.abs(yol(1, L, P, yakin, -300)[3][1]); }
  function bulan(k, P) { return leke(k.L, P, k.yakin) / k.L / ACI; }        // görülen resimdeki bulanıklık lekesinin yarıçapı (resmin enine oran)
  function uygun(k) { var a = -PMAX, b = PMAX, i, f = function (P) { return yol(1, k.L, P, k.yakin, -300)[3][1]; }; for (i = 0; i < 40; i++) { var m = (a + b) / 2; if (f(m) > 0) a = m; else b = m; } return (a + b) / 2; }       // en net gösteren cam

  /* ---- Duran görüntü saklanır: anahtar iki karede aynı kalınca sahne bir kez ayrı tuvale çizilir, sonra yalnız kopyalanır (eski bilgisayarlar için) ---- */
  var KAT = { t: null, a: '', son: '' };
  function oran() { return Math.min(2, window.devicePixelRatio || 1); }
  function zemin(g) { g.fillStyle = KAGIT; g.fillRect(0, 0, S.w, S.h); }
  function katman(g, anahtar, is) {
    var o = oran(), a = [anahtar, S.w, S.h, o, G.u, G.x, G.y, G.s, G.hy, !document.fonts || !document.fonts.check || document.fonts.check('16px Lexend')].join('|'), c; if (a !== KAT.son) { KAT.son = a; is(g); return; }
    if (KAT.a !== a) { KAT.a = a; KAT.t = KAT.t || document.createElement('canvas'); KAT.t.width = Math.round(S.w * o); KAT.t.height = Math.round(S.h * o); c = KAT.t.getContext('2d'); c.scale(o, o); is(c); } g.drawImage(KAT.t, 0, 0, S.w, S.h);
  }

  /* ---- Bulanık resim: her nokta, yarıçapı r olan yuvarlak bir lekeye yayılır (toplama gerçek ışık şiddetiyle yapılır). Büyük lekede küçültülmüş kopya kullanılır. ---- */
  var DOG = new Float32Array(256), GER = new Uint8ClampedArray(1026), DEPO = {}, i0; for (i0 = 0; i0 < 256; i0++) DOG[i0] = Math.pow(i0 / 255, 2.2); for (i0 = 0; i0 < 1026; i0++) GER[i0] = Math.round(255 * Math.pow(Math.min(1, i0 / 1024), 1 / 2.2));
  function depo(ad, W) {
    var k = [ad, W, !document.fonts || !document.fonts.check || document.fonts.check('16px Lexend')].join(); if (DEPO[k]) return DEPO[k]; var H = Math.round(W * 2 / 3), c = document.createElement('canvas'), x, v, f, i, L; c.width = W; c.height = H; x = c.getContext('2d'); RESIM[ad](x, W, H); v = x.getImageData(0, 0, W, H).data; f = new Float32Array(W * H * 3); for (i = 0; i < W * H; i++) { f[i * 3] = DOG[v[i * 4]]; f[i * 3 + 1] = DOG[v[i * 4 + 1]]; f[i * 3 + 2] = DOG[v[i * 4 + 2]]; } L = [{ w: W, h: H, v: f }];
    while (L[L.length - 1].w > 40) { var A = L[L.length - 1], w = A.w >> 1, h = A.h >> 1, n = new Float32Array(w * h * 3); for (var y = 0; y < h; y++) for (var X = 0; X < w; X++) for (var q = 0; q < 3; q++) { var s = (y * 2 * A.w + X * 2) * 3 + q; n[(y * w + X) * 3 + q] = (A.v[s] + A.v[s + 3] + A.v[s + A.w * 3] + A.v[s + A.w * 3 + 3]) / 4; } L.push({ w: w, h: h, v: n }); }
    L.forEach(function (K) { var w = K.w, p = new Float32Array((w + 1) * K.h * 3 + 6), y, x, q; for (y = 0; y < K.h; y++) for (q = 0; q < 3; q++) { var t = 0, o = y * (w + 1) * 3 + q; for (x = 0; x < w; x++) { t += K.v[(y * w + x) * 3 + q]; p[o + (x + 1) * 3] = t; } } K.p = p; K.o = new Float32Array(w * K.h * 3); K.c = document.createElement('canvas'); K.c.width = w; K.c.height = K.h; K.g = K.c.getContext('2d'); K.I = K.g.createImageData(w, K.h); K.v = null; }); return DEPO[k] = L;
  }
  function yay(ad, W, r) {                                        // r: leke yarıçapı (W enindeki resmin pikseli). Dönen: tuval
    var L = depo(ad, W), l = 0, R = r; while (R > 2.49 && l < L.length - 1) { l++; R /= 2; } var K = L[l], w = K.w, h = K.h, p = K.p, o = K.o, n = Math.floor(R + .5), q = (R + .5) * (R + .5), A = new Int32Array(w), B = new Int32Array(w), fa = new Float32Array(w), fb = new Float32Array(w), C = new Float32Array(w), x, y, dy, i; o.fill(0);
    for (dy = -n; dy <= n; dy++) { var hx = Math.sqrt(Math.max(.05, q - dy * dy)); for (x = 0; x < w; x++) { var a = Math.max(0, x + .5 - hx), b = Math.min(w, x + .5 + hx); A[x] = a; fa[x] = a - A[x]; B[x] = b; fb[x] = b - B[x]; C[x] += b - a; A[x] *= 3; B[x] *= 3; }
      for (y = 0; y < h; y++) { var s = S.sinir(y + dy, 0, h - 1) * (w + 1) * 3, t = y * w * 3; for (x = 0; x < w; x++, t += 3) { var ia = s + A[x], ib = s + B[x], u = fa[x], v = fb[x]; o[t] += p[ib] + (p[ib + 3] - p[ib]) * v - p[ia] - (p[ia + 3] - p[ia]) * u; o[t + 1] += p[ib + 1] + (p[ib + 4] - p[ib + 1]) * v - p[ia + 1] - (p[ia + 4] - p[ia + 1]) * u; o[t + 2] += p[ib + 2] + (p[ib + 5] - p[ib + 2]) * v - p[ia + 2] - (p[ia + 5] - p[ia + 2]) * u; } } }
    var D = K.I.data; for (y = 0, i = 0, t = 0; y < h; y++) for (x = 0; x < w; x++, i += 4, t += 3) { var e = 1024 / C[x]; D[i] = GER[o[t] * e | 0]; D[i + 1] = GER[o[t + 1] * e | 0]; D[i + 2] = GER[o[t + 2] * e | 0]; D[i + 3] = 255; } K.g.putImageData(K.I, 0, 0); return K.c;
  }

  /* ---- görülen şeyler ---- */
  var RESIM = {
    tahta: function (g, w, h) {
      g.fillStyle = '#F2E3C4'; g.fillRect(0, 0, w, h); g.fillStyle = '#E2CDA4'; g.fillRect(0, h * .9, w, h * .1); S.kart(g, w * .05, h * .08, w * .9, h * .76, h * .03, '#A9764A', INK, h * .016); g.fillStyle = '#2C6A55'; g.fillRect(w * .085, h * .13, w * .83, h * .66); g.strokeStyle = INK; g.lineWidth = h * .012; g.strokeRect(w * .085, h * .13, w * .83, h * .66);
      S.yaz(g, 'Yarın', w * .5, h * .35, h * .2, 'center', '#FFFFFF'); S.yaz(g, 'gezi var!', w * .5, h * .58, h * .2, 'center', '#FFFFFF'); S.kart(g, w * .4, h * .845, w * .13, h * .03, h * .01, '#FFFFFF', INK, h * .01);
    },
    harf: function (g, w, h) { g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, w, h); [['E K', .26, .34], ['M A S', .555, .23], ['AFERİN', .81, .165]].forEach(function (s) { S.yaz(g, s[0], w * .5, h * s[1], h * s[2], 'center', '#1D1020'); }); g.fillStyle = '#D9364F'; g.fillRect(w * .2, h * .935, w * .6, h * .02); },
    kitap: function (g, w, h) {
      g.fillStyle = '#B98A62'; g.fillRect(0, 0, w, h); S.kart(g, w * .03, h * .07, w * .94, h * .88, h * .03, '#8E2F4C', INK, h * .014); [0, 1].forEach(function (s) { g.beginPath(); var x = w * .5, y = s ? 1 : -1; g.moveTo(x, h * .13); g.quadraticCurveTo(x + y * w * .22, h * .06, x + y * w * .445, h * .12); g.lineTo(x + y * w * .445, h * .89); g.quadraticCurveTo(x + y * w * .22, h * .83, x, h * .9); g.closePath(); g.fillStyle = '#FFFDF3'; g.fill(); g.strokeStyle = INK; g.lineWidth = h * .014; g.stroke(); });
      [['Evvel', .3], ['zaman', .5], ['içinde', .7]].forEach(function (s) { S.yaz(g, s[0], w * .095, h * s[1], h * .165, 'left', '#1D1020'); });
      g.save(); g.beginPath(); g.rect(w * .555, h * .2, w * .34, h * .56); g.clip(); g.fillStyle = '#2B3B78'; g.fillRect(w * .5, 0, w * .5, h); S.daire(g, w * .79, h * .33, h * .075, '#FFE08A'); S.daire(g, w * .815, h * .315, h * .062, '#2B3B78'); [[.6, .3], [.68, .26], [.86, .46]].forEach(function (s) { S.daire(g, w * s[0], h * s[1], h * .012, '#FFFFFF'); }); g.fillStyle = '#C46A8B'; g.fillRect(w * .62, h * .5, w * .2, h * .3); S.sekil(g, [[w * .6, h * .5], [w * .65, h * .37], [w * .7, h * .5]], '#8E2F4C'); S.sekil(g, [[w * .74, h * .5], [w * .79, h * .37], [w * .84, h * .5]], '#8E2F4C'); g.fillStyle = '#FFE08A'; g.fillRect(w * .7, h * .6, w * .04, h * .2); g.restore(); g.strokeStyle = INK; g.lineWidth = h * .012; g.strokeRect(w * .555, h * .2, w * .34, h * .56);
    },
    tabela: function (g, w, h) {
      g.fillStyle = '#A9D8EE'; g.fillRect(0, 0, w, h); g.fillStyle = '#6FAF6B'; g.beginPath(); g.moveTo(0, h * .82); g.quadraticCurveTo(w * .4, h * .7, w, h * .8); g.lineTo(w, h); g.lineTo(0, h); g.closePath(); g.fill(); [.24, .74].forEach(function (x) { S.kart(g, w * x, h * .5, w * .025, h * .42, 2, '#8A8F9C', INK, h * .012); }); S.kart(g, w * .1, h * .17, w * .8, h * .44, h * .05, '#2358A6', BEYAZ, h * .02); S.kart(g, w * .085, h * .145, w * .83, h * .49, h * .07, null, INK, h * .014); S.yaz(g, 'Müze', w * .4, h * .4, h * .27, 'center', BEYAZ); g.strokeStyle = BEYAZ; g.lineWidth = h * .05; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(w * .67, h * .39); g.lineTo(w * .82, h * .39); g.moveTo(w * .755, h * .3); g.lineTo(w * .825, h * .39); g.lineTo(w * .755, h * .48); g.stroke();
    }
  };
  var ESKI = {};                                                  // pencere başına son hesap: bulanıklık değişmedikçe yeniden hesaplanmaz
  function resim(g, id, ad, b, x, y, w, h) {                      // (x, y, w, h) alanına, b oranında bulanık
    if (b < .0022) { g.save(); g.translate(x, y); RESIM[ad](g, w, h); g.restore(); return; }
    var W = w > 420 ? 480 : 288, o = oran(), k = [ad, W, (b * W).toFixed(1), w.toFixed(1), o].join(), c = ESKI[id]; if (!c || c.k !== k) { var s = yay(ad, W, b * W), q; c = ESKI[id] = ESKI[id] || { t: document.createElement('canvas') }; c.k = k; c.t.width = Math.ceil(w * o); c.t.height = Math.ceil(h * o); q = c.t.getContext('2d'); q.imageSmoothingEnabled = true; q.drawImage(s, 0, 0, c.t.width, c.t.height); } g.drawImage(c.t, x, y, w, h);
  }
  function pencere(g, id, ad, b, x, y, w, h, uc) {                // çocuğun gördüğü: beyaz çerçeve, düşünce balonu gibi yuvarlaklar
    var r = Math.min(26 * S.b, h * .1), k = Math.max(3, 5 * S.b); (uc || []).forEach(function (o) { S.daire(g, o[0], o[1], o[2], BEYAZ, INK, k * .8); }); S.kart(g, x - k * 1.6, y - k * 1.6, w + 3.2 * k, h + 3.2 * k, r + k, BEYAZ, INK, k); g.save(); S.kartYolu(g, x, y, w, h, r); g.clip(); resim(g, id, ad, b, x, y, w, h); g.restore(); S.kart(g, x, y, w, h, r, null, INK, k * .6);
  }

  /* ---- ortak çizim ---- */
  function cizik(g, L) { g.beginPath(); L.forEach(function (p, i) { g[i ? 'lineTo' : 'moveTo'](px(p[0]), py(p[1])); }); }
  function camYol(g, X, Y, A, k, u) {                              // dikey duran cam: k > 0 kenarı ince (ortası şişkin), k < 0 kenarı kalın (ortası çukur). u: piksel ölçeği
    var a = 5 * u, e = 28 * Math.abs(k) * u; g.beginPath(); if (k >= 0) { g.moveTo(X - a, Y - A); g.quadraticCurveTo(X - a - 2 * e, Y, X - a, Y + A); g.lineTo(X + a, Y + A); g.quadraticCurveTo(X + a + 2 * e, Y, X + a, Y - A); } else { g.moveTo(X - a - e, Y - A); g.quadraticCurveTo(X - a + e, Y, X - a - e, Y + A); g.lineTo(X + a + e, Y + A); g.quadraticCurveTo(X + a - e, Y, X + a + e, Y - A); } g.closePath();
  }
  function camCiz(g, X, Y, A, k, u) { camYol(g, X, Y, A, k, u); g.fillStyle = 'rgba(191,226,244,.78)'; g.fill(); g.strokeStyle = INK; g.lineWidth = Math.max(2.4, 5 * u); g.lineJoin = 'round'; g.stroke(); }
  function camSimge(k) { return function (g, x, y, r) { camYol(g, x, y, r * .7, k, r / 92); g.fillStyle = '#E4F4FB'; g.fill(); g.strokeStyle = INK; g.lineWidth = Math.max(2.4, r * .085); g.lineJoin = 'round'; g.stroke(); }; }
  var YUZ = { ela: { ink: INK, tip: 'uzun', sac: '#5B3420', ten: '#E9B48C' }, deniz: { ink: INK, tip: 'kivir', sac: '#23180F', ten: '#B97B4E' } };
  function yuz(g, ad, X, Y, r, o) {                                // o: agiz, bak, gozluk ('ince' | 'kalin' | null)
    var P = {}, k; for (k in YUZ[ad]) P[k] = YUZ[ad][k]; P.agiz = o.agiz === undefined ? 1 : o.agiz; P.bak = o.bak || [0, 0]; S.yuz(g, X, Y, r, P); if (!o.gozluk) return; var w = Math.max(3, r * .1), y = Y + r * .13; g.lineCap = 'round'; [-1, 1].forEach(function (s) { S.daire(g, X + s * r * .4, y, r * .33, 'rgba(255,255,255,.34)', CERCEVE, w); g.strokeStyle = CERCEVE; g.lineWidth = w; g.beginPath(); g.moveTo(X + s * r * .73, y - r * .04); g.lineTo(X + s * r * 1.02, y - r * .12); g.stroke(); }); g.beginPath(); g.arc(X, y, r * .11, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
  }

  /* ================= 1. adım: Ela'nın gözünden tahta ================= */
  var gor = { k: null };
  function gorus(g) { katman(g, ['gor', gor.k, lup ? lup.x.toFixed(1) + ' ' + lup.y.toFixed(1) : ''].join(), gorCiz); }
  function gorCiz(g) {
    zemin(g); var r = G.er; pencere(g, 'ana', 'tahta', bulan(ELA, 0), G.pxx, G.pyy, G.pw, G.ph, [[G.ex - r * 1.34, G.ey - r * .34, r * .14], [G.ex - r * 1.62, G.ey - r * .82, r * .21]]); yuz(g, 'ela', G.ex, G.ey, r, { agiz: gor.k === 'kalin' ? 1 : gor.k ? -.9 : -.3, bak: [-1, -.8] });
    secki.ciz(g); [0, 1].forEach(function (i) { var p = G.sy(i); S.yaz(g, i ? 'kenarı kalın' : 'kenarı ince', p[0], p[1] + p[2] + G.boy * .95, G.boy, 'center', INK); }); if (lup) lup.ciz(g);
  }
  // Camdan bakınca: netlik de büyüklük de aynı hesaptan gelir (kenarı kalın cam biraz küçük, kenarı ince cam biraz büyük gösterir)
  function camdan(g, X, Y, r) {
    var P = gor.k === 'kalin' ? uygun(ELA) : -uygun(ELA), M = 1 / (1 - UZAK * P); g.fillStyle = '#F2E3C4'; g.fillRect(X - r, Y - r, 2 * r, 2 * r); g.save(); g.translate(X, Y); g.scale(M, M); g.translate(-X, -Y); resim(g, gor.k, 'tahta', bulan(ELA, P), G.pxx, G.pyy, G.pw, G.ph); g.restore();
    g.fillStyle = 'rgba(191,226,244,.12)'; g.fillRect(X - r, Y - r, 2 * r, 2 * r); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = r * .05; g.lineCap = 'round'; g.beginPath(); g.arc(X, Y, r * .84, Math.PI * 1.08, Math.PI * 1.3); g.stroke(); g.beginPath(); g.arc(X, Y, r * .84, Math.PI * 1.36, Math.PI * 1.39); g.stroke();
  }
  function mercekCiz(g) {                                          // gözlükçünün deneme merceği: yuvarlak cam, kısa tutma yeri
    var X = lup.x, Y = lup.y, r = G.lr, w = Math.max(5, r * .075); g.save(); g.translate(X, Y); g.rotate(-.7); S.kart(g, r - w, -w * 1.9, r * .36 + w, w * 3.8, w * 1.1, TUT, INK, w * .55); g.restore(); g.save(); g.beginPath(); g.arc(X, Y, r, 0, 7); g.clip(); camdan(g, X, Y, r); g.restore(); S.daire(g, X, Y, r, null, INK, w * 2.1); S.daire(g, X, Y, r, null, TUT, w * 1.05);
  }

  /* ================= 2. ve 3. adım: gözün içi ve gördüğü ================= */
  var GZ = { L: 246, hL: 246, P: 0, k: ELA, cam: false, resim: 'tahta' };
  function gozSahne(g, dt) {
    GZ.L += (GZ.hL - GZ.L) * Math.min(1, dt * 7); if (Math.abs(GZ.hL - GZ.L) < .15) GZ.L = GZ.hL;
    var u = G.u, X = G.ox, Y = G.oy, L = GZ.L, P = GZ.cam ? GZ.P : 0, yk = GZ.k.yakin, T = function (p) { return [X + p[0], Y + p[1]]; }, x0 = -G.x / u - 14 - X, b = leke(L, P, yk), w = G.vw * u, h = w * 2 / 3, cx = (L - 14) / 2, rx = (L + 14) / 2 + 6, H;
    katman(g, ['goz', L.toFixed(2), P.toFixed(7), GZ.k.ad, GZ.resim, GZ.cam, kol && kol.acik, topuz && topuz.tut.acik, topuz && topuz.tut.x.toFixed(1)].join(), function (g) {
      zemin(g);
      // görülen resim: göz, ağ tabakaya düşen lekeler ne kadar büyükse o kadar bulanık görür
      pencere(g, 'goz', GZ.resim, b / L / ACI, px(G.vx), py(G.vy), w, h, [[px(X + L * .8), py(Y - 124), 7.5 * u], [px(X + L * .7), py(Y - 151), 12 * u]]); yuz(g, GZ.k.ad, px(G.yx), py(G.yy), G.yr * u, { agiz: b < 1.6 ? 1 : -.5, bak: yk ? [-.5, 1] : [-1, 0], gozluk: GZ.cam && Math.abs(P) > 1e-5 }); S.yaz(g, yk ? 'Deniz' : 'Ela', px(G.yx), py(G.yy + G.yr * 1.24) + G.boy * .9, G.boy, 'center', INK);
      // göz küresi; öne çekilince eski yeri kesik çizgiyle durur
      if (kol && L < ELA.L - 6) { var E = ELA.L; g.beginPath(); g.ellipse(px(X + (E - 14) / 2), py(Y), ((E + 14) / 2 + 6) * u, 104 * u, 0, -1.35, 1.35); g.setLineDash([9 * u, 9 * u]); g.lineCap = 'butt'; g.strokeStyle = 'rgba(59,23,48,.5)'; g.lineWidth = 4 * u; g.stroke(); g.setLineDash([]); }
      S.oval(g, px(X + cx), py(Y), rx * u, 104 * u, 0, BEYAZ, INK, 6 * u); var kornea = function () { g.beginPath(); g.moveTo(px(X - 8), py(Y - 59)); g.quadraticCurveTo(px(X - 92), py(Y), px(X - 8), py(Y + 59)); }; kornea(); g.fillStyle = '#D8EEF8'; g.fill();
      g.beginPath(); g.ellipse(px(X + cx), py(Y), (L - cx + 4) * u, 95 * u, 0, -1.02, 1.02); g.strokeStyle = AG; g.lineWidth = 10 * u; g.lineCap = 'round'; g.stroke();
      // yakındaki kitap
      if (yk) { [['#8E2F4C', [[-42, -58], [-34, -62], [-34, 48], [-42, 52]], 4], ['#FFFDF3', [[-34, -62], [-3, -52], [-3, 58], [-34, 48]], 5]].forEach(function (k) { S.sekil(g, k[1].map(function (p) { return [px(X - YAKIN + p[0]), py(Y + p[1])]; }), k[0], INK, k[2] * u); }); g.strokeStyle = 'rgba(59,23,48,.4)'; g.lineWidth = 3 * u; g.lineCap = 'round'; [-34, -20, 20, 34].forEach(function (d) { cizik(g, [[X - YAKIN - 27, Y + d - 5], [X - YAKIN - 11, Y + d]]); g.stroke(); }); }
      // ışınlar
      H = [-1, -.5, 0, .5, 1].map(function (h) { return yol(h, L, P, yk, x0).map(T); }); g.beginPath(); H[0].concat(H[4].slice().reverse()).forEach(function (p, i) { g[i ? 'lineTo' : 'moveTo'](px(p[0]), py(p[1])); }); g.closePath(); g.fillStyle = 'rgba(255,226,110,.42)'; g.fill('evenodd');
      g.lineJoin = 'round'; g.lineCap = 'round'; [[6.4, INK], [3.4, ISIK]].forEach(function (k) { g.strokeStyle = k[1]; g.lineWidth = Math.max(k[0] * .62, k[0] * u); H.forEach(function (l) { cizik(g, l); g.stroke(); }); });
      // ağ tabakaya düşen leke
      [[14, INK], [8, ISIK]].forEach(function (k) { g.strokeStyle = k[1]; g.lineWidth = k[0] * u; g.lineCap = 'round'; cizik(g, [[X + L + 1, Y - Math.max(1, b)], [X + L + 1, Y + Math.max(1, b)]]); g.stroke(); });
      // saydam tabaka, iris ve göz merceği
      kornea(); g.strokeStyle = INK; g.lineWidth = 5 * u; g.lineCap = 'round'; g.stroke(); [-1, 1].forEach(function (s) { S.kart(g, px(X - 22), py(Y + (s > 0 ? BEB + 4 : -BEB - 26)), 12 * u, 22 * u, 4 * u, GZ.k.iris, INK, 4 * u); }); S.oval(g, px(X), py(Y), 16 * u, 53 * u, 0, 'rgba(191,226,244,.66)', INK, 5 * u);
      if (GZ.cam) { var gx = px(X - UZAK), A = 80 * u; [-1, 1].forEach(function (s) { S.kart(g, gx - 12 * u, py(Y) + s * (A + 7 * u) - 7 * u, 24 * u, 14 * u, 5 * u, CERCEVE, INK, 4 * u); }); camCiz(g, gx, py(Y), A, P / PMAX, u); }
      // ağ tabakanın adı
      g.strokeStyle = INK; g.lineWidth = Math.max(2, 3 * u); g.lineCap = 'round'; var a = S.dik ? [X + L * .755, Y + 86, X + L * .6, Y + 118] : [X + L * .98 - 12, Y + 68, X + L * .98, Y + 124]; cizik(g, [[a[0], a[1]], [a[2], a[3]]]); g.stroke(); S.yaz(g, 'ağ tabaka', Math.min(px(a[2]), S.w - 8 - G.boy * 2.4), py(a[3]) + G.boy * .85, G.boy, 'center', INK);
      if (kol && kol.acik) tutamak(g, kol.x, kol.y); if (topuz) { var p = G.ray(), r = G.sr; g.strokeStyle = RAY; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[2], p[1]); g.stroke(); [[p[0] - r * 1.9, -1], [p[2] + r * 1.9, 1]].forEach(function (q) { camYol(g, q[0], p[1], r, q[1], r / 64); g.fillStyle = '#E4F4FB'; g.fill(); g.strokeStyle = INK; g.lineWidth = Math.max(2.6, r * .13); g.lineJoin = 'round'; g.stroke(); }); topuz.ciz(g); }
    });
    if (b < 2.6) { g.lineCap = 'round'; var R = (S.az ? 30 : 30 + 3 * Math.sin(S.t * 5)) * u; g.strokeStyle = INK; g.lineWidth = Math.max(2.2, 3.6 * u); [-1.05, -.6, .6, 1.05].forEach(function (a) { var c = -Math.cos(a), n = Math.sin(a); g.beginPath(); g.moveTo(px(X + L) + c * R * .74, py(Y) + n * R * .74); g.lineTo(px(X + L) + c * R * 1.3, py(Y) + n * R * 1.3); g.stroke(); }); }
  }
  function tutamak(g, X, Y) { var r = 24 * Math.max(.86, S.b); S.daire(g, X, Y, r, TUT); g.strokeStyle = INK; g.lineWidth = Math.max(3, 3.8 * S.b); g.lineCap = g.lineJoin = 'round'; [-1, 1].forEach(function (s) { g.beginPath(); g.moveTo(X + s * r * .24, Y - r * .3); g.lineTo(X + s * r * .54, Y); g.lineTo(X + s * r * .24, Y + r * .3); g.stroke(); }); }

  /* ================= 4. adım: gözlükler karışmış ================= */
  var KISI = [{ k: ELA, resim: 'tahta', P: 0, h: 0, takili: null, ad: 'miyop', cam: -.8 }, { k: DENIZ, resim: 'kitap', P: 0, h: 0, takili: null, ad: 'hipermetrop', cam: .8 }], GOZL = [], kart = 0, kartH = 0;
  function gozlukCiz(g, X, Y, u, k) {                              // yandan görünen gözlük: camı kesitinden belli, sapı arkaya uzanır
    g.lineCap = g.lineJoin = 'round'; [[20, INK], [10, TUT]].forEach(function (c) { g.strokeStyle = c[1]; g.lineWidth = c[0] * u; g.beginPath(); g.moveTo(X - 50 * u, Y - 22 * u); g.lineTo(X + 62 * u, Y - 22 * u); g.quadraticCurveTo(X + 92 * u, Y - 20 * u, X + 96 * u, Y + 14 * u); g.stroke(); }); camCiz(g, X - 62 * u, Y, 47 * u, k, u * .86);
  }
  function gozlukler(g, dt) {
    kart += (kartH - kart) * Math.min(1, dt * 5); if (Math.abs(kartH - kart) < .002) kart = kartH; KISI.forEach(function (o) { o.P += (o.h - o.P) * Math.min(1, dt * 6); if (Math.abs(o.h - o.P) < 1e-6) o.P = o.h; });
    katman(g, ['ver', kart.toFixed(3)].concat(KISI.map(function (o) { return o.P.toFixed(7) + o.takili; }), GOZL.map(function (o) { return o.kisi === null ? o.x.toFixed(1) + ' ' + o.y.toFixed(1) : ''; })).join(), verCiz);
  }
  function verCiz(g) {
    zemin(g); var u = G.u, w = G.vw * u, h = w * 2 / 3;
    KISI.forEach(function (o, i) {
      var b = bulan(o.k, o.P), X = G.kx[i], Y = py(G.vy) + h;
      pencere(g, 'k' + i, o.resim, b, px(X - G.vw / 2), py(G.vy), w, h, [[px(X), Y + 25 * u, 9.5 * u], [px(X), Y + 46 * u, 6 * u]]); yuz(g, o.k.ad, px(X), py(G.fy), G.fr * u, { agiz: b < .004 ? 1 : o.takili ? -.9 : -.3, bak: i ? [0, .8] : [0, -.2], gozluk: o.takili }); S.yaz(g, i ? 'Deniz' : 'Ela', px(X + (i ? 1.5 : -1.3) * G.fr) + (i ? 6 : -6), py(G.fy + 6), G.boy, i ? 'left' : 'right', INK);
      // kusurun adı ve camı: masanın arkasından yükselen kart
      if (kart > .02) { var W = 252 * u, K = 70 * u, x = px(X) - W / 2, y = py(G.my) - K * kart; g.save(); g.beginPath(); g.rect(x - 9, 0, W + 18, py(G.my)); g.clip(); S.kart(g, x, y, W, K + 12 * u, 10 * u, BEYAZ, INK, 5 * u); camCiz(g, x + 34 * u, y + K * .5, 24 * u, o.cam, u * .46); S.yaz(g, o.ad, x + 60 * u + (W - 76 * u) / 2, y + K * .53, Math.max(S.dik ? 14 : 15, 26 * u), 'center', INK); g.restore(); }
    });
    S.kart(g, px(G.m0), py(G.my), (G.m1 - G.m0) * u, 20 * u, 8 * u, MASA, INK, 5 * u); GOZL.forEach(function (o) { if (o.kisi === null) gozlukCiz(g, px(o.x), py(o.y), u, o.k); });
  }

  /* ================= 5. adım: gözünü kısınca ================= */
  function gozOnden(g, X, Y, r, ac) {                              // yüzden yakın çekim. ac: kapakların aralığı (1 açık)
    var w = Math.max(3, r * .075), e = r * .62 * ac, kapak = function () { g.beginPath(); g.moveTo(X - r, Y); g.quadraticCurveTo(X, Y - 2 * e, X + r, Y); g.quadraticCurveTo(X, Y + 1.6 * e, X - r, Y); g.closePath(); }; S.kart(g, X - r * 1.5, Y - r * 1.34, r * 3, r * 2.2, r * .5, '#E9B48C', INK, w);
    g.lineJoin = g.lineCap = 'round'; g.save(); kapak(); g.fillStyle = BEYAZ; g.fill(); g.clip(); S.daire(g, X, Y - r * .03, r * .45, ELA.iris, INK, w); S.daire(g, X, Y - r * .03, r * .22, INK); S.daire(g, X + r * .1, Y - r * .14, r * .06, BEYAZ); g.restore(); kapak(); g.strokeStyle = INK; g.lineWidth = w * 1.3; g.stroke();
    g.lineWidth = w; [-.62, -.22, .22, .62].forEach(function (k) { var y = Y - e * (1 - k * k) - w * .4; g.beginPath(); g.moveTo(X + k * r, y); g.lineTo(X + k * r * 1.17, y - r * .14); g.stroke(); }); g.lineWidth = w * 2.2; g.strokeStyle = '#5B3420'; g.beginPath(); g.moveTo(X - r * .92, Y - r * (.4 + .42 * ac)); g.quadraticCurveTo(X, Y - r * (.56 + .72 * ac), X + r * .92, Y - r * (.42 + .42 * ac)); g.stroke();
    if (ac < .6) { g.lineWidth = w; g.strokeStyle = 'rgba(59,23,48,.55)'; [.36, .54].forEach(function (d, i) { g.beginPath(); g.moveTo(X - r * (.62 - i * .16), Y + r * d); g.quadraticCurveTo(X, Y + r * (d + .15), X + r * (.62 - i * .16), Y + r * d); g.stroke(); }); }
  }
  function kisik(g) { katman(g, 'kis', kisCiz); }
  function kisCiz(g) {                                             // aynı göz, aynı kusur: ışığın girdiği aralık daralınca leke de o kadar küçülür
    zemin(g); var w = G.vw * G.u, h = w * 2 / 3, b = bulan(ELA, 0) * .9; [1, .24].forEach(function (k, i) { var X = px(G.kx[i]), Y = py(G.vy); pencere(g, 's' + i, 'tabela', b * k, X - w / 2, Y, w, h, [[X, Y + h + 25 * G.u, 10 * G.u], [X, Y + h + 47 * G.u, 6.5 * G.u]]); gozOnden(g, X, py(G.fy), G.fr * G.u, k); });
  }

  var SAHNE = { gorus: gorus, goz: gozSahne, gozlukler: gozlukler, kisik: kisik };
  function ciz(g, dt) { if (G.bak) G.bak(dt); SAHNE[sahne](g, dt); }

  /* ---- yerleşim ---- */
  function yerles() {
    var x0, y0, x1, y1; if (S.dik) { x0 = 12; x1 = S.w - 12; y0 = S.ust + 4; y1 = S.h - S.altta - 6; } else if (S.kisa) { x0 = S.w * .43; x1 = S.w - 14; y0 = 48; y1 = S.h - 12; } else { x0 = S.w * .425; x1 = S.w - 40; y0 = 62; y1 = S.h - 24; }
    var ort = function (w, h, ox, oy) { G.u = Math.min((x1 - x0) / w, (y1 - y0) / h); G.x = (x0 + x1) / 2 - (w / 2 + ox) * G.u; G.y = (y0 + y1) / 2 - (h / 2 + oy) * G.u; if (S.dik) G.y = Math.min(G.y, y0 + 24 - oy * G.u); G.sol = (x0 - G.x) / G.u; G.boy = Math.max(S.dik ? 14 : 15, 20 * G.u); };
    if (sahne === 'gorus') {
      var r = S.kisa ? 28 : 42 * S.sinir(S.b, .86, 1.35); G.boy = Math.max(S.dik ? 13 : 15, 18 * S.b); G.er = r * (S.kisa ? .9 : 1.04); var ara = r * (S.kisa ? .5 : .62), sat = 2 * r + G.boy * 1.6, en = x1 - x0 - 14, alt = S.dik ? S.h - S.altta - 4 : y1;
      G.ph = Math.min(en * 2 / 3, alt - y0 - 8 - ara - sat); G.pw = G.ph * 1.5; G.pxx = (x0 + x1 - G.pw) / 2; G.pyy = S.dik ? Math.min(y0 + 26, alt - sat - ara - G.ph) : y0 + (y1 - y0 - G.ph - ara - sat) / 2; G.lr = G.ph * .42;
      var sy = G.pyy + G.ph + ara + r, bir = Math.max(2 * r + 22, G.boy * 7.2), sol = S.dik ? x0 : G.pxx, sag = S.dik ? x1 : G.pxx + G.pw; G.sy = function (i) { return [sol + Math.max(r + 8, G.boy * 3.2) + i * bir, sy, r]; }; G.ex = sag - G.er * 1.3; G.ey = sy + G.er * .12;
    } else if (sahne === 'goz') { if (GZ.cam) { ort(666, S.kisa ? 664 : 612, 2, -6); G.ry = S.kisa ? 606 : 584; G.ox = 380; G.vx = 330; G.yx = 232; } else { ort(500, 540, 94, -6); G.ox = 250; G.vx = 254; G.yx = 158; } G.oy = 372; G.vw = 270; G.vy = 6; G.yy = 78; G.yr = 47; G.sr = 25 * Math.max(.86, S.b); }
    else if (sahne === 'gozlukler') { ort(640, 566, 0, -6); G.vw = 270; G.kx = [146, 494]; G.vy = 6; G.fy = 318; G.fr = 48; G.my = 532; G.m0 = 14; G.m1 = 626; }
    else { ort(620, 500, 10, -10); G.vw = 280; G.kx = [160, 480]; G.vy = 6; G.fy = 388; G.fr = 88; }
    [topuz, kol, secki].forEach(function (o) { if (o) o.duzelt(); }); if (lup) lup.yerles(); GOZL.forEach(function (o) { o.duzelt(); });
  }
  G.ray = function () { var y = py(G.ry), e = 188 * G.u; return [px(328) - e, y, px(328) + e, y]; };
  function sifirla(s) { sahne = s; topuz = kol = secki = lup = null; G.bak = null; GOZL = []; kart = kartH = 0; }

  var adimlar = [
    /* 1. Tahmin et ve dene: hangi mercek? */
    { gir: function () {
        sifirla('gorus'); gor.k = null; yerles(); var bitti = false, ilk = null, sure = 0, dedi = ''; S.de('Ela tahtayı bulanık görüyor. Hangi mercek netleştirir?', 'Birini seç, gözünün önüne koy.');
        secki = S.secki({ k: null, liste: [['ince', 'Kenarı ince mercek', camSimge(1)], ['kalin', 'Kenarı kalın mercek', camSimge(-1)]], yer: function (i) { return G.sy(i); }, deg: sec });
        function sec(k) {
          if (!ilk) ilk = k; gor.k = k; sure = 0; if (lup) return; lup = S.buyutec({ ad: 'Mercek', ink: INK, r: function () { return G.lr; }, sinir: function () { return [G.pxx + G.lr * .8, G.pyy + G.lr * .92, G.pxx + G.pw - G.lr * .8, G.pyy + G.ph - G.lr * .98]; }, ic: camdan, deg: function (x, y) { G.lx = (x - G.pxx) / G.pw; G.ly = (y - G.pyy) / G.ph; } });
          lup.ciz = mercekCiz; G.lx = .5; G.ly = .48; lup.yerles = function () { lup.x = G.pxx + G.lx * G.pw; lup.y = G.pyy + G.ly * G.ph; lup.duzelt(); }; lup.yerles();
        }
        G.bak = function (dt) { if (!gor.k) return; sure += dt; if (sure < .85 || dedi === gor.k) return; dedi = gor.k; if (gor.k === 'ince') { S.de('Daha da bulandı.', bitti ? 'Bu mercek ışığı daha da erken topluyor.' : 'Öteki merceği dene.'); return; } S.de((ilk === 'kalin' ? 'Bildin: ' : '') + 'Kenarı kalın mercekle netleşti!', 'Neden? Gözün içine bakalım.'); if (!bitti) { bitti = true; S.devam(); } };
        this.ileri = function () { if (!bitti) { if (gor.k !== 'kalin') { S._yol = S.t + 1; secki.sec('kalin'); } } return true; };
      } },
    /* 2. Neden bulanık? Gözün arkasını oynat */
    { gir: function () {
        sifirla('goz'); GZ.k = ELA; GZ.cam = false; GZ.P = 0; GZ.resim = 'tahta'; GZ.L = GZ.hL = ELA.L; yerles(); var bitti = false, sure = 0; S.de('Bu, Ela’nın gözü. Arkasını ileri geri çek: Ne zaman net görür?');
        kol = S.tut({ ad: 'Gözün arkası', cap: 92, cek: function (X) { koy((X - G.x) / G.u - G.ox - 48); }, tus: function (dx, dy) { koy(GZ.hL + (dx || -dy) * 5); } }); function koy(L) { if (Math.abs(L - L0) < 7) L = L0 + (L - L0) * Math.abs(L - L0) / 7; GZ.hL = GZ.L = S.sinir(L, 158, 262); kol.duzelt(); } kol.duzelt = function () { kol.yer(px(G.ox + GZ.hL + 48), py(G.oy)); }; kol.duzelt();
        G.bak = function (dt) { sure = leke(GZ.L, 0, false) < .55 ? sure + dt : 0; if (sure > .75 && !bitti) { bitti = true; S.de('Işınlar tam ağ tabakada buluşunca net görür.', 'Ela’nın gözü biraz uzun: Işınlar daha önde buluşuyor.'); S.devam(); } };
        this.ileri = function () { if (!bitti) S.yuru(GZ.hL, L0, 1600, koy); return true; };
      } },
    /* 3. Görev: gözlükçü */
    { gir: function () {
        sifirla('goz'); GZ.k = ELA; GZ.cam = true; GZ.P = 0; GZ.resim = 'harf'; GZ.L = GZ.hL = ELA.L; var bitti = false, sira = 0, sure = 0, bekle = false; S.de('Ela’nın gördüğü harfleri netleştir.', 'Gözünün önündeki merceği değiştir.');
        topuz = S.topuz({ ad: 'Merceğin biçimi', k: 0, en: -1, cok: 1, ink: INK, ray: false, yer: function () { var p = G.ray(), m = (p[0] + p[2]) / 2; return [m, p[1], p[2], p[1]]; }, deg: function (k) { GZ.P = k * PMAX; } }); yerles();
        G.bak = function (dt) {
          if (bitti || bekle) return; sure = leke(GZ.L, GZ.P, GZ.k.yakin) < 1.25 && GZ.L === GZ.hL ? sure + dt : 0; if (sure < .7) return; sure = 0;
          if (!sira) { bekle = true; S.de('Ela artık net görüyor.', 'Mercek, ışınların buluştuğu yeri kaydırdı.'); topuz.tut.goster(false); S.sonra(2100, function () { sira = 1; GZ.k = DENIZ; GZ.resim = 'kitap'; GZ.hL = DENIZ.L; topuz.koy(0); topuz.tut.goster(true).davet(true); S.de('Şimdi Deniz’in kitabını netleştir.', 'Deniz yakını bulanık görüyor.'); bekle = false; }); }
          else { bitti = true; S.de('Birine kenarı kalın, ötekine kenarı ince mercek gerekti.', 'Deniz’in gözü biraz kısa: Işınlar arkada buluşuyordu.'); S.devam(); }
        };
        this.ileri = function () { if (!bitti && !bekle) S.yuru(topuz.k, uygun(GZ.k) / PMAX, 1700, function (k) { topuz.koy(k); }); return true; };
      } },
    /* 4. Adını koy: miyop, hipermetrop */
    { gir: function () {
        sifirla('gozlukler'); KISI.forEach(function (o) { o.P = o.h = 0; o.takili = null; }); var bitti = false, mesgul = 0; S.de('Gözlükler karışmış, sahiplerine ver.', 'Ela uzağı, Deniz yakını bulanık görüyor.');
        GOZL = [['ince', uygun(DENIZ), 160], ['kalin', uygun(ELA), 480]].map(function (q) {
          var o = { ad: q[0], P: q[1], k: q[0] === 'ince' ? .8 : -.8, x0: q[2], y0: 470, x: q[2], y: 470, kisi: null }; o.tut = S.tut({ ad: q[0] === 'ince' ? 'Kenarı ince camlı gözlük' : 'Kenarı kalın camlı gözlük', cap: 100, cek: function (X, Y) { o.x = S.sinir((X - G.x) / G.u, 20, 620); o.y = S.sinir((Y - G.y) / G.u, 40, 500); o.duzelt(); }, birak: function () { birak(o); }, tus: function (dx, dy) { o.x = S.sinir(o.x + dx * 30, 20, 620); o.y = S.sinir(o.y + dy * 30, 40, 500); o.duzelt(); }, gir: function () { birak(o); } });
          o.duzelt = function () { o.tut.yer(px(o.x), py(o.y)); }; return o;
        }); yerles();
        function don(o) { var x = o.x, y = o.y; S.yuru(0, 1, 420, function (k) { o.x = S.ara(x, o.x0, k); o.y = S.ara(y, o.y0, k); o.duzelt(); }); }
        function birak(o) { var i = -1, en = 125; KISI.forEach(function (q, j) { var d = Math.hypot(o.x - G.kx[j], (o.y - G.fy) * .85); if (d < en && !q.takili) { en = d; i = j; } }); if (i < 0) { don(o); return; } tak(o, i); }
        function tak(o, i) {
          var q = KISI[i], dogru = (o.ad === 'kalin') === (i === 0); o.kisi = i; o.tut.goster(false); q.takili = o.ad; q.h = o.P; if (!dogru) { mesgul++; S.sonra(750, function () { S.de((i ? 'Deniz’in' : 'Ela’nın') + ' gördüğü daha da bulandı.', 'Bu gözlük ' + (i ? 'Ela’nın.' : 'Deniz’in.')); }); S.sonra(2100, function () { mesgul--; q.takili = null; q.h = 0; o.kisi = null; o.x = G.kx[i]; o.y = G.fy + 40; o.duzelt(); o.tut.goster(true).davet(true); don(o); }); return; }
          if (KISI[0].takili === 'kalin' && KISI[1].takili === 'ince' && !bitti) { bitti = true; S.sonra(900, function () { kartH = 1; S.de('Uzağı bulanık gören göz miyop, yakını bulanık gören hipermetrop.', 'Miyopa kenarı kalın, hipermetropa kenarı ince mercek.'); S.devam(); }); } else S.sonra(700, function () { if (!bitti) S.de((i ? 'Deniz' : 'Ela') + ' net görüyor!', 'Öteki gözlüğü de sahibine ver.'); });
        }
        this.ileri = function () { if (bitti || mesgul) return true; var o = GOZL.filter(function (q) { return q.kisi === null; })[0]; if (!o) return true; var i = o.ad === 'kalin' ? 0 : 1, x = o.x, y = o.y; mesgul++; S.yuru(0, 1, 1000, function (k) { o.x = S.ara(x, G.kx[i], k); o.y = S.ara(y, G.fy, k); o.duzelt(); }, function () { mesgul--; tak(o, i); }); return true; };
      } },
    /* 5. Son soru */
    { son: true, gir: function () { sifirla('kisik'); yerles(); S.de('Gözünü kısınca uzaktaki yazı neden netleşir?', 'Yanındakiyle konuş. Yumruğunda küçük bir delik bırak, oradan da bak.'); S.bitir({}); } }
  ];
  S.kur({ sutun: true, kagit: KAGIT, yazi: INK, altyazi: INK, odak: INK, yerles: yerles, ciz: ciz, adimlar: adimlar });
  window.__D = { G: G, GZ: GZ, ELA: ELA, DENIZ: DENIZ, leke: leke, bulan: bulan, uygun: uygun, yol: yol, yay: yay, PMAX: PMAX, px: px, py: py, topuz: function () { return topuz; }, kol: function () { return kol; }, gozl: function () { return GOZL; }, kisi: KISI, lup: function () { return lup; } };
})();

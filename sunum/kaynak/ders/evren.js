/* Genişleyen evren: slaytların sahneleri. Yerleri ve sözleri ders/evren.html içinde.
   Uzay her ekranda aynı kuralla büyür: İki galaksi arasındaki uzaklık, uzayın büyüklüğü a ile çarpılır. Galaksilerin boyu değişmez. Evimiz ekranda yerinde durur, her şey ondan uzaklaşır; ev değişince aynı hareket öteki evden görünür.
   Renkler: sarı ok evden görünen hız, açık gri ok eski yerden yeni yere alınan yol, kırmızı yolda uzayıp kızaran ışık, mavi uzamamış ışık. Kareler uzayın kendisidir. */
(function () {
  'use strict';
  var A = window.Sunum, R = A.renk, el = A.el, ver = A.ver, $ = A.$, $$ = A.$$, PI = Math.PI;
  var GECE = '#1B2544', IZGARA = '#35456F', ESKI = '#6274AB', ACIK = '#C9D3E6', YOL = '#C3CFE8', DOGAL = [255, 240, 204], KIZIL = [236, 84, 92], MAVIM = [128, 176, 255];
  var EB = .42;                                                                                       // galaksinin yarıçapı (uzaydaki birimle); genişlerken değişmez
  var resim = function (kok) { return $('.resim svg', kok); };
  function karis(a, b, k) { return [0, 1, 2].map(function (i) { return a[i] + (b[i] - a[i]) * k; }); }
  function rgb(c) { return 'rgb(' + c.map(Math.round).join(',') + ')'; }
  function ara(a, b, k) { return a + (b - a) * k; }
  /* resmin boyu ekrandaki yere uyar. yatay, dik: [en, en az boy, en çok boy]. V.par: parmağa yeten en küçük boy (birim) */
  function tuval(svg, yatay, dik) {
    var q = A.dik() ? dik : yatay, k = svg.parentNode, h = Math.round(A.sinir(q[0] * k.clientHeight / (k.clientWidth || 1), q[1], q[2])), V = A.tuval(svg, [q[0], h], [q[0], h]);
    V.par = 46 / (Math.min(k.clientWidth / V.w, k.clientHeight / V.h) || 1); return V;
  }

  /* ================= HESAP ================= */
  /* uzayın büyüklüğü: a'' = -K / a2 + L a, şimdi a = 1, büyüme hızı H. K: maddenin çekimi yavaşlatır, L: karanlık enerji hızlandırır. Geçmişe ONCE, geleceğe SONRA saniye; a küçücük kalınca ya da herkes çok uzaklaşınca film biter */
  var ONCE = 8, SONRA = 25, AZ = .03, ENB = 2.5, SIK = 160;
  function Uzay(H, K, L) {
    function git(yon, sure) {
      var a = 1, v = H * yon, h = 1 / SIK / 4, b = [1], d = [H], i, S = { a: b, v: d, uc: 0 };
      while (b.length <= sure * SIK) { for (i = 0; i < 4; i++) { v += (L * a - K / (a * a)) * h / 2; a += v * h; if (a < AZ) { S.uc = 1; return S; } v += (L * a - K / (a * a)) * h / 2; } if (a > ENB) { S.uc = 2; return S; } b.push(a); d.push(v * yon); } return S;
    }
    var g = git(-1, ONCE), s = git(1, SONRA);
    function oku(t, ne) { var q = (t < 0 ? g : s)[ne], u = Math.min(q.length - 1, Math.abs(t) * SIK), i = Math.floor(u); return i + 1 < q.length ? ara(q[i], q[i + 1], u - i) : q[i]; }
    return { t0: -(g.a.length - 1) / SIK, t1: (s.a.length - 1) / SIK, bas: g.uc === 1, son: s.uc === 1, S: s, K: K, L: L, a: function (t) { return oku(t, 'a'); }, v: function (t) { return oku(t, 'v'); } };
  }
  /* galaksilerin filmi. q: { x, y: yerleri, n: kaç tane, ev, H, K, L, G: bir galaksinin çekimi }. Gerçek uzaklıkla yürür: r'' = (a''/a) r + galaksilerin birbirini çekmesi.
     Çok yaklaşan ikisi birleşir, kütleleri ve hızları toplanır. Kalan galaksi (ev hep kalandır) ortak yere dönmeden, yumuşakça kayar; gelen onun çevresinde döne döne karışır. Dönme yalnız resimdedir, hızlara girmez: Ev birleşirken ötekilerin okları sallanmaz.
     Geçmişte (t < 0) ve çekim yokken hepsi yalnız uzayla birlikte gider. F.yurut(adım): hesabı parça parça ilerletir, bitince true döner */
  var YUM = .35, DUR = 1.7, DON = 2.4, KAY = 1.8, SOL = 1 - 3 / SIK, BIRLES = .72, BUYU = 1 - Math.exp(-2 / SIK);
  function Film(q, U) {
    var n = q.n, h = 1 / SIK, N = q.G ? U.S.a.length - 1 : 0, s = 0, B = [], G = [], F = { U: U, olay: [], kim: null }, i, w = DUR * DUR - DON * DON, z = 2 * DUR * DON;
    for (i = 0; i < n; i++) { B.push({ x: q.x[i], y: q.y[i], u: q.H * q.x[i], v: q.H * q.y[i], p: 0, q: 0, m: 1, r: BIRLES * EB, sag: true }); G.push({ kim: i, x: 0, y: 0, u: 0, v: 0, du: 0, dv: 0, k: 1, bit: Infinity, iz: new Float32Array(5 * (Math.floor(N / 4) + 2)) }); }
    function ivme(a) {
      var c = U.L - U.K / (a * a * a), i, j, p, r, dx, dy, d2, f; for (i = 0; i < n; i++) { p = B[i]; p.p = c * p.x; p.q = c * p.y; }
      for (i = 0; i < n; i++) { p = B[i]; if (p.sag) for (j = i + 1; j < n; j++) { r = B[j]; if (!r.sag) continue; dx = r.x - p.x; dy = r.y - p.y; d2 = dx * dx + dy * dy + YUM * YUM; f = q.G / (d2 * Math.sqrt(d2)); p.p += f * r.m * dx; p.q += f * r.m * dy; r.p -= f * p.m * dx; r.q -= f * p.m * dy; } }
    }
    /* g.x, g.u: resmin cisimden farkı; du: gelenin hızının cisimden farkı, söner */
    function birles(i, j, t) {
      var ev = G[q.ev].kim, k, p, r, m; if (j === ev || (i !== ev && B[j].m > B[i].m)) { k = i; i = j; j = k; } p = B[i]; r = B[j]; m = p.m + r.m; var x = (p.x * p.m + r.x * r.m) / m, y = (p.y * p.m + r.y * r.m) / m, u = (p.u * p.m + r.u * r.m) / m, v = (p.v * p.m + r.v * r.m) / m;
      G.forEach(function (g, c) { var b = B[g.kim]; if (g.kim !== i && g.kim !== j) return; if (c === j) { g.du = g.u; g.dv = g.v; g.bit = t; } g.x += b.x - x; g.y += b.y - y; g.u += b.u - u; g.v += b.v - v; g.du += b.u - u; g.dv += b.v - v; g.kim = i; }); p.x = x; p.y = y; p.u = u; p.v = v; p.m = m; p.r = BIRLES * EB * Math.pow(m, .4); r.sag = false; F.olay.push({ t: t, i: i, j: j });
    }
    function yaz() { var o = s / 4 * 5, i; for (i = 0; i < n; i++) { var g = G[i], b = B[g.kim], L = g.iz, k = g.kim === i; L[o] = b.x + g.x; L[o + 1] = b.y + g.y; L[o + 2] = b.u + (k ? g.u : g.du); L[o + 3] = b.v + (k ? g.v : g.dv); L[o + 4] = g.k; } }
    function adim() {
      var i, j, p, r, m, dx, dy, h2 = h / 2; s++; for (i = 0; i < n; i++) { p = B[i]; if (!p.sag) continue; p.u += p.p * h2; p.v += p.q * h2; p.x += p.u * h; p.y += p.v * h; } ivme(U.S.a[s]); for (i = 0; i < n; i++) { p = B[i]; if (p.sag) { p.u += p.p * h2; p.v += p.q * h2; } }
      for (i = 0; i < n; i++) for (j = i + 1; j < n; j++) { p = B[i]; r = B[j]; if (!p.sag || !r.sag) continue; dx = p.x - r.x; dy = p.y - r.y; m = p.r + r.r; if (dx * dx + dy * dy < m * m) { birles(i, j, s * h); ivme(U.S.a[s]); } }
      if (F.olay.length) for (i = 0; i < n; i++) { p = G[i]; if (p.kim === i) { dx = -2 * KAY * p.u - KAY * KAY * p.x; dy = -2 * KAY * p.v - KAY * KAY * p.y; } else { dx = -2 * (DUR * p.u + DON * p.v) - (w * p.x + z * p.y); dy = -2 * (DUR * p.v - DON * p.u) - (w * p.y - z * p.x); p.du *= SOL; p.dv *= SOL; } p.u += dx * h; p.v += dy * h; p.x += p.u * h; p.y += p.v * h; p.k += ((p.kim === i ? B[i].r / BIRLES / EB : 0) - p.k) * BUYU; }
      if (s % 4 === 0) yaz();
    }
    F.yurut = function (k) { var son = k ? Math.min(N, s + k) : N; while (s < son) adim(); if (s < N) return false; F.kim = F.kim || G.map(function (g) { return g.kim; }); return true; };
    if (N) { ivme(1); yaz(); } else F.yurut();
    /* t anındaki hâl, evin durduğu yere göre: ev ekranda kıpırdamaz. ox, oy: uzayın kareleri nereden sayılıyor; k: boyu, o: okunun görünürlüğü (birleşirken söner) */
    F.hal = function (t) {
      t = A.sinir(t, U.t0, U.t1); var a = U.a(t), v = U.v(t), L = [], o, e, i, ge, c; if (t <= 0 || !N) for (i = 0; i < n; i++) L.push({ x: a * q.x[i], y: a * q.y[i], u: v * q.x[i], v: v * q.y[i], k: 1, o: 1 });
      else { o = Math.min(Math.floor(N / 4), t * SIK / 4); c = Math.min(Math.floor(o), Math.floor(N / 4) - 1); if (c < 0) c = 0; o = Math.min(1, o - c); for (i = 0; i < n; i++) { ge = G[i].iz; e = c * 5; L.push({ x: ara(ge[e], ge[e + 5], o), y: ara(ge[e + 1], ge[e + 6], o), u: ara(ge[e + 2], ge[e + 7], o), v: ara(ge[e + 3], ge[e + 8], o), k: ara(ge[e + 4], ge[e + 9], o), o: A.sinir((G[i].bit - t) / .5, 0, 1) }); } }
      e = L[q.ev]; var X = q.x[q.ev], Y = q.y[q.ev]; return { a: a, h: v / a, ox: X - e.x, oy: Y - e.y, L: L.map(function (g) { return { x: X + g.x - e.x, y: Y + g.y - e.y, u: g.u - e.u, v: g.v - e.v, k: g.k, o: g.o }; }) };
    };
    return F;
  }
  /* uzay çok sıkışıkken film ağır çekime geçer: hiçbir şey bir anda patlamaz */
  function oran(U, t, k) { return Math.min(1, (k || .7) / Math.max(.01, Math.abs(U.v(t) / U.a(t)))); }
  /* galaksiler sıkışınca söner (o zaman galaksiler daha yoktu), her yer ısınır */
  function belir(a) { return A.yumusak((a - .24) / .34); }
  function boyu(a) { return .36 + .64 * A.yumusak((a - .2) / .55); }                                  // geçmişteki galaksiler daha küçüktü
  function isi(a) { return 1 - A.yumusak((a - .06) / .4); }

  /* ================= ÇİZİMLER ================= */
  function kol(f, r0, r1, don) { var d = '', i, q, r, u; for (i = 0; i <= 26; i++) { q = i / 26; r = r0 + (r1 - r0) * q; u = f + q * don; d += (i ? 'L' : 'M') + (r * Math.cos(u)).toFixed(3) + ' ' + (r * Math.sin(u)).toFixed(3); } return d; }
  var KOL = [kol(0, .2, .86, 3.7) + kol(PI, .2, .86, 3.7), 'M-.4 0H.4' + kol(0, .4, .88, 2.7) + kol(PI, .4, .88, 2.7)];
  /* galaksi: yarıçapı 1 birim çizilir. tip: 0 sarmal, 1 çubuklu sarmal, 2 yumurta. Rengi ışığının geldiği renktir */
  function galaksi(ust, tip, aci, eg) {
    var g = el('g', {}, ust), ic = el('g', { transform: 'rotate(' + aci + ') scale(1 ' + eg + ')', fill: 'currentColor' }, g), son = ''; el('circle', { r: 1, opacity: .26 }, ic);
    if (tip < 2) { el('path', { d: KOL[tip], fill: 'none', stroke: 'currentColor', 'stroke-width': .21, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: .9 }, ic); el('circle', { r: .27 }, ic); el('circle', { r: .27, fill: '#fff', opacity: .55 }, ic); }
    else { el('circle', { r: .7, opacity: .45 }, ic); el('circle', { r: .4 }, ic); el('circle', { r: .26, fill: '#fff', opacity: .55 }, ic); }
    return { g: g, koy: function (x, y, r, renk, al) { var yok = r < .4 || al < .01; g.style.display = yok ? 'none' : ''; if (yok) return; ver(g, { transform: 'translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ') scale(' + r.toFixed(3) + ')', opacity: al === undefined ? 1 : al.toFixed(3) }); if (renk !== son) { son = renk; ver(g, { color: renk }); } } };
  }
  var BICIM = [[0, -24, .62], [2, 32, .62], [1, 18, .72], [0, 48, .5], [1, -40, .6], [2, -14, .7], [0, 8, .78], [1, 62, .58]];
  function bicimli(ust, i) { var b = BICIM[i % 8]; return galaksi(ust, b[0], b[1], b[2]); }
  /* ışığın rengi: evden uzaklaşma hızı arttıkça kızarır, yaklaşanınki maviye kayar */
  function isikRengi(v) { var k = 1 - Math.exp(-Math.abs(v) / .5); return karis(DOGAL, v > 0 ? KIZIL : MAVIM, k); }
  function h3(i, j, k) { var n = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return n - Math.floor(n); }

  /* uçsuz bucaksız uzay: kareler ve arkadaki sayısız galaksi, resmin her yanını doldurur, kenarı yoktur. s: bir birim kaç piksel, o.kare: karenin kenarı (0: çizilmez), o.huc: arkadaki galaksilerin sıklığı (0: çizilmez), o.r: boyları
     ciz(ox, oy: uzayın başlangıç noktası, a, al: görünürlük, ev: [x, y], hh: büyüme hızı / a, engel: [[x, y]] önünde duran galaksiler) */
  function Bosluk(ust, w, h, s, o) {
    var g = el('g', {}, ust), kare = o.kare === undefined ? 1 : o.kare, huc = o.huc === undefined ? 1.9 : o.huc, iz = el('path', { fill: 'none', stroke: IZGARA, 'stroke-width': o.kal || 2 }, g), bu = [], i, son = 0, rr = o.r || .17;
    for (i = 0; i < 12; i++) bu.push(el('path', { fill: rgb(karis(DOGAL, KIZIL, i % 6 / 5.5)) }, g));                          // ilk altısı soluk disk, son altısı parlak göbek
    return { g: g, ciz: function (ox, oy, a, al, ev, hh, engel) {
      var d = '', q = kare * a * s, i, j, k, x, y, r, L, c, ks = kare ? A.sinir((q - 9) / 16, 0, 1) * al : 0; ver(iz, { opacity: ks.toFixed(3) });
      if (ks) { for (x = ((ox % q) + q) % q; x < w; x += q) d += 'M' + x.toFixed(1) + ' 0V' + h; for (y = ((oy % q) + q) % q; y < h; y += q) d += 'M0 ' + y.toFixed(1) + 'H' + w; ver(iz, { d: d }); }
      ver(bu[0].parentNode, { 'data-a': a.toFixed(3) }); if (!huc) return; hh = hh || 0; var yon = hh < 0 ? 1 : 0; if (yon !== son) { son = yon; bu.forEach(function (p, n) { ver(p, { fill: rgb(karis(DOGAL, yon ? MAVIM : KIZIL, n % 6 / 5.5)) }); }); } L = ['', '', '', '', '', '', '', '', '', '', '', '']; q = huc * a * s;
      if (al > .01 && q > 12) for (i = Math.floor(-ox / q - .5); i <= (w - ox) / q + .5; i++) for (j = Math.floor(-oy / q - .5); j <= (h - oy) / q + .5; j++) {
        x = ox + (i + .5 + (h3(i, j, 1) - .5) * .62) * q; y = oy + (j + .5 + (h3(i, j, 2) - .5) * .62) * q; r = rr * s * (.7 + .6 * h3(i, j, 3)) * Math.min(1, .45 + a * .55); if (x < -r || x > w + r || y < -r || y > h + r) continue;
        k = 1; if (engel) for (c = 0; c < engel.length; c++) k = Math.min(k, A.sinir((Math.hypot(engel[c][0] - x, engel[c][1] - y) / s - .5) / .4, 0, 1)); if (o.sil) k *= o.sil(x, y); r *= k; if (r < .6) continue;
        c = Math.min(5, Math.floor((1 - Math.exp(-Math.abs(hh) * Math.hypot(x - ev[0], y - ev[1]) / s / .5)) * 6)); elips(c, x, y, r, i, j); elips(c + 6, x, y, r * .42, i, j);
      }
      bu.forEach(function (p, n) { ver(p, { d: L[n], opacity: ((n < 6 ? .34 : .85) * al).toFixed(3) }); });
      function elips(c, x, y, r, i, j) { var u = h3(i, j, 4) * PI, X = r * Math.cos(u), Y = r * Math.sin(u), e = r.toFixed(1) + ' ' + (r * (.42 + .3 * h3(i, j, 5))).toFixed(1) + ' ' + (u * 180 / PI).toFixed(0) + ' 0 1 '; L[c] += 'M' + (x - X).toFixed(1) + ' ' + (y - Y).toFixed(1) + 'A' + e + (x + X).toFixed(1) + ' ' + (y + Y).toFixed(1) + 'A' + e + (x - X).toFixed(1) + ' ' + (y - Y).toFixed(1) + 'Z'; }
    } };
  }
  /* sıkışık evrenin sıcağı: her yeri aynı anda kaplar, ortası yoktur. g: 0 yok, 1 en sıcak */
  var SICAK = [[0, [70, 34, 72]], [.35, [160, 48, 60]], [.7, [236, 112, 62]], [1, [255, 206, 104]]];
  function Sicak(ust, w, h, c) {
    var g = el('g', { 'class': 'sicak' }, ust), zemin = el('rect', { width: w, height: h }, g), b = [el('path', { fill: '#FFF6D8', opacity: .3 }, g), el('path', { fill: '#E0482E', opacity: .16 }, g)]; g.style.display = 'none';
    return { g: g, ciz: function (k, t) {
      g.style.display = k > .003 ? '' : 'none'; if (k <= .003) return; for (var i = 1; i < 3 && k > SICAK[i][0]; i++); var p = SICAK[i - 1], q = SICAK[i], d = ['', ''], x, y, r, m, n, e; ver(g, { opacity: A.yumusak(k * 1.7).toFixed(3) }); ver(zemin, { fill: rgb(karis(p[1], q[1], A.sinir((k - p[0]) / (q[0] - p[0]), 0, 1))) });
      for (m = -1; m < w / c + 1; m++) for (n = -1; n < h / c + 1; n++) { e = h3(m, n, 7) * 6; x = (m + .5 + .42 * Math.sin(t * .5 + e)) * c; y = (n + .5 + .42 * Math.cos(t * .37 + e * 1.7)) * c; r = c * (.42 + .34 * h3(m, n, 8)) * (1 + .15 * Math.sin(t * .8 + e)); d[(m + n) & 1] += 'M' + (x - r).toFixed(1) + ' ' + y.toFixed(1) + 'a' + r.toFixed(1) + ' ' + r.toFixed(1) + ' 0 1 0 ' + (2 * r).toFixed(1) + ' 0a' + r.toFixed(1) + ' ' + r.toFixed(1) + ' 0 1 0 ' + (-2 * r).toFixed(1) + ' 0Z'; } ver(b[0], { d: d[0] }); ver(b[1], { d: d[1] });
    } };
  }
  /* ev işareti: harita iğnesi, ucu (0, 0). r: başının yarıçapı, renk: tutuluyorsa turuncu */
  function igne(ust, r, renk) {
    var g = el('g', { 'class': 'igne' }, ust), ic = el('g', {}, g), don = el('g', {}, ic); el('path', { 'class': 'govde', d: 'M0 0C-.3-.75-1-1.1-1-1.95A1 1 0 0 1 1-1.95C1-1.1 .3-.75 0 0Z', fill: renk || '#fff', stroke: R.ink, 'stroke-width': .16, 'stroke-linejoin': 'round' }, don);
    var ev = el('g', {}, don); el('path', { d: 'M-.58-.04L0-.56.58-.04M-.38-.14V.42H.38V-.14', fill: 'none', stroke: R.ink, 'stroke-width': .19, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, ev);
    return { g: g, ic: ic, yer: function (x, y, al, aci) { ver(g, { transform: 'translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ')', opacity: al === undefined ? 1 : al.toFixed(3) }); ver(don, { transform: 'scale(' + r + ')' + (aci ? ' rotate(' + aci.toFixed(1) + ')' : '') }); ver(ev, { transform: 'translate(0 -1.95) rotate(' + (-(aci || 0)).toFixed(1) + ')' }); } };
  }
  /* kısa ok da ok gibi görünsün: boyu kalınlığına yetmiyorsa bütünüyle küçülür */
  function okCiz(ok, w, x, y, dx, dy, al) { var L = Math.hypot(dx, dy), k = Math.min(1, L / (w * 1.9)); al = (al === undefined ? 1 : al) * A.sinir((L - 6) / 9, 0, 1); if (al < .02) { ok.ciz(0, 0, 0, 0); return; } ok.ciz(x, y, dx / k, dy / k); if (k < 1) ver(ok.g, { transform: ok.g.getAttribute('transform') + ' scale(' + k.toFixed(3) + ')' }); ver(ok.g, { opacity: al.toFixed(3) }); }
  function gokYazi(ust, x, y, m, b, o) { return ver(A.yazi(ust, x, y, m, { b: b, k: 700, renk: '#fff', yer: o && o.yer }), { 'paint-order': 'stroke', stroke: GECE, 'stroke-width': b * .4, 'stroke-linejoin': 'round' }); }
  var no = 0;
  function pano(ust, x, y, w, h) { var k = 'ep' + (++no), g = el('g', { transform: 'translate(' + x + ' ' + y + ')' }, ust); el('rect', { width: w, height: h, rx: 14, fill: GECE }, g); el('rect', { width: w, height: h, rx: 14 }, el('clipPath', { id: k }, g)); var ic = el('g', { 'clip-path': 'url(#' + k + ')' }, g); return { g: g, ic: ic, x: x, y: y, w: w, h: h }; }
  /* yan yana ya da (dik telefonda) alt alta iki pano */
  function ikiPano(svg, V, p) { p = p || .5; var b = 14; return V.dik ? [pano(svg, 0, 0, V.w, V.h * p - b / 2), pano(svg, 0, V.h * p + b / 2, V.w, V.h * (1 - p) - b / 2)] : [pano(svg, 0, 0, V.w * p - b / 2, V.h), pano(svg, V.w * p + b / 2, 0, V.w * (1 - p) - b / 2, V.h)]; }

  /* ================= HAREKET ================= */
  /* başı ve sonu yumuşak, ortası aynı süratte ilerleme */
  function yuru(u) { var r = .1; u = A.sinir(u, 0, 1); return u < r ? u * u / (2 * r) / (1 - r) : u > 1 - r ? 1 - (1 - u) * (1 - u) / (2 * r) / (1 - r) : (u - r / 2) / (1 - r); }
  /* yinelenen genişleme. o: { bekle, sure, kal: sonunda kaç saniye durur, tek: baştan oynamaz, yeni: her turun başında }. D.p: 0..1 ilerleme, D.al: görünürlük; başa dönüş kararıp açılarak olur */
  function Dongu(o) {
    var D = { t: 0, p: 0, al: 1, tur: 0 }; D.bas = function () { D.t = 0; D.p = 0; D.al = 1; D.ac = 1; }; D.bas(); D.son = function () { D.t = o.bekle + o.sure; D.p = 1; D.al = 1; D.ac = 1; };
    D.yenile = function () { D.t = Math.max(D.t, o.bekle + o.sure + o.kal); D.zor = true; };
    D.kare = function (dt) {
      D.ac = Math.min(1, D.ac + dt / .35); D.t += dt; var z = D.t - o.bekle - o.sure - o.kal; if (o.tek && !D.zor && z > 0) { D.t -= z; z = 0; }
      if (z <= 0 && !D.zor) { D.p = yuru((D.t - o.bekle) / o.sure); D.al = D.ac; return; } D.al = Math.min(D.al, 1 - z / .35); if (z >= .35) { D.t = 0; D.p = 0; D.al = 0; D.ac = 0; D.zor = false; D.tur++; if (o.yeni) o.yeni(D.tur); }
    };
    return D;
  }
  /* bir küme galaksi: L [[x, y, biçim]], s piksel. o.iz: eski yerleri soluk kalır, o.ok: 'hiz' (sarı, gittiği yöne) ya da 'yol' (açık gri, eski yerinden yenisine) */
  function Kume(ust, L, s, o) {
    o = o || {}; var g = el('g', {}, ust), alt = el('g', {}, g), iz = o.iz ? L.map(function (q) { return bicimli(alt, q[2]); }) : [], okl = L.map(function () { return A.ok(alt, o.ok === 'yol' ? YOL : R.sari, o.w || 11); }), G = L.map(function (q) { return bicimli(g, q[2]); }), K = { g: g, yer: [], G: G };
    alt.setAttribute('class', 'oklar');
    /* cx, cy: evin a = 1 iken yeri hesaplanan sıfır noktası; ev yerinde durur */
    K.ciz = function (cx, cy, ev, a, al, boy) {
      var X = L[ev][0], Y = L[ev][1], r = EB * s * (o.r || 1), acik = Math.min(1, Math.max(0, a - 1) / .06); K.yer = L.map(function (q, i) {
        var x0 = cx + q[0] * s, y0 = cy + q[1] * s, x = cx + (X + (q[0] - X) * a) * s, y = cy + (Y + (q[1] - Y) * a) * s, dx = q[0] - X, dy = q[1] - Y, d = Math.hypot(dx, dy) || 1, b; G[i].koy(x, y, r, rgb(DOGAL), al);
        if (iz[i]) iz[i].koy(x0, y0, r, ESKI, i === ev ? 0 : al * acik * .8);
        if (o.ok === 'yol') { b = Math.hypot(x - x0, y - y0) - r * .75; okCiz(okl[i], o.w || 11, x0, y0, i === ev || b < 0 ? 0 : dx / d * b, i === ev || b < 0 ? 0 : dy / d * b, al); }
        else if (o.ok) { b = i === ev ? 0 : (boy === undefined ? .3 : boy) * d * s; okCiz(okl[i], o.w || 11, x + dx / d * (r + 5), y + dy / d * (r + 5), dx / d * b, dy / d * b, al); }
        return [x, y];
      }); return K.yer;
    };
    return K;
  }

  /* ---- 1. Kapak ve 11. Kapanış: uçsuz bucaksız galaksiler, araları açılıyor. Her turda resmin duran noktası başka yerdedir. Kapanışta ev işareti her turda başka bir galaksidedir ---- */
  function gokyuzu(kok, igneli) {
    var svg = resim(kok), w, h, s, ag, arka, D = Dongu({ bekle: 1.2, sure: igneli ? 9 : 15, kal: 1.2, yeni: kur }), nd, mrk, tur = 0, isaret, NOK = [[.66, .5], [.9, .32], [.5, .74], [.78, .7]];
    /* yazıların ve alt satırın ardından galaksi geçmez: oraya yaklaşan söner */
    var kut = []; function perde(x, y) { var k = 1; kut.forEach(function (q) { k = Math.min(k, A.sinir((Math.hypot(Math.max(q[0] - x, 0, x - q[2]), Math.max(q[1] - y, 0, y - q[3])) - s * .3) / (s * .5), 0, 1)); }); return k; }
    function kur(n) {
      if (n !== undefined) tur = n; ag.textContent = ''; nd = []; var q = NOK[tur % 4], c = 1.8, i, j, en = 1e9, m = A.dik() ? [[.5, .62], [.72, .5], [.3, .74], [.6, .82]][tur % 4] : q; mrk = [m[0] * w, m[1] * h];
      for (i = -Math.ceil(w / s / c) - 1; i <= w / s / c + 1; i++) for (j = -Math.ceil(h / s / c) - 1; j <= h / s / c + 1; j++) { var I = i + tur * 11, x = (i + (h3(I, j, 1) - .5) * .5) * c, y = (j + (h3(I, j, 2) - .5) * .5) * c, X = mrk[0] + x * s, Y = mrk[1] + y * s; if (X < -s || X > w + s || Y < -s || Y > h + s) continue; nd.push({ x: x, y: y, r: .7 + .45 * h3(I, j, 4), g: bicimli(ag, Math.floor(h3(I, j, 3) * 8)) }); }
      if (igneli) { var e; nd.forEach(function (z) { var u = Math.hypot(z.x, z.y); if (u < en && perde(mrk[0] + z.x * s, mrk[1] + z.y * s) === 1) { en = u; e = z; } }); if (e) { mrk[0] += e.x * s; mrk[1] += e.y * s; var ex = e.x, ey = e.y; nd.forEach(function (z) { z.x -= ex; z.y -= ey; }); } }
    }
    function ciz() {
      var a = 1 + .6 * D.p, L = nd.map(function (z) { var x = mrk[0] + z.x * a * s, y = mrk[1] + z.y * a * s; z.g.koy(x, y, EB * s * z.r, rgb(DOGAL), D.al * perde(x, y)); return [x, y]; }); arka.ciz(mrk[0], mrk[1], a, D.al, mrk, 0, L); if (isaret) isaret.yer(mrk[0], mrk[1] - s * .1, D.al, 0);
    }
    return {
      boy: function () {
        var k = svg.parentNode, b = k.getBoundingClientRect(); w = k.clientWidth || 1366; h = k.clientHeight || 768; svg.textContent = ''; ver(svg, { viewBox: '0 0 ' + w + ' ' + h }); s = A.dik() ? w / 5.4 : Math.min(w / 10.5, h / 5.6);
        kut = $$('.soz h1,.soz h2,.soz p,.ek', kok).concat($$('#alt')).map(function (e) { var g = document.createRange(), c; g.selectNodeContents(e); c = (e.id === 'alt' ? e : g).getBoundingClientRect(); return [c.left - b.left, c.top - b.top, c.right - b.left, c.bottom - b.top + (e.id === 'alt' ? 60 : 0)]; }).filter(function (q) { return q[2] > q[0]; });
        arka = Bosluk(svg, w, h, s, { kare: 0, huc: 1.25, r: .085, sil: perde }); ag = el('g', {}, svg); kur(tur); isaret = igneli ? igne(svg, s * .27) : null; ciz();
      },
      git: function () { D.bas(); if (A.az) D.p = .3; ciz(); }, kare: function (dt) { if (A.az) return; D.kare(dt); ciz(); }
    };
  }
  A.sahne('kapak', function (kok) { return gokyuzu(kok, false); });
  A.sahne('kapanis', function (kok) { return gokyuzu(kok, true); });

  /* ---- 2. Gerilen lastik: Çocuk ucunu iki katına çeker, her düğme direğe olan uzaklığının iki katına gider ---- */
  A.sahne('isinma', function (kok) {
    var svg = resim(kok), V, Q, g, kat, lastik, dug, iz, okl, kisi, T, p = 0, D = null, son = '', TA = { bas: .06, son: 1, uzak: 150, yer: function (k) { return { x: Q.x + k * Q.L * 2.12, y: Q.y }; } };
    T = A.tahmin(svg, TA);
    function dugme(ust, r, soru, soluk) { var g = el('g', {}, ust); el('circle', { r: r, fill: soluk ? '#DCE4F0' : soru ? '#fff' : '#9DBCEB', stroke: soluk ? '#A9B6CC' : R.ink, 'stroke-width': r * .2 }, g); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (q) { el('circle', { cx: q[0] * r * .27, cy: q[1] * r * .27, r: r * .12, fill: soluk ? '#A9B6CC' : R.ink }, g); }); if (soru && !soluk) A.sekil(g, 'M0 ' + -r * 1.35 + 'l' + -r * .55 + ' ' + -r * .9 + 'h' + r * 1.1 + 'Z', R.ink, 2); return g; }
    function bas(f, orta, a) { f = ((f % 2) + 2) % 2; return f < 1 ? [orta - a + 2 * a * f, 0] : [orta + a - 2 * a * A.yumusak(f - 1), -a * .45 * Math.sin(PI * (f - 1))]; }
    function ciz() {
      var a = 1 + p, uc = Q.x + Q.L * a, s = Q.s, yol = (uc - Q.x - Q.L) / s, k = Math.sqrt(1 / a), t = Q.k * k, cek = A.sinir(p * 8, 0, 1), f1, f2;
      ver(lastik, { d: 'M' + Q.x + ' ' + (Q.y - t) + 'H' + uc + 'V' + (Q.y + t) + 'H' + Q.x + 'Z' }); dug.forEach(function (d, i) { ver(d, { transform: 'translate(' + (Q.x + Q.L * a * (i + 1) / 4).toFixed(2) + ' ' + Q.y + ')' }); });
      f1 = bas(yol / 34, 0, 17); f2 = bas(yol / 34 + 1, 0, 17); var m = A.cocuk({ ust: '#7259B8', agiz: 1, kal: [-3 - 6 * cek, -47 + 2 * cek], om: [-4 - 16 * cek, -78 + 4 * cek], el: [[32, Q.el - 1], [32, Q.el + 1]], ayak: [[f1[0] - 6, f1[1]], [f2[0] + 4, f2[1]]] }); if (m !== son) { son = m; kisi.firstChild.innerHTML = m; } ver(kisi, { transform: 'translate(' + (uc + 32 * s).toFixed(2) + ' ' + Q.yer + ')' });
      var ol = A.sinir((p - .985) / .015, 0, 1); ver(iz, { opacity: A.sinir(p * 6, 0, 1).toFixed(2) }); okl.forEach(function (o, i) { var x = Q.x + Q.L * (i + 1) / 4, b = ol > 0 ? Q.L * (i + 1) / 4 : 0; okCiz(o, Q.w, x, Q.y + Q.o0 + Q.oa * i, b, 0, ol); });                               // oklar tahmin işaretlerinin altında kalır
    }
    return {
      boy: function () {
        V = tuval(svg, [1240, 320, 460], [480, 280, 360]); var d = V.dik, zem = V.h - (d ? 40 : 60), bo = A.sinir((zem - 24) / 150, 1.6, 2.15); Q = d ? { x: 34, L: 160, s: A.sinir((zem - 24) / 150, 1.3, 1.45), k: 9, r: 12, w: 7, el: -77, yer: zem } : { x: 96, L: 440, s: bo, k: 14, r: 23, w: 5.6 * bo, el: -78, yer: zem }; TA.r = d ? 15 : 10.7 * bo; Q.o0 = TA.r * 2.9 + Q.w * 1.5 + 4; Q.oa = Math.min(13 * Q.s, (-Q.el * Q.s - Q.o0 - Q.w * 1.5 - 2) / 2); Q.y = zem + Q.el * Q.s; son = '';
        el('rect', { x: -900, y: zem, width: V.w + 1800, height: V.h - zem, fill: R.zemin }, svg); A.cizgi(svg, 'M-900 ' + zem + 'H' + (V.w + 900), 5); A.kutu(svg, Q.x - Q.s * 11, Q.y - Q.s * 26, Q.s * 11, zem - Q.y + Q.s * 26, 3, '#C79A5B', 5);
        var bx = Q.x + Q.L * 2, f = d ? .62 : 1; A.cizgi(svg, 'M' + bx + ' ' + zem + 'v' + -58 * f, 5); A.sekil(svg, 'M' + bx + ' ' + (zem - 58 * f) + 'l' + 34 * f + ' ' + 12 * f + 'l' + -34 * f + ' ' + 12 * f + 'Z', '#fff', 4);
        iz = el('g', {}, svg); [0, 1, 2].forEach(function (i) { ver(dugme(iz, Q.r * .9, false, true), { transform: 'translate(' + (Q.x + Q.L * (i + 1) / 4) + ' ' + Q.y + ')' }); }); okl = [0, 1, 2].map(function () { return A.ok(svg, YOL, Q.w); });
        kisi = el('g', {}, svg); el('g', { transform: 'scale(' + -Q.s + ' ' + Q.s + ')' }, kisi); lastik = el('path', { fill: '#8CCB9B', stroke: R.ink, 'stroke-width': d ? 3 : 4, 'stroke-linejoin': 'round' }, svg); dug = [0, 1, 2].map(function (i) { return dugme(svg, Q.r, i === 1); }); kat = el('g', {}, svg);
      },
      git: function (k, canli) { p = 0; D = null; if (k) { if (canli) { A.beklet(); D = 0; } else p = 1; } T.ciz(kat); ciz(); },
      kare: function (dt) { if (D === null) return; D += dt * (A.bekler ? 1 : 8); p = yuru(D / 4.2); ciz(); if (D >= 4.2) { D = null; A.goster(); } }
    };
  });

  /* bizim galaksimiz yakından: uca doğru incelen dört kol, ortada çubuk, her yerinde yıldızlar */
  function samanyolu(ust, x, y, r) {
    var g = el('g', { transform: 'translate(' + x + ' ' + y + ') rotate(-12) scale(' + r + ' ' + r * .62 + ')' }, ust), d = ['', ''], i, k, q, u, m, e, a, b; el('circle', { r: 1, fill: rgb(DOGAL), opacity: .13 }, g); el('circle', { r: .72, fill: rgb(DOGAL), opacity: .16 }, g);
    for (k = 0; k < 4; k++) { a = ''; b = ''; for (i = 0; i <= 50; i++) { q = i / 50; m = .26 + .68 * q; u = k * PI / 2 + q * 4.1; e = (k % 2 ? .034 : .062) * (1 - .85 * q) + .008; a += (i ? 'L' : 'M') + ((m + e) * Math.cos(u)).toFixed(3) + ' ' + ((m + e) * Math.sin(u)).toFixed(3); b = 'L' + ((m - e) * Math.cos(u)).toFixed(3) + ' ' + ((m - e) * Math.sin(u)).toFixed(3) + b; } el('path', { d: a + b + 'Z', fill: rgb(DOGAL), opacity: k % 2 ? .5 : .85 }, g); }
    el('path', { d: 'M-.24-.1L.24 .1', stroke: rgb(DOGAL), 'stroke-width': .15, 'stroke-linecap': 'round' }, g); el('circle', { r: .16, fill: '#FFF9EA' }, g);
    for (i = 0; i < 240; i++) { q = Math.sqrt(h3(i, 1, 1)); u = h3(i, 2, 1) * 2 * PI; if (i % 2) u = Math.floor(h3(i, 2, 1) * 4) * PI / 2 + (q * .98 - .26) / .68 * 4.1 + (h3(i, 3, 1) - .5) * .4; m = .2 + .76 * q; e = .0075 * (.6 + h3(i, 4, 1)); a = m * Math.cos(u); b = m * Math.sin(u); d[i % 2] += 'M' + (a - e).toFixed(4) + ' ' + b.toFixed(4) + 'a' + e.toFixed(4) + ' ' + (e * 1.6).toFixed(4) + ' 0 1 0 ' + (2 * e).toFixed(4) + ' 0a' + e.toFixed(4) + ' ' + (e * 1.6).toFixed(4) + ' 0 1 0 ' + (-2 * e).toFixed(4) + ' 0Z'; }
    el('path', { d: d[0], fill: '#fff', opacity: .75 }, g); el('path', { d: d[1], fill: '#fff' }, g);
  }

  /* ---- 3. Bizden uzaklaşan galaksiler; Devam bizim galaksimizi büyütüp gösterir ---- */
  var BIZ = [[0, 0, 0], [-2.15, .72, 1], [-4.1, -.55, 2], [1.75, -.85, 3], [2.35, .8, 4], [4.3, -.15, 5], [-1.35, -1.05, 6]], BIZD = [[0, 0, 0], [-1.45, -1.1, 1], [1.5, -1.25, 3], [1.55, .95, 4], [-1.6, 1.2, 2]];
  A.sahne('biz', function (kok) {
    var svg = resim(kok), V, P, Z, K, isaret, ad, D = Dongu({ bekle: 1, sure: 9, kal: 1.2 }), L;
    function kur(k) {
      svg.textContent = ''; var iki = k ? ikiPano(svg, V, V.dik ? .5 : .56) : [pano(svg, 0, 0, V.w, V.h)], s = V.dik ? 74 : Math.min(108, V.h / 3.4), b = V.dik ? 20 : 30; P = iki[0]; L = V.dik ? BIZD : BIZ; P.s = s; Z = Bosluk(P.ic, P.w, P.h, s, { kal: 1.6 }); K = Kume(P.ic, L, s, { ok: 'hiz', w: V.dik ? 8 : 12 }); isaret = igne(P.ic, V.dik ? 14 : 23); ad = gokYazi(P.ic, P.w / 2, P.h / 2 + EB * s * .75 + b * 1.15, 'bizim galaksimiz', b);
      if (!k) return; var q = iki[1], r = Math.min(q.w * .43, q.h * .66), c = [q.w / 2 - (V.dik ? 10 : 0), q.h * .52]; samanyolu(q.ic, c[0], c[1], r); var gx = c[0] + r * .44, gy = c[1] - r * .3, tx = q.w - (V.dik ? 16 : 24), ty = V.dik ? 30 : 48; A.cizgi(q.ic, 'M' + (gx + 8) + ' ' + (gy - 9) + 'L' + (tx - b * 1.6) + ' ' + (ty + b * .45), 3, '#fff'); el('circle', { cx: gx, cy: gy, r: V.dik ? 5 : 8, fill: R.sari, stroke: R.ink, 'stroke-width': 3 }, q.ic); gokYazi(q.ic, tx, ty, 'Güneş', b, { yer: 'end' });
    }
    function ciz() { var a = 1 + .42 * D.p, cx = P.w / 2, cy = P.h / 2, y = K.ciz(cx, cy, 0, a, D.al, .2); Z.ciz(cx, cy, a, D.al, [cx, cy], 0, y); isaret.yer(cx, cy - P.s * .1, 1, 0); ver(ad, { opacity: 1 }); }
    return { boy: function () { V = tuval(svg, [1240, 330, 450], [480, 400, 480]); kur(A.k); ciz(); }, git: function (k) { kur(k); if (A.az) D.p = .3; ciz(); }, kare: function (dt) { if (A.az) return; D.kare(dt); ciz(); } };
  });

  /* ---- 4. Uzak olan daha hızlı uzaklaşır: Aradaki kare sayısı değişmez, her kare büyür. Sonra çocuk galaksileri koyar, uzayı kendi gerer ---- */
  A.sahne('uzak', function (kok) {
    var svg = resim(kok), V, P, Z, Q, G, iz, okl, isaret, D = null, a = 1, yer = ilk(), elle = false, tut, hal = [], tutG, cizgi, perde = 1, don = null;
    function ilk() { return A.dik() ? [1.4, 3.6] : [2, 5]; }
    function yy(i) { return Q.y + (i ? .72 : -.72) * Q.s * (V.dik ? 1.35 : 1); }
    function ciz() {
      var engel = [[Q.x, Q.y]]; [0, 1].forEach(function (i) {
        var x0 = Q.x + yer[i] * Q.s, x = Q.x + yer[i] * Q.s * a, y0 = yy(i), y = Q.y + (y0 - Q.y) * a, r = EB * Q.s, b = Math.hypot(x - x0, y - y0), k = Math.max(0, b - r * .8) / (b || 1); G[i].koy(x, y, r, rgb(DOGAL), perde); iz[i].koy(x0, y0, r, ESKI, A.sinir((a - 1) / .06, 0, 1) * .8 * perde); okCiz(okl[i], Q.w, x0, y0, (x - x0) * k, (y - y0) * k, perde); engel.push([x, y]);
        ver(tutG[i], { transform: 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')' }); tutG[i].style.display = elle ? '' : 'none';
      }); Z.ciz(Q.x, Q.y, a, 1, [Q.x, Q.y], 0, engel); isaret.yer(Q.x, Q.y - Q.s * .1, 1, 0); var hx = Q.x + Q.son * Q.s * a; tut.style.display = cizgi.style.display = elle ? '' : 'none'; ver(tut, { transform: 'translate(' + hx.toFixed(1) + ' ' + Q.ty + ')' }); ver(cizgi, { d: 'M' + hx.toFixed(1) + ' 0V' + V.h });
    }
    function uzat(v) { a = A.sinir(v, 1, Q.en); ciz(); }
    return {
      boy: function () {
        V = tuval(svg, [1240, 290, 400], [480, 340, 460]); P = pano(svg, 0, 0, V.w, V.h); var d = V.dik, i; Q = d ? { x: 46, s: 66, son: 4.2, w: 9, r: 17 } : { x: 104, s: 105, son: 6.3, w: 12, r: 24 }; Q.en = (V.w - Q.x - (d ? 24 : 36)) / Q.son / Q.s; Q.y = V.h * .47; Q.ty = V.h - (d ? 34 : 36);
        Z = Bosluk(P.ic, V.w, V.h, Q.s, { kal: d ? 2 : 3 }); cizgi = A.cizgi(P.ic, '', d ? 3 : 4, ACIK); iz = [bicimli(P.ic, 2), bicimli(P.ic, 0)]; okl = [0, 1].map(function () { return A.ok(P.ic, YOL, Q.w); }); G = [bicimli(P.ic, 2), bicimli(P.ic, 0)]; el('g', {}, P.ic); bicimli(P.ic, 5).koy(Q.x, Q.y, EB * Q.s, rgb(DOGAL), 1); isaret = igne(P.ic, d ? 13 : 23);
        tutG = [0, 1].map(function (i) { var g = el('g', { 'class': 'yildizli' }, P.ic); el('circle', { r: Math.max(EB * Q.s + 8, V.par / 2), fill: 'transparent' }, g); el('circle', { r: EB * Q.s + (d ? 4 : 7), fill: 'none', stroke: R.tut, 'stroke-width': d ? 3 : 5 }, g); function koy(k) { yer[i] = A.sinir(k, i ? 1.1 : 1.1, Q.son - .1); ciz(); } var fark = 0; return A.tut(svg, g, { ad: i ? 'Alttaki galaksi' : 'Üstteki galaksi', al: function (x) { don = null; if (x) fark = x - Q.x - yer[i] * Q.s * a; }, cek: function (x) { koy((x - fark - Q.x) / a / Q.s); }, tus: function (q) { koy(yer[i] + q * .25); } }); });
        tut = el('g', {}, P.ic); el('circle', { r: Math.max(Q.r + 6, V.par / 2), fill: 'transparent' }, tut); el('circle', { r: Q.r, fill: R.tut, stroke: R.ink, 'stroke-width': 4 }, tut); el('path', { d: 'M-10 0H10M-5-5-11 0-5 5M5-5 11 0 5 5', transform: 'scale(' + Q.r / 20 + ')', fill: 'none', stroke: R.ink, 'stroke-width': 3.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, tut); A.tut(svg, tut, { ad: 'Uzayı ger', al: function () { don = null; }, cek: function (x) { uzat((x - Q.x) / Q.son / Q.s); }, tus: function (q) { uzat(a + q * .08); } });
        a = Math.min(a, Q.en); ciz();
      }, cik: function () { elle = false; yer = ilk(); a = 1; D = null; don = null; perde = 1; },
      git: function (k, canli) { if (k < 2) { elle = false; yer = ilk(); a = 1; perde = 1; don = null; D = null; if (k) { if (canli) D = 0; else a = Q.en; } } else if (!elle) { elle = true; D = null; if (canli && a > 1.001) don = 0; else a = 1; } ciz(); },
      kare: function (dt) {
        if (D !== null) { D += dt; a = 1 + (Q.en - 1) * yuru(D / 3.6); if (D > 3.6) D = null; ciz(); }
        if (don !== null) { var e = don; don += dt / .3; if (e < 1 && don >= 1) a = 1; perde = Math.abs(1 - Math.min(2, don)); if (don >= 2) { don = null; perde = 1; } ciz(); } else if (perde < 1) { perde = 1; ciz(); }                                 // gösteriden denemeye: kararıp açılır, geriye büzülmez
      }
    };
  });

  /* ---- 5. Aynı galaksiler iki ayrı evden. Sonra çocuk evini kendi seçer: ev değişince aynı genişleme o evden baştan oynar ---- */
  /* yerler: Hangi galaksi ev olursa olsun büyüme bitince bütün galaksiler ve okların ucu resmin içindedir. BUY: ne kadar büyür (iki resim, tek resim) */
  var KOY = [[-.95, -.15, 0], [.95, .1, 2], [.05, -.9, 1], [1.8, -.85, 4], [0, 1, 3], [-1.8, .9, 5]], GEN = [[-2.15, .55, 0], [-3, -.6, 5], [-.6, -.8, 1], [.25, .35, 3], [1.35, -.7, 2], [2.4, .75, 4], [3.65, 0, 6]], GEND = [[-.4, -.5, 1], [-1.2, .6, 0], [.1, .9, 3], [1.3, .25, 2], [.85, -1.2, 5]], BUY = [.5, .4];
  A.sahne('ev', function (kok) {
    var svg = resim(kok), V, P = [], D, k0 = 0, sec = 0, tasi = null, ig, elle, L, once = null, gec = 1;
    function ekran(p, L, s, ev, w) { p.s = s; p.L = L; p.ev = ev; p.cx = p.w / 2; p.cy = p.h / 2; p.Z = Bosluk(p.ic, p.w, p.h, s, { kal: 2 }); p.K = Kume(p.ic, L, s, { ok: 'yol', iz: true, w: w }); }
    function kur() {
      svg.textContent = ''; var d = V.dik, i; if (k0 < 2) { P = ikiPano(svg, V); P.forEach(function (p, n) { var s = Math.min(p.w / 7.6, p.h / 4.05); ekran(p, KOY, s, n, d ? 5.5 : 8); p.ig = igne(p.ic, s * .26); }); return; }
      P = [pano(svg, 0, 0, V.w, V.h)]; var p = P[0], s = d ? Math.min(V.w / 5.6, V.h / 5.1) : Math.min(V.w / 13.6, V.h / 3.7), ir = d ? 16 : Math.min(27, s * .29); L = d ? GEND : GEN; if (sec >= L.length) sec = 0; ekran(p, L, s, sec, d ? 7 : 9.5);
      L.forEach(function (q, i) { var g = el('circle', { cx: 0, cy: 0, r: Math.max(EB * s + 8, V.par / 2), fill: 'transparent', style: 'cursor:pointer', 'class': 'yer' }, p.ic); g.onclick = function () { tasin(i); }; p.K.G[i].dok = g; });
      ig = p.ig = igne(p.ic, ir, R.tut); el('circle', { cx: 0, cy: -ir * 1.95, r: Math.max(ir + 5, V.par / 2), fill: 'transparent' }, ig.g);
      A.tut(svg, ig.g, { ad: 'Evin yeri', esik: 4, al: function (x, y) { var q = p.pin; tasi = x || y ? { x: q[0], y: q[1], dx: x - q[0], dy: y - q[1] } : null; }, cek: function (x, y) { if (tasi) { tasi.x = A.sinir(x - tasi.dx, 10, V.w - 10); tasi.y = A.sinir(y - tasi.dy, ir * 2, V.h); } }, tus: function (q) { tasin((sec + q + L.length) % L.length); }, koy: function () { if (!tasi) return; var en = 1e9, k = sec; p.K.yer.forEach(function (q, i) { var u = Math.hypot(q[0] - tasi.x, q[1] - tasi.y); if (u < en) { en = u; k = i; } }); once = [tasi.x, tasi.y]; gec = 0; tasi = null; tasin(k, true); } });
    }
    function tasin(k, zorla) { if (k === sec && !zorla) return; if (!zorla) { once = P[0].pin; gec = 0; } if (k === sec) return; sec = k; D.yenile(); }                            // işaret o anda çizildiği yerden yola çıkar
    function yenile() { if (k0 >= 2) P[0].ev = sec; }
    function ciz() {
      P.forEach(function (p) {
        var a = 1 + BUY[k0 < 2 ? 0 : 1] * D.p, q = p.L[p.ev], y = p.K.ciz(p.cx, p.cy, p.ev, a, D.al), e = y[p.ev], x, z, m; p.Z.ciz(p.cx + q[0] * (1 - a) * p.s, p.cy + q[1] * (1 - a) * p.s, a, D.al, e, 0, y); if (k0 < 2) { p.ig.yer(e[0], e[1] - p.s * .1, 1, 0); return; }
        p.L.forEach(function (_, i) { ver(p.K.G[i].dok, { cx: y[i][0].toFixed(1), cy: y[i][1].toFixed(1) }); }); m = p.L[sec]; x = p.cx + m[0] * p.s; z = p.cy + m[1] * p.s - p.s * .1; if (P[0].ev !== sec) { var h = y[sec]; x = ara(x, h[0], D.al); z = ara(z, h[1] - p.s * .1, D.al); }
        if (tasi) { x = tasi.x; z = tasi.y; } else if (once) { var g = A.yumusak(gec); x = ara(once[0], x, g); z = ara(once[1], z, g); if (gec >= 1) once = null; } p.pin = [x, z]; p.ig.yer(x, z, 1, 0);
      });
    }
    return {
      boy: function () { V = tuval(svg, [1240, 300, 420], [480, 380, 480]); if (!D) D = Dongu({ bekle: .4, sure: 3.6, kal: 99999, yeni: yenile }); kur(); ciz(); }, cik: function () { k0 = 0; sec = 0; tasi = null; once = null; },
      git: function (k, canli) {
        var e = k0; k0 = k; if (k < 2) { D = Dongu({ bekle: k ? .3 : 1e6, sure: 3.6, kal: 1e6, yeni: yenile }); if (k && !canli) D.son(); if (e >= 2 || !k) { kur(); } }
        else if (e < 2) { sec = 0; D = Dongu({ bekle: 1, sure: 3.6, kal: 4, yeni: yenile }); if (A.az && !canli) D.son(); kur(); } ciz();
      },
      kare: function (dt) { if (gec < 1) gec = Math.min(1, gec + dt / .3); if (!tasi) D.kare(dt); ciz(); }
    };
  });

  /* ---- 6. Işık yoldayken uzay genişler: Dalganın her tepesi ışık hızıyla gider, tepelerin arası uzayla birlikte açılır. Renk dalganın boyundan okunur ---- */
  var TAYF = [[450, [92, 140, 255]], [495, [84, 196, 232]], [530, [112, 208, 140]], [575, [255, 224, 102]], [605, [250, 166, 84]], [640, [240, 88, 88]], [680, [226, 62, 84]]];
  function dalgaRengi(b) { for (var i = 1; i < 6 && b > TAYF[i][0]; i++); return rgb(karis(TAYF[i - 1][1], TAYF[i][1], A.sinir((b - TAYF[i - 1][0]) / (TAYF[i][0] - TAYF[i - 1][0]), 0, 1))); }
  A.sahne('isik', function (kok) {
    var svg = resim(kok), V, P, Z, Q, src, dalga, isaret, ornek, D, BU = .5, bizim;
    /* a: uzay; bas: dalganın önü evden ne kadar uzakta (genişlemeyen ölçüyle). dalga boyu genişlemeyen ölçüyle hep aynıdır, resimde a katı görünür */
    function yol(x0, a, bas, son, y, kes) { var d = '', c, i, n = 90, u, X, k, c0 = Math.max(0, bas), c1 = Math.min(kes, son); if (c1 - c0 < 1) return ''; for (i = 0; i <= n; i++) { c = c0 + (c1 - c0) * i / n; u = (c - bas) / (son - bas); k = Math.pow(Math.max(0, Math.sin(PI * u)), .7); X = x0 - c * a; d += (d ? 'L' : 'M') + X.toFixed(1) + ' ' + (y + Q.g * k * Math.sin((c - bas) / Q.b * 2 * PI)).toFixed(1); } return d; }
    function ciz() {
      var p = D.p, a = 1 + BU * p, C = (Q.d + Q.p) * BU / Math.log(1 + BU), on = Q.d - C * Math.log(a) / BU, g = A.k ? D.al : 1, vardi = A.sinir((p - .985) / .015, 0, 1) * g, uz = Q.x - Q.d * a, c = karis(DOGAL, KIZIL, .62 * A.sinir((p - .86) / .14, 0, 1)); src.koy(uz, Q.y, Q.r, rgb(c), g); Z.ciz(Q.x, Q.y, a, g, [Q.x, Q.y], 0, [[uz, Q.y], [Q.x, Q.y]]);
      ver(dalga, { d: A.k && p > 0 && p < 1 ? yol(Q.x, a, on, on + Q.p, Q.y, Q.d) : '', stroke: dalgaRengi(450 * a) }); isaret.yer(Q.x, Q.y - Q.r * .2, 1, 0); ver(ornek, { opacity: vardi.toFixed(3) }); bizim.koy(Q.x, Q.y, Q.r * .9, rgb(DOGAL), 1);
    }
    return {
      boy: function () {
        V = tuval(svg, [1240, 330, 440], [480, 380, 470]); P = pano(svg, 0, 0, V.w, V.h); var d = V.dik; Q = d ? { x: 418, d: 222, p: 118, b: 24, g: 20, y: V.h * .33, r: 32, k: 5.5, yz: 20 } : { x: 1120, d: 640, p: 260, b: 50, g: 30, y: V.h * .34, r: 54, k: 9, yz: 30 };
        Z = Bosluk(P.ic, V.w, V.h, d ? 42 : 90, { kal: d ? 2 : 2.5, huc: 2.2, sil: function (x, y) { return y > V.h * .56 && x > V.w * (d ? 0 : .2) && x < V.w * (d ? 1 : .86) ? 0 : 1; } }); dalga = A.cizgi(P.ic, '', Q.k, '#fff'); src = bicimli(P.ic, 0); bizim = bicimli(P.ic, 5); isaret = igne(P.ic, d ? 14 : 24);
        ornek = el('g', {}, P.ic); var x1 = d ? 150 : 520, y1 = V.h * (d ? .68 : .7), y2 = V.h * .88, x2 = d ? 134 : 490; [[y1, 1, 'yola çıkarken'], [y2, 1 + BU, 'bize varınca']].forEach(function (q) { gokYazi(ornek, x2, q[0] + Q.yz * .36, q[2], Q.yz, { yer: 'end' }); var m = '', i; for (i = 0; i <= 72; i++) m += (i ? 'L' : 'M') + (x1 + i / 72 * 4 * Q.b * q[1] * (d ? 1.35 : 1.4)).toFixed(1) + ' ' + (q[0] - Q.g * .72 * Math.sin(i / 72 * 8 * PI)).toFixed(1); ver(A.cizgi(ornek, m, Q.k), { stroke: dalgaRengi(450 * q[1]) }); });
        if (!D) D = Dongu({ bekle: 0, sure: 6, kal: 9 }); ciz();
      },
      git: function (k, canli) { if (canli && k === 2) return; D = Dongu({ bekle: k ? .2 : 1e6, sure: 6, kal: 9 }); if (k === 2 || (k && !canli)) D.son(); ciz(); }, kare: function (dt) { if (!A.k) return; D.kare(A.k === 2 && !D.tur && D.p < 1 ? dt * 6 : dt); ciz(); }                               // erken Özetle: ışık çabucak varır, cümle resmin önüne geçmez
    };
  });

  /* ---- zaman çizgisi: solu geçmiş, sağı gelecek. Evrenin başı ya da sonu pencerenin içindeyse çizgi orada biter, ucunda sıcak bir nokta vardır ---- */
  function Zaman(ust, w, y, h, b, sonra) {
    var g = el('g', {}, ust), pay = b * 4.6; el('rect', { x: 0, y: y, width: w, height: h, fill: '#121A33' }, g); A.yazi(g, b * .8, y + h / 2 + b * .35, 'geçmiş', { b: b, renk: ACIK, yer: 'start' }); A.yazi(g, w - b * .8, y + h / 2 + b * .35, 'gelecek', { b: b, renk: ACIK, yer: 'end' });
    var x0 = pay + b * .4, x1 = w - pay - b * .8, o = (x1 - x0) / (ONCE + (sonra || SONRA)), hat = A.cizgi(g, '', Math.max(3, b * .16), ESKI), simdi = x0 + ONCE * o, Y = y + h / 2, uc = [0, 1].map(function () { return el('circle', { r: b * .34, fill: '#FFE9B8', stroke: '#F0964E', 'stroke-width': b * .16 }, g); }); var bu = ver(A.yazi(g, simdi, Y + b * .35, 'bugün', { b: b, k: 700, renk: '#fff' }), { 'paint-order': 'stroke', stroke: '#121A33', 'stroke-width': b * .5 });
    return { g: g, an: function (t) { ver(bu, { opacity: A.sinir((Math.abs(t * o) - b * 2.5) / (b * .35), 0, 1).toFixed(2) }); }, y: Y, x: function (t) { return simdi + t * o; }, t: function (x) { return (x - simdi) / o; }, kur: function (U) { var t1 = Math.min(U.t1, sonra || SONRA); ver(hat, { d: 'M' + (simdi + U.t0 * o) + ' ' + Y + 'H' + (simdi + t1 * o) }); [[U.bas, U.t0], [U.son && t1 === U.t1, t1]].forEach(function (q, i) { uc[i].style.display = q[0] ? '' : 'none'; ver(uc[i], { cx: simdi + q[1] * o, cy: Y }); }); } };
  }

  /* ---- 7. Film geriye sarılır: Uzay her yerde birden sıkışır, ısınır ---- */
  A.sahne('film', function (kok) {
    var svg = resim(kok), V, P, Q, U = Uzay(.12, .0072, 0), F, Z, S, G, D, t = 0, al = 1, bas, C, tt = 0, basla = 0, YER = { x: [], y: [] }, IL = 5; (function () { for (var i = -6; i <= 6; i++) for (var j = -2; j <= 2; j++) { YER.x.push(i * 2.05 + (i || j ? (h3(i, j, 31) - .5) * .95 : 0) + (j % 2) * .7); YER.y.push(j * 1.75 + (i || j ? (h3(i, j, 32) - .5) * .8 : .15)); } })();
    F = Film({ x: YER.x, y: YER.y, n: YER.x.length, ev: 32, H: .12, K: .0072, L: 0, G: 0 }, U);
    function ciz() {
      var q = F.hal(t), k = belir(q.a), y = q.L.map(function (g, i) { var x = Q.cx + g.x * Q.s, z = Q.cy + g.y * Q.s, disari = x < -Q.s || x > V.w + Q.s || z < -Q.s || z > Q.cy * 2 + Q.s; G[i].koy(x, z, disari ? 0 : EB * Q.s * boyu(q.a), rgb(DOGAL), k * al); return [x, z]; }); Z.ciz(Q.cx + q.ox * Q.s, Q.cy + q.oy * Q.s, q.a, k * al, y[32], 0, y); S.ciz(isi(q.a), tt); ver(bas, { transform: 'translate(' + C.x(t).toFixed(1) + ' ' + C.y + ')' }); C.an(t);
    }
    return {
      boy: function () {
        V = tuval(svg, [1240, 330, 450], [480, 380, 480]); P = pano(svg, 0, 0, V.w, V.h); var d = V.dik, hz = d ? 44 : 60, h = V.h - hz; Q = { s: d ? 70 : Math.min(108, h / 3.1), cx: V.w / 2, cy: h / 2 }; Z = Bosluk(P.ic, V.w, h, Q.s, { kal: 2 }); G = YER.x.map(function (_, i) { return bicimli(P.ic, i); }); S = Sicak(P.ic, V.w, h, Q.s * 1.15);
        C = Zaman(P.ic, V.w, h, hz, d ? 20 : 30, 14); C.kur(U); bas = el('g', {}, P.ic); el('circle', { r: d ? 12 : 17, fill: '#fff', stroke: R.ink, 'stroke-width': 4 }, bas); ciz();
      },
      git: function (k, canli) { if (canli && k === 1) { al = 1; basla = 0; } else if (canli && k === 2) { if (t > U.t0 + .001) A.beklet(); } else { t = k ? U.t0 : 0; al = 1; } ciz(); },
      kare: function (dt) {
        tt += dt; if (!A.k) { if (A.az) return; if (al < 1 && t < 1) { al = Math.min(1, al + dt / .35); } if (t < IL) t = Math.min(IL, t + dt * .8 * Math.min(1, (IL - t) * 2 + .05)); else { al -= dt / .35; if (al <= 0) { al = 0; t = 0; } } }
        else if (t > U.t0) { basla = Math.min(1, basla + dt / .5); t = Math.max(U.t0, t - dt * 1.3 * basla * oran(U, t, .48) * (A.k === 2 && !A.bekler ? 8 : 1)); if (t <= U.t0) A.goster(); }
        ciz();
      }
    };
  });

  /* ---- 9. Işık galaksinin resmini taşır: Resim yoldayken galaksi büyür, çocuk eski resmi görür ---- */
  A.sahne('eski', function (kok) {
    var svg = resim(kok), V, P, Q, genc, yasli, kart, gor, t = null, SU = 7, yaz = [], cocuk;
    function yavru(ust) { var g = el('g', {}, ust); [[0, 0, .55, .8], [-.5, .28, .36, .55], [.48, -.3, .4, .55], [.3, .42, .3, .5], [-.32, -.4, .28, .5]].forEach(function (q) { el('circle', { cx: q[0], cy: q[1], r: q[2], fill: rgb(DOGAL), opacity: q[3] }, g); }); return { g: g, koy: function (x, y, r, al) { ver(g, { transform: 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') scale(' + r.toFixed(2) + ')', opacity: al.toFixed(3) }); } }; }
    function ciz() {
      var p = t === null ? 0 : A.sinir(t / SU, 0, 1), b = A.yumusak(p * 1.25), u = yuru(p), r = ara(Q.r0, Q.r1, b), x = ara(Q.x, Q.uc[0], u), y = ara(Q.y, Q.uc[1], u), v = A.sinir((p - .93) / .07, 0, 1), kk = 1 - .75 * A.yumusak((p - .84) / .14); genc.koy(Q.x, Q.y, ara(Q.r0, r, .4), 1 - A.sinir(b * 1.9 - .2, 0, 1)); yasli.koy(Q.x, Q.y, r, rgb(DOGAL), A.sinir(b * 1.7 - .35, 0, 1));
      ver(kart, { transform: 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') scale(' + kk.toFixed(3) + ')', opacity: (A.sinir(p * 12, 0, 1) * (1 - A.sinir((p - .93) / .05, 0, 1))).toFixed(3) }); gor.koy(Q.gx, Q.gy, Q.r0 * 1.1, v); yaz.forEach(function (z) { ver(z, { opacity: A.sinir((p - .96) / .04, 0, 1).toFixed(3) }); });
    }
    return {
      boy: function () {
        V = tuval(svg, [1240, 340, 450], [480, 380, 480]); P = pano(svg, 0, 0, V.w, V.h); var d = V.dik, i, y = V.h - (d ? 40 : 46), s = d ? 1.05 : 1.55; Q = d ? { x: 96, y: V.h * .42, gx: 392, gy: 74, r0: 22, r1: 76, R: 54, b: 20, px: 318 } : { x: 225, y: V.h * .43, gx: 1096, gy: V.h * .33, r0: 42, r1: 148, R: Math.min(98, V.h * .27), b: 30, px: 900 };
        Bosluk(P.ic, V.w, V.h, d ? 60 : 100, { kare: 0, huc: 1.5, r: .06 }).ciz(20, 20, 1, 1, [0, 0], 0, [[Q.x, Q.y], [Q.x - (d ? 40 : 80), Q.y], [Q.x + (d ? 40 : 80), Q.y], [Q.gx, Q.gy], [Q.px, y - 60]]); el('path', { d: 'M0 ' + (V.h + 9) + 'V' + (y + 14) + 'Q' + V.w * .7 + ' ' + (y + 16) + ' ' + V.w * .8 + ' ' + (y + 2) + 'T' + V.w + ' ' + (y - 3) + 'V' + (V.h + 9) + 'Z', fill: '#3B4A78' }, P.ic);
var gz = [Q.px - 13 * s, y - 99 * s], uc = [gz[0] - 66 * s, gz[1] - 22 * s], or = [ara(gz[0], uc[0], .52), ara(gz[1], uc[1], .52)]; Q.uc = uc; el('path', { d: 'M' + Q.x + ' ' + Q.y + 'L' + uc[0] + ' ' + uc[1], stroke: ESKI, 'stroke-width': d ? 2.5 : 4, 'stroke-dasharray': d ? '1 9' : '1 15', 'stroke-linecap': 'round' }, P.ic); genc = yavru(P.ic); yasli = galaksi(P.ic, 0, -20, .62);
        /* çocuk ve teleskop: mercek ucu gökyüzüne, çocuğun gözü öteki uçta */
        A.cizgi(P.ic, 'M' + or[0] + ' ' + or[1] + 'L' + (or[0] - 20 * s) + ' ' + (y + 6) + 'M' + or[0] + ' ' + or[1] + 'L' + (or[0] + 17 * s) + ' ' + (y + 4) + 'M' + or[0] + ' ' + or[1] + 'V' + (y + 8), 4 * s, '#8C9BB5');
        cocuk = el('g', { transform: 'translate(' + Q.px + ' ' + y + ') scale(' + -s + ' ' + s + ')' }, P.ic); cocuk.innerHTML = A.cocuk({ ust: '#2A9D8F', alt: '#5B6E94', sac: '#7A4A21', uzun: true, agiz: 1, om: [2, -80], el: [[24, -100], [30, -102]] });
        var ac = Math.atan2(uc[1] - gz[1], uc[0] - gz[0]) * 180 / PI, T = el('g', { transform: 'translate(' + gz[0] + ' ' + gz[1] + ') rotate(' + ac + ') scale(' + s + ')' }, P.ic); A.kutu(T, 0, -4, 12, 8, 2, '#8C9BB5', 3); A.kutu(T, 10, -7, 34, 14, 3, '#F3F6FB', 3); A.kutu(T, 42, -10, 28, 20, 4, '#D3DBE8', 3);
        var hx = Q.px + 24 * s, hy = y - 108 * s; [.16, .36, .6].forEach(function (k, i) { var R = Q.R, L = Math.hypot(Q.gx - hx, Q.gy - hy), m = k * (L - R) / L; el('circle', { cx: hx + (Q.gx - hx) * m, cy: hy + (Q.gy - hy) * m, r: (d ? [3, 4, 5.5] : [5, 7, 10])[i], fill: '#fff' }, P.ic); }); el('circle', { cx: Q.gx, cy: Q.gy, r: Q.R, fill: '#121A33', stroke: '#fff', 'stroke-width': d ? 4 : 6 }, P.ic); gor = yavru(P.ic); kart = el('g', {}, P.ic); var k = Q.r0 * 1.5; el('rect', { x: -k, y: -k, width: 2 * k, height: 2 * k, rx: k * .2, fill: '#121A33', stroke: ACIK, 'stroke-width': d ? 3 : 4 }, kart); yavru(kart).koy(0, 0, Q.r0 * .92, 1);
        yaz = [gokYazi(P.ic, Q.x, Q.y + Q.r1 * .72 + Q.b * 1.1, 'şimdiki hâli', Q.b), gokYazi(P.ic, Q.gx, Q.gy + Q.R + Q.b * 1.2, 'gördüğümüz', Q.b)]; ciz();
      },
      git: function (k, canli) { if (canli && k === 2) return; t = k ? (canli ? 0 : SU) : null; ciz(); }, kare: function (dt) { if (t === null || t >= SU) return; t = Math.min(SU, t + dt * (A.k === 2 ? 8 : 1)); ciz(); }
    };
  });

  /* ---- 8 ve 10. Kendi evrenini kur. Galaksiler ve ev işareti sürüklenir; Başlat filmi ileri oynatır, zaman tutamağı geriye de sarar.
     Alan 15,4 birim genişliğinde sayılır; galaksiler ortadaki 12,8'e 3 birimlik yere konur. Film 1,9 kat hızlı oynar; çekimi güçlü, kapanan evren film bitmeden küçülür; az çekimlisi (ilk ayar gibi) büyürken film biter ---- */
  var HIZ = [0, .07, .12, .17], YOG = [0, .011, .035], CEK = [0, .02, .075], KARA = .01, SAYI = [3, 5, 8], EX = 6.4, EY = 1.5, ARALIK = .95, TEMPO = 1.9, OKB = 1.1;
  A.deneme({
    ad: 'Uzay: sürüklenen galaksiler, ev işareti ve zaman çizgisi', bas: 'Başlat',
    sorular: ['Kendi evrenini kur. Kurcala, bak ne oluyor.', 'İki galaksi birleşsin. Kaç yol bulursun?', 'Evren önce büyüsün, sonra küçülsün. Olur mu?', 'Evini taşı. Okların sana baktığı bir ev var mı?', 'Arkadaşına evren kur: Kimler birleşir?'],
    kur: { x: [-1.6, 2.1, -5, 3.2, 5.6, -3.4, .4, 5.9], y: [.3, -.7, -.7, .3, 1, 1.2, 1.4, -1.1], ev: 0, gen: 2, cek: 1, kar: 0, n: 1 },
    kod: [['x', -EX, EX, .1, 8], ['y', -EY, EY, .1, 8], ['ev', 0, 7, 1], ['gen', 0, 3, 1], ['cek', 0, 2, 1], ['kar', 0, 1, 1], ['n', 0, 2, 1]],
    ayar: [{ ad: 'Genişleme', k: 'gen', sec: ['yok', 'yavaş', 'orta', 'hızlı'] }, { ad: 'Çekim', k: 'cek', sec: ['yok', 'az', 'çok'] }, { ad: 'Galaksi', k: 'n', sec: ['3', '5', '8'] }, { ad: 'Karanlık enerji', k: 'kar' }],
    kipirda: function (T) { return function (k) { T.sahne.kipir(k * 3.4); }; },
    sahne: function (T, o) {
      var D = T.D, S = T.sahne = { kip: 0 }, G, svg, kat = {}, t = 0, tut = false, tutG = -1, tasi = null, basla = 0, F = null, U = null, anahtar = '', gor = null, once = null, gec = 1, tt = 0, pin = null, pinO = null, aciP = 0, kilitEv = T.kilitli('ev'), komsu = o.komsu, bekle = .3, saatO = 0, sonAn = 0, kayO = null, kay = [0, 0];
      function sayi() { return SAYI[D.n]; }
      function kilit(i) { return T.kilitli('g' + i); }
      function uzay() { return U || (U = Uzay(HIZ[D.gen], YOG[D.cek], D.kar ? KARA : 0)); }
      function taslak() { var m = T.yazi(); if (!F || anahtar !== m) { anahtar = m; F = Film({ x: D.x.slice(), y: D.y.slice(), n: sayi(), ev: D.ev, H: HIZ[D.gen], G: CEK[D.cek] }, uzay()); } return F; }
      function film() { var f = taslak(); f.yurut(); return f; }                                       // Başlat'a basılınca hazır olsun diye film, kurulum durulunca birkaç kareye bölünerek hesaplanır (S.kare)
      function gecis() { once = gor; gec = 0; pinO = pin; saatO = sonAn; }
      /* şimdiki an için film gerekmez: herkes uzayla birlikte, ev ne kadar uzaksa o kadar hızlı uzaklaşır */
      function hal(t) { if (t) return film().hal(t); var h = HIZ[D.gen], X = D.x[D.ev], Y = D.y[D.ev], L = [], i; for (i = 0; i < sayi(); i++) L.push({ x: D.x[i], y: D.y[i], u: h * (D.x[i] - X), v: h * (D.y[i] - Y), k: 1, o: 1 }); return { a: 1, h: h, ox: 0, oy: 0, L: L }; }
      function X(x) { return G.cx + x * G.s; } function Y(y) { return G.cy + y * G.s; }
      S.uzay = uzay; S.film = film; S.taslak = taslak; S.hal = hal; S.an = function (v) { if (v !== undefined) { t = v; S.ciz(); } return t; }; S.olcu = function () { return G; }; S.kipir = function (v) { if (!v && S.kip > .15 && gor) gecis(); S.kip = v; S.ciz(); };

      /* ---- kurmak: galaksiler üst üste konmaz, sürüklenen ötekinin yanından kayar ---- */
      function sigar(i, x, y) { for (var j = 0; j < sayi(); j++) if (j !== i && Math.hypot(D.x[j] - x, D.y[j] - y) < ARALIK - 1e-6) return false; return true; }
      function yerBul(i, x, y) { var u, a, p, q; for (u = 0; u < 9; u += .1) for (a = 0; a < 40; a++) { p = Math.round(A.sinir(x + u * Math.cos(a * PI / 20), -EX, EX) * 10) / 10; q = Math.round(A.sinir(y + u * Math.sin(a * PI / 20), -EY, EY) * 10) / 10; if (sigar(i, p, q)) return [p, q]; if (!u) break; } return null; }
      function koyG(i, x, y) { var p = yerBul(i, x, y); if (!p) return; var a = T.koy('x', p[0], i), b = T.koy('y', p[1], i); if (a || b) T.degisti('x'); }
      function evYap(i) { if (kilitEv || i >= sayi() || !T.koy('ev', i)) return; T.degisti('ev'); T.soyle('Ev taşındı.'); }
      S.denetle = function (Y) { var n = SAYI[Y.n], i, j; if (Y.ev >= n) return false; for (i = 0; i < n; i++) for (j = 0; j < i; j++) if (Math.hypot(Y.x[i] - Y.x[j], Y.y[i] - Y.y[j]) < ARALIK - .06) return false; };
      S.degis = function (k) {
        U = null; bekle = .15; if (D.ev >= sayi()) D.ev = 0; if (k === 'n') for (var i = 0; i < sayi(); i++) if (!sigar(i, D.x[i], D.y[i])) { var p = yerBul(i, D.x[i], D.y[i]); if (p) { T.koy('x', p[0], i); T.koy('y', p[1], i); } }
        if (k !== 'x' && gor) gecis();
      };

      S.boy = function (g, s) {
        G = g; svg = s; kat = {}; gor = null; pin = null; G.serit = Math.max(2 * G.r + 12, 44); G.gok = G.h - G.serit; G.s = Math.min(G.en / 15.4, G.gok / (2 * (EY + EB + .05))); G.cx = G.en / 2; G.cy = G.gok / 2; G.pr = Math.min(G.r, G.s * .34) * (G.ince ? 1.05 : 1); G.w = A.sinir(G.s * .14, 6.5, 13);
        el('rect', { width: G.en, height: G.gok, fill: GECE }, svg); kat.bos = Bosluk(svg, G.en, G.gok, G.s, { kal: G.ince ? 1.4 : 2 }); kat.iz = el('path', { fill: 'none', stroke: ESKI, 'stroke-width': G.ince ? 1.6 : 2.5, 'stroke-dasharray': G.ince ? '3 4' : '5 7' }, svg); var ok = el('g', { 'class': 'oklar' }, svg); kat.ok = D.x.map(function () { return A.ok(ok, R.sari, G.w); }); var kn = el('g', {}, svg); kat.kenar = D.x.map(function () { return el('path', { d: 'M-.7-.85L.7 0L-.7 .85Z', style: 'display:none', 'stroke-width': .25, 'stroke-linejoin': 'round', stroke: GECE }, kn); }); kat.gal = el('g', {}, svg); kat.sicak = null;
        kat.g = D.x.map(function (_, i) {
          var g = el('g', { 'class': 'yildizli' }, kat.gal), dok = el('circle', { r: Math.max(EB * G.s + 7, 23), fill: 'transparent' }, g), hal = kilit(i) ? null : el('circle', { 'class': 'halkasi', r: EB * G.s + (G.ince ? 3.5 : 6), fill: 'none', stroke: '#fff', 'stroke-opacity': .55, 'stroke-width': G.ince ? 2 : 3 }, g), r = bicimli(g, i), fark = null, basili = false, dikey = false;
          if (i === komsu) kat.komsu = gokYazi(g, 0, EB * G.s + G.yazi * 1.15, 'komşu', G.yazi);
          if (!kilit(i)) {
            T.tut(g, { ad: (i + 1) + '. galaksi', al: function (x, y) { basili = false; tutG = i; var g = gor && gor.L[i] || { x: D.x[i], y: D.y[i] }; fark = x || y ? [x - X(g.x), y - Y(g.y)] : [0, 0]; if (Math.hypot(fark[0], fark[1]) > G.s * 1.2) fark = [0, 0]; kayO = g; kay = [0, 0]; }, cek: function (x, y) { koyG(i, (x - fark[0] - G.cx) / G.s, (y - fark[1] - G.cy) / G.s); if (kayO) { kay = [kayO.x - D.x[i], kayO.y - D.y[i]]; kayO = null; S.ciz(); } }, tus: function (d) { tutG = -1; kayO = null; koyG(i, D.x[i] + (dikey ? 0 : d * .3), D.y[i] - (dikey ? d * .3 : 0)); }, koy: function () { if (gec < 1 && gor) gecis(); tutG = -1; kayO = null; S.ciz(); } });
          } else g.style.cursor = kilitEv ? 'default' : 'pointer';
          /* sürüklemeden dokunmak: ev buraya taşınır */
          g.addEventListener('pointerdown', function () { basili = true; }); g.addEventListener('pointerup', function () { if (basili) evYap(i); basili = false; }); g.addEventListener('pointercancel', function () { basili = false; });
          g.addEventListener('keydown', function (e) { dikey = e.key === 'ArrowUp' || e.key === 'ArrowDown'; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); evYap(i); } }, true);
          return { g: g, hal: hal, r: r, dok: dok };
        });
        kat.olay = gokYazi(svg, 0, 0, 'birleşti', G.yazi); kat.igne = igne(svg, G.pr); if (!kilitEv) {
          el('circle', { cy: -1.95 * G.pr, r: Math.max(G.pr + 5, 22), fill: 'transparent' }, kat.igne.ic); T.tut(kat.igne.g, { ad: 'Ev işareti', al: function (x, y) { tasi = x || y ? { x: pin[0], y: pin[1], dx: x - pin[0], dy: y - pin[1] } : null; }, cek: function (x, y) { if (!tasi) return; tasi.x = A.sinir(x - tasi.dx, 8, G.en - 8); tasi.y = A.sinir(y - tasi.dy, 8, G.gok - 4); var en = 1e9, k = D.ev, i, u; for (i = 0; i < sayi(); i++) { u = Math.hypot(X(D.x[i]) - tasi.x, Y(D.y[i]) - tasi.y); if (u < en) { en = u; k = i; } } if (k !== D.ev) evYap(k); else S.ciz(); }, tus: function (d) { evYap((D.ev + d + sayi()) % sayi()); }, koy: function () { if (tasi) { pinO = [tasi.x, tasi.y]; if (gec >= 1) { once = gor; gec = 0; saatO = sonAn; } } tasi = null; S.ciz(); } });
        } else kat.igne.g.style.pointerEvents = 'none';
        kat.sicak = Sicak(svg, G.en, G.gok, G.s * 1.15); svg.insertBefore(kat.sicak.g, kat.igne.g); kat.zaman = Zaman(svg, G.en, G.gok, G.serit, G.yazi);
        kat.saat = T.tutamak(svg, { yon: 'yatay', ad: 'Zaman', canli: true, esik: 0, al: function () { if (!T.gidiyor) T.basla(); tut = true; }, cek: function (x) { t = A.sinir(kat.zaman.t(x), uzay().t0, uzay().t1); if (Math.abs(t) < .05) t = 0; S.ciz(); }, tus: function (d) { t = A.sinir(t + d * .5, uzay().t0, uzay().t1); S.ciz(); }, koy: function () { tut = false; basla = 0; } }); kat.saat.g.setAttribute('class', 'tutamak saat');
      };
      S.hazir = function () { if (t && gor) gecis(); t = 0; tut = false; basla = 0; kat.zaman.kur(uzay()); };
      S.basla = function () { t = 0; basla = 0; film(); };

      /* gösterilen hâl: kurulum değişince ya da başa alınınca eskisinden yenisine yumuşak geçer; elde tutulan galaksi parmağın altındadır */
      function karisik(p, q, k) {
        var L = [], i, n = Math.max(p.L.length, q.L.length); for (i = 0; i < n; i++) { var a = p.L[i], b = q.L[i]; a = a || { x: b.x, y: b.y, u: b.u, v: b.v, k: 0, o: 1 }; b = b || { x: a.x, y: a.y, u: a.u, v: a.v, k: 0, o: 1 }; L.push({ x: ara(a.x, b.x, k), y: ara(a.y, b.y, k), u: ara(a.u, b.u, k), v: ara(a.v, b.v, k), k: ara(a.k, b.k, k), o: ara(a.o, b.o, k) }); if (i === tutG) { a = L[i]; a.x = kayO ? kayO.x : b.x + kay[0] * (1 - k); a.y = kayO ? kayO.y : b.y + kay[1] * (1 - k); } }
        return { a: ara(p.a, q.a, k), h: ara(p.h, q.h, k), ox: ara(p.ox, q.ox, k), oy: ara(p.oy, q.oy, k), L: L };
      }
      S.ciz = function () {
        if (!G || !kat.saat) return; var an = T.gidiyor ? t : S.kip, q = hal(an), e = A.yumusak(gec), i, d = '', y = [], f, al, hv, x, z; if (gec < 1 && once) q = karisik(once, q, e); gor = q; f = belir(q.a); al = f;
        var kur = !T.gidiyor, E = q.L[D.ev < q.L.length ? D.ev : 0], ex = X(E.x), ey = Y(E.y); for (i = 0; i < 8; i++) {
          var g = q.L[i], n = kat.g[i]; if (!g || g.k < .02) { n.g.style.display = kat.kenar[i].style.display = 'none'; kat.ok[i].ciz(0, 0, 0, 0); continue; } n.g.style.display = ''; x = X(g.x); z = Y(g.y); y.push([x, z]); hv = Math.hypot(g.u, g.v); var dx = g.x - E.x, dy = g.y - E.y, uz = Math.hypot(dx, dy), v = uz > .01 ? (g.u * dx + g.v * dy) / uz : 0, r = EB * G.s * g.k * boyu(q.a);
          ver(n.g, { transform: 'translate(' + x.toFixed(2) + ' ' + z.toFixed(2) + ')' }); n.r.koy(0, 0, r, rgb(isikRengi(v)), al); if (n.hal) n.hal.style.display = kur && !S.kip && i < sayi() ? '' : 'none'; if (n.dok) n.dok.style.display = al > .3 ? '' : 'none';
          var b = hv * OKB * G.s, ok = i === D.ev || hv < .004 ? 0 : A.sinir((g.k - .25) * 3, 0, 1) * al * g.o, ux = hv ? g.u / hv : 0, uy = hv ? g.v / hv : 0, bas = r + (n.hal && kur ? 7 : 3); okCiz(kat.ok[i], G.w, x + ux * bas, z + uy * bas, ok ? ux * b : 0, ok ? uy * b : 0, ok);
          /* resimden çıkan galaksi unutulmasın: kenarda, onun yönünde küçük bir uç kalır */
          var dis = Math.max(-x, x - G.en, -z, z - G.gok) / r, ko = i === D.ev || dis < .5 ? 0 : A.sinir((dis - .5) / 1.2, 0, 1) * A.sinir((g.k - .25) * 3, 0, 1) * al, kn = kat.kenar[i]; kn.style.display = ko > .02 ? '' : 'none';
          if (ko > .02) { var mx = x - ex, my = z - ey, pay = G.yazi * .8, mk = Math.min(mx > 1 ? (G.en - pay - ex) / mx : mx < -1 ? (pay - ex) / mx : 1, my > 1 ? (G.gok - pay - ey) / my : my < -1 ? (pay - ey) / my : 1); ver(kn, { transform: 'translate(' + (ex + mx * mk).toFixed(1) + ' ' + (ey + my * mk).toFixed(1) + ') rotate(' + (Math.atan2(my, mx) * 180 / PI).toFixed(1) + ') scale(' + (G.yazi * .6).toFixed(2) + ')', fill: rgb(isikRengi(v)), opacity: ko.toFixed(2) }); }
          if (an && i < sayi()) { var gx = X(D.x[i]), gy = Y(D.y[i]), rr = EB * G.s * .8; if (i !== D.ev) d += 'M' + (gx - rr).toFixed(1) + ' ' + gy.toFixed(1) + 'a' + rr.toFixed(1) + ' ' + rr.toFixed(1) + ' 0 1 0 ' + (2 * rr).toFixed(1) + ' 0a' + rr.toFixed(1) + ' ' + rr.toFixed(1) + ' 0 1 0 ' + (-2 * rr).toFixed(1) + ' 0Z'; }
        }
        ver(kat.iz, { d: d, opacity: (A.sinir(Math.abs(an) / 1.2, 0, 1) * al * .9).toFixed(2) }); kat.bos.ciz(X(q.ox), Y(q.oy), q.a, al, [ex, ey], q.h, y); kat.sicak.ciz(isi(q.a), tt);
        var pe = [ex, ey - .12 * G.s]; if (tasi) pin = [tasi.x, tasi.y]; else if (gec < 1 && pinO) pin = [ara(pinO[0], pe[0], e), ara(pinO[1], pe[1], e)]; else pin = pe; kat.igne.yer(pin[0], pin[1], Math.max(al, .0), aciP); kat.igne.g.style.display = al > .02 ? '' : 'none';
        /* birleşenlerin yanına kısa bir söz */
        var so = 0, sx = 0, sy = 0; if (T.gidiyor && t > 0) film().olay.forEach(function (w) { var k = t - w.t; if (k < 0 || k > 3.4 || uzay().a(w.t) < .75) return; var m = Math.min(1, k / .4, (3.4 - k) / .6), g = q.L[w.i], bx = X(g.x), by = Y(g.y), pay = EB * G.s; if (bx < pay || bx > G.en - pay || by < pay || by > G.gok - pay) return; if (m * al > so) { so = m * al; sx = X(g.x); sy = Y(g.y) + EB * G.s * 1.35 + G.yazi; } }); if (sy > G.gok - 6) sy -= EB * G.s * 2.7 + G.yazi * 1.2; ver(kat.olay, { x: A.sinir(sx, G.yazi * 2.4, G.en - G.yazi * 2.4).toFixed(1), y: sy.toFixed(1), opacity: so.toFixed(2) }); kat.olay.style.display = so > .02 ? '' : 'none';
        sonAn = gec < 1 && once && !tut ? ara(saatO, an, e) : an; kat.saat.yer(kat.zaman.x(sonAn).toFixed(2), kat.zaman.y); kat.zaman.an(sonAn);
      };
      S.kare = function (dt) {
        tt += dt; var c = false; if (gec < 1) { gec = Math.min(1, gec + dt / .35); c = true; if (gec >= 1) { once = null; pinO = null; } } if (gor && isi(gor.a) > .003) c = true;
        var ters = pin && !tasi && pin[1] - 3 * G.pr < 2 ? 180 : 0; if (aciP !== ters) { aciP += A.sinir(ters - aciP, -dt * 700, dt * 700); c = true; }                                          // en üstteki galaksinin iğnesi alttan gösterir
        if (T.gidiyor && !tut && t < uzay().t1) { var u = uzay(), kal = u.t1 - t; basla = Math.min(1, basla + dt / .35); t = Math.min(u.t1, t + dt * TEMPO * basla * oran(u, t, .46) * (u.son ? 1 : Math.min(1, kal * 1.3 + .03))); c = true; if (t >= u.t1) T.soyle(u.son ? 'Evren küçülüp sıkıştı.' : 'Film bitti.'); }
        if (bekle !== null && !T.gidiyor && tutG < 0 && !tasi && (bekle -= dt) <= 0 && taslak().yurut(500)) bekle = null;
        if (c) S.ciz();
      };
      /* sınama için: filmin sonunda i ile j arası; birleştilerse 0 */
      S.uzaklik = function (i, j) { var f = film(), q = f.hal(f.U.t1).L; return f.kim[i] === f.kim[j] ? 0 : Math.hypot(q[i].x - q[j].x, q[i].y - q[j].y); };
      return S;
    }
  }, { gorev: { soru: 'Evren genişlerken komşumuz nasıl yanımızda kalır?', komsu: 1, kur: { x: [-.9, 1.3, -4.6, 4.4, -5.2, -3, 2.6, 5.8], y: [.2, .2, -.9, -1, 1.1, 1.3, 1.4, 1], gen: 2, cek: 1, kar: 0, n: 1 }, kilit: ['gen', 'ev'] } });

  $('#phet').onclick = function () { A.ac({ baslik: 'PhET: Kütle Çekimi ve Yörüngeler', phet: 'https://phet.colorado.edu/sims/html/gravity-and-orbits/latest/gravity-and-orbits_tr.html' }); };
  A.basla({ dosya: '__AD__', yol: ['Giriş', 'Kavramlar', 'Deney', 'Tartışma'] });
})();

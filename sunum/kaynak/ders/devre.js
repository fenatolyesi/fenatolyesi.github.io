/* Elektrik devreleri: slaytların sahneleri. Yerleri ve sözleri ders/devre.html içinde.
   Bütün devreler aynı hesapla çalışır (Devre): Her değişiklikte düğüm denklemleri çözülür, noktaların sürati akımla, ampulün ışığı güçle değişir.
   Renkler: mavi yük ve akım, sarı ışık, kırmızı ısınma, yeşil pil, mor pervane. Noktalar elektronların yönünde, pilin eksi ucundan çıkıp artı ucuna gider. */
(function () {
  'use strict';
  var A = window.Sunum, R = A.renk, el = A.el, ver = A.ver, $ = A.$, YESIL = '#4DAE93', MOR = '#9C86E0', METAL = '#C9D3E6', GRI = '#8C9BB5', BAKIR = '#B5703A', CAM = '#F7FAFE', ISIK = '#FFE9A6';
  var resim = function (kok) { return $('.resim svg', kok); };
  function karis(a, b, k) { k = A.sinir(k, 0, 1); var s = '#', i; for (i = 1; i < 7; i += 2) s += ('0' + Math.round(parseInt(a.substr(i, 2), 16) * (1 - k) + parseInt(b.substr(i, 2), 16) * k).toString(16)).slice(-2); return s; }
  function kes(f, k) { return Math.round(f * (k || 100)) / (k || 100); }

  /* ================= HESAP ================= */
  /* dalın türü. Pil artı ucu b yanında olunca 4, a yanında olunca 5 */
  var TEL = 1, AMPUL = 2, SOKUK = 3, PIL = 4, TERS = 5, KAPALI = 6, ACIK = 7, INCE = 8, FAN = 9;
  var V0 = 1.5, IC = .15, RT = 1e-4, DEG = { 1: [RT, 0], 2: [10, 0], 4: [IC, V0], 5: [IC, -V0], 6: [RT, 0], 8: [20, 0], 9: [10, 0] }, I1 = V0 / (10 + IC), SICAK = 3;          // volt, ohm; I1: bir pil ile bir ampulün akımı, SICAK: pili ısıtan akım (amper)
  /* n düğüm, L dalları { a, b, r, e }: her dalın a'dan b'ye akımı (amper). Birbirine değmeyen her parçanın bir düğümü sıfır sayılır, ötekiler Gauss yok etmesiyle bulunur */
  function coz(n, L) {
    var u = [], i, j, k, M = [], sira = [], no = []; for (i = 0; i < n; i++) u.push(i); function kok(x) { while (u[x] !== x) x = u[x]; return x; }
    L.forEach(function (d) { u[kok(d.a)] = kok(d.b); }); for (i = 0; i < n; i++) { no[i] = -1; if (kok(i) !== i) { no[i] = sira.length; sira.push(i); } }
    var m = sira.length; for (i = 0; i < m; i++) { M.push([]); for (j = 0; j <= m; j++) M[i].push(0); }
    L.forEach(function (d) { var g = 1 / d.r, a = no[d.a], b = no[d.b]; if (d.a === d.b) return; if (a >= 0) { M[a][a] += g; if (b >= 0) M[a][b] -= g; M[a][m] -= g * d.e; } if (b >= 0) { M[b][b] += g; if (a >= 0) M[b][a] -= g; M[b][m] += g * d.e; } });
    for (i = 0; i < m; i++) { k = i; for (j = i + 1; j < m; j++) if (Math.abs(M[j][i]) > Math.abs(M[k][i])) k = j; var t = M[i]; M[i] = M[k]; M[k] = t; for (j = i + 1; j < m; j++) { var f = M[j][i] / M[i][i]; if (f) for (k = i; k <= m; k++) M[j][k] -= f * M[i][k]; } }
    var v = []; for (i = m - 1; i >= 0; i--) { var s = M[i][m]; for (j = i + 1; j < m; j++) s -= M[i][j] * v[j]; v[i] = s / M[i][i]; }
    function V(x) { return no[x] < 0 ? 0 : v[no[x]]; } return L.map(function (d) { return d.a === d.b ? 0 : (V(d.a) - V(d.b) + d.e) / d.r; });
  }
  function parlak(i) { return Math.min(3.4, Math.pow(Math.abs(i), .9)); }          // ampulün gücü akımın karesiyle, göze gelen parlaklık onun yaklaşık yarı kuvvetiyle gider. 1: bir pil, bir ampul
  function akis(i) { return 6 * Math.tanh(i / 6); }                                // noktaların sürati akımla orantılıdır; kısa devrede göz izleyebilsin diye sınırlanır

  /* ================= ÇİZİM ================= */
  /* yol araçları: noktalar listesi [[x, y], ...] */
  function yuvar(P, r, kapali) {
    var n = [], i, k, N = P.length; for (i = 0; i < N; i++) { if (!kapali && (i === 0 || i === N - 1)) { n.push(P[i]); continue; } var a = P[(i + N - 1) % N], b = P[i], c = P[(i + 1) % N], d1 = Math.hypot(a[0] - b[0], a[1] - b[1]), d2 = Math.hypot(c[0] - b[0], c[1] - b[1]), q = Math.min(r, d1 / 2, d2 / 2); if (q < .5) { n.push(b); continue; }
      for (k = 0; k <= 7; k++) { var t = k / 7, w = 1 - t; n.push([0, 1].map(function (j) { return w * w * (b[j] + (a[j] - b[j]) / d1 * q) + 2 * w * t * b[j] + t * t * (b[j] + (c[j] - b[j]) / d2 * q); })); } }
    if (kapali) n.push(n[0]); return n;
  }
  function boylar(P) { var u = [0], i; for (i = 1; i < P.length; i++) u.push(u[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return u; }
  function yerde(P, u, s) { var j = 1; while (j < u.length - 1 && u[j] < s) j++; var t = (s - u[j - 1]) / ((u[j] - u[j - 1]) || 1), p = P[j - 1], q = P[j]; return { x: p[0] + (q[0] - p[0]) * t, y: p[1] + (q[1] - p[1]) * t, a: Math.atan2(q[1] - p[1], q[0] - p[0]), j: j }; }
  function parca(P, s0, s1) { var u = boylar(P), a = yerde(P, u, s0), b = yerde(P, u, s1), n = [[a.x, a.y]], i; for (i = 0; i < P.length; i++) if (u[i] > s0 + .01 && u[i] < s1 - .01) n.push(P[i]); n.push([b.x, b.y]); return n; }
  function enYakin(P, u, h) { var en = 1e9, k = 0, i, t; for (i = 1; i < P.length; i++) { var a = P[i - 1], b = P[i], l = (u[i] - u[i - 1]) || 1e-9; t = A.sinir(((h[0] - a[0]) * (b[0] - a[0]) + (h[1] - a[1]) * (b[1] - a[1])) / l / l, 0, 1); var w = Math.hypot(a[0] + (b[0] - a[0]) * t - h[0], a[1] + (b[1] - a[1]) * t - h[1]); if (w < en - 1e-6) { en = w; k = u[i - 1] + t * l; } } return k; }
  function yolu(P) { return P.map(function (p, i) { return (i ? 'L' : 'M') + kes(p[0]) + ' ' + kes(p[1]); }).join(''); }

  /* öğenin içindeki yol: (-, 0) a yanındaki ucu, (+, 0) b yanındaki ucu; y yukarı eksi. Noktalar bu yoldan geçer */
  var KIVRIM = [[-10, -44], [-6.7, -53], [-3.3, -43], [0, -53], [3.3, -43], [6.7, -53], [10, -44]], DALGA = []; (function () { for (var i = 0; i <= 88; i++) DALGA.push([i - 44, i < 3 || i > 85 ? 0 : -15 * Math.sin((i - 3) / 82 * Math.PI * 9)]); })();
  var ICYOL = { 2: [[-19, 0], [-5, -3], [-5, -22]].concat(KIVRIM, [[5, -22], [5, -3], [19, 0]]), 4: [[-42, 0], [48, 0]], 6: [[-28, 0], [28, 0]], 8: DALGA, 9: [[-16, 0], [16, 0]] }; ICYOL[3] = ICYOL[2]; ICYOL[5] = [[-48, 0], [42, 0]]; ICYOL[7] = ICYOL[6];
  function aile(t) { return t === SOKUK ? AMPUL : t === TERS ? PIL : t === ACIK ? KAPALI : t; }

  /* ampul dik durur, dibinin ucu (0, 0)'da. cam: noktaların altında kalan kat, dip: üstünde kalan kat */
  function ampulCiz(cam, dip) {
    var c = A.sekil(cam, 'M-10-22C-10-27-12-27.500-16.700-30.100A26 26 0 1 1 16.700-30.100C12-27.500 10-27 10-22Z', CAM, 4), t = A.cizgi(cam, yolu([[-5, -20]].concat(KIVRIM, [[5, -20]])), 2.6);
    A.sekil(dip, 'M-3 1V-4H3V1Z', METAL, 2.6); A.sekil(dip, 'M-10-8-5-3H5L10-8Z', R.ink, 2.6); el('rect', { x: -10.5, y: -23, width: 21, height: 16, rx: 2, fill: METAL, stroke: R.ink, 'stroke-width': 3.4 }, dip); A.cizgi(dip, 'M-10-16.500 10-18.500M-10-11.500 10-13.500', 2.4);
    return function (b) { c.setAttribute('fill', b < .02 ? CAM : karis('#FFF3CF', R.sari, b / .85)); t.setAttribute('stroke', karis(R.ink, '#C2410C', b * 2.2)); };
  }
  function uzat(b) { return b < 1 ? b : 1 + (b - 1) * .5; }          // panoda çok parlak ampulün ışını yavaş uzar ki komşusuna ve başlığa değmesin
  function isinlar(b, kisa) { var d = '', i, L = 5 + (kisa ? 9 * uzat(b) : 13 * b); if (b < .1) return d; for (i = -4; i <= 4; i++) { var a = i * Math.PI / 5.4 - Math.PI / 2, c = Math.cos(a), s = Math.sin(a); d += 'M' + kes(c * 36) + ' ' + kes(-50 + s * 36) + 'L' + kes(c * (36 + L)) + ' ' + kes(-50 + s * (36 + L)); } return d; }
  /* bir öğeyi çizer; dönen işlev durumu (st) resme aktarır */
  function Oge(t, arka, on, hale, o) {
    o = o || {}; var f = aile(t), eski = {};
    function yeni(k, v, e) { if (Math.abs((eski[k] === undefined ? 1e9 : eski[k]) - v) < e) return false; eski[k] = v; return true; }
    if (f === AMPUL) {
      var h = el('circle', { cx: 0, cy: -50, r: 26, fill: ISIK }, hale), is = A.cizgi(hale, '', 5, '#F2B211'), ga = el('g', {}, arka), go = el('g', {}, on), yak = ampulCiz(ga, go); if (!o.duysuz) el('rect', { x: -20, y: -8.5, width: 40, height: 17, rx: 5, fill: GRI, stroke: R.ink, 'stroke-width': 4 }, on);
      return function (st) { if (yeni('b', st.isik, .004)) { yak(st.isik); h.setAttribute('r', st.isik < .02 ? 0 : 29 + (o.kisa ? 10 * uzat(st.isik) : 15 * st.isik)); is.setAttribute('d', isinlar(st.isik, o.kisa)); } if (yeni('s', st.sok, .002)) { var d = { transform: 'translate(0 ' + kes(-12 * st.sok) + ') rotate(' + kes((o.egik || 1) * 24 * st.sok) + ')' }; ver(ga, d); ver(go, d); hale.setAttribute('opacity', kes(Math.max(0, 1 - 2.5 * st.sok))); } };
    }
    if (f === PIL) {
      var g = el('g', {}, on), ic = el('g', {}, g), dalga = A.cizgi(on, '', 4.5, R.kirmizi); el('rect', { x: 40, y: -8, width: 9, height: 16, rx: 2, fill: METAL, stroke: R.ink, 'stroke-width': 4 }, ic); var gv = el('rect', { x: -42, y: -20, width: 84, height: 40, rx: 5, fill: YESIL }, ic); el('path', { d: 'M14-20H37Q42-20 42-15V15Q42 20 37 20H14Z', fill: '#fff' }, ic); A.cizgi(ic, 'M14-20V20', 3.4); el('rect', { x: -42, y: -20, width: 84, height: 40, rx: 5, fill: 'none', stroke: R.ink, 'stroke-width': 4 }, ic); A.cizgi(ic, 'M21 0H35M28-7V7M-33 0H-20', 4.4);
      if (o.kilit) [-8, 2].forEach(function (x) { el('rect', { x: x - 3, y: -25, width: 6, height: 50, rx: 2.5, fill: R.ink }, ic); });
      return function (st) { if (yeni('d', st.don, .002)) ver(ic, { transform: 'rotate(' + kes(180 * st.don) + ')' }); if (yeni('i', st.isi, .004)) gv.setAttribute('fill', karis(YESIL, R.kirmizi, st.isi)); if (st.isi > .05) { st.dal = (st.dal || 0); var d = '', i, y; [-24, 0, 24].forEach(function (x, n) { for (i = 0; i <= 14; i++) { y = -29 - i * 1.9 * st.isi; d += (i ? 'L' : 'M') + kes(x + 3.6 * Math.sin(i * .52 + st.dal * 3.4 + n)) + ' ' + kes(y); } }); ver(dalga, { d: d, opacity: kes(st.isi) }); eski.w = 1; } else if (eski.w) { eski.w = 0; dalga.setAttribute('d', ''); } };
    }
    if (f === KAPALI) {
      var kol = el('g', {}, arka), top = el('g', {}, on); A.cizgi(kol, 'M-28 0H24', 13); A.cizgi(kol, 'M-28 0H24', 6, '#fff'); [-28, 28].forEach(function (x) { el('circle', { cx: x, r: 8, fill: METAL, stroke: R.ink, 'stroke-width': 4 }, on); }); on.appendChild(top); el('circle', { cx: 21, cy: -7, r: 9.5, fill: R.tut, stroke: R.ink, 'stroke-width': 4 }, top);
      return function (st) { if (yeni('l', st.lev, .002)) { var d = { transform: 'rotate(' + kes(-38 * st.lev) + ' -28 0)' }; ver(kol, d); ver(top, d); } };
    }
    if (f === INCE) { A.cizgi(arka, yolu(DALGA), 4.6, BAKIR); [-46, 46].forEach(function (x) { el('circle', { cx: x, r: 7.5, fill: METAL, stroke: R.ink, 'stroke-width': 4 }, on); }); return function () {}; }
    if (f === FAN) {
      el('rect', { x: -18, y: -14, width: 36, height: 28, rx: 6, fill: GRI, stroke: R.ink, 'stroke-width': 4 }, on); var kan = el('g', {}, on); [0, 120, 240].forEach(function (a) { el('path', { d: 'M-4-5C-15-14-14-35-1-37 10-36 11-18 5-4Z', transform: 'rotate(' + a + ')', fill: MOR, stroke: R.ink, 'stroke-width': 3.8, 'stroke-linejoin': 'round' }, kan); }); el('circle', { r: 7, fill: '#fff', stroke: R.ink, 'stroke-width': 3.8 }, kan);
      return function (st) { if (yeni('a', st.aci, .05)) ver(kan, { transform: 'rotate(' + kes(st.aci) + ')' }); };
    }
    return function () {};
  }
  function hal(t, eski) { return { tur: t, i: 0, ig: 0, f: eski ? eski.f : 0, isik: 0, sok: t === SOKUK ? 1 : 0, lev: t === ACIK ? 1 : 0, don: t === TERS ? 1 : 0, isi: 0, aci: 0 }; }

  /* ---- Devre: düğümler ve aralarındaki dallar. u: bir birimin resimdeki boyu (telin dış kalınlığı 14 birim) ---- */
  function Devre(ust, u, o) {
    o = o || {}; var D = { dal: [], dug: [], u: u, pilsiz: false }, K = D.kat = {}, cift = [], HIZ = o.hiz || 1.5; ['hale', 'dis', 'ic', 'arka', 'nokta', 'kilif', 'on', 'dugum'].forEach(function (k) { K[k] = el('g', {}, ust); }); ust.style.pointerEvents = 'none';
    D.dugum = function (x, y, gor) { D.dug.push([x, y]); if (gor) el('circle', { cx: x, cy: y, r: 9.5 * u, fill: '#fff', stroke: R.ink, 'stroke-width': 4 * u }, K.dugum); return D.dug.length - 1; };
    /* P: a'dan b'ye yol. q.yer: öğenin ortası yolun neresinde (0..1), q.st: eski durum, q.cev: öğe yolun öteki yanına bakar, q.r: direnç, q.ince: bütün yol çıplak ince tel */
    D.dal1 = function (a, b, P, t, q) {
      q = q || {}; var L = boylar(P), S = L[L.length - 1], sc = q.nerde ? enYakin(P, L, q.nerde) : S * (q.yer === undefined ? .5 : q.yer), c = yerde(P, L, sc), ev = q.cev ? -1 : 1, iy = ICYOL[t], st = q.st && aile(q.st.tur) === aile(t) ? q.st : hal(t, q.st), d = { a: a, b: b, t: t, st: st, c: c, S: S, parcalar: [] }; st.tur = t;
      var don = 'translate(' + kes(c.x) + ' ' + kes(c.y) + ') rotate(' + kes(c.a * 180 / Math.PI) + ') scale(' + u + ' ' + u * ev + ')', co = Math.cos(c.a), si = Math.sin(c.a); d.nokta = function (x, y) { x *= u; y *= u * ev; return [c.x + x * co - y * si, c.y + x * si + y * co]; };
      var B = [], s0 = 0; function ek(P2, ad) { var l = boylar(P2), n = l[l.length - 1]; if (n > .5) B.push({ P: P2, s0: s0, ad: ad }); s0 += n; }
      function kap(k) { var g = el('g', { transform: don }, K[k]); d.parcalar.push(g); return g; }
      if (iy) { ek(parca(P, 0, sc + iy[0][0] * u), 'tel'); ek(iy.map(function (p) { return d.nokta(p[0], p[1]); }), 'ic'); d.ic = B[B.length - 1]; ek(parca(P, sc + iy[iy.length - 1][0] * u, S), 'tel'); d.ciz = Oge(t, kap('arka'), kap('on'), kap('hale'), q); } else { ek(P, 'tel'); d.ciz = function () {}; }
      B.forEach(function (b2) { if (b2.ad !== 'tel') return; var y = yolu(b2.P); if (q.ince) d.parcalar.push(A.cizgi(K.ic, y, 4.6 * u, BAKIR)); else { d.parcalar.push(A.cizgi(K.dis, y, 14 * u)); d.parcalar.push(A.cizgi(K.ic, y, 8 * u, '#fff')); if (o.kilif) A.cizgi(K.kilif, y, 8 * u, o.kilif); } });
      var m = Math.max(1, Math.round(s0 / (34 * u))), ar = s0 / m; B.forEach(function (b2) { b2.y = A.cizgi(K.nokta, yolu(b2.P), 8.6 * u, R.mavi); b2.y.setAttribute('stroke-dasharray', '0.01 ' + (ar - .01)); d.parcalar.push(b2.y); }); d.ar = ar; d.L = s0;
      d.deg = q.kop ? null : q.r ? [q.r, 0] : DEG[t] || null; d.akit = function () { B.forEach(function (b2) { var v = ((b2.s0 - st.f * ar) % ar + ar) % ar; b2.y.setAttribute('stroke-dashoffset', v.toFixed(2)); if (b2.ad === 'ic') { var g = t === SOKUK || t === ACIK ? 'none' : ''; if (b2.g !== g) b2.y.style.display = b2.g = g; } }); }; d.solgun = function (k) { d.parcalar.forEach(function (g) { g.style.opacity = k; }); };
      st.f0 = null; D.dal.push(d); return d;
    };
    D.coz = function () {
      var L = [], G = []; D.dal.forEach(function (d) { d.st.i = 0; if (d.deg) { L.push(d); G.push({ a: d.a, b: d.b, r: d.deg[0], e: D.pilsiz ? 0 : d.deg[1] }); } }); coz(D.dug.length, G).forEach(function (I, n) { var i = I / I1; L[n].st.i = Math.abs(i) < .012 ? 0 : i; });
      cift = []; D.dug.forEach(function (_, n) { var K2 = D.dal.filter(function (d) { return (d.a === n || d.b === n) && d.st.i; }); if (K2.length === 2) cift.push([K2[0].st, K2[1].st, K2[0].a === n === (K2[1].a === n) ? -1 : 1]); });
    };
    /* tek yolda art arda gelen dallarda noktalar yavaşça hizalanır: biri biterken öteki başlar */
    D.kare = function (dt) {
      D.dal.forEach(function (d) {
        var s = d.st, h = Math.min(1, dt * 9); s.ig += (s.i - s.ig) * h; if (Math.abs(s.i - s.ig) < 1e-3) s.ig = s.i; s.f -= akis(s.ig) * HIZ * dt; if (d.t === AMPUL || d.t === SOKUK) { s.isik += (parlak(s.i) - s.isik) * h; if (s.isik < .004) s.isik = 0; }
        ['sok', 'lev', 'don'].forEach(function (k) { var v = d.t === { sok: SOKUK, lev: ACIK, don: TERS }[k] ? 1 : 0; s[k] += (v - s[k]) * Math.min(1, dt * 13); if (Math.abs(v - s[k]) < .004) s[k] = v; });
        s.aci += akis(s.ig) * dt * 190; if (aile(d.t) === PIL) { var c = Math.abs(s.i) * I1 > SICAK ? 1 : 0; s.isi += (c - s.isi) * Math.min(1, dt * (c ? 1 : .8)); if (!c && s.isi < .01) s.isi = 0; s.dal = (s.dal || 0) + dt; }
      });
      cift.forEach(function (c) { var a = c[0], b = c[1], w = c[2] * b.f - a.f, k; w -= Math.round(w); k = w * Math.min(.5, 1.1 * dt * Math.min(1, Math.abs(a.ig))); a.f += k; b.f -= c[2] * k; });
      D.dal.forEach(function (d) { var s = d.st; if (s.f !== s.f0) { s.f0 = s.f; d.akit(); } d.ciz(s); });
    };
    D.otur = function () { D.dal.forEach(function (d) { var s = d.st; s.ig = s.i; s.isik = d.t === AMPUL ? parlak(s.i) : 0; s.sok = d.t === SOKUK ? 1 : 0; s.lev = d.t === ACIK ? 1 : 0; s.don = d.t === TERS ? 1 : 0; if (aile(d.t) === PIL) s.isi = Math.abs(s.i) * I1 > SICAK ? 1 : 0; }); D.kare(0); };      // hemen son hâl
    /* tek yollu devre: P saat yönünde köşeler, E: [{ t, yer: [x, y], ad }] yol sırasıyla. eski: önceki durumlar { ad: st } */
    D.halka = function (P, E, eski, r) {
      var Q = yuvar(P, r === undefined ? 26 * u : r, true), U = boylar(Q), S = U[U.length - 1], s = E.map(function (e) { return enYakin(Q, U, e.yer); });
      var orta = s.map(function (x, i) { var y = s[(i + 1) % s.length]; if (y <= x) y += S; return ((x + y) / 2) % S; }), dug = orta.map(function (x) { var p = yerde(Q, U, x); return D.dugum(p.x, p.y); }), Q2 = Q.concat(Q.slice(1));
      return E.map(function (e, i) { var n = (i + E.length - 1) % E.length, b = orta[n], c = s[i], z = orta[i]; if (b > c) b -= S; if (z < c) z += S; if (b < 0) { b += S; c += S; z += S; } var yon = yerde(Q, U, s[i]).a, d = D.dal1(dug[n], dug[i], parca(Q2, b, z), e.t, { yer: (c - b) / (z - b), cev: Math.abs(yon) > 2, st: eski && eski[e.ad] }); d.ad = e.ad; return d; });
    };
    D.durum = function () { var o2 = {}; D.dal.forEach(function (d) { if (d.ad) o2[d.ad] = d.st; }); return o2; };
    return D;
  }
  /* boy() ölçü değişince de çağrılır: ekranın yönü değişmediyse resim yeniden kurulmaz, yürüyen noktalar yerinde kalır */
  function ayni(V) { return !!V && V.dik === A.dik(); }
  /* Pencerenin ölçüsü değişince (tam ekran, dönen telefon) motor boy() ve git(k, false) çağırır. Ekran ve parça aynıysa üçüncü değer (kal) doğrudur: Çocuğun kurduğu olduğu gibi durur */
  function duran(S) {
    var k0 = -1, olcu = '', kal = false, boy = S.boy, git = S.git, cik = S.cik;
    S.boy = function () { var y = innerWidth + 'x' + innerHeight; kal = k0 === A.k && y !== olcu; olcu = y; boy(kal); };
    S.git = function (k, canli) { var d = kal && !canli; kal = false; k0 = k; git(k, canli, d); };
    S.cik = function () { k0 = -1; if (cik) cik(); }; return S;
  }
  /* resimde dokunulan yer */
  function dokun(ust, x, y, r, ad, f) {
    var g = el('g', { transform: 'translate(' + x + ' ' + y + ')', role: 'button', tabindex: 0, 'aria-label': ad }, ust); el('circle', { r: r, fill: 'transparent' }, g); g.style.cursor = 'pointer';
    g.addEventListener('click', function (e) { e.preventDefault(); f(); }); g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); f(); } }); return g;
  }

  /* ================= EV: kapak, 9. ekran ve kapanış ================= */
  /* kesit ev. x: sol dış kenar, y: yer, w, h: bir odanın iç ölçüsü, kol, kat: oda sayısı, m: duvar, d: tavan arası kalınlığı, es: eşyanın sırası. Oda 0 sol alt */
  function Ev(ust, o) {
    var E = { oda: [] }, m = o.m || 14, d = o.d || 16, W = o.kol * (o.w + m) + m, H = o.kat * (o.h + d), c = o.c || 5, i, k; E.W = W; E.H = H;
    A.sekil(ust, 'M' + (o.x - 26) + ' ' + (o.y - H) + 'L' + (o.x + W * .5) + ' ' + (o.y - H - o.cati) + 'L' + (o.x + W + 26) + ' ' + (o.y - H) + 'Z', '#7386AD', c); el('rect', { x: o.x, y: o.y - H, width: W, height: H, fill: '#DCE4F0', stroke: R.ink, 'stroke-width': c, 'stroke-linejoin': 'round' }, ust);
    for (k = 0; k < o.kat; k++) for (i = 0; i < o.kol; i++) (function (k, i) {
      var q = { x: o.x + m + i * (o.w + m), y: o.y - k * (o.h + d), w: o.w, h: o.h, n: E.oda.length }, s = o.h / 150; q.lx = q.x + q.w * (o.lx ? o.lx[q.n] : .5); q.ip = (o.ip || 26) * s; q.ly = q.y - q.h + q.ip;
      var kes2 = 'oda' + (Ev.no = (Ev.no || 0) + 1); el('rect', { x: q.x, y: q.y - q.h, width: q.w, height: q.h }, el('clipPath', { id: kes2 }, ust)); q.g = el('g', { 'clip-path': 'url(#' + kes2 + ')' }, ust); el('rect', { x: q.x, y: q.y - q.h, width: q.w, height: q.h, fill: '#FFF6DC' }, q.g); q.hale = el('g', {}, q.g); q.esya = el('g', { transform: 'translate(' + q.x + ' ' + q.y + ') scale(' + s + ')' }, q.g); esya(q.esya, o.es[q.n], q.w / s); q.kisi = el('g', {}, q.g); q.gece = el('rect', { x: q.x, y: q.y - q.h, width: q.w, height: q.h, fill: '#1F2C54', opacity: 0 }, q.g);
      q.lamba = el('g', {}, q.g); el('rect', { x: q.x, y: q.y - q.h, width: q.w, height: q.h, fill: 'none', stroke: R.ink, 'stroke-width': c * .8 }, ust); E.oda.push(q); if (o.bos) return; A.cizgi(q.lamba, 'M' + q.lx + ' ' + (q.y - q.h) + 'V' + q.ly, 6 * s, R.ink); var don = 'translate(' + q.lx + ' ' + q.ly + ') scale(' + s * .78 + ') rotate(180)'; q.duy = el('g', { transform: don }, q.lamba); var t2 = el('g', { transform: don }, q.hale); q.am = el('g', {}, q.duy); q.ha = el('circle', { cy: -50, r: 0, fill: ISIK }, t2); q.is = A.cizgi(t2, '', 5, '#F2B211'); q.yak = ampulCiz(q.am, q.am); A.kutu(q.duy, -15, -9, 30, 18, 5, GRI, 4);
      q.b = -1; q.ciz = function (b) { if (Math.abs(b - q.b) < .003) return; q.b = b; q.yak(b); q.gece.setAttribute('opacity', kes(.62 * (1 - Math.min(1, b)))); q.ha.setAttribute('r', b < .02 ? 0 : 29 + 15 * b); q.is.setAttribute('d', isinlar(b)); };
    })(k, i);
    return E;
  }
  /* odadaki eşya: (0, 0) sol alt köşe, w oda eni; oda boyu 150 birim */
  function esya(g, tur, w) {
    var K = function (x, y, a, b, r, c) { return A.kutu(g, x, y, a, b, r, c, 4); };
    if (tur === 'yatak') { K(14, -52, 10, 52, 3, '#A97B45'); K(20, -30, w * .5, 18, 6, '#fff'); K(24 + w * .14, -34, w * .5 - w * .14, 22, 6, '#7FA6DD'); K(26, -44, w * .12, 16, 7, '#fff'); A.cizgi(g, 'M28-11V0M' + (14 + w * .5) + '-11V0', 6); }
    if (tur === 'koltuk') { K(16, -62, w * .46, 44, 12, '#5FA39A'); K(10, -40, 18, 34, 8, '#77B9AF'); K(4 + w * .46, -40, 18, 34, 8, '#77B9AF'); K(26, -30, w * .46 - 20, 20, 6, '#77B9AF'); A.cizgi(g, 'M20-5V0M' + (12 + w * .46) + '-5V0', 6); }
    if (tur === 'masa') { A.cizgi(g, 'M' + w * .56 + '-44V0M' + w * .9 + '-44V0', 7); K(w * .5, -52, w * .46, 10, 3, '#D9A15F'); A.sekil(g, 'M' + w * .7 + '-54l-4-20h22l-4 20Z', '#fff', 4); A.cizgi(g, 'M' + (w * .7 + 7) + '-74V-90M' + (w * .7 + 7) + '-78Q' + (w * .7 - 8) + '-86' + ' ' + (w * .7 - 8) + '-96M' + (w * .7 + 7) + '-78Q' + (w * .7 + 22) + '-86 ' + (w * .7 + 22) + '-96', 5, '#3E8F63'); }
    if (tur === 'raf') { K(w - 72, -104, 58, 104, 3, '#C99052'); [-104, -72, -40].forEach(function (y, n) { el('rect', { x: w - 66, y: y + 6, width: 46, height: 24, fill: '#8A5F30' }, g); [['#7FA6DD', '#fff', '#5FA39A'], ['#fff', '#C9A8D8', '#7FA6DD'], ['#5FA39A', '#7FA6DD', '#fff']][n].forEach(function (r, i) { el('rect', { x: w - 63 + i * 11, y: y + 10 + (i + n) % 3 * 2, width: 9, height: 20 - (i + n) % 3 * 2, fill: r, stroke: R.ink, 'stroke-width': 2 }, g); }); }); }
  }
  function yer(ust, w, y) { el('rect', { x: -900, y: y, width: w + 1800, height: 900, fill: R.zemin }, ust); A.cizgi(ust, 'M-900 ' + y + 'H' + (w + 900), 5); }

  /* ---- 1. Kapak: bir odanın lambası söner; bir yetişkin sönük ampulü söker, takar, lamba yeniden yanar. Yanan ampule el değmez. Öteki odalar hep aydınlık ---- */
  A.sahne('kapak', function (kok) {
    var svg = resim(kok), E, q, k = 0, kol = 0, s, isik = 1, yan = 1, bek = null;
    function ara(a, b, u) { return a + (b - a) * u; }
    function ciz() {
      if (!E) return; var u = A.yumusak(k), v = A.yumusak(kol), b = [q.lx, q.ly + 1], s2 = s * .88, x0 = q.lx - 60 * s2, sag = [x0 + 47 * s2, q.y - 62 * s2], x = ara(b[0], sag[0], u), y = ara(b[1], sag[1], u) + (k > 0 && k < 1 ? Math.sin(Math.PI * u) * 7 * s : 0);
      ver(q.am, { transform: 'translate(' + kes((q.lx - x) / (s * .78)) + ' ' + kes((q.ly - y) / (s * .78)) + ') rotate(' + kes(-150 * u) + ')' });
      var a = -150 * u * Math.PI / 180, el1 = [x - Math.sin(a) * 39 * s - 19 * s, y + Math.cos(a) * 39 * s + 5 * s];
      q.kisi.innerHTML = '<g transform="translate(' + kes(x0) + ' ' + q.y + ') scale(' + s2 + ')">' + A.cocuk({ ust: '#7259B8', sac: '#3A2A20', kal: [0, -63], om: [0, -104], el: [[-17, -60], [ara(17, (el1[0] - x0) / s2, v), ara(-60, (el1[1] - q.y) / s2, v)]] }) + '</g>';
      E.oda.forEach(function (o) { o.ciz(o === q ? isik : 1); });
    }
    function hal(k2, y) { k = kol = k2; isik = yan = y; ciz(); }
    A.kapakDurum = function () { return { kol: kol, k: k, isik: isik }; };
    A.kapakGoster = function () { A.birak(bek); hal(1, 0); };          // öğretmen sayfasının ve listenin resmi
    /* saniye, hareket (0..1), sonunda */
    var ADIM = [[1.4, null, function () { yan = 0; }], [1], [.5, function (z) { kol = z; }], [.9, function (z) { k = z; }], [3.2], [.9, function (z) { k = 1 - z; }], [.5, function (z) { kol = 1 - z; }, function () { yan = 1; }], [1.8]];
    function oyna(n) { var a = ADIM[n % ADIM.length], f = function () { if (a[2]) a[2](); oyna(n % ADIM.length + 1); }; bek = a[1] ? A.yuru(a[0], function (z) { a[1](z); ciz(); }, f) : A.sonra(a[0], f); }
    return {
      boy: function () { var V = A.tuval(svg, [1366, 470], [480, 400]); yer(svg, V.w, V.dik ? 262 : 340); s = V.dik ? .72 : .96; E = Ev(svg, V.dik ? { x: 62, y: 262, w: 168, h: 108, kol: 2, kat: 2, cati: 44, m: 8, d: 10, c: 3.6, es: ['koltuk', 'raf', 'yatak', 'masa'], lx: [.72, .4, .74, .3], ip: 14 } : { x: 760, y: 340, w: 232, h: 144, kol: 2, kat: 2, cati: 62, es: ['koltuk', 'raf', 'yatak', 'masa'], lx: [.72, .4, .74, .3], ip: 14 }); q = E.oda[1]; hal(0, 1); },
      git: function () { if (A.az) return hal(1, 0); hal(0, 1); oyna(0); }, kare: function (dt) { if (yan !== isik) { isik += (yan - isik) * Math.min(1, dt * 10); if (Math.abs(yan - isik) < .004) isik = yan; ciz(); } }
    };
  });

  /* ---- 11. Kapanış: lambalar sırayla söner yanar, ötekiler aydınlık kalır ---- */
  A.sahne('kapanis', function (kok) {
    var svg = resim(kok), E, no = -1, b = [], bek = 0;
    return {
      boy: function () { var V = A.tuval(svg, [1366, 420], [480, 330]); yer(svg, V.w, V.dik ? 208 : 300); E = Ev(svg, V.dik ? { x: 46, y: 208, w: 122, h: 104, kol: 3, kat: 1, cati: 46, m: 6, d: 10, c: 3.6, es: ['yatak', '', 'raf'], lx: [.78, .5, .24], ip: 16 } : { x: 183, y: 300, w: 236, h: 150, kol: 4, kat: 1, cati: 70, es: ['yatak', 'masa', 'koltuk', 'raf'], lx: [.76, .28, .76, .34], ip: 16 }); b = E.oda.map(function () { return 1; }); E.oda.forEach(function (o, n) { o.ciz(b[n]); }); },
      git: function () { no = -1; bek = 1.2; }, kare: function (dt) { if (A.az) return; bek -= dt; if (bek <= 0) { if (no >= 0 && no < 100) { no += 100; bek = 1.3; } else { no = no < 0 ? 0 : (no - 99) % E.oda.length; bek = 2; } } E.oda.forEach(function (o, n) { var h = n === no ? 0 : 1; b[n] += (h - b[n]) * Math.min(1, dt * 9); if (Math.abs(h - b[n]) < .004) b[n] = h; o.ciz(b[n]); }); }
    };
  });

  /* ---- 2. Pil, ampul ve tek tel: telin ucu sırayla her yere değer, yalnız ampulün dişli yanına değince yol kapanır ---- */
  A.sahne('isinma', function (kok) {
    var svg = resim(kok), Q, N, g, pil, st, yak, tel, bakir, hale, isn, uc, b = 0, yan = 0, sic = 0, isl = false, T = A.tahmin(svg, { uzak: 150, w: 0, yer: function (k) { return kenar(k); } });
    function kur() {                                              // dokunulabilen kenar: pilin üstü, artı ucu, ampulün dibi, camı
      var s = Q.s, x = Q.x, y = Q.y, X = x + 50 * s, P = [[x - 42 * s, y - 20 * s], [x + 41 * s, y - 20 * s], [x + 41 * s, y - 8 * s], [x + 49 * s, y - 8 * s], [X + 7 * s, y - 10.5 * s], [X + 23 * s, y - 10.5 * s]], i; for (i = 0; i <= 14; i++) { var a = (-130 + i * 130 / 14) * Math.PI / 180; P.push([X + 50 * s + 26 * s * Math.cos(a), y + 26 * s * Math.sin(a)]); } Q.K = P; Q.u = boylar(P);
    }
    function kenar(k) { var S = Q.u[Q.u.length - 1], p = yerde(Q.K, Q.u, k * S), mx = Q.x + 100 * Q.s, a = p.x > mx ? Math.atan2(p.y - Q.y, p.x - mx) + .75 : -Math.PI / 2 - .95; return { x: p.x, y: p.y, a: a }; }          // numara yana yatar: tel yukarıdan gelince işaretlenen yer de numara da görünür
    function yerler() { var s = Q.s, X = Q.x + 50 * s, y = Q.y; return [[X + 62 * s, y - 23 * s], [Q.x - 4 * s, y - 21 * s], [Q.x + 45 * s, y - 9 * s], [X + 15 * s, y - 11.5 * s]]; }
    function ciz() { var s = Q.s, p0 = [Q.x - 42 * s, Q.y], t = Q.ust, ax = p0[0] + 6 * s, d = 'M' + p0[0] + ' ' + p0[1] + 'C' + (p0[0] - 34 * s) + ' ' + p0[1] + ' ' + (p0[0] - 34 * s) + ' ' + t + ' ' + ax + ' ' + t + 'C' + (ax + Math.min(46 * s, (uc[0] - ax) * .6)) + ' ' + t + ' ' + uc[0] + ' ' + (t - 2 * s) + ' ' + uc[0] + ' ' + (uc[1] - 9 * s); ver(tel[0], { d: d }); ver(tel[1], { d: d }); var c = 'M' + uc[0] + ' ' + (uc[1] - 9 * s) + 'V' + (uc[1] - 1); ver(bakir[0], { d: c }); ver(bakir[1], { d: c }); yak(b); hale.setAttribute('r', b < .02 ? 0 : 29 + 15 * b); isn.setAttribute('d', isinlar(b)); st.isi = sic; pil(st); }
    function son() { uc = yerler()[3]; yan = 1; ciz(); }
    function basla() {
      var Y = yerler(), i = 0, bas = [Q.x + 140 * Q.s, Q.ust + 26 * Q.s]; uc = bas; yan = 0; isl = false; ciz();
      (function sirada() { var a = uc, h = Y[i]; yan = 0; isl = false; A.yuru(.75, function (k) { k = A.yumusak(k); uc = [a[0] + (h[0] - a[0]) * k, a[1] + (h[1] - a[1]) * k - Math.sin(Math.PI * k) * Math.min(Q.s * 14, a[1] - Q.ust - 12 * Q.s, h[1] - Q.ust - 12 * Q.s)]; }, function () { uc = h; if (i === 2) isl = true; if (i === 3) { yan = 1; A.sonra(1.1, function () { A.goster(); }); return; } i++; A.sonra(i === 3 ? 1.3 : .75, sirada); }); })();
    }
    return {
      boy: function () {
        N = A.tuval(svg, [1240, 330], [480, 300]); Q = N.dik ? { s: 2.05, x: 158, y: 190, ust: 36 } : { s: 3, x: 500, y: 214, ust: 26 }; kur(); var s = Q.s, X = Q.x + 50 * s; el('rect', { x: -2000, y: -2000, width: 5000, height: 2000 + Q.y + 28 * s }, el('clipPath', { id: 'ustu' }, svg)); var hk = el('g', { 'clip-path': 'url(#ustu)' }, svg), h; el('rect', { x: -2000, y: Q.y + 28 * s, width: 5000, height: 9 * s, fill: '#D9B98A' }, svg); A.cizgi(svg, 'M-2000 ' + (Q.y + 28 * s) + 'H3000', s * 1.7);
        h = el('g', { transform: 'translate(' + X + ' ' + Q.y + ') rotate(90) scale(' + s + ')' }, hk); hale = el('circle', { cy: -50, r: 0, fill: ISIK }, h); isn = A.cizgi(h, '', 5, '#F2B211'); A.sekil(svg, 'M' + (X + 30 * s) + ' ' + (Q.y + 28 * s) + 'l' + 3 * s + ' ' + -6 * s + 'h' + 34 * s + 'l' + 3 * s + ' ' + 6 * s + 'Z', '#8A9BBE', s * 1.4);
        A.kutu(svg, Q.x - 36 * s, Q.y + 18 * s, 72 * s, 10 * s, 2 * s, '#8A9BBE', s * 1.4); var ag = el('g', { transform: 'translate(' + X + ' ' + Q.y + ') rotate(90) scale(' + s + ')' }, svg), pg = el('g', { transform: 'translate(' + Q.x + ' ' + Q.y + ') scale(' + s + ')' }, svg); g = el('g', {}, svg); tel = [A.cizgi(svg, '', 7 * s * .8), A.cizgi(svg, '', 3.7 * s * .8, '#fff')]; bakir = [A.cizgi(svg, '', 4.4 * s * .8), A.cizgi(svg, '', 2.2 * s * .8, '#E0A06A')]; yak = ampulCiz(ag, ag); pil = Oge(PIL, pg, pg, pg); st = hal(PIL); A.kutu(svg, Q.x - 46 * s, Q.y - 5 * s, 7 * s, 10 * s, 1.5 * s, METAL, s * 1.3); uc = [Q.x + 140 * s, Q.ust + 26 * s]; if (N.dik) uc[0] = Q.x + 134 * s; b = 0; ciz();
      },
      git: function (k, canli) { b = k ? b : 0; sic = k ? sic : 0; yan = 0; isl = false; if (!k) uc = [Q.x + (N.dik ? 134 : 140) * Q.s, Q.ust + 26 * Q.s]; T.ciz(g); if (k) { if (canli) { basla(); A.beklet(); } else { b = 1; son(); } } ciz(); },
      kare: function (dt) { b += (yan - b) * Math.min(1, dt * 9); if (Math.abs(yan - b) < .004) b = yan; sic += ((isl ? 1 : 0) - sic) * Math.min(1, dt * (isl ? 1.8 : 4)); if (sic < .01 && !isl) sic = 0; st.dal = (st.dal || 0) + dt; ciz(); }
    };
  });

  /* ---- 3. Anahtar, pil, ampul: önce telin içi görünmez, sonra yükler görünür ---- */
  A.sahne('dugme', function (kok) {
    var svg = resim(kok), D, E, kat, ic = 0, acik = true, V;
    function kur(eski) { kat.textContent = ''; var q = V.dik ? { x0: 34, x1: 446, y0: 176, y1: 322, u: 1.15, a: 130, b: 336 } : { x0: 250, x1: 990, y0: 178, y1: 376, u: 1.75, a: 440, b: 800 }; D = Devre(kat, q.u, { kilif: '#93A3C4' }); D.halka([[q.x0, q.y0], [q.x1, q.y0], [q.x1, q.y1], [q.x0, q.y1]], [{ t: acik ? ACIK : KAPALI, yer: [q.a, q.y0], ad: 's' }, { t: AMPUL, yer: [q.b, q.y0], ad: 'a' }, { t: PIL, yer: [(q.x0 + q.x1) / 2, q.y1], ad: 'p' }], eski); D.coz(); goster(); return q; }
    function goster() { D.kat.kilif.setAttribute('opacity', kes(1 - ic)); D.kat.nokta.setAttribute('opacity', kes(ic)); }
    return duran({
      boy: function (kal) { if (ayni(V)) return; V = A.tuval(svg, [1240, 440], [480, 380]); kat = el('g', {}, svg); if (!kal) acik = !A.k; var q = kur(); D.otur(); dokun(svg, q.a, q.y0 - 16 * q.u, 62 * q.u, 'Anahtar', function () { acik = !acik; kur(D.durum()); }); },
      git: function (k, canli, kal) { if (kal) { ic = k ? 1 : 0; goster(); } else if (!canli || !k) { acik = !k; ic = k ? 1 : 0; kur(); D.otur(); } else { acik = false; kur(D.durum()); A.yuru(.6, function (z) { ic = z; goster(); }); } }, kare: function (dt) { D.kare(dt); }
    });
  });

  /* ---- 4. Pil ve ampul sayısı: iki devre yan yana. Anahtara, sonra düğmelere dokunulur ---- */
  A.sahne('pil', function (kok) {
    var svg = resim(kok), V, L = [], elle = false;
    function kur(q, yeni) {
      var eski = q.D && !yeni ? q.D.durum() : null, P = q.P, u = P.u, i, E = [{ t: q.acik ? ACIK : KAPALI, yer: [P.x0, (P.y0 + P.y1) / 2], ad: 's' }], w = P.x1 - P.x0, orta = (P.x0 + P.x1) / 2; for (i = 0; i < q.amp; i++) E.push({ t: AMPUL, yer: [orta + (i - (q.amp - 1) / 2) * w * .29, P.y0], ad: 'a' + i }); for (i = 0; i < q.pil; i++) E.push({ t: PIL, yer: [orta - (i - (q.pil - 1) / 2) * 112 * u, P.y1], ad: 'p' + i });
      q.g.textContent = ''; q.D = Devre(q.g, u); q.D.halka([[P.x0, P.y0], [P.x1, P.y0], [P.x1, P.y1], [P.x0, P.y1]], E, eski); q.D.coz(); if (yeni) q.D.otur(); q.dp.yaz(q.pil + ' pil'); q.da.yaz(q.amp + ' ampul'); [q.dp, q.da].forEach(function (d) { d.g.style.display = elle ? '' : 'none'; });
    }
    return duran({
      boy: function (kal) {
        if (ayni(V)) return; V = A.tuval(svg, [1240, 350], [480, 456]); L = [0, 1].map(function (n) {
          var P = V.dik ? { x0: 56, x1: 440, y0: 96 + n * 226, y1: 202 + n * 226, u: .8 } : { x0: 90 + n * 620, x1: 530 + n * 620, y0: 128, y1: 318, u: 1.05 }, q = { P: P, g: el('g', {}, svg), pil: kal ? L[n].pil : n + 1, amp: kal ? L[n].amp : 1, acik: kal ? L[n].acik : !A.k }, b = V.dik ? 22 : 28, y = (P.y0 + P.y1) / 2 + (V.dik ? 0 : 0), o = (P.x0 + P.x1) / 2 + (V.dik ? 12 : 14);
          q.dp = A.dugme(svg, o - b * 3, y, '', function () { q.pil = q.pil % 3 + 1; kur(q); }, { b: b, w: b * 4 }); q.da = A.dugme(svg, o + b * 2.6, y, '', function () { q.amp = q.amp % 3 + 1; kur(q); }, { b: b, w: b * 5.6 }); dokun(svg, P.x0 - 10 * P.u, y, 46 * P.u, 'Anahtar', function () { q.acik = !q.acik; kur(q); }); return q;
        }); L.forEach(function (q) { kur(q, true); });
      },
      git: function (k, canli, kal) { elle = k > 1; if (kal) return; L.forEach(function (q, n) { if (!canli || !k) { q.pil = n + 1; q.amp = 1; q.acik = !k; } else if (k === 1) q.acik = false; kur(q, !canli || !k); }); }, kare: function (dt) { L.forEach(function (q) { q.D.kare(dt); }); }
    });
  });

  /* ---- 5. Tek yol ve ayrı yollar: ampule dokununca sökülür, takılır ---- */
  A.sahne('yollar', function (kok) {
    var svg = resim(kok), V, L = [], elle = false, dok = false;
    function kur(q, yeni) {
      var e = q.D && !yeni ? q.D.durum() : {}, P = q.P, u = P.u, t = q.sok.map(function (s) { return s ? SOKUK : AMPUL; }), o = (P.x0 + P.x1) / 2, w = P.x1 - P.x0, D; q.g.textContent = ''; D = q.D = Devre(q.g, u);
      if (!q.n) { q.yer = [[o - w * .22, P.y0], [o + w * .22, P.y0]]; D.halka([[P.x0, P.y0], [P.x1, P.y0], [P.x1, P.y1], [P.x0, P.y1]], [{ t: t[0], yer: q.yer[0], ad: 'a0' }, { t: t[1], yer: q.yer[1], ad: 'a1' }, { t: PIL, yer: [o, P.y1], ad: 'p' }], e); }
      else { var r = 26 * u, ym = P.ym, a = D.dugum(P.x0, ym, 1), b = D.dugum(P.x1, ym, 1); q.yer = [[o, P.y0], [o, ym]]; D.dal1(a, b, yuvar([[P.x0, ym], [P.x0, P.y0], [P.x1, P.y0], [P.x1, ym]], r), t[0], { st: e.a0 }).ad = 'a0'; D.dal1(a, b, [[P.x0, ym], [P.x1, ym]], t[1], { st: e.a1 }).ad = 'a1'; D.dal1(b, a, yuvar([[P.x1, ym], [P.x1, P.y1], [P.x0, P.y1], [P.x0, ym]], r), PIL, { st: e.p, cev: true }).ad = 'p'; }
      D.coz(); if (yeni) D.otur(); q.bas.forEach(function (g, i) { ver(g, { transform: 'translate(' + (q.yer[i][0] + (q.sok[i] ? 17 * u : 0)) + ' ' + (q.yer[i][1] - (q.sok[i] ? 50 : 40) * u) + ')' }); }); halka();
    }
    function halka() { L.forEach(function (q) { q.bas.forEach(function (g) { g.lastChild.style.display = elle && !dok ? '' : 'none'; }); }); }
    return duran({
      boy: function (kal) {
        if (ayni(V)) return; V = A.tuval(svg, [1240, 350], [480, 510]); var eski = L; L = []; [0, 1].forEach(function (n) {
          var P = V.dik ? (n ? { x0: 50, x1: 430, y0: 300, ym: 390, y1: 466, u: .78 } : { x0: 50, x1: 430, y0: 72, y1: 162, u: .78 }) : { x0: 90 + n * 620, x1: 530 + n * 620, y0: n ? 102 : 142, ym: 200, y1: 290, u: 1 }, q = { n: n, P: P, g: el('g', {}, svg), sok: kal ? eski[n].sok : [0, 0], bas: [] }; L.push(q);
          q.bas = [0, 1].map(function (i) { var g = dokun(svg, 0, 0, 58 * P.u, (n ? 'Sağda ' : 'Solda ') + (i + 1) + '. ampul', function () { dok = true; q.sok[i] = 1 - q.sok[i]; kur(q); }); el('circle', { r: 45 * P.u, fill: 'none', stroke: R.tut, 'stroke-width': 5, 'class': 'halka' }, g); return g; }); A.yazi(svg, (P.x0 + P.x1) / 2, V.dik ? P.y1 + 40 : P.y1 + 57, n ? 'Ayrı yollar' : 'Tek yol', { b: V.dik ? 22 : 30, k: 700 }); kur(q, true);
        });
      },
      git: function (k, canli, kal) { elle = k > 1; if (kal) { halka(); return; } if (k < 2) dok = false; L.forEach(function (q) { if (!canli || k < 2) q.sok = [k === 1 ? 1 : 0, 0]; kur(q, !canli || !k); }); }, kare: function (dt) { L.forEach(function (q) { q.D.kare(dt); }); }
    });
  });

  /* ---- 6. Ampulün iki yanında birer kapı: geçen her yük sütununa bir parça ekler. Kapıların arası nokta aralığının tam katıdır: iki kapıdan yükler aynı anda geçer, sütunlar hep eşit dolar ---- */
  A.sahne('sutun', function (kok) {
    var svg = resim(kok), V, D, kat, Q, acik = true, S = [], f0 = 0, DOLU = 9, bitti = false;
    function kur(eski) { kat.textContent = ''; D = Devre(kat, Q.u); D.halka([[Q.x0, Q.y0], [Q.x1, Q.y0], [Q.x1, Q.y1], [Q.x0, Q.y1]], [{ t: AMPUL, yer: [Q.o, Q.y0], ad: 'a' }, { t: acik ? ACIK : KAPALI, yer: [Q.x1 - 74 * Q.u, Q.y1], ad: 's' }, { t: PIL, yer: [Q.o - 20 * Q.u, Q.y1], ad: 'p' }], eski); D.coz(); }
    /* kapıların noktaların yolundaki yeri: yol ampulün içinde kıvrılır, bu yüzden resimdeki uzaklıktan uzundur */
    function kapilar() { var d = D.dal[0], c = d.ic, L = boylar(c.P).pop() / 2, fazla = L - 19 * Q.u, n = Math.round((Q.k + fazla) * 2 / d.ar), g = n * d.ar / 2; S = [-1, 1].map(function (yon) { return { yon: yon, x: Q.o + yon * (g - fazla), g: (c.s0 + L + yon * g) / d.ar, n: 0, h: 0 }; }); }
    function sifir() { S.forEach(function (s) { s.n = 0; s.h = 0; }); f0 = D.dal[0].st.f; bitti = false; ciz(); }
    function gecen(s) { var f = D.dal[0].st.f; return Math.max(0, Math.floor(s.g - f + 1e-6) - Math.floor(s.g - f0 + 1e-6)); }
    function ciz() { S.forEach(function (s) { ver(s.r, { y: Q.d1 - s.h * Q.b, height: s.h * Q.b }); var d = '', i; for (i = 1; i < s.h; i++) d += 'M' + (s.x - Q.e) + ' ' + (Q.d1 - i * Q.b) + 'h' + 2 * Q.e; ver(s.c, { d: d }); }); }
    A.sutunDurum = function () { return { n: S.map(function (s) { return s.n; }), h: S.map(function (s) { return s.h; }), x: S.map(function (s) { return s.x; }), bitti: bitti }; };
    return duran({
      boy: function () {
        if (ayni(V)) return; V = A.tuval(svg, [1240, 330], [480, 340]); Q = V.dik ? { x0: 40, x1: 440, y0: 92, y1: 310, u: .95, o: 240, k: 116, e: 24, b: 15, d1: 272 } : { x0: 250, x1: 990, y0: 124, y1: 310, u: 1.1, o: 620, k: 200, e: 34, b: 13, d1: 276 }; acik = !A.k; var alt = el('g', {}, svg); kat = el('g', {}, svg); kur(); D.otur(); kapilar();
        S.forEach(function (s) { s.r = el('rect', { x: s.x - Q.e, width: 2 * Q.e, fill: R.mavi }, alt); s.c = A.cizgi(alt, '', 2.5, '#fff'); A.cizgi(alt, 'M' + (s.x - Q.e) + ' ' + (Q.d1 - DOLU * Q.b - 5) + 'V' + Q.d1 + 'H' + (s.x + Q.e) + 'V' + (Q.d1 - DOLU * Q.b - 5), V.dik ? 4 : 5); A.kutu(svg, s.x - 9 * Q.u, Q.y0 - 17 * Q.u, 18 * Q.u, 34 * Q.u, 5 * Q.u, 'none', 5 * Q.u); }); sifir(); Q.yeni = true;
      },
      /* Özetle erken gelirse söz sütunlar dolunca açılır */
      git: function (k, canli, kal) { var y = Q.yeni; Q.yeni = false; if (k === 2 && (canli || (kal && !y))) { if (!bitti) A.beklet(); return; } if (kal && !y) return; acik = !k; kur(canli && k ? D.durum() : null); if (!canli || !k) D.otur(); sifir(); if (k && !canli) { S.forEach(function (s) { s.n = s.h = DOLU; }); bitti = true; ciz(); } },
      kare: function (dt) { D.kare(dt); if (acik) return; S.forEach(function (s) { if (!bitti) s.n = Math.min(DOLU, gecen(s)); s.h += (s.n - s.h) * Math.min(1, dt * 14); if (Math.abs(s.n - s.h) < .01) s.h = s.n; }); if (!bitti && S[0].h === DOLU && S[1].h === DOLU) { bitti = true; A.goster(); } ciz(); }
    });
  });

  /* ---- 7. Kısa ve upuzun ince tel: direnç, çizilen telin boyuyla orantılıdır ---- */
  A.sahne('uzun', function (kok) {
    var svg = resim(kok), V, L = [], acik = true;
    function kur(q, yeni) {
      var e = q.D && !yeni ? q.D.durum() : {}, P = q.P, u = P.u, r = 26 * u, i, Z = [], N = P.n, o = (P.x0 + P.x1) / 2, xa = q.n ? P.x0 + P.p : o - P.kisa / 2, xb = q.n ? P.x1 - P.p : o + P.kisa / 2, uza = 0, D; q.g.textContent = ''; D = q.D = Devre(q.g, u);
      function civi(n) { return [P.x0 + P.p + 22 * u + n * (P.x1 - P.x0 - 2 * P.p - 44 * u) / (N - 1), n % 2 ? P.a1 : P.a0]; } Z.push([xa, P.ym]); if (q.n) for (i = 0; i < N; i++) Z.push(civi(i)); Z.push([xb, P.ym]); uza = boylar(Z).pop();
      var U2 = [[P.x0 + P.p, P.ym]]; for (i = 0; i < N; i++) U2.push(civi(i)); U2.push([P.x1 - P.p, P.ym]); var tam = boylar(U2).pop(), a = D.dugum(xa, P.ym), b = D.dugum(xb, P.ym), c = D.dugum(o, P.y1), d = D.dugum(P.x0, P.y1 - 24 * u);
      D.dal1(a, b, Z, TEL, { ince: true, r: 25 * uza / tam, st: e.i }).ad = 'i'; D.dal1(b, c, yuvar([[xb, P.ym], [P.x1, P.ym], [P.x1, P.y1], [o, P.y1]], r), AMPUL, { st: e.a, cev: true, nerde: [o + P.w, P.y1] }).ad = 'a'; D.dal1(c, d, yuvar([[o, P.y1], [P.x0, P.y1], [P.x0, P.y1 - 24 * u]], r), PIL, { st: e.p, cev: true, nerde: [o - P.w, P.y1] }).ad = 'p'; D.dal1(d, a, yuvar([[P.x0, P.y1 - 24 * u], [P.x0, P.ym], [xa, P.ym]], r), acik ? ACIK : KAPALI, { st: e.s, nerde: [P.x0, P.ys] }).ad = 's';
      [[xa, P.ym], [xb, P.ym]].forEach(function (z) { el('circle', { cx: z[0], cy: z[1], r: 8.5 * u, fill: METAL, stroke: R.ink, 'stroke-width': 4 * u }, D.kat.dugum); }); D.coz(); if (yeni) D.otur();
    }
    return duran({
      boy: function (kal) {
        if (ayni(V)) return; V = A.tuval(svg, [1240, 400], [480, 470]); if (!kal) acik = !A.k; L = [0, 1].map(function (n) {
          var y = V.dik ? n * 240 : 0, P = V.dik ? { x0: 50, x1: 440, p: 44, a0: y + 10, a1: y + 100, ym: y + 55, y1: y + 204, ys: y + 134, u: .78, n: 14, kisa: 70, w: 86 } : { x0: 50 + n * 620, x1: 570 + n * 620, p: 54, a0: 26, a1: 170, ym: 98, y1: 360, ys: 240, u: 1.12, n: 14, kisa: 96, w: 122 }, q = { n: n, P: P }, i;
          A.kutu(svg, P.x0 + P.p, P.a0 - 18 * P.u, P.x1 - P.x0 - 2 * P.p, P.a1 - P.a0 + 36 * P.u, 10 * P.u, '#E8D6B4', 4 * P.u); for (i = 0; i < P.n; i++) el('circle', { cx: P.x0 + P.p + 22 * P.u + i * (P.x1 - P.x0 - 2 * P.p - 44 * P.u) / (P.n - 1), cy: i % 2 ? P.a1 - 4 * P.u : P.a0 + 4 * P.u, r: 4.4 * P.u, fill: R.ink }, svg); q.g = el('g', {}, svg);
          dokun(svg, P.x0, P.ys, 46 * P.u, 'Anahtar', function () { acik = !acik; L.forEach(function (z) { kur(z); }); }); return q;
        }); L.forEach(function (q) { kur(q, true); });
      },
      git: function (k, canli, kal) { if (kal || (canli && k === 2)) return; acik = !k; L.forEach(function (q) { kur(q, !canli || !k); }); }, kare: function (dt) { L.forEach(function (q) { q.D.kare(dt); }); }
    });
  });

  /* ---- 8 ve 10. Kendi devreni kur: 4 x 3 düğüm, 17 aralık. Tepsiden sürüklenir ya da parça seçilip aralığa dokunulur; parmakla çizince tel döşenir ---- */
  var KEN = []; (function () { var r, c; for (r = 0; r < 3; r++) for (c = 0; c < 3; c++) KEN.push({ a: r * 4 + c, b: r * 4 + c + 1, d: 0, r: r, c: c }); for (r = 0; r < 2; r++) for (c = 0; c < 4; c++) KEN.push({ a: (r + 1) * 4 + c, b: r * 4 + c, d: 1, r: r, c: c }); })();
  var TEPSI = [[TEL, 'tel'], [AMPUL, 'ampul'], [PIL, 'pil'], [ACIK, 'anahtar'], [INCE, 'uzun tel'], [FAN, 'pervane']], ADI = ['boş', 'tel', 'ampul', 'sökük ampul', 'pil', 'ters pil', 'kapalı anahtar', 'açık anahtar', 'uzun ince tel', 'pervane'];
  /* anahtarın kolu kalkık başlar: Kuran çocuk bitirince öteki tahmin eder, sonra kol iner */
  A.deneme({
    ad: 'Devre panosu', bas: null,
    sorular: ['Kendi devreni kur. Kurcala, bak ne oluyor.', 'İki ampul yak. Kaç türlü kurabilirsin?', 'İki ampulden biri parlak, öteki sönük yansın.', 'Bir anahtar birini, öteki hepsini söndürsün.', 'Arkadaşına kur: Hangi ampul yanar?'],
    kur: { k: [2, 1, 0, 1, 1, 0, 0, 0, 0, 4, 0, 7, 0, 0, 0, 0, 0] }, kod: [['k', 0, 9, 1, 17]],
    kipirda: function (T) { return function (k) { T.sahne.kipir(k); }; },
    sahne: function (T, o) {
      var D = T.D, S = T.sahne = {}, G, svg, dv = null, st = [], kat = {}, sec = TEL, kart = [], elde = [], sonen = [], bekle = false, yedek = null, dug, tut = [], yazi, yaziYeni = false, gez = 0, basma = 0;
      function X(c) { return G.x0 + c * G.cw; } function Y(r) { return G.y0 + r * G.ch; } function kilit(e) { return T.kilitli('k' + e); }
      function uc(e) { var k = KEN[e]; return k.d ? [[X(k.c), Y(k.r + 1)], [X(k.c), Y(k.r)]] : [[X(k.c), Y(k.r)], [X(k.c + 1), Y(k.r)]]; }
      /* noktaya en yakın aralık; uçlardan biraz içeriden ölçülür ki köşede kararsız kalmasın */
      function yakin(x, y, uzak, f) { var en = uzak, k = -1; KEN.forEach(function (q, e) { if (f && !f(e)) return; var p = uc(e), dx = p[1][0] - p[0][0], dy = p[1][1] - p[0][1], t = A.sinir(((x - p[0][0]) * dx + (y - p[0][1]) * dy) / (dx * dx + dy * dy), .22, .78), w = Math.hypot(p[0][0] + dx * t - x, p[0][1] + dy * t - y); if (w < en) { en = w; k = e; } }); return k; }
      S.yakin = function (x, y) { return yakin(x, y, 1e9); }; S.uc = uc; S.KEN = KEN; S.devre = function () { return dv; }; S.st = function () { return st; };

      function kur() {
        if (!G) return; kat.devre.textContent = ''; dv = Devre(kat.devre, G.u); var bag = []; KEN.forEach(function (q, e) { if (D.k[e]) bag[q.a] = bag[q.b] = 1; }); var i, d = ''; for (i = 0; i < 12; i++) { dv.dugum(X(i % 4), Y(i >> 2), bag[i]); }
        KEN.forEach(function (q, e) { var p = uc(e), t = D.k[e]; if (!t) { st[e] = null; var k = q.d ? [0, 1] : [1, 0]; d += 'M' + kes(X(q.c) + k[0] * 15 * G.u) + ' ' + kes(Y(q.r) + k[1] * 15 * G.u) + 'L' + kes(X(q.c + (q.d ? 0 : 1)) - k[0] * 15 * G.u) + ' ' + kes(Y(q.r + (q.d ? 1 : 0)) - k[1] * 15 * G.u); } else { var z = dv.dal1(q.a, q.b, p, t, { st: st[e], kilit: kilit(e), kisa: true, egik: q.d ? 1 : -1 }); z.e = e; st[e] = z.st; } if (tut[e]) tut[e].setAttribute('aria-label', (q.d ? 'Dik' : 'Yatay') + ' aralık, sıra ' + (q.r + 1) + ', yer ' + (q.c + 1) + ': ' + ADI[t]); });
        kat.bos.setAttribute('d', d); dv.pilsiz = bekle; dv.coz(); dv.kare(0); yaziYeni = true;
      }
      /* 'Pil ısınıyor' sözü pilin yanındaki en boş yere yazılır (alt sırada pilin üstüne): ampullerin camına ve pervaneye değmesin */
      function yaziYeri(e) {
        var u = G.u, b = G.yazi, p = uc(e), cx = (p[0][0] + p[1][0]) / 2, cy = (p[0][1] + p[1][1]) / 2, dk = KEN[e].d, w = (dk ? 4.4 : 6.1) * b, h = (dk ? 2.15 : .95) * b, en = null, D2 = dv.dal.filter(function (d) { return d.t === AMPUL || d.t === SOKUK || d.t === FAN; }).map(function (d) { var c = d.t === FAN ? [d.c.x, d.c.y] : d.nokta(0, -50); return [c[0], c[1], (d.t === FAN ? 38 : 31) * u]; });
        (dk ? [1, -1] : [1]).forEach(function (yan) { [0, -10, 10, -20, 20, -32, 32, -44, 44].forEach(function (k) {
          var x = dk ? cx + yan * (25 * u + 3) : cx + k * u, y = dk ? cy + k * u - h / 2 : KEN[e].r > 1 ? cy - 60 * u - h : cy + 24 * u + 2, x0 = dk ? (yan > 0 ? x : x - w) : x - w / 2, c = Math.abs(k) * .02 * u + (yan < 0 ? u : 0); if (x0 < G.tx + 2 * G.tw + G.ta + 4 || x0 + w > G.en - 2) c += 1e3;
          D2.forEach(function (q) { var dx = Math.max(x0 - q[0], 0, q[0] - x0 - w), dy = Math.max(y - q[1], 0, q[1] - y - h); c += Math.max(0, q[2] - Math.hypot(dx, dy)); }); if (!en || c < en.c) en = { c: c, x: x, y: y + .75 * b, yan: yan, kutu: [x0, y, w, h] };
        }); }); return en;
      }
      S.yaziYeri = yaziYeri;
      function koy(e, t) { if (T.koy('k', t, e)) { yedek = null; dugmeYaz(); T.degisti('k'); } }
      S.koy = koy; S.degis = function (k) { if (k === '') { bekle = !o.kilit && (akar() || D.k.indexOf(ACIK) < 0); yedek = null; st = []; } if (G) { kur(); dugmeYaz(); } };          // k boşsa bağlantıyla geldi: önce tahmin edilsin diye piller bağlı değildir. Kolu kalkık bir anahtar akımı zaten kesiyorsa Yak gerekmez, çocuk kolu indirir
      function akar() { var L = []; KEN.forEach(function (q, e) { var g = DEG[D.k[e]]; if (g) L.push({ a: q.a, b: q.b, r: g[0], e: g[1] }); }); return coz(12, L).some(function (i) { return Math.abs(i) > .01; }); }

      /* ---- dokunma ---- */
      function bas(e) { if (e < 0 || kilit(e)) return; var t = D.k[e], y = { 2: 3, 3: 2, 4: 5, 5: 4, 6: 7, 7: 6 }[t]; if (!t) koy(e, sec); else if (t === TEL) koy(e, sec === TEL ? 0 : sec); else if (y) koy(e, y); }
      S.bas = bas;
      function secim(t) { sec = t; kart.forEach(function (k) { var s = k.t === sec; ver(k.r, { fill: s ? '#DFE7F4' : '#fff', stroke: s ? R.ink : '#B9C5DA', 'stroke-width': s ? 3 : 2 }); }); }
      function dugmeYaz() { if (!kat.dg) return; kat.dg.yaz(bekle ? 'Yak' : yedek ? 'Geri getir' : 'Boşalt'); ver(kat.dg.g.childNodes[1], { fill: bekle ? R.tut : '#fff', stroke: bekle ? R.tut : GRI }); }
      function bosalt() { T.kipBitir(); if (bekle) { bekle = false; kur(); dugmeYaz(); return; } if (yedek) { var y = yedek; yedek = null; D.k.forEach(function (_, e) { D.k[e] = y[e]; }); } else { if (!D.k.some(function (t, e) { return t && !kilit(e); })) return; yedek = D.k.slice(); D.k.forEach(function (_, e) { if (!kilit(e)) D.k[e] = 0; }); } dugmeYaz(); T.degisti('k'); }
      S.dugme = bosalt; S.dugmeBas = function () { var n = Date.now(); if (n < basma) return; basma = n + (bekle ? 1000 : 500); bosalt(); };          // iki kez basan, arkadaşının devresini yanarken görmeden silmesin

      /* ---- eldeki parça: aralığa yaklaşınca kendini oraya oturtur, bırakınca orada kalır ---- */
      function al(t, x, y, kaynak, a) {
        var g = el('g', {}, kat.elde), h = { t: t, g: g, x: x, y: y, a: a || 0, L: 58 * G.u, hx: x, hy: y, ha: a || 0, hL: 58 * G.u, hed: -1, kaynak: kaynak, kom: hal(t) }, ic; g.style.pointerEvents = 'none'; h.tel = [A.cizgi(g, '', 14 * G.u), A.cizgi(g, '', 7.4 * G.u, '#fff')]; ic = el('g', { transform: 'scale(' + G.u + ')' }, g); h.ciz = Oge(t, ic, ic, ic); h.ciz(h.kom); elde.push(h); return h;
      }
      function gotur(h, x, y) { h.hed = yakin(x, y, Math.min(G.cw, G.ch) * .44, function (e) { return !kilit(e); }); if (h.hed >= 0) { var p = uc(h.hed); h.hx = (p[0][0] + p[1][0]) / 2; h.hy = (p[0][1] + p[1][1]) / 2; h.ha = KEN[h.hed].d ? -90 : 0; h.hL = (KEN[h.hed].d ? G.ch : G.cw) / 2 - 8 * G.u; } else { h.hx = x; h.hy = y; h.ha = 0; h.hL = 58 * G.u; } isaret(); }
      function birak(h) {
        elde.splice(elde.indexOf(h), 1); if (h.hed >= 0) { var e = h.hed, on = D.k[e]; h.g.remove(); if (h.kaynak >= 0 && h.kaynak !== e && on) { T.koy('k', on, h.kaynak); st[h.kaynak] = null; } st[e] = null; T.koy('k', h.t, e); } else { h.o = 1; sonen.push(h); } yedek = null; dugmeYaz(); isaret(); T.degisti('k');
      }
      function isaret() { var d = ''; elde.forEach(function (h) { if (h.hed >= 0) { var p = uc(h.hed); d += 'M' + p[0].join(' ') + 'L' + p[1].join(' '); } }); kat.hedef.setAttribute('d', d); if (dv) dv.dal.forEach(function (q) { q.solgun(elde.some(function (h) { return h.hed === q.e; }) ? .16 : 1); }); }
      function cizEl(h) { var d = 'M' + -h.L + ' 0H' + h.L; ver(h.tel[0], { d: d }); ver(h.tel[1], { d: d }); ver(h.g, { transform: 'translate(' + kes(h.x) + ' ' + kes(h.y) + ') rotate(' + kes(h.a) + ')' + (h.o !== undefined ? ' scale(' + kes(.6 + .4 * h.o) + ')' : ''), opacity: h.o === undefined ? 1 : kes(h.o) }); }

      /* ---- pano: boş yerden çekince tel döşenir, parçadan çekince parça ele gelir ---- */
      function pano(g) {
        var bs = null, kip = null, h = null, sx, sy, surdu = false, dn = null, ilk = null, yol = 0;
        function dose(x, y) { var n = Math.max(1, Math.ceil(Math.hypot(x - sx, y - sy) / 8)), i, e; for (i = 1; i <= n; i++) { e = yakin(sx + (x - sx) * i / n, sy + (y - sy) * i / n, Math.min(G.cw, G.ch) * .2); if (e >= 0 && !D.k[e]) koy(e, TEL); } sx = x; sy = y; }
        T.tut(g, {
          ad: 'Devre panosu', esik: G.ince ? 12 : 15, al: function (x, y) { surdu = true; bs = [x, y]; kip = null; h = null; yol = 0; }, cek: function (x, y) {
            yol = Math.max(yol, Math.hypot(x - bs[0], y - bs[1]));
            if (!kip) {
              if (Math.hypot(x - bs[0], y - bs[1]) < 2) return; var e = yakin(bs[0], bs[1], Math.min(G.cw, G.ch) * .5), t = e < 0 ? 0 : D.k[e], dik = e >= 0 && KEN[e].d, kose = KEN.some(function (_, i) { return uc(i).some(function (p) { return Math.hypot(p[0] - bs[0], p[1] - bs[1]) < 13 * G.u + 4; }); }), boyunca = t === TEL && (dik ? Math.abs(y - bs[1]) > 1.4 * Math.abs(x - bs[0]) : Math.abs(x - bs[0]) > 1.4 * Math.abs(y - bs[1]));
              if (t && !kose && !boyunca && !kilit(e)) { kip = 'tasi'; var a = dik ? -90 : 0, p = uc(e); h = al(t, (p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2, e, a); h.L = (dik ? G.ch : G.cw) / 2 - 8 * G.u; T.koy('k', 0, e); T.degisti('k'); } else { kip = 'dose'; sx = bs[0]; sy = bs[1]; }
            }
            if (kip === 'tasi') gotur(h, x, y); else if (yol >= 24) dose(x, y);          // daha kısa kayma dokunuştur: seçili parça konur
          }, koy: function () { if (h) { var e = h.kaynak, ayni2 = h.hed === e; birak(h); if (ayni2 && yol < 24) bas(e); } else if (kip && yol < 24) bas(yakin(bs[0], bs[1], Math.min(G.cw, G.ch) * .5)); h = null; kip = null; }          // parmağı kayan ama parçayı yerinden oynatmayan çocuk dokunmuş sayılır
        }); ver(g, { tabindex: -1, role: 'group' });
        g.addEventListener('pointerdown', function (e) { if (dn !== null) return; surdu = false; dn = e.pointerId; ilk = T.nokta(e); }); g.addEventListener('pointercancel', function (e) { if (e.pointerId === dn) dn = null; }); g.addEventListener('pointerup', function (e) { if (e.pointerId !== dn) return; dn = null; if (surdu) return; T.kipBitir(); var p = ilk; bas(yakin(p.x, p.y, Math.min(G.cw, G.ch) * .5)); });
      }
      function kartKur(q, i) {
        var x = G.tx + (i % 2) * (G.tw + G.ta), y = G.ty + (i >> 1) * (G.th + G.ta), g = el('g', {}, kat.tepsi), k = { t: q[0], x: x + G.tw / 2, y: y + (G.th - G.yazi * 1.4) / 2 + 1 }, s = Math.min(G.tw * .84 / 104, (G.th - G.yazi * 1.55) / 92), h = null, dy = q[0] === AMPUL ? 35 : q[0] === ACIK ? 14 : 0, surdu = false;
        k.r = el('rect', { x: x, y: y, width: G.tw, height: G.th, rx: 9 }, g); k.ic = el('g', {}, g); var ic = el('g', { transform: 'translate(' + k.x + ' ' + (k.y + dy * s) + ') scale(' + s + ')' }, k.ic); if (q[0] === TEL) { A.cizgi(ic, 'M-44 0H44', 14); A.cizgi(ic, 'M-44 0H44', 7.4, '#fff'); } else { if (q[0] === AMPUL) { A.cizgi(ic, 'M-34 0H34', 14); A.cizgi(ic, 'M-34 0H34', 7.4, '#fff'); } Oge(q[0], ic, ic, ic)(hal(q[0])); } A.yazi(g, k.x, y + G.th - G.yazi * .42, q[1], { b: G.yazi, k: 600 });
        T.tut(g, { ad: q[1], al: function (px, py) { surdu = true; secim(q[0]); h = al(q[0], px, py, -1); }, cek: function (px, py) { if (h) gotur(h, px, py); }, koy: function () { if (h) birak(h); h = null; } }); ver(g, { role: 'button' }); g.addEventListener('pointerdown', function () { surdu = false; }); g.addEventListener('pointerup', function () { if (!surdu) { T.kipBitir(); secim(q[0]); } }); g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopImmediatePropagation(); secim(q[0]); } }, true); kart.push(k);
      }

      S.boy = function (g, s) {
        elde.forEach(function (h) { if (h.kaynak >= 0) D.k[h.kaynak] = h.t; }); elde = []; sonen = []; kart = []; tut = []; G = g; svg = s; var ke = G.ince ? 14 : 44, b = G.ince ? 44 : 62; G.ta = G.ince ? 6 : 12; G.tw = G.ince ? A.sinir(G.en * .088, 62, 78) : A.sinir(G.en * .1, 120, 140); G.tx = ke; G.ty = 2; G.th = Math.min((G.h - b - 3 * G.ta - 4) / 3, G.tw * 1.05); var tS = G.tx + 2 * G.tw + G.ta, en = G.en - tS - ke;
        G.u = Math.min(G.h / 380, en / 742, 1.35); G.ch = (G.h - 124 * G.u) / 2; G.cw = Math.min((en - 132 * G.u) / 3, G.ch * 1.68); G.y0 = 98 * G.u; G.x0 = tS + 104 * G.u + Math.max(0, en - 132 * G.u - 3 * G.cw) / 2;
        kat.hedef = A.cizgi(svg, '', 46 * G.u, '#CFE0F8'); kat.bos = A.cizgi(svg, '', 3.4 * G.u, '#B4C1D8'); kat.bos.setAttribute('stroke-dasharray', kes(1 * G.u) + ' ' + kes(9 * G.u)); dug = el('g', {}, svg); for (var i = 0; i < 12; i++) el('circle', { cx: X(i % 4), cy: Y(i >> 2), r: 6 * G.u, fill: '#B4C1D8' }, dug); kat.devre = el('g', {}, svg); kat.yazi = [0, 1].map(function () { return ver(A.yazi(svg, 0, 0, '', { b: G.yazi, k: 700 }), { stroke: '#F7F9FC', 'stroke-width': G.yazi * .3, 'stroke-linejoin': 'round', 'paint-order': 'stroke' }); });
        var pn = el('g', {}, svg); el('rect', { x: tS + 4, y: 0, width: G.en - tS - 4, height: G.h, fill: 'transparent' }, pn); pano(pn); pn.style.cursor = 'pointer';
        KEN.forEach(function (q, e) { var p = uc(e), z = el('g', { tabindex: 0, role: 'slider' }, svg); el('rect', { x: (p[0][0] + p[1][0]) / 2 - 24 * G.u, y: (p[0][1] + p[1][1]) / 2 - 24 * G.u, width: 48 * G.u, height: 48 * G.u, fill: 'none' }, z); z.style.pointerEvents = 'none'; z.addEventListener('keydown', function (v) { var d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: 9, ArrowLeft: 9 }[v.key]; if (kilit(e)) return; if (d) koy(e, (D.k[e] + d) % 10); else if (v.key === 'Enter' || v.key === ' ') bas(e); else if (v.key === 'Delete' || v.key === 'Backspace') koy(e, 0); else return; v.preventDefault(); v.stopPropagation(); }); tut[e] = z; });
        kat.tepsi = el('g', {}, svg); TEPSI.forEach(kartKur); secim(sec); var by = G.ty + 3 * (G.th + G.ta) + (G.ince ? 22 : 30); kat.dg = A.dugme(svg, G.tx + G.tw + G.ta / 2, by, '', S.dugmeBas, { b: G.yazi, w: 2 * G.tw + G.ta, renk: GRI }); ver(kat.dg.g.childNodes[1], { height: G.ince ? 38 : 54, y: G.ince ? -19 : -27, rx: 9 }); ver(kat.dg.g.childNodes[0], { height: 46, y: -23 }); dugmeYaz(); kat.elde = el('g', {}, svg);
      };
      S.hazir = function () { kur(); };
      S.kipir = function (k) { var q = kart[1]; if (q) ver(q.ic, { transform: k ? 'translate(' + kes(k * G.tw * .5) + ' ' + kes(-k * 8) + ')' : '' }); };
      S.kare = function (dt) {
        if (!dv) return; dv.kare(dt); var h = 1 - Math.exp(-dt * 22); elde.forEach(function (q) { q.x += (q.hx - q.x) * h; q.y += (q.hy - q.y) * h; q.a += (q.ha - q.a) * h; q.L += (q.hL - q.L) * h; cizEl(q); }); sonen = sonen.filter(function (q) { q.o -= dt * 6; if (q.o <= 0) { q.g.remove(); return false; } cizEl(q); return true; });
        var sc = null; dv.dal.forEach(function (d) { if (aile(d.t) === PIL && d.st.isi > .25 && (!sc || d.st.isi > sc.st.isi + .3)) sc = d; }); gez = sc ? sc.st.isi : 0; kat.yazi.forEach(function (t) { t.setAttribute('opacity', kes(A.sinir((gez - .25) * 4, 0, 1))); });
        if (sc && (yazi !== sc.e || yaziYeni)) { yaziYeni = false; if (yazi !== sc.e) { yazi = sc.e; T.soyle('Kısa devre: Pil ısınıyor.'); } var dk = KEN[sc.e].d, p = yaziYeri(sc.e); kat.yazi.forEach(function (t, n) { t.textContent = dk ? ['Pil', 'ısınıyor'][n] : n ? '' : 'Pil ısınıyor'; ver(t, { x: kes(p.x), y: kes(p.y + (dk ? n * 1.2 : 0) * G.yazi), 'text-anchor': dk ? p.yan > 0 ? 'start' : 'end' : 'middle' }); }); } if (!sc && yazi !== undefined) { yazi = undefined; kat.yazi.forEach(function (t) { t.textContent = ''; }); }
      };
      S.ciz = function () {};
      return S;
    }
  }, { gorev: { soru: 'Üç ampul yansın, biri sökülünce ikisi sönmesin.', kur: { k: [2, 2, 1, 0, 0, 0, 1, 1, 1, 1, 0, 0, 2, 4, 0, 0, 1] }, kilit: ['k13'] } });

  /* ---- 9. Evin duvarlarının içi: her lambanın yolu ayrı, hepsinin önünde sigorta ---- */
  A.sahne('ev', function (kok) {
    var svg = resim(kok), V, E, D, Q, kat, ort, ic = 0, sig = 1, lam = [1, 1, 1, 1], kol, ip = [], kk = 1;
    /* hesaptaki kaynak (p) resmin çok uzağındadır ve çizilmez: evin elektriği pilden değil, dışarıdan gelir */
    function kur(yeni) {
      var e = D && !yeni ? D.durum() : {}, u = Q.u, y = 19 * u, i, n, c, x; kat.textContent = ''; D = Devre(kat, u, { kilif: '#93A3C4' }); kat.insertBefore(ort, D.kat.on);
      /* buat kutuları: [x, y]; her birinde gidiş (0) ve dönüş (1) düğümü */
      var B = Q.B, W = [B.map(function (b) { return D.dugum(b[0], b[1] - y); }), B.map(function (b) { return D.dugum(b[0], b[1] + y); })], K = [D.dugum(Q.kx, B[0][1] - y), D.dugum(Q.kx, B[0][1] + y)], sg = D.dugum(Q.sx, B[0][1] - y);
      function hat(a, b, P, ad) { D.dal1(a, b, P, TEL, { st: e[ad] }).ad = ad; } function duz(i, j, s) { return [[B[i][0], B[i][1] + s], [B[j][0], B[j][1] + s]]; }
      D.dal1(K[1], K[0], [[Q.kx, B[0][1] + y], [Q.kx, B[0][1] - y]], PIL, { st: e.p }).ad = 'p'; D.dal[0].parcalar.forEach(function (g) { g.style.visibility = 'hidden'; }); hat(K[0], sg, [[Q.kx, B[0][1] - y], [Q.sx, B[0][1] - y]], 'k0'); D.dal1(sg, W[0][0], [[Q.sx, B[0][1] - y], [B[0][0], B[0][1] - y]], TEL, { st: e.s, kop: !sig }).ad = 's'; hat(W[1][0], K[1], [[B[0][0], B[0][1] + y], [Q.kx, B[0][1] + y]], 'k1');
      [[0, 1], [1, 2], [3, 4], [4, 5]].forEach(function (z) { for (n = 0; n < 2; n++) { var P = duz(z[0], z[1], n ? y : -y); if (n) P.reverse(); hat(W[n][z[n]], W[n][z[1 - n]], P, 'h' + z[0] + n); } }); hat(W[0][1], W[0][4], [[B[1][0], B[1][1] - y], [B[1][0] - y, B[1][1] - y], [B[1][0] - y, B[4][1] - y], [B[4][0], B[4][1] - y]], 'd0'); hat(W[1][4], W[1][1], [[B[4][0], B[4][1] + y], [B[4][0] + y, B[4][1] + y], [B[4][0] + y, B[1][1] + y], [B[1][0], B[1][1] + y]], 'd1');
      [0, 2, 3, 5].forEach(function (b, i) { var o = E.oda[i]; x = B[b][0]; c = o.y - o.h + Q.ip; D.dal1(W[0][b], W[1][b], [[x, B[b][1] - y], [x + y, B[b][1] - y], [x + y, c], [x - y, c], [x - y, B[b][1] + y], [x, B[b][1] + y]], AMPUL, { st: e['a' + i], kop: !lam[i], nerde: [x, c] }).ad = 'a' + i; });
      for (i = 0; i < B.length; i++) A.kutu(D.kat.dugum, B[i][0] - 25 * u, B[i][1] - 27 * u, 50 * u, 54 * u, 6 * u, '#B9C5DA', 4.5 * u); D.coz(); if (yeni) D.otur(); goster();
    }
    function goster() { D.kat.kilif.setAttribute('opacity', kes(1 - ic)); D.kat.nokta.setAttribute('opacity', kes(ic)); D.kat.dugum.setAttribute('opacity', kes(ic)); ort.setAttribute('opacity', kes(1 - ic)); }
    function sigorta() { sig = 1 - sig; if (!sig) A.ses.tik(0, .9); kur(); } function ayna() { E.oda.forEach(function (o, i) { var b = D.durum()['a' + i].isik; if (Math.abs(b - o.b2) > .003 || o.b2 === undefined) { o.b2 = b; o.gece.setAttribute('opacity', kes(.62 * (1 - Math.min(1, b)))); } }); }
    return duran({
      boy: function () {
        if (ayni(V)) return; V = A.tuval(svg, [1240, 420], [480, 400]); var d = V.dik, P = d ? { x: 112, y: 372, w: 130, h: 104, kol: 2, kat: 2, cati: 40, m: 32, d: 36, c: 3.6, lx: [.64, .46, .64, .46], es: ['koltuk', '', 'yatak', ''], bos: 1 } : { x: 470, y: 396, w: 240, h: 122, kol: 2, kat: 2, cati: 46, m: 42, d: 46, lx: [.69, .28, .7, .36], es: ['koltuk', 'masa', 'yatak', 'raf'], bos: 1 }; yer(svg, V.w, P.y); E = Ev(svg, P);
        var y0 = P.y - P.h - P.d / 2, y1 = y0 - P.h - P.d, o = E.oda, xm = P.x + P.m * 1.5 + P.w; Q = { u: d ? .52 : .7, ip: d ? 18 : 24, kx: d ? -800 : -1500, sx: d ? 46 : 270, B: [[o[0].lx, y0], [xm, y0], [o[1].lx, y0], [o[2].lx, y1], [xm, y1], [o[3].lx, y1]] };
        kat = el('g', {}, svg); ort = el('g', {}); var k = d ? 3 : 4; [[P.x + k, y0 - P.d / 2 + k * .4, E.W - 2 * k, P.d - k * .8], [P.x + k, y1 - P.d / 2 + k, E.W - 2 * k, P.d - k * 1.4], [xm - P.m / 2 + k * .4, y1 + P.d / 2 - k, P.m - k * .8, P.h + 2 * k]].forEach(function (r) { el('rect', { x: r[0], y: r[1], width: r[2], height: r[3], fill: '#DCE4F0' }, ort); });
        var s = d ? .78 : 1.15, sg = el('g', { transform: 'translate(' + Q.sx + ' ' + y0 + ') scale(' + s + ')' }, svg); A.kutu(sg, -42, -52, 84, 104, 10, '#F3F6FB', 5); A.kutu(sg, -15, -34, 30, 68, 8, '#8C9BB5', 4.5); kol = el('g', {}, sg); A.kutu(kol, -22, -12, 44, 24, 7, R.tut, 4.5); A.yazi(svg, Q.sx, y0 - 52 * s - (d ? 12 : 18), 'Sigorta', { b: d ? 20 : 30, k: 700 }); dokun(svg, Q.sx, y0, 56 * s, 'Sigorta', sigorta);
        ip = o.map(function (z, i) { var x = z.lx + (d ? 26 : 42), yt = z.y - z.h, g = el('g', {}, svg); A.cizgi(g, 'M' + (z.lx + 14 * Q.u) + ' ' + (yt + Q.ip) + 'L' + x + ' ' + (yt + Q.ip + 6) + 'V' + (yt + (d ? 50 : 66)), d ? 2.4 : 3); el('circle', { cx: x, cy: yt + (d ? 54 : 72), r: d ? 7 : 10, fill: R.tut, stroke: R.ink, 'stroke-width': d ? 2.6 : 4 }, g); dokun(svg, z.lx + (d ? 12 : 18), yt + (d ? 44 : 54), d ? 38 : 50, (i + 1) + '. lamba', function () { lam[i] = 1 - lam[i]; g.y = 1; kur(); }); return g; });
        if (!A.k) ic = 0; kk = sig; ver(kol, { transform: 'translate(0 ' + (sig ? -20 : 20) + ')' }); kur(true); ayna();
      },
      git: function (k, canli, kal) {
        if (kal) return;
        if (!canli || !k) { sig = 1; kk = 1; lam = [1, 1, 1, 1]; ic = k ? 1 : 0; kur(true); ver(kol, { transform: 'translate(0 -20)' }); } if (!k && canli) { A.sonra(1.6, function () { if (sig && !A.k) sigorta(); }); }
        if (k === 1 && canli) { A.yuru(.7, function (z) { ic = z; goster(); }, function () { if (!sig) sigorta(); }); }
      },
      kare: function (dt) { D.kare(dt); ayna(); if (Math.abs(sig - kk) > .002) { kk += (sig - kk) * Math.min(1, dt * 16); ver(kol, { transform: 'translate(0 ' + kes(20 - 40 * kk) + ')' }); } ip.forEach(function (g) { if (g.y) { g.y = Math.max(0, g.y - dt * 4); ver(g, { transform: 'translate(0 ' + kes(9 * Math.sin(Math.PI * g.y)) + ')' }); } }); }
    });
  });

  $('#phet').onclick = function () { A.ac({ baslik: 'PhET: Devre Kurma Seti', phet: 'https://phet.colorado.edu/sims/html/circuit-construction-kit-dc/latest/circuit-construction-kit-dc_tr.html' }); };
  A.devre = { coz: coz, parlak: parlak, akis: akis, DEG: DEG, I1: I1, Devre: Devre };
  A.basla({ dosya: '__AD__', yol: ['Giriş', 'Kavramlar', 'Deney', 'Tartışma'] });
})();

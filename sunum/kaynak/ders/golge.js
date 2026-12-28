/* Işık ve gölge: slaytların sahneleri. Yerleri ve sözleri ders/golge.html içinde.
   Bütün gölgeler ışın hesabıdır: Biçimin her noktasından geçen ışın duvara, yere ya da arkadaki kuklaya kadar uzatılır (izdüşüm).
   Dünya metreyledir: x duvar boyunca, y yukarı, z duvardan bize doğru. Bakış eğiktir: derinlik aşağı ve biraz sola kayar, duvar ve kuklalar biçimini korur.
   Renkler: sarı ışık, koyu lacivert ışığın varamadığı yer, turuncu tutulan şey. */
(function () {
  'use strict';
  var A = window.Sunum, R = A.renk, el = A.el, ver = A.ver, $ = A.$, I = R.ink, PI = Math.PI, no = 0;
  var resim = function (kok) { return $('.resim svg', kok); };
  function ekle() { var s = {}; Array.prototype.forEach.call(arguments, function (o) { for (var k in o) s[k] = o[k]; }); return s; }
  /* bir noktanın rengi. T: oraya varan ışık (her lamba 1), p: 0 tek lamba yanıyor, 1 iki lamba. İkinci lamba yanınca göz parlaklığa alışır: Yalnız birinin aydınlattığı yer koyulaşır, soluk gölge seçilir */
  var KARA = [43, 51, 87], TEK = [230, 213, 176], YARI = [198, 181, 146], IKI = [253, 247, 218], YER = [.8, .75, .74];
  function ton(T, p, c) { var h = TEK[c] + (YARI[c] - TEK[c]) * p; return T < 1 ? KARA[c] + (h - KARA[c]) * T : h + (IKI[c] - h) * (T - 1); }
  function renk(T, p, yer) { return 'rgb(' + KARA.map(function (a, c) { return Math.round(ton(T, p, c) * (yer ? YER[c] : 1)); }).join() + ')'; }

  /* ---- biçimler: yol sözü -> noktalar. (0, 0) çubuğun bağlandığı yer, y yukarı ---- */
  function noktala(d, b) {
    var h = [], q, x, y, m, re = /([MLCQ])([^MLCQZ]*)/g, i, j, n;
    while ((m = re.exec(d))) {
      n = m[2].match(/-?\d*\.?\d+/g).map(Number); var u = m[1] === 'C' ? 6 : m[1] === 'Q' ? 4 : 2, adim = u === 6 ? 10 : 5;
      for (i = 0; i < n.length; i += u) {
        if (u === 2) { if (m[1] === 'M' && !i) h.push(q = []); q.push([n[i], n[i + 1]]); }
        else for (j = 1; j <= adim; j++) { var t = j / adim, s = 1 - t, e = u === 6 ? [s * s * s, 3 * s * s * t, 3 * s * t * t, t * t * t] : [s * s, 2 * s * t, t * t], p = [0, 0]; [0, 1].forEach(function (c) { p[c] = e[0] * [x, y][c]; for (var k = 1; k < e.length; k++) p[c] += e[k] * n[i + (k - 1) * 2 + c]; }); q.push(p); }
        x = n[i + u - 2]; y = n[i + u - 1];
      }
    }
    return h.map(function (r) { return r.map(function (p) { return [p[0] * b, -p[1] * b]; }); });
  }
  function serit(p, w0, w1) {                                                     // uca doğru incelen, ucu yuvarlak kuyruk
    var a = [], b = [], i, s = function (t, k) { var u = 1 - t; return u * u * u * p[0][k] + 3 * u * u * t * p[1][k] + 3 * u * t * t * p[2][k] + t * t * t * p[3][k]; };
    for (i = 0; i <= 14; i++) { var t = i / 14, dx = s(t + .01, 0) - s(t - .01, 0), dy = s(t + .01, 1) - s(t - .01, 1), L = Math.hypot(dx, dy) || 1, w = w0 + (w1 - w0) * t; a.push([s(t, 0) - dy / L * w, s(t, 1) + dx / L * w]); b.unshift([s(t, 0) + dy / L * w, s(t, 1) - dx / L * w]); }
    var e = p[3], q = Math.atan2(a[14][1] - e[1], a[14][0] - e[0]); for (i = 1; i < 5; i++) a.push([e[0] + Math.cos(q - i * PI / 5) * w1, e[1] + Math.sin(q - i * PI / 5) * w1]); return yolu(a.concat(b));
  }
  function daire(x, y, rx, ry) { var a = [], n = rx > 8 ? 36 : 16; for (var i = 0; i < n; i++) a.push([x + rx * Math.cos(i / n * 2 * PI), y + (ry || rx) * Math.sin(i / n * 2 * PI)]); return yolu(a); }
  function yolu(n, acik) { var d = ''; for (var i = 0; i < n.length; i++) d += (i ? 'L' : 'M') + n[i][0].toFixed(1) + ' ' + n[i][1].toFixed(1); return n.length ? d + (acik ? '' : 'Z') : ''; }
  function alan(n) { var t = 0, a = n[n.length - 1]; for (var i = 0; i < n.length; i++) { t += a[0] * n[i][1] - n[i][0] * a[1]; a = n[i]; } return t; }

  /* kuklalar: dis parçaları birleşip dış biçimi, delik göz deliğini, cizgi yüzdeki ince çizgileri verir. sap: çubuğun yerden boyu */
  var KUKLA = [
    { ad: 'Kedi', renk: '#E2A75A', b: .0102, sap: .3, dis: [serit([[20, -7], [62, 4], [66, -34], [47, -50]], 6.5, 5), 'M-23-73C-25-83-24-94-21-103C-20-105-18-105-16-104C-12-100-8-97-5-93C-2-94 2-94 5-93C8-97 12-100 16-104C18-105 20-105 21-103C24-94 25-83 23-73C22-61 12-54 0-54C-12-54-22-61-23-73Z', 'M-13-62C-16-48-27-40-30-20C-32-8-30 0-22 0L22 0C30 0 32-8 30-20C27-40 16-48 13-62Z'], delik: [daire(-9.5, -77, 4, 4.8), daire(9.5, -77, 4, 4.8)], cizgi: 'M-3-68L3-68L0-65ZM-8 0L-8-15M8 0L8-15' },
    { ad: 'Fare', renk: '#C9D3E6', b: .0098, sap: .3, dis: [serit([[30, -7], [64, 2], [72, -26], [52, -36]], 3.4, 2), daire(3, -50, 12, 13), daire(-15, -51, 16, 17), 'M-46-13C-40-25-31-37-16-42C2-49 31-44 37-20C40-6 33 0 23 0L-22 0C-31 0-40-5-46-13Z'], delik: [daire(-29, -28, 3.8)], cizgi: daire(-15, -51, 8.5, 9.5) + 'M-46-13L-42-16' },
    { ad: 'Kuş', renk: '#2A9D8F', b: .0098, sap: .74, dis: ['M0-64C10-64 13-53 12-42C15-28 9-14 5-9L15 4C6 9-6 9-15 4L-5-9C-9-14-15-28-12-42C-13-53-10-64 0-64Z', 'M9-59L23-53L10-47Z', 'M8-47C22-60 41-75 72-73C70-64 66-59 61-56C62-49 56-43 50-42C48-35 41-31 34-32C29-24 18-21 8-26Z', 'M-8-47C-22-60-41-75-72-73C-70-64-66-59-61-56C-62-49-56-43-50-42C-48-35-41-31-34-32C-29-24-18-21-8-26Z'], delik: [daire(3, -55, 3)], cizgi: 'M16-41C26-51 38-59 52-62M-16-41C-26-51-38-59-52-62' }
  ];
  KUKLA.forEach(function (k) {
    k.halka = k.dis.map(function (d) { return { n: noktala(d, k.b)[0], i: 1 }; }).concat(k.delik.map(function (d) { return { n: noktala(d, k.b)[0], i: -1 }; })); k.halka.forEach(function (h) { if (alan(h.n) * h.i < 0) h.n.reverse(); }); k.ince = noktala(k.cizgi, k.b);
    k.en = [1e9, -1e9]; k.boy = 0; k.halka.forEach(function (h) { h.n.forEach(function (p) { k.en[0] = Math.min(k.en[0], p[0]); k.en[1] = Math.max(k.en[1], p[0]); k.boy = Math.max(k.boy, p[1]); }); });
  });

  /* ---- A.cocuk ile aynı eklemlerden çocuğun dış biçimi (metre): gölgesi de onunla birlikte yürür ---- */
  function cocukHalka(o, m) {
    var kal = o.kal || [0, -48], om = o.om || [0, -80], eller = o.el || [[-18, -48], [18, -48]], ayak = o.ayak || [[-9, 0], [9, 0]], H = [], u = m / 120, y = o.ters ? -1 : 1;
    var ax = om[0] - kal[0], ay = om[1] - kal[1], L = Math.hypot(ax, ay) || 1, dx = ax / L, dy = ay / L, bx = om[0] + dx * 22, by = om[1] + dy * 22;
    function eklem(a, b, B, yon) { var x = b[0] - a[0], z = b[1] - a[1], q = Math.hypot(x, z) || 1, d = Math.min(B * .995, q), k = Math.sqrt(Math.max(0, B * B / 4 - d * d / 4)); return [(a[0] + b[0]) / 2 + z / q * k * yon, (a[1] + b[1]) / 2 - x / q * k * yon]; }
    function kapsul(a, b, r) { var t = Math.atan2(b[1] - a[1], b[0] - a[0]), n = [], i; for (i = 0; i <= 6; i++) n.push([b[0] + r * Math.cos(t - PI / 2 + i * PI / 6), b[1] + r * Math.sin(t - PI / 2 + i * PI / 6)]); for (i = 0; i <= 6; i++) n.push([a[0] + r * Math.cos(t + PI / 2 + i * PI / 6), a[1] + r * Math.sin(t + PI / 2 + i * PI / 6)]); H.push(n); }
    ayak.forEach(function (f, n) { var a = [kal[0] + (n ? 4 : -4), kal[1]], b = [f[0], f[1] - 6], e = eklem(a, b, 48, 1); kapsul(a, e, 7); kapsul(e, b, 7); H.push([[f[0] - 8, f[1]], [f[0] - 8, f[1] - 8], [f[0] + 6, f[1] - 8.5], [f[0] + 14, f[1] - 4], [f[0] + 14, f[1]]]); });
    eller.forEach(function (h) { var a = [om[0], om[1] + 4], e = eklem(a, h, 46, -1); kapsul(a, e, 6.5); kapsul(e, h, 6); });
    H.push([[-12, 6], [12, 6], [12, -L - 4], [-12, -L - 4]].map(function (p) { return [kal[0] - dy * p[0] - dx * p[1], kal[1] + dx * p[0] - dy * p[1]]; })); H.push(noktala(daire(bx, by, 17.8), 1)[0].map(function (p) { return [p[0], -p[1]]; })); if (o.uzun) H.push([[bx - 18, by - 4], [bx + 4, by - 10], [bx + 2, by + 21], [bx - 16, by + 23]]);
    return H.map(function (n) { n = n.map(function (p) { return [p[0] * u * y, -p[1] * u]; }); if (alan(n) < 0) n.reverse(); return { n: n, i: 1 }; });
  }

  /* noktaların dış çevresi (dışbükey) */
  function cevre(n) {
    var p = n.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }), o = [], i, t; function don(a, b, c) { return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); }
    for (i = 0; i < p.length; i++) { while (o.length > 1 && don(o[o.length - 2], o[o.length - 1], p[i]) <= 0) o.pop(); o.push(p[i]); } for (t = o.length + 1, i = p.length - 2; i >= 0; i--) { while (o.length >= t && don(o[o.length - 2], o[o.length - 1], p[i]) <= 0) o.pop(); o.push(p[i]); } o.pop(); return o;
  }
  /* çocuğun gövdesi kâğıt gibi değildir: her parça (hepsi dışbükey) önden arkaya KAL kadar uzatılır, yere düşen gölgesi incelip kaybolmaz */
  var KAL = .1; function kalin(H) { return H.map(function (h) { return { i: 1, n: [-KAL, KAL].reduce(function (t, d) { return t.concat(h.n.map(function (p) { return [p[0], p[1], p[2] + d]; })); }, []), dis: true }; }); }

  /* ---- izdüşüm ---- */
  function dunya(H, q) { var c = Math.cos(q.a || 0), s = Math.sin(q.a || 0), y = q.y || 0; return H.map(function (h) { return { i: h.i, n: h.n.map(function (p) { return [q.x + p[0] * c, y + p[1], q.z + p[0] * s]; }) }; }); }
  /* f(p) < s olan bölüm kalır: lambanın hizasını geçen nokta perdeye gölge düşürmez */
  function kirp(n, f, s) {
    var i, a, b, fa, fb, o = [], hep = true; for (i = 0; i < n.length; i++) if (f(n[i]) >= s) { hep = false; break; } if (hep) return n;
    a = n[n.length - 1]; fa = f(a); for (i = 0; i < n.length; i++) { b = n[i]; fb = f(b); if ((fa < s) !== (fb < s)) { var t = (s - fa) / (fb - fa); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]); } if (fb < s) o.push(b); a = b; fa = fb; } return o;
  }
  var fz = function (p) { return p[2]; }, fy = function (p) { return p[1]; };
  function duvara(n, L) { return kirp(n, fz, L.z - .03).map(function (p) { var t = L.z / (L.z - p[2]); return [L.x + (p[0] - L.x) * t, L.y + (p[1] - L.y) * t, 0]; }); }
  function yere(n, L) { return kirp(n, fy, L.y - .03).map(function (p) { var t = L.y / (L.y - p[1]); return [L.x + (p[0] - L.x) * t, 0, L.z + (p[2] - L.z) * t]; }); }
  /* arkadaki kuklanın düzlemine düşen gölge; B: { x, z, a } */
  function karta(n, L, B) {
    var c = Math.cos(B.a), s = Math.sin(B.a), nx = -s, nz = c, d = (L.x - B.x) * nx + (L.z - B.z) * nz; if (d < 0) { nx = -nx; nz = -nz; d = -d; } var f = function (p) { return (p[0] - B.x) * nx + (p[2] - B.z) * nz; };
    n = kirp(kirp(n, f, d - .03), function (p) { return -f(p); }, -.005); return n.map(function (p) { var t = d / (d - f(p)); return [L.x + (p[0] - L.x) * t, L.y + (p[1] - L.y) * t, L.z + (p[2] - L.z) * t]; });
  }
  function bak(G, p) { return [G.x + (p[0] - G.ax * p[2]) * G.s, G.y + (G.k * p[2] - p[1]) * G.s]; }
  /* H engellerinin gölgesi, resim noktalarıyla; al(noktalar) her parça için bir kez. Parçaların dönüş yönü aynıdır, böylece üst üste binince birleşirler, delikler açık kalır */
  function golgeler(G, H, L, yer, al) {
    for (var i = 0; i < H.length; i++) { var h = H[i].n, y2 = h.length / 2, f = yer ? yere : duvara, n = H[i].dis ? f(h.slice(0, y2), L).concat(f(h.slice(y2), L)) : f(h, L), k, gor = false; if (n.length < 3) continue; for (k = 0; k < n.length; k++) if (yer ? n[k][2] > 0 : n[k][1] > 0) { gor = true; break; } if (!gor) continue; n = n.map(function (p) { p = bak(G, p); p[0] = A.sinir(p[0], -9999, 9999); p[1] = A.sinir(p[1], -9999, 9999); return p; }); if (H[i].dis) n = cevre(n); if (alan(n) * H[i].i < 0) n.reverse(); al(n); }
  }
  function golgeYolu(G, H, L, yer) { var d = ''; golgeler(G, H, L, yer, function (n) { d += yolu(n); }); return d; }
  /* ince yuvarlak çubuk: her zaman lambaya dönük bir şerit */
  function cubuk(x, z, y0, y1, w, L) { var dx = x - L.x, dz = z - L.z, d = Math.hypot(dx, dz) || 1, u = -dz / d * w, v = dx / d * w; return { i: 1, n: [[x - u, y0, z - v], [x + u, y0, z + v], [x + u, y1, z + v], [x - u, y1, z - v]] }; }

  /* ---- çizilen şeyler ---- */
  var KAT = '#2B3357';
  function Kart(ust, k, o) {
    o = o || {}; var g = el('g', { 'class': 'esya' }, ust), id = 'kes' + (++no), w = o.w || 4, Q = { g: g, k: k };
    Q.vur = el('path', { fill: 'transparent', stroke: 'transparent', 'stroke-linejoin': 'round', 'stroke-width': 24 }, g); if (o.sap !== 0) { Q.taban = el('ellipse', { fill: '#8C9BB5', stroke: I, 'stroke-width': w * .8 }, g); Q.sap = [A.cizgi(g, '', w * 2.6), A.cizgi(g, '', w * 1.1, '#D9B98A')]; }
    Q.dis = el('path', { 'class': 'kenar', fill: 'none', stroke: I, 'stroke-width': w * 2, 'stroke-linejoin': 'round' }, g); Q.ic = el('path', { fill: k.renk }, g); Q.ince = A.cizgi(g, '', w * .62); Q.golge = el('path', { fill: KAT, opacity: 0 }, g); Q.kes = el('path', {}, el('clipPath', { id: id }, g)); Q.ust = [0, 1].map(function () { return el('path', { fill: KAT, opacity: 0, 'clip-path': 'url(#' + id + ')' }, g); });
    /* q: { x, y, z, a }; kar: ışık almayan yüzün koyuluğu; ust: öndeki kuklaların bu kuklaya düşen gölgesi [{ d, o }] */
    Q.ciz = function (G, q, kar, us) {
      ver(Q.golge, { opacity: (kar || 0).toFixed(3) }); Q.ust.forEach(function (e, n) { var u = us && us[n], m = u ? u.d : ''; if (e.son !== m) ver(e, { d: e.son = m }); ver(e, { opacity: u ? u.o.toFixed(3) : 0 }); });
      var yer = [q.x, q.y, q.z, q.a, G.s, G.x, G.y].join(); if (Q.son === yer) return; Q.son = yer;          // kıpırdamayan kukla yeniden çizilmez
      var d = '', H = dunya(k.halka, q), t = bak(G, [q.x, 0, q.z]), b = bak(G, [q.x, q.y + .04, q.z]); H.forEach(function (h) { d += yolu(h.n.map(function (p) { return bak(G, p); })); }); [Q.vur, Q.dis, Q.ic, Q.golge, Q.kes].forEach(function (e) { ver(e, { d: d }); });
      ver(Q.ince, { d: k.ince.map(function (n) { return yolu(dunya([{ n: n }], q)[0].n.map(function (p) { return bak(G, p); }), true); }).join('') });
      if (Q.sap) { ver(Q.taban, { cx: t[0], cy: t[1], rx: .14 * G.s, ry: Math.max(.14 * G.k * G.s, 4) }); Q.sap.forEach(function (e) { ver(e, { d: 'M' + t[0].toFixed(1) + ' ' + t[1].toFixed(1) + 'L' + b[0].toFixed(1) + ' ' + b[1].toFixed(1) }); }); }
    };
    return Q;
  }
  function Lamba(ust, o) {
    o = o || {}; var g = el('g', { 'class': 'esya' }, ust), w = o.w || 4, taban = el('ellipse', { fill: '#5B6E94', stroke: I, 'stroke-width': w * .8 }, g), s = [A.cizgi(g, '', w * 2.6), A.cizgi(g, '', w * 1.1, '#8C9BB5')], vur = el('path', { fill: 'none', stroke: 'transparent', 'stroke-width': 44, 'stroke-linecap': 'round' }, g), top = el('circle', { 'class': 'kenar', stroke: I, 'stroke-width': w }, g);
    return { g: g, ciz: function (G, l) { var t = bak(G, [l.x, 0, l.z]), b = bak(G, [l.x, l.y, l.z]), d = 'M' + t[0].toFixed(1) + ' ' + t[1].toFixed(1) + 'L' + b[0].toFixed(1) + ' ' + b[1].toFixed(1), r = Math.max(.13, l.r || 0) * G.s, y = l.b; ver(taban, { cx: t[0], cy: t[1], rx: .17 * G.s, ry: Math.max(.17 * G.k * G.s, 5) }); s.forEach(function (e) { ver(e, { d: d }); }); ver(vur, { d: d }); ver(top, { cx: b[0], cy: b[1], r: r, fill: 'rgb(' + [174 + 81 * y, 187 + 24 * y, 209 - 131 * y].map(Math.round).join() + ')' }); } };
  }
  /* uzaktaki önce, yakındaki sonra çizilir. Tutulan ya da klavyeyle seçili olan yerinden oynatılmaz (parmak onu kaybetmesin), ötekiler onun çevresine dizilir */
  function sirala(ust, L) {
    var e = L.slice().sort(function (a, b) { return a.z - b.z; }).map(function (q) { return q.g; }), var0 = Array.prototype.slice.call(ust.children), i, s = -1; for (i = 0; i < e.length; i++) if (e[i] !== var0[i]) break; if (i === e.length) return;
    e.forEach(function (g, n) { if (s < 0 && (g.classList.contains('tutuldu') || g === document.activeElement)) s = n; }); if (s < 0) { e.forEach(function (g) { ust.appendChild(g); }); return; }
    for (i = 0; i < s; i++) ust.insertBefore(e[i], e[s]); for (i = s + 1; i < e.length; i++) ust.appendChild(e[i]);
  }

  /* ---- slaytlardaki oda: duvar, yer, bir ya da iki nokta lamba. q: { x, y, w, h (çerçeve), s, gx, gy (dünyanın sıfırı), ax, k }.
     O.F: gölge düşürenler { H, x, y, z, a, sap }, O.L: lambalar { x, y, z, b }. O.ciz() ışığı ve gölgeyi çizer; figürü sahne çizer (O.kat) ---- */
  function Oda(ust, q) {
    var id = 'oda' + (++no), G = { x: q.gx, y: q.gy, s: q.s, ax: q.ax === undefined ? .5 : q.ax, k: q.k || .42 }, O = { G: G, F: [], L: [], q: q }, tan = el('defs', {}, ust);
    function kes(ad, x, y, w, h, r) { el('rect', { x: x, y: y, width: w, height: h, rx: r || 0 }, el('clipPath', { id: id + ad }, tan)); return 'url(#' + id + ad + ')'; }
    var kap = el('g', { 'clip-path': kes('k', q.x, q.y, q.w, q.h, 14) }, ust), P = [['d', q.y, q.gy - q.y], ['y', q.gy, q.y + q.h - q.gy]].map(function (z, n) { var r = el('rect', { x: q.x - 2, y: z[1], width: q.w + 4, height: z[2] + 2 }, kap), g = el('g', { 'clip-path': kes(z[0], q.x - 2, z[1], q.w + 4, z[2] + 2) }, kap), c = el('path', {}, el('clipPath', { id: id + 'g' + n }, tan)); return { r: r, bir: el('path', {}, g), iki: el('path', {}, g), hep: el('path', { 'clip-path': 'url(#' + id + 'g' + n + ')' }, g), c: c }; });
    var d = '', i, e = (q.h + q.y - q.gy) / (G.k * q.s); for (i = -4; i < 40; i++) { var a = bak(G, [i, 0, 0]), b = bak(G, [i, 0, e]); d += 'M' + a.map(Math.round).join(' ') + 'L' + b.map(Math.round).join(' '); } var tahta = A.cizgi(kap, d, 2.5); ver(tahta, { opacity: .16 }); A.cizgi(kap, 'M' + (q.x - 4) + ' ' + q.gy + 'h' + (q.w + 8), 4);
    O.alt = el('g', {}, kap); O.kat = el('g', {}, kap); O.perde = el('rect', { x: q.x - 2, y: q.y - 2, width: q.w + 4, height: q.h + 4, fill: '#141B33', opacity: 0, 'pointer-events': 'none' }, kap); O.cerceve = A.kutu(ust, q.x, q.y, q.w, q.h, 14, 'none', 5); O.cerceve.style.pointerEvents = 'none';
    O.engel = function (L) { var H = []; O.F.forEach(function (f) { H = H.concat(dunya(f.H, f)); if (f.sap) H.push(cubuk(f.x, f.z, 0, f.y + .04, .022, L)); }); return H; };
    O.ciz = function () {
      var a = O.L[0].b, b = O.L[1] ? O.L[1].b : 0, p2 = Math.max(0, a + b - 1);
      P.forEach(function (p, yer) { var g0 = golgeYolu(G, O.engel(O.L[0]), O.L[0], yer), g1 = O.L[1] && O.L[1].b > 0 ? golgeYolu(G, O.engel(O.L[1]), O.L[1], yer) : ''; ver(p.r, { fill: renk(a + b, p2, yer) }); ver(p.bir, { d: g0, fill: renk(b, p2, yer) }); ver(p.c, { d: g0 }); ver(p.iki, { d: g1, fill: renk(a, p2, yer) }); ver(p.hep, { d: g1, fill: renk(0, p2, yer) }); });
    };
    return O;
  }
  function bicim(k) { return { H: KUKLA[k].halka, k: KUKLA[k] }; }

  /* ---- 1. Kapak ve 11. Kapanış: gece, sokak lambasının altından geçen çocuk. Gölgesi yaklaşırken kısalır, uzaklaşırken uzar ---- */
  function yuruyus(t) { var u = Math.sin(t), ay = function (p) { return [Math.sin(p) * 22 + 2, -Math.max(0, Math.cos(p)) * 11]; }; return { ust: '#7259B8', kal: [0, -46 + Math.abs(u) * 2], om: [3, -78], el: [[u * 19 + 2, -46], [-u * 19 + 4, -46]], ayak: [ay(t), ay(t + PI)] }; }
  function sokak(kok, yatay, dik) {
    var svg = resim(kok), Q, G, golge, kap, x, t = 0, L = { x: 0, y: 3.15, z: 0 }, BOY = 1.32, Z = .95;
    function ciz() {
      var o = yuruyus(t), H = kalin(dunya(cocukHalka(o, BOY), { x: x, z: Z })), p = bak(G, [x, 0, Z]), m = A.sinir((5.6 - Math.abs(x)) / 1.1, 0, 1); ver(golge, { d: golgeYolu(G, H, L, true) });
      kap.innerHTML = '<g transform="translate(' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ') scale(' + (G.s * BOY / 120).toFixed(3) + ')">' + A.cocuk(o) + '</g>'; ver(kap, { opacity: m.toFixed(3) });
    }
    return {
      boy: function () {
        var V = A.tuval(svg, yatay.boy, dik.boy), s; Q = V.dik ? dik : yatay; s = Q.s; G = { x: Q.x, y: Q.y, s: s, ax: 0, k: .27 }; Q.yildiz.forEach(function (p) { el('circle', { cx: p[0], cy: p[1], r: 2.6, fill: '#fff', opacity: .6 }, svg); });
        el('rect', { x: -900, y: Q.y - s * .16, width: V.w + 1800, height: V.h * 2, fill: '#2B3357' }, svg); var id = 'pist' + (++no); el('ellipse', { cx: Q.x, cy: Q.y + s * .16, rx: s * 5, ry: s * .98 }, el('clipPath', { id: id }, svg)); el('ellipse', { cx: Q.x, cy: Q.y + s * .16, rx: s * 5, ry: s * .98, fill: '#EAD8A2' }, svg);
        golge = el('path', { fill: '#2B3357' }, el('g', { 'clip-path': 'url(#' + id + ')' }, svg)); var h = L.y * s, w = s * .1;
        el('path', { d: 'M' + (Q.x - s * .34) + ' ' + (Q.y - h) + 'L' + (Q.x - s * 1.5) + ' ' + Q.y + 'H' + (Q.x + s * 1.5) + 'L' + (Q.x + s * .34) + ' ' + (Q.y - h) + 'Z', fill: '#FFC93C', opacity: 0 }, svg);
        A.cizgi(svg, 'M' + Q.x + ' ' + Q.y + 'V' + (Q.y - h - s * .1), w + 6); A.cizgi(svg, 'M' + Q.x + ' ' + Q.y + 'V' + (Q.y - h - s * .1), w, '#8C9BB5'); el('circle', { cx: Q.x, cy: Q.y - h + s * .1, r: s * .17, fill: R.sari, stroke: I, 'stroke-width': 4 }, svg); A.sekil(svg, 'M' + (Q.x - s * .42) + ' ' + (Q.y - h + s * .06) + 'Q' + (Q.x - s * .34) + ' ' + (Q.y - h - s * .3) + ' ' + Q.x + ' ' + (Q.y - h - s * .3) + 'T' + (Q.x + s * .42) + ' ' + (Q.y - h + s * .06) + 'Z', '#8C9BB5', 4);
        A.kutu(svg, Q.x - s * .16, Q.y - s * .2, s * .32, s * .26, 4, '#8C9BB5', 4); kap = el('g', {}, svg); x = Q.bas; ciz();
      },
      git: function () { x = Q.bas; ciz(); }, kare: function (dt) { if (A.az) return; t += dt * 5; x += dt * .7; if (x > 5.7) x = -5.7; ciz(); }
    };
  }
  A.sahne('kapak', function (kok) { return sokak(kok, { boy: [1366, 470], x: 900, y: 270, s: 90, bas: -2.6, yildiz: [[610, 34], [735, 96], [1040, 20], [1130, 110], [1240, 48], [1320, 150], [560, 190], [1010, 190]] }, { boy: [480, 400], x: 262, y: 196, s: 60, bas: -1.9, yildiz: [[60, 60], [150, 20], [360, 40], [430, 110], [40, 150]] }); });
  A.sahne('kapanis', function (kok) { return sokak(kok, { boy: [1366, 420], x: 760, y: 290, s: 84, bas: 1.6, yildiz: [[930, 60], [1040, 20], [1130, 110], [1240, 48], [1320, 150], [560, 60], [420, 30], [140, 80], [260, 130]] }, { boy: [480, 330], x: 230, y: 206, s: 58, bas: 1.4, yildiz: [[60, 40], [150, 10], [360, 30], [430, 90], [40, 120]] }); });

  /* ---- 2. Tahmin: lamba kediye yaklaşınca gölge nereye kadar uzar? Duvara dokunulur ---- */
  A.sahne('isinma', function (kok) {
    var svg = resim(kok), O, C, lam, g, iz, V, Q, z0 = 3.3, z1 = 1.62, KED = ekle(KUKLA[0], {}), T = A.tahmin(svg, { uzak: 1300, yer: function (k) { var p = bak(O.G, [Q.serit, .5 + k * (Q.tavan - .5), 0]); return { x: p[0], y: p[1], a: 0 }; } });
    svg.addEventListener('pointerdown', function (e) { var p = A.nokta(svg, e); if (p.x < 0 || p.x > Q.w || p.y < -6 || p.y > Q.gy + 4) e.stopPropagation(); }, true);          // duvarın her yerine dokunulur, yere dokunmak tahmin sayılmaz
    var k = ekle(KED, { halka: KED.halka.map(function (h) { return { i: h.i, n: h.n.map(function (p) { return [p[0] * 1.2, p[1] * 1.2]; }) }; }), ince: KED.ince.map(function (n) { return n.map(function (p) { return [p[0] * 1.2, p[1] * 1.2]; }); }) }), D = { x: 4.4, y: 0, z: .95, a: 0, H: k.halka };
    function koy(z) { O.L[0].z = z; O.ciz(); C.ciz(O.G, D); lam.ciz(O.G, O.L[0]); }
    function ucu(a) { iz.textContent = ''; if (!a) return; var L = O.L[0], t = L.z / (L.z - D.z), y = L.y + (1.285 - L.y) * t, p = bak(O.G, [D.x + .25 * t, y, 0]), e = bak(O.G, [Q.serit, y, 0]); var c = A.cizgi(iz, 'M' + (p[0] + 12) + ' ' + p[1] + 'H' + (e[0] - 16), 5); ver(c, { 'stroke-dasharray': '3 13', opacity: a }); ver(A.sekil(iz, 'M' + e[0] + ' ' + e[1] + 'l-22-13v26Z', I, 3), { opacity: a }); }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 330], [480, 300]); Q = V.dik ? { s: 54, gx: 60, gy: 236, h: 294, w: 474, serit: 7, tavan: 4.1 } : { s: 86, gx: 250, gy: 238, h: 324, w: 1234, serit: 7, tavan: 2.66 }; O = Oda(svg, { x: 3, y: 3, w: Q.w, h: Q.h, s: Q.s, gx: Q.gx, gy: Q.gy, ax: V.dik ? .9 : 1.1, k: .3 });
        O.F = [D]; O.L = [{ x: 4.4, y: .42, z: z0, b: 1 }]; C = Kart(O.kat, k, { sap: 0, w: V.dik ? 3 : 4 }); lam = Lamba(O.kat, { w: V.dik ? 3 : 4 }); iz = el('g', {}, svg); g = el('g', {}, svg);
      },
      git: function (n, canli) { koy(n && !canli ? z1 : z0); ucu(n && !canli ? 1 : 0); T.ciz(g); if (n && canli) { A.beklet(); A.sonra(.3, function () { A.yuru(3, function (q) { koy(z0 + (z1 - z0) * A.yumusak(q)); }, function () { A.yuru(.4, ucu, A.goster); }); }); } }
    };
  });

  /* ---- 3. Karanlık: lamba yanınca gölge belirir ---- */
  A.sahne('karanlik', function (kok) {
    var svg = resim(kok), O, lam, poz = { ust: '#7259B8', kal: [0, -51], om: [1, -83], el: [[-32, -114], [34, -114]], ayak: [[-13, 0], [13, 0]] }, D = { x: 5.4, z: 1.5, a: 0, y: 0, H: cocukHalka(poz, 1.32) };
    function koy(b) { O.L[0].b = b; O.ciz(); lam.ciz(O.G, O.L[0]); ver(O.perde, { opacity: (.8 * (1 - b)).toFixed(3) }); }
    return {
      boy: function () {
        var V = A.tuval(svg, [1240, 430], [480, 380]), q = V.dik ? { x: 3, y: 3, w: 474, h: 374, s: 74, gx: -140, gy: 262, ax: .5 } : { x: 3, y: 3, w: 1234, h: 424, s: 112, gx: 60, gy: 300, ax: .9 }; O = Oda(svg, q); O.G.k = .32; O.F = [D]; O.L = [{ x: 5.1, y: .55, z: 3, b: 0 }];
        var p = bak(O.G, [D.x, 0, D.z]); el('g', { transform: 'translate(' + p[0] + ' ' + p[1] + ') scale(' + q.s * 1.32 / 120 + ')' }, O.kat).innerHTML = A.cocuk(poz); lam = Lamba(O.kat, {}); koy(0);
      },
      git: function (k, canli) { if (!k) koy(0); else if (!canli) koy(1); else { A.beklet(); A.yuru(.7, koy, function () { A.sonra(.5, A.goster); }); } }
    };
  });

  /* ---- 4. Uzaklık: kedi ile fare iki rayda, lamba ile duvar arasında kayar ---- */
  A.sahne('uzaklik', function (kok) {
    var svg = resim(kok), V, O, L = [], lam, Z0 = [.5, 1.9], EN = [.4, 1.95], Z = Z0.slice(), elle = false, is = null;
    function ciz() { O.ciz(); L.forEach(function (q, i) { q.C.ciz(O.G, q.D, .45 * (1 - O.L[0].b)); var p = bak(O.G, [q.D.x, 0, q.D.z]); ver(q.tut, { transform: 'translate(' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ')' }); q.tut.style.display = elle ? '' : 'none'; }); lam.ciz(O.G, O.L[0]); }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 370], [480, 390]); var d = V.dik; O = Oda(svg, d ? { x: 3, y: 3, w: 474, h: 384, s: 53, gx: 0, gy: 284, ax: .5, k: .42 } : { x: 3, y: 3, w: 1234, h: 364, s: 88, gx: 80, gy: 216, ax: .5, k: .42 }); var zl = 3.6, x = d ? 3.4 : 4.4; O.L = [{ x: x, y: .55, z: zl, b: 0 }]; L = [];
        lam = Lamba(O.kat, { w: d ? 3 : 4 }); [0, 1].forEach(function (i) {
          var X = d ? [x - .3, x + 1.6][i] : [x - .3, x + 2][i], q = { D: { x: X, y: KUKLA[i].sap, z: Z[i], a: 0, H: KUKLA[i].halka, sap: 1 } }, a = bak(O.G, [X, 0, EN[0]]), b = bak(O.G, [X, 0, EN[1]]); A.cizgi(O.alt, 'M' + a + 'L' + b, d ? 7 : 9); A.cizgi(O.alt, 'M' + a + 'L' + b, d ? 3 : 4, '#fff');
          q.C = Kart(O.kat, KUKLA[i], { w: d ? 3 : 4 }); q.tut = el('g', {}, svg); el('circle', { r: 32, fill: 'transparent' }, q.tut); el('circle', { r: d ? 14 : 18, fill: R.tut, stroke: I, 'stroke-width': 4 }, q.tut); A.cizgi(q.tut, 'M-8 0H8M-4-4-9 0-4 4M4-4 9 0 4 4', 2.8).setAttribute('transform', 'rotate(' + Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / PI + ')');
          var tut = function (z) { q.D.z = Z[i] = A.sinir(z, EN[0], EN[1]); ciz(); }, ux = b[0] - a[0], uy = b[1] - a[1], u2 = ux * ux + uy * uy, bz = 0; A.tut(svg, q.tut, { ad: i ? 'Fare' : 'Kedi', al: function (px, py) { bz = px || py ? q.D.z - (EN[0] + ((px - a[0]) * ux + (py - a[1]) * uy) / u2 * (EN[1] - EN[0])) : 0; }, cek: function (px, py) { tut(bz + EN[0] + ((px - a[0]) * ux + (py - a[1]) * uy) / u2 * (EN[1] - EN[0])); }, tus: function (k) { tut(q.D.z - k * .15); } }); L.push(q);
        });
        O.F = L.map(function (q) { return q.D; }); O.kat.appendChild(lam.g); ciz();
      }, cik: function () { elle = false; },
      git: function (k, canli) { A.birak(is); if (k < 2 || !elle) { Z = Z0.slice(); L.forEach(function (q, i) { q.D.z = Z[i]; }); } elle = k > 1; O.L[0].b = k && !(k === 1 && canli) ? 1 : 0; ciz(); if (k === 1 && canli) is = A.yuru(.6, function (q) { O.L[0].b = q; ciz(); }); }
    };
  });

  /* ---- Güneş: 21 Mart ya da 23 Eylül günü, 39. enlem; güneye bakıyoruz, doğu solda. h: 0 doğuş, 90 öğle, 180 batış.
     golgeV: bir metrelik çubuğun gölgesi (sağa batı, bize doğru kuzey). Güneş resimde gölgenin ucundan çubuğun tepesine giden doğrunun üstündedir.
     Ufuk çizgisi hep tepenin (çocuğun gözünün) hizasında çizilir: Güneş ufukta doğar (h 0), orada batar, gündüz hep tepenin yukarısındadır ---- */
  var CF = Math.cos(39 * PI / 180), TF = Math.tan(39 * PI / 180);
  function golgeV(h) { var a = h * PI / 180; return [Math.cos(a) / (Math.sin(a) * CF), TF]; }
  function Gok(q) {                                                                // q: { G, x, z (dibi), b (boyu), rx, ry: Güneş'in yolu, tepeden ölçülür }
    var G = q.G, p = bak(G, [q.x, q.b, q.z]), e = (1 + TF * G.k) * CF;
    return { tepe: p, gunes: function (h) { var a = h * PI / 180, dx = -Math.cos(a), dy = -Math.sin(a) * e, t = 1 / Math.hypot(dx / q.rx, dy / q.ry); return [p[0] + dx * t, p[1] + dy * t]; }, saat: function (X, Y) { return Math.atan2(Math.max(0, p[1] - Y) / e, p[0] - X) * 180 / PI; }, uc: function (h) { var v = golgeV(h); return bak(G, [q.x + v[0] * q.b, 0, q.z + v[1] * q.b]); } };
  }
  function gunesGolge(G, H, h) { var v = golgeV(h), d = ''; kalin(H).forEach(function (r) { var n = cevre(r.n.map(function (p) { return bak(G, [p[0] + p[1] * v[0], 0, p[2] + p[1] * v[1]]); })); if (alan(n) < 0) n.reverse(); d += yolu(n); }); return d; }
  var CIM = '#D3E3C2', CIMG = '#5E7A5C';
  function gunesCiz(ust, r, tut) { var g = el('g', {}, ust); if (tut) { el('circle', { r: r + 22, fill: 'transparent' }, g); } var c = el('circle', { r: r, fill: R.sari, stroke: I, 'stroke-width': 4.5 }, g); el('circle', { r: r + 9, fill: 'none', stroke: R.tut, 'stroke-width': 6, 'class': 'tutma' }, g); return g; }

  /* ---- 5. Yükseklik: Güneş yükselince gölge kısalır; sonra Güneş'i çocuk gezdirir, gölgenin ucu iz bırakır ---- */
  A.sahne('gunes', function (kok) {
    var svg = resim(kok), V, G, K, golge, gun, isin, izk, h = 0, elle = false, is = null, IZ = [], BOY = 1.35, poz = { ust: '#7259B8', kal: [0, -53], om: [0, -85], el: [[-20, -50], [20, -50]], ayak: [[-9, 0], [9, 0]] }, D = { x: 0, z: 0 };
    function sabah() { return V.dik ? 23 : 14; }                                   // gölgenin ucu ekrandan taşmasın
    function ciz() {
      var s = K.gunes(h), u = K.uc(h); ver(golge, { d: gunesGolge(G, dunya(cocukHalka(poz, BOY), D), h) }); ver(gun, { transform: 'translate(' + s[0].toFixed(1) + ' ' + s[1].toFixed(1) + ')' }); $('.tutma', gun).style.display = elle ? '' : 'none'; ver(isin, { d: 'M' + s.map(Math.round).join(' ') + 'L' + u.map(Math.round).join(' ') });
      izk.textContent = ''; if (elle) IZ.forEach(function (a) { var p = K.uc(a); el('circle', { cx: p[0], cy: p[1], r: V.dik ? 4.5 : 6, fill: '#fff', stroke: CIMG, 'stroke-width': 3 }, izk); });
    }
    function koy(y) { var e = sabah() - 1; h = A.sinir(y, e, 180 - e); if (elle) { var a = Math.round(h / 8) * 8; if (IZ.indexOf(a) < 0 && a > e && a < 180 - e) IZ.push(a); } ciz(); }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 384], [480, 390]); var d = V.dik; G = d ? { x: 240, y: 330, s: 57, ax: 0, k: .5 } : { x: 620, y: 334, s: 78, ax: 0, k: .5 }; K = Gok({ G: G, x: 0, z: 0, b: BOY, rx: d ? 214 : 330, ry: d ? 214 : 184 }); var uf = K.tepe[1], yol = '', i, e = sabah() - 1;
        el('rect', { x: d ? -20 : -900, y: uf, width: d ? V.w + 40 : V.w + 1800, height: V.h - uf, fill: CIM }, svg); A.cizgi(svg, 'M' + (d ? -20 : -900) + ' ' + uf + 'H' + (d ? V.w + 20 : V.w + 900), 4);
        for (i = e; i <= 180 - e; i += 2) yol += (i > e ? 'L' : 'M') + K.gunes(i).map(function (v) { return v.toFixed(1); }).join(' '); ver(A.cizgi(svg, yol, 4, '#B9C5DA'), { 'stroke-dasharray': '2 13' });
        var id = 'yer' + (++no); el('rect', { x: d ? -20 : -900, y: uf, width: d ? V.w + 40 : 3000, height: V.h - uf }, el('clipPath', { id: id }, svg)); izk = el('g', {}, svg); golge = el('path', { fill: CIMG }, el('g', { 'clip-path': 'url(#' + id + ')' }, svg)); isin = A.cizgi(svg, '', d ? 3 : 4, '#F2B705'); ver(isin, { opacity: .75 }); svg.appendChild(izk);
        el('g', { transform: 'translate(' + G.x + ' ' + G.y + ') scale(' + G.s * BOY / 120 + ')' }, svg).innerHTML = A.cocuk(poz); gun = gunesCiz(svg, d ? 19 : 27, true);
        var tut = A.tut(svg, gun, { ad: 'Güneş', cek: function (x, y) { if (!elle) return; koy(K.saat(x, y)); }, tus: function (k) { if (elle) koy(h + k * 6); } }); h = h || sabah(); ciz();
      }, cik: function () { elle = false; },
      git: function (k, canli) { var e = k > 1, b = sabah(); A.birak(is); if (e && !elle) { IZ = []; if (!canli) h = 140; } elle = e; gun.style.pointerEvents = e ? '' : 'none'; if (!k) h = b; else if (k === 1) { if (canli) is = A.yuru(5, function (q) { h = b + (90 - b) * A.yumusak(q); ciz(); }); else h = 90; } ciz(); }
    };
  });

  /* ---- 6. Işınlar düz gider: yandan bakış, iki boyutlu ışın hesabı. Çocuğa çarpan ışın durur, kenarından geçen gölgenin sınırını çizer ---- */
  A.sahne('isinlar', function (kok) {
    var svg = resim(kok), V, G, L, H, kose, isik, isinK, gol, golY, lam, tut, r = 0, git = false, W, TV, poz = { ust: '#7259B8', kal: [0, -52], om: [1, -84], el: [[-19, -52], [31, -116]], ayak: [[-10, 0], [10, 0]], ters: true };
    var XC = 3.5, SOL = 0;
    function yol(a) {                                                              // a yönündeki ışının ilk çarptığı yer: { t, ne }: 1 çocuk, 2 duvar, 3 yer, 4 tavan
      var c = Math.cos(a), s = Math.sin(a), t = 1e9, ne = 0, i, j; if (c > 1e-6) { t = (W - L[0]) / c; ne = 2; } if (s < -1e-6 && -L[1] / s < t) { t = -L[1] / s; ne = 3; } if (s > 1e-6 && (TV - L[1]) / s < t) { t = (TV - L[1]) / s; ne = 4; } if (c < -1e-6 && (SOL - L[0]) / c < t) { t = (SOL - L[0]) / c; ne = 4; }
      for (i = 0; i < H.length; i++) { var n = H[i].n, p = n[n.length - 1]; for (j = 0; j < n.length; j++) { var q = n[j], ex = q[0] - p[0], ey = q[1] - p[1], D = c * ey - s * ex; if (Math.abs(D) > 1e-9) { var px = p[0] - L[0], py = p[1] - L[1], u = (px * ey - py * ex) / D, v = (px * s - py * c) / D; if (u > 0 && u < t && v >= 0 && v <= 1) { t = u; ne = 1; } } p = q; } }
      return { t: t, ne: ne };
    }
    function P(x, y) { return [(G.x + x * G.s), (G.y - y * G.s)]; }
    function ciz() {
      var i, d = '', b = '', kn = '', n = V.dik ? 48 : 72, bas = -PI, son = PI, q, p, l = P(L[0], L[1]); for (i = 0; i < n; i++) { var a = bas + (son - bas) * (i + .5) / n; q = yol(a); p = P(L[0] + Math.cos(a) * Math.min(q.t, r), L[1] + Math.sin(a) * Math.min(q.t, r)); d += 'M' + l.map(Math.round).join(' ') + 'L' + p[0].toFixed(1) + ' ' + p[1].toFixed(1); if (q.ne === 1 && q.t < r) b += 'M' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + 'h.01'; }
      ver(isinK[0], { d: d }); ver(isinK[1], { d: d }); ver(isinK[2], { d: b }); var m = 760, onc = null, oncAc = false; d = '';
      for (i = 0; i <= m; i++) { a = -PI + 2 * PI * i / m; q = yol(a); p = P(L[0] + Math.cos(a) * Math.min(q.t, r), L[1] + Math.sin(a) * Math.min(q.t, r)); d += (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); } ver(isik, { d: d + 'Z' });
      /* duvarın aydınlık yerleri: duvarın her noktasından lambaya bakılır */
      d = ''; for (i = 0; i <= 260; i++) { var y = TV * i / 260, dx = W - L[0], dy = y - L[1], u = Math.hypot(dx, dy), ac = u <= r + 1e-6 && yol(Math.atan2(dy, dx)).t >= u - .004; if (ac && onc === null) onc = y; if (A.k > 1 && r > 50 && i && (ac !== oncAc) && y > .03) { var ky = ac ? y : y - TV / 260; kn += 'M' + l.map(Math.round).join(' ') + 'L' + P(W, ky).map(function (v) { return v.toFixed(1); }).join(' '); } oncAc = ac; if ((!ac || i === 260) && onc !== null) { d += 'M' + P(W, onc).map(function (v) { return v.toFixed(1); }).join(' ') + 'V' + P(W, y)[1].toFixed(1) + 'h' + G.kal + 'V' + P(W, onc)[1].toFixed(1) + 'Z'; onc = null; } } ver(gol, { d: d });
      /* yerin aydınlık yerleri: lamba yüksekteyken gölge duvara varmadan yerde biter. Bittiği yere giden ışın da kenar ışınıdır */
      d = ''; onc = null; oncAc = true; var uc = null; for (i = 0; i <= 300; i++) { var x = SOL + (W - SOL) * i / 300; dx = x - L[0]; u = Math.hypot(dx, L[1]); ac = u <= r + 1e-6 && yol(Math.atan2(-L[1], dx)).t >= u - .004; if (ac && onc === null) onc = x; if (ac && !oncAc && x > XC + .4) uc = x; oncAc = ac; if ((!ac || i === 300) && onc !== null) { var p0 = P(onc, 0), p1 = P(x, 0); d += 'M' + p0[0].toFixed(1) + ' ' + G.y + 'H' + p1[0].toFixed(1) + 'v' + G.kal * .7 + 'H' + p0[0].toFixed(1) + 'Z'; onc = null; } }
      ver(golY, { d: d }); if (uc && r > 50 && A.k > 1) kn += 'M' + l.map(Math.round).join(' ') + 'L' + P(uc, 0).map(function (v) { return v.toFixed(1); }).join(' '); ver(isinK[3], { d: kn }); ver(isinK[4], { d: kn });
      ver(lam.top, { cx: l[0], cy: l[1], fill: r > 0 ? R.sari : '#AEBBD1' }); ver(lam.kol, { d: 'M' + l.map(Math.round).join(' ') + 'V' + G.y }); ver(lam.kol2, { d: 'M' + l.map(Math.round).join(' ') + 'V' + G.y }); ver(lam.dip, { d: 'M' + (l[0] - G.s * .2) + ' ' + G.y + 'h' + G.s * .4 }); ver(tut, { transform: 'translate(' + l[0].toFixed(1) + ' ' + l[1].toFixed(1) + ')' }); tut.style.display = A.k && !git ? '' : 'none';
    }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 400], [480, 330]); var d = V.dik, q = d ? { x: 3, y: 3, w: 474, h: 324 } : { x: 3, y: 3, w: 1234, h: 394 }; G = d ? { x: 3, y: 282, s: 72, kal: 16 } : { x: 60, y: 344, s: 146, kal: 30 }; W = d ? 6.2 : 7.6; TV = (G.y - 3) / G.s; SOL = (3 - G.x) / G.s; XC = d ? 3.1 : 3.7; L = L && !d === !L.d ? L : [d ? .7 : .9, .95]; L.d = d;
        H = dunya(cocukHalka(poz, 1.35), { x: XC, z: 0 }); var id = 'yan' + (++no); el('rect', { x: q.x, y: q.y, width: q.w, height: q.h, rx: 14 }, el('clipPath', { id: id }, svg)); var g = el('g', { 'clip-path': 'url(#' + id + ')' }, svg); el('rect', { x: 0, y: 0, width: V.w, height: V.h, fill: I }, g); isik = el('path', { fill: R.sari, opacity: .2 }, g);
        el('rect', { x: 0, y: G.y, width: V.w, height: V.h, fill: '#39477A' }, g); el('rect', { x: -4, y: G.y, width: V.w + 8, height: G.kal * .7, fill: '#2B3357' }, g); golY = el('path', { fill: '#FFF3C4' }, g); el('path', { d: 'M-4 ' + G.y + 'H' + V.w + 'M-4 ' + (G.y + G.kal * .7) + 'H' + V.w, stroke: I, 'stroke-width': 3 }, g); var wx = P(W, 0)[0]; el('rect', { x: wx, y: -4, width: V.w, height: V.h + 8, fill: '#5A6BA3' }, g); el('rect', { x: wx, y: -4, width: G.kal, height: G.y + 4, fill: '#2B3357' }, g); gol = el('path', { fill: '#FFF3C4' }, g); el('path', { d: 'M' + wx + ' -4V' + G.y + 'M' + (wx + G.kal) + ' -4V' + G.y, stroke: I, 'stroke-width': 3 }, g);
        isinK = [A.cizgi(g, '', d ? 5 : 7, I), A.cizgi(g, '', d ? 2.4 : 3.4, R.sari)]; ver(isinK[0], { opacity: .5 }); var c = P(XC, 0); el('g', { transform: 'translate(' + c[0] + ' ' + c[1] + ') scale(' + -G.s * 1.35 / 120 + ' ' + G.s * 1.35 / 120 + ')' }, g).innerHTML = '<g class="yandan">' + A.cocuk(poz) + '</g>'; isinK.push(A.cizgi(g, '', d ? 8 : 11, R.sari), A.cizgi(g, '', d ? 9 : 13, I), A.cizgi(g, '', d ? 4.5 : 6.5, '#FFF3C4'));
        lam = { dip: A.cizgi(g, '', d ? 9 : 12, '#8C9BB5'), kol: A.cizgi(g, '', 11, I), kol2: A.cizgi(g, '', 6, '#8C9BB5'), top: el('circle', { r: d ? 14 : 20, stroke: I, 'stroke-width': d ? 3 : 4 }, g) }; tut = el('g', {}, svg); el('circle', { r: 36, fill: 'transparent' }, tut); el('circle', { r: d ? 20 : 29, fill: 'none', stroke: R.tut, 'stroke-width': d ? 5 : 7 }, tut);
        var koy = function (x, y) { L[0] = A.sinir(x, .35, XC - .95); L[1] = A.sinir(y, .25, TV - .3); ciz(); }; A.tut(svg, tut, { ad: 'Lamba', cek: function (x, y) { koy((x - G.x) / G.s, (G.y - y) / G.s); }, tus: function (k) { koy(L[0], L[1] + k * .1); } }); ciz();
      },
      git: function (k, canli) { if (!k) { L[0] = L.d ? .7 : .9; L[1] = .95; r = 0; git = false; } else if (k === 1 && canli) { r = 0; git = true; } else if (!canli || !git) { r = 99; git = false; } ciz(); },
      kare: function (dt) { if (!git) return; r += dt * 3; if (r > 9.5) { r = 99; git = false; } ciz(); }
    };
  });

  /* ---- 7. Bir lamba ve iki lamba yan yana ---- */
  A.sahne('iki', function (kok) {
    var svg = resim(kok), L = [];
    function koy(b) { L.forEach(function (q, n) { if (n) q.O.L[1].b = b; q.O.ciz(); q.C.ciz(q.O.G, q.D); q.l.forEach(function (l, i) { l.ciz(q.O.G, q.O.L[i]); }); }); }
    return {
      boy: function () {
        var V = A.tuval(svg, [1240, 420], [480, 430]), d = V.dik; L = [0, 1].map(function (n) {
          var O = Oda(svg, d ? { x: 3, y: 3 + n * 218, w: 474, h: 206, s: 50, gx: 62, gy: 126 + n * 218, ax: .5, k: .42 } : { x: 3 + n * 626, y: 3, w: 608, h: 414, s: 98, gx: 12 + n * 626, gy: 284, ax: .5, k: .42 }), D = { x: d ? 3.7 : 2.9, y: .3, z: 1.2, a: 0, H: KUKLA[0].halka, sap: 1 }, q = { O: O, D: D }; O.F = [D];
          O.L = [{ x: D.x - 1.35, y: .5, z: 2.6, b: 1 }, { x: D.x - .22, y: .5, z: 2.6, b: 0 }]; q.C = Kart(O.kat, KUKLA[0], { w: d ? 3 : 4 }); q.l = (n ? [0, 1] : [0]).map(function () { return Lamba(O.kat, { w: d ? 3 : 4 }); }); if (!n) O.L.pop(); A.yazi(svg, d ? 462 : 3 + n * 626 + 590, d ? 34 + n * 218 : 46, n ? 'İki lamba' : 'Bir lamba', { b: d ? 21 : 30, k: 700, yer: 'end' }); return q;
        }); koy(0);
      },
      git: function (k, canli) { if (!k) koy(0); else if (k === 1 && canli) A.yuru(.7, koy); else koy(1); }
    };
  });

  /* ---- 8 ve 10. Gölge tiyatrosu: üç kukla (yeri, uzaklığı, dönüklüğü), iki lamba (yeri, uzaklığı, yüksekliği), lambanın boyu. Sahne her ekranda 12,4 metre enindedir.
     Lamba bir küredir: Üstündeki örnek noktaların her biri için gölge ayrı hesaplanır, duvardaki aydınlık bunların ortalamasıdır ---- */
  var EN = 12.4, DERIN = 4.3, AX = .5, DK = .42, CAP = [.012, .1, .24];
  function kure(n) { var L = []; for (var i = 0; i < n; i++) { var r = Math.sqrt((i + .5) / n), f = i * 2.399963; L.push([r * Math.cos(f), r * Math.sin(f), Math.sqrt(1 - r * r) * (i % 2 ? 1 : -1)]); } return L; }
  /* ince hesabın örnek noktaları: kürenin içine öyle dağılır ki lamba hangi yandan görülürse görülsün eşit parlak bir daire olur (yarıçapın payı (2t - sin 2t) / pi, r = sin t) */
  function top(n) {
    var L = [], i, j; for (i = 1; i <= n; i++) { var u = (i * .8191725 + .5) % 1, z = 1 - 2 * ((i * .6710436 + .5) % 1), f = 2 * PI * (i * .5497005 % 1), a = 0, b = PI / 2; for (j = 0; j < 30; j++) { var t = (a + b) / 2; if ((2 * t - Math.sin(2 * t)) / PI < u) a = t; else b = t; } var r = Math.sin(a), k = Math.sqrt(1 - z * z); L.push([r * k * Math.cos(f), r * k * Math.sin(f), r * z]); } return L;
  }
  /* hesabın inceliği. o: tuvalin çözünürlük payı, k: küçük, orta, büyük lambanın örnek noktaları. İlki duran sahne, ötekiler hareket: Bilgisayar yavaşsa bir alttakine geçilir */
  var INCELIK = [[1, 24, 60, 120], [1, 6, 26, 40], [.7, 6, 20, 30], [.5, 5, 14, 22], [.4, 4, 10, 15]].map(function (q, n) { return { ince: !n, o: q[0], k: q.slice(1).map(n ? kure : top) }; }), CIK = new Float64Array(6000);
  /* bir halkanın (xyz dizisi) L noktasından duvara ya da yere izdüşümü, tuval pikseliyle CIK dizisine yazılır (x, y, büyüme payı); dönen: nokta sayısı. Lambanın hizasını geçen bölüm kesilir */
  function izle(h, L, yer, G, b) {
    var e = yer ? 1 : 2, le = yer ? L.y : L.z, s = le - .03, n = h.length, m = 0, ax = h[n - 3], ay = h[n - 2], az = h[n - 1], ad = h[n - 3 + e], gx = G.x * b, gy = G.y * b, k = G.s * b, gax = G.ax, gk = G.k, lx = L.x, ly = L.y, lz = L.z;
    for (var i = 0; i < n; i += 3) {
      var x = h[i], y = h[i + 1], z = h[i + 2], d = h[i + e], kes = (ad < s) !== (d < s), son = d < s ? 1 : 0;
      for (var a = kes ? 0 : 1; a <= son; a++) {
        var px = x, py = y, pz = z, pd = d; if (!a) { var u = (s - ad) / (d - ad); px = ax + (x - ax) * u; py = ay + (y - ay) * u; pz = az + (z - az) * u; pd = s; }
        var t = le / (le - pd), X = lx + (px - lx) * t, V; if (yer) { V = lz + (pz - lz) * t; X -= gax * V; V *= gk; } else V = -ly - (py - ly) * t; X = gx + X * k; V = gy + V * k;
        CIK[m] = X < -3e4 ? -3e4 : X > 3e4 ? 3e4 : X; CIK[m + 1] = V < -3e4 ? -3e4 : V > 3e4 ? 3e4 : V; CIK[m + 2] = t - 1; m += 3;
      }
      ax = x; ay = y; az = z; ad = d;
    }
    return m / 3;
  }
  /* duvarın ve yerin ışığı. Her satırda, lambanın her örnek noktası için engellerin kapattığı aralık bulunur; açık kalan oran o noktanın aydınlığıdır.
     ciz(): kıpırdayan sahne, tek karede ve gerekirse kaba. incele(ms): sahne durunca ince hesap, karelere bölünür (takılma olmasın); bitince true döner. Hiçbir şey değişmediyse (imza) hesap yenilenmez */
  function Isik(svg) {
    var cv = document.createElement('canvas'), g = cv.getContext('2d'), G, TAM = 1, W = 0, H = 0, b = 1, duvar = 0, F = [], BAS = [], SON = [], X, Y, YAY, SAY, KAP = 72, RES = {}, P, son = null, is = null, hal = 1, sure = 6, n1 = 0, O = { cv: cv, b: 1, ince: false }; svg.parentNode.insertBefore(cv, svg);
    function sirala(k, n) { for (var i = k + 1; i < k + n; i++) { var x = X[i], y = Y[i], u = YAY[i], j = i - 1; while (j >= k && X[j] > x) { X[j + 1] = X[j]; Y[j + 1] = Y[j]; YAY[j + 1] = YAY[j]; j--; } X[j + 1] = x; Y[j + 1] = y; YAY[j + 1] = u; } }
    /* basamak: y satırında x'ten sonra kapanan orana v eklenir; piksel içindeki pay da hesaba girer. BAS ve SON satırın değişen aralığını tutar */
    function basamak(f, B, S, y, x, v) { x = x < 0 ? 0 : x > W ? W : x; var c = Math.floor(x), u = x - c, o = y * (W + 2) + c; f[o] += v * (1 - u); f[o + 1] += v * u; if (c < B[y]) B[y] = c; if (c + 1 > S[y]) S[y] = c + 1; }
    function temizle() { for (var n = 0; n < 2; n++) for (var y = 0; y < H; y++) if (SON[n][y] >= 0) { F[n].fill(0, y * (W + 2) + BAS[n][y], y * (W + 2) + SON[n][y] + 1); BAS[n][y] = 1e6; SON[n][y] = -1; } }
    function olcek(o) { temizle(); b = TAM * o; W = Math.round(G.en * b); H = Math.round(G.h * b); duvar = Math.min(H, Math.round(G.y * b)); }
    /* işin başı: her yanan lambanın örnek noktaları ve engelleri (sayı dizisi olarak) */
    function kur(q) {
      olcek(q.o); return son.L.map(function (l, n) {
        if (l.b < .004) return null; return { n: n, l: l, ince: q.ince, N: q.k[l.r < .04 ? 0 : l.r < .17 ? 1 : 2], i: 0, E: son.engel(l, n).map(function (h) { var a = new Float64Array(h.n.length * 3), alt = 1e9, on = -1e9; h.n.forEach(function (p, i) { a[3 * i] = p[0]; a[3 * i + 1] = p[1]; a[3 * i + 2] = p[2]; alt = Math.min(alt, p[1]); on = Math.max(on, p[2]); }); return { i: h.i, n: a, alt: alt, on: on }; }) };
      }).filter(Boolean);
    }
    /* q lambasının sıradaki örnek noktası */
    function ornek(q) {
      var N = q.N, l = q.l, alt = l.r < .04 ? 2 : 1, w = 1 / (N.length * alt), pay = (q.ince ? .8 : 1.15) * l.r * G.s * b / Math.sqrt(N.length), f = F[q.n], B = BAS[q.n], S = SON[q.n], a = N[q.i++], L = { x: l.x + a[0] * l.r, y: l.y + a[1] * l.r, z: l.z + a[2] * l.r }, r, k, j, t; SAY.fill(0);
      for (var yer = 0; yer < 2; yer++) {
        var r0 = yer ? duvar * alt : 0, r1 = yer ? H * alt : duvar * alt; for (var h = 0; h < q.E.length; h++) {
          var e = q.E[h]; if (yer && (e.alt >= L.y || L.y / (L.y - e.alt) * (L.z - e.on) > L.z)) continue;          // bütünü duvara düşüyor
          var n = izle(e.n, L, yer, G, b), px, py, pt; if (n < 3) continue; a = 0; px = CIK[3 * n - 3]; py = CIK[3 * n - 2]; for (j = 0; j < n; j++) { a += px * CIK[3 * j + 1] - CIK[3 * j] * py; px = CIK[3 * j]; py = CIK[3 * j + 1]; } var yon = a * e.i < 0 ? -1 : 1; pt = CIK[3 * n - 1];
          for (j = 0; j < n; j++) {
            var x = CIK[3 * j], y = CIK[3 * j + 1], z = CIK[3 * j + 2], y0 = py * alt, y1 = y * alt, dir = yon, x0 = px, x1 = x, t0 = pt, t1 = z; px = x; py = y; pt = z; if (y0 === y1) continue; if (y0 > y1) { t = y0; y0 = y1; y1 = t; t = x0; x0 = x1; x1 = t; t = t0; t0 = t1; t1 = t; dir = -yon; }
            r = Math.max(r0, Math.ceil(y0 - .5)); var bit = Math.min(r1, Math.ceil(y1 - .5)); if (r >= bit) continue; var ex = (x1 - x0) / (y1 - y0), et = (t1 - t0) / (y1 - y0);
            for (; r < bit; r++) { var c = SAY[r]; if (c >= KAP) continue; k = r * KAP + c; t = r + .5 - y0; X[k] = x0 + t * ex; Y[k] = dir; YAY[k] = Math.min(40, Math.abs(t0 + t * et) * pay); SAY[r] = c + 1; }          // YAY: örnek noktanın temsil ettiği küçük lamba parçasının gölgedeki eni
          }
        }
      }
      for (r = 0; r < H * alt; r++) { var s = SAY[r]; if (!s) continue; k = r * KAP; var d = 0, sat = alt > 1 ? r >> 1 : r; sirala(k, s); for (j = 0; j < s; j++) { var once = d; d += Y[k + j]; if ((once === 0) === (d === 0)) continue; var v = d ? w : -w, u = YAY[k + j]; if (u < .25) basamak(f, B, S, sat, X[k + j], v); else { basamak(f, B, S, sat, X[k + j] - u, v / 2); basamak(f, B, S, sat, X[k + j] + u, v / 2); } } }
    }
    /* ışık -> renk: duvar, yer ve boyalı yer (kapı) için hazır tablolar */
    var TABLO = [0, 1, 2].map(function () { return new Uint32Array(1026); }), tabloP = -1; function tablo(p) { if (p === tabloP) return; tabloP = p; [[1, 1, 1], YER, [.7, .84, 1]].forEach(function (m, n) { for (var i = 0; i < 1026; i++) { var T = Math.min(2, i / 512); TABLO[n][i] = 0xff000000 | (ton(T, p, 2) * m[2] + .5) << 16 | (ton(T, p, 1) * m[1] + .5) << 8 | (ton(T, p, 0) * m[0] + .5); } }); }
    function boya() {
      var b0 = son.L[0].b, b1 = son.L[1] ? son.L[1].b : 0, k = son.boyali, ad = W + 'x' + H, F0 = F[0], F1 = F[1], s0, s1, o, p, q0 = k ? Math.round(k.x0 * b) : 0, q1 = k ? Math.round(k.x1 * b) : 0, qy = k ? Math.round(k.y0 * b) : 1e9; if (b0 < .004) b0 = 0; if (b1 < .004) b1 = 0; tablo(Math.max(0, b0 + b1 - 1));
      if (!RES[ad]) RES[ad] = g.createImageData(W, H); P = new Uint32Array(RES[ad].data.buffer);
      function deger() { return ((s0 > 1 ? 0 : s0 < 0 ? 1 : 1 - s0) * b0 + (s1 > 1 ? 0 : s1 < 0 ? 1 : 1 - s1) * b1) * 512 + .5 | 0; }
      function satir(x, bit, ilk, uc, K) { var c = K[deger()], e = Math.min(ilk, bit); if (x < e) { P.fill(c, p + x, p + e); x = e; } for (e = Math.min(uc + 1, bit); x < e; x++) { var u = F0[o + x], v = F1[o + x]; if (u !== 0 || v !== 0) { s0 += u; s1 += v; c = K[deger()]; } P[p + x] = c; } if (x < bit) P.fill(c, p + x, p + bit); }
      for (var y = 0; y < H; y++) { o = y * (W + 2); p = y * W; s0 = s1 = 0; var ilk = Math.min(BAS[0][y], BAS[1][y]), uc = Math.max(SON[0][y], SON[1][y]), K = TABLO[y < duvar ? 0 : 1]; if (y >= qy && y < duvar) { satir(0, q0, ilk, uc, K); satir(q0, q1, ilk, uc, TABLO[2]); satir(q1, W, ilk, uc, K); } else satir(0, W, ilk, uc, K); }
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } g.putImageData(RES[ad], 0, 0); temizle(); O.b = b;
    }
    O.boy = function (q) {
      G = q; TAM = Math.min(window.devicePixelRatio || 1, G.ince ? 1.5 : 1.25); W = Math.round(G.en * TAM); H = Math.round(G.h * TAM); ver(cv, { style: 'left:0;top:0;width:' + G.en + 'px;height:' + G.h + 'px' }); RES = {}; son = is = null; O.ince = false;
      F = [0, 1].map(function () { return new Float32Array((W + 2) * (H + 1)); }); BAS = [0, 1].map(function () { return new Int32Array(H + 1).fill(1e6); }); SON = [0, 1].map(function () { return new Int32Array(H + 1).fill(-1); }); var n = (H + 1) * 2; X = new Float32Array(n * KAP); YAY = new Float32Array(n * KAP); Y = new Int8Array(n * KAP); SAY = new Uint8Array(n);
    };
    O.ciz = function (L, engel, imza, boyali, tam) {                                  // boyali: duvarda başka renge boyanmış dikdörtgen { x0, y0, x1 } (kapı)
      if (son && son.imza === imza && (O.ince || !tam)) return; is = null; O.ince = false; son = { L: L.map(function (l) { return ekle(l); }), engel: engel, imza: imza, boyali: boyali }; if (tam) { O.incele(1e9); return; }
      var t0 = performance.now(); kur(INCELIK[hal]).forEach(function (q) { while (q.i < q.N.length) ornek(q); }); boya(); sure += (performance.now() - t0 - sure) * .25;
      if (++n1 > 5 && sure > 9 && hal < 4) { hal++; n1 = 0; sure *= .6; } else if (n1 > 90 && sure < 2.5 && hal > 1) { hal--; n1 = 0; sure *= 1.7; }
    };
    O.incele = function (ms) {
      if (O.ince || !son) return true; var t0 = performance.now(); if (!is) is = kur(INCELIK[0]);
      while (is.length) { ornek(is[0]); if (is[0].i >= is[0].N.length) is.shift(); if (performance.now() - t0 > ms) return false; }
      is = null; boya(); O.ince = true; return true;
    };
    O.hal = function (h) { if (h !== undefined) { hal = h; n1 = 0; sure = 6; } return hal; };
    return O;
  }
  function noktaDogru(p, a, b) { var ux = b[0] - a[0], uy = b[1] - a[1], t = A.sinir(((p[0] - a[0]) * ux + (p[1] - a[1]) * uy) / (ux * ux + uy * uy || 1), 0, 1); return Math.hypot(p[0] - a[0] - ux * t, p[1] - a[1] - uy * t); }
  function yan(a, b, p) { return (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]); }
  function araligi(a, b) { if (yan(a[0], a[1], b[0]) * yan(a[0], a[1], b[1]) < 0 && yan(b[0], b[1], a[0]) * yan(b[0], b[1], a[1]) < 0) return 0; return Math.min(noktaDogru(a[0], b[0], b[1]), noktaDogru(a[1], b[0], b[1]), noktaDogru(b[0], a[0], a[1]), noktaDogru(b[1], a[0], a[1])); }

  A.deneme({
    ad: 'Gölge tiyatrosu: üç kukla, iki lamba ve duvar', bas: null,
    sorular: ['Kendi gölge tiyatronu kur. Kurcala, bak ne oluyor.', 'Fareyi dev yap. Kaç yol bulursun?', 'İki kukladan tek bir hayvan yap. Ne çıktı?', 'Kuş dursun ama gölgesi kaybolsun. Olur mu?', 'Arkadaşına kur: Kim nerede duruyor?'],
    kur: { kx: [6.9, 8.8, 4.9], kz: [2.1, 1.6, 1.5], ka: [0, 0, 0], lx: [6.6, 11.2], lz: [4, 3.9], ly: [.6, .9], boy: 0, lamba: 1, isin: 0, sak: 0 },
    kod: [['kx', 0, 14, .02, 3], ['kz', 0, 4.4, .02, 3], ['ka', 0, 357, 3, 3], ['lx', 0, 14, .02, 2], ['lz', 0, 4.4, .02, 2], ['ly', .4, 2.4, .02, 2], ['boy', 0, 2, 1], ['lamba', 0, 2, 1], ['isin', 0, 1, 1], ['sak', 0, 1, 1]],
    ayar: [{ ad: 'Lamba', k: 'lamba', sec: ['sönük', 'bir', 'iki'] }, { ad: 'Lamba boyu', k: 'boy', sec: ['küçük', 'orta', 'büyük'] }, { ad: 'Işınlar', k: 'isin' }, { ad: 'Kuklaları sakla', k: 'sak' }],
    kipirda: function (T) { return function (k) { T.sahne.kip = k; T.sahne.ciz(); }; },
    sahne: function (T, o) {
      var D = T.D, S = T.sahne = { kip: 0 }, GOR = o.kuklalar || [0, 1, 2], G, V = null, kirli = true, isik = Isik(T.svg), kart = [], lam = [], kat = {}, durgun = 0, sec = 0, secL = 0; function lambalar(D) { return D.lamba === 2 ? [0, 1] : [0]; }
      /* ---- yerler: Kartlar, lambalar ve duvar birbirinin içinden geçemez. Olmayan yere götürülen şey en yakın boş yere konur ---- */
      function parca(i, x, z, a) { var c = Math.cos(a * PI / 180), s = Math.sin(a * PI / 180), e = KUKLA[i].en; return [[x + e[0] * c, z + e[0] * s], [x + e[1] * c, z + e[1] * s]]; }
      function icerde(x, z) { var X = x - AX * z; return X > .45 && X < EN - .45; }
      function uygunK(D, i, x, z, a) {
        var p = parca(i, x, z, a), j; if (z < .18 || z > DERIN - .1 || !icerde(x, z) || Math.min(p[0][1], p[1][1]) < .06 || Math.max(p[0][1], p[1][1]) > DERIN + .45) return false;
        for (j = 0; j < lambalar(D).length; j++) if (noktaDogru([D.lx[j], D.lz[j]], p[0], p[1]) < .4) return false; return GOR.every(function (n) { return n === i || (Math.hypot(D.kx[n] - x, D.kz[n] - z) >= .3 && araligi(p, parca(n, D.kx[n], D.kz[n], D.ka[n])) >= .1); });
      }
      function uygunL(D, j, x, z) { return z >= .5 && z <= DERIN && icerde(x, z) && (D.lamba < 2 || Math.hypot(D.lx[1 - j] - x, D.lz[1 - j] - z) >= .78) && GOR.every(function (n) { var p = parca(n, D.kx[n], D.kz[n], D.ka[n]); return noktaDogru([x, z], p[0], p[1]) >= .4; }); }
      function yakin(x, z, x0, z0, f) { var y0 = Math.atan2(z0 - z, x0 - x), r, i, n; for (r = 0; r < 3; r += .04) { n = r ? Math.max(8, Math.ceil(r * 50)) : 1; for (i = 0; i < n; i++) { var a = y0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) / n * 2 * PI, X = Math.round((x + r * Math.cos(a)) * 50) / 50, Z = Math.round((z + r * Math.sin(a)) * 50) / 50; if (f(X, Z)) return [X, Z]; } } return null; }
      function kuklaKoy(i, x, z, a) { a = ((Math.round(a / 3) * 3) % 360 + 360) % 360; var q = T.kilitli('kukla') ? (uygunK(D, i, D.kx[i], D.kz[i], a) ? [D.kx[i], D.kz[i]] : null) : yakin(x, z, D.kx[i], D.kz[i], function (X, Z) { return uygunK(D, i, X, Z, a); }); if (!q) return; T.koy('kx', q[0], i); T.koy('kz', q[1], i); T.koy('ka', a, i); T.degisti('kx'); }
      function lambaKoy(j, x, z) { var q = yakin(x, z, D.lx[j], D.lz[j], function (X, Z) { return uygunL(D, j, X, Z); }); if (!q) return; T.koy('lx', q[0], j); T.koy('lz', q[1], j); T.degisti('lx'); }
      S.denetle = function (Y) { return GOR.every(function (i) { return uygunK(Y, i, Y.kx[i], Y.kz[i], Y.ka[i]); }) && lambalar(Y).every(function (j) { return uygunL(Y, j, Y.lx[j], Y.lz[j]); }); };
      S.degis = function (k) { if (k === 'lamba' || k === '') { if (D.lamba < 2) secL = 0; else if (k) { secL = 1; var q = yakin(D.lx[1], D.lz[1], D.lx[1], D.lz[1], function (X, Z) { return uygunL(D, 1, X, Z); }); if (q) { T.koy('lx', q[0], 1); T.koy('lz', q[1], 1); } } } };
      /* parmağın yeri -> yerdeki nokta. Tutulan şey parmağın altından kaymasın diye ilk aralık korunur */
      function yerde(x, y) { var z = A.sinir((y - G.y) / (G.s * DK), 0, DERIN); return [A.sinir((x - G.x) / G.s, .4, EN - .4) + AX * z, z]; }
      function surukle(g, p) {                                                     // p: { ad, x(), z(), koy(x, z), sec() }
        var dx = 0, dy = 0; g.style.cursor = 'grab'; g.addEventListener('pointerdown', function () { p.sec(); S.ciz(); }); g.addEventListener('focus', function () { p.sec(); S.ciz(); });
        g.addEventListener('keydown', function (e) { var d = { ArrowUp: -1, ArrowDown: 1 }[e.key]; if (!d) return; e.preventDefault(); e.stopImmediatePropagation(); T.kipBitir(); p.koy(p.x() + AX * d * .16, p.z() + d * .16); });
        T.tut(g, { ad: p.ad, al: function (x, y) { if (!x && !y) return; var q = bak(G, [p.x(), 0, p.z()]); dx = q[0] - x; dy = q[1] - y; }, cek: function (x, y) { var q = yerde(x + dx, y + dy); p.koy(q[0], q[1]); }, tus: function (d) { p.koy(p.x() + d * .16, p.z()); } });
      }
      S.boy = function (g, svg) {
        G = g; var s = G.s = Math.min(G.en / EN, G.h / 4.72); G.ax = AX; G.k = DK; G.x = Math.round((G.en - EN * s) / 2); G.y = Math.round(G.h - s * (DK * DERIN + .3)); isik.boy(G); var w = A.sinir(s * .042, 2.4, 4.5), d = '', i;
        for (i = -9; i < 26; i++) { var a = bak(G, [i, 0, 0]), b = bak(G, [i, 0, 6]); d += 'M' + a.map(Math.round).join(' ') + 'L' + b.map(Math.round).join(' '); } ver(A.cizgi(svg, d, w * .6), { opacity: .15 }); A.cizgi(svg, 'M-9 ' + G.y + 'H' + (G.en + 9), w);
        if (o.kapi) { var K = o.kapi, x0 = G.x + (K[0] - K[1] / 2) * s, en = K[1] * s, h = K[2] * s, y0 = G.y - h; kat.kapi = { x0: x0, y0: y0, x1: x0 + en }; var kg = el('g', {}, svg); A.cizgi(kg, 'M' + x0 + ' ' + G.y + 'V' + y0 + 'h' + en + 'V' + G.y, w * 1.5); el('circle', { cx: x0 + en - s * .16, cy: G.y - h * .46, r: s * .055, fill: '#fff', stroke: I, 'stroke-width': w * .7 }, kg); }
        kat.arka = el('g', {}, svg); kat.esya = el('g', {}, svg); kat.on = el('g', {}, svg); kat.tut = el('g', {}, svg); kart = []; lam = [];
        GOR.forEach(function (i) { var k = Kart(kat.esya, KUKLA[i], { w: w }); kart[i] = k; ver(k.vur, { 'stroke-width': Math.max(20, 46 - s * .7) }); if (!T.kilitli('kukla')) surukle(k.g, { ad: KUKLA[i].ad, x: function () { return D.kx[i]; }, z: function () { return D.kz[i]; }, koy: function (x, z) { kuklaKoy(i, x, z, D.ka[i]); }, sec: function () { sec = i; } }); });
        [0, 1].forEach(function (j) { lam[j] = Lamba(kat.esya, { w: w }); surukle(lam[j].g, { ad: j ? 'İkinci lamba' : 'Birinci lamba', x: function () { return D.lx[j]; }, z: function () { return D.lz[j]; }, koy: function (x, z) { lambaKoy(j, x, z); }, sec: function () { secL = j; } }); });
        var bas = {}, tab = {}; kat.don = T.tutamak(kat.tut, { yon: 'don', ad: 'Kuklayı çevir', al: function (x) { bas = { X: x, a: D.ka[sec], x: D.kx[sec], z: D.kz[sec] }; }, cek: function (x) { var a = bas.a + (x - bas.X) / G.s * 100, y = Math.round(a / 90) * 90; kuklaKoy(sec, bas.x, bas.z, Math.abs(a - y) < 6 ? y : a); }, tus: function (d) { kuklaKoy(sec, D.kx[sec], D.kz[sec], D.ka[sec] + d * 15); } });
        kat.yuk = T.tutamak(kat.tut, { yon: 'dikey', ad: 'Lambanın yüksekliği', al: function (x, y) { tab = { Y: y, y: D.ly[secL] }; }, cek: function (x, y) { T.koy('ly', tab.y - (y - tab.Y) / G.s, secL); T.degisti('ly'); }, tus: function (d) { T.koy('ly', D.ly[secL] + d * .1, secL); T.degisti('ly'); } });
      };
      function hedef() { return { k: [0, 1, 2].map(function (i) { return { x: D.kx[i], z: D.kz[i], a: D.ka[i] * PI / 180, y: KUKLA[i].sap }; }), l: [0, 1].map(function (j) { return { x: D.lx[j], z: D.lz[j], y: D.ly[j], b: D.lamba > j ? 1 : 0, r: CAP[D.boy] }; }) }; }
      S.hazir = function () { V = hedef(); cizim(0); }; S.ciz = function () { kirli = true; };
      function kukla(i) { var q = V.k[i]; return i === 0 && S.kip ? ekle(q, { x: q.x + .25 * S.kip, z: q.z + .5 * S.kip }) : q; }
      /* l lambasının önündeki her şey: kuklalar, çubukları, öteki lambanın direği ve ampulü */
      function engel(l, no) { var H = []; GOR.forEach(function (i) { var q = kukla(i); H = H.concat(dunya(KUKLA[i].halka, q)); H.push(cubuk(q.x, q.z, 0, q.y + .04, .02, l)); }); if (D.lamba < 2) return H; var d = V.l[1 - no], u = cubuk(d.x, d.z, 0, d.y, 1, l).n, a = [(u[1][0] - u[0][0]) / 2, (u[1][2] - u[0][2]) / 2], r = Math.max(.13, d.r), n = [], i; H.push(cubuk(d.x, d.z, 0, d.y, .035, l)); for (i = 0; i < 20; i++) { var f = i / 20 * 2 * PI, c = Math.cos(f) * r; n.push([d.x + a[0] * c, d.y + Math.sin(f) * r, d.z + a[1] * c]); } H.push({ i: 1, n: n }); return H; }
      /* kuklanın bize bakan yüzü lambayı görüyor mu, önündekiler ona gölge düşürüyor mu? */
      function yuzu(i) {
        var q = kukla(i), nx = -Math.sin(q.a), nz = Math.cos(q.a), biz = AX * nx + nz < 0 ? -1 : 1, top = V.l[0].b + V.l[1].b, kar = 1, us = []; if (top < .01) return { kar: .5, us: us };
        V.l.forEach(function (l, j) { var dx = l.x - q.x, dz = l.z - q.z, c = (dx * nx + dz * nz) / (Math.hypot(dx, dz) || 1) * biz, g = A.sinir(c / .12, 0, 1), d = ''; kar *= 1 - l.b * g; if (l.b > .01 && g > 0) GOR.forEach(function (m) { if (m === i) return; dunya(KUKLA[m].halka, kukla(m)).forEach(function (h) { var n = karta(h.n, l, q).map(function (p) { return bak(G, p); }); if (n.length > 2) { if (alan(n) * h.i < 0) n.reverse(); d += yolu(n); } }); }); us.push({ d: d, o: .5 * l.b * g / Math.max(1, top) }); });
        return { kar: .5 * kar, us: us };
      }
      /* ışınlar: lambadan kuklanın kenarına, oradan çarptığı yere kadar. Yolda başka kukla varsa orada durur */
      function icinde(i, u, y) { var t = 0; KUKLA[i].halka.forEach(function (h) { var n = h.n, a = n[n.length - 1], c = 0; n.forEach(function (b) { if ((a[1] > y) !== (b[1] > y) && u < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; a = b; }); if (c) t += h.i; }); return t > 0; }
      function carpar(l, p, atla) { var dx = p[0] - l.x, dy = p[1] - l.y, dz = p[2] - l.z, t = dz < 0 ? -l.z / dz : 1e9; if (dy < 0) t = Math.min(t, -l.y / dy); GOR.forEach(function (i) { if (i === atla) return; var q = kukla(i), nx = -Math.sin(q.a), nz = Math.cos(q.a), k = ((q.x - l.x) * nx + (q.z - l.z) * nz) / (dx * nx + dz * nz); if (k > 0 && k < t && icinde(i, (l.x + dx * k - q.x) * Math.cos(q.a) + (l.z + dz * k - q.z) * Math.sin(q.a), l.y + dy * k - q.y)) t = k; }); return t; }
      function isinlar() {
        var a = '', b = '', u = '', m = function (p) { p = bak(G, p); return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }; if (V.isin) V.l.forEach(function (l) {
          if (l.b < .5) return; GOR.forEach(function (i) {
            var uc = [null, null, null], en = [1e9, -1e9, -1e9]; dunya(KUKLA[i].halka, kukla(i)).forEach(function (h) { h.n.forEach(function (p) { if (p[2] > l.z - .05) return; var t = l.z / (l.z - p[2]), X = l.x + (p[0] - l.x) * t, Y = l.y + (p[1] - l.y) * t; if (X < en[0]) { en[0] = X; uc[0] = p; } if (X > en[1]) { en[1] = X; uc[1] = p; } if (Y > en[2]) { en[2] = Y; uc[2] = p; } }); });
            uc.forEach(function (p) { if (!p) return; var t = carpar(l, p, i), L = [l.x, l.y, l.z], e = L.map(function (v, c) { return v + (p[c] - v) * t; }); if (t > 1 && !D.sak) { a += 'M' + m(L) + 'L' + m(p); b += 'M' + m(p) + 'L' + m(e); } else a += 'M' + m(L) + 'L' + m(e); u += 'M' + m(e) + 'h.01'; });
          });
        });
        var w = G.ince ? 2 : 3.2; kat.arka.textContent = ''; kat.on.textContent = ''; kat.on.style.pointerEvents = 'none'; [[kat.arka, b], [kat.on, a]].forEach(function (q) { if (!q[1]) return; A.cizgi(q[0], q[1], w * 2, I).setAttribute('opacity', .55); A.cizgi(q[0], q[1], w, R.sari); }); if (u) { A.cizgi(kat.arka, u, w * 4, I); A.cizgi(kat.arka, u, w * 2.6, R.sari); }
      }
      /* tutamakların yeri. Her tutamağın birkaç durağı vardır; birbirine, ampullere ve kenara en az değen ikili seçilir. Tutulan yerinden oynamaz, öteki ona yer açar */
      var durak = [0, 0], kay = [null, null];
      function yerles(k) {
        var q = V.k[sec], l = V.l[secL], r = G.r + 4, R0 = Math.max(.13, l.r) * G.s, a = [bak(G, [q.x, 0, q.z]), bak(G, [l.x, l.y, l.z])], u = G.s * .16 + r, w = R0 + r + 2, ADAY = [[[u, r * .55], [-u, r * .55], [0, r * 1.5]], [[-w, 0], [w, 0], [0, -w], [0, w]]], ampul = [], en = 1e9, sec2 = durak, i, j, T2 = [kat.don, kat.yuk], gizli = !!D.sak;
        V.l.forEach(function (m, n) { if (n && D.lamba < 2) return; var c = bak(G, [m.x, m.y, m.z]); ampul.push([c[0], c[1], Math.max(.13, m.r) * G.s + r, n]); });
        function nere(n, i) { var d = ADAY[n][i]; return [A.sinir(a[n][0] + d[0], r, G.en - r), A.sinir(a[n][1] + d[1], r, G.h - r)]; }
        function bedel(n, i) { var c = nere(n, i), t = i * .3 - (i === durak[n] ? .5 : 0) + (Math.abs(c[0] - a[n][0] - ADAY[n][i][0]) + Math.abs(c[1] - a[n][1] - ADAY[n][i][1])) / r * 2; ampul.forEach(function (m) { if (n && m[3] === secL && c[0] !== a[n][0] + ADAY[n][i][0]) t += 2; var e = 1 - Math.hypot(c[0] - m[0], c[1] - m[1]) / m[2]; if (e > .02) t += 1 + 3 * e; }); return T2[n].g.classList.contains('tutuldu') && i !== durak[n] ? t + 1e4 : t; }
        for (i = 0; i < 3; i++) for (j = 0; j < 4; j++) { var x = nere(0, i), y = nere(1, j), m = Math.hypot(x[0] - y[0], x[1] - y[1]), t = bedel(1, j) + (gizli ? 0 : bedel(0, i) + (m < 2 * r + 2 ? 100 : 0) + Math.max(0, 1 - m / (2 * G.r + 16)) * 6); if (t < en) { en = t; sec2 = [i, j]; } }
        durak = sec2; var bitti = true; T2.forEach(function (t, n) { var c = nere(n, durak[n]), d = [c[0] - a[n][0], c[1] - a[n][1]]; if (!kay[n] || !k) kay[n] = d; else [0, 1].forEach(function (e) { kay[n][e] += (d[e] - kay[n][e]) * k; if (Math.abs(d[e] - kay[n][e]) < .4) kay[n][e] = d[e]; else bitti = false; }); t.yer(a[n][0] + kay[n][0], a[n][1] + kay[n][1]); }); kat.don.g.style.display = gizli ? 'none' : ''; return bitti;
      }
      /* k: tutamakların kareye düşen yolu; 0 ise her şey hemen yerinde ve ışık ince hesapla */
      function cizim(k) {
        if (!G || !V) return; V.isin = D.isin; var imza = GOR.map(function (i) { var q = kukla(i); return [q.x, q.z, q.a]; }).concat(V.l.map(function (l) { return l.b < .004 ? 0 : [l.x, l.y, l.z, l.b, l.r]; })).join(';') + (D.lamba < 2 ? '' : ' ' + V.l.map(function (l) { return [l.x, l.y, l.z, l.r]; })); isik.ciz(V.l, engel, imza, kat.kapi, !k);
        GOR.forEach(function (i) { var y = yuzu(i); kart[i].ciz(G, kukla(i), y.kar, y.us); kart[i].g.classList.toggle('sakli', !!D.sak); }); lam.forEach(function (q, j) { q.ciz(G, V.l[j]); q.g.classList.toggle('sakli', j > 0 && D.lamba < 2); });
        sirala(kat.esya, GOR.map(function (i) { return { g: kart[i].g, z: kukla(i).z }; }).concat(lam.map(function (q, j) { return { g: q.g, z: V.l[j].z }; }))); isinlar(); kirli = !yerles(k);
      }
      S.kare = function (dt) {
        if (!V || !G) return; var H = hedef(), k = 1 - Math.exp(-dt * 20), oyn = false; function git(a, b, ad, e) { var f = b[ad] - a[ad]; if (ad === 'a') f = Math.atan2(Math.sin(f), Math.cos(f)); if (!f) return; if (Math.abs(f) < e) a[ad] = b[ad]; else a[ad] += f * k; oyn = true; }
        GOR.forEach(function (i) { ['x', 'z', 'a'].forEach(function (n) { git(V.k[i], H.k[i], n, .0015); }); }); [0, 1].forEach(function (j) { ['x', 'z', 'y', 'r'].forEach(function (n) { git(V.l[j], H.l[j], n, .0015); }); git(V.l[j], H.l[j], 'b', .01); }); if (oyn || kirli) { cizim(k); durgun = 0; } else if ((durgun += dt) > .12) isik.incele(6);
      };
      S.yer = function () { return { V: V, G: G, tuval: isik.cv, b: isik.b, ince: isik.ince, isik: isik, KUKLA: KUKLA, GOR: GOR, kapi: o.kapi, ton: ton, YER: YER, uygun: function () { return S.denetle(D); } }; };
      return S;
    }
  }, { gorev: { soru: 'Kediyi kaydırmadan gölgesi kapıya nasıl sığar?', kur: { kx: [7, 11.6, 2.6], kz: [1, .4, .4], lx: [10, 3.4], lz: [2.9, 4], ly: [.6, 1.1] }, kilit: ['kukla'], kuklalar: [0], kapi: [8.3, 1.6, 2.1] } });

  /* ---- 9. Güneş saati: Güneş doğudan doğar, güneyden geçer, batıdan batar; çubuğun gölgesi taşların üstünde döner. Gün bitince yeni gün başlar ---- */
  A.sahne('saat', function (kok) {
    var svg = resim(kok), V, G, K, golge, gun, h = 30, DB = 1.2, RT = .97, TAS = [26, 44, 64, 90, 116, 136, 154];
    function ciz() {
      var v = golgeV(A.sinir(h, 5, 175)), u = [v[0] * DB, v[1] * DB], L = Math.hypot(u[0], u[1]), x = -u[1] / L * .045, z = u[0] / L * .045, k = A.sinir((Math.min(h, 180 - h) - 5) / 9, 0, 1);
      ver(golge, { d: k ? yolu([[x, z], [u[0] + x, u[1] + z], [u[0] - x, u[1] - z], [-x, -z]].map(function (p) { return bak(G, [p[0], 0, p[1]]); })) : '', opacity: (.88 * k).toFixed(3) }); ver(gun, { transform: 'translate(' + K.gunes(h).map(function (q) { return q.toFixed(1); }).join(' ') + ')' });
    }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 412], [480, 390]); var d = V.dik, yol = '', i; G = d ? { x: 240, y: 268, s: 102, ax: 0, k: .66 } : { x: 620, y: 284, s: 122, ax: 0, k: .58 }; K = Gok({ G: G, x: 0, z: 0, b: DB, rx: d ? 200 : 330, ry: d ? 122 : 110 }); var uf = K.tepe[1], ust = el('g', {}, svg);
        for (i = 0; i <= 60; i++) yol += (i ? 'L' : 'M') + K.gunes(i * 3).map(function (q) { return q.toFixed(1); }).join(' '); ver(A.cizgi(ust, yol, 4, '#B9C5DA'), { 'stroke-dasharray': '2 13' }); gun = gunesCiz(ust, d ? 18 : 25); $('.tutma', gun).style.display = 'none';
        el('rect', { x: d ? -20 : -900, y: uf, width: d ? V.w + 40 : 3000, height: V.h - uf, fill: CIM }, svg); A.cizgi(svg, 'M' + (d ? -20 : -900) + ' ' + uf + 'H' + (d ? V.w + 20 : 2100), 4);
        /* yazılar gölgenin hiç geçmediği yerde: sabah ile akşam çubuğun dibinin hizasından yukarıda, öğle taşın altında */
        TAS.forEach(function (t, n) { var v = golgeV(t), L = Math.hypot(v[0], v[1]), p = bak(G, [v[0] / L * RT, 0, v[1] / L * RT]), r = (n % 3 ? .11 : .145) * G.s, b = d ? 21 : 30; el('ellipse', { cx: p[0], cy: p[1], rx: r * 1.3, ry: r * .85, fill: '#fff', stroke: I, 'stroke-width': d ? 3 : 4 }, svg); if (n % 3 === 0) A.yazi(svg, p[0] + [b * .8, 0, -b * .8][n / 3], n === 3 ? p[1] + r + b : G.y - b * .42, ['sabah', 'öğle', 'akşam'][n / 3], { b: b, k: 600 }); });
        golge = el('path', { fill: CIMG }, svg); el('ellipse', { cx: G.x, cy: G.y, rx: G.s * .12, ry: G.s * .06, fill: CIMG }, svg); A.sekil(svg, 'M' + (G.x - G.s * .045) + ' ' + G.y + 'V' + uf + 'h' + G.s * .09 + 'V' + G.y + 'Z', '#D9B98A', 4); ciz();
      },
      git: function (k, canli) { if (!k) h = 30; else if (!canli) h = 64; ciz(); }, kare: function (dt) { if (!A.k) return; h += dt * 13; if (h > 200) h = -20; ciz(); }
    };
  });

  $('#phet').onclick = function () { A.ac({ baslik: 'PhET: Geometrik Optik', phet: 'https://phet.colorado.edu/sims/html/geometric-optics-basics/latest/geometric-optics-basics_tr.html' }); };
  A.basla({ dosya: '__AD__', yol: ['Giriş', 'Kavramlar', 'Deney', 'Tartışma'] });
})();

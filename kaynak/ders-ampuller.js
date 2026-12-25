// başlık: Bir ampul sökülürse ötekiler söner mi?
// araç
(function () {
  'use strict';
  var KARA = [23, 56, 45], AYDIN = [50, 106, 84], INK = '#0B2219', TUT = '#FF7033', BEYAZ = '#FFFFFF', YAZI = '#F2FBF6', KABLO = '#EDE7F2', METAL = '#C9CFDD', GRI = '#8C93AD', PIL = '#3F8F7A', PIRINC = '#E3B55B', NOKTA = '#2F6FE0', TAHTA = '#B98A56', TAHTA2 = '#9B7044', CATI = '#8A4150', DUVAR = '#E7DCC6', KEDI = '#8A7899', KEDI2 = '#6A5A7A';
  var G = {}, sahne = 'tek', tahmin = null, AMP = [], FAZ = {}, NOK = [], DT = 0, ortam = 0, FIS = null, PANO = null, HIZ = 60, AR = 44;
  // Bütün ölçüler 620 x 556'lık bir kutuya göre
  var px = function (x) { return G.x + x * G.u; }, py = function (y) { return G.y + y * G.u; }, bx = function (X) { return (X - G.x) / G.u; }, by = function (Y) { return (Y - G.y) / G.u; };

  /* ---- devre hesabı: her ampul 1 birim direnç, pilin gerilimi 1. 'U' pilin eksi ucundan, 'L' artı ucundan gelen hat; öteki adlar ara düğüm.
     Düğüm denklemleri (Kirchhoff) her karede yeniden çözülür, dalların akımı döner ---- */
  function coz(D) {
    var ad = {}, n = 0, A = [], i, j, k;
    function no(x) { return x === 'U' ? -1 : x === 'L' ? -2 : ad[x]; }
    D.forEach(function (d) { [d[0], d[1]].forEach(function (x) { if (x !== 'U' && x !== 'L' && ad[x] === undefined) ad[x] = n++; }); });
    for (i = 0; i < n; i++) { A.push([]); for (j = 0; j <= n; j++) A[i].push(i === j ? 1e-9 : 0); }
    D.forEach(function (d) { var a = no(d[0]), b = no(d[1]); [[a, b], [b, a]].forEach(function (p) { if (p[0] < 0) return; A[p[0]][p[0]] += 1; if (p[1] >= 0) A[p[0]][p[1]] -= 1; else if (p[1] === -1) A[p[0]][n] += 1; }); });
    for (i = 0; i < n; i++) { var m = i; for (j = i + 1; j < n; j++) if (Math.abs(A[j][i]) > Math.abs(A[m][i])) m = j; var t = A[i]; A[i] = A[m]; A[m] = t; for (j = 0; j < n; j++) if (j !== i) { var f = A[j][i] / A[i][i]; for (k = i; k <= n; k++) A[j][k] -= f * A[i][k]; } }
    function v(x) { var q = no(x); return q === -1 ? 1 : q === -2 ? 0 : A[q][n] / A[q][q]; }
    return D.map(function (d) { var I = v(d[0]) - v(d[1]); return Math.abs(I) < 1e-6 ? 0 : I; });
  }
  function seri(L) { var D = [], s = 'U', n = 0; L.forEach(function (A, i) { var e = i === L.length - 1 ? 'L' : 's' + i; if (A.takili) { D.push([s, e]); A.dal = n++; } else A.dal = -1; s = e; }); return D; }
  function paralel(L) { var D = []; L.forEach(function (A) { if (A.takili) { A.dal = D.length; D.push(['U', 'L']); } else A.dal = -1; }); return D; }
  function akimlar(L, D) { var I = coz(D); L.forEach(function (A) { A.I = A.dal < 0 ? 0 : I[A.dal]; A.isik += (Math.pow(Math.abs(A.I), .8) - A.isik) * Math.min(1, DT * 9); }); }   // göze gelen parlaklık

  function renk(a, b, k) { return 'rgb(' + [0, 1, 2].map(function (i) { return Math.round(S.ara(a[i], b[i], S.sinir(k, 0, 1))); }).join(',') + ')'; }

  /* ---- kablolar: köşeleri yuvarlatılmış yol; noktalar aynı yolun üstünde akar ---- */
  function yol(P, r) {
    var n = [P[0]], i, k; r = r || 26;
    for (i = 1; i < P.length - 1; i++) {
      var a = P[i - 1], b = P[i], c = P[i + 1], d1 = Math.hypot(a[0] - b[0], a[1] - b[1]), d2 = Math.hypot(c[0] - b[0], c[1] - b[1]), q = Math.min(r, d1 / 2, d2 / 2); if (q < .5) { n.push(b); continue; }
      var A = [b[0] + (a[0] - b[0]) / d1 * q, b[1] + (a[1] - b[1]) / d1 * q], C = [b[0] + (c[0] - b[0]) / d2 * q, b[1] + (c[1] - b[1]) / d2 * q];
      for (k = 0; k <= 7; k++) { var t = k / 7, u = 1 - t; n.push([u * u * A[0] + 2 * u * t * b[0] + t * t * C[0], u * u * A[1] + 2 * u * t * b[1] + t * t * C[1]]); }
    }
    n.push(P[P.length - 1]); return n;
  }
  function egri(a, b, da, db, L) { var n = [], i; for (i = 0; i <= 24; i++) { var t = i / 24, u = 1 - t, k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]; n.push([0, 1].map(function (j) { return k[0] * a[j] + k[1] * (a[j] + da[j] * L) + k[2] * (b[j] + db[j] * L) + k[3] * b[j]; })); } return n; }
  function ciz1(g, n, c, w) { g.beginPath(); n.forEach(function (p, i) { g[i ? 'lineTo' : 'moveTo'](px(p[0]), py(p[1])); }); g.strokeStyle = c; g.lineWidth = w * G.u; g.lineJoin = g.lineCap = 'round'; g.stroke(); }
  function kablolar(g, L, k) { k = k || 1; L.forEach(function (n) { ciz1(g, n, INK, 14 * k); }); L.forEach(function (n) { ciz1(g, n, KABLO, 7.5 * k); }); }
  function dugum(g, x, y, k) { S.daire(g, px(x), py(y), 10.5 * (k || 1) * G.u, PIRINC, INK, 3.8 * (k || 1) * G.u); }

  /* ---- elektronlar: eksi uçtan çıkar, artı uca döner, pilin içinden geçip yeniden çıkar. Aralıkları hep aynı, süratleri akımla orantılı.
     Yol noktaları [x, y] ya da bir ampulün içinde [x, y, ampul] ---- */
  function noktalar(ad, Y, I, k) {
    var u = [0], i, n = Y.length, W = Y.map(function (p) { return p[2] ? [p[2].x0 + p[0] * p[2].r, p[2].y0 - p[1] * p[2].r] : p; }); for (i = 1; i < n; i++) u.push(u[i - 1] + Math.hypot(W[i][0] - W[i - 1][0], W[i][1] - W[i - 1][1]));
    var L = u[n - 1], m = Math.max(1, Math.round(L / (AR * (k || 1)))), ar = L / m, f = (FAZ[ad] || 0) + I * HIZ * (k || 1) * DT / ar, j = 1, c; f -= Math.floor(f); FAZ[ad] = f;
    for (c = 0; c < m; c++) {
      var s = (c + f) * ar; while (j < n - 1 && u[j] < s) j++; var p = Y[j - 1], q = Y[j], t = (s - u[j - 1]) / ((u[j] - u[j - 1]) || 1), A = p[2] || q[2], x = S.ara(p[0], q[0], t), y = S.ara(p[1], q[1], t);
      if (p[2] !== q[2]) { if (!A.takili) continue; x = S.ara(W[j - 1][0], W[j][0], t); y = S.ara(W[j - 1][1], W[j][1], t); A = null; } else if (A) { var w = yer(A, x, y); x = w[0]; y = w[1]; }
      NOK.push([x, y, k || 1, A && !A.takili]);
    }
  }
  // Noktalar ve haleler her karede çok kez çizilir: Resimleri bir kez hazırlanır, sonra kopyalanır (eski bilgisayarlar için)
  var RES = {}, RESN = 0;
  function sikkat() { return Math.min(2, window.devicePixelRatio || 1); }                                  // bir birime düşen gerçek ekran noktası
  function resim(ad, n, is) { var c = RES[ad + n]; if (!c) { if (++RESN > 24) { RES = {}; RESN = 1; } c = RES[ad + n] = document.createElement('canvas'); c.width = c.height = n; is(c.getContext('2d'), n / 2); } return c; }
  function noktaResmi(k) { var r = 5.6 * k * G.u, w = 2.2 * k * G.u, b = 2 * r + w + 2, n = Math.ceil(b * sikkat()); return [resim('nokta' + k, n, function (g) { g.scale(n / b, n / b); S.daire(g, b / 2, b / 2, r, NOKTA, BEYAZ, w); }), b]; }
  function noktaCiz(g, sokuk) { var R = {}; NOK.forEach(function (n) { if (!!n[3] !== sokuk) return; var q = R[n[2]] = R[n[2]] || noktaResmi(n[2]); g.drawImage(q[0], px(n[0]) - q[1] / 2, py(n[1]) - q[1] / 2, q[1], q[1]); }); }
  function parilti(g, ad, x, y, r, b, ic, renk) { var o = g.globalAlpha, d = sikkat(), n = Math.max(2, Math.round(2 * r * d)), c = resim(ad, n, function (g, m) { var h = g.createRadialGradient(m, m, m * ic, m, m, m); renk.forEach(function (q) { h.addColorStop(q[0], q[1]); }); g.fillStyle = h; g.fillRect(0, 0, 2 * m, 2 * m); }); g.globalAlpha = o * b; g.drawImage(c, Math.round((x - r) * d) / d, Math.round((y - r) * d) / d, n / d, n / d); g.globalAlpha = o; }

  /* ---- parçalar ---- */
  function kutu(g, x, y, w, h, c, k) { g.beginPath(); g.rect(px(x), py(y), w * G.u, h * G.u); g.fillStyle = c; g.fill(); if (k !== 0) { g.strokeStyle = INK; g.lineWidth = (k || 5) * G.u; g.lineJoin = 'round'; g.stroke(); } }
  function pil(g, x, y, L, h) {
    h = h || 88; var k = h / 88; kutu(g, x + L / 2, y - 18 * k, 17 * k, 36 * k, METAL); kutu(g, x - L / 2, y - h / 2, L, h, PIL); kutu(g, x + L / 2 - 56 * k, y - h / 2, 56 * k, h, PIRINC); kutu(g, x - L / 2, y - h / 2, 15 * k, h, METAL);
    g.strokeStyle = BEYAZ; g.lineWidth = 6.5 * k * G.u; g.lineCap = 'round'; g.beginPath(); g.moveTo(px(x - L / 2 + 36 * k), py(y)); g.lineTo(px(x - L / 2 + 60 * k), py(y)); g.stroke(); S.yaz(g, '+', px(x + L / 2 - 28 * k), py(y - 3 * k), 48 * k * G.u, 'center', INK);
  }
  // ampulün içindeki yol: iki taşıyıcı tel ile aralarındaki kıvrımlı ince tel (birim: camın yarıçapı, ampul dik dururken)
  var SAR = [], IC; (function () { for (var i = 0; i <= 14; i++) SAR.push([(-42 + 6 * i) / 105, (6 + (i === 0 || i === 14 ? 0 : i % 2 ? -11 : 9)) / 105]); IC = [[-.18, 1.124], [-.229, .571]].concat(SAR, [[.229, .571], [.18, 1.124]]); })();
  // duydan sarkan ampul: dibi yukarıda. a: elde ya da yerdeyken dönüklüğü
  function yer(A, x, y) { var c = Math.cos(A.a), s = Math.sin(A.a), X = x * A.r, Y = -y * A.r; return [A.x + c * X - s * Y, A.y + s * X + c * Y]; }
  function icYol(A) { return IC.map(function (p) { return [p[0], p[1], A]; }); }
  function hale(g, A) { if (A.isik > .01) parilti(g, 'hale', px(A.x), py(A.y), 3 * A.r * G.u, A.isik, 1 / 6, [[0, 'rgba(255,250,214,.9)'], [.36, 'rgba(255,238,165,.46)'], [1, 'rgba(255,229,150,0)']]); }
  function ampul(g, A) {
    var q = A.r * G.u, b = A.isik, w = 1 / q, k = Math.max(.8, A.r / 58); g.save(); g.translate(px(A.x), py(A.y)); g.rotate(A.a); g.scale(q, -q); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INK;
    // dibi: vidalı metal, siyah yalıtkan, uç
    g.beginPath(); g.arc(0, 1.9, .12, 0, 7); g.fillStyle = METAL; g.fill(); g.lineWidth = 4 * k * G.u * w; g.stroke(); g.beginPath(); g.moveTo(-.32, 1.73); g.lineTo(-.17, 1.9); g.lineTo(.17, 1.9); g.lineTo(.32, 1.73); g.closePath(); g.fillStyle = INK; g.fill();
    // cam
    g.beginPath(); g.arc(0, 0, 1, Math.PI * .72, Math.PI * 2.28); g.bezierCurveTo(.5, .92, .37, .96, .36, 1.12); g.lineTo(-.36, 1.12); g.bezierCurveTo(-.37, .96, -.5, .92, Math.cos(Math.PI * .72), Math.sin(Math.PI * .72)); g.closePath();
    var s = b < .3 ? b / .3 : (1 - b) / .7;                         // sönükken kızıla çalan, parlakken açık sarı ışık
    g.fillStyle = 'rgba(255,' + Math.round(b < .3 ? S.ara(253, 220, s) : S.ara(246, 220, s)) + ',' + Math.round(b < .3 ? S.ara(246, 142, s) : S.ara(190, 142, s)) + ',' + S.ara(.17, .97, Math.min(1, b * 1.2)).toFixed(3) + ')'; g.fill(); g.lineWidth = 5 * k * G.u * w; g.stroke();
    g.beginPath(); g.rect(-.362, 1.105, .724, .628); g.fillStyle = METAL; g.fill(); g.stroke(); g.lineWidth = 3.4 * k * G.u * w; [1.267, 1.419, 1.571].forEach(function (s) { g.beginPath(); g.moveTo(-.362, s + .048); g.lineTo(.362, s - .048); g.stroke(); });
    // taşıyıcı teller, kıvrımlı tel
    function hat(L, c, l) { g.beginPath(); L.forEach(function (p, i) { g[i ? 'lineTo' : 'moveTo'](p[0], p[1]); }); g.strokeStyle = c; g.lineWidth = l * G.u * w; g.stroke(); }
    hat([IC[0], IC[1], SAR[0]], INK, 2.6 * k); hat([SAR[14], IC[17], IC[18]], INK, 2.6 * k); var a = S.sinir((b - .05) / .3, 0, 1); hat(SAR, a > 0 ? S.karis('#6B1524', '#D8422E', a) : INK, (2.8 + 1.6 * b) * k); if (b > .3) { g.globalAlpha = S.sinir((b - .3) / .25, 0, 1); hat(SAR, '#FFF6CF', (.9 + 1.4 * b) * k); g.globalAlpha = 1; }
    g.restore();
  }
  function duy(g, x, y, s, sap) { if (sap) { kutu(g, x - 5 * s, y - 24 * s - sap, 10 * s, sap + 4, GRI, 4 * s); } S.kart(g, px(x - 33 * s), py(y - 24 * s), 66 * s * G.u, 57 * s * G.u, 11 * s * G.u, GRI, INK, 5 * s * G.u); [-23, 23].forEach(function (d) { S.daire(g, px(x + d * s), py(y), 8.5 * s * G.u, PIRINC, INK, 3.4 * s * G.u); }); }
  function halka(g, A) { S.daire(g, px(A.x), py(A.y), A.r * 1.24 * G.u, null, TUT, Math.max(4.5, 7 * G.u)); }
  function yeniAmpul(x, y, r) { var s = r / 58; return { x: x, y: y + 92 * s, x0: x, y0: y + 92 * s, hx: x, hy: y + 92 * s, a: 0, ha: 0, r: r, s: s, dx: x, dy: y, takili: true, elde: false, isik: 0, I: 0, dal: -1 }; }
  function gecis(A) { return [[A.dx - 23 * A.s, A.dy]].concat(icYol(A), [[A.dx + 23 * A.s, A.dy]]); }           // bir duydan geçen yol
  function yuru(A) { var k = Math.min(1, DT * (A.elde ? 30 : 8)); A.x += (A.hx - A.x) * k; A.y += (A.hy - A.y) * k; A.a += (A.ha - A.a) * k; if (A.kol && !A.elde) A.kol.yer(px(A.x), py(A.y)); }

  /* ---- ampulü duyundan çekmek. olunca: söküldü ---- */
  function sokulur(A, yere, olunca) {
    var T = A.kol = S.tut({ ad: A.ad || 'Ortadaki ampul', cap: Math.max(66, 2.3 * A.r * G.u), basla: function () { A.elde = true; }, cek: function (x, y) { koy(bx(x), by(y)); }, birak: birak, tus: function (dx, dy) { if (dy > 0 || dx) cikar(); else tak(); }, gir: function () { if (A.takili) cikar(); else tak(); } });
    function koy(x, y) {                                          // duyunun yakınındaysa takılı kalır, uzaklaşınca bağlantı kopar
      x = S.sinir(x, 30, 590); y = S.sinir(y, A.y0 - 14, 520 - A.r); var d = Math.hypot(x - A.x0, y - A.y0);
      if (d < 30) { A.hx = A.x0; A.hy = A.y0 + Math.max(0, y - A.y0) * .25; A.ha = 0; A.takili = true; } else { A.hx = x; A.hy = Math.max(y, Math.abs(x - A.x0) < A.r ? A.y0 : 0); A.ha = S.sinir((x - A.x0) / 420, -.4, .4); if (A.takili) { A.takili = false; if (olunca) olunca(); } }
      T.yer(px(x), py(y));
    }
    function birak() { A.elde = false; if (A.takili) A.hy = A.y0; else { A.hx = yere[0]; A.hy = yere[1]; A.ha = 1.97; } T.yer(px(A.x), py(A.y)); }
    function tak() { A.elde = false; A.takili = true; A.hx = A.x0; A.hy = A.y0; A.ha = 0; }
    function cikar() { koy(A.x0, A.y0 + 60); birak(); }
    A.cikar = function () { if (!A.takili) return; A.elde = true; S.yuru(0, 1, 900, function (k) { koy(A.x0 + 26 * k, A.y0 + 120 * k); }, birak); };
    T.yer(px(A.x), py(A.y));
  }

  /* ---- sahne: bahçe çardağı, ip ışıklar ---- */
  function gece(g) { g.fillStyle = renk(KARA, AYDIN, ortam); g.fillRect(0, 0, S.w, S.h); }
  function yerCiz(g, y) { g.fillStyle = renk([15, 40, 32], [31, 74, 57], ortam); g.fillRect(0, py(y), S.w, S.h); }
  function cardak(g) { [[4, 60], [598, 60]].forEach(function (d) { kutu(g, d[0], 50, 18, 464, TAHTA); g.fillStyle = TAHTA2; g.fillRect(px(d[0] + 11), py(66), 4.5 * G.u, 446 * G.u); }); kutu(g, -8, 32, 636, 27, TAHTA); g.fillStyle = TAHTA2; g.fillRect(px(-5.5), py(48), 631 * G.u, 8.5 * G.u); }
  var PX = 250, PY = 468, PLU = 220;                               // pil: ortası ve boyu. Eksi ucu solda
  function tekSahne(g) {                                          // üç ampul tek yolda
    var A = AMP, y = A[0].dy, sol = PX - PLU / 2, sag = PX + PLU / 2 + 17, L = [yol([[sol, PY], [56, PY], [56, y], [A[0].dx - 23, y]]), [[A[0].dx + 23, y], [A[1].dx - 23, y]], [[A[1].dx + 23, y], [A[2].dx - 23, y]], yol([[A[2].dx + 23, y], [564, y], [564, PY], [sag, PY]])];
    akimlar(A, seri(A)); var hep = A.every(function (a) { return a.takili; }); gece(g); A.forEach(function (a) { hale(g, a); }); yerCiz(g, 514); cardak(g); kablolar(g, L);
    noktalar('halka', L[0].concat(gecis(A[0]), gecis(A[1]), gecis(A[2]), L[3], [[sol, PY]]), hep ? A[0].I : 0); ampullerCiz(g, A, 1, 11);
  }
  function ampullerCiz(g, L, s, sap) {
    L.forEach(function (a) { if (a.kol && a.kol.acik && a.takili) halka(g, a); if (a.takili) ampul(g, a); }); L.forEach(function (a) { duy(g, a.dx, a.dy, a.s * s, sap); }); pil(g, PX, PY, PLU); if (tahmin) S.pankart(g, px(186), py(PY - 44), G.pan, tahmin, INK, 1);
    noktaCiz(g, false); L.forEach(function (a) { if (!a.takili) { if (a.kol && a.kol.acik) halka(g, a); ampul(g, a); } }); noktaCiz(g, true);
  }

  /* ---- merdiven: her ampulün kendi yolu. o: sol, ust, alt (hatlar), pil [x, y, L, h], k (kablo ölçeği) ---- */
  function merdiven(g, L, o, on) {
    var n = L.length, k = o.k || 1, U = function (i) { return L[i].dx - o.in; }, R = function (i) { return L[i].dx + o.don; }, p = o.pil, sol = p[0] - p[2] / 2, sag = p[0] + p[2] / 2 + 17 * p[3] / 88, q = 26 * k, K = [], T = 0, i;
    var ana0 = yol([[sol, p[1]], [o.sol, p[1]], [o.sol, o.ust], [U(0), o.ust]], q), ana1 = yol([[R(n - 1), o.alt], [R(n - 1), p[1]], [sag, p[1]]], q);
    L.forEach(function (a) { T += a.I; });
    function in1(i, x) { var a = L[i], P = x === undefined ? [[U(i), o.ust], [U(i), a.dy], [a.dx - 23 * a.s, a.dy]] : [[x, o.ust], [U(i), o.ust], [U(i), a.dy], [a.dx - 23 * a.s, a.dy]]; return yol(P, q); }
    function don1(i, x) { var a = L[i], P = [[a.dx + 23 * a.s, a.dy], [R(i), a.dy], [R(i), o.alt]]; if (x !== undefined) P.push([x, o.alt]); return yol(P, q); }
    if (n === 1) { var t0 = yol([[sol, p[1]], [o.sol, p[1]], [o.sol, o.ust], [U(0), o.ust], [U(0), L[0].dy], [L[0].dx - 23 * L[0].s, L[0].dy]], q), t1 = yol([[L[0].dx + 23 * L[0].s, L[0].dy], [R(0), L[0].dy], [R(0), p[1]], [sag, p[1]]], q); K = [t0, t1]; noktalar(on + 'ana', t0.concat(gecis(L[0]), t1, [[sol, p[1]]]), T, k); }
    else {
      K = [ana0, ana1]; noktalar(on + 'ana', ana1.concat(ana0), T, k); var ust = T, alt = 0;
      for (i = 0; i < n; i++) {
        var a = in1(i, i === n - 1 ? U(n - 2) : undefined), b = don1(i, i === 0 ? R(1) : undefined); K.push(a, b); noktalar(on + 'b' + i, a.concat(gecis(L[i]), b), L[i].I, k); ust -= L[i].I; alt += L[i].I;
        if (i < n - 2) { K.push([[U(i), o.ust], [U(i + 1), o.ust]]); noktalar(on + 'u' + i, K[K.length - 1], ust, k); } if (i > 0 && i < n - 1) { K.push([[R(i), o.alt], [R(i + 1), o.alt]]); noktalar(on + 'l' + i, K[K.length - 1], alt, k); }
      }
    }
    kablolar(g, K, k); return function () { if (n > 1) for (var i = 0; i < n; i++) { if (i < n - 1) dugum(g, U(i), o.ust, k); if (i > 0) dugum(g, R(i), o.alt, k); } };
  }
  function ayriSahne(g) { var A = AMP; akimlar(A, paralel(A)); gece(g); A.forEach(function (a) { hale(g, a); }); yerCiz(g, 514); cardak(g); var D = merdiven(g, A, { sol: 46, ust: 92, alt: 338, in: 50, don: 76, pil: [PX, PY, PLU, 88] }, 'a'); ampullerCiz(g, A, 1, 0); D(); if (!A[1].takili) { if (A[1].kol && A[1].kol.acik) halka(g, A[1]); ampul(g, A[1]); noktaCiz(g, true); } }

  /* ---- 3. adım: iki odalı oyuncak ev, tavan arasında pil, orta duvarda üç yuva ---- */
  var YUVA = { U: 190, J: 306, L: 452 }, ORTA = 310;
  function fisUc(i) { return [ORTA + (i ? 13 : -13), YUVA[FIS[i].yer]]; }
  function evSahne(g) {
    var A = AMP[0], B = AMP[1], D = [], a = FIS[0], b = FIS[1], L = [], hat;
    A.dal = B.dal = -1; if (A.takili && a.yer && !a.bos) { A.dal = D.length; D.push(['U', a.yer]); } if (B.takili && b.yer && !b.bos) { B.dal = D.length; D.push([b.yer, 'L']); } akimlar(AMP, D);
    FIS.forEach(function (f, i) { if (!f.elde) { var u = fisUc(i), k = Math.min(1, DT * 12); f.x += (u[0] - f.x) * k; f.y += (u[1] - f.y) * k; if (f.kol) f.kol.yer(px(f.x + (i ? 42 : -42)), py(f.y)); } });
    gece(g); yerCiz(g, 524);
    // ev
    S.sekil(g, [[px(-2), py(164)], [px(ORTA), py(14)], [px(622), py(164)]], CATI, INK, 6 * G.u); S.sekil(g, [[px(58), py(158)], [px(ORTA), py(38)], [px(562), py(158)]], '#33222E', INK, 4 * G.u);
    kutu(g, 36, 158, 548, 362, DUVAR, 6); [[AMP[0], 50, 238], [AMP[1], 332, 238]].forEach(function (o, i) { odaCiz(g, o[1], 172, o[2], 330, o[0], i); }); kutu(g, 288, 164, 44, 340, DUVAR, 5); kutu(g, 36, 499, 548, 26, TAHTA, 5);
    // hatlar
    var s0 = yol([[235, 104], [196, 104], [196, 146], [70, 146], [70, YUVA.U], [104, YUVA.U]], 14), s1 = yol([[550, B.dy], [550, 146], [424, 146], [424, 104], [397, 104]], 14), ul = [[104, YUVA.U], [ORTA, YUVA.U]], ll = yol([[ORTA, YUVA.L], [ORTA, 512], [550, 512], [550, B.dy]], 14), ai = yol([[104, YUVA.U], [104, A.dy], [A.dx - 23 * A.s, A.dy]], 16), bo = [[B.dx + 23 * B.s, B.dy], [550, B.dy]];
    var ak = egri([A.dx + 23 * A.s, A.dy], [a.x - 62, a.y], [1, 0], [-1, 0], 26 + Math.abs(a.y - A.dy) * .32), bk = egri([b.x + 62, b.y], [B.dx - 23 * B.s, B.dy], [1, 0], [-1, 0], 26 + Math.abs(b.y - B.dy) * .32); L = [s0, s1, ul, ll, ai, bo, ak, bk]; kablolar(g, L);
    var T = 0, Iu = 0, Il = 0; if (a.yer !== 'U') T += A.I; if (b.yer === 'U') { T += B.I; Iu = B.I; } if (a.yer === 'L') Il = A.I;
    noktalar('ana', s1.concat([[235, 104]], s0), T); noktalar('ul', ul, Iu); noktalar('ll', ll, Il); noktalar('a', ai.concat(gecis(A), ak, [[a.x, a.y]]), A.I); noktalar('b', [[b.x, b.y]].concat(bk, gecis(B), bo), B.I);
    AMP.forEach(function (o) { if (o.kol && o.kol.acik && o.takili) halka(g, o); if (o.takili) ampul(g, o); }); AMP.forEach(function (o) { duy(g, o.dx, o.dy, o.s, o.dy - 24 * o.s - 172); }); pil(g, ORTA, 104, 150, 62); dugum(g, 104, YUVA.U, .9); dugum(g, 550, B.dy, .9);
    Object.keys(YUVA).forEach(function (k) { S.kart(g, px(ORTA - 27), py(YUVA[k] - 21), 54 * G.u, 42 * G.u, 8 * G.u, PIRINC, INK, 4.4 * G.u); [-13, 13].forEach(function (d) { S.daire(g, px(ORTA + d), py(YUVA[k]), 6 * G.u, INK); }); });
    noktaCiz(g, false); FIS.forEach(function (f, i) { fis(g, f, i); }); AMP.forEach(function (o) { if (!o.takili) { if (o.kol && o.kol.acik) halka(g, o); ampul(g, o); } }); noktaCiz(g, true);
  }
  function fis(g, f, i) {                                          // (x, y): ucu. 0 soldan, 1 sağdan takılır
    var s = i ? 1 : -1, acik = f.kol && f.kol.acik; g.save(); g.translate(px(f.x), py(f.y)); g.scale(G.u * s, G.u); S.kart(g, -2, -5, 26, 10, 3, METAL, INK, 3.4); S.kart(g, 20, -15, 44, 30, 9, acik ? TUT : GRI, INK, 4.8); g.strokeStyle = INK; g.lineWidth = 3.6; g.lineCap = 'round'; g.beginPath(); [34, 42, 50].forEach(function (x) { g.moveTo(x, -6); g.lineTo(x, 6); }); g.stroke(); g.restore();
  }
  function odaCiz(g, x, y, w, h, A, i) {
    var b = S.sinir(A.isik, 0, 1), X = px(x), Y = py(y); g.save(); g.beginPath(); g.rect(X, Y, w * G.u, h * G.u); g.clip(); g.fillStyle = i ? '#F6DDA6' : '#F3E3B4'; g.fillRect(X, Y, w * G.u, h * G.u);
    if (i) S.cocuk(g, px(x + 162), py(500), 140 * G.u, { tip: 'topuz', ust: '#6B4FA0', alt: '#2F6E62', sac: '#3A2620', ink: INK, saskin: b < .3, agiz: b > .7 ? 1 : 0, bak: [-.5, -.8], el: [[-.25, .42], [.25, .42]] }); else kedi(g, px(x + 62), py(501), 104 * G.u, S.sinir(b * 2.2 - .9, 0, 1));
    g.fillStyle = 'rgba(12,28,34,' + (.9 * (1 - b)).toFixed(3) + ')'; g.fillRect(X, Y, w * G.u, h * G.u); if (b < .3) gozler(g, i, x, b); hale(g, A); g.restore(); g.beginPath(); g.rect(X, Y, w * G.u, h * G.u); g.strokeStyle = INK; g.lineWidth = 5 * G.u; g.stroke();
  }
  function gozler(g, i, x, b) {                                    // karanlıkta kalan odada yalnız gözler parlar
    var k = 1 - b / .3; g.globalAlpha = k; if (i) { var X = x + 162, Y = 500 - .85 * 140, r = .135 * 140; [-.36, .36].forEach(function (d) { S.daire(g, px(X + (d - .08) * r), py(Y - .13 * r), r * .2 * G.u, BEYAZ); S.daire(g, px(X + (d - .1) * r), py(Y - .16 * r), r * .1 * G.u, INK); }); }
    else { var cx = x + 62 - 104 * .27, cy = 501 - 104 * .62; [-.095, .095].forEach(function (d) { S.daire(g, px(cx + d * 104), py(cy - 2), 6.6 * G.u, '#F4EFA0'); S.oval(g, px(cx + d * 104), py(cy - 2), 1.9 * G.u, 5 * G.u, 0, INK); }); } g.globalAlpha = 1;
  }
  function kedi(g, x, y, b, u) {                                  // u: 1 uyuyor, 0 uyanık
    var w = Math.max(2.2, b * .045), bas = [x - b * .27, y - b * S.ara(.62, .3, u)]; g.lineJoin = g.lineCap = 'round';
    S.oval(g, x + b * .08, y - b * .2, b * .46, b * .31, 0, KEDI, INK, w); g.strokeStyle = KEDI2; g.lineWidth = w * 1.4; [[.16, -.46], [.31, -.42], [.43, -.33]].forEach(function (k) { g.beginPath(); g.moveTo(x + b * k[0], y + b * k[1]); g.lineTo(x + b * (k[0] - .03), y + b * (k[1] + .13)); g.stroke(); });
    [-1, 1].forEach(function (s) { S.sekil(g, [[bas[0] + s * b * .19, bas[1] - b * .06], [bas[0] + s * b * .19, bas[1] - b * .31], [bas[0] + s * b * .03, bas[1] - b * .18]], KEDI, INK, w); });
    S.oval(g, bas[0], bas[1], b * .225, b * .195, 0, KEDI, INK, w); g.strokeStyle = INK; g.lineWidth = w;
    [-.095, .095].forEach(function (d) { if (u > .5) { g.beginPath(); g.arc(bas[0] + d * b, bas[1] - b * .035, b * .05, .25, Math.PI - .25); g.stroke(); } else { S.daire(g, bas[0] + d * b, bas[1] - b * .02, b * .062, BEYAZ, INK, w * .8); S.daire(g, bas[0] + d * b, bas[1] - b * .02, b * .028, INK); } });
    S.sekil(g, [[bas[0] - b * .028, bas[1] + b * .055], [bas[0] + b * .028, bas[1] + b * .055], [bas[0], bas[1] + b * .085]], '#E9A3AC', INK, w * .5);
  }

  /* ---- 4. adım: aynı sayıda ampul, iki ayrı bağlama ---- */
  function panoYer(n, i) { return n === 1 ? 310 : S.ara(n === 2 ? 190 : n === 3 ? 130 : 104, n === 2 ? 420 : n === 3 ? 478 : 494, i / (n - 1)); }
  function panoEkle() { var n = PANO[0].length + 1, r = 38; [36, 322].forEach(function (y, t) { var a = yeniAmpul(660, y, r); a.dx = 660; a.boy = 0; PANO[t].push(a); PANO[t].forEach(function (b, i) { b.hedef = panoYer(n, i); if (n === 1) b.dx = b.hedef; }); }); }
  function panoSahne(g) {
    var A = PANO[0], B = PANO[1], k = .74, y = 36, p = [220, 208, 170, 66], p2 = [220, 520, 170, 66], sol = p[0] - p[2] / 2, sag = p[0] + p[2] / 2 + 13; PANO.forEach(function (L) { L.forEach(function (a) { a.dx += (a.hedef - a.dx) * Math.min(1, DT * 7); a.x = a.x0 = a.hx = a.dx; }); });
    akimlar(A, seri(A)); akimlar(B, paralel(B)); gece(g); PANO.forEach(function (L) { L.forEach(function (a) { hale(g, a); }); });
    var L = [], Y = [], son = A[A.length - 1]; L.push(yol([[sol, p[1]], [34, p[1]], [34, y], [A[0].dx - 23 * A[0].s, y]], 22)); Y = L[0].slice(); A.forEach(function (a, i) { Y = Y.concat(gecis(a)); if (i < A.length - 1) { var h = [[a.dx + 23 * a.s, y], [A[i + 1].dx - 23 * a.s, y]]; L.push(h); } }); var d = yol([[son.dx + 23 * son.s, y], [580, y], [580, p[1]], [sag, p[1]]], 22); L.push(d); Y = Y.concat(d, [[sol, p[1]]]); kablolar(g, L, k); noktalar('seri', Y, A[0].I, k);
    var D = merdiven(g, B, { sol: 34, ust: 286, alt: 448, in: 38, don: 58, pil: p2, k: k }, 'p'); PANO.forEach(function (L) { L.forEach(function (a) { ampul(g, a); }); L.forEach(function (a) { duy(g, a.dx, a.dy, a.s, 0); }); }); pil(g, p[0], p[1], p[2], p[3]); pil(g, p2[0], p2[1], p2[2], p2[3]); D(); noktaCiz(g, false);
    var b = Math.max(S.dik ? 14.5 : 15.5, 27 * G.u), ad = G.adli ? ['seri', 'paralel'] : ['tek yol', 'ayrı yollar']; ad.forEach(function (t, i) { var y = py(i ? 545 : 244); S.yaz(g, t, px(396), y, b, 'left', YAZI); if (G.bayrak === i) S.bayrak(g, px(396) + g.measureText(t).width + b * .7, y + b * .62, b * 1.45, 1, INK); });
  }

  /* ---- 5. adım: akşam, apartman. Pencereler ayrı ayrı yanıp söner ---- */
  function aksamSahne(g) {
    var dik = S.dik, H = dik ? S.h - S.ust - S.altta - 6 : S.kisa ? S.h - 74 : S.h * .8, W = Math.min(H * .92, dik ? S.w * .82 : S.w * .42), x = dik ? (S.w - W) / 2 : S.w * .72 - W / 2, alt = dik ? S.h - S.altta - 2 : S.h * .93, y = alt - H, w = Math.max(3.4, W * .012), kat = 4, su = 3, i, j, t = S.az ? 0 : S.t;
    g.fillStyle = '#17382D'; g.fillRect(0, 0, S.w, S.h); g.fillStyle = '#0F281F'; g.fillRect(0, alt, S.w, S.h);
    if (!dik) S.daire(g, S.w * .955, S.h * .22, Math.max(13, W * .045), '#F4EFCB');
    // ağaç
    [[x - W * .13, .3], [x + W * 1.12, .24]].forEach(function (a) { var r = W * a[1] * .5; S.sekil(g, [[a[0], alt], [a[0], alt - r * 1.5]], null, INK, w * 3.4, true); S.daire(g, a[0], alt - r * 2.1, r, '#28614B', INK, w); });
    S.sekil(g, [[x - W * .04, y + H * .1], [x + W * 1.04, y + H * .1], [x + W * .97, y], [x + W * .03, y]], CATI, INK, w); g.beginPath(); g.rect(x, y + H * .1, W, H * .9); g.fillStyle = '#6F7F93'; g.fill(); g.strokeStyle = INK; g.lineWidth = w; g.stroke();
    var kh = H * .9 / kat, pw = W / su * .56, ph = kh * .6;
    for (i = 0; i < kat; i++) for (j = 0; j < su; j++) {
      var cx = x + W * (j + .5) / su, cy = y + H * .1 + kh * (i + .5), no = i * su + j, X = cx - pw / 2, Y = cy - ph / 2; if (i === kat - 1 && j === 1) { S.kart(g, cx - pw * .42, alt - kh * .84, pw * .84, kh * .84, 4, '#4A2B36', INK, w); S.daire(g, cx + pw * .26, alt - kh * .4, w * 1.2, PIRINC); continue; }
      var per = 7 + (no * 37 % 5) * 1.6, ac = S.az ? no % 3 !== 1 : ((t + no * 3.7) % per) < per * .62;
      if (ac) parilti(g, 'pencere', cx, cy, pw * 1.15, 1, .26, [[0, 'rgba(255,226,130,.5)'], [1, 'rgba(255,226,130,0)']]);
      g.save(); g.beginPath(); g.rect(X, Y, pw, ph); g.fillStyle = ac ? '#FFE49A' : '#1C2F3A'; g.fill(); g.clip(); var c = ac ? '#6B4F3A' : '#2E4654', q = ph / 100;
      g.strokeStyle = c; g.lineWidth = 3 * q; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx + (no % 2 ? 22 : -22) * q, Y); g.lineTo(cx + (no % 2 ? 22 : -22) * q, Y + 22 * q); g.stroke(); S.daire(g, cx + (no % 2 ? 22 : -22) * q, Y + 30 * q, 9 * q, ac ? '#FFFDF0' : c, ac ? '#6B4F3A' : null, 2.4 * q);
      if (no === 0 || no === 8) { S.oval(g, cx + 20 * q, Y + 92 * q, 22 * q, 26 * q, 0, c); S.daire(g, cx + 6 * q, Y + 66 * q, 13 * q, c); S.sekil(g, [[cx - 6 * q, Y + 62 * q], [cx - 4 * q, Y + 44 * q], [cx + 5 * q, Y + 55 * q]], c); S.sekil(g, [[cx + 18 * q, Y + 62 * q], [cx + 16 * q, Y + 44 * q], [cx + 7 * q, Y + 55 * q]], c); }
      if (no === 4 || no === 11) { S.daire(g, cx - 4 * q, Y + 62 * q, 17 * q, c); S.oval(g, cx - 4 * q, Y + 112 * q, 34 * q, 34 * q, 0, c); }
      if (no === 2 || no === 6) { S.kart(g, cx - 16 * q, Y + 78 * q, 32 * q, 30 * q, 4 * q, c); [-1, 0, 1].forEach(function (s) { S.oval(g, cx + s * 13 * q, Y + 60 * q, 8 * q, 21 * q, s * .5, c); }); }
      g.restore(); g.beginPath(); g.rect(X, Y, pw, ph); g.strokeStyle = INK; g.lineWidth = w * .9; g.stroke(); g.beginPath(); g.moveTo(cx, Y); g.lineTo(cx, Y + ph); g.lineWidth = w * .7; g.stroke(); S.kart(g, X - pw * .07, Y + ph, pw * 1.14, ph * .07, 2, DUVAR, INK, w * .7);
    }
  }

  function ciz(g, dt) {
    DT = dt; NOK = []; AMP.forEach(yuru); var t = 0, L = PANO ? PANO[0].concat(PANO[1]) : AMP; L.forEach(function (a) { t += a.isik; }); ortam += (Math.min(1, t / (PANO ? 5 : 2.6)) - ortam) * Math.min(1, dt * 5);
    if (sahne === 'tek') tekSahne(g); else if (sahne === 'ayri') ayriSahne(g); else if (sahne === 'ev') evSahne(g); else if (sahne === 'pano') panoSahne(g); else aksamSahne(g);
  }
  function yerles() {
    var ust = S.dik ? S.ust - 2 : S.kisa ? 36 : 20, alt = S.h - (S.dik ? S.altta + 2 : S.kisa ? 6 : 18), H = 556; G.u = Math.min((S.dik ? S.w - 8 : S.w * .575) / 640, (alt - ust) / H); G.x = S.dik ? (S.w - 620 * G.u) / 2 : S.w * .705 - 310 * G.u; G.y = ust + ((alt - ust) - H * G.u) / 2 + 2 * G.u; G.pan = S.sinir(112 * G.u, 52, 140);
    AMP.forEach(function (a) { if (a.kol) { var c = Math.max(66, 2.3 * a.r * G.u) + 'px'; a.kol.el.style.width = a.kol.el.style.height = c; a.kol.el.style.margin = '-' + parseFloat(c) / 2 + 'px 0 0 -' + parseFloat(c) / 2 + 'px'; a.kol.yer(px(a.x), py(a.y)); } }); if (FIS) FIS.forEach(function (f, i) { if (f.kol) f.kol.yer(px(f.x + (i ? 42 : -42)), py(f.y)); });
  }
  function sifirla(s) { sahne = s; tahmin = null; AMP = []; FIS = null; PANO = null; FAZ = {}; G.bayrak = -1; G.adli = false; yerles(); }
  function hazirIsik() { for (var i = 0; i < 40; i++) { DT = .05; akimlar(AMP, sahne === 'tek' ? seri(AMP) : paralel(AMP)); } ortam = Math.min(1, AMP.reduce(function (t, a) { return t + a.isik; }, 0) / 2.6); }

  var adimlar = [
    /* 1. Tek yol */
    { iki: true, gir: function () {
        sifirla('tek'); AMP = [120, 310, 500].map(function (x) { return yeniAmpul(x, 112, 58); }); hazirIsik(); var self = this, bitti = false, mesgul = false;
        S.de('Ortadaki ampulü sökersen ötekilere ne olur?'); S.secenek(['Söner', 'Değişmez', 'Daha parlak yanar'], sec);
        function sec(i) {
          S.dugmeSayisi(1); tahmin = ['söner', 'değişmez', 'daha parlak'][i]; S.de('Ortadaki ampulü tut, aşağı çek.', 'Bayrakta tahminin yazıyor.');
          sokulur(AMP[1], [452, 456], function () { if (bitti) return; bitti = mesgul = true; self.ileri = null; S.sonra(900, function () { S.de(i === 0 ? 'Bildin: Hepsi söndü.' : 'Hepsi söndü!', 'Yol tekti, ortada kesildi. Noktalar da durdu.'); S.devam(); }); });
          self.ileri = function () { if (!mesgul) AMP[1].cikar(); return !mesgul; };
        }
        this.ileri = function () { sec(0); };
      } },
    /* 2. Ayrı yollar */
    { gir: function () {
        sifirla('ayri'); AMP = [138, 316, 494].map(function (x) { return yeniAmpul(x, 152, 48); }); hazirIsik(); var self = this, bitti = false;
        S.de('Bu kez her ampulün kendi yolu var. Yine ortadakini sök.', 'Önce tahmin et: Ötekiler söner mi?');
        sokulur(AMP[1], [456, 466], function () { if (bitti) return; bitti = true; self.ileri = null; S.sonra(900, function () { S.de('Ötekiler yanıyor: Elektrik öbür yollardan geçiyor.'); S.devam(); }); });
        this.ileri = function () { if (!bitti) AMP[1].cikar(); return !bitti; };
      } },
    /* 3. Görev: iki odalı ev */
    { gir: function () {
        sifirla('ev'); AMP = [yeniAmpul(172, 222, 42), yeniAmpul(448, 222, 42)]; AMP[0].ad = 'Sol odanın ampulü'; AMP[1].ad = 'Sağ odanın ampulü'; ortam = .4; var self = this, asama = 0, bitti = false; FIS = [0, 1].map(function (i) { return { yer: 'J', x: ORTA + (i ? 13 : -13), y: YUVA.J, elde: false, bos: false }; });
        S.de('Bir odanın ampulü sökülünce öteki karanlık kalmasın.', 'Turuncu fişlerin yerini değiştir.');
        FIS.forEach(function (f, i) {
          var s = i ? 1 : -1, eski = 'J'; f.kol = S.tut({ ad: i ? 'Sağ odanın fişi' : 'Sol odanın fişi', cap: 74, basla: function () { f.elde = true; eski = f.yer; }, cek: function (x, y) { cek(bx(x) - 42 * s, by(y)); }, birak: function () { f.elde = false; f.bos = false; bak(); }, tus: function (dx, dy) { var L = ['U', 'J', 'L']; f.yer = L[S.sinir(L.indexOf(f.yer) + (dy || -dx), 0, 2)]; bak(); } });
          function cek(x, y) {                                    // en yakın yuvaya yaklaşınca takılır, uzaktayken boşta
            var en = 1e9, k = f.yer; Object.keys(YUVA).forEach(function (q) { var d = Math.abs(YUVA[q] - y); if (d < en) { en = d; k = q; } }); var u = [ORTA + 13 * s, YUVA[k]], yakin = Math.hypot((x - u[0]) * .7, y - u[1]) < 44; f.yer = k; f.bos = !yakin;
            if (yakin) { f.x = u[0]; f.y = u[1]; } else { f.x = i ? S.sinir(x, 330, 470) : S.sinir(x, 150, 290); f.y = S.sinir(y, 176, 486); } f.kol.yer(px(f.x + 42 * s), py(f.y));
          }
        });
        function durum() { var a = FIS[0].yer, b = FIS[1].yer; return a === 'L' && b === 'U' ? 'oldu' : a === 'J' && b === 'J' ? 'seri' : a === 'U' || b === 'L' ? 'ayni' : a === 'L' || b === 'U' ? 'biri' : 'yok'; }
        function bak() {
          if (asama) return; var d = durum();
          if (d === 'oldu') {
            asama = 1; FIS.forEach(function (f) { f.kol.goster(false); }); S.de('İki oda da parladı! Şimdi bir ampulü sök.');
            [[0, 212], [1, 386]].forEach(function (q) { sokulur(AMP[q[0]], [q[1], 457], function () { if (bitti) return; bitti = true; self.ileri = null; S.sonra(900, function () { S.de('Oldu! Evdeki lambalar gibi: Her birinin yolu ayrı.'); S.devam(); }); }); });
          } else if (d === 'seri') S.de('İkisi yine aynı yolda: Biri sökülürse öteki de söner.', 'Turuncu fişlerin yerini değiştir.');
          else if (d === 'biri') S.de((FIS[0].yer === 'L' ? 'Soldaki' : 'Sağdaki') + ' ampul artık kendi yolundan yanıyor.', 'Öteki için de bir yol bul.');
          else if (d === 'ayni') S.de((FIS[0].yer === 'U' ? 'Soldaki' : 'Sağdaki') + ' ampulün iki ucu da aynı telde.', 'İçinden elektrik geçmiyor. Başka yuvayı dene.');
          else S.de('Elektriğin yolu yarıda kaldı.', 'Pilin bir ucundan çıkıp öteki ucuna dönebilmeli.');
        }
        self.ileri = function () {                                 // kumanda: fişleri doğru yuvaya götürür, sonra bir ampulü söker
          if (bitti) return false; if (asama) { AMP[0].cikar(); return true; }
          var i = FIS[0].yer !== 'L' ? 0 : 1, f = FIS[i], u = i ? 'U' : 'L', y0 = YUVA[f.yer]; f.elde = true; f.bos = true; S.yuru(0, 1, 1100, function (k) { f.x = ORTA + (i ? 1 : -1) * (13 + 46 * Math.sin(Math.PI * k)); f.y = S.ara(y0, YUVA[u], k); f.kol.yer(px(f.x + (i ? 42 : -42)), py(f.y)); }, function () { f.yer = u; f.elde = f.bos = false; bak(); }); return true;
        };
      } },
    /* 4. Ampul ekle, adını koy */
    { iki: true, gir: function () {
        sifirla('pano'); PANO = [[], []]; panoEkle(); for (var i = 0; i < 40; i++) { DT = .05; akimlar(PANO[0], seri(PANO[0])); akimlar(PANO[1], paralel(PANO[1])); } ortam = .4; var self = this, bitti = false;
        S.de('Ampul ekledikçe hangi devrede ışık azalır?'); S.secenek(['Tek yolda', 'Ayrı yollarda'], sec);
        function sec(i) { S.dugmeSayisi(1); G.bayrak = i; self.ileri = null; S.de('İkisine de birer ampul ekle.', 'Bayrak tahminini gösteriyor.'); S.dugme('Ampul ekle', function () { ekle(i); }); }
        function ekle(i) {
          if (bitti || PANO[0].length > 3) return; panoEkle(); var n = PANO[0].length; if (n < 4) { S._yol = S.t + .7; return; }
          bitti = true; S.dugme(null); S._yol = S.t + 1.3; S.sonra(1200, function () { G.adli = true; S.de((i === 0 ? 'Bildin: Tek' : 'Tek') + ' yolda her yeni ampul hepsini kıstı.', 'Tek yola seri, ayrı yollara paralel bağlama denir.'); S.devam(); });
        }
        this.ileri = function () { sec(0); };
      } },
    /* 5. Son soru */
    { son: true, gir: function () {
        sifirla('aksam'); S.de('Evindeki lambalar tek yolda mı, ayrı yollarda mı? Nereden anladın?', 'Yanındakiyle konuş. Prize dokunma, deneyi yalnız pille yap.');
        S.bitir({ devam: [{ ad: 'Devre laboratuvarı', baslik: 'PhET: Devre Kurma Kiti, Doğru Akım', phet: 'https://phet.colorado.edu/sims/html/circuit-construction-kit-dc/latest/circuit-construction-kit-dc_tr.html' }] });
      } }
  ];
  S.kur({ sutun: true, kagit: '#1F4A3C', yazi: YAZI, altyazi: YAZI, odak: '#FF7033', yerles: yerles, ciz: ciz, adimlar: adimlar });
  window.__D = { G: G, px: px, py: py, YUVA: YUVA, coz: coz, durum: function () { return { sahne: sahne, I: (PANO ? PANO[0].concat(PANO[1]) : AMP).map(function (a) { return +a.I.toFixed(3); }), isik: (PANO ? PANO[0].concat(PANO[1]) : AMP).map(function (a) { return +a.isik.toFixed(2); }), takili: AMP.map(function (a) { return a.takili; }), fis: FIS && FIS.map(function (f) { return f.yer + (f.bos ? '?' : ''); }), n: NOK.length }; } };
})();

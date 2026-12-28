/* Işık ve renk: slaytların sahneleri. Yerleri ve sözleri ders/isik.html içinde.
   Tek hesap: Görünen renk = ışık x boyanın geri yolladığı pay. Toplama ve çarpma doğrusal ışıkta yapılır, en son ekran koduna çevrilir (g8).
   KARA, hiç lamba yokken kalan renksiz loşluktur ve her yüzeye aynı eklenir: Karanlıkta bütün boyalar aynı görünür, yalnız dış çizgiler seçilir.
   Lambalar katıksız kırmızı, yeşil, mavidir; ekranın üç kanalı da öyle. Bu yüzden her lamba yalnız kendi kanalını değiştirir, sonuç piksel piksel hesapla aynıdır.
   Lambalarda baş harf (K, Y, M) renk ayırmakta zorlanan çocuk içindir, kaldırma. */
(function () {
  'use strict';
  var A = window.Sunum, R = A.renk, el = A.el, ver = A.ver, $ = A.$, PI = Math.PI;
  var HARF = ['K', 'Y', 'M'], ADI = ['Kırmızı', 'Yeşil', 'Mavi'], LAMBA = ['#FF4545', '#37D655', '#5470FF'], KARA = [.009, .0095, .012], MUREKKEP = [27, 37, 68], KOYU = '#171D33';
  var BOYA = [['beyaz', '#F7F7F5'], ['kırmızı', '#E0262C'], ['sarı', '#FFDB1F'], ['yeşil', '#1EA83C'], ['mavi', '#2A41E0'], ['pembe', '#E63CC4'], ['siyah', '#1B1B1F']], ELMA = '#D8242C', YAPRAK = '#2E9E43';
  var resim = function (kok) { return $('.resim svg', kok); };

  /* ================= ışık hesabı ================= */
  function g8(v) { v = v < 0 ? 0 : v > 1 ? 1 : v; return Math.round(255 * (v <= .0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - .055)); }
  function lin(h) { if (h.length === 4) h = '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3]; return [1, 3, 5].map(function (i) { var v = parseInt(h.substr(i, 2), 16) / 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); }
  function isikta(b, L) { return 'rgb(' + [0, 1, 2].map(function (i) { return g8(b[i] * L[i] + KARA[i]); }).join() + ')'; }
  function ara(a, b, k) { return a + (b - a) * k; }
  function karis(a, b, k) { a = lin(a); b = lin(b); return 'rgb(' + [0, 1, 2].map(function (i) { return g8(ara(a[i], b[i], k)); }).join() + ')'; }
  function yaklas(v, h, dt, sn) { return Math.abs(h - v) < 1e-4 ? h : h + (v - h) * Math.exp(-dt / sn); }
  function yakV(V, H, dt, sn) { for (var i = 0; i < V.length; i++) V[i] = yaklas(V[i], H[i], dt, sn); }
  function ayni(a, b) { return a.every(function (v, i) { return v === b[i]; }); }
  var BL = BOYA.map(function (b) { return lin(b[1]); });
  /* sütunun ya da okun ilerlemesi: v, h'ye saniyede hiz kadar yaklaşır */
  function yuru(v, h, adim) { return v < h ? Math.min(h, v + adim) : Math.max(h, v - adim); }
  /* yukarı ve aşağı ok tuşları: A.tut yalnız sağı solu bildirir */
  function dikTus(g, f) { g.addEventListener('keydown', function (e) { var d = { ArrowUp: -1, ArrowDown: 1 }[e.key]; if (!d) return; e.preventDefault(); e.stopImmediatePropagation(); f(d); }, true); }

  /* ================= çizimler: (0, 0) tabanın ortası, y yukarı eksi ================= */
  function yol(d, dolgu, w, renk) { return '<path d="' + d + '" fill="' + (dolgu || 'none') + '" stroke="' + (renk || R.ink) + '" stroke-width="' + w + '"/>'; }
  function elmaS(k) { return '<g transform="scale(' + (k || 1) + ')" stroke-linecap="round" stroke-linejoin="round">' + yol('M0-84C17-102 56-92 54-52C52-18 29 4 12 0Q0-4-12 0C-29 4-52-18-54-52C-56-92-17-102 0-84Z', ELMA, 5) + yol('M0-83Q1-98 6-109', '', 9) + yol('M0-83Q1-98 6-109', '', 4, '#9A6A3A') + yol('M5-98C15-120 39-117 46-109C38-94 18-89 5-98Z', YAPRAK, 4.5) + '</g>'; }
  var KEDI = '<g stroke-linecap="round" stroke-linejoin="round">' + yol('M12-7C36-2 38-26 28-36', '', 13) + yol('M12-7C36-2 38-26 28-36', '', 8, '#C3C8D2') + yol('M-18 0C-22-24-12-42 0-42C12-42 22-24 18 0Z', '#C3C8D2', 3.2) + yol('M-7 0V-12M7 0V-12', '', 3) + yol('M-19-50L-18-76L-7-67Q0-69 7-67L18-76L19-50Q18-35 0-35Q-18-35-19-50Z', '#C3C8D2', 3.2) + yol('M-8-54v2M8-54v2M-3-46L0-44L3-46', '', 3.4) + yol('M-9-66L-7-60M9-66L7-60M0-67V-61', '', 2.6, '#8D95A5') + '</g>';
  var CICEK = '<g stroke-linecap="round" stroke-linejoin="round">' + yol('M0-24V-56', '', 8) + yol('M0-24V-56', '', 4, '#2E9E43') + yol('M1-32C6-48 22-48 27-44C22-32 10-28 1-32Z', YAPRAK, 3) + yol('M-1-36C-6-52-22-52-27-48C-22-36-10-32-1-36Z', YAPRAK, 3) + [0, 1, 2, 3, 4, 5].map(function (i) { var a = i * PI / 3 + .5; return '<circle cx="' + (Math.cos(a) * 11).toFixed(1) + '" cy="' + (-66 + Math.sin(a) * 11).toFixed(1) + '" r="8.5" fill="#E63CC4" stroke="' + R.ink + '" stroke-width="3"/>'; }).join('') + '<circle cx="0" cy="-66" r="7.5" fill="#FFDB1F" stroke="' + R.ink + '" stroke-width="3"/>' + yol('M-13 0L-17-20H17L13 0Z', '#D9694A', 3.2) + yol('M-20-19V-28H20V-19Z', '#D9694A', 3.2) + '</g>';
  /* oyuncu: tişörtün ve şapkanın boyası sonradan değişir, bu yüzden dolgu yerine imleri yazılır (#010101, #020202) */
  var OYUNCU = A.cocuk({ ust: '#010101', alt: '#5A6B8C', kal: [0, -52], om: [0, -84], el: [[-32, -110], [38, -70]], ayak: [[-11, 0], [11, 0]] }) + '<g transform="translate(0 -4)" stroke-linecap="round" stroke-linejoin="round"><circle cx="0" cy="-127" r="5" fill="#020202" stroke="' + R.ink + '" stroke-width="3.200"/>' + yol('M-17.500-107C-19-122-9-125 0-125C9-125 19-122 17.500-107Q0-112-17.500-107Z', '#020202', 3.2) + yol('M-18.500-105.500Q0-111 18.500-105.500', '', 9.5) + yol('M-18.500-105.500Q0-111 18.500-105.500', '', 4.5, '#020202') + '</g>';

  /* svg çizimini tuvalde çizilecek parçalara çevirir: { p: yol, m: yeri, f: dolgunun boyası, s: çizginin boyası, w }. Boya bir im ise sayıdır; koyu dış çizgi ışıktan etkilenmez ('cizgi'). sinir: çizimin sığdığı kutu [x0, y0, x1, y1] */
  function coz(m, sinir) {
    var s = el('svg', {}), P = []; s.innerHTML = m;
    function carp(a, b) { return [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]]; }
    function boya(r) { return !r || r === 'none' ? null : r === '#010101' ? 1 : r === '#020202' ? 2 : r === R.ink ? 'cizgi' : lin(r); }
    (function gez(e, M) {
      var t = e.getAttribute('transform') || ''; t.replace(/(translate|rotate|scale)\(([^)]*)\)/g, function (_, ad, v) { v = v.trim().split(/[\s,]+/).map(Number); var a = v[0] * PI / 180; M = carp(M, ad === 'translate' ? [1, 0, 0, 1, v[0], v[1] || 0] : ad === 'scale' ? [v[0], 0, 0, v.length > 1 ? v[1] : v[0], 0, 0] : [Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), 0, 0]); });
      var p = null, n = function (k) { return +e.getAttribute(k) || 0; }, ad = e.tagName;
      if (ad === 'path') p = new Path2D(e.getAttribute('d')); else if (ad === 'circle' || ad === 'ellipse') { p = new Path2D(); p.ellipse(n('cx'), n('cy'), n('r') || n('rx'), n('r') || n('ry'), 0, 0, 2 * PI); p.closePath(); }
      if (p) P.push({ p: p, m: M, f: boya(e.getAttribute('fill')), s: boya(e.getAttribute('stroke')), w: n('stroke-width') }); for (var i = 0; i < e.childNodes.length; i++) if (e.childNodes[i].nodeType === 1) gez(e.childNodes[i], M);
    })(s, [1, 0, 0, 1, 0, 0]); P.sinir = sinir; return P;
  }
  /* parçaları (x, y) noktasına, o ölçekte basar. renk(boya): dolgunun rengi; golge: yalnız dış biçimi veren parçalar */
  function bas(g, P, x, y, o, renk, golge) { g.lineCap = g.lineJoin = 'round'; for (var i = 0; i < P.length; i++) { var q = P[i], m = q.m; if (golge && (q.f === null ? q.s !== 'cizgi' || q.w < 4 : q.s === null)) continue; g.setTransform(o * m[0], o * m[1], o * m[2], o * m[3], o * m[4] + x, o * m[5] + y); if (q.f !== null) { g.fillStyle = renk(q.f); g.fill(q.p); } if (q.s !== null) { g.strokeStyle = renk(q.s); g.lineWidth = q.w; g.stroke(q.p); } } }
  /* gölgenin biçimi: Çizimin dış çevresi bir kez izlenip tek bir yola çevrilir (birimi çizimin birimi), sonra her gölge tek dolguyla düşer. Yarı yarıya örtülü noktalardan geçen eş çizgi hücre hücre aranır (marching squares), dolu yan hep soldadır; neredeyse doğru üstündeki noktalar atılır */
  function cevre(P) {
    if (P.cevre) return P.cevre; var o = 3, s = P.sinir, W = Math.ceil((s[2] - s[0]) * o), H = Math.ceil((s[3] - s[1]) * o), g = yedek('cevre', W, H), Y = P.cevre = new Path2D(), son = {}, X = {}, x, y; bas(g, P, -s[0] * o, -s[1] * o, o, function () { return '#000'; }, true); var V = g.getImageData(0, 0, W, H).data;
    function a(x, y) { return V[(y * W + x) * 4 + 3]; } function kes(p, q) { return A.sinir((127.5 - p) / (q - p), 0, 1); }
    /* hücrenin kenarındaki nokta: 0 üst, 1 sağ, 2 alt, 3 sol. Komşu hücreler aynı numarayı bulur */
    function nokta(x, y, k) { var u = x + (k === 1), v = y + (k === 2), dik = k & 1, n = 2 * (v * W + u) + dik; if (!X[n]) X[n] = dik ? [u, v + kes(a(u, v), a(u, v + 1))] : [u + kes(a(u, v), a(u + 1, v)), v]; return n; }
    var YOL = [[], [[2, 3]], [[1, 2]], [[1, 3]], [[0, 1]], [[0, 1], [2, 3]], [[0, 2]], [[0, 3]], [[3, 0]], [[2, 0]], [[3, 0], [1, 2]], [[1, 0]], [[3, 1]], [[2, 1]], [[3, 2]], []];
    for (y = 0; y < H - 1; y++) for (x = 0; x < W - 1; x++) { var n = (a(x, y) > 127 ? 8 : 0) + (a(x + 1, y) > 127 ? 4 : 0) + (a(x + 1, y + 1) > 127 ? 2 : 0) + (a(x, y + 1) > 127 ? 1 : 0); YOL[n].forEach(function (q) { son[nokta(x, y, q[0])] = nokta(x, y, q[1]); }); }
    function sade(L, i, j, C) { var en = .3, m = -1, p = L[i], q = L[j], u = q[0] - p[0], v = q[1] - p[1], b = Math.hypot(u, v) || 1; for (var k = i + 1; k < j; k++) { var f = Math.abs((L[k][0] - p[0]) * v - (L[k][1] - p[1]) * u) / b; if (f > en) { en = f; m = k; } } if (m < 0) C.push(q); else { sade(L, i, m, C); sade(L, m, j, C); } }
    for (var bir in son) { if (son[bir] === undefined) continue; var L = [], k = bir; while (son[k] !== undefined) { L.push(X[k]); var t = son[k]; son[k] = undefined; k = t; } if (L.length < 8) continue; var C = [], orta = L.length >> 1; L.push(L[0]); sade(L, 0, orta, C); sade(L, orta, L.length - 1, C); C.forEach(function (p, i) { Y[i ? 'lineTo' : 'moveTo']((p[0] + .5) / o + s[0], (p[1] + .5) / o + s[1]); }); Y.closePath(); }
    return Y;
  }
  /* cismin o ışıkta boyanmış resmi: Boyası, ışığı ve ölçüsü değişmedikçe saklanır, sürüklerken yalnız yeri değişir. z: bir çizim biriminin pikseli */
  function suret(o, z, isik) {
    var P = o.P, S = P.suret || (P.suret = { cv: document.createElement('canvas') }), b = P.sinir, ad = [z, isik, o.im && [o.im[1], o.im[2]]].join(); if (S.ad === ad) return S.cv; S.ad = ad; S.cv.width = Math.ceil((b[2] - b[0]) * z) + 2; S.cv.height = Math.ceil((b[3] - b[1]) * z) + 2;
    bas(S.cv.getContext('2d'), P, 1 - b[0] * z, 1 - b[1] * z, z, function (f) { return f === 'cizgi' ? R.ink : isikta(typeof f === 'number' ? o.im[f] : f, isik); }); return S.cv;
  }
  var YED = {}; function yedek(ad, w, h) { var c = YED[ad] || (YED[ad] = document.createElement('canvas')); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } var g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h); return g; }

  /* ================= aydınlatılmış sahne =================
     Önden bakılır: y0 perdenin tabanı, k derinliğin eğimi (0 ise yer görünmez). Lamba (xl, hl) noktasında ve perdeden L uzakta; perdeden d uzaktaki cismin gölgesi L / (L - d) kat büyür ve lambanın öteki yanına kayar.
     Yüzey önce bütün lambalarla boyanır; sonra her lambanın gölgesi, yalnız o lambanın kanalını "darken" ile lambasız değerine (KARA, bütün yüzeylerde aynı) indirir. Işıklar kanallarda ayrı olduğu için bu, ışıkları doğrusal toplayıp ekran koduna çevirmekle aynıdır.
     q: { y0, ust, en, alt, s: metrenin boyu, k, L, hl, isik: [3], xl: [3], duvar: boya, zemin: renk, cisim: [{ P, x, d, y, q: çizim biriminin metresi, yari: metre olarak yarım eni, im: imlerin boyaları }] } */
  var KANAL = KARA.map(function (v, c) { return 'rgb(' + [0, 1, 2].map(function (i) { return i === c ? g8(v) : 255; }).join() + ')'; });
  function aydinlat(G, b, q) {
    var w = G.canvas.width, h = G.canvas.height, s = q.s * b, uzakta = q.cisim.slice().sort(function (m, n) { return m.d - n.d; });
    /* o cisminin, c lambasıyla, perdeden dp uzaktaki düzleme düşen gölgesi */
    function golge(g, o, dp, c, dx, dy) { var M = (q.L - dp) / (q.L - o.d), y = o.y || 0, xl = q.xl[c], z = o.q * s * M; g.globalCompositeOperation = 'darken'; g.fillStyle = KANAL[c]; g.setTransform(z, 0, 0, z, (xl + (o.x - xl) * M) * s - (dx || 0), (q.y0 + q.k * dp) * b - (q.hl + (y - q.hl) * M) * s - (dy || 0)); g.fill(cevre(o.P)); g.globalCompositeOperation = 'source-over'; }
    function duz(g) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; }
    duz(G); G.clearRect(0, 0, w, h); G.fillStyle = isikta(q.duvar, q.isik); G.fillRect(0, q.ust * b, q.en * b, (q.y0 - q.ust) * b);
    [0, 1, 2].forEach(function (c) { if (q.isik[c] > 0) uzakta.forEach(function (o) { golge(G, o, 0, c); }); });
    duz(G); if (q.zemin) { G.fillStyle = q.zemin; G.fillRect(0, q.y0 * b, q.en * b, (q.alt - q.y0) * b); } else G.clearRect(0, q.y0 * b, w, h);
    uzakta.forEach(function (o, i) {                                  // öndeki cisim arkadakine de gölge düşürür
      var L = []; uzakta.slice(i + 1).forEach(function (n) { for (var c = 0; c < 3; c++) { var M = (q.L - o.d) / (q.L - n.d), xl = q.xl[c]; if (q.isik[c] > 0 && Math.abs(xl + (n.x - xl) * M - o.x) < n.yari * M + o.yari) L.push([n, c]); } });
      var S = suret(o, o.q * s, q.isik), dx = Math.round(o.x * s + o.P.sinir[0] * o.q * s - 1), dy = Math.round((q.y0 + q.k * o.d) * b - (o.y || 0) * s + o.P.sinir[1] * o.q * s - 1); if (!L.length) { G.drawImage(S, dx, dy); return; }
      var t = yedek('cisim', S.width, S.height); t.drawImage(S, 0, 0); L.forEach(function (p) { golge(t, p[0], o.d, p[1], dx, dy); }); duz(t); t.globalCompositeOperation = 'destination-in'; t.drawImage(S, 0, 0); G.drawImage(t.canvas, dx, dy);
    });
    duz(G);
  }

  /* slaytta svg'nin altına oturan tuval. kur(V, kes): V ölçüsündeki resimle üst üste durur, kes { x, y, w, h } verilirse yalnız o bölümünü kaplar; olc(): ekran ölçüsü değiştiyse true döner, o zaman yeniden çizilir */
  function Alt(kok) {
    var kutu = $('.resim', kok), svg = $('svg', kutu), cv = document.createElement('canvas'), B = { g: cv.getContext('2d'), b: 1 }, son = '', V = null, K = null; kutu.insertBefore(cv, svg);
    B.kur = function (v, kes) { V = v; K = kes || { x: 0, y: 0, w: v.w, h: v.h }; son = ''; B.olc(); };
    B.olc = function () {
      var w = kutu.clientWidth, h = kutu.clientHeight, d = A.sinir(window.devicePixelRatio || 1, 1, 2), ad = [w, h, d].join(); if (!V || !w || !h || ad === son) return false; son = ad; var b = Math.min(w / V.w, h / V.h);
      ver(cv, { style: 'left:' + ((w - V.w * b) / 2 + K.x * b) + 'px;top:' + ((h - V.h * b) / 2 + K.y * b) + 'px;width:' + K.w * b + 'px;height:' + K.h * b + 'px' }); cv.width = Math.round(K.w * b * d); cv.height = Math.round(K.h * b * d); B.b = b * d; return true;
    };
    return B;
  }
  /* svg çizimini ışığa göre boyar: her dolgunun boyası saklanır, isik(L) o ışıkta görüneni yazar. Dış çizgi karanlıkta hafifçe seçilir */
  function Boyali(g) {
    var P = []; Array.prototype.forEach.call(g.querySelectorAll('*'), function (e) { ['fill', 'stroke'].forEach(function (n) { var v = e.getAttribute(n); if (v && v[0] === '#') P.push([e, n, v === R.ink ? null : lin(v)]); }); });
    return function (L) { var c = karis('#46506E', R.ink, A.sinir(Math.max(L[0], L[1], L[2]) * 2, 0, 1)); P.forEach(function (p) { p[0].setAttribute(p[1], p[2] ? isikta(p[2], L) : c); }); };
  }
  /* oda: duvar, yer, masa, elma, tavandan sarkan lamba. O.isik(L): ışığı değiştirir */
  function Oda(svg, q) {
    var ad = 'oda' + (Oda.no = (Oda.no || 0) + 1), g = el('g', { 'clip-path': 'url(#' + ad + ')' }, svg), O = { g: g }, y = q.y + q.h - q.yer, m = q.masa, k = q.elma, t = Math.max(12, 20 * k); el('rect', { x: q.x, y: q.y, width: q.w, height: q.h, rx: 14 }, el('clipPath', { id: ad }, svg));
    el('rect', { x: q.x, y: q.y, width: q.w, height: q.h, fill: '#F7F7F5' }, g); el('rect', { x: q.x, y: y, width: q.w, height: q.yer + 9, fill: '#C9B79C' }, g); A.cizgi(g, 'M' + q.x + ' ' + y + 'H' + (q.x + q.w), 5); O.arka = el('g', {}, g);
    [-1, 1].forEach(function (s) { el('rect', { x: m.x + s * m.w * .4 - t / 2, y: m.y + t, width: t, height: y + q.yer * .45 - m.y - t, fill: '#B98A55', stroke: R.ink, 'stroke-width': 5 }, g); }); A.kutu(g, m.x - m.w / 2, m.y, m.w, t, 5, '#D9A765', 5);
    O.elma = el('g', { transform: 'translate(' + m.x + ' ' + m.y + ')' }, g); O.elma.innerHTML = elmaS(k); O.on = el('g', {}, g);
    var l = q.lamba, a = el('g', { transform: 'translate(' + l.x + ' ' + q.y + ') scale(' + l.o + ')' }, g), ampul; A.cizgi(a, 'M0 0V' + l.ip, 6); ampul = el('circle', { cx: 0, cy: l.ip + 44, r: 17, stroke: R.ink, 'stroke-width': 5 }, a); A.sekil(a, 'M-13 ' + l.ip + 'H13L48 ' + (l.ip + 42) + 'H-48Z', '#7C8CB0', 5); O.ampul = [l.x, q.y + (l.ip + 62) * l.o];
    var kenar = el('rect', { x: q.x, y: q.y, width: q.w, height: q.h, rx: 14, fill: 'none', stroke: R.ink, 'stroke-width': 5 }, svg), boya = null;
    O.isik = function (L) { if (!boya) boya = Boyali(g); boya(L); ver(ampul, { fill: isikta([1, 1, 1], L) }); }; O.ust = el('g', {}, svg); return O;
  }

  /* odanın ışığı beyazdan (q = 0) yeşile (q = 1) döner. Yeşil lamba, göz almasın diye biraz kısıktır */
  function yesert(O, q) { O.isik([1 - q, 1 - .22 * q, 1 - q]); }

  /* ---- 1. Kapak: beyaz duvarın önünde bir elma, üç lamba. Lambalar kaydıkça gölgeler ters yana kayar. Duvar, slaydın kendi zeminidir ---- */
  A.sahne('kapak', function (kok) {
    var svg = resim(kok), B = Alt(kok), V, Q, lam, t = 0, SEHPA = coz('<g stroke-linecap="round" stroke-linejoin="round">' + yol('M-34 0L-10-92H10L34 0H22L4-60H-4L-22 0Z', '#C99A5E', 5) + yol('M-62-92H62V-108H-62Z', '#D9A765', 5) + '</g><g transform="translate(0 -108)">' + elmaS(.92) + '</g>', [-68, -219, 68, 6]);
    function ciz() {
      var x = Q.l.map(function (l, i) { return l + Math.sin(t * .42 + i * 2.1) * Q.sal; }), zem = lin('#F7F9FC').map(function (v, i) { return v - KARA[i]; });
      aydinlat(B.g, B.b, { y0: Q.y - Q.kes.y, ust: 0, en: Q.kes.w, alt: Q.y - Q.kes.y, s: 1, k: 0, L: 3.2 * Q.m, hl: .3 * Q.m, isik: [1, 1, 1], xl: x.map(function (v) { return v - Q.kes.x; }), duvar: zem, cisim: [{ P: SEHPA, x: Q.x - Q.kes.x, d: Q.d * Q.m, q: Q.o }] }); lam.forEach(function (g, i) { ver(g, { transform: 'translate(' + x[i].toFixed(1) + ' ' + Q.yl + ')' }); });
    }
    /* gölgelerin düşebildiği bölge: Tuval yalnız orayı kaplar, yavaş bilgisayar bütün slaydı her karede boyamaz */
    function golgeYeri() { var M = 3.2 / (3.2 - Q.d), en = 72 * Q.o * M, hl = .3 * Q.m, x0 = Q.l[2] + Q.sal, x1 = Q.l[0] - Q.sal, u = Math.max(0, Math.floor(Q.y - hl - (219 * Q.o - hl) * M - 4)); x0 = Math.floor(x0 + (Q.x - x0) * M - en); x1 = Math.ceil(x1 + (Q.x - x1) * M + en); return { x: x0, y: u, w: x1 - x0, h: Q.y - u }; }
    return {
      boy: function () {
        V = A.tuval(svg, [1366, 470], [480, 400]); Q = V.dik ? { y: 262, yl: 262, x: 250, o: .82, m: 80, d: 1, l: [110, 268, 396], sal: 20, r: 17 } : { y: 350, yl: 350, x: 940, o: 1.12, m: 110, d: 1, l: [640, 985, 1240], sal: 42, r: 23 };
        el('rect', { x: -900, y: Q.y, width: V.w + 1800, height: 900, fill: R.zemin }, svg); A.cizgi(svg, 'M-900 ' + Q.y + 'H' + (V.w + 900), 5); lam = [0, 1, 2].map(function (i) { return lambaCiz(svg, i, Q.r).g; }); Q.kes = golgeYeri(); B.kur(V, Q.kes); ciz();
      }, kare: function (dt) { var o = B.olc(); if (!A.az) t += dt; if (o || !A.az) ciz(); }
    };
  });
  /* yerde duran lamba: yüzü bize dönük bir disk, üstünde baş harfi. guc(0..1) */
  function lambaCiz(ust, i, r) {
    var g = el('g', { 'class': 'lamba' }, ust), L = { g: g }, y = -r * 1.25; el('circle', { cx: 0, cy: y, r: Math.max(24, r + 8), fill: 'transparent' }, g); A.sekil(g, 'M' + -r * .8 + ' 0L' + -r * .3 + ' ' + -r * .5 + 'H' + r * .3 + 'L' + r * .8 + ' 0Z', '#7C8CB0', Math.max(3, r * .18)); var c = el('circle', { 'class': 'yuz', cx: 0, cy: y, r: r, stroke: R.ink, 'stroke-width': Math.max(3, r * .2) }, g), m = A.yazi(g, 0, y + r * .46, HARF[i], { b: Math.max(14, r * 1.3), k: 700 });
    L.guc = function (k) { var q = Math.pow(k, .55); ver(c, { fill: karis('#4B5670', LAMBA[i], q) }); ver(m, { fill: k < .12 ? '#FFFFFF' : R.ink }); }; L.guc(1); return L;
  }

  /* ---- 2. Tahmin: renk şeridine dokunulur, sonra odanın ışığı beyazdan yeşile döner ---- */
  var SERIT = ['#15151A', '#6B4A32', '#D8242C', '#F08A24', '#FFDB1F', '#1EA83C', '#22B8C4', '#2A41E0', '#9A3CD0', '#E63CC4', '#F7F7F5'];
  A.sahne('isinma', function (kok) {
    var svg = resim(kok), V, S, O, g, T = A.tahmin(svg, { uzak: 90, yak: A.dik() ? 9 : 12, yer: function (k) { return { x: S.x + 10 + k * (S.w - 20), y: S.y + S.h + 2 }; } }), ciz = T.ciz, no = [];
    /* aynı rengi düşünen çok olur: Yakın işaretlerin numaraları yan yana açılır, her çizgi kendi yerini gösterir. Numaraya dokununca işaret kalkar */
    T.ciz = function (kat) {
      ciz(kat); g = kat || g; if (!g) return; var r = A.dik() ? 17 : 23, ara = 2 * r + 7, G = Array.prototype.filter.call(g.childNodes, function (e) { return e.tagName === 'g'; }), L = T.isaret.map(function (q, i) { return { q: q, g: G[i], x: S.x + 10 + q.k * (S.w - 20) }; }).sort(function (a, b) { return a.x - b.x; }), K = [];
      L.forEach(function (m, i) { var k = { n: 1, t: m.x - i * ara }; while (K.length && K[K.length - 1].t / K[K.length - 1].n >= k.t / k.n) { var e = K.pop(); k = { n: k.n + e.n, t: k.t + e.t }; } K.push(k); }); no = []; var i = 0, son = S.x + S.w - r - (L.length - 1) * ara;
      K.forEach(function (k) { for (var j = 0; j < k.n; j++, i++) { var m = L[i], x = A.sinir(k.t / k.n, S.x + r, son) + i * ara, u = x - m.x, c = m.g.childNodes; ver(c[0], { d: 'M0-12V5L' + u.toFixed(1) + ' ' + r }); ver(c[1], { cx: u.toFixed(1) }); ver(c[2], { x: u.toFixed(1) }); no.push({ q: m.q, x: x, y: S.y + S.h + 2 + r * 1.9, r: r + 3 }); } });
    };
    svg.addEventListener('pointerdown', function (e) { if (A.k) return; var p = A.nokta(svg, e), n = no.filter(function (o) { return Math.hypot(o.x - p.x, o.y - p.y) < o.r; })[0]; if (!n) return; e.stopImmediatePropagation(); T.isaret.splice(T.isaret.indexOf(n.q), 1); T.ciz(); }, true);
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 400], [480, 400]); S = V.dik ? { x: 10, y: 286, w: 460, h: 40 } : { x: 130, y: 290, w: 980, h: 42 };
        O = Oda(svg, V.dik ? { x: 5, y: 4, w: 470, h: 258, yer: 34, masa: { x: 240, y: 178, w: 210 }, elma: .82, lamba: { x: 240, ip: 6, o: .82 } } : { x: 300, y: 3, w: 640, h: 262, yer: 34, masa: { x: 620, y: 182, w: 250 }, elma: .86, lamba: { x: 620, ip: 2, o: .84 } });
        var ge = el('linearGradient', { id: 'serit' }, svg); SERIT.forEach(function (r, i) { el('stop', { offset: i / (SERIT.length - 1), 'stop-color': r }, ge); }); A.kutu(svg, S.x, S.y, S.w, S.h, 9, 'url(#serit)', 5); g = el('g', {}, svg); O.isik([1, 1, 1]);
      },
      git: function (k, canli) { T.ciz(g); if (k && canli) { A.beklet(); A.yuru(1.5, function (q) { yesert(O, A.yumusak(q)); }, function () { A.sonra(.7, A.goster); }); } else yesert(O, k); }
    };
  });

  /* ---- 3. Işık söner, elma görünmez. Devam: ışık yanar, lambadan elmaya, elmadan göze ışık gider ---- */
  A.sahne('karanlik', function (kok) {
    var svg = resim(kok), V, O, Q, oklar, isik = 1;
    function koy(v) { isik = v; O.isik([v, v, v]); }
    function isin(a, b) { var u = [[O.ampul, Q.e1], [Q.e2, Q.goz]]; [a, b].forEach(function (q, i) { var p = u[i]; oklar[i].ciz(p[0][0], p[0][1], (p[1][0] - p[0][0]) * q, (p[1][1] - p[0][1]) * q); }); }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 430], [480, 400]); var c = V.dik ? { x: 104, y: 366, o: 1.75 } : { x: 420, y: 398, o: 2.15 }; Q = V.dik ? { e1: [348, 172], e2: [296, 226], goz: [142, 196] } : { e1: [806, 170], e2: [742, 232], goz: [466, 188] };
        O = Oda(svg, V.dik ? { x: 5, y: 4, w: 470, h: 392, yer: 52, masa: { x: 352, y: 268, w: 190 }, elma: .8, lamba: { x: 330, ip: 10, o: 1 } } : { x: 220, y: 3, w: 800, h: 424, yer: 56, masa: { x: 806, y: 288, w: 270 }, elma: 1, lamba: { x: 790, ip: 10, o: 1.1 } });
        O.on.innerHTML = '<g transform="translate(' + c.x + ' ' + c.y + ') scale(' + c.o + ')">' + A.cocuk({ ust: '#7259B8', agiz: 0, kal: [0, -52], om: [0, -84], el: [[-9, -42], [17, -44]], ayak: [[-8, 0], [8, 0]] }) + '</g>'; oklar = [A.ok(O.ust, '#fff', V.dik ? 11 : 14), A.ok(O.ust, R.kirmizi, V.dik ? 11 : 14)]; koy(1); isin(0, 0);
      },
      git: function (k, canli) {
        isin(0, 0); if (!canli) { koy(k ? 1 : 0); if (k) isin(1, 1); return; }
        if (!k) { koy(1); A.sonra(.9, function () { A.yuru(1.3, function (q) { koy(Math.pow(1 - q, 2)); }); }); return; }
        A.beklet(); var b = isik; A.yuru(.7, function (q) { koy(ara(b, 1, A.yumusak(q))); }, function () { A.yuru(.7, function (q) { isin(A.yumusak(q), 0); }, function () { A.yuru(.9, function (q) { isin(1, A.yumusak(q)); }, A.goster); }); });
      }
    };
  });

  /* tutulan güç sütunu: dolu kısmı lambanın gücü. o: { x, y (sıfırın yeri), boy, yatay, w, al, koy(0..1) } */
  function sutun(svg, i, o) {
    var g = el('g', {}, svg), w = o.w, yx = o.yatay, U = { g: g }; el('rect', yx ? { x: o.x - w / 2, y: o.y - w / 2, width: o.boy + w, height: w, rx: w / 2, fill: '#fff', stroke: R.ink, 'stroke-width': 4 } : { x: o.x - w / 2, y: o.y - o.boy - w / 2, width: w, height: o.boy + w, rx: w / 2, fill: '#fff', stroke: R.ink, 'stroke-width': 4 }, g);
    var d = el('rect', { rx: (w - 6) / 2, fill: LAMBA[i] }, g), t = el('g', {}, g), k = 0; el('circle', { r: o.r + 12, fill: 'transparent' }, t); el('circle', { r: o.r, fill: R.tut, stroke: R.ink, 'stroke-width': 4 }, t); A.cizgi(t, yx ? 'M-7 0H7M-3-4-8 0-3 4M3-4 8 0 3 4' : 'M0-7V7M-4-3 0-8 4-3M-4 3 0 8 4 3', 2.6);
    A.yazi(g, yx ? o.x - w / 2 - o.r - 8 : o.x, yx ? o.y + 11 : o.y + w / 2 + 36, HARF[i], { b: 32, k: 700 }); A.tut(svg, t, { ad: ADI[i] + ' lambanın gücü', cek: function (x, y) { o.koy(A.sinir(yx ? (x - o.x) / o.boy : (o.y - y) / o.boy, 0, 1)); }, tus: function (n) { o.koy(A.sinir(k + n * .1, 0, 1)); } });
    U.yaz = function (v) { k = v; var L = v * o.boy; ver(d, { opacity: A.sinir(v * 25, 0, 1) }); ver(d, yx ? { x: o.x - w / 2 + 3, y: o.y - w / 2 + 3, width: L + w - 6, height: w - 6 } : { x: o.x - w / 2 + 3, y: o.y - L - w / 2 + 3, width: w - 6, height: L + w - 6 }); ver(t, { transform: 'translate(' + (yx ? o.x + L : o.x) + ' ' + (yx ? o.y : o.y - L) + ')' }); }; U.tut = function (v) { t.style.display = v ? '' : 'none'; }; return U;
  }

  /* ---- 4. Karanlık perdede üç ışık lekesi: üst üste gelince ışıklar toplanır ---- */
  A.sahne('karisim', function (kok) {
    var svg = resim(kok), B = Alt(kok), V, Q, P, H, guc, hg, U, tut, leke, elle = false, kirli = true, YON = [[-.78, -.62], [.78, -.62], [0, .93]], DU = lin('#F7F7F5');
    function yer(a, b, c) { H = [a, b, c].map(function (p) { return [Q.x + p[0] * Q.r, Q.y + p[1] * Q.r]; }); }
    /* leke perdeden çıkmaz, harfi de hep perdenin içinde kalır */
    function sinirla(i, x, y) { var u = YON[i][0] * Q.r, v = YON[i][1] * Q.r, p = V.dik ? 24 : 30, t = Q.r * .35; return [A.sinir(x, Math.max(Q.x0 + t, Q.x0 + p - u), Math.min(Q.x1 - t, Q.x1 - p - u)), A.sinir(y, Math.max(Q.y0 + t, Q.y0 + p - v), Math.min(Q.y1 - t, Q.y1 - p - v))]; }
    function basla(k) { yer([k ? -.5 : -1.35, 0], [k ? .5 : 1.35, 0], [0, .62]); hg = [1, 1, 0]; }
    function ciz() {
      var g = B.g, b = B.b, w = g.canvas.width, h = g.canvas.height, r = 14; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h); g.save(); g.setTransform(b, 0, 0, b, 0, 0); g.beginPath(); g.moveTo(Q.x0 + r, Q.y0); g.arcTo(Q.x1, Q.y0, Q.x1, Q.y1, r); g.arcTo(Q.x1, Q.y1, Q.x0, Q.y1, r); g.arcTo(Q.x0, Q.y1, Q.x0, Q.y0, r); g.arcTo(Q.x0, Q.y0, Q.x1, Q.y0, r); g.closePath(); g.clip(); g.globalCompositeOperation = 'lighter';
      g.fillStyle = isikta(DU, [0, 0, 0]); g.globalCompositeOperation = 'source-over'; g.fillRect(Q.x0, Q.y0, Q.x1 - Q.x0, Q.y1 - Q.y0); g.globalCompositeOperation = 'lighter';
      for (var c = 0; c < 3; c++) { var v = [0, 0, 0]; v[c] = g8(DU[c] * guc[c] + KARA[c]) - g8(KARA[c]); g.fillStyle = 'rgb(' + v.join() + ')'; g.beginPath(); g.arc(P[c][0], P[c][1], Q.r, 0, 2 * PI); g.fill(); } g.restore();
      U.forEach(function (u, i) { u.yaz(guc[i]); }); P.forEach(function (p, i) { ver(leke.childNodes[i], { cx: p[0].toFixed(1), cy: p[1].toFixed(1) }); }); tut.forEach(function (t, i) { ver(t, { transform: 'translate(' + (P[i][0] + YON[i][0] * Q.r).toFixed(1) + ' ' + (P[i][1] + YON[i][1] * Q.r).toFixed(1) + ')' }); });
    }
    function gorun() { leke.style.pointerEvents = elle ? '' : 'none'; U.forEach(function (u) { u.tut(elle); }); tut.forEach(function (t, i) { t.style.display = elle || i < 2 ? '' : 'none'; t.style.pointerEvents = elle ? '' : 'none'; ver(t.childNodes[1], { stroke: elle ? R.tut : R.ink }); }); kirli = true; }
    A.karisimGoster = function () { yer([-.55, -.3], [.55, -.3], [0, .55]); };
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 350], [480, 400]); Q = V.dik ? { x0: 3, y0: 3, x1: 477, y1: 236, x: 240, y: 102, r: 68 } : { x0: 330, y0: 3, x1: 1237, y1: 347, x: 784, y: 152, r: 106 }; A.kutu(svg, Q.x0, Q.y0, Q.x1 - Q.x0, Q.y1 - Q.y0, 14, 'none', 5);
        U = [0, 1, 2].map(function (i) { return sutun(svg, i, { x: V.dik ? 74 : 64 + i * 96, y: V.dik ? 268 + i * 52 : 278, boy: V.dik ? 370 : 236, yatay: V.dik, w: V.dik ? 22 : 30, r: V.dik ? 18 : 22, koy: function (k) { hg[i] = k; } }); });
        /* ışığın her yerinden tutulur: üst üste geldikleri yerde ortası en yakın olan gelir. Perdenin dışına taşan bölümü tutulmaz, sütunları örtmesin */
        el('rect', { x: Q.x0, y: Q.y0, width: Q.x1 - Q.x0, height: Q.y1 - Q.y0 }, el('clipPath', { id: 'karisimPerde' }, svg)); leke = el('g', { 'clip-path': 'url(#karisimPerde)' }, svg); [0, 1, 2].forEach(function () { el('circle', { r: Q.r, fill: 'transparent' }, leke); }); var kim = 0, fark = [0, 0];
        A.tut(svg, leke, { ad: 'Işıklar', al: function (x, y) { var en = 1e9; P.forEach(function (p, i) { var u = Math.hypot(p[0] - x, p[1] - y); if (guc[i] > .02 && u < en) { en = u; kim = i; } }); fark = [P[kim][0] - x, P[kim][1] - y]; }, cek: function (x, y) { H[kim] = sinirla(kim, x + fark[0], y + fark[1]); }, tus: function () {} }); ver(leke, { tabindex: -1, 'aria-hidden': 'true' });
        tut = [0, 1, 2].map(function (i) { var g = el('g', {}, svg), r = V.dik ? 19 : 24, d; dikTus(g, function (n) { H[i] = sinirla(i, H[i][0], H[i][1] + n * 20); }); el('circle', { r: r + 9, fill: 'transparent' }, g); el('circle', { r: r, fill: LAMBA[i], stroke: R.ink, 'stroke-width': 5 }, g); A.yazi(g, 0, r * .48, HARF[i], { b: V.dik ? 26 : 32, k: 700 });
          return A.tut(svg, g, { ad: ADI[i] + ' ışık', al: function (x, y) { d = x || y ? [H[i][0] - x, H[i][1] - y] : null; }, cek: function (x, y) { if (!d) d = [0, 0]; H[i] = sinirla(i, x + d[0], y + d[1]); }, tus: function (n) { H[i] = sinirla(i, H[i][0] + n * 20, H[i][1]); } }); });
        basla(A.k); P = H.map(function (p) { return p.slice(); }); guc = hg.slice(); B.kur(V); gorun(); ciz();
      },
      git: function (k, canli) {
        var e = k > 1; if (!canli || k < 2 || !elle) { if (!(k === 3 && elle)) { basla(k); if (e) hg = [1, 1, 1]; } } if (e !== elle) { elle = e; gorun(); } if (!canli) { P = H.map(function (p) { return p.slice(); }); guc = hg.slice(); } kirli = true;
      },
      kare: function (dt) { var o = B.olc(), sn = elle ? .05 : .55; if (P.every(function (p, i) { return ayni(p, H[i]); }) && ayni(guc, hg) && !o && !kirli) return; kirli = false; P.forEach(function (p, i) { yakV(p, H[i], dt, sn); if (Math.hypot(p[0] - H[i][0], p[1] - H[i][1]) < .05) P[i] = H[i].slice(); }); yakV(guc, hg, dt, .12); ciz(); }
    };
  });

  /* ---- 5. Yüzeyler seçer: giden üç ışıktan hangisi geri döner? Lambalar ve boyalar elle değişir.
     Yüzey bir masa gibi yatık durur, her ışığın kendi şeridi vardır (arkada kırmızı, önde mavi): Giden ve dönen oklar hiç kesişmez, dönen ışık değdiği yerden çıkar. Dönen ok ya hiç yoktur ya da göze kadar gider ---- */
  A.sahne('yuzey', function (kok) {
    var svg = resim(kok), V, L = [], ac = [1, 1, 1], acik = [1, 1, 1], lamba = [], elle = false, gitti = false, kirli = true, ESIK = .2;
    function yuzey(n) {
      var q = { b: n ? 0 : 1, n: n }, Z = V.dik ? { x: 5, y: n * 178 + 4, w: 470, h: 160, o: .62, ara: 25, y0: 89, r: 13, b: 20, w1: 7.5, lx: 50, ly: 58, gx: 56, gy: 46, R: 42 } : { x: n * 632 + 4, y: 4, w: 600, h: 262, o: 1, ara: 41, y0: 145, r: 20, b: 28, w1: 12, lx: 80, ly: 92, gx: 88, gy: 66, R: 71 };
      el('rect', { x: Z.x, y: Z.y, width: Z.w, height: Z.h, rx: 14, fill: KOYU, stroke: R.ink, 'stroke-width': 5 }, svg); var cx = Z.x + Z.w / 2, y0 = Z.y + Z.y0, a = Z.ara, ust = y0 - a * .62, alt = y0 + a * 2.42, w0 = 112 * Z.o + (V.dik ? 6 : 0), w1 = 152 * Z.o + (V.dik ? 8 : 0), k = 11 * Z.o;
      q.levha = el('g', { stroke: '#5A6B8C', 'stroke-width': V.dik ? 3 : 4, 'stroke-linejoin': 'round' }, svg); el('path', { d: 'M' + (cx - w1) + ' ' + alt + 'v' + k + 'H' + (cx + w1) + 'v' + -k + 'Z' }, q.levha); el('path', { d: 'M' + (cx - w0) + ' ' + ust + 'H' + (cx + w0) + 'L' + (cx + w1) + ' ' + alt + 'H' + (cx - w1) + 'Z' }, q.levha);
      var gx = Z.x + Z.w - Z.gx, gy = Z.y + Z.gy, ex = Z.x + Z.lx, ey = Z.y + Z.ly, t = 25 * PI / 180, ac1 = Z.ara * 1.08; q.isin = [0, 1, 2].map(function (i) { var o = [A.ok(svg, LAMBA[i], Z.w1), A.ok(svg, LAMBA[i], Z.w1)]; ver(o[0].g, { 'class': 'gidis' }); ver(o[1].g, { 'class': 'donus' }); return o; });
      /* lamba: üç ampulü olan bir kutu, ampuller arkadan öne şeritlerin sırasıyla */
      var kutu = el('g', { transform: 'translate(' + ex + ' ' + ey + ') rotate(25)' }, svg), r = Z.r; A.kutu(kutu, -r - 9 - 20 * Z.o, -ac1 * .55, 24 * Z.o, ac1 * 1.1, 6 * Z.o, '#5A6B8C', 5 * Z.o + 1); A.kutu(kutu, -r - 9 * Z.o - 2, -ac1 - r - 9 * Z.o, 2 * r + 18 * Z.o + 4, 2 * (ac1 + r + 9 * Z.o), 14 * Z.o, '#AEBBD6', 5 * Z.o + 1);
      q.ampul = [0, 1, 2].map(function (i) { var x = ex - Math.sin(t) * (i - 1) * ac1, y = ey + Math.cos(t) * (i - 1) * ac1; return { x: x, y: y, c: el('circle', { cx: x, cy: y, r: r, stroke: R.ink, 'stroke-width': 5 * Z.o + 1 }, svg), m: A.yazi(svg, x, y + Z.b * .36, HARF[i], { b: Z.b, k: 700 }) }; });
      var goz = el('g', { 'class': 'goz', transform: 'translate(' + gx + ' ' + gy + ') scale(' + Z.o * 1.15 + ')' }, svg); A.sekil(goz, 'M-50 0Q0-52 50 0Q0 52-50 0Z', '#fff', 5); el('circle', { cx: -5, cy: 4, r: 21, fill: '#8A6A4A', stroke: R.ink, 'stroke-width': 4 }, goz); el('circle', { cx: -7, cy: 6, r: 9, fill: R.ink }, goz);
      q.yol = [0, 1, 2].map(function (i) { var A0 = q.ampul[i], y = y0 + i * a, dx = cx - A0.x, dy = y - A0.y, u = (r + 5 * Z.o + 2) / Math.hypot(dx, dy), v = [180, 148, 113][i] * PI / 180; return { a: [A0.x + dx * u, A0.y + dy * u], b: [cx - 7 * Z.o, y - 4 * Z.o], c: [cx + 11 * Z.o, y - 6 * Z.o], d: [gx + Math.cos(v) * Z.R, gy + Math.sin(v) * Z.R] }; });
      q.git = [0, 0, 0]; q.don = [0, 0, 0]; q.gw = [1, 1, 1]; q.dw = [1, 1, 1];       // okun boyu (0..1) ve görünürlüğü: Işık giderken uzar, sönerken yerinde kaybolur
      q.v = BL[q.b].slice(); q.d = A.dugme(svg, cx, V.dik ? Z.y + 24 : Z.y + Z.h + 40, BOYA[q.b][0], function () { q.b = (q.b + 1) % BOYA.length; q.d.yaz(BOYA[q.b][0]); }, { b: V.dik ? 22 : 30, w: V.dik ? 120 : 190 }); return q;
    }
    function ciz() {
      L.forEach(function (q) {
        ver(q.levha, { fill: isikta(q.v, ac) }); q.ampul.forEach(function (p, i) { ver(p.c, { fill: karis('#4B5670', LAMBA[i], ac[i]) }); ver(p.m, { fill: ac[i] < .3 ? '#fff' : R.ink }); });
        q.isin.forEach(function (o, i) { var y = q.yol[i]; [[o[0], y.a, y.b, q.git[i], q.gw[i]], [o[1], y.c, y.d, q.don[i], q.dw[i]]].forEach(function (p) { var k = A.yumusak(p[3]); p[0].g.style.opacity = p[4]; p[0].ciz(p[1][0], p[1][1], (p[2][0] - p[1][0]) * k, (p[2][1] - p[1][1]) * k); }); });
      });
      lamba.forEach(function (l, i) { l.guc(ac[i]); });
    }
    /* bir okun hâli: hedef varsa uzar, yoksa solup başa döner. Dönen ışık, giden yüzeye varınca yola çıkar */
    function okYuru(K, W, i, var_, dt) { var k = K[i], w = W[i]; if (var_) { if (w < .5 && k < 1) K[i] = 0; W[i] = yuru(w, 1, dt / .12); K[i] = Math.min(1, K[i] + dt / (elle ? .4 : 1)); } else { W[i] = yuru(w, 0, dt / .16); if (!W[i]) K[i] = 0; } return k !== K[i] || w !== W[i]; }
    function adim(dt) {
      var n = 0; if (!ayni(ac, acik)) { yakV(ac, acik, dt, .1); n++; }
      L.forEach(function (q) { if (!ayni(q.v, BL[q.b])) { yakV(q.v, BL[q.b], dt, .1); n++; } for (var i = 0; i < 3; i++) { var g = gitti && acik[i]; if (okYuru(q.git, q.gw, i, g, dt)) n++; if (okYuru(q.don, q.dw, i, g && q.git[i] === 1 && BL[q.b][i] > ESIK, dt)) n++; } }); return n;
    }
    function sifir() { ac = [1, 1, 1]; acik = [1, 1, 1]; L.forEach(function (q, n) { q.b = n ? 0 : 1; q.v = BL[q.b].slice(); q.d.yaz(BOYA[q.b][0]); q.git = [0, 0, 0]; q.don = [0, 0, 0]; }); }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 350], [480, 430]); L = [yuzey(0), yuzey(1)]; lamba = [0, 1, 2].map(function (i) {
          var g = el('g', { role: 'button', tabindex: 0, 'aria-label': ADI[i] + ' ışığı aç ya da kapat', transform: 'translate(' + (V.dik ? 240 + (i - 1) * 84 : 620 + (i - 1) * 88) + ' ' + (V.dik ? 392 : 310) + ')' }, svg), r = V.dik ? 24 : 29, c; g.style.cursor = 'pointer'; el('circle', { r: r + 9, fill: 'transparent' }, g); c = el('circle', { r: r, stroke: R.tut, 'stroke-width': 6 }, g); var m = A.yazi(g, 0, r * .42, HARF[i], { b: V.dik ? 28 : 34, k: 700 });
          function bas(e) { e.preventDefault(); acik[i] = acik[i] ? 0 : 1; } g.addEventListener('click', bas); g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.stopPropagation(); bas(e); } }); return { g: g, guc: function (k) { ver(c, { fill: karis('#4B5670', LAMBA[i], k) }); ver(m, { fill: k < .3 ? '#fff' : R.ink }); } };
        }); kirli = true;
      },
      git: function (k, canli) {
        elle = k > 1; gitti = k > 0; if (!canli || k < 2) sifir(); if (!canli) for (var n = 0; n < 200; n++) adim(.05); kirli = true;
        L.forEach(function (q) { q.d.g.style.display = elle ? '' : 'none'; }); lamba.forEach(function (l) { l.g.style.display = elle ? '' : 'none'; }); ciz();
      },
      kare: function (dt) { if (adim(dt) || kirli) { kirli = false; ciz(); } }
    };
  });

  /* ================= prizma: her renk ayrı kırılır (Snell), göz duyarlığıyla (CIE 1931) toplanır, hepsi üst üste gelince beyaz eder. Renklerin açılması büyütülmüştür ================= */
  var TAYF = null, NR = 80;
  function tayf() {
    if (TAYF) return TAYF; TAYF = { l: [], n: [], c: [[], [], []] }; var b = function (x, m, s1, s2) { var t = (x - m) / (x < m ? s1 : s2); return Math.exp(-.5 * t * t); };
    for (var i = 0; i < NR; i++) {                                  // dalga boyları perdede eşit aralıklı seçilir (şerit şerit görünmesin); e içindeki son çarpan bunun payını düzeltir
      var l = 1 / (1 / 410 + i / (NR - 1) * (1 / 692 - 1 / 410)), X = 1.056 * b(l, 599.8, 37.9, 31) + .362 * b(l, 442, 16, 26.7) - .065 * b(l, 501.1, 20.4, 26.2), Y = .821 * b(l, 568.8, 46.9, 40.5) + .286 * b(l, 530.9, 16.3, 31.1), Z = 1.217 * b(l, 437, 11.8, 36) + .681 * b(l, 459, 26, 13.8), c = [3.2406 * X - 1.5372 * Y - .4986 * Z, -.9689 * X + 1.8758 * Y + .0415 * Z, .0557 * X - .204 * Y + 1.057 * Z].map(function (v) { return Math.max(0, v); });
      var e = Math.pow(Math.max(c[0], c[1], c[2], .02), -.55) * A.yumusak((l - 410) / 32) * A.yumusak((692 - l) / 25) * Math.pow(l / 550, 2); TAYF.l.push(l); TAYF.n.push(1.169 + 192 / l); for (var k = 0; k < 3; k++) TAYF.c[k].push(c[k] * e);
    }
    return TAYF;
  }
  /* bir ışının üçgenden geçişi: [başlangıç, giriş, çıkış, perde] */
  function izle(p, d, n, T, xw) {
    var P = [p], ic = false;
    for (var tur = 0; tur < 2; tur++) {
      var en = 1e9, N = null; for (var i = 0; i < 3; i++) { var a = T[i], b = T[(i + 1) % 3], ex = b[0] - a[0], ey = b[1] - a[1], L = Math.hypot(ex, ey), nx = ey / L, ny = -ex / L, c = d[0] * nx + d[1] * ny; if (ic ? c <= 1e-9 : c >= -1e-9) continue; var t = ((a[0] - p[0]) * nx + (a[1] - p[1]) * ny) / c, u = ((p[0] + d[0] * t - a[0]) * ex + (p[1] + d[1] * t - a[1]) * ey) / (L * L); if (t < 1e-6 || t >= en || u < 0 || u > 1) continue; en = t; N = [nx, ny]; }
      if (!N) return null; p = [p[0] + d[0] * en, p[1] + d[1] * en]; P.push(p); var y = ic ? -1 : 1, Nx = N[0] * y, Ny = N[1] * y, ci = -(d[0] * Nx + d[1] * Ny), r = ic ? n : 1 / n, q = 1 - r * r * (1 - ci * ci); if (q < 0) return null; q = r * ci - Math.sqrt(q); d = [r * d[0] + q * Nx, r * d[1] + q * Ny]; ic = !ic;
    }
    P.push([xw, p[1] + d[1] * (xw - p[0]) / d[0]]); return P;
  }
  /* o: { x0, y0, a: açı, en: demetin eni, T: üçgen, xw: perdenin yeri, h: yükseklik, ac: renklerin açılması kaç kat büyütülsün, secim(dalga boyu): pay }, b: birimin pikseli.
     Dönen: { cv: ışık resmi, isik(y, n): perdeye o yükseklikte düşen ışık [3]; n verilirse o ışığın YANSITAN[n] boyalı yüzeyden dönen bölümü }. Yansıma her dalga boyunda ayrı hesaplanır: Gökkuşağının sarısı tek renktir, içinde kırmızı yoktur, elma orada kararır */
  function basamak(l, m, s) { return 1 / (1 + Math.exp((m - l) / s)); }
  var YANSITAN = [[ELMA, function (l) { return .02 + .8 * basamak(l, 622, 6); }], [YAPRAK, function (l) { return .03 + .34 * basamak(l, 508, 8) * basamak(-l, -566, 8); }], ['#9A6A3A', function (l) { return .04 + .28 * basamak(l, 575, 25); }]], YRENK = YANSITAN.map(function (q) { return lin(q[0]).join(); });
  function Demet(o, b) {
    var F = tayf(), W = Math.round((o.xw - o.x0) * b), H = Math.round(o.h * b), sat = (H + 3) * 3, YE = YANSITAN.map(function () { return new Float32Array(sat); }), D = new Float32Array(W * sat), C0 = new Int32Array(W).fill(H), C1 = new Int32Array(W).fill(-1), M = 4, i, j, k, d0 = [Math.cos(o.a), Math.sin(o.a)], ac = o.ac || 1, top = [0, 0, 0], pay = F.l.map(function (l) { return o.secim ? o.secim(l) : 1; }), PARLA = 2.6;
    for (k = 0; k < 3; k++) for (i = 0; i < NR; i++) top[k] += F.c[k][i] * pay[i]; if (o.secim) top[1] = top[2] = top[0] * 1.02;
    for (i = 0; i < NR; i++) {
      if (pay[i] < .001) continue; var Y = []; for (j = 0; j <= M; j++) { var s = o.en * (j / M - .5); Y.push(izle([o.x0 - d0[1] * s, o.y0 + d0[0] * s], d0, 1.36 + (F.n[i] - 1.446) * ac, o.T, o.xw)); }
      for (j = 0; j < M; j++) if (Y[j] && Y[j + 1]) kosu(Y[j], Y[j + 1], [0, 1, 2].map(function (k) { return F.c[k][i] * pay[i] / top[k] * PARLA / 2; }), YANSITAN.map(function (q) { return q[1](F.l[i]); }));
    }
    function yay(D, p, f, c, m) { for (var k = 0; k < 3; k++, p++) { D[p] += c[k] * m * (1 - f); D[p + 3] += c[k] * m; D[p + 6] += c[k] * m * f; } }
    function kosu(U, L, c, pay) {
      var ku = 0, kl = 0; for (var X = 0; X < W; X++) {
        var x = o.x0 + (X + .5) / b; if (x < Math.max(U[0][0], L[0][0])) continue; while (ku < 2 && U[ku + 1][0] < x) ku++; while (kl < 2 && L[kl + 1][0] < x) kl++;
        var A1 = U[ku], B1 = U[ku + 1], E = L[kl], F1 = L[kl + 1], y1 = (A1[1] + (B1[1] - A1[1]) * (x - A1[0]) / ((B1[0] - A1[0]) || 1e-9)) * b, y2 = (E[1] + (F1[1] - E[1]) * (x - E[0]) / ((F1[0] - E[0]) || 1e-9)) * b; if (y2 < y1) { var t = y1; y1 = y2; y2 = t; }
        if (y2 - y1 < 1.6) { var m = (y1 + y2) / 2; y1 = m - .8; y2 = m + .8; } if (y2 <= 0 || y1 >= H) continue; y1 = Math.max(0, y1 - .5); y2 = Math.min(H, y2 - .5);
        var ia = y1 | 0, f = y1 - ia, p = X * sat + ia * 3, k; if (ia < C0[X]) C0[X] = ia; yay(D, p, f, c, 1); if (X === W - 1) pay.forEach(function (m, n) { yay(YE[n], ia * 3, f, c, m); }); ia = y2 | 0; f = y2 - ia; p = X * sat + ia * 3; if (ia + 2 > C1[X]) C1[X] = ia + 2; yay(D, p, f, c, -1); if (X === W - 1) pay.forEach(function (m, n) { yay(YE[n], ia * 3, f, c, -m); });
      }
    }
    var cv = document.createElement('canvas'), g, I, V, son = new Float32Array(H * 3); cv.width = W; cv.height = H; g = cv.getContext('2d'); I = g.createImageData(W, H); V = I.data; var LT = new Uint8Array(1025); for (i = 0; i <= 1024; i++) LT[i] = g8(i / 1024);
    for (var X = 0; X < W; X++) { var r = [0, 0, 0], y1 = Math.min(H - 1, C1[X] + 1), p = X * sat + C0[X] * 3; for (var y = C0[X]; y <= y1; y++) { var q = (y * W + X) * 4; for (k = 0; k < 3; k++) { r[k] += D[p++]; var v = r[k] > 0 ? 1 - Math.exp(-r[k]) : 0; V[q + k] = LT[(v * 1024) | 0]; if (X === W - 1) son[y * 3 + k] = v; } V[q + 3] = 255; } }
    YE.forEach(function (Y) { var r = [0, 0, 0]; for (var i = 0; i < H * 3; i++) { r[i % 3] += Y[i]; Y[i] = r[i % 3] > 0 ? 1 - Math.exp(-r[i % 3]) : 0; } });
    g.putImageData(I, 0, 0); return { cv: cv, W: W, H: H, isik: function (y, n) { var i = A.sinir(Math.round(y * b), 0, H - 1) * 3, S = n === undefined ? son : YE[n]; return [S[i], S[i + 1], S[i + 2]]; } };
  }
  function koseli(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  /* bir prizma düzeneği: karanlık kutu, el feneri, prizma, perde. Z: { x, y, w, h: kutu, u: ölçek, fx, fy: fener, px, py: prizmanın ortası, a: kenarı, xw: perde, pw: perdenin eni, secim } */
  var EGIM = -20.8 * PI / 180;
  function Prizma(svg, Z) {
    var h = Z.a / Math.sqrt(3), T = [[Z.px, Z.py - h], [Z.px + Z.a / 2, Z.py + h / 2], [Z.px - Z.a / 2, Z.py + h / 2]], S = { Z: Z }, demet = null, d = Math.cos(EGIM), e = Math.sin(EGIM), L = (Z.px - Z.a / 4 - Z.fx) / d, fy = Z.py - Z.a * .02 - L * e, u = Z.u;       // fener, ışığı prizmanın sol yüzünün ortasına yollar
    A.kutu(svg, Z.x, Z.y, Z.w, Z.h, 14, 'none', 5); el('path', { d: 'M' + T.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('L') + 'Z', fill: '#BFD6FF', 'fill-opacity': .2, stroke: '#D9E6FF', 'stroke-width': 6 * u + 1, 'stroke-linejoin': 'round' }, svg);
    var f = el('g', { transform: 'translate(' + Z.fx + ' ' + fy.toFixed(1) + ') rotate(-20.8) scale(' + u + ')' }, svg); A.kutu(f, -110, -21, 80, 42, 10, '#7C8CB0', 6); A.sekil(f, 'M-34-21L-6-34H2V34H-6L-34 21Z', '#AEBBD6', 6); S.cam = el('rect', { x: -5, y: -27, width: 9, height: 54, rx: 3, fill: '#3A4566' }, f); A.kutu(svg, Z.xw, Z.y + 14 * u, Z.pw, Z.h - 28 * u, 6, 'none', 5);
    /* k: ışığın ön ucu, 0 kapalı, 1 perdeye vardı */
    S.ciz = function (g, b, k) {
      if (!demet || demet.b !== b) { var bd = Math.min(b, 1.3); demet = Demet({ x0: Z.fx, y0: fy - Z.y, a: EGIM, en: 17 * u, T: T.map(function (p) { return [p[0], p[1] - Z.y]; }), xw: Z.xw, h: Z.h, ac: Z.ac, secim: Z.secim }, bd); demet.b = b; var c = document.createElement('canvas'), i, I; c.width = 1; c.height = demet.H; I = c.getContext('2d').createImageData(1, demet.H); for (i = 0; i < demet.H; i++) { var v = demet.isik(i / bd); I.data.set([0, 1, 2].map(function (n) { return g8(.92 * v[n] + KARA[n]); }).concat(255), i * 4); } c.getContext('2d').putImageData(I, 0, 0); demet.serit = c; }
      g.setTransform(b, 0, 0, b, 0, 0); g.globalCompositeOperation = 'source-over'; koseli(g, Z.x, Z.y, Z.w, Z.h, 14); g.fillStyle = KOYU; g.fill(); var ky = Z.y + 14 * u, kh = Z.h - 28 * u, p = A.sinir((k - .9) / .1, 0, 1); koseli(g, Z.xw, ky, Z.pw, kh, 6); g.fillStyle = isikta([.92, .92, .92], [0, 0, 0]); g.fill();
      if (k > 0) { g.save(); g.beginPath(); g.rect(Z.fx, Z.y, (Z.xw - Z.fx) * Math.min(1, k / .9), Z.h); g.clip(); koseli(g, Z.x, Z.y, Z.w, Z.h, 14); g.clip(); g.globalCompositeOperation = 'lighter'; g.drawImage(demet.cv, Z.fx, Z.y, Z.xw - Z.fx, Z.h); g.restore(); } if (p > 0) { g.save(); koseli(g, Z.xw, ky, Z.pw, kh, 6); g.clip(); g.globalAlpha = p; g.drawImage(demet.serit, Z.xw, Z.y, Z.pw, Z.h); g.restore(); }
      ver(S.cam, { fill: k > 0 ? (Z.secim ? '#FF4545' : '#FFFFFF') : '#3A4566' });
    };
    S.isik = function (y, n) { return demet ? demet.isik(y - Z.y, n) : [0, 0, 0]; }; return S;
  }

  /* ---- 6. Beyaz ışık renklere ayrılır; elma renklerin içinde gezdirilir ---- */
  A.sahne('prizma', function (kok) {
    var svg = resim(kok), B = Alt(kok), V, P, k = 0, y = 0, hy = 0, var_ = 0, tut, oto = null, surer = null, kirli = true, Q, ELP = coz(elmaS(1)), acik = false;
    function ciz() {
      P.ciz(B.g, B.b, k); tut.style.display = var_ > .02 ? '' : 'none'; tut.style.opacity = var_; if (var_ <= .02) return; var g = B.g, b = B.b, o = Q.o, ust = y - 112 * o;
      /* her satırın rengi, o satıra düşen ışıktan elmanın geri yolladığıdır; dış çizgi karanlıkta hafifçe seçilir */
      function boya(f) { var h = g.createLinearGradient(0, -112, 0, 6), n = f === 'cizgi' ? undefined : YRENK.indexOf(f.join()), i, v; for (i = 0; i <= 30; i++) { v = P.isik(ust + i / 30 * 118 * o, n); h.addColorStop(i / 30, n === undefined ? karis('#6C7894', R.ink, A.sinir(Math.max(v[0], v[1], v[2]) * 2, 0, 1)) : isikta([1, 1, 1], v)); } return h; }
      g.globalAlpha = var_; bas(g, ELP, Q.x * b, y * b, o * b, boya); g.globalAlpha = 1; ver(tut, { transform: 'translate(' + Q.x + ' ' + y.toFixed(1) + ')' });
    }
    /* elma karanlıkta bekler, tutulduğu belli olsun diye bir kez hafifçe kıpırdar; renklerin içine çocuk indirir */
    function kipirda() { if (A.az) return; oto = A.sonra(.9, function () { oto = A.yuru(1.1, function (q) { hy = Q.y0 + 16 * Q.o * Math.sin(PI * q); }, function () { oto = null; }); }); }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 430], [480, 290]); P = Prizma(svg, V.dik ? { x: 3, y: 3, w: 474, h: 284, u: .55, fx: 66, px: 152, py: 86, a: 120, xw: 344, pw: 122, ac: 1.8 } : { x: 3, y: 3, w: 1234, h: 424, u: 1, fx: 150, px: 468, py: 152, a: 236, xw: 930, pw: 270, ac: 1.6 });
        Q = V.dik ? { x: 384, o: .46, y0: 94, y1: 254, orta: 132 } : { x: 1040, o: .7, y0: 166, y1: 400, orta: 230 }; tut = el('g', {}, svg); el('rect', { x: -60 * Q.o, y: -116 * Q.o, width: 124 * Q.o + (V.dik ? 60 : 90), height: 124 * Q.o, fill: 'transparent' }, tut); var t = el('g', { transform: 'translate(' + (V.dik ? 52 : 88) + ' ' + -48 * Q.o + ')' }, tut); el('circle', { r: V.dik ? 16 : 20, fill: R.tut, stroke: R.ink, 'stroke-width': 4 }, t); A.cizgi(t, 'M0-9V9M-5-4 0-9 5-4M-5 4 0 9 5 4', 3);
        var d = 0; A.tut(svg, tut, { ad: 'Elma', al: function (x, yy) { if (oto) { A.birak(oto); oto = null; } d = yy ? hy - yy : 0; }, cek: function (x, yy) { hy = A.sinir(yy + d, Q.y0 - 40 * Q.o, Q.y1 + 6); }, tus: function (n) { hy = A.sinir(hy - n * 12, Q.y0 - 40 * Q.o, Q.y1 + 6); } }); hy = y = Q.y0; B.kur(V); ciz();
      },
      git: function (n, canli) { acik = n > 1; if (oto && (n < 2 || !canli)) { A.birak(oto); oto = null; } if (surer && (n < 2 || !canli)) { A.birak(surer); surer = null; } if (n === 0) k = 0; else if (n === 1 && canli) surer = A.yuru(1.8, function (q) { k = q; kirli = true; }, function () { surer = null; }); else if (!surer) k = 1; if (n === 2 && canli) { y = hy = Q.y0; kipirda(); } else if (n > 1 && !canli) y = hy = Q.orta; if (!canli) var_ = acik ? 1 : 0; kirli = true; if (!canli) ciz(); },
      kare: function (dt) { var o = B.olc(), h = acik ? 1 : 0; if (!o && !kirli && y === hy && var_ === h) return; kirli = false; y = yaklas(y, hy, dt, .05); if (Math.abs(y - hy) < .05) y = hy; var_ = yaklas(var_, h, dt, .15); ciz(); }
    };
  });

  /* ---- 7. Aynı prizma, biri beyaz öteki yalnız kırmızı ışık ---- */
  A.sahne('tekrenk', function (kok) {
    var svg = resim(kok), B = Alt(kok), V, L, k = 0, surer = null, kirli = true; function kz(l) { return Math.exp(-Math.pow((l - 640) / 9, 2)); }
    function ciz() { L.forEach(function (p) { p.ciz(B.g, B.b, k); }); }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 400], [480, 420]); L = [0, 1].map(function (n) { var x = V.dik ? 3 : 3 + n * 626, y = V.dik ? 3 + n * 212 : 30, w = V.dik ? 474 : 608, h = V.dik ? 200 : 330; return Prizma(svg, { x: x, y: y, w: w, h: h, u: V.dik ? .5 : .6, fx: x + (V.dik ? 62 : 92), px: x + (V.dik ? 190 : 262), py: y + (V.dik ? 72 : 118), a: V.dik ? 112 : 150, xw: x + (V.dik ? 380 : 508), pw: V.dik ? 76 : 80, ac: V.dik ? 1.7 : 1.5, secim: n ? kz : null }); });
        L.forEach(function (p, n) { A.yazi(svg, p.Z.x + 20, p.Z.y + (V.dik ? 32 : 44), n ? 'Kırmızı ışık' : 'Beyaz ışık', { yer: 'start', b: V.dik ? 22 : 30, k: 700, renk: '#fff' }); }); B.kur(V); ciz();
      },
      git: function (n, canli) {                                       // ışık yoldayken Devam'a basılırsa yolunu tamamlar, söz ondan sonra açılır
        if (surer && (n < 2 || !canli)) { A.birak(surer); surer = null; } if (!n) k = 0; else if (n === 1 && canli) surer = A.yuru(1.8, function (q) { k = q; kirli = true; }, function () { surer = null; if (A.k === 2) A.goster(); }); else if (surer) A.beklet(); else k = 1; kirli = true; if (!canli) ciz();
      }, kare: function () { if (B.olc() || kirli) { kirli = false; ciz(); } }
    };
  });

  /* ---- 8 ve 10. Kendi sahneni aydınlat: üç lambanın gücü ve yeri, perdenin, tişörtün, şapkanın boyası, oyuncunun yeri ve perdeden uzaklığı, öne konan şey. Sahne her ekranda 10 metredir ---- */
  var EN = 10, UZAK = 3.2, ARA = .7, SOL = .6, SAG = 9.4, ON = [null, coz(KEDI, [-23, -80, 43, 4]), coz(CICEK, [-31, -90, 31, 4]), coz(elmaS(.62), [-37, -75, 37, 4])], OYP = coz(OYUNCU, [-41, -141, 47, 4]);
  A.deneme({
    ad: 'Üç lambayla aydınlatılan sahne', bas: null,
    sorular: ['Kendi sahneni aydınlat. Kurcala, bak ne oluyor.', 'Perde sarı görünsün. Kaç yol bulursun?', 'Şapka ile tişört aynı renk görünsün. Olur mu?', 'Tişört siyah görünsün. Nasıl yaparsın?', 'Arkadaşına kur: Tişörtün boyası ne renk?'],
    kur: { g: [10, 10, 10], x: [2.4, 5.8, 8], ox: 4.8, od: 1, perde: 0, tisort: 1, sapka: 2, on: 0, cx: 7, cd: 1.8 },
    kod: [['g', 0, 10, 1, 3], ['x', SOL, SAG, .1, 3], ['ox', .8, 9.2, .1], ['od', .2, 1.3, .1], ['perde', 0, 6, 1], ['tisort', 0, 6, 1], ['sapka', 0, 6, 1], ['on', 0, 3, 1], ['cx', .8, 9.2, .1], ['cd', 1.6, 2.3, .1]],
    ayar: [{ ad: 'Perde', k: 'perde', sec: BOYA.map(function (b) { return b[0]; }) }, { ad: 'Önde', k: 'on', sec: ['boş', 'kedi', 'çiçek', 'elma'] }],
    kipirda: function (T) { return function (k) { T.sahne.sal = -k * .9; T.sahne.ciz(); }; },          // yalnız görünen yer kıpırdar, ayar değişmez
    sahne: function (T, o) {
      var D = T.D, S = T.sahne = { sal: 0 }, G, svg, cv = document.createElement('canvas'), g = cv.getContext('2d'), b = 1, V = null, kirli = true, lam, sut, tut = {}, ev = null, son = null; T.svg.parentNode.insertBefore(cv, T.svg);
      /* tişört ve şapka düğmelerinde renk adı yazmaz: Hangi boya olduğunu ışık göstersin */
      [['tisort', 'Tişörtü değiştir'], ['sapka', 'Şapkayı değiştir']].forEach(function (q) { var d = document.createElement('button'), a = $('.ayar', T.svg.parentNode.parentNode); d.type = 'button'; d.textContent = q[1]; a.insertBefore(d, a.lastChild); d.onclick = function () { boyaDegis(q[0]); }; });
      function boyaDegis(k) { T.kipBitir(); T.koy(k, (D[k] + 1) % BOYA.length); T.degisti(k); }
      function X(m) { return G.x0 + m * G.s; } function M(x) { return (x - G.x0) / G.s; }
      function hal() { return { g: D.g.map(function (v) { return v / 10; }), x: D.x.slice(), ox: A.sinir(D.ox + S.sal, .8, 9.2), od: D.od, cx: D.cx, cd: D.cd, perde: BL[D.perde].slice(), tisort: BL[D.tisort].slice(), sapka: BL[D.sapka].slice(), on: D.on, bu: D.on ? 1 : 0 }; }
      S.denetle = function (Y) { return Y.x.every(function (a, i) { return Y.x.every(function (c, j) { return i === j || Math.abs(a - c) > ARA - .01; }); }); };
      /* lambalar iç içe giremez: Sürüklenen lambanın altında kalan, en yakın boş yere çekilir; kilitli lamba yerinde durur. ev: sürükleme başlarkenki yerler */
      function lambaKoy(i, x) {
        var yer = {}, sira = [0, 1, 2].filter(function (j) { return j !== i && T.kilitli('x' + j); }).concat(i, [0, 1, 2].filter(function (j) { return j !== i && !T.kilitli('x' + j); }));
        sira.forEach(function (j) { var h = j === i ? A.sinir(x, SOL, SAG) : ev[j], aday = [h], en = 1e9, iyi = h; for (var n in yer) aday.push(yer[n] - ARA, yer[n] + ARA); aday.forEach(function (a) { a = Math.round(a * 10) / 10; if (a < SOL - .01 || a > SAG + .01) return; for (var n in yer) if (Math.abs(a - yer[n]) < ARA - .01) return; if (Math.abs(a - h) < en) { en = Math.abs(a - h); iyi = a; } }); yer[j] = iyi; });
        for (var j in yer) T.koy('x', yer[j], +j); T.degisti('x');
      }
      S.boy = function (gg, s) {
        G = gg; svg = s; var r = G.r, pay = A.dene ? 14 : 3.2 * Math.min(innerWidth * .01, innerHeight * .0186), sw = Math.max(50, r * 2.7), i; G.rl = Math.min(r, 22); G.lm = G.rl * 2.25 + 4; G.yer = A.sinir(G.h * .27, 46, 120); G.mas = 3 * sw;
        var sol = pay + G.mas + (G.ince ? 14 : 26), en = G.en - sol - pay - 4; G.s = Math.min(en / EN, (G.h - 8 - G.yer - 14) / 2.4); G.duv = Math.min(G.h - 8 - G.yer - 14, 3.4 * G.s); var top = G.duv + G.yer + 14; G.ust = Math.max(4, (G.h - top) / 2); G.x0 = sol + (en - EN * G.s) / 2; G.y0 = G.ust + G.duv; G.k = G.yer / UZAK; G.alt = G.ust + top;
        var d = A.sinir(window.devicePixelRatio || 1, 1, 2); ver(cv, { style: 'left:' + G.x0 + 'px;top:' + G.ust + 'px;width:' + EN * G.s + 'px;height:' + top + 'px;border-radius:12px' }); cv.width = Math.round(EN * G.s * d); cv.height = Math.round(top * d); b = d; el('rect', { x: G.x0, y: G.ust, width: EN * G.s, height: top, rx: 12, fill: 'none', stroke: R.ink, 'stroke-width': G.kalin }, svg);
        /* ışık masası: üç güç sütunu */
        var by = G.alt - G.rl - 2, y2 = by - G.rl - r - 9, y1 = G.ust + r + 2; G.y1 = y1; G.y2 = y2; sut = [0, 1, 2].map(function (i) {
          var x = pay + (i + .5) * sw, kilit = T.kilitli('g' + i), w = Math.max(12, r * .8), u = {}; el('rect', { x: x - w / 2, y: y1 - w / 2, width: w, height: y2 - y1 + w, rx: w / 2, fill: '#fff', stroke: kilit ? '#8C9BB5' : R.ink, 'stroke-width': G.kalin * .8 }, svg); u.dolu = el('rect', { x: x - w / 2 + 2, width: w - 4, rx: w / 2 - 2, fill: LAMBA[i], opacity: kilit ? .55 : 1 }, svg);
          el('circle', { cx: x, cy: by, r: G.rl, fill: LAMBA[i], stroke: kilit ? '#8C9BB5' : R.ink, 'stroke-width': G.kalin * .8 }, svg); A.yazi(svg, x, by + G.rl * .46, HARF[i], { b: Math.max(14, G.rl * 1.3), k: 700 }); if (!kilit) u.tut = T.tutamak(svg, { yon: 'dikey', ad: ADI[i] + ' lambanın gücü', cek: function (x, y) { if (T.koy('g', (y2 - y) / (y2 - y1) * 10, i)) T.degisti('g'); }, tus: function (n) { T.koy('g', D.g[i] + n, i); T.degisti('g'); } });
          u.yaz = function (v) { var y = y2 - v * (y2 - y1); ver(u.dolu, { y: y - w / 2 + 2, height: y2 - y + w - 4, opacity: (kilit ? .55 : 1) * A.sinir(v * 25, 0, 1) }); if (u.tut) u.tut.yer(x, y); }; return u;
        });
        /* oyuncu ve öndeki şey: kendisi tutulur; dokununca boyası değişir */
        ['o', 'c'].forEach(function (k) {
          var h = el('g', {}, svg), p = k === 'o' ? { w: Math.max(48, 78 * oq() * G.s), h: 134 * oq() * G.s } : { w: Math.max(48, 66 * cq() * G.s), h: Math.max(40, 78 * cq() * G.s) }, d0 = [0, 0], gitti = false; el('rect', { x: -p.w / 2, y: -p.h, width: p.w, height: p.h + 8, fill: 'transparent' }, h); var ok = el('path', { d: 'M-13 0H13M-8-4-13 0-8 4M8-4 13 0 8 4M0-7V7M-4-4 0-8 4-4M-4 4 0 8 4 4', fill: 'none', stroke: '#fff', 'stroke-width': 2.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: .8, transform: 'translate(0 ' + (G.ince ? 11 : 17) + ') scale(' + (G.ince ? .8 : 1.15) + ')' }, h);
          T.tut(h, { ad: k === 'o' ? 'Oyuncu' : 'Öndeki', al: function (x, y) { gitti = true; d0 = x || y ? [D[k + 'x'] - M(x), D[k + 'd'] - (y - G.y0) / G.k] : null; }, cek: function (x, y) { if (!d0) return; var a = T.koy(k + 'x', M(x) + d0[0]), c = T.koy(k + 'd', (y - G.y0) / G.k + d0[1]); if (a || c) T.degisti(k); }, tus: function (n) { T.koy(k + 'x', D[k + 'x'] + n * .2); T.degisti(k); } }); dikTus(h, function (n) { T.kipBitir(); T.koy(k + 'd', D[k + 'd'] + n * .1); T.degisti(k); });
          h.addEventListener('pointerdown', function () { gitti = false; }); if (k === 'o') h.addEventListener('click', function (e) { if (gitti) { gitti = false; return; } var y = (G.y0 + G.k * D.od - T.nokta(e).y) / (oq() * G.s); if (y > 103) boyaDegis('sapka'); else if (y > 42 && y < 86) boyaDegis('tisort'); }); tut[k] = { g: h, ok: ok };
        });
        A.cizgi(svg, 'M' + (G.x0 + 8) + ' ' + (G.y0 + G.yer) + 'H' + (G.x0 + EN * G.s - 8), 3, '#5A6B8C');
        lam = [0, 1, 2].map(function (i) { var l = lambaCiz(svg, i, G.rl), d0 = 0; if (T.kilitli('x' + i)) ver($('.yuz', l.g), { stroke: '#8C9BB5' }); else T.tut(l.g, { ad: ADI[i] + ' lambanın yeri', al: function (x) { d0 = x ? D.x[i] - M(x) : 0; ev = D.x.slice(); lam.forEach(function (n) { if (n !== l) svg.insertBefore(n.g, l.g); }); }, cek: function (x) { lambaKoy(i, M(x) + d0); }, tus: function (n) { lambaKoy(i, D.x[i] + n * .2); } }); return l; });
      };
      function oq() { return 1.6 / 132; } function cq() { return .8 / 78; }
      S.hazir = function () { if (!V) V = hal(); kirli = true; bastir(); };
      S.ciz = function () { kirli = true; };
      function cisimler() { var L = [{ P: OYP, x: V.ox, d: V.od, q: oq(), yari: .55, im: { 1: V.tisort, 2: V.sapka } }]; if (V.on && V.bu > .01) L.push({ P: ON[V.on], x: V.cx, d: V.cd, q: cq() * A.yumusak(V.bu), yari: .45 }); return L; }
      function bastir() {
        if (!G || !G.s) return; aydinlat(g, b, { y0: G.duv, ust: 0, en: EN * G.s, alt: G.alt - G.ust, s: G.s, k: G.k, L: UZAK, hl: .12, isik: V.g, xl: V.x, duvar: V.perde, zemin: KOYU, cisim: cisimler() });
        sut.forEach(function (u, i) { u.yaz(V.g[i]); }); lam.forEach(function (l, i) { l.guc(V.g[i]); ver(l.g, { transform: 'translate(' + X(V.x[i]).toFixed(2) + ' ' + (G.y0 + G.yer + 6) + ')' }); });
        ver(tut.o.g, { transform: 'translate(' + X(V.ox).toFixed(2) + ' ' + (G.y0 + G.k * V.od).toFixed(2) + ')' }); ver(tut.c.g, { transform: 'translate(' + X(V.cx).toFixed(2) + ' ' + (G.y0 + G.k * V.cd).toFixed(2) + ')' }); tut.c.g.style.display = D.on ? '' : 'none'; tut.o.ok.style.display = D.on && Math.abs(V.ox - V.cx) < .55 ? 'none' : '';
      }
      S.kare = function (dt) {
        if (!V) return; var H = hal(), n = 0; H.on = V.on; H.bu = V.on === D.on && D.on ? 1 : 0; ['g', 'x', 'perde', 'tisort', 'sapka'].forEach(function (k) { if (!ayni(V[k], H[k])) { n++; yakV(V[k], H[k], dt, k === 'g' ? .05 : k === 'x' ? .06 : .11); } }); ['ox', 'od', 'cx', 'cd'].forEach(function (k) { if (V[k] !== H[k]) { n++; V[k] = yaklas(V[k], H[k], dt, .05); } });
        if (V.bu !== H.bu) { n++; V.bu = A.sinir(V.bu + (H.bu ? 1 : -1) * dt / .22, 0, 1); } if (!V.bu && V.on !== D.on) { V.on = D.on; n++; } if (n || kirli) { kirli = false; bastir(); }
      };
      /* sınama için: gösterilen hâl, tuval, metre -> tuval pikseli */
      S.yer = function () { return { V: V, G: G, b: b, tuval: cv, piksel: function (x, y) { return [Math.round(x * G.s * b), Math.round((G.duv - y * G.s) * b)]; }, gorunen: function (B, L) { return isikta(B, L); }, boya: BL, yerlesti: !kirli && ayni(V.x, D.x) }; };
      return S;
    }
  }, { gorev: { soru: 'Mavi lambaya dokunmadan sarı gölge nasıl olur?', kur: { g: [10, 0, 10], x: [2.4, 6.3, 7], ox: 4.8, od: .2, on: 0, cx: 6.4 }, kilit: ['g2', 'x2'] } });

  /* ---- 9. Televizyon: büyüteçle yaklaşınca her noktada üç renkli kutucuk ---- */
  function manzara(g) {                                             // 96 x 60 birim
    function d(x, y, r, c) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = c; g.fill(); } g.fillStyle = '#4DB8FF'; g.fillRect(0, 0, 96, 60); d(20, 17, 9.5, '#FFE01F'); [[62, 14, 5], [69, 11.500, 7], [77, 14, 5]].forEach(function (q) { d(q[0], q[1], q[2], '#FFFFFF'); }); g.fillRect(62, 14, 15, 5); g.fillStyle = '#2FB54A'; g.beginPath(); g.ellipse(24, 70, 52, 30, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(84, 72, 46, 30, 0, 0, 7); g.fillStyle = '#1E9A3C'; g.fill();
    g.fillStyle = '#E0262C'; g.fillRect(56, 33, 22, 17); g.fillStyle = '#2A41E0'; g.beginPath(); g.moveTo(52, 33); g.lineTo(67, 22); g.lineTo(82, 33); g.closePath(); g.fill(); g.fillStyle = '#FFFFFF'; g.fillRect(60, 38, 5, 5); g.fillStyle = '#8A4B2A'; g.fillRect(69, 39, 5.500, 11); g.fillStyle = '#8A4B2A'; g.fillRect(27.500, 34, 3.500, 13); d(29, 29, 8.500, '#1E9A3C'); [[25, 27], [31, 25], [32, 32], [27, 33]].forEach(function (q) { d(q[0], q[1], 1.500, '#E0262C'); });
  }
  A.sahne('televizyon', function (kok) {
    var svg = resim(kok), B = Alt(kok), V, Q, I = null, m = [0, 0], h = [0, 0], r = 0, hr = 0, tut, ha, kirli = true;
    function piksel() { var c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 96; c.height = 60; manzara(g); I = g.getImageData(0, 0, 96, 60).data; }
    function ciz() {
      var g = B.g, b = B.b; g.setTransform(b, 0, 0, b, 0, 0); g.clearRect(0, 0, V.w, V.h); g.save(); koseli(g, Q.x, Q.y, Q.w, Q.h, 5); g.clip(); g.translate(Q.x, Q.y); g.scale(Q.w / 96, Q.h / 60); manzara(g); g.restore(); tut.style.display = r > 4 ? '' : 'none'; if (r <= 4) return;
      var p = Q.w / 96, c = Q.c * r / Q.r, ex = (m[0] - Q.x) / p, ey = (m[1] - Q.y) / p, n = Math.ceil(r / c) + 1, i, j, k; g.save(); g.beginPath(); g.arc(m[0], m[1], r, 0, 7); g.clip(); g.fillStyle = '#0E1018'; g.fillRect(m[0] - r, m[1] - r, 2 * r, 2 * r);
      for (j = Math.floor(ey) - n; j <= ey + n; j++) for (i = Math.floor(ex) - n; i <= ex + n; i++) { if (i < 0 || j < 0 || i > 95 || j > 59) continue; var x = m[0] + (i - ex) * c, y = m[1] + (j - ey) * c, q = (j * 96 + i) * 4; for (k = 0; k < 3; k++) { var v = I[q + k]; koseli(g, x + c * (.07 + k * .3), y + c * .08, c * .25, c * .84, c * .05); g.fillStyle = 'rgb(' + [0, 1, 2].map(function (a) { return Math.max(34, a === k ? v : 0); }).join() + ')'; g.fill(); } } g.restore();
      ver(tut, { transform: 'translate(' + m[0].toFixed(1) + ' ' + m[1].toFixed(1) + ') scale(' + (r / Q.r).toFixed(3) + ')' });
    }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 440], [480, 400]); Q = V.dik ? { x: 22, y: 20, w: 436, h: 272.5, r: 84, c: 34 } : { x: 324, y: 20, w: 592, h: 370, r: 122, c: 46 }; var k = V.dik ? 12 : 16, x = Q.x + Q.w / 2, y = Q.y + Q.h; A.sekil(svg, 'M' + (x - 40) + ' ' + (y + k) + 'L' + (x - 52) + ' ' + (y + k + 26) + 'H' + (x + 52) + 'L' + (x + 40) + ' ' + (y + k) + 'Z', '#7C8CB0', 5);
        el('rect', { x: Q.x - k / 2, y: Q.y - k / 2, width: Q.w + k, height: Q.h + k, rx: 10, fill: 'none', stroke: R.ink, 'stroke-width': k + 2 }, svg); tut = el('g', {}, svg); el('circle', { r: Q.r + 14, fill: 'transparent' }, tut); var s = Math.SQRT1_2, a = Q.r * s; [[R.ink, 30], ['#7C8CB0', 19]].forEach(function (q) { A.cizgi(tut, 'M' + (a + 12) + ' ' + (a + 12) + 'l' + Q.r * .5 + ' ' + Q.r * .5, q[1] * Q.r / 122, q[0]); }); el('circle', { r: Q.r + 2, fill: 'none', stroke: R.ink, 'stroke-width': 20 * Q.r / 122 }, tut); el('circle', { r: Q.r + 2, fill: 'none', stroke: R.tut, 'stroke-width': 9 * Q.r / 122 }, tut);
        ha = [Q.x + Q.w * .2, Q.y + Q.h * .28]; h = ha.slice(); m = [Q.x + Q.w * .8, Q.y + Q.h * .6]; var d; function koy(x, y) { h = [A.sinir(x, Q.x + 4, Q.x + Q.w - 4), A.sinir(y, Q.y + 4, Q.y + Q.h - 4)]; } A.tut(svg, tut, { ad: 'Büyüteç', al: function (x, y) { d = x || y ? [h[0] - x, h[1] - y] : [0, 0]; }, cek: function (x, y) { koy(x + d[0], y + d[1]); }, tus: function (n) { koy(h[0] + n * 14, h[1]); } }); dikTus(tut, function (n) { koy(h[0], h[1] + n * 14); }); if (!I) piksel(); hr = r = A.k ? Q.r : 0; if (A.k) m = h.slice(); B.kur(V); ciz();
      },
      git: function (k, canli) { hr = k ? Q.r : 0; if (k < 2 || !canli) h = ha.slice(); if (k === 1 && canli) m = [Q.x + Q.w * .8, Q.y + Q.h * .6]; if (!canli) { r = hr; m = h.slice(); ciz(); } kirli = true; },
      kare: function (dt) { var o = B.olc(); if (!o && !kirli && r === hr && ayni(m, h)) return; kirli = false; var sn = Math.abs(r - hr) > 1 || m.hizli ? .45 : .05; if (r < hr) m.hizli = 1; if (Math.hypot(m[0] - h[0], m[1] - h[1]) < 2) m.hizli = 0; r = yaklas(r, hr, dt, .3); if (Math.abs(r - hr) < .3) r = hr; var z = m.hizli; yakV(m, h, dt, sn); if (Math.hypot(m[0] - h[0], m[1] - h[1]) < .05) m = h.slice(); m.hizli = z; ciz(); }
    };
  });

  /* ---- 11. Kapanış: elmanın odasında ışık beyazdan yeşile, yeşilden beyaza döner ---- */
  A.sahne('kapanis', function (kok) {
    var svg = resim(kok), V, O, t = 0;
    function ciz() { var u = t % 8, q = u < 2 ? 0 : u < 3.2 ? A.yumusak((u - 2) / 1.2) : u < 6 ? 1 : u < 7.2 ? 1 - A.yumusak((u - 6) / 1.2) : 0; yesert(O, q); }
    A.kapanisGoster = function () { t = 3.4; };
    return {
      boy: function () { V = A.tuval(svg, [1366, 420], [480, 330]); O = Oda(svg, V.dik ? { x: 20, y: 0, w: 440, h: 236, yer: 32, masa: { x: 240, y: 160, w: 190 }, elma: .74, lamba: { x: 240, ip: 4, o: .72 } } : { x: 333, y: 0, w: 700, h: 340, yer: 44, masa: { x: 683, y: 236, w: 290 }, elma: 1.12, lamba: { x: 683, ip: 2, o: 1 } }); t = A.az ? 4 : 0; ciz(); },
      git: function () { t = A.az ? 4 : 0; ciz(); }, kare: function (dt) { if (A.az) return; t += dt; ciz(); }
    };
  });

  $('#phet').onclick = function () { A.ac({ baslik: 'PhET: Renkli Görme', phet: 'https://phet.colorado.edu/sims/html/color-vision/latest/color-vision_tr.html' }); };
  A.basla({ dosya: '__AD__', yol: ['Giriş', 'Kavramlar', 'Deney', 'Tartışma'] });
})();

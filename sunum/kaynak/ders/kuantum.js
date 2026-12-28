/* Dalga mı, tane mi?: slaytların sahneleri. Yerleri ve sözleri ders/kuantum.html içinde.
   Hesap: Kapılara düz bir dalga gelir. Kapının eni boyunca her nokta küçük bir kaynaktır, hepsinin dalgası toplanır (Huygens). Elektronlar ekrana bu toplamın karesiyle orantılı olasılıkla, tek tek düşer.
   Bekçi (kapıda iz bırakan alet) olan kapının dalgası ötekilerle toplanmaz: Gördüğü elektron o kapıdan, görmediği öteki kapılardan yayılarak gelir.
   Uzunluk birimi ekranın boyudur (H). Renkler: mavi dalga, sarı elektronun bıraktığı nokta, kırmızı bekçi ve onun gördüğü elektron. */
(function () {
  'use strict';
  var A = window.Sunum, R = A.renk, el = A.el, ver = A.ver, $ = A.$, PI = Math.PI, TANE = R.sari, GORDU = '#FF6B80', BILYE = '#C9D3E6';
  var resim = function (kok) { return $('.resim svg', kok); }, sinir = A.sinir, tohum = 20261;
  function rnd() { tohum = tohum * 16807 % 2147483647; return tohum / 2147483647; }
  function ekle() { var s = {}; Array.prototype.forEach.call(arguments, function (o) { for (var k in o) s[k] = o[k]; }); return s; }
  function yaklas(h, v, dt, t) { return h + (v - h) * Math.exp(-dt / t); }

  /* ================= FİZİK ================= */
  /* w enindeki kapının, L uzaktaki ve kapının ortasından dy kaymış noktaya yolladığı dalga: [gerçek, sanal]. Kapıya gelen dalganın boyu 1'dir */
  function genlik(lam, w, L, dy) {
    var n = Math.max(6, Math.ceil(w / lam * 14)), e = w / n, k = 2 * PI / lam, a = 0, b = 0, i; for (i = 0; i < n; i++) { var y = dy - w / 2 + (i + .5) * e, r = Math.sqrt(L * L + y * y), g = L / r / Math.sqrt(lam * r) * e, f = k * r - PI / 4; a += g * Math.cos(f); b += g * Math.sin(f); }
    return [a, b];
  }
  /* q: { y: [kapıların yeri], w, lam, XL, acik: [1, 0, 1], bekci: [0, 0, 0] } -> ekrandaki dağılım. dal: bir elektronun başına gelebilecek ayrı ayrı hâller (hangi kapılardan yayıldığı, bekçi gördü mü) */
  var NP = 401;
  function dallar(q) { var L = [], bos = q.y.map(function () { return 0; }), kalan = bos.slice(), n = 0; q.y.forEach(function (_, d) { if (!q.acik[d]) return; if (q.bekci[d]) { var k = bos.slice(); k[d] = 1; L.push({ k: k, gor: d }); } else { kalan[d] = 1; n++; } }); if (n) L.push({ k: kalan, gor: -1 }); return L; }
  var AN = [];                                                                                                      // son hesaplar: aynı kurulum her karede yeniden hesaplanmasın
  function dagilim(q) {
    var ad = JSON.stringify([q.y, q.w, q.lam, q.XL, q.acik, q.bekci]), eski = AN.filter(function (z) { return z[0] === ad; })[0]; if (eski) return eski[1];
    var S = { dal: dallar(q), P: new Float64Array(NP), T: 0, tepe: 0 }, Z = q.y.map(function (y, d) { if (!q.acik[d]) return null; var z = []; for (var i = 0; i < NP; i++) z.push(genlik(q.lam, q.w, q.XL, i / (NP - 1) - .5 - y)); return z; }), i;
    if (AN.unshift([ad, S]) > 6) AN.pop();
    S.dal.forEach(function (b) { b.C = new Float64Array(NP); b.T = 0; for (i = 0; i < NP; i++) { var re = 0, im = 0; b.k.forEach(function (v, d) { if (v) { re += Z[d][i][0]; im += Z[d][i][1]; } }); var p = re * re + im * im; S.P[i] += p; b.T += p / (NP - 1); b.C[i] = b.T; } S.T += b.T; });
    for (i = 0; i < NP; i++) if (S.P[i] > S.tepe) S.tepe = S.P[i]; return S;
  }
  /* bir elektron: önce hangi hâl, sonra ekrandaki yeri */
  function sec(S) { if (!S.T) return null; var u = rnd() * S.T, b = S.dal[0], i; for (i = 0; i < S.dal.length; i++) { b = S.dal[i]; if (u < b.T || i === S.dal.length - 1) break; u -= b.T; } return { b: b, y: yerSec(b) }; }
  function yerSec(b) { var u = rnd() * b.T, a = 0, c = NP - 1; while (a < c) { var m = (a + c) >> 1; if (b.C[m] < u) a = m + 1; else c = m; } return sinir((a - rnd()) / (NP - 1) - .5, -.496, .496); }
  /* y dolayına düşme sıklığı, en parlak yere göre */
  function pay(S, y) { if (!S.tepe) return 0; var a = Math.round((y - .016 + .5) * (NP - 1)), b = Math.round((y + .016 + .5) * (NP - 1)), t = 0, n = 0; for (var i = Math.max(0, a); i <= Math.min(NP - 1, b); i++) { t += S.P[i]; n++; } return t / n / S.tepe; }
  /* göze ayrı ayrı görünen parlak yerler: iki yanında en az dörtte bir kadar sönen tepeler */
  function serit(S) {
    if (!S.tepe) return 0; var P = S.P, L = [], i, j, n = 0; for (i = 0; i < NP; i++) if (P[i] > .14 * S.tepe && (i === 0 || P[i] >= P[i - 1]) && (i === NP - 1 || P[i] > P[i + 1])) L.push(i);
    /* birbirinden çukurla ayrılmayan tepeler tek şerittir */
    var son = -1; for (j = 0; j < L.length; j++) { if (son < 0) { son = L[j]; n = 1; continue; } var c = 1e9; for (i = son; i <= L[j]; i++) if (P[i] < c) c = P[i]; if (c < .75 * Math.min(P[son], P[L[j]])) { n++; son = L[j]; } else if (P[L[j]] > P[son]) son = L[j]; } return n;
  }

  /* Dalganın resmi için tablo: küçük kaynakların dalgası düşeyde baştan sona toplanır. Kapınınki, iki satırın farkıdır; böylece kapı kayarken resim her karede yeniden hesaplanabilir */
  var TAB = [];
  function tablo(lam, h, nx) {
    var ad = [lam.toFixed(4), h.toFixed(6), nx].join(), t = TAB.filter(function (q) { return q.ad === ad; })[0]; if (t) return t; var m = Math.ceil(.9 / h), n = 2 * m + 1, a = new Float32Array(n * nx), b = new Float32Array(n * nx), k = 2 * PI / lam, r, c;
    for (r = 1; r <= m; r++) { var y1 = (m - r + .25) * h, y2 = y1 + h / 2, o = r * nx, s = (n - r) * nx; for (c = 0; c < nx; c++) { var x = (c + .5) * h, d1 = Math.sqrt(x * x + y1 * y1), d2 = Math.sqrt(x * x + y2 * y2), g1 = x / d1 / Math.sqrt(lam * d1) * h / 2, g2 = x / d2 / Math.sqrt(lam * d2) * h / 2, f1 = k * d1 - PI / 4, f2 = k * d2 - PI / 4; a[o + c] = g1 * Math.cos(f1) + g2 * Math.cos(f2); b[o + c] = g1 * Math.sin(f1) + g2 * Math.sin(f2); } for (c = 0; c < nx; c++) { a[s + c] = a[o + c]; b[s + c] = b[o + c]; } }
    for (r = 1; r < n; r++) for (c = 0, o = r * nx; c < nx; c++) { a[o + c] += a[o + c - nx]; b[o + c] += b[o + c - nx]; }
    t = { ad: ad, a: a, b: b, m: m }; TAB.push(t); if (TAB.length > 7) TAB.shift(); return t;
  }

  /* ================= ÇİZİM ALANI ================= */
  /* svg'nin altında duran tuval: dalga, ekran ve noktalar burada. Birimi svg'ninkiyle aynıdır */
  function Tuval(svg) {
    var kutu = svg.parentNode, cv = document.createElement('canvas'), g = cv.getContext('2d'), B = { g: g, s: 1 }, d = 1, ox = 0, oy = 0, V = null, en = 0, boy = 0; cv.setAttribute('aria-hidden', 'true'); cv.className = 'dalgali'; kutu.insertBefore(cv, svg);
    B.boy = function (v) { V = v; olc(); };
    /* üstteki söz iki satıra çıkınca kutu kısalır, svg kendiliğinden küçülür: tuval de aynı ölçüye geçer */
    function olc() { var w = en = kutu.clientWidth, h = boy = kutu.clientHeight; d = Math.min(2, window.devicePixelRatio || 1); cv.width = Math.max(1, Math.round(w * d)); cv.height = Math.max(1, Math.round(h * d)); B.s = Math.min(w / V.w, h / V.h) || 1; ox = (w - V.w * B.s) / 2; oy = (h - V.h * B.s) / 2; }
    B.kat = function () { return d * B.s; }; B.yer = function (x, y) { return [Math.round(d * (ox + x * B.s)), Math.round(d * (oy + y * B.s))]; };     // tuvalin kendi pikseliyle: bir birimin boyu ve bir yer
    B.degisti = function () { return kutu.clientWidth !== en || kutu.clientHeight !== boy; };
    B.sil = function () { if (B.degisti()) olc(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(d * B.s, 0, 0, d * B.s, d * ox, d * oy); g.globalAlpha = 1; return g; }; return B;
  }
  /* resmin boyu ekrandaki yere uyar. yatay, dik: [en, en az boy, en çok boy]. V.o: bir birim kaç piksel, V.par: parmağa yeten en küçük boy */
  function tuval(svg, yatay, dik) { var q = A.dik() ? dik : yatay, k = svg.parentNode, h = Math.round(sinir(q[0] * k.clientHeight / (k.clientWidth || 1), q[1], q[2])), V = A.tuval(svg, [q[0], h], [q[0], h]); V.o = Math.min(k.clientWidth / V.w, k.clientHeight / V.h) || 1; V.par = 46 / V.o; return V; }
  function tutamak(ust, r, par, d) { var g = el('g', {}, ust); el('circle', { r: par, fill: 'transparent' }, g); el('circle', { r: r, fill: R.tut, stroke: R.ink, 'stroke-width': 4 }, g); A.cizgi(g, d === 'dikey' ? 'M0-8V8M-4-4 0-9 4-4M-4 4 0 9 4 4' : 'M-7 0H7M-3-4-8 0-3 4M3-4 8 0 3 4', 2.8); return g; }

  /* ================= DENEY: kaynak, kapılı duvar, ekran =================
     o: { x, y: kaynağın önü ile ekranın ortası, H: ekranın boyu, XW: duvarın, XL: ekranın duvara uzaklığı, PW: ekranın eni, ara: en dıştaki iki kapının arası, gen, lam, yuva: [1, 0, 1] duvarda hangi kapı yerleri var, acik, bekci,
          dalga: dalga çizilsin mi, oran: iki kapı açıkken saniyede kaç elektron, kapak: f(d) verilirse kapılar turuncu kapakla açılıp kapanır }
     D.mod: 'bos' | 'cok' (sürekli) | 'tek' (birer birer) | 'bilye'. D.iz: dalganın tepeleri yerine soluk izi çizilir (hızlandırılmış çekim). D.kal: son noktanın halkası bu koyulukta kalır. o.iri: noktalar bu kadar büyük (0: olağan) */
  var SOLMA = .35, DON = 1024, TEPE = new Float32Array(DON); function kat() { var c = document.createElement('canvas'); return { c: c, g: c.getContext('2d'), s: 0, iri: 0, sil: false }; }
  function Deney(B, ust, o) {
    var D = { o: o, nokta: [], mod: 'bos', ag: [0, 0, 0], ka: [0, 0, 0], isik: [0, 0, 0], bilye: [], dalga: o.dalga ? 1 : 0, s: 0, bekler: false, iz: 0, izA: 1, kal: 0, solan: 0 }, K = {}, S, art = 0, zaman = 0, kir = true, h, nx, nr, RE, IM, UZ, wc = document.createElement('canvas'), wg, im, lc = document.createElement('canvas'), lg, li, faz = 0, sira = 0, sure = 0, tek = null, ara2 = 0, sayi = 0, hizli = 0, sonBilye = [], on = kat(), arka = kat(), hz = { ad: '' }, sonAd = '';
    o.acik = o.acik || [1, 0, 1]; o.bekci = o.bekci || [0, 0, 0]; o.yuva = o.yuva || [1, 0, 1]; o.oran = o.oran || 150;
    function X(u) { return o.x + u * o.H; } function Y(v) { return o.y + v * o.H; } D.X = X; D.Y = Y;
    function yer(d) { return (d - 1) * o.ara / 2; } D.yer = yer;
    function q() { return { y: [0, 1, 2].map(yer), w: o.gen, lam: o.lam, XL: o.XL, acik: o.acik, bekci: o.bekci }; } D.q = q;

    /* ---- svg: durağan parçalar ---- */
    D.kur = function () {
      var H = o.H, w = Math.max(2.5, H * .011), g = K.g = el('g', {}, ust); K.w = w; K.kal = Math.max(8, H * .036);
      K.oda = A.cizgi(g, '', w * .8, '#8C9BB5'); K.panel = el('rect', { fill: 'none', stroke: R.ink, 'stroke-width': w }, g);
      A.kutu(g, X(-.13), Y(-.5), .13 * H, H, .025 * H, '#9BB5D9', w); el('rect', { x: X(-.13) + .1 * H, y: Y(-.5) + w / 2, width: .03 * H - w / 2, height: H - w, fill: '#5B6E94' }, g); var d = '', i, r = .016 * H; for (i = 0; i < 7; i++) d += 'M' + (X(-.08) - r) + ' ' + Y(-.39 + i * .13) + 'a' + r + ' ' + r + ' 0 1 0 ' + 2 * r + ' 0a' + r + ' ' + r + ' 0 1 0 ' + -2 * r + ' 0Z';
      K.dolu = el('path', { d: d, fill: TANE, stroke: R.ink, 'stroke-width': w * .7 }, g); K.duvar = A.sekil(g, '', '#C9D3E6', w); K.bekci = []; K.kapak = [];
      [0, 1, 2].forEach(function (d) {
        if (!o.yuva[d]) return; K.kapak[d] = el('rect', { fill: o.kapak ? R.tut : '#8C9BB5', stroke: R.ink, 'stroke-width': w, rx: o.kapak ? w : 0, 'class': 'kapak' + d }, g);
        var b = K.bekci[d] = el('g', { 'class': 'bekci' }, g), rr = Math.max(4.2 / B.s, .02 * H); b.kutu = el('rect', { fill: '#F9A9B5', stroke: R.ink, 'stroke-width': w, rx: w * 1.4 }, b); b.lamba = el('circle', { r: rr, stroke: R.ink, 'stroke-width': w * .8 }, b); b.r = rr;
      });
      if (o.kapak) [0, 1, 2].forEach(function (d) { if (!o.yuva[d]) return; var y0 = d ? 0 : -.53, bt = el('rect', { x: X(o.XW) - Math.max(.15 * H, 26 / B.s), y: Y(y0), width: Math.max(.3 * H, 52 / B.s), height: .53 * H, fill: 'transparent', role: 'button', tabindex: 0, 'aria-label': d ? 'Alt kapı' : 'Üst kapı' }, g); bt.style.cursor = 'pointer'; K['b' + d] = bt; function f(e) { e.preventDefault(); o.kapak(d); } bt.addEventListener('click', f); bt.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') f(e); }); });
      h = Math.max(o.kaba || 1 / 200, 1.7 / (H * B.s)); nr = Math.round(1 / h); h = 1 / nr; nx = Math.ceil((o.XM || o.XL) / h) + 1; D.nx = nx; D.nr = nr; wc.width = nx; wc.height = nr; wg = wc.getContext('2d'); im = wg.createImageData(nx, nr); lc.width = 160; lc.height = 1; lg = lc.getContext('2d'); li = lg.createImageData(160, 1); renkle(im.data); renkle(li.data);
      RE = [0, 1, 2].map(function () { return new Float32Array(nx * nr); }); IM = [0, 1, 2].map(function () { return new Float32Array(nx * nr); }); UZ = new Float32Array(nx * nr); D.TR = new Float32Array(nx * nr); D.TI = new Float32Array(nx * nr); D.r = Math.max(1.25 / B.s, .0043 * H); D.cap = Math.round(.3 * o.PW * H * H / (4 * D.r * D.r)); D.ka = [0, 1, 2].map(function (d) { return o.acik[d] ? 0 : 1; }); D.hesap(); D.yer2();
    };
    function renkle(d) { for (var i = 0; i < d.length; i += 4) { d[i] = 59; d[i + 1] = 125; d[i + 2] = 216; } }
    /* değişen parçaların yeri: kapılar, bekçiler, ekran */
    D.yer2 = function () {
      var H = o.H, x = X(o.XW), k = K.kal, d, a = -.53, yol = '', w = o.gen, w0 = K.w * .55; for (d = 0; d < 3; d++) { if (!o.yuva[d]) continue; yol += par(a, yer(d) - w / 2); a = yer(d) + w / 2; } yol += par(a, .53); function par(u, v) { return 'M' + (x - k / 2) + ' ' + Y(u) + 'H' + (x + k / 2) + 'V' + Y(v) + 'H' + (x - k / 2) + 'Z'; }
      ver(K.duvar, { d: yol }); ver(K.oda, { d: 'M' + X(0) + ' ' + Y(-.5) + 'H' + X(o.XW + o.XL) + 'M' + X(0) + ' ' + Y(.5) + 'H' + X(o.XW + o.XL) }); ver(K.panel, { x: X(o.XW + o.XL), y: Y(-.5), width: o.PW * H, height: H });
      for (d = 0; d < 3; d++) if (K.bekci[d]) { var bw = K.bekci[d].r * 2 + w0 * 5, u2 = Math.max(bw, Math.min(w + .036, o.ara / (o.yuva[1] ? 2 : 1) - .012) * H), bx = x + k / 2 - K.w / 2; ver(K.bekci[d].kutu, { x: bx, y: Y(yer(d)) - u2 / 2, width: bw, height: u2 }); ver(K.bekci[d].lamba, { cx: bx + bw / 2, cy: Y(yer(d)) }); }
      D.oynar();
    };
    /* kapaklar ve bekçilerin lambası */
    D.oynar = function () {
      var H = o.H, x = X(o.XW), k = K.kal, w = o.gen; for (var d = 0; d < 3; d++) {
        if (!o.yuva[d]) continue; var a = D.ka[d], y = yer(d), yon = d === 0 ? -1 : 1; if (o.kapak) { var u = w + .024, m = y + yon * (1 - a) * (w + .03); ver(K.kapak[d], { x: x - k * .95, y: Y(m - u / 2), width: k * 1.9, height: u * H }); } else { var b = w * a; ver(K.kapak[d], { x: x - k / 2, y: yon < 0 ? Y(y - w / 2) : Y(y + w / 2 - b), width: k, height: Math.max(0, b * H) }); K.kapak[d].style.display = a > .01 ? '' : 'none'; }
        K.bekci[d].style.display = o.bekci[d] && a < .5 ? '' : 'none'; ver(K.bekci[d].lamba, { fill: D.isik[d] > .5 ? R.kirmizi : '#fff' });
      }
    };
    D.gorun = function (v) { K.g.style.display = v ? '' : 'none'; }; D.dolu = function (r) { ver(K.dolu, { fill: r }); };

    /* ---- hesap ---- */
    D.hesap = function () { D.S = S = dagilim(q()); kir = true; sira = 0; sure = 0; };
    function alan() {
      kir = false; hz.ad = sonAd = ''; var t = tablo(o.lam, h, nx), d, r, c; for (d = 0; d < 3; d++) {
        if (!o.yuva[d]) continue; var re = RE[d], ie = IM[d]; for (r = 0; r < nr; r++) {
          var y = (r + .5) * h - .5 - yer(d), u = (y + o.gen / 2) / h + t.m, v = (y - o.gen / 2) / h + t.m, i = Math.floor(u), j = Math.floor(v), f = u - i, e = v - j, i0 = i * nx, i1 = i0 + nx, j0 = j * nx, j1 = j0 + nx, p = r * nx;
          for (c = 0; c < nx; c++, p++) { re[p] = t.a[i0 + c] * (1 - f) + t.a[i1 + c] * f - t.a[j0 + c] * (1 - e) - t.a[j1 + c] * e; ie[p] = t.b[i0 + c] * (1 - f) + t.b[i1 + c] * f - t.b[j0 + c] * (1 - e) - t.b[j1 + c] * e; }
        }
      }
    }
    /* ayar değişti: eski noktalar söner, yenileri çabuk gelir */
    D.degisti = function () { D.hesap(); D.yer2(); D.sondur(); hizli = 1.1; if (D.mod === 'tek') { tek = null; ara2 = .35; } };
    /* Yerleşmiş nokta bir kez, ayrı bir kata (on) çizilir; her karede o kat olduğu gibi basılır. Tek tek çizilen yalnız yeni düşen ve sönen noktalardır: yoksa binlerce nokta yavaş bilgisayarı takar. Ayar değişince eski kat (arka) bütünüyle soluklaşır */
    D.sondur = function () {
      var n = D.nokta.filter(function (z) { return z.k; }).length; if (n > 200 && D.solan <= 0) { var k = on; on = arka; arka = k; D.solan = SOLMA; D.solanN = n; D.nokta = D.nokta.filter(function (z) { return !z.k; }); }
      on.sil = true; D.nokta.forEach(function (z) { if (!z.o) z.o = zaman + .05 + rnd() * .4; }); sayi = 0;
    };
    D.temizle = function () { D.nokta = []; sayi = 0; D.bilye = []; D.izler = []; tek = null; art = 0; on.sil = true; D.solan = 0; };
    function yeri(z, r) { var H = o.H, w = o.PW * H; return [sinir(z.x * w, r + 1, w - r - 1), H / 2 + sinir(z.y * H, r + 1 - H / 2, H / 2 - r - 1)]; }
    function dok(g, L, x0, y0, f) { for (var c = 0; c < 2; c++) { var n = 0; g.beginPath(); L.forEach(function (z) { if (z.c !== c) return; var r = D.r * f(z); if (r < .05) return; var p = yeri(z, r); n++; g.moveTo(x0 + p[0] + r, y0 + p[1]); g.arc(x0 + p[0], y0 + p[1], r, 0, 6.2832); }); if (n) { g.fillStyle = c ? GORDU : TANE; g.fill(); } } }
    function katR() { return 1 + on.iri; }
    /* tek bir noktayı kattan kaldırır; yanındakiler eksilmesin diye o küçük kare yeniden çizilir */
    function kaldir(z) {
      z.k = 0; if (!on.s || on.sil) return; var g = on.g, t = on.s, r = D.r * katR(), p = yeri(z, r), x = Math.floor((p[0] - r) * t) - 1, y = Math.floor((p[1] - r) * t) - 1, n = Math.ceil(2 * r * t) + 3, u = 3 * r + 4 / t; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); g.rect(x, y, n, n); g.clip(); g.clearRect(x, y, n, n); g.setTransform(t, 0, 0, t, 0, 0);
      dok(g, D.nokta.filter(function (v) { return v.k && Math.abs(v.y - z.y) * o.H < u && Math.abs(v.x - z.x) * o.PW * o.H < u; }), 0, 0, katR); g.restore();
    }
    function noktaCiz(g) {
      var H = o.H, pw = o.PW * H, xs = X(o.XW + o.XL), y0 = Y(-.5), t = B.kat(), w = Math.ceil(pw * t) + 1, b = Math.ceil(H * t) + 1, iri = o.iri || 0, yeni = [], can = [], i;
      if (on.s !== t || on.c.width !== w || on.c.height !== b) { [on, arka].forEach(function (k) { k.c.width = w; k.c.height = b; k.s = t; }); D.solan = 0; on.sil = true; }
      if (on.sil || on.iri !== iri) { on.sil = false; on.iri = iri; on.g.setTransform(1, 0, 0, 1, 0, 0); on.g.clearRect(0, 0, w, b); on.g.setTransform(t, 0, 0, t, 0, 0); D.nokta.forEach(function (z) { z.k = 0; }); }
      D.nokta = D.nokta.filter(function (z) { return !z.o || zaman < z.o; }); D.nokta.forEach(function (z) { if (z.k) return; if (z.o || (z.p && zaman - z.t < 1.6)) can.push(z); else { z.k = 1; yeni.push(z); } }); D.canli = can.length; if (yeni.length) dok(on.g, yeni, 0, 0, katR);
      var q = B.yer(xs, y0); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); if (D.solan > 0) { g.globalAlpha = D.solan / SOLMA; g.drawImage(arka.c, q[0], q[1]); g.globalAlpha = 1; } if (D.nokta.length > can.length) g.drawImage(on.c, q[0], q[1]); g.restore();
      if (!can.length && !D.kal) return; g.save(); g.beginPath(); g.rect(xs, y0, pw, H); g.clip(); dok(g, can, xs, y0, function (z) { return (1 + (z.p ? .9 * Math.exp(-(zaman - z.t) * 3) : 0) + iri) * (z.o ? Math.min(1, (z.o - zaman) / .25) : 1); });
      for (i = Math.max(0, D.nokta.length - 12); i < D.nokta.length; i++) {
        var z = D.nokta[i], u = (zaman - z.t) / .55, kal = i === D.nokta.length - 1 ? D.kal : 0; if (!z.p || z.o || (u >= 1 && !kal)) continue; if (kal) u = Math.min(u, .6); var r = D.r * (1 + iri), p = yeri(z, r); g.beginPath(); g.arc(xs + p[0], y0 + p[1], r + H * (.01 + .03 * u), 0, 6.2832); g.lineWidth = Math.max(.008 * H * (1 - u) + .3, .0065 * H * kal); g.globalAlpha = kal && u >= .6 ? kal : 1; g.strokeStyle = z.c ? GORDU : TANE; g.stroke(); g.globalAlpha = 1;
      }
      g.restore();
    }
    D.doldur = function (n) { for (n = Math.round(n); n > 0; n--) { var e = sec(S); if (e) nokta(e, 0); } }; D.say = function () { return sayi; };
    function nokta(e, pat) { D.nokta.push({ x: .06 + .88 * rnd(), y: e.y, c: e.b.gor >= 0 ? 1 : 0, t: zaman - (pat ? 0 : 1), p: pat, o: 0 }); sayi++; if (pat && o.vur) o.vur(e.y); if (sayi > D.cap) { for (var i = 0; i < D.nokta.length; i++) if (!D.nokta[i].o) { var z = D.nokta[i]; z.o = zaman + .3; if (z.k) kaldir(z); sayi--; break; } } }

    /* ---- hareket ---- */
    D.basla = function (mod) { D.mod = mod; D.s = 0; art = 0; tek = null; ara2 = 0; sira = 0; sure = 0; D.ag = [0, 0, 0]; }; D.dur = function () { D.mod = 'bos'; tek = null; D.isik = [0, 0, 0]; D.oynar(); }; D.dalgada = function () { return tek && tek.s < o.XW + o.XL; };
    /* sahne doğrudan açılınca: dalga ekrana varmış, noktalar gelmiş */
    D.hazir = function (n) { D.s = 9; D.ag = [0, 1, 2].map(function (d) { return S.dal[0] ? S.dal[0].k[d] : 0; }); D.doldur(n); };
    /* kapıların dalgası: önce sönecek olan söner, sonra öteki belirir. İkisi bir an bile üst üste binip olmayan bir şerit göstermez */
    function agir(k, dt) { var d, bos = true; for (d = 0; d < 3; d++) if (!(k && k[d]) && D.ag[d] > 0) { D.ag[d] = Math.max(0, D.ag[d] - dt / .2); if (D.ag[d] > 0) bos = false; } if (bos && k) for (d = 0; d < 3; d++) if (k[d]) D.ag[d] = Math.min(1, D.ag[d] + dt / .25); }
    D.adim = function (dt) {
      zaman += dt; hizli = Math.max(0, hizli - dt); D.solan = Math.max(0, D.solan - dt); if (!A.az || D.mod === 'tek') faz += dt * (D.mod === 'tek' ? 11 : 7); var d, oy = false; for (d = 0; d < 3; d++) { var h2 = o.acik[d] ? 0 : 1; if (D.ka[d] !== h2) { D.ka[d] += sinir(h2 - D.ka[d], -dt / .28, dt / .28); oy = true; } } if (oy) D.oynar();
      if (D.mod === 'cok') {
        D.s += dt * 1.15; var b = S.dal[sira]; if (S.dal.length > 1) { sure += dt; if (sure > 1.35 * b.T / Math.min.apply(null, S.dal.map(function (z) { return z.T; }))) { sure = 0; sira = (sira + 1) % S.dal.length; b = S.dal[sira]; } } agir(b && b.k, dt); yak(b && D.s > o.XW ? b.gor : -1);
        if (D.s > o.XW + o.XL && S.T) { art += dt * o.oran * (hizli > 0 ? 3 : sayi >= D.cap ? .4 : 1) * Math.min(2, S.T / .1); while (art >= 1) { art--; nokta(sec(S), o.oran < 25 ? 1 : 0); } }
      } else if (D.mod === 'tek') {
        if (!tek) { ara2 -= dt; if (ara2 <= 0 && !D.bekler) { var e = sec(S); if (e) { tek = { s: -.12, e: e, son: 1, v: 0 }; tek.y = 9; e.b.k.forEach(function (v, i) { if (v) tek.y = Math.min(tek.y, Math.sqrt(o.XL * o.XL + (e.y - yer(i)) * (e.y - yer(i)))); }); D.ag = e.b.k.slice(); } } }
        else { tek.s += dt * (o.hiz || .62); if (tek.s > o.XW && !tek.v) yak(tek.e.b.gor); if (tek.s >= o.XW + tek.y && !tek.v) { tek.v = 1; nokta(tek.e, 1); } if (tek.v) { tek.son -= dt / (.22 * (o.ol || 1)); if (tek.son <= -1.4) { yak(-1); tek = null; ara2 = o.ara3 === undefined ? .15 : o.ara3; if (o.bitti) o.bitti(); } } }
      }
      if (D.bilye.length || D.mod === 'bilye') bilyeler(dt);
    };
    function yak(d) { for (var i = 0; i < 3; i++) { var v = i === d ? 1 : 0; if (D.isik[i] !== v) { D.isik[i] = v; D.oynar(); } } }
    /* bilyeler: düz gider; kapıya denk gelen geçer, duvara çarpan orada durup kaybolur. Birbirine değmesinler diye duvara çarpanlar ayrı yerlere gider */
    D.izler = []; D.at = function (y) { D.bilye.push({ x: 0, y: y, s: 1 }); };
    D.bilyeSec = function () { var w = o.gen / 2 - .022, y, i = 0; if (rnd() < .72) return yer(rnd() < .5 ? 0 : 2) + (rnd() * 2 - 1) * w; do y = -.44 + .88 * rnd(); while (i++ < 60 && ([0, 2].some(function (d) { return Math.abs(y - yer(d)) < o.gen / 2 + .03; }) || sonBilye.some(function (z) { return Math.abs(z - y) < .07; }))); sonBilye.push(y); if (sonBilye.length > 3) sonBilye.shift(); return y; };
    function bilyeler(dt) {
      var dv = o.XW - K.kal / o.H / 2 - .016; D.bilye = D.bilye.filter(function (b) { if (b.d) { b.s -= dt / .3; return b.s > 0; } var e = b.x; b.x += dt * 1.25; if (e <= dv && b.x > dv && ![0, 2].some(function (d) { return o.acik[d] && Math.abs(b.y - yer(d)) <= o.gen / 2 - .017; })) { b.x = dv; b.d = 1; return true; } if (b.x >= o.XW + o.XL - .012) { D.izler.push([.1 + .8 * rnd(), b.y]); if (o.vur) o.vur(b.y); return false; } return true; });
    }

    /* ---- tuval ---- */
    D.ciz = function (g) {
      var H = o.H, x0 = X(0), xs = X(o.XW + o.XL), i, n, r = D.r; g.fillStyle = '#fff'; g.fillRect(x0, Y(-.5), xs - x0, H);
      if (D.dalga > .01) dalgaCiz(g); g.fillStyle = R.ink; g.fillRect(xs, Y(-.5), o.PW * H, H);
      if (D.izler.length || D.bilye.length) { g.lineWidth = Math.max(2, .008 * H); g.strokeStyle = R.ink; g.globalAlpha = D.izA; D.izler.forEach(function (z) { top(g, xs + z[0] * o.PW * H, Y(z[1]), .016 * H, BILYE); }); g.globalAlpha = 1; D.bilye.forEach(function (b) { top(g, X(b.x), Y(b.y), .016 * H * b.s, BILYE, 1); }); }
      noktaCiz(g);
    };
    function top(g, x, y, r, f, k) { g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fillStyle = f; g.fill(); if (k) g.stroke(); }
    function dalgaCiz(g) {
      if (kir) alan(); var H = o.H, k = 2 * PI / o.lam, i, c, r, p, d, L = li.data, paket = D.mod === 'tek', sol = paket && !tek ? 0 : 1, s = paket ? (tek ? tek.s : 9) : D.mod === 'bos' ? (D.bekleyen ? 9 : 0) : D.s, son = tek ? sinir(tek.son, 0, 1) : 1, co = Math.cos(faz), si = Math.sin(faz), SG = Math.max(.075, o.lam * 1.25), nc = Math.min(nx, Math.ceil(o.XL / h) + 1);
      g.save(); g.globalAlpha = D.dalga * (D.bekleyen && D.mod === 'bos' ? .75 : 1);
      if (sol) { for (i = 0; i < 160; i++) { var u = (i + .5) / 160 * o.XW, v = kes(Math.cos(k * (u - o.XW) - faz)), z; if (paket) { z = (u - s) / SG; v *= z * z > 9 ? 0 : Math.exp(-z * z); } else v *= sinir((s - u) / .1, 0, 1); L[i * 4 + 3] = D.iz ? 52 : v * 165 * son; } lg.putImageData(li, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(lc, 0, 0, 160, 1, X(0), Y(-.5), o.XW * H, H); }
      if (s > o.XW - .3 && son > 0 && D.mod !== 'bos' && !(paket && !tek)) {
        var TR = D.TR, TI = D.TI, P = im.data, GK = [], K1 = .62 * son, ad = !paket && s >= o.XW + o.XL + .15 ? [0, 1, 2].map(function (d) { return o.yuva[d] ? (D.ag[d] * (1 - D.ka[d])).toFixed(3) : 0; }).join() + (D.iz ? 'iz' : '') : '', n = nr * nx;
        if (ad && ad === hz.ad) { if (!D.iz) yurut(P, hz.a, hz.f, n, Math.round(faz * DON / 2 / PI) & (DON - 1)); }
        else {
          hz.ad = ''; TR.fill(0); TI.fill(0); for (c = 0; c < nc; c++) { var x = (c + .5) * h; GK.push(K1 * Math.sqrt(o.lam * (x + .035)) / o.gen * (paket ? 1 : sinir((s - o.XW - x) / .14, 0, 1))); }
          for (d = 0; d < 3; d++) { var a = D.ag[d] * (1 - D.ka[d]); if (!o.yuva[d] || a < .004) continue; var re = RE[d], ie = IM[d], yd = yer(d); for (r = 0; r < nr; r++) { p = r * nx; if (!paket) { for (c = 0; c < nc; c++, p++) { TR[p] += a * re[p]; TI[p] += a * ie[p]; } continue; } var dy = (r + .5) * h - .5 - yd, d2 = dy * dy; for (c = 0; c < nc; c++, p++) { var xx = (c + .5) * h, zz = (Math.sqrt(xx * xx + d2) + o.XW - s) / SG; zz *= zz; if (zz > 9) continue; zz = a * Math.exp(-zz); TR[p] += zz * re[p]; TI[p] += zz * ie[p]; } } }
          for (r = 0; r < nr; r++) for (c = 0, p = r * nx, i = p * 4 + 3; c < nc; c++, p++, i += 4) { var A1 = TR[p], B1 = TI[p], w = A1 * co + B1 * si, al; if (D.iz) { al = Math.min(1, Math.sqrt(A1 * A1 + B1 * B1) * GK[c]); P[i] = al * al * 105; continue; } if (w <= 0) { P[i] = 0; continue; } var m = Math.sqrt(A1 * A1 + B1 * B1), q3 = w / m; al = m * GK[c]; P[i] = (al > 1 ? 1 : al) * kes(q3) * 225; }
          /* dalga her yere vardı, kapılar değişmiyor: bundan sonra yalnız tepeler yürür. Her noktanın büyüklüğü ve sırası bir kez yazılır, kareler çok ucuzlar */
          if (ad && ad === sonAd) { hz.ad = ad; if (!hz.a || hz.a.length !== n) { hz.a = new Float32Array(n); hz.f = new Uint16Array(n); } hz.a.fill(0); for (r = 0; r < nr; r++) for (c = 0, p = r * nx; c < nc; c++, p++) { hz.a[p] = Math.min(1, Math.sqrt(TR[p] * TR[p] + TI[p] * TI[p]) * GK[c]) * 225; hz.f[p] = Math.round(Math.atan2(TI[p], TR[p]) * DON / 2 / PI + DON) & (DON - 1); } }
        }
        sonAd = ad;
        wg.putImageData(im, 0, 0); g.beginPath(); g.rect(X(o.XW), Y(-.5), o.XL * H, H); g.clip(); g.drawImage(wc, X(o.XW), Y(-.5), nx * h * H, H);
      }
      g.restore();
    }
    function yurut(P, a, f, n, f0) { for (var p = 0, i = 3, T = TEPE, m = DON - 1; p < n; p++, i += 4) P[i] = a[p] * T[(f[p] - f0) & m]; }
    /* tepeler kenarı belli mavi şeritler olsun: çizgi roman düzgünlüğü */
    function kes(c) { return c <= 0 ? 0 : c * (1.875 + c * c * (-1.25 + .375 * c * c)); }
    if (!TEPE[0]) for (var j = 0; j < DON; j++) TEPE[j] = kes(Math.cos(j * 2 * PI / DON));
    D.tek = function () { return tek; }; D.kat = function () { return on; }; D.kapaklar = K; D.kur(); return D;
  }

  /* iki deneyi yan yana (dik telefonda alt alta) yerleştirir. alt: resmin altında deney başına ayrılan yer */
  function ikili(V, i, alt, yat, dik) {
    var d = V.dik, m = d ? dik : yat, W = .13 + m[0] + m[1] + m[2], ust = 10, yer = d ? V.h / 2 : V.h, H = Math.min(yer - alt - 2 * ust, (d ? 456 : 582) / W), bos = yer - alt - 2 * ust - H; return { x: (d ? 240 : i ? 926 : 314) - W * H / 2 + .13 * H, y: (d ? yer * i : 0) + ust + bos / 2 + H / 2, H: H, XW: m[0], XL: m[1], PW: m[2] };
  }
  /* tek tük nokta iri görünür, çoğaldıkça küçülür: yoksa arka sıradan seçilmez. b: en iri noktanın yarıçapı (birim) */
  function irilik(D, b, dt) { var q = Math.max(0, 1 - Math.max(0, D.say() - 1) / 90), h = Math.max(0, b / D.r - 1) * q * q, v = dt ? yaklas(h, D.o.iri || 0, dt, .25) : h; D.o.iri = Math.abs(v - h) < .01 ? h : v; }
  /* birkaç deneyi olan slayt: her karede tuval silinip hepsi çizilir */
  function ciz(B, L) { var g = B.sil(); L.forEach(function (D) { D.ciz(g); }); }
  var K = A.kuantum = { dagilim: dagilim, pay: pay, serit: serit, genlik: genlik, dallar: dallar, sahne: {} };

  /* ---- 1. Kapak: elektron iki kapının önünde kararsız, bir ona bir ötekine yuvarlanır. Dalga ve şeritler burada görünmez: onları ders çıkaracak ---- */
  A.sahne('kapak', function (kok) {
    var svg = resim(kok), V, Q, top, cocuk, t = 0, son;
    function ciz() {
      /* bir gidiş: ortada durur, sola yuvarlanır, durur, sağa yuvarlanır, döner */
      var p = A.az ? 0 : t % 9.6, u = p < 1 ? 0 : p < 2.4 ? -A.yumusak((p - 1) / 1.4) : p < 3.6 ? -1 : p < 6 ? -1 + 2 * A.yumusak((p - 3.6) / 2.4) : p < 7.2 ? 1 : 1 - A.yumusak((p - 7.2) / 1.5), x = u * Q.ac; ver(top, { transform: 'translate(' + (Q.cx + x).toFixed(1) + ' ' + (Q.y + Q.on - Q.r) + ') rotate(' + (x / Q.r * 180 / PI).toFixed(1) + ')' });
      var b = Math.sin(t * 1.3) * 1.2, m = A.cocuk({ ust: '#7259B8', agiz: 0, kal: [0, -48], om: [1 + b * .3, -80], el: [[-10, -46], [15 + b * .3, -84]], ayak: [[-9, 0], [9, 0]] }); if (m !== son) { son = m; cocuk.innerHTML = m; }
    }
    function kapi(x, w, h, yon) {
      var g = el('g', { transform: 'translate(' + x + ' ' + Q.y + ') scale(' + yon + ' 1)' }, svg), k = V.dik ? 4 : 6; el('rect', { x: -w / 2, y: -h, width: w, height: h, fill: R.ink }, g); A.sekil(g, 'M' + -w / 2 + ' 0V' + -h + 'H' + (-w / 2 - w * .3) + 'L' + (-w / 2 - w * .44) + ' ' + (-h - w * .08) + 'V' + w * .09 + 'L' + -w / 2 + ' 0Z', '#9BB5D9', k);
      A.cizgi(g, 'M' + -w / 2 + ' 0V' + -h + 'H' + w / 2 + 'V0', k * 1.5); el('circle', { cx: -w * .84, cy: -h * .47, r: w * .035, fill: R.ink }, g);
    }
    return {
      boy: function () {
        V = A.tuval(svg, [1366, 470], [480, 400]); Q = V.dik ? { cx: 186, y: 236, ac: 84, w: 74, h: 128, r: 21, on: 32, s: 1.1, k: 412 } : { cx: 700, y: 312, ac: 172, w: 138, h: 236, r: 36, on: 58, s: 1.9, k: 1130 };
        el('rect', { x: -900, y: Q.y, width: V.w + 1800, height: V.h * 2, fill: R.zemin }, svg); A.cizgi(svg, 'M-900 ' + Q.y + 'H' + (V.w + 900), 5); kapi(Q.cx - Q.ac, Q.w, Q.h, 1); kapi(Q.cx + Q.ac, Q.w, Q.h, -1);
        top = el('g', { 'class': 'tane' }, svg); el('circle', { r: Q.r, fill: R.sari, stroke: R.ink, 'stroke-width': V.dik ? 4 : 5.5 }, top); A.cizgi(top, 'M' + -Q.r * .55 + ' ' + -Q.r * .2 + 'A' + Q.r * .6 + ' ' + Q.r * .6 + ' 0 0 1 ' + Q.r * .1 + ' ' + -Q.r * .58, V.dik ? 3.5 : 5, '#fff');
        cocuk = el('g', { transform: 'translate(' + Q.k + ' ' + (Q.y + Q.on * .8) + ') scale(' + -Q.s + ' ' + Q.s + ')' }, svg); son = ''; ciz();
      },
      git: function () { t = 0; ciz(); }, kare: function (dt) { t += dt; ciz(); }
    };
  });

  /* ---- 2. Tahmin: bilyeler nerede toplanır? Sonra aynı kapılara elektron: önce ekran boş durur, çocuk yeniden işaretler. Bilyelerin izi soluk kalır; dalga boyu, elektronlar tam o yerleri boş bırakacak biçimde seçildi ---- */
  A.sahne('isinma', function (kok) {
    var svg = resim(kok), B = Tuval(svg), D, g, bek = 0, sure = 0, N = 34, I = [[], []], UZAK = 200, YAK = 44, T = A.tahmin(svg, { uzak: UZAK, yak: YAK, yer: function (k) { return { x: kenar(), y: D.Y(-.47 + .94 * k), a: 0 }; } });
    function kenar() { return D.X(D.o.XW + D.o.XL + D.o.PW) + 4; }
    function hizla(t) { return Math.min(420, 3 + 7 * t + 1.6 * t * t * t); }                                          // önce tek tek seçilir, sonra çoğalır
    function kume(L) { L = L.slice(); for (var i = L.length; i < N; i++) L.push([.1 + .8 * rnd(), D.yer(i % 2 * 2) + (rnd() * 2 - 1) * (D.o.gen / 2 - .02)]); return L; }
    /* bilyenin ve elektronun işaretleri ayrı durur */
    function isaretle() { T.isaret = I[A.k > 1 ? 1 : 0]; T.ciz(g); if (A.k === 2 && !T.isaret.length) A.cizgi(g, 'M' + kenar() + ' ' + D.Y(-.47) + 'V' + D.Y(.47), A.dik() ? 13 : 20, R.tut).setAttribute('class', 'halka'); }
    svg.addEventListener('pointerdown', function (e) {
      if (A.k !== 2) return; var p = A.nokta(svg, e), v = sinir(((p.y - D.o.y) / D.o.H + .47) / .94, 0, 1), L = I[1], i; if (Math.hypot(p.x - kenar(), p.y - D.Y(-.47 + .94 * v)) > UZAK) return;
      var eski = L.filter(function (q) { return Math.abs(q.k - v) * .94 * D.o.H < YAK; })[0]; if (eski) L.splice(L.indexOf(eski), 1); else if (L.length < 9) { for (i = 1; L.some(function (q) { return q.no === i; });) i++; L.push({ k: v, no: i }); } isaretle();
    });
    return {
      boy: function () { var V = tuval(svg, [1240, 330, 420], [480, 300, 420]), d = V.dik; B.boy(V); D = K.sahne.isinma = Deney(B, svg, { x: d ? 62 : 330, y: V.h / 2, H: d ? 268 : V.h - 26, XW: d ? .34 : .5, XL: d ? .56 : .92, PW: .34, ara: d ? .34 : .4, gen: .065, lam: d ? .063 : .056 }); D.isaret = I; g = el('g', {}, svg); ciz(B, [D]); },
      git: function (k, canli) {
        var iz = D.izler; D.temizle(); D.dur(); D.dolu(k > 1 ? TANE : BILYE); bek = 0; sure = 0; if (!canli || k < 2) D.izA = k > 1 ? .3 : 1; if (k === 1) { if (canli) { D.mod = 'bilye'; A.beklet(); } else D.izler = kume([]); }
        if (k > 1) D.izler = kume(iz); if (k === 3) { D.basla('cok'); D.s = 9; if (canli) A.beklet(); else D.doldur(D.cap * .8); sure = canli ? 0 : 9; } isaretle(); ciz(B, [D]);
      },
      kare: function (dt) {
        if (D.mod === 'bilye' && D.izler.length < N) { bek -= dt; if (bek <= 0) { bek = .13; D.at(D.bilyeSec()); } } else if (D.mod === 'bilye' && !D.bilye.length) { D.mod = 'bos'; A.goster(); }
        D.izA = yaklas(A.k > 1 ? .3 : 1, D.izA, dt, .25); if (A.k === 3) { sure += dt; D.o.oran = hizla(sure); if (sure > 7.5) A.goster(); } D.adim(dt); ciz(B, [D]);
      }
    };
  });

  /* ---- 3. Suda iki dalga: iki musluk aynı tempoda damlar. Suyun üstü eğik görünür, öndeki cam yüzde suyun kesiti vardır ---- */
  A.sahne('su', function (kok) {
    var svg = resim(kok), B = Tuval(svg), Q, t = 0, t2 = -9, wc = document.createElement('canvas'), wg, im, nx, ny, h, on, onc, damla = [], yuzen = [], LAM = 80, F = 1.1, F2 = LAM * F, gost = false;
    function dalga(x, z, i, z0) { var dx = x - Q.s[i], dz = z - Q.sz, r = Math.sqrt(dx * dx + dz * dz), f = (F2 * z0 - r) / LAM; if (f <= 0) return 0; return Math.sin(2 * PI * f) * Math.min(1, f * 1.4) * Math.sqrt(26 / (r + 26)) * Math.min(1, r / 14 + .4); }
    function su(x, z) { return dalga(x, z, 0, t) + (t2 >= 0 ? dalga(x, z, 1, t2) : 0); } K.sahne.su = { su: su, q: function () { return Q; }, sar: function (a, b) { t = a; t2 = b; } };
    function boya() {
      var P = im.data, r, c, i = 0; for (r = 0; r < ny; r++) for (c = 0; c < nx; c++, i += 4) { var v = su((c + .5) * h, (r + .5) / ny * Q.d) * 1.15, a = sinir(v, -1, 1); if (a > 0) { P[i] = 205 - 146 * a; P[i + 1] = 226 - 101 * a; P[i + 2] = 247 - 31 * a; } else { P[i] = 205 - 50 * a; P[i + 1] = 226 - 29 * a; P[i + 2] = 247 - 8 * a; } P[i + 3] = 255; } wg.putImageData(im, 0, 0);
      var g = B.sil(); g.imageSmoothingEnabled = true; g.drawImage(wc, Q.x, Q.y, Q.w, Q.b); var d = '', n = 90; for (i = 0; i <= n; i++) d += (i ? 'L' : 'M') + (Q.x + Q.w * i / n).toFixed(1) + ' ' + (Q.y + Q.b - su(Q.w * i / n, Q.d) * Q.g).toFixed(1); ver(on, { d: d + 'V' + (Q.y + Q.b + Q.c) + 'H' + Q.x + 'Z' }); ver(onc, { d: d }); yuzen.forEach(function (e) { ver(e, { cy: (Q.y + Q.b - su(e.x, Q.d) * Q.g - 4).toFixed(1) }); });
    }
    function dam() { [t, t2].forEach(function (z, i) { var e = damla[i], y0 = Q.y + Q.b * Q.sz / Q.d; if (z < -.5 && i) { e.style.display = 'none'; return; } var p = ((z * F) % 1 + 1) % 1, u = (p - .42) / .58; e.style.display = u > 0 ? '' : 'none'; ver(e, { transform: 'translate(' + (Q.x + Q.s[i]) + ' ' + (Q.uc + (y0 - Q.uc) * u * u).toFixed(1) + ')' }); }); }
    function musluk(x, k) { var g = el('g', { transform: 'translate(' + x + ' ' + Q.uc + ') scale(' + k + ')' }, svg); A.sekil(g, 'M-11-8V-34Q-11-46-24-46H-44V-68H-16Q12-68 12-38V-8Z', '#9BB5D9', 5); A.sekil(g, 'M-15-8H16V2H-15Z', '#C9D3E6', 4.5); A.cizgi(g, 'M-20-68V-82M-34-84H-6', 7); }
    function kap() { boya(); dam(); }
    return {
      boy: function () {
        var V = A.tuval(svg, [1240, 440], [480, 420]), d = V.dik; B.boy(V); Q = d ? { x: 20, y: 122, w: 440, b: 200, d: 330, c: 62, g: 27, uc: 88, k: .8 } : { x: 210, y: 128, w: 820, b: 220, d: 400, c: 66, g: 34, uc: 88, k: 1 }; Q.s = d ? [135, 305] : [300, 520]; Q.sz = d ? 90 : 110; h = d ? 4 : 5; nx = Math.round(Q.w / h); h = Q.w / nx; ny = Math.round(Q.d / 5); wc.width = nx; wc.height = ny; wg = wc.getContext('2d'); im = wg.createImageData(nx, ny);
        on = el('path', { fill: '#A9CDF2' }, svg); el('path', { d: 'M' + Q.x + ' ' + Q.y + 'H' + (Q.x + Q.w) + 'V' + (Q.y + Q.b + Q.c) + 'H' + Q.x + 'Z', fill: 'none', stroke: R.ink, 'stroke-width': 5, 'stroke-linejoin': 'round' }, svg); onc = A.cizgi(svg, '', 4, R.mavi); /* iki top: birinin olduğu yere iki dalga hep birlikte, ötekine hep ters gelir */
        yuzen = [[Q.s[1], 1], [Q.s[0], -.5]].map(function (z) { var x = z[1] < 0 ? Q.s[0] - 200 : (Q.s[0] + Q.s[1]) / 2, u = x; for (; u < x + 400; u += .5) if (Math.hypot(u - Q.s[0], Q.d - Q.sz) - Math.hypot(u - Q.s[1], Q.d - Q.sz) >= z[1] * LAM) break; var e = el('circle', { cx: Q.x + u, r: d ? 11 : 13, fill: '#fff', stroke: R.ink, 'stroke-width': 4 }, svg); e.x = u; return e; }); damla = [0, 1].map(function () { return A.sekil(svg, 'M0-13C4-6 8-2 8 4A8 8 0 0 1-8 4C-8-2-4-6 0-13Z', R.mavi, 3); }); musluk(Q.x + Q.s[0], Q.k); musluk(Q.x + Q.s[1], Q.k); kap();
      },
      git: function (k, canli) { if (!k) { t = A.az ? 9 : 2.2; t2 = -9; } else if (canli) { t2 = t - Math.ceil((t + .35) * F) / F; gost = true; A.beklet(); } else { t = 12; t2 = 12; } kap(); },
      kare: function (dt) { if (A.az && !A.k) return; t += dt; if (t2 > -5) t2 += dt; if (gost && t2 > 5.6) { gost = false; A.goster(); } if (t > 400) { t -= 300 / F; if (t2 > 0) t2 -= 300 / F; } kap(); }
    };
  });

  /* ---- 4. Tek kapı, iki kapı. Sonra çocuk kapıları açıp kapatır. Özetle dalgayı ilk kez gösterir ---- */
  A.sahne('kapi', function (kok) {
    var svg = resim(kok), B = Tuval(svg), L = [], elle = false, gor = 0;
    function hal() { L.forEach(function (D, i) { D.o.acik = i ? [1, 0, 1] : [1, 0, 0]; }); }
    function kapak(D) { return function (d) { if (!elle) return; D.o.acik[d] = D.o.acik[d] ? 0 : 1; D.degisti(); }; }
    return {
      boy: function () {
        var V = tuval(svg, [1240, 322, 400], [480, 400, 560]), eski = L.map(function (D) { return D.o.acik; }); B.boy(V); L = [0, 1].map(function (i) { var q = ekle(ikili(V, i, 0, [.36, .92, .44], [.42, 1, .55]), { ara: .3, gen: .06, lam: .06, oran: 330, acik: eski[i] || (i ? [1, 0, 1] : [1, 0, 0]) }), D; q.kapak = function (z) { kapak(D)(z); }; D = Deney(B, svg, q); D.dalga = 0; return D; });
        K.sahne.kapi = L; dokun(); ciz(B, L);
      }, cik: function () { elle = false; gor = 0; hal(); },
      git: function (k, canli) {
        if (k < 2) { elle = false; gor = 0; hal(); L.forEach(function (D) { D.degisti(); D.ka = D.o.acik.map(function (v) { return v ? 0 : 1; }); D.oynar(); D.temizle(); D.dur(); if (k) { D.basla('cok'); D.s = canli ? .8 : 9; if (!canli) D.hazir(D.cap); } }); }
        else { elle = true; if (L[0].mod !== 'cok') L.forEach(function (D) { D.basla('cok'); D.hazir(D.cap); }); if (k === 2 && !canli) gor = 0; if (k === 3 && !canli) gor = 1; } dokun(); ciz(B, L);
      },
      kare: function (dt) { gor = sinir(gor + (A.k === 3 ? dt : -dt) * 1.1, 0, 1); L.forEach(function (D) { D.dalga = gor; D.adim(dt); }); ciz(B, L); }
    };
    function dokun() { L.forEach(function (D) { [0, 2].forEach(function (d) { D.kapaklar['b' + d].style.display = elle ? '' : 'none'; D.kapaklar.kapak[d].style.opacity = elle || !D.o.acik[d] ? 1 : 0; ver(D.kapaklar.kapak[d], { fill: elle ? R.tut : '#5B6E94' }); }); }); }
  });

  /* ---- 5. Kapıların arası ve dalga boyu. Çocuk iki deneyde ikisini de ayarlar ---- */
  A.sahne('boyu', function (kok) {
    var svg = resim(kok), B = Tuval(svg), L = [], elle = false, ayar = hazir(), kol = [];
    function hazir() { return [{ ara: .16, lam: .06 }, { ara: .36, lam: .06 }]; }
    function koy(i, k, v) { var a = ayar[i], en = k === 'ara' ? [.12, .46, .02] : [.03, .1, .005]; v = Math.round(sinir(v, en[0], en[1]) / en[2]) * en[2]; if (Math.abs(v - a[k]) < 1e-6) return; a[k] = v; L[i].o[k] = v; L[i].degisti(); kolCiz(i); }
    function kolCiz(i) { var D = L[i], k = kol[i], x = D.X(D.o.XW) - k.u, y = D.Y(-D.o.ara / 2); ver(k.ara, { transform: 'translate(' + x + ' ' + y + ')' }); ver(k.cizgi, { d: 'M' + x + ' ' + y + 'H' + D.X(D.o.XW) }); ver(k.lam, { transform: 'translate(' + (k.x0 + (k.x1 - k.x0) * (D.o.lam - .03) / .07) + ' ' + k.y + ')' }); ver(k.dolu, { d: 'M' + k.x0 + ' ' + k.y + 'H' + (k.x0 + (k.x1 - k.x0) * (D.o.lam - .03) / .07) }); }
    return {
      boy: function () {
        var V = tuval(svg, [1240, 322, 400], [480, 430, 580]), d = V.dik; B.boy(V); kol = []; L = [0, 1].map(function (i) { return Deney(B, svg, ekle(ikili(V, i, d ? 46 : 54, [.42, 1, .46], [.46, 1.05, .55]), { ara: ayar[i].ara, gen: .05, lam: ayar[i].lam, oran: 330, dalga: 1 })); });
        L.forEach(function (D, i) {
          var k = kol[i] = {}, g = k.g = el('g', { 'class': 'kol' }, svg), r = d ? 15 : 18, par = Math.max(d ? 30 : 34, V.par * .6), H = D.o.H; k.u = d ? 38 : 46; k.y = D.Y(.5) + (d ? 32 : 38); k.x0 = D.X(d ? .56 : .62); k.x1 = D.X(D.o.XW + D.o.XL + D.o.PW) - r; k.cizgi = A.cizgi(g, '', 6, R.tut);
          A.yazi(g, k.x0 - r - 10, k.y + 10, 'dalga boyu', { b: d ? 24 : 28, yer: 'end', k: 600 }); A.cizgi(g, 'M' + k.x0 + ' ' + k.y + 'H' + k.x1, 9, '#C9D3E6'); k.dolu = A.cizgi(g, '', 9, R.mavi); k.lam = tutamak(g, r, par); k.ara = tutamak(g, r, par, 'dikey'); var fark = 0;
          A.tut(svg, k.ara, { ad: (i ? 'Sağdaki' : 'Soldaki') + ' kapıların arası', al: function (x, y) { fark = y ? y - D.Y(-D.o.ara / 2) : 0; }, cek: function (x, y) { koy(i, 'ara', -(y - fark - D.o.y) / H * 2); }, tus: function (q) { koy(i, 'ara', ayar[i].ara + q * .02); } });
          A.tut(svg, k.lam, { ad: (i ? 'Sağdaki' : 'Soldaki') + ' dalga boyu', cek: function (x) { koy(i, 'lam', .03 + .07 * (x - k.x0) / (k.x1 - k.x0)); }, tus: function (q) { koy(i, 'lam', ayar[i].lam + q * .005); } }); kolCiz(i);
        }); K.sahne.boyu = L; gorun(); ciz(B, L);
      }, cik: function () { elle = false; ayar = hazir(); },
      git: function (k, canli) {
        if (k < 2) { elle = false; ayar = hazir(); L.forEach(function (D, i) { D.o.ara = ayar[i].ara; D.o.lam = ayar[i].lam; D.degisti(); D.temizle(); D.dur(); D.bekleyen = !k; if (k) { D.basla('cok'); if (!canli) D.hazir(D.cap); } kolCiz(i); }); } else { elle = true; L.forEach(function (D) { D.bekleyen = false; if (D.mod !== 'cok') { D.basla('cok'); D.hazir(D.cap); } }); } gorun(); ciz(B, L);
      },
      kare: function (dt) { L.forEach(function (D) { D.adim(dt); }); ciz(B, L); }
    };
    function gorun() { kol.forEach(function (k) { k.g.style.display = elle ? '' : 'none'; }); }
  });

  /* ---- 6. Tek tek: Bir elektronun dalgası iki kapıdan da geçer, ekranda tek nokta çıkar. Sonra hep tek tek, ama film gitgide hızlanır: Önce her dalga ayrı ayrı görünür; seçilemeyecek kadar çabuklaşınca yalnız noktalar kalır. Tepeleri yürüyen sürekli dalga burada hiç çizilmez, "hepsini birden yolladılar" sanılmasın ---- */
  A.sahne('tane', function (kok) {
    var svg = resim(kok), B = Tuval(svg), D, yazi, t = 0, n = 0, hd = 1, ya = 0, IRI = .027, SON = 5.4;
    function surat() { return .85 * Math.pow(1.25, n); }
    function tempo() { var h = A.k > 1 ? surat() : .55; D.o.hiz = h; D.o.ol = Math.min(1, 1.2 / h); D.o.ara3 = .15 * D.o.ol; hd = sinir((SON - h) / 3, 0, 1); }
    /* dalgaların izi "Özetle" ile belirir: önce şeritleri yalnız noktalar göstersin */
    function film(son) { D.basla('cok'); D.s = 9; D.ag = [1, 0, 1]; D.iz = 1; hd = son && A.k === 3 ? 1 : 0; t = son ? 9 : 0; if (son) { D.dalga = hd; D.doldur(D.cap * .8); } }
    function az() { return D.say() < 260; }                                                                          // erken basılırsa söz, şeritler görününce açılır
    return {
      boy: function () {
        var V = tuval(svg, [1240, 340, 430], [480, 320, 420]), d = V.dik, H = d ? Math.min(236, V.h - 62) : V.h - 66; B.boy(V); D = K.sahne.tane = Deney(B, svg, { x: d ? 58 : 620 - 1.045 * H + .13 * H, y: (V.h - 42) / 2, H: H, XW: d ? .32 : .5, XL: d ? .84 : 1.2, PW: d ? .4 : .46, ara: .3, gen: .055, lam: .06, dalga: 1 }); yazi = A.yazi(svg, D.X((D.o.XW + D.o.XL) / 2), D.Y(.5) + (d ? 34 : 42), 'hızlandırılmış çekim', { b: d ? 24 : 30, k: 600 });
        D.o.bitti = function () { if (A.k === 1) { D.bekler = true; A.goster(); return; } n++; if (surat() > SON) film(); else tempo(); }; irilik(D, IRI * H); ciz(B, [D]);
      },
      git: function (k, canli) {
        if (canli && k === 3) { if (D.mod === 'tek') { n = Math.max(n, 6); tempo(); } else hd = az() ? 0 : 1; if (az()) A.beklet(); return; }
        if (k < 2 || !canli) { D.temizle(); D.dalga = 1; D.kal = k === 1 ? 1 : 0; } n = 0; D.iz = 0; D.bekler = false; tempo();
        if (!k) D.dur(); else if (k > 1 && !canli) film(true); else { if (k === 1 || D.mod !== 'tek' || !D.tek()) D.basla('tek'); if (k === 1) { if (canli) A.beklet(); else { D.doldur(1); D.nokta[0].p = 1; D.bekler = true; } } }
        irilik(D, IRI * D.o.H); ya = k > 1 && !canli ? 1 : 0; ver(yazi, { opacity: ya }); ciz(B, [D]);
      },
      kare: function (dt) {
        if (D.mod === 'cok') { t += dt; D.o.oran = Math.min(420, 3.5 + 5 * t + 3 * t * t * t); } D.dalga = yaklas(hd, D.dalga, dt, .3); if (A.k > 1) D.kal = Math.max(0, D.kal - dt / .4); irilik(D, IRI * D.o.H, dt);
        ya = sinir(ya + (A.k > 1 && (n > 1 || D.iz) ? dt : -dt) / .4, 0, 1); ver(yazi, { opacity: ya }); D.adim(dt); if (A.k === 3 && !az()) { hd = 1; if (A.bekler) A.goster(); } ciz(B, [D]);
      }
    };
  });

  /* ---- 7. Hangi kapıdan geçtiği kaydedilirse: solda bekçi yok, sağda her kapıda bekçi ---- */
  A.sahne('bekci', function (kok) {
    var svg = resim(kok), B = Tuval(svg), L = [];
    function az() { return L[0].say() < 300; }                                                                        // erken basılırsa söz, şeritler görününce açılır
    return {
      boy: function () {
        var V = tuval(svg, [1240, 322, 400], [480, 430, 580]), d = V.dik; B.boy(V); L = [0, 1].map(function (i) { var D = Deney(B, svg, ekle(ikili(V, i, d ? 34 : 44, [.42, 1, .46], [.46, 1.05, .55]), { ara: .3, gen: .055, lam: .06, oran: 330, dalga: 1, bekci: i ? [1, 0, 1] : [0, 0, 0] })); A.yazi(svg, D.X((D.o.XW + D.o.XL + D.o.PW - .13) / 2), D.Y(.5) + (d ? 32 : 42), i ? 'bekçi var' : 'bekçi yok', { b: d ? 26 : 32, k: 700 }); return D; }); K.sahne.bekci = L; ciz(B, L);
      },
      git: function (k, canli) { if (canli && k === 2) { if (az()) A.beklet(); return; } L.forEach(function (D) { D.temizle(); D.dur(); D.bekleyen = !k; if (k) { D.basla('cok'); if (!canli) D.hazir(D.cap); } }); ciz(B, L); },
      kare: function (dt) { L.forEach(function (D) { D.adim(dt); }); if (A.k === 2 && A.bekler && !az()) A.goster(); ciz(B, L); }
    };
  });

  /* ---- 8 ve 10. Kendi deneyini kur. Birim ekranın boyudur: her ekranda aynı deney aynı şeridi verir; yalnız ölçek, kaynağın yeri ve ekranın eni değişir ---- */
  var UZ0 = .35, UZ1 = 1.15, GEN = .16;
  /* Görev, lambası yanan bir deneyle açılır: Sönük lambaya bakan çocuk ne istendiğini anlamaz. Tahtadaki görev ekranı ve göreve giden telefon bağlantısı biraz bekler, kendi başlar */
  var kurSahne = A.sahne; A.sahne = function (ad, kur) {
    if (ad !== 'gorev' && !(ad === 'telefon' && /&gorev=/.test(location.search))) return kurSahne(ad, kur);
    kurSahne(ad, function (kok) { var h = kur(kok), git = h.git; h.git = function (k, canli) { if (git) git(k, canli); if ($('.alan', kok).hidden) return; var T = A.sonAlan; A.sonra(.8, function () { T.basla(); }); }; return h; });
  };
  A.deneme({
    ad: 'Elektron kaynağı, kapılı duvar ve ekran', bas: 'Yolla', dur: 'Temizle',
    sorular: ['Kendi deneyini kur. Kurcala, bak ne oluyor.', 'Ekranda tam üç şerit olsun. Kaç yol bulursun?', 'Lamba sönük olsun, kapı kapatınca yansın. Olur mu?', 'Kapılar açık kalsın, şeritler gitsin. Olur mu?', 'Arkadaşına deney kur: Ekranda ne çıkar?'],
    kur: { kapi: 2, ara: .3, gen: .05, lam: .055, uzak: .9, bekci: 0, lamba: -.16, tek: 0 },
    kod: [['kapi', 1, 3, 1], ['ara', .2, .6, .02], ['gen', .03, GEN, .01], ['lam', .03, .1, .005], ['uzak', UZ0, UZ1, .05], ['bekci', 0, 2, 1], ['lamba', -.45, .45, .01], ['tek', 0, 1, 1]],
    ayar: [{ ad: 'Kapı', k: 'kapi', sec: ['', '1', '2', '3'] }, { ad: 'Bekçi', k: 'bekci', sec: ['yok', 'bir kapıda', 'her kapıda'] }, { ad: 'Elektronlar', k: 'tek', sec: ['bol bol', 'tek tek'] }],
    kipirda: function (T) { return function (k) { T.sahne.kip = k * .12; T.sahne.yerles(); }; },          // yalnız çizim kıpırdar, durum değişmez
    sahne: function (T) {
      var D = T.D, G, svg, B, E, kat = {}, S = T.sahne = { kip: 0 }, sur = 0, onceki = null, sonDeg = 0, saat = 0, isik = 0, hedef = 0;
      function acik() { return [[1, 0, 0], [1, 0, 1], [1, 1, 1]][D.kapi - 1]; }
      function bekci() { return D.bekci === 2 ? [1, 1, 1] : D.bekci ? [1, 0, 0] : [0, 0, 0]; }
      function fizik(o) { o = o || {}; o.ara = D.ara; o.gen = D.gen; o.lam = D.lam; o.XL = D.uzak; o.acik = acik(); o.bekci = bekci(); return o; }
      /* sınama için: ekrandaki dağılım, şerit sayısı, lambanın payı */
      S.hesap = function () { var o = fizik(), d = dagilim({ y: [-o.ara / 2, 0, o.ara / 2], w: o.gen, lam: o.lam, XL: o.XL, acik: o.acik, bekci: o.bekci }); return { serit: serit(d), lamba: pay(d, D.lamba), T: d.T, S: d }; };
      S.deney = function () { return E; }; S.isik = function () { return isik; }; S.onceki = function () { return onceki; };
      S.denetle = function (Y) { return Y.kapi >= 1 && Y.gen <= Y.ara / 2 - .0099; };
      /* kapılar iç içe geçmez: genişleyen kapı ötekileri iter, yaklaşan kapılar daralır */
      function sigsin(k) { if (D.gen <= D.ara / 2 - .0099) return; if (k === 'gen') T.koy('ara', Math.ceil((D.gen + .01) * 100 - 1e-6) / 50); else T.koy('gen', Math.floor(D.ara * 50 - 1 + 1e-6) / 100); }
      S.degis = function (k) { if (!D.kapi) D.kapi = 1; if (!k) onceki = null; if (T.gidiyor && k) sur = 1; };
      /* sürerken ayar değişir: elektronlar kesilmez, eski noktalar söner, yenileri gelir. Eski ekran gri iz olarak yanda kalır */
      function canli(k) { sigsin(k); if (T.gidiyor) { sakla(); fizik(E.o); E.degisti(); S.yerles(); T.ayarYaz(); } else T.hazir(); }
      function sakla() { if (saat - sonDeg > .9) { var L = E.nokta.filter(function (n) { return !n.o; }); if (L.length > 60) { onceki = L.slice(-900).map(function (n) { return [n.x, n.y]; }); oncekiCiz(); } } sonDeg = saat; }
      function oncekiCiz() { var d = '', r = Math.max(1, E.r * .85); (onceki || []).forEach(function (n) { d += 'M' + (G.ox + (n[0] - .5) * G.ow - r).toFixed(1) + ' ' + (E.Y(n[1])).toFixed(1) + 'h' + (2 * r).toFixed(1); }); ver(kat.iz, { d: d, 'stroke-width': 2 * r }); kat.onceki.style.display = onceki ? '' : 'none'; }
      S.boy = function (g, s) {
        G = g; svg = s; if (!B) B = Tuval(svg); B.boy({ w: G.en, h: G.h }); if (E) onceki = onceki || null; G.alt = 2 * G.r + 10; var kol = G.ince ? sinir(G.en * .2, 134, 190) : 50 + G.yazi * 8.6, W0 = 2.4; G.H = Math.min((G.h - G.alt - 12) / 1.06, (G.en - kol) / W0); var bos = sinir((G.en - kol) / G.H - W0, 0, .5), XW = .3 + bos * .36, PW = .34 + bos * .3; G.sag = G.ince ? 10 : 24; G.ow = .15 * G.H; G.ox = G.en - G.sag - Math.max(G.ow / 2, G.yazi * 1.8); G.x = G.ox - G.ow / 2 - .06 * G.H - (XW + UZ1 + PW + .2) * G.H; G.y = 6 + G.H * .53 + Math.max(0, G.h - G.alt - 12 - 1.06 * G.H) / 2; G.kol = G.x - .13 * G.H; kat = {};
        E = Deney(B, svg, fizik({ x: G.x, y: G.y, H: G.H, XW: XW, XM: UZ1, PW: PW, yuva: [1, 1, 1], dalga: 1, oran: 380, hiz: .7, vur: function (y) { if (Math.abs(y - D.lamba) < .018) isik = 1; } })); E.kapaklar.g.setAttribute('class', 'deney');
        /* önceki ekran */
        kat.onceki = el('g', {}, svg); el('rect', { x: G.ox - G.ow / 2, y: E.Y(-.5), width: G.ow, height: G.H, fill: '#EEF2F8', stroke: '#8C9BB5', 'stroke-width': G.ince ? 2 : 3 }, kat.onceki); kat.iz = el('path', { fill: 'none', stroke: '#7A89A6' }, kat.onceki); A.yazi(kat.onceki, G.ox, E.Y(.5) + G.yazi * 1.5, 'önceki', { b: G.yazi, renk: '#5B6884' });
        /* lamba: ekranın iki çizgi arasındaki yerine elektron düştükçe yanar */
        var kl = T.kilitli('lamba'); kat.goz = el('rect', { fill: 'none', stroke: '#fff', 'stroke-width': G.ince ? 1.6 : 2.5 }, svg); kat.lamba = el('g', { 'class': 'lamba' }, svg); var r = G.rl = Math.max(G.ince ? 12 : 16, G.H * .065); el('circle', { r: Math.max(25, r + 6), fill: 'transparent' }, kat.lamba); A.kutu(kat.lamba, -r * 1.95, -r * .55, r * 1.2, r * 1.1, 2, kl ? '#8C9BB5' : R.tut, G.kalin * .8); kat.cam = el('circle', { r: r, stroke: R.ink, 'stroke-width': G.kalin * .8 }, kat.lamba); kat.tel = A.cizgi(kat.lamba, 'M' + -r * .46 + ' ' + r * .2 + 'L' + -r * .23 + ' ' + -r * .26 + 'L0 ' + r * .2 + 'L' + r * .23 + ' ' + -r * .26 + 'L' + r * .46 + ' ' + r * .2, G.ince ? 1.8 : 2.8, '#8C9BB5');
        if (!kl) { var fark = 0; T.tut(kat.lamba, { ad: 'Lamba', canli: true, al: function (x, y) { fark = y ? y - E.Y(D.lamba) : 0; }, cek: function (x, y) { if (T.koy('lamba', (y - fark - G.y) / G.H)) S.yerles(); }, tus: function (d) { if (T.koy('lamba', D.lamba - d * .02)) S.yerles(); } }); }
        /* ekranın ayağı bir rayda kayar */
        kat.ray = A.cizgi(svg, 'M' + E.X(XW + UZ0 + PW / 2) + ' ' + rayY() + 'H' + E.X(XW + UZ1 + PW / 2), G.ince ? 5 : 7, '#C9D3E6'); kat.ayak = A.cizgi(svg, '', G.ince ? 4 : 6); var f2 = 0; kat.uzak = T.kilitli('uzak') ? null : T.tutamak(svg, { yon: 'yatay', ad: 'Ekranın uzaklığı', canli: true, al: function (x) { f2 = x ? x - ekranX() : 0; }, cek: function (x) { if (T.koy('uzak', (x - f2 - G.x) / G.H - XW - PW / 2)) canli(); }, tus: function (d) { if (T.koy('uzak', D.uzak + d * .05)) canli(); } });
        /* kapıların arası: tutamak üst kapının yanında */
        kat.araC = A.cizgi(svg, '', G.ince ? 4 : 6); var f3 = 0; kat.ara = T.kilitli('ara') ? null : T.tutamak(svg, { yon: 'dikey', ad: 'Kapıların arası', canli: true, al: function (x, y) { f3 = y ? y - E.Y(-D.ara / 2) : 0; }, cek: function (x, y) { if (T.koy('ara', -(y - f3 - G.y) / G.H * 2)) canli('ara'); }, tus: function (d) { if (T.koy('ara', D.ara + d * .02)) canli('ara'); } });
        kat.kay = [kaydir('lam', 'dalga boyu', .03, .1, R.mavi, G.y - G.H * .24, .005), kaydir('gen', 'kapı genişliği', .03, GEN, '#5B6E94', G.y + G.H * .2, .01)];
      };
      function rayY() { return E.Y(.53) + G.r + 5; } function ekranX() { return E.X(E.o.XW + D.uzak + E.o.PW / 2); }
      /* soldaki kızaklar */
      function kaydir(k, ad, a, b, renk, y, adim) {
        var x0 = (G.ince ? 16 : 44) + G.r * .8, x1 = Math.max(x0 + 50, Math.min(G.kol - G.r - (G.ince ? 8 : 34), x0 + 300)), q = {}, kl = T.kilitli(k), g = el('g', { 'class': 'tutamak' }, svg); A.yazi(svg, x0 - G.r * .8, y - G.r - G.yazi * .5, ad, { b: G.yazi, yer: 'start', k: 600 }); el('rect', { x: x0 - G.r, y: y - 24, width: x1 - x0 + 2 * G.r, height: 48, fill: 'transparent' }, g); A.cizgi(g, 'M' + x0 + ' ' + y + 'H' + x1, G.ince ? 6 : 9, '#C9D3E6'); q.dolu = A.cizgi(g, '', G.ince ? 6 : 9, renk);
        if (kl) q.top = A.cizgi(g, 'M0-8V8', G.ince ? 4 : 6); else { q.top = el('circle', { r: G.r * .82, stroke: R.ink, 'stroke-width': G.ince ? 2.5 : 4 }, g); T.tut(g, { ad: ad, canli: true, esik: 0, cek: function (x) { if (T.koy(k, a + (b - a) * (x - x0) / (x1 - x0))) canli(k); }, tus: function (d) { if (T.koy(k, D[k] + d * adim)) canli(k); } }); } q.ciz = function () { var x = x0 + (x1 - x0) * (D[k] - a) / (b - a); ver(q.top, { transform: 'translate(' + x.toFixed(1) + ' ' + y + ')' }); ver(q.dolu, { d: 'M' + x0 + ' ' + y + 'H' + x.toFixed(1) }); }; return q;
      }
      S.yerles = function () {
        if (!E) return; var o = E.o; o.ara = D.ara + S.kip; E.yer2(); o.ara = D.ara; var ya = E.Y(-(D.ara + S.kip) / 2), xa = E.X(o.XW), u = Math.min(o.XW * .55 * G.H, 60); if (kat.ara) kat.ara.yer(xa - u, ya); ver(kat.araC, { d: kat.ara ? 'M' + (xa - u) + ' ' + ya + 'H' + (xa - G.H * .02) : '' }); if (kat.uzak) kat.uzak.yer(ekranX(), rayY()); ver(kat.ayak, { d: 'M' + ekranX() + ' ' + E.Y(.5) + 'V' + rayY() });
        var xp = E.X(o.XW + D.uzak); ver(kat.goz, { x: xp + 2, y: E.Y(D.lamba - .018), width: o.PW * G.H - 4, height: .036 * G.H }); ver(kat.lamba, { transform: 'translate(' + (xp + o.PW * G.H + G.rl * 2.05) + ' ' + E.Y(D.lamba) + ')' }); kat.kay.forEach(function (q) { q.ciz(); }); hedef = sinir((S.hesap().lamba - .09) * 1.35, 0, 1);
      };
      S.hazir = function () {
        if (sur === 1) { sur = 2; T.basla(); return; } if (sur === 2) return; if (T.son || E.nokta.length) sakla(); fizik(E.o); E.temizle(); E.dur(); E.bekleyen = true; E.ka = E.o.acik.map(function (v) { return v ? 0 : 1; }); E.hesap(); S.yerles(); oncekiCiz(); isik = 0; lamba();
      };
      S.basla = function () { if (sur) { sur = 0; sakla(); fizik(E.o); var m = D.tek ? 'tek' : 'cok'; if (E.mod !== m) { E.basla(m); E.s = 9; } E.bekler = false; E.degisti(); S.yerles(); return; } E.bekleyen = false; E.basla(D.tek ? 'tek' : 'cok'); E.s = E.o.XW; };
      function lamba() { var k = isik, a = [70, 80, 104], b = [255, 201, 60]; ver(kat.cam, { fill: 'rgb(' + a.map(function (v, i) { return Math.round(v + (b[i] - v) * k); }).join() + ')' }); ver(kat.tel, { stroke: k > .5 ? R.ink : '#C9D3E6' }); }
      S.ciz = function () { if (E) { S.yerles(); ciz(B, [E]); } };
      S.kare = function (dt) { saat += dt; if (E.mod === 'tek') irilik(E, Math.max(.014 * G.H, 2.6), dt); else E.o.iri = 0; E.adim(dt); isik = E.mod === 'cok' ? yaklas(E.s > E.o.XW + E.o.XL && E.S.T ? hedef : 0, isik, dt, .22) : Math.max(0, isik - dt / 1.1); lamba(); ciz(B, [E]); };
      return S;
    }
  }, { gorev: { soru: 'Kapılara dokunmadan lambayı nasıl söndürürsün?', kur: { lamba: -.16 }, kilit: ['kapi', 'ara', 'gen', 'lamba', 'tek'] } }); A.sahne = kurSahne;

  /* ---- 9. Mikroskop: Aynı virüse ışıkla ve elektronla bakılır. Her nokta, virüsten gelen tek bir tanedir; dalga boyu ne kadarsa yeri o kadar belirsizdir ---- */
  A.sahne('mikroskop', function (kok) {
    var svg = resim(kok), B = Tuval(svg), Q, L = [[], []], t = 0, TOP = 2600, DIK = 13;
    /* virüsün üstünden rastgele bir yer: zar, iç, dikenler */
    function virus() { var a = rnd() * 2 * PI, u = rnd(), r; if (u < .3) r = .172 + .022 * rnd(); else if (u < .5) { r = .165 * Math.sqrt(rnd()); } else { a = (Math.floor(rnd() * DIK) + .5) / DIK * 2 * PI; if (u < .68) { r = .19 + .06 * rnd(); a += (rnd() - .5) * .05; } else { var b = rnd() * 2 * PI, q = .021 * Math.sqrt(rnd()); return [.262 * Math.cos(a) + q * Math.cos(b), .262 * Math.sin(a) + q * Math.sin(b)]; } } return [r * Math.cos(a), r * Math.sin(a)]; }
    function gurultu() { return Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(2 * PI * rnd()); }
    function at(i) { var p, s = i ? .0035 : .3, k = 0; do p = virus().map(function (v) { return v + gurultu() * s; }); while ((Math.abs(p[0]) > Q.w / Q.h / 2 - .015 || Math.abs(p[1]) > .485) && k++ < 40); if (k < 40) L[i].push(p); }
    var cizili = [0, 0];                                                                                              // kaçı çizildi: her karede yalnız yeni noktalar eklenir
    function cizK(bastan) { var g = B.g; if (bastan || B.degisti()) { g = B.sil(); g.fillStyle = R.ink; Q.p.forEach(function (P) { g.fillRect(P[0], P[1], Q.w, Q.h); }); cizili = [0, 0]; } [0, 1].forEach(function (i) { var P = Q.p[i], r = Math.max(1.2 / B.s, Q.h * .0052), n = L[i].length; if (n <= cizili[i]) return; g.beginPath(); for (; cizili[i] < n; cizili[i]++) { var p = L[i][cizili[i]], x = P[0] + Q.w / 2 + p[0] * Q.h, y = P[1] + Q.h / 2 + p[1] * Q.h; g.moveTo(x + r, y); g.arc(x, y, r, 0, 6.2832); } g.fillStyle = i ? TANE : '#fff'; g.fill(); }); }
    K.sahne.mikroskop = L;
    return {
      boy: function () {
        var V = tuval(svg, [1240, 380, 470], [480, 420, 560]), d = V.dik; B.boy(V); var h = d ? (V.h - 124) / 2 : V.h - 84, w = d ? 440 : 500; Q = { w: w, h: h, p: d ? [[20, 50], [20, V.h / 2 + 50]] : [[90, 76], [650, 76]] };
        Q.p.forEach(function (P, i) { el('rect', { x: P[0], y: P[1], width: w, height: h, fill: 'none', stroke: R.ink, 'stroke-width': 5 }, svg); A.yazi(svg, P[0], P[1] - (d ? 14 : 24), i ? 'elektron' : 'ışık', { b: d ? 26 : 32, k: 700, yer: 'start' }); var x0 = P[0] + (d ? 120 : 170), y = P[1] - (d ? 23 : 35), a = d ? 11 : 16, lam = i ? (d ? 7 : 9) : (d ? 250 : 270), yol = '', x; for (x = 0; x <= w - (d ? 120 : 170); x += i ? .8 : 5) yol += (x ? 'L' : 'M') + (x0 + x).toFixed(1) + ' ' + (y - a * Math.sin(2 * PI * x / lam)).toFixed(1); A.cizgi(svg, yol, i ? 2.4 : 6, R.mavi); }); cizK(true);
      },
      git: function (k, canli) { if (!k) L[1].length = 0; if (!canli) { t = 0; L[0].length = 0; L[1].length = 0; while (L[0].length < TOP) at(0); if (k) while (L[1].length < TOP) at(1); } else if (k === 1) L[1].length = 0; cizK(true); },
      kare: function (dt) { t += dt; [0, 1].forEach(function (i) { if (i && !A.k) return; var n = Math.min(TOP - L[i].length, Math.ceil((8 + L[i].length * .9) * dt)); while (n-- > 0) at(i); }); cizK(); }
    };
  });

  /* ---- 11. Kapanış: cevap resmin kendisi. Elektronlar tek tek gelir ---- */
  A.sahne('kapanis', function (kok) {
    var svg = resim(kok), B = Tuval(svg), D;
    return {
      boy: function () { var V = tuval(svg, [1366, 300, 560], [480, 300, 460]), d = V.dik, H = d ? 224 : Math.min(V.h - 146, 366); B.boy(V); D = K.sahne.kapanis = Deney(B, svg, { x: d ? 76 : 683 - 1.62 * H, y: d ? 130 : 28 + H / 2, H: H, XW: d ? .32 : .72, XL: d ? .84 : 1.9, PW: d ? .44 : .62, ara: d ? .3 : .34, gen: .055, lam: d ? .06 : .05, dalga: 1, hiz: .55, iri: .5, ara3: .3, kaba: 1 / 150 }); },
      git: function () { D.temizle(); D.basla('tek'); D.doldur(Math.round(D.cap * .25)); if (A.az) { D.bekler = true; D.doldur(Math.round(D.cap * .4)); } ciz(B, [D]); },
      kare: function (dt) { D.adim(dt); ciz(B, [D]); }
    };
  });

  $('#phet').onclick = function () { A.ac({ baslik: 'PhET: Dalga Girişimi', phet: 'https://phet.colorado.edu/sims/html/wave-interference/latest/wave-interference_tr.html' }); };
  A.basla({ dosya: '__AD__', yol: ['Giriş', 'Kavramlar', 'Deney', 'Tartışma'] });
})();

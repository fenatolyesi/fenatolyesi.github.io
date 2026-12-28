/* Sarkaç ve yay: slaytların sahneleri. Yerleri ve sözleri ders/salinim.html içinde.
   Hesap metre ve saniyeyledir, zaman gerçektir (1 metrelik ip 2 saniyede bir gidip gelir). Mavi soldaki, kırmızı sağdaki düzendir; kâğıttaki çizgi, onu bırakan düzenin rengindedir. Sarı ok hızdır. */
(function () {
  'use strict';
  var A = window.Sunum, R = A.renk, el = A.el, ver = A.ver, $ = A.$, RAD = Math.PI / 180, YER = 9.8, ADIM = 1 / 480;
  var YERLER = [{ g: 9.8, gok: '#F7F9FC', toprak: '#D8E2EF' }, { g: 3.69, gok: '#FBE9DE', toprak: '#E0A582' }, { g: 1.62, gok: '#E4E6ED', toprak: '#B4B9C7' }];
  var RENK = [R.mavi, R.kirmizi], SOLUK = '#B9C5DA', TAHTA = '#DDB07A', BOS = '#F7F9FC';
  var resim = function (kok) { return $('.resim svg', kok); };
  function ekle() { var s = {}; Array.prototype.forEach.call(arguments, function (o) { for (var k in o) s[k] = o[k]; }); return s; }
  function kopya(o) { return JSON.parse(JSON.stringify(o)); }
  /* pencerenin ölçüsü değişince resim yalnız ekranın biçimi (geniş, yan telefon, dik telefon) değiştiyse baştan kurulur, yoksa süren hareket kesilirdi; dokunma alanları her ölçüde yeniden ayarlanır */
  function bicim(f, svg) { var son = null; return function () { var y = A.dik() ? 2 : A.dar() ? 1 : 0; if (y !== son) { son = y; f(); } if (svg) dokun(svg); }; }
  function piksel(svg) { var m = svg.getScreenCTM(); return m && Math.hypot(m.a, m.b) || 1; }                                    // resmin bir birimi ekranda kaç piksel
  function dokun(svg) { var y = 23 / piksel(svg); Array.prototype.forEach.call(svg.querySelectorAll('.dok'), function (e) { var h = Math.max(y, +e.getAttribute('data-r')); ver(e, e.tagName === 'circle' ? { r: h } : { y: -h, height: 2 * h }); }); }
  function yerles(g, x, y, a) { ver(g, { transform: 'translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ')' + (a ? ' rotate(' + a.toFixed(3) + ')' : '') }); }

  /* ================= hesap =================
     q = { t: 0 sarkaç, 1 yay; L: 0,2..1; m: 1..4 ağırlık; c: 1..10 ne kadar çekildiği }. Sarkaçta L ipin boyudur (metre).
     Yayda L aynı telden kesilen yayın boyunu seçer: yarısı iki kat serttir, ağırlık onu boyuyla orantılı uzatır. Bir ağırlık yayı kendi boyunun ESNE katı kadar uzatır.
     Yayın ritmi, boyu (ağırlık sayısı x (1/36 + L/9)) metre olan sarkacınkiyle aynıdır: 4 ağırlık L .2, 3 ağırlık L .35, 2 ağırlık L .65 üçü de .2 metrelik ipe tam eşittir, çizgiler dakikalarca kaymaz.
     ESNE'deki 1,017 bunun 7 basamak (21 derece) çekilmiş sarkaçta tutması içindir: Çok çekilen sarkaç yüzde bire yakın geç kalır. */
  var ACI = 3 * RAD, DISK = .06, EN = .25, TAM = 1.33, ESNE = .4 * 1.017;    // TAM: hiçbir düzenin aşamayacağı en alt nokta (metre), bkz. sinama/ders-salinim.js
  function yayBoy(L) { return (1 / 36 + L / 9) / .4; }
  function olc(q, g) {
    if (!q.t) return { w2: g / q.L, sarkma: 0, genlik: q.c * ACI, boy: q.L };
    var y = yayBoy(q.L), d = ESNE * q.m * y, s = d * g / YER; return { w2: YER / d, boy: y, sarkma: s, genlik: q.c / 10 * Math.min(.22, y * .6 + s, TAM - .012 - y - s - q.m * DISK) };          // yayın halkaları birbirine, ağırlık kâğıda değmesin
  }
  /* u: sarkaçta açı (sağa artı), yayda durduğu yerden aşağı uzaklık. sur: saniyede sönme payı */
  function Salinan(q, g, sur) {
    var o = olc(q, g), S = { q: q, o: o, u: q.t ? o.genlik : -o.genlik, v: 0, dur: false }; S.ilk = S.u; sur = sur || 0;
    function iv(u, v) { return -o.w2 * (q.t ? u : Math.sin(u)) - 2 * sur * v; }
    S.adim = function (h) {                                                  // ortadan geçtiyse adımın neresinde geçtiğini (0..1), geçmediyse -1 döndürür
      if (S.dur) return -1; var u = S.u; S.v += iv(S.u, S.v) * h / 2; S.u += S.v * h; S.v += iv(S.u, S.v) * h / 2; if (u * S.u > 0 || u === 0) return -1;
      if (Math.abs(S.v) / Math.sqrt(o.w2) < (q.t ? .0025 : .7 * RAD)) { S.dur = true; S.u = 0; S.v = 0; return -1; } return u / (u - S.u);
    };
    return S;
  }

  /* ================= çizim ================= */
  /* üst üste n ağırlık; (0, 0) ortası. s: resmin metresi */
  function agirlik(ust, n, s, renk, w) {
    var g = el('g', {}, ust), b = EN * s, h = DISK * s, i, y = -n * h / 2; A.cizgi(g, 'M0 ' + (y - h * .55) + 'V' + y, w * 1.3, renk === BOS ? SOLUK : R.ink);
    for (i = 0; i < n; i++) el('rect', { x: -b / 2, y: y + i * h, width: b, height: h, rx: h * .34, fill: renk, stroke: renk === BOS ? SOLUK : R.ink, 'stroke-width': w }, g); return g;
  }
  /* sarmal yay: arkadaki yarımlar koyu, öndekiler açık. ciz(x, y0, y1, n): n halka */
  function Yay(ust, r, w) {
    var c = Math.max(2, w * .7), y = [['#1B2544', w + c], ['#9AA3B8', w], ['#1B2544', w + c], ['#9AA3B8', w], ['#1B2544', w + c], ['#EDF0F6', w]].map(function (k) { return el('path', { fill: 'none', stroke: k[0], 'stroke-width': k[1], 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, ust); }), S = [], i; for (i = 0; i <= 8; i++) S.push([Math.cos(Math.PI * i / 8), Math.sin(Math.PI * i / 8)]);
    return { ciz: function (x, y0, y1, n) {
      var uc = Math.min(r * .8, (y1 - y0) * .14), a = y0 + uc, p = (y1 - uc - a) / n, e = Math.min(r * .32, p * .45), on = '', ar = '', i, k, f = function (v) { return v.toFixed(1); };
      for (i = 0; i < n; i++) for (k = 0; k <= 8; k++) { on += (k ? 'L' : 'M') + f(x - r * S[k][0]) + ' ' + f(a + p * (i + k / 16) + e * S[k][1]); ar += (k ? 'L' : 'M') + f(x + r * S[k][0]) + ' ' + f(a + p * (i + .5 + k / 16) - e * S[k][1]); }
      var u = 'M' + x + ' ' + f(y0) + 'V' + f(y0 + uc * .3) + 'L' + f(x - r) + ' ' + f(a) + 'M' + f(x - r) + ' ' + f(y1 - uc) + 'L' + x + ' ' + f(y1 - uc * .3) + 'V' + f(y1); [ar, ar, u, u, on, on].forEach(function (d, j) { ver(y[j], { d: d }); });
    } };
  }
  /* bir düzen: (x, y) asıldığı yer. kur(q, g) parçalarını, ciz(u) o andaki yerini çizer; ucu(u) ağırlığın ortasıdır */
  function Duzen(ust, x, y, s, renk, w) {
    var Z = {}, orta = el('path', { fill: 'none', stroke: '#8C9BB5', 'stroke-width': w * .8, 'stroke-dasharray': w * 1.6 + ' ' + w * 2.4, 'stroke-linecap': 'round' }, ust), g = el('g', {}, ust), q, o, yay, yuk, hs;
    Z.kur = function (Q, gr) {
      q = Q; o = olc(q, gr); hs = q.m * DISK / 2; g.textContent = ''; g.removeAttribute('transform'); yay = null;
      if (q.t) { var ym = y + (o.boy + o.sarkma + hs) * s, k = EN * s / 2; Z.sag = 'M' + (x + k * 2.3) + ' ' + ym + 'H' + (x + k * 1.2); Z.iki = Z.sag + 'M' + (x - k * 2.3) + ' ' + ym + 'H' + (x - k * 1.2); ver(orta, { d: Z.iki }); yay = Yay(g, .055 * s, w); yuk = agirlik(g, q.m, s, renk, w); }
      else { ver(orta, { d: 'M' + x + ' ' + y + 'V' + (y + (q.L + hs + .05) * s) }); A.cizgi(g, 'M0 0V' + (q.L - hs) * s, w * 1.1); yerles(agirlik(g, q.m, s, renk, w), 0, q.L * s); }
    };
    Z.ucu = function (u) { return q.t ? { x: x, y: y + (o.boy + o.sarkma + u + hs) * s, a: 0 } : { x: x + Math.sin(u) * q.L * s, y: y + Math.cos(u) * q.L * s, a: u }; };
    Z.halka = function () { return Math.max(3, Math.round(yayBoy(q.L) / .045)); };
    Z.ciz = function (u) { if (q.t) { var p = Z.ucu(u); yay.ciz(x, y, p.y - (hs + DISK * .5) * s, Z.halka()); yerles(yuk, p.x, p.y); } else yerles(g, x, y, -u / RAD); };
    Z.g = g; Z.orta = orta; return Z;
  }
  /* ritimlerin yazıldığı kâğıt: x0'dan x1'e uzanır, sola kayar; kafa: çizginin düştüğü yer. b: bir satırın boyu, hiz: saniyede kaç birim kaydığı */
  function Kagit(ust, x0, x1, y, b, n, kafa, hiz, o) {
    o = o || {}; var K = { t: 0, ilk: 0, iz: [], hiz: hiz, y: y, h: n * b + b * .5 }, w = o.w || 4, ara = -1, vur = [], g = el('g', {}, ust), i, H = K.h;
    el('rect', { x: x0, y: y, width: x1 - x0, height: H, fill: '#fff', stroke: R.ink, 'stroke-width': w * .8 }, g); var delik = el('path', { d: 'M' + x0 + ' ' + (y + b * .13) + 'H' + x1 + 'M' + x0 + ' ' + (y + H - b * .13) + 'H' + x1, fill: 'none', stroke: SOLUK, 'stroke-width': b * .1, 'stroke-linecap': 'round', 'stroke-dasharray': '0 ' + b * .7 }, g);
    var kesik = el('path', { fill: 'none', stroke: SOLUK, 'stroke-width': w * .7, 'stroke-dasharray': b * .14 + ' ' + b * .13 }, g), soluk = el('path', { fill: 'none', stroke: SOLUK, 'stroke-width': w * 1.3, 'stroke-linecap': 'round' }, g), yol = [], nokta = []; for (i = 0; i < n; i++) { yol.push(el('path', { fill: 'none', stroke: (o.renk || RENK)[i], 'stroke-width': w * 1.5, 'stroke-linecap': 'round' }, g)); K.iz.push([]); vur.push(0); }
    if (o.kafa !== false) { el('rect', { x: kafa - b * .24, y: y - b * .22, width: b * .62, height: H + b * .44, rx: b * .2, fill: '#fff', stroke: R.ink, 'stroke-width': w }, g); for (i = 0; i < n; i++) nokta.push(el('circle', { cx: kafa + b * .07, cy: y + b * .25 + (i + .5) * b, fill: (o.renk || RENK)[i] }, g)); }
    K.bas = function (i, t) { K.iz[i].push(t); vur[i] = 1; }; 
    /* ayir: deneme bitti. Onun çizgileri soluklaşır, daha eskiler silinir; kay: kâğıt yarım saniyelik yol boş kayar (kaydıysa true). K.ilk: şimdiki denemenin başı */
    K.ayir = function () { if (!K.iz.some(function (L) { return L.length && L[L.length - 1] >= K.ilk; })) return; K.iz.forEach(function (L) { while (L.length && L[0] < K.ilk) L.shift(); }); ara = K.t + .25; K.ilk = K.t + .5; };
    K.kay = function (dt) { if (K.t >= K.ilk) return false; K.t = Math.min(K.ilk, K.t + dt * 1.6); return true; };
    K.x = function (t) { return kafa - (K.t - t) * hiz; };
    K.ciz = function (dt) {
      var d = '', e = ''; K.iz.forEach(function (L, i) { d = ''; while (L.length && K.x(L[0]) < x0 - 20) L.shift(); var a = y + b * .25 + i * b + b * .2, z = a + b * .6; L.forEach(function (t) { var x = K.x(t); if (x < x0 + w || x > x1 - w) return; var m = 'M' + x.toFixed(1) + ' ' + a.toFixed(1) + 'V' + z.toFixed(1); if (t < K.ilk) e += m; else d += m; }); ver(yol[i], { d: d }); vur[i] = Math.max(0, vur[i] - (dt || 0) * 5); if (nokta[i]) ver(nokta[i], { r: (b * (.15 + .13 * vur[i])).toFixed(2) }); });
      ver(soluk, { d: e }); var ax = K.x(ara); ver(kesik, { d: ara > 0 && ax > x0 + w && ax < x1 - w && ax < kafa - b * .3 ? 'M' + ax.toFixed(1) + ' ' + y + 'V' + (y + H) : '' }); ver(delik, { 'stroke-dashoffset': (K.t * hiz % (b * .7)).toFixed(2) });
    };
    return K;
  }

  /* ---- yan yana iki düzen, üstte kiriş, altta kâğıt: 4. ve 5. ekranlar ile deneme alanı bunu kullanır.
     G: { en, h, yazi, r (tutamağın yarıçapı), kenar, alt (düğmeler kâğıdın altında) }, D: { t, L, m, c: ikişer değer; yer, sur }
     o.tutamak(üst, {...}), o.koy(ad, değer, sıra), o.kilit(ad), o.renk (düğme kenarı), o.tur (sarkaç / yay düğmesi olsun), o.elle ---- */
  function Ikili(svg, G, D, o) {
    var I = { gidiyor: false, elle: o.elle !== false }, w = A.sinir(G.h * .0095, 2.2, 4), b = G.yazi, kilit = o.kilit || function () { return false; }, sal = [], art = 0, akis = 0;
    var satir = A.sinir(G.h * .078, 17, 36), kagitH = satir * 2.5, dugH = b * 1.6, altta = G.alt ? dugH + 26 : 0, kol = G.alt ? 0 : G.kenar + b * 6.2 + 6, yari = G.en / 2, kb = A.sinir(G.r * .8, 11, 20), ry = G.r + 5;
    var bos = G.h - ry - kb / 2 - kagitH - altta - satir * .55 - 8, s = Math.min(bos / (o.tam || TAM), (yari - kol - 2 * G.r - 18) / 1.34), kay = Math.max(0, bos - s * (o.tam || TAM)); ry += kay * .35; var y = ry + kb / 2, P = [0, 1].map(function (i) { var bosluk = yari - kol - 2 * G.r - 14 - 1.33 * s; return i * yari + kol + 2 * G.r + 10 + .64 * s + bosluk * .42; });
    var ks = Math.min(1, (P[0] - 2 * G.r - 22) / (.8 * s)), ky = G.h - altta - kagitH - satir * .45;
    var gok = el('rect', { x: -4, y: -4, width: G.en + 8, height: G.h + 8, fill: 'none' }, svg), toprak = o.tur ? el('rect', { x: -4, y: ky - satir * .5, width: G.en + 8, height: G.h - ky + satir }, svg) : null;
    var tas = G.alt ? 160 : 900; el('rect', { x: -tas, y: ry - kb / 2, width: G.en + 2 * tas, height: kb, fill: TAHTA, stroke: R.ink, 'stroke-width': w }, svg);
    var K = I.kagit = Kagit(svg, -tas, G.en + tas, ky, satir, 2, G.en - G.kenar - satir * .5, G.en / (G.en > 700 ? 11 : 7), { w: w });
    var duz = [0, 1].map(function (i) { var g = el('g', {}, svg), z = { ip: el('g', {}, g), d: Duzen(g, P[i], y, s, RENK[i], w) }; z.ipi = A.cizgi(z.ip, '', w * 1.1); z.fazla = el('g', {}, z.ip); z.fazlaYay = Yay(z.fazla, kb * .5, w * .8); A.kutu(g, P[i] - kb * .42, ry - kb * .72, kb * .84, kb * 1.44, kb * .24, '#fff', w); el('circle', { cx: P[i], cy: ry, r: kb * .16, fill: R.ink }, g); return z; });
    function kolX(i) { return P[i] - G.r - 14 - (1 - D.L[i]) * s * ks; }
    /* tutamaklar: kirişin üstünde ipin (yayın) boyu, ağırlığın yanında ne kadar çekildiği. Değer, parmağın dokunduğu yerden ne kadar kaydığına göre değişir: Tutamağı kenarından tutan çocukta sıçrama olmaz.
       En az çekişten en çoğa ekranda en az 46 piksel yol vardır (kat): Küçük telefonda ağırlık parmaktan yavaş gider */
    var bas = {}; function aci(i, x, yy) { return Math.atan2(P[i] - x, yy - y); }
    var hs = EN / 2 * s + G.r + 5, T = [0, 1].map(function (i) {
      var yan = i ? 'Sağdaki' : 'Soldaki', k = {}; if (!o.tutamak) return k;
      if (!kilit('L' + i)) k.L = o.tutamak(svg, { yon: 'yatay', ad: yan + ' ipin ya da yayın boyu', al: function (x) { al(); bas = { x: x, L: D.L[i] }; }, cek: function (x) { o.koy('L', bas.L + (x - bas.x) / (s * ks), i); }, tus: function (d) { o.koy('L', D.L[i] + d * .05, i); }, koy: o.birak });
      if (!kilit('c' + i)) [0, 1].forEach(function (tur) {
        k[tur ? 'cy' : 'cs'] = o.tutamak(svg, { yon: tur ? 'dikey' : 'yatay', ad: yan + ' ağırlığı çek', al: function (x, yy) { al(); bas = { y: yy, a: aci(i, x, yy), c: D.c[i] }; }, cek: function (x, yy) { var q = soru(i), e = olc(q, g()), adim = tur ? e.genlik / q.c * s : ACI * Math.hypot(hs, q.L * s), kat = Math.max(1, 46 / piksel(svg) / 9 / adim); o.koy('c', bas.c + (tur ? (yy - bas.y) / adim : (aci(i, x, yy) - bas.a) / ACI) / kat, i); }, tus: function (d) { o.koy('c', D.c[i] + (tur ? -d : -d), i); }, koy: o.birak });
      }); return k;
    });
    function al() { I.hazir(); } function g() { return YERLER[D.yer || 0].g; } function soru(i) { return { t: D.t[i], L: D.L[i], m: D.m[i], c: D.c[i] }; }
    var dug = o.koy ? [0, 1].map(function (i) {
      var L = [], renk = o.renk || '#8C9BB5', W = b * 6.2, x = G.alt ? P[i] : i * yari + G.kenar + W / 2, yy = G.alt ? G.h - dugH / 2 - 9 : y + dugH / 2 + b * .7; function buyut(d) { var h = Math.max(23, dugH / 2 + 6); ver(d.g.firstChild, { x: -W / 2 - 6, width: W + 12, y: -h, height: 2 * h, 'data-r': h, 'class': 'dok' }); L.push(d); return d; }
      if (o.tur && !kilit('t' + i)) { var t = buyut(A.dugme(svg, x, yy, 'sarkaç', function () { o.koy('t', 1 - D.t[i], i); if (o.birak) o.birak(); }, { b: b, w: W, renk: renk })); t.tur = 1; yy += Math.max(47, dugH + b * .62); }
      if (!kilit('m' + i)) buyut(A.dugme(svg, x, yy, '1 ağırlık', function () { al(); o.koy('m', D.m[i] % 4 + 1, i); if (o.birak) o.birak(); }, { b: b, w: W, renk: renk })); return L;
    }) : [[], []];

    I.hazir = function () {
      I.gidiyor = false; art = 0; K.ayir(); var Y = YERLER[D.yer || 0], dunya = !D.yer; ver(gok, { fill: dunya ? 'none' : Y.gok }); if (toprak) ver(toprak, { fill: Y.toprak });
      sal = [0, 1].map(function (i) {
        var q = soru(i), z = duz[i]; z.d.kur(q, Y.g); z.ip.style.display = I.elle && T[i].L ? '' : 'none'; z.ipi.style.display = q.t ? 'none' : ''; z.fazla.style.display = q.t ? '' : 'none'; ver(z.ipi, { d: 'M' + (kolX(i) + G.r) + ' ' + ry + 'H' + P[i] }); yerles(z.fazla, kolX(i) + G.r - w, ry, -90); z.fazlaYay.ciz(0, 0, P[i] - kolX(i) - G.r + w, Math.max(2, 9 - z.d.halka()));
        dug[i].forEach(function (d) { d.yaz(d.tur ? (q.t ? 'yay' : 'sarkaç') : q.m + ' ağırlık'); d.g.style.visibility = I.elle ? '' : 'hidden'; }); return Salinan(q, Y.g, D.sur ? .15 : 0);
      }); solgun(); I.ciz();
    };
    /* hareket sürerken tutamaklar soluk kalır, yine de tutulur: Dokununca deneme durur, ağırlık bırakıldığı yere döner (deneme alanında bunu .gidiyor sınıfı yapar) */
    function solgun() { if (!o.tur) T.forEach(function (k) { for (var a in k) k[a].solgun(I.gidiyor); }); }
    I.basla = function () { if (I.gidiyor) return; I.hazir(); I.gidiyor = true; I.bas = K.ilk; akis = 1; solgun(); I.ciz(); };
    function yurut(dt) { art += dt; while (art >= ADIM) { art -= ADIM; K.t += ADIM * akis; sal.forEach(function (S, i) { var f = S.adim(ADIM); if (f >= 0) K.bas(i, K.t - ADIM * (1 - f)); }); if (sal[0].dur && sal[1].dur) akis = Math.max(0, akis - ADIM * 2); } }
    I.ileri = function (sn) { K.kay(9); yurut(sn); }; I.kare = function (dt) { if (K.kay(dt)) I.ciz(dt); else if (I.gidiyor && akis > 0) { yurut(dt); I.ciz(dt); if (!akis && o.durdu) o.durdu(); } };
    I.ciz = function (dt) {
      K.ciz(dt); sal.forEach(function (S, i) {
        duz[i].d.ciz(S.u); var k = T[i], u = duz[i].d.ucu(S.ilk); if (D.t[i] && k.cy) ver(duz[i].d.orta, { d: duz[i].d[I.elle ? 'sag' : 'iki'] }); if (k.L) { k.L.g.style.display = I.elle ? '' : 'none'; k.L.yer(kolX(i), ry); }
        [['cs', 0], ['cy', 1]].forEach(function (p) { var h = k[p[0]]; if (!h) return; h.g.style.display = I.elle && D.t[i] === p[1] ? '' : 'none'; h.yer(u.x - hs * Math.cos(u.a), u.y + hs * Math.sin(u.a)); });
      });
    };
    I.olcu = { s: s, y: y, P: P, ky: ky, yari: yari }; I.duz = duz; I.sal = function () { return sal; }; return I;
  }
  /* konu ekranlarının turuncu tutamağı; .dok: görünmeyen dokunma alanı, dokun() onu telefonda 46 piksele çıkarır */
  function turuncu(svg, r) {
    return function (ust, p) { var g = el('g', {}, ust); el('circle', { r: r * 1.9, 'data-r': r * 1.9, 'class': 'dok', fill: 'transparent' }, g); var c = el('circle', { r: r, fill: R.tut, stroke: R.ink, 'stroke-width': r * .2 }, g), ok = A.cizgi(g, 'M-7 0H7M-3-4-8 0-3 4M3-4 8 0 3 4', 2.6); ok.setAttribute('transform', 'scale(' + r / 16 + ')' + (p.yon === 'dikey' ? ' rotate(90)' : '')); A.tut(svg, g, p); return { g: g, yer: function (x, y) { yerles(g, x, y); }, solgun: function (v) { ver(c, { fill: v ? '#FFC6AB' : R.tut, stroke: v ? '#8C9BB5' : R.ink }); ver(ok, { stroke: v ? '#8C9BB5' : R.ink }); } }; };
  }

  /* ---- 1. Kapak ve 11. Kapanış: salıncaklar. İki metrelik ipin gerçek ritmi ---- */
  /* salıncakta oturan çocuk; (0, 0) oturağın üstü. k: -1 geride (bacaklar kıvrık), 1 önde (bacaklar uzanmış) */
  function oturan(k, o) { return A.cocuk(ekle({ kal: [-6, -6], om: [-13 - 3 * k, -37], el: [[0, -40], [0, -40]], ayak: [[24 + 10 * k, 28 - 10 * k], [30 + 10 * k, 29 - 10 * k]] }, o)); }
  function salincak(ust, x, y, s, o) {                                       // y: ipin asıldığı yer, s: resmin birimi (1 iken ip 215 birim)
    var L = 215 * s, yer = y + 292 * s, d = 'M' + (x - 150 * s) + ' ' + yer + 'L' + x + ' ' + (y - 4 * s) + 'L' + (x + 150 * s) + ' ' + yer; A.cizgi(ust, d, 17 * s); A.cizgi(ust, d, 9 * s, TAHTA);
    var g = el('g', {}, ust), kisi = el('g', {}, g), b = o.boy * s; A.cizgi(g, 'M0 0V' + L, 4 * s); A.kutu(g, -22 * s, L - 2 * s, 44 * s, 9 * s, 3 * s, '#A56F2C', 3.4 * s); el('circle', { cx: 0, cy: L - 2 * s - 40 * b, r: 5.4 * b, fill: '#E9B48C', stroke: R.ink, 'stroke-width': 2.6 * b }, g); el('circle', { cx: x, cy: y, r: 9 * s, fill: '#fff', stroke: R.ink, 'stroke-width': 4 * s }, ust);
    var poz = {}, son = null; kisi.setAttribute('transform', 'translate(0 ' + (L - 2 * s).toFixed(1) + ') scale(' + b + ')');                  // her duruş bir kez çizilir, saklanır; bacak bir basamakta bir buçuk piksel oynar, göze düz görünür
    return { ciz: function (a, k) { yerles(g, x, y, -a / RAD); var n = Math.round(k * 12); if (n === son) return; son = n; if (!poz[n]) { poz[n] = el('g', {}); poz[n].innerHTML = oturan(n / 12, o); } if (kisi.firstChild) kisi.replaceChild(poz[n], kisi.firstChild); else kisi.appendChild(poz[n]); } };
  }
  var KUCUK = { boy: 1.2, ust: '#7259B8', sac: '#4A2C22' }, BUYUK = { boy: 1.62, ust: '#2A9D8F', sac: '#7A4A21', uzun: true };
  function park(kok, yatay, dik, birlikte) {
    var svg = resim(kok), Q, S, art = 0, L = [];
    function ciz() { L.forEach(function (z, i) { var oy = !i || birlikte, a = oy ? S.u : 0; z.ciz(a, oy ? A.sinir(S.v / 1.1, -1, 1) : -.25); }); }
    return {
      boy: bicim(function () { var V = A.tuval(svg, yatay.boy, dik.boy); Q = V.dik ? dik : yatay; var yer = Q.y + 292 * Q.s; el('rect', { x: -900, y: yer, width: V.w + 1800, height: V.h * 2, fill: R.zemin }, svg); A.cizgi(svg, 'M-900 ' + yer + 'H' + (V.w + 900), 5); L = [salincak(svg, Q.x[0], Q.y, Q.s, KUCUK), salincak(svg, Q.x[1], Q.y, Q.s, BUYUK)]; if (!S) { S = Salinan({ t: 0, L: 1.9, m: 1, c: 6 }, YER); if (A.az) S.u = -.18; } ciz(); }),
      kare: function (dt) { if (A.az) return; art += dt; while (art >= ADIM) { S.adim(ADIM); art -= ADIM; } ciz(); }
    };
  }
  A.sahne('kapak', function (kok) { return park(kok, { boy: [1366, 470], x: [760, 1120], y: 22, s: 1.06 }, { boy: [480, 400], x: [128, 344], y: 52, s: .7 }); });
  A.sahne('kapanis', function (kok) { return park(kok, { boy: [1366, 420], x: [470, 850], y: 14, s: .98 }, { boy: [480, 330], x: [128, 344], y: 14, s: .66 }, true); });

  /* ---- 2. Tahmin: sarkaç kayan kâğıda her geçişte çizgi bırakır. Üçüncü çizgiden hemen sonra film yavaşlayıp durur: Kâğıdın geri kalanı boştur, çocuk yakını da uzağı da işaretleyebilir.
     Beşinci çizgiden sonra yine durur; beş çizgi de ekrandadır, sorulan dördüncü kalındır ---- */
  A.sahne('isinma', function (kok) {
    var FREN = .18, svg = resim(kok), V, Q, S, K, d, isaret, uc, oz, evre = 0, art = 0, akis = 1, say = 0, dort = 0, son = [], yon, golge = '';
    var T = A.tahmin(svg, { bas: 0, son: 1, uzak: 110, yer: function (k) { return evre ? { x: Q.x + 6 + k * (V.w - Q.x - (V.dik ? 18 : 36)), y: Q.ky + Q.b * (T.isaret.length ? 1.5 : .75) } : { x: -9999, y: -9999 }; } });      // işaretin sapı kâğıdın alt kenarında durur, çizgiyi örtmez
    /* evre: 0 ilk üç çizgi düşüyor, 1 bekliyor, 2 sürüyor, 3 bitti. gecen: son çizgiden beri geçen süre */
    function gecen() { var L = K.iz[0]; return K.t - L[L.length - 1]; } function dur() { return say === (evre ? 5 : 3) && gecen() > FREN * .92; }
    function adim(h) { var f = S.adim(h); K.t += h; if (f >= 0) { K.bas(0, K.t - h * (1 - f)); if (++say === 4) dort = K.t; } var y = S.v > 0 ? 1 : -1; if (y !== yon) { yon = y; son.push(S.u); } }
    function bas() { S = Salinan({ t: 0, L: .8, m: 2, c: 10 }, YER, .36); son = []; yon = 1; art = 0; evre = 0; akis = 1; say = 0; Q.kat.textContent = ''; K = Kagit(Q.kat, V.dik ? -40 : -900, V.w + (V.dik ? 40 : 900), Q.ky, Q.b, 1, Q.x, Q.hiz, { w: V.dik ? 3 : 4, kafa: false }); oz = A.cizgi(Q.kat, '', 1, R.mavi); }
    function sar(n) { bas(); evre = n > 3 ? 2 : 0; while (!dur()) adim(ADIM); evre = n > 3 ? 3 : 1; }
    function ciz() {
      d.ciz(S.u); K.ciz(0); yerles(Q.kalem, Q.x, Q.y, -S.u / RAD); var x = K.x(dort), n = Math.min(1, (K.t - dort) / .16), w = V.dik ? 3 : 4; ver(oz, say > 3 ? { d: 'M' + x.toFixed(1) + ' ' + (Q.ky + Q.b * (.45 - .1 * n)) + 'V' + (Q.ky + Q.b * (1.05 + .02 * n)), 'stroke-width': w * (1.5 + 1.3 * n) } : { d: '' });
      var L = [-30 * RAD].concat(son.slice(0, 2)).filter(function (a) { return son.length && Math.abs(a - S.u) > .03; }), g = L.join(); if (g !== golge) { golge = g; uc.textContent = ''; L.forEach(function (a) { var g = el('g', { opacity: .9 }, uc); A.cizgi(g, 'M0 0V' + (.8 - DISK) * Q.s, 2.5, SOLUK); yerles(agirlik(g, 2, Q.s, BOS, 3), 0, .8 * Q.s); yerles(g, Q.x, Q.y, -a / RAD); }); }
      ver(isaret, { transform: 'translate(' + (evre > 1 ? -(K.t - Q.t0) * Q.hiz : 0).toFixed(1) + ' 0)' });
    }
    return {
      boy: bicim(function () {
        V = A.tuval(svg, [1240, 385], [480, 330]); Q = V.dik ? { x: 262, y: 14, s: 236, b: 32, hiz: 62 } : { x: 690, y: 14, s: 270, b: 38, hiz: 140 }; Q.ky = Q.y + (.8 + DISK) * Q.s + (V.dik ? 17 : 21); golge = '';
        A.kutu(svg, Q.x - (V.dik ? 60 : 90), Q.y - 14, V.dik ? 120 : 180, 14, 4, TAHTA, 4); Q.kat = el('g', {}, svg); uc = el('g', {}, svg); isaret = el('g', {}, svg); var yy = Q.ky + Q.b * 2.3, u = V.dik ? 26 : 46; A.cizgi(svg, 'M' + (u * 2.2) + ' ' + yy + 'H' + u * .6 + 'm' + u * .28 + ' ' + -u * .28 + 'l' + -u * .28 + ' ' + u * .28 + ' ' + u * .28 + ' ' + u * .28, V.dik ? 3.5 : 5, '#8C9BB5'); d = Duzen(svg, Q.x, Q.y, Q.s, R.mavi, V.dik ? 3 : 4); d.kur({ t: 0, L: .8, m: 2, c: 10 }, YER);
        Q.kalem = el('g', {}, svg); var y = (.8 + DISK) * Q.s; A.sekil(Q.kalem, 'M-6 ' + y + 'h12v' + (V.dik ? 7 : 10) + 'l-6 ' + (V.dik ? 9 : 10) + '-6-' + (V.dik ? 9 : 10) + 'Z', R.ink, 2);
      }),
      git: function (k, canli) {
        if (k && canli && !evre && K) evre = 2;                                      // ilk çizgiler düşerken Devam'a basıldı: Sarkaç durmadan sürer
        else { sar(3); Q.t0 = K.t; if (!k && canli && !A.az) bas(); if (k && canli) { evre = 2; akis = 0; } if (k && !canli) sar(5); }
        T.ciz(isaret); ciz(); if (!evre) isaret.textContent = ''; else if (evre === 2) A.beklet();
      },
      kare: function (dt) {
        if (evre !== 0 && evre !== 2) return; akis = Math.min(1, akis + dt * 5); if (say === (evre ? 5 : 3)) akis = Math.max(.05, Math.min(akis, 1 - gecen() / FREN)); art += dt * akis;
        while (art >= ADIM) { art -= ADIM; adim(ADIM); if (dur()) { art = 0; evre++; if (evre === 1) { Q.t0 = K.t; T.ciz(isaret); } else A.goster(); break; } } ciz();
      }
    };
  });

  /* ---- 3. Sarkaçlı ayaklı saat ---- */
  function kadran(ust, x, y, r, w) { el('circle', { cx: x, cy: y, r: r, fill: '#fff', stroke: R.ink, 'stroke-width': w }, ust); var d = ''; for (var i = 0; i < 12; i++) { var a = i * 30 * RAD, k = i % 3 ? .84 : .76; d += 'M' + (x + Math.sin(a) * r * k) + ' ' + (y - Math.cos(a) * r * k) + 'L' + (x + Math.sin(a) * r * .9) + ' ' + (y - Math.cos(a) * r * .9); } A.cizgi(ust, d, w * .7); }
  A.sahne('ritim', function (kok) {
    var svg = resim(kok), sar, S, art = 0, say = 0, Q;
    function ciz() { yerles(sar, Q.x, Q.y0, -S.u / RAD); }
    return {
      boy: bicim(function () {
        var V = A.tuval(svg, [1240, 440], [480, 400]), k = V.dik ? .92 : 1.04, x = V.w / 2, y = V.dik ? 8 : 6; Q = { x: x, y0: y + 172 * k }; var g = el('g', { transform: 'translate(' + x + ' ' + y + ') scale(' + k + ')' }, svg), A2 = '#A56F2C';
        A.sekil(g, 'M-84 62Q-84 4 0 4T84 62V166H-84Z', TAHTA, 5); A.kutu(g, -66, 160, 132, 196, 4, TAHTA, 5); A.kutu(g, -44, 176, 88, 164, 10, '#EAF0FA', 4); A.kutu(g, -86, 352, 172, 44, 6, TAHTA, 5); A.kutu(g, -98, 392, 196, 16, 5, A2, 5); A.kutu(g, -94, 156, 188, 12, 5, A2, 5); kadran(g, 0, 84, 62, 5); A.cizgi(g, 'M0 84L-26 62M0 84L14 44', 6); el('circle', { cx: 0, cy: 84, r: 6, fill: R.ink }, g);
        sar = el('g', {}, svg); var L = 130 * k; A.cizgi(sar, 'M0 ' + 6 * k + 'V' + L, 4.5 * k); el('circle', { cx: 0, cy: L, r: 19 * k, fill: R.mavi, stroke: R.ink, 'stroke-width': 4.5 * k }, sar); A.kutu(g, -94, 156, 188, 12, 5, A2, 5);
        if (!S) { S = Salinan({ t: 0, L: .42, m: 1, c: 2.6 }, YER); if (A.az) S.u = -.1; } ciz();
      }),
      kare: function (dt) { if (A.az) return; art += dt; while (art >= ADIM) { if (S.adim(ADIM) >= 0) A.ses.tik(0, say++ < 10 ? .6 : .22); art -= ADIM; } ciz(); },          // saat her geçişte tıklar; ilk on tıktan sonra kısılır, üstüne konuşulur
      cik: function () { say = 0; }
    };
  });

  /* ---- 4. İki sarkaç, 5. iki yay: önce gösteri, sonra elle ---- */
  function ikiEkran(ad, tam, ilk, ilkElle) {
    A.sahne(ad, function (kok) {
      var svg = resim(kok), I, V, D, elle = false, bek, sonK = null;
      function yuvar(k, v) { return k === 'L' ? A.sinir(Math.round(v * 20) / 20, .2, 1) : k === 'c' ? A.sinir(Math.round(v), 1, 10) : v; }
      function kur() {
        V = A.tuval(svg, [1240, 390], [480, 400]); var r = V.dik ? 18 : A.dar() ? 25 : 17; I = Ikili(svg, { en: V.w, h: V.h, yazi: V.dik ? 24 : 29, r: r, kenar: V.dik ? 14 : 8, alt: V.dik }, D, { elle: elle, tam: tam, renk: R.tut, tutamak: turuncu(svg, r), koy: function (k, v, i) { v = yuvar(k, v); if (D[k][i] === v && !I.gidiyor) return; D[k][i] = v; A.birak(bek); I.hazir(); }, birak: function () { A.birak(bek); bek = A.sonra(.5, function () { I.basla(); }); } }); I.hazir(); dokun(svg);
      }
      return {
        boy: bicim(function () { D = D || kopya(ilk); var surer = I && I.gidiyor; kur(); if (surer) I.basla(); }, svg),
        git: function (k, canli) {
          if (!canli && k === sonK) return; sonK = k;                            // yalnız pencerenin ölçüsü değişti: Kurulan ve süren deneme durur
          var e = k > 1; if (!canli || k < 2 || e !== elle) { elle = e; D = kopya(e ? ilkElle : ilk); A.birak(bek); kur(); } if (k === 1) { I.basla(); if (!canli) { I.ileri(8); I.ciz(); } }
        },
        kare: function (dt) { I.kare(dt); }, cik: function () { sonK = null; }
      };
    });
  }
  ikiEkran('ip', 1.16, { t: [0, 0], L: [.9, .4], m: [2, 2], c: [7, 7] }, { t: [0, 0], L: [.8, .5], m: [1, 1], c: [7, 7] });
  ikiEkran('yay', TAM, { t: [1, 1], L: [.9, .9], m: [1, 4], c: [8, 8] }, { t: [1, 1], L: [.8, .8], m: [2, 2], c: [8, 8] });

  /* ---- 6. Aynı iki sarkaç, biri az biri çok çekilmiş: hız okları. Ağır çekim. Çok çekilen gerçekte yüzde bir geç kalır; gecikme birikip sözün tersini göstermesin diye
     ikisi de iki gidip gelmeden sonra bırakıldığı uçta durur, biraz bekler, birlikte yeniden bırakılır ---- */
  A.sahne('hiz', function (kok) {
    var svg = resim(kok), V, Q, L = [], git = false, art = 0, bek = 0;
    function kur() { bek = 0; L.forEach(function (z) { z.S = Salinan(z.q, YER); z.n = 0; }); } function bas() { git = false; art = 0; kur(); ciz(); }
    function ciz() { L.forEach(function (z) { z.d.ciz(z.S.u); var p = z.d.ucu(z.S.u), h = z.S.v * z.q.L * Q.ok; z.ok.ciz(p.x, p.y, Math.cos(z.S.u) * h, -Math.sin(z.S.u) * h); }); }
    function adim(dt) { art += dt; while (art >= ADIM) { art -= ADIM; L.forEach(function (z) { if (z.n > 1) return; var v = z.S.v; z.S.adim(ADIM); if (v < 0 && z.S.v >= 0 && ++z.n > 1) { z.S.u = z.S.ilk; z.S.v = 0; } }); } }
    return {
      boy: bicim(function () {
        V = A.tuval(svg, [1240, 400], [480, 340]); Q = V.dik ? { x: [100, 312], s: 270, ok: 74 } : { x: [330, 830], s: 380, ok: 165 }; var y = V.dik ? 22 : 26, w = V.dik ? 3 : 4; A.kutu(svg, V.dik ? -60 : -900, y - 16, V.w + (V.dik ? 120 : 1800), 16, 0, TAHTA, 4);
        L = [3, 9].map(function (c, i) { var q = { t: 0, L: .8, m: 2, c: c }, r = (.8 + .09) * Q.s, a = c * ACI, z = { q: q }; A.cizgi(svg, 'M' + (Q.x[i] - Math.sin(a) * r) + ' ' + (y + Math.cos(a) * r) + 'A' + r + ' ' + r + ' 0 0 0 ' + (Q.x[i] + Math.sin(a) * r) + ' ' + (y + Math.cos(a) * r), w * 1.6, SOLUK); z.d = Duzen(svg, Q.x[i], y, Q.s, RENK[i], w); z.d.kur(q, YER); z.ok = A.ok(svg, R.sari, V.dik ? 11 : 16); return z; }); bas();
      }),
      git: function (k, canli) { if (k < 2 || !canli) bas(); git = k > 0; if (k > 1 && !canli) { adim(.43); ciz(); } },
      kare: function (dt) { if (!git) return; if (L[0].n > 1 && L[1].n > 1) { bek += dt; if (bek > 1.1) kur(); return; } adim(dt * .42); ciz(); }
    };
  });

  /* ---- 7. Aynı sarkaç ile aynı yay Dünya'da ve Ay'da ---- */
  A.sahne('ay', function (kok) {
    var svg = resim(kok), V, L = [], git = false, art = 0, QS = [{ t: 0, L: .4, m: 2, c: 7 }, { t: 1, L: .95, m: 3, c: 7 }];
    function bas() { git = false; art = 0; L.forEach(function (z) { z.S = QS.map(function (q) { return Salinan(q, z.g); }); z.K.t = 0; z.K.iz = [[], []]; }); ciz(0); }
    function ciz(dt) { L.forEach(function (z) { z.S.forEach(function (S, i) { z.d[i].ciz(S.u); }); z.K.ciz(dt); }); }
    function yurut(dt) { art += dt; while (art >= ADIM) { art -= ADIM; L.forEach(function (z) { z.K.t += ADIM; z.S.forEach(function (S, i) { var f = S.adim(ADIM); if (f >= 0) z.K.bas(i, z.K.t - ADIM * (1 - f)); }); }); } }
    return {
      boy: bicim(function () {
        V = A.tuval(svg, [1240, 440], [480, 470]); var en = V.dik ? 480 : 612, h = V.dik ? 229 : 440, ara = V.dik ? 12 : 16; L = [0, 2].map(function (yer, n) {
          var x = V.dik ? 0 : n * (en + ara), y = V.dik ? n * (h + ara) : 0, kes = 'ay' + n, b = V.dik ? 15 : 27, s = V.dik ? 142 : 282, w = V.dik ? 2.6 : 4, kb = V.dik ? 10 : 16; el('rect', { x: x, y: y, width: en, height: h, rx: 14 }, el('clipPath', { id: kes }, svg)); var g = el('g', { 'clip-path': 'url(#' + kes + ')' }, svg); el('rect', { x: x, y: y, width: en, height: h, fill: yer ? '#D5D8E1' : '#fff' }, g); el('rect', { x: x, y: y + h - b * 1.9, width: en, height: b * 2, fill: YERLER[yer].toprak }, g);
          el('rect', { x: x - 10, y: y + b * .5, width: en + 20, height: kb, fill: TAHTA, stroke: R.ink, 'stroke-width': w }, g); var ys = y + b * .5 + kb, z = { g: YERLER[yer].g }; z.K = Kagit(g, x - 10, x + en + 10, y + h - b * 3, b, 2, x + en - b * 1.1, V.dik ? 58 : 76, { w: w }); z.d = QS.map(function (q, i) { var d = Duzen(g, x + en * [.27, .66][i], ys, s, RENK[i], w); d.kur(q, z.g); return d; });
          A.yazi(g, x + en - (V.dik ? 16 : 22), ys + (V.dik ? 30 : 42), yer ? 'Ay' : 'Dünya', { yer: 'end', b: V.dik ? 22 : 30, k: 700 }); return z;
        }); bas();
      }),
      git: function (k, canli) { if (k < 2 || !canli) bas(); git = k > 0; if (k && !canli) { yurut(k > 1 ? 8 : 0); ciz(0); } }, kare: function (dt) { if (git) { yurut(dt); ciz(dt); } }
    };
  });

  /* ---- 8 ve 10. Kendi ritmini kur: iki düzen; her birinin türü, boyu, ağırlığı, çekilişi; yer ve sürtünme ---- */
  A.deneme({
    ad: 'Yan yana iki düzenek ve ritimlerini yazan kâğıt', bas: 'Bırak',
    sorular: ['Kendi ritmini kur. Kurcala, bak ne oluyor.', 'İkisi aynı ritimde gitsin. Kaç yol bulursun?', 'Biri bir gidip gelirken öteki iki kez gitsin.', 'Birinin yükü ağır, ritimleri aynı. Olur mu?', 'Arkadaşına kur: Hangisi daha sık?'],
    kur: { t: [0, 1], L: [.8, .8], m: [1, 3], c: [7, 7], yer: 0, sur: 0 },
    kod: [['t', 0, 1, 1, 2], ['L', .2, 1, .05, 2], ['m', 1, 4, 1, 2], ['c', 1, 10, 1, 2], ['yer', 0, 2, 1], ['sur', 0, 1, 1]],
    ayar: [{ ad: 'Yer', k: 'yer', sec: ['Dünya', 'Mars', 'Ay'] }, { ad: 'Sürtünme', k: 'sur' }],
    kipirda: function (T) { var v = T.D.L[0]; return function (k) { if (T.gidiyor) return; T.D.L[0] = v - k * .3; T.sahne.hazir(); T.D.L[0] = v; }; },
    sahne: function (T) {
      var S = T.sahne = {}, I;
      S.boy = function (G, svg) { I = S.I = Ikili(svg, { en: G.en, h: G.h, yazi: G.yazi, r: G.r, kenar: Math.max(16, G.en * .032) }, T.D, { tur: true, kilit: T.kilitli, tutamak: T.tutamak, koy: function (k, v, i) { if (T.koy(k, v, i)) T.degisti(k); }, durdu: function () { T.soyle('İkisi de durdu.'); } }); };
      S.hazir = function () { I.hazir(); }; S.basla = function () { I.basla(); }; S.ciz = function () { I.ciz(); }; S.kare = function (dt) { I.kare(dt); };
      return S;
    }
  }, { gorev: { soru: 'İpe dokunmadan ikisi aynı ritme nasıl gelir?', kur: { t: [0, 1], L: [.2, .95], m: [1, 4], c: [7, 7] }, kilit: ['t0', 't1', 'L0'] } });

  /* ---- 9. Sarkaçlı saat: her geçişte ibre bir adım atar. Sağdaki saat hep doğru gider; o her tur attığında soldaki doğruya ayarlanır, böylece aradaki fark hep tek bakışta okunur ---- */
  A.sahne('saat', function (kok) {
    var svg = resim(kok), V, Q, S, L = .7, art = 0, t = 0, n = [0, 0], a = [0, 0], ibre, sar, top, tut, elle = false, tutulu = false, yon = 1, fark = 0, sonK = null, duy = 0, DOGRU = Math.PI * Math.sqrt(.5 / YER) * 1.0015;
    /* sarkaç u açısından, hep aynı genişliğe varacak hızla sürer: Topuz bırakılınca sıçramaz */
    function bas(u) { S = Salinan({ t: 0, L: L, m: 1, c: 3 }, YER); if (u !== undefined) { S.u = u; S.v = yon * Math.sqrt(2 * S.o.w2 * Math.max(0, Math.cos(u) - Math.cos(S.o.genlik))); } art = 0; t = 0; if (u !== undefined) { var f = Math.acos(A.sinir(-yon * u / S.o.genlik, -1, 1)); t = DOGRU * f / Math.PI - (f > Math.PI / 2 ? DOGRU : 0); }          /* iki saat aynı anda başlar: doğru saat sarkacın o anki yerinden sayar, ayar tutunca tıklar üst üste düşer */ n = [0, 0]; a = a.map(function (v) { v = (v % 360 + 360) % 360; return v > 180 ? v - 360 : v; }); ciz(); }
    function ciz() { yerles(sar, Q.x, Q.y, -S.u / RAD); yerles(top, 0, L * Q.s); a.forEach(function (v, i) { yerles(ibre[i], i ? Q.x2 : Q.x, i ? Q.y2 : Q.y, v); }); if (tut) { tut.g.style.display = elle ? '' : 'none'; tut.yer(0, L * Q.s); } }
    function boyunca(x, y) { return (x - Q.x) * Math.sin(S.u) + (y - Q.y) * Math.cos(S.u); }                                    // parmağın çubuk boyunca uzaklığı
    return {
      boy: bicim(function () {
        V = A.tuval(svg, [1240, 430], [480, 420]); Q = V.dik ? { x: 130, y: 86, s: 390, r: 70, x2: 354, y2: 150, r2: 66 } : { x: 420, y: 100, s: 400, r: 86, x2: 830, y2: 190, r2: 86 }; var w = V.dik ? 4 : 5; svg.textContent = '';
        A.kutu(svg, Q.x - Q.r * .34, Q.y - Q.r * .2, Q.r * .68, Q.r * 1.42, 10, '#A56F2C', w); sar = el('g', {}, svg); A.cizgi(sar, 'M0 0V' + (V.dik ? 308 : 318), w * 1.15); top = el('g', {}, sar); el('circle', { r: V.dik ? 24 : 27, fill: R.mavi, stroke: R.ink, 'stroke-width': w }, top);
        tut = turuncu(svg, V.dik ? 16 : 18)(sar, { yon: 'dikey', ad: 'Sarkacın ağırlığı', al: function (x, y) { tutulu = true; yon = S.v < 0 ? -1 : 1; fark = boyunca(x, y) - L * Q.s; }, cek: function (x, y) { tutulu = true; L = A.sinir((boyunca(x, y) - fark) / Q.s, .34, .72); ciz(); }, tus: function (d) { L = A.sinir(L - d * .02, .34, .72); ciz(); }, koy: function () { tutulu = false; duy = 0; bas(S.u); } });
        [[Q.x, Q.y, Q.r, TAHTA], [Q.x2, Q.y2, Q.r2, '#B9CDE8']].forEach(function (k) { el('circle', { cx: k[0], cy: k[1], r: k[2] + 10, fill: k[3], stroke: R.ink, 'stroke-width': w }, svg); kadran(svg, k[0], k[1], k[2] - 4, w * .9); });
        ibre = [Q.r, Q.r2].map(function (r) { var g = el('g', {}, svg); A.cizgi(g, 'M0 ' + r * .16 + 'V' + -r * .62, w * 1.5); el('circle', { r: w * 1.4, fill: R.ink }, g); return g; }); A.yazi(svg, Q.x2, Q.y2 + Q.r2 + (V.dik ? 44 : 56), 'doğru giden saat', { b: V.dik ? 21 : 30, k: 600 }); bas();
      }, svg),
      git: function (k, canli) {
        if (!canli && k === sonK) return; sonK = k; duy = 0; tutulu = false; if (!canli || k < 1) { L = k > 1 ? .5 : .7; a = [0, 0]; bas(); } elle = k > 0; if (A.az && !k) { n = [5, 6]; a = [75, 90]; } ciz();
      },
      kare: function (dt) {
        if (A.az && !A.k) return; duy += dt; var g = duy < 10 ? .5 : .2; if (!tutulu) { art += dt; while (art >= ADIM) { art -= ADIM; t += ADIM; if (S.adim(ADIM) >= 0) { n[0]++; A.ses.tik(0, g); } } var d = Math.floor(t / DOGRU + .5); if (d !== n[1]) { if (d > n[1]) A.ses.tik(1, g); n[1] = d; if (d % 24 === 0 && Math.abs(n[0] - d) > 1) n[0] = d; } }
        a = a.map(function (v, i) { return v + A.sinir((n[i] * 15 - v) * Math.min(1, dt * 16), -200 * dt, 200 * dt); }); ciz();
      },
      cik: function () { sonK = null; tutulu = false; }
    };
  });

  $('#phet').onclick = function () { A.ac({ baslik: 'PhET: Sarkaç Laboratuvarı', phet: 'https://phet.colorado.edu/sims/html/pendulum-lab/latest/pendulum-lab_tr.html' }); };
  A.basla({ dosya: '__AD__', yol: ['Giriş', 'Kavramlar', 'Deney', 'Tartışma'] });
})();

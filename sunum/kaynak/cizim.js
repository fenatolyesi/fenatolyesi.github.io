/* Enerji dersinin ortak çizimleri (SVG): kaykaycı, enerji sütunlu pist, kuma düşen toplar, bloğu iten toplar.
   Renklerin anlamı bütün derste aynıdır: mavi potansiyel, sarı kinetik, kırmızı ısı, turuncu yalnız tutulan şey. */
(function () {
  'use strict';
  var A = window.Sunum, R = A.renk, el = A.el, ver = A.ver;

  /* ---- kaykaycı: (0, 0) tekerleklerin yere değdiği yer, boyu yaklaşık 126 birim. c: çömelme 0..1 ---- */
  A.kayakci = function (o) {
    o = o || {}; var I = R.ink, u = o.ust || '#2A9D8F', p = '#3A4A7A', k = o.kask || '#7259B8', t = o.ten || '#E9B48C', c = o.c || 0, kal = -57 + c * 12, om = kal - 30, bas = om - 23;
    function uzuv(d, w, r) { return '<path d="' + d + '" fill="none" stroke="' + I + '" stroke-width="' + (w + 5) + '"/><path d="' + d + '" fill="none" stroke="' + r + '" stroke-width="' + w + '"/>'; }
    var tahta = 'M-38-19Q-32-13.5-24-13.5H24Q32-13.5 38-19';
    return '<g stroke-linecap="round" stroke-linejoin="round"><circle cx="-21" cy="-5.500" r="5.500" fill="#fff" stroke="' + I + '" stroke-width="3"/><circle cx="21" cy="-5.500" r="5.500" fill="#fff" stroke="' + I + '" stroke-width="3"/>' +
      '<path d="' + tahta + '" fill="none" stroke="' + I + '" stroke-width="9"/><path d="' + tahta + '" fill="none" stroke="#9BC1F0" stroke-width="4"/>' +
      (o.canta ? '<path d="M-27 ' + (om - 6) + 'Q-27 ' + (om - 16) + ' -14 ' + (om - 16) + 'H14Q27 ' + (om - 16) + ' 27 ' + (om - 6) + 'V' + (kal + 4) + 'Q27 ' + (kal + 11) + ' 18 ' + (kal + 11) + 'H-18Q-27 ' + (kal + 11) + ' -27 ' + (kal + 4) + 'Z" fill="#C2415B" stroke="' + I + '" stroke-width="3.2"/>' : '') +
      uzuv('M-6 ' + kal + 'Q-22 ' + (kal + 16) + ' -17 -24', 10, p) + uzuv('M6 ' + kal + 'Q22 ' + (kal + 16) + ' 17 -24', 10, p) +
      '<path d="M-27-18.500Q-27-25-18-25H-11V-18.500ZM27-18.500Q27-25 18-25H11V-18.500Z" fill="#fff" stroke="' + I + '" stroke-width="3"/>' +
      uzuv('M-12 ' + (om + 4) + 'Q-26 ' + (om + 16) + ' -40 ' + (om + 2), 7.5, t) + uzuv('M12 ' + (om + 4) + 'Q26 ' + (om + 16) + ' 40 ' + (om + 2), 7.5, t) +
      '<path d="M-12 ' + (om - 1) + 'Q0 ' + (om - 5) + ' 12 ' + (om - 1) + 'L13 ' + (kal + 5) + 'Q0 ' + (kal + 9) + ' -13 ' + (kal + 5) + 'Z" fill="' + u + '" stroke="' + I + '" stroke-width="3.2"/>' +
      uzuv('M-12 ' + (om + 4) + 'L-20 ' + (om + 10), 9, u) + uzuv('M12 ' + (om + 4) + 'L20 ' + (om + 10), 9, u) +
      '<circle cy="' + bas + '" r="16" fill="' + t + '" stroke="' + I + '" stroke-width="3.2"/><path d="M-17.500 ' + (bas - 1) + 'A17.500 17.500 0 0 1 17.500 ' + (bas - 1) + 'Q0 ' + (bas - 7) + ' -17.500 ' + (bas - 1) + 'Z" fill="' + k + '" stroke="' + I + '" stroke-width="3.2"/>' +
      '<circle cx="-5.500" cy="' + (bas + 4) + '" r="1.900" fill="' + I + '"/><circle cx="5.500" cy="' + (bas + 4) + '" r="1.900" fill="' + I + '"/><path d="M-4.500 ' + (bas + 8.5) + 'Q0 ' + (bas + 12) + ' 4.500 ' + (bas + 8.5) + '" fill="none" stroke="' + I + '" stroke-width="2.200"/></g>';
  };

  /* ---- pistteki kaykaycı: iki tekeri de yola basar, bu yüzden kavislerde yumuşak döner. Duruşu hiç değişmez: Kendi kendine enerji katmıyor.
     G.X, G.Y: metreden resme; G.s: 1 metre, G.f: kaykaycının boyu. o.gri: önceki denemenin soluk kaykaycısı ---- */
  A.binici = function (kap, G, o) {
    o = o || {}; var g = el('g', {}, kap), C = { g: g }, c, m = A.kayakci({ c: .3, ust: o.ust, kask: o.kask, canta: o.canta });
    if (o.gri) m = m.replace(/fill="#[^"]+"/g, 'fill="#E3E9F2"').replace(/stroke="(#[^"]+)"/g, function (_, r) { return 'stroke="' + (r === R.ink ? '#8C9BB5' : '#E3E9F2') + '"'; });
    if (o.halka) C.halka = el('circle', { r: Math.max(30, 64 * G.f), cy: -58 * G.f, fill: 'transparent', stroke: R.tut, 'stroke-width': G.f > .7 ? 5 : 3.5, 'class': 'halka' }, g);
    c = el('g', { transform: 'scale(' + G.f + ')' }, g); c.innerHTML = m;
    C.ciz = function (P, yukari) {
      var d = 21 * G.f / G.s, a = Math.atan(P.egim(P.x)), x1, x2, y1, y2;
      for (var i = 0; i < 4; i++) { x1 = P.x - d * Math.cos(a); x2 = P.x + d * Math.cos(a); y1 = P.y(x1); y2 = P.y(x2); a = Math.atan2(y2 - y1, x2 - x1); }
      ver(g, { transform: 'translate(' + (G.X(P.x) - Math.sin(a) * 3).toFixed(2) + ' ' + (G.Y((y1 + y2) / 2) - Math.cos(a) * 3 - (yukari || 0)).toFixed(2) + ') rotate(' + (-a * 180 / Math.PI).toFixed(2) + ')' });
    };
    return C;
  };

  /* yol: ön kenar koyu, arka kenar ince; arada beyaz bant. Yolun yazısı bir kez kurulur; bant ile arka kenar aynı yolun yukarı kaydırılmışıdır, bandın altını zemin örter */
  A.yol = function (kap, kalin) {
    var Y = { bant: el('path', { fill: '#fff' }, kap), zemin: el('path', {}, kap), arka: el('path', { fill: 'none', stroke: R.cizgi, 'stroke-width': Math.max(2, kalin / 2.4), 'stroke-linejoin': 'round' }, kap), ek: el('g', {}, kap), on: el('path', { fill: 'none', stroke: R.ink, 'stroke-width': kalin, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, kap) };
    Y.ciz = function (n, bant, dip, renk) {
      var d = 'M' + n.map(function (q) { return q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join('L'), dolu = d + 'L' + n[n.length - 1][0] + ' ' + dip + 'L' + n[0][0] + ' ' + dip + 'Z', kay = 'translate(0 ' + -bant + ')';
      ver(Y.on, { d: d }); ver(Y.zemin, { d: dolu, fill: renk || R.zemin }); ver(Y.arka, { d: d, transform: kay }); ver(Y.bant, { d: dolu, transform: kay });
    };
    return Y;
  };

  /* bas ile son arasında f'yi en küçük yapan yer: önce kaba, sonra ince arama. Çekilen kaykaycının yolda durduğu yeri bulur */
  A.yakin = function (bas, son, f) {
    var d = (son - bas) / 240, en = 1e9, s = bas, i, u; for (i = 0; i <= 240; i++) { u = f(bas + d * i); if (u < en) { en = u; s = bas + d * i; } }
    for (var ince = (son - bas) * 1e-5; d > ince;) { for (i = -1; i < 2; i += 2) { var m = A.sinir(s + i * d / 2, bas, son); u = f(m); if (u < en) { en = u; s = m; break; } } if (i > 1) d /= 2; }
    return s;
  };

  /* resim küçülünce parmağa yetecek pay: 23 ekran pikseli kaç birim eder */
  function pay(svg) { var m = svg.getScreenCTM(); return m && m.a ? 23 / m.a : 23; }

  /* sol yamaçta h yüksekliğindeki yer */
  A.yamac = function (P, h) { var x = 0; while (x < P.W && P.y(x) > h) x += .005; return x; };

  /* ---- pist sahnesi ----
     o.yuk: yolun eşit aralıklı noktalarının yüksekliği (metre), o.sutun: enerji sütunu, o.tut: ilk Devam'dan önce kaykaycı yamaçta istenen yere konur, o.cizgi: çıkabileceği yükseklik çizgisi, o.x0: bırakıldığı yer (0..1) ya da o.h0: bırakıldığı yükseklik, o.mu: sürtünme, o.g: yer çekimi,
     o.acik: ucundan çıkıp gidebilir, o.genis: yol iki yana uzar, o.olcu: hazır ölçüler ya da ekran çevrilince yeniden sorulan bir işlev, o.kap: çizimin konacağı grup, o.arka(kap, B): kaykaycının arkasına ek çizim */
  A.pist = function (svg, o) {
    o = o || {}; var B = { hiz: o.hiz || .9, x0: o.x0 === undefined ? .08 : o.x0 }, G = {}, P, g = {}, yuk = (o.yuk || [3, 0, 3]).slice(), kap = o.kap || svg, sutunVar = o.sutun !== 'gizli';
    function X(m) { return G.x + m * G.s; } function Y(m) { return G.y - m * G.s; }
    function nokta() { return yuk.map(function (h, j) { return [G.W * j / (yuk.length - 1), h]; }); }
    B.boy = function () {
      var dik = A.dik(), an = dik + '|' + A.dar(), v = P && P.serbest, olcu = typeof o.olcu === 'function' ? o.olcu(dik) : o.olcu; if (G.w && an === G.an) return; kap.textContent = ''; g = {};
      G = olcu ? Object.assign({ dik: dik, W: 11 }, olcu) : dik ? { dik: true, w: 402, h: 300, x: 12, y: 262, s: 43, W: 8.8, f: .74 } : { dik: false, w: 940, h: 480, x: 40, y: 430, s: 78, W: 11, f: 1 };
      G.an = an; G.X = X; G.Y = Y; if (!o.kap) ver(svg, { viewBox: '0 0 ' + G.w + ' ' + G.h }); P = B.P = Pist({ W: G.W, nokta: nokta(), mu: o.mu, g: o.g, acik: o.acik }); if (o.h0) B.x0 = A.yamac(P, o.h0) / G.W;
      g.yol = A.yol(kap, G.dik ? 5 : 6); if (o.arka) o.arka(el('g', {}, kap), B);
      if (o.cizgi) g.ust = el('path', { stroke: R.ink, 'stroke-width': 3, 'stroke-dasharray': '3 10', 'stroke-linecap': 'round', fill: 'none' }, kap);
      if (o.sutun) {
        var bb = G.b || 27, sx = X(G.W) + (G.dik ? 34 : 64), sw = G.dik ? 44 : 60; G.sx = sx; G.sw = sw;
        g.pot = el('rect', { x: sx, width: sw, fill: R.mavi }, svg); g.kin = el('rect', { x: sx, width: sw, fill: R.sari }, svg); g.isi = el('rect', { x: sx, width: sw, fill: R.kirmizi }, svg);
        g.kutu = el('rect', { x: sx, width: sw, rx: 4, fill: 'none', stroke: R.ink, 'stroke-width': 4 }, svg);
        if (!G.dik) { g.yk = A.yazi(svg, sx + sw + 12, 0, 'Kinetik', { yer: 'start', b: bb }); g.yp = A.yazi(svg, sx + sw + 12, 0, 'Potansiyel', { yer: 'start', b: bb }); g.yi = A.yazi(svg, sx + sw + 12, 0, 'Isı', { yer: 'start', b: bb }); }
        G.w = sx + sw + (G.dik ? 6 : 12 + bb * 5.6); ver(svg, { viewBox: '0 0 ' + G.w + ' ' + G.h });
      }
      g.kisi = A.binici(kap, G, { halka: o.tut, ust: o.ust, kask: o.kask, canta: o.canta });
      if (o.tut) {                                                                // tutulduğu yer ile yoldaki yeri arasındaki fark korunur: yalnız dokununca kıpırdamaz
        var fx = 0, fy = 0, yerlestir = function (k) { if (A.k) return; B.x0 = A.sinir(k, .02, .36); B.basa(); };
        A.tut(svg, g.kisi.g, { ad: 'Kaykaycı', al: function (x, y) { fx = X(P.x) - x; fy = Y(P.y(P.x)) - y; }, cek: function (x, y) { yerlestir(A.yakin(.02, .36, function (k) { var dx = X(k * G.W) - x - fx, dy = Y(P.y(k * G.W)) - y - fy; return dx * dx * 2 + dy * dy; })); }, tus: function (d) { yerlestir(B.x0 + d / 40); } });
      }
      yolCiz(); B.koy(B.x0 * G.W); if (v) B.birak(); ciz();
    };
    function yolCiz() {
      var sol = o.genis ? -40 : ((G.sol === undefined ? 3 : G.sol) - G.x) / G.s, son = o.genis ? G.W + 40 : (G.sag || (o.sutun ? X(G.W) + 20 : G.w - 3)) / G.s - G.x / G.s, n = [[X(sol), Y(P.y(sol))]]; for (var i = 0; i <= 200; i++) n.push([X(G.W * i / 200), Y(P.y(G.W * i / 200))]); n.push([X(son), Y(P.y(son))]);
      g.yol.ciz(n, 20 * G.f, G.y + (o.genis ? 400 : G.dip || 26), o.zemin);
    }
    function ciz() {
      g.kisi.ciz(P); var k = P.E0 ? 1 / P.g : 0, hp = P.pot() * k * G.s, hk = P.kin() * k * G.s, hi = P.isi * k * G.s, t = hp + hk + hi;
      if (g.ust) ver(g.ust, { opacity: sutunVar ? 1 : 0, d: 'M' + X(.05) + ' ' + (G.y - hp - hk) + 'H' + (o.sutun ? G.sx + G.sw : X(G.W)) });
      if (g.pot) {
        [g.pot, g.kin, g.isi, g.kutu].forEach(function (e) { e.style.display = sutunVar ? '' : 'none'; });
        ver(g.pot, { y: G.y - hp, height: hp }); ver(g.kin, { y: G.y - hp - hk, height: hk }); ver(g.isi, { y: G.y - t, height: hi }); ver(g.kutu, { y: G.y - t, height: Math.max(1, t) });
        if (g.yk) { yaz(g.yp, G.y - hp / 2, hp); yaz(g.yk, G.y - hp - hk / 2, hk); yaz(g.yi, G.y - t + hi / 2, hi); }
      }
    }
    function yaz(e, y, h) { ver(e, { y: y + 10, opacity: sutunVar ? A.sinir((h - (G.b || 27) - 2) / 10, 0, 1) : 0 }); }
    B.koy = function (m) { P.koy(A.sinir(m, .1, G.W - .1)); ciz(); }; B.it = function (e) { P.it(e, 1); ciz(); };
    B.basa = function () { B.koy(B.x0 * G.W); };
    B.birak = function () { P.birak(); };
    B.yuk = function (h) { yuk = h.slice(); P.kur(nokta()); yolCiz(); if (!P.serbest) B.koy(P.x); };
    B.sutunGoster = function (v) { sutunVar = v; ciz(); };
    /* yon: bırakıldığı yamaçtan karşıya. dondu yalnız gidişte çağrılır */
    B.kare = function (dt) { if (!P.serbest) return; var on = P.v, yon = B.x0 < .5 ? 1 : -1; P.adim(dt * B.hiz); if (on * yon > 0 && P.v * yon <= 0 && B.dondu) B.dondu(P.x / G.W); if (!P.serbest && B.durdu) B.durdu(); ciz(); };
    B.goster = function (x0, x, e) { P.koy(x0 * G.W); if (e) P.it(e, 1); P.x = x * G.W; var k = Math.max(0, 2 * (P.E0 - P.g * P.y(P.x))); P.v = Math.sqrt(k); ciz(); };
    B.G = function () { return G; }; B.X = X; B.Y = Y; B.ciz = ciz; B.svg = svg;
    return B;
  };

  /* ---- toplar: aynı boyda, biri hafif biri ağır ---- */
  function topCiz(ust, r, agir) {
    var g = el('g', {}, ust), d = el('g', {}, g);
    el('circle', { r: r, fill: agir ? '#5C6784' : R.beyaz, stroke: R.ink, 'stroke-width': 4 }, d);
    if (agir) { el('circle', { r: r * .56, fill: 'none', stroke: R.ink, 'stroke-width': 3, 'stroke-dasharray': '2 9', 'stroke-linecap': 'round' }, d); el('circle', { cx: -r * .34, cy: -r * .38, r: r * .15, fill: '#C9D3E6' }, g); }
    else el('path', { d: 'M' + (r * .4) + ' ' + (-r * .5) + 'A' + r * .64 + ' ' + r * .64 + ' 0 0 1 ' + (r * .4) + ' ' + (r * .5), fill: 'none', stroke: R.ink, 'stroke-width': 3.4, 'stroke-linecap': 'round' }, d);
    g.don = function (a) { d.setAttribute('transform', 'rotate(' + a + ')'); }; return g;
  }
  A.top = topCiz;

  /* ---- basılınca değişen küçük düğme (hafif / ağır). g.olc(p, asagi): görünmeyen dokunma payı en az p yarıçapında; asagi ise pay yalnız alta uzar ---- */
  function degis(svg, x, y, ad, m, bas) {
    var g = el('g', { transform: 'translate(' + x + ' ' + y + ')', role: 'button', tabindex: 0, 'aria-label': ad + ': ' + m, style: 'cursor:pointer' }, svg);
    var dok = el('rect', { fill: 'transparent' }, g); el('rect', { x: -66, y: -26, width: 132, height: 52, rx: 12, fill: '#fff', stroke: R.tut, 'stroke-width': 4 }, g); var t = A.yazi(g, 0, 11, m, { b: 32 });
    g.onclick = function () { bas(); }; g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); bas(); } });
    g.yaz = function (m) { t.textContent = m; g.setAttribute('aria-label', ad + ': ' + m); };
    g.olc = function (p, asagi) { var w = Math.max(66, p), h = Math.max(26, p); ver(dok, { x: -w, y: asagi ? -26 : -h, width: 2 * w, height: 2 * h }); }; return g;
  }

  /* ---- kuma düşen iki top: izin derinliği potansiyel enerjiyle orantılı. elle: top tutulup kaldırılır, bırakılınca düşer; düğmesi hafif ya da ağır yapar.
     EN: en çok bu kadar kaldırılır; dik telefonda iz, altındaki düğmeye değmez. Çukurdaki top parmak kaymadan tutulmuş sayılmaz (iz durur), çukurundan çıkmadan bırakılırsa geri düşer ---- */
  A.dusur = function (svg) {
    var B = {}, W, YK, H, EN, AZ = 24, r = 27, M = [], g = {}, dik;
    B.kur = function (L, elle) {
      M.forEach(function (q) { A.birak(q.is); }); dik = A.dik(); W = dik ? 540 : 1240; YK = dik ? 330 : 286; H = dik ? 480 : 420; EN = dik ? 190 : 228; ver(svg, { viewBox: '0 0 ' + W + ' ' + H });
      svg.textContent = ''; M = []; el('rect', { x: 0, y: YK, width: W, height: H - YK, fill: R.kum }, svg);
      for (var i = 0; i < 64; i++) el('circle', { cx: (i * 173 + 40) % W, cy: YK + 22 + (i * 71) % (H - YK - 32), r: 2.4, fill: '#C9AE74' }, svg);
      g.cukur = el('g', {}, svg); el('path', { d: 'M0 ' + YK + 'H' + W, stroke: R.ink, 'stroke-width': 5 }, svg); g.ust = el('g', {}, svg);
      L.forEach(function (m, n) {
        var x = dik ? [elle ? 130 : 64, elle ? 400 : 296][n] : [370, 790][n], q = { x: x, h: Math.min(m.h, EN), agir: m.agir, elle: elle, kuyu: 0 };
        q.cukur = el('path', { fill: 'var(--kagit)', stroke: R.ink, 'stroke-width': 5, 'stroke-linejoin': 'round', d: '' }, g.cukur); q.ust = el('path', { stroke: 'var(--kagit)', 'stroke-width': 7, d: '' }, g.ust);
        q.ok = el('path', { stroke: R.mavi, 'stroke-width': 7, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg); q.ad = A.yazi(svg, x + 84, 0, elle ? '' : m.ad, { yer: 'start', b: dik ? 29 : 36 });
        q.cizgi = el('path', { stroke: R.cizgi, 'stroke-width': 3, 'stroke-dasharray': '2 9', 'stroke-linecap': 'round' }, svg);
        q.kap = el('g', {}, svg); q.iz = A.yazi(svg, x - 52, 0, '', { yer: 'end', b: 26 }); q.izAd = elle ? '' : m.iz; q.ok2 = el('path', { stroke: R.ink, 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round', d: '' }, svg); M.push(q); topKoy(q); boyOk(q); yer(q, YK - q.h - r);
        if (elle) {
          q.tut = { ad: (n ? 'Sağdaki' : 'Soldaki') + ' top', al: function (x, y) { A.birak(q.is); q.is = null; q.fark = q.y - y; q.ic = q.y > YK - r - AZ; q.kuyu = Math.max(0, q.y + r - YK); }, cek: function (x, y) { var m = Math.min(y + q.fark, YK - r + q.d); if (q.ic && m > YK - r - AZ) yer(q, m); else kaldir(q, YK - r - m); }, tus: function (d) { kaldir(q, q.h + d * 12); }, koy: function () { if (q.ic) don(q); else dus(q); } };
          A.tut(svg, q.kap, q.tut); yer(q, q.y);
          q.dugme = degis(svg, x + (dik ? 0 : 150), dik ? H - 34 : YK + 46, (n ? 'Sağdaki' : 'Soldaki') + ' top', q.agir ? 'ağır' : 'hafif', function () { A.birak(q.is); q.is = null; q.agir = !q.agir; topKoy(q); B.olc(); kaldir(q, q.h); q.dugme.yaz(q.agir ? 'ağır' : 'hafif'); });
          q.dugme.setAttribute('data-n', n); svg.insertBefore(q.dugme, q.kap);                    // payları üst üste binerse parmak topu tutar
        }
        if (m.bitti) bit(q);
      });
      B.olc();
    };
    /* dokunma payları: resmin ekrandaki boyu değişince yeniden ölçülür. Topun payı yukarı uzar, düğmenin görünen yerini örtmez */
    B.olc = function () { var p = pay(svg); M.forEach(function (q) { if (!q.elle) return; var u = Math.max(39, p); ver(q.dok, { x: -u, y: 39 - 2 * u, width: 2 * u, height: 2 * u }); q.dugme.olc(p); }); };
    function topKoy(q) { q.kap.textContent = ''; if (q.elle) { q.dok = el('rect', { fill: 'transparent' }, q.kap); el('circle', { r: r + 9, fill: 'none', stroke: R.tut, 'stroke-width': 5, 'class': 'halka' }, q.kap); } topCiz(q.kap, r, q.agir); q.d = q.h * .2 * (q.agir ? 2 : 1); }
    function boyOk(q) { var ox = q.x + 62, u = YK - q.h; ver(q.ok, { d: q.h > 34 ? 'M' + ox + ' ' + (YK - 8) + 'V' + (u + 6) + 'M' + (ox - 13) + ' ' + (u + 17) + 'L' + ox + ' ' + (u + 3) + 'L' + (ox + 13) + ' ' + (u + 17) : '' }); ver(q.ad, { y: YK - q.h / 2 + 9 }); ver(q.cizgi, { d: 'M' + (q.x - 44) + ' ' + u + 'H' + (q.x + 44) }); }
    function kaldir(q, h) { q.ic = false; q.kuyu = 0; q.h = A.sinir(h, AZ, EN); q.d = q.h * .2 * (q.agir ? 2 : 1); ver(q.ok2, { d: '' }); boyOk(q); yer(q, YK - q.h - r); }
    function yer(q, y) {
      q.y = y; if (q.tut) q.tut.esik = y > YK - r ? 6 : 0; ver(q.kap, { transform: 'translate(' + q.x + ' ' + y + ')' }); var d = Math.max(q.kuyu, y + r - YK), c = Math.min(d, r), en = d > 0 ? (d < r ? Math.sqrt(r * r - (r - d) * (r - d)) : r) + 3 : 0;
      ver(q.cukur, { d: d > .5 ? 'M' + (q.x - en) + ' ' + YK + 'V' + (YK + d - c) + 'A' + en + ' ' + (c + 3) + ' 0 0 0 ' + (q.x + en) + ' ' + (YK + d - c) + 'V' + YK : '' }); ver(q.ust, { d: d > .5 ? 'M' + (q.x - en + 2.5) + ' ' + YK + 'H' + (q.x + en - 2.5) : '' });
    }
    function bit(q) { q.is = null; q.ic = false; q.kuyu = 0; yer(q, YK - r + q.d); q.iz.textContent = q.izAd || ''; ver(q.iz, { y: YK + q.d / 2 + 14 }); ver(q.ok2, { d: 'M' + (q.x - 40) + ' ' + (YK + 3) + 'V' + (YK + q.d) + 'M' + (q.x - 48) + ' ' + (YK + q.d) + 'H' + (q.x - 32) }); }
    function don(q) { var y0 = q.y, u = YK - r + q.d - y0; q.is = A.yuru(.18, function (k) { yer(q, y0 + u * k * k); }, function () { bit(q); }); }
    function dus(q, son) {
      q.kuyu = 0;
      var g0 = 980, t = Math.sqrt(2 * q.h / g0), v = g0 * t, a = v * v / (2 * q.d), t2 = v / a;                 // iz, topun başlangıçtaki enerjisiyle orantılı; gerçek kum bu kadar düzenli değildir
      q.is = A.yuru(t + t2, function (k) { var s = k * (t + t2); yer(q, s < t ? YK - r - q.h + g0 * s * s / 2 : YK - r + v * (s - t) - a * (s - t) * (s - t) / 2); }, function () { bit(q); if (son) son(); });
    }
    B.birak = function (bitti) { var kalan = M.length; M.forEach(function (q) { dus(q, function () { if (!--kalan && bitti) bitti(); }); }); };
    B.son = function () { M.forEach(bit); }; B.bitir = function () { M.forEach(function (q) { if (q.is) { A.birak(q.is); bit(q); } }); };
    B.hal = function () { return M.map(function (q) { return { h: q.h, agir: q.agir, bitti: !!q.is || q.y > YK - r }; }); }; return B;
  };

  /* ---- köpük bloğu iten iki top: blok, topun kinetik enerjisi bitene kadar gider. elle: sarı okun ucu çekilir (sürat), bırakılınca top gider ---- */
  A.it = function (svg) {
    var B = {}, W, H, r = 27, XB, M = [], dik;
    B.kur = function (L, elle) {
      M.forEach(function (q) { A.birak(q.is); }); dik = A.dik(); W = dik ? 580 : 1240; H = dik ? 460 : 416; XB = dik ? 250 : 450; ver(svg, { viewBox: '0 0 ' + W + ' ' + H });
      svg.textContent = ''; M = [];
      L.forEach(function (m, n) {
        var y = dik ? [168, 394][n] : [158, 362][n], q = { y: y, x0: 44, v: m.v, agir: m.agir };
        el('path', { d: 'M0 ' + (y + 3) + 'H' + W, stroke: R.ink, 'stroke-width': 6 }, svg); for (var x = XB + 12; x < W; x += 20) el('path', { d: 'M' + x + ' ' + (y + 12) + 'l-9 13', stroke: R.cizgi, 'stroke-width': 4, 'stroke-linecap': 'round' }, svg);
        q.iz = el('path', { stroke: R.ink, 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round', d: '' }, svg);
        q.eski = el('rect', { x: XB, y: y - 62, width: 58, height: 62, rx: 8, fill: 'none', stroke: R.cizgi, 'stroke-width': 3, 'stroke-dasharray': '3 9', 'stroke-linecap': 'round', opacity: 0 }, svg);
        q.blok = el('g', {}, svg); el('rect', { x: 0, y: y - 62, width: 58, height: 62, rx: 8, fill: '#F6C6D0', stroke: R.ink, 'stroke-width': 4 }, q.blok);
        q.ad = dik ? A.yazi(svg, 30, y - r - 94, elle ? '' : m.ad, { yer: 'start', b: 32 }) : A.yazi(svg, 34, y - r - 92, elle ? '' : m.ad, { yer: 'start', b: 36 }); q.kap = el('g', {}, svg); q.ok = el('g', {}, svg); q.izYazi = A.yazi(svg, 0, y + 52, m.iz || '', { b: 26 }); ver(q.izYazi, { opacity: 0 }); M.push(q); topKoy(q);
        if (elle) {
          q.uc = el('g', {}, svg); q.dok = el('rect', { fill: 'transparent' }, q.uc); el('circle', { r: 40, fill: 'transparent' }, q.uc); el('circle', { r: 21, fill: R.tut, stroke: R.ink, 'stroke-width': 4 }, q.uc); el('path', { d: 'M-10 0H10M-5-6-11 0-5 6M5-6 11 0 5 6', fill: 'none', stroke: R.ink, 'stroke-width': 3.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, q.uc);
          A.tut(svg, q.uc, { ad: (n ? 'Alttaki' : 'Üstteki') + ' topun sürati', al: function (x, y) { A.birak(q.is); q.is = null; q.fark = x || y ? ucu(q) - x : 0; }, cek: function (x) { hizla(q, (x + q.fark - q.x0 + 10 - 46 - 26) / 60); }, tus: function (d) { hizla(q, q.v + d * .1); }, koy: function () { git(q); } });
          q.dugme = degis(svg, dik ? 76 : 345, dik ? y + 38 : y - 92, (n ? 'Alttaki' : 'Üstteki') + ' top', q.agir ? 'ağır' : 'hafif', function () { A.birak(q.is); q.is = null; q.agir = !q.agir; topKoy(q); hizla(q, q.v); q.dugme.yaz(q.agir ? 'ağır' : 'hafif'); });
          q.dugme.setAttribute('data-n', n); svg.appendChild(q.kap); q.kap.style.pointerEvents = 'none';                    // top dokunuşu yutmasın, yakınındaki düğmeye yine basılır
        }
        okCiz(q); yer(q, q.x0); if (m.bitti) bit(q);
      });
      B.olc();
    };
    /* dokunma payları: geniş ekranda okun ucununki yukarı, düğmeninki aşağı uzar; birbirlerinin görünen yerini örtmezler */
    B.olc = function () { var p = pay(svg); M.forEach(function (q) { if (!q.uc) return; var u = Math.max(p, 24), a = dik ? u : 24; ver(q.dok, { x: -u, y: a - 2 * u, width: 2 * u, height: 2 * u }); q.dugme.olc(p, !dik); }); };
    function ucu(q) { return q.x0 - 10 + 46 + 60 * q.v + 26; }
    function topKoy(q) { q.kap.textContent = ''; q.top = topCiz(q.kap, r, q.agir); q.d = q.v * q.v * (q.agir ? 2 : 1) * (dik ? 32 : 82); }
    function okCiz(q) { q.ok.textContent = ''; var u = q.uc ? 46 + 60 * q.v : 69 * q.v - 12; el('path', { d: 'M0 0H' + (u - 12), stroke: R.ink, 'stroke-width': 15, 'stroke-linecap': 'round' }, q.ok); el('path', { d: 'M' + (u - 16) + '-20 ' + (u + 12) + ' 0 ' + (u - 16) + ' 20Z', fill: R.sari, stroke: R.ink, 'stroke-width': 4, 'stroke-linejoin': 'round' }, q.ok); el('path', { d: 'M0 0H' + (u - 10), stroke: R.sari, 'stroke-width': 8, 'stroke-linecap': 'round' }, q.ok); }
    function hizla(q, v) { q.v = A.sinir(v, .5, 2); q.d = q.v * q.v * (q.agir ? 2 : 1) * (dik ? 32 : 82); okCiz(q); ver(q.iz, { d: '' }); ver(q.eski, { opacity: 0 }); yer(q, q.x0); }
    function yer(q, x) { var it = Math.max(0, x + r + 2 - XB), so = A.sinir((XB - r - x) / 40, 0, 1); q.x = x; ver(q.top, { transform: 'translate(' + x + ' ' + (q.y - r) + ')' }); q.top.don((x - q.x0) / r * 57.3); ver(q.blok, { transform: 'translate(' + (XB + it) + ' 0)' }); ver(q.ok, { transform: 'translate(' + ((q.uc ? q.x0 : x) - 10) + ' ' + (q.y - r - 58) + ')', opacity: q.uc ? 1 : so }); if (q.uc) ver(q.uc, { transform: 'translate(' + ucu(q) + ' ' + (q.y - r - 58) + ')' }); }
    function bit(q) { q.is = null; yer(q, XB - r - 2 + q.d); ver(q.eski, { opacity: 1 }); ver(q.iz, { d: 'M' + XB + ' ' + (q.y + 34) + 'H' + (XB + q.d) + 'M' + XB + ' ' + (q.y + 26) + 'v16M' + (XB + q.d) + ' ' + (q.y + 26) + 'v16' }); }
    function git(q, son) {
      var v = q.v * 210, y0 = XB - r - 2 - q.x0, t = y0 / v, a = v * v / (2 * q.d), t2 = v / a;                 // sürtünen zemin hep aynı kuvvetle durdurur
      q.is = A.yuru(t + t2, function (k) { var s = k * (t + t2); yer(q, s < t ? q.x0 + v * s : q.x0 + y0 + v * (s - t) - a * (s - t) * (s - t) / 2); }, function () { bit(q); if (son) son(); });
    }
    B.birak = function (bitti) { var kalan = M.length; M.forEach(function (q) { git(q, function () { if (!--kalan && bitti) bitti(); }); }); };
    B.son = function () { M.forEach(bit); }; B.bitir = function () { M.forEach(function (q) { if (q.is) { A.birak(q.is); bit(q); } }); };
    B.hal = function () { return M.map(function (q) { return { v: q.v, agir: q.agir, bitti: !!q.is || q.x > q.x0 }; }); }; return B;
  };
})();

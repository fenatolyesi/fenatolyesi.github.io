// başlık: Gölge neden uzayıp kısalır?
(function () {
  'use strict';
  var KAGIT = '#D6E6B9', INK = '#24331A', TUT = '#FF7033', PERDE = '#FFFDEB', GOLGE = '#7F9460', TAHTA = '#B98A56', TAHTA2 = '#9B7044', SARI = '#FFC93C', ISIN = '#F2B705', BEYAZ = '#FFFFFF', FARE = '#6D7A94', KEDI = '#4B3A5E';
  var G = {}, sahne = 'kukla', tahmin = null, topuz = null, fare = 1.7, isinlar = 0, isinH = 0, kedi = false, korku = 0, gunesA = 24, iz = [], bulut = false, kol = null;
  var ZF = 10, YF = 3.7, RAD = Math.PI / 180;                     // fenerin perdeye uzaklığı ve yüksekliği

  /* Eğik bakış: x perde boyunca, y yukarı, z perdeden fenere doğru. Gölge benzer üçgenlerden, tam hesapla. */
  function P(x, y, z) { return [G.x + G.u * (x * .6 - z * .84), G.y + G.u * (x * .27 + z * .3 - y)]; }
  function golgeP(x, y, z) { var k = ZF / (ZF - z); return [x * k, YF + (y - YF) * k]; }
  function yolu(g, L) { g.beginPath(); L.forEach(function (p, i) { g[i ? 'lineTo' : 'moveTo'](p[0], p[1]); }); g.closePath(); }
  function boya(g, L, renk, cizgi, w) { yolu(g, L); if (renk) { g.fillStyle = renk; g.fill(); } if (cizgi) { g.strokeStyle = cizgi; g.lineWidth = w || 3.5; g.lineJoin = 'round'; g.stroke(); } }

  /* ---- siluetler: kapalı eğrilerin listesi. Birim: fare ve kedi kendi boyuna göre ---- */
  function elips(cx, cy, rx, ry, a) { var n = [], c = Math.cos(a || 0), s = Math.sin(a || 0); for (var i = 0; i < 40; i++) { var t = i / 40 * 6.28318, x = Math.cos(t) * rx, y = Math.sin(t) * ry; n.push([cx + x * c - y * s, cy + x * s + y * c]); } return n; }
  function serit(p0, p1, p2, p3, w0, w1) { var a = [], b = []; for (var i = 0; i <= 22; i++) { var t = i / 22, u = 1 - t, x = u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0], y = u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1], dx = 3 * u * u * (p1[0] - p0[0]) + 6 * u * t * (p2[0] - p1[0]) + 3 * t * t * (p3[0] - p2[0]), dy = 3 * u * u * (p1[1] - p0[1]) + 6 * u * t * (p2[1] - p1[1]) + 3 * t * t * (p3[1] - p2[1]), L = Math.hypot(dx, dy) || 1, w = w0 + (w1 - w0) * t; a.push([x - dy / L * w, y + dx / L * w]); b.unshift([x + dy / L * w, y - dx / L * w]); } return a.concat(b); }
  var FARES = [serit([.36, -.72], [1.15, -.95], [1.1, .1], [1.5, -.12], .07, .03), elips(0, -.36, .5, .62), elips(0, .34, .4, .36), elips(-.4, .74, .33, .33), elips(.4, .74, .33, .33)];
  var KEDIS = [serit([.42, -.8], [1.15, -1.05], [1.28, -.05], [.86, .28], .13, .09), elips(0, -.42, .56, .66), elips(0, .44, .5, .42), [[-.49, .5], [-.47, 1.16], [-.1, .8]], [[.49, .5], [.47, 1.16], [.1, .8]]];
  var KUK = { fare: { s: FARES, b: 1.12, renk: FARE, y: YF - .05 }, kedi: { s: KEDIS, b: 1.62, renk: KEDI, y: YF - .1 } };
  function nokta(k, p) { return [k.x + p[0] * k.b, k.y + p[1] * k.b]; }
  function golgeCiz(g, k, z) { k.s.concat([[[-.035, -.9], [.035, -.9], [.035, -4], [-.035, -4]]]).forEach(function (L) { boya(g, L.map(function (p) { var q = nokta(k, p), s = golgeP(q[0], q[1], z); return P(s[0], s[1], 0); }), GOLGE); }); }
  function kuklaCiz(g, k, z, ad) {
    var a = P(k.x, 0, z), b = P(k.x, k.y - .8 * k.b, z), w = Math.max(3, G.u * .07); g.strokeStyle = INK; g.lineCap = 'round'; g.lineWidth = w * 2.4; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); g.strokeStyle = TAHTA; g.lineWidth = w; g.stroke();
    var L = k.s.map(function (l) { return l.map(function (p) { var q = nokta(k, p); return P(q[0], q[1], z); }); }); L.forEach(function (l) { boya(g, l, null, INK, w * 2); }); L.forEach(function (l) { boya(g, l, k.renk); });
    var goz = function (x, y, r) { var q = nokta(k, [x, y]), e = P(q[0], q[1], z); g.beginPath(); g.ellipse(e[0], e[1], r * k.b * G.u * .72, r * k.b * G.u, 0, 0, 7); g.fillStyle = BEYAZ; g.fill(); S.daire(g, e[0], e[1], r * k.b * G.u * .42, INK); };
    if (ad === 'fare') { goz(-.15, .42, .085); goz(.15, .42, .085); var bu = nokta(k, [0, .22]), be = P(bu[0], bu[1], z); S.daire(g, be[0], be[1], .06 * k.b * G.u, '#F2A9B8'); [[-.4, .74], [.4, .74]].forEach(function (c) { var q = nokta(k, c), e = P(q[0], q[1], z); g.beginPath(); g.ellipse(e[0], e[1], .17 * k.b * G.u * .72, .17 * k.b * G.u, 0, 0, 7); g.fillStyle = '#F2A9B8'; g.fill(); }); }
    else { var r = .1 + .07 * korku; goz(-.19, .5, r); goz(.19, .5, r); }
  }
  function sinir(k) { var L = 1e9, R = -1e9, U = -1e9, D = 1e9; k.s.forEach(function (l) { l.forEach(function (p) { var q = nokta(k, p); L = Math.min(L, q[0]); R = Math.max(R, q[0]); U = Math.max(U, q[1]); D = Math.min(D, q[1]); }); }); return [L, R, U, D]; }
  function boyu(k, z) { var b = sinir(k); return (b[2] - b[3]) * ZF / (ZF - z); }

  function kuklaSahne(g, dt) {
    isinlar += (isinH - isinlar) * Math.min(1, dt * 3); var f = KUK.fare, c = KUK.kedi, X = 5.3, H = 7.7, w = Math.max(3.5, G.u * .085);
    // masa ve perde
    boya(g, [P(-X, 0, -.5), P(X, 0, -.5), P(X, 0, 0), P(1.5, 0, 0), P(1.5, 0, ZF + 1), P(-1.5, 0, ZF + 1), P(-1.5, 0, 0), P(-X, 0, 0)], TAHTA, INK, w); var o = P(1.5, 0, ZF + 1), o2 = P(-1.5, 0, ZF + 1), oo = P(1.5, 0, 0), r = P(X, 0, 0), r2 = P(X, 0, -.5);
    var t = G.u * .3; boya(g, [o2, o, [o[0], o[1] + t], [o2[0], o2[1] + t]], TAHTA2, INK, w); boya(g, [o, oo, [oo[0], oo[1] + t], [o[0], o[1] + t]], TAHTA2, INK, w); boya(g, [oo, r, [r[0], r[1] + t], [oo[0], oo[1] + t]], TAHTA2, INK, w); boya(g, [r, r2, [r2[0], r2[1] + t], [r[0], r[1] + t]], TAHTA2, INK, w);
    var perde = [P(-X, 0, 0), P(X, 0, 0), P(X, H, 0), P(-X, H, 0)]; boya(g, perde, PERDE, INK, w * 1.3);
    g.save(); yolu(g, perde); g.clip(); golgeCiz(g, f, fare); if (kedi) golgeCiz(g, c, 1.5); g.restore(); boya(g, perde, null, INK, w * 1.3);
    if (tahmin) { var b = P(X, H, 0); S.pankart(g, b[0] - 2, b[1], G.pan, tahmin, INK, -1); }
    if (kedi) kuklaCiz(g, c, 1.5, 'kedi');
    // ışınlar: fenerden farenin kenarlarına, oradan perdeye. Kesilen ışık perdeye varamaz
    var L = P(0, YF, ZF), s = sinir(f), uc = [[-.4 * f.b + f.x, 1.07 * f.b + f.y], [.4 * f.b + f.x, 1.07 * f.b + f.y], [f.x - .5 * f.b, f.y - .5 * f.b], [f.x + .5 * f.b, f.y - .75 * f.b]];
    if (isinlar > .02) { g.globalAlpha = isinlar; g.lineCap = 'round'; uc.forEach(function (p) { var a = P(p[0], p[1], fare), q = golgeP(p[0], p[1], fare), e = P(q[0], Math.max(0, q[1]), 0); g.strokeStyle = ISIN; g.lineWidth = Math.max(3, G.u * .075); g.beginPath(); g.moveTo(L[0], L[1]); g.lineTo(e[0], e[1]); g.stroke(); S.daire(g, e[0], e[1], Math.max(3, G.u * .08), ISIN); }); g.globalAlpha = 1; }
    if (topuz) topuz.ciz(g); kuklaCiz(g, f, fare, 'fare'); if (topuz) topuz.ciz(g);
    // fener
    var a0 = P(0, 0, ZF), R = G.u * .34; g.strokeStyle = INK; g.lineWidth = w * 2.6; g.beginPath(); g.moveTo(a0[0], a0[1]); g.lineTo(L[0], L[1]); g.stroke(); S.daire(g, a0[0], a0[1], w * 2.2, INK); var h = g.createRadialGradient(L[0], L[1], R * .6, L[0], L[1], R * 3.4); h.addColorStop(0, 'rgba(255,214,90,.85)'); h.addColorStop(1, 'rgba(255,214,90,0)'); S.daire(g, L[0], L[1], R * 3.4, h); S.daire(g, L[0], L[1], R, '#FFF3C4', INK, w);
  }

  /* ---- dışarısı: Güneş'in gökteki yolu (ekinoks, 39. enlem). Kuzeyden güneye bakıyoruz, doğu solda. ---- */
  var COCUK = [elips(0, .87, .125, .13), [[-.15, .73], [.15, .73], [.21, .36], [-.21, .36]], [[-.13, .38], [-.02, .38], [-.03, 0], [-.12, 0]], [[.02, .38], [.13, .38], [.12, 0], [.03, 0]], serit([-.13, .7], [-.24, .62], [-.28, .54], [-.3, .42], .036, .03), serit([.13, .7], [.24, .72], [.3, .8], [.33, .93], .036, .03), elips(-.16, .92, .06, .075, .5), elips(.16, .92, .06, .075, -.5)];
  function gunes(h) { var c = Math.cos(h * RAD), s = Math.sin(h * RAD), f = 39 * RAD; return { d: c, g: s * Math.sin(f), y: s * Math.cos(f) }; }                                    // doğu, güney, yukarı
  function golgeV(h) { var n = gunes(h); return [n.d / n.y, n.g / n.y]; }              // birim boy için: batıya (sağa) ve kuzeye (bize doğru)
  function gy(h) { return [G.gx - Math.cos(h * RAD) * G.rx, G.gy - Math.sin(h * RAD) * G.ry]; }
  function disari(g, dt) {
    g.fillStyle = bulut ? '#D3DADF' : '#BFE3F0'; g.fillRect(0, 0, S.w, S.h); var y = G.gy;
    if (!bulut) { g.setLineDash([2, 12]); g.strokeStyle = '#7FB3C6'; g.lineWidth = 3.5; g.lineCap = 'round'; g.beginPath(); for (var h = 14; h <= 166; h += 4) { var p = gy(h); g[h === 14 ? 'moveTo' : 'lineTo'](p[0], p[1]); } g.stroke(); g.setLineDash([]); }
    g.fillStyle = bulut ? '#A9BD90' : '#A9CE7E'; g.fillRect(0, y - G.c * .06, S.w, S.h);
    var u = G.c, X = G.gx, Y = y + G.c * .16;
    if (!bulut) {
      iz.forEach(function (q) { S.daire(g, X + q[0] * u, Y + q[1] * u * .4, 5, '#DDF0BF', '#6E8F4B', 2.6); });
      var v = golgeV(gunesA); COCUK.forEach(function (L) { boya(g, L.map(function (p) { return [X + (p[0] + p[1] * v[0]) * u, Y + p[1] * v[1] * u * .4]; }), '#6E8F4B', '#6E8F4B', u * .075); });     // çizgi payı: bedenin kalınlığı
      var s = gy(gunesA), r = G.gr; S.daire(g, s[0], s[1], r * 1.5, 'rgba(255,201,60,.28)'); S.daire(g, s[0], s[1], r, SARI); if (kol && kol.acik) S.daire(g, s[0], s[1], r + 9, null, TUT, 6);
    } else { [[-.9, .18, 1], [.55, .05, 1.25], [1.7, .22, .9], [-2.3, .06, 1.1]].forEach(function (b) { var bx = X + b[0] * G.c * 1.1; if (!S.dik && bx < S.w * .5) return; var by = (S.dik ? S.ust + G.c * .3 : S.h * .19) + b[1] * G.c, q = G.c * .24 * b[2]; [[-1.2, .1, .72], [-.3, -.35, 1], [.75, -.1, .85], [1.5, .25, .55], [.1, .3, .9]].forEach(function (k) { S.daire(g, bx + k[0] * q, by + k[1] * q, k[2] * q, '#F4F7F8'); }); }); }
    var L = COCUK.map(function (l) { return l.map(function (p) { return [X + p[0] * u, Y - p[1] * u]; }); }), renk = ['#E9B48C', '#C2415B', '#2F4A7A', '#2F4A7A', '#E9B48C', '#E9B48C', '#4A2C22', '#4A2C22'], w = Math.max(3, u * .024);
    [6, 7, 2, 3, 4, 5, 1, 0].forEach(function (i) { boya(g, L[i], renk[i], INK, w); }); g.beginPath(); g.arc(X, Y - .9 * u, u * .128, Math.PI * 1.02, Math.PI * 1.98); g.closePath(); g.fillStyle = '#4A2C22'; g.fill(); g.strokeStyle = INK; g.lineWidth = w; g.stroke(); [-.045, .045].forEach(function (d) { S.daire(g, X + d * u, Y - .86 * u, u * .014, INK); });
  }

  function ciz(g, dt) { g.fillStyle = KAGIT; g.fillRect(0, 0, S.w, S.h); if (kedi) korku += ((G.buyuk ? 1 : 0) - korku) * Math.min(1, dt * 7); if (sahne === 'kukla') kuklaSahne(g, dt); else disari(g, dt); }
  function yerles() {
    var ust = S.dik ? S.ust - 6 : 30, alt = S.h - (S.dik ? S.altta : 26), en = S.dik ? S.w - 18 : S.w * .575; G.u = Math.min(en / 13.6, (alt - ust) / 13.2); G.x = (S.dik ? S.w * .5 : S.w * .705) + 3.35 * G.u; G.y = ust + ((alt - ust) - 13.2 * G.u) / 2 + 9.2 * G.u; G.pan = S.sinir(1.9 * G.u, 50, 110); G.w = Math.max(3.5, G.u * .085);
    // dışarı
    G.gy = S.h - (S.dik ? S.altta + (S.h - S.altta - S.ust) * .3 : S.h * .27); G.c = S.dik ? Math.min((G.gy - S.ust) * .52, S.w * .42) : S.h * .36; G.gx = S.w * (S.dik ? .5 : .68); G.rx = S.dik ? S.w * .42 : Math.min(S.w * .27, S.h * .72); G.gr = S.sinir(24 * S.b, 17, 40); G.ry = S.dik ? G.gy - S.ust - G.gr - 4 : G.gy - G.gr - 62;
    if (topuz) topuz.duzelt(); if (kol) kol.duzelt();
  }
  function kaydir(is) { topuz = S.topuz({ ad: 'Fareyi oynat', k: (fare - 1.7) / 4.9, ink: INK, ray: false, yer: function () { var a = P(KUK.fare.x, 0, 1.7), b = P(KUK.fare.x, 0, 6.6); return [a[0], a[1], b[0], b[1]]; }, deg: function (k) { fare = 1.7 + 4.9 * k; if (is) is(k); }, birak: function () { if (G.birak) G.birak(); } }); }
  function sifirla(s) { sahne = s; tahmin = null; topuz = null; kol = null; kedi = false; korku = 0; isinH = 0; G.buyuk = false; G.birak = null; bulut = false; iz = []; KUK.fare.x = 0; }

  var adimlar = [
    /* 1. Tahmin et, sonra çek */
    { iki: true, gir: function () {
        sifirla('kukla'); fare = 1.7; isinlar = 0; var self = this, bitti = false;
        S.de('Fareyi fenere yaklaştırırsan gölgesi ne olur?');
        S.secenek(['Küçülür', 'Aynı kalır', 'Büyür'], sec);
        function sec(i) { S.dugmeSayisi(1); tahmin = ['küçülür', 'aynı kalır', 'büyür'][i]; S.de('Bayrakta tahminin yazıyor. Fareyi fenere doğru çek.', 'Turuncu topuzdan tut.'); kaydir(function (k) { if (k > .82) tam(i); }); self.ileri = function () { S.yuru(topuz.k, 1, 1300, topuz.koy); return true; }; }
        function tam(i) { if (bitti) return; bitti = true; self.ileri = null; S.de(i === 2 ? 'Bildin, büyüdü. Oysa fare hiç büyümedi.' : 'Büyüdü! Oysa fare hiç büyümedi.', 'Değişen yalnız fenere olan uzaklığı.'); S.devam(); }
        this.ileri = function () { sec(2); };
      } },
    /* 2. Neden? Işınlara bak */
    { gir: function () {
        sifirla('kukla'); isinH = 1; var self = this, yakin = fare > 5.4, uzak = fare < 2.6, bitti = false;
        S.de('Işık fenerden dümdüz çıkar. Sarı çizgileri izle.', 'Fareyi ileri geri götür.');
        kaydir(function (k) { if (k > .8) yakin = true; if (k < .2) uzak = true; if (yakin && uzak) tam(); });
        function tam() { if (bitti) return; bitti = true; self.ileri = null; S.sonra(500, function () { S.de('Fenere yaklaşan fare daha çok ışığın yolunu kesiyor.', 'Işık dönüp dolaşamaz. Kesilen ışık perdeye varamaz, orası karanlık kalır.'); S.devam(); }); }
        this.ileri = function () { if (!bitti) S.yuru(topuz.k, 1, 1100, topuz.koy, function () { S.yuru(1, .1, 1400, topuz.koy); }); return true; };
      } },
    /* 3. Görev: fareyi kediden büyük göster */
    { gir: function () {
        sifirla('kukla'); kedi = true; KUK.fare.x = -1.25; KUK.kedi.x = 2.5; fare = 2.2; isinlar = 0; var self = this, bitti = false;
        S.de('Fareyi kediden daha büyük göster.', 'Kediyi oynatamazsın, yalnız fareyi.');
        kaydir(function () { G.buyuk = boyu(KUK.fare, fare) > boyu(KUK.kedi, 1.5) * 1.06; }); G.birak = function () { if (G.buyuk) tam(); else S.de('Farenin gölgesi hâlâ küçük.', 'Biraz daha oynat.'); };
        function tam() { if (bitti) return; bitti = true; self.ileri = null; G.birak = null; S.de('Kedi korktu! Küçücük fare kocaman göründü.', 'Gölge oyununda dev yapmanın yolu bu: Küçük kuklayı ışığa yaklaştır.'); S.devam(); }
        this.ileri = function () { if (!bitti) S.yuru(topuz.k, .92, 1500, topuz.koy, tam); return true; };
      } },
    /* 4. Adını koy: Güneş ve gölge */
    { gir: function () {
        sifirla('disari'); gunesA = 24; var self = this, enAz = 90, enCok = 0, bitti = false;
        S.de('Şimdi ışık Güneş’ten geliyor. Onu sabahtan akşama götür.', 'Gölgenin ucuna dikkat et.');
        kol = S.tut({ ad: 'Güneş', cap: 98, cek: function (x, y) { koy(Math.atan2((G.gy - y) / G.ry, (G.gx - x) / G.rx) / RAD); }, tus: function (dx, dy) { koy(gunesA + (dx - dy) * 6); } });
        kol.duzelt = function () { var p = gy(gunesA); kol.yer(p[0], p[1]); }; kol.duzelt();
        function koy(h) { if (h < -90) h = 180; h = S.sinir(h, 17, 163); gunesA = h; kol.duzelt(); var v = golgeV(h), s = iz.some(function (q) { return Math.abs(q[2] - h) < 11; }); if (!s) iz.push([.99 * v[0], .99 * v[1], h]); enCok = Math.max(enCok, h); if (enCok > 150) tam(); }
        function tam() { if (bitti) return; bitti = true; self.ileri = null; S.de('Güneş alçaktayken gölge uzun, yükselince kısa.', 'Işığın varamadığı bu karanlık yere gölge denir.'); S.devam(); }
        this.ileri = function () { if (!bitti) S.yuru(gunesA, 160, 2800, koy); return true; };
      } },
    /* 5. Son soru */
    { son: true, gir: function () { sifirla('disari'); bulut = true; S.de('Bulutlu günde gölgen neden kaybolur?', 'Yanındakiyle konuş. İpucu: Bulut varken ışık sana hangi yönlerden geliyor?'); S.bitir({}); } }
  ];
  S.kur({ sutun: true, kagit: KAGIT, altyazi: INK, yazi: INK, odak: INK, yerles: yerles, ciz: ciz, adimlar: adimlar });
  window.__D = { G: G, KUK: KUK, boyu: boyu, golgeV: golgeV, golgeP: golgeP, fare: function () { return fare; }, gy: gy };
})();

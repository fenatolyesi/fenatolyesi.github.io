// başlık: Tüy mü önce düşer, top mu?
(function () {
  'use strict';
  var KAGIT = '#DCEBE1', INK = '#1B3340', TUT = '#FF7033', HAVA = '#A9D3E6', BOS = '#F6FAF8', BEYAZ = '#FFFFFF', IZ = '#8FB0B0', TANE = '#7DB4CE';
  var G = {}, hava = 1, kol = null, pompa = 0, iz = [], kos = false, sure = 0, indi = 0, bitince = null, tane = [], tahmin = null;
  // Cisimler: vs = havadaki en yüksek düşme sürati (m/s). Yükseklik 5 m, ağır çekim.
  var N = { top: { vs: 45, y: 0, v: 0, t: 0 }, tuy: { vs: 1.75, y: 0, v: 0, t: 0 } }, YUK = 5, YAVAS = .5;
  for (var i = 0, s = 11; i < 110; i++) { s = (s * 16807) % 2147483647; var a = s / 2147483647; s = (s * 16807) % 2147483647; tane.push([a, s / 2147483647, i * 1.7]); }

  function dus(c, dt) { if (c.y >= YUK) return; var n = Math.max(1, Math.ceil(dt / .002)), h = dt / n; for (var i = 0; i < n; i++) { var g = (G.ay ? 1.62 : 9.8) * (1 - hava * c.v * Math.abs(c.v) / (c.vs * c.vs)); c.v += g * h; c.y += c.v * h; c.t += h; if (c.y >= YUK) { c.y = YUK; c.v = 0; return; } } }
  function basa() { ['top', 'tuy'].forEach(function (k) { N[k].y = N[k].v = N[k].t = 0; }); iz = []; kos = false; sure = 0; indi = 0; }
  function birak(is) { basa(); kos = true; bitince = is; }

  function Y(y) { return G.ust + (G.alt - G.ust) * y / YUK; }
  function topCiz(g, x, y, r) { S.daire(g, x, y, r, INK); S.daire(g, x + r * .28, y - r * .34, r * .1, KAGIT); S.daire(g, x + r * .56, y - r * .2, r * .1, KAGIT); S.daire(g, x + r * .3, y - r * .02, r * .1, KAGIT); }
  function tuyCiz(g, x, y, r, a, renk) {
    g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(-r * 1.15, r * .1); g.bezierCurveTo(-r * .7, -r * .62, r * .5, -r * .66, r * 1.25, -r * .16); g.bezierCurveTo(r * .75, r * .42, -r * .4, r * .5, -r * 1.15, r * .1); g.closePath();
    g.fillStyle = renk || BEYAZ; g.fill(); g.strokeStyle = INK; g.lineWidth = Math.max(2.4, r * .11); g.lineJoin = g.lineCap = 'round'; g.stroke();
    g.beginPath(); g.moveTo(-r * 1.55, r * .24); g.quadraticCurveTo(-r * .2, -r * .02, r * .85, -r * .13); g.moveTo(-r * .3, r * .0); g.lineTo(-r * .02, -r * .34); g.moveTo(r * .2, -r * .06); g.lineTo(r * .46, -r * .34); g.moveTo(-r * .1, 0); g.lineTo(r * .22, r * .24); g.stroke(); g.restore();
  }
  function salin(k) { var t = N.tuy.t, b = S.sinir(t * 2, 0, 1) * hava; return { x: Math.sin(t * 3.1) * G.gen * .075 * b, a: Math.cos(t * 3.1) * .5 * b }; }

  function ciz(g, dt) {
    if (kos) {
      var d = dt * (G.ay ? 1 : YAVAS); dus(N.top, d); dus(N.tuy, d); sure += d;
      while (iz.length * .16 <= sure - .16 && iz.length < 40) { iz.push({ a: N.top.y, b: N.tuy.y, bx: salin().x }); }
      if (N.top.y >= YUK && N.tuy.y >= YUK) { kos = false; var f = bitince; bitince = null; if (f) S.sonra(350, f); }
    }
    if (G.ay) { ayCiz(g); return; }
    g.fillStyle = KAGIT; g.fillRect(0, 0, S.w, S.h);
    var x = G.x - G.gen / 2, y = G.ust - G.pay, w = G.gen, h = G.alt - G.ust + G.pay + 4, r = G.gen * .22, yolu = function () { g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r); g.lineTo(x + w, y + h); g.closePath(); };
    yolu(); g.fillStyle = BOS; g.fill(); g.globalAlpha = hava; g.fillStyle = HAVA; g.fill(); g.globalAlpha = 1;
    g.save(); yolu(); g.clip();
    tane.forEach(function (p, i) {                              // hava tanecikleri: boşaldıkça azalır
      if (i >= tane.length * hava) return; var t = S.az ? 0 : S.t;
      S.daire(g, x + w * p[0] + Math.sin(t * .9 + p[2]) * 7, y + h * p[1] + Math.cos(t * .7 + p[2] * 1.3) * 7, 2.2, TANE);
    });
    var xa = G.x - w * .23, xb = G.x + w * .23, bosluk = hava < .02;
    iz.forEach(function (z) { if (bosluk) { g.beginPath(); g.moveTo(xa, Y(z.a) - G.R * .8); g.lineTo(xb, Y(z.b) - G.R * .8); g.strokeStyle = IZ; g.lineWidth = 2.5; g.setLineDash([2, 9]); g.lineCap = 'round'; g.stroke(); g.setLineDash([]); } S.daire(g, xa, Y(z.a) - G.R * .8, 5.5, BEYAZ, INK, 2.6); S.daire(g, xb + z.bx, Y(z.b) - G.R * .8, 5.5, BEYAZ, INK, 2.6); });
    g.restore();
    yolu(); g.strokeStyle = INK; g.lineWidth = 5; g.lineJoin = 'round'; g.stroke();
    g.fillStyle = INK; g.fillRect(x - 16, y + h, w + 32, 12);
    if (tahmin) S.bayrak(g, tahmin === 'top' ? xa + G.R * 1.65 : tahmin === 'tuy' ? xb - G.R * 1.9 : G.x - G.R * .5, y + h - 3, G.R * 2, tahmin === 'tuy' ? -1 : 1, INK);   // tek bayrak: seçilenin yanında, eşitse ortada
    // askı
    var tut = !kos && N.top.y === 0; g.strokeStyle = INK; g.lineWidth = 5; g.lineCap = 'round'; [xa, xb].forEach(function (q) { g.beginPath(); g.moveTo(q, y + 3); g.lineTo(q, y + G.pay - G.R * (tut ? 1.9 : 2.5)); g.stroke(); });
    var q = salin(); topCiz(g, xa, Y(N.top.y) - G.R, G.R); tuyCiz(g, xb + q.x, Y(N.tuy.y) - G.R * .5, G.R * 1.02, N.tuy.y >= YUK ? 0 : q.a);
    // pompa
    if (G.pompa) {
      var px = G.px, gen = 46 * Math.max(.85, S.b), ta = G.ta, ust = ta - G.pH, ky = G.py(pompa);
      g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.moveTo(x + w, ta - 16); g.lineTo(px, ta - 16); g.stroke();
      g.lineWidth = 7; g.beginPath(); g.moveTo(px, ky); g.lineTo(px, ust + 12); g.stroke();
      g.fillStyle = BEYAZ; g.beginPath(); g.rect(px - gen / 2, ust, gen, G.pH); g.fill(); g.lineWidth = 4.5; g.stroke();
      var pis = S.ara(ust + 14, ta - 22, pompa); g.fillStyle = INK; g.fillRect(px - gen / 2 + 2, pis, gen - 4, 10); g.lineWidth = 7; g.beginPath(); g.moveTo(px, pis); g.lineTo(px, ky); g.stroke();
      g.lineWidth = 20 * Math.max(.85, S.b); g.strokeStyle = INK; g.beginPath(); g.moveTo(px - gen * .72, ky); g.lineTo(px + gen * .72, ky); g.stroke(); g.lineWidth -= 7; g.strokeStyle = kol && kol.acik ? TUT : IZ; g.beginPath(); g.moveTo(px - gen * .72, ky); g.lineTo(px + gen * .72, ky); g.stroke();
    }
  }
  function cekic(g, x, y, r) { g.save(); g.translate(x, y); g.fillStyle = '#C98B4B'; g.strokeStyle = '#0E1530'; g.lineWidth = Math.max(2.5, r * .1); g.lineJoin = 'round'; g.beginPath(); g.rect(-r * .13, -r * .7, r * .26, r * 1.75); g.fill(); g.stroke(); g.fillStyle = '#DDE3EE'; g.beginPath(); g.rect(-r * .72, -r * 1.12, r * 1.44, r * .56); g.fill(); g.stroke(); g.restore(); }
  function ayCiz(g) {                                            // son soru: Ay yüzeyi
    g.fillStyle = '#18224A'; g.fillRect(0, 0, S.w, S.h); var y0 = G.yer;
    g.fillStyle = '#C9CEDC'; g.beginPath(); g.moveTo(0, S.h); g.lineTo(0, y0 + 26); g.quadraticCurveTo(S.w * .55, y0 - 34, S.w, y0 + 14); g.lineTo(S.w, S.h); g.fill();
    [[.12, .5, 46], [.42, .72, 30], [.9, .42, 58], [.66, .82, 38]].forEach(function (k) { g.beginPath(); g.ellipse(S.w * k[0], y0 + (S.h - y0) * k[1], k[2] * S.b, k[2] * .26 * S.b, 0, 0, 7); g.fillStyle = '#A9B0C4'; g.fill(); });
    var ust = S.dik ? S.ust + G.R * 1.6 : S.h * .2, yy = function (v) { return S.ara(ust, y0 - G.R * .9, v / YUK); };
    cekic(g, G.x - G.gen * .23, yy(N.top.y), G.R); tuyCiz(g, G.x + G.gen * .23, yy(N.tuy.y) + (N.tuy.y >= YUK ? G.R * .6 : 0), G.R * 1.02, 0);
  }
  function yerles() {
    G.yer = S.h - S.altta - (S.dik ? 30 : 44);
    G.R = S.sinir(36 * S.b, 20, 50); G.pay = G.R * 2.9;
    if (S.dik) { G.gen = S.w * .54; G.x = S.w * .37; G.ust = S.ust + G.pay - 6; G.alt = S.h - S.altta - 22; G.px = S.w * .83; }
    else { G.gen = Math.min(S.w * .29, S.h * .6); G.x = S.w * .6; G.ust = 34 + G.pay; G.alt = S.h - 54; G.px = G.x + G.gen / 2 + Math.min(150, S.w * .11); }
    G.ta = S.h - S.sinir(S.h * .13, 60, 110) - (S.dik ? S.altta - 40 : 0);      // pompanın tabanı
    G.pH = Math.min(170, S.h * .24, (G.ta - G.ust + G.pay - 40) / 1.72);        // kol en yukarıdayken odanın boyunu aşmasın
    G.py = function (k) { return G.ta - G.pH - 26 - (1 - k) * G.pH * .72; };
    if (kol) kol.duzelt();
  }
  var tuyS = function (g, x, y, r) { tuyCiz(g, x + r * .08, y, r * .48, -.35); }, topS = function (g, x, y, r) { S.daire(g, x, y, r * .46, INK); S.daire(g, x + r * .13, y - r * .16, r * .055, TUT); S.daire(g, x + r * .27, y - r * .08, r * .055, TUT); S.daire(g, x + r * .14, y, r * .055, TUT); };
  var ayniS = function (g, x, y, r) { g.strokeStyle = INK; g.lineWidth = r * .17; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - r * .34, y - r * .17); g.lineTo(x + r * .34, y - r * .17); g.moveTo(x - r * .34, y + r * .19); g.lineTo(x + r * .34, y + r * .19); g.stroke(); };
  var UC = [['top', 'Önce top', topS], ['tuy', 'Önce tüy', tuyS], ['ayni', 'İkisi aynı anda', ayniS]];
  function sifirla(h) { basa(); tahmin = null; hava = h; kol = null; pompa = 0; G.pompa = true; G.ay = false; bitince = null; }

  var adimlar = [
    /* 1. Havada */
    { gir: function () {
        sifirla(1); S.de('Aynı anda bırakırsak yere hangisi önce varır?', 'Topa, tüye ya da eşittir işaretine dokun.');
        S.resimli(UC, function (k) { tahmin = k; S.dugme('Bırak', at); S.de('Bayrak tahminini gösteriyor. Bakalım öyle mi?'); });
        function at() { S.dugme(null); birak(function () { S.de(tahmin === 'top' ? 'Bildin: Top çoktan indi, tüy arkada kaldı.' : 'Top çoktan indi, tüy arkada kaldı.'); S.devam(); }); }
        this.ileri = function () { S.resimsil(); at(); };
      } },
    /* 2. Neden? */
    { iki: true, gir: function () {
        sifirla(1); N.top.y = N.tuy.y = YUK; var self = this;
        S.de('Tüy sence neden arkada kaldı?');
        S.secenek(['Çok hafif olduğu için', 'Hava onu tuttuğu için'], cevap);
        function cevap(i) { self.ileri = null; S.secenek(null); S.de(i ? 'Olabilir. Nasıl emin oluruz?' : 'Çoğu insan böyle düşünür. Nasıl emin oluruz?', 'Havayı ortadan kaldırıp yine bırakalım.'); S.devam(); }
        this.ileri = function () { cevap(1); };
      } },
    /* 3. Havayı çek, yeniden bırak */
    { gir: function () {
        sifirla(1); yerles(); var bitti = false, dustu = false;
        S.de('Pompayla odadaki havayı boşalt.', 'Turuncu kolu aşağı yukarı çek.');
        kol = S.tut({ ad: 'Pompa kolu', cap: 96, cek: function (x, y) { git((y - G.py(0)) / (G.py(1) - G.py(0))); }, tus: function (dx, dy) { git(pompa + (dy || dx) * .25); } });
        kol.duzelt = function () { kol.yer(G.px, G.py(pompa)); }; kol.duzelt();
        function git(k) { k = S.sinir(k, 0, 1); if (k > pompa) hava = Math.max(0, hava - (k - pompa) * .24); pompa = k; kol.duzelt(); if (hava < .005 && !bitti) { hava = 0; bitti = true; sor(); } }
        function sor() { kol.goster(false); S.de('Odada hava kalmadı. Şimdi hangisi önce iner?'); S.resimli(UC, function (k) { tahmin = k; S.de('Bakalım bu kez nasıl olacak?'); S.dugme('Bırak', at); }); }
        function at() { if (dustu) return; dustu = true; S.dugme(null); birak(function () { S.de(tahmin === 'ayni' ? 'Bildin: Tam aynı anda.' : 'Tam aynı anda indiler.', 'Hava olmayınca hafif de ağır da aynı düşüyor.'); S.devam(); }); }
        this.ileri = function () { if (!bitti) S.yuru(0, 9, 2800, function (s) { var q = s % 2; if (!bitti) git(q < 1 ? q : 2 - q); }); else { S.resimsil(); at(); } return true; };
      } },
    /* 4. Gerçeği */
    { iki: true, gir: function () {
        sifirla(0); S.de('Gerçekten böyle mi? NASA’nın dev odasında denediler.', 'Kocaman bir odanın neredeyse bütün havasını çektiler.');
        S.baglanti({ ad: 'Videoyu izle', baslik: 'Tüy ve bowling topu, NASA vakum odası (BBC)', video: 'E43-CfukEgs' }); 
        this.ileri = function () { S.git(4); };
      } },
    /* 5. Son soru */
    { son: true, gir: function () {
        sifirla(0); G.ay = true; S.yaziRengi('#F3F6FF', INK);
        S.de('Ay’da hava yok. Orada çekiçle tüyü aynı anda bıraksan ne olur?', 'Önce yanındakiyle konuş. Bir astronot bunu 1971’de gerçekten denedi.');
        S.bitir({ devam: [{ ad: 'Bırak', is: function () { birak(null); } }] });
      }, cik: function () { S.yaziRengi(INK, INK); } }
  ];
  S.kur({ sutun: true, kagit: KAGIT, altyazi: INK, odak: INK, yerles: yerles, ciz: ciz, adimlar: adimlar });
  window.__D = { N: N, G: G, hava: function () { return hava; } };
})();

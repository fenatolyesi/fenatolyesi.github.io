// başlık: Bu film ileri mi oynuyor, geri mi?
// paket: ileri
(function () {
  'use strict';
  var KAGIT = '#5E1A2C', INK = '#22060E', TUT = '#FF7033', AK = '#FFF4F2', SARI = '#FFD25E', KUTU = '#471120', CIZGI = '#A85468', BEYAZ = '#FFF4F2', KAPAK = '#8C3249';
  var G = {}, sahne = 'film', film = null, kare = 0, yon = 1, oynat = false, tahmin = null, kol = null, topuz = null, alan = [], oda = [0, 1, 0], bulunan = {}, sayi = 10, yer = [], tekrar = true;

  /* Çarpışan toplar: sürtünme yok, enerji kaybı yok. Hareket önceden hesaplanıp kaydedilir, film gibi iki yöne de oynatılır. Kutu: 2 x 1 */
  function cek(n, sure, r, solda, tohum) {
    var q = S.rasgele(tohum), x = [], y = [], u = [], v = [], i, j, k, F = [], AD = 6, dt = 1 / 60 / AD;
    for (i = 0; i < n; i++) { for (k = 0; k < 900; k++) { x[i] = r + q() * ((solda ? 1 : 2) - 2 * r); y[i] = r + q() * (1 - 2 * r); for (j = 0; j < i; j++) if (Math.hypot(x[i] - x[j], y[i] - y[j]) < 2.1 * r) break; if (j === i) break; } var a = q() * 6.283, h = n > 5 ? .55 : .62; u[i] = Math.cos(a) * h; v[i] = Math.sin(a) * h; }
    for (var f = 0; f < sure * 60; f++) { F.push(Float32Array.from(x.concat(y)));
      for (var s = 0; s < AD; s++) { for (i = 0; i < n; i++) { x[i] += u[i] * dt; y[i] += v[i] * dt; if ((x[i] < r && u[i] < 0) || (x[i] > 2 - r && u[i] > 0)) u[i] = -u[i]; if ((y[i] < r && v[i] < 0) || (y[i] > 1 - r && v[i] > 0)) v[i] = -v[i]; }
        for (i = 0; i < n; i++) for (j = i + 1; j < n; j++) { var dx = x[j] - x[i], dy = y[j] - y[i], d2 = dx * dx + dy * dy; if (d2 < 4 * r * r) { var d = Math.sqrt(d2), nx = dx / d, ny = dy / d, p = (u[i] - u[j]) * nx + (v[i] - v[j]) * ny; if (p > 0) { u[i] -= p * nx; v[i] -= p * ny; u[j] += p * nx; v[j] += p * ny; } } } } }
    return { n: n, r: r, F: F, son: F.length - 1 };
  }
  var iki = cek(2, 9, .062, false, 77), kirk = cek(40, 6, .036, true, 1234);

  function kutu(g, orta) { var x = G.x, y = G.y, b = G.b, k = Math.max(4, b * .016); g.fillStyle = KUTU; g.strokeStyle = INK; g.lineWidth = k * 2; g.lineJoin = 'round'; g.beginPath(); g.rect(x, y, 2 * b, b); g.stroke(); g.fill(); g.strokeStyle = CIZGI; g.lineWidth = k * .7; g.stroke(); if (orta) { g.setLineDash([2, 11]); g.lineCap = 'round'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(x + b, y + 10); g.lineTo(x + b, y + b - 10); g.stroke(); g.setLineDash([]); } }
  function top(g, x, y, r) { S.daire(g, x, y, r, SARI, INK, Math.max(2, r * .16)); }
  function filmCiz(g, dt) {
    if (oynat) { kare += yon * dt * 60; if (kare > film.son) kare = tekrar ? kare - film.son : film.son; if (kare < 0) kare = tekrar ? kare + film.son : 0; }
    kutu(g, film.n > 5); var i0 = Math.min(film.son - 1, Math.floor(kare)), a = kare - i0, A = film.F[i0], B = film.F[i0 + 1], n = film.n; for (var i = 0; i < n; i++) top(g, G.x + S.ara(A[i], B[i], a) * G.b, G.y + S.ara(A[n + i], B[n + i], a) * G.b, film.r * G.b);
    if (tahmin) S.pankart(g, G.x + 10, G.y - 4, G.pan, tahmin, INK, 1); if (kol) serit(g);
  }
  function serit(g) {                                              // film şeridi: turuncu düğme hangi karede olduğumuzu gösterir
    var x = G.fx, w = G.fw, y = G.fy, h = G.fh, k = h * .16, n = Math.round(w / (h * 1.15)), e = w / n, i; g.fillStyle = INK; g.fillRect(x - 8, y - h / 2, w + 16, h); g.fillStyle = KAGIT; for (i = 0; i < n * 3; i++) { g.fillRect(x + (i + .25) * e / 3, y - h / 2 + k * .3, e / 6, k * .6); g.fillRect(x + (i + .25) * e / 3, y + h / 2 - k * .9, e / 6, k * .6); }
    for (i = 0; i < n; i++) { var A = film.F[Math.round((i + .5) / n * film.son)], X = x + i * e + e * .07, W = e * .86, H = h - 2.6 * k, Y = y - H / 2; g.fillStyle = KAPAK; g.fillRect(X, Y, W, H); g.fillStyle = SARI; var s = Math.max(1.6, h * .035); for (var j = 0; j < film.n; j++) g.fillRect(X + A[j] / 2 * (W - s), Y + A[film.n + j] * (H - s), s, s); }
    var kx = x + w * kare / film.son; g.strokeStyle = TUT; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(kx, y - h * .62); g.lineTo(kx, y + h * .62); g.stroke(); var r = 22 * Math.max(.86, S.b); S.daire(g, kx, y, r, TUT, INK, 3); g.strokeStyle = INK; g.lineWidth = 4; g.lineJoin = 'round'; g.beginPath(); g.moveTo(kx - r * .2, y - r * .32); g.lineTo(kx - r * .52, y); g.lineTo(kx - r * .2, y + r * .32); g.moveTo(kx + r * .2, y - r * .32); g.lineTo(kx + r * .52, y); g.lineTo(kx + r * .2, y + r * .32); g.stroke();
  }

  /* ---- üç bilye, iki oda: sekiz farklı yol ---- */
  var RENK = ['#FFD25E', '#8FD0F0', '#F59AC0'];
  function odaCiz(g, dt) {
    kutu(g, true); var r = G.b * .115; oda.forEach(function (o, i) { var X = G.x + G.b * (o + .5), Y = G.y + G.b * (.2 + .3 * i); if (!yer[i]) yer[i] = [X, Y]; yer[i][0] += (X - yer[i][0]) * Math.min(1, dt * 11); yer[i][1] += (Y - yer[i][1]) * Math.min(1, dt * 11); S.daire(g, yer[i][0], yer[i][1], r, RENK[i], INK, 4); S.daire(g, yer[i][0], yer[i][1], r + 6, null, TUT, 4.5); });
    var w = G.mw, h = w / 2, a = (G.mg - 4 * w) / 3; for (var k = 0; k < 8; k++) { var x = G.mx + (k % 4) * (w + a), y = G.my + (k >> 2) * (h + a * G.ma), var1 = bulunan[k]; g.lineWidth = 3; g.strokeStyle = CIZGI; if (!var1) g.setLineDash([3, 7]); g.beginPath(); g.rect(x, y, w, h); if (var1) { g.fillStyle = KUTU; g.fill(); } g.stroke(); g.setLineDash([]); if (!var1) continue; g.beginPath(); g.moveTo(x + h, y); g.lineTo(x + h, y + h); g.lineWidth = 2; g.stroke(); for (var i = 0; i < 3; i++) S.daire(g, x + h * (.5 + ((k >> i) & 1)), y + h * (.2 + .3 * i), h * .115, RENK[i]); if (k === 0 && G.isaret) { g.strokeStyle = BEYAZ; g.lineWidth = 5; g.beginPath(); g.rect(x - 5, y - 5, w + 10, h + 10); g.stroke(); } }
  }

  /* ---- ne kadar beklersin? Saniyede bir yeni diziliş görürsek, hepsinin solda olduğu dizilişe sıra ortalama ne zaman gelir ---- */
  function sure(n) { var s = Math.pow(2, n), d = s / 60, h = d / 60, g = h / 24, y = g / 365.25, yuv = function (v) { return v < 10 ? Math.round(v * 10) / 10 : v < 100 ? Math.round(v) : v < 1000 ? Math.round(v / 10) * 10 : Math.round(v / 1000) * 1000; }, tr = function (v) { return String(v).replace('.', ','); }; return s < 60 ? s + ' saniye' : d < 60 ? Math.round(d) + ' dakika' : h < 24 ? Math.round(h) + ' saat' : g < 365 ? Math.round(g) + ' gün' : y >= 1000 ? (y < 9500 ? Math.round(y / 100) * 100 : Math.round(y / 1000) + ' bin') + ' yıl' : tr(yuv(y)) + ' yıl'; }
  function bekle(g, dt) {
    kutu(g, true); var q = S.rasgele(505), r = G.b * .036, i, t = S.az ? 0 : S.t; for (i = 0; i < sayi; i++) { var kol5 = i % 5, sat = Math.floor(i / 5), x = .13 + kol5 * .185 + .02 * Math.sin(t * (1.1 + q()) + q() * 6), y = .09 + sat * .118 + .02 * Math.cos(t * (1.2 + q()) + q() * 6); top(g, G.x + x * G.b, G.y + y * G.b, r); }
    var X = G.x + 1.5 * G.b; S.yaz(g, sayi + ' bilye', X, G.y + G.b * .33, G.b * .13, 'center', SARI); S.yaz(g, sure(sayi), X, G.y + G.b * .55, G.b * .155, 'center', BEYAZ); S.yaz(g, 'beklersin', X, G.y + G.b * .72, G.b * .085, 'center', BEYAZ); if (topuz) topuz.ciz(g);
  }

  function dagOda(g) {                                             // son soru: dağınık oda
    var w = S.dik ? S.w * .92 : S.w * .54, h = S.dik ? Math.min(w * .95, S.h - S.altta - S.ust) : S.h * .9 - S.altta - 6, x = S.dik ? S.w * .04 : S.w * .42, y = S.dik ? S.ust : S.h * .1, u = h / 420, zemin = y + h * .7, k = 4.5 * u; g.fillStyle = '#F2C9B0'; g.strokeStyle = INK; g.lineWidth = 5; g.lineJoin = g.lineCap = 'round'; g.beginPath(); g.rect(x, y, w, h); g.fill(); g.fillStyle = '#C98A5E'; g.fillRect(x, zemin, w, y + h - zemin); g.beginPath(); g.rect(x, y, w, h); g.stroke(); g.beginPath(); g.moveTo(x, zemin); g.lineTo(x + w, zemin); g.lineWidth = 3.5; g.stroke();
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.lineWidth = Math.max(3, k); var P = function (a, b) { return [x + a * w, y + b * h]; }, rr = function (a, b, c, d, r, f) { var p = P(a, b); g.save(); g.translate(p[0], p[1]); g.rotate(r); g.beginPath(); g.rect(-c * u / 2, -d * u / 2, c * u, d * u); g.fillStyle = f; g.fill(); g.stroke(); g.restore(); };
    rr(.24, .3, 150, 104, 0, '#8FD0F0'); rr(.24, .3, 5, 104, 0, INK); rr(.76, .43, 176, 16, 0, '#8A5A3A'); rr(.76, .62, 176, 16, 0, '#8A5A3A'); rr(.68, .37, 18, 56, .38, '#E4577A'); rr(.735, .385, 16, 48, 0, '#3E8FD0'); rr(.9, .575, 20, 50, -.5, '#5DAE5B');
    rr(.17, .8, 60, 18, .3, '#3E8FD0'); rr(.3, .9, 74, 16, -.22, '#5DAE5B'); rr(.57, .79, 58, 20, -.5, '#E4577A'); rr(.86, .9, 66, 16, .16, '#FFD25E');
    var c = P(.44, .87); g.beginPath(); g.moveTo(c[0] - 52 * u, c[1] + 12 * u); g.bezierCurveTo(c[0] - 46 * u, c[1] - 30 * u, c[0] - 10 * u, c[1] - 12 * u, c[0] + 4 * u, c[1] - 26 * u); g.bezierCurveTo(c[0] + 30 * u, c[1] - 34 * u, c[0] + 58 * u, c[1] - 4 * u, c[0] + 46 * u, c[1] + 14 * u); g.bezierCurveTo(c[0] + 14 * u, c[1] + 24 * u, c[0] - 26 * u, c[1] + 22 * u, c[0] - 52 * u, c[1] + 12 * u); g.closePath(); g.fillStyle = '#A07BD0'; g.fill(); g.stroke();
    c = P(.71, .87); S.daire(g, c[0], c[1], 25 * u, '#FF9A55', INK, Math.max(3, k)); g.beginPath(); g.moveTo(c[0] - 25 * u, c[1]); g.lineTo(c[0] + 25 * u, c[1]); g.moveTo(c[0], c[1] - 25 * u); g.lineTo(c[0], c[1] + 25 * u); g.stroke(); c = P(.08, .93); g.beginPath(); g.moveTo(c[0] - 20 * u, c[1] - 30 * u); g.lineTo(c[0] - 2 * u, c[1] - 30 * u); g.lineTo(c[0], c[1] - 4 * u); g.quadraticCurveTo(c[0] + 34 * u, c[1] - 4 * u, c[0] + 34 * u, c[1] + 14 * u); g.lineTo(c[0] - 20 * u, c[1] + 14 * u); g.closePath(); g.fillStyle = BEYAZ; g.fill(); g.stroke(); g.restore();
  }
  function ciz(g, dt) { g.fillStyle = KAGIT; g.fillRect(0, 0, S.w, S.h); if (sahne === 'film') filmCiz(g, dt); else if (sahne === 'oda') odaCiz(g, dt); else if (sahne === 'bekle') bekle(g, dt); else dagOda(g); }

  function yerles() {
    var ust = S.dik ? S.ust : 74, alt = S.h - (S.dik ? S.altta : 30), sol = S.dik ? S.w * .05 : S.w * .42, gen = S.dik ? S.w * .9 : S.w * .54, H = alt - ust; G.pan = S.sinir(S.h * .1, 50, 86); G.fh = S.sinir(S.h * .11, 60, 92);
    var ek = sahne === 'film' && kol ? G.fh * 1.75 : sahne === 'bekle' ? 88 : 0, payi = sahne === 'film' && !kol ? G.pan : 0; G.b = Math.min(gen / 2, H - ek - payi); if (sahne === 'oda') { G.b = Math.min(gen / 2, H / (S.dik ? 1.62 : 1.5)); ek = G.b * (S.dik ? .6 : .48); } G.x = sol + (gen - 2 * G.b) / 2; G.y = S.dik ? ust + payi + Math.max(0, (H - payi - ek - G.b) * .3) : ust + payi + Math.max(0, (H - payi - ek - G.b) / 2);
    G.fx = sol + 14; G.fw = gen - 28; G.fy = G.y + G.b + G.fh * 1.02; G.mg = 2 * G.b; G.mw = G.mg * .2; G.mx = G.x; G.my = G.y + G.b + G.b * .09; G.ma = S.dik ? .8 : .34; if (sahne === 'oda' && !S.dik) G.mw = G.mg * .165;
    yer = []; if (kol) kol.duzelt(); if (topuz) topuz.duzelt(); alan.forEach(function (a, i) { var r = Math.max(40, G.b * .15); a.yer(G.x + G.b * (oda[i] + .5) - r, G.y + G.b * (.2 + .3 * i) - r, 2 * r, 2 * r); });
  }
  function sifirla(s) { sahne = s; kare = 0; yon = 1; oynat = false; tahmin = null; kol = null; topuz = null; alan = []; bulunan = {}; G.isaret = false; tekrar = true; }
  function soru(self, dogru) {                                     // iki seçenek: ileri mi, geri mi
    S.secenek(['İleri', 'Geri'], function (i) { self.ileri = null; S.dugmeSayisi(1); dogru(i); });
  }

  var adimlar = [
    /* 1. İki bilye: anlaşılmaz */
    { iki: true, gir: function () {
        sifirla('film'); film = iki; kare = film.son * .8; yon = -1; oynat = true; yerles(); var self = this;
        S.de('Bu film ileri mi oynuyor, geri mi?', 'Bilyeler hiç yavaşlamadan çarpışıyor.'); soru(self, sec); this.ileri = function () { S.secenek(null); S.dugmeSayisi(1); sec(0); };
        function sec(i) { tahmin = i ? 'geri' : 'ileri'; S.de('Bayrakta tahminin yazıyor.', ''); S.sonra(900, function () { S.de(i ? 'Geri oynuyordu, bildin. Ama emin olabilir miydin?' : 'Geri oynuyordu! Ama bunu anlamanın bir yolu yoktu.', 'İki bilye çarpışınca film iki yöne de olağan görünür.'); S.devam(); }); }
      } },
    /* 2. Kırk bilye: hemen anlaşılır. Filmi elinle sar */
    { iki: true, gir: function () {
        sifirla('film'); film = kirk; kare = film.son; yon = -1; oynat = true; tekrar = false; yerles(); var self = this;
        S.de('Şimdi kırk bilye. Bu film ileri mi oynuyor, geri mi?');
        var dongu = function () { if (!oynat) return; if (kare <= 0) kare = film.son; S.sonra(6900, dongu); }; S.sonra(6900, dongu); soru(self, sec); this.ileri = function () { S.secenek(null); S.dugmeSayisi(1); sec(1); };
        function sec(i) {
          tahmin = i ? 'geri' : 'ileri'; oynat = false; S.de(i ? 'Bildin: Geri oynuyordu. Bu kez hemen belli oldu.' : 'Geri oynuyordu! Bilyeler kendiliğinden bir yana toplanıyordu.', 'Filmi turuncu düğmeyle ileri geri sar.'); tahmin = null; var ileriGor = false, geriGor = false, once = kare, bitti = false;
          kol = S.tut({ ad: 'Film', cap: 92, cek: function (x) { koy((x - G.fx) / G.fw * film.son); }, tus: function (dx, dy) { koy(kare + (dx - dy) * 12); } }); kol.duzelt = function () { kol.yer(G.fx + G.fw * kare / film.son, G.fy); }; yerles();
          function koy(k) { k = S.sinir(k, 0, film.son); if (k > once) ileriGor = ileriGor || (k > film.son * .6); if (k < once) geriGor = geriGor || (k < film.son * .3); once = kare = k; kol.duzelt(); if (ileriGor && geriGor) tam(); }
          function tam() { if (bitti) return; bitti = true; self.ileri = null; S.sonra(500, function () { S.de('Her çarpışma tek tek iki yöne de olabilir. Yine de kırk bilyenin toplandığını hiç görmeyiz.', 'Bunu yasaklayan bir kural yok. Öyleyse neden?'); S.devam(); }); } self.ileri = tam;
        }
      } },
    /* 3. Görev: sekiz yolun hepsini bul */
    { gir: function () {
        sifirla('oda'); oda = [0, 1, 0]; var self = this, n = 0; yaz();
        S.de('Üç bilye iki odaya kaç farklı yoldan dağılır? Hepsini bul.', 'Bilyeye dokununca öteki odaya geçer.');
        alan = [0, 1, 2].map(function (i) { return S.sec((i + 1) + '. bilye', function () { bas(i); }); }); yerles();
        function yaz() { var k = oda[0] | oda[1] << 1 | oda[2] << 2; if (bulunan[k]) return false; bulunan[k] = 1; n++; return true; }
        function bas(i) { oda[i] = 1 - oda[i]; var y = yer; yerles(); yer = y; var yeni = yaz(); if (G.isaret) return; if (n === 8) { G.isaret = true; self.ileri = null; S.de('Sekiz yol var. Bunların yalnız birinde hepsi solda.', 'Üç bilyeyi rasgele atsan, sekizde bir olasılıkla hepsi solda çıkar.'); S.devam(); } else S.de(yeni ? 'Bu yeni bir yol. ' + n + ' tane buldun.' : 'Bunu zaten bulmuştun.', 'Başka bir bilyeyi dene.'); }
        this.ileri = function () { for (var k = 0; k < 8; k++) if (!bulunan[k]) { bulunan[k] = 1; n++; } n = 8; bas(0); };
      } },
    /* 4. Adını koy: entropi */
    { gir: function () {
        sifirla('bekle'); sayi = 3; var self = this, bitti = false;
        S.de('Bilyeler saniyede bir yeniden dağılsa, hepsinin solda toplanması için ne kadar beklersin?', 'Bilye sayısını artır.');
        topuz = S.topuz({ ad: 'Bilye sayısı', k: 2 / 39, ink: INK, ok: INK, ray: CIZGI, adim: 1 / 39, yer: function () { var y = S.dik ? Math.min(G.y + G.b + 62, S.h - S.altta - 22) : G.y + G.b + 50; return [G.x + 24, y, G.x + 2 * G.b - 24, y]; }, deg: function (k) { sayi = 1 + Math.round(k * 39); if (sayi === 40) tam(); } }); yerles();
        function tam() { if (bitti) return; bitti = true; self.ileri = null; S.sonra(900, function () { S.de('Yasak değil, ama toplu durmanın yolu o kadar az ki hiç görmezsin.', 'Yol sayısının ölçüsüne entropi denir. Kendi hâline bırakılan her şeyde entropi artar. Zamanın yönünü de bundan anlarız.'); S.devam(); }); }
        this.ileri = function () { if (!bitti) S.yuru(topuz.k, 1, 3400, topuz.koy); return true; };
      } },
    /* 5. Son soru */
    { son: true, gir: function () {
        sifirla('dag'); yerles(); S.de('Dağınık oda neden kendi kendine toplanmaz?', 'Yanındakiyle konuş. İpucu: Bir oda kaç farklı yoldan dağınık, kaç farklı yoldan toplu olabilir?');
        S.bitir({ devam: [{ ad: 'Tanecikleri karıştır', baslik: 'PhET: Difüzyon', phet: 'https://phet.colorado.edu/sims/html/diffusion/latest/diffusion_tr.html' }] });
      } }
  ];
  S.kur({ sutun: true, kagit: KAGIT, yazi: AK, altyazi: AK, odak: SARI, yerles: yerles, ciz: ciz, adimlar: adimlar });
  window.__D = { G: G, kirk: kirk, iki: iki, sure: sure, kare: function () { return kare; }, sayi: function () { return sayi; } };
})();

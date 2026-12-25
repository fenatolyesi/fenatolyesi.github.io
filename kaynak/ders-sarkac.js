// başlık: Sarkacın ritmini ne değiştirir?
(function () {
  'use strict';
  var KAGIT = '#F6E19A', INK = '#2A2350', TUT = '#FF7033', BEYAZ = '#FFFFFF', KIRIS = '#2A2350', IZ = '#C9AE58';
  var G = {}, tahmin = null, kol = null, kos = false, sure = 0, bitis = 0, bitince = null, RAD = Math.PI / 180, DAR = 11 * RAD;
  // L: ip boyu (m), a0: bırakma açısı, m: ağırlık. Gerçek zamanlı: 1 m ip 2 saniyede bir gidip gelir.
  var A = { L: 1, a0: DAR, m: 1 }, B = { L: 1, a0: DAR, m: 1 };
  function hazir(p) { p.a = -p.a0; p.w = 0; p.n = 0; p.yarim = 0; }
  function kur(m, a, L) { A.L = 1; A.a0 = DAR; A.m = 1; B.L = L || 1; B.a0 = a || DAR; B.m = m || 1; hazir(A); hazir(B); kos = false; sure = 0; }
  function ilerle(p, dt) {
    var n = Math.max(1, Math.ceil(dt / .002)), h = dt / n, k = 9.8696 / p.L;          // g = pi^2 alınınca 1 m ip tam 2 s
    for (var i = 0; i < n; i++) { var w0 = p.w; p.w -= k * Math.sin(p.a) * h; p.a += p.w * h; if (w0 * p.w < 0) { p.yarim++; if (p.yarim % 2 === 0 && sure <= bitis) p.n++; } }
  }
  function birak(sn, is) { hazir(A); hazir(B); kos = true; sure = 0; bitis = sn; bitince = is; }
  function yer(p, x) { var L = p.L * G.L; return { x: x + Math.sin(p.a) * L, y: G.y + Math.cos(p.a) * L }; }
  function yaricap(p) { return G.R * (p.m > 1 ? 1.62 : 1); }

  function sarkac(g, p, x, tutulur) {
    var u = yer(p, x), r = yaricap(p);
    g.strokeStyle = INK; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, G.y); g.lineTo(u.x, u.y); g.stroke(); S.daire(g, x, G.y, 7, INK);
    S.daire(g, u.x, u.y, r, p.m > 1 ? INK : BEYAZ, INK, 4); if (tutulur) S.daire(g, u.x, u.y, r + 9, null, TUT, 6);
    // kaç kez gidip geldi: her tur bir nokta
    var n = Math.min(12, p.n), ara = G.nok * 2.7; for (var i = 0; i < n; i++) S.daire(g, x + (i - (n - 1) / 2) * ara, G.y + G.L + G.R * 1.62 + 34, G.nok, INK);
  }
  function ciz(g, dt) {
    if (kos) { ilerle(A, dt); ilerle(B, dt); sure += dt; if (sure >= bitis && bitince) { var f = bitince; bitince = null; f(); } }
    g.fillStyle = KAGIT; g.fillRect(0, 0, S.w, S.h);
    g.fillStyle = KIRIS; g.fillRect(G.xa - G.R * 3, G.y - 15, G.xb - G.xa + G.R * 6, 15);
    if (G.cizgiler) [.25, .5, .75, 1].forEach(function (k) { var x = G.xb + G.R * 2.6, y = G.y + G.L * k; g.strokeStyle = IZ; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (k === 1 ? 34 : 20), y); g.stroke(); });
    if (tahmin) S.bayrak(g, tahmin === 'hafif' ? G.xa : tahmin === 'agir' ? G.xb : (G.xa + G.xb) / 2, G.y - 15, G.R * 1.9, 1, INK);   // tek bayrak: seçilenin üstünde, eşitse ortada
    sarkac(g, A, G.xa); sarkac(g, B, G.xb, kol && kol.acik);
  }
  function yerles() {
    G.R = S.sinir(24 * S.b, 15, 36); G.nok = S.sinir(7 * S.b, 5, 10);
    if (S.dik) { G.y = S.ust + 8; G.xa = S.w * .27; G.xb = S.w * .69; G.L = S.h - S.altta - 64 - G.R * 1.7 - G.y; }
    else { G.y = 78; G.xa = S.w * .56; G.xb = S.w * .81; G.L = S.h - 74 - G.R * 1.7 - G.y - 24; }
    if (kol) kol.duzelt();
  }
  // seçenek silüetleri
  var topS = function (k) { return function (g, x, y, r) { g.strokeStyle = INK; g.lineWidth = 3.5; g.beginPath(); g.moveTo(x, y - r * .62); g.lineTo(x, y); g.stroke(); S.daire(g, x, y + r * .16, r * (k ? .4 : .22), k ? INK : BEYAZ, INK, 3.5); }; };
  var ayniS = function (g, x, y, r) { g.strokeStyle = INK; g.lineWidth = r * .17; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - r * .34, y - r * .17); g.lineTo(x + r * .34, y - r * .17); g.moveTo(x - r * .34, y + r * .19); g.lineTo(x + r * .34, y + r * .19); g.stroke(); };

  function sifirla() { tahmin = null; kol = null; bitince = null; G.cizgiler = false; }
  function dur(is) { S.sonra(200, is); }
  function boyKolu(is) {
    kol = S.tut({ ad: 'İp boyu', cap: 92, cek: function (x, y) { koy(((x - G.xb) * -Math.sin(DAR) + (y - G.y) * Math.cos(DAR)) / G.L); }, tus: function (dx, dy) { koy(B.L + (dy - dx) * .02); } });
    kol.duzelt = function () { var u = yer(B, G.xb); kol.yer(u.x, u.y); };
    function koy(L) { L = S.sinir(L, .14, 1); if (Math.abs(L - .25) < .012) L = .25; B.L = L; hazir(A); hazir(B); kos = false; bitince = null; kol.duzelt(); is(); }
    kol.duzelt();
  }
  var adimlar = [
    /* 1. Şüpheli: ağırlık */
    { gir: function () {
        sifirla(); kur(4);
        S.de('İki sarkacın tek farkı ağırlığı. Hangisi daha sık gidip gelir?', 'Hafife, ağıra ya da eşittir işaretine dokun.');
        S.resimli([['hafif', 'Hafif olan', topS(0)], ['agir', 'Ağır olan', topS(1)], ['ayni', 'İkisi aynı', ayniS]], function (k) { tahmin = k; S.de('Bayrak tahminini gösteriyor. Bakalım öyle mi?', 'Her gidip gelişte altına bir nokta düşecek.'); S.dugme('Bırak', at); });
        function at() { S.dugme(null); birak(8.6, function () { dur(function () { S.de(tahmin === 'ayni' ? 'Bildin: Ağırlık hiç fark etmedi.' : 'Hep birlikte gittiler. Ağırlık hiç fark etmedi.'); S.devam(); }); }); }
        this.ileri = function () { S.resimsil(); at(); };
      } },
    /* 2. Şüpheli: ne kadar geriden bıraktığın */
    { gir: function () {
        sifirla(); kur(1);
        S.de('Bu kez ağırlıklar eşit. Daha geriden bırakılan öne geçer mi?', 'Sağdaki topu geriye çek.');
        kol = S.tut({ ad: 'Bırakma yeri', cap: 92, cek: function (x, y) { koy(Math.atan2(G.xb - x, y - G.y)); }, tus: function (dx, dy) { koy(B.a0 - (dx + dy) * 2 * RAD); } });
        kol.duzelt = function () { var u = yer(B, G.xb); kol.yer(u.x, u.y); }; kol.duzelt();
        function koy(a) { B.a0 = S.sinir(a, DAR, 25 * RAD); hazir(B); hazir(A); kol.duzelt(); if (B.a0 > 19 * RAD) S.dugme('Bırak', at); }
        function at() { S.dugme(null); kol.goster(false); birak(8.6, function () { dur(function () { S.de('Yolu daha uzundu ama daha hızlı gitti. Yine birlikteler.'); S.devam(); }); }); }
        this.ileri = function () { S.yuru(B.a0, 25 * RAD, 800, koy, at); };
      } },
    /* 3. Şüpheli: ip boyu */
    { gir: function () {
        sifirla(); kur(1);
        S.de('Ağırlık değiştirmedi, geriye çekmek de. Bir tek ip kaldı.', 'Sağdaki topu yukarı taşı, ipi kısalsın.');
        boyKolu(function () { if (B.L < .8) S.dugme('Bırak', at); });
        function at() { S.dugme(null); kol.goster(false); birak(8.6, function () { dur(function () { S.de('İşte bu. İp kısalınca daha sık gidip geliyor.', 'Her seferinde yalnızca bir şeyi değiştirdik. Buna kontrollü deney denir.'); S.devam(); }); }); }
        this.ileri = function () { B.L = .5; hazir(B); at(); };
      } },
    /* 4. Görev: tam iki kat */
    { gir: function () {
        sifirla(); kur(1, DAR, .8); G.cizgiler = true; var n = 0;
        S.de('Soldaki bir kez gidip gelirken sağdaki tam iki kez gidip gelsin.', 'İpin boyunu ayarla.');
        boyKolu(function () { S.dugme('Bırak', at); });
        function at() {
          S.dugme(null); kol.goster(false); n++;
          birak(8.35, function () {
            var oran = Math.sqrt(1 / B.L);
            dur(function () {
              if (Math.abs(oran - 2) < .07) { S.de('Oldu. İp dörtte birine indi, sağdaki iki kat sık gidip geldi.'); S.devam(); return; }
              S.de(oran < 2 ? (Math.abs(B.L - .5) < .06 ? 'Yarısı yetmedi. Şaşırtıcı, değil mi?' : 'Henüz iki katı değil.') : 'Bu kez iki katını geçti.', oran < 2 ? 'İpi biraz daha kısalt.' : 'İpi biraz uzat.');
              kos = false; hazir(A); hazir(B); kol.goster(true); kol.duzelt();
            });
          });
        }
        this.ileri = function () { B.L = .25; hazir(B); at(); };
      } },
    /* 5. Son soru */
    { son: true, gir: function () {
        sifirla(); kur(1, DAR, .72); birak(1e9, null);
        S.de('Salıncakta ayağa kalkınca neden daha sık gidip gelirsin?', 'Yanındakiyle konuş. İpucu: Ayağa kalkınca ağırlığın nereye taşınır?');
        S.bitir({ devam: [{ ad: 'Sarkaç laboratuvarı', baslik: 'PhET: Sarkaç Laboratuvarı', phet: 'https://phet.colorado.edu/sims/html/pendulum-lab/latest/pendulum-lab_tr.html' }] });
      } }
  ];
  S.kur({ sutun: true, kagit: KAGIT, altyazi: INK, odak: INK, yerles: yerles, ciz: ciz, adimlar: adimlar });
  window.__D = { A: A, B: B, G: G };
})();

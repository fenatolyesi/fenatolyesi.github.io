// başlık: Kapağın altında ne var?
(function () {
  'use strict';
  var KAGIT = '#E4E2F3', INK = '#241F4E', TUT = '#FF7033', KAPAK = '#4A4391', RAY = '#B9B4E0', BEYAZ = '#FFFFFF', SOLUK = '#9A94D1', SARI = '#FFC93C';
  var G = {}, kol = null, atis = [], sira = [], bekle = 0, acik = 0, acikHedef = 0, tur = 'sekil', gizli = 'ucgen', tahmin = null, hepsi = null, vurgu = false;

  /* ---- gizli şekiller (birim: kapağın yarıçapı) ----
     Kare bilyeyi geri yollar, üçgen hep aynı yöne saptırır, dairede sapma vurulan yere göre değişir. */
  var SEKIL = {
    ucgen: { ad: 'Üçgen', p: [[.5, -.5], [-.52, 0], [.5, .5]] },
    kare: { ad: 'Kare', p: [[-.43, -.43], [.43, -.43], [.43, .43], [-.43, .43]] },
    daire: { ad: 'Daire', r: .5 }
  };

  /* Bilyenin yolu: gelme açısı = yansıma açısı, kesin geometri */
  function sekilYolu(k, y0) {
    var x = -1.72, y = y0, dx = 1, dy = 0, n = [[x, y]], P = SEKIL[k].p, R = SEKIL[k].r, geri = false;
    for (var s = 0; s < 6; s++) {
      var en = 1e9, nx = 0, ny = 0;
      if (R) { var b = x * dx + y * dy, D = b * b - (x * x + y * y - R * R); if (D > 0 && -b - Math.sqrt(D) > 1e-6) { en = -b - Math.sqrt(D); nx = (x + dx * en) / R; ny = (y + dy * en) / R; } }
      else for (var i = 0; i < P.length; i++) {
        var A = P[i], B = P[(i + 1) % P.length], ex = B[0] - A[0], ey = B[1] - A[1], det = dx * ey - dy * ex; if (Math.abs(det) < 1e-9) continue;
        var t = ((A[0] - x) * ey - (A[1] - y) * ex) / det, u = ((A[0] - x) * dy - (A[1] - y) * dx) / det;
        if (t > 1e-6 && u >= 0 && u <= 1 && t < en) { en = t; var L = Math.sqrt(ex * ex + ey * ey); nx = ey / L; ny = -ex / L; }
      }
      if (en > 1e8) break;
      x += dx * en; y += dy * en; n.push([x, y]); var c = 2 * (dx * nx + dy * ny); dx -= c * nx; dy -= c * ny; geri = true;
    }
    n.push([x + dx * 3.4, y + dy * 3.4]); return paket(n, geri);
  }
  /* Atom: artı yüklü parçacığı artı yüklü çekirdek iter (kuvvet uzaklığın karesiyle azalır), sayısal çözüm */
  function atomYolu(y0) {
    var x = -1.72, y = y0, vx = 1, vy = 0, K = .0065, n = [[x, y]], j = 0;
    for (var i = 0; i < 9000; i++) {
      var r = Math.sqrt(x * x + y * y), h = Math.min(.012, r * .02 + .0004), a = K / (r * r * r);
      vx += a * x * h / 2; vy += a * y * h / 2; x += vx * h; y += vy * h; r = Math.sqrt(x * x + y * y); a = K / (r * r * r); vx += a * x * h / 2; vy += a * y * h / 2;
      if (++j % 5 === 0) n.push([x, y]); if (r > 2.6 && i > 60) break;
    }
    n.push([x + vx * 1.5, y + vy * 1.5]); return paket(n, vx < 0);
  }
  function paket(n, geri) { var t = 0, u = [0]; for (var i = 1; i < n.length; i++) { t += Math.hypot(n[i][0] - n[i - 1][0], n[i][1] - n[i - 1][1]); u.push(t); } return { n: n, u: u, L: t, s: 0, geri: geri }; }

  function X(x) { return G.x + x * G.r; }
  function Y(y) { return G.y + y * G.r; }
  function yolCiz(g, a, renk, kalin) {
    var ucu = a.n[0]; g.beginPath(); g.moveTo(X(ucu[0]), Y(ucu[1]));
    for (var i = 1; i < a.n.length; i++) {
      if (a.u[i] <= a.s) { ucu = a.n[i]; g.lineTo(X(ucu[0]), Y(ucu[1])); continue; }
      var k = (a.s - a.u[i - 1]) / (a.u[i] - a.u[i - 1]); ucu = [S.ara(a.n[i - 1][0], a.n[i][0], k), S.ara(a.n[i - 1][1], a.n[i][1], k)]; g.lineTo(X(ucu[0]), Y(ucu[1])); break;
    }
    g.strokeStyle = renk; g.lineWidth = kalin; g.lineJoin = g.lineCap = 'round'; g.stroke(); return ucu;
  }
  function sekilYap(g, k, x, y, r) { g.beginPath(); if (SEKIL[k].r) g.arc(x, y, SEKIL[k].r * r, 0, 7); else { SEKIL[k].p.forEach(function (p, i) { g[i ? 'lineTo' : 'moveTo'](x + p[0] * r, y + p[1] * r); }); g.closePath(); } }
  function modelYap(g, k, x, y, r, renk) {                    // atom için üç fikir
    if (k === 'dolu') S.daire(g, x, y, r, renk); else { S.daire(g, x, y, r, null, renk, 3.5); if (k === 'cekirdek') S.daire(g, x, y, r * .1 + 1.6, renk); }
  }

  function ciz(g, dt) {
    acik += (acikHedef - acik) * Math.min(1, dt * 2.6);
    if (sira.length) { bekle -= dt; while (bekle <= 0 && sira.length) { atis.push(atomYolu(sira.shift())); bekle += .05; } }
    var kosan = sira.length > 0; atis.forEach(function (a) { if (a.s < a.L) { a.s += dt * 3; kosan = true; } });
    if (!kosan && hepsi) { var f = hepsi; hepsi = null; f(); }

    g.fillStyle = KAGIT; g.fillRect(0, 0, S.w, S.h);
    if (G.stad) { stadyum(g, dt); return; }
    var r = G.r, atom = tur === 'atom';
    if (atom) { S.daire(g, G.x, G.y, r, '#D2CEEC'); S.daire(g, G.x, G.y, Math.max(3.4, r * .017), INK); if (G.isaret) { G.isaret = Math.min(1, G.isaret + dt * 1.6); var hr = S.ara(r * .5, r * .095, S.yumusak(G.isaret)); S.daire(g, G.x, G.y, hr, null, INK, 3.5); } }
    else { sekilYap(g, gizli, G.x, G.y, r); g.fillStyle = INK; g.fill(); }
    var topla = []; g.save(); if (S.dik) { g.beginPath(); g.rect(0, S.ust - 14, S.w, S.h); g.clip(); }
    atis.forEach(function (a, i) { var u = yolCiz(g, a, atom ? (a.geri && vurgu ? INK : SOLUK) : i === atis.length - 1 ? INK : SOLUK, atom ? (a.geri && vurgu ? 4.5 : 1.8) : 4); if (a.s < a.L || (atom && vurgu && a.geri)) topla.push(u); });
    topla.forEach(function (u) { if (atom) S.daire(g, X(u[0]), Y(u[1]), vurgu ? 6.5 : 4, INK); else S.daire(g, X(u[0]), Y(u[1]), G.b, BEYAZ, INK, 3.4); });

    g.restore();
    // kapak: kaldırılınca yukarı çıkar
    var ky = G.y - acik * (G.y + r * 1.3);
    if (acik < .985) {
      S.daire(g, G.x, ky, r, KAPAK, INK, 4);
      if (!tahmin) S.yaz(g, '?', G.x, ky + r * .05, r * .66, 'center', '#938CDB');
      else if (!atom) { sekilYap(g, tahmin, G.x, ky, r); kesikli(g); }
      else modelYap(g, tahmin, G.x, ky, r * .42, SARI);
    }
    if (tahmin && !atom && acik > .2) { sekilYap(g, tahmin, G.x, G.y, r); kesikli(g); }

    if (G.ray) {
      var u = 27 * Math.max(.82, S.b), kx = G.kx, yy = G.y + G.ky * r, hazir = kol && kol.acik;
      g.strokeStyle = RAY; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(kx, Y(-.9)); g.lineTo(kx, Y(.9)); g.stroke();
      if (hazir) { g.setLineDash([2, 11]); g.strokeStyle = INK; g.globalAlpha = .55; g.lineWidth = 4; g.beginPath(); g.moveTo(kx + u * 1.5, yy); g.lineTo(X(-Math.sqrt(Math.max(0, 1 - G.ky * G.ky))) - 7, yy); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; }
      g.beginPath(); g.moveTo(kx - u, yy - u * .8); g.lineTo(kx + u * .3, yy - u * .8); g.lineTo(kx + u * 1.1, yy); g.lineTo(kx + u * .3, yy + u * .8); g.lineTo(kx - u, yy + u * .8); g.closePath(); g.fillStyle = hazir ? TUT : RAY; g.fill(); g.strokeStyle = INK; g.lineWidth = 3.6; g.lineJoin = 'round'; g.stroke();
    }
  }
  function kesikli(g) { g.setLineDash([3, 11]); g.strokeStyle = SARI; g.lineWidth = 5.5; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); g.setLineDash([]); }

  function araba(g, x, y, r) { g.fillStyle = INK; g.beginPath(); g.moveTo(x - r * .62, y + r * .2); g.lineTo(x - r * .6, y - r * .06); g.lineTo(x - r * .34, y - r * .1); g.lineTo(x - r * .18, y - r * .36); g.lineTo(x + r * .22, y - r * .36); g.lineTo(x + r * .4, y - r * .08); g.lineTo(x + r * .62, y - r * .02); g.lineTo(x + r * .62, y + r * .2); g.closePath(); g.fill(); S.daire(g, x - r * .34, y + r * .22, r * .16, INK, TUT, 3); S.daire(g, x + r * .34, y + r * .22, r * .16, INK, TUT, 3); }
  function futbol(g, x, y, r) { S.daire(g, x, y, r * .42, BEYAZ, INK, 3.4); g.fillStyle = INK; g.beginPath(); for (var i = 0; i < 5; i++) { var a = -1.5708 + i * 1.25664; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r * .17, y + Math.sin(a) * r * .17); } g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 2.6; for (i = 0; i < 5; i++) { a = -1.5708 + i * 1.25664; g.beginPath(); g.moveTo(x + Math.cos(a) * r * .17, y + Math.sin(a) * r * .17); g.lineTo(x + Math.cos(a) * r * .4, y + Math.sin(a) * r * .4); g.stroke(); } }
  function bezelye(g, x, y, r) { S.daire(g, x, y, r * .11, INK); }
  function stadyum(g, dt) {
    var r = G.r * 1.12, x = G.x, y = G.y, e = function (kx, ky, renk) { g.beginPath(); g.ellipse(x, y, r * kx, r * ky, 0, 0, 7); g.fillStyle = renk; g.fill(); };
    e(1.12, .9, INK); e(1.07, .855, '#7C76C4'); e(.95, .74, '#9C97D8'); e(.83, .62, '#B9B4E6');
    var w = r * 1.06, h = r * .66; g.fillStyle = '#7CC08E'; g.fillRect(x - w / 2, y - h / 2, w, h); g.strokeStyle = BEYAZ; g.lineWidth = Math.max(2, r * .012); g.strokeRect(x - w / 2 + 6, y - h / 2 + 6, w - 12, h - 12);
    g.beginPath(); g.moveTo(x, y - h / 2 + 6); g.lineTo(x, y + h / 2 - 6); g.stroke(); S.daire(g, x, y, r * .11, null, BEYAZ, g.lineWidth);
    [-1, 1].forEach(function (s) { g.strokeRect(s < 0 ? x - w / 2 + 6 : x + w / 2 - 6 - w * .13, y - h * .27, w * .13, h * .54); });
    if (G.stad > 1) {                                         // büyüteç: orta noktadaki bezelye
      G.stad = Math.min(2, G.stad + dt * 1.6); var k = S.yumusak(G.stad - 1), bx = x + r * .5, by = y - r * .62, br = r * .4 * k;
      g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y); g.lineTo(S.ara(x, bx, k), S.ara(y, by, k)); g.stroke(); S.daire(g, x, y, 3.5, INK);
      if (br > 4) { S.daire(g, bx, by, br, '#7CC08E', INK, 5); S.daire(g, bx, by, br * .3, '#B8D94A', INK, 4); S.daire(g, bx - br * .1, by - br * .1, br * .07, '#E9F5B5'); }
    }
  }
  function yerles() {
    var alt = S.h - S.altta - 8;
    G.r = S.dik ? Math.min(S.w * .27, (alt - S.ust) * .32) : Math.min((S.h - S.altta - 50) * .4, (S.w * .33 - S.sol - 27 * S.b - 34) / 1.72);   // fırlatıcı rayı yazı sütununa değmesin
    G.x = S.dik ? S.w * .575 : S.w * .69; G.y = S.dik ? S.ust + (alt - S.ust) * .46 : (S.h - S.altta) * .5 + 10;
    G.kx = S.dik ? S.w * .115 : G.x - G.r * 1.72; G.b = Math.max(7, 10 * S.b);
    if (kol) kol.duzelt();
  }
  function firlatici(is) {
    G.ray = true; G.ky = -.3;
    var git = function (y) { G.ky = S.sinir(y, -.88, .88); kol.duzelt(); }, at = function () { if (!kol.acik) return; kol.goster(false); is(G.ky); };
    kol = S.tut({ ad: 'Fırlatıcı. Oklarla kaydır, Enter ile fırlat', cap: 84, cek: function (x, y) { git((y - G.y) / G.r); }, birak: at, gir: at, tus: function (dx, dy) { git(G.ky + (dy - dx) * .04); } });
    kol.duzelt = function () { kol.yer(G.kx, G.y + G.ky * G.r); }; kol.duzelt(); return { git: git, at: at };
  }
  var sekilSil = function (k) { return function (g, x, y, r) { sekilYap(g, k, x, y, r * 1.05); g.fillStyle = INK; g.fill(); }; };
  var modelSil = function (k) { return function (g, x, y, r) { modelYap(g, k, x, y, r * .58, INK); }; };
  function sifirla(t) { tur = t; atis = []; sira = []; kol = null; tahmin = null; hepsi = null; G.stad = 0; G.isaret = 0; vurgu = false; acik = acikHedef = 0; G.ray = false; }

  // 59 parçacık, eşit aralıklı. Ortadaki neredeyse tam merkeze gider. Karışık sırayla atılır.
  var DEMET = []; (function () { for (var i = 0; i < 59; i++) { var j = (i * 23) % 59, y = -.93 + 1.86 * j / 58; DEMET.push(j === 29 ? .0009 : y + ((j * 37) % 11 - 5) * .0014); } })();
  function hazirDemet() { atis = DEMET.map(atomYolu); atis.forEach(function (a) { a.s = a.L; }); }
  var SIRA = ['ucgen', 'daire', 'kare'], kacinci = 0;
  var adimlar = [
    /* 1. Görmeden bul */
    { gir: function () {
        sifirla('sekil'); gizli = SIRA[kacinci % 3]; var n = 0;
        S.de(kacinci ? 'Bu kapağın altında ne var?' : 'Kapağın altında ne var?', kacinci ? 'Fırlatıcıyı kaydır, bırakınca bilye gider.' : 'Kaldırmak yasak. Fırlatıcıyı kaydır, bırakınca bilye gider.');
        var F = firlatici(function (y) {
          n++; atis.push(sekilYolu(gizli, y));
          hepsi = function () {
            kol.goster(true); var c = atis[atis.length - 1].geri;
            if (n < 3) S.de(c ? 'Yolundan saptı: Bir şeye çarptı.' : 'Dümdüz geçti: Orada bir şey yok.', 'Başka bir yerden de fırlat.');
            else { S.de('Hangi şekil bilyeleri böyle saptırır?', 'Emin değilsen fırlatmaya devam et. Karar verince şekle dokun.'); if (!S._res.length) S.resimli([['kare', 'Kare', sekilSil('kare')], ['ucgen', 'Üçgen', sekilSil('ucgen')], ['daire', 'Daire', sekilSil('daire')]], karar); }
          };
        });
        function karar(k) {
          tahmin = k; if (kol) kol.goster(false); S.de('Tahminin kapağın üstünde.');
          S.dugme('Kapağı kaldır', function () {
            S.dugme(null); acikHedef = 1;
            S.sonra(1300, function () { S.de(k === gizli ? 'Görmeden bildin.' : 'Bu kez başka çıktı. Çizgileri izle: Nereye çarpıp nereye dönmüşler?'); S.secenek(['Bir kapak daha', 'Devam'], function (i) { if (i) S.git(1); else { kacinci++; S.git(0); } }); });
          });
        }
        this.ileri = function () { if (!kol.acik) return true; if (n < 3) { S.yuru(G.ky, [-.5, .4, .05][n], 700, F.git, F.at); return true; } S.resimsil(); karar(gizli); };
      } },
    /* 2. Atoma parçacık yağdır */
    { gir: function () {
        sifirla('atom');
        S.de('Şimdi kapağın altında bir atom var.', 'Bilye yerine çok daha küçük parçacıklar fırlatacağız.');
        S.dugme('Fırlat', function () {
          S.dugme(null); sira = DEMET.slice(); bekle = 0;
          hepsi = function () { vurgu = true; S.de('Çoğu dümdüz geçti. Ama biri geri sekti.', 'Koyu çizgiye bak.'); S.devam(); };
        });
      } },
    /* 3. Kanıta uyan model hangisi? */
    { gir: function () {
        var once = tur === 'atom' && atis.length > 40 ? atis : null; sifirla('atom'); vurgu = true;
        if (once) atis = once; else hazirDemet();
        S.de('Çoğu geçti, biri sekti. Atomun içi hangisine benziyor?', 'Dolu mu, bomboş mu, yoksa ortasında minicik bir şey mi var?');
        var kalan = [['dolu', 'Baştan sona dolu', modelSil('dolu')], ['bos', 'Bomboş', modelSil('bos')], ['cekirdek', 'Ortasında minicik bir şey var', modelSil('cekirdek')]];
        function karar(k) {
          if (k !== 'cekirdek') {
            S.de(k === 'dolu' ? 'Dolu olsaydı parçacıklar içinden geçemezdi.' : 'Bomboş olsaydı hiçbiri geri sekmezdi.', 'Bir daha düşün.');
            kalan = kalan.filter(function (o) { return o[0] !== k; }); S.resimli(kalan, karar); return;
          }
          tahmin = k; S.de('İki kanıta da uyan bu.');
          S.dugme('Kapağı kaldır', function () { S.dugme(null); acikHedef = 1; S.sonra(1000, function () { G.isaret = .001; }); S.sonra(1400, function () { S.de('Ortadaki o minicik şeyin adı çekirdek.', 'Rutherford onu 1911’de böyle buldu: hiç görmeden.'); S.devam(); }); });
        }
        S.resimli(kalan, karar); this.ileri = function () { S.resimsil(); karar('cekirdek'); };
      } },
    /* 4. Atom ne kadar boş? */
    { gir: function () {
        sifirla('atom'); G.stad = 1; acik = acikHedef = 1;
        S.de('Atom bu stadyum kadar büyük olsaydı, çekirdek ne kadar olurdu?');
        S.resimli([['araba', 'Araba kadar', araba], ['top', 'Futbol topu kadar', futbol], ['bezelye', 'Bezelye kadar', bezelye]], function (k) { cevap(k); });
        function cevap(k) { G.stad = 1.001; S.sonra(900, function () { S.de(k === 'bezelye' ? 'Bildin: Bir bezelye kadar.' : 'Çok daha küçük: bir bezelye kadar.', 'Geri kalan her yer neredeyse bomboş.'); }); S.sonra(2000, function () { S.devam(); }); }
        this.ileri = function () { S.resimsil(); cevap('bezelye'); };
      } },
    /* 5. Son soru */
    { son: true, gir: function () {
        sifirla('atom'); vurgu = true; hazirDemet(); acik = acikHedef = 1;
        S.de('Hediye paketini açmadan içindekini nasıl anlarsın?', 'Yanındakiyle konuş. En az üç yol bulun.');
        S.bitir({ devam: [{ ad: 'Atoma sen fırlat', baslik: 'PhET: Rutherford Saçılması', phet: 'https://phet.colorado.edu/sims/html/rutherford-scattering/latest/rutherford-scattering_tr.html' }] });
      } }
  ];
  S.kur({ sutun: true, kagit: KAGIT, altyazi: INK, odak: INK, yerles: yerles, ciz: ciz, adimlar: adimlar });
  window.__D = { G: G, sekilYolu: sekilYolu, atomYolu: atomYolu, gizli: function (k) { if (k) gizli = k; return gizli; } };
})();

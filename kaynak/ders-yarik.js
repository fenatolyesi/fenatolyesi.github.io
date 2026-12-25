// başlık: Bir parçacık iki kapıdan birden geçebilir mi?
// paket: ileri
(function () {
  'use strict';
  var KAGIT = '#17402C', INK = '#071A10', TUT = '#FF7033', AK = '#F3FAF1', NOKTA = '#FFF1C2', DUVAR = '#DCE9DA', MASA = '#113322', PANEL = '#081E12', BILYE = '#8FD0F0', SOLUK = '#6F9C82';
  var G = { XW: .55, XL: .95 }, D = .26, acik = [1, 1], kapak = [0, 0], gozcu = false, dalga = 0, dalgaH = 0, paket = -1, nokta = [], omur = 1e9, hiz = 0, borc = 0, bilye = [], iz = [], tahmin = null, kol = null, alan = [], hedefY = null, lamba = 0, rnd = S.rasgele(271), kacak = null, son = null, bakan = 0;

  /* Elektronun dalgası: her kapı, eni boyunca dizilmiş küçük kaynakların toplamı (Huygens). Birim: ekranın boyu */
  var LAM = .03, EN = .05, HC = LAM / 6, K = 2 * Math.PI / LAM, SATIR = 208, PAY = 46, FR = null, FI, FL = 0, N = 0, M = SATIR + 2 * PAY, AR, AI, UZ, WL = 0, WW = 0, dc = document.createElement('canvas'), dg = dc.getContext('2d'), resim = null, P = new Float32Array(SATIR), T = 0, tepe = 1;
  function tablo() {
    if (FL === G.XL) return; FL = G.XL; N = Math.round(FL / HC); FR = new Float32Array(N * M); FI = new Float32Array(N * M);
    for (var r = 0; r < M; r++) for (var c = 0; c < N; c++) { var y = (r - M / 2) * HC, x = (c + 1) * HC, a = 0, b = 0; for (var j = -3; j <= 3; j++) { var dy = y - j * EN / 7, R = Math.sqrt(x * x + dy * dy), w = (1 + x / R) / 14 / Math.sqrt(R); a += w * Math.cos(K * R); b += w * Math.sin(K * R); } FR[r * N + c] = a; FI[r * N + c] = b; }
  }
  function hesapla() {                                             // kapıların durumu değişince: dalga ve ekrana düşme payları
    tablo(); var s = Math.round(D / 2 / HC), i, c, a, b, k = N - 1; T = 0; tepe = 0;
    for (i = 0; i < SATIR; i++) { a = (i - SATIR / 2 + s + M / 2) * N + k; b = (i - SATIR / 2 - s + M / 2) * N + k; var ar = FR[a] * acik[0], ai = FI[a] * acik[0], br = FR[b] * acik[1], bi = FI[b] * acik[1]; P[i] = gozcu ? ar * ar + ai * ai + br * br + bi * bi : (ar + br) * (ar + br) + (ai + bi) * (ai + bi); T += P[i]; if (P[i] > tepe) tepe = P[i]; }
    WL = Math.round(G.XW / HC); if (WW !== WL + N || !AR) { WW = WL + N; dc.width = WW; dc.height = SATIR; resim = dg.createImageData(WW, SATIR); AR = new Float32Array(WW * SATIR); AI = new Float32Array(WW * SATIR); UZ = new Float32Array(WW * SATIR); }
    var r0 = Math.hypot(G.XW, D / 2);
    for (i = 0; i < SATIR; i++) { var y = (i - SATIR / 2) * HC, p = i * WW; for (c = 0; c < WL; c++, p++) { var r = Math.hypot(c * HC, y), m = Math.min(1.3, .42 / Math.sqrt(r + .02)); AR[p] = m * Math.cos(K * r); AI[p] = m * Math.sin(K * r); UZ[p] = r; }
      a = (i - SATIR / 2 + s + M / 2) * N; b = (i - SATIR / 2 - s + M / 2) * N; for (c = 0; c < N; c++, p++) { var x = (c + 1) * HC, q = .62 * Math.sqrt(x + .12); AR[p] = q * (FR[a + c] * acik[0] + FR[b + c] * acik[1]); AI[p] = q * (FI[a + c] * acik[0] + FI[b + c] * acik[1]); UZ[p] = r0 + Math.min(Math.hypot(x, y + D / 2), Math.hypot(x, y - D / 2)); } }
  }
  function yer() { for (;;) { var u = rnd() * T, i = 0; while (i < SATIR - 1 && u > P[i]) u -= P[i++]; var y = (i + rnd() - SATIR / 2) * HC; if (Math.abs(y) < .485) return y; } }
  var pay = function (y) { var i = Math.round(y / HC + SATIR / 2), t = 0; for (var j = -1; j <= 1; j++) t += P[i + j] / 3; return t / tepe; };       // o yere düşme payı (en parlak yere göre)
  var X = function (x) { return G.x + x * G.H; }, Y = function (y) { return G.y + y * G.H; };

  function dalgaCiz(g, dt) {
    dalga += (dalgaH - dalga) * Math.min(1, dt * 5); var tek = paket >= 0; if (dalga < .02 && !tek) return; var f = S.az ? 0 : S.t * 6.5, co = Math.cos(f), si = Math.sin(f), d = resim.data, n = WW * SATIR, k = tek ? 1 : dalga, q = 0;
    for (var p = 0; p < n; p++, q += 4) { var v = (AR[p] * co + AI[p] * si) * k; if (tek) { var z = (UZ[p] - paket) / .1; v *= z * z > 6 ? 0 : 1.25 * Math.exp(-z * z); } if (v > 0) { d[q] = 255; d[q + 1] = 241; d[q + 2] = 194; d[q + 3] = v * 165; } else { d[q] = 3; d[q + 1] = 16; d[q + 2] = 9; d[q + 3] = -v * 150; } }
    dg.putImageData(resim, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(dc, X(0), Y(-SATIR * HC / 2), WW * HC * G.H, SATIR * HC * G.H);
  }
  function duvar(g) {
    var x = X(G.XW), w = G.H * .036, e = EN / 2, k = Math.max(3, G.H * .009), parca = [[-.56, -D / 2 - e], [-D / 2 + e, D / 2 - e], [D / 2 + e, .56]]; g.fillStyle = DUVAR; g.strokeStyle = INK; g.lineWidth = k; g.lineJoin = 'round';
    parca.forEach(function (p) { g.beginPath(); g.rect(x - w / 2, Y(p[0]), w, (p[1] - p[0]) * G.H); g.fill(); g.stroke(); });
    if (alan.length) [0, 1].forEach(function (i) { kapak[i] += ((acik[i] ? 0 : 1) - kapak[i]) * .25; var s = i ? 1 : -1, h = EN * 1.7 * G.H, y = Y(s * D / 2) + s * (1 - kapak[i]) * h * 1.06 - h / 2; g.beginPath(); g.rect(x - w * 1.15, y, w * 2.3, h); g.fillStyle = TUT; g.fill(); g.stroke(); });
  }
  function kaynak(g) { var x = X(0), y = Y(0), h = G.H, k = Math.max(3, h * .009); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = k; g.beginPath(); g.rect(x - h * .05, y - h * .022, h * .05, h * .044); g.fillStyle = DUVAR; g.fill(); g.stroke(); g.beginPath(); g.rect(x - h * .15, y - h * .06, h * .1, h * .12); g.fillStyle = son && S.t - son.t < .09 ? NOKTA : '#9DBCA8'; g.fill(); g.stroke(); }
  function ekran(g) {
    var x = X(G.XW + G.XL), w = G.H * G.PW, r = Math.max(1.15, G.H * .0042), i; g.fillStyle = PANEL; g.strokeStyle = INK; g.lineWidth = Math.max(3, G.H * .009); g.beginPath(); g.rect(x, Y(-.5), w, G.H); g.fill(); g.stroke();
    iz.forEach(function (b) { S.daire(g, x + b[0] * w, Y(b[1]), G.H * .0125, BILYE); });
    g.fillStyle = NOKTA; for (i = 0; i < nokta.length; i++) { var n = nokta[i], yas = S.t - n[2]; g.globalAlpha = omur > 1e8 ? .92 : S.sinir(1.15 - yas / omur, 0, .92); g.fillRect(x + n[0] * w - r, Y(n[1]) - r, 2 * r, 2 * r); } g.globalAlpha = 1;
    if (son && S.t - son.t < .5) { var a = 1 - (S.t - son.t) / .5; g.globalAlpha = a; S.daire(g, x + son.x * w, Y(son.y), G.H * (.012 + .03 * (1 - a)), null, NOKTA, 2.5); g.globalAlpha = 1; }
    if (hedefY !== null) { var q = S.sinir(lamba * 1.25, 0, 1), X0 = x + w * .5, R = G.H * .05; if (q > .06) S.daire(g, X0, Y(hedefY), R * 2, 'rgba(255,224,122,' + .34 * q + ')'); S.daire(g, X0, Y(hedefY), R, 'rgb(' + Math.round(52 + 203 * q) + ',' + Math.round(58 + 166 * q) + ',' + Math.round(48 + 74 * q) + ')', AK, 3.5); }
  }
  function goz(g) { var x = X(G.XW) - G.H * .2, y = Y(0), r = G.H * .062; g.beginPath(); g.moveTo(x - r * 1.35, y); g.quadraticCurveTo(x, y - r * 1.4, x + r * 1.35, y); g.quadraticCurveTo(x, y + r * 1.4, x - r * 1.35, y); g.closePath(); g.fillStyle = AK; g.fill(); g.strokeStyle = INK; g.lineWidth = Math.max(3, r * .13); g.stroke(); var b = S.az ? 0 : bakan; S.daire(g, x + r * .3, y + b * r * .3, r * .46, '#3F7F9C', INK, 2.5); S.daire(g, x + r * .36, y + b * r * .34, r * .2, INK); }

  function vur(y) { son = { x: .08 + .84 * rnd(), y: y, t: S.t }; nokta.push([son.x, y, S.t]); if (gozcu) bakan = rnd() < .5 ? -1 : 1; }
  function ciz(g, dt) {
    g.fillStyle = KAGIT; g.fillRect(0, 0, S.w, S.h); g.fillStyle = MASA; g.fillRect(X(-.19), Y(-.56), (G.XW + G.XL + G.PW + .24) * G.H, 1.12 * G.H);
    if (G.bak) G.bak(dt); if (hiz && T > 0) { borc += hiz * dt; while (borc >= 1) { borc--; if (nokta.length < 2300 || omur < 1e8) vur(yer()); } } if (omur < 1e8) nokta = nokta.filter(function (n) { return S.t - n[2] < omur * 1.15; });
    dalgaCiz(g, dt); bilyeler(g, dt); ekran(g); duvar(g); kaynak(g); if (gozcu) goz(g);
    if (kol && kol.acik) { var x = kol.x, y = kol.y, r = 22 * Math.max(.86, S.b); g.strokeStyle = TUT; g.lineWidth = 6; g.beginPath(); g.moveTo(x, y); g.lineTo(X(G.XW) - G.H * .02, y); g.stroke(); S.daire(g, x, y, r, TUT, INK, 3); g.strokeStyle = INK; g.lineWidth = 4; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(x - r * .32, y - r * .2); g.lineTo(x, y - r * .52); g.lineTo(x + r * .32, y - r * .2); g.moveTo(x - r * .32, y + r * .2); g.lineTo(x, y + r * .52); g.lineTo(x + r * .32, y + r * .2); g.stroke(); }
    if (tahmin) S.pankart(g, X(G.XW + G.XL) - G.H * .05, Y(-.5) + G.pan * 1.02, G.pan, function (g, x, y, r) { ornek(g, x, y, r * .92, tahmin); }, INK, -1);
  }
  function bilyeler(g, dt) {
    bilye = bilye.filter(function (b) { b.p += dt * 1.15; if (b.p >= G.XW + G.XL) { iz.push([.1 + .8 * rnd(), b.e * (G.XW + G.XL)]); return false; } if (b.p > 0) S.daire(g, X(b.p), Y(b.e * b.p), G.H * .0135, BILYE, INK, 2); return true; });
  }
  function bilyeAt(n) { for (var i = 0; i < n; i++) { var s = i % 2 ? 1 : -1; bilye.push({ p: -i * .085 - .1, e: (s * D / 2 + (rnd() - .5) * EN * .8) / G.XW }); } }

  function ornek(g, x, y, r, n) {                                  // küçük ekran resimleri: iki iz, çok şerit, her yer
    g.save(); g.beginPath(); g.rect(x - r * .8, y - r, r * 1.6, 2 * r); g.fillStyle = PANEL; g.fill(); g.clip(); g.fillStyle = NOKTA; var q = S.rasgele(9), i, k; if (n === 'iki') [-1, 1].forEach(function (s) { g.fillRect(x - r, y + s * r * .52 - r * .15, 2 * r, r * .3); }); else if (n === 'cok') for (k = -3; k <= 3; k++) { g.globalAlpha = 1 - Math.abs(k) * .16; g.fillRect(x - r, y + k * r * .29 - r * .075, 2 * r, r * .15); } else for (i = 0; i < 70; i++) g.fillRect(x + (q() - .5) * 1.6 * r, y + (q() - .5) * 2 * r, r * .1, r * .1); g.restore();
  }
  var orn = function (n) { return function (g, x, y, r) { ornek(g, x, y, r * .52, n); }; };

  function yerles() {
    var ust = S.dik ? S.ust : 40, alt = S.h - (S.dik ? S.altta : 26); G.XW = S.dik ? .45 : .55; G.XL = S.dik ? .75 : .95; G.PW = S.dik ? .34 : .42; var en = G.XW + G.XL + G.PW + .24, sol = S.dik ? 8 : S.w * .425, gen = S.w - sol - (S.dik ? 8 : 26); G.H = Math.min((alt - ust) / 1.14, gen / en);
    G.x = sol + (gen - en * G.H) / 2 + .19 * G.H; G.y = S.dik ? Math.min((ust + alt) / 2, ust + G.H * .75) : (S.h + 14) / 2; G.pan = S.sinir(G.H * .2, 46, 84); hesapla(); if (hedefY !== null) hedefKoy(); if (kol) kol.duzelt();
    alan.forEach(function (a, i) { var h = Math.max(74, G.H * .24), s = i ? 1 : -1; a.yer(X(G.XW) - 48, s < 0 ? Y(-.012) - h : Y(.012), 96, h); });
  }
  function hedefKoy() { var d0 = D, i, m = 0; D = .26; hesapla(); var y0 = -2 * LAM * G.XL / .26; for (i = -6; i <= 6; i++) { var y = y0 + i * HC, q = P[Math.round(y / HC + SATIR / 2)]; if (q > m) { m = q; hedefY = y; } } D = d0; hesapla(); }
  function sifirla() { D = .26; acik = [1, 1]; kapak = [0, 0]; gozcu = false; dalga = dalgaH = 0; paket = -1; nokta = []; omur = 1e9; hiz = 0; borc = 0; bilye = []; iz = []; tahmin = null; kol = null; alan = []; hedefY = null; son = null; G.bak = null; hesapla(); }

  var adimlar = [
    /* 1. Tahmin et */
    { gir: function () {
        sifirla(); yerles(); var self = this, sure = 0; bilyeAt(26);
        S.de('Bilyeleri iki kapılı bir duvara atıyoruz.', 'Sağdaki ekranda iz bırakıyorlar.');
        S.sonra(3400, sor); this.ileri = sor;
        function sor() { self.ileri = null; S.de('Bilyeler iki iz bıraktı. Yerlerine teker teker elektron atsak ekranda ne görürüz?', 'Elektron, atomun içindeki minik bir parçacıktır. Bir resme dokun.'); S.resimli([['iki', 'İki iz', orn('iki')], ['cok', 'Bir sürü şerit', orn('cok')], ['her', 'Her yere dağılmış noktalar', orn('her')]], function (k) { tahmin = k; S.de('Bayraktaki resim senin tahminin.'); S.dugme('Elektronları at', at); }); self.ileri = function () { S.resimsil(); at(); }; }
        function at() {
          self.ileri = null; S.dugme(null); bilye = []; iz = []; nokta = []; sure = 0; S.de('Her nokta tek bir elektron.', 'Yolda onları göremiyoruz, yalnız ekrana vardıkları yeri görüyoruz.');
          G.bak = function (dt) { sure += dt; var n = 3 * sure + 1700 * Math.pow(Math.min(sure, 7) / 7, 3.2); while (nokta.length < n) vur(yer()); if (sure > 7) { G.bak = null; S.de(tahmin === 'cok' ? 'Bildin: Bir sürü şerit oluştu!' : 'Bir sürü şerit oluştu!', 'Elektronlar teker teker geldi, yolda birbirlerine çarpmış olamazlar. Bu şeritler nereden çıktı?'); S.devam(); } };
        }
      } },
    /* 2. Dene: kapıları aç, kapat */
    { gir: function () {
        sifirla(); var self = this, tek = false, bitti = false, sure = 0, i; for (i = 0; i < 900; i++) nokta.push([.08 + .84 * rnd(), yer(), 0]); hiz = 260;
        S.de('Kapılardan birini kapat. Şeritlere ne oluyor?', 'Turuncu kapağa dokun.');
        alan = ['Üst kapı', 'Alt kapı'].map(function (ad, i) { return S.sec(ad, function () { bas(i); }); }); yerles();
        function bas(i) { acik[i] = acik[i] ? 0 : 1; nokta = []; borc = 0; sure = 0; hesapla(); if (!acik[0] && !acik[1]) S.de('İki kapı da kapalı. Hiçbiri geçemiyor.', 'Kapılardan birini aç.'); }
        G.bak = function (dt) {
          var n = acik[0] + acik[1]; sure += dt; if (bitti) return; if (n === 1 && sure > 2.6) { tek = true; S.de('Şeritler kayboldu, tek bir geniş iz kaldı.', 'Şimdi kapıyı yeniden aç.'); } if (n === 2 && tek && sure > 3) { bitti = true; self.ileri = null; S.de('İkinci kapı açılınca ekranın bazı yerlerine artık hiç elektron gelmiyor!', 'Teker teker gelen elektron bile iki kapının da açık olmasından etkileniyor.'); S.devam(); }
        };
        this.ileri = function () { var n = acik[0] + acik[1]; if (!bitti && (n === 0 || (tek ? n === 1 : n === 2))) bas(n === 1 && acik[0] ? 1 : 0); return true; };   // önce kapat, tek iz görününce yeniden aç
      } },
    /* 3. Görev: kapı kapatmadan bir yeri karanlık yap */
    { gir: function () {
        sifirla(); var self = this, sure = 0, oynadi = false; D = .26; hedefY = 0; dalgaH = 1; hiz = 520; omur = 1.5; yerles(); lamba = 1;
        S.de('Üstüne elektron geldikçe yanan bir lamba var. Kapıları kapatmadan onu söndür.', 'Kapıları birbirine yaklaştır, uzaklaştır. Yayılan, elektronun dalgası.');
        kol = S.tut({ ad: 'Kapıların arası', cap: 88, cek: function (x, y) { koy(2 * (G.y - y) / G.H); }, tus: function (dx, dy) { koy(D + (dx - dy) * .01); } }); kol.duzelt = function () { kol.yer(X(G.XW) - G.H * .02 - 44 * Math.max(.86, S.b), Y(-D / 2)); }; kol.duzelt();
        function koy(d) { d = Math.round(S.sinir(d, .14, .4) * 100) / 100; oynadi = true; if (d !== D) { D = d; hesapla(); } kol.duzelt(); }
        var isikVer = function (dt) { var p = pay(hedefY), k = p < .13 || (D > .315 && D < .345); lamba += ((k ? 0 : .22 + p) - lamba) * Math.min(1, dt * 6); return k; };      // karanlık şeridin ortası
        G.bak = function (dt) { sure = isikVer(dt) ? sure + dt : 0; if (sure > .9 && oynadi) { G.bak = isikVer; self.ileri = null; S.de('Söndü! Orada iki dalga birbirini yok ediyor.', 'Biri yukarı kalkarken öteki aşağı iniyor. Dalganın olmadığı yere elektron düşmüyor.'); S.devam(); } };
        this.ileri = function () { S.yuru(D, 1.5 * LAM * G.XL / Math.abs(hedefY), 1500, koy); return true; };
      } },
    /* 4. Adını koy: tek elektronun dalgası */
    { gir: function () {
        sifirla(); yerles(); var self = this, n = 0, once = 9;
        S.de('Şimdi tek bir elektron gönder ve dalgasını izle.', 'Dalga kaç kapıdan geçiyor?'); S.dugme('Elektron gönder', at);
        function at() {
          S.dugme(null); paket = 0; var y = yer(), i = 0; while (i++ < 40 && Math.abs(y - once) < .13) y = yer(); once = y; if (n === 2) self.ileri = null;
          G.bak = function (dt) { paket += dt * .72; if (paket < G.XW + G.XL + .1) return; paket = -1; G.bak = null; vur(y); n++; S.sonra(450, function () {
            if (n === 1) S.de('Dalga iki kapıdan da geçti, ekranda tek bir nokta çıktı.', 'Bir daha gönder. Aynı yere mi düşecek?'); else if (n === 2) S.de('Bu kez başka bir yere düştü.', 'Bir tane daha gönder.');
            else { S.de('Elektron yolda dalga gibi yayılıyor, ekranda tek bir noktada bulunuyor.', 'Bilye hep tek bir kapıdan geçer. Elektrona bu günlük kural yetmiyor, onu kuantum fiziği anlatıyor.'); S.devam(); return; } S.dugme('Elektron gönder', at); }); };
        }
        this.ileri = null;
      } },
    /* 5. Son soru */
    { son: true, gir: function () {
        sifirla(); yerles(); hiz = 420; for (var i = 0; i < 700; i++) nokta.push([.08 + .84 * rnd(), yer(), 0]);
        S.de('Elektronun hangi kapıdan geçtiğine bakan bir gözcü koysak şeritler kalır mıydı?', 'Yanındakiyle konuş, sonra dene.');
        S.bitir({ devam: [{ ad: 'Gözcüyü koy', is: function (b) { gozcu = !gozcu; nokta = []; borc = 0; hesapla(); b.textContent = gozcu ? 'Gözcüyü kaldır' : 'Gözcüyü koy'; if (gozcu) S.sonra(3200, function () { if (gozcu) S.de('Şeritler kayboldu! Sence neden?', 'Yanındakiyle konuş. İpucu: Hangi kapıdan geçtiği artık belli.'); }); } }] });
      } }
  ];
  S.kur({ sutun: true, kagit: KAGIT, yazi: AK, altyazi: AK, odak: NOKTA, yerles: yerles, ciz: ciz, adimlar: adimlar });
  window.__D = { G: G, P: P, pay: pay, D: function () { return D; }, hy: function () { return hedefY; }, X: X, Y: Y, LAM: LAM, tara: function () { var d0 = D, s = []; for (var i = 14; i <= 40; i++) { D = i / 100; hesapla(); s.push(i + ':' + pay(hedefY).toFixed(2)); } D = d0; hesapla(); return s.join(' '); } };
})();

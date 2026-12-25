// başlık: Top karşı yokuşta nereye kadar çıkar?
(function () {
  'use strict';
  var GOK = '#CFE6EC', UZAK = '#BCDAE2', YER = '#1E2A4F', INK = '#1E2A4F', TUT = '#FF7033', MAVI = '#2F86DC', SARI = '#FFC93C', BEYAZ = '#FFFFFF';
  var G = {}, R = 20;
  var tur = 'yokus';                 // 'yokus': karşıda tek yokuş, 'tepe': arada bir tepe
  var yatik = .2;                    // yokuşun yatıklığı 0..1
  var top = { x: 0, v: 0, kos: false, aci: 0, h0: 1, r: 1, icerde: 0 };
  var cizgi = null, izler = [], bayrak = null, kol = null, dolu = false, kayip = 0;

  /* ---- zemin eğrisi (vadiden yukarı, piksel) ---- */
  function kucuk(a, b, k) { var h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k / 4; }
  function yuk(x) {
    if (x <= G.xv) {
      if (x <= G.xl) return G.HL;
      return G.HL * (1 + Math.cos(Math.PI * (x - G.xl) / (G.xv - G.xl))) / 2;
    }
    var X = x - G.xv;
    if (tur === 'yokus') {
      var m = G.H / (G.xH(yatik) - G.xv - G.d / 2);
      return kucuk(X < G.d ? m * X * X / (2 * G.d) : m * (X - G.d / 2), G.H * 1.3, G.H * .22);
    }
    if (x < G.x2) return G.hm * (1 - Math.cos(2 * Math.PI * X / (G.x2 - G.xv))) / 2;
    return 0;
  }
  function egim(x) { return (yuk(x + .5) - yuk(x - .5)); }
  function yuksektenX(h, xa, xb) {          // xa..xb arasında yüksekliği h olan nokta
    var a = xa, b = xb, fa = yuk(a) - h;
    for (var i = 0; i < 40; i++) { var o = (a + b) / 2, fo = yuk(o) - h; if ((fa > 0) === (fo > 0)) { a = o; fa = fo; } else b = o; }
    return (a + b) / 2;
  }
  function enYakin(px, py, xa, xb) {
    var en = 1e9, sec = xa;
    for (var i = 0; i <= 160; i++) { var x = xa + (xb - xa) * i / 160, dx = x - px, dy = G.yer - yuk(x) - py, u = dx * dx + dy * dy; if (u < en) { en = u; sec = x; } }
    return sec;
  }
  function merkez(x, r) { var e = egim(x), L = Math.sqrt(1 + e * e); return { x: x - e * r / L, y: G.yer - yuk(x) - r / L }; }

  /* ---- hareket: v hep yükseklik farkından gelir, bu yüzden enerji kaymaz ---- */
  function ilerle(dt) {
    var g = 2.9 * G.H, n = Math.max(1, Math.ceil(dt / .002)), h = dt / n, vEn = Math.sqrt(2 * g * G.H);
    for (var i = 0; i < n; i++) {
      var e = egim(top.x), L = Math.sqrt(1 + e * e), once = top.v;
      top.v += -g * e / L * h;
      if (kayip) top.h0 -= kayip * Math.abs(top.v) * h;
      top.x += top.v / L * h; top.aci += top.v * h / (R * top.r);
      var kare = 2 * g * (top.h0 - yuk(top.x));
      if (kare > Math.pow(.05 * vEn, 2)) top.v = (top.v < 0 ? -1 : 1) * Math.sqrt(kare);
      if (once > 0 && top.v <= 0 && top.x > G.xv * 1.02 && top.zirve) { var f = top.zirve; f(); if (!top.kos) return; }
      if (top.delik && top.x >= G.xd) { top.x = G.xd; top.kos = false; top.icerde = .001; return; }
    }
  }
  function basaKoy(h) { top.h0 = h; top.x = yuksektenX(h, G.xl, G.xv); top.v = 0; top.kos = false; top.icerde = 0; top.aci = 0; }
  function birak() { top.kos = true; }

  /* ---- çizim ---- */
  function top_(g) {
    var r = R * top.r, m = merkez(top.x, r), y = m.y;
    if (top.icerde) y += S.yumusak(top.icerde) * r * 2.3;
    if (dolu) {
      // Topun içi: hareketten gelen pay (sarı) alttan dolar, yükseklikten gelen pay (mavi) üstte kalır. Alanlar orantılı.
      var k = 1 - S.sinir(yuk(top.x) / top.h0, 0, 1), a = 0, b = Math.PI;
      for (var i = 0; i < 24; i++) { var o = (a + b) / 2; if ((o - Math.sin(o) * Math.cos(o)) / Math.PI < k) a = o; else b = o; }
      var sev = y + r * Math.cos(a);
      g.save(); g.beginPath(); g.arc(m.x, y, r, 0, 7); g.clip();
      g.fillStyle = MAVI; g.fillRect(m.x - r, y - r, 2 * r, 2 * r); g.fillStyle = SARI; g.fillRect(m.x - r, sev, 2 * r, 2 * r); g.restore();
      S.daire(g, m.x, y, r, null, BEYAZ, 7 * S.b + 2); S.daire(g, m.x, y, r, null, INK, 3.5);
      return m;
    }
    S.daire(g, m.x, y, r, BEYAZ, INK, Math.max(3, 3.6 * S.b));
    g.save(); g.translate(m.x, y); g.rotate(top.aci); g.beginPath(); g.arc(0, 0, r * .56, -.75, .75); g.strokeStyle = INK; g.lineWidth = Math.max(2.5, 3 * S.b); g.lineCap = 'round'; g.stroke(); g.restore();
    return m;
  }
  function kesik(g, x1, x2, y, renk) { g.beginPath(); g.moveTo(x1, y); g.lineTo(x2, y); g.setLineDash([2, 11]); g.lineCap = 'round'; g.lineWidth = 4.5; g.strokeStyle = renk; g.stroke(); g.setLineDash([]); }

  function ciz(g, dt) {
    if (top.kos) ilerle(dt * (dolu ? .5 : 1));
    if (top.icerde && top.icerde < 1) { top.icerde = Math.min(1, top.icerde + dt * 3); if (top.icerde === 1 && top.girdi) top.girdi(); }
    if (cizgi && cizgi.k < 1) cizgi.k = Math.min(1, cizgi.k + dt * 1.5);
    if (dolu && kol && !kol.tutuldu) { var q = merkez(top.x, R * top.r); kol.yer(q.x, q.y); }

    g.fillStyle = GOK; g.fillRect(0, 0, S.w, S.h);
    g.fillStyle = UZAK; g.beginPath(); g.moveTo(0, S.h); g.lineTo(0, G.yer - G.H * .30);
    g.bezierCurveTo(S.w * .22, G.yer - G.H * .62, S.w * .36, G.yer - G.H * .10, S.w * .56, G.yer - G.H * .34);
    g.bezierCurveTo(S.w * .74, G.yer - G.H * .56, S.w * .86, G.yer - G.H * .18, S.w, G.yer - G.H * .38); g.lineTo(S.w, S.h); g.fill();

    if (cizgi) kesik(g, cizgi.x1, S.ara(cizgi.x1, cizgi.x2, S.yumusak(cizgi.k)), cizgi.y, INK);
    izler.forEach(function (z) { S.daire(g, z.x, z.y, R * .8, GOK, INK, 3); });

    // delik ve bayrağı zeminden önce, top deliğe zeminin arkasında girsin
    if (tur === 'tepe') { g.fillStyle = '#101833'; }
    if (top.icerde) top_(g);
    g.beginPath(); g.moveTo(0, S.h);
    for (var x = 0; x <= S.w + 4; x += 4) g.lineTo(x, G.yer - yuk(x));
    g.lineTo(S.w + 4, S.h); g.closePath(); g.fillStyle = YER; g.fill();
    if (tur === 'tepe') {
      var dw = R * 1.5; g.beginPath(); g.ellipse(G.xd, G.yer, dw, R * .42, 0, 0, 7); g.fillStyle = '#0D1430'; g.fill(); g.strokeStyle = BEYAZ; g.lineWidth = 3; g.stroke();
      g.beginPath(); g.moveTo(G.xd + dw * .2, G.yer); g.lineTo(G.xd + dw * .2, G.yer - R * 4.4); g.strokeStyle = INK; g.lineWidth = 4; g.stroke();
      g.beginPath(); g.moveTo(G.xd + dw * .2, G.yer - R * 4.4); g.lineTo(G.xd + dw * .2 + R * 1.9, G.yer - R * 3.7); g.lineTo(G.xd + dw * .2, G.yer - R * 3); g.closePath(); g.fillStyle = INK; g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke();
      if (top.icerde) { g.save(); g.beginPath(); g.rect(0, 0, S.w, G.yer); g.clip(); top_(g); g.restore(); }
    }
    if (bayrak) {
      var by = G.yer - yuk(bayrak.x), L = R * 4.6;
      g.beginPath(); g.moveTo(bayrak.x, by + 3); g.lineTo(bayrak.x, by - L); g.strokeStyle = INK; g.lineWidth = Math.max(4, 5 * S.b); g.lineCap = 'round'; g.stroke();
      g.beginPath(); g.moveTo(bayrak.x, by - L); g.lineTo(bayrak.x + R * 2.7, by - L + R * .95); g.lineTo(bayrak.x, by - L + R * 1.9); g.closePath();
      g.fillStyle = bayrak.sabit ? BEYAZ : TUT; g.fill(); g.strokeStyle = INK; g.lineWidth = Math.max(3, 3.4 * S.b); g.lineJoin = 'round'; g.stroke();
    }
    if (kol && kol.tip === 'yokus') {
      var kx = kol.x, ky = kol.y, r = 25 * Math.max(.85, S.b);
      S.daire(g, kx, ky, r, TUT);
      g.strokeStyle = INK; g.lineWidth = 4; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath();
      g.moveTo(kx - r * .22, ky - r * .32); g.lineTo(kx - r * .54, ky); g.lineTo(kx - r * .22, ky + r * .32);
      g.moveTo(kx + r * .22, ky - r * .32); g.lineTo(kx + r * .54, ky); g.lineTo(kx + r * .22, ky + r * .32); g.stroke();
    }
    if (!top.icerde) {
      var m = top_(g);
      if (kol && kol.tip === 'top' && kol.acik) S.daire(g, m.x, m.y, R * top.r + 9, null, TUT, 5.5);
    }
  }

  /* ---- yerleşim ---- */
  function yerles() {
    var hOran = G.H ? top.h0 / G.H : 1, xOran = G.xv ? top.x / S.w : 0;
    R = S.sinir(24 * S.b, 15, 36);
    G.yer = S.h - S.altta - (S.dik ? S.h * .06 : 34);
    G.H = Math.min(.46 * S.h, G.yer - S.ust - R - 22, .66 * S.w);
    G.HL = 1.2 * G.H; G.xl = -.03 * S.w; G.xv = (S.dik ? .36 : .31) * S.w; G.d = .1 * S.w;
    G.xH = function (k) { return S.ara(G.xv + (S.dik ? .3 : .22) * S.w, .93 * S.w, k); };
    G.hm = .62 * G.H; G.x2 = G.xv + (S.dik ? .42 : .36) * S.w; G.xd = S.dik ? .87 * S.w : .83 * S.w;
    var a = S.i; if (a >= 0) { cizgi = null; izler = []; if (S.i === 3) { top.h0 = G.H; top.x = S.sinir(xOran * S.w, yuksektenX(G.H * .98, G.xl, G.xv), G.xd); } else if (!top.kos) basaKoy(hOran * G.H); else { top.h0 = hOran * G.H; } if (kol && kol.duzelt) kol.duzelt(); }
  }

  function sifirla() { cizgi = null; izler = []; bayrak = null; kol = null; dolu = false; kayip = 0; top.r = 1; top.zirve = null; top.delik = false; top.girdi = null; }
  function cizgiCek(h, x2) { var x1 = yuksektenX(h, G.xl, G.xv); cizgi = { x1: x1 + R * 1.6, x2: x2, y: G.yer - h - R * .72, k: 0 }; }

  var adimlar = [
    /* 1. Tahmin: bayrağı dik, topu bırak */
    { gir: function () {
        sifirla(); tur = 'yokus'; yatik = .24; basaKoy(G.H);
        bayrak = { x: yuksektenX(G.H * .45, G.xv + 4, S.w), sabit: false };
        var xEn = function () { return yuksektenX(G.H * 1.22, G.xv + 4, S.w); };
        var koy = function (x) { bayrak.x = S.sinir(x, G.xv + G.d * .5, xEn()); kol.duzelt(); S.dugme('Topu bırak', at); };
        kol = S.tut({ ad: 'Tahmin bayrağı', cap: 92, cek: function (x, y) { koy(enYakin(x - R * .9, y + R * 3.1, G.xv + G.d * .5, xEn())); }, tus: function (dx, dy) { koy(bayrak.x + (dx - dy) * S.w * .012); } });
        kol.duzelt = function () { bayrak.x = Math.min(bayrak.x, xEn()); kol.yer(bayrak.x + R * .9, G.yer - yuk(bayrak.x) - R * 3.1); }; kol.duzelt();
        S.de('Topu bırakınca karşı yokuşta nereye kadar çıkar?', 'Bayrağı oraya dik.');
        function at() {
          S.dugme(null); kol.sil(); kol = null; bayrak.sabit = true;
          var f = yuk(bayrak.x) / G.H;
          top.zirve = function () {
            top.kos = false; top.zirve = null;
            S.sonra(350, function () { cizgiCek(G.H, merkez(top.x, R).x - R * 1.6); });
            S.sonra(1300, function () {
              S.de(Math.abs(f - 1) < .075 ? 'Bildin. Tam bıraktığın yüksekliğe çıktı.' : f < 1 ? 'Bayrağını geçti: Tam bıraktığın yüksekliğe çıktı.' : 'Bayrağına yetişemedi: Tam bıraktığın yüksekliğe çıktı.');
              S.devam();
            });
          };
          birak();
        }
        this.ileri = function () { if (!bayrak.sabit) at(); return true; };
      } },
    /* 2. Keşif: yokuşu yatır */
    { gir: function () {
        sifirla(); tur = 'yokus'; yatik = .24; basaKoy(G.H); var denenen = [], son = -1, mesgul = false;
        var xK = function () { return G.xv + G.d / 2 + .5 * (G.xH(yatik) - G.xv - G.d / 2); };
        kol = S.tut({ ad: 'Yokuşun eğimi', cek: function (x) { ayarla((2 * (x - G.xv - G.d / 2) + G.xv + G.d / 2 - G.xH(0)) / (G.xH(1) - G.xH(0))); }, tus: function (dx, dy) { ayarla(yatik + (dx - dy) * .05); } });
        kol.tip = 'yokus';
        kol.duzelt = function () { kol.yer(xK(), G.yer - yuk(xK()) + 52 * Math.max(.8, S.b)); }; kol.duzelt();
        function ayarla(k) { if (top.kos) return; yatik = S.sinir(k, 0, 1); kol.duzelt(); if (Math.abs(yatik - son) > .04) S.dugme('Topu bırak', at); }
        S.de('Yokuşu yatırırsan top daha mı alçakta kalır?', 'Turuncu düğmeyi sağa çek.');
        function at() {
          mesgul = true; S.dugme(null); kol.davet(false); son = yatik; basaKoy(G.H); kol.goster(false);
          top.zirve = function () {
            top.kos = false; var m = merkez(top.x, R); izler.push({ x: m.x, y: m.y }); if (!cizgi) cizgiCek(G.H, S.w * .97);
            if (!denenen.some(function (d) { return Math.abs(d - yatik) < .1; })) denenen.push(yatik);
            var bitti = denenen.length >= 2;
            S.sonra(300, function () { S.de(bitti ? 'Yol uzadı ama yükseklik hiç değişmedi.' : 'Yine aynı yükseklik.', bitti ? 'İstersen bir eğim daha dene.' : 'Yokuşu bir de bambaşka bir eğimle dene.'); });
            S.sonra(1100, function () { basaKoy(G.H); kol.goster(true); mesgul = false; if (bitti) S.devam(); });
          };
          birak();
        }
        this.ileri = function () { if (!mesgul) { if (denenen.length) S.yuru(yatik, .8, 900, ayarla, at); else at(); } return true; };
      } },
    /* 3. Görev: tepeyi en alçaktan aş */
    { gir: function () {
        sifirla(); tur = 'tepe'; basaKoy(G.H * .34); var deneme = 0, mesgul = false;
        var sin = function (h) { return S.sinir(h, G.H * .12, G.H); };
        kol = S.tut({ ad: 'Topu bırakacağın yükseklik', cek: function (x, y) { koy(yuk(enYakin(x, y + R, G.xl + G.xv * .1, G.xv - 2))); }, tus: function (dx, dy) { koy(top.h0 - (dy + dx) * G.H * .02); } });
        kol.tip = 'top'; kol.duzelt = function () { var m = merkez(top.x, R); kol.yer(m.x, m.y); }; kol.duzelt();
        function koy(h) { if (top.kos) return; basaKoy(sin(h)); kol.duzelt(); S.dugme('Topu bırak', at); }
        S.de('Topu tepenin arkasındaki deliğe sok.', 'Ama olabildiğince alçaktan bırak.');
        function geri() { basaKoy(top.h0); kol.duzelt(); kol.goster(true); mesgul = false; }
        function at() {
          mesgul = true; S.dugme(null); kol.goster(false); deneme++; var h = top.h0; cizgi = null; top.delik = true;
          top.zirve = function () {                                     // tepeyi aşamadı
            top.kos = false; cizgiCek(h, G.xv + (G.x2 - G.xv) * .5);
            S.sonra(700, function () { S.de('Yetmedi. Çizgi tepenin altında kaldı.', 'Topu biraz yukarı taşı.'); });
            S.sonra(1500, geri);
          };
          top.girdi = function () {
            top.girdi = null; cizgiCek(h, G.xv + (G.x2 - G.xv) * .5); var fark = h / G.hm - 1;
            S.sonra(500, function () {
              if (fark < .13) { S.de('İşte bu. Tepeden azıcık yukarısı yetti.'); S.devam(); }
              else { S.de('Girdi. Daha alçaktan bıraksan yine geçer miydi?', 'Topu tutup dene ya da devam et.'); S.sonra(900, function () { geri(); S.devam(); }); }
            });
          };
          birak();
        }
        this.ileri = function () { if (!mesgul) { if (deneme) S.yuru(top.h0, G.hm * 1.07, 900, koy, at); else at(); } return true; };
      } },
    /* 4. Adını koy: topun içi hep dolu */
    { gir: function () {
        sifirla(); dolu = true; top.r = S.dik ? 1.7 : 2; tur = 'yokus'; yatik = .3; basaKoy(G.H); var gordu = { ust: false, alt: false }, soylendi = false;
        kol = S.tut({ ad: 'Top', cap: 110, basla: function () { top.kos = false; }, cek: function (x, y) { tasi(enYakin(x, y + R * top.r, yuksektenX(G.H, G.xl, G.xv), yuksektenX(G.H, G.xv + 4, S.w))); }, birak: function () { surdur(); }, tus: function (dx, dy) { top.kos = false; tasi(top.x + (dx || -dy) * S.w * .02); } });
        kol.tip = 'top'; kol.duzelt = function () { var m = merkez(top.x, R * top.r); kol.yer(m.x, m.y); }; kol.duzelt();
        function tasi(x) { top.x = S.sinir(x, yuksektenX(G.H, G.xl, G.xv), yuksektenX(G.H, G.xv + 4, S.w)); kol.duzelt(); bak(); }
        function bak() { var k = yuk(top.x) / G.H; if (k > .8) gordu.ust = true; if (k < .15) gordu.alt = true; if (gordu.ust && gordu.alt && !soylendi) { soylendi = true; ad(); } }
        function surdur() { var y = yuk(top.x); top.v = Math.sqrt(Math.max(0, 2 * 2.9 * G.H * (G.H - y))) * (top.v < 0 ? -1 : 1); if (y > .995 * G.H) top.v = 0; top.kos = true; }
        function ad() {
          S.sonra(500, function () { S.de('Biri azalınca öteki artar. Top hep dolu kalır.', '<b style="background:' + MAVI + '"></b>Yükseklikten gelen: potansiyel enerji<br><b style="background:' + SARI + '"></b>Hareketten gelen: kinetik enerji'); });
          S.sonra(2600, function () { S.devam(); });
        }
        S.de('Topu tut, yokuşta gezdir. İçi nasıl değişiyor?');
        S.sonra(700, function () { if (!kol.tutuldu) birak(); });
        this.ileri = function () { if (!soylendi) { soylendi = true; ad(); } };
      } },
    /* 5. Son soru */
    { son: true, gir: function () {
        sifirla(); tur = 'yokus'; yatik = .3; basaKoy(G.H); kayip = .035;
        var yon = 0; top.zirve = function () { var m = merkez(top.x, R); if (izler.length < 6) izler.push({ x: m.x, y: m.y }); };
        S.sonra(500, birak);
        S.de('Gerçek bir top neden her seferinde biraz daha alçakta kalır?', 'Yanındakiyle konuş: Eksilen enerji nereye gitmiş olabilir?');
        S.bitir({ devam: [{ ad: 'Kaykay parkında dene', baslik: 'PhET: Enerji Kaykay Parkı, Temel', phet: 'https://phet.colorado.edu/sims/html/energy-skate-park-basics/latest/energy-skate-park-basics_tr.html' }] });
      } }
  ];
  var stil = document.createElement('style'); stil.textContent = '@media (min-aspect-ratio:21/20){#son{max-width:none}}'; document.head.appendChild(stil);   // son adımda düğmeler yan yana kalsın, topun üstüne çıkmasın
  S.kur({ kagit: GOK, altyazi: '#fff', odak: '#1E2A4F', yerles: yerles, ciz: ciz, adimlar: adimlar });
  window.__D = { top: top, G: G, yuk: yuk };
})();

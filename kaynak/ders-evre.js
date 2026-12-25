// başlık: Ay neden şekil değiştiriyor?
(function () {
  'use strict';
  var GECE = '#2B2152', INK = '#170F33', TUT = '#FF7033', AK = '#F7F3FF', AYDIN = '#F4EFE0', KARANLIK = '#594C8C', LEKE = '#D9D0BC', SARI = '#FFD25E', DENIZ = '#3E8FD0', KARA = '#8CCB9B', YOL = '#6E60A6', TEPE = '#1C1440';
  var TAU = Math.PI * 2, RAD = Math.PI / 180, G = {}, aci = 90 * RAD, kol = null, sahne = 'uzay', gec = 1, gecH = 1, golge = 0, hedef = null, durak = null, yildiz = [], tamam = 0, bugun = null, r0 = S.rasgele(19);
  for (var i = 0; i < 70; i++) yildiz.push([r0(), r0(), .6 + (i % 5) * .27]);
  var AD = ['yeni ay', 'hilal', 'ilk dördün', 'şişkin ay', 'dolunay', 'şişkin ay', 'son dördün', 'hilal'];
  var norm = function (a) { a %= TAU; return a < 0 ? a + TAU : a; }, fark = function (a, b) { var d = norm(a - b); return d > Math.PI ? d - TAU : d; };

  /* Dünya'dan görünen Ay. a: Ay'ın Güneş'ten açısı (0 yeni ay, 90 ilk dördün, 180 dolunay). Kuzey yarımkürede, büyüyen Ay sağdan aydınlanır. */
  function evre(g, x, y, r, a, leke) {
    a = norm(a); var sag = a <= Math.PI, c = Math.cos(a), i, t, yolu = function () { g.beginPath(); for (i = 0; i <= 40; i++) { t = -Math.PI / 2 + Math.PI * i / 40; g[i ? 'lineTo' : 'moveTo'](x + (sag ? 1 : -1) * Math.cos(t) * r, y + Math.sin(t) * r); } for (i = 40; i >= 0; i--) { t = -Math.PI / 2 + Math.PI * i / 40; g.lineTo(x + (sag ? 1 : -1) * c * Math.cos(t) * r, y + Math.sin(t) * r); } g.closePath(); };
    S.daire(g, x, y, r, KARANLIK); yolu(); g.fillStyle = AYDIN; g.fill();
    if (leke !== false) { g.save(); yolu(); g.clip(); [[-.34, -.34, .27], [.12, -.5, .17], [.36, -.12, .22], [-.12, .1, .16], [-.46, .3, .13], [.22, .46, .14], [.62, .24, .09]].forEach(function (k) { S.daire(g, x + k[0] * r, y + k[1] * r, k[2] * r, LEKE); }); g.restore(); }
    S.daire(g, x, y, r, null, INK, Math.max(2.5, r * .035));
  }
  /* Uzaydan bakış: ışık sağdan gelir, her cismin sağ yarısı aydınlıktır */
  function yariAydin(g, x, y, r) { S.daire(g, x, y, r, KARANLIK); g.beginPath(); g.arc(x, y, r, -Math.PI / 2, Math.PI / 2); g.closePath(); g.fillStyle = AYDIN; g.fill(); S.daire(g, x, y, r, null, INK, Math.max(2.5, r * .1)); }
  function dunya(g, x, y, r) {
    S.daire(g, x, y, r, DENIZ); g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.clip(); g.fillStyle = KARA; [[-.4, -.42, .4, .24, .5], [.42, -.3, .34, .3, -.3], [-.1, .46, .3, .36, .2], [.6, .5, .22, .2, 0]].forEach(function (k) { g.beginPath(); g.ellipse(x + k[0] * r, y + k[1] * r, k[2] * r, k[3] * r, k[4], 0, 7); g.fill(); });
    g.fillStyle = 'rgba(23,15,51,.62)'; g.fillRect(x - r, y - r, r, 2 * r); g.restore(); S.daire(g, x, y, r, null, INK, Math.max(2.5, r * .06));
  }
  function gunes(g, k) {
    var x = S.w + G.gr * .55; g.globalAlpha = k; S.daire(g, x, G.y, G.gr * 1.18, 'rgba(255,210,94,.2)'); S.daire(g, x, G.y, G.gr, SARI);
    var n = 5, a = S.az ? .5 : (S.t * .35) % 1, x1 = S.w - G.gr * .62, x0 = G.x + G.R + G.rm * 2.4; if (x1 - x0 > 26) for (var i = 0; i < n; i++) { var y = G.y + (i - 2) * G.R * .46, L = Math.min(46, x1 - x0); g.globalAlpha = k * .9; S.ok(g, S.ara(x1, x1 - 8, a), y, S.ara(x1, x1 - 8, a) - L, y, SARI, Math.max(3.4, 4 * S.b)); } g.globalAlpha = 1;
  }
  function gok(g) { g.fillStyle = GECE; g.fillRect(0, 0, S.w, S.h); yildiz.forEach(function (z) { var x = z[0] * S.w, y = z[1] * S.h; if (S.dik ? y < S.ust + 6 : (x < S.w * .45 && y < S.h * .5) || y < 66) return; S.daire(g, x, y, z[2], '#9D90D6'); }); }
  function kir(g, k) {                                            // gökten görünen Ay'ın altındaki gece
    var y = S.h - (S.dik ? S.altta + 4 : S.h * .13) + k * S.h * .5, u = S.sinir(S.b, .6, 1.4); g.fillStyle = TEPE; g.beginPath(); g.moveTo(0, S.h * 2); g.lineTo(0, y - 24 * u); g.quadraticCurveTo(S.w * .3, y - 92 * u, S.w * .58, y - 16 * u); g.quadraticCurveTo(S.w * .8, y - 72 * u, S.w, y - 34 * u); g.lineTo(S.w, S.h * 2); g.fill();
    var x = S.w * (S.dik ? .2 : .52), Y = y - 32 * u; g.beginPath(); g.moveTo(x - 34 * u, Y + 24 * u); g.lineTo(x - 34 * u, Y - 22 * u); g.lineTo(x, Y - 54 * u); g.lineTo(x + 34 * u, Y - 22 * u); g.lineTo(x + 34 * u, Y + 24 * u); g.fill(); g.fillStyle = SARI; g.fillRect(x - 11 * u, Y - 20 * u, 22 * u, 22 * u);
  }

  function ciz(g, dt) {
    gec += (gecH - gec) * Math.min(1, dt * 2.3); if (Math.abs(gecH - gec) < .002) gec = gecH; if (G.bak) G.bak(dt);
    gok(g); if (sahne === 'aydan') { aydan(g); return; } if (sahne === 'bugun') { evre(g, G.bx, G.by, G.br, bugun.a); S.yaz(g, bugun.ad, G.bx, G.by + G.br + 30 * Math.max(.9, S.b), Math.max(19, 27 * S.b), 'center', AK); return; }
    var k = S.yumusak(gec), ax = G.x + G.R * Math.cos(aci), ay = G.y - G.R * Math.sin(aci);
    if (k > .02) {
      gunes(g, k); g.globalAlpha = k;
      if (golge > .01) { g.globalAlpha = k * golge; g.beginPath(); g.moveTo(G.x, G.y - G.rd); g.lineTo(G.x - G.R * 1.36, G.y - G.rd * .55); g.lineTo(G.x - G.R * 1.36, G.y + G.rd * .55); g.lineTo(G.x, G.y + G.rd); g.closePath(); var gg = g.createLinearGradient(G.x, 0, G.x - G.R * 1.36, 0); gg.addColorStop(0, INK); gg.addColorStop(.45, INK); gg.addColorStop(1, 'rgba(23,15,51,0)'); g.fillStyle = gg; g.fill(); S.yaz(g, 'Dünya’nın gölgesi', G.x - G.R * .78, G.y + G.rd * .8 + 22 * Math.max(.9, S.b), Math.max(15, 18 * S.b), 'center', AK); g.globalAlpha = k; }
      S.daire(g, G.x, G.y, G.R, null, YOL, Math.max(2.5, 3 * S.b));
      if (durak) durak.forEach(function (d, i) { var a = i * TAU / 8, x = G.x + G.R * Math.cos(a), y = G.y - G.R * Math.sin(a); if (d) evre(g, G.x + (G.R + G.rm * 2.15) * Math.cos(a), G.y - (G.R + G.rm * 2.15) * Math.sin(a), G.rm * .82, a, false); else S.daire(g, x, y, i % 2 ? 4 : 9, i % 2 ? YOL : GECE, i % 2 ? null : AK, 3.4); });
      dunya(g, G.x, G.y, G.rd);
      if (sahne === 'uzay' && gec > .96) { var dx = -Math.sin(aci) * G.rm, dy = -Math.cos(aci) * G.rm, ex = G.x + Math.cos(aci) * G.rd, ey = G.y - Math.sin(aci) * G.rd; g.strokeStyle = AK; g.globalAlpha = .7; g.lineWidth = 2.6; g.lineCap = 'round'; g.setLineDash([2, 9]); [-1, 1].forEach(function (s) { g.beginPath(); g.moveTo(ex, ey); g.lineTo(ax + s * dx, ay + s * dy); g.stroke(); }); g.setLineDash([]); g.globalAlpha = 1; }
      g.globalAlpha = 1;
    }
    if (gec < .99) {                                              // gökteki yarım Ay, uzaydan görünen Ay'a dönüşür: ilk dördünde ikisi aynıdır
      kir(g, k); evre(g, S.ara(G.bx, ax, k), S.ara(G.by, ay, k), S.ara(G.br, G.rm, k), 90 * RAD, k < .7);
    } else { yariAydin(g, ax, ay, G.rm); if (kol && kol.acik) S.daire(g, ax, ay, G.rm + 9, null, TUT, 5.5); }
    if (G.goruntu) {
      var b = Math.max(17, 20 * S.b); evre(g, G.vx, G.vy, G.rv, aci);
      if (hedef !== null) { evre(g, G.hx, G.vy, G.rv, hedef); g.setLineDash([2, 10]); S.daire(g, G.hx, G.vy, G.rv + 9, null, AK, 3.4); g.setLineDash([]); S.yaz(g, 'yakala', G.hx, G.ey, b, 'center', AK); }
      var yan = (S.dik || S.kisa) && hedef === null, X = yan ? G.vx + G.rv + 14 : G.vx, Y = yan ? G.vy : G.ey, hiza = yan ? 'left' : 'center';
      if (S.kisa && yan && !durak) { S.yaz(g, 'Dünya’dan', X, Y - b * .62, b, hiza, AK); S.yaz(g, 'görünen', X, Y + b * .62, b, hiza, AK); }
      else S.yaz(g, durak ? AD[Math.round(norm(aci) / (TAU / 8)) % 8] : hedef !== null ? 'gördüğün' : 'Dünya’dan görünen', X, Y, durak ? b * 1.25 : b, hiza, AK);
    }
  }
  function aydan(g) {                                             // son soru: Ay'ın yüzeyinden
    var y = S.h - S.altta - (S.dik ? 40 : 54), x = S.w * (S.dik ? .5 : .72), r = G.br * .78; S.daire(g, x, G.by, r, '#3C3170', AK, 4); g.setLineDash([2, 11]); S.daire(g, x, G.by, r + 12, null, AK, 3); g.setLineDash([]); S.yaz(g, '?', x, G.by + r * .06, r * 1.1, 'center', AK);
    g.fillStyle = '#C9C2DC'; g.beginPath(); g.moveTo(0, S.h); g.lineTo(0, y + 30); g.quadraticCurveTo(S.w * .5, y - 40, S.w, y + 16); g.lineTo(S.w, S.h); g.fill(); [[.1, .42, 44], [.36, .7, 30], [.9, .4, 54], [.62, .8, 36]].forEach(function (k) { g.beginPath(); g.ellipse(S.w * k[0], y + (S.h - y) * k[1], k[2] * S.b, k[2] * .27 * S.b, 0, 0, 7); g.fillStyle = '#A79FC2'; g.fill(); });
    // astronot
    var u = S.sinir(S.b * 1.05, .62, 1.5), X = S.w * (S.dik ? .2 : .52), Y = y + 6 * u; g.save(); g.translate(X, Y); g.scale(u, u); g.strokeStyle = INK; g.lineWidth = 5; g.lineJoin = g.lineCap = 'round'; g.fillStyle = AK;
    g.beginPath(); g.rect(-34, -86, 20, 46); g.fill(); g.stroke(); g.beginPath(); g.rect(-20, -34, 17, 38); g.rect(5, -34, 17, 38); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-22, -88); g.lineTo(24, -88); g.lineTo(27, -30); g.lineTo(-24, -30); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(22, -80); g.lineTo(52, -104); g.stroke(); g.lineWidth = 13; g.stroke(); g.strokeStyle = AK; g.lineWidth = 7; g.stroke(); g.strokeStyle = INK; g.lineWidth = 5; S.daire(g, 1, -112, 27, AK, INK, 5); g.beginPath(); g.ellipse(9, -114, 16, 14, 0, 0, 7); g.fillStyle = '#3E8FD0'; g.fill(); g.stroke(); g.restore();
  }

  function yerles() {
    G.br = S.dik ? Math.min(S.w * .24, (S.h - S.ust - S.altta) * .3) : Math.min(S.h * .25, S.w * .15); G.bx = S.w * (S.dik ? .54 : .74); G.by = S.dik ? S.ust + G.br + 16 : S.h * .4;
    if (S.dik) { var ust = S.ust, alt = S.h - S.altta - 6; G.rv = S.sinir((alt - ust) * .115, 34, 60); G.vy = ust + G.rv; G.rm = S.sinir(S.w * .052, 16, 30); var y0 = G.vy + G.rv + (hedef !== null ? 34 : 12), pay = durak ? 3.2 : 1.6; G.R = Math.min(S.w * .5 - G.rm * pay - 26, (alt - y0) / 2 - G.rm * pay); G.x = S.w * .46; G.y = (y0 + alt) / 2; G.vx = hedef !== null ? S.w * .68 : S.w * .5 - G.rv * 1.5; G.hx = S.w * .32; G.ey = G.vy + G.rv + 22; G.gr = S.w * .13; }
    else if (S.kisa) { G.rm = S.sinir(24 * S.b, 16, 30); G.R = Math.min(S.h * .5 - G.rm * (durak ? 3.3 : 1.9) - 14, S.w * .155); G.x = S.w * .705; G.y = S.h * .5; G.rv = S.h * (hedef !== null ? .1 : .128); G.vy = S.h - (hedef !== null ? 56 : 40) - G.rv; G.hx = S.sol + 118 + G.rv; G.vx = hedef !== null ? G.hx + G.rv * 2 + 34 : S.sol + 116 + G.rv; G.ey = G.vy + G.rv + 24; G.gr = S.w * .07; }
    else { G.rm = S.sinir(24 * S.b, 17, 38); G.R = Math.min(S.h * .5 - G.rm * (durak ? 3.3 : 1.9) - 14, S.w * .19); G.x = S.w * .675; G.y = S.h * .5; G.rv = Math.min(S.h * (hedef !== null ? .125 : .165), S.w * .1); G.vy = S.h - S.altta - G.rv - 46 * Math.max(.9, S.b); G.vx = hedef !== null ? S.sol + G.rv * 3.7 + 9 : S.sol + Math.max(G.rv, 92 * S.b); G.hx = S.sol + G.rv + 12; G.ey = G.vy + G.rv + 27 * Math.max(.9, S.b); G.gr = S.w * .07; }
    G.rd = G.rm * 1.75; if (kol) kol.duzelt();
  }
  function tutamak(is) {
    kol = S.tut({ ad: 'Ay', cap: 96, cek: function (x, y) { koy(Math.atan2(G.y - y, x - G.x)); }, tus: function (dx, dy) { koy(aci + (dx - dy) * -8 * RAD); } });
    kol.duzelt = function () { kol.yer(G.x + G.R * Math.cos(aci), G.y - G.R * Math.sin(aci)); }; kol.duzelt();
    function koy(a) { var f = fark(a, aci); aci = norm(a); kol.duzelt(); is(f); }
    G.koy = koy;
  }
  function sifirla(s) { sahne = s || 'uzay'; kol = null; hedef = null; durak = null; G.goruntu = false; G.bak = null; gec = gecH = 1; golge = 0; bugun = null; }

  /* Bu geceki Ay: Güneş'ten açısı, başlıca düzeltmeleriyle (Meeus, Astronomical Algorithms, 48. bölüm) */
  function gercekAci(ms) {
    var T = (ms / 86400000 + 2440587.5 - 2451545) / 36525, s = function (d) { return Math.sin(d * RAD); }, D = 297.8501921 + 445267.1114034 * T, M = 357.5291092 + 35999.0502909 * T, m = 134.9633964 + 477198.8675055 * T;
    return norm((D + 6.289 * s(m) - 2.1 * s(M) + 1.274 * s(2 * D - m) + .658 * s(2 * D) + .214 * s(2 * m) + .11 * s(D)) * RAD);
  }

  var adimlar = [
    /* 1. Gökteki yarım Ay, sonra yukarıdan bakış */
    { iki: true, gir: function () {
        sifirla(); aci = 90 * RAD; gec = gecH = 0; var self = this; yerles();
        S.de('Ay bazen yarım görünür. Öteki yarısı neden karanlık?');
        S.secenek(['Dünya gölge yapıyor', 'Güneş orayı aydınlatmıyor'], sec);
        function sec(i) {
          self.ileri = null; S.dugmeSayisi(1); S.de('Uzaya çıkıp yukarıdan bakalım.'); S.sonra(500, function () { gecH = 1; });
          S.sonra(2600, function () { G.bak = function (dt) { golge += (1 - golge) * Math.min(1, dt * 3); }; S.de(i ? 'Bildin. Karanlık yarısı Güneş’e bakmıyor.' : 'Gölge öteki yana düşüyor, Ay’a değmiyor.', i ? 'Dünya’nın gölgesi de öteki yana düşüyor.' : 'Ay’ın karanlık yarısı Güneş’e bakmıyor, hepsi bu.'); S.sonra(900, function () { S.devam(); }); });
        }
        this.ileri = function () { sec(1); };
      } },
    /* 2. Ay'ı gezdir */
    { gir: function () {
        sifirla(); G.goruntu = true; yerles(); var yol = 0, self = this, bitti = false;
        S.de('Ay’ı Dünya’nın çevresinde bir tur gezdir.', (S.dik ? 'Üstteki' : 'Soldaki') + ' büyük Ay, o sırada gökte gördüğün Ay.');
        tutamak(function (f) { yol += Math.abs(f); if (yol > 1.75 * Math.PI) tam(); });
        function tam() { if (bitti) return; bitti = true; self.ileri = null; S.de('Ay’ın yarısı her zaman aydınlık.', 'Değişen, o aydınlık yarının ne kadarını gördüğümüz.'); S.devam(); }
        this.ileri = function () { if (!bitti) S.yuru(aci, aci + TAU, 3000, G.koy); return true; };
      } },
    /* 3. Görev: görüntüyü yakala */
    { gir: function () {
        sifirla(); G.goruntu = true; var H = [45, 180, 230], n = 0, dur = 0, self = this; hedef = H[0] * RAD; if (Math.abs(fark(aci, hedef)) < 30 * RAD) aci = 300 * RAD; yerles();
        S.de('Gökte bu görüntüyü yakala.', 'Ay’ı öyle bir yere götür ki iki resim aynı olsun.'); tutamak(function () {});
        G.bak = function (dt) {
          if (hedef === null || n > 2) return; dur = Math.abs(fark(aci, hedef)) < 7.5 * RAD ? dur + dt : 0; if (dur < .55) return; dur = 0; n++;
          if (n === 3) { G.bak = null; self.ileri = null; S.de('Üçünü de yakaladın.', 'Dolunayda Ay, Güneş’in tam karşı yanındaydı.'); S.devam(); return; }
          S.de(n === 1 ? 'Yakaladın. Şimdi bunu yakala.' : 'Bir tane daha. Aydınlık yan bu kez solda.', n === 1 ? 'İpucu: Bütün aydınlık yarıyı görmen gerekiyor.' : ''); S.sonra(350, function () { hedef = H[n] * RAD; });
        };
        this.ileri = function () { if (n < 3) S.yuru(aci, aci + fark(H[n] * RAD, aci), 1100, G.koy); return true; };
      } },
    /* 4. Adını koy */
    { gir: function () {
        sifirla(); G.goruntu = true; durak = [0, 0, 0, 0, 0, 0, 0, 0]; aci = 22 * RAD; yerles(); var self = this, bitti = false;
        S.de('Ay’ı gezdir, her durakta adını oku.', 'Dört yuvarlak durağın hepsine uğra.');
        tutamak(function () { var i = Math.round(norm(aci) / (TAU / 8)) % 8; if (Math.abs(fark(aci, i * TAU / 8)) < 9 * RAD) durak[i] = 1; if (durak[0] && durak[2] && durak[4] && durak[6]) tam(); });
        function tam() { if (bitti) return; bitti = true; self.ileri = null; S.de('Ay’ın değişen bu görünümlerine evre denir.', 'Aynı evre yaklaşık 29 buçuk günde bir geri gelir.'); S.devam(); }
        this.ileri = function () { if (!bitti) S.yuru(aci, aci + TAU, 4000, G.koy); return true; };
      } },
    /* 5. Son soru */
    { son: true, gir: function () {
        sifirla('aydan'); S.yaziRengi(AK, INK); S.de('Ay’da dursan gökte Dünya’yı hep yuvarlak mı görürdün?', 'Yanındakiyle konuş. İpucu: Dünya’nın da yalnız yarısı aydınlık.');
        S.bitir({ devam: [{ ad: 'Bu gece Ay nasıl?', is: function (b) {
          var t = new Date(); t.setHours(21, 0, 0, 0); var a = gercekAci(t.getTime()), k = (1 - Math.cos(a)) / 2, ad = k < .02 ? 'yeni ay' : k > .98 ? 'dolunay' : Math.abs(a - Math.PI / 2) < 7 * RAD ? 'ilk dördün' : Math.abs(a - 1.5 * Math.PI) < 7 * RAD ? 'son dördün' : k < .5 ? 'hilal' : 'şişkin ay';
          bugun = { a: a, ad: ad }; sahne = 'bugun'; S.yaziRengi(AK, AK); b.hidden = true;
          S.de(k < .02 ? 'Bu gece Ay’ı göremeyeceksin: yeni ay.' : 'Bu gece Ay aşağı yukarı böyle.', k < .02 ? 'Birkaç akşam sonra ince bir hilal olarak dönecek.' : a < 168 * RAD ? 'Hava açıksa akşam çık, gökte ara.' : a < 200 * RAD ? 'Güneş batarken doğar, hava açıksa bütün gece görürsün.' : 'Gece geç doğar. Hava açıksa sabaha doğru ara.');
        } }] });
      }, cik: function () { S.yaziRengi(AK, AK); } }
  ];
  S.kur({ sutun: true, kagit: GECE, yazi: AK, altyazi: AK, odak: SARI, yerles: yerles, ciz: ciz, adimlar: adimlar });
  window.__D = { G: G, aci: function () { return aci / RAD; }, gercekAci: gercekAci };
})();

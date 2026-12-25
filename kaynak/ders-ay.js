// başlık: Ay neden Dünya’ya düşmüyor?
(function () {
  'use strict';
  var GECE = '#17224F', INK = '#0E1638', TUT = '#FF7033', BEYAZ = '#F4F7FF', DENIZ = '#3E8FD0', KARA = '#8CCB9B', SARI = '#FFD25E', SOLUK = '#6E7FB8';
  // Birimler: Dünya yarıçapı = 1, kütle çekimi sabiti = 1.
  var RT = 1.2, VC = Math.sqrt(1 / RT);           // RT: dağın tepesi, VC: orada çember yörünge sürati
  var G = {}, top = null, eski = [], kol = null, yildiz = [], teget = false, yakin = 1;
  for (var i = 0, s = 7; i < 60; i++) { s = (s * 16807) % 2147483647; var a = s / 2147483647; s = (s * 16807) % 2147483647; yildiz.push([a, s / 2147483647, .6 + (i % 5) * .28]); }

  function px(x) { return G.x + x * G.r * yakin; }
  function py(y) { return G.y - y * G.r * yakin; }

  function yeniTop(v) { return { x: 0, y: RT, vx: v, vy: 0, iz: [[0, RT]], tur: 0, aci: Math.PI / 2, bitti: null, v0: v, sure: 0 }; }
  function ivme(x, y) { var r = Math.sqrt(x * x + y * y), k = -1 / (r * r * r); return [k * x, k * y]; }
  function ilerle(t, dt) {
    var n = Math.max(1, Math.ceil(dt / .004)), h = dt / n;
    for (var i = 0; i < n && !t.bitti; i++) {
      var a = ivme(t.x, t.y); t.vx += a[0] * h / 2; t.vy += a[1] * h / 2; t.x += t.vx * h; t.y += t.vy * h; a = ivme(t.x, t.y); t.vx += a[0] * h / 2; t.vy += a[1] * h / 2;
      var r = Math.sqrt(t.x * t.x + t.y * t.y), ac = Math.atan2(t.y, t.x), d = ac - t.aci; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; t.aci = ac; t.tur -= d; t.sure += h;
      if (r <= 1.012) { t.x *= 1.012 / r; t.y *= 1.012 / r; t.bitti = 'yer'; }
      else if (t.tur >= 2 * Math.PI && !t.tam) { t.tam = true; }
      else if (r > 6.4) t.bitti = 'uzak';
    }
    var z = t.iz[t.iz.length - 1], dx = t.x - z[0], dy = t.y - z[1];
    if (dx * dx + dy * dy > .0009 && t.tur < 2.02 * Math.PI) t.iz.push([t.x, t.y]);
  }

  function yol(g, iz, renk, kalin, kesik) {
    g.beginPath(); for (var i = 0; i < iz.length; i++) { var X = px(iz[i][0]), Y = py(iz[i][1]); if (i) g.lineTo(X, Y); else g.moveTo(X, Y); }
    g.strokeStyle = renk; g.lineWidth = kalin; g.lineJoin = 'round'; g.lineCap = 'round'; if (kesik) g.setLineDash(kesik); g.stroke(); g.setLineDash([]);
  }
  function dunya(g) {
    var x = G.x, y = G.y, r = G.r * yakin;
    S.daire(g, x, y, r * 1.045, 'rgba(140,190,255,.16)');
    S.daire(g, x, y, r, DENIZ);
    g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.clip(); g.translate(x, y); g.rotate(-.12);
    g.fillStyle = KARA;
    var leke = function (cx, cy, rx, ry, d) { g.beginPath(); g.ellipse(cx * r, cy * r, rx * r, ry * r, d, 0, 7); g.fill(); };
    leke(-.42, -.38, .36, .22, .5); leke(-.2, -.12, .2, .15, -.3); leke(-.3, .42, .2, .36, .25); leke(.46, -.5, .36, .2, -.35); leke(.55, .05, .26, .36, .3); leke(.36, .66, .2, .12, 0); leke(0, -.98, .5, .13, 0);
    g.restore();
    if (G.kim !== 'top') return;
    // dağ: fırlatma yeri
    var m = .13 * r; g.beginPath(); g.moveTo(x - m * 1.25, y - r * .985); g.lineTo(x - m * .26, y - r * (RT - .035)); g.lineTo(x + m * .26, y - r * (RT - .035)); g.lineTo(x + m * 1.25, y - r * .985); g.closePath(); g.fillStyle = BEYAZ; g.fill();
  }
  function oklu(g, x1, y1, x2, y2, renk, kalin) {
    var a = Math.atan2(y2 - y1, x2 - x1), u = kalin * 2.6; g.strokeStyle = g.fillStyle = renk; g.lineWidth = kalin; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2 - Math.cos(a) * u * .8, y2 - Math.sin(a) * u * .8); g.stroke();
    g.beginPath(); g.moveTo(x2, y2); g.lineTo(x2 - Math.cos(a - .5) * u * 1.25, y2 - Math.sin(a - .5) * u * 1.25); g.lineTo(x2 - Math.cos(a + .5) * u * 1.25, y2 - Math.sin(a + .5) * u * 1.25); g.closePath(); g.fill();
  }

  function istasyon(g, x, y, a, r) {
    g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#7FB2F0'; g.strokeStyle = INK; g.lineWidth = 2.5; g.lineJoin = 'round';
    [-1, 1].forEach(function (y) { [-.55, .55].forEach(function (k) { g.beginPath(); g.rect(k * r * 1.5 - r * .5, y > 0 ? r * .42 : -r * 1.92, r, r * 1.5); g.fill(); g.stroke(); }); });
    g.fillStyle = BEYAZ; g.beginPath(); g.rect(-r * 1.7, -r * .34, r * 3.4, r * .68); g.fill(); g.stroke(); g.restore();
  }
  function ciz(g, dt) {
    if (top && !top.bitti && !(kol && kol.tutuldu)) {
      var rr0 = Math.sqrt(top.x * top.x + top.y * top.y);
      ilerle(top, dt * G.hiz * (G.sabit ? 1 : S.sinir(rr0 / RT, 1, 2.4)));
      if (top.bitti && G.olunca) G.olunca(top.bitti); else if (top.tam && G.tamTur) { var f = G.tamTur; G.tamTur = null; f(); }
    }
    if (kol && kol.tip === 'gez' && !kol.tutuldu) kol.yer(px(top.x), py(top.y));
    // Top uzaklaşırsa kamera geri çekilir
    var r1 = top ? Math.sqrt(top.x * top.x + top.y * top.y) : 0, hedef = G.sabit || S.sinir(G.gorunen / Math.max(r1, .1), .27, 1);
    if (Math.abs(yakin - hedef) > .0005) { yakin += (hedef - yakin) * Math.min(1, dt * 2.2); if (kol && kol.duzelt) kol.duzelt(); }

    g.fillStyle = GECE; g.fillRect(0, 0, S.w, S.h);
    yildiz.forEach(function (z) {                       // yazının arkasına yıldız koyma: harflerin noktası gibi okunuyor
      var x = z[0] * S.w, y = z[1] * S.h; if (S.dik ? y < S.ust + 10 : (x < S.w * .46 && y < S.h * .62) || y < 70) return;
      S.daire(g, x, y, z[2], '#8493C9');
    });
    eski.forEach(function (t) { yol(g, t.iz, SOLUK, 2.5); if (t.bitti === 'yer') S.daire(g, px(t.x), py(t.y), 5.5, GECE, SOLUK, 3); });
    if (top) { g.globalAlpha = G.sabit ? S.sinir(1 - Math.abs(yakin - G.sabit) * 6, 0, 1) : 1; yol(g, top.iz, SARI, 4); g.globalAlpha = 1; }
    dunya(g);

    if (teget && top) {
      // Çekim olmasa gideceği düz yol ile gerçek yol arasındaki fark: düşme
      var s = Math.sqrt(top.vx * top.vx + top.vy * top.vy), L = .95, ax = top.x + top.vx / s * L, ay = top.y + top.vy / s * L;
      yol(g, [[top.x, top.y], [ax, ay]], BEYAZ, 4, [2, 11]);
      var q = { x: top.x, y: top.y, vx: top.vx, vy: top.vy }, k = 0;
      while (k < L / s) { var a = ivme(q.x, q.y); q.vx += a[0] * .01; q.vy += a[1] * .01; q.x += q.vx * .01; q.y += q.vy * .01; k += .01; }
      oklu(g, px(ax), py(ay), px(q.x), py(q.y), SARI, 6);
      var boy = Math.max(15, 19 * S.b), ux = px(ax) - G.x, uy = py(ay) - G.y, uu = Math.sqrt(ux * ux + uy * uy), ex = px(ax) + ux / uu * boy * 1.1, ey = py(ay) + uy / uu * boy * 1.2;
      g.font = '400 ' + boy + 'px Lexend, sans-serif'; var gen = g.measureText('düz gitseydi').width;
      S.yaz(g, 'düz gitseydi', S.sinir(ex + (ux > 0 ? gen / 2 : -gen / 2), gen / 2 + 8, S.w - gen / 2 - 8), S.sinir(ey, 20, S.h - 20), boy, 'center', BEYAZ);
    }
    var b = top || { x: 0, y: RT }, rr = G.topR;
    if (kol && kol.acik && kol.tip !== 'gez') {
      var X = px(0), Y = py(RT), r = 23 * Math.max(.8, S.b);
      oklu(g, X + rr + 7, Y, kol.x - r - 5, Y, BEYAZ, 5);
      S.daire(g, kol.x, Y, r, TUT); g.strokeStyle = INK; g.lineWidth = 4; g.lineCap = g.lineJoin = 'round'; g.beginPath();
      g.moveTo(kol.x - r * .2, Y - r * .32); g.lineTo(kol.x - r * .52, Y); g.lineTo(kol.x - r * .2, Y + r * .32); g.moveTo(kol.x + r * .2, Y - r * .32); g.lineTo(kol.x + r * .52, Y); g.lineTo(kol.x + r * .2, Y + r * .32); g.stroke();
    }
    if (G.kim === 'ay') {
      S.daire(g, px(b.x), py(b.y), rr * 1.6, '#E9ECF4'); S.daire(g, px(b.x) - rr * .5, py(b.y) - rr * .35, rr * .36, '#C6CDDF'); S.daire(g, px(b.x) + rr * .55, py(b.y) + rr * .4, rr * .28, '#C6CDDF'); S.daire(g, px(b.x) + rr * .15, py(b.y) - rr * .85, rr * .2, '#C6CDDF');
    } else if (G.kim === 'istasyon') istasyon(g, px(b.x), py(b.y), -Math.atan2(b.y, b.x) + Math.PI / 2, rr);
    else { S.daire(g, px(b.x), py(b.y), rr, BEYAZ, INK, 3); if (kol && kol.tip === 'gez') S.daire(g, px(b.x), py(b.y), rr + 9, null, TUT, 5.5); }
  }

  function yerles() {
    var ust = S.dik ? S.ust : 40, alt = S.h - (S.dik ? S.altta + 20 : 40);
    // Geniş ekranda yazı solda, Dünya sağda; telefonda yazı üstte
    G.r = S.dik ? Math.min(S.w * .235, (alt - ust) * .24) : Math.min(S.h * .295, S.w * .185);
    G.x = S.dik ? S.w * .5 : S.w * .68; G.y = S.dik ? S.ara(ust, alt, .54) : S.h * .5;
    G.gorunen = S.dik ? 1.95 : 1.6;                     // yakınlaşma 1 iken görünen yarıçap
    G.topR = S.sinir(13 * S.b, 9, 19); G.hiz = G.hiz || HIZ;
    if (kol && kol.duzelt) kol.duzelt();
  }
  var HIZ = 1.2;
  function uzunluk() { return S.dik ? S.w * .36 : Math.min(G.r * 1.45, S.w * .25); }          // okun en uzun hâli
  function sur(k) { return S.ara(.30, 1.42, k) * VC; }                   // ok boyundan sürate

  function firlatma(o) {
    var k = o.k;
    kol = S.tut({ ad: 'Fırlatma sürati', cap: 84, cek: function (x) { ayar((x - px(0) - 30) / uzunluk()); }, tus: function (dx, dy) { ayar(k + (dx - dy) * .025); } });
    kol.duzelt = function () { kol.yer(px(0) + 30 + k * uzunluk(), py(RT)); };
    function ayar(n) { k = S.sinir(n, .16, 1); kol.duzelt(); S.dugme('Fırlat', at); }
    function at() {
      S.dugme(null); kol.goster(false); top = yeniTop(sur(k));
      G.olunca = function (n) { S.sonra(500, function () { eski.push(top); if (eski.length > 5) eski.shift(); top = null; kol.goster(true); o.sonuc(n, eski[eski.length - 1]); }); };
      G.tamTur = o.tam;
    }
    kol.duzelt(); return function (n) { S.yuru(k, n, 800, ayar, at); };
  }
  function sifirla() { top = null; eski = []; kol = null; teget = false; G.kim = 'top'; G.olunca = G.tamTur = null; G.sabit = 0; G.hiz = HIZ; }
  function cember(r) {                                   // r yarıçaplı çember yörüngede hazır dönen nesne
    top = yeniTop(Math.sqrt(1 / r)); top.y = r; top.tam = true; top.tur = 7; top.iz = [];
    for (var i = 0; i <= 240; i++) { var a = Math.PI / 2 - i / 240 * 2 * Math.PI; top.iz.push([r * Math.cos(a), r * Math.sin(a)]); }
  }
  function oldu() { S.de('Oldu. Artık yere değmeden dönüyor.'); S.dugme('Devam', function () { S.git(2); }); }

  var adimlar = [
    /* 1. Fırlat ve gör */
    { gir: function () {
        sifirla(); var n = 0, uzak = 0;
        S.de('Yüksek bir dağdan ileri doğru top fırlat.', 'Oku uzatırsan top daha hızlı gider.');
        var firlat = firlatma({ k: .26, tam: oldu, sonuc: function (son, t) {
          n++; uzak = Math.max(uzak, t.tur);
          if (son === 'uzak') S.de('Çok hızlıydı, uzaya kaçtı.', 'Oku biraz kısalt.');
          else if (n > 1 && uzak > .85) { S.de('Top düşerken yer de altından kıvrılıyor.', 'O yüzden yere varması uzun sürüyor.'); S.devam(); }
          else if (n === 1) S.de('Yere düştü. Daha hızlı fırlatırsan nereye düşer?', 'Oku biraz daha uzat.');
          else S.de('Daha hızlı olunca daha uzağa düştü.', 'Oku biraz daha uzat.');
        } });
        this.ileri = function () { if (!top) firlat(n ? .54 : .42); return true; };
      } },
    /* 2. Görev: bir tur */
    { gir: function () {
        var once = eski.slice(-2); sifirla(); eski = once;
        S.de('Topa Dünya’nın çevresinde bir tur attırabilir misin?', 'Hiçbir yere çarpmadan geri gelsin.');
        var firlat = firlatma({ k: .4, tam: oldu, sonuc: function (son, t) {
          if (son === 'uzak') S.de('Kaçtı. Dünya onu geri çekemedi.', 'Oku biraz kısalt.');
          else S.de(t.tur > 2.2 ? 'Çok az kaldı.' : 'Yine yere çarptı.', 'Oku biraz daha uzat.');
        } });
        this.ileri = function () { if (!top) firlat(.625); return true; };
      } },
    /* 3. Neden? Düşüyor ama ıskalıyor */
    { iki: true, gir: function () {
        var t = top && top.tam ? top : null; sifirla(); if (t) { top = t; } else cember(RT); G.hiz = .62; var self = this;
        S.de('Top şu an düşüyor mu?');
        S.secenek(['Hayır, sadece dönüyor', 'Evet, hâlâ düşüyor'], cevap);
        function cevap(i) {
          self.ileri = null; S.secenek(null); teget = true; cember(RT); G.hiz = .5;
          S.de(i === 1 ? 'Evet. Her an düz yolundan Dünya’ya doğru düşüyor.' : 'Aslında düşüyor: her an düz yolundan Dünya’ya doğru.', 'Topu tutup gezdir. Sarı ok nereye bakıyor?');
          kol = S.tut({ ad: 'Yörüngedeki top', cap: 88, cek: function (x, y) { koy(Math.atan2(G.y - y, x - G.x)); }, tus: function (dx, dy) { koy(top.aci - (dx - dy) * .12); } }); kol.tip = 'gez';
          var son = Math.PI / 2, yol_ = 0;
          function koy(a) { var f = a - son; if (f > Math.PI) f -= 2 * Math.PI; if (f < -Math.PI) f += 2 * Math.PI; yol_ += Math.abs(f); son = a; var v = VC; top.x = RT * Math.cos(a); top.y = RT * Math.sin(a); top.vx = v * Math.sin(a); top.vy = -v * Math.cos(a); top.aci = a; kol.yer(px(top.x), py(top.y)); if (yol_ > 2.2) bak(); }
          var baktim = false; function bak() { if (baktim) return; baktim = true; S.de('Ok hep Dünya’yı gösteriyor: Top düşüyor ama ıskalıyor.'); S.devam(); }
          S.sonra(7000, bak); self.ileri = function () { if (!baktim) S.yuru(son, son - 2.6, 2800, koy); return true; };
        }
        this.ileri = function () { cevap(0); };
      } },
    /* 4. Ay da öyle */
    { gir: function () {
        sifirla(); cember(3.1); G.kim = 'ay'; G.sabit = .47; G.hiz = 2.3;
        S.de('Ay da bunu yapıyor: Hep düşüyor, hep ıskalıyor.', 'Buna yörüngede olmak denir. Gerçek Ay çok daha uzakta: Araya 30 Dünya sığar.');
        S.sonra(1800, function () { S.devam(); });
      } },
    /* 5. Son soru */
    { son: true, gir: function () {
        sifirla(); cember(RT); G.kim = 'istasyon'; G.hiz = .8;
        S.de('Uzay istasyonundaki astronotlar neden havada süzülüyor?', 'Yanındakiyle konuş. İpucu: İstasyon da o top gibi düşüyor.');
        S.bitir({ devam: [{ ad: 'Kendi yörüngeni kur', baslik: 'PhET: Yerçekimi ve Yörüngeler', phet: 'https://phet.colorado.edu/sims/html/gravity-and-orbits/latest/gravity-and-orbits_tr.html' }] });
      } }
  ];
  S.kur({ sutun: true, kagit: GECE, yazi: '#F4F7FF', altyazi: '#F4F7FF', odak: '#FFD25E', yerles: yerles, ciz: ciz, adimlar: adimlar });
  window.__D = { G: G, al: function () { return top; } };
})();

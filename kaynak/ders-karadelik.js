// başlık: Kara delikten ışık neden kaçamaz?
// paket: ileri
(function () {
  'use strict';
  var KAGIT = '#2A1B3D', INK = '#0D0716', TUT = '#FF7033', AK = '#F8F3FC', ISIK = '#FFE07A', SOLUK = '#8E78AE', RAY = '#5A4577', HALKA = '#F2A93B', DENIZ = '#3E8FD0', KARA = '#8CCB9B';
  var G = {}, sahne = 'isik', atis = [], kol = null, hazir = false, tahmin = null, hepsi = null, yildiz = [], gok = [], r0 = S.rasgele(41), dl = { x: 0, y: 0 }, cevir = 0, cevirH = 0, donme = 0;
  var XB = -15;                                                   // fenerin yeri (birim: M, olay ufku 2M)
  for (var i = 0; i < 90; i++) yildiz.push([r0(), r0(), .7 + (i % 5) * .3]);

  /* Işığın yolu: Schwarzschild uzayında ışık. u'' + u = 3Mu² denklemi, düz gelen ışık için aynı yolu veren çekim biçiminde çözülür. */
  function yolBul(b) {
    var x = XB, y = b, vx = 1, vy = 0, h2 = b * b, K = 3 * h2, n = [[x, y]], j = 0, tur = 0, a0 = Math.atan2(y, x), son = 'kacti';
    var iv = function (x, y) { var r2 = x * x + y * y, k = -K / (r2 * r2 * Math.sqrt(r2)); return [k * x, k * y]; };
    for (var i = 0; i < 40000; i++) {
      var r = Math.sqrt(x * x + y * y), h = Math.min(.06, r * .008), k1 = iv(x, y), k2 = iv(x + vx * h / 2, y + vy * h / 2), v2x = vx + k1[0] * h / 2, v2y = vy + k1[1] * h / 2, k3 = iv(x + v2x * h / 2, y + v2y * h / 2), v3x = vx + k2[0] * h / 2, v3y = vy + k2[1] * h / 2, k4 = iv(x + v3x * h, y + v3y * h), v4x = vx + k3[0] * h, v4y = vy + k3[1] * h;
      x += h / 6 * (vx + 2 * v2x + 2 * v3x + v4x); y += h / 6 * (vy + 2 * v2y + 2 * v3y + v4y); vx += h / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]); vy += h / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
      var a = Math.atan2(y, x), d = a - a0; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; tur += d; a0 = a; r = Math.sqrt(x * x + y * y);
      if (++j % 4 === 0) n.push([x, y]); if (r < 2) { son = 'yutuldu'; break; } if (r > 34 && i > 200) break;
    }
    var L = 0, u = [0]; for (i = 1; i < n.length; i++) { L += Math.hypot(n[i][0] - n[i - 1][0], n[i][1] - n[i - 1][1]); u.push(L); }
    return { n: n, u: u, L: L, s: 0, son: son, b: b, vx: vx, vy: vy, sapma: son === 'kacti' ? Math.abs(tur) - Math.PI + 2 * Math.asin(Math.min(1, Math.abs(b) / 34)) * .5 : 9 };
  }
  // Işığı tam geri döndüren uzaklık: çözümle bulunur
  var BGERI = (function () { var a = 5.21, b = 7; for (var i = 0; i < 26; i++) { var o = (a + b) / 2, y = yolBul(o); if (y.son === 'yutuldu' || Math.atan2(-y.vy, y.vx) < 0 || Math.atan2(-y.vy, y.vx) > Math.PI) a = o; else b = o; } return (a + b) / 2; })();

  var X = function (x) { return G.x + x * G.m; }, Y = function (y) { return G.y - y * G.m; };
  function isin(g, a, renk, w) {
    g.beginPath(); g.moveTo(X(a.n[0][0]), Y(a.n[0][1])); var u = a.n[0]; for (var i = 1; i < a.n.length; i++) { if (a.u[i] <= a.s) { u = a.n[i]; g.lineTo(X(u[0]), Y(u[1])); continue; } var k = (a.s - a.u[i - 1]) / (a.u[i] - a.u[i - 1]); u = [S.ara(a.n[i - 1][0], a.n[i][0], k), S.ara(a.n[i - 1][1], a.n[i][1], k)]; g.lineTo(X(u[0]), Y(u[1])); break; }
    g.strokeStyle = renk; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; g.stroke(); return u;
  }
  function delik(g, x, y, r) { var h = g.createRadialGradient(x, y, r, x, y, r * 2.1); h.addColorStop(0, 'rgba(242,169,59,.55)'); h.addColorStop(.3, 'rgba(228,87,122,.22)'); h.addColorStop(1, 'rgba(228,87,122,0)'); S.daire(g, x, y, r * 2.1, h); S.daire(g, x, y, r * 1.06, HALKA); S.daire(g, x, y, r, '#000000'); }
  function fener(g, x, y, acik) { var u = 25 * Math.max(.84, S.b); g.beginPath(); g.moveTo(x - u * 1.15, y - u * .5); g.lineTo(x - u * .1, y - u * .5); g.lineTo(x + u * .7, y - u * .82); g.lineTo(x + u * .7, y + u * .82); g.lineTo(x - u * .1, y + u * .5); g.lineTo(x - u * 1.15, y + u * .5); g.closePath(); g.fillStyle = acik ? TUT : RAY; g.fill(); g.strokeStyle = INK; g.lineWidth = 3.6; g.lineJoin = 'round'; g.stroke(); g.fillStyle = ISIK; g.fillRect(x + u * .7, y - u * .66, u * .2, u * 1.32); }

  function isikSahne(g, dt) {
    var kosan = false; atis.forEach(function (a) { if (a.s < a.L) { a.s += dt * G.hiz; kosan = true; } }); if (!kosan && hepsi) { var f = hepsi; hepsi = null; f(); }
    g.save(); if (S.dik) { g.beginPath(); g.rect(0, S.ust - 16, S.w, S.h - S.altta + 14 - S.ust + 16); g.clip(); }
    if (G.duz !== null) { g.setLineDash([2, 12]); g.strokeStyle = SOLUK; g.lineWidth = 3.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(X(XB), Y(G.duz)); g.lineTo(S.w + 10, Y(G.duz)); g.stroke(); g.setLineDash([]); }
    var son = atis.length - 1; atis.forEach(function (a, i) { var u = isin(g, a, i === son ? ISIK : '#A98E55', i === son ? 5 : 2.6); if (a.s < a.L) { S.daire(g, X(u[0]), Y(u[1]), 7 * Math.max(.85, S.b), '#FFF6D2', INK, 2.4); } }); delik(g, G.x, G.y, 2 * G.m); g.restore();
    if (tahmin) S.pankart(g, G.fx + 2, Y(G.b) - 12 * Math.max(.84, S.b), G.pan, tahmin, INK, 1);
    var y = Y(G.b); g.strokeStyle = RAY; g.lineWidth = 7; g.lineCap = 'round'; if (G.ray) { g.beginPath(); g.moveTo(G.fx, Y(G.bEn)); g.lineTo(G.fx, Y(-G.bEn)); g.stroke(); }
    if (kol && kol.acik) { g.setLineDash([2, 11]); g.strokeStyle = ISIK; g.globalAlpha = .55; g.lineWidth = 3.5; g.beginPath(); g.moveTo(G.fx + 34 * Math.max(.84, S.b), y); g.lineTo(X(-7.5), y); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; } fener(g, G.fx, y, kol && kol.acik);
  }

  /* ---- mercek: nokta kütlenin arkasındaki her ışık kaynağının iki görüntüsü. Işık halkası, kaynak tam arkadayken oluşur ---- */
  function gokKur() {
    gok = []; var r = S.rasgele(97), i; for (i = 0; i < 210; i++) gok.push({ x: r(), y: r(), a: .9 + r() * 1.5, c: ['#F8F3FC', '#CDBDF0', '#FFE9B8', '#BFD8FF'][i % 4] });
    for (i = 0; i < 150; i++) { var t = i / 150, k = i % 2, a = t * 7.2 + k * Math.PI, q = .012 + t * .095; gok.push({ gx: Math.cos(a) * q + (r() - .5) * .012, gy: (Math.sin(a) * q + (r() - .5) * .012) * .62, a: 1.2 + 1.5 * (1 - t), c: t < .25 ? '#FFF2C4' : i % 3 ? '#FFCF5C' : '#FFA94D' }); }
  }
  function mercek(g) {
    var E = G.te, R = G.golge, ust = S.dik ? S.ust - 10 : 0; g.save(); g.beginPath(); g.rect(0, ust, S.w, S.h); g.clip();
    gok.forEach(function (z) {
      var x = z.gx === undefined ? z.x * S.w : G.gx + z.gx * G.gb, y = z.gx === undefined ? z.y * S.h : G.gy + z.gy * G.gb, dx = x - dl.x, dy = y - dl.y, r = Math.hypot(dx, dy) || .01, k = Math.sqrt(r * r + 4 * E * E), a = z.a * Math.max(.9, S.b);
      if (z.gx === undefined && !S.dik && x < S.w * .42 && y < S.h * .5) return;
      if (r > E * 7) { S.daire(g, x, y, a, z.c); return; }
      [1, -1].forEach(function (s) {                               // dıştaki ve içteki görüntü
        var q = (r + s * k) / 2, m = Math.abs(q); if (m < R * 1.02) return; var f = Math.atan2(dy, dx) + (s < 0 ? Math.PI : 0), rad = 1 / (1 + E * E / (m * m)), yari = Math.min(Math.PI, a / r), w = Math.max(1, 2 * a * rad), parlak = S.sinir(m / r * rad, .06, 1);
        g.globalAlpha = Math.min(1, s > 0 ? 1 : .25 + parlak); if (yari * m < a * 1.5) { S.daire(g, dl.x + Math.cos(f) * m, dl.y + Math.sin(f) * m, Math.max(.7, a * (s > 0 ? 1 : Math.sqrt(parlak))), z.c); }
        else { g.beginPath(); g.arc(dl.x, dl.y, m, f - yari, f + yari); g.strokeStyle = z.c; g.lineWidth = w; g.lineCap = 'round'; g.stroke(); } g.globalAlpha = 1;
      });
    });
    S.daire(g, dl.x, dl.y, R, '#000000'); if (kol && kol.acik) S.daire(g, dl.x, dl.y, R + 6, null, TUT, 5.5); g.restore();
  }

  function gunes(g, dt) {                                          // son soru: Güneş kara deliğe dönüşürse
    cevir += (cevirH - cevir) * Math.min(1, dt * 2.2); donme += dt * .55; var r = G.gr, R = G.gR, k = S.yumusak(cevir); S.daire(g, G.x, G.y, R, null, RAY, 3);
    if (k < .985) { S.daire(g, G.x, G.y, r * (1 - k) * 1.5 + 3, 'rgba(255,224,122,' + .28 * (1 - k) + ')'); S.daire(g, G.x, G.y, r * (1 - k) + 3, ISIK, INK, 3); } if (k > .5) { S.daire(g, G.x, G.y, 9, HALKA); S.daire(g, G.x, G.y, 7, '#000000'); }
    var x = G.x + R * Math.cos(donme), y = G.y - R * Math.sin(donme), q = r * .42; S.daire(g, x, y, q, DENIZ, INK, 3); g.save(); g.beginPath(); g.arc(x, y, q, 0, 7); g.clip(); g.fillStyle = KARA; [[-.4, -.3, .5, .3], [.4, .3, .4, .5]].forEach(function (d) { g.beginPath(); g.ellipse(x + d[0] * q, y + d[1] * q, d[2] * q, d[3] * q, .4, 0, 7); g.fill(); });
    g.fillStyle = 'rgba(13,7,22,' + (.62 * k) + ')'; g.fillRect(x - q, y - q, 2 * q, 2 * q); g.restore();
  }
  function ciz(g, dt) {
    g.fillStyle = KAGIT; g.fillRect(0, 0, S.w, S.h); if (sahne === 'mercek') { mercek(g); return; }
    yildiz.forEach(function (z) { var x = z[0] * S.w, y = z[1] * S.h; if (S.dik ? y < S.ust + 6 : (x < S.w * .42 && y < S.h * .55) || y < 60) return; S.daire(g, x, y, z[2], SOLUK); });
    if (sahne === 'isik') isikSahne(g, dt); else gunes(g, dt);
  }
  function yerles() {
    var ust = S.dik ? S.ust : 26, alt = S.h - (S.dik ? S.altta : 26); G.pan = S.sinir(S.h * .1, 52, 92);
    if (S.dik) { G.m = Math.min(S.w / 25, (alt - ust) / 21); G.x = S.w * .1 - XB * G.m; if (G.x > S.w * .72) G.x = S.w * .72; if (sahne === 'gunes') G.x = S.w * .5; G.y = (ust + alt) / 2 + 6; } else { G.m = Math.min(S.w * .29 / 15, (S.h - 70) / 21); G.x = S.w * .74; G.y = S.h * .5 + 8; }
    G.fx = X(XB); G.bEn = Math.min(9.2, (G.y - ust - 26) / G.m); G.hiz = 26; G.gr = S.sinir(46 * S.b, 26, 80); G.gR = S.dik ? Math.min(S.w * .38, (alt - ust) * .42) : Math.min(S.h * .36, S.w * .2);
    G.te = S.dik ? S.w * .15 : Math.min(S.h * .16, S.w * .09); G.golge = G.te * .42; G.gx = S.w * (S.dik ? .7 : .82); G.gy = S.dik ? S.ara(S.ust, S.h - S.altta, .32) : S.h * .36; G.gb = Math.min(S.w, S.h) * (S.dik ? 1 : .9); if (!G.surdu) { dl.x = S.w * (S.dik ? .3 : .52); dl.y = S.dik ? S.ara(S.ust, S.h - S.altta, .74) : S.h * .68; } if (kol) kol.duzelt();
  }
  function firlat(b) { var a = yolBul(b); atis.push(a); if (atis.length > 9) atis.shift(); return a; }
  function fenerKol(is) {
    G.ray = true; var git = function (y) { G.b = S.sinir(y, -G.bEn, G.bEn); if (Math.abs(G.b) < .06) G.b = .06; kol.duzelt(); }, at = function () { if (!kol.acik) return; kol.goster(false); is(G.b); };
    kol = S.tut({ ad: 'Fener. Oklarla kaydır, Enter ile ışık gönder', cap: 88, cek: function (x, y) { git((G.y - y) / G.m); }, birak: at, gir: at, tus: function (dx, dy) { git(G.b - (dy - dx) * .1); } }); kol.duzelt = function () { kol.yer(G.fx, Y(G.b)); }; kol.duzelt(); return { git: git, at: at };
  }
  function sifirla(s) { sahne = s; atis = []; kol = null; tahmin = null; hepsi = null; G.duz = null; G.ray = false; G.b = 6.6; G.surdu = false; cevir = cevirH = 0; yerles(); }

  var adimlar = [
    /* 1. Işık düz mü gider? */
    { iki: true, gir: function () {
        sifirla('isik'); var self = this;
        S.de('Işık, kara deliğin yanından geçerse yolu nasıl olur?'); S.secenek(['Dümdüz gider', 'Bükülür'], sec);
        function sec(i) { S.dugmeSayisi(1); tahmin = i ? 'bükülür' : 'düz gider'; S.de('Bayrakta tahminin yazıyor.'); S.dugme('Işığı yak', at); self.ileri = at; }
        function at() { self.ileri = null; S.dugme(null); firlat(G.b); G.duz = G.b; hepsi = function () { S.de(tahmin === 'bükülür' ? 'Bildin: Işık büküldü.' : 'Büküldü!', 'Işık hep düz gider diye öğrendik. Ama kara deliğin yanında uzayın kendisi eğri, düz bir yol kalmıyor.'); S.devam(); }; }
        this.ileri = function () { sec(1); };
      } },
    /* 2. Ne kadar yaklaşabilir? */
    { gir: function () {
        sifirla('isik'); var self = this, k = 0, y = 0, n = 0, bitti = false; G.b = 7.8;
        S.de('Işık kara deliğe ne kadar yaklaşabilir?', 'Feneri kaydır, bırakınca ışık gider.');
        var F = fenerKol(function (b) { var a = firlat(b); n++; if (a.son === 'yutuldu') y++; else k++; hepsi = function () { kol.goster(true); if (n >= 3 && y && k) tam(); else S.de(a.son === 'yutuldu' ? 'Yutuldu. Bir daha çıkamadı.' : 'Büküldü ama kurtuldu.', y && k ? 'Tam sınırı bulabilir misin? Bir daha dene.' : a.son === 'yutuldu' ? 'Daha uzaktan geçirmeyi dene.' : 'Daha yakından geçirmeyi dene.'); }; });
        function tam() { if (!bitti) S.devam(); bitti = true; self.ileri = null; S.de('Uzaktan geçen ışık kurtuluyor, fazla yaklaşan bir daha çıkamıyor.', 'Hiçbir şey ışıktan hızlı değildir. Işık çıkamıyorsa başka hiçbir şey de çıkamaz.'); }
        this.ileri = function () { if (kol.acik && !bitti) S.yuru(G.b, [7, 3.6, 5.6][n % 3], 800, F.git, F.at); return true; };
      } },
    /* 3. Görev: ışığı kendine geri gönder */
    { gir: function () {
        sifirla('isik'); var self = this, n = 0, bitti = false; G.b = 7.8;
        S.de('Işığı öyle gönder ki dönüp sana gelsin.', 'Kara deliğin arkasından dolaşması gerek. Feneri kaydır, bırakınca ışık gider.');
        var F = fenerKol(function (b) {
          n++; var g1 = b < 0 ? -1 : 1, m = Math.abs(b); if (Math.abs(m - BGERI) < .16 + Math.min(.3, n * .035)) m = BGERI; var a = firlat(g1 * m);
          hepsi = function () {
            if (m === BGERI) { if (bitti) { kol.goster(true); return; } bitti = true; self.ileri = null; S.de('Işık dönüp sana geldi!', 'Kara deliğin arkasına bile bakmış oldun. Biraz daha yakından geçseydi yutulacaktı.'); S.devam(); return; }
            kol.goster(true); S.de(a.son === 'yutuldu' ? 'Yutuldu.' : Math.atan2(Math.abs(a.vy), a.vx) > 1.5 ? 'Çok az kaldı.' : 'Biraz büküldü, öteye kaçtı.', a.son === 'yutuldu' ? 'Azıcık daha uzaktan geçir.' : 'Azıcık daha yakından geçir.');
          };
        });
        this.ileri = function () { if (kol.acik && !bitti) S.yuru(G.b, BGERI, 1000, F.git, F.at); return true; };
      } },
    /* 4. Adını koy: görünmeyeni ışıktan tanımak */
    { gir: function () {
        sifirla('mercek'); gokKur(); yerles(); var self = this, bitti = false;
        S.de('Kara deliği tut, sarı gökadanın tam önüne getir.', 'Arkadaki yıldızların ışığına ne oluyor?');
        kol = S.tut({ ad: 'Kara delik', cap: 104, cek: function (x, y) { koy(x, y); }, tus: function (dx, dy) { koy(dl.x + dx * 14, dl.y + dy * 14); } }); kol.duzelt = function () { kol.yer(dl.x, dl.y); }; kol.duzelt();
        function koy(x, y) { G.surdu = true; dl.x = S.sinir(x, 10, S.w - 10); dl.y = S.sinir(y, S.dik ? S.ust : 20, S.h - 20); kol.duzelt(); if (Math.hypot(dl.x - G.gx, dl.y - G.gy) < G.te * .34) tam(); }
        function tam() { if (bitti) return; bitti = true; self.ileri = null; S.sonra(400, function () { S.de('Gökadanın ışığı halka oldu! Görünmeyen kara deliği böyle tanırız.', 'Işığın bile çıkamadığı siyah bölgenin sınırına olay ufku denir. İlk görüntüsü 2019’da yayımlandı.'); S.devam(); }); }
        this.ileri = function () { var x = dl.x, y = dl.y; if (!bitti) S.yuru(0, 1, 2400, function (k) { if (!bitti) koy(S.ara(x, G.gx, k), S.ara(y, G.gy, k)); }); return true; };
      } },
    /* 5. Son soru */
    { son: true, gir: function () {
        sifirla('gunes'); S.de('Güneş birden kara deliğe dönüşse Dünya içine düşer miydi?', 'Yanındakiyle konuş. İpucu: Kütlesi hiç değişmiyor, yalnız küçülüyor.');
        S.bitir({ devam: [{ ad: 'Dönüştür', is: function (b) { cevirH = cevirH ? 0 : 1; b.textContent = cevirH ? 'Geri getir' : 'Dönüştür'; } }] });
      } }
  ];
  S.kur({ sutun: true, kagit: KAGIT, yazi: AK, altyazi: AK, odak: ISIK, yerles: yerles, ciz: ciz, adimlar: adimlar });
  window.__D = { G: G, yolBul: yolBul, BGERI: BGERI, X: X, Y: Y, dl: dl };
})();

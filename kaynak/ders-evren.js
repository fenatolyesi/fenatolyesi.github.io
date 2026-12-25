// başlık: Evrenin merkezi nerede?
// paket: ileri
(function () {
  'use strict';
  var KAGIT = '#1B3270', INK = '#050B22', TUT = '#FF7033', AK = '#F2F5FF', UZAY = '#0B1740', OKR = '#9DB4F0', IZGARA = '#31509E', RENK = ['#FFD36B', '#8FBCFF', '#F7A5C4', '#F4F1FF'];
  var G = {}, sahne = 'gok', a = 1, faz = 0, ev = [0, 0], cam = [0, 0], gec = null, bayrak = null, dikili = false, kol = null, topuz = null, alan = [], o = [0, 0], hedef = null, geri = 0, yonG = 0, okGor = true, kare = {}, BUY = 1.25;

  /* Uçsuz bucaksız gökada ağı: her hücrede bir gökada, yeri hücre numarasından hesaplanır. Samanyolu (0, 0) */
  function h(i, j, k) { var n = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return n - Math.floor(n); }
  function gokada(i, j) { var m = i || j; return { i: i, j: j, x: i + (m ? (h(i, j, 1) - .5) * .56 : 0), y: j + (m ? (h(i, j, 2) - .5) * .56 : 0), c: m ? (i === -1 && !j ? 0 : i === 1 && j === 1 ? 1 : Math.floor(h(i, j, 3) * 4)) : 3, s: m ? .78 + .42 * h(i, j, 4) : 1.1, k: m ? Math.floor(h(i, j, 5) * 6) : 2 }; }
  function gorunen(sc) { var L = [], w = G.pw / 2 / sc + 1, y = G.ph / 2 / sc + 1; for (var i = Math.floor(cam[0] - w); i <= cam[0] + w; i++) for (var j = Math.floor(cam[1] - y); j <= cam[1] + y; j++) L.push(gokada(i, j)); return L; }
  function resim(c, k) {                                           // sarmal gökada resmi: bir kez çizilir, sonra kopyalanır
    var ad = c + '_' + k; if (kare[ad]) return kare[ad]; var R = 64, t = document.createElement('canvas'), g = t.getContext('2d'); t.width = t.height = 2 * R; g.translate(R, R); g.rotate(k * .55); g.scale(1, .58); g.lineCap = g.lineJoin = 'round'; var hl = g.createRadialGradient(0, 0, R * .1, 0, 0, R * .94); hl.addColorStop(0, RENK[c] + 'B0'); hl.addColorStop(.55, RENK[c] + '55'); hl.addColorStop(1, RENK[c] + '00'); g.fillStyle = hl; g.beginPath(); g.arc(0, 0, R * .94, 0, 7); g.fill();
    [[RENK[c], 10]].forEach(function (z) { g.strokeStyle = z[0]; g.lineWidth = z[1]; [0, Math.PI].forEach(function (f) { g.beginPath(); for (var i = 0; i <= 34; i++) { var q = i / 34, r = R * (.1 + .68 * q), u = f + q * 4.5; g[i ? 'lineTo' : 'moveTo'](r * Math.cos(u), r * Math.sin(u)); } g.stroke(); }); }); g.beginPath(); g.arc(0, 0, R * .2, 0, 7); g.fillStyle = '#FFFFFF'; g.fill(); kare[ad] = t; return t;
  }
  function koyG(g, z, x, y, r, al) { g.globalAlpha = al; g.drawImage(resim(z.c, z.k), x - r, y - r, 2 * r, 2 * r); g.globalAlpha = 1; }
  var X = function (x) { return G.cx + (x - cam[0]) * G.u * a; }, Y = function (y) { return G.cy + (y - cam[1]) * G.u * a; };
  function etiket(g, s, x, y) { var b = Math.max(15, 16 * S.b); g.font = '400 ' + b + 'px Lexend, sans-serif'; var w = g.measureText(s).width + b; g.fillStyle = 'rgba(5,11,34,.8)'; g.fillRect(x - w / 2, y - b * .82, w, b * 1.64); S.yaz(g, s, x, y + 1, b, 'center', AK); }

  function gokCiz(g, dt) {
    if (gec) { gec.p = Math.min(1, gec.p + dt / 1.1); var q = S.yumusak(gec.p); cam = [S.ara(gec.a[0], gec.b[0], q), S.ara(gec.a[1], gec.b[1], q)]; a = S.ara(gec.s, 1, q); if (gec.p >= 1) { var f = gec.son; ev = gec.b; gec = null; faz = .13; f(); } } else { faz = S.az ? .4 : faz + dt / 5.5; if (faz > 1) faz = 0; a = 1 + .24 * faz; }
    var al = gec ? 1 : Math.min(1, faz * 8, (1 - faz) * 8), evi = null; gorunen(G.u * a).forEach(function (z) {
      var x = X(z.x), y = Y(z.y), r = G.r * z.s, dx = x - G.cx, dy = y - G.cy, d = Math.hypot(dx, dy), evde = z.i === G.evi[0] && z.j === G.evi[1]; koyG(g, z, x, y, r, al); if (evde) evi = [x, y, r]; if (!gec && okGor && d > G.u * .3) { var L = .06 * d + 12 * S.b, ux = dx / d, uy = dy / d, b = r * .92; g.globalAlpha = al; S.ok(g, x + ux * b, y + uy * b, x + ux * (b + L), y + uy * (b + L), OKR, 3.2 * Math.max(.8, S.b)); g.globalAlpha = 1; }
      if (!z.i && !z.j && !evde) { g.globalAlpha = al; etiket(g, 'Samanyolu', x, y + r * 1.25); g.globalAlpha = 1; }
    });
    alan.forEach(function (p) { var x = X(p.z.x), y = Y(p.z.y), ic = x > G.px + 24 && x < G.px + G.pw - 24 && y > G.py + 24 && y < G.py + G.ph - 24; p.e.el.style.display = ic && !gec ? '' : 'none'; if (ic && !gec) { p.e.yer(x - 42, y - 42, 84, 84); g.globalAlpha = al; S.daire(g, x, y, G.r * 1.22, null, TUT, 5); g.globalAlpha = 1; } });
    if (evi) etiket(g, G.evi[0] || G.evi[1] ? 'buradasın' : 'Samanyolu, biz', evi[0], evi[1] + evi[2] * 1.3); if (bayrak) { var bx = dikili ? X(bayrak[0]) : bayrak[0], by = dikili ? Y(bayrak[1]) : bayrak[1]; g.globalAlpha = dikili ? al : 1; S.bayrak(g, bx, by, G.pan, 1, dikili ? '#FFFFFF' : AK); g.globalAlpha = 1; if (kol && kol.acik) S.daire(g, bx, by, 13 * Math.max(.9, S.b), TUT, INK, 3); }
  }

  /* ---- iki saydam harita: gökadaların eski ve yeni yeri ---- */
  function haritaCiz(g) {
    var u = G.u * .9, L; a = 1; cam = [0, 0]; L = gorunen(u); g.save(); g.fillStyle = 'rgba(157,180,240,.1)'; g.strokeStyle = 'rgba(242,245,255,.6)'; g.lineWidth = 2.5; g.beginPath(); g.rect(G.px + G.pw * .07 + o[0], G.py + G.ph * .07 + o[1], G.pw * .86, G.ph * .86); g.fill(); g.stroke();
    L.forEach(function (z) { var x = G.cx + z.x * u, y = G.cy + z.y * u, x2 = G.cx + z.x * u * BUY + o[0], y2 = G.cy + z.y * u * BUY + o[1], r = G.r * .82 * z.s; koyG(g, z, x, y, r, .34); if (Math.hypot(x2 - x, y2 - y) > 14) S.ok(g, x, y, x2, y2, OKR, 3 * Math.max(.8, S.b)); });
    L.forEach(function (z) { koyG(g, z, G.cx + z.x * u * BUY + o[0], G.cy + z.y * u * BUY + o[1], G.r * .82 * z.s, 1); });
    if (hedef) { S.daire(g, G.cx + hedef.x * u, G.cy + hedef.y * u, G.r * 1.25, null, AK, 4); } g.restore(); if (kol && kol.acik) { var r = 24 * Math.max(.86, S.b), x = kol.x, y = kol.y; S.daire(g, x, y, r, TUT, INK, 3); g.strokeStyle = INK; g.lineWidth = 3.6; g.lineCap = g.lineJoin = 'round'; g.beginPath(); for (var i = 0; i < 4; i++) { var c = Math.cos(i * Math.PI / 2), s = Math.sin(i * Math.PI / 2), P = function (p, q) { return [x + (c * p - s * q) * r, y + (s * p + c * q) * r]; }, A = P(.36, -.2), B = P(.62, 0), D = P(.36, .2); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.lineTo(D[0], D[1]); } g.stroke(); }
  }
  /* ---- uzayı ger: gökadalar yerinde ve aynı boyda, kareler büyüyor ---- */
  function gerCiz(g) {
    cam = [0, 0]; var w = G.pw / 2 / (G.u * a) + 1, i; g.strokeStyle = IZGARA; g.lineWidth = 3; g.beginPath(); for (i = -Math.ceil(w) - .5; i <= w + 1; i++) { g.moveTo(X(i), G.py); g.lineTo(X(i), G.py + G.ph); } w = G.ph / 2 / (G.u * a) + 1; for (i = -Math.ceil(w) - .5; i <= w + 1; i++) { g.moveTo(G.px, Y(i)); g.lineTo(G.px + G.pw, Y(i)); } g.stroke(); gorunen(G.u * a).forEach(function (z) { koyG(g, z, X(z.x), Y(z.y), G.r * z.s, 1); });
  }
  function geriCiz(g, dt) {
    geri = S.sinir(geri + yonG * dt / 5.5, 0, 1); cam = [0, 0]; a = Math.pow(.05, S.yumusak(geri)); var al = S.sinir((a - .2) / .16, 0, 1), k = S.yumusak((.52 - a) / .42); if (al > 0) gorunen(G.u * a).forEach(function (z) { koyG(g, z, X(z.x), Y(z.y), G.r * z.s * Math.min(1, .35 + a), al); }); if (k > 0) { g.globalAlpha = k; g.fillStyle = 'rgb(255,' + Math.round(S.ara(170, 240, k)) + ',' + Math.round(S.ara(90, 205, k)) + ')'; g.fillRect(G.px, G.py, G.pw, G.ph); for (var i = 0; i < 46; i++) { var t = S.az ? 0 : S.t * (.25 + .3 * h(i, 3, 3)); g.globalAlpha = k * .2 * (.6 + .4 * Math.sin(t * 3 + i)); S.daire(g, G.px + G.pw * ((h(i, 1, 1) + t * .03) % 1), G.py + G.ph * h(i, 2, 2), G.u * (.14 + .3 * h(i, 4, 4)), i % 2 ? '#FF9A3D' : '#FFFFFF'); } g.globalAlpha = 1; }
  }
  function ciz(g, dt) {
    g.fillStyle = KAGIT; g.fillRect(0, 0, S.w, S.h); g.save(); g.beginPath(); g.rect(G.px, G.py, G.pw, G.ph); g.fillStyle = UZAY; g.fill(); g.clip(); if (sahne === 'gok') gokCiz(g, dt); else if (sahne === 'harita') haritaCiz(g); else if (sahne === 'ger') gerCiz(g); else geriCiz(g, dt); g.restore(); g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(G.px, G.py, G.pw, G.ph); if (topuz) topuz.ciz(g);
  }
  function yerles() {
    if (S.dik) { G.px = 10; G.pw = S.w - 20; G.py = S.ust - 4; G.ph = S.h - S.altta - G.py - 4; } else { G.px = S.w * .42; G.pw = S.w - G.px - 26; G.py = 56; G.ph = S.h - 82; }
    G.cx = G.px + G.pw / 2; G.cy = G.py + G.ph / 2; G.u = Math.min(G.pw / (S.dik ? 3.7 : 5.2), G.ph / 3.6); G.r = G.u * .2; G.pan = S.sinir(G.u * .62, 48, 100); G.v = S.dik && G.ph / G.pw > .9 ? [.5, 1.5] : [1.5, 1.5]; var e = Math.min((G.pw / 2 - 26) / G.v[0], (G.ph / 2 - 26) / G.v[1]) / G.u; G.a1 = Math.min(1.45, e); G.a0 = G.a1 * .56; if (sahne === 'ger') a = G.a0; if (bayrak && !dikili) bayrak = [G.px + G.pw * .12, G.py + G.ph * .86]; if (kol) kol.duzelt(); if (topuz) topuz.duzelt();
  }
  function sifirla(s) { sahne = s; a = 1; faz = .12; ev = [0, 0]; cam = [0, 0]; G.evi = [0, 0]; gec = null; kol = null; topuz = null; alan = []; o = [0, 0]; hedef = null; geri = 0; yonG = 0; okGor = true; }

  var adimlar = [
    /* 1. Tahmin et: bayrağı merkeze dik */
    { gir: function () {
        sifirla('gok'); dikili = false; bayrak = [0, 0]; yerles(); var self = this;
        S.de('Bütün gökadalar bizden uzaklaşıyor. Sence evrenin merkezi nerede?', 'Bayrağı merkez sandığın yere dik.');
        kol = S.tut({ ad: 'Bayrak. Oklarla taşı, Enter ile dik', cap: 88, cek: function (x, y) { bayrak = [S.sinir(x, G.px + 14, G.px + G.pw - 14), S.sinir(y, G.py + 20, G.py + G.ph - 14)]; kol.duzelt(); }, birak: dik, gir: dik, tus: function (dx, dy) { bayrak = [S.sinir(bayrak[0] + dx * 20, G.px + 14, G.px + G.pw - 14), S.sinir(bayrak[1] + dy * 20, G.py + 20, G.py + G.ph - 14)]; kol.duzelt(); } }); kol.duzelt = function () { kol.yer(bayrak[0], bayrak[1]); }; kol.duzelt();
        function dik() { if (dikili) return; bayrak = [cam[0] + (bayrak[0] - G.cx) / (G.u * a), cam[1] + (bayrak[1] - G.cy) / (G.u * a)]; dikili = true; kol.goster(false); self.ileri = null; S.de(Math.hypot(bayrak[0], bayrak[1]) < .5 ? 'Merkeze bizi koydun. Herkes bizden kaçıyorsa akla yatkın.' : 'Tahminin orada duracak.', 'Bir de başka bir gökadadan bakalım.'); S.devam(); }
        this.ileri = function () { bayrak = [G.cx, G.cy]; dik(); };
      } },
    /* 2. Dene: başka gökadaya git */
    { gir: function () {
        sifirla('gok'); if (!dikili) { bayrak = [0, 0]; dikili = true; } yerles(); var self = this, n = 0, bitti = false;
        S.de('Başka bir gökadaya git, gökyüzüne oradan bak.', 'Turuncu halkalı bir gökadaya dokun.'); kur();
        function kur() { var L = gorunen(G.u).filter(function (z) { var x = Math.abs(z.x - cam[0]) * G.u, y = Math.abs(z.y - cam[1]) * G.u; return (z.i !== G.evi[0] || z.j !== G.evi[1]) && x * 1.24 < G.pw / 2 - 26 && y * 1.24 < G.ph / 2 - 30 && Math.hypot(x, y) > G.u * .7; }).sort(function (p, q) { return h(p.i, p.j, 8) - h(q.i, q.j, 8); }).slice(0, 4); alan = L.map(function (z, k) { return { z: z, e: S.sec((k + 1) + '. gökada', function () { git(z); }) }; }); }
        function git(z) { if (gec) return; alan.forEach(function (p) { p.e.sil(); }); alan = []; G.evi = [z.i, z.j]; gec = { a: cam, b: [z.x, z.y], s: a, p: 0, son: function () { n++; kur(); if (bitti) return; if (n < 3) S.de(n === 1 ? 'Buradan bakınca da bütün gökadalar uzaklaşıyor!' : 'Burada da aynı: Herkes senden uzaklaşıyor.', n === 1 ? 'Samanyolu da uzaklaşanlardan biri. Başka birine daha git.' : 'Bir gökadaya daha git.'); else { bitti = true; self.ileri = null; S.de('Nereye gitsen kendini merkezde sanırsın.', 'Demek ki bayrağını diktiğin yerin bir ayrıcalığı yok. Peki bu nasıl olabilir?'); S.devam(); } } }; }
        var sonraki = function () { if (alan.length) git(alan[0].z); if (!bitti) self.ileri = sonraki; }; this.ileri = sonraki;
      } },
    /* 3. Görev: aynı iki harita, istediğin merkez */
    { gir: function () {
        sifirla('harita'); yerles(); var self = this, n = 0, u = G.u * .9, H = [gokada(-1, 0), gokada(1, 1)]; o = [G.u * .34, G.u * .2]; hedef = H[0];
        S.de('Haritayı kaydır, sarı gökada merkez olsun.', 'Soluklar gökadaların eski yeri, parlaklar yeni yeri. Beyaz halkada eskiyle yeniyi üst üste getir.');
        kol = S.tut({ ad: 'Yeni harita', cap: 104, cek: function (x, y) { koy(x - G.cx, y - G.ky); }, tus: function (dx, dy) { koy(o[0] + dx * 5, o[1] + dy * 5); } }); kol.duzelt = function () { G.ky = G.py + G.ph * .93 - 46; kol.yer(G.cx + o[0], G.ky + o[1]); }; kol.duzelt();
        function koy(x, y) { u = G.u * .9; o = [S.sinir(x, -G.u * .6, G.u * .6), S.sinir(y, -G.u * .5, G.u * .5)]; if (hedef) { var q = [-(BUY - 1) * hedef.x * u, -(BUY - 1) * hedef.y * u]; if (Math.hypot(o[0] - q[0], o[1] - q[1]) < 9) { o = q; tam(); } } kol.duzelt(); }
        function tam() { n++; if (n === 1) { hedef = null; S.de('Sarı gökada merkez oldu: Herkes ondan uzaklaşıyor!', 'Şimdi haritayı kaydır, bu kez mavi gökada merkez olsun.'); S.sonra(1300, function () { hedef = H[1]; }); } else { hedef = null; self.ileri = null; S.de('Aynı iki harita, bu kez merkez mavi gökada!', 'Her şey aynı oranda uzaklaşınca, baktığın her yer merkez gibi görünür.'); S.devam(); } }
        this.ileri = function () { if (!hedef) return true; u = G.u * .9; var x = o[0], y = o[1], X = -(BUY - 1) * hedef.x * u, Y = -(BUY - 1) * hedef.y * u; S.yuru(0, 1, 1600, function (k) { if (hedef) koy(S.ara(x, X, k), S.ara(y, Y, k)); }); return true; };
      } },
    /* 4. Adını koy: genişleyen uzay */
    { gir: function () {
        sifirla('ger'); yerles(); var self = this, bitti = false;
        S.de('Şimdi uzayın kendisini ger.', 'Turuncu düğmeyi dışarı doğru çek. Gökadaların boyuna da bak.');
        topuz = S.topuz({ ad: 'Uzayı ger', k: 0, ink: INK, ray: false, adim: .08, yer: function () { return [G.cx + G.v[0] * G.u * G.a0, G.cy + G.v[1] * G.u * G.a0, G.cx + G.v[0] * G.u * G.a1, G.cy + G.v[1] * G.u * G.a1]; }, deg: function (k) { a = S.ara(G.a0, G.a1, k); if (k > .93) tam(); } });
        function tam() { if (bitti) return; bitti = true; self.ileri = null; S.sonra(500, function () { S.de('Gökadalar koşmuyor, aralarındaki uzay büyüyor.', 'Buna evrenin genişlemesi denir. Patlayan balonun bir merkezi olur. Uzay ise her yerde birden büyüyor, merkezi yok.'); S.devam(); }); }
        this.ileri = function () { if (!bitti) S.yuru(topuz.k, 1, 2400, topuz.koy); return true; };
      } },
    /* 5. Son soru */
    { son: true, gir: function () {
        sifirla('geri'); yerles(); S.de('Evrenin filmini geriye sarsan ne görürdün?', 'Yanındakiyle konuş, sonra sar ve bak.');
        S.bitir({ devam: [{ ad: 'Geriye sar', is: function (b) { yonG = yonG === 1 ? -1 : 1; var y = yonG; b.textContent = y === 1 ? 'İleri sar' : 'Geriye sar'; S.sonra(5000, function () { if (y !== yonG) return; if (y === 1) S.de('Her yer sıkışık ve çok sıcaktı.', 'Yaklaşık 13,8 milyar yıl önceki bu hâle Büyük Patlama diyoruz. Bir noktada değil, her yerde birden oldu.'); }); } }] });
      } }
  ];
  S.kur({ sutun: true, kagit: KAGIT, yazi: AK, altyazi: AK, odak: '#FFD36B', yerles: yerles, ciz: ciz, adimlar: adimlar });
  window.__D = { G: G, gokada: gokada, BUY: BUY, o: function () { return o; }, a: function () { return a; } };
})();

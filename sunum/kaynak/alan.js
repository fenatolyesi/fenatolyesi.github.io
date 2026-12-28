/* Serbest deneme alanı: beş tutamaklı pist, aç kapa dört ayar, tek başlatma düğmesi. Hiçbir şeye "doğru" demez, yalnız ne olduğunu gösterir.
   A.alan(kap, { sorular, adres, yuk: hazır pist, h0: başlangıç yüksekliği, kilit: [değiştirilemeyen noktalar] }) : kap = .alan kutusu (sayfa.html değil, dersin slaydı içinde). Bütün ölçüler tutamakların arasından (w) çıkar, her ekranda aynı oran kalır:
   tutamaklar 0,8 w yükselir, kavis yarıçapı en az w/2, kaykaycı 0,44 w. Bu yüzden hangi yükseklikler seçilirse seçilsin dar kuyu olmaz.
   Çizgi üstü kaykaycının, çizgi altı tutamaklarındır. Turuncu: kaykaycının halkası, Bırak ve o an tutulan tutamak */
(function () {
  'use strict';
  var A = window.Sunum, R = A.renk, el = A.el, ver = A.ver, $ = A.$;
  var AYAR = ['Çanta', 'Ay', 'Sürtünme', 'İtme'], CANTA = 0, AY = 1, SURT = 2, ITME = 3, MU = .06, AYG = 1.62, YER = 9.8, ITIS = 9.8 * .4;   // itme: her seferinde aynı enerji (boş çantayla, Dünya'da 0,4 metre, Ay'da 2,4 metre yükseltir)
  var AD = ['Sol uç', 'Birinci çukur', 'Orta tepe', 'İkinci çukur', 'Sağ uç'];
  A.alan = function (kap, o) {
    o = o || {}; var B = {}, svg = $('.cizim svg', kap), D = { yuk: (o.yuk || [2.6, 0, 1.25, .35, 1.5]).slice(), x0: 0, a: [0, 0, 0, 0] }, G = {}, P, Q, g = {}, son = null, dugme = [], bekle, soru = 0, gen = 1, kirli = false, gidiyor = false, dokundu = false, kip = null, an = 0, birak = $('.birak', kap);
    function X(m) { return G.x + m * G.s; } function Y(m) { return G.y - m * G.s; }
    function agirlik(a) { return (a[CANTA] ? 2 : 1) * (a[AY] ? AYG / YER : 1); }
    function pist(a) { return Pist({ nokta: D.yuk.map(function (h, j) { return [G.W * j / 4, h]; }), g: a[AY] ? AYG : YER, mu: a[SURT] ? MU : 0, acik: true }); }
    D.x0 = Math.round(A.yamac(Pist({ nokta: D.yuk.map(function (h, j) { return [15 * j / 4, h]; }) }), o.h0 || 1.9) / 15 * 1000) / 1000;             // hazır başlangıç yüksekliği
    /* parmağın resimdeki yeri: resmin birimi pikseldir, alan yan çevrilmişse (dik telefon) eksenler yer değiştirir */
    function nokta(e) { var k = svg.getBoundingClientRect(); return A.yan ? { x: e.clientY - k.top, y: k.right - e.clientX } : { x: e.clientX - k.left, y: e.clientY - k.top }; }

    B.boy = function () {
      if (A.dene) yanCevir(); var k = svg.parentNode, en = k.clientWidth, h = k.clientHeight; if (!en || !h || (en === G.en && h === G.h)) return; hazirla();
      var bk = A.sinir(en * .042, 24, 58), mx = A.sinir(en * .055, 38, 78), serit = Math.max(78, 2 * bk + A.sinir(en * .04, 22, 60)), w = (en - mx * 2 - serit) / 4, yer, yazi = A.sinir((serit + 10) / 6.6, 13, 28), dipi = function () { return Math.max(yazi * 3.1, A.sinir(w * .3, 40, 110)); };      // sütunun altında renk adlarına iki satır yer kalır
      for (;;) { yer = h - 122 * w * .0035 - dipi() - 8; if (yer >= w * .8 || w < 50) break; w *= .98; }          // alçak ekranda her şey birlikte küçülür: Pist her ekranda 15 metredir, aynı bağlantı her yerde aynı sonucu verir
      var f = w * .0035, dip = dipi(), H = Math.min(w * .8, yer); mx = Math.max(mx, (en - serit - 4 * w) / 2);
      G = { en: en, h: h, w: w, x: mx, s: H / 3, W: 4 * w / (H / 3), f: f, dip: dip, hr: A.sinir(w * .092, 14, 24), bant: A.sinir(w * .14, 14, 36), bk: bk, X: X, Y: Y }; G.y = Math.min(h - dip, 122 * f + 8 + H + Math.max(0, yer - H) * .55); G.son = X(G.W) + Math.min(mx, G.hr + 26); G.sx = G.son + (en - G.son) / 2; var ne = $('.ne', kap); if (ne) { ne.style.fontSize = yazi + 'px'; ne.style.width = en - G.son + 'px'; ne.style.top = G.y + yazi * .4 + 'px'; }
      svg.textContent = ''; g = {}; ver(svg, { viewBox: '0 0 ' + en + ' ' + h }); var ince = w < 200;
      g.gok = el('g', {}, svg); g.yol = A.yol(svg, ince ? 4 : 6); g.varis = el('g', {}, g.yol.ek); g.doku = el('path', { fill: 'none', stroke: R.kirmizi, 'stroke-width': ince ? 3 : 5, 'stroke-dasharray': '1 ' + (ince ? 8 : 13), 'stroke-linecap': 'round' }, svg);
      g.duz = el('path', { stroke: R.ink, 'stroke-width': ince ? 2 : 3, 'stroke-dasharray': '2 9', 'stroke-linecap': 'round' }, svg);
      g.renk = [R.mavi, R.sari, R.kirmizi].map(function (r) { return el('rect', { fill: r }, svg); }); g.kutu = el('path', { fill: 'none', stroke: R.ink, 'stroke-linejoin': 'round' }, svg);
      g.tut = D.yuk.map(function (_, n) {
        var t = el('g', { 'class': 'tutamak' }, svg), fark = 0, r = G.hr, q = Math.min(w * .42, 56); el('path', { d: 'M' + -q + ' ' + (-r - 4) + 'H' + q + 'V' + (dip * 1.6 + 40) + 'H' + -q + 'Z', fill: 'transparent' }, t); el('circle', { r: r, stroke: R.ink, 'stroke-width': ince ? 2.5 : 4 }, t);
        el('path', { d: 'M0-10V10M-5-5 0-11 5-5M-5 5 0 11 5 5', transform: 'scale(' + r / 20 + ')', fill: 'none', stroke: R.ink, 'stroke-width': 3.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, t);
        if (o.kilit && o.kilit.indexOf(n) >= 0) t.style.display = 'none';
        return A.tut(svg, t, { ad: AD[n], nokta: nokta, esik: ince ? 5 : 8, al: function (x, y) { hazir(); fark = x || y ? D.yuk[n] - (G.y - y) / G.s : 0; }, cek: function (x, y) { yukle(n, tam((G.y - y) / G.s + fark)); }, tus: function (d) { yukle(n, tam(D.yuk[n] + d * .15)); } });
      });
      g.once = A.binici(svg, G, { gri: true }); g.onceYazi = A.yazi(svg, 0, 0, 'önceki', { b: ince ? 14 : 26, renk: '#5B6884' }); g.kap = el('g', {}, svg); kisiKur(); hazir();
    };
    /* dik tutulan telefonda alan yan çizilir; çocuk telefonu çevirince düz görür. Ekranı kendiliğinden dönen telefonda olağan yan düzen gelir */
    function yanCevir() { A.yan = innerHeight > innerWidth && innerWidth < 700; ver(kap, { style: A.yan ? 'width:' + innerHeight + 'px;height:' + innerWidth + 'px;left:' + innerWidth + 'px;top:0;transform-origin:0 0;transform:rotate(90deg)' : 'width:' + innerWidth + 'px;height:' + innerHeight + 'px;left:0;top:0' }); }
    /* kaykaycı tutulduğu yer ile yoldaki yeri arasındaki farkı korur, elin altında sıçramaz. Giderken yakalanırsa fark kendi boyunu geçmez */
    function kisiKur() {
      var fx = 0, fy = 0; g.kap.textContent = ''; g.kisi = A.binici(g.kap, G, { halka: true, canta: !!D.a[CANTA] });
      A.tut(svg, g.kisi.g, { ad: 'Kaykaycı', nokta: nokta, esik: G.w < 200 ? 5 : 8, al: function (x, y) { var r = 125 * G.f; fx = A.sinir(X(P.x) - x, -r, r); fy = A.sinir(Y(P.y(P.x)) - y, -r, r); hazir(); }, cek: function (x, y) { koy(yakin(x + fx, y + fy)); }, tus: function (d) { koy(P.x + d * G.W / 60); } });
    }
    function yakin(x, y) { return A.yakin(G.W * .01, G.W * .99, function (m) { var dx = X(m) - x, dy = Y(P.y(m)) - y; return dx * dx * 8 + dy * dy; }); }
    /* koşan değer bağlantıya yazılan değerin aynısıdır (yükseklik 1 santim, başlangıç yeri 1,5 milim): Kıl payı kurulan pist arkadaşının ekranında da aynı sonucu verir */
    function tam(h) { return Math.round(A.sinir(h, 0, 3) * 100) / 100; }
    function koy(m) { if (gidiyor) hazir(); D.x0 = Math.round(A.sinir(m / G.W, .01, .99) * 1e4) / 1e4; son = null; P.koy(D.x0 * G.W); once(); ciz(); }
    function yukle(n, h) { if (gidiyor) hazir(); D.yuk[n] = h; son = null; P = pist(D.a); P.koy(D.x0 * G.W); kirli = true; }                       // çizim bir sonraki karede bir kez yapılır: yavaş bilgisayarda da pist parmağı izler
    function yolCiz() {
      var n = [[-30, Y(P.y(0))]], i; for (i = 0; i <= 240; i++) n.push([X(G.W * i / 240), Y(P.y(G.W * i / 240))]); n.push([G.son, Y(P.y(G.W))]);
      g.yol.ciz(n, G.bant, Math.min(G.h, G.y + G.dip), D.a[AY] ? '#D4D4DA' : R.zemin); ver(g.doku, { d: D.a[SURT] ? 'M' + n.map(function (q) { return q[0].toFixed(1) + ' ' + (q[1] - G.bant * .45).toFixed(1); }).join('L') : '' });
      g.tut.forEach(function (t, k) { var x = X(G.W * k / 4); ver(t, { transform: 'translate(' + x + ' ' + (Y(D.yuk[k]) + G.hr + (G.w < 200 ? 5 : 8)) + ')', 'aria-valuenow': Math.round(D.yuk[k] / 3 * 100), 'aria-valuetext': ['en alçak', 'alçak', 'orta', 'yüksek', 'en yüksek'][Math.round(D.yuk[k] / .75)] }); });
      var b = G.w * .0042, x = G.son - 14 * b, y = Y(P.y(G.W)) - G.bant; ver(g.varis, { transform: 'translate(' + x + ' ' + y + ') scale(' + b + ')' });                                    // karşısı: damalı bayrak, bir kez çizilir
      if (!g.varis.firstChild) { el('path', { d: 'M0 0V-62', stroke: R.ink, 'stroke-width': 4, 'stroke-linecap': 'round' }, g.varis); el('path', { d: 'M0-62H-40V-36H0Z', fill: '#fff', stroke: R.ink, 'stroke-width': 3.5, 'stroke-linejoin': 'round' }, g.varis); el('path', { d: 'M0-62H-13V-49H0ZM-13-49H-27V-36H-13ZM-27-62H-40V-49H-27Z', fill: R.ink }, g.varis); }
      if (!D.a[AY]) g.gok.textContent = ''; else if (!g.gok.firstChild) { var r = A.sinir(G.w * .11, 14, 28); el('circle', { cx: X(G.W * .76), cy: r + 4, r: r, fill: '#8FB8EC', stroke: R.ink, 'stroke-width': 3 }, g.gok); el('path', { d: 'M-14-6Q-6-16 4-12 8-4 0 0-10 4-14-6ZM4 8Q12 2 14 8 10 16 4 8Z', transform: 'translate(' + X(G.W * .76) + ' ' + (r + 4) + ') scale(' + r / 21 + ')', fill: '#8CCB9B' }, g.gok); }
    }
    /* başa dönüp bekler: Bırakmadan önce tahmin edilsin */
    function hazir() { dokundu = true; if (kip !== null) { D.yuk[2] = kip; kip = null; g.tut[2].classList.remove('tutuldu'); } hazirla(); if (!G.w) return; P = pist(D.a); P.koy(D.x0 * G.W); Q = null; kirli = false; ver(g.kap, { opacity: 1 }); ver(g.duz, { d: '' }); once(); yolCiz(); ciz(); }
    function hazirla() { A.birak(bekle); bekle = null; gidiyor = false; kap.classList.remove('gidiyor'); if (birak) birak.textContent = 'Bırak'; }
    /* önceki deneme: yol ve başlangıç aynı, ayar başkaysa soluk kaykaycı arka kenarda birlikte gider */
    function once() { var v = !gidiyor && !!son && son.join() !== D.a.join(); g.once.g.style.display = v ? '' : 'none'; ver(g.onceYazi, { opacity: v ? 1 : 0 }); if (v) { g.once.ciz(P, G.bant); ver(g.onceYazi, { x: X(P.x), y: Math.max(G.w < 200 ? 12 : 22, Y(P.y(P.x)) - G.bant - 128 * G.f) }); } }
    function yolla(T, a) { if (a[ITME]) T.it(ITIS / (a[CANTA] ? 2 : 1), 1); T.birak(); T.yon = 0; }
    function birakla() {
      hazir(); if (son && son.join() !== D.a.join()) { Q = pist(son); Q.koy(D.x0 * G.W); yolla(Q, son); g.once.g.style.display = ''; } ver(g.onceYazi, { opacity: 0 });
      yolla(P, D.a); P.ilk = P.y(P.x); son = D.a.slice(); gidiyor = true; an = Date.now(); kap.classList.add('gidiyor'); if (birak) birak.textContent = 'Başa al';
    }
    function yuru(T, dt) {                                                      // ilk döndüğü yeri bildirir (T.don), pistten çıkanı durdurur (T.cikti)
      if (!T || !T.serbest) return; var v = T.v; T.adim(dt); if (!T.yon && Math.abs(T.v) > .05) T.yon = T.v < 0 ? -1 : 1; if (!T.don && T.yon && T.v * T.yon < 0 && v * T.yon >= 0) T.don = T.x;
      if (T.x < -.5 || T.x > G.W + .4) { T.serbest = false; T.cikti = true; }
    }
    function soyle(m) { var d = $('#duyur'); if (d) d.textContent = m; }
    B.kare = function (dt) {
      if (!G.w) return; if (kirli) { kirli = false; once(); yolCiz(); ciz(); } if (Math.abs(gen - agirlik(D.a)) > .002) { gen += (agirlik(D.a) - gen) * Math.min(1, dt * 9); ciz(); } if (!gidiyor) return;
      yuru(P, dt); yuru(Q, dt); if (Q) { g.once.ciz(Q, G.bant); if (Q.don) { Q.serbest = false; } if (Q.cikti) g.once.g.style.display = 'none'; }                                  // soluk kaykaycı ilk döndüğü yerde bekler: iki deneme yan yana görülsün
      if (P.don && !P.im) { P.im = true; var y = Y(P.y(P.don)); ver(g.duz, { d: 'M' + X(D.x0 * G.W) + ' ' + Y(P.ilk) + 'H' + (X(P.don) + (P.yon > 0 ? 26 : -26) * (G.w < 200 ? .6 : 1)) + (Math.abs(Y(P.ilk) - y) > 4 ? 'M' + (X(P.don) - 26) + ' ' + y + 'h52' : '') }); soyle('Karşıya geçemedi, geri döndü.'); }
      ciz();
      if (P.cikti && !bekle) { ver(g.kap, { opacity: 0 }); soyle(P.x > 0 ? 'Karşıya geçti.' : 'Pistin sol ucundan çıktı.'); bekle = A.sonra(1.1, hazir); } else if (!P.serbest && !bekle && !P.durdu) { P.durdu = true; soyle('Durdu.'); }
      if (!P.yon && P.serbest && Math.abs(P.v) < .02) { P.bos = (P.bos || 0) + dt; if (P.bos > .8) hazir(); }                          // düz yere konan kaykaycı kıpırdamaz
    };
    function ciz() {
      g.kisi.ciz(P); var bw = G.bk * gen, k = Math.min(1 / P.g, (G.y - 6) / G.s / P.E0 || 1), y = G.y, st = bw < 9 ? 1.5 : G.w < 200 ? 3 : 4;                                       // sütun: yüksekliği yükseklik, genişliği ağırlık, alanı enerji
      [P.pot(), P.kin(), P.isi].forEach(function (e, n) { var h = Math.max(0, e * k * G.s); y -= h; ver(g.renk[n], { x: G.sx - bw / 2, width: bw, y: y, height: h }); });
      ver(g.kutu, { d: 'M' + (G.sx - bw / 2 - st / 2) + ' ' + (G.y + st / 2) + 'V' + (y - st / 2) + 'H' + (G.sx + bw / 2 + st / 2) + 'V' + (G.y + st / 2) + 'Z', 'stroke-width': st });
    }

    /* ---- ayarlar ve sorular ---- */
    var yan = $('.ayar', kap); AYAR.forEach(function (ad, n) {
      var b = document.createElement('button'); b.type = 'button'; b.innerHTML = '<i></i><span>' + ad + '</span>'; yan.appendChild(b); dugme.push(b);
      b.onclick = function () { D.a[n] = D.a[n] ? 0 : 1; ayarYaz(); if (!G.w) return; hazir(); if (n === CANTA) { kisiKur(); ciz(); } };
    });
    function ayarYaz() { dugme.forEach(function (b, n) { b.setAttribute('aria-pressed', !!D.a[n]); }); var i = $('.ne .isi', kap); if (i) i.hidden = !D.a[SURT]; }
    if (birak) birak.onclick = function () { if (!gidiyor) birakla(); else if (Date.now() - an > 600) hazir(); };             // çift dokunuş koşuyu iptal etmesin
    B.soru = function (n) { soru = n; var s = $('.sorusu', kap), p = $('.paylas', kap); s.textContent = o.sorular[n]; if (p) p.hidden = !(o.adres && n === o.sorular.length - 1); if (G.w) B.boy(); };
    if ($('.baska', kap)) $('.baska', kap).onclick = function () { B.soru((soru + 1) % o.sorular.length); };
    if ($('.paylas', kap)) $('.paylas', kap).onclick = function () { A.kopyala(o.adres(B.yazi()), this); };

    /* ---- pistin yazısı: bağlantıya konur, açan aynı pisti görür. Beş yükseklik (üçer hane, santim), başlangıç yeri (dört hane, on binde bir), dört ayar. Eski kısa yazı da okunur (17 hane: yükseklik ikişer, yer üç hane) ---- */
    B.yazi = function () { return D.yuk.map(function (h, n) { return ('00' + Math.round((n === 2 && kip !== null ? kip : h) * 100)).slice(-3); }).join('') + ('000' + Math.round(D.x0 * 1e4)).slice(-4) + D.a.join(''); };
    B.oku = function (m) {
      if (!/^(\d{17}|\d{23})$/.test(m || '')) return false; var u = m.length > 17 ? 3 : 2, v = 5 * u; D.yuk = [0, 1, 2, 3, 4].map(function (n) { return Math.min(3, +m.substr(n * u, u) / (u > 2 ? 100 : 10)); }); D.x0 = A.sinir(+m.substr(v, u + 1) / (u > 2 ? 1e4 : 1000), .01, .99);
      D.a = AYAR.map(function (_, n) { return +m.charAt(v + u + 1 + n) ? 1 : 0; }); ayarYaz(); son = null; if (G.w) { hazir(); kisiKur(); ciz(); } return true;
    };
    /* açılışta orta tepe bir kez kıpırdar: yolun değişebildiği görülsün. Dokunan olursa kesilir */
    B.kipirda = function () { if (A.az) return; dokundu = false; var h = D.yuk[2]; A.sonra(1.3, function () { if (dokundu || gidiyor) return; kip = h; g.tut[2].classList.add('tutuldu'); A.yuru(1, function (k) { if (kip !== null) yukle(2, h + .5 * Math.sin(Math.PI * k)); }, function () { if (kip === null) return; kip = null; yukle(2, h); g.tut[2].classList.remove('tutuldu'); }); }); };
    B.birak = birakla; B.hazir = hazir; B.D = D; B.G = function () { return G; }; B.P = function () { return P; }; A.sonAlan = B; ayarYaz(); B.soru(0); return B;
  };
})();

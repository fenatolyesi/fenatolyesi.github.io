/* Tek Soru: ortak çekirdek. Her ders bir tuval sahnesi ile kısa adımlardan oluşur. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var q = new URLSearchParams(location.search);
  var S = window.S = {
    w: 0, h: 0, t: 0, i: -1,
    hiz: +(q.get('hiz') || 1),                       // yalnızca deneme için zaman çarpanı
    az: window.matchMedia('(prefers-reduced-motion: reduce)').matches
  };
  var cv = $('c'), g = cv.getContext('2d'), ders = null, zaman = [], tutlar = [], secler = [], oran = 1;

  /* ---- küçük araçlar ---- */
  S.sinir = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  S.ara = function (a, b, k) { return a + (b - a) * k; };
  S.yumusak = function (k) { k = S.sinir(k, 0, 1); return k * k * (3 - 2 * k); };
  S.yaz = function (g, s, x, y, boy, hiza, renk) {
    g.font = '400 ' + boy + 'px Lexend, "Segoe UI", sans-serif';
    g.textAlign = hiza || 'center'; g.textBaseline = 'middle'; g.fillStyle = renk; g.fillText(s, x, y);
  };
  S.daire = function (g, x, y, r, dolgu, cizgi, kalin) {
    g.beginPath(); g.arc(x, y, Math.max(0, r), 0, 6.28318530718);
    if (dolgu) { g.fillStyle = dolgu; g.fill(); }
    if (cizgi) { g.strokeStyle = cizgi; g.lineWidth = kalin || 3; g.stroke(); }
  };

  // Beyaz bayrak: öğrencinin tahmini. Bütün derslerde aynı işaret.
  S.bayrak = function (g, x, y, b, yon, ink) {
    yon = yon || 1; g.strokeStyle = ink; g.lineCap = g.lineJoin = 'round'; g.lineWidth = Math.max(3.5, b * .09);
    g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - b); g.stroke();
    g.beginPath(); g.moveTo(x, y - b); g.lineTo(x + yon * b * .6, y - b * .79); g.lineTo(x, y - b * .58); g.closePath(); g.fillStyle = '#FFFFFF'; g.fill(); g.lineWidth = Math.max(2.6, b * .065); g.stroke();
  };

  // Tahmin bir sözcük ya da küçük bir resimse: aynı beyaz bayrak, dikdörtgen kumaş
  S.pankart = function (g, x, y, b, ne, ink, yon) {
    yon = yon || 1; var soz = typeof ne === 'string', boy = soz ? Math.max(12.5, b * .3) : b * .3, en = b * .92, h = b * .56;
    if (soz) { g.font = '400 ' + boy + 'px Lexend, "Segoe UI", sans-serif'; en = g.measureText(ne).width + boy * 1.1; h = boy * 1.75; }
    var X = yon > 0 ? x : x - en; g.strokeStyle = ink; g.lineCap = g.lineJoin = 'round'; g.lineWidth = Math.max(3.5, b * .06);
    g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - b); g.stroke();
    g.beginPath(); g.rect(X, y - b, en, h); g.fillStyle = '#FFFFFF'; g.fill(); g.lineWidth = Math.max(2.6, b * .045); g.stroke();
    if (soz) S.yaz(g, ne, X + en / 2, y - b + h * .53, boy, 'center', ink); else { g.save(); ne(g, X + en / 2, y - b + h / 2, h * .5); g.restore(); }
  };
  S.ok = function (g, x1, y1, x2, y2, renk, kalin) {
    var a = Math.atan2(y2 - y1, x2 - x1), u = kalin * 2.6; g.strokeStyle = g.fillStyle = renk; g.lineWidth = kalin; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2 - Math.cos(a) * u * .8, y2 - Math.sin(a) * u * .8); g.stroke();
    g.beginPath(); g.moveTo(x2, y2); g.lineTo(x2 - Math.cos(a - .5) * u * 1.25, y2 - Math.sin(a - .5) * u * 1.25); g.lineTo(x2 - Math.cos(a + .5) * u * 1.25, y2 - Math.sin(a + .5) * u * 1.25); g.closePath(); g.fill();
  };
  S.esit = function (ink) { return function (g, x, y, r) { g.strokeStyle = ink; g.lineWidth = r * .17; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - r * .34, y - r * .17); g.lineTo(x + r * .34, y - r * .17); g.moveTo(x - r * .34, y + r * .19); g.lineTo(x + r * .34, y + r * .19); g.stroke(); }; };
  S.rasgele = function (t) { return function () { t = (t * 16807) % 2147483647; return t / 2147483647; }; };       // tekrarlanabilir rasgele sayı

  /* ---- söz: ekranda tek cümle ---- */
  var sonSoz = '';
  S.de = function (ana, yan) {
    var k = ana + '|' + (yan || ''); if (k === sonSoz) return; sonSoz = k;
    var soz = $('soz');
    soz.classList.add('sol');
    clearTimeout(S._soz);
    S._soz = setTimeout(function () { $('ana').textContent = ana; $('yan').innerHTML = yan || ''; soz.classList.remove('sol'); }, S.i < 0 || S.az ? 0 : 170);
  };

  S.sutun = function (b) { document.body.classList.toggle('sutun', b); };     // yazı dar sütunda mı
  S.yaziRengi = function (r, alt) { var s = document.documentElement.style; s.setProperty('--yazi', r); if (alt) s.setProperty('--altyazi', alt); };

  /* ---- tek düğme ---- */
  var basinca = null;
  S.dugme = function (ad, is) {
    var b = $('btn'); basinca = is || null;
    if (!ad) { b.hidden = true; return; }
    b.textContent = ad; b.hidden = false;
  };
  /* ---- iki üç seçenek: yalnızca karar vermek gerektiğinde ---- */
  S.secenek = function (liste, is) {
    var d = $('sec'); d.innerHTML = ''; d.hidden = !liste; if (!liste) return; S.dugme(null);
    liste.forEach(function (ad, i) { var b = document.createElement('button'); b.type = 'button'; b.className = 'dugme'; b.textContent = ad; b.onclick = function () { S.secenek(null); is(i); }; d.appendChild(b); });
  };
  S.devam = function (ad) { S._bitti = true; S._surek = null; S._yol = Math.max(S._yol || 0, S.t + .8); S.dugme(ad || 'Devam', function () { S.git(S.i + 1); }); };   // yeni gelen sonuç cümlesi kumandayla yanlışlıkla geçilmesin
  $('btn').addEventListener('click', function () { var f = basinca; if (f) f(); });

  /* ---- zamanlayıcı: adım değişince iptal olur ---- */
  S.sonra = function (ms, is) { zaman.push({ t: S.t + ms / 1000, is: is }); };

  /* ---- tutamak: sürüklenen her şey; klavyeyle de çalışır ---- */
  S.tut = function (o) {
    var el = document.createElement('button');
    el.type = 'button'; el.className = 'tut davet';
    el.setAttribute('aria-label', o.ad);
    if (o.cap) { el.style.width = el.style.height = o.cap + 'px'; el.style.margin = (-o.cap / 2) + 'px 0 0 ' + (-o.cap / 2) + 'px'; }
    document.body.appendChild(el);
    var T = { el: el, x: 0, y: 0, tutuldu: false, acik: true };
    var dx = 0, dy = 0;
    T.yer = function (x, y) { T.x = x; T.y = y; el.style.left = x + 'px'; el.style.top = y + 'px'; return T; };
    T.goster = function (b) { T.acik = b; el.style.display = b ? '' : 'none'; return T; };
    T.davet = function (b) { el.classList.toggle('davet', b); return T; };
    T.sil = function () { if (el.parentNode) el.parentNode.removeChild(el); };
    el.addEventListener('pointerdown', function (e) {
      if (e.button > 0) return;
      e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (x) {}
      T.tutuldu = true; el.classList.add('tutuldu'); el.classList.remove('davet');
      dx = T.x - e.clientX; dy = T.y - e.clientY; if (o.basla) o.basla();
    });
    el.addEventListener('pointermove', function (e) { if (T.tutuldu) o.cek(e.clientX + dx, e.clientY + dy); });
    var birak = function () { if (!T.tutuldu) return; T.tutuldu = false; el.classList.remove('tutuldu'); if (o.birak) o.birak(); };
    el.addEventListener('pointerup', birak); el.addEventListener('pointercancel', birak);
    el.addEventListener('keydown', function (e) {
      var k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (k && o.tus) { e.preventDefault(); e.stopPropagation(); el.classList.remove('davet'); o.tus(k[0], k[1]); }
      if ((e.key === 'Enter' || e.key === ' ') && o.gir) { e.preventDefault(); o.gir(); }
    });
    tutlar.push(T); return T;
  };
  /* ---- topuz: bir çizgi boyunca kayan tek ayar. yer() iki ucu verir: [x0, y0, x1, y1] ---- */
  S.topuz = function (o) {
    var P = { k: o.k || 0 }, ink = o.ink || '#1E2A4F', yari = function () { return 23 * Math.max(.86, S.b); };
    function koy(k, zorla) { k = S.sinir(k, o.en || 0, o.cok === undefined ? 1 : o.cok); if (k === P.k && !zorla) return; P.k = k; P.duzelt(); if (o.deg) o.deg(k); }
    P.tut = S.tut({ ad: o.ad, cap: 84, basla: o.basla, birak: function () { if (o.birak) o.birak(P.k); },
      cek: function (x, y) { var p = o.yer(), dx = p[2] - p[0], dy = p[3] - p[1]; koy(((x - p[0]) * dx + (y - p[1]) * dy) / (dx * dx + dy * dy)); },
      tus: function (dx, dy) {                                     // ok tuşu hangi yanı gösteriyorsa düğme çizgi boyunca o yana gider
        var p = o.yer(), X = p[2] - p[0], Y = p[3] - p[1], L = Math.hypot(X, Y) * .25, s = (Math.abs(X) > L ? dx * X : 0) + (Math.abs(Y) > L ? dy * Y : 0); koy(P.k + (s ? (s > 0 ? 1 : -1) : dx || -dy) * (o.adim || .04)); if (o.birak) o.birak(P.k); } });
    P.duzelt = function () { var p = o.yer(); P.tut.yer(S.ara(p[0], p[2], P.k), S.ara(p[1], p[3], P.k)); };
    P.koy = function (k) { koy(k, true); };
    P.ciz = function (g) {
      var p = o.yer(), r = yari(), X = P.tut.x, Y = P.tut.y, a = Math.atan2(p[3] - p[1], p[2] - p[0]);
      if (o.ray !== false) { g.strokeStyle = o.ray || ink; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[2], p[3]); g.stroke(); }
      if (!P.tut.acik) { if (o.sonuk) S.daire(g, X, Y, r * .5, o.sonuk); return; }
      S.daire(g, X, Y, r, '#FF7033'); g.save(); g.translate(X, Y); g.rotate(a); g.strokeStyle = o.ok || ink; g.lineWidth = Math.max(3.4, 4 * S.b); g.lineCap = g.lineJoin = 'round'; g.beginPath();
      g.moveTo(-r * .2, -r * .32); g.lineTo(-r * .52, 0); g.lineTo(-r * .2, r * .32); g.moveTo(r * .2, -r * .32); g.lineTo(r * .52, 0); g.lineTo(r * .2, r * .32); g.stroke(); g.restore();
    };
    P.duzelt(); return P;
  };
  /* ---- dokunulacak alan: seçim yapmak için ---- */
  S.sec = function (ad, is) {
    var el = document.createElement('button'); el.type = 'button'; el.className = 'sec'; el.setAttribute('aria-label', ad);
    document.body.appendChild(el); el.addEventListener('click', is);
    var A = { el: el, yer: function (x, y, w, h) { el.style.left = x + 'px'; el.style.top = y + 'px'; el.style.width = w + 'px'; el.style.height = h + 'px'; return A; }, sil: function () { if (el.parentNode) el.parentNode.removeChild(el); } };
    secler.push(A); return A;
  };
  /* ---- resimli seçenekler: turuncu yuvarlaklar içinde silüetler ---- */
  S.resimli = function (liste, is) {                             // liste: [anahtar, ad, ciz(g, x, y, r)]
    S.dugme(null); S.resimsil(); S._res = liste.map(function (o) { return { k: o[0], ciz: o[2], alan: S.sec(o[1], function () { S.resimsil(); is(o[0]); }) }; }); resYer();
  };
  S.resimsil = function () { (S._res || []).forEach(function (c) { c.alan.sil(); }); S._res = []; };
  function resYer() {
    var L = S._res || [], n = L.length, r = S.kisa ? 30 : 40 * S.sinir(S.b, .95, 1.3), ara = r * 2.6, x0 = S.dik ? S.w / 2 - (n - 1) * ara / 2 : S.sol + r;
    L.forEach(function (c, i) { c.r = r; c.x = x0 + i * ara; c.y = S.h - r - (S.kisa ? 14 : 20); c.alan.yer(c.x - r, c.y - r, 2 * r, 2 * r); c.alan.el.style.borderRadius = '50%'; });
  }
  function resCiz() { (S._res || []).forEach(function (c) { S.daire(g, c.x, c.y, c.r, '#FF7033'); g.save(); c.ciz(g, c.x, c.y, c.r); g.restore(); }); }
  // Dokunmatik tahtada uzun basış sağ tık menüsünü açar; sahnede, tutamakta ve düğmede açılmasın
  document.addEventListener('contextmenu', function (e) { var t = e.target; if (t && t.closest && t.closest('#c, .tut, .sec, button')) e.preventDefault(); });
  S.temizle = function () { tutlar.forEach(function (t) { t.sil(); }); secler.forEach(function (t) { t.sil(); }); tutlar = []; secler = []; S._res = []; };

  /* ---- adımlar ---- */
  S.git = function (i) {
    if (!ders) return;
    i = S.sinir(i, 0, ders.adimlar.length - 1);
    var a = ders.adimlar[S.i]; if (a && a.cik) a.cik();
    zaman = []; S.temizle(); S.dugme(null); S.secenek(null); $('son').hidden = true; $('son').innerHTML = '';
    S.i = i; S._n = 0; S._yol = 0; S._surek = null; S._bitti = false; S._bas = S.t; S.altta = altPay(); ders.yerles();
    Array.prototype.forEach.call($('nok').children, function (b, k) { b.className = k < i ? 'gecti' : k === i ? 'simdi' : ''; b.setAttribute('aria-current', k === i ? 'step' : 'false'); });
    try { history.replaceState(null, '', location.pathname + location.search + '#' + (i + 1)); } catch (e) {}
    ders.adimlar[i].gir();
  };
  /* Sunum kumandası ve sağ ok. Adımın "ileri" işlevi true döndürürse sonraki basışta yine o çağrılır.
     Gösteri sürerken ya da basışın sonucu beklenirken gelen basış sonraki adıma atlatmaz. */
  S.ileri = function () {
    var a = ders.adimlar[S.i], f; if (S.t < S._yol) return;
    if (!$('btn').hidden && basinca) { S._bas = S.t; basinca(); return; }
    f = a && (a.ileri || S._surek);
    if (f) { S._bas = S.t; a.ileri = S._surek = null; S.secenek(null); if (f.call(a) === true && !S._bitti) S._surek = f; return; }
    if (S.t - S._bas < 11 || S.i === ders.adimlar.length - 1) return;   // en uzun gösteri 10 saniye sürüyor
    S.git(S.i + 1);
  };
  /* Kumandayla gösteri: öğrencinin eliyle yapacağı hareketi a'dan b'ye yumuşakça oynatır, adım değişince durur */
  S.yuru = function (a, b, ms, is, bitince) {
    var n = Math.max(2, Math.round(ms / 25)); S._yol = S.t + ms / 1000;
    for (var i = 1; i <= n; i++) (function (u) { S.sonra(u * ms, function () { is(a + (b - a) * u * u * (3 - 2 * u)); if (u === 1 && bitince) bitince(); }); })(i / n);
  };

  /* ---- ders sonu ---- */
  function bag(d) {
    var b;
    if (d.video && location.protocol === 'file:') {
      // file:// sayfasında YouTube gömülü oynatıcısı "Hata 153" verir; o yüzden tek tıkla YouTube'da açılır
      b = document.createElement('a'); b.href = 'https://www.youtube.com/watch?v=' + d.video; b.target = '_blank'; b.rel = 'noopener noreferrer';
    } else { b = document.createElement('button'); b.type = 'button'; b.onclick = function () { S.ac(d); }; }
    if (d.is) { b = document.createElement('button'); b.type = 'button'; b.onclick = function () { d.is(b); }; }
    b.className = 'dugme'; b.textContent = d.ad; return b;
  }
  S.baglanti = function (d) {                                    // ders ortasında: videoyu aç, sonra devam et
    var son = $('son'), k = document.createElement('button'); son.hidden = false; son.appendChild(bag(d));
    k.type = 'button'; k.className = 'dugme ikinci'; k.textContent = 'Devam'; k.onclick = function () { S.git(S.i + 1); }; son.appendChild(k);
  };
  S.bitir = function (o) {
    var son = $('son'); son.hidden = false;
    (o.devam || []).forEach(function (d) { var b = bag(d); son.appendChild(b); if (d.is) ders.adimlar[S.i].ileri = function () { b.click(); }; });
    var a = document.createElement('a'); a.className = 'dugme' + ((o.devam || []).length ? ' ikinci' : ''); a.href = $('geri').getAttribute('href'); a.textContent = 'Başka bir soru seç'; son.appendChild(a);
  };
  S.ac = function (d) {
    var k = $('kat'), url = d.phet || ('https://www.youtube-nocookie.com/embed/' + d.video + '?autoplay=1&rel=0&playsinline=1');
    k.innerHTML = '';
    var h = document.createElement('header'), b = document.createElement('button'), s = document.createElement('span'), a = document.createElement('a');
    b.type = 'button'; b.className = 'dugme'; b.textContent = 'Derse dön'; b.onclick = S.kapat;
    s.textContent = d.baslik || ''; a.href = d.phet || ('https://www.youtube.com/watch?v=' + d.video); a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = 'Yeni sekmede aç';
    h.appendChild(b); h.appendChild(s); h.appendChild(a); k.appendChild(h);
    if (navigator.onLine === false) { var p = document.createElement('p'); p.textContent = 'İnternet bağlantısı yok. Bağlanınca yeniden dene.'; k.appendChild(p); }
    else { var f = document.createElement('iframe'); f.src = url; f.title = d.baslik || d.ad; f.allow = 'autoplay; fullscreen; encrypted-media; picture-in-picture'; f.setAttribute('allowfullscreen', ''); if (d.video) f.referrerPolicy = 'strict-origin-when-cross-origin'; var y = document.createElement('p'); y.className = 'bekle'; y.textContent = 'Yükleniyor…'; k.appendChild(y); k.appendChild(f); if (d.phet) { var t = document.createElement('p'); t.className = 'atif'; t.textContent = 'Simülasyon: PhET Interactive Simulations, University of Colorado Boulder, CC BY-NC 4.0 (https://phet.colorado.edu)'; k.appendChild(t); } }
    k.classList.add('acik'); b.focus();
  };
  S.kapat = function () { var k = $('kat'); k.classList.remove('acik'); k.innerHTML = ''; };

  /* ---- ekran ve döngü ---- */
  // Telefonda iki düğme alt alta düşer (ders sonu, iki seçenek): sahneye daha çok boşluk bırakılır
  function altPay() { var a = ders && ders.adimlar[S.i], n = S._n || (a && (a.son ? 2 : a.iki === true ? 2 : a.iki)) || 1; return S.dik && n > 1 ? 24 + n * 81 : S.kisa ? 76 : 98; }
  S.dugmeSayisi = function (n) { S._n = n; S.altta = altPay(); ders.yerles(); resYer(); };   // telefonda alt alta düşecek düğme sayısı
  function olc() {
    S.w = window.innerWidth; S.h = window.innerHeight; oran = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(S.w * oran); cv.height = Math.round(S.h * oran);
    S.dik = S.w < S.h * 1.05;                                   // dikey telefon (CSS'teki 21/20 sınırıyla aynı)
    S.kisa = !S.dik && S.h < 540;                               // yan tutulan telefon: kısa ekran (CSS'teki 539px sınırıyla aynı)
    S.ust = S.dik ? Math.max(226, S.h * .27) : S.kisa ? 128 : Math.max(150, S.h * .255);   // yazının bittiği yer
    S.altta = altPay();                                         // düğmelerin kapladığı yer
    S.sol = S.sinir(S.w * .05, 22, 76);                          // yazının sol kenarı
    S.b = S.sinir(Math.min(S.w, S.h * 1.5) / 1100, .55, 1.6);   // çizim ölçeği
    if (ders) { ders.yerles(); resYer(); }
  }
  var once = 0;
  function don(ms) {
    requestAnimationFrame(don);
    var dt = Math.min(.1, (ms - once) / 1000 || 0) * S.hiz; once = ms; S.t += dt;
    for (var i = 0; i < zaman.length; i++) if (zaman[i].t <= S.t) { var z = zaman.splice(i, 1)[0]; i--; z.is(); }
    g.setTransform(oran, 0, 0, oran, 0, 0);
    ders.ciz(g, dt); resCiz();
  }
  S.kur = function (d) {
    ders = d;
    document.documentElement.style.setProperty('--kagit', d.kagit);
    if (d.sutun) document.body.classList.add('sutun');
    if (d.yazi) document.documentElement.style.setProperty('--yazi', d.yazi);
    if (d.altyazi) document.documentElement.style.setProperty('--altyazi', d.altyazi);
    if (d.odak) document.documentElement.style.setProperty('--odak', d.odak);
    d.adimlar.forEach(function (a, i) {
      var b = document.createElement('button'); b.type = 'button'; b.innerHTML = '<i></i>'; b.setAttribute('aria-label', (i + 1) + '. adım'); b.onclick = function () { S.git(i); }; $('nok').appendChild(b);
    });
    if (window.QR) QR.dugme(function () { return '#' + (S.i + 1); });          // çocuk dersi telefonunda aynı adımdan açsın
    var basla = function () { olc(); S.git((parseInt(location.hash.slice(1), 10) || 1) - 1); requestAnimationFrame(function (ms) { once = ms; don(ms); }); };
    var hazir = false, bir = function () { if (!hazir) { hazir = true; basla(); } };
    if (document.fonts && document.fonts.load) { document.fonts.load('20px Lexend').then(bir, bir); setTimeout(bir, 900); } else bir();
    window.addEventListener('resize', olc);
    // ders açıkken aynı dersin başka adımına bağlantı gelirse (öğretmen yeni adımda QR'ı bir daha gösterdi, telefon açık sekmeyi kullandı)
    window.addEventListener('hashchange', function () { var n = parseInt(location.hash.slice(1), 10); if (!hazir || !n || n - 1 === S.i) return; S.kapat(); if (window.QR && QR.acikMi()) QR.kapat(); S.git(n - 1); });
    window.addEventListener('keydown', function (e) {
      if ($('kat').classList.contains('acik')) { if (e.key === 'Escape') S.kapat(); return; }
      if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); S.ileri(); }
      if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); S.git(S.i - 1); }
    });
  };
})();

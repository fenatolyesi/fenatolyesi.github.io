/* Serbest deneme alanının iskeleti: ekrana oturma, tutamaklar, ayar düğmeleri, Bırak / Başa al, sorular, bağlantıyla paylaşma, karekodla gelen telefon.
   Hiçbir şeye "doğru" demez, yalnız ne olduğunu gösterir. Fiziği ve çizimi ders verir:

   A.deneme({                                   // 'telefon' slaydını kurar
     ad: 'Kaykay pisti',                        // ekran okuyucu için
     sorular: ['...', ...],                     // sayısı, slayttaki data-adim ile aynı olmalı; sonuncusu "Arkadaşına ... kur" sorusudur
     kur: { it: 5, zemin: [0, 1, 2] },          // başlangıç durumu: yalnız sayılar ve sayı dizileri
     kod: [['it', 0, 10, 1], ['zemin', 0, 2, 1, 3]],   // bağlantıya yazılanlar: ad, en az, en çok, adım, (dizi ise) adet. T.koy değerleri bu adımlara oturtur
     ayar: [{ ad: 'Ay', k: 'ay' }, { ad: 'Zemin', k: 'z', sec: ['buz', 'halı'] }],     // aç kapa düğmesi ya da basınca sıradakine geçen düğme
     ses: true,                                 // alanda ses çıkaran bir şey varsa: telefonda sorunun yanına hoparlör işareti konur
     bas: 'Bırak', dur: 'Başa al',              // başlatma düğmesi; bas: null ise düğme yoktur, alan hep canlıdır
     sahne: function (T) { return { boy: f(G, svg), hazir: f(), basla: f(), kare: f(dt), ciz: f(), degis: f(ad), denetle: f(D) }; }
   }, { gorev1: { soru: '...', kur: {...}, kilit: ['zemin'] } });     // aynı alanı başka bir soruyla açan slaytlar

   T.D durum, T.G ölçüler (en, h piksel; ince: telefon; yazi: yazı boyu; r: tutamak yarıçapı), T.koy(ad, değer, sıra), T.degisti(ad), T.tut(g, o), T.tutamak(üst, o), T.gidiyor, T.bitir(), T.soyle(söz), T.kilitli(ad)
   Resmin birimi pikseldir. boy() her ölçü değişiminde boş bir svg ile çağrılır; ardından hazir() ve ciz() gelir. */
(function () {
  'use strict';
  var A = window.Sunum, R = A.renk, el = A.el, ver = A.ver, $ = A.$;
  function kopya(o) { return JSON.parse(JSON.stringify(o)); }
  function ekle() { var s = {}; Array.prototype.forEach.call(arguments, function (o) { for (var k in o) s[k] = o[k]; }); return s; }
  var OK = { dikey: 'M0-10V10M-5-5 0-11 5-5M-5 5 0 11 5 5', yatay: 'M-10 0H10M-5-5-11 0-5 5M5-5 11 0 5 5', her: 'M0-11V11M-11 0H11M-4-7 0-11 4-7M-4 7 0 11 4 7M-7-4-11 0-7 4M7-4 11 0 7 4', don: 'M8-7A10.500 10.500 0 1 0 10 3M9-13V-6H2' };

  A.tezgah = function (kap, o) {
    var S, T = { gidiyor: false, son: null }, D = T.D = kopya(o.kur), G = T.G = {}, dugme = [], soru = 0, an = 0, kip = null, dokundu = false;
    kap.innerHTML = '<div class="baslik"><h2 class="sorusu" aria-live="polite"></h2>' + (o.sorular.length > 1 ? '<button type="button" class="baska">Başka soru</button><button type="button" class="paylas" hidden>Bağlantıyı kopyala</button>' : '') + '</div><div class="cizim"><svg role="group"></svg></div><div class="dugmeler">' + (o.bas ? '<button type="button" class="birak"></button>' : '') + '<div class="ayar"></div></div>';
    if (o.ses && o.kur.ses !== 0 && A.ses && A.dene) $('.baslik', kap).appendChild(A.ses.isaret('hop'));                      // sesli alanda, karekodla gelen telefonda
    var svg = T.svg = $('.cizim svg', kap), birak = $('.birak', kap); ver(svg, { 'aria-label': o.ad }); if (birak) birak.textContent = o.bas;
    T.kilitli = function (k) { return !!o.kilit && o.kilit.indexOf(k) >= 0; };
    /* parmağın resimdeki yeri: alan yan çevrilmişse (dik telefon) eksenler yer değiştirir */
    T.nokta = function (e) { var k = svg.getBoundingClientRect(); return A.yan ? { x: e.clientY - k.top, y: k.right - e.clientX } : { x: e.clientX - k.left, y: e.clientY - k.top }; };

    /* ---- durum: değerler kodun adımlarına oturur, böylece bağlantıyı açan tıpatıp aynısını görür ---- */
    function alan(k) { return o.kod.filter(function (q) { return q[0] === k; })[0]; }
    function otur(q, v) { return Math.round((q[1] + Math.round((A.sinir(v, q[1], q[2]) - q[1]) / q[3]) * q[3]) * 1e6) / 1e6; }
    T.koy = function (k, v, i) { var q = alan(k); if (q) v = otur(q, v); if (i === undefined) { if (D[k] === v) return false; D[k] = v; } else { if (D[k][i] === v) return false; D[k][i] = v; } return true; };
    T.degisti = function (k) { if (S.degis) S.degis(k); ayarYaz(); if (o.bas) T.hazir(); else ciz(); };
    function hane(q) { return String(Math.round((q[2] - q[1]) / q[3])).length; }
    T.yazi = function () { return o.kod.map(function (q) { var n = hane(q), y = function (v) { return ('000000' + Math.round((v - q[1]) / q[3])).slice(-n); }; return q[4] ? D[q[0]].map(y).join('') : y(D[q[0]]); }).join(''); };
    T.oku = function (m) {
      var i = 0, Y = {}, iyi = /^\d+$/.test(m || ''); o.kod.forEach(function (q) { var n = hane(q), al = function () { var v = q[1] + +m.substr(i, n) * q[3]; i += n; if (!(v <= q[2] + 1e-9)) iyi = false; return otur(q, v); }; if (iyi) { if (q[4]) { Y[q[0]] = []; for (var j = 0; j < q[4]; j++) Y[q[0]].push(al()); } else Y[q[0]] = al(); } });
      if (!iyi || i !== m.length || (S.denetle && S.denetle(Y) === false)) return false; for (var k in Y) D[k] = Y[k]; T.son = null; ayarYaz(); if (S.degis) S.degis(''); if (G.en) T.hazir(); return true;
    };

    /* ---- ölçü ---- */
    T.boy = function () {
      A.sonAlan = T; if (A.dene) { A.yan = innerHeight > innerWidth && innerWidth < 700; ver(kap, { style: A.yan ? 'width:' + innerHeight + 'px;height:' + innerWidth + 'px;left:' + innerWidth + 'px;top:0;transform-origin:0 0;transform:rotate(90deg)' : 'width:' + innerWidth + 'px;height:' + innerHeight + 'px;left:0;top:0' }); }
      var k = svg.parentNode; if (k.clientWidth !== G.en || k.clientHeight !== G.h) sigdir(); var en = k.clientWidth, h = k.clientHeight; if (!en || !h || (en === G.en && h === G.h)) return;
      for (var a in G) delete G[a]; G.en = en; G.h = h; G.ince = en < 900 || h < 300; G.yazi = A.dene ? A.sinir(Math.min(en * .021, kap.clientHeight * .045), 14, 30) : Math.max(14, 2.05 * Math.min(innerWidth * .01, innerHeight * .0186)); G.r = A.sinir(Math.min(en * .017, h * .05), 15, 25); G.kalin = G.ince ? 3.5 : 5;
      svg.textContent = ''; ver(svg, { viewBox: '0 0 ' + en + ' ' + h }); S.boy(G, svg); T.hazir();
    };

    /* ---- tutmak ---- */
    T.tut = function (g, p) {
      return A.tut(svg, g, { ad: p.ad, nokta: T.nokta, esik: p.esik === undefined ? (G.ince ? 5 : 8) : p.esik, al: function (x, y) { dokundu = true; kipBitir(); if (T.gidiyor && !p.canli) T.hazir(); if (p.al) p.al(x, y); }, cek: p.cek, tus: p.tus || function () {}, koy: p.koy });
    };
    /* beyaz yuvarlak tutamak: tutulurken turuncu olur. p.yon: dikey, yatay, her, don. Dönen: { g, yer(x, y) } */
    T.tutamak = function (ust, p) {
      var g = el('g', { 'class': 'tutamak' }, ust), r = p.r || G.r; el('circle', { r: Math.max(r + 8, 25), fill: 'transparent', 'class': 'bos' }, g); el('circle', { r: r, stroke: R.ink, 'stroke-width': G.ince ? 2.5 : 4 }, g);
      el('path', { d: OK[p.yon || 'her'], transform: 'scale(' + r / 20 + ')', fill: 'none', stroke: R.ink, 'stroke-width': 3.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g); T.tut(g, p);
      return { g: g, yer: function (x, y) { ver(g, { transform: 'translate(' + x + ' ' + y + ')' }); } };
    };

    /* ---- başlatma ---- */
    function ciz() { if (G.en && S.ciz) S.ciz(); }
    function yazBirak() { kap.classList.toggle('gidiyor', T.gidiyor); if (birak) birak.textContent = T.gidiyor ? (o.dur || 'Başa al') : o.bas; }
    T.hazir = function () { dokundu = true; T.gidiyor = false; yazBirak(); if (!G.en) return; if (S.hazir) S.hazir(); ciz(); };
    T.basla = function () { if (T.gidiyor || !G.en) return; kipBitir(); T.hazir(); T.gidiyor = true; an = Date.now(); yazBirak(); if (S.basla) S.basla(); T.son = kopya(D); };      // basla() içinde T.son bir önceki denemenin ayarlarıdır
    T.bitir = T.hazir;
    T.kare = function (dt) { if (G.en && S.kare) S.kare(dt); };
    if (birak) birak.onclick = function () { if (!T.gidiyor) T.basla(); else if (Date.now() - an > 600) T.hazir(); };                                        // çift dokunuş denemeyi iptal etmesin
    T.soyle = function (m) { var d = $('#duyur'); if (d) d.textContent = m; };

    /* ---- ayarlar ve sorular ---- */
    (o.ayar || []).forEach(function (q) {
      var b = document.createElement('button'); b.type = 'button'; b.innerHTML = q.sec ? '<span></span>' : '<i></i><span></span>'; $('.ayar', kap).appendChild(b); dugme.push([b, q]); if (T.kilitli(q.k)) b.hidden = true;
      b.onclick = function () { kipBitir(); dokundu = true; D[q.k] = q.sec ? (D[q.k] + 1) % q.sec.length : D[q.k] ? 0 : 1; T.degisti(q.k); };
    });
    function ayarYaz() { dugme.forEach(function (p) { var b = p[0], q = p[1]; if (q.sec) $('span', b).innerHTML = q.ad + ': <b>' + q.sec[D[q.k]] + '</b>'; else { $('span', b).textContent = q.ad; b.setAttribute('aria-pressed', !!D[q.k]); } }); }
    T.ayarYaz = ayarYaz;
    /* soru tek satıra sığsın: sığmazsa yazısı biraz küçülür. İkinci satır alanı küçültür, süren denemeyi bozardı */
    function sigdir() { var s = $('.sorusu', kap); s.style.fontSize = ''; if (!s.offsetHeight) return; var b = parseFloat(getComputedStyle(s).fontSize), en = Math.max(16, b * .66); while (b > en && s.offsetHeight > b * 1.7) { b -= .5; s.style.fontSize = b + 'px'; } }
    T.soru = function (n) { soru = n; $('.sorusu', kap).textContent = o.sorular[n]; var p = $('.paylas', kap); if (p) p.hidden = !(o.adres && n === o.sorular.length - 1); if (G.en) { sigdir(); T.boy(); } };
    if ($('.baska', kap)) $('.baska', kap).onclick = function () { T.soru((soru + 1) % o.sorular.length); };
    if ($('.paylas', kap)) $('.paylas', kap).onclick = function () { A.kopyala(o.adres(T.yazi()), this); };

    /* açılışta bir şey bir kez kıpırdar: neyin değişebildiği görülsün. f(k): k 0'dan 1'e çıkıp 0'a iner; dokunan olursa kesilir */
    function kipBitir() { if (!kip) return; var f = kip; kip = null; f(0); }
    T.kipirda = function (f) { if (A.az) return; dokundu = false; A.sonra(1.3, function () { if (dokundu || T.gidiyor) return; kip = f; A.yuru(1.1, function (k) { if (kip) f(Math.sin(Math.PI * k)); }, kipBitir); }); };
    T.kipBitir = kipBitir;

    S = o.sahne(T, o); ayarYaz(); T.soru(0); A.sonAlan = T; return T;
  };

  /* ---- slaytlar: 'telefon' (tahtada önce karekod, sonra aynı alan büyük; karekodla gelende yalnız alan) ve aynı alanı kullanan görevler ---- */
  A.deneme = function (o, gorevler) {
    gorevler = gorevler || {};
    A.sahne('telefon', function (kok) {
      var kare = $('.qr', kok), davet = $('.davet', kok), kap = $('.alan', kok), acildi = false, s = location.search, m = /[?&]dene=(\d+)/.exec(s), q = /&gorev=([a-z]+)/.exec(s), gv = m && q && gorevler[q[1]], web = window.QR && QR.adres('__AD__', '');
      if (web && !A.dene) { kare.innerHTML = QR.svg(QR.adres('__AD__', '?dene#telefon')) + '<p></p>'; QR.yaz($('p', kare), '__DENE__'); }
      var T = A.tezgah(kap, gv ? ekle(o, gv, { kur: ekle(o.kur, gv.kur), sorular: [gv.soru] }) : ekle(o, { adres: web ? function (y) { return QR.adres('__AD__', '?dene=' + y + '#telefon'); } : null }));
      if (m && T.oku(m[1])) T.soru(gv ? 0 : o.sorular.length - 1); else m = null;
      return {
        boy: function () { var v = A.dene || (A.k > 0 && !A.dar()); kap.hidden = !v; davet.hidden = v; if (v) T.boy(); }, kare: function (dt) { if (!kap.hidden) T.kare(dt); }, cik: function () { T.kipBitir(); T.hazir(); },
        git: function (k) { T.kipBitir(); if (!A.dene && k) T.soru(k - 1); if (!kap.hidden && !acildi) { acildi = true; if (!m && o.kipirda) T.kipirda(o.kipirda(T)); } }
      };
    });
    Object.keys(gorevler).forEach(function (ad) {
      A.sahne(ad, function (kok) {
        var gv = gorevler[ad], davet = $('.davet', kok), kap = $('.alan', kok), T = A.tezgah(kap, ekle(o, gv, { kur: ekle(o.kur, gv.kur), sorular: [gv.soru] })); $('a', davet).href = '?dene=' + T.yazi() + '&gorev=' + ad + '#telefon';
        return { boy: function () { var v = !A.dar(); kap.hidden = !v; davet.hidden = v; if (v) T.boy(); }, kare: function (dt) { if (!kap.hidden) T.kare(dt); }, cik: function () { T.hazir(); } };
      });
    });
  };
})();

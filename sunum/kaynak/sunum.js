/* Sunum motoru: sırayla ilerleyen slaytlar; altta Geri, ders yolu ve Devam.
   Slayt: <section class="slayt" id="ad" data-bolum="0" data-adim="2">. data-adim, slaytın içinde Devam ile açılan parça sayısıdır.
   data-k="1" yazan öğe birinci Devam'da görünür (yeri baştan ayrılır), data-yalniz="0 1" yalnız o parçalarda durur. Sonu -dar olanlar (data-adim-dar) telefonda geçerlidir. Sahne: Sunum.sahne('ad', function (kok, A) { return { git: function (k, canli) {}, kare: function (dt) {}, boy: function () {}, cik: function () {} }; }) */
(function () {
  'use strict';
  var A = window.Sunum = { i: -1, k: 0 }, L = [], kurulu = {}, tarif = {}, once = 0, $ = function (s, k) { return (k || document).querySelector(s); }, $$ = function (s, k) { return Array.prototype.slice.call((k || document).querySelectorAll(s)); };
  A.$ = $; A.$$ = $$;
  A.az = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  A.sinir = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  A.yumusak = function (k) { k = A.sinir(k, 0, 1); return k * k * (3 - 2 * k); };
  A.dik = function () { return innerWidth < 700 && innerHeight > innerWidth; };
  A.dar = function () { return A.dik() || innerHeight < 440; };                                     // sunum.css'teki telefon kurallarıyla aynı
  A.dene = /[?&]dene/.test(location.search);                                                        // karekodla gelen çocuk: yalnız deneme alanı açılır, ders yolu ve alt satır yoktur
  A.kopyala = function (m, b) { if (window.QR) QR.kopyala(m, b); };
  A.sahne = function (ad, kur) { tarif[ad] = kur; };

  /* ---- zaman: slayt değişince bekleyen işler düşer ---- */
  var isler = [];
  A.sonra = function (s, f) { var o = { t: s, f: f }; isler.push(o); return o; };
  A.yuru = function (s, f, bitti) { var o = { t: 0, s: s, y: f, f: bitti }; isler.push(o); f(0); return o; };        // f(0..1) s saniyede
  A.birak = function (o) { isler = isler.filter(function (x) { return x !== o; }); };

  function sahneAc(s) { var ad = s.id; if (!kurulu[ad] && tarif[ad]) kurulu[ad] = tarif[ad](s, A) || {}; return kurulu[ad] || {}; }

  A.git = function (i, k, canli) {
    if (A.dene) { i = A.adla('telefon'); k = 'son'; } i = A.sinir(i, 0, L.length - 1); var s = L[i], son = parca(s), yeni = i !== A.i;
    k = k === 'son' ? son : A.sinir(k || 0, 0, son); if (yeni || !s.hasAttribute('data-surer')) isler = [];     // data-surer: çocuğun başlattığı hareket Devam'a basılınca yarım kalmasın
    if (yeni && A.i >= 0) { var e = L[A.i], es = kurulu[e.id]; if (es && es.cik) es.cik(); if (A.ses) A.ses.sus(); e.classList.remove('acik'); e.setAttribute('aria-hidden', 'true'); e.inert = true; }
    A.i = i; A.k = k; document.body.setAttribute('data-slayt', s.id); document.body.classList.toggle('koyu', s.classList.contains('koyu'));
    s.classList.add('acik'); s.removeAttribute('aria-hidden'); s.inert = false;
    $$('[data-k]', s).forEach(function (o) { o.classList.toggle('gizli', +o.getAttribute('data-k') > k); });
    $$('[data-yalniz]', s).forEach(function (o) { o.hidden = o.getAttribute('data-yalniz').split(' ').indexOf(String(k)) < 0; });
    A.bekler = null; yolYaz(s);
    var h = sahneAc(s), olcu = innerWidth + 'x' + innerHeight; if (h.boy && (yeni || h._olcu !== olcu || s.classList.contains('pistli'))) { h._olcu = olcu; h.boy(); }      // aynı ekranda Devam'a basılınca resim baştan kurulmaz: Çocuğun ayarı ve süren hareket durur
    if (h.git) h.git(k, !!canli);
    $('#geri').disabled = i === 0 && k === 0; $('#devam').disabled = i === L.length - 1 && k === son;
    $('#devam span').textContent = (A.dar() && s.getAttribute('data-devam' + k + '-dar')) || s.getAttribute('data-devam' + k) || s.getAttribute('data-devam') || 'Devam';
    try { history.replaceState(null, '', location.pathname + location.search + '#' + s.id); } catch (x) {}
    if (yeni) { s.scrollTop = 0; $('#duyur').textContent = (($('h1,h2', s) || {}).textContent || ''); }
  };
  function parca(s) { var d = A.dar() && s.getAttribute('data-adim-dar'); return +(d || s.getAttribute('data-adim')) || 0; }
  /* Sonuç deneyden önce görünmesin: sahne A.beklet() derse bu parçanın sözü saklanır, A.goster() hareket bitince açar. Beklerken Devam'a basılırsa önce söz açılır */
  A.beklet = function () {
    var g = $$('[data-k="' + A.k + '"]', L[A.i]); if (!g.length) return; g.forEach(function (o) { o.classList.add('gizli'); });
    A.bekler = function () { A.bekler = null; g.forEach(function (o) { o.classList.remove('gizli'); }); };
  };
  A.goster = function () { if (A.bekler) A.bekler(); };
  A.ileri = function () { if (A.dene) return; if (A.bekler) A.bekler(); else if (A.k < parca(L[A.i])) A.git(A.i, A.k + 1, true); else if (A.i < L.length - 1) A.git(A.i + 1, 0, true); };
  A.geri = function () { if (A.dene) return; if (A.k > 0) A.git(A.i, A.k - 1); else if (A.i > 0) A.git(A.i - 1, 'son'); };
  A.adla = function (ad) { for (var i = 0; i < L.length; i++) if (L[i].id === ad) return i; return -1; };

  /* ---- ders yolu ---- */
  function yolYaz(s) {
    var b = +s.getAttribute('data-bolum');
    $$('#yol button').forEach(function (d, n) { d.className = n < b ? 'gecti' : n === b ? 'simdi' : ''; if (n === b) d.setAttribute('aria-current', 'step'); else d.removeAttribute('aria-current'); });
  }

  /* ---- döngü ---- */
  function don(ms) {
    var dt = Math.min(.05, (ms - once) / 1000 || 0); once = ms;
    isler.slice().forEach(function (o) {
      if (isler.indexOf(o) < 0) return; o.t += o.y ? dt : -dt;
      if (o.y) { var q = Math.min(1, o.t / o.s); o.y(q); if (q >= 1) { A.birak(o); if (o.f) o.f(); } } else if (o.t <= 0) { A.birak(o); o.f(); }
    });
    var h = kurulu[L[A.i].id]; if (h && h.kare) h.kare(dt);
    requestAnimationFrame(don);
  }

  function tamEkran() { var d = document, e = d.documentElement; if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d); else { var f = e.requestFullscreen || e.webkitRequestFullscreen; if (f) f.call(e); } }

  A.basla = function (o) {
    L = $$('.slayt'); L.forEach(function (s) { s.setAttribute('aria-hidden', 'true'); s.inert = true; });
    o.yol.forEach(function (ad, n) {
      var b = document.createElement('button'); b.type = 'button'; b.innerHTML = '<i></i><span>' + ad + '</span>';
      b.onclick = function () { for (var j = 0; j < L.length; j++) if (+L[j].getAttribute('data-bolum') === n) { A.git(j, 0, true); return; } }; $('#yol').appendChild(b);
    });
    document.body.classList.toggle('dene', A.dene);
    $('#devam').onclick = A.ileri; $('#geri').onclick = A.geri; if ($('#tam')) $('#tam').onclick = tamEkran;
    if (window.QR && QR.adres(o.dosya)) { $('#qrd').hidden = false; $('#qrd').onclick = function () { QR.ac(o.dosya, '?dene#telefon', 'Derse dön', o.dosya.replace('.html', '-dene.html')); }; }
    addEventListener('keydown', function (e) {
      if (window.QR && QR.acikMi()) return; if ($('#kat').classList.contains('acik')) { if (e.key === 'Escape') A.kapat(); return; }
      if (e.ctrlKey || e.metaKey || e.altKey) return; var t = e.target, tut = t && t.getAttribute && t.getAttribute('role') === 'slider';
      if (e.key === 'PageDown' || (!tut && e.key === 'ArrowRight') || (e.key === ' ' && !(t && t.closest && t.closest('button,a,[role=slider]')))) { e.preventDefault(); A.ileri(); }
      else if (e.key === 'PageUp' || (!tut && e.key === 'ArrowLeft')) { e.preventDefault(); A.geri(); }
      else if (e.key === 'f' || e.key === 'F') tamEkran();
      else if ((e.key === 'q' || e.key === 'Q') && !A.dene && !$('#qrd').hidden) $('#qrd').click();
    });
    var boyut = innerWidth + 'x' + innerHeight; addEventListener('resize', function () { var y = innerWidth + 'x' + innerHeight; if (y === boyut) return; boyut = y; A.git(A.i, Math.min(A.k, parca(L[A.i]))); });
    addEventListener('hashchange', function () { var n = A.adla(location.hash.slice(1)); if (n >= 0 && n !== A.i) A.git(n, 0); });
    var bas = function () { if (A.i >= 0) return; A.git(Math.max(0, A.adla(location.hash.slice(1)))); requestAnimationFrame(function (ms) { once = ms; don(ms); }); };
    if (document.fonts && document.fonts.ready) { document.fonts.ready.then(bas, bas); setTimeout(bas, 900); } else bas();
  };

  /* ---- PhET ve video katmanı ---- */
  A.ac = function (d) {
    var k = $('#kat'), web = /^https?:$/.test(location.protocol);
    if (d.video && !web) { window.open('https://www.youtube.com/watch?v=' + d.video, '_blank', 'noopener'); return; }       // çift tıkla açılan sayfada YouTube oynatıcısı çalışmaz
    k.innerHTML = '<header><button type="button" class="dugme">Derse dön</button><span></span><a target="_blank" rel="noopener noreferrer">Yeni sekmede aç</a></header><p class="bekle">Yükleniyor…</p>';
    $('span', k).textContent = d.baslik; $('a', k).href = d.phet || 'https://www.youtube.com/watch?v=' + d.video; $('button', k).onclick = A.kapat;
    if (navigator.onLine === false) $('p', k).textContent = 'İnternet bağlantısı yok. Bağlanınca yeniden dene.';
    else { var f = document.createElement('iframe'); f.src = d.phet || 'https://www.youtube-nocookie.com/embed/' + d.video + '?autoplay=1&rel=0&playsinline=1'; f.title = d.baslik; f.allow = 'autoplay; fullscreen; encrypted-media'; if (d.video) f.referrerPolicy = 'strict-origin-when-cross-origin'; k.appendChild(f); }
    if (d.phet) { var a = document.createElement('footer'); a.textContent = 'Simülasyon: PhET Interactive Simulations, University of Colorado Boulder, CC BY-NC 4.0 (https://phet.colorado.edu)'; k.appendChild(a); }
    k.classList.add('acik'); $('button', k).focus();
  };
  A.kapat = function () { var k = $('#kat'); k.classList.remove('acik'); k.innerHTML = ''; };
})();

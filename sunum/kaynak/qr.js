/* QR: dersi telefonda açtıran kare. Derslerin ve düz sayfaların ortak parçası.
   Kare tarayıcıda, sayfanın kendi adresinden üretilir. Hiçbir servise bağlı değildir, süresi dolmaz. */
(function () {
  'use strict';
  var SITE = '__SITE__';                                          // site.txt'teki yayın adresi; yalnız dosya çift tıkla açılınca gerekir

  /* ---- karekod: ISO 18004, bayt kipi, M düzeyi (yüzde 15 onarım), sürüm 1-9 ---- */
  var HK = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22], BLOK = [0, 1, 1, 1, 2, 2, 4, 4, 4, 5];   // blok başına onarım baytı, blok sayısı
  function yer(v) { var a = v < 2 ? 0 : v < 7 ? 2 : 3; return (16 * v + 128) * v + 64 - (a ? (25 * a - 10) * a - 55 : 0) - (v > 6 ? 36 : 0); }   // veri modülü sayısı
  function kere(a, b) { var z = 0; for (var i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 285); z ^= ((b >>> i) & 1) * a; } return z & 255; }     // GF(256)
  function onar(veri, n) {                                        // Reed-Solomon kalanı
    var u = [], k = 1, i, j, c = []; for (i = 0; i < n; i++) { u.push(i === n - 1 ? 1 : 0); c.push(0); }
    for (i = 0; i < n; i++) { for (j = 0; j < n; j++) { u[j] = kere(u[j], k); if (j + 1 < n) u[j] ^= u[j + 1]; } k = kere(k, 2); }
    veri.forEach(function (b) { var f = b ^ c.shift(); c.push(0); for (var q = 0; q < n; q++) c[q] ^= kere(u[q], f); }); return c;
  }
  var MASKE = [function (x, y) { return (x + y) % 2; }, function (x, y) { return y % 2; }, function (x) { return x % 3; }, function (x, y) { return (x + y) % 3; }, function (x, y) { return (Math.floor(x / 3) + Math.floor(y / 2)) % 2; },
    function (x, y) { return x * y % 2 + x * y % 3; }, function (x, y) { return (x * y % 2 + x * y % 3) % 2; }, function (x, y) { return ((x + y) % 2 + x * y % 3) % 2; }];
  function kod(metin) {
    var B = [], s = unescape(encodeURIComponent(metin)), v, i, j, k, x, y;
    for (i = 0; i < s.length; i++) B.push(s.charCodeAt(i));
    for (v = 1; v < 10; v++) if (B.length + 2 <= (yer(v) >> 3) - HK[v] * BLOK[v]) break;
    if (v > 9) return null;
    var bit = [], ekle = function (d, n) { while (n--) bit.push((d >>> n) & 1); }, top = yer(v) >> 3, sig = top - HK[v] * BLOK[v], N = 17 + 4 * v;
    ekle(4, 4); ekle(B.length, 8); B.forEach(function (b) { ekle(b, 8); }); ekle(0, Math.min(4, sig * 8 - bit.length)); while (bit.length % 8) bit.push(0);
    for (i = 0; bit.length < sig * 8; i++) ekle(i % 2 ? 17 : 236, 8);
    var D = []; for (i = 0; i < bit.length; i += 8) { for (k = 0, j = 0; j < 8; j++) k = k * 2 + bit[i + j]; D.push(k); }
    // bloklara böl, her birine onarım baytı ekle, sırayla dağıt
    var nb = BLOK[v], kisa = nb - top % nb, boy = Math.floor(top / nb) - HK[v], P = [], son = [];
    for (i = 0, k = 0; i < nb; i++) { var d = D.slice(k, k += boy + (i < kisa ? 0 : 1)); P.push({ d: d, e: onar(d, HK[v]) }); }
    for (i = 0; i <= boy; i++) P.forEach(function (p) { if (i < p.d.length) son.push(p.d[i]); });
    for (i = 0; i < HK[v]; i++) P.forEach(function (p) { son.push(p.e[i]); });
    // değişmeyen desenler
    var M = [], F = []; for (y = 0; y < N; y++) { M.push([]); F.push([]); for (x = 0; x < N; x++) { M[y].push(0); F[y].push(0); } }
    var koy = function (x, y, b) { if (x >= 0 && y >= 0 && x < N && y < N) { M[y][x] = b ? 1 : 0; F[y][x] = 1; } };
    for (i = 0; i < N; i++) { koy(6, i, i % 2 === 0); koy(i, 6, i % 2 === 0); }
    [[3, 3], [N - 4, 3], [3, N - 4]].forEach(function (c) { for (var a = -4; a < 5; a++) for (var b = -4; b < 5; b++) { var u = Math.max(Math.abs(a), Math.abs(b)); koy(c[0] + a, c[1] + b, u !== 2 && u !== 4); } });
    var h = v < 2 ? [] : v < 7 ? [6, N - 7] : [6, (N - 1) / 2, N - 7];
    h.forEach(function (a, i) { h.forEach(function (b, j) { if ((!i && !j) || (!i && j === h.length - 1) || (i === h.length - 1 && !j)) return; for (var p = -2; p < 3; p++) for (var q = -2; q < 3; q++) koy(a + p, b + q, Math.max(Math.abs(p), Math.abs(q)) !== 1); }); });
    var bicim = function (m) {                                    // onarım düzeyi ve maske numarası
      var r = m, i; for (i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 1335); var b = ((m << 10) | r) ^ 21522, g = function (i) { return (b >>> i) & 1; };
      for (i = 0; i < 6; i++) koy(8, i, g(i)); koy(8, 7, g(6)); koy(8, 8, g(7)); koy(7, 8, g(8)); for (i = 9; i < 15; i++) koy(14 - i, 8, g(i));
      for (i = 0; i < 8; i++) koy(N - 1 - i, 8, g(i)); for (i = 8; i < 15; i++) koy(8, N - 15 + i, g(i)); koy(8, N - 8, 1);
    };
    bicim(0);
    if (v > 6) { var r = v; for (i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 7973); var b = (v << 12) | r; for (i = 0; i < 18; i++) { x = N - 11 + i % 3; y = Math.floor(i / 3); koy(x, y, (b >>> i) & 1); koy(y, x, (b >>> i) & 1); } }
    // veriyi zikzak yerleştir
    i = 0; for (var sag = N - 1; sag > 0; sag -= 2) { if (sag === 6) sag = 5; for (k = 0; k < N; k++) for (j = 0; j < 2; j++) { x = sag - j; y = ((sag + 1) & 2) ? k : N - 1 - k; if (!F[y][x]) { M[y][x] = i < son.length * 8 ? (son[i >> 3] >>> (7 - (i & 7))) & 1 : 0; i++; } } }
    // en okunur maskeyi seç
    var uygula = function (m) { for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) if (!F[y][x] && MASKE[m](x, y) === 0) M[y][x] ^= 1; };
    var ceza = function () {
      var c = 0, kara = 0, x, y; for (y = 0; y < N; y++) { for (var t = 0; t < 2; t++) { var say = 0, onceki = -1, dizi = ''; for (x = 0; x < N; x++) { var z = t ? M[x][y] : M[y][x]; if (z === onceki) say++; else { say = 1; onceki = z; } if (say === 5) c += 3; else if (say > 5) c++; dizi += z; } c += 40 * ((dizi + '0000').split('10111010000').length + ('0000' + dizi).split('00001011101').length - 2); } }
      for (y = 0; y < N; y++) for (x = 0; x < N; x++) { kara += M[y][x]; if (x && y && M[y][x] === M[y - 1][x] && M[y][x] === M[y][x - 1] && M[y][x] === M[y - 1][x - 1]) c += 3; }
      return c + 10 * Math.floor(Math.abs(kara * 20 - N * N * 10) / (N * N));
    };
    var en = 0, enc = 1e9; for (i = 0; i < 8; i++) { uygula(i); bicim(i); var cz = ceza(); if (cz < enc) { enc = cz; en = i; } uygula(i); }
    uygula(en); bicim(en); return { n: N, surum: v, maske: en, v: function (x, y) { return M[y][x]; } };
  }
  function svg(metin) {                                           // çevresinde dört modül beyaz pay; kamera onsuz bulamaz
    var K = kod(metin), d = '', x, y, a; if (!K) return '';
    for (y = 0; y < K.n; y++) for (x = 0; x < K.n; x++) if (K.v(x, y)) { a = x; while (x + 1 < K.n && K.v(x + 1, y)) x++; d += 'M' + (a + 4) + ' ' + (y + 4) + 'h' + (x - a + 1) + 'v1h-' + (x - a + 1) + 'z'; }
    return '<svg viewBox="0 0 ' + (K.n + 8) + ' ' + (K.n + 8) + '" shape-rendering="crispEdges" role="img" aria-label="Karekod"><path fill="#fff" d="M0 0h' + (K.n + 8) + 'v' + (K.n + 8) + 'H0z"/><path fill="#0B1228" d="' + d + '"/></svg>';
  }

  /* ---- adres: sayfanın kendi adresi; dosyadan açıldıysa yayın adresi ---- */
  var web = /^https?:$/.test(location.protocol), kok = web ? location.origin + location.pathname.replace(/[^\/]*$/, '') : SITE.indexOf('http') === 0 ? SITE.replace(/\/*$/, '/') : '';
  function adres(dosya, ek) { return kok ? kok + (dosya === 'index.html' ? '' : dosya) + (ek || '') : ''; }
  function kisa(dosya) { return kok.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '') + (dosya === 'index.html' ? '' : '/' + dosya.replace(/\.html$/, '')); }
  function yaz(el, dosya) { var m = kisa(dosya), i = m.lastIndexOf('/') + 1; el.textContent = m.slice(0, i); el.appendChild(document.createElement('wbr')); el.appendChild(document.createTextNode(m.slice(i))); }   // sığmazsa sözcüğün ortasından değil, eğik çizgiden sonra bölünür
  function dosya() { var d = decodeURIComponent(location.pathname.split('/').pop()) || 'index.html'; return /\.html$/.test(d) ? d : d + '.html'; }

  /* ---- katman ---- */
  var IKON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4z"/><path d="M14.500 14.500h.01M20 14.500v2.500M17.200 17.200h.01M14.500 20h2.700M20 20h.01"/></svg>';
  var el = null, onceki = null;
  function stil() {
    if (document.getElementById('qrs')) return; var s = document.createElement('style'); s.id = 'qrs';
    s.textContent = '#qrk{position:fixed;left:0;top:0;right:0;bottom:0;z-index:30;background:#0F1733;color:#F4F7FF;display:flex;flex-direction:column;font-family:"Merriweather Sans","Segoe UI",system-ui,sans-serif}' +
      '#qrk header{padding:10px 12px;min-height:66px}#qrk button{font:inherit;border:0;cursor:pointer;background:#FF7033;color:#1E2A4F;border-radius:12px;min-height:46px;padding:.4em 1.1em;font-size:17px}#qrk button:focus-visible{outline:4px solid #fff;outline-offset:3px}' +
      '#qrk main{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;gap:clamp(28px,5.5vw,96px);padding:0 5vw 30px}' +
      '#qrk .kare{flex:none;width:min(48vw,100vh - 128px);height:min(48vw,100vh - 128px);background:#fff;border-radius:22px;padding:10px;overflow:hidden}#qrk .kare svg{display:block;width:100%;height:100%}' +
      '#qrk .soz{max-width:19em;font-size:clamp(17px,min(1.9vw,3.2vh),44px);line-height:1.45}#qrk h2{font:inherit;font-size:2em;line-height:1.16;letter-spacing:-.02em;margin-bottom:.4em}#qrk .adr{margin-top:1.500em;opacity:.8;font-size:.86em}#qrk .adr b{display:block;font:inherit;font-weight:700;font-size:1.36em;line-height:1.3;color:#fff;overflow-wrap:anywhere;user-select:text;-webkit-user-select:text}' +
      '#qrk .kop{margin-top:1.600em;font-size:1em;min-height:54px;border-radius:14px}#qrk .soh{margin-top:.7em;font-size:.8em;opacity:.8}' +
      '@media (max-aspect-ratio:21/20){#qrk main{flex-direction:column;justify-content:flex-start;gap:24px;padding:0 22px 22px;overflow:auto}#qrk .kare{width:min(88vw,56vh);height:min(88vw,56vh)}#qrk .soz{max-width:24em}#qrk h2{font-size:1.700em}#qrk .adr{margin-top:.9em}#qrk .kop{margin-top:1em}}';
    document.head.appendChild(s);
  }
  function kopyala(m, b) {
    var ad = b.getAttribute('data-ad') || b.textContent; b.setAttribute('data-ad', ad); var oldu = function () { b.textContent = 'Kopyalandı'; setTimeout(function () { b.textContent = ad; }, 2200); };
    var eski = function () { var t = document.createElement('textarea'); t.value = m; t.style.position = 'fixed'; t.style.opacity = 0; document.body.appendChild(t); t.select(); try { if (document.execCommand('copy')) oldu(); } catch (e) {} t.remove(); b.focus(); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(m).then(oldu, eski); else eski();
  }
  function ac(d, ek, baslik, elle) {                                // elle: yazılacak kısa adres kareninkinden farklı bir sayfaysa onun adı
    var A = adres(d, ek); if (!A || el) return; stil(); onceki = document.activeElement;
    el = document.createElement('div'); el.id = 'qrk'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Telefonda aç');
    el.innerHTML = '<header><button type="button" class="don"></button></header><main><div class="kare">' + svg(A) + '</div><div class="soz"><h2>Telefonunla devam et</h2><p>Kamerayı bu kareye tut.</p><p class="adr">Ya da tarayıcıya yaz:<b></b></p><button type="button" class="kop">Bağlantıyı kopyala</button><p class="soh">Derse telefonla katılanlar için sohbete yapıştır.</p></div></main>';
    el.querySelector('.don').textContent = baslik || 'Derse dön'; yaz(el.querySelector('.adr b'), elle || d);
    el.querySelector('.don').onclick = kapat; el.querySelector('.kop').onclick = function () { kopyala(A, this); };
    document.body.appendChild(el); arka(true); el.querySelector('.don').focus();
  }
  function arka(v) { ['sahne', 'alt'].forEach(function (a) { var e = document.getElementById(a); if (e) e.inert = v; }); }
  function kapat() { if (!el) return; el.remove(); el = null; arka(false); if (onceki && onceki.focus) onceki.focus(); }
  // Katman açıkken tuşlar derse gitmez; kumandanın ileri tuşu da kapatır
  window.addEventListener('keydown', function (e) {
    if (!el) return; if (e.key !== 'Tab' && e.key !== 'Enter' && e.key !== ' ') { e.stopImmediatePropagation(); }
    if (/^(Escape|q|Q|PageDown|PageUp|ArrowRight|ArrowLeft)$/.test(e.key)) { e.preventDefault(); kapat(); }
  }, true);

  window.QR = {
    kod: kod, svg: svg, adres: adres, kisa: kisa, yaz: yaz, dosya: dosya, ac: ac, kapat: kapat, ikon: IKON, kopyala: kopyala, acikMi: function () { return !!el; },
    /* Sayfaya küçük QR işaretini ve Q kısayolunu ekler. ek(): adresin sonuna gelecek "#adım". Adres bilinmiyorsa hiçbir şey eklemez */
    dugme: function (ek, baslik) {
      if (!kok) return null; var f = function () { ac(dosya(), ek ? ek() : '', baslik); }, b = document.createElement('button');
      b.type = 'button'; b.id = 'qrd'; b.title = 'Telefonda aç (Q)'; b.setAttribute('aria-label', 'Telefonda aç, karekod göster'); b.innerHTML = IKON; b.onclick = f;
      window.addEventListener('keydown', function (e) { if ((e.key === 'q' || e.key === 'Q') && !e.ctrlKey && !e.metaKey && !e.altKey && !document.querySelector('#kat.acik')) { e.preventDefault(); f(); } });
      document.body.appendChild(b); return b;
    }
  };
})();

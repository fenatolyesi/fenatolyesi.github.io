/* Potansiyel ve kinetik enerji: slaytların sahneleri. Yerleri ve sözleri ders/enerji.html içinde. */
(function () {
  'use strict';
  var A = window.Sunum, R = A.renk, el = A.el, ver = A.ver, $ = A.$;
  var resim = function (kok) { return $('.resim svg', kok); };
  function cizgi(ust, d, w, renk) { return el('path', { d: d, fill: 'none', stroke: renk || R.ink, 'stroke-width': w || 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, ust); }
  function sekil(ust, d, dolgu, w) { return el('path', { d: d, fill: dolgu, stroke: R.ink, 'stroke-width': w || 5, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, ust); }
  function kutu(ust, x, y, w, h, r, dolgu, k) { return el('rect', { x: x, y: y, width: w, height: h, rx: r, fill: dolgu, stroke: R.ink, 'stroke-width': k || 5 }, ust); }
  /* ---- 1. Kapak ve 11. Kapanış: kaykaycı gidip gelir ---- */
  function manzara(kok, olcu) {
    var B = A.pist(resim(kok), { genis: true, h0: 2.6, hiz: .85, olcu: olcu });
    return { boy: B.boy, git: function () { B.basa(); if (A.az) B.goster(B.x0, .22); else A.sonra(.7, B.birak); }, kare: B.kare };
  }
  A.sahne('kapak', function (kok) { return manzara(kok, function (dik) { return dik ? { w: 480, h: 400, x: 24, y: 236, s: 38, f: .62, W: 11.5 } : { w: 1366, h: 470, x: 560, y: 356, s: 68, f: 1.1, W: 12 }; }); });
  A.sahne('kapanis', function (kok) { return manzara(kok, function (dik) { return dik ? { w: 480, h: 330, x: 20, y: 236, s: 40, f: .66, W: 11 } : { w: 1366, h: 420, x: 130, y: 350, s: 66, f: 1.05, W: 16.7 }; }); });

  /* ---- 2. Tahmin, hemen ardından denemesi: karşı yamaca dokunan kendi tahminini numarayla işaretler, işaretine yeniden dokunan kaldırır.
     Dokunulacak yamaç, ilk işarete kadar turuncu yanıp söner. İşaretler toprağın içinde durur, kaykaycı üstlerine binmez ---- */
  A.sahne('isinma', function (kok) {
    var svg = resim(kok), g, isaret = [], bitti = false, B = A.pist(svg, { h0: 1.95, arka: function (k) { g = k; }, olcu: function (dik) { return dik ? null : { w: 1240, h: 400, x: 72, y: 372, s: 84, f: 1.05, W: 13, sag: 1236 }; } });
    function ciz() {
      var P = B.P, G = B.G(), H = P.y(B.x0 * P.W), r = G.dik ? 17 : 23, d = '', i; g.textContent = '';
      if (!isaret.length && !A.k) { for (i = 0; i <= 60; i++) { var m = P.W * (.56 + .38 * i / 60); d += (i ? 'L' : 'M') + B.X(m).toFixed(1) + ' ' + B.Y(P.y(m)).toFixed(1); } cizgi(g, d, G.dik ? 13 : 20, R.tut).setAttribute('class', 'halka'); }
      isaret.forEach(function (q) {
        var x = q.k * P.W, a = Math.atan(P.egim(x)), u = Math.sin(a), v = Math.cos(a), t = el('g', { transform: 'translate(' + B.X(x) + ' ' + B.Y(P.y(x)) + ')' }, g);
        cizgi(t, 'M' + -u * 14 + ' ' + -v * 14 + 'L' + u * r + ' ' + v * r, G.dik ? 5 : 7); el('circle', { cx: u * r * 1.9, cy: v * r * 1.9, r: r, fill: '#fff', stroke: R.ink, 'stroke-width': 4 }, t); A.yazi(t, u * r * 1.9, v * r * 1.9 + r * .42, String(q.no), { b: r * 1.25, k: 700 });
      });
      if (bitti) ver(cizgi(g, 'M' + B.X(B.x0 * P.W) + ' ' + (B.Y(H) - 3) + 'H' + B.X((1 - B.x0) * P.W), 4), { 'stroke-dasharray': '3 11' });
    }
    svg.addEventListener('pointerdown', function (e) {
      if (A.k) return; var P = B.P, p = A.nokta(svg, e), en = 1e9, k = 0, i, u; for (i = 51; i <= 99; i++) { u = Math.pow(B.X(P.W * i / 100) - p.x, 2) + Math.pow(B.Y(P.y(P.W * i / 100)) - p.y, 2); if (u < en) { en = u; k = i / 100; } }
      if (Math.sqrt(en) > (B.G().dik ? 70 : 120)) return; var eski = isaret.filter(function (q) { return Math.abs(q.k - k) * P.W * B.G().s < (B.G().dik ? 24 : 34); })[0];
      if (eski) isaret.splice(isaret.indexOf(eski), 1); else if (isaret.length < 9) { for (i = 1; isaret.some(function (q) { return q.no === i; });) i++; isaret.push({ k: k, no: i }); } ciz();
    });
    B.dondu = function () { B.P.serbest = false; B.P.v = 0; B.ciz(); bitti = true; ciz(); A.goster(); };
    return { boy: B.boy, kare: B.kare, git: function (k, canli) { B.basa(); bitti = !!k && !canli; if (k) { if (canli) { B.birak(); A.beklet(); } else B.goster(B.x0, 1 - B.x0); } ciz(); } };
  });

  /* ---- 3. Rafta duran kitap ---- */
  A.sahne('kitap', function (kok) {
    var svg = resim(kok); ver(svg, { viewBox: '60 22 640 330' }); cizgi(svg, 'M100 344H680', 6);
    kutu(svg, 250, 128, 440, 20, 5, '#C99A5B'); cizgi(svg, 'M640 148V206M640 206 572 148M330 148V206M330 206 398 148', 6);
    [[470, 34, 92, '#5B8DC9'], [508, 30, 80, '#D98A9A'], [542, 40, 94, '#7BB79A'], [586, 28, 76, '#B9AFA0']].forEach(function (k) { kutu(svg, k[0], 126 - k[2], k[1], k[2], 4, k[3], 4.5); });
    kutu(svg, 226, 92, 128, 34, 5, '#A896CF', 4.5); cizgi(svg, 'M238 118H350', 3.5);                                                                           // kenardan taşan kitap
    cizgi(svg, 'M238 336V152', 5, R.cizgi).setAttribute('stroke-dasharray', '2 12'); return {};
  });

  /* ---- 4 ve 5. İki kavram: önce tahmin ve deneme, sonra çocuklar kendi elleriyle kurar, en sonda tek cümle ---- */
  function ikili(kok, B, once, elle) {
    var el_ = false, hal = elle;                                                  // telefon çevrilince çocuğun ayarı kalır; başka ekrana geçilirse yoldaki top yerine varmış olur
    return { cik: B.bitir, boy: function () { if (el_ && B.dik !== A.dik()) { hal = B.hal(); el_ = false; } else B.olc(); }, git: function (k, canli) { if (k > 1) { if (!el_) { B.kur(hal, true); B.dik = A.dik(); } hal = elle; el_ = true; return; } hal = elle; el_ = false; B.kur(once); if (k) { if (canli) B.birak(); else B.son(); } } };
  }
  A.sahne('potansiyel', function (kok) { return ikili(kok, A.dusur(resim(kok)), [{ h: 190, ad: 'hafif' }, { h: 190, agir: true, ad: 'iki kat ağır' }], [{ h: 70 }, { h: 70, agir: true }]); });
  A.sahne('kinetik', function (kok) { return ikili(kok, A.it(resim(kok)), [{ v: 2, ad: 'iki kat hızlı' }, { v: 1, agir: true, ad: 'iki kat ağır' }], [{ v: 1.2 }, { v: 1.2, agir: true }]); });

  /* ---- 6. Enerji sütunu ---- */
  function GENIS(dik) { return dik ? { w: 1, h: 330, x: 10, y: 290, s: 40, f: .72, W: 9.6, b: 27 } : { w: 1, h: 480, x: 24, y: 448, s: 92, f: 1.16, W: 11.6, b: 34 }; }
  A.sahne('deney', function (kok) {
    var B = A.pist(resim(kok), { h0: 2.6, sutun: true, cizgi: true, tut: true, hiz: .7, olcu: GENIS });
    return { boy: B.boy, kare: B.kare, git: function (k, canli) { kok.classList.toggle('gidiyor', k > 0); if (k === 0) B.basa(); else if (!B.P.serbest) { B.basa(); B.birak(); } } };
  });

  /* ---- 7. Aynı pist Dünya'da ve Ay'da: ikisi birlikte bırakılır, karşıda durup beklerler ---- */
  A.sahne('ay', function (kok) {
    var svg = resim(kok), L, kalan = 0, ad, yan;
    L = [0, 1].map(function (n) {
      var B = A.pist(svg, { kap: el('g', {}, svg), h0: 2.1, cizgi: true, g: n ? 1.62 : 9.8, zemin: n ? '#CFCFD6' : R.zemin, olcu: function (dik) { return dik ? { w: 1, x: 40, y: [170, 372][n], s: 44, f: .6, W: 9.4, sol: 4, sag: 476 } : { w: 1, x: [22, 652][n], y: 352, s: 68, f: 1, W: 8.6, sol: [4, 634][n], sag: [606, 1236][n] }; }, hiz: 1 });
      B.dondu = function () { B.P.serbest = false; B.P.v = 0; B.sutunGoster(true); if (!--kalan) A.goster(); }; return B;
    });
    ad = el('g', {}, svg);
    function adlar() {
      var dik = A.dik(); if (yan === dik) return; yan = dik; ver(svg, { viewBox: dik ? '0 0 480 410' : '0 0 1240 384' }); ad.textContent = '';
      [['#8FB8EC', 'Dünya'], ['#E3E3E8', 'Ay']].forEach(function (d, n) { var g = el('g', { transform: dik ? 'translate(72 ' + [168, 370][n] + ') scale(.95)' : 'translate(' + [294, 924][n] + ' 70)' }, ad); el('circle', { r: 19, cx: -44, fill: d[0], stroke: R.ink, 'stroke-width': 3.5 }, g); if (n) { el('circle', { cx: -50, cy: -4, r: 4.5, fill: '#B9B9C2' }, g); el('circle', { cx: -39, cy: 6, r: 3.5, fill: '#B9B9C2' }, g); } else el('path', { d: 'M-55-4Q-48-13-40-9-37-3-43 0-51 3-55-4ZM-41 4Q-35 0-32 5-36 11-41 4Z', fill: '#8CCB9B' }, g); A.yazi(g, -14, 12, d[1], { b: 36, k: 700, yer: 'start' }); });
    }
    return { boy: function () { adlar(); L.forEach(function (B) { B.boy(); }); }, kare: function (dt) { L.forEach(function (B) { B.kare(dt); }); }, git: function (k, canli) { if (k === 2 && (canli || L[0].P.x > 6 && !L[1].P.serbest)) return; canli = canli && k === 1; kalan = 2; L.forEach(function (B) { B.sutunGoster(!!k && !canli); B.basa(); if (k) { if (canli) B.birak(); else B.goster(B.x0, 1 - B.x0); } }); if (canli) A.beklet(); } };
  });

  var TEPE = 'Tepeyi alçaltmadan karşıya nasıl geçer?';

  /* ---- 8. Kendi pistini kur: tahtada önce karekod, sonra aynı alan büyük. Karekodla gelende (?dene) yalnız alan vardır ---- */
  A.sahne('telefon', function (kok) {
    var kare = $('.qr', kok), davet = $('.davet', kok), kap = $('.alan', kok), var_ = window.QR && QR.adres('__AD__', ''), acildi = false, m = /[?&]dene=(\d{23}|\d{17})(?!\d)/.exec(location.search), tepe = m && /&tepe/.test(location.search);             // &tepe: 10. ekranın sorusu telefonda açılır, tepenin tutamağı yoktur
    if (var_ && !A.dene) { kare.innerHTML = QR.svg(QR.adres('__AD__', '?dene#telefon')) + '<p></p>'; QR.yaz($('p', kare), '__DENE__'); }
    var B = A.alan(kap, { kilit: tepe ? [2] : null, sorular: tepe ? [TEPE] : ['Kendi pistini kur. Kurcala, bak ne oluyor.', 'Karşıya geçemesin. Kaç yol bulursun?', 'Geri dönsün. Döndüğü yeri ne değiştirir?', 'Dünya’da geçemesin, Ay’da geçsin. Olur mu?', 'Arkadaşına pist kur: Geçer mi?'], adres: var_ && !tepe ? function (y) { return QR.adres('__AD__', '?dene=' + y + '#telefon'); } : null });
    if (m && B.oku(m[1])) B.soru(tepe ? 0 : 4); if (tepe) $('.baska', kap).hidden = true;
    return {
      boy: function () { var v = A.dene || (A.k > 0 && !A.dar()); kap.hidden = !v; davet.hidden = v; if (v) B.boy(); }, kare: function (dt) { if (!kap.hidden) B.kare(dt); }, cik: function () { B.hazir(); },
      git: function (k) { if (!A.dene && k) B.soru(k - 1); if (!kap.hidden && !acildi) { acildi = true; if (!m) B.kipirda(); } },
    };
  });

  /* ---- 9. Sürtünme: üstteki kırmızı pay büyür, kaykaycı her seferinde daha az yükselir, sonunda durur ---- */
  A.sahne('durma', function (kok) {
    var B = A.pist(resim(kok), { h0: 2.6, sutun: 'gizli', cizgi: true, mu: .06, hiz: 1.1, olcu: GENIS });
    return { boy: B.boy, kare: B.kare, git: function (k, canli) { B.sutunGoster(k > 0); if (k < 2 || !canli) { B.basa(); B.birak(); } } };
  });

  /* ---- 10. Tepe başladığı yerden yüksek: Nasıl geçeceğini çocuklar düşünür, her fikir aynı alanda kurulup denenir. Tepenin tutamağı yoktur.
     Geçiren yollar: yüksekten başlamak (kaykaycıyı, sol ucu ya da birinci çukuru yukarı almak), itmek. Çukuru derinleştirmek, çanta ve Ay tek başına geçirmez ---- */
  A.sahne('tepe', function (kok) {
    var davet = $('.davet', kok), kap = $('.alan', kok), B = A.alan(kap, { sorular: [TEPE], yuk: [2.6, .4, 2.1, .4, 1.2], h0: 1.85, kilit: [2] }); $('a', davet).href = '?dene=' + B.yazi() + '&tepe#telefon';
    return { boy: function () { var v = !A.dar(); kap.hidden = !v; davet.hidden = v; if (v) B.boy(); }, kare: function (dt) { if (!kap.hidden) B.kare(dt); }, cik: function () { B.hazir(); } };
  });

  var phet = $('#phet'); if (phet) phet.onclick = function () { A.ac({ baslik: 'PhET: Enerji Kaykay Parkı', phet: 'https://phet.colorado.edu/sims/html/energy-skate-park-basics/latest/energy-skate-park-basics_tr.html?screens=3' }); };

  A.basla({ dosya: '__AD__', yol: ['Giriş', 'Kavramlar', 'Deney', 'Tartışma'] });
})();

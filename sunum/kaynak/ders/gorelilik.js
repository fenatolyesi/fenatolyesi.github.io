/* Zaman herkes için aynı mı?: slaytların sahneleri. Yerleri ve sözleri ders/gorelilik.html içinde.
   Hesap: Süratler ışığın süratinin kesridir (b, 0 ile 1 arası). Her sahne yerden bakana göre çizilir; giden gemide zaman kök(1 - b2) kadar yavaş akar.
   Işık her sahnede, her gemide, her saatte ekranda aynı süratle gider: Dersin bütün anlamı budur, bozma.
   Renkler: sarı ışık, mavi evdeki, mor yolcu, yeşil 2. yolcu ve top, beyaz ok geminin sürati. */
(function () {
  'use strict';
  var A = window.Sunum, R = A.renk, el = A.el, $ = A.$, PI = Math.PI, YUM = A.yumusak, SIN = A.sinir;
  var GECE = '#1B2544', MOR = '#7259B8', MAVI = R.mavi, YESIL = '#2FA36B', ISIK = R.sari, SOLUK = '#5A6BA3', ACIK = '#DCE6FA', TEN = '#E9B48C', CAM = '#CFE8F7', no = 0;
  var resim = function (kok) { return $('.resim svg', kok); };
  function f1(v) { return v.toFixed(1); }
  /* değişmeyen özelliği yeniden yazmaz: Duran gezegen, yol, yazı her karede baştan çizilmez */
  function ver(e, o) { for (var k in o) { var v = String(o[k]); if (e.getAttribute(k) !== v) e.setAttribute(k, v); } return e; }

  /* ================= HESAP ================= */
  function yav(b) { return Math.sqrt(1 - b * b); }                                             // b süratiyle gidenin saati bu kadar yavaş işler
  function topla(u, b) { return (u + b) / (1 + u * b); }                                       // b süratiyle giden gemiden u süratiyle atılan şeyin yere göre sürati; u = 1 (ışık) ise sonuç hep 1
  function ucgen(f) { f = ((f % 2) + 2) % 2; return f < 1 ? f : 2 - f; }                       // iki ayna arasında gidip gelen ışık: 0 alt ayna, 1 üst ayna
  /* Yolculuk: b sürat, d uzaklık (ışık yılı), n kaç sefer, m orada kaç yıl mola. Kalkış ve varışta sürat IV yılda düzgün artar, azalır; yolcunun yaşı bu sırada da tam hesaplanır.
     durum(t, z): yerdeki saate göre t. yılda { x: uzaklık, oz: yolcunun geçirdiği yıl, yon: 1 gidiyor, -1 dönüyor (arada dönerken kesirli), dis: 1 evde, 0 gemide }. z: döndükten sonra geçen süre */
  var IV = .5, DON = 1.6;
  function F(z) { return .5 * (z * Math.sqrt(1 - z * z) + Math.asin(z)); }
  function Yolculuk(b, d, n, m) {
    var g = yav(b), L = d / b + IV, h = IV / b * F(b), oL = 2 * h + (L - 2 * IV) * g, C = 2 * L + m, oC = 2 * oL + m, son = n * C;
    function bacak(s) { if (s <= 0) return [0, 0]; if (s >= L) return [d, oL]; if (s < IV) return [b * s * s / IV / 2, IV / b * F(b * s / IV)]; if (s > L - IV) { s = L - s; return [d - b * s * s / IV / 2, oL - IV / b * F(b * s / IV)]; } return [b * IV / 2 + b * (s - IV), h + (s - IV) * g]; }
    function don(s) { return Math.cos(PI * YUM(s / DON + .5)); }
    return { son: son, durum: function (t, z) {
      z = z || 0; if (t >= son) { var u = t - son; return { x: 0, oz: n * oC + u, yon: -don(u + z), dis: SIN((u + z) / 1.2, 0, 1) }; }
      var k = Math.floor(t / C), s = t - k * C, a = bacak(s), e = bacak(s - L - m), yon = s < C / 2 ? (k && s < DON ? -don(s) : 1) : 1; if (s > DON) yon = don(s - L - m); if (k < n - 1 && s > C - DON) yon = -don(s - C);
      return { x: a[0] - e[0], oz: k * oC + a[1] + SIN(s - L, 0, m) + e[1], yon: yon, dis: SIN(1 - t / 1.2, 0, 1) };
    } };
  }

  /* ================= ÇİZİMLER ================= */
  function karis(a, b, k) { k = SIN(k, 0, 1); var s = '#'; for (var i = 1; i < 7; i += 2) { var p = parseInt(a.substr(i, 2), 16), q = parseInt(b.substr(i, 2), 16); s += ('0' + Math.round(p + (q - p) * k).toString(16)).slice(-2); } return s; }
  /* yaşa göre baş: (0, 0) ortası, yarıçapı 16, sağa bakar. Çocukken at kuyruğu, büyüyünce uzun saç, yaşlanınca ak topuz ve gözlük; hepsi yavaş yavaş değişir.
     tip 1 (2. yolcu): kısa koyu saç, büyüyünce sakal, yaşlanınca açılan alın */
  var SAC = [-16.5, 3, -19, -16, 0, -18, 14, -18, 16.5, -4, 6, -3, -1, -9, -5, 0, -11, 1, -12, 5, -16.5, 3], KEL = [-16.5, 3, -20, -7, -14, -11.5, -10, -13.5, -7.5, -10, -9.5, -8, -9, -6, -8.5, 0, -11, 1, -12, 5, -16.5, 3];
  function bas(y, tip) {
    var I = R.ink, kok = tip ? '#3B2F3C' : '#5B3423', s = y < 62 ? karis(kok, '#A7ADBB', (y - 40) / 22) : karis('#A7ADBB', '#F6F8FB', (y - 62) / 12), k1 = tip ? 0 : 1 - YUM((y - 12) / 7), k2 = tip ? 0 : YUM((y - 11) / 7) * (1 - YUM((y - 50) / 9)), k3 = tip ? 0 : YUM((y - 52) / 9), kel = tip ? YUM((y - 44) / 22) : 0, sakal = tip ? YUM((y - 20) / 9) : 0, g = YUM((y - 54) / 5), c = ' stroke="' + I + '" stroke-width="3.2"', m = '<g stroke-linejoin="round" stroke-linecap="round">', h = SAC.map(function (v, i) { return f1(v + (KEL[i] - v) * kel); });
    if (k1 > .03) m += '<path transform="translate(-11 -8) scale(' + k1.toFixed(3) + ')" d="M2-4C-6-15-22-12-22 2C-22 12-16 17-10 18C-13 10-9 5 2 6Z" fill="' + s + '"' + c + '/>';
    if (k2 > .03) m += '<path d="M-17-4Q-22 ' + f1(2 + 12 * k2) + ' -16 ' + f1(4 + 20 * k2) + 'L3 ' + f1(4 + 18 * k2) + ' 4-10Z" fill="' + s + '"' + c + '/>';
    if (k3 > .03) m += '<circle cx="' + f1(-6 - 6 * k3) + '" cy="' + f1(-8 - 9 * k3) + '" r="' + f1(8.5 * k3) + '" fill="' + s + '"' + c + '/>';
    m += '<circle r="16" fill="' + TEN + '"' + c + '/>'; if (sakal > .03) m += '<path d="M-10 5Q-4 ' + f1(8 + 5 * sakal) + ' 3 ' + f1(12 + 1.5 * sakal) + 'Q10 ' + f1(13 + sakal) + ' 15.2 6Q' + f1(15 + 2 * sakal) + ' ' + f1(16 + 6 * sakal) + ' 4 ' + f1(16.5 + 5 * sakal) + 'Q-9 ' + f1(16 + 3 * sakal) + ' -10 5Z" fill="' + s + '" stroke="' + I + '" stroke-width="2.6"/>';
    m += '<path d="M' + h[0] + ' ' + h[1] + 'Q' + h.slice(2, 6).join(' ') + 'Q' + h.slice(6, 10).join(' ') + 'Q' + h.slice(10, 14).join(' ') + 'Q' + h.slice(14, 18).join(' ') + 'Q' + h.slice(18).join(' ') + 'Z" fill="' + s + '"' + c + '/><circle cx="2" cy="2" r="1.9" fill="' + I + '"/><circle cx="10.5" cy="2" r="1.9" fill="' + I + '"/><path d="M2.5 8Q7 12 11.5 7.500" fill="none" stroke="' + I + '" stroke-width="2.200"/>';
    if (g > .03) m += '<g fill="none" stroke="' + I + '" stroke-width="1.700" opacity="' + g.toFixed(2) + '"><circle cx="1.500" cy="2" r="4.600"/><circle cx="11.300" cy="2" r="4"/><path d="M-3 1.500-11 0"/></g>';
    return m + '</g>';
  }
  /* yaşa göre insan: (0, 0) iki ayağın ortası, yetişkin yaklaşık 138 birim. o.yas, o.ust: giysi, o.tip: saç tipi */
  function insan(o) {
    var I = R.ink, y = o.yas, b = YUM((y - 2) / 16), e = YUM((y - 60) / 22), bac = 23 + 29 * b, gov = 23 + 17 * b, kolB = 26 + 18 * b, w = 9.5 + 2.5 * b, ky = -(bac + 6), ox = 12 * e, oy = ky - gov + 4 * e, u = o.ust || MOR, p = '#3A4A7A', m = '<g stroke-linecap="round" stroke-linejoin="round">';
    function uzuv(d, w, r) { return '<path d="' + d + '" fill="none" stroke="' + I + '" stroke-width="' + (w + 5) + '"/><path d="' + d + '" fill="none" stroke="' + r + '" stroke-width="' + w + '"/>'; }
    function kol(hx, hy) { var ax = ox, ay = oy + 5, dx = hx - ax, dy = hy - ay, q = Math.hypot(dx, dy) || 1, k = Math.sqrt(Math.max(0, kolB * kolB / 4 - q * q / 4)), ex = (ax + hx) / 2 - dy / q * k, ey = (ay + hy) / 2 + dx / q * k; return uzuv('M' + f1(ax) + ' ' + f1(ay) + 'L' + f1(ex) + ' ' + f1(ey) + 'L' + f1(hx) + ' ' + f1(hy), 6.5 + b, TEN) + uzuv('M' + f1(ax) + ' ' + f1(ay) + 'L' + f1(ax + (ex - ax) * .7) + ' ' + f1(ay + (ey - ay) * .7), 8.5 + b, u); }
    function bacak(s) { var x = s * (6 + b); return uzuv('M' + f1(s * 4) + ' ' + f1(ky) + 'L' + f1(x) + ' -6', 8.5 + 2 * b, p) + '<path d="M' + f1(x - 6.5) + ' 0V-7H' + f1(x + 4.5) + 'Q' + f1(x + 11.5) + ' -6 ' + f1(x + 11.5) + ' 0Z" fill="#fff" stroke="' + I + '" stroke-width="3"/>'; }
    m += kol(ox - 8, oy + 5 + kolB * .93) + bacak(-1) + bacak(1);
    m += '<path d="M' + f1(ox - w + 1) + ' ' + f1(oy - 2) + 'Q' + f1(ox) + ' ' + f1(oy - 6) + ' ' + f1(ox + w - 1) + ' ' + f1(oy - 2) + 'L' + f1(w + 1.5) + ' ' + f1(ky + 5) + 'Q0 ' + f1(ky + 9) + ' ' + f1(-w - 1.5) + ' ' + f1(ky + 5) + 'Z" fill="' + u + '" stroke="' + I + '" stroke-width="3.2"/>';
    m += '<g transform="translate(' + f1(ox + 5 * e) + ' ' + f1(oy - 20 + e) + ') rotate(' + f1(7 * e) + ')">' + bas(y, o.tip) + '</g>';
    var bs = YUM((y - 68) / 5), hx = ox + 9 + 8 * bs, hy = oy + 5 + kolB * (.93 - .28 * bs);
    if (bs > .02) m += '<g opacity="' + bs.toFixed(2) + '">' + uzuv('M' + f1(hx - 7) + ' ' + f1(hy - 1) + 'Q' + f1(hx - 1) + ' ' + f1(hy - 8) + ' ' + f1(hx + 5) + ' ' + f1(hy) + 'L' + f1(hx + 6) + ' -2', 4, '#C08A52') + '</g>';
    return m + kol(hx, hy) + '</g>';
  }
  /* yaşı değişen çizim. Yeni söz eskisiyle aynıysa (20 ile 40 yaş arası çoğu kez öyle) resme dokunulmaz */
  function icKoy(g, m) { if (g._m !== m) { g._m = m; g.innerHTML = m; } }
  function yuzKoy(g, y, tip) { g._y = y; icKoy(g, bas(Math.round(y * 4) / 4, tip)); }
  function insanKoy(g, y, ust, tip) { g._y = y; icKoy(g, insan({ yas: Math.round(y * 4) / 4, ust: ust, tip: tip })); }
  /* L: [[grup, yaş, adım, giysi (yalnız bedende), saç tipi]]. Film akarken bir karede en çok bir çizim yenilenir, adımına göre en geride kalanı: Yavaş telefonda da film takılmasın. hepsi: duran sahnede hepsi birden */
  function tazele(L, hepsi) {
    var en = 1, k = null; function yeni(q) { if (q[3]) insanKoy(q[0], q[1], q[3], q[4]); else yuzKoy(q[0], q[1], q[4]); }
    L.forEach(function (q) { if (hepsi) { yeni(q); return; } var f = q[0]._y === undefined ? 1e9 : Math.abs(q[1] - q[0]._y) / q[2]; if (f >= en) { en = f; k = q; } }); if (k) yeni(k);
  }

  function kirp(ust, sekil, o) { var k = 'gr' + (++no); el(sekil, o, el('clipPath', { id: k }, ust)); return el('g', { 'clip-path': 'url(#' + k + ')' }, ust); }
  function yildizlar(g, x, y, w, h, n) { var s = 11 + Math.round(w), r = function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; for (var i = 0; i < n; i++) el('circle', { cx: f1(x + 8 + r() * (w - 16)), cy: f1(y + 8 + r() * (h - 16)), r: f1(1.2 + r() * 1.3), fill: '#fff', opacity: (.25 + r() * .4).toFixed(2) }, g); }
  /* koyu uzay parçası: köşesi yuvarlak, yıldızlı */
  function uzay(ust, x, y, w, h, n) { var g = kirp(ust, 'rect', { x: x, y: y, width: w, height: h, rx: 14 }); el('rect', { x: x, y: y, width: w, height: h, fill: GECE }, g); yildizlar(g, x, y, w, h, n === undefined ? Math.round(w * h / 10500) : n); return g; }
  /* gök cismi: yarıçapı 1 birim, transform ile büyütülür. tip 0 Dünya, 1 uzak gezegen */
  var KARA = [[-.42, -.4, .36, .22, .5], [-.2, -.12, .2, .15, -.3], [-.3, .44, .2, .36, .25], [.46, -.5, .36, .2, -.35], [.55, .08, .26, .34, .3], [.36, .68, .2, .12, 0], [0, -.98, .5, .13, 0]];
  function gokcismi(ust, tip) {
    var g = el('g', {}, ust), ic; el('circle', { r: 1, fill: tip ? '#E4CF9F' : '#8FB8EC' }, g); ic = kirp(g, 'circle', { r: 1 });
    if (!tip) KARA.forEach(function (k) { el('ellipse', { rx: k[2], ry: k[3], transform: 'translate(' + k[0] + ' ' + k[1] + ') rotate(' + k[4] * 57 + ')', fill: '#8CCB9B' }, ic); });
    else [[-.62, .2], [-.1, .26], [.5, .18]].forEach(function (k) { el('path', { d: 'M-1.1 ' + k[0] + 'Q0 ' + (k[0] + .22) + ' 1.1 ' + k[0] + 'v' + k[1] + 'Q0 ' + (k[0] + k[1] + .22) + '-1.1 ' + (k[0] + k[1]) + 'Z', fill: '#CDAE76' }, ic); });
    return g;
  }
  function koy(g, x, y, s, a) { ver(g, { transform: 'translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ')' + (a ? ' rotate(' + a.toFixed(2) + ')' : '') + (s === undefined ? '' : ' scale(' + (typeof s === 'number' ? s : s.join(' ')) + ')') }); }
  /* koyu zemindeki söz: çevresi zemin renginde, arkasından yıldız ya da çizgi geçmez */
  function gokYazi(ust, x, y, m, b, o) { o = o || {}; return ver(A.yazi(ust, x, y, m, { b: b, k: 700, renk: o.renk || '#fff', yer: o.yer }), { 'paint-order': 'stroke', stroke: GECE, 'stroke-width': b * .34, 'stroke-linejoin': 'round' }); }

  /* Uzay gemisi: burnu sağda, (0, 0) ortası; s ile büyür, gövdesi 100 birim yüksek. tip 'saat': ortasında altlı üstlü iki ayna (aralığı 73 birim), burnunda pencere. tip 'yolcu': büyük yuvarlak pencere (P.ic: içine çizilen grup) */
  var AR = 73;
  function gemi(ust, s, renk, tip) {
    var g = el('g', {}, ust), w = SIN(4.4 * s, 2.2, 5) / s, I = { stroke: R.ink, 'stroke-width': w, 'stroke-linejoin': 'round' }, f = tip === 'saat' ? 1 : 1.12, P = { g: g };
    function yol(d, renk) { return ver(el('path', { d: d, fill: renk }, g), I); }
    [-1, 1].forEach(function (y) { ver(yol('M-30-44L-66 ' + -66 * f + 'H-99L-84-30Z', renk), y > 0 ? { transform: 'scale(1 -1)' } : {}); }); yol('M-86-19H-102V19H-86Z', '#B9C5DA');
    yol('M-88-34Q-30-56 32-47Q92-35 118 0Q92 35 32 47Q-30 56-88 34Z', '#F7F9FC'); yol('M78-31.500Q104-18 118 0Q104 18 78 31.500Q88 0 78-31.500Z', renk);
    if (tip === 'saat') { ver(el('rect', { x: -27, y: -46, width: 54, height: 92, rx: 6, fill: GECE }, g), I); aynalar(g, AR, 5.5, w); P.ic = pencere(53, 16, .8); } else P.ic = pencere(12, 33, 1.42);
    function pencere(x, r, k) { var c = kirp(g, 'circle', { cx: x, cy: 0, r: r }); el('circle', { cx: x, cy: 0, r: r, fill: tip === 'kadran' ? '#fff' : CAM }, c); var ic = el('g', { transform: 'translate(' + (x - (tip === 'kadran' ? 0 : 1)) + ' ' + (tip === 'kadran' ? 0 : r * .16) + ') scale(' + (tip === 'kadran' ? 1 : k) + ')' }, c); ver(el('circle', { cx: x, cy: 0, r: r, fill: 'none' }, g), I); return ic; }
    P.yer = function (x, y, a, yon) { koy(g, x, y, [s * (yon === undefined ? 1 : Math.abs(yon) < .03 ? .03 : yon), s], a); }; P.s = s; P.boy = 118 * s; P.kuyruk = 102 * s; return P;
  }
  /* iki ayna: ışık noktasının ortası -L/2 ile L/2 arasında gidip gelir, aynalar noktanın yarıçapı kadar dışarıda */
  function aynalar(ust, L, r, w, soluk) { [-1, 1].forEach(function (s) { var k = L * .085; el('rect', { x: -L * .3, y: s > 0 ? L / 2 + r : -L / 2 - r - k, width: L * .6, height: k, rx: k * .3, fill: soluk || CAM, stroke: soluk ? 'none' : R.ink, 'stroke-width': w }, ust); }); }
  function nokta(ust, r) { return el('circle', { r: r, fill: ISIK, stroke: R.ink, 'stroke-width': Math.max(2, r * .28) }, ust); }
  /* ışığın izi: altında koyu bir çizgi, geminin üstünde de görünsün */
  function Isin(ust, w) { var g = el('g', { fill: 'none', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, ust), a = el('path', { stroke: R.ink, 'stroke-width': w * 2 }, g), b = el('path', { stroke: ISIK, 'stroke-width': w }, g); return function (d) { ver(a, { d: d }); ver(b, { d: d }); }; }
  /* giden gemideki ışığın yolu: (x0, y2)'den başlar, L aynaların aralığı, C ışığın ekrandaki sürati, b geminin sürati, t süre. Dönen: { d: yol, x, y: ışığın yeri, tik: kaç kez aynaya değdi } */
  function egik(x0, y2, L, C, b, t) { var g = yav(b), f = C * t * g / L, d = 'M' + f1(x0) + ' ' + f1(y2), k, n = Math.floor(f + 1e-6); for (k = 1; k <= n; k++) d += 'L' + (x0 + b * L / g * k).toFixed(2) + ' ' + f1(k % 2 ? y2 - L : y2); var x = x0 + b * C * t, y = y2 - L * ucgen(f); return { d: d + 'L' + x.toFixed(2) + ' ' + y.toFixed(2), x: x, y: y, tik: n }; }
  /* yuvarlak saat: tek kol; dolu(a, pay) kolun taradığı dilimi boyar */
  function kadran(ust, r, renk) {
    var g = el('g', {}, ust), d = '', i; el('circle', { r: r, fill: '#fff', stroke: renk, 'stroke-width': r * .2 }, g); el('circle', { r: r * 1.1, fill: 'none', stroke: R.ink, 'stroke-width': Math.max(2.5, r * .06) }, g); var dilim = el('path', { fill: renk, opacity: .32 }, g);
    for (i = 0; i < 12; i++) { var a = i * PI / 6, u = i % 3 ? .78 : .7; d += 'M' + f1(Math.sin(a) * r * u) + ' ' + f1(-Math.cos(a) * r * u) + 'L' + f1(Math.sin(a) * r * .86) + ' ' + f1(-Math.cos(a) * r * .86); } A.cizgi(g, d, Math.max(1.6, r * .05), '#8C9BB5'); var kol = A.cizgi(g, 'M0 ' + f1(r * .12) + 'V' + f1(-r * .66), Math.max(3, r * .1)); el('circle', { r: r * .09, fill: R.ink }, g);
    return { g: g, kur: function (tur) { ver(kol, { transform: 'rotate(' + (tur * 360 % 360).toFixed(2) + ')' }); }, dolu: function (tur) { var q = r * .88, a = tur * 2 * PI; ver(dilim, { d: tur <= 0 ? '' : tur >= .9999 ? 'M0 ' + -q + 'A' + q + ' ' + q + ' 0 1 1 -.01 ' + -q + 'Z' : 'M0 0V' + -q + 'A' + q + ' ' + q + ' 0 ' + (tur > .5 ? 1 : 0) + ' 1 ' + f1(Math.sin(a) * q) + ' ' + f1(-Math.cos(a) * q) + 'Z' }); } };
  }
  /* okun ucundaki turuncu tutamak. par: dokunulan yerin yarıçapı */
  function topuz(ust, r, par) { var g = el('g', {}, ust); el('circle', { r: par, fill: 'transparent' }, g); el('circle', { r: r, fill: R.tut, stroke: '#fff', 'stroke-width': 3 }, g); ver(A.cizgi(g, 'M-7 0H7M-3-4-8 0-3 4M3-4 8 0 3 4', 2.6), { transform: 'scale(' + r / 17 + ')' }); return g; }
  /* resmin ekranda gerçekten görünen sol ve sağ ucu (birim): pencere tam 16:9 değilse kutunun dışında da yer görünür. Geçip giden şey bunun dışında başlar, dışında biter */
  function kenar(svg, V) { var m = svg.getScreenCTM(); return m && m.a ? [Math.min(0, -m.e / m.a), Math.max(V.w, (innerWidth - m.e) / m.a)] : [0, V.w]; }
  function birim(svg, V) { var k = svg.parentNode; return Math.min(k.clientWidth / V.w, k.clientHeight / V.h) || 1; }
  /* sahne kararıp açılırken arada f çağrılır: hiçbir şey yerinden sıçramaz */
  function Gecis(g) { var d = 0, f = null; return { basla: function (h) { f = h; if (!d) d = .001; else if (d > 1) d = 2 - d; }, sil: function () { d = 0; f = null; ver(g(), { opacity: 1 }); }, surer: function () { return d > 0; }, kare: function (dt) { if (!d) return false; d += dt / .26; if (d >= 1 && f) { var q = f; f = null; q(); } if (d >= 2) d = 0; ver(g(), { opacity: d ? Math.abs(1 - d).toFixed(3) : 1 }); return true; } }; }

  /* ---- 1. Kapak ve 11. Kapanış: Dünya'nın üstünde bir saat, yanından geçen gemide eş bir saat. Gemininki yavaş işler ---- */
  function gokyuzu(kok, yatay, dik) {
    var svg = resim(kok), Q, G, K, D, x = null, t = 0, V, U;                                    // x: geminin yeri; U: ekrandan bütünüyle çıktığı sol ve sağ yer
    function ciz() { var e = (Q.y1 - Q.y0) / (Q.x1 - Q.x0); G.yer(x, Q.y0 + (x - Q.x0) * e, Math.atan(e) * 180 / PI); K.kur(t / 5 * yav(.8)); D.kur(t / 5); }
    return {
      boy: function () {
        V = A.tuval(svg, yatay.boy, dik.boy); Q = V.dik ? dik : yatay; if (!V.dik) ver(svg, { preserveAspectRatio: 'xMaxYMid meet' }); yildizlar(el('g', {}, svg), -500, V.dik ? 0 : -160, V.w + 500, Q.alt + (V.dik ? 0 : 160), V.dik ? 20 : 48);
        var d = gokcismi(svg, 0), k = Q.k; koy(d, Q.dx, Q.dy, Q.r); var s = el('g', { transform: 'translate(' + Q.dx + ' ' + (Q.dy - Q.r) + ')' }, svg); A.kutu(s, -k * .13, -k * .52, k * .26, k * .56, 2, '#B9C5DA', 3.5); A.kutu(s, -k * .55, -k * .06, k * 1.1, k * .2, k * .08, '#B9C5DA', 3.5); D = kadran(el('g', { transform: 'translate(0 ' + -k * 1.55 + ')' }, s), k, MAVI);
        G = gemi(svg, Q.s, MOR, 'kadran'); K = kadran(G.ic, 27, MOR); U = kenar(svg, V); U = [U[0] - G.boy - 14, U[1] + G.kuyruk + 14]; if (x === null) x = Q.bas; ciz();
      },
      git: function () { x = Q.bas; t = 0; ciz(); }, kare: function (dt) { if (A.az) return; t += dt; x += dt * Q.v; if (x > U[1]) x = U[0]; ciz(); }
    };
  }
  A.sahne('kapak', function (kok) { return gokyuzu(kok, { boy: [1366, 768], x0: -180, y0: 572, x1: 1560, y1: 540, s: 1.16, v: 130, bas: 410, dx: 1040, dy: 372, r: 76, k: 60, alt: 650 }, { boy: [480, 400], x0: -110, y0: 142, x1: 600, y1: -30, s: .8, v: 60, bas: 94, dx: 372, dy: 226, r: 42, k: 32, alt: 280 }); });
  A.sahne('kapanis', function (kok) { return gokyuzu(kok, { boy: [1366, 560], x0: -180, y0: 392, x1: 1560, y1: 376, s: .98, v: 130, bas: 410, dx: 1040, dy: 236, r: 62, k: 48, alt: 460 }, { boy: [480, 330], x0: -110, y0: 150, x1: 600, y1: 20, s: .74, v: 60, bas: 77, dx: 372, dy: 220, r: 40, k: 30, alt: 260 }); });

  /* ---- 2. Tahmin: duran gemide ışık dümdüz gidip gelir. Uçur: ışık alt aynadayken gemi yola çıkar, ışık eğik gider ve üst aynaya değince film durur ---- */
  A.sahne('isinma', function (kok) {
    var svg = resim(kok), V, G, isin, top, g, golge, hal = 'dur', t = 0, B = .8, X, Y1, L, C, halka, T = A.tahmin(svg, { bas: .05, son: .96, uzak: 150, yer: function (k) { return { x: k * V.w, y: Y1, a: -PI / 2 }; } });
    function ciz() {
      var e = egik(X, Y1 + L, L, C, B, hal === 'uc' || hal === 'son' ? t : 0), u = hal === 'uc' || hal === 'son'; if (!u) e.y = Y1 + L - L * ucgen(C * t / L);
      G.yer(e.x, Y1 + L / 2); koy(top, e.x, e.y); isin(u ? e.d : ''); golge.style.display = u ? '' : 'none'; halka.style.display = hal === 'son' ? '' : 'none'; if (hal === 'son') koy(halka, e.x, e.y);
    }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 384], [480, 310]); L = V.dik ? 104 : 178; X = V.dik ? 156 : 340; Y1 = V.dik ? 108 : 118; C = L / .8; var p = uzay(svg, 0, 0, V.w, V.h), s = L / AR; golge = el('g', { transform: 'translate(' + X + ' ' + (Y1 + L / 2) + ')' }, p); aynalar(golge, L, 5.5 * s, 0, SOLUK); G = gemi(p, s, MOR, 'saat'); yuzKoy(G.ic, 12); isin = Isin(p, V.dik ? 4 : 6); halka = el('circle', { r: 11 * s, fill: 'none', stroke: ISIK, 'stroke-width': V.dik ? 4 : 6 }, p); top = nokta(p, 5.5 * s); g = el('g', {}, svg); ciz();
      },
      git: function (k, canli) { if (k && canli) { hal = 'kalk'; A.beklet(); } else { hal = k ? 'son' : 'dur'; t = k ? L / C / yav(B) : 0; } T.ciz(g); ciz(); },
      kare: function (dt) {
        if (hal === 'son' || (hal === 'dur' && A.az)) return; var e = t, tur = 2 * L / C; if (A.k && !A.bekler) dt *= 8; t += dt;
        if (hal === 'kalk' && (A.az || Math.floor(t / tur) > Math.floor(e / tur) || e === 0)) { hal = 'uc'; t = A.az ? 0 : t % tur; } if (hal === 'uc' && t >= L / C / yav(B)) { t = L / C / yav(B); hal = 'son'; A.sonra(.35, A.goster); } ciz();
      }
    };
  });

  /* ---- 3. Tren: önce trenle birlikte gideriz (top dümdüz çıkar, iner), sonra yerde dururuz (top kavisli gider). İzler yerdekine göredir ---- */
  A.sahne('tren', function (kok) {
    var svg = resim(kok), V, tren, kisi, top, agac, trav, iz, eski, dis, X = 0, K = 0, hv = 1, t = 0, bas0 = 0, tam = false, son = '', P = 1.5, TUT = .14, op = 0;
    function yuk(z) { z = z / P; z -= Math.floor(z); if (z < TUT) return 0; z = (z - TUT) / (1 - TUT); return 4 * z * (1 - z); }
    function topX() { return V.w / 2 + X - K + 24 * V.k; }
    function yol(a, b) { var d = '', n = Math.max(1, Math.ceil((b - a) / .03)), i, z; for (i = 0; i <= n; i++) { z = a + (b - a) * i / n; d += (i ? 'L' : 'M') + f1(topX() - V.u * (t - z)) + ' ' + f1(V.el - V.at * yuk(z)); } return d; }
    function ciz() {
      var x = V.w / 2 + X - K, z = yuk(t), h = Math.min(z * V.at / V.k, 13); koy(tren, x, V.y); koy(top, 24 * V.k, V.el - V.y - z * V.at); var m = A.cocuk({ ust: MOR, sac: '#5B3423', uzun: true, agiz: 1, om: [0, -80], el: [[17, -56 - h * .8], [29, -57 - h]], ayak: [[-9, 0], [9, 0]] }); if (m !== son) { son = m; kisi.innerHTML = m; }
      var u = ((-K % V.ar) + V.ar) % V.ar - V.ar; koy(agac, u, 0); koy(trav, ((-K % 60) + 60) % 60 - 60, 0); ver(iz, { d: hv === 0 && t > bas0 ? yol(bas0, t) : '' }); eski.style.display = tam ? '' : 'none'; ver(dis, { opacity: op.toFixed(3) });
    }
    function eskiYol() { var a = t - (topX() - V.sol + 40) / V.u, b = t + (V.sag + 40 - topX()) / V.u; ver(eski, { d: yol(a, b) }); }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 420], [480, 400]); var d = V.dik, w = V.en = d ? 300 : 540, h = d ? 200 : 276, y = V.y = d ? 312 : 350, i, a, ic; V.k = d ? .98 : 1.38; V.u = d ? 78 : 180; V.ar = d ? 200 : 420; V.el = y - (d ? 14 : 20) - 64 * V.k; V.at = d ? 78 : 118; var U = kenar(svg, V), sol = V.sol = U[0], sag = V.sag = U[1]; V.sp = Math.ceil((sag - sol + w + 110) / (V.u * P)) * V.u * P;
        agac = el('g', {}, svg); var yer = y + (d ? 22 : 28); for (i = Math.floor((sol - 90) / V.ar); i * V.ar < sag + 90 + V.ar; i++) { a = el('g', { transform: 'translate(' + (i * V.ar + V.ar * .28) + ' ' + yer + ') scale(' + (d ? .72 : 1.25) + ')' }, agac); A.sekil(a, 'M-7 0V-60H7V0Z', '#B98A5A', 4); A.sekil(a, 'M-30-52Q-60-70-42-100Q-40-140 0-144Q42-140 44-100Q60-70 30-52Q0-42-30-52Z', '#A9D8B2', 4); }
        el('rect', { x: sol - 9, y: yer, width: sag - sol + 18, height: V.h, fill: R.zemin }, svg); trav = el('g', {}, svg); var tr = ''; for (i = Math.floor(sol / 60); i * 60 < sag + 60; i++) tr += 'M' + (i * 60 + 10) + ' ' + (yer + 9) + 'h30'; A.cizgi(trav, tr, 7, '#A9B6CC'); A.cizgi(svg, 'M' + (sol - 9) + ' ' + yer + 'H' + (sag + 9), 5);
        eski = el('path', { fill: 'none', stroke: YESIL, 'stroke-width': d ? 4 : 5, opacity: .35, 'stroke-linejoin': 'round' }, svg);
        tren = el('g', { 'class': 'tren' }, svg); var r = 24, ust = d ? 26 : 34, tb = d ? 14 : 20, pw = w * .235, px = w * .29, py = -h + ust + (d ? 22 : 30), ph = h * .4; A.cizgi(tren, 'M' + (-w / 2 - 26) + ' ' + -tb * .5 + 'H' + (w / 2 + 26), 9, R.ink); [-1, 1].forEach(function (s) { [.34, .2].forEach(function (q) { var c = el('g', { transform: 'translate(' + s * w * q + ' ' + (yer - y - (d ? 13 : 17)) + ')' }, tren); el('circle', { r: d ? 13 : 17, fill: '#B9C5DA', stroke: R.ink, 'stroke-width': 4 }, c); el('circle', { r: 3, fill: R.ink }, c); }); });
        function kutu(x, y, w, h, r) { return 'M' + (x + r) + ' ' + y + 'h' + (w - 2 * r) + 'q' + r + ' 0 ' + r + ' ' + r + 'v' + (h - 2 * r) + 'q0 ' + r + ' ' + -r + ' ' + r + 'h' + -(w - 2 * r) + 'q' + -r + ' 0 ' + -r + ' ' + -r + 'v' + -(h - 2 * r) + 'q0 ' + -r + ' ' + r + ' ' + -r + 'Z'; }
        ver(A.sekil(tren, kutu(-w / 2, -h, w, h, r) + kutu(-px - pw / 2, py, pw, ph, 10) + kutu(px - pw / 2, py, pw, ph, 10), '#F7F9FC', 5), { 'fill-rule': 'evenodd' }); A.sekil(tren, 'M' + (-w / 2 + 2) + ' ' + (-h + ust - 8) + 'V' + (-h + r) + 'q0 ' + -r + ' ' + r + ' ' + -r + 'h' + (w - 4 - 2 * r) + 'q' + r + ' 0 ' + r + ' ' + r + 'V' + (-h + ust - 8) + 'Z', '#9BB5D9', 5); A.sekil(tren, 'M' + (-w / 2 + 2) + ' ' + -tb + 'H' + (w / 2 - 2) + 'V' + (-tb * .3) + 'q0 ' + tb * .3 + ' -8 ' + tb * .3 + 'H' + (-w / 2 + 10) + 'q-8 0 -8 ' + -tb * .3 + 'Z', '#9BB5D9', 5);
        ic = el('g', { transform: 'translate(0 ' + -tb + ') scale(' + V.k + ')' }, tren); kisi = ic; son = ''; iz = el('path', { fill: 'none', stroke: YESIL, 'stroke-width': d ? 5 : 7, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, svg); top = el('circle', { r: d ? 9 : 12, fill: YESIL, stroke: R.ink, 'stroke-width': d ? 3 : 4 }, tren);
        dis = el('g', { transform: 'translate(' + (d ? 424 : 1130) + ' ' + (V.h - (d ? 10 : 10)) + ')' }, svg); el('g', { transform: 'scale(' + (d ? -.74 : -.95) + ' ' + (d ? .74 : .95) + ')' }, dis).innerHTML = insan({ yas: 12, ust: MAVI }); if (tam) eskiYol(); ciz();
      },
      git: function (k, canli) {
        if (!k) { X = K = t = 0; hv = 1; op = 0; tam = false; } else if (!canli) { hv = 0; op = 1; X = K = 0; t = P * 2.5; bas0 = t; tam = true; eskiYol(); }                                                                        // canlı geçişte kamera yavaşça durur
        ciz();
      },
      kare: function (dt) {
        if (!A.k && A.az) return; t += dt; X += V.u * dt; if (A.k && hv > 0) { hv = Math.max(0, hv - dt / .9); if (!hv) bas0 = t; } K += V.u * YUM(hv) * dt; if (A.k) op = Math.min(1, op + dt / .6);
        if (A.k && V.w / 2 + X - K > V.sag + V.en / 2 + 45) { tam = true; eskiYol(); X -= V.sp; bas0 = t; } ciz();
      }
    };
  });

  /* ---- 4. Işığın sürati: iki gemi aynı anda, aynı yerden top ya da ışık atar; ilk varan varınca film durur. Topun sürati geminin süratiyle toplanır, ışığınki değişmez.
     Geri yön -0,6 ile sınırlı: Top da geri gider ama ekrandan çıkmaz ---- */
  A.sahne('isik', function (kok) {
    var svg = resim(kok), V, g, G = [], ok, atis = [], isin = [], hedef = [], iz, tut, dugme, v = .6, tur = 0, t = 0, hal = 'dur', elle = false, bek = 0, C, U = .5, onc = null, gec = Gecis(function () { return g; });
    function hiz(i) { return tur ? 1 : topla(U, i ? v : 0); }
    function yol() { return V.h0 - V.b0; }
    function son() { return yol() / C / Math.max(hiz(0), hiz(1)); }
    function ciz() {
      [0, 1].forEach(function (i) {
        var b = i ? v : 0, x = V.b0 + hiz(i) * C * t, y = V.y[i]; G[i].yer(V.b0 - V.r - 3 - G[i].boy + b * C * t, y); koy(atis[i], x, y); isin[i](tur && t > 0 ? 'M' + V.b0 + ' ' + y + 'H' + f1(Math.min(x, V.h0)) : ''); atis[i].firstChild.style.display = tur ? 'none' : ''; atis[i].lastChild.style.display = tur ? '' : 'none';
        ver(hedef[i], { stroke: hal === 'son' && x > V.h0 - 1 ? (tur ? ISIK : YESIL) : '#8FA3CF' });
      });
      var w = Math.abs(v) < .02 ? 0 : v * V.ol, X = V.b0 - V.r - 3 - G[1].boy, yy = V.y[1] + V.alt; ok.ciz(X, yy, w, 0); ok.g.style.display = hal === 'dur' && w ? '' : 'none'; koy(tut, X + w + (v < 0 ? -1 : 1) * V.tr * .9, yy); tut.style.display = elle && hal === 'dur' ? '' : 'none'; dugme.g.style.visibility = elle && hal === 'dur' ? '' : 'hidden'; iz.style.display = elle && hal === 'dur' && onc ? '' : 'none';
      if (onc) [0, 1].forEach(function (i) { ver(iz.children[i], { cx: f1(onc[i]) }); });
    }
    function at() { hal = 'uc'; t = 0; bek = 0; }
    function sifir() { hal = 'dur'; t = 0; dugme.yaz(tur ? 'Atılan: ışık' : 'Atılan: top'); ciz(); }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 384], [480, 340]); var d = V.dik, s = d ? .4 : .78, i, o = 23 / birim(svg, V); V.r = d ? 8 : 13; V.b0 = d ? 150 : 330; V.h0 = d ? 440 : 1150; V.y = d ? [66, 206] : [92, 248]; V.ol = d ? 68 : 190; V.alt = d ? 58 : 92; V.tr = d ? 15 : 19; C = (V.h0 - V.b0) / 2.1; g = el('g', { 'class': 'isikta' }, uzay(svg, 0, 0, V.w, V.h)); hedef = []; atis = []; isin = []; G = [];
        iz = el('g', {}, g); for (i = 0; i < 2; i++) el('circle', { cy: V.y[i], r: V.r, fill: 'none', stroke: SOLUK, 'stroke-width': 3 }, iz);
        for (i = 0; i < 2; i++) { hedef.push(el('circle', { cx: V.h0, cy: V.y[i], r: V.r * 2.3, fill: 'none', 'stroke-width': d ? 5 : 8 }, g)); isin.push(Isin(g, d ? 3 : 5)); G.push(gemi(g, s, i ? MOR : MAVI, 'yolcu')); yuzKoy(G[i].ic, 12); var a = el('g', {}, g); el('circle', { r: V.r, fill: YESIL, stroke: R.ink, 'stroke-width': 3 }, a); nokta(a, V.r * .85); atis.push(a); }
        A.cizgi(g, 'M' + 16 + ' ' + ((V.y[0] + V.y[1]) / 2 - (d ? 0 : 6)) + 'H' + (V.w - 16), 2, '#33406B'); ok = A.ok(g, '#fff', d ? 10 : 15); tut = topuz(g, V.tr, Math.max(o, V.tr + 8)); A.tut(svg, tut, { ad: 'Geminin sürati', cek: function (x) { var w = x - (V.b0 - V.r - 3 - G[1].boy); w -= (w < 0 ? -1 : 1) * V.tr * .9; v = SIN(Math.round(w / V.ol * 50) / 50, -.6, .9); if (Math.abs(v) < .06) v = 0; ciz(); }, tus: function (q) { v = SIN(Math.round((v + q * .1) * 100) / 100, -.6, .9); ciz(); }, koy: function () { if (hal === 'dur') at(); } });
        var b = d ? 22 : 30; dugme = A.dugme(g, d ? 386 : 1090, d ? 312 : 346, '', function () { if (hal !== 'dur' || gec.surer()) return; tur = 1 - tur; onc = null; sifir(); }, { b: b, w: b * 7 }); dugme.g.insertBefore(el('rect', { x: -b * 3.6, y: -o - 1, width: b * 7.2, height: 2 * o + 2, fill: 'transparent' }), dugme.g.firstChild); dugme.yaz(tur ? 'Atılan: ışık' : 'Atılan: top'); if (hal === 'son') t = son(); ciz();
      }, cik: function () { elle = false; onc = null; },
      git: function (k, canli) {
        if (k < 3) { elle = false; onc = null; v = .6; if (!canli || !k) { gec.sil(); tur = k > 1 ? 1 : 0; sifir(); if (k) { hal = 'son'; t = son(); } ciz(); return; } A.beklet(); if (k === 1) { gec.sil(); tur = 0; sifir(); at(); } else gec.basla(function () { tur = 1; sifir(); at(); }); return; }
        if (elle) return; elle = true; onc = null; if (canli) gec.basla(function () { tur = 1; v = .6; sifir(); }); else { gec.sil(); tur = 1; v = .6; sifir(); }          // soru ışık: denemeye ışıkla başlanır
      },
      kare: function (dt) {
        if (gec.kare(dt)) return; if (hal === 'uc') { t += dt * (!elle && A.k && A.k < 3 && !A.bekler ? 6 : 1); if (t >= son()) { t = son(); hal = 'son'; bek = 0; if (!elle) A.sonra(.3, A.goster); } ciz(); }
        else if (hal === 'son' && elle && (bek += dt) > 2 && !gec.surer()) { onc = [0, 1].map(function (i) { return V.b0 + hiz(i) * C * t; }); gec.basla(sifir); }
      }
    };
  });

  /* ---- 5. İki ışık saati: gemideki ışık eğik gider, yolu uzar, daha seyrek tıklar. Yerdeki saat N kez tıklayınca film durur.
     Yandaki iki sarı çubuk, ışıkların gittiği yolun uç uca açılmış hâlidir: Işık herkes için aynı süratle gittiğinden boyları her an eşittir. Tık çizgileri çubuğun üstüne, ışığın aynaya değdiği yere düşer ---- */
  A.sahne('saat', function (kok) {
    var svg = resim(kok), V, g, G, isinG, isinE, tg, te, ok, tut, cent = [], cub = [], eski, v = .8, t = 0, hal = 'dur', elle = false, onc = null, bek = 0, C, gec = Gecis(function () { return g; });
    function son() { return V.N * V.L / C; }
    function ciz() {
      var e = egik(V.x, V.y + V.L / 2, V.L, C, v, t), h = egik(V.x, V.ey + V.L / 2, V.L, C, 0, t); G.yer(e.x, V.y); koy(tg, e.x, e.y); koy(te, h.x, h.y); isinG(t > 0 ? e.d : ''); isinE(t > 0 ? h.d : '');
      [e.tik, h.tik].forEach(function (n, i) { cub[i](t > 0 ? 'M' + V.xt + ' ' + V.ys[i] + 'H' + f1(V.xt + C * t / V.L * V.ara) : ''); cent[i].forEach(function (c, j) { c.style.display = j < n ? '' : 'none'; if (!i) koy(c, V.xt + (j + 1) * V.ara / yav(v), V.ys[0]); }); });
      var gor = elle && hal === 'dur' && onc !== null; eski.style.display = gor ? '' : 'none'; if (gor) { var q = 'M' + V.xt + ' ' + V.ys[0] + 'H' + (V.xt + V.N * V.ara), a = V.ara / yav(onc); for (var j = 1; j * a <= V.N * V.ara + .01; j++) q += 'M' + f1(V.xt + j * a) + ' ' + (V.ys[0] - V.bo) + 'v' + 2 * V.bo; ver(eski, { d: q }); }
      var x = V.x + G.boy + 8, w = v < .02 ? 0 : v * V.ol; ok.ciz(x, V.y, w, 0); ok.g.style.display = hal === 'dur' && w ? '' : 'none'; koy(tut, x + w + V.tr * .9, V.y); tut.style.display = elle && hal === 'dur' ? '' : 'none';
    }
    function sifir() { hal = 'dur'; t = 0; ciz(); }
    function at() { hal = 'uc'; t = 0; bek = 0; }
    function tiklar() { return [egik(V.x, V.y + V.L / 2, V.L, C, v, t).tik, egik(V.x, V.ey + V.L / 2, V.L, C, 0, t).tik]; }          // gemideki, yerdeki: şimdiye dek kaç tık
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 384], [480, 318]); var d = V.dik, i, j, o = 23 / birim(svg, V); V.N = d ? 8 : 10; V.L = d ? 50 : 98; V.x = d ? 72 : 150; V.y = d ? 56 : 97; V.ey = d ? 236 : 276; V.ol = d ? 110 : 200; V.tr = d ? 15 : 19; C = V.L / .52; var s = V.L / AR, r = 5.5 * s, p = uzay(svg, 0, 0, V.w, V.h, 0), yer = V.ey + V.L / 2 + r + V.L * .085; el('rect', { x: 0, y: yer, width: V.w, height: V.h, fill: '#2C3A66' }, p); yildizlar(p, 0, 0, V.w, V.y * 2, d ? 14 : 34); g = el('g', { 'class': 'saatte' }, p);
        A.sekil(p, 'M' + (V.x - V.L * .42) + ' ' + yer + 'V' + (yer - V.L * 1.42) + 'H' + (V.x - V.L * .3) + 'V' + yer + 'Z', MAVI, d ? 3 : 4); A.sekil(p, 'M' + (V.x - V.L * .42) + ' ' + (yer - V.L * 1.42) + 'H' + (V.x + V.L * .34) + 'V' + (yer - V.L * 1.3) + 'H' + (V.x - V.L * .42) + 'Z', MAVI, d ? 3 : 4); A.kutu(p, V.x - V.L * .5, yer - 2, V.L, V.L * .1, 2, MAVI, d ? 3 : 4); aynalar(el('g', { transform: 'translate(' + V.x + ' ' + V.ey + ')' }, p), V.L, r, d ? 2.5 : 4); g.parentNode.appendChild(g);
        G = gemi(g, s, MOR, 'saat'); yuzKoy(G.ic, 12); isinE = Isin(g, d ? 3 : 5); isinG = Isin(g, d ? 3 : 5); tg = nokta(g, r); te = nokta(g, r); ok = A.ok(g, '#fff', d ? 10 : 15); tut = topuz(g, V.tr, Math.max(o, V.tr + 8)); A.tut(svg, tut, { ad: 'Geminin sürati', cek: function (x) { v = SIN(Math.round((x - V.x - G.boy - 8 - V.tr * .9) / V.ol * 100) / 100, 0, .95); if (v < .05) v = 0; ciz(); }, tus: function (q) { v = SIN(Math.round((v + q * .05) * 100) / 100, 0, .95); ciz(); }, koy: function () { if (hal === 'dur') at(); } });
        var b = d ? 24 : 32, xs = d ? 140 : 290; V.xt = d ? 270 : 460; V.ara = d ? 24 : 72; V.ys = [V.ey - (d ? 30 : 36), V.ey + (d ? 22 : 30)]; V.bo = d ? 13 : 20;
        ['gemideki', 'yerdeki'].forEach(function (m, i) { gokYazi(p, xs, V.ys[i] + b * .35, m, b, { yer: 'start', renk: i ? '#A9CBF5' : '#CDBEF2' }); }); eski = A.cizgi(g, '', d ? 4 : 6, '#46558A'); cub = [0, 1].map(function () { return Isin(g, d ? 4 : 6); });
        cent = [0, 1].map(function (i) { var L = []; for (j = 0; j < V.N; j++) { L.push(A.cizgi(g, 'M0 ' + -V.bo + 'V' + V.bo, d ? 6 : 9, i ? '#8FB8EC' : '#BBA9EA')); koy(L[j], V.xt + (j + 1) * V.ara, V.ys[i]); } return L; });
        if (hal === 'son') t = son(); ciz();
      }, cik: function () { elle = false; onc = null; },
      git: function (k, canli) {
        if (k < 2) { elle = false; onc = null; v = .8; gec.sil(); sifir(); if (k) { if (canli) at(); else { hal = 'son'; t = son(); ciz(); } } return; }
        if (elle) return; elle = true; onc = null; if (canli) gec.basla(sifir); else { v = .8; gec.sil(); sifir(); }
      },
      kare: function (dt) {
        if (gec.kare(dt)) return; if (hal === 'uc') { var o = tiklar(); t += dt; if (t >= son()) { t = son(); hal = 'son'; bek = 0; } tiklar().forEach(function (n, i) { if (n > o[i]) A.ses.tik(i, .6); }); ciz(); }        // gemideki kalın, yerdeki ince: yalnız ayırt edilsin diye
        else if (hal === 'son' && elle && (bek += dt) > 2.4 && !gec.surer()) { onc = v; gec.basla(sifir); }
      }
    };
  });

  /* ---- 6. İki oda: evde ve gemide aynı anda yakılan eş mumlar, eş saatler, atan kalpler. Gemidekilerin hepsi aynı oranda yavaştır.
     Saatler baştan işler (gemidekinin yavaş olduğu 5. ekranda görüldü); mum ve kalp Devam'la gelir, soru onlar. İki mum da bitene dek hiçbir şey durmaz, sonra sahne kararıp baştan oynar ---- */
  A.sahne('oda', function (kok) {
    var svg = resim(kok), V, g, O = [], t = 0, yt = 0, yak = false, don = false, SURE = 8, ORAN = [1, yav(.8)], SON = SURE / ORAN[1], ATIS = 1.2, gec = Gecis(function () { return g; });   // yak: mumlar yandı; don: hareket istemeyen bilgisayarda sahne durur
    function oda(i) {
      var d = V.dik, W = d ? 480 : 610, H = d ? 206 : 392, x = d ? 0 : i * 630, y = d ? i * 218 : 0, k = kirp(svg, 'rect', { x: x, y: y, width: W, height: H, rx: 14 }), p = el('g', { transform: 'translate(' + x + ' ' + y + ')' }, k), renk = i ? MOR : MAVI, yer = H - (d ? 26 : 46), q = {}; el('rect', { width: W, height: H, fill: i ? '#EFEAFB' : '#E6F0FD' }, p); el('rect', { y: yer, width: W, height: 80, fill: i ? '#CFC4EC' : '#D9B98A' }, p); A.cizgi(p, 'M0 ' + yer + 'H' + W, 4);
      /* pencere: evde bahçe, gemide kayan yıldızlar */
      var wx = W * .82, wy = H * (d ? .4 : .38), wr = d ? 44 : 70; if (i) { var c = kirp(p, 'circle', { cx: wx, cy: wy, r: wr }); el('rect', { x: wx - wr, y: wy - wr, width: 2 * wr, height: 2 * wr, fill: GECE }, c); q.yil = []; for (var j = 0; j < 9; j++) q.yil.push([el('path', { stroke: '#fff', 'stroke-width': d ? 2.5 : 3.5, 'stroke-linecap': 'round', opacity: .75 }, c), wy - wr + (j * 5 % 9 + .6) * 2 * wr / 9.6, (j * .37) % 1]); el('circle', { cx: wx, cy: wy, r: wr, fill: 'none', stroke: '#B9C5DA', 'stroke-width': d ? 10 : 15 }, p); el('circle', { cx: wx, cy: wy, r: wr + (d ? 6 : 9), fill: 'none', stroke: R.ink, 'stroke-width': 4 }, p); el('circle', { cx: wx, cy: wy, r: wr - (d ? 5 : 8), fill: 'none', stroke: R.ink, 'stroke-width': 3 }, p); q.w = [wx, wr]; }
      else { var c2 = kirp(p, 'rect', { x: wx - wr, y: wy - wr, width: 2 * wr, height: 2 * wr }); el('rect', { x: wx - wr, y: wy - wr, width: 2 * wr, height: 2 * wr, fill: CAM }, c2); el('ellipse', { cx: wx, cy: wy + wr * 1.15, rx: wr * 1.7, ry: wr * .5, fill: '#A9D8B2' }, c2); var ag = el('g', { transform: 'translate(' + (wx - wr * .3) + ' ' + (wy + wr * .8) + ') scale(' + wr / 105 + ')' }, c2); A.sekil(ag, 'M-7 0V-60H7V0Z', '#B98A5A', 5); A.sekil(ag, 'M-30-52Q-60-70-42-100Q-40-140 0-144Q42-140 44-100Q60-70 30-52Q0-42-30-52Z', '#8CCB9B', 5); A.cizgi(p, 'M' + wx + ' ' + (wy - wr) + 'V' + (wy + wr) + 'M' + (wx - wr) + ' ' + wy + 'H' + (wx + wr), 4); el('rect', { x: wx - wr, y: wy - wr, width: 2 * wr, height: 2 * wr, rx: 6, fill: 'none', stroke: R.ink, 'stroke-width': d ? 5 : 7 }, p); }
      /* masa ve mum */
      var mx = W * .17, my = yer - (d ? 46 : 78), mw = d ? 52 : 82; A.sekil(p, 'M' + (mx - mw * .74) + ' ' + my + 'V' + yer + 'M' + (mx + mw * .74) + ' ' + my + 'V' + yer, 'none', d ? 7 : 10); A.kutu(p, mx - mw, my - (d ? 6 : 8), mw * 2, d ? 11 : 15, 4, '#C08A52', 4); q.mum = [mx, my - (d ? 6 : 8), d ? 11 : 17, d ? 62 : 150]; q.govde = el('g', {}, p); q.fitil = A.cizgi(p, '', 3); q.alev = el('path', { fill: ISIK, stroke: R.ink, 'stroke-width': d ? 2.5 : 3.5, 'stroke-linejoin': 'round', d: 'M0 0C-9-3-11-13-6-20C-4-24 0-29 1-34C5-27 12-20 10-11C9-4 5 0 0 0Z' }, p);
      /* çocuk, kalbi, saat */
      var cx = W * .52, s = d ? 1.02 : 1.42; el('g', { transform: 'translate(' + cx + ' ' + (yer + (d ? 6 : 10)) + ') scale(' + s + ')' }, p).innerHTML = insan({ yas: 12, ust: renk }); q.kalp = el('path', { d: 'M0 9C-15-1-12-12-5.500-12C-2-12 0-9 0-7C0-9 2-12 5.500-12C12-12 15-1 0 9Z', fill: R.kirmizi, stroke: '#fff', 'stroke-width': 2.4 }, p); q.k = [cx, yer + (d ? 6 : 10) - 66 * s, s]; q.kad = kadran(el('g', { transform: 'translate(' + (d ? W * .355 : cx + 4) + ' ' + (d ? 54 : 76) + ')' }, p), d ? 32 : 48, renk); A.yazi(p, d ? 14 : 24, d ? 32 : 48, i ? 'Gemide' : 'Evde', { b: d ? 24 : 34, k: 700, yer: 'start' });
      el('rect', { x: x + 2, y: y + 2, width: W - 4, height: H - 4, rx: 13, fill: 'none', stroke: R.ink, 'stroke-width': 4 }, svg); O.push(q);
    }
    function vur(f) { f -= Math.floor(f); return f < .16 ? Math.sin(f / .16 * PI) : f < .3 ? .55 * Math.sin((f - .16) / .14 * PI) : 0; }
    function ciz() {
      O.forEach(function (q, i) {
        var u = yak ? Math.min(1, t * ORAN[i] / SURE) : 0, m = q.mum, h = m[3] * (1 - .93 * u), y = m[1] - h, w = m[2], dol = 'M' + (m[0] - w) + ' ' + m[1] + 'V' + f1(y + 4) + 'Q' + (m[0] - w * .5) + ' ' + f1(y - 2) + ' ' + m[0] + ' ' + f1(y + 2) + 'Q' + (m[0] + w * .6) + ' ' + f1(y + 5) + ' ' + (m[0] + w) + ' ' + f1(y + 2) + 'V' + m[1] + 'Z'; if (!q.p) q.p = A.sekil(q.govde, dol, '#FBF1DA', V.dik ? 3 : 4); else ver(q.p, { d: dol });
        ver(q.fitil, { d: 'M' + m[0] + ' ' + f1(y + 1) + 'v' + (V.dik ? -7 : -11) }); q.alev.style.display = yak && u < 1 ? '' : 'none'; q.kalp.style.display = yak ? '' : 'none'; var a = t * ORAN[i], z = 1 + .07 * Math.sin(a * 9) + .04 * Math.sin(a * 5.3), s = V.dik ? .62 : .95; koy(q.alev, m[0], y - (V.dik ? 4 : 6), [s * (2 - z), s * z]);
        koy(q.kalp, q.k[0] + 1, q.k[1], q.k[2] * (.92 + .34 * vur(t * ORAN[i] * ATIS))); q.kad.kur(t * ORAN[i] / SURE); q.kad.dolu(yak ? t * ORAN[i] / SURE : 0);
        if (q.yil) q.yil.forEach(function (s, j) { var f = 1 - ((yt * .8 + s[2]) % 1), l = q.w[1] * .42; ver(s[0], { d: 'M' + f1(q.w[0] - q.w[1] * 1.5 + f * q.w[1] * 3) + ' ' + f1(s[1]) + 'h' + f1(l) }); });
      });
    }
    return {
      boy: function () { V = A.tuval(svg, [1240, 392], [480, 424]); O = []; oda(0); oda(1); g = svg; ciz(); },
      git: function (k, canli) { if (canli && k === 2) return; don = A.az && !(canli && k); if (canli && k) { gec.basla(function () { yak = true; t = 0; }); return; } gec.sil(); yak = k > 0; t = k ? SURE : 0; ciz(); },
      kare: function (dt) {
        var g = gec.kare(dt); if (don || (A.az && yak && t >= SON)) { if (g) ciz(); return; } t += dt; yt += dt; if (yak && !A.az && !g && t > SON + 2) gec.basla(function () { t = 0; }); ciz();
      }
    };
  });

  /* ---- 7. İkizler: yolcu uzaktaki gezegene gidip döner. Evdeki yaşlanır. Yaşlar Yolculuk hesabından. Gemi yoldayken Özetle'ye basılırsa film hızlanır, söz gemi dönünce açılır ---- */
  A.sahne('ikiz', function (kok) {
    var svg = resim(kok), V, ev, yol, G, t = 0, z = 0, hal = 'dur', UZAK = 32, Y = Yolculuk(.999, UZAK, 1, 0), YAS = 8, HIZ = Y.son / 7.4, son = Y.son, gaz = 1;
    function ciz() {
      var q = Y.durum(t, z), u = q.x / UZAK, a = Math.atan2(V.g1[1] - V.g0[1], V.g1[0] - V.g0[0]) * 180 / PI; G.yer(V.g0[0] + (V.g1[0] - V.g0[0]) * u, V.g0[1] + (V.g1[1] - V.g0[1]) * u, a, q.yon); ver(G.ic, { opacity: (1 - q.dis).toFixed(3) }); ver(yol, { opacity: q.dis.toFixed(3) });
      var L = [[ev, YAS + t, .25, MAVI]]; if (q.dis > 0) L.push([yol, YAS + q.oz, .25, MOR]); if (q.dis < 1) L.push([G.ic, YAS + q.oz, .5]); tazele(L, hal !== 'uc');
    }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 420], [480, 390]); var d = V.dik, p = uzay(svg, 0, 0, V.w, V.h), D = d ? { x: 118, y: 382, r: 92 } : { x: 210, y: 432, r: 150 }, s = d ? .92 : 1.42; V.g0 = d ? [262, 208] : [470, 262]; V.g1 = d ? [330, 92] : [930, 128]; koy(gokcismi(p, 0), D.x, D.y, D.r);
        A.cizgi(p, 'M' + V.g0 + 'L' + V.g1, d ? 2.5 : 3, SOLUK).setAttribute('stroke-dasharray', '1 11'); koy(gokcismi(p, 1), d ? 428 : 1106, d ? 56 : 84, d ? 34 : 54); var a = [-.19, .19].map(function (u) { return el('g', { transform: 'translate(' + D.x + ' ' + D.y + ') rotate(' + u * 180 / PI + ') translate(0 ' + (-D.r + 3) + ') scale(' + (u > 0 ? -s : s) + ' ' + s + ')' }, p); }); ev = el('g', {}, a[0]); yol = el('g', {}, a[1]); G = gemi(p, d ? .52 : 1.02, MOR, 'yolcu'); ciz();
      },
      git: function (k, canli) { if (k === 2 && canli) { if (hal === 'uc') A.beklet(); return; } z = 0; gaz = 1; if (k && canli) { hal = 'uc'; t = 0; } else { hal = k ? 'son' : 'dur'; t = k ? son : 0; z = k ? 3 : 0; } ciz(); },
      kare: function (dt) { if (hal === 'dur' || (hal === 'son' && z >= 3)) return; if (hal === 'uc') { gaz += ((A.k > 1 ? 3 : 1) - gaz) * Math.min(1, dt * 5); t += dt * HIZ * gaz; if (t >= son) { t = son; hal = 'son'; A.sonra(.5, A.goster); } } else z += dt * 4; ciz(); }
    };
  });

  /* ---- 9. Uçak: kendi boyu kadar giderken ışık Dünya'nın çevresini bir kez dolaşır (250 m/s ile saniyenin yedide birinde 33 metre) ---- */
  function ucakSekli(ust, renk, soluk) {
    var g = el('g', {}, ust), I = soluk ? { fill: 'none', stroke: '#8FA9C9', 'stroke-width': 3, 'stroke-dasharray': '9 9', 'stroke-linejoin': 'round' } : { stroke: R.ink, 'stroke-width': 4.5, 'stroke-linejoin': 'round' }; function yol(d, f) { var e = el('path', { d: d }, g); if (!soluk) e.setAttribute('fill', f); ver(e, I); }
    if (soluk) { yol('M-100-18L-125-66H-98L-62-23H66Q110-20 125 3Q112 23 66 25H-52Q-104 20-120-6Z'); return g; }
    yol('M-104-14L-125-66H-98L-58-22Z', renk); yol('M-120-8Q-114-22-92-23H66Q110-20 125 3Q112 23 66 25H-52Q-104 20-120-8Z', '#F7F9FC'); yol('M-104 0L-124-8H-106L-78 4Z', renk); yol('M-4 26H34Q42 26 42 33T34 40H-4Z', '#B9C5DA'); yol('M-14 10L-58 58H-34L42 10Z', '#D3DBE8'); yol('M92-14Q106-9 113-3H92Z', CAM); for (var i = 0; i < 9; i++) el('circle', { cx: -68 + i * 17, cy: -6, r: 3.6, fill: R.ink }, g); return g;
  }
  A.sahne('ucak', function (kok) {
    var svg = resim(kok), V, pan, dis, u, golge, bulut, isin, top, q = 0, kay = 0, hb = 1, r = 0, hal = 'dur', t = 0;
    function ciz() {
      var a = YUM(q / .6), b = YUM((q - .5) / .5); ver(pan, { transform: V.dik ? 'translate(0 ' + (1 - a) * 90 + ')' : 'translate(' + (1 - a) * 315 + ' 0)' }); ver(dis, { opacity: b.toFixed(3) }); dis.style.display = b ? '' : 'none';
      koy(u, V.w0 / 2 + (V.x0 - V.w0 / 2) * YUM(q) + r * 250 * V.s, V.uy + (hal === 'dur' ? Math.sin(t * 1.3) * 4 : 0), V.s); golge.style.display = r > 0 ? '' : 'none'; koy(bulut, -(((kay % V.w0) + V.w0) % V.w0), 0); var e = -PI / 2 + r * 2 * PI, n = Math.max(1, Math.round(r * 60)), d = '', i; for (i = 0; i <= n; i++) { var c = -PI / 2 + r * 2 * PI * i / n; d += (i ? 'L' : 'M') + f1(V.cx + Math.cos(c) * V.R) + ' ' + f1(V.cy + Math.sin(c) * V.R); } isin(r ? d : ''); koy(top, V.cx + Math.cos(e) * V.R, V.cy + Math.sin(e) * V.R);
    }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 400], [480, 410]); var d = V.dik, W = V.w0 = d ? 480 : 610, H = d ? 200 : 400, i; V.s = d ? .82 : 1.1; V.x0 = d ? 124 : 158; V.uy = d ? 98 : 190; pan = el('g', {}, svg); var k = kirp(pan, 'rect', { width: W, height: H, rx: 14 }); el('rect', { width: W, height: H, fill: '#CFE8F7' }, k); bulut = el('g', {}, k);
        [[.1, .2, 1], [.52, .84, 1.25], [.88, .3, .8]].forEach(function (b) { for (i = 0; i < 2; i++) el('path', { transform: 'translate(' + (b[0] + i) * W + ' ' + b[1] * H + ') scale(' + b[2] * (d ? .7 : 1.1) + ')', d: 'M-44 14Q-62 12-58-3Q-54-16-38-13Q-32-32-10-28Q8-34 18-17Q42-22 46-3Q60 0 54 11Q50 15 44 14Z', fill: '#fff' }, bulut); });
        golge = ucakSekli(el('g', {}, k), '', true); koy(golge, V.x0, V.uy, V.s); u = ucakSekli(k, R.mavi); el('rect', { x: 2, y: 2, width: W - 4, height: H - 4, rx: 13, fill: 'none', stroke: R.ink, 'stroke-width': 4 }, pan);
        dis = el('g', {}, svg); var X = d ? 0 : 630, Y = d ? 210 : 0, p = uzay(dis, X, Y, W, H); V.cx = X + W / 2; V.cy = Y + H / 2; V.R = d ? 84 : 158; koy(gokcismi(p, 0), V.cx, V.cy, V.R * .82); isin = Isin(p, d ? 4 : 6); top = nokta(p, d ? 8 : 12); ciz();
      },
      git: function (k, canli) { if (k === 2 && canli) { if (hal !== 'son') A.beklet(); return; } if (!k) { q = r = 0; hb = 1; hal = 'dur'; } else if (!canli) { q = r = 1; hb = 0; hal = 'son'; } else { hal = 'ac'; q = r = 0; A.beklet(); } ciz(); },
      kare: function (dt) {
        if (hal === 'dur' && A.az) return; t += dt; var hz = A.k > 1 || (A.k && !A.bekler) ? 6 : 1;                                       // Devam'a erken basılırsa film hızlanır, atlamaz
         if (hal !== 'dur') hb = Math.max(0, hb - dt / .8); kay += dt * 70 * hb;
        if (hal === 'ac') { q = Math.min(1, q + dt * hz / 1.1); if (q >= 1) { hal = 'uc'; } } else if (hal === 'uc') { r = Math.min(1, r + dt * hz / 3.2); if (r >= 1) { hal = 'son'; A.sonra(.3, A.goster); } } else if (hal === 'son') return; ciz();
      }
    };
  });

  /* ---- 8 ve 10. Kendi yolculuğunu kur. Üstte uzay (geminin sürati, gezegenin uzaklığı), altta yaş çizgileri (kalkıştaki yaşlar). İkinci gemi, sefer sayısı, mola.
     Uzay her ekranda 25 ışık yılıdır. Zaman hep yerdeki saate göre akar; biri çok yaşlanınca film durur, gemi hâlâ yoldadır.
     "ışık" çizgisi, en hızlı gemide bile tutamağın sağında kalır (G.isik) ve en yakın gezegenden önce biter ---- */
  var UZ = [9, 25], OMUR = 100, YIL = 5, MOLA = [0, 6, 14], KIM = [MAVI, MOR, YESIL], PAS = ['#C6DCFA', '#DDD0F5', '#BFE6CF'], CAG = [[0, 13, 'çocuk'], [13, 25, 'genç'], [25, 60, 'yetişkin'], [60, 100, 'yaşlı']];
  A.deneme({
    ad: 'Dünya, gemiler, uzaktaki gezegen ve yaş çizgileri', bas: 'Uçur', adlar: ['evdeki', 'yolcu', '2. yolcu'],
    sorular: ['Kendi yolculuğunu kur. Kurcala, bak ne oluyor.', 'Evdeki yaşlansın, yolcu genç kalsın. Kaç yol bulursun?', 'Yaşları farklı başlasın, dönüşte yaşıt olsunlar. Olur mu?', 'İki gemi birlikte dönsün, yolcuları farklı yaşlansın.', 'Arkadaşına yolculuk kur: Dönünce kim daha yaşlı?'],
    kur: { v: [.8, .95], d: [14, 18], yas: [12, 12, 12], sefer: 1, mola: 0, iki: 0 },
    kod: [['v', .1, .99, .01, 2], ['d', UZ[0], UZ[1], .5, 2], ['yas', 4, 60, 1, 3], ['sefer', 1, 3, 1], ['mola', 0, 2, 1], ['iki', 0, 1, 1]],
    ayar: [{ ad: 'Sefer', k: 'sefer', sec: ['', '1', '2', '3'] }, { ad: 'Orada mola', k: 'mola', sec: ['yok', 'kısa', 'uzun'] }, { ad: '2. gemi', k: 'iki' }],
    kipirda: function (T) { return function (k) { T.sahne.kip = k * 2; T.sahne.ciz(); }; },          // yalnız çizim kıpırdar, durum değişmez
    sahne: function (T, o) {
      var D = T.D, G, svg, S = T.sahne = { kip: 0 }, E = {}, P, t = 0, z = 0, onc = null;
      function plan() {
        var U = [0, 1].map(function (i) { return Yolculuk(D.v[i], D.d[i], D.sefer, MOLA[D.mola]); }), n = D.iki ? 2 : 1, son = 0, dol = OMUR - D.yas[0], kim = 0, i; for (i = 0; i < n; i++) son = Math.max(son, U[i].son);
        for (i = 0; i < n; i++) { var a = 0, b = son, hd = OMUR - D.yas[i + 1]; if (U[i].durum(son).oz <= hd) continue; for (var j = 0; j < 50; j++) { var m = (a + b) / 2; if (U[i].durum(m).oz > hd) b = m; else a = m; } if (a < dol) { dol = a; kim = i + 1; } }
        return { U: U, n: n, son: Math.min(son, dol), yolda: dol < son - 1e-9, kim: kim };
      }
      function yaslar(t) { return [D.yas[0] + t, D.yas[1] + P.U[0].durum(t).oz, D.yas[2] + P.U[1].durum(t).oz]; }
      /* sınama için: çizmeden sonunu söyler */
      S.hesap = function () { P = plan(); var Y = yaslar(P.son); return { ev: Y[0], y1: Y[1], y2: Y[2], son: P.son, yolda: P.yolda, d1: P.U[0].son, d2: P.U[1].son }; };
      S.ornek = function (n) { P = plan(); var L = [], i, u, w; for (i = 0; i <= n; i++) { var a = P.son * i / n; u = P.U[0].durum(a); w = P.U[1].durum(a); L.push([a, u.x, u.oz, w.x, w.oz]); } return L; };
      S.durum = function () { return { t: t, z: z, son: P.son, bitti: T.gidiyor && t >= P.son, yas: yaslar(t), x: P.U.map(function (u) { return u.durum(t, z).x; }) }; };
      S.degis = function (k) { if (!D.sefer) D.sefer = 1; if (!k) onc = null; };
      function olcu() {
        var n = 2 + D.iki, y = G.yazi, h, dar = n > 2 && G.h < 240; G.et = dar ? 0 : y * 1.36;                                                                        // dar telefonda üç satır: Çağ adları kalkar, satırlar parmağa yetsin
        G.sat = dar ? SIN((G.h - 91) / 3, 34, 40) : SIN(G.h * (n === 2 ? .15 : .125), 40, n === 2 ? 66 : 58); G.H = G.h - n * G.sat - G.et - 3; h = G.serit = G.H / (n - 1); G.er = SIN(G.H * .24, 18, Math.min(74, G.en * .055)); G.k = Math.min(.95, G.H * .6 / 140, G.en * .00095); G.ey = G.H - G.er * .6;
        G.cx = Math.max(G.er + 8, (G.er + 138 * G.k) * .4 + 27 * G.k + 4); G.gs = Math.min(h / 166, G.en * .00068, 1); G.half = 118 * G.gs; G.pr = SIN(h * .27, 12, Math.min(34, G.en * .03)); G.x0 = 2 * G.cx + 104 * G.gs + 4; G.px = (G.en - G.x0 - G.half - 2 * G.pr - 16) / UZ[1];
        G.nx = G.x0 + G.half + 6; G.ol = UZ[0] * G.px - 1.9 * G.r - (G.ince ? 16 : 22); G.isik = G.nx + G.ol + 1.9 * G.r + (G.ince ? 5 : 7); G.y = D.iki ? [h * .5, h * 1.5] : [h * .52, h * .52];
        G.yr = Math.min(G.sat * .42, 26); G.tx = E.en + G.yr + (G.ince ? 14 : 34); G.tw = G.en - G.tx - G.yr - (G.ince ? 12 : 24);
      }
      function X(y) { return G.tx + y / OMUR * G.tw; }
      function gx(i, d) { return G.x0 + d * G.px + G.half + G.pr + 5; }
      S.boy = function (g, s) {
        G = g; svg = s; E = { ger: [], gez: [], gemi: [], isik: [], ok: [], tut: [], sin: [], insan: [], kisi: [], ad: [], bar: [] }; var y = G.yazi, i;
        el('rect', { width: G.en, height: G.h, fill: GECE }, svg); yildizlar(svg, 0, 0, G.en, G.h * .72, Math.round(G.en * G.h / 14000)); E.dunya = gokcismi(svg, 0);
        for (i = 0; i < 3; i++) E.insan.push(el('g', {}, el('g', {}, svg)));
        for (i = 0; i < 2; i++) E.ger.push(A.cizgi(svg, '', G.ince ? 2 : 3, SOLUK)); E.ger.forEach(function (e) { e.setAttribute('stroke-dasharray', '1 9'); }); for (i = 0; i < 2; i++) E.isik.push(nokta(svg, G.ince ? 5 : 8));
        [0, 1].forEach(function (i) {
          var q = el('g', { 'class': 'gezegen' }, svg); el('circle', { r: 26, fill: 'transparent', 'class': 'bos' }, q); q.cis = gokcismi(q, 1); q.hal = el('circle', { fill: 'none', 'stroke-width': G.ince ? 4 : 5, 'class': 'halkasi' }, q); var fark = 0; T.tut(q, { ad: i ? 'İkinci gezegenin uzaklığı' : 'Gezegenin uzaklığı', al: function (x) { fark = x ? x - gx(i, D.d[i]) : 0; }, cek: function (x) { if (T.koy('d', (x - fark - gx(i, 0)) / G.px, i)) T.degisti('d'); }, tus: function (d) { if (T.koy('d', D.d[i] + d, i)) T.degisti('d'); } }); E.gez.push(q);
          E.gemi.push(gemi(svg, 1, KIM[i + 1], 'yolcu'));
          var b = el('g', {}, svg); A.cizgi(b, '', G.ince ? 3 : 4, ISIK); gokYazi(b, 0, 0, 'ışık', y, { renk: '#FFE28F' }); E.sin.push(b); E.ok.push(A.ok(svg, '#fff', G.ince ? 10 : 15));
        });
        E.soz = gokYazi(svg, 0, 0, '', y * (G.ince ? 1.05 : 1.15));
        [0, 1].forEach(function (i) { E.tut.push(T.tutamak(svg, { yon: 'yatay', ad: i ? 'İkinci geminin sürati' : 'Geminin sürati', cek: function (x) { if (T.koy('v', (x - G.nx - G.r * .9) / G.ol, i)) T.degisti('v'); }, tus: function (d) { if (T.koy('v', D.v[i] + d * .05, i)) T.degisti('v'); } })); });
        E.ort = el('rect', { x: 0, width: G.en, height: G.h, fill: '#F7F9FC' }, svg); E.cag = CAG.map(function (c, j) { return { b: el('rect', { fill: j % 2 ? '#F7F9FC' : '#ECF1F9' }, svg), y: A.yazi(svg, 0, 0, c[2], { b: y, renk: '#4B5670' }) }; });
        E.en = 0; for (i = 0; i < 3; i++) { var c = el('g', {}, svg), r = el('rect', { rx: y * .22, fill: PAS[i] }, c), m = A.yazi(c, 0, y * .35, o.adlar[i], { b: y, k: 700 }), w = (m.getComputedTextLength() || o.adlar[i].length * y * .58) + y * .6; ver(r, { x: -w / 2, y: -y * .62, width: w, height: y * 1.24 }); c.w = w; E.ad.push(c); E.en = Math.max(E.en, w); } E.en += G.ince ? 10 : 24;
        for (i = 0; i < 3; i++) { var g2 = el('g', {}, svg); E.bar.push({ g: g2, a: el('rect', { fill: '#D3DBE8' }, g2), b: el('rect', { fill: PAS[i] }, g2), c: el('rect', { fill: KIM[i] }, g2), iz: el('circle', { fill: '#E3E9F2', stroke: '#9AA8C0', 'stroke-width': 2.5 }, g2) }); }
        [0, 1, 2].forEach(function (i) {
          var kilit = T.kilitli('yas'), q = el('g', { 'class': 'kisi' + (kilit ? ' kilit' : '') }, svg), fark = 0; el('rect', { x: -46, width: 92, fill: 'transparent', 'class': 'bos' }, q); q.hal = el('circle', { fill: '#fff', 'stroke-width': G.ince ? 3.5 : 5, 'class': 'halkasi' }, q); q.yuz = el('g', {}, el('g', {}, q)); E.kisi.push(q);          // tutulan yer kendi satırı kadar yüksek: komşusunu kapatmaz
          if (!kilit) T.tut(q, { ad: o.adlar[i] + ' kaç yaşında', al: function (x) { fark = x ? x - X(D.yas[i]) : 0; }, cek: function (x) { if (T.koy('yas', (x - fark - G.tx) / G.tw * OMUR, i)) T.degisti('yas'); }, tus: function (d) { if (T.koy('yas', D.yas[i] + d * 2, i)) T.degisti('yas'); } });
        });
      };
      S.hazir = function () {
        t = 0; z = 0; P = plan(); olcu(); var n = 2 + D.iki, i, bh = G.sat * .3; koy(E.dunya, G.cx, G.ey, G.er); ver(E.ort, { y: G.H }); E.soz.textContent = '';
        E.cag.forEach(function (c, j) { c.y.style.display = G.et ? '' : 'none'; var a = j ? X(CAG[j][0]) : G.tx - G.yr - 4, b = j < 3 ? X(CAG[j][1]) : G.en; ver(c.b, { x: a, y: G.H, width: b - a, height: G.h - G.H }); ver(c.y, { x: f1((a + Math.min(b, X(OMUR) + G.yr)) / 2), y: f1(G.h - G.et * .3) }); });
        for (i = 0; i < 3; i++) { var v = i < n ? '' : 'none', y = G.H + 3 + (i + .5) * G.sat, B = E.bar[i]; E.ad[i].style.display = B.g.style.display = E.kisi[i].style.display = E.insan[i].style.display = v; koy(E.ad[i], (G.ince ? 5 : 14) + E.ad[i].w / 2, y); E.kisi[i].y = y; [B.a, B.b, B.c].forEach(function (r) { ver(r, { y: f1(y - bh / 2), height: f1(bh), rx: f1(bh / 2), x: f1(X(0)) }); }); ver(B.a, { width: f1(G.tw) }); ver(B.iz, { cy: y, r: f1(G.yr * .8) }); ver(E.kisi[i].hal, { r: f1(G.yr) }); var ust = i ? 0 : Math.max(0, 44 - G.sat); ver(E.kisi[i].firstChild, { y: f1(-G.sat / 2 - ust), height: f1(G.sat + ust + (i === n - 1 ? Math.min(6, 3 + G.et) : 0)) }); ver(E.kisi[i].yuz.parentNode, { transform: 'translate(' + f1(G.yr * .04) + ' ' + f1(G.yr * .14) + ') scale(' + (G.yr / 16 * .64).toFixed(3) + ')' }); }
        for (i = 0; i < 2; i++) { var w = i < n - 1 ? '' : 'none'; [E.ger[i], E.gez[i], E.gemi[i].g].forEach(function (e) { e.style.display = w; }); ver(E.gez[i].cis, { transform: 'scale(' + G.pr + ')' }); ver(E.gez[i].hal, { r: G.pr + (G.ince ? 2 : 3) }); ver(E.gez[i].firstChild, { r: Math.max(25, G.pr + 8) }); }
        if (n < 3) E.isik[1].style.display = 'none'; E.sin.forEach(function (b, i) { var dar = n > 2 && G.serit < 90, u = dar ? 11 : Math.min(G.r + (G.ince ? 2 : 7), G.serit / 2 - G.yazi * 1.25); ver(b.firstChild, { d: 'M0-' + u + 'V' + u }); ver(b.lastChild, { y: f1(-u - G.yazi * .35) }); b.lastChild.style.display = dar && !i ? 'none' : ''; });
      };
      S.basla = function () {};
      S.ciz = function () {
        var i, n = P.n, Y = yaslar(t), uc = T.gidiyor, bitti = uc && t >= P.son, ac = n > 1 ? [-.42, 0, .42] : [-.24, .24, 0];
        var is = [[E.insan[0], Y[0], .25, KIM[0], 0]];
        for (i = 0; i < n; i++) {
          var u = P.U[i].durum(t, z), d = D.d[i] + (uc ? 0 : S.kip || 0), x = G.x0 + u.x * G.px, y = G.y[i], g = E.gemi[i], q = uc ? u.dis : 1; koy(g.g, x, y, [G.gs * (Math.abs(u.yon) < .03 ? .03 : u.yon), G.gs]); if (!uc) koy(g.g, x, y, G.gs); if (q > 0) is.push([E.insan[i + 1], Y[i + 1], .25, KIM[i + 1], i]); if (q < 1) is.push([g.ic, Y[i + 1], .5, 0, i]); ver(g.ic, { opacity: (1 - q).toFixed(3) }); ver(E.insan[i + 1], { opacity: q.toFixed(3) });
          koy(E.gez[i], gx(i, d), y); ver(E.ger[i], { d: 'M' + f1(G.x0) + ' ' + f1(y) + 'H' + f1(gx(i, d)) });
          var nx = G.nx, lx = nx + t * G.px, L = D.v[i] * G.ol; E.isik[i].style.display = uc && t > 0 && lx < G.en + 20 ? '' : 'none'; koy(E.isik[i], lx, y); E.ok[i].ciz(nx, y, uc ? 0 : L, 0); E.tut[i].g.style.display = E.sin[i].style.display = uc ? 'none' : ''; E.tut[i].yer(nx + L + G.r * .9, y); koy(E.sin[i], G.isik, y);
        }
        if (n < 2) { E.ok[1].ciz(0, 0, 0, 0); E.tut[1].g.style.display = E.sin[1].style.display = 'none'; }
        for (i = 0; i <= n; i++) {
          ver(E.insan[i].parentNode, { transform: 'translate(' + f1(G.cx) + ' ' + f1(G.ey) + ') rotate(' + (ac[i] * 57.3).toFixed(1) + ') translate(0 ' + f1(-G.er + 2 * G.k) + ') scale(' + (i ? '-' : '') + G.k.toFixed(3) + ' ' + G.k.toFixed(3) + ')' });
          var B = E.bar[i], k = E.kisi[i]; ver(B.b, { width: f1(X(D.yas[i]) - X(0)) }); ver(B.c, { x: f1(X(D.yas[i])), width: f1(Math.max(0, X(Y[i]) - X(D.yas[i]))), rx: 0 }); koy(k, X(Y[i]), k.y); is.push([k.yuz, Y[i], 1, 0, i > 1 ? 1 : 0]); B.iz.style.display = onc && onc[i] !== null ? '' : 'none'; if (onc && onc[i] !== null) ver(B.iz, { cx: f1(X(onc[i])) });
        }
        tazele(is, !uc || bitti); if (bitti && P.yolda && !E.soz.textContent) { E.soz.textContent = o.adlar[P.kim].charAt(0).toLocaleUpperCase('tr') + o.adlar[P.kim].slice(1) + ' çok yaşlandı, gemi hâlâ yolda.'; ver(E.soz, sozYeri()); }
      };
      function sozYeri() {
        var w = (E.soz.getComputedTextLength() || 300) / 2 + 6, b = G.yazi, en = 1e9, iyi = null, j; for (j = 0; j < 15; j++) (function (y) { for (var x = 2 * G.cx + w; x <= G.en - w; x += 12) {
          var c = 0; for (var i = 0; i < P.n; i++) [[G.x0 + P.U[i].durum(t, z).x * G.px, 110 * G.gs, 76 * G.gs], [gx(i, D.d[i]), G.pr + 3, G.pr + 3], [G.x0 + G.px * D.d[i] / 2, G.px * D.d[i] / 2, 1]].forEach(function (q) { var ox = Math.min(x + w, q[0] + q[1]) - Math.max(x - w, q[0] - q[1]), oy = Math.min(y + b * .85, G.y[i] + q[2]) - Math.max(y - b * .85, G.y[i] - q[2]); if (ox > 0 && oy > 0) c += ox * oy; }); if (c < en - 1) { en = c; iyi = { x: f1(x), y: f1(y + b * .38) }; }
        } })(b * .8 + (G.H - b * 1.6) * j / 14); return iyi || { x: f1(G.en / 2), y: f1(b * 1.4) };
      }
      S.kare = function (dt) {
        if (!T.gidiyor) return; if (t < P.son) { t = SIN(t + dt * YIL, 0, P.son); if (t >= P.son) { var Y = yaslar(t); onc = [Y[0], Y[1], P.n > 1 ? Y[2] : null]; T.soyle(P.yolda ? 'Gemi hâlâ yolda.' : 'Gemi döndü.'); } } else if (z < 4) z += dt * YIL; else return; S.ciz();
      };
      return S;
    }
  }, { gorev: { soru: 'Anne uzaya gidiyor. Dönünce kızı ondan yaşlı olsun, nasıl?', adlar: ['kızı', 'annesi', ''], kur: { v: [.6, .9], d: [11, 12], yas: [6, 30, 30] }, kilit: ['yas', 'iki'] } });

  $('#phet').onclick = function () { A.ac({ baslik: 'PhET: Işığın Bükülmesi', phet: 'https://phet.colorado.edu/sims/html/bending-light/latest/bending-light_tr.html' }); };
  A.basla({ dosya: '__AD__', yol: ['Giriş', 'Kavramlar', 'Deney', 'Tartışma'] });
})();

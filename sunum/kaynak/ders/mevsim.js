/* Mevsimler: slaytların sahneleri. Yerleri ve sözleri ders/mevsim.html içinde.
   Açılar derecedir. Yolda th: gezegenin güneşinden bakınca durduğu yön (0 sağda, 90 arkada, 180 solda; kuzeyden bakınca saatin tersine). Eksenin kuzey ucu sağa yatıktır: th 180 iken bizde haziran, th 0 iken aralık.
   Renkler: sarı ışık, kırmızı sıcak, mavi soğuk, mor eksen. */
(function () {
  'use strict';
  var A = window.Sunum, R = A.renk, el = A.el, $ = A.$, RAD = Math.PI / 180, TAU = Math.PI * 2, EGIM = 23.4, MOR = '#A98BF0', GECE = '#1B2544', TEN = '#E9B48C', sinir = A.sinir, yum = A.yumusak, no = 0;
  var resim = function (kok) { return $('.resim svg', kok); }, sn = function (d) { return Math.sin(d * RAD); }, cs = function (d) { return Math.cos(d * RAD); }, mod = function (a, b) { b = b || 360; a %= b; return a < 0 ? a + b : a; }, f1 = function (v) { return Math.round(v * 10) / 10; };
  /* değeri değişmeyen özellik yeniden yazılmaz: her karede çizilen sahnelerin yükü bununla azalır */
  function ver(e, o) { var c = e._son || (e._son = {}), k; for (k in o) if (c[k] !== o[k]) { c[k] = o[k]; e.setAttribute(k, o[k]); } return e; }
  /* parmağı izleyen değer: parmak bir uçtan ötekine geçince değer sıçramaz, saniyede en çok hiz kadar yürüyerek yetişir. al(): bugünkü değer, koy(v), tur: çevrim (360) ise kısa yandan döner */
  function Izle(al, koy, hiz, tur) {
    var h = null, p = 0, fark = function (v, a) { v -= a; return tur ? mod(v + tur / 2, tur) - tur / 2 : v; };
    return { cek: function (v) { if (h === null && Math.abs(fark(v, al())) <= 40) { koy(v); return; } if (h === null) p = al(); h = v; }, dur: function () { h = null; }, kare: function (dt) { if (h === null) return; var f = fark(h, p), s = hiz * dt; if (Math.abs(f) <= s) { p = h; h = null; } else p += f < 0 ? -s : s; koy(tur ? mod(p, tur) : p); } };
  }
  function ekle() { var s = {}; Array.prototype.forEach.call(arguments, function (o) { for (var k in o) s[k] = o[k]; }); return s; }
  function karis(a, b, k) { k = sinir(k, 0, 1); var x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16), s = 1; for (var i = 16; i >= 0; i -= 8) { var u = x >> i & 255; s = s * 256 + Math.round(u + ((y >> i & 255) - u) * k); } return '#' + s.toString(16).slice(1); }
  function kat(L, v) { for (var i = 1; i < L.length; i++) if (v <= L[i][0]) return karis(L[i - 1][1], L[i][1], (v - L[i - 1][0]) / (L[i][0] - L[i - 1][0])); return L[L.length - 1][1]; }
  function yildizlar(ust, w, h, n, bos) { var d = '', s = 7, r = function () { return (s = s * 16807 % 2147483647) / 2147483647; }; for (var i = 0; i < n; i++) { var x = r() * w, y = r() * h; r(); if (!bos || !bos(x, y)) d += 'M' + f1(x) + ' ' + f1(y) + 'h.01'; } return A.cizgi(ust, d, 3, '#7F8DB5'); }
  function gunes(ust, x, y, r) { return el('circle', { cx: x, cy: y, r: r, fill: R.sari, stroke: R.ink, 'stroke-width': Math.max(2.5, r * .1) }, ust); }

  /* ================= hesap =================
     Güneşin tepeden geçtiği enlem, öğle yüksekliği, gündüzün uzunluğu, bir günde gelen ışık: gerçek küre geometrisi */
  function tepe(eg, sx) { return Math.asin(sinir(sn(eg) * sx, -1, 1)) / RAD; }                                                        // sx: güneşe giden birim okun sağa bileşeni
  function yarim(en, d) { return Math.acos(sinir(-Math.tan(sinir(en, -89.9, 89.9) * RAD) * Math.tan(sinir(d, -89.9, 89.9) * RAD), -1, 1)); }      // gündüzün yarısı (radyan): 0 hiç doğmaz, pi hiç batmaz
  /* bir günde soğurulan ışığın ortalaması. Alçaktan gelen ışığın daha çoğu geri yansır: tutulan pay .52 ile .76 arasındadır */
  function tut(se, ce, sd, cd) { var a = se * sd, b = ce * cd, c = b < 1e-9 ? (a > 0 ? -1 : 1) : Math.max(-1, Math.min(1, -a / b)), H = Math.acos(c), k = Math.sqrt(1 - c * c), I = a * H + b * k; return I < 1e-6 ? 0 : (I * .52 + (a * a * H + 2 * a * b * k + b * b * (H + k * c) / 2) * .24) / Math.PI; }
  function emilen(en, d) { return tut(sn(en), cs(en), sn(d), cs(d)); }
  /* yol: güneşin sol ve sağ ucundaki uzaklıklar (Dünya'nınki 1). Basıklık e = (sol - sag) / (sol + sag); süre Kepler'den */
  function Yol(o) {
    var e = (o.sol - o.sag) / (o.sol + o.sag), a = (o.sol + o.sag) / 2, k = Math.sqrt((1 + e) / (1 - e));
    return { a: a, e: e, b: Math.sqrt(o.sol * o.sag), uzak: function (th) { return a * (1 - e * e) / (1 + e * cs(th)); },
      an: function (th) { var E = 2 * Math.atan2(sn(th / 2), k * cs(th / 2)); return mod((E - e * Math.sin(E)) / TAU, 1); },                   // yön -> yılın kaçta kaçı (0: sağ uç)
      yon: function (t) { var M = TAU * mod(t, 1), E = M, i; for (i = 0; i < 25; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E)); return mod(2 * Math.atan2(k * Math.sin(E / 2), Math.cos(E / 2)) / RAD); } };
  }
  /* iklim: 5 derecelik 37 kuşak, yılın 120 anı. Yer ışıkla ısınır, sıcaklığın dördüncü kuvvetiyle soğur, kuşaklar ısıyı paylaşır; deniz ve kalın hava yavaş ısınıp yavaş soğur */
  var N = 120, KUSAK = 37, ENLEM = [], AGIR = [], SE = [], CE = [], AT = 0, IKINCI = { x: -1.75, y: 1.35, g: [0, .3, .9] }, HAVA = [{ e: .76, g: 2.2, c: .8 }, { e: .59, g: 3.2, c: 1 }, { e: .43, g: 8, c: 1.9 }], SB = 5.67e-8;
  for (var q0 = 0; q0 < KUSAK; q0++) { ENLEM.push(q0 * 5 - 90); SE.push(sn(q0 * 5 - 90)); CE.push(cs(q0 * 5 - 90)); AGIR.push(Math.max(0, cs(q0 * 5 - 90)) + (q0 % 36 ? 0 : .01)); AT += AGIR[q0]; }
  function yer(o, th, Y) {                                                                                                          // gezegenin yeri ve güneşlere giden oklar
    var r = Y.uzak(th), x = r * cs(th), y = r * sn(th), L = [{ x: -cs(th), y: -sn(th), r: r, g: 1 }], g2 = IKINCI.g[o.iki || 0]; if (g2) { var u = IKINCI.x - x, v = IKINCI.y - y, m = Math.hypot(u, v); L.push({ x: u / m, y: v / m, r: m, g: g2 }); }
    L.forEach(function (s) { s.d = tepe(o.eg, s.x); }); return { x: x, y: y, r: r, isik: L };
  }
  function iklim(o) {
    var Y = Yol(o), H = HAVA[o.hava === undefined ? 1 : o.hava], C = 5.5 * H.c * (o.yuz ? 3.4 : 1) / Math.pow(Y.a, 1.5), F = new Float64Array(N * KUSAK), ort = new Float64Array(KUSAK), T = new Float64Array(KUSAK).fill(280), i, k, y, S = [];
    for (k = 0; k < N; k++) yer(o, Y.yon(k / N), Y).isik.forEach(function (u) { var g = 1361 * u.g / (u.r * u.r), sd = sn(u.d), cd = cs(u.d); for (var i = 0; i < KUSAK; i++) { var v = g * tut(SE[i], CE[i], sd, cd); F[k * KUSAK + i] += v; ort[i] += v / N; } });
    function adim(L, b, h) { var i, tb = 0, z; for (i = 0; i < KUSAK; i++) tb += T[i] * AGIR[i]; tb /= AT; for (i = 0; i < KUSAK; i++) { z = T[i]; T[i] = z + h * (L[b + i] - H.e * SB * z * z * z * z + H.g * (tb - z)); } }
    for (k = 0; k < 160; k++) adim(ort, 0, .11);                                                                                        // önce yıl ortalaması otursun
    for (y = 0; y < 5; y++) for (k = 0; k < N; k++) { if (y === 4) S.push(Array.from(T)); adim(F, k * KUSAK, TAU / N / C); }
    for (i = 0; i < KUSAK; i++) { var kay = T[i] - S[0][i]; for (k = 0; k < N; k++) S[k][i] += kay * (.5 - k / N) - 273.15; }                     // yılın sonu başına tam otursun
    return { yol: Y, S: S };
  }
  function oku(S, en, t) { var a = (sinir(en, -90, 90) + 90) / 5, i = Math.min(KUSAK - 2, Math.floor(a)), u = a - i, b = mod(t, 1) * N, k = Math.floor(b) % N, v = b - Math.floor(b), l = (k + 1) % N; return (S[k][i] * (1 - u) + S[k][i + 1] * u) * (1 - v) + (S[l][i] * (1 - u) + S[l][i + 1] * u) * v; }
  function gidis(S, en, t) { return sinir((oku(S, en, t + .02) - oku(S, en, t - .02)) / (.04 * TAU) / 8, -1, 1); }                        // ısınıyor +, soğuyor -
  /* Dünya: en yakın yer sağda (3 Ocak dolayı), en uzak yer solda. Gerçek yönü 12,9 derece ileridedir: isinma ekranı onu kullanır */
  var DUNYA = { eg: EGIM, sol: 1.0167, sag: .9833 }, IKD = iklim(DUNYA), TR = 39, AU = -35;
  /* bir yerin o andaki hâli: çizimlerin istediği her şey */
  function hal(o, S, Y, en, th) {
    var P = yer(o, th, Y), t = Y.an(th), s = P.isik[0], D = { T: oku(S, en, t), m: gidis(S, en, t), z: en - s.d, buyuk: 1 / P.r, gun: [[0, yarim(en, s.d)]] }, k = P.isik[1];
    if (k) {                                                                                                                       // ikinci güneş, birincisi tepedeyken nerede: yerel yukarı yönü eksen etrafında döndürülür
      var n = [sn(o.eg), 0, cs(o.eg)], c = function (a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }, a = [s.x, s.y, 0], b = [k.x, k.y, 0], m = c(a, n), e1 = a.map(function (v, i) { return v - m * n[i]; }), l = Math.hypot(e1[0], e1[1], e1[2]); if (l < 1e-4) { e1 = [0, 1, 0]; l = 1; } e1 = e1.map(function (v) { return v / l; });
      var e2 = [n[1] * e1[2] - n[2] * e1[1], n[2] * e1[0] - n[0] * e1[2], n[0] * e1[1] - n[1] * e1[0]], yuk = e1.map(function (v, i) { return v * cs(en) + n[i] * sn(en); }), gun = e1.map(function (v, i) { return v * sn(en) - n[i] * cs(en); });
      D.gun.push([Math.atan2(c(b, e2), c(b, e1)), yarim(en, k.d)]); D.z2 = Math.atan2(c(b, gun), c(b, yuk)) / RAD; D.h2 = Math.asin(sinir(c(b, yuk), -1, 1)) / RAD; D.g2 = k.g; D.buyuk2 = 1.6 / k.r;
    }
    return D;
  }

  /* ================= küre =================
     Bakis(eg, elv): ekseni eg kadar sağa yatık küreye, yol düzleminden elv kadar yukarıdan bakış. Nokta -> [sağ, yukarı, bize doğru] */
  function Bakis(eg, elv) {
    var ce = cs(eg), se = sn(eg), cl = cs(elv), sl = sn(elv), X = -sl * se, Y = -cl;
    return { eg: eg, elv: elv, k: [ce, se, cl, sl], n: [se, ce * cl, ce * sl], on: Math.atan2(Y, X), B: Math.asin(sinir(sl * ce, -1, 1)),
      nokta: function (en, bo) { var c = Math.cos(en), x = c * Math.cos(bo), y = c * Math.sin(bo), z = Math.sin(en), a = x * ce + z * se, b = -x * se + z * ce; return [a, y * sl + b * cl, -y * cl + b * sl]; },
      isik: function (s) { return [s.x, s.y * sl, -s.y * cl]; }, ters: function (s) { return [s.x * ce, s.y, s.x * se]; } };                         // ters: güneşin yönü kürenin kendi eksenlerinde
  }
  var P2 = function (p, r) { return f1(p[0] * r) + ' ' + f1(-p[1] * r); };
  function yay(r, a, b, uzun, ters) { return 'A' + r + ' ' + r + ' 0 ' + (uzun ? 1 : 0) + ' ' + (ters ? 1 : 0) + ' ' + f1(Math.cos(b) * r) + ' ' + f1(-Math.sin(b) * r); }
  /* enlemi fi'den büyük olan yerlerin görünen parçası */
  function baslik(V, fi, r) {
    var f = fi * RAD, c = Math.abs(fi) > 89.9 ? (fi > 0 ? 2 : -2) : -Math.tan(f) * Math.tan(V.B), w, i, d = '', a, b, q, son, tam = 'M' + -r + ' 0A' + r + ' ' + r + ' 0 0 1 ' + r + ' 0A' + r + ' ' + r + ' 0 0 1 ' + -r + ' 0Z';
    if (fi <= -89.9) return tam; if (fi >= 89.9) return ''; if (c >= 1) return fi < 0 ? tam : ''; w = c <= -1 ? Math.PI : Math.acos(c);
    for (i = 0; i <= 36; i++) { q = V.nokta(f, V.on - w + 2 * w * i / 36); if (!i) a = Math.atan2(q[1], q[0]); d += (i ? 'L' : 'M') + P2(q, r); } if (c <= -1) return d + 'Z';
    b = Math.atan2(q[1], q[0]); var k = Math.atan2(V.n[1], V.n[0]), d1 = mod(k - b, TAU), d2 = mod(a - b, TAU); return d + (d1 < d2 ? yay(r, b, a, d2 > Math.PI, false) : yay(r, b, a, TAU - d2 > Math.PI, true)) + 'Z';
  }
  /* ışığın değmediği yarı. s: Bakis.isik */
  function karanlik(s, r) {
    var L = Math.hypot(s[0], s[1]), e = L > 1e-4 ? [s[0] / L, s[1] / L] : [1, 0], b = Math.atan2(e[0], -e[1]), d = '', i, c, z;
    for (i = 0; i <= 30; i++) { c = Math.cos(Math.PI * i / 30); z = -s[2] * Math.sin(Math.PI * i / 30); d += (i ? 'L' : 'M') + P2([-e[1] * c + e[0] * z, e[0] * c + e[1] * z], r); }
    return d + yay(r, b + Math.PI, b + Math.PI / 2, false, true) + yay(r, 0, b, false, true) + 'Z';
  }
  /* kıyılar elle sadeleştirildi: [boylam, enlem] */
  var HARITA = { kara: '-17,15 -16,21 -13,27.5 -9.8,31.5 -6,35.8 -2,35.1 3,36.8 10,37.3 11,33.7 15,32.4 20,30.9 22,32.8 25,31.7 30,31.2 32.5,31.2 32.6,29.8 35.5,24 37.2,21 38.5,18 43,12.5 51.2,11.9 48,4.5 42,-1.5 39,-6 40.5,-11 40.5,-15 35,-20 35.5,-24 32.8,-26 32,-29 28,-33 22,-34.2 18.4,-34.2 17,-29 14.5,-23 11.8,-17 13.8,-11 12,-5 9,-1 9.5,4 5.5,4.4 2,6.3 -4,5.2 -8,4.4 -13,8.5 -15,11|-9,37 -9.5,38.7 -9,43 -1.8,43.4 -1.2,46 -4.7,48.4 1.6,50.1 4,52 8.5,53.8 8.2,57 10.6,57.7 10.5,54.5 14,54 19,54.4 21,57 24,57.2 23.5,59.2 30,60 25,60.2 21.5,60.8 21.3,63 25.5,65.2 22,65.8 17.5,62 18.5,59.8 16.5,57 14.3,55.5 12.8,55.6 11,59 7,58 5,60.5 6,62.5 12,66 16,69 25.7,71 31,70 41,67.5 40,66 34,66.6 37,64 40,64.6 44,66.5 46,68 54,68.5 60,69.5 68,68.8 68,72.8 73,72.5 80,73.5 87,75 104,77.7 113,74 130,71 140,72.5 160,70 170,70 180,68.9 190,66 180,65 179,62.5 170,60 163,58 162,55 156.7,51 155.6,57 163,62 155,59.5 142,59.2 135,54.6 141,53 140,48.5 135.5,44 130.7,42.3 127.5,39.7 129.4,36 126.4,34.4 125,38 121.5,39 122,40.5 118,39 122.5,37 119.2,35 121.9,31.5 121,28 118,24.5 114,22.3 108,21.6 105.7,19 109,13 106.7,10.4 105,8.7 105,10.5 100.5,13.4 99.2,10 103.5,4.5 104.2,1.3 101.3,2.8 98.3,8 98.5,13 97.5,16.8 94.3,16 94,19 91.5,22.7 87,21.5 82.3,16.6 80.2,13 79.8,10.3 77.5,8.1 74.8,13 72.8,19 72.6,21.5 70,20.9 68.9,22.5 66.7,25 61.5,25.1 57,27 54,26.5 51,28.8 48.5,30 50,26.8 51.5,25.5 54,24.2 56.3,26 59.8,22.5 55,17.3 45,12.8 43.3,12.8 42.5,16.5 39,21.5 35,28 34.9,29.5 34.3,31.3 36,35 36.2,36.6 34.5,36.6 32.5,36.1 30.6,36.8 29.5,36.2 27.5,36.8 26.3,38.3 26.2,40.3 23.5,40.5 24,38 22.5,36.5 21,38.5 19.4,41 19,42.3 14,45.3 12.4,45 12.5,44 16,42 18.4,40.2 16.6,40.4 17,39 15.8,38 15.6,40 12,42 8.9,44.4 4,43.4 3.2,42 0,39.5 -0.5,37.7 -2.5,36.8 -5.5,36|-168,65.7 -156.5,71.3 -141,69.7 -128,70 -115,68 -108,68 -95,68 -94,72 -85,69.5 -81.5,68 -87,64 -94,61 -92.5,57 -82.3,55 -80,51.3 -79,54.5 -77,60 -78,62.5 -70,61 -65,59 -60,55 -56,52 -66,50.2 -65,48 -61,46 -66,43.7 -70.5,43 -70,41.7 -74,40.5 -76,36.9 -76,35 -81,31.5 -80.2,26 -81.2,25.2 -82.8,28 -84.5,30 -89.5,30 -94,29.5 -97.4,27 -97.5,22 -95,18.7 -91,18.7 -90.3,21 -87,21.5 -88.5,16 -83.5,15 -83.5,11 -80,9.2 -77.3,8.5 -80,7.3 -85.7,10 -87.6,13 -94,16.2 -105.6,20.4 -109,25.7 -114.7,31.5 -109.5,23 -112,26 -117,32.5 -121,35 -124.3,40.3 -124.5,48.3 -130,54.5 -137,58.7 -148,60 -153,59 -163,54.7 -157.5,58.7 -165,61 -161,64|-77.3,8.5 -72,12 -62,10.7 -52,4.8 -50,0 -44,-2.6 -35,-5.5 -35,-9 -39,-13.5 -39.7,-19.5 -42,-23 -48.5,-26.5 -53.5,-33.7 -58,-34.5 -57,-37.5 -62,-39 -65,-42 -66,-46 -68.5,-50.5 -65.5,-54.8 -71,-54.5 -75,-50 -73.5,-42 -73.5,-37 -71.5,-30 -70.3,-18.3 -76,-14 -81.2,-6 -80,-2.5 -78.5,1.5 -77.5,4.5|-62,66.5 -68,70 -80,73.7 -89,73 -78,68.5 -73,64.5 -66,62|-117,71 -105,73 -102,69 -114,69.3|-5.5,50.1 1.3,51.2 1.7,52.7 -1.5,55 -2,57.6 -5,58.6 -6,56.5 -3.2,54.8 -4.5,53.2 -5,51.8|-10,52 -6.3,52.2 -6,54.5 -8,55.2 -10,54|-24,65.5 -22.5,63.9 -18.5,63.4 -14,64.6 -15,66.3 -21,66.2|44,-25 47,-25 50.3,-15.5 49.2,-12 44.5,-16.2 43.3,-22|130,31.3 132,34 136.8,34 140.8,35.7 141.9,39.5 141.3,41.4 139.9,39.5 137,37 133,35.5 130,33.8|140,42 143.2,42 145.5,43.3 141.7,45.4|95.3,5.6 98.7,1.7 102,-4 105.8,-5.8 106,-3 103.5,0 100,3|105.3,-6.5 114.5,-8.6 112.5,-6.8 108.5,-6.6|109,1.5 110,-2.9 116,-4 119,1 117,7 113,3.2|131,-0.8 135,-3.3 141,-2.6 147.5,-6 150.8,-10.5 146.5,-8.8 141,-9 138,-8 133,-4|120.5,18.5 122.2,18.3 124,13 126.3,8 125.3,5.8 122,7 121.5,12.5|119.5,-5.5 120,1 125,1.5 121.5,-1 122.5,-5|172.7,-34.5 178.4,-37.7 175.3,-41.5 170.5,-45.9 166.6,-46 172.5,-40.7 174.6,-39 174.8,-37|113.5,-22 114.2,-26.5 115.7,-31.5 115,-34.3 118,-35 123.8,-33.9 129,-31.7 134,-32.8 137.8,-32.6 138.5,-35.6 140.5,-38 144,-38.6 146.4,-39.1 150,-37.4 151.3,-33.8 153.4,-28.5 152.8,-25 149.5,-22.3 146.2,-19 145.4,-15 142.5,-10.7 141.6,-13 140.8,-17.5 136.2,-15.5 136.8,-12.2 132.5,-11.4 130,-14.5 126,-14 122.2,-17.5 121.5,-19 117,-20.7|144.7,-40.8 148.2,-40.9 147.5,-43.4 146,-43.5',
    buz: '-73,78.3 -60,82 -32,83.6 -18,80 -20,74 -24,70 -40,65 -43.5,60 -51,64 -54,69.5 -58,75.5|-180,-78 -160,-77.5 -140,-75 -120,-74 -100,-72.5 -80,-73 -68,-67 -58,-63.3 -61,-67.5 -62,-74.5 -60,-77.5 -40,-78 -25,-74 -10,-71 10,-70 30,-69.5 50,-66.7 70,-68.5 90,-66.7 110,-66 130,-66.2 150,-68.5 170,-71.5 165,-77.8|-75,78 -90,77 -92,81 -70,83 -62,82.3',
    deniz: '28,42 27.7,43.3 29,45 31,46.5 33,46 33.6,44.6 36.5,45.2 39,47 38,45.4 37.5,44.7 41.5,42.5 41.5,41.5 38.3,41 36.3,41.3 35,42 33.3,42 31.4,41.3 29.1,41.2|47.5,45.5 51,46.8 53,45.2 51,44.5 52.8,42 53.8,39 53.8,37 50,37.3 49,38.5 49.5,40.5 47.5,43' };
  /* düşsel gezegenin karaları: çok karalı ve çok denizli. Bakılan yanın ortası -95 boylamıdır */
  var DUSSEL = ['-150,62 -128,74 -96,70 -84,58 -92,46 -78,34 -84,18 -70,4 -78,-14 -92,-30 -96,-48 -108,-40 -108,-20 -122,-6 -138,2 -146,18 -134,30 -148,44|-62,52 -44,60 -24,50 -20,30 -34,14 -30,-6 -44,-18 -56,-4 -58,18 -68,34|-64,-38 -40,-34 -30,-52 -52,-62 -70,-52|-166,-18 -150,-14 -142,-32 -152,-50 -168,-44|-130,-62 -100,-68 -70,-72 -110,-80 -150,-72|-172,36 -160,30 -158,14 -170,12',
    '-112,52 -98,58 -88,50 -94,42 -108,44|-74,14 -64,20 -56,10 -64,2|-126,8 -114,14 -110,2 -120,-6|-92,-24 -78,-22 -74,-34 -86,-40|-46,-40 -34,-36 -32,-50|-150,-34 -140,-30 -138,-44 -148,-46|-150,38 -140,42 -138,32'];
  function kiyi(s) {
    return s.split('|').map(function (t) {
      var L = t.split(' ').map(function (a) { return a.split(',').map(Number); }), P = [];
      L.forEach(function (a, i) { var b = L[(i + 1) % L.length], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 6)); if (Math.abs(b[0] - a[0]) > 180) n = 1; for (var j = 0; j < n; j++) P.push([(a[1] + (b[1] - a[1]) * j / n) * RAD, (a[0] + (b[0] - a[0]) * j / n) * RAD]); }); return P;
    });
  }
  Object.keys(HARITA).forEach(function (k) { HARITA[k] = kiyi(HARITA[k]); }); DUSSEL = DUSSEL.map(kiyi);
  /* kıyı noktalarının birim okları bir kez hesaplanır. İki pikselden sık duran noktalar atılır */
  function seyrek(L, r) {
    var en = Math.min(.11, 2 / r); return L.map(function (P) { var Q = [], x = 9, y = 0, z = 0; P.forEach(function (p) { var c = Math.cos(p[0]), a = c * Math.cos(p[1]), b = c * Math.sin(p[1]), d = Math.sin(p[0]); if (x < 9 && Math.hypot(a - x, b - y, d - z) < en) return; x = a; y = b; z = d; Q.push(a, b, d); }); return Q; }).filter(function (Q) { return Q.length > 8; });
  }
  var KU = [], KV = [], KW = [];
  function karalar(V, L, don, r) {                                                                                                 // görünmeyen kıyı, kürenin kenarı boyunca yürür
    var d = '', k = V.k, cd = Math.cos(don), sd = Math.sin(don), a1 = cd * k[0], a2 = -sd * k[0], a3 = k[1], b1 = sd * k[3] - cd * k[1] * k[2], b2 = cd * k[3] + sd * k[1] * k[2], b3 = k[0] * k[2], c1 = -sd * k[2] - cd * k[1] * k[3], c2 = -cd * k[2] + sd * k[1] * k[3], c3 = k[0] * k[3];
    L.forEach(function (Q) {
      var n = Q.length / 3, i, j, m, on = false, once = null, ilk = true; for (i = j = 0; i < n; i++, j += 3) { var x = Q[j], y = Q[j + 1], z = Q[j + 2]; KU[i] = x * a1 + y * a2 + z * a3; KV[i] = x * b1 + y * b2 + z * b3; if ((KW[i] = x * c1 + y * c2 + z * c3) > 0) on = true; } if (!on) return;
      for (i = 0; i <= n; i++) {
        j = i % n; var u = KU[j], v = KV[j], a = null; if (KW[j] < 0) {
          var h = 1.02 / (Math.hypot(u, v) || 1e-6); u *= h; v *= h; a = Math.atan2(v, u); if (once !== null) { var f = mod(a - once + Math.PI, TAU) - Math.PI, s = Math.floor(Math.abs(f) / .16); if (!s && i < n && KW[(j + 1) % n] < 0) continue; for (m = 1; m <= s; m++) { var b = once + f * m / (s + 1); d += 'L' + f1(Math.cos(b) * 1.02 * r) + ' ' + f1(-Math.sin(b) * 1.02 * r); } }
        } d += (ilk ? 'M' : 'L') + f1(u * r) + ' ' + f1(-v * r); ilk = false; once = a;
      } d += 'Z';
    }); return d;
  }
  /* küre çizimi. o.elv bakış yüksekliği, o.eksen: ekseni göster, o.halka: enlem çemberi, o.dussel: düşsel gezegen (iklim renkleri), o.uc, o.dip, o.mil: eksenin üst ve alt ucu ile kalınlığı.
     ciz({ x, y, eg, don, isik: [{x, y}], en, bo }) ; bo: noktanın boylamı (yoksa nokta çizilmez) */
  var KARA = [[-1.5, '#FFFFFF'], [6, '#B9CDAE'], [30, '#7CC48A'], [40, '#E8D59C'], [58, '#CFA778'], [1e9, '#9C6B5A']], SU = [[-3, '#E6F1FA'], [75, '#8FB8EC'], [1e9, '#C9B9A6']];
  function Kure(ust, r, o) {
    o = o || {}; var g = el('g', {}, ust), id = 'kr' + ++no, arka = el('g', {}, g), hava = o.dussel ? el('circle', { r: r, fill: '#5F86C9', opacity: .55 }, g) : null, dis = el('circle', { r: r, fill: '#8FB8EC' }, g), w = Math.max(2.4, r * .045), V, son = {}, mil = [], BAS = {}, H = {}; Object.keys(HARITA).forEach(function (k) { H[k] = o.dussel ? null : seyrek(HARITA[k], r); }); if (o.dussel) H = DUSSEL.map(function (L) { return seyrek(L, r); });
    function milciz(k) { var a = el('g', {}, k); return [A.cizgi(a, '', (o.mil || r * .1) + 4, R.ink), A.cizgi(a, '', o.mil || r * .1, MOR)]; }
    if (o.eksen !== false) mil[0] = milciz(arka);
    var su = el('g', {}, g), kara, buz, gol, kes; if (o.dussel) { kes = el('path', {}, el('clipPath', { id: id }, g)); kara = el('g', { 'clip-path': 'url(#' + id + ')' }, g); } else { kara = el('path', { fill: '#7CC48A' }, g); buz = el('path', { fill: '#FFFFFF' }, g); gol = el('path', { fill: '#8FB8EC' }, g); el('circle', { r: r }, el('clipPath', { id: id }, g)); [kara, buz, gol].forEach(function (e) { ver(e, { 'clip-path': 'url(#' + id + ')' }); }); }
    var gece = [0, 1].map(function () { return el('path', { fill: '#0B1433', opacity: .6 }, g); }), hal2 = o.halka ? [A.cizgi(g, '', w * 1.1, '#46568A'), A.cizgi(g, '', w * 1.5, R.ink), A.cizgi(g, '', w * 1.5, R.sari)] : null; el('circle', { r: r, fill: 'none', stroke: R.ink, 'stroke-width': w }, g); if (o.eksen !== false) mil[1] = milciz(g);
    var nok = o.halka || o.nokta ? el('circle', { r: Math.max(4.5, r * (o.nokta || .075)), fill: '#fff', stroke: R.ink, 'stroke-width': Math.max(2, w * .8) }, g) : null;
    function sinirda(fi) { fi = Math.round(fi * 4) / 4; return BAS[fi] || (BAS[fi] = baslik(V, fi, r * 1.005)); }                       // aynı bakışta aynı sınır yeniden hesaplanmaz
    function serit(ustu, L, renkler) {                                                                                             // sıcaklık sınırları: güneyden kuzeye başlık başlık boyanır
      var P = [], i, k, h = function (T) { for (var j = 0; j < renkler.length; j++) if (T < renkler[j][0]) return j; return renkler.length - 1; }, s = h(L[0]); P.push([-90, s]);
      for (i = 1; i < L.length; i++) { var a = L[i - 1], b = L[i], y = h(b); while (s !== y) { k = y > s ? renkler[s][0] : renkler[s - 1][0]; s += y > s ? 1 : -1; P.push([ENLEM[i - 1] + 5 * sinir((k - a) / ((b - a) || 1), 0, 1), s]); } }
      while (ustu.childNodes.length < P.length) el('path', {}, ustu); for (i = 0; i < ustu.childNodes.length; i++) ver(ustu.childNodes[i], P[i] ? { d: sinirda(P[i][0]), fill: renkler[P[i][1]][1] } : { d: '' });
    }
    return { g: g, ciz: function (q) {
      var elv = q.elv === undefined ? o.elv || 0 : q.elv, don = (q.don || 0) * RAD, y = q.eg + '|' + elv, k = y + '|' + don + '|' + (q.yuz || 0), si = y; if (q.isik) q.isik.forEach(function (s) { si += '|' + s.x + '|' + s.y; }); if (son.y !== y) { V = Bakis(q.eg, elv); BAS = {}; }
      if (son.k !== k) {
        son.k = k; son.serit = null; if (o.dussel) ver(kes, { d: karalar(V, H[q.yuz || 0], 0, r) }); else { ver(kara, { d: karalar(V, H.kara, don, r) }); ver(buz, { d: karalar(V, H.buz, don, r) }); ver(gol, { d: karalar(V, H.deniz, don, r) }); }
      }
      if (mil[0] && son.y !== y) {
        [-1, 1].forEach(function (s, i) { var on = V.n[2] * s >= 0 && !(i === 0 && V.n[2] === 0), u = s < 0 ? o.dip || 1.18 : o.uc || 1.34, a = on ? V.n.map(function (v) { return v * s; }) : [0, 0], d = 'M' + P2(a, r) + 'L' + P2(V.n.map(function (v) { return v * s * u; }), r); mil[on ? 1 : 0].d = (mil[on ? 1 : 0].d || '') + d; }), mil.forEach(function (m) { m.forEach(function (e) { ver(e, { d: m.d || '' }); }); m.d = ''; });
      } son.y = y;
      if (hava) ver(hava, { r: r + [r * .03, r * .075, r * .15][q.hava] });
      if (o.dussel && q.L) { serit(su, q.L, SU); serit(kara, q.L, KARA); }
      if (son.i !== si) gece.forEach(function (e, i) { var s = q.isik && q.isik[i]; ver(e, { d: s ? karanlik(V.isik(s), r) : '', opacity: q.isik && q.isik.length > 1 ? .36 : o.koyu || .6 }); });
      if (hal2 && son.h !== si + '|' + q.en) {
        son.h = si + '|' + q.en;
        var en = sinir(q.en, -88, 88) * RAD, d = ['', '', ''], T = q.isik.map(V.ters), tut = [0, 0, 0], p, i; for (i = 0; i <= 90; i++) {
          var bo = V.on - Math.PI + TAU * i / 90; p = V.nokta(en, bo); var b0 = [Math.cos(en) * Math.cos(bo), Math.cos(en) * Math.sin(bo), Math.sin(en)], isikli = T.some(function (s) { return s[0] * b0[0] + s[1] * b0[1] + s[2] * b0[2] > 0; }), h = [true, p[2] > -.02, p[2] > -.02 && isikli]; h.forEach(function (v, j) { if (!v) { tut[j] = 0; return; } d[j] += (tut[j] ? 'L' : 'M') + P2(p, r); tut[j] = 1; });
        } hal2.forEach(function (e, j) { ver(e, { d: d[j] }); }); ver(hal2[0], { opacity: .55 });
      }
      son.i = si; if (nok) { var a = q.bo === undefined ? null : V.nokta(q.en * RAD, q.bo * RAD); nok.style.display = a ? '' : 'none'; if (a) ver(nok, { cx: a[0] * r, cy: -a[1] * r, opacity: a[2] < -.02 ? .3 : 1 }); }
      ver(g, { transform: 'translate(' + f1(q.x) + ' ' + f1(q.y) + ')' }); return V;
    } };
  }

  /* ================= manzara: ağaç, çocuk, gök ================= */
  var YAPRAK = [[0, -86, 15], [-20, -74, 15.5], [20, -75, 15.5], [-29, -56, 13.5], [29, -57, 13.5], [0, -65, 20], [-13, -50, 12.5], [14, -51, 12.5]], DAL = 'M0-34 1-62M0-36-17-60M0-41 18-63', INCE = 'M1-60-6-86M1-60 9-84M-17-60-30-65M-16-59-20-80M18-63 32-67M17-62 22-82M-9-48-25-47M10-52 28-50', CICEK = [[-30, -60], [-16, -83], [6, -93], [24, -80], [33, -55], [5, -68], [-10, -60], [17, -60], [-2, -79], [-24, -70]];
  /* ağacın hâli havanın sıcaklığından (T) ve gidişinden (m: ısınıyor +, soğuyor -) */
  function gorunus(T, m) {
    var g = sinir(-m, 0, 1), sari = g * yum((21 - T) / 7), kuru = yum((T - 36) / 12), dol = yum((T - 3) / 8) * (1 - g) + yum((T - 2.5) / 9) * g;
    return { yap: dol * (1 - yum((T - 48) / 10)), renk: karis(karis(karis('#9BD37C', '#4FA862', (T - 10) / 10), '#E9BE4B', sari), '#B98A52', Math.max(kuru, g * yum((8 - T) / 5) * .7)), kar: yum((3.5 - T) / 4), cicek: sinir(m * 1.6 - .3, 0, 1) * yum((T - 3) / 4) * (1 - yum((T - 15) / 5)) };
  }
  function Agac(ust) {                                                                                                              // (0, 0) dibi, boyu 100. Dönen: ciz(gorunus); yalnız değişen parça yeniden yazılır
    var kol = function (w, r) { return '<path d="M0-1V-38" stroke="' + r + '" stroke-width="' + (8.5 + w) + '"/><path d="' + DAL + '" stroke="' + r + '" stroke-width="' + (5 + w) + '"/><path d="' + INCE + '" stroke="' + r + '" stroke-width="' + (2.6 + w * .85) + '"/>'; }, g = el('g', { fill: 'none', 'stroke-linecap': 'round' }, ust); g.innerHTML = kol(4.6, R.ink) + kol(0, '#8E6750');
    var kar = el('path', { d: DAL + INCE, transform: 'translate(0 -1.6)', stroke: '#fff', 'stroke-width': 2.6 }, g), y1 = el('path', { fill: R.ink }, ust), y2 = el('path', {}, ust), cic = el('path', { fill: '#FFC2DA', stroke: '#C9608E', 'stroke-width': 1.2 }, ust);
    function top(x, y, q) { return 'M' + f1(x - q) + ' ' + y + 'a' + f1(q) + ' ' + f1(q) + ' 0 1 0 ' + f1(2 * q) + ' 0a' + f1(q) + ' ' + f1(q) + ' 0 1 0 ' + f1(-2 * q) + ' 0Z'; }
    return function (V) {
      var r = YAPRAK.map(function (k, i) { return V.yap > .02 ? k[2] * yum(V.yap * 1.7 - i * .1) : 0; }), tac = function (pay) { return YAPRAK.map(function (k, i) { return r[i] < .8 ? '' : top(k[0], k[1], r[i] + pay); }).join(''); };
      ver(kar, { opacity: Math.round(V.kar * 50) / 50 }); ver(y1, { d: tac(2.5) }); ver(y2, { d: tac(0), fill: V.renk }); ver(cic, { d: V.cicek > .03 ? CICEK.map(function (k, i) { var q = 4.4 * yum(V.cicek * 1.8 - i * .07); return q < .6 ? '' : top(k[0], k[1], q); }).join('') : '' });
    };
  }
  /* ne giyilir: 0 uzay giysisi (dondurucu), 1 mont, 2 kazak, 3 tişört, 4 şort ve şapka, 5 uzay giysisi (kavurucu). Sınırda gidip gelmesin diye yarım derece pay */
  var GIYSI = [-42, 8, 15.5, 23, 46];
  function giysi(T, eski) { var i = 0; while (i < 5 && T >= GIYSI[i] + (eski === undefined ? 0 : eski > i ? -.5 : .5)) i++; return i; }
  function cocuk(k) {                                                                                                               // (0, 0) ayak ucu, boyu 120
    var uzay = k === 0 || k === 5, ust = ['#F3F6FB', '#2C7F78', '#2A9D8F', '#2A9D8F', '#2A9D8F', '#F3F6FB'][k], alt = uzay ? '#E3E9F2' : '#3A4A7A', I = ' stroke="' + R.ink + '" stroke-width="3.200" stroke-linejoin="round"', el2 = k === 1 ? [[-20, -52], [22, -52]] : [[-19, -50], [20, -50]];
    var s = A.cocuk({ ust: ust, alt: alt, kal: [0, -53], om: [0, -82], el: el2, ayak: [[-9, 0], [9, 0]], agiz: uzay ? 0 : 1 });
    if (k < 3 || uzay) s = s.split('stroke="' + TEN + '" stroke-width="7.5"').join('stroke="' + ust + '" stroke-width="' + (k === 1 || uzay ? 10 : 8.5) + '"').split('stroke-width="12.5"').join('stroke-width="' + (k === 1 || uzay ? 15.5 : 13.5) + '"');
    if (k === 4) s = s.split('stroke="' + alt + '" stroke-width="10"').join('stroke="' + TEN + '" stroke-width="9"') + '<path d="M-12-52H13L16-33H3L.5-41-2-33H-15Z" fill="' + alt + '"' + I + '/>';
    if (k === 1) s += '<path d="M-14-87Q0-92 14-87L18-37Q0-33-18-37Z" fill="' + ust + '"' + I + '/><path d="M1-86V-36" stroke="' + R.ink + '" stroke-width="2.200"/>' + kolu(-1) + kolu(1) + '<path d="M-14-91Q0-83 14-91L15-83Q0-76-15-83Z" fill="#F3F6FB"' + I + '/><path d="M-10-82L-13-64-5-63-3-80Z" fill="#F3F6FB"' + I + '/><path d="M-18-108Q-19-126 0-126Q19-126 18-108Q0-115-18-108Z" fill="#F3F6FB"' + I + '/><circle cy="-128" r="5.500" fill="#F3F6FB"' + I + '/>';
    if (k === 2) s += [-1, 1].map(function (y) { return '<circle cx="' + (y < 0 ? -19 : 20) + '" cy="-49" r="4.600" fill="' + TEN + '" stroke="' + R.ink + '" stroke-width="2.600"/>'; }).join('') + '<path d="M-10-86Q0-80 10-86" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>';
    if (k === 4) s += '<path d="M-14-112Q-13-128 1-128Q14-128 15-112Z" fill="' + R.kum + '"' + I + '/><path d="M-26-110Q0-118 28-109Q0-104-26-110Z" fill="' + R.kum + '"' + I + '/><path d="M-2-105H5.500V-101Q1.800-97-2-101ZM7.500-105H14.500V-101Q11-97 7.500-101ZM5-104H8" fill="' + R.ink + '" stroke="' + R.ink + '" stroke-width="1.500"/>';
    if (uzay) s += '<circle cx="0" cy="-104" r="24" fill="#CFE8F7" fill-opacity=".45"' + I + '/><path d="M-12-81H12" stroke="' + R.ink + '" stroke-width="5" stroke-linecap="round"/><rect x="-7" y="-72" width="14" height="10" rx="2" fill="#8FB8EC" stroke="' + R.ink + '" stroke-width="2.400"/>';
    function kolu(y) { return '<path d="M' + y * 11 + '-80L' + y * 21 + '-53" stroke="' + R.ink + '" stroke-width="14.500" stroke-linecap="round"/><path d="M' + y * 11 + '-80L' + y * 21 + '-53" stroke="' + ust + '" stroke-width="9.500" stroke-linecap="round"/><circle cx="' + y * 21.5 + '" cy="-51" r="5.600" fill="#F3F6FB" stroke="' + R.ink + '" stroke-width="2.600"/>'; }
    return s;
  }
  /* giysisi havaya göre değişen çocuk: değişim yumuşak geçer */
  function Giyinen(ust) {
    var g = el('g', {}, ust), a = el('g', {}, g), b = el('g', {}, g), k, sol = 0;
    return { g: g, ciz: function (x, y, boy, T, hemen) { var n = giysi(T, k); if (n !== k) { if (k === undefined || hemen || A.az) { a.innerHTML = cocuk(n); b.innerHTML = ''; sol = 0; } else { b.innerHTML = a.innerHTML; a.innerHTML = cocuk(n); sol = 1; } k = n; ver(b, { opacity: sol }); } ver(g, { transform: 'translate(' + f1(x) + ' ' + f1(y) + ') scale(' + (boy / 120).toFixed(3) + ')' }); }, kare: function (dt) { if (sol <= 0) return; sol = Math.max(0, sol - dt * 4); ver(b, { opacity: sol.toFixed(2) }); if (!sol) b.innerHTML = ''; }, ne: function () { return k; } };
  }
  /* bir yerin öğle vakti. Güney sağda: bizde öğle Güneş'i sağda, Avustralya'da soldadır. o: { agac: [x, boy], cocuk: [x, boy], cx, rx, ry, rs, yer: ufkun yeri, serit: gündüz şeridinin boyu, okal, acik: çerçevesiz (kapak) }
     ciz(D): D = hal(...) */
  function Manzara(ust, x, y, w, h, o) {
    var g = el('g', { transform: 'translate(' + f1(x) + ' ' + f1(y) + ')' }, ust), id = 'mz' + ++no, kok = g, k = o.acik ? 5 : Math.max(2.5, h * .014), uf = o.yer || h * .78, tas = o.acik ? 900 : 0; if (!o.acik) { el('rect', { width: w, height: h, rx: h * .055 }, el('clipPath', { id: id }, g)); kok = el('g', { 'clip-path': 'url(#' + id + ')' }, g); }
    var gok = o.acik ? null : el('rect', { width: w, height: h }, kok), yil = o.acik ? null : yildizlar(kok, w, uf, 26), g2 = gunes(kok, 0, 0, 10), g1 = gunes(kok, 0, 0, 10);
    var tepeler = el('path', { d: 'M' + -tas + ' ' + (h + 400) + 'V' + (uf - h * .1) + (o.okal ? 'H' + w * .5 + 'Q' + w * .54 + ' ' + (uf - h * .24) + ' ' + w * .6 + ' ' + (uf - h * .25) + 'H' + w * .8 + 'Q' + w * .88 + ' ' + (uf - h * .24) + ' ' + w * .92 + ' ' + (uf - h * .1) : 'Q' + w * .18 + ' ' + (uf - h * .3) + ' ' + w * .42 + ' ' + (uf - h * .08) + 'Q' + w * .72 + ' ' + (uf - h * .24) + ' ' + w + ' ' + (uf - h * .1)) + 'H' + (w + tas) + 'V' + (h + 400) + 'Z' }, kok), yerr = el('rect', { x: -tas, y: uf, width: w + 2 * tas, height: h + 900 }, kok); A.cizgi(kok, 'M' + -tas + ' ' + uf + 'H' + (w + tas), k * .9);
    var gk = Math.max(3, h * (o.acik ? .016 : .03)), golge = A.cizgi(kok, '', gk, R.ink), gd, ag = o.agac ? el('g', { transform: 'translate(' + f1(o.agac[0]) + ' ' + f1(uf + 2) + ') scale(' + (o.agac[1] / 100).toFixed(3) + ')' }, kok) : null, agac = ag && !o.okal ? Agac(ag) : null, kisi = o.cocuk ? Giyinen(kok) : null, kar = A.cizgi(kok, '', Math.max(3, h * .02), '#fff'), bant = null, saat = 0, D0; if (o.okal && ag) ag.innerHTML = okaliptus();
    if (o.serit) { bant = { g: el('g', {}, kok) }; el('rect', { x: 0, y: h - o.serit, width: w, height: o.serit, fill: GECE }, bant.g); bant.d = el('path', { fill: R.sari }, bant.g); A.cizgi(bant.g, 'M0 ' + (h - o.serit) + 'H' + w, k * .8); if (o.b) { bant.y = A.yazi(bant.g, w / 2, h - o.serit / 2 + o.b * .35, 'gündüz', { b: o.b, k: 700 }); bant.n = [A.yazi(bant.g, 0, h - o.serit / 2 + o.b * .35, 'gece', { b: o.b, k: 700, renk: '#fff' }), A.yazi(bant.g, 0, h - o.serit / 2 + o.b * .35, 'gece', { b: o.b, k: 700, renk: '#fff' })]; } }
    if (!o.acik) el('rect', { width: w, height: h, rx: h * .055, fill: 'none', stroke: o.cizgi || R.ink, 'stroke-width': k }, g);
    if (kisi) kisi.ciz(o.cocuk[0], uf + k, o.cocuk[1], 20);
    function karYag() { var d = '', p = D0 ? yum((1.5 - D0.T) / 4) : 0; if (p > .02) for (var i = 0; i < (o.acik ? 26 : 12); i++) { var u = (i * .381 + (A.az ? .3 : saat * (.07 + (i % 4) * .015))) % 1; d += 'M' + f1(((i * .618 + Math.sin(u * 5 + i) * .025) % 1) * w) + ' ' + f1((o.acik ? -h * .3 : 0) + u * (uf + (o.acik ? h * .3 : 0))) + 'h.01'; } ver(kar, { d: d, opacity: (p * .95).toFixed(2) }); }
    function gunesKoy(e, z, r) { ver(e, { cx: f1(o.cx + sn(z) * o.rx), cy: f1(uf - cs(z) * o.ry), r: f1(r), 'stroke-width': f1(Math.max(2, r * .11)) }); }
    return { g: g, kok: kok, kisi: kisi, ciz: function (D, hemen) {
      D0 = D; var yuk = Math.max(90 - Math.abs(D.z), D.h2 === undefined ? -90 : D.h2), isik = yum((yuk + 9) / 16), T = D.T; if (gok) { ver(gok, { fill: karis(GECE, karis('#BBD6EE', '#D3EBFA', (yuk - 10) / 50), isik) }); ver(yil, { opacity: (1 - isik).toFixed(2) }); }
      gunesKoy(g1, D.z, o.rs * sinir(D.buyuk, .6, 1.7)); g2.style.display = D.z2 === undefined ? 'none' : ''; if (D.z2 !== undefined) gunesKoy(g2, D.h2 < -2 ? 180 : D.z2, o.rs * sinir(D.buyuk2, .7, 1.4) * (D.g2 > .5 ? .95 : .7));
      var kr = yum((3.5 - T) / 4), cim = kat([[4, '#C3CFA2'], [13, '#A6D48E'], [27, '#A6CF80'], [35, '#DCD39A'], [46, '#E3C08E'], [70, '#B98468']], T), l = .55 + .45 * isik; ver(yerr, { fill: karis(R.ink, karis(o.okal ? kat([[4, '#CBC79A'], [24, '#DDB98A'], [50, '#D39A70']], T) : cim, '#FFFFFF', kr), l) }); ver(tepeler, { fill: karis(R.ink, karis(o.okal ? '#CC9A78' : kat([[4, '#A9BCA0'], [15, '#8AC2A4'], [28, '#8DC096'], [37, '#C4B98C'], [50, '#C79A78']], T), '#E3EDF6', kr), l) });
      if (agac) agac(gorunus(T, D.m));
      var ta = Math.abs(D.z) < 87 ? sinir(Math.tan(D.z * RAD), -7, 7) : 0, so = yum((90 - Math.abs(D.z) - 3) / 6); gd = ''; [[o.agac, .95], [o.cocuk, 1.07]].forEach(function (q) { if (q[0] && so > .01) gd += 'M' + f1(q[0][0]) + ' ' + f1(uf + k * 1.1 + gk / 2) + 'h' + f1(-q[0][1] * q[1] * ta || .01); }); ver(golge, { d: gd, opacity: (.26 * so).toFixed(2) });
      if (kisi) kisi.ciz(o.cocuk[0], uf + k, o.cocuk[1], T, hemen); karYag();
      if (bant) {
        var L = [], d = ''; D.gun.forEach(function (q) { var a = .5 + (q[0] - q[1]) / TAU, b = a + q[1] / Math.PI; if (q[1] < .004) return; if (q[1] > Math.PI - .004) { L.push([0, 1]); return; } if (a < 0) L.push([0, b], [a + 1, 1]); else if (b > 1) L.push([a, 1], [0, b - 1]); else L.push([a, b]); });
        L.sort(function (a, b) { return a[0] - b[0]; }); var U = [], G = [], son0 = 0; L.forEach(function (q) { var z = U[U.length - 1]; if (z && q[0] <= z[1]) z[1] = Math.max(z[1], q[1]); else U.push(q.slice()); }); U.forEach(function (q) { if (q[0] > son0) G.push([son0, q[0]]); son0 = q[1]; d += 'M' + f1(q[0] * w) + ' ' + f1(h - o.serit) + 'H' + f1(q[1] * w) + 'V' + f1(h) + 'H' + f1(q[0] * w) + 'Z'; }); if (son0 < 1) G.push([son0, 1]); ver(bant.d, { d: d });      // iki güneşin gündüzleri birleşir
        if (o.b) { var genis = function (a, b) { return b[1] - b[0] - a[1] + a[0]; }; U.sort(genis); G.sort(genis); [[bant.y, U[0], 4.2], [bant.n[0], G[0], 2.7], [bant.n[1], G[1], 2.7]].forEach(function (q) { var v = q[1] && (q[1][1] - q[1][0]) * w > o.b * q[2]; q[0].style.display = v ? '' : 'none'; if (v) ver(q[0], { x: f1((q[1][0] + q[1][1]) / 2 * w) }); }); }
      }
    }, kare: function (dt) { saat += dt; if (kisi) kisi.kare(dt); if (!A.az && D0 && D0.T < 1.5) karYag(); } };
  }
  function okaliptus() {                                                                                                            // yaprağını dökmez
    var s = '<g fill="none" stroke-linecap="round">'; [[4.6, R.ink], [0, '#E9DAC6']].forEach(function (c) { s += '<path d="M0-1Q5-30-2-62" stroke="' + c[1] + '" stroke-width="' + (7 + c[0]) + '"/><path d="M2-38 24-66M0-50-20-74" stroke="' + c[1] + '" stroke-width="' + (4.2 + c[0]) + '"/>'; }); s += '</g>';
    [[2.5, R.ink], [0, '#6FA58A']].forEach(function (c) { s += [[-24, -80, 17, 10], [2, -90, 22, 11.5], [29, -75, 18, 10], [5, -73, 14, 7.5]].map(function (k) { return '<ellipse cx="' + k[0] + '" cy="' + k[1] + '" rx="' + (k[2] + c[0]) + '" ry="' + (k[3] + c[0]) + '" fill="' + c[1] + '"/>'; }).join(''); }); return s;
  }

  /* ---- 1. Kapak ve 11. Kapanış: bir ağaç, bir çocuk, bir yıl. Öğle Güneş'inin yüksekliği ve gölgeler hesaptan ---- */
  function yillik(kok, yatay, dik) {
    var svg = resim(kok), M, th = 205;
    function ciz(h) { M.ciz(hal(DUNYA, IKD.S, IKD.yol, TR, th), h); }
    return { boy: function () { var V = A.tuval(svg, yatay.boy, dik.boy), q = V.dik ? dik : yatay; M = Manzara(svg, 0, 0, V.w, V.h, ekle(q, { acik: true })); ciz(true); }, git: function () { th = 205; ciz(true); }, kare: function (dt) { if (!A.az) { th = mod(th + dt * 12); ciz(); } M.kare(dt); } };
  }
  A.sahne('kapak', function (kok) { return yillik(kok, { boy: [1366, 768], yer: 596, agac: [905, 330], cocuk: [1125, 180], cx: 800, rx: 500, ry: 500, rs: 46 }, { boy: [480, 430], yer: 268, agac: [170, 190], cocuk: [325, 108], cx: 190, rx: 210, ry: 250, rs: 24 }); });
  A.sahne('kapanis', function (kok) { return yillik(kok, { boy: [1366, 520], yer: 385, agac: [905, 270], cocuk: [1105, 160], cx: 790, rx: 500, ry: 340, rs: 42 }, { boy: [480, 400], yer: 265, agac: [170, 180], cocuk: [325, 110], cx: 190, rx: 210, ry: 225, rs: 24 }); });

  var AYAD = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'], MEV = ['kış', 'ilkbahar', 'yaz', 'sonbahar'];
  function mevsim(th, guney) { return MEV[(Math.floor(mod(th + .5) / 90) + (guney ? 2 : 0)) % 4]; }                                      // th 0: 21 Aralık
  /* sarı ışık okları: güneşten küreye */
  function isiklar(ust, n, w) { var L = []; for (var i = 0; i < n; i++) L.push(A.ok(ust, R.sari, w)); return function (x, y, X, Y, r, bas, boy) { var d = Math.hypot(X - x, Y - y), u = (X - x) / d, v = (Y - y) / d; L.forEach(function (o, i) { var k = (i - (n - 1) / 2) * r * .62, s1 = d - Math.sqrt(Math.max(0, r * r - k * k)) - 8, s0 = Math.max(bas, s1 - boy), l = s1 - s0; o.ciz(x + u * s0 - v * k, y + v * s0 + u * k, l < 20 ? 0 : u * l, l < 20 ? 0 : v * l); }); }; }

  /* ---- 2. Tahmin: Dünya'nın yolu tepeden, gerçek ölçüde (basıklık 0,0167). En yakın 3 Ocak, en uzak 5 Temmuz ---- */
  A.sahne('isinma', function (kok) {
    var svg = resim(kok), V, Q, g, dun, M, ad, cet, th, bitti, git = false, BAS = 270, SON = 552.9, YK = 12.9, T;
    function uzak(a) { return (1 - .0167 * .0167) / (1 + .0167 * cs(a - YK)); } function yerr(a) { var r = Q.R * uzak(a); return { x: Q.x + r * cs(a), y: Q.y - r * sn(a) }; }
    T = A.tahmin(svg, { yer: function (k) { var p = yerr(k * 360 + 90); p.a = Math.atan2(Q.y - p.y, Q.x - p.x); return p; }, uzak: 90 });
    function ciz(k) { var p = yerr(th); dun.g.style.display = git ? '' : 'none'; dun.ciz({ x: p.x, y: p.y, eg: EGIM, don: th + 100, isik: [{ x: -cs(th), y: -sn(th) }] }); M.g.style.display = ad.style.display = git ? '' : 'none'; if (git) { M.ciz(hal(DUNYA, IKD.S, IKD.yol, TR, th), k); ad.textContent = 'Türkiye’de ' + mevsim(th); } }
    function cetvel(k) { ver(cet, { opacity: k }); }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 380], [480, 460]); var d = V.dik; Q = d ? { x: 240, y: 148, R: 118, rs: 28, rd: 17, b: 20 } : { x: 560, y: 190, R: 152, rs: 36, rd: 23, b: 30 }; var i, s = ''; for (i = 0; i <= 120; i++) { var p = yerr(i * 3); s += (i ? 'L' : 'M') + f1(p.x) + ' ' + f1(p.y); } A.cizgi(svg, s + 'Z', d ? 3 : 4, '#8C9BB5');
        [[YK, 'en yakın', 'start'], [YK + 180, 'en uzak', 'end']].forEach(function (q) { var p = yerr(q[0]), u = cs(q[0]), v = -sn(q[0]), k = d ? 7 : 11; A.cizgi(svg, 'M' + (p.x - u * k) + ' ' + (p.y - v * k) + 'L' + (p.x + u * k) + ' ' + (p.y + v * k), d ? 4 : 5); A.yazi(svg, p.x + u * (Q.rd + 10), p.y + Q.b * .35, q[1], { b: Q.b, yer: q[2] }); });
        gunes(svg, Q.x, Q.y, Q.rs); g = el('g', {}, svg); dun = Kure(svg, Q.rd, { elv: 90, eksen: false });
        M = d ? Manzara(svg, 8, 306, 206, 122, { agac: [68, 76], cocuk: [140, 48], cx: 86, rx: 96, ry: 84, rs: 11 }) : Manzara(svg, 0, 62, 256, 200, { agac: [84, 124], cocuk: [174, 76], cx: 96, rx: 130, ry: 134, rs: 17 }); ad = A.yazi(svg, d ? 8 : 0, d ? 453 : 302, '', { b: Q.b, k: 700, yer: 'start' });
        cet = el('g', {}, svg); var X = d ? 292 : 880, Y = d ? [348, 404] : [262, 326], S = d ? 1.03 : 2.12, w = d ? 4 : 5; [['yaz', 152.1, 0], ['kış', 147.1, 1]].forEach(function (q) { var y = Y[q[2]], L = q[1] * S; A.yazi(cet, X - (d ? 22 : 34), y + Q.b * .35, q[0], { b: Q.b, yer: 'end', k: 700 }); A.cizgi(cet, 'M' + X + ' ' + y + 'h' + L, w); gunes(cet, X, y, d ? 10 : 15); el('circle', { cx: X + L, cy: y, r: d ? 7 : 10, fill: '#8FB8EC', stroke: R.ink, 'stroke-width': 3 }, cet); }); ver(A.cizgi(cet, 'M' + (X + 147.1 * S) + ' ' + (Y[0] + 5) + 'V' + (Y[1] - (d ? 12 : 16)), 3, '#8C9BB5'), { 'stroke-dasharray': '2 8' });
        git = false; th = BAS; cetvel(0); ciz(true);
      },
      git: function (k, canli) {
        git = !!k; bitti = true; if (!k) { th = BAS; cetvel(0); } else if (canli) { th = BAS; cetvel(0); bitti = false; A.beklet(); A.yuru(8, function (u) { th = BAS + (SON - BAS) * (u < .1 ? u * u / .18 : u > .9 ? 1 - (1 - u) * (1 - u) / .18 : (u - .05) / .9); ciz(); }, function () { bitti = true; A.yuru(.6, cetvel, A.goster); }); } else { th = SON; cetvel(1); } T.ciz(g); ciz(true);
      },
      kare: function (dt) { if (git) M.kare(dt); }
    };
  });

  /* ---- 3. İki yarıda iki çocuk ---- */
  A.sahne('avustralya', function (kok) {
    var svg = resim(kok), V, Q, kur, ek;
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 440], [480, 400]); var d = V.dik; Q = d ? { x: 222, y: 204, r: 100, c: 84, b: 20 } : { x: 600, y: 226, r: 122, c: 102, b: 32 }; var B = Bakis(EGIM, 8), don = B.on / RAD - 49, uc = B.n, U = Q.r * 1.62, eks = 'M' + f1(Q.x - uc[0] * U) + ' ' + f1(Q.y + uc[1] * U) + 'L' + f1(Q.x + uc[0] * U) + ' ' + f1(Q.y - uc[1] * U);
        function kisi(en, bo, n, ad, y) { var p = B.nokta(en * RAD, (bo + don) * RAD), a = Math.atan2(p[1], p[0]), l = y < 0 ? 1 : 1 / Math.hypot(p[0], p[1]), x = Q.x + p[0] * l * Q.r, z = Q.y - p[1] * l * Q.r; el('g', { transform: 'translate(' + f1(x) + ' ' + f1(z) + ') rotate(' + f1(90 - a / RAD) + ') scale(' + Q.c / 120 + ')' }, svg).innerHTML = cocuk(n); A.yazi(svg, x + Math.cos(a) * Q.c * .62 + y * Q.c * .42, z - Math.sin(a) * Q.c * .62 + Q.b * .3, ad, { b: Q.b, k: 700, yer: y < 0 ? 'end' : 'start' }); }
        ek = el('g', {}, svg); A.cizgi(ek, eks, 14); A.cizgi(ek, eks, 8, MOR); kisi(-33, 142, 1, 'Avustralya', 1); kur = Kure(svg, Q.r, { elv: 8, eksen: false }); kur.ciz({ x: Q.x, y: Q.y, eg: EGIM, don: don }); kisi(39, 35, 4, 'Türkiye', -1);
        /* dönüş oku: eksenin çevresinde, ekvatorun dönüş yönünde */
        var ok = el('g', { transform: 'translate(' + f1(Q.x + uc[0] * U * .88) + ' ' + f1(Q.y - uc[1] * U * .88) + ') rotate(' + EGIM + ')' }, ek), r = Q.r * .2; A.cizgi(ok, 'M' + -r * .75 + ' ' + -r * .28 + 'A' + r + ' ' + r * .42 + ' 0 1 0 ' + r * .78 + ' ' + -r * .26 + 'M' + r * .28 + ' ' + -r * .3 + 'L' + r * .8 + ' ' + -r * .28 + 'L' + r * .86 + ' ' + r * .22, d ? 4 : 5, '#7A5BC9');
      },
      git: function (k, canli) { if (k && canli) A.yuru(.9, function (u) { ver(ek, { opacity: yum(u) }); }); else ver(ek, { opacity: k ? 1 : 0 }); }
    };
  });

  /* ---- 4. Dik ve eğik ışık: aynı demet yerde W / sin(a) kadar yere yayılır, yer o oranda az ısınır ---- */
  A.sahne('isik', function (kok) {
    var svg = resim(kok), V, L = [], elle = false, yak = 0, ak = 0;
    function kur(q) {
      var d = V.dik; q.X = d ? 262 : [330, 960][q.no]; q.Y = d ? [172, 376][q.no] : 312; q.D = d ? 98 : 178; q.W = d ? 48 : 84; q.g = el('g', {}, svg); var x0 = d ? 20 : q.X - 310, w = d ? 450 : 600, t = q.W / 2, i, s = '', k = d ? 18 : 30;
      el('rect', { x: x0, y: q.Y, width: w, height: k, fill: '#CBD3E0' }, q.g); q.leke = el('path', {}, q.g); for (i = Math.ceil((x0 - q.X) / t); q.X + i * t < x0 + w - 4; i++) if (q.X + i * t > x0 + 4) s += 'M' + (q.X + i * t) + ' ' + q.Y + 'v' + k; A.cizgi(q.g, s, d ? 2 : 3, '#8C9BB5'); A.kutu(q.g, x0, q.Y, w, k, 4, 'none', d ? 3 : 4);
      q.demet = el('path', { fill: '#FFE79A' }, q.g); q.isin = A.cizgi(q.g, '', d ? 3.5 : 5, '#F2B705'); q.fen = el('g', {}, q.g); var W = q.W / 2 + (d ? 5 : 8), B = d ? 34 : 58; A.sekil(q.fen, 'M0 ' + -W + 'L' + B * .42 + ' ' + -W * .62 + 'H' + B + 'V' + W * .62 + 'H' + B * .42 + 'L0 ' + W + 'Z', '#5B6E94', d ? 3 : 4.5); q.cam = el('rect', { x: -(d ? 4 : 7), y: -W, width: d ? 6 : 10, height: 2 * W, rx: 3, stroke: R.ink, 'stroke-width': d ? 3 : 4.5 }, q.fen);
      q.tut = el('g', { transform: 'translate(' + (B + (d ? 13 : 20)) + ' 0)' }, q.fen); el('circle', { r: d ? 32 : 36, fill: 'transparent' }, q.tut); el('circle', { r: d ? 13 : 18, fill: R.tut, stroke: R.ink, 'stroke-width': 4 }, q.tut);
      var tx = d ? 62 : q.X - 236, h = d ? 112 : 176, r = d ? 9 : 14; q.th = { x: tx, y: q.Y - (d ? 20 : 32), h: h - (d ? 26 : 40), r: r }; A.kutu(q.g, tx - r, q.Y - h - (d ? 6 : 10), 2 * r, h, r, '#fff', d ? 3 : 4); q.civa = el('rect', { x: tx - r * .5, width: r, rx: r * .5, fill: R.kirmizi }, q.g); el('circle', { cx: tx, cy: q.Y - (d ? 16 : 26), r: r * 1.5, fill: R.kirmizi, stroke: R.ink, 'stroke-width': d ? 3 : 4 }, q.g);
      function koy(a) { q.a = sinir(a, 20, 90); ciz(q); } q.izle = Izle(function () { return q.a; }, koy, 260); A.tut(svg, q.tut, { ad: q.no ? 'Sağdaki fener' : 'Soldaki fener', cek: function (x, y) { var a = Math.atan2(q.Y - y, x - q.X) / RAD; q.izle.cek(sinir(a < -90 ? 90 : a, 20, 90)); }, tus: function (s) { q.izle.dur(); koy(q.a + s * 5); } }); ciz(q);
    }
    function ciz(q) {
      var c = cs(q.a), s = sn(q.a), cx = q.X + q.D * c, cy = q.Y - q.D * s, h = q.W / 2, i, d = '', y = q.W / 2 / s; ver(q.fen, { transform: 'translate(' + f1(cx) + ' ' + f1(cy) + ') rotate(' + f1(-q.a) + ')' }); ver(q.cam, { fill: yak > .5 ? '#FFF3C4' : '#AEB9CE' }); q.tut.style.display = elle ? '' : 'none';
      ver(q.demet, { d: 'M' + f1(cx + h * s) + ' ' + f1(cy + h * c) + 'L' + f1(q.X + y) + ' ' + q.Y + 'H' + f1(q.X - y) + 'L' + f1(cx - h * s) + ' ' + f1(cy - h * c) + 'Z', opacity: yak * .75 });
      for (i = -2; i <= 2; i++) { var t = i * q.W / 5; d += 'M' + f1(cx + t * s) + ' ' + f1(cy + t * c) + 'L' + f1(q.X + t / s) + ' ' + q.Y; } ver(q.isin, { d: d, opacity: yak, 'stroke-dasharray': V.dik ? '9 9' : '16 14', 'stroke-dashoffset': f1(-ak % 30 * (V.dik ? .6 : 1)) });
      ver(q.leke, { d: 'M' + f1(q.X - y) + ' ' + q.Y + 'H' + f1(q.X + y) + 'v' + (V.dik ? 18 : 30) + 'H' + f1(q.X - y) + 'Z', fill: karis('#CBD3E0', '#FFC61A', .12 + .88 * Math.pow(s, 1.5)), opacity: yak }); var b = 8 + q.T * (q.th.h - 8); ver(q.civa, { y: f1(q.th.y - b), height: f1(b + 14) });
    }
    return {
      boy: function () { V = A.tuval(svg, [1240, 356], [480, 402]); L = [{ no: 0, a: 90, T: .06 }, { no: 1, a: 32, T: .06 }]; L.forEach(kur); },
      git: function (k, canli) { elle = k > 1; L.forEach(function (q) { q.izle.dur(); }); if (!k) { yak = 0; L.forEach(function (q) { q.T = .06; q.a = q.no ? 32 : 90; }); } else if (k === 1) { L.forEach(function (q) { q.a = q.no ? 32 : 90; q.T = canli ? .06 : .06 + .9 * sn(q.a); }); yak = canli ? 0 : 1; if (canli) A.yuru(.4, function (u) { yak = u; }); } else { yak = 1; if (!canli) L.forEach(function (q) { q.a = q.no ? 32 : 90; q.T = .06 + .9 * sn(q.a); }); } L.forEach(ciz); },
      kare: function (dt) { if (!A.az && yak) ak = (ak + dt * 60) % 30; L.forEach(function (q) { q.izle.kare(dt); q.T += (.06 + .9 * sn(q.a) * yak - q.T) * (1 - Math.exp(-dt * 1.5)); ciz(q); }); }
    };
  });

  /* ---- 5. Gündüzün uzunluğu: haziranda ve aralıkta aynı yer. Güneş ortada, iki Dünya'nın ekseni de aynı yana yatık. Şerit gece yarısından gece yarısınadır ---- */
  var YERLER = [[84, 'Kuzey Kutbu'], [70, 'Kuzey Buz Denizi'], [53, 'Rusya'], [44, 'Ukrayna'], [34.5, 'Türkiye'], [22, 'Mısır'], [12, 'Sudan'], [4, 'Etiyopya'], [-4, 'Kenya'], [-11, 'Tanzanya'], [-26, 'Mozambik'], [-36, 'Güney Afrika'], [-68, 'Güney Okyanusu'], [-84, 'Antarktika'], [-91, 'Güney Kutbu']];
  A.sahne('gunduz', function (kok) {
    var svg = resim(kok), V, L = [], u = 0, dolu = 0, don = false, elle = false, Q;
    function kur(q) {
      var d = V.dik, n = q.no; q.x = d ? [112, 368][n] : [262, 978][n]; q.y = d ? 128 : 160; q.s = { x: n ? -1 : 1, y: 0 }; q.yan = n ? 1 : -1; q.g = el('g', {}, svg); q.kure = Kure(q.g, Q.r, { elv: 14, halka: true, nokta: .085, koyu: .55 }); A.yazi(q.g, d ? q.x : q.x + q.yan * (Q.r + 26), d ? 22 : 46, n ? 'aralık' : 'haziran', { b: Q.b, k: 700, yer: d ? 'middle' : n ? 'start' : 'end' });
      q.sx = q.x - Q.sw / 2; var id = 'sr' + n; q.kes = el('rect', { x: q.sx, y: Q.sy, height: Q.sh }, el('clipPath', { id: id }, q.g)); el('rect', { x: q.sx, y: Q.sy, width: Q.sw, height: Q.sh, fill: '#EDF1F7' }, q.g); var ic = el('g', { 'clip-path': 'url(#' + id + ')' }, q.g); el('rect', { x: q.sx, y: Q.sy, width: Q.sw, height: Q.sh, fill: GECE }, ic); q.gun = el('rect', { y: Q.sy, height: Q.sh, fill: R.sari }, ic);
      q.yz = [A.yazi(ic, q.x, Q.sy + Q.sh / 2 + Q.b * .33, 'gündüz', { b: Q.b * .93, k: 700 }), A.yazi(ic, 0, Q.sy + Q.sh / 2 + Q.b * .33, 'gece', { b: Q.b * .93, k: 700, renk: '#fff' }), A.yazi(ic, 0, Q.sy + Q.sh / 2 + Q.b * .33, 'gece', { b: Q.b * .93, k: 700, renk: '#fff' })];
      A.kutu(q.g, q.sx, Q.sy, Q.sw, Q.sh, 4, 'none', d ? 3 : 4); q.im = el('path', { d: d ? 'M0-3l-7-10h14Z' : 'M0-4l-10-14h20Z', fill: '#fff', stroke: R.ink, 'stroke-width': 3, 'stroke-linejoin': 'round' }, q.g); q.ad = A.yazi(q.g, d ? q.x : q.sx, Q.sy - (d ? 22 : 29), '', { b: Q.b, k: 500, yer: d ? 'middle' : 'start' });
      q.tut = el('g', {}, q.g); el('circle', { r: d ? 32 : 36, fill: 'transparent' }, q.tut); el('circle', { r: d ? 14 : 18, fill: R.tut, stroke: R.ink, 'stroke-width': 4 }, q.tut); A.cizgi(q.tut, 'M0-8V8M-4-4 0-8 4-4M-4 4 0 8 4 4', 2.8);
      A.tut(svg, q.tut, { ad: n ? 'Aralıktaki yer' : 'Hazirandaki yer', cek: function (x, y) { var a = Math.atan2(q.y - y, (x - q.x) * q.yan) / RAD; q.izle.cek(sinir(mod((n ? a + EGIM : a - EGIM) + 180) - 180, -90, 90)); }, tus: function (s) { q.izle.dur(); koy(q.en + s * 5); } }); function koy(e) { q.en = Math.abs(e) < 2 ? 0 : sinir(e, -90, 90); ciz(q); } q.izle = Izle(function () { return q.en; }, koy, 420);
    }
    function ciz(q) {
      var bo = q.no * 180 + 180 + u * 360, y = yarim(q.en, tepe(EGIM, q.s.x)) / Math.PI, w = Q.sw; q.kure.ciz({ x: q.x, y: q.y, eg: EGIM, don: bo - 35, isik: [q.s], en: q.en, bo: bo }); ver(q.gun, { x: f1(q.x - y * w / 2), width: f1(y * w) }); ver(q.kes, { width: f1(w * dolu) }); ver(q.im, { transform: 'translate(' + f1(q.sx + u * w) + ' ' + Q.sy + ')', opacity: don ? 1 : 0 });
      var dl = dolu >= 1; q.yz[0].style.display = y * w > Q.b * 4 && (dl || dolu > (1 + y) / 2) ? '' : 'none'; [1, 2].forEach(function (i) { var g = (1 - y) / 2 * w, tum = y < .004 && i === 1; q.yz[i].style.display = (tum || (g > Q.b * 2.45 && y > .004)) && (dl || (i === 1 && dolu > (1 - y) / 2)) ? '' : 'none'; ver(q.yz[i], { x: f1(tum ? q.x : i === 1 ? q.sx + g / 2 : q.sx + w - g / 2) }); });
      var i = 0; while (q.en <= YERLER[i][0]) i++; q.ad.textContent = YERLER[i][1]; var a = (q.no ? q.en - EGIM : q.en + EGIM) * RAD, r = Q.r + (V.dik ? 20 : 28); ver(q.tut, { transform: 'translate(' + f1(q.x + q.yan * Math.cos(a) * r) + ' ' + f1(q.y - Math.sin(a) * r) + ')' }); q.tut.style.display = elle ? '' : 'none';
    }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 372], [480, 330]); var d = V.dik; Q = d ? { r: 70, b: 20, sw: 216, sy: 272, sh: 32 } : { r: 104, b: 30, sw: 400, sy: 326, sh: 40 }; L = [{ no: 0, en: TR }, { no: 1, en: TR }]; L.forEach(kur); var ok = [isiklar(svg, 3, d ? 7 : 12), isiklar(svg, 3, d ? 7 : 12)], g = d ? 20 : 46; gunes(svg, V.w / 2, L[0].y, g); L.forEach(function (q, n) { ok[n](V.w / 2, q.y, q.x, q.y, Q.r, g + 10, 120); ciz(q); });
      },
      git: function (k, canli) { elle = k > 1; L.forEach(function (q) { q.izle.dur(); }); if (k < 2 || !canli) { L.forEach(function (q) { q.en = TR; }); u = k < 2 && canli || !k ? 0 : .3; dolu = !k || (k === 1 && canli) ? 0 : 1; } if (k > 1) dolu = 1; don = k > 0; L.forEach(ciz); },
      kare: function (dt) { L.forEach(function (q) { q.izle.kare(dt); }); if (!don) return; if (dolu < 1) { u = dolu = Math.min(1, dolu + dt / 7); if (dolu === 1) u = 0; } else u = (u + dt / 9) % 1; L.forEach(ciz); }
    };
  });

  /* ---- 6. Bir yıl: yol yandan, eksen hep aynı yana yatık. Geçtiği yerlerde eksenin izi kalır ---- */
  A.sahne('yil', function (kok) {
    var svg = resim(kok), V, Q, th = 180, gec = 0, UC = 2.05, DIP = 1.65, dun, on, arka, iz, ok, M = [], ad = [], once;
    function yerr(a) { return { x: Q.x + Q.a * cs(a), y: Q.y - Q.a * sn(Q.el) * sn(a) }; }
    function ciz(h) {
      var p = yerr(th), arkada = sn(th) > 0; if (arkada !== once) { once = arkada; (arkada ? arka : on).appendChild(dun.g); } dun.ciz({ x: p.x, y: p.y, eg: EGIM, don: Bakis(EGIM, Q.el).on / RAD - 88, isik: [{ x: -cs(th), y: -sn(th) }] }); ok(Q.x, Q.y, p.x, p.y, Q.r, Q.rs + (V.dik ? 5 : 8), V.dik ? 60 : 90);
      iz.forEach(function (e, i) { ver(e, { opacity: yum((gec - (i * 45 + 24)) / 14) * .75 * yum((Math.hypot(e._p.x - p.x, e._p.y - p.y) - Q.r) / Q.r) }); });
      M.forEach(function (m, i) { m.ciz(hal(DUNYA, IKD.S, IKD.yol, i ? -30 : TR, th), h); ad[i].textContent = (i ? 'Avustralya’da ' : 'Türkiye’de ') + mevsim(th, i); });
    }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 430], [480, 440]); var d = V.dik, i, s = ''; Q = d ? { x: 240, y: 136, a: 160, el: 32, r: 30, rs: 20, b: 20, mil: 5 } : { x: 620, y: 212, a: 256, el: 32, r: 50, rs: 34, b: 30, mil: 7 }; for (i = 0; i <= 90; i++) { var p = yerr(i * 4); s += (i ? 'L' : 'M') + f1(p.x) + ' ' + f1(p.y); } A.cizgi(svg, s + 'Z', d ? 3 : 4, '#8C9BB5');
        var n = Bakis(EGIM, Q.el).n; iz = []; for (i = 0; i < 8; i++) { var q = yerr(180 + i * 45), k = Q.r * UC, t = Q.r * DIP, e = A.cizgi(svg, 'M' + f1(q.x - n[0] * t) + ' ' + f1(q.y + n[1] * t) + 'L' + f1(q.x + n[0] * k) + ' ' + f1(q.y - n[1] * k), Q.mil, MOR); e._p = q; iz.push(e); }
        ok = isiklar(svg, 3, d ? 7 : 10); arka = el('g', {}, svg); gunes(svg, Q.x, Q.y, Q.rs); on = el('g', {}, svg); once = undefined; dun = Kure(svg, Q.r, { elv: Q.el, uc: UC, dip: DIP, mil: Q.mil, koyu: .55 });
        M = [0, 1].map(function (i) { return d ? Manzara(svg, i ? 250 : 8, 274, 222, 132, { okal: i, agac: [i ? 160 : 76, 84], cocuk: [i ? 84 : 150, 54], cx: i ? 118 : 96, rx: 98, ry: 92, rs: 12 }) : Manzara(svg, i ? 966 : 0, 84, 274, 214, { okal: i, agac: [i ? 194 : 96, 136], cocuk: [i ? 98 : 190, 84], cx: i ? 148 : 108, rx: 134, ry: 146, rs: 18 }); }); ad = [0, 1].map(function (i) { return A.yazi(svg, d ? (i ? 472 : 8) : (i ? 1240 : 0), d ? 432 : 340, '', { b: Q.b, k: 700, yer: i ? 'end' : 'start' }); }); ciz(true);
      },
      git: function (k, canli) { if (!k || !canli) { th = 180; gec = k ? 400 : 0; } else if (k === 1) { th = 180; gec = 0; } ciz(!canli); },
      kare: function (dt) { M.forEach(function (m) { m.kare(dt); }); if (!A.k) return; var y = IKD.yol.yon(IKD.yol.an(th) + dt / 20), v = mod(y - th); th = y; gec = Math.min(500, gec + v); ciz(); }          // yıl 20 saniye, sürat Kepler'den: yaz ve kış arasındaki fark yüzde 7
    };
  });

  /* ---- 7. Eksen dikleşince: aynı ağacın on iki ayı ---- */
  A.sahne('dimdik', function (kok) {
    var svg = resim(kok), V, L = [], ARA = 8, tablo = null;
    /* on iki ayın sıcaklığı ve gidişi dokuz eğiklik için bir kez hesaplanır, eksen dikleşirken aralanır */
    function hazirla() { if (tablo) return; tablo = []; for (var i = 0; i <= ARA; i++) { var I = i === ARA ? IKD : iklim(ekle(DUNYA, { eg: EGIM * i / ARA })); tablo.push(AYAD.map(function (_, j) { var t = (j * 30.4 + 25) / 365; return [oku(I.S, TR, t), gidis(I.S, TR, t)]; })); } }
    /* akar: hareket sürerken ağaçların yarısı bir karede, yarısı ötekinde yenilenir */
    function ciz(q, akar) { q.kure.ciz({ x: q.x, y: q.y, eg: q.eg, don: Bakis(q.eg, 8).on / RAD - 40 }); var u = q.eg / EGIM * ARA, i = Math.min(ARA - 1, Math.floor(u)); u -= i; q.sira = !q.sira; q.ag.forEach(function (a, j) { if (akar && j % 2 === (q.sira ? 1 : 0)) return; var A0 = tablo[i][a.ay], A1 = tablo[i + 1][a.ay], n = gorunus(A0[0] + (A1[0] - A0[0]) * u, A0[1] + (A1[1] - A0[1]) * u); ver(a.y, { fill: karis('#A6D48E', '#FFFFFF', n.kar) }); a.ciz(n); }); }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 408], [480, 420]); var d = V.dik, H = V.h / 2; hazirla(); L = [0, 1].map(function (n) {
          var q = { x: d ? 58 : 104, y: n * H + (d ? 92 : 100), eg: EGIM, ag: [] }, r = d ? 36 : 62; q.kure = Kure(svg, r, { elv: 8, uc: 1.42 }); for (var i = 0; i < 12; i += d ? 2 : 1) { var x = d ? 140 + i / 2 * 61 : 256 + i * 83, y = n * H + (d ? 146 : 142), b = d ? 62 : 92, a = { ay: i }; a.y = el('ellipse', { cx: x, cy: y, rx: b * .36, ry: b * .09, stroke: R.ink, 'stroke-width': d ? 2.5 : 3.5 }, svg); a.ciz = Agac(el('g', { transform: 'translate(' + x + ' ' + y + ') scale(' + b / 100 + ')' }, svg)); A.yazi(svg, x, y + (d ? 34 : 44), AYAD[i], { b: d ? 20 : 29 }); q.ag.push(a); } ciz(q); return q;
        });
      },
      git: function (k, canli) { var q = L[1]; if (k === 1 && canli) A.yuru(3.2, function (u) { q.eg = EGIM * (1 - yum(u)); ciz(q, u > 0 && u < 1); }); else if (k !== 2 || !canli) { q.eg = k ? 0 : EGIM; ciz(q); } else { q.eg = 0; ciz(q); } }
    };
  });

  /* ---- 8 ve 10. Kendi gezegenini kur: solda yol (tepeden, gerçek ölçüde), ortada gezegen (eksen, bakılan yer, sıcaklığa göre buz ve bitki), sağda o yerin öğle vakti ve bir yıllık sıcaklığı ---- */
  var SICAK = [[-45, '#2A5DB0'], [-5, '#3B7DD8'], [8, '#A9C8F0'], [16, '#F6DDD8'], [24, '#EE8F98'], [32, '#D9364F'], [60, '#A31C36']];
  A.deneme({
    ad: 'Yolu, ekseni ve havası değiştirilebilen bir gezegen', bas: 'Yılı başlat', dur: 'Dur',
    sorular: ['Kendi gezegenini kur. Kurcala, bak ne oluyor.', 'Mevsim hiç olmasın. Kaç yol bulursun?', 'Yaz iki yarıya aynı anda gelsin. Olur mu?', 'Güneşe en yakınken kış olsun. Olur mu?', 'Arkadaşına gezegen kur: Orada şimdi ne giyilir?'],
    kur: { eg: 23, sol: 1, sag: 1, en: 40, gun: 150, iki: 0, hava: 1, yuz: 0, sak: 0 },          // sak: sonuç kapalı; bağlantıya yazılmaz, çünkü arkadaşın gezegeni hep kapalı açılır
    kod: [['eg', -90, 90, 1], ['sol', .6, 1.5, .02], ['sag', .6, 1.5, .02], ['en', -90, 90, 2], ['gun', 0, 359, 1], ['iki', 0, 2, 1], ['hava', 0, 2, 1], ['yuz', 0, 1, 1]],
    ayar: [{ ad: '2. güneş', k: 'iki', sec: ['yok', 'küçük', 'büyük'] }, { ad: 'Hava', k: 'hava', sec: ['ince', 'orta', 'kalın'] }, { ad: 'Yüzey', k: 'yuz', sec: ['kara', 'deniz'] }, { ad: 'Sonucu sakla', k: 'sak' }],
    kipirda: function (T) { return function (k) { T.sahne.kip = k * 18; T.sahne.taze(); }; },          // yalnız çizim kıpırdar, durum değişmez
    sahne: function (T, o) {
      var D = T.D, G, svg, S = T.sahne = { kip: 0 }, E = {}, hedef = null, YOL = null, ara = 0, sirada = false, anahtar = '', G2 = null, akan = null, surdur = false, boyda = false, basliyor = false, kirli = true, yilKirli = true, EL = 20, IZ = {};
      function dun(d) { d = d || D; return { eg: sinir(d.eg + (d === D ? S.kip : 0), -90, 90), sol: d.sol, sag: d.sag, iki: d.iki, hava: d.hava, yuz: d.yuz }; }
      /* yol hemen, iklim sürüklerken saniyede en çok 25 kez hesaplanır: yavaş telefonda parmak takılmasın. true dönerse iklim sırada bekliyor */
      function hesap(bekle) { var q = dun(), k = JSON.stringify(q); if (k === anahtar) return false; YOL = Yol(q); if (bekle && ara > 0) return true; anahtar = k; ara = .04; hedef = iklim(q); if (!G2 || A.az) { G2 = hedef.S.map(function (s) { return s.slice(); }); yilKirli = true; } return false; }
      function yon() { return akan === null ? D.gun : YOL.yon(akan); }
      /* yıl akarken kopyalanan bağlantı, yılın başladığı anı değil ekranda görülen anı taşır */
      var adres = o.adres; if (adres) o.adres = function () { if (akan !== null) T.koy('gun', Math.round(yon()) % 360); return adres(T.yazi()); };
      S.taze = function () { kirli = yilKirli = true; };
      function ayarla(k, v) { if (!T.koy(k, v)) return; kirli = true; if (k === 'en') yilKirli = true; }
      function tusla(k, v) { if (IZ[k]) IZ[k].dur(); ayarla(k, v); }
      function ac() { D.sak = 0; T.ayarYaz(); kirli = true; }          // sonucu yalnız Göster ve Yılı başlat açar; tutamak çekmek açmaz
      S.degis = function (k) { yilKirli = true; if (k === '') { D.sak = o.kilit ? 0 : 1; T.ayarYaz(); akan = null; for (var i in IZ) IZ[i].dur(); } else surdur = T.gidiyor; hesap(); };
      S.boy = function (g, s) {
        G = g; svg = s; boyda = true; E.ek = null; var W = G.en, H = G.h, hr = G.r, i; el('rect', { width: W, height: H, fill: GECE }, svg); yildizlar(svg, W, H, Math.round(W * H / 9000));
        G.rp = Math.max(8, H * .036); G.ara = G.ince ? 13 : 12; G.s = Math.min((H / 2 - G.rp - 8) / 1.5, W * (W < 620 ? .066 : W < 720 ? .072 : .083)); G.mx = 1.5 * G.s + G.rp + 2 * hr + G.ara + 6; G.my = H / 2; G.R = Math.min((H - 2 * hr - 14) / 2.42, W * (W < 620 ? .085 : W < 720 ? .09 : .096)); G.kx = 2 * G.mx + 1.34 * G.R + 2 * hr - 4; G.ky = hr + 8 + G.R * 1.34 * cs(EL) + hr; if (H - G.ky > G.R * 1.6) G.ky = Math.min(H * .53, H - G.R * 1.3);
        var x = G.kx + 1.34 * G.R + 2 * hr + (G.ince ? 6 : 12), son = W - (G.ince ? 10 : 30), w = son - x, ust = G.ince ? 6 : 14, cy = G.yazi * 1.5, sh = Math.max(56, H * .3), mh = Math.min(H - ust * 2 - cy - sh, w * .78); if (mh < H - ust * 2 - cy - sh) ust += (H - ust * 2 - cy - sh - mh) / 2; G.sx = x; G.sw = w; G.sy = ust + mh + cy; G.sh = sh;
        E.cap = A.cizgi(svg, '', G.ince ? 1.5 : 2.5, '#56679A'); ver(E.cap, { 'stroke-dasharray': '2 7' }); E.yol = el('path', { fill: 'none', stroke: '#8FA3D9', 'stroke-width': G.ince ? 2 : 3 }, svg); E.g1 = gunes(svg, G.mx, G.my, G.s * .17); E.g2 = gunes(svg, G.mx + IKINCI.x * G.s, G.my - IKINCI.y * G.s, G.s * .17);
        E.gez = el('g', { 'class': 'gezegen' }, svg); el('circle', { r: Math.max(22, G.rp + 11), fill: 'transparent' }, E.gez); E.halkasi = el('circle', { r: G.rp + (G.ince ? 4.5 : 7), fill: 'none', stroke: '#fff', 'stroke-width': G.ince ? 2.5 : 4, 'class': 'halkasi' }, E.gez); el('circle', { r: G.rp, fill: '#8FB8EC', stroke: R.ink, 'stroke-width': 2 }, E.gez); E.gece = el('path', { d: 'M0 ' + -G.rp + 'A' + G.rp + ' ' + G.rp + ' 0 0 1 0 ' + G.rp + 'Z', fill: '#0B1433', opacity: .7 }, E.gez); E.mil = A.cizgi(E.gez, '', G.ince ? 3 : 4.5, MOR);
        T.tut(E.gez, { ad: 'Gezegenin yolundaki yeri', canli: true, cek: function (x, y) { IZ.gun.cek(mod(Math.atan2(G.my - y, x - G.mx) / RAD)); }, tus: function (d) { if (T.gidiyor) return; tusla('gun', mod(D.gun + d * 5)); } });
        IZ.gun = Izle(yon, function (a) { a = Math.round(a) % 360; if (T.gidiyor) { akan = YOL.an(a); kirli = true; } ayarla('gun', a); }, 540, 360); IZ.eg = Izle(function () { return D.eg; }, function (a) { ayarla('eg', a); }, 420); IZ.en = Izle(function () { return D.en; }, function (a) { ayarla('en', a); }, 420);
        [['sol', -1, 'Yolun sol ucu'], ['sag', 1, 'Yolun sağ ucu']].forEach(function (q) { E[q[0]] = T.kilitli(q[0]) ? null : T.tutamak(svg, { yon: 'yatay', ad: q[2], canli: true, cek: function (x) { ayarla(q[0], ((x - G.mx) * q[1] - G.rp - hr - G.ara) / G.s); }, tus: function (d) { ayarla(q[0], D[q[0]] + d * .06 * q[1]); } }); });
        E.ok = [A.ok(svg, R.sari, G.ince ? 7 : 12), A.ok(svg, R.sari, G.ince ? 5 : 8)]; E.kure = Kure(svg, G.R, { elv: EL, dussel: true, halka: true, koyu: .5 });
        /* öteki yarı: bakılan yerin ekvatora göre eşi. Kürede noktalı çember ve küçük beyaz nokta, şeritte aynı noktalı çizgi ve aynı nokta */
        var nk = G.ince ? 2.6 : 4.4, ara = '.1 ' + nk * 2.1; function noktali(ust, d, renk, w) { var e = A.cizgi(ust, d, w, renk); ver(e, { 'stroke-dasharray': ara }); return e; } function esi(ust) { return el('circle', { r: nk * 1.5, fill: '#fff', stroke: R.ink, 'stroke-width': nk * .7 }, ust); }
        E.es = el('g', {}, svg); E.es1 = noktali(E.es, '', R.ink, nk * 1.7); E.es2 = noktali(E.es, '', '#fff', nk); E.es3 = esi(E.es); if (!T.kilitli('eg')) E.eksen = T.tutamak(svg, { yon: 'don', ad: 'Eksenin eğikliği', canli: true, cek: function (x, y) { IZ.eg.cek(sinir(Math.atan2(x - G.kx, (G.ky - y) / cs(EL)) / RAD, -90, 90)); }, tus: function (d) { tusla('eg', D.eg + d * 5); } });
        E.yer = T.tutamak(svg, { yon: 'dikey', r: hr * .8, ad: 'Bakılan yer', canli: true, cek: function (x, y) { var V = Bakis(dun().eg, EL), en = 0, iyi = 1e9; for (var a = -90; a <= 90; a += 2) { var p = V.nokta(a * RAD, V.on), u = Math.hypot(G.kx + p[0] * G.R - x, G.ky - p[1] * G.R - y); if (u < iyi) { iyi = u; en = a; } } IZ.en.cek(en); }, tus: function (d) { tusla('en', D.en + d * 4); } });
        E.sag2 = el('g', {}, svg); E.man = Manzara(E.sag2, x, ust, w, mh, { agac: [w * .3, mh * .55], cocuk: [w * .66, mh * .4], cx: w * .46, rx: w * .4, ry: mh * .62, rs: mh * .075, yer: mh * .8 - G.yazi * .5, serit: G.yazi * 1.45, b: G.yazi, cizgi: '#fff' });
        var ty = G.sy - G.yazi * .75, sol = son - 2 - G.yazi * 6.35, id = 'yl' + ++no, gr = el('linearGradient', { id: id }, E.sag2); A.yazi(E.sag2, x + 2, G.sy - G.yazi * .42, 'bir yıl', { b: G.yazi, yer: 'start', renk: '#fff' }); A.yazi(E.sag2, son - 2, G.sy - G.yazi * .42, 'öteki yarıda', { b: G.yazi, yer: 'end', renk: '#fff' }); if (w > G.yazi * 11.6) noktali(E.sag2, 'M' + f1(sol - nk * 8.4) + ' ' + f1(ty) + 'h' + nk * 8.5, '#fff', nk); ver(esi(E.sag2), { cx: f1(sol - nk * (w > G.yazi * 11.6 ? 4.2 : -.8)), cy: f1(ty) });
        el('rect', { x: x, y: G.sy, width: w, height: sh, fill: '#F7F9FC' }, E.sag2); E.dur = []; for (i = 0; i <= 30; i++) E.dur.push(el('stop', { offset: (i / 30).toFixed(4) }, gr)); E.alan = el('path', { fill: 'url(#' + id + ')' }, E.sag2); E.don = A.cizgi(E.sag2, 'M' + x + ' ' + f1(sicY(0)) + 'h' + w, G.ince ? 1.5 : 2.5, '#8C9BB5'); E.obur = noktali(E.sag2, '', R.ink, nk); el('rect', { x: x, y: G.sy, width: w, height: sh, fill: 'none', stroke: '#fff', 'stroke-width': G.ince ? 2.5 : 4, rx: 3 }, E.sag2);
        E.im = el('g', {}, E.sag2); A.cizgi(E.im, 'M0 0V' + sh, G.ince ? 3 : 5); E.top2 = esi(E.im); E.top = el('circle', { r: G.ince ? 5 : 8, fill: '#fff', stroke: R.ink, 'stroke-width': G.ince ? 2.5 : 4 }, E.im);
        E.perde = el('g', {}, svg); el('rect', { x: x - 3, y: ust - 3, width: w + 6, height: G.sy + sh - ust + 6, rx: 10, fill: '#DFE7F4', stroke: '#fff', 'stroke-width': 3 }, E.perde); A.yazi(E.perde, x + w / 2, ust + (G.sy + sh - ust) * .46, '?', { b: Math.min(110, H * .34), k: 700 }); A.dugme(E.perde, x + w / 2, ust + (G.sy + sh - ust) * .78, 'Göster', ac, { b: G.yazi }); svg.appendChild(E.gez);
        hesap(); kirli = yilKirli = true;
      };
      function sicY(T) { return G.sy + G.sh * (1 - (.5 + Math.atan((T - 12) / 22) / Math.PI)); }
      S.hazir = function () {                                                                                                     // Dur: gezegen olduğu yerde kalır. Ayar düğmesi ya da ekranın dönmesi yılı durdurmaz
        hesap(); kirli = true; if (basliyor) return; if (akan !== null && (surdur || boyda)) { surdur = boyda = false; A.sonra(0, function () { if (T.gidiyor || akan === null) return; basliyor = true; T.basla(); basliyor = false; }); return; }
        boyda = surdur = false; if (akan !== null) { T.koy('gun', Math.round(YOL.yon(akan)) % 360); akan = null; }
      };
      S.basla = function () { if (!basliyor) ac(); if (akan === null) akan = YOL.an(D.gun); T.soyle('Gezegen yolunda ilerliyor.'); };
      S.ciz = function () {
        if (!G || !hedef) return; kirli = false; var q = dun(), Y = YOL, th = yon(), P = yer(q, th, Y), t = akan === null ? Y.an(th) : akan, H = hal(q, G2, Y, D.en, th), s = G.s, X = G.mx + P.x * s, Z = G.my - P.y * s, i, d = '';
        ver(E.yol, { d: 'M' + f1(G.mx - D.sol * s) + ' ' + G.my + 'a' + f1(Y.a * s) + ' ' + f1(Y.b * s) + ' 0 1 1 ' + f1(2 * Y.a * s) + ' 0a' + f1(Y.a * s) + ' ' + f1(Y.b * s) + ' 0 1 1 ' + f1(-2 * Y.a * s) + ' 0Z' }); ver(E.cap, { d: 'M' + f1(G.mx - D.sol * s) + ' ' + G.my + 'H' + f1(G.mx + D.sag * s) });
        [['sol', -1], ['sag', 1]].forEach(function (k) { if (E[k[0]]) E[k[0]].yer(G.mx + k[1] * (D[k[0]] * s + G.rp + G.r + G.ara), G.my); }); E.g2.style.display = D.iki ? '' : 'none'; ver(E.g2, { r: s * (D.iki === 1 ? .11 : .165) });
        ver(E.gez, { transform: 'translate(' + f1(X) + ' ' + f1(Z) + ')' }); ver(E.gece, { transform: 'rotate(' + f1(-th) + ')' }); ver(E.mil, { d: 'M0 0H' + f1(sn(q.eg) * G.rp * 1.7) });
        var L = ENLEM.map(function (e, j) { var b = mod(t, 1) * N, k = Math.floor(b) % N, v = b - Math.floor(b); return G2[k][j] * (1 - v) + G2[(k + 1) % N][j] * v; }), V = E.kure.ciz({ x: G.kx, y: G.ky, eg: q.eg, isik: P.isik, en: D.en, L: L, hava: D.hava, yuz: D.yuz });
        E.ok.forEach(function (o, i) { var g = P.isik[i], u = g && V.isik(g), l = g ? Math.hypot(u[0], u[1]) : 0, b = G.R * .46 * l; if (!g || l < .5) { o.ciz(0, 0, 0, 0); return; } var r = G.R * 1.2 + b + 4; o.ciz(G.kx + u[0] / l * r, G.ky - u[1] / l * r, -u[0] / l * b, u[1] / l * b); });
        if (E.eksen) { var c = G.R * 1.34 + G.r; E.eksen.yer(G.kx + V.n[0] * G.R * 1.34 + sn(q.eg) * G.r, G.ky - V.n[1] * G.R * 1.34 - cs(q.eg) * G.r); } var p = V.nokta(D.en * RAD, V.on); E.yer.yer(G.kx + p[0] * G.R, G.ky - p[1] * G.R);
        var en2 = -D.en * RAD, es = Math.abs(D.en) > 3; E.es.style.display = es ? '' : 'none'; E.top2.style.display = es ? '' : 'none'; if (es) {
          var c0 = 0, ek = q.eg + '|' + D.en; if (E.ek !== ek) { E.ek = ek; d = ''; for (i = 0; i <= 90; i++) { p = V.nokta(en2, V.on - Math.PI + TAU * i / 90); if (p[2] < 0) { c0 = 0; continue; } d += (c0 ? 'L' : 'M') + f1(G.kx + p[0] * G.R) + ' ' + f1(G.ky - p[1] * G.R); c0 = 1; } ver(E.es1, { d: d }); ver(E.es2, { d: d }); }
          p = V.nokta(en2, V.on); var ke = p[2] < 0 ? 1 / Math.hypot(p[0], p[1]) : 1; ver(E.es3, { cx: f1(G.kx + p[0] * ke * G.R), cy: f1(G.ky - p[1] * ke * G.R) });          // arkada kalınca kürenin kenarında bekler
        }
        E.man.ciz(H, !E.kuruldu); E.kuruldu = true;
        if (yilKirli) {                                                                                                                // şerit yalnız iklim ya da bakılan yer değişince yeniden çizilir
          yilKirli = false; var ust = '', obur = ''; for (i = 0; i <= 60; i++) { var X1 = f1(G.sx + i * G.sw / 60), T1 = oku(G2, D.en, i / 60); ust += 'L' + X1 + ' ' + f1(sicY(T1)); obur += (i ? 'L' : 'M') + X1 + ' ' + f1(sicY(oku(G2, -D.en, i / 60))); if (i % 2 === 0) ver(E.dur[i / 2], { 'stop-color': kat(SICAK, T1) }); }
          ver(E.alan, { d: 'M' + f1(G.sx) + ' ' + f1(G.sy + G.sh) + ust + 'V' + f1(G.sy + G.sh) + 'Z' }); ver(E.obur, { d: es ? obur : '' });
        }
        ver(E.im, { transform: 'translate(' + f1(G.sx + sinir(mod(t, 1) * G.sw, 2, G.sw - 2)) + ' ' + G.sy + ')' }); ver(E.top, { cy: f1(sicY(H.T) - G.sy) }); ver(E.top2, { cy: f1(sicY(oku(G2, -D.en, t)) - G.sy) }); E.perde.style.display = D.sak ? '' : 'none'; E.sag2.style.display = D.sak ? 'none' : '';
      };
      S.kare = function (dt) {
        if (!hedef) return; for (var z in IZ) IZ[z].kare(dt); ara -= dt; if (kirli || sirada) sirada = hesap(true);
        if (T.gidiyor && akan !== null) { akan = mod(akan + dt / (15 * Math.pow(YOL.a, 1.5)), 1); kirli = true; }
        var k = 1 - Math.exp(-dt * 7), en = 0, i, j; for (i = 0; i < N; i++) { var a = G2[i], b = hedef.S[i]; for (j = 0; j < KUSAK; j++) { var f = b[j] - a[j]; if (f) { if (f < 0 ? f > -.02 : f < .02) a[j] = b[j]; else { a[j] += f * k; en = 1; } } } } if (en) kirli = yilKirli = true;          // renkler ve sütunlar yeni hâle yumuşakça geçer
        if (kirli) S.ciz(); E.man.kare(dt);
      };
      /* sınama için: bir kurulumun bir yılı. fark: en sıcak ile en soğuk arası, yaz ve kis: yılın kaçta kaçında, yakin: en yakın olduğu an, kis2 ve yaz2: öteki yarıda */
      S.olc = function (d) { d = ekle(D, d || {}); var I = iklim(dun(d)), L = [d.en, -d.en].map(function (en) { var v = []; for (var i = 0; i < 240; i++) v.push(oku(I.S, en, i / 240)); var a = Math.max.apply(0, v), b = Math.min.apply(0, v); return { enc: a, ena: b, yaz: v.indexOf(a) / 240, kis: v.indexOf(b) / 240 }; }); return { fark: L[0].enc - L[0].ena, yaz: L[0].yaz, kis: L[0].kis, enc: L[0].enc, ena: L[0].ena, fark2: L[1].enc - L[1].ena, yaz2: L[1].yaz, kis2: L[1].kis, yakin: Math.abs(d.sol - d.sag) < .01 ? null : d.sag < d.sol ? 0 : .5, S: I.S }; };
      S.yer = function () { var th = yon(); return { th: th, t: akan, hal: hal(dun(), G2, YOL, D.en, th), giysi: E.man.kisi.ne(), sakli: !!D.sak, X: E.gez.getAttribute('transform') }; };
      S.araclar = { iklim: iklim, yarim: yarim, tepe: tepe, emilen: emilen, oku: oku, Yol: Yol, hal: hal, yer: yer, ENLEM: ENLEM, AGIR: AGIR, IKD: IKD, Bakis: Bakis, HAVA: HAVA };
      return S;
    }
  }, { gorev: { soru: 'Ekseni eğmeden mevsim yap. Kaç yol bulursun?', kur: { eg: 0, gun: 150 }, kilit: ['eg'] } });

  /* ---- 9. Öğle gölgesi: Güneş, çocuğun başı ve gölgenin ucu aynı doğru üstündedir. İki pencerede de Güneş başa aynı uzaklıkta durur: Yükseklik farkı görülsün ---- */
  A.sahne('golge', function (kok) {
    var svg = resim(kok), V, L = [];
    function goster(k) { L.forEach(function (q) { ver(q.isin, { opacity: k }); ver(q.gun, { opacity: k }); }); }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 404], [480, 500]); var d = V.dik; L = [180, 0].map(function (th, i) {
          var x = d ? 0 : i * 635, y = d ? i * 254 : 0, w = d ? 480 : 605, h = d ? 246 : 404, uf = h * .81, X = d ? 226 : 330, B = d ? 82 : 132, H = hal(DUNYA, IKD.S, IKD.yol, TR, th), rs = d ? 17 : 32, M = Manzara(svg, x, y, w, h, { cocuk: [X, B], cx: 0, rx: 0, ry: -h, rs: 1, yer: uf }); H = ekle(H, { T: i ? 0 : 25 }); M.ciz(H, true);
          var u = sn(H.z), v = cs(H.z), by = uf - B * 1.07, D = d ? 84 : 146, g = el('g', {}, M.g), q = { M: M }; q.isin = A.cizgi(M.kok, 'M' + f1(X + u * D) + ' ' + f1(by - v * D) + 'L' + f1(X - B * 1.07 * Math.tan(H.z * RAD)) + ' ' + uf, d ? 4 : 6, '#F2B705'); ver(q.isin, { 'stroke-dasharray': d ? '1 9' : '1 14' }); M.kok.insertBefore(q.isin, M.kisi.g); q.gun = gunes(g, f1(X + u * D), f1(by - v * D), rs);
          A.yazi(g, d ? 16 : 26, d ? 34 : 52, i ? 'kış' : 'yaz', { b: d ? 24 : 36, k: 700, yer: 'start' }); return q;
        });
      },
      git: function (k, canli) { if (k === 1 && canli) A.yuru(.9, function (u) { goster(yum(u)); }); else goster(k ? 1 : 0); }, kare: function (dt) { L.forEach(function (q) { q.M.kare(dt); }); }
    };
  });

  $('#phet').onclick = function () { A.ac({ baslik: 'PhET: Kütle Çekimi ve Yörüngeler', phet: 'https://phet.colorado.edu/sims/html/gravity-and-orbits/latest/gravity-and-orbits_tr.html' }); };
  A.basla({ dosya: '__AD__', yol: ['Giriş', 'Kavramlar', 'Deney', 'Tartışma'] });
})();

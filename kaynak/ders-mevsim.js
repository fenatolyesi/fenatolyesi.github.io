// başlık: Yazın Güneş’e daha mı yakınız?
// araç
(function () {
  'use strict';
  var GECE = '#1E2F66', INK = '#0B1433', TUT = '#FF7033', AK = '#F4F7FF', SARI = '#FFD25E', YOL = '#7F90D4', YILDIZ = '#8F9FDB', DENIZ = '#3E8FD0', KARA = '#8CCB9B', BUZ = '#EDF4FA', TR = '#E0486B', AU = '#FFC93C', GOK = '#3A78BE';
  var TAU = Math.PI * 2, RAD = Math.PI / 180, EGIM = 23.4, G = {}, sahne = 'yol', lam = 20, eg = EGIM, yuk = 90, tahmin = null, kol = null, yildiz = [], r0 = S.rasgele(29), i;
  for (i = 0; i < 90; i++) yildiz.push([r0(), r0(), .7 + (i % 5) * .3]);
  var mod = function (a) { a %= 360; return a < 0 ? a + 360 : a; }, fark = function (a, b) { var d = mod(a - b); return d > 180 ? d - 360 : d; }, sn = function (d) { return Math.sin(d * RAD); }, cs = function (d) { return Math.cos(d * RAD); };
  var harman = function (a, b, k) { k = S.sinir(k, 0, 1); var s = '#'; for (var i = 1; i < 7; i += 2) { var x = parseInt(a.slice(i, i + 2), 16), y = parseInt(b.slice(i, i + 2), 16); s += ('0' + Math.round(x + (y - x) * k).toString(16)).slice(-2); } return s; };

  /* ---- takvim. lam: Güneş'in gökteki yıllık yolundaki yeri (0: 21 Mart, 90: 21 Haziran, 180: 23 Eylül, 270: 21 Aralık). En yakın gün 3 Ocak, en uzak gün 5 Temmuz ---- */
  var TK = [[-90, -9.5], [-77.1, 3.5], [0, 80.5], [90, 172.5], [102.9, 186.5], [180, 266.5], [270, 355.5]], YAKIN = 282.9, AYB = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334, 365], AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  function gunu(l) { l = mod(l); if (l >= 270) l -= 360; for (var i = 1; i < TK.length; i++) if (l <= TK[i][0]) { var a = TK[i - 1], b = TK[i], d = a[1] + (b[1] - a[1]) * (l - a[0]) / (b[0] - a[0]); return d < 1 ? d + 365 : d; } return 355.5; }
  function boylami(d) { if (d > 355.5) d -= 365; for (var i = 1; i < TK.length; i++) if (d <= TK[i][1]) { var a = TK[i - 1], b = TK[i]; return mod(a[0] + (b[0] - a[0]) * (d - a[1]) / (b[1] - a[1])); } return 270; }
  function tarih(l) { var d = Math.floor(gunu(l)), a = 0; while (d > AYB[a + 1]) a++; return (d - AYB[a]) + '\u00a0' + AYLAR[a]; }
  function uzak(l) { return 149.598 * (1 - .016708 * .016708) / (1 + .016708 * cs(l - YAKIN)); }                       // milyon kilometre
  function dik(l, e) { return Math.asin(sn(e) * sn(l)) / RAD; }                                                          // Güneş'in tepeden geçtiği enlem
  function ogle(en, l, e) { return 90 - Math.abs(en - dik(l, e)); }                                                       // öğle vakti Güneş'in yüksekliği
  function gunluk(en, l, e) { var d = dik(l, e) * RAD, f = en * RAD, H = Math.acos(S.sinir(-Math.tan(f) * Math.tan(d), -1, 1)), u = 149.598 / uzak(l); return 1361 / Math.PI * (H * Math.sin(f) * Math.sin(d) + Math.cos(f) * Math.cos(d) * Math.sin(H)) * u * u; }      // bir günde gelen ışığın ortalaması (uzaklık da hesapta)
  function isi(l, e) { return (gunluk(39, l - 28, e) - 168) / 317 * 24; }                                                 // hava, ışığın yaklaşık bir ay gerisinden gelir; ölçek Ankara'ya göre
  function hal(l, e) { return { T: isi(l, e), m: S.sinir((isi(l + 7, e) - isi(l - 7, e)) / (14 * RAD) / 8, -1, 1) }; }
  function mevsimi(l, guney) { return ['ilkbahar', 'yaz', 'sonbahar', 'kış'][(Math.floor(mod(l + .5) / 90) + (guney ? 2 : 0)) % 4]; }

  /* ---- Dünya haritası: kıyılar elle sadeleştirildi, [boylam, enlem] ---- */
  var HARITA = [
    [KARA, '-17,15 -16,21 -13,27.5 -9.8,31.5 -6,35.8 -2,35.1 3,36.8 10,37.3 11,33.7 15,32.4 20,30.9 22,32.8 25,31.7 30,31.2 32.5,31.2 32.6,29.8 35.5,24 37.2,21 38.5,18 43,12.5 51.2,11.9 48,4.5 42,-1.5 39,-6 40.5,-11 40.5,-15 35,-20 35.5,-24 32.8,-26 32,-29 28,-33 22,-34.2 18.4,-34.2 17,-29 14.5,-23 11.8,-17 13.8,-11 12,-5 9,-1 9.5,4 5.5,4.4 2,6.3 -4,5.2 -8,4.4 -13,8.5 -15,11'],
    [KARA, '-9,37 -9.5,38.7 -9,43 -1.8,43.4 -1.2,46 -4.7,48.4 1.6,50.1 4,52 8.5,53.8 8.2,57 10.6,57.7 10.5,54.5 14,54 19,54.4 21,57 24,57.2 23.5,59.2 30,60 25,60.2 21.5,60.8 21.3,63 25.5,65.2 22,65.8 17.5,62 18.5,59.8 16.5,57 14.3,55.5 12.8,55.6 11,59 7,58 5,60.5 6,62.5 12,66 16,69 25.7,71 31,70 41,67.5 40,66 34,66.6 37,64 40,64.6 44,66.5 46,68 54,68.5 60,69.5 68,68.8 68,72.8 73,72.5 80,73.5 87,75 104,77.7 113,74 130,71 140,72.5 160,70 170,70 180,68.9 190,66 180,65 179,62.5 170,60 163,58 162,55 156.7,51 155.6,57 163,62 155,59.5 142,59.2 135,54.6 141,53 140,48.5 135.5,44 130.7,42.3 127.5,39.7 129.4,36 126.4,34.4 125,38 121.5,39 122,40.5 118,39 122.5,37 119.2,35 121.9,31.5 121,28 118,24.5 114,22.3 108,21.6 105.7,19 109,13 106.7,10.4 105,8.7 105,10.5 100.5,13.4 99.2,10 103.5,4.5 104.2,1.3 101.3,2.8 98.3,8 98.5,13 97.5,16.8 94.3,16 94,19 91.5,22.7 87,21.5 82.3,16.6 80.2,13 79.8,10.3 77.5,8.1 74.8,13 72.8,19 72.6,21.5 70,20.9 68.9,22.5 66.7,25 61.5,25.1 57,27 54,26.5 51,28.8 48.5,30 50,26.8 51.5,25.5 54,24.2 56.3,26 59.8,22.5 55,17.3 45,12.8 43.3,12.8 42.5,16.5 39,21.5 35,28 34.9,29.5 34.3,31.3 36,35 36.2,36.6 34.5,36.6 32.5,36.1 30.6,36.8 29.5,36.2 27.5,36.8 26.3,38.3 26.2,40.3 23.5,40.5 24,38 22.5,36.5 21,38.5 19.4,41 19,42.3 14,45.3 12.4,45 12.5,44 16,42 18.4,40.2 16.6,40.4 17,39 15.8,38 15.6,40 12,42 8.9,44.4 4,43.4 3.2,42 0,39.5 -0.5,37.7 -2.5,36.8 -5.5,36'],
    [KARA, '-168,65.7 -156.5,71.3 -141,69.7 -128,70 -115,68 -108,68 -95,68 -94,72 -85,69.5 -81.5,68 -87,64 -94,61 -92.5,57 -82.3,55 -80,51.3 -79,54.5 -77,60 -78,62.5 -70,61 -65,59 -60,55 -56,52 -66,50.2 -65,48 -61,46 -66,43.7 -70.5,43 -70,41.7 -74,40.5 -76,36.9 -76,35 -81,31.5 -80.2,26 -81.2,25.2 -82.8,28 -84.5,30 -89.5,30 -94,29.5 -97.4,27 -97.5,22 -95,18.7 -91,18.7 -90.3,21 -87,21.5 -88.5,16 -83.5,15 -83.5,11 -80,9.2 -77.3,8.5 -80,7.3 -85.7,10 -87.6,13 -94,16.2 -105.6,20.4 -109,25.7 -114.7,31.5 -109.5,23 -112,26 -117,32.5 -121,35 -124.3,40.3 -124.5,48.3 -130,54.5 -137,58.7 -148,60 -153,59 -163,54.7 -157.5,58.7 -165,61 -161,64'],
    [KARA, '-77.3,8.5 -72,12 -62,10.7 -52,4.8 -50,0 -44,-2.6 -35,-5.5 -35,-9 -39,-13.5 -39.7,-19.5 -42,-23 -48.5,-26.5 -53.5,-33.7 -58,-34.5 -57,-37.5 -62,-39 -65,-42 -66,-46 -68.5,-50.5 -65.5,-54.8 -71,-54.5 -75,-50 -73.5,-42 -73.5,-37 -71.5,-30 -70.3,-18.3 -76,-14 -81.2,-6 -80,-2.5 -78.5,1.5 -77.5,4.5'],
    [BUZ, '-73,78.3 -60,82 -32,83.6 -18,80 -20,74 -24,70 -40,65 -43.5,60 -51,64 -54,69.5 -58,75.5'],
    [BUZ, '-180,-78 -160,-77.5 -140,-75 -120,-74 -100,-72.5 -80,-73 -68,-67 -58,-63.3 -61,-67.5 -62,-74.5 -60,-77.5 -40,-78 -25,-74 -10,-71 10,-70 30,-69.5 50,-66.7 70,-68.5 90,-66.7 110,-66 130,-66.2 150,-68.5 170,-71.5 165,-77.8'],
    [KARA, '-62,66.5 -68,70 -80,73.7 -89,73 -78,68.5 -73,64.5 -66,62'], [KARA, '-117,71 -105,73 -102,69 -114,69.3'], [BUZ, '-75,78 -90,77 -92,81 -70,83 -62,82.3'],
    [KARA, '-5.5,50.1 1.3,51.2 1.7,52.7 -1.5,55 -2,57.6 -5,58.6 -6,56.5 -3.2,54.8 -4.5,53.2 -5,51.8'], [KARA, '-10,52 -6.3,52.2 -6,54.5 -8,55.2 -10,54'], [KARA, '-24,65.5 -22.5,63.9 -18.5,63.4 -14,64.6 -15,66.3 -21,66.2'],
    [KARA, '44,-25 47,-25 50.3,-15.5 49.2,-12 44.5,-16.2 43.3,-22'], [KARA, '130,31.3 132,34 136.8,34 140.8,35.7 141.9,39.5 141.3,41.4 139.9,39.5 137,37 133,35.5 130,33.8'], [KARA, '140,42 143.2,42 145.5,43.3 141.7,45.4'],
    [KARA, '95.3,5.6 98.7,1.7 102,-4 105.8,-5.8 106,-3 103.5,0 100,3'], [KARA, '105.3,-6.5 114.5,-8.6 112.5,-6.8 108.5,-6.6'], [KARA, '109,1.5 110,-2.9 116,-4 119,1 117,7 113,3.2'], [KARA, '131,-0.8 135,-3.3 141,-2.6 147.5,-6 150.8,-10.5 146.5,-8.8 141,-9 138,-8 133,-4'],
    [KARA, '120.5,18.5 122.2,18.3 124,13 126.3,8 125.3,5.8 122,7 121.5,12.5'], [KARA, '119.5,-5.5 120,1 125,1.5 121.5,-1 122.5,-5'], [KARA, '172.7,-34.5 178.4,-37.7 175.3,-41.5 170.5,-45.9 166.6,-46 172.5,-40.7 174.6,-39 174.8,-37'],
    [DENIZ, '28,42 27.7,43.3 29,45 31,46.5 33,46 33.6,44.6 36.5,45.2 39,47 38,45.4 37.5,44.7 41.5,42.5 41.5,41.5 38.3,41 36.3,41.3 35,42 33.3,42 31.4,41.3 29.1,41.2'], [DENIZ, '47.5,45.5 51,46.8 53,45.2 51,44.5 52.8,42 53.8,39 53.8,37 50,37.3 49,38.5 49.5,40.5 47.5,43'],
    [TR, '26.2,40 26,41.7 28,42 29.1,41.2 31.4,41.3 33.3,42 35,42 36.3,41.3 38.3,41 41.5,41.5 43.5,41.1 44.6,39.7 44.4,38 44.8,37.2 42.3,37.2 40,36.8 38,36.8 36.6,36.3 36.1,35.9 35.6,36.6 34.6,36.8 33.7,36.2 32.3,36.1 30.6,36.8 29.6,36.2 28.2,36.7 27.4,37 26.4,38.3 26.8,39.3 26.1,39.5'],
    [AU, '113.5,-22 114.2,-26.5 115.7,-31.5 115,-34.3 118,-35 123.8,-33.9 129,-31.7 134,-32.8 137.8,-32.6 138.5,-35.6 140.5,-38 144,-38.6 146.4,-39.1 150,-37.4 151.3,-33.8 153.4,-28.5 152.8,-25 149.5,-22.3 146.2,-19 145.4,-15 142.5,-10.7 141.6,-13 140.8,-17.5 136.2,-15.5 136.8,-12.2 132.5,-11.4 130,-14.5 126,-14 122.2,-17.5 121.5,-19 117,-20.7'], [AU, '144.7,-40.8 148.2,-40.9 147.5,-43.4 146,-43.5']
  ].map(function (k) {
    var L = k[1].split(' ').map(function (s) { return s.split(',').map(Number); }), P = [];
    L.forEach(function (a, i) { var b = L[(i + 1) % L.length], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 6)); if (Math.abs(b[0] - a[0]) > 180) n = 1; for (var j = 0; j < n; j++) { var o = a[0] + (b[0] - a[0]) * j / n, e = a[1] + (b[1] - a[1]) * j / n; P.push([cs(e) * cs(o), cs(e) * sn(o), sn(e)]); } });
    return { renk: k[0], P: P };
  });
  /* Dünya: x, y ekranda merkez, R yarıçap. o.eg eksen eğikliği (kuzey ucu sağa yatar), o.don haritanın dönüşü, o.el bakışın yörünge düzleminden yüksekliği (derece), o.phi Dünya'nın yörüngedeki yeri (0 sağda, 90 arkada): ışık Güneş'ten gelir */
  function dunya(g, x, y, R, o) {
    var ce = cs(o.eg), se = sn(o.eg), cl = cs(o.el), sl = sn(o.el), cd = cs(o.don), sd = sn(o.don), w = Math.max(2.6, R * .055), t, i;
    var T = function (p) { var X = p[0] * cd - p[1] * sd, Y = p[0] * sd + p[1] * cd, x1 = X * ce + p[2] * se, z1 = -X * se + p[2] * ce; return [x1, Y * sl + z1 * cl, -Y * cl + z1 * sl]; };
    var nu = se, nv = ce * cl, nd = ce * sl, uz = o.uz || 1.36, ek = Math.max(3.4, R * .075), uc = Math.hypot(nu, nv) || 1;
    var mil = function (k, on) { var a = on ? [x + R * nu * k, y - R * nv * k] : [x, y], uz = k < 0 ? 1.17 : o.uz || 1.36; [[ek * 1.0 + 4, INK], [ek, AK]].forEach(function (q) { g.strokeStyle = q[1]; g.lineWidth = q[0]; g.lineCap = 'round'; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(x + R * nu * k * uz, y - R * nv * k * uz); g.stroke(); }); };
    if (o.eksen !== false) { mil(-1, false); if (nd < 0) mil(1, false); }
    S.daire(g, x, y, R, DENIZ); g.save(); g.beginPath(); g.arc(x, y, R, 0, 7); g.clip();
    HARITA.forEach(function (h) {
      var L = h.P.map(T); if (!L.some(function (p) { return p[2] > 0; })) return; g.beginPath(); var once = null;
      L.concat([L[0]]).forEach(function (p, j) {
        var u = p[0], v = p[1], a = null; if (p[2] < 0) { var k = 1.02 / (Math.hypot(u, v) || 1e-6); u *= k; v *= k; a = Math.atan2(v, u); }
        if (a !== null && once !== null) { var f = fark(a / RAD, once / RAD) * RAD, n = Math.floor(Math.abs(f) / .16); for (var m = 1; m <= n; m++) { var b = once + f * m / (n + 1); g.lineTo(x + Math.cos(b) * R * 1.02, y - Math.sin(b) * R * 1.02); } }      // görünmeyen kıyı, kenar boyunca yürür
        g[j ? 'lineTo' : 'moveTo'](x + u * R, y - v * R); once = a;
      });
      g.closePath(); g.fillStyle = h.renk; g.fill(); if (R > 44 && (h.renk === TR || h.renk === AU)) { g.strokeStyle = INK; g.lineWidth = Math.max(1.2, R * .016); g.lineJoin = 'round'; g.stroke(); }
    });
    if (o.ekvator !== false) { g.beginPath(); for (i = 0, t = false; i <= 72; i++) { var q = T([cs(i * 5), sn(i * 5), 0]); if (q[2] < 0) { t = false; continue; } g[t ? 'lineTo' : 'moveTo'](x + q[0] * R, y - q[1] * R); t = true; } g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = Math.max(1.4, R * .02); g.setLineDash([R * .02, R * .09]); g.lineCap = 'round'; g.stroke(); g.setLineDash([]); }
    // gece yarısı: ışığın değmediği yarım küre
    var s = [-cs(o.phi), -sn(o.phi) * sl, sn(o.phi) * cl], L0 = Math.hypot(s[0], s[1]), e1 = L0 > 1e-4 ? [s[0] / L0, s[1] / L0] : [1, 0], e2 = [-e1[1], e1[0]], b2 = Math.atan2(e2[1], e2[0]); g.beginPath();
    for (i = 0; i <= 30; i++) { var c = Math.cos(Math.PI * i / 30), z = -s[2] * Math.sin(Math.PI * i / 30); g[i ? 'lineTo' : 'moveTo'](x + (e2[0] * c + e1[0] * z) * R, y - (e2[1] * c + e1[1] * z) * R); }
    for (i = 0; i <= 30; i++) { var a = b2 + Math.PI - Math.PI * i / 30; g.lineTo(x + Math.cos(a) * R * 1.03, y - Math.sin(a) * R * 1.03); }
    g.closePath(); g.fillStyle = 'rgba(11,20,51,.64)'; g.fill(); g.restore(); S.daire(g, x, y, R, null, INK, w);
    if (o.eksen !== false && nd >= 0) mil(1, true);
    return { kuzey: [x + R * nu * uz, y - R * nv * uz] };
  }

  /* ---- ağaç: mevsimi havanın sıcaklığından (T) ve gidişinden (m: ısınıyor +, soğuyor -) belli olur. (x, y) dibi, b boyu ---- */
  var YAPRAK = [[0, -.86, .15], [-.2, -.74, .155], [.2, -.75, .155], [-.29, -.56, .135], [.29, -.57, .135], [0, -.65, .2], [-.13, -.5, .125], [.14, -.51, .125]], DAL = [[0, -.34, .01, -.62], [0, -.36, -.17, -.6], [0, -.41, .18, -.63]], INCE = [[.01, -.6, -.06, -.86], [.01, -.6, .09, -.84], [-.17, -.6, -.3, -.65], [-.16, -.59, -.2, -.8], [.18, -.63, .32, -.67], [.17, -.62, .22, -.82], [-.09, -.48, -.25, -.47], [.1, -.52, .28, -.5]], CICEK = [[-.3, -.6], [-.16, -.83], [.06, -.93], [.24, -.8], [.33, -.55], [.05, -.68], [-.1, -.6], [.17, -.6], [-.02, -.79], [-.24, -.7]];
  function gorunus(H) {
    var a = S.sinir(H.m, 0, 1), d = S.sinir(-H.m, 0, 1), y = S.yumusak((H.T - 4) / 9), z = S.yumusak((H.T - 4) / 7), k = (H.m + 1) / 2, sari = d * S.yumusak((20 - H.T) / 6), kav = S.yumusak((H.T - 27) / 6);
    var yap = harman(harman(harman('#A3D977', '#4FA862', (H.T - 11) / 10), '#EBC04A', sari), '#C08B45', Math.max(d * S.yumusak((9 - H.T) / 4), kav * .8)), cim = harman(harman(harman('#93CF78', '#B7CE6B', (H.T - 14) / 9), '#CDB968', Math.max(sari * .9, S.yumusak((9 - H.T) / 5) * .7)), '#E2CE8C', kav);
    return { kar: S.yumusak((4.6 - H.T) / 3), yap: S.ara(z, y, k), yaprak: yap, cicek: a * S.yumusak((H.T - 3.5) / 4) * (1 - S.yumusak((H.T - 14) / 4)), cim: cim, meyve: S.yumusak((H.T - 20.5) / 2) * (1 - kav), dokulen: d * S.yumusak((13 - H.T) / 6) * S.yumusak((H.T - 2) / 4) };
  }
  function agac(g, x, y, b, V) {
    var w = Math.max(1.7, b * .028), i, k; g.lineCap = g.lineJoin = 'round';
    [[2 * w, INK], [0, '#8E6750']].forEach(function (c) { g.strokeStyle = c[1]; g.lineWidth = b * .085 + c[0]; g.beginPath(); g.moveTo(x, y - b * .02); g.lineTo(x, y - b * .38); g.stroke(); [[DAL, .05], [INCE, .026]].forEach(function (q) { g.lineWidth = b * q[1] + c[0]; g.beginPath(); q[0].forEach(function (d) { g.moveTo(x + d[0] * b, y + d[1] * b); g.lineTo(x + d[2] * b, y + d[3] * b); }); g.stroke(); }); });
    if (V.kar > .02) { g.save(); g.globalAlpha *= V.kar; g.strokeStyle = '#FFFFFF'; g.lineWidth = b * .034; g.beginPath(); DAL.concat(INCE).forEach(function (d) { g.moveTo(x + S.ara(d[0], d[2], .35) * b, y + S.ara(d[1], d[3], .35) * b - b * .02); g.lineTo(x + d[2] * b, y + d[3] * b - b * .02); }); g.stroke(); g.restore(); }
    if (V.yap > .03) {
      var r = YAPRAK.map(function (k, i) { return k[2] * b * S.yumusak(V.yap * 1.7 - i * .1); }); [[w, INK], [0, V.yaprak]].forEach(function (c) { YAPRAK.forEach(function (k, i) { if (r[i] > 1) S.daire(g, x + k[0] * b, y + k[1] * b, r[i] + c[0], c[1]); }); });
      g.fillStyle = 'rgba(255,255,255,.2)'; [[-.04, -.88, .06], [-.22, -.77, .05], [.17, -.79, .05]].forEach(function (k, i) { var q = r[i] / (YAPRAK[i][2] * b); if (q > .3) S.daire(g, x + k[0] * b, y + k[1] * b, k[2] * b * q, g.fillStyle); });
    }
    if (V.cicek > .03) CICEK.forEach(function (k, i) { var q = b * .043 * S.yumusak(V.cicek * 1.8 - i * .07); if (q > .8) S.daire(g, x + k[0] * b, y + k[1] * b, q, '#FFC2DA', '#C9608E', Math.max(1, b * .011)); });
    if (V.meyve > .03) [[-.18, -.66], [.1, -.8], [.22, -.6], [-.03, -.57], [-.08, -.86]].forEach(function (k, i) { var q = b * .038 * S.yumusak(V.meyve * 1.6 - i * .1); if (q > .8) S.daire(g, x + k[0] * b, y + k[1] * b, q, '#D9364F', INK, Math.max(1, b * .012)); });
    if (V.dokulen > .05) { g.save(); g.globalAlpha *= V.dokulen; [[-.3, .015], [-.15, .04], [.12, .02], [.27, .045], [.38, .01], [-.42, .04]].forEach(function (k, i) { S.oval(g, x + k[0] * b, y + k[1] * b, b * .036, b * .018, i, i % 2 ? '#EBC04A' : '#C08B45'); }); g.restore(); }
  }
  // okaliptüs: yaprağını dökmez
  function okaliptus(g, x, y, b) {
    var w = Math.max(1.7, b * .028); g.lineCap = g.lineJoin = 'round'; [[2 * w, INK], [0, '#E9DAC6']].forEach(function (c) { g.strokeStyle = c[1]; g.lineWidth = b * .07 + c[0]; g.beginPath(); g.moveTo(x, y - b * .02); g.quadraticCurveTo(x + b * .05, y - b * .3, x - b * .02, y - b * .62); g.stroke(); g.lineWidth = b * .042 + c[0]; g.beginPath(); g.moveTo(x + b * .025, y - b * .38); g.lineTo(x + b * .24, y - b * .66); g.moveTo(x, y - b * .5); g.lineTo(x - b * .2, y - b * .74); g.stroke(); });
    var L = [[-.24, -.8, .17, .1], [.02, -.9, .22, .115], [.29, -.75, .18, .1], [.05, -.73, .14, .075]]; [[w, INK], [0, '#6FA58A']].forEach(function (c) { L.forEach(function (k) { S.oval(g, x + k[0] * b, y + k[1] * b, k[2] * b + c[0], k[3] * b + c[0], -.08, c[1]); }); });
  }
  // kanguru sola bakar, (x, y) ayağının ortası, b boyu; soguk: atkı
  function kanguru(g, x, y, b, soguk) {
    var w = Math.max(1.8, b * .032), P = function (u, v) { return [x + u * b, y - v * b]; }, D = '#C48D62', A = '#EBCBA8'; g.save(); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = w;
    var yol = function (L, d) { g.beginPath(); L.forEach(function (k, i) { if (!i) { var p = P(k[0], k[1]); g.moveTo(p[0], p[1]); } else { var a = P(k[0], k[1]), c = P(k[2], k[3]), e = P(k[4], k[5]); g.bezierCurveTo(a[0], a[1], c[0], c[1], e[0], e[1]); } }); g.closePath(); g.fillStyle = d; g.fill(); g.stroke(); };
    yol([[.2, .34], [.36, .3, .4, .06, .62, .02], [.66, .01, .66, -.02, .6, -.01], [.4, -.02, .22, .06, .1, .16], [.06, .22, .1, .32, .2, .34]], D);                                        // kuyruk
    yol([[-.13, .73], [-.02, .74, .06, .66, .12, .56], [.24, .46, .3, .3, .22, .16], [.16, .06, .02, .06, -.06, .14], [-.16, .26, -.16, .4, -.17, .52], [-.18, .62, -.18, .7, -.13, .73]], D);      // gövde
    yol([[-.13, .5], [-.09, .42, -.1, .3, -.05, .2], [-.02, .15, .04, .14, .06, .18], [.06, .3, .0, .42, -.06, .5], [-.09, .53, -.12, .53, -.13, .5]], A);
    yol([[.02, .32], [.1, .38, .24, .32, .24, .18], [.23, .1, .14, .08, .06, .09], [0, .07, -.1, .07, -.2, .055], [-.25, .04, -.23, .0, -.18, 0], [-.06, -.005, .08, -.005, .16, .0], [.2, .02, .16, .05, .1, .05], [.02, .1, -.06, .24, .02, .32]], D);      // arka bacak
    yol([[-.1, .56], [-.16, .5, -.2, .42, -.27, .4], [-.31, .39, -.32, .34, -.27, .34], [-.2, .34, -.1, .4, -.04, .5], [-.02, .56, -.07, .59, -.1, .56]], D);                                    // kol
    [[-.07, .99, .28], [-.17, 1.0, -.12]].forEach(function (k) { var p = P(k[0], k[1] - .05); S.oval(g, p[0], p[1], b * .042, b * .115, k[2], D, INK, w); S.oval(g, p[0], p[1] + b * .015, b * .018, b * .07, k[2], '#E7A9A0'); });
    yol([[-.02, .8], [-.02, .9, -.12, .93, -.2, .88], [-.27, .84, -.36, .82, -.38, .77], [-.39, .72, -.32, .69, -.24, .69], [-.14, .68, -.03, .7, -.02, .8]], D); var e = P(-.17, .82), n = P(-.365, .775); S.daire(g, e[0], e[1], b * .022, INK); S.daire(g, n[0], n[1], b * .026, INK);
    if (soguk > .05) { g.globalAlpha *= soguk; yol([[-.2, .7], [-.12, .66, -.02, .68, .02, .73], [.05, .7, .05, .65, .02, .62], [-.06, .57, -.17, .58, -.21, .62], [-.23, .65, -.23, .68, -.2, .7]], '#3F6FC2'); yol([[-.02, .64], [.03, .6, .06, .52, .06, .44], [.03, .42, -.02, .42, -.04, .44], [-.04, .52, -.05, .58, -.07, .62], [-.06, .64, -.04, .65, -.02, .64]], '#3F6FC2'); }
    g.restore();
  }

  /* ---- pencere: o yerde öğle vakti. Doğuya bakıyoruz: Türkiye'de Güneş güneyde (sağda), Avustralya'da kuzeyde (solda). Güneş'in yüksekliği ve gölgenin boyu hesaptan ---- */
  function manzara(g, x, y, w, h, yer, l, e) {
    var tr = yer === 'tr', en = tr ? 39 : -30, d = dik(l, e), yk = ogle(en, l, e), yon = en > d ? 1 : -1, V = gorunus(hal(l, e)), Ta = (gunluk(-30, l - 28, e) - 220) / 280, zy = y + h * .8, k = Math.max(3, 3.6 * S.b), rs = h * .085, b = h * (tr ? .43 : .4), bx = x + w * (tr ? .59 : .37), cot = 1 / Math.tan(yk * RAD);
    g.save(); S.kartYolu(g, x, y, w, h, 14); g.save(); g.clip(); g.fillStyle = harman('#B4D3EA', '#66B4E8', (yk - 27) / 45); g.fillRect(x, y, w, h);
    g.fillStyle = tr ? harman('#7FB6A8', '#D5E3EE', V.kar) : '#C98D66'; g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, zy - h * .07); if (tr) { g.quadraticCurveTo(x + w * .2, zy - h * .3, x + w * .42, zy - h * .06); g.quadraticCurveTo(x + w * .72, zy - h * .22, x + w, zy - h * .1); } else { g.lineTo(x + w * .52, zy - h * .04); g.quadraticCurveTo(x + w * .56, zy - h * .2, x + w * .64, zy - h * .21); g.lineTo(x + w * .84, zy - h * .22); g.quadraticCurveTo(x + w * .93, zy - h * .2, x + w * .97, zy - h * .04); g.lineTo(x + w, zy - h * .04); } g.lineTo(x + w, y + h); g.fill();
    g.fillStyle = tr ? harman(V.cim, '#F7FAFD', V.kar) : harman('#B3C489', '#E2C08A', S.yumusak(Ta * 1.3 - .15)); g.fillRect(x, zy - h * .03, w, h);
    var Ax = (yon > 0 ? x + w - bx : bx - x) - rs - 8, Ay = zy - b - y - rs - 7, D = 1 / Math.hypot(cs(yk) / Ax, sn(yk) / Ay), gx = bx + yon * D * cs(yk), gy = zy - b - D * sn(yk);
    var golge = function (X, B, a0, ince) { g.fillStyle = 'rgba(11,20,51,.27)'; g.beginPath(); g.ellipse(X - yon * B * cot * (1 + a0) / 2, zy + h * .012, Math.max(B * ince * .5, B * cot * (1 - a0) / 2 + B * .06), h * .024, 0, 0, 7); g.fill(); if (a0 > .1) g.fillRect(Math.min(X, X - yon * B * cot * .5), zy + h * .004, B * cot * .5, h * .016); };
    golge(bx, b, tr && V.yap > .4 ? .3 : .45, .5); if (!tr) golge(x + w * .73, h * .36, 0, .5);
    g.setLineDash([2, 7]); g.lineCap = 'round'; g.strokeStyle = '#FFFFFF'; g.lineWidth = Math.max(2, k * .66); g.beginPath(); g.moveTo(gx, gy); g.lineTo(bx - yon * b * cot, zy); g.stroke(); g.setLineDash([]);
    S.daire(g, gx, gy, rs * 1.45, 'rgba(255,226,130,.5)'); S.daire(g, gx, gy, rs, '#FFDF70', INK, Math.max(1.6, k * .5));
    if (tr) agac(g, bx, zy + 1, b, V); else { okaliptus(g, bx, zy + 1, b); kanguru(g, x + w * .73, zy + 2, h * .37, S.yumusak((.35 - Ta) / .25)); }
    if (tr && V.kar > .35) for (var i = 0; i < 14; i++) { var u = ((i * .381 + (S.az ? .3 : S.t * (.09 + (i % 4) * .02))) % 1); S.daire(g, x + ((i * .618 + Math.sin(u * 5 + i) * .03) % 1) * w, y + u * h, Math.max(1.5, h * .013), 'rgba(255,255,255,' + (V.kar - .35) * 1.3 + ')'); }
    if (tr && tahmin && sahne === 'yol') S.pankart(g, x + w * .045, zy + h * .1, G.pan, tahmin, INK);
    g.restore(); S.kart(g, x, y, w, h, 14, null, AK, k); g.restore();
  }
  function etiket(g, x, y, w, h, yer, l) {                         // pencerenin altındaki ad
    var b = G.yb, ad = (yer === 'tr' ? 'Türkiye’de ' : 'Avustralya’da ') + mevsimi(l, yer !== 'tr'); g.font = '400 ' + b + 'px Lexend, sans-serif'; var en = g.measureText(ad).width, X = Math.min(x + (w - en - b * 1.1) / 2, S.w - 6 - en - b * 1.1); S.daire(g, X + b * .32, y + h + b * 1.12, b * .34, yer === 'tr' ? TR : AU, INK, 2); S.yaz(g, ad, X + b * 1.05, y + h + b * 1.16, b, 'left', AK);
  }
  // değişmeyen çizimler bir kez ayrı tuvale çizilir
  var SAKLI = {};
  function sakla(ad, x, y, w, h, anahtar, is) {
    var o = Math.min(2, window.devicePixelRatio || 1), k = [S.w, S.h, o, anahtar].join(), c = SAKLI[ad]; x = Math.floor(x); y = Math.floor(y); w = Math.ceil(w); h = Math.ceil(h);
    if (!c || c.k !== k) { c = SAKLI[ad] = SAKLI[ad] || { t: document.createElement('canvas') }; c.k = k; c.t.width = w * o; c.t.height = h * o; var g = c.t.getContext('2d'); g.scale(o, o); g.translate(-x, -y); is(g); }
    return function (g) { g.drawImage(c.t, x, y, w, h); };
  }
  // Güneş'in ışığı: kenara doğru sönen hâle
  function hale(g, x, y, r, k) { var h = g.createRadialGradient(x, y, r * .8, x, y, r * 1.6); h.addColorStop(0, 'rgba(255,226,122,' + k + ')'); h.addColorStop(1, 'rgba(255,226,122,0)'); S.daire(g, x, y, r * 1.6, h); }
  function yonOku(g, x, y, a) { var r = Math.max(5, 6.4 * S.b); g.save(); g.translate(x, y); g.rotate(a); g.strokeStyle = YOL; g.lineWidth = Math.max(2.6, 3 * S.b); g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(-r, -r); g.lineTo(0, 0); g.lineTo(-r, r); g.stroke(); g.restore(); }      // Dünya bu yana döner (kuzeyden bakınca saatin tersine)
  function uzay(g, bos, ust) { sakla('uzay', 0, 0, S.w, S.h, [sahne, G.x, G.y, G.rs, G.R].join(), function (g) { g.fillStyle = GECE; g.fillRect(0, 0, S.w, S.h); yildiz.forEach(function (z) { var x = z[0] * S.w, y = z[1] * S.h; if ((S.dik ? y < S.ust + 4 : x < S.w * .43) || y < 56 || (bos && bos(x, y))) return; S.daire(g, x, y, z[2], YILDIZ); }); if (ust) ust(g); })(g); }
  function hap(g, s, x, y, b, renk, zemin) { g.font = '400 ' + b + 'px Lexend, sans-serif'; var w = g.measureText(s).width + b * .9; x = S.sinir(x, w / 2 + 5, S.w - w / 2 - 5); S.kart(g, x - w / 2, y - b * .74, w, b * 1.48, b * .74, zemin || 'rgba(30,47,102,.86)'); S.yaz(g, s, x, y + b * .04, b, 'center', renk || AK); }
  function halka(g, x, y, r) { if (kol && kol.acik) S.daire(g, x, y, r, null, TUT, Math.max(5, 5.6 * S.b)); }

  /* ---- 1. adım: yörüngeye tam yukarıdan bakış. Yolun biçimi ve Güneş'in yeri gerçek ölçüde ---- */
  function yolYeri(l) { var r = G.R * uzak(l) / 149.598; return [G.x + r * cs(l + 90), G.y - r * sn(l + 90)]; }
  function yolSahne(g) {
    var p = yolYeri(lam), i, d = Math.hypot(p[0] - G.x, p[1] - G.y), ux = (p[0] - G.x) / d, uy = (p[1] - G.y) / d, k = Math.max(7, 9 * S.b);
    uzay(g, function (x, y) { return Math.hypot(x - G.x, y - G.y) < G.rs * 1.6; }, function (g) {
      g.beginPath(); for (var i = 0; i <= 120; i++) { var q = yolYeri(i * 3); g[i ? 'lineTo' : 'moveTo'](q[0], q[1]); } g.strokeStyle = YOL; g.lineWidth = Math.max(2.6, 3 * S.b); g.stroke(); [0, 90, 180, 270].forEach(function (l) { var q = yolYeri(l), n = yolYeri(l + 2); yonOku(g, q[0], q[1], Math.atan2(n[1] - q[1], n[0] - q[0])); });
      hale(g, G.x, G.y, G.rs, .6);
    });
    if (G.serit) {                                                 // şerit metre: her çizgi 10 milyon kilometre
      g.lineCap = 'butt'; [[k + 5, INK], [k, '#F2E9CF']].forEach(function (c) { g.strokeStyle = c[1]; g.lineWidth = c[0]; g.beginPath(); g.moveTo(G.x, G.y); g.lineTo(p[0], p[1]); g.stroke(); }); g.strokeStyle = INK; g.lineWidth = Math.max(1.4, 1.7 * S.b);
      for (i = 1; i * 10 < uzak(lam); i++) { var s = i * 10 / 149.598 * G.R, y = i % 5 ? .02 : -.5; g.beginPath(); g.moveTo(G.x + ux * s + uy * k * .5, G.y + uy * s - ux * k * .5); g.lineTo(G.x + ux * s + uy * k * y, G.y + uy * s - ux * k * y); g.stroke(); }
    }
    S.daire(g, G.x, G.y, G.rs, SARI, INK, Math.max(3, 3.4 * S.b));
    if (G.serit) { S.yaz(g, uzak(lam).toFixed(1).replace('.', ','), G.x, G.y - G.rs * .14, G.rs * .56, 'center', INK); S.yaz(g, 'milyon km', G.x, G.y + G.rs * .38, Math.max(12.6, G.rs * .27), 'center', INK); }
    dunya(g, p[0], p[1], G.rd, { eg: EGIM, el: 90, phi: lam + 90, don: lam + 90 + 180 - 35, eksen: false, ekvator: false }); halka(g, p[0], p[1], G.rd + 8);
    if (G.serit) hap(g, tarih(lam), p[0], p[1] + G.rd + 12 + G.tb * .9, G.tb);
    if (!G.gizli) { manzara(g, G.px, G.py, G.pw, G.ph, 'tr', lam, EGIM); etiket(g, G.px, G.py, G.pw, G.ph, 'tr', lam); }
  }

  /* ---- 2. adım: aynı ışık demeti yere kaç taş genişliğinde düşüyor? ---- */
  var isilik = 1;
  function gunesYeri(a) { var D = 1 / Math.hypot(cs(a) / G.Ax, sn(a) / G.Ay); return [G.X + D * cs(a), G.zy - D * sn(a)]; }
  function yerSahne(g, dt) {
    var p = gunesYeri(yuk), s = sn(yuk), c = cs(yuk), W = G.dm, n = S.dik || S.kisa ? 8 : 12, i, en = W / s, w = Math.max(3, 3.4 * S.b), t = G.tas; isilik += (s - isilik) * Math.min(1, dt * 2.2);
    g.fillStyle = GOK; g.fillRect(0, 0, S.w, S.h);
    g.setLineDash([2, 12]); g.strokeStyle = '#A9CBF0'; g.lineWidth = 3.2; g.lineCap = 'round'; g.beginPath(); for (i = 16; i <= 90; i += 2) { var q = gunesYeri(i); g[i === 16 ? 'moveTo' : 'lineTo'](q[0], q[1]); } g.stroke(); g.setLineDash([]);
    var tas = function (g, x, a, b) { S.kart(g, x + 1.5, G.zy, t - 3, G.tk, 5, '#8FA0A8'); if (b > a) { g.save(); S.kartYolu(g, x + 1.5, G.zy, t - 3, G.tk, 5); g.clip(); g.fillStyle = harman('#A3A79A', '#FFEFA6', Math.pow(s, 1.25)); g.fillRect(a, G.zy, b - a, G.tk); g.restore(); } S.kart(g, x + 1.5, G.zy, t - 3, G.tk, 5, null, INK, w * .8); };
    sakla('taslar', 0, G.zy - 4, S.w, S.h - G.zy + 4, G.X, function (g) { g.fillStyle = '#6F5A46'; g.fillRect(0, G.zy, S.w, S.h); g.fillStyle = '#5A4738'; g.fillRect(0, G.zy + G.tk, S.w, S.h); for (var i = Math.floor(-G.X / t) - 1; G.X + i * t < S.w; i++) tas(g, G.X + i * t, 0, 0); })(g);
    for (i = Math.floor(-G.X / t) - 1; G.X + i * t < S.w; i++) {    // taşlar: aydınlanan bölüm, üstüne düşen ışığın sıklığına göre parlar
      var x = G.X + i * t, a = Math.max(x, G.X - en / 2), b = Math.min(x + t, G.X + en / 2); if (b > a) tas(g, x, a, b);
    }
    hale(g, p[0], p[1], G.rs, .6);
    var ak = S.az ? 0 : -S.t * 46;
    for (i = 0; i < n; i++) { g.strokeStyle = '#FFE27A'; g.lineWidth = Math.max(2.4, 3 * S.b); g.lineCap = 'round'; var o = ((i + .5) / n - .5) * W, yx = G.X + o / s, bx = p[0] + o * s, by = p[1] + o * c; g.setLineDash([13, 9]); g.lineDashOffset = ak; g.beginPath(); g.moveTo(bx, by); g.lineTo(yx, G.zy - 3); g.stroke(); g.setLineDash([]); S.daire(g, yx, G.zy - 1, Math.max(3.4, 4.2 * S.b), '#FFF3C4', INK, 1.8); }
    S.daire(g, p[0], p[1], G.rs, SARI, INK, w); halka(g, p[0], p[1], G.rs + 9);
    S.termometre(g, G.tx, G.zy - G.th * .13, G.th, S.sinir(.08 + isilik * .86, 0, 1), { ink: INK, cizgi: 8, buyuk: 2 });
  }

  /* ---- 3. adım: yörüngeye eğik bakış. Eksen uzayda hep aynı yana yatık ---- */
  var BAKIS = 24, bk = BAKIS, bakan = 35, bakanH = 35, auG = 0, etY = 0;
  function egikYeri(l) { var f = l + 90; return { x: G.x + G.a * cs(f), y: G.y - G.a * sn(bk) * sn(f), r: G.rd * (1 - .13 * sn(f) * cs(bk)), on: sn(f) < 0 }; }
  function egikSahne(g, dt) {
    bakan += (bakanH - bakan) * Math.min(1, dt * 3); auG += ((G.cift ? 1 : 0) - auG) * Math.min(1, dt * 4); if (S.az) { bakan = bakanH; auG = G.cift ? 1 : 0; }
    uzay(g, function (x, y) { return Math.hypot(x - G.x, y - G.y) < G.rs * 1.4; }); var p = egikYeri(lam), f = lam + 90, b = G.a * sn(bk), i, h = sn(f) > .25 ? -1 : sn(f) < .1 ? 1 : etY < 0 ? -1 : 1; etY += (h - etY) * Math.min(1, dt * 12); if (S.az || Math.abs(h - etY) < .02) etY = h;
    S.oval(g, G.x, G.y, G.a, b, 0, null, YOL, Math.max(2.6, 3 * S.b)); [45, 135, 225, 315].forEach(function (a) { yonOku(g, G.x + G.a * cs(a), G.y - b * sn(a), Math.atan2(-b * cs(a), -G.a * sn(a))); });
    [0, 90, 180, 270].forEach(function (l) { var q = egikYeri(l), u = S.yumusak((Math.hypot(q.x - p.x, q.y - p.y) - G.rd * 1.3) / G.rd); if (u < .02) return; g.save(); g.globalAlpha = u * .75; var r = q.r * .4, nx = sn(EGIM), ny = cs(EGIM) * cs(bk); g.strokeStyle = YOL; g.lineWidth = Math.max(2.4, 2.8 * S.b); g.lineCap = 'round'; g.beginPath(); g.moveTo(q.x - r * 1.75 * nx, q.y + r * 1.75 * ny); g.lineTo(q.x + r * 1.75 * nx, q.y - r * 1.75 * ny); g.stroke(); S.daire(g, q.x, q.y, r, '#33489A', YOL, g.lineWidth); g.restore(); });     // dört dönüm günü: eksen hep aynı yana bakıyor
    var gunes = function () { hale(g, G.x, G.y, G.rs, .6); S.daire(g, G.x, G.y, G.rs, SARI, INK, Math.max(3, 3.4 * S.b)); };
    var yer = function () {
      var dx = p.x - G.x, dy = p.y - G.y, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, a0 = G.rs * 1.36, a1 = L - p.r - 9; if (a1 - a0 > 24) for (i = -1; i <= 1; i++) { var o = i * p.r * .52, yay = Math.sqrt(p.r * p.r - o * o), s1 = L - yay - 8, s0 = Math.max(a0, s1 - Math.max(46, 62 * S.b)); S.ok(g, G.x + ux * s0 - uy * o, G.y + uy * s0 + ux * o, G.x + ux * s1 - uy * o, G.y + uy * s1 + ux * o, SARI, Math.max(3.2, 3.8 * S.b)); }
      dunya(g, p.x, p.y, p.r, { eg: EGIM, el: bk, phi: f, don: -90 - 40 * cs(f) - bakan }); halka(g, p.x, p.y, p.r * 1.0 + 9);
    };
    if (p.on) { gunes(); yer(); } else { yer(); gunes(); }
    g.save(); g.globalAlpha = Math.abs(etY); hap(g, tarih(lam), p.x, etY > 0 ? p.y + p.r + 14 + G.tb * .9 : p.y - p.r * 1.3 - 10 - G.tb * .8, G.tb); g.restore();
    if (G.cift || auG > .02) { g.save(); g.globalAlpha = auG; manzara(g, G.px2, G.py2, G.pw, G.ph, 'au', lam, EGIM); etiket(g, G.px2, G.py2, G.pw, G.ph, 'au', lam); g.restore(); }
    manzara(g, G.px, G.py, G.pw, G.ph, 'tr', lam, EGIM); etiket(g, G.px, G.py, G.pw, G.ph, 'tr', lam);
  }

  /* ---- 4. adım: eksen eğikliği ve Türkiye'nin on iki ayı ---- */
  var KISA = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'], AYL = AYLAR.map(function (a, i) { return boylami((AYB[i] + AYB[i + 1]) / 2 + 1); });
  var AGC = [];
  function kutupYeri(e) { return [G.x + G.R * 1.36 * sn(e), G.y - G.R * 1.36 * cs(e) * cs(10)]; }
  function eksenSahne(g) {
    var x1 = S.w + G.gr * .5, i; uzay(g, function (x, y) { return y > G.ay[0][1] - G.ab - 8 || Math.hypot(x - G.x, y - G.y) < G.R * 1.3; });
    hale(g, x1, G.y, G.gr, .5); S.daire(g, x1, G.y, G.gr, SARI, INK, Math.max(3, 3.4 * S.b)); var s1 = S.w - G.gr * .72, k = S.az ? 0 : (S.t * .6) % 1;
    for (i = -2; i <= 2; i++) { var o = i * G.R * .42, yay = Math.sqrt(Math.max(0, G.R * G.R - o * o)), b = G.x + yay + 10; if (s1 - b > 30) { var L = Math.min(s1 - b, 190 * S.b); S.ok(g, b + L, G.y + o, b, G.y + o, SARI, Math.max(3.4, 4 * S.b)); } }
    if (Math.abs(eg) > .3 && G.dikey !== false) { g.setLineDash([2, 10]); g.strokeStyle = YOL; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(G.x, G.y - G.R - 4); g.lineTo(G.x, G.y - G.R * 1.5); g.stroke(); g.setLineDash([]); }
    dunya(g, G.x, G.y, G.R, { eg: eg, el: 10, phi: 180, don: -45 - 35 }); var p = kutupYeri(eg);
    if (kol && kol.acik) { var r = Math.max(17, 21 * S.b); S.daire(g, p[0], p[1], r, TUT, INK, Math.max(3, 3.4 * S.b)); g.save(); g.translate(p[0], p[1]); g.rotate(eg * RAD); g.strokeStyle = INK; g.lineWidth = Math.max(3.2, 3.8 * S.b); g.lineCap = g.lineJoin = 'round'; g.beginPath(); [-1, 1].forEach(function (q) { g.moveTo(q * r * .22, -r * .32); g.lineTo(q * r * .54, 0); g.lineTo(q * r * .22, r * .32); }); g.stroke(); g.restore(); }
    var sira = AYL.map(function (l, i) { return [i, Math.abs(eg - (AGC[i] === undefined ? 999 : AGC[i]))]; }).sort(function (a, b) { return b[1] - a[1]; }), pay = 2;
    sira.forEach(function (s) { if (s[1] > .04 && (pay-- > 0 || s[1] > 90)) AGC[s[0]] = eg; });                  // eksen dönerken her karede iki ağaç yenilenir
    AYL.forEach(function (l, i) {
      var q = G.ay[i], b = G.ab; sakla('agac' + i, q[0] - b * .55, q[1] - b * 1.08, b * 1.1, b * 1.24, AGC[i], function (g) { var V = gorunus(hal(l, AGC[i])); S.oval(g, q[0], q[1] + b * .02, b * .5, b * .1, 0, harman(V.cim, '#F7FAFD', V.kar), INK, Math.max(1.8, 2.2 * S.b)); agac(g, q[0], q[1], b, V); })(g);
      S.yaz(g, KISA[i], q[0], q[1] + b * .1 + G.yb * .95, G.yb, 'center', AK);
    });
  }

  /* ---- 5. adım: kutupta gece yarısı Güneşi (80. enlem, 21 Haziran). Yol gerçek hesaptan ---- */
  function kutupGunes(saat) { var f = 80 * RAD, d = EGIM * RAD, H = (saat - 12) * 15 * RAD, y = Math.asin(Math.sin(f) * Math.sin(d) + Math.cos(f) * Math.cos(d) * Math.cos(H)), a = Math.atan2(-Math.sin(H) * Math.cos(d), Math.sin(d) * Math.cos(f) - Math.cos(d) * Math.sin(f) * Math.cos(H)); return [a / RAD, y / RAD]; }      // yön (kuzey 0, doğu +), yükseklik
  function kutupYol(saat) { var k = kutupGunes(saat); return [G.x + k[0] * G.drc, G.uf - k[1] * G.drc]; }
  function fok(g, x, y, b) {
    var w = Math.max(2.4, b * .035), P = function (L, d) { g.beginPath(); L.forEach(function (k, i) { if (!i) g.moveTo(x + k[0] * b, y - k[1] * b); else g.bezierCurveTo(x + k[0] * b, y - k[1] * b, x + k[2] * b, y - k[3] * b, x + k[4] * b, y - k[5] * b); }); g.closePath(); g.fillStyle = d; g.fill(); g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = 'round'; g.stroke(); };
    P([[1.02, .1], [1.12, .3, 1.3, .36, 1.34, .3], [1.3, .2, 1.24, .14, 1.2, .1], [1.28, .06, 1.34, -.02, 1.3, -.06], [1.18, -.08, 1.06, 0, 1.02, .1]], '#7C8FA8');
    P([[-.36, .62], [-.36, .84, -.02, .86, .02, .62], [.1, .46, .6, .44, 1.06, .16], [1.12, .06, 1.0, 0, .9, 0], [.5, -.02, .1, -.02, -.12, 0], [-.3, .04, -.36, .3, -.36, .62]], '#93A6BE');
    P([[-.34, .36], [-.2, .28, -.02, .2, .1, .02], [.0, -.01, -.1, 0, -.14, 0], [-.28, .06, -.34, .2, -.34, .36]], '#D7E1EC'); P([[.1, .3], [.24, .22, .34, .08, .36, -.02], [.24, -.06, .1, .0, .04, .1], [.02, .18, .06, .26, .1, .3]], '#7C8FA8');
    [[-.27, .64], [-.1, .65]].forEach(function (k) { S.daire(g, x + k[0] * b, y - k[1] * b, b * .036, INK); S.daire(g, x + k[0] * b - b * .01, y - k[1] * b - b * .012, b * .011, '#FFFFFF'); }); S.oval(g, x - .2 * b, y - .56 * b, b * .042, b * .03, 0, INK);
    g.lineWidth = w * .8; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - .2 * b, y - .55 * b); g.quadraticCurveTo(x - .2 * b, y - .48 * b, x - .26 * b, y - .48 * b); g.moveTo(x - .2 * b, y - .55 * b); g.quadraticCurveTo(x - .2 * b, y - .48 * b, x - .14 * b, y - .48 * b); g.stroke(); g.lineWidth = w * .5; g.beginPath(); [[-.3, .54, -.44, .58], [-.3, .51, -.44, .5], [-.09, .54, .05, .58], [-.09, .51, .05, .5]].forEach(function (k) { g.moveTo(x + k[0] * b, y - k[1] * b); g.lineTo(x + k[2] * b, y - k[3] * b); }); g.stroke();
  }
  function kutupSahne(g) {
    var u = G.uf, i, saat = S.az ? 24 : 20 + (S.t * .62 + 4) % 8, D = S.sinir(S.b, .55, 1.5);
    sakla('gok', 0, 0, S.w, u + 2, '', function (g) { var h = g.createLinearGradient(0, u - S.h * (S.kisa ? .3 : .42), 0, u); g.fillStyle = '#35589E'; g.fillRect(0, 0, S.w, S.h); h.addColorStop(0, '#35589E'); h.addColorStop(.45, '#6F7CBE'); h.addColorStop(.78, '#C796B4'); h.addColorStop(1, '#FFD6A3'); g.fillStyle = h; g.fillRect(0, u - S.h * .42, S.w, S.h * .42 + 1);
    g.setLineDash([2, 12]); g.lineCap = 'round'; g.strokeStyle = '#FFF0C9'; g.lineWidth = 3.2; g.beginPath(); for (var i = 0; i <= 40; i++) { var q = kutupYol(19.6 + 8.8 * i / 40); g[i ? 'lineTo' : 'moveTo'](q[0], q[1]); } g.stroke(); })(g);
    var p = kutupYol(saat), al = S.az ? 1 : S.sinir(Math.min(saat - 20, 28 - saat) * 3, 0, 1); g.globalAlpha = al; hale(g, p[0], p[1], G.rs * 1.15, .75); S.daire(g, p[0], p[1], G.rs, SARI); g.globalAlpha = 1;
    [22, 24, 26].forEach(function (s) { var q = kutupYol(s); S.daire(g, q[0], q[1], 5, AK, INK, 2); hap(g, ['22.00', '00.00', '02.00'][(s - 22) / 2], q[0], q[1] - G.rs - G.yb * 1.15, G.yb, AK, 'rgba(11,20,51,.5)'); });
    sakla('deniz', 0, u - 110 * D, S.w, S.h - u + 110 * D, '', function (g) { g.fillStyle = '#6E8DB8'; g.strokeStyle = INK; g.lineWidth = Math.max(3, 3.4 * S.b); g.lineJoin = 'round';
    [[.86, .9], [.1, 1.1]].slice(0, S.kisa ? 1 : 2).forEach(function (k) { var X = S.w * k[0], m = 120 * D * k[1], L = [[-2.2, 0], [-1.7, -.5], [-1.45, -.44], [-1.1, -.92], [-.5, -.98], [-.24, -.6], [.1, -.7], [.5, -.3], [.95, -.4], [1.5, 0]]; S.sekil(g, L.map(function (q) { return [X + q[0] * m, u + 3 + q[1] * m * .72]; }), '#5E7FAF', INK, g.lineWidth); S.sekil(g, [[-1.7, -.5], [-1.45, -.44], [-1.1, -.92], [-.5, -.98], [-.24, -.6], [-.42, -.52], [-.6, -.66], [-.78, -.5], [-1.0, -.62], [-1.2, -.38], [-1.4, -.3]].map(function (q) { return [X + q[0] * m, u + 3 + q[1] * m * .72]; }), '#EDF4FA'); });
    g.fillStyle = '#2C6CA6'; g.fillRect(-9, u, S.w + 18, S.h); g.beginPath(); g.moveTo(-9, u); g.lineTo(S.w + 9, u); g.stroke(); })(g);
    g.globalAlpha = al; for (i = 0; i < 9; i++) { var y = u + 12 * D + i * i * 1.9 * D + i * 9 * D, en = (46 - i * 2.6) * D * (1 + .25 * Math.sin((S.az ? 0 : S.t * 1.7) + i * 1.9)); if (y > S.h) break; S.kart(g, p[0] - en + Math.sin(i * 2.3) * 9 * D, y, en * 2, Math.max(3, 5 * D), 3, 'rgba(255,218,122,.8)'); } g.globalAlpha = 1;
    sakla('buz', 0, u - G.fb, S.w, S.h - u + G.fb, '', function (g) { [[.06, .2, 1.05], [.31, .44, .8], [.94, .24, .75], [.52, .8, 1.1]].forEach(function (k, j) { if (S.dik && j === 3) return; buzul(g, S.w * k[0], u + (S.h - u) * k[1], 74 * D * k[2]); });
    buzul(g, G.fx + G.fb * .12, G.fy, G.fb * 1.55); fok(g, G.fx, G.fy - G.fb * .02, G.fb); fok(g, G.fx - G.fb * .86, G.fy + G.fb * .1, G.fb * .52); })(g);
  }
  function buzul(g, x, y, r) { var L = [[-1, 0], [-.78, -.16], [-.3, -.2], [.2, -.15], [.7, -.2], [1.02, -.04], [.8, .1], [.1, .16], [-.6, .12]]; S.sekil(g, L.map(function (p) { return [x + p[0] * r, y + p[1] * r + r * .13]; }), '#8FBEDD', INK, Math.max(2.6, 3 * S.b)); S.sekil(g, L.map(function (p) { return [x + p[0] * r, y + p[1] * r]; }), '#F4F9FD', INK, Math.max(2.6, 3 * S.b)); }

  function ciz(g, dt) { if (G.bak) G.bak(dt); if (sahne === 'yol') yolSahne(g); else if (sahne === 'yer') yerSahne(g, dt); else if (sahne === 'egik') egikSahne(g, dt); else if (sahne === 'eksen') eksenSahne(g); else kutupSahne(g); }

  function yerles() {
    var sec = document.getElementById('sec'), alt = S.h - (S.dik ? (sahne === 'yol' ? 98 : S.altta) : sec.hidden ? S.altta : Math.max(S.altta, sec.offsetHeight + (S.kisa ? 30 : 38))), kucuk = S.dik && S.h < 720, yan = kucuk && (sahne === 'yol' || S.h < 610), x0 = S.dik ? 0 : S.sol + S.w * .36 + 14, x1 = S.w - (S.dik ? 0 : 20), yc = (x1 - x0) / 2, ox = (x0 + x1) / 2, i; G.yb = S.dik || S.kisa ? 13.5 : S.sinir(17 * S.b, 16, 25); G.tb = S.dik || S.kisa ? 15.5 : S.sinir(21 * S.b, 18, 31); G.pan = S.dik || S.kisa ? 43 : S.sinir(56 * S.b, 52, 84);
    if (sahne === 'yol' || sahne === 'egik') {
      if (yan) { G.pw = S.w * .3; G.ph = G.pw * .7; G.px = S.w - G.pw - 14; x1 = G.px - 4; yc = x1 / 2; ox = x1 / 2; }                       // küçük telefon: pencere yolun yanında durur
      else if (S.dik) { G.pw = sahne === 'yol' ? Math.min(190, S.w * .5) : (S.w - 2 * S.sol - 14) / 2; G.ph = G.pw * (sahne === 'yol' ? .6 : kucuk ? .5 : .7); G.px = sahne === 'yol' ? (S.w - G.pw) / 2 : S.sol; }
      else { G.pw = Math.min(S.kisa ? 150 : 236 * Math.max(1, S.b), (S.w * .36 - 16) / 2); G.ph = G.pw * (S.kisa ? .68 : .74); G.px = S.sol; }
      G.px2 = G.px + G.pw + (S.dik ? 14 : 16); G.py = G.py2 = alt - G.ph - G.yb * 2 - (S.dik ? 4 : S.kisa ? -6 : 8); G.gizli = S.dik && !yan && !sec.hidden;
      var ust = kucuk ? (sahne === 'yol' ? 178 : 206) : S.dik ? S.ust + (sahne === 'yol' && S.w >= 350 ? -34 : 6) : 58, dip = yan ? alt - 4 : S.dik ? G.py - 8 : S.h - 16;
      if (sahne === 'yol') { G.rd = S.dik ? S.sinir(S.w * .066, 20, 40) : S.kisa ? 27 : Math.min(50 * S.b, S.h * .068); var pay = G.rd + 10; G.R = Math.min(yc - pay - 4, (dip - ust - G.tb * 1.8 - 4) / 2 - pay) / 1.02; G.x = ox; G.y = ust + pay + G.R * 1.02; if (yan) G.py = G.y - G.ph / 2; G.rs = kucuk ? Math.max(G.R * .47, 35) : S.kisa ? G.R * .47 : S.dik ? G.R * .43 : Math.min(G.R * .36, 78 * S.b); }
      else { G.rd = yan ? 27 : S.dik ? Math.min(S.w * .112, (dip - ust) * (kucuk ? .135 : .16)) : S.kisa ? S.h * .125 : Math.min(S.h * .118, S.w * .066); G.a = Math.min(yc - G.rd * 1.12 - (yan ? 13 : 14), G.rd * 4.6, kucuk && !yan ? (dip - ust - G.rd * 2.26 - 26 - G.tb * 3.3) / 2 / sn(BAKIS) : 999); G.x = ox; var bb = G.a * sn(BAKIS), tp = bb + G.rd * .87 * 1.3 + 10 + G.tb * 1.6, bt = bb + G.rd * 1.13 + 16 + G.tb * 1.7; G.y = ust + (dip - ust - tp - bt) / 2 + tp; G.rs = G.rd * (S.dik ? .62 : .6); if (yan) { G.px2 = G.px; G.py = G.y - G.ph - 34; G.py2 = G.y + 8; } }
    } else if (sahne === 'yer') {
      G.zy = S.dik ? alt - 34 : S.kisa ? S.h - 90 : S.h - Math.max(118, S.h * .2); G.tk = S.dik ? 26 : S.kisa ? 22 : Math.max(28, 34 * S.b); G.rs = S.dik ? S.w * .085 : S.kisa ? 27 : Math.min(76 * S.b, S.h * .112); G.dm = G.rs * 1.9; G.tas = G.dm / 2; G.X = S.dik ? S.w * .4 : S.w * .655; G.Ax = Math.min(S.w - G.X - G.rs - 14, S.w * .3 + 60) ; G.Ay = G.zy - G.rs - (S.dik ? S.ust + 8 : S.kisa ? 44 : 60); G.th = S.dik ? 118 : S.kisa ? 104 : Math.min(190 * S.b, S.h * .29); G.tx = G.X;
    } else if (sahne === 'eksen') {
      G.ay = []; var sat = S.dik ? 2 : 1, su = 12 / sat, sx = S.dik ? 8 : S.kisa ? S.sol + S.w * .36 + 4 : S.sol, ex = (S.w - sx - (S.dik ? 8 : S.kisa ? 10 : S.sol)) / su; G.ab = Math.min(ex * .92, S.dik ? (S.h < 610 ? 40 : 62) : S.kisa ? 40 : 108 * S.b); if (S.kisa) G.yb = 12.6; if (S.dik) G.yb = 13; var satir = G.ab * 1.12 + G.yb * 1.7, dy = S.kisa ? S.h - 28 : alt - G.yb * 1.6 - G.ab * .1 - 4;
      for (i = 0; i < 12; i++) G.ay.push([sx + ex * (i % su + .5), dy - (sat - 1 - Math.floor(i / su)) * satir]);
      var u0 = kucuk ? 206 : S.dik ? S.ust + 4 : S.kisa ? 26 : 60, d0 = G.ay[0][1] - G.ab * 1.06, tr = Math.max(17, 21 * S.b); G.R = Math.min((d0 - u0 - tr) / 2.52, S.dik ? S.w * .24 : S.w * .135); G.x = S.dik ? S.w * .46 : S.kisa ? S.w * .625 : S.w * .665; G.y = u0 + tr + G.R * 1.36 + (d0 - u0 - tr - G.R * 2.52) * .42; G.gr = S.dik ? S.w * .15 : Math.min(S.w * .075, G.R * 1.1);
    } else {
      G.uf = S.dik ? S.ust + (S.h - S.ust) * .42 : S.h * (S.kisa ? .62 : .6); G.x = S.w * (S.dik ? .5 : .69); G.drc = S.dik ? S.w / 132 : S.w * .555 / 126; G.rs = S.sinir(26 * S.b, 17, 42); G.yb = S.dik || S.kisa ? 13.5 : S.sinir(18 * S.b, 16, 27); G.fb = S.dik ? S.w * .2 : Math.min(S.h * .2, S.w * .1); G.fx = S.dik ? S.w * .42 : S.w * .7; G.fy = S.dik ? Math.max(alt - 24, G.uf + G.fb * 1.12) : S.h - Math.max(34, S.h * .085);
    }
    if (kol) kol.duzelt();
  }
  function sifirla(s) { sahne = s; kol = null; tahmin = null; G.bak = null; G.serit = false; G.cift = false; eg = EGIM; auG = 0; S.sutun(true); }
  function dunyaTut(yeri, aci) {                                   // Dünya'yı yörüngede gezdiren tutamak
    kol = S.tut({ ad: 'Dünya', cap: Math.max(76, Math.round(2.1 * G.rd)), basla: function () { G.eli = true; }, birak: function () { G.eli = false; }, cek: function (x, y) { koy(aci(x, y) - 90); }, tus: function (dx, dy) { koy(lam + (dx - dy) * 4); } });
    kol.duzelt = function () { var p = yeri(lam); kol.yer(p[0], p[1]); }; kol.duzelt();
    function koy(l) { lam = mod(l); kol.duzelt(); } G.koy = koy;
  }
  function kay(hedef, ms, bitince) { var a = lam, f = fark(hedef, a); if (Math.abs(f) < .05) { G.koy(hedef); S.sonra(60, bitince); return; } S.yuru(a, a + f, ms, G.koy, bitince); }      // en kısa yoldan götür

  // son sözcük alt satırda yalnız kalmasın
  function tek(s) { var i = s.lastIndexOf(' '); return i > 0 && s.length - i < 9 && s.length - s.lastIndexOf(' ', i - 1) < 17 ? s.slice(0, i) + '\u00a0' + s.slice(i + 1) : s; }
  function de(a, b) { S.de(tek(a), tek(b)); }

  var adimlar = [
    /* 1. Dünya Güneş'e ne zaman yakın? */
    { iki: true, gir: function () {
        sifirla('yol'); lam = 22; G.koy = null; var self = this, bitti = false, mesgul = false, dur = 0; yerles();
        de('Dünya Güneş’e hangi mevsimde en yakın?', 'Türkiye’deki mevsimi düşün.');
        S.secenek(['Yazın', 'Kışın', 'Hep aynı'], sec); yerles();
        function sec(i) {
          S.dugmeSayisi(1); tahmin = ['yazın', 'kışın', 'hep aynı'][i]; G.serit = true; yerles();
          de('Dünya’yı yolunda gezdir, en yakın günü bul.', 'Güneş’in üstünde uzaklık yazıyor.');
          dunyaTut(yolYeri, function (x, y) { return Math.atan2(G.y - y, x - G.x) / RAD; });
          G.bak = function (dt) { if (bitti) return; dur = Math.abs(fark(lam, YAKIN)) < 9.5 && !mesgul ? dur + dt : 0; if (dur > .7) tam(i); };
          self.ileri = function () { if (bitti) return; if (mesgul) return true; mesgul = true; kol.goster(false); var u = mod(YAKIN - lam); if (u < 25) { kay(YAKIN, 500, function () { tam(i); }); return true; } S.yuru(lam, lam + u, u > 150 ? 3400 : 1900, G.koy, function () { tam(i); }); return true; };
        }
        function tam(i) {
          if (bitti) return; bitti = true; self.ileri = null; kol.goster(false);
          kay(YAKIN, 420, function () { kol.goster(true).davet(false); S.sonra(420, function () { de(i === 1 ? 'Bildin: En yakın olduğumuz gün 3 Ocak.' : 'En yakın olduğumuz gün 3 Ocak: Kışın ortası!', i === 0 ? 'Çoğu insan yazın sanır. Demek yazı yapan yakınlık değil.' : i === 1 ? 'Kışın ortası! Demek yazı yapan yakınlık değil.' : 'Uzaklık çok az değişiyor. Yazı yapan yakınlık değil.'); S.devam(); }); });
        }
        this.ileri = function () { sec(1); };
      } },
    /* 2. Dik gelen ışık, eğik gelen ışık */
    { gir: function () {
        sifirla('yer'); yuk = 90; isilik = 1; var self = this, bitti = false, dur = 0; yerles();
        de('Güneş’i alçalt, termometreye ve yerdeki ışığa bak.', 'Gelen ışın sayısı hep aynı.');
        kol = S.tut({ ad: 'Güneş', cap: Math.round(2.3 * G.rs), cek: function (x, y) { koy(Math.atan2(G.zy - y, x - G.X) / RAD); }, tus: function (dx, dy) { koy(yuk + (dx + dy) * -4); } });
        kol.duzelt = function () { var p = gunesYeri(yuk); kol.yer(p[0], p[1]); }; kol.duzelt(); function koy(a) { if (a < -90) a = 180; yuk = S.sinir(a, 16, 90); kol.duzelt(); }
        G.bak = function (dt) { if (bitti) return; dur = yuk < 30 ? dur + dt : 0; if (dur > .75) tam(); };
        function tam() { if (bitti) return; bitti = true; self.ileri = null; de('Dik gelen ışık az yere sığar ve orayı çok ısıtır.', 'Eğik gelen aynı ışık geniş yere yayılır, az ısıtır.'); S.devam(); }
        this.ileri = function () { if (!bitti) S.yuru(yuk, 18, 2200, koy); return true; };
      } },
    /* 3. Mevsimi değiştir */
    { gir: function () {
        sifirla('egik'); lam = 312; bk = BAKIS; etY = -1; bakan = bakanH = 35; var self = this, n = 0, dur = 0, bitti = false, mesgul = false; yerles();
        de('Türkiye’yi yaza götür.', 'Yola şimdi yandan bakıyoruz. Eksen hep aynı yana eğik.'); var b0 = Math.asin(S.sinir((G.y - (S.dik ? S.ust - 34 : 46) - G.rd * 1.3) / G.a, .55, 1)) / RAD; if (!S.az) { bk = b0; S.yuru(b0, BAKIS, 1500, function (v) { bk = v; kol.duzelt(); }); S._yol = 0; }
        dunyaTut(function (l) { var p = egikYeri(l); return [p.x, p.y]; }, function (x, y) { return Math.atan2((G.y - y) / (G.a * sn(bk)), (x - G.x) / G.a) / RAD; });
        G.bak = function (dt) { if (n && Math.abs(fark(lam, 90)) > 12) bakanH = 134; if (bitti || mesgul) return; var a = mod(lam - (n ? 270 : 90) + 4); dur = a < 84 ? dur + dt : 0; if (dur > (G.eli ? .8 : .45)) vardi(); };
        function vardi() {
          if (mesgul || bitti) return; mesgul = true; dur = 0; kol.goster(false);
          kay(n ? 270 : 90, 600, function () { kol.goster(true); S.sonra(n ? 500 : 350, n ? son : ikinci); });
        }
        function ikinci() { n = 1; mesgul = false; de('Kuzey yarı Güneş’e eğik: Işık bize daha dik geliyor.', 'Şimdi Avustralya’yı yaza götür.'); G.cift = true; kol.davet(true); S.sonra(2600, function () { bakanH = 134; }); }
        function son() { if (bitti) return; bitti = true; self.ileri = null; kol.davet(false); de('Orada yaz, bizde kış! Üstelik aynı gün, aynı uzaklıkta.', 'Hangi yarı Güneş’e eğikse yaz orada.'); S.devam(); }
        this.ileri = function () { if (mesgul || bitti) return true; mesgul = true; dur = 0; kol.goster(false); if (n) bakanH = 134; var h = n ? 270 : 90, u = mod(h - lam); S.yuru(lam, lam + u, 700 + u * 9, G.koy, function () { mesgul = false; vardi(); }); return true; };
      } },
    /* 4. Ekseni dikleştir */
    { gir: function () {
        sifirla('eksen'); var self = this, bitti = false, dur = 0; yerles();
        de('Eksen dik olsaydı mevsimlere ne olurdu?', 'Ekseni ucundan tut, dikleştir. Ağaçlar, Türkiye’nin on iki ayı.');
        kol = S.tut({ ad: 'Eksenin ucu', cap: 84, cek: function (x, y) { koy(Math.atan2(x - G.x, (G.y - y) / cs(10)) / RAD); }, tus: function (dx, dy) { koy(eg + (dx + dy) * 2); } });
        kol.duzelt = function () { var p = kutupYeri(eg); kol.yer(p[0], p[1]); }; kol.duzelt(); function koy(e) { if (e > 150) e = 0; eg = S.sinir(e, 0, 45); if (eg < 2.2) eg = 0; else if (Math.abs(eg - EGIM) < 1.2) eg = EGIM; kol.duzelt(); }
        G.bak = function (dt) { if (bitti) return; dur = eg < .5 ? dur + dt : 0; if (dur > .7) tam(); };
        function tam() { if (bitti) return; bitti = true; self.ileri = null; de('Mevsimler kayboldu! Onları yapan, eksen eğikliği.', 'Yazın Güneş’e daha yakın değiliz, ona doğru eğiğiz.'); S.devam(); }
        this.ileri = function () { if (!bitti) S.yuru(eg, 0, 2000, koy); return true; };
      } },
    /* 5. Son soru */
    { son: true, gir: function () {
        sifirla('kutup'); yerles(); S.yaziRengi(AK, AK);
        de('Kutupta yazın Güneş gece yarısı bile batmıyor. Nasıl olur?', 'Yanındakiyle konuş. Ekseni eğik bir Dünya döndür.');
        S.bitir({});
      } }
  ];
  S.kur({ sutun: true, kagit: GECE, yazi: AK, altyazi: AK, odak: SARI, yerles: yerles, ciz: ciz, adimlar: adimlar });
  window.__D = { G: G, lam: function (l) { if (l !== undefined) { lam = mod(l); if (kol) kol.duzelt(); } return lam; }, eg: function (e) { if (e !== undefined) { eg = e; if (kol) kol.duzelt(); } return eg; }, yuk: function () { return yuk; }, ogle: ogle, uzak: uzak, tarih: tarih, hal: hal, gorunus: gorunus, dunya: dunya, agac: agac, kanguru: kanguru, manzara: manzara, kutupGunes: kutupGunes, boylami: boylami, gunluk: gunluk, mevsimi: mevsimi, YAKIN: YAKIN };
})();

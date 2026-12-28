// başlık: Büyüteç ışığı nereye toplar?
// araç
(function () {
  'use strict';
  var KAGIT = '#27466B', YAZI = '#F5F8FF', INK = '#0F1F35', TUT = '#FF7033', ISIK = '#FFE27A', OZ = '#FFFBE8', SAYFA = '#EFE3C3', GOLGE = '#8E93A3', KOYU = '#666E84', CAM = '#D9EAFF', METAL = '#8FA6C4', RAY = '#5B7DA8', KARA = '#171A26', BEYAZ = '#FFFFFF';
  var G = {}, sahne = 'ustten', RAD = Math.PI / 180, tahmin = null, topuz = null, kol = null;
  var px = function (x) { return G.x + x * G.u; }, py = function (y) { return G.y + y * G.u; };

  /* ---- Mercek: ideal. Üstüne düşen paralel ışınların hepsi f uzaklığındaki tek noktaya gider; f eksi ise oradan geliyormuş gibi açılır.
     Biçimi de f ile uyumludur: iki yüzü, kırılma indisi 1,5 olan camın gerektirdiği kadar bombeli ya da çukur. ---- */
  function mercek(x, y, A, f) { return { x: x, y: y, A: A, f: f, e: A * A / (2 * Math.abs(f)), e0: f > 0 ? 3 : 6 }; }
  function kalin(m, d) { var k = d / m.A; return m.e0 + m.e * (m.f > 0 ? 1 - k * k : k * k); }                                                 // yarı kalınlık
  function yol(x, m, y0, y1) {                                     // yukarıdan dik inen ışının köşeleri, y1'e kadar
    var d = x - m.x; if (Math.abs(d) >= m.A) return [[x, y0], [x, y1]]; var t = kalin(m, d), c = d - Math.tan(Math.atan(d / m.f) / 2) * 2 * t, b = kalin(m, c), P = [[x, y0], [x, m.y - t], [m.x + c, m.y + b]]; P.push([m.x + c * (m.f - (y1 - m.y)) / (m.f - b), y1]); return P;
  }
  function lekeR(m, y) { return m.A * Math.abs(1 - (y - m.y) / m.f); }     // y düzlemindeki lekenin yarı eni

  /* ---- Duran görüntü saklanır: anahtar iki karede aynı kalınca sahne bir kez ayrı tuvale çizilir, sonra yalnız kopyalanır (eski bilgisayarlar için) ---- */
  var KAT = { t: null, a: '', son: '' };
  function oran() { return Math.min(2, window.devicePixelRatio || 1); }
  function zemin(g) { g.fillStyle = KAGIT; g.fillRect(0, 0, S.w, S.h); }
  function katman(g, anahtar, is) {
    var o = oran(), a = [anahtar, S.w, S.h, o, G.u, G.x, G.y, G.s, G.hy, !document.fonts || !document.fonts.check || document.fonts.check('16px Lexend')].join('|'), c; if (a !== KAT.son) { KAT.son = a; is(g); return; }
    if (KAT.a !== a) { KAT.a = a; KAT.t = KAT.t || document.createElement('canvas'); KAT.t.width = Math.round(S.w * o); KAT.t.height = Math.round(S.h * o); c = KAT.t.getContext('2d'); c.scale(o, o); is(c); } g.drawImage(KAT.t, 0, 0, S.w, S.h);
  }

  /* ---- ortak çizim ---- */
  function cizik(g, L) { g.beginPath(); L.forEach(function (p, i) { g[i ? 'lineTo' : 'moveTo'](px(p[0]), py(p[1])); }); }
  function isinlar(g, LL) { g.lineCap = g.lineJoin = 'round'; [[8, 'rgba(255,226,122,.16)'], [3.4, ISIK]].forEach(function (w) { g.beginPath(); LL.forEach(function (L) { L.forEach(function (p, i) { g[i ? 'lineTo' : 'moveTo'](px(p[0]), py(p[1])); }); }); g.strokeStyle = w[1]; g.lineWidth = Math.max(w[0] * .5, w[0] * G.u); g.stroke(); }); }
  function okBasi(g, x, y) { var u = Math.max(.72, G.u); S.sekil(g, [[px(x) - 7 * u, py(y) - 6 * u], [px(x), py(y) + 3 * u], [px(x) + 7 * u, py(y) - 6 * u]], null, ISIK, 3.6 * u, true); }
  function koni(g, m, a, b) {                                      // merceğin altındaki ışığın a ile b derinliği arası: daraldıkça yoğunlaşır
    var h = g.createLinearGradient(0, py(m.y + a), 0, py(m.y + b)), en = function (d) { return m.A * (1 - d / m.f); }, k; for (k = 0; k <= 6; k++) { var t = k / 6; t = Math.abs(en(b)) < Math.abs(en(a)) ? 1 - Math.pow(1 - t, 2.2) : Math.pow(t, 2.2); h.addColorStop(t, 'rgba(255,226,122,' + S.sinir(.1 * m.A / Math.max(Math.abs(en(S.ara(a, b, t))), 1), .03, .8).toFixed(3) + ')'); }
    S.sekil(g, [[-1, a], [1, a], [1, b], [-1, b]].map(function (p) { return [px(m.x + p[0] * en(p[1])), py(m.y + p[1])]; }), h);
  }
  function huzme(g, m, y1) { var d = y1 - m.y; koni(g, m, 0, m.f > 0 ? Math.min(d, m.f) : d); if (m.f > 0 && d > m.f) koni(g, m, m.f, d); }
  function parilti(g, X, Y, r, al) { var h = g.createRadialGradient(X, Y, 0, X, Y, r); h.addColorStop(0, 'rgba(255,253,240,' + al + ')'); h.addColorStop(.28, 'rgba(255,236,160,' + al * .7 + ')'); h.addColorStop(1, 'rgba(255,226,122,0)'); S.daire(g, X, Y, r, h); }
  function yildiz(g, X, Y, r) { g.beginPath(); for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4, k = i % 2 ? r * .13 : r * (i % 4 ? .72 : 1); g[i ? 'lineTo' : 'moveTo'](X + Math.cos(a) * k, Y + Math.sin(a) * k); } g.closePath(); g.fillStyle = OZ; g.fill(); }
  function mercekYol(g, m) { var u = G.u, X = px(m.x), Y = py(m.y), A = m.A * u, a = m.e0 * u, e = m.e * u; g.beginPath(); if (m.f > 0) { g.moveTo(X - A, Y - a); g.quadraticCurveTo(X, Y - a - 2 * e, X + A, Y - a); g.lineTo(X + A, Y + a); g.quadraticCurveTo(X, Y + a + 2 * e, X - A, Y + a); } else { g.moveTo(X - A, Y - a - e); g.quadraticCurveTo(X, Y - a + e, X + A, Y - a - e); g.lineTo(X + A, Y + a + e); g.quadraticCurveTo(X, Y + a - e, X - A, Y + a + e); } g.closePath(); }
  function mercekCiz(g, m, sap) {                                  // sap: tutamağa giden kol (birim)
    var u = G.u; g.lineJoin = 'round'; if (sap) [[17, INK], [8, METAL]].forEach(function (k) { g.lineCap = 'round'; g.strokeStyle = k[1]; g.lineWidth = k[0] * u; cizik(g, [[m.x + m.A + 2, m.y], [m.x + m.A + sap, m.y]]); g.stroke(); });
    mercekYol(g, m); g.fillStyle = 'rgba(205,228,255,.42)'; g.fill(); g.strokeStyle = INK; g.lineWidth = 11 * u; g.stroke(); g.strokeStyle = CAM; g.lineWidth = 5 * u; g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineCap = 'round'; g.lineWidth = 4 * u; g.beginPath(); for (var i = 0; i <= 8; i++) { var d = -m.A * S.ara(.72, .34, i / 8); g[i ? 'lineTo' : 'moveTo'](px(m.x + d), py(m.y - kalin(m, d) + 10)); } g.stroke();
  }
  function tutamak(g, X, Y, yatay) { var r = 24 * Math.max(.86, S.b); S.daire(g, X, Y, r, TUT); g.strokeStyle = INK; g.lineWidth = Math.max(3, 3.8 * S.b); g.lineCap = g.lineJoin = 'round'; [-1, 1].forEach(function (s) { g.save(); g.translate(X, Y); if (!yatay) g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(s * r * .24, -r * .3); g.lineTo(s * r * .54, 0); g.lineTo(s * r * .24, r * .3); g.stroke(); g.restore(); }); }
  function duman(g, x, y, k, b) {                                  // (x, y)'den kıvrılarak yükselen ince duman
    if (k < .02) return; var u = G.u * (b || 1), n = 16, t = S.az ? 1 : S.t; g.lineCap = 'round'; [0, 1].forEach(function (z) { for (var i = 0; i < n; i++) { var P = function (j) { var h = j / n; return [px(x) + (Math.sin(h * 7 - t * 2.6 + z * 2) * 13 * h + (z ? 9 : -5) * h) * u, py(y) - (h * (z ? 70 : 96) + 5) * u]; }, a = P(i), c = P(i + 1); g.globalAlpha = k * .55 * Math.sin(Math.PI * Math.min(1, (i + 1.6) / n)); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(c[0], c[1]); g.strokeStyle = '#DCE4F0'; g.lineWidth = (4 + 9 * i / n) * u; g.stroke(); } }); g.globalAlpha = 1;
  }

  /* ================= 1. adım: güneşli masa, eğik bakış ================= */
  var GOZ = [0, 76, -88], EG = Math.atan2(76, 88), CE = Math.cos(EG), SE = Math.sin(EG), UZ = Math.hypot(76, 88), BY = { R: 11.5, f: 23, h: 1.2, cok: 43 };
  function ekran(x, y, z) { var a = y - GOZ[1], b = z - GOZ[2], k = UZ * G.s / (b * CE - a * SE); return [G.hx + x * k, G.hy - (a * CE + b * SE) * k, k]; }
  function tersi(Y) { var V = (G.hy - Y) / (UZ * G.s), b = -GOZ[2]; return b * (V * CE - SE) / (CE + V * SE) + GOZ[1]; }       // ortadaki düşey çizgide ekrandaki yüksekliğin gerçeği
  function cember(x, y, z, r) { var L = [], n = 44; for (var i = 0; i < n; i++) { var t = i / n * 6.28318; L.push(ekran(x + Math.cos(t) * r, y, z + Math.sin(t) * r)); } return L; }
  function lekeUst() { return Math.max(.42, BY.R * Math.abs(1 - BY.h / BY.f)); }
  function ustten(g) { katman(g, ['ust', BY.h.toFixed(3), tahmin, !!kol].join(), ustCiz); }
  function ustCiz(g) {
    zemin(g); var s = G.s, w = Math.max(3, .55 * s), E = function (p) { return ekran(p[0], p[1], p[2]); }, a = -36 * RAD, c = Math.cos(a), n = Math.sin(a), R = BY.R, h = BY.h, r = lekeUst(), y = R * R / (r * r), q = S.sinir(Math.log(y) / Math.log(90), 0, 1), P;
    // masa üstünde kâğıt
    S.sekil(g, [[-33, -.8, -23], [33, -.8, -23], [33, -.8, 21], [-33, -.8, 21]].map(E), KOYU, INK, w); S.sekil(g, [[-33, 0, -23], [33, 0, -23], [33, 0, 21], [-33, 0, 21]].map(E), SAYFA, INK, w);
    // büyütecin gölgesi: çerçeve ve sap karanlık, camın altı da karanlık, çünkü oranın ışığı lekeye toplanır
    g.lineCap = 'round'; P = [ekran(c * (R + 1), 0, n * (R + 1)), ekran(c * (R + 17), 0, n * (R + 17))]; S.sekil(g, P, null, KOYU, 2.7 * s, true); S.sekil(g, cember(0, 0, 0, R + 1.3), KOYU); S.sekil(g, cember(0, 0, 0, R - .5), GOLGE);
    // leke
    var o = ekran(0, 0, 0), L = cember(0, 0, 0, Math.min(r, R - .5)); if (q > .02) { g.save(); g.translate(o[0], o[1]); g.scale(1, SE); var H = (r + 2.5 + 9 * q) * o[2]; parilti(g, 0, 0, H, .95 * q); g.restore(); } S.sekil(g, L, S.karis(SAYFA, '#FFFFFF', q)); if (q > .4) { g.save(); g.translate(o[0], o[1]); g.scale(1, SE); parilti(g, 0, 0, (r + 1.6) * o[2] * 1.5, q); g.restore(); } if (q > .62) yildiz(g, o[0], o[1], S.sinir((q - .62) / .3, 0, 1) * 5.4 * o[2]);
    if (tahmin) { var f = S.kisa ? ekran(-33.5, 0, -19) : ekran(-31, 0, 19); S.pankart(g, f[0], f[1], G.pan, tahmin, INK, S.dik ? 1 : -1); direk(g, f[0], f[1]); }
    // büyüteç
    P = [ekran(c * (R + 2.4), h, n * (R + 2.4)), ekran(c * (R + 17), h, n * (R + 17))]; S.sekil(g, P, null, INK, 4.3 * s, true); S.sekil(g, P, null, TUT, 2.7 * s, true); L = cember(0, h, 0, R + .4); S.sekil(g, L, 'rgba(205,228,255,.17)'); S.sekil(g, L, null, INK, 2.9 * s); S.sekil(g, L, null, TUT, 1.5 * s);
    g.lineCap = 'round'; [[2.5, 3.5, .8], [3.7, 3.95, .8]].forEach(function (k) { var M = []; for (var i = 0; i <= 10; i++) { var t = -S.ara(k[0], k[1], i / 10) + Math.PI * 1.72; M.push(ekran(Math.cos(t) * R * k[2], h, Math.sin(t) * R * k[2])); } S.sekil(g, M, null, 'rgba(255,255,255,.6)', .85 * s, true); });
    if (kol) { var X = kol.x, m = 11 * Math.max(.8, S.b), t = ekran(0, h, R + 1)[1] - 14 * Math.max(.8, S.b), al = ekran(0, h, -R - 1)[1] + 14 * Math.max(.8, S.b); if (h < BY.cok - 1) S.sekil(g, [[X - m, t], [X, t - m * .9], [X + m, t]], null, TUT, Math.max(4, 5 * S.b), true); if (h > 9) S.sekil(g, [[X - m, al], [X, al + m * .9], [X + m, al]], null, TUT, Math.max(4, 5 * S.b), true); }
  }
  function direk(g, X, Y) {                                        // koyu kâğıtta bayrağın direği açık renk
     g.strokeStyle = YAZI; g.lineCap = 'round'; g.lineWidth = Math.max(3.5, G.pan * .06) + 1.5; g.beginPath(); g.moveTo(X, Y); g.lineTo(X, Y - G.pan); g.stroke(); }

  /* ================= 2. adım: yandan, kâğıt oynar ================= */
  var M1 = mercek(300, 116, 132, 236), KY = 470, kavruk = 0;
  function yandan(g, dt) {
    var u = G.u, m = M1, r = lekeR(m, KY), x, y0 = -34, q = S.sinir(Math.log(m.A * m.A / Math.max(r * r, 9)) / Math.log(300), 0, 1);
    kavruk += ((r < 9 ? 1 : 0) - kavruk) * Math.min(1, dt * (r < 9 ? .9 : 3)); katman(g, ['yan', KY.toFixed(2), !!topuz].join(), function (g) {
      zemin(g); huzme(g, m, KY);
      // kâğıt: biraz yukarıdan görünür, leke üstünde
      S.sekil(g, [[96, KY + 26], [474, KY + 26], [504, KY - 24], [126, KY - 24]].map(function (p) { return [px(p[0]), py(p[1]) + 7 * u]; }), KOYU, INK, 5 * u); S.sekil(g, [[96, KY + 26], [474, KY + 26], [504, KY - 24], [126, KY - 24]].map(function (p) { return [px(p[0]), py(p[1])]; }), SAYFA, INK, 5 * u);
      S.oval(g, px(m.x), py(KY), (m.A + 9) * u, (m.A + 9) * .125 * u, 0, KOYU); S.oval(g, px(m.x), py(KY), (m.A - 2) * u, (m.A - 2) * .125 * u, 0, GOLGE);
      if (q > .02) { g.save(); g.translate(px(m.x), py(KY)); g.scale(1, .22); parilti(g, 0, 0, (r + 30 + 70 * q) * u, q); g.restore(); } S.oval(g, px(m.x), py(KY), Math.max(4, r) * u, Math.max(2.4, r * .125) * u, 0, S.karis(SAYFA, '#FFFFFF', q)); if (q > .5) parilti(g, px(m.x), py(KY), (16 + 26 * q) * u, q);
      var LL = []; for (x = -8; x <= 8; x++) { var X = m.x + x * 22; if (Math.abs(X - m.x) < m.A - 6 || Math.abs(X - m.x) > m.A + 10) LL.push(yol(X, m, y0, KY)); } isinlar(g, LL); [-3, 0, 3].forEach(function (x) { okBasi(g, m.x + x * 22, 24); }); mercekCiz(g, m); if (topuz) { g.lineCap = 'round'; [[15, INK], [7, METAL]].forEach(function (k) { g.strokeStyle = k[1]; g.lineWidth = k[0] * u; cizik(g, [[494, KY + 1], [566, KY + 1]]); g.stroke(); }); topuz.ciz(g); }
    }); duman(g, m.x, KY, kavruk, 1);
  }

  /* ================= 3. adım: balon içinde balon ================= */
  var M2 = mercek(250, 60, 100, 212), BL = { x: 250, y: 392, r: 158, ky: 462, kr: 84, isi: 0, pat: -1, sars: 0 }, YER = 612;
  function siyahUst(x) { var d = (x - BL.x) / BL.kr; return Math.abs(d) < 1 ? BL.ky - BL.kr * 1.06 * Math.sqrt(1 - d * d) : null; }
  function balonYol(g, X, Y, r, k) { var a = r * k, b = r * 1.06 * k; g.beginPath(); g.moveTo(X, Y - b); g.bezierCurveTo(X + a * .58, Y - b, X + a, Y - b * .5, X + a, Y - b * .02); g.bezierCurveTo(X + a, Y + b * .5, X + a * .6, Y + b * .98, X, Y + b * 1.05); g.bezierCurveTo(X - a * .6, Y + b * .98, X - a, Y + b * .5, X - a, Y - b * .02); g.bezierCurveTo(X - a, Y - b * .5, X - a * .58, Y - b, X, Y - b); g.closePath(); }
  function dugum(g, X, Y, w, renk, kr) { S.sekil(g, [[X, Y - w * .3], [X - w * .8, Y + w], [X + w * .8, Y + w]], renk, kr, 4.4 * G.u); }
  function balonlar(g, dt) {
    var u = G.u, m = M2, ust = BL.ky - BL.kr * 1.06, var1 = BL.pat < 0, r = lekeR(m, ust), son = YER, x; m.y = BL.my; if (BL.pat >= 0) BL.pat += dt;
    // ısınma: düşen ışık aynı, leke küçüldükçe aynı yere düşen ışık artar (alanla ters orantılı)
    if (var1) { var y = Math.pow(m.A / Math.max(r, 5), 2); BL.isi = S.sinir(BL.isi + (y / 300 - BL.isi * .5) * dt, 0, 2); if (BL.isi > 1) { BL.pat = 0; var1 = false; S.ses.pat({ guc: .45 }); } }
    katman(g, ['bal', BL.my.toFixed(2), var1 ? '' : Math.min(BL.pat, .8), !!kol].join(), function (g) {
      // yer
      zemin(g); S.kart(g, px(20), py(YER), 460 * u, 16 * u, 7 * u, KOYU, INK, 5 * u); S.oval(g, px(250), py(YER + 2), 74 * u, 5 * u, 0, INK);
      var sz = BL.pat >= 0 && BL.pat < .7 && !S.az ? 1 + .035 * Math.sin(BL.pat * 40) * Math.exp(-BL.pat * 6) : 1, X = px(BL.x), Y = py(BL.y), RR = BL.r * u;
      g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 4.4 * u; g.beginPath(); g.moveTo(X, Y + RR * 1.16); g.quadraticCurveTo(X + 12 * u, Y + RR * 1.24, X, py(YER)); g.stroke();
      // saydam balon: arka yüzü
      balonYol(g, X, Y, RR, sz); g.fillStyle = 'rgba(205,228,255,.17)'; g.fill(); dugum(g, X, Y + RR * 1.13, 12 * u, '#A9BFDC', INK);
      huzme(g, m, var1 ? ust + 10 : son);
      if (var1) { g.save(); balonYol(g, px(BL.x), py(BL.ky), BL.kr * u, 1); g.fillStyle = KARA; g.fill(); g.strokeStyle = '#4B5570'; g.lineWidth = 5 * u; g.stroke(); g.restore(); S.sekil(g, [[px(BL.x) - 5 * u, py(BL.ky + BL.kr * 1.08)], [px(BL.x) + 5 * u, py(BL.ky + BL.kr * 1.08)], [px(BL.x) + 6 * u, Y + RR * 1.12], [px(BL.x) - 6 * u, Y + RR * 1.12]], KARA, '#4B5570', 3.4 * u); g.strokeStyle = 'rgba(190,205,235,.5)'; g.lineWidth = 7 * u; g.beginPath(); g.arc(px(BL.x), py(BL.ky), BL.kr * .74 * u, Math.PI * 1.06, Math.PI * 1.3); g.stroke(); }
      else if (BL.pat < .75 && !S.az) for (x = 0; x < 13; x++) { var a = x * 2.4 + .4, k = 1 - Math.exp(-BL.pat * 5), d = (.4 + .72 * k * (1 + (x % 3) * .16)) * BL.kr, Z = BL.ky + Math.sin(a) * d + BL.pat * BL.pat * 210; g.save(); g.globalAlpha = 1 - S.yumusak((BL.pat - .42) / .33); g.translate(px(BL.x + Math.cos(a) * d), py(Z)); g.rotate(a * 2 + BL.pat * 7); S.sekil(g, [[-13 * u, -5 * u], [9 * u, -9 * u], [14 * u, 4 * u], [-6 * u, 9 * u]], KARA, '#4B5570', 3 * u); g.restore(); }
      // ışınlar: siyahın üstünde biter, siyah yoksa saydamdan geçip yere iner
      var LL = []; for (x = -4; x <= 4; x++) { var D = m.x + x * 22, L = yol(D, m, -40, son), n = L.length - 1, A = L[n - 1], B = L[n]; if (var1) { var o = null; for (var i = 1; i <= 90; i++) { var z = S.ara(A[1], B[1], i / 90), w = S.ara(A[0], B[0], i / 90), t = siyahUst(w); if (t !== null && z >= t && z < BL.ky) { o = [w, z]; break; } } if (o) L[n] = o; } LL.push(L); }
      [-6, 6].forEach(function (x) { LL.push([[m.x + x * 22, -40], [m.x + x * 22, son]]); }); isinlar(g, LL); [-4, -2, 0, 2, 4].forEach(function (x) { okBasi(g, m.x + x * 22, -6); });
      if (var1) { var q = S.sinir(Math.log(m.A * m.A / Math.max(r * r, 25)) / Math.log(300), 0, 1); parilti(g, px(BL.x), py(ust), (16 + 34 * q) * u, .35 + .65 * q); }
      else if (BL.pat < .25) parilti(g, px(BL.x), py(BL.ky), BL.kr * (1.1 + BL.pat * 3) * u, (1 - BL.pat * 4) * .8);
      // saydam balon: ön yüzü
      balonYol(g, X, Y, RR, sz); g.strokeStyle = INK; g.lineWidth = 10 * u; g.stroke(); g.strokeStyle = CAM; g.lineWidth = 4.6 * u; g.stroke(); g.strokeStyle = 'rgba(255,255,255,.72)'; g.lineWidth = 8 * u; g.beginPath(); g.arc(X, Y, RR * .84, Math.PI * 1.03, Math.PI * 1.24); g.stroke(); g.beginPath(); g.arc(X, Y, RR * .84, Math.PI * 1.3, Math.PI * 1.33); g.stroke();
      mercekCiz(g, m, 72); if (kol) tutamak(g, kol.x, kol.y);
    }); if (var1 && BL.isi > .12) { S.oval(g, px(BL.x), py(ust + 5), 15 * u, 6 * u, 0, 'rgba(224,67,63,' + S.sinir(BL.isi * 1.3, 0, .9) + ')'); duman(g, BL.x, ust - 2, S.sinir(BL.isi * 1.6, 0, 1), .8); }
  }

  /* ================= 4. adım: iki mercek yan yana, sağdaki gölgede ================= */
  var MA = mercek(162, 150, 112, 214), MB = mercek(462, 150, 112, -214), perde = 316, YB = 500, ISIN = [];
  [MA, MB].forEach(function (m) { for (var i = -3; i <= 3; i++) ISIN.push([m.x + i * 31, m, i % 2 === 0]); }); ISIN.push([26, MA, 0], [304, MA, 0], [598, MB, 0]);
  function ikisi(g) { katman(g, ['iki', perde.toFixed(1), G.ad, tahmin, !!kol].join(), ikiCiz); }
  function ikiCiz(g) {
    zemin(g); var u = G.u, x, i; S.kart(g, px(10), py(YB), S.w + 60, 16 * u, 7 * u, SAYFA, INK, 5 * u);
    g.save(); g.beginPath(); g.rect(px(-40), py(-60), (perde + 40) * u, 640 * u); g.clip(); huzme(g, MA, YB); g.restore();
    if (perde > 352) { g.save(); var k = S.sinir((perde - (MB.x - MB.A)) / (2 * MB.A), 0, 1), a = MB.x - MB.A, b = Math.min(perde, MB.x + MB.A); if (k > 0) { var f = MB.f, h = g.createLinearGradient(0, py(MB.y), 0, py(YB)); for (i = 0; i <= 10; i++) { var y = i / 10 * (YB - MB.y); h.addColorStop(i / 10, 'rgba(255,226,122,' + (.1 / (1 - y / f)).toFixed(3) + ')'); } var z = 1 - (YB - MB.y) / f; S.sekil(g, [[px(a), py(MB.y)], [px(b), py(MB.y)], [px(MB.x + (b - MB.x) * z), py(YB)], [px(MB.x + (a - MB.x) * z), py(YB)]], h); } g.restore(); }
    var AC = ISIN.filter(function (o) { return o[0] < perde - 5; }); isinlar(g, AC.map(function (o) { return yol(o[0], o[1], -36, YB); })); AC.forEach(function (o) { if (o[2]) okBasi(g, o[0], 40); });
    parilti(g, px(MA.x), py(MA.y + MA.f), 40 * u, .95); if (G.ad) { S.daire(g, px(MA.x), py(MA.y + MA.f), 7 * u, OZ, INK, 3.4 * u); var bo = Math.max(14, 21 * u), X = px(MA.x) + 24 * u, Y = py(MA.y + MA.f); g.font = '400 ' + bo + 'px Lexend, "Segoe UI", sans-serif'; var w = g.measureText('odak noktası').width; S.kart(g, X, Y - bo * .85, w + bo * 1.2, bo * 1.7, bo * .85, INK); S.yaz(g, 'odak noktası', X + bo * .6, Y + bo * .04, bo, 'left', YAZI); }
    mercekCiz(g, MA); mercekCiz(g, MB);
    // perde: açıldıkça katlanır
    var son = 618, n = 11, e = (son - perde) / n, der = Math.min(24, 7 + 150 / Math.max(6, e)); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 9 * u; cizik(g, [[312, -34], [632, -34]]); g.stroke(); if (son - perde > 3) { var A = [], C = []; for (i = 0; i <= n; i++) { A.push([px(perde + e * i), py(-30)]); C.push([px(perde + e * i), py(-30 + (i % 2 ? der + 6 : der * .5))]); } S.sekil(g, A.concat(C.reverse()), '#B9486A', INK, 4.6 * u); for (i = 1; i < n; i += 2) { g.strokeStyle = INK; g.lineWidth = 3 * u; cizik(g, [[perde + e * i, -30], [perde + e * i, -30 + der]]); g.stroke(); } }
    if (kol) tutamak(g, kol.x, kol.y, true);
    if (tahmin) { var fx = px(G.fx), fy = py(YB) - 2; S.pankart(g, fx, fy, G.pan, tahmin, INK, -1); direk(g, fx, fy); }
  }

  /* ================= 5. adım: ormanda su dolu şişe ================= */
  var ormanT = null, ormanA = '';
  function cam(g, x, y, b, r) { S.kart(g, x - b * .05, y - b * .16, b * .1, b * .18, 1, '#5E4637', INK, Math.max(2.4, b * .02)); [[.3, .12, .52], [.24, .36, .74], [.17, .6, 1]].forEach(function (k) { S.sekil(g, [[x - b * k[0], y - b * k[1]], [x + b * k[0], y - b * k[1]], [x, y - b * k[2]]], r, INK, Math.max(2.4, b * .02)); }); }
  function orman(g) {
    var pk = g.getTransform ? g.getTransform().a : 1, an = [S.w, S.h, pk].join(); if (an !== ormanA) { ormanA = an; ormanT = document.createElement('canvas'); ormanT.width = Math.round(S.w * pk); ormanT.height = Math.round(S.h * pk); var c = ormanT.getContext('2d'); c.scale(pk, pk); ormanCiz(c); } g.drawImage(ormanT, 0, 0, S.w, S.h);
    if (!S.az) { var t = S.t * .8 % 3.4, a = t < .7 ? Math.sin(t / .7 * Math.PI) : 0; if (a > 0) { g.save(); g.translate(G.sx, G.sy); g.rotate(-.05); var p = [-.52 * G.sb, -.13 * G.sb], r = .05 * G.sb * a; g.fillStyle = BEYAZ; g.beginPath(); g.moveTo(p[0], p[1] - r); g.quadraticCurveTo(p[0], p[1], p[0] + r, p[1]); g.quadraticCurveTo(p[0], p[1], p[0], p[1] + r); g.quadraticCurveTo(p[0], p[1], p[0] - r, p[1]); g.quadraticCurveTo(p[0], p[1], p[0], p[1] - r); g.fill(); g.restore(); } }
  }
  function ormanCiz(g) {
    var w = S.w, h = S.h, D = S.dik, y = D ? S.ust + (h - S.ust - S.altta) * .42 : h * .56, r = S.rasgele(23), i, b = D ? h * .26 : h * .42; g.fillStyle = '#2C6295'; g.fillRect(0, 0, w, y + 40); S.gunes(g, D ? w * .82 : w * .86, D ? S.ust + 6 : h * .2, Math.max(24, h * .055));
    g.fillStyle = '#3F6B52'; g.beginPath(); g.moveTo(0, y + 30); for (i = 0; i <= 20; i++) g.lineTo(w * i / 20, y - h * .045 - Math.sin(i * .9 + 1) * h * .016); g.lineTo(w, y + 30); g.closePath(); g.fill();
    (D ? [[.06, .74], [.9, .82], [.72, .6], [.3, .56]] : [[.435, .7], [.5, .92], [.615, .62], [.93, .86], [.985, 1.04], [.83, .58]]).forEach(function (k) { cam(g, w * k[0], y + h * .02 * k[1], b * k[1], '#2E7256'); });
    g.fillStyle = '#C6AE68'; g.strokeStyle = INK; g.lineWidth = Math.max(3, 4.5 * S.b); g.beginPath(); g.moveTo(-9, h + 9); for (i = 0; i <= 24; i++) g.lineTo(-9 + (w + 18) * i / 24, y + Math.sin(i * .55) * h * .012 + h * .012); g.lineTo(w + 9, h + 9); g.closePath(); g.fill(); g.stroke();
    // kuru ot ve yaprak
    var ot = function (x, z, k) { g.strokeStyle = '#8C7436'; g.lineWidth = Math.max(2.4, 4 * k * S.b); g.lineCap = 'round'; [-.5, -.1, .3, .6].forEach(function (a, j) { g.beginPath(); g.moveTo(x + a * 14 * k, z); g.quadraticCurveTo(x + a * 18 * k, z - 16 * k, x + a * 40 * k, z - (24 + (j % 2) * 12) * k); g.stroke(); }); };
    for (i = 0; i < (D ? 15 : 30); i++) { var x = r() * w, z = S.ara(y + h * .05, h - 8, r()); if (z > h - S.altta - 6 && x < (D ? w * .8 : w * .5)) continue; ot(x, z, (.55 + .9 * (z - y) / (h - y)) * Math.max(.8, S.b)); }
    for (i = 0; i < (D ? 12 : 22); i++) { x = r() * w; z = S.ara(y + h * .06, h - 6, r()); if (z > h - S.altta - 12 && x < (D ? w : w * .5)) z = y + h * .07 + (h - S.altta - y - h * .1) * r(); g.save(); g.translate(x, z); g.rotate(r() * 3); var q = (7 + 10 * (z - y) / (h - y)) * Math.max(.8, S.b); S.oval(g, 0, 0, q, q * .5, 0, ['#A8553A', '#8E6B2F', '#B98A3C'][i % 3], INK, 2.2); g.restore(); }
    // şişe: yan yatmış, içi su dolu
    var B = G.sb; g.save(); g.translate(G.sx, G.sy); S.oval(g, 0, B * .2, B * .72, B * .05, 0, 'rgba(60,48,20,.35)'); g.rotate(-.05); var yolu = function () { g.beginPath(); g.moveTo(-.62 * B, -.19 * B); g.quadraticCurveTo(-.7 * B, -.19 * B, -.7 * B, -.11 * B); g.lineTo(-.7 * B, .11 * B); g.quadraticCurveTo(-.7 * B, .19 * B, -.62 * B, .19 * B); g.lineTo(.2 * B, .19 * B); g.bezierCurveTo(.36 * B, .19 * B, .38 * B, .075 * B, .5 * B, .075 * B); g.lineTo(.6 * B, .075 * B); g.lineTo(.6 * B, -.075 * B); g.lineTo(.5 * B, -.075 * B); g.bezierCurveTo(.38 * B, -.075 * B, .36 * B, -.19 * B, .2 * B, -.19 * B); g.closePath(); };
    yolu(); g.fillStyle = 'rgba(214,238,255,.55)'; g.fill(); g.save(); g.clip(); g.rotate(.05); g.fillStyle = 'rgba(82,168,214,.82)'; g.fillRect(-B, -.145 * B, 2 * B, B); g.fillStyle = '#C9EDFB'; g.fillRect(-B, -.152 * B, 2 * B, Math.max(3, .014 * B)); g.restore(); yolu(); g.strokeStyle = INK; g.lineWidth = Math.max(5, .034 * B); g.lineJoin = 'round'; g.stroke(); g.strokeStyle = '#EAF6FF'; g.lineWidth = Math.max(2.2, .014 * B); g.stroke();
    S.kart(g, .58 * B, -.1 * B, .1 * B, .2 * B, .02 * B, '#3E8FC4', INK, Math.max(3, .018 * B)); g.lineCap = 'round'; g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = Math.max(4, .024 * B); g.beginPath(); g.moveTo(-.58 * B, -.085 * B); g.lineTo(-.2 * B, -.085 * B); g.moveTo(-.1 * B, -.085 * B); g.lineTo(-.06 * B, -.085 * B); g.stroke(); g.restore(); ot(G.sx - .62 * B, G.sy + .27 * B, 1.7 * Math.max(.8, S.b)); ot(G.sx + .34 * B, G.sy + .28 * B, 1.8 * Math.max(.8, S.b));
  }

  var SAHNE = { ustten: ustten, yandan: yandan, balonlar: balonlar, ikisi: ikisi, orman: orman };
  function ciz(g, dt) { if (G.bak) G.bak(dt); SAHNE[sahne](g, dt); }

  /* ---- yerleşim ---- */
  function yerles() {
    var x0, y0, x1, y1; if (S.dik) { x0 = 12; x1 = S.w - 12; y0 = S.ust + 4; y1 = S.h - S.altta - 6; } else if (S.kisa) { x0 = S.w * .43; x1 = S.w - 14; y0 = 46; y1 = S.h - 12; } else { x0 = S.w * .425; x1 = S.w - 40; y0 = 58; y1 = S.h - 24; }
    var ort = function (w, h, ox, oy) { G.u = Math.min((x1 - x0) / w, (y1 - y0) / h); G.x = (x0 + x1) / 2 - (w / 2 + ox) * G.u; G.y = (y0 + y1) / 2 - (h / 2 + oy) * G.u; if (S.dik) G.y = Math.min(G.y, y0 + 30 - oy * G.u); };
    if (sahne === 'ustten') { G.s = Math.min((x1 - x0) / 88, (y1 - y0) / 77); G.hx = (x0 + x1) / 2; G.hy = (y0 + y1) / 2 + 17.5 * G.s; if (S.dik) G.hy = Math.min(G.hy, y0 + 30 + 56 * G.s); if (S.dik && !tahmin) { G.s = Math.min((x1 - x0) / 82, (y1 - y0) / 36); G.hy = Math.min((y0 + y1) / 2 - 2.8 * G.s, y0 + 44 + 14 * G.s); } G.pan = S.sinir(15.5 * G.s, 52, 128); }
    else if (sahne === 'yandan') ort(520, 560, 88, -38);
    else if (sahne === 'balonlar') ort(480, 672, 10, -42);
    else if (sahne === 'ikisi') { ort(624, 580, 2, -56); G.pan = S.sinir(104 * G.u, 50, 124); G.fx = S.dik ? 604 : 16; }
    else { G.sb = S.dik ? S.w * .62 : Math.min(S.w * .295, S.h * .6); G.sx = S.dik ? S.w * .53 : S.w * .728; G.sy = S.dik ? S.ust + (S.h - S.ust - S.altta) * .74 : S.h * .79; }
    if (topuz) topuz.duzelt(); if (kol) kol.duzelt();
  }
  function sifirla(s) { S.yaziRengi(YAZI, s === 'orman' ? INK : YAZI); sahne = s; tahmin = null; topuz = null; kol = null; G.bak = null; G.ad = false; kavruk = 0; }

  var adimlar = [
    /* 1. Tahmin et, sonra kaldır */
    { iki: 3, gir: function () {
        sifirla('ustten'); BY.h = 1.2; yerles(); var self = this, bitti = false, enKucuk = 99; S.de('Büyüteci kâğıttan yavaşça kaldır. Işık lekesine ne olur?', 'Güneş tam tepede.');
        S.secenek(['Hep küçülür', 'Hep büyür', 'Küçülür, sonra büyür'], sec);
        function sec(i) {
          tahmin = ['hep küçülür', 'hep büyür', 'küçülür, büyür'][i]; S.dugmeSayisi(1); S.de('Büyüteci kaldır, lekeyi izle.', 'Yavaş yavaş yukarı çek.');
          kol = S.tut({ ad: 'Büyüteç', cap: 100, cek: function (X, Y) { koy(tersi(Y)); }, tus: function (dx, dy) { koy(BY.h - dy * 2 + dx * 2); } }); kol.koy = koy;
          kol.duzelt = function () { var p = ekran(0, BY.h, 0), d = Math.max(96, 2 * BY.R * p[2]); kol.el.style.width = kol.el.style.height = d + 'px'; kol.el.style.margin = -d / 2 + 'px 0 0 ' + -d / 2 + 'px'; kol.yer(p[0], p[1]); }; kol.duzelt();
          function koy(h) { BY.h = S.sinir(h, 1.2, BY.cok); enKucuk = Math.min(enKucuk, lekeUst()); kol.duzelt(); if (enKucuk < 1.6 && BY.h > BY.f && lekeUst() > .5 * BY.R && !bitti) { bitti = true; S.sonra(450, function () { S.de(i === 2 ? 'Bildin: Önce küçülüp parladı, sonra yine büyüdü.' : 'Önce küçülüp parladı, sonra yine büyüdü.', 'Büyüteçle Güneş’e asla bakma, gözünü yakar.'); S.devam(); }); } }
          self.ileri = function () { if (!bitti) { if (BY.h < BY.f - 2 || enKucuk < 1.6) S.yuru(BY.h, BY.cok - 1, 3600, koy); else S.yuru(BY.h, BY.f, 1400, koy); } return true; };
        }
        this.ileri = function () { sec(2); };
      } },
    /* 2. Işınları izle: kâğıdı buluştukları yere götür */
    { gir: function () {
        sifirla('yandan'); KY = 470; var bitti = false, sure = 0, AL = 494, US = 196;
        topuz = S.topuz({ ad: 'Kâğıt', k: (AL - KY) / (AL - US), ink: INK, ray: RAY, yer: function () { return [px(566), py(AL), px(566), py(US)]; }, deg: function (k) { KY = AL - k * (AL - US); } }); yerles(); S.de('Kâğıdı, ışınların buluştuğu yere götür.', 'Şimdi aynı büyütece yandan bakıyoruz.');
        G.bak = function (dt) { sure = lekeR(M1, KY) < 9 ? sure + dt : 0; if (sure > .8 && !bitti) { bitti = true; S.de('Bütün ışınlar tek noktada buluştu.', 'Leke orada en küçük, en parlak, en sıcak.'); S.devam(); } };
        this.ileri = function () { if (!bitti) S.yuru(topuz.k, (AL - (M1.y + M1.f)) / (AL - US), 1700, topuz.koy); return true; };
      } },
    /* 3. Görev: yalnız siyah balonu patlat */
    { gir: function () {
        sifirla('balonlar'); BL.my = 22; BL.isi = 0; BL.pat = -1; M2.y = BL.my; yerles(); var bitti = false, sure = 0, ipucu = false, hedef = BL.ky - BL.kr * 1.06 - M2.f; S.de('Dıştakine zarar vermeden içteki siyah balonu patlat.', 'Büyüteci yaklaştır, uzaklaştır.');
        kol = S.tut({ ad: 'Büyüteç', cap: 92, cek: function (X, Y) { koy((Y - G.y) / G.u); }, tus: function (dx, dy) { koy(BL.my + (dy || -dx) * 8); } }); function koy(y) { BL.my = S.sinir(y, 6, 196); M2.y = BL.my; kol.duzelt(); } kol.koy = koy; kol.duzelt = function () { kol.yer(px(M2.x + M2.A + 72), py(BL.my)); }; kol.duzelt();
        G.bak = function (dt) { if (bitti) return; sure += dt; if (!ipucu && sure > 9 && BL.pat < 0) { ipucu = true; S.de('Dıştakine zarar vermeden içteki siyah balonu patlat.', 'Işınlar siyahın tam üstünde buluşsun.'); } if (BL.pat > .8) { bitti = true; S.de('Işık saydam balondan geçti, siyahta toplandı.', 'Siyah, ışığı soğurup ısındı.'); S.devam(); } };
        this.ileri = function () { if (!bitti && BL.pat < 0) S.yuru(BL.my, hedef, 1500, koy); return true; };
      } },
    /* 4. Adını koy: odak noktası, iki tür mercek */
    { gir: function () {
        sifirla('ikisi'); perde = 316; yerles(); var self = this, bitti = false, sure = 0; S.de('Sağdaki merceğin ortası ince, kenarı kalın. Işığı ne yapar?'); S.secenek(['Toplar', 'Dağıtır'], sec);
        function sec(i) {
          S.dugmeSayisi(1); tahmin = ['toplar', 'dağıtır'][i]; S.de('Perdeyi çek, ışığı aç.');
          kol = S.tut({ ad: 'Perde', cap: 92, cek: function (X, Y) { koy((X - G.x) / G.u); }, tus: function (dx, dy) { koy(perde + (dx || -dy) * 24); } }); function koy(x) { perde = S.sinir(x, 316, 606); kol.duzelt(); } kol.koy = koy; kol.duzelt = function () { kol.yer(px(perde), py(-22)); }; kol.duzelt();
          G.bak = function (dt) { sure = perde > 566 ? sure + dt : 0; if (sure > .7 && !bitti) { bitti = true; G.ad = true; S.de((i ? 'Bildin: ' : '') + 'Kenarı ince mercek toplar, kenarı kalın mercek dağıtır.', 'Işığın toplandığı yere odak noktası denir.'); S.devam(); } };
          self.ileri = function () { if (!bitti) S.yuru(perde, 606, 2000, koy); return true; };
        }
        this.ileri = function () { sec(1); };
      } },
    /* 5. Son soru */
    { son: true, gir: function () { sifirla('orman'); yerles(); S.de('Ormana atılan su dolu bir şişe neden yangın çıkarabilir?', 'Yanındakiyle konuş. Şişe neye benziyor?'); S.bitir({ devam: [{ ad: 'Mercek laboratuvarı', baslik: 'PhET: Geometrik Optik, Başlangıç', phet: 'https://phet.colorado.edu/sims/html/geometric-optics-basics/latest/geometric-optics-basics_tr.html?screens=1' }] }); } }
  ];
  S.ses.dugme();                                                   // balon patlar
  S.kur({ sutun: true, kagit: KAGIT, yazi: YAZI, altyazi: YAZI, odak: YAZI, yerles: yerles, ciz: ciz, adimlar: adimlar });
  window.__D = { G: G, BY: BY, BL: BL, M1: M1, M2: M2, MA: MA, MB: MB, yol: yol, lekeR: lekeR, lekeUst: lekeUst, ekran: ekran, px: px, py: py, topuz: function () { return topuz; }, kol: function () { return kol; }, KY: function () { return KY; }, perde: function () { return perde; } };
})();

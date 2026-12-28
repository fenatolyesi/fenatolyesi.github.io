// başlık: Aynı süratle giden iki bisikletli neden ayrı yerlere varır?
// araç
(function () {
  'use strict';
  var KAGIT = '#BCE3D0', INK = '#12382C', TUT = '#FF7033', KOYU = '#A9D8C1', AGAC = '#83C2A5', GOL = '#A3D2E8', MAVI = '#2F6FB5', KIZIL = '#B93B57', ACIK = '#E9F6EF', ASFALT = '#AEB9C4', KREM = '#F4ECD2', TEN = '#E9B48C';
  var G = {}, sahne = 'kir', B = [], kol = null, zil = null, tahmin = '', noktalar = [], cember = 0, cemberH = 0, ev = null, zilCal = 9, fi = 0, donuyor = false, hayalet = [], KOL_R = 24;

  /* ---- Hareket: konum = yön x sürat x zaman; zil 2 saniye sonra çalar. Okun boyu süratle orantılıdır. Uzunluklar R biriminde ---- */
  var SURE = 2, BIR = .5, OK0 = .3, OKB = .42, ENAZ = .5, ENCOK = 1.65;   // sürat 1: saniyede yarım R, .42 R boyunda ok
  function yeni(renk, tisort) { return { renk: renk, ust: tisort, x: 0, y: 0, a: 0, s: 1, yon: 1, don: 0, iz: [], dx: 0, ibre: 0, son: 0 }; }
  var kos = null;                                                  // { t, is }
  function yolaCik(is) { B.forEach(function (c) { c.iz = []; c.x0 = c.x; c.y0 = c.y; c.son = c.s; }); zilCal = 9; kos = { t: 0, is: is }; }
  function hareket(dt) {
    zilCal += dt; if (!kos) return; var d = Math.min(dt, SURE - kos.t), once = Math.floor(kos.t / .25 + 1e-6); kos.t += d;
    B.forEach(function (c) { var u = c.s * BIR * d; c.x += Math.cos(c.a) * u; c.y += Math.sin(c.a) * u; c.don += u; if (Math.abs(Math.cos(c.a)) > .08) c.yon = Math.cos(c.a) < 0 ? -1 : 1; for (var k = once + 1; k <= Math.floor(kos.t / .25 + 1e-6); k++) c.iz.push([c.x0 + Math.cos(c.a) * c.s * BIR * k * .25, c.y0 + Math.sin(c.a) * c.s * BIR * k * .25]); });
    if (kos.t >= SURE - 1e-6) { var f = kos.is; kos = null; zilCal = 0; if (zil) S.ses.cinla({ guc: .8 }); if (f) S.sonra(450, f); }
  }
  function px(x) { return G.mx + x * G.R; } function py(y) { return G.my + y * G.R; }

  /* ---- bisikletli: b = boydan boya eni; (x, y) figürün ortası ---- */
  function uzuv(g, L, k, renk, w) { [[k + w * 1.7, INK], [k, renk]].forEach(function (c) { g.strokeStyle = c[1]; g.lineWidth = c[0]; g.lineCap = g.lineJoin = 'round'; g.beginPath(); L.forEach(function (p, i) { g[i ? 'lineTo' : 'moveTo'](p[0], p[1]); }); g.stroke(); }); }
  function diz(a, c, u, v) { var dx = c[0] - a[0], dy = c[1] - a[1], d = Math.min(u + v - .001, Math.hypot(dx, dy)), k = (u * u - v * v + d * d) / (2 * d), h = Math.sqrt(Math.max(0, u * u - k * k)), ex = dx / d, ey = dy / d; return [a[0] + ex * k + ey * h, a[1] + ey * k - ex * h]; }
  function bisikletli(g, x, y, b, c) {
    var w = Math.max(1.9, b * .035), r = .225, m = c.don * G.R / (r * b), pe = m * .55; g.save(); g.translate(x, y + b * .56); g.scale(b * (c.yon < 0 ? -1 : 1), b); w /= b; var ince = Math.max(1.4, b * .022) / b;
    var arka = [-.3, -r], on = [.32, -r], gob = [-.03, -r * .98], sele = [-.13, -.56], gid = [.22, -.6], kalca = [-.13, -.66], omuz = [.08, -.97], ayak = function (q) { return [gob[0] + Math.cos(q) * .085, gob[1] + Math.sin(q) * .085]; };
    [arka, on].forEach(function (t) { S.daire(g, t[0], t[1], r, 'rgba(233,246,239,.75)', INK, w * 1.25); g.strokeStyle = INK; g.lineWidth = ince; g.beginPath(); for (var i = 0; i < 4; i++) { var q = m + i * Math.PI / 4; g.moveTo(t[0] - Math.cos(q) * r, t[1] - Math.sin(q) * r); g.lineTo(t[0] + Math.cos(q) * r, t[1] + Math.sin(q) * r); } g.stroke(); });
    var f2 = ayak(pe + Math.PI), d2 = diz(kalca, f2, .285, .29); uzuv(g, [kalca, d2, f2], .062, '#3A4258', w);                             // arkadaki bacak
    uzuv(g, [arka, gob, sele, arka], .03, c.renk, w); uzuv(g, [gob, [.19, -.5], sele], .03, c.renk, w); uzuv(g, [on, gid], .03, c.renk, w); uzuv(g, [[.17, -.635], [.27, -.62]], .025, INK, w * .5); uzuv(g, [[-.2, -.58], [-.07, -.58]], .035, INK, w * .5);
    uzuv(g, [kalca, omuz], .15, c.ust, w); var f1 = ayak(pe), d1 = diz(kalca, f1, .285, .29); uzuv(g, [kalca, d1, f1], .068, '#4B546E', w); uzuv(g, [[f1[0] - .02, f1[1] + .012], [f1[0] + .045, f1[1] + .012]], .034, INK, w * .4); S.daire(g, gob[0], gob[1], .035, INK);
    uzuv(g, [[omuz[0] - .01, omuz[1] + .04], [.14, -.77], [.24, -.635]], .055, TEN, w);
    S.daire(g, .155, -1.125, .13, TEN, INK, w); g.beginPath(); g.arc(.145, -1.17, .138, Math.PI * .96, Math.PI * 2.02); g.closePath(); g.fillStyle = c.renk; g.fill(); g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = 'round'; g.stroke(); S.daire(g, .215, -1.115, .019, INK); g.beginPath(); g.arc(.19, -1.092, .042, .45, 1.95); g.lineWidth = w * .75; g.stroke();
    g.restore();
  }
  function iz(g, c) { c.iz.forEach(function (p, i) { if (i < c.iz.length - 1 || kos === null) S.daire(g, px(p[0]), py(p[1]), G.R * .022, c.renk, INK, Math.max(1.6, G.R * .008)); }); }
  function okCiz(g, c, x, y, r0, solgun) { var a = r0 * G.R, u = a + c.s * OKB * G.R; g.globalAlpha = solgun || 1; S.ok(g, x + Math.cos(c.a) * a, y + Math.sin(c.a) * a, x + Math.cos(c.a) * u, y + Math.sin(c.a) * u, c.renk, Math.max(5.5, G.R * .036)); g.globalAlpha = 1; }

  /* ---- sürat kadranı ve zil ---- */
  function kadran(g, x, y, r, s, renk, son) {
    var w = Math.max(2.6, r * .07), a = Math.PI * (1 + S.sinir(s / 2, 0, 1)); g.beginPath(); g.arc(x, y, r, Math.PI, 0); g.closePath(); g.fillStyle = ACIK; g.fill(); g.strokeStyle = renk; g.lineWidth = r * .22; g.lineCap = 'butt';
    [[2, .17], [son, .5], [s, 1]].forEach(function (k) { if (k[0] < .02) return; g.globalAlpha = k[1]; g.beginPath(); g.arc(x, y, r * .72, Math.PI, Math.PI * (1 + S.sinir(k[0] / 2, 0, 1))); g.stroke(); }); g.globalAlpha = 1;   // koyu: şimdiki, orta: son yolculuktaki
    g.strokeStyle = INK; g.lineWidth = w * .6; g.beginPath(); for (var i = 1; i < 8; i++) { var q = Math.PI * (1 + i / 8), u = i % 2 ? .88 : .8; g.moveTo(x + Math.cos(q) * r * .97, y + Math.sin(q) * r * .97); g.lineTo(x + Math.cos(q) * r * u, y + Math.sin(q) * r * u); } g.stroke();
    g.beginPath(); g.arc(x, y, r, Math.PI, 0); g.closePath(); g.lineWidth = w; g.lineJoin = 'round'; g.stroke(); g.lineCap = 'round'; g.lineWidth = w * 1.3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * r * .78, y + Math.sin(a) * r * .78); g.stroke(); S.daire(g, x, y, r * .11, INK);
    S.yaz(g, 'sürat', x, y + Math.max(15, r * .36), Math.max(16, r * .36), 'center', INK);
  }
  function zilCiz(g, x, y, r) {                                   // çevresindeki halka süreyi doldurur, süre bitince zil sallanır
    var k = kos ? kos.t / SURE : zilCal < 1.4 ? 1 : 0, s = zilCal < 1.1 && !S.az ? Math.sin(zilCal * 42) * .32 * (1.1 - zilCal) : 0, w = Math.max(2.6, r * .1);
    S.daire(g, x, y, r, ACIK, INK, w); if (k > 0) { g.beginPath(); g.arc(x, y, r * .84, -Math.PI / 2, -Math.PI / 2 + k * 6.2832); g.strokeStyle = '#E8B93C'; g.lineWidth = r * .2; g.lineCap = 'butt'; g.stroke(); }
    g.save(); g.translate(x, y - r * .34); g.rotate(s); g.beginPath(); g.moveTo(-r * .38, r * .52); g.quadraticCurveTo(-r * .27, r * .36, -r * .27, r * .12); g.quadraticCurveTo(-r * .25, -r * .16, 0, -r * .16); g.quadraticCurveTo(r * .25, -r * .16, r * .27, r * .12); g.quadraticCurveTo(r * .27, r * .36, r * .38, r * .52); g.closePath(); g.fillStyle = '#E8B93C'; g.fill(); g.strokeStyle = INK; g.lineWidth = w * .75; g.lineJoin = 'round'; g.stroke(); S.daire(g, 0, r * .62, r * .1, INK); g.restore();
  }

  /* ---- kır: ağaçlar, gölet, ev ---- */
  function agac(g, x, y, r) { var w = Math.max(2.4, r * .07), i, a; for (i = 0; i < 7; i++) { a = i * .8976; S.daire(g, x + Math.cos(a) * r * .62, y + Math.sin(a) * r * .62, r * .42, AGAC, INK, w); } S.daire(g, x, y, r * .74, AGAC); g.strokeStyle = INK; g.lineWidth = w * .7; g.lineCap = 'round'; [[-.25, -.2], [.28, .02], [-.08, .34]].forEach(function (k) { g.beginPath(); g.arc(x + k[0] * r, y + k[1] * r, r * .16, 3.5, 5.6); g.stroke(); }); }
  function evCiz(g, x, y, b, isik) {
    var w = Math.max(2.6, b * .045); S.sekil(g, [[x - b * .4, y + b * .45], [x - b * .4, y - b * .1], [x + b * .4, y - b * .1], [x + b * .4, y + b * .45]], KREM, INK, w); S.sekil(g, [[x - b * .56, y - b * .06], [x, y - b * .55], [x + b * .56, y - b * .06]], '#8A4E6E', INK, w); S.kart(g, x - b * .13, y + b * .1, b * .26, b * .35, b * .03, '#8A6B55', INK, w * .8);
    [-.27, .27].forEach(function (k) { S.kart(g, x + k * b - b * .075, y + b * .02, b * .15, b * .16, 2, isik ? '#FFD85C' : '#A9C9D8', INK, w * .65); });
  }
  function kir(g) {
    g.fillStyle = KAGIT; g.fillRect(0, 0, S.w, S.h); G.lekeler.forEach(function (k) { S.oval(g, k[0], k[1], k[2], k[2] * .5, 0, KOYU); });
    if (G.gol) { S.oval(g, G.gol[0], G.gol[1], G.gol[2], G.gol[2] * .58, -.12, GOL, INK, Math.max(2.4, G.R * .013)); g.strokeStyle = ACIK; g.lineWidth = Math.max(2, G.R * .012); g.lineCap = 'round'; [[-.4, -.12, .3], [.12, .16, .34]].forEach(function (k) { g.beginPath(); g.moveTo(G.gol[0] + k[0] * G.gol[2], G.gol[1] + k[1] * G.gol[2]); g.lineTo(G.gol[0] + (k[0] + k[2]) * G.gol[2], G.gol[1] + (k[1] - .03) * G.gol[2]); g.stroke(); }); }
    g.strokeStyle = AGAC; g.lineWidth = Math.max(2.4, 3 * S.b); g.lineCap = 'round'; G.otlar.forEach(function (k) { g.beginPath(); [-1, 0, 1].forEach(function (i) { g.moveTo(k[0] + i * k[2] * .3, k[1]); g.lineTo(k[0] + i * k[2] * .75, k[1] - k[2] * (i ? .7 : 1)); }); g.stroke(); });
    G.agaclar.forEach(function (k) { agac(g, k[0], k[1], k[2]); });
  }
  function tutac(g) {                                             // okun ucundaki turuncu düğme
    if (!kol || !kol.acik) return; var c = B[0], r = KOL_R * S.sinir(S.b, .85, 1.3), x = kol.x, y = kol.y; S.daire(g, x, y, r, TUT); g.save(); g.translate(x, y); g.rotate(c.a); g.strokeStyle = INK; g.lineWidth = Math.max(3.2, 3.8 * S.b); g.lineCap = g.lineJoin = 'round'; g.beginPath();
    if (G.boyda) { [0, 1, 2, 3].forEach(function (i) { var q = i * Math.PI / 2, C = Math.cos(q), D = Math.sin(q); [[0, 0], [.6, 0], null, [.4, -.2], [.62, 0], [.4, .2]].forEach(function (p, j, L) { if (p) g[j && L[j - 1] ? 'lineTo' : 'moveTo']((p[0] * C - p[1] * D) * r, (p[0] * D + p[1] * C) * r); }); }); }
    else { var m = -.5 * r, q = .74 * r, n = .82; g.arc(m, 0, q, -n, n); [-1, 1].forEach(function (s) { var X = m + Math.cos(n) * q, Y = s * Math.sin(n) * q, T = n * s + s * Math.PI / 2; [-1, 1].forEach(function (e) { g.moveTo(X, Y); g.lineTo(X - Math.cos(T + e * .75) * r * .3, Y - Math.sin(T + e * .75) * r * .3); }); }); }
    g.stroke(); g.restore();
  }
  function kirSahne(g, dt) {
    hareket(dt); if (G.bak) G.bak(dt); kir(g); var R = G.R, w = Math.max(2.4, R * .012);
    cember += (cemberH - cember) * Math.min(1, dt * 2.2); if (cember > .01) { g.setLineDash([R * .03, R * .06]); g.strokeStyle = MAVI; g.lineWidth = Math.max(3.4, R * .02); g.lineCap = 'round'; g.beginPath(); g.arc(G.mx, G.my, R, -Math.PI / 2, -Math.PI / 2 + cember * 6.2832); g.stroke(); g.setLineDash([]); }
    S.daire(g, G.mx, G.my, R * .13, '#CFE9DB', INK, w); S.daire(g, G.mx, G.my, R * .035, INK);
    if (tahmin) S.pankart(g, G.mx + G.pan[0] * R, G.my + G.pan[1] * R, G.pan[2], tahmin, INK, -1);
    if (ev) evCiz(g, px(ev[0]), py(ev[1]) - R * .02, R * .62, G.evde);
    noktalar.forEach(function (n) { S.daire(g, px(Math.cos(n)), py(Math.sin(n)), R * .045, MAVI, INK, w * 1.2); });
    B.forEach(function (c) { iz(g, c); }); if (kos || (kol && kol.acik)) B.forEach(function (c) { okCiz(g, c, px(c.x), py(c.y), OK0); });
    B.slice().sort(function (p, q) { return p.y - q.y; }).forEach(function (c) { bisikletli(g, px(c.x) + c.dx * R, py(c.y), G.b, c); }); tutac(g);
    if (zil) zilCiz(g, G.zx, G.zy, G.zr); B.forEach(function (c, i) { c.ibre += ((kos || (kol && kol.acik) ? c.s : 0) - c.ibre) * Math.min(1, dt * 11); kadran(g, G.kx[i], G.ky, G.kr, c.ibre, c.renk, c.son); });
  }

  /* ---- 4. adım: pist ---- */
  function pistSahne(g, dt) {
    var R = G.R, r = R * .92, e = R * .3, w = Math.max(2.6, R * .013), c = B[0], C8 = Math.PI / 4, f0 = fi; if (donuyor) { fi += dt * (S.az ? .8 : 1.15); c.don += dt * .5; } if (G.bak) G.bak(dt); kir(g);
    g.beginPath(); g.arc(G.mx, G.my, r, 0, 7); g.strokeStyle = INK; g.lineWidth = e + w * 2; g.stroke(); g.strokeStyle = ASFALT; g.lineWidth = e; g.stroke(); g.setLineDash([R * .07, R * .07]); g.strokeStyle = ACIK; g.lineWidth = Math.max(2.4, R * .012); g.stroke(); g.setLineDash([]);
    c.x = Math.cos(fi) * .92; c.y = -Math.sin(fi) * .92; c.a = Math.atan2(-Math.cos(fi), -Math.sin(fi)); if (Math.abs(Math.cos(c.a)) > .12) c.yon = Math.cos(c.a) < 0 ? -1 : 1;
    for (var n = Math.floor(f0 / C8) + 1; n <= Math.floor(fi / C8); n++) if (hayalet.indexOf(n % 8) < 0) hayalet.push(n % 8);   // geçilen her sekizde birde silik ok kalır, kare atlansa da
    hayalet.forEach(function (k) { var q = k * Math.PI / 4; if (Math.cos(q - fi) > .72) return; okCiz(g, { a: Math.atan2(-Math.cos(q), -Math.sin(q)), s: 1, renk: c.renk }, px(Math.cos(q) * .92), py(-Math.sin(q) * .92), 0, .34); });
    okCiz(g, c, px(c.x), py(c.y), .27); bisikletli(g, px(c.x), py(c.y), G.b, c); kadran(g, G.mx, G.my + R * .1, R * .27, 1, c.renk, 0);
  }

  /* ---- 5. adım: deniz ---- */
  function deniz(g) {
    var d = S.dik, y = d ? S.ust + (S.h - S.altta - S.ust) * .62 : S.h * .66, x = S.w * (d ? .5 : .7), u = d ? S.w * .3 : Math.min(S.h * .3, S.w * .16), s = S.az ? 0 : S.t, k = Math.sin(s * 1.1) * .035, w = Math.max(3, u * .024);
    g.fillStyle = '#CDEAF4'; g.fillRect(0, 0, S.w, S.h); [[.12, d ? .2 : .52, .6], [-1.15, d ? .05 : .2, .45]].forEach(function (b) { [[-.5, .06, .2], [-.18, -.06, .28], [.2, 0, .24], [.48, .08, .17]].forEach(function (c) { S.daire(g, x + (b[0] + c[0] * b[2]) * u * 1.5 + (d ? 0 : u * .9), y - u * (2 - b[1]) + c[1] * u * .5, c[2] * u * b[2] * 1.2, '#F4FBFD'); }); });
    var dalga = function (Y, A, L, f, renk) { g.fillStyle = renk; g.beginPath(); g.moveTo(0, S.h); for (var X = 0; X <= S.w + 12; X += 12) g.lineTo(X, Y + Math.sin(X / L + s * f) * A); g.lineTo(S.w + 12, S.h); g.closePath(); g.fill(); };
    dalga(y - u * .08, u * .025, u * .3, .8, '#79BBDD');
    g.save(); g.translate(x, y + Math.sin(s * 1.1 + 1) * u * .02); g.rotate(k); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = w * 2.2; g.beginPath(); g.moveTo(-u * .05, -u * .2); g.lineTo(-u * .05, -u * 1.72); g.stroke();
    S.sekil(g, [[u * .03, -u * 1.62], [u * .03, -u * .42], [u * .66, -u * .42]], KREM, INK, w * 1.3); S.sekil(g, [[-u * .14, -u * 1.45], [-u * .14, -u * .36], [-u * .74, -u * .36]], '#E7A9B4', INK, w * 1.3); g.strokeStyle = INK; g.lineWidth = w * .7; g.beginPath(); g.moveTo(u * .03, -u * .95); g.lineTo(u * .38, -u * .95); g.stroke();
    S.sekil(g, [[-u * .05, -u * 1.72], [-u * .05, -u * 1.9], [u * .2, -u * 1.81]], KIZIL, INK, w);
    S.yuz(g, u * .78, -u * .37, u * .14, { ink: INK, sac: '#4A2C22' }); S.kart(g, u * .63, -u * .54, u * .3, u * .085, 3, MAVI, INK, w * .8);
    g.beginPath(); g.moveTo(-u * .98, -u * .24); g.lineTo(u * 1.05, -u * .24); g.quadraticCurveTo(u * .86, u * .2, u * .5, u * .24); g.lineTo(-u * .55, u * .24); g.quadraticCurveTo(-u * .86, u * .16, -u * .98, -u * .24); g.closePath(); g.fillStyle = MAVI; g.fill(); g.strokeStyle = INK; g.lineWidth = w * 1.4; g.stroke(); g.strokeStyle = ACIK; g.lineWidth = w * 1.5; g.beginPath(); g.moveTo(-u * .82, -u * .08); g.lineTo(u * .88, -u * .08); g.stroke(); g.restore();
    dalga(y + u * .1, u * .035, u * .22, 1.3, '#4F9CC9'); dalga(y + u * .42, u * .03, u * .28, 1, '#3F88B5');
  }

  function ciz(g, dt) { if (sahne === 'deniz') deniz(g); else if (sahne === 'pist') pistSahne(g, dt); else kirSahne(g, dt); }
  function yerles() {
    var d = S.dik, k = S.kisa, L, A, U, D; if (d) { L = 8; A = S.w - 8; U = S.ust - 4; D = S.h - S.altta - 4; } else { L = S.w * .43; A = S.w - 14; U = 12; D = S.h - 12; }
    G.mx = (L + A) / 2; G.kr = d ? 34 : k ? 28 : 52 * S.sinir(S.b, .85, 1.35);
    G.R = sahne === 'pist' ? Math.min((A - L) / 2.45, (D - U) / 2.45) : Math.min((A - L) / (d ? 2.36 : 2.9), (D - U - (d ? 14 : 0)) / 2.62); G.my = sahne === 'pist' ? (U + D) / 2 : U + (D - U - 2.62 * G.R) / 2 + G.R * 1.44; G.b = G.R * (sahne === 'pist' ? .36 : .41);
    G.ky = D - (d ? 26 : k ? 20 : 34 * S.sinir(S.b, .85, 1.35)); G.kx = S.i ? [L + (d ? G.kr + 6 : G.kr * 1.3 + (k ? 24 : 6))] : d ? [A - G.kr - 6, A - G.kr * 3.5 - 6] : [L + G.kr * 3.75 + (k ? 24 : 6), L + G.kr * 1.3 + (k ? 24 : 6)]; G.zr = G.R * (d || k ? .16 : .145); G.zx = G.mx; G.zy = G.my - G.R * 1.25; G.pan = [d ? -.27 : -.42, d ? -.5 : -.55, S.sinir(G.R * .42, 56, 104)]; if (sahne === 'pist' && k) G.mx = L + G.R * 1.12;
    var g = function (a, b, c) { return [S.ara(L, A, a), S.ara(U, D, b), c * G.R]; }, pist = sahne === 'pist', ilk = S.i === 0, ot = 9 * S.sinir(S.b, .9, 1.4) / G.R;
    if (pist) { G.agaclar = d ? [] : k ? [g(.94, .9, .16), g(.95, .5, .13)] : [g(.07, .07, .14), g(.96, .9, .13), g(.04, .9, .12)]; G.gol = null; G.lekeler = []; G.otlar = d ? [] : [g(.5, .3, ot), g(.4, .72, ot)]; }
    else {
      G.agaclar = d ? (ilk ? [g(.94, .52, .14)] : [g(.07, .12, .14), g(.93, .93, .15)]) : ilk ? [g(.05, .42, .15), g(.97, .47, .14)] : [g(.09, k ? .3 : .11, .15), g(.97, .47, .14), g(.035, .7, .13)]; G.gol = d ? null : [S.ara(L, A, .92), S.ara(U, D, .93), G.R * .3];
      G.lekeler = d ? [] : [g(.7, .955, .3)].concat(ilk ? [] : [g(.17, .45, .26)]); G.otlar = d ? [g(.12, .6, ot)].concat(ilk ? [] : [g(.9, .45, ot)]) : [g(.83, .7, ot), g(.3, .8, ot)].concat(ilk ? [] : [g(.24, .31, ot), g(.68, .28, ot)]);
    }
    if (kol) kol.duzelt();
  }
  function sifirla(s) { sahne = s; B = []; kol = null; zil = false; tahmin = ''; noktalar = []; cember = cemberH = 0; ev = null; kos = null; zilCal = 9; hayalet = []; donuyor = false; G.bak = null; G.evde = G.boyda = false; yerles(); }
  function kolKur(ad, boyda, birak) {                              // okun ucu: yön, istenirse boy
    G.boyda = boyda; var c = B[0]; kol = S.tut({ ad: ad, cap: 92, cek: function (x, y) { var X = x - px(c.x), Y = y - py(c.y); if (Math.hypot(X, Y) < 12) return; c.a = Math.atan2(Y, X); if (boyda) c.s = S.sinir((Math.hypot(X, Y) - ek()) / (OKB * G.R), ENAZ, ENCOK); don(); }, birak: birak,
      tus: function (dx, dy) { if (boyda && dy) c.s = S.sinir(c.s - dy * .06, ENAZ, ENCOK); else c.a += (dx || dy) * .14; don(); }, gir: birak });
    function ek() { return OK0 * G.R + KOL_R * S.sinir(S.b, .85, 1.3) + 5; }
    function don() { if (Math.abs(Math.cos(c.a)) > .08) c.yon = Math.cos(c.a) < 0 ? -1 : 1; kol.duzelt(); }
    kol.duzelt = function () { var u = c.s * OKB * G.R + ek(); kol.yer(px(c.x) + Math.cos(c.a) * u, py(c.y) + Math.sin(c.a) * u); }; kol.duzelt();
  }
  function eve(c, is) { var x = c.x, y = c.y, n = 14; for (var i = 1; i <= n; i++) (function (u) { S.sonra(u * 380, function () { c.x = x * (1 - S.yumusak(u)); c.y = y * (1 - S.yumusak(u)); if (u === 1 && is) is(); }); })(i / n); }

  var adimlar = [
    /* 1. Tahmin: yalnız süratleri biliyoruz */
    { iki: true, gir: function () {                                 // üç düğme telefonda iki sıraya sığar
        sifirla('kir'); B = [yeni(MAVI, '#E2C04F'), yeni(KIZIL, '#8FA7D6')]; B[0].dx = .24; B[1].dx = -.24; B[0].a = S.dik ? -1 : -.72; B[1].a = S.dik ? 2.3 : 2.72; zil = true; var self = this, kalkti = false, secim = 1;
        S.de('İkisinin de sürati aynı. Zil çalınca aynı yerde mi olurlar?'); S.secenek(['Evet', 'Hayır', 'Belli olmaz'], sec);
        function sec(i) { secim = i; tahmin = ['aynı yerde', 'ayrı yerde', 'belli olmaz'][i]; self.ileri = null; S.dugmeSayisi(1); S.de('Kadranlara bak: İkisi de aynı süratle gidecek.'); S.dugme('Başlat', at); }
        function at() { if (kalkti) return; kalkti = true; S.dugme(null); S._yol = S.t + SURE + 1; S.yuru(0, 1, 300, function (u) { B[0].dx = .24 * (1 - u); B[1].dx = -.24 * (1 - u); }); yolaCik(son); }
        function son() { S.de('Süratleri aynıydı ama yönleri ayrıydı.', ['Çoğu insan böyle düşünür. Yönlerini sormamıştık.', 'Bildin. Yönlerini kimse söylememişti.', 'Haklısın: Yönlerini söylememiştik.'][secim]); S.devam(); }
        this.ileri = function () { sec(2); };
      } },
    /* 2. Dene: aynı sürat, her yön */
    { gir: function () {
        sifirla('kir'); B = [yeni(MAVI, '#E2C04F')]; B[0].a = -.35; zil = true; var bitti = false, mesgul = false, SIRA = [-.35, 1, 2.4, -2.3, -1.35, .4], n = 0;
        S.de('Oku bir yöne çevir, bırakınca yola çıkar.', 'Her seferinde nereye varıyor? Değişik yönler dene.'); kolKur('Yön oku', false, git);
        function git() { if (mesgul || bitti) return; mesgul = true; kol.goster(false); yolaCik(vardi); }
        function vardi() {
          var a = B[0].a, ayni = noktalar.some(function (q) { return Math.abs(Math.atan2(Math.sin(q - a), Math.cos(q - a))) < .26; }); noktalar.push(a); if (!ayni) n++; else if (n < 5) S.de('Oku bir yöne çevir, bırakınca yola çıkar.', 'Bu kez bambaşka bir yön dene.');
          eve(B[0], function () { B[0].iz = []; mesgul = false; if (n >= 5 && !bitti) { bitti = true; cemberH = 1; S.sonra(900, function () { S.de('Vardığı yerler bir çember oldu.', 'Uzaklığı sürat, yeri yön belirledi.'); S.devam(); }); } else if (!bitti) kol.goster(true); });
        }
        this.ileri = function () { if (!mesgul && !bitti) { var a0 = B[0].a, i = noktalar.length % 6, d = Math.atan2(Math.sin(SIRA[i] - a0), Math.cos(SIRA[i] - a0)); mesgul = true; S.yuru(a0, a0 + d, 500, function (v) { B[0].a = v; if (Math.abs(Math.cos(v)) > .08) B[0].yon = Math.cos(v) < 0 ? -1 : 1; kol.duzelt(); }, function () { mesgul = false; git(); }); S._yol = S.t + 3.7; } return true; };
      } },
    /* 3. Görev: zil çalınca evde ol */
    { gir: function () {
        sifirla('kir'); B = [yeni(MAVI, '#E2C04F')]; B[0].a = .5; B[0].s = .8; zil = true; ev = S.dik ? [.82, -1.0] : [1.12, -.76]; var UZ = Math.hypot(ev[0], ev[1]), ACI = Math.atan2(ev[1], ev[0]), bitti = false, yolda = false;
        S.de('Zil çaldığında tam evde olsun.', 'Okun yönünü de boyunu da ayarla. Uzun ok hızlı gider.'); kolKur('Hız oku', true, null); S.dugme('Başlat', bas);
        function bas() { if (S._bas === S.t && !tam()) { S.dugme(null); var a0 = B[0].a, s0 = B[0].s; S.yuru(0, 1, 1100, function (u) { B[0].a = S.ara(a0, ACI, u); B[0].s = S.ara(s0, UZ, u); B[0].yon = 1; kol.duzelt(); }, git); } else git(); }
        function tam() { return Math.hypot(Math.cos(B[0].a) * B[0].s - ev[0], Math.sin(B[0].a) * B[0].s - ev[1]) < .22; }
        function git() { if (yolda) return; yolda = true; S.dugme(null); kol.goster(false); yolaCik(vardi); S._yol = S.t + SURE + .6; }
        function vardi() {
          var c = B[0], fark = Math.abs(Math.atan2(Math.sin(c.a - ACI), Math.cos(c.a - ACI))); if (tam()) { bitti = true; G.evde = true; S.de('Tam zamanında evde!', 'Yönü de sürati de tutturdun.'); S.devam(); return; }
          if (fark > .16) S.de('Zil çaldı, başka bir yere vardı.', 'Okun yönünü düzelt.'); else if (c.s < UZ) S.de('Zil çaldı, ev daha ileride kaldı.', 'Oku biraz uzat.'); else S.de('Zil çalmadan evi geçti.', 'Oku biraz kısalt.');
          S.sonra(500, function () { eve(c, function () { yolda = false; kol.goster(true); kol.duzelt(); S.dugme('Başlat', bas); }); });
        }
        this.ileri = function () { return true; };
      } },
    /* 4. Adını koy: hız, sürate yönü de ekler */
    { gir: function () {
        sifirla('pist'); B = [yeni(MAVI, '#E2C04F')]; fi = 2.4; donuyor = true; var bitti = false, oto = false;
        S.de('Hız, sürate yönü de ekler.', 'Hız oku tam yukarıyı gösterince görüntüyü dondur.'); S.dugme('Dondur', dur);
        function hata() { return Math.abs(Math.atan2(Math.sin(fi), Math.cos(fi))); }
        function dur() { if (S._bas === S.t && hata() > .3) { S.dugme(null); oto = true; if (!donuyor) donuyor = true; return; } donuyor = false; oto = false; if (hata() < .42) { bitti = true; S.dugme(null); S.sonra(350, function () { S.de('Sürati hiç değişmedi, hızı hep değişti.', 'Çünkü oku hep başka yönü gösterdi.'); S.devam(); }); } else { S.de('Şimdi ok başka yönü gösteriyor.', 'Tam yukarıyı gösterince dondur.'); S.dugme('Sürdür', sur); } }
        function sur() { donuyor = true; S.dugme('Dondur', dur); if (S._bas === S.t) { S.dugme(null); oto = true; } }
        G.bak = function () { if (oto && !bitti && donuyor && hata() < .05) { S._bas = -99; dur(); } };
        this.ileri = function () { return true; };
      } },
    /* 5. Son soru */
    { son: true, gir: function () { sifirla('deniz'); S.de('Kaptana yalnız “rüzgâr saatte 40 kilometre” demek neden yetmez?', 'Yanındakiyle konuş.'); S.bitir({}); } }
  ];
  S.ses.dugme();                                                   // zil çalar
  S.kur({ sutun: true, kagit: KAGIT, altyazi: INK, yazi: INK, odak: INK, yerles: yerles, ciz: ciz, adimlar: adimlar });
  window.__D = { G: G, B: function () { return B; }, ev: function () { return ev; }, fi: function () { return fi; }, noktalar: function () { return noktalar; }, BIR: BIR };
})();

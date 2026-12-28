// başlık: Uzayda patlama duyulur mu?
// araç
(function () {
  'use strict';
  var KAGIT = '#24343F', YAZI = '#F1F7FA', INK = '#0D171D', TUT = '#FF7033', MASA = '#1A272F', BOS = '#16222A', HAVA = '#8CC7DD', TANE = '#B9E0EF', SES = '#D3EFFA', CAM = '#DCEAF1', SARI = '#FFD25E', TEN = '#E9B48C', SAC = '#5A3423', GUMUS = '#C9D5DA', PEMBE = '#D9486A', KREM = '#F6EAD2', UZAY = '#111B23';
  var TAU = Math.PI * 2, RAD = Math.PI / 180, G = { u: 1, x: 0, y: 0 }, D = {}, sahne = 'fanus', tahmin = null, kol = null, i;
  var px = function (x) { return G.x + x * G.u; }, py = function (y) { return G.y + y * G.u; }, kal = function (k, en) { return Math.max(k, (en || 2.4) / G.u); };      // çizgi telefonda da kaybolmasın
  var yildiz = [], r0 = S.rasgele(31); for (i = 0; i < 80; i++) yildiz.push([r0(), r0(), .7 + (i % 5) * .3]);
  S.ses.dugme();

  /* ---- ortak çizimler ---- */
  function yaziBayrak(g, x, y, b, soz) {                           // koyu kâğıtta tahmin bayrağı: beyaz direk, beyaz kumaş, koyu yazı
    var boy = b * .31; g.font = '400 ' + boy + 'px Lexend, "Segoe UI", sans-serif'; var en = g.measureText(soz).width + boy * 1.15, h = boy * 1.8; g.lineCap = g.lineJoin = 'round';
    [[kal(5) + kal(5), INK], [kal(5), YAZI]].forEach(function (c) { g.strokeStyle = c[1]; g.lineWidth = c[0]; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - b); g.stroke(); });
    g.beginPath(); g.rect(x, y - b, en, h); g.fillStyle = '#FFFFFF'; g.fill(); S.yaz(g, soz, x + en / 2, y - b + h * .53, boy, 'center', INK);
  }
  function kulak(g, x, y, b, yon, duy) {                           // b: boy, yon: kıvrımın baktığı yan, duy: 0..1
    var w = Math.max(kal(3.2, 2), b * .06); g.save(); g.translate(x, y); g.scale(yon * b, b); g.lineCap = g.lineJoin = 'round';
    if (duy > .02) { g.save(); g.globalAlpha *= Math.min(1, duy); S.daire(g, .02, 0, .86, 'rgba(255,210,94,.22)'); S.daire(g, .02, 0, .68, 'rgba(255,210,94,.34)'); g.restore(); }
    g.beginPath(); g.moveTo(-.2, -.1); g.bezierCurveTo(-.27, -.42, .0, -.54, .17, -.46); g.bezierCurveTo(.38, -.36, .36, -.06, .23, .1); g.bezierCurveTo(.13, .22, .15, .32, .06, .42); g.bezierCurveTo(-.02, .52, -.2, .5, -.2, .32); g.bezierCurveTo(-.2, .2, -.15, .1, -.2, -.1); g.closePath();
    g.fillStyle = duy > .02 ? S.karis(TEN, '#FFE0A6', Math.min(1, duy) * .8) : TEN; g.fill(); g.strokeStyle = INK; g.lineWidth = w / b; g.stroke();
    g.lineWidth = w * .8 / b; g.beginPath(); g.moveTo(-.09, -.12); g.bezierCurveTo(-.1, -.33, .1, -.37, .16, -.25); g.bezierCurveTo(.21, -.13, .12, -.04, .05, .02); g.bezierCurveTo(-.02, .08, .03, .16, -.05, .22); g.stroke(); g.beginPath(); g.moveTo(.06, -.17); g.bezierCurveTo(.0, -.2, -.02, -.1, .02, -.05); g.stroke(); g.restore();
  }
  function bas(g, x, y, r, yon, duy, omuz) {                       // yandan çocuk başı, kulağı bize dönük. yon: baktığı yan, omuz: gövdenin indiği yer
    var w = Math.max(kal(4), r * .085); g.save(); g.translate(x, y); g.scale(yon, 1); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = w;
    if (omuz) { g.beginPath(); g.moveTo(-r * 1.25, omuz - y); g.bezierCurveTo(-r * 1.25, r * 1.42, -r * .7, r * 1.3, -r * .34, r * 1.2); g.lineTo(r * .34, r * 1.2); g.bezierCurveTo(r * .8, r * 1.32, r * 1.1, r * 1.5, r * 1.1, omuz - y); g.closePath(); g.fillStyle = '#4FA39A'; g.fill(); g.stroke(); g.beginPath(); g.moveTo(-r * .36, r * .7); g.lineTo(-r * .36, r * 1.2); g.quadraticCurveTo(0, r * 1.46, r * .32, r * 1.2); g.lineTo(r * .32, r * .7); g.closePath(); g.fillStyle = TEN; g.fill(); g.stroke(); }
    S.daire(g, -r * 1.12, -r * .5, r * .42, SAC, INK, w);          // topuz
    g.beginPath(); g.arc(0, 0, r, -1.5, .1); g.quadraticCurveTo(r * 1.27, r * .2, r * .95, r * .34); g.arc(0, 0, r, .36, TAU - 1.5); g.closePath(); g.fillStyle = TEN; g.fill(); g.stroke();
    S.daire(g, r * .5, r * .4, r * .15, 'rgba(217,72,106,.28)');
    g.beginPath(); g.moveTo(r * .72, -r * .78); g.bezierCurveTo(r * .5, -r * .34, r * .16, -r * .42, r * .06, -r * .2); g.lineTo(-r * .1, r * .42); g.bezierCurveTo(-r * .26, r * .62, -r * .34, r * .9, -r * .56, r * .95); g.arc(0, -r * .02, r * 1.1, 2.1, TAU - .82); g.closePath(); g.fillStyle = SAC; g.fill(); g.stroke();
    S.oval(g, r * .63, -r * .04, r * .075, r * .12, 0, INK); g.lineWidth = w * .8; g.beginPath(); var k = Math.min(1, duy); g.moveTo(r * .5, -r * (.27 + .1 * k)); g.quadraticCurveTo(r * .63, -r * (.35 + .13 * k), r * .78, -r * (.27 + .1 * k)); g.stroke();
    g.beginPath(); g.moveTo(r * .56, r * .56); g.quadraticCurveTo(r * .72, r * (.56 + .2 * k), r * .86, r * (.52 - .05 * k)); g.stroke();
    kulak(g, -r * .02, r * .12, r * .82, -1, duy); g.restore();
  }
  function tokmakBasi(g, x, y, r) { S.daire(g, x, y, r, TUT, INK, kal(5)); g.strokeStyle = INK; g.lineWidth = kal(4, 2.6); g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(x - r * .18, y - r * .34); g.lineTo(x - r * .52, y); g.lineTo(x - r * .18, y + r * .34); g.moveTo(x + r * .18, y - r * .34); g.lineTo(x + r * .52, y); g.lineTo(x + r * .18, y + r * .34); g.stroke(); }
  function sap(g, x0, y0, x1, y1) { g.lineCap = 'round'; [[kal(19), INK], [kal(19) - kal(9, 4), '#B98352']].forEach(function (c) { g.strokeStyle = c[1]; g.lineWidth = c[0]; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }); }
  function zemin(g, y, renk) { var Y = py(y); g.fillStyle = renk || MASA; g.fillRect(0, Y, S.w, S.h - Y); g.fillStyle = INK; g.fillRect(0, Y, S.w, Math.max(3, 5 * G.u)); }
  function fon(g, ad, ciz) {                                       // hiç oynamayan arka plan bir kez çizilir
    var o = Math.min(2, window.devicePixelRatio || 1), k = [ad, S.w, S.h, S.ust, o].join(' '); if (G.fonAd !== k) { var c = G.fon || document.createElement('canvas'), q; c.width = Math.round(S.w * o); c.height = Math.round(S.h * o); q = c.getContext('2d', { alpha: false }); q.scale(o, o); ciz(q); G.fon = c; G.fonAd = k; } g.drawImage(G.fon, 0, 0, S.w, S.h);
  }
  function gok(g, bosluk) { g.fillStyle = UZAY; g.fillRect(0, 0, S.w, S.h); g.fillStyle = '#A9BCC8'; yildiz.forEach(function (z) { var x = z[0] * S.w, y = z[1] * S.h; if (!bosluk(x, y)) S.daire(g, x, y, z[2], g.fillStyle); }); }

  /* ---- 1. adım: fanusun içindeki çalar saat. Sesin gücü içerideki hava kadar ---- */
  var F = null, hava = []; for (i = 0; i < 96; i++) hava.push([r0(), r0(), r0() * 6]);
  function fanusYeni() { F = { hava: 1, pompa: 0, halka: [], cal: 0, ara: .2, kac: 0, hep: true, sesli: false, z: null, say: 0, duy: 0, akis: false, vana: 0, vanaVar: false }; }
  function guc() { return F.sesli ? .24 * Math.pow(F.hava, 1.4) : 0; }
  function fanusAdim(dt) {
    if (F.akis) { F.hava = Math.min(1, F.hava + dt / 1.8); if (F.hava >= 1) { F.akis = false; if (G.doldu) G.doldu(); } } F.vana += ((F.akis ? 1 : 0) - F.vana) * Math.min(1, dt * 9);
    if (F.cal > 0) {
      F.cal -= dt; F.say -= dt; while (F.say <= 0) { F.say += .17; if (F.hava > .004) F.halka.push({ r: D.cr * .5, g: F.hava }); } if (F.z) { var v = guc(); if (Math.abs(v - F.zg) > .004) { F.zg = v; F.z.guc(v); } }
      if (F.cal <= 0) { if (F.z) F.z.dur(); F.z = null; F.ara = .8; }
    } else if (F.ara > 0) F.ara -= dt; else if (F.hep || F.kac > 0) { F.kac = Math.max(0, F.kac - 1); F.cal = 1.2; F.say = 0; if (F.sesli && F.hava > .002) { F.zg = guc(); F.z = S.ses.zil({ guc: F.zg }); } }
    var R = Math.hypot(D.jx - D.hx, 30); F.halka.forEach(function (h) { var e = h.r; h.r += dt * 430; if (e < R && h.r >= R) F.duy = Math.max(F.duy, h.g); }); F.halka = F.halka.filter(function (h) { return h.r < R + 90; }); F.duy *= Math.exp(-dt * 2.6);
  }
  function saatCiz(g, x, y, r, cal) {
    var w = kal(5), t = S.t; g.save(); g.translate(x + (cal ? Math.sin(t * 57) * 1.8 : 0), y); g.lineCap = g.lineJoin = 'round';
    [-1, 1].forEach(function (s) { [[kal(15), INK], [kal(15) - 2 * w * .7, GUMUS]].forEach(function (c) { g.strokeStyle = c[1]; g.lineWidth = Math.max(1, c[0]); g.beginPath(); g.moveTo(s * r * .56, r * .72); g.lineTo(s * r * .82, r * 1.14); g.stroke(); }); });
    g.save(); g.rotate(cal ? Math.sin(t * 46) * .27 : .02); g.strokeStyle = INK; g.lineWidth = kal(7, 3); g.beginPath(); g.moveTo(0, -r * .9); g.lineTo(0, -r * 1.42); g.stroke(); S.daire(g, 0, -r * 1.48, r * .15, INK); g.restore();
    [-1, 1].forEach(function (s) { g.save(); g.rotate(s * .62); g.beginPath(); g.arc(0, -r * 1.1, r * .45, Math.PI, 0); g.closePath(); g.fillStyle = SARI; g.fill(); g.strokeStyle = INK; g.lineWidth = w; g.stroke(); S.daire(g, 0, -r * 1.6, r * .09, INK); g.restore(); });
    S.daire(g, 0, 0, r, PEMBE, INK, w); S.daire(g, 0, 0, r * .77, '#FDF8EE', INK, w * .75); g.strokeStyle = INK; for (var k = 0; k < 12; k++) { var a = k * TAU / 12, u = k % 3 ? .66 : .6; g.lineWidth = w * (k % 3 ? .55 : .85); g.beginPath(); g.moveTo(Math.cos(a) * r * u, Math.sin(a) * r * u); g.lineTo(Math.cos(a) * r * .69, Math.sin(a) * r * .69); g.stroke(); }
    g.lineWidth = w * 1.15; g.beginPath(); g.moveTo(0, 0); g.lineTo(-r * .19, r * .33); g.stroke(); g.lineWidth = w * .9; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -r * .5); g.stroke(); S.daire(g, 0, 0, r * .07, INK); g.restore();
  }
  function fanusCiz(g, dt) {
    fanusAdim(dt); zemin(g, D.masa); g.save(); g.translate(G.x, G.y); g.scale(G.u, G.u); g.lineCap = g.lineJoin = 'round';
    var x = D.jx - D.jw / 2, y = D.ust, w = D.jw, alt = D.masa - 18, h = alt - y, r = w * .47, L = kal(6, 3), yolu = function () { g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y + r); g.bezierCurveTo(x, y + r * .42, x + r * .42, y, x + r, y); g.lineTo(x + w - r, y); g.bezierCurveTo(x + w - r * .42, y, x + w, y + r * .42, x + w, y + r); g.lineTo(x + w, y + h); g.closePath(); };
    // boru, taban, fanusun içi
    g.strokeStyle = INK; g.lineWidth = kal(17, 7); g.beginPath(); g.moveTo(x + w, alt + 8); g.lineTo(D.px, alt + 8); g.stroke(); g.strokeStyle = GUMUS; g.lineWidth = kal(17, 7) - kal(9, 4); g.stroke();
    S.kart(g, x - 18, alt, w + 36, 18, 6, '#7C93A1', INK, kal(5)); yolu(); g.fillStyle = BOS; g.fill(); g.save(); g.globalAlpha = .5 * F.hava; g.fillStyle = HAVA; g.fill(); g.restore();
    g.save(); yolu(); g.clip(); g.fillStyle = TANE; var t = S.az ? 0 : S.t, n = Math.round(hava.length * F.hava), k; g.beginPath(); for (k = 0; k < n; k++) { var p = hava[k], X = x + w * p[0] + Math.sin(t * .9 + p[2]) * 7, Y = y + h * p[1] + Math.cos(t * .7 + p[2] * 1.3) * 7; g.moveTo(X + 2.6, Y); g.arc(X, Y, 2.6, 0, TAU); } g.fill(); g.restore();
    // sünger: saatin titreşimi masaya geçmesin
    S.kart(g, D.jx - D.cr * 1.3, alt - 36, D.cr * 2.6, 36, 12, '#8E7CC9', INK, kal(5)); [[-.8, .3], [-.45, .66], [-.1, .32], [.3, .66], [.62, .3], [.95, .62]].forEach(function (q) { S.oval(g, D.jx + q[0] * D.cr, alt - 36 + q[1] * 36, 5, 3.4, 0, '#6C5BA6'); });
    // ses halkaları: hava ne kadarsa o kadar güçlü
    var R = Math.hypot(D.jx - D.hx, 30); g.save(); g.beginPath(); g.rect(-900, -900, 2400, 900 + D.masa - 20); g.clip(); F.halka.forEach(function (q) { var s = Math.max(0, 1 - Math.pow(q.r / (R + 90), 3)); g.globalAlpha = q.g * s * .9; g.strokeStyle = SES; g.lineWidth = kal(4.6, 2.6) * (.55 + .45 * q.g); g.beginPath(); g.arc(D.jx, D.cy - D.cr, q.r, 0, TAU); g.stroke(); }); g.restore();
    saatCiz(g, D.jx, D.cy, D.cr, F.cal > 0);
    yolu(); g.strokeStyle = CAM; g.lineWidth = L; g.stroke(); S.daire(g, D.jx, y - 11, 11, '#7C93A1', INK, kal(4)); g.save(); g.globalAlpha = .5; g.strokeStyle = '#FFFFFF'; g.lineWidth = kal(8, 3); g.beginPath(); g.moveTo(x + 20, y + r * 1.1); g.bezierCurveTo(x + 20, y + r * .74, x + r * .4, y + r * .4, x + r * .62, y + r * .28); g.stroke(); g.restore();
    bas(g, D.hx, D.hy, D.hr, 1, F.duy, D.masa);
    if (tahmin) yaziBayrak(g, D.jx, y - 20, D.bay, tahmin);
    pompaCiz(g, alt); g.restore();
  }
  function pompaCiz(g, alt) {
    var e = D.pw, H = D.ph, ust = D.masa - H, ky = pkol(F.pompa), pis = S.ara(ust + 12, D.masa - 26, F.pompa), x = D.px; g.strokeStyle = INK; g.lineWidth = kal(9, 4); g.beginPath(); g.moveTo(x, ky); g.lineTo(x, pis); g.stroke();
    S.kart(g, x - e / 2, ust, e, H, 5, '#EEF4F7', INK, kal(5)); g.fillStyle = INK; g.fillRect(x - e / 2 + 2, pis, e - 4, 11); g.lineWidth = kal(9, 4); g.beginPath(); g.moveTo(x, pis); g.lineTo(x, ust); g.stroke(); S.kart(g, x - e * .66, D.masa - 14, e * 1.32, 15, 4, '#7C93A1', INK, kal(5));
    g.lineWidth = kal(25, 15); g.beginPath(); g.moveTo(x - e * .66, ky); g.lineTo(x + e * .66, ky); g.stroke(); g.strokeStyle = kol && kol.acik ? TUT : '#7C93A1'; g.lineWidth = kal(25, 15) - kal(9, 5); g.stroke();
    if (F.vanaVar || F.vana > .02) {                                // vana: borunun üstünde turuncu kelebek
      var vx = D.vx, vy = alt - 12; g.strokeStyle = INK; g.lineWidth = kal(9, 4); g.beginPath(); g.moveTo(vx, alt + 6); g.lineTo(vx, vy); g.stroke(); g.save(); g.translate(vx, vy - 6); g.scale(1 - .62 * F.vana, 1); [[kal(25, 15), INK], [kal(25, 15) - kal(9, 5), F.vanaVar && !F.akis ? TUT : '#7C93A1']].forEach(function (c) { g.strokeStyle = c[1]; g.lineWidth = c[0]; g.beginPath(); g.moveTo(-D.vr, 0); g.lineTo(D.vr, 0); g.stroke(); }); g.restore();
    }
  }
  function pkol(k) { return D.masa - D.ph - 30 - (1 - k) * D.ph * .72; }

  /* ---- 2. adım: hava tanecikleri yan yana duran yaylar gibi. Davulun derisi ilkini iter, itiş taneden taneye geçer ---- */
  var Z = null, Q = [], tok = null;
  function zincir(n, X, c) {
    var u = new Float64Array(n), v = new Float64Array(n), dx = X / (n - 1), w = c / dx;
    return { u: u, v: v, X: X, c: c, dx: dx, adim: function (dt, deri) { var m = Math.max(1, Math.ceil(dt * w / .35)), h = dt / m, j, k; for (k = 1; k <= m; k++) { u[0] = deri(k * h); for (j = 1; j < n - 1; j++) v[j] += w * w * (u[j - 1] - 2 * u[j] + u[j + 1]) * h; v[n - 1] += (2 * w * w * (u[n - 2] - u[n - 1]) - 2 * w * v[n - 1]) * h; for (j = 1; j < n; j++) u[j] += v[j] * h; } },
      yer: function (x) { var q = S.sinir(x / dx, 0, n - 1.001), j = q | 0; return u[j] + (u[j + 1] - u[j]) * (q - j); }, sik: function (x) { var j = S.sinir(Math.round(x / dx), 1, n - 1); return -(u[j] - u[j - 1]) / dx; } };
  }
  function havaKur() {                                            // taneciklerin durduğu yerler; ortadaki sarı
    var X = D.hs - D.d1, n = Math.round(X / D.ar), m = Math.round((D.h1 - D.h0) / D.ar), r = S.rasgele(5), a, b; Z = zincir(90, X, X / D.gec); Q = [];
    for (a = 0; a < n; a++) for (b = 0; b < m; b++) Q.push({ x: (a + .5 + (r() - .5) * .62) * X / n, y: D.h0 + (b + .5 + (r() - .5) * .62) * (D.h1 - D.h0) / m, f: r() * 6 });
    var mx = X * .5, my = (D.h0 + D.h1) / 2; Q = Q.filter(function (q) { return Math.hypot(q.x - mx, q.y - my) > D.ar * 1.02; }); Q.push({ x: mx, y: my, f: 0, sari: true }); tok = { a: D.a0, v: 0, hal: 'dur', t: 99, A: 0, gen: 0, duy: 0, yolda: [] };
  }
  var FR = 1.7, SON = .75;                                         // derinin ağır çekim titreşimi ve sönmesi
  function deri(t) { return t < 0 || t > 9 ? 0 : tok.A * D.gen * Math.exp(-t / SON) * Math.sin(TAU * FR * t); }
  function tokYer(a) { var q = D.vur - a; return [D.p[0] + Math.cos(q) * D.L, D.p[1] + Math.sin(q) * D.L]; }
  function vur(guc) { if (tok.hal === 'vur') return; tok.guc = guc; tok.hal = 'vur'; tok.v = 0; }
  function davulAdim(dt) {
    var h = Math.min(dt, .05);
    if (tok.hal === 'vur') { tok.v += 70 * h; tok.a -= tok.v * h; if (tok.a <= 0) { tok.a = 0; tok.hal = 'sek'; tok.v = 5.5; tok.t = 0; tok.A = .62 + .38 * tok.guc; tok.yolda.push({ t: 0, A: tok.A }); if (G.vurdu) G.vurdu(); } }
    else if (tok.hal === 'sek') { tok.v += (26 * (D.a0 - tok.a) - 6 * tok.v) * h; tok.a = Math.max(0, tok.a + tok.v * h); }
    var t0 = tok.t; tok.t += dt; Z.adim(dt, function (s) { return deri(t0 + s); });
    var g = Math.abs(Z.v[Z.v.length - 1]) / (D.gen * TAU * FR); tok.duy = Math.max(tok.duy * Math.exp(-dt * 3), Math.min(1, g * 1.6)); tok.yolda = tok.yolda.filter(function (q) { q.t += dt; if (q.t < D.gec * .92) return true; S.ses.davul({ guc: .3 + .35 * q.A }); return false; });         // her vuruş kulağa ayrı varır: Arka arkaya vurulunca da hepsi duyulur
  }
  var RENK = []; for (i = 0; i < 9; i++) RENK.push(S.karis('#6E97AA', '#FFFFFF', i / 8));
  function davulCiz(g, dt) {
    davulAdim(dt); zemin(g, D.yer); g.save(); g.translate(G.x, G.y); g.scale(G.u, G.u); g.lineCap = g.lineJoin = 'round';
    var r = D.tr, B = RENK.map(function () { return []; }), sari = null, t = S.az ? 0 : S.t;
    Q.forEach(function (q) { var x = D.d1 + q.x + Z.yer(q.x), s = Z.sik(q.x); if (q.sari) { sari = [x, q.y]; return; } B[S.sinir(Math.round((.3 + s * 1.5) * 8), 0, 8)].push(x + Math.sin(t * 1.1 + q.f) * 1.4, q.y + Math.cos(t * .9 + q.f * 1.7) * 1.4); });
    B.forEach(function (L, k) { if (!L.length) return; g.fillStyle = RENK[k]; g.beginPath(); for (var j = 0; j < L.length; j += 2) { g.moveTo(L[j] + r, L[j + 1]); g.arc(L[j], L[j + 1], r, 0, TAU); } g.fill(); });
    // sarı tanecik ve durduğu yer
    var x0 = D.d1 + Z.X * .5; g.setLineDash([kal(5), kal(7)]); S.daire(g, x0, sari[1], r * 3.9, null, SARI, kal(3)); g.setLineDash([]); S.daire(g, sari[0], sari[1], r * 2.15, SARI, INK, kal(4));
    // davul: iki deri birlikte oynar
    var s = deri(tok.t), a = D.d0, b = D.d1, y0 = D.dy - D.dr, y1 = D.dy + D.dr, w = kal(5), bom = 9;
    [[a + 16, -1], [b - 16, 1]].forEach(function (q) { [[kal(17, 7), INK], [kal(17, 7) - kal(9, 4), '#7C93A1']].forEach(function (c) { g.strokeStyle = c[1]; g.lineWidth = c[0]; g.beginPath(); g.moveTo(q[0], y1 - 8); g.lineTo(q[0] + q[1] * 16, D.yer - 8); g.stroke(); }); });
    [[a, -1], [b, 1]].forEach(function (q) { g.beginPath(); g.moveTo(q[0], y0 + 6); g.quadraticCurveTo(q[0] + 2 * s + q[1] * bom, D.dy, q[0], y1 - 6); g.closePath(); g.fillStyle = KREM; g.fill(); g.strokeStyle = INK; g.lineWidth = w; g.stroke(); });
    g.beginPath(); g.rect(a, y0 + 8, b - a, 2 * D.dr - 16); g.fillStyle = '#B93A55'; g.fill(); g.lineWidth = w; g.stroke(); g.strokeStyle = KREM; g.lineWidth = kal(4.5, 2); g.beginPath(); for (var k = 0; k <= 8; k++) g[k ? 'lineTo' : 'moveTo'](k % 2 ? b - 12 : a + 12, y0 + 14 + k * (2 * D.dr - 28) / 8); g.stroke();
    [a, b].forEach(function (q) { S.kart(g, q - 9, y0, 18, 2 * D.dr, 7, '#D9A860', INK, w); });
    // tokmak
    var P = tokYer(tok.a); S.kart(g, D.p[0] - 26, D.p[1] - 12, 52, D.yer - D.p[1] + 12, 5, '#7C93A1', INK, w); sap(g, D.p[0], D.p[1], P[0], P[1]); S.daire(g, D.p[0], D.p[1], 7, INK); tokmakBasi(g, P[0], P[1], D.kr);
    bas(g, D.hx, D.hy, D.hr, -1, tok.duy, D.yer); g.restore();
  }

  /* ---- 3. adım: Ay'da iki astronot ---- */
  var A = null;
  function astronot(g, x, y, b, yon, o) {                          // (x, y) ayakların ortası, b boy
    var w = kal(4.6), BE = '#EEF3F6', R = b * .24, hy = -b * .69; g.save(); g.translate(x, y); g.rotate(o.egim || 0); g.lineCap = g.lineJoin = 'round';
    function uzuv(L, k, renk) { [[k, INK], [k - 2 * w * .9, renk]].forEach(function (c) { g.strokeStyle = c[1]; g.lineWidth = c[0]; g.beginPath(); g.moveTo(L[0][0], L[0][1]); if (L[2]) g.quadraticCurveTo(L[1][0], L[1][1], L[2][0], L[2][1]); else g.lineTo(L[1][0], L[1][1]); g.stroke(); }); }
    S.kart(g, -yon * b * .2 - b * .085, -b * .52, b * .17, b * .33, b * .04, '#A9B8C2', INK, w);
    uzuv(o.el ? [[-yon * b * .13, -b * .43], [-yon * b * .31, -b * .4], [-yon * b * (.34 + .035 * Math.sin(S.t * 9)), -b * .63]] : [[-yon * b * .13, -b * .43], [-yon * b * .24, -b * .36], [-yon * b * .2, -b * .22]], b * .12, BE);
    [-1, 1].forEach(function (s) { uzuv([[s * b * .075, -b * .24], [s * b * .09, -b * .08]], b * .15, BE); S.kart(g, s * b * .09 - b * .085 + yon * b * .015, -b * .075, b * .17, b * .08, b * .03, '#7C93A1', INK, w); });
    S.kart(g, -b * .165, -b * .5, b * .33, b * .32, b * .09, BE, INK, w); g.fillStyle = o.renk; g.fillRect(-b * .165 + w * .5, -b * .3, b * .33 - w, b * .035); S.kart(g, -b * .07 + yon * b * .03, -b * .44, b * .14, b * .085, b * .015, '#5C7484', INK, w * .7); S.daire(g, -b * .035 + yon * b * .03, -b * .398, b * .016, '#8CE0B0'); S.daire(g, b * .03 + yon * b * .03, -b * .398, b * .016, SARI);
    uzuv([[yon * b * .13, -b * .43], [yon * b * .25, -b * .36], [yon * b * .23, -b * .23]], b * .12, BE);
    S.daire(g, 0, hy, R, BE, INK, w); var vx = yon * b * .022, vr = R * .8; S.daire(g, vx, hy, vr, '#5F93AC', INK, w * .85); g.save(); g.beginPath(); g.arc(vx, hy, vr - w * .3, 0, TAU); g.clip();
    S.yuz(g, vx + yon * b * .01, hy + b * .012, b * .128, { tip: o.tip, sac: o.sac, ten: o.ten, ink: INK, bak: o.bak || [yon, 0], agiz: o.agiz, saskin: o.saskin }); if (o.ic) o.ic(vx, hy, vr);
    g.globalAlpha *= .75; g.strokeStyle = '#FFFFFF'; g.lineWidth = Math.max(kal(3, 2), b * .02); g.beginPath(); g.arc(vx, hy, vr * .8, -2.5, -1.95); g.stroke(); g.restore(); g.restore();
  }
  function kask(a) { return [a.x + Math.sin(a.egim || 0) * D.b * .69, D.yer - a.y - Math.cos(a.egim || 0) * D.b * .69]; }
  function degisim() { return A.o.x - A.b.x - 2 * D.b * .24; }     // kaskların arasındaki boşluk
  function ayFon(g) {
    var Y = py(D.yer - 8), w = S.w; gok(g, function (x, y) { return y > Y - 10 || (S.dik ? y < S.ust : y < (S.kisa ? 112 : 170) && x < S.w * .74) || Math.hypot(x - px(D.dx), y - py(D.dy)) < D.dr * G.u * 1.5; });
    // Dünya gökte
    var X = px(D.dx), YY = py(D.dy), r = D.dr * G.u; S.daire(g, X, YY, r, '#3E8FD0'); g.save(); g.beginPath(); g.arc(X, YY, r, 0, TAU); g.clip(); g.fillStyle = '#8CCB9B'; [[-.42, -.4, .4, .24, .5], [.38, -.42, .36, .24, -.3], [.1, .1, .2, .14, .2], [-.12, .56, .3, .28, .2], [.62, .3, .24, .26, 0]].forEach(function (k) { g.beginPath(); g.ellipse(X + k[0] * r, YY + k[1] * r, k[2] * r, k[3] * r, k[4], 0, 7); g.fill(); }); g.fillStyle = 'rgba(255,255,255,.75)'; [[-.1, -.62, .5, .1], [.3, .34, .46, .09], [-.5, .16, .3, .08]].forEach(function (k) { g.beginPath(); g.ellipse(X + k[0] * r, YY + k[1] * r, k[2] * r, k[3] * r, -.2, 0, 7); g.fill(); }); g.fillStyle = 'rgba(9,16,24,.55)'; g.beginPath(); g.arc(X, YY, r * 1.05, -.9, 2.24); g.arc(X - r * .5, YY - r * .4, r * 1.06, 1.9, -.56, true); g.fill(); g.restore(); S.daire(g, X, YY, r, null, INK, Math.max(2, 4 * G.u));
    // yer
    g.fillStyle = '#A7B3BD'; g.strokeStyle = INK; g.lineWidth = Math.max(3, 5 * G.u); g.beginPath(); g.moveTo(-10, S.h + 10); g.lineTo(-10, Y + 4); g.quadraticCurveTo(w * .3, Y - 22 * G.u, w * .55, Y - 4 * G.u); g.quadraticCurveTo(w * .8, Y + 14 * G.u, w + 10, Y - 14 * G.u); g.lineTo(w + 10, S.h + 10); g.closePath(); g.fill(); g.stroke();
    [[.1, .3, 60], [.34, .62, 44], [.6, .36, 74], [.88, .58, 60], [.74, .84, 40]].forEach(function (k) { S.oval(g, w * k[0], Y + (S.h - Y) * k[1] + 6, k[2] * G.u, k[2] * .2 * G.u, 0, '#8B99A5'); });
  }
  function ayCiz(g, dt) {
    fon(g, 'ay', ayFon);
    g.save(); g.translate(G.x, G.y); g.scale(G.u, G.u);
    // zıplayarak yürür, değince iki kask birbirine yaslanır
    var b = A.b, o = A.o, tem = b.temas ? 1 : 0; A.t = (A.t || 0) + dt; b.y += ((b.yur > 0 ? Math.abs(Math.sin(b.yol / 34)) * 17 : 0) - b.y) * Math.min(1, dt * 16); b.yur = Math.max(0, b.yur - dt); if (b.konus > 0) b.konus -= dt; o.duy = Math.max(0, o.duy - dt * .12);
    var parla = tem && b.konus > 0 ? .5 + .5 * Math.sin(A.t * 34) : 0, a = Math.floor(A.t * 7) % 2 === 0;
    [[b.x, '#F0'], [o.x]].forEach(function (q, k) { S.oval(g, q[0], D.yer + 4, D.b * .2, D.b * .042, 0, k || !(kol && kol.acik) ? '#7D8C98' : TUT, INK, kal(4)); });
    astronot(g, o.x, D.yer, D.b, -1, { renk: '#4FA39A', tip: 'uzun', sac: '#3B2417', ten: '#C78B5E', agiz: o.duy > .2 ? 1 : .15, bak: o.duy > .2 ? [-1, 0] : [.5, -.6], el: o.duy > .2,
      ic: function (vx, vy, vr) { if (!(tem && b.konus > 0)) return; dalga(-vr, vy, vr * 2.1, A.t, .95); } });
    astronot(g, b.x, D.yer - b.y, D.b, 1, { renk: PEMBE, tip: 'kivir', sac: '#23180F', ten: TEN, agiz: 1, saskin: b.konus > 0 && a, ic: function (vx, vy, vr) { if (b.konus > 0) dalga(vx + vr * .1, vy + vr * .42, vr * 1.7, A.t, 1); } });
    if (parla) { var k1 = kask(b), k2 = kask(o), mx = (k1[0] + k2[0]) / 2, R = D.b * .24; g.save(); g.globalAlpha = .55 + .45 * parla; g.strokeStyle = SARI; g.lineWidth = kal(7, 4); [[k1[0], k1[1], 0], [k2[0], k2[1], Math.PI]].forEach(function (c) { g.beginPath(); g.arc(c[0], c[1], R, c[2] - .75, c[2] + .75); g.stroke(); }); g.restore(); }
    if (A.soru > 0) { var qx = o.x + D.b * .06, qy = D.yer - D.b * 1.13; g.save(); g.globalAlpha = Math.min(1, A.soru * 3); S.daire(g, qx, qy, D.b * .095, '#FFFFFF', INK, kal(4)); S.daire(g, qx - D.b * .075, qy + D.b * .115, D.b * .025, '#FFFFFF', INK, kal(3, 1.6)); S.yaz(g, '?', qx, qy + D.b * .006, D.b * .14, 'center', INK); g.restore(); A.soru -= dt; }
    g.restore();
    function dalga(x, y, m, t, al) { g.strokeStyle = '#FFFFFF'; g.lineWidth = kal(4, 2.4); for (var j = 0; j < 3; j++) { var u = ((t * 1.7 + j / 3) % 1); g.globalAlpha = al * (1 - u * .8); g.beginPath(); g.arc(x, y, m * (.12 + u * .9), 0, TAU); g.stroke(); } g.globalAlpha = 1; }
  }

  /* ---- 4. adım: üç yol, tek vuruş. Süratlerin oranı gerçek ---- */
  var Y3 = null, MAD = [['hava', 'Hava', 340], ['su', 'Su', 1480], ['demir', 'Demir', 5100]], ILK = .5;      // demiri geçmesi ILK saniye sürsün
  function yolKur() {
    var r = S.rasgele(17), L = D.y1 - D.y0; Y3 = { t: -1, vur: 0, duy: [0, 0, 0], vardi: [0, 0, 0], N: [[], [], []], sars: 0 };
    [[38, .8], [17, .45], [15.5, 0]].forEach(function (q, k) { var n = Math.round(L / q[0]), m = Math.max(2, Math.round((D.yh - 14) / q[0])), a, b; for (a = 0; a < n; a++) for (b = 0; b < m; b++) Y3.N[k].push([(a + .5 + (r() - .5) * q[1]) * L / n, 7 + (b + .5 + (r() - .5) * q[1]) * (D.yh - 14) / m]); });
  }
  var DEN = [44, 30, 26];                                           // dalganın yarı eni
  function varis(k) { return ILK * 5100 / MAD[k][2]; }
  function yolY(k) { return D.yy + k * (D.yh + D.ya); }
  function yolCiz(g, dt) {
    if (Y3.vur > 0) { Y3.vur += dt * 5.5; if (Y3.vur >= 2 && Y3.t < 0) { Y3.t = 0; Y3.sars = 1; } if (Y3.vur > 3) Y3.vur = 0; } Y3.sars *= Math.exp(-dt * 7);
    if (Y3.t >= 0) { Y3.t += dt; MAD.forEach(function (m, k) { if (!Y3.vardi[k] && Y3.t >= varis(k)) { Y3.vardi[k] = 1; Y3.duy[k] = 1; S.ses.davul({ guc: .42 }); if (G.vardi) G.vardi(k); } }); }
    var w = kal(5), L = D.y1 - D.y0; fon(g, 'yol' + G.u + ' ' + G.y, function (g) { g.fillStyle = KAGIT; g.fillRect(0, 0, S.w, S.h); zemin(g, D.yer); g.save(); g.translate(G.x, G.y); g.scale(G.u, G.u); g.lineCap = g.lineJoin = 'round'; [0, 1, 2].forEach(function (k) { yol(g, k, -999, -1e4, 1e4); S.yaz(g, MAD[k][1].toLocaleLowerCase('tr'), D.y0 + 4, yolY(k) - D.boy * .74, kal(D.boy, 12.7), 'left', YAZI); }); g.restore(); });
    g.save(); g.translate(G.x, G.y); g.scale(G.u, G.u); g.lineCap = g.lineJoin = 'round';
    MAD.forEach(function (m, k) {
      var y = yolY(k), on = Y3.t < 0 ? -999 : Y3.t / varis(k) * L, en = DEN[k]; if (on > -200 && on < L + 120) yol(g, k, on, on - en * 3, on + en * 3);
      Y3.duy[k] *= Math.exp(-dt * 1.1); kulak(g, D.kx, y + D.yh / 2, D.kb, 1, Y3.duy[k]);
      if (tahmin === m[0]) S.bayrak(g, D.y1 - 26, y - 1, D.bb, -1, YAZI);
    });
    function yol(g, k, on, x0, x1) {                              // k. yolun x0 ile x1 arası; on: dalganın yeri
      var y = yolY(k), en = DEN[k], gen = [17, 9, 6.500][k], r = [4.6, 5.200, 5][k], renk = [['#40596A', '#BFE0EE'], ['#2E6FA8', '#BFE3FF'], ['#7F8E99', '#E6EDF1']][k]; g.save(); g.beginPath(); g.rect(D.y0 + x0, y - w, x1 - x0, D.yh + 2 * w); g.clip();
      S.kart(g, D.y0, y, L, D.yh, k === 2 ? 7 : 14, renk[0], INK, w); g.save(); S.kartYolu(g, D.y0 + 2, y + 2, L - 4, D.yh - 4, 12); g.clip();
      if (on > -200 && on < L + 120) { var h = g.createLinearGradient(D.y0 + on - en * 2.4, 0, D.y0 + on + en * 2.4, 0); h.addColorStop(0, 'rgba(255,210,94,0)'); h.addColorStop(.5, 'rgba(255,226,140,.62)'); h.addColorStop(1, 'rgba(255,210,94,0)'); g.fillStyle = h; g.fillRect(D.y0 + on - en * 2.4, y, en * 4.8, D.yh); }
      g.fillStyle = renk[1]; g.beginPath(); Y3.N[k].forEach(function (p) { if (p[0] < x0 - 12 || p[0] > x1 + 12) return; var q = (p[0] - on) / en, X = D.y0 + p[0] + gen * Math.exp(-q * q), YY = y + p[1]; g.moveTo(X + r, YY); g.arc(X, YY, r, 0, TAU); }); g.fill(); g.restore(); S.kart(g, D.y0, y, L, D.yh, k === 2 ? 7 : 14, null, INK, w); g.restore();
    }
    // üç yola birden değen levha ve tokmak
    var sx = D.y0 - 20 + Y3.sars * 5 * Math.sin(S.t * 60), y0 = yolY(0) - 6, y1 = yolY(2) + D.yh + 6; S.kart(g, sx, y0, 16, y1 - y0, 6, '#D9A860', INK, w);
    var P = [D.tx, D.yer - 14], TL = D.tl, ac = Math.asin((D.y0 - 20 - D.tb - D.tx) / TL), q = Y3.vur < 1 ? S.yumusak(Y3.vur) * -.55 : Y3.vur < 2 ? -.55 + 1.55 * Math.pow(Y3.vur - 1, 2) : 3 - Y3.vur, a = S.ara(ac - D.ta * RAD, ac, q), uc = [P[0] + Math.sin(a) * TL, P[1] - Math.cos(a) * TL];      // q: 1 levhaya değdiği an
    S.kart(g, P[0] - 24, P[1] - 10, 48, D.yer - P[1] + 10, 5, '#7C93A1', INK, w); sap(g, P[0], P[1], uc[0], uc[1]); S.daire(g, P[0], P[1], 7, INK); S.daire(g, uc[0], uc[1], D.tb, '#A9B8C2', INK, w); g.restore();
  }

  /* ---- 5. adım: Güneş'te patlama, Dünya'da kulak kabartan çocuk ---- */
  var SAC_ = []; for (i = 0; i < 34; i++) SAC_.push([r0(), r0(), r0()]);          // savrulan parçalar
  function gunesCiz(g, dt) {
    var t2 = S.az ? 0 : S.t, X = D.gx * S.w, Y = S.dik ? S.ust + D.gr * .86 : S.h * D.gy, R = S.dik ? D.gr : S.h * D.gr, ex = D.ex * S.w, er = S.dik ? Math.min(62, (S.h - S.altta - S.ust - 14) / 3.8) : S.h * .115, ey = S.dik ? S.h - S.altta - 8 - er : S.h * .8, t = S.az ? 1.1 : S.t % 5.2, w = Math.max(3, R * .02), k;
    fon(g, 'gunes', function (g) { gok(g, function (x, y) { return Math.hypot(x - X, y - Y) < R * 1.5 || Math.hypot(x - ex, y - ey) < er * 1.1 || (S.dik ? y < S.ust || y > S.h - S.altta : x < S.w * .43 && (y < S.h * .55 || y > S.h - (S.kisa ? 140 : 112))); }); });
    S.daire(g, X, Y, R * 1.28, 'rgba(255,201,60,.1)'); S.daire(g, X, Y, R * 1.13, 'rgba(255,201,60,.2)');
    // fışkıran madde: ilmek gibi yükselir, sonra uzaya savrulur
    var yon = Math.atan2(ey - er * 1.5 - Y, ex - X), at = S.sinir((t - 1.2) / 3.2, 0, 1), il = S.yumusak(t / 1.2) * (1 - S.yumusak((t - 1.5) / 1)); g.lineCap = 'round';
    if (at > 0 && at < 1) for (k = 0; k < 34; k++) { var q = SAC_[k], rr = R * (1.12 + at * (.5 + 1.05 * q[1])), aa = yon + (q[0] - .5) * (.62 + at * .5); g.globalAlpha = Math.pow(1 - at, .9); S.daire(g, X + Math.cos(aa) * rr, Y + Math.sin(aa) * rr, R * (.02 + .034 * q[2]) * (1 - at * .5), k % 3 ? '#F58FA9' : '#FFE7A0'); } g.globalAlpha = 1;
    [[yon, .27, .15 + .3 * il], [yon + .86, .15, .1 + .035 * Math.sin(t2 * .8)], [yon - .98, .13, .085 + .03 * Math.cos(t2 * .7)]].forEach(function (q, n) { var h = R * q[2], e = q[1], u = R * .97; [[n ? .062 : .1, '#D9486A'], [n ? .026 : .044, '#FBC3D0']].forEach(function (c) { g.strokeStyle = c[1]; g.lineWidth = R * c[0]; g.beginPath(); g.moveTo(X + Math.cos(q[0] - e) * u, Y + Math.sin(q[0] - e) * u); g.bezierCurveTo(X + Math.cos(q[0] - e * 1.35) * (R + h * 1.38), Y + Math.sin(q[0] - e * 1.35) * (R + h * 1.38), X + Math.cos(q[0] + e * .95) * (R + h * 1.3), Y + Math.sin(q[0] + e * .95) * (R + h * 1.3), X + Math.cos(q[0] + e) * u, Y + Math.sin(q[0] + e) * u); g.stroke(); }); });
    S.daire(g, X, Y, R, '#FFC93C'); g.save(); g.beginPath(); g.arc(X, Y, R, 0, TAU); g.clip(); S.daire(g, X + R * .1, Y + R * .06, R * .86, '#FFD866'); [[-.52, .3, .1, .06], [-.3, .42, .06, .04], [-.44, -.34, .08, .05], [.02, -.1, .07, .045]].forEach(function (q) { S.oval(g, X + q[0] * R, Y + q[1] * R, q[2] * R, q[3] * R, .3, '#C98B1E'); }); if (t > .9 && t < 1.7) { var pa = 1 - Math.abs(t - 1.25) / .45; if (pa > 0) { g.globalAlpha = pa; var fx = X + Math.cos(yon) * R * .95, fy = Y + Math.sin(yon) * R * .95; S.daire(g, fx, fy, R * .3, 'rgba(255,255,255,.55)'); S.daire(g, fx, fy, R * .16, '#FFFFFF'); } } g.restore(); if (t > .9 && t < 1.7) { var pb = 1 - Math.abs(t - 1.25) / .45; if (pb > 0) { g.save(); g.globalAlpha = pb; g.strokeStyle = '#FFF6D8'; for (k = 0; k < 9; k++) { var ag = yon - 1.25 + k * 2.5 / 8, u1 = R * (k % 2 ? .4 : .58) * (.55 + .45 * pb), cx = X + Math.cos(yon) * R * .95, cy = Y + Math.sin(yon) * R * .95; g.lineWidth = R * .022; g.beginPath(); g.moveTo(cx + Math.cos(ag) * R * .2, cy + Math.sin(ag) * R * .2); g.lineTo(cx + Math.cos(ag) * u1, cy + Math.sin(ag) * u1); g.stroke(); } g.restore(); } } S.daire(g, X, Y, R, null, INK, w);
    // Dünya, üstünde kulak kabartan çocuk
    S.daire(g, ex, ey, er, '#3E8FD0'); g.save(); g.beginPath(); g.arc(ex, ey, er, 0, TAU); g.clip(); g.fillStyle = '#8CCB9B'; [[-.42, -.3, .4, .26, .5], [.4, -.5, .4, .3, -.3], [.1, .16, .2, .14, .2], [-.2, .6, .34, .28, .2], [.66, .3, .24, .26, 0], [0, -.98, .7, .2, 0]].forEach(function (q) { g.beginPath(); g.ellipse(ex + q[0] * er, ey + q[1] * er, q[2] * er, q[3] * er, q[4], 0, 7); g.fill(); }); g.restore(); S.daire(g, ex, ey, er, null, INK, Math.max(3, er * .06));
    var b = er * 1.75; S.cocuk(g, ex, ey - er * .96, b, { ink: INK, tip: 'topuz', ust: '#4FA39A', alt: '#5B4A8C', sac: SAC, bak: [1, -.6], agiz: -.1, el: [[-.25, .43], [.2, .86]], dirsek: 1 });
  }

  /* ---- yerleşim ---- */
  var KUTU = {
    fanus: function () { return S.dik ? { w: 440, h: 500, jx: 236, jw: 190, hx: 58, hy: 304, hr: 40, px: 400, pw: 44, ph: 130, ust: 100, masa: 486, cy: 356, cr: 50, bay: 78, vx: 354, vr: 17 } : { w: 720, h: 500, jx: 372, jw: 240, hx: 86, hy: 300, hr: 58, px: 652, pw: 56, ph: 142, ust: 92, masa: 486, cy: 344, cr: 62, bay: 74, vx: 562, vr: 24 }; },
    davul: function () { return S.dik ? { w: 430, h: 420, d0: 112, d1: 166, dy: 214, dr: 106, hs: 340, h0: 60, h1: 372, ar: 25, tr: 4.8, gec: 1.1, gen: 7.6, hx: 382, hy: 226, hr: 32, yer: 410, p: [46, 386], L: 0, kr: 21, a0: 17 * RAD, am: 30 * RAD } : { w: 1180, h: 400, d0: 172, d1: 268, dy: 196, dr: 122, hs: 1022, h0: 20, h1: 372, ar: 27, tr: 5.6, gec: 1.6, gen: 22, hx: 1096, hy: 214, hr: 56, yer: 392, p: [66, 366], L: 0, kr: 27, a0: 30 * RAD, am: 52 * RAD }; },
    ay: function () { return S.dik ? { w: 400, h: 430, b: 262, yer: 416, x0: 82, xo: 300, dx: 200, dy: 40, dr: 32 } : { w: 1100, h: 400, b: 296, yer: 392, x0: 250, xo: 830, dx: 985, dy: 24, dr: 46 }; },
    yol: function () { return S.dik ? { w: 420, h: 420, y0: 104, y1: 364, yy: 40, yh: 74, ya: 46, yer: 410, boy: 21, kx: 394, kb: 50, bb: 42, tx: 72, tl: 158, tb: 20, ta: 9 } : { w: 1180, h: 400, y0: 204, y1: 1086, yy: 34, yh: 78, ya: 45, yer: 392, boy: 26, kx: 1132, kb: 74, bb: 40, tx: 116, tl: 186, tb: 29, ta: 22 }; },
    gunes: function () { return S.dik ? { w: 400, h: 420, gx: .93, gr: S.h * .15, ex: .27 } : { w: 700, h: 500, gx: .91, gy: .49, gr: .34, ex: .556 }; }
  };
  function yerles() {
    D = KUTU[sahne](); var tam = !S.dik && sahne !== 'fanus' && sahne !== 'gunes', x0, x1, y0, y1; document.body.classList.toggle('sutun', !tam);
    if (S.dik) { x0 = 10; x1 = S.w - 10; y0 = S.ust + 4; y1 = S.h - S.altta - 6; } else if (tam) { x0 = S.sol * .6; x1 = S.w - S.sol * .6; y0 = S.kisa ? 115 : S.ust - 6; y1 = S.h - (S.kisa ? 56 : 92); } else if (S.kisa) { x0 = S.w * .43; x1 = S.w - 16; y0 = 48; y1 = S.h - 16; } else { x0 = S.w * .434; x1 = S.w - 34; y0 = 60; y1 = S.h - 34; }
    G.u = Math.min((x1 - x0) / D.w, (y1 - y0) / D.h, 1.9); G.x = (x0 + x1 - D.w * G.u) / 2; G.y = S.dik ? y0 + (y1 - y0 - D.h * G.u) * .6 : y1 - D.h * G.u;
    if (sahne === 'davul') { var c = [D.d0 - 9 - D.kr, D.dy]; D.L = Math.hypot(c[0] - D.p[0], c[1] - D.p[1]); D.vur = Math.atan2(c[1] - D.p[1], c[0] - D.p[0]); if (!Z || Z.X !== D.hs - D.d1) havaKur(); }
    if (sahne === 'yol' && (!Y3 || Y3.L !== D.y1)) { var e = Y3; yolKur(); Y3.L = D.y1; if (e) { Y3.t = e.t; Y3.vardi = e.vardi; } }
    if (sahne === 'ay' && A) { var k = (A.b.x - A.x0) / (A.xc - A.x0); A.o.x = D.xo; A.x0 = D.x0; A.xc = D.xo - 2 * D.b * .24; A.b.x = S.ara(A.x0, A.xc, k); }
    if (kol) kol.duzelt(); if (G.vana) G.vana.duzelt();
  }
  function ciz(g, dt) { g.fillStyle = KAGIT; g.fillRect(0, 0, S.w, S.h); if (G.bak) G.bak(dt); ({ fanus: fanusCiz, davul: davulCiz, ay: ayCiz, yol: yolCiz, gunes: gunesCiz })[sahne](g, dt); }
  function sifirla(s) { sahne = s; tahmin = null; kol = null; Z = Y3 = A = null; G.bak = G.vana = G.doldu = G.vurdu = G.vardi = null; }

  var adimlar = [
    /* 1. Havayı boşalt */
    { iki: true, gir: function () {
        sifirla('fanus'); fanusYeni(); yerles(); var self = this, durum = 0;
        S.de('Çalar saatin çevresindeki havayı boşaltırsak sesi nasıl olur?'); S.secenek(['Aynı kalır', 'Güçlenir', 'Kısılır'], sec);
        function sec(n) {
          tahmin = ['aynı kalır', 'güçlenir', 'kısılır'][n]; durum = 1; F.sesli = true; F.hep = false; F.kac = 3; F.cal = 0; F.ara = .12; S.dugmeSayisi(1); S.de('Tahminin bayrakta. Şimdi havayı boşalt.', 'Turuncu kolu aşağı yukarı çek.');
          kol = S.tut({ ad: 'Pompa kolu', cap: 96, cek: function (x, y) { cek((py2(y) - pkol(0)) / (pkol(1) - pkol(0))); }, tus: function (dx, dy) { cek(F.pompa + (dy || dx) * .25); } }); kol.duzelt = function () { kol.yer(px(D.px), py(pkol(F.pompa))); }; kol.duzelt();
          G.vana = S.sec('Vanayı aç', ac); G.vana.duzelt = function () { var r = Math.max(32, 38 * G.u); G.vana.yer(px(D.vx) - r, py(D.masa - 34) - r, 2 * r, 2 * r); G.vana.el.style.borderRadius = '50%'; }; G.vana.duzelt(); vanaGoster(false);
          self.ileri = function () { if (durum === 1) S.yuru(0, 9, 3000, function (s) { var q = s % 2; if (durum === 1) cek(q < 1 ? q : 2 - q); }); return true; };
        }
        function py2(y) { return (y - G.y) / G.u; }
        function vanaGoster(b) { F.vanaVar = b; G.vana.el.style.display = b ? '' : 'none'; }
        function cek(k) { k = S.sinir(k, 0, 1); if (durum !== 1) return; if (k > F.pompa) F.hava = Math.max(0, F.hava - (k - F.pompa) * .26); if (Math.abs(k - F.pompa) > .002) F.kac = Math.max(F.kac, 2); F.pompa = k; kol.duzelt(); if (F.hava < .012) { F.hava = 0; durum = 2; bosaldi(); } }
        function bosaldi() { kol.goster(false); F.hep = true; if (F.cal <= 0) F.ara = 0; else F.cal = Math.max(F.cal, 1); S.sonra(1500, function () { S.de(tahmin === 'kısılır' ? 'Bildin. Çekiç hâlâ vuruyor ama sesi gelmiyor!' : 'Çekiç hâlâ vuruyor ama sesi gelmiyor!', 'Vanayı aç, hava geri dolsun.'); vanaGoster(true); S.devam(); }); }
        function ac() { if (F.akis || durum !== 2) return; durum = 3; F.akis = true; F.hep = false; F.kac = 4; if (F.cal <= 0) F.ara = 0; else { F.cal = .01; } G.vana.el.style.display = 'none'; }
        G.doldu = function () { S.sonra(700, function () { S.de('Hava dönünce ses de döndü.', 'Sesi kulağa hava taşıyormuş.'); vanaGoster(false); kol.goster(true); F.pompa = 0; kol.duzelt(); durum = 1; }); };
        this.ileri = function () { sec(2); };
      } },
    /* 2. Titreşim taneden taneye geçer */
    { gir: function () {
        sifirla('davul'); yerles(); var bitti = false, vurdu = false; S.de('Davulun sesini kulağa ne taşıyor?', 'Tokmağı çek, bırak. Sarı taneciği izle.');
        kol = S.tut({ ad: 'Tokmak', cap: 88, basla: function () { if (tok.hal !== 'vur') { tok.hal = 'tut'; } }, cek: function (x, y) { var q = Math.atan2((y - G.y) / G.u - D.p[1], (x - G.x) / G.u - D.p[0]), a = D.vur - q; if (a > Math.PI) a -= TAU; if (a < -Math.PI) a += TAU; if (tok.hal === 'tut') tok.a = S.sinir(a, 4 * RAD, D.am); }, birak: birak, tus: function (dx, dy) { if (tok.hal !== 'vur') { tok.hal = 'tut'; tok.a = S.sinir(tok.a + (dx || dy) * -5 * RAD, 4 * RAD, D.am); } }, gir: birak });
        kol.duzelt = function () { var P = tokYer(tok.a); kol.yer(px(P[0]), py(P[1])); }; kol.duzelt(); G.bak = function () { if (!kol.tutuldu || tok.hal === 'tut') kol.duzelt(); };
        function birak() { if (tok.hal === 'vur') return; if (tok.a < 12 * RAD) tok.a = 12 * RAD; vur(S.sinir((tok.a - D.a0) / (D.am - D.a0), 0, 1)); }
        G.vurdu = function () { if (vurdu) return; vurdu = true; S.sonra((D.gec + 1.75) * 1000, function () { if (bitti) return; bitti = true; S.de('Kulağa tanecik gitmedi, titreşim gitti.', 'Her tanecik sallandı, yanındakini itti.'); S.devam(); }); };
        this.ileri = function () { if (!vurdu && tok.hal !== 'vur') { tok.hal = 'tut'; S.yuru(tok.a, D.am * .92, 650, function (a) { if (tok.hal === 'tut') tok.a = a; }, birak); } return true; };
      } },
    /* 3. Görev: havasız yerde sesini duyur */
    { gir: function () {
        sifirla('ay'); A = { b: { x: 0, y: 0, yol: 0, yur: 0, konus: 0, temas: false }, o: { x: 1, duy: 0 }, x0: 0, xc: 1, soru: 0 }; yerles(); var bitti = false, mesgul = false, kac = 0;
        S.de('Telsiz bozuldu. Arkadaşına sesini duyur.', 'Ay’da hava yok.');
        kol = S.tut({ ad: 'Astronot', cap: 120, cek: function (x) { koy((x - G.x) / G.u); }, tus: function (dx, dy) { koy(A.b.x + (dx || -dy) * 26); hazir(); }, birak: hazir }); kol.duzelt = function () { kol.yer(px(A.b.x), py(D.yer - D.b * .36)); kol.el.style.width = kol.el.style.height = Math.max(76, D.b * .5 * G.u) + 'px'; kol.el.style.margin = -Math.max(38, D.b * .25 * G.u) + 'px 0 0 ' + -Math.max(38, D.b * .25 * G.u) + 'px'; }; kol.duzelt(); S.dugme('Seslen', seslen);
        function koy(x) { if (bitti || mesgul) return; x = S.sinir(x, A.x0 - 30, A.xc); if (A.xc - x < 22) x = A.xc; var d = Math.abs(x - A.b.x); if (d < .01) return; A.b.yol += d; A.b.yur = .16; A.b.x = x; A.b.temas = x === A.xc; A.b.oyna = (A.b.oyna || 0) + d; kol.duzelt(); }
        function hazir() { if (!bitti && !mesgul && (A.b.oyna > 14 || A.b.temas)) S.dugme('Seslen', seslen); }
        function seslen() {
          if (bitti || mesgul) return; mesgul = true; S.dugme(null); A.b.konus = 1.7; A.b.oyna = 0; A.soru = 0;
          if (A.b.temas) { bitti = true; kol.goster(false); S.sonra(650, function () { A.o.duy = 1; S.ses.tel(247, { guc: .28, sure: .45 }); S.ses.tel(330, { guc: .28, sure: .6, gecik: .26 }); G.bak = function () { A.o.duy = 1; }; }); S.sonra(1900, function () { S.de('Duydu! Ses kaskların camından geçti.', 'Ay’a ilk gidenlerin yedek planı da buydu.'); S.devam(); }); }
          else S.sonra(1500, function () { kac++; A.soru = 2.6; S.de('Duymadı. Arada titreşecek bir şey yok.', kac < 2 ? 'Arkadaşına yaklaş, yine dene.' : 'Kasklarınız birbirine değse?'); mesgul = false; });
        }
        this.ileri = function () { if (!bitti && !mesgul) S.yuru(A.b.x, A.xc, 1500, koy, hazir); return true; };
      } },
    /* 4. Adını koy: ortam. Üç yolda ses yarışı */
    { iki: true, gir: function () {
        sifirla('yol'); yerles(); var self = this, bitti = false; S.de('Üçüne aynı anda vuracağız. Ses en önce hangisinden gelir?'); S.secenek(['Hava', 'Su', 'Demir'], sec);
        function sec(n) { tahmin = MAD[n][0]; S.dugmeSayisi(1); S.de('Bayrak tahmininde. Bakalım öyle mi?', 'Sesi çok ağır çekimde göreceksin.'); S.dugme('Vur', at); self.ileri = null; }
        function at() { S.dugme(null); if (Y3.vur || Y3.t >= 0) return; Y3.vur = .01; self.ileri = function () { return true; }; }
        G.vardi = function (k) { if (k === 1 && !bitti) { bitti = true; S.sonra(650, function () { S.de((tahmin === 'demir' ? 'Bildin: ' : '') + 'Demirde en hızlı, havada en yavaş.', 'Ses katıda, sıvıda, gazda yayılır; boşlukta yayılmaz.'); S.devam(); }); } };
        this.ileri = function () { sec(2); };
      } },
    /* 5. Son soru */
    { son: true, gir: function () {
        sifirla('gunes'); yerles(); S.de('Güneş’te dev patlamalar oluyor. Neden sesini hiç duymuyoruz?', 'Yanındakiyle konuş. Işığı nasıl geliyor?');
        S.bitir({ devam: [{ ad: 'Havayı azalt, dinle', baslik: 'PhET: Ses Dalgaları', phet: 'https://phet.colorado.edu/sims/html/sound-waves/latest/sound-waves_tr.html?screens=5' }] });
      } }
  ];
  S.kur({ sutun: true, kagit: KAGIT, yazi: YAZI, altyazi: YAZI, odak: YAZI, yerles: yerles, ciz: ciz, adimlar: adimlar });
  window.__D = { G: G, D: function () { return D; }, F: function () { return F; }, tok: function () { return tok; }, Z: function () { return Z; }, A: function () { return A; }, Y3: function () { return Y3; }, varis: varis, px: px, py: py, sari: function () { return Z.yer(Z.X * .5); } };
})();

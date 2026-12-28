// başlık: Yarasa karanlıkta duvarı nasıl bulur?
// araç
(function () {
  'use strict';
  var KAGIT = '#150F21', YAZI = '#F4F0FB', INK = '#07040D', TUT = '#FF7033', KAYA = '#2F2547', KENAR = '#8E7AC6', TUY = '#A98CDF', KANAT = '#7359B0', KANAT2 = '#5A448F', PEMBE = '#F2B8C9', SES = '#A6EDF7', DONEN = '#FFD25E', PARLAK = '#DDD1FF', KREM = '#F3E6C0', TEN = '#E9B48C';
  var TAU = Math.PI * 2, G = { u: 1, x: 0, y: 0 }, D = {}, sahne = 'magara', tahmin = null, kol = null, secki = null, Y = null, SESLER = [], i;
  var px = function (x) { return G.x + x * G.u; }, py = function (y) { return G.y + y * G.u; }, kal = function (k, en) { return Math.max(k, (en || 2.4) / G.u); };
  S.ses.dugme();

  /* ---- mağara duvarı: köşeleri verilen çizgi yumuşatılır, sonra kaya gibi pürüzlenir ---- */
  function yumusat(L, n) { while (n--) { var K = [], j; for (j = 0; j < L.length; j++) { var a = L[j], b = L[(j + 1) % L.length]; K.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); } L = K; } return L; }
  function puruz(L, adim, gen, tohum) {
    var r = S.rasgele(tohum), K = [], j, k; for (j = 0; j < L.length; j++) { var a = L[j], b = L[(j + 1) % L.length], dx = b[0] - a[0], dy = b[1] - a[1], u = Math.hypot(dx, dy) || 1, n = Math.max(1, Math.round(u / adim)); for (k = 0; k < n; k++) { var s = (r() - .5) * 2 * gen; K.push([a[0] + dx * k / n - dy / u * s, a[1] + dy * k / n + dx / u * s]); } } return K;
  }
  function koridor(M, h) {                                        // orta çizgisi verilen tünelin iki yanı
    var sol = [], sag = [], n = M.length, j, yon = function (a, b) { var u = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / u, (b[1] - a[1]) / u]; };
    for (j = 0; j < n; j++) { var d1 = yon(M[Math.max(0, j - 1)], M[Math.max(1, j)]), d2 = yon(M[Math.min(n - 2, j)], M[Math.min(n - 1, j + 1)]), k = 1 + d1[0] * d2[0] + d1[1] * d2[1], nx = -(d1[1] + d2[1]) * h / k, ny = (d1[0] + d2[0]) * h / k, e = j === 0 ? -h : j === n - 1 ? h : 0; sol.push([M[j][0] + nx + d1[0] * e, M[j][1] + ny + d1[1] * e]); sag.push([M[j][0] - nx + d1[0] * e, M[j][1] - ny + d1[1] * e]); }
    return sol.concat(sag.reverse());
  }

  /* ---- ses: her yana giden ışınlar, ilk çarptığı duvardan geri döner. Varış anı uzaklıktan çıkar ---- */
  function yolla(x, y, c, o) {
    o = o || {}; var N = o.n || 220, P = { x: x, y: y, t: 0, c: c, n: N, d: [], X: [], Y: [], v: [], son: 0, az: o.az, gorun: o.gorun, sessiz: o.sessiz, soluk: o.soluk || 1.1 }, a, j;
    for (a = 0; a < N; a++) { var q = a * TAU / N, dx = Math.cos(q), dy = Math.sin(q), en = 1e9; for (j = 0; j < D.L.length; j++) { var A = D.L[j], B = D.L[(j + 1) % D.L.length], ex = B[0] - A[0], ey = B[1] - A[1], K = dx * ey - dy * ex; if (K > -1e-9 && K < 1e-9) continue; var t = ((A[0] - x) * ey - (A[1] - y) * ex) / K; if (t <= .001 || t >= en) continue; var s = ((A[0] - x) * dy - (A[1] - y) * dx) / K; if (s >= 0 && s <= 1) en = t; } if (D.uzak && en > D.uzak) { P.d.push(1e9); P.X.push(1e9); P.Y.push(1e9); P.v.push(2); continue; } P.d.push(en); P.X.push(x + dx * en); P.Y.push(y + dy * en); P.v.push(0); P.son = Math.max(P.son, en); }
    if (o.dik) { P.dik = [x - duvara(-1), duvara(1) - x]; P.geldi = [0, 0]; for (a = 0; a < N; a++) P.v[a] = 2; }      // yalnız tam karşıdan dönen güçlü parça izlenir
    SESLER.push(P); return P;
  }
  function sesAdim(dt) {
    SESLER.forEach(function (P) {
      P.t += dt; if (P.dik) [0, 1].forEach(function (yan) { if (!P.geldi[yan] && P.t >= 2 * P.dik[yan] / P.c) { P.geldi[yan] = 1; Y.duy[yan] = 1; if (P.vardi) P.vardi(yan); } }); for (var a = 0; a < P.n; a++) { var T = P.d[a] / P.c; if (P.v[a] < 1 && P.t > T) { var u = Math.hypot(P.X[a] - Y.x, P.Y[a] - Y.y - D.ag); P.v[a] = Math.min(1, (P.t - T) * P.c / Math.max(1, u)); if (P.v[a] >= 1) { var yan = P.X[a] < Y.x ? 0 : 1, k = P.az ? .04 : .075; Y.duy[yan] = Math.min(1, Y.duy[yan] + k); } } }
    });
    SESLER = SESLER.filter(function (P) { return P.t < 2 * P.son / P.c + P.soluk * 3.4; }); i = Math.exp(-dt * (D.sonme || 3.4)); Y.duy[0] *= i; Y.duy[1] *= i;
  }
  function sesCiz(g) {
    g.lineCap = g.lineJoin = 'round';
    SESLER.forEach(function (P) {
      var r = P.c * P.t, a, j, k, SEV = P.az ? 5 : 7, L = [], C = [], al = P.az ? .6 : 1; for (k = 0; k < SEV; k++) { L.push([]); C.push([]); }
      // çarptığı yer bir an parlar
      for (a = 0; a < P.n; a++) { j = (a + 1) % P.n; var T = P.t - Math.max(P.d[a], P.d[j]) / P.c; if (T <= 0 || P.gizli) continue; var b = Math.min(1, T / .04) * Math.exp(-T / P.soluk); if (b < (P.az ? .1 : .05) || Math.hypot(P.X[a] - P.X[j], P.Y[a] - P.Y[j]) > D.kop) continue; k = Math.min(SEV - 1, Math.floor(b * SEV)); L[k].push(a, j); }
      L.forEach(function (Q, k) { if (!Q.length) return; var b = (k + .6) / SEV; g.beginPath(); for (j = 0; j < Q.length; j += 2) { if (!j || Q[j] !== Q[j - 1]) g.moveTo(P.X[Q[j]], P.Y[Q[j]]); g.lineTo(P.X[Q[j + 1]], P.Y[Q[j + 1]]); } g.strokeStyle = PARLAK; (P.az ? [[15, .2], [5, 1]] : [[24, .1], [12, .26], [5, 1]]).forEach(function (c) { g.globalAlpha = b * c[1] * al; g.lineWidth = kal(c[0], c[0] * .5); g.stroke(); }); g.beginPath(); for (j = 0; j < Q.length; j += 2) if (Q[j] % 4 === 0) { a = Q[j]; var ux = (P.X[a] - P.x) / P.d[a], uy = (P.Y[a] - P.y) / P.d[a], m = 13 + (a * 7) % 15; g.moveTo(P.X[a] + ux * 9, P.Y[a] + uy * 9); g.lineTo(P.X[a] + ux * m, P.Y[a] + uy * m); } g.globalAlpha = b * .5 * al; g.lineWidth = kal(3, 1.4); g.stroke(); });
      // giden ses
      if (r < P.son) { var gor = P.gorun ? S.sinir(1.35 - r / P.gorun, 0, 1) : 1, on = false; if (gor > .01) { g.beginPath(); for (a = 0; a <= P.n; a++) { j = a % P.n; var q = j * TAU / P.n, yy = P.y + Math.sin(q) * r; if (P.d[j] > r && !(D.uzak && py(yy) < S.ust - 6 && (S.dik || px(P.x + Math.cos(q) * r) < S.w * .43))) { g[on ? 'lineTo' : 'moveTo'](P.x + Math.cos(q) * r, yy); on = true; } else on = false; } g.strokeStyle = SES; [[13, .22], [4.6, .95]].forEach(function (c) { g.globalAlpha = c[1] * gor * al / (1 + r / 520); g.lineWidth = kal(c[0], c[0] * .5); g.stroke(); }); } }
      // geri dönen ses
      var son = null, QX = [], QY = []; for (j = 0; j < P.n; j++) { var v = P.v[j]; if (v > 0 && v < 1) { QX.push(S.ara(P.X[j], Y.x, v)); QY.push(S.ara(P.Y[j], Y.y + D.ag, v)); } else { QX.push(null); QY.push(null); } } g.beginPath();
      for (a = 0; a <= P.n; a++) { j = a % P.n; if (QX[j] === null) { son = null; continue; } var X = 0, Z = 0, n = 0; for (k = -3; k <= 3; k++) { var i2 = (j + k + P.n) % P.n; if (QX[i2] !== null && Math.hypot(QX[i2] - QX[j], QY[i2] - QY[j]) < D.kop) { X += QX[i2]; Z += QY[i2]; n++; } } X /= n; Z /= n; if (P.gorun && Math.hypot(X - Y.x, Z - Y.y) > P.gorun) { son = null; continue; } g[son && Math.hypot(son[0] - X, son[1] - Z) < D.kop ? 'lineTo' : 'moveTo'](X, Z); son = [X, Z]; } g.strokeStyle = DONEN; [[11, .2], [4, .9]].forEach(function (c) { g.globalAlpha = c[1] * al; g.lineWidth = kal(c[0], c[0] * .5); g.stroke(); });
      if (P.dik) P.dik.forEach(function (u, yan) { var kl = 2 * u - r, gr = P.gorun ? S.sinir((P.gorun - kl) / (P.gorun * .3), 0, 1) : 1; if (kl <= 0 || kl >= u || !gr) return; var m = yan ? Math.PI : 0, an = Math.asin(Math.min(1, D.b * 1.25 / r)); [[16, .2], [6, 1]].forEach(function (c) { g.globalAlpha = c[1] * gr; g.lineWidth = kal(c[0], c[0] * .5); g.beginPath(); g.arc(P.x + (yan ? 2 : -2) * u, P.y, r, m - an, m + an); g.stroke(); }); });
      g.globalAlpha = 1;
    });
  }
  function cik(P, guc) {                                           // giden cık ile sekiz yönden dönenler: gerçekte duyulmayacak kadar ince, burada kalınlaştırıldı
    S.ses.cik({ guc: guc, sure: .08 }); for (var a = 0; a < 8; a++) { var j = Math.round(a * P.n / 8) % P.n; S.ses.cik({ guc: guc * .5, sure: .07, gecik: 2 * P.d[j] / P.c, pan: S.sinir((P.X[j] - P.x) / P.d[j], -.9, .9), f0: 3000, f1: 1600 }); }
  }

  /* ---- yarasa ---- */
  function yarasaCiz(g, dt) {
    var b = D.b, w = kal(b * .075, 2.2), t = Y.t += dt * (1 + Y.hiz * .5), f = S.az ? .75 : .42 + .58 * Math.sin(t * 9), y = Y.y - (S.az ? 0 : Math.sin(t * 9) * b * .07), ag = Y.agiz; Y.agiz = Math.max(0, ag - dt); g.save(); g.translate(Y.x, y); g.rotate(Y.eg); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = w;
    [-1, 1].forEach(function (s) {
      var P = function (x, q) { return [s * x * b, q * b]; }, A = P(.3, -.12), B = P(1.12, -.2 - .56 * f), U = P(2.02, .12 - .5 * f), k1 = P(1.55, .42 - .18 * f), k2 = P(.98, .56 - .04 * f), k3 = P(.34, .52);
      g.beginPath(); g.moveTo(A[0], A[1]); g.quadraticCurveTo(s * b * .72, b * (-.02 - .3 * f), B[0], B[1]); g.quadraticCurveTo(s * b * 1.62, b * (-.2 - .6 * f), U[0], U[1]); g.quadraticCurveTo(s * b * 1.62, b * (.1 - .28 * f), k1[0], k1[1]); g.quadraticCurveTo(s * b * 1.18, b * (.24 - .16 * f), k2[0], k2[1]); g.quadraticCurveTo(s * b * .66, b * (.28 - .02 * f), k3[0], k3[1]); g.closePath(); g.fillStyle = KANAT; g.fill(); g.stroke();
      g.save(); g.strokeStyle = KANAT2; g.lineWidth = w * .95; g.beginPath(); [k1, k2].forEach(function (k) { g.moveTo(B[0], B[1]); g.quadraticCurveTo((B[0] + k[0]) / 2 - s * b * .06, (B[1] + k[1]) / 2, k[0], k[1]); }); g.stroke(); g.restore(); S.daire(g, B[0], B[1] - b * .03, b * .055, PEMBE, INK, w * .6);
      S.oval(g, s * b * .16, b * .7, b * .09, b * .06, 0, KANAT2, INK, w * .8);
      var h = Y.duy[s < 0 ? 0 : 1]; if (h > .03) { g.save(); g.globalAlpha = Math.min(1, h * 1.3); S.daire(g, s * b * .42, -b * 1.12, b * .7, 'rgba(255,210,94,.16)'); S.daire(g, s * b * .42, -b * 1.12, b * .5, 'rgba(255,210,94,.28)'); g.restore(); }
      g.save(); g.translate(s * b * .24, -b * .68); g.rotate(s * (.34 + .05 * Math.sin(t * 2.3 + s))); g.beginPath(); g.moveTo(-b * .22, b * .12); g.bezierCurveTo(-b * .36, -b * .42, -b * .1, -b * .78, b * .02, -b * .86); g.bezierCurveTo(b * .16, -b * .74, b * .38, -b * .38, b * .23, b * .12); g.closePath(); g.fillStyle = TUY; g.fill(); g.stroke();
      g.beginPath(); g.moveTo(-b * .1, b * .06); g.bezierCurveTo(-b * .19, -b * .32, -b * .06, -b * .56, b * .02, -b * .64); g.bezierCurveTo(b * .1, -b * .54, b * .22, -b * .3, b * .12, b * .06); g.closePath(); g.fillStyle = S.karis(PEMBE, '#FFE9A8', Math.min(1, h * 1.5)); g.fill(); g.restore();
    });
    S.oval(g, 0, b * .2, b * .42, b * .5, 0, TUY, INK, w); S.oval(g, 0, b * .3, b * .26, b * .32, 0, '#D9C8F2'); S.oval(g, 0, -b * .42, b * .5, b * .43, 0, TUY, INK, w);
    var kir = S.az ? 1 : (S.t % 4.1) > 3.96 ? .12 : 1; [-1, 1].forEach(function (s) { S.oval(g, s * b * .205, -b * .47, b * .155, b * .175 * kir, 0, '#FFFFFF', INK, w * .7); if (kir > .5) { S.oval(g, s * b * .19 + Y.bak * b * .045, -b * .455, b * .1, b * .12, 0, INK); S.daire(g, s * b * .19 + Y.bak * b * .045 + b * .035, -b * .5, b * .036, '#FFFFFF'); } S.daire(g, s * b * .36, -b * .27, b * .08, 'rgba(240,120,160,.55)'); });
    S.oval(g, 0, -b * .33, b * .06, b * .042, 0, '#4A2A5E');
    if (ag > 0) { S.oval(g, 0, -b * .17, b * .13, b * .12, 0, '#4A1536', INK, w * .8); S.oval(g, 0, -b * .115, b * .07, b * .045, 0, '#E8718F'); } else { [-1, 1].forEach(function (s) { S.sekil(g, [[s * b * .05, -b * .185], [s * b * .125, -b * .2], [s * b * .092, -b * .095]], '#FFFFFF'); }); g.lineWidth = w * .75; g.beginPath(); g.moveTo(-b * .19, -b * .245); g.quadraticCurveTo(0, -b * .13, b * .19, -b * .245); g.stroke(); } g.restore();
  }
  function yaziBayrak(g, x, y, b, soz, ters) {                       // ters: bez direğin solunda
    var boy = kal(b * .31, 12.7); g.font = '400 ' + boy + 'px Lexend, "Segoe UI", sans-serif'; var en = g.measureText(soz).width + boy * 1.15, h = boy * 1.8; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = YAZI; g.lineWidth = kal(5); g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - b); g.stroke(); if (ters) x -= en; g.beginPath(); g.rect(x, y - b, en, h); g.fillStyle = '#FFFFFF'; g.fill(); S.yaz(g, soz, x + en / 2, y - b + h * .53, boy, 'center', INK);
  }
  function kelebek(g, x, y, b, al) {
    var f = S.az ? .8 : .35 + .65 * Math.abs(Math.sin(S.t * 11)), w = kal(2.6, 1.6); g.save(); g.globalAlpha = al; g.translate(x, y); S.daire(g, 0, 0, b * 1.9, 'rgba(243,230,192,.07)'); S.daire(g, 0, 0, b * 1.45, 'rgba(243,230,192,.1)'); g.lineJoin = g.lineCap = 'round';
    [-1, 1].forEach(function (s) { g.save(); g.scale(s * f, 1); g.beginPath(); g.moveTo(b * .1, -b * .15); g.bezierCurveTo(b * .6, -b * 1.05, b * 1.4, -b * .95, b * 1.18, -b * .2); g.bezierCurveTo(b * 1.05, b * .1, b * .5, b * .1, b * .1, b * .05); g.closePath(); g.fillStyle = KREM; g.fill(); g.strokeStyle = INK; g.lineWidth = w; g.stroke(); g.beginPath(); g.moveTo(b * .1, 0); g.bezierCurveTo(b * .7, 0, b * 1.0, b * .5, b * .66, b * .78); g.bezierCurveTo(b * .4, b * .9, b * .14, b * .5, b * .1, b * .1); g.closePath(); g.fillStyle = '#DCC78F'; g.fill(); g.stroke(); S.daire(g, b * .82, -b * .5, b * .16, '#8E6B4E'); g.restore(); });
    S.oval(g, 0, b * .08, b * .17, b * .52, 0, '#B99A6B', INK, w); g.strokeStyle = KREM; g.lineWidth = w; g.beginPath(); [-1, 1].forEach(function (s) { g.moveTo(s * b * .06, -b * .4); g.quadraticCurveTo(s * b * .16, -b * .85, s * b * .5, -b * .95); }); g.stroke(); g.restore();
  }

  /* ---- sahneler ---- */
  function kayaCiz(g, al) {                                       // ışık açılınca bütün mağara
    if (al < .01) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); var o = g.canvas.width / S.w; g.scale(o, o); g.globalAlpha = al; g.fillStyle = KAYA; g.fillRect(0, 0, S.w, S.h); g.translate(G.x, G.y); g.scale(G.u, G.u); g.globalAlpha = 1; yolu(); g.fillStyle = KAGIT; g.fill(); g.globalAlpha = al; g.strokeStyle = KENAR; g.lineWidth = kal(5); g.lineJoin = 'round'; g.stroke(); g.restore();
    function yolu() { g.beginPath(); D.L.forEach(function (p, j) { g[j ? 'lineTo' : 'moveTo'](p[0], p[1]); }); g.closePath(); }
  }
  function magaraCiz(g, dt) {
    sesAdim(dt); g.save(); g.translate(G.x, G.y); g.scale(G.u, G.u); kayaCiz(g, G.isik * .9); sesCiz(g); if (tahmin) yaziBayrak(g, D.f[0], D.f[1], D.bay, tahmin); if (sahne === 'iki' && G.isik > .02) olcu(g); if (sahne === 'oyun') oyunCiz(g); yarasaCiz(g, dt); g.restore();
  }
  function olcu(g) {                                              // iki duvara uzaklık
    g.save(); g.globalAlpha = G.isik; g.strokeStyle = DONEN; g.lineWidth = kal(4, 2.6); g.lineCap = g.lineJoin = 'round'; [-1, 1].forEach(function (s) { var x0 = Y.x + s * D.b * 2.3, x1 = duvara(s), y = Y.y + D.b * .1; g.setLineDash([2, 12]); g.beginPath(); g.moveTo(x0, y); g.lineTo(x1 - s * 12, y); g.stroke(); g.setLineDash([]); g.beginPath(); g.moveTo(x1 - s * 24, y - 11); g.lineTo(x1 - s * 10, y); g.lineTo(x1 - s * 24, y + 11); g.stroke(); }); g.restore();
  }
  function duvara(s) { var en = 1e9, j, y = Y.y + D.b * .1; for (j = 0; j < D.L.length; j++) { var A = D.L[j], B = D.L[(j + 1) % D.L.length]; if ((A[1] - y) * (B[1] - y) > 0 || A[1] === B[1]) continue; var x = A[0] + (B[0] - A[0]) * (y - A[1]) / (B[1] - A[1]); if (s * (x - Y.x) > 0 && Math.abs(x - Y.x) < en) en = Math.abs(x - Y.x); } return Y.x + s * en; }
  var IZ = [];
  function tutamak(g) {                                           // yarasanın çevresinde turuncu halka, dört yana ok
    var r = D.b * 1.72, x = Y.x, y = Y.y - D.b * .22, w = kal(5, 3.4), k, a = kal(9, 6.5); g.lineCap = g.lineJoin = 'round'; [[w * 2.1, INK], [w, TUT]].forEach(function (c) { g.strokeStyle = c[1]; g.lineWidth = c[0]; g.beginPath(); for (k = 0; k < 4; k++) { g.moveTo(x + Math.cos(k * TAU / 4 + .42) * r, y + Math.sin(k * TAU / 4 + .42) * r); g.arc(x, y, r, k * TAU / 4 + .42, (k + 1) * TAU / 4 - .42); } g.stroke(); });
    for (k = 0; k < 4; k++) { g.save(); g.translate(x, y); g.rotate(k * TAU / 4); S.sekil(g, [[r + a * .95, 0], [r - a * .35, -a], [r - a * .35, a]], TUT, INK, w * .55); g.restore(); }
  }
  function oyunCiz(g) {
    if (Y.dk && S.t - Y.dk[2] < .5) { var q = 1 - (S.t - Y.dk[2]) / .5, o = false; g.save(); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = PARLAK; g.globalAlpha = q * .9; g.lineWidth = kal(5, 2.6); g.beginPath(); D.L.concat([D.L[0]]).forEach(function (p) { if (Math.hypot(p[0] - Y.dk[0], p[1] - Y.dk[1]) < D.b * 2) { g[o ? 'lineTo' : 'moveTo'](p[0], p[1]); o = true; } else o = false; }); g.stroke(); g.restore(); }
    if (!G.buldu) tutamak(g);
    if (G.isik > .02 && IZ.length > 1) { g.save(); g.globalAlpha = G.isik * .8; g.setLineDash([2, 13]); g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = SES; g.lineWidth = kal(4.5, 2.6); g.beginPath(); IZ.forEach(function (p, j) { g[j ? 'lineTo' : 'moveTo'](p[0], p[1]); }); g.stroke(); g.setLineDash([]); g.restore(); }
    var k = G.buldu, x = D.k[0], y = D.k[1]; if (k) { var a = S.az ? 0 : S.t * 5; x += Math.sin(a) * D.b * .34 * G.donus; y += (Math.cos(a * 2) * .5 - .5) * D.b * .3 * G.donus; } else if (!S.az) { x += Math.sin(S.t * 1.7) * 5; y += Math.sin(S.t * 2.3) * 7; } kelebek(g, x, y, D.b * .92, 1);
  }

  /* ---- 4. adım: düz duvar. Dönen ses, aynadaki yarasadan geliyormuş gibi yayılır ---- */
  var MAD = { tas: .95, tahta: .7, yosun: .22 }, DV = null;
  function duvarCiz(g, dt) {
    var xw = D.xw, y0 = D.y0, y1 = D.y1, w = kal(5), k, r, H = D.demet, aci = function (q) { return q > H * 1.7 ? Math.asin(H / q) : .628; }; g.save(); g.translate(G.x, G.y); g.scale(G.u, G.u); g.lineCap = g.lineJoin = 'round'; g.fillStyle = KAYA; g.fillRect(-2000, y1, 5000, 2000); g.strokeStyle = KENAR; g.lineWidth = kal(4); g.beginPath(); g.moveTo(-2000, y1); g.lineTo(3000, y1); g.stroke();
    Y.duy[0] *= Math.exp(-dt * 2.4); Y.duy[1] = Y.duy[0]; var bx = Y.x, by = Y.y + D.ag, u = xw - bx, ye = MAD[DV.m];
    if (DV.t >= 0) {
      DV.t += dt; r = DV.t * D.c; g.save(); g.beginPath(); g.rect(-900, y0 - 60, xw + 900, y1 - y0 + 58); g.clip();
      for (k = 0; k < 3; k++) { var q = r - k * D.ara; if (q < 6) continue; g.strokeStyle = SES; if (q < u * 1.3) [[13, .2], [5, .95]].forEach(function (c) { g.globalAlpha = c[1] * (1 - k * .22); g.lineWidth = kal(c[0], c[0] * .5); g.beginPath(); g.arc(bx, by, q, -aci(q), aci(q)); g.stroke(); }); if (q > u && q < 2 * u) { g.strokeStyle = DONEN; [[13, .2], [5, .95]].forEach(function (c) { g.globalAlpha = c[1] * ye * (1 - k * .22); g.lineWidth = kal(c[0], c[0] * .5) * (.4 + .6 * ye); g.beginPath(); g.arc(2 * xw - bx, by, q, Math.PI - aci(q), Math.PI + aci(q)); g.stroke(); }); } }
      g.restore(); if (!DV.vardi && r >= 2 * u) { DV.vardi = true; Y.duy[0] = Y.duy[1] = ye; S.ses.cik({ guc: .34 * ye, f0: 3000, f1: 1600, sure: .1 }); DV.gor[DV.m] = DV.gor[DV.m] || .001; if (G.dondu) G.dondu(DV.m); } if (r > 2 * u + D.ara * 3) DV.t = -1;
    }
    malzeme(g, DV.m, xw, y0, D.dw, y1 - y0, w); g.save(); g.beginPath(); g.rect(xw, y0, D.dw, y1 - y0); g.clip(); if (DV.t >= 0) for (k = 0; k < 3; k++) { var q2 = DV.t * D.c - k * D.ara, ic = q2 - u; if (ic > 0 && ic < D.dw * 1.2) { g.globalAlpha = (1 - ye) * (1 - ic / (D.dw * 1.2)); g.strokeStyle = SES; g.lineWidth = kal(5, 2.6); g.beginPath(); g.arc(bx, by, q2, -aci(q2), aci(q2)); g.stroke(); } } g.restore();
    if (tahmin) yaziBayrak(g, xw + D.dw * (S.dik ? .6 : .3), y0 - 2, D.bay, tahmin, S.dik); yarasaCiz(g, dt); g.restore();
    if (secki && secki.acik) ['tas', 'tahta', 'yosun'].forEach(function (m, j) { if (!DV.gor[m]) return; DV.gor[m] = Math.min(1, DV.gor[m] + dt * 2.6); var p = D.yer(j), h = p[2] * 1.7 * MAD[m] * S.yumusak(DV.gor[m]), e = p[2] * .7; S.kart(g, p[0] - e / 2, py(D.y1) - h, e, h, 4, DONEN, INK, 3); }); if (secki) secki.ciz(g);
  }
  function malzeme(g, m, x, y, w, h, k) {
    var r = S.rasgele(9), j, a; g.lineJoin = g.lineCap = 'round'; S.kart(g, x, y, w, h, 6, m === 'tahta' ? '#B5814A' : '#8D86A8', INK, k); g.save(); S.kartYolu(g, x, y, w, h, 6); g.clip(); g.strokeStyle = INK;
    if (m === 'tahta') { g.lineWidth = k * .8; g.beginPath(); for (j = 1; j < 3; j++) { g.moveTo(x + w * j / 3, y); g.lineTo(x + w * j / 3, y + h); } g.stroke(); g.strokeStyle = '#8A5C31'; g.lineWidth = k * .7; for (j = 0; j < 16; j++) { a = y + h * (j + r()) / 16; var X = x + w * ((j % 3) + .2 + r() * .3) / 3; g.beginPath(); g.moveTo(X, a); g.quadraticCurveTo(X + w * .03, a + h * .03, X, a + h * .07); g.stroke(); } }
    else { g.lineWidth = k * .75; var n = Math.max(4, Math.round(h / (w * .5))), sh = h / n; g.globalAlpha = .75; for (j = 0; j < n; j++) { g.beginPath(); g.moveTo(x, y + j * sh); g.lineTo(x + w, y + j * sh); a = j % 2 ? .34 : .66; g.moveTo(x + w * a, y + j * sh); g.lineTo(x + w * a, y + (j + 1) * sh); g.stroke(); } g.globalAlpha = 1; g.fillStyle = '#A8A1C2'; for (j = 0; j < n * 2; j++) S.oval(g, x + w * (.12 + .76 * r()), y + h * (.05 + .9 * r()), w * .05, w * .025, 0, '#A8A1C2'); } g.restore();
    if (m === 'yosun') { var kum = []; var nk = Math.floor((h - w * .1) / (w * .16)); for (j = 0; j < nk; j++) kum.push([x - w * .03 + r() * w * .1, y + w * .04 + (h - w * .2 - k) * j / (nk - 1) + (j < nk - 1 ? (r() - .5) * 6 : 0), w * (j < nk - 1 ? .12 + r() * .07 : .15)]); [[k * 1.9, INK], [0, '#4C9A5C']].forEach(function (c) { kum.forEach(function (p) { S.daire(g, p[0] + w * .1, p[1], p[2] + c[0] / 2, c[1]); S.daire(g, p[0], p[1], p[2] * .92 + c[0] / 2, c[1]); }); }); kum.forEach(function (p, j) { S.daire(g, p[0] - p[2] * .2, p[1] - p[2] * .2, p[2] * .42, j % 2 ? '#6DBB74' : '#5FAE6A'); }); }
  }

  /* ---- 5. adım: boş oda, eşyalı oda ---- */
  function evCiz(g) {
    var w = kal(5), O = D.o, t = S.az ? .4 : S.t, k; g.save(); g.translate(G.x, G.y); g.scale(G.u, G.u); g.lineJoin = g.lineCap = 'round';
    [[.03, .5, 3], [.13, .16, 2.4], [.24, .42, 2], [.33, .06, 3], [.7, .1, 2.2], [.8, .4, 3], [.9, .12, 2.6], [.97, .56, 2]].forEach(function (p) { S.daire(g, D.x0 + p[0] * (D.x1 - D.x0), D.y0 - D.cati + p[1] * D.cati, p[2] * (S.dik ? .7 : 1), '#E9E2FF'); });
    k = S.dik ? 9 : 26; S.sekil(g, [[D.x0 - k, D.y0], [(D.x0 + D.x1) / 2, D.y0 - D.cati], [D.x1 + k, D.y0]], '#7A4B8C', INK, w); k = S.dik ? 6 : 12; S.kart(g, D.x0 - k, D.y0 - 6, D.x1 - D.x0 + 2 * k, D.y1 - D.y0 + 18, 5, '#5D4F7E', INK, w);
    O.forEach(function (x, n) {
      var e = D.oen, y = D.y0 + 8, h = D.y1 - D.y0 - 8, z = y + h - h * .13; S.kart(g, x, y, e, h, 4, n ? '#F1D9B0' : '#EFE7DA', INK, w); g.fillStyle = '#B98352'; g.fillRect(x + w * .5, z, e - w, h * .13 - w * .5); g.fillStyle = INK; g.fillRect(x, z - w * .4, e, w * .8);
      // pencere
      var px0 = x + e * .13, py0 = y + h * .17, pw = e * .27, ph = h * .32; S.kart(g, px0, py0, pw, ph, 3, '#2B2350', INK, w); S.daire(g, px0 + pw * .68, py0 + ph * .32, pw * .12, '#F3EBCF'); g.lineWidth = w * .7; g.beginPath(); g.moveTo(px0 + pw / 2, py0); g.lineTo(px0 + pw / 2, py0 + ph); g.moveTo(px0, py0 + ph / 2); g.lineTo(px0 + pw, py0 + ph / 2); g.stroke();
      if (n) { // perde, halı, koltuk, kitaplık
        [-1, 1].forEach(function (s) { var a = px0 + pw / 2 + s * pw * .62; g.beginPath(); g.moveTo(a - pw * .2, py0 - ph * .14); g.lineTo(a + pw * .2, py0 - ph * .14); g.quadraticCurveTo(a + pw * .13, py0 + ph * .6, a + pw * .22, py0 + ph * 1.2); g.lineTo(a - pw * .22, py0 + ph * 1.2); g.quadraticCurveTo(a - pw * .13, py0 + ph * .6, a - pw * .2, py0 - ph * .14); g.closePath(); g.fillStyle = '#C2415B'; g.fill(); g.strokeStyle = INK; g.lineWidth = w * .8; g.stroke(); }); g.lineWidth = w; g.beginPath(); g.moveTo(px0 - pw * .34, py0 - ph * .15); g.lineTo(px0 + pw * 1.34, py0 - ph * .15); g.stroke();
        S.kart(g, x + e * .05, z + h * .035, e * .9, h * .055, h * .03, '#7B6FC4', INK, w * .8); var kx = x + e * .06, kz = z + h * .02; S.kart(g, kx + e * .03, kz - h * .27, e * .34, h * .2, h * .04, '#4FA39A', INK, w); S.kart(g, kx, kz - h * .15, e * .4, h * .13, h * .04, '#62B8AE', INK, w); S.kart(g, kx - e * .02, kz - h * .19, e * .08, h * .17, h * .03, '#4FA39A', INK, w); S.kart(g, kx + e * .34, kz - h * .19, e * .08, h * .17, h * .03, '#4FA39A', INK, w);
        var rx = x + e * .53, rw = e * .4, ry = y + h * .09, rh = h * .19; S.kart(g, rx, ry, rw, rh, 3, '#8A5A3A', INK, w); ['#C2415B', '#F2C14E', '#4FA39A', '#7B6FC4', '#E9D9B4', '#3F7FBF', '#C2415B', '#62B8AE'].forEach(function (c, j) { var a = rw * .1, bh = rh * (.6 + (j * 37 % 5) * .055); S.kart(g, rx + rw * .07 + j * rw * .108, ry + rh * .92 - bh, a, bh, 1, c, INK, w * .5); });
      } else { g.strokeStyle = INK; g.lineWidth = w * .8; g.beginPath(); g.moveTo(x + e * .62, y); g.lineTo(x + e * .62, y + h * .14); g.stroke(); S.daire(g, x + e * .62, y + h * .175, h * .04, '#FFE49A', INK, w * .8); }
      S.cocuk(g, x + e * .7, z + h * .07, h * .56, { ink: INK, tip: 'kivir', sac: '#23180F', ten: TEN, ust: '#3F7FBF', alt: '#4A3B7A', saskin: true, bak: [-1, -.2], el: [[-.24, .72], [.24, .72]] }); var mx = x + e * .7 - h * .1, my = z + h * .07 - h * .56 * .8; g.strokeStyle = '#2E7E94'; g.lineWidth = kal(5, 2.6); for (k = 0; k < 3; k++) { var v = (t * .55 + k / 3) % 1; g.globalAlpha = 1 - v; g.beginPath(); g.arc(mx, my, h * (.05 + v * .16), Math.PI - .7, Math.PI + .7); g.stroke(); } g.globalAlpha = 1;
    }); g.restore();
  }

  /* ---- yerleşim ---- */
  var ODA = [[18, 250], [30, 150], [70, 84], [128, 56], [146, 58], [158, 138], [172, 56], [236, 38], [276, 40], [288, 96], [302, 40], [384, 26], [446, 32], [464, 146], [484, 36], [566, 48], [630, 92], [670, 172], [684, 262], [664, 350], [612, 420], [552, 448], [532, 366], [508, 454], [420, 470], [330, 474], [246, 468], [226, 398], [204, 464], [130, 440], [70, 390], [34, 330]];
  var KUTU = {
    magara: function () { var d = S.dik, sx = d ? .575 : 1, sy = d ? .86 : 1; return { w: 702 * sx, h: 500 * sy, b: d ? 38 : 58, kop: d ? 40 : 60, L: puruz(ODA.map(function (p) { return [p[0] * sx, p[1] * sy]; }), 13, 2.4, 21), y: [(d ? 205 : 350), d ? 232 : 262], c: d ? 260 : 400, f: d ? [40, 336] : [84, 402], bay: d ? 62 : 70 }; },
    iki: function () { var d = S.dik, L = d ? [[-90, -500], [-80, -30], [0, 56], [20, 140], [22, 260], [0, 344], [-80, 430], [-90, 1000], [490, 1000], [480, 430], [336, 340], [304, 260], [306, 140], [336, 60], [480, -30], [490, -500]] : [[-180, -800], [-176, 4], [-46, 58], [44, 104], [72, 150], [72, 246], [40, 288], [-60, 324], [-180, 360], [-190, 1200], [952, 1200], [942, 410], [890, 334], [850, 262], [850, 132], [884, 66], [930, -10], [940, -90], [946, -800]]; return { w: d ? 400 : 1120, h: d ? 400 : 380, b: d ? 31 : 50, sonme: 2.1, kop: 90, uzak: d ? 420 : 760, L: puruz(yumusat(L, 1), 15, 3.4, 8), y: d ? [200, 202] : [560, 192], c: d ? 180 : 440 }; },
    oyun: function () { var d = S.dik, M = d ? [[66, 372], [332, 372], [332, 218], [70, 218], [70, 64], [320, 64]] : [[88, 292], [330, 292], [330, 104], [702, 104], [702, 292], [1052, 292], [1052, 116]]; return { w: d ? 400 : 1150, h: d ? 440 : 392, b: d ? 20 : 28, kop: d ? 42 : 60, M: M, L: puruz(yumusat(koridor(M, d ? 53 : 70), 2), 14, d ? 2.6 : 3.6, 33), y: [M[0][0], M[0][1] - 6], k: d ? [328, 60] : [1052, 92], c: d ? 380 : 640, rk: d ? 27 : 36 }; },
    duvar: function () { return S.dik ? { w: 400, h: 330, b: 33, y: [92, 196], xw: 300, y0: 74, y1: 328, dw: 82, c: 300, ara: 24, bay: 62, demet: 92 } : { w: 1100, h: 380, b: 50, y: [270, 214], xw: 800, y0: 76, y1: 378, dw: 150, c: 740, ara: 44, bay: 66, demet: 122 }; },
    ev: function () { return S.dik ? { w: 400, h: 330, x0: 14, x1: 386, y0: 92, y1: 316, cati: 78, oen: 180, o: [16, 204] } : { w: 700, h: 480, x0: 20, x1: 680, y0: 136, y1: 460, cati: 122, oen: 322, o: [24, 354] }; }
  };
  function yerles() {
    var eski = D; D = KUTU[sahne](); D.ag = -D.b * .17 || 0; var tam = !S.dik && (sahne === 'iki' || sahne === 'oyun' || sahne === 'duvar'), x0, x1, y0, y1; document.body.classList.toggle('sutun', !tam);
    if (S.dik) { x0 = 8; x1 = S.w - 8; y0 = S.ust + 2; y1 = S.h - S.altta - 6; } else if (tam) { x0 = S.sol * .5; x1 = S.w - S.sol * .5; y0 = S.kisa ? 104 : S.ust - 14; y1 = S.h - (S.kisa ? 60 : 98); } else if (S.kisa) { x0 = S.w * .43; x1 = S.w - 14; y0 = 46; y1 = S.h - 10; } else { x0 = S.w * (sahne === 'ev' ? (S.w < 1100 ? .4 : .478) : .415); x1 = S.w - 30; y0 = 64; y1 = S.h - 30; }
    if (secki && S.dik) y1 -= 76; if (secki && S.kisa) y1 -= 0; G.u = Math.min((x1 - x0) / D.w, (y1 - y0) / D.h, 1.9); G.x = (x0 + x1 - D.w * G.u) / 2; G.y = S.dik ? y0 + (y1 - y0 - D.h * G.u) * .55 : y0 + (y1 - y0 - D.h * G.u) * .62;
    if ((sahne === 'magara' || sahne === 'iki') && D.b * G.u < 19) { D.b = 19 / G.u; D.ag = -D.b * .17; }
    D.yer = function (j) { var r = S.kisa ? 24 : 34 * S.sinir(S.b, .9, 1.3), a = r * (S.dik ? 2.4 : 2.7); return S.dik ? [S.w * .44 + (j - 1) * a, S.h - S.altta - r - 2, r] : [S.w * .5 + (j - 1) * a, S.h - r - (S.kisa ? 8 : 20), r]; };
    if (Y && D.y) { if (sahne === 'oyun' && eski.M && eski.w === D.w) { D.y = D.y; } else { Y.x = D.y[0]; Y.y = D.y[1]; Y.hx = Y.x; Y.hy = Y.y; if (eski.w !== D.w) { SESLER = []; IZ = []; } } } if (kol) kol.duzelt(); if (secki) secki.duzelt();
  }
  function ciz(g, dt) { g.fillStyle = KAGIT; g.fillRect(0, 0, S.w, S.h); if (G.bak) G.bak(dt); G.isik += (G.hIsik - G.isik) * Math.min(1, dt * 2.6); if (sahne === 'duvar') duvarCiz(g, dt); else if (sahne === 'ev') evCiz(g); else magaraCiz(g, dt); }
  function sifirla(s) { sahne = s; tahmin = null; kol = secki = null; SESLER = []; IZ = []; G.isik = G.hIsik = 0; G.bak = G.dondu = null; G.buldu = false; G.donus = 0; Y = { x: 0, y: 0, hx: 0, hy: 0, vx: 0, vy: 0, t: 0, eg: 0, hiz: 0, agiz: 0, bak: 0, duy: [0, 0] }; D = {}; }

  var adimlar = [
    /* 1. Ses yolla */
    { iki: true, gir: function () {
        sifirla('magara'); yerles(); var self = this, yolladi = false, bitti = false, ara = 0; S.de('Mağara zifiri karanlık. Yarasa duvara çarpmadan nasıl uçar?'); S.secenek(['Görerek', 'Yoklayarak', 'Dinleyerek'], sec);
        function sec(n) { tahmin = ['görerek', 'yoklayarak', 'dinleyerek'][n]; S.dugmeSayisi(1); S.de('Tahminin bayrakta. Yarasanın yaptığını izle.'); S.dugme('Ses yolla', at); }
        function at() { if (yolladi) return; yolladi = true; S.dugme(null); self.ileri = function () { return true; }; Y.agiz = .3; var P = yolla(Y.x, Y.y + D.ag, D.c, { soluk: 1.5 }); cik(P, .3); S.sonra(2 * P.son / P.c * 1000 + 550, function () { bitti = true; ara = 1.6; S.de(tahmin === 'dinleyerek' ? 'Bildin: Sesi duvardan döndü, onu dinledi.' : 'Sesi duvardan döndü: Yarasa duvarı duydu!', 'Gerçek sesi o kadar ince ki kulağımız duyamaz.'); S.devam(); }); }
        G.bak = function (dt) { if (!bitti) return; ara -= dt; if (ara < 0) { ara = 3.4; Y.agiz = .3; yolla(Y.x, Y.y + D.ag, D.c, { soluk: 1.5 }); } };       // sonra kendi kendine, sessizce sürdürür
        this.ileri = function () { sec(2); };
      } },
    /* 2. Dönüş süresi uzaklığı söyler */
    { iki: true, gir: function () {
        sifirla('iki'); yerles(); var self = this, evre = 0; S.dugmeSayisi(1); S.de('Hangi duvar daha yakın?', 'Ses yolla, hangi kulağa önce döndüğüne bak.'); S.dugme('Ses yolla', at); self.ileri = null;
        function at() {
          if (evre === 1 || evre === 3) return; evre = 1; S.secenek(null); S.dugme(null); Y.agiz = .3; SESLER = []; var P = yolla(Y.x, Y.y + D.ag, D.c, { gorun: D.b * 4, n: 180, dik: true }); P.gizli = true; P.vardi = function (yan) { S.ses.cik({ guc: .3, pan: yan ? .9 : -.9, f0: 3000, f1: 1600, sure: .09 }); }; S.ses.cik({ guc: .24 }); self.ileri = bos;
          S.sonra(2 * Math.abs(Y.x - duvara(-1)) / D.c * 1000 + 700, function () { evre = 2; S.dugmeSayisi(2); S.de('Hangisinden daha çabuk döndü?', 'Emin değilsen bir daha dinle.'); S.secenek(['Soldan', 'Sağdan', 'Bir daha'], function (n) { if (n === 2) { S.dugmeSayisi(1); at(); } else sec(n); }); self.ileri = function () { sec(1); return true; }; });
        }
        function bos() { return true; }
        function sec(n) { evre = 3; S.secenek(null); S.dugmeSayisi(1); G.hIsik = 1; SESLER = []; S.de('Işığı açtık. Bir de böyle izle.'); self.ileri = bos; S.sonra(900, function () { Y.agiz = .3; var P = yolla(Y.x, Y.y + D.ag, D.c, { n: 180, dik: true }); P.vardi = function (yan) { S.ses.cik({ guc: .3, pan: yan ? .9 : -.9, f0: 3000, f1: 1600, sure: .09 }); }; S.ses.cik({ guc: .24 }); S.sonra(2 * Math.abs(Y.x - duvara(-1)) / D.c * 1000 + 450, function () { S.de((n ? 'Bildin: ' : '') + 'Sağdaki yakın, sesi daha çabuk döndü.', 'Yarasa uzaklığı sesin dönüşünden anlıyor.'); S.devam(); }); }); }
      } },
    /* 3. Görev: karanlıkta kelebeğe git */
    { gir: function () {
        sifirla('oyun'); yerles(); var bitti = false, basladi = false, ara = .5, self = this, yol = 0; S.de('Yarasayı gece kelebeğine götür.', 'Uçarken durmadan ses yolluyor.');
        kol = S.tut({ ad: 'Yarasa', cap: 90, basla: function () { basladi = true; Y.hx = Y.x; Y.hy = Y.y; }, cek: function (x, y) { Y.hx = (x - G.x) / G.u; Y.hy = (y - G.y) / G.u; }, birak: function () { Y.hx = Y.x; Y.hy = Y.y; }, tus: function (dx, dy) { basladi = true; Y.hx = Y.x + dx * D.b * 2.2; Y.hy = Y.y + dy * D.b * 2.2; } }); kol.duzelt = function () { kol.yer(px(Y.x), py(Y.y)); }; kol.duzelt();
        G.bak = function (dt) {
          var m = Math.max(1, Math.ceil(dt / .012)), h = dt / m, EN = D.w * (S.dik ? .85 : .42), k; if (!bitti) for (k = 0; k < m; k++) { var dx = Y.hx - Y.x, dy = Y.hy - Y.y, u = Math.hypot(dx, dy), v = Math.min(EN, u * 9), a = Math.min(1, h * 14); Y.vx += ((u ? dx / u * v : 0) - Y.vx) * a; Y.vy += ((u ? dy / u * v : 0) - Y.vy) * a; Y.x += Y.vx * h; Y.y += Y.vy * h; it(); if (yakin()) break; }
          var hz = Math.hypot(Y.vx, Y.vy); yol += hz * dt; Y.hiz = Math.min(1, hz / EN); Y.eg += (S.sinir(Y.vx / EN, -1, 1) * .34 - Y.eg) * Math.min(1, dt * 8); Y.bak += ((Math.abs(Y.vx) > 20 ? (Y.vx > 0 ? 1 : -1) : 0) - Y.bak) * Math.min(1, dt * 8); kol.duzelt(); var s = IZ[IZ.length - 1]; if (!bitti && (!s || Math.hypot(s[0] - Y.x, s[1] - Y.y) > 9)) IZ.push([Y.x, Y.y]);
          ara -= dt; if (ara < 0 && !bitti) { ara = 1.3; Y.agiz = .22; yolla(Y.x, Y.y + D.ag, D.c, { az: true, soluk: 1.05 }); if (basladi && yol > 6) S.ses.cik({ guc: .18, sure: .06 }); yol = 0; }
          if (!bitti && yakin()) bul(); if (G.buldu) G.donus = Math.min(1, G.donus + dt * 1.4);
        };
        function yakin() { return Math.hypot(Y.x - D.k[0], Y.y - D.k[1]) < (S.dik ? 60 : 70); }
        function it() { for (var n = 0; n < 2; n++) for (var j = 0; j < D.L.length; j++) { var A = D.L[j], B = D.L[(j + 1) % D.L.length], ex = B[0] - A[0], ey = B[1] - A[1], k = S.sinir(((Y.x - A[0]) * ex + (Y.y - A[1]) * ey) / (ex * ex + ey * ey), 0, 1), nx = Y.x - A[0] - ex * k, ny = Y.y - A[1] - ey * k, u = Math.hypot(nx, ny); if (u < D.rk && u > .001) { Y.dk = [Y.x - nx, Y.y - ny, S.t]; nx /= u; ny /= u; Y.x += nx * (D.rk - u); Y.y += ny * (D.rk - u); var vn = Y.vx * nx + Y.vy * ny; if (vn < 0) { Y.vx -= 1.35 * vn * nx; Y.vy -= 1.35 * vn * ny; } } } }       // duvara değince hafifçe geri seker
        function bul() { bitti = true; G.buldu = true; kol.goster(false); Y.vx = Y.vy = 0; Y.hiz = 0; G.hIsik = 1; S.sonra(700, function () { S.de('Buldu! Her ses, mağarayı bir an gösterdi.'); S.devam(); }); }
        this.ileri = function () { if (bitti) return true; basladi = true; surdur(); return true; };
        // kumanda: neredeyse oradan yolun ortasına geçer, sonra yol boyunca uçar
        function surdur() {
          if (self.gidiyor && S.t - self.gidiyor < .4) return; var M = D.M, j, en = 1e9, S0 = 0, s0 = 0, U = [0]; for (j = 1; j < M.length; j++) U.push(U[j - 1] + Math.hypot(M[j][0] - M[j - 1][0], M[j][1] - M[j - 1][1])); for (j = 1; j < M.length; j++) { var ex = M[j][0] - M[j - 1][0], ey = M[j][1] - M[j - 1][1], k = S.sinir(((Y.x - M[j - 1][0]) * ex + (Y.y - M[j - 1][1]) * ey) / (ex * ex + ey * ey), 0, 1), u = Math.hypot(Y.x - M[j - 1][0] - ex * k, Y.y - M[j - 1][1] - ey * k); if (u < en) { en = u; s0 = U[j - 1] + (U[j] - U[j - 1]) * k; } } S0 = U[U.length - 1];
          function yer(s) { for (j = 1; j < U.length - 1 && s > U[j]; j++); var k = S.sinir((s - U[j - 1]) / (U[j] - U[j - 1]), 0, 1); return [S.ara(M[j - 1][0], M[j][0], k), S.ara(M[j - 1][1], M[j][1], k)]; }
          S.yuru(s0, S0, Math.max(500, (S0 - s0) / (S0 / 4200)), function (s) { if (bitti) return; self.gidiyor = S.t; var p = yer(Math.min(S0, s + D.b * 1.2)); Y.hx = p[0]; Y.hy = p[1]; });
        }
      } },
    /* 4. Adını koy: yansıma ve soğurulma */
    { iki: true, gir: function () {
        sifirla('duvar'); DV = { m: 'tas', t: -1, vardi: false, gor: {} }; yerles(); var self = this, bitti = false, mesgul = false; S.de('Duvarı yosun kaplarsa ses nasıl döner?'); S.secenek(['Aynı', 'Daha güçlü', 'Daha zayıf'], sec);
        function sec(n) {
          tahmin = ['aynı', 'daha güçlü', 'daha zayıf'][n]; S.dugmeSayisi(1); S.de('Tahminin bayrakta. Üç duvarı da dene.', 'Yarasa ses yolluyor. Dönen sesin gücüne bak.');
          var TAS = function (g, x, y, r) { g.beginPath(); g.arc(x, y, r * .66, 0, 7); g.clip(); malzeme(g, 'tas', x - r * .7, y - r * .7, r * 1.4, r * 1.4, r * .08); }, TAHTA = function (g, x, y, r) { g.beginPath(); g.arc(x, y, r * .66, 0, 7); g.clip(); malzeme(g, 'tahta', x - r * .7, y - r * .7, r * 1.4, r * 1.4, r * .08); }, YOSUN = function (g, x, y, r) { [[0, 0, .42], [-.3, .12, .3], [.3, .14, .3], [0, .3, .32], [-.16, -.26, .28], [.2, -.24, .28]].forEach(function (p) { S.daire(g, x + p[0] * r, y + p[1] * r, p[2] * r + 2, INK); }); [[0, 0, .42], [-.3, .12, .3], [.3, .14, .3], [0, .3, .32], [-.16, -.26, .28], [.2, -.24, .28]].forEach(function (p, j) { S.daire(g, x + p[0] * r, y + p[1] * r, p[2] * r, j % 2 ? '#5FAE6A' : '#4C9A5C'); }); };
          secki = S.secki({ liste: [['tas', 'Taş', TAS], ['tahta', 'Tahta', TAHTA], ['yosun', 'Yosun', YOSUN]], yer: function (j) { return D.yer(j); }, deg: dene }); yerles(); self.ileri = function () { if (!bitti && !mesgul) secki.sec(!DV.gor.tas ? 'tas' : !DV.gor.tahta ? 'tahta' : 'yosun'); return true; };
        }
        function dene(m) { DV.m = m; DV.t = 0; DV.vardi = false; mesgul = true; Y.agiz = .3; S.ses.cik({ guc: .34, sure: .1 }); }
        G.dondu = function () { mesgul = false; if (!bitti && DV.gor.tas && DV.gor.yosun) { bitti = true; S.sonra(900, function () { S.de((tahmin === 'daha zayıf' ? 'Bildin: ' : '') + 'Taş sesi geri yolladı, yosun yuttu.', 'Sesin dönmesine yansıma, yutulmasına soğurulma denir.'); S.devam(); }); } };
        this.ileri = function () { sec(2); };
      } },
    /* 5. Son soru */
    { son: true, gir: function () {
        sifirla('ev'); yerles(); S.de('Boş evde sesin çınlar, eşya gelince çınlamaz. Neden?', 'Yanındakiyle konuş.');
        S.bitir({ devam: [{ ad: 'Sesin yansıması', baslik: 'PhET: Ses Dalgaları', phet: 'https://phet.colorado.edu/sims/html/sound-waves/latest/sound-waves_tr.html?screens=4' }] });
      } }
  ];
  S.kur({ sutun: true, kagit: KAGIT, yazi: YAZI, altyazi: YAZI, odak: YAZI, yerles: yerles, ciz: ciz, adimlar: adimlar });
  window.__D = { G: G, D: function () { return D; }, Y: function () { return Y; }, sesler: function () { return SESLER; }, duvara: duvara, DV: function () { return DV; }, px: px, py: py, IZ: function () { return IZ; } };
})();

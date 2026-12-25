// başlık: Balon güneşte neden şişer?
// araç
(function () {
  'use strict';
  var KAGIT = '#BFE4F4', INK = '#1C3556', TUT = '#FF7033', BEYAZ = '#FFFFFF', KIRMIZI = '#E0433F', PEMBE = '#FCE4E1', CIM = '#94CF82', CIMK = '#6FB061', CIMG = '#7DBB6C', YAPRAK = '#5DAE72', GOVDE = '#8A6650', METAL = '#C6D1E0', METALK = '#93A4BC', SICAK = '#E04A66', SOGUK = '#74C6F4', BUZ = '#E8F7FE', SONUK = '#7C9DB8', RECEL = '#C2334D';
  var G = {}, sahne = 'bahce', tahmin = null, topuz = null, alet = [], HAVA = null, isi = 0, mev = 0, bx = S.yaylan(0, 46, 8);
  // balonun içindeki dünyanın sayıları: gölgede ve güneşte ortalama hız, dışarıdaki havanın itişi, lastiğin sertliği, duvarın ağırlığı (ölçülerek bulundu)
  var V0 = .75, V1 = 1.9, P0 = 3.35, KL = 31.5, MU = .1;

  /* ---- balonun içi: esnek çarpışan tanecikler ve onların vuruşlarıyla itilen yuvarlak, esnek duvar. Birim: soğuk balonun yarıçapı 1.
     Duvarı dışarı iten yalnız vuruşlardır (itme ölçülür); dışarıdan hava ile lastiğin gerginliği içeri iter. ---- */
  function Hava(N, a) {
    var X = [], Y = [], U = [], V = [], rnd = S.rasgele(11), i, j, Q = { n: N, a: a, X: X, Y: Y, W: 1, T: 0, basinc: P0, vur: [], wd: 0 };
    for (i = 0; i < N; i++) { for (j = 0; j < 900; j++) { var r = Math.sqrt(rnd()) * (1 - a), f = rnd() * 6.283, x = r * Math.cos(f), y = r * Math.sin(f), d = 0; for (var k = 0; k < i; k++) if (Math.hypot(x - X[k], y - Y[k]) < 2.05 * a) { d = 1; break; } if (!d) break; } X.push(x); Y.push(y); f = rnd() * 6.283; r = Math.sqrt(-Math.log(1 - rnd() * .97)); U.push(Math.cos(f) * r); V.push(Math.sin(f) * r); }
    function hizla(v) { var e = 0; for (var i = 0; i < N; i++) e += U[i] * U[i] + V[i] * V[i]; e = v / Math.sqrt(e / N || 1e-9); for (i = 0; i < N; i++) { U[i] *= e; V[i] *= e; } }
    Q.adim = function (dt) {                                       // T: 0 gölge, 1 güneş
      if (dt <= 0) return; var v = V0 + (V1 - V0) * Q.T, n = Math.max(1, Math.ceil(dt * v * 2.3 / (.45 * a))), h = dt / n, it = 0, W = Q.W, wd = Q.wd; hizla(v);
      while (n--) {
        for (i = 0; i < N; i++) {
          X[i] += U[i] * h; Y[i] += V[i] * h; var r = Math.hypot(X[i], Y[i]);
          if (r > W - a) { var nx = X[i] / r, ny = Y[i] / r, vn = U[i] * nx + V[i] * ny; X[i] = nx * (W - a); Y[i] = ny * (W - a); if (vn > wd) { it += 2 * (vn - wd); U[i] -= 2 * (vn - wd) * nx; V[i] -= 2 * (vn - wd) * ny; if (vn > .12) Q.vur.push({ a: Math.atan2(ny, nx), t: 0, g: vn }); } }
        }
        for (i = 0; i < N; i++) for (j = 0; j < i; j++) { var dx = X[i] - X[j], dy = Y[i] - Y[j], u = dx * dx + dy * dy; if (u >= 4 * a * a || u < 1e-12) continue; var L = Math.sqrt(u), e = (2 * a - L) / 2; dx /= L; dy /= L; X[i] += dx * e; Y[i] += dy * e; X[j] -= dx * e; Y[j] -= dy * e; var c = (U[i] - U[j]) * dx + (V[i] - V[j]) * dy; if (c < 0) { U[i] -= c * dx; V[i] -= c * dy; U[j] += c * dx; V[j] += c * dy; } }
      }
      Q.basinc += (it / (dt * 6.283 * W) - Q.basinc) * Math.min(1, dt / .55);
      Q.wd = S.sinir((Q.basinc - P0 - KL * (W - 1)) * MU, -.6, .6); Q.W = S.sinir(W + Q.wd * dt, .9, 1.45);
      for (i = Q.vur.length - 1; i >= 0; i--) if ((Q.vur[i].t += dt) > .34) Q.vur.splice(i, 1);
    };
    return Q;
  }

  /* ---- 1. ve 2. adım: ağacın gölgesi, güneş, ipli balon.
     Işık Güneş'ten sola aşağı, birbirine paralel gelir (Güneş ufuktan 60 derece yüksekte). Ağacın tepesinin ışığını kestiği kuşak da bu yönde eğiktir.
     dik(x, y): bir noktanın ışığa dik uzaklığı, ağaç tepesinin boyu (G.as) cinsinden; kuşak GOL[0] ile GOL[1] arasıdır ---- */
  var SN = .866, CS = .5, GOL = [-1.426, 1.649];
  function dik(x, y) { return ((x - G.ax) * SN + (y - G.ay) * CS) / G.as; }
  function isinX(d, y) { return G.ax + (d * G.as - (y - G.ay) * CS) / SN; }      // ışığa dik uzaklığı d olan ışının y yüksekliğindeki yeri
  function isinlar(g) {                                          // hepsi aynı yönde: Güneş'in hizasından başlar, yere varır
    var s = G.as, q0 = (G.gy - G.ay) * SN - (G.gx - G.ax) * CS + G.gr * .3; g.strokeStyle = 'rgba(255,235,150,.42)'; g.lineWidth = .4 * s; g.lineCap = 'round';
    for (var i = 0; i < 7; i++) { var d = (GOL[1] + .62 + i * 1.08) * s, q1 = (G.masa + 30 - G.ay - d * CS) / SN, q = Math.max(q0, (G.isikUst - G.ay - d * CS) / SN); if (q1 > q) { g.beginPath(); g.moveTo(G.ax + d * SN - q * CS, G.ay + d * CS + q * SN); g.lineTo(G.ax + d * SN - q1 * CS, G.ay + d * CS + q1 * SN); g.stroke(); } }
  }
  function kume(g, L, dolgu, w) { L.forEach(function (c) { S.daire(g, c[0], c[1], c[2] + w, INK); }); L.forEach(function (c) { S.daire(g, c[0], c[1], c[2], dolgu); }); }
  function cimCiz(g, renk) { g.fillStyle = renk || CIM; g.fillRect(0, G.masa, S.w, S.h - G.masa); g.fillStyle = INK; g.fillRect(0, G.masa - 2, S.w, Math.max(4, 5 * S.b)); }
  function balonCiz(g, x, y, e, W, ic) {                          // (x, y) ipin bağlandığı düğüm, e eğim, ic: içi görünen balonun havası
    var u = G.R, w = Math.max(3.2, u * .034), ru = ic ? Math.max(5, u * .062) : 0, R = u * W + (ic ? ru / 2 + w : 0), c = -1.14 * R, N = 96, a0 = .45, i, f, r, vur = ic ? ic.vur : [];
    g.save(); g.translate(x, y); g.rotate(e); g.lineJoin = g.lineCap = 'round';
    S.sekil(g, [[0, -.03 * R], [-.075 * R, .1 * R], [.075 * R, .1 * R]], KIRMIZI, INK, w);
    g.beginPath(); for (i = 0; i <= N; i++) { f = a0 + (6.28318 - 2 * a0) * i / N; r = 0; vur.forEach(function (v) { var d = v.a - (1.5708 - f); d -= Math.round(d / 6.28318) * 6.28318; if (d < 1 && d > -1) r += v.g * .0115 * Math.sin(3.1416 * v.t / .34) * Math.exp(-d * d / .11); }); r = R * (1 + Math.min(r, .035) * S.yumusak((f - a0) / .5) * S.yumusak((6.28318 - a0 - f) / .5)); g[i ? 'lineTo' : 'moveTo'](Math.sin(f) * r, c + Math.cos(f) * r); }
    g.quadraticCurveTo(-.1 * R, -.08 * R, -.045 * R, 0); g.lineTo(.045 * R, 0); g.quadraticCurveTo(.1 * R, -.08 * R, Math.sin(a0) * R, c + Math.cos(a0) * R); g.closePath();
    g.fillStyle = ic ? PEMBE : KIRMIZI; g.fill(); if (ic) { g.strokeStyle = INK; g.lineWidth = ru + 2 * w; g.stroke(); g.strokeStyle = KIRMIZI; g.lineWidth = ru; g.stroke(); } else { g.strokeStyle = INK; g.lineWidth = w; g.stroke(); }
    if (ic) for (i = 0; i < ic.n; i++) S.daire(g, ic.X[i] * u, c + ic.Y[i] * u, ic.a * u, BEYAZ, INK, Math.max(1.6, u * .018));
    else { g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = R * .085; g.beginPath(); g.arc(0, c, R * .72, 3.45, 4.2); g.stroke(); if (W > 1.05) { g.setLineDash([R * .07, R * .1]); g.strokeStyle = 'rgba(28,53,86,' + (.6 * Math.min(1, (W - 1.05) * 12)).toFixed(2) + ')'; g.lineWidth = w * .9; g.beginPath(); g.arc(0, -1.14 * u, u, 0, 6.2832); g.stroke(); } }
    g.restore();
  }
  function bahceCiz(g, dt) {
    var A = G.masa, s = G.as, x = G.ax, y = G.ay, w = Math.max(3.4, 4.4 * S.b);
    // ışık ve gölge
    isinlar(g); S.gunes(g, G.gx, G.gy, G.gr);
    S.sekil(g, [[x - 1.543 * s, y - .18 * s], [x + 1.575 * s, y + .57 * s], [isinX(GOL[1], A), A], [isinX(GOL[0], A), A]], 'rgba(28,53,86,.15)');
    // ağaç
    g.fillStyle = GOVDE; g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x - .2 * s, y); g.quadraticCurveTo(x - .16 * s, A - .4 * s, x - .34 * s, A); g.lineTo(x + .34 * s, A); g.quadraticCurveTo(x + .16 * s, A - .4 * s, x + .2 * s, y); g.closePath(); g.fill(); g.stroke();
    kume(g, [[x - .85 * s, y + .22 * s, .8 * s], [x, y - .25 * s, s], [x + .9 * s, y + .18 * s, .78 * s], [x + .05 * s, y + .5 * s, .74 * s]], YAPRAK, w);
    cimCiz(g); var ga = isinX(GOL[0], A), gb = isinX(GOL[1], A), gy = A + Math.max(12, 19 * S.b), gh = Math.max(6, 9.5 * S.b); S.sekil(g, [[x - .3 * s, A + 2], [x + .3 * s, A + 2], [(ga + gb) / 2 + .2 * s, gy + gh * .6], [(ga + gb) / 2, gy - gh * .5]], CIMG); S.oval(g, (ga + gb) / 2, gy, (gb - ga) / 2, gh, 0, CIMG); g.fillStyle = INK; g.fillRect(0, A - 2, S.w, Math.max(4, 5 * S.b));      // gövdenin ve tepenin yerdeki gölgesi
    if (tahmin) { var p = G.pan; if (p[4]) { g.strokeStyle = INK; g.lineWidth = Math.max(3.5, p[2] * .06); g.lineCap = 'round'; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[0], A); g.stroke(); } S.pankart(g, p[0], p[1], p[2], tahmin, INK, p[3]); }
    // ip ve balon
    var hx = topuz ? topuz.tut.x : G.x0, hy = G.hy; if (topuz) { g.strokeStyle = CIMK; g.lineWidth = Math.max(6, 7 * S.b); g.lineCap = 'round'; g.beginPath(); g.moveTo(G.x0, hy); g.lineTo(G.x1, hy); g.stroke(); }
    bx.h = hx; bx.adim(dt); var e = S.sinir(Math.atan2(bx.x - hx, hy - G.dug), -.5, .5) * .7 + (S.az ? 0 : Math.sin(S.t * 1.25) * .018), W = 1 + .26 * isi; if (HAVA) { HAVA.T = isi; HAVA.adim(Math.min(dt, .05)); W = HAVA.W; }
    g.strokeStyle = INK; g.lineWidth = Math.max(2.4, 2.8 * S.b); g.lineCap = 'round'; g.beginPath(); g.moveTo(hx, hy); g.quadraticCurveTo(hx + (bx.x - hx) * .3 + (S.az ? 0 : Math.sin(S.t * 1.7) * 3), (hy + G.dug) / 2, bx.x, G.dug + G.R * .1); g.stroke();
    var rc = G.R * W, d = dik(bx.x + Math.sin(e) * 1.14 * rc, G.dug - Math.cos(e) * 1.14 * rc), r = rc / s, acik = S.yumusak((d - GOL[1] + r) / (2 * r)); isi += (acik - isi) * Math.min(1, dt / 1.05);      // balonun ne kadarı ışıktaysa o kadar ısınır
    balonCiz(g, bx.x, G.dug, e, W, HAVA); if (topuz) topuz.ciz(g); else S.daire(g, hx, hy, Math.max(8, 9 * S.b), SONUK, INK, w * .8);
  }

  /* ---- 3. adım: bilye ve halka. Isınan büyür, soğuyan küçülür (binde birkaç değil yüzde on: göz görsün diye) ---- */
  var BH = null;
  function bhKur() { BH = { Tb: 0, Th: 0, y: -.31, v: 0, dus: false, yerde: false, vurus: 9 }; }
  function Rb() { return 1 + .1 * BH.Tb; } function Rh() { return .95 + .1 * BH.Th; }
  function Alet(tur) {
    var s = tur === 'alev' ? -1 : 1, O = { tur: tur, s: s, x: 0, y: 0, a: -Math.PI / 2, yer: null, hd: null, e: 0 }, boy = tur === 'alev' ? 1.48 : 1.3;
    O.tut = S.tut({ ad: tur === 'alev' ? 'Alev' : 'Buz', cap: 92, cek: function (x, y) { O.x = S.sinir(x, 24, S.w - 24); O.y = S.sinir(y, G.ust + 20, G.masa - 16); O.tut.yer(O.x, O.y); }, birak: function () { var d = uzak(); O.yer = d[1] < (d[0] === 'bilye' ? 3.2 : 2.35) ? d[0] : null; }, tus: function (dx, dy) { O.yer = dy < 0 ? 'bilye' : dy > 0 ? 'halka' : null; } });
    function uzak() {                                              // hangisine tutuluyor, ne kadar uzakta, hedefin yeri (R biriminde)
      var R = G.br, x = (O.x - G.hx) / R, y = (O.y - G.yr) / R, b = y < -.1, p = b ? [0, BH.y] : [(x < 0 ? -1 : 1) * (Rh() + .15), .06]; return [b ? 'bilye' : 'halka', Math.hypot(x - p[0], y - p[1]), p, x, y];
    }
    O.poz = function (yer) {
      var R = G.br; if (!yer) return [G.hx + s * G.dis * R, G.masa - .56 * R];
      if (yer === 'bilye') return [G.hx + s * (Rb() + boy) * (G.capraz ? .72 : .97) * R, G.yr + (BH.y - (Rb() + boy) * (G.capraz ? .69 : .24)) * R]; return [G.hx + s * (Rh() + .2 + boy * (G.capraz ? .62 : .77)) * R, G.yr + (.1 + boy * (G.capraz ? .78 : .64)) * R];
    };
    O.adim = function (dt) {
      if (!O.tut.tutuldu) { var p = O.poz(O.yer), k = Math.min(1, dt * 9); O.x += (p[0] - O.x) * k; O.y += (p[1] - O.y) * k; O.tut.yer(O.x, O.y); }
      var d = uzak(), h = -Math.PI / 2, w = O.yer || O.tut.tutuldu ? S.yumusak(((d[0] === 'bilye' ? 3.5 : 2.9) - d[1]) / .8) : 0, q = Math.atan2(d[2][1] - d[4], d[2][0] - d[3]); if (q > Math.PI / 2) q -= 6.28318; h += (q - h) * w; O.a += (h - O.a) * Math.min(1, dt * 11);
      var ux = d[3] + Math.cos(O.a) * boy, uy = d[4] + Math.sin(O.a) * boy, m = d[0] === 'bilye' ? Math.hypot(ux, uy - BH.y) - Rb() : (function () { var f = Math.atan2(uy / .3, ux), r = Rh() + .1; return Math.hypot(ux - r * Math.cos(f), uy - .3 * r * Math.sin(f)); })();
      O.hd = d[0]; O.e = O.yer || O.tut.tutuldu ? S.sinir(1 - (m - .22) / .4, 0, 1) : 0;
    };
    O.koy = function () { var p = O.poz(O.yer); O.x = p[0]; O.y = p[1]; O.a = -Math.PI / 2; O.tut.yer(O.x, O.y); };
    O.ciz = function (g) {
      var R = G.br, w = Math.max(3, R * .042); g.save(); g.translate(O.x, O.y); g.rotate(O.a); g.lineJoin = g.lineCap = 'round';
      if (tur === 'alev') { g.save(); g.translate(.72 * R, 0); g.rotate(Math.PI / 2); S.alev(g, 0, 0, .64 * R); g.restore(); S.kart(g, .3 * R, -.11 * R, .44 * R, .22 * R, .05 * R, METALK, INK, w); }
      else { S.kart(g, .52 * R, -.39 * R, .78 * R, .78 * R, .14 * R, BUZ, INK, w * 1.1); g.strokeStyle = BEYAZ; g.lineWidth = R * .07; g.beginPath(); g.moveTo(1.12 * R, -.04 * R); g.lineTo(1.12 * R, -.21 * R); g.lineTo(.92 * R, -.21 * R); g.stroke(); S.kart(g, .3 * R, -.07 * R, .24 * R, .14 * R, 2, METALK, INK, w); }
      S.kart(g, -.54 * R, -.17 * R, .88 * R, .34 * R, .17 * R, O.tut.acik ? TUT : SONUK, INK, w); g.restore();
    };
    O.koy(); return O;
  }
  function yay(g, rx, ry, a, b, y, ters) { g.ellipse(G.hx, y, rx, ry, 0, a, b, ters); }
  function bilyeCiz(g, dt) {
    var R = G.br, A = G.masa, w = Math.max(3.4, R * .046), i, q = { bilye: 0, halka: 0 }; cimCiz(g, '#8FB9D3');
    alet.forEach(function (o) { o.adim(dt); q[o.hd] += o.e * (o.tur === 'alev' ? 1 : -1); });
    if (BH.dus) { if (BH.son[0]) BH.Tb += (BH.son[0] - BH.Tb) * Math.min(1, dt / .7); if (BH.son[1]) BH.Th += (BH.son[1] - BH.Th) * Math.min(1, dt / .7); }
    else { BH.Tb += (S.sinir(q.bilye, -1, 1) - BH.Tb) * Math.min(1, dt / (q.bilye ? 1.35 : 3)); BH.Th += (S.sinir(q.halka, -1, 1) - BH.Th) * Math.min(1, dt / (q.halka ? 1.35 : 3)); }
    var rb = Rb(), rh = Rh(), t = .2, th = .13 * R;
    if (!BH.dus) { if (rb <= rh) { BH.dus = true; BH.v = 0; BH.son = [q.bilye < -.3 ? -1 : 0, q.halka > .3 ? 1 : 0]; } else BH.y += (-Math.sqrt(rb * rb - rh * rh) * .954 - BH.y) * Math.min(1, dt * 12); }
    if (BH.dus && !BH.yerde) { var z = (A - G.yr) / R - rb; BH.v += 13 * dt; BH.y += BH.v * dt; if (BH.y > z) { BH.y = z; if (BH.vurus > 5) BH.vurus = 0; if (BH.v > 1.2) BH.v *= -.26; else { BH.v = 0; BH.yerde = true; } } } if (BH.vurus < 5) BH.vurus += dt;
    var renk = function (T) { return T > 0 ? S.karis(METAL, SICAK, T) : S.karis(METAL, SOGUK, -T); }, koyu = function (T) { return T > 0 ? S.karis(METALK, '#A83350', T) : S.karis(METALK, '#4E9FD0', -T); }, ic = rh * R, dis = (rh + t) * R;
    function onceki(T, yol) { var k = S.sinir((Math.abs(T) - .15) * 4, 0, 1); if (k <= 0) return; g.save(); g.setLineDash([R * .08, R * .11]); g.strokeStyle = INK; g.globalAlpha = .65 * k; g.lineWidth = w * .75; g.beginPath(); yol(); g.stroke(); g.restore(); }      // kesikli çizgi ısınmadan önceki boyu gösterir
    // ayaklar
    [[.4, -.16, .5, -.1], [-1, .1, -1.42, 0], [1, .1, 1.42, 0]].forEach(function (b, i) { [[.2, INK], [.2 - 2 * w / R, i ? METALK : '#7F91AB']].forEach(function (c) { g.strokeStyle = c[1]; g.lineWidth = c[0] * R; g.lineCap = 'round'; g.beginPath(); g.moveTo(G.hx + b[0] * dis * .97, G.yr + b[1] * R); g.lineTo(G.hx + b[2] * R, A + b[3] * R - .1 * R); g.stroke(); }); });
    // halkanın arkası, bilye, halkanın önü
    g.lineJoin = g.lineCap = 'round'; g.beginPath(); yay(g, ic, ic * .3, Math.PI, 0, G.yr); yay(g, ic, ic * .3, 0, Math.PI, G.yr + th, true); g.closePath(); g.fillStyle = koyu(BH.Th); g.fill(); g.strokeStyle = INK; g.lineWidth = w * .7; g.stroke();
    g.beginPath(); yay(g, dis, dis * .3, Math.PI, 0, G.yr); yay(g, ic, ic * .3, 0, Math.PI, G.yr, true); g.closePath(); g.fillStyle = renk(BH.Th); g.fill(); g.lineWidth = w; g.beginPath(); yay(g, dis, dis * .3, Math.PI, 0, G.yr); g.stroke(); g.beginPath(); yay(g, ic, ic * .3, Math.PI, 0, G.yr); g.stroke();
    var by = G.yr + BH.y * R; S.daire(g, G.hx, by, rb * R, renk(BH.Tb), INK, w); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = R * .09; g.beginPath(); g.arc(G.hx, by, rb * R * .7, 3.5, 4.25); g.stroke(); onceki(BH.Tb, function () { g.arc(G.hx, by - (BH.dus ? 1 - rb : 0) * R, R, 0, 6.2832); });
    g.beginPath(); yay(g, dis, dis * .3, 0, Math.PI, G.yr); g.lineTo(G.hx - dis, G.yr + th); yay(g, dis, dis * .3, Math.PI, 0, G.yr + th, true); g.closePath(); g.fillStyle = koyu(BH.Th); g.fill(); g.strokeStyle = INK; g.lineWidth = w; g.stroke();
    g.beginPath(); yay(g, dis, dis * .3, 0, Math.PI, G.yr); yay(g, ic, ic * .3, Math.PI, 0, G.yr, true); g.closePath(); g.fillStyle = renk(BH.Th); g.fill(); g.beginPath(); yay(g, dis, dis * .3, 0, Math.PI, G.yr); g.stroke(); g.beginPath(); yay(g, ic, ic * .3, 0, Math.PI, G.yr); g.stroke(); if (BH.dus && BH.y > .9) onceki(BH.Th, function () { yay(g, .95 * R, .285 * R, 0, 6.2832, G.yr); });
    if (BH.vurus < .35) for (i = -1; i < 2; i += 2) for (var j = 0; j < 2; j++) { var f = .25 + j * .5, r0 = (1.12 + BH.vurus * .5) * R; g.globalAlpha = 1 - BH.vurus / .35; g.lineWidth = w; g.beginPath(); g.moveTo(G.hx + i * r0 * Math.cos(f), A - r0 * Math.sin(f) * .7 - 4); g.lineTo(G.hx + i * (r0 + .2 * R) * Math.cos(f), A - (r0 + .2 * R) * Math.sin(f) * .7 - 4); g.stroke(); g.globalAlpha = 1; }
    alet.forEach(function (o) { o.ciz(g); });
  }

  /* ---- 4. adım: elektrik telleri. 50 metrelik açıklıkta alüminyum tel, -15 dereceden 45 dereceye: boyu sıcaklıkla gerçekten böyle uzar, sarkması yedi kat büyük çizilir ---- */
  function sarkma(T) { var L0 = 50 + 8 / 3 * .35 * .35 / 50, L = L0 * (1 + 2.3e-5 * (T + 15)); return Math.sqrt(3 / 8 * 50 * (L - 50)); }
  function kusCiz(g, x, y, r, renk, a, kabarik) {
    var w = Math.max(2.4, r * .15), q = 1 + .16 * kabarik; g.save(); g.translate(x, y); g.rotate(a); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = w; [-.25, .25].forEach(function (d) { g.beginPath(); g.moveTo(d * r, 0); g.lineTo(d * r, -.4 * r); g.stroke(); });
    S.sekil(g, [[-r * .7 * q, -r * 1.2], [-r * 2, -r * .55], [-r * 1.75, -r * .25], [-r * .6 * q, -r * .7]], renk, INK, w); S.daire(g, 0, -r * (.28 + q), r * q, renk, INK, w); S.sekil(g, [[r * .8 * q, -r * (.55 + q)], [r * (.55 + q), -r * (.3 + q)], [r * .85 * q, -r * (.08 + q)]], '#FFD25E', INK, w); S.daire(g, r * .38, -r * (.5 + q), r * .13, INK); g.strokeStyle = INK; g.lineWidth = w; g.beginPath(); g.arc(-r * .18, -r * (.12 + q), r * .5, .3, 2.2); g.stroke(); g.restore();
  }
  var KAR = (function () { var r = S.rasgele(9), L = []; for (var i = 0; i < 34; i++) L.push([r(), r(), .6 + r() * .8, r() * 6]); return L; })();
  function telCiz(g, dt) {
    var A = G.masa, k = topuz ? topuz.k : 0, xa = G.d0, xb = G.d1, b = S.b, w = Math.max(3.4, 4.4 * b), i; mev += (k - mev) * Math.min(1, dt * 7); var m = mev, T = -15 + 60 * m, olcek = 7 * (xb - xa) / 50, s0 = sarkma(-15) * olcek, s = sarkma(T) * olcek, y1 = G.dy, y2 = y1 + G.ara;
    g.fillStyle = S.karis('#CBDAE7', KAGIT, m); g.fillRect(0, 0, S.w, S.h); if (m > .02) S.gunes(g, G.tg[0], S.ara(G.masa + G.tg[2], G.tg[1], S.yumusak(m)), G.tg[2]);
    // arkadaki ağaç: kışın çıplak, yazın yapraklı
    var ax = G.agac[0], as = G.agac[1], ay = A - as * 1.9; g.strokeStyle = INK; g.lineCap = 'round'; [[.3, INK], [.3 - 2 * w / as, GOVDE]].forEach(function (c) { g.strokeStyle = c[1]; g.lineWidth = Math.max(2, c[0] * as); g.beginPath(); g.moveTo(ax, A); g.lineTo(ax, ay); g.moveTo(ax, A - as * .95); g.lineTo(ax - as * .5, ay + as * .1); g.moveTo(ax, A - as * 1.15); g.lineTo(ax + as * .52, ay + as * .05); g.stroke(); });
    if (m > .1) { var q = S.yumusak((m - .1) / .8); kume(g, [[ax - .55 * as, ay + .1 * as, .56 * as * q], [ax, ay - .3 * as, .72 * as * q], [ax + .58 * as, ay + .08 * as, .54 * as * q]], YAPRAK, w * Math.min(1, q * 2)); }
    cimCiz(g, S.karis('#F4FAFD', CIM, S.yumusak((m - .15) / .6)));
    // direkler
    [xa, xb].forEach(function (x) { var e = Math.max(11, G.T * .034); S.kart(g, x - e / 2, y1 - G.T * .07, e, A - y1 + G.T * .07 + 3, e * .3, GOVDE, INK, w); [y1, y2].forEach(function (y) { S.kart(g, x + (x === xa ? e * .2 : -e * 1.1), y - e * .42, e * .9, e * .84, e * .25, BUZ, INK, w * .8); }); });
    // teller
    var yol = function (y, s) { g.beginPath(); for (var i = 0; i <= 40; i++) { var u = i / 40; g[i ? 'lineTo' : 'moveTo'](S.ara(xa + G.T * .034, xb - G.T * .034, u), y + 4 * s * u * (1 - u)); } g.stroke(); };
    g.strokeStyle = INK; if (m > .06) { g.save(); g.globalAlpha = .45 * Math.min(1, m * 4); g.setLineDash([9 * b + 2, 9 * b + 3]); g.lineWidth = Math.max(2, 2.4 * b); yol(y1, s0); g.restore(); } g.lineWidth = Math.max(3.2, 4 * b); yol(y2, s); yol(y1, s);
    [[.27, '#3E7BC4'], [.37, '#D9496A'], [.7, '#2F9184']].forEach(function (u, i) { var x = S.ara(xa + G.T * .034, xb - G.T * .034, u[0]); kusCiz(g, x, y1 + 4 * s * u[0] * (1 - u[0]) - 1, G.ks, u[1], Math.atan(4 * s * (1 - 2 * u[0]) / (xb - xa)), 1 - m); });
    if (m < .7) { g.globalAlpha = 1 - m / .7; KAR.forEach(function (f) { var y = (f[1] + (S.az ? 0 : S.t * .07 * f[2])) % 1, x = G.sol + f[0] * (S.w - G.sol) + (S.az ? 0 : Math.sin(S.t * .9 + f[3]) * 10); S.daire(g, x, G.ust0 + y * (A - G.ust0), f[2] * 4.2 * Math.max(.7, b), BEYAZ); }); g.globalAlpha = 1; }
    if (topuz) { var r = G.ray, z = G.ik; topuz.ciz(g); S.kar(g, r[0] - z * 3, r[1], z * .8, INK); S.daire(g, r[2] + z * 3, r[3], z * .56, '#FFC93C', INK, Math.max(2.4, 3 * b)); for (i = 0; i < 8; i++) { var f = i * Math.PI / 4; g.strokeStyle = INK; g.lineWidth = Math.max(2.4, 3 * b); g.beginPath(); g.moveTo(r[2] + z * 3 + Math.cos(f) * z * .82, r[3] + Math.sin(f) * z * .82); g.lineTo(r[2] + z * 3 + Math.cos(f) * z * 1.06, r[3] + Math.sin(f) * z * 1.06); g.stroke(); } }
  }

  /* ---- 5. adım: sıkışmış kapak, iki musluk ---- */
  function muslukCiz(g, x, y, u, yon, renk) {                      // yon 1: ağzı sağa bakar
    var w = Math.max(3.4, u * .1); g.save(); g.translate(x, y); g.scale(yon, 1); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = w; g.fillStyle = METAL;
    S.kart(g, -u * .16, -u * .8, u * .32, u * .5, 2, METAL, INK, w); g.lineWidth = u * .5; g.beginPath(); g.moveTo(-u * .6, -u); g.lineTo(u * .6, -u); g.stroke();
    g.fillStyle = METAL; g.lineWidth = w; g.beginPath(); g.moveTo(-u * 1.6, -u * .34); g.lineTo(u * .8, -u * .34); g.quadraticCurveTo(u * 1.42, -u * .34, u * 1.42, u * .3); g.lineTo(u * 1.42, u * .74); g.lineTo(u * .62, u * .74); g.lineTo(u * .62, u * .42); g.quadraticCurveTo(u * .6, u * .34, u * .4, u * .34); g.lineTo(-u * 1.6, u * .34); g.closePath(); g.fill(); g.stroke(); S.kart(g, -u * 1.9, -u * .62, u * .4, u * 1.24, 3, METALK, INK, w); S.daire(g, 0, 0, u * .2, renk, INK, w * .8); g.restore();
    var f = S.az ? .35 : (S.t * .55 + (yon > 0 ? 0 : .5)) % 1, X = x + yon * u * 1.02, Y = y + u * (1.05 + 1.5 * f * f), r = u * .2; if (f < .86) { g.beginPath(); g.moveTo(X, Y - r * 1.9); g.quadraticCurveTo(X + r * 1.5, Y - r * .1, X + r * .8, Y + r * .6); g.quadraticCurveTo(X, Y + r * 1.25, X - r * .8, Y + r * .6); g.quadraticCurveTo(X - r * 1.5, Y - r * .1, X, Y - r * 1.9); g.closePath(); g.fillStyle = renk; g.fill(); g.strokeStyle = INK; g.lineWidth = w * .7; g.stroke(); }
  }
  function kavanozCiz(g) {
    var A = G.masa, x = G.kx, h = G.kh, e = h * .74, w = Math.max(4, h * .016), ky = A - h, kb = h * .15, i; cimCiz(g, '#8FB9D3');
    // cam ve reçel
    var yol = function (i) { g.beginPath(); g.moveTo(x - e * .39 + i, ky + kb); g.lineTo(x - e * .39 + i, ky + kb * 1.45); g.quadraticCurveTo(x - e * .5 + i, ky + kb * 1.7, x - e * .5 + i, ky + kb * 2.5); g.lineTo(x - e * .5 + i, A - h * .09); g.quadraticCurveTo(x - e * .5 + i, A - i, x - e * .4 + i, A - i); g.lineTo(x + e * .4 - i, A - i); g.quadraticCurveTo(x + e * .5 - i, A - i, x + e * .5 - i, A - h * .09); g.lineTo(x + e * .5 - i, ky + kb * 2.5); g.quadraticCurveTo(x + e * .5 - i, ky + kb * 1.7, x + e * .39 - i, ky + kb * 1.45); g.lineTo(x + e * .39 - i, ky + kb); g.closePath(); };
    yol(0); g.fillStyle = '#EAF6FC'; g.fill(); g.save(); yol(w * 2.2); g.clip(); g.fillStyle = RECEL; g.fillRect(x - e, ky + kb * 2.6, 2 * e, h); [[-.3, .42], [-.08, .56], [.17, .4], [.31, .62], [-.24, .75], [.05, .82], [.27, .88], [-.36, .93]].forEach(function (c) { S.daire(g, x + c[0] * e, ky + c[1] * h, h * .062, '#8F1D38'); S.daire(g, x + c[0] * e - h * .018, ky + c[1] * h - h * .02, h * .014, 'rgba(255,255,255,.75)'); }); g.restore();
    yol(0); g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = 'round'; g.stroke(); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = h * .022; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - e * .41, ky + h * .42); g.lineTo(x - e * .41, ky + h * .7); g.stroke();
    // metal kapak
    S.kart(g, x - e * .47, ky, e * .94, kb * 1.12, kb * .25, METAL, INK, w); g.strokeStyle = METALK; g.lineWidth = w * .9; for (i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(x + i * e * .1, ky + kb * .3); g.lineTo(x + i * e * .1, ky + kb * .82); g.stroke(); }
    muslukCiz(g, x - G.md, G.my, G.mu, 1, KIRMIZI); muslukCiz(g, x + G.md, G.my, G.mu, -1, '#3E8BE0');
    g.strokeStyle = KIRMIZI; g.lineWidth = Math.max(3.4, G.mu * .13); g.lineCap = 'round'; [-.5, .1].forEach(function (d, j) { g.beginPath(); for (i = 0; i <= 14; i++) { var q = i / 14, X = x - G.md + (d + .15) * G.mu + Math.sin(q * 6 - (S.az ? 0 : S.t * 2) + j * 2) * G.mu * .13 * (.4 + q), Y = G.my - G.mu * (1.55 + 1.05 * q); g[i ? 'lineTo' : 'moveTo'](X, Y); } g.stroke(); }); S.kar(g, x + G.md, G.my - G.mu * 2.05, G.mu * .46, '#2F78CC');
  }

  function ciz(g, dt) {
    g.fillStyle = KAGIT; g.fillRect(0, 0, S.w, S.h);
    if (sahne === 'bahce') bahceCiz(g, dt); else if (sahne === 'bilye') bilyeCiz(g, dt); else if (sahne === 'tel') telCiz(g, dt); else kavanozCiz(g);
    if (G.bak) G.bak(dt);
  }

  /* ---- yerleşim ---- */
  function yerles() {
    var ust, T, tel = sahne === 'tel'; G.masa = S.dik ? S.h - S.altta - (tel ? 76 : 6) : S.h - (S.kisa ? 65 : 90); ust = S.dik ? S.ust - 2 : S.kisa ? 12 : 24; T = G.masa - ust; G.ust = ust; G.T = T;
    // bahçe
    var us = S.dik ? 1.3 : S.kisa ? .5 : .72, en0 = S.dik ? S.w - 8 : S.w * .575, bu = S.dik && S.altta > 200 ? Math.max(146, S.ust - 78) : ust, bT = G.masa - bu, kat = S.dik ? 6.95 : 6.8; G.hy = G.masa - 4;      // telefonda üç seçenek varken söz kısa: sahne yukarı doğru büyür
    G.as = Math.min((bT - 46) / (us + 3.92), en0 / kat); G.ay = Math.max(bu + us * G.as, G.masa - 5.5 * G.as); G.ax = (S.dik ? 4 : S.w * .42) + (S.dik ? 2.68 : 2.6) * G.as + (en0 - kat * G.as) * .15; G.R = 1.13 * G.as; G.dug = G.ay + 3.92 * G.as;
    G.x0 = G.ax - 1.345 * G.as; G.x1 = G.ax + 2.6 * G.as + 3; G.isikUst = S.dik ? bu + 8 : 74;          // başta bütünüyle gölge kuşağının ortasında, sonunda bütünüyle ışıkta
    G.gr = S.sinir(bT * .08, 20, 46); G.gx = S.w - G.gr * (S.dik ? 1.3 : 1.5); G.gy = S.dik ? bu + G.gr * 1.2 : 66 + G.gr * 1.3;
    G.pan = S.dik ? [G.ax + .5 * G.as, G.masa - 12, 46, 1, 1] : [G.x0 - 1.34 * G.as, G.masa, S.kisa ? 62 : 112 * S.b, -1, 0];
    // bilye ve halka
    var en = S.dik ? S.w - 6 : S.w * .575; G.br = Math.min(T / (S.dik ? 5.1 : 4.75), en / 5.6); G.hx = S.dik ? S.w / 2 : S.w * .7; G.yr = G.masa - 2.42 * G.br; G.dis = S.sinir(en / 2 / G.br - .45, 2.34, 2.92); G.capraz = G.dis < 2.75;
    // teller
    G.d0 = S.dik ? 26 : S.w * .465; G.d1 = S.dik ? S.w - 26 : S.w * .945; G.dy = ust + T * (S.dik ? .2 : S.kisa ? .3 : .2); G.ara = Math.max(18, T * .09); G.agac = [0, Math.min(T * .15, 74)]; G.agac[0] = G.d1 - G.agac[1] * 1.4 - T * .035; G.ks = S.sinir(T * .03, 9, 17); G.sol = S.dik ? 0 : S.w * .43; G.ust0 = S.dik ? ust - 14 : 0; G.ik = Math.max(15, 19 * S.b); var tr = S.sinir(T * .07, 17, 40); G.tg = [S.w * (S.dik ? .5 : .62), S.dik ? ust + tr : S.kisa ? 40 : 28 + tr * 1.3, tr];
    var ry = S.dik ? G.masa + 42 : S.ara(G.masa, S.h, S.kisa ? .52 : .5), rm = S.dik ? S.w / 2 : S.w * .705, re = S.dik ? S.w * .25 : S.w * .14; G.ray = [rm - re, ry, rm + re, ry];
    // kavanoz
    G.kh = Math.min(T * .66, S.w * (S.dik ? .62 : .28)); G.kx = S.dik ? S.w / 2 : S.w * .7; G.mu = Math.min(G.kh * .108, S.dik ? (S.w / 2 - 8 - G.kh * .37) / 4.05 : 99); G.md = G.kh * .37 + G.mu * 2.1; G.my = G.masa - G.kh - G.mu * (S.kisa ? .2 : .9);
    if (topuz) topuz.duzelt(); alet.forEach(function (o) { if (!o.tut.tutuldu) o.koy(); }); if (!topuz) bx.koy(G.x0); else bx.koy(topuz.tut.x);
  }
  function sifirla(s) { sahne = s; tahmin = null; topuz = null; alet = []; HAVA = null; G.bak = null; isi = 0; mev = 0; yerles(); }
  function ipKur() { topuz = S.topuz({ ad: 'Balonun ipi: gölge ile güneş arasında taşı', k: 0, ray: false, ink: INK, adim: .12, yer: function () { return [G.x0, G.hy, G.x1, G.hy]; } }); topuz.duzelt(); }
  function gotur() { S.yuru(topuz.k, 1, 1300, topuz.koy); return true; }

  var adimlar = [
    /* 1. Tahmin et, balonu güneşe taşı */
    { iki: true, gir: function () {
        sifirla('bahce'); var self = this;
        S.de('Balonu gölgeden güneşe götürsek ne olur?');
        S.secenek(['Küçülür', 'Aynı kalır', 'Şişer'], sec);
        function sec(i) {
          tahmin = ['küçülür', 'aynı kalır', 'şişer'][i]; S.dugmeSayisi(1); S.de('Bayrakta tahminin yazıyor. Balonu güneşe götür.', 'İpinin ucundan tut.'); ipKur(); self.ileri = gotur;
          G.bak = function () { if (isi < .9) return; G.bak = null; self.ileri = null; S.sonra(350, function () { S.de(i === 2 ? 'Bildin. Kimse üflemedi ama balon şişti.' : 'Kimse üflemedi ama balon şişti.', 'Kesikli çizgi gölgedeki boyu.'); S.devam(); }); };
        }
        this.ileri = function () { sec(2); };
      } },
    /* 2. İçine bak */
    { gir: function () {
        sifirla('bahce'); HAVA = Hava(24, .085); ipKur(); var self = this, sicakta = 0, golgede = 0, sordu = false;
        S.de('İçinde ne değişti? Güneşe ve gölgeye taşıyıp bak.', 'Beyaz yuvarlaklar havanın tanecikleri.');
        G.bak = function (dt) { if (isi > .85) sicakta += dt; if (isi < .25) golgede += dt; if (!sordu && golgede > .6 && sicakta > (topuz.tut.tutuldu ? 5 : 1.7)) sor(); };
        function sor() { sordu = true; S.dugmeSayisi(3); S.de('İçinde ne değişti?', 'İstersen bir daha gölgeye götürüp bak.'); S.secenek(['Tanecikler çoğaldı', 'Tanecikler büyüdü', 'Tanecikler hızlandı'], sec); self.ileri = function () { sec(2); }; }
        function sec(i) { G.bak = null; self.ileri = null; S.dugmeSayisi(1); S.de(i === 2 ? 'Bildin. Hızlandılar, balonu dışarı itiyorlar.' : 'Sayıları da boyları da aynı. Hızlandılar, balonu dışarı itiyorlar.', i === 2 ? 'Sayıları da boyları da aynı kaldı.' : 'Çoğu insan böyle düşünür. Hep 24 tanecik vardı.'); S.devam(); }
        this.ileri = gotur;
      } },
    /* 3. Görev: bilyeyi halkadan geçir */
    { gir: function () {
        sifirla('bilye'); bhKur(); alet = [Alet('alev'), Alet('buz')]; var self = this, dar = false;
        S.de('Bilye halkadan geçmiyor. Geçir onu!', 'Alevi ya da buzu istediğin yere götür.');
        G.bak = function () {
          if (BH.dus) { if (!BH.yerde) { if (alet[0].tut.acik) alet.forEach(function (o) { o.tut.goster(false); }); self.ileri = null; return; } G.bak = null; var h = BH.Th > .25, b = BH.Tb < -.25; alet.forEach(function (o) { if (o.yer !== 'halka') o.yer = null; });
            S.sonra(300, function () {
              if (h) { S.de(b ? 'Geçti! Halkanın deliği büyüdü, bilye küçüldü.' : 'Geçti! Isınan halkanın deliği de büyüdü.', 'Metal ısınınca her yanı genişler, deliği de.'); S.devam(); }
              else { S.de('Geçti! Soğuyan bilye küçüldü.', 'Buz olmasaydı ne yapardın?'); S.dugmeSayisi(2); S.secenek(['Alevle dene', 'Devam'], function (i) { if (i) S.git(S.i + 1); else { S.dugmeSayisi(1); yeniden(); } }); self.ileri = function () { S.git(S.i + 1); }; }
            }); return; }
          var d = Rb() - Rh(); if (!dar && d > .1) { dar = true; S.de('Şimdi daha da sıkıştı.', BH.Tb > .3 ? BH.Th < -.3 ? 'Bilye büyüdü, delik küçüldü.' : 'Isınan bilye büyüdü.' : 'Soğuyan halkanın deliği küçüldü.'); } else if (dar && d < .07) { dar = false; S.de('Bilye halkadan geçmiyor. Geçir onu!', 'Bir de öbürüne tut.'); }
        };
        var bak = G.bak; function yeniden() { bhKur(); dar = false; alet[1].tut.goster(false); alet[1].yok = true; alet[0].tut.goster(true); alet = [alet[0]]; S.de('Buz yok. Bilyeyi yalnız alevle geçir.', 'Alevi neye tutmalı?'); G.bak = bak; self.ileri = isit; }
        function isit() { alet[0].yer = 'halka'; return true; }
        this.ileri = isit;
      } },
    /* 4. Adını koy: teller */
    { gir: function () {
        sifirla('tel'); var self = this, t = 0;
        S.de('Telleri kıştan yaza götür.', 'Gözün tellerde olsun.');
        topuz = S.topuz({ ad: 'Mevsim: kıştan yaza', k: 0, ink: INK, ray: '#6C93AE', yer: function () { return G.ray; } }); topuz.duzelt();
        G.bak = function (dt) { if (mev > .93) t += dt; if (t < .5) return; G.bak = null; self.ileri = null; S.de('Isınan tel uzadı, sarktı.', 'Isınıp büyümeye genleşme, soğuyup küçülmeye büzülme denir.'); S.devam(); };
        this.ileri = function () { S.yuru(topuz.k, 1, 2200, topuz.koy); return true; };
      } },
    /* 5. Son soru */
    { son: true, gir: function () {
        sifirla('kavanoz'); S.de('Kavanozun metal kapağı sıkıştı. Sıcak suya mı tutarsın, soğuk suya mı?', 'Yanındakiyle konuş: Neden?');
        S.bitir({ devam: [{ ad: 'Gaz laboratuvarı', baslik: 'PhET: Gazlara Giriş', phet: 'https://phet.colorado.edu/sims/html/gases-intro/latest/gases-intro_tr.html' }] });
      } }
  ];
  S.kur({ sutun: true, kagit: KAGIT, yazi: INK, altyazi: INK, odak: INK, yerles: yerles, ciz: ciz, adimlar: adimlar });
  window.__D = { G: G, dik: dik, GOL: GOL, bx: bx, Hava: Hava, hava: function () { return HAVA; }, isi: function () { return isi; }, bh: function () { return BH; }, alet: function () { return alet; }, topuz: function () { return topuz; }, sarkma: sarkma, mev: function () { return mev; } };
})();

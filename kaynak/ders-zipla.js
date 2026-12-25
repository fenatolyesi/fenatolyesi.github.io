// başlık: Zıplayan topun enerjisi nereye gidiyor?
// araç
(function () {
  'use strict';
  var KAGIT = '#F7E7B4', INK = '#3A2A12', BEYAZ = '#FFFFFF', ZEMIN = '#D9A566', ZEMIN2 = '#BC8747', DUVAR = '#EBD798', MOR = '#7B5CC9', MOR2 = '#EDE5FC', MAVI = '#2F86DC', ESNEK = '#9CCBF2', SARI = '#FFC93C', ISI = '#D3315F', TUT = '#FF7033', YESIL = '#2E8B7A', TEN = '#F0BF98';
  var G = {}, sahne = 'birak', tahmin = null, topuz = null, kam = null;
  var px = function (x) { return G.x + x * G.u; }, py = function (y) { return G.y - y * G.u; };
  function kalin(k) { return Math.max(3, G.u * (k || .06)); }
  var SAK = {};
  function sakla(g, ad, an, is) {                                  // kıpırdamayan arka plan bir kez çizilir, her karede hazır resim basılır
    var o = Math.min(2, window.devicePixelRatio || 1), k = [S.w, S.h, o, G.u, G.x, G.y, an].join(), c = SAK[ad] = SAK[ad] || { t: document.createElement('canvas') }, q; if (c.k !== k) { c.k = k; c.t.width = Math.round(S.w * o); c.t.height = Math.round(S.h * o); q = c.t.getContext('2d', { alpha: false }); q.scale(o, o); q.fillStyle = KAGIT; q.fillRect(0, 0, S.w, S.h); is(q); } g.drawImage(c.t, 0, 0, S.w, S.h);
  }
  function cizgi(g, L, renk, w) { g.strokeStyle = renk; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); L.forEach(function (p, i) { g[i ? 'lineTo' : 'moveTo'](p[0], p[1]); }); g.stroke(); }

  /* ---- Topun filmi, kesin hesap. Yükseklik birimi bırakma yüksekliği, zaman birimi ilk düşüşün süresi, enerji birimi baştaki enerji.
     Havada: h = E - (t - tepe)^2, hareket enerjisi = (t - tepe)^2, toplamı E. Yerde (C süresince) top ezilir ve açılır, bu sırada E'nin bir bölümü ısıya döner.
     Her an: yükseklik + ezilme + hareket + ısı = 1 ---- */
  var TAU = .48, C = .12, HB = 5, R = .36, VX = .665;
  function Film(q, hamur) {
    var P = [{ t: 0, s: 1, E: 1, tepe: 0, n: 0 }], t = 1, E = 1, n = 0, F, r;
    while (E > 0) { F = E * q < .02 ? 0 : E * q; n++; P.push({ t: t, s: C, yer: true, E: E, F: F, n: n }); t += C; E = F; if (E > 0) { r = Math.sqrt(E); P.push({ t: t, s: 2 * r, E: E, tepe: t + r, n: n }); t += 2 * r; } }
    return { P: P, son: t, hal: function (t) {
      if (t >= this.son) return { h: 0, k: 0, e: 0, isi: 1, ez: hamur ? 1 : 0, n: n }; var i = 0, p, d, s, E, c; t = Math.max(0, t); while (t >= P[i].t + P[i].s && i < P.length - 1) i++; p = P[i];
      if (!p.yer) { d = t - p.tepe; return { h: p.E - d * d, k: d * d, e: 0, isi: 1 - p.E, ez: 0, n: p.n }; }
      s = (t - p.t) / p.s; E = p.E - (p.E - p.F) * (s + Math.sin(2 * Math.PI * s) / (2 * Math.PI)); c = Math.cos(Math.PI * s); return hamur ? { h: 0, k: E, e: 0, isi: 1 - E, ez: S.yumusak(s), n: p.n } : { h: 0, k: E * c * c, e: E - E * c * c, isi: 1 - E, ez: Math.sqrt(E) * Math.sin(Math.PI * s), n: p.n };
    } };
  }
  var film = Film(Math.SQRT1_2), tepeler = film.P.filter(function (p) { return !p.yer; }), vurus = film.P.filter(function (p) { return p.yer; });
  function xi(t) { return VX * S.sinir(t, 0, film.son); }

  /* ---- toplar: (x, y) en alt noktası ---- */
  function topCiz(g, x, y, r, ez, don, tur) {
    var u = G.u, q = r * u, sy = 1 - .4 * ez, sx = 1 + .28 * ez, w = kalin(.055);
    if (tur === 'hamur') { sy = 1 - .66 * ez; sx = 1 + .75 * ez; }
    g.save(); g.translate(px(x), py(y) - q * sy); g.scale(sx, sy); S.daire(g, 0, 0, q, tur === 'tenis' ? '#D3E04C' : tur === 'super' ? '#2FA79B' : tur === 'hamur' ? '#B98AD6' : MOR); g.beginPath(); g.arc(0, 0, q, 0, 7); g.clip(); g.rotate(don || 0);
    if (!tur) { g.fillStyle = MOR2; g.fillRect(-q, -q * .26, 2 * q, q * .52); g.fillStyle = INK; g.fillRect(-q, -q * .31, 2 * q, Math.max(1.6, q * .1)); g.fillRect(-q, q * .21, 2 * q, Math.max(1.6, q * .1)); }
    if (tur === 'tenis') { g.strokeStyle = BEYAZ; g.lineWidth = Math.max(2.4, q * .17); [-1, 1].forEach(function (k) { g.beginPath(); g.arc(k * q * 1.25, 0, q * .92, 0, 7); g.stroke(); }); }
    if (tur === 'super') { [['#F6C945', .72], ['#E4587A', .42], ['#F4F0E4', .16]].forEach(function (k) { S.oval(g, q * .12, 0, q * k[1] * 1.25, q * k[1] * .72, .6, k[0]); }); }
    if (tur === 'hamur') { g.strokeStyle = '#9A69BC'; g.lineWidth = Math.max(2.2, q * .12); g.lineCap = 'round'; g.beginPath(); g.arc(-q * .1, q * .25, q * .5, 3.6, 5.2); g.moveTo(q * .5, -q * .1); g.arc(q * .25, -q * .1, q * .25, 0, 1.4); g.stroke(); }
    g.restore(); S.oval(g, px(x), py(y) - q * sy, q * sx, q * sy, 0, null, INK, w);
  }
  function hayalet(g, x, h, koyu) { g.globalAlpha = koyu || .55; g.setLineDash([2, Math.max(6, G.u * .11)]); g.lineCap = 'round'; S.daire(g, px(x), py(h * HB + R), R * G.u, null, INK, Math.max(2.4, G.u * .045)); g.setLineDash([]); g.globalAlpha = 1; }
  function iz(g, t, koyu) {                                        // topun geçtiği yol ve zıplayışların tepeleri
    var i, k, p, s; g.globalAlpha = .42 * (koyu === undefined ? 1 : koyu); g.strokeStyle = INK; g.lineWidth = Math.max(2.2, G.u * .04); g.lineCap = 'round'; g.setLineDash([.5, Math.max(5.5, G.u * .1)]); g.beginPath();
    for (i = 0; i < tepeler.length; i++) { p = tepeler[i]; if (p.t > t) break; for (k = 0; k <= 16; k++) { s = Math.min(t, p.t + p.s * k / 16); g[k ? 'lineTo' : 'moveTo'](px(xi(s)), py(film.hal(Math.min(s, p.t + p.s - 1e-9)).h * HB + R)); if (s === t) break; } } g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
    tepeler.forEach(function (p) { if (t > p.tepe + .02 && p.E * HB > .55) hayalet(g, xi(p.tepe), p.E); });
  }
  function oda(g) {
    var u = G.u, w = kalin(), i; g.fillStyle = DUVAR; g.fillRect(-9, py(.5), S.w + 18, .5 * u + 2); g.fillStyle = ZEMIN; g.fillRect(-9, py(0), S.w + 18, S.h); g.strokeStyle = ZEMIN2; g.lineWidth = Math.max(2, u * .035); g.lineCap = 'round'; g.beginPath();
    for (i = 1; i < 7; i++) { var y = py(0) + u * (.36 * i + .1 * i * i); if (y > S.h) break; g.moveTo(-9, y); g.lineTo(S.w + 9, y); } g.stroke(); cizgi(g, [[-9, py(0)], [S.w + 9, py(0)]], INK, w);
  }

  /* ---- çocuk: önden, boyu 6,4 birim; el: topu tutan elin yeri ---- */
  function uzuv(g, L, k, renk, w) { [[k + w * 1.7, INK], [k, renk]].forEach(function (c) { g.strokeStyle = c[1]; g.lineWidth = c[0]; g.lineCap = g.lineJoin = 'round'; g.beginPath(); L.forEach(function (p, i) { g[i ? 'lineTo' : 'moveTo'](p[0], p[1]); }); g.stroke(); }); }
  function diz(a, c, u, v) { var dx = c[0] - a[0], dy = c[1] - a[1], d = Math.min(u + v - .001, Math.hypot(dx, dy)), k = (u * u - v * v + d * d) / (2 * d), h = Math.sqrt(Math.max(0, u * u - k * k)), ex = dx / d, ey = dy / d; return [a[0] + ex * k + ey * h, a[1] + ey * k - ex * h]; }
  function parmak(g, cx, el, ac) { var u = G.u, X = px(cx + el[0]), Y = py(el[1]); [-1, 0, 1].forEach(function (k) { uzuv(g, [[X + k * .09 * u, Y], [X + k * S.ara(.21, .3, ac) * u, Y + S.ara(k ? .3 : .34, .24, ac) * u]], .13 * u, TEN, kalin(.05)); }); S.daire(g, X, Y - .02 * u, .2 * u, TEN); }
  function cocukCiz(g, cx, el, bak, mutlu) {
    var u = G.u, w = kalin(.065), P = function (x, y) { return [px(cx + x), py(y)]; }, om = [.84, 3.98], dr = diz(om, el, 1.17, 1.17), so = [-.84, 3.98], sd = [-1.3, 3.1], se = [-1.16, 2.2], yar = function (a, b, k) { return P(S.ara(a[0], b[0], k), S.ara(a[1], b[1], k)); };
    [-1, 1].forEach(function (k) { uzuv(g, [P(k * .42, 2.3), P(k * .5, .5)], .66 * u, '#4A5A8C', w); var X = px(cx + k * .56), Y = py(0); S.kart(g, X - .47 * u, Y - .5 * u, .94 * u, .5 * u, .22 * u, '#C98F4E', INK, w); S.kart(g, X - .47 * u, Y - .16 * u, .94 * u, .16 * u, .06 * u, BEYAZ, INK, w * .8); });
    uzuv(g, [P(so[0], so[1]), P(sd[0], sd[1]), P(se[0], se[1])], .4 * u, TEN, w); uzuv(g, [P(so[0], so[1]), yar(so, sd, .66)], .6 * u, YESIL, w); uzuv(g, [P(om[0], om[1]), P(dr[0], dr[1]), P(el[0], el[1])], .4 * u, TEN, w); uzuv(g, [P(om[0], om[1]), yar(om, dr, .62)], .6 * u, YESIL, w);
    S.kart(g, px(cx - .26), py(4.85), .52 * u, .7 * u, .1 * u, TEN, INK, w); function govde() { g.beginPath(); [['moveTo', -.42, 4.42], ['quadraticCurveTo', -1.06, 4.36, -1.06, 3.85], ['lineTo', -.98, 2.3], ['quadraticCurveTo', -.97, 2.05, -.75, 2.05], ['lineTo', .75, 2.05], ['quadraticCurveTo', .97, 2.05, .98, 2.3], ['lineTo', 1.06, 3.85], ['quadraticCurveTo', 1.06, 4.36, .42, 4.42], ['quadraticCurveTo', 0, 4.08, -.42, 4.42]].forEach(function (k) { var a = P(k[1], k[2]); if (k.length > 3) a = a.concat(P(k[3], k[4])); g[k[0]].apply(g, a); }); g.closePath(); }
    govde(); g.fillStyle = YESIL; g.fill(); g.save(); govde(); g.clip(); g.fillStyle = '#F4EBCF'; g.fillRect(px(cx - 1.2), py(3.42), 2.4 * u, .36 * u); g.restore(); govde(); g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = 'round'; g.stroke();
    var X = px(cx), Y = py(5.46), r = .93 * u; [-1, 1].forEach(function (k) { S.daire(g, X + k * r * 1.0, Y + r * .1, r * .2, TEN, INK, w); }); S.daire(g, X, Y, r, TEN, INK, w); g.beginPath(); g.arc(X, Y, r * 1.03, Math.PI * 1.02, Math.PI * 1.98); [[.72, -.18, .62, -.42], [.4, -.16, .24, -.44], [.02, -.14, -.16, -.42], [-.4, -.12, -.52, -.36], [-.76, -.08, -1.02, -.07]].forEach(function (k) { g.quadraticCurveTo(X + k[0] * r, Y + k[1] * r, X + k[2] * r, Y + k[3] * r); }); g.closePath(); g.fillStyle = '#5B3A22'; g.fill(); g.strokeStyle = INK; g.lineWidth = w; g.stroke();
    [-1, 1].forEach(function (k) { S.oval(g, X + (k * .36 + bak[0] * .15) * r, Y + (.14 + bak[1] * .15) * r, r * .085, r * .115, 0, INK); S.daire(g, X + k * r * .58, Y + r * .4, r * .13, 'rgba(226,110,90,.35)'); }); g.beginPath(); g.moveTo(X - r * .26, Y + r * .5); g.quadraticCurveTo(X, Y + r * (mutlu ? .86 : .72), X + r * .26, Y + r * .5); g.lineWidth = w; g.lineCap = 'round'; g.stroke();
  }

  /* ---- 1. adım: çocuk topu bırakır ---- */
  var A = null, FX = xi(tepeler[1].tepe);
  function birakSahne(g, dt) {
    var u = G.u, w = kalin(); if (A.kos) { A.t += dt / TAU; A.kol = Math.min(1, A.kol + dt * 1.6); if (A.t >= film.son && !A.bitti) { A.bitti = true; if (G.bitti) G.bitti(); } } var d = film.hal(A.t), x = xi(A.t), y = d.h * HB, cx = -2.02, q = S.yumusak(A.kol);
    oda(g); if (A.kos) { if (A.bitti) A.sol = Math.min(1, A.sol + dt); iz(g, A.t, 1 - .45 * A.sol); }
    var fy = py(A.f * HB + R), X = px(FX); cizgi(g, [[X, py(0)], [X, fy]], INK, Math.max(4, u * .085)); S.sekil(g, [[X, fy + .4 * u], [X + 1.02 * u, fy + .68 * u], [X, fy + .96 * u]], BEYAZ, INK, w * .9); S.daire(g, X, fy, Math.max(5, u * .11), INK);
    var hx = x - cx, hy = y + R - 5.46, L = Math.hypot(hx, hy), el = [S.ara(-cx, 1.22, q), S.ara(HB + 2 * R + .2, 2.2, q)]; cocukCiz(g, cx, el, [hx / L, -hy / L], A.bitti); if (A.kos) parmak(g, cx, el, 1);
    topCiz(g, x, y, R, d.ez, x / R * .6); if (!A.kos) parmak(g, cx, el, 0); if (topuz && topuz.tut.acik) topuz.ciz(g);
  }

  /* ---- 2. adım: ısı kamerası. Her çarpış, topun o çarpışta yitirdiği enerji kadar ısı bırakır ---- */
  var DURAK = [[0, '#22347A'], [.3, '#5E2F97'], [.56, '#D3315F'], [.8, '#F793A5'], [1, '#FFE79A']], KW = 3.1, KH = 2.35, KS = .72, K = null;
  function isiRenk(k, a) { k = S.sinir(k, 0, 1); var i = 1, r; while (i < 4 && k > DURAK[i][0]) i++; r = S.karis(DURAK[i - 1][1], DURAK[i][1], (k - DURAK[i - 1][0]) / (DURAK[i][0] - DURAK[i - 1][0])); return a === undefined ? r : r.replace('rgb(', 'rgba(').replace(')', ',' + a + ')'); }
  var NOKTA = vurus.map(function (p) { return { x: xi(p.t + C / 2), k: .97 * (p.E - p.F) / (vurus[0].E - vurus[0].F) }; }).filter(function (n) { return n.k > .12; }), XS = xi(film.son);
  function kameraGor(g) {                                          // kameranın içinden görünen: yalnız sıcaklık
    var u = G.u; g.fillStyle = isiRenk(.03); g.fillRect(px(K.x - 3), py(K.y + 3), 6 * u, 6 * u); g.fillStyle = isiRenk(.1); g.fillRect(px(K.x - 3), py(0), 6 * u, 6 * u); g.save(); g.beginPath(); g.rect(px(K.x - 3), py(0), 6 * u, 6 * u); g.clip();
    NOKTA.slice().reverse().forEach(function (n) { var r = u * (.5 + .62 * Math.sqrt(n.k)), d = g.createRadialGradient(px(n.x), py(-.02), 0, px(n.x), py(-.02), r); d.addColorStop(0, isiRenk(n.k)); d.addColorStop(.3, isiRenk(n.k * .84, .96)); d.addColorStop(.62, isiRenk(Math.max(.14, n.k * .5), .7)); d.addColorStop(1, isiRenk(.12, 0)); g.fillStyle = d; g.beginPath(); g.arc(px(n.x), py(-.02), r, 0, 7); g.fill(); });
    g.restore(); cizgi(g, [[px(K.x - 3), py(0)], [px(K.x + 3), py(0)]], isiRenk(.24), Math.max(2.4, u * .04)); var X = px(XS), Y = py(R), h = g.createRadialGradient(X, Y, R * u * .7, X, Y, R * u * 1.9); h.addColorStop(0, isiRenk(.5, .75)); h.addColorStop(1, isiRenk(.2, 0)); g.fillStyle = h; g.beginPath(); g.arc(X, Y, R * u * 1.9, 0, 7); g.fill(); h = g.createRadialGradient(X, Y + R * u * .35, 0, X, Y, R * u * 1.1); h.addColorStop(0, isiRenk(.95)); h.addColorStop(.55, isiRenk(.78)); h.addColorStop(1, isiRenk(.6)); S.daire(g, X, Y, R * u, h);
  }
  function icinde(x, y, p) { return Math.abs(x - K.x) < KW / 2 - p && Math.abs(y - K.y) < KH / 2 - .1; }
  function kameraSahne(g, dt) {
    var u = G.u, w = kalin(); oda(g); tepeler.forEach(function (p) { if (p.E < 1 && p.E * HB > .55) hayalet(g, xi(p.tepe), p.E, .34); }); if (tahmin) S.pankart(g, px(-.35), py(0), G.pan, tahmin, INK, 1);
    NOKTA.forEach(function (n) { if (K.acik && icinde(n.x, 0, .3)) n.g = Math.min(1, n.g + dt * 2.6); if (n.g > 0) S.oval(g, px(n.x), py(-.17), (.22 + .3 * Math.sqrt(n.k)) * u, .11 * u, 0, S.karis(ZEMIN, ISI, n.g * (.2 + .75 * n.k))); }); if (K.acik && icinde(XS, R, .3)) K.top = Math.min(1, K.top + dt * 2.6);
    topCiz(g, XS, 0, R, 0, XS / R * .6); if (K.top > 0) { g.globalAlpha = K.top; [-.24, 0, .24].forEach(function (k, i) { var X = px(XS + k), Y = py(2 * R + .16); g.strokeStyle = ISI; g.lineWidth = Math.max(3, u * .06); g.lineCap = 'round'; g.beginPath(); for (var j = 0; j <= 8; j++) g.lineTo(X + Math.sin(j * .8 + (S.az ? 0 : S.t * 4) + i) * .05 * u, Y - j * .055 * u); g.stroke(); }); g.globalAlpha = 1; }
    if (!K.acik) return; var X = px(K.x), Y = py(K.y), a = KW * u, b = KH * u, e = .15 * u;
    S.kart(g, X - .4 * u, Y + b / 2 + e * .6, .8 * u, 1.12 * u, .26 * u, TUT, INK, w); cizgi(g, [[X - .17 * u, Y + b / 2 + .46 * u], [X + .17 * u, Y + b / 2 + .46 * u]], INK, w * .8); cizgi(g, [[X - .17 * u, Y + b / 2 + .68 * u], [X + .17 * u, Y + b / 2 + .68 * u]], INK, w * .8);
    S.kart(g, X - a / 2 - e, Y - b / 2 - e, a + 2 * e, b + 2 * e, .34 * u, '#5A4526', INK, w); g.save(); S.kart(g, X - a / 2, Y - b / 2, a, b, .2 * u); g.clip(); kameraGor(g); g.restore(); S.kart(g, X - a / 2, Y - b / 2, a, b, .2 * u, null, INK, w * .8);
  }

  /* ---- enerji sütunu: boyu bırakma yüksekliğiyle aynı. Altta yükseklik, üstünde hareket, tepeden aşağı ısı ---- */
  function sutun(g, x, en, d, yari) {
    var u = G.u, X = px(x), W = en * u, H = HB * u, y = py(0), T = py(HB), w = kalin(), s = Math.max(2.2, u * .035), sinir = []; g.save(); S.kart(g, X, T, W, H, .12 * u); g.clip(); g.fillStyle = ISI; g.fillRect(X, T, W, H);
    [[d.h, MAVI], [d.e, ESNEK], [d.k, SARI]].forEach(function (p) { var a = p[0] * H; if (a < .2) return; g.fillStyle = p[1]; g.fillRect(X, y - a, W, a + .6); y -= a; sinir.push(y); }); sinir.forEach(function (a) { if (a > T + 3 && a < py(0) - 3) cizgi(g, [[X, a], [X + W, a]], INK, s); }); g.restore(); S.kart(g, X, T, W, H, .12 * u, null, INK, w);
    if (yari) { var Y = py(HB / 2), q = .17 * u; g.setLineDash([2, 8]); cizgi(g, [[X + 4, Y], [X + W - 4, Y]], INK, s); g.setLineDash([]); S.sekil(g, [[X - w, Y], [X - w - q * 1.3, Y - q], [X - w - q * 1.3, Y + q]], INK, INK, 2); }
  }

  /* ---- 3. adım: filmi ileri geri sar ---- */
  var M = null, SX = -2.05, SEN = 1.05, FS = [-2.05, 8.05];       // sütunun yeri ve eni; film şeridinin iki ucu
  function filmSerit(g) {
    var u = G.u, w = kalin(), X = px(FS[0]), W = (FS[1] - FS[0]) * u, Y = py(-.5), H = .92 * u, n = S.dik ? 12 : 15, e = W / n, i; S.kart(g, X - .12 * u, Y, W + .24 * u, H, .1 * u, INK); g.fillStyle = KAGIT; for (i = 0; i < n * 2; i++) { var x = X + (i + .5) * W / (n * 2) - .06 * u; g.fillRect(x, Y + .06 * u, .12 * u, .08 * u); g.fillRect(x, Y + H - .14 * u, .12 * u, .08 * u); }
    for (i = 0; i < n; i++) { var a = X + i * e + .05 * u, b = e - .1 * u, d = film.hal((i + .5) / n * film.son); g.fillStyle = KAGIT; g.fillRect(a, Y + .19 * u, b, .54 * u); g.fillStyle = ZEMIN; g.fillRect(a, Y + .65 * u, b, .08 * u); S.daire(g, a + b / 2, Y + .65 * u - (d.h * .32 + .075) * u, .08 * u, MOR); }
  }
  function filmSahne(g, dt) {
    var u = G.u, w = kalin(), d = film.hal(M.t), x = xi(M.t), y = d.h * HB; oda(g); iz(g, M.t); sutun(g, SX, SEN, d, true);
    if (d.h > .02) { g.globalAlpha = .6; g.setLineDash([2, 9]); cizgi(g, [[px(SX + SEN) + w * 1.4, py(y)], [px(x) - (y < .1 ? R * u : .1 * u), py(y)]], INK, Math.max(2.4, u * .04)); g.setLineDash([]); g.globalAlpha = 1; }
    topCiz(g, x, y, R, d.ez, x / R * .6); filmSerit(g); if (d.e > .1) { var f = Math.max(S.dik ? 13 : 15, .34 * u); S.yaz(g, 'ezildi', px(x + R * 1.28) + .16 * u, py(R * .7), f, 'left', INK); }
    if (topuz) { var X = topuz.tut.x; cizgi(g, [[X, py(-.42)], [X, topuz.tut.y]], TUT, Math.max(4, u * .09)); topuz.ciz(g); }
  }

  /* ---- 4. adım: üç top aynı yükseklikten ---- */
  var TOPLAR = [['super', 'süper top', Film(.82)], ['tenis', 'tenis topu', Film(.55)], ['hamur', 'oyun hamuru', Film(0, true)]], SERIT = 3.7, D = null;
  function simge(tur) { return function (g, x, y, r) { var o = { u: G.u, x: G.x, y: G.y }; G.u = r * 1.35; G.x = x; G.y = y + r * .5; topCiz(g, 0, 0, .4, tur === 'hamur' ? .18 : 0, .3, tur); G.u = o.u; G.x = o.x; G.y = o.y; }; }
  function ucTopSahne(g, dt) {
    var u = G.u, w = kalin(), i, a = S.yumusak(D.ac), r = .4, f = Math.max(S.dik ? 13 : 16, .36 * u); if (D.kos) { D.t += dt / TAU; D.ac = Math.min(1, D.ac + dt * 9); } oda(g);
    // asılı bırakma çubuğu ve mandalları
    var Y = HB + 2 * r + .42; cizgi(g, [[px(SERIT * .45), py(Y)], [px(SERIT), py(Y + .92)], [px(SERIT * 1.55), py(Y)]], INK, Math.max(2.6, u * .05)); S.daire(g, px(SERIT), py(Y + .92), Math.max(4, u * .1), '#B9B2A4', INK, w * .8); S.kart(g, px(-.85), py(Y + .16), (SERIT * 2 + 1.7) * u, .32 * u, .1 * u, '#C98F4E', INK, w);
    TOPLAR.forEach(function (T, i) {
      var x = SERIT * i, d = T[2].hal(D.t), n = T[0]; [-1, 1].forEach(function (k) { g.save(); g.translate(px(x + k * .2), py(Y - .1)); g.rotate(-k * a * .75); cizgi(g, [[0, 0], [k * .2 * u, .26 * u], [k * .15 * u, .5 * u]], INK, Math.max(4, u * .1)); g.restore(); });
      if (D.sec === n) S.bayrak(g, px(x - .72), py(0), Math.max(32, 1.15 * u), -1, INK); sutun(g, x + .85, .78, d); topCiz(g, x, d.h * HB, r, d.ez, 0, n); S.yaz(g, T[1], px(x + .5), py(-.52), f, 'center', INK);
    });
  }

  /* ---- 5. adım: yokuş aşağı fren ---- */
  var YOL = '#B7A88C', CAYIR = '#A9BC6A';
  function bisikletli(g, x, y, b, aci, don) {                      // (x, y): tekerleklerin ortasında, yerde
    var w = Math.max(2.4, b * .02) / b, r = .225, ince = Math.max(1.6, b * .012) / b; g.save(); g.translate(x, y); g.rotate(aci); g.scale(b, b);
    var arka = [-.3, -r], on = [.32, -r], gob = [-.03, -r * .98], sele = [-.13, -.56], gid = [.22, -.6], kalca = [-.15, -.66], omuz = [.05, -.97], ayak = function (q) { return [gob[0] + Math.cos(q) * .085, gob[1] + Math.sin(q) * .085]; };
    [arka, on].forEach(function (t) { S.daire(g, t[0], t[1], r, 'rgba(255,255,255,.45)', INK, w * 1.9); S.daire(g, t[0], t[1], r * .84, null, '#8F8A80', w * .9); g.strokeStyle = INK; g.lineWidth = ince; g.beginPath(); for (var i = 0; i < 5; i++) { var q = don + i * Math.PI / 5; g.moveTo(t[0] - Math.cos(q) * r * .8, t[1] - Math.sin(q) * r * .8); g.lineTo(t[0] + Math.cos(q) * r * .8, t[1] + Math.sin(q) * r * .8); } g.stroke(); });
    var f2 = ayak(Math.PI), d2 = diz(kalca, f2, .285, .29); uzuv(g, [kalca, d2, f2], .062, '#3E4A73', w); uzuv(g, [[f2[0] - .02, f2[1] + .012], [f2[0] + .045, f2[1] + .012]], .034, INK, w * .4);
    uzuv(g, [arka, gob, sele, arka], .028, MOR, w); uzuv(g, [gob, [.19, -.5], sele], .028, MOR, w); uzuv(g, [on, gid], .028, MOR, w); uzuv(g, [[.17, -.635], [.27, -.62]], .022, INK, w * .5); uzuv(g, [[-.2, -.58], [-.07, -.58]], .035, INK, w * .5);
    uzuv(g, [[.235, -.475], [.275, -.43]], .03, '#6B5A45', w * .8);                                                                         // öndeki fren pabucu
    uzuv(g, [kalca, omuz], .15, YESIL, w); var f1 = ayak(0), d1 = diz(kalca, f1, .285, .29); uzuv(g, [kalca, d1, f1], .068, '#4A5A8C', w); uzuv(g, [[f1[0] - .02, f1[1] + .012], [f1[0] + .045, f1[1] + .012]], .034, INK, w * .4); S.daire(g, gob[0], gob[1], .032, INK);
    uzuv(g, [[omuz[0] - .01, omuz[1] + .04], [.12, -.78], [.245, -.635]], .055, TEN, w); S.daire(g, .125, -1.125, .13, TEN, INK, w); g.beginPath(); g.arc(.115, -1.165, .14, Math.PI * .96, Math.PI * 2.02); g.closePath(); g.fillStyle = SARI; g.fill(); g.strokeStyle = INK; g.lineWidth = w; g.stroke(); S.daire(g, .185, -1.115, .018, INK); g.beginPath(); g.arc(.165, -1.09, .042, .45, 1.95); g.lineWidth = w * .8; g.stroke(); g.restore();
  }
  function frenSahne(g) {
    var u = G.u, w = kalin(), a = Math.atan(G.eg), t = S.az ? 0 : S.t, y = function (x) { return .55 - G.eg * x; }, x0 = (-20 - G.x) / u, x1 = (S.w + 20 - G.x) / u, i;
    sakla(g, 'fren', G.eg, function (g) {
      S.gunes(g, px(G.gun[0]), py(G.gun[1]), G.gr); g.fillStyle = DUVAR; g.beginPath(); g.moveTo(px(x0), py(y(x0))); g.quadraticCurveTo(px(1), py(6.2), px(x1), py(y(x1) + 1.6)); g.lineTo(px(x1), S.h + 20); g.lineTo(px(x0), S.h + 20); g.closePath(); g.fill();
      S.sekil(g, [[px(x0), py(y(x0))], [px(x1), py(y(x1))], [px(x1), S.h + 40], [px(x0), S.h + 40]], CAYIR); S.sekil(g, [[px(x0), py(y(x0))], [px(x1), py(y(x1))], [px(x1), py(y(x1) - .62)], [px(x0), py(y(x0) - .62)]], YOL, INK, w);
      g.strokeStyle = '#8CA04E'; g.lineWidth = Math.max(2.6, u * .05); g.lineCap = 'round'; g.beginPath(); [[-5.5, 1.3], [-2.6, 1.7], [.6, 1.4], [3.7, 1.8], [-8.6, 1.9], [-11, 1.5]].forEach(function (k) { var X = px(k[0]), Y = py(y(k[0]) - k[1]); [-1, 0, 1].forEach(function (s) { g.moveTo(X + s * .09 * u, Y); g.lineTo(X + s * .2 * u, Y - (s ? .2 : .28) * u); }); }); g.stroke();
    });
    for (i = 0; i < 14; i++) { var L = 2.1, x = x0 + ((i * L - t * 1.1) % (14 * L) + 14 * L) % (14 * L); if (x < x1) cizgi(g, [[px(x), py(y(x) - .31)], [px(x + .85), py(y(x + .85) - .31)]], BEYAZ, Math.max(3, u * .07)); }
    var bx = G.bis[0], B = G.bis[1]; bisikletli(g, px(bx), py(y(bx)), B * u, a, t * 2.4);
    // büyüteç: pabuç jantın üstünde
    var p = [.255, -.452], X0 = px(bx) + (p[0] * Math.cos(a) - p[1] * Math.sin(a)) * B * u, Y0 = py(y(bx)) + (p[0] * Math.sin(a) + p[1] * Math.cos(a)) * B * u, X = px(G.by[0]), Y = py(G.by[1]), r = G.by[2] * u, q = Math.atan2(Y - Y0, X - X0); S.daire(g, X0, Y0, .3 * u, null, INK, w * .9); cizgi(g, [[X0 + Math.cos(q) * .3 * u, Y0 + Math.sin(q) * .3 * u], [X - Math.cos(q) * r, Y - Math.sin(q) * r]], INK, w * .9);
    S.daire(g, X, Y, r, '#FFF9E6'); g.save(); g.beginPath(); g.arc(X, Y, r, 0, 7); g.clip(); var cx = X + r * .75, cy = Y + r * 2.45, J = r * 2.25; S.daire(g, cx, cy, J, null, INK, r * .34); S.daire(g, cx, cy, J, null, '#6A6257', r * .34 - 2 * w); S.daire(g, cx, cy, J - r * .33, null, INK, r * .3); S.daire(g, cx, cy, J - r * .33, null, '#C9C4B8', r * .3 - 2 * w * .8);
    g.strokeStyle = INK; g.lineWidth = Math.max(2, w * .6); g.beginPath(); for (i = 0; i < 36; i++) { var v = t * .5 + i * Math.PI / 18; g.moveTo(cx + Math.cos(v) * (J - r * .47), cy + Math.sin(v) * (J - r * .47)); g.lineTo(cx, cy); } g.stroke();
    var aa = -1.98, jx = cx + Math.cos(aa) * (J - r * .33), jy = cy + Math.sin(aa) * (J - r * .33); g.save(); g.translate(jx, jy); g.rotate(aa + Math.PI / 2); S.kart(g, -r * .42, -r * .17, r * .84, r * .34, r * .07, '#7A4A35', INK, w); S.kart(g, -r * .1, -r * 1.5, r * .2, r * 1.36, r * .06, '#B9B2A4', INK, w); g.restore(); g.restore(); S.daire(g, X, Y, r, null, INK, w * 1.5);
  }

  function ciz(g, dt) { g.fillStyle = KAGIT; g.fillRect(0, 0, S.w, S.h); if (G.bak) G.bak(dt); ({ birak: birakSahne, kamera: kameraSahne, film: filmSahne, uctop: ucTopSahne, fren: frenSahne })[sahne](g, dt); }

  function yerles() {
    var ust = S.dik ? S.ust + 6 : S.kisa ? 38 : 50, alt = S.h - (S.dik ? S.altta + 4 : S.kisa ? 10 : 16), en = S.dik ? S.w - 14 : S.w * .585, orta = S.dik ? S.w / 2 : S.w * .697, u;
    function kur(h, w, y0, x0, k) { u = G.u = Math.min((alt - ust) / h, en / w); G.x = orta - (x0 || 0) * u; G.y = alt - ((alt - ust) - h * u) * (k === undefined ? (S.dik ? .42 : .5) : k) - y0 * u; }
    function zemin() { if (!S.dik) alt = S.h - (S.kisa ? 66 : S.sinir(S.h * .145, 88, 130)); }
    if (sahne === 'birak') { zemin(); kur(6.75, 11.7, 0, 2.3, S.dik ? .3 : 0); }
    if (sahne === 'kamera') { kur(6.7, 10.45, 2.3, 4.12, S.dik ? .4 : .3); G.pan = S.sinir(.75 * u, 51, 76); }
    if (sahne === 'film') { kur(7.75, 10.5, 2.15, 2.95); FS = S.dik ? [-1.5, 7.45] : [-2.05, 8.05]; }
    if (sahne === 'uctop') { if (!S.dik) alt = S.h - (S.kisa ? 74 : S.sinir(S.h * .172, 106, 146)); kur(S.dik ? 8.3 : 6.75, 10.9, S.dik ? .95 : 0, 4.05, S.dik ? .4 : 0); }
    if (sahne === 'fren') { kur(S.dik ? 9.6 : 8, S.dik ? 9.2 : 11.5, 1.9, 0, S.dik ? .4 : .5); G.gun = S.dik ? [-2.9, 7] : [-3.9, 5.7]; G.gr = S.sinir(.6 * u, 18, 46); G.bis = S.dik ? [-.6, 4.4] : [-.8, 4.7]; G.by = S.dik ? [3.36, 6.5, 1.36] : [4.1, 4.5, 1.6]; G.eg = S.kisa ? .13 : .2; }
    if (topuz) topuz.duzelt(); if (kam) kam.yer(px(K.x), py(K.y - KH / 2 - KS));
  }
  function sifirla(s) { sahne = s; tahmin = null; topuz = kam = null; G.bak = G.bitti = null; yerles(); }

  var RENKLER = '<b style="background:' + MAVI + '"></b>Yükseklik&ensp;<b style="background:' + SARI + '"></b>Hareket&ensp;<b style="background:' + ISI + '"></b>Isı';
  var adimlar = [
    /* 1. Bayrağı koy, topu bırak */
    { gir: function () {
        A = { t: 0, kos: false, bitti: false, kol: 0, sol: 0, f: .13 }; sifirla('birak'); var self = this, mesgul = false; S.de('Top yere çarpınca ne kadar yükseğe zıplar?', 'Bayrağı kaldır, sonra topu bırak.');
        topuz = S.topuz({ ad: 'Bayrağın yüksekliği', k: 0, ink: INK, ray: false, adim: .05, yer: function () { return [px(FX), py(.13 * HB + R), px(FX), py(1.14 * HB + R)]; }, deg: function (k) { A.f = S.ara(.13, 1.14, k); }, birak: function () { if (A.f > .16 && !A.kos && !mesgul) S.dugme('Bırak', birak); } });
        function birak() {
          if (A.kos) return; A.kos = true; topuz.tut.goster(false); S.dugme(null);
          G.bitti = function () { S.sonra(250, function () { var d = A.f - Math.SQRT1_2; S.de('Her zıplayışta daha alçakta kaldı, sonunda durdu.', Math.abs(d) < .075 ? 'Bayrağın ilk zıplayışı tam tuttu!' : d > 0 ? 'İlk zıplayış bayrağına yetişemedi.' : 'İlk zıplayış bayrağını geçti.'); S.devam(); }); };
        }
        this.ileri = function () { if (A.kos || mesgul) return true; if (A.f > .16) { birak(); return true; } mesgul = true; S.yuru(topuz.k, .57, 700, topuz.koy, function () { mesgul = false; birak(); }); return true; };
      } },
    /* 2. Isı kamerası */
    { iki: 2, gir: function () {
        K = { x: 4.3, y: 3, acik: false, top: 0 }; NOKTA.forEach(function (n) { n.g = 0; }); sifirla('kamera'); var self = this, mesgul = false, bitti = false, bildi = false; S.de('Top durdu. Enerjisi ne oldu?'); S.secenek(['Yok oldu', 'Biçim değiştirdi'], sec);
        function sec(i) {
          S.dugmeSayisi(1); bildi = i === 1; tahmin = ['yok oldu', 'biçim değiştirdi'][i]; K.acik = true; S.de('Isı kamerasını yerde gezdir, topa da bak.');
          function koy(x, y) { K.x = S.sinir(x, .5, 7.6); K.y = S.sinir(y, .12, 3.6); kam.yer(px(K.x), py(K.y - KH / 2 - KS)); }
          kam = S.tut({ ad: 'Isı kamerası', cap: 84, cek: function (x, y) { koy((x - G.x) / G.u, (G.y - y) / G.u + KH / 2 + KS); }, tus: function (dx, dy) { koy(K.x + dx * .5, K.y - dy * .5); } }); kam.yer(px(K.x), py(K.y - KH / 2 - KS)); G.koy = koy;
          G.bak = function () { if (K.top < 1 || NOKTA.filter(function (n) { return n.g >= 1; }).length < 3) return; G.bak = null; bitti = true; S.sonra(450, function () { S.de((bildi ? 'Bildin: E' : 'E') + 'nerji ısıya dönüşmüş. Topu ve yeri azıcık ısıtmış.', 'Elin fark edemez, hassas kamera görür.'); S.devam(); }); };
          self.ileri = function () { if (bitti || mesgul) return true; mesgul = true; var x0 = K.x, y0 = K.y; S.yuru(0, 1, 600, function (k) { koy(S.ara(x0, .9, k), S.ara(y0, .3, k)); }, function () { S.sonra(350, function () { S.yuru(0, 1, 2000, function (k) { koy(S.ara(.9, 7.5, k), .3); }, function () { S.sonra(500, function () { mesgul = false; }); }); }); }); return true; };
        }
        this.ileri = function () { sec(1); };
      } },
    /* 3. Filmi sar */
    { gir: function () {
        M = { t: 0, bek: 0 }; sifirla('film'); var mesgul = false, bitti = false; S.de('Filmi sar. Sütunun yarısı ısı olunca dur.', RENKLER);
        topuz = S.topuz({ ad: 'Film', k: 0, ink: INK, ray: false, adim: .02, yer: function () { return [px(FS[0]), py(-1.78), px(FS[1]), py(-1.78)]; }, deg: function (k) { M.t = k * film.son; } });
        G.bak = function (dt) { var i = film.hal(M.t).isi; if (Math.abs(i - .5) > .03) { M.bek = 0; return; } M.bek += dt; if (M.bek < .45) return; G.bak = null; bitti = true; S.de('Renkler yer değiştirdi, sütunun boyu hiç değişmedi.', RENKLER); S.devam(); };
        this.ileri = function () { if (!bitti && !mesgul) { mesgul = true; S.yuru(topuz.k, 3.35 / film.son, 2600, topuz.koy, function () { mesgul = false; }); } return true; };
      } },
    /* 4. Adını koy: üç top */
    { gir: function () {
        D = { t: 0, kos: false, ac: 0, sec: null }; sifirla('uctop'); var self = this; S.de('İlk çarpışta hangisi en çok ısı çıkarır?', 'Üçü aynı yükseklikten düşecek.'); S.resimli(TOPLAR.map(function (T) { return [T[0], T[1], simge(T[0])]; }), sec);
        function sec(k) { D.sec = k; S.de('Bakalım öyle mi?', RENKLER); S.dugme('Bırak', birak); self.ileri = null; }
        function birak() { if (D.kos) return; D.kos = true; S.dugme(null); self.ileri = function () { return true; }; S.sonra(2300, function () { S.de((D.sec === 'hamur' ? 'Bildin: H' : 'H') + 'amur hiç zıplamadı, enerjisi bir çarpışta ısıya döndü.', 'Enerji yok olmaz, biçim değiştirir: enerjinin korunumu.'); S.devam(); }); }
        this.ileri = function () { S.resimsil(); sec('hamur'); };
      } },
    /* 5. Son soru */
    { son: true, gir: function () {
        sifirla('fren'); S.de('Yokuşu inerken frene bastın. Hareketinin enerjisi nereye gitti?', 'Yanındakiyle konuş. İpucu: Fren pabucu.');
        S.bitir({ devam: [{ ad: 'Kaykay parkı', baslik: 'PhET: Enerji, Kaykay Parkı', phet: 'https://phet.colorado.edu/sims/html/energy-skate-park/latest/energy-skate-park_tr.html?screens=1' }] });
      } }
  ];
  S.kur({ sutun: true, kagit: KAGIT, altyazi: INK, odak: INK, yerles: yerles, ciz: ciz, adimlar: adimlar });
  window.__D = { G: G, film: film, TOPLAR: TOPLAR, A: function () { return A; }, K: function () { return { x: K.x, y: K.y, top: K.top, n: NOKTA.map(function (n) { return +n.g.toFixed(2); }) }; }, M: function () { return M; }, D: function () { return D; }, topuz: function () { return topuz; } };
})();

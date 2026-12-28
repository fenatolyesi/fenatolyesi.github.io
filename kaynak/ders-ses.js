// başlık: İnce sesle kalın sesin farkı ne?
// araç
(function () {
  'use strict';
  var KAGIT = '#F5CFD3', INK = '#4A1526', TUT = '#FF7033', BEYAZ = '#FFFFFF', KAGIT2 = '#FFFBF6', MAVI = '#2456A6', MOR = '#A3195B', TEN = '#E9B48C', CEVIZ = '#7A4326', LADIN = '#EFCF9A', DAMAR = '#DDB676', SAPR = '#8F4F2C', PERDE = '#F8EBD0', CELIK = '#8C6A62', SOLUK = '#D9A3AD', BAYKUS = '#C6A9E8';
  var TAU = Math.PI * 2, G = { u: 1 }, sahne = 'saz', tahmin = null, topuz = null, tez = null, burgu = null, kus = null, i;
  /* Boş tel 196 hertz. Telin sesi boyuyla ters, gerginliğin kareköküyle doğru orantılı. Ekrandaki titreşim yaklaşık 90 kat ağır çekim, oranlar gerçek. */
  var FB = 196, YAVAS = 2.2 / FB, KAYIT = 4 / 2.2, SON = 2.6, FK = FB * Math.pow(2, 9 / 12);
  var tel = null, par = null, IZ = [], akis = null, cetvel = null;
  function frek(p, T) { return FB * Math.sqrt(T) / (1 - p); }
  function perde(n) { return 1 - Math.pow(2, -n / 12); }
  function kal(k, en) { return Math.max(k, (en || 2.4) / G.u); }
  S.ses.dugme();

  /* ---- teli çal: ses, titreşim ve iz aynı sayıdan çıkar ---- */
  function cal(surup) {                                            // surup: titreşim kesilmeden yeniden güçlenir (burgu çevrilirken)
    tel.f = frek(tel.p, tel.T); if (surup && tel.A > .03) tel.dol = .35; else { tel.faz = 0; tel.A = 1; } tel.t = 0; if (tel.s) tel.s.dur(); tel.s = S.ses.tel(tel.f, { guc: .5, sure: 3 }); if (G.caldi) G.caldi(tel.f);
  }
  function telAdim(dt) {
    tel.t += dt; tel.f = frek(tel.p, tel.T); var n = Math.max(4, Math.ceil(dt * 240)), k; for (k = 1; k <= n; k++) { if (tel.dol > 0) { tel.dol -= dt / n; tel.A += (1 - tel.A) * Math.min(1, dt / n * 11); } tel.faz += TAU * tel.f * YAVAS * dt / n; tel.A *= Math.exp(-dt / n / SON); if (akis) akis.push([S.t - dt + dt * k / n, tel.A > .03 ? tel.A * Math.sin(tel.faz) : 0]); } if (akis) while (akis.length && akis[0][0] < S.t - 3.4) akis.shift(); if (tel.A < .02) tel.A = 0;
  }

  /* ---- bağlama: (0, 0) baş eşik, 1000 alt eşik. Durağan resmi bir kez çizilir ---- */
  function tekne(g, E, k) {
    var b = E.bas + k * 9, s = E.son - k * 11, n = E.gen - k * 10, a = E.s1 - k * 2, U = s - b; g.beginPath(); g.moveTo(b, -a); g.bezierCurveTo(b + .2 * U, -a - n * .07, b + .33 * U, -n, b + .62 * U, -n); g.bezierCurveTo(b + .87 * U, -n, s, -n * .54, s, 0); g.bezierCurveTo(s, n * .54, b + .87 * U, n, b + .62 * U, n); g.bezierCurveTo(b + .33 * U, n, b + .2 * U, a + n * .07, b, a); g.closePath();
  }
  function sazCiz(g) {
    var E = G.E, w = kal(6, 2.6), U = E.son - E.bas, k; g.lineCap = g.lineJoin = 'round';
    tekne(g, E, 0); g.fillStyle = CEVIZ; g.fill(); g.strokeStyle = INK; g.lineWidth = w; g.stroke(); tekne(g, E, 1.5); g.fillStyle = LADIN; g.fill(); g.save(); g.clip();
    g.strokeStyle = DAMAR; g.lineWidth = kal(2.6, 1); for (k = -7; k <= 7; k++) { if (Math.abs(k) < 1) continue; g.beginPath(); g.moveTo(E.bas, k * E.gen * .045); g.bezierCurveTo(E.bas + U * .4, k * E.gen * .125, E.bas + U * .7, k * E.gen * .135, E.son, k * E.gen * .12); g.stroke(); }
    [-1, 1].forEach(function (s) { g.beginPath(); g.moveTo(E.bas + U * .3, s * E.gen * 1.1); g.bezierCurveTo(E.bas + U * .5, s * E.gen * .74, E.bas + U * .74, s * E.gen * .62, E.son + 10, s * E.gen * .5); g.lineTo(E.son + 10, s * E.gen * 1.2); g.closePath(); g.fillStyle = SAPR; g.fill(); g.strokeStyle = INK; g.lineWidth = w * .55; g.stroke(); }); g.restore();
    tekne(g, E, 1.5); g.strokeStyle = INK; g.lineWidth = w * .5; g.stroke();
    // burguluk ve yan burgular
    if (!burgu) [[-46, -1], [-100, -1], [-154, -1], [-73, 1], [-127, 1]].forEach(function (q) { var y0 = q[1] * E.s0 * .9, y1 = q[1] * (E.s0 + E.bur); g.strokeStyle = INK; g.lineWidth = kal(17, 5); g.beginPath(); g.moveTo(q[0], y0); g.lineTo(q[0], y1); g.stroke(); S.oval(g, q[0], y1 + q[1] * E.bur * .2, E.bur * .62, E.bur * .34, 0, SAPR, INK, w * .8); });
    g.beginPath(); g.moveTo(4, -E.s0 * 1.02); g.lineTo(-176, -E.s0 * .82); g.quadraticCurveTo(-204, 0, -176, E.s0 * .82); g.lineTo(4, E.s0 * 1.02); g.closePath(); g.fillStyle = CEVIZ; g.fill(); g.strokeStyle = INK; g.lineWidth = w; g.stroke();
    // sap ve perdeler
    var so = E.bas + 26; g.beginPath(); g.moveTo(0, -E.s0); g.lineTo(so, -E.s1); g.quadraticCurveTo(so + 26, 0, so, E.s1); g.lineTo(0, E.s0); g.closePath(); g.fillStyle = SAPR; g.fill(); g.stroke();
    for (k = 1; k <= 15; k++) { var x = 1000 * perde(k), h = S.ara(E.s0, E.s1, x / E.bas) + 1; if (x > so + 40) h *= .86; g.strokeStyle = INK; g.lineWidth = kal(9, 3); g.beginPath(); g.moveTo(x, -h); g.lineTo(x, h); g.stroke(); g.strokeStyle = PERDE; g.lineWidth = kal(4.6, 1.5); g.stroke(); }
    S.kart(g, -7, -E.s0 * 1.08, 14, E.s0 * 2.16, 4, PERDE, INK, w * .7);
    // alt eşik, iki yan tel
    S.kart(g, 1000 - E.es, -E.s1 * 1.75, E.es * 2, E.s1 * 3.5, 5, CEVIZ, INK, w * .7);
    [-1, 1].forEach(function (s) { g.strokeStyle = INK; g.lineWidth = kal(3.4, 1.3); g.beginPath(); g.moveTo(-150, s * E.s0 * .34); g.lineTo(0, s * E.s0 * .56); g.lineTo(1000, s * E.s1 * .95); g.lineTo(E.son - 6, s * E.s1 * .7); g.stroke(); });
    g.strokeStyle = INK; g.lineWidth = kal(3.4, 1.3); g.beginPath(); g.moveTo(1000, 0); g.lineTo(E.son - 4, 0); g.stroke();
  }
  function sazResim() {                                            // ekranda durduğu gibi hazır resim
    var o = Math.min(2, window.devicePixelRatio || 1), h = 2 * Math.ceil(Math.max(G.E.gen, G.E.s0 + G.E.bur * 1.7) * G.u + 8), c = document.createElement('canvas'), g; c.width = Math.ceil(S.w * o); c.height = Math.ceil(h * o); g = c.getContext('2d'); g.scale(o, o); g.translate(G.x0, h / 2); g.scale(G.u, G.u); sazCiz(g); G.saz = c; G.sazH = h;
  }

  /* ---- hareketli olanlar ---- */
  function telCiz(g) {                                             // basılan yerden alt eşiğe kadar titreşen parça
    var x0 = G.x0 + tel.p * G.L, x1 = G.x0 + G.L, y = G.y0, a = G.gen * tel.A, k, n = 34, w = Math.max(2.8, 4.6 * S.b); g.lineCap = g.lineJoin = 'round'; if (tel.zor) a *= 1;
    if (a > 1) { g.beginPath(); for (k = 0; k <= n; k++) g[k ? 'lineTo' : 'moveTo'](S.ara(x0, x1, k / n), y - a * Math.sin(Math.PI * k / n)); for (k = n; k >= 0; k--) g.lineTo(S.ara(x0, x1, k / n), y + a * Math.sin(Math.PI * k / n)); g.closePath(); g.save(); g.globalAlpha = .2; g.fillStyle = tel.renk; g.fill(); g.restore(); }
    var hx = burgu ? G.bx : G.x0 - .105 * G.L; [[w + 3.4, INK], [w, tel.renk]].forEach(function (c, j) { if (!j) return; g.strokeStyle = c[1]; g.lineWidth = c[0]; g.beginPath(); g.moveTo(hx, y); g.lineTo(x0, y); g.stroke(); });
    var s = a * Math.sin(tel.faz); g.strokeStyle = tel.renk; g.lineWidth = w * 1.15; g.beginPath(); for (k = 0; k <= n; k++) g[k ? 'lineTo' : 'moveTo'](S.ara(x0, x1, k / n), y - s * Math.sin(Math.PI * k / n)); g.stroke();
    S.daire(g, x1, y, w * 1.1, INK); if (!burgu) S.daire(g, hx, y, w * 1.5, INK);
  }
  function parmakCiz(g) {                                          // telin üstüne basan parmak, alttan gelir
    if (!par || par.k < .01) return; var b = G.pb, x = G.x0 + (topuz ? tel.p : .5) * G.L - b * .42, y = G.y0 + (1 - par.k) * 150, H = G.ph, w = Math.max(3, b * .15); g.lineCap = g.lineJoin = 'round';
    if (topuz) { g.strokeStyle = INK; } S.kart(g, x - b * .62, y - b * .72, b * 1.24, H + b * .9, b * .62, TEN, INK, w); S.kart(g, x - b * .34, y - b * .56, b * .68, b * .78, b * .3, '#FBE3D2', INK, w * .6); g.lineWidth = w * .6; g.strokeStyle = INK; g.beginPath(); g.moveTo(x - b * .28, y + b * .72); g.quadraticCurveTo(x, y + b * .86, x + b * .28, y + b * .72); g.stroke();
    if (topuz && topuz.acik) { S.daire(g, x, y + H, b * 1.02, TUT, INK, w); g.strokeStyle = INK; g.lineWidth = Math.max(3.4, b * .17); g.beginPath(); g.moveTo(x - b * .2, y + H - b * .34); g.lineTo(x - b * .54, y + H); g.lineTo(x - b * .2, y + H + b * .34); g.moveTo(x + b * .2, y + H - b * .34); g.lineTo(x + b * .54, y + H); g.lineTo(x + b * .2, y + H + b * .34); g.stroke(); }
    else S.kart(g, x - b * .86, y + H - b * .5, b * 1.72, b * 1.6, b * .3, '#3F6FA8', INK, w);
  }
  function tezeneCiz(g) {
    if (!tez || !tez.acik) return; var b = G.pb * 1.05, x = tez.x, y = tez.y, w = Math.max(3, b * .14); g.save(); g.translate(x, y); g.lineJoin = g.lineCap = 'round';
    g.beginPath(); g.moveTo(-b * .95, -b * .5); g.quadraticCurveTo(0, -b * 1.12, b * .95, -b * .5); g.quadraticCurveTo(b * 1.15, 0, b * .95, b * .5); g.quadraticCurveTo(0, b * 1.12, -b * .95, b * .5); g.quadraticCurveTo(-b * 1.15, 0, -b * .95, -b * .5); g.closePath(); g.fillStyle = TUT; g.fill(); g.strokeStyle = INK; g.lineWidth = w; g.stroke();
    g.lineWidth = Math.max(3.4, b * .17); g.beginPath(); g.moveTo(-b * .32, -b * .16); g.lineTo(0, -b * .48); g.lineTo(b * .32, -b * .16); g.moveTo(-b * .32, b * .16); g.lineTo(0, b * .48); g.lineTo(b * .32, b * .16); g.stroke(); g.restore();
  }

  /* ---- kâğıt şerit: titreşimin izi ---- */
  function serit(g) { var s = G.s, w = Math.max(3, 4 * S.b); S.kart(g, s[0], s[1], s[2], s[3], 10, KAGIT2, INK, w); }
  function izCiz(g, z, yc, a) {
    var s = G.s, X0 = s[0] + G.sol, X1 = s[0] + s[2] - G.sag, sure = Math.min(z.t, KAYIT), w = f2(z), n = Math.max(2, Math.ceil(sure / KAYIT * 260)), k, y; g.lineCap = g.lineJoin = 'round'; if (sure <= 0) return;
    g.strokeStyle = z.renk; g.lineWidth = z.kalin || Math.max(3, 4 * S.b); g.beginPath(); for (k = 0; k <= n; k++) { var t = sure * k / n; y = yc - a * Math.exp(-t / SON) * Math.sin(TAU * w * t); g[k ? 'lineTo' : 'moveTo'](S.ara(X0, X1, t / KAYIT), y); } g.stroke();
    if (z.say) { var m = 0, boy = S.sinir(17.5 * S.b, 12.5, 28); for (k = 0; (k + .25) / w <= KAYIT + .001; k++) { t = (k + .25) / w; if (z.t < t) break; m = k + 1; if (s[3] > 82) S.yaz(g, String(m), S.ara(X0, X1, t / KAYIT), yc - a * Math.exp(-t / SON) - boy * .78, boy, 'center', z.renk); } if (m) S.yaz(g, String(m), s[0] + s[2] - G.sag / 2, yc, S.sinir(a * 2.1, 19, 62), 'center', z.renk); }
    if (z.t < KAYIT) { var X = S.ara(X0, X1, sure / KAYIT); y = yc - a * Math.exp(-sure / SON) * Math.sin(TAU * w * sure); kalem(g, X, y, z.renk); }
  }
  function sayiBayrak(g, x, y, b, soz) { g.strokeStyle = INK; g.lineCap = g.lineJoin = 'round'; g.lineWidth = Math.max(3, b * .07); g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - b); g.stroke(); g.beginPath(); g.rect(x, y - b, b * .78, b * .64); g.fillStyle = '#FFFFFF'; g.fill(); g.stroke(); S.yaz(g, soz, x + b * .39, y - b * .67, b * .5, 'center', INK); }
  function f2(z) { return z.f * YAVAS; }
  function kalem(g, x, y, renk) { var b = Math.max(15, 21 * S.b); g.save(); g.translate(x, y); g.rotate(.62); g.lineJoin = 'round'; S.sekil(g, [[0, 0], [-b * .24, -b * .52], [b * .24, -b * .52]], '#F7DFC0', INK, 2.4); g.beginPath(); g.rect(-b * .24, -b * 1.75, b * .48, b * 1.23); g.fillStyle = renk; g.fill(); g.strokeStyle = INK; g.lineWidth = 2.4; g.stroke(); g.restore(); }
  function telSimge(g, x, y, l, renk) { g.strokeStyle = renk; g.lineWidth = Math.max(3.4, 4.4 * S.b); g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y); g.stroke(); S.daire(g, x, y, Math.max(4, 5 * S.b), INK); S.daire(g, x + l, y, Math.max(4, 5 * S.b), INK); }

  /* ---- 1. adım: kalından inceye giden çizgi. Ses duyulmasa da perdesi görülür ---- */
  function cetvelYer(f) { return S.sinir(.5 + .34 * Math.log(f / (FB * Math.SQRT2)) / Math.LN2, .04, .96); }
  function cetvelCiz(g) {
    var c = G.c.slice(), w = Math.max(4, 5.5 * S.b), boy = S.sinir(24 * S.b, 16, 34); S.yaz(g, 'kalın', c[0], c[1], boy, 'left', INK); c[0] += g.measureText('kalın').width + boy * .7; S.yaz(g, 'ince', c[2], c[1], boy, 'right', INK); c[2] -= g.measureText('ince').width + boy * .7; g.strokeStyle = INK; g.lineCap = 'round'; g.lineWidth = w; g.beginPath(); g.moveTo(c[0], c[1]); g.lineTo(c[2], c[1]); g.stroke(); [[c[0], 1.9], [c[2], .7]].forEach(function (q) { g.lineWidth = w * q[1]; g.beginPath(); g.moveTo(q[0], c[1] - 11 * S.b); g.lineTo(q[0], c[1] + 11 * S.b); g.stroke(); });
    if (tahmin !== null) S.bayrak(g, S.ara(c[0], c[2], cetvelYer([FB * .62, FB, FB * 2][tahmin])), c[1] - w * .5, G.bay, 1, INK);
    cetvel.forEach(function (n) { n.k = Math.min(1, n.k + .08); S.daire(g, S.ara(c[0], c[2], n.yer === undefined ? cetvelYer(n.f) : n.yer), c[1], Math.max(9, 12 * S.b) * S.yumusak(n.k), n.renk, INK, Math.max(3, 3.4 * S.b)); });
  }

  /* ---- 3. adım: baykuş hep aynı sesle öter ---- */
  function baykusCiz(g) {
    var u = G.ku, x = G.kx, y = G.ky, w = Math.max(2.4, u * .045), o = kus.o, s = 1 + .07 * Math.sin(Math.min(1, o) * Math.PI); g.save(); g.lineJoin = g.lineCap = 'round';
    [[u * .2, INK], [u * .2 - w * 1.7, TUT]].forEach(function (c) { g.strokeStyle = c[1]; g.lineWidth = c[0]; g.beginPath(); g.moveTo(x - u * .62, y + u * .62); g.lineTo(x + u * .62, y + u * .62); g.stroke(); });
    g.translate(x, y + u * .55); g.scale(s, s); g.translate(0, -u * .55); [-1, 1].forEach(function (k) { S.sekil(g, [[k * u * .42, -u * .3], [k * u * .42, -u * .76], [k * u * .1, -u * .5]], '#8E6B9E', INK, w); });
    S.oval(g, 0, u * .06, u * .46, u * .56, 0, '#8E6B9E', INK, w); S.oval(g, 0, u * .24, u * .29, u * .34, 0, '#EADCF0'); g.strokeStyle = '#8E6B9E'; g.lineWidth = w * .9; [[-.12, .14], [.1, .14], [-.02, .3], [-.16, .4], [.14, .38]].forEach(function (p) { g.beginPath(); g.arc(p[0] * u, p[1] * u, u * .06, .2, Math.PI - .2); g.stroke(); });
    [-1, 1].forEach(function (k) { S.oval(g, k * u * .4, u * .16, u * .14, u * .34, k * -.12, '#6E4F80', INK, w); S.daire(g, k * u * .19, -u * .2, u * .2, '#FFF8E8', INK, w); if (o > 0) { g.strokeStyle = INK; g.lineWidth = w; g.beginPath(); g.arc(k * u * .19, -u * .22, u * .1, .25, Math.PI - .25); g.stroke(); } else { S.daire(g, k * u * .16, -u * .19, u * .095, INK); S.daire(g, k * u * .16 + u * .03, -u * .225, u * .03, '#FFFFFF'); } });
    if (o > 0) { S.sekil(g, [[-u * .08, -u * .1], [u * .08, -u * .1], [0, -u * .02]], '#FFC93C', INK, w * .8); S.sekil(g, [[-u * .06, u * .02], [u * .06, u * .02], [0, u * .1]], '#FFC93C', INK, w * .8); } else S.sekil(g, [[-u * .07, -u * .1], [u * .07, -u * .1], [0, u * .06]], '#FFC93C', INK, w * .8);
    [-1, 1].forEach(function (k) { g.strokeStyle = INK; g.lineWidth = w; g.beginPath(); [-.07, 0, .07].forEach(function (d) { g.moveTo(k * u * .16 + d * u, u * .54); g.lineTo(k * u * .16 + d * u, u * .66); }); g.stroke(); });
    if (o > 0) [0, 1].forEach(function (k) { var r = u * (.72 + ((kus.t * 1.6 + k * .5) % 1) * .42); g.globalAlpha = 1 - ((kus.t * 1.6 + k * .5) % 1); g.strokeStyle = '#7B4FB5'; g.lineWidth = w * 1.3; g.beginPath(); g.arc(0, -u * .02, r, Math.PI * 1.12, Math.PI * 1.36); g.stroke(); g.beginPath(); g.arc(0, -u * .02, r, -Math.PI * .36, -Math.PI * .12); g.stroke(); }); g.restore();
  }
  function ot() { if (kus.s) kus.s.dur(); kus.o = .85; var s = kus.s = S.ses.ton(FK, { guc: .3 }); S.sonra(700, function () { s.dur(); }); }

  /* ---- 4. adım: burgu ---- */
  function burguCiz(g) {
    var x = G.bx, y = G.y0, R = G.br, a = burgu.a, r = G.pb * .95, w = Math.max(3, r * .16); g.save(); g.translate(x, y); g.lineCap = g.lineJoin = 'round';
    g.strokeStyle = SOLUK; g.lineWidth = Math.max(3, 4 * S.b); if (burgu.dav) { [1].forEach(function () { g.setLineDash([2, 11]); g.strokeStyle = INK; g.globalAlpha = .5; g.beginPath(); g.arc(0, 0, R, a + .5, a + 2.1); g.stroke(); g.setLineDash([]); var q = a + 2.15; g.beginPath(); g.moveTo(Math.cos(q - .2) * (R - 9), Math.sin(q - .2) * (R - 9)); g.lineTo(Math.cos(q) * R, Math.sin(q) * R); g.lineTo(Math.cos(q - .2) * (R + 9), Math.sin(q - .2) * (R + 9)); g.stroke(); g.globalAlpha = 1; }); }
    g.rotate(a); g.beginPath(); g.moveTo(-R * .62, -r * .34); g.quadraticCurveTo(-R * .86, 0, -R * .62, r * .34); g.lineTo(0, r * .5); g.lineTo(R * .9, r * .36); g.lineTo(R * .9, -r * .36); g.lineTo(0, -r * .5); g.closePath(); g.fillStyle = TUT; g.fill(); g.strokeStyle = INK; g.lineWidth = w; g.stroke(); S.daire(g, 0, 0, r * .42, CEVIZ, INK, w); g.strokeStyle = tel.renk; g.lineWidth = Math.max(2, r * .12); g.beginPath(); g.arc(0, 0, r * .26, .4, 5.6); g.stroke(); g.restore(); S.daire(g, burgu.x, burgu.y, r * .92, TUT, INK, w);
    g.save(); g.translate(burgu.x, burgu.y); g.rotate(a + Math.PI / 2); g.strokeStyle = INK; g.lineWidth = Math.max(3.2, r * .17); g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(-r * .18, -r * .3); g.lineTo(-r * .48, 0); g.lineTo(-r * .18, r * .3); g.moveTo(r * .18, -r * .3); g.lineTo(r * .48, 0); g.lineTo(r * .18, r * .3); g.stroke(); g.restore();
  }
  function akisCiz(g) {                                            // kâğıt sola akar, kalem sağ uçta durur: yeni titreşimler sağda
    var s = G.s, X1 = s[0] + s[2] - G.sag, X0 = s[0] + 12, yc = s[1] + s[3] / 2, a = s[3] * .36, v = (X1 - X0) / 3.3, n = 0, son = 0; g.save(); S.kartYolu(g, s[0] + 2, s[1] + 2, s[2] - 4, s[3] - 4, 9); g.clip(); g.strokeStyle = tel.renk; g.lineWidth = Math.max(3, 4 * S.b); g.lineJoin = g.lineCap = 'round'; g.beginPath(); akis.forEach(function (q) { var x = X1 - (S.t - q[0]) * v; if (x < X0 - 20) return; g[n++ ? 'lineTo' : 'moveTo'](x, yc - a * q[1]); son = q[1]; }); g.stroke(); g.restore(); kalem(g, X1, yc - a * son, tel.renk);
  }

  /* ---- 5. adım: dolan şişe. Üstte kalan hava kısaldıkça titreşimi sıklaşır (dörtte bir dalga) ---- */
  var SIS = null;
  function siseCiz(g, dt) {
    var b = G.sb, x = G.sx, y1 = G.sy, w = Math.max(3.4, b * .013), H = b * .66, R = b * .15, r = b * .062, y0 = y1 - H;
    if (SIS.bos) { SIS.k = Math.max(0, SIS.k - dt * 1.7); if (SIS.k <= 0) { SIS.bos = false; ac2(); } } else if (SIS.ak) { SIS.k = Math.min(1, SIS.k + dt / 5.6); if (SIS.s) SIS.s.f(hava()); if (SIS.k >= 1) kapa(); } SIS.su += ((SIS.ak ? 1 : 0) - SIS.su) * Math.min(1, dt * 14); SIS.v += ((SIS.ak ? 1 : 0) - SIS.v) * Math.min(1, dt * 9);
    g.lineJoin = g.lineCap = 'round'; var tx = S.dik ? -20 : x - b * .34; S.kart(g, tx, y1, S.w + 40 - tx, S.dik ? Math.max(20, b * .05) : S.h, w * 2, '#D99AA6', INK, w * 1.2);
    // musluk
    var my = y0 - b * .13, mx = x, kx = x + b * .34; g.strokeStyle = INK; g.lineWidth = b * .078; g.beginPath(); g.moveTo(S.w + 40, my - b * .05); g.lineTo(kx, my - b * .05); g.lineTo(mx + b * .05, my - b * .05); g.quadraticCurveTo(mx, my - b * .05, mx, my); g.lineTo(mx, my + b * .025); g.stroke(); g.strokeStyle = '#C9D5DA'; g.lineWidth = b * .078 - w * 2.1; g.stroke();
    g.strokeStyle = INK; g.lineWidth = w * 2.6; g.beginPath(); g.moveTo(kx, my - b * .085); g.lineTo(kx, my - b * .15); g.stroke(); g.save(); g.translate(kx, my - b * .16); g.scale(1 - .55 * SIS.v, 1); [[b * .06, INK], [b * .06 - w * 1.9, TUT]].forEach(function (c) { g.strokeStyle = c[1]; g.lineWidth = c[0]; g.beginPath(); g.moveTo(-b * .085, 0); g.lineTo(b * .085, 0); g.stroke(); }); g.restore();
    // su akışı ve şişedeki su
    var ys = suY(SIS.k), t = S.az ? 0 : S.t; if (SIS.su > .03) { g.strokeStyle = '#6DB6E8'; g.lineWidth = b * .03 * SIS.su; g.beginPath(); g.moveTo(mx, my + b * .035); g.lineTo(mx, Math.min(ys + 4, y1 - 8)); g.stroke(); }
    function yol(k) { g.beginPath(); g.moveTo(x - r - k, y0); g.lineTo(x - r - k, y0 + H * .2); g.bezierCurveTo(x - r - k, y0 + H * .33, x - R - k, y0 + H * .33, x - R - k, y0 + H * .47); g.lineTo(x - R - k, y1 - b * .03); g.quadraticCurveTo(x - R - k, y1 - w * .4, x - R + b * .03, y1 - w * .4); g.lineTo(x + R - b * .03, y1 - w * .4); g.quadraticCurveTo(x + R + k, y1 - w * .4, x + R + k, y1 - b * .03); g.lineTo(x + R + k, y0 + H * .47); g.bezierCurveTo(x + R + k, y0 + H * .33, x + r + k, y0 + H * .33, x + r + k, y0 + H * .2); g.lineTo(x + r + k, y0); }
    yol(0); g.fillStyle = 'rgba(255,255,255,.42)'; g.fill(); g.save(); yol(0); g.clip(); g.fillStyle = '#6DB6E8'; g.beginPath(); g.moveTo(x - R - 5, y1 + 5); for (var k = 0; k <= 12; k++) g.lineTo(x - R - 5 + k * (2 * R + 10) / 12, ys + Math.sin(t * 11 + k * 1.3) * b * .006 * SIS.su); g.lineTo(x + R + 5, y1 + 5); g.closePath(); g.fill(); if (SIS.ak) for (k = 0; k < 6; k++) { var q = (t * 1.5 + k * .17) % 1; S.daire(g, x + Math.sin(k * 2.4 + t * 2) * r * .7, ys + b * .11 * (1 - q) * (.5 + k % 3 * .3), b * .008, 'rgba(255,255,255,.8)'); } g.restore();
    yol(0); g.strokeStyle = INK; g.lineWidth = w * 1.25; g.stroke(); g.save(); g.globalAlpha = .8; g.strokeStyle = '#FFFFFF'; g.lineWidth = w * 1.5; g.beginPath(); g.moveTo(x - R * .72, y0 + H * .52); g.lineTo(x - R * .72, y0 + H * .78); g.stroke(); g.restore(); [-1, 1].forEach(function (s) { S.daire(g, x + s * r, y0, w * 1.2, INK); });
    function suY(k) { return y1 - w - k * H * .84; }
  }
  function hava() { return S.sinir(343 / (4 * (.245 * (1 - SIS.k * .9))), 200, 3400); }
  function ac2() { SIS.ak = true; SIS.s = S.ses.hisirti({ f: hava(), q: 11, guc: .55 }); }
  function kapa() { SIS.ak = false; if (SIS.s) SIS.s.dur(); SIS.s = null; }

  /* ---- sahne ---- */
  function ciz(g, dt) {
    g.fillStyle = KAGIT; g.fillRect(0, 0, S.w, S.h); if (sahne === 'sise') { siseCiz(g, dt); cetvel[0].yer = .06 + .88 * Math.log(hava() / 350) / Math.log(9.7); cetvelCiz(g); return; }
    telAdim(dt); IZ.forEach(function (z) { z.t += dt; }); if (par) par.k += (par.h - par.k) * Math.min(1, dt * 7); if (kus) { kus.t += dt; kus.o = Math.max(0, kus.o - dt); } if (tez && !tez.tutuldu && !tez.yolda) { var h = tez.yan * G.ty; tez.koyY(S.ara(tez.dy, h, Math.min(1, dt * 9)), true); } if (G.bak) G.bak(dt);
    if (cetvel) cetvelCiz(g);
    if (G.serit) { serit(g); if (akis) akisCiz(g); else { var s = G.s, n = G.serit, k; if (n === 2) { g.strokeStyle = SOLUK; g.lineWidth = 2.5; g.setLineDash([4, 9]); g.beginPath(); g.moveTo(s[0] + 10, s[1] + s[3] / 2); g.lineTo(s[0] + s[2] - 10, s[1] + s[3] / 2); g.stroke(); g.setLineDash([]); var sl = G.sol * .58; telSimge(g, s[0] + G.sol * .18, s[1] + s[3] * .33, sl, MAVI); telSimge(g, s[0] + G.sol * .18 + sl / 2, s[1] + s[3] * .82, sl / 2, MOR); if (G.sayi) sayiBayrak(g, Math.min(s[0] + s[2] - G.sag * .82, s[0] + s[2] - s[3] * .36 - 9), s[1] + s[3] - 5, s[3] * .46, G.sayi); } IZ.forEach(function (z) { izCiz(g, z, s[1] + s[3] * (n === 2 ? (z.sira ? .82 : .33) : .5), s[3] * (n === 2 ? .14 : .33)); }); } }
    if (kus) baykusCiz(g); g.drawImage(G.saz, 0, G.y0 - G.sazH / 2, S.w, G.sazH); if (burgu) burguCiz(g); telCiz(g); parmakCiz(g); tezeneCiz(g);
  }
  function yerles() {
    var d = S.i, dik = S.dik, sag = S.sol * .7; document.body.classList.toggle('sutun', sahne === 'sise');
    if (sahne === 'sise') { G.sy = dik ? S.h - S.altta - 14 : S.h - (S.kisa ? 26 : 58); G.sb = dik ? Math.min(S.w * 1.15, (G.sy - S.ust) / 1.02) : (G.sy - (S.kisa ? 74 : 92)) / .99; G.sx = dik ? S.w * .5 : S.w * .7; G.c = dik ? [26, S.ust - 22, S.w - 26] : [S.sol + 2, S.h * (S.kisa ? .54 : .56), S.sol + S.w * (S.kisa ? .33 : .3)]; if (G.vana) G.vana.duzelt(); return; }
    G.E = dik ? { bas: 470, son: 1090, gen: 200, s0: 31, s1: 42, bur: 62, es: 11 } : S.kisa ? { bas: 575, son: 1088, gen: 158, s0: 22, s1: 29, bur: 31, es: 8 } : { bas: 585, son: 1086, gen: 150, s0: 19, s1: 25, bur: 40, es: 7 };
    G.pb = S.sinir(23 * S.b, 19, 34); G.bay = S.sinir(54 * S.b, 40, 84); G.pan = Math.max(46, 56 * S.b);
    var y0, y1; if (dik) { G.L = burgu ? S.w * .63 : (S.w - 22) / 1.3; G.x0 = burgu ? S.w * .29 : 12 + G.L * .2; G.y0 = S.h - S.altta - (par || d > 0 ? Math.max(G.E.gen / 1000 * G.L + 8, 92) : G.E.gen / 1000 * G.L + 8); y0 = S.ust + 4; y1 = G.y0 - G.E.gen / 1000 * G.L - 16; }
    else { var bos = S.kisa ? 14 : 34, u; G.L = Math.min((S.w - 2 * sag) / 1.29, (S.h * (S.kisa ? .44 : .52)) / (2 * G.E.gen / 1000), 1420); u = G.L / 1000; G.x0 = (S.w - G.L * 1.29) / 2 + G.L * .203; G.y0 = S.h - bos - G.E.gen * u; if (!S.kisa) G.y0 = Math.min(G.y0, S.h - 94 - 92 * u); if (G.y0 + G.pb * 5.1 > S.h - 8) G.y0 = S.h - 8 - G.pb * 5.1; y0 = S.kisa ? 113 : S.ust - 2; y1 = G.y0 - G.E.gen * u - (S.kisa ? 8 : 18); }
    G.y0 = Math.round(G.y0); G.u = G.L / 1000; G.gen = Math.min(G.E.gen * G.u * .3, 48); G.ty = G.E.gen * G.u * (dik ? .72 : .5); G.ph = G.pb * (dik ? 3.05 : 3.5); G.tx = G.x0 + G.L * (dik ? .8 : .83);
    // şerit ya da kalın ince çizgisi, telin üstündeki boşlukta
    var ks = kus && dik ? S.sinir((y1 - y0) * .42, 38, 62) : 0, h = Math.min(y1 - y0 - ks, dik ? 128 : S.h * .24); G.s = [dik ? 10 : S.sol, y0 + ks + (dik ? (y1 - y0 - ks - h) * .45 : Math.max(0, y1 - y0 - h) * .55), S.w - 2 * (dik ? 10 : S.sol), h]; G.sol = S.sinir(S.w * .1, 50, 150); G.sag = S.sinir(S.w * .07, 34, 96); if (akis) G.sag = Math.max(28, 44 * S.b); if (kus) { G.sol = G.sag = Math.max(16, 26 * S.b); }
    G.ku = dik ? (kus ? ks * .94 : 58) : S.kisa ? 44 : S.sinir(S.h * .125, 60, 120); G.kx = dik ? S.w - 62 : Math.min(S.w * .8, S.w - 262); G.ky = G.s[1] - G.ku * .74;
    G.c = dik ? [30, Math.min(y0 + Math.max(58, (y1 - y0) * .5), y1 - 2), S.w - 30] : [S.sol + 6, S.ara(y0, G.y0 - G.E.s0 * G.u, .56), G.x0 + G.L * .56];
    G.bx = dik ? S.w * .15 : G.x0 - G.L * .1; G.br = dik ? 43 : S.sinir(66 * S.b, 42, 96); sazResim(); if (topuz) topuz.duzelt(); if (tez) tez.duzelt(); if (burgu) burgu.duzelt(); if (G.kusAlan) G.kusAlan.duzelt();
  }

  /* ---- tutamaklar ---- */
  function tezeneKoy() {                                           // telin üstünden her geçişte çalar; yalnız dokunmak da yeter
    var gez = 0, bas = 0; tez = S.tut({ ad: 'Tezene', cap: 80, basla: function () { gez = 0; bas = tez.dy; }, cek: function (x, y) { gez = Math.max(gez, Math.abs(y - G.y0 - bas)); tez.koyY(y - G.y0); }, birak: function () { if (gez < 7) gec(); }, tus: function (dx, dy) { tez.koyY(tez.dy + (dy || dx) * G.ty * .7); }, gir: gec });
    tez.yan = -1; tez.dy = -G.ty; tez.duzelt = function () { tez.yer(G.tx, G.y0 + tez.dy); }; tez.koyY = function (d, sessiz) { d = S.sinir(d, -G.ty * 1.25, G.ty * 1.25); var once = tez.dy; tez.dy = d; if (once * d < 0 || (once !== 0 && d === 0)) { tez.yan = once < 0 ? 1 : -1; if (!sessiz) cal(); } tez.duzelt(); }; tez.duzelt(); return tez;
  }
  function gec() { if (!tez || !tez.acik || tez.yolda) return; tez.yolda = true; tez.yan = tez.dy < 0 ? 1 : -1; S.yuru(tez.dy, tez.yan * G.ty, 330, function (y) { tez.koyY(y); }, function () { tez.yolda = false; }); }
  function sifirla(s) { sahne = s; tahmin = null; topuz = tez = burgu = kus = par = akis = cetvel = null; IZ = []; tel = { p: 0, T: 1, t: 99, f: FB, A: 0, faz: 0, renk: MAVI, s: null }; G.serit = 0; G.sayi = null; G.caldi = G.bak = G.vana = G.kusAlan = null; }

  var adimlar = [
    /* 1. Teli yarısından bas */
    { iki: true, gir: function () {
        sifirla('saz'); cetvel = []; yerles(); var self = this, evre = 0; S.de('Teli tam yarısından basıp çalsan sesi nasıl olur?'); S.secenek(['Daha kalın', 'Aynı', 'Daha ince'], sec);
        function sec(n) {
          tahmin = n; evre = 1; par = { k: 0, h: 0 }; S.dugmeSayisi(1); S.de('Bayrak tahmininde. Önce teli basmadan çal.', 'Turuncu tezeneyi telin üstünden geçir.'); tezeneKoy();
          G.caldi = function (f) {
            if (evre === 1) { evre = 2; cetvel = [{ f: f, k: 0, renk: MAVI }]; S.sonra(1700, function () { par.h = 1; tel.A = 0; S.sonra(420, function () { tel.p = .5; tel.renk = MOR; evre = 3; S.de('Şimdi tam yarısına bastık. Yine çal.'); }); }); }
            else if (evre === 3) { evre = 4; cetvel[1] = { f: f, k: 0, renk: MOR }; S.sonra(1800, function () { S.de(n === 2 ? 'Bildin: Daha ince. Kısalan tel daha sık titredi.' : 'Daha ince! Kısalan tel daha sık titredi.'); S.devam(); }); }
          };
          self.ileri = function () { if (evre === 1 || evre === 3) gec(); return true; };
        }
        this.ileri = function () { sec(2); };
      } },
    /* 2. İzleri say */
    { gir: function () {
        sifirla('saz'); par = { k: 0, h: 0 }; G.serit = 2; yerles(); var self = this, evre = 1; S.de('Tel titrerken izini çiziyor. Önce basmadan çal.'); tezeneKoy();
        G.caldi = function (f) {
          if (evre === 1) { IZ[0] = { f: f, t: 0, renk: MAVI, sira: 0, say: true }; evre = 2; S.sonra(KAYIT * 1000 + 700, function () { evre = 3; tez.goster(false); S.de('Uzun tel 4 kez titreşti. Yarısı aynı sürede kaç kez titreşir?'); S.secenek(['2', '4', '8'], sec); }); }
          else if (evre === 5) { IZ[1] = { f: f, t: 0, renk: MOR, sira: 1, say: true }; evre = 6; G.sayi = null; S.sonra(KAYIT * 1000 + 700, function () { evre = 7; S.de(self.n === 2 ? 'Bildin: 8 kez, iki kat sık!' : '8 kez titreşti: İki kat sık!', 'İnce ses, sık titreşim demek.'); S.devam(); }); }
        };
        function sec(n) { self.n = n; G.sayi = ['2', '4', '8'][n]; evre = 4; par.h = 1; tel.A = 0; S.de('Tahminin bayrakta. Şimdi yarısını çal.'); S.sonra(420, function () { tel.p = .5; tel.renk = MOR; tez.goster(true); evre = 5; }); self.ileri = oyna; }
        function oyna() { if (evre === 1 || evre === 5) gec(); else if (evre === 3) { S.secenek(null); sec(2); } return true; }
        this.ileri = oyna;
      } },
    /* 3. Görev: baykuşun sesini bul */
    { gir: function () {
        sifirla('saz'); kus = { o: 0, t: 0, s: null }; par = { k: 1, h: 1 }; G.serit = 1; tel.p = perde(3); yerles(); var self = this, n = 3, evre = 1, ipucu = false; IZ = [{ f: FK, t: 9, renk: BAYKUS, kalin: Math.max(9, 13 * S.b), kus: true }];
        S.de('Telini baykuşun sesine ayarla.', 'Parmağı kaydır, teli çal. İki iz üst üste gelsin.');
        topuz = S.tut({ ad: 'Parmak', cap: 84, cek: function (x) { koy((x + G.pb * .42 - G.x0) / G.L); }, tus: function (dx, dy) { perdeye(n + (dx || -dy)); } }); topuz.duzelt = function () { topuz.yer(G.x0 + tel.p * G.L - G.pb * .42, G.y0 + G.ph); }; topuz.duzelt(); tezeneKoy(); tez.davet(false);
        function koy(p) { var en = 9, k = 0, j; for (j = 1; j <= 14; j++) { var d = Math.abs(perde(j) - p); if (d < en) { en = d; k = j; } } perdeye(k); }
        function perdeye(k) { k = S.sinir(k, 1, 14); if (evre === 3 || k === n) return; n = k; tel.p = perde(n); tel.A *= .25; topuz.duzelt(); IZ.length = 1; if (evre === 2) evre = 1; }
        G.kusAlan = S.sec('Baykuş ötsün', function () { ot(); IZ[0].t = 0; }); G.kusAlan.duzelt = function () { var r = Math.max(34, G.ku * .78); G.kusAlan.yer(G.kx - r, G.ky - r, 2 * r, 2 * r); }; G.kusAlan.duzelt(); S.sonra(700, function ilk() { if (evre !== 1 || IZ[1] || kus.s) return; var c = S.ses.ic().C; if (c && c.state === 'running' && !tez.yolda) ot(); else S.sonra(150, ilk); });          // ayarlanacak ses, ayara başlamadan bir kez duyulur; adıma doğrudan gelindiyse ilk dokunuştan sonra
        G.caldi = function (f) {
          if (evre === 3 || (evre === 2 && IZ[1] && IZ[1].f === f)) return; evre = 2; if (ipucu) { ipucu = false; S.de('Telini baykuşun sesine ayarla.', 'İki iz üst üste gelsin.'); } var ben = {}; self.ben = ben; IZ[0].t = Math.max(IZ[0].t, KAYIT); IZ[1] = { f: f, t: 0, renk: MAVI };
          S.sonra(KAYIT * 1000 + 100, function () { if (self.ben === ben && evre === 2) ot(); });
          S.sonra(KAYIT * 1000 + 950, function () {
            if (self.ben !== ben || evre !== 2) return; var q = f / FK;
            if (Math.abs(q - 1) < .025) { evre = 3; topuz.goster(false); tez.goster(false); G.kusAlan.el.style.display = 'none'; S.de('Aynı ses! İzler üst üste geldi.', 'Tel de baykuş da aynı sıklıkta titreşiyor.'); S.devam(); } else { evre = 1; ipucu = true; S.de(q < 1 ? 'Senin sesin daha kalın.' : 'Senin sesin daha ince.', q < 1 ? 'Teli biraz daha kısalt, yine çal.' : 'Teli biraz uzat, yine çal.'); }
          });
        };
        this.ileri = function () { if (evre === 1) { if (n !== 9) { var a = n; S.yuru(a, 9, 900, function (v) { perdeye(Math.round(v)); }, gec); } else gec(); } return true; };
      } },
    /* 4. Adını koy: frekans */
    { gir: function () {
        sifirla('saz'); akis = []; G.serit = 1; burgu = { a: 0, duzelt: function () {} }; yerles(); var bitti = false, son = -9, sagSol = 0, ilk = -.35; S.de('Teli burguyla ger. Sesi nereye gider?', 'Turuncu burguyu çevir.');
        burgu = S.tut({ ad: 'Burgu', cap: 88, cek: function (x, y) { var a = Math.atan2(y - G.y0, x - G.bx); while (a - burgu.a > Math.PI) a -= TAU; while (a - burgu.a < -Math.PI) a += TAU; dondur(a); }, tus: function (dx, dy) { dondur(burgu.a + (dx || dy) * .16); } }); burgu.a = ilk; burgu.dav = true;
        burgu.duzelt = function () { burgu.yer(G.bx + Math.cos(burgu.a) * G.br, G.y0 + Math.sin(burgu.a) * G.br); }; yerles();
        function dondur(a) {
          a = S.sinir(a, ilk - 1.9, ilk + 7.6); if (Math.abs(a - burgu.a) < .004) return; burgu.a = a; burgu.dav = false; burgu.duzelt(); var q = a - ilk; tel.T = Math.pow(1 + q * (q > 0 ? .102 : .16), 2);
          if (S.t - son > 1.15 || tel.A < .35) { son = S.t; cal(true); } else if (tel.s) tel.s.f(frek(tel.p, tel.T));
          var o = frek(0, tel.T) / FB; if (o > 1.38 && !bitti) { bitti = true; S.sonra(1100, function () { S.de('Gerilen tel daha sık titreşti, sesi inceldi.', 'Bir saniyedeki titreşim sayısına frekans denir.'); S.devam(); }); } else if (o < .84 && !bitti && !sagSol) { sagSol = 1; S.de('Gevşeyen telin sesi kalınlaştı.', 'Bir de öbür yana çevir.'); }
        }
        this.ileri = function () { if (!bitti) S.yuru(burgu.a, ilk + 4.6, 2400, dondur); return true; };
      } },
    /* 5. Son soru */
    { son: true, gir: function () {
        sifirla('sise'); SIS = { k: .06, ak: false, su: 0, v: 0, s: null }; cetvel = [{ f: 0, k: 1, renk: MAVI, yer: .06 }]; yerles(); S.de('Şişeye su doldururken sesi neden gittikçe incelir?', 'Musluğu aç, dinle. Sonra yanındakiyle konuş.');
        G.vana = S.sec('Musluğu aç', function () { if (SIS.ak) kapa(); else if (SIS.k > .97) { SIS.bos = true; } else ac2(); }); G.vana.duzelt = function () { var b = G.sb, x = G.sx + b * .34, y = G.sy - b * .66 - b * .13 - b * .16, r = Math.max(34, b * .1); G.vana.yer(x - r, y - r, 2 * r, 2 * r); G.vana.el.style.borderRadius = '50%'; }; G.vana.duzelt();
        S.bitir({ devam: [{ ad: 'Ses laboratuvarı', baslik: 'PhET: Dalgalara Giriş', phet: 'https://phet.colorado.edu/sims/html/waves-intro/latest/waves-intro_tr.html?screens=2' }] });
      } }
  ];
  S.kur({ kagit: KAGIT, yazi: INK, altyazi: INK, odak: INK, yerles: yerles, ciz: ciz, adimlar: adimlar });
  window.__D = { G: G, tel: function () { return tel; }, frek: frek, perde: perde, FK: FK, FB: FB, YAVAS: YAVAS, KAYIT: KAYIT, IZ: function () { return IZ; }, tez: function () { return tez; }, topuz: function () { return topuz; }, burgu: function () { return burgu; }, SIS: function () { return SIS; }, hava: hava, akis: function () { return akis; } };
})();

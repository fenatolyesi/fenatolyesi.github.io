// başlık: Ampulü nasıl yakarsın?
(function () {
  'use strict';
  var KARA = [52, 65, 98], AYDIN = [255, 229, 150], INK = '#141B33', TUT = '#FF7033', BEYAZ = '#FFFFFF', TEL = '#E8ECF8', METAL = '#C9CFDD', ACIK = '#F4F7FF', PIL = '#3F8F7A', PIRINC = '#E3B55B', SARI = '#FFC93C', NOKTA = '#2F6FE0';
  var G = {}, isik = 0, isikH = 0, sahne = 'tek', uc = null, deger = '', tahmin = null, akis = 0, tel1 = 1, telH = 1, ANA = null, YAN = null, acikYazi = null, silgi = null, isinma = 0;
  // Bütün ölçüler 620 x 580'lik bir kutuya göre
  var px = function (x) { return G.x + x * G.u; }, py = function (y) { return G.y + y * G.u; }, bx = function (X) { return (X - G.x) / G.u; }, by = function (Y) { return (Y - G.y) / G.u; };
  var karis = function (k) { return 'rgb(' + [0, 1, 2].map(function (i) { return Math.round(S.ara(KARA[i], AYDIN[i], k)); }).join(',') + ')'; };

  /* ---- teller: Bezier eğrisi, noktalar bu yolun üstünde akar ---- */
  function egri(a, b, da, db) {                                  // a, b: uçlar; da, db: uçlardan çıkış yönü
    var L = Math.max(50, Math.hypot(b[0] - a[0], b[1] - a[1]) * .5), P = [a, [a[0] + da[0] * L, a[1] + da[1] * L], [b[0] + db[0] * L, b[1] + db[1] * L], b], n = [];
    for (var i = 0; i <= 28; i++) { var t = i / 28, u = 1 - t, k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]; n.push([k[0] * P[0][0] + k[1] * P[1][0] + k[2] * P[2][0] + k[3] * P[3][0], k[0] * P[0][1] + k[1] * P[1][1] + k[2] * P[2][1] + k[3] * P[3][1]]); }
    return n;
  }
  function ciz1(g, n, renk, w) { g.beginPath(); n.forEach(function (p, i) { g[i ? 'lineTo' : 'moveTo'](px(p[0]), py(p[1])); }); g.strokeStyle = renk; g.lineWidth = w * G.u; g.lineJoin = g.lineCap = 'round'; g.stroke(); }
  function tel(g, n, cip) { ciz1(g, n, INK, 14); ciz1(g, n, TEL, 7.5); if (cip) [n[0], n[n.length - 1]].forEach(function (p) { S.daire(g, px(p[0]), py(p[1]), 8 * G.u, PIRINC, INK, 3 * G.u); }); }
  function noktalar(g, yol) {                                    // elektronlar: eksi uçtan çıkar, artı uca döner
    var u = [0], i; for (i = 1; i < yol.length; i++) u.push(u[i - 1] + Math.hypot(yol[i][0] - yol[i - 1][0], yol[i][1] - yol[i - 1][1]));
    var L = u[u.length - 1], n = Math.round(L / 46), j = 1; for (var k = 0; k < n; k++) { var s = (k + akis % 1) / n * L; while (j < u.length - 1 && u[j] < s) j++; var t = (s - u[j - 1]) / ((u[j] - u[j - 1]) || 1); S.daire(g, px(S.ara(yol[j - 1][0], yol[j][0], t)), py(S.ara(yol[j - 1][1], yol[j][1], t)), 5.4 * G.u, NOKTA, BEYAZ, 2 * G.u); }
  }

  /* ---- parçalar ---- */
  function kutu(g, x, y, w, h, renk, k) { g.beginPath(); g.rect(px(x), py(y), w * G.u, h * G.u); g.fillStyle = renk; g.fill(); if (k !== 0) { g.strokeStyle = INK; g.lineWidth = (k || 5) * G.u; g.lineJoin = 'round'; g.stroke(); } }
  function pil(g, x, y, L) {                                      // x,y: ortası; L: boyu
    var h = 92; kutu(g, x + L / 2, y - 19, 17, 38, METAL); kutu(g, x - L / 2, y - h / 2, L, h, PIL); kutu(g, x + L / 2 - 58, y - h / 2, 58, h, PIRINC); kutu(g, x - L / 2, y - h / 2, 15, h, METAL);
    g.strokeStyle = BEYAZ; g.lineWidth = 6.5 * G.u; g.lineCap = 'round'; g.beginPath(); g.moveTo(px(x - L / 2 + 38), py(y)); g.lineTo(px(x - L / 2 + 62), py(y)); g.stroke(); S.yaz(g, '+', px(x + L / 2 - 29), py(y - 3), 50 * G.u, 'center', INK);
    if (isinma > .02) { g.globalAlpha = isinma; g.strokeStyle = '#FF9B8A'; g.lineWidth = 5 * G.u; g.lineCap = 'round'; [-.3, 0, .3].forEach(function (k) { var X = px(x + L * k), t = S.az ? 0 : S.t * 5 + k * 9; g.beginPath(); for (var i = 0; i <= 12; i++) { var Y = py(y - h / 2 - 14 - i * 3.6), q = X + Math.sin(i * .8 - t) * 6 * G.u; g[i ? 'lineTo' : 'moveTo'](q, Y); } g.stroke(); }); g.globalAlpha = 1; }
  }
  function ampul(g, x, y, r, duy) {                               // x,y: camın ortası
    var k = r / 105, X = px(x), Y = py(y), R = r * G.u;
    if (isik > .01) { var h = g.createRadialGradient(X, Y, R * .5, X, Y, R * 3.1); h.addColorStop(0, 'rgba(255,250,220,' + .95 * isik + ')'); h.addColorStop(.36, 'rgba(255,238,160,' + .5 * isik + ')'); h.addColorStop(1, 'rgba(255,229,150,0)'); g.fillStyle = h; g.fillRect(X - R * 3.1, Y - R * 3.1, R * 6.2, R * 6.2); }
    // cam
    g.beginPath(); g.arc(X, Y, R, Math.PI * .72, Math.PI * 2.28); g.bezierCurveTo(X + R * .5, Y + R * .92, X + R * .37, Y + R * .96, X + R * .36, Y + R * 1.12); g.lineTo(X - R * .36, Y + R * 1.12); g.bezierCurveTo(X - R * .37, Y + R * .96, X - R * .5, Y + R * .92, X + Math.cos(Math.PI * .72) * R, Y + Math.sin(Math.PI * .72) * R); g.closePath();
    g.fillStyle = isik > .01 ? 'rgba(255,' + Math.round(S.ara(255, 246, isik)) + ',' + Math.round(S.ara(255, 190, isik)) + ',' + S.ara(.2, .96, isik) + ')' : 'rgba(255,255,255,.2)'; g.fill(); g.strokeStyle = INK; g.lineWidth = 5 * G.u; g.stroke();
    // içindeki teller ve kıvrımlı ince tel
    var ic = [[x - 19 * k, y + 118 * k], [x - 24 * k, y + 60 * k], [x - 42 * k, y + 6 * k]], son = [[x + 42 * k, y + 6 * k], [x + 24 * k, y + 60 * k], [x + 19 * k, y + 118 * k]], sar = []; for (var i = 0; i <= 14; i++) sar.push([x + (-42 + 6 * i) * k, y + (6 + (i === 0 || i === 14 ? 0 : i % 2 ? -11 : 9)) * k]);
    ciz1(g, ic, INK, 4.6 * k); ciz1(g, son, INK, 4.6 * k); ciz1(g, sar, isik > .3 ? '#E85D1F' : INK, (4.6 + 3 * isik) * k); if (isik > .3) ciz1(g, sar, '#FFF6CF', 3.4 * k);
    // vidalı metal kısım, siyah yalıtkan ve alttaki uç
    if (!duy) { S.daire(g, px(x), py(y + 200 * k), 13 * k * G.u, METAL, INK, 4.5 * G.u); g.beginPath(); g.moveTo(px(x - 34 * k), py(y + 182 * k)); g.lineTo(px(x - 18 * k), py(y + 199 * k)); g.lineTo(px(x + 18 * k), py(y + 199 * k)); g.lineTo(px(x + 34 * k), py(y + 182 * k)); g.closePath(); g.fillStyle = INK; g.fill(); }
    kutu(g, x - 38 * k, y + 116 * k, 76 * k, 66 * k, METAL); g.strokeStyle = INK; g.lineWidth = 3.4 * G.u; [133, 149, 165].forEach(function (q) { g.beginPath(); g.moveTo(px(x - 38 * k), py(y + (q + 5) * k)); g.lineTo(px(x + 38 * k), py(y + (q - 5) * k)); g.stroke(); });
    return { ic: ic, sar: sar, son: son };
  }
  function anahtar(g, x, y, dik, kapali, renk) {                  // iki ucu arası 140
    g.save(); g.translate(px(x), py(y)); if (dik) g.rotate(Math.PI / 2); var u = G.u; g.lineJoin = g.lineCap = 'round';
    g.beginPath(); g.rect(-86 * u, -4 * u, 172 * u, 30 * u); g.fillStyle = '#8C93AD'; g.fill(); g.strokeStyle = INK; g.lineWidth = 5 * u; g.stroke();
    g.save(); g.translate(-46 * u, -8 * u); g.rotate(kapali ? 0 : -.55); g.beginPath(); g.moveTo(0, 0); g.lineTo(94 * u, 0); g.strokeStyle = INK; g.lineWidth = 19 * u; g.stroke(); g.strokeStyle = renk; g.lineWidth = 10 * u; g.stroke(); g.restore();
    [-46, 46].forEach(function (k) { g.beginPath(); g.arc(k * u, -8 * u, 9 * u, 0, 7); g.fillStyle = METAL; g.fill(); g.lineWidth = 4 * u; g.strokeStyle = INK; g.stroke(); }); g.restore();
  }

  /* ---- 1. ve 2. adım: ampul, pil, iki tel ---- */
  var AMP = [396, 142], PILO = [250, 494], PL = 250, SOLUC = [125, 494], SAGUC = [393, 494], DIP = [396, 353];
  function yakin(x, y) {                                          // boştaki uç neye değiyor?
    if (Math.abs(x - AMP[0]) < 62 && y > 248 && y < 334) return 'yan'; if (Math.hypot(x - DIP[0], y - DIP[1] + 4) < 34) return 'dip'; if (Math.hypot(x - 384, y - 494) < 44) return 'arti';
    if (Math.hypot(x - AMP[0], y - AMP[1]) < 114 || (Math.abs(x - AMP[0]) < 60 && y > 200 && y <= 248)) return 'cam'; return '';
  }
  function tekSahne(g, dt) {
    tel1 += (telH - tel1) * Math.min(1, dt * 5); var bir = egri(SAGUC, [S.ara(470, DIP[0], tel1), S.ara(420, DIP[1] + 12, tel1)], [1, .1], [S.ara(-.2, .12, tel1), 1]);
    var iki = uc && egri(SOLUC, [uc.x, uc.y], [-1, -.15], deger === 'yan' ? [uc.x < AMP[0] ? -1 : 1, .25] : [-.35, .9]);
    tel(g, bir); if (iki) tel(g, iki); pil(g, PILO[0], PILO[1], PL); var A = ampul(g, AMP[0], AMP[1], 105);
    S.daire(g, px(bir[28][0]), py(bir[28][1]), 9 * G.u, PIRINC, INK, 3.4 * G.u);
    if (iki) { if (isik > .5) noktalar(g, iki.concat(A.ic, A.sar, A.son, [[DIP[0], DIP[1] - 8]], bir.slice().reverse(), [[375, 494], [125, 494]])); var X = px(uc.x), Y = py(uc.y); S.daire(g, X, Y, 10 * G.u, PIRINC, INK, 3.4 * G.u); if (uc.kol.acik) S.daire(g, X, Y, 24 * Math.max(.8, G.u), null, TUT, 6); }
    if (tahmin) S.pankart(g, px(168), py(448), G.pan, tahmin, INK, 1);
  }

  /* ---- 3. adım: devreyi öğrenci kurar. Altı uç, üç tel ---- */
  var UC = { p1: [186, 500, -1, -.75], p2: [451, 500, 1, -.75], a1: [92, 262, -.35, 1], a2: [232, 262, .35, 1], s1: [396, 262, -.35, 1], s2: [548, 262, .35, 1] }, ES = { p1: 'p2', p2: 'p1', a1: 'a2', a2: 'a1', s1: 's2', s2: 's1' };
  var bagli = {}, kapali = false, cekilen = null, KOL = {}, anah = null;
  function hat(a, b) { var pp = a.charAt(0) === 'p' && b.charAt(0) === 'p', y = function (k) { return pp ? [UC[k][2] * .9, -1.25] : [UC[k][2], UC[k][3]]; }; return egri(UC[a], UC[b], y(a), y(b)); }
  function tara() {                                               // artı uçtan başla, yolu izle
    var t = 'p2', gezdi = []; for (var i = 0; i < 4; i++) { var b = bagli[t]; if (!b) return { tam: false, gezdi: gezdi }; if (b === 'p1') return { tam: true, gezdi: gezdi }; gezdi.push(b.charAt(0)); t = ES[b]; } return { tam: false, gezdi: gezdi };
  }
  function kurSahne(g) {
    var cizildi = {}, yol = [], r = tara(), yan = r.tam && r.gezdi.indexOf('a') >= 0 && (kapali || r.gezdi.indexOf('s') < 0); isikH = yan ? 1 : 0; G.kisa = r.tam && r.gezdi.indexOf('a') < 0 && (kapali || r.gezdi.indexOf('s') < 0);
    var A, parca = function () { kutu(g, 66, 238, 192, 30, '#8C93AD'); A = ampul(g, 162, 108, 74, true); [92, 232].forEach(function (x) { S.daire(g, px(x), py(253), 9 * G.u, PIRINC, INK, 3.4 * G.u); }); anahtar(g, 472, 248, false, kapali, anah && G.basilir ? TUT : METAL); pil(g, 310, 500, 248); };
    Object.keys(bagli).forEach(function (a) { var b = bagli[a]; if (!b || cizildi[a] || (cekilen && (cekilen.a === a || cekilen.a === b) && cekilen.koptu)) return; cizildi[a] = cizildi[b] = 1; tel(g, hat(a, b), true); });
    if (cekilen) tel(g, egri(UC[cekilen.a], [cekilen.x, cekilen.y], [UC[cekilen.a][2], UC[cekilen.a][3]], [0, .2]), true);
    parca();
    if (yan && isik > .5) { var t = 'p2', n = [[186, 500], [186, 500]], P = []; for (var i = 0; i < 4 && t; i++) { var b = bagli[t]; P.push(hat(t, b)); if (b === 'p1') break; var e = ES[b]; if (b.charAt(0) === 'a') { var ic = [[92, 253], [149, 253]].concat(A.ic, A.sar, A.son, [[175, 253], [232, 253]]); P.push(b === 'a1' ? ic : ic.slice().reverse()); } else P.push([UC[b], UC[e]]); t = e; } yol = []; P.forEach(function (q) { yol = yol.concat(q); }); yol.push([451, 500]); noktalar(g, yol.reverse()); }
    if (!G.bitti) Object.keys(UC).forEach(function (k) { var K = KOL[k]; if (K && K.acik) S.daire(g, px(UC[k][0]), py(UC[k][1] - (UC[k][3] ? 9 : 0)), 19 * Math.max(.86, G.u), null, bagli[k] ? 'rgba(255,112,51,.45)' : TUT, 5.5); });
  }

  /* ---- 4. adım: gerçek devre ve altındaki şema ---- */
  function duzen(g, sema) {
    var u = G.u, ust = 262, alt = 484, sol = 96, sag = 536;
    if (!sema) {
      var a = egri([194, alt], [240, ust], [-1.05, 0], [-1.05, 0]), b = egri([400, ust], [sag, 304], [.75, 0], [0, -.9]), c = egri([sag, 444], [461, alt], [0, .7], [.5, 0]); [a, b, c].forEach(function (n) { tel(g, n, true); });
      kutu(g, 224, 240, 192, 30, '#8C93AD'); var A = ampul(g, 320, 110, 74, true); [250, 390].forEach(function (x) { S.daire(g, px(x), py(255), 9 * u, PIRINC, INK, 3.4 * u); }); anahtar(g, sag - 8, 374, true, true, METAL); pil(g, 320, alt, 250);
      noktalar(g, a.concat([[250, 255], [307, 255]], A.ic, A.sar, A.son, [[333, 255], [390, 255], [400, ust]], b, [[sag, 304], [sag, 444]], c, [[461, alt], [194, alt]])); return;
    }
    g.fillStyle = BEYAZ; g.fillRect(0, 0, S.w, S.h); var cizgi = function (n, w) { ciz1(g, n, INK, w || 6); };
    cizgi([[278, ust], [sol, ust], [sol, alt], [302, alt]]); cizgi([[362, ust], [sag, ust], [sag, 318]]); cizgi([[sag, 430], [sag, alt], [338, alt]]);
    S.daire(g, px(320), py(ust), 42 * u, null, INK, 6 * u); var k = 42 * Math.SQRT1_2; cizgi([[320 - k, ust - k], [320 + k, ust + k]]); cizgi([[320 + k, ust - k], [320 - k, ust + k]]);
    cizgi([[302, alt - 20], [302, alt + 20]], 12); cizgi([[338, alt - 44], [338, alt + 44]], 6);
    cizgi([[sag, 318], [sag, 430]]); [318, 430].forEach(function (y) { S.daire(g, px(sag), py(y), 9 * u, BEYAZ, INK, 5.5 * u); });
    var b = Math.max(S.kisa ? 14 : 17, 27 * u); S.yaz(g, 'ampul', px(320), py(ust - 42) - b * .9, b, 'center', INK); S.yaz(g, 'pil', px(320), py(alt - 44) - b * .8, b, 'center', INK); S.yaz(g, 'anahtar', px(sag) - 18 * u, py(374), b, 'right', INK); S.yaz(g, 'bağlantı kablosu', px(sol) + 18 * u, py(374), b, 'left', INK);
  }
  function semaSahne(g) {
    var x = silgi.x; duzen(g, false); g.save(); g.beginPath(); g.rect(x, 0, S.w, S.h); g.clip(); duzen(g, true); g.restore();
    g.fillStyle = INK; g.fillRect(x - 3, G.cy0, 6, G.cy1 - G.cy0); if (silgi.k.acik) { var r = 27 * Math.max(.86, S.b), y = silgi.y; S.daire(g, x, y, r, TUT, INK, 4); g.strokeStyle = INK; g.lineWidth = 4.4; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(x - r * .2, y - r * .32); g.lineTo(x - r * .52, y); g.lineTo(x - r * .2, y + r * .32); g.moveTo(x + r * .2, y - r * .32); g.lineTo(x + r * .52, y); g.lineTo(x + r * .2, y + r * .32); g.stroke(); }
  }

  /* ---- 5. adım: teldeki kuş ---- */
  function kusSahne(g) {
    g.fillStyle = '#BFE0EA'; g.fillRect(0, 0, S.w, S.h); var u = G.u * 1.15, x = S.dik ? S.w * .5 : S.w * .7, y = S.dik ? S.ara(S.ust, S.h - S.altta, .5) : S.h * .5, dx = S.kisa ? S.w * .44 : -10, sark = function (X) { var k = S.kisa ? (X - dx) / (S.w * 1.1 - dx) : X / S.w; return Math.sin(Math.PI * k) * 26 * u; }, t = S.az ? 0 : Math.sin(S.t * 1.3) * .03;
    g.strokeStyle = INK; g.lineCap = 'round'; [0, 150].forEach(function (d, i) { g.lineWidth = 7 * u; g.beginPath(); for (var X = dx; X <= S.w + 20; X += 20) g[X === dx ? 'moveTo' : 'lineTo'](X, y + d * u + sark(X)); g.stroke(); });
    if (S.kisa) { g.fillStyle = '#8A5A3C'; g.lineWidth = 5 * u; g.beginPath(); g.rect(dx - 11 * u, y - 60 * u, 22 * u, S.h); g.fill(); g.stroke(); }                    // kısa ekranda teller direkten başlar, yazının üstünden geçmez
    g.save(); g.translate(x, y + sark(x)); g.scale(u, u); g.rotate(t); g.strokeStyle = INK; g.lineWidth = 6; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(-14, -4); g.lineTo(-10, -34); g.moveTo(16, -4); g.lineTo(12, -34); g.stroke();
    g.beginPath(); g.moveTo(-54, -62); g.lineTo(-128, -26); g.lineTo(-60, -34); g.closePath(); g.fillStyle = '#27436B'; g.fill(); g.stroke();                                                // kuyruk
    g.beginPath(); g.ellipse(0, -72, 70, 48, -.32, 0, 7); g.fillStyle = '#3C6EA8'; g.fill(); g.stroke(); S.daire(g, 54, -118, 33, '#3C6EA8', INK, 6); g.beginPath(); g.ellipse(0, -72, 67, 45, -.32, -.9, .3); g.lineTo(40, -100); g.fillStyle = '#3C6EA8'; g.fill();
    g.beginPath(); g.ellipse(-14, -74, 42, 24, -.5, 0, 7); g.fillStyle = '#27436B'; g.fill(); g.stroke(); g.beginPath(); g.moveTo(84, -126); g.lineTo(114, -114); g.lineTo(83, -106); g.closePath(); g.fillStyle = SARI; g.fill(); g.stroke(); S.daire(g, 62, -124, 5.5, INK); g.restore();
  }

  function yazi() { var a = sahne === 'kus' || sahne === 'sema' || isik > .5; if (a === acikYazi) return; acikYazi = a; S.yaziRengi(a ? '#1E2A4F' : ACIK, a ? '#1E2A4F' : ACIK); }
  function ciz(g, dt) {
    if (sahne === 'tek') isikH = deger === 'yan' ? 1 : 0;
    isik += (isikH - isik) * Math.min(1, dt * 9); akis += dt * .35 / 8; isinma += (((sahne === 'tek' && (deger === 'dip' || deger === 'arti')) || (sahne === 'kur' && G.kisa) ? 1 : 0) - isinma) * Math.min(1, dt * 4); yazi();
    g.fillStyle = karis(S.yumusak(isik)); g.fillRect(0, 0, S.w, S.h);
    if (sahne === 'tek') tekSahne(g, dt); else if (sahne === 'kur') kurSahne(g); else if (sahne === 'sema') semaSahne(g); else kusSahne(g);
  }
  function yerles() {
    var ust = S.dik ? S.ust - 4 : 26, alt = S.h - (S.dik ? S.altta + 2 : 22); G.u = Math.min((S.dik ? S.w - 16 : S.w * .57) / 620, (alt - ust) / 572); G.x = S.dik ? (S.w - 620 * G.u) / 2 : S.w * .7 - 310 * G.u; G.y = S.dik ? ust + ((alt - ust) - 572 * G.u) / 2 : ust + ((alt - ust) - 572 * G.u) / 2;
    G.pan = S.sinir(112 * G.u, 62, 130); G.cy0 = S.dik ? S.ust - 8 : 0; G.cy1 = S.dik ? S.h - S.altta + 8 : S.h;
    if (uc) uc.kol.yer(px(uc.x), py(uc.y)); Object.keys(KOL).forEach(function (k) { if (KOL[k]) KOL[k].yer(px(UC[k][0]), py(UC[k][1])); }); if (anah) anah.yer(px(380), py(176), 190 * G.u, 100 * G.u); if (silgi) { silgi.x = S.ara(G.sx0(), G.sx1(), silgi.d); silgi.y = py(374); silgi.k.yer(silgi.x, silgi.y); }
  }
  G.sx0 = function () { return px(62); }; G.sx1 = function () { return px(572); };
  function sifirla(s) { sahne = s; uc = null; deger = ''; tahmin = null; KOL = {}; anah = null; silgi = null; cekilen = null; G.kisa = false; G.bitti = false; isikH = 0; }

  var adimlar = [
    /* 1. Tek tel yeter mi? */
    { gir: function () {
        sifirla('tek'); isik = 0; tel1 = telH = 0; var self = this;
        S.de('Pilin bir ucunu ampule bağlarsan ampul yanar mı?');
        S.secenek(['Yanar', 'Yanmaz'], sec);
        function sec(i) { self.ileri = null; S.dugmeSayisi(1); tahmin = i ? 'yanmaz' : 'yanar'; S.de('Bayrakta tahminin yazıyor. Bağlayalım.'); S.sonra(700, function () { telH = 1; }); S.sonra(2100, function () { S.de(i ? 'Bildin, yanmadı. Tek tel yetmiyor.' : 'Yanmadı. Tek tel yetmiyor.'); S.devam(); }); }
        this.ileri = function () { sec(1); };
      } },
    /* 2. İkinci telin yerini bul */
    { gir: function () {
        sifirla('tek'); isik = 0; tel1 = telH = 1; var self = this, bitti = false, bekle = null;
        S.de('Bir tel daha var. Ampulü yakabilir misin?', 'Turuncu ucu tut, ampulde bir yere değdir.');
        uc = { x: 150, y: 250 };
        uc.kol = S.tut({ ad: 'Telin boştaki ucu', cap: 88, cek: function (x, y) { koy(bx(x), by(y)); }, birak: bak, tus: function (dx, dy) { koy(uc.x + dx * 14, uc.y + dy * 14); bak(); } }); uc.kol.yer(px(uc.x), py(uc.y));
        function koy(x, y) {
          x = S.sinir(x, 20, 600); y = S.sinir(y, 24, 556); var d = yakin(x, y), X = x, Y = y;
          if (d === 'yan') { X = AMP[0] + (x < AMP[0] ? -44 : 44); Y = S.sinir(y, 266, 316); } else if (d === 'dip') { X = DIP[0] - 12; Y = DIP[1] + 4; } else if (d === 'arti') { X = 392; Y = 482; } else if (d === 'cam') { var a = Math.atan2(y - AMP[1], x - AMP[0]); if (y < AMP[1] + 76) { X = AMP[0] + Math.cos(a) * 110; Y = AMP[1] + Math.sin(a) * 110; } }
          uc.x = X; uc.y = Y; deger = d; uc.kol.yer(px(X), py(Y)); if (!uc.kol.tutuldu) uc.kol.yer(px(X), py(Y));
        }
        function bak() {
          if (bitti) return;
          if (deger === 'yan') { bitti = true; self.ileri = null; uc.kol.goster(false); S.sonra(500, function () { S.de('Yandı! Elektrik ampule bir yerden girdi, başka yerden çıktı.', 'Noktaları izle: Pilden çıkıp yine pile dönüyorlar.'); }); S.sonra(2600, function () { S.devam(); }); }
          else if (deger === 'cam') S.de('Camın içinden elektrik geçmez.', 'Başka bir yere değdir.');
          else if (deger === 'dip') S.de('İki tel de aynı yere değdi. Elektrik ampulün içinden geçemedi.', 'Pil de ısınıyor, oradan çek.');
          else if (deger === 'arti') S.de('Pilin iki ucunu birbirine bağladın: Pil ısınır, ampul yanmaz.', 'Oradan çek, ampulde bir yer ara.');
          else S.de('Ucu boşta kaldı.', 'Ampulde bir yere değdir.');
        }
        this.ileri = function () { koy(AMP[0] - 44, 290); bak(); };
      } },
    /* 3. Görev: anahtarlı devre */
    { gir: function () {
        sifirla('kur'); bagli = {}; kapali = false; isik = 0; var self = this, secili = null, once = '';
        S.de('Ampulü anahtarla yakıp söndürebileceğin bir devre kur.', 'Turuncu bir ucu tut, başka bir uca çek.');
        Object.keys(UC).forEach(function (k) {
          var kaynak = null;
          KOL[k] = S.tut({ ad: { p1: 'Pilin eksi ucu', p2: 'Pilin artı ucu', a1: 'Ampulün sol ucu', a2: 'Ampulün sağ ucu', s1: 'Anahtarın sol ucu', s2: 'Anahtarın sağ ucu' }[k], cap: 66,
            basla: function () { kaynak = bagli[k] ? bagli[k] : k; if (bagli[k]) { delete bagli[bagli[k]]; delete bagli[k]; } cekilen = { a: kaynak, x: UC[k][0], y: UC[k][1] }; },
            cek: function (x, y) { if (cekilen) { cekilen.x = bx(x); cekilen.y = by(y); } },
            birak: function () { var c = cekilen, en = 74, sec = null; cekilen = null; KOL[k].yer(px(UC[k][0]), py(UC[k][1])); if (!c) return; Object.keys(UC).forEach(function (q) { var d = Math.hypot(UC[q][0] - c.x, UC[q][1] - c.y); if (q !== c.a && d < en) { en = d; sec = q; } }); if (sec) bagla(c.a, sec); else bak(); },
            gir: function () { if (secili && secili !== k) { bagla(secili, k); secili = null; } else secili = k; } });
          KOL[k].davet(k === 'p1').yer(px(UC[k][0]), py(UC[k][1]));
        });
        anah = S.sec('Anahtar', function () { kapali = !kapali; G.basilir = false; bak(); }); yerles();
        function bagla(a, b) { [a, b].forEach(function (q) { if (bagli[q]) { delete bagli[bagli[q]]; delete bagli[q]; } }); bagli[a] = b; bagli[b] = a; bak(); }
        function bak() {
          var r = tara(), a = r.gezdi.indexOf('a') >= 0, s = r.gezdi.indexOf('s') >= 0, d = r.tam ? (a && s ? (kapali ? 'yandi' : 'hazir') : a ? 'anahtarsiz' : 'kisa') : 'acik'; if (d === once && d !== 'acik') return; once = d;
          G.basilir = d === 'hazir';
          if (d === 'yandi') { self.ileri = null; Object.keys(KOL).forEach(function (k) { KOL[k].goster(false); }); G.bitti = true; S.de('Yandı! Anahtar yolu kapatınca elektrik dolaşıyor.', 'Anahtara bir daha bas: Yol açılır, ampul söner.'); S.sonra(700, function () { S.devam(); }); }
          else if (G.bitti) { S.de('Yol bir yerden açılınca elektrik hiçbir yere gitmiyor.'); once = 'acik'; }
          else if (d === 'hazir') S.de('Yol tamam görünüyor. Şimdi anahtara bas.');
          else if (d === 'anahtarsiz') S.de('Ampul yandı ama anahtar yolun dışında kaldı.', 'Bir ucu çekip anahtarı da yola kat.');
          else if (d === 'kisa') S.de(s ? 'Ampul yolun dışında kaldı.' : 'Pilin iki ucunu birbirine bağladın. Pil ısınır, ampul yanmaz.', 'Bir ucu çek, başka yere bağla.');
          else S.de('Ampulü anahtarla yakıp söndürebileceğin bir devre kur.', Object.keys(bagli).length ? 'Elektrik pilden çıkıp yine pile dönebilmeli.' : 'Turuncu bir ucu tut, başka bir uca çek.');
        }
        this.ileri = function () { bagla('p1', 'a1'); bagla('a2', 's1'); bagla('s2', 'p2'); kapali = true; bak(); };
      } },
    /* 4. Adını koy: devre ve şeması */
    { gir: function () {
        sifirla('sema'); isik = isikH = 1; var self = this, bitti = false;
        S.de('Çizgiyi kaydır. Altında aynı devrenin şeması var.');
        silgi = { d: 1 }; silgi.k = S.tut({ ad: 'Çizgi', cap: 92, cek: function (x) { koy((x - G.sx0()) / (G.sx1() - G.sx0())); }, tus: function (dx, dy) { koy(silgi.d + (dx - dy) * .06); } });
        function koy(d) { silgi.d = S.sinir(d, 0, 1); yerles(); if (silgi.d < .12 && !bitti) { bitti = true; self.ileri = null; S.de('Elektriğin dönüp dolaştığı bu yola elektrik devresi denir.', 'Mühendisler devreleri böyle işaretlerle çizer.'); S.devam(); } }
        yerles(); this.ileri = function () { koy(0); };
      } },
    /* 5. Son soru */
    { son: true, gir: function () {
        sifirla('kus'); isik = isikH = 1;
        S.de('Elektrik teline konan kuş neden çarpılmaz?', 'Yanındakiyle konuş. Tellere ve prize sen asla dokunma, oradaki elektrik çok güçlü.');
        S.bitir({ devam: [{ ad: 'Kendi devreni kur', baslik: 'PhET: Devre Kurma Kiti, Doğru Akım', phet: 'https://phet.colorado.edu/sims/html/circuit-construction-kit-dc/latest/circuit-construction-kit-dc_tr.html' }] });
      } }
  ];
  S.kur({ sutun: true, kagit: 'rgb(52,65,98)', yazi: ACIK, altyazi: ACIK, odak: '#FF7033', yerles: yerles, ciz: ciz, adimlar: adimlar });
  window.__D = { G: G, px: px, py: py, UC: UC, durum: function () { return { isik: +isik.toFixed(2), deger: deger, tara: tara(), kapali: kapali }; } };
})();

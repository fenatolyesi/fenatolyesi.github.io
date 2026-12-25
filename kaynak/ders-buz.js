// başlık: Buz erirken taneciklere ne olur?
(function () {
  'use strict';
  var KAGIT = '#F4D6D2', INK = '#3A1C33', TUT = '#FF7033', SU = '#5BA7DC', SARI = '#FFC93C', BEYAZ = '#FFFFFF', IC = '#FBEFEC', BAG = '#93BDDB', RAY = '#C79BA6', ALEV = '#D9364F', ALEV2 = '#FFD25E';
  var G = {}, topuz = null, secili = -1, tahmin = null, soru = false;

  /* ---- Tanecikler: aralarındaki kuvvet hesaplanır (Stillinger-Weber, 120 derecelik bağ açısı).
     Buzun petek dizilişi, erimesi, suyun dibe yayılması ve buharlaşma bu kuvvetten ve sıcaklıktan çıkar. ---- */
  var KOL = 7, SAT = 6, N = KOL * SAT, D = Math.pow(2, 1 / 6), RK = 1.8, PAY = .52, EN = (KOL - 1) * Math.sqrt(3) / 2 * D * 1.72 + 1.2, BOY = 12, MK = 16;
  var f8 = function (n) { return new Float64Array(n); }, X = f8(N), Y = f8(N), VX = f8(N), VY = f8(N), FX = f8(N), FY = f8(N), DIS = new Uint8Array(N);
  var nk = new Int32Array(N), nj = new Int32Array(N * MK), nx = f8(N * MK), ny = f8(N * MK), nr = f8(N * MK), ne = f8(N * MK), nd = f8(N * MK);
  var T = .035, hedefT = .035, kapak = true, buyume = 0, bekle = 0, YERI = [], yay = new Int32Array(N), gauss2 = null, duzen = 1, komsu = 2.6, BAGLAR = [];
  (function () { var w = (KOL - 1) * Math.sqrt(3) / 2 * D, x0 = (EN - w) / 2; for (var j = 0; j < SAT; j++) for (var i = 0; i < KOL; i++) YERI.push([x0 + i * Math.sqrt(3) / 2 * D, .62 + j * 1.5 * D + ((i + j) % 2 === 0 ? .5 * D : 0)]); })();
  // buz alttan yukarı, ortadan yanlara büyür
  var SIRA = YERI.map(function (p, i) { return i; }).sort(function (a, b) { return (YERI[a][1] + Math.abs(YERI[a][0] - EN / 2) * .35) - (YERI[b][1] + Math.abs(YERI[b][0] - EN / 2) * .35); });
  function gauss() { if (gauss2 !== null) { var g = gauss2; gauss2 = null; return g; } var u = Math.sqrt(-2 * Math.log(Math.random() + 1e-12)), a = 6.2831853 * Math.random(); gauss2 = u * Math.sin(a); return u * Math.cos(a); }

  function kuvvet() {
    var i, j, p, q, lam = S.ara(23.15, 15, S.sinir((T - .085) / .05, 0, 1)); for (i = 0; i < N; i++) { FX[i] = 0; FY[i] = DIS[i] ? .02 : T > .11 && T < .3 ? -.075 : -.04; nk[i] = 0; }
    for (i = 0; i < N; i++) for (j = i + 1; j < N; j++) {
      var dx = X[j] - X[i]; if (dx > RK || dx < -RK) continue; var dy = Y[j] - Y[i], r2 = dx * dx + dy * dy; if (r2 >= RK * RK - 1e-6) continue; if (r2 < .3) r2 = .3;
      var r = Math.sqrt(r2), u = 1 / (r - RK), e3 = Math.exp(1.2 * u), de = -1.2 * u * u, r4 = .6022245584 / (r2 * r2), F = 7.049556277 * Math.exp(u) * (4 * r4 / r + (r4 - 1) * u * u) / r;
      FX[j] += F * dx; FY[j] += F * dy; FX[i] -= F * dx; FY[i] -= F * dy;
      if (nk[i] < MK) { p = i * MK + nk[i]++; nj[p] = j; nx[p] = dx; ny[p] = dy; nr[p] = r; ne[p] = e3; nd[p] = de; }
      if (nk[j] < MK) { p = j * MK + nk[j]++; nj[p] = i; nx[p] = -dx; ny[p] = -dy; nr[p] = r; ne[p] = e3; nd[p] = de; }
    }
    for (i = 0; i < N; i++) for (var a = 0; a < nk[i]; a++) for (var b = a + 1; b < nk[i]; b++) {
      p = i * MK + a; q = i * MK + b; var r1 = nr[p], rr = nr[q], c = (nx[p] * nx[q] + ny[p] * ny[q]) / (r1 * rr), e = ne[p] * ne[q], d = c + .5, h = lam * d * d * e, dc = 2 * lam * d * e, h1 = nd[p] * h, h2 = nd[q] * h, k = 1 / (r1 * rr);
      var jx = -(dc * (nx[q] * k - c * nx[p] / (r1 * r1)) + h1 * nx[p] / r1), jy = -(dc * (ny[q] * k - c * ny[p] / (r1 * r1)) + h1 * ny[p] / r1), kx = -(dc * (nx[p] * k - c * nx[q] / (rr * rr)) + h2 * nx[q] / rr), ky = -(dc * (ny[p] * k - c * ny[q] / (rr * rr)) + h2 * ny[q] / rr);
      FX[nj[p]] += jx; FY[nj[p]] += jy; FX[nj[q]] += kx; FY[nj[q]] += ky; FX[i] -= jx + kx; FY[i] -= jy + ky;
    }
    for (i = 0; i < N; i++) {
      if (yay[i]) { var y0 = YERI[yay[i] - 1]; FX[i] += 5 * S.sinir(y0[0] - X[i], -1.2, 1.2); FY[i] += 5 * S.sinir(y0[1] - Y[i], -1.2, 1.2); }
      if (!DIS[i] || Y[i] < BOY) { if (X[i] < PAY) FX[i] += 60 * (PAY - X[i]); if (X[i] > EN - PAY) FX[i] -= 60 * (X[i] - EN + PAY); if (Y[i] < PAY) FY[i] += 60 * (PAY - Y[i]); }
      if (kapak && Y[i] > BOY - PAY) FY[i] -= 60 * (Y[i] - BOY + PAY);
      if (FX[i] > 90) FX[i] = 90; if (FX[i] < -90) FX[i] = -90; if (FY[i] > 90) FY[i] = 90; if (FY[i] < -90) FY[i] = -90;
    }
  }
  function adim(dt) {
    var c1 = Math.exp(-.3 * dt), i;
    for (i = 0; i < N; i++) {
      var Ti = buyume && !yay[i] ? Math.max(T, .12) : buyume ? .02 : T, c2 = Math.sqrt((1 - c1 * c1) * Ti), cy = yay[i] ? .93 : 1;
      VX[i] = VX[i] * cy + FX[i] * dt / 2; VY[i] = VY[i] * cy + FY[i] * dt / 2; X[i] += VX[i] * dt / 2; Y[i] += VY[i] * dt / 2; VX[i] = VX[i] * c1 + c2 * gauss(); VY[i] = VY[i] * c1 + c2 * gauss(); X[i] += VX[i] * dt / 2; Y[i] += VY[i] * dt / 2;
    }
    kuvvet(); for (i = 0; i < N; i++) { VX[i] += FX[i] * dt / 2; VY[i] += FY[i] * dt / 2; }
  }
  function baglariKur() { BAGLAR = []; for (var i = 0; i < N; i++) for (var j = i + 1; j < N; j++) if (Math.hypot(X[i] - X[j], Y[i] - Y[j]) < 1.36) BAGLAR.push([i, j]); }
  function olc() {
    var s = 0, k = 0, i, n = 0; BAGLAR.forEach(function (b) { if (Math.hypot(X[b[0]] - X[b[1]], Y[b[0]] - Y[b[1]]) < 1.45) s++; }); for (i = 0; i < N; i++) { if (DIS[i]) continue; n++; for (var a = 0; a < nk[i]; a++) if (nr[i * MK + a] < 1.5) k++; }
    duzen += (s / Math.max(1, BAGLAR.length) - duzen) * .08; komsu += (k / Math.max(1, n) - komsu) * .08;
  }
  // Donma: kabın dibinden başlayarak en yakın tanecik boş yere oturur
  function don(dt) {
    if (T > .1) { if (buyume) { buyume = 0; yay.fill(0); } return; }
    if (duzen > .9 && !buyume) return;
    if (!buyume) { buyume = 1; bekle = .15; yay.fill(0); }
    if (buyume > N) { bekle -= dt; if (bekle < 0) { yay.fill(0); buyume = 0; baglariKur(); duzen = 1; } return; }
    bekle -= dt; if (bekle > 0) return; bekle = .062;
    var y = SIRA[buyume - 1], en = 1e9, sec = -1; for (var i = 0; i < N; i++) if (!yay[i]) { var u = Math.pow(X[i] - YERI[y][0], 2) + Math.pow(Y[i] - YERI[y][1], 2); if (u < en) { en = u; sec = i; } }
    if (sec >= 0) yay[sec] = y + 1; buyume++; if (buyume > N) bekle = .8;
  }
  function hal() { return buyume ? 'ara' : duzen > .82 && T < .1 ? 'kati' : T > .5 && komsu < 1.8 ? 'gaz' : duzen < .45 && komsu > 1.75 && T > .1 && T < .3 ? 'sivi' : 'ara'; }
  var ISI = [[0, .03], [.3, .055], [.42, .13], [.6, .17], [.72, .4], [1, 1.7]];
  function isi(k) { for (var i = 1; i < ISI.length; i++) if (k <= ISI[i][0]) return S.ara(ISI[i - 1][1], ISI[i][1], (k - ISI[i - 1][0]) / (ISI[i][0] - ISI[i - 1][0])); return 1.7; }
  function kIsi(t) { for (var i = 1; i < ISI.length; i++) if (t <= ISI[i][1]) return S.ara(ISI[i - 1][0], ISI[i][0], (t - ISI[i - 1][1]) / (ISI[i][1] - ISI[i - 1][1])); return 1; }
  function buzKoy() { for (var i = 0; i < N; i++) { X[i] = YERI[i][0]; Y[i] = YERI[i][1]; VX[i] = VY[i] = 0; DIS[i] = 0; } yay.fill(0); buyume = 0; T = hedefT = .03; baglariKur(); duzen = 1; komsu = 2.6; kuvvet(); }
  function gazKoy() { buzKoy(); T = hedefT = 1.7; for (var i = 0; i < N; i++) { X[i] = 1 + (EN - 2) * ((i % 7) + .5) / 7; Y[i] = 1 + (BOY - 2) * (Math.floor(i / 7) + .5) / 6; VX[i] = gauss(); VY[i] = gauss(); } kuvvet(); duzen = 0; komsu = .4; for (i = 0; i < 700; i++) adim(.02); }

  /* ---- çizim ---- */
  var px = function (x) { return G.x0 + x * G.u; }, py = function (y) { return G.y0 - y * G.u; };
  function kar(g, x, y, r) { g.strokeStyle = INK; g.lineWidth = Math.max(2.6, r * .16); g.lineCap = 'round'; g.beginPath(); for (var i = 0; i < 6; i++) { var a = i * Math.PI / 3 + Math.PI / 6, c = Math.cos(a), s = Math.sin(a); g.moveTo(x, y); g.lineTo(x + c * r, y + s * r); [-1, 1].forEach(function (k) { g.moveTo(x + c * r * .55, y + s * r * .55); g.lineTo(x + Math.cos(a + k * .55) * r * .92, y + Math.sin(a + k * .55) * r * .92); }); } g.stroke(); }
  function alevYol(g, x, y, h, w) { g.beginPath(); g.moveTo(x + w * .1, y - h); g.bezierCurveTo(x + w * .02, y - h * .74, x + w * .74, y - h * .58, x + w * .5, y - h * .17); g.quadraticCurveTo(x + w * .34, y, x, y); g.quadraticCurveTo(x - w * .4, y, x - w * .5, y - h * .24); g.bezierCurveTo(x - w * .56, y - h * .46, x - w * .34, y - h * .52, x - w * .3, y - h * .72); g.bezierCurveTo(x - w * .14, y - h * .62, x - w * .06, y - h * .8, x + w * .1, y - h); g.closePath(); }
  function alev(g, x, y, h, w) { alevYol(g, x, y, h, w); g.fillStyle = ALEV; g.fill(); alevYol(g, x + w * .02, y - h * .04, h * .55, w * .56); g.fillStyle = ALEV2; g.fill(); }
  function tanecik(g, i) { S.daire(g, px(X[i]), py(Y[i]), G.u * .43, i === secili ? SARI : SU, INK, Math.max(2.2, G.u * .075)); }

  function ciz(g, dt) {
    if (soru) { bahce(g); return; }
    var n = Math.min(26, Math.max(1, Math.round(dt * 1250))); T += (hedefT - T) * Math.min(1, dt * 2.4); don(dt); for (var a = 0; a < n; a++) adim(.02); olc();
    for (a = 0; a < N; a++) if (!kapak && !DIS[a] && Y[a] > BOY + .4) { DIS[a] = 1; if (a === secili && G.cikti) { var f = G.cikti; G.cikti = null; f(); } }
    if (G.bak) G.bak(dt);

    g.fillStyle = KAGIT; g.fillRect(0, 0, S.w, S.h);
    var L = px(0), R = px(EN), A = py(0), U = py(BOY), k = Math.max(5, G.u * .2);
    g.fillStyle = IC; g.fillRect(L, U, R - L, A - U);
    // komşu tanecikler arasındaki çekim: ince bağ
    g.strokeStyle = BAG; g.lineWidth = Math.max(3, G.u * .16); g.lineCap = 'round'; g.beginPath(); for (var i = 0; i < N; i++) for (a = 0; a < nk[i]; a++) { var j = nj[i * MK + a]; if (j > i && nr[i * MK + a] < 1.36) { g.moveTo(px(X[i]), py(Y[i])); g.lineTo(px(X[j]), py(Y[j])); } } g.stroke();
    for (i = 0; i < N; i++) if (i !== secili) tanecik(g, i); if (secili >= 0) { tanecik(g, secili); }
    // kap
    g.strokeStyle = INK; g.lineWidth = k; g.lineJoin = g.lineCap = 'round'; g.beginPath(); g.moveTo(L - k / 2, U); g.lineTo(L - k / 2, A + k / 2); g.lineTo(R + k / 2, A + k / 2); g.lineTo(R + k / 2, U); g.stroke();
    if (kapak) { g.beginPath(); g.moveTo(L - k * 2, U - k / 2); g.lineTo(R + k * 2, U - k / 2); g.stroke(); S.daire(g, (L + R) / 2, U - k * 1.7, k * .9, INK); }
    // ocak: sıcaklık kadar alev
    var is = S.sinir((topuz ? topuz.k : kIsi(hedefT)) - .3, 0, .7) / .7, yer = A + k + G.al, m = 6;
    g.fillStyle = INK; g.fillRect(L + G.u * .6, yer, R - L - G.u * 1.2, 7);
    if (is > .01) for (i = 0; i < m; i++) { var tt = S.az ? 0 : Math.sin(S.t * 9 + i * 2.1) * .07, h = G.al * (.3 + .62 * is) * (1 + tt), xx = S.ara(L + G.u * 1.5, R - G.u * 1.5, i / (m - 1)); alev(g, xx, yer, h, G.al * .62); }
    if (tahmin) { if (S.dik) S.pankart(g, L + k / 2, U - k * .6, G.pan, tahmin, INK, 1); else S.pankart(g, L - G.u * .9, yer + 4, G.pan, tahmin, INK, -1); }
    if (topuz) {
      var p = G.ray(), r = 17 * Math.max(.85, S.b); topuz.ciz(g); kar(g, p[0] - r * 2.1, p[1], r); alev(g, p[2] + r * 2.2, p[1] + r * 1.05, r * 2.3, r * 1.6);
      var ae = Math.max(p[2] - p[0], 130), ab = Math.min(Math.max(18, 24 * S.b), ae * .11); if (G.adlar) [['kati', 'katı', .15], ['sivi', 'sıvı', .5], ['gaz', 'gaz', .86]].forEach(function (q) { if (G.adlar[q[0]]) S.yaz(g, q[1], (p[0] + p[2]) / 2 + (q[2] - .5) * ae, p[1] + 40 * Math.max(.9, S.b), ab, 'center', INK); });      // kısa kaydırıcıda adlar kar tanesinden aleve kadar yayılır, üst üste binmez
    }
  }
  function bahce(g) {                                            // son soru: kardan adamdan geriye kalanlar
    g.fillStyle = '#CDE9F2'; g.fillRect(0, 0, S.w, S.h); var y = S.h - S.altta - (S.dik ? S.h * .1 : S.h * .1), x = S.dik ? S.w * .5 : S.w * .7, r = S.sinir(Math.min(S.w * .16, S.h * .17), 46, 130);
    S.daire(g, S.w * (S.dik ? .8 : .88), S.dik ? S.ust + r * .7 : S.h * .24, r * .5, SARI);
    g.fillStyle = '#A9CF8E'; g.beginPath(); g.moveTo(0, S.h); g.lineTo(0, y + r * .2); g.quadraticCurveTo(S.w * .5, y - r * .45, S.w, y + r * .1); g.lineTo(S.w, S.h); g.fill();
    g.strokeStyle = g.fillStyle = INK; g.lineJoin = g.lineCap = 'round';
    // iki dal, şapka, havuç, kömürler, atkı
    g.lineWidth = r * .06; [[-1.55, .52, -.5], [1.2, .66, .32]].forEach(function (b) { g.save(); g.translate(x + r * b[0], y + r * b[1]); g.rotate(b[2]); g.beginPath(); g.moveTo(-r * .5, 0); g.lineTo(r * .5, 0); g.moveTo(r * .16, 0); g.lineTo(r * .36, -r * .2); g.moveTo(r * .24, 0); g.lineTo(r * .46, r * .14); g.stroke(); g.restore(); });
    g.save(); g.translate(x - r * .15, y + r * .16); g.rotate(-.13); g.beginPath(); g.rect(-r * .42, -r * .74, r * .84, r * .74); g.fill(); g.beginPath(); g.rect(-r * .74, -r * .06, r * 1.48, r * .15); g.fill(); g.stroke(); g.fillStyle = '#C2415B'; g.fillRect(-r * .42, -r * .26, r * .84, r * .17); g.restore();
    g.save(); g.translate(x + r * .9, y + r * .34); g.rotate(.22); g.beginPath(); g.moveTo(-r * .3, -r * .1); g.lineTo(r * .42, 0); g.lineTo(-r * .3, r * .1); g.quadraticCurveTo(-r * .38, 0, -r * .3, -r * .1); g.fillStyle = '#E8A33D'; g.fill(); g.lineWidth = r * .045; g.stroke(); g.restore();
    [[-.55, .62], [-.1, .74], [.3, .6]].forEach(function (c) { S.daire(g, x + r * c[0], y + r * c[1], r * .075, INK); });
  }
  function yerles() {
    if (S.dik) { G.pan = S.sinir(S.h * .07, 44, 70); G.al = S.sinir(S.h * .05, 26, 44); var ust = S.ust + 6, alt = S.h - S.altta - 4; G.u = Math.min((S.w - 56) / EN, (alt - ust - G.al - 66 - (G.adlar ? 28 * Math.max(.9, S.b) : 0)) / (BOY + .5)); G.x0 = (S.w - EN * G.u) / 2; G.y0 = ust + (BOY + .5) * G.u; }
    else { G.pan = S.sinir(S.h * .19, 96, 190); G.al = S.sinir(S.h * .075, 36, 74); G.u = Math.min(S.w * .4 / EN, (S.h - 58 - G.al - 92 * Math.max(.9, S.b)) / (BOY + .5)); G.x0 = S.w * .7 - EN * G.u / 2; G.y0 = 44 + (BOY + .5) * G.u; if (G.adlar) { G.u *= .95; G.y0 = 44 + (BOY + .5) * G.u; } }
    G.ray = function () { var y = G.y0 + G.u * .2 + G.al + (S.dik ? 36 : 42 * Math.max(.9, S.b)), p = 54 * Math.max(.85, S.b); return [G.x0 + p, y, G.x0 + EN * G.u - p, y]; };
    if (topuz) topuz.duzelt(); if (G.alan) G.alan.yer(G.x0, G.y0 - BOY * G.u, EN * G.u, BOY * G.u);
  }
  function ocak(k) { hedefT = isi(k); topuz = S.topuz({ ad: 'Isıt ya da soğut', k: k, yer: function () { return G.ray(); }, ink: INK, ray: RAY, deg: function (v) { hedefT = isi(v); if (G.cevir) G.cevir(v); } }); }
  function sifirla() { topuz = null; tahmin = null; soru = false; kapak = true; G.bak = G.cikti = G.cevir = G.alan = null; G.adlar = null; }

  var adimlar = [
    /* 1. Tahmin et, sonra erit */
    { iki: true, gir: function () {
        sifirla(); secili = -1; buzKoy(); var self = this;
        S.de('Buz eriyince taneciklerine ne olur?', 'Buzu, taneciklerini görecek kadar büyüttük.');
        S.secenek(['Küçülürler', 'Erirler', 'Dizilişleri bozulur'], sec);
        function sec(i) {
          tahmin = ['küçülür', 'erir', 'dizilişi bozulur'][i]; self.ileri = function () { S.yuru(topuz.k, .52, 1000, topuz.koy); return true; };
          S.dugmeSayisi(1); S.de('Bayrakta tahminin yazıyor. Şimdi buzu erit.', 'Turuncu topuzu aleve doğru çek.'); ocak(0); var sure = 0;
          G.bak = function (dt) {
            if (duzen < .36 && !buyume) sure += dt; if (sure < 1.6) return; G.bak = null;
            S.de(i === 2 ? 'Bildin. Tanecikler aynı, yalnız dizilişleri bozuldu.' : 'Buz eridi, tanecikler aynı kaldı. Bozulan yalnız dizilişleri.', 'Yan yana dizili duruyorlardı, şimdi birbirinin yanından kayıyorlar.'); S.devam();
          };
        }
        this.ileri = function () { sec(2); };
      } },
    /* 2. Bir taneciği izle */
    { gir: function () {
        sifirla(); buzKoy(); secili = -1; kapak = false; var self = this;
        S.de('Bir taneciği seç, gözünü ondan ayırma.', 'Buzdaki bir taneciğe dokun.');
        G.alan = S.sec('Bir tanecik seç', function (e) {
          var mx = e.detail ? (e.clientX - G.x0) / G.u : EN / 2, my = e.detail ? (G.y0 - e.clientY) / G.u : 5, en = 1e9, s = 0; for (var i = 0; i < N; i++) { var u = Math.pow(X[i] - mx, 2) + Math.pow(Y[i] - my, 2); if (u < en) { en = u; s = i; } }
          if (en > 6) return; tuttu(s);
        }); yerles();
        function tuttu(s) {
          secili = s; if (topuz) return; self.ileri = function () { S.yuru(topuz.k, 1, 1300, topuz.koy); return true; };
          S.de('Şimdi onu kaptan dışarı çıkar.', 'Bunu yalnız ısıyla yapabilirsin.'); ocak(0); var sure = 0;
          G.bak = function (dt) { if (T > .6 && !DIS[secili]) { sure += dt; if (sure > 4) VY[secili] += 2.4 * dt; } };       // uzun beklemesin
          G.cikti = function () { S.sonra(500, function () { S.de('Buhar olup gitti. Yine aynı su taneciği.', 'Ne küçüldü ne değişti, yalnız ötekilerden uzaklaştı.'); S.devam(); }); };
        }
        this.ileri = function () { tuttu(24); };
      } },
    /* 3. Görev: buharı yeniden buz yap */
    { gir: function () {
        sifirla(); if (secili < 0) secili = 24; gazKoy();
        S.de('Kapta su buharı var. Onu yeniden buz yap.', 'Sarı taneciği gözden kaçırma.'); ocak(1); var sulu = false, buzlu = 0;
        G.bak = function (dt) {
          if (!sulu && komsu > 1.8 && T > .1 && T < .3) { sulu = true; S.de('Su oldu: Tanecikler yeniden bir araya geldi.', 'Biraz daha soğut.'); }
          if (hal() === 'kati') buzlu += dt; if (buzlu < .5) return; G.bak = null; S.de('Buhar su oldu, su da buz. Tanecikler hep aynıydı.', 'Sarı tanecik de dizideki yerini aldı.'); S.devam();
        };
        this.ileri = function () { S.yuru(topuz.k, 0, 1300, topuz.koy); return true; };
      } },
    /* 4. Adını koy: üç hâl */
    { gir: function () {
        sifirla(); if (secili < 0) secili = 24; buzKoy(); G.adlar = {}; yerles(); var son = '', n = 0;
        S.de('Topuzu gezdir, maddenin üç hâlini de bul.'); ocak(0);
        var ANLAT = { kati: 'Katı: Tanecikler dizili, oldukları yerde titriyor.', sivi: 'Sıvı: Tanecikler yan yana, birbirinin yanından kayıyor.', gaz: 'Gaz: Tanecikler birbirinden uzak, her yana uçuşuyor.' }, sure = 0, once = '';
        G.bak = function (dt) {
          var h = hal(); sure = h === once ? sure + dt : 0; once = h; if (h === 'ara' || h === son || sure < .45) return; son = h; if (!G.adlar[h]) { G.adlar[h] = 1; n++; }
          if (n < 3) S.de(ANLAT[h], n < 2 ? 'Öteki hâlleri de bul.' : 'Bir hâl daha kaldı.');
          else { G.bak = null; S.de(ANLAT[h]); S.sonra(2600, function () { S.de('Isı maddenin hâlini değiştirir, taneciğini değiştirmez.', 'Katının sıvı olmasına erime, sıvının gaz olmasına buharlaşma denir.'); S.devam(); }); }
        };
        this.ileri = function () { if (n < 3) S.yuru(topuz.k, !G.adlar.sivi ? .52 : !G.adlar.gaz ? 1 : 0, 1000, topuz.koy); return true; };
      } },
    /* 5. Son soru */
    { son: true, gir: function () {
        sifirla(); soru = true;
        S.de('Kardan adam eridi, suyu da kurudu. Tanecikleri şimdi nerede?', 'Yanındakiyle konuş.');
        S.bitir({ devam: [{ ad: 'Tanecik laboratuvarı', baslik: 'PhET: Maddenin Hâlleri, Temel', phet: 'https://phet.colorado.edu/sims/html/states-of-matter-basics/latest/states-of-matter-basics_tr.html' }] });
      } }
  ];
  S.kur({ sutun: true, kagit: KAGIT, altyazi: INK, odak: INK, yerles: yerles, ciz: ciz, adimlar: adimlar });
  window.__D = { G: G, hal: hal, olcu: function () { return { T: +T.toFixed(3), duzen: +duzen.toFixed(2), komsu: +komsu.toFixed(2), buyume: buyume, enYuksek: +Math.max.apply(null, Y).toFixed(1) }; }, koy: function (k) { topuz.koy(k); } };
})();

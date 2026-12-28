/* Ses ve dalgalar: slaytların sahneleri. Yerleri ve sözleri ders/dalga.html içinde.
   Üç gerçek hesap: ip (dalga denklemi, Ip), çekilip bırakılan tel (kendi titreşimlerinin toplamı, Tel), hava (yan yana yaylar, Hava).
   Renkler: sarı işaretli parça (boncuk, tanecik), mavi sıklık, kırmızı büyüklük. Ses yalnız dokununca çıkar; ses açılamazsa ders sessiz sürer. */
(function () {
  'use strict';
  var A = window.Sunum, R = A.renk, el = A.el, ver = A.ver, $ = A.$, PI = Math.PI, IP = '#E9CFA0', KIZ = { ust: '#2A9D8F', sac: '#7A4A21', uzun: true }, OGLAN = { ust: '#7259B8', sac: '#4A2C22' };
  var resim = function (kok) { return $('.resim svg', kok); };
  function ekle() { var s = {}; Array.prototype.forEach.call(arguments, function (o) { for (var k in o) s[k] = o[k]; }); return s; }
  function yer(g, x, y, ek) { ver(g, { transform: 'translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ')' + (ek || '') }); }
  function zemin(ust, x0, x1, y, h, renk) { el('rect', { x: x0, y: y, width: x1 - x0, height: h, fill: renk || R.zemin }, ust); return A.cizgi(ust, 'M' + x0 + ' ' + y + 'H' + x1, 5); }
  function kesik(ust, x, y, r, w) { return el('circle', { cx: x, cy: y, r: r, fill: 'none', stroke: R.ink, 'stroke-width': w, 'stroke-dasharray': w * 1.6 + ' ' + w * 2.4, 'stroke-linecap': 'round' }, ust); }

  var ses = A.ses;                                                                                        // ortak ses parçası: ../ses.js

  /* ---- ip: gerçek dalga denklemi. Boyu 1, dalganın sürati C0 * ger / kök(ağırlık). kal: eş boylu parçaların ağırlığı. uc: 0 bağlı, 1 serbest, 2 yok (ip uzayıp gider, dalga geri gelmez).
     u: yükseklik, yaklaşık -1..1. El ipin 0 ucunu tutar. Gevşek tutan el (adim'in g'si 1) dönen dalgayla oynar ve onun çoğunu yutar: I.el elin ipe göre direncidir, geri yollanan pay (el - 1) / (el + 1). Böylece ip durulur, duran dalganın düğümleri gerçekten kıpırdamaz.
     Sallarken ayarı değişen ip savrulmasın diye yalnız çok büyük (.75 üstü) ve çok hızlı (13 üstü) harekete hava ayrıca direnir ---- */
  var N = 360, EK = 40, C0 = .62, ADIM = 1 / 960, AGIR = [.4, 1, 4];
  function Ip(o) {
    var M = N + (o.ek || EK), u = new Float64Array(M + 1), v = new Float64Array(M + 1), m = new Float64Array(M + 1), I = { u: u, v: v, ger: o.ger || 1, uc: o.uc || 0, al: o.al || .03, el: 2 }, onceki = 0;
    I.parca = function (L) { var n = L.length, a = function (j) { return L[A.sinir(Math.floor(j / N * n), 0, n - 1)]; }; for (var j = 0; j <= M; j++) m[j] = (a(j - .5) + a(j + .5)) / 2; }; I.parca(o.kal || [1]);
    /* y: elin gideceği yer. g: elin gevşekliği, 0 (ya da yazılmamış) ise uç tam y'de durur, 1 ise dönen dalga eli de oynatır */
    I.adim = function (y, g) {
      var h = ADIM, T = C0 * C0 * I.ger * I.ger * N * N * h, s = I.uc === 2 ? M : N, al = 1 + 2 * h * I.al, j, a, b, k;
      if (g === undefined) u[0] = y; else { g = Math.max(g, .02); a = g * h * C0 * I.ger * N / Math.sqrt(m[0]) / I.el; b = h * .8 / (g * g); u[0] = (u[0] + (y - onceki) * (1 + g / I.el) + a * u[1] + b * y) / (1 + a + b); } onceki = y;
      for (j = 1; j < s; j++) { a = u[j]; b = v[j]; k = a > .75 ? a - .75 : a < -.75 ? a + .75 : 0; b = b > 13 ? b - 13 : b < -13 ? b + 13 : 0; v[j] = (v[j] + T / m[j] * (u[j - 1] - 2 * a + u[j + 1])) / (al + h * (60 * k * k + 3 * b * b)); }
      v[s] = I.uc ? (v[s] + 2 * T / m[s] * (u[s - 1] - u[s])) / (al + (I.uc === 2 ? 2 * Math.sqrt(T * h / m[s]) : 0)) : 0; for (j = 1; j <= s; j++) u[j] += v[j] * h;
      if (!I.uc) u[N] *= 1 - 12 * h; if (I.uc !== 2) for (j = N + 1; j <= M; j++) { u[j] = u[N]; v[j] = 0; }
    };
    /* sürekli sallanan ip oturunca en çok oynayan yeri elin kaç katı oynar: f sıklığı için denklem uçtan ele doğru çözülür. Aynı sıklıkta az sallayınca da kocaman dalga olabilir */
    I.kazanc = function (f) {
      var w = 2 * PI * f, K = Math.pow(C0 * I.ger * N, 2), s = I.uc === 2 ? M : N, q = C0 * I.ger * N / Math.sqrt(m[0]) / I.el, ar = 0, ai = 0, br = 1, bi = 0, en = 0, j, t, cr, ci, x, y;
      if (I.uc) { t = m[s] / (2 * K); ar = 1; br = 1 - w * w * t; bi = w * t * (2 * I.al + (I.uc === 2 ? 2 * Math.sqrt(K / m[s]) : 0)); }
      for (j = s - 1; j >= 1; j--) { if (j <= N) en = Math.max(en, br * br + bi * bi); t = m[j] / K; cr = 2 - w * w * t; ci = 2 * I.al * w * t; x = cr * br - ci * bi - ar; y = cr * bi + ci * br - ai; ar = br; ai = bi; br = x; bi = y; }
      en = Math.max(en, br * br + bi * bi); x = br * (q + .8) - w * bi - q * ar; y = bi * (q + .8) + w * br - q * ai; return Math.sqrt(en) * Math.hypot(.8, w * (1 + 1 / I.el)) / Math.hypot(x, y);
    };
    I.bak = function (s) { var j = A.sinir(s * N, 0, M - .001), i = j | 0; return sig(u[i] + (u[i + 1] - u[i]) * (j - i)); };
    I.sakin = function () { for (var j = 0, e = 0; j <= M; j += 4) e = Math.max(e, Math.abs(u[j]) + Math.abs(v[j]) * .1); return e; };
    I.sil = function () { u.fill(0); v.fill(0); onceki = 0; };
    /* a..b düğümleri arasının çizgisi: beş düğümde bir nokta, aralarında ipin eğimine uyan yumuşak eğri. Kısa dalga da köşeli görünmez */
    I.yol = function (a, b, X, sx, Y, sy) {
      var d = '', j = a, k, x = function (j) { return (X + j / N * sx).toFixed(1); }, y = function (j) { return Y - sig(u[j]) * sy; }, e = function (j) { return (y(Math.min(M, j + 1)) - y(Math.max(0, j - 1))) / (Math.min(M, j + 1) - Math.max(0, j - 1)); };
      for (d = 'M' + x(a) + ' ' + y(a).toFixed(1); j < b; j = k) { k = Math.min(b, j + 5); var w = (k - j) / 3; d += 'C' + x(j + w) + ' ' + (y(j) + e(j) * w).toFixed(1) + ' ' + x(k - w) + ' ' + (y(k) - e(k) * w).toFixed(1) + ' ' + x(k) + ' ' + y(k).toFixed(1); } return d;
    };
    return I;
  }
  function sig(y) { var a = Math.abs(y); return a < .72 ? y : (y < 0 ? -1 : 1) * (.72 + .2 * Math.tanh((a - .72) / .2)); }          // çizim alandan taşmasın: yalnız en büyük dalgalarda işe karışır
  function tepecik(p) { return p.t > 0 && p.t < p.s ? p.A * Math.pow(Math.sin(PI * p.t / p.s), 2) : 0; }                                            // elin tek sallayışı; t eksiyse sırasını bekler

  /* ipi tutan çocuk: (x, y) ipin durduğu yerde elin yeri, s ölçek; eli y0'dan dy birim yukarıda */
  function sallayan(ust, x, y, s, o) { var g = el('g', { transform: 'translate(' + x + ' ' + y + ') scale(' + s + ')' }, ust), son = null; return function (dy) { dy = Math.round(dy / s * 10) / 10; if (dy === son) return; son = dy; g.innerHTML = '<g transform="translate(-38 62)">' + A.cocuk(ekle(OGLAN, o, { el: [[-17, -47], [38, -62 - dy]], ayak: [[-14, 0], [9, 0]], om: [1 + dy * .03, -80 - Math.max(0, dy) * .04] })) + '</g>'; }; }

  /* ---- çekilip bırakılan tel: her biçim, telin kendi titreşimlerinin toplamıdır; her biri kendi ritminde gider, sık olanlar çabuk söner ---- */
  function Tel(f) {
    var n = 18, x = new Float64Array(n + 1), y = new Float64Array(n + 1), T = { f: f, d: 0, p: .3, cekili: false, hedef: 0, hp: .3 }, k, S = [], P = 60, i;
    for (i = 0; i <= P; i++) { S.push([0]); for (k = 1; k <= n; k++) S[i].push(Math.sin(k * PI * i / P)); }
    function ucgen(k) { return T.d ? 2 * T.d * Math.sin(k * PI * T.p) / (k * k * PI * PI * T.p * (1 - T.p)) : 0; }
    T.tut = function (p, d) { if (!T.cekili) { T.d = 0; T.p = p; } T.cekili = true; T.hp = p; T.hedef = d; };
    T.birak = function () { for (k = 1; k <= n; k++) x[k] += ucgen(k); T.d = 0; T.cekili = false; };
    T.sil = function () { x.fill(0); y.fill(0); T.d = 0; T.cekili = false; };
    T.kare = function (dt) { if (T.cekili) { var q = 1 - Math.exp(-dt * 30); T.d += (T.hedef - T.d) * q; T.p += (T.hp - T.p) * q; } for (k = 1; k <= n; k++) { var w = 2 * PI * T.f * k * dt, c = Math.cos(w), s = Math.sin(w), e = Math.exp(-dt * (.45 + .14 * k * k + (T.cekili ? 16 : 0))), a = x[k]; x[k] = (a * c + y[k] * s) * e; y[k] = (y[k] * c - a * s) * e; } };
    T.boy = function () { for (var k = 1, e = 0; k <= n; k++) e += Math.hypot(x[k], y[k]); return e; };                   // titreşimin büyüklüğü
    T.zarf = function () { if (T.cekili) return Math.abs(T.d); for (var k = 1, e = 0; k <= n; k++) e += Math.hypot(x[k], y[k]) * Math.abs(Math.sin(k * PI * T.p)); return e; };          // çekildiği yerde ne kadar gidip geliyor
    T.bak = function (i) { for (var k = 1, t = 0; k <= n; k++) t += (x[k] + ucgen(k)) * S[i][k]; return t; };
    T.yol = function (X, L, Y) { for (var i = 0, d = ''; i <= P; i++) d += (i ? 'L' : 'M') + (X + L * i / P).toFixed(1) + ' ' + (Y + T.bak(i)).toFixed(1); return d; };
    return T;
  }

  /* ---- hava: yan yana duran yaylar gibi; davulun derisi ilkini iter, itiş taneden taneye geçer, kulağın ötesine geçip gider ---- */
  function Hava(X, c) {
    var n = 100, u = new Float64Array(n), v = new Float64Array(n), w = c / (X / (n - 1)), h = 1 / 960, art = 0, H = { t: 0 };
    H.kare = function (dt, deri) { art += dt; while (art > h) { art -= h; H.t += h; u[0] = deri(H.t); for (var j = 1; j < n - 1; j++) v[j] += w * w * (u[j - 1] - 2 * u[j] + u[j + 1]) * h; v[n - 1] = (v[n - 1] + 2 * w * w * (u[n - 2] - u[n - 1]) * h) / (1 + 2 * w * h); for (j = 1; j < n; j++) u[j] += v[j] * h; } };
    H.bak = function (x) { var q = A.sinir(x / X * (n - 1), 0, n - 1.001), j = q | 0; return u[j] + (u[j + 1] - u[j]) * (q - j); };
    H.son = function () { return Math.abs(v[n - 1]); };
    return H;
  }
  /* havanın taneleri: hepsi tek çizgide, her biri bir nokta. Petek gibi dizilirler, yalnız biraz dağınık: Dururken her yer eş sıklıkta olduğu için sıkışan yer kendini gösterir. Ortadaki sarı tanecik ve durduğu yer */
  function taneler(ust, x0, x1, y0, y1, ar, r, my, renk) {
    var X = x1 - x0, a, b, n = Math.round(X / ar), m = Math.round((y1 - y0) / ar), L = [], z = 7, ras = function () { z = (z * 16807) % 2147483647; return z / 2147483647; }, mx = X * .5;
    for (a = 0; a < n; a++) for (b = 0; b < m; b++) { var q = [(a + (b % 2 ? .27 : .77) + (ras() - .5) * .2) * X / n, y0 + (b + .5 + (ras() - .5) * .3) * (y1 - y0) / m]; if (Math.hypot(q[0] - mx, q[1] - my) > ar * 1.25) L.push(q); }
    var yol = el('path', { fill: 'none', stroke: renk || '#8FA3C4', 'stroke-width': r * 2, 'stroke-linecap': 'round' }, ust); kesik(ust, x0 + mx, my, r * 4.1, Math.max(2, r * .5)); var s = el('circle', { r: r * 2.2, cy: my, fill: R.sari, stroke: R.ink, 'stroke-width': Math.max(2.5, r * .75) }, ust);
    return function (H) { for (var i = 0, d = ''; i < L.length; i++) d += 'M' + (x0 + L[i][0] + H.bak(L[i][0])).toFixed(1) + ' ' + L[i][1].toFixed(1) + 'h.01'; ver(yol, { d: d }); ver(s, { cx: (x0 + mx + H.bak(mx)).toFixed(2) }); };
  }

  /* ---- davul ve davulcu: (0, 0) davulun altındaki yer; ölçü çocuğunkiyle aynı (çocuk 120 birim). D.vur(), D.kare(dt), D.deri(t) ---- */
  var DY = -68, DR = 45, DE = 23;
  function Davul(ust, x, y, s, o) {
    o = o || {}; var g = el('g', { transform: 'translate(' + x + ' ' + y + ') scale(' + s + ')' }, ust), w = 3.4, D = { t: 99, son: o.son || .55, f: o.f || 1.8 }, kisi = el('g', {}, g), kas = el('g', {}, g);
    A.cizgi(g, 'M-12 -26L-24 -1M12 -26L24 -1', 9); A.cizgi(g, 'M-12 -26L-24 -1M12 -26L24 -1', 4, '#9BB5D9'); var sol = A.sekil(g, '', o.koyu ? '#46567F' : '#FFF6E3', w), sag = A.sekil(g, '', o.koyu ? '#46567F' : '#FFF6E3', w); if (o.koyu) [sol, sag].forEach(function (c) { ver(c, { stroke: '#FFF6E3', 'stroke-width': 4.4 }); });          // karanlıkta derinin titreşimi açık renk bir çizgiyle görünür
    A.kutu(g, -20, DY - DR + 3, 40, DR * 2 - 6, 0, '#E08A9A', w); var d = '', i; for (i = 0; i <= 6; i++) d += (i ? 'L' : 'M') + (i % 2 ? 12 : -12) + ' ' + (DY - DR + 9 + i * (DR * 2 - 18) / 6).toFixed(1); A.cizgi(g, d, 3, '#fff'); [-24, 16].forEach(function (q) { A.kutu(g, q, DY - DR - 1, 8, DR * 2 + 2, 3, '#F3D9A0', w); });
    var sap = el('g', {}, g);
    /* derinin yeri: vuruşla başlar, sönerek gidip gelir */
    D.deri = function (t) { return t < 0 ? 0 : (o.A || 6) * Math.exp(-t / D.son) * (1 - Math.exp(-t * 16)) * Math.sin(2 * PI * D.f * t); };
    D.vur = function () { D.t = -.34; };
    D.ciz = function () {
      var q = D.deri(D.t), a = DY - DR + 5, b = DY + DR - 5; ver(sol, { d: 'M' + -DE + ' ' + a + 'Q' + (-DE - 12 + 2 * q).toFixed(2) + ' ' + DY + ' ' + -DE + ' ' + b + 'Z' }); ver(sag, { d: 'M' + DE + ' ' + a + 'Q' + (DE + 12 + 2 * q).toFixed(2) + ' ' + DY + ' ' + DE + ' ' + b + 'Z' });
      var k = D.t < 0 ? Math.pow(1 + D.t / .34, 3) : Math.exp(-D.t * 9), hx = 20 + 7 * k, hy = -80 + 13 * k, ac = (-66 + 65 * k) * PI / 180, ux = Math.cos(ac), uy = Math.sin(ac); if (k < .002) k = 0; if (D.k === k) return; D.k = k;
      kisi.innerHTML = '<g transform="translate(-92 0)">' + A.cocuk(ekle(OGLAN, o.kisi, { el: [[-16, -47], [hx, hy]], ayak: [[-13, 0], [10, 0]] })) + '</g>'; sap.innerHTML = '<g transform="translate(-92 0)" stroke-linecap="round"><path d="M' + (hx - ux * 6) + ' ' + (hy - uy * 6) + 'l' + ux * 34 + ' ' + uy * 34 + '" stroke="' + (o.koyu ? '#F3D9A0' : R.ink) + '" stroke-width="4.5"/><circle cx="' + (hx + ux * 30) + '" cy="' + (hy + uy * 30) + '" r="7.500" fill="#fff" stroke="' + R.ink + '" stroke-width="3"/></g>';
      kas.innerHTML = o.koyu ? '<g transform="translate(-92 0)">' + baslik(OGLAN.sac, 1) + '</g>' : '';
    };
    D.kare = function (dt) { if (D.t > 9) return; D.t += dt; D.ciz(); }; D.sil = function () { D.t = 99; D.ciz(); }; D.sil(); return D;
  }
  /* astronot: tulumun kolu ve eldiveni beyazdır, yüz kaskın içine ayrıca çizilir */
  var TULUM = { ust: '#F3F6FB', alt: '#C9D3E6', ten: '#E3E8F1', uzun: false };
  function baslik(sac, agiz) { return '<g stroke-linecap="round" stroke-linejoin="round" stroke="' + R.ink + '" stroke-width="3.2"><g transform="translate(1 -102)"><circle r="16" fill="#E9B48C"/><path d="M-16.500 3Q-19-16 0-18Q14-18 16.500-4Q6-3-1-9Q-5 0-11 1Q-12 5-16.500 3Z" fill="' + sac + '"/><g stroke="none" fill="' + R.ink + '"><circle cx="2" cy="2" r="1.900"/><circle cx="10.500" cy="2" r="1.900"/></g><path d="M2.500 ' + (agiz ? '7.500Q7 11.500 11.500 7' : '9H11') + '" fill="none" stroke-width="2.200"/></g></g><circle cx="1" cy="-102" r="24" fill="#CFE8F7" fill-opacity=".22" stroke="#fff" stroke-width="4"/>'; }
  /* dinleyen: sola bakar; duyunca zıplar, kollarını kaldırır */
  function Dinleyen(ust, x, y, s, o) {
    var g = el('g', { transform: 'translate(' + x + ' ' + y + ') scale(' + -s + ' ' + s + ')' }, ust), L = { duy: 0, hedef: 0 }, t = 0; o = o || {};
    L.duyur = function () { L.hedef = 1; t = 0; }; L.sil = function () { L.duy = L.hedef = 0; L.ciz(); };
    L.ciz = function () { var d = L.duy, z = Math.abs(Math.sin(t * 8)) * 11 * d; g.innerHTML = '<g transform="translate(0 ' + (-z).toFixed(1) + ')">' + A.cocuk(ekle(KIZ, o.kisi, { agiz: d > .25 ? 1 : 0, el: [[-17 - 9 * d, -47 - 42 * d], [17 + 9 * d, -47 - 42 * d]] })) + (o.koyu ? baslik(KIZ.sac, d > .25) : '') + '</g>'; };
    L.kare = function (dt) { if (!L.hedef && L.duy < .001) return; t += dt; L.duy += (L.hedef - L.duy) * (1 - Math.exp(-dt * (L.hedef ? 14 : 4))); if (L.hedef && t > .95) L.hedef = 0; if (!L.hedef && L.duy < .001) L.duy = 0; L.ciz(); }; L.ciz(); return L;
  }

  /* ---- 1. Kapak ve 11. Kapanış: çocuk davula vurur; biraz sonra uzaktaki çocuk duyup zıplar. Arada hiçbir şey görünmez ---- */
  function manzara(kok, yatay, dik) {
    var svg = resim(kok), D, L, is = [], say = 0;
    function cal() { D.vur(); is = [A.sonra(1.45, function () { L.duyur(); if (say++ < 2) ses.vur(.6); }), A.sonra(4.4, cal)]; }                    // ses, uzaktaki çocuk duyunca çıkar; iki vuruştan sonra konuşulur
    return {
      boy: function () { var V = A.tuval(svg, yatay.boy, dik.boy), Q = V.dik ? dik : yatay; zemin(svg, -900, V.w + 900, Q.y, V.h * 2); D = Davul(svg, Q.d, Q.y, Q.s, { f: 4, son: .3, A: 4 }); L = Dinleyen(svg, Q.k, Q.y, Q.s); },
      git: function (k, canli) { if (canli) say = 0; is.forEach(A.birak); D.sil(); L.sil(); if (!A.az) is = [A.sonra(.7, cal)]; }, kare: function (dt) { D.kare(dt); L.kare(dt); }
    };
  }
  A.sahne('kapak', function (kok) { return manzara(kok, { boy: [1366, 470], y: 330, s: 1.55, d: 730, k: 1230 }, { boy: [480, 400], y: 250, s: .95, d: 160, k: 420 }); });
  A.sahne('kapanis', function (kok) { return manzara(kok, { boy: [1366, 420], y: 292, s: 1.65, d: 350, k: 1120 }, { boy: [480, 330], y: 200, s: .95, d: 160, k: 420 }); });

  /* ---- 2. Tahmin: ipten tek dalga geçer, boncuk iner çıkar, yerinde kalır ---- */
  A.sahne('isinma', function (kok) {
    var svg = resim(kok), Q, ip = Ip({ ger: .66, uc: 2, al: .03, ek: 330 }), p = null, art = 0, bit = false, g, yol, bon, ev, cocuk, B = .47, T = A.tahmin(svg, { yer: function (k) { return { x: Q.x + 24 + k * (Q.w - Q.x - 54), y: Q.y }; }, uzak: 150 });
    function ciz() { var d = ip.yol(0, Q.son, Q.x, Q.L, Q.y, Q.H); ver(yol[0], { d: d }); ver(yol[1], { d: d }); yer(bon, Q.x + B * Q.L, Q.y - ip.bak(B) * Q.H); cocuk(sig(ip.u[0]) * Q.H); }
    function yuru(dt) { art += dt; while (art > ADIM) { art -= ADIM; if (p) p.t += ADIM; ip.adim(p ? tepecik(p) : 0); } }
    return {
      boy: function () {
        var V = A.tuval(svg, [1240, 340], [480, 300]); Q = V.dik ? { x: 78, y: 140, H: 78, s: 1.12, w: V.w } : { x: 150, y: 172, H: 120, s: 1.75, w: V.w }; Q.L = (V.w - Q.x) / 1.05; Q.son = V.dik ? Math.floor((V.w + 18 - Q.x) / Q.L * N) : N + 330; zemin(svg, V.dik ? -18 : -900, V.w + (V.dik ? 18 : 900), Q.y + 62 * Q.s, V.dik ? 14 : 20);
        ev = kesik(svg, Q.x + B * Q.L, Q.y, V.dik ? 20 : 30, V.dik ? 2.5 : 3.5); yol = [A.cizgi(svg, '', V.dik ? 11 : 15), A.cizgi(svg, '', V.dik ? 6 : 8.5, IP)]; g = el('g', {}, svg); bon = el('g', {}, svg); el('circle', { r: V.dik ? 13 : 19, fill: R.sari, stroke: R.ink, 'stroke-width': V.dik ? 3.5 : 5 }, bon); cocuk = sallayan(svg, Q.x, Q.y, Q.s); ciz();
      },
      git: function (k, canli) { ip.sil(); art = 0; bit = !k; p = null; if (k) { if (canli) { p = { t: 0, s: .75, A: .72 }; A.beklet(); } else bit = true; } ev.style.display = k ? '' : 'none'; T.ciz(g); ciz(); },
      kare: function (dt) { if (!p) return; yuru(dt); ciz(); if (!bit && p.t > 1.6 / (C0 * .66) * B + p.s) { bit = true; A.goster(); } if (p.t > 6) p = null; }
    };
  });

  /* ---- 3. Boğazına dokunup konuşan çocuk ---- */
  A.sahne('bogaz', function (kok) {
    var svg = resim(kok), agiz, tit, dalga, t = 0, kap, Q;
    function cift(ust, d, w, r) { A.cizgi(ust, d, w + 9); A.cizgi(ust, d, w, r); }
    function ciz() {
      var a = A.az ? .7 : .5 + .5 * Math.sin(t * 7) * Math.sin(t * 2.3 + 1), k = A.k; ver(agiz, { rx: (15 + 5 * a).toFixed(1), ry: (5 + 13 * a).toFixed(1) });
      var z = A.az ? 0 : Math.sin(t * 34) * 2.4, d = ''; [0, 1, 2].forEach(function (i) { var x = -46 - i * 13 + z * (1 - i * .2), b = 13 + i * 6; d += 'M' + x.toFixed(1) + ' ' + (88 - b) + 'q-7 ' + b + ' 0 ' + 2 * b; }); ver(tit, { d: k ? d : '' });
      dalga.forEach(function (c, i) { var q = ((A.az ? 0 : t * .42) + i / 3) % 1, r = 215 + q * (Q ? 84 : 210); ver(c, { d: 'M' + (r * Math.cos(.5)).toFixed(1) + ' ' + (-r * Math.sin(.5)).toFixed(1) + 'A' + r.toFixed(1) + ' ' + r.toFixed(1) + ' 0 0 1 ' + (r * Math.cos(.5)).toFixed(1) + ' ' + (r * Math.sin(.5)).toFixed(1), opacity: k ? (Math.sin(PI * q) * .85).toFixed(3) : 0 }); });
    }
    return {
      boy: function () {
        var V = A.tuval(svg, [1240, 430], [480, 420]), s = V.dik ? .82 : 1; Q = V.dik; kap = el('g', { transform: 'translate(' + (V.dik ? 220 : 620) + ' ' + (V.dik ? 205 : 214) + ') scale(' + s + ')' }, svg); dalga = [0, 1, 2].map(function () { return A.cizgi(kap, '', 7, '#8C9BB5'); });
        el('circle', { r: 200 }, el('clipPath', { id: 'bgz' }, svg)); el('circle', { r: 200, fill: '#fff' }, kap); var g = el('g', { 'clip-path': 'url(#bgz)' }, kap), ten = '#E9B48C', w = 6;
        A.sekil(g, 'M-150 230Q-146 138-62 118L58 118Q142 138 150 230Z', OGLAN.ust, w); A.sekil(g, 'M-33 40V112Q0 146 33 112V40Z', ten, w); A.cizgi(g, 'M-52 116Q0 168 50 116', w);
        el('circle', { cx: 0, cy: -34, r: 88, fill: ten, stroke: R.ink, 'stroke-width': w }, g); A.sekil(g, 'M-92 -16Q-104-124 0-138Q82-138 92-54Q34-46-6-84Q-26-34-60-28Q-66-6-92 -16Z', OGLAN.sac, w); el('circle', { cx: 12, cy: -24, r: 9.5, fill: R.ink }, g); el('circle', { cx: 58, cy: -24, r: 9.5, fill: R.ink }, g); A.cizgi(g, 'M2-46q10-7 20-2M50-48q9-5 18 2', 5);
        agiz = el('ellipse', { cx: 36, cy: 14, rx: 16, ry: 8, fill: '#7A2438', stroke: R.ink, 'stroke-width': 5 }, g); tit = A.cizgi(g, '', 6);
        cift(g, 'M190 246L136 178', 54, OGLAN.ust); var ELI = [['M150 196L92 124', 32], ['M88 120L78 106', 42], ['M74 92Q30 74-8 76', 12.5], ['M76 104Q30 88-15 91', 12.5], ['M78 117Q30 104-13 107', 12.5], ['M82 128Q36 119-4 122', 12], ['M84 96Q74 72 52 58', 13]];
        [11, 0].forEach(function (k) { ELI.forEach(function (f) { A.cizgi(g, f[0], f[1] + k, k ? R.ink : ten); }); }); el('circle', { r: 200, fill: 'none', stroke: R.ink, 'stroke-width': 7 }, kap); ciz();
      }, git: ciz, kare: function (dt) { t += dt; ciz(); }
    };
  });

  /* ---- 4. İki tel: boyu turuncu destek, gerginliği asılı yük değiştirir. Görünen titreşim ağır çekimdir, duyulan ses aynı sayıdan çıkar ---- */
  A.sahne('tel', function (kok) {
    var svg = resim(kok), V, L = [], elle = false, HZ = 165, GOR = 1.3;
    function hat(no) {
      var P = V.dik ? { x: 34, y: [44, 242][no], U: 300, kas: 396, t: 28, k: 18, r: 11, b: 46 } : { x: 150, y: [48, 228][no], U: 800, kas: 1050, t: 38, k: 22, r: 15, b: 66 }, q = { P: P, boy: no ? .5 : 1, n: 1, tel: Tel(1), no: no }, alt = P.y + P.t, by = alt + P.k + (V.dik ? 32 : 35), b = V.dik ? 24 : 29;
      A.kutu(svg, P.x - 28, alt, P.kas - P.x + 14, P.k, 6, '#DDB07A', V.dik ? 4 : 5); el('path', { d: 'M' + (P.kas - 16) + ' ' + (alt + P.k / 2) + 'L' + P.kas + ' ' + (P.y + P.r), stroke: R.ink, 'stroke-width': V.dik ? 6 : 8, 'stroke-linecap': 'round' }, svg);
      A.cizgi(svg, 'M' + (P.x - 14) + ' ' + alt + 'V' + (P.y - 4), V.dik ? 6 : 8); A.sekil(svg, 'M' + (P.x - 11) + ' ' + alt + 'L' + P.x + ' ' + P.y + 'l11 ' + P.t + 'Z', '#9BB5D9', 4); q.yuk = el('g', {}, svg); q.sus = A.cizgi(svg, '', V.dik ? 2.5 : 3.5); el('circle', { cx: P.kas, cy: P.y + P.r, r: P.r, fill: '#fff', stroke: R.ink, 'stroke-width': 4 }, svg); el('circle', { cx: P.kas, cy: P.y + P.r, r: 2.5, fill: R.ink }, svg);
      q.yol = A.cizgi(svg, '', V.dik ? 4 : 6); q.vur = el('rect', { y: P.y - P.t, height: P.t * 2 - 4, fill: 'transparent' }, svg); q.vur.style.cursor = 'pointer'; q.vur.style.touchAction = 'none';
      q.vur.addEventListener('pointerdown', function (e) { if (!elle) return; e.preventDefault(); cal(q, A.sinir((A.nokta(svg, e).x - P.x) / (q.boy * P.U), .08, .92)); }); q.vur.addEventListener('keydown', function (e) { if (elle && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); cal(q, .3); } });
      q.des = el('g', {}, svg); el('rect', { x: -28, y: -22, width: 56, height: P.t + P.k + 26, fill: 'transparent' }, q.des); q.uc = A.sekil(q.des, 'M' + (V.dik ? -15 : -19) + ' ' + P.t + 'L0 0l' + (V.dik ? 15 : 19) + ' ' + P.t + 'Z', R.tut, 4); q.ok = A.cizgi(q.des, 'M-7 ' + (P.t - 8) + 'h14', 3);
      A.tut(svg, q.des, { ad: no ? 'Alttaki telin desteği' : 'Üstteki telin desteği', al: function (x) { q.fark = x - P.x - q.boy * P.U; }, cek: function (x) { if (!elle) return; var o = L[1 - no], v = A.sinir((x - (q.fark || 0) - P.x) / P.U, .34, 1), e = Math.sqrt(q.n) / sik(o); if (Math.abs(v / e - 1) < .018 && e <= 1 && e >= .34) v = e; q.boy = v; kur(q); }, tus: function (d) { if (elle) { q.fark = 0; q.boy = A.sinir(q.boy + d * .02, .34, 1); kur(q); } } });
      q.dn = A.dugme(svg, V.dik ? 72 : 208, by, 'Yük: 1', function () { q.n = q.n % 4 + 1; kur(q); }, { b: b, w: b * 4.8 }); L.push(q);
    }
    function sik(q) { return Math.sqrt(q.n) / q.boy; }                                                  // telin sıklığı: gerginliğin kareköküyle, boyun tersiyle
    function cal(q, p) { var P = q.P; q.tel.tut(p, 0); q.tel.hedef = (V.dik ? 21 : 30) * (p < .5 ? 1 : 1); A.sonra(.12, function () { if (!q.tel.cekili) return; q.tel.birak(); ses.tel('t' + q.no, HZ * sik(q), .62, p); }); }
    function kur(q) {
      var P = q.P, X = P.x + q.boy * P.U, i; q.tel.f = GOR * sik(q); ses.incelt('t' + q.no, HZ * sik(q)); yer(q.des, X, P.y); ver(q.uc, { fill: elle ? R.tut : '#9BB5D9' }); q.ok.style.display = elle ? '' : 'none'; q.des.style.pointerEvents = elle ? '' : 'none'; q.dn.g.style.display = elle ? '' : 'none'; q.dn.yaz('Yük: ' + q.n); ver(q.vur, { x: P.x, width: Math.max(10, X - P.x - 26), tabindex: elle ? 0 : -1, role: 'button', 'aria-label': 'Tele dokun' });
      var kx = P.kas + P.r, ky = P.y + P.t + P.k + (V.dik ? 10 : 8), h = V.dik ? 16 : 18; ver(q.sus, { d: 'M' + (P.x - 14) + ' ' + P.y + 'H' + P.x + 'M' + X + ' ' + P.y + 'H' + P.kas + 'M' + kx + ' ' + (P.y + P.r) + 'V' + ky }); q.yuk.textContent = ''; for (i = 0; i < q.n; i++) A.kutu(q.yuk, kx - P.b / 2, ky + i * h, P.b, h, 4, '#7F8FB0', V.dik ? 3 : 4); ciz(q);
    }
    function ciz(q) { ver(q.yol, { d: q.tel.yol(q.P.x, q.boy * q.P.U, q.P.y) }); }
    function sifirla() { L.forEach(function (q, i) { q.boy = i ? .5 : 1; q.n = 1; kur(q); }); }
    A.telGoster = function () { L.forEach(function (q) { q.n = 2; kur(q); cal(q, .3); }); }; A.teller = L;
    return {
      boy: function () { V = A.tuval(svg, [1240, 372], [480, 370]); L.length = 0; hat(0); hat(1); sifirla(); },
      git: function (k, canli) { var e = k > 1; if (e !== elle || !canli) { elle = e; sifirla(); } if (!canli) L.forEach(function (q) { q.tel.sil(); ciz(q); }); if (k === 1 && canli) { A.sonra(.25, function () { cal(L[0], .3); }); A.sonra(1.5, function () { cal(L[1], .3); }); } },
      kare: function (dt) { L.forEach(function (q) { if (q.tel.cekili || q.tel.boy() > .02) { q.tel.kare(dt); ciz(q); } }); }, cik: function () { ses.sus(); }
    };
  });

  /* ---- 5. Aynı tel, az ve çok çekilmiş ---- */
  A.sahne('gur', function (kok) {
    var svg = resim(kok), V, L = [], elle = false, HZ = 220;
    function hat(no) {
      var P = V.dik ? { x: 44, y: [66, 222][no], U: 392, B: 40, t: 56, k: 18 } : { x: 150, y: [84, 238][no], U: 940, B: 50, t: 62, k: 22 }, q = { P: P, tel: Tel(1.9), no: no }, alt = P.y + P.t, w = V.dik ? 6 : 8;
      A.kutu(svg, P.x - 30, alt, P.U + 60, P.k, 6, '#DDB07A', V.dik ? 4 : 5); [P.x, P.x + P.U].forEach(function (x, i) { A.kutu(svg, x - (i ? 0 : 14), P.y - 9, 14, P.t + 9, 4, '#9BB5D9', V.dik ? 3 : 4); });
      A.cizgi(svg, 'M' + P.x + ' ' + P.y + 'H' + (P.x + P.U), V.dik ? 2 : 3, '#C3CEE0').setAttribute('stroke-dasharray', '1 ' + (V.dik ? 9 : 13)); q.ok = [A.cizgi(svg, '', V.dik ? 10 : 14), A.cizgi(svg, '', V.dik ? 5.5 : 8, R.kirmizi)]; q.ust = 0; q.yol = A.cizgi(svg, '', V.dik ? 4 : 6); q.vur = el('g', {}, svg); el('rect', { x: P.x + 4, y: P.y - (V.dik ? 34 : 44), width: P.U - 8, height: V.dik ? 74 : 92, fill: 'transparent' }, q.vur); q.top = el('circle', { r: V.dik ? 13 : 16, fill: R.tut, stroke: R.ink, 'stroke-width': 4 }, svg); q.top.style.pointerEvents = 'none'; q.topO = 0;
      var pr = V.dik ? 9 : 12; q.par = el('g', {}, svg); A.sekil(q.par, 'M' + -pr + ' ' + -pr * 4 + 'V' + -pr + 'a' + pr + ' ' + pr + ' 0 0 0 ' + 2 * pr + ' 0V' + -pr * 4 + 'Z', '#E9B48C', 4); A.kutu(q.par, -pr * 3.15, -pr * 6.4, pr * 4.4, pr * 3, pr * 1.1, '#E9B48C', 4); A.cizgi(q.par, 'M' + -pr * .95 + ' ' + -pr * 3.5 + 'v' + -pr * 1.1 + 'M' + -pr * 2 + ' ' + -pr * 3.5 + 'v' + -pr * 1.1, 3); el('path', { d: 'M' + -pr * .5 + ' ' + -pr * 1.2 + 'a' + pr * .5 + ' ' + pr * .6 + ' 0 0 0 ' + pr + ' 0v' + -pr * .5 + 'h' + -pr + 'Z', fill: '#F7DCC6', stroke: R.ink, 'stroke-width': 2.4 }, q.par); q.parK = 0; q.par.style.pointerEvents = 'none';
      function p(x) { return A.sinir((x - P.x) / P.U, .06, .94); } function d(y) { return A.sinir(y - P.y, -(V.dik ? 36 : 46), P.B); }
      A.tut(svg, q.vur, { ad: no ? 'Alttaki tel' : 'Üstteki tel', al: function (x, y) { if (!elle) return; ses.sus('g' + no); q.elde = true; q.tel.tut(x ? p(x) : .3, x ? 0 : q.tel.hedef || 0); }, cek: function (x, y) { if (elle) q.tel.tut(p(x), d(y)); }, tus: function (s) { if (elle) q.tel.tut(.3, A.sinir((q.tel.hedef || 0) - s * 10, -P.B, P.B)); }, koy: function () { if (elle) birak(q); q.elde = false; } });
      L.push(q); ciz(q);
    }
    function birak(q) { if (!q.tel.cekili) return; var g = Math.abs(q.tel.d) / q.P.B; q.tel.birak(); q.tel.hedef = 0; if (g > .04) ses.tel('g' + q.no, HZ, g, q.tel.p); }
    function ger() { L.forEach(function (q) { q.tel.sil(); q.tel.tut(.3, q.P.B * (q.no ? 1 : .28)); q.tel.d = q.tel.hedef; q.parK = 1; ciz(q); }); }
    function ciz(q) {
      var P = q.P, T = q.tel, x = P.x + T.p * P.U, y = P.y + T.d, el2 = T.cekili; ver(q.yol, { d: T.yol(P.x, P.U, P.y) }); var z = T.zarf(), xx = x + (V.dik ? 23 : 30), a = el2 ? Math.min(0, T.d) : -z * q.ust, b = el2 ? Math.max(0, T.d) : z, dd = z > 2.5 ? 'M' + xx.toFixed(1) + ' ' + (P.y + a).toFixed(1) + 'V' + (P.y + b).toFixed(1) : ''; q.ok.forEach(function (c) { ver(c, { d: dd }); });
      ver(q.top, { cx: x.toFixed(1), cy: y.toFixed(1), opacity: q.topO.toFixed(2) }); q.top.style.display = q.topO > .01 ? '' : 'none'; yer(q.par, x, (el2 && !elle ? y : P.y - (1 - q.parK) * 20) - (V.dik ? 3 : 4)); ver(q.par, { opacity: q.parK.toFixed(2) }); q.par.style.display = q.parK > .01 ? '' : 'none';
    }
    A.teller2 = L;
    return {
      boy: function () { V = A.tuval(svg, [1240, 330], [480, 310]); L.length = 0; hat(0); hat(1); },
      git: function (k, canli) { elle = k > 1; if (k === 0) ger(); else if (!canli) L.forEach(function (q) { q.tel.sil(); q.parK = 0; ciz(q); }); else if (k === 1) L.forEach(function (q) { A.sonra(q.no ? 1.5 : .2, function () { if (q.tel.cekili && !q.elde) birak(q); }); }); else if (k === 2) L.forEach(function (q) { if (q.tel.cekili && !q.elde) birak(q); }); },
      kare: function (dt) { L.forEach(function (q) { var T = q.tel, b = T.boy(), h = elle && (q.elde || (b < 5 && !T.cekili)) ? 1 : 0, f = !elle && T.cekili ? 1 : 0; if (!T.cekili && b < .02 && Math.abs(q.topO - h) < .01 && Math.abs(q.parK - f) < .01) return; q.topO += (h - q.topO) * (1 - Math.exp(-dt * 9)); q.parK += (f - q.parK) * (1 - Math.exp(-dt * 22)); q.ust = T.cekili ? 0 : 1 - (1 - q.ust) * Math.exp(-dt * 9); T.kare(dt); ciz(q); }); }, cik: function () { ses.sus(); }
    };
  });

  /* ---- 6. Davuldan kulağa hava ---- */
  A.sahne('hava', function (kok) {
    var svg = resim(kok), Q, D, L, H, tane, vardi, ilk;
    function bas() { H = Hava(Q.x1 - Q.x0, (Q.x1 - Q.x0) / Q.sure); vardi = false; tane(H); }
    function vur() { bas(); D.vur(); }
    A.havaOlc = function () { return { sari: H.bak((Q.x1 - Q.x0) / 2) / (Q.x1 - Q.x0), son: H.bak(Q.x1 - Q.x0), t: D.t }; };
    return {
      boy: function () {
        var V = A.tuval(svg, [1240, 330], [480, 290]); Q = V.dik ? { s: 1, y: 262, d: 128, x0: 164, x1: 404, k: 436, ust: 92, alt: 250, ar: 14, r: 2.9, sure: 1.3, A: 7 } : { s: 1.8, y: 308, d: 236, x0: 300, x1: 1070, k: 1130, ust: 20, alt: 290, ar: 21, r: 4.6, sure: 1.7, A: 14 };
        zemin(svg, 0, V.w, Q.y, V.dik ? 16 : 20); tane = taneler(svg, Q.x0, Q.x1, Q.ust, Q.alt, Q.ar, Q.r, Q.y + DY * Q.s); D = Davul(svg, Q.d, Q.y, Q.s, { A: Q.A / Q.s, f: 2, son: .65 }); L = Dinleyen(svg, Q.k, Q.y, Q.s); bas();
      },
      git: function (k, canli) { if (k < 2 || !canli) { D.sil(); L.sil(); bas(); } if (k === 1 || (k && !canli)) { ilk = canli; vur(); } },
      kare: function (dt) { if (!A.k) return; D.kare(dt); if (D.t > 0 && D.t < 8) { var t0 = D.t - dt - H.t; H.kare(dt, function (t) { return D.deri(t + t0) * Q.s * 1.9; }); tane(H); } if (!vardi && D.t > Q.sure * .9 && H.son() > Q.A * 2.4) { vardi = true; L.duyur(); if (ilk) { ses.vur(.6); ilk = false; } } L.kare(dt);                                 // ses de o çocuk duyunca çıkar
        if (D.t > 5.2 && D.t < 9) vur(); }
    };
  });

  /* ---- 7. Dünya’da ve Ay’da aynı davul ---- */
  A.sahne('ay', function (kok) {
    var svg = resim(kok), V, P = [], ilk, YIL = [[430, 30], [520, 74], [640, 26], [748, 92], [842, 40], [960, 84], [300, 52], [90, 30], [1040, 28]];
    function bas() { P.forEach(function (q) { q.D.sil(); q.L.sil(); q.vardi = false; if (!q.n) { q.H = Hava(q.x1 - q.x0, (q.x1 - q.x0) / 1.5); q.tane(q.H); } }); }
    function vur() { bas(); P.forEach(function (q) { q.D.vur(); }); }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 404], [480, 404]); P = []; var h = 194; [0, 1].forEach(function (n) {
          var y0 = n * (h + 16), s = V.dik ? .92 : 1.22, q = { n: n, y: y0 + h - 22, d: V.dik ? 118 : 330, k: V.dik ? 430 : 1010 }, kap = el('g', {}, svg); q.x0 = q.d + 33 * s; q.x1 = q.k - 22 * s; el('rect', { x: 0, y: y0, width: V.w, height: h, rx: 14 }, el('clipPath', { id: 'dny' + n }, svg)); kap = el('g', { 'clip-path': 'url(#dny' + n + ')' }, kap); el('rect', { x: 0, y: y0, width: V.w, height: h, fill: n ? '#1B2544' : '#fff' }, kap);
          if (n) YIL.forEach(function (t) { if (t[0] < V.w) el('circle', { cx: t[0], cy: y0 + t[1], r: 2.6, fill: '#fff', opacity: .7 }, kap); });
          zemin(kap, 0, V.w, q.y, 40, n ? '#C9CBD3' : null); if (n) [[.08, 34], [.36, 46], [.62, 30], [.93, 40]].forEach(function (c) { el('ellipse', { cx: c[0] * V.w, cy: q.y + 13, rx: c[1], ry: 5, fill: '#A9ACB8' }, kap); });
          if (!n) q.tane = taneler(kap, q.x0, q.x1, y0 + (V.dik ? 48 : 14), q.y - 12, V.dik ? 13.5 : 18, V.dik ? 2.6 : 3.7, q.y + DY * s); q.D = Davul(kap, q.d, q.y, s, { A: V.dik ? 5 : 8, f: 1.8, son: n ? 1.1 : .7, kisi: n ? TULUM : null, koyu: n }); q.L = Dinleyen(kap, q.k, q.y, s, n ? { koyu: 1, kisi: TULUM } : null); q.s = s;
          A.yazi(kap, V.w - 18, y0 + (V.dik ? 28 : 38), n ? 'Ay' : 'Dünya', { yer: 'end', b: V.dik ? 22 : 30, k: 700, renk: n ? '#fff' : R.ink }); P.push(q);
        }); bas();
      },
      git: function (k, canli) { if (k < 2 || !canli) bas(); if (k === 1 || (k && !canli)) { ilk = canli; vur(); } },
      kare: function (dt) { if (!A.k) return; P.forEach(function (q) { q.D.kare(dt); q.L.kare(dt); }); var q = P[0], D = q.D; if (D.t > 0 && D.t < 8) { var t0 = D.t - dt - q.H.t; q.H.kare(dt, function (t) { return D.deri(t + t0) * q.s * 1.5; }); q.tane(q.H); } if (!q.vardi && D.t > 1.35) { q.vardi = true; q.L.duyur(); if (ilk) { ses.vur(.6); ilk = false; } } if (D.t > 5 && D.t < 9) vur(); }
    };
  });

  /* ---- 8 ve 10. Kendi dalganı yap: ipin ucunu elle ya da düğmeyle salla ---- */
  var UC = ['bağlı', 'serbest', 'yok'], KAL = ['ince', 'orta', 'kalın'];
  function sikligi(D) { return .5 + D.sik * .2; } function buyu(D) { return .08 + D.buy * .045; } function gergin(D) { return .5 + D.ger * .1; }
  A.deneme({ ses: true,
    ad: 'Ucundan sallanan uzun ip', bas: 'Salla', dur: 'Durdur',
    sorular: ['Kendi dalganı yap. Kurcala, bak ne oluyor.', 'Dalga öbür uca daha çabuk varsın. Ne yaparsın?', 'İpte tam üç tepe olsun. Kaç yol bulursun?', 'İp sallanırken boncuk hiç oynamasın. Olur mu?', 'Arkadaşına ip kur: Dalga nasıl döner?'],
    kur: { sik: 4, buy: 7, ger: 5, kal: [1, 1, 1, 1], uc: 0, sur: 0, boncuk: .5, don: 0, ses: 1 },                            // ses: 0 ise bu ip hep sessizdir (görev ekranı)
    kod: [['sik', 0, 10, .2], ['buy', 0, 10, .2], ['ger', 0, 10, .2], ['kal', 0, 2, 1, 4], ['uc', 0, 2, 1], ['sur', 0, 1, 1], ['boncuk', .05, 1, .01]],
    ayar: [{ ad: 'Dalga', k: 'sur', sec: ['tek', 'sürekli'] }, { ad: 'Öbür uç', k: 'uc', sec: UC }, { ad: 'Dondur', k: 'don' }],
    kipirda: function (T) { return function (k) { T.sahne.durt(k * k * .26); }; },
    sahne: function (T) {
      var D = T.D, S = T.sahne = {}, G, svg, kat = {}, ip = S.ip = Ip({}), es = null, esO = 0, esT = 0, vurus = [], esV = [], faz = 0, gen = 0, el1 = { y: 0, v: 0, hedef: 0, tutulu: false }, don = { yon: 0, y: 0, t: 0, dur: 0 }, durt = 0, art = 0, once = 0, surdur = false, bekle = 0, uyan = true, kaydirak = [], gev = 1, guc = 0, duyNe = '', duyT = 0, kap = T.svg.closest('.alan'), birak = $('.birak', kap), asil = birak.onclick, basis = -999;
      function kur(I, d) { I.ger = gergin(d); I.uc = d.uc; I.parca(d.kal.map(function (k) { return AGIR[k]; })); }
      function ayri(a, b) { return ['sik', 'buy', 'ger', 'uc'].some(function (k) { return a[k] !== b[k]; }) || a.kal.join() !== b.kal.join(); }
      /* sürekli sallayan elin büyüklüğü: ip ekrandan taşacaksa el kendiliğinden küçülür, ama büyüklük sürgüsü yine her yerde işe yarar */
      function hazirla() { kur(ip, D); var a = buyu(D), en = a * ip.kazanc(sikligi(D)); guc = a / Math.pow(1 + Math.pow(en / (.38 + .045 * D.buy), 4), .25); uyan = true; kap.classList.toggle('tekli', !D.sur); }
      function sil() { ip.sil(); vurus = []; gen = 0; es = null; esO = 0; uyan = true; }
      S.degis = function (k) { if (!k) sil(); surdur = !!k && T.gidiyor && D.sur === 1 && k !== 'sur'; if (k !== 'don') D.don = 0; hazirla(); if (kat.direk) uclar(); };
      /* tek dalgada her basış bir dalga yollar: el işini bitirmeden basılırsa sıradaki dalga bekler, istemeden çift dokunuş sayılmaz */
      birak.onclick = function (e) { var s = e.timeStamp; if (D.sur) return asil(); if (s - basis < 220 || sirada() > 2.5) return; basis = s; T.hazir(); T.basla(); };
      function sirada() { return vurus.reduce(function (t, q) { return Math.max(t, q.s - q.t); }, 0); }                 // elin yola çıkmamış işi, saniye
      /* ses: elin sallayışının hızlandırılmış hâli. Sık sallayış ince, büyük sallayış gür duyulur. Gerginlik ile kalınlık dalgayı değiştirir, eli değiştirmez: ses aynı kalır */
      function gurluk(b) { return .06 * Math.pow(9, b / 10); }
      /* aynı ses uzayınca kısılır ki konuşulsun; elin sıklığı ya da büyüklüğü değişince yine gür duyulur */
      function sesle(dt) { var ne = D.sik + ' ' + D.buy; if (ne !== duyNe) { duyNe = ne; duyT = 0; } if (D.ses && D.sur && S.acik && !D.don) { duyT += dt; ses.surekli('ip', 330 * sikligi(D), gurluk(D.buy) * (1 - .65 * A.sinir((duyT - 3) / 2, 0, 1))); } else { ses.sus('ip'); duyT = 0; } }
      /* ipin ucu elle sallanınca: el her yön değiştirdiğinde bir nota. Ne kadar sık döndüyse o kadar ince, ne kadar yol aldıysa o kadar gür */
      function elSesi() {
        var yon = el1.v > .12 ? 1 : el1.v < -.12 ? -1 : 0; don.t += ADIM; if (!yon) { don.dur += ADIM; if (don.dur > .5) don.yon = 0; return; } don.dur = 0; if (yon === don.yon) return;
        var yol = Math.abs(el1.y - don.y); if (don.yon && el1.tutulu && D.ses && yol > .05) ses.nota(330 * A.sinir(.5 / don.t, .5, 2.5), .7 * gurluk(A.sinir((yol / 2 - .08) / .045, 0, 10))); don.yon = yon; don.y = el1.y; don.t = 0;
      }
      S.durt = function (v) { durt = v; uyan = true; };
      function oyna() { D.don = 0; T.ayarYaz(); hazirla(); S.ciz(); }                     // sürgü ve parçalar: sallanan ip durmadan değişir

      /* ---- çizim ---- */
      S.boy = function (g, s) {
        G = g; svg = s; kaydirak = []; el1.tutulu = false; el1.hedef = 0; var cok = G.ince ? 1 : 0; G.sat = Math.max(46, G.r * 2 + 12); G.pil = Math.max(34, G.yazi * 1.7); G.serit = G.pil + G.sat + (cok ? 10 : 22); var alan = G.h - G.serit; G.H = Math.min(alan / 2 - 4, G.en * .14); G.y = alan - G.H - 3; G.yy = alan; G.s = G.H / 62; G.x = 58 * G.s + (cok ? 10 : 30); G.L = (G.en - G.x) / 1.075; G.kal2 = cok ? [3, 6.5, 13] : [5, 10, 20]; G.dis = cok ? 4 : 7;
        zemin(svg, -9, G.en + 9, G.yy, G.serit + 9); kat.orta = A.cizgi(svg, '', cok ? 2 : 3, '#C3CEE0'); ver(kat.orta, { 'stroke-dasharray': '1 ' + (cok ? 9 : 13) });
        kat.es = el('path', { fill: 'none', stroke: '#B4BFD2', 'stroke-width': cok ? 6 : 10, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg); kat.esAd = el('g', {}, svg); A.cizgi(kat.esAd, 'M' + (G.x + 24) + ' ' + G.yazi * .75 + 'h' + G.yazi * 1.8, cok ? 6 : 10, '#B4BFD2'); A.yazi(kat.esAd, G.x + 34 + G.yazi * 1.9, G.yazi * 1.1, 'önceki', { b: G.yazi, yer: 'start', renk: '#5B6884' });
        kat.direk = el('g', {}, svg); kat.dis = D.kal.map(function () { return A.cizgi(svg, '', 5); }); kat.ic = D.kal.map(function () { return A.cizgi(svg, '', 5, IP); }); kat.halka = el('g', {}, svg);
        kat.kisi = sallayan(svg, G.x, G.y, G.s); if (T.kilitli('sik')) kat.tut = null; else kat.tut = T.tutamak(svg, { yon: 'dikey', ad: 'İpin ucu: tutup salla', canli: true, al: function (x, y) { el1.tutulu = true; el1.fark = y ? y - elY() : 0; D.don = 0; T.ayarYaz(); uyan = true; }, cek: function (x, y) { el1.hedef = A.sinir((G.y - y + el1.fark) / G.H, -.62, .62); uyan = true; }, tus: function (d) { el1.hedef = A.sinir(el1.hedef + d * .2, -.6, .6); uyan = true; }, koy: function () { el1.tutulu = false; el1.hedef = 0; } });
        kat.bon = el('g', { 'class': 'boncuk' }, svg); var r = G.r * .86; el('circle', { r: Math.max(26, r + 8), fill: 'transparent' }, kat.bon); el('circle', { r: r, fill: R.sari, stroke: R.ink, 'stroke-width': cok ? 3 : 5 }, kat.bon); A.cizgi(kat.bon, 'M-7 0H7M-4-4-8 0-4 4M4-4 8 0 4 4', 2.8).setAttribute('transform', 'scale(' + r / 16 + ')'); T.tut(kat.bon, { ad: 'Boncuk', canli: true, esik: 0, al: function (x) { S.bf = x ? x - G.x - D.boncuk * G.L : 0; }, cek: function (x) { T.koy('boncuk', (x - S.bf - G.x) / G.L); S.ciz(); }, tus: function (d) { T.koy('boncuk', D.boncuk + d * .02); S.ciz(); } });
        kat.pil = D.kal.map(function (_, i) { return A.dugme(svg, G.x + (i + .5) * G.L / 4, G.yy + G.pil / 2 + (cok ? 5 : 11), KAL[D.kal[i]], function () { T.koy('kal', (D.kal[i] + 1) % 3, i); oyna(); }, { b: G.yazi, w: Math.min(G.L / 4 - 12, G.yazi * 5.4), renk: '#8C9BB5' }); });
        A.yazi(svg, Math.max(16, G.en * .024), G.yy + G.pil / 2 + (cok ? 5 : 11) + G.yazi * .35, 'kalınlık', { b: G.yazi, yer: 'start', k: 600 }); surgu(0, 'sik', 'sıklık', R.mavi); surgu(1, 'buy', 'büyüklük', R.kirmizi); surgu(2, 'ger', 'gerginlik', '#7259B8'); uclar();
      };
      /* sürgü: her yerinden tutulur; kilitliyse yalnız yerini gösteren çizgi kalır */
      function surgu(i, k, ad, renk) {
        var ke = Math.max(16, G.en * .024), w = (G.en - 2 * ke) / 3, x0 = ke + i * w + G.yazi * 4.75 + G.r, x1 = ke + (i + 1) * w - G.r - (i < 2 ? G.r * 1.4 : 4), y = G.h - G.sat / 2 - 1, kilit = T.kilitli(k), q = { k: k }; A.yazi(svg, ke + i * w, y + G.yazi * .35, ad, { b: G.yazi, yer: 'start', k: 600 });
        A.cizgi(svg, 'M' + x0 + ' ' + y + 'H' + x1, G.ince ? 6 : 9, '#fff'); q.dolu = A.cizgi(svg, '', G.ince ? 6 : 9, renk); if (kilit) q.son = A.cizgi(svg, '', G.ince ? 4 : 6); else {
          var g = q.g = el('g', { 'class': 'tutamak' }, svg); el('rect', { x: x0 - G.r, y: y - 24, width: x1 - x0 + 2 * G.r, height: 48, fill: 'transparent' }, g); q.top = el('circle', { r: G.r * .82, cy: y, stroke: R.ink, 'stroke-width': G.ince ? 2.5 : 4 }, g); function koy(x) { if (T.koy(k, (x - x0) / (x1 - x0) * 10)) oyna(); } T.tut(g, { ad: ad, canli: true, esik: 0, cek: koy, tus: function (d) { if (T.koy(k, D[k] + d * .4)) oyna(); } });
        }
        q.ciz = function () { var x = x0 + D[k] / 10 * (x1 - x0); ver(q.dolu, { d: 'M' + x0 + ' ' + y + 'H' + x.toFixed(1) }); if (q.top) ver(q.top, { cx: x.toFixed(1) }); else ver(q.son, { d: 'M' + x.toFixed(1) + ' ' + (y - 9) + 'v18' }); }; kaydirak.push(q);
      }
      function uclar() {                                                                                 // öbür uç: direğe bağlı, direkte kayan halka ya da uç yok
        var x = G.x + G.L, w = G.ince ? 7 : 11; kat.direk.textContent = ''; kat.halka.textContent = ''; ver(kat.orta, { d: 'M' + G.x + ' ' + G.y + 'H' + (D.uc === 2 ? G.en + 9 : x) }); if (D.uc < 2) { A.cizgi(kat.direk, 'M' + x + ' ' + (G.y - G.H * .97) + 'V' + G.yy, w + (G.ince ? 5 : 8)); A.cizgi(kat.direk, 'M' + x + ' ' + (G.y - G.H * .97) + 'V' + G.yy, w, D.uc ? '#fff' : '#9BB5D9'); }
        if (D.uc === 0) A.kutu(kat.halka, -w * 1.15, -w * 1.5, w * 2.3, w * 3, w * .5, IP, G.ince ? 3 : 5); if (D.uc === 1) { el('ellipse', { rx: w * 1.75, ry: w * .95, fill: 'none', stroke: R.ink, 'stroke-width': G.ince ? 7.5 : 12 }, kat.halka); el('ellipse', { rx: w * 1.75, ry: w * .95, fill: 'none', stroke: '#fff', 'stroke-width': G.ince ? 3 : 5 }, kat.halka); }
      }
      function elY() { return G.y - sig(ip.u[0]) * G.H; }
      S.ciz = function () {
        var i, a, b, son = D.uc === 2 ? N + EK : N; for (i = 0; i < 4; i++) { a = i * N / 4; b = i < 3 ? a + N / 4 : son; var d = ip.yol(a, b, G.x, G.L, G.y, G.H), k = G.kal2[D.kal[i]]; ver(kat.dis[i], { d: d, 'stroke-width': k + G.dis }); ver(kat.ic[i], { d: d, 'stroke-width': k }); }
        ver(kat.es, { d: es && esO > .01 ? es.yol(0, es.uc === 2 ? N + EK : N, G.x, G.L, G.y, G.H) : '', opacity: esO.toFixed(2) }); ver(kat.esAd, { opacity: esO.toFixed(2) }); kat.esAd.style.display = esO > .01 ? '' : 'none';
        yer(kat.halka, G.x + G.L, G.y - ip.bak(1) * G.H); yer(kat.bon, G.x + D.boncuk * G.L, G.y - ip.bak(D.boncuk) * G.H); if (kat.tut) kat.tut.yer(G.x, elY()); kat.kisi(G.y - elY()); kaydirak.forEach(function (q) { q.ciz(); }); kat.pil.forEach(function (p, j) { p.yaz(KAL[D.kal[j]]); });
      };

      /* ---- zaman ---- */
      S.hazir = function () { gen = gen || 0; S.acik = false; uyan = true; if (surdur) { var d = D.don; surdur = false; T.basla(); D.don = d; T.ayarYaz(); } sesle(0); };          // sallanan ipte ayar değişti ya da Dondur'a basıldı: el kaldığı yerden sürer
      S.basla = function () {
        D.don = 0; T.ayarYaz(); uyan = true; if (D.sur) { S.acik = true; if (gen < .004) faz = 0; esT = Math.min(esT, .01); return; }
        /* önceki ayarla yenisi birlikte yola çıkar. Tepeleri elden aynı anda ayrılır: Eş ipte sık ve seyrek dalga yan yana gider, öne geçen gerçekten çabuk gidendir */
        var o = T.son, eski = o && !o.sur && ayri(o, D), s = .6 / sikligi(D), so = eski ? .6 / sikligi(o) : s, m = Math.max(s, so), w = sirada();
        if (eski) { es = Ip({}); kur(es, o); es.u.set(ip.u); es.v.set(ip.v); esV = vurus.map(function (q) { return ekle(q, { ses: null }); }).concat([{ t: -w - (m - so) / 2, s: so, A: buyu(o) }]); esO = 1; esT = 7; } else esT = Math.min(esT, .01);
        vurus.push({ t: -w - (m - s) / 2, s: s, A: buyu(D), ses: [330 * sikligi(D), gurluk(D.buy)] }); bekle = Math.max(.8, m); birak.textContent = 'Salla';
      };
      function sok(L) { var y = 0; for (var i = L.length; i--;) { y += tepecik(L[i]); if (L[i].ses && L[i].t >= 0) { if (D.ses) ses.nota(L[i].ses[0], L[i].ses[1]); L[i].ses = null; } L[i].t += ADIM; if (L[i].t > L[i].s) L.splice(i, 1); } return y; }
      function adim() {
        var h = ADIM, hedef = S.acik ? guc : 0, w = 24, tek = D.sur ? 0 : 1; gev += ((el1.tutulu ? 0 : 1) - gev) * h * 12; gen += (hedef - gen) * h * 6; if (gen > 1e-4) faz += 2 * PI * sikligi(D) * h; else faz = 0;
        el1.v += (w * w * (el1.hedef + durt - el1.y) - 2 * w * el1.v) * h; el1.y += el1.v * h; elSesi(); var y = gen * Math.sin(faz) + el1.y; ip.al = D.sur && !T.gidiyor ? .8 : tek || el1.tutulu ? .1 : .03; ip.el = tek ? 1.3 : 2; ip.adim(y + sok(vurus), gev); if (es) { es.al = .1; es.el = 1.3; es.adim(el1.y + sok(esV), gev); }
      }
      S.kare = function (dt) {
        var simdi = Date.now(); if (once && simdi - once > 1500) { sil(); D.don = 0; T.ayarYaz(); } once = simdi; sesle(dt); if (D.don) return;
        if (T.gidiyor && !D.sur) { bekle -= dt; if (bekle <= 0) T.hazir(); }
        if (!uyan) return; art += dt; while (art > ADIM) { art -= ADIM; adim(); }
        if (es) { esT -= dt; if (esT <= 0) { esO -= dt * 1.4; if (esO <= 0) { es = null; esO = 0; } } }
        S.ciz(); if (!T.gidiyor && !vurus.length && !el1.tutulu && !es && Math.abs(el1.y) + Math.abs(durt) + gen < 5e-4 && ip.sakin() < .0015) uyan = false;
      };
      hazirla(); return S;
    }
  }, { gorev: { soru: 'Hızlı sallamadan ipe dört tepe nasıl sığar?', kur: { sik: 4, buy: 7, ger: 5, uc: 2, sur: 1, boncuk: .5, ses: 0 }, kilit: ['sik'] } });

  /* ---- 9. Yarasa: ses duvara çarpar, geri döner. Yarasa yaklaştıkça dönüş çabuklaşır. Duvarın önünde biraz asılı kalır, yüzünü dönüp geri uçar, baştan yaklaşır; geri uçarken ses yollamaz ---- */
  A.sahne('yarasa', function (kok) {
    var svg = resim(kok), Q, t = 0, tk = 0, y, g, git = [], don = [], par, dal = null, bek = .2, duy = 0, isik = 0, ilk, yon = 1, yollar = true;
    function yarasa() {
      var k = Math.sin(tk * 11) * 24 + 4, kanat = function (s) { return '<g transform="scale(' + s + ' 1) translate(9 2) rotate(' + (-k).toFixed(1) + ')"><path d="M0-9Q26-44 74-34Q66-18 72 2Q54-6 44 8Q28-2 2 13Z" fill="#9B86D6" stroke="#0E1530" stroke-width="4"/><path d="M8-5Q32-24 70-32M10 0Q28-8 44 6" fill="none" stroke="#7259B8" stroke-width="3"/></g>'; }, e = 1 + .22 * duy;
      g.innerHTML = '<g stroke-linejoin="round" stroke-linecap="round" transform="scale(' + Q.s + ')">' + kanat(-1) + kanat(1) + '<g transform="translate(0 -20) scale(1 ' + e.toFixed(3) + ')"><path d="M-15-4L-15-34Q-3-26 0-9Z" fill="#9B86D6" stroke="#0E1530" stroke-width="4"/><path d="M17-4L21-34Q7-28 3-9Z" fill="#9B86D6" stroke="#0E1530" stroke-width="4"/></g><path d="M-15 0Q-17 28 0 32Q17 28 15 0Z" fill="#7259B8" stroke="#0E1530" stroke-width="4"/><circle cy="-12" r="19" fill="#7259B8" stroke="#0E1530" stroke-width="4"/>' + [-5.5, 5.5].map(function (q) { return '<circle cx="' + (6.5 * yon + q).toFixed(1) + '" cy="-15" r="4.600" fill="#fff"/><circle cx="' + (8 * yon + q).toFixed(1) + '" cy="-15" r="2.200" fill="#0E1530"/>'; }).join('') + (dal && dal.r < 70 ? '<ellipse cx="' + (8 * yon).toFixed(1) + '" cy="-3" rx="4" ry="4.500" fill="#fff"/>' : '<path d="M' + (8 * yon - 5).toFixed(1) + '-4q5 4 10 0" fill="none" stroke="#fff" stroke-width="2.600"/>') + '</g>';
    }
    function yay(cx, cy, r, s) { if (r < 4) return ''; var a = .62, x = (cx + s * r * Math.cos(a)).toFixed(1); return 'M' + x + ' ' + (cy - r * Math.sin(a)).toFixed(1) + 'A' + r.toFixed(1) + ' ' + r.toFixed(1) + ' 0 0 ' + (s > 0 ? 1 : 0) + ' ' + x + ' ' + (cy + r * Math.sin(a)).toFixed(1); }
    function konum() { var q = t % 13.2, Y = A.yumusak, k = q < 9 ? Y(q / 7.4) : 1 - Y((q - 9) / 3.4); yon = q < 11 ? 1 - 2 * Y((q - 8.6) / .6) : 2 * Y((q - 12.3) / .6) - 1; yollar = q < 8.1; y = { x: Q.a + (Q.b - Q.a) * k, y: Q.y + Math.sin(t * 1.7) * Q.s * 7 }; }
    function ciz() {
      konum(); yer(g, y.x, y.y); yarasa(); [0, 1, 2].forEach(function (i) { var r = dal ? dal.r - i * Q.ar : 0, o = dal ? A.sinir(1.15 - r / (Q.w * 1.9), .25, 1) * dal.o : 0; ver(git[i], { d: dal ? yay(dal.x, dal.y, r, 1) : '', opacity: o.toFixed(2) }); ver(don[i], { d: dal && r > Q.w - dal.x ? yay(2 * Q.w - dal.x, dal.y, r, -1) : '', opacity: o.toFixed(2) }); }); ver(par, { opacity: (isik * .9).toFixed(2) });
    }
    return {
      boy: function () {
        var V = A.tuval(svg, [1240, 400], [480, 370]); Q = V.dik ? { w: 408, a: 92, b: 240, y: 185, s: .82, ar: 11, c: 250 } : { w: 1060, a: 190, b: 700, y: 200, s: 1.35, ar: 18, c: 640 }; el('rect', { width: V.w, height: V.h, rx: 14 }, el('clipPath', { id: 'mgr' }, svg)); el('rect', { width: Q.w + 6, height: V.h }, el('clipPath', { id: 'mgr2' }, svg)); var ic = el('g', { 'clip-path': 'url(#mgr)' }, svg); el('rect', { width: V.w, height: V.h, fill: '#1B2544' }, ic);
        var d = 'M' + (V.w + 10) + ' -10H' + (Q.w + 26), i, n = 9, L = []; for (i = 0; i <= n; i++) L.push((Q.w + [16, 2, 9, 0, 7, 0, 10, 1, 12, 20][i]) + ' ' + (V.h * i / n).toFixed(0)); d += 'L' + L.join('L') + 'V' + (V.h + 10) + 'H' + (V.w + 10) + 'Z'; el('path', { d: d, fill: '#46567F', stroke: '#6F80AB', 'stroke-width': 6, 'stroke-linejoin': 'round' }, ic); A.cizgi(ic, 'M' + (Q.w + 34) + ' ' + V.h * .2 + 'l16 26-8 22M' + (Q.w + 30) + ' ' + V.h * .66 + 'l18 18-6 30', 5, '#35436B');
        par = A.cizgi(ic, 'M' + L.slice(2, 8).join('L'), 9, '#fff'); var k2 = el('g', { 'clip-path': 'url(#mgr2)' }, ic); git = [0, 1, 2].map(function () { return A.cizgi(k2, '', V.dik ? 4 : 6, '#fff'); }); don = [0, 1, 2].map(function () { return A.cizgi(k2, '', V.dik ? 4 : 6, '#7FB2F5'); }); g = el('g', {}, ic); ciz();
      },
      git: function (k, canli) { if (k < 2 || !canli) { t = 0; dal = null; bek = .15; duy = isik = 0; ilk = k === 1 && canli; } ciz(); },
      kare: function (dt) {
        if (!A.az || A.k) tk += dt; if (A.k) t += dt; konum(); duy *= Math.exp(-dt * 3); isik *= Math.exp(-dt * 4);
        if (A.k) { if (!dal) { bek -= dt; if (bek <= 0 && yollar) { dal = { x: y.x + 14 * Q.s, y: y.y - 8 * Q.s, r: 0, o: 1 }; if (ilk) ses.cik(.3); } } else { var r0 = dal.r, D2 = Q.w - dal.x; dal.r += Q.c * dt; if (r0 < D2 && dal.r >= D2) isik = 1; if (!dal.dondu && dal.r >= 2 * Q.w - dal.x - y.x) { dal.dondu = true; duy = 1; if (ilk) { ses.cik(.12); ilk = false; } } if (dal.dondu) { dal.o -= dt * 3; if (dal.o <= 0) { dal = null; bek = .75; } } } } ciz();
      }
    };
  });

  $('#phet').onclick = function () { A.ac({ baslik: 'PhET: İpte dalga', phet: 'https://phet.colorado.edu/sims/html/wave-on-a-string/latest/wave-on-a-string_tr.html' }); };
  A.basla({ dosya: '__AD__', yol: ['Giriş', 'Kavramlar', 'Deney', 'Tartışma'] });
})();

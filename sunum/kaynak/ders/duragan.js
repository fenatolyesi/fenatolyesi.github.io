/* Durgun elektrik: slaytların sahneleri. Yerleri ve sözleri ders/duragan.html içinde.
   Renkler: kırmızı artı yük, mavi eksi yük (üstlerinde işaretleri de var), sarı itme ve çekme kuvveti, yeşil atış, açık mor balon, petrol yeşili yün. */
(function () {
  'use strict';
  var A = window.Sunum, R = A.renk, el = A.el, ver = A.ver, $ = A.$, PI = Math.PI, yum = A.yumusak, sinir = A.sinir;
  var BAL = '#D2C5F2', DUV = '#F5EAD7', DUV2 = '#DFCDAB', YUN = '#2A9D8F', SAC = '#4A2C22', TEN = '#E9B48C', ATIS = '#3FA66B', GOK = '#CFE8F7', SU = '#8ACBEE';
  var SAHNE = {}, resim = function (kok) { return $('.resim svg', kok); };
  function sahne(ad, kur) { A.sahne(ad, function (kok) { return SAHNE[ad] = kur(kok); }); }
  A.sar = function (ad, sn) { for (var t = 0; t < sn; t += 1 / 60) (SAHNE[ad] || A.sonAlan).kare(1 / 60); };          // sahneyi elle ilerletir: öğretmen resimleri ve sınama için
  A.olc = function (ad) { return SAHNE[ad].olc(); };                                                                   // sınama ölçüleri
  function ara(a, b, k) { return a + (b - a) * k; }
  function gecis(t, a, b) { return yum((t - a) / (b - a)); }                                                            // t, a ile b arasındayken 0'dan 1'e
  function koy(g, x, y, a, s) { ver(g, { transform: 'translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ')' + (a ? ' rotate(' + a.toFixed(2) + ')' : '') + (s === undefined || s === 1 ? '' : ' scale(' + Math.max(0, s).toFixed(4) + ')') }); }
  /* resmin boyu ekrandaki yere uyar: [en, en az boy, en çok boy] */
  function tuval(svg, yatay, dik) { var q = A.dik() ? dik : yatay, k = svg.parentNode, h = Math.round(sinir(q[0] * k.clientHeight / (k.clientWidth || 1), q[1], q[2])); return A.tuval(svg, [q[0], h], [q[0], h]); }
  function rasgele(s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }

  /* ---- yük: üstünde artısı ya da eksisi olan küçük daire ---- */
  function isaret(ust, art, r) {
    var g = el('g', {}, ust), k = r * .5; el('circle', { r: r, fill: art ? R.kirmizi : R.mavi, stroke: R.ink, 'stroke-width': Math.max(1.4, r * .15) }, g);
    A.cizgi(g, 'M' + -k + ' 0H' + k + (art ? 'M0 ' + -k + 'V' + k : ''), Math.max(1.8, r * .27), '#fff'); return g;
  }
  /* yeri bir işlevden gelen yük: sahibi değişince yeni yerine kayarak gider, sonra sahibiyle birlikte oynar */
  function Yuk(ust, art, r, ev) {
    var Y = { art: art, ev: ev, g: isaret(ust, art, r), x: 0, y: 0, u: 0, v: 0, t: 1, sn: 1 };
    Y.git = function (yeni, sn) { var p = yeni(); Y.ev = yeni; Y.u = Y.x - p[0]; Y.v = Y.y - p[1]; Y.t = 0; Y.sn = sn || .7; };
    Y.kare = function (dt) { if (Y.t < 1) Y.t = Math.min(1, Y.t + dt / Y.sn); var p = Y.ev(), k = 1 - yum(Y.t); Y.x = p[0] + Y.u * k; Y.y = p[1] + Y.v * k; koy(Y.g, Y.x, Y.y); };
    Y.kare(0); return Y;
  }

  /* ---- balon: düğümü aşağıda. yer(x, y, açı, ez): ez, sağdaki duvara yaslanınca yassılma ---- */
  function balon(ust, r) {
    var g = el('g', {}, ust), w = Math.max(2, r * .09), d = 'M0 ' + r * 1.03 + 'C' + -r * .34 + ' ' + r + ' ' + -r + ' ' + r * .6 + ' ' + -r + ' 0A' + r + ' ' + r + ' 0 0 1 ' + r + ' 0C' + r + ' ' + r * .6 + ' ' + r * .34 + ' ' + r + ' 0 ' + r * 1.03 + 'Z';
    A.sekil(g, 'M0 ' + r * 1.02 + 'L' + -r * .13 + ' ' + r * 1.21 + 'Q0 ' + r * 1.15 + ' ' + r * .13 + ' ' + r * 1.21 + 'Z', BAL, w); A.sekil(g, d, BAL, w);
    return { g: g, d: d, w: w, yer: function (x, y, a, ez) { ver(g, { transform: 'translate(' + (x + r * .045 * (ez || 0)).toFixed(2) + ' ' + y.toFixed(2) + ') scale(' + (1 - .045 * (ez || 0)).toFixed(4) + ' ' + (1 + .02 * (ez || 0)).toFixed(4) + ') rotate(' + (a || 0).toFixed(2) + ')' }); } };
  }
  /* balonun içindeki yerler, r cinsinden: günebakan çekirdeği gibi dizilir, birbirine değmez */
  var BYER = []; (function () { for (var k = 0; k < 10; k++) { var r = .76 * Math.sqrt((k + .5) / 10), a = k * 2.4 + .6; BYER.push([Math.cos(a) * r, Math.sin(a) * r]); } })();
  function duvarCiz(ust, x, y0, y1, w, en) { el('rect', { x: x, y: y0, width: en, height: y1 - y0, fill: DUV }, ust); el('rect', { x: x, y: y1 - w * 5, width: en, height: w * 5, fill: DUV2 }, ust); A.cizgi(ust, 'M' + x + ' ' + (y1 - w * 5) + 'h' + en, w * .8); A.cizgi(ust, 'M' + x + ' ' + y0 + 'V' + y1, w); }
  /* yüklü balon yaklaşınca çocuğun başından kalkan teller. Birim çocuğunkidir (boyu 120); q: ne kadar kalktığı */
  function teller(e, hx, hy, bx, by, q) {
    var d = '', i, n = 11; if (q > .02) for (i = 0; i < n; i++) { var a = (-168 + 158 * i / (n - 1)) * PI / 180, c = Math.cos(a), s = Math.sin(a), x = hx + c * 16, y = hy + s * 16, u = bx - x, v = by - y, L = Math.hypot(u, v) || 1, k = 1.7 * Math.min(1, 26 / L), X = c + u / L * k, Y = s + v / L * k, m = Math.hypot(X, Y) || 1, b = (9 + (i * 5 % 4) * 1.6) * q; d += 'M' + x.toFixed(2) + ' ' + y.toFixed(2) + 'q' + (c * b * .55).toFixed(2) + ' ' + (s * b * .55).toFixed(2) + ' ' + (X / m * b).toFixed(2) + ' ' + (Y / m * b).toFixed(2); }
    ver(e, { d: d });
  }

  /* ---- 1. Kapak ve 11. Kapanış: çocuk balonu saçına sürter, duvara yapıştırır, sonra geri alır. Bütün hareket yalnız zamana bağlıdır ---- */
  function manzara(kok, yatay, dik) {
    var svg = resim(kok), Q, bal, tel, kisi, t = 0, TUR = 11.6;
    function ciz() {
      var z = t % TUR, el0 = [17, -47], surt = gecis(z, .3, .9) * (1 - gecis(z, 2.7, 3.3)), f = (-47 + 21 * Math.sin((z - .3) * 2 * PI * 1.15) * surt) * PI / 180, bx = 33.5 * Math.cos(f), by = -102 + 33.5 * Math.sin(f), wx = Q.duvar - 17, wy = -99;
      var k = gecis(z, 3.2, 4.5) * (1 - gecis(z, 9.7, 11)), a = ara(-40, 45, k), x = ara(bx, wx, k), y = ara(by, wy, k) - 5 * Math.sin(PI * k), ra = a * PI / 180, h = [x - Math.sin(ra) * 21, y + Math.cos(ra) * 21], b = gecis(z, 4.8, 5.6) * (1 - gecis(z, 8.8, 9.6)); h = [ara(h[0], el0[0], b), ara(h[1], el0[1], b)];
      var q = (t > TUR ? 1 : gecis(z, .6, 2.6)) * (1 - .72 * k); bal.yer(x, y, a, gecis(z, 4.3, 4.7) * (1 - gecis(z, 9.6, 9.9))); teller(tel, 0, -102, x, y, q); kisi.innerHTML = A.cocuk({ ust: '#7259B8', el: [[-15, -47], h], ayak: [[-9, 0], [9, 0]] });
    }
    return {
      boy: function () {
        var V = A.tuval(svg, yatay.boy, dik.boy); Q = V.dik ? dik : yatay; el('rect', { x: -900, y: Q.y, width: V.w + 1800, height: V.h * 2, fill: R.zemin }, svg); duvarCiz(svg, Q.x + Q.duvar * Q.s, V.dik ? Q.y - 196 * Q.s : -900, Q.y, V.dik ? 4 : 5, 1600); if (V.dik) A.cizgi(svg, 'M' + (Q.x + Q.duvar * Q.s) + ' ' + (Q.y - 196 * Q.s) + 'h1600', 4); A.cizgi(svg, 'M-900 ' + Q.y + 'H' + (V.w + 900), V.dik ? 4 : 5);
        var g = el('g', { transform: 'translate(' + Q.x + ' ' + Q.y + ') scale(' + Q.s + ')' }, svg); bal = balon(g, 17); tel = A.cizgi(g, '', 2.6, SAC); kisi = el('g', {}, g); ciz();
      },
      git: function () { t = A.az ? 6.4 : 0; ciz(); }, kare: function (dt) { if (A.az) return; t += dt; if (t > 2 * TUR) t -= TUR; ciz(); }
    };
  }
  sahne('kapak', function (kok) { return manzara(kok, { boy: [1366, 470], x: 905, y: 334, s: 1.95, duvar: 76 }, { boy: [480, 400], x: 210, y: 262, s: 1.5, duvar: 76 }); });
  sahne('kapanis', function (kok) { return manzara(kok, { boy: [1366, 420], x: 830, y: 296, s: 1.95, duvar: 76 }, { boy: [480, 330], x: 210, y: 204, s: 1.4, duvar: 76 }); });

  /* ---- iplerden sarkan iki yüklü top. Coulomb kuvveti; ayrıca yüklü top, ötekinin içindeki yükleri azıcık kaydırıp çeker (yüksüzse bile). Değince birbirini iter ----
     P: { px, py ipin ucu, L ipin boyu, a açı, v açısal hız, q yük, s0 ve s1 topun gidebileceği en sol ve en sağ yer (direkler; yazılmazsa yok) }, R yarıçap, KK yükün kuvveti, g çekim */
  function ikiTop(P, r, KK, g, h, sonum) {
    P.forEach(function (p) { p.x = p.px + Math.sin(p.a) * p.L; p.y = p.py + Math.cos(p.a) * p.L; p.vx = Math.cos(p.a) * p.L * p.v + (p.pv || 0); p.vy = -Math.sin(p.a) * p.L * p.v; });
    var a = P[0], b = P[1], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, e = Math.max(d, 1.8 * r), F = KK * (a.q * b.q / (e * e) - .7 * r * r * r * (a.q * a.q + b.q * b.q) / Math.pow(e, 5)), n = 0, ux = dx / d, uy = dy / d;
    if (d < 2 * r) n = Math.max(0, 90000 * (2 * r - d) - 450 * ((b.vx - a.vx) * ux + (b.vy - a.vy) * uy)); a.F = -F; b.F = F;
    [[a, -1], [b, 1]].forEach(function (q) { var p = q[0], f = (F + n) * q[1], c = Math.cos(p.a), s = Math.sin(p.a); p.v += ((f * (ux * c - uy * s) - g * s - (p.pa || 0) * c) / p.L - sonum * p.v) * h; p.v = sinir(p.v, -14, 14); p.a += p.v * h; var uc = Math.acos((r + 10) / p.L), en = uc, az = -uc; if (p.s1) { en = Math.min(en, Math.asin(sinir((p.s1 - p.px) / p.L, -1, 1))); az = Math.max(az, Math.asin(sinir((p.s0 - p.px) / p.L, -1, 1))); } if (p.a > en) { p.a = en; if (p.v > 0) p.v *= -.3; } else if (p.a < az) { p.a = az; if (p.v < 0) p.v *= -.3; } });
  }

  /* ---- 2. Tahmin: yan yana sarkan iki balon, aşağıdan uzanan yün eldivenlerle ovulur. Eller balonları yan yana bırakıp hızla aşağı çekilir; balonlar ancak eller gittikten sonra, kendi başlarına açılır.
     Bırakıldıkları an ağırlaştırılmıştır (sönüm bir saniye boyunca büyük): yoksa el daha inerken savrulurlardı ---- */
  function eldiven(ust, yon) {                                       // aşağıdan gelir, ayası balona bakar; yon: 1 sağdaki
    var g = el('g', { transform: 'scale(' + yon + ' 1)' }, ust); el('rect', { x: -19, y: 40, width: 50, height: 900, fill: '#9BB5D9', stroke: R.ink, 'stroke-width': 5 }, g);
    A.sekil(g, 'M-20 30C-27 6-27-16-19-36C-11-57 13-58 21-40C30-18 33 6 31 30Z', YUN, 5); A.sekil(g, 'M-19 19C-36 14-47-1-41-12C-34-23-20-13-11 1Z', YUN, 5); A.kutu(g, -26, 24, 64, 26, 8, YUN, 5); A.cizgi(g, 'M-17 33H29M-17 41H29', 3.5, '#1D746A'); return g;
  }
  sahne('isinma', function (kok) {
    var svg = resim(kok), Q, P, bal, ip, eld, g, son, t = 0, hal = 0, KK, BIR = 3.15, T = A.tahmin(svg, { bas: 0, son: 1, uzak: 130, yer: function (k) { var a = -.02 + k * Q.en; return { x: Q.x + Q.c + Math.sin(a) * Q.yay, y: Q.y + Math.cos(a) * Q.yay, a: PI / 2 - a }; } });
    function bas() { P = [-1, 1].map(function (s) { return { px: Q.x + s * Q.c, py: Q.y, L: Q.L, a: 0, v: 0, q: 0 }; }); t = 0; hal = 0; KK = 3.3e7 * Math.pow(Q.L / 170, 2); }
    function adim(h) { t += h; P.forEach(function (p) { p.q = gecis(t, .9, 2.9); }); if (t < BIR) return P.forEach(function (p) { p.x = p.px; p.y = p.py + p.L; }); ikiTop(P, Q.R, KK, 900, h, 1.5 + 90 * Math.pow(1 - gecis(t, BIR, BIR + 1.4), 2)); }
    function dipKur() { var m = svg.getScreenCTM(), dip = Math.max(Q.h, m && m.d ? (kok.getBoundingClientRect().bottom - m.f) / m.d : 0); ver(Q.kes, { height: dip + 300 }); Q.uz = dip - Q.y - Q.L + 74 * Q.s; }          // slaydın alt kenarı: kollar oraya kadar uzanır
    function elYer() { var gel = gecis(t, 0, .85), u = sinir((t - BIR) / .5, 0, 1); return Q.uz * (1 - gel) + Q.uz * u * u * (1.6 - .6 * u); }                    // elin balondan ne kadar aşağıda olduğu
    function ciz() {
      P.forEach(function (p, n) {
        var s = n ? 1 : -1, x = p.px + Math.sin(p.a) * p.L, y = p.py + Math.cos(p.a) * p.L, der = -p.a * 180 / PI, ux = Math.sin(p.a), uy = Math.cos(p.a); bal[n].yer(x, y, der + 180); ver(ip[n], { d: 'M' + p.px + ' ' + p.py + 'L' + (x - ux * Q.R * 1.15).toFixed(2) + ' ' + (y - uy * Q.R * 1.15).toFixed(2) });
        var ov = Math.sin((t - .85) * 2 * PI * 1.6) * gecis(t, .85, 1.15) * (1 - gecis(t, 2.75, 3.05)); koy(eld[n], p.px + s * Q.R * .92, p.py + p.L + 6 + ov * Q.R * .46 + elYer()); eld[n].style.display = hal && t < BIR + .52 ? '' : 'none';
      });
      son.textContent = ''; if (hal === 2) { var a = P[1].a, r = Q.yay - 6; ver(A.sekil(son, 'M0 0l-12-19h24Z', R.ink, 3), { transform: 'translate(' + (P[1].px + Math.sin(a) * r).toFixed(1) + ' ' + (Q.y + Math.cos(a) * r).toFixed(1) + ') rotate(' + (-a * 180 / PI).toFixed(1) + ')' }); }
    }
    return {
      boy: function () {
        var V = tuval(svg, [1240, 350, 388], [480, 330, 380]); Q = V.dik ? { x: 240, y: 24, L: V.h - 188, R: 36, c: 39, s: .8 } : { x: 620, y: 27, L: V.h - 185, R: 46, c: 49, s: 1 }; Q.yay = Q.L + (V.dik ? 66 : 80); Q.en = V.dik ? Math.asin(180 / Q.yay) : 1.25; Q.h = V.h;
        A.kutu(svg, Q.x - (V.dik ? 120 : 190), Q.y - 18, V.dik ? 240 : 380, 18, 6, '#C99052', V.dik ? 4 : 5); g = el('g', {}, svg); son = el('g', {}, svg); ip = [0, 1].map(function () { return A.cizgi(svg, '', V.dik ? 3 : 3.5); }); bal = [0, 1].map(function () { return balon(svg, Q.R); });
        Q.kes = el('rect', { x: -300, y: -300, width: V.w + 600, height: V.h + 300 }, el('clipPath', { id: 'isK' }, svg)); dipKur(); var on = el('g', { 'clip-path': 'url(#isK)' }, svg); eld = [-1, 1].map(function (s) { var d = el('g', {}, on); eldiven(el('g', { transform: 'scale(' + Q.s + ')' }, d), s); return d; }); bas(); ciz();
      },
      git: function (k, canli) { bas(); dipKur(); if (k) { hal = 1; if (canli) A.beklet(); else { while (t < 16) adim(1 / 960); hal = 2; } } T.ciz(g); ciz(); },
      olc: function () { return { a: P.map(function (p) { return p.a; }), v: P.map(function (p) { return p.v; }), q: P[1].q, t: t, hal: hal, R: Q.R, c: Q.c, L: Q.L, KK: KK, el: hal && t < BIR + .52 ? Q.y + Q.L + 6 - 58 * Q.s + elYer() : null, alt: Q.y + Q.L + Q.R }; },      // el: eldivenin üst ucu; alt: balonun altı
      kare: function (dt) { if (!hal) return; if (hal === 2 && Math.abs(P[1].v) < 1e-4 && t > 16) return; for (var n = Math.max(1, Math.round(dt * 960)), i = 0; i < n; i++) adim(dt / n); if (hal === 1 && t > 7.6) { hal = 2; A.goster(); } ciz(); }
    };
  });

  /* ---- 3. Kapı kolu: çocuk halıda ayak sürür, parmağı kola yaklaşınca kıvılcım. Yükler gösterilince: eksiler halıdan çocuğa çıkar, artılar halıda kalır, eksiler metal kola atlayıp yayılır.
     Her şey zamanın işlevidir. Tur bitince çocuk ile koldaki eksiler solar, halı yeniden yüksüz çizilir. perde: başa dönmeden önceki kararma ---- */
  sahne('kapi', function (kok) {
    var svg = resim(kok), Q, kisi, kiv, YK, yk, t = 0, goster = 0, hedef = 0, perde = 0, say = 0, sonK = -1, TUR = 8.6, CAK = 4.55, SON = 5.7, HALI = [], GOV = [[6, -71], [-5, -62], [6, -54], [-5, -78], [-4, -46]], GIR = [.75, 1.35, 1.9, 2.45, 3], KOL = [-1, 0, 1, -2, 2];
    function yerX(z) { return ara(Q.x0, Q.x1, gecis(z, .2, 3.9)); }
    function uzan(z) { return gecis(z, 3.8, 4.45) * (1 - gecis(z, 4.62, 4.95)); }
    function yukYer(j, z) {
      var h = HALI[j], X = yerX(z), g = [X + GOV[j][0] * Q.s, Q.y + GOV[j][1] * Q.s], k; if (z > 7.95) return h; if (z < CAK) { k = gecis(z, GIR[j], GIR[j] + .8); return [ara(h[0], g[0], k), ara(h[1], g[1], k)]; }
      var u = z - CAK - j * .06, p = [X + 45 * Q.s, Q.kolY], e = [Q.kol, Q.kolY], c = [Q.kol, Q.kolY + KOL[j] * Q.r * 1.94]; if (u < .16) { k = yum(u / .16); return [ara(g[0], p[0], k), ara(g[1], p[1], k)]; } if (u < .24) { k = (u - .16) / .08; return [ara(p[0], e[0], k), ara(p[1], e[1], k)]; } k = yum((u - .24) / .3); return [c[0], ara(e[1], c[1], k)];
    }
    function ciz() {
      var z = t % TUR, X = yerX(z), yol = X / (Q.s * 26), git = gecis(z, .2, .6) * (1 - gecis(z, 3.4, 3.9)), a1 = Math.sin(yol * PI), a2 = Math.cos(yol * PI), u = uzan(z), sol = (t > TUR ? gecis(z, 0, .4) : 1) * (1 - gecis(z, 7.4, 7.85)) * (perde ? perde / .3 : 1);
      kisi.innerHTML = '<g transform="translate(' + X.toFixed(2) + ' ' + Q.y + ') scale(' + Q.s + ')">' + A.cocuk({ ust: '#7259B8', agiz: z > CAK && z < 6.6 ? -1 : 1, kal: [0, -48], om: [ara(0, 3, u), -80], el: [[-16 + a1 * 5 * git, -48], [ara(17 - a1 * 5 * git, 43, u), ara(-48, -66, u)]], ayak: [[ara(-9, a1 * 13, git), -Math.max(0, a2) * 5 * git], [ara(9, -a1 * 13, git), -Math.max(0, -a2) * 5 * git]] }) + '</g>'; ver(kisi, { opacity: sol.toFixed(3) });
      var c = z - CAK, p = c > 0 && c < .55 ? Math.min(1, c / .07) * (1 - gecis(c, .16, .55)) : 0; kiv.style.display = p > .01 ? '' : 'none'; if (p > .01) ver(kiv, { transform: 'translate(' + Q.kivX + ' ' + Q.kolY + ') scale(' + (.5 + .5 * p).toFixed(3) + ')', opacity: p.toFixed(3) });
      ver(YK, { opacity: goster.toFixed(3) }); if (goster > 0) yk.forEach(function (g, j) { var q = yukYer(j, z); koy(g, q[0], q[1]); ver(g, { opacity: (z > 7.95 ? gecis(z, 7.95, 8.4) : 1 - gecis(z, 7.2, 7.85)).toFixed(3) }); });
    }
    return {
      boy: function () {
        var V = A.tuval(svg, [1240, 440], [480, 400]); Q = V.dik ? { x0: 92, x1: 262, y: 330, s: 1.62, kapi: 350, h: 262, w: 118, hk: 16, h0: 30, h1: 336, r: 9.5 } : { x0: 330, x1: 742, y: 392, s: 2.35, kapi: 868, h: 350, w: 190, hk: 22, h0: 214, h1: 850, r: 14 };
        Q.kol = Q.kapi + (V.dik ? 17 : 27); Q.kolY = Q.y - Q.s * 66; Q.kivX = (Q.x1 + 45 * Q.s + Q.kol - (V.dik ? 13 : 20)) / 2; var w = V.dik ? 4 : 5, i;
        el('rect', { x: V.dik ? 0 : 120, y: Q.y, width: V.dik ? 480 : 1000, height: Q.hk, fill: R.zemin }, svg); A.kutu(svg, Q.kapi - 12, Q.y - Q.h - 12, Q.w + 24, Q.h + 12, 3, '#9A6B4C', w); A.kutu(svg, Q.kapi, Q.y - Q.h, Q.w, Q.h, 2, '#C99868', w); [[.1, .33], [.56, .34]].forEach(function (k) { A.kutu(svg, Q.kapi + Q.w * .33, Q.y - Q.h * (1 - k[0]), Q.w * .52, Q.h * k[1], 4, '#D8AE82', w * .7); });
        A.cizgi(svg, 'M' + (V.dik ? 0 : 120) + ' ' + Q.y + 'h' + (V.dik ? 480 : 1000), w); A.kutu(svg, Q.h0, Q.y - 5, Q.h1 - Q.h0, Q.hk + 5, 5, YUN, w); var d = ''; for (i = Q.h0 + 12; i < Q.h1 - 14; i += V.dik ? 16 : 22) d += 'M' + i + ' ' + (Q.y + Q.hk * .15) + 'l' + (V.dik ? 8 : 11) + ' ' + Q.hk * .5; A.cizgi(svg, d, w * .55, '#1D746A');
        /* kol: uzun metal ayna, üstünde çevrilen kol */
        var pw = Q.r * 2.5, ph = Q.r * 10.9, kp = V.dik ? 8 : 12, kd = 'M' + (Q.kol - (V.dik ? 11 : 17)) + ' ' + Q.kolY + 'h' + (V.dik ? 34 : 52); A.kutu(svg, Q.kol - pw / 2, Q.kolY - ph / 2, pw, ph, pw / 2, '#E3E9F2', w * .8); A.cizgi(svg, kd, kp + w * 1.6); A.cizgi(svg, kd, kp, '#C9D3E6');
        HALI = [0, 1, 2, 3, 4].map(function (j) { return [ara(Q.h0, Q.h1, .22 + j * .125), Q.y + Q.hk * .5 - 1]; }); kisi = el('g', {}, svg); YK = el('g', {}, svg); HALI.forEach(function (h) { koy(isaret(YK, true, Q.r), h[0] + Q.r * 2.15, h[1]); }); yk = HALI.map(function () { return isaret(YK, false, Q.r); });
        kiv = el('g', {}, svg); d = ''; for (i = 0; i < 16; i++) { var a = i / 16 * 2 * PI + .2, r = (V.dik ? 25 : 38) * (i % 2 ? .42 : i % 4 ? .78 : 1.05); d += (i ? 'L' : 'M') + (Math.cos(a) * r).toFixed(1) + ' ' + (Math.sin(a) * r).toFixed(1); } A.sekil(kiv, d + 'Z', '#FFF3A6', w * .8); ciz();
      },
      /* Yükler gösterilince sahne baştan oynar. Hareketi azaltılmış bilgisayarda kendi kendine dönmez: Devam bir tur oynatır, eksiler kola geçince durur */
      cik: function () { sonK = -1; },
      git: function (k, canli) { hedef = k; perde = 0; if (canli || k !== sonK) say = 0; sonK = k; if (!k) { goster = 0; if (A.az) t = CAK + .15; } else if (canli) { goster = 0; if (A.az) t = 0; else perde = .3; } else { goster = 1; if (A.az) t = SON; } ciz(); },
      olc: function () { var z = t % TUR; return { z: z, goster: goster, eksi: HALI.map(function (h, j) { return yukYer(j, z); }), kol: [Q.kol, Q.kolY, Q.r], hali: HALI }; },
      kare: function (dt) { if (perde) { perde = Math.max(0, perde - dt); if (!perde) t = TUR + 1e-6; } else if (hedef && goster < 1) goster = Math.min(1, goster + dt * 2.4); if (A.az && (!hedef || t >= SON)) { if (goster < 1 && hedef) ciz(); return; } var o = t % TUR; t += dt; if (o < CAK && t % TUR >= CAK && say++ < 2) A.ses.tik(1, .4); if (t > 5 * TUR) t -= 3 * TUR; ciz(); }              // çıtırtı ilk iki turda duyulur
    };
  });

  /* tutulan yer: turuncu yuvarlak, içinde ok */
  function topuz(ust, r, yol) { var g = el('g', {}, ust); el('circle', { r: Math.max(34, r + 14), fill: 'transparent' }, g); el('circle', { r: r, fill: R.tut, stroke: R.ink, 'stroke-width': 4 }, g); ver(A.cizgi(g, yol || 'M-7 0H7M-3-4-8 0-3 4M3-4 8 0 3 4', 2.6), { transform: 'scale(' + r / 17 + ')' }); return g; }

  /* ---- 4. Saça sürtülen balon. Saç 22 teldir, her tel 11 düğümlük bir zincir (Verlet): ağırlığı aşağı çeker, kendi artı yükü kafadan dışarı iter, eksi yüklü balon kendine çeker.
     Yük sayısı hiç değişmez: Saçta 6 artı 6 eksi, balonda 2 artı 2 eksi vardır; sürtündükçe 4 eksi saçtan balona geçer. Ölçü birimi kafanın yarıçapının 44'te biridir.
     Saç ortadan ayrıktır: Her tel kendi yanında kalır, yalnız balon tepedeyken başın epey üstüne kalkan ucu öteki yana eğilebilir, balon sağa gidince kendi yanına yatar. Balon parmağı en çok HZB süratle izler, teller kamçı gibi sıçramaz ---- */
  sahne('surtme', function (kok) {
    var svg = resim(kok), KR = 44, RB = 50, ND = 11, HZ = 1 / 120, HZB = 800, V, Q, SA = [], EV = [], B = {}, H = {}, bal, cub, halka, yol1, yol2, yk = [], elle = false, t = 0, oyna = false, gec = 0, surt = 0, art = 0, don = null, dg;
    function sacKur() {
      SA = []; var n = 22, i, j; for (i = 0; i < n; i++) {
        var f = i / (n - 1), a = PI * (1.03 + .94 * f), yan = f < .5 ? -1 : 1, sira = Math.round(Math.min(f, 1 - f) * (n - 1)), R0 = KR + 2 + sira * 2.6, iner = yan < 0 ? a - PI : 2 * PI - a, boy = 96 + R0 * iner + (i * 7 % 5) * 3, P = [];
        for (j = 0; j < ND; j++) { var s = boy * j / (ND - 1), q = s / R0, x, y; if (q < iner) { q = yan < 0 ? a - q : a + q; x = Math.cos(q) * R0; y = Math.sin(q) * R0; } else { x = yan * R0; y = s - iner * R0; } P.push({ x: x, y: y, ox: x, oy: y }); }
        P[0].x = Math.cos(a) * (KR - 4); P[0].y = Math.sin(a) * (KR - 4); SA.push({ yan: yan, R0: R0, d: boy / (ND - 1), boy: boy, P: P, orta: 1.5 + (10 - sira) * 1.7 });
      }
      for (i = 0; i < 240; i++) sacAdim(0); EV = SA.map(function (s) { return s.P.map(function (p) { return [p.x, p.y]; }); });          // EV: taranmış saç, Baştan oraya döndürür
    }
    function sacAdim(q) {
      var i, j, k, p, dx, dy, d, e, h2 = HZ * HZ, perde = 1 - yum((B.x - 25) / 100); for (i = 0; i < SA.length; i++) {          // perde: balon sağa çekilince sol yandaki saçı baş perdeler, tepeye kalkan teller geri iner
        var s = SA[i], P = s.P;
        for (j = 1; j < ND; j++) {
          p = P[j]; var vx = (p.x - p.ox) * .955, vy = (p.y - p.oy) * .955, ax = s.yan * 70, ay = 1500;
          if (q > 0) { d = Math.hypot(p.x, p.y) || 1; e = Math.min(700, 330 * q * q / Math.pow(d / 100, 2)); ax += e * p.x / d; ay += e * p.y / d; dx = B.x - p.x; dy = B.y - p.y; d = Math.max(56, Math.hypot(dx, dy)); e = 7200 * q * q / Math.pow(d / 100, 2) * (s.yan > 0 ? 1 : perde); ax += e * dx / d; ay += e * dy / d; }
          p.ox = p.x; p.oy = p.y; p.x += sinir(vx + ax * h2, -7, 7); p.y += sinir(vy + ay * h2, -7, 7);
        }
        for (k = 0; k < 4; k++) {
          for (j = 1; j < ND; j++) { var a = P[j - 1], b = P[j]; dx = b.x - a.x; dy = b.y - a.y; d = Math.hypot(dx, dy) || 1e-6; e = (d - s.d) / d; if (j === 1) { b.x -= dx * e; b.y -= dy * e; } else { a.x += dx * e * .5; a.y += dy * e * .5; b.x -= dx * e * .5; b.y -= dy * e * .5; } }
          for (j = 1; j < ND; j++) { p = P[j]; d = Math.hypot(p.x, p.y) || 1e-6; if (d < s.R0) { p.x = p.x / d * s.R0; p.y = p.y / d * s.R0; } dx = p.x - B.x; dy = p.y - B.y; d = Math.hypot(dx, dy) || 1e-6; if (d < RB + 3) { p.x = B.x + dx / d * (RB + 3); p.y = B.y + dy / d * (RB + 3); } d = s.orta - Math.max(0, -p.y - s.R0 - 4) * (.8 * perde - .4); if (p.x * s.yan < d) p.x = d * s.yan; }
        }
        for (j = 1; j < ND; j++) { p = P[j]; dx = p.x - p.ox; dy = p.y - p.oy; d = Math.hypot(dx, dy); if (d > 9) { p.x = p.ox + dx * 9 / d; p.y = p.oy + dy * 9 / d; } }          // araya sıkışan tel de sıçramadan çözülür
      }
    }
    function telYer(i, uz) { var P = SA[i].P, u = Math.max(0, 1 - uz / SA[i].boy) * (ND - 1), j = Math.min(ND - 2, Math.floor(u)), k = u - j; return [ara(P[j].x, P[j + 1].x, k), ara(P[j].y, P[j + 1].y, k)]; }
    /* saçtaki yükler üst üste binmesin, sayılabilsin: birbirine çok yaklaşanlar yavaşça aralanır */
    function arala() { var L = yk.filter(function (y) { return y.sac && y.ev === y.sac; }), i, j; for (i = 0; i < L.length; i++) { L[i].o[0] *= .97; L[i].o[1] *= .97; for (j = 0; j < i; j++) { var a = L[i], b = L[j], dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy) || 1, k = 23 - d; if (k > 0) { k *= .12 / d; a.o[0] += dx * k; a.o[1] += dy * k; b.o[0] -= dx * k; b.o[1] -= dy * k; } } } }
    function balYer(n) { return function () { return [B.x + BYER[n][0] * RB, B.y + BYER[n][1] * RB]; }; }
    function yukKur() {
      yk.forEach(function (y) { y.g.remove(); }); yk = []; gec = 0; surt = 0; [-1, 1].forEach(function (yan) { for (var k = 0; k < 6; k++) { (function (i, uz, eksi) { var o = [0, 0], y = Yuk(Q.yk, !eksi, 10.5, function () { var p = telYer(i, uz); return [p[0] + o[0], p[1] + o[1]]; }); y.sac = y.ev; y.o = o; yk.push(y); })(yan < 0 ? 8 - k % 3 : 13 + k % 3, 13 + 27 * k, k % 2 === 1); } });
      [[1, true], [2, false], [6, true], [5, false]].forEach(function (b) { yk.push(Yuk(Q.yk, b[1], 10.5, balYer(b[0]))); });
    }
    function gecir(hemen) { var L = yk.filter(function (y) { return y.sac && !y.art && y.ev === y.sac; }), y; if (gec >= 4 || !L.length) return; L.sort(function (a, b) { return Math.hypot(a.x - B.x, a.y - B.y) - Math.hypot(b.x - B.x, b.y - B.y); }); y = L[0]; y.git(balYer([0, 3, 4, 7][gec]), hemen ? .01 : .55); gec++; }
    function kenar(x, y) {                                             // balon başın dışında, çubuğu yüzün önünden geçmeyecek biçimde sağda kalır
      x = sinir(x, -12, Q.xs); y = sinir(y, Q.yu, 74); var d = Math.hypot(x, y) || 1, en = KR + RB - 1; if (d < en) { x = x / d * en; y = y / d * en; if (x < -12) { x = -12; y = -Math.sqrt(en * en - 144); } } return [x, y];
    }
    function yer(x, y) { var p = kenar(x, y); H.x = p[0]; H.y = p[1]; }          // parmağın istediği yer; balon oraya izle() ile gider
    function koyBalon(x, y) { B.x = H.x = x; B.y = H.y = y; }
    function izle() {
      var dx = H.x - B.x, dy = H.y - B.y, d = Math.hypot(dx, dy); if (d < 1e-3) return; var k = Math.min(1 - Math.exp(-HZ * 30), HZB * HZ / d), p = kenar(B.x + dx * k, B.y + dy * k), L = Math.hypot(p[0] - B.x, p[1] - B.y);
      if (Math.hypot(p[0], p[1]) < KR + RB + 26) { surt += L; while (gec < Math.min(4, Math.floor(surt / 150))) gecir(); } B.x = p[0]; B.y = p[1];
    }
    /* Baştan: yükler, balon ve saç yumuşakça ilk yerine döner */
    function bastan() { oyna = false; yk.forEach(function (y) { if (y.sac && y.ev !== y.sac) y.git(y.sac, .8); }); gec = 0; surt = 0; don = { t: 0, x: B.x, y: B.y, S: SA.map(function (s) { return s.P.map(function (p) { return [p.x, p.y]; }); }) }; }
    function donus(dt) {
      don.t += dt; var k = yum(don.t / .9); koyBalon(ara(don.x, Q.xb, k), ara(don.y, Q.yb, k)); Q.q = (Q.q || 0) * (1 - k); surt = 0;
      SA.forEach(function (s, i) { s.P.forEach(function (p, j) { p.x = p.ox = ara(don.S[i][j][0], EV[i][j][0], k); p.y = p.oy = ara(don.S[i][j][1], EV[i][j][1], k); }); }); if (k >= 1) don = null;
    }
    function rota(z) {                                                 // gösteride balonun yolu: yaklaşır, sürter, saçı ardından çekerek ayrılır
      var f = (-37 + 23 * Math.sin((z - 1) * 2 * PI * .95) * gecis(z, 1, 1.3) * (1 - gecis(z, 4.6, 5))) * PI / 180, r = KR + RB, x = Math.cos(f) * r, y = Math.sin(f) * r, a = gecis(z, 0, 1.1), b = gecis(z, 5, 6.6); return [ara(ara(Q.xb, x, a), Q.xo, b), ara(ara(Q.yb, y, a), Q.yo, b)];
    }
    function ciz() {
      var d = '', i, j, P; for (i = 0; i < SA.length; i++) { P = SA[i].P; d += 'M' + P[0].x.toFixed(1) + ' ' + P[0].y.toFixed(1); for (j = 1; j < ND - 1; j++) d += 'Q' + P[j].x.toFixed(1) + ' ' + P[j].y.toFixed(1) + ' ' + ((P[j].x + P[j + 1].x) / 2).toFixed(1) + ' ' + ((P[j].y + P[j + 1].y) / 2).toFixed(1); d += 'L' + P[ND - 1].x.toFixed(1) + ' ' + P[ND - 1].y.toFixed(1); }
      ver(yol1, { d: d }); ver(yol2, { d: d }); bal.yer(B.x, B.y, -90, 0); koy(halka, B.x, B.y); d = 'M' + (B.x + RB * 1.12) + ' ' + B.y + 'L' + (Q.xk) + ' ' + (B.y + 14); cub.forEach(function (c) { ver(c, { d: d }); }); halka.style.display = elle ? '' : 'none'; dg.g.style.display = elle ? '' : 'none';
    }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 400], [480, 380]); var u = V.dik ? 1.06 : 1.3, kx = V.dik ? 128 : 470, ky = V.dik ? 190 : 199; Q = { u: u, xs: V.dik ? 278 : 470, yu: V.dik ? -112 : -93, xb: V.dik ? 264 : 350, yb: V.dik ? -16 : 0, xo: V.dik ? 178 : 196, yo: V.dik ? -40 : -34, xk: V.dik ? 560 : 980 };
        var g = el('g', { transform: 'translate(' + kx + ' ' + ky + ') scale(' + u + ')' }, svg), w = 3.6; A.sekil(g, 'M-104 152Q-102 92-46 80L46 80Q102 92 104 152Z', '#7259B8', w); A.kutu(g, -14, 34, 28, 54, 10, TEN, w); A.sekil(g, 'M-30 80Q0 104 30 80L22 78Q0 92-22 78Z', '#7259B8', w);
        yol1 = A.cizgi(g, '', 11, R.ink); yol2 = A.cizgi(g, '', 6.4, '#6B4030'); el('circle', { r: KR, fill: TEN, stroke: R.ink, 'stroke-width': w }, g); A.sekil(g, 'M-43 8Q-50-44 0-47Q50-44 43 8Q36-18 10-26Q-8-8-43 8Z', '#6B4030', w); [-14, 16].forEach(function (x) { el('circle', { cx: x, cy: 6, r: 4.2, fill: R.ink }, g); }); A.cizgi(g, 'M-9 21Q2 30 13 21', 3.6);
        cub = [A.cizgi(g, '', 11, R.ink), A.cizgi(g, '', 5, '#fff')]; bal = balon(g, RB); Q.yk = el('g', {}, g); halka = el('g', {}, g); el('circle', { r: RB + 8, fill: 'transparent' }, halka); ver(el('circle', { r: RB + 5, fill: 'none', stroke: R.tut, 'stroke-width': 5 }, halka), { 'class': 'halka' });
        A.tut(svg, halka, { ad: 'Balon', al: function (x, y) { oyna = false; don = null; H.x = B.x; H.y = B.y; Q.dx = B.x - (x - kx) / u; Q.dy = B.y - (y - ky) / u; if (!x && !y) Q.dx = Q.dy = 0; }, cek: function (x, y) { yer((x - kx) / u + (Q.dx || 0), (y - ky) / u + (Q.dy || 0)); }, tus: function (d) { yer(H.x - d * 22, H.y - d * 6); } });
        dg = A.dugme(svg, V.dik ? 420 : 1130, V.dik ? 340 : 350, 'Baştan', bastan, { b: V.dik ? 22 : 29 });
        koyBalon(Q.xb, Q.yb); sacKur(); yukKur(); ciz();
      },
      git: function (k, canli) {
        elle = k > 1; if (k === 0 || !canli) { oyna = false; don = null; koyBalon(Q.xb, Q.yb); sacKur(); yukKur(); if (k) { koyBalon(Q.xo, Q.yo); while (gec < 4) gecir(true); surt = 600; Q.q = 1; for (var i = 0; i < 260; i++) { sacAdim(1); if (i > 200) { yk.forEach(function (y) { y.kare(1); }); arala(); } } } else Q.q = 0; } else if (k === 1) { t = 0; oyna = true; } else if (k === 2) bastan(); ciz();          // çocuk baştan, yükler eşitken başlar
      },
      olc: function () { var n = { gec: gec, B: [B.x, B.y], sacArti: 0, sacEksi: 0, balArti: 0, balEksi: 0, q: Q.q || 0, uc: SA.map(function (s) { return [s.P[ND - 1].x, s.P[ND - 1].y]; }), ev: EV.map(function (e) { return e[ND - 1]; }), yk: yk.map(function (y) { return [y.x, y.y]; }) }; yk.forEach(function (y) { n[(y.sac && y.ev === y.sac ? 'sac' : 'bal') + (y.art ? 'Arti' : 'Eksi')]++; }); return n; },
      kare: function (dt) {
        if (oyna) { t += dt; var p = rota(t); yer(p[0], p[1]); if (t > 5) while (gec < 4) gecir(); if (t > 7) oyna = false; }
        art += Math.min(dt, .05); if (don) donus(dt);
        while (art >= HZ) { art -= HZ; if (!don) { izle(); Q.q = (Q.q || 0) + (gec / 4 - (Q.q || 0)) * .02; sacAdim(Q.q); } arala(); } yk.forEach(function (y) { y.kare(dt); }); ciz();
      }
    };
  });

  /* ---- 5. Askıdan sarkan toplar: aynı yük iter, zıt yük çeker. elle: tek çift kalır; askılar çekilir, düğmeler yük ekler. Toplar askının iki direği arasında kalır.
     Okun boyu kuvvetin 0,4 üssüyle uzar: en büyük kuvvette (değen üç artı ile üç eksi) Q.ok boyundadır, hiçbir yerde doymaz ---- */
  sahne('toplar', function (kok) {
    var svg = resim(kok), V, Q, L = [], elle = false, KK, FEN, t = 0, yukle = false;
    var DIZ = [[], [[0, 0]], [[-.42, 0], [.42, 0]], [[-.42, .24], [.42, .24], [0, -.46]]];
    function cift(q0, x, ac) {
      var C = { P: [-1, 1].map(function (s, n) { return { px: x + s * ac, py: Q.y, L: Q.L, a: 0, v: 0, q: 0, hq: 0, son: q0[n], hx: x + s * ac, s0: Q.dir + Q.R + 7, s1: V.w - Q.dir - Q.R - 7 }; }), g: el('g', {}, svg), saydam: 1, art: 0 };
      C.P.forEach(function (p) { p.ip = A.cizgi(C.g, '', V.dik ? 3 : 3.5); p.aski = A.kutu(C.g, -9, -7, 18, 14, 4, '#8C9BB5', 3); }); C.P.forEach(function (p) { p.top = el('g', {}, C.g); el('circle', { r: Q.R, fill: '#EEF2F8', stroke: R.ink, 'stroke-width': V.dik ? 4 : 5 }, p.top); p.im = el('g', {}, p.top); p.ok = A.ok(C.g, R.sari, V.dik ? 9 : 13); p.no = null; }); L.push(C); return C;
    }
    function imYaz(p) { var n = Math.round(p.hq); if (n === p.no) return; p.no = n; p.im.textContent = ''; DIZ[Math.abs(n)].forEach(function (d) { koy(isaret(p.im, n > 0, Q.r), d[0] * Q.R, d[1] * Q.R); }); }
    function adim(C, h) { C.P.forEach(function (p) { var k = h * (elle ? 4 : 1.1), y = p.px; p.q += sinir(p.hq - p.q, -k, k); var u = p.hx - p.px, hiz = (u < 0 ? -1 : 1) * Math.min(Math.abs(u) * 8, Math.sqrt(Math.abs(u) * (C.yavas ? 900 : 3000)), C.yavas ? 330 : 560), iv = (C.yavas ? 700 : 2200) * h; p.pv = (p.pv || 0) + sinir(hiz - (p.pv || 0), -iv, iv);          // askı parmağı ivmesi sınırlı izler: top savrulup raya çarpmasın
      p.pa = (p.pv - (p.epv || 0)) / h; p.epv = p.pv; p.px = y + p.pv * h; }); ikiTop(C.P, Q.R, KK, 900, h, 1.1); }
    function ciz() {
      L.forEach(function (C) {
        ver(C.g, { opacity: C.saydam.toFixed(3) }); C.g.style.display = C.saydam > 0 ? '' : 'none'; var P = C.P;
        P.forEach(function (p, n) {
          var x = p.px + Math.sin(p.a) * p.L, y = p.py + Math.cos(p.a) * p.L; ver(p.aski, { transform: 'translate(' + p.px.toFixed(2) + ' ' + (p.py + 2) + ')' }); ver(p.ip, { d: 'M' + p.px.toFixed(2) + ' ' + p.py + 'L' + x.toFixed(2) + ' ' + y.toFixed(2) }); koy(p.top, x, y); imYaz(p);
          var F = P[1].F || 0, s = (n ? 1 : -1) * (F > 0 ? 1 : -1), b = Q.ok * Math.pow(Math.abs(F) / FEN, .4); if (b < (V.dik ? 13 : 18)) b = 0; p.b = b; p.ok.ciz(x, y + Q.R + (V.dik ? 16 : 22) + (F < 0 && n ? (V.dik ? 24 : 34) : 0), s * b, 0);
        });
      }); if (Q.tut) Q.tut.forEach(function (g, n) { koy(g, L[0].P[n].px, Q.y - (V.dik ? 2 : 0)); });
      if (Q.say) { var a = L[0].P[0].px, b2 = L[0].P[1].px, o = (a + b2) / 2, e = Math.max(V.dik ? 74 : 100, (b2 - a) / 2); o = sinir(o, e + (V.dik ? 66 : 90), V.w - e - (V.dik ? 66 : 90)); Q.say.forEach(function (g, n) { koy(g, o + (n ? e : -e), Q.sy); }); }
    }
    function kur(k) {
      svg.textContent = ''; L = []; Q.tut = Q.say = null; var w = V.dik ? 3.5 : 4.5, e = V.dik ? 10 : 14, dip = Q.sy - (V.dik ? 34 : 40); [Q.dir, V.w - Q.dir].forEach(function (x) { A.kutu(svg, x - e / 2, Q.y - 4, e, dip - Q.y + 4, 3, '#C99052', w); A.kutu(svg, x - e * 1.9, dip - 3, e * 3.8, e * .8, 4, '#C99052', w); }); A.kutu(svg, Q.dir - e, Q.y - 9, V.w - 2 * Q.dir + 2 * e, V.dik ? 10 : 12, 5, '#C99052', w); kuvvetKur(k);
      if (!k) { cift([-2, -2], Q.orta[0], Q.ac); cift([2, -2], Q.orta[1], Q.ac2); } else { cift([-2, -2], V.w / 2, Q.ac); tutKur(); } L.forEach(function (C) { C.P.forEach(function (p) { p.x = p.px; p.y = p.py + p.L; }); });
    }
    function kuvvetKur(k) { var u = 2 * Q.R; KK = 1.55e7 * Math.pow(Q.L / 168, 2) * (V.dik ? k ? .45 : .3 : 1); FEN = KK * (9 / (u * u) + 12.6 * Math.pow(Q.R, 3) / Math.pow(u, 5)); }
    function tutKur() {
      var P = L[0].P, bw = V.dik ? 22 : 28; Q.tut = P.map(function (p, n) { var g = topuz(svg, V.dik ? 14 : 18); return A.tut(svg, g, { ad: n ? 'Sağdaki askı' : 'Soldaki askı', cek: function (x) { cek(n, x); }, tus: function (d) { cek(n, p.hx + d * 24); } }); });
      function cek(n, x) { L[0].yavas = false; var o = P[1 - n].hx, en = Q.R * 1.15; P[n].hx = n ? sinir(x, o + en, V.w - Q.kenar) : sinir(x, Q.kenar, o - en); }
      Q.say = P.map(function (p, n) { var g = el('g', {}, svg); [-1, 1].forEach(function (s) { var d = A.dugme(g, s * (V.dik ? 33 : 44), 0, '', function () { p.hq = sinir(p.hq + s, -3, 3); }, { b: bw, w: V.dik ? 56 : 74 }), i = isaret(d.g, s > 0, bw * .5); i.style.pointerEvents = 'none'; d.g.setAttribute('aria-label', (n ? 'Sağdaki topa ' : 'Soldaki topa ') + (s > 0 ? 'artı' : 'eksi') + ' yük ekle'); }); return g; });
    }
    return {
      boy: function () { V = tuval(svg, [1240, 376, 388], [480, 380, 400]); Q = V.dik ? { y: 26, L: 150, R: 29, r: 10.5, orta: [146, 372], ac: 31, ac2: 54, ok: 92, sy: V.h - 34, dir: 12, kenar: 56 } : { y: 26, L: 172, R: 44, r: 14.5, orta: [380, 870], ac: 47, ac2: 104, ok: 150, sy: V.h - 28, dir: 130, kenar: 190 }; kur(elle ? 1 : 0); ciz(); },
      git: function (k, canli) {
        var e = k > 1; if (e && elle && canli) return; if (e && canli && L.length === 2) {               // soldaki çift ortaya kayar, sağdaki söner
          elle = true; yukle = false; var C = L[0]; C.P.forEach(function (p, n) { p.hx = V.w / 2 + (n ? 1 : -1) * Q.ac; }); L[1].sonuyor = 1; C.yavas = true; kuvvetKur(1); tutKur(); ciz(); return;
        }
        elle = e; yukle = false; kur(e ? 1 : 0); t = 0; if (k === 1 && canli) yukle = true; if (k && !yukle) { L.forEach(function (C) { C.P.forEach(function (p) { p.hq = p.son; }); for (var i = 0; i < 960 * 12; i++) adim(C, 1 / 960); }); } ciz();
      },
      olc: function () { return L.map(function (C) { return C.P.map(function (p) { return { x: p.x, y: p.y, a: p.a, v: p.v, q: p.q, F: p.F, px: p.px, hx: p.hx }; }); }).concat([{ R: Q.R, FEN: FEN, ok: L[0].P.map(function (p) { return p.b; }), s0: L[0].P[0].s0, s1: L[0].P[0].s1 }]); },
      kare: function (dt) {
        t += dt; if (yukle && t > .25) { yukle = false; L.forEach(function (C) { C.P.forEach(function (p) { p.hq = p.son; }); }); }
        L.forEach(function (C) { if (C.sonuyor) C.saydam = Math.max(0, C.saydam - dt * 2.5); for (var n = Math.max(1, Math.round(dt * 960)), i = 0; i < n; i++) adim(C, dt / n); }); if (L[1] && L[1].saydam <= 0) { L[1].g.remove(); L.length = 1; } ciz();
      }
    };
  });

  /* duvarın içindeki yükler: her artının yanında bir eksi. Yüklü balon yaklaşınca eksiler ondan biraz uzaklaşır, artılar yerinden oynamaz */
  function duvarYuku(ust, L, r, ara0) {
    var D = L.map(function (p) { return { x: p[0], y: p[1], a: isaret(ust, true, r), e: isaret(ust, false, r), k: 0, u: 0, v: 0 }; }); D.forEach(function (d) { koy(d.a, d.x - ara0, d.y); });
    return { ciz: function (bx, by, R0, q, en) { D.forEach(function (d) { var dx = d.x + ara0 - bx, dy = d.y - by, m = Math.hypot(dx, dy) || 1, k = en * q * Math.min(1, Math.pow(1.45 * R0 / m, 3)); koy(d.e, d.x + ara0 + dx / m * k, d.y + dy / m * k); }); }, D: D };
  }

  /* ---- 6. Yüklü balon ile yüksüz duvar: el yaklaştırır ve bırakır, son aralığı balon kendi başına geçer ---- */
  sahne('duvar', function (kok) {
    var svg = resim(kok), V, Q, bal, kol, dy, yk, B = {}, hal = 0, t = 0, oz = 0, ozH = 0, ok, soz;
    function bas() { B = { x: Q.x0, y: Q.y, u: 0, v: 0, el: Q.x0, ez: 0 }; hal = 0; t = 0; }
    /* başlık da cümle de sonucu söyler: Balon daha yoldayken Devam'a basılırsa ikisi de balon duvara değince değişir */
    function sozler(k) { A.$$('[data-yalniz]', kok).forEach(function (o) { o.hidden = o.getAttribute('data-yalniz').split(' ').indexOf(String(k)) < 0; }); }
    function degdi() { return hal === 2 && B.x >= Q.d - Q.R - .5; }
    function adim(h) {
      t += h; if (hal === 1) { var k = gecis(t, 0, 2.1); B.el = B.x = ara(Q.x0, Q.x1, k); if (t > 2.5) { hal = 2; t = 0; } return; }
      if (hal === 2) { var a = Q.d - Q.R - B.x, F = 5200 * Math.pow(26 / (Math.max(0, a) + 26), 2) * Q.s; B.el = Q.x1 - (Q.x1 - Q.x0 + 60 * Q.s) * gecis(t, .1, 1.3); if (a > 0) { B.u += (F - 5 * B.u) * h; B.v += 130 * h; B.x += B.u * h; B.y += B.v * h; } else { B.x = Q.d - Q.R; B.v = 0; B.u = 0; } B.ez += ((a <= .5 ? 1 : 0) - B.ez) * Math.min(1, h * 9); }
    }
    function ciz() {
      bal.yer(B.x, B.y, 90, B.ez); koy(kol, B.el - Q.R * 1.2, Q.y); yk.forEach(function (y) { y.kare(0); }); dy.ciz(B.x, B.y, Q.R, 1, Q.kay); ver(soz, { opacity: oz.toFixed(3) }); if (oz > 0) { ok[0].ciz(Q.d - 12 - Q.o1, B.y - Q.R - Q.oy, Q.o1 * oz, 0); ok[1].ciz(Q.d - Q.R + Q.o2 / 2, B.y + Q.R + Q.oy, -Q.o2 * oz, 0); koy(soz, 0, B.y); }
    }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 420], [480, 400]); Q = V.dik ? { d: 300, R: 62, x0: 104, x1: 204, y: 200, s: .7, kay: 17, r: 11, oy: 26, o1: 112, o2: 48, sat: 6, ar: 60, sut: 74, ic: 38 } : { d: 760, R: 92, x0: 330, x1: 612, y: 208, s: 1, kay: 25, r: 15.5, oy: 35, o1: 168, o2: 72, sat: 5, ar: 80, sut: 108, ic: 50 };
        el('rect', { x: Q.d, y: 0, width: V.w - Q.d, height: V.h, fill: DUV }, svg); A.cizgi(svg, 'M' + Q.d + ' 0V' + V.h, V.dik ? 4 : 5); var L2 = [], i, j; for (i = 0; i < (V.dik ? 2 : 4); i++) for (j = 0; j < Q.sat; j++) { var y = (j + .5) * V.h / Q.sat + (i % 2 ? .22 : -.22) * V.h / Q.sat; L2.push([Q.d + Q.ic + i * Q.sut, y]); }
        dy = duvarYuku(el('g', {}, svg), L2, Q.r, Q.r * 1.12); kol = el('g', {}, svg); var w = V.dik ? 4 : 5, u = Q.R / 92; el('rect', { x: -1200, y: -27 * u, width: 1200 - 74 * u, height: 54 * u, fill: '#7259B8', stroke: R.ink, 'stroke-width': w }, kol); A.kutu(kol, -86 * u, -31 * u, 22 * u, 62 * u, 7, '#8D78C9', w); A.sekil(kol, 'M' + -64 * u + ' ' + -21 * u + 'C' + -40 * u + ' ' + -40 * u + ' ' + -8 * u + ' ' + -34 * u + ' ' + 2 * u + ' ' + -16 * u + 'Q' + 14 * u + ' 0 ' + 2 * u + ' ' + 16 * u + 'C' + -10 * u + ' ' + 34 * u + ' ' + -42 * u + ' ' + 34 * u + ' ' + -64 * u + ' ' + 21 * u + 'Z', TEN, w); A.cizgi(kol, 'M' + -20 * u + ' ' + -8 * u + 'Q' + -2 * u + ' ' + -12 * u + ' ' + 2 * u + ' ' + -16 * u + 'M' + -18 * u + ' ' + 6 * u + 'H' + 5 * u, w * .7);
        bal = balon(svg, Q.R); bas(); yk = [[1, true], [6, true], [0, false], [2, false], [3, false], [4, false], [5, false], [7, false]].map(function (b) { return Yuk(svg, b[1], Q.r, function () { return [B.x + BYER[b[0]][0] * Q.R, B.y + BYER[b[0]][1] * Q.R]; }); });
        ok = [A.ok(svg, R.sari, V.dik ? 12 : 17), A.ok(svg, R.sari, V.dik ? 12 : 17)]; ok.forEach(function (o) { o.ciz(0, 0, 0, 0); }); soz = el('g', {}, svg); A.yazi(soz, Q.d - 14, -Q.R - Q.oy - (V.dik ? 22 : 30), 'artılar çeker', { yer: 'end', b: V.dik ? 21 : 30, k: 700 }); A.yazi(soz, Q.d - Q.R, Q.R + Q.oy + (V.dik ? 36 : 50), 'eksiler iter', { b: V.dik ? 21 : 30, k: 700 }); ciz();
      },
      git: function (k, canli) { ozH = k > 1 ? 1 : 0; if (!k) { bas(); oz = 0; } else if (!canli) { bas(); hal = 1; for (var i = 0; i < 480 * 6; i++) adim(1 / 480); oz = ozH; } else if (k === 1) { bas(); hal = 1; } else if (!degdi()) { sozler(1); A.bekler = function () { A.bekler = null; sozler(2); }; } if (!ozH) { oz = 0; ok.forEach(function (o) { o.ciz(0, 0, 0, 0); }); } ciz(); },
      olc: function () { return { x: B.x, y: B.y, u: B.u, R: Q.R, d: Q.d, hal: hal, eksi: dy.D.map(function (d) { var m = /translate\(([-\d.]+) ([-\d.]+)/.exec(d.e.getAttribute('transform')); return [+m[1] - d.x, +m[2] - d.y, d.x, d.y]; }) }; },
      kare: function (dt) { if (!hal) return; if (ozH && (hal === 1 || t < 1.2)) dt *= 2.6; for (var n = Math.max(1, Math.round(dt * 480)), i = 0; i < n; i++) adim(dt / n); if (A.bekler && ozH && degdi() && t > .9) A.goster(); if (hal === 2 && t > 1.2 && oz < ozH) oz = Math.min(1, oz + dt * 2.2); ciz(); }
    };
  });

  /* ---- 7. Kuru ve yağmurlu gün: Nemli havada balonun, duvarın ve yerin üstü incecik ıslanır (açık mavi çizgi, çok kalınlaştırılmış). Balonun fazla eksileri o ince sudan duvar boyunca aşağı, yerden de resmin dışına akar;
     tutan kuvvet azalınca balon kayar, düşer ---- */
  sahne('yagmur', function (kok) {
    var svg = resim(kok), V, L = [], SURE = 5.2;
    function oda(n) {
      var w = V.dik ? 470 : 604, h = V.dik ? (V.h - 12) / 2 : V.h, x0 = V.dik ? 5 : n * 636, y0 = V.dik ? n * (h + 12) : 0, u = V.dik ? .62 : 1, k = 'yo' + n; el('rect', { x: 0, y: 0, width: w, height: h, rx: 14 }, el('clipPath', { id: k }, svg)); var g = el('g', { transform: 'translate(' + x0 + ' ' + y0 + ')', 'clip-path': 'url(#' + k + ')' }, svg), W5 = V.dik ? 3.5 : 5, yer = h - 44 * u, q = { n: n, u: u, d: w - 176 * u, R: 58 * u, y0: h * .44, yer: yer, r: 11.5 * u + (V.dik ? 1.6 : 0) }, i;
      el('rect', { width: w, height: h, fill: '#fff' }, g); q.zar = el('g', {}, g); el('rect', { y: yer, width: w, height: 60, fill: R.zemin }, g); duvarCiz(g, q.d, 0, yer, W5, 300); A.cizgi(g, 'M0 ' + yer + 'H' + w, W5);
      /* pencere: güneş ya da yağmur */
      var px = 30 * u, py = V.dik ? 38 : 76, pw = 172 * u, ph = 176 * u, kp = 'yp' + n; el('rect', { x: px, y: py, width: pw, height: ph }, el('clipPath', { id: kp }, svg)); el('rect', { x: px, y: py, width: pw, height: ph, fill: n ? '#93A6C4' : GOK }, g); var ic = el('g', { 'clip-path': 'url(#' + kp + ')' }, g);
      if (n) { q.yagmur = A.cizgi(ic, '', 3.2 * u + .6, '#E3EDFA'); [[.22, .2, 34], [.5, .14, 44], [.8, .2, 36]].forEach(function (b) { el('circle', { cx: px + b[0] * pw, cy: py + b[1] * ph - 8 * u, r: b[2] * u, fill: '#5B6B8C' }, ic); }); q.px = px; q.py = py; q.pw = pw; q.ph = ph; } else { el('circle', { cx: px + pw * .68, cy: py + ph * .34, r: 30 * u, fill: '#FFE08A', stroke: R.ink, 'stroke-width': W5 * .7 }, ic); el('ellipse', { cx: px + pw * .3, cy: py + ph * 1.08, rx: pw * .5, ry: ph * .34, fill: '#A9D6B4' }, ic); }
      A.cizgi(g, 'M' + (px + pw / 2) + ' ' + py + 'v' + ph + 'M' + px + ' ' + (py + ph / 2) + 'h' + pw, W5 * .9); el('rect', { x: px, y: py, width: pw, height: ph, rx: 5, fill: 'none', stroke: R.ink, 'stroke-width': W5 * 1.2 }, g);
      A.yazi(g, px, V.dik ? 28 : 52, n ? 'Yağmurlu gün' : 'Kuru gün', { yer: 'start', b: V.dik ? 21 : 32, k: 700 });
      /* saat */
      var sx = px + pw + 52 * u, sy = py + 36 * u, sr = 35 * u; el('circle', { cx: sx, cy: sy, r: sr, fill: '#fff', stroke: R.ink, 'stroke-width': W5 }, g); q.yel = el('g', {}, g); q.akr = el('g', {}, g); A.cizgi(q.yel, 'M0 0V' + -sr * .7, W5 * .9); A.cizgi(q.akr, 'M0 0V' + -sr * .45, W5 * 1.2); q.sx = sx; q.sy = sy;
      if (n) { var f = 7 * u + 1; q.su = [A.cizgi(g, 'M' + (q.d - (W5 + f) / 2) + ' -20V' + (yer - (W5 + f) / 2) + 'H-20', f, SU)]; }
      q.ust = g; q.bal = balon(g, q.R); if (n) { q.su.push(el('path', { d: q.bal.d, fill: 'none', stroke: SU, 'stroke-width': q.bal.w + 2 * f }, q.zar)); } q.yk = [[1, true], [6, true], [0, false], [2, false], [3, false], [4, false], [5, false], [7, false]].map(function (b) { var s = { art: b[1], b: BYER[b[0]], g: isaret(g, b[1], q.r) }; return s; }); L[n] = q; return q;
    }
    function bas() { L.forEach(function (q) { q.t = 0; q.git = 0; q.x = q.d - q.R; q.y = q.y0; q.v = 0; q.a = 58; q.ez = 1; q.yol = []; q.cik = []; }); }
    /* nemli odada 6 eksiden fazla olan 4'ü sırayla gider, balon yüksüz kalır; tutan kuvvet yükün karesiyle azalır */
    var GIT = [.9, 1.6, 2.3, 3];
    /* j. eksinin yeri: balondan duvardaki suya, sudan aşağı, yerden sola; resmin dışına çıkana kadar hiç kaybolmaz */
    function akan(q, j, x, y, t) {
      var X = q.d - q.r - 7 * q.u, Y = q.yer - q.r - 7 * q.u, y1 = t < .45 || q.cik[j] === undefined ? q.cik[j] = Math.min(Y, q.y + q.R * .55) : q.cik[j], k = yum(t / .45);          // cik: balondan ayrıldığı yükseklik
      if (t < .45) return [ara(x, X, k), ara(y, y1, k)];
      var s = 430 * q.u * (t - .45) * Math.min(1, .35 + (t - .45) * 1.3), a = Y - y1, e = 16 * q.u; if (s < a - e) return [X, y1 + s]; if (s < a + e) { var c = (s - a + e) / (2 * e); return [X - e * c * c, Y - e * (1 - c) * (1 - c)]; } return [X - (s - a), Y];
    }
    function adim(q, h) {
      if (!q.git) return; q.t += h; if (!q.n) return; var kal = 4, i; for (i = 0; i < 4; i++) kal -= gecis(q.t, GIT[i], GIT[i] + .5); var tut = Math.pow(kal / 4, 2) * 2600, g = 420 * q.u; if (q.dus) { q.v += g * 1.5 * h; q.v *= 1 - 1.6 * h; q.y += q.v * h; q.x += (q.d - q.R * 2.1 - q.x) * h * 1.6; q.ez = Math.max(0, q.ez - h * 5); q.a += (82 - q.a) * h * 2; if (q.y > q.yer - q.R) { q.y = q.yer - q.R; q.v = q.v < 40 * q.u ? 0 : -q.v * .38; } return; }
      if (tut < 900) { q.v += (g * (1 - tut / 900) - 3 * q.v) * h; q.y += q.v * h; if (kal < .7) q.dus = true; }
    }
    function ciz() {
      L.forEach(function (q) {
        q.bal.yer(q.x, q.y, q.a, q.ez); ver(q.zar, { transform: q.bal.g.getAttribute('transform') }); q.yk.forEach(function (s, i) { var x = q.x + s.b[0] * q.R, y = q.y + s.b[1] * q.R, j = i - 2; if (q.n && j >= 0 && j < 4 && q.t > GIT[j]) { var p = q.yol[j] = akan(q, j, x, y, q.t - GIT[j]); x = p[0]; y = p[1]; } koy(s.g, x, y); s.g.style.display = x < -2 * q.r ? 'none' : ''; }); if (q.su) q.su.forEach(function (e) { ver(e, { opacity: gecis(q.t, 0, .9).toFixed(3) }); });
        var s = gecis(q.t, 0, SURE) * 3; koy(q.yel, q.sx, q.sy, s * 360); koy(q.akr, q.sx, q.sy, 60 + s * 30);
        if (q.yagmur) { var d = '', i, r = rasgele(11), v = V.yag || 0; for (i = 0; i < 16; i++) { var a = r(), b = (r() + v * (1.1 + .3 * r())) % 1, X = q.px + a * q.pw * 1.1 - b * 10 * q.u, Y = q.py + (.14 + b * .95) * q.ph; d += 'M' + X.toFixed(1) + ' ' + Y.toFixed(1) + 'l' + -3 * q.u + ' ' + 17 * q.u; } ver(q.yagmur, { d: d }); }
      });
    }
    return {
      boy: function () { V = tuval(svg, [1240, 420, 440], [480, 424, 540]); L = []; oda(0); oda(1); L.forEach(function (q) { q.dus = false; }); bas(); ciz(); },
      git: function (k, canli) { if (k < 2 || !canli) { bas(); L.forEach(function (q) { q.dus = false; }); } if (k) L.forEach(function (q) { q.git = 1; }); if (k && !canli) for (var i = 0; i < 480 * 9; i++) L.forEach(function (q) { adim(q, 1 / 480); }); if (k === 2 && canli && L[1].t < 5) A.beklet(); ciz(); },
      olc: function () { return L.map(function (q) { return { x: q.x, y: q.y, R: q.R, yer: q.yer, d: q.d, t: q.t, dus: !!q.dus, yol: q.yol.map(function (p) { return p.slice(); }), r: q.r }; }); },
      kare: function (dt) { V.yag = ((V.yag || 0) + (A.az ? 0 : dt * .9)) % 1000; for (var n = Math.max(1, Math.round(dt * 240)), i = 0; i < n; i++) L.forEach(function (q) { adim(q, dt / n); }); if (A.k === 2 && L[1].t > 5) A.goster(); ciz(); }
    };
  });

  /* ---- 9. Yıldırım: bulutta küçük ve büyük buzlar çarpışır, eksi küçükten büyüğe geçer; küçükler artılarıyla yukarı, büyükler eksilerle aşağı gider. Yerde ve ağaçta her artının yanında bir eksi vardır:
     Bulutun altı eksiyle doldukça eksiler kaçar, artılar yerinden oynamaz (6. ekrandaki duvar gibi). Sonunda bulutun eksileri ağaçta açıkta kalan artılara atlar. Her şey zamanın işlevidir; 9,6 saniyede tek çakma ---- */
  sahne('yildirim', function (kok) {
    var svg = resim(kok), V, Q, t = 0, goster = 0, hedef = 0, say = 0, TUR = 9.6, CAK = 5.7, SON = CAK + .62, kat = {}, IC = [], AG = [], YOL = [], yer, TC = [1.7, 2.9, 1.1, 3.4, 2.3];
    function gurle(o) { if (o < CAK && t % TUR >= CAK && say++ < 2) A.sonra(.25, function () { A.ses.gok(.8); }); }                 // gök ilk iki çakışta gürler, sonra konuşulur
    function yolda(L, k) { var n = L.length - 1, u = sinir(k, 0, 1) * n, i = Math.min(n - 1, Math.floor(u)); return [ara(L[i][0], L[i + 1][0], u - i), ara(L[i][1], L[i + 1][1], u - i)]; }
    /* bir çiftin buzları: küçük yükselir, büyük düşer; tc anında kenarları değer, sonra birbirinin yanından geçip yollarına giderler */
    function buzYer(q, z) {
      var s = Q.s, r = Q.rk + Q.rb, a = 1 - Math.pow(sinir((z - q.tc + 1.2) / 1.2, 0, 1), 1.6), b = 1 - Math.pow(1 - sinir((z - q.tc) / 1.6, 0, 1), 2.2), n = z < q.tc ? a : Math.min(1, b * 3), sal = Math.sin(V.bz * 1.5 + q.no * 1.7) * 2.4 * s * (z < q.tc ? a : b), X = r * ara(.38, .53, n), Y = r * .31;
      return { k: [q.x - X, ara(q.y + Y, z < q.tc ? q.ay : q.uy, z < q.tc ? a : b) + sal], b: [q.x + X, ara(q.y - Y, z < q.tc ? q.uy : q.ay, z < q.tc ? a : b) - sal], don: a * 60 - b * 80, gec: gecis(z, q.tc, q.tc + .28) };
    }
    function ciz() {
      var z = t % TUR, c = z - CAK, dur = A.az && hedef && t >= SON, p = dur ? 1 : c > 0 && c < 1 ? Math.min(1, c / .06) * (1 - gecis(c, .42, 1)) : 0; kat.simsek.style.display = p > .01 ? '' : 'none'; ver(kat.simsek, { opacity: p.toFixed(3) }); ver(kat.isik, { opacity: (p * .3).toFixed(3) });
      var sol = goster * (t > TUR ? gecis(z, 0, .45) : 1) * (1 - gecis(z, TUR - .45, TUR)); ver(kat.yuk, { opacity: sol.toFixed(3) }); if (goster <= 0) return;
      IC.forEach(function (q, j) {
        var y = buzYer(q, z), s = Q.s, k = y.gec, e; koy(q.kucuk, y.k[0], y.k[1], y.don); koy(q.buyuk, y.b[0], y.b[1], -y.don * .6); koy(q.art, y.k[0] - 9 * s * (1 - k), y.k[1]);
        e = [ara(y.k[0] + 11 * s, y.b[0], k), ara(y.k[1], y.b[1], k)]; if (q.sira < 4 && c > 0) { var u = c - q.sira * .08, H = q.varis; if (u > 0) { if (u < .14) e = yolda([e, YOL[0]], yum(u / .14)); else if (u < .3) e = yolda(YOL, (u - .14) / .16); else e = yolda(H, yum((u - .3) / (.12 * H.length))); } } koy(q.eksi, e[0], e[1]);
      });
      var dolu = gecis(z, 1.4, 4.6) * (1 - .75 * gecis(c, .1, 1)); yer.ciz(Q.cx, Q.cy + 40 * Q.s, 160 * Q.s, dolu, 19 * Q.s); AG.forEach(function (a) { var y = yolda(a.yol, gecis(z, a.t, a.t + 1.5)); koy(a.eksi, y[0], y[1]); });
    }
    return {
      boy: function () {
        V = tuval(svg, [1240, 392, 420], [480, 410, 530]); V.bz = V.bz || 0; var D = V.dik, w = D ? 4 : 5, s = D ? .74 : 1, i; Q = { s: s, cx: D ? 208 : 480, cy: D ? 88 : 106, zem: V.h - (D ? 54 : 64), rk: 21 * s, rb: 25 * s };
        el('rect', { width: V.w, height: V.h, rx: 14 }, el('clipPath', { id: 'yilK' }, svg)); var g = el('g', { 'clip-path': 'url(#yilK)' }, svg); el('rect', { width: V.w, height: V.h, fill: '#46567A' }, g); kat.isik = el('rect', { width: V.w, height: V.h, fill: '#fff', opacity: 0 }, g); el('rect', { x: -20, y: Q.zem, width: V.w + 40, height: 200, fill: '#7FA58A', stroke: R.ink, 'stroke-width': w }, g);
        var ax = D ? 150 : 414, b = D ? .86 : .86; Q.ag = [ax, Q.zem - 142 * b]; A.sekil(g, 'M' + (ax - 11 * b) + ' ' + Q.zem + 'L' + (ax - 7 * b) + ' ' + (Q.zem - 70 * b) + 'h' + 14 * b + 'L' + (ax + 11 * b) + ' ' + Q.zem + 'Z', '#8A5F42', w); A.sekil(g, 'M' + (ax - 40 * b) + ' ' + (Q.zem - 48 * b) + 'c' + -34 * b + ' ' + -4 * b + ' ' + -30 * b + ' ' + -54 * b + ' ' + -2 * b + ' ' + -54 * b + 'c' + -4 * b + ' ' + -46 * b + ' ' + 88 * b + ' ' + -50 * b + ' ' + 84 * b + ' ' + -2 * b + 'c' + 32 * b + ' ' + 2 * b + ' ' + 30 * b + ' ' + 54 * b + ' ' + -4 * b + ' ' + 56 * b + 'Z', '#4F8A5E', w);
        /* ev ve penceresinden bakan çocuk */
        var ex = D ? 318 : 840, eb = D ? 124 : 220, eh = D ? 96 : 140; A.kutu(g, ex, Q.zem - eh, eb, eh, 2, '#F0E2C8', w); A.sekil(g, 'M' + (ex - eb * .1) + ' ' + (Q.zem - eh) + 'L' + (ex + eb / 2) + ' ' + (Q.zem - eh * 1.62) + 'L' + (ex + eb * 1.1) + ' ' + (Q.zem - eh) + 'Z', '#A8545F', w); var px = ex + eb * .13, pw = eb * .4, ph = eh * .5, py = Q.zem - eh * .82; A.kutu(g, ex + eb * .66, Q.zem - eh * .64, eb * .22, eh * .64, 2, '#8A5F42', w * .8);
        el('rect', { x: px, y: py, width: pw, height: ph }, el('clipPath', { id: 'yilP' }, svg)); el('rect', { x: px, y: py, width: pw, height: ph, fill: '#FFE9A8' }, g); var cc = el('g', { 'clip-path': 'url(#yilP)' }, g), cs = ph / 62; el('g', { transform: 'translate(' + (px + pw * .5) + ' ' + (py + ph + 62 * cs) + ') scale(' + -cs + ' ' + cs + ')' }, cc).innerHTML = A.cocuk({ ust: '#7259B8', uzun: true, agiz: 0 }); el('rect', { x: px, y: py, width: pw, height: ph, fill: 'none', stroke: R.ink, 'stroke-width': w }, g);
        /* bulut */
        var bl = 'M-250 44C-306 40-300-28-240-28C-236-78-160-92-126-56C-104-104-10-108 14-64C52-98 134-88 144-40C196-62 252-34 236 4C262 22 246 48 214 46Z', bg = el('g', { transform: 'translate(' + Q.cx + ' ' + Q.cy + ') scale(' + s * (D ? .9 : 1.12) + ' ' + s * 1.02 + ')' }, g); kat.simsek = el('g', {}, g); g.insertBefore(kat.simsek, bg); A.sekil(bg, bl, '#B9C3D6', w / (D ? .7 : 1.07));
        YOL = [[Q.cx - 30 * s, Q.cy + 38 * s], [Q.cx - 62 * s, ara(Q.cy + 46 * s, Q.ag[1], .5)], [Q.cx - 34 * s, ara(Q.cy + 46 * s, Q.ag[1], .56)], [ax + 4 * s, Q.ag[1] + 6 * s]]; var q = YOL, k = s * 9; A.sekil(kat.simsek, 'M' + (q[0][0] - k) + ' ' + q[0][1] + 'L' + (q[1][0] - k) + ' ' + (q[1][1] + 3 * s) + 'L' + (q[2][0] - k * 1.4) + ' ' + (q[2][1] + 2 * s) + 'L' + q[3][0] + ' ' + q[3][1] + 'L' + (q[2][0] + k * 1.6) + ' ' + (q[2][1] - 8 * s) + 'L' + (q[1][0] + k * 1.5) + ' ' + (q[1][1] - 8 * s) + 'L' + (q[0][0] + k) + ' ' + q[0][1] + 'Z', '#FFF3A6', w * .8);
        /* yerdeki ve ağaçtaki çiftler */
        kat.yuk = el('g', {}, g); var r = D ? 10 : 13, iki = r * 1.12, yz = Q.zem + (D ? 22 : 26), ara1 = D ? 70 : 118, L2 = []; for (i = -4; i < 9; i++) { var x = ax + i * ara1; if (i && x > r * 3 && x < V.w - r * 3) L2.push([x, yz]); } yer = duvarYuku(kat.yuk, L2, r, iki);
        function altigen(ust, r) { var g2 = el('g', {}, ust); A.sekil(g2, 'M' + r + ' 0L' + r * .5 + ' ' + r * .87 + 'H' + -r * .5 + 'L' + -r + ' 0L' + -r * .5 + ' ' + -r * .87 + 'H' + r * .5 + 'Z', '#fff', w * .7); return g2; }
        var ty = [Q.zem - 106 * b, Q.zem - 106 * b + r * 2.25], kok2 = [ax, Q.zem - 30 * b]; AG = ty.map(function (y, n) { koy(isaret(kat.yuk, true, r), ax - iki, y); return { t: n ? 2.2 : 3.1, yol: [[ax + iki, y], kok2, [ax, yz], [ax + (n ? 1 : -1) * 3.5 * r, yz]], eksi: isaret(kat.yuk, false, r) }; });
        /* buzlar: 0, 1, 2, 3 sırasıyla atlar; ilk ikisi ağaçtaki artıların yanında kalır, ötekiler yere iner */
        var va = [[YOL[3], [ax + iki, ty[0]]], [YOL[3], [ax + iki, ty[1]]], [YOL[3], kok2, [ax, yz], [ax - iki, yz]], [YOL[3], kok2, [ax, yz], [ax + iki, yz]]], SR = D ? [3, 0, 1, 2] : [3, 0, 1, 2, 4], bw = D ? 71 : 93; IC = SR.map(function (sr, j) { var kn = j === 0 || j === SR.length - 1; return { no: j, sira: sr, varis: va[sr], tc: TC[j], x: Q.cx + (j - (SR.length - 1) / 2) * bw - 8 * s, y: Q.cy - (kn ? 2 : 14) * s, uy: Q.cy + (kn ? -27 : -50) * s, ay: Q.cy + 19 * s }; });
        IC.forEach(function (q) { q.buyuk = altigen(kat.yuk, Q.rb); q.kucuk = altigen(kat.yuk, Q.rk); }); IC.forEach(function (q) { q.art = isaret(kat.yuk, true, r); q.eksi = isaret(kat.yuk, false, r); }); if (A.az && !hedef) t = CAK - .3; ciz();
      },
      /* Bulutun içi açılınca sahne baştan oynar. Hareketi azaltılmış bilgisayarda kendi kendine dönmez: Devam bir tur oynatır, şimşek çakınca durur */
      git: function (k, canli) { var y = k ? 1 : 0; if (canli && k < 2) say = 0; if (canli && k === 1) { t = 0; goster = 0; } else if (!canli || !k) goster = y; hedef = y; if (A.az) { if (!k) t = CAK - .3; else if (!canli) t = SON; } ciz(); },
      olc: function () { var z = t % TUR, yr = function (g) { var m = /translate\(([-\d.]+) ([-\d.]+)/.exec(g.getAttribute('transform')); return [+m[1], +m[2]]; }; return { z: z, simsek: kat.simsek.style.display === 'none' ? 0 : +kat.simsek.getAttribute('opacity'), art: [].slice.call(kat.yuk.children).filter(function (g) { var c = g.firstChild; return c && c.tagName === 'circle' && c.getAttribute('fill') === R.kirmizi; }).map(yr), eksi: yer.D.map(function (d) { return yr(d.e); }).concat(AG.map(function (a) { return yr(a.eksi); })), bulut: IC.map(function (q) { return { tc: q.tc, k: yr(q.kucuk), b: yr(q.buyuk), art: yr(q.art), eksi: yr(q.eksi) }; }), rk: Q.rk, rb: Q.rb, zem: Q.zem }; },
      kare: function (dt) { var o; if (hedef && goster < 1) goster = Math.min(1, goster + dt * 2.4); if (A.az) { if (!hedef || t >= SON) return; o = t; t = Math.min(SON, t + dt); gurle(o); V.bz += dt; return ciz(); } o = t % TUR; t += dt; gurle(o); if (t > 9 * TUR) t -= 6 * TUR; V.bz += dt; ciz(); }
    };
  });

  /* ---- 8 ve 10. Kendi yük oyununu kur: üstten bakılan masa. Çakılı artı ve eksiler, yüklü ya da yüksüz top, atış, duvar, kale.
     Masa her ekranda 14'e 5 birimdir, yalnız ölçek değişir. Kuvvet uzaklığın karesiyle azalır (Coulomb); top iletken bir küredir, yaklaşınca içindeki yükler kayar: yüksüz top da yakındaki yüke azıcık çekilir.
     Hareket hız Verlet yöntemiyle, saniyenin 480'de biri adımlarla yürür; sonuç bilgisayarın hızına bağlı değildir ---- */
  var W = 14, H = 5, RT = .34, RY = .42, KD = .14, GX = 12.9, GB = 13.84, GH = 1, GUC = 8, ALF = RT * RT * RT, UZ = [0, .9, 1.5], IS = [0, 1, -1], ADIM = 1 / 480, YAV = .9, OK0 = 1.1, OKB = .4, EN = 6;
  function duvarUc(D) { var a = D.da * PI / 12, b = UZ[D.duvar], c = Math.cos(a) * b, s = Math.sin(a) * b; return [D.dx - c, D.dy - s, D.dx + c, D.dy + s]; }
  function yakin(p, x, y) { var u = p[2] - p[0], v = p[3] - p[1], L = u * u + v * v, k = L ? sinir(((x - p[0]) * u + (y - p[1]) * v) / L, 0, 1) : 0; return [p[0] + u * k, p[1] + v * k]; }
  function uzak(p, x, y) { var n = yakin(p, x, y); return Math.hypot(x - n[0], y - n[1]); }
  function kaleUc(D) { return [[GX, D.kale - GH, GB, D.kale - GH], [GX, D.kale + GH, GB, D.kale + GH], [GB, D.kale - GH, GB, D.kale + GH]]; }
  function kuvvet(Y, x, y, q) {
    var ex = 0, ey = 0, a = 0, b = 0, c = 0, i; for (i = 0; i < Y.length; i++) { var p = Y[i]; if (!p.s) continue; var dx = x - p.x, dy = y - p.y, r2 = Math.max(.45, dx * dx + dy * dy), r = Math.sqrt(r2), k = p.s * p.b / (r2 * r), m = 3 * k / r2; ex += k * dx; ey += k * dy; a += k - m * dx * dx; b -= m * dx * dy; c += k - m * dy * dy; }
    return [GUC * (q * ex + ALF * (a * ex + b * ey)), GUC * (q * ey + ALF * (b * ex + c * ey))];
  }
  /* hal: 1 masada, 2 kalede, 3 kenardan düştü. D.yx, D.yy oyun sürerken değişirse yük oraya el hızıyla kayar ve topu önüne katabilir */
  function Oyun(D) {
    var O = { x: D.bx, y: D.by, vx: D.ax, vy: D.ay, hal: 1, t: 0, sure: 0, degdi: -1, Y: [] }, q = IS[D.top], art = 0, F, i;
    for (i = 0; i < D.yt.length; i++) O.Y.push({ x: D.yx[i], y: D.yy[i], s: IS[D.yt[i]], b: 1, u: 0, v: 0 });
    function f() { F = kuvvet(O.Y, O.x, O.y, q); } f();
    function carp(nx, ny, d, e, u, v) { var g = (O.vx - u) * nx + (O.vy - v) * ny; O.x += nx * d; O.y += ny * d; if (g < 0) { g *= g > -.3 ? 1 : 1 + e; O.vx -= g * nx; O.vy -= g * ny; } }
    function engel(p, r, e) { var n = yakin(p, O.x, O.y), dx = O.x - n[0], dy = O.y - n[1], d = Math.hypot(dx, dy) || 1e-9; if (d < r + RT) { carp(dx / d, dy / d, r + RT - d, e, 0, 0); return true; } return false; }
    function adim(h) {
      var i, p, s, dx, dy, d, L, sur; O.t += h; if (O.hal === 3) { O.x += O.vx * h; O.y += O.vy * h; O.sure += h; return; }
      for (i = 0; i < O.Y.length; i++) { p = O.Y[i]; s = IS[D.yt[i]]; if (s !== p.s) { if (!p.s || !s) { p.b = 0; p.x = D.yx[i]; p.y = D.yy[i]; } p.s = s; } if (!s) continue; p.b = Math.min(1, p.b + h * 4); dx = D.yx[i] - p.x; dy = D.yy[i] - p.y; d = Math.hypot(dx, dy); L = Math.min(1, 9 * h / (d || 1)); p.u = dx * L / h; p.v = dy * L / h; p.x += dx * L; p.y += dy * L; }
      if (O.hal === 2) { O.sure += h; O.vx -= 5 * O.vx * h; O.vy -= 5 * O.vy * h; O.x += O.vx * h; O.y += O.vy * h; }
      else {
        O.vx += F[0] * h / 2; O.vy += F[1] * h / 2; O.x += O.vx * h; O.y += O.vy * h; f(); O.vx += F[0] * h / 2; O.vy += F[1] * h / 2;
        if (D.masa) { sur = Math.hypot(O.vx, O.vy); L = YAV * h; if (sur <= L && Math.hypot(F[0], F[1]) <= YAV) O.vx = O.vy = 0; else if (sur > 0) { L = Math.min(1, L / sur); O.vx -= O.vx * L; O.vy -= O.vy * L; } }
      }
      sur = Math.hypot(O.vx, O.vy); if (sur > 16) { O.vx *= 16 / sur; O.vy *= 16 / sur; }
      O.degdi = -1; for (i = 0; i < O.Y.length; i++) { p = O.Y[i]; if (!p.s) continue; dx = O.x - p.x; dy = O.y - p.y; d = Math.hypot(dx, dy) || 1e-9; L = (RY + RT) * p.b; if (d < L + .004) O.degdi = i; if (d < L) { dx /= d; dy /= d; carp(dx, dy, L - d, .35, p.u, p.v); s = O.vx * dx + O.vy * dy; L = 1 - 2.5 * h; O.vx = s * dx + (O.vx - s * dx) * L; O.vy = s * dy + (O.vy - s * dy) * L; } }
      var takildi = D.duvar && engel(duvarUc(D), KD, .85); L = kaleUc(D); for (i = 0; i < 3; i++) if (engel(L[i], .06, O.hal === 2 ? .2 : .6)) takildi = true;
      for (i = 0; i < O.Y.length; i++) { p = O.Y[i]; if (!p.s || !(takildi || p.u || p.v)) continue; dx = p.x - O.x; dy = p.y - O.y; d = Math.hypot(dx, dy) || 1e-9; L = (RY + RT) * p.b - d; if (L > 0) { p.x += dx / d * L; p.y += dy / d * L; } }          // top, itilen yük ile duvarın ya da başka bir yükün arasında kaldıysa geri çekilen yüktür
      if (O.hal === 1 && O.x > GX + .12 && O.x < GB && Math.abs(O.y - D.kale) < GH) { O.hal = 2; O.sure = 0; } else if (O.x < 0 || O.x > W || O.y < 0 || O.y > H) { O.hal = 3; O.sure = 0; }
    }
    O.kuvvet = function () { return F; }; O.ilerle = function (dt, iz) { art += dt; while (art >= ADIM - 1e-12) { art -= ADIM; adim(ADIM); if (iz && O.hal < 3) iz(O.x, O.y); } }; return O;
  }

  /* gidilen yol: parça parça çizilir, çok uzayınca en eskisi solup gider */
  function Iz(ust, renk, w) {
    var L = [], px, py, I = {}; I.ekle = function (x, y) {
      if (px !== undefined && Math.hypot(x - px, y - py) < .05) return; var p = L[L.length - 1]; if (!p || p.n > 60) { p = { n: 0, d: 'M' + (px === undefined ? x : px).toFixed(2) + ' ' + (py === undefined ? y : py).toFixed(2), e: A.cizgi(ust, '', w, renk) }; L.push(p); if (L.length > 10) L.shift().e.remove(); L.forEach(function (q, i) { ver(q.e, { opacity: L.length < 10 ? 1 : (.15 + .85 * Math.min(1, i / 4)).toFixed(2) }); }); }
      p.d += 'L' + x.toFixed(2) + ' ' + y.toFixed(2); p.n++; px = x; py = y;
    };
    I.ciz = function () { var p = L[L.length - 1]; if (p) ver(p.e, { d: p.d }); }; I.yol = function () { return L.map(function (p) { return p.d; }).join(''); }; I.sil = function () { L.forEach(function (p) { p.e.remove(); }); L = []; px = py = undefined; }; return I;
  }
  /* bir noktanın çevresindeki boş yerler, yakından uzağa: üst üste gelmesin diye sürüklenen şey en yakın boş yere oturur */
  var CEVRE = []; (function () { for (var i = -24; i <= 24; i++) for (var j = -24; j <= 24; j++) CEVRE.push([i / 10, j / 10, Math.hypot(i, j)]); CEVRE.sort(function (a, b) { return a[2] - b[2]; }); })();
  function bosYer(x, y, uygun) { x = Math.round(x * 10) / 10; y = Math.round(y * 10) / 10; for (var i = 0; i < CEVRE.length; i++) { var a = Math.round((x + CEVRE[i][0]) * 10) / 10, b = Math.round((y + CEVRE[i][1]) * 10) / 10; if (uygun(a, b)) return [a, b]; } return null; }

  function yukUygun(D, i, x, y) {
    if (x < .5 || x > W - .5 || y < .5 || y > H - .5 || Math.hypot(x - D.bx, y - D.by) < RY + RT + .08) return false; if (x > GX - RY - .1 && Math.abs(y - D.kale) < GH + RY + .1) return false; if (D.duvar && uzak(duvarUc(D), x, y) < RY + KD + .05) return false;
    for (var j = 0; j < D.yt.length; j++) if (j !== i && D.yt[j] && Math.hypot(x - D.yx[j], y - D.yy[j]) < 2 * RY + .05) return false; return true;
  }
  function topUygun(D, x, y) { if (x < .5 || x > 12 || y < .5 || y > H - .5 || (D.duvar && uzak(duvarUc(D), x, y) < RT + KD + .05)) return false; for (var j = 0; j < D.yt.length; j++) if (D.yt[j] && Math.hypot(x - D.yx[j], y - D.yy[j]) < RY + RT + .08) return false; return true; }
  function duvarUygun(D, x, y, a, b) {
    var p = duvarUc({ dx: x, dy: y, da: a, duvar: b === undefined ? D.duvar : b }), j; if (x < .5 || x > 12.5 || y < .3 || y > H - .3 || Math.min(p[0], p[2]) < .3 || Math.max(p[0], p[2]) > GX - .7 || Math.min(p[1], p[3]) < .2 || Math.max(p[1], p[3]) > H - .2 || uzak(p, D.bx, D.by) < RT + KD + .05) return false;
    for (j = 0; j < D.yt.length; j++) if (D.yt[j] && uzak(p, D.yx[j], D.yy[j]) < RY + KD + .05) return false; return true;
  }
  function kaleUygun(D, k) { if (k < 1.1 || k > H - 1.1) return false; for (var j = 0; j < D.yt.length; j++) if (D.yt[j] && D.yx[j] > GX - RY - .1 && Math.abs(D.yy[j] - k) < GH + RY + .1) return false; return true; }

  A.deneme({
    ad: 'Üstten bakılan masa: top, çakılı yükler, duvar ve kale', bas: 'Bırak',
    sorular: ['Kendi yük oyununu kur. Kurcala, bak ne oluyor.', 'Hiç atmadan gol olsun. Kaç yol bulursun?', 'Duvarın arkasından dolaşıp gol olsun. Olur mu?', 'Top bir yükün çevresinde dönsün. Olur mu?', 'Arkadaşına masa kur: Top nereye gider?'],
    kur: { bx: 2.4, by: 3.2, top: 2, ax: 3.6, ay: .4, yt: [1, 2, 0, 0, 0, 0], yx: [6.6, 9.4, 1, 1, 1, 1], yy: [1.2, 3.8, 1, 1, 1, 1], duvar: 0, dx: 7.4, dy: 1.9, da: 6, kale: 2.5, masa: 0, ok: 0 },
    kod: [['bx', .5, 12, .1], ['by', .5, 4.5, .1], ['top', 0, 2, 1], ['ax', -6, 6, .1], ['ay', -6, 6, .1], ['yt', 0, 2, 1, 6], ['yx', .5, 13.5, .1, 6], ['yy', .5, 4.5, .1, 6], ['duvar', 0, 2, 1], ['dx', .5, 12.5, .1], ['dy', .3, 4.7, .1], ['da', 0, 11, 1], ['kale', 1.1, 3.9, .1], ['masa', 0, 1, 1], ['ok', 0, 1, 1]],
    ayar: [{ ad: 'Top', k: 'top', sec: ['yüksüz', 'artı', 'eksi'] }, { ad: 'Duvar', k: 'duvar', sec: ['yok', 'kısa', 'uzun'] }, { ad: 'Masa', k: 'masa', sec: ['kaygan', 'keçeli'] }, { ad: 'Oklar', k: 'ok' }],
    kipirda: function (T) { return function (k) { T.sahne.kip = k; T.sahne.ciz(); }; },          // tepsideki yükler masaya doğru uzanır: tutulabildikleri görülsün
    sahne: function (T) {
      var D = T.D, G, svg, O = null, kat = {}, S = T.sahne = { kip: 0 }, iz, onceki = '', son = null, bek = 0, istek = null, yonu = [1, 0], ucu = 1, elde = null, tusu = '', alanD = '', doku = '';
      var X = function (x) { return G.x + x * G.s; }, Y = function (y) { return G.y + y * G.s; }, M = function (x, y) { return [(x - G.x) / G.s, (y - G.y) / G.s]; };
      function kay(d) { return tusu === 'ArrowUp' ? [0, -.2] : tusu === 'ArrowDown' ? [0, .2] : [d * .2, 0]; }          // klavyede dört yön
      /* atış oku: ucu masadan taşmasın. istek: çocuğun çektiği ok; top kenara yaklaşınca kısalır, uzaklaşınca geri uzar */
      function okSigdir() {
        var v = Math.hypot(istek[0], istek[1]), u = v ? [istek[0] / v, istek[1] / v] : yonu, L = 99, sg = function (a) { return Math.min(a[0] > 0 ? (W - .1 - D.bx) / a[0] : a[0] < 0 ? (.1 - D.bx) / a[0] : 99, a[1] > 0 ? (H - .1 - D.by) / a[1] : a[1] < 0 ? (.1 - D.by) / a[1] : 99); }; L = sg(u);
        v = Math.min(v, Math.max(0, (L - OK0) / OKB)); if (v < .35) v = 0; T.koy('ax', u[0] * v); T.koy('ay', u[1] * v); if (v) yonu = u; else if (sg(yonu) < OK0) { var a = Math.atan2(yonu[1], yonu[0]), i; for (i = 1; i < 25; i++) { var b = a + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * PI / 12; if (sg([Math.cos(b), Math.sin(b)]) >= OK0) { yonu = [Math.cos(b), Math.sin(b)]; break; } } }
      }
      S.degis = function (k) { if (!k) { istek = null; onceki = ''; } if (!istek) istek = [D.ax, D.ay]; if (k === 'duvar' && D.duvar && !duvarUygun(D, D.dx, D.dy, D.da)) { var p = null, a = D.da, i; for (i = 0; i < 12 && !p; i++) p = bosYer(D.dx, D.dy, function (x, y) { return duvarUygun(D, x, y, (a + i) % 12); }); if (p) { D.da = (a + i - 1) % 12; T.koy('dx', p[0]); T.koy('dy', p[1]); } else D.duvar = 0; } okSigdir(); };
      S.denetle = function (E) { for (var i = 0; i < 6; i++) if (E.yt[i] && !yukUygun(E, i, E.yx[i], E.yy[i])) return false; return topUygun(E, E.bx, E.by) && kaleUygun(E, E.kale) && (!E.duvar || duvarUygun(E, E.dx, E.dy, E.da)); };

      /* ---- yük taşımak: tepsiye geri götürülen yük kalkar. Oyun sürerken de taşınabilir ---- */
      function yukDegisti() { if (T.gidiyor) S.ciz(); else T.degisti('yuk'); }
      function gotur(i, tip, x, y) {
        elde = { i: i, tip: tip, x: x, y: y, dis: x < -.15 }; if (!elde.dis) { x = sinir(x, .5, W - .5); y = sinir(y, .5, H - .5); } if (elde.dis) { if (D.yt[i]) { D.yt[i] = 0; return yukDegisti(); } return S.ciz(); }
        var p = bosYer(x, y, function (a, b) { return yukUygun(D, i, a, b); }); if (!p) return S.ciz(); D.yt[i] = tip; T.koy('yx', p[0], i); T.koy('yy', p[1], i); yukDegisti();
      }
      function birak() { if (elde) { elde = null; S.ciz(); } }
      function ekle(tip) { var i = D.yt.indexOf(0), p; if (i < 0) return; p = bosYer(5 + (i * 2.3) % 6, i % 2 ? 1 : 4, function (a, b) { return yukUygun(D, i, a, b); }); if (p) { T.koy('yx', p[0], i); T.koy('yy', p[1], i); D.yt[i] = tip; yukDegisti(); } }
      function dokun(g, f) { var cekti = true, kim = null; g.addEventListener('pointerdown', function (e) { if (kim === null) { kim = e.pointerId; cekti = false; } }); g.addEventListener('pointercancel', function () { kim = null; cekti = true; }); g.addEventListener('pointerup', function (e) { if (e.pointerId !== kim) return; kim = null; if (!cekti) { cekti = true; T.kipBitir(); f(); } }); return function () { cekti = true; }; }          // kısa dokunuş

      S.boy = function (g, s) {
        elde = null; G = g; if (!svg) s.addEventListener('keydown', function (e) { tusu = e.key; }, true); svg = s; doku = ''; var sag = T.kilitli('kale') ? 10 : 2 * G.r + 12, kn = 14, s1 = (G.h - 12) / (H + .1), tp = Math.max(56, 1.3 * s1); G.s = Math.min(s1, (G.en - tp - kn - sag - 30) / W); tp = Math.max(56, 1.3 * G.s); G.tp = tp; G.x = (G.en - tp - kn - sag - W * G.s) / 2 + tp + kn; G.y = (G.h - 6 - H * G.s) / 2; var u = G.s, w = G.ince ? 3 : 4.5; G.w = w;
        el('rect', { x: X(0), y: Y(0) + 7, width: W * u, height: H * u, rx: 12, fill: '#8C9BB5', stroke: R.ink, 'stroke-width': w }, svg); kat.masa = el('rect', { x: X(0), y: Y(0), width: W * u, height: H * u, rx: 12, stroke: R.ink, 'stroke-width': w }, svg); kat.doku = A.cizgi(svg, '', G.ince ? 2 : 3); kat.alan = A.cizgi(svg, '', G.ince ? 1.8 : 3, '#D79A00'); ver(kat.alan, { opacity: .8 });
        var dun = el('g', { transform: 'translate(' + G.x + ' ' + G.y + ') scale(' + u + ')' }, svg); kat.onceki = A.cizgi(dun, '', .07, '#B4C0D4'); iz = Iz(el('g', {}, dun), '#6B7EA6', .08); kat.bas = el('circle', { r: RT * u, fill: 'none', stroke: '#8C9BB5', 'stroke-width': w * .6, 'stroke-dasharray': '5 5' }, svg);
        /* kale: ağ ve üç yanı */
        kat.kale = el('g', {}, svg); el('rect', { x: (GX - 12.9) * u, y: -GH * u, width: (GB - GX) * u, height: 2 * GH * u, fill: '#fff' }, kat.kale); var d = '', i; for (i = 1; i < 4; i++) d += 'M' + i * (GB - GX) / 4 * u + ' ' + -GH * u + 'v' + 2 * GH * u; for (i = 1; i < 8; i++) d += 'M0 ' + (-GH + i * GH / 4) * u + 'h' + (GB - GX) * u; kat.ag = A.cizgi(kat.kale, d, G.ince ? 1.2 : 2, '#B4C0D4'); A.cizgi(kat.kale, 'M0 ' + -GH * u + 'H' + (GB - GX) * u + 'V' + GH * u + 'H0', .12 * u);
        kat.duvar = el('g', {}, svg); kat.dc = [A.cizgi(kat.duvar, '', 2 * KD * u), A.cizgi(kat.duvar, '', 2 * KD * u - w * 1.7, '#C99052')];
        kat.yuk = D.yt.map(function (_, i) {
          var g = el('g', {}, svg); el('circle', { r: Math.max(RY * u + 4, 23), fill: 'transparent' }, g); var q = { g: g, ic: el('g', {}, g), tip: -1 }, tip = 0, ox = 0, oy = 0, bit;
          T.tut(g, { ad: (i + 1) + '. yük', canli: true, al: function (x, y) { bit(); tip = D.yt[i] || tip; var p = M(x, y); ox = x || y ? D.yx[i] - p[0] : 0; oy = x || y ? D.yy[i] - p[1] : 0; }, cek: function (x, y) { var p = M(x, y); gotur(i, tip, p[0] + ox, p[1] + oy); }, tus: function (d) { var k = kay(d); tip = D.yt[i] || tip; gotur(i, tip, D.yx[i] + k[0], D.yy[i] + k[1]); }, koy: birak }); bit = dokun(g, function () { if (D.yt[i]) { D.yt[i] = 3 - D.yt[i]; yukDegisti(); } }); return q;
        });
        kat.at = A.ok(svg, ATIS, sinir(.17 * u, 7, 14)); kat.atCizgi = A.cizgi(svg, '', G.ince ? 2 : 3, '#8C9BB5'); ver(kat.atCizgi, { 'stroke-dasharray': '1 7' }); kat.top = el('g', {}, svg); el('circle', { r: Math.max(RT * u + 4, 23), fill: 'transparent' }, kat.top); kat.tg = el('g', {}, kat.top); kat.tt = -1; kat.kuv = A.ok(svg, R.sari, sinir(.13 * u, 5.5, 11)); kat.kuv.g.style.pointerEvents = 'none'; kat.at.g.style.pointerEvents = 'none';
        if (!T.kilitli('top')) T.tut(kat.top, { ad: 'Top', cek: function (x, y) { var p = M(x, y); topKoy(p[0], p[1]); }, tus: function (d) { var k = kay(d); topKoy(D.bx + k[0], D.by + k[1]); } });
        function topKoy(x, y) { var p = bosYer(x, y, function (a, b) { return topUygun(D, a, b); }); if (!p) return; T.koy('bx', p[0]); T.koy('by', p[1]); T.degisti('bx'); }
        kat.ad = A.yazi(svg, 0, 0, 'atış', { b: G.yazi, k: 700 }); kat.ad.style.pointerEvents = 'none';
        if (!T.kilitli('atis')) kat.hat = T.tutamak(svg, { yon: 'her', ad: 'Atış', r: G.r * .86, cek: function (x, y) { var p = M(x, y), dx = p[0] - D.bx, dy = p[1] - D.by, L = Math.hypot(dx, dy) || 1, v = Math.min(EN, (L - OK0) / OKB); yonu = [dx / L, dy / L]; istek = v < .35 ? [0, 0] : [dx / L * v, dy / L * v]; T.degisti('ax'); }, tus: function (d) { var k = kay(d); istek = [D.ax + k[0] * 1.5, D.ay + k[1] * 1.5]; T.degisti('ax'); } });
        if (!T.kilitli('duvar')) {
          kat.dm = T.tutamak(svg, { yon: 'her', ad: 'Duvar', r: G.r * .8, cek: function (x, y) { var p = M(x, y); duvarKoy(p[0], p[1]); }, tus: function (d) { var k = kay(d); duvarKoy(D.dx + k[0], D.dy + k[1]); } });
          kat.dd = T.tutamak(svg, { yon: 'don', ad: 'Duvarın yönü', r: G.r * .8, cek: function (x, y) { var p = M(x, y), a = Math.atan2(p[1] - D.dy, p[0] - D.dx), n = Math.round(a / PI * 12); ucu = Math.cos(a - (((n % 12) + 12) % 12) * PI / 12) < 0 ? -1 : 1; cevir(((n % 12) + 12) % 12); }, tus: function (d) { cevir((D.da + d + 12) % 12); } });
        }
        function duvarKoy(x, y) { var p = bosYer(x, y, function (a, b) { return duvarUygun(D, a, b, D.da); }); if (!p) return; T.koy('dx', p[0]); T.koy('dy', p[1]); T.degisti('dx'); }
        function cevir(a) { if (a === D.da) return; var p = bosYer(D.dx, D.dy, function (x, y) { return Math.hypot(x - D.dx, y - D.dy) < 1 && duvarUygun(D, x, y, a); }); if (!p) return; T.koy('dx', p[0]); T.koy('dy', p[1]); T.koy('da', a); T.degisti('dx'); }
        if (!T.kilitli('kale')) kat.kt = T.tutamak(svg, { yon: 'dikey', ad: 'Kale', r: G.r * .86, cek: function (x, y) { kaleKoy(M(x, y)[1]); }, tus: function (d) { kaleKoy(D.kale - d * .2); } });
        function kaleKoy(y) { for (var i = 0, a; i < 30; i++) { a = Math.round((y + (i % 2 ? 1 : -1) * Math.ceil(i / 2) / 10) * 10) / 10; if (kaleUygun(D, a)) { T.koy('kale', a); T.degisti('kale'); return; } } }
        /* tepsi: tutup masaya çekilir ya da yalnız dokunulur */
        var tx = G.x - kn - tp, th = Math.min(H * u, tp * 2.25), ty = Y(H / 2) - th / 2; kat.tepsi = A.kutu(svg, tx, ty, tp, th, 14, '#fff', w * .8); ver(kat.tepsi, { stroke: '#8C9BB5' }); kat.kay = [1, 2].map(function (tip) {
          var g = el('g', {}, svg), yv = -1, y0 = ty + th * (tip === 1 ? .27 : .73), bit; el('circle', { r: Math.max(RY * u + 6, 25), fill: 'transparent' }, g); isaret(g, tip === 1, RY * u);
          T.tut(g, { ad: tip === 1 ? 'Artı yük ekle' : 'Eksi yük ekle', canli: true, al: function (x, y) { if (x || y) bit(); yv = D.yt.indexOf(0); }, cek: function (x, y) { if (yv < 0) return; var p = M(x, y); gotur(yv, tip, p[0], p[1]); }, tus: function () {}, koy: function () { if (yv < 0) ekle(tip); yv = -1; birak(); } }); bit = dokun(g, function () { ekle(tip); }); return { g: g, x: tx + tp / 2, y: y0 };
        });
        kat.hayal = [1, 2].map(function (tip) { var g = el('g', { opacity: .75 }, svg); isaret(g, tip === 1, RY * u); g.style.pointerEvents = 'none'; return g; }); if (!istek) istek = [D.ax, D.ay]; if (Math.hypot(D.ax, D.ay) > .1) { var vv = Math.hypot(D.ax, D.ay); yonu = [D.ax / vv, D.ay / vv]; } alanD = '';
      };

      function masaCiz() {
        if (doku === 'm' + D.masa) return; doku = 'm' + D.masa; ver(kat.masa, { fill: D.masa ? '#C9DFC9' : '#EAF2FB' }); var u = G.s, d = '', r = rasgele(5), i; if (D.masa) { for (i = 0; i < 150; i++) d += 'M' + (X(.2 + r() * (W - .4))).toFixed(1) + ' ' + (Y(.2 + r() * (H - .4))).toFixed(1) + 'h.1'; } else [[1.2, .9], [5.4, 3.6], [9.3, 1.2], [3.6, 4.3], [11.4, 4.2]].forEach(function (p) { d += 'M' + X(p[0]) + ' ' + Y(p[1]) + 'l' + .5 * u + ' ' + -.5 * u + 'M' + X(p[0] + .3) + ' ' + Y(p[1] + .1) + 'l' + .35 * u + ' ' + -.35 * u; }); ver(kat.doku, { d: d, stroke: D.masa ? '#A9C8AA' : '#fff' });
      }
      /* topun masanın her yerinde ne yana itileceği */
      function alanCiz(Yk) {
        var d = '', i, j, u = G.s, F, m, L; if (D.ok) for (i = 0; i < 14; i++) for (j = 0; j < 5; j++) { var x = i + .5, y = j + .5, bos = true; Yk.forEach(function (p) { if (p.s && Math.hypot(p.x - x, p.y - y) < RY + .12) bos = false; }); if (!bos) continue; F = kuvvet(Yk, x, y, IS[D.top]); m = Math.hypot(F[0], F[1]); L = .74 * m / (m + 1.1); if (L < .05) continue; var c = F[0] / m, s = F[1] / m, h = Math.min(.17, L * .45), a = [X(x - c * L / 2), Y(y - s * L / 2)], b = [X(x + c * L / 2), Y(y + s * L / 2)]; d += 'M' + a[0].toFixed(1) + ' ' + a[1].toFixed(1) + 'L' + b[0].toFixed(1) + ' ' + b[1].toFixed(1) + 'M' + (b[0] - (c + s * .75) * h * u).toFixed(1) + ' ' + (b[1] - (s - c * .75) * h * u).toFixed(1) + 'L' + b[0].toFixed(1) + ' ' + b[1].toFixed(1) + 'L' + (b[0] - (c - s * .75) * h * u).toFixed(1) + ' ' + (b[1] - (s + c * .75) * h * u).toFixed(1); }
        if (d !== alanD) { alanD = d; ver(kat.alan, { d: d }); }
      }
      S.hazir = function () { if (O && O.t > .05) onceki = iz.yol(); if (iz) iz.sil(); O = Oyun(D); bek = 0; son = null; ver(kat.onceki, { d: onceki }); masaCiz(); kat.kur = true; };
      S.basla = function () { O = Oyun(D); }; S.yer = function () { return { x: O.x, y: O.y, vx: O.vx, vy: O.vy, hal: O.hal, t: O.t, degdi: O.degdi, Y: O.Y, F: O.kuvvet() }; }; S.kat = function () { return kat; };
      S.ciz = function () {
        var u = G.s, git = T.gidiyor, i, p, tut = !git; if (!git) for (i = 0; i < 6; i++) { p = O.Y[i]; p.x = D.yx[i]; p.y = D.yy[i]; p.s = IS[D.yt[i]]; p.b = 1; }
        alanCiz(O.Y); kat.yuk.forEach(function (q, i) { var y = O.Y[i], t = D.yt[i], b = y.b, e = elde && elde.i === i; q.g.style.display = t ? '' : 'none'; if (!t) return; if (q.tip !== t) { q.tip = t; q.ic.textContent = ''; isaret(q.ic, t === 1, RY * u); } koy(q.g, X(y.x), Y(y.y)); ver(q.ic, { transform: 'scale(' + ((.35 + .65 * b) * (e ? 1.08 : 1)).toFixed(3) + ')' }); });
        kat.hayal.forEach(function (g, n) { var v = elde && elde.dis && elde.tip === n + 1; g.style.display = v ? '' : 'none'; if (v) koy(g, X(elde.x), Y(elde.y)); });
        var dolu = D.yt.indexOf(0) < 0; kat.kay.forEach(function (k, n) { koy(k.g, k.x + S.kip * (n ? .9 : .6) * u, k.y); ver(k.g, { opacity: dolu ? .3 : 1 }); });
        kat.kale.setAttribute('transform', 'translate(' + X(GX) + ' ' + Y(D.kale) + ')'); if (kat.kt) kat.kt.yer(X(W) + G.r + 6, Y(D.kale)); kat.duvar.style.display = D.duvar ? '' : 'none'; if (D.duvar) { p = duvarUc(D); kat.dc.forEach(function (c) { ver(c, { d: 'M' + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1) + 'L' + X(p[2]).toFixed(1) + ' ' + Y(p[3]).toFixed(1) }); }); }
        if (kat.dm) { kat.dm.g.style.display = kat.dd.g.style.display = D.duvar ? '' : 'none'; if (D.duvar) { kat.dm.yer(X(D.dx), Y(D.dy)); var a = D.da * PI / 12, uz = UZ[D.duvar] + .12 + G.r * .8 / u, ux, uy; [ucu, -ucu].some(function (n) { ux = D.dx + Math.cos(a) * uz * n; uy = D.dy + Math.sin(a) * uz * n; var iy = ux > .2 && ux < W - .2 && uy > .15 && uy < H - .15; if (iy) ucu = n; return iy; }); kat.dd.yer(X(ux), Y(uy)); } }
        /* top */
        if (kat.tt !== D.top) { kat.tt = D.top; kat.tg.textContent = ''; var r = RT * u, c = ['#8C9BB5', R.kirmizi, R.mavi][D.top], k = r * .42; el('circle', { r: r, fill: '#fff', stroke: R.ink, 'stroke-width': Math.max(2, r * .16) }, kat.tg); el('circle', { r: r * .76, fill: 'none', stroke: c, 'stroke-width': r * .2 }, kat.tg); if (D.top) A.cizgi(kat.tg, 'M' + -k + ' 0H' + k + (D.top === 1 ? 'M0 ' + -k + 'V' + k : ''), r * .24, c); }
        var kc = O.hal === 3 ? Math.max(0, 1 - O.sure / .38) : 1, bx = X(O.x), by = Y(O.y); koy(kat.top, bx, by); ver(kat.tg, { transform: 'scale(' + (.25 + .75 * kc).toFixed(3) + ')', opacity: kc.toFixed(3) }); koy(kat.bas, X(D.bx), Y(D.by)); kat.bas.style.display = git ? '' : 'none';
        var F = O.kuvvet(); if (!git) F = kuvvet(O.Y, D.bx, D.by, IS[D.top]); var m = Math.hypot(F[0], F[1]), L = O.hal === 1 && m > .04 ? (.3 + 1.9 * m / (m + 3)) * u : 0, g = L ? [F[0] / m, F[1] / m] : [0, 0]; kat.kuv.ciz(bx + g[0] * RT * u * 1.05, by + g[1] * RT * u * 1.05, g[0] * L, g[1] * L);
        var v = Math.hypot(D.ax, D.ay), vu = v ? [D.ax / v, D.ay / v] : yonu, ut = (OK0 + v * OKB) * u, goster = tut && !T.kilitli('atis'); if (kat.hat) { kat.hat.g.style.display = git ? 'none' : ''; kat.hat.yer(X(D.bx) + vu[0] * ut, Y(D.by) + vu[1] * ut); } var tr = kat.hat ? G.r * .86 + 1 : 0; kat.at.ciz(X(D.bx) + vu[0] * RT * u * 1.1, Y(D.by) + vu[1] * RT * u * 1.1, goster && v ? vu[0] * (ut - tr - RT * u * 1.1) : 0, goster && v ? vu[1] * (ut - tr - RT * u * 1.1) : 0); ver(kat.atCizgi, { d: goster && !v ? 'M' + (X(D.bx) + vu[0] * (RT * u + 6)) + ' ' + (Y(D.by) + vu[1] * (RT * u + 6)) + 'L' + (X(D.bx) + vu[0] * (ut - tr - 3)) + ' ' + (Y(D.by) + vu[1] * (ut - tr - 3)) : '' });
        /* "atış" sözü okun ucunda; sarı kuvvet oku da o yana uzanıyorsa tutamağın üstünde (masanın üst kenarında altında) */
        var uo = ut + tr + G.yazi * .3, hx = X(D.bx) + vu[0] * ut, hy = Y(D.by) + vu[1] * ut, cak = L && g[0] * vu[0] + g[1] * vu[1] > .88 && L + RT * u > ut - 4; if (goster) ver(kat.ad, cak ? { x: hx.toFixed(1), y: (hy - tr - 8 - G.yazi < Y(0) ? hy + tr + 5 + G.yazi : hy - tr - 7).toFixed(1), 'text-anchor': 'middle' } : { x: (X(D.bx) + vu[0] * uo + (vu[0] >= 0 ? 4 : -4)).toFixed(1), y: (Y(D.by) + vu[1] * uo + G.yazi * .35).toFixed(1), 'text-anchor': vu[0] >= 0 ? 'start' : 'end' }); kat.ad.style.display = goster ? '' : 'none';
        iz.ciz();
      };
      S.kare = function (dt) {
        if (!T.gidiyor || !O) return; O.ilerle(dt, iz.ekle); if (O.hal !== son) { son = O.hal; if (son === 2) T.soyle('Top kaleye girdi.'); if (son === 3) T.soyle('Top masadan düştü.'); } S.ciz(); if (O.hal === 3 && O.sure > 1.3 && !elde) T.hazir();
      };
      return S;
    }
  }, { gorev: { soru: 'Topa dokunmadan kaleye nasıl sokarsın?', kur: { bx: 2.4, by: 3.4, ax: 0, ay: 0, yt: [2, 0, 0, 0, 0, 0], yx: [1.2, 1, 1, 1, 1, 1], yy: [3.7, 1, 1, 1, 1, 1], duvar: 1, dx: 7.6, dy: 3.8, da: 6, kale: 3.1 }, kilit: ['top', 'atis', 'duvar', 'kale'] } });

  $('#phet').onclick = function () { A.ac({ baslik: 'PhET: Balonlar ve Durgun Elektrik', phet: 'https://phet.colorado.edu/sims/html/balloons-and-static-electricity/latest/balloons-and-static-electricity_tr.html' }); };
  A.basla({ dosya: '__AD__', yol: ['Giriş', 'Kavramlar', 'Deney', 'Tartışma'] });
})();

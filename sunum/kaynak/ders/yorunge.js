/* Kütle çekimi ve yörünge: slaytların sahneleri. Yerleri ve sözleri ders/yorunge.html içinde.
   Hesap her ekranda aynıdır: Uzunluk birimi orta boy gezegenin yarıçapı, çekim uzaklığın karesiyle azalır (a = GM / r2). y aşağı doğru artar.
   Renkler: sarı ok hız, mavi ok çekim. Açık iz gidilen yol, soluk iz bir önceki atış. */
(function () {
  'use strict';
  var A = window.Sunum, R = A.renk, el = A.el, ver = A.ver, $ = A.$, PI = Math.PI;
  var GECE = '#1B2544', IZ = '#DCE6FA', ESKI = '#5A6BA3', GM = 24, H = 1 / 480;
  var KUT = [.5, 1, 2], YAR = [.79, 1, 1.26], IKI = [null, { m: .15, r: .53 }, { m: 1, r: 1 }];        // eş yoğunluk: kütle iki katına çıkınca yarıçap küp kök iki katı olur
  var HAVA = 1.7, SUR = .03, UZAK = 18, GERI = 45, OKB = .55;                                       // havanın kalınlığı ve direnci; kaçan uydunun ve geri gelecek uydunun izlendiği en uzak yer; birim hızın okta kapladığı uzunluk
  var SOZ = { 'kaçtı': 'kaçtı, geri gelmez', 'uzaklaştı': 'uzaklaştı, geri gelecek' };
  var resim = function (kok) { return $('.resim svg', kok); };

  /* ---- hesap: enerjiyi koruyan adım (leapfrog), her zaman saniyede 480 adım. C: gök cisimleri {x, y, m, r}, yerlerinde durur ---- */
  function cekim(C, x, y) { var ax = 0, ay = 0, i, c, dx, dy, r2, k; for (i = 0; i < C.length; i++) { c = C[i]; dx = x - c.x; dy = y - c.y; r2 = Math.max(.04, dx * dx + dy * dy); k = -GM * c.m / (r2 * Math.sqrt(r2)); ax += k * dx; ay += k * dy; } return { x: ax, y: ay, b: Math.hypot(ax, ay) }; }
  function Uydu(x, y, vx, vy, C, o) {
    o = o || {}; var U = { x: x, y: y, vx: vx, vy: vy, t: 0, don: C.map(function () { return 0; }), bitti: null, kacti: false }, art = 0, cap = o.cap || .08, a = cekim(C, x, y), aci = C.map(function (c) { return Math.atan2(y - c.y, x - c.x); });
    function adim() {
      U.vx += a.x * H / 2; U.vy += a.y * H / 2; U.x += U.vx * H; U.y += U.vy * H; a = cekim(C, U.x, U.y); U.vx += a.x * H / 2; U.vy += a.y * H / 2; U.t += H;
      if (o.hava) { var q = 1 - (Math.hypot(U.x - C[0].x, U.y - C[0].y) - C[0].r) / HAVA; if (q > 0) { q = Math.exp(-SUR * q * q * Math.hypot(U.vx, U.vy) * H); U.vx *= q; U.vy *= q; } }
      for (var i = 0; i < C.length; i++) {
        var c = C[i], dx = U.x - c.x, dy = U.y - c.y, r = Math.hypot(dx, dy), n = Math.atan2(dy, dx), d = n - aci[i]; if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; aci[i] = n; U.don[i] += d;
        if (r <= c.r + cap) { U.x = c.x + dx / r * (c.r + cap); U.y = c.y + dy / r * (c.r + cap); U.bitti = 'yer'; U.nerede = i; U.c = c; U.vx = U.vy = 0; return; }
      }
      if (!U.kacti) { var uz = Math.hypot(U.x, U.y); if (uz > (o.uzak || UZAK) && U.enerji() >= 0) U.kacti = 'kaçtı'; else if (uz > (o.uzak || GERI)) U.kacti = 'uzaklaştı'; }
    }
    U.enerji = function () { var e = (U.vx * U.vx + U.vy * U.vy) / 2; C.forEach(function (c) { e -= GM * c.m / Math.hypot(U.x - c.x, U.y - c.y); }); return e; };
    U.cekim = function () { return a; };
    U.ilerle = function (dt, iz) { art += dt; while (art >= H) { art -= H; if (U.bitti) continue; adim(); if (iz) iz.ekle(U.x, U.y); } };
    return U;
  }
  /* çekim okunun boyu: büyük çekim uzun ok, ama gezegenin dibinde uzaması yavaşlar. okYeri: (x, y)'den e kadar ileride başlayan ok, çeken gezegenin öbür yanından çıkmaz */
  function cekBoy(F, en, yar) { return (en || 2.2) * F / (F + (yar || 3.4)); }
  function okYeri(C, x, y, gx, gy, e) { var en = 99; C.forEach(function (c) { var dx = c.x - x, dy = c.y - y, p = dx * gx + dy * gy, q = Math.abs(dx * gy - dy * gx); if (p > 0 && q < c.r) en = Math.min(en, p + .8 * Math.sqrt(c.r * c.r - q * q) - e); }); return Math.max(0, en); }

  /* kısa ok da ok gibi görünsün: boyu kalınlığının iki katına varmıyorsa bütünüyle küçülür. w: okun kalınlığı */
  function okCiz(ok, w, x, y, dx, dy) { var L = Math.hypot(dx, dy), k = Math.min(1, L / (w * 1.8)); if (L < 4) { ok.ciz(0, 0, 0, 0); return; } ok.ciz(x, y, dx / k, dy / k); if (k < 1) ver(ok.g, { transform: ok.g.getAttribute('transform') + ' scale(' + k.toFixed(3) + ')' }); }

  /* ---- çizimler ---- */
  var KARA = [[-.42, -.4, .36, .22, .5], [-.2, -.12, .2, .15, -.3], [-.3, .44, .2, .36, .25], [.46, -.5, .36, .2, -.35], [.55, .08, .26, .34, .3], [.36, .68, .2, .12, 0], [0, -.98, .5, .13, 0]], no = 0;
  function kirp(ust, sekil, o) { var k = 'yk' + (++no); el(sekil, o, el('clipPath', { id: k }, ust)); return el('g', { 'clip-path': 'url(#' + k + ')' }, ust); }
  /* gök cismi: yarıçapı 1 birim çizilir, yeri ve boyu transform ile verilir. tip: 0 Dünya, 1 öteki gezegen, 2 Ay */
  function gokcismi(ust, tip) {
    var g = el('g', {}, ust); el('circle', { r: 1, fill: ['#8FB8EC', '#E4CF9F', '#E4E8F0'][tip] }, g); var ic = kirp(g, 'circle', { r: 1 });
    if (tip === 0) KARA.forEach(function (k) { el('ellipse', { rx: k[2], ry: k[3], transform: 'translate(' + k[0] + ' ' + k[1] + ') rotate(' + k[4] * 57 + ')', fill: '#8CCB9B' }, ic); });
    if (tip === 1) [[-.62, .2], [-.1, .26], [.5, .18]].forEach(function (k) { el('path', { d: 'M-1.1 ' + k[0] + 'Q0 ' + (k[0] + .22) + ' 1.1 ' + k[0] + 'v' + k[1] + 'Q0 ' + (k[0] + k[1] + .22) + '-1.1 ' + (k[0] + k[1]) + 'Z', fill: '#CDAE76' }, ic); });
    if (tip === 2) [[-.35, -.3, .24], [.38, .28, .2], [.2, -.55, .13], [-.3, .45, .15]].forEach(function (k) { el('circle', { cx: k[0], cy: k[1], r: k[2], fill: '#C2CADB' }, ic); });
    return g;
  }
  /* uydu: gövde ve iki güneş paneli, b gövdenin yarısı. (0, 0) ortası, yatay durur */
  function uyduSekli(ust, b) {
    var g = el('g', {}, ust), w = Math.max(1.6, b * .2), I = { stroke: R.ink, 'stroke-width': w, 'stroke-linejoin': 'round' };
    function k(x, y, en, boy, dolgu, r) { return ver(el('rect', { x: x, y: y, width: en, height: boy, rx: r || 0, fill: dolgu }, g), I); }
    k(-b * 1.5, -b * .16, b * 3, b * .32, '#F7F9FC'); [-1, 1].forEach(function (s) { k(s > 0 ? b * 1.2 : -b * 2.7, -b * .68, b * 1.5, b * 1.36, '#9DBCEB', b * .12); A.cizgi(g, 'M' + s * b * 1.95 + ' ' + -b * .68 + 'v' + b * 1.36, w, R.ink); });
    k(-b * .85, -b * .85, b * 1.7, b * 1.7, '#F7F9FC', b * .3); el('circle', { r: b * .34, fill: '#8C9BB5' }, g); return g;
  }
  /* uydunun açısı gittiği yöne yumuşakça döner; şekil bakışımlı olduğu için yarım tur fark etmez */
  function don(aci, U, dt) { var v = Math.hypot(U.vx, U.vy); if (v < .05) return aci; var d = (Math.atan2(U.vy, U.vx) - aci) % PI; if (d > PI / 2) d -= PI; if (d < -PI / 2) d += PI; return aci + d * Math.min(1, dt * 9); }
  function koy(g, x, y, aci) { ver(g, { transform: 'translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ')' + (aci ? ' rotate(' + (aci * 180 / PI).toFixed(2) + ')' : '') }); }
  /* koyu zemindeki söz: çevresi zemin renginde, arkasından yıldız geçmez */
  function gokYazi(ust, m, b, o) { return ver(A.yazi(ust, 0, 0, m, { b: b, k: 700, renk: '#fff', yer: o && o.yer }), { 'paint-order': 'stroke', stroke: GECE, 'stroke-width': b * .4, 'stroke-linejoin': 'round' }); }
  /* söz, okun ortasından (nx, ny) yönünde, oka değmeyecek kadar uzağa yazılır; w okun kalınlığı */
  function yanina(t, x, y, nx, ny, w, b) { var u = w * 1.5 + b * .2 + Math.abs(nx) * t.textContent.length * b * .3 + Math.abs(ny) * b * .5; yaz(t, x + nx * u, y + ny * u, b); return { x: x + nx * u, y: y + ny * u }; }
  function yaz(t, x, y, b) { ver(t, { x: x.toFixed(1), y: (y + b * .35).toFixed(1) }); }
  function yildizlar(g, x, y, w, h, n, bos, mx, my, uz) { var s = 7 + Math.round(w), r = function () { s = (s * 16807) % 2147483647; return s / 2147483647; }, i = 0, dene = 0; while (i < n && dene++ < 900) { var a = x + 10 + r() * (w - 20), b = y + 10 + r() * (h - 20), k = r(); if (Math.hypot(a - mx, b - my) < uz || (bos || []).some(function (q) { return a > q[0] && a < q[0] + q[2] && b > q[1] && b < q[1] + q[3]; })) continue; el('circle', { cx: a.toFixed(1), cy: b.toFixed(1), r: (1.3 + k * 1.3).toFixed(1), fill: '#fff', opacity: (.3 + k * .4).toFixed(2) }, g); i++; } }

  /* ---- iz: parça parça yol; eskiyen uç yavaşça solar. Ölçüsü uzaydaki birimdir, kalınlığı pikseldir ---- */
  function Iz(ust, renk, kal, eski) {
    var g = el('g', { fill: 'none', stroke: renk, 'stroke-width': kal, 'stroke-linejoin': 'round' }, ust), L = [], P = null, I = { g: g }, SON = 56, SOL = 18;
    function yeni(x, y) { P = { d: 'M' + x.toFixed(3) + ' ' + y.toFixed(3), n: 0, x: x, y: y, p: el('path', { 'vector-effect': 'non-scaling-stroke' }, g) }; L.push(P); if (L.length > SON) { var e = L.shift(); g.removeChild(e.p); } if (L.length > SON - SOL) L.forEach(function (q, i) { ver(q.p, { opacity: Math.min(1, (i + 1 + SON - L.length) / SOL).toFixed(2) }); }); }
    I.ekle = function (x, y) { if (!P) return yeni(x, y); var dx = x - P.x, dy = y - P.y; if (dx * dx + dy * dy < .0064 * Math.max(1, (x * x + y * y) / 64)) return; P.d += 'L' + x.toFixed(3) + ' ' + y.toFixed(3); P.x = x; P.y = y; if (++P.n > 17) { ver(P.p, { d: P.d }); yeni(x, y); } };
    I.ciz = function (x, y) { if (P) ver(P.p, { d: P.d + 'L' + x.toFixed(3) + ' ' + y.toFixed(3) }); };
    I.sil = function () { g.textContent = ''; L = []; P = null; }; I.yol = function () { return L.map(function (q) { return q.d; }).join(''); }; I.parca = function () { return L; };
    if (eski) eski.parca().forEach(function (q) { yeni(q.x, q.y); P.d = q.d; P.n = q.n; ver(P.p, { d: q.d }); });          // ekran yeniden kurulunca iz sürer
    return I;
  }

  /* ---- uzay parçası: koyu zemin, yıldızlar, gök cisimleri, izler ve kamera.
     o: x, y, w, h (kutu), s (birimin boyu), mx, my (ortası), kose, yildiz, bos (yıldızsız yerler), enaz (en uzak kamera), ileri (uydunun kaç saniye önüne bakılır), zemin: false ise zemin çizilmez ---- */
  function Gok(ust, o) {
    var K = { z: 1, cx: 0, cy: 0, s: o.s, x: o.x, y: o.y, w: o.w, h: o.h, mx: o.mx === undefined ? o.x + o.w / 2 : o.mx, my: o.my === undefined ? o.y + o.h / 2 : o.my }, hedef = { z: 1, cx: 0, cy: 0 }, kutu = null, C = [], imza = '', L = [], son = '', pay = o.enaz ? 60 : 0;
    K.g = o.zemin === false ? el('g', {}, ust) : kirp(ust, 'rect', { x: o.x, y: o.y, width: o.w, height: o.h, rx: o.kose === undefined ? 14 : o.kose }); if (o.zemin !== false) el('rect', { x: o.x, y: o.y, width: o.w, height: o.h, fill: GECE }, K.g);
    var yil = el('g', {}, K.g); yildizlar(yil, o.x - pay, o.y - pay, o.w + 2 * pay, o.h + 2 * pay, o.yildiz === undefined ? Math.round(o.w * o.h / 9000) : o.yildiz, o.bos, K.mx, K.my, K.s * 1.5); var hava = el('circle', { fill: '#BFD8F7', opacity: .2 }, K.g), hava2 = el('circle', { fill: '#BFD8F7', opacity: .2 }, K.g), dunya = el('g', {}, K.g), kat = el('g', {}, K.g); K.dunya = dunya; K.ust = el('g', {}, K.g);
    K.X = function (x) { return K.mx + (x - K.cx) * K.s * K.z; }; K.Y = function (y) { return K.my + (y - K.cy) * K.s * K.z; };
    K.ters = function (X, Y) { return { x: (X - K.mx) / K.s / K.z + K.cx, y: (Y - K.my) / K.s / K.z + K.cy }; };          // ekrandaki noktanın uzaydaki yeri
    K.yerles = function () {
      var im = [K.z, K.cx, K.cy, JSON.stringify(C), K.hava].join('|'); if (im === son) return; son = im; ver(yil, { transform: 'translate(' + (-K.cx * K.s * K.z * .25).toFixed(2) + ' ' + (-K.cy * K.s * K.z * .25).toFixed(2) + ')' }); ver(dunya, { transform: 'translate(' + K.X(0) + ' ' + K.Y(0) + ') scale(' + K.s * K.z + ')' });
      C.forEach(function (c, i) { ver(L[i], { transform: 'translate(' + K.X(c.x) + ' ' + K.Y(c.y) + ') scale(' + Math.max(3.5, c.r * K.s * K.z) + ')' }); });
      [hava, hava2].forEach(function (h, i) { h.style.display = K.hava ? '' : 'none'; if (C[0]) ver(h, { cx: K.X(C[0].x), cy: K.Y(C[0].y), r: (C[0].r + HAVA * [1, .5][i]) * K.s * K.z }); });
    };
    K.cisimler = function (Y) { var im = Y.map(function (c) { return c.tip || 0; }).join(); C = Y; if (im !== imza || !L.length) { imza = im; kat.textContent = ''; L = Y.map(function (c) { return gokcismi(kat, c.tip || 0); }); } K.yerles(); };
    /* Kamera: f(p), birimin ekrandaki boyu p iken görünmesi gereken yerleri [x, y, yarıçap] olarak verir (gezegenin ortasından, ekran ölçüsünde). Hepsi sığıyorsa kamera kıpırdamaz; sığmıyorsa önce kayar, yetmezse geri çekilir.
       tut: şimdiki görünümden başlar, geri yaklaşmaz (sürüklerken ve uçarken) */
    function hedefle(f, tut) {
      var M = [o.w / 2, o.h / 2], bas = tut ? hedef : { z: 1, cx: 0, cy: 0 }, az = o.enaz || .2, i, z;
      function bak(z) { var p = K.s * z, Q = f(p); return [0, 1].map(function (e) { var a = 1e9, b = -1e9; Q.forEach(function (q) { a = Math.min(a, q[e] - q[2]); b = Math.max(b, q[e] + q[2]); }); return [a, b, b - a <= 2 * M[e]]; }); }
      function sigar(z) { var B = bak(z); return B[0][2] && B[1][2]; }
      z = bas.z; if (!sigar(z)) { var u = az, v = z; for (i = 0; i < 14; i++) { var m = (u + v) / 2; if (sigar(m)) u = m; else v = m; } z = u; }
      var B = bak(z), c = [bas.cx, bas.cy].map(function (c, e) { var p = K.s * z; return A.sinir(c * p, B[e][1] - M[e], B[e][0] + M[e]) / p; }); hedef = { z: z, cx: c[0], cy: c[1] };
    }
    function gel(dt, hiz) { var u = Math.min(1, dt * hiz), f = Math.abs(K.z - hedef.z) / K.z * o.h + (Math.abs(K.cx - hedef.cx) + Math.abs(K.cy - hedef.cy)) * K.s * K.z; if (f === 0) return false; if (f < .2) u = 1; K.z += (hedef.z - K.z) * u; K.cx += (hedef.cx - K.cx) * u; K.cy += (hedef.cy - K.cy) * u; if (u === 1) { K.z = hedef.z; K.cx = hedef.cx; K.cy = hedef.cy; } K.yerles(); return true; }
    K.kur = function (dt, f, tut) { kutu = null; if (f) hedefle(f, tut); else hedef = { z: 1, cx: 0, cy: 0 }; return gel(dt, tut ? 4 : 7); };
    /* uçan uyduyu izler; k: zamanın hızı. Yakın yollarda gezegen ortada kalır, uzağa giden uydu için kamera kayar da. dur: uydu artık izlenmez */
    K.izle = function (dt, U, k, dur) {
      var m = Math.min(44, o.h * .14), q = (o.ileri || .3) * Math.max(1, (k || 1) * .7), x, y; if (dur) return gel(dt, 4.5);
      if (!kutu) kutu = [U.x, U.x, U.y, U.y]; x = U.x + U.vx * q; y = U.y + U.vy * q; kutu = [Math.min(kutu[0], U.x, x), Math.max(kutu[1], U.x, x), Math.min(kutu[2], U.y, y), Math.max(kutu[3], U.y, y)];
      hedefle(function (p) { var a = Math.min(6, Math.max(-kutu[0], kutu[1])) * p, b = Math.min(6, Math.max(-kutu[2], kutu[3])) * p, Q = [[-a, -b, m], [a, b, m], [kutu[0] * p, kutu[2] * p, m], [kutu[1] * p, kutu[3] * p, m]]; C.forEach(function (c) { Q.push([c.x * p, c.y * p, c.r * p + 8]); }); return Q; }, true);
      gel(dt, 5.5); var X = K.X(U.x) - K.mx, Y = K.Y(U.y) - K.my, ex = X - A.sinir(X, 20 - o.w / 2, o.w / 2 - 20), ey = Y - A.sinir(Y, 20 - o.h / 2, o.h / 2 - 20); if (ex || ey) { K.cx += ex / K.s / K.z; K.cy += ey / K.s / K.z; K.yerles(); } return true;
    };
    K.cisim = function () { return C; }; K.gorunum = function () { return { z: K.z, cx: K.cx, cy: K.cy }; }; K.basla = function (g) { hedef = g || { z: 1, cx: 0, cy: 0 }; kutu = null; K.z = hedef.z; K.cx = hedef.cx; K.cy = hedef.cy; K.yerles(); }; K.basa = function () { K.basla(); };
    return K;
  }
  /* olanı söyleyen söz: düştüyse gezegene bakmayan yanda; uzağa gittiyse uydunun dört yanından, izin en az geçtiği yerde durur */
  function sonSoz(t, K, U, b, iz) {
    var g = t.textContent.length * b * .28 + 10, X = K.X(U.x), Y = K.Y(U.y), sx = function (x) { return A.sinir(x, K.x + g, K.x + K.w - g); }, sy = function (y) { return A.sinir(y, K.y + b, K.y + K.h - b); };
    if (U.bitti) { var dx = U.x - U.c.x, dy = U.y - U.c.y, u = Math.hypot(dx, dy) || 1; return yaz(t, sx(X + dx / u * (g + b * .7)), sy(Y + dy / u * b * 1.7), b); }
    if (!U.soz) {
      var N = (iz.yol().match(/-?[\d.]+ -?[\d.]+/g) || []).map(function (q) { q = q.split(' '); return [K.X(+q[0]), K.Y(+q[1])]; }), en = 1e9; N.push([X, Y], [X, Y], [X, Y]); K.cisim().forEach(function (c) { N.push([K.X(c.x), K.Y(c.y)]); });
      [[0, 2.1], [0, -2.1], [0, 3.4], [0, -3.4], [-1, 0], [1, 0]].forEach(function (p) { var ox = p[0] * (g + b * 1.8), oy = p[1] * b, x = sx(X + ox), y = sy(Y + oy), n = 0; N.forEach(function (q) { if (Math.abs(q[0] - x) < g + b * .3 && Math.abs(q[1] - y) < b * .95) n++; }); if (n < en) { en = n; U.soz = [ox, oy]; } });
    }
    yaz(t, sx(X + U.soz[0]), sy(Y + U.soz[1]), b);
  }
  /* düşen uydunun değdiği yerde büyüyüp solan halka */
  function carpma(K, x, y, r) { var c = el('circle', { fill: 'none', stroke: '#fff', 'stroke-width': 4 }, K.ust); A.yuru(.7, function (k) { ver(c, { cx: K.X(x), cy: K.Y(y), r: 4 + r * A.yumusak(k), opacity: 1 - k }); }, function () { if (c.parentNode) c.parentNode.removeChild(c); }); }
  /* normal slaytta tutulan yer: turuncu yuvarlak, içinde ok */
  function topuz(ust, r) { var g = el('g', {}, ust); el('circle', { r: Math.max(34, r + 12), fill: 'transparent' }, g); el('circle', { r: r, fill: R.tut, stroke: '#fff', 'stroke-width': 3 }, g); ver(A.cizgi(g, 'M-7 0H7M-3-4-8 0-3 4M3-4 8 0 3 4', 2.6), { transform: 'scale(' + r / 17 + ')' }); return g; }
  var DUNYA = function () { return { x: 0, y: 0, m: 1, r: 1, tip: 0 }; };

  /* ---- 1. Kapak ve 11. Kapanış: Ay, Dünya'nın çevresinde yavaşça döner ---- */
  function gokyuzu(kok, yatay, dik) {
    var svg = resim(kok), Q, K, ay, iz, t = 0;
    function ciz() { var a = -2.2 + t * .42, x = Math.cos(a) * Q.r, y = Math.sin(a) * Q.r, i, d = '', n = 10; koy(ay, K.X(x), K.Y(y)); ver(ay, { transform: ay.getAttribute('transform') + ' scale(' + Q.ay * Q.s + ')' }); iz.forEach(function (p, j) { d = ''; for (i = 0; i <= n; i++) { var b = a - (j + i / n) * .3; d += (i ? 'L' : 'M') + (Math.cos(b) * Q.r).toFixed(3) + ' ' + (Math.sin(b) * Q.r).toFixed(3); } ver(p, { d: d }); }); }
    return {
      boy: function () {
        var V = A.tuval(svg, yatay.boy, dik.boy), j; Q = V.dik ? dik : yatay; ver(svg, { preserveAspectRatio: V.dik ? 'xMidYMid meet' : 'xMaxYMid meet' }); K = Gok(svg, { x: -500, y: V.dik ? 0 : -200, w: V.w + 500, h: Q.alt + (V.dik ? 0 : 200), s: Q.s, mx: Q.x, my: Q.y, zemin: false, yildiz: Q.n, bos: Q.bos });
        K.cisimler([DUNYA()]); iz = []; for (j = 0; j < 14; j++) iz.push(el('path', { fill: 'none', stroke: IZ, 'stroke-width': V.dik ? 3 : 4, 'vector-effect': 'non-scaling-stroke', opacity: (1 - j / 14) * .8 }, K.dunya)); ay = gokcismi(K.ust, 2); ciz();
      }, kare: function (dt) { if (A.az) return; t += dt; ciz(); }
    };
  }
  A.sahne('kapak', function (kok) { return gokyuzu(kok, { boy: [1366, 768], x: 985, y: 345, s: 92, r: 2.75, ay: .29, alt: 650, n: 46, bos: [[-500, -200, 1220, 640]] }, { boy: [480, 420], x: 240, y: 158, s: 50, r: 2.6, ay: .3, alt: 300, n: 18, bos: [] }); });
  A.sahne('kapanis', function (kok) { return gokyuzu(kok, { boy: [1366, 560], x: 985, y: 250, s: 72, r: 2.75, ay: .29, alt: 460, n: 30, bos: [[-500, -200, 2200, 330]] }, { boy: [480, 330], x: 240, y: 142, s: 44, r: 2.6, ay: .3, alt: 260, n: 14, bos: [] }); });

  /* ---- 2. Çok yüksek dağdan top atmak: Dünya'nın kenarına tahmin işareti konur ---- */
  A.sahne('isinma', function (kok) {
    var svg = resim(kok), V, K, U = null, top, iz, eski, g, onc = '', TEPE = 1.3, VX = [3.3, 3.95], T;
    T = A.tahmin(svg, { bas: .07, son: .97, uzak: 90, w: 16, yer: function (k) { var a = -PI / 2 + k * 2 * PI * .8; return { x: K.X(Math.cos(a)), y: K.Y(Math.sin(a)), a: a }; } });
    function at(n) { iz.sil(); U = Uydu(0, -TEPE, VX[n], 0, [DUNYA()], { cap: .05 }); }
    function ciz() { var x = U ? U.x : 0, y = U ? U.y : -TEPE; koy(top, K.X(x), K.Y(y)); top.style.display = U ? '' : 'none'; if (U) iz.ciz(x, y); }
    function eskiCiz() { eski.textContent = ''; if (onc) { el('path', { d: onc, fill: 'none', stroke: ESKI, 'stroke-width': V.dik ? 3 : 4, 'vector-effect': 'non-scaling-stroke' }, eski); } }
    function yol(n) { var i = Iz(el('g', {}, null), IZ, 1), u = Uydu(0, -TEPE, VX[n], 0, [DUNYA()], { cap: .05 }); u.ilerle(9, i); i.ciz(u.x, u.y); return i.yol(); }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 384], [480, 340]); K = Gok(svg, { x: 0, y: 0, w: V.w, h: V.h, s: V.dik ? 92 : 112, my: V.dik ? 176 : 209 }); K.cisimler([DUNYA()]); eski = el('g', {}, K.dunya); iz = Iz(K.dunya, IZ, V.dik ? 3 : 4); var s = K.s, d = el('g', { transform: 'translate(' + K.mx + ' ' + K.my + ')' }, K.ust);
        el('g', { transform: 'scale(' + s / 100 + ')' }, d).innerHTML = '<g stroke="' + R.ink + '" stroke-width="2.6" stroke-linejoin="round"><path d="M-34-93Q-22-103-15-117L-9-125H9L15-117Q22-103 34-93Q0-102-34-93Z" fill="#B9C5DA"/><path d="M-19-110L-9-125H9L19-110 11-114 5-107-3-114-10-108Z" fill="#fff"/><rect x="-15" y="-137" width="33" height="13" rx="4" fill="#F7F9FC"/><rect x="13" y="-139" width="7" height="17" rx="2.500" fill="#F7F9FC"/><circle cx="-5" cy="-125" r="6.500" fill="#8C9BB5"/></g>';
        top = el('circle', { r: V.dik ? 7 : 9, fill: '#fff', stroke: R.ink, 'stroke-width': 2 }, K.ust); g = el('g', {}, svg); ciz();
      },
      git: function (k, canli) { onc = k > 1 ? yol(0) : ''; eskiCiz(); if (k) { at(k - 1); if (canli) A.beklet(); else { U.ilerle(9, iz); } } else { U = null; iz.sil(); } T.ciz(g); ciz(); },
      kare: function (dt) { if (!U || U.bitti) return; U.ilerle(dt * .27, iz); ciz(); if (U.bitti) { carpma(K, U.x, U.y, V.dik ? 22 : 30); A.sonra(.35, A.goster); } }
    };
  });

  /* ---- 3. İstasyondaki astronot; Devam istasyonun Dünya'ya göre yerini gerçek oranıyla gösterir ---- */
  A.sahne('astronot', function (kok) {
    var svg = resim(kok), V, ic, dis, kisi, elma, kal, t = 0, q = 0;
    function yerles() { var a = A.yumusak(q / .7), b = A.yumusak((q - .64) / .36); ver(ic, { transform: V.dik ? 'translate(0 ' + (1 - a) * 90 + ')' : 'translate(' + (1 - a) * 315 + ' 0)' }); ver(dis, { opacity: b }); dis.style.display = b ? '' : 'none'; }          // önce istasyon kayar, uzay ondan sonra belirir
    function ciz() { var s = Math.sin(t * .7), c = Math.cos(t * .5); koy(kisi, V.kx + c * 7, V.ky + s * 9, (-24 + s * 6) / 57.3); koy(elma, V.kx - V.b * 72 - s * 6, V.ky - V.b * 48 + c * 8, .3 + t * .35); koy(kal, V.kx + V.b * 62 + s * 5, V.ky + V.b * 62 - c * 6, -.6 - t * .2); }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 420], [480, 420]); V.b = V.dik ? 1.02 : 1.86; var w = V.dik ? 480 : 610, h = V.dik ? 204 : 420; V.kx = w * .33; V.ky = h * .5; ic = el('g', {}, svg);
        var k = kirp(ic, 'rect', { x: 0, y: 0, width: w, height: h, rx: 14 }); el('rect', { width: w, height: h, fill: '#F7F9FC' }, k); var u = V.dik ? 26 : 44; el('rect', { width: w, height: u, fill: '#D3DBE8' }, k); el('rect', { y: h - u, width: w, height: u, fill: '#D3DBE8' }, k); A.cizgi(k, 'M0 ' + u + 'H' + w + 'M0 ' + (h - u) + 'H' + w, 4); var d = ''; for (var i = 1; i < 5; i++) d += 'M' + i * w / 5 + ' 0V' + u + 'M' + i * w / 5 + ' ' + h + 'V' + (h - u); A.cizgi(k, d, 3, '#8C9BB5');
        var px = w * .775, py = h * .5, pr = h * .22, pg = kirp(k, 'circle', { cx: px, cy: py, r: pr }); el('circle', { cx: px, cy: py, r: pr, fill: GECE }, pg); ver(gokcismi(pg, 0), { transform: 'translate(' + (px + pr * .5) + ' ' + (py + pr * 2.35) + ') scale(' + pr * 2.3 + ')' }); el('circle', { cx: px, cy: py, r: pr, fill: 'none', stroke: R.ink, 'stroke-width': 5 }, k); el('circle', { cx: px, cy: py, r: pr + 9, fill: 'none', stroke: '#B9C5DA', 'stroke-width': 12 }, k); el('circle', { cx: px, cy: py, r: pr + 16, fill: 'none', stroke: R.ink, 'stroke-width': 4 }, k);
        el('rect', { x: 2, y: 2, width: w - 4, height: h - 4, rx: 13, fill: 'none', stroke: R.ink, 'stroke-width': 4 }, ic);
        kisi = el('g', {}, k); el('g', { transform: 'scale(' + V.b + ') translate(0 62)' }, kisi).innerHTML = A.cocuk({ ust: '#7F98C9', alt: '#5B73A8', sac: '#4A2C22', uzun: true, agiz: 1, kal: [0, -50], om: [1, -82], el: [[-34, -62], [37, -84]], ayak: [[14, -14], [32, -22]] });
        elma = el('g', {}, k); var b = V.b; A.sekil(elma, 'M0 ' + -b * 7 + 'C' + b * 10 + ' ' + -b * 13 + ' ' + b * 15 + ' ' + b * 9 + ' 0 ' + b * 10 + 'C' + -b * 15 + ' ' + b * 9 + ' ' + -b * 10 + ' ' + -b * 13 + ' 0 ' + -b * 7 + 'Z', '#8CCB9B', 2.6 * Math.sqrt(b)); A.cizgi(elma, 'M0 ' + -b * 7 + 'q0 ' + -b * 4 + ' ' + b * 3 + ' ' + -b * 6, 2.6 * Math.sqrt(b));
        kal = el('g', {}, k); A.sekil(kal, 'M' + -b * 13 + ' ' + -b * 2.6 + 'H' + b * 8 + 'l' + b * 6 + ' ' + b * 2.6 + 'l' + -b * 6 + ' ' + b * 2.6 + 'H' + -b * 13 + 'Z', '#fff', 2.4 * Math.sqrt(b));
        dis = el('g', {}, svg); var W = V.dik ? { x: 0, y: 214, w: 480, h: 206, r: 66, mx: 300 } : { x: 630, y: 0, w: 610, h: 420, r: 138, mx: 1010 }, K = Gok(dis, { x: W.x, y: W.y, w: W.w, h: W.h, s: W.r, mx: W.mx, my: W.y + W.h * .56 }); K.cisimler([DUNYA()]);
        var a = -2.25, r = 1 + 400 / 6371, X = K.X(Math.cos(a) * r), Y = K.Y(Math.sin(a) * r), f = V.dik ? 24 : 34, L = V.dik ? 40 : 74; el('circle', { cx: K.mx, cy: K.my, r: r * W.r, fill: 'none', stroke: IZ, 'stroke-width': 2, 'stroke-dasharray': '2 7', 'stroke-linecap': 'round' }, K.ust); A.ok(K.ust, R.mavi, V.dik ? 9 : 14).ciz(X - Math.cos(a) * 8, Y - Math.sin(a) * 8, -Math.cos(a) * L, -Math.sin(a) * L);
        A.cizgi(K.ust, 'M' + (X - 10) + ' ' + (Y - 8) + 'L' + (X - (V.dik ? 34 : 52)) + ' ' + (Y - (V.dik ? 24 : 40)), 3, '#fff'); el('circle', { cx: X, cy: Y, r: V.dik ? 6 : 8, fill: '#fff', stroke: R.ink, 'stroke-width': 2 }, K.ust); yaz(gokYazi(K.ust, 'istasyon', f), X - (V.dik ? 78 : 110), Y - (V.dik ? 36 : 62), f); yerles(); ciz();
      },
      git: function (k, canli) { if (k && canli) { A.beklet(); A.yuru(1.2, function (u) { q = u; yerles(); }, A.goster); } else { q = k ? 1 : 0; yerles(); } },
      kare: function (dt) { if (A.az) return; t += dt; ciz(); }
    };
  });

  /* ---- 4. Sürat: iki uydu aynı yükseklikten fırlar. elle: okun ucu çekilir, bırakınca fırlar ---- */
  A.sahne('surat', function (kok) {
    var svg = resim(kok), V, L = [], elle = false, Y0 = -1.9, HZ = [2.3, 3.7], EN = [1.1, 5.4];
    function pan(n) {
      var w = V.dik ? 480 : 611, h = V.dik ? 198 : 384, o = L[n], q = { n: n, v: o ? o.v : HZ[n], U: o ? o.U : null, aci: o ? o.aci : 0, onc: o ? o.onc : '', bitti: o && o.bitti }, K = q.K = Gok(svg, { x: V.dik ? 0 : n * 629, y: V.dik ? n * 210 : 0, w: w, h: h, s: V.dik ? 31 : 62, enaz: .17 }), b = V.dik ? 21 : 28; K.cisimler([DUNYA()]);
      q.eski = el('path', { d: q.onc, fill: 'none', stroke: ESKI, 'stroke-width': V.dik ? 2.5 : 3.5, 'vector-effect': 'non-scaling-stroke' }, K.dunya); q.iz = Iz(K.dunya, IZ, V.dik ? 3 : 4, o && o.iz); if (o) K.basla(o.K.gorunum()); q.ok = A.ok(K.ust, R.sari, V.dik ? 9 : 14); q.uydu = uyduSekli(K.ust, V.dik ? 8 : 13); q.tut = topuz(K.ust, V.dik ? 15 : 19); q.bas = V.dik ? 28 : 44; q.soz = gokYazi(K.ust, '', b);
      q.dugme = A.dugme(K.ust, K.x + (V.dik ? 68 : 96), K.y + h - (V.dik ? 28 : 38), 'Başa al', function () { basa(q); }, { b: b, w: b * 5 });
      A.tut(svg, q.tut, { ad: n ? 'Sağdaki uydunun hızı' : 'Soldaki uydunun hızı', al: function () { K.basa(); }, cek: function (x) { hiz(q, (x - K.X(0) - q.bas - 12) / (OKB * K.s)); }, tus: function (d) { hiz(q, q.v + d * .3); }, koy: function () { at(q); } }); L[n] = q; if (q.U && q.bitti && elle) bitir(q); ciz(q);
    }
    function bitir(q) { var U = q.U; q.soz.textContent = U.bitti ? 'düştü' : SOZ[U.kacti]; A.sonra(U.bitti ? 1.7 : 2.4, function () { if (q.U === U && L[q.n] === q) basa(q); }); }
    function hiz(q, v) { q.v = A.sinir(v, EN[0], EN[1]); ciz(q); }
    function at(q) { q.iz.sil(); q.U = Uydu(0, Y0, q.v, 0, [DUNYA()], { uzak: 14 }); q.bitti = false; ciz(q); }
    function basa(q) { if (q.U) q.onc = q.iz.yol(); q.iz.sil(); q.U = null; q.aci = 0; ver(q.eski, { d: q.onc }); q.soz.textContent = ''; ciz(q); }
    function ciz(q) {
      var K = q.K, U = q.U, x = U ? U.x : 0, y = U ? U.y : Y0, X = K.X(x), Y = K.Y(y), b = V.dik ? 21 : 28; koy(q.uydu, X, Y, q.aci); if (U) { q.iz.ciz(x, y); q.ok.ciz(0, 0, 0, 0); } else q.ok.ciz(K.X(0) + q.bas, Y, q.v * OKB * K.s, 0);
      q.tut.style.display = elle && !U ? '' : 'none'; koy(q.tut, K.X(0) + q.bas + q.v * OKB * K.s + 10, Y); q.dugme.g.style.visibility = elle && U && !q.bitti ? '' : 'hidden'; if (q.soz.textContent) sonSoz(q.soz, K, U, b, q.iz);
    }
    return {
      boy: function () { V = A.tuval(svg, [1240, 384], [480, 408]); pan(0); pan(1); },
      git: function (k, canli) { var e = k > 1; if (e !== elle || !canli) { elle = e; L.forEach(function (q) { q.onc = ''; q.v = HZ[q.n]; q.U = null; q.K.basa(); basa(q); }); } if (k === 1) L.forEach(function (q) { at(q); if (!canli) { q.U.ilerle(2.2, q.iz); q.aci = don(0, q.U, 1); } ciz(q); }); if (k === 0) L.forEach(function (q) { q.onc = ''; q.U = null; basa(q); }); },
      kare: function (dt) {
        L.forEach(function (q) {
          var U = q.U, oyna = elle && (U ? q.K.izle(dt, U, 1, U.bitti) : q.K.kur(dt));          // gösteride iki Dünya hep aynı boyda kalır
          if (!U) { if (oyna) ciz(q); return; } if (!U.bitti) { U.ilerle(dt * .8, q.iz); q.aci = don(q.aci, U, dt); }
          if (!q.bitti && (U.bitti || U.kacti)) { q.bitti = true; if (U.bitti) carpma(q.K, U.x, U.y, V.dik ? 20 : 30); if (elle) bitir(q); } ciz(q);
        });
      }
    };
  });

  /* ---- 5. Uzaklık ve kütle: oklar uyduya düşen çekimi gösterir. elle: uydular sürüklenir, düğme gezegenin kütlesini değiştirir ---- */
  A.sahne('uzaklik', function (kok) {
    var svg = resim(kok), V, K, L = [], elle = false, kut = 1, boy = 0, dikti = false, dugme, AD = ['küçük', 'orta', 'büyük'];
    function cisim() { return { x: 0, y: 0, m: KUT[kut], r: YAR[kut], tip: 0 }; }
    function ciz() {
      L.forEach(function (q) { var F = cekim([cisim()], q.x, q.y), X = K.X(q.x), Y = K.Y(q.y), u = F.x / F.b, v = F.y / F.b, b = V.dik ? 28 : 40, w = cekBoy(F.b) * K.s * boy; koy(q.g, X, Y); okCiz(q.ok, V.dik ? 11 : 16, X + u * b, Y + v * b, u * w, v * w); q.halka.style.display = elle ? '' : 'none'; q.g.style.pointerEvents = elle ? '' : 'none'; }); dugme.g.style.visibility = elle ? '' : 'hidden';
    }
    function tasi(q, x, y) { var o = L[1 - q.n], W = K.w / 2 / K.s - .55, Hh = K.h / 2 / K.s - .5, i, r; for (i = 0; i < 6; i++) { x = A.sinir(x, -W, W); y = A.sinir(y, -Hh, Hh); r = Math.hypot(x, y) || 1; if (r < 1.95) { x *= 1.95 / r; y *= 1.95 / r; } } if (Math.hypot(x - o.x, y - o.y) < 1.15 || Math.hypot(x, y) < 1.9) return; q.x = x; q.y = y; ciz(); }
    function sifir() { kut = 1; [[-2.7, 0], [V.dik ? 3.8 : 5.6, 0]].forEach(function (p, i) { L[i].x = p[0]; L[i].y = p[1]; }); dugme.yaz('Kütle: ' + AD[kut]); K.cisimler([cisim()]); }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 384], [480, 330]); K = Gok(svg, { x: 0, y: 0, w: V.w, h: V.h, s: V.dik ? 50 : 66 }); var once = L; L = [0, 1].map(function (n) { var q = { n: n, x: once[n] ? once[n].x : 0, y: once[n] ? once[n].y : 0 }; q.ok = A.ok(K.ust, R.mavi, V.dik ? 11 : 16); return q; });
        L.forEach(function (q) { q.g = el('g', {}, K.ust); el('circle', { r: 40, fill: 'transparent' }, q.g); q.halka = el('circle', { r: V.dik ? 24 : 34, fill: GECE, stroke: R.tut, 'stroke-width': V.dik ? 5 : 7 }, q.g); uyduSekli(q.g, V.dik ? 7.5 : 11.5); A.tut(svg, q.g, { ad: 'Uydu ' + (q.n + 1), al: function () {}, cek: function (x, y) { tasi(q, (x - K.mx) / K.s, (y - K.my) / K.s); }, tus: function (d) { var r = Math.hypot(q.x, q.y), k = (r + d * .3) / r; tasi(q, q.x * k, q.y * k); } }); });
        var b = V.dik ? 22 : 30; dugme = A.dugme(K.ust, V.dik ? 96 : 146, V.h - (V.dik ? 30 : 42), '', function () { kut = (kut + 1) % 3; dugme.yaz('Kütle: ' + AD[kut]); K.cisimler([cisim()]); ciz(); }, { b: b, w: b * 7.4 }); if (once.length && !V.dik === !dikti) { dugme.yaz('Kütle: ' + AD[kut]); K.cisimler([cisim()]); } else sifir(); dikti = V.dik; ciz();
      },
      git: function (k, canli) { var e = k > 1; if (!canli || k < 2) sifir(); elle = e; boy = k ? 1 : 0; if (k === 1 && canli) A.yuru(.8, function (u) { boy = A.yumusak(u); ciz(); }); ciz(); }
    };
  });

  /* ---- 6. Hep düşer, hep ıskalar. 0: uydu ağır çekimde döner; 1: çekim kalkmış gibi mavi ok söner, uydu durup tahmini bekler; 2: çekimsiz gidecek olan soluk uydu dümdüz gider, gerçek uydu ondan Dünya'ya doğru ayrılır (beyaz ok).
     Mavi ok hep çekimdir ve hep Dünya'ya bakar; beyaz ok yalnız iki uydunun arasıdır ---- */
  A.sahne('iska', function (kok) {
    var svg = resim(kok), V, K, U, uydu, soluk, hiz, cek, duz, ara, sozH, sozC, aci = 0, h = null, bek = 0, akis = 1, mavi = 1, RR = 2.3, YAV = .34, BOY = .7;
    function kur() { U = Uydu(RR * Math.cos(-2.3), RR * Math.sin(-2.3), -Math.sin(-2.3) * Math.sqrt(GM / RR), Math.cos(-2.3) * Math.sqrt(GM / RR), [DUNYA()]); aci = don(0, U, 1); h = null; bek = .2; }
    function ayir() { h = { x: U.x, y: U.y, vx: U.vx, vy: U.vy, a: aci, t: 0, k: 1, bekle: 2.3 }; }
    function ciz() {
      var X = K.X(U.x), Y = K.Y(U.y), v = Math.hypot(U.vx, U.vy), F = U.cekim(), b = V.dik ? 22 : 36, f = V.dik ? 22 : 30, c = cekBoy(F.b) * K.s, s = v * OKB * K.s, k = h ? h.k : 0, g = A.k > 1; koy(uydu, X, Y, aci);
      var ux = U.vx / v, uy = U.vy / v, gx = F.x / F.b, gy = F.y / F.b, w = V.dik ? 11 : 16; hiz.ciz(X + ux * b, Y + uy * b, g ? 0 : ux * s, g ? 0 : uy * s); cek.ciz(X + gx * b, Y + gy * b, gx * c, gy * c); cek.g.style.opacity = mavi; sozH.style.display = sozC.style.display = g ? 'none' : ''; sozC.style.opacity = mavi;
      yanina(sozH, X + ux * (b + s * .45), Y + uy * (b + s * .45), -gx, -gy, w, f); yanina(sozC, X + gx * (b + c * .4), Y + gy * (b + c * .4), -ux, -uy, w, f);
      soluk.style.opacity = k * .55; duz.style.opacity = ara.g.style.opacity = k; if (!h) { ara.ciz(0, 0, 0, 0); return; } var S = K.X(h.x + h.vx * h.t), P = K.Y(h.y + h.vy * h.t), dx = X - S, dy = Y - P, L = Math.hypot(dx, dy), e = V.dik ? 11 : 17; koy(soluk, S, P, h.a); ver(duz, { d: 'M' + K.X(h.x) + ' ' + K.Y(h.y) + 'L' + S + ' ' + P }); if (L > 2 * e + 8) ara.ciz(S + dx / L * e, P + dy / L * e, dx * (1 - 2 * e / L), dy * (1 - 2 * e / L)); else ara.ciz(0, 0, 0, 0);
    }
    return {
      boy: function () { V = A.tuval(svg, [1240, 440], [480, 380]); K = Gok(svg, { x: 0, y: 0, w: V.w, h: V.h, s: V.dik ? 47 : 55 }); K.cisimler([DUNYA()]); el('circle', { r: RR, fill: 'none', stroke: ESKI, 'stroke-width': V.dik ? 2.5 : 3.5, 'vector-effect': 'non-scaling-stroke' }, K.dunya); duz = el('path', { fill: 'none', stroke: '#fff', 'stroke-width': V.dik ? 3 : 4.5, 'stroke-dasharray': V.dik ? '1 9' : '1 12', 'stroke-linecap': 'round' }, K.ust); cek = A.ok(K.ust, R.mavi, V.dik ? 11 : 16); hiz = A.ok(K.ust, R.sari, V.dik ? 11 : 16); soluk = uyduSekli(K.ust, V.dik ? 8 : 13); ara = A.ok(K.ust, '#fff', V.dik ? 5 : 7); uydu = uyduSekli(K.ust, V.dik ? 8 : 13); sozH = gokYazi(K.ust, 'hız', V.dik ? 22 : 30); sozC = gokYazi(K.ust, 'çekim', V.dik ? 22 : 30); if (!U) kur(); ciz(); },
      git: function (k, canli) { if (!canli || !k) { kur(); if (k > 1) { ayir(); U.ilerle(BOY); h.t = U.t; aci = don(0, U, 1); } } else if (k < 3) h = null; if (!canli || A.az || !k) { akis = k === 1 ? 0 : 1; mavi = k === 1 ? 0 : 1; } ciz(); },
      kare: function (dt) {
        if (A.az && A.k < 2) return; var dur = A.k === 1 || (h && h.t > BOY - .05), o = U.t, u = Math.min(1, dt * 7); akis += ((dur ? 0 : 1) - akis) * u; if (dur && akis < .01) akis = 0; mavi += ((A.k === 1 ? 0 : 1) - mavi) * u; if (mavi < .01) mavi = 0;
        if (akis) { U.ilerle(dt * YAV * akis); aci = don(aci, U, dt * 2 * akis); }
        if (A.k > 1) { if (!h) { bek -= dt; if (bek <= 0) ayir(); } else { h.t += U.t - o; if (dur) { h.bekle -= dt; h.k = A.sinir(h.bekle / .35, 0, 1); if (h.bekle <= 0) { h = null; bek = .25; } } } } ciz();
      }
    };
  });

  /* ---- 7. Ay bir an dursa: yana hızı kalmaz, çekim onu doğruca Dünya'ya getirir ---- */
  A.sahne('dursa', function (kok) {
    var svg = resim(kok), V, K, U, ay, iz, hiz, cek, RR = 2.5, CAP = .3, hal = 0, sv = 1, D7 = function () { return [{ x: 0, y: 0, m: 1, r: .95, tip: 0 }]; };
    function kur(a) { var v = Math.sqrt(GM / RR); U = Uydu(RR * Math.cos(a), RR * Math.sin(a), -Math.sin(a) * v, Math.cos(a) * v, D7(), { cap: CAP }); iz.sil(); hal = 0; sv = 1; }
    function dur() { hal = 2; var x = U.x, y = U.y; U = Uydu(x, y, 0, 0, D7(), { cap: CAP }); iz.sil(); iz.ekle(x, y); }
    function ciz() { var X = K.X(U.x), Y = K.Y(U.y), v = Math.sqrt(GM / RR) * OKB * K.s * sv, F = U.cekim(), b = CAP * K.s + 5, a = Math.hypot(U.vx, U.vy) || 1, c = U.bitti ? 0 : cekBoy(F.b) * K.s; koy(ay, X, Y); ver(ay, { transform: ay.getAttribute('transform') + ' scale(' + CAP * K.s + ')' }); hiz.ciz(X + U.vx / a * b, Y + U.vy / a * b, hal > 1 ? 0 : U.vx / a * v, hal > 1 ? 0 : U.vy / a * v); c = Math.min(c, okYeri(D7(), U.x, U.y, F.x / F.b, F.y / F.b, b / K.s) * K.s); cek.ciz(X + F.x / F.b * b, Y + F.y / F.b * b, F.x / F.b * c, F.y / F.b * c); iz.ciz(U.x, U.y); }
    return {
      boy: function () { V = A.tuval(svg, [1240, 440], [480, 400]); K = Gok(svg, { x: 0, y: 0, w: V.w, h: V.h, s: V.dik ? 60 : 64 }); K.cisimler(D7()); el('circle', { r: RR, fill: 'none', stroke: ESKI, 'stroke-width': V.dik ? 2.5 : 3.5, 'vector-effect': 'non-scaling-stroke' }, K.dunya); iz = Iz(K.dunya, IZ, V.dik ? 3 : 4, iz); cek = A.ok(K.ust, R.mavi, V.dik ? 11 : 16); hiz = A.ok(K.ust, R.sari, V.dik ? 11 : 16); ay = gokcismi(K.ust, 2); if (!U) kur(-2.4); ciz(); },
      git: function (k, canli) { if (!canli || !k) { kur(k ? -2.2 : -2.4); if (k) { dur(); U.ilerle(9, iz); } } else if (k === 2) { if (hal < 2) dur(); hal = 2; } else { A.beklet(); hal = 1; A.yuru(.5, function (q) { sv = 1 - q; ciz(); }, function () { dur(); hal = 3; A.sonra(.7, function () { hal = 2; }); }); } ciz(); },
      kare: function (dt) { if (hal === 1 || hal === 3 || U.bitti || (A.az && !A.k)) return; U.ilerle(dt * (hal ? .5 : .45), hal ? iz : null); ciz(); if (U.bitti) { carpma(K, U.x * .76, U.y * .76, V.dik ? 60 : 80); A.sonra(.5, A.goster); } }
    };
  });

  /* ---- 8 ve 10. Kendi yörüngeni kur: uydunun yeri, fırlatma oku, gezegenin kütlesi, ikinci gezegen ve yeri, hava. Uzay her ekranda aynı birimlerle ölçülür ---- */
  var EX = 11, EY = 4.1, AZ1 = 1.9, AZ2 = 1.6, AZ12 = 2.8, ENV = 6;      // kamera yerindeyken görünen alanın yarı ölçüleri; uydunun gezegenlere, gezegenlerin birbirine en az uzaklığı; en uzun ok
  A.deneme({
    ad: 'Bir gezegen ve fırlatılmayı bekleyen uydu', bas: 'Fırlat',
    sorular: ['Kendi yörüngeni kur. Kurcala, bak ne oluyor.', 'Uydu hiç düşmeden dönsün. Kaç yol bulursun?', 'Uyduyu uzaya kaçır. En kısa ok hangisi?', 'Uyduyu iki gezegenin arasından geçir.', 'Arkadaşına kur: Nasıl bir yol çizer?'],
    kur: { x: -3, y: 0, vx: 0, vy: -1.8, kutle: 1, iki: 0, bx: 4, by: 0, hava: 0 },          // uydu gezegenin yanında: Ok dört yöne de rahatça döner, uzayan yol ekranın geniş yanına yayılır
    kod: [['x', -10.8, 10.8, .1], ['y', -3.8, 3.8, .1], ['vx', -6, 6, .1], ['vy', -6, 6, .1], ['kutle', 0, 2, 1], ['iki', 0, 2, 1], ['bx', -10.5, 10.5, .1], ['by', -3.6, 3.6, .1], ['hava', 0, 1, 1]],
    ayar: [{ ad: 'Gezegen', k: 'kutle', sec: ['küçük', 'orta', 'büyük'] }, { ad: '2. gezegen', k: 'iki', sec: ['yok', 'küçük', 'büyük'] }, { ad: 'Hava', k: 'hava' }],
    kipirda: function (T) { return function (k) { T.sahne.uzat = k * 1.3; T.sahne.ciz(); }; },          // yalnız çizimde uzar, kurulum değişmez
    sahne: function (T, o) {
      var D = T.D, G, svg, K, U = null, iz, kat = {}, bek = null, aci = 0, onc = '', S = T.sahne = {}, ok = !T.kilitli('ok'), yonu = -PI / 2, el1 = null, akis = 1;          // yonu: Boyu sıfırlanan okun baktığı yön; el1: süren sürükleme
      function cisimler(d) { d = d || D; var L = [{ x: 0, y: 0, m: KUT[d.kutle], r: YAR[d.kutle], tip: 0 }]; if (d.iki) L.push({ x: d.bx, y: d.by, m: IKI[d.iki].m, r: IKI[d.iki].r, tip: 1 }); return L; }
      function yeni(d) { return Uydu(d.x, d.y, d.vx, d.vy, cisimler(d), { hava: !!d.hava }); }
      /* okun yönü ve boyu. Ok kısalıp yok olunca da tutamak parmağın yönünde kalır */
      function yon(d) { var v = Math.hypot(d.vx, d.vy); return v ? { x: d.vx / v, y: d.vy / v, v: v } : { x: Math.cos(yonu), y: Math.sin(yonu), v: 0 }; }
      function okBirim(z) { return OKB * K.s * Math.max(.45, z); }          // birim hızın ekrandaki boyu
      /* kurulumda görünmesi gerekenler: gezegenler, uydu, okun ucu. Tutamak kenara dayanınca görüntü kayar, ok uzamayı sürdürür */
      function yerler(p) { var a = yon(D), L = G.pay + a.v * OKB * Math.max(.45 * K.s, p) + (ok ? G.r : 0), Q = [[0, 0, YAR[D.kutle] * p + 8], [D.x * p, D.y * p, Math.max(G.r + 7, G.b * 2.8)], [D.x * p + a.x * L, D.y * p + a.y * L, ok ? G.r * 1.8 + 4 : 9]]; if (D.iki) Q.push([D.bx * p, D.by * p, IKI[D.iki].r * p + 12]); return Q; }
      function uzak(d, x, y, bx, by) { return Math.hypot(x, y) >= AZ1 - .08 && (!d.iki || Math.hypot(x - bx, y - by) >= AZ2 - .08); }
      function it(p, x, y, r) { var dx = p.x - x, dy = p.y - y, u = Math.hypot(dx, dy); if (u >= r) return; if (u < .01) { dx = 0; dy = -1; u = 1; } p.x = x + dx / u * r; p.y = y + dy / u * r; }
      /* uydu parmağı izler; yalnız alanın sınırı ve gezegenler durdurur, ok durdurmaz */
      function uyduKoy(x, y) {
        var p = { x: x, y: y }, i; function iceri() { p.x = A.sinir(p.x, -10.8, 10.8); p.y = A.sinir(p.y, -3.8, 3.8); }
        iceri(); for (i = 0; i < 12; i++) { it(p, 0, 0, AZ1); if (D.iki) it(p, D.bx, D.by, AZ2); iceri(); } if (!uzak(D, p.x, p.y, D.bx, D.by)) return false; T.koy('x', p.x); T.koy('y', p.y); return true;
      }
      function ikiKoy(x, y) { var p = { x: x, y: y }, i; for (i = 0; i < 12; i++) { it(p, 0, 0, AZ12); it(p, D.x, D.y, AZ2); p.x = A.sinir(p.x, -10.5, 10.5); p.y = A.sinir(p.y, -3.6, 3.6); } if (Math.hypot(p.x, p.y) < AZ12 - .08 || Math.hypot(p.x - D.x, p.y - D.y) < AZ2 - .08) return false; T.koy('bx', p.x); T.koy('by', p.y); return true; }
      function okKoy(dx, dy, v) { var u = Math.hypot(dx, dy); if (u < .01) return; dx /= u; dy /= u; yonu = Math.atan2(dy, dx); v = A.sinir(v, 0, ENV); if (v < .35) v = 0; T.koy('vx', dx * v); T.koy('vy', dy * v); }
      S.denetle = function (d) { return Math.hypot(d.vx, d.vy) <= ENV + .2 && uzak(d, d.x, d.y, d.bx, d.by) && Math.hypot(d.bx, d.by) >= AZ12 - .2; };
      S.degis = function (k) { if (k === 'iki' && D.iki) [[D.bx, D.by], [4, 0], [-4, 0], [7, 0]].some(function (p) { return ikiKoy(p[0], p[1]); }); };

      S.boy = function (g, s) {
        G = g; svg = s; el1 = null; var olc = Math.min(G.en / (2 * EX), G.h / (2 * EY)); K = Gok(svg, { x: 0, y: 0, w: G.en, h: G.h, s: olc, kose: 0, enaz: .1, ileri: .65, yildiz: G.ince ? 36 : 60 }); G.b = A.sinir(olc * .27, 6.5, 13); G.pay = Math.max(G.r + 7, G.b * 2.85); G.w = A.sinir(olc * .3, 9, 16);
        kat.eski = el('path', { fill: 'none', stroke: ESKI, 'stroke-width': G.ince ? 2.2 : 3.2, 'vector-effect': 'non-scaling-stroke', d: onc }, K.dunya); iz = Iz(K.dunya, IZ, G.ince ? 2.8 : 4); kat.cek = A.ok(K.ust, R.mavi, G.w); kat.hiz = A.ok(K.ust, R.sari, G.w); kat.uydu = uyduSekli(K.ust, G.b);
        kat.sozH = gokYazi(K.ust, 'hız', G.yazi); kat.sozC = gokYazi(K.ust, 'çekim', G.yazi); kat.soz = gokYazi(K.ust, '', G.yazi * 1.15);
        /* ikinci gezegenin kendisi tutulur: çevresinde beyaz halka, üstünde dört yönlü ok; küçük gezegeni örtmez */
        kat.iki = el('g', { 'class': 'tutamak gezegen' }, K.ust); kat.ikiBos = el('circle', { fill: 'transparent', 'class': 'bos' }, kat.iki); kat.ikiHalka = el('circle', { fill: 'none', stroke: '#fff', 'stroke-width': G.ince ? 2.5 : 4, 'class': 'bos halkasi' }, kat.iki); ver(A.cizgi(kat.iki, 'M0-11V11M-11 0H11M-4-7 0-11 4-7M-4 7 0 11 4 7M-7-4-11 0-7 4M7-4 11 0 7 4', 3), { transform: 'scale(' + (G.ince ? .85 : 1.3) + ')' });
        T.tut(kat.iki, { ad: 'İkinci gezegenin yeri', koy: birakti, cek: surukle(function (x, y) { var p = K.ters(x, y); if (ikiKoy(p.x, p.y)) T.degisti('bx'); }), tus: function (d) { if (ikiKoy(D.bx + d * .5, D.by)) T.degisti('bx'); } });
        var u = el('g', { 'class': 'tutamak' }, K.ust); kat.tut = u; el('circle', { r: Math.max(25, G.r + 8), fill: 'transparent', 'class': 'bos' }, u); el('circle', { r: G.r + 3, stroke: R.ink, 'stroke-width': G.ince ? 2.5 : 4 }, u); kat.kucuk = uyduSekli(u, G.b);
        T.tut(u, { ad: 'Uydunun yeri', koy: birakti, cek: surukle(function (x, y) { var p = K.ters(x, y); if (uyduKoy(p.x, p.y)) T.degisti('x'); }), tus: function (d) { var r = Math.hypot(D.x, D.y); if (uyduKoy(D.x * (1 + d * .3 / r), D.y * (1 + d * .3 / r))) T.degisti('x'); } });
        kat.uc = T.tutamak(K.ust, { ad: 'Fırlatma hızı', koy: birakti, cek: surukle(function (x, y) { var dx = x - K.X(D.x), dy = y - K.Y(D.y); okKoy(dx, dy, (Math.hypot(dx, dy) - G.pay - G.r) / okBirim(K.z)); T.degisti('vx'); }), tus: function (d) { var a = yon(D); okKoy(a.x, a.y, a.v + d * .3 + (a.v ? 0 : .2)); T.degisti('vx'); } }); if (!ok) kat.uc.g.style.display = 'none'; K.cisimler(cisimler()); K.kur(9, yerler);
      };
      function surukle(f) { return function (x, y) { x = A.sinir(x, G.r + 3, G.en - G.r - 3); y = A.sinir(y, G.r + 3, G.h - G.r - 3); el1 = { f: f, x: x, y: y }; f(x, y); }; }
      function birakti() { el1 = null; }
      S.hazir = function () { A.birak(bek); bek = null; if (U) { onc = iz.yol(); ver(kat.eski, { d: onc }); } U = null; iz.sil(); aci = 0; kat.soz.textContent = ''; K.hava = !!D.hava; K.cisimler(cisimler()); };
      S.basla = function () { el1 = null; akis = 1; U = yeni(D); aci = D.vx || D.vy ? don(0, U, 1) : 0; };
      S.yer = function () { return U ? { x: U.x, y: U.y, vx: U.vx, vy: U.vy, t: U.t, E: U.enerji(), don: U.don.slice(), bitti: U.bitti, nerede: U.nerede, kacti: U.kacti, X: K.X(U.x), Y: K.Y(U.y), z: K.z } : null; };
      S.yer2 = function () { return { x: K.X(0), y: K.Y(0), b: K.s * K.z }; };          // gezegenin ekrandaki yeri ve birimin boyu: sınama için
      S.kos = function (d, sn, f) { var u = yeni(d), t = 0; while (t < sn && !u.bitti && !u.kacti) { u.ilerle(.05); t += .05; if (f) f(u); } return u; };      // aynı hesap, çizmeden: sınama için
      S.ciz = function () {
        var gid = !!U, x = gid ? U.x : D.x, y = gid ? U.y : D.y, X = K.X(x), Y = K.Y(y), a = gid ? { x: U.vx, y: U.vy, v: Math.hypot(U.vx, U.vy) } : yon(D), F = gid ? U.cekim() : cekim(cisimler(), x, y), n = K.s * Math.max(.45, K.z), e = gid ? G.b * 2.9 : G.pay, ce, f = G.yazi, L, c; if (gid && a.v) { a.x /= a.v; a.y /= a.v; } if (!gid && S.uzat) a.v += S.uzat; L = a.v * OKB * n;
        var gx = F.x / F.b, gy = F.y / F.b, bit = gid && U.bitti; ce = gid ? G.b * (1.35 + 1.55 * Math.pow(Math.cos(aci) * gx + Math.sin(aci) * gy, 2)) : G.pay; c = Math.min(cekBoy(F.b, 1.45, 2) * n, okYeri(cisimler(), x, y, gx, gy, ce / K.s / K.z) * K.s * K.z); if (!gid) koy(kat.kucuk, 0, 0, Math.atan2(a.y, a.x)); koy(kat.uydu, X, Y, aci); kat.uydu.style.display = gid ? '' : 'none'; if (gid) iz.ciz(x, y); if (bit) L = c = 0; okCiz(kat.hiz, G.w, X + a.x * e, Y + a.y * e, a.x * L, a.y * L); okCiz(kat.cek, G.w, X + gx * ce, Y + gy * ce, gx * c, gy * c);
        kat.tut.style.display = gid ? 'none' : ''; koy(kat.tut, X, Y); kat.uc.yer(X + a.x * (e + L + G.r), Y + a.y * (e + L + G.r)); kat.uc.g.style.display = gid || !ok ? 'none' : ''; kat.iki.style.display = D.iki && !gid ? '' : 'none'; if (D.iki) { var ir = IKI[D.iki].r * K.s * K.z + (G.ince ? 5 : 8); koy(kat.iki, K.X(D.bx), K.Y(D.by)); ver(kat.ikiHalka, { r: ir }); ver(kat.ikiBos, { r: Math.max(26, ir + 4) }); }
        /* adlar: hız okun gezegene bakmayan yanında, çekim hızın tersi yanında */
        var yan = -a.y * gx + a.x * gy > 0 ? -1 : 1, q = gx * -a.y + gy * a.x > 0 ? 1 : -1, tx = -gy * q, ty = gx * q, h, k; if (tx * a.x + ty * a.y > 0) { tx = -tx; ty = -ty; }
        h = yanina(kat.sozH, X + a.x * (e + L * .45), Y + a.y * (e + L * .45), -a.y * yan, a.x * yan, G.w, f); kat.sozH.style.display = !gid && L > f * .9 && icinde(h.x, h.y, f) ? '' : 'none';
        k = yanina(kat.sozC, X + gx * (e + c * .7), Y + gy * (e + c * .7), tx, ty, G.w * Math.min(1, c / G.w / 1.8), f); kat.sozC.style.display = !gid && c > 8 && icinde(k.x, k.y, f * 1.6) && (Math.abs(h.x - k.x) > f * 2.6 || Math.abs(h.y - k.y) > f * 1.3 || L <= f * .9) ? '' : 'none';
        if (kat.soz.textContent) sonSoz(kat.soz, K, U, f * 1.15, iz);
      };
      function icinde(x, y, w) { return x > w && x < G.en - w && y > G.yazi * .7 && y < G.h - G.yazi * .7; }
      S.kare = function (dt) {
        /* kurarken: sürüklenen şey kenara dayanınca görüntü kayar, yetmezse geri çekilir; bırakınca kurulumun sığdığı en yakın yere gelir */
        if (!U) { if (!K.kur(dt, yerler, !!el1)) return; if (el1) el1.f(el1.x, el1.y); S.ciz(); return; }
        var k = Math.pow(A.sinir(Math.hypot(U.x, U.y) / 8, 1, 5), 1.3); if (U.kacti === 'uzaklaştı') akis *= Math.exp(-2.5 * dt); K.izle(dt, U, k, U.bitti || U.kacti === 'kaçtı'); if (!U.bitti) { U.ilerle(dt * akis * k, iz); aci = don(aci, U, dt); }          // çok uzaktaki uydu yavaştır: Dönüşü beklenebilsin diye orada zaman hızlı akar
        if (!bek && (U.bitti || U.kacti)) { if (U.bitti) carpma(K, U.x, U.y, G.b * 3); kat.soz.textContent = U.bitti ? 'düştü' : SOZ[U.kacti]; T.soyle('Uydu ' + kat.soz.textContent + '.'); bek = A.sonra(U.bitti ? 1.6 : 2.6, T.hazir); } S.ciz();
      };
      return S;
    }
  }, { gorev: { soru: 'Oku değiştirmeden uyduyu nasıl döndürürsün?', kur: { x: -2.6, y: 0, vx: -1.8, vy: -1.8 }, kilit: ['ok'] } });

  /* ---- 9. Motoru kapanan araba durur, motoru hiç çalışmayan uydu dönmeyi sürdürür ---- */
  A.sahne('motor', function (kok) {
    var svg = resim(kok), V, P, K, U, uydu, iz, direk, araba, tekerlek, duman, v = 1, x = 0, aci = 0, t = 0;
    function kur() { U = Uydu(0, -2.2, Math.sqrt(GM / 2.2), 0, [DUNYA()]); U.ilerle(5.1, iz); aci = don(0, U, 1); }
    function ciz() {
      var b = V.b, ar = 150 * b, i, o = ((-x * 190 * b) % ar + ar) % ar; direk.textContent = ''; for (i = -1; i * ar + o < P.w + ar; i++) { var X = P.x + i * ar + o; A.cizgi(direk, 'M' + X + ' ' + P.yer + 'v' + -96 * b, 5 * b + 1, '#B9C5DA'); el('circle', { cx: X, cy: P.yer - 106 * b, r: 13 * b, fill: '#D3DBE8' }, direk); A.cizgi(direk, 'M' + X + ' ' + (P.yer + 27 * b) + 'h' + ar * .42, 5 * b, '#fff'); }
      tekerlek.forEach(function (g, i) { koy(g, P.x + P.w / 2 + [-45, 47][i] * b, P.yer - 17 * b, x * 190 * b / (17 * b)); }); duman.textContent = ''; if (v > .97) for (i = 0; i < 3; i++) { var k = (t * .9 + i / 3) % 1; el('circle', { cx: P.x + P.w / 2 - (98 + k * 62) * b, cy: P.yer - (22 + k * 16) * b, r: (6 + k * 10) * b, fill: '#C9D3E6', opacity: 1 - k }, duman); }
      koy(uydu, K.X(U.x), K.Y(U.y), aci); iz.ciz(U.x, U.y);
    }
    return {
      boy: function () {
        V = A.tuval(svg, [1240, 440], [480, 410]); V.b = V.dik ? .8 : 1.55; P = V.dik ? { x: 0, y: 0, w: 480, h: 196 } : { x: 0, y: 0, w: 611, h: 440 }; P.yer = V.dik ? 142 : 318; var b = V.b, g = kirp(svg, 'rect', { x: P.x, y: P.y, width: P.w, height: P.h, rx: 14 }), c = P.x + P.w / 2, y = P.yer; el('rect', { x: P.x, y: P.y, width: P.w, height: P.h, fill: '#F7F9FC' }, g); el('rect', { x: P.x, y: y, width: P.w, height: P.h, fill: '#B9C5DA' }, g); A.cizgi(g, 'M' + P.x + ' ' + y + 'h' + P.w, 5); direk = el('g', {}, g); duman = el('g', {}, g);
        araba = el('g', { transform: 'translate(' + c + ' ' + y + ') scale(' + b + ')' }, g); A.sekil(araba, 'M-44-52Q-34-84-14-84H18Q36-84 50-52Z', '#CFE8F7', 4); A.cizgi(araba, 'M4-84V-52', 4); A.sekil(araba, 'M-86-24V-40Q-86-54-70-54H56Q88-52 88-34V-24Q88-18 82-18H-80Q-86-18-86-24Z', '#2A9D8F', 4); el('circle', { cx: 80, cy: -38, r: 4.5, fill: '#fff', stroke: R.ink, 'stroke-width': 2.5 }, araba); A.cizgi(araba, 'M4-52V-24M-12-42h9', 3);
        tekerlek = [0, 1].map(function () { var q = el('g', {}, g); el('circle', { r: 17 * b, fill: '#3A4A7A', stroke: R.ink, 'stroke-width': 4 * b }, q); el('circle', { r: 7 * b, fill: '#fff' }, q); A.cizgi(q, 'M' + -6 * b + ' 0H' + 6 * b + 'M0 ' + -6 * b + 'V' + 6 * b, 2 * b); return q; });
        K = Gok(svg, V.dik ? { x: 0, y: 208, w: 480, h: 202, s: 36 } : { x: 629, y: 0, w: 611, h: 440, s: 72 }); K.cisimler([DUNYA()]); iz = Iz(K.dunya, IZ, V.dik ? 3 : 4, iz); uydu = uyduSekli(K.ust, V.dik ? 8 : 13); if (!U) kur(); ciz();
      },
      git: function (k, canli) { if (!canli || !k) { v = k ? 0 : 1; ciz(); } },
      kare: function (dt) { if (A.az && !A.k) return; t += dt; if (A.k) { v = Math.max(0, v - dt * .42); } x += v * dt; U.ilerle(dt * .5, iz); aci = don(aci, U, dt); ciz(); }
    };
  });

  $('#phet').onclick = function () { A.ac({ baslik: 'PhET: Kütle Çekimi ve Yörüngeler', phet: 'https://phet.colorado.edu/sims/html/gravity-and-orbits/latest/gravity-and-orbits_tr.html' }); };
  A.basla({ dosya: '__AD__', yol: ['Giriş', 'Kavramlar', 'Deney', 'Tartışma'] });
})();

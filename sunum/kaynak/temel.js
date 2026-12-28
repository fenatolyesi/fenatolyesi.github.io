/* Bütün derslerin ortak araçları: renkler, SVG kısaltmaları, tutulan şey, çizgi, ok, çocuk.
   Renk kuralı: turuncu yalnız basılan ya da tutulan şeyindir; mavi, sarı, kırmızı, yeşil, mor derste tek bir anlam taşır ve ders boyunca değişmez. */
(function () {
  'use strict';
  var A = window.Sunum, NS = 'http://www.w3.org/2000/svg';
  var R = A.renk = { ink: '#1B2544', mavi: '#3B7DD8', sari: '#FFC93C', kirmizi: '#D9364F', tut: '#FF7033', zemin: '#D8E2EF', cizgi: '#8C9BB5', beyaz: '#FFFFFF', kum: '#EBD6A6' };
  var el = A.el = function (ad, o, ust) { var e = document.createElementNS(NS, ad); for (var k in o) if (k === 'm') e.textContent = o[k]; else e.setAttribute(k, o[k]); if (ust) ust.appendChild(e); return e; };
  var ver = A.ver = function (e, o) { for (var k in o) e.setAttribute(k, o[k]); return e; };
  A.nokta = function (svg, e) { var m = svg.getScreenCTM(); if (!m) return { x: 0, y: 0 }; m = m.inverse(); return { x: e.clientX * m.a + e.clientY * m.c + m.e, y: e.clientX * m.b + e.clientY * m.d + m.f }; };
  A.yazi = function (ust, x, y, m, o) { o = o || {}; return el('text', { x: x, y: y, 'text-anchor': o.yer || 'middle', 'font-size': o.b || 28, fill: o.renk || R.ink, 'font-weight': o.k || 500, m: m }, ust); };

  /* Tutulan şey: hem fare ve parmak, hem klavye. cek(x, y) svg birimiyle, tus(yön) ok tuşlarıyla, koy() bırakınca. o.esik: bu kadar piksel kaymadan tutulmuş sayılmaz; o.nokta: resmin kendi ölçüsü */
  A.tut = function (svg, g, o) {
    var kim = null, basla = null, bek, nokta = o.nokta || function (e) { return A.nokta(svg, e); }; svg.style.touchAction = 'none'; ver(g, { tabindex: 0, role: 'slider', 'aria-label': o.ad, 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': 0 }); g.style.cursor = 'grab'; g.style.touchAction = 'none';
    function al(p) { g.classList.add('tutuldu'); g.style.cursor = 'grabbing'; if (o.al) o.al(p.x, p.y); basla = null; }
    g.addEventListener('pointerdown', function (e) { if (kim !== null) return; kim = e.pointerId; try { g.setPointerCapture(kim); } catch (x) {} var p = nokta(e); basla = { p: p, x: e.clientX, y: e.clientY }; if (!o.esik) { al(p); o.cek(p.x, p.y); } e.preventDefault(); });
    g.addEventListener('pointermove', function (e) { if (e.pointerId !== kim) return; if (basla) { if (Math.abs(e.clientX - basla.x) + Math.abs(e.clientY - basla.y) < o.esik) return; al(basla.p); } var p = nokta(e); o.cek(p.x, p.y); });
    var son = function (e) { if (e.pointerId !== kim) return; kim = null; g.style.cursor = 'grab'; g.classList.remove('tutuldu'); if (!basla && o.koy) o.koy(); basla = null; };
    g.addEventListener('pointerup', son); g.addEventListener('pointercancel', son);
    g.addEventListener('keydown', function (e) { var d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); if (o.al) o.al(0, 0); o.tus(d); if (o.koy) { A.birak(bek); bek = A.sonra(.8, o.koy); } } else if ((e.key === 'Enter' || e.key === ' ') && o.koy) { e.preventDefault(); A.birak(bek); o.koy(); } });
    return g;
  };

  /* ---- çizgi, dolu biçim, köşesi yuvarlak kutu ---- */
  A.cizgi = function (ust, d, w, renk) { return el('path', { d: d, fill: 'none', stroke: renk || R.ink, 'stroke-width': w || 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, ust); };
  A.sekil = function (ust, d, dolgu, w) { return el('path', { d: d, fill: dolgu, stroke: R.ink, 'stroke-width': w || 5, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, ust); };
  A.kutu = function (ust, x, y, w, h, r, dolgu, k) { return el('rect', { x: x, y: y, width: w, height: h, rx: r, fill: dolgu, stroke: R.ink, 'stroke-width': k || 5 }, ust); };
  /* ok: boyu bir büyüklüğü gösterir. O.ciz(x, y, dx, dy): kuyruğu (x, y); 6 birimden kısa ok görünmez */
  A.ok = function (ust, renk, w) {
    w = w || 10; var g = el('g', {}, ust), kenar = el('path', { fill: 'none', stroke: R.ink, 'stroke-linejoin': 'round' }, g), ic = el('path', { stroke: 'none', fill: renk || R.sari }, g);
    return { g: g, ciz: function (x, y, dx, dy) {
      var L = Math.hypot(dx, dy); if (L < 6) { g.style.display = 'none'; return; } g.style.display = ''; var u = w / 2, b = Math.min(w * 1.7, L * .6), s = Math.min(w * 1.25, L * .6), m = L - b;
      var d = 'M0 ' + -u + 'H' + m + 'V' + -s + 'L' + L + ' 0L' + m + ' ' + s + 'V' + u + 'H0Z'; ver(kenar, { d: d, 'stroke-width': Math.max(3, w * .5) }); ver(ic, { d: d }); ver(g, { transform: 'translate(' + x + ' ' + y + ') rotate(' + Math.atan2(dy, dx) * 180 / Math.PI + ')' });
    } };
  };
  /* resmin ölçüsü: geniş ekranda ve dik telefonda ayrı. A.tuval(svg, [1240, 400], [480, 420]) -> { w, h, dik }. boy() içinde çağrılır */
  A.tuval = function (svg, yatay, dik) { var d = A.dik(), q = d ? dik : yatay; svg.textContent = ''; ver(svg, { viewBox: '0 0 ' + q[0] + ' ' + q[1] }); return { w: q[0], h: q[1], dik: d }; };

  /* ---- ayakta çocuk: (0, 0) iki ayağın ortası, boyu 120 birim, sağa bakar (sola için scale(-1 1)). Ellerin ve ayakların yeri verilir: kol, dirsek ve diz kendiliğinden bükülür.
     o.el: [[x, y], [x, y]] (arkadaki, öndeki; y yukarı eksi), o.ayak: aynı biçimde, o.kal: kalçanın yeri [x, y], o.om: omzun yeri [x, y], o.ust, o.alt, o.sac, o.ten: renk, o.uzun: uzun saç, o.agiz: 1 gülen, 0 düz, -1 şaşkın ---- */
  A.cocuk = function (o) {
    o = o || {}; var I = R.ink, u = o.ust || '#2A9D8F', p = o.alt || '#3A4A7A', sac = o.sac || '#4A2C22', t = o.ten || '#E9B48C', kal = o.kal || [0, -48], om = o.om || [0, -80], eller = o.el || [[-18, -48], [18, -48]], ayak = o.ayak || [[-9, 0], [9, 0]];
    var ax = om[0] - kal[0], ay = om[1] - kal[1], L = Math.hypot(ax, ay) || 1, bx = om[0] + ax / L * 22, by = om[1] + ay / L * 22, n = function (v) { return v.toFixed(1); };
    function uzuv(d, w, r) { return '<path d="' + d + '" fill="none" stroke="' + I + '" stroke-width="' + (w + 5) + '"/><path d="' + d + '" fill="none" stroke="' + r + '" stroke-width="' + w + '"/>'; }
    /* iki parçalı uzuv: a ile b arası, toplam boy B; yon: eklemin büküldüğü yan */
    function eklem(a, b, B, yon) { var dx = b[0] - a[0], dy = b[1] - a[1], d = Math.min(B * .995, Math.hypot(dx, dy) || 1), k = Math.sqrt(Math.max(0, B * B / 4 - d * d / 4)), q = Math.hypot(dx, dy) || 1; return [(a[0] + b[0]) / 2 + dy / q * k * yon, (a[1] + b[1]) / 2 - dx / q * k * yon]; }
    function yol(a, e, b) { return 'M' + n(a[0]) + ' ' + n(a[1]) + 'L' + n(e[0]) + ' ' + n(e[1]) + 'L' + n(b[0]) + ' ' + n(b[1]); }
    function bacak(f, y) { var a = [kal[0] + y * 4, kal[1]], b = [f[0], f[1] - 6], e = eklem(a, b, 48, 1); return uzuv(yol(a, e, b), 10, p) + '<path d="M' + n(f[0] - 7) + ' ' + n(f[1]) + 'V' + n(f[1] - 7) + 'H' + n(f[0] + 5) + 'Q' + n(f[0] + 13) + ' ' + n(f[1] - 6) + ' ' + n(f[0] + 13) + ' ' + n(f[1]) + 'Z" fill="#fff" stroke="' + I + '" stroke-width="3"/>'; }
    function kol(h) { var a = [om[0], om[1] + 4], e = eklem(a, h, 46, -1), m = [a[0] + (e[0] - a[0]) * .62, a[1] + (e[1] - a[1]) * .62]; return uzuv(yol(a, e, h), 7.5, t) + uzuv('M' + n(a[0]) + ' ' + n(a[1]) + 'L' + n(m[0]) + ' ' + n(m[1]), 9.5, u); }
    var g1 = Math.atan2(ax, -ay) * 180 / Math.PI, govde = '<g transform="translate(' + n(kal[0]) + ' ' + n(kal[1]) + ') rotate(' + n(g1) + ')"><path d="M-11 ' + n(-L - 2) + 'Q0 ' + n(-L - 6) + ' 11 ' + n(-L - 2) + 'L13 5Q0 9-13 5Z" fill="' + u + '" stroke="' + I + '" stroke-width="3.2"/></g>';
    var yuz = '<g transform="translate(' + n(bx) + ' ' + n(by) + ') rotate(' + n(g1 * .35) + ')">' + (o.uzun ? '<path d="M-17-4Q-22 14-15 22L2 20 4-10Z" fill="' + sac + '" stroke="' + I + '" stroke-width="3.2"/>' : '') + '<circle r="16" fill="' + t + '" stroke="' + I + '" stroke-width="3.2"/><path d="M-16.500 3Q-19-16 0-18Q14-18 16.500-4Q6-3-1-9Q-5 0-11 1Q-12 5-16.500 3Z" fill="' + sac + '" stroke="' + I + '" stroke-width="3.2"/><circle cx="2" cy="2" r="1.900" fill="' + I + '"/><circle cx="10.500" cy="2" r="1.900" fill="' + I + '"/>' +
      (o.agiz === -1 ? '<ellipse cx="7" cy="9" rx="2.600" ry="3.400" fill="' + I + '"/>' : '<path d="M2.500 ' + (o.agiz === 0 ? '9H11' : '7.500Q7 11.500 11.500 7') + '" fill="none" stroke="' + I + '" stroke-width="2.200"/>') + '</g>';
    return '<g stroke-linecap="round" stroke-linejoin="round">' + kol(eller[0]) + bacak(ayak[0], -1) + bacak(ayak[1], 1) + govde + yuz + kol(eller[1]) + '</g>';
  };

  /* ---- tahmin işaretleri: çocuk resme dokunur, numaralı işaret kalır; işaretine yeniden dokunan kaldırır. Dokunulacak yol, ilk işarete kadar turuncu yanıp söner.
     o.yer(k): 0..1 arasındaki yerin { x, y, a } noktası (a: numaranın duracağı yön, radyan; yazılmazsa aşağı), o.bas, o.son: yolun uçları (0..1), o.uzak: yoldan en çok bu kadar uzağa dokunulur, o.r: numaranın yarıçapı, o.w: yanıp sönen çizginin kalınlığı, o.yak: bundan yakın dokunuş aynı işaret sayılır
     Dönen: { ciz(kat), isaret }. ciz, git() ve boy() içinde çağrılır; yalnız A.k 0 iken işaret konur ---- */
  A.tahmin = function (svg, o) {
    var T = { isaret: [] }, kat, bas = o.bas || 0, son = o.son === undefined ? 1 : o.son;
    T.ciz = function (g) {
      kat = g || kat; if (!kat) return; kat.textContent = ''; var r = o.r || (A.dik() ? 17 : 23), i, d = '';
      if (!T.isaret.length && !A.k) { for (i = 0; i <= 60; i++) { var p = o.yer(bas + (son - bas) * i / 60); d += (i ? 'L' : 'M') + p.x.toFixed(1) + ' ' + p.y.toFixed(1); } A.cizgi(kat, d, o.w || (A.dik() ? 13 : 20), R.tut).setAttribute('class', 'halka'); }
      T.isaret.forEach(function (q) { var p = o.yer(q.k), a = p.a === undefined ? Math.PI / 2 : p.a, u = Math.cos(a), v = Math.sin(a), t = el('g', { transform: 'translate(' + p.x + ' ' + p.y + ')' }, kat); A.cizgi(t, 'M' + -u * 12 + ' ' + -v * 12 + 'L' + u * r + ' ' + v * r, A.dik() ? 5 : 7); el('circle', { cx: u * r * 1.9, cy: v * r * 1.9, r: r, fill: '#fff', stroke: R.ink, 'stroke-width': 4 }, t); A.yazi(t, u * r * 1.9, v * r * 1.9 + r * .42, String(q.no), { b: r * 1.25, k: 700 }); });
    };
    svg.addEventListener('pointerdown', function (e) {
      if (A.k) return; var p = A.nokta(svg, e), en = 1e9, k = 0, i, q, u, yak = o.yak || (A.dik() ? 24 : 34); for (i = 0; i <= 100; i++) { q = o.yer(bas + (son - bas) * i / 100); u = Math.hypot(q.x - p.x, q.y - p.y); if (u < en) { en = u; k = bas + (son - bas) * i / 100; } }
      if (en > (o.uzak || (A.dik() ? 70 : 120))) return; var z = o.yer(k), eski = T.isaret.filter(function (s) { var y = o.yer(s.k); return Math.hypot(y.x - z.x, y.y - z.y) < yak; })[0];
      if (eski) T.isaret.splice(T.isaret.indexOf(eski), 1); else if (T.isaret.length < 9) { for (i = 1; T.isaret.some(function (s) { return s.no === i; });) i++; T.isaret.push({ k: k, no: i }); } T.ciz();
    });
    return T;
  };

  /* resmin içinde basılan küçük düğme (beyaz, turuncu kenarlı): D.yaz(söz). x, y düğmenin ortası */
  A.dugme = function (ust, x, y, m, bas, o) {
    o = o || {}; var b = o.b || 28, g = el('g', { transform: 'translate(' + x + ' ' + y + ')', role: 'button', tabindex: 0 }, ust), w = o.w || Math.max(b * 2.6, m.length * b * .6 + b), h = b * 1.6, pay = Math.max(8, (46 - h) / 2); g.style.cursor = 'pointer';
    el('rect', { x: -w / 2 - 6, y: -h / 2 - pay, width: w + 12, height: h + 2 * pay, fill: 'transparent' }, g); el('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: b * .36, fill: '#fff', stroke: o.renk || R.tut, 'stroke-width': b * .13 }, g); var t = A.yazi(g, 0, b * .35, m, { b: b, k: 600 });
    function f(e) { e.preventDefault(); e.stopPropagation(); bas(); } g.addEventListener('click', f); g.addEventListener('pointerdown', function (e) { e.stopPropagation(); }); g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') f(e); });
    return { g: g, yaz: function (s) { t.textContent = s; g.setAttribute('aria-label', s); } };
  };
})();

/* Ek araçlar: içinde "// araç" satırı olan derslerde çekirdeğin arkasına eklenir. */
(function () {
  'use strict';
  var S = window.S, TUT = '#FF7033';

  /* ---- çizim ---- */
  S.sekil = function (g, L, dolgu, cizgi, w, acik) {               // nokta listesinden çokgen ya da açık çizgi
    g.beginPath(); for (var i = 0; i < L.length; i++) g[i ? 'lineTo' : 'moveTo'](L[i][0], L[i][1]); if (!acik) g.closePath();
    if (dolgu) { g.fillStyle = dolgu; g.fill(); } if (cizgi) { g.strokeStyle = cizgi; g.lineWidth = w || 3; g.lineJoin = g.lineCap = 'round'; g.stroke(); }
  };
  S.oval = function (g, x, y, rx, ry, a, dolgu, cizgi, w) { g.beginPath(); g.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), a || 0, 0, 6.28318530718); if (dolgu) { g.fillStyle = dolgu; g.fill(); } if (cizgi) { g.strokeStyle = cizgi; g.lineWidth = w || 3; g.stroke(); } };
  S.kartYolu = function (g, x, y, w, h, r) { r = Math.max(0, Math.min(r, w / 2, h / 2)); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  S.kart = function (g, x, y, w, h, r, dolgu, cizgi, k) { S.kartYolu(g, x, y, w, h, r); if (dolgu) { g.fillStyle = dolgu; g.fill(); } if (cizgi) { g.strokeStyle = cizgi; g.lineWidth = k || 3; g.lineJoin = 'round'; g.stroke(); } };
  var renkler = {}; function coz(h) { return renkler[h] || (renkler[h] = [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]); }
  S.karis = function (a, b, k) { a = coz(a); b = coz(b); k = S.sinir(k, 0, 1); return 'rgb(' + Math.round(a[0] + (b[0] - a[0]) * k) + ',' + Math.round(a[1] + (b[1] - a[1]) * k) + ',' + Math.round(a[2] + (b[2] - a[2]) * k) + ')'; };
  S.alev = function (g, x, y, b, t) {                               // (x, y) alevin dibi
    var s = S.az ? 0 : Math.sin((t || S.t) * 9 + x) * .06, d = function (k, r) { g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x - b * .62 * k, y - b * .05, x - b * .5 * k, y - b * .62 * k, x + b * s, y - b * 1.25 * k); g.bezierCurveTo(x + b * .16 * k, y - b * .82 * k, x + b * .62 * k, y - b * .6 * k, x + b * .5 * k, y - b * .24 * k); g.bezierCurveTo(x + b * .44 * k, y - b * .02, x + b * .2 * k, y, x, y); g.closePath(); g.fillStyle = r; g.fill(); };
    d(1, '#E0433F'); d(.58, '#FFC93C');
  };
  S.kar = function (g, x, y, r, renk) { g.strokeStyle = renk; g.lineWidth = Math.max(2.2, r * .16); g.lineCap = 'round'; for (var i = 0; i < 3; i++) { var a = i * Math.PI / 3 + Math.PI / 6, c = Math.cos(a), s = Math.sin(a); g.beginPath(); g.moveTo(x - c * r, y - s * r); g.lineTo(x + c * r, y + s * r); g.stroke(); [-1, 1].forEach(function (k) { var X = x + k * c * r * .56, Y = y + k * s * r * .56; [-1, 1].forEach(function (m) { var b = a + (k < 0 ? Math.PI : 0) + m * .85; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + Math.cos(b) * r * .34, Y + Math.sin(b) * r * .34); g.stroke(); }); }); } };
  S.gunes = function (g, x, y, r) { S.daire(g, x, y, r * 1.5, 'rgba(255,201,60,.28)'); S.daire(g, x, y, r, '#FFC93C'); };

  /* ---- insanlar ---- */
  S.yuz = function (g, x, y, r, o) {
    o = o || {}; var ink = o.ink || '#1E2A4F', sac = o.sac || '#4A2C22', ten = o.ten || '#E9B48C', w = Math.max(2, r * .12), b = o.bak || [0, 0];
    if (o.tip === 'uzun') S.kart(g, x - r * 1.16, y - r * .8, r * 2.32, r * 2.05, r * .8, sac, ink, w);
    if (o.tip === 'topuz') { S.daire(g, x - r * 1.05, y - r * .55, r * .46, sac, ink, w); S.daire(g, x + r * 1.05, y - r * .55, r * .46, sac, ink, w); }
    if (o.tip === 'kivir') for (var i = 0; i < 9; i++) { var a = Math.PI * (.92 + i * .145); S.daire(g, x + Math.cos(a) * r * 1.02, y + Math.sin(a) * r * 1.02, r * .36, sac, ink, w); }
    S.daire(g, x, y, r, ten, ink, w);
    g.beginPath(); g.arc(x, y, r, Math.PI * 1.04, Math.PI * 1.96); g.quadraticCurveTo(x + r * .3, y - r * .5, x, y - r * .5); g.quadraticCurveTo(x - r * .5, y - r * .46, x - r * .99, y - r * .12); g.closePath(); g.fillStyle = sac; g.fill(); g.strokeStyle = ink; g.lineWidth = w; g.lineJoin = 'round'; g.stroke();
    [-.36, .36].forEach(function (d) { S.daire(g, x + (d + b[0] * .16) * r, y + (.12 + b[1] * .16) * r, r * (o.saskin ? .15 : .11), ink); });
    g.strokeStyle = ink; g.lineWidth = w; g.lineCap = 'round'; if (o.saskin) S.oval(g, x, y + r * .56, r * .14, r * .2, 0, ink); else { var m = o.agiz === undefined ? 1 : o.agiz; g.beginPath(); g.moveTo(x - r * .3, y + r * (.52 - m * .06)); g.quadraticCurveTo(x, y + r * (.52 + m * .26), x + r * .3, y + r * (.52 - m * .06)); g.stroke(); }
  };
  // (x, y) ayakların ortası, b boy. o.el: iki elin yeri, boya göre [x, y yukarı]; o.egim: gövdenin yatması
  S.cocuk = function (g, x, y, b, o) {
    o = o || {}; var ink = o.ink || '#1E2A4F', w = Math.max(2.4, b * .022), P = function (p) { return [p[0] * b, -p[1] * b]; }, el = o.el || [[-.27, .44], [.27, .44]], ayak = o.ayak || [[-.08, 0], [.08, 0]];
    g.save(); g.translate(x, y); g.rotate(o.egim || 0); if (o.yon < 0) g.scale(-1, 1); g.lineCap = g.lineJoin = 'round';
    var uzuv = function (L, k, renk) { [[k + w * 2 / b, ink], [k, renk]].forEach(function (c) { g.strokeStyle = c[1]; g.lineWidth = c[0] * b; g.beginPath(); g.moveTo(L[0][0] * b, -L[0][1] * b); if (L.length > 2) g.quadraticCurveTo(L[1][0] * b, -L[1][1] * b, L[2][0] * b, -L[2][1] * b); else g.lineTo(L[1][0] * b, -L[1][1] * b); g.stroke(); }); };
    var kol = function (i) { var s = i ? .125 : -.125, h = el[i], u = Math.hypot(h[0] - s, h[1] - .69), k = Math.max(0, .36 - u) * .9; uzuv([[s, .68], [(s + h[0]) / 2 + (o.dirsek === undefined ? (i ? 1 : -1) : o.dirsek) * k * .5, (.68 + h[1]) / 2 - k], h], .062, o.ten || '#E9B48C'); };
    if (o.arka !== false) kol(o.arkaKol === undefined ? 0 : o.arkaKol);
    [0, 1].forEach(function (i) { var f = ayak[i]; uzuv([[i ? .062 : -.062, .4], [f[0], f[1] + .07]], .1, o.alt || '#2F4A7A'); S.kart(g, f[0] * b - .062 * b, -f[1] * b - .066 * b, .155 * b, .066 * b, .03 * b, ink); });
    S.sekil(g, [P([-.14, .74]), P([.14, .74]), P([.19, .37]), P([-.19, .37])], o.ust || '#C2415B', ink, w);
    if (o.arka === false) kol(0); kol(o.arkaKol === undefined ? 1 : 1 - o.arkaKol);
    S.yuz(g, 0, -.87 * b, .135 * b, o); g.restore();
  };

  /* ---- termometre: x orta, y haznenin ortası, h boru boyu, k doluluk ---- */
  S.termometre = function (g, x, y, h, k, o) {
    o = o || {}; var e = o.en || h * .11, ink = o.ink || '#1E2A4F', r = e * .95, w = Math.max(2.6, e * .2), renk = o.renk || '#D9364F', alt = y - r * .6;
    S.kart(g, x - e / 2, alt - h, e, h + e, e / 2, '#FFFFFF', ink, w); S.daire(g, x, y, r, renk, ink, w);
    var d = S.sinir(k, 0, 1) * (h - e * .6); g.fillStyle = renk; g.fillRect(x - e * .24, alt - d, e * .48, d + r * .6);
    if (o.cizgi) { g.strokeStyle = ink; g.lineWidth = Math.max(1.8, w * .6); for (var i = 0; i <= o.cizgi; i++) { var Y = alt - i / o.cizgi * (h - e * .6); g.beginPath(); g.moveTo(x + e * .5, Y); g.lineTo(x + e * (i % (o.buyuk || 1) ? .72 : .95), Y); g.stroke(); } }
    return { alt: alt, boy: h - e * .6 };
  };

  /* ---- büyüteç: tutulup gezdirilen yuvarlak pencere. o: ad, r(), ic(g, x, y, r), sinir() → [x0, y0, x1, y1], deg(x, y) ---- */
  S.buyutec = function (o) {
    var B = { x: 0, y: 0 }, T = S.tut({ ad: o.ad, cap: 2 * o.r(), cek: function (x, y) { B.koy(x, y); }, tus: function (dx, dy) { B.koy(B.x + dx * 16, B.y + dy * 16); }, birak: o.birak });
    B.tut = T; B.koy = function (x, y) { var s = o.sinir ? o.sinir() : [0, 0, S.w, S.h]; B.x = S.sinir(x, s[0], s[2]); B.y = S.sinir(y, s[1], s[3]); B.duzelt(); if (o.deg) o.deg(B.x, B.y); };
    B.duzelt = function () { var r = o.r(); T.el.style.width = T.el.style.height = 2 * r + 'px'; T.el.style.margin = -r + 'px 0 0 ' + -r + 'px'; T.yer(B.x, B.y); };
    B.ciz = function (g) {
      var r = o.r(), ink = o.ink || '#1E2A4F', w = Math.max(5, r * .085), c = o.sap || .78, C = Math.cos(c), Sn = Math.sin(c), L = r * .72; g.lineCap = 'round';
      [[w * 2.6, ink], [w * 1.5, TUT]].forEach(function (k) { g.strokeStyle = k[1]; g.lineWidth = k[0]; g.beginPath(); g.moveTo(B.x + C * (r + w), B.y + Sn * (r + w)); g.lineTo(B.x + C * (r + L), B.y + Sn * (r + L)); g.stroke(); });
      g.save(); g.beginPath(); g.arc(B.x, B.y, r, 0, 7); g.clip(); o.ic(g, B.x, B.y, r); g.restore(); S.daire(g, B.x, B.y, r, null, ink, w * 2); S.daire(g, B.x, B.y, r, null, TUT, w);
    };
    return B;
  };

  /* ---- kalıcı seçki: basılan yuvarlak seçili kalır (yüzey, tel, gezegen...). o: liste [[anahtar, ad, ciz(g, x, y, r)], ...], k (ilk seçili), deg(k), yer(i, n) → [x, y, r] ---- */
  S.secki = function (o) {
    var L = o.liste, C = { k: o.k === undefined ? null : o.k, acik: true };
    function yeri(i) { if (o.yer) return o.yer(i, L.length); var r = S.kisa ? 27 : 36 * S.sinir(S.b, .9, 1.3), a = r * 2.55, m = S.dik ? S.w / 2 : S.w * .71; return [m + (i - (L.length - 1) / 2) * a, S.dik ? S.h - S.altta - r - 4 : S.h - r - (S.kisa ? 10 : 20), r]; }
    C.alan = L.map(function (l) { return S.sec(l[1], function () { C.sec(l[0]); }); });
    C.sec = function (k, sessiz) { C.k = k; L.forEach(function (l, i) { C.alan[i].el.setAttribute('aria-pressed', l[0] === k ? 'true' : 'false'); }); if (!sessiz && o.deg) o.deg(k); };
    C.duzelt = function () { L.forEach(function (l, i) { var p = yeri(i); C.alan[i].yer(p[0] - p[2], p[1] - p[2], 2 * p[2], 2 * p[2]); C.alan[i].el.style.borderRadius = '50%'; }); };
    C.goster = function (b) { C.acik = b; C.alan.forEach(function (a) { a.el.style.display = b ? '' : 'none'; }); };
    C.ciz = function (g) { if (C.acik) L.forEach(function (l, i) { var p = yeri(i), s = l[0] === C.k; S.daire(g, p[0], p[1], p[2], s ? '#FFFFFF' : TUT); if (s) S.daire(g, p[0], p[1], p[2] - p[2] * .08, null, TUT, p[2] * .16); g.save(); l[2](g, p[0], p[1], p[2]); g.restore(); }); };
    C.duzelt(); return C;
  };

  /* ---- sönümlü yay: hedefe salınarak varan sayı ---- */
  S.yaylan = function (x, k, c) { var A = { x: x, h: x, v: 0 }; A.adim = function (dt) { var n = Math.max(1, Math.ceil(dt * 120)), d = dt / n; while (n--) { A.v += (k * (A.h - A.x) - c * A.v) * d; A.x += A.v * d; } return A.x; }; A.koy = function (y) { A.x = A.h = y; A.v = 0; }; A.durdu = function (e) { return Math.abs(A.x - A.h) < e && Math.abs(A.v) < e * 4; }; return A; };

  /* ---- sert diskler: esnek çarpışan tanecikler. o: n, w, h, r (sayı ya da işlev), v, tohum ---- */
  S.tanecik = function (o) {
    var N = o.n, X = [], Y = [], VX = [], VY = [], R = [], M = [], rnd = S.rasgele(o.tohum || 7), D = { X: X, Y: Y, VX: VX, VY: VY, R: R, M: M, n: N, w: o.w, h: o.h, v: o.v }, i, k;
    for (i = 0; i < N; i++) {
      var r = typeof o.r === 'function' ? o.r(i) : o.r, x = 0, y = 0, d; for (k = 0; k < 900; k++) { x = r + rnd() * (o.w - 2 * r); y = r + rnd() * (o.h - 2 * r); d = 0; for (var j = 0; j < i; j++) if (Math.hypot(x - X[j], y - Y[j]) < (r + R[j]) * 1.02) { d = 1; break; } if (!d) break; }
      var a = rnd() * 6.283, s = o.v * Math.sqrt(-Math.log(1 - rnd() * .98)) * Math.min(1, (o.r0 || r) / r * 1.2); X.push(x); Y.push(y); R.push(r); M.push(r * r); VX.push(Math.cos(a) * s); VY.push(Math.sin(a) * s);
    }
    D.hiz = function (v) { var e = 0; for (var i = 0; i < N; i++) e += M[i] * (VX[i] * VX[i] + VY[i] * VY[i]); var m = 0; for (i = 0; i < N; i++) m += M[i]; var k = v / Math.sqrt(e / m || 1e-9); for (i = 0; i < N; i++) { VX[i] *= k; VY[i] *= k; } D.v = v; };
    D.adim = function (dt) {
      var n = Math.max(1, Math.ceil(dt * D.v * 2.4 / (.5 * Math.min.apply(null, R)))), h = dt / n; n = Math.min(n, 14);
      while (n--) {
        for (var i = 0; i < N; i++) { X[i] += VX[i] * h; Y[i] += VY[i] * h; var r = R[i]; if (X[i] < r) { X[i] = r; VX[i] = Math.abs(VX[i]); } else if (X[i] > D.w - r) { X[i] = D.w - r; VX[i] = -Math.abs(VX[i]); } if (Y[i] < r) { Y[i] = r; VY[i] = Math.abs(VY[i]); } else if (Y[i] > D.h - r) { Y[i] = D.h - r; VY[i] = -Math.abs(VY[i]); } }
        for (i = 0; i < N; i++) for (var j = 0; j < i; j++) {
          var dx = X[i] - X[j], dy = Y[i] - Y[j], q = R[i] + R[j], u = dx * dx + dy * dy; if (u >= q * q || u < 1e-12) continue;
          var L = Math.sqrt(u), nx = dx / L, ny = dy / L, p = M[i] + M[j], e = (q - L) / p; X[i] += nx * e * M[j]; Y[i] += ny * e * M[j]; X[j] -= nx * e * M[i]; Y[j] -= ny * e * M[i];
          var vn = (VX[i] - VX[j]) * nx + (VY[i] - VY[j]) * ny; if (vn < 0) { var c = 2 * vn / p; VX[i] -= c * M[j] * nx; VY[i] -= c * M[j] * ny; VX[j] += c * M[i] * nx; VY[j] += c * M[i] * ny; }
        }
      }
    };
    return D;
  };

  /* ---- ses: tarayıcının kendi ses motoru, dosya yok. Yalnız S.ses.dugme() çağıran derslerde açılır; ses yoksa ya da kapalıysa ders sessiz sürer.
     Telefonda ses motoru ancak dokunuşun içinde uyanır, telefon kilitlenip açılınca yine uyandırılır. iPhone'un yan tuşu sessizdeyken sayfa sesleri kısılır; 'playback' denince video gibi sayılır, duyulur ---- */
  S.ses = (function () {
    var C = null, ana = null, dalga = null, acik = true, kur = false, sonDok = 0, calan = [], el = null, BOS = { f: function () {}, guc: function () {}, dur: function () {} };
    try { acik = localStorage.getItem('fen-ses') !== 'kapali'; } catch (e) {}
    function oturum() { try { if (acik && navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {} }
    function uyan(hep) { if (C && (hep || C.state !== 'running') && !document.hidden) try { var p = C.resume(); if (p && p.catch) p.catch(function () {}); } catch (e) {} }
    function ac() {
      if (!sonDok) return null;
      if (C === null) { oturum(); try { C = new (window.AudioContext || window.webkitAudioContext)(); ana = C.createGain(); ana.gain.value = acik ? .8 : 0; var K = C.createDynamicsCompressor(); ana.connect(K); K.connect(C.destination); } catch (e) { C = false; } }
      uyan(); return C && (C.state === 'running' || Date.now() - sonDok < 1000) ? C : null;             // motor uyurken saati durur, istenen sesler birikip ilk dokunuşta hep birden patlardı: Dokunuşun hemen ardı dışında uyuyan motordan ses istenmez
    }
    ['pointerdown', 'mousedown', 'pointerup', 'touchend', 'click', 'keydown'].forEach(function (o) { document.addEventListener(o, function (e) { if (kur && (o !== 'pointerdown' || e.pointerType === 'mouse')) { sonDok = Date.now(); ac(); } }, true); });   // tarayıcı sesi ancak dokunuştan sonra açar
    document.addEventListener('visibilitychange', function () { if (C && document.hidden) try { var p = C.suspend(); if (p && p.catch) p.catch(function () {}); } catch (e) {} else uyan(true); });
    function kanal(o, t) {                                         // ses seviyesi ve sağ sol yeri (o.pan: -1..1)
      var G = C.createGain(), V = G.vana = C.createGain(); G.gain.value = 0; G.gain.setValueAtTime(0, t); G.connect(V); if (o.pan && C.createStereoPanner) { var P = C.createStereoPanner(); P.pan.value = o.pan; V.connect(P); P.connect(ana); } else V.connect(ana); return G;
    }
    function sar(N, G, t, son) {                                   // çalan sesi listeye al, denetimini ver
      N.start(t); if (son) N.stop(son); var X = { f: function (v) { if (N.frequency) N.frequency.setTargetAtTime(v, C.currentTime, .015); }, guc: function (v) { G.gain.cancelScheduledValues(C.currentTime); G.gain.setTargetAtTime(Math.max(0, v), C.currentTime, .04); }, dur: function () { try { G.vana.gain.setTargetAtTime(0, C.currentTime, .03); N.stop(C.currentTime + .3); } catch (e) {} } };   // susturmak ayrı vanadan: sönen sesin kendi ayarına dokunulursa ses bir an geri patlar
      calan.push(X); N.onended = function () { var i = calan.indexOf(X); if (i >= 0) calan.splice(i, 1); }; return X;
    }
    function gur(sure) { var n = Math.ceil(C.sampleRate * sure), b = C.createBuffer(1, n, C.sampleRate), d = b.getChannelData(0), r = S.rasgele(97), i; for (i = 0; i < n; i++) d[i] = r() * 2 - 1; return b; }
    return {
      /* çekilip bırakılan tel. f: hertz; o: guc, sure, pan, gecik. Dönen: f(v) çalarken inceltir, kalınlaştırır; dur() */
      tel: function (f, o) {
        o = o || {}; if (!ac()) return BOS; var t = C.currentTime + (o.gecik || 0), s = o.sure || 2.4, N = C.createOscillator(), F = C.createBiquadFilter(), G = kanal(o, t), i;
        if (!dalga) { var a = new Float32Array(26), b = new Float32Array(26); for (i = 1; i < 26; i++) b[i] = Math.sin(i * Math.PI * .21) / i; dalga = C.createPeriodicWave(a, b); }
        N.setPeriodicWave(dalga); N.frequency.value = f; F.type = 'lowpass'; F.Q.value = .3; F.frequency.setValueAtTime(Math.min(11000, f * 13), t); F.frequency.exponentialRampToValueAtTime(f * 2.4, t + s * .8);
        N.connect(F); F.connect(G); G.gain.linearRampToValueAtTime(o.guc || .5, t + .006); G.gain.exponentialRampToValueAtTime(.0006, t + s); return sar(N, G, t, t + s + .05);
      },
      /* sürekli yumuşak ses. o: guc, pan */
      ton: function (f, o) { o = o || {}; if (!ac()) return BOS; var t = C.currentTime, N = C.createOscillator(), G = kanal(o, t); N.type = 'triangle'; N.frequency.value = f; N.connect(G); G.gain.setTargetAtTime(o.guc === undefined ? .25 : o.guc, t, .03); return sar(N, G, t); },
      /* çalar saat: durana dek çalar. Dönen: guc(0..1), dur() */
      zil: function (o) {
        o = o || {}; if (!ac()) return BOS; var sr = C.sampleRate, n = Math.floor(sr * .5), b = C.createBuffer(1, n, sr), d = b.getChannelData(0), V = 11, i, k, m;
        for (k = 0; k < V; k++) { var T = k % 2 ? [2230, 3470, 5480, 6900] : [2090, 3290, 5130, 6600], s0 = Math.floor(k * n / V); for (i = 0; i < n; i++) { var u = i / sr, e = Math.exp(-u * 26); if (e < .002) break; var y = 0; for (m = 0; m < 4; m++) y += Math.sin(6.2832 * T[m] * u) * [1, .6, .35, .2][m] * Math.exp(-u * m * 9); d[(s0 + i) % n] += y * e * .4; } }
        var N = C.createBufferSource(), t = C.currentTime, G = kanal(o, t); N.buffer = b; N.loop = true; N.connect(G); G.gain.setTargetAtTime(o.guc === undefined ? .3 : o.guc, t, .02); return sar(N, G, t);
      },
      /* kısa cık (yarasa, su damlası). o: f0, f1, sure, guc, pan, gecik */
      cik: function (o) { o = o || {}; if (!ac()) return BOS; var t = C.currentTime + (o.gecik || 0), s = o.sure || .07, N = C.createOscillator(), G = kanal(o, t); N.frequency.setValueAtTime(o.f0 || 3400, t); N.frequency.exponentialRampToValueAtTime(o.f1 || 1700, t + s); N.connect(G); G.gain.linearRampToValueAtTime(o.guc || .3, t + s * .12); G.gain.exponentialRampToValueAtTime(.0006, t + s); return sar(N, G, t, t + s + .02); },
      /* davul vuruşu: kalın gövde ile derinin ilk çarpması. Telefonun küçük hoparlörü gövdeyi veremez, orada davulu çarpma duyurur */
      davul: function (o) {
        o = o || {}; if (!ac()) return BOS; var t = C.currentTime + (o.gecik || 0), g = o.guc || .7, son = BOS;
        [['triangle', 760, 420, .06, .2, .62], ['sine', 190, 72, .16, .42, 1]].forEach(function (q) { var N = C.createOscillator(), G = kanal(o, t); N.type = q[0]; N.frequency.setValueAtTime(q[1], t); N.frequency.exponentialRampToValueAtTime(q[2], t + q[3]); N.connect(G); G.gain.linearRampToValueAtTime(g * q[5], t + .004); G.gain.exponentialRampToValueAtTime(.0006, t + q[4]); son = sar(N, G, t, t + q[4] + .03); }); return son;
      },
      /* zil: tek vuruş, çınlayıp söner. o: guc */
      cinla: function (o) { o = o || {}; if (!ac()) return BOS; var t = C.currentTime, g = o.guc || 1, son = BOS; [[5.4, .09, .28], [2.76, .2, .6], [2, .1, .9], [1, .34, 1.3]].forEach(function (q) { var N = C.createOscillator(), G = kanal(o, t); N.frequency.value = 1180 * q[0]; N.connect(G); G.gain.linearRampToValueAtTime(q[1] * g, t + .003); G.gain.exponentialRampToValueAtTime(.0004, t + q[2]); son = sar(N, G, t, t + q[2] + .03); }); return son; },
      /* saat tıkı. o: ince (yan yana iki saat ayrılsın diye), guc */
      tik: function (o) { o = o || {}; if (!ac()) return BOS; var t = C.currentTime, N = C.createOscillator(), G = kanal(o, t), f = o.ince ? 2300 : 1350; N.type = 'triangle'; N.frequency.setValueAtTime(f * 1.5, t); N.frequency.exponentialRampToValueAtTime(f, t + .012); N.connect(G); G.gain.linearRampToValueAtTime(o.guc || .5, t + .002); G.gain.exponentialRampToValueAtTime(.0006, t + .055); return sar(N, G, t, t + .07); },
      /* patlayan balon: kısa, kuru. o: guc */
      pat: function (o) { o = o || {}; if (!ac()) return BOS; var t = C.currentTime, g = o.guc || .6, N = C.createBufferSource(), F = C.createBiquadFilter(), G = kanal(o, t), M = C.createOscillator(), H = kanal(o, t); N.buffer = gur(.2); F.type = 'bandpass'; F.frequency.value = 1500; F.Q.value = .5; N.connect(F); F.connect(G); G.gain.linearRampToValueAtTime(1.6 * g, t + .002); G.gain.exponentialRampToValueAtTime(.0006, t + .1); sar(N, G, t, t + .12); M.frequency.setValueAtTime(420, t); M.frequency.exponentialRampToValueAtTime(110, t + .07); M.connect(H); H.gain.linearRampToValueAtTime(g, t + .002); H.gain.exponentialRampToValueAtTime(.0006, t + .11); return sar(M, H, t, t + .13); },
      /* hışırtı: su, rüzgâr. Tek bir perdenin çevresinde; o: f, q, guc. Dönen: f(v), guc(v), dur() */
      hisirti: function (o) { o = o || {}; if (!ac()) return BOS; var t = C.currentTime, N = C.createBufferSource(), F = C.createBiquadFilter(), G = kanal(o, t); N.buffer = gur(1.7); N.loop = true; F.type = 'bandpass'; F.frequency.value = o.f || 600; F.Q.value = o.q || 9; N.connect(F); F.connect(G); G.gain.setTargetAtTime(o.guc === undefined ? .5 : o.guc, t, .04); var X = sar(N, G, t); X.f = function (v) { F.frequency.setTargetAtTime(v, C.currentTime, .03); }; return X; },
      sus: function () { calan.slice().forEach(function (x) { x.dur(); }); },
      /* geri okunun yanındaki küçük hoparlör: sesi açar, kapatır; seçim sonraki derslerde de geçerli */
      dugme: function () {
        if (el) return; kur = true; el = document.createElement('button'); el.type = 'button'; el.id = 'hop'; document.body.appendChild(el); document.body.classList.add('sesli');
        function yaz() { el.setAttribute('aria-label', acik ? 'Sesi kapat' : 'Sesi aç'); el.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.500 9.500z"/>' + (acik ? '<path d="M15.500 9a4.200 4.200 0 0 1 0 6M18.300 6.300a8 8 0 0 1 0 11.400"/>' : '<path d="m16 9.500 5 5m0-5-5 5"/>') + '</svg>'; }
        el.onclick = function () { acik = !acik; try { localStorage.setItem('fen-ses', acik ? 'acik' : 'kapali'); } catch (e) {} oturum(); if (ac()) { var t = C.currentTime, v = ana.gain; v.cancelScheduledValues(t); v.setTargetAtTime(acik ? .8 : 0, t, .02); v.setValueAtTime(acik ? .8 : 0, t + .15); } yaz(); }; yaz();
      },
      acikMi: function () { return acik; }, ic: function () { return { C: C, ana: ana, n: calan.length }; }
    };
  })();
  var tem = S.temizle; S.temizle = function () { tem(); S.ses.sus(); };       // adım değişince ses de susar
})();

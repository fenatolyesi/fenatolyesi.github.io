/* Kaykay pisti: hareketin hesabı. Uzunluk metre, süre saniye. Çizimle işi yoktur.
   Biçim: yatay yerleri sabit noktalardan geçen yol. İki nokta arası yay, düz parça, yay diye gider; kavis yarıçapı hiçbir zaman
   aralığın yaklaşık yarısından küçük olmaz. Bu yüzden dar kuyu, sivri tepe kurulamaz (yükseklik farkı aralığın 0,8 katını geçmedikçe).
   Sürat her an enerji farkından bulunur, bu yüzden sürtünme yokken toplam enerji hiç kaymaz. */
function Pist(o) {
  'use strict';
  o = o || {};
  var P = { W: o.W || 10, H: 3, g: o.g || 9.8, mu: o.mu || 0, x: 1, v: 0, E: 0, E0: 0, isi: 0, serbest: false, acik: !!o.acik }, N = [], S = [];
  /* a0 açısıyla başlayıp a1 açısıyla biten, w genişlikte D kadar yükselen parça: yay (R), düz, yay (R) */
  function parca(w, D, a0, a1) {
    var iki = D ? (w * w + D * D) / (4 * D) : w * 4, R = Math.min(w * 1.6, w / 2 + (iki - w / 2) * .5), a, b, m, i, L;
    for (var t = 0; t < 40; t++, R *= .93) {
      var ust = Math.min(1.5, Math.asin(Math.min(1, (w / R + Math.sin(a0) + Math.sin(a1)) / 2)));                  // düz parçanın boyu eksiye düşmesin
      a = 0; b = ust; for (i = 0; i < 50; i++) { m = (a + b) / 2; if (yuk(m) < D) a = m; else b = m; }
      if (Math.abs(yuk(a) - D) < 1e-4) break;
    }
    function duz(m) { return (w - R * Math.abs(Math.sin(m) - Math.sin(a0)) - R * Math.abs(Math.sin(m) - Math.sin(a1))) / Math.cos(m); }
    function yuk(m) { return R * Math.abs(Math.cos(a0) - Math.cos(m)) + duz(m) * Math.sin(m) + R * Math.abs(Math.cos(m) - Math.cos(a1)); }
    L = duz(a); return { w: w, a: a, a0: a0, a1: a1, R: R, L: L, x1: R * Math.abs(Math.sin(a) - Math.sin(a0)), y1: R * Math.abs(Math.cos(a0) - Math.cos(a)), D: D };
  }
  function aci(p, u) {                                                          // parçanın başından u kadar ötede yolun açısı
    if (u < p.x1) return Math.asin(Math.sin(p.a0) + (p.a > p.a0 ? u : -u) / p.R);
    var x2 = p.x1 + p.L * Math.cos(p.a); if (u <= x2) return p.a;
    return Math.asin(Math.max(-1, Math.min(1, Math.sin(p.a) + (p.a1 > p.a ? u - x2 : x2 - u) / p.R)));
  }
  function yer(p, u) {
    var t = aci(p, u), x2 = p.x1 + p.L * Math.cos(p.a);
    if (u < p.x1) return p.R * Math.abs(Math.cos(p.a0) - Math.cos(t));
    if (u <= x2) return p.y1 + (u - p.x1) * Math.tan(p.a);
    return p.y1 + p.L * Math.sin(p.a) + p.R * Math.abs(Math.cos(p.a) - Math.cos(t));
  }
  /* noktalar: [[x, y], ...]. Tepe ve çukurda yol yataydır; hep çıkan ya da hep inen yerde iki yanın yatık olanına uyar */
  P.kur = function (n) {
    N = n; S = []; var k = [], i, a = [0]; for (i = 0; i < n.length - 1; i++) k.push(Math.atan2(n[i + 1][1] - n[i][1], n[i + 1][0] - n[i][0]));
    for (i = 1; i < k.length; i++) a.push(k[i - 1] * k[i] > 0 ? Math.min(Math.abs(k[i - 1]), Math.abs(k[i])) * .85 : 0); a.push(0);
    for (i = 0; i < k.length; i++) { var p = parca(n[i + 1][0] - n[i][0], Math.abs(n[i + 1][1] - n[i][1]), a[i], a[i + 1]); p.x = n[i][0]; p.y = n[i][1]; p.yon = k[i] < 0 ? -1 : 1; S.push(p); }
    P.W = n[n.length - 1][0];
  };
  function bul(x) { for (var i = 0; i < S.length - 1; i++) if (x < S[i + 1].x) return S[i]; return S[S.length - 1]; }
  P.y = function (x) { if (x <= 0) return N[0][1]; if (x >= P.W) return N[N.length - 1][1]; var p = bul(x); return p.y + p.yon * yer(p, x - p.x); };
  P.egim = function (x) { if (x <= 0 || x >= P.W) return 0; var p = bul(x); return p.yon * Math.tan(aci(p, x - p.x)); };
  P.kavis = function () { return S.reduce(function (e, p) { return Math.min(e, p.a === p.a0 && p.a === p.a1 ? 1e9 : p.R); }, 1e9); };           // en dar yerin yarıçapı
  P.koy = function (x) { P.x = Math.max(.02, Math.min(P.W - .02, x)); P.v = 0; P.E = P.E0 = P.g * P.y(P.x); P.isi = 0; P.serbest = false; };
  P.birak = function () { P.serbest = true; };
  P.it = function (e, yon) { P.E += e; P.E0 += e; P.v = (yon || 1) * Math.sqrt(P.v * P.v + 2 * e); };                                          // itme: kütle başına e kadar enerji verir
  P.adim = function (dt) {
    if (!P.serbest) return;
    var n = Math.max(1, Math.ceil(dt / .001)), h = dt / n;
    for (var i = 0; i < n; i++) {
      var e = P.egim(P.x), L = Math.sqrt(1 + e * e), k;
      P.v += -P.g * e / L * h;
      if (P.mu && P.v) { var kayip = Math.min(P.mu * P.g / L * Math.abs(P.v) * h, Math.max(0, P.E - P.g * P.y(P.x))); P.E -= kayip; P.isi += kayip; var fr = P.mu * P.g / L * h; P.v = Math.abs(P.v) > fr ? P.v - (P.v < 0 ? -fr : fr) : 0; }
      P.x += P.v / L * h;
      if (!P.acik) { if (P.x < .02) { P.x = .02; P.v = Math.abs(P.v); } if (P.x > P.W - .02) { P.x = P.W - .02; P.v = -Math.abs(P.v); } }
      k = 2 * (P.E - P.g * P.y(P.x));
      if (k > .02 * P.g / 9.8) P.v = (P.v < 0 ? -1 : 1) * Math.sqrt(k);
      else if (P.mu && Math.abs(e) < P.mu && Math.abs(P.v) < .05) { P.v = 0; P.isi = P.E0 - P.g * P.y(P.x); P.E = P.E0 - P.isi; P.serbest = false; return; }
    }
  };
  P.pot = function () { return Math.min(P.g * P.y(P.x), P.E0 - P.isi); };      // kütle başına, joule/kilogram; dönüş noktasındaki binde birlik aşımı kırpar
  P.kin = function () { return P.E0 - P.isi - P.pot(); };
  P.kur(o.nokta || [[0, P.H], [P.W / 2, 0], [P.W, P.H]]); P.koy(P.x); return P;
}
if (typeof module !== 'undefined') module.exports = Pist;

(function () {
  var P = []; [[[-90, 146], [40, 146], [60, 372], [158, 372]], [[158, 372], [246, 372], [262, 190], [420, 190]]].forEach(function (b) {
    for (var i = 0; i <= 60; i++) { var t = i / 60, u = 1 - t, k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t], d = [-3 * u * u, 3 * u * u - 6 * u * t, 6 * u * t - 3 * t * t, 3 * t * t], x = 0, y = 0, dx = 0, dy = 0; for (var j = 0; j < 4; j++) { x += k[j] * b[j][0]; y += k[j] * b[j][1]; dx += d[j] * b[j][0]; dy += d[j] * b[j][1]; } var L = Math.hypot(dx, dy) || 1; P.push([x + dy / L * 21, y - dx / L * 21]); }
  });
  var U = [0]; for (var i = 1; i < P.length; i++) U.push(U[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  function noktada(s) { for (var i = 1; i < U.length - 1 && U[i] < s; i++); var k = (s - U[i - 1]) / ((U[i] - U[i - 1]) || 1); return [ara(P[i - 1][0], P[i][0], k), ara(P[i - 1][1], P[i][1], k)]; }
  var s0 = 0, s1 = 0, yb = 214; for (i = 1; i < P.length; i++) { if (P[i - 1][1] < yb && P[i][1] >= yb) s0 = U[i]; if (P[i - 1][1] > yb && P[i][1] <= yb) s1 = U[i]; }
  return { sure: 3.6, ciz: function (t) { var s = ara(s0, s1, (1 - Math.cos(t / 3.6 * 2 * Math.PI)) / 2), p = noktada(s); ko('top1', p[0], p[1], (s - s0) / 21 * 57.3); } };
})()

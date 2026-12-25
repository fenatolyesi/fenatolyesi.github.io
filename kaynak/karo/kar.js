// ayak kalkar, karın üstüne iner; kar tozar ama ayak batmaz
{ sure: 2.6, ciz: function (t) {
  var k = t < .7 ? yum(t / .7) : t < 1.02 ? 1 - (t - .7) * (t - .7) / .1024 : 0, s = t - 1.02, b = s > 0 ? 5 * Math.exp(-s * 5) * Math.cos(s * 16) : 0, p = s / .62;
  ko('kar-ayak', 150, 158 - 52 * k + b, -7 * k); $('kar-toz').setAttribute('opacity', s > 0 && p < 1 ? 1 : 0);
  [[-1, 74], [-.72, 46], [.74, 52], [1, 70]].forEach(function (v, i) { var e = $('kar-t' + (i + 1)); e.setAttribute('cx', 150 + v[0] * (112 + 40 * p)); e.setAttribute('cy', 164 - v[1] * 3 * p * (1 - p)); });
} }

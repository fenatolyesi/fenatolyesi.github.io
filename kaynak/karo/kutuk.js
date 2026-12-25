// çivi suya düşüp batar, kütük yalnız sallanır
{ sure: 3.4, ciz: function (t) {
  var d = Math.min(t, .42), y = 76 + 230 * d * d, s = Math.max(0, t - .42), g = yum((t - 2.6) / .7), w = Math.sin(s * 5) * Math.exp(-s * 1.1) * (t > .42 ? 1 : 0), k = s / .75;
  y = t < 2.6 ? y + 95 * s : 76; ko('kutuk-civi', 252, y, t < 2.6 ? 9 * Math.min(1, s) : 0); $('kutuk-civi').setAttribute('opacity', t < 2.3 ? 1 : t < 2.6 ? 1 - yum((t - 2.3) / .3) : g);
  ko('kutuk-log', 112, 143 + 5 * w, 1.6 * w); $('kutuk-damla').setAttribute('opacity', s > 0 && k < 1 ? 1 : 0);
  [[-22, 64], [6, 92], [26, 56]].forEach(function (v, i) { var e = $('kutuk-d' + (i + 1)); e.setAttribute('cx', 252 + v[0] * k * 1.3); e.setAttribute('cy', 130 - v[1] * 2.4 * k * (1 - k)); });
} }

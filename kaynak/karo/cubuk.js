{ sure: 3.6, ciz: function (t) {
  var k = yum(t / 1.1) * (1 - yum((t - 2) / 1.3)), x = 112 + 46 * k, y = 232 - 80 * k, h = 172 + 0 * k; ['cubuk-a', 'cubuk-u'].forEach(function (i) { $(i).setAttribute('x', x.toFixed(2)); $(i).setAttribute('y', y.toFixed(2)); });
  var e = $('cubuk-h'), s = Math.sin(t / 3.6 * 6.2832 * 3) * yum(t / .4) * (1 - yum((t - 3) / .6)); e.setAttribute('cx', h.toFixed(1)); e.setAttribute('rx', (22 + 9 * Math.abs(s)).toFixed(1)); e.setAttribute('ry', (5 + 2 * Math.abs(s)).toFixed(1));
} }

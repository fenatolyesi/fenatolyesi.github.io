// Elma yayı uzatır, yay salınıp eski yerinde durur
{ sure: 3.4, ciz: function (t) {
  var k = t <= 0 || t >= 3.4 ? 0 : t < .5 ? yum(t / .5) : Math.exp(-(t - .5) * 1.45) * Math.cos((t - .5) * 6.6) * (1 - yum((t - 2.8) / .6)), y1 = 111 + 38 * k, y0 = 19, n = 7, R = 19, a = y0 + 9, b = y1 - 9, p = (b - a) / n, e = Math.min(6.5, p * .42), on = '', ar = 'M184 ' + y0 + 'V' + (y0 + 3) + 'L165 ' + a.toFixed(1), i, j;
  function N(u) { return (184 - R * Math.cos(u)).toFixed(1) + ' ' + (a + p * u / 6.28318 + e * Math.sin(u)).toFixed(1); }
  for (i = 0; i < n; i++) for (j = 0; j <= 8; j++) { on += (j ? 'L' : 'M') + N(6.28318 * i + Math.PI * j / 8); ar += (j ? 'L' : 'M') + N(6.28318 * i + Math.PI * (1 + j / 8)); }
  ar += 'M165 ' + b.toFixed(1) + 'L184 ' + (y1 - 3).toFixed(1) + 'V' + y1.toFixed(1); ['yay-arka', 'yay-arka2'].forEach(function (d) { $(d).setAttribute('d', ar); }); ['yay-on', 'yay-on2'].forEach(function (d) { $(d).setAttribute('d', on); }); ko('yay-alt', 0, y1);
} }

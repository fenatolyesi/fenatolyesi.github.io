// balon duvarda durur, saça uğrayıp saçları peşinden kaldırır, yine duvara yapışır
{ sure: 4, ciz: function (t) {
  var k = yum((t - .7) / .8) * (1 - yum((t - 2.3) / .8)), x = ara(199, 158, k), y = ara(84, 100, k), s = 2 * Math.sin(6.2832 * t / 4), d = '', i;
  ko('duvar-balon', x, y, 6 * Math.sin(3.1416 * k) * (t < 2 ? -1 : 1));
  for (i = 0; i < 6; i++) { var a = -1.25 + i * .24, x0 = 78 + 34 * Math.cos(a), y0 = 130 + 36 * Math.sin(a), q = ara(.42, 1, k), bx = 116 + i * 2.4, by = 190 - i * 3, hx = x - 35, hy = y - 22 + i * 11, ex = ara(bx, hx, q) + s * (1 - k), ey = ara(by, hy, q);
    d += 'M' + x0.toFixed(1) + ' ' + y0.toFixed(1) + 'Q' + ara(x0 + 16, (x0 + ex) / 2, q).toFixed(1) + ' ' + ara(y0 + 18, Math.min(y0, ey) - 10, q).toFixed(1) + ' ' + ex.toFixed(1) + ' ' + ey.toFixed(1); }
  $('duvar-sac').setAttribute('d', d); $('duvar-sac2').setAttribute('d', d);
} }

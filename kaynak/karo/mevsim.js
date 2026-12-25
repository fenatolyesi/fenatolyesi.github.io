// Yaz kılığındaki Dünya Güneş'e yaklaşıp geri döner: yazın daha mı yakınız?
{ sure: 3.4, ciz: function (t) {
  var k = yum(t / 1.2) * (1 - yum((t - 1.9) / 1.4)), x = ara(100, 156, k), y = ara(152, 142, k), dx = 304 - x, dy = 68 - y, d = Math.hypot(dx, dy), c = $('mevsim-uzak'), a = 87 / d, b = 1 - 75 / d;
  ko('mevsim-dunya', x, y, k * 8); [x + dx * a, y + dy * a, x + dx * b, y + dy * b].forEach(function (v, i) { c.setAttribute(['x1', 'y1', 'x2', 'y2'][i], v.toFixed(1)); }); c.setAttribute('opacity', b > a + .02 ? 1 : 0);
} }

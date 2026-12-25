// penguen zıplar, buz biraz batıp geri çıkar
{ sure: 3.2, ciz: function (t) {
  var z = ara(0, 1, (t - .35) / .62), h = z > 0 && z < 1 ? 4 * z * (1 - z) * 30 : 0, s = Math.max(0, t - .97), k = Math.exp(-s * 1.5) * (1 - yum((t - 2.4) / .8)), y = s ? 11 * Math.sin(s * 5.2) * k : 0, a = s ? 2.4 * Math.sin(s * 4.4) * k : 0, c = t < .35 ? Math.sin(t / .35 * Math.PI) : 0;
  ko('yuzenbuz-dag', 150, 138 + y, a); ko('yuzenbuz-pen', 150, 96 + y - h + 2 * c, a); var f = z > 0 && z < 1 ? 62 * Math.sin(z * Math.PI) : 0; ko('yuzenbuz-sol', -15, -34, f); ko('yuzenbuz-sag', 15, -34, -f);
  var d = 'M-900 138', x, g = Math.min(1, s * 3) * k; for (x = -240; x <= 540; x += 12) { var u = Math.abs(x - 150) - 84; d += 'L' + x + ' ' + (138 - (u > 0 ? 7 * g * Math.sin(s * 7 - u * .055) * Math.exp(-u / 130) : 0)).toFixed(1); } $('yuzenbuz-su').setAttribute('d', d + 'H1200');
} }

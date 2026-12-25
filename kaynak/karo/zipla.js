// top her zıplayışta biraz daha alçakta kalır, durur; sonra baştaki yerine döner
{ sure: 3.4, ciz: function (t) {
  var u = Math.min(t, 2.6) / .41, E = 1, a = 0, s = 1, tp = 0, h = 0, e = 0, n = 0, x = 46 + 34.39 * Math.min(u, 6.165);
  while (u > a + s && n <= 5) { a += s; E *= 0.62; n++; s = 2 * Math.sqrt(E); tp = a + s / 2; }
  if (n <= 5) { h = Math.max(0, E - (u - tp) * (u - tp)); e = n || u > .9 ? Math.sqrt(E) * Math.max(0, 1 - Math.min(n ? u - a : 9, a + s - u) / .13) : 0; }
  if (t > 2.95) { h = 1; x = 46; e = 0; }
  $('zipla-top').setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + (164 - h * 112 + e * 8).toFixed(1) + ')'); $('zipla-ic').setAttribute('transform', 'scale(' + (1 + .2 * e).toFixed(3) + ' ' + (1 - .29 * e).toFixed(3) + ') rotate(' + (t > 2.95 ? 0 : (x - 46) * .8).toFixed(1) + ')');
  $('zipla-top').setAttribute('opacity', t < 2.7 ? 1 : t < 2.95 ? 1 - yum((t - 2.7) / .25) : yum((t - 2.98) / .35));
} }

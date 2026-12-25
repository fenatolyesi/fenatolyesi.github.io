{ sure: 3.4, ciz: function (t) {
  var k = yum(t / .55) * (1 - yum((t - 2.8) / .6)), y = $('ayna-yol').children, kap = t > 1.25 && t < 1.55 ? Math.abs(t - 1.4) / .15 : 1; $('ayna-isik').setAttribute('opacity', k > .002 ? 1 : 0);
  for (var i = 0; i < y.length; i++) y[i].setAttribute('stroke-dasharray', k.toFixed(3) + ' 2');
  $('ayna-leke').setAttribute('opacity', yum((k - .9) / .1)); $('ayna-goz').setAttribute('transform', 'translate(0 ' + (62 - 62 * kap).toFixed(1) + ') scale(1 ' + kap.toFixed(2) + ')'); ko('ayna-bebek', -3 * k, 3.5 * k);
} }

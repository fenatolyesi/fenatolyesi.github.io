{ sure: 3.2, ciz: function (t) {
  var e = yum(t / .5) * (1 - yum((t - 2.7) / .5)), a = 11 * Math.sin(t / 3.2 * 12.566) * e, s = 1 + .13 * yum((t - .5) / .8) * (1 - yum((t - 1.9) / .9)), g = Math.max(.1, Math.min(1, Math.abs(t - 1.6) / .11));
  $('kasik-bas').setAttribute('transform', 'translate(150 106) rotate(' + a.toFixed(2) + ') scale(' + s.toFixed(4) + ') translate(-150 -106)'); $('kasik-g1').setAttribute('ry', (6 * g).toFixed(2)); $('kasik-g2').setAttribute('ry', (6 * g).toFixed(2));
} }

// bulut güneşin önünden çekilir, balon şişer; bulut dönünce eski boyuna iner
{ sure: 4.4, ciz: function (t) {
  var b = yum(t / 1) * (1 - yum((t - 2.6) / 1)), s = yum((t - .7) / 1.2) * (1 - yum((t - 3.1) / 1.2)), k = .8 + .2 * s, e = 2.2 * Math.sin(6.2832 * t / 4.4);
  $('balon-bulut').setAttribute('transform', 'translate(' + (256 + 110 * b).toFixed(1) + ' 92)');
  $('balon-govde').setAttribute('transform', 'translate(118 164) rotate(' + e.toFixed(2) + ') scale(' + k.toFixed(3) + ')');
  $('balon-ip').setAttribute('d', 'M118 169Q' + (121 + e).toFixed(1) + ' 188 118 203');
} }

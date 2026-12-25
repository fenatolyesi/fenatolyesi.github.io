// Ayakkabı buzda kayar, halıya gelince durur
{ sure: 3.2, ciz: function (t) {
  var x = 0, a = 0, iz = 0, U = 50; if (t > .2 && t < 1) { var k = (t - .2) / .8; x = U * k * k * (1.6 - .6 * k); iz = Math.sin(k * Math.PI) * .9; } else if (t >= 1 && t < 1.9) { var s = t - 1; x = U; a = 9 * Math.exp(-3.4 * s) * Math.sin(s * 11) * (1 - s / .9); } else if (t >= 1.9 && t < 3.1) { var q = (t - 1.9) / 1.2; x = U * (1 - q * q * (3 - 2 * q)); }
  $('surtunme-a').setAttribute('transform', 'translate(' + x.toFixed(1) + ' 0) rotate(' + Math.max(0, a).toFixed(1) + ' 158 193)'); var g = $('surtunme-iz'); g.setAttribute('opacity', iz.toFixed(2)); g.setAttribute('transform', 'translate(' + (x * .8).toFixed(1) + ' 0)');
} }

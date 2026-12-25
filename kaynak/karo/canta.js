// Çanta Ay'da yavaşça zıplar
{ sure: 4, ciz: function (t) {
  var y = 0, a = 0; if (t > .15 && t < 2.75) { var k = (t - .15) / 2.6; y = 4 * k * (1 - k) * 62; a = Math.sin(k * Math.PI) * -7; } else if (t >= 2.75 && t < 3.85) { var q = (t - 2.75) / 1.1; y = 4 * q * (1 - q) * 11; a = Math.sin(q * Math.PI) * 2; }
  $('canta-c').setAttribute('transform', 'translate(0 ' + (-y).toFixed(1) + ') rotate(' + a.toFixed(1) + ' 142 150)'); var g = $('canta-golge'); g.setAttribute('rx', (48 - y * .28).toFixed(1)); g.setAttribute('opacity', (1 - y / 130).toFixed(2));
} }

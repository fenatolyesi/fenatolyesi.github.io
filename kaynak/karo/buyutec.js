{ sure: 3.4, ciz: function (t) {
  var k = yum(t / 1.2) * (1 - yum((t - 2.1) / 1.2)), q = yum((k - .55) / .45), r = 34 - 30 * k; ko('buyutec-m', 0, -30 * k);
  $('buyutec-l').setAttribute('rx', r.toFixed(2)); $('buyutec-l').setAttribute('ry', (r * .53).toFixed(2)); $('buyutec-h').setAttribute('opacity', (.95 * yum((k - .1) / .8)).toFixed(3));
  $('buyutec-y').setAttribute('transform', 'translate(146 172) scale(' + (30 * q).toFixed(2) + ' ' + (22 * q).toFixed(2) + ')');
} }

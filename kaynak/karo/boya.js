// damla düşer, suda kıvrılır; yeni damla belirir
{ sure: 3.2, ciz: function (t) {
  var d = Math.min(1, t * t / .16), g = yum((t - .42) / 1.7), y = yum((t - 2.3) / .7), dusuk = t < .42 ? 1 : 0, a = t > .4 && t < 2 ? 5 * Math.exp(-(t - .4) * 2.4) * Math.sin((t - .4) * 13) : 0;
  $('boya-damla').setAttribute('transform', 'translate(150 ' + (dusuk ? ara(40, 88, d) : 40).toFixed(1) + ') scale(' + (dusuk ? 1 : y).toFixed(3) + ')');
  $('boya-bulut').setAttribute('transform', 'translate(150 93) scale(' + (t < .42 ? 1 - .55 * d : ara(.45, 1, g)).toFixed(3) + ' ' + (t < .42 ? 1 - .55 * d : ara(.45, 1, g)).toFixed(3) + ')'); $('boya-bulut').setAttribute('opacity', t < .42 ? (1 - d).toFixed(2) : Math.min(1, (t - .42) * 8).toFixed(2));
  $('boya-yuz').setAttribute('d', 'M68 92Q109 ' + (92 - a).toFixed(1) + ' 150 ' + (92 + a).toFixed(1) + 'T232 92');
} }

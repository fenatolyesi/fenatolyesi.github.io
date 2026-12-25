// çocuk ipe asılır, kova azıcık kalkıp geri iner
{ sure: 3, ciz: function (t) {
  var h = t < .3 ? 0 : t < 1 ? yum((t - .3) / .7) * 7 : t < 1.9 ? 7 + Math.sin((t - 1) * 32) * .5 * Math.min(1, (t - 1) * 8) * Math.min(1, (1.9 - t) * 8) : t < 2.2 ? 7 * (1 - yum((t - 1.9) / .3)) : t < 2.5 ? 1.6 * Math.sin((t - 2.2) / .3 * Math.PI) : 0;
  ko('makara-k', 0, -h); ko('makara-i', 0, h); $('makara-c').setAttribute('transform', 'translate(0 202) scale(1 ' + (1 - h * .0115).toFixed(4) + ') translate(0 -202)'); ko('makara-t', 168, 74, -h * 2 || .01); ko('makara-b', 168, 74, -h * 2 || .01);
} }

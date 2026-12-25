// çocuk iki kez zıplar, baba ancak azıcık kalkar
{ sure: 3, ciz: function (t) {
  var z = 0, a = 0, k; if (t > .2 && t < .75) { k = (t - .2) / .55; z = 72 * k * (1 - k); } else if (t >= .75 && t < 1.35) a = 4.6 * Math.sin((t - .75) / .6 * Math.PI); else if (t >= 1.35 && t < 1.85) { k = (t - 1.35) / .5; z = 60 * k * (1 - k); } else if (t >= 1.85 && t < 2.5) a = 5.4 * Math.sin((t - 1.85) / .65 * Math.PI);
  $('tahterevalli-t').setAttribute('transform', 'rotate(' + a.toFixed(2) + ' 150 156.1)'); ko('tahterevalli-c0', 0, -z); ko('tahterevalli-c1', 0, -z);
} }

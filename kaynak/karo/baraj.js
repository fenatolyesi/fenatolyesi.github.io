// göl alçalıp yükselir, kayık suyla birlikte iner çıkar
{ sure: 4, ciz: function (t) {
  var q = t / 4 * 2 * Math.PI, y = 62 + 38 * (1 - Math.cos(q)), a = 3.4 * Math.sin(q / 2), d = '', x; for (x = -900; x <= 140; x += 13) d += (x > -900 ? 'L' : 'M') + x + ' ' + (y + a * Math.sin(x * .07 + t * 4)).toFixed(1);
  $('baraj-yuz').setAttribute('d', d); $('baraj-dalga').setAttribute('d', d + 'V900H-900Z'); ko('baraj-kayik', 52, y + a * Math.sin(52 * .07 + t * 4), a * 1.6 * Math.cos(52 * .07 + t * 4));
} }

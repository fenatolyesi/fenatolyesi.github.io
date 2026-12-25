// mıknatıs sarımın içine girip çıkar; ampul yalnız mıknatıs hareket ederken yanar
{ sure: 3.6, ciz: function (t) {
  var f = function (t) { return yum((t - .4) / .45) - yum((t - 1.3) / .45) + yum((t - 1.75) / .45) - yum((t - 2.7) / .45); }, b = 0, i, v;
  for (i = 0; i < 12; i++) { v = Math.abs(f(t - i * .03) - f(t - i * .03 - .03)) / .09; b = Math.max(b, Math.min(1, v) * Math.exp(-i * .2)); }
  ko('dinamo-m', 99 + 76 * f(t), 160, 0); var c = function (a, o, z) { return Math.round(b < .5 ? ara(a, o, b * 2) : ara(o, z, b * 2 - 1)); };
  $('dinamo-cam').setAttribute('fill', 'rgb(' + c(107, 226, 255) + ',' + c(75, 182, 240) + ',' + c(112, 118, 176) + ')'); $('dinamo-sar').setAttribute('stroke', b > .25 ? '#C8482E' : '#1D0C22'); $('dinamo-h1').setAttribute('opacity', (.16 * b).toFixed(3)); $('dinamo-h2').setAttribute('opacity', (.26 * b).toFixed(3));
} }

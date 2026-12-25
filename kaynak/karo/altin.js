// Külçe bir an kurşuna döner, sonra yine altın olur: altını altın yapan nedir?
{ sure: 3.4, ciz: function (t) {
  var a = ara(-40, 300, yum((t - .15) / .85)), b = ara(-40, 300, yum((t - 1.9) / .85)), q = t < 1.4 ? a : b, i = $('altin-isik'), s = Math.max(1 - yum(t / .4), yum((t - 2.4) / .35) * (1 + .35 * (1 - yum((t - 2.75) / .5))));
  $('altin-perde').setAttribute('d', 'M' + (b + 34).toFixed(1) + ' 60H' + (a + 34).toFixed(1) + 'L' + a.toFixed(1) + ' 200H' + b.toFixed(1) + 'Z');
  i.setAttribute('d', 'M' + (q + 26).toFixed(1) + ' 60h20l-34 140h-20Z'); i.setAttribute('opacity', q > -39 && q < 299 ? .85 : 0);
  [1, 2, 3].forEach(function (n) { $('altin-p' + n).setAttribute('transform', 'scale(' + Math.max(.001, s).toFixed(3) + ')'); });
} }

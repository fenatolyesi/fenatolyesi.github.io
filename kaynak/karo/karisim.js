// önce sıcak, sonra soğuk musluk açılır; termometre bir o yana bir bu yana gider
{ sure: 3.6, ciz: function (t) {
  var a = Math.sin(6.2832 * yum(t / 3.6)), s = Math.max(0, a), k = Math.max(0, -a), su = function (id, x, w) { $(id).setAttribute('d', 'M' + (x - w).toFixed(1) + ' 84H' + (x + w).toFixed(1) + 'L' + (x + w * .9).toFixed(1) + ' 150H' + (x - w * .9).toFixed(1) + 'Z'); };
  su('karisim-sicak', 97, 5 + 6 * s); su('karisim-soguk', 203, 5 + 6 * k);
  $('karisim-kol1').setAttribute('transform', 'rotate(' + (-24 * s).toFixed(1) + ' 56 27)'); $('karisim-kol2').setAttribute('transform', 'rotate(' + (24 * k).toFixed(1) + ' 244 27)');
  $('karisim-sivi').setAttribute('d', 'M150 ' + (96 - 28 * a).toFixed(1) + 'V170');
} }

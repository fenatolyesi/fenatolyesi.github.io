// Ay Güneş'in önünden geçer, tam örttüğü an taç küre parlar
{ sure: 4.2, ciz: function (t) {
  var k = yum(t / 1.5) * (1 - yum((t - 2.8) / 1.4)), tam = yum((k - .965) / .035); ko('tutulma-ay', ara(206, 150, k), ara(152, 122, k));
  $('tutulma-tac').setAttribute('opacity', tam.toFixed(3)); $('tutulma-gun').setAttribute('opacity', (1 - .9 * tam).toFixed(3)); $('tutulma-ay').setAttribute('stroke-opacity', (1 - yum(k * 1.6)).toFixed(3));
} }

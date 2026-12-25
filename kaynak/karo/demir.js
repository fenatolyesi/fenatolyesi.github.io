// el tahtadan demire kayar, üşüyüp titrer, geri döner
{ sure: 3.2, ciz: function (t) {
  var k = yum((t - .15) / .55) - yum((t - 2.35) / .6), s = t > .7 && t < 2.35 ? Math.min(1, (t - .7) / .15) * Math.min(1, (2.35 - t) / .2) : 0, q = Math.sin(t * 74) * s;
  ko('demir-el', ara(222, 77, k) + 2.6 * q, 192 - 5 * Math.sin(k * Math.PI) + (s ? 1.2 * Math.cos(t * 61) * s : 0), 1.3 * q); $('demir-soguk').setAttribute('opacity', s.toFixed(2)); $('demir-soguk').setAttribute('transform', 'translate(0 ' + (3 * Math.sin(t * 9)).toFixed(1) + ')');
} }

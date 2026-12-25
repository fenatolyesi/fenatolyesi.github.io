// ortadaki ampul duyundan çıkacak gibi gevşer, sonra yerine oturur: ötekilere ne olacağı söylenmez
{ sure: 3.4, ciz: function (t) {
  var k = yum((t - .4) / .8) * (1 - yum((t - 2.2) / .6)), s = Math.sin(Math.PI * Math.min(1, Math.max(0, (t - .3) / 2.4)));
  ko('ampuller-orta', 150, 121 + 15 * k, 5 * Math.sin(t * 13) * s * s); var d = (102 * t / 3.4).toFixed(1); $('ampuller-n1').setAttribute('stroke-dashoffset', d); $('ampuller-n2').setAttribute('stroke-dashoffset', d);
} }

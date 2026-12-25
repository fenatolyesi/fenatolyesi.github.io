{ sure: 3.8, ciz: function (t) {
  var k = yum(t / .9) * (1 - yum((t - 2.8) / 1)), i = k > .42 ? 1 : 0; ko('prizma-uc', 0, -50 * k); $('prizma-duz').setAttribute('opacity', i ? 0 : 1); $('prizma-ic').setAttribute('opacity', i); $('prizma-yelpaze').setAttribute('opacity', (.95 * yum((k - .42) / .3)).toFixed(3));
} }

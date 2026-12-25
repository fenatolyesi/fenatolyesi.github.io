// eller kutuyu iter, durur; kutu biraz daha kayar
{ sure: 3.6, ciz: function (t) { var v = 126, d = 84, s = 2 * d / v, k = t < .7 ? 44 * t * t / .49 : t < .7 + s ? 44 + v * (t - .7) - v / s / 2 * (t - .7) * (t - .7) : 44 + d, e = Math.min(k, 44), g = 1 - yum((t - 2.6) / 1); ko('itme-kasa', k * g, 0); ko('itme-el', (e - 10 * yum((t - .7) / .5)) * g + 0, 0); } }

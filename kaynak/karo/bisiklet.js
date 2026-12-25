// tekerlekler döner, bacaklar çevirir, yol altından kayar
{ sure: 3.2, ciz: function (t) {
  var p = yum(t / 3.2), a = p * 900, H = [129.8, 111.6];                    // teker 2,5 tur, pedal 1 tur
  function bacak(q, d) { var x = 143.8 + Math.cos(q) * 11.9, y = 173.1 + Math.sin(q) * 11.9, u = x - H[0], v = y - H[1], L = Math.min(80.4, Math.hypot(u, v)), k = (-56.4 + L * L) / (2 * L), h = Math.sqrt(1592 - k * k), s = 'M' + H.join(' ') + 'L' + (H[0] + (u * k + v * h) / L).toFixed(1) + ' ' + (H[1] + (v * k - u * h) / L).toFixed(1) + 'L' + x.toFixed(1) + ' ' + y.toFixed(1); $('bisiklet-' + d + 'd').setAttribute('d', s); $('bisiklet-' + d + 'i').setAttribute('d', s); $('bisiklet-' + d + 'p').setAttribute('d', 'M' + (x - 3).toFixed(1) + ' ' + (y + 1.5).toFixed(1) + 'h10'); }
  bacak(0.35 + p * 6.28318, 'o'); bacak(3.5 + p * 6.28318, 'a'); ko('bisiklet-t1', 106.0, 172.5, a || .01); ko('bisiklet-t2', 192.8, 172.5, a || .01); ko('bisiklet-yol', -(p * 494.8) % 49.48, 0);
} }

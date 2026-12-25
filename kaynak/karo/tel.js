// Mandal üç telden ortancayı dener: ampul yanar, ama hangi telin en parlak yakacağı söylenmez
{ sure: 2.8, ciz: function (t) {
  var k = yum(t / .6) * (1 - yum((t - 2.1) / .6)), x = ara(214, 192, k), a = k > .985, d = 'M126 143C' + (x + 34).toFixed(1) + ' 112 ' + (x + 110).toFixed(1) + ' 187 ' + (x + 60).toFixed(1) + ' 187';
  ko('tel-mandal', x, 187, 90); $('tel-ip1').setAttribute('d', d); $('tel-ip2').setAttribute('d', d);
  $('tel-cam').setAttribute('fill', a ? '#FBE7B0' : '#846070'); $('tel-sar').setAttribute('stroke', a ? '#B8382B' : '#240D18'); $('tel-parla').setAttribute('opacity', a ? .32 : 0);
} }

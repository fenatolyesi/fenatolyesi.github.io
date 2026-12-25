// başlık: Altını altın yapan nedir?
// araç
(function () {
  'use strict';
  var ZEMIN = '#3A2A14', INK = '#1C1307', TUT = '#FF7033', AK = '#FFF6DF', PRO = '#D63A63', NOT = '#B9B2A3', ELE = '#6FB3F2', ALTIN = '#F2C94C', SOLUK = '#8E7852', KUTU = '#54401F';
  var TAU = Math.PI * 2, G = {}, sahne = 'altin', kollar = [], tahmin = null, dt0 = 0;

  /* ---- elementler: simge, ad, nötron sayısı (en yaygın çeşidi), gündelik yeri ---- */
  var EL = { 1: ['H', 'Hidrojen', 0, 'Güneş’in çoğu'], 2: ['He', 'Helyum', 2, 'uçan balon'], 3: ['Li', 'Lityum', 4, 'telefon pili'], 4: ['Be', 'Berilyum', 5, 'teleskop aynası'], 5: ['B', 'Bor', 6, 'bor madeni'], 6: ['C', 'Karbon', 6, 'kalem ucu'], 7: ['N', 'Azot', 7, 'cips paketinin gazı'], 8: ['O', 'Oksijen', 8, 'soluduğun gaz'], 9: ['F', 'Flor', 10, 'diş macunu'], 10: ['Ne', 'Neon', 10, 'ışıklı tabela'],
    11: ['Na', 'Sodyum', 12, 'sofra tuzu'], 12: ['Mg', 'Magnezyum', 12, 'yaprağın yeşili'], 13: ['Al', 'Alüminyum', 14, 'içecek kutusu'], 14: ['Si', 'Silisyum', 14, 'bilgisayar çipi'], 15: ['P', 'Fosfor', 16, 'kibrit kutusu'], 16: ['S', 'Kükürt', 16, 'araba lastiği'], 17: ['Cl', 'Klor', 18, 'havuz suyu'], 18: ['Ar', 'Argon', 22, 'ampulün içi'], 78: ['Pt', 'Platin'], 79: ['Au', 'Altın'], 80: ['Hg', 'Cıva'], 81: ['Tl', 'Talyum'], 82: ['Pb', 'Kurşun'] };

  /* ---- gündelik resimler: (x, y) kutunun ortası, r yarı genişliği (yüksekliği 1,5 r) ---- */
  var ZR = { 1: '#1D2450', 2: '#93D2F0', 3: '#CFE3C0', 4: '#151B3F', 5: '#CDB58C', 6: '#F7EBC4', 7: '#BFE0EE', 8: '#A8DDE0', 9: '#BEE3F2', 10: '#251B3D', 11: '#7FAFD6', 12: '#E4F0C4', 13: '#F0D5DF', 14: '#2C5A4C', 15: '#D9E3EA', 16: '#C5D2DC', 17: '#6CC3E6', 18: '#3A3357', 78: '#6B5230', 79: '#6B5230', 80: '#6B5230', 81: '#6B5230', 82: '#6B5230' };
  function yol(g, x, y, r, L, dolgu, w, acik) {                     // L: [x,y] başlangıç, sonra [cx,cy,x,y] ya da [x,y]
    g.beginPath(); L.forEach(function (k, i) { if (!i) g.moveTo(x + k[0] * r, y + k[1] * r); else if (k.length === 2) g.lineTo(x + k[0] * r, y + k[1] * r); else if (k.length === 4) g.quadraticCurveTo(x + k[0] * r, y + k[1] * r, x + k[2] * r, y + k[3] * r); else g.bezierCurveTo(x + k[0] * r, y + k[1] * r, x + k[2] * r, y + k[3] * r, x + k[4] * r, y + k[5] * r); });
    if (!acik) g.closePath(); if (dolgu) { g.fillStyle = dolgu; g.fill(); } if (w) { g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; g.stroke(); }
  }
  function cizgi(g, x, y, r, L, renk, w) { g.strokeStyle = renk; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); L.forEach(function (p) { p.forEach(function (k, i) { if (!i) g.moveTo(x + k[0] * r, y + k[1] * r); else if (k.length === 4) g.quadraticCurveTo(x + k[0] * r, y + k[1] * r, x + k[2] * r, y + k[3] * r); else g.lineTo(x + k[0] * r, y + k[1] * r); }); }); g.stroke(); }
  function parilti(g, x, y, r, renk) { g.fillStyle = renk || '#FFFFFF'; g.beginPath(); for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4, k = i % 2 ? .22 : 1; g[i ? 'lineTo' : 'moveTo'](x + Math.sin(a) * r * k, y - Math.cos(a) * r * k); } g.closePath(); g.fill(); }
  function kulce(g, x, y, r, renk, golge, isik) { var w = Math.max(2, r * .045); yol(g, x, y + r * .1, r, [[-.78, .4], [-.6, -.12], [.38, -.12], [.56, .4]], renk, w); yol(g, x, y + r * .1, r, [[-.6, -.12], [-.4, -.36], [.5, -.36], [.38, -.12]], isik, w); yol(g, x, y + r * .1, r, [[.38, -.12], [.5, -.36], [.78, .12], [.56, .4]], golge, w); yol(g, x, y + r * .1, r, [[-.44, .02], [.22, .02], [.29, .24], [-.51, .24]], null, 0); g.strokeStyle = golge; g.lineWidth = w; g.stroke(); }
  function balon(g, x, y, r, k) { var w = Math.max(2, r * .05); cizgi(g, x, y, r, [[[0, .36], [.1, .6, -.02, .8], [-.12, 1.0, .04, 1.3]]], INK, w * .8); yol(g, x, y, r, [[0, .3], [-.09, .42], [.09, .42]], '#B92F52', w); yol(g, x, y, r, [[0, .33], [-.52, -.02, -.52, -.7, 0, -.72], [.52, -.7, .52, -.02, 0, .33]], '#E0486B', w); S.oval(g, x - r * .17, y - r * .42, r * .08, r * .15, .5, 'rgba(255,255,255,.6)'); }
  var IK = {
    1: function (g, x, y, r) { [[-.8, -.5], [.76, -.56], [-.66, .5], [.84, .3], [-.9, .05], [.5, .6]].forEach(function (k, i) { S.daire(g, x + k[0] * r, y + k[1] * r, r * (i % 2 ? .018 : .026), '#9DA8E0'); }); var h = g.createRadialGradient(x, y, r * .36, x, y, r * .78); h.addColorStop(0, 'rgba(255,214,110,.65)'); h.addColorStop(1, 'rgba(255,214,110,0)'); S.daire(g, x, y, r * .78, h); S.daire(g, x, y, r * .47, '#FFC93C', INK, Math.max(2, r * .045)); cizgi(g, x, y, r, [[[-.24, -.12], [-.1, -.24, .06, -.16]], [[.04, .12], [.16, .02, .28, .1]], [[-.2, .2], [-.12, .28, -.02, .25]]], '#F0A92E', Math.max(2, r * .05)); },
    2: function (g, x, y, r) { [[-.66, .18, 1], [.62, -.36, .8]].forEach(function (k) { [[-.16, .03, .1], [0, -.04, .14], [.17, .03, .1]].forEach(function (c) { S.daire(g, x + (k[0] + c[0] * k[2]) * r, y + (k[1] + c[1] * k[2]) * r, c[2] * k[2] * r, '#FFFFFF'); }); }); balon(g, x, y - r * .04 + (ucan ? (1 - S.yumusak((ucan.t - 2.6) / .8)) * r * 2.4 : 0), r * .82); },
    3: function (g, x, y, r) { var w = Math.max(2, r * .045); S.kart(g, x - .36 * r, y - .66 * r, .72 * r, 1.32 * r, .1 * r, '#2E3A5E', INK, w); S.kart(g, x - .29 * r, y - .55 * r, .58 * r, 1.06 * r, .04 * r, '#EAF4FF'); S.kart(g, x - .12 * r, y - .3 * r, .24 * r, .52 * r, .04 * r, '#FFFFFF', INK, w); g.fillStyle = INK; g.fillRect(x - .05 * r, y - .37 * r, .1 * r, .08 * r); g.fillStyle = '#4CB36C'; g.fillRect(x - .08 * r, y - .14 * r, .16 * r, .32 * r); yol(g, x, y + .02 * r, r, [[.03, -.16], [-.07, .03], [0, .03], [-.03, .17], [.08, -.03], [.01, -.03]], '#FFFFFF', 0); },
    4: function (g, x, y, r) { var s = .155 * r, i, q, k; [[-.86, -.5], [.8, -.6], [.9, .4], [-.8, .56], [-.5, -.66]].forEach(function (k) { S.daire(g, x + k[0] * r, y + k[1] * r, r * .022, '#9DA8E0'); }); for (i = -2; i <= 2; i++) for (q = Math.max(-2, -i - 2); q <= Math.min(2, -i + 2); q++) { if (!i && !q) continue; var X = x + s * Math.sqrt(3) * (q + i / 2), Y = y + s * 1.5 * i; g.beginPath(); for (k = 0; k < 6; k++) { var a = Math.PI / 6 + k * Math.PI / 3; g[k ? 'lineTo' : 'moveTo'](X + Math.cos(a) * s * .97, Y + Math.sin(a) * s * .97); } g.closePath(); g.fillStyle = (i + q * 2) % 3 ? '#F2C94C' : '#F9DD85'; g.fill(); g.strokeStyle = INK; g.lineWidth = Math.max(1.6, r * .03); g.stroke(); } cizgi(g, x, y, r, [[[0, -.62], [0, 0]], [[-.5, .5], [0, 0]], [[.5, .5], [0, 0]]], INK, Math.max(2, r * .035)); S.daire(g, x, y, r * .08, '#3C4675', INK, Math.max(1.6, r * .03)); },
    5: function (g, x, y, r) { var w = Math.max(2, r * .042); g.fillStyle = '#A98C5E'; g.fillRect(x - 2 * r, y + .42 * r, 4 * r, r); [[-.34, .5, .2, .62, -.32], [.36, .5, .19, .56, .3], [-.1, .52, .25, .98, -.08], [.14, .54, .2, .7, .14], [-.02, .58, .16, .4, 0]].forEach(function (k, i) { g.save(); g.translate(x + k[0] * r, y + k[1] * r); g.rotate(k[4]); var a = k[2] * r / 2, h = k[3] * r; S.sekil(g, [[-a, 0], [-a, -h * .8], [0, -h], [a, -h * .8], [a, 0]], i % 2 ? '#D5E8DE' : '#F4FAF6', INK, w); S.sekil(g, [[a * .2, 0], [a * .2, -h * .86], [a, -h * .8], [a, 0]], i % 2 ? '#B4D2C4' : '#D3E6DC'); S.sekil(g, [[-a, 0], [-a, -h * .8], [0, -h], [a, -h * .8], [a, 0]], null, INK, w); g.restore(); }); },
    6: function (g, x, y, r) { var w = Math.max(2, r * .045), u = [-.2, .4]; if (yazan) { var a = -.8 - S.yumusak(yazan.t / 1.1) * 4.68; u = [-.3 + Math.cos(a) * .37, .02 + Math.sin(a) * .37]; g.strokeStyle = '#3C3C48'; g.lineWidth = Math.max(4, r * .1); g.lineCap = 'round'; g.beginPath(); g.arc(x - .3 * r, y + .02 * r, .37 * r, -.8, a, true); g.stroke(); } else cizgi(g, x, y, r, [[[-.78, .44], [-.62, .2, -.5, .44], [-.4, .62, -.24, .42]]], '#3C3C48', Math.max(3, r * .07)); g.save(); g.translate(x + u[0] * r, y + u[1] * r); g.rotate(-.72); S.sekil(g, [[0, 0], [.3 * r, -.13 * r], [.3 * r, .13 * r]], '#EBCBA8', INK, w); S.sekil(g, [[0, 0], [.12 * r, -.052 * r], [.12 * r, .052 * r]], '#3C3C48', INK, w); g.beginPath(); g.rect(.3 * r, -.13 * r, .72 * r, .26 * r); g.fillStyle = '#E9A93A'; g.fill(); g.fillStyle = '#F6C860'; g.fillRect(.3 * r, -.13 * r, .72 * r, .1 * r); g.strokeStyle = INK; g.lineWidth = w; g.stroke(); g.beginPath(); g.rect(1.02 * r, -.13 * r, .09 * r, .26 * r); g.fillStyle = '#C9CED6'; g.fill(); g.stroke(); S.kart(g, 1.11 * r, -.13 * r, .16 * r, .26 * r, .06 * r, '#E78AA0', INK, w); g.restore(); },
    7: function (g, x, y, r) { var w = Math.max(2, r * .045); yol(g, x, y, r, [[-.42, -.62], [-.35, -.56], [-.28, -.62], [-.21, -.56], [-.14, -.62], [-.07, -.56], [0, -.62], [.07, -.56], [.14, -.62], [.21, -.56], [.28, -.62], [.35, -.56], [.42, -.62], [.34, -.4, .46, .1], [.5, .4, .42, .66], [.35, .6], [.28, .66], [.21, .6], [.14, .66], [.07, .6], [0, .66], [-.07, .6], [-.14, .66], [-.21, .6], [-.28, .66], [-.35, .6], [-.42, .66], [-.5, .4, -.46, .1], [-.34, -.4, -.42, -.62]], '#C8324B', w); S.oval(g, x, y + .04 * r, .3 * r, .26 * r, 0, '#FFF3D0', INK, w); yol(g, x, y + .05 * r, r, [[-.2, .05], [-.12, -.18, .06, -.14], [.24, -.1, .19, .06], [.06, .17, -.2, .05]], '#F2C255', w * .8); [[-.05, -.02], [.07, .02], [.02, -.08]].forEach(function (k) { S.daire(g, x + k[0] * r, y + (.05 + k[1]) * r, r * .014, '#B97F2E'); }); S.oval(g, x + .7 * r, y + .52 * r, .16 * r, .08 * r, -.3, '#F2C255', INK, w * .8); S.oval(g, x - .72 * r, y + .56 * r, .14 * r, .07 * r, .3, '#F2C255', INK, w * .8); },
    8: function (g, x, y, r) { S.yuz(g, x + .18 * r, y + .04 * r, r * .46, { tip: 'uzun', sac: '#5A3423', agiz: .9, ink: INK }); cizgi(g, x, y, r, [[[-.92, -.12], [-.7, -.3, -.52, -.14], [-.42, -.06, -.36, -.1]], [[-.95, .12], [-.74, -.02, -.56, .1], [-.46, .16, -.38, .12]], [[-.86, .36], [-.68, .22, -.52, .32], [-.44, .37, -.36, .33]]], '#FFFFFF', Math.max(3, r * .06)); },
    9: function (g, x, y, r) { var w = Math.max(2, r * .045); S.kart(g, x - .86 * r, y + .14 * r, 1.72 * r, .2 * r, .1 * r, '#2FA39B', INK, w); for (var i = 0; i < 6; i++) S.kart(g, x + (-.8 + i * .105) * r, y - .14 * r, .1 * r, .3 * r, .02 * r, i % 2 ? '#FFFFFF' : '#8CCBEA', INK, w * .7); yol(g, x, y, r, [[-.82, -.12], [-.84, -.3, -.7, -.3], [-.66, -.42, -.52, -.34], [-.42, -.46, -.3, -.34], [-.18, -.4, -.16, -.26], [-.1, -.56, -.02, -.6], [-.02, -.36, -.14, -.12]], '#FFFFFF', w); cizgi(g, x, y, r, [[[-.72, -.2], [-.5, -.3, -.2, -.2]]], '#E0486B', Math.max(2.4, r * .055)); parilti(g, x + .42 * r, y - .3 * r, r * .17); parilti(g, x + .7 * r, y - .08 * r, r * .1); },
    10: function (g, x, y, r) { var w = Math.max(2.4, r * .05); [[w * 3.6, 'rgba(255,84,120,.22)'], [w * 2.1, 'rgba(255,84,120,.35)'], [w, '#FF7C98']].forEach(function (k) { S.kart(g, x - .74 * r, y - .4 * r, 1.48 * r, .8 * r, .16 * r, null, k[1], k[0]); g.font = '400 ' + r * .46 + 'px Lexend, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; if (k[0] > w) { g.strokeStyle = k[1]; g.lineWidth = k[0]; g.strokeText('AÇIK', x, y + r * .02); } }); g.fillStyle = '#FFE1E8'; g.fillText('AÇIK', x, y + r * .02); cizgi(g, x, y, r, [[[-.4, -.75], [-.4, -.42]], [[.4, -.75], [.4, -.42]]], '#6B5F8E', Math.max(2, r * .035)); },
    11: function (g, x, y, r) { var w = Math.max(2, r * .045); g.save(); g.translate(x + .1 * r, y - .12 * r); g.rotate(2.3); S.sekil(g, [[-.24 * r, .1 * r], [-.3 * r, .62 * r], [.3 * r, .62 * r], [.24 * r, .1 * r]], '#F4FAFF', INK, w); S.sekil(g, [[-.262 * r, .3 * r], [-.3 * r, .62 * r], [.3 * r, .62 * r], [.262 * r, .3 * r]], '#FFFFFF'); S.sekil(g, [[-.24 * r, .1 * r], [-.3 * r, .62 * r], [.3 * r, .62 * r], [.24 * r, .1 * r]], null, INK, w); yol(g, 0, 0, r, [[-.27, .12], [-.27, -.12, 0, -.14], [.27, -.12, .27, .12]], '#C3CAD4', w); [-.12, 0, .12].forEach(function (k) { S.daire(g, k * r, (-.04 + Math.abs(k) * .25) * r, r * .022, INK); }); g.restore(); [[-.26, .3], [-.36, .42], [-.18, .46], [-.3, .58], [-.42, .28], [-.44, .56], [-.12, .62], [-.24, .7]].forEach(function (k) { g.fillStyle = '#FFFFFF'; g.fillRect(x + k[0] * r, y + k[1] * r, r * .05, r * .05); }); },
    12: function (g, x, y, r) { var w = Math.max(2, r * .045); g.save(); g.translate(x, y); g.rotate(-.5); cizgi(g, 0, 0, r, [[[-.98, 0], [-.6, 0]]], '#5E8C3A', Math.max(4, r * .08)); yol(g, 0, 0, r, [[-.72, 0], [-.4, -.52, .3, -.5, .82, 0], [.3, .5, -.4, .52, -.72, 0]], '#6DBB55', w); cizgi(g, 0, 0, r, [[[-.7, 0], [.66, 0]], [[-.4, 0], [-.22, -.24]], [[-.1, 0], [.1, -.28]], [[.2, 0], [.36, -.2]], [[-.4, 0], [-.22, .24]], [[-.1, 0], [.1, .28]], [[.2, 0], [.36, .2]]], '#3F8A3B', Math.max(2, r * .04)); g.restore(); },
    13: function (g, x, y, r) { var w = Math.max(2, r * .045); yol(g, x, y, r, [[-.3, -.5], [-.36, -.38], [-.36, .46], [-.3, .58], [0, .68, .3, .58], [.36, .46], [.36, -.38], [.3, -.5]], '#D3DAE2', w); yol(g, x, y, r, [[-.36, -.2], [0, -.1, .36, -.2], [.36, .3], [0, .4, -.36, .3]], '#C8324B', w * .8); S.daire(g, x, y + .09 * r, .14 * r, '#FFF3D0'); S.oval(g, x, y - .5 * r, .3 * r, .09 * r, 0, '#EEF2F6', INK, w); S.oval(g, x + .04 * r, y - .5 * r, .09 * r, .03 * r, 0, '#A9B2BE', INK, w * .6); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(x - .27 * r, y - .34 * r, .07 * r, .76 * r); },
    14: function (g, x, y, r) { var w = Math.max(2, r * .04), i; cizgi(g, x, y, r, [[[-1.2, -.2], [-.8, -.2], [-.6, -.4]], [[-1.2, .3], [-.7, .3], [-.5, .1]], [[1.2, -.34], [.8, -.34], [.6, -.14]], [[1.2, .24], [.74, .24], [.56, .06]]], '#4C8A72', Math.max(2, r * .04)); for (i = -2; i <= 2; i++) [[0, -.5], [0, .42], [-.5, 0], [.42, 0]].forEach(function (k, j) { g.fillStyle = '#F2C94C'; g.fillRect(x + (k[0] + (j < 2 ? i * .15 - .035 : 0)) * r, y + (k[1] + (j < 2 ? 0 : i * .15 - .035)) * r, (j < 2 ? .07 : .08) * r, (j < 2 ? .08 : .07) * r); }); S.kart(g, x - .42 * r, y - .42 * r, .84 * r, .84 * r, .06 * r, '#23262E', INK, w); S.kart(g, x - .22 * r, y - .22 * r, .44 * r, .44 * r, .04 * r, '#474D5C'); S.daire(g, x - .32 * r, y - .32 * r, .035 * r, '#8B93A5'); },
    15: function (g, x, y, r) { var w = Math.max(2, r * .042); yol(g, x, y, r, [[-.6, .02], [.38, .02], [.38, .5], [-.6, .5]], '#C8324B', w); yol(g, x, y, r, [[-.6, .02], [-.42, -.2], [.56, -.2], [.38, .02]], '#E9D7A6', w); yol(g, x, y, r, [[.38, .02], [.56, -.2], [.56, .28], [.38, .5]], '#5B3A2E', w); S.kart(g, x - .5 * r, y + .12 * r, .78 * r, .28 * r, .03 * r, '#FFF3D0'); [[-.3, 0], [-.1, .05], [.1, -.02]].forEach(function (k) { cizgi(g, x + k[0] * r, y + .26 * r, r, [[[-.12, k[1]], [.12, k[1]]]], '#C99A5C', Math.max(2, r * .05)); S.daire(g, x + (k[0] + .12) * r, y + (.26 + k[1]) * r, r * .042, '#C8324B'); }); g.save(); g.translate(x + .05 * r, y - .42 * r); g.rotate(-.35); cizgi(g, 0, 0, r, [[[-.4, 0], [.34, 0]]], INK, Math.max(5, r * .11)); cizgi(g, 0, 0, r, [[[-.4, 0], [.34, 0]]], '#E3BE86', Math.max(3, r * .065)); S.oval(g, .36 * r, 0, .1 * r, .07 * r, 0, '#C8324B', INK, w); g.restore(); },
    16: function (g, x, y, r) { var w = Math.max(2, r * .045), i; for (i = 0; i < 20; i++) { var a = i * TAU / 20; g.save(); g.translate(x + Math.cos(a) * .6 * r, y + Math.sin(a) * .6 * r); g.rotate(a); g.fillStyle = INK; g.fillRect(-.05 * r, -.055 * r, .1 * r, .11 * r); g.restore(); } S.daire(g, x, y, .6 * r, '#3A3F48', INK, w); S.daire(g, x, y, .5 * r, null, '#565D69', w); S.daire(g, x, y, .34 * r, '#C7CED8', INK, w); for (i = 0; i < 5; i++) { a = -TAU / 4 + i * TAU / 5; S.daire(g, x + Math.cos(a) * .2 * r, y + Math.sin(a) * .2 * r, .07 * r, '#7E8896', INK, w * .7); } S.daire(g, x, y, .07 * r, '#7E8896', INK, w * .8); },
    17: function (g, x, y, r) { var w = Math.max(2, r * .045); g.fillStyle = '#F4E6C6'; g.fillRect(x - 2 * r, y - r, 4 * r, .62 * r); for (var i = -4; i < 5; i++) { g.fillStyle = i % 2 ? '#2E7FB8' : '#FFFFFF'; g.fillRect(x + (i * .28 - .14) * r, y - .42 * r, .28 * r, .13 * r); } cizgi(g, x, y, r, [[[-1.2, -.42], [1.2, -.42]], [[-1.2, -.29], [1.2, -.29]]], INK, w * .7); cizgi(g, x, y, r, [[[-.9, .0], [-.75, -.1, -.6, 0], [-.45, .1, -.3, 0]], [[-.5, .32], [-.35, .22, -.2, .32], [-.05, .42, .1, .32]], [[-.86, .56], [-.7, .46, -.56, .56]]], '#E8F8FF', Math.max(3, r * .055)); [[w * 2.4 + r * .03, INK], [Math.max(3, r * .06), '#D3DAE2']].forEach(function (k) { cizgi(g, x, y, r, [[[.3, .62], [.3, -.44], [.3, -.72, .46, -.7], [.56, -.68, .56, -.52]], [[.66, .62], [.66, -.44], [.66, -.72, .82, -.7], [.92, -.68, .92, -.52]], [[.3, .1], [.66, .1]], [[.3, .38], [.66, .38]]], k[1], k[0]); }); },
    18: function (g, x, y, r) { var w = Math.max(2, r * .045); var h = g.createRadialGradient(x, y - .2 * r, r * .3, x, y - .2 * r, r * .85); h.addColorStop(0, 'rgba(255,226,130,.6)'); h.addColorStop(1, 'rgba(255,226,130,0)'); S.daire(g, x, y - .2 * r, r * .85, h); yol(g, x, y, r, [[-.17, .3], [-.16, .12, -.42, .06, -.42, -.2], [-.42, -.46, -.22, -.62, 0, -.62], [.22, -.62, .42, -.46, .42, -.2], [.42, .06, .16, .12, .17, .3]], '#FFE9A6', w); cizgi(g, x, y, r, [[[-.08, .28], [-.13, -.1], [-.06, -.2, 0, -.08], [.06, -.2, .13, -.1], [.08, .28]]], '#B4722E', Math.max(2, r * .04)); S.kart(g, x - .18 * r, y + .3 * r, .36 * r, .28 * r, .04 * r, '#B8BFCA', INK, w); cizgi(g, x, y, r, [[[-.18, .39], [.18, .39]], [[-.18, .48], [.18, .48]]], INK, w * .7); S.oval(g, x, y + .62 * r, .09 * r, .05 * r, 0, INK); },
    78: function (g, x, y, r) { kulce(g, x, y, r, '#D3DBE6', '#A9B4C4', '#F1F5FA'); },
    79: function (g, x, y, r) { kulce(g, x, y, r, ALTIN, '#CF9A2B', '#FBE38F'); parilti(g, x - .5 * r, y - .3 * r, r * .17, '#FFFBE8'); parilti(g, x + .62 * r, y - .42 * r, r * .11, '#FFFBE8'); },
    80: function (g, x, y, r) { var w = Math.max(2, r * .045); yol(g, x, y, r, [[-.7, .3], [-.78, .08, -.44, -.02, -.2, .06], [-.1, -.12, .3, -.1, .4, .08], [.72, .06, .86, .3, .6, .44], [.3, .58, -.5, .56, -.7, .3]], '#CBD3DE', w); yol(g, x, y, r, [[-.5, .24], [-.42, .12, -.2, .2], [-.3, .3, -.5, .24]], '#FFFFFF', 0); yol(g, x, y, r, [[.1, .1], [.24, .04, .34, .14], [.2, .2, .1, .1]], '#FFFFFF', 0); [[-.44, -.28, .13], [.02, -.42, .09], [.5, -.26, .15]].forEach(function (k) { S.daire(g, x + k[0] * r, y + k[1] * r, k[2] * r, '#CBD3DE', INK, w); S.daire(g, x + (k[0] - k[2] * .3) * r, y + (k[1] - k[2] * .3) * r, k[2] * .28 * r, '#FFFFFF'); }); },
    81: function (g, x, y, r) { kulce(g, x, y, r, '#A4ABB8', '#7F8796', '#C5CBD6'); },
    82: function (g, x, y, r) { kulce(g, x, y, r, '#767C8C', '#575D6B', '#949BAB'); }
  };

  /* ---- çekirdek: birbirine değen toplar. Her top merkeze çekilir, komşusunun içine giremez; yerleşince kıpırdamaz (üç boyutlu, birim: topun yarıçapı) ---- */
  function Kume() { this.L = []; this.durgun = 0; }
  Kume.prototype.ekle = function (t, x, y, z) { var b = { t: t, x: x, y: y, z: z }; this.L.push(b); this.durgun = 0; return b; };
  Kume.prototype.cikar = function (b) { var i = this.L.indexOf(b); if (i >= 0) this.L.splice(i, 1); this.durgun = 0; };
  Kume.prototype.adim = function (dt) {
    if (this.durgun > .4) return; var L = this.L, n = L.length, i, j, it, c = 1 - Math.exp(-dt * 6), en = 0, mx = 0, my = 0, mz = 0; if (!n) return;
    for (i = 0; i < n; i++) { var b = L[i]; b.a = b.x; b.b = b.y; b.c = b.z; b.x -= b.x * c; b.y -= b.y * c; b.z -= b.z * c; }
    for (it = 0; it < 8; it++) for (i = 0; i < n; i++) for (j = 0; j < i; j++) { var p = L[i], q = L[j], dx = p.x - q.x, dy = p.y - q.y, dz = p.z - q.z, d = dx * dx + dy * dy + dz * dz; if (d >= 4) continue; d = Math.sqrt(d); if (d < 1e-3) { dx = .01 * (i + 1); dy = .013 * (j + 1); dz = .007; d = .02; } var k = (2 - d) / d * .5; p.x += dx * k; p.y += dy * k; p.z += dz * k; q.x -= dx * k; q.y -= dy * k; q.z -= dz * k; }
    for (i = 0; i < n; i++) { mx += L[i].x / n; my += L[i].y / n; mz += L[i].z / n; }
    for (i = 0; i < n; i++) { b = L[i]; b.x -= mx; b.y -= my; b.z -= mz; en = Math.max(en, Math.abs(b.x - b.a), Math.abs(b.y - b.b), Math.abs(b.z - b.c)); } this.durgun = en < dt * .5 ? this.durgun + dt : 0;
  };
  // 208 toplu büyük çekirdek: önceden hesaplandı, birbirine değen toplar, içten dışa sıralı (birim: top yarıçapının onda biri)
  var PAKET = [1,-9,5,-6,10,-4,11,2,-9,-7,-8,-13,-1,8,15,18,9,8,-16,-5,15,10,-18,-11,21,-11,4,5,24,4,-5,8,-24,-6,-25,-3,-22,-13,-2,-26,6,-1,8,-6,-26,12,-15,21,2,25,-15,20,20,-8,-6,-23,17,-19,14,17,-2,-6,30,-14,27,3,-24,0,-19,11,-28,5,-19,19,-15,31,3,-6,16,3,27,14,13,-26,13,23,22,-6,28,20,-21,-20,-20,-10,-8,-33,-2,-25,-25,30,-17,-13,32,-1,18,-1,13,35,28,-2,-26,-35,1,16,-20,3,33,-31,-18,16,-18,-17,32,-22,-33,7,36,18,7,22,34,6,19,-23,-28,29,-25,15,4,42,-4,20,-35,-12,-3,-41,8,-8,26,-32,-36,21,8,-13,38,-14,2,-41,-11,41,-13,4,-42,-11,2,-21,11,-36,2,-24,36,-18,-38,-13,12,-36,24,-2,10,-43,-43,5,-10,-39,-12,-18,32,17,27,-34,-28,-7,-18,23,35,-25,33,19,29,-15,32,-31,33,-7,12,-8,43,38,14,-21,25,29,-25,5,-17,-42,9,42,18,-9,44,10,15,0,-44,-36,17,-25,-29,-10,-35,18,18,41,37,30,-8,-6,-1,48,45,-4,-17,-36,17,28,7,42,-24,11,28,-39,-7,-40,28,37,-32,-2,5,32,37,-17,-26,-40,-36,-9,33,29,13,-39,23,-45,5,-26,33,-28,23,44,-12,30,2,41,-26,-35,27,10,-40,-31,51,2,11,51,13,-5,-51,8,8,30,-13,-42,-16,-2,-51,-10,-42,-31,47,-14,23,25,35,33,38,34,18,42,-21,-28,-34,-30,-31,-49,24,-7,20,-31,41,-51,-11,19,-46,-29,9,-46,1,-32,-12,-22,50,-6,47,30,-13,-55,-2,-25,-7,50,47,5,30,3,15,54,-19,-51,17,-27,50,2,8,-56,1,17,54,4,-9,56,-6,-21,12,52,44,0,-37,-32,-47,-2,29,-40,-29,53,-21,-10,31,-43,24,-42,40,10,52,20,19,19,-31,-46,-1,-36,-47,2,-1,-59,-44,-27,29,-54,-23,-9,15,17,-55,48,-32,15,15,-55,-18,-39,7,45,-31,-25,44,-35,4,-48,37,47,2,-9,53,-26,-35,23,-43,-10,30,51,-2,27,-54,-1,43,-42,8,-24,55,-53,7,28,0,-57,20,-27,51,-18,-8,-20,-57,-58,-6,-17,-20,17,-55,9,59,-14,-52,25,19,27,50,21,33,-50,-11,-23,42,38,28,-16,52,-19,35,-46,42,28,-35,2,-41,46,-45,34,-23,42,-30,34,-5,-58,-20,-23,53,21,61,-3,-5,-61,-9,2,17,-15,-58,1,60,15,22,45,-37,52,33,4,21,8,58,-29,-49,-25,-39,-46,16,-18,-40,44,-41,37,30,39,43,-23,60,-18,9,57,9,-25,7,-5,62,13,51,35,45,-11,43,-34,26,46,47,-38,-19,-28,-18,-54,32,2,-55,-45,-41,-18,54,28,-19,-56,16,-25,28,30,-49,-52,-23,-29,14,-52,34,45,29,35,35,19,50,-63,10,-7,18,34,52,19,-60,17,42,-50,7,-44,47,-8,-46,-14,-46,-25,-43,-44,38,-31,-45,-13,-9,65,60,-11,-29,-55,-10,39], BUYUK = null;
  function buyuk() { if (!BUYUK) { BUYUK = []; for (var i = 0; i < PAKET.length; i += 3) BUYUK.push([PAKET[i] / 10, PAKET[i + 1] / 10, PAKET[i + 2] / 10]); } return BUYUK; }
  function agirCekirdek(pn, nn) {                                  // pn proton, nn nötron: türler karışık dağıtılır
    var N = pn + nn, T = [], r = S.rasgele(211), i; for (i = 0; i < N; i++) T.push(i < pn ? 'p' : 'n'); for (i = N - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = T[i]; T[i] = T[j]; T[j] = t; }
    return buyuk().slice(0, N).map(function (p, i) { return { t: T[i], x: p[0], y: p[1], z: p[2] }; });
  }
  function onde(L, t, ux, uy) {                                    // t türünden, (ux, uy) yanında, önü açık duran top
    var en = -1e9, s = null, R = 0; L.forEach(function (b) { R = Math.max(R, Math.hypot(b.x, b.y)); });
    L.forEach(function (b) { if (b.t !== t || b.z < 0) return; var ort = 9; L.forEach(function (c) { if (c !== b && c.z > b.z) ort = Math.min(ort, Math.hypot(c.x - b.x, c.y - b.y)); }); var p = (b.x * ux + b.y * uy) / R - Math.abs(b.x * uy - b.y * ux) / R * .8 + Math.min(ort, 2) * .9; if (p > en) { en = p; s = b; } }); return s;
  }
  function top(g, x, y, r, t, soluk) {
    var w = Math.max(1.3, r * .13); S.daire(g, x, y, r - w * .5, t === 'p' ? PRO : t === 'n' ? NOT : ELE, INK, w); S.daire(g, x - r * .3, y - r * .34, r * .2, 'rgba(255,255,255,.35)'); if (soluk) S.daire(g, x, y, r - w * .5, 'rgba(28,19,7,' + soluk + ')');
    if (t === 'n' || r < 5) return; g.strokeStyle = '#FFFFFF'; g.lineWidth = Math.max(1.5, r * .17); g.lineCap = 'round'; g.beginPath(); g.moveTo(x - r * .4, y); g.lineTo(x + r * .4, y); if (t === 'p') { g.moveTo(x, y - r * .4); g.lineTo(x, y + r * .4); } g.stroke();
  }
  function kumeCiz(g, x, y, rb, L, haric) { var R = 1; L.forEach(function (b) { R = Math.max(R, Math.hypot(b.x, b.y, b.z)); }); L.slice().sort(function (a, b) { return a.z - b.z; }).forEach(function (b) { if (b === haric) return; top(g, x + b.x * rb, y + b.y * rb, rb * (1 + b.z * .006), b.t, L.length > 12 ? S.sinir(.3 - .34 * b.z / R, 0, .42) : 0); }); }
  // ağır çekirdek ayrı tuvalde durur; yalnız değişince yeniden çizilir
  var AGIR = { k: '' };
  function agirCiz(g, x, y, rb, L, haric) {
    var o = Math.min(2, window.devicePixelRatio || 1), b = Math.ceil(rb * 19), k = [L.length, L.id, haric ? L.indexOf(haric) : -1, rb.toFixed(2), o].join(); if (AGIR.k !== k) { AGIR.k = k; AGIR.c = AGIR.c || document.createElement('canvas'); AGIR.c.width = AGIR.c.height = b * o; var q = AGIR.c.getContext('2d'); q.scale(o, o); kumeCiz(q, b / 2, b / 2, rb, L, haric); } g.drawImage(AGIR.c, Math.round(x - b / 2), Math.round(y - b / 2), b, b);
  }

  // değişmeyen çizimler bir kez ayrı tuvale çizilir: bulutun zemini, kart, tablo, simyacının odası
  var SAKLI = {};
  function sakla(ad, x, y, w, h, anahtar, is) {
    var o = Math.min(2, window.devicePixelRatio || 1), k = [S.w, S.h, o, x, y, w, h, anahtar].join(), c = SAKLI[ad]; x = Math.floor(x); y = Math.floor(y); w = Math.ceil(w); h = Math.ceil(h);
    if (!c || c.k !== k) { c = SAKLI[ad] = SAKLI[ad] || { t: document.createElement('canvas') }; c.k = k; c.t.width = w * o; c.t.height = h * o; var g = c.t.getContext('2d'); g.scale(o, o); g.translate(-x, -y); is(g); }
    return function (g) { g.drawImage(c.t, x, y, w, h); };
  }

  /* ---- elektron bulutu: elektronun nerede olduğu belli değildir; noktalar bir belirir bir kaybolur, çekirdeğe yakın yerlerde daha sık ---- */
  var NOKTA = [], rn = S.rasgele(97);
  function bulut(g, x, y, ic, R, n, dt) {
    ic = Math.round(ic); sakla('bulut', x - R - 4, y - R - 4, 2 * R + 8, 2 * R + 8, ic, function (g) {
      var h = g.createRadialGradient(x, y, ic * .7, x, y, R * 1.02); h.addColorStop(0, 'rgba(70,146,232,.44)'); h.addColorStop(.45, 'rgba(70,146,232,.25)'); h.addColorStop(1, 'rgba(70,146,232,.03)'); S.daire(g, x, y, R, h);
      g.setLineDash([2, 11]); g.lineCap = 'round'; S.daire(g, x, y, R, null, 'rgba(169,211,251,.5)', 2.6); g.setLineDash([]);
    })(g);
    while (NOKTA.length < n) NOKTA.push({ a: rn() * TAU, q: Math.pow(rn(), 1.25), t: rn(), s: 2.2 + rn() * 2.2 }); if (NOKTA.length > n) NOKTA.length = n; var r = Math.max(2.6, 3.7 * S.b);
    NOKTA.forEach(function (b) { if (!S.az) b.t += dt / b.s; if (b.t > 1) { b.t = 0; b.a = rn() * TAU; b.q = Math.pow(rn(), 1.25); b.s = 2.2 + rn() * 2.2; } var d = ic * 1.12 + (R * .97 - ic * 1.12) * b.q, al = S.az ? .85 : Math.sin(Math.PI * b.t); g.globalAlpha = al; S.daire(g, x + Math.cos(b.a) * d, y + Math.sin(b.a) * d, r, '#A9D3FB'); }); g.globalAlpha = 1;
  }

  /* ---- element kartı: element değişince döner ---- */
  var kart = { Z: 79, gor: 79, u: 1 };
  function kartaYaz(Z, hemen) { if (kart.Z === Z) return; kart.Z = Z; kart.u = hemen || S.az ? 1 : 0; if (kart.u) kart.gor = Z; }
  function kartCiz(g, dt, o) {
    if (kart.u < 1) { kart.u = Math.min(1, kart.u + dt * 2.8); if (kart.u >= .5) kart.gor = kart.Z; } var k = Math.abs(Math.cos(Math.PI * kart.u)), x = G.kx, y = G.ky, w = G.kw, h = G.kh; if (kart.u < 1) k = Math.max(.03, k);
    g.save(); g.translate(x + w / 2, y + h / 2); g.scale(k, 1); g.translate(-w / 2, -h / 2); sakla('kart', -4, -4, w + 8, h + 8, [kart.gor, o.sayi, ucan ? ucan.t.toFixed(2) : '', yazan ? Math.min(yazan.t, 1.15).toFixed(2) : ''].join(), function (g) { kartYuzu(g, w, h, kart.gor, o); })(g); g.restore();
  }
  function kartYuzu(g, w, h, Z, o) {
    var e = EL[Z], m = w * .055, ph = h * .53, L = Math.max(3, w * .018); S.kart(g, 0, 0, w, h, w * .075, AK, INK, L);
    g.save(); S.kartYolu(g, m, m, w - 2 * m, ph, w * .045); g.fillStyle = ZR[Z]; g.fill(); g.clip(); IK[Z](g, w / 2, m + ph * .47, Math.min(w * .43, ph * .62)); g.restore(); S.kart(g, m, m, w - 2 * m, ph, w * .045, null, INK, L * .8);
    var b = G.kb, ky = m + ph, sb = Math.min(w * .235, h * .18), bos; if (e[3]) { S.yaz(g, e[3], w / 2, ky + b * .92, sigdir(g, e[3], b, w - 2 * m), 'center', '#6B5230'); ky += b * 1.25; }
    bos = h - m * .5 - ky; S.yaz(g, e[0], m * 1.25, ky + bos * .53, sb, 'left', INK); var sx = Math.max(w * .37, m * 1.25 + g.measureText(e[0]).width + w * .055), en = w - m - sx, by = sigdir(g, e[1], b * (o.sayi ? 1.25 : 1.5), en); S.yaz(g, e[1], sx, ky + bos * (o.sayi ? .33 : .54), by, 'left', INK);
    if (o.sayi && w < 150 && !e[3]) { g.fillStyle = AK; g.fillRect(m, ky + 3, w - 2 * m, bos - 3); S.yaz(g, e[0], m * 1.4, ky + bos * .36, sb, 'left', INK); S.yaz(g, e[1], sx, ky + bos * .38, by, 'left', INK); S.yaz(g, Z + ' proton', w / 2, ky + bos * .8, Math.max(13.5, b * 1.12), 'center', '#A3264A'); }
    else if (o.sayi) S.yaz(g, Z + ' proton', sx, ky + bos * .72, sigdir(g, Z + ' proton', b * 1.12, en), 'left', '#A3264A');
  }
  function sigdir(g, s, b, en) { g.font = '400 ' + b + 'px Lexend, sans-serif'; var w = g.measureText(s).width; return w > en ? b * en / w : b; }

  /* ---- ilk 18 elementin tablosu: üç sıra, sekiz sütun ---- */
  var bulunan = {}, tabloHep = false;
  function hucre(g, x, y, c, s, hal, sayi) { var p = c * .05; if (hal === 'bos') { g.setLineDash([3, 6]); g.lineCap = 'round'; S.kart(g, x + p, y + p, c - 2 * p, c - 2 * p, c * .14, null, SOLUK, 2); g.setLineDash([]); return; } S.kart(g, x + p, y + p, c - 2 * p, c - 2 * p, c * .14, hal === 'secili' ? ALTIN : KUTU, hal === 'secili' ? AK : SOLUK, hal === 'secili' ? 3 : 2); var r = hal === 'secili' ? INK : AK; if (sayi) S.yaz(g, sayi, x + c * .15, y + c * .24, Math.max(12.6, c * .2), 'left', r); S.yaz(g, s, x + c / 2, y + c * (sayi ? .62 : .54), c * (sayi ? .4 : .42), 'center', r); }
  function tabloYeri(Z) { return Z === 1 ? [0, 0] : Z === 2 ? [7, 0] : [(Z - 3) % 8, Z < 11 ? 1 : 2]; }
  function tablo(g, Z) { sakla('tablo', G.tx - 3, G.ty - 3, G.tc * 8 + 6, G.tc * 3 + 6, [Z, tabloHep, Object.keys(bulunan).join('')].join(), function (g) { for (var i = 1; i <= 18; i++) { var p = tabloYeri(i); hucre(g, G.tx + p[0] * G.tc, G.ty + p[1] * G.tc, G.tc, EL[i][0], i === Z ? 'secili' : tabloHep || bulunan[i] ? 'dolu' : 'bos'); } })(g); }

  /* ---- 1. ve 4. adım: ağır atom ---- */
  var L79 = null, L82 = null, parca = null, kayit = {}, yazan = null, Z = 1, kume = new Kume(), secP = null, ucan = null, atilan = [];
  function altinCekirdek() { if (!L79) { L79 = agirCekirdek(79, 118); L79.id = 'au'; } return L79; }
  function kursunCekirdek() { L82 = agirCekirdek(82, 126); L82.id = 'pb'; return L82; }
  function halkali(g, x, y, r, t) { top(g, x, y, r, t); S.daire(g, x, y, r + Math.max(4.5, 5 * S.b), null, TUT, Math.max(4, 4.6 * S.b)); }
  function altinSahne(g, dt) {
    var L = altinCekirdek(), k = 1 - Math.exp(-dt * 9), n = 79; bulut(g, G.x, G.y, G.rn, G.R, n, dt);
    parca.forEach(function (p) { if (p.eve) { p.x += (p.ev[0] - p.x) * k; p.y += (p.ev[1] - p.y) * k; if (Math.hypot(p.ev[0] - p.x, p.ev[1] - p.y) < .6 || S.az) { p.x = p.ev[0]; p.y = p.ev[1]; p.eve = false; } if (p.kol) p.kol.yer(p.x, p.y); } });
    var cikik = parca.filter(function (p) { return p.b && (p.x !== p.ev[0] || p.y !== p.ev[1]); })[0]; agirCiz(g, G.x, G.y, G.rb, L, cikik ? cikik.b : null);
    kartaYaz(disarda(parca[2]) ? 78 : 79);
    parca.slice().sort(function (a, b) { return (a.kol && a.kol.tutuldu ? 1 : 0) - (b.kol && b.kol.tutuldu ? 1 : 0); }).forEach(function (p) { if (p.kol && p.kol.acik) halkali(g, p.x, p.y, G.rp, p.t); else top(g, p.x, p.y, p.eve || p.x !== p.ev[0] ? G.rp : p.t === 'e' ? G.rp * .72 : G.rb, p.t); });
    kartCiz(g, dt, { sayi: G.sayi }); kayitCiz(g);
  }
  var ADLAR = { e: 'elektron', n: 'nötron', p: 'proton' };
  function kayitCiz(g) {                                           // hangi parça gidince ne kaldı
    ['e', 'n', 'p'].forEach(function (t, i) {
      var y = G.ry + G.rh * (i + .5), b = G.rf, r = b * .78, x = G.rx + r; top(g, x, y, r, t); S.yaz(g, ADLAR[t], x + r + b * .6, y + b * .04, b, 'left', AK); var X = G.rx + b * 7.9; if (tahmin === t) S.bayrak(g, X - b * .75, y + b * .82, b * 1.72, 1, AK);
      if (kayit[t]) S.yaz(g, kayit[t] === 'platin' ? 'platin' : 'hâlâ altın', X + b * .75, y + b * .04, b, 'left', kayit[t] === 'platin' ? '#DDE6F2' : ALTIN); else if (G.kayitAcik) S.yaz(g, '?', X + b * .95, y + b * .04, b, 'left', SOLUK);
    });
  }

  /* ---- 2. ve 3. adım: çekirdek yap ---- */
  function kase(g, x, y, w) { var h = w * .34, L = Math.max(2.6, 3 * S.b), r = G.rb, i; [[-.27, .06], [0, .1], [.27, .06], [-.14, -.12], [.14, -.12]].forEach(function (k) { top(g, x + k[0] * w, y + k[1] * w * .8, r * .92, 'p', .18); }); g.beginPath(); g.moveTo(x - w * .5, y); g.quadraticCurveTo(x - w * .44, y + h, x - w * .2, y + h); g.lineTo(x + w * .2, y + h); g.quadraticCurveTo(x + w * .44, y + h, x + w * .5, y); g.closePath(); g.fillStyle = '#C9A36B'; g.fill(); g.strokeStyle = INK; g.lineWidth = L; g.lineJoin = 'round'; g.stroke(); S.kart(g, x - w * .54, y - w * .045, w * 1.08, w * .1, w * .05, '#E0C08D', INK, L); }
  function yapSahne(g, dt) {
    kume.adim(Math.min(dt, .04)); var R = 0; kume.L.forEach(function (b) { R = Math.max(R, Math.hypot(b.x, b.y) + 1); }); bulut(g, G.x, G.y, Math.max(G.rb * 1.6, R * G.rb), G.R, Z, dt);
    if (secP && kume.L.indexOf(secP) < 0) secP = null; kumeCiz(g, G.x, G.y, G.rb, kume.L, G.ver && G.ver.kol.acik ? secP : null); kase(g, G.bx, G.by, G.bw);
    if (G.al && G.al.kol.acik) { var a = G.al; if (a.eve) { var k = 1 - Math.exp(-dt * 11); a.x += (G.hx - a.x) * k; a.y += (G.hy - a.y) * k; if (Math.hypot(G.hx - a.x, G.hy - a.y) < .7 || S.az) { a.x = G.hx; a.y = G.hy; a.eve = false; } a.kol.yer(a.x, a.y); } }
    if (G.ver && G.ver.kol.acik && !G.ver.kol.tutuldu && !G.ver.goster) { var s = secP || (secP = kume.L.length > 1 ? onde(kume.L, 'p', .92, -.38) : null); if (s) { G.ver.x = G.x + s.x * G.rb; G.ver.y = G.y + s.y * G.rb; G.ver.kol.yer(G.ver.x, G.ver.y); } }
    if (G.ver && G.ver.kol.acik) halkali(g, G.ver.x, G.ver.y, G.rb, 'p'); atilan = atilan.filter(function (u) { u.t += dt * 2.6; if (u.t >= 1) return false; var q = S.yumusak(u.t); if (u.tur === 'n') { g.globalAlpha = 1 - q * q; top(g, S.ara(u.x, u.hx, q), S.ara(u.y, u.hy, q), G.rb, 'n'); g.globalAlpha = 1; } else top(g, S.ara(u.x, G.hx, q), S.ara(u.y, G.hy, q) - Math.sin(q * Math.PI) * 30 * S.b, G.rb, u.tur); return true; });
    if (G.al && G.al.kol.acik) halkali(g, G.al.x, G.al.y, G.rb, 'p'); if (G.tasinan) top(g, G.tasinan[0], G.tasinan[1], G.rb, 'p');
    var zz = Math.max(1, Z - (G.ver && G.ver.b && disarda(G.ver) ? 1 : 0)); kartaYaz(zz); kartCiz(g, dt, { sayi: true }); tablo(g, zz);
    if (ucan) { ucan.t += dt; var ut = ucan.t, br = Math.min(G.kw * .43, G.kh * .31) * .82, yy = G.ky + G.kw * .055 + G.kh * .25 - ut * ut * S.h * .3; if (ut > 3.4) ucan = null; else if (yy > -G.kw) balon(g, G.kx + G.kw * .5 + Math.sin(ut * 3.4) * G.kw * .1 * Math.min(1, ut * 1.5), yy, br * (1 + .22 * S.yumusak(ut * 1.6))); }
    if (yazan) yazan.t += dt;
  }
  function kursunSahne(g, dt) {
    bulut(g, G.x, G.y, G.rn, G.R, Z, dt); agirCiz(g, G.x, G.y, G.rb, L82, G.ver && G.ver.b ? G.ver.b : null);
    if (G.ver) { var v = G.ver; if (v.eve) { var k = 1 - Math.exp(-dt * 10); v.x += (v.ev[0] - v.x) * k; v.y += (v.ev[1] - v.y) * k; if (Math.hypot(v.ev[0] - v.x, v.ev[1] - v.y) < .7) { v.x = v.ev[0]; v.y = v.ev[1]; v.eve = false; } v.kol.yer(v.x, v.y); } if (v.kol.acik) halkali(g, v.x, v.y, G.rp, 'p'); else if (v.b) top(g, v.x, v.y, G.rp, 'p'); }
    atilan.forEach(function (u) { if (u.t < 1) u.t = Math.min(1, u.t + dt * 2.2); var q = S.yumusak(u.t); top(g, S.ara(u.x, u.hx, q), S.ara(u.y, u.hy, q) - Math.sin(q * Math.PI) * 26 * S.b, G.rp, 'p'); });
    var zz = Z - (G.ver && G.ver.b && disarda(G.ver) ? 1 : 0); kartaYaz(zz); kartCiz(g, dt, { sayi: true }); [79, 80, 81, 82].forEach(function (z, i) { hucre(g, G.mx + i * G.mc, G.my, G.mc, EL[z][0], z === zz ? 'secili' : 'dolu', String(z)); });
    if (Z === 79 && kart.u >= 1) for (var i = 0; i < 6; i++) { var a = i * 1.05 + .3, f = S.az ? .8 : .62 + .38 * Math.sin(S.t * 3 + i * 1.7); parilti(g, G.kx + G.kw / 2 + Math.cos(a) * G.kw * .66, G.ky + G.kh / 2 + Math.sin(a) * G.kh * .6, Math.max(6, 11 * S.b) * f, '#FFE9A0'); }
  }

  /* ---- 5. adım: simyacının odası ---- */
  function simyaSahne(g) {
    var x = G.x, y = G.y, u = G.u, w = Math.max(2.6, u * .028), i, t = S.az ? .4 : S.t; sakla('oda', 0, 0, S.w, S.h, '', function (g) { [[.46, .05, .12], [.72, .33, .1], [.9, .1, .12], [.44, .7, .09], [.93, .52, .12], [.6, .42, .08]].forEach(function (k) { if (S.dik && k[1] < .35) return; S.kart(g, S.w * k[0], y * k[1] + 20, S.w * k[2] * .7, Math.max(20, u * .22), 6, '#46331A'); });
    g.fillStyle = '#26190A'; g.fillRect(0, y, S.w, S.h); g.fillStyle = INK; g.fillRect(0, y - w * .5, S.w, w);
    // kemerli pencere
    var px = x - u * 1.12, py = y - u * 1.6, pr = u * .32; if (G.pencere) { g.beginPath(); g.moveTo(px - pr, py + pr * 1.5); g.lineTo(px - pr, py); g.arc(px, py, pr, Math.PI, 0); g.lineTo(px + pr, py + pr * 1.5); g.closePath(); g.fillStyle = '#22306A'; g.fill(); g.save(); g.clip(); S.daire(g, px + pr * .48, py - pr * .16, pr * .29, '#FFF0BF'); S.daire(g, px + pr * .62, py - pr * .25, pr * .25, '#22306A'); [[-.6, .2], [-.3, -.5], [.6, .9], [-.4, 1.1], [.1, .8]].forEach(function (k) { S.daire(g, px + k[0] * pr, py + k[1] * pr, 2, '#C9D3FF'); }); g.restore(); [[w * 4.2, INK], [w * 2, '#8A6238']].forEach(function (c) { cizgi(g, px, py, pr, [[[0, -.96], [0, 1.46]], [[-.96, .4], [.96, .4]]], c[1], c[0]); g.beginPath(); g.moveTo(px - pr, py + pr * 1.5); g.lineTo(px - pr, py); g.arc(px, py, pr, Math.PI, 0); g.lineTo(px + pr, py + pr * 1.5); g.closePath(); g.strokeStyle = c[1]; g.lineWidth = c[0]; g.lineJoin = 'round'; g.stroke(); }); }
    // raf ve şişeler
    var rx = x + G.raf[0] * u, ry = y + G.raf[1] * u; S.kart(g, rx - u * .02, ry, u * 1.16, u * .07, 3, '#8A6238', INK, w); [['#5AA7C7', 0], ['#B94A6A', 1], ['#6FAE5B', 0], ['#D9C25A', 2]].forEach(function (k, i) { var X = rx + u * (.16 + i * .28), a = k[1]; if (a === 0) { yol(g, X, ry, u, [[-.03, -.32], [-.03, -.2], [-.1, -.12, -.1, 0], [.1, 0], [.1, -.12, .03, -.2], [.03, -.32]], '#E9E4D4', w); yol(g, X, ry, u, [[-.095, -.07], [-.095, 0], [.095, 0], [.095, -.07]], k[0], w * .8); } else if (a === 1) { S.kart(g, X - .08 * u, ry - .24 * u, .16 * u, .24 * u, .03 * u, k[0], INK, w); S.kart(g, X - .05 * u, ry - .3 * u, .1 * u, .07 * u, .02 * u, '#C9A36B', INK, w); } else { yol(g, X, ry, u, [[-.035, -.3], [-.035, -.14], [-.12, 0], [.12, 0], [.035, -.14], [.035, -.3]], '#E9E4D4', w); yol(g, X, ry, u, [[-.075, -.07], [-.12, 0], [.12, 0], [.075, -.07]], k[0], w * .8); } });
    })(g);
    // ateş ve kazan
    [[-.3, .06, .2], [.28, .05, -.22], [0, .02, .04]].forEach(function (k) { g.save(); g.translate(x + k[0] * u, y - k[1] * u); g.rotate(k[2]); S.kart(g, -.34 * u, -.05 * u, .68 * u, .11 * u, .05 * u, '#8A5A33', INK, w); g.restore(); }); [[-.26, .2], [.02, .27], [.27, .19]].forEach(function (k) { S.alev(g, x + k[0] * u, y - u * .05, u * k[1], t); });
    var ky = y - u * .3; yol(g, x, ky, u, [[-.6, -.52], [-.78, .02, -.44, .12, 0, .12], [.44, .12, .78, .02, .6, -.52]], '#535865', w * 1.3); yol(g, x, ky, u, [[-.52, -.3], [-.56, -.1, -.42, -.0]], null, w * 1.1, true); g.strokeStyle = '#7E8494'; g.stroke(); S.oval(g, x, ky - u * .53, u * .64, u * .13, 0, '#3E424D', INK, w * 1.3); S.oval(g, x, ky - u * .52, u * .53, u * .085, 0, '#A2A9B8', INK, w * .8);
    for (i = 0; i < 5; i++) { var q = S.az ? .5 : (t * .7 + i * .23) % 1, bx = x + Math.sin(i * 2.4) * u * .36; S.daire(g, bx, ky - u * .53 - q * u * .03, u * .055 * Math.sin(Math.PI * q), '#C6CCD8', INK, w * .7); } for (i = 0; i < 4; i++) { q = S.az ? .3 + i * .16 : (t * .16 + i * .25) % 1; S.daire(g, x - u * .1 + Math.sin(q * 5 + i * 2) * u * .16, ky - u * (.72 + q * .95), u * (.07 + q * .11), 'rgba(214,205,190,' + .3 * (1 - q) + ')'); }
    simyaci(g, x + u * 1.32, y + u * .04, u, t);
  }
  function simyaci(g, x, y, u, t) {
    var w = Math.max(2.6, u * .03), k = S.az ? 0 : Math.sin(t * 1.5) * .05, el = [-.66 + k, -1.0], C = '#5B4C9E', K = '#463A80';
    // düş: altın külçe
    var dx = x + G.dus[0] * u, dy = y + G.dus[1] * u; [[.18, .56, .05], [.1, .42, .075]].forEach(function (q) { S.daire(g, dx + (q[0] * G.dus[2]) * u, dy + q[1] * u, q[2] * u, AK, INK, w * .8); }); [[w, INK], [0, AK]].forEach(function (c) { [[-.32, .04, .2], [-.12, -.13, .23], [.16, -.12, .24], [.34, .05, .19], [.12, .14, .22], [-.14, .14, .21]].forEach(function (q) { S.daire(g, dx + q[0] * u, dy + q[1] * u, q[2] * u + c[0], c[1]); }); }); kulce(g, dx - u * .02, dy, u * .3, ALTIN, '#CF9A2B', '#FBE38F');
    // kepçe
    cizgi(g, x, y, u, [[[el[0] + .1, el[1] - .42], [el[0] - .42, el[1] + .28]]], INK, w * 2.6); cizgi(g, x, y, u, [[[el[0] + .1, el[1] - .42], [el[0] - .42, el[1] + .28]]], '#A8743F', w * 1.2);
    yol(g, x, y, u, [[-.24, -1.24], [-.4, -.7, -.52, 0], [0, .06, .52, 0], [.42, -.7, .26, -1.24]], C, w * 1.15); yol(g, x, y, u, [[-.52, 0], [0, .06, .52, 0], [.5, -.12], [0, -.05, -.5, -.12]], ALTIN, w); [[-.2, -.45], [.16, -.62], [.26, -.28], [-.06, -.24]].forEach(function (q) { parilti(g, x + q[0] * u, y + q[1] * u, u * .06, ALTIN); });
    yol(g, x, y, u, [[-.12, -1.2], [-.4, -1.16, el[0] + .04, el[1] - .08], [el[0] + .1, el[1] + .22], [-.3, -.76, .02, -.86], [.06, -1.1, -.12, -1.2]], K, w * 1.1); S.daire(g, x + (el[0] - .02) * u, y + (el[1] + .03) * u, u * .085, '#E9B48C', INK, w);
    S.daire(g, x, y - u * 1.42, u * .25, '#E9B48C', INK, w * 1.1); yol(g, x, y, u, [[-.24, -1.4], [-.32, -1.1, -.12, -.78], [.02, -.72, .08, -.84], [.26, -1.08, .23, -1.42], [.12, -1.28, 0, -1.3], [-.14, -1.28, -.24, -1.4]], '#EFE9DB', w * 1.1); yol(g, x, y, u, [[-.13, -1.3], [-.03, -1.36, .02, -1.31], [.07, -1.36, .16, -1.3], [.06, -1.24, .01, -1.27], [-.05, -1.24, -.13, -1.3]], '#FFFFFF', w * .8);
    [[-.12, -1.44], [.07, -1.44]].forEach(function (q) { S.daire(g, x + q[0] * u, y + q[1] * u, u * .026, INK); }); cizgi(g, x, y, u, [[[-.18, -1.51], [-.12, -1.54, -.06, -1.51]], [[.02, -1.51], [.08, -1.54, .14, -1.51]]], '#EFE9DB', w * 1.3); S.daire(g, x - .03 * u, y - 1.38 * u, u * .045, '#DFA27A', INK, w * .8);
    yol(g, x, y, u, [[-.24, -1.56], [-.06, -2.0, .26, -2.22], [.2, -1.98, .27, -1.58], [.0, -1.5, -.24, -1.56]], C, w * 1.15); S.oval(g, x + .01 * u, y - 1.56 * u, .37 * u, .075 * u, -.03, K, INK, w * 1.15); parilti(g, x + .06 * u, y - 1.77 * u, u * .075, ALTIN);
  }

  function ciz(g, dt) { g.fillStyle = ZEMIN; g.fillRect(0, 0, S.w, S.h); if (G.bak) G.bak(dt); if (sahne === 'altin') altinSahne(g, dt); else if (sahne === 'yap') yapSahne(g, dt); else if (sahne === 'kursun') kursunSahne(g, dt); else simyaSahne(g); }

  function yerles() {
    var sec = document.getElementById('sec'), alt = S.h - (sec.hidden ? S.altta : S.dik ? sec.offsetHeight + 38 : Math.max(S.altta, sec.offsetHeight + (S.kisa ? 30 : 38))), sut = S.w * .36, x0 = S.sol + sut + (S.kisa ? 10 : 18), kc = S.dik || S.kisa;
    var ust = !S.dik || S.w < 350 && (sahne === 'kursun' || sahne === 'simya') ? S.ust : Math.max(190, S.ust - 36), A = alt - ust;
    G.kb = kc ? 12.8 : S.sinir(17 * S.b, 15.5, 25);
    if (sahne === 'altin' || sahne === 'kursun') {
      if (S.dik && sahne === 'altin' && A < 225) { G.R = Math.min(S.w * .25, A * .47); G.x = S.w * .06 + G.R; G.y = ust + A / 2; G.kw = 100; G.kh = 130; G.kx = -999; G.ky = G.y; G.rx = G.x + G.R + 24; G.rf = 15; G.rh = 38; G.ry = G.y - 1.5 * G.rh; }
      else if (S.dik && sahne === 'kursun' && A < 290) { G.R = Math.min(S.w * .27, (A - 64) / 2); G.x = 10 + G.R; G.y = ust + 6 + G.R; G.kw = S.w * .31; G.kh = G.kw * 1.32; G.kx = S.w - G.kw - 12; G.ky = G.y - G.kh / 2; G.mc = 46; G.mx = 12; G.my = alt - 50; }
      else if (S.dik) { G.kh = S.sinir(A * .4, sahne === 'kursun' ? 132 : 116, 176); G.kw = G.kh / 1.32; G.R = Math.min(S.w * .4, (A - G.kh - 24) / 2); G.x = S.w * .5; G.y = ust + 6 + G.R; G.kx = S.w * .055; G.ky = alt - G.kh - 4; G.rx = G.kx + G.kw + 18; G.rf = 14.5; G.rh = Math.min(42, G.kh / 3); G.ry = G.ky + (G.kh - 3 * G.rh) / 2; G.mc = Math.min(54, (S.w - G.rx - 12) / 4); G.mx = G.rx; G.my = G.ky + 6; }
      else { G.R = Math.min(S.h * (S.kisa ? .37 : .355), S.w * .172); G.x = x0 + G.R; G.y = S.h * .5 + (S.kisa ? 10 : 8); var k0 = G.x + G.R + (S.kisa ? 12 : 26), k1 = S.w - (S.kisa ? 10 : 26); G.kw = Math.min(k1 - k0, 226 * S.b, S.h * .36); G.kh = G.kw * 1.3; G.kx = (k0 + k1 - G.kw) / 2; G.ky = G.y - G.kh / 2 - (sahne === 'kursun' ? G.R * .12 : 0); G.rf = S.kisa ? 14 : S.sinir(20 * S.b, 17, 30); G.rh = G.rf * (S.kisa ? 1.9 : 2.25); G.rx = S.sol; G.ry = alt - 3 * G.rh - (S.kisa ? 0 : 4); G.mc = Math.min(sut / 4, S.kisa ? 58 : 104 * S.b); G.mx = S.sol; G.my = alt - G.mc - (S.kisa ? 4 : 24); }
      G.rn = G.R * .43; var L = sahne === 'altin' ? altinCekirdek() : L82 || kursunCekirdek(), m = 1; L.forEach(function (b) { m = Math.max(m, Math.hypot(b.x, b.y) + 1); }); G.rb = G.rn / 7.7; G.rp = Math.max(G.rb * 1.25, kc ? 11.5 : 15);
      if (parca) parca.forEach(function (p) { p.duzelt(); }); if (G.ver && G.ver.b) { G.ver.ev = [G.x + G.ver.b.x * G.rb, G.y + G.ver.b.y * G.rb]; if (!G.ver.kol.tutuldu) { G.ver.x = G.ver.ev[0]; G.ver.y = G.ver.ev[1]; } G.ver.kol.yer(G.ver.x, G.ver.y); }
      atilan.forEach(function (u, i) { var h = atYeri(i); u.hx = h[0]; u.hy = h[1]; });
    } else if (sahne === 'yap') {
      if (S.dik) { G.tc = Math.min((S.w - 24) / 8, A * .1, 48); G.tx = (S.w - 8 * G.tc) / 2; G.ty = alt - 3 * G.tc - 2; var B = G.ty - 8 - ust; G.R = Math.min(S.w * .215, B * .31); G.x = S.w * .055 + G.R + 2; G.y = ust + 6 + G.R; G.bw = G.R * 1.2; G.bx = G.x; G.by = G.ty - 14 - G.bw * .34; G.kw = Math.min(S.w - G.x - G.R - 30, B / 1.36); G.kh = G.kw * 1.3; G.kx = S.w - 14 - G.kw; G.ky = ust + 4 + (B - G.kh) / 2; }
      else { G.tc = Math.min(sut / 8, S.kisa ? 30 : S.h * .09); G.tx = S.sol; G.ty = alt - 3 * G.tc - (S.kisa ? 0 : 6); G.kw = Math.min(236 * S.b, S.h * .37, S.w * .19); G.kh = G.kw * 1.3; G.kx = S.w - G.kw - (S.kisa ? 14 : Math.max(26, S.w * .03)); G.ky = S.h * (S.kisa ? .47 : .5) - G.kh / 2; G.x = (x0 + G.kx) / 2 - 4; G.R = Math.min(S.h * (S.kisa ? .25 : .24), (G.kx - x0) / 2 - 12); G.bw = G.R * 1.24; var bh = G.bw * .34, a0 = S.kisa ? 40 : 56, a1 = S.h - (S.kisa ? 20 : 40), ar = Math.min(a1 - a0 - 2 * G.R - bh, G.R * .8), kay = (a1 - a0 - 2 * G.R - ar - bh) / 2; G.y = a0 + kay + G.R; G.bx = G.x; G.by = a1 - kay - bh; }
      G.rb = G.R * (S.dik || S.kisa ? .16 : .15); G.hx = G.bx; G.hy = G.by - G.bw * .2; if (G.al && !G.al.kol.tutuldu) { G.al.x = G.hx; G.al.y = G.hy; G.al.eve = false; G.al.kol.yer(G.hx, G.hy); }
    } else { G.u = S.dik ? Math.min(S.w * .29, A * .29) : Math.min(S.h * .275, S.w * .135); G.y = S.dik ? alt - 6 : S.h - (S.kisa ? 34 : S.h * .12); G.x = S.dik ? S.w * .3 : S.w * .608; G.pencere = !S.dik && !S.kisa; G.raf = S.dik ? [-.5, -2.02] : [.02, -2.05]; G.dus = S.dik ? [.12, -2.75, -1] : [.92, -2.0, -1]; if (!S.dik) G.raf = [-.36, -2.2]; if (S.dik) G.dus = [.12, -2.72, .2]; }
  }
  function atYeri(i) { return S.dik && G.my > G.ky + G.kh ? [G.mx + G.mc * 4 + 22 + i * 30, G.my + G.mc / 2] : S.dik ? [G.mx + G.mc * (3.5 - i), G.my + G.mc + G.rp * 2.1] : [G.kx + G.kw * (.25 + .25 * i), G.ky + G.kh + G.rp * 2.4]; }
  function sifirla(s) { sahne = s; kollar = []; tahmin = null; parca = null; kayit = {}; G.bak = G.degisti = null; G.sayi = false; G.kayitAcik = false; G.al = G.ver = G.tasinan = null; G.kapali = false; yazan = null; atilan = []; ucan = null; secP = null; NOKTA = []; S.sutun(true); }

  /* ---- 2. ve 3. adımın ortak işleri ---- */
  function kur(z) { kume = new Kume(); Z = z; var i, r = S.rasgele(5 + z); for (i = 0; i < z + EL[z][2]; i++) kume.ekle(i < z ? 'p' : 'n', r() * 4 - 2, r() * 4 - 2, r() * 4 - 2); for (i = 0; i < 90; i++) kume.adim(.03); kart.Z = kart.gor = z; kart.u = 1; notT = 0; }
  var notT = 0;
  function notronlar(dt) {                                         // o elemente yakışan nötron sayısı kendiliğinden tamamlanır
    var n = kume.L.filter(function (b) { return b.t === 'n'; }), h = Z > 0 ? EL[Z][2] : 0; notT -= dt; if (notT > 0 || n.length === h) return; notT = .13;
    if (n.length < h) { var a = rn() * TAU, d = G.R / G.rb * .95; kume.ekle('n', Math.cos(a) * d, Math.sin(a) * d, 1); } else { n.sort(function (a, b) { return Math.hypot(b.x, b.y, b.z) - Math.hypot(a.x, a.y, a.z); }); var c = n[0], u = Math.atan2(c.y, c.x || .01); kume.cikar(c); atilan.push({ x: G.x + c.x * G.rb, y: G.y + c.y * G.rb, t: 0, tur: 'n', hx: G.x + Math.cos(u) * G.R * 1.15, hy: G.y + Math.sin(u) * G.R * 1.15 }); }
  }
  function protonEkle(x, y) { if (Z >= 18) return; kume.ekle('p', (x - G.x) / G.rb, (y - G.y) / G.rb, 2.5); Z++; bulunan[Z] = 1; secP = null; if (G.degisti) G.degisti(); }
  function protonCikar(b, x, y) { kume.cikar(b); Z--; bulunan[Z] = 1; secP = null; atilan.push({ x: x, y: y, t: 0, tur: 'p' }); if (G.degisti) G.degisti(); }
  function yapKollari() {
    var a = G.al = { x: G.hx, y: G.hy, eve: false }, v = G.ver = { x: G.x, y: G.y };
    var birak = function () { if (Math.hypot(a.x - G.x, a.y - G.y) < G.R * 1.02 && Z < 18) { protonEkle(a.x, a.y); a.x = G.hx; a.y = G.hy; a.kol.yer(a.x, a.y); ayar(); } else a.eve = true; };
    a.kol = S.tut({ ad: 'Kâsedeki proton', cap: Math.max(68, G.rb * 3.4), basla: function () { a.eve = false; }, cek: function (x, y) { a.x = x; a.y = y; a.kol.yer(x, y); }, birak: birak, gir: function () { if (Z < 18) { a.x = G.x; a.y = G.y + G.R * .8; birak(); } }, tus: function (dx, dy) { a.eve = false; a.x += dx * 24; a.y += dy * 24; if (Math.hypot(a.x - G.x, a.y - G.y) < G.R) birak(); else a.kol.yer(a.x, a.y); } });
    var ver = function (x, y) { var b = v.b; v.b = null; if (!b) return; if (Math.hypot(x - G.x, y - G.y) > G.R * .98) protonCikar(b, x, y); else { kume.L.push(b); b.x = (x - G.x) / G.rb; b.y = (y - G.y) / G.rb; kume.durgun = 0; } ayar(); };
    v.al = function () { if (v.b) return; v.b = secP || onde(kume.L, 'p', .92, -.38); if (v.b) kume.cikar(v.b); secP = null; };
    v.kol = S.tut({ ad: 'Çekirdekteki proton', cap: Math.max(60, G.rb * 3), basla: v.al, cek: function (x, y) { v.x = x; v.y = y; v.kol.yer(x, y); }, birak: function () { ver(v.x, v.y); }, gir: function () { v.al(); ver(G.x + G.R * 1.05, G.y); }, tus: function (dx, dy) { v.al(); var x = v.x + dx * 26, y = v.y + dy * 26; v.x = x; v.y = y; if (Math.hypot(x - G.x, y - G.y) > G.R) ver(x, y); else { v.goster = true; v.kol.yer(x, y); clearTimeout(v.z); v.z = setTimeout(function () { v.goster = false; ver(v.x, v.y); }, 900); } } });
    v.ver = ver; v.kol.davet(false); a.kol.yer(a.x, a.y); ayar();
    function ayar() { v.kol.goster(Z > 1 && !G.kapali); a.kol.goster(Z < 18 && !G.kapali); } G.ayar = ayar;
  }
  // kumandayla bir proton ekle (yön 1) ya da çıkar (yön -1)
  function birProton(yon, bitince, kat) {                         // kat: uzun yolda proton daha çabuk taşınır
    var a = G.al, v = G.ver; kat = kat || 1; if (yon > 0) { a.eve = false; a.kol.goster(false); S.yuru(0, 1, 560 * kat, function (k) { a.x = S.ara(G.hx, G.x, k); a.y = S.ara(G.hy, G.y + G.R * .55, k); G.tasinan = [a.x, a.y]; }, function () { G.tasinan = null; protonEkle(a.x, a.y); a.x = G.hx; a.y = G.hy; a.kol.yer(a.x, a.y); G.ayar(); S.sonra(330 * kat, bitince); }); }
    else { v.kol.goster(false); if (!v.b) v.al(); var b = v.b, x0 = G.x + (b ? b.x : 0) * G.rb, y0 = G.y + (b ? b.y : 0) * G.rb; S.yuru(0, 1, 560 * kat, function (k) { v.x = S.ara(x0, G.x + G.R * 1.1, k); v.y = S.ara(y0, G.y - G.R * .2, k); G.tasinan = [v.x, v.y]; }, function () { G.tasinan = null; v.ver(v.x, v.y); G.ayar(); S.sonra(330 * kat, bitince); }); }
  }

  // son sözcük alt satırda yalnız kalmasın
  function tek(s) { var i = s.lastIndexOf(' '); return i > 0 && s.length - i < 9 && s.length - s.lastIndexOf(' ', i - 1) < 17 ? s.slice(0, i) + '\u00a0' + s.slice(i + 1) : s; }
  function de(a, b) { S.de(tek(a), tek(b)); }

  var adimlar = [
    /* 1. Hangi parça gidince altın olmaktan çıkar? */
    { iki: true, gir: function () {
        sifirla('altin'); kart.Z = kart.gor = 79; kart.u = 1; parca = parcalar(); var self = this, bitti = false, son = false, mesgul = false, zorla = false; yerles();
        de('Hangi parçası giderse altın artık altın olmaz?', 'Atomun üç çeşit parçası var.');
        S.secenek(['Elektron', 'Nötron', 'Proton'], sec); yerles();
        function sec(i) {
          S.dugmeSayisi(1); tahmin = ['e', 'n', 'p'][i]; G.kayitAcik = true; yerles(); de('Parçaları tek tek dışarı çek, karta bak.', 'Bıraktığın parça yerine döner.');
          parca.forEach(function (p) {
            p.kol = S.tut({ ad: 'Altının bir ' + ADLAR[p.t] + 'u', cap: Math.max(62, G.rp * 3), basla: function () { p.eve = false; p.bek = 0; parca.forEach(function (q) { if (q !== p) { q.eve = true; q.bek = 0; } }); }, cek: function (x, y) { p.x = x; p.y = y; p.kol.yer(x, y); }, birak: function () { birak(p); }, gir: function () { if (!mesgul) cek(p); }, tus: function (dx, dy) { p.eve = false; p.x += dx * 26; p.y += dy * 26; p.kol.yer(p.x, p.y); p.bek = S.t + (disarda(p) ? 1.3 : 2.2); } }); p.duzelt();
          });
          G.bak = bak; self.ileri = function () { if (bitti) return; var p = parca.filter(function (q) { return !kayit[q.t]; })[0]; if (mesgul) return true; if (p) cek(p); else zorla = true; return true; };                          // parça elde unutulsa da kumanda bitirir
        }
        function birak(p) { if (disarda(p)) p.bek = S.t + 1.3; else p.eve = true; }
        function cek(p) {                                          // kumanda ve klavye: parça kendiliğinden dışarı çıkar
          mesgul = true; p.eve = false; p.bek = 0; parca.forEach(function (q) { if (q !== p) { q.eve = true; q.bek = 0; } }); var a = [p.x, p.y], u = { e: -2.3, n: 2.62, p: -.9 }[p.t], h = [G.x + Math.cos(u) * G.R * 1.12, G.y + Math.sin(u) * G.R * 1.12];
          S.yuru(0, 1, 850, function (k) { p.x = S.ara(a[0], h[0], k); p.y = S.ara(a[1], h[1], k); p.kol.yer(p.x, p.y); }, function () { mesgul = false; p.bek = S.t + 1.3; });
        }
        function bak() {
          parca.forEach(function (p) { if (disarda(p) && !kayit[p.t]) kayit[p.t] = p.t === 'p' ? 'platin' : 'altın'; if (p.bek && S.t > p.bek && !(son && p.t === 'p' && disarda(p))) { p.bek = 0; p.eve = true; } });
          if (!son && kayit.e && kayit.n && kayit.p && !mesgul && (zorla || !parca.some(function (p) { return p.kol.tutuldu; }))) { son = true; self.ileri = null; var p = parca[2]; if (disarda(p)) S.sonra(450, tam); else S.sonra(500, function () { cek(p); S.sonra(1150, tam); }); }
        }
        function tam() { if (bitti) return; bitti = true; parca.forEach(function (p) { p.kol.davet(false); }); de(tahmin === 'p' ? 'Bildin: Proton gidince altın değişti, platin oldu!' : 'Proton gitti, altın platin oldu!', 'Elektron ya da nötron gidince yine altındı.'); S.devam(); }
        this.ileri = function () { sec(2); };
      } },
    /* 2. Proton ekle, element değişsin */
    { gir: function () {
        bulunan = { 1: 1 }; tabloHep = false; sifirla('yap'); kur(1); var self = this, bitti = false, mesgul = false; yerles();
        de('Çekirdeğe birer proton ekle, karta bak.', 'Nötronlar kendiliğinden gelir.'); yapKollari(); G.bak = notronlar;
        G.degisti = function () { if (bitti || Object.keys(bulunan).length < 5) return; bitti = true; self.ileri = null; S.sonra(700, function () { G.al.kol.davet(false); de('Her proton sayısı başka bir elementin kimliği.', 'Bir proton bile eklesen element değişir.'); S.devam(); }); };
        this.ileri = function () { if (bitti || mesgul) return true; mesgul = true; birProton(1, function () { mesgul = false; }); return true; };
      } },
    /* 3. İstenen elementi yap */
    { gir: function () {
        sifirla('yap'); tabloHep = true; kur(4); var self = this, hedef = 2, dur = 0, bitti = false, mesgul = false, once = 4; yerles();
        de('Uçan balona helyum gerek. Onu yap.', 'Çekirdekten proton çıkarabilirsin de.'); yapKollari(); G.ver.kol.davet(true); G.al.kol.davet(false);
        G.bak = function (dt) { notronlar(dt); if (mesgul || bitti) return; dur = Z === hedef && !G.al.kol.tutuldu && !G.ver.kol.tutuldu ? dur + dt : 0; if (dur > .6) vardi(); };
        G.degisti = function () { var uzak = Math.abs(Z - hedef) > Math.abs(once - hedef); once = Z; if (uzak && !mesgul) de(hedef === 2 ? 'Uçan balona helyum gerek. Onu yap.' : 'Şimdi kalemin ucuna karbon yap.', 'Bu ' + EL[Z][1].toLocaleLowerCase('tr') + '. ' + EL[hedef][1] + 'da daha ' + (Z > hedef ? 'az' : 'çok') + ' proton var.'); };
        function gizle(b) { G.kapali = b; G.ayar(); }
        function vardi() { mesgul = true; dur = 0; gizle(true); if (hedef === 2) { ucan = { t: 0 }; S.sonra(900, function () { de('Helyum oldu, balon uçtu!', 'Şimdi kalemin ucuna karbon yap.'); }); S.sonra(1500, function () { hedef = 6; once = Z; mesgul = false; gizle(false); G.al.kol.davet(true); }); } else { yazan = { t: 0 }; S.sonra(1300, son); } }
        function son() { if (bitti) return; bitti = true; self.ileri = null; gizle(false); G.al.kol.davet(false); G.ver.kol.davet(false); de('Proton sayısını tutturdun, elementi yaptın.', 'Altı protonu olan her atom karbondur.'); S.devam(); }
        this.ileri = function () { if (mesgul || bitti) return true; if (Z === hedef) { vardi(); return true; } mesgul = true; (function bir() { if (Z === hedef) { mesgul = false; vardi(); return; } var u = Math.abs(Z - hedef); birProton(Z < hedef ? 1 : -1, bir, u > 4 ? .4 : u > 2 ? .7 : 1); })(); return true; };
      } },
    /* 4. Kurşunu altına çevir */
    { gir: function () {
        sifirla('kursun'); kursunCekirdek(); Z = 82; kart.Z = kart.gor = 82; kart.u = 1; var self = this, bitti = false, mesgul = false, v = G.ver = { x: 0, y: 0, eve: false };
        v.kol = S.tut({ ad: 'Kurşundaki proton', cap: 66, basla: function () { v.eve = false; }, cek: function (x, y) { v.x = x; v.y = y; v.kol.yer(x, y); }, birak: birak, gir: function () { if (!mesgul) cek(); }, tus: function (dx, dy) { v.eve = false; v.x += dx * 26; v.y += dy * 26; v.kol.yer(v.x, v.y); if (disarda(v)) birak(); } });
        siradaki(); yerles(); de('Kurşunu altına çevir.', 'Şeritte altının yerini bul.');
        function siradaki() { v.b = Z > 79 ? onde(L82, 'p', .9, -.42) : null; v.eve = false; if (v.b) { v.ev = [G.x + v.b.x * G.rb, G.y + v.b.y * G.rb]; v.x = v.ev[0]; v.y = v.ev[1]; v.kol.yer(v.x, v.y); } v.kol.goster(!!v.b); }
        function birak() { if (!v.b) return; if (!disarda(v)) { v.eve = true; return; } var i = atilan.length, h = atYeri(i); L82.splice(L82.indexOf(v.b), 1); atilan.push({ x: v.x, y: v.y, t: S.az ? 1 : 0, hx: h[0], hy: h[1] }); Z--; siradaki(); if (Z === 79 && !bitti) { bitti = true; self.ileri = null; S.sonra(900, function () { de('Kurşun altın oldu! CERN’de bunu gerçekten yaptılar.', 'O altın hemen dağıldı. Proton sayısına atom numarası denir.'); S.devam(); }); } }
        function cek() { if (!v.b || mesgul) return; mesgul = true; v.eve = false; var a = [v.x, v.y]; S.yuru(0, 1, 750, function (k) { v.x = S.ara(a[0], G.x + G.R * 1.04, k); v.y = S.ara(a[1], G.y - G.R * .3, k); v.kol.yer(v.x, v.y); }, function () { birak(); mesgul = false; }); }
        this.ileri = function () { if (!bitti) cek(); return true; };
      } },
    /* 5. Son soru */
    { son: true, gir: function () {
        sifirla('simya'); yerles();
        de('Simyacılar kurşunu yüzyıllarca kaynattı. Neden altın yapamadılar?', 'Yanındakiyle konuş. Isıtınca çekirdek değişir mi?');
        S.bitir({ devam: [{ ad: 'Atom yap', baslik: 'PhET: Atom Oluştur', phet: 'https://phet.colorado.edu/sims/html/build-an-atom/latest/build-an-atom_tr.html?screens=1' }] });
      } }
  ];
  function disarda(p) { return Math.hypot(p.x - G.x, p.y - G.y) > G.R; }
  function parcalar() {
    var L = altinCekirdek(); return ['e', 'n', 'p'].map(function (t) {
      var p = { t: t, b: t === 'e' ? null : onde(L, t, t === 'n' ? -.86 : .86, t === 'n' ? .4 : -.4), x: 0, y: 0, ev: [0, 0], eve: false, bek: 0 };
      p.duzelt = function () { p.ev = t === 'e' ? [G.x - G.R * .5, G.y - G.R * .56] : [G.x + p.b.x * G.rb, G.y + p.b.y * G.rb]; if (!p.kol || !p.kol.tutuldu) { p.x = p.ev[0]; p.y = p.ev[1]; p.eve = false; p.bek = 0; } if (p.kol) p.kol.yer(p.x, p.y); }; return p;
    });
  }
  S.kur({ sutun: true, kagit: ZEMIN, yazi: AK, altyazi: '#E4D3AC', odak: ELE, yerles: yerles, ciz: ciz, adimlar: adimlar });
  window.__D = { G: G, EL: EL, IK: IK, ZR: ZR, Z: function () { return Z; }, kart: kart, kume: function () { return kume; }, parca: function () { return parca; }, kayit: function () { return kayit; }, L79: altinCekirdek, L82: function () { return L82; }, buyuk: buyuk, kur: kur, bulunan: function () { return bulunan; } };
})();

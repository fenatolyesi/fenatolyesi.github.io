/* Ortak ses parçası: A.ses. Dosya yoktur, sesi tarayıcı üretir. Yalnız dersin js'inde "A.ses" geçiyorsa derle.py onu sayfaya koyar.
   Ses yalnız ekranda ses çıkaran bir şey varsa kullanılır (zil, tel, davul, saat); süs sesi yoktur. Ses açılamazsa ders sessiz sürer.
   Telefonun iki kuralı vardır. Ses motoru ancak dokunuşun içinde uyanır, sahnenin hareketi onu uyandıramaz: Bu yüzden her dokunuş uyandırır (telefon kilitlenip açılınca da).
   iPhone'un yan tuşu sessizdeyken sayfa sesleri kısılır; 'playback' denince video gibi sayılır, duyulur. Küçük hoparlör 300 hertzin altını veremez: Kalın sesin yanına ince bir parça konur.
   Değiştirince: node ../../kaynak/sinama/telefonsesi.js (iPhone kurallarını taklit eder; dene.js bunu göremez) */
(function () {
  'use strict';
  var A = window.Sunum, $ = A.$, PI = Math.PI;
  A.ses = (function () {
    var C = null, ana, kisa, calan = {}, gur = null, dokundu = false, sonDok = 0, acik = true, isaretler = [];
    try { acik = localStorage.getItem('fen-ses') !== 'kapali'; } catch (e) {}                             // seçim yalnız bu cihazda durur, kısa derslerle ortaktır
    function oturum() { try { if (acik && navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {} }
    function uyan(hep) { if (C && (hep || C.state !== 'running') && !document.hidden) { var p = C.resume(); if (p && p.catch) p.catch(function () {}); } }
    function ac() {
      if (!dokundu) return null;                                                                         // sayfaya hiç dokunulmadıysa tarayıcı ses açtırmaz
      try {
        if (!C) { oturum(); C = new (window.AudioContext || window.webkitAudioContext)(); ana = C.createGain(); ana.gain.value = acik ? .8 : 0; var K = C.createDynamicsCompressor(); ana.connect(K); K.connect(C.destination); yeniKisa(); }
        uyan(); return C;
      } catch (e) { return null; }
    }
    ['pointerdown', 'mousedown', 'pointerup', 'touchend', 'keydown', 'click'].forEach(function (o) { window.addEventListener(o, function (e) { if (e.isTrusted && (o !== 'pointerdown' || e.pointerType === 'mouse')) { dokundu = true; sonDok = Date.now(); ac(); } }, true); });
    document.addEventListener('visibilitychange', function () { if (C) try { if (document.hidden) { var p = C.suspend(); if (p && p.catch) p.catch(function () {}); } else uyan(true); } catch (e) {} });
    /* motor uyurken saati durur: o sırada istenen vuruşlar birikip ilk dokunuşta hep birden patlardı. Uyuyorsa ses atlanır; dokunuşun hemen ardı ayrıdır, motor o anda uyanmaktadır. Karekod penceresi açıkken de susar */
    function dene(f) { if (window.QR && QR.acikMi()) return; var c = ac(); if (c && (c.state === 'running' || Date.now() - sonDok < 1000)) try { f(c, c.currentTime + .01); } catch (e) {} }
    function yeniKisa() { kisa = C.createGain(); kisa.connect(ana); }                                       // tek vuruşlar buradan geçer: ekran değişince hepsi birden susar
    /* hışırtı: vuruşların ve gürlemenin ham maddesi. Hep aynı sayılardan yapılır */
    function hisir(c) { if (gur && gur.c === c) return gur.b; var n = c.sampleRate * 2 | 0, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0), s = 97; for (var i = 0; i < n; i++) { s = s * 16807 % 2147483647; d[i] = s / 1073741823.5 - 1; } gur = { c: c, b: b }; return b; }
    /* süzülmüş hışırtı: tur, hz, q süzgeç; zarf [[saniye, güç], ...] */
    function hava(c, t, tur, hz, q, zarf) { var N = c.createBufferSource(), F = c.createBiquadFilter(), g = c.createGain(), son = zarf[zarf.length - 1][0]; N.buffer = hisir(c); F.type = tur; F.frequency.value = hz; F.Q.value = q; N.connect(F); F.connect(g); g.connect(kisa); g.gain.setValueAtTime(0, t); zarf.forEach(function (z) { g.gain.linearRampToValueAtTime(z[1], t + z[0]); }); N.start(t); N.stop(t + son + .02); }
    /* çınlama: [[hz, güç, saniye], ...] hepsi birden vurulur, ayrı ayrı söner */
    function cinla(c, t, L) { L.forEach(function (q) { var N = c.createOscillator(), g = c.createGain(); N.frequency.value = q[0]; N.connect(g); g.connect(kisa); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(q[1], t + .003); g.gain.exponentialRampToValueAtTime(.0004, t + q[2]); N.start(t); N.stop(t + q[2] + .03); }); }
    /* kırılan bardak: bir kez hesaplanır, geri sarılan film için tersi de */
    function camSes(c) { var h = c.sampleRate, n = h * .75 | 0, L = [c.createBuffer(1, n, h), c.createBuffer(1, n, h)], a = L[0].getChannelData(0), b = L[1].getChannelData(0), r = hisir(c).getChannelData(0), i, k; for (i = 0; i < n; i++) a[i] = r[i] * .5 * Math.exp(-i / h * 38); for (k = 0; k < 14; k++) { var f = 2100 + (r[k * 7 + 3] + 1) * 2600, t0 = k ? Math.abs(r[k * 5 + 1]) * .24 : 0, g = .16 * (1 - k * .045), s = 16 + 14 * Math.abs(r[k * 3]); i = t0 * h | 0; var son = Math.min(n, i + 8 * h / s), w = Math.exp(-s / h), c1 = 2 * w * Math.cos(2 * PI * f / h), y1 = 0, y2 = -g * w * Math.sin(2 * PI * f / h) / (w * w), y; for (; i < son; i++) { a[i] += y1; y = c1 * y1 - w * w * y2; y2 = y1; y1 = y; } } for (i = 0; i < n; i++) b[i] = a[n - 1 - i]; return L; }
    var cam = null;
    function kaynak(c, hz) { var N = c.createOscillator(); N.setPeriodicWave(c.createPeriodicWave(new Float32Array(6), new Float32Array([0, .62, .3, .16, .08, .04]))); N.frequency.value = hz; return N; }
    function vana(c, g) { var v = c.createGain(); g.connect(v); v.connect(ana); return v; }                  // susturmak ayrı vanadan: sönen sesin kendi ayarına dokunulursa ses bir an geri patlar
    function sus(k) { var o = calan[k]; if (!o) return; delete calan[k]; clearTimeout(o.bek); try { o.v.gain.setTargetAtTime(0, C.currentTime, .025); o.n.stop(C.currentTime + .25); } catch (e) {} }
    /* hoparlör işareti: alt satırda, karekodla gelen telefonda sorunun yanında. Basınca bütün sesleri açar, kapatır */
    var HOP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z"/>';
    function yaz() { isaretler.forEach(function (b) { var m = acik ? 'Sesi kapat' : 'Sesi aç'; b.setAttribute('aria-label', m); b.title = m; b.innerHTML = HOP + (acik ? '<path d="M15.500 9a4.200 4.200 0 0 1 0 6M18.300 6.300a8 8 0 0 1 0 11.400"/>' : '<path d="m16 9.500 5 5m0-5-5 5"/>') + '</svg>'; }); }
    function isaret(sinif) {
      var b = document.createElement('button'); b.type = 'button'; b.className = sinif; isaretler.push(b); yaz();
      b.onclick = function () { acik = !acik; try { localStorage.setItem('fen-ses', acik ? 'acik' : 'kapali'); } catch (e) {} oturum(); if (ac()) { var t = C.currentTime, v = ana.gain; v.cancelScheduledValues(t); v.setTargetAtTime(acik ? .8 : 0, t, .02); v.setValueAtTime(acik ? .8 : 0, t + .15); } yaz(); }; return b;
    }
    var qrd = $('#qrd'); if (qrd) qrd.parentNode.insertBefore(isaret('kucuk hop'), qrd);
    return {
      isaret: isaret,
      sus: function (k) { if (k !== undefined) return sus(k); Object.keys(calan).forEach(sus); if (C) { kisa.gain.setTargetAtTime(0, C.currentTime, .03); yeniKisa(); } },      // adsız: çalan her şey susar. Ekran değişince sunum.js çağırır
      /* çekilen tel: k telin adı, hz inceliği, guc 0..1, p nereden çekildiği (tınıyı o belirler) */
      tel: function (k, hz, guc, p) { sus(k); dene(function (c, t) {
        var n = 22, a = new Float32Array(n), b = new Float32Array(n), i, N = c.createOscillator(), F = c.createBiquadFilter(), g = c.createGain(), v = Math.max(.03, .85 * Math.pow(guc, 1.4)); for (i = 1; i < n; i++) b[i] = Math.sin(i * PI * p) / i;
        N.setPeriodicWave(c.createPeriodicWave(a, b)); N.frequency.value = hz; F.type = 'lowpass'; F.frequency.setValueAtTime(Math.min(9000, hz * 10), t); F.frequency.exponentialRampToValueAtTime(hz * 2.2, t + 1.8); N.connect(F); F.connect(g);
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0005, t + 2.6); N.start(t); N.stop(t + 2.7); calan[k] = { n: N, v: vana(c, g) }; }); },
      incelt: function (k, hz) { if (calan[k]) try { calan[k].n.frequency.setTargetAtTime(hz, C.currentTime, .02); } catch (e) {} },
      /* davul: kalın gövde ile derinin ilk çarpması. Telefonun küçük hoparlörü gövdeyi veremez, orada davulu çarpma duyurur */
      vur: function (guc) { dene(function (c, t) { [['sine', 190, 78, .16, .42, 1], ['triangle', 760, 420, .06, .2, .65]].forEach(function (q) { var N = c.createOscillator(), g = c.createGain(); N.type = q[0]; N.frequency.setValueAtTime(q[1], t); N.frequency.exponentialRampToValueAtTime(q[2], t + q[3]); N.connect(g); g.connect(kisa); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(guc * q[5], t + .004); g.gain.exponentialRampToValueAtTime(.0006, t + q[4]); N.start(t); N.stop(t + q[4] + .03); }); }); },
      cik: function (guc) { dene(function (c, t) { var N = c.createOscillator(), g = c.createGain(); N.frequency.setValueAtTime(3300, t); N.frequency.exponentialRampToValueAtTime(1800, t + .08); N.connect(g); g.connect(kisa); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(guc * 1.6, t + .01); g.gain.exponentialRampToValueAtTime(.0006, t + .09); N.start(t); N.stop(t + .11); }); },
      /* sallanan ip: elin sallayışı hızlandırılınca duyulacak ses. nota: tek sallayış; surekli: el durana dek. Sahne surekli'yi her karede yeniden çağırır, inceliği ve gürlüğü böyle değişir; çağırmaz olursa (alan gizlenince) ses kendiliğinden susar */
      nota: function (hz, guc) { dene(function (c, t) { var N = kaynak(c, hz), g = c.createGain(); N.connect(g); g.connect(kisa); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(guc, t + .015); g.gain.exponentialRampToValueAtTime(.0006, t + .7); N.start(t); N.stop(t + .75); }); },
      surekli: function (k, hz, guc) {
        if (window.QR && QR.acikMi()) return;                                                               // birazdan kendiliğinden susar
        if (!calan[k]) dene(function (c, t) { var N = kaynak(c, hz), g = c.createGain(); N.connect(g); g.gain.setValueAtTime(0, t); g.gain.setTargetAtTime(guc * .3, t, .08); N.start(t); calan[k] = { n: N, g: g, v: vana(c, g), hz: hz, guc: guc }; });
        var o = calan[k]; if (!o) return; clearTimeout(o.bek); o.bek = setTimeout(function () { if (calan[k] === o) sus(k); }, 600);
        if (o.hz !== hz) o.n.frequency.setTargetAtTime(o.hz = hz, C.currentTime, .03); if (o.guc !== guc) o.g.gain.setTargetAtTime((o.guc = guc) * .3, C.currentTime, .05);
      },
      /* zil: tek vuruş, çınlayıp söner. guc 0..1; elektrik: elektrikli zilin art arda gelen kısa vuruşlarından biri */
      zil: function (guc, elektrik) { var g = guc === undefined ? 1 : guc, h = elektrik ? 1560 : 1180, s = elektrik ? .3 : 1; dene(function (c, t) { cinla(c, t, [[h, .34 * g, 1.3 * s], [h * 2, .1 * g, .9 * s], [h * 2.76, .2 * g, .6 * s], [h * 5.4, .09 * g, .28 * s]]); }); },
      /* saat tıkı: kısacık. ince: 1 ince, 0 kalın; yan yana iki saat böyle ayrılır */
      tik: function (ince, guc) { dene(function (c, t) { var N = c.createOscillator(), g = c.createGain(), f = ince ? 2300 : 1350; N.type = 'triangle'; N.frequency.setValueAtTime(f * 1.5, t); N.frequency.exponentialRampToValueAtTime(f, t + .012); N.connect(g); g.connect(kisa); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(guc || .5, t + .002); g.gain.exponentialRampToValueAtTime(.0006, t + .055); N.start(t); N.stop(t + .07); }); },
      /* çekicin çiviye vuruşu */
      tak: function (guc) { dene(function (c, t) { var g = guc || .6; cinla(c, t, [[2150, .3 * g, .09], [3480, .22 * g, .07], [5200, .12 * g, .05], [620, .5 * g, .07]]); hava(c, t, 'highpass', 1800, .7, [[.002, .5 * g], [.02, 0]]); }); },
      /* gök gürültüsü: çatlayış, sonra dalga dalga sönen gürleme. Küçük hoparlörde orta sesleri duyulur */
      gok: function (guc) { dene(function (c, t) { var g = guc || .7; hava(c, t, 'highpass', 900, .5, [[.004, .55 * g], [.05, .16 * g], [.09, .3 * g], [.2, 0]]); hava(c, t + .06, 'lowpass', 620, .8, [[.1, 1 * g], [.35, .42 * g], [.55, .75 * g], [.9, .3 * g], [1.15, .42 * g], [1.9, 0]]); }); },
      /* bardak kırılır; ters: film geri sarılırken aynı ses tersten */
      cam: function (ters, guc) { dene(function (c, t) { if (!cam || cam.c !== c) cam = { c: c, L: camSes(c) }; var N = c.createBufferSource(), g = c.createGain(); N.buffer = cam.L[ters ? 1 : 0]; g.gain.value = guc || .6; N.connect(g); g.connect(kisa); N.start(t); }); },
      camHazir: function () { setTimeout(function () { if (C && !cam) try { cam = { c: C, L: camSes(C) }; } catch (e) {} }, 250); },                 // ses kırılma anında değil, önceden hesaplansın
      CAM: .75,                                                                                             // bardak sesinin süresi, saniye
      /* telefondaki oyunun üç küçük notası */
      oyun: function () { dene(function (c, t) { [660, 880, 1320].forEach(function (h, i) { cinla(c, t + i * .13, [[h, .1, .16], [h * 2, .03, .1]]); }); }); }
    };
  })();
})();

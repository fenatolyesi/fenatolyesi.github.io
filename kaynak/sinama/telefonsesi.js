#!/usr/bin/env node
/* Telefonda ses çıkıyor mu?  node kaynak/sinama/telefonsesi.js [sunum klasörü] [kısa dersler klasörü]
   Öteki sınamalarda ses hep serbesttir, bu sorunu göremezler. Burada iPhone'un kuralları taklit edilir: ses motoru ancak dokunuşun içinde uyanır, telefon kilitlenince 'interrupted' olur,
   yan tuş sessizdeyken audioSession 'playback' değilse hiçbir şey duyulmaz. Ölçülen, küçük hoparlörün verebildiği kısımdır (500 Hz üstü). Gerçek telefonun yerini tutmaz. */
'use strict';
const path = require('path'), fs = require('fs'), KOK = path.resolve(__dirname, '../..'), { krom, uyu } = require('./tarayici.js');
const SUNUM = path.resolve(process.argv[2] || path.join(KOK, 'sunum')), KISA = path.resolve(process.argv[3] || KOK);
const TAKLIT = `(() => {
  let izin = false; const Q = window.AudioContext; window.__m = { enb: -99, son: -99, hz: 0, n: 0, oturum: 'auto' };
  ['touchend', 'click'].forEach(o => addEventListener(o, e => { if (e.isTrusted) { izin = true; setTimeout(() => { izin = false; }, 0); } }, true));
  Object.defineProperty(navigator, 'audioSession', { value: { get type() { return __m.oturum; }, set type(v) { __m.oturum = v; } } });
  window.AudioContext = window.webkitAudioContext = class extends Q {
    constructor() { super(); __m.n++; this.kesik = false; this.uyudu = true; this.sira = super.suspend(); const a = this.createAnalyser(), y = this.createAnalyser(), f = this.createBiquadFilter(), g = this.createBiquadFilter(), s = super.destination; [f, g].forEach(q => { q.type = 'highpass'; q.frequency.value = 500; }); a.fftSize = 2048; y.fftSize = 8192;
      const giris = this.createGain(); giris.connect(f); f.connect(g); g.connect(a); giris.connect(y); a.connect(s); this.giris = giris; __m.C = this; const d = new Float32Array(2048), h = new Float32Array(4096);
      setInterval(() => { let t = 0; a.getFloatTimeDomainData(d); for (const v of d) t += v * v; const db = this.state === 'running' && __m.oturum === 'playback' && t ? 10 * Math.log10(t / 2048) : -99; __m.son = db; __m.enb = Math.max(__m.enb, db); if (db > -60) { y.getFloatFrequencyData(h); let i = 0; h.forEach((v, j) => { if (v > h[i]) i = j; }); __m.hz = i * this.sampleRate / 8192; } }, 30); }
    get destination() { return this.giris || super.destination; }
    get state() { return this.kesik ? 'interrupted' : this.uyudu ? 'suspended' : super.state; }
    resume() { if (!izin) return new Promise(() => {}); this.kesik = this.uyudu = false; return this.sira.then(() => this.uyudu || this.kesik ? undefined : super.resume()); }
    suspend() { this.uyudu = true; return this.sira = super.suspend(); }
    kes() { this.kesik = true; return this.sira = super.suspend(); }
  };
})();`;
const S = []; let sorun = 0; const bak = (ne, iyi, ek) => { if (!iyi) sorun++; S.push((iyi ? 'tamam  ' : 'SORUN  ') + ne + (ek !== undefined ? '  [' + ek + ']' : '')); };
const temiz = b => b.kayit.filter(x => !/favicon/.test(x)).join(' | ');
(async () => {
  const T = await krom({ kodu: TAKLIT }), DUY = -45;
  const dok = async (b, x, y) => { await b.dokun('touchStart', [x, y]); await uyu(40); await b.dokun('touchEnd'); };
  const orta = (b, s) => b.ev(`(()=>{const e=${s};if(!e)return null;const r=e.getBoundingClientRect();return r.width?[r.left+r.width/2,r.top+r.height/2]:null})()`);
  const dugme = async (b, s) => { const p = await orta(b, s); if (!p) throw new Error('düğme yok: ' + s); await dok(b, p[0], p[1]); };
  /* ses canlandırmayla birlikte gelir; bilgisayar yavaşsa geç gelir: duyulana dek, en çok 9 saniye beklenir */
  const duy = async b => { await b.ev('(__m.enb=-99,1)'); for (let i = 0; i < 90; i++) { await uyu(100); if (await b.ev('__m.enb') > DUY) { await uyu(120); break; } } return b.ev('__m.enb'); };
  const olc = async (b, ms) => { await b.ev('(__m.enb=-99,1)'); await uyu(ms); return b.ev('__m.enb'); }, db = v => v.toFixed(0) + ' dB';
  const is = [];
  /* karekodla gelen çocuk: ip alanı */
  for (const [et, w, h] of [['dik', 390, 660], ['yan', 844, 340]]) is.push(async () => {
    const b = await T.sekme('file://' + SUNUM + '/dalga.html?dene#telefon', { w, h, dokunma: true }); await uyu(900); const ayar = ad => `[...document.querySelectorAll('.ayar button')].find(e=>/${ad}/.test(e.textContent))`, ek = 'ip alanı ' + et + ': ';
    await dugme(b, `document.querySelector('.birak')`); let v = await duy(b); bak(ek + 'Salla deyince ses çıkar', v > DUY, db(v)); if (v <= DUY) { await b.kapat(); return; }
    await uyu(500); await dugme(b, ayar('Ses')); await uyu(150); await dugme(b, `document.querySelector('.birak')`); v = await olc(b, 600); bak(ek + 'Ses kapalıyken sessiz', v < -60, db(v)); await dugme(b, ayar('Ses')); await uyu(900);
    await dugme(b, ayar('Dalga')); await uyu(120); await dugme(b, `document.querySelector('.birak')`); await uyu(600); v = await duy(b); const hz = []; for (const n of [1, 5, 9]) { await b.ev(`(()=>{const T=Sunum.sonAlan;T.koy('sik',${n});T.degisti('sik')})()`); await uyu(500); hz.push(Math.round(await b.ev('__m.hz'))); }
    bak(ek + 'sürekli sallanırken ses sürer, sık sallayınca incelir', v > DUY && hz[0] < hz[1] && hz[1] < hz[2], db(v) + ', ' + hz.join(' < ') + ' Hz'); await b.ev(`(()=>{const T=Sunum.sonAlan;T.koy('ger',10);T.degisti('ger')})()`); await uyu(500); const g = Math.round(await b.ev('__m.hz')); bak(ek + 'gerginlik sesi değiştirmez', Math.abs(g - hz[2]) < 12, g + ' Hz');
    const gur = []; for (const n of [0, 5, 10]) { await b.ev(`(()=>{const T=Sunum.sonAlan;T.koy('buy',${n});T.degisti('buy')})()`); await uyu(500); gur.push(await b.ev('__m.son')); } bak(ek + 'büyük sallayınca gürleşir', gur[0] + 3 < gur[1] && gur[1] + 3 < gur[2] && gur[0] > -60, gur.map(db).join(' < '));
    await dugme(b, ayar('Dondur')); await uyu(500); v = await olc(b, 200); bak(ek + 'Dondur susturur', v < -60, db(v)); await dugme(b, ayar('Dondur')); await uyu(400); v = await duy(b); bak(ek + 'Dondur kalkınca ses döner', v > DUY, db(v));
    await b.ev('(__m.C.kes(),1)'); await uyu(200); await dugme(b, `document.querySelector('.baska')`); await uyu(300); v = await duy(b); bak(ek + 'telefon kilitlenip açılınca ilk dokunuşta ses döner', v > DUY, db(v));
    await dugme(b, `document.querySelector('.birak')`); await uyu(600); v = await olc(b, 250); bak(ek + 'Durdur susturur, tek motor, hata yok', v < -60 && await b.ev('__m.n') === 1 && !temiz(b), db(v) + ' ' + temiz(b)); await b.kapat();
  });
  /* dersi baştan sona telefonda açan: her sesli ekran */
  for (const [id, ne] of [['tel', 'teller'], ['gur', 'çekilen teller'], ['hava', 'davul'], ['ay', 'Dünya’daki davul'], ['yarasa', 'yarasa']]) is.push(async () => {
    const b = await T.sekme('file://' + SUNUM + '/dalga.html#' + id, { w: 390, h: 660, dokunma: true }); await uyu(800); await dugme(b, `document.querySelector('#devam')`); const v = await duy(b); bak(`ders telefonda, ${ne}: duyulur`, v > DUY && !temiz(b), db(v) + ' ' + temiz(b)); await b.kapat();
  });
  /* ses susması gerektiğinde susar mı */
  is.push(async () => {
    const b = await T.sekme('file://' + SUNUM + '/dalga.html#telefon', { w: 1366, h: 768 }); await uyu(900); await b.tus('PageDown'); await uyu(700); const p = async s => { const q = await orta(b, s); await b.tikla(q[0], q[1]); }, ayar = ad => `[...document.querySelectorAll('#telefon .ayar button')].find(e=>/${ad}/.test(e.textContent))`;
    await p(ayar('Dalga')); await uyu(150); await p(`document.querySelector('#telefon .birak')`); let v = await duy(b); await b.ev(`(()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'))})()`); await uyu(400); const g = await b.ev('__m.C.state'); await b.ev(`(()=>{Object.defineProperty(document,'hidden',{value:false,configurable:true});document.dispatchEvent(new Event('visibilitychange'))})()`); bak('sayfa arkaya geçince motor uyur', v > DUY && g === 'suspended', db(v) + ' ' + g);
    await p(`document.querySelector('#telefon h2.sorusu')`); await uyu(300); v = await duy(b); await b.tus('PageUp'); await uyu(1300); const s = await olc(b, 500); bak('ip gizlenince sürekli ses susar', v > DUY && s < -60 && !temiz(b), db(v) + ' ' + db(s) + ' ' + temiz(b)); await b.kapat();
  });
  is.push(async () => {
    const b = await T.sekme('file://' + SUNUM + '/dalga.html?dene#telefon', { w: 844, h: 340, dokunma: true }); await uyu(900); const nota = `(()=>{const o=AudioScheduledSourceNode.prototype,s=o.start;window.__n=0;o.start=function(){__n++;return s.apply(this,arguments)};const T=Sunum.sonAlan;T.koy('sik',0);T.degisti('sik')})()`; await b.ev(nota);
    for (let i = 0; i < 4; i++) { await dugme(b, `document.querySelector('.birak')`); await uyu(240); } await dugme(b, `[...document.querySelectorAll('.ayar button')].find(e=>/Ses/.test(e.textContent))`); await uyu(100); const n = await b.ev('__n'); await uyu(3000); const n2 = await b.ev('__n'); bak('Ses kapanınca sıradaki dalgalar sessiz gider', n > 0 && n2 === n, n + ' ' + n2); await b.kapat();
  });
  /* ipin ucu parmakla sallanır: yavaş ve az, sonra çabuk ve çok */
  is.push(async () => {
    const b = await T.sekme('file://' + SUNUM + '/dalga.html?dene#telefon', { w: 844, h: 340, dokunma: true }); await uyu(900); await dugme(b, `document.querySelector('.baska')`); await uyu(200); const p = await orta(b, `document.querySelector('.alan .tutamak')`), R = [];
    for (const [ms, gen] of [[520, 14], [210, 34]]) { await b.ev('(__m.enb=-99,1)'); await b.dokun('touchStart', p); const t0 = Date.now(); while (Date.now() - t0 < 2600) { await b.dokun('touchMove', [p[0], p[1] + gen * Math.sin(Math.PI * (Date.now() - t0) / ms)]); await uyu(16); } R.push([await b.ev('__m.enb'), Math.round(await b.ev('__m.hz'))]); await b.dokun('touchEnd'); await uyu(900); }
    bak('ip elle sallanınca ses çıkar, çabuk sallayınca incelir', R[0][0] > DUY && R[1][0] > DUY && R[1][1] > R[0][1] * 1.3 && !temiz(b), R.map(q => db(q[0]) + ' ' + q[1] + ' Hz').join(', ') + ' ' + temiz(b)); await b.kapat();
  });
  /* kısa dersler: her adımda düğmelere ve sahneye dokunulur */
  for (const [ad, adimlar] of [['ses', [1, 2, 3]], ['uzayses', [1, 2, 3, 4]], ['yarasa', [1, 2, 3, 4]]]) for (const a of adimlar) is.push(async () => {
    if (!fs.existsSync(path.join(KISA, ad + '.html'))) { bak(ad + ' dersi bulunamadı', false, KISA); return; } const b = await T.sekme('file://' + KISA + '/' + ad + '.html#' + a, { w: 390, h: 660, dokunma: true }); await uyu(900); await b.ev('(__m.enb=-99,1)');
    for (let tur = 0; tur < 3 && await b.ev('__m.enb') <= DUY; tur++) { if (tur) { await b.tus('PageDown'); await uyu(2200); }                       // sürüklemek isteyen adımlar: kumanda tuşu sahneyi yürütür, motoru yine dokunuş uyandırır
      for (const p of await b.ev(`[...document.querySelectorAll('.dugme,.tut,.sec')].filter(e=>e.checkVisibility()).map(e=>{const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}).filter(p=>p[0]>0&&p[0]<innerWidth&&p[1]>0&&p[1]<innerHeight)`)) { await dok(b, p[0], p[1]); await uyu(500); } for (const y of [.4, .5, .6, .7]) for (const x of [.3, .6]) { await dok(b, 390 * x, 660 * y); await uyu(60); } await uyu(900); }
    const v = await b.ev('__m.enb'); let v2 = null; if (v > DUY) { await b.ev('(__m.C.kes(),1)'); await uyu(100); await dok(b, 195, 200); await uyu(200); v2 = await b.ev('__m.C.state'); } bak(`${ad} dersi ${a}. adım: duyulur, kesilince uyanır`, v > DUY && v2 === 'running' && !temiz(b), db(v) + ' ' + v2 + ' ' + temiz(b)); await b.kapat();
  });
  /* aynı anda dört sekme */
  let s = 0; await Promise.all([0, 1, 2, 3].map(async () => { while (s < is.length) { const f = is[s++]; try { await f(); } catch (e) { bak('sınama durdu', false, e.message); } } }));
  await T.kapat(); console.log(S.sort().join('\n')); console.log(sorun ? sorun + ' SORUN' : 'HEPSİ TAMAM'); process.exit(sorun ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });

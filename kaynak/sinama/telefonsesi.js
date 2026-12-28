#!/usr/bin/env node
/* Telefonda ses çıkıyor mu?  node kaynak/sinama/telefonsesi.js [sunum klasörü] [kısa dersler klasörü]
   Öteki sınamalarda ses hep serbesttir, bu sorunu göremezler. Burada iPhone'un kuralları taklit edilir: ses motoru ancak dokunuşun içinde uyanır, telefon kilitlenince 'interrupted' olur,
   yan tuş sessizdeyken audioSession 'playback' değilse hiçbir şey duyulmaz. Ölçülen, küçük hoparlörün verebildiği kısımdır (500 Hz üstü). Gerçek telefonun yerini tutmaz. */
'use strict';
const path = require('path'), fs = require('fs'), KOK = path.resolve(__dirname, '../..'), { krom, uyu } = require('./tarayici.js');
const SUNUM = path.resolve(process.argv[2] || path.join(KOK, 'sunum')), KISA = path.resolve(process.argv[3] || KOK);
const adres = y => require('url').pathToFileURL(y + path.sep).href, SU = adres(SUNUM), KI = adres(KISA);
const TAKLIT = `(() => {
  const D = {}; Object.defineProperty(window, 'localStorage', { value: { getItem: k => k in D ? D[k] : null, setItem: (k, v) => { D[k] = String(v); }, removeItem: k => { delete D[k]; } } });      // sekmeler birbirinin ses seçimini görmesin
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
const defter = new (require('async_hooks').AsyncLocalStorage)();          // her işin sonuçları kendi defterine yazılır
const bak = (ne, iyi, ek) => { defter.getStore().push((iyi ? 'tamam  ' : 'SORUN  ') + ne + (ek !== undefined ? '  [' + ek + ']' : '')); };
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
    const b = await T.sekme(SU + 'dalga.html?dene#telefon', { w, h, dokunma: true }); await uyu(900); const ayar = ad => `[...document.querySelectorAll('.ayar button')].find(e=>/${ad}/.test(e.textContent))`, ek = 'ip alanı ' + et + ': ';
    await dugme(b, `document.querySelector('.birak')`); let v = await duy(b); bak(ek + 'Salla deyince ses çıkar', v > DUY, db(v)); if (v <= DUY) { await b.kapat(); return; }
    await uyu(500); await dugme(b, `document.querySelector('.hop')`); await uyu(400); await dugme(b, `document.querySelector('.birak')`); v = await olc(b, 600); bak(ek + 'hoparlör kapalıyken sessiz', v < -60, db(v)); await dugme(b, `document.querySelector('.hop')`); await uyu(900);
    await dugme(b, ayar('Dalga')); await uyu(120); await dugme(b, `document.querySelector('.birak')`); await uyu(600); v = await duy(b); const hz = []; for (const n of [1, 5, 9]) { await b.ev(`(()=>{const T=Sunum.sonAlan;T.koy('sik',${n});T.degisti('sik')})()`); await uyu(500); hz.push(Math.round(await b.ev('__m.hz'))); }
    bak(ek + 'sürekli sallanırken ses sürer, sık sallayınca incelir', v > DUY && hz[0] < hz[1] && hz[1] < hz[2], db(v) + ', ' + hz.join(' < ') + ' Hz'); await b.ev(`(()=>{const T=Sunum.sonAlan;T.koy('ger',10);T.degisti('ger')})()`); await uyu(500); const g = Math.round(await b.ev('__m.hz')); bak(ek + 'gerginlik sesi değiştirmez', Math.abs(g - hz[2]) < 12, g + ' Hz');
    const gur = []; for (const n of [0, 5, 10]) { await b.ev(`(()=>{const T=Sunum.sonAlan;T.koy('buy',${n});T.degisti('buy')})()`); await uyu(500); gur.push(await b.ev('__m.son')); } bak(ek + 'büyük sallayınca gürleşir', gur[0] + 3 < gur[1] && gur[1] + 3 < gur[2] && gur[0] > -60, gur.map(db).join(' < '));
    await dugme(b, ayar('Dondur')); await uyu(500); v = await olc(b, 200); bak(ek + 'Dondur susturur', v < -60, db(v)); await dugme(b, ayar('Dondur')); await uyu(400); v = await duy(b); bak(ek + 'Dondur kalkınca ses döner', v > DUY, db(v));
    await b.ev('(__m.C.kes(),1)'); await uyu(200); await dugme(b, `document.querySelector('.baska')`); await uyu(300); v = await duy(b); bak(ek + 'telefon kilitlenip açılınca ilk dokunuşta ses döner', v > DUY, db(v));
    await dugme(b, `document.querySelector('.birak')`); await uyu(600); v = await olc(b, 250); bak(ek + 'Durdur susturur, tek motor, hata yok', v < -60 && await b.ev('__m.n') === 1 && !temiz(b), db(v) + ' ' + temiz(b)); await b.kapat();
  });
  /* dersi baştan sona telefonda açan: her sesli ekran */
  for (const [id, ne] of [['tel', 'teller'], ['gur', 'çekilen teller'], ['hava', 'davul'], ['ay', 'Dünya’daki davul'], ['yarasa', 'yarasa']]) is.push(async () => {
    const b = await T.sekme(SU + 'dalga.html#' + id, { w: 390, h: 660, dokunma: true }); await uyu(800); await dugme(b, `document.querySelector('#devam')`); const v = await duy(b); bak(`ders telefonda, ${ne}: duyulur`, v > DUY && !temiz(b), db(v) + ' ' + temiz(b)); await b.kapat();
  });
  /* zil, saat, çekiç, gök, bardak: ekranda her çalışında bir vuruş. en: beklenen vuruş sayısı aralığı; sonra: bu süreden sonra susmuş olmalı (saniye, uzun yinelenenlerde) */
  const VURUS = `(()=>{window.__v=[];[AudioScheduledSourceNode,AudioBufferSourceNode].forEach(N=>{const o=N.prototype,s=o.start;o.start=function(){const t=performance.now();if(!__v.length||t-__v[__v.length-1]>25)__v.push(t);return s.apply(this,arguments)}})})()`;
  for (const [ad, id, once, bas, en] of [
    ['hiz', 'isinma', 1, 0, [2, 2]], ['hiz', 'yon', 0, 1, [2, 2]], ['salinim', 'ritim', 0, 0, [6, 12]], ['salinim', 'saat', 0, 1, [8, 16]], ['gorelilik', 'saat', 0, 1, [10, 16]], ['donusum', 'oyun', 0, 1, [1, 1]], ['basinc', 'civi', 0, 0, [4, 4]],
    ['devre', 'ev', 1, 0, [1, 1]], ['duragan', 'kapi', 0, 0, [1, 2]], ['duragan', 'yildirim', 0, 0, [1, 4]], ['zaman', 'bardak', 0, 1, [2, 3]]
  ]) is.push(async () => {
    const b = await T.sekme(SU + '' + ad + '.html#' + id, { w: 1366, h: 768 }); await uyu(500); if (once) { await b.ev(`(Sunum.git(Sunum.adla('${id}')-1,'son'),1)`); await uyu(200); } await b.ev(VURUS); await b.tikla(...(await orta(b, `document.querySelector('.slayt.acik h1,.slayt.acik h2:not([hidden])')`) || [683, 24])); if (once || bas) await b.tikla(...await orta(b, `document.querySelector('#devam')`)); await b.ev('(__m.enb=-99,1)');
    let v = 0; for (let i = 0; i < 550 && v < en[0]; i++) { await uyu(100); v = await b.ev('__v.length'); } await uyu(1800); v = await b.ev('__v.length'); const g = await b.ev('__m.enb'), hop = await b.ev(`!!document.querySelector('#alt .hop')`); await b.ev(`(Sunum.git(0,0),1)`); await uyu(500); const s = await b.ev('__m.son'), n = await b.ev('__v.length'); await uyu(900); const n2 = await b.ev('__v.length');
    bak(`${ad}, ${id}: çalar, duyulur, çıkınca susar`, v >= en[0] && v <= en[1] && g > DUY && s < -60 && n2 === n && hop && !temiz(b), `${v} vuruş, ${db(g)}, çıkınca ${db(s)} ` + temiz(b)); await b.kapat();
  });
  /* karekodla gelen telefon: parkta beş zil, zincirde zil */
  is.push(async () => {
    const b = await T.sekme(SU + 'hiz.html?dene#telefon', { w: 390, h: 660, dokunma: true }); await uyu(800); await b.ev(VURUS); await dugme(b, `document.querySelector('.birak')`); for (let i = 0; i < 250 && !await b.ev('(Sunum.sonAlan.sahne.yer()||{}).bitti'); i++) await uyu(100); const v = await b.ev('__v.length'), g = await b.ev('__m.enb'); await dugme(b, `document.querySelector('.hop')`); await uyu(300); await dugme(b, `document.querySelector('.birak')`); await uyu(300); if (!await b.ev('Sunum.sonAlan.gidiyor')) await dugme(b, `document.querySelector('.birak')`); const s = await olc(b, 2500); bak('hiz parkı telefonda: beş zil, hoparlör kapatır', v === 5 && g > DUY && s < -60 && !temiz(b), v + ' zil, ' + db(g) + ', kapalıyken ' + db(s) + ' ' + temiz(b)); await b.kapat();
  });
  is.push(async () => {
    const b = await T.sekme(SU + 'donusum.html?dene#telefon', { w: 844, h: 340, dokunma: true }); await uyu(900); await b.ev(VURUS); await dugme(b, `document.querySelector('.baska')`); await b.ev(`(()=>{const T=Sunum.sonAlan;T.koy('p',0,0);[2,5,0,0,11].forEach((y,i)=>T.koy('p',y,i));T.degisti('p');T.sahne.ciz();return 1})()`); await uyu(300); const hal = await b.ev('JSON.stringify([Sunum.sonAlan.D.k,Sunum.sonAlan.D.p])'); await dugme(b, `document.querySelector('.birak')`); for (let i = 0; i < 100 && await b.ev('__v.length') < 6; i++) await uyu(100); const v = await b.ev('__v.length'), g = await b.ev('__m.enb'); await uyu(700); await dugme(b, `document.querySelector('.birak')`); await uyu(900); const s = await olc(b, 700); bak('enerji zinciri telefonda: zil çalar, Durdur susturur', v > 5 && g > DUY && s < -60 && !temiz(b), hal + ' ' + v + ' vuruş, ' + db(g) + ', durunca ' + db(s) + ' ' + temiz(b)); await b.kapat();
  });
  /* motor uyurken (telefon çaldı, kilitlendi) istenen vuruşlar birikip sonradan hep birden patlamaz */
  is.push(async () => {
    const b = await T.sekme(SU + 'salinim.html#ritim', { w: 390, h: 660, dokunma: true }); await uyu(800); await b.ev(VURUS); await dok(b, 195, 120); let v = await duy(b); await uyu(1100);          // dokunuşun ardındaki bir saniye ayrıcalıklıdır, o geçsin
    await b.ev('(__m.C.kes(),__v.length=0,1)'); await uyu(4000); const n = await b.ev('__v.length'); await b.ev('(__m.enb=-99,1)'); await dok(b, 195, 120); await uyu(1500); const g = await b.ev('__m.enb');
    await b.ev(`(document.querySelector('#qrd').click(),1)`); await uyu(700); await b.ev('(__v.length=0,1)'); await uyu(2500); const q = await b.ev('__v.length'); bak('uyuyan motorda ses birikmez, uyanınca sürer, karekod açıkken susar', v > DUY && n === 0 && g > DUY && g < v + 6 && q === 0, `${db(v)}, uykuda ${n}, sonra ${db(g)}, karekodda ${q}`); await b.kapat();
  });
  is.push(async () => {
    const b = await T.sekme(KI + 'saat.html#1', { w: 390, h: 660, dokunma: true }); await uyu(900); await b.ev(VURUS); await dugme(b, `document.querySelector('.sec')`); await uyu(700); for (let i = 0; i < 40 && !await b.ev(`[...document.querySelectorAll('.dugme')].some(e=>e.checkVisibility()&&/Kalkış/.test(e.textContent))`); i++) await uyu(100);
    await dugme(b, `[...document.querySelectorAll('.dugme')].find(e=>e.checkVisibility()&&/Kalkış/.test(e.textContent))`); const v = await duy(b); await uyu(1200); await b.ev('(__m.C.kes(),__v.length=0,1)'); await uyu(2500); const n = await b.ev('__v.length'); bak('kısa ders, uyuyan motorda tık birikmez', v > DUY && n === 0, `${db(v)}, uykuda ${n}`); await b.kapat();
  });
  /* ses susması gerektiğinde susar mı */
  is.push(async () => {
    const b = await T.sekme(SU + 'dalga.html#telefon', { w: 1366, h: 768 }); await uyu(900); await b.tus('PageDown'); await uyu(700); const p = async s => { const q = await orta(b, s); await b.tikla(q[0], q[1]); }, ayar = ad => `[...document.querySelectorAll('#telefon .ayar button')].find(e=>/${ad}/.test(e.textContent))`;
    await p(ayar('Dalga')); await uyu(150); await p(`document.querySelector('#telefon .birak')`); let v = await duy(b); await b.ev(`(()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'))})()`); await uyu(400); const g = await b.ev('__m.C.state'); await b.ev(`(()=>{Object.defineProperty(document,'hidden',{value:false,configurable:true});document.dispatchEvent(new Event('visibilitychange'))})()`); bak('sayfa arkaya geçince motor uyur', v > DUY && g === 'suspended', db(v) + ' ' + g);
    await p(`document.querySelector('#telefon h2.sorusu')`); await uyu(300); v = await duy(b); await b.tus('PageUp'); await uyu(1300); const s = await olc(b, 500); bak('ip gizlenince sürekli ses susar', v > DUY && s < -60 && !temiz(b), db(v) + ' ' + db(s) + ' ' + temiz(b)); await b.kapat();
  });
  is.push(async () => {
    const b = await T.sekme(SU + 'dalga.html?dene#telefon', { w: 844, h: 340, dokunma: true }); await uyu(900); const nota = `(()=>{const o=AudioScheduledSourceNode.prototype,s=o.start;window.__n=0;o.start=function(){__n++;return s.apply(this,arguments)};const T=Sunum.sonAlan;T.koy('sik',0);T.degisti('sik')})()`; await b.ev(nota);
    for (let i = 0; i < 4; i++) { await dugme(b, `document.querySelector('.birak')`); await uyu(240); } await dugme(b, `document.querySelector('.hop')`); await uyu(350); const n = await b.ev('__n'), v = await olc(b, 2600); bak('hoparlör kapanınca sıradaki dalgalar sessiz gider', n > 0 && v < -60, n + ' ' + db(v)); await b.kapat();
  });
  /* ipin ucu parmakla sallanır: yavaş ve az, sonra çabuk ve çok */
  is.push(async () => {
    const b = await T.sekme(SU + 'dalga.html?dene#telefon', { w: 844, h: 340, dokunma: true }); await uyu(900); await dugme(b, `document.querySelector('.baska')`); await b.bekle("__m.C&&__m.C.state==='running'", 9000); await uyu(200); const p = await orta(b, `document.querySelector('.alan .tutamak')`), R = [];
    for (const [ms, gen] of [[520, 14], [210, 34]]) { await b.ev('(__m.enb=-99,1)'); await b.dokun('touchStart', p); const t0 = Date.now(); while (Date.now() - t0 < 2600) { await b.dokun('touchMove', [p[0], p[1] + gen * Math.sin(Math.PI * (Date.now() - t0) / ms)]); await uyu(16); } R.push([await b.ev('__m.enb'), Math.round(await b.ev('__m.hz'))]); await b.dokun('touchEnd'); await uyu(900); }
    bak('ip elle sallanınca ses çıkar, çabuk sallayınca incelir', R[0][0] > DUY && R[1][0] > DUY && R[1][1] > R[0][1] * 1.3 && !temiz(b), R.map(q => db(q[0]) + ' ' + q[1] + ' Hz').join(', ') + ' ' + temiz(b)); await b.kapat();
  });
  /* kısa dersler: her adımda düğmelere ve sahneye dokunulur */
  for (const [ad, adimlar] of [['ses', [1, 2, 3]], ['uzayses', [1, 2, 3, 4]], ['yarasa', [1, 2, 3, 4]], ['bisiklet', [1, 2, 3]], ['saat', [1, 2, 3]], ['kar', [3]], ['buyutec', [3]]]) for (const a of adimlar) is.push(async () => {
    if (!fs.existsSync(path.join(KISA, ad + '.html'))) { bak(ad + ' dersi bulunamadı', false, KISA); return; } const b = await T.sekme(KI + '' + ad + '.html#' + a, { w: 390, h: 660, dokunma: true }); await uyu(900); await b.ev('(__m.enb=-99,1)');
    for (let tur = 0; tur < 3 && await b.ev('__m.enb') <= DUY; tur++) { if (tur) { await b.tus('PageDown'); await uyu(2200); }                       // sürüklemek isteyen adımlar: kumanda tuşu sahneyi yürütür, motoru yine dokunuş uyandırır
      for (const p of await b.ev(`[...document.querySelectorAll('.dugme,.tut,.sec')].filter(e=>e.checkVisibility()).map(e=>{const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}).filter(p=>p[0]>0&&p[0]<innerWidth&&p[1]>0&&p[1]<innerHeight)`)) { await dok(b, p[0], p[1]); await uyu(500); } for (const y of [.4, .5, .6, .7]) for (const x of [.3, .6]) { await dok(b, 390 * x, 660 * y); await uyu(60); } await uyu(900); }
    const v = await b.ev('__m.enb'); let v2 = null; if (v > DUY) { await b.ev('(__m.C.kes(),1)'); await uyu(100); await dok(b, 195, 200); await uyu(200); v2 = await b.ev('__m.C.state'); } bak(`${ad} dersi ${a}. adım: duyulur, kesilince uyanır`, v > DUY && v2 === 'running' && !temiz(b), db(v) + ' ' + v2 + ' ' + temiz(b)); await b.kapat();
  });
  /* aynı anda dört sekme */
  /* hızlı bitsin diye bölünebilir: üçüncü değer 1/2 ise işlerin ilk yarısı, 2/2 ise öbür yarısı; başka bir yazı ise yalnız içinde o yazı geçen işler */
  const ek = process.argv[4] || '1/1', pay = /^(\d+)\/(\d+)$/.exec(ek); for (let i = is.length - 1; i >= 0; i--) if (pay ? i % pay[2] !== pay[1] - 1 : !String(is[i]).includes(ek)) is.splice(i, 1);
  const kos = f => { const L = []; return defter.run(L, async () => { try { await f(); } catch (e) { bak('sınama durdu', false, e.stack.split('\n').slice(0, 3).join(' ') + ' ' + String(f).slice(0, 160)); } return L; }); }, bozuk = L => L.some(x => x.startsWith('SORUN'));
  let s = 0; const C = []; await Promise.all([0, 1, 2, 3].map(async () => { while (s < is.length) { const i = s++; C[i] = await kos(is[i]); } }));
  /* bilgisayar doluyken ses ölçümü kaçabilir: takılan iş sonda tek başına bir kez daha denenir, sonuç odur */
  for (let i = 0; i < is.length; i++) if (bozuk(C[i])) { console.log('yeniden denendi: ' + C[i].filter(x => x.startsWith('SORUN')).join(' / ')); C[i] = await kos(is[i]); }
  const S = C.flat(), sorun = S.filter(x => x.startsWith('SORUN')).length;
  await T.kapat(); console.log(S.sort().join('\n')); console.log(sorun ? sorun + ' SORUN' : 'HEPSİ TAMAM'); process.exit(sorun ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });

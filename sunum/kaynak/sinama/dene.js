#!/usr/bin/env node
/* Bir dersi baştan sona sınar.  node sinama/dene.js <ad>            bütün denetimler (boş bilgisayarda bir dakika, yüklüyse iki ile beş)
                                 node sinama/dene.js <ad> hizli      dört ek ekran boyu atlanır
                                 node sinama/dene.js <ad> resim      öğretmen sayfasının resimlerini çeker (ders/resim/<ad>/), ardından derle.py çalıştır
                                 node sinama/dene.js <ad> resim yon  yalnız o ekranın resmi
                                 node sinama/dene.js <ad> motor      Firefox ve WebKit'te gezer
   Resimler: sinama/cikti/<ad>/tahta.jpg, telefon.jpg, alan.jpg ve tek tek. Derse özel denetim: sinama/ders-<ad>.js (module.exports = async a => {...}) */
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), K = path.resolve(__dirname, '..'), TK = path.resolve(K, '../../kaynak/sinama/tarayici.js'), TY = require(TK), { krom, uyu } = TY;
const [ad = '', is0 = 'hepsi', ekran] = process.argv.slice(2), is = is0.replace(/^--/, ''), dosya = path.resolve(K, '..', ad + '.html'), U = require('url').pathToFileURL(dosya).href, C = path.join(__dirname, 'cikti', ad);
if (!['hepsi', 'hizli', 'resim', 'motor'].includes(is)) { console.error('Bilinmeyen seçenek: ' + is0 + '. Seçenekler: hizli, resim, motor'); process.exit(2); } if (!/^[a-z]+$/.test(ad) || !fs.existsSync(dosya)) { console.error('Ders yok: ' + (ad || '(ad yazılmadı)')); process.exit(2); } fs.mkdirSync(C, { recursive: true });
const S = []; let sorun = 0; const bak = (ne, iyi, ek) => { if (!iyi) sorun++; S.push((iyi ? 'tamam  ' : 'SORUN  ') + ne + (ek !== undefined && ek !== '' ? '  [' + ek + ']' : '')); };
const temiz = b => b.kayit.filter(x => !/favicon/.test(x)).join(' | '), yaz = (n, r) => fs.writeFileSync(path.join(C, n + '.jpg'), Buffer.from(r, 'base64'));

/* sayfada çalışan denetim: taşan, küçük, üst üste binen yazı; küçük düğme */
const KONTROL = (dok, dene, kucuk) => `(()=>{const s=Sunum.$('.slayt.acik'),o=[],W=innerWidth,H=innerHeight,alt=document.querySelector('#alt'),at=alt.offsetHeight?alt.getBoundingClientRect().top:H,L=[];
if(!/^kap/.test(s.id)&&s.scrollHeight>s.clientHeight+2)o.push('slayt kayıyor '+(s.scrollHeight-s.clientHeight));
const gorunur=e=>e.checkVisibility({opacityProperty:true,visibilityProperty:true})&&!e.closest('[opacity="0"]');
s.querySelectorAll('p,li,button,h1,h2,a,text').forEach(e=>{if(!e.textContent.trim()||!gorunur(e))return;const r=e.getBoundingClientRect();if(!r.width)return;const ad=e.textContent.trim().slice(0,32);
if(r.right>W+2||r.left<-2||r.top<-2||r.bottom>(${dok ? 'H+400' : 'at'})+2)o.push('taşıyor: '+ad+' '+[r.left,r.top,r.right,r.bottom].map(Math.round));
const m=e.ownerSVGElement?e.getScreenCTM():null,z=parseFloat(getComputedStyle(e).fontSize)*(m?Math.hypot(m.a,m.b):1);if(z<${kucuk ? 7.5 : dok || dene ? 12.9 : 'Math.min(W*.01,H*.0186)*1.9'})o.push('küçük yazı '+z.toFixed(1)+': '+ad);
if(${dok || dene}&&e.tagName==='BUTTON'&&!e.classList.contains('ek')&&Math.min(r.width,r.height)<40)o.push('küçük düğme '+Math.round(r.width)+'x'+Math.round(r.height)+': '+ad);
if(e.querySelector('p,li,button,h1,h2,a'))return;const g=document.createRange();g.selectNodeContents(e);const q=e.tagName==='text'||e.tagName==='BUTTON'?[r]:[...g.getClientRects()];q.forEach(k=>{if(k.width>1)L.push([e,k,ad])});});
for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];if(a[0]===b[0])continue;const x=Math.min(a[1].right,b[1].right)-Math.max(a[1].left,b[1].left),y=Math.min(a[1].bottom,b[1].bottom)-Math.max(a[1].top,b[1].top);if(x>3&&y>${dok ? 5 : 6})o.push('üst üste: '+a[2]+' / '+b[2]);}
return [...new Set(o)]})()`;

async function gez(T, etiket, w, h, dok, ms, cek) {
  const b0 = await T.sekme(U, { w, h, dokunma: dok, dpr: 1 }); await uyu(700); const L = await b0.ev(`Sunum.$$('.slayt').map(s=>[s.id,+((Sunum.dar()&&s.getAttribute('data-adim-dar'))||s.getAttribute('data-adim'))||0])`); await b0.kapat(); const hata = [], R = [];
  await Promise.all([0, 1, 2, 3].map(async n => { for (let i = n; i < L.length; i += 4) {
    const [id, son] = L[i], b = await T.sekme(U + '#' + id, { w, h, dokunma: dok, dpr: 1 }); await uyu(750);
    for (let k = 0; k <= son; k++) { if (k) { await b.ev('(Sunum.bekler&&Sunum.goster(),Sunum.ileri(),1)'); await uyu(ms); if (await b.ev('Sunum.k') !== k) hata.push(`${id}: ${k}. parça açılmadı`); }
      if (cek) R.push([i * 100 + k, `${i + 1} ${id} ${k}`, await b.resim(1)]); (await b.ev(KONTROL(dok, false, w < 370))).forEach(x => hata.push(`${id} ${k}: ${x}`)); }
    const e = temiz(b); if (e) hata.push(id + ': ' + e); await b.kapat(); } }));
  bak(`${etiket} ${w}x${h}: ${L.length} ekran, taşma, küçük ya da üst üste yazı, hata`, !hata.length, hata.length ? '\n    ' + hata.join('\n    ') : 'temiz');
  if (cek) { R.sort((a, b) => a[0] - b[0]); R.forEach(r => yaz(etiket + '-' + r[1].replace(/ /g, '-'), r[2])); await tablo(T, etiket, R.map(r => [r[1], r[2]]), dok ? 9 : 4, w, h); }
}
async function tablo(T, ad2, R, sut, w, h) {                                    // resimleri tek sayfada toplar
  const en = Math.floor(1920 / sut), boy = Math.round(en * h / w), ic = `<style>body{margin:0;background:#777;display:grid;grid-template-columns:repeat(${sut},${en}px)}div{position:relative;height:${boy + 4}px}img{width:${en - 4}px;height:${boy}px;object-fit:contain;object-position:0 0;display:block}b{position:absolute;right:6px;top:2px;font:700 12px sans-serif;color:#c00;background:#fff}</style>` + R.map(r => `<div><img src="data:image/jpeg;base64,${r[1]}"><b>${r[0]}</b></div>`).join('');
  const H = Math.ceil(R.length / sut) * (boy + 4), b = await T.sekme('about:blank', { w: 1920, h: H }); await b.ev(`(document.body.innerHTML=${JSON.stringify(ic)},1)`); await uyu(500); yaz(ad2, await b.resim(1)); await b.kapat();
}
async function kumanda(T) {
  const b = await T.sekme(U, { w: 1366, h: 768 }); await uyu(900); const hal = () => b.ev(`Sunum.$('.slayt.acik').id+' '+Sunum.k`); let n = 0, once = await hal(), ilk = once; const son = await b.ev(`Sunum.$$('.slayt').reduce((t,s)=>t+1+(+s.getAttribute('data-adim')||0),0)`);
  for (let i = 0; i < son * 2 + 5; i++) { await b.tus('PageDown'); await uyu(60); const y = await hal(); if (y !== once) n++; once = y; if (await b.ev(`document.querySelector('#devam').disabled`)) break; } bak('sunum kumandası sona varır', n === son - 1 && /^kapanis/.test(once), `${n + 1} durak, beklenen ${son}`);
  for (let i = 0; i < son + 5 && (await hal()) !== ilk; i++) { await b.tus('PageUp'); await uyu(40); } bak('kumanda geri aynı yoldan başa döner', (await hal()) === ilk); const s = await b.ev(`[+Sunum.$('#telefon').getAttribute('data-adim'),Sunum.sonAlan?1:0]`); bak('gezerken hata yok', !temiz(b), temiz(b)); await b.kapat(); return s;
}
async function alan(T) {                                                        // karekodla gelen çocuk
  const R = []; let kod = null;
  for (const [et, w, h] of [['dik', 390, 660], ['yan', 844, 340], ['tablet', 1024, 700], ['kucuk', 740, 320]]) {
    const b = await T.sekme(U + '?dene#telefon', { w, h, dokunma: true, dpr: 1 }); await uyu(900); const h1 = await b.ev(KONTROL(true, true)); await uyu(2600); const r1 = await b.resim(1);
    const v = await b.ev(`({alt:!!document.querySelector('#alt').offsetHeight,yazi:Sunum.sonAlan.yazi(),basla:!!document.querySelector('.birak'),gid:Sunum.sonAlan.gidiyor})`); if (!kod) kod = v.yazi; let h2 = [], r2 = null;
    if (v.basla && et !== 'tablet') { await b.ev(`(document.querySelector('.birak').click(),document.querySelector('.birak').click(),1)`); await uyu(500); if (et === 'dik') bak('çift dokunuş denemeyi iptal etmez', await b.ev(`document.querySelector('.alan').classList.contains('gidiyor')`)); await uyu(1000); r2 = await b.resim(1); h2 = await b.ev(KONTROL(true, true)); }
    const hh = [...new Set([...h1, ...h2])]; bak(`deneme alanı ${et} ${w}: yalnız alan, yazılar yerinde`, !v.alt && !hh.length && !temiz(b), hh.concat(temiz(b) || []).join('; ')); R.push([et, r1]); if (r2) R.push([et + ' giderken', r2]); yaz('alan-' + et, r1);
    if (et === 'dik') { await b.boyut(844, 340, 1, true); await uyu(400); bak('telefon dönünce kurulan durur', (await b.ev('Sunum.sonAlan.yazi()')) === v.yazi); await b.tus('PageDown'); await uyu(80); bak('çocuk derse kaçamaz', (await b.ev(`Sunum.$('.slayt.acik').id`)) === 'telefon'); }
    await b.kapat();
  }
  const b = await T.sekme(U + '#telefon', { w: 1366, h: 768 }); await uyu(700); const soru = await b.ev(`(()=>{const n=+Sunum.$('#telefon').getAttribute('data-adim');Sunum.git(Sunum.adla('telefon'),1);let t=new Set(),d=document.querySelector('#telefon .baska');for(let i=0;i<20;i++){t.add(document.querySelector('#telefon .sorusu').textContent);if(d)d.click()}return [n,t.size]})()`); bak('soru sayısı data-adim ile aynı', soru[0] === soru[1], soru.join(' / '));
  /* bağlantı: ayarları rastgele değiştir, yaz, aç, karşılaştır */
  const y = await b.ev(`(()=>{const D=document.querySelectorAll('#telefon .ayar button');D.forEach((d,i)=>{if(i%2===0)d.click()});return Sunum.sonAlan.yazi()})()`); await b.git(U + '?dene=' + y + '#telefon'); await uyu(800); bak('bağlantı kurulanı aynen açar', (await b.ev('Sunum.sonAlan.yazi()')) === y, y); await b.git(U + '?dene=99999x#telefon'); await uyu(700); bak('bozuk bağlantı hazır kurulumu açar', (await b.ev('Sunum.sonAlan.yazi()')) === kod && !temiz(b), temiz(b)); await b.kapat();
  await tablo(T, 'alan', R, 4, 844, 640);
}
async function azHareket(T) { const b = await T.sekme(U + '#telefon', { w: 1366, h: 768, azHareket: true }); await uyu(700); for (let i = 0; i < 40; i++) await b.ev('(Sunum.ileri(),1)'); await b.ev(`Sunum.git(0,0)`); await uyu(300); bak('hareketi azaltılmış bilgisayarda hata yok', !temiz(b), temiz(b)); await b.kapat(); }
function metin() {
  const oku = f => fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '', h = oku(path.join(K, 'ders', ad + '.html')), j = oku(path.join(K, 'ders', ad + '.js')), n = oku(path.join(K, 'ders', ad + '-not.txt')), hep = h + j + n, kotu = [];
  if (/\u2014|\u2013/.test(hep)) kotu.push('uzun çizgi'); if (/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/u.test(hep)) kotu.push('emoji'); if (/[a-zçğıöşü]'[a-zçğıöşü]/i.test(h + n)) kotu.push('düz kesme işareti (’ olmalı): ' + (h + n).match(/\S*[a-zçğıöşü]'[a-zçğıöşü]\S*/i)[0]);
  const c = (h + j).match(/(tebrikler|aferin|bravo|doğru cevap|yanlış cevap|puan |deftere|defterine|kazanım|sınav|buldun!)/i); if (c) kotu.push('okul ya da ödül sözü: ' + c[0]); const g = h.replace(/<!--[^]*?-->/g, '').replace(/<[^>]*>/g, ' ').match(/(müfredat|yönetmelik)/i); if (g) kotu.push(g[0]);
  if (/fetch\(|import |<script src|XMLHttp|localStorage/.test(j + h)) kotu.push('dışarı bağımlılık'); (hep.match(/https?:\/\/[^\s'"<)]+/g) || []).forEach(u => { if (!/phet\.colorado\.edu|www\.w3\.org/.test(u)) kotu.push('bağlantı: ' + u); });
  bak('metin kuralları', !kotu.length, kotu.join('; ')); const sat = n.split('\n---\n'); const id = [...h.matchAll(/<section[^>]*id="([a-z]+)"/g)].map(m => m[1]), nid = (sat[1] || '').split('\n').filter(x => x.trim()).map(l => l.split('|')[0].trim()); bak('öğretmen notu her ekranı anlatır', sat.length === 3 && id.join() === nid.join(), nid.length + ' / ' + id.length); return id;
}
async function resimler(T) {
  const h = fs.readFileSync(path.join(K, 'ders', ad + '.html'), 'utf8'), L = [...h.matchAll(/<section[^>]*>/g)].map(m => { const s = m[0], q = /data-resim="([^"]*)"/.exec(s), js = /data-resimjs="([^"]*)"/.exec(s), [k, ms] = (q ? q[1] : '0 900').split(' ').map(Number); return [/id="([a-z]+)"/.exec(s)[1], k, ms || 900, js && js[1]]; }).filter(l => !ekran || l[0] === ekran), Y = path.join(K, 'ders/resim', ad); fs.mkdirSync(Y, { recursive: true }); if (!L.length) { console.error('Bu derste böyle ekran yok: ' + ekran); process.exitCode = 1; return; }
  await Promise.all([0, 1, 2, 3].map(async n => { for (let i = n; i < L.length; i += 4) { const [id, k, ms, js] = L[i], b = await T.sekme(U + '#' + id, { w: 1366, h: 768 }); await uyu(800); for (let j = 1; j <= k; j++) { await b.ev('(Sunum.bekler&&Sunum.goster(),Sunum.ileri(),1)'); await uyu(j < k ? 1200 : 50); } if (js) await b.ev('(()=>{' + js + ';return 1})()'); await uyu(ms); fs.writeFileSync(path.join(Y, id + '.jpg'), Buffer.from(await b.resim(420 / 1366), 'base64')); await b.kapat(); } })); console.log(L.length + ' resim çekildi: ' + Y + '  (şimdi: python3 -B derle.py ' + ad + ')');
}
async function motorlar() {                                                     // Firefox geniş ekranda, WebKit (iPhone'un motoru) dik telefonda
  for (const [mt, ac] of [['firefox', TY.firefox], ['webkit', TY.webkit]]) { if (!ac) { console.log(mt + ' açılamıyor'); continue; } let T; try { T = await ac(); } catch (e) { bak(mt + ' açılmadı', false, e.message); continue; } if (!T) { console.log(mt + ' bu bilgisayarda yok, atlandı'); continue; }
    try { const b = await T.sekme(U, mt === 'firefox' ? { w: 1366, h: 768 } : { w: 390, h: 660 }); await uyu(1200); let n = 0, hata = []; for (;;) { n++; await uyu(160); (await b.ev(`JSON.stringify(${KONTROL(mt !== 'firefox', false).replace(/checkVisibility\(\{[^}]*\}\)/, "getClientRects().length&&getComputedStyle(e).visibility!=='hidden'&&!(function(q){for(;q&&q.nodeType===1;q=q.parentNode)if(getComputedStyle(q).display==='none')return true;return false})(e)")})`).then(x => JSON.parse(x))).filter(x => !/üst üste/.test(x)).forEach(x => hata.push(x)); if (n > 80 || await b.ev(`document.querySelector('#devam').disabled`)) break; await b.ev(`(Sunum.bekler&&Sunum.goster(),Sunum.ileri(),1)`); }
      hata = [...new Set(hata)]; bak(`${T.ad || mt}: ${n} durak`, !hata.length && !temiz(b), hata.concat(temiz(b) || []).join('; ')); await b.git(U + '?dene#telefon'); await uyu(1000); await b.ev(`(document.querySelector('.birak')&&document.querySelector('.birak').click(),1)`); await uyu(1500); bak(mt + ': deneme alanı çalışır', !temiz(b) && await b.ev('!!Sunum.sonAlan'), temiz(b)); fs.writeFileSync(path.join(C, mt + '.jpg'), Buffer.from(await b.resim(1), 'base64')); } catch (e) { bak(mt + ' yarım kaldı', false, e.message); } await T.kapat(); }
}
/* aynı anda en çok 3 sınama çalışır, ötekiler sırasını bekler: yoksa hareketler gecikir, sınama yanılır */
/* sahibi ölmüş sınama tarayıcılarını kapatır (yalnız bizim fen-sinama profiliyle açılmış, görünmez ve sahipsiz olanları): açık kalırlarsa bilgisayarı boşuna yorarlar */
function supur() {
  if (process.platform !== 'linux') return; try {
    const P = require('child_process').execFileSync('ps', ['-eo', 'pid=,ppid=,etimes=,args='], { encoding: 'utf8', maxBuffer: 5e7 }).split('\n').map(l => /^\s*(\d+)\s+(\d+)\s+(\d+)\s+(.*)$/.exec(l)).filter(Boolean), ad = new Map(P.map(m => [m[1], m[4]]));
    P.filter(m => /fen-sinama-/.test(m[4]) && /--headless/.test(m[4]) && !/--type=|-contentproc/.test(m[4]) && +m[3] > 20 && (m[2] === '1' || /systemd --user/.test(ad.get(m[2]) || ''))).forEach(m => { try { process.kill(+m[1]); } catch (e) {} });
  } catch (e) {}
}
async function sira() {
  supur();
  for (let i = 0; i < 1200; i++) { for (let n = 0; n < 3; n++) { const y = path.join(os.tmpdir(), 'sunum-sira-' + n); try { fs.writeFileSync(y, String(process.pid), { flag: 'wx' }); process.on('exit', () => { try { fs.unlinkSync(y); } catch (e) {} }); return; } catch (e) { try { process.kill(+fs.readFileSync(y, 'utf8') || 0, 0); } catch (x) { if (x.code === 'ESRCH') try { fs.unlinkSync(y); } catch (z) {} } } } if (!i) console.log('Başka sınamalar sürüyor, sıra bekleniyor.'); await uyu(500); }
}
(async () => {
  await sira(); const t0 = Date.now();
  if (is === 'motor') await motorlar(); else {
    const T = await krom();
    if (is === 'resim') { await resimler(T); await T.kapat(); process.exit(); }
    metin(); const iste = [() => gez(T, 'tahta', 1366, 768, false, 1300, true), () => gez(T, 'telefon', 390, 700, true, 700, true)]; const ozel = path.join(__dirname, 'ders-' + ad + '.js');
    const ek = [async () => { await kumanda(T); await azHareket(T); }, () => alan(T)]; if (fs.existsSync(ozel)) ek.push(() => require(ozel)({ T, U, bak, uyu, yaz, temiz, KONTROL }));
    if (is !== 'hizli') ek.push(async () => { await gez(T, 'basik', 1280, 585, false, 250); await gez(T, 'tablet', 1024, 768, true, 250); }, async () => { await gez(T, 'yantelefon', 844, 390, true, 250); await gez(T, 'kucuk', 360, 560, true, 250); });
    const dene = f => f().catch(e => bak('yarım kaldı: ' + e.message, false)); await Promise.all(iste.map(dene)); await Promise.all(ek.map(dene)); await T.kapat();
  }
  console.log(S.join('\n')); console.log(`\n${sorun ? sorun + ' SORUN' : 'HEPSİ TAMAM'}  ${Math.round((Date.now() - t0) / 1000)} sn  resimler: ${C}`); process.exit(sorun ? 1 : 0);
})();

#!/usr/bin/env node
/* Yayındaki siteyi dener.  node sunum/kaynak/sinama/canli.js             katalogdaki bütün sunum dersleri
                            node sunum/kaynak/sinama/canli.js hiz dalga   yalnız bunlar
   Bakar: Yayındaki dosyalar bu klasördekiyle aynı mı; katalog, ders, telefon adresi ve öğretmen sayfası hatasız açılıyor mu; tahtadaki karekod doğru adresi mi taşıyor.
   Yeni gönderdiysen birkaç dakika bekle. Resimler: sinama/cikti/canli/ */
'use strict';
const fs = require('fs'), path = require('path'), K = path.resolve(__dirname, '..'), KOK = path.resolve(K, '../..'), { krom, uyu } = require(path.join(KOK, 'kaynak/sinama/tarayici.js'));
const U = fs.readFileSync(path.join(KOK, 'kaynak/site.txt'), 'utf8').trim(), C = path.join(__dirname, 'cikti/canli'); fs.mkdirSync(C, { recursive: true });
const sirali = fs.readFileSync(path.join(K, 'sira.txt'), 'utf8').split(/\r?\n/).filter(l => l.trim() && !/^[#?]/.test(l)).map(l => l.split(':')[0].trim()), adlar = process.argv.length > 2 ? process.argv.slice(2) : sirali;
(async () => {
  let kotu = 0; const K1 = (iyi, ne, ek) => { if (!iyi) { kotu++; console.log('SORUN ', ne, ek || ''); } }; if (!U) { console.error('kaynak/site.txt boş: Site adresi yazılı değil.'); process.exit(2); }
  const ayni = async y => { try { const r = await fetch(U + y, { cache: 'no-store' }), a = Buffer.from(await r.arrayBuffer()); return r.ok && a.equals(fs.readFileSync(path.join(KOK, y))); } catch (e) { return false; } };
  for (const y of ['index.html', 'sunum/index.html', ...adlar.flatMap(a => [`sunum/${a}.html`, `sunum/${a}-ogretmen.html`])]) K1(await ayni(y), 'yayındaki dosya buradakiyle aynı değil:', y);
  const T = await krom(); try {
    const g = await T.sekme(U + 'sunum/index.html', { w: 1366, h: 768 }); await uyu(1800); const L = await g.ev(`[...document.querySelectorAll('.ders')].map(a=>a.getAttribute('href').replace('.html',''))`); K1(adlar.every(a => L.includes(a)), 'katalogda olmayan ders:', adlar.filter(a => !L.includes(a)).join(' ')); await g.kapat();
    const sira = adlar.slice(); await Promise.all([0, 1, 2, 3].map(async () => { for (let ad; (ad = sira.shift());) {
      const b = await T.sekme(U + 'sunum/' + ad + '.html#telefon', { w: 1366, h: 768 }); await uyu(1500); K1(!b.kayit.length, ad + ' hata verdi:', b.kayit.join('; ')); K1(await b.ev(`document.body.dataset.slayt==='telefon'`), ad + ': telefon ekranı açılmadı');
      const d = a => `(document.querySelector('#telefon .qr svg path:last-of-type')||{getAttribute(){}}).getAttribute('d')`, kare = await b.ev(d()), dogru = await b.ev(`(()=>{const x=document.createElement('div');x.innerHTML=QR.svg(${JSON.stringify(U + 'sunum/' + ad + '.html?dene#telefon')});return x.querySelector('path:last-of-type').getAttribute('d')})()`); K1(kare && kare === dogru, ad + ': karekod başka adres taşıyor');
      fs.writeFileSync(path.join(C, ad + '.jpg'), Buffer.from(await b.resim(1), 'base64')); await b.kapat();
      const t = await T.sekme(U + 'sunum/' + ad + '-dene.html', { w: 390, h: 700, dokunma: true }); await uyu(2400); K1(await t.ev(`document.body.classList.contains('dene')&&!!document.querySelector('#telefon .cizim')&&document.querySelector('#telefon .cizim').clientHeight>150`), ad + ': telefonda deneme alanı açılmadı'); K1(!t.kayit.length, ad + ' telefonda hata verdi:', t.kayit.join('; ')); await t.kapat();
      const o = await T.sekme(U + 'sunum/' + ad + '-ogretmen.html', { w: 1200, h: 800 }); await uyu(1000); K1(await o.ev(`document.images.length>=9&&[...document.images].every(i=>i.naturalWidth)`), ad + ': öğretmen sayfasının resimleri eksik'); await o.kapat(); console.log('bakıldı', ad); } }));
  } finally { await T.kapat(); } console.log(kotu ? kotu + ' SORUN' : 'CANLI SİTE TAMAM, ' + adlar.length + ' ders'); process.exit(kotu ? 1 : 0);
})();

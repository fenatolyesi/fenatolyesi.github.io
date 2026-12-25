'use strict';
/* Bir dersi tarayıcıda kendi kendine oynatan denetimler.
   Hepsi aynı ortamı alır: O = { M: motor, adres(ders, hız), ekle(tür, yer, ne), oku(kaynak dosyası) }.
   Dersin iç yapısından yalnız şunları kullanır: S.git(i), S.ileri(), S.i, S._bitti, S._res, S.tut ve sayfa.html'deki kimlikler. */
const { uyu } = require('./tarayici.js');

const EKRAN = {                                                    // yazi: tuvaldeki en küçük yazının sınırı (piksel)
  bilgisayar: { w: 1366, h: 650, yazi: 15 },
  telefon: { w: 375, h: 740, dokunma: true, yazi: 12.5 },
  yan: { w: 740, h: 360, dokunma: true, yazi: 12.5 },
  tablet: { w: 1024, h: 768, dokunma: true, yazi: 15 },
  iphone: { w: 390, h: 664, yazi: 12.5 }                           // Safari'nin adres çubuğu açıkken kalan yer
};

/* ================= sayfanın içinde, dersten önce çalışan yardımcılar: window.__T ================= */
function SAYFA() {
  const T = window.__T = { yaziSinir: 0, yazilar: {}, sahne: [], olcKare: false, kareler: [], gordu: {} };
  const $ = id => document.getElementById(id), hepsi = s => [...document.querySelectorAll(s)];
  const gor = e => !!e && !e.hidden && e.offsetWidth > 0;
  const kutu = e => { const q = e.getBoundingClientRect(); return [q.left, q.top, q.right, q.bottom]; };
  const orta = e => { const k = kutu(e); return [(k[0] + k[2]) / 2, (k[1] + k[3]) / 2]; };
  const kes = (a, b) => a[0] < b[2] - 2 && b[0] < a[2] - 2 && a[1] < b[3] - 2 && b[1] < a[3] - 2;
  const icinde = (p, k) => p[0] > k[0] && p[0] < k[2] && p[1] > k[1] && p[1] < k[3];

  // tuvale yazılan her yazının o adımda ulaştığı en büyük boy (sıfırdan büyüyerek gelen yazı küçük sayılmasın) ve son karedeki yeri, ekran pikseli
  const P = CanvasRenderingContext2D.prototype, asil = P.fillText; let kare = [];
  P.fillText = function (s, x, y) {
    if (T.yaziSinir && this.globalAlpha > .3 && String(s).trim()) {
      const m = this.getTransform(), oran = (this.canvas.clientWidth || this.canvas.width) / this.canvas.width;
      const f = parseFloat(/([\d.]+)px/.exec(this.font)[1]), px = f * Math.hypot(m.a, m.b) * oran, k = (S.i + 1) + '|' + s;
      T.yazilar[k] = Math.max(T.yazilar[k] || 0, px);
      if (this.canvas.id === 'c' && this.globalAlpha > .8) {
        const en = this.measureText(s).width, x0 = x - (/left|start/.test(this.textAlign) ? 0 : this.textAlign === 'center' ? en / 2 : en), y0 = y - f * (this.textBaseline === 'middle' ? .36 : .72);
        const U = [[x0, y0], [x0 + en, y0], [x0, y0 + f * .72], [x0 + en, y0 + f * .72]].map(([a, b]) => [(m.a * a + m.c * b + m.e) * oran, (m.b * a + m.d * b + m.f) * oran]), X = U.map(u => u[0]), Y = U.map(u => u[1]);
        kare.push({ s: String(s), renk: this.fillStyle, k: [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)] });
      }
    }
    return asil.apply(this, arguments);
  };
  // bir karenin çizim süresi; geri okuma, tarayıcının ertelediği çizimi de ölçüye katar
  const istek = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = f => istek(t => {
    if (!T.olcKare) { kare = []; f(t); T.sahne = kare; if (typeof S !== 'undefined' && S.git && T.bitti()) T.gordu[S.i + 1] = true; return; }      // gordu: sonucu ekrana çıkmış adımlar
    const a = performance.now(); f(t); $('c').getContext('2d').getImageData(0, 0, 1, 1); T.kareler.push(performance.now() - a);
  });

  T.bitti = () => !!S._bitti || gor($('son')) || hepsi('#btn, #sec button').some(e => gor(e) && e.textContent.trim() === 'Devam');
  T.hal = () => ({ i: S.i + 1, t: S.t, bitti: T.bitti(), secenek: gor($('sec')) || (S._res || []).length > 0, cift: gor($('sec')) && gor($('btn')), gordu: T.gordu });
  T.soz = () => $('ana').textContent + ($('yan').textContent ? ' / ' + $('yan').textContent : '');
  T.secenekler = () => hepsi('#sec button').filter(gor).map(e => [e.textContent, ...orta(e)]).concat((S._res || []).map(c => ['(' + c.alan.el.getAttribute('aria-label') + ')', ...orta(c.alan.el)]));
  T.sozcuk = () => {
    let y = ''; const a = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (a.nextNode()) { const p = a.currentNode.parentElement; if (!/^(SCRIPT|STYLE)$/.test(p.tagName) && gor(p)) y += ' ' + a.currentNode.textContent; }
    return (y.match(/[\p{L}\p{N}]+/gu) || []).length;
  };

  // tuvalin bir bölgesindeki renkler: düz zeminden ayrılan bir çizim var mı, yazı orada okunur mu (ikisi de 0-1 arası pay), sahnedeki bir yazı gerçekten görünüyor mu
  const pikseller = k => {
    const c = $('c'), o = c.width / c.clientWidth, x = Math.max(0, k[0]), y = Math.max(0, k[1]), w = Math.min(innerWidth, k[2]) - x, h = Math.min(innerHeight, k[3]) - y, L = []; if (w < 2 || h < 2) return L;
    const d = c.getContext('2d').getImageData(x * o, y * o, w * o, h * o).data; for (let i = 0; i < d.length; i += 12) L.push([d[i], d[i + 1], d[i + 2]]); return L;
  };
  const fark = (a, b) => Math.max(...a.map((x, j) => Math.abs(x - b[j]))), pay = (L, f) => L.length ? L.filter(f).length / L.length : 0;
  const dolu = k => {                                              // düz zeminde 0. İkinci bakışta yalnız yerinden oynamayan çizim sayılır, uçup giden tanecik değil
    const L = pikseller(k), zemin = [0, 1, 2].map(j => L.map(p => p[j]).sort((a, b) => a - b)[L.length >> 1]), maske = L.map(p => fark(p, zemin) > 40), once = T.once[k];
    T.once[k] = maske; return pay(maske, (v, i) => v && (!once || once[i]));
  };
  const isik = p => { const [r, g, b] = p.map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b + .05; };
  const okunmaz = (e, k) => { const y = isik(getComputedStyle(e).color.match(/[\d.]+/g).slice(0, 3).map(Number)); return pay(pikseller(k), p => { const a = isik(p); return Math.max(a, y) / Math.min(a, y) < 3; }); };        // karşıtlık 3'ün altında
  const gorunuyor = a => { const m = /^#(..)(..)(..)$/.exec(a.renk); return !m || pay(pikseller(a.k), p => fark(p, m.slice(1).map(x => parseInt(x, 16))) < 40) > .02; };                                // yazı kırpılmış ya da örtülmüş olabilir

  // ekranın dışına taşan ya da üst üste binen yazı, düğme, tutamak ve sahne yazıları
  T.yerlesim = ilk => {
    if (ilk) T.once = {}; const s = [], W = innerWidth, H = innerHeight, disarda = k => k[0] < 0 || k[1] < 0 || k[2] > W + 1 || k[3] > H + 1;
    const soz = [$('ana'), $('yan')].filter(e => e.textContent), yazi = soz.map(e => { const r = document.createRange(); r.selectNodeContents(e); return kutu(r); });
    const dugme = hepsi('.dugme').filter(e => gor(e) && !e.closest('#kat')), kose = hepsi('#geri svg, #nok i, #hop svg, #qrd svg').map(kutu).filter(k => k[2] > k[0]);
    if (document.documentElement.scrollWidth > W) s.push('sayfa yana taşıyor');
    const satir = [...new Set(hepsi('#sec button').filter(gor).map(e => Math.round(kutu(e)[1])))];                // dik telefonda alt alta düşen seçenekler. ? ile başlayan: sorun değil, "bak"
    if (S.dik && satir.length > 2) s.push('?seçenekler ' + satir.length + ' satır, sahne küçülüyor: adıma iki: true (sözcükler kısalınca iki satıra sığar)');
    if (S.dik && satir.length && Math.min(...satir) < H - S.altta - 4) s.push('?düğmeler sahnenin yerine taşıyor: adıma iki: true (üç satırsa iki: 3), sonradan çıkıyorlarsa S.dugmeSayisi(2)');
    if (yazi.some(y => kose.some(k => kes(y, k)))) s.push('yazı üst köşedeki düğmelere değiyor');
    if (S.dik && yazi.some(y => y[3] > S.ust + 2 && dolu([y[0], S.ust, y[2], y[3] + 6]) > .02)) s.push('cümle sahneye taşıyor');
    else if (yazi.some((y, i) => okunmaz(soz[i], y) > .03)) s.push('cümlenin arkasındaki çizim ya da renk yazıya çok yakın, okunmuyor');
    else if (yazi.some(y => dolu([y[0] - 4, y[1], y[2] + 4, y[3] + 4]) > .03)) s.push('?cümlenin arkasında çizim ya da renk geçişi var');

    dugme.forEach((e, i) => {
      const k = kutu(e), ad = '“' + e.textContent + '”';
      if (disarda(k)) s.push(ad + ' düğmesi ekranın dışında');
      if (yazi.some(y => kes(y, k))) s.push('yazı ' + ad + ' düğmesine değiyor');
      dugme.slice(i + 1).forEach(d => { if (kes(k, kutu(d))) s.push(ad + ' ve “' + d.textContent + '” düğmeleri üst üste'); });
    });
    (S._res || []).forEach(c => {
      const k = kutu(c.alan.el), ad = '“' + c.alan.el.getAttribute('aria-label') + '” resmi';
      if (disarda(k)) s.push(ad + ' ekranın dışında'); if (yazi.some(y => kes(y, k))) s.push('yazı ' + ad + 'ne değiyor');
    });
    hepsi('.tut').filter(gor).forEach(e => {
      const p = orta(e), ad = '“' + e.getAttribute('aria-label') + '” tutamağı';
      if (p[0] < 8 || p[1] < 8 || p[0] > W - 8 || p[1] > H - 8) s.push(ad + ' ekranın dışında');
      if (dugme.some(d => icinde(p, kutu(d)))) s.push(ad + ' düğmenin altında');
      if (yazi.some(y => icinde(p, y))) s.push(ad + ' yazının üstünde');
      if (kose.some(k => icinde(p, k))) s.push(ad + ' üst köşedeki düğmenin altında');
    });
    const sahne = T.sahne.filter((a, i, L) => L.findIndex(b => b.s === a.s && Math.abs(b.k[0] - a.k[0]) < 4 && Math.abs(b.k[1] - a.k[1]) < 4) === i && gorunuyor(a));      // çerçeveli yazı iki kez çizilir
    sahne.forEach((a, i) => {
      const k = a.k, ad = 'sahnedeki “' + a.s + '” yazısı', d = dugme.find(e => kes(k, kutu(e))), c = sahne.slice(i + 1).find(b => kes(k, b.k));
      const gorX = Math.min(k[2], W) - Math.max(k[0], 0), gorY = Math.min(k[3], H) - Math.max(k[1], 0);
      if (d) s.push(ad + ' “' + d.textContent + '” düğmesinin altında'); if (c) s.push(ad + ' “' + c.s + '” yazısına biniyor');
      if (yazi.some(y => kes(k, y))) s.push(ad + ' cümleye biniyor');
      if (gorX > 2 && gorY > 2 && (gorX < k[2] - k[0] - 3 || gorY < k[3] - k[1] - 3)) s.push(ad + ' ekranın kenarında kesiliyor');
    });
    return s;
  };

  // tutamakların işlevleri sayılsın: S.tut her adımda yeniden çağrılır, burada sayaçla sarılır. Basınca kaybolan tutamağın sayacı da kalır
  T.sayac = [];
  T.tutSay = () => {
    const tut = S.tut;
    S.tut = o => {
      const n = { klavye: !!(o.tus || o.gir), basili: !!o.basla };
      ['basla', 'cek', 'tus', 'gir'].forEach(k => { const f = o[k]; n[k] = 0; if (f) o[k] = function () { n[k]++; return f.apply(this, arguments); }; });
      const t = tut(o); t.el.__n = T.sayac.push(n) - 1; return t;
    };
  };
  T.tutamaklar = () => hepsi('.tut').filter(gor).map(e => {
    const p = orta(e), u = document.elementFromPoint(p[0], p[1]);
    return { ad: e.getAttribute('aria-label'), x: p[0], y: p[1], ustte: u === e, ortu: u && u !== e ? u.id || u.className || u.tagName : '', tutuldu: e.classList.contains('tutuldu'), n: e.__n };
  });
}
const KODU = `(${SAYFA.toString()})();`;

/* Süreyi ders zamanıyla (S.t) tutar: yavaş bilgisayarda ders de yavaş ilerler, erkenden "takıldı" denmesin. Saatle en çok iki dakika bekler */
function sayac(saniye) { const saat = Date.now(); let bas = null; return t => { if (bas === null) bas = t; return t - bas > saniye || Date.now() - saat > 120000; }; }
/* Kumandaya basa basa adımı sonucuna götürür: 'bitti', 'atladı' (sonuç görünmeden sonraki adıma geçti) ya da 'bitmedi' */
async function bitir(b, i, secenekGordu = () => {}) {
  const doldu = sayac(65);
  for (let bas = 0;; await uyu(90)) {
    const h = await b.ev('__T.hal()'); if (h.i !== i) return 'atladı'; if (h.bitti) return 'bitti'; if (h.secenek) secenekGordu(); if (doldu(h.t)) return 'bitmedi';
    if (Date.now() - bas > 1000) { await b.ev('__T.bitti() || S.ileri()'); bas = Date.now(); }      // bakışla basış arasında sonuç çıkmış olabilir
  }
}
/* 'atladı' çıkarsa aynı işi bir de gerçek hızda yapar: hızlandırılmış derste tarayıcı bir an takılırsa sonuç hiç görülmeden geçilmiş olabilir */
async function gercekHizda(b, is) { b.kat = 5; await b.ev('S.hiz = 1'); try { return await is(); } finally { b.kat = 1; await b.ev('S.hiz = 5'); } }
/* sekmeyi kapatır, konsoldaki hataları rapora yazar */
async function kapat(O, b, yer) { await b.kapat(); for (const h of new Set(b.kayit)) O.ekle('hata', yer, h.slice(0, 220)); }

/* ================= 1. Yerleşim: beş adımın açılışı ve sonucu bir ekran boyunda ================= */
async function yerlesim(O, ders, ekran) {
  const E = EKRAN[ekran], b = await O.M.sekme(O.adres(ders, 5), E), kareler = [], sozcuk = [], oran = { bilgisayar: .6, tablet: .5 }[ekran] || 1;
  try {
    await b.ev(`(__T.yaziSinir = ${E.yazi}, 1)`);
    for (let i = 1; i <= 5; i++) {
      const bak = async an => {
        let L = await b.ev('__T.yerlesim(true)'); if (L.length) { await uyu(600); const sonra = await b.ev('__T.yerlesim()'); L = L.filter(s => sonra.includes(s)); }      // geçip giden bir şey sorun değil
        for (const s of L) O.ekle(s[0] !== '?' ? 'tasma' : /^.(seçenek|düğme)ler/.test(s) ? 'secenekbak' : 'tasmabak', `${i}. adım, ${an}, ${ekran}`, s.replace('?', ''));
        sozcuk.push({ i, an, n: await b.ev('__T.sozcuk()') }); kareler.push({ ad: `${i}. adım, ${an}`, veri: await b.resim(oran) });
      };
      await b.ev(`S.git(${i - 1})`); await uyu(430); await bak('açılış'); if (await b.ev('__T.bitti()')) continue;
      let s = await bitir(b, i); if (s === 'atladı') s = await gercekHizda(b, async () => { await b.ev(`S.git(${i - 1})`); await uyu(430); return bitir(b, i); });
      if (s === 'atladı') { O.ekle('atladi', `${i}. adım, ${ekran}`, 'sonuç cümlesi görünmeden sonraki adıma geçti'); continue; }
      if (s === 'bitmedi') O.ekle('sonuc', `${i}. adım, ${ekran}`, 'kumandayla sonuca varmadı');
      await uyu(430); const L = await b.ev('__T.secenekler()'); if (L.length && !L.some(x => x[0] === 'Devam')) O.ekle('sonuc', `${i}. adım, ${ekran}`, 'sonuçtan sonra seçenekler ekranda kaldı');
      await bak('sonuç');
    }
    const kucuk = {}; for (const [k, px] of Object.entries(await b.ev('__T.yazilar'))) if (px < E.yazi - .05) (kucuk[k[0]] = kucuk[k[0]] || []).push(`“${k.slice(2)}” ${px.toFixed(1).replace('.', ',')}`);
    for (const i in kucuk) O.ekle('yazi', `${i}. adım, ${ekran}`, `${kucuk[i].slice(0, 4).join(', ')} piksel`);
  } finally { await kapat(O, b, ekran); }
  return { kareler, sozcuk };
}

/* ================= 2. Kumanda: öğretmen yalnız ileri tuşuna basıyor ================= */
async function kumanda(O, ders, aralik, azHareket = false) {
  const b = await O.M.sekme(O.adres(ders, 3), { ...EKRAN.bilgisayar, azHareket }); let gordu = {}, son = 1, cift = 0, doldu = sayac(60);
  const nasil = `${String(aralik / 1000).replace('.', ',')} saniyede bir basınca${azHareket ? ' (hareketi azalt açık)' : ''}`;
  try {
    await uyu(300);
    for (;;) {                                                     // bir adımda ders zamanıyla bir dakika kalan ders takılmıştır
      const h = await b.ev('__T.hal()'); if (h.i !== son) doldu = sayac(60); son = h.i; gordu = h.gordu; if (h.cift) cift = h.i; if (h.i === 5 || doldu(h.t)) break;
      await b.tus('PageDown'); await uyu(aralik);
    }
    if (son < 5) O.ekle('kumanda', `${son}. adım`, `${nasil} ders burada takılıyor`);
    for (let i = 1; i < son; i++) if (!gordu[i]) O.ekle('atladi', `${i}. adım`, `${nasil} sonuç cümlesi görünmeden geçiliyor`);
    if (cift) O.ekle('kumanda', `${cift}. adım`, 'seçenekler ile alttaki düğme aynı anda görünüyor');
  } finally { await kapat(O, b, 'kumanda'); }
}

/* ================= 3. Seçenekler: her tahmin sonuca varmalı. Cümleler okunmak üzere kaydedilir ================= */
async function secenek(O, ders) {
  const b = await O.M.sekme(O.adres(ders, 5), EKRAN.bilgisayar), satir = [], soz = () => b.ev('__T.soz()'); let baska = true;      // baska: seçimden sonra bir seçenek takımı daha çıktı
  const git = async (i, kume) => {                                 // i. adımı baştan kurar, kume. seçenek takımı görünene kadar ilerletir
    await b.ev(`S.git(${i - 1})`); await uyu(330); const doldu = sayac(70);
    for (let n = 0, bas = 0;; await uyu(120)) {
      const h = await b.ev('__T.hal()'); if (h.i !== i || h.bitti || doldu(h.t)) return null;
      if (h.secenek && n === kume) { await uyu(200); return b.ev('__T.secenekler()'); }
      if (h.secenek) { n++; await b.ev('S.ileri()'); await b.bekle('!__T.hal().secenek', 3000); bas = Date.now(); }
      else if (Date.now() - bas > 900) { await b.ev('__T.bitti() || S.ileri()'); bas = Date.now(); }
    }
  };
  const dene = async (i, kume, n, L) => {                          // n. seçeneğe basar, dersi sonuca kadar götürür
    const X = L || await git(i, kume); if (!X || !X[n]) return null; const [ad, x, y] = X[n], once = await soz();
    await b.tikla(x, y); await uyu(260); const ara = await soz();
    if (!await b.bekle(`__T.bitti() || __T.soz() !== ${JSON.stringify(once)} || !document.getElementById('btn').hidden || __T.tutamaklar().length > 0 || __T.hal().secenek`, 3000 * (b.kat || 1))) O.ekle('secenek', `${i}. adım`, `“${ad}” seçilince hiçbir şey olmuyor`);
    const s = await bitir(b, i, () => { baska = true; }); await uyu(230); return { ad, ara, s, son: await soz() };
  };
  try {
    for (let i = 1; i <= 5; i++) {
      await b.ev(`S.git(${i - 1})`); await uyu(330); satir.push(`${i}. adım: ${await soz()}`); baska = true;
      for (let kume = 0; kume < 4 && baska; kume++) {
        const L = await git(i, kume); if (!L) break; baska = false;
        for (let n = 0; n < L.length; n++) {
          let r = await dene(i, kume, n, n ? null : L); if (r && r.s === 'atladı') r = await gercekHizda(b, () => dene(i, kume, n)); if (!r) continue; const { ad, ara, s, son } = r;
          satir.push(`   [${ad}] ${ara === son ? '' : ara + '  >>  '}${son}`);
          if (s === 'bitmedi') O.ekle('secenek', `${i}. adım`, `“${ad}” seçilince sonuca varmıyor`);
          if (s === 'atladı') O.ekle('atladi', `${i}. adım`, `“${ad}” seçilince sonuç görünmeden sonraki adıma geçiyor`);
        }
      }
      if (await b.ev(`S.i + 1 === ${i} && !__T.bitti()`)) await bitir(b, i);
      if (await b.ev(`S.i + 1 === ${i}`)) { await uyu(230); satir.push('   sonuç: ' + await soz()); }
    }
  } finally { await kapat(O, b, 'seçenekler'); }
  return satir;
}

/* ================= 4. Tutamaklar: telefonda parmakla. Yerine değil, dersin işlevine ulaşıp ulaşmadığına bakar ================= */
async function tutamak(O, ders) {
  const b = await O.M.sekme(O.adres(ders, 1), EKRAN.telefon), bakildi = new Set(), oku = () => b.ev('__T.tutamaklar()');
  const kur = async i => {                                         // adımı kurar; tutamak yoksa en çok iki hamle yapıp yeniden bakar
    await b.ev(`S.git(${i - 1})`); await uyu(300); let L = await oku();
    for (let n = 0; n < 2 && !L.length; n++) {
      const s = await b.ev('__T.secenekler()'), dugme = await b.ev(`!document.getElementById('btn').hidden && !__T.bitti()`); if (!s.length && !dugme) break;
      if (s.length) await b.tikla(s[0][1], s[0][2]); else await b.ev(`document.getElementById('btn').click()`);
      await uyu(900); L = await oku();
    }
    return L;
  };
  try {
    await b.ev('(__T.tutSay(), 1)');
    for (let i = 1; i <= 5; i++) for (let n = 0, adet = Math.min(4, (await kur(i)).length); n < adet; n++) {
      const a = (await kur(i))[n], yer = `${i}. adım, telefon`; if (!a || bakildi.has(i + a.ad)) continue; bakildi.add(i + a.ad); const ad = `“${a.ad}”`;
      if (!a.ustte) { O.ekle('tutamak', yer, `${ad} başka bir şeyin altında kalıyor (${a.ortu})`); continue; }
      if (a.n === undefined) continue;                             // sürüklenmeyen, yalnız dokunulan alan (S.sec)
      await b.dokun('touchStart', [a.x, a.y]); await uyu(60); const tuttu = ((await oku())[n] || {}).tutuldu, ic = a.x > 190 ? -1 : 1; let oynadi = false;
      for (const [dx, dy] of [[ic, 0], [0, -1], [-ic, 0], [0, 1]]) {
        for (let j = 1; j <= 5; j++) { await b.dokun('touchMove', [a.x + dx * 9 * j, a.y + dy * 9 * j]); await uyu(16); }
        const c = (await oku())[n]; if (!c || Math.hypot(c.x - a.x, c.y - a.y) > 2) { oynadi = true; break; }
      }
      const c = await b.ev(`__T.sayac[${a.n}]`); await b.dokun('touchEnd'); await uyu(60);
      if (!tuttu && !c.cek && !c.basla) O.ekle('tutamak', yer, `${ad} dokununca tutulmuyor`); else if (!oynadi && !c.basili) O.ekle('tutamakbak', yer, `${ad} hiçbir yana kıpırdamadı`);
      if (!c.klavye) O.ekle('tutamakbak', yer, `${ad} klavyeyle kullanılamıyor (S.tut'a tus ya da gir ver)`);
    }
  } finally { await kapat(O, b, 'tutamaklar'); }
}

/* ================= 5. Rastgele parmak: tıkla, sürükle, tuşla, ekranı çevir. Ardından kumanda dersi yine bitirebilmeli ================= */
async function rastgele(O, ders, ekran, tohum) {
  const E = EKRAN[ekran], b = await O.M.sekme(O.adres(ders, 3), E); let q = tohum * 7919 + 13; const R = () => (q = (q * 1103515245 + 12345) % 2147483648) / 2147483648;
  const TUS = ['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown', 'Tab', ' ', 'Enter'], DUGMELER = `[...document.querySelectorAll('button')].filter(e => e.offsetWidth && !e.hidden && !e.disabled).map(e => { const k = e.getBoundingClientRect(); return [k.x + k.width / 2, k.y + k.height / 2]; })`;
  try {
    await b.ev(`(() => { document.addEventListener('click', e => { if (e.target.closest && e.target.closest('a')) e.preventDefault(); }, true); window.open = () => null;       // bağlantılar açılmasın
      const q = document.getElementById('qrd'), git = S.git; if (q) q.disabled = true; S.git = i => { if (!__T.kal || i === S.i) git(i); }; return 1; })()`); await uyu(300);        // QR katmanı açılmasın; kurcalarken (kal) başka adıma geçilmesin
    for (let i = 1; i <= 5; i++) {
      await b.ev(`(__T.kal = false, S.git(${i - 1}), __T.kal = true, 1)`); await uyu(200);
      for (const t = Date.now(); Date.now() - t < 2000; await uyu(20)) {
        const r = R(), x = R() * E.w, y = R() * E.h;
        if (r < .3) { const L = await b.ev(DUGMELER), a = L[Math.floor(R() * L.length)]; if (a) R() < .55 ? await b.surukle(a[0], a[1], x, y, 5) : await b.tikla(a[0], a[1]); }
        else if (r < .5) await b.tikla(x, y); else if (r < .72) await b.surukle(x, y, R() * E.w, R() * E.h, 5);
        else if (r < .9) await b.tus(TUS[Math.floor(R() * TUS.length)]);
        else if (r < .94) { await b.boyut(Math.round(E.w * (.75 + R() * .35)), Math.round(E.h * (.75 + R() * .35)), 1, E.dokunma); await uyu(60); await b.boyut(E.w, E.h, 1, E.dokunma); }
      }
      await b.ev('(S.kapat(), __T.kal = false, 1)'); if (i === 5) continue;
      await b.ev('S.hiz = 6'); let cikti = false; const doldu = sayac(80);      // karışık hâlinden kumandayla çıkabiliyor mu? (zaman 6 kat hızlı)
      for (;; await uyu(350)) { const h = await b.ev('__T.hal()'); cikti = h.i !== i || h.bitti; if (cikti || doldu(h.t)) break; await b.ev('S.ileri()'); }
      if (!cikti) O.ekle('cikmaz', `${i}. adım, ${ekran}`, `rastgele dokunuştan sonra kumanda dersi bitiremedi. Ekranda: “${await b.ev('__T.soz()')}” (tohum ${tohum})`);
      await b.ev('S.hiz = 3');
    }
  } finally { await kapat(O, b, `rastgele dokunuş, ${ekran}`); }
}

/* ================= 6. Hız: bir karenin ortanca süresi =================
   Sonuç bu bilgisayarın hızına bağlı olmasın diye önce sabit bir çizim işi (KALIBRE) ölçülür. İş yeni bir dizüstünde yaklaşık 32 ms sürer;
   eski okul bilgisayarını bunun 2, ucuz telefonu 4 katı sayıyoruz (tahmin, gerçek aygıtta ölçülmedi). Bu bilgisayar o aygıttan hızlıysa
   tarayıcı aradaki fark kadar yavaşlatılır, zaten yavaşsa ya da o an meşgulse ölçülen süre aynı oranda küçültülür. */
const HEDEF = { telefon: 4 * 32, bilgisayar: 2 * 32 };
const KALIBRE = `(() => {
  const c = document.createElement('canvas'), g = c.getContext('2d'), L = []; c.width = 750; c.height = 1480;
  for (let k = 0; k < 13; k++) {
    const a = performance.now();
    for (let i = 0; i < 220; i++) {
      g.beginPath(); g.moveTo(i * 3, 200); for (let j = 1; j < 14; j++) g.lineTo(i * 3 + 90 * Math.cos(j * i), 700 + 600 * Math.sin(j + i)); g.closePath();
      g.fillStyle = 'hsl(' + i + ',60%,60%)'; g.fill(); g.lineWidth = 4; g.beginPath(); g.arc(375, 740, i, 0, 6.28); g.stroke();
    }
    g.getImageData(0, 0, 1, 1); L.push(performance.now() - a);
  }
  return L.sort((x, y) => x - y)[6]; })()`;
async function hiz(O, ders, tur) {
  const tel = tur === 'telefon', sinir = tel ? 33 : 16, b = await O.M.sekme(null, tel ? { w: 375, h: 740, dpr: 2.6, dokunma: true } : { w: 1366, h: 768 }), sonuc = [];
  const olc = async i => {                                         // adımın iki ayrı anı ölçülür, ağır olanı sayılır
    await b.ev(`S.git(${i - 1})`); await uyu(250); let orta = 0;
    for (let n = 0; n < 2; n++) {
      await b.ev('__T.bitti() || S.ileri()'); await uyu(150); await b.ev('(__T.kareler = [], __T.olcKare = true)');
      await uyu(450); await b.bekle(`__T.kareler.length > 4 || S.i !== ${i - 1}`, 4000);
      const k = await b.ev(`(__T.olcKare = false, S.i === ${i - 1} ? __T.kareler.sort((x, y) => x - y) : [])`); orta = Math.max(orta, k[k.length >> 1] || 0);
    }
    return orta;
  };
  try {
    let olcek = 1; const ayarla = async () => { await b.yavaslat(1); const oran = HEDEF[tur] / await b.ev(KALIBRE); await b.yavaslat(Math.max(1, oran)); olcek = Math.min(1, oran); };
    await b.git(O.adres(ders, 1)); await uyu(300); await ayarla();
    for (let i = 1; i <= 5; i++) {
      let orta = await olc(i) * olcek; if (orta > sinir) { await ayarla(); orta = Math.min(orta, await olc(i) * olcek); }     // sınırı geçerse yeniden ayarla, bir kez daha ölç: o an bilgisayar meşgul olabilir
      sonuc.push({ i, orta }); if (orta > sinir) O.ekle(orta > sinir * 1.25 ? 'yavas' : 'yavasbak', `${i}. adım, ${tur}`, `bir kare ${orta.toFixed(0)} ms sürüyor (en çok ${sinir})`);
    }
    return { sonuc };
  } finally { await b.kapat(); }
}

/* ================= 7. Karo: giriş sayfasındaki resim ve üstüne gelince oynayan hareketi ================= */
async function karo(O, ders, soru, font) {
  const svg = O.oku(`karo/${ders}.svg`), js = O.oku(`karo/${ders}.js`), renk = /kagit: *(#\w+); *yazi: *(#\w+)/.exec(svg), L = [];
  if (!renk) { O.ekle('eksik', '', 'karo: svg dosyasının ilk satırında <!-- kagit:#......; yazi:#...... --> yok'); return L; }
  const stil = `@font-face{font-family:Lexend;src:url(data:font/woff2;base64,${font})}*{margin:0;box-sizing:border-box}body{height:100vh;overflow:hidden;background:${renk[1]};color:${renk[2]};font-family:Lexend}h3{position:relative;z-index:2;font:20px/1.25 Lexend;padding:18px 16px 0;text-wrap:balance}svg{position:absolute;left:0;bottom:0;width:100%;height:calc(100% - 100px);overflow:visible}`;
  const b = await O.M.sekme(null, { w: 300, h: 320 });
  try {
    await b.ev(`(document.documentElement.innerHTML = ${JSON.stringify(`<head><style>${stil}</style></head><body><h3>${soru}</h3>${svg.slice(svg.indexOf('<svg'))}</body>`)}, document.fonts.load('20px Lexend').then(() => 1))`);
    await b.ev(`(() => {                                           // giriş sayfasındaki yardımcıların aynısı: $, ko, ara, yum
      const $ = id => document.getElementById(id), ko = (id, x, y, a) => $(id).setAttribute('transform', 'translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ')' + (a ? ' rotate(' + a.toFixed(1) + ')' : ''));
      const ara = (a, b, k) => a + (b - a) * k, yum = k => { k = k < 0 ? 0 : k > 1 ? 1 : k; return k * k * (3 - 2 * k); };
      window.K = (${js.replace(/^\s*\/\/.*$/gm, '').trim().replace(/;$/, '')}); return 1; })()`);
    for (const k of [0, .25, .5, .75, 1]) { await b.ev(`(K.ciz(K.sure * ${k}), 1)`); await uyu(50); L.push({ ad: `karo, ${k * 100}%`, veri: await b.resim() }); }
    const fark = await b.ev(`Promise.all(${JSON.stringify([L[0].veri, L[4].veri])}.map(async s => { const r = new Image(), c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 300; c.height = 320; r.src = 'data:image/jpeg;base64,' + s; await r.decode(); g.drawImage(r, 0, 0); return g.getImageData(0, 0, 300, 320).data; }))
      .then(([A, B]) => { let n = 0; for (let i = 0; i < A.length; i += 4) if (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]) > 90) n++; return n * 4 / A.length; })`);
    if (fark > .003) O.ekle('karobak', '', 'hareketin sonundaki resim başındakiyle aynı değil, karo sonda zıplar');
  } catch (e) { if (e.dondu) throw e; O.ekle('hata', `karo/${ders}.js`, e.message); } finally { await kapat(O, b, 'karo'); }
  return L;
}

/* ================= 8. Yerinde: karo giriş sayfasında komşularıyla, not öğretmen sayfasında ================= */
async function yerinde(O, ders, ileri) {
  const L = [];
  for (const [sayfa, en, ad] of [[ileri ? 'ileri' : 'index', 1200, 'giriş sayfasında'], ['ogretmen', 760, 'öğretmen notlarında']]) {
    const b = await O.M.sekme(O.adres(sayfa, 0) + '#' + ders, { w: en, h: 800 }), kutu = `(document.getElementById('${ders}') || document.querySelector('a[href="${ders}.html"]'))`;
    try {
      const boy = await b.ev(`(${kutu} || { offsetHeight: 0 }).offsetHeight`); if (!boy) { O.ekle('derleme', sayfa + '.html', 'bu ders sayfada yok'); continue; }
      await b.boyut(en, Math.min(1500, Math.max(800, boy + 60))); for (let n = 0; n < 2; n++) { await b.ev(`(${kutu}.scrollIntoView({ block: 'center', behavior: 'instant' }), 1)`); await uyu(300); } L.push({ ad: `${ad}: ${ders}`, veri: await b.gorunen() });
    } finally { await kapat(O, b, sayfa + '.html'); }
  }
  return L;
}

/* ================= 9. Ders olmayan sayfalar: hata, yana taşma, açılmayan resim, küçük yazı ================= */
async function duzSayfa(O, dosya, ekran) {
  const E = EKRAN[ekran], b = await O.M.sekme(O.adres(dosya, 0), E);
  try {
    await uyu(500);
    const bulunan = await b.ev(`(() => {
      const s = [], W = innerWidth, tasan = document.documentElement.scrollWidth - W, kucuk = new Set(), a = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      if (tasan > 1) { const e = [...document.body.querySelectorAll('*')].filter(e => e.getBoundingClientRect().right > W + 1 && !e.closest('svg') && getComputedStyle(e).position !== 'fixed').pop(); s.push(['tasma', 'sayfa ' + tasan + ' piksel yana taşıyor' + (e ? ': <' + e.tagName.toLowerCase() + '> ' + e.textContent.trim().slice(0, 40) : '')]); }
      [...document.images].filter(x => x.complete && !x.naturalWidth).forEach(x => s.push(['hata', 'resim açılmıyor: ' + x.src.slice(0, 80)]));
      while (a.nextNode()) { const p = a.currentNode.parentElement, y = a.currentNode.textContent.trim(), px = parseFloat(getComputedStyle(p).fontSize); if (y && !/^(SCRIPT|STYLE)$/.test(p.tagName) && p.offsetWidth && !p.closest('svg') && px > 0 && px < 12.5) kucuk.add(y.slice(0, 24) + ' ' + px.toFixed(1)); }
      if (kucuk.size) s.push(['yazi', [...kucuk].slice(0, 3).join(', ') + ' piksel']); return s; })()`);
    for (const [tur, ne] of bulunan) O.ekle(tur, ekran, ne);
    return { ad: ekran, veri: await b.resim(Math.min(1, 900 / E.w), { height: Math.min(await b.ev('document.documentElement.scrollHeight'), E.h * 4) }) };      // en çok dört ekran boyu
  } finally { await kapat(O, b, ekran); }
}

/* Resimleri tek tabloda birleştirir (işi tarayıcı yapar). enler: sütunların genişliği */
async function tablo(M, kareler, ...enler) {
  const b = await M.sekme(null, { w: enler.reduce((a, e) => a + e + 10, 10), h: 500 });
  const stil = `body{margin:0;padding:5px 10px 10px;background:#7d8088;display:grid;grid-template-columns:${enler.map(e => e + 'px').join(' ')};gap:4px 10px;align-items:start}p{margin:0;font:15px/24px sans-serif;color:#fff}img{display:block;width:100%}`;
  const govde = kareler.map(k => `<div><p>${k.ad}</p>${k.veri ? `<img src="data:image/jpeg;base64,${k.veri}">` : ''}</div>`).join('');
  try {
    const height = await b.ev(`(document.documentElement.innerHTML = ${JSON.stringify(`<head><style>${stil}</style></head><body>${govde}</body>`)}, Promise.all([...document.images].map(x => x.decode())).then(() => document.documentElement.scrollHeight))`);
    return Buffer.from(await b.resim(1, { height }), 'base64');
  } finally { await b.kapat(); }
}

module.exports = { EKRAN, KODU, yerlesim, kumanda, secenek, tutamak, rastgele, hiz, karo, yerinde, duzSayfa, tablo };

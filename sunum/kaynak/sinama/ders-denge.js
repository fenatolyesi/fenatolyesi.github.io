/* Denge dersi: hesap gerçek sahnede yapılır. Görevin ve soruların birden çok çözümü var, hiçbir düzende sıçrama, iç içe geçme, ekrandan taşma yok */
module.exports = async ({ T, U, bak, uyu, temiz }) => {
  const HAZIR = `const T=Sunum.sonAlan,D=T.D,S=T.sahne,B=S.tahta(),Y=S.yukler(),BOY=[3,4,4.8],M=[75,50,25,12.5,0,100],KUTU=[50,37.5,62.5],YOK=-2.5;
  const kur=o=>{D.yer=[YOK,YOK,YOK,YOK,YOK,D.yer[5]];D.p=0;D.kutu=0;D.ay=0;D.boy=o.boy===undefined?1:o.boy;if(D.yer[5]>YOK+.05)D.yer[5]=-(BOY[D.boy]/2-.3);for(const k in o.yer||{})D.yer[k]=o.yer[k];['p','kutu','ay'].forEach(k=>{if(o[k]!==undefined)D[k]=o[k]});S.degis('')};
  const mom=()=>D.yer.reduce((t,x,i)=>t+(x<YOK+.05?0:(i===4?KUTU[D.kutu]:M[i])*(x-D.p)),-25*D.p);
  const son=o=>{kur(o);if(!S.denetle(D))return'geçersiz';B.otur(40);return B.a};`;
  const b = await T.sekme(U + '#gorev', { w: 1366, h: 768 }); await uyu(900);
  const g = await b.ev(`(()=>{${HAZIR}const ilk=JSON.stringify(D);const R={};B.otur(40);R.once=B.a;R.duz=B.sinir(-1);
    R.yol={'destek yakın, büyük çocuk':{p:-.8,yer:{1:1.8}},'uzun tahta, destek yakın, küçük çocuk tek başına':{boy:2,p:-1.2,yer:{2:2.2}},'destek ortada, herkes ve kutu':{p:0,yer:{1:1.8,4:1.3,2:.8,3:.4}},'iki çocuk ve köpek, destek az yakın':{p:-.5,yer:{1:1.8,2:1.3,3:.9}},'kısa tahta, iki çocuk':{boy:0,p:-.3,yer:{1:1.3,2:.8}},'yalnız gizli kutu C':{p:-.6,kutu:2,yer:{4:1.7}}};
    for(const k in R.yol)R.yol[k]=son(R.yol[k]);
    R.olmaz={'destek ortada, küçük çocuk':son({yer:{2:1.8}}),'destek ortada, iki çocuk ve köpek':son({yer:{1:1.8,2:1.3,3:.9}}),'orta tahta, destek yakın, küçük çocuk':son({p:-.8,yer:{2:1.8}}),'Ay, destek ortada, küçük çocuk':son({ay:1,yer:{2:1.8}})};return R})()`);
  bak('görev: hiçbir şey yapmadan kaya yerde', g.once < -g.duz + .002, g.once.toFixed(3)); const kalkan = Object.entries(g.yol).filter(q => q[1] > .02); bak('görev: birden çok yol var', kalkan.length >= 3 && kalkan.length === Object.keys(g.yol).length, Object.entries(g.yol).map(q => q[0] + ' ' + (+q[1]).toFixed(2)).join(', '));
  bak('görev: kolay değil', Object.values(g.olmaz).every(a => a < 0), Object.entries(g.olmaz).map(q => q[0] + ' ' + (+q[1]).toFixed(2)).join(', ')); bak('görev hatasız', !temiz(b), temiz(b)); await b.kapat();

  const c = await T.sekme(U + '#telefon', { w: 1366, h: 768 }); await uyu(800); await c.ev('(Sunum.git(Sunum.adla("telefon"),1),1)'); await uyu(300);
  const s = await c.ev(`(()=>{${HAZIR}const R={uc:[],ucSay:0,kay:[],kaySay:0,kutu:{}};
    const geç=o=>{kur(o);return S.denetle(D)};let r=7;const z=()=>(r=(r*16807)%2147483647)/2147483647,sec=n=>Math.floor(z()*n),x=()=>Math.round((z()*4.4-2.2)*10)/10;
    // üç kişiyle denge ve desteği kaydırılmış denge: bütün düzenler taranır, bulunanlardan birkaçı sahnede sallanır
    const tara=(p,al)=>{const L=[];for(let a=-18;a<=18;a++)for(let b2=-18;b2<=18;b2++)for(let c2=-18;c2<=18;c2++){const y=[a/10,b2/10,c2/10];if(Math.abs(75*(y[0]-p)+50*(y[1]-p)+25*(y[2]-p)-25*p)<1e-6)L.push(y)}const iyi=L.filter(y=>geç({p,yer:{0:y[0],1:y[1],2:y[2]}}));al.push(...[0,1,2,3].map(i=>iyi[Math.floor(i*iyi.length/4)]).map(y=>[p,y.join(' / '),son({p,yer:{0:y[0],1:y[1],2:y[2]}})]));return iyi.length};
    R.ucSay=tara(0,R.uc);R.kaySay=tara(.4,R.kay);
    for(const [k,ad,o] of [[0,'A büyük çocuk',{4:-1.2,1:1.2}],[1,'B küçük çocuk ile köpek',{4:-1,2:.8,3:1.4}],[2,'C büyük çocuk ile köpek',{4:-1,1:.9,3:1.4}]])R.kutu[ad]=son({kutu:k,yer:o});
    // rastgele düzenler: inen yan momentin gösterdiği yan mı, kimse ekrandan taşıyor mu, üst üste binen var mı
    R.yon=0;R.say=0;R.tepe=0;R.bin=0;for(let n=0;n<700;n++){const o={boy:sec(3),kutu:sec(3),ay:sec(2),yer:{}},pe=[.3,.8,1.2][o.boy];o.p=Math.round((z()*2-1)*pe*10)/10;for(let i=0;i<5;i++)if(z()<.6)o.yer[i]=x();if(!geç(o))continue;R.say++;B.otur(30);const m=mom();if(Math.abs(m)>4&&Math.sign(B.a)!==Math.sign(m))R.yon++;if(Math.abs(m)<1e-6&&Math.abs(B.a)>.02)R.yon++;Y.forEach((y,i)=>{if(y.hal==='otur')R.tepe=Math.max(R.tepe,B.yer(y).h+y.ust)});}
    kur({yer:{0:-.9,2:1.6}});return R})()`);
  bak('üç kişiyle denge: birçok yol', s.ucSay >= 3 && s.uc.every(q => Math.abs(q[2]) < .01), s.ucSay + ' düzen, örnek ' + s.uc.map(q => q[1]).join('; ')); bak('destek ortada değilken denge: birçok yol', s.kaySay >= 3 && s.kay.every(q => Math.abs(q[2]) < .01), s.kaySay + ' düzen, örnek ' + s.kay.map(q => q[1]).join('; '));
  bak('gizli kutular kimlerle eşit', Object.values(s.kutu).every(a => Math.abs(a) < .01), Object.keys(s.kutu).join(', ')); bak('rastgele düzenlerde ağır basan yan iner', !s.yon && s.say > 60, s.say + ' düzen'); bak('en yüksekteki kişi alana sığar', s.tepe < 2.42, s.tepe.toFixed(2) + ' metre');

  /* canlı tahtada rastgele hamleler: kare kare ilerlet, sıçrama ve iç içe geçme ara */
  const h = await c.ev(`(()=>{${HAZIR}let r=11;const z=()=>(r=(r*16807)%2147483647)/2147483647,sec=n=>Math.floor(z()*n);const E={uc:0,kisi:0,bin:0,yer:0,nan:0,gecis:0,atla:0,hamle:0,ne:''};T.basla();const yer=y=>{const n=B.yer(y);return{x:n.x+y.kx,h:n.h+y.kh}};let e=null;
    const kare=ne=>{S.kare(1/60);const a={a:B.a,p:B.p,k:Y.map(yer)};if(![a.a,a.p,...a.k.map(q=>q.x+q.h)].every(isFinite))E.nan++;if(e){const u=Math.abs(a.a-e.a)*2.4;if(u>E.uc)E.uc=u;a.k.forEach((q,i)=>{if(Y[i].hal==='elde'||Y[i].suruk)return;const d=Math.hypot(q.x-e.k[i].x,q.h-e.k[i].h);if(d>E.kisi){E.kisi=d;E.ne=ne+' '+i+' '+Y[i].hal}if(q.h<-.02)E.yer++;if(Y[i].hal==='asar')Y.forEach((k,j)=>{if(j!==i&&k.hal==='otur'&&Math.abs(k.x-q.x)<k.t.w+Y[i].t.w-.12&&q.h<B.nokta(k.x,0).h+k.ust-.1)E.gecis++})})}
      const o=Y.filter(y=>y.hal==='otur'&&!y.suruk&&Math.abs(y.x-y.hx)<.01&&Math.abs(y.kx)+Math.abs(y.kh)<.02);for(let i=0;i<o.length;i++)for(let j=i+1;j<o.length;j++)if(Math.abs(o[i].x-o[j].x)<o[i].t.w+o[j].t.w-.02)E.bin++;e=a};
    const px=(x,h)=>[683+(x+B.ox)*T.G.s,T.G.y-h*T.G.s];const olay=(g,t,q)=>{const k=T.svg.getBoundingClientRect();g.dispatchEvent(new PointerEvent(t,{pointerId:5,clientX:q[0]+k.left,clientY:q[1]+k.top,bubbles:true,cancelable:true}))};
    for(let n=0;n<160;n++){E.hamle++;const is=sec(12);if(is>9){const y=Y[sec(5)],t=z()<.5?'ArrowLeft':'ArrowRight';for(let k=1+sec(4);k>0;k--){y.g.dispatchEvent(new KeyboardEvent('keydown',{key:t,bubbles:true}));kare('klavye');if(y.hal==='asar')E.atla++}}else if(is<7){const i=sec(5),y=Y[i],n0=B.yer(y);let q=px(n0.x,n0.h+.2);olay(y.g,'pointerdown',q);const h=px(z()*7-3.5,z()*1.9);for(let k=1;k<=12;k++){olay(y.g,'pointermove',[q[0]+(h[0]-q[0])*k/12,q[1]+(h[1]-q[1])*k/12]);kare('sürükle')}olay(y.g,'pointerup',h)}else if(is===7){D.boy=sec(3);T.degisti('boy');T.basla()}else if(is===8){D.ay=sec(2);T.degisti('ay');T.basla()}else{T.koy('p',Math.round((z()*2-1)*[.3,.8,1.2][D.boy]*10)/10);B.p2=D.p}
      const m=10+sec(70);for(let k=0;k<m;k++)kare('hamle '+is);if(!S.denetle(D))E.gecersiz=JSON.stringify(D)}return E})()`);
  bak('160 rastgele hamlede (fare ve klavye) geçersiz durum yok, kimse komşusunun içinden geçmiyor', !h.nan && !h.bin && !h.yer && !h.gecis && h.atla > 0 && !h.gecersiz, JSON.stringify(h)); bak('hiçbir karede sıçrama yok', h.uc < .12 && h.kisi < .2, `tahtanın ucu en çok ${h.uc.toFixed(3)}, kişi ${h.kisi.toFixed(3)} metre`); bak('deneme alanı hatasız', !temiz(c), temiz(c)); await c.kapat();

  /* sahne elle, saniyede 60 kareyle yürütülür: bilgisayar yüklü olsa da aynı sonuç. f her kareden sonra çalışır; false dönünce ya da sn dolunca biter */
  const SAAT = `const izle=async(sn,f)=>{const g=window.__gercek||(window.__gercek=window.requestAnimationFrame);window.requestAnimationFrame=k=>{window.__kare=k;return 1};if(!window.__kare)await new Promise(r=>g(()=>g(r)));let ms=window.__ms||performance.now();for(let i=0;i<sn*60;i++){ms+=1000/60;const k=window.__kare;k(ms);if(f()===false)break}window.__ms=ms};`;
  const L7 = [kapanisHali, etkiZamani, ayOzeti, kipirti, parmak, isaretler, elle, sure]; await Promise.all([0, 1, 2].map(async () => { for (let f; (f = L7.shift());) await f().catch(e => bak('yarım kaldı: ' + f.name + ' ' + e.message, false)); }));

  /* açılıştaki kıpırtı: yükler ekranda kalır, sıçramaz */
  async function kipirti() {
    const b = await T.sekme(U + '?dene#telefon', { w: 844, h: 340, dokunma: true, dpr: 1 }); await uyu(500);
    const r = await b.ev(`(async()=>{${SAAT}const T=Sunum.sonAlan,S=T.sahne,R={oyn:0,adim:0,dis:0,kare:0},Y=S.yukler().filter((y,i)=>i<5);let e=null;await izle(4,()=>{const X=Y.map(y=>{const k=y.g.querySelector('.bos').getBoundingClientRect();if(k.left<-2||k.right>innerWidth+2||k.top<-2||k.bottom>innerHeight+2)R.dis++;return [k.left,k.top]});if(e)X.forEach((q,i)=>R.adim=Math.max(R.adim,Math.hypot(q[0]-e[i][0],q[1]-e[i][1])/T.G.s));e=X;R.kare++;R.oyn=Math.max(R.oyn,Math.abs(Y[2].oyn[0]))});return R})()`);
    bak('açılıştaki kıpırtı görünür, yükler ekranda kalır, sıçramaz', r.oyn > .3 && r.oyn < .6 && !r.dis && r.adim < .2, JSON.stringify(r)); await b.kapat();
  }
  /* iki parmak: iki yük aynı anda tutulur, ikisi de parmağını izler, bırakılınca hiçbiri havada kalmaz; basılıp henüz oynatılmamış parmak da kaybolmaz */
  async function parmak() {
    const b = await T.sekme(U + '?dene#telefon', { w: 844, h: 340, dokunma: true, dpr: 1 }); await uyu(900); const don = (type, L) => b.yolla('Input.dispatchTouchEvent', { type, touchPoints: L.map(q => ({ x: q[0], y: q[1], id: q[2] })) });
    const yeri = i => b.ev(`(()=>{const k=Sunum.sonAlan.sahne.yukler()[${i}].g.querySelector('.bos').getBoundingClientRect();return [k.left+k.width/2,k.top+k.height/2]})()`), hal = () => b.ev(`Sunum.sonAlan.sahne.yukler().map(y=>y.hal+(y.suruk?'*':'')+(y.parmak===undefined?'':'!')).join(' ')`);
    let a = [...await yeri(0), 1], k = [...await yeri(2), 2]; await don('touchStart', [a]); await don('touchStart', [a, k]); for (let i = 0; i < 10; i++) { k = [k[0] - 6, k[1] - 9, 2]; await don('touchMove', [a, k]); await uyu(16); } for (let i = 0; i < 3; i++) { a = [a[0] - 60, a[1] - 20, 1]; await don('touchMove', [a, k]); await uyu(16); } await uyu(700);
    const ya = await yeri(0), yk = await yeri(2), h1 = await hal(); await don('touchEnd', [a]); await don('touchEnd', []); await uyu(1500); const h2 = await hal(); let c = [...await yeri(0), 3]; const c0 = c[0]; await don('touchStart', [c]); for (let i = 0; i < 10; i++) { c = [c[0] + 16, c[1] - 4, 3]; await don('touchMove', [c]); await uyu(16); } await uyu(500); const y2 = await yeri(0); await don('touchEnd', []); await uyu(900); const h3 = await hal();
    bak('iki parmakla iki yük birden taşınır', Math.abs(ya[0] - a[0]) < 45 && Math.abs(yk[0] - k[0]) < 45 && /^elde\*.* elde\*/.test(h1), `${h1}; baba ${Math.round(ya[0] - a[0])}, çocuk ${Math.round(yk[0] - k[0])} piksel uzakta`); bak('bırakılınca kimse havada kalmaz, yeniden tutulur', !/[*!]|elde/.test(h2 + h3) && y2[0] - c0 > 100 && !temiz(b), `${h2} / ${h3}`); await b.kapat();
  }
  /* tahmin: dokuz çocuğun dokuzu da işaret koyar, uca yığılsa da; numaralar üst üste binmez, numarasına dokunan kaldırır */
  async function isaretler() {
    for (const [w, h] of [[1366, 768], [390, 700]]) {
      const b = await T.sekme(U + '#isinma', { w, h }); await uyu(900); const p = await b.ev(`(()=>{const e=document.querySelector('.slayt.acik .halka'),L=e.getTotalLength(),m=e.getScreenCTM(),q=x=>[x.x*m.a+x.y*m.c+m.e,x.x*m.b+x.y*m.d+m.f];return [q(e.getPointAtLength(0)),q(e.getPointAtLength(L))]})()`), oku = () => b.ev(`[...document.querySelectorAll('.slayt.acik svg text')].map(t=>{const k=t.previousSibling.getBoundingClientRect();return [t.textContent,k.left+k.width/2,k.top+k.height/2,k.width]})`);
      for (const f of [.95, 1, 1, .9, .97, .5, .99, .75, 0]) { await b.tikla(p[0][0] + (p[1][0] - p[0][0]) * f, p[0][1] + (p[1][1] - p[0][1]) * f); await uyu(40); } const L = await oku(); let yakin = 1e9; L.forEach((x, i) => L.forEach((y, j) => { if (j > i) yakin = Math.min(yakin, Math.hypot(x[1] - y[1], x[2] - y[2]) / x[3]); })); const d = L.find(x => x[0] === '4'); if (d) await b.tikla(d[1], d[2]); await uyu(60); const S2 = (await oku()).map(x => x[0]).sort().join('');
      bak(`tahmin ${w}: dokuz işaret de kalır, üst üste binmez, numarasına dokunan kaldırır`, L.length === 9 && yakin > .9 && S2 === '12356789' && L.every(x => x[1] > 0 && x[1] < w), `${L.length} işaret, en yakın iki numara ${yakin.toFixed(2)} çap; sonra ${S2}`); await b.kapat();
    }
  }
  /* dengeli düzen yatık bırakılınca: uzak yüklerde de çabuk düzelir */
  async function sure() {
    const b = await T.sekme(U + '#telefon', { w: 1366, h: 768 }); await uyu(800); await b.ev('(Sunum.git(Sunum.adla("telefon"),1),1)'); const r = await b.ev(`(()=>{${HAZIR}const R={};for(const boy of [1,2])for(const ay of [0,1]){let en=0;for(const y of boy===1?[[-.3,-.5,1.9],[-.8,.4,1.6],[1.1,-1.8,.3],[1.5,-1.6,-1.3]]:[[-1.1,.6,2.1],[1.8,-1.8,-1.8],[1.9,-2.1,-1.5],[-.9,1.9,-1.1]]){kur({boy,ay,yer:{0:y[0],1:y[1],2:y[2]}});if(Math.abs(mom())>1e-6)throw Error('dengede değil '+y);B.hal=1;B.tk=0;B.a=-B.sinir(-1);B.v=0;let t=0;while(t<60&&Math.abs(B.a)>.035){B.adim(1/60);t+=1/60}en=Math.max(en,t)}R[['kısa','orta','uzun'][boy]+(ay?' Ay':' Dünya')]=+en.toFixed(1)}return R})()`);
    bak('dengeli düzen birkaç saniyede düzelir', r['orta Dünya'] < 4 && r['uzun Dünya'] < 4 && r['orta Ay'] < 9 && r['uzun Ay'] < 9, JSON.stringify(r)); await b.kapat();
  }
  /* 4. ve 5. ekranda çocuğun kurduğu, pencere ölçüsü değişince ve Özetle'den dönünce durur */
  async function elle() {
    const b = await T.sekme(U + '#agirlik', { w: 1366, h: 768 }); await uyu(700); await b.ev('(Sunum.git(Sunum.adla("agirlik"),2,true),1)'); await uyu(300); const oku = () => b.ev(`JSON.stringify([...document.querySelectorAll('#agirlik [role=button] text,#agirlik svg text')].map(t=>t.textContent).concat([...document.querySelectorAll('#agirlik [role=slider]')].filter(g=>g.getAttribute('aria-label')).map(g=>/translate\\(([-.0-9]+)/.exec(g.getAttribute('transform')||'')).filter(Boolean).map(m=>Math.round(+m[1]/8))))`), bas0 = await oku();
    await b.ev(`(()=>{const L=[...document.querySelectorAll('#agirlik [role=slider]')].filter(g=>g.getAttribute('aria-label'));for(let i=0;i<4;i++)L[1].dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));for(let i=0;i<2;i++)L[0].dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));document.querySelectorAll('#agirlik [role=button]')[1].dispatchEvent(new MouseEvent('click',{bubbles:true}));return 1})()`);
    await uyu(2600); const kurulan = await oku(); await b.boyut(1600, 900, 1, false); await uyu(500); const buyuk = await oku(); await b.ev('(Sunum.ileri(),1)'); await uyu(100); await b.ev('(Sunum.geri(),1)'); await uyu(200); const geri = await oku();
    bak('elle kurulan, ölçü değişince ve Geri ile durur', kurulan !== bas0 && buyuk === kurulan && geri === kurulan && !temiz(b), `${bas0} -> ${kurulan} -> ${buyuk} -> ${geri}`); await b.kapat();
  }
  /* 6. ekran: asıl soru ve özet, tahta düzelince açılır. Düzken herkesin ayağı yerden kesik */
  async function etkiZamani() {
    const b = await T.sekme(U + '#etki', { w: 1366, h: 768 }); await uyu(700);
    const izle = (sec, sn) => b.ev(`(async()=>{${SAAT}const g=n=>document.querySelectorAll('#etki ${sec}')[n],e=()=>Math.abs(+/rotate\\(([-.0-9]+)/.exec(document.querySelector('#etki .tahta').getAttribute('transform'))[1]);const R={erken:0,acildi:null,enCok:0};Sunum.ileri();await izle(${sn},()=>{const a=e();R.enCok=Math.max(R.enCok,a);if(!g(1).hidden){if(a>1)R.erken++;if(R.acildi===null)R.acildi=+a.toFixed(2)}if(g(0).hidden===g(1).hidden)R.erken+=1000;return R.acildi===null});return R})()`);
    const ayak = () => b.ev(`(()=>{const y=[...document.querySelectorAll('#etki svg path')].find(p=>/^M-44 /.test(p.getAttribute('d'))).getBoundingClientRect(),s=document.querySelector('#etki .tahta rect').getBoundingClientRect().width/4;return [...document.querySelectorAll('#etki svg path[fill="#fff"]')].map(p=>+(((y.top+y.bottom)/2-p.getBoundingClientRect().bottom)/s).toFixed(3))})()`);
    const a0 = await ayak(), r = await izle('h2', 12), a1 = await ayak(); await b.ev(`(async()=>{${SAAT}Sunum.git(Sunum.adla('etki'),0);Sunum.ileri();await izle(.5,()=>{});Sunum.goster();return 1})()`); const r2 = await izle('.ustsoz', 12);
    bak('asıl soru tahta düzelince sorulur', !r.erken && r.acildi !== null && r.enCok > 10, JSON.stringify(r)); bak('özet cümlesi tahta düzelince çıkar', !r2.erken && r2.acildi !== null && r2.enCok > 10, JSON.stringify(r2)); bak('baba yerdeyken ayağı basar, denge kurulunca herkesin ayağı havada', Math.min(...a0) < .04 && Math.min(...a1) >= .08, `${a0} / ${a1} metre`); await b.kapat();
  }
  /* 7. ekran: Özetle'ye erken basılırsa cümle, Ay'daki tahta da yere inince çıkar */
  async function ayOzeti() {
    const b = await T.sekme(U + '#ay', { w: 1366, h: 768 }); await uyu(700); const r = await b.ev(`(async()=>{${SAAT}const e=()=>+/rotate\\(([-.0-9]+)/.exec(document.querySelectorAll('#ay .tahta')[1].getAttribute('transform'))[1],s=document.querySelector('#ay .altsoz'),R={erken:0,acildi:null};Sunum.ileri();await izle(.6,()=>{});Sunum.ileri();await izle(10,()=>{if(!s.classList.contains('gizli')){R.acildi=e();if(R.acildi>-12)R.erken++}return R.acildi===null});return R})()`);
    bak('Ay’ın özet cümlesi iki tahta da inince çıkar', !r.erken && r.acildi !== null && !temiz(b), JSON.stringify(r)); await b.kapat();
  }
  /* kapanış: baba çoğu zaman yukarıda; çocuk yalnız kendi yanı yerdeyken iter */
  async function kapanisHali() {
    const b = await T.sekme(U + '#kapanis', { w: 1366, h: 768 }); await uyu(600); const r = await b.ev(`(async()=>{${SAAT}const e=()=>+/rotate\\(([-.0-9]+)/.exec(document.querySelector('#kapanis .tahta').getAttribute('transform'))[1];const R={n:0,yukari:0,en:99,havada:0,itis:0};let o=e(),d=1;await izle(11,()=>{const a=e();R.n++;if(a>8)R.yukari++;R.en=Math.min(R.en,a);const y=a<o-.02?-1:a>o+.02?1:d;if(y<0&&d>0){R.itis++;if(o<11.5)R.havada++}d=y;o=a});return R})()`);
    bak('kapanışta baba çoğu zaman yukarıda, çocuk yerden iter', r.yukari / r.n > .5 && r.en < 2 && r.itis > 0 && !r.havada, JSON.stringify(r)); await b.kapat();
  }

  /* öteki ekranların sonuçları, çizilen tahtanın eğiminden okunur */
  const e = await T.sekme(U + '#isinma', { w: 1366, h: 768 }); await uyu(700); const eg = id => e.ev(`[...document.querySelectorAll('#${id} .tahta')].map(g=>+/rotate\\(([-.0-9]+)/.exec(g.getAttribute('transform'))[1])`), git = (id, k) => e.ev(`(Sunum.git(Sunum.adla('${id}'),${k}),1)`);
  const R = {}; for (const [id, k] of [['isinma', 0], ['isinma', 1], ['uzaklik', 1], ['agirlik', 1], ['etki', 0], ['etki', 2], ['ay', 1], ['kapak', 0], ['kapanis', 0]]) { await git(id, k); await uyu(id === 'etki' && k ? 1500 : 120); R[id + k] = await eg(id); }
  bak('ekranların sonucu: çocuk uçta babayı kaldırır, uzak ve ağır yan iner, alanlar eşitken düz, Ay’da aynı yan', R.isinma0[0] < -10 && R.isinma1[0] > 10 && R.uzaklik1[0] > 10 && R.agirlik1[0] < -10 && R.etki0[0] < -10 && Math.abs(R.etki2[0]) < .3 && R.ay1[0] < -10 && R.ay1[1] < -10 && R.kapak0[0] < -8 && R.kapanis0[0] > 8, JSON.stringify(R)); bak('ekranlar hatasız', !temiz(e), temiz(e)); await e.kapat();
};

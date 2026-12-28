# Konu derslerinin incelikleri

Bir dersin sahnesine, cümlesine ya da hesabına dokunmadan önce o dersin başlığını oku. Kurallar [KALIP.md](KALIP.md), kodun ortak parçaları [ARAC.md](ARAC.md) içindedir. Öğretmene söylenen hâli `ders/AD-not.txt` dosyasındadır; ikisi birbirini tutmalıdır. Yollar `sunum/kaynak/` klasörüne göredir. Bir dersi değiştirince başlığını da düzelt.

## Kuvvet ve hareket

### hiz: Sürat ve hız
Küme: Kuvvet ve hareket. Süre: 48 dakika. Kısa ders: `bisiklet`.

- **Fikir:** Sürat ne kadar çabuk gidildiğini, hız yönü de söyler. Kapak: "Aynı süratle giden iki bisikletli neden ayrı yerlere varır?"
- **Ekranlar:**
  - `kapak`, `isinma` (üçüncü zildeki yer tahmin edilir), `foto` (bir, sonra iki fotoğraf), `surat` (iki yarışçının sürati, çıkış yeri çekilir)
  - `kagit` (bisikletlinin kalemi kayan kâğıda çizer), `yon` (iki hız oku çekilir), `tur` (gösterge sabit, ok döner), `nehir` (kayık gölde ve akıntıda)
  - `telefon` (park), `ucak` (içeriden, sonra dışarıdan), `gorev` (köpekten önce eve), `kapanis`
- **Hesap:** Ok, bir zilde alınan yoldur. `Tur(d)` 1/240 saniyelik adımla yürür: Park `EN` 20 x `BOY` 6,4 birim, `ZIL` 1,5 saniye, `N` 5, en uzun ok `ENB` 4,5. Köpek her an bisikletliye döner, suda sürati `YUZ` 0,4 katına iner.
- **Deneme alanı:** `x y` beş zilin yeri, `ex ey` ev, `gx gy` ve `gol` (0-2) göl, `kim` (0 hiç kimse, 1 arkadaş, 2 köpek), `dx dy` onun yeri, `vx vy` arkadaşın hızı, `hk` köpeğin sürati (0-4,5). 2-4. sorular: sürati ya da yönü değiştirmeden eve, arkadaşla buluşma. Görevde yalnız beş ok açık. Sınanan yollar: gölün üstünden ya da altından tam hızla, bir zil bekleyerek, köpeği öbür yana çekerek.
- **Sadeleştirilen:** Bisikletli bir anda hızlanır, köşede durmadan döner, göl kıyısında durur. Köpek yorulmaz. Kayığın burnu hep karşıya bakar.
- **Dikkat:**
  - Çizim ile sınamanın `S.kos` işlevi aynı `Tur` hesabını kullanır; gölün biçimi çizimde de hesapta da `golB`den gelir.
  - `dugum` sonraki noktaları ip gibi çeker; öncekine 0,5 birimden yakın bırakılan nokta onun üstüne oturur: O zilde beklenir.
  - İlk ok bisikletlinin kendi okudur, `kat.oklar[0]` bu yüzden yoktur. Zil parkı örtmesin diye `.dugmeler` satırındadır.
  - Ses: `isinma`, `yon` ve parkta zil başına bir `A.ses.zil` çalar; sahne son hâline atlarken çalmaz.
  - `A.az` iken kapak son hâlinde durur, `isinma` ikinci zilden başlar, `tur` bir turda biter.
- **Sınama:** Yolları, köpeğin süratini, ok boylarını, rastgele 120 kurulumda sıçramayı ve iç içe geçmeyi denetler. `surat` gerçek saatle yürür, 30 saniyeye kadar beklenir.

### kuvvet: Kuvvet ve sürtünme
Küme: Kuvvet ve hareket. Süre: 48 dakika. Kısa dersler: `itme`, `surtunme`, `halat`. Yeni derslere örnektir.

- **Fikir:** İtme bitince cismi yavaşlatan sürtünmedir. Kapak: "İtmeyi bırakınca kutu neden durur?"
- **Ekranlar:**
  - `kapak`, `isinma` (kutunun duracağı yer tahmin edilir), `dolap` (itilir, kıpırdamaz), `zemin` (iki yolda itme, zemin, yük değişir)
  - `denk` (sürtünmesiz arabada iki ok çekilir), `oklar` (itme biter, sürtünme kalır), `uzay` (odada ve uzayda aynı itiş)
  - `telefon` (yol döşeme), `yuru` (sürtünme kalkınca yürüyen kayar), `gorev`, `kapanis`
- **Hesap:** `Kayan` 1/480 saniyelik adımla yürür, sürtünme `mu n g`, bir kutunun kütlesi 1. `ZEMIN`: buz 0,05, tahta 0,2, halı 0,4; `TEKER`: 0,01, 0,02, 0,05; `YER` 9,8, `AYG` 1,62. Yol `W` 12 metre, kutu `ILK` 1,6’dan 1 metre itilir. Kuvvet `it` x `KUV` 2,5, rüzgâr 0,9. `oklar` 0,55, `uzay` 0,8 hızla oynar.
- **Deneme alanı:** `it` 0,5-10, `z` altı parça zemin (0 buz, 1 tahta, 2 halı), `n` 1-3 kutu, `teker`, `ay`, `ruzgar` (1 arkadan, 2 önden), `bayrak` 3-11,5 metre. 2-4. sorular: bayrakta dursun, yük artınca aynı yer, buzda dursun. Görevde `z1`, `z2` ve `bayrak` kilitli. Sınanan yollar: tekerlek; Ay; tek kutu, itme 7,5; tek kutu, arkadan rüzgâr, itme 5,5. İki kutuyu yalnız kuvvetli itmek yetmez.
- **Sadeleştirilen:** İtiş hep aynı yol boyuncadır. Duran kutuyu oynatmanın fazladan zorluğu yoktur. Rüzgâr her yüke aynı kuvvetle eser. `denk` arabasının sürati sınırlıdır.
- **Dikkat:**
  - İtme yetmezse `K.sur` itme kadar olur, iki ok eşit çizilir. Okların ölçeği aynıdır ama 12 piksellik pay yüzünden boy kuvvetle tam orantılı değildir.
  - `n` düğmesinin listesi boş sözle başlar; 0’a dönen değeri `S.degis` 1 yapar.
  - Gri iz (`son`) ayar değişince bilerek kalır. Ay’da rüzgâr ayarı durur ama `eser()` 0 verir.
  - `uzay`: Odadaki kuvvet ile `Q.gec` birlikte ayarlıdır, iki kutu elden aynı anda, aynı süratle çıkar.
  - Telefonda `zemin` ekranının dokunma alanlarını `V.par` ile `parmak()` büyütür.
  - `A.az` iken kapak ve kapanış oynamaz, `yuru` ilk Devam’a kadar durur. Ses yok.
- **Sınama:** Notun yollarını, iki kat yük ile iki kat itmenin aynı yere vardığını, rastgele 160 kurulumu ve telefonda 44 piksellik dokunma alanlarını denetler. Slaytların saatini sınama yürütür.

### agirlik: Kütle ve ağırlık
Küme: Kuvvet ve hareket. Süre: 48 dakika. Kısa dersler: `canta`, `yay`.

- **Fikir:** Kütle her yerde aynıdır; ağırlık, bulunulan yerin çekme kuvvetidir. Kapak: "Aynı çanta Ay’da neden daha hafif?"
- **Ekranlar:**
  - `kapak`, `isinma` (yayın Ay’daki uzaması tahmin edilir), `istasyon` (süzülen çantanın içi), `yay` (elma ve tel değişir)
  - `terazi` (aynı yük yayda ve terazide), `oklar` (dört yerde ağırlık), `ay` (terazi yine beş elma ister)
  - `telefon` (iki tartı), `dolap` (Dünya’da ve Ay’da itme, kaldırma), `gorev`, `kapanis`
- **Hesap:** `Asili`, 1/480 saniye: `(M + BOS) x'' = 245 (M g - K x) - c x'`. Yük birimi elma (`CANTA` 5, `KAVUN` 6), bir birim uzama 4 santimetre, `K = .5 d^4`, en çok `XMAX` 6,5. `YERLER`: Dünya 1, Ay 0,165, Mars 0,38, Jüpiter 2,53. Terazide (`Kol`) çekim yalnız hareketin çabukluğunu değiştirir.
- **Deneme alanı:** İki yan için `yer` 0-3, `d` 1-2 (tel), `e` 0-6 elma; `kavun`, `kutu` 0-2 (raf, sol, sağ), `ici` 0-6, `c` altı çizgi. Başlatma düğmesi yoktur. 2-5. sorular: kavun kaç elma, Dünya ile Ay eşit uzasın, üç elma bir elmadan az uzatsın, kutuda kaç elma. Görevde `yer1` ve `d1` (Jüpiter) kilitli. Sınanan yollar: soldaki teli inceltmek; ikisi de Jüpiter’de; Dünya’da beş, Jüpiter’de iki elma; Mars, ince tel, dört elma; kavunlu düzen.
- **Sadeleştirilen:** Sepetin, kutunun, yayın ağırlığı sayılmaz. Yaylar çabuk durulur. Jüpiter’in zemini hayalîdir. Dolabın tekerlekleri sürtünmez.
- **Dikkat:**
  - `yay` ekranında en ince tel `INCE` 1,19’dur, altı elma sınıra değmez. Alanda tel 1’e iner; sepet yere değince ibre bir şey anlatmaz.
  - `Q.U` sepetin yolunun 6,5’ta biridir: Aynı kurulum her ekranda aynı oranda uzar.
  - `cetvelTut` ibrenin hizasını eski çizgiyi seçmekten önce dener, elmaları tek tek çizen çocuk öncekini silmesin diye.
  - `acik` bilerek `kod` dışındadır: Bağlantıyla gelen kutu kapalı açılır. Her parmağın yükü `eller` içinde ayrıdır.
  - Alt düğme satırı `.dugmesiz` ile gizlidir, düğmeler resmin içindedir.
  - `A.az` iken kapakta ve kapanışta çantalar havada durur. Ses yok.
- **Sınama:** Uzamayı 72 kurulumda kuramla karşılaştırır; notun yollarını, uç kurulumlar arası geçişi, taşımayı ve telefonda çizgi koymayı dener. Taşıma denetimleri yayların durulmasını gerçek saatle bekler.

### dusme: Düşme ve atış
Küme: Kuvvet ve hareket. Süre: 48 dakika. Kısa ders: `tuy`.

- **Fikir:** Yana gidiş düşüşü değiştirmez, ikisi birleşince yol eğrilir. Kapak: "Basketbol topu potaya nasıl bir yol çizer?"
- **Ekranlar:**
  - `kapak`, `isinma` (masadan yuvarlanan topun yeri tahmin edilir), `tuy` (tüy ile taş), `hava` (havalı ve havasız kutu)
  - `yana` (bırakılan ve yana atılan top), `oklar` (uçan topun iki hız oku), `ay` (Dünya’da ve Ay’da atış)
  - `telefon` (saha), `parasut` (çekim ve direnç okları), `gorev` (duvarın arkasındaki pota), `kapanis`
- **Hesap:** `At()` bütün yolu 1/480 saniyelik adımla baştan hesaplar, sahne `U.an(t)` ile oynatır. Direnç süratin karesiyle artar; `TOP` tablosunda direnç için gerçek yarıçap `gr` ve kütle `m`, çarpma için çizilen `r` kullanılır. `YER` 9,8, `AYG` 1,62, `RUZGAR` 4 m/s, `CEMBER` 0,3 metre. Oynatma hızı: `isinma` 0,62, `hava` 0,55, `yana` 0,42, `oklar` 0,4, `ay` 0,8, alan `TEMPO` 0,85.
- **Deneme alanı:** `v` 0-10, `aci` -30 ile 90, `yuk` 0-1,2 (çocuğun yüksekliği), `px py` pota, `dx dy` duvar, `top` 0-3 (basket, pinpon, gülle, plaj), `hava`, `ruzgar` (1 arkadan, 2 önden), `ay`. 2-4. sorular: potaya girsin, topu değiştir, önce çarpsın. Görevde duvar ile pota kilitli. Sınanan yollar: dik ve hızlı, yükselip atmak, Ay, gülle, havasız yer, arkadan rüzgârla pinpon.
- **Sadeleştirilen:** Her top okun süratiyle atılabilir, küçük toplar büyük çizilir, çember biraz geniştir, dönen top kıvrılmaz. `yana` ile `oklar` havasızdır. Paraşütün yeşil oku kısaltılmıştır.
- **Dikkat:**
  - `S.degis` ayarları bağlar: Ay havayı kapatır, rüzgâr havayı açar, ikisinden birini açmak Ay’ı kapatır. Duvar potaya 0,8 metreden çok yaklaşmaz.
  - `z` resmin küçülmesidir: Beklerken `sigar()`, uçarken `kam` yönetir; parmak kenardayken de ok uzayabilsin diye resim küçülür.
  - `yana`, hızlı top resimden çıkmasın diye sekmeyi (`e`) ve zeminin yavaşlatmasını (`yuv`) `hesap()` içinde adım adım değiştirir.
  - `oklar` ekranında sonucu ele veren ikinci başlığı `sor()`, top inince açar.
  - Telefonda alan 4,2 yerine 3,6 metre yüksektir, küçük top `cap()` ile çarpan boyundan büyük çizilir.
  - `A.az` iken kapak ve kapanış oynamaz. Ses yok.
- **Sınama:** Hesabı kâğıt üstündeki sonuçlarla karşılaştırır; yolları, rastgele 260 atışı, topun ve ok ucunun hep görünmesini, notun süresini denetler. `yana` ile sahadan çıkan top gerçek saatle, 25-30 saniyeye kadar beklenir.

### denge: Denge ve kaldıraç
Küme: Kuvvet ve hareket. Süre: 48 dakika. Kısa ders: `tahterevalli`.

- **Fikir:** Tahtayı ağırlık ile desteğe uzaklığın çarpımı döndürür. Kapak: "Küçük çocuk babasını tahterevallide nasıl kaldırır?"
- **Ekranlar:**
  - `kapak`, `isinma` (çocuğun babasını kaldıracağı yer tahmin edilir), `kapi` (menteşe ve kol), `uzaklik` (eş çocuklar kaydırılır)
  - `agirlik` (kutuların yeri, sayısı değişir), `etki` (eni uzaklık, boyu ağırlık iki dikdörtgen eşitlenir), `ay` (aynı yan yavaş iner)
  - `telefon` (tahterevalli), `aletler` (makas, el arabası, cımbız oynatılır), `gorev` (kayayı kaldırmak), `kapanis`
- **Hesap:** `Tahta`, 1/480 saniye, metre ve kilogram: `moment()` bölü `atalet()`. `KALAS` 25 kg, destek `H` 0,42 metre, tahtayı düzelten küçük etki `TOP` 12, sönüm `SON` 1,4 (Ay’da çekimin kareköküyle azalır). Baba 75, büyük çocuk 50, küçük çocuk 25, köpek 12,5, kaya 100.
- **Deneme alanı:** `yer` altı yükün yeri (sıra `SIRA`; -2,5 yerde bekler), `p` destek (ortadan en çok `pEn`: kısa tahtada 0,3, ortada 0,8, uzunda 1,2 metre), `boy` 0-2 (3, 4, 4,8 metre), `kutu` 0-2 (A 50, B 37,5, C 62,5 kg), `ay`. 2-4. sorular: üç kişiyle denge, destek ortada değilken denge, gizli kutu kimin kadar. Görevde baba, takoz ve Bırak yoktur, kaya sabittir. Sınanan yollar: destek yakın, büyük çocuk; uzun tahta, küçük çocuk tek başına; destek ortada, herkes ve kutu; iki çocuk ve köpek; kısa tahta, iki çocuk; yalnız kutu C.
- **Sadeleştirilen:** Gerçek tahterevalli eşitlikte de bir yana iner, bizimki yavaşça düzelir. Herkesin ağırlığı tek noktadadır.
- **Dikkat:**
  - `isinma` ve `etki` kendi `K` ve `son` değerleriyle kurulur.
  - `kilit: ['kaya']` kodda okunmaz: Kayayı `kaymaz()`, gizlenen babayı `gizli()` belirler.
  - Yükün hâli (`otur`, `elde`, `dus`, `don`, `asar`, `bekle`) değişince yer farkı `B.gec` ile eritilir, yük sıçramaz.
  - Sallanırken ayar değişince `S.hazir` denemeyi `devam` ile yeniden başlatır.
  - `oneAl` parmak altındaki öğenin yerini değiştirmez, yoksa öğe parmağını kaybeder.
  - `isinma`, `T.ciz` işlevini değiştirir: Aynı yere birçok işaret konur, numaralar yana açılır.
  - `ayni(V)`: Ekranın yönü değişmedikçe slaytların resmi baştan kurulmaz.
  - `A.az` iken kapakta ve kapanışta kimse itmez. Ses yok.
- **Sınama:** Yolları ve yetmeyen düzenleri, gizli kutuları, rastgele 700 düzeni ve canlı tahtada 160 hamleyi dener. Kapanış, `etki`, `ay` ve kıpırtı elle yürütülen saatle ölçülür; iki parmak ve `agirlik` denetimleri gerçek zamana bağlıdır.

### makine: Basit makineler
Küme: Kuvvet ve hareket. Süre: 48 dakika. Kısa ders: `makara`.

- **Fikir:** Basit makine kuvveti azaltır, karşılığında yolu uzatır. Kapak: "Ağır kovayı tek başına nasıl kaldırırsın?"
- **Ekranlar:**
  - `kapak` (tek ipe asılan çocuk kendisi kalkar), `isinma` (kovanın çıkacağı yer tahmin edilir), `dag` (kıvrılan yol, tanım)
  - `rampa` (dik ve uzun, sonra ayağı çekilir), `makara` (bir ve iki ip, sonra elle), `kare` (çekme x ip alanı), `ay` (aynı makara Ay’da)
  - `telefon` (makine kurulur), `vida` (kaleme sarılan kâğıt), `gorev`, `kapanis` (dört ip)
- **Hesap:** Kuvvet birimi bir çocuğun çekişidir (`GUC`). Kutu `KUTU` 1,4, taş `TASA` iki kutu kadardır; sürtünme `MU` kızakta 0,3, tekerlekte 0,03. `Makine` rampa boyunca net kuvveti 1/480 saniyelik adımla yürütür. `ipYolu` ipi ortak teğetlerden kurar, ipin boyu değişmez.
- **Deneme alanı:** `h` yükseklik 0,6-1,5, `a` taban 0,9-6 (metre), `n` kutu 1-4, `teker`, `ip` 1-4, `tas` 0-3, `cocuk` 0-4. 2-4. sorular: tek çocuk dört kutuyu çıkarsın, hiç çocuk olmasın, üç kutu en az iple çıksın. Görevde `n`, `cocuk`, `h` kilitli. Sınanan yollar: dört ip; üç ip ve tekerlek; iki ip, tekerlek ve uzun rampa (`a` 3,8); iki taş; taş ve tekerlek; üç ip ve `a` 6.
- **Sadeleştirilen:** İp ve makara ağırlıksız, sürtünmesizdir; taşın makarası frenlidir; dağ ölçeksizdir.
- **Dikkat:**
  - `enAz(h)` rampayı en çok 35 derecede tutar: `h` artınca `a` da büyür.
  - `n` ve `ip` düğmelerinin listesi boş sözle başlar, 0’a dönen değeri `S.degis` 1 yapar. `cocuk` ve `tas` listeleri "yok" ile başlar, orada 0 geçerlidir.
  - Taş iki ipe asılıdır: Ağırlığının yarısıyla çeker, yarı yol iner, yere değince bırakır.
  - `makara` ekranında ip başına yük `ASILI` 1,15’i geçince çocuk yükü kaldıramaz, kendisi asılı kalır.
  - `cocukYaz` çocuğu baştan kurmaz, yalnız değişen parçayı yazar.
  - Dik telefonda `rampa` ekranının tabanı en çok 4,7’dir: Üç kutu orada çıkmaz.
  - `A.az` iken kapak, `dag`, `vida` ve kapanış durur. Ses yok.
- **Sınama:** Rastgele makineleri yazılı formülle karşılaştırır; ip sayısını, ipin boyunu, makaranın dönüşünü çizimden okur. Elle uzatılan rampa gerçek saatle, en çok 12 saniye beklenir.

### salinim: Sarkaç ve yay
Küme: Kuvvet ve hareket. Süre: 47 dakika. Kısa dersler: `sarkac`, `yay`.

- **Fikir:** Sarkacın ritmini ipin boyu ve çekim, yayınkini yük ve sertlik belirler. Kapak: "Salıncakta ağır çocuk mu daha çabuk gidip gelir?"
- **Ekranlar:**
  - `kapak` (iki salıncak), `isinma` (dördüncü çizginin yeri tahmin edilir), `ritim` (sarkaçlı saat, tanım)
  - `ip`, `yay` (iki düzen ritmini kâğıda yazar, sonra elle), `hiz` (az ve çok çekilen, hız okları), `ay` (ikisi Ay’da)
  - `telefon` (iki düzen yan yana), `saat` (geri kalan saatin ağırlığı kaydırılır), `gorev`, `kapanis`
- **Hesap:** `Salinan` tam sarkaç denklemini ve doğrusal yayı 1/480 saniyelik adımla yürütür. Çekim 9,8, Mars’ta 3,69, Ay’da 1,62. Zaman gerçektir; yalnız `hiz` 0,42 hızda oynar, `saat` ekranının ibreleri hızlandırılmıştır.
- **Deneme alanı:** İki yan için `t` (0 sarkaç, 1 yay), `L` boy 0,2-1, `m` ağırlık 1-4, `c` çekiş 1-10 (sarkaçta 3 derecelik basamak); ortak `yer`, `sur`. 2-4. sorular: aynı ritim, biri bir gidip gelirken öteki iki kez, ağır ile hafif aynı ritim. Görevde `t0`, `t1`, `L0` kilitli. Sınanan yollar: yay 0,2; üç ağırlık ve 0,35; iki ağırlık ve 0,65; yalnız Mars. Ay, çekiş, mavinin ağırlığı tek başına yetmez.
- **Sadeleştirilen:** İp ve yay ağırlıksızdır, salıncak sürtünmesizdir. Yayın çekişi, halkalar ve kâğıt birbirine değmesin diye sınırlıdır.
- **Dikkat:**
  - `yayBoy` ile `ESNE`, görevin üç yolunda yayın ritmini 0,2 metrelik ipe tam eşitler. `ESNE` içindeki 1,017 payı 21 derece çekilmiş sarkaç içindir. İkisi değişirse çizgiler kayar.
  - `hiz` iki gidip gelmede bir, `saat` ibrenin her turunda yeniden eşlenir, küçük fark birikmesin diye.
  - `Ikili`, 4. ve 5. ekranın ve alanın ortağıdır.
  - `saat`: Topuz bırakılınca doğru giden saat, sarkacın o anki yerinden saymaya başlar (`DOGRU`): Ayar tutunca iki tık üst üste düşer.
  - Ses: `ritim` her geçişte `A.ses.tik(0)` çalar, on tıktan sonra kısılır, ekrandan çıkınca sayaç sıfırlanır. `saat` geri kalan saatte kalın, doğru giden saatte ince tıklar, on saniye sonra kısılır, topuz bırakılınca yeniden gürleşir.
  - `A.az` iken kapak, kapanış ve `ritim` durur, `ritim` tıklamaz; `saat` ilk Devam’a kadar durur.
- **Sınama:** Ritmi kuramla karşılaştırır, 48 uç kurulumda değme ve sıçrama arar, `hiz` ile `saat` ekranlarını elle ilerletilen saatle üç dakika yürütür. Ses sınanmaz.

## Enerji

### enerji: Potansiyel ve kinetik enerji
Küme: Enerji. Süre: 47 dakika. Kısa ders: `enerji`.

- **Fikir:** Potansiyel enerji azalırken kinetik enerji artar; sürtünme ve itme yoksa toplam değişmez. Kapak: "Kaykaycı kendini hiç itmeden nasıl hızlanır?"
- **Ekranlar:**
  - `kapak`, `isinma` (karşı yamaçta çıkılacak yer tahmin edilir), `kitap` (raftaki kitap, tanım)
  - `potansiyel` (kuma düşen toplar), `kinetik` (bloğu iten toplar; ikisi de sonra elle), `deney` (enerji sütunu), `ay` (iki pist)
  - `telefon` (pist kurulur), `durma` (sürtünme ve ısı), `tepe` (görev), `kapanis`
- **Hesap:** `Pist` sürati en çok 1 milisaniyelik adımda enerji farkından bulur; `MU` 0,06, çekim 9,8 ya da 1,62. Kum izi yükseklik x kütle, bloğun yolu sürat² x kütle ile orantılıdır. Zaman çarpanı `hiz` ekrana göre 0,7-1,1, alanda 1’dir.
- **Deneme alanı:** `D.yuk` beş yükseklik (0-3 metre, pist 15 metre), `D.x0` başlangıç, `D.a` [Çanta, Ay, Sürtünme, İtme]. İtme hep aynı enerjiyi verir (`ITIS`). 2-4. sorular: tepeyi geçemesin, döndüğü yer, Dünya’da geçemesin ama Ay’da geçsin. Görevde orta tepe kilitli. Sınanan yollar: itme; sol uç 3; yüksekten başlamak; birinci çukur 1,6. Derin çukur, çanta, Ay ve çantayla itme geçirmez.
- **Sadeleştirilen:** Kaykaycı yoldan havalanmaz, havanın direnci yoktur, kum izi düzenlidir, blok çok hafiftir.
- **Dikkat:**
  - `tezgah.js` kullanmaz: `araçlar: pist cizim alan` satırı bu üç dosyayı ekler, onları yalnız bu ders kullanır. Alanın HTML’i ders dosyasındadır.
  - Görev bağlantısının sonu `&tepe`dir. Bağlantı 23 hanedir, eski 17 haneli de okunur. Değerler bağlantıdaki yuvarlamayla koşar; bozulursa kıl payı geçilen pist arkadaşta başka sonuç verir.
  - `isinma` işaretleri `A.tahmin` ile değil kendi koduyla koyar; öğretmen resminde sabit piksele konur.
  - `A.az` iken kapak, kapanış ve açılış kıpırtısı durur. Ses yok.
- **Sınama:** Fareyle kurulan 24 kıl payı pisti yazısından yeniden açar; tutulan kaykaycının ve topun sıçramadığını, dokunma alanlarını ölçer. Denetimlerin çoğunda saati kendisi yürütür.

### donusum: Enerji dönüşümleri
Küme: Enerji. Süre: 48 dakika. Kısa ders: `zipla`.

- **Fikir:** Enerji yok olmaz, tür değiştirir; her adımda bir payı ısıya gider. Kapak: "Zıplayan topun enerjisi nereye gidiyor?"
- **Ekranlar:**
  - `kapak`, `isinma` (sekişin yeri tahmin edilir), `oyun` (telefonun içi, tanım)
  - `yay` (bir ve iki kat sıkışan yay), `sekis` (iki top; ikisi de sonra elle), `zincir` (su, çark, dinamo, ampul), `led` (ampul ile LED)
  - `telefon` (zincir kurulur), `durmaz` (birbirini besleyen motor ve dinamo), `gorev`, `kapanis`
- **Hesap:** `Film` seken topu kapalı formülle verir; kalan pay `TOP[].q` 0,82, 0,66, 0,54, 0 (kapaktaki top 0,74). `Yayli` 1/960 saniyelik adımla yürür, ilk uçuş 0,4 hızdadır. `Hat` 1/120 saniyelik adımla yürür: Çıkan enerji `PARCA[].al` payına 0,22 saniyede yaklaşır, kalanı ısıdır; pervanede rüzgârın yarısı yandan geçer. Şeridin genişliği bir saniyede geçen enerjidir.
- **Deneme alanı:** `k` kaynak 0-4, `g` güç 1-10, `p` beş yuvada parça (0 boş), `kes` kaynağı durdurur. 2-4. sorular: zili çal, suyu en ince şeritle kaynat, kaynak dursun ama lamba yansın. Görevde kaynak ve pompa kilitli. Sınanan yollar: panel ve motor; araya akü; ağaç ve çocuk; ağaç, çocuk, dinamo ve motor; panel, çaydanlık ve buhar çarkı. Tek parça yetmez.
- **Sadeleştirilen:** Topun kaybı hep ısı sayılır; kaynakların gücü eşittir; depolar birkaç saniye yeter; uymayan parçanın dağıttığı enerji kırmızı şeride girmez.
- **Dikkat:**
  - Bağlantı `PARCA` sırasını taşır: Yeni parça sona eklenir, `kod` içindeki üst sınır (14) ile rafın sırası `SIRA` da büyütülür. Raf 7 x 2 gözdür ve doludur, on beşinci parça yeni yerleşim ister.
  - `kes` bağlantıya yazılmaz. Zincir çalışırken değişebilir (`surdur`).
  - Raf açılınca 250 milisaniye seçim almaz, yoksa rafı açan dokunuş parça da seçer.
  - Dik telefonda `zincir` ekranının sonunda ısı ile ışık birleşmez.
  - `A.az` iken `oyun` durur, kapak ve kapanış son hâlini gösterir, `zincir` 8, `led` 6 saniyede donar.
  - Ses: `A.ses.oyun` bir kez çalar. `A.ses.zil` zilin her vuruşunda çalar, 3. saniyeden 5. saniyeye kadar kısılır, zincir değişince yeniden gürleşir.
- **Sınama:** 60 rastgele zinciri bağımsız verim tablosuyla karşılaştırır (parçaları adıyla bulur), dört ekran ölçüsünde rafı ve sürüklemeyi dener; bu bölüm gerçek saate bağlıdır.

## Madde, ısı ve atom

### yuzme: Yüzme ve batma
Küme: Madde, ısı ve atom. Süre: 48 dakika. Kısa dersler: `kutuk`, `yuzenbuz`.

- **Fikir:** Su bir cismi ağırlığı kadar itebilirse cisim yüzer, itemezse batar. Kapak: "Koca kütük yüzer, küçük çivi neden batar?"
- **Ekranlar:**
  - `kapak`, `isinma` (suyun geleceği yer kütükte tahmin edilir), `top` (bastırılan top, tanım)
  - `batan` (iki top, sonra elle), `yogunluk` (noktalı küpler, sonra boyu ve maddesi değişen bloklar), `oklar` (iple inen tahta ve tuğla), `yumurta` (tatlı ve tuzlu su)
  - `telefon` (gemi yapılır), `denizalti` (depo dolar, boşalır), `gorev`, `kapanis`
- **Hesap:** Kaldırma kuvveti, batan parçanın yerini aldığı suyun ağırlığıdır; adım 1/240 saniye. `MADDE`: tahta 0,6, buz 0,92, plastik 0,94, tuğla 1,8, demir 7,8. `SIVI`: tuzlu su 1,2, yağ 0,9, bal 1,4. Alanda ölçü metre ve tondur, geminin bir metrelik dilimi hesaplanır; ağızdan ve delikten giren su da hesaba girer.
- **Deneme alanı:** `en` 2-6, `boy` 0,6-2,1 (metre), `madde`, `kal` duvar, `sivi`, `n` kutu 0-6, `delik`, `ay`. 2-4. sorular: altı kutuya en küçük gemi, delik ama batmayan gemi, başka sıvıda aynı yere batmak. Görevde `madde` ve `n` kilitli. Sınanan yollar: `en` 5; `boy` 1,8; bal; 3,6 x 1,4; tuzlu su ve `en` 3,8; kalın duvar ve 6 x 2,1. Sınama altı yoldan en az beşinin tutmasını ister. Ay, kalın duvar ve delikle `en` 6 kurtarmaz.
- **Sadeleştirilen:** Gemi devrilmez, kutu kaymaz, su çabuk dolar, burun hesapta yoktur, kaplarda su az yükselir.
- **Dikkat:**
  - Hesap `KAL`, çizim daha kalın olan `KALC` ile yapılır.
  - `T.hazir` derste sarılıdır: Yüzerken değişen ayar denemeyi başa almaz, önceki yer soluk gemi olarak kalır.
  - `oklar` kuralı tuğla dibe varınca açılır (`sozler`).
  - Gemi durunca üç karede bir çizilir.
  - `A.az` iken çivi elde kalır, top basılı durur; kütük ile denizaltı yine hafifçe sallanır. Ses yok.
- **Sınama:** Rastgele gemileri Arşimet hesabıyla karşılaştırır, yüzerken 200 rastgele değişiklikte sıçrama arar. Kapaktaki çiviler 29 saniye gerçek saatle izlenir.

### basinc: Basınç
Küme: Madde, ısı ve atom. Süre: 47 dakika. Kısa dersler: `kar`, `baraj`.

- **Fikir:** Aynı kuvvet dar yere binince basınç büyür; sıvıda basıncı suyun çokluğu değil derinliği belirler. Kapak: "Kar ayakkabısı giyen neden kara gömülmez?"
- **Ekranlar:**
  - `kapak` (karda yürüyenler), `isinma` (ne kadar batacağı tahmin edilir, sonra atlayış), `civi` (düz ve ters çivi), `sunger` (yatık ve dik taş, sonra elle en ve yük)
  - `derin` (denize inen balon, sonra elle gezdirme), `sise` (üç tıpa), `gol` (göl ile ince boruda eş kapaklar)
  - `telefon` (fıskiye kurulur), `baraj` (dolan göl), `gorev`, `kapanis`
- **Hesap:** Delikte sürat kök(2 g d): `YER` 9,8, Ay’da `AYG` 1,62. Su saniyede 90 parçadır (`PAY` 1/90), adım 1/120 saniye; ölçü metredir, zaman gerçektir. Kar izi `IZ` 26 ve 5,2. Balonun hacmi 1 / (1 + derinlik x yoğunluk / 10,3); balon tahtada en çok 25, dik telefonda yaklaşık 20 metre iner.
- **Deneme alanı:** `su` boyu 0,4-1,9; `d` üç deliğin yeri 0,16-1,8; `a` açık tıpalar; `masa` 0,1-1; `bardak` 0,9-4,7; `kap` ince, orta, geniş; `ag` düz, eğik; `musluk` 0 azalır, 1 azalmaz; `ay`. 2-4. sorular: suyu bardağa düşür, iki su birden, üstteki su daha uzağa. Görevde `d`, `a`, `bardak` kilitli. Sınanan yollar: suyu ya da masayı yükseltmek, ağzı eğmek, bunların karışımları. Geniş kap, Ay ya da azalan su tek başına yetmez.
- **Sadeleştirilen:** Su yolda yavaşlamaz, sular birbirini saptırmaz. Kar sıkıştıkça sertleşmez. Balonun lastiği ve oklarda havanın basıncı yoktur.
- **Dikkat:**
  - `civi`: Tek uzun ok, dört kısa okun toplamına eş kalmalıdır.
  - `sise`: Masa (`MASA` 2,05) 0,75’in altına inerse ortadaki su alttakinin önüne geçer, başlık yanlış olur.
  - Bu dosyanın `ver` işlevi son değeri saklar; aynı özelliği başka yoldan değiştirme.
  - `T.degisti` yeniden yazılmıştır: Değişen ayar akan suyu kesmez.
  - Delikler birbirine `ARA` 0,56’dan yakın olamaz, `denetle` de buna bakar. Tıpaya dokunmak onu açar ya da kapatır, `ESIK` 14 pikselden çok çekmek deliği kaydırır.
  - `isinma` işaretleri `A.tahmin` ile değil kendi koduyla koyar.
  - Ses: `civi` ekranında `A.ses.tak` yalnız ilk dört vuruşta çalar; ekrana dönülünce yeniden sayılır, pencere boyu değişince sayılmaz.
  - `A.az` iken kapak, kapanış ve çekiç durur, çekiç ses çıkarmaz.
- **Sınama:** Suyun düştüğü yeri formülle karşılaştırır; okları, soruların yollarını, su akarken 125 rastgele değişikliği ve pencere değişince ayarın korunduğunu dener. Fare ve parmak bölümleri gerçek saatle yürür.

### tanecik: Isı ve tanecikler
Küme: Madde, ısı ve atom. Süre: 45 dakika. Kısa dersler: `buz`, `balon`, `boya`.

- **Fikir:** Isınan tanecik hızlanır, çarptığı yeri daha çok iter. Kapak: "Balon güneşte neden şişer?"
- **Ekranlar:**
  - `kapak` (güneşte şişen balon), `isinma` (şişedeki balon sıcak suya girer, boyu tahmin edilir), `bardak` (yayılan boya, büyüteç), `sicak` (soğuk ve sıcak kutu, sonra elle)
  - `hal` (eriyip dağılan katı, sonra elle), `vurus` (pistonu tutan vuruşlar, kilit), `dag` (kıyıda ve dağda balon)
  - `telefon` (pistonlu kutu), `kolonya` (uçan hızlı tanecikler), `gorev`, `kapanis`
- **Hesap:** `Gaz` esnek çarpışan yuvarlaklardır: Bir yönde hızın karesi ortalama `V2` 0,21 x sıcaklık / kütledir, yarıçap `YR` 0,038, kutunun boyu 1. `Yigin` birbirini çeken taneciklerdir (Lennard-Jones, adım 0,01): `hal` 50, `kolonya` 33, `bardak` büyüteci 80 tanecik. Piston durum denkleminden yürür (`itis`); yükler `V2` biriminde `HAVA` 43, `PIST` 6,4, `TASY` 12,9. Dağda basınç `DAGP` 0,55.
- **Deneme alanı:** `isi` 0 buz, 3 oda, 10 alev; `t` dört taş; `n` kutudaki tanecik 10-34 (kalanı pompada); `tur` hafif, ağır, karışık; `dag`; `kl` kilit; `h` kilitli pistonun yeri; `cizgi` 0,2-1. Alan hep canlıdır (`bas: null`). 2-4. sorular: piston çizgiye gelsin, ısıt ama yükselmesin, tanecik ekle ama yükselmesin. Görevde `t`, `cizgi` kilitli. Sınanan yollar: alev; pompa; biraz alev ve biraz pompa; dağ ve alev; dağ ve pompa; ağır tanecik ve alev; elle kaldırıp kilitlemek. Yalnız dağ, yalnız ağır tanecik ya da yalnız kilit yetmez.
- **Sadeleştirilen:** Tanecikler az, büyük, yavaş ve düzlemdedir. Kutu hep ocağın sıcaklığına döner. Buz ucu gerçek buzdan çok soğuktur. Kapak abartılıdır, boya hızlıdır.
- **Dikkat:**
  - Piston tek tek vuruşlarla değil ortalama itişle yürür, yoksa titrer.
  - Soluk dış tanecikler gösterimdir, yükleri hesapta zaten vardır.
  - `Yigin` içine `Math.cos` ya da `Math.log` koyma: Her tarayıcıda aynı sonuç dört işlem ve karekökten gelir.
  - Boya ayrı bir `<canvas>` üstündedir, yerini `boy` hesaplar.
  - `kolonya`: Sütun yalnız tanecik uçunca iner. `TUR` 27 saniyede yeni damla düşer.
  - `A.az` iken kapak ve kapanış durur, `kolonya` ekranına yeni damla düşmez. Ses yok.
- **Sınama:** Pistonun yerini, ölçülen itişin yüke eşitliğini, 160 rastgele değişikliği, hâlleri ve kolonyanın beş dakikasını hesapla dener. `dag` ve `vurus` gerçek saatle, 20-25 saniyeye kadar beklenir.

### isi: Isı ve sıcaklık
Küme: Madde, ısı ve atom. Süre: 47 dakika. Kısa dersler: `karisim`, `demir`.

- **Fikir:** Isı sıcaktan soğuğa akar, ne kadar çabuk aktığını madde belirler. Kapak: "Demir neden tahtadan daha soğuk gelir?"
- **Ekranlar:**
  - `kapak` (tahta ve demir direk), `isinma` (termometrenin duracağı yer tahmin edilir, bölme kalkar), `battaniye` (kaçan ısı), `bolme` (demir bölmeden akan ısı, sonra elle)
  - `ocak` (az su, çok su), `kasik` (hangi yağ düşer), `el` (ölç, dokun), `kopuk` (masada ve köpükte bardak)
  - `telefon` (ev kurulur), `dolap` (buzdolabı), `gorev`, `kapanis`
- **Hesap:** `Ev` ısı dengesidir: duvar ve çatı `ALAN` 40 m², `KAT` 8 kat, 20 saniyelik geriye doğru adım (`coz`); soba birimi `OCAK` 400 W, insan `ADAM` 100 W, `CAM` 5,7 ve 2,8. Akşam 20 derecede başlar, 12 saatlik gece 15 saniyede geçer. Kaşıkta ısı denklemi 170 kat hızlıdır, yağ `ERI` 0,2’de erir. Köpükteki akış 12 kat yavaştır.
- **Deneme alanı:** `duvar` tuğla, tahta, köpük, demir; `kal` 4-40 cm; `pen` pencere 0-10 (bir basamak 0,6 m²); `cam` tek, çift; `soba` 0-10; `dis` -20 ile 38; `insan` 0-5; `cizgi` 0-40 derece. 2-4. sorular: ev sabah çizgide olsun, sobasız ısınsın, dışarısı sıcakken ev serin kalsın. Görevde `soba`, `dis`, `cizgi` kilitli. Sınama dokuz yolu 1,5 derece payla kanıtlar: çeşitli tahta duvarlar, ince köpükle küçük pencere, kalın köpükle büyük pencere, en kalın tuğlayla kapalı pencere ve beş insan.
- **Sadeleştirilen:** Yerden ve kapıdan ısı kaçmaz, hava değişmez, dışarının sıcaklığı sabittir. Kaplara ve havaya giden ısı sayılmaz; yalnız `kasik` havaya kaçan ısıyı hesaplar. Köpüğün oranı temsilidir.
- **Dikkat:**
  - Hazır ev bilerek tahtadır: Tuğlada pencere, cam ve insan neredeyse etkisizdir.
  - Kırmızı yalnız akan ısıdır, sıcak olan pembedir.
  - `yaz` son değeri saklar; aynı özelliği `ver` ile değiştirme.
  - `T.degisti` yeniden yazılmıştır: Değişen ayar geceyi başa almaz.
  - `ocak`: Az su, ateş sönmeden kaynar; üç kat oranı yalnız ondan öncesi için doğrudur.
  - `kopuk` 13. saniyede bilerek durur.
  - `data-resimjs` bazı ekranları numarayla açar (`Sunum.git(5,1)`): Sıra değişirse öğretmen sayfasının resmi yanlış ekrandan çıkar.
  - `A.az` iken alev, buhar, duman ve kar durur, kapaktaki çocuk kıpırdamaz. Ses yok.
- **Sınama:** `Ev` ile `Sap` işlevlerini elle yapılan hesapla karşılaştırır; 40 geceyi ekranda, 600’ünü yalnız hesapta rastgele değiştirir. Kavram ekranlarını `A.isi` işlevlerinden okur; `bolme` ve `kasik` gerçek saatle, 20-25 saniyeye kadar beklenir.

### atom: Atomun yapısı
Küme: Madde, ısı ve atom. Süre: 48 dakika. Kısa dersler: `altin`, `kutu`.

- **Fikir:** Elementi çekirdekteki proton sayısı belirler. Kapak: "Altını altın yapan nedir?"
- **Ekranlar:**
  - `kapak` (eşyalarda gezen büyüteç), `isinma` (atoma yollanan 37 parçacığın yolu tahmin edilir), `stadyum` (ortadaki topun boyu), `proton` (proton eklenir, ad değişir)
  - `notron` (terazi), `elektron` (levhalardan geçen atom), `cekirdek` (iten ve tutan kuvvet), `altin` (üç altından birer parça)
  - `telefon` (atom kurulur, yollanır), `kursun` (üç proton çıkarılır), `gorev`, `kapanis`
- **Hesap:** Çekirdek tablosu gerçektir: `BAG` bir arada duran, `KAR` kararlı nötron sayılarıdır. Uçuşta ivme `KUVVET` 4,6 x `GUC` (0, 1, 2,5) x yük / kütledir, adım 1/480; yol `YOL` 10, levhalar ortadan `YARI` 3 birim uzaktadır. Kararsız çekirdek 0,45-1,35 saniyede değişir (`sure`). `isinma` ekranında itiş uzaklığın karesiyle azalır (`ITER`). Terazide elektronun kütlesi protonun 1/1836’sıdır.
- **Deneme alanı:** `p` 1-18; `n` 0-22; `e` 0-19; `v` hız 2-8; `guc` kapalı, zayıf, güçlü; `ters`; `hedef` -2,4 ile 2,4. 2-4. sorular: hedefe varsın, adı değişsin ama aynı yere varsın, yolda başka elemente dönüşsün. Görevde `p`, `hedef` kilitli. Sınama 0,45 birim payla altı yolu kanıtlar: elektron ekleyip yavaş yollamak ya da levhayı güçlendirmek, elektron alıp levhayı ters çevirmek, ağır karbon.
- **Sadeleştirilen:** Çekirdek çok büyük, atomlar eş boydadır. Süreler birkaç saniyeye sığdırılmıştır, ağırlık yolu bükmez. `cekirdek` okları ölçekli değildir.
- **Dikkat:**
  - `T.D` hep olabilecek bir atomdur; dağılmamış hâli `at.ham` taşır. Olmayacak çekirdek `BEKLE` 5, fazla elektron `BEKLE_E` 1,6 saniye titrer. Helyuma tek proton ya da nötron tutunmaz, bekleme ikincisini ekletmek içindir.
  - `degistir` işlevinin son değişkeni (`notron` ekranında `ad`, görevde `p`) yasak hamleyi engeller, `sinirYaz` düğmeyi söndürür.
  - Yörünge çizme: Elektron belirip söner. Yük işareti proton sanılmasın diye yuvarlak değildir.
  - `altin` ve `kursun` ekranlarında elektronlar ayrı svg katındadır (`ikinciKat`), yoksa yüzlerce top yeniden boyanır.
  - `Z6`, `esya` içinde `Z` örtüldüğü için vardır. Dik telefonda kapakta kalem yoktur.
  - `isinma` işaretleri `A.tahmin` ile değil kendi koduyla koyar.
  - `A.az` iken `elektron` ekranının ilk parçasında yüksüz atom bir kez geçer. Ses yok, css dosyası da yok.
- **Sınama:** Tabloyu, uçuşu, görevde 260, alanda 360 rastgele hamleyi, çekirdek titrerken yollamayı dener. `cekirdek` 5, az hareket 8,5 saniye gerçek saatle ölçülür.

## Ses ve ışık

### dalga: Ses ve dalgalar
Küme: Ses ve ışık. Süre: 48 dakika. Kısa dersler: `ses`, `uzayses`, `yarasa`.

- **Fikir:** Dalgada madde yerinde kalır, titreşim ilerler. Kapak: "Davulun sesi kulağına nasıl gelir?"
- **Ekranlar:**
  - `kapak` (davul, geç zıplayan çocuk), `isinma` (boncuğun yeri tahmin edilir, tek dalga), `bogaz` (titreşen boğaz), `tel` (uzun ve kısa tel, sonra elle)
  - `gur` (az ve çok çekilen tel), `hava` (davuldan kulağa tanecikler), `ay` (aynı davul Ay’da)
  - `telefon` (ip), `yarasa` (yankı), `gorev`, `kapanis`
- **Hesap:** İp dalga denklemidir (`Ip`): `N` 360 parça, `ADIM` 1/960, sürat `C0` 0,62 x gerginlik / kök(ağırlık), ağırlıklar `AGIR` 0,4, 1, 4. Gerginlik düğmenin sayısı değil `gergin(D)` değeridir: 0,5 + `ger` x 0,1. Tel 18 titreşimin toplamıdır (`Tel`), sıklığı kök(yük) / boy ile orantılıdır; `tel` ekranında görüntüsü `GOR` 1,3, sesi `HZ` 165 hertz, `gur` ekranında 1,9 ve 220. Hava, yan yana yaylarla bağlı 100 noktadır (`Hava`). Yarasanın sesi, çıktığı noktadan sabit süratle (`Q.c`) büyüyen bir halkadır; dönen ses halkanın duvara göre ayna görüntüsüdür. Ses duvara gidip yarasanın o anki yerine dönünce duyulur: Yarasa yaklaştıkça dönüş yaklaşık 2,5 saniyeden 1,2 saniyeye iner.
- **Deneme alanı:** `sik`, `buy`, `ger` 0-10; `kal` dört parçanın kalınlığı 0-2; `uc` bağlı, serbest, yok; `sur` tek, sürekli; `boncuk` 0,05-1. `don` (Dondur) bağlantıya yazılmaz. 2-4. sorular: dalga daha çabuk varsın, tam üç tepe olsun, ip sallanırken boncuk oynamasın. Görevde `sik` kilitli, elle sallama da kapalı. Sınanan yollar: en gevşek ip; dört kalın parça; iki ya da üç kalın parçayla biraz gevşek ip. Büyük sallamak yetmez.
- **Sadeleştirilen:** Her şey ağır çekimdir. Tanecikler az ve sakindir, ip sarkmaz. Mağara duvarı düz sayılır; yarasa sese göre gerçektekinden çok hızlı uçar. Sürekli sallarken ip taşacaksa el kendiliğinden küçük sallar (`kazanc`).
- **Dikkat:**
  - Hesabı `N` ile `ADIM` birlikte kararlı tutar, birini tek başına değiştirme.
  - `birak.onclick` yeniden yazılmıştır: Tek dalgada her basış dalga yollar. 220 milisaniyeden sık basış ve elin 2,5 saniyeden çok işi birikmişken (`sirada()`) gelen basış sayılmaz.
  - Gri ip ile yenisinin tepeleri elden birlikte ayrılır, yoksa hızlı sallayan öne geçmiş görünür.
  - Kareler 1,5 saniye kesilirse ip sıfırlanır.
  - Tellerin sesi: `A.ses.tel`, `tel` ekranında tele dokununca, `gur` ekranında çekilen tel bırakılınca çalar.
  - Davulun sesi: `A.ses.vur` vuruşta değil dinleyen duyunca çalar; kapak ve kapanışta iki kez, `hava` ile `ay` ekranında yalnız ilk turda.
  - Yarasanın sesi: `A.ses.cik` yalnız ilk gidiş dönüşte çalar.
  - İpin sesi: Tek dalgada ve elle sallarken `nota`, süreklide `surekli`. Sürekli ses 3 saniye sonra kısılmaya başlar, 5. saniyede üçte bire yakın iner; `sik` ya da `buy` değişince yeniden gürleşir. Gerginlik ve kalınlık sesi bilerek değiştirmez. Görev `ses: 0` ile sessizdir.
  - `A.az` iken kapak ve kapanış durur ve sessizdir, `bogaz` kıpırdamaz.
- **Sınama:** Sürati, yansımanın yönünü, 27 rastgele ipi, art arda basışı ve ses motoru yokken çalışmayı dener. Görevde ortalama 3,6-5,4 tepeyi kabul eder. `hava`, `yarasa` ve ses bölümleri gerçek saatle yürür.

### golge: Işık ve gölge
Küme: Ses ve ışık. Süre: 47 dakika. Kısa ders: `golge`.

- **Fikir:** Işık düz gider; gölge, ışığın varamadığı yerdir. Kapak: "Gölge neden uzayıp kısalır?"
- **Ekranlar:** `kapak` sokak lambası altında yürüyen çocuk; `isinma` lamba kediye yaklaşır, duvara tahmin; `karanlik` lamba yanınca gölge belirir. `uzaklik` kuklalar raylarda kayar; `gunes` Güneş gezdirilir; `isinlar` yandan bakış, lamba gezdirilir; `iki` ikinci lamba. `telefon`; `saat` çubuk ve yedi taş; `gorev`; `kapanis`.
- **Hesap:** Biçimin her noktasından geçen ışın duvara, yere ya da arkadaki kuklaya uzatılır (`duvara`, `yere`, `karta`). Tiyatroyu `Isik` tuvale çizer: Lamba küredir (`CAP` 0,012, 0,1, 0,24 metre), örnek noktalarının gölgeleri ortalanır. Alanın eni 12,4 metredir (`EN`). Güneş’in yolu 39. enlemde 21 Mart ya da 23 Eylül içindir (`golgeV`).
- **Deneme alanı:** `kx`, `kz`, `ka` (üç kuklanın yeri, duvardan uzaklığı, dönüklüğü), `lx`, `lz`, `ly` (iki lamba), `boy`, `lamba` (sönük, bir, iki), `isin`, `sak` (kuklaları gizler). Alan hep canlıdır. Sorular: dev fare, iki kukladan tek hayvan, kuşun gölgesini yok etmek, kim nerede. Görevde yalnız kedi vardır, yeri kilitlidir, dönebilir. Sınanan yollar: lambayı uzağa ve sola çekmek; kediyi çevirip lambayı yakında tutmak; lambayı yükseltmek; kedinin arkasını döndürüp lambayı en uzağa çekmek.
- **Sadeleştirilen:** Işık uzaklıkla azalmaz, seken ışık her yerde aynıdır, kuklalar kâğıt gibi incedir, birbirlerine düşen gölge hep keskindir.
- **Dikkat:** Işığı etkileyen yeni değişken `cizim` içindeki `imza`ya da girmelidir, yoksa tuval yenilenmez. Hareketteki hesap kabadır (`INCELIK`), durunca `incele` onu karelere bölerek inceltir. Halkaların dönüş yönü bilerek düzeltilir: Aynı yön birleşir, ters yön göz deliğini açar. `sirala` tutulan öğeyi yerinden sökmez. Ufuk bilerek başın ya da çubuğun tepesinin hizasındadır: Güneş, tepe ve gölgenin ucu bir doğruda kalır. `A.az` kapağı ve kapanışı durdurur, `saat` yürür. Küçük ekranda düğmeler sağdadır (`golge.css`). Ses yok.
- **Sınama:** Tuvalin pikselleri bağımsız ışın hesabıyla karşılaştırılır; soruların yolları, iç içe geçme ve tutamakların binmesi de denetlenir. "ışık hesabı: kaba kare inceye yakın ve ucuz" denetimi milisaniye karşılaştırır, meşgul bilgisayarda kalabilir.

### isik: Işık ve renk
Küme: Ses ve ışık. Süre: 47 dakika. Kısa dersler: `elma`, `prizma`.

- **Fikir:** Yüzey ışığın bir bölümünü geri yollar, göze hangisi gelirse o rengi görürüz. Kapak: "Kırmızı elma yeşil ışıkta ne renk görünür?"
- **Ekranlar:** `kapak` üç lamba, renkli gölgeler; `isinma` renk şeridine tahmin, ışık yeşile döner; `karanlik` ışık söner, sonra lambadan göze yolu çizilir. `karisim` üç ışık lekesi sürüklenir; `yuzey` iki yüzeyin boyası ve ışıklar değişir; `prizma` elma renklerde gezdirilir; `tekrenk` yalnız kırmızı ışık. `telefon`; `televizyon` büyüteçle üç renkli kutular; `gorev`; `kapanis`.
- **Hesap:** `isikta`: boya x ışık + `KARA`, doğrusal ışıkta; en son ekran koduna çevrilir (`g8`). `aydinlat` gölgeyi L / (L - d) kat büyütür (L: `UZAK`, 3,2 metre) ve yalnız o lambanın kanalını karartır. `Demet` 80 dalga boyunu Snell yasasıyla ayrı izler.
- **Deneme alanı:** Sahne 10 metre. `g` (üç güç, 0-10), `x` (lambaların yeri), `ox`, `od` (oyuncunun yeri, perdeden uzaklığı), `perde`, `tisort`, `sapka` (yedi boya), `on` (boş, kedi, çiçek, elma), `cx`, `cd` (öndekinin yeri). Sorular: sarı perde; şapka ile tişört aynı; siyah tişört; tişörtün boyası ne? Görevde mavi lamba kilitlidir (`g2`, `x2`), yeşil kapalı başlar. Yalnız yeşili açmak yetmez. Sınanan yollar: ayrıca lambaların yerini değiştirmek, oyuncuyu öne çekmek, öne kedi, çiçek ya da elma koymak.
- **Sadeleştirilen:** Lambalar katıksızdır, perdeyi eşit aydınlatır; yüzeyler birbirini aydınlatmaz. Renklerin açılması büyütülmüştür (`ac`), karanlıkta çok az ışık kalır.
- **Dikkat:** Gölgenin "darken" ile çizilmesi iki koşula dayanır: Her lamba tek kanaldır, `KARA` her yüzeyde aynıdır. Prizmadaki elma dalga boyuyla hesaplanır (`YANSITAN`), bu yüzden gökkuşağının sarısında kararır; `karisim`deki sarı ise kırmızı ile yeşildir. `#010101` ve `#020202` renk değil, tişört ile şapkanın imidir. Düğmelerde bu ikisinin rengi bilerek yazmaz, son soru buna dayanır. Lambalardaki K, Y, M harflerini kaldırma, renk ayırmakta zorlanan çocuk içindir. `A.az`: Kapak durur, kapanış yeşil ışıkta kalır. Ses yok.
- **Sınama:** Perdenin ve tişörtün pikselleri bağımsız ışın hesabından en çok 3/255 ayrılabilir; lambaların iç içe girmemesi, bozuk bağlantının reddi ve elmanın prizmada nerede parladığı da denetlenir.

### kirilma: Işığın kırılması
Küme: Ses ve ışık. Süre: 47 dakika. Kısa ders: `cubuk`.

- **Fikir:** Işık başka maddeye eğik girerken yön değiştirir, göz onu dümdüz gelmiş sanır. Kapak: "Suya giren çubuk neden kırık görünür?"
- **Ekranlar:** `kapak` suya girip çıkan çubuk; `isinma` ışık dipte nereye değer, tahmin; `havuz` görünen dip mor noktalarla. `aci` iki fener çevrilir; `madde` fener ve madde değişir; `goz` su dolunca para görünür; `ters` sudaki ışık sonunda geri yansır. `telefon`; `asfalt` serap; `gorev`; `kapanis`.
- **Hesap:** `gecis` Snell yasasını, tam yansımayı ve geri dönen payı (Fresnel) verir; `izle` dalları izler, toplam 160 parçada durur. İndisler `MADDE` içindedir: hava 1, su 1,33, yağ 1,47, cam 1,52, elmas 2,42. Işığın hızı gösterim içindir, oranı gerçektir: Benekler elmasta sıklaşır.
- **Deneme alanı:** Kap 18’e 4,8 birim. `kat` (dört madde), `sin` (üç sınır), `fx`, `fy`, `fa` (fener), `inci` (üç istiridye), `cam` (yok, blok, üçgen, top), `cx`, `cy`, `ca`, `isin` (1 ya da 3), `f` (açık, kapalı). Sorular: bir inci, üç inci birden, seke seke, nereye değer. Görevde fener, istiridye ve ışın sayısı kilitlidir. Sınanan yollar: üstte iki elmas; elmas, yağ, yağ, su; kalın tek elmas ile cam; cam üçgen, top ya da blok. Tek katmanın maddesi ya da yalnız kalınlıklar yetmez.
- **Sadeleştirilen:** Işık renklerine ayrılmaz, yolda sönmez; katmanlar karışmaz; fener camın içinde de durabilir. Serapta bükülme çok büyütülmüştür.
- **Dikkat:** Feneri, cam parçaları ve istiridyeleri oynatan hamle `dene` ile yapılır: Sonuç alana sığmazsa durum geri alınır; `D`’ye doğrudan yazma. Katman sınırını `sinKoy` yazar, her katmana en az `INCE` (0,7) kalınlık bırakır. Fener yüzeyi geçerken ışık iki başlangıçtan ağırlıkla çıkar, zayıf dal yavaşça silinir (`gor`): Yol birden değişmesin diye. `goz` su dökülürken ilk Devam’ı bilerek yutar. `ters` sonda geri yansımada kalır, başa dönmez. Yağdaki cam bilerek neredeyse görünmezdir. Fener söndürülünce eski iz de silinir, yoksa ipucu kalır. `A.kirilma` sınamanın kapısıdır. `A.az`: Benekler ve kapak durur, alandaki ışık bir anda çizilir. Ses yok.
- **Sınama:** Yasalar, 1500 rastgele kap, görev yollarının elin titremesine dayanması, sürükleme ve cümlelerin hareketten sonra açılması denetlenir. Rastgele sayılar tohumludur; gösterilen deneyler gerçek zamanda beklenir.

### mercek: Ayna ve mercek
Küme: Ses ve ışık. Süre: 46 dakika. Kısa dersler: `ayna`, `kasik`, `buyutec`, `gozluk`.

- **Fikir:** Aynadan seken ya da camda bükülen ışınlar bir yerde buluşur, sonra çaprazlaşır. Kapak: "Kaşığa bakınca neden baş aşağısın?"
- **Ekranlar:** `kapak` dönen kaşık; `isinma` seken ışığa duvarda tahmin; `sen` aynadaki görüntünün yeri. `ayna` fener ve ayna çevrilir; `mercek` cam şişirilir, inceltilir; `odak` kâğıt uzaklaşır, benekler yer değiştirir; `su` aynı mercek suda. `telefon`; `kasik` çukur ve tümsek yüz; `gozluk` cam biçimlendirilir; `gorev`; `kapanis`.
- **Hesap:** `izle`: aynada geliş açısı dönüş açısına eşit, camda Snell ve tam yansıma (`CAM` 1,5, `SUDA` 1,33), en çok 60 adım. Ayna kesiti parabol, mercek yüzeyi `KM` ile biçilmiştir: Paralel ışınlar tek noktada buluşur.
- **Deneme alanı:** Masa 21’e 8 birim. `m`, `x`, `y`, `a`, `b`: altı parçanın masada oluşu, yeri, açısı, bükümü (-1 ile 1); üç ayna, iki mercek, bir cam küp. `isik`, `n` (1, 3, 5 ışın), `su`; fener `fx`, `fy`, `fa`; duvar `dx`, `dy`, `da`; iki çiçek `cx`, `cy`. Sorular: iki çiçek birden, hepsi tek çiçekte, en uzun yol, nereye varır. Görevde fener, duvar ve çiçek kilitlidir, tek çiçek vardır (`tek`). Sınanan yollar: iki ayna; mercek ve ayna; iki mercek; prizma ve ayna; mercek ve prizma; tek cam küp.
- **Sadeleştirilen:** Camdan geri seken ışık çizilmez, ışık sönmez ve renklere ayrılmaz, mercekler kusursuzdur. `ayna` ekranında geri dönen ışın gidenin yanına kaydırılır.
- **Dikkat:** Nesneler sıra numarasıyla bilinir (0-2 ayna, 3-4 mercek, 5 küp, 6 fener, 7 duvar, 8-9 çiçek). Yolu ölçen sarı sütun yalnız dördüncü soruda açılır (`T.soru` içinde `n === 3`): Soruların sırası değişirse o da değişmelidir. Çarpışma dairelerle hesaplanır; parçanın biçimi değişirse `daireler` de değişmelidir. Her nesnenin kendi tutuluşu vardır (`elde`), iki parmak iki şeyi taşır. `odak`ta başlık sonucu söylediği için hareket bitince değişir. `kasik`taki yüzün yeri ve boyu ışınlardan gelir, elle yerleştirme. Raf, alan yüksekse masanın altına iner (`G.alt`). `A.az`: Kaşık ve benekler durur. Ses yok.
- **Sınama:** Yasalar, odaklar, görev yollarının küçük kaymaya dayanması, hiçbir parçanın boşuna olmaması, parmakla ve iki parmakla taşıma denetlenir. `Math.random` tohumsuzdur, sayılar her çalıştırmada biraz oynar; birçok bölüm gerçek zamanda bekler.

## Elektrik ve mıknatıs

### duragan: Durgun elektrik
Küme: Elektrik ve mıknatıs. Süre: 48 dakika. Kısa ders: `duvar`.

- **Fikir:** Eksi yükler yer değiştirir; aynı yükler iter, zıt yükler çeker. Kapak: "Balon duvara neden yapışır?"
- **Ekranlar:** `kapak` balon saça sürtülür, duvara konur; `isinma` ovulan balonların yerine tahmin; `kapi` kıvılcım, Devam yükleri gösterir. `surtme` balonla saç kaldırılır; `toplar` askılar çekilir, yük eklenir; `duvar` yüksüz duvar da çeker; `yagmur` kuru ve nemli oda. `telefon`; `yildirim` bulutun içi; `gorev`; `kapanis`.
- **Hesap:** Masada `kuvvet`: Coulomb (`GUC` 8) ve topun içinde kayan yükün çekmesi (`ALF`); hız Verlet, adım 1/480 saniye (`ADIM`). `isinma` ile `toplar` `ikiTop`’u saniyede 960 adımla yürütür. Saç 22 teldir, her tel ayrı bir Verlet zinciridir. `kapi` ve `yildirim` yalnız zamanın işlevidir.
- **Deneme alanı:** Masa 14’e 5 birim. `bx`, `by`, `top` (yüksüz, artı, eksi), `ax`, `ay` (atış), `yt`, `yx`, `yy` (altı yuva; 0 boş, 1 artı, 2 eksi), `duvar` (yok, kısa, uzun), `dx`, `dy`, `da`, `kale`, `masa` (kaygan, keçeli), `ok` (kuvvet okları). "Bırak" ile başlar, yükler oyun sürerken de taşınır. Sorular: atmadan gol, duvarın arkasından, çevresinde dönmek, nereye gider. Görevde top, atış, duvar ve kale kilitlidir. Sınanan yollar: hazır eksiye bir artı; üç eksi; bir eksi, iki artı; keçeli masada iki eksi, bir artı ya da üç eksi; topu eksiyle gütmek.
- **Sadeleştirilen:** Yük sayıları temsilîdir, duvardaki ve ağaçtaki kayma büyütülmüştür, masadaki yükler çakılıdır. Saçı ve duvardaki balonu çeken kuvvet göze göre seçildi.
- **Dikkat:** `surtme`de yük sayısı korunmalıdır (saçta 6 artı 6 eksi, balonda 2 artı 2 eksi; 4 eksi geçer). `isinma`da balonlar bırakılınca bir süre ağır sönümlenir, yoksa eldiven inerken savrulurlar. `duvar`da erken basılan Özetle, sonucu balon değince yazar. `A.sar` ve `A.olc` sınamanın, `A.sar` ayrıca öğretmen resimlerinin kapısıdır. Ses: `kapi` kıvılcımında `A.ses.tik`, `yildirim` çakışından 0,25 saniye sonra `A.ses.gok`; `say` ikişer kezle sınırlar, Devam sayacı sıfırlar. Ekran değişince ses susar. `yagmur`da eksinin balondan suya kayışını `akan` çizer. `A.az`: Kapak ve kapanış durur; `kapi` ile `yildirim` kendiliğinden oynamaz, Devam bir tur oynatır.
- **Sınama:** Topun yolu bağımsız Runge Kutta hesabıyla karşılaştırılır; görev ve soruların yolları, beş ekranda parmak ve fare, 220 rastgele hamle, saçın sıçramaması denetlenir. Slaytların zamanı çoğunlukla `A.sar` ile ilerletilir.

### devre: Elektrik devreleri
Küme: Elektrik ve mıknatıs. Süre: 48 dakika. Kısa dersler: `ampul`, `tel`, `ampuller`.

- **Fikir:** Akım yalnız kapalı bir yolda dolaşır; kendi yolu olan ampul, öteki sökülünce de yanar. Kapak: "Bir ampul sökülünce evdeki ötekiler neden sönmüyor?"
- **Ekranlar:** `kapak` ampul sökülür, takılır; `isinma` telin yeri işaretlenir; `dugme` anahtar, telin içi; `pil` pil ve ampul sayısı; `yollar` ampul sökülür; `sutun` iki kapı yükleri sayar; `uzun` kısa ve upuzun ince tel; `telefon` pano; `ev` lambalar ve sigorta; `gorev`; `kapanis`.
- **Hesap:** `coz()` düğüm denklemlerini Gauss yok etmesiyle çözer. Pil `V0` 1,5 volt, içi `IC` 0,15 ohm; `DEG`: ampul ve pervane 10, uzun tel 20 ohm. Akımın birimi `I1` (bir pil, bir ampul). `parlak(i)` akımın 0,9’uncu kuvveti; nokta sürati `akis(i)` 6’da doyar; `SICAK` (3 amper) aşılınca pil kızarır.
- **Deneme alanı:** Hep canlıdır (`bas: null`). `k`: 17 aralık (0-8 yatay, 9-16 dik), her biri 0-9: boş, tel, ampul, sökük, pil, ters pil, kapalı, açık anahtar, uzun tel, pervane. Sorular: iki ampul; biri sönük; iki anahtar; arkadaşına kur. Görevde `k13` pili kilitli; merdiven, üst üste ayrı yollar, iki ya da üç ayrı pilli devre çözer.
- **Sadeleştirilen:** Direnç sabit, pil bitmez, ampul patlamaz, ısınma hızlı, nokta sürati sınırlı; evde akım tek yönlü.
- **Dikkat:** Noktalar eksi uçtan artı uca gider. `duran()` ve `ayni()` ekran ölçüsü değişince kurulanı korur. `kapilar()` kapıları nokta aralığının tam katına koyar; sütunlar böyle eşit dolar. `ev` ekranının kaynağı resmin dışında gizlidir. Bağlantıyla gelen devre sönük açılır (`bekle`), Yak ile yanar; kolu kalkık anahtar akımı zaten kesiyorsa Yak çıkmaz. Ses yalnız `ev` ekranında, sigorta atınca: `A.ses.tik(0, .9)`; Devam ile girilince 1,6 saniye sonra kendiliğinden atar. `A.az` yalnız kapağı ve kapanışı durdurur. Telefonda çift devreler alt alta.
- **Sınama:** 1500 rastgele devrenin düğüm, güç ve gerilimi; dolu panoda binişme; parmakla sürükleme. Parçaları renginden bulur; sigortayı gerçek saatle bekler.

### miknatis: Mıknatıs ve elektrik
Küme: Elektrik ve mıknatıs. Süre: 48 dakika. Kısa ders: `dinamo`.

- **Fikir:** Bobinden geçen manyetik alan değişirken akım oluşur; duran mıknatıs ampulü yakmaz. Kapak: "Bisikletin lambası pilsiz nasıl yanar?"
- **Ekranlar:** `kapak` bisiklet; `isinma` rayda durak işaretlenir; `atas` havada duran ataş, pusulalar; `sarim` sarım, pil, çubuk; `ibre` mıknatıs elle oynatılır; `cizgiler` alan sütunu ve ampul; `bobin` bobin gider, sonra birlikte; `telefon` santral; `sehir` üç santral açılır kapanır; `gorev`; `kapanis`.
- **Hesap:** Mıknatıs iki kutuptur; `aki(z, r, H)` halkadan geçen alandır (0-2), akım onun saniyedeki değişimidir. Ataş `tutar()`: sarım (`SARIM` 4, 8, 12) çarpı pil bölü 2,7, tahtada onda biri, en çok 9. Santral `adim()` ile 1/240 saniyelik adımda yürür; üretilen güç çarkı yavaşlatır. `gorunen()`: 0,16’nın altında yalnız tel kızarır.
- **Deneme alanı:** `guc` 0-10, `cark` rüzgâr/su, `kasnak` 0-2, `mik` 1-3, `ara` 0-10 (bobinin uzaklığı), `sarim` 0-2, `demir` 0/1, `ampul` 1-4; durunca kol elle çevrilir. Sorular: hafif rüzgâr; çok ampul; çok mıknatıs, az ışık; arkadaşına kur. Görevde `guc` ve `ampul` kilitli. Tek değişiklik yetmez; 12 sarım, büyük kasnak, 3 mıknatıs, en yakın bobin ve demirden herhangi ikisi yakar, beşi birden çarkı durdurur.
- **Sadeleştirilen:** Demir mıknatısı çekmez; dönüş ağır çekim, santral ışığı ortalamadır; çark gücü, tel direnci, parlaklık seçilmiş değerlerdir.
- **Dikkat:** `T.hazir` ezilmiştir: Çalışırken ayar santrali durdurmaz (`canli`), telefonun dönmesi durdurur. `mik` ve `ampul` düğmelerinde ilk seçenek boştur, `S.degis` 0’ı 1 yapar. `Isik()` titremeyi önlemek için bekler, `Isik(1)` (2., 6., 7. ekran) hemen söner; karıştırma. `ibre` yalnız bobinin dışında ters döner. Sahneler `sahne()` ile kurulur: `A.sar()` onları sınama ve öğretmen resmi için ileri sarar. `A.az`: Bisiklet, sallanan mıknatıs, rüzgâr ve su çizgileri durur. Ses yok.
- **Sınama:** 26 rastgele santral ayrı yazılmış denge hesabıyla aynı; ampul saniyede üçten çok yanmaz; pusulalar alana uyar. Kolu parmakla çevirme gerçek saate bağlıdır.

## Gökyüzü

### evre: Ay’ın evreleri
Küme: Gökyüzü. Süre: 48 dakika. Kısa ders: `evre`.

- **Fikir:** Ay’ın Güneş’e bakan yarısı hep aydınlıktır, biz onu değişik yanlardan görürüz. Kapak: "Ay neden şekil değiştiriyor?"
- **Ekranlar:** `kapak`; `isinma` Ay’ın yolu işaretlenir; `isik` Güneş söner, Ay kararır; `top` lamba ve top; `gun` Dünya döner, Ay doğar, batar; `golge` Dünya’nın gölgesi, 30 gece; `aydan` Ay’dan Dünya; `telefon` gök; `bugece` tahmin, sonra gerçek Ay; `gorev`; `kapanis` art arda akşamlar.
- **Hesap:** `evreYolu()` aydınlık yarının izdüşümü. `gokYeri()` çocuğun ufkuna göre yer ve eğiklik (stereografik); `ULKE` enlemleri 39, 0, -33. `gercekAci()` bilgisayarın tarihinden, saat 21.00 için (Meeus, 48. bölüm). Bir gün `GUN` 7 saniye; Ay Güneş’e göre günde `HIZ` 12,19 derece, ikinci Ay yaklaşık 22.
- **Deneme alanı:** `ay`, `gunes`, `cocuk`, `ay2` 0-359; `ulke` 0-2; `iki` yok/küçük/büyük; `perde` yok/gökte/uzayda. Sorular: gündüz Ay; hilal ile dolunay; yatan hilal; arkadaşına kur. Görevde `ay` 176’da kilitli; Güneş’i Ay’ın iki yanından birine almak, ikinci Ay’ı Güneş’in iki yanından birine koymak ya da zamanı akıtmak çözer.
- **Sadeleştirilen:** Ölçek yok, mevsim yok; Ay hep Güneş’in izinden gider. Yolun eğikliği yalnız `golge` ekranında, büyütülmüş. İkinci Ay uydurma.
- **Dikkat:** `golge` ekranında bakış dolunaya doğru yana iner; `goz()` ile `hiz()` birlikte ayarlıdır: Bakış yerindeyken Ay gölge şeridine değmemeli. `gokYeri` içindeki `w` düzeltmesi hilali çizilen Güneş’e baktırır. `top` ekranında lamba yakındır, ışığın yönü topun yerinden bulunur. `sec()` dokunuşu en yakın cisme verir. Akan zamanı Durdur ya da bir cismi tutmak bitirir, gök o anda kalır (`devral`); ayar düğmesi ve telefonun dönmesi akışı kesmez (`surer`). Görevdeki Başa al düğmesini ders ekler. `A.az`: Kapak ve kapanış durur; `isik`, `golge`, `aydan` düğmeyle bir kez oynar. Ses yok.
- **Sınama:** Aydınlık alan kürede sayılan noktalarla, `gercekAci()` bilinen tutulma günleriyle karşılaştırılır; hilal ağaç ardında kalmaz. `isinma` ölçüleri sınamada sayı olarak yazılıdır. Geri ve `A.az` denetimleri gerçek saate bağlı.

### tutulma: Tutulmalar
Küme: Gökyüzü. Süre: 48 dakika. Kısa ders: `tutulma`.

- **Fikir:** Bir gök cismi ötekini örter ya da gölgesine alır. Kapak: "Güneş gündüz vakti neden kararır?"
- **Ekranlar:** `kapak` kararan gök; `isinma` gölgenin yeri işaretlenir; `para` göze yaklaşan para ağacı örter; `gunes` iki çocuk, iki pencere; `ay` Ay gölgeden geçer; `egik` on iki ay, yıl halkası; `uzak` yakın ve uzak Ay; `telefon` uzay; `kizil` bükülen ışık; `gorev`; `kapanis`.
- **Hesap:** Birim Dünya’nın yarıçapı. `bak()` çocuğun gördüğü gök, `ortuk()` örtülen pay, `koyuYar()` ve `solukYar()` gölge yarıçapları, `leke()` gölgenin yeryüzündeki yeri. Alanda Güneş `D0` 16 birim uzakta; Ay `AYB` 0,24-0,46, Güneş `GUNB` 0,9-1,75. Ay saniyede 34 derece gider, hizada 1,2’ye iner (`S.hiz`); tur yaklaşık 17 saniye.
- **Deneme alanı:** `yer` 0-359 (180 yeni ay, 0 dolunay), `uz` 3,4-6, `eg` -22 ile 22, `goz` -179 ile 180 (0 Güneş’e bakan yan), `ay`, `gun` 0-2, `hava` 0/1. Sorular: halka; Ay tutulması; hiç tutulma olmasın; arkadaşına kur. Görevde `goz` 14’te kilitli. Ay’ı yaklaştırıp yolu eğmek, büyük Ay ya da küçük Güneş ile az eğim, eğmeden yakın büyük Ay çözer; yalnız eğim, yalnız büyük Ay ya da küçük Güneş yetmez.
- **Sadeleştirilen:** Ölçek yok; eğiklik (`egik` ekranında 25 derece) ve uzaklık değişimi büyütülmüş; `egik` soluk gölgesiz; hizaya yaklaşan Ay soluk görünür.
- **Dikkat:** Resme kâğıda dik bakılır, gölge kenarı bu yüzden dairelere teğettir; bakışı değiştirme. Koyu şeridin önünden geçen Ay’ın çevresindeki aydınlık boşluk (`acik`) bilerek var. `Z.golge` içindeki yolların sırasını sınama kullanır. Tam dereceye yuvarlanan yeri hizaya 3 dereceden yakın düşen Ay hizaya oturur. Yolu ve çocuğu çekmek yürüyen Ay’ı durdurmaz; ayardan sonra `sur` yürüyüşü sürdürür. Göz uyarısı 8. ekranda, telefon alanında ve kapanışta kalmalı. `A.az`: Kapak, kapanış, `egik` başlangıcı ve `kizil` ışınları durur. Ses yok.
- **Sınama:** Pencere, gölge ve kararan Ay ışın ışın sayılarak doğrulanır; sıçrama ve dört ölçüde tutamaklar denetlenir.

### mevsim: Mevsimler
Küme: Gökyüzü. Süre: 47 dakika. Kısa ders: `mevsim`.

- **Fikir:** Yazı yakınlık değil, eksenin yatıklığı yapar: Güneş’e yatık yarıya ışık dik gelir, gündüz uzun sürer. Kapak: "Yazın Güneş’e daha mı yakınız?"
- **Ekranlar:** `kapak` ağacın bir yılı; `isinma` yola işaret; `avustralya` şortlu ve montlu çocuk, eksen; `isik` fener eğilir; `gunduz` haziran ve aralık şeritleri; `yil` eksen hep aynı yana yatık; `dimdik` dikleşen eksen; `telefon` gezegen; `golge` öğle gölgesi; `gorev`; `kapanis`.
- **Hesap:** `tepe()`, `yarim()`, `emilen()` küre geometrisi; `Yol()` Kepler. `iklim()`: 37 enlem kuşağı, yılın 120 anı, 5 yıl; yer ışıkla ısınır, sıcaklığın dördüncü kuvvetiyle soğur. `DUNYA`: eğim 23,4, uçlar 1,0167 ve 0,9833. Bir yıl `yil` ekranında 20 saniye, alanda 15 saniye çarpı ortalama uzaklığın 1,5’inci kuvveti.
- **Deneme alanı:** `eg` ve `en` -90 ile 90 (eksen, bakılan enlem), `sol`, `sag` 0,6-1,5 (yolun uçları), `gun` 0-359, `iki` ikinci güneş, `hava` 0-2, `yuz` kara/deniz; `sak` perdesi bağlantıya yazılmaz. Sorular: mevsimsiz; iki yarıda yaz; en yakınken kış; arkadaşına kur. Görevde `eg` 0’da kilitli; bir ucu yaklaştırmak ya da uzaklaştırmak, büyük ikinci güneş, az basık yol ile ince hava çözer. İki ucu birlikte çekmek çözmez.
- **Sadeleştirilen:** Rüzgâr, bulut, akıntı, dağ, buz erimesi yok; boylar ölçeksiz; ikinci güneş çakılı.
- **Dikkat:** Eksen sağa yatıktır: `th` 180 haziran, 0 aralık. `ver()` burada `A.ver` değildir, aynı değeri yeniden yazmaz; öğeyi başka yoldan değiştirirsen önbellek eskir. `T.D` elle değişirse `S.taze()` çağır. `Izle` sıçrayan parmağı sınırlı hızla izler. Bağlantıyla gelen gezegenin sonucu kapalıdır (görevde açık), yalnız Göster ve Yılı başlat açar. `mevsim.css` küçük telefonda dört düğmeyi tek sırada tutar. `A.az`: Kapak ve kapanış durur, kar ve ışık çizgileri donar, giysi ve iklim anında değişir. Ses yok.
- **Sınama:** Gündüz uzunluğu, öğle yüksekliği, Kepler, iklim dengesi; 70 rastgele kurulum; `gunduz`, `yil`, `dimdik` ve `telefon` ekranlarında karede 60’tan az özellik yazımı. `iklim()` 25 milisaniyeyi aşmamalı: bilgisayarın hızına bağlı.

### yorunge: Kütle çekimi ve yörünge
Küme: Gökyüzü. Süre: 47 dakika. Kısa ders: `ay`.

- **Fikir:** Uydu hep düşer ama yana da gittiği için Dünya’yı hep ıskalar. Kapak: "Ay neden Dünya’ya düşmüyor?"
- **Ekranlar:** `kapak`; `isinma` dağdan iki yatay atış, Dünya’nın kenarına işaret; `astronot` istasyonun gerçek yeri.
  `surat` okun ucu çekilir; `uzaklik` uydular sürüklenir, düğme kütleyi değiştirir; `iska` çekimsiz soluk uydu düz gider; `dursa` duran Ay düşer.
  `telefon`; `motor` araba durur, uydu döner; `gorev`; `kapanis`.
- **Hesap:** Hep aynı `Uydu`: Çekim uzaklığın karesiyle azalır, leapfrog, `H = 1/480` saniye, `GM = 24`; birim orta gezegenin yarıçapıdır. Zaman çarpanı ekrana göre değişir (`isinma` 0,27, `surat` 0,8, `iska` 0,34). Alanda 8 birimden uzakta zaman 8 kata kadar hızlanır.
- **Deneme alanı:** `x`, `y` uydu; `vx`, `vy` ok (boyu en çok 6); `kutle` 0,5, 1, 2 kat; `iki` ikinci gezegen yok, küçük, büyük; `bx`, `by` yeri; `hava` (yalnız birinci gezegende). Sorular: düşmeden dönmek, en kısa okla kaçmak, iki gezegenin arasından geçmek. Görevde `ok` kilitlidir (`kod` adı değildir, `vx` ile `vy` demektir). Sınanan yollar: aynı uzaklıkta yana kaydırmak, uzağa almak, küçük gezegen, uzaktaki uyduyu büyük ikinci gezegenle tutmak.
- **Sadeleştirilen:** Gezegenler çakılıdır, boylar ölçeksizdir, açılan hava çok kalındır. Mavi okun boyu çekimle tam orantılı değildir (`cekBoy`).
- **Dikkat:** "kaçtı" sözüne enerji karar verir (18 birimden sonra, `UZAK`). Enerjisi eksi olan uydu 45 birime (`GERI`) dek izlenir; sınırı küçültürsen dönecek uydu yarıda kesilir. `surat` gösterisinde kamera oynamaz, iki Dünya aynı boyda kalsın diye. `iska` içinde mavi ok yalnız çekimdir, iki uydunun arası beyaz oktur; birleştirme. Ses yok. Hareketi azaltılmış bilgisayarda `kapak`, `kapanis`, `astronot`, `iska` ekranının ilk iki parçası, `dursa` ile `motor` ekranlarının ilk parçası durur.
- **Sınama:** Kepler, enerji, kaçma sınırı, 500 rastgele kurulum, 150 rastgele sürükleme. `iska` gerçek zamanda ölçülür; `surat` süreyi değil uydunun başa dönmesini bekler.

## Meraklısına: Okulda anlatılmayan konular

### gorelilik: Zaman herkes için aynı mı?
Küme: Meraklısına. Süre: 48 dakika. Kısa ders: `saat`.

- **Fikir:** Işık herkes için aynı süratle gider; giden saatte yolu uzar, zaman orada yavaş akar. Kapak: "Hızlı giden saat neden yavaş işler?"
- **Ekranlar:** `kapak`; `isinma` ışığın aynada değeceği yere işaret; `tren` top içeriden ve dışarıdan.
  `isik` iki gemi top, sonra ışık atar; `saat` iki ışık saati ve tıkları, okla sürat verilir; `oda` evde ve gemide mum, saat, kalp; `ikiz` yolcu gidip döner.
  `telefon`; `ucak` ışık Dünya’yı dolaşırken uçak kendi boyu kadar gider; `gorev`; `kapanis`.
- **Hesap:** Sürat ışığın kesridir. `yav(b)` = kök(1 - b²); `topla` süratlerin görelilik toplaması; `Yolculuk` yarım yıllık hızlanmayı da katarak yaşı hesaplar. Isınma, `saat`, `oda` 0,8 süratle başlar: Gemide zaman 0,6 hızla akar. `ikiz` ekranında sürat 0,999, uzaklık 32 ışık yılıdır. Alanda film saniyede 5 yıl akar, biri 100 yaşına varınca durur.
- **Deneme alanı:** `v` iki sürat (0,1 ile 0,99), `d` uzaklıklar (9 ile 25 ışık yılı), `yas` üç kalkış yaşı (4 ile 60), `sefer` 1 ile 3, `mola` 0, 6, 14 yıl, `iki` ikinci gemi. Görevde `yas` ile `iki` kilitlidir. Sınanan yollar: uzağa çok hızlı tek sefer; yakına çok hızlı iki üç sefer; daha yavaş ve uzağa iki sefer. Tek değişiklik yetmez, mola yaş farkını değiştirmez.
- **Sadeleştirilen:** Geminin boyca kısalması ve ışığın gözümüze gelme süresi çizilmez. Işık ağır çekimdedir; toplar ışığın yarısı kadar hızlıdır.
- **Dikkat:** Işık bir ekrandaki her saatte aynı `C` süratiyle çizilir, bozma. `Sefer` düğmesinin `sec` listesi boş öğeyle başlar, 0 olunca `S.degis` 1 yapar. "ışık" çizgisi (`G.isik`) tutamağın sağında, en yakın gezegenin solunda kalmalıdır; `UZ[0]` ile `G.ol` buna bağlıdır. `tazele` uçarken karede en çok bir yüz çizer. Gemi ile tren pencerenin gerçek kenarının (`kenar`) dışında belirir. Ses yalnız `saat` filmi sürerken: Işık aynaya her değdiğinde `A.ses.tik`, gemideki kalın, yerdeki ince. Alan sessizdir. Dar telefonda iki gemi açılınca çağ adları kalkar. Hareketi azaltılmış bilgisayarda `kapak` ile `kapanis`, Devam’a basılana dek `isinma`, `tren`, `oda`, `ucak` durur.
- **Sınama:** Sahnenin saatini kendisi yürütür. Işıkların ekrandaki süratini ölçer, 24 rastgele yolculuk oynatır, telefonda tutulan yeri piksel piksel tarar; çok sekme açar.

### karadelik: Kara delikler
Küme: Meraklısına. Süre: 47 dakika. Kısa ders: `karadelik`. 12 ekran.

- **Fikir:** Kütle uzayı eğer, ışığın yolu bükülür; ufkun içinden dışarı çıkan yol yoktur. Kapak: "Kara delikten ışık neden kaçamaz?"
- **Ekranlar:** `kapak`; `isinma` ışığın varacağı yere işaret; `ruzgar` görünmeyen rüzgâr, sonra elle gezdirilen kara delik.
  `yakin` fener kaydırılır; `besle` bırakılan yıldızlar kara deliği büyütür; `kacis` ışık saçan lamba sürüklenir; `yildiz` dönüş süratinden kütle; `gunes` Güneş kara delik olur, yollar değişmez.
  `telefon`; `foto` teleskoplar birleştikçe resim keskinleşir; `gorev`; `kapanis`.
- **Hesap:** Dönmeyen kara delik (Schwarzschild). `Isik` yolu, adımı yakında küçülen Runge-Kutta ile çözer. Ufuk 2M, ışık çemberi 3M, sağlam yörünge sınırı 6M, kurtulma sınırı 3√3 M. `Donen` yıldızın yoludur. Işık saniyede 8 birim gider (`HIZ`). `kapak` ile `ruzgar` gökyüzü `sapma` tablosundan mercek gibi çizilir.
- **Deneme alanı:** `fx`, `fy`, `yon` fener; `m` kütle (0,15 ile 0,7); `isik` tek, beş, yelpaze (dokuz ışın); `cisim` kara delik ya da nötron yıldızı (yüzeyi 4M); `tx`, `ty` teleskop; `yil`, `yr` dönen yıldız ve uzaklığı. Görevde `yon` kilitlidir, ışık 90 dereceden çok dönmelidir. Sınanan yollar: feneri hizaya indirmek, alttan geçirmek, kütleyi büyütmek (0,3 yerine yaklaşık 0,53 ile 0,62; fazlası ışığı yutturur), beş ışığı ya da yelpazeyi kaydırmak.
- **Sadeleştirilen:** Işık hep aynı süratte çizilir. Düşen yıldız parçalanmaz, düşüşü hızlıdır. Bükülen gökada ve `gunes` ölçeksizdir. `foto` gerçek fotoğraf değil, bulanık halka hesabıdır.
- **Dikkat:** `Isik` ufkun dışından başlamalıdır. Alan `T.degisti` işlevini değiştirir: Yanan ışık sönmez, yol o anda izler. Çizilen yer asıl yerden `KAY` kadar farklı olabilir; ışık çizilen yerden (`gor`) hesaplanır. Fener ile teleskopun yerini `yerBul`, küçük tutamaklarınkini `yerSec` seçer. Kütle parmaktan bilerek yavaş büyür. 6M içindeki yıldıza düşsün diye eksik hız verilir. Ses yok. Hareketi azaltılmış bilgisayarda `kapak`, `kapanis`, `yildiz` ile `gunes` ekranlarının ilk parçası durur; `ruzgar` ekranında rüzgâr değişmez, kara delik yalnız elle gezer.
- **Sınama:** Işığı ve yıldızı kuramın sonuçlarıyla karşılaştırır, 400 rastgele kurulum dener, tahtada ve telefonda birbirini örten tutamak arar. Telefon bölümü gerçek dokunuş ve sabit beklemelerle çalışır.

### kuantum: Dalga mı, tane mi?
Küme: Meraklısına. Süre: 48 dakika. Kısa ders: `yarik`.

- **Fikir:** Elektron yolda dalga gibi iki kapıdan da geçer, ekranda tek noktada bulunur. Kapak: "Bir parçacık iki kapıdan birden geçebilir mi?"
- **Ekranlar:** `kapak`; `isinma` bilyelerin, sonra elektronların toplanacağı yere işaret; `su` iki musluğun dalgaları.
  `kapi` çocuk kapakları açıp kapatır; `boyu` kapıların arası ve dalga boyu; `tane` elektronlar tek tek, sonra hızlandırılmış; `bekci` kayıt tutulunca şeritler gider.
  `telefon`; `mikroskop` virüse ışıkla ve elektronla bakmak; `gorev`; `kapanis`.
- **Hesap:** Birim ekranın boyudur. `genlik` kapıyı küçük kaynaklara böler, dalgalarını toplar (Huygens); `dagilim` ekranın 401 noktasında olasılığı verir, noktalar ondan rastgele düşer. Bekçili kapının dalgası ötekilerle toplanmaz (`dallar`). `serit` parlak yerleri sayar, `pay` lambanın payını verir.
- **Deneme alanı:** `kapi` 1 ile 3, `ara`, `gen` kapı genişliği, `lam` dalga boyu (0,03 ile 0,1), `uzak` ekran, `bekci` yok, bir, her kapıda, `lamba` yeri, `tek` bol bol ya da tek tek. Sorular: tam üç şerit; kapı kapanınca yanan lamba; giden şeritler. Görevde `kapi`, `ara`, `gen`, `lamba`, `tek` kilitlidir. Sınanan yollar: uzun dalga, kısa dalga, yakın ekran, uzun dalgayla uzak ya da yakın ekran. Bekçi söndürmez.
- **Sadeleştirilen:** Kapı arası ve dalga boyu çok büyütülmüştür, tepeler yavaş akar. Duvara çarpan elektron gösterilmez, bekçi hiç kaçırmaz.
- **Dikkat:** Dalga ve noktalar svg’nin altındaki `<canvas>` üstündedir (`Tuval`). `A.deneme`, `A.sahne` geçici olarak değiştirilmişken çağrılır ki görev lambası yanarak kendi başlasın; satır sonundaki `A.sahne = kurSahne` kalmalıdır. `kapi` düğmesinin `sec` listesi boş öğeyle başlar. Yerleşmiş nokta ayrı kata bir kez çizilir, her karede hepsini çizersen bilgisayar takılır. `tane` ekranında tepeleri yürüyen sürekli dalga bilerek yoktur. Ayrı dalların dalgası üst üste binmez, önce biri söner (`agir`). Yan tutulan alçak telefonda düğmeler sahnenin sağındadır (CSS). Ses yok. Hareketi azaltılmış bilgisayarda `kapak`, `su` ekranının ilk parçası ve sürekli dalganın tepeleri durur.
- **Sınama:** Dağılımı iki yarık formülüyle, noktaları dağılımla karşılaştırır, dolu ekranda karede çizilen noktayı sayar, Devam’ın resmi oynatmadığına bakar. Göreve giden telefon bağlantısı gerçek zamanda 5,5 saniye bekler.

### zaman: Zamanın yönü
Küme: Meraklısına. Süre: 48 dakika. Kısa ders: `film`.

- **Fikir:** Dağılmanın yolu çok, toplanmanın yolu azdır; zamanın yönü bundan anlaşılır. Kapak: "Bu film ileri mi oynuyor, geri mi?"
- **Ekranlar:** `kapak`; `isinma` perde kalkar, sağdaki boruya işaret; `bardak` kırılmanın filmi geri sarılır.
  `bilye` iki ve kırk bilye, sayı ve yön düğmeleri; `diz` iki odaya dizilişler; `cubuk` mor yol sayısı sütunu; `dort` dört ve kırk tanecik.
  `telefon`; `oda` dağılıp toplanan oda; `gorev`; `kapanis` kendiliğinden oluşan yüz.
- **Hesap:** `Gaz` küreleri çarpıştırır, adım 1/1200 saniye. Yerler tam sayıdır (bir birim 2^40 parça), yeni yer yalnız son iki yerden çıkar; hareket bu yüzden son basamağına dek geri döner. `Film` saniyede 60 kare saklar, `yolSay` odalara dağılışın logaritmasıdır.
- **Deneme alanı:** `p` tanecikler (30 sütun, 12 sıra, en çok 120 tane), `a`, `b` kapının uçları, `isi` 0 ile 10, `bas`, `son` oynayan bölüm (en az 2, en çok 14 saniye), `yon` ileri, geri, sürpriz. Sorular: okunan harf, solda kalan maviler, hepsinin sağa geçmesi. Görevde `yon` geriye kilitlidir. Sınanan yollar: yüzü kesmek, ısıtıp az kesmek, iki üç tanecik, serpmek. Yalnız sıcaklık ya da kapı yetmez.
- **Sadeleştirilen:** Kutu iki boyutludur, enerji kaybolmaz, yol sayısında hızlar sayılmaz. Kırılmanın kendisi hesaplanmaz. Oda ile bardak benzetmedir.
- **Dikkat:** Hareket hesabına (`Gaz`, `ilkHiz`, `yerler`) dört işlem, karekök ve yuvarlama dışında işlev ekleme: Paylaşılan film cihazdan cihaza değişir. Sürprizde iki yön aynı süre bekler, imleç hep sağa gider, şerit örtülüdür; yönü ele veren bir şey ekleme. `temiz` düğmesi `ayar` listesinin sonunda kalmalıdır, kod ve CSS onu son düğme diye bulur. `cubuk` 14 saniyeden sonra canlı hesaba geçer; geri sarınca solup filme döner. Ses yalnız `bardak` ekranında: `A.ses.cam`, geri sararken tersten, dört çalıştan sonra susar. Hareketi azaltılmış bilgisayarda `kapak`, `kapanis` ve perde kalkmadan `isinma` durur.
- **Sınama:** 10 saniyelik hareketi geri çevirip farkın sıfır olduğuna, soruları sahnenin kendi filmiyle bakar; fırça, kapı, sarma ve sürprizi elle dener. Sesi `../../kaynak/sinama/telefonsesi.js` dener.

### evren: Genişleyen evren
Küme: Meraklısına. Süre: 48 dakika. Kısa ders: `evren`.

- **Fikir:** Uzay her yerde birden genişler; hangi galakside dursan ötekiler uzaklaşır, merkez yoktur. Kapak: "Evrenin merkezi nerede?"
- **Ekranlar:** `kapak`; `isinma` gerilen lastikteki düğmenin yerine işaret; `biz` bizden uzaklaşan galaksiler, sonra Samanyolu.
  `uzak` çocuk galaksileri koyup uzayı gerer; `ev` aynı genişleme iki evden, sonra ev taşınır; `isik` yolda uzayıp kızaran dalga; `film` geri sarılınca her yer sıkışır, ısınır.
  `telefon`; `eski` ışık galaksinin eski hâlini taşır; `gorev`; `kapanis` ev her turda başka galakside.
- **Hesap:** `Uzay(H, K, L)`: büyüklüğün ivmesi -K/a² + L·a, bugün a = 1; geçmişe 8, geleceğe 25 saniye, a 2,5 olunca (`ENB`) film biter. `Film` galaksilerin birbirini çekmesini ekler; çok yaklaşanlar birleşir, ev hep kalandır. Geçmişte hepsi yalnız uzayla yaklaşır. Film 1,9 kat hızlı oynar (`TEMPO`).
- **Deneme alanı:** `x`, `y` sekiz yer, `ev`, `gen` genişleme 0 ile 3, `cek` çekim 0 ile 2, `n` 3, 5, 8 galaksi, `kar` karanlık enerji; zaman tutamağı geçmişe de sarar. Sorular: birleşen iki galaksi, büyüyüp küçülen evren, okların baktığı ev. Görevde `gen` ile `ev` kilitlidir; komşu, sırası 1 olan galaksidir (`komsu`). Sınanan yollar: iyice yaklaştırmak, çok çekim, araya bir galaksi, aranın üstüne ve altına birer galaksi, çok çekimle karanlık enerji ve biraz yakınlık.
- **Sadeleştirilen:** Galaksiler ve kızarma çok büyütülmüştür. Birleşme hemen olur, dönmesi yalnız çizimdir. Alanda renk o andaki hızdan gelir.
- **Dikkat:** Galaksinin boyu (`EB`) genişlerken değişmez. `ev` yerleri (`KOY`, `GEN`, `GEND`) ile büyüme (`BUY`) birlikte seçilmiştir: Hangi evden bakılsa hepsi resimde kalır. Film kurulum durunca parça parça hesaplanır (`F.yurut`), Başlat’ta takılmasın diye. Hazır kurulumdaki evren denkleme göre 2,9 kata varıp kapanacak olsa da film 2,5 katta, büyürken biter; karanlık enerji kapalıyken çok çekim ya da az çekimle yavaş genişleme küçülmeyi gösterir. Ses yok. Hareketi azaltılmış bilgisayarda `kapak`, `kapanis`, `biz` ve geri sarılmadan önceki `film` durur.
- **Sınama:** Genişlemeyi her evden, iki galaksinin çekimini ayrı bir hesapla denetler; 70 rastgele kurulum oynatır. `ev` ekranında altı pencerede her evi deneyip okların resimde kaldığına bakar.

## Bilinen küçük pürüzler

Hiçbiri dersi durdurmaz; 28 Aralık 2026'da bilerek bırakıldı. O derse zaten dokunuyorsan düzelt, düzeltince satırını sil.

- `makine`: 2. ekranda iki ip iki kutuluk kovayı kaldırır, 5. ekranda aynı oran çocuğu kaldırır (`T.yukle`, `ASILI`). Sayı ekranda yazmaz. Dik telefonda rampa en çok 4,7 metre uzar, üç kutu orada çıkmaz; tahtada çıkar.
- `donusum`: Futbol topu kapakta ve kapanışta sekişte 0,74, 2. ve 5. ekranda 0,66 pay korur.
- `yuzme`, `devre`: Hareketi azaltılmış bilgisayarda (`A.az`) kütük ile denizaltı yine hafifçe sallanır, tellerdeki noktalar kendiliğinden akar.
- `miknatis`: Santral çalışırken telefon çevrilir ya da pencere boyu değişirse durur, yeniden başlatmak gerekir.
- `isi`: `ocak` sahnesinin sonunda iki kaptaki artışların oranı üç değil yaklaşık 2,6 kattır, çünkü az su kaynama sınırına değer.
- `basinc`: Bot ile kar ayakkabısının batması beş kat, kapakta çizilen izin eni iki kat farklıdır.
- `kirilma`: "Elmassız olmaz" sözünün payı dardır (ışık inciye en çok 0,564 birim yaklaşır, yarıçapı 0,5). Fenerin ya da incinin yerini değiştirirsen yeniden hesapla.
- `gorelilik`: Telefonda iki gemi varken yüzlerin dokunma alanı 33 pikseldir, kural 44 der; satırlar sığsın diye bilerek küçüktür.
- `tutulma`: Nottaki "Türkiye’den görülecek ilk Güneş tutulması 2 Ağustos 2027’dedir" cümlesi o günden sonra değişmelidir.
- Ölü kod: `denge` içindeki `kilit: ['kaya']`, `atom` içindeki `U.ters`, `mevsim` içindeki `AU`, `miknatis` içindeki `kol` grubu.
- `temel.js`, `A.tut`: Ekran okuyucuya giden `aria-valuenow` hep 0 kalır; değeri yalnız `alan.js` (enerji) günceller.
- Sınama: `ders-mercek.js` tohumsuz rastgele sayı kullanır, `ders-golge.js` süre ölçer; yüklü bilgisayarda boş yere takılabilirler. `ders-hiz.js` ve `ders-tanecik.js` içindeki parmak ve ok denetimleri de öyledir.

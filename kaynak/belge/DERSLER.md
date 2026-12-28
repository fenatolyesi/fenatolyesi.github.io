# Derslerin incelikleri

Bir dersin sahnesine, cümlesine ya da hesabına dokunmadan önce o dersin başlığını oku. Her başlıkta aynı sıra vardır: dersin tek fikri, sahnede gerçekten hesaplanan şey, bilerek sadeleştirilen yer, dokununca bozulan incelik, programın sınırı, doğrulanmış kaynak. Öğretmene söylenen hâli `kaynak/notlar.py` içindedir; ikisi birbirini tutmalıdır.

Sahnede bir şeyi değiştirince üç yere birden bak: bu belge, öğretmen notundaki "Sadeleştirdik" satırı ve dersin cümleleri. "Sesli" yazan derste değişiklikten sonra `node kaynak/sinama/telefonsesi.js` da çalıştırılır.

**Birbirine dayanan dersler.** Soldaki, sağdakinden önce gelir: `yay` ve `canta`, `surtunme` ve `itme`, `evre` ve `tutulma`, `golge` ve `tutulma`, `kutuk` ve `yuzenbuz`, `buz` ve `balon`, `elma` ve `prizma`, `ampul` ve `tel`, `ay` ve `karadelik`, `buz` ve `film`, `enerji` ve `zipla`, `cubuk`, `buyutec` ve `gozluk`, `tahterevalli` ve `makara`, `kar` ve `baraj`, `uzayses` ve `yarasa`, `ampul` ve `ampuller`. Sırayı değiştirince bunları ayırma.

**Kodu ortak dersler.** Şu çiftlerin bir bölümü aynı koddan kopyalanmıştır; birinde bulduğun hatayı ötekinde de ara: `boya` ve `karisim` (su akışı), `kutuk` ve `yuzenbuz` (su ve yüzen cisim), `yay` ve `canta` (yayın çizimi), `ampul`, `tel` ve `ampuller` (teller ve ampul), `ampuller` ve `dinamo`, `bisiklet` ve `dinamo` (bisikletli), `halat` ve `makara` (ip), `tahterevalli` ve `makara` (eklemli insan), `yay` ve `makara` (kedi), `demir` ve `zipla` (ısı renkleri).

## 5. sınıf

### evre: Ay neden şekil değiştiriyor?
5. sınıf, 5.1.3. Kâğıt `#2B2152`.

- Fikir: Ay'ın yarısı hep aydınlıktır, biz değişik yanlarından bakarız.
- Hesap: Görünen biçim, Ay'ın Güneş'e göre açısından çizilir. Son adımdaki "Bu gece Ay nasıl?" düğmesi bilgisayarın tarihinden hesaplar (Meeus, Astronomical Algorithms, 48. bölüm), internet istemez.
- Sadeleştirilen: Uzaklıklar ölçekli değil. Ay ile Dünya'nın arasına gerçekte 30 Dünya sığar.
- Dikkat: Kuzey yarımküreye göre çizildi: Büyüyen Ay sağdan aydınlanır. Uzaydan bakışta ışık sağdan gelir, her cismin sağ yarısı aydınlıktır. Dünya'nın gölgesi hiçbir evrede Ay'a değmemeli, çünkü dersin düzelttiği yanılgı budur.

### yay: Kendi kuvvetölçerini yapabilir misin?
5. sınıf, 5.2.2. Kâğıt `#F8DF8B`.

- Fikir: Yük iki katına çıkınca yayın uzaması da iki katına çıkar.
- Hesap: Yay, yükün altında salınıp durulur (kütle, sertlik, sönüm). Yük birimi elmadır: Kedi 3,5, karpuz 33 elma, kalın yay 10 kat sert.
- Sadeleştirilen: Elmaların hepsi eş. İnce yay karpuzdan sonra eski boyuna döner, gerçekte dönmeyebilir.
- Dikkat: Cetvelin sıfırı yüksüz yayın ucundadır. İki katına çıkan boy değil uzamadır; cümleler ve son sorunun cevabı buna dayanır. Yayın çizimi `canta` dersinde de aynıdır.

### canta: Aynı çanta Ay’da neden daha hafif?
5. sınıf, 5.2.3. Kâğıt `#243B6B`.

- Fikir: Kütle her yerde aynıdır, ağırlık yere göre değişir.
- Hesap: Yayın uzaması gerçek çekim oranlarıyla: Dünya 1, Ay 0,165, Mars 0,38, Jüpiter 2,53. Kollu terazi iki kefeyi karşılaştırdığı için her yerde 6 kitap gösterir.
- Sadeleştirilen: Jüpiter'in basılacak yüzeyi yok, platform hayalîdir.
- Dikkat: Yay ağırlığı, terazi kütleyi ölçer; iki araç birbirinin yerine geçmemeli. `yay` dersinden sonra gelir.
- Sınır: Program 5.2.3 ölçmeyi Dünya ve Ay ile sınırlar, kütle çekim kuvveti kavramına girmez. Mars ve Jüpiter dersin fazlasıdır.

### surtunme: Buzda neden kayarız, halıda neden kaymayız?
5. sınıf, 5.2.4. Kâğıt `#CDE7F5`.

- Fikir: Sürtünme, birbirine değen iki yüzeyin ikisine de bağlıdır.
- Hesap: Kayma açısı sürtünme katsayısından çıkar (açının tanjantı): buzda spor ayakkabı 5, halıda spor 38, deri 26, yün patik 18 derece. Kayarken hızlanma da aynı katsayıdan.
- Sadeleştirilen: Açılar tipik değerlerdir. Büyüteçteki pürüzler çizimdir, ölçü değil.
- Dikkat: Derste her seferinde yalnız bir şey değişir: önce zemin, sonra taban. Buzun kayganlığını yalnız düzlüğe bağlayan kesin bir cümle yazma; yüzeydeki ince su tabakasının da payı vardır.

### tuy: Tüy mü önce düşer, top mu?
5. sınıf, 5.2.4. Kâğıt `#DCEBE1`.

- Fikir: Tüyü geride bırakan havadır, hava yoksa hepsi aynı anda iner.
- Hesap: Düşüş, havanın hızın karesiyle artan direnciyle hesaplanır: Son hız topta 45, tüyde 1,75 metre/saniye, yükseklik 5 metre, gösteri yarı hızda. Son adımda Ay'ın çekimi 1,62.
- Sadeleştirilen: Tüyün salınışı göze göre seçildi, ölçü değil.
- Dikkat: Üçüncü adımda tahmin ancak hava bitince sorulur. Dersin içindeki tek video budur, çünkü "gerçekten böyle mi?" sorusunun kanıtıdır; başka derslere video koymaya örnek sayma.
- Kaynak: NASA'nın vakum odası, BBC: https://www.youtube.com/watch?v=E43-CfukEgs

### golge: Gölge neden uzayıp kısalır?
5. sınıf, 5.4.1, 5.4.3. Kâğıt `#D6E6B9`.

- Fikir: Işık düz gider; gölge, ışığın varamadığı yerdir.
- Hesap: Gölgenin boyu benzer üçgenlerden çıkar. Dışarıdaki sahnede Güneş'in yolu 21 Mart ya da 23 Eylül için, 39. enlemde hesaplanır; kuzeyden güneye bakılır, doğu soldadır.
- Sadeleştirilen: Fener bir noktadır, gölgenin kenarı bu yüzden keskindir.
- Dikkat: Kedi ile farenin gerçek boyları hiç değişmez, değişen yalnız gölgedir. Perdedeki gölge ile sarı ışınlar aynı hesaptan gelir, birini elle düzeltme.
- Sınır: Program 5.4 yarı gölgeye ve ışık kaynağı sayısının etkisine girmez. İkinci bir lamba ekleme.

### boya: Damlayan boya kendi kendine nasıl yayılır?
5. sınıf, 5.5.1. Kâğıt `#BFE6E1`.

- Fikir: Su durgun görünür ama tanecikleri hiç durmaz, sıcakta hızlanır.
- Hesap: Damla küçük bir girdap çifti yapar, boya akışla taşınır, sonra yayılma denklemiyle dağılır; boyanın toplamı değişmez. Sıcaklığın etkisi suyun ölçülmüş akmazlığından gelir. Büyüteçte çarpışan tanecikler vardır.
- Sadeleştirilen: Zaman çok hızlandırıldı, tanecikler çok büyütüldü.
- Dikkat: Yavaş bilgisayarda hesap kendini kolaylaştırır. Sıfıra çok yakın sayılar `IZ` ile kırpılır; kaldırılırsa sayfa birkaç kat yavaşlar. Su hesabı `karisim` ile ortaktır.

### karisim: Sıcak suyla soğuk su karışınca ne olur?
5. sınıf, 5.5.2, 5.5.3. Kâğıt `#CFC4EC`.

- Fikir: Isı sıcaktan soğuğa akar, sıcaklıklar eşitlenince durur.
- Hesap: 60 ve 20 derecelik eşit su 40'ta buluşur; akış ve ısı birlikte hesaplanır, toplam ısı hiç değişmez. Buz adımı gerçek sayılarla: 200 gram kaynar su 30 gramlık buzlardan ancak 8'ini eritir, küvet 100 litre.
- Sadeleştirilen: Kabın ve havanın aldığı ısı yok sayıldı.
- Dikkat: Isı akar, sıcaklık ölçülür; cümlelerde ikisini karıştırma. "Soğukluk" akan bir şey değildir, son soru bunun üzerinedir.

### buz: Buz erirken taneciklere ne olur?
5. sınıf, 5.5.4. Kâğıt `#F4D6D2`.

- Fikir: Hâl değişince tanecikler aynı kalır, dizilişleri değişir.
- Hesap: 42 tanecik, aralarındaki kuvvetle (Stillinger ve Weber'in kuvveti, 120 derecelik bağ) ve sıcaklıkla hareket eder. Petek dizilişi, erime ve buharlaşma bu hesaptan kendiliğinden çıkar.
- Sadeleştirilen: İki boyutlu ve az tanecikli. Donma kısa sürsün diye hesaba küçük bir yardım eklendi. Erirken sıcaklığın sabit kaldığı gösterilmiyor.
- Dikkat: `ISI` tablosu ile `hal()` içindeki eşikler birlikte ayarlandı; birini değiştirirsen katı, sıvı, gaz ayrımı bozulur. Bir taneciği sarı yapmak dersin belkemiğidir.

### demir: Demir neden tahtadan daha soğuk gelir?
5. sınıf, 5.5.5. Kâğıt `#A9BCD6`.

- Fikir: Demir daha soğuk değildir, elinin ısısını daha çabuk alır.
- Hesap: Isı denklemi: Demir ısıyı tahtadan 100 kat hızlı yayar (çelik ile tahtanın gerçek oranı). Buzların erimesi ve kaşığın sapı da aynı denklemle yürür.
- Sadeleştirilen: Isı yalnız yüzey boyunca yayılır, zaman hızlandırıldı.
- Dikkat: Isı kamerasının renkleri lacivert, mor, kızıl, sarıdır; sarı sıcak demektir ve turuncu bilerek yoktur. Termometre iki maddede de hep aynı dereceyi göstermeli.
- Sınır: Program 5.5.5 yalıtım malzemesi türlerine girmez.

### ampul: Ampulü nasıl yakarsın?
5. sınıf, 5.6.1, 5.6.2. Kâğıt `#3B4A73`.

- Fikir: Elektrik yalnız kapalı bir yolda dolaşır.
- Hesap: Devre, pilin artı ucundan başlanıp yol yürünerek bulunur (`tara()`); öğrenci telleri nasıl bağlarsa bağlasın sonuç doğrudur. Kısa devre tanınır ve anlatılır.
- Sadeleştirilen: Teldeki noktalar işarettir, gerçek elektronlar çok daha küçük, kalabalık ve yavaştır.
- Dikkat: Noktalar elektronların yönünde, eksiden artıya akar. Ampulün iki değme yeri vardır, bir tel ikisine birden değerse yanmaz. Oda ampulle aydınlanır, zemin rengi `KARA` ile `AYDIN` arasında karışır. Son adımdaki güvenlik cümlesi kalmalı.

## 6. sınıf

### tutulma: Güneş gündüz vakti neden kararır?
6. sınıf, 6.1.3, 6.1.4. Kâğıt `#101733`.

- Fikir: Güneş tutulmasında Ay'ın gölgesi Dünya'ya, Ay tutulmasında Dünya'nın gölgesi Ay'a düşer.
- Hesap: Görünen parça iki dairenin örtüşmesinden. Yeni aylar ve gölgenin Dünya'yı bulup bulmadığı gerçek takvimden, sıradaki tutulmanın Ankara'dan görünüşü de hesapla (Meeus, 25, 47, 49 ve 54. bölümler).
- Sadeleştirilen: Büyüklükler ölçekli değil. Ay'ın yolunun 5 derecelik eğikliği büyütüldü. Bir saatlik kararma birkaç saniyeye indi.
- Dikkat: Tarihler bilgisayarın saatine bağlıdır, denemek için adrese `?gun=2027-08-01` eklenir. Güneş'e bakmama uyarısı dersten de nottan da çıkarılmaz.
- Kaynak: 2 Ağustos 2027, Türkiye'den parçalı: https://www.timeanddate.com/eclipse/in/turkey/ankara?iso=20270802

### halat: Halat hangi yana gider?
6. sınıf, 6.2.1. Kâğıt `#F9D976`.

- Fikir: Zıt kuvvetler birbirini götürür, kalan fark yönü belirler.
- Hesap: Küçük çocuk 1, büyük çocuk 2 birim çeker. Yarışta araba artan kuvvetle hızlanır (kuvvet bölü kütle), bu yüzden 3'e karşı 2 ile tek çocuk aynı anda varır.
- Sadeleştirilen: Dizme adımlarında araba gitgide hızlanmaz, artan kuvvetle orantılı sabit bir sürate varır.
- Dikkat: Okların sayısı ve boyu kuvvetin kendisidir, süs değil. Kumanda, çocuklar halata nasıl dizilmiş olursa olsun adımı bitirebilmeli.
- Sınır: Program 6.2 grafik okumaya ve hesaba girmez.

### itme: İtmeyi bırakınca kutu neden durur?
6. sınıf, 6.2.2. Kâğıt `#D8DDF2`.

- Fikir: Kutuyu durduran itmenin bitmesi değil, sürtünmedir.
- Hesap: Çocuk kutuyu hep 3 metre/saniye ile bırakır; yalnız sürtünme yavaşlatır (katsayılar: halı 0,51, parke 0,204, buz 0,073).
- Sadeleştirilen: Körlingde süpürmenin etkisi abartıldı, pist ölçekli değil. Gerçekte sürtünme hiç sıfır olmaz.
- Dikkat: Üç zeminde de itiş aynıdır, cümleler bunu söyler. `surtunme` dersinden sonra gelir.

### bisiklet: Aynı süratle giden iki bisikletli neden ayrı yerlere varır?
6. sınıf, 6.2.3. Kâğıt `#BCE3D0`. Sesli: Yarış bitince zil bir kez çalar.

- Fikir: Sürat ne kadar çabuk gittiğini söyler, hız buna yönü de ekler.
- Hesap: Yer = yön x sürat x zaman, zil 2 saniye sonra çalar. Okun boyu süratle orantılıdır.
- Sadeleştirilen: Bisikletli bir anda hızlanır, bir anda durur. Park yukarıdan, bisikletliler yandan çizildi.
- Dikkat: Bu derste "hız" ile "sürat" ayrı şeylerdir. Öteki derslerde de yalnız büyüklükten söz ederken "sürat" yazılır.

### ayna: Işığı köşenin arkasına nasıl gönderirsin?
6. sınıf, 6.4.2. Kâğıt `#1F3D3A`.

- Fikir: Işık aynaya hangi açıyla gelirse o açıyla yansır.
- Hesap: Işın izlenir: Ayna yansıtır, duvar ve hedef durdurur. Ekrandaki bütün yollar bu hesaptan çıkar.
- Sadeleştirilen: Işığın ilerleyişi yavaşlatıldı, ışın incecik çizildi.
- Dikkat: Görev adımında kol, doğru açının yakınında biraz ağırlaşır; parmakla tutturulabilsin diye. Kaldırılırsa telefonda görev bitmez.

### kasik: Kaşıkta neden baş aşağısın?
6. sınıf, 6.4.3. Kâğıt `#E2D4F0`.

- Fikir: Çukur ayna uzaktakini ters, çok yakındakini düz ve büyük gösterir.
- Hesap: Kaşık gerçek bir küresel aynadır. Görüntü ışın izlenerek nokta nokta bükülür. Bulanıklık gözün odaklanabildiği en yakın uzaklıktan gelir.
- Sadeleştirilen: Kaşık çocuk boyuna büyütüldü.
- Dikkat: Görüntü her karede yeniden bükülür, çocuğun çizimini ağırlaştırma. Bulanık bölge hata değil, gerçekten öyledir.
- Sınır: Program 6.4 özel ışınlarla çizime ve bağıntıya girmez.

### elma: Kırmızı elma yeşil ışıkta ne renk görünür?
6. sınıf, 6.4.4, 6.4.6. Kâğıt `#1D1A28`.

- Fikir: Bir cismi, yansıttığı ışığın renginde görürüz.
- Hesap: Görünen renk = ışığın rengi x yüzeyin geri yansıttığı pay; çarpma ekran renginde değil, doğrusal ışıkta yapılır. Gizli yazı da bu çarpmadan kendiliğinden belirir.
- Sadeleştirilen: Işıklar katıksız kırmızı, yeşil, mavi sayıldı.
- Dikkat: Lamba düğmelerindeki baş harfler renkleri ayırmakta zorlanan öğrenciler içindir, kaldırma. Nesnelerin renklerini değiştirirsen gizli yazı görünmez olabilir ya da baştan belli olur.

### prizma: Beyaz ışığın içinde ne var?
6. sınıf, 6.4.5. Kâğıt `#241B2E`.

- Fikir: Beyaz ışık bütün renklerin karışımıdır; prizma eklemez, ayırır.
- Hesap: Her renk için kırılma ayrı izlenir, renkler gözün duyarlığına göre (CIE 1931) toplanır ve hepsi üst üste gelince tam beyaz eder.
- Sadeleştirilen: Renklerin açılması büyütüldü. Gerçek renk çarkı grimsi görünür.
- Dikkat: En ağır sahnedir. Hareket sırasında çözünürlük düşer, durunca netleşir; gökkuşağının zemini bir kez çizilip saklanır. Bunlar kaldırılırsa kare süresi 80 milisaniyeye çıkar.
- Sınır: Program 6.4.5 ışık filtrelerine ve ışık spektrumuna girmez. Dersteki "ışık tayfı" sözü yalnız bir addır, üstüne bilgi ekleme.

### balon: Balon güneşte neden şişer?
6. sınıf, 6.5.1. Kâğıt `#BFE4F4`.

- Fikir: Isınan maddenin tanecikleri hızlanır ve birbirinden uzaklaşır; tanecik büyümez.
- Hesap: Balonun duvarını dışarı iten yalnız taneciklerin vuruşlarıdır, içeri iten dış hava ve lastiktir. Tellerde gerçek genleşme: 50 metrelik açıklıkta alüminyum, -15 ile 45 derece arası.
- Sadeleştirilen: Bilye yüzde 10 büyür (gerçekte binde birkaç), telin sarkması yedi kat büyük çizilir.
- Dikkat: Balonun beş sabiti (`V0, V1, P0, KL, MU`) birlikte ayarlandı, tek başına oynatma. Güneş ufuktan 60 derece yukarıda, sağdadır; ağacın gölgesi bu yüzden sola eğik düşer. Isınan halkanın deliği de büyür.

### kutuk: Koca kütük yüzerken küçük çivi neden batar?
6. sınıf, 6.5.3, 6.5.4. Kâğıt `#F3D5DF`.

- Fikir: Yüzüp batmayı büyüklük değil, aynı yere ne kadar madde sığdığı belirler.
- Hesap: Kaldırma kuvveti batan parçanın alanından ve o parçanın ortasından gelir; dönme de dalga da su düzeyinin yükselmesi de bu hesaptan çıkar.
- Sadeleştirilen: İki boyutlu, düşüşler yavaşlatıldı. Küpteki noktalar tanecik değil, eşit madde payıdır.
- Dikkat: Tahta küp köşesi aşağıda yüzer; hata değil, doğru sonuçtur. Su ve cisim hesabı `yuzenbuz` ile ortaktır, birinde bulunan hata ötekinde de düzeltilir. Programın sözcüğü "yoğunluk"tur, "özkütle" yazma.

### yuzenbuz: Buz neden suyun üstünde durur?
6. sınıf, 6.5.5. Kâğıt `#0F3B57`.

- Fikir: Su donunca tanecikleri daha seyrek dizilir, buz bu yüzden yüzer.
- Hesap: Donan su yüzde 9 büyür. Büyüteçte aynı pencereye suda 48, buzda 44 tanecik düşer (gerçek oran). Öğrencinin çizdiği buzdağı gerçekten yüzdürülür, onda dokuzu suyun altında kalır.
- Sadeleştirilen: Dizilişler ve buzdağı iki boyutlu. Göl gerçekte haftalarda donar.
- Dikkat: Göldeki buz kalınlaştıkça daha yavaş büyür, çünkü kalın buz altını korur. Çok küçük çizimde sahne "Biraz daha büyük çiz" der, dağ yapmaz. `kutuk` dersinden sonra gelir.

### tel: Hangi tel ampulü daha parlak yakar?
6. sınıf, 6.6.2. Kâğıt `#4A2233`.

- Fikir: Kısa ve kalın tel elektriğe daha az direnir, maddesi de önemlidir.
- Hesap: Pil, ampul (6 ohm) ve deneme teli art arda. Telin direnci boyla artar, kesitle azalır; bakır, demir, krom-nikel için gerçek öz direnç oranları. Noktaların sürati akımla orantılıdır.
- Sadeleştirilen: Teller kalın çizildi, oranları doğru. Ampulün direnci sabit sayıldı.
- Dikkat: Akım devrenin her yerinde aynıdır: Noktalar uzun telde değil, bütün devrede yavaşlamalı. Elektrik "yolda tükenmez". Oda ampulle aydınlanır (`KARA`, `AYDIN`).
- Sınır: Program 6.6.2 bağıntıya, 6.6.3 Ohm Yasası'na girmez.

## 7. sınıf

### enerji: Top karşı yokuşta nereye kadar çıkar?
7. sınıf, 7.2.2, 7.2.3. Kâğıt `#CFE6EC`.

- Fikir: Sürtünme yoksa top, bırakıldığı yüksekliğe çıkar.
- Hesap: Sürat her an yükseklik farkından hesaplanır, bu yüzden enerji zamanla kaymaz. Topun içindeki sarı (hareket) ile mavi (yükseklik) alanlar tam orantılıdır.
- Sadeleştirilen: Topun dönmesi yok.
- Dikkat: Sürtünme ekleme; eksilen enerji son sorunun konusudur. Sarı ile mavinin anlamı cümledeki küçük noktalarla anlatılır, renk değişirse orası da değişir.
- Sınır: Program 7.2.2 kinetik ve potansiyel dışında enerji türüne, 7.2.3 bağıntıya girmez.

### kutu: Kapağın altında ne var?
7. sınıf, 7.5.2. Kâğıt `#E4E2F3`.

- Fikir: Göremediğin bir şeyi, ona çarpıp dönenlerden anlayabilirsin.
- Hesap: Bilyeler gizli şekilden geldikleri açıyla seker. Atomda artı yüklü 59 parçacığı çekirdek uzaklığın karesiyle azalan bir kuvvetle iter; çoğu dümdüz geçer, biri geri döner.
- Sadeleştirilen: Çekirdek çok büyük çizildi. Gerçek deneyde yaklaşık sekiz bin parçacıktan biri geri seker.
- Dikkat: Parçacıklar karışık sırayla atılır, geri seken sona doğru gelir ki sınıf "hepsi geçiyor" demeye başlamış olsun. Kapak ancak karar verince kalkar; şekli önceden göstermek dersi bitirir.

### zipla: Zıplayan topun enerjisi nereye gidiyor?
7. sınıf, 7.2.3. Kâğıt `#F7E7B4`.

- Fikir: Enerji yok olmaz, her çarpışta bir bölümü ısıya döner.
- Hesap: Topun filmi kesin hesaptır (`Film`). Her çarpıştan sonra yüksekliğin 0,7071'i kalır, bu yüzden ikinci çarpıştan sonra enerjinin tam yarısı ısıdır; top 12 çarpışta, 5,5 saniyede durur. Yükseklik, hareket, ezilme ve ısı paylarının toplamı her an 1'dir. Film zamana göre hesaplanır, geri sarınca aynı değerler çıkar. Dördüncü adımda süper topta 0,82, tenis topunda 0,55, hamurda 0 kalır; ilk çarpışta yüzde 18, 45 ve 100 ısı çıkar.
- Sadeleştirilen: Kaybın hepsi ısı sayılır; ses ve hava sürtünmesi yok. Topun yana kayması yalnız izleri ayırmak içindir, sütuna katılmaz. Isı kamerası abartır: 1 metreden düşen top gerçekte derecenin yüzde birinden az ısınır.
- Dikkat: İlk üç adım aynı filmi kullanır; kalan oranı (`Math.SQRT1_2`) değiştirirsen "yarısı ısı" hedefi, bayrağın yorumu ve sunum tuşunun durduğu an (3,35) da değişmeli. Sütunun mavisi topun altıyla aynı yükseklikte biter, ikisinin ölçeğini (`HB`) ayırma. Mavi ile sarı `enerji` dersindeki anlamdadır, açık mavi ezilen topun esneklik enerjisidir. Isı renkleri `demir`, bisikletli `bisiklet` dersinden kopyadır. Filmi geri sarınca ısı topa döner; bunu burada açıklama, `film` dersinin konusudur.
- Sınır: Program 7.2.3 matematiksel bağıntıya girmez.

### cubuk: Suya giren çubuk neden kırık görünür?
7. sınıf, 7.4.1. Kâğıt `#A6D8D2`.

- Fikir: Işık sudan çıkarken yön değiştirir, göz ise onu düz gelmiş sanır.
- Hesap: Kırılma gerçektir (Snell, su 1,33): `gecis`, noktadan göze giden ışının yüzeyi nerede geçtiğini bulur. Havuzda suyun altındaki her nokta o geçiş yerinde çizilir; kırık görünen çubuk ve sığ görünen taban bundan çıkar. Yandan bakışta görünen yer (`gorunen`), ışının geriye uzantısının noktanın düşeyini kestiği yerdir. Balıkçıl, gagasının ucu yolu üstünde gerçek balığa değerse yakalar.
- Sadeleştirilen: Kırılma için su yüzeyi dümdüzdür, dalgalar yalnız süstür. Yüzeyden yansıma çizilmez. Tek gözle bakılır.
- Dikkat: Balıkçılın gördüğü balık ile gerçek balığın arası 47 ile 53 birimdir, yakalama payı 34'e 18. `YERLER` değişirse görünen yere dalan yine kaçırmalıdır, yoksa ders tersini öğretir. "Dal" düğmesindeki `S._bas === S.t` denetimi kumanda tuşunu elle basıştan ayırır; kaldırılırsa kumandayla görev bitmez. Havuz (`havuzT`) ve son sahne (`katman`) bir kez çizilip saklanır: Kendiliğinden oynayan bir şey eklersen saklanan resimden sonra çiz.
- Sınır: Program 7.4.1 sınır açısına ve tam yansımaya girmez. 4. adımda ışık bu yüzden havadan suya gider.
- Kaynak: Balıkçıllar kırılmayı gerçekten hesaba katar: Katzir ve Intrator, J. Comp. Physiol. A 160 (1987) 517-523; Katzir, Lotem ve Intrator, J. Comp. Physiol. A 165 (1989) 573-576.

### buyutec: Büyüteç ışığı nereye toplar?
7. sınıf, 7.4.2. Kâğıt `#27466B`, yazı `#F5F8FF`. Sesli: Siyah balon patlar.

- Fikir: Kenarı ince mercek uzaktan gelen ışığı tek noktada toplar, kenarı kalın mercek dağıtır.
- Hesap: Işınlar `yol` ile izlenir: Paralel gelen her ışın merceğin iki yüzünde yarı yarıya bükülüp odağa gider, kenarı kalın mercekte odaktan geliyormuş gibi açılır. Lekenin yarıçapı `R * |1 - h / f|` (1. adımda R 11,5 ve f 23 santimetre), parlaklığı alanıyla ters orantılıdır. Merceğin bombesi, kırılma indisi 1,5 olan camın o odak uzaklığı için gerektirdiği kadardır. Siyah balonun ısınması da lekenin alanından gelir, odak üstündeyken yaklaşık bir saniyede patlar.
- Sadeleştirilen: Mercek kusursuzdur, renklere ayırmaz. Odaktaki leke görülsün diye dört kat büyük çizildi (yarıçapı 0,42 santimetre, gerçekte 0,11). Saydam balon ışığı bükmez ve hiç ısınmaz.
- Dikkat: "Büyüteçle Güneş’e asla bakma, gözünü yakar." uyarısı 1. adımın sonundan kalkmasın. O adım, leke önce en küçük olup sonra yeniden büyümeden bitmez. 3. adım, odak saydam balonun tam tepesindeyken başlar ki orada toplanan ışığın bir şey yapmadığı görülsün; `M2` ya da `BL` değişirse bu kayar. Duran sahne `katman` ile saklanır: Duman gibi kendiliğinden oynayan bir şey eklersen `katman`dan sonra çiz. `arac.js` içindeki `S.buyutec` başka bir araçtır (`boya`, `surtunme`, `yuzenbuz` ve `gozluk` kullanır), bu dersle ilgisi yoktur.
- Kaynak: Su dolu şişenin yangın çıkarması, yalnız her şey denk gelince: https://www.livescience.com/62899-water-bottle-fire.html

### gozluk: Gözlük bulanıklığı nasıl düzeltir?
7. sınıf, 7.4.2, 7.4.3. Kâğıt `#F3D2DB`.

- Fikir: Işınlar tam ağ tabakada buluşunca net görürüz; gözlük camı buluşma yerini kaydırır.
- Hesap: Göz tek mercektir, çocukların gözleri yalnız uzunlukça ayrılır (olağan 200, Ela 246, Deniz 172 birim). `yol` ışını önce gözlük camında, sonra göz merceğinde kırar. Ağ tabakaya düşen lekenin yarıçapı (`leke`) kesitteki ışınları, görülen resmin bulanıklığını ve yüzün gülmesini birlikte belirler. Bulanık resimde her nokta gerçekten o büyüklükte yuvarlak bir lekeye yayılır (`yay`). `uygun`, o göze en net gösteren camı bulur: Kaydırıcıda (-1 ile 1 arası) Ela için -0,42, Deniz için 0,71.
- Sadeleştirilen: Uzunluk farkı büyütüldü, gözlük camı gözden uzağa çizildi. Miyopluk ve hipermetropluk yalnız göz uzunluğuyla anlatılır, gerçekte saydam tabakanın eğriliği de etkiler. Ağ tabakadaki görüntünün gerçekte ters olduğu söylenmez.
- Dikkat: `ELA`, `DENIZ`, `UZAK`, `YAKIN` ya da `PMAX` değişirse `uygun` değerlerinin kaydırıcının uçlarından uzak kaldığına bak. Uca dayanırsa 3. adım bitmez, 4. adımda doğru gözlük bile netleştirmez. Bulanıklık için `filter` kullanma, Safari tuvalde tanımaz. Bulanık resim her değişmede yeniden hesaplanır; enini (288 ve 480 nokta) büyütme. Kitaptaki yazı, telefonda okunsun diye üç kısa satırdır.
- Kaynak: MSD Manual, Overview of Refractive Error (miyopta odak ağ tabakanın önünde, göz uzun, çukur mercek; hipermetropta tersi). Göz kısmanın iğne deliği gibi çalışması: Wikipedia, Pinhole occluder.

### altin: Altını altın yapan nedir?
7. sınıf, 7.5.1, 7.5.5. Kâğıt `#3A2A14`.

- Fikir: Bir elementin kimliği çekirdeğindeki proton sayısıdır.
- Hesap: Çekirdekler gerçek sayıdadır: altın 79 proton 118 nötron, kurşun 82 proton 126 nötron; hafif elementlerde en yaygın çeşidin nötronu kendiliğinden tamamlanır (`EL`). Büyük çekirdeğin 208 topu önceden hesaplanmış bir dizilişten gelir (`PAKET`, içten dışa sıralı), küçük çekirdekler merkeze çekilen ve birbirinin içine giremeyen toplarla canlı kurulur (`Kume`). Kart her karede çekirdekteki protonu sayar: Tutulan proton atomun dışına çıktığı anda element değişir.
- Sadeleştirilen: Çekirdek çok büyük çizildi, gerçek atom çekirdeğinin yaklaşık yirmi bin katı genişliktedir. Renkler gerçek değil. Elektronu eksilen atomun yüklü kaldığı söylenmez. Bir nötronu eksik altın gerçekte günler içinde bozunur; 4. adımda yalnız üç proton çıkar, nötronlar kalır.
- Dikkat: Elektronlar bilerek bulut gibi gösterilir: Nokta belirir ve söner, dolanmaz. Yörünge çizgisi ekleme. Proton turuncuya benzemesin diye kızıl, neon tabela da bu yüzden pembedir. Yeni element eklersen `EL`, `ZR` ve `IK` (resmi) birlikte dolmalı. 3. adımın ipucu cümlesi "Helyumda", "Karbonda" diye kurulur; hedef değişirse ek de değişir. Karttaki balon ile kalemin hareketi `IK[2]` ve `IK[6]` içindedir (`ucan`, `yazan`).
- Dikkat: 1. adımda sonuç için üç parçanın da çıkmış olması gerekir; bir parça elde unutulursa kumanda yine bitirir (`zorla`), bunu bozma. Kart, bulutun zemini, tablo ve simyacının odası `sakla()` ile bir kez çizilir.
- Sınır: Yörünge şeması ve elementlerin sınıflandırılması yok. Tablo ilk 18 elementin yerini gösterir; grup, periyot, metal gibi sözler geçmez.
- Kaynak: CERN'de kurşundan altın: https://home.cern/news/news/physics/alice-detects-conversion-lead-gold-lhc

### duvar: Balon duvara neden yapışır?
7. sınıf, 7.6.2, 7.6.3. Kâğıt `#CBE3B4`.

- Fikir: Sürtünce eksi yükler bir cisimden ötekine geçer. Aynı yükler iter, zıt yükler çeker; yüklü cisim yüksüz cismi de çeker.
- Hesap: Yük sayısı hiç değişmez: Saçta 6 artı 6 eksi, balonda 2 artı 2 eksi vardır, sürtündükçe yalnız eksiler geçer (`gecir()`). Saç 22 tel, her tel 11 düğümlü bir zincirdir. Saçta ve asılı balonda kuvvet uzaklığın karesiyle azalır, suda biraz daha dik azalır; asılı balon sarkaç gibi salınır. Musluk suyu tanecik tanecik düşer, balona doğru bükülür ve bardağa yalnız ağzından girer.
- Sadeleştirilen: Yük sayısı temsilîdir, duvardaki kayma ve suyun kıvrımı büyütülmüştür. Islanan balon gerçekte yükünü yitirir, derste yitirmez.
- Dikkat: Yük yalnız balon saçın üstünde gezerken artar, ölçüsü gezdiği yoldur (820 birimde dolar). Az sürtülen balon duvarda tutunamaz, düşer; bu bilerek böyledir. Yer çekimi, su ve balon sayıları birlikte ayarlandı: Çekim artarsa su bardağı aşar. Balona değen su artık çekilmez, yoksa çevresinde dolanır. 3. ve 4. adımda balon beyaz bir çubuktadır, bırakınca düşmesin diye. Tek turuncu şey tutulan balondur, asılı balon bu yüzden mordur.
- Sınır: Artı yükler hiç yer değiştirmez; cümleler "eksi yükler geçti" der, "elektron" demez.

## 8. sınıf

### mevsim: Yazın Güneş’e daha mı yakınız?
8. sınıf, 8.1.1. Kâğıt `#1E2F66`.

- Fikir: Mevsimleri yapan yakınlık değil eksen eğikliğidir: Güneş'e eğik olan yarıya ışık daha dik gelir.
- Hesap: Uzaklık gerçek yörüngeden çıkar (dış merkezlik 0,0167; 3 Ocak'ta 147,1, 5 Temmuz'da 152,1 milyon km), yolun biçimi ve şerit metre de aynı ölçektedir. Öğle Güneş'inin yüksekliği enlem, gün ve eğiklikten hesaplanır (`ogle()`): Türkiye (39 kuzey) 74,4 ile 27,6 derece, Avustralya (30 güney) 83,4 ile 36,6 derece arasında gezer. Ağaçlar bir günde gelen ışıktan (`gunluk()`), 28 derece, yani yaklaşık bir ay gecikmeyle çizilir (`isi()`, `hal()`, `gorunus()`); eksen dikleşince hepsi kendiliğinden aynı olur. 2. adımda aydınlanan yer, demetin eninin yüksekliğin sinüsüne bölümüdür. Son sahnedeki Güneş 80. enlemde 21 Haziran gecesinin gerçek yolunu izler.
- Sadeleştirilen: Güneş, Dünya ve aradaki uzaklık ölçekli değil. Dünya kendi çevresinde dönmez; küre, konuşulan ülke görünsün diye çevrilir. Pencereler hep öğle vaktini gösterir. Sıcaklık yalnız ışıktan hesaplanır, deniz ve rüzgâr yok. Dönüm günleri ile en yakın gün yıldan yıla bir iki gün oynar.
- Dikkat: `lam` Dünya'nın yoldaki yeridir: 0 21 Mart, 90 21 Haziran, 180 23 Eylül, 270 21 Aralık; `TK` onu takvime çevirir. Dünya kuzeyden bakınca saatin tersine döner, eksenin kuzey ucu ekranda hep sağa yatıktır, bu yüzden haziran solda, aralık sağdadır. Birini değiştiren hepsini değiştirmeli. Cümlelerde "eğildi" değil "eğik" denir: Eksen kıpırdamaz, dersin düzelttiği ikinci yanılgı budur.
- Dikkat: Gök, yol, taşlar, buzlar ve ağaçlar bir kez çizilip saklanır (`sakla()`); çizimi etkileyen yeni bir değişken eklersen anahtarına da ekle. Kısa telefonlarda (yükseklik 720'den az) yerleşim ayrıdır (`kucuk`, `yan`): `yerles` içine dokununca 320×568 boyunda da dene, orada yarıçap eksiye düşüp sahneyi durdurmuştu.
- Kaynak: Mevsim başlangıçları ile en yakın ve en uzak gün: https://aa.usno.navy.mil/data/Earth_Seasons

### tahterevalli: Küçük çocuk babasını tahterevallide nasıl kaldırır?
8. sınıf, 8.2.1. Kâğıt `#BFE08E`.

- Fikir: Kuvvet kadar destekten uzaklığı da önemlidir; uzaktaki küçük kuvvet yakındaki büyük yükü kaldırır.
- Hesap: Tahtayı ağırlık çarpı uzaklıkların farkı döndürür (baba 3, çocuk 1, her yanda 6 çizgi). Çocuk uçtayken baba ortaya 2 çizgiden biraz daha yakınsa kalkar. Kayanın yükü 1,75 çocuktur: Destek kayaya kalas boyunun yüzde 24'ünden yakınsa kaya az yükselir, yüzde 24 ile 36 arasında top kurtulur, daha uzaktaysa kaya kalkmaz. Kapıda fare hep aynı kuvvetle iter; duran menteşe, kapı eninin yüzde 64'ünden uzakta itilince döner.
- Sadeleştirilen: Tahta ve kalas ağırlıksız, kayanın kalasa bindirdiği yük hep aynı, topun ezilmesi yalnız gösterim. Tahtaya küçük bir kendi dengesi eklendi (`salla` içindeki `2 * Math.sin`), yoksa eşitlikte yataya dönmez.
- Dikkat: İkinci adım ancak `fark()` tam sıfır olunca biter. İkili bu yüzden 2,52 ve 1,48'de oturur, toplamları tam 4'tür; yerlerini değiştirirsen toplamı koru. `YUK`, `GEREK` ve topun boyu birbirine bağlıdır: Birini değiştirince üç sonucun da (kıpırdamadı, az kalktı, kurtuldu) çıktığını dene.
- Dikkat: Kapı sahnesi geniş ekranda çeyrek tur dönüktür (`G.yan`); yer hesabını `kapiNokta` ile yap. Eklemli insan çizimi (`insan`, `eklem`, `uzuv`) `makara` dersinde de vardır.

### makara: Ağır kovayı tek başına nasıl kaldırırsın?
8. sınıf, 8.2.1, 8.2.2. Kâğıt `#F0DBB2`.

- Fikir: Yük daha çok ipe ya da daha uzun bir yola yayılınca az kuvvet yeter, karşılığında yol uzar.
- Hesap: Kuvvet birimi taştır. İpin boyu hiç değişmez: Kova yükselince öteki uçtan, yükselmenin ip sayısı katı kadar ip gelir (1, 2 ya da 4); makaralar da geçen ip kadar döner. Rampada fıçıyı geri çeken kuvvet, 3 çarpı yükseklik bölü rampa boyudur. Çocuğun gücü 1 olduğu için rampa, yüksekliğin 3 katından uzun olunca fıçı çıkar.
- Sadeleştirilen: Sürtünme yok; ip, makara ve boş kova ağırlıksız. Çocuğun gücü de ağırlığı da 1 taş sayılır, bu yüzden 1 ve 2 ipte kendisi havaya kalkar. Eşit yükte kova aslında bırakıldığı yerde durur; sahnede onu son taşın vuruşu kaldırır.
- Dikkat: Kovayı taşıyan ipler gözle sayılabilmeli, üstlerindeki küçük taşlar da yükün paylaşımını göstermeli. İpin yolu, makaralar ve taşıyan parçalar `sistem(n, h)` içinde birlikte hesaplanır; yalnız birini değiştirme. Yeni bir ip sayısı eklersen `cekis`, `palangaSahne` ve başarı koşulundaki 4'leri de değiştir.
- Dikkat: Yerdeki dört ip sırasının her biri, kovanın çıktığı yol (`G.hr`) boyundadır; "4 kat uzun çektin" cümlesinin kanıtı odur. Dördüncü adımda "Makara da rampa da" yazma: İlk adım, sabit makaranın yükü hafifletmediğini gösterir.
- Dikkat: İp `halat`, kedi `yay`, insan çizimi `tahterevalli` dersinden kopyadır. Kare süresi en yüksek adım üçüncüsüdür, oraya yeni ayrıntı eklerken ölç.

### kar: Kar ayakkabısı neden kara gömülmez?
8. sınıf, 2018 programı, Basınç ünitesi. Kâğıt `#A8C8EA`. Sesli: Üçüncü adımda balon patlar.

- Fikir: Aynı ağırlık daha geniş yere yayılınca bir kareye düşen kuvvet azalır, bu yüzden daha az batar.
- Hesap: Batma, ağırlık bölü alandır. İlk adımda botun alanı 1, kar ayakkabısınınki 5 sayılır; iki çocuk kara aynı süratle değer, 1,52 ve 0,304 birim batar. İkinci adımda ağırlık 12 ok parçasıdır, taban 3, 4, 6 ya da 12 kare olur, kare başına 12 bölü kare sayısı kadar parça düşer. Balonda kitabın ağırlığı 12 birimdir, bir çiviye 0,6 birimden çoğu düşünce patlar: 1, 4 ve 9 çivi patlatır, 25 ve 100 çivi tutar. Raptiyede parmağın 6 parçalık itişi başta 6 kareye, uçta tek kareye biner.
- Sadeleştirilen: Gerçek kar sıkıştıkça sertleşir, burada batma basınçla, yani ağırlık bölü alanla tam orantılıdır. Alan oranı, kitabın ağırlığı ve balonun sınırı temsilîdir.
- Dikkat: Ok parçalarının toplamı her genişlikte 12 kalmalı, "Toplam hep 12" cümlesi buna dayanır; yeni bir genişlik eklersen 12'yi tam bölsün, `enYakin` ile `kOf` işlevlerini de değiştir. Taban genişlerken çocuk havaya kalkar, bırakınca yeni kara iner; karın onu yukarı ittiği sanılmasın diye böyledir.
- Dikkat: Çiviler gerçekten seçilen sayıdadır ve eşit aralıklıdır (`KENAR` bir kenardaki sayıdır). `SINIR` ya da kitabın 12'si değişirse hangi sayıların patlattığını yeniden dene. İlk adımda çocuklar atlayana kadar `sakla` içindeki hazır resimdedir; bekleyen çocuğa hareket eklersen onu oradan çıkar. Kuvvetin rengi `#D3315F`, bu dersten sonra gelen `baraj` dersinde de aynıdır.

### baraj: Baraj duvarının altı neden daha kalın?
8. sınıf, 2018 programı, Basınç ünitesi. Kâğıt `#D5CBE6`.

- Fikir: Su, derine indikçe daha kuvvetli iter; bunu suyun çokluğu değil derinliği belirler.
- Hesap: Delikten çıkan suyun sürati, 2 çarpı yer çekimi çarpı derinliğin kareköküdür; her su parçası kendi yolunda düşer, kaptan eksilen su tepside birikir, su azaldıkça fışkırma zayıflar. Balonda okun boyu derinlikle orantılı, balonun hacmi basınçla ters orantılıdır; sahnenin 1 birimi 5,7 metredir, balon 30 metreye iner. Barajda bir sıranın istediği blok, 1,19 çarpı o sıranın derinliğidir; alttan üste en az 5, 3, 2 ve 1 blok, 12 bloktan 11'i eder. Göl ile boruda topu iki yandaki su boyunun farkı iter, su hacmi korunur, boylar eşitlenince top durur.
- Sadeleştirilen: Suyun delikten geçerken yavaşlaması ve balon lastiğinin gerginliği yok. Barajın her sırası tek başına dayanır; gerçek barajın devrilmesi ve kemer biçimi hesapta yoktur.
- Dikkat: Masa (`ST` 4,05) su boyundan (`H0` 3,9) yüksektir. Su boyunun yarısına inerse ortadaki su alttakinden uzağa düşer, resim cümleyi yalanlar. Göl adımındaki kesik çizgi gölün su boyudur, borudakiyle karşılaştırmak içindir. Bardaktaki su (`DOK` 1,5) 2,3'ü geçerse top geçidin sonuna dayanır, boylar eşitlenmez.
- Dikkat: `IT`, su boyu ya da blok sayısı değişirse üç şeyi dene: 3-3-3-3 yıkılmalı, 5-3-2-1 12 bloğa sığmalı, zayıf olan sıra kendi yerinden patlamalı. Sunum tuşu 5-4-2-1 dizer (`H = [5, 4, 2, 1]`).

### uzayses: Uzayda patlama duyulur mu?
8. sınıf, 8.4.2. Kâğıt `#24343F`. Sesli.

- Fikir: Ses titreşimdir, yayılmak için titreşecek bir madde ister; boşlukta yayılmaz.
- Hesap: Fanusta zilin sesi içerideki havaya bağlıdır (gücü havanın 1,4'üncü kuvveti), her tam pompa çekişi havanın 0,26'sını alır. Davulda hava, birbirine yaylarla bağlı 90 parçalık gerçek bir dalga hesabıdır; dalga kulağa geniş ekranda 1,6, telefonda 1,1 saniyede varır. Yarışta hızlar 340, 1480 ve 5100 metre/saniye; demir yarım saniye sürsün diye hepsi aynı oranda yavaşlatıldı, su 1,7, hava 7,5 saniyede varır.
- Sadeleştirilen: Havanın tanecikleri gerçekte hiç durmaz ve sayısız çoktur, burada dalga görünsün diye az ve sakindir. Gerçek fanusta sesin kısılmasının asıl nedeni, seyrek havanın zili ve camı titreştirememesidir; içeride biraz hava hep kalır.
- Dikkat: Sarı tanecik kesikli halkanın içine geri dönmelidir; ona ayrıca kıpırtı ya da kayma verme, dersin kanıtı budur. Saatin altındaki sünger süs değildir: "Titreşim masadan geçmez mi?" sorusunu kapatır. Gökyüzü, Ay'ın yeri ve üç yolun duran tanecikleri `fon` ile bir kez çizilip saklanır; oynayan bir şeyi oraya koyarsan donar. Zil, öğrenci ilk seçimi yapınca duyulur.
- Kaynak: Kasklar, Rochester Üniversitesi: https://www.rochester.edu/newscenter/apollo-astronauts-aldrin-armstrong-moore-390062/ . Fanus, UCLA: http://demoweb.physics.ucla.edu/content/40-bell-vacuum

### ses: İnce sesle kalın sesin farkı ne?
8. sınıf, 8.4.3. Kâğıt `#F5CFD3`. Sesli.

- Fikir: Daha sık titreşen tel daha ince ses verir.
- Hesap: Boş tel 196 hertz. Telin sesi boyuyla ters, gerginliğinin kareköküyle doğru orantılıdır (`frek`). Kulağa giden ses, telin titreşimi ve kâğıttaki iz aynı sayıdan çıkar; görüntü yaklaşık 90 kat ağır çekimdir. Perdeler on iki eşit aralıktır, baykuşun sesi dokuzuncu perdedir (330 hertz). Şişede ses, suyun üstünde kalan havanın boyundan hesaplanır.
- Sadeleştirilen: Telin yalnız ana titreşimi çizilir. Gerçek bağlamada aradaki perdeler de vardır. Baykuşun sesinin perdesi dersin aralığına göre seçildi, bir kayıttan ölçülmedi.
- Dikkat: İkinci adımda kayıt süresi, boş tel tam 4 kez titreşsin diye `4 / 2.2` saniyedir. `YAVAS` ya da `KAYIT` değişirse sayılar, seçenekler ve cümle birlikte bozulur. Üçüncü adımda başarı payı yüzde 2,5'tir, komşu perde yüzde 6 uzaktadır; pay büyürse yanlış perde de kabul edilir. Bağlama `sazResim` ile bir kez çizilir, `G.y0` tam sayı kalmalıdır; yoksa resim bulanır ve kareler yavaşlar.

### yarasa: Yarasa karanlıkta duvarı nasıl bulur?
8. sınıf, 8.4.5. Kâğıt `#150F21`. Sesli.

- Fikir: Ses duvardan geri döner, dönüş süresi duvarın uzaklığını söyler.
- Hesap: Yarasadan 220 ışın çıkar (ikinci adımda 180), her biri ilk çarptığı duvarda durur. Halkanın kırılması, duvarın parlama anı ve kulağın ışıldaması bu uzaklıklardan çıkar: Gidiş geliş süresi, iki kat uzaklık bölü hızdır. İkinci adımda geniş ekranda yakın duvardan ses 1,3, uzak duvardan 2,2 saniyede döner. Görevde ses 1,3 saniyede bir kendiliğinden yollanır.
- Sadeleştirilen: Ses çok yavaşlatıldı ve duyulsun diye kalınlaştırıldı; gerçek yarasa sesini duyamayız. Taş, tahta ve yosunun geri yolladığı pay (0,95, 0,7, 0,22) göze göre seçildi, ölçü değil. Yarasalar kör değildir.
- Dikkat: Parlayan duvar, çarpma ve süreler aynı köşe listesinden (`D.L`) çıkar; mağarayı değiştirince üçü birlikte değişir. İkinci adımda sağdaki duvar her ekranda yakın olan kalmalıdır, doğru yanıt sabittir. Görevde duvara değmenin cezası yoktur ve olmamalıdır. Koridorun yarı eni (70, dik ekranda 53) yarasanın yarıçapından (36 ve 27) geniş kalmalı, yoksa yarasa geçemez.
- Sınır: Program yankı olayına girmez. Dersin hiçbir cümlesinde bu sözcük yoktur; "geri dönen ses", "yansıma" ve "soğurulma" denir.
- Kaynak: Yumuşak tüyün sesi soğurması, Bristol Üniversitesi: https://www.bristol.ac.uk/news/2020/february/deaf-moths.html

### ampuller: Bir ampul sökülürse ötekiler söner mi?
8. sınıf, 8.6.1. Kâğıt `#1F4A3C`.

- Fikir: Tek yol kesilince bütün ampuller söner; her ampulün kendi yolu varsa ötekiler yanmayı sürdürür.
- Hesap: Her ampul 1 birim direnç, pilin gerilimi 1. Düğüm denklemleri her karede yeniden çözülür (`coz()`), bağlantı nasıl değişirse değişsin sonuç doğrudur. Tek yolda n ampulün her birinden 1/n, ayrı yollarda her birinden 1 akım geçer. Parlaklık akımın 0,8'inci kuvvetidir. Noktaların aralığı hep aynıdır (`AR`), süratleri akımla orantılıdır; pilin içinden de geçerler.
- Sadeleştirilen: Ampulün direnci sabit, pil yorulmaz ve iç direnci yoktur. Gerçekte ayrı yollarda pil daha çabuk biter.
- Dikkat: Evdeki bulmacada iki fiş, üç yuva vardır (`U`, `J`, `L`). Dokuz yerleşimin hepsine uyan bir cümle vardır (`bak()`) ve hiçbiri kısa devre yapmaz; yuva ya da fiş eklersen ikisini de yeniden denetle. Ev tek yolla başlar, çünkü öğrenci önce sorunu görmelidir. Haleler ve noktalar bir kez çizilip kopyalanır (`resim()`), her karede yeniden çizilirse eski bilgisayarda takılır. Telefonda 1. ve 4. adımın düğmeleri iki satırdır, `iki: true` kalmalı. Son adımdaki güvenlik cümlesi kalmalı. Ampulün çizimi (`ampul()`, `IC`, `SAR`) `dinamo` dersinde de vardır.

### dinamo: Mıknatısı oynatınca ampul nasıl yanar?
8. sınıf, 8.6.8. Kâğıt `#4A2A50`.

- Fikir: Mıknatıs tel sarımına göre hareket ettikçe elektrik oluşur, durunca biter. Santraller de mıknatısı döndürür.
- Hesap: Mıknatıs iki kutup sayılır, her halkadan geçen akı hesaplanır (`aki()`). Gerilim, bütün halkalardaki akının bir saniyedeki değişimidir. Noktalar akıyla birlikte kayar: Mıknatıs girerken bir yana, çıkarken öteki yana. Hızlı sallayınca bir sarım 0,3, üç sarım 0,7, altı sarım tam parlaklık verir. Dönen mıknatısta gerilim dönme hızıyla büyür; çark ile mıknatıs arasındaki oran iki makaranın oranıdır (40/13).
- Sadeleştirilen: Ampulün direnci sabittir, sarımların direnci yoktur. Lamba yanınca kolun ağırlaşması çizilmez, son soruda konuşulur.
- Dikkat: Işık bilerek geç söner (`isit()`, `bekle`): Gerçek değişimi izleseydi hızlı sallarken saniyede altı kez parlayıp sönerdi, ışığa duyarlı öğrenci için sakıncalıdır. Zemin de bu yüzden hep aynı koyu renktir. Mıknatısın hızı 950 birimle sınırlıdır (`HIZ`); sınır kalkarsa tek sarım da tam parlar ve 2. adımın sonucu bozulur. Lambanın sönmemesi için kolun saniyede yaklaşık 0,4 tur dönmesi yeter. Kayış, makaralar, kol, çark ve mıknatıs aynı açıdan (`W.a`) çizilir, birini ayrı döndürme. Ampulün çizimi `ampuller`, bisikletlinin çizimi `bisiklet` dersinden gelir.

## Meraklısına

### ay: Ay neden Dünya’ya düşmüyor?
Programda yok, meraklısına. Kâğıt `#17224F`.

- Fikir: Ay hep düşüyor, hep ıskalıyor.
- Hesap: Newton'un dağ topu: Çekim uzaklığın karesiyle azalır, yörünge adım adım hesaplanır. Fazla hızlısı kaçar, yavaşı yere düşer.
- Sadeleştirilen: Dağ ve top ölçekli değil, hava yok.
- Dikkat: Yazının arkasına yıldız koyma, harflerin noktası gibi görünür. Sarı ok hep Dünya'nın ortasını gösterir. Uzayda "çekim yok" anlamına gelen bir cümle yazma.

### sarkac: Sarkacın ritmini ne değiştirir?
Programda yok, meraklısına. Kâğıt `#F6E19A`.

- Fikir: Ritmi ağırlık değil ip boyu belirler; her seferinde yalnız bir şey değiştirilir.
- Hesap: Gerçek sarkaç denklemi, gerçek zaman: 1 metre ip 2 saniyede bir gidip gelir. İp dörtte bire inince iki kat sık.
- Sadeleştirilen: Hava yok. Çok geriden bırakılan sarkaç gerçekte yaklaşık yüzde 1 geri kalır ve hesapta da kalır; fark eden öğrenci haklıdır.
- Dikkat: Her adımda iki sarkaç arasında yalnız bir fark olmalı, dersin öğrettiği yöntem budur. Hızlandırma: Zaman burada ölçünün kendisidir.

## İleri paket

### saat: Hızlı giden saat neden yavaş işler?
İleri paket, görelilik. Kâğıt `#0E4350`. Sesli: Yerdeki saat ince, roketteki kalın tıklar.

- Fikir: Işık herkes için aynı süratle gider, bu yüzden hızlı giden saati yavaş görürüz.
- Hesap: Işık saati: Işığın eğik yolu gerçekten çizilir. Işığın yüzde 80'inde 10 tıka 6, yaklaşık yüzde 87'sinde 10'a 5. İkizler: 4 ışık yılı, evde 10 yıl, rokette 6 yıl.
- Sadeleştirilen: Roketin kısalması ve hızlanma süresi yok.
- Dikkat: Işığın ekrandaki sürati iki saatte de hep aynı kalmalı, dersin bütün anlamı budur. Sabırsız basışta gösteri yeniden başlamasın diye `mesgul` bayrağı vardır.
- Kaynak: Müonlar, Bailey ve ark. 1977: https://ebusca.uv.mx/Record/cern-878581 . Uçaktaki saatler: https://www.dvidshub.net/news/printable/407785

### karadelik: Kara delikten ışık neden kaçamaz?
İleri paket, görelilik. Kâğıt `#2A1B3D`.

- Fikir: Uzay eğri olunca ışığın yolu da bükülür, fazla yaklaşan ışık çıkamaz.
- Hesap: Işığın yolu dönmeyen bir kara delik için Einstein'ın kuramıyla (Schwarzschild) çözülür; olay ufku 2 kütle birimi, fener 15 birim uzakta.
- Sadeleştirilen: Yıldızlı adımda bükülme basit bir mercek gibi çizildi.
- Dikkat: Işığı kendine döndürme görevi çok hassastır, birkaç denemeden sonra küçük bir hata payı tanınır; bunu kaldırma. Kara deliği "her şeyi emen" bir şey gibi anlatma.
- Kaynak: M87'nin ilk görüntüsü: https://www.eso.org/public/images/eso1907a/

### yarik: Bir parçacık iki kapıdan birden geçebilir mi?
İleri paket, kuantum fiziği. Kâğıt `#17402C`.

- Fikir: Elektron yolda dalga gibi yayılır, ekranda tek bir noktada bulunur.
- Hesap: Her kapı küçük kaynaklara bölünür, dalgaları toplanır; elektronlar bu toplamın verdiği olasılıkla ekrana düşer.
- Sadeleştirilen: Kapıların arası ve dalga boyu ekrana göre seçildi.
- Dikkat: Elektronlar teker teker gelir, şeritler birbirlerine çarpmalarından değildir. "Bakınca bozulur" yerine "iz kalınca kaybolur" denir. Çizilen dalga görünen bir şey değildir.
- Kaynak: Tonomura 1989: https://www.hitachi.com/rd/research/materials/quantum/doubleslit/index.html . Yolu öğrenen algılayıcı, Buks ve ark. 1998: https://www.doi.org/10.1038/36057

### film: Bu film ileri mi oynuyor, geri mi?
İleri paket, olasılık ve zaman. Kâğıt `#5E1A2C`.

- Fikir: Zamanın yönü, dağınık hâllerin çok daha fazla yoldan oluşabilmesinden gelir.
- Hesap: Bilyeler esnek çarpışır, hareket önceden hesaplanıp kaydedilir ve iki yöne de oynatılır. Bekleme süresi her bilyeyle iki katına çıkar: 40 bilyede yaklaşık 35 bin yıl.
- Sadeleştirilen: Bilyelerin saniyede bir yeniden dağıldığı bir oyun varsayıldı.
- Dikkat: İki bilyeli film gerçekten iki yöne de olağan görünmeli. Entropi "dağınıklık" değil, yolların çokluğudur; "yasak" değil, "çok seyrek" denir.

### evren: Evrenin merkezi nerede?
İleri paket, evrenbilim. Kâğıt `#1B3270`.

- Fikir: Uzayın kendisi büyüyor, hiçbir gökada merkez değil.
- Hesap: Uçsuz bucaksız bir gökada ağı; iki harita arasında her uzaklık 1,25 katına çıkar. Hangi gökadaya geçersen geç aynı görüntü çıkar.
- Sadeleştirilen: Genişleme çok hızlandırıldı. Yakın gökadaları çekim bir arada tutar, bu gösterilmiyor.
- Dikkat: Gökadaların boyu büyümez, yalnız araları açılır. Ağın görünen bir kenarı olmamalı. Büyük Patlama bir noktadaki patlama gibi çizilmez.
- Kaynak: https://www.space.com/where-is-the-center-of-the-universe

## PhET bağlantıları

Hepsi isteğe bağlıdır, ders sonunda durur. Adresin kalıbı ve bozulunca ne yapılacağı CEKIRDEK.md 8. bölümde. Ekran sütunu boşsa simülasyon giriş ekranıyla açılır.

| Ders | Simülasyon | Ekran |
|---|---|---|
| altin | build-an-atom | ?screens=1 |
| ampul | circuit-construction-kit-dc |  |
| ampuller | circuit-construction-kit-dc |  |
| ay | gravity-and-orbits |  |
| balon | gases-intro |  |
| baraj | under-pressure |  |
| boya | diffusion |  |
| buyutec | geometric-optics-basics | ?screens=1 |
| buz | states-of-matter-basics |  |
| canta | masses-and-springs-basics | ?screens=3 |
| cubuk | bending-light | ?screens=1 |
| dinamo | generator |  |
| duvar | john-travoltage |  |
| elma | color-vision | ?screens=2 |
| enerji | energy-skate-park-basics |  |
| film | diffusion |  |
| halat | forces-and-motion-basics | ?screens=1 |
| itme | forces-and-motion-basics | ?screens=3 |
| karisim | energy-forms-and-changes |  |
| kasik | geometric-optics | ?screens=2 |
| kutu | rutherford-scattering |  |
| kutuk | density |  |
| sarkac | pendulum-lab |  |
| ses | waves-intro | ?screens=2 |
| surtunme | friction |  |
| tahterevalli | balancing-act | ?screens=3 |
| tel | circuit-construction-kit-dc |  |
| uzayses | sound-waves | ?screens=5 |
| yarasa | sound-waves | ?screens=4 |
| yay | masses-and-springs-basics |  |
| zipla | energy-skate-park | ?screens=1 |

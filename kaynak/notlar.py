"""Öğretmen notları. Her ders: dosya, kâğıt rengi, soru, sınıf ve program, [(etiket, metin), ...]. ogretmen.html buradan üretilir."""
PHET = 'https://phet.colorado.edu/tr/'
ANA = [
 ("golge.html", "#D6E6B9", "Gölge neden uzayıp kısalır?", "5. sınıf, FB.5.4.1 ve FB.5.4.3", [
  ("Akılda kalsın", "Işık düz gider. Gölge, ışığın varamadığı yerdir."),
  ("Sık yanılgı", "Gölgeyi cismin içinden çıkan karanlık bir şey sanmak. Gölge bir şey değildir, orada ışık eksiktir."),
  ("Son sorunun cevabı", "Bulut, Güneş ışığını her yöne dağıtır. Işık bedene her yandan geldiği için arkada ışıksız bir yer kalmaz. Yerde en çok ayakların çevresinde hafif bir koyuluk görülür."),
  ("Sadeleştirdik", "Fener bir nokta sayıldı, bu yüzden gölgenin kenarı keskin. Gerçek bir lambada kenar bulanıklaşır. Güneş’in gökteki yolu 21 Mart ya da 23 Eylül için çizildi. Öğle gölgesi yazın daha kısa, kışın daha uzundur.")]),
 ("buz.html", "#F4D6D2", "Buz erirken taneciklere ne olur?", "5. sınıf, FB.5.5.4", [
  ("Akılda kalsın", "Hâl değişince tanecikler aynı kalır, dizilişleri ve hareketleri değişir."),
  ("Sık yanılgı", "Taneciklerin de eridiğini, ısınınca büyüdüğünü ya da su kuruyunca yok olduklarını sanmak."),
  ("Son sorunun cevabı", "Çoğu havada, su buharı olarak. Bir kısmı toprağa sızmıştır. Bir gün bulut, yağmur ya da yeniden kar olabilirler."),
  ("Sadeleştirdik", "Tanecikler gerçek bir hesapla hareket ediyor ama iki boyutta ve yalnız 42 tane. Donma birkaç saniyede bitsin diye hesaba küçük bir yardım ekledik. Erirken sıcaklığın sabit kaldığını bu ders göstermiyor, onun için termometreli gerçek bir deney gerekir.")]),
 ("evre.html", "#2B2152", "Ay neden şekil değiştiriyor?", "5. sınıf, FB.5.1.3", [
  ("Akılda kalsın", "Ay’ın yarısı hep aydınlıktır. Değişen, o yarının ne kadarını gördüğümüzdür."),
  ("Sık yanılgı", "Evreleri Dünya’nın gölgesinin yaptığını sanmak. Yetişkinlerde de çok yaygındır. Dünya’nın gölgesi Ay’a yalnız Ay tutulmasında düşer."),
  ("Son sorunun cevabı", "Hayır. Dünya da evre gösterir, hem de Ay’ınkinin tersini: Bizde yeni ay varken Ay’daki biri Dünya’yı tam yuvarlak görür."),
  ("Sadeleştirdik", "Uzaklıklar ölçekli değil, Ay ile Dünya’nın arasına 30 Dünya sığar. Ay’ın yörüngesi biraz eğik olduğu için her dolunayda tutulma olmaz. “Bu gece Ay nasıl?” düğmesi bilgisayarın tarihinden hesaplar, internet istemez.")]),
 ("tuy.html", "#DCEBE1", "Tüy mü önce düşer, top mu?", "5. sınıf, FB.5.2.4", [
  ("Akılda kalsın", "Tüyü geride bırakan havadır. Hava yoksa hepsi aynı anda iner."),
  ("Sık yanılgı", "Ağır olanın her zaman daha hızlı düştüğünü sanmak."),
  ("Son sorunun cevabı", "İkisi aynı anda yere değer. Apollo 15 astronotu David Scott bunu 1971’de Ay’da bir çekiç ve bir tüyle gösterdi. Ay’ın çekimi daha zayıf olduğu için ikisi de Dünya’dakinden yavaş düşer."),
  ("Sadeleştirdik", "Tüyün salınarak inişi göze uygun seçildi, ölçülmüş bir hız değil. Havada ağırlık da işe karışır: Aynı biçimde iki cisimden hafif olanı hava daha çok geciktirir. Video BBC’nin, İngilizce, sessiz de izlenir.")]),
 ("ampul.html", "#3B4A73", "Ampulü nasıl yakarsın?", "5. sınıf, FB.5.6.1 ve FB.5.6.2", [
  ("Akılda kalsın", "Elektrik yalnız kapalı bir yolda dolaşır."),
  ("Sık yanılgı", "Pilden ampule tek telin yettiğini ya da elektriğin ampulde tükendiğini sanmak. Ampule ne kadar elektrik giriyorsa o kadarı pile geri döner."),
  ("Son sorunun cevabı", "Kuşun iki ayağı da aynı teldedir. Elektriğin kuşun içinden geçip gideceği başka bir yer yoktur. Aynı anda başka bir tele ya da direğe değseydi çarpılırdı. Dersi şu cümleyle kapatın: Tellere ve prize asla dokunulmaz."),
  ("Sadeleştirdik", "Telde akan noktalar birer işarettir. Gerçek elektronlar çok daha küçük, çok daha kalabalıktır ve çok yavaş ilerler. Pilin iki ucunu doğrudan telle birleştirmeyi gerçek pille denemeyin, pil ısınır.")]),
 ("elma.html", "#1D1A28", "Kırmızı elma yeşil ışıkta ne renk görünür?", "6. sınıf, FB.6.4.4 ve FB.6.4.6", [
  ("Akılda kalsın", "Bir cismi, yansıttığı ışığın renginde görürüz."),
  ("Sık yanılgı", "Rengi cismin içinde duran, hiç değişmeyen bir şey sanmak. Yeşil ışıkta elmanın yeşile boyanacağını düşünmek de sık görülür."),
  ("Son sorunun cevabı", "Siyah kumaş üstüne düşen ışığın neredeyse tümünü soğurur, soğurulan ışık kumaşı ısıtır. Beyaz kumaş ışığın çoğunu geri yansıtır."),
  ("Sadeleştirdik", "Işıklar katıksız kırmızı, yeşil ve mavi sayıldı. Sıradan renkli bir ampulde başka renkler de vardır, bu yüzden sınıftaki denemede elma simsiyah değil, koyu kahverengi görünebilir. Renkleri ayırmakta zorlanan öğrenciler için lamba düğmelerinde baş harfler var.")]),
 ("enerji.html", "#CFE6EC", "Top karşı yokuşta nereye kadar çıkar?", "7. sınıf, FB.7.2.2 ve FB.7.2.3", [
  ("Akılda kalsın", "Sürtünme yoksa top, bırakıldığı yüksekliğe çıkar."),
  ("Sık yanılgı", "Yokuş yatıp yol uzayınca topun daha alçakta kalacağını ya da enerjinin kullanıldıkça bittiğini sanmak."),
  ("Son sorunun cevabı", "Sürtünme ve hava yüzünden enerjinin bir kısmı ısıya dönüşür: Top, yol ve hava azıcık ısınır. Enerji yok olmaz, geri alması zor bir biçime girer."),
  ("Sadeleştirdik", "Hesapta topun dönmesi yok. Kaymadan yuvarlanan gerçek bir top da aynı yüksekliğe çıkar, yalnız daha yavaş iner.")]),
 ("sarkac.html", "#F6E19A", "Sarkacın ritmini ne değiştirir?", "Programda yok, meraklısına", [
  ("Akılda kalsın", "Ritmi ağırlık değil, ip boyu belirler. Bunu bulmak için her seferinde yalnız bir şeyi değiştirdik."),
  ("Sık yanılgı", "Ağır sarkacın başka bir ritmi olduğunu ya da ip yarıya inince sürenin de yarıya ineceğini sanmak."),
  ("Son sorunun cevabı", "Ayağa kalkınca ağırlığın, salıncağın asıldığı yere yaklaşır. İp kısalmış gibi olur, gidip gelme sıklaşır."),
  ("Sadeleştirdik", "Hava yok sayıldı. Çok geriden bırakılan sarkaç aslında azıcık geride kalır, dersteki en geniş açıda yaklaşık yüzde 1. Bunu fark eden öğrenci haklıdır.")]),
 ("ay.html", "#17224F", "Ay neden Dünya’ya düşmüyor?", "Programda yok, meraklısına", [
  ("Akılda kalsın", "Ay hep düşüyor, hep ıskalıyor."),
  ("Sık yanılgı", "Uzayda çekim olmadığını ya da Ay’ı yukarıda bir şeyin tuttuğunu sanmak."),
  ("Son sorunun cevabı", "Uzay istasyonunun olduğu yerde Dünya’nın çekimi hâlâ yerdekinin onda dokuzu kadardır. Astronotlar da istasyon da birlikte düşer, bu yüzden birbirlerine bastırmazlar."),
  ("Sadeleştirdik", "Dağ ve top ölçekli değil, hava da yok sayıldı. Gerçekte hava yüzünden bu kadar alçaktan yörüngeye girilemez.")]),
 ("kutu.html", "#E4E2F3", "Kapağın altında ne var?", "7. sınıf, FB.7.5.2", [
  ("Akılda kalsın", "Göremediğin bir şeyi, ona çarpıp dönenlerden anlayabilirsin."),
  ("Sık yanılgı", "Atomu dolu bir bilye gibi düşünmek ya da birinin çekirdeği gözüyle gördüğünü sanmak."),
  ("Son sorunun cevabı", "Tek bir doğru yok. Sallayıp dinlemek, tartmak, mıknatıs yaklaştırmak, bastırıp yoklamak olur. Hepsinde yol aynıdır: Pakete bir şey yap, geri gelen ipucunu yorumla."),
  ("Sadeleştirdik", "Gerçek deneyde ince bir altın yaprağa parçacıklar gönderildi. Geri sekenler çok daha azdı, yaklaşık sekiz binde bir. Çizimdeki çekirdek de gerçek orana göre çok büyük.")]),
]
# İkinci paket: 5. ve 6. sınıfın kalan dersleri
ANA += [
 ("yay.html", "#F8DF8B", "Kendi kuvvetölçerini yapabilir misin?", "5. sınıf, FB.5.2.2", [
  ("Akılda kalsın", "Yük iki katına çıkınca yayın uzaması da iki katına çıkar. Yay bu yüzden kuvvet ölçebilir."),
  ("Sık yanılgı", "Yayın boyunun iki katına çıktığını sanmak. İki katına çıkan boyu değil, uzamasıdır. Cetvelin sıfırı bu yüzden yüksüz yayın ucuna konur."),
  ("Son sorunun cevabı", "Tam eşit olmaz. Paket lastiği yay gibi düzgün uzamaz, çizgilerin arası yer yer açılıp kapanır. Yine de işe yarar: Her çizgiyi bilinen bir yükle tek tek koyarsanız lastik de kuvvet ölçer."),
  ("Sadeleştirdik", "Elmaların hepsi eş sayıldı, karpuz 33 elma geliyor. Gerçek bir ince yay karpuzla zorlanınca eski boyuna dönmeyebilir, sahnede bu yok.")]),
 ("canta.html", "#243B6B", "Aynı çanta Ay’da neden daha hafif?", "5. sınıf, FB.5.2.3", [
  ("Akılda kalsın", "Kütle, içindeki madde miktarıdır ve her yerde aynıdır. Ağırlık, gezegenin çekmesidir ve yere göre değişir."),
  ("Sık yanılgı", "Ay’da hava olmadığı için çekim de olmadığını sanmak. Çekimin havayla ilgisi yoktur, Ay çantayı Dünya’nın altıda biri kadar çeker. Günlük dilde “kilom” derken kütleyle ağırlığı karıştırdığımızı da konuşabilirsiniz."),
  ("Son sorunun cevabı", "Hayır, aynı miktarda elma yersin. Kilogram kütle birimidir, kütle Ay’da da değişmez. Yalnız eline altı kat hafif gelir. Meraklısına: O elmaları itip hızlandırmak Ay’da da Dünya’daki kadar zordur."),
  ("Sadeleştirdik", "Program ölçmeyi Dünya ve Ay ile sınırlar; Mars ve Jüpiter karşılaştırma için, meraklısına eklendi. Jüpiter’in basılacak katı bir yüzeyi yok, sahnedeki platform hayalî. Yayların uzaması gerçek çekim oranlarına göre: Dünya 1 ise Ay altıda bir, Mars üçte birden biraz çok, Jüpiter iki buçuk.")]),
 ("surtunme.html", "#CDE7F5", "Buzda neden kayarız, halıda neden kaymayız?", "5. sınıf, FB.5.2.4", [
  ("Akılda kalsın", "Sürtünme, birbirine değen iki yüzeyin ikisine de bağlıdır."),
  ("Sık yanılgı", "Kayganlığı yalnız zeminin özelliği sanmak. Aynı halıda yün patik kayar, lastik taban tutunur. Bir başkası da sürtünmeyi hep kötü bir şey sanmaktır."),
  ("Son sorunun cevabı", "Yürüyemezsin. Adım atarken ayağın yeri geriye iter, sürtünme de seni ileri iter. Sürtünme olmayınca ayağın geriye kayar, olduğun yerde kalırsın. Düğümler çözülür, kalem yazmaz, çiviler tutmaz."),
  ("Sadeleştirdik", "Kayma açıları tipik değerlerdir. Büyüteçteki görüntü bir çizimdir. Sürtünmenin nedeni yalnız pürüzler değil: Değen yüzeylerin tanecikleri birbirini çeker de. Buzun kayganlığında, yüzeyindeki çok ince su tabakasının da payı var.")]),
 ("boya.html", "#BFE6E1", "Damlayan boya kendi kendine nasıl yayılır?", "5. sınıf, FB.5.5.1", [
  ("Akılda kalsın", "Su durgun görünür ama tanecikleri hiç durmaz. Sıcakta daha hızlı hareket ederler."),
  ("Sık yanılgı", "Boyanın ancak karıştırınca yayılacağını sanmak. Eşit dağılınca taneciklerin durduğunu düşünmek de sık görülür. Hareket hiç bitmez, yalnız her yer aynı renkte olunca göze görünmez."),
  ("Son sorunun cevabı", "Sıcak suda tanecikler daha hızlıdır, çayın rengi ve tadı yapraktan daha çabuk ayrılıp yayılır. Soğuk suda da demlenir ama saatler sürer."),
  ("Sadeleştirdik", "Gerçek bir bardakta bu iş çok daha uzun sürer, sahnede zaman hızlandırıldı. Gerçek suda boyayı küçük akıntılar da taşır, burada yalnız taneciklerin çarpışması var. Tanecikler de çok büyütüldü.")]),
 ("karisim.html", "#CFC4EC", "Sıcak suyla soğuk su karışınca ne olur?", "5. sınıf, FB.5.5.2 ve FB.5.5.3", [
  ("Akılda kalsın", "Isı sıcaktan soğuğa akar. Sıcaklıklar eşitlenince akış durur."),
  ("Sık yanılgı", "Sıcaklıkların toplanacağını sanmak, 60 ile 20 karışınca 80 olur gibi. Bir de ısı ile sıcaklığı aynı şey saymak: Bardak daha sıcaktır ama küvetin verebileceği ısı daha çoktur."),
  ("Son sorunun cevabı", "Hayır. Limonatanın ısısı buza akar. Buz bu ısıyla erir, limonata da soğur. Soğukluk diye akan bir şey yoktur."),
  ("Sadeleştirdik", "Kabın ve havanın aldığı ısıyı hesaba katmadık. Gerçek deneyde karışım, beklenenden biraz daha soğuk çıkar. Eriyen buzların sayısı gerçek hesaptan gelir: 200 gram kaynar su, 30 gramlık buzlardan ancak 8 tanesini eritir.")]),
 ("demir.html", "#A9BCD6", "Demir neden tahtadan daha soğuk gelir?", "5. sınıf, FB.5.5.5", [
  ("Akılda kalsın", "Demir daha soğuk değildir. Elinin ısısını çabuk aldığı için soğuk gelir."),
  ("Sık yanılgı", "Metalin doğuştan soğuk, yünün doğuştan sıcak olduğunu sanmak. Aynı odada uzun süre duran her şey aynı sıcaklığa gelir."),
  ("Son sorunun cevabı", "Hayır, daha geç erir. Palto ısı üretmez, ısının geçişini zorlaştırır. Dışarının ısısı kardan adama daha yavaş ulaşır. Dondurmayı eve götürürken sarıp sarmalamak da bu yüzden işe yarar."),
  ("Sadeleştirdik", "Isının yayılması gerçek bir hesapla yürüyor ama yalnız yüzey boyunca, zaman da hızlandırıldı.")]),
 ("tutulma.html", "#101733", "Güneş gündüz vakti neden kararır?", "6. sınıf, FB.6.1.3 ve FB.6.1.4", [
  ("Akılda kalsın", "Güneş tutulmasında Ay’ın gölgesi Dünya’ya, Ay tutulmasında Dünya’nın gölgesi Ay’a düşer."),
  ("Sık yanılgı", "Tutulmayı Ay’ın evreleriyle karıştırmak. Bir de her yeni ayda Güneş tutulması olması gerektiğini sanmak: Ay’ın yolu eğik olduğu için gölgesi çoğu ay Dünya’yı ıskalar."),
  ("Son sorunun cevabı", "Uzaklaşan Ay gökte daha küçük görünür ve Güneş’i bütünüyle kapatamaz, çevresinde parlak bir halka kalır. Ay bugün de yolunun uzak yerindeyken böyle halkalı tutulmalar olur. NASA’daki bilim insanları tam tutulmaların yaklaşık 600 milyon yıl sonra biteceğini hesaplıyor."),
  ("Güvenlik", "Güneş’e, tutulma sırasında bile, tutulma gözlüğü olmadan bakılmaz. 2 Ağustos 2027’deki tutulma Türkiye’den parçalı görülecek, gözlüğü önceden edinin."),
  ("Sadeleştirdik", "Büyüklükler ve uzaklıklar ölçekli değil. Ay’ın yolunun eğikliği gerçekte 5 derecedir, görünsün diye büyütüldü. Bir saatten uzun süren kararma birkaç saniyeye indi. Gerçek gökte Ay, Güneş’in önüne girene kadar görünmez. Tarihler bilgisayarın takvimine göre hesaplanır.")]),
 ("halat.html", "#F9D976", "Halat hangi yana gider?", "6. sınıf, FB.6.2.1", [
  ("Akılda kalsın", "Zıt yöndeki kuvvetler birbirini götürür. Artan kuvvete bileşke kuvvet denir."),
  ("Sık yanılgı", "Duran bir cisme hiç kuvvet etki etmediğini sanmak. Kuvvetler dengelenmişse cisim durur ama kuvvetler oradadır."),
  ("Son sorunun cevabı", "İki kuvvet etki eder: Dünya kitabı aşağı çeker, masa yukarı iter. İkisi eşit olduğu için kitap durur. Masa çekilince yalnız Dünya’nın çekmesi kalır, kitap düşer."),
  ("Sadeleştirdik", "Küçük çocukların hepsi eş kuvvetle, büyük çocuk tam iki katıyla çekiyor. Gerçekte artan kuvvet arabayı gitgide hızlandırır, sahnede araba hemen sabit bir sürate varıyor.")]),
 ("itme.html", "#D8DDF2", "İtmeyi bırakınca kutu neden durur?", "6. sınıf, FB.6.2.2", [
  ("Akılda kalsın", "Kutuyu durduran itmenin bitmesi değil, sürtünmedir. Sürtünme olmasaydı kutu hep aynı süratle giderdi."),
  ("Sık yanılgı", "Hareketin sürmesi için hep itmek gerektiğini sanmak. Yetişkinlerde de çok yaygındır, çünkü çevremizde sürtünmesiz yer yoktur."),
  ("Son sorunun cevabı", "Uzayda onu tutan ne zemin ne hava var. Voyager 1977’de yola çıktı, sürtünme olmadığı için gitmeyi sürdürüyor. Güneş’in çekimi onu yalnız azıcık yavaşlatıyor."),
  ("Sadeleştirdik", "Çocuk kutuyu her seferinde aynı süratle bırakıyor. Süpürmenin etkisi abartıldı, buz pisti de ölçekli değil. Gerçekte hiçbir zeminde sürtünme tam sıfır olmaz.")]),
 ("bisiklet.html", "#BCE3D0", "Aynı süratle giden iki bisikletli neden ayrı yerlere varır?", "6. sınıf, FB.6.2.3", [
  ("Akılda kalsın", "Sürat ne kadar çabuk gittiğini söyler. Hız, buna yönü de ekler."),
  ("Sık yanılgı", "İkisini aynı şey saymak. Günlük dilde de öyle kullanırız: Arabadaki hız göstergesi aslında sürati gösterir, yönü göstermez."),
  ("Son sorunun cevabı", "Rüzgâr arkadan mı, yandan mı, karşıdan mı esiyor bilmezse yelkeni nasıl açacağını bilemez. Süratin yanında yön de gerekir, ikisi birlikte rüzgârın hızıdır."),
  ("Sadeleştirdik", "Bisikletliler bir anda hızlanıp bir anda duruyor. Park yukarıdan, bisikletliler yandan çizildi.")]),
 ("ayna.html", "#1F3D3A", "Işığı köşenin arkasına nasıl gönderirsin?", "6. sınıf, FB.6.4.2", [
  ("Akılda kalsın", "Işık aynaya hangi açıyla gelirse o açıyla yansır."),
  ("Sık yanılgı", "Aynadan uzaklaşınca kendini daha çok göreceğini sanmak. Düz aynada uzaklık bir şey değiştirmez."),
  ("Son sorunun cevabı", "Boyunun yarısı kadar. Ayağından çıkan ışık, gözünle ayağının tam ortasındaki yükseklikte yansır. Başının tepesi için de öyledir. Aynanın üst kenarı, gözünle tepenin ortasına gelmeli."),
  ("Sadeleştirdik", "Işığın ilerleyişi yavaşlatıldı, ışın da incecik çizildi. Gerçek bir ışını yandan görmek için havada toz ya da sis gerekir.")]),
 ("kasik.html", "#E2D4F0", "Kaşıkta neden baş aşağısın?", "6. sınıf, FB.6.4.3", [
  ("Akılda kalsın", "Çukur ayna uzaktakini ters, çok yakındakini düz ve büyük gösterir. Tümsek ayna hep düz ve küçük gösterir."),
  ("Sık yanılgı", "Çukur aynanın her zaman ters gösterdiğini sanmak. Makyaj aynası da çukurdur. Yüzünüz ona yeterince yakın olduğu için düz ve büyük gösterir."),
  ("Son sorunun cevabı", "Tümsek ayna. Görüntü küçük olur ama aynaya çok geniş bir alan sığar, sürücü köşenin arkasını görür. Araba küçük göründüğü için olduğundan uzakta sanılabilir, bunu da konuşun. Dişçi ise küçücük bir yeri büyük görmek istediği için çukur ayna kullanır."),
  ("Sadeleştirdik", "Kaşık çocuk boyuna büyütüldü. Gerçek kaşığa yüzünüzle yeterince yaklaşamazsınız, hep baş aşağı görünürsünüz. Düz görüntü için parmak ucunuzu çukura neredeyse değdirin.")]),
 ("prizma.html", "#241B2E", "Beyaz ışığın içinde ne var?", "6. sınıf, FB.6.4.5", [
  ("Akılda kalsın", "Beyaz ışık bütün renklerin karışımıdır. Prizma renkleri eklemez, ayırır."),
  ("Sık yanılgı", "Prizmanın ışığı boyadığını sanmak. Newton bunu ikinci bir prizmayla sınamıştı, dersin ikinci adımı onun deneyidir."),
  ("Son sorunun cevabı", "Yağmur damlaları. Güneş ışığı damlaya girerken kırılır, arka yüzünden yansır, çıkarken yine kırılır. Her renk biraz başka yöne gider. Gökkuşağını görmek için Güneş arkanızda, yağmur önünüzde olmalı."),
  ("Sadeleştirdik", "Renklerin açılması gözle rahat görülsün diye büyütüldü. Gerçek prizmada renk şeridi çok daha dardır. Gerçek renk çarkı da bembeyaz değil, grimsi görünür. Program bu sınıfta ışık tayfına girmediği için derste adı geçmez.")]),
 ("balon.html", "#BFE4F4", "Balon güneşte neden şişer?", "6. sınıf, FB.6.5.1", [
  ("Akılda kalsın", "Isınan maddenin tanecikleri hızlanır ve birbirinden uzaklaşır. Taneciklerin kendisi büyümez."),
  ("Sık yanılgı", "Isınınca taneciklerin şiştiğini ya da çoğaldığını sanmak."),
  ("Son sorunun cevabı", "Sıcak suya. Metal, camdan daha çok genişler, kapak gevşer ve açılır. Suyu cama değil kapağa tutmak gerekir, çok sıcak suyla bunu bir yetişkin yapsın."),
  ("Sadeleştirdik", "Büyümeler görünsün diye abartıldı. Gerçekte güneşe çıkan balonun eni ancak yüzde 3 kadar artar, metal bilyenin büyümesi gözle seçilmez. Tanecikler de gerçekte biraz hızlanır, buradaki kadar değil. Telin sarkması da büyük çizildi.")]),
 ("kutuk.html", "#F3D5DF", "Koca kütük yüzerken küçük çivi neden batar?", "6. sınıf, FB.6.5.3 ve FB.6.5.4", [
  ("Akılda kalsın", "Yüzüp batmayı büyüklük değil, aynı yere ne kadar madde sığdığı belirler. Buna yoğunluk denir."),
  ("Sık yanılgı", "Ağır şeylerin battığını, hafif şeylerin yüzdüğünü sanmak. Kütük çividen binlerce kat ağırdır."),
  ("Son sorunun cevabı", "Geminin içi havayla doludur. Demiri ve içindeki havayı birlikte düşününce, aynı yere sudan daha az madde sığmış olur. İçine su dolarsa gemi batar."),
  ("Sadeleştirdik", "Küpteki her nokta aynı miktarda maddeyi gösteren bir işarettir, tanecik değildir. Düşüşler yavaşlatıldı, hesap iki boyutlu. Tahta küpün köşesi aşağıda yüzmesi hata değil, gerçek hesabın sonucudur.")]),
 ("yuzenbuz.html", "#0F3B57", "Buz neden suyun üstünde durur?", "6. sınıf, FB.6.5.5", [
  ("Akılda kalsın", "Su donunca tanecikleri daha seyrek dizilir. Buz bu yüzden yüzer, göldeki canlılar da altında yaşamayı sürdürür."),
  ("Sık yanılgı", "Katıların her zaman sıvılarından daha yoğun olduğunu sanmak. Maddelerin çoğunda öyledir, su az görülen bir istisnadır."),
  ("Son sorunun cevabı", "Taşmaz. Yüzen buz kendi ağırlığı kadar suyu iter, eriyince de tam o kadar su olur. Karadaki buz için durum başka: O eriyip denize akınca deniz yükselir."),
  ("Sadeleştirdik", "Büyüteçteki dizilişler iki boyutlu birer çizimdir ama tanecik sayılarının oranı gerçektir. Buzdağı da iki boyutlu hesaplandı. Göl gerçekte günler, haftalar içinde donar; dibindeki su o sırada 4 derecede kalır.")]),
 ("tel.html", "#4A2233", "Hangi tel ampulü daha parlak yakar?", "6. sınıf, FB.6.6.2", [
  ("Akılda kalsın", "Kısa ve kalın tel elektriğe daha az direnir, ampul daha parlak yanar. Telin yapıldığı madde de önemlidir."),
  ("Sık yanılgı", "Elektriğin uzun telde yolda tükendiğini sanmak. Uzun tel, akan elektriği devrenin her yerinde birden azaltır."),
  ("Son sorunun cevabı", "İnce tel elektriğe çok direnir. Bu yüzden çok ısınır ve ışık saçar. Bağlantı telleri ise kalındır, onlar pek ısınmaz."),
  ("Sadeleştirdik", "Teller olduğundan kalın çizildi, kalınlık oranları doğru. Ampulün direnci sabit sayıldı, gerçekte ısındıkça artar. Gerçek deneyde krom-nikel tel kullanın: Kısa bir bakır kablo ampulü gözle görülür biçimde sönükleştirmez.")]),
]

ANA += [
 ("zipla.html", "#F7E7B4", "Zıplayan topun enerjisi nereye gidiyor?", "7. sınıf, FB.7.2.3", [
  ("Akılda kalsın", "Enerji yok olmaz, biçim değiştirir. Her çarpışta topun enerjisinin bir bölümü ısıya döner, sonunda hepsi ısı olur."),
  ("Sık yanılgı", "Top durunca enerjisinin bittiğini sanmak. O enerji topu ve yeri azıcık ısıtmıştır."),
  ("Son sorunun cevabı", "Fren pabucu janta sürtünür, hareket enerjisi ısıya döner, ikisi de ısınır. Uzun bir inişten sonra janta dokunulmaz, eli yakabilir."),
  ("Sadeleştirdik", "Isı kamerası çok abartılı: 1 metreden düşen top gerçekte derecenin yüzde birinden az ısınır. Sese ve havaya giden pay gösterilmedi. Filmi geri sarınca ısı topa döner, gerçekte bu hiç görülmez. Kaykay parkı simülasyonunda renkler başkadır: Hareket yeşil, ısı turuncu.")]),
 ("cubuk.html", "#A6D8D2", "Suya giren çubuk neden kırık görünür?", "7. sınıf, FB.7.4.1", [
  ("Akılda kalsın", "Işık sudan havaya çıkarken yön değiştirir. Göz bunu bilmez, ışığı düz gelmiş sanır. Bu yüzden sudaki her şey olduğundan yukarıda görünür."),
  ("Sık yanılgı", "Çubuğun suda gerçekten eğildiğini sanmak. Kırılan çubuk değil, ışığın yoludur."),
  ("Son sorunun cevabı", "Yüksekte görür. Işık aynı yolu ters yönde izler: Havadan suya girerken dikleşir. Balık da ışığı düz gelmiş sanır, başınızı daha yukarıda görür."),
  ("Sadeleştirdik", "Su yüzeyi dümdüz sayıldı, yüzeyden yansıyan ışık çizilmedi. Gerçek balıkçıllar da bu kaymayı hesaba katıp balığın göründüğü yerin altına dalar.")]),
 ("buyutec.html", "#27466B", "Büyüteç ışığı nereye toplar?", "7. sınıf, FB.7.4.2", [
  ("Akılda kalsın", "Kenarı ince mercek uzaktan gelen ışığı tek noktada toplar, kenarı kalın mercek dağıtır. Işığın toplandığı yere odak noktası denir."),
  ("Sık yanılgı", "Büyüteç uzaklaştıkça lekenin hep küçüleceğini sanmak. Odağı geçince ışınlar yeniden açılır, leke büyür."),
  ("Son sorunun cevabı", "Su dolu yuvarlak şişe, ortası kalın kenarı ince bir mercek gibidir. Işığı toplar, kuru otu tutuşturabilir. Bunun için şişe saydam ve dolu, ot da tam odakta olmalı."),
  ("Sadeleştirdik", "Mercek kusursuz sayıldı. Odaktaki leke görünsün diye gerçeğinden büyük çizildi.")]),
 ("gozluk.html", "#F3D2DB", "Gözlük bulanıklığı nasıl düzeltir?", "7. sınıf, FB.7.4.2 ve FB.7.4.3", [
  ("Akılda kalsın", "Işınlar tam ağ tabakada buluşunca net görürüz. Gözlük camı bu buluşma yerini kaydırır: Miyopa kenarı kalın, hipermetropa kenarı ince mercek gerekir."),
  ("Sık yanılgı", "Gözlüğün işinin büyütmek olduğunu sanmak. Gözlük, ışınları ağ tabakada buluşturur. Miyop gözlüğü görüntüyü biraz küçültür bile."),
  ("Son sorunun cevabı", "Aralık daralınca göze ince bir ışık demeti girer. Demet incelince ağ tabakadaki leke de küçülür, yazı netleşir. Küçük bir delikten bakmak da aynı işi yapar."),
  ("Sadeleştirdik", "Göz tek mercek sayıldı, gözlerin uzunluk farkı büyütüldü. Gerçekte gözün önündeki saydam tabakanın eğriliği de etkiler. Ağ tabakadaki görüntü aslında terstir, bunu derste söylemedik.")]),
 ("altin.html", "#3A2A14", "Altını altın yapan nedir?", "7. sınıf, FB.7.5.1 ve FB.7.5.5", [
  ("Akılda kalsın", "Bir elementin kimliği çekirdeğindeki proton sayısıdır. Bu sayı değişirse element değişir. Proton sayısına atom numarası denir."),
  ("Sık yanılgı", "Altın atomunu altın renginde küçücük bir parça sanmak, ya da elektronu eksilen atomun başka bir element olduğunu düşünmek."),
  ("Son sorunun cevabı", "Hayır, ısıtınca çekirdek değişmez. Ateş atomların yerini ve elektronlarını etkiler, çekirdekteki protonlara dokunamaz. Onun için CERN’deki gibi dev makineler gerekir."),
  ("Sadeleştirdik", "Çekirdek çok büyük çizildi: Gerçek atom, çekirdeğinin yaklaşık yirmi bin katı genişliktedir. Renkler gerçek değil. Elektronu eksilen atomun yüklü kaldığı söylenmedi. Bir nötronu eksik altın gerçekte günler içinde bozunur.")]),
 ("duvar.html", "#CBE3B4", "Balon duvara neden yapışır?", "7. sınıf, FB.7.6.2 ve FB.7.6.3", [
  ("Akılda kalsın", "Sürtününce eksi yükler bir cisimden ötekine geçer. Aynı yükler iter, zıt yükler çeker. Yüklü cisim, yüksüz cismi de çeker."),
  ("Sık yanılgı", "Sürtünmenin yükü yoktan var ettiğini ya da duvarın da yüklü olduğunu sanmak. Duvarda artı ve eksi eşit kalır, eksiler yalnız azıcık geri kayar."),
  ("Son sorunun cevabı", "Ayaklar halıya sürtününce vücudunuz yüklendi. Parmak kapı koluna yaklaşınca yükler havadan atladı, kıvılcım budur. Yıldırım bunun çok büyüğüdür."),
  ("Sadeleştirdik", "Gerçekte yükler sayılamayacak kadar çoktur. Duvardaki kayma ve suyun kıvrımı görünsün diye büyütüldü. Islanan balon gerçekte yükünü yitirir.")]),
 ("mevsim.html", "#1E2F66", "Yazın Güneş’e daha mı yakınız?", "8. sınıf, FB.8.1.1", [
  ("Akılda kalsın", "Mevsimleri yapan yakınlık değil, eksen eğikliğidir. Güneş’e eğik olan yarıya ışık daha dik gelir, orada yaz olur."),
  ("Sık yanılgı", "Yazın Güneş’e daha yakın olduğumuzu sanmak. En yakın gün 3 Ocak’tır. Bir başkası: Eksenin yıl içinde bir o yana bir bu yana eğildiğini sanmak. Eksen hep aynı yana eğiktir."),
  ("Son sorunun cevabı", "Yazın kutup Güneş’e eğiktir. Dünya dönse de orası gece yanına hiç geçmez, Güneş ufkun üstünde dolanır."),
  ("Sadeleştirdik", "Büyüklükler ve uzaklıklar ölçekli değil. Dünya’nın kendi çevresinde dönüşü durduruldu. Ağaçlar yalnız gelen ışıktan, yaklaşık bir ay gecikmeyle hesaplandı. Dönüm günleri ve en yakın gün yıldan yıla bir iki gün oynar.")]),
 ("tahterevalli.html", "#BFE08E", "Küçük çocuk babasını tahterevallide nasıl kaldırır?", "8. sınıf, FB.8.2.1", [
  ("Akılda kalsın", "Kuvvetin büyüklüğü kadar destekten uzaklığı da önemlidir. Destekten uzakta küçük bir kuvvet, yakındaki büyük yükü kaldırır. Karşılığında daha uzun yol gider."),
  ("Sık yanılgı", "Ağır olanın her zaman aşağı ineceğini sanmak. Nerede oturduğu da ağırlığı kadar önemlidir."),
  ("Son sorunun cevabı", "Dibiyle. Karton vidaya ne kadar yakınsa, elinizin uzaktan uyguladığı kuvvet o kadar çok iş görür. Kalın dal kesen makasların kolları bu yüzden uzundur."),
  ("Sadeleştirdik", "Tahta ve kalas ağırlıksız sayıldı, kayanın yükü hep aynı. Tahta tam dengede kolay dursun diye kendini çok hafifçe düzeltir. Kapının menteşesi bilerek paslı.")]),
 ("makara.html", "#F0DBB2", "Ağır kovayı tek başına nasıl kaldırırsın?", "8. sınıf, FB.8.2.1 ve FB.8.2.2", [
  ("Akılda kalsın", "Yükü taşıyan ip sayısı artınca her ipe düşen pay azalır: Dört ip, dörtte bir kuvvet, dört kat uzun ip. Rampa da aynı işi yapar, az kuvvetle uzun yol gidilir."),
  ("Sık yanılgı", "Her makaranın yükü hafiflettiğini sanmak. Tek sabit makarada gereken kuvvet aynıdır, yalnız çekişin yönü değişir. Aşağı çekmek yukarı kaldırmaktan kolay gelir, o kadar."),
  ("Son sorunun cevabı", "Kıvrılan yol uzun bir rampadır. Eğimi az olduğu için araba daha az kuvvetle çıkar, karşılığında daha çok yol gider."),
  ("Sadeleştirdik", "Sürtünme yok; ip, makaralar ve boş kova ağırlıksız. Gerçekte bunlar yüzünden biraz daha çok kuvvet gerekir. İki yan eşitken kovayı son taşın vuruşu kaldırır; eşit yükte kova bırakıldığı yerde durur.")]),
 ("kar.html", "#A8C8EA", "Kar ayakkabısı neden kara gömülmez?", "8. sınıf, 2018 programı, Basınç", [
  ("Akılda kalsın", "Aynı ağırlık geniş yere yayılınca her kareye daha az kuvvet düşer, daha az batar. Bir kareye düşen kuvvete basınç denir."),
  ("Sık yanılgı", "Kar ayakkabısının insanı hafiflettiğini ya da kuvvetle basıncın aynı şey olduğunu sanmak."),
  ("Son sorunun cevabı", "Sivri topuk. Fil çok ağırdır ama yükü dört geniş ayağına yayılır. Topukta bütün ağırlık tırnak kadar bir yere biner, basınç onlarca kat fazladır. Çok gevşek kumda fil de iz bırakır, önemli olan gerekçedir."),
  ("Sadeleştirdik", "Gerçek kar sıkıştıkça sertleşir, burada batma basınçla tam orantılı. Kar ayakkabısının alanı botun 5 katı sayıldı. Balonun dayanma sınırı seçilmiş bir sayıdır.")]),
 ("baraj.html", "#D5CBE6", "Baraj duvarının altı neden daha kalın?", "8. sınıf, 2018 programı, Basınç", [
  ("Akılda kalsın", "Su, derine indikçe daha kuvvetli ve her yandan iter. Bunu suyun çokluğu değil, derinliği belirler."),
  ("Sık yanılgı", "Büyük gölün ince borudaki sudan daha kuvvetli ittiğini ya da suyun yalnız aşağı ittiğini sanmak."),
  ("Son sorunun cevabı", "Depo yüksekteyse musluğun üstünde yüksek bir su sütunu durur. Basınç bu yükseklikten gelir ve suyu evlere iter. Depodan yukarıdaki bir musluktan su akmaz."),
  ("Sadeleştirdik", "Gerçek baraj ağırlığı ve biçimiyle de dayanır, burada her sıranın yalnız kalınlığına bakılıyor. Balonun lastiği hesaba katılmadı, borudaki top hiç takılmadan kayıyor.")]),
 ("uzayses.html", "#24343F", "Uzayda patlama duyulur mu?", "8. sınıf, FB.8.4.2", [
  ("Akılda kalsın", "Ses titreşimdir. Hava tanecikleri kulağa gitmez, yalnız sallanıp yanındakini iter. Titreşecek madde yoksa ses de yayılmaz."),
  ("Sık yanılgı", "Filmlerdeki gibi, uzayda patlamaların gürlediğini sanmak. Bir de sesin en hızlı havada gittiğini sanmak: Suda ve demirde çok daha hızlıdır."),
  ("Son sorunun cevabı", "Güneş ile Dünya arasında titreşecek madde yok denecek kadar azdır, ses yol alamaz. Işık maddesiz de yayılır, patlamayı bu yüzden görürüz."),
  ("Sadeleştirdik", "Gerçekte hava tanecikleri hiç durmaz ve sayılamayacak kadar çoktur. Fanusta ses, seyrek hava zili ve camı iyi titreştiremediği için kısılır; içeride biraz hava hep kalır. Kask kaska konuşmak, Armstrong ile Aldrin’in gerçek yedek planıydı.")]),
 ("ses.html", "#F5CFD3", "İnce sesle kalın sesin farkı ne?", "8. sınıf, FB.8.4.3", [
  ("Akılda kalsın", "İnce ses sık, kalın ses seyrek titreşimdir. Tel kısalınca ya da gerilince daha sık titreşir, sesi incelir."),
  ("Sık yanılgı", "İnce sesi güçlü ses sanmak. Tele sert vurunca ses incelmez, yalnız güçlenir."),
  ("Son sorunun cevabı", "Şişede suyun üstünde kalan hava titreşir. Su yükseldikçe bu hava kısalır, kısa tel gibi daha sık titreşir."),
  ("Sadeleştirdik", "Duyduğunuz ses gerçek hızında, tel ile izi yaklaşık 90 kat ağır çekimdir. Telin yalnız ana titreşimi çizildi. Gerçek bağlamada aradaki perdeler de vardır.")]),
 ("yarasa.html", "#150F21", "Yarasa karanlıkta duvarı nasıl bulur?", "8. sınıf, FB.8.4.5", [
  ("Akılda kalsın", "Ses duvara çarpıp geri döner. Ne kadar geç dönerse duvar o kadar uzaktır. Sert yüzey sesi yansıtır, yumuşak yüzey soğurur."),
  ("Sık yanılgı", "Yarasaların kör olduğunu sanmak. Yarasalar görür, ama zifiri karanlıkta göz işe yaramaz."),
  ("Son sorunun cevabı", "Boş evin sert duvarları sesi tekrar tekrar yansıtır. Halı, perde ve koltuk sesi soğurur, çınlama kesilir."),
  ("Sadeleştirdik", "Ses çok yavaşlatıldı ve kulağımız duysun diye kalınlaştırıldı. Taş, tahta ve yosunun geri yolladığı pay ölçü değil, göze göre seçildi.")]),
 ("ampuller.html", "#1F4A3C", "Bir ampul sökülürse ötekiler söner mi?", "8. sınıf, FB.8.6.1", [
  ("Akılda kalsın", "Ampuller tek yoldaysa yol bir yerden kesilince hepsi söner. Her ampulün kendi yolu varsa yalnız sökülen söner, ötekiler aynı parlaklıkta yanar."),
  ("Sık yanılgı", "Sökülen ampulün payının ötekilere kalacağını, onların daha parlak yanacağını sanmak."),
  ("Son sorunun cevabı", "Ayrı yollarda, yani paralel bağlıdır. Bir lambayı söndürünce ya da bir ampul bozulunca ötekiler yanmayı sürdürür."),
  ("Sadeleştirdik", "Ampullerin hepsi eş, pil hiç yorulmaz sayıldı. Gerçekte ampuller ayrı yollardayken pil daha çabuk biter.")]),
 ("dinamo.html", "#4A2A50", "Mıknatısı oynatınca ampul nasıl yanar?", "8. sınıf, FB.8.6.8", [
  ("Akılda kalsın", "Mıknatıs, tel sarımının yanında hareket ettikçe elektrik oluşur, durunca biter. Hızlı hareket ve çok sarım, çok elektrik demektir. Santraller de mıknatısı döndürür."),
  ("Sık yanılgı", "Mıknatısın sarımın içinde durmasının yettiğini sanmak. Elektriği mıknatısın kendisi değil, hareketi oluşturur."),
  ("Son sorunun cevabı", "Işığın enerjisi bacaklarınızdan gelir. Far yanınca dinamoyu döndürmek zorlaşır, pedala daha çok kuvvet gerekir."),
  ("Sadeleştirdik", "Işık, gözü yormasın diye biraz geç söner; gerçekte mıknatıs her durduğunda ampul de söner. Lamba yanınca kolun ağırlaşması gösterilmedi. Güneş panelleri başka türlü çalışır, onlarda dönen mıknatıs yoktur.")]),
]

# Sınıfta birkaç dakikada yapılabilecek gerçek deney: öğretmen notunda ayrı satır
DENE = {
 "golge": "Telefon ışığı ve bir kalemle duvarda gölge yapın, kalemi ışığa yaklaştırıp uzaklaştırın.",
 "buz": "Bir bardak buzu tartın, eriyince yeniden tartın. Ağırlığı değişmez.",
 "evre": "Karanlık odada bir lamba yakın, bir topu kol boyu uzakta tutup kendi çevrenizde dönün. Evreler topun üstünde görünür.",
 "tuy": "Eş iki kâğıttan birini buruşturun, ikisini aynı anda bırakın. Ağırlıkları aynı ama hava düz olanı daha çok tutar.",
 "ampul": "Bir pil, bir el feneri ampulü ve iki kabloyla deneyin. Yalnız pil kullanın, prize hiç yaklaşmayın.",
 "elma": "Telefon ışığının önüne kırmızı jelatin tutun, karanlıkta renkli kalemlere bakın.",
 "enerji": "Derin bir kâsenin kenarından bilye bırakın. Karşı kenarda başladığı yüksekliği hiç geçemez.",
 "kutu": "Kapalı bir kutuya bir eşya koyun. Açmadan, yalnız sallayıp eğerek içindekini tahmin etsinler.",
 "ay": "İpe bağlı yumuşak bir topu bahçede çevirip bırakın. Top düz gider, onu dairede tutan ipin çekmesiydi.",
 "sarkac": "İpe bir somun bağlayın, on salınımın süresini ölçün. Sonra somunu ağırlaştırın, sonra ipi kısaltın.",
 "yay": "Paket lastiği, ataş, kâğıt bardak, cetvel ve bozuk parayla gerçek bir kuvvetölçer yapın.",
 "canta": "Bir elbise askısının iki ucuna poşet asın, bir eşyayı kalemlerle dengeleyin. Aynı askı Ay’da da aynı sonucu verirdi.",
 "surtunme": "Bir kitabın üstüne silgi ve madenî para koyup kapağını yavaşça kaldırın. Hangisi önce kayıyor?",
 "boya": "Bir bardak soğuk, bir bardak ılık suya aynı anda birer damla gıda boyası damlatın, hiç karıştırmayın.",
 "karisim": "Eşit miktarda ılık ve soğuk suyu karıştırmadan önce sıcaklığı tahmin edin, sonra ölçün.",
 "demir": "Ders zaten bununla başlıyor: Herkes önce sırasının demirine, sonra tahtasına dokunsun. Güneşte ya da kaloriferin yanında duran sıra yanıltır.",
 "tutulma": "Bir gözünüzü kapatın, başparmağınızla uzaktaki bir binayı örtün.",
 "halat": "Halatın ortasına mendil bağlayın, iki yandan eşit sayıda öğrenci çeksin. Sonra bir yana bir kişi ekleyin.",
 "itme": "Bir kitabı önce örtünün, sonra cilalı masanın üstünde aynı kuvvetle itip bırakın.",
 "bisiklet": "Bahçede iki öğrenci aynı yerden, aynı süratle on adım atsın. Yönü başkası söylesin.",
 "ayna": "Boy aynasını alttan yukarı gazeteyle kapatın. Ayaklarınız ne zaman görünmez oluyor?",
 "kasik": "Herkese bir çorba kaşığı yeter. Önce çukuruna uzaktan bakın, sonra arkasını çevirin.",
 "prizma": "Güneşli pencerede su dolu bir bardağın ışığını beyaz kâğıda düşürün, renkli kenarı arayın.",
 "balon": "Boş bir pet şişenin ağzına balon geçirin. Şişeyi önce ılık, sonra buzlu suya oturtun.",
 "kutuk": "Oyun hamurundan bir top yapıp suya bırakın, sonra aynı hamuru kayık biçimine getirin.",
 "yuzenbuz": "Bardağı buzla birlikte ağzına kadar doldurun, çevresini kurulayın, buz eriyene dek bekleyin.",
 "tel": "İki ucu açılmış bir kurşun kalemi pil ve ampulle aynı devreye bağlayın, bağlantıyı kurşun boyunca kaydırın. Yalnız pil kullanın.",
 "zipla": "Aynı topu aynı yükseklikten önce taşa, sonra halıya bırakın. Enerji hangisinde daha çabuk ısıya döndü? Sonra avuçlarınızı hızla birbirine sürtün.",
 "cubuk": "Kâsenin dibine bir para koyun, para kenarın ardında kaybolana dek geri çekilin. Arkadaşınız yavaşça su doldursun. Para neden yeniden görünüyor?",
 "buyutec": "Pencerenin karşısındaki duvara geçin, büyüteci duvara yaklaştırıp uzaklaştırın. Pencerenin görüntüsü ne zaman beliriyor, düz mü ters mi? Büyüteçle Güneş’e asla bakılmaz.",
 "gozluk": "Kâğıda küçücük bir delik açın, delme işini öğretmen yapsın. Gözlüğünü çıkaran biri uzaktaki yazıya bir delikten, bir deliksiz baksın. Hangisi net? Delikten Güneş’e bakılmaz.",
 "altin": "Mercimek nötron, nohut proton olsun. Altı nohut ve altı mercimekle karbon çekirdeği yapın. Bir nohut ekleyin, hangi elemente dönüştüğünü bulun.",
 "duvar": "Kuru bir günde plastik tarağı saçınıza sürtün, incecik akan suya değdirmeden yaklaştırın. Su hangi yana kıvrılıyor? Küçük kâğıt parçalarıyla da deneyin.",
 "mevsim": "Karanlık odada el fenerini kareli kâğıda önce dik, sonra eğik tutun. Aydınlanan kareleri sayın. Işık aynı, hangisinde bir kareye daha çok düşüyor?",
 "tahterevalli": "Bir cetveli kalemin üstünde dengeleyin. Bir yana iki, öteki yana tek madeni para koyun. Tek para nereye konunca denge olur?",
 "makara": "İki öğrenci iki süpürge sapını aralıklı tutsun. İpi saplara birkaç kez dolayın, bir öğrenci ucunu yavaşça çeksin. Dolama sayısı arttıkça sapları ayrı tutmak neden zorlaşıyor? Eller sapların arasına girmesin.",
 "kar": "Kapağı sıkıca kapalı, dolu bir su şişesini bir tepsi una önce tabanı, sonra kapağı üstüne koyun. Ağırlık aynı, hangi iz daha derin?",
 "baraj": "Öğretmen plastik şişeye alt alta üç küçük delik açsın. Delikleri tek parça bantla kapatıp şişeyi doldurun, yüksek bir yere koyun, bandı bir çekişte sökün. Şişe alçakta durursa en uzağa ortadaki delik atar.",
 "uzayses": "Kulağınızı sıraya dayayın, arkadaşınız öbür uca tırnağıyla hafifçe vursun. Bir de başınızı kaldırıp havadan dinleyin. Hangisi daha güçlü?",
 "ses": "Cetvelin bir ucunu masaya bastırın, dışarıda kalan ucunu titretin. Dışarıda kalan parça kısaldıkça ses nasıl değişiyor?",
 "yarasa": "Şşş derken bir tabağı yüzünüze yaklaştırıp uzaklaştırın, gözünüz kapalıyken arkadaşınız da yapabilir. Tabağı sesinden bulabiliyor musunuz? Bir de yastıkla deneyin.",
 "ampuller": "Bir pille iki küçük ampulü önce art arda, sonra her birine ayrı yol vererek bağlayın. Her seferinde birini sökün. Deney yalnız pille yapılır, prizle asla.",
 "dinamo": "Kollu bir el fenerinin kolunu önce yavaş, sonra hızlı çevirin. Işık nasıl değişiyor? Feneri açıp kapatarak çevirin, kol hangisinde daha ağır?",
}

ILERI = [
 ("saat.html", "#0E4350", "Hızlı giden saat neden yavaş işler?", "Görelilik", [
  ("Akılda kalsın", "Işığın sürati herkes için aynıdır. Bu yüzden hızla giden bir saatin yavaş işlediğini görürüz."),
  ("Günlük kural nerede yetmez", "Günlük hayatta süratler toplanır: Giden arabadan ileri atılan top daha hızlı gider. Işıkta bu olmaz."),
  ("Sık yanılgı", "Yalnız ışıklı saatin yavaşladığını ya da saatin bozulduğunu sanmak. Roketteki her şey, kalp atışı da, aynı oranda yavaşlar."),
  ("Son sorunun cevabı", "Hayır. Her şey birlikte yavaşladığı için ona olağan gelir. Hatta o kendini duruyor sayar ve bizim saatimizi yavaş görür. İkizler buluşunca fark yine de kalır, çünkü yalnız roketteki ikiz yön değiştirip geri dönmüştür."),
  ("Sadeleştirdik", "Roketin boyunun kısalması gösterilmedi. Yıldız 4 ışık yılı uzakta, roketin sürati ışığınkinin yüzde 80’i sayıldı, hızlanma süresi atlandı."),
  ("Ölçüldü mü?", 'Evet. CERN’de ışığa çok yakın süratle dönen müon parçacıkları, duranlardan yaklaşık 29 kat uzun yaşadı (<a href="https://ebusca.uv.mx/Record/cern-878581">Bailey ve ark., 1977</a>). 1971’de uçakla dünya turu yapan atom saatleri saniyenin milyarda birleri kadar saptı, sapma kuramın beklediği gibiydi (<a href="https://www.dvidshub.net/news/printable/407785">ABD Deniz Gözlemevi</a>).')]),
 ("karadelik.html", "#2A1B3D", "Kara delikten ışık neden kaçamaz?", "Görelilik", [
  ("Akılda kalsın", "Uzay eğri olunca ışığın yolu da bükülür. Fazla yaklaşan ışık bir daha çıkamaz."),
  ("Günlük kural nerede yetmez", "“Işık düz gider” bilgisi yanlış değil, yalnız her yerde yetmiyor. Dünya’nın çevresinde bükülme fark edilemeyecek kadar azdır."),
  ("Sık yanılgı", "Kara deliği her şeyi içine çeken bir elektrik süpürgesi gibi düşünmek. Uzaktan geçen, öteki yıldızların yanından geçer gibi geçip gider."),
  ("Son sorunun cevabı", "Hayır. Kütle değişmediği için Dünya’nın yerindeki çekim de değişmezdi, Dünya aynı yörüngede dönmeyi sürdürürdü. Yalnız karanlıkta kalır, donardı. Gerçekte Güneş’in kütlesi kara delik olmaya yetmez."),
  ("Sadeleştirdik", "Işığın yolları dönmeyen bir kara delik için Einstein’ın kuramıyla hesaplandı. Yıldızlı adımda bükülme basit bir mercek gibi çizildi. Üçüncü adımda birkaç denemeden sonra program küçük bir hata payı tanır."),
  ("İlk görüntü", 'M87 gökadasındaki kara deliğin görüntüsü 10 Nisan 2019’da yayımlandı. Ortadaki karanlık bölge, olay ufkunun kendisinden yaklaşık iki buçuk kat geniştir (<a href="https://www.eso.org/public/images/eso1907a/">ESO</a>).')]),
 ("yarik.html", "#17402C", "Bir parçacık iki kapıdan birden geçebilir mi?", "Kuantum fiziği", [
  ("Akılda kalsın", "Elektron yolda dalga gibi yayılır, ekranda tek bir noktada bulunur."),
  ("Günlük kural nerede yetmez", "Bir bilye tek bir kapıdan geçer. Elektron kadar küçük şeyleri bu kural anlatamaz."),
  ("Sık yanılgı", "Şeritleri elektronların birbirine çarpmasına bağlamak. Elektronlar teker teker gelse de şeritler oluşur. Elektronun ikiye bölündüğünü sanmak da yanlış, ekranda hep bütün bir elektron bulunur."),
  ("Başlıktaki sorunun cevabı", "Elektronun dalgası iki kapıdan da geçer. Kapılara bakarsan elektronu hep tek kapıda bulursun ama o zaman şeritler kaybolur. “Aslında hangisinden geçti?” sorusunun günlük dilde tek bir karşılığı yok, fizikçiler bunu nasıl anlatmak gerektiğini hâlâ tartışıyor."),
  ("Son sorunun cevabı", "Kalmaz. Elektron hangi kapıdan geçtiğine dair bir iz bırakınca iki dalga artık birbirini söndüremez. Önemli olan bakan bir göz değil, geride kalan izdir."),
  ("Sadeleştirdik", "Kapıların arası ve dalganın boyu ekrana sığsın diye seçildi, gerçek deneydekiler gözle görülemeyecek kadar küçüktür. Çizilen dalga görünen bir şey değildir, elektronun nereye düşebileceğini anlatır."),
  ("Yapıldı mı?", 'Evet. Tonomura ve arkadaşları 1989’da elektronları teker teker gönderdi, şeritlerin nokta nokta oluşmasını filme aldı (<a href="https://www.hitachi.com/rd/research/materials/quantum/doubleslit/index.html">Hitachi, İngilizce</a>). Yolu öğrenen bir algılayıcının şeritleri sildiği 1998’de ölçüldü (<a href="https://www.doi.org/10.1038/36057">Buks ve ark.</a>).')]),
 ("film.html", "#5E1A2C", "Bu film ileri mi oynuyor, geri mi?", "Olasılık ve zaman", [
  ("Akılda kalsın", "Bir hâlin oluşabileceği yol ne kadar çoksa onu o kadar sık görürüz. Zamanın yönünü bundan anlarız."),
  ("Günlük kural nerede yetmez", "“Her olayın bir öncesi, bir sonrası bellidir” deriz. Oysa tek bir çarpışmanın filmi ileri de geri de olağan görünür. Yön, ancak çok sayıda bilyeyle ortaya çıkar."),
  ("Sık yanılgı", "Bilyelerin yayılmak istediğini ya da toplanmanın yasak olduğunu sanmak. Entropiyi yalnız “dağınıklık” diye ezberlemek de eksik kalır, sayılan şey yolların çokluğudur."),
  ("Son sorunun cevabı", "Bir odanın dağınık olabileceği yol, toplu olabileceği yoldan kat kat çoktur. Rasgele bir değişiklik odayı büyük olasılıkla daha dağınık yapar. Toplamak için birinin iş yapması gerekir."),
  ("Sadeleştirdik", "Bekleme süresi, bilyelerin saniyede bir yeniden dağıldığı bir oyuna göre hesaplandı. Her yeni bilye süreyi ikiye katlar, 40 bilyede yaklaşık 35 bin yıl eder. Bir odadaki havada bundan akıl almaz ölçüde çok tanecik var.")]),
 ("evren.html", "#1B3270", "Evrenin merkezi nerede?", "Evrenbilim", [
  ("Akılda kalsın", "Gökadaların arasındaki uzay büyüyor. Her gökada kendini merkezde görür, hiçbiri merkez değildir."),
  ("Günlük kural nerede yetmez", "Herkes senden uzaklaşıyorsa ortada sen varsındır. Uzayın kendisi büyürken bu çıkarım tutmaz."),
  ("Sık yanılgı", "Büyük Patlama’yı boş uzayın bir noktasında patlayan bir bomba gibi düşünmek."),
  ("Son sorunun cevabı", "Her yerin gitgide sıkıştığını ve ısındığını görürdün. Yaklaşık 13,8 milyar yıl önce her yer birden çok yoğun ve çok sıcaktı. En başta ne olduğunu henüz bilmiyoruz."),
  ("Sadeleştirdik", "Genişleme çok hızlandırıldı. Birbirine yakın gökadaları çekim bir arada tutar, komşumuz Andromeda bize yaklaşıyor. Gökadaların içi, Güneş Sistemi ve biz büyümüyoruz."),
  ("Kaynak", 'Merkezin olmayışı ve evrenin yaşı: <a href="https://www.space.com/where-is-the-center-of-the-universe">Space.com, İngilizce</a>.')]),
]

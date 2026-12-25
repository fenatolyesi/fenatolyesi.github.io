"""Soru haritası: bütün derslerin tek listesi. Giriş sayfası buradan üretilir.
Sıra: soru, sınıf ('5','6','7','8', '8e' = 2018 programı, 'M' = meraklısına), program kodu, öğrencinin yaptığı, dersin tek fikri, dalga, hazır dosya, eski atölyelerde hiç yok muydu"""
DERSLER = [
 ("Enerji", [
  ("Top karşı yokuşta nereye kadar çıkar?", "7", "7.2.2, 7.2.3", "Bayrağı diker, topu bırakır, yokuşu yatırır.", "Sürtünme yoksa top, bırakıldığı yüksekliğe çıkar.", 1, "enerji.html", 0),
  ("Zıplayan topun enerjisi nereye gidiyor?", "7", "7.2.3", "İlk zıplayışı bayrakla tahmin eder, ısı kamerasını gezdirir, filmi ileri geri sarar.", "Enerji yok olmaz, her çarpışta bir bölümü ısıya döner.", 3, "zipla.html", 0),
  ("En kısa yol en hızlı yol mudur?", "M", "", "Rayı büker, iki topu yarıştırır.", "Erken hızlanan top, yolu uzasa da öne geçebilir.", 4, "", 0),
  ("Suyu en uzağa hangi açıyla fışkırtırsın?", "M", "", "Hortumu çevirir.", "Çok dik de çok yatık da kısa kalır; en uzağa ikisinin ortası gider.", 4, "", 0)]),
 ("Kuvvet ve düşme", [
  ("Tüy mü önce düşer, top mu?", "5", "5.2.4", "Pompayla havayı boşaltır, ikisini birden bırakır.", "Tüyü geride bırakan havadır; hava yoksa hepsi aynı anda iner.", 1, "tuy.html", 0),
  ("İtmeyi bırakınca kutu neden durur?", "6", "6.2.2", "Zemini değiştirip kutuyu iter, kayan taşın önünü süpürür.", "Kutuyu durduran sürtünmedir; o olmasa hareket sürerdi.", 2, "itme.html", 0),
  ("Halat hangi yana gider?", "6", "6.2.1", "Çocukları halatın iki yanına dizer, kediyi uyandırmadan taşır.", "Zıt kuvvetler birbirini götürür, kalan fark yönü belirler.", 2, "halat.html", 0),
  ("Buzda neden kayarız, halıda neden kaymayız?", "5", "5.2.4", "Tahtanın ucunu kaldırır, tabanların altına büyüteçle bakar.", "Sürtünme, birbirine değen iki yüzeye bağlıdır.", 2, "surtunme.html", 0),
  ("Aynı çanta Ay’da neden daha hafif?", "5", "5.2.3", "Çantayı Dünya’dan Ay’a, Mars’a ve Jüpiter’e taşır.", "Kütle değişmez, ağırlık değişir.", 2, "canta.html", 0),
  ("Aynı süratle giden iki bisikletli neden ayrı yerlere varır?", "6", "6.2.3", "Yön okunu çevirir, bisikletliyi zil çalarken eve ulaştırır.", "Hız, sürate yönü de ekler.", 2, "bisiklet.html", 1),
  ("Küçük çocuk babasını tahterevallide nasıl kaldırır?", "8", "8.2.1", "Babayı ortaya kaydırıp çocuğa kaldırtır, kalasla kayanın altındaki topu kurtarır.", "Destekten uzaktaki küçük kuvvet, yakındaki büyük yükü kaldırır.", 3, "tahterevalli.html", 0),
  ("Ağır kovayı tek başına nasıl kaldırırsın?", "8", "8.2.1, 8.2.2", "Kovayı taşlarla dengeler, ip sayısını artırıp kediye çıkarır, rampayla fıçıyı kamyona yükler.", "Yükü daha çok ipe ya da uzun yola yayınca az kuvvet yeter, yol uzar.", 3, "makara.html", 1)]),
 ("Sarkaç ve yay", [
  ("Sarkacın ritmini ne değiştirir?", "M", "", "Topu geriye çeker, ipi kısaltır.", "Ağırlık değil, ip boyu. Her seferinde yalnız bir şey değiştirilir.", 1, "sarkac.html", 0),
  ("Kendi kuvvetölçerini yapabilir misin?", "5", "5.2.2", "Yaya elma asar, boş cetveli kendisi çizer, kediyi tartar.", "Yük iki katına çıkınca uzama da iki katına çıkar.", 2, "yay.html", 0)]),
 ("Yoğunluk ve basınç", [
  ("Koca kütük yüzerken küçük çivi neden batar?", "6", "6.5.3, 6.5.4", "Kütükten parça keser, aynı boydaki küpleri suyla tartar.", "Önemli olan büyüklük değil, aynı yere ne kadar madde sığdığıdır.", 2, "kutuk.html", 0),
  ("Buz neden suyun üstünde durur?", "6", "6.5.5", "Büyüteci suda ve buzda gezdirir, kendi buzdağını çizer.", "Su donunca tanecikleri daha seyrek dizilir.", 2, "yuzenbuz.html", 0),
  ("Demir gemi neden batmaz?", "M", "", "Hamuru top yapar, sonra kayığa çevirir.", "Aynı madde, daha çok suyu itecek biçime girince yüzer.", 4, "", 0),
  ("Kar ayakkabısı neden kara gömülmez?", "8e", "Basınç", "Tabanı genişletip batmayı azaltır, kitabı çivilerin üstündeki balona patlatmadan koyar.", "Aynı ağırlık geniş yere yayılınca basınç azalır.", 3, "kar.html", 0),
  ("Baraj duvarının altı neden daha kalın?", "8e", "Basınç", "Üç tıpayı birden çeker, balonu derine indirir, 12 blokla dayanan bir baraj kurar.", "Su basıncını suyun çokluğu değil derinliği belirler.", 3, "baraj.html", 0)]),
 ("Madde ve ısı", [
  ("Damlayan boya kendi kendine nasıl yayılır?", "5", "5.5.1", "Suyu ısıtır, büyüteçle bakar.", "Tanecikler hiç durmaz, sıcakta hızlanır.", 2, "boya.html", 0),
  ("Buz erirken taneciklere ne olur?", "5", "5.5.4", "Buzu eritir, bir taneciği buhar olana dek izler.", "Tanecikler aynı kalır, dizilişleri değişir.", 1, "buz.html", 0),
  ("Demir neden tahtadan daha soğuk gelir?", "5", "5.5.5", "Demire ve tahtaya elini, termometreyi, buzu koyar.", "İkisi aynı sıcaklıktadır; demir elin ısısını daha çabuk alır.", 2, "demir.html", 1),
  ("Sıcak suyla soğuk su karışınca ne olur?", "5", "5.5.2, 5.5.3", "Kapağı kaldırıp suları buluşturur, bebeğin banyosunu ayarlar.", "Isı sıcaktan soğuğa akar, sıcaklıklar eşitlenince durur.", 2, "karisim.html", 0),
  ("Balon güneşte neden şişer?", "6", "6.5.1", "Balonu güneşe taşır, bilyeyi alevle ya da buzla halkadan geçirir.", "Isınan tanecikler hızlanır, birbirinden uzaklaşır.", 2, "balon.html", 0),
  ("Dünya’nın battaniyesi ne işe yarar?", "M", "", "Havaya sera gazı ekler, azaltır.", "Battaniye olmasa donardık; kalınlaşınca ısınırız.", 4, "", 0)]),
 ("Gökyüzü", [
  ("Ay neden Dünya’ya düşmüyor?", "M", "", "Topu gitgide hızlandırıp yörüngeye sokar.", "Aslında hep düşüyor, hep ıskalıyor.", 1, "ay.html", 0),
  ("Ay neden şekil değiştiriyor?", "5", "5.1.3", "Ay’ı Dünya’nın çevresinde gezdirir, istenen görüntüyü yakalar.", "Yarısı hep aydınlıktır, biz değişik yanlarından bakarız.", 1, "evre.html", 1),
  ("Güneş gündüz vakti neden kararır?", "6", "6.1.3, 6.1.4", "Ay’ı Güneş’in önüne getirir, gölgesini Dünya’ya düşürür.", "Ay’ın gölgesi Dünya’ya düşer; tam hizalanma az olur.", 2, "tutulma.html", 1),
  ("Yazın Güneş’e daha mı yakınız?", "8", "8.1.1", "Dünya’yı yolunda gezdirir, Güneş’i alçaltır, ekseni dikleştirir.", "Mevsimleri yapan yakınlık değil, eksen eğikliğidir.", 3, "mevsim.html", 1),
  ("Kuyruklu yıldız nerede hızlanır?", "M", "", "Kuyruklu yıldızı fırlatır, bıraktığı izlere bakar.", "Güneş’e yaklaştıkça hızlanır, uzaklaştıkça yavaşlar.", 4, "", 0),
  ("Düşen asansörde tartı kaçı gösterir?", "M", "", "Asansörün halatını keser.", "Birlikte düşenler birbirine bastırmaz. Astronotlar da bu yüzden süzülür.", 4, "", 0)]),
 ("Dalga ve ses", [
  ("Dalga gelince ördek nereye gider?", "M", "", "Suyu dalgalandırır, ördeği izler.", "Dalga ilerler, ördek yerinde inip çıkar.", 4, "", 0),
  ("Uzayda patlama duyulur mu?", "8", "8.4.2", "Fanusun havasını boşaltır, davulun titreşimini izler, Ay’da arkadaşına sesini duyurur.", "Ses titreşimdir, titreşecek madde yoksa yayılmaz.", 3, "uzayses.html", 0),
  ("İnce sesle kalın sesin farkı ne?", "8", "8.4.3", "Teli yarısından basar, titreşimleri sayar, telini baykuşun sesine ayarlar.", "Daha sık titreşen tel daha ince ses verir.", 3, "ses.html", 0),
  ("Yarasa karanlıkta duvarı nasıl bulur?", "8", "8.4.5", "Ses yollar, duvarın uzaklığını dönüşünden anlar, yarasayı kelebeğe götürür.", "Ses duvardan geri döner, dönüş süresi uzaklığı söyler.", 3, "yarasa.html", 0),
  ("İki dalga çarpışınca ne olur?", "M", "", "İpin iki ucundan dalga gönderir.", "Birbirinin içinden geçip yollarına devam ederler.", 4, "", 0)]),
 ("Işık", [
  ("Gölge neden uzayıp kısalır?", "5", "5.4.1, 5.4.3", "Fare kuklasını fenere yaklaştırır, gölgesini kediden büyük yapar.", "Işık düz gider; gölge, ışığın varamadığı yerdir.", 1, "golge.html", 1),
  ("Işığı köşenin arkasına nasıl gönderirsin?", "6", "6.4.2", "Aynaları çevirir.", "Işık hangi açıyla gelirse o açıyla yansır.", 2, "ayna.html", 0),
  ("Kırmızı elma yeşil ışıkta ne renk görünür?", "6", "6.4.4, 6.4.6", "Odanın ışığını değiştirir, gizli bir yazıyı bulur.", "Bir cismi, yansıttığı ışığın renginde görürüz.", 1, "elma.html", 0),
  ("Beyaz ışığın içinde ne var?", "6", "6.4.5", "Prizmayı ışığın önüne taşır, ayrılan renkleri yeniden toplar.", "Beyaz ışık bütün renklerin karışımıdır.", 2, "prizma.html", 0),
  ("Üç fenerle sarı ışık yapabilir misin?", "M", "", "Kırmızı, yeşil ve mavi feneri açıp kısar.", "Işıkta kırmızı ile yeşil sarı yapar; boya gibi karışmaz.", 4, "", 0),
  ("Suya giren çubuk neden kırık görünür?", "7", "7.4.1", "Çubuğu suya daldırır, ışığın yolunu izler, balıkçıla nişan aldırır.", "Işık sudan çıkarken yön değiştirir, göz ise onu düz gelmiş sanır.", 3, "cubuk.html", 0)]),
 ("Ayna ve mercek", [
  ("Kaşıkta neden baş aşağısın?", "6", "6.4.3", "Kaşığa yaklaşıp uzaklaşır, sonra arkasını çevirir.", "Çukur ayna uzaktakini ters, çok yakındakini düz gösterir.", 2, "kasik.html", 0),
  ("Büyüteç ışığı nereye toplar?", "7", "7.4.2", "Büyüteci kaldırıp lekeyi izler, iç içe iki balondan yalnız siyahı patlatır.", "Kenarı ince mercek ışığı toplar, kenarı kalın mercek dağıtır.", 3, "buyutec.html", 0),
  ("Merceğin yarısını kapatırsan görüntü yarım mı kalır?", "M", "", "Kartonu merceğin önüne çeker.", "Görüntü tam kalır, yalnız sönükleşir.", 4, "", 0),
  ("Gözlük bulanıklığı nasıl düzeltir?", "7", "7.4.2, 7.4.3", "Gözün içine bakar, merceği değiştirip iki çocuğun gördüğünü netleştirir.", "Işınlar tam ağ tabakada buluşunca net görürüz; gözlük buluşma yerini kaydırır.", 3, "gozluk.html", 0)]),
 ("Elektrik ve mıknatıs", [
  ("Ampulü nasıl yakarsın?", "5", "5.6.1, 5.6.2", "Telleri bağlar, anahtarlı bir devre kurar.", "Elektrik yalnız kapalı bir yolda dolaşır.", 1, "ampul.html", 0),
  ("Bir ampul sökülürse ötekiler söner mi?", "8", "8.6.1", "Ampulü duyundan çeker, evdeki fişlerin yerini değiştirip odaları ayrı yollara bağlar.", "Tek yol kesilince hepsi söner; ayrı yollarda ötekiler yanmayı sürdürür.", 3, "ampuller.html", 0),
  ("Hangi tel ampulü daha parlak yakar?", "6", "6.6.2", "Telin boyunu, kalınlığını ve maddesini tek tek değiştirir.", "Kısa ve kalın tel elektriğe daha az direnir.", 2, "tel.html", 0),
  ("Balon duvara neden yapışır?", "7", "7.6.2, 7.6.3", "Balonu saça sürtüp duvara yapıştırır, akan suyu dokunmadan bardağa büker.", "Sürtünce eksi yükler yer değiştirir; yüklü cisim yüksüz cismi de çeker.", 3, "duvar.html", 0),
  ("Mıknatısı ortadan kırarsan ne olur?", "M", "", "Mıknatısı böler, çevresinde pusula gezdirir.", "Her parçanın yine iki kutbu olur.", 4, "", 0),
  ("Çiviyi mıknatısa çevirebilir misin?", "M", "", "Çiviye tel sarar, pili bağlar.", "Akım geçen tel mıknatıs gibi davranır.", 4, "", 0),
  ("Mıknatısı oynatınca ampul nasıl yanar?", "8", "8.6.8", "Mıknatısı sarımın içinde oynatır, kolu çevirip lambayı yakar, sonra işi suya bırakır.", "Mıknatıs hareket ettikçe elektrik oluşur, durunca biter.", 3, "dinamo.html", 0)]),
 ("Atom", [
  ("Kapağın altında ne var?", "7", "7.5.2", "Bilye ve parçacık fırlatır, kapağı kaldırır.", "Göremediğin şeyi, ona çarpanlardan anlayabilirsin.", 1, "kutu.html", 0),
  ("Altını altın yapan nedir?", "7", "7.5.1, 7.5.5", "Atomdan parça çıkarır, proton ekleyip element yapar, kurşunu altına çevirir.", "Bir elementin kimliği çekirdeğindeki proton sayısıdır.", 3, "altin.html", 0),
  ("Yarısı nereye gitti?", "M", "", "Atomları zar gibi atar, kalanları sayar.", "Hangisinin bozulacağı bilinmez, yarısının ne kadar sürede bozulacağı bilinir.", 4, "", 0)]),
]

# Giriş sayfası: büyük rakam, altındaki söz, başlık, derslerin programdaki sırası
GIRIS = [
 ("5", "sınıf", "5. sınıf soruları", "evre yay canta surtunme tuy golge boya karisim buz demir ampul"),
 ("6", "sınıf", "6. sınıf soruları", "tutulma halat itme bisiklet ayna kasik elma prizma balon kutuk yuzenbuz tel"),
 ("7", "sınıf", "7. sınıf soruları", "enerji zipla cubuk buyutec gozluk kutu altin duvar"),
 ("8", "sınıf", "8. sınıf soruları", "mevsim tahterevalli makara kar baraj uzayses ses yarasa ampuller dinamo"),
 ("m", "merak", "Meraklısına sorular", "ay sarkac"),
]

# İleri paket: programda olmayan, tek fikre indirilmiş büyük sorular. (soru, alan, öğrencinin yaptığı, tek fikir, hazır dosya)
ILERI_DERS = [
 ("Hızlı giden saat neden yavaş işler?", "Görelilik", "Roketi eliyle ilerletir, ışığın yolunu izler, ikizlerden birini yıldıza yollar.", "Işık herkes için aynı süratle gider, bu yüzden hızlı giden saati yavaş görürüz.", "saat.html"),
 ("Kara delikten ışık neden kaçamaz?", "Görelilik", "Kara deliğe ışık yollar, ışığı arkasından dolaştırıp kendine döndürür.", "Uzay eğri olunca ışığın yolu da bükülür.", "karadelik.html"),
 ("Bir parçacık iki kapıdan birden geçebilir mi?", "Kuantum fiziği", "Kapıları açıp kapatır, bir lambayı yalnız kapıların arasını değiştirerek söndürür.", "Elektron yolda dalga gibi yayılır, ekranda tek noktada bulunur.", "yarik.html"),
 ("Bu film ileri mi oynuyor, geri mi?", "Olasılık ve zaman", "Çarpışan bilyelerin filmini ileri geri sarar, bütün dizilişleri bulur.", "Zamanın yönü, dağınık hâllerin çok daha fazla yoldan oluşabilmesinden gelir.", "film.html"),
 ("Evrenin merkezi nerede?", "Evrenbilim", "Başka gökadalara gidip oradan bakar, uzayı eliyle gerer.", "Uzayın kendisi büyüyor, hiçbir gökada merkez değil.", "evren.html"),
 ("Güneş neyle yanıyor?", "Çekirdek fiziği", "Hidrojen çekirdeklerini ısıtıp sıkıştırır, çarpıştırır.", "Güneş yanmaz; çekirdekler birleşir, ışık saçar.", ""),
 ("Gidemediğimiz bir yıldızın neden yapıldığını nasıl biliyoruz?", "Işık ve atom", "Yıldızın ışığındaki çizgileri elementlerinkiyle eşleştirir.", "Her elementin ışıkta kendi parmak izi vardır.", ""),
 ("Kuralları bilirsen geleceği de bilir misin?", "Kaos", "Neredeyse aynı yerden bırakılan iki çift sarkacı yarıştırır.", "Küçücük bir fark hızla büyüyebilir.", ""),
 ("Gökadayı bir arada tutan ne?", "Karanlık madde", "Yıldızların süratine bakar, eksik çekimi tamamlar.", "Görünen madde yetmiyor, görmediğimiz bir şey de çekiyor.", ""),
 ("Kar tanesi neden altı köşeli?", "Kristaller", "Su taneciklerini birer birer kristale ekler.", "Gördüğümüz biçim, taneciklerin dizilişinden gelir.", ""),
 ("Mıknatısı ısıtırsan ne olur?", "Mıknatıslık", "Isıyı artırır, minik okların düzenini izler.", "Belirli bir sıcaklıkta düzen birden bozulur.", ""),
 ("Mor ışığın yaptığını kırmızı ışık neden yapamaz?", "Kuantum fiziği", "Metale renk renk ışık tutar, kopan elektronları sayar.", "Işık enerjisini paket paket taşır, paketin büyüklüğü renge bağlıdır.", ""),
 ("Protonun içinde ne var?", "Parçacıklar", "Protona gitgide daha hızlı parçacıklar yollar.", "İçinde kuarklar var, tek başlarına dışarı çıkamıyorlar.", ""),
]

# Eski atölyelerin 60 istasyonu ve yeni yeri. '+' : dersin sonunda isteğe bağlı bağlantı
ESKI = [
 ("Hareket ve enerji", [("Enerji Nedir?", "Top karşı yokuşta nereye kadar çıkar?"), ("Vakum Odası Deneyi", "Tüy mü önce düşer, top mu?"), ("Enerji Kaykay Parkı (PhET)", "+Top karşı yokuşta nereye kadar çıkar?"), ("En Hızlı Yol Yarışı", "En kısa yol en hızlı yol mudur?"), ("Eğik Atış Hareketi", "Suyu en uzağa hangi açıyla fışkırtırsın?")]),
 ("Kuvvet ve denge", [("Net Kuvvet ve Halat Çekme", "Halat hangi yana gider?"), ("Kuvvet ve Hareket (PhET)", "+İtmeyi bırakınca kutu neden durur?"), ("Yüzeyler ve Mikro Sürtünme", "Buzda neden kayarız, halıda neden kaymayız?"), ("Denge ve Tahterevalli", "Küçük çocuk babasını tahterevallide nasıl kaldırır?"), ("Denge Hareketi Oyunu (PhET)", "+Küçük çocuk babasını tahterevallide nasıl kaldırır?")]),
 ("Yaylar ve sarkaç", [("Sarkaç Yarışı", "Sarkacın ritmini ne değiştirir?"), ("Sarkaç Laboratuvarı (PhET)", "+Sarkacın ritmini ne değiştirir?"), ("Yay Uzaması ve Dinamometre", "Kendi kuvvetölçerini yapabilir misin?"), ("Yayda Kütle ve Gezegen Sürprizi", "Aynı çanta Ay’da neden daha hafif? Yayın salınım süresi çıkar."), ("Yaylar ve Hooke Laboratuvarı (PhET)", "+Kendi kuvvetölçerini yapabilir misin? Seri ve paralel yay çıkar.")]),
 ("Özkütle ve basınç", [("Büyük Ahşap mı Batar, Küçük Demir mi?", "Koca kütük yüzerken küçük çivi neden batar?"), ("Özkütle ve Kaldırma Laboratuvarı (PhET)", "+Buz neden suyun üstünde durur?"), ("Çelik Denizaltı", "Demir gemi neden batmaz?"), ("Sıvı Basıncı", "Baraj duvarının altı neden daha kalın?"), ("Arşimet Teknesi ve Basınç (PhET)", "+Demir gemi neden batmaz?")]),
 ("Madde, ısı ve iklim", [("Boya Nasıl Yayılır?", "Damlayan boya kendi kendine nasıl yayılır?"), ("Maddenin Hâlleri ve Difüzyon (PhET)", "+Buz erirken taneciklere ne olur?"), ("Gaz Basıncı Nereden Gelir?", "Balon güneşte neden şişer?"), ("Gazlar ve Isı Enerjisi Dönüşümleri (PhET)", "+Sıcak suyla soğuk su karışınca ne olur?"), ("Dünya’nın Enerji Dengesi ve Sera Etkisi", "Dünya’nın battaniyesi ne işe yarar?")]),
 ("Uzay ve yörüngeler", [("Newton’un Dağ Topu", "Ay neden Dünya’ya düşmüyor?"), ("Yerçekimi ve Yörüngeler (PhET)", "+Ay neden Dünya’ya düşmüyor?"), ("Büyük Gezegen mi Çok Çeker?", "Çıkar. Öğretmen notunda sohbet sorusu olarak kalır."), ("Kütle Çekim Kuvveti Laboratuvarı (PhET)", "Çıkar. Sayısal hesap ağırlıklı."), ("Kuyruklu Yıldızlar ve Eşit Alanlar", "Kuyruklu yıldız nerede hızlanır? Eşit alanlar çıkar.")]),
 ("Dalgalar ve ses", [("İp Boncuğu Nereye Gider?", "Dalga gelince ördek nereye gider?"), ("Dalgalar: Giriş (PhET)", "+İnce sesle kalın sesin farkı ne?"), ("Uzayda Ses Duyulur mu?", "Uzayda patlama duyulur mu? ile Yarasa karanlıkta duvarı nasıl bulur?"), ("İki Dalga Karşılaşırsa Ne Olur?", "İki dalga çarpışınca ne olur?"), ("İki Kaynaklı Girişim (PhET)", "Çıkar. Ortaokul programında yok.")]),
 ("Işık ve renkler", [("Lazer Labirenti", "Işığı köşenin arkasına nasıl gönderirsin? ile Suya giren çubuk neden kırık görünür?"), ("Işık ve Açıölçer Laboratuvarı (PhET)", "+Suya giren çubuk neden kırık görünür?"), ("Cam Prizma", "Beyaz ışığın içinde ne var?"), ("Kırmızı Elma ve Işık Renkleri", "Kırmızı elma yeşil ışıkta ne renk görünür? ile Üç fenerle sarı ışık yapabilir misin?"), ("Moleküller ve Işık (PhET)", "Çıkar. Ortaokul programında yok.")]),
 ("Ayna ve mercekler", [("Kaşıktaki Sır", "Kaşıkta neden baş aşağısın?"), ("Geometrik Optik: Ayna (PhET)", "+Kaşıkta neden baş aşağısın?"), ("Yarım Karton Bilmecesi", "Büyüteç ışığı nereye toplar? ile Merceğin yarısını kapatırsan görüntü yarım mı kalır?"), ("Geometrik Optik Laboratuvarı (PhET)", "+Büyüteç ışığı nereye toplar?"), ("Gözümüz, Göz Doktoru ve Teleskop", "Gözlük bulanıklığı nasıl düzeltir? Teleskop çıkar.")]),
 ("Elektrik ve devreler", [("Balon ve Nötr Duvar", "Balon duvara neden yapışır?"), ("Elektrikli Travolta (PhET)", "+Balon duvara neden yapışır?"), ("Seri ve Paralel Devreler", "Bir ampul sökülürse ötekiler söner mi?"), ("Kendi Devreni Kur (PhET)", "+Ampulü nasıl yakarsın?"), ("Bir Telin Direnci", "Hangi tel ampulü daha parlak yakar?")]),
 ("Manyetizma ve enerji", [("Mıknatıs Kutupları ve Pusula", "Mıknatısı ortadan kırarsan ne olur?"), ("Elektromıknatıs", "Çiviyi mıknatısa çevirebilir misin?"), ("Mıknatıstan Elektrik Üret", "Mıknatısı oynatınca ampul nasıl yanar?"), ("Faraday Kanunu (PhET)", "+Mıknatısı oynatınca ampul nasıl yanar?"), ("Su Çarkından Elektrik Santraline (PhET)", "+Mıknatısı oynatınca ampul nasıl yanar?")]),
 ("Atom ve çekirdek", [("Altın Yaprak Deneyi", "Kapağın altında ne var?"), ("Atom Mühendisi", "Altını altın yapan nedir?"), ("Atom Oluştur (PhET)", "+Altını altın yapan nedir?"), ("Kararlılık ve Yarılanma Ömrü", "Yarısı nereye gitti? Çekirdek kararlılığı çıkar."), ("Çekirdek Oluştur (PhET)", "Çıkar. Ortaokul programında yok.")]),
]

if __name__ == '__main__':
    from collections import Counter
    D = [d for _, l in DERSLER for d in l]
    print('toplam', len(D), Counter(d[1] for d in D), 'dalga', Counter(d[5] for d in D), 'yeni', [d[0] for d in D if d[7]], 'hazır', [d[6] for d in D if d[6]])
    print('eski istasyon', sum(len(l) for _, l in ESKI))
    adlar = {d[0] for d in D}; gecen = set()
    for _, l in ESKI:
        for ad, yer in l:
            b = [a for a in adlar if a in yer]
            gecen |= set(b)
            if not b and not yer.startswith('Çıkar'): print('EŞLEŞMEYEN', ad, yer)
    print('eskiden gelmeyen dersler:', sorted(adlar - gecen))

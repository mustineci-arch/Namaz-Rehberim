# Esmâ Rehberim — online uygulama geliştirme talimatı

Sen kıdemli bir full-stack geliştirici, mobil UX tasarımcısı ve öğrenme bilimleri uzmanısın. Ekli mevcut HTML prototipini ve 99 isimlik JSON veri dosyasını inceleyerek gerçek, çalışır, online yayımlanabilir, tamamen Türkçe bir öğrenme uygulaması geliştir. Yalnızca tasarım veya plan üretme; çalışan uygulamayı, kaynak kodunu ve yayınlama talimatını teslim et. Kullanılan platform izin veriyorsa online yayımla ve çalışan HTTPS adresini ver. Yayımlama yetkin yoksa bunu açıkça belirt, kesinlikle hayalî adres verme.

## 1. Amaç ve değişmez kural

Uygulamanın adı **Esmâ Rehberim — 99 İsmi Anlayarak Öğren**. Amaç Allah'ın 99 güzel ismini, Türkçe anlamlarıyla birlikte, yardım almadan ve sabit sırayla söyleyebilmektir. Ekli JSON'daki 1–99 sırası bu eğitim programının sabit sırasıdır (1 Allah, 2 Er-Rahmân, 3 Er-Rahîm, 4 El-Melik … 99 Es-Sabûr). İsimleri alfabetik, tematik veya rastgele yeniden sıralama; numaraları değiştirme. Bu sıra yaygın bir tertiptir, dinen zorunlu tek tertip olduğu iddia edilmemeli. Yeni isimlerin öğrenilmesi sıralı ve birikimli olmalıdır. Tüm isimlerin açıklamaları ilk günden okunabilir; ancak öğrenme ilerlemesi sırayı atlayarak artırılamaz. Tekrar ve sınavlarda da sıra korunur; unutulan isimler komşu isimlerle birlikte gösterilir.

## 2. İçerik ve veri

`esma_99.json` ana başlangıç veri kaynağıdır. Her kayıtta id, isim (Türkçe okunuş), arapca, kisaAnlam, ayrintiliAnlam bulunur. 99 kaydın hepsini kullan; örnek veri, boş kart, eksik açıklama bırakma. Kısa anlam bir cümle, ayrıntılı anlam ayrı bir bölüm olarak yer almalıdır. Arapça metni sağdan sola (lang=ar, dir=rtl) göster. Mevcut veri özetleri başlangıç içeriğidir; Diyanet ve TDV İslâm Ansiklopedisi gibi güvenilir kaynaklardan özellikle Arapça yazımı, isim anlamları, benzer isimler arasındaki farklar doğrulanmalı. Kaynakları isim düzeyinde sakla ve ayrıntı bölümünde göster; doğrulanamayan ayet, hadis, yorum veya bağlantı uydurma. Kısa Türkçe anlamların bütün manaları kapsamadığını açıkla. İsteğe bağlı ek alanlar: hafizaIpucu, benzerIsimler (id listesi), ayetler (sure, ayet, doğrulanmış meal, kaynak), kaynaklar. Ayet/tefsir içeriği henüz doğrulanmamışsa göstermeme seçeneği kullan. İnsanlara özgü nitelikleri Allah'a yakıştıran ifadelerden kaçın; farklı yorumları kesin tek açıklama gibi sunma.

## 3. Ekranlar

- Ana sayfa: 0/99 ilerleme, yüzde, bugünün dersi, sıradaki isim, tekrar zamanı gelen isim sayısı, son çalışmaya dön. Menü: Ana sayfa, Öğren, 99 isim, Tekrar, Sınav, İstatistik, Ayarlar.
- 99 isim listesi: sabit sıra, numara, Arapça yazılış, Türkçe okunuş, kısa anlam. Her ismin altında ayrı bir **Ayrıntılı anlamı göster** butonu (accordion). Başlangıçta kapalı; dokunulduğunda uzun açıklama açılmalı ve tekrar dokununca kapanmalı. Başka sayfaya gitmek zorunda kalmamalı. Bir isim açıldığında diğer isimler zorunlu olarak kapanmasın. Arama/filtre bulmayı kolaylaştırabilir ama sıralamayı ve öğrenme kuralını değiştiremez.
- Öğrenme ekranı: bugünkü ardışık isim grubu, her kartta numara, okunuş, Arapça, kısa anlam, açılır ayrıntı, önceki/sonraki. Ezber modunda anlamlar başlangıçta gizli; tıkla ve göster. Kullanıcı cevabı hatırladıktan sonra kendini değerlendirsin: Hatırlamadım / Zor hatırladım / Doğru hatırladım / Çok iyi biliyorum.
- Dinleme: ana sayfada belirgin, tek tıklamayla çalışan **Mustafa Özcan Güneşdoğdu – YouTube’da dinle** butonu. URL tam olarak: https://www.youtube.com/results?search_query=Mustafa+%C3%96zcan+G%C3%BCne%C5%9Fdo%C4%9Fdu . Ayrı sekmede veya cihazın uygun YouTube uygulamasında aç; bu bir arama sonuçları bağlantısıdır, tek bir kayıt değildir. Uygulama ilerlemesi kaybolmasın. Ses dosyaları varsa sadece doğrulanmış, kullanım hakkı olan kayıtları kullan; yoksa sahte ses butonu ekleme. Türkçe transliterasyon doğru Arapça telaffuzun yerine geçmez.
- Tekrar ekranı: tekrar zamanı gelen isimler, numara sırasıyla; önceki ve sonraki ismin bağlamı gösterilebilir. Zor isimlere özel liste, birikimli sıralı tekrar.
- Sınav ekranı: sonraki ismi bul; boş bırakılan ismi yaz; isim–anlam; anlam–isim; verilen ardışık grubu doğru sıraya diz; önceki/sonraki ismi bul; baştan sona sıralı hatırlama. Çoktan seçmeli alıştırmada seçenekler karışabilir, hedef isimlerin ilerleyiş sırası karışmaz. Serbest anlam cevaplarında Türkçe eşanlamlıları kabul etmek için cevap gösterip öz değerlendirme sun; sadece birebir metin eşleşmesiyle yanlış sayma. Sesli ezber varsa manuel kontrol sun; gerçek ve güvenilir değerlendirme olmadan otomatik telaffuz puanı iddia etme.
- İstatistik: öğrenilen ardışık isim sayısı, kalıcı öğrenilen isimler, toplam 99, tamamlanan dersler, tekrar gerektirenler, son çalışma, doğru cevap oranı (yeterli veri varsa). Okundu/öğrenildi/pekişti durumlarını ayır; listede bir kartın açılması öğrenildi sayılmasın.
- Ayarlar: günlük hedef 2/3/5/10 (varsayılan 3), açık/koyu/sistem teması, ilerleme dışa/içe aktarma, onayla sıfırlama, isteğe bağlı hatırlatma (yalnızca platform destekliyorsa).

## 4. Öğrenme algoritması

Sıralı zincirleme + aktif hatırlama + aralıklı tekrar. Varsayılan 3 yeni isim/gün, haftada 6 yeni öğrenme günü ve 1 genel tekrar günü. Yaklaşık 6 hafta: hafta 1: 1–18; hafta 2: 19–36; hafta 3: 37–54; hafta 4: 55–72; hafta 5: 73–90; hafta 6: 91–99 ve genel tekrar. Bu takvim hedef, garanti değil; kullanıcı zorlandığında yeni isim sayısını azalt veya durdur. Her gün yaklaşık 15 dakika: 3 dk geçmiş tekrar, 4 dk yeni isimler, 2 dk sesli tekrar, 3 dk aktif hatırlama, 3 dk mini sınav. İlk gün 1–3; ikinci gün 4–6 öncesi 1–3, ardından 1–6; üçüncü gün 7–9 öncesi 1–6. İsim sayısı arttıkça günlük birikimli tekrar bloklara bölünebilir; sıra ve zincir bağlantıları korunmalı. Her 10 isimde bir kontrol (1–10, 1–20 vb.); 99'da nihai kontrol. Önceki blok tamamlanmadan bir sonraki blok açılmasın. Yeni kartın adı/konumu ve anlamı birlikte öğrenilsin.

Önerilen tekrar zamanları: aynı ders içinde (yaklaşık 10 dk), 1, 3, 7, 14, 30 gün. İlk çalışma tarihi, sonraki tekrar tarihi, başarı sayısı ve tekrar seviyesi her isim için kaydedilsin. Doğru cevapta bir sonraki aralığa geç; zor cevapta ertesi gün tekrar; yanlışta aynı ders sonunda tekrar ve ertesi gün yeniden kontrol. Çok iyi cevapta en fazla bir ek basamak atlanabilir; unutulunca tekrar basamağı düşürülür. İlk sıralı ilerleme için kullanıcı her isimde adı ve anlamı hatırladığını onaylamalı, blok sonunda sıralı test başarılı olmalı. Pekişti durumu için en az üç farklı günde doğru hatırlama ve en az 7 günlük aralıkta bir başarılı tekrar önerilir. Bu eşikler ürün tasarımı varsayımlarıdır ve kullanıcıya açıkça gösterilebilir. Başarısız sınavda yanlışların üzerinde çalış, daha önce öğrenilenleri silme; kalıcılık durumunu güncelle. 99 tamamlandıktan sonra da tekrar devam eder.

## 5. Teknik gereksinimler

Mobil öncelikli responsive web uygulaması / PWA, iPhone Safari ve Android Chrome, tablet ve masaüstü desteği; HTTPS yayını. Tercihen mevcut platformun desteklediği sade teknoloji (statik JS veya React/TypeScript), gereksiz karmaşıklık ekleme. PWA için manifest, uygun ikonlar, service worker, çevrimdışı temel öğrenme ekranları ve 99 isim verisi; YouTube internet gerektirir. İlk sürümde hesap zorunlu olmasın. Tarayıcıda localStorage veya IndexedDB ile ilerleme kalıcı olmalı; veri sürümü ve güvenli JSON yedekleme/geri yükleme. Önceki HTML'deki `esma-rehberim-sirali-v1` anahtarındaki 0–99 sayacı varsa içe aktarılabilsin; bu yalnızca önceki kullanıcı onayıdır, doğrulanmış kalıcılık veya sınav başarısı sayılmasın. Farklı originlerde otomatik erişim olmayacağı için manuel aktarım da sun. Cihazlar arası senkronizasyon ancak kullanıcı isteğiyle, kimlik doğrulamalı ve güvenli bir backend varsa; desteklenmiyorsa açıkça belirt. Reklam, gereksiz analiz/izleme yok. Erişilebilir butonlar (en az 44 px dokunma alanı), klavye desteği, görünür odak, kontrast, ekran okuyucu etiketleri, sayfa kaydırma ve metin boyutu. Sade yeşil/krem tonları, okunaklı Arapça; ağır animasyon ve görseller yok. Kişisel bilgileri gereksiz toplama; API anahtarlarını istemci koduna koyma.

## 6. Teslim ve kabul testleri

Teslim: çalışır uygulama, kaynak kodu, dosya yapısı, çalıştırma/build/yayın komutları, gerekiyorsa ortam değişkeni örneği (gizli anahtarsız), gerçek yayın adresi varsa adres, test sonuçları ve eksikler. Önce mevcut prototipi incele; korunan ve yeni geliştirilen özellikleri ayır. Aşağıdaki testleri gerçekten çalıştırabildiğin ortamda uygula; uygulanamayanları belirt:

1. 99 benzersiz kayıt, id'ler 1–99, sabit sıra, tüm kayıtlar dolu; son isim Es-Sabûr.
2. İlk ve son isim dahil her kartın ayrıntısı açılıp kapanıyor, kısa anlam kalıyor.
3. Başlangıçta yalnız 1. isimden öğrenme ilerlemesi başlıyor; 20. ismi okuyabilmek, onu doğrudan tamamlamaya izin vermiyor.
4. 1–3 dersinde isim ve anlam hatırlama/sıralı sınavı; başarı halinde 4–6 açılıyor, başarısızlıkta açılmıyor.
5. Yanlış cevap tekrar listesine ekleniyor, doğru cevap aralığı uzatıyor; tekrar soruları sabit sırada.
6. Sayfayı yenileme, tarayıcıyı kapatıp açma sonrası kayıt korunuyor; dışa/içe aktarma çalışıyor; sıfırlama onay istiyor.
7. YouTube butonu tam belirtilen URL'yi tek dokunuşla açıyor ve dönüşte ilerleme korunuyor.
8. Mobil ekranda yatay taşma yok; Arapça yönü doğru, tema ve anlam gizleme çalışıyor.
9. İlk yükleme sonrası internet kapalıyken temel öğrenme/veri/ilerleme çalışıyor (PWA destekli ortamda); YouTube çevrimdışı çalışması beklenmiyor.
10. 99 isim tamamlandığında sınav ve tekrar devam ediyor, ilerleme 99'u aşmıyor. Kaynaklar doğrulanmış; eksik ses, ayet veya online yayın işlevi varmış gibi gösterilmiyor.

Önce temel çalışan sürümü tamamla. Kullanıcı açıkça istemedikçe sırayı değiştirme. Gerekiyorsa makul teknik varsayımlarla ilerle ve teslimde bunları açıkla.

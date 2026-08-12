# Kur'an Okumayı Öğren (Elifba)

Türkçe konuşan bir öğrencinin sıfırdan Arap harflerini tanıyıp Kur'an okumayı öğrenmesine yardımcı olan, bağımsız bir web uygulaması.

## Nedir, ne değildir

Bu uygulama **Namaz-Rehberim**'den ayrı geliştiriliyor (build aracı yok, düz HTML/CSS/JS), ama aynı teknik tarz/deseni (localStorage tabanlı ilerleme, `go/render` router, tema desteği) izliyor ki ileride Namaz-Rehberim'le birleştirilmesi kolay olsun.

Bu ilk sürüm **sadece Elifba (28 Arap harfi) seviyesini** içerir:
- Her harfin Arapça glifi, Türkçe okunuşu, baş/orta/son/tek yazılış şekilleri ve bir örnek kelimesi.
- Her harfe/kelimeye dokununca (🔊 butonu) tarayıcının yerleşik sesli okuma özelliğiyle (Web Speech API, `ar-SA`) dinleme imkânı.
- "Öğrendim" işaretleme ve `localStorage`'da kalıcı ilerleme takibi (`ko_state` anahtarı).
- Işık/karanlık tema.

## Nasıl çalıştırılır

`index.html` dosyasını bir tarayıcıda açmak yeterli — build/kurulum adımı yok. (Bazı tarayıcılar dosya:// üzerinden `<script>` yüklemeyi kısıtlayabilir; gerekirse basit bir statik sunucu ile açın, örn. `python3 -m http.server`.)

## Sesli okuma hakkında not

🔊 butonları, ses dosyası indirmeden çalışması için tarayıcının yerleşik metinden-sese (TTS) motorunu kullanır. Bu, profesyonel bir tecvid hocasının telaffuzunun yerini tutmaz — ileride gerçek ses kaydıyla değiştirilmesi/desteklenmesi planlanıyor.

## Yol Haritası

- [ ] Harekeler (üstün, esre, ötre)
- [ ] Sükun, şedde, tenvin
- [ ] Med harfleri
- [ ] Hece ve kelime okuma
- [ ] Gerçek/profesyonel ses kaydı entegrasyonu
- [ ] Tecvid kurallarına göre renk kodlama
- [ ] Quiz/alıştırma motoru
- [ ] Namaz-Rehberim ile birleştirme

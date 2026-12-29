# Mobil doğrulama planı

| Katman | Planlanan örnekler | Kabul kanıtı |
|---|---|---|
| Dart birim | DTO null alanları, sayfa/dizi farkı, 7/8/72/73 UTF-8 bayt, rol tavanı ve atanabilir hedefler | flutter test çıktısı ve ilgili FR |
| Widget | Yükleme → veri/boş/hata; form sınırları, 409'da taslak, VIEWER eylemleri, doğrudan rota koruması ve büyük yazı | Ekran kimliği, beklenen/gözlenen sonuç |
| Android entegrasyon | Kayıt, tekrar açılış, iki oturumda logout, CRM CRUD ve alt kayıtlar, ekip üyeliği, plan/kota, kişisel bildirim ve audit | Uzak test ortamı, backend SHA, cihaz/API seviyesi, hesap rolü, test adı ve sonuç |
| Derleme ve kabul | flutter analyze, flutter test, flutter build apk --debug; emülatör/cihazla flutter test integration_test -d <cihaz> | Gerçek komut, çıkış kodu, geçen/kalan/atlanmış senaryolar ve teslim APK bilgisi |

Birim/widget testlerinde sentetik fixture ve sağlayıcı ikamesi kullanılabilir. Entegrasyon yalnız ayrılmış uzak test ortamında, aynı API ve kontrollü sentetik şirketlerle yürütülür. Üretim Neon'a test verisi eklenmez. Veri kurulumu, beklenen sonuç ve temizlik her senaryoda tanımlanır. Yetkisiz UI eylemi, sunucu reddi, iki şirkette izolasyon ve bağlantı kaybı ayrı gözlemlerdir.

Mobil sonuçlar [FR matrisine](requirements-traceability.md) bağlanır. Mevcut Maven/Jenkins ve JaCoCo kapıları [ortak test stratejisinde](../testing.md) kalır. 99 çalıştırmalık pre-AI kanıtı reports/pre-ai-baseline/ altında, ilk 95 çalıştırmanın arşivi reports/baseline/ altındadır. M01.2 yalnız belge fazıdır; mobil test, APK ve cihaz kanıtı sonraki aşamalarda üretilir.

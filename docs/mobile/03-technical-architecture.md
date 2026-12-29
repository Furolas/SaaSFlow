# Flutter istemci mimarisi

Android uygulaması Dart ile geliştirilir. Ekrandan gelen eylem Riverpod üzerinden ilgili repository'ye iletilir. Repository Dio ile REST çağrısı yapar, yanıtı tipli Dart modeline dönüştürür. Widget yalnız yükleme, veri veya hata durumunu çizer. İşlem yetkisi ve kota kararı sunucuya aittir.

| Araç | Kullanım kararı |
|---|---|
| Flutter + Dart | Tek Android istemcisi. Kimlikleri String, zamanları UTC olarak ayrıştır. Para girişini iki ondalık basamağa göre doğrula. |
| Material 3 | Tema, giriş alanları, NavigationBar, odak ve erişilebilirlik için SDK bileşenleri. |
| Dio | HTTPS taban adresi, Bearer başlığı, zaman aşımı ve iptal tek istemcide. Yazma isteklerini bağlantı hatasında otomatik tekrarlama. |
| Riverpod (flutter_riverpod) | Oturum, sayfalama, filtre ve ekranın asenkron durumunu taşı. Kullanıcı değişiminde şirkete bağlı veriyi bırak. |
| GoRouter (go_router) | Oturum geri yüklenene kadar korumalı rotayı beklet. Derin bağlantı ve menü aynı izin denetimini kullanır. |
| Flutter Secure Storage (flutter_secure_storage) | Android üzerinde token saklama, okuma ve silme; testte saklama arayüzü değiştirilebilir. |
| Flutter Test (flutter_test) | SDK ile model, provider ve widget senaryoları. |
| Integration Test (integration_test) | SDK ile Android cihaz/emülatörde uygulama ve uzak test API'si üzerinden uçtan uca doğrulama. |

Planlanan yerleşim: mobile/lib/app altında tema ve yönlendirme, core altında yapılandırma, HTTP, oturum ve hata eşleme; features altında auth, dashboard, customers, leads, users, roles, teams, subscription, notifications, profile ve audit. Her özellik ihtiyaç duyduğu model, repository, provider ve ekranları taşır. Basit DTO dönüşümleri için kod üretimi veya ek ağ/DI paketi öngörülmez.

Uzak API adresi ortama göre sağlanır. Mobil yapılandırma yalnız herkese açık adresi içerir. Bağlantı hatası ve soğuk başlangıçta tekrar deneme sunulur; kullanıcıdan gelen bir yazma isteğinin sonucu belirsizse kayıt yeniden okunur.

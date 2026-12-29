# M02 · Flutter Android proje kurulumu için görev

M01.2 belgelerini, kök AGENTS.md ve docs/mobile/03-technical-architecture.md dosyasını oku. Bu prompt M02 başlatıldığında uygulanır. Hedef YMG-SaaS/mobile/ altında derlenebilir Android Flutter iskeletidir.

1. Git durumunu ve mobile/ yolunu kontrol et. Kullanıcı dosyalarını koru. flutter --version, dart --version, flutter doctor -v ve flutter devices ile ortamı kaydet. Eksik araç veya Android lisansı varsa gerçek engeli bildir.
2. Depo kökünden flutter create --platforms=android --project-name saasflow_mobile mobile komutuyla yalnız Android hedefini oluştur. Tek Git deposunu koru. Sunucu, web, migration, Jenkins ve dağıtım dosyalarının kapsamını koru.
3. Varsayılan örneği küçük bir Material 3 başlangıç görünümüne uyarla ve örnek widget testini bu görünüme bağla. M02'de özellik ekranları, kimlik işlemleri ve test verisi oluşturma. SDK dışı paketleri kullanan ilk aşamada ekle.
4. mobile/ içinde flutter analyze, flutter test ve flutter build apk --debug çalıştır. Android cihaz/emülatör varsa flutter run -d <cihaz> ile açılışı gözlemle. Engellenen doğrulamayı ve nedenini açıkça yaz.
5. Mobil ve kök uygulama günlüklerine tarih, SDK, dosyalar, komutlar, sonuç ve engelleri ekle. git status --short ile kapsamı doğrula. Commit veya push yapma.

Kabul için Android iskeleti, çalıştırılmış analiz ve widget testi, debug APK ve cihaz doğrulamasının durumu raporlanmalıdır. Uzak API entegrasyonu M03–M04 kapsamındadır.

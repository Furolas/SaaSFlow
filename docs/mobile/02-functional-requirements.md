# Mobil ekran gereksinimleri

S01–S19 navigasyon hedefleridir. Formların oluşturma ve düzenleme kipleri aynı ekranı kullanır. Her uç aşağıda /api/v1 tabanına göredir. Örneğin customers.read/delete, customers.read ve customers.delete izinlerini belirtir. [Rol tavanları](06-authentication-authorization.md) her satıra uygulanır. [DTO sözlüğü](07-api-integration.md) alanları tamamlar. Senaryolar planlanmıştır.

## S01 · Login

Aktif hesapla oturum aç.

- **Tablolar:** users, companies, roles, role_permissions, permissions.
- **API ve DTO:** POST /auth/login · Login → Session
- **Yetki:** Herkese açık.
- **Kural ve validasyon:** E-posta boş olamaz. Parola ve aktiflik sunucuda doğrulanır.
- **Yükleme, hata ve boş durum:** Boş formda alan ipuçları; gönderimde düğme kilitli; 401 genel giriş hatası.
- **Test senaryosu:** Yanlış parola ve geçerli hesapla dene.
- **Kabul kriteri:** Yalnız geçerli yanıtta token saklanır ve izinli başlangıç rotası açılır.

## S02 · Register

Şirket ve ilk yönetici hesabını oluştur.

- **Tablolar:** companies, users, roles, permissions, role_permissions, plans, subscriptions, audit_logs.
- **API ve DTO:** POST /auth/register · Register → Session
- **Yetki:** Herkese açık.
- **Kural ve validasyon:** Şirket 3–100, ad 3–150, geçerli e-posta ≤254, parola 8–72 UTF-8 bayt. Tekrarı yerelde karşılaştır.
- **Yükleme, hata ve boş durum:** Boş formda gerekli alanlar; gönderimde bekleme; 409 e-posta çakışması.
- **Test senaryosu:** Çok baytlı parola sınırı, farklı tekrar ve yinelenen e-posta.
- **Kabul kriteri:** 201 sonrası OWNER profiliyle giriş tamamlanır; istek rol, şirket kimliği veya plan içermez.

## S03 · Dashboard

Şirketin sayımlarını, durum dağılımını ve kota kullanımını gör.

- **Tablolar:** customers, users, leads, teams, subscriptions, plans.
- **API ve DTO:** GET /dashboard · → Dashboard
- **Yetki:** dashboard.read.
- **Kural ve validasyon:** Aktif kullanıcı sayılır. Kota özeti yönetim ekranına erişim izni vermez.
- **Yükleme, hata ve boş durum:** İlk yüklemede iskelet; hatada tekrar dene; gerçek sıfırlar 0 gösterilir.
- **Test senaryosu:** Boş CRM ve farklı iki şirketin sayaçlarını karşılaştır.
- **Kabul kriteri:** Dört kota ve altı durum sunucu değerleriyle eşleşir.

## S04 · Customer List

Müşterileri ad/e-posta ile ara, sayfala ve detay aç.

- **Tablolar:** customers.
- **API ve DTO:** GET /customers · search,page,size → ListPage&lt;CustomerView&gt;
- **Yetki:** customers.read.
- **Kural ve validasyon:** Arama değişince sayfa sıfırlanır. Sonuçlar şirkete aittir.
- **Yükleme, hata ve boş durum:** İlk ve sonraki sayfada ilerleme; hatada arama korunur; eşleşme yok mesajı.
- **Test senaryosu:** Ad ve e-posta araması, boş sonuç ve ikinci sayfa.
- **Kabul kriteri:** Son aramaya ait kayıtlar görünür; VIEWER oluşturma eylemi görmez.

## S05 · Customer Detail

Kartı aç, notları oku/ekle/sil, müşteriyi sil.

- **Tablolar:** customers, customer_notes, users, leads.
- **API ve DTO:** GET /customers/{id} → CustomerView; GET /customers/{id}/notes → ListPage&lt;NoteView&gt;; POST aynı yol · TextInput → NoteView; DELETE /customers/{id}/notes/{noteId} veya /customers/{id} → 204
- **Yetki:** customers.read/delete; notes.read/create/delete.
- **Kural ve validasyon:** Not boş olamaz, ≤1000. Silmek için yazar veya OWNER/ADMIN ve ilgili izin gerekir. Bağlı lead silmeye engeldir.
- **Yükleme, hata ve boş durum:** Kart ve notlar bağımsız yüklenir; boş not listesi; 404 geri dönüş, 409 bağlı lead açıklaması.
- **Test senaryosu:** EMPLOYEE başka yazarın notunu silemez; bağlı müşteriyi silmeyi dene.
- **Kabul kriteri:** Engellenen silme kartı kaldırmaz; başarılı not işlemi listeye yansır.

## S06 · Customer Form

Aynı formda müşteri oluştur veya düzenle.

- **Tablolar:** customers, subscriptions, plans.
- **API ve DTO:** GET /customers/{id} → CustomerView; POST /customers veya PUT /customers/{id} · CustomerInput → CustomerView
- **Yetki:** customers.create/update; ön doldurmada customers.read.
- **Kural ve validasyon:** Ad kırpılmış 3–150; e-posta isteğe bağlı ≤254 ve geçerli; telefon null veya 10–20. E-posta şirket içinde tekil.
- **Yükleme, hata ve boş durum:** Yeni mod boş; düzenlemede ön yükleme; 400 alan, 409 kota/çakışma; taslak korunur.
- **Test senaryosu:** Boş telefon, iki karakterli ad, yinelenen e-posta ve dolu kota.
- **Kabul kriteri:** Geçerli kayıtta dönen kimlik açılır; geçersiz alan kaydedilmez.

## S07 · Lead List

Fırsatları duruma göre filtrele, sayfala, detay seç.

- **Tablolar:** leads, customers.
- **API ve DTO:** GET /leads · status,page,size → ListPage&lt;LeadView&gt;
- **Yetki:** leads.read.
- **Kural ve validasyon:** Durum opsiyonel; altı enum değeri desteklenir.
- **Yükleme, hata ve boş durum:** Filtre yüklenirken seçim korunur; hata ve tekrar; boş filtre sonucu.
- **Test senaryosu:** NEW ve WON arasında geçiş, son sayfa.
- **Kabul kriteri:** Yalnız seçilen durumun sonuçları listelenir.

## S08 · Lead Detail

Fırsatı incele; durum değiştir, aktivite ekle veya fırsatı sil.

- **Tablolar:** leads, customers, lead_activities, users, notifications.
- **API ve DTO:** GET /leads/{id} → LeadView; PATCH /leads/{id}/status · StatusInput → LeadView; DELETE /leads/{id} → 204; GET /leads/{id}/activities → ListPage&lt;ActivityView&gt;; POST aynı yol · TextInput → ActivityView
- **Yetki:** leads.read/update/delete; activities.read/create.
- **Kural ve validasyon:** Aktivite metni boş olamaz, ≤1000. Gerçek durum değişimi geçmiş üretir; aktiviteler eklemelidir.
- **Yükleme, hata ve boş durum:** Kart/geçmiş ayrı bekler; geçmiş boş olabilir; hata ilgili bölümde gösterilir.
- **Test senaryosu:** Aynı durumu yeniden gönder, ardından farklı duruma geç.
- **Kabul kriteri:** Yeni durum ve geçmiş yeniden yüklenir; aynı durum ikinci STATUS_CHANGE oluşturmaz.

## S09 · Lead Form

Müşteri ve sorumlu seçerek fırsat oluştur/düzenle.

- **Tablolar:** leads, customers, users, subscriptions, plans.
- **API ve DTO:** GET /leads/{id} → LeadView; GET /customers → ListPage&lt;CustomerView&gt;; GET /users → Users; POST /leads veya PUT /leads/{id} · LeadInput → LeadView
- **Yetki:** leads.create/update; leads.read düzenleme; customers.read seçim; users.read başka sorumlu için.
- **Kural ve validasyon:** Başlık 3–150, müşteri UUID zorunlu, aktif sorumlu opsiyonel, değer ≥0 ve en çok 12+2 basamak, geçerli durum. users.read yoksa kendi/boş atama.
- **Yükleme, hata ve boş durum:** Seçenekler yüklenir; müşteri yoksa kaydetme kapalı; hata taslağı korur.
- **Test senaryosu:** EMPLOYEE ile kendine atama, başka sorumlu içeren kaydı açma, negatif değer.
- **Kabul kriteri:** Başka sorumlu sessizce temizlenmez; izinle gönderilemeyen tam güncelleme açıklanır.

## S10 · User List

Hesapları ve aktifliği gör, hedefi seç, pasifleştir.

- **Tablolar:** users, roles.
- **API ve DTO:** GET /users → Users; DELETE /users/{id} → 204
- **Yetki:** users.read/delete.
- **Kural ve validasyon:** OWNER diğer üç rolü, ADMIN yalnız EMPLOYEE/VIEWER yönetir. Silme pasifleştirir.
- **Yükleme, hata ve boş durum:** Sayfada bekleme; boş sonuç; 403 sonrası liste/yetki yenileme.
- **Test senaryosu:** ADMIN ile OWNER ve EMPLOYEE satırlarını karşılaştır.
- **Kabul kriteri:** Pasifleşen kullanıcı kaydı listede kalır, aktifliği güncellenir.

## S11 · User Form

Hiyerarşiye göre kullanıcı oluştur veya güncelle.

- **Tablolar:** users, roles, subscriptions, plans.
- **API ve DTO:** GET /users/{id} → UserView; POST /users · CreateUser → UserView; PUT /users/{id} · UpdateUser → UserView
- **Yetki:** users.create/update; düzenleme verisi için users.read.
- **Kural ve validasyon:** Ad 3–150; oluştururken geçerli e-posta ≤254, parola 8–72 bayt, atanabilir roleCode. Güncellemede ad, rol, active zorunlu. Yeniden etkinleştirme kota tüketir.
- **Yükleme, hata ve boş durum:** Yeni form boş; mevcut kayıt yüklenir; 409 kota/e-posta çakışması.
- **Test senaryosu:** ADMIN ile VIEWER oluştur; OWNER atamayı ve kotada etkinleştirmeyi kontrol et.
- **Kabul kriteri:** Düzenleme isteğinde e-posta/parola bulunmaz; hedef rol ve aktiflik sunucu yanıtıyla eşleşir.

## S12 · Role Management

Mevcut rolleri ve izinlerini incele; izin kümesini kaydet.

- **Tablolar:** roles, permissions, role_permissions.
- **API ve DTO:** GET /roles → RoleView[]; GET /permissions → PermissionView[]; PUT /roles/{id}/permissions · Grants → RoleView
- **Yetki:** roles.read, permissions.read; roles.update ve OWNER.
- **Kural ve validasyon:** Tam küme gönderilir. OWNER değişmez; dört kişisel izin sabittir. Rol tavanı aşılmaz.
- **Yükleme, hata ve boş durum:** Matris yüklenir; katalog alınamadığında kayıt kapalı; 403 seçimleri yeniler.
- **Test senaryosu:** ADMIN salt okuma, OWNER ile izin kaldırma ve zorunlu izin denemesi.
- **Kabul kriteri:** Başarılı kayıt yeniden okumada aynıdır; izin verilmeyen hücre düzenlenemez.

## S13 · Team List

Takımları sayfala, takım seç.

- **Tablolar:** teams.
- **API ve DTO:** GET /teams → ListPage&lt;TeamView&gt;
- **Yetki:** teams.read.
- **Kural ve validasyon:** Varsayılan OWNER/ADMIN; özet sayacı erişim sağlamaz.
- **Yükleme, hata ve boş durum:** Sayfa yüklenir; boş şirket için takım yok; hatada tekrar.
- **Test senaryosu:** VIEWER doğrudan rota ve OWNER boş liste.
- **Kabul kriteri:** VIEWER için rota kapalı; OWNER gerçek sayfalı sonucu görür.

## S14 · Team Detail

Üyeleri gör, ekle/çıkar veya takımı sil.

- **Tablolar:** teams, team_members, users.
- **API ve DTO:** GET /teams/{id} → TeamView; GET /teams/{id}/members → UserView[]; GET /users → Users; POST /teams/{id}/members · MemberInput → UserView; DELETE /teams/{id}/members/{userId} veya /teams/{id} → 204
- **Yetki:** teams.read; teams.members.manage; adaylar için users.read; teams.delete.
- **Kural ve validasyon:** Aktif ve aynı şirkette üye; tekrar 409. Takım silinince üyelikler kalkar.
- **Yükleme, hata ve boş durum:** Üyeler ayrı yüklenir; boş üyelik açıklaması; çakışmada üyeleri yenile.
- **Test senaryosu:** Aynı üyeyi iki kez ekle, çıkar, takım sil.
- **Kabul kriteri:** Üye silindiğinde kullanıcı hesabı korunur; tekrarlı üyelik oluşmaz.

## S15 · Team Form

Takım adıyla oluştur/düzenle.

- **Tablolar:** teams, subscriptions, plans.
- **API ve DTO:** GET /teams/{id} → TeamView; POST /teams veya PUT /teams/{id} · TeamInput → TeamView
- **Yetki:** teams.create/update; ön doldurmada teams.read.
- **Kural ve validasyon:** Kırpılmış ad 3–100; şirket içinde harf büyüklüğünden bağımsız tekil. Yeni takım kotaya tabi.
- **Yükleme, hata ve boş durum:** Boş ad ipucu; ön yükleme/kayıt beklemesi; çakışmada adı koru.
- **Test senaryosu:** Aynı adın farklı büyük/küçük harfli sürümü, 100 ve 101 karakter.
- **Kabul kriteri:** Geçerli kayıt detayda açılır; çakışma ikinci takım oluşturmaz.

## S16 · Subscription

Plan ve kullanım limitlerini gör; plan değiştir.

- **Tablolar:** plans, subscriptions, users, customers, leads, teams.
- **API ve DTO:** GET /plans → PlanView[]; GET /subscription → SubscriptionView; PUT /subscription · PlanChoice → SubscriptionView
- **Yetki:** plans.read, subscription.read; subscription.update ve OWNER.
- **Kural ve validasyon:** FREE/PRO; hedef kullanım limite eşit olabilir. Herhangi bir aşımda düşürme reddedilir.
- **Yükleme, hata ve boş durum:** Kota ve seçenekler yüklenir; eksik katalogda seçim kapalı; 409 aşım açıklaması.
- **Test senaryosu:** ADMIN salt okuma; OWNER limitte ve limit üstünde düşürme.
- **Kabul kriteri:** Başarılı değişimde yeni plan ve dört kota görünür; reddedilince eski plan kalır.

## S17 · Notifications

Kendi bildirimlerini sayfala, birini/tümünü okundu işaretle.

- **Tablolar:** notifications, users.
- **API ve DTO:** GET /notifications → ListPage&lt;NotificationView&gt;; PATCH /notifications/{id}/read → NotificationView; PATCH /notifications/read-all → 204
- **Yetki:** notifications.read/update.
- **Kural ve validasyon:** Alıcıya özel; readAt null ise okunmamış. PATCH gövdesiz.
- **Yükleme, hata ve boş durum:** Yükleme, boş gelen kutusu, hata/tekrar; işlemde çift dokunmayı engelle.
- **Test senaryosu:** İki alıcıyla izolasyon, tekil ve toplu okundu.
- **Kabul kriteri:** Yalnız kendi bildirimleri değişir; toplu işlemden sonra liste yenilenir.

## S18 · Profile

Kendi kimliğini gör, adını değiştir ve oturumu kapat.

- **Tablolar:** users, companies, roles, role_permissions, permissions.
- **API ve DTO:** GET /auth/me → Profile; PATCH /auth/me · Rename → Profile; POST /auth/logout → 204
- **Yetki:** profile.read/update; logout için geçerli oturum.
- **Kural ve validasyon:** Yalnız ad 3–150; logout hesap genelinde sürümü artırır.
- **Yükleme, hata ve boş durum:** Profil beklenirken kişisel veri gösterilmez; token yoksa Login; ağ hatasında tekrar.
- **Test senaryosu:** Ad değiştir; iki cihaz oturumunda logout sonrası korumalı istek.
- **Kabul kriteri:** Dönen ad görünür; 204 sonrası yerel token silinir ve eski oturumlar 401 alır.

## S19 · Audit Logs

Şirketin denetim geçmişini sayfalı incele.

- **Tablolar:** audit_logs, users.
- **API ve DTO:** GET /audit-logs → ListPage&lt;AuditView&gt;
- **Yetki:** audit.read ve OWNER/ADMIN.
- **Kural ve validasyon:** Salt okunur; actorId ve entityId kimlik olarak sunulur. Sunucu tarafı arama yok.
- **Yükleme, hata ve boş durum:** Sayfa yüklenir; boş geçmiş açıklaması; 403 erişim mesajı.
- **Test senaryosu:** İki şirketin işlemlerini karşılaştır; EMPLOYEE rotasını dene.
- **Kabul kriteri:** Yetkili kişi yalnız kendi şirketinin kayıtlarını görür; değiştirme eylemi sunulmaz.

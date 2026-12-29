# Oturum ve yetkilendirme

Login veya Register yanıtında Session.accessToken, expiresIn=1800 saniye ve user profili gelir. Register sonrası mobil, dönen oturumu kullanır. Token HS256 imzalıdır; issuer saasflow, subject kullanıcı UUID'si ve version oturum sürümüdür. Sunucu aktif kullanıcı, imza, issuer, süre ve sürüm doğrulamasını yapar. Şirket ve etkin izinler veritabanından alınır. [Kimlik servisi](../../server/src/main/java/com/saasflow/service/IdentityService.java) · [Oturum](../../server/src/main/java/com/saasflow/security/SessionAuthentication.java)

1. Token'ı güvenli platform deposuna yaz; parola, istek gövdesi ve Bearer başlığını loglama. Token yalnız yapılandırılmış API'ye gönderilir.
2. Açılışta token yoksa Login. Varsa korumalı içeriği bekletip GET /auth/me çağır. Başarıda güncel profil ile rotayı aç. Ağ hatasında oturum doğrulanamadığını bildir, tekrar deneme sun.
3. Aktif oturumun korumalı isteği 401 alırsa token ve bellek verilerini temizle, Login'e dön. Login'deki 401 kimlik bilgisi hatasıdır. 403'te oturumu koru, işlemi durdur, profili yenile ve yetkili hedefe dönüş sun. İzin değişikliğinde yenilemeyi sonsuz döngüye sokma.
4. Logout için POST /auth/logout gönder. 204 sonrasında yerel oturumu temizle; sunucunun token_version artışı hesabın tüm cihazlarını etkiler. Ağ koparsa yerel veriyi temizle ve sunucu iptalinin doğrulanamadığını bildir. Refresh token, parola sıfırlama ve yalnız tek cihazı kapsayan sunucu logout'u kapsam dışıdır.

## Rol tavanları

| Rol | Sunucunun izin verdiği en geniş küme |
|---|---|
| VIEWER | company.read, dashboard.read, customers.read, leads.read, notes.read, activities.read ve aşağıdaki dört kişisel izin |
| EMPLOYEE | VIEWER kümesi + customers.create, customers.update, leads.create, leads.update, notes.create, notes.delete, activities.create |
| ADMIN | Katalogdaki roles.update ve subscription.update dışındaki izinler |
| OWNER | Katalogdaki tüm izinler |

Kişisel izinler profile.read, profile.update, notifications.read, notifications.update. Bu dördü diğer rollerin düzenlenebilir izin kümesinden çıkarılamaz. OWNER rolü değiştirilemez. OWNER, diğer rollerin izinlerini ancak kendi tavanları içinde günceller. Başlangıçta tavan atanır; sonrasında mobil menü ve her düğme güncel Profile.permissions kullanır. EMPLOYEE ve VIEWER için teams.read, plans.read, subscription.read verilmez.

OWNER yalnız ADMIN/EMPLOYEE/VIEWER hedeflerini; ADMIN yalnız EMPLOYEE/VIEWER hedeflerini yönetebilir. Not silmek izin yanında yazarlık veya yönetici rolü ister. Başkasına lead atamak users.read, denetim kayıtları audit.read ve yönetici rolü, plan değiştirmek subscription.update ve OWNER gerektirir. Takım üyelerini görmek teams.read, değiştirmek teams.members.manage gerektirir. [RolePolicy](../../server/src/main/java/com/saasflow/security/RolePolicy.java) · [Servis kontrolleri](../../server/src/main/java/com/saasflow/service)

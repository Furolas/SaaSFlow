# Android ekran davranışı

Alt gezinmede izinli Dashboard, Customers, Leads ve Profile hedefleri bulunur. Yönetim menüsü kullanıcı, rol, takım, abonelik ve denetim rotalarını güncel profile göre gösterir. Bildirimler kişisel gelen kutusundan açılır. Doğrudan bağlantıyla açılan detayda da aynı denetim çalışır. Dashboard izni kaldırılmış kullanıcı uygun ilk hedefe, gerekirse Profile'a yönlendirilir.

- Liste ilk yüklenirken ilerleme göster. Sonraki sayfa yüklenirken mevcut satırları tut. Aramaya bağlı boş sonuçla hiç kayıt bulunmamasını farklı anlat.
- Yeni ve düzenleme kipleri aynı formu kullanır. Geçersiz alanı etiketle, ilk hataya odaklan, sunucu alan hatasını ilgili girdinin yanında göster. Başarılı kayıt tamamlanana kadar ikinci gönderimi engelle.
- Silme, kullanıcı pasifleştirme, rol izinleri ve plan değişikliğinde hedefi ve sonucu onayda göster. Başarısız işlemde taslak ve ekrandaki son doğrulanmış veri korunur.
- Material 3 alan etiketleri ve erişilebilir eylem adları kullan. Durumu renk yanında metinle göster. TalkBack okuma sırası, yazı büyütme, Android geri düğmesi ve klavye açıkken kaydırma ile kaydetmeye erişim kabul testine dahildir.
- Notlar müşteri detayında, aktiviteler lead detayında, üyeler takım detayında açılır. DTO yalnız yazar/sorumlu kimliği sağlıyorsa gerçek kimlik gösterilir. Yetkisiz kullanıcı dizini çağrısı yapılmaz.

Her ekranın boş, hata ve yükleme koşulları [ekran kataloğunda](02-functional-requirements.md) tanımlanır.

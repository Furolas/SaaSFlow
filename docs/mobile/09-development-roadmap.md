# Android geliştirme sırası

| Aşama | Bağımlılık | Kapsam ve çıkış ölçütü |
|---|---|---|
| M01.2 · PDD | M01 analiz | 19 ekran, 16 FR, kaynak sözleşme ve kurulum promptu kayıtlı. |
| M02 · Kurulum | M01.2 | [Kurulum promptu](prompts/02-project-setup.md). Android iskeleti, analiz, test ve debug APK sonucu kayıtlı. |
| M03 · İstemci temeli | M02 | HTTPS yapılandırma, hata modelleri, güvenli saklama, sağlayıcılar ve rota koruması birim testli. |
| M04 · Kimlik | M03 | S01, S02, S18; oturum geri yükleme ve tüm cihazlarda logout kabulü. |
| M05 · Dashboard ve müşteri | M04 | S03–S06; sayım, arama, notlar, silme çakışması ve kota senaryoları. |
| M06 · Lead | M05 | S07–S09; müşteri seçimi, izinli atama, durum ve geçmiş doğrulanır. |
| M07 · Yönetim | M04, M06 | S10–S16; kullanıcı/rol, takım/üye ve plan/kota akışları rol hiyerarşisiyle doğrulanır. |
| M08 · Bildirim ve denetim | M06, M07 | S17, S19; gerçek işlemin alıcı ve şirket bazında görünürlüğü doğrulanır. |
| M09 · Android kabulü | M05–M08 | 19 rota, dört rol, iki şirket, uzak test API'si, cihaz testleri ve APK kanıtı FR matrisine bağlanır. |

prompts/ altında her aşama başlamadan kapsam, izinli yollar, bağımlılık, komut ve çıkış ölçütleri kaydedilir. modules/ altında ilgili aşamada auth, crm, administration ve observability modül notları planlanır. Bu notlar ekran ve FR kimliklerine referans verir. Uygulama sonuçları implementation-log.md içinde gerçek komut ve engellerle tutulur.

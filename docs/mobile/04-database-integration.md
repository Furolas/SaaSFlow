# Veri ilişkileri ve API sınırı

Android yalnız Spring Boot'a bağlanır. Neon bağlantısı, migration, transaction ve tenant kapsamı sunucuda kalır. [V1](../../server/src/main/resources/db/migration/V1__schema.sql) aşağıdaki 15 uygulama tablosunu kurar. [V2](../../server/src/main/resources/db/migration/V2__catalog_and_plans.sql) izin ve plan kataloğunu doldurur. Flyway geçmiş tablosu bu sayıya dahil edilmez.

| Tablolar | İlişki ve kullanıcıya yansıması |
|---|---|
| companies, users | Kullanıcı tek şirkete bağlı; e-posta global tekil, active ve token_version oturumu etkiler. |
| roles, permissions, role_permissions | Şirkete özgü rol ile global izin kataloğu çoktan çoğa bağlı. |
| customers, customer_notes | Müşteri e-postası şirket içinde tekil. Not yazarı kullanıcıdır; müşteri silinince notları kalkar. |
| leads, lead_activities | Lead aynı şirketten müşteriye ve isteğe bağlı aktif kullanıcıya bağlanır. Bağlı müşteri silinemez; lead silindiğinde geçmişi kalkar. |
| teams, team_members | Şirket içinde normalize takım adı tekil. Takım-kullanıcı çifti tekildir. Takımın silinmesi kullanıcı hesaplarını korur. |
| plans, subscriptions | Şirket başına tek abonelik. FREE kullanıcı/müşteri/lead/takım limitleri 3/20/10/2, PRO 10/100/50/10. |
| notifications, audit_logs | Bildirim alıcıya, denetim şirkete göre okunur. |

Yazma DTO'ları şirket kimliği taşımaz. Sunucu aktif principal ile şirketi belirler; yabancı veya silinmiş kayda erişimde yetkili okuma 404 dönebilir. Kota kontrolü ve yazma aynı şirket kilidi altında yürütülür. Android'deki sayaç yalnız bilgilendiricidir. Çakışma sonrasında kayıt/kota yeniden okunur. [Ortak veri modeli](../database.md)

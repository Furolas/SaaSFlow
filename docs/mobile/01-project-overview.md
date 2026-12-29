# Android CRM · Proje tanımı

Saha çalışanı Android telefonundan müşterisini ve fırsat geçmişini açabilir; yönetici aynı şirketin kullanıcılarını, takımlarını ve kotasını izinleri ölçüsünde yönetebilir. Web ve mobil aynı kayıtları uzak HTTPS API üzerinden kullanır.

| Konum | Sorumluluk |
|---|---|
| server/ | Java 25, Spring Boot 3.5.16, JWT, iş kuralları, Flyway ve Neon PostgreSQL erişimi |
| client/ | Mevcut Vue 3 web uygulaması |
| mobile/ | Sonraki aşamada kurulacak Flutter Android istemcisi |
| docs/mobile/ | Mobil gereksinimler, faz promptları ve gerçekleşen sonuçlar |

M01.2 kararı eski ayrı depo kararını günceller. Tek Git geçmişi içinde sözleşme referansı backend revizyonu `013c4bec79dcda909464e11ce6593c2bfd09567a` ve [ortak API](../api.md) ile izlenir. Kapsam 15 uygulama tablosu ve 19 ekrandır. Firebase, ikinci backend ve doğrudan mobil veritabanı bağlantısı kapsam dışıdır.

[Ekranlar](02-functional-requirements.md) · [Flutter mimarisi](03-technical-architecture.md) · [Veri](04-database-integration.md) · [Arayüz](05-ui-ux-guidelines.md) · [Oturum](06-authentication-authorization.md) · [API](07-api-integration.md) · [Test](08-testing-strategy.md) · [Yol haritası](09-development-roadmap.md) · [FR matrisi](requirements-traceability.md) · [Faz kaydı](implementation-log.md)

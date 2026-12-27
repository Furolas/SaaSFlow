# Jenkins üzerinde Windows CI doğrulaması

## Kurulum ve ilk çalıştırma

1. Windows 11 üzerinde Jenkins 2.580.3 LTS WAR dosyasını başlatın. Örnek PowerShell komutu: `& "$env:JAVA_HOME/bin/java.exe" -jar C:/Jenkins/jenkins.war --httpPort=8090`. Açık örneğe `http://localhost:8090` adresinden giriş yapın.
2. **Manage Jenkins → Plugins** altında **Pipeline**, **Pipeline: Declarative**, **Git** ve **JUnit** eklentileri ile bağımlılıklarını kurun. Pipeline'ın temel adımları artifact arşivini, Windows işlem adımları ise PowerShell ve bat çalıştırmayı sağlar. JaCoCo raporlarını Maven üretir.
3. **Manage Jenkins → Nodes** altında işi çalıştıracak Windows düğümüne `windows` etiketi verin. Ajan hesabının ortamında `JAVA_HOME` JDK 25 kurulumuna işaret etmeli. Git, Node.js (20.19+ üzerinde 20.x veya 22.12+), npm ve Chrome kurulu olmalı. Ajanın çalışma alanına, geçici dizinine, Maven/npm ve Selenium önbelleklerine yazma izni olmalı. Bağımlılıkları ve Chrome ile uyumlu sürücüyü ilk koşuda indirebilmesi için ağ erişimi veya önceden hazırlanmış önbellek gerekir. Ortamı değiştirdikten sonra etkilenen ajanı yeniden başlatın.
4. **New Item → Pipeline → Pipeline script from SCM → Git** seçin. Jenkinsfile ve proje dosyalarını içeren erişilebilir depo URL'sini, dalı ve script yolu olarak `Jenkinsfile` girin. Özel depo için Jenkins Credentials üzerinden kimlik seçin. Workspace olarak geliştiricinin proje dizinini kullanmayın; Checkout Jenkins'e ait iş dizinini temizler. Job'un seçilen revizyonu okuyabilmesi gerekir.
5. **Build Now** ile başlatın. **Console Output** aşama komutlarını, **Test Result** JUnit sonuçlarını, **Build Artifacts** ise XML/metin test raporlarını ve JaCoCo site ağacını içerir. HTML raporunu çevrimdışı açarken dizini tamamıyla indirin. İş başına eşzamanlı koşu kapalıdır. Süre sınırı 40 dakika, geçmiş sınırı 20 koşu, artifact sınırı 10 koşudur.

## Aşamalar

| Aşama | Yürütme ve çıktı |
|---|---|
| Checkout | Temiz Jenkins workspace içinde seçilmiş SCM revizyonu. |
| Environment Check | Ajanın JDK 25 release bilgisi, javac, Wrapper/Maven, Node sürüm uyumu ve npm. |
| Build | client dizininde npm ci ve npm run build. Server dizininde clean package -DskipTests ile uygulama paketlenir ve test sınıfları derlenir. |
| Unit Test | Surefire doğrudan çalışır. Bu grupta mevcut Spring bağlam testi de vardır. Başlangıçta 74 test. |
| Integration Test | Varsayılan Failsafe seçimiyle IT sınıfları çalışır. Aynı çağrıda failsafe:verify başarısız sonucu aşama hatasına çevirir. Başlangıçta 15 test. Başarılı rapor dizini integration-reports olarak saklanır. |
| E2E Test | e2e profili, it.test=*E2E filtresi ve e2e.headless=true ile yalnızca tarayıcı testleri ve Failsafe doğrulaması çalışır. Başlangıçta 6 test. |
| JaCoCo Coverage | Her test aşaması POM'daki prepare-agent yürütmesini çağırır. Üç ayrı JVM aynı target/jacoco.exec dosyasına ekler. Tek clean, Build aşamasındadır. report hedefi tüm backend sınıfları için HTML, XML, CSV üretir. |
| Test Report | Üç grubun JUnit XML raporlarını yayınlar. 95'ten az yürütme, atlanan veya başarısız test koşuyu başarısız yapar. |

Bir Maven aşaması hata verdiğinde sonraki normal aşamalar atlanır. Post adımları o ana kadar yazılmış raporları arşivler ve mevcut JUnit sonuçlarını yayınlar. Browser test sınıfı gerçek Spring sunucusunu rastgele yerel portta, H2 veritabanını bellekte, Vite önizlemesini 4175 üzerinde başlatır. Ajan üzerinde 4175 boş olmalıdır. JUnit her testten sonra tarayıcıyı kapatır, sınıf sonunda kendi Vite sürecini durdurur. Spring ve H2 test JVM'siyle kapanır.

## Deney kaydı

Değişmez başlangıç ölçümünde 95 test başarılıdır. Instruction %97,08, line %96,54, branch %76,67, method %94,97 ve class %100. Güncel CI raporları her Jenkins koşusunun kendi artifact alanında saklanır. Sonraki AI deneyi için ana hedef en az %90 branch kapsamıdır. Ölçülen AI döngüleri için test stratejisindeki aynı temiz derleme komutu ve sabit deney koşulları geçerlidir.

[Başlangıç raporları](../reports/baseline/README.md) · [Test stratejisi](testing.md) · [Jenkins Pipeline doğrulaması](https://www.jenkins.io/doc/book/pipeline/development/) · [JUnit adımı](https://www.jenkins.io/doc/pipeline/steps/junit/)

## İlk başarılı Jenkins koşusu ve otomatik tetikleme

Proje sahibi ilk Jenkins koşusunun başarıyla tamamlandığını ve 95 testin tamamının geçtiğini doğruladı.

Job güncellenmiş Jenkinsfile içeren revizyonu ilk kez çalıştırdığında declarative `pollSCM('H/2 * * * *')` ayarı uygulanır. Revizyon job'ın izlediği dala ulaştığında **Build Now** ile bir kez çalıştırın. Ardından Jenkins yaklaşık iki dakikada bir yapılandırılmış GitHub dalını sorgular. Yeni commit saptandığında bir build kuyruğa alınır. Sorgulama sonuçları job sayfasındaki **Git Polling Log** üzerinden izlenebilir.

## Pipeline flow

```mermaid
flowchart TD
  SCM["Git polling H/2 * * * *"] --> Checkout --> Environment --> Build
  Build --> Unit --> Integration --> E2E --> Coverage[Combined JaCoCo report] --> Report[Publish JUnit and artifacts]
  Unit -->|failure| Failure[Publish available test results and stop]
  Integration -->|failure| Failure
  E2E -->|failure| Failure
```

AI-generated tests and deployment remain planned. The current Jenkinsfile ends with reporting.

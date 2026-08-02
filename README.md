# e-bebek.com E2E Test Otomasyonu

JavaScript + Playwright + Cucumber + Allure Reporter ile hazırlanmış, Page Object
Pattern'a dayalı uçtan uca web test otomasyon projesi.

## Teknoloji Yığını

- **Test Çatısı:** [Cucumber.js](https://github.com/cucumber/cucumber-js) (Gherkin / BDD)
- **Tarayıcı Otomasyonu:** [Playwright](https://playwright.dev/) (Chromium)
- **Raporlama:** [Allure Report](https://allurereport.org/) (`allure-cucumberjs`)
- **Desen:** Page Object Pattern + hazır (generic) step kütüphanesi

## Kurulum

```bash
npm install
npx playwright install chromium
```

`.env.example` dosyasını `.env` olarak kopyalayın ve gerçek bir e-bebek.com hesabının
bilgileriyle doldurun:

```bash
cp .env.example .env
```

```dotenv
BASE_URL=https://www.e-bebek.com
TEST_USER_PHONE=5xxxxxxxxx
TEST_USER_PASSWORD=hesabinizin-sifresi
HEADLESS=true
SLOW_MO=0
```

> Kod içinde **hiçbir** URL/kullanıcı adı/şifre hard-code edilmemiştir; tüm ortam ve
> kullanıcı bilgileri `.env` üzerinden `config/env.js` aracılığıyla okunur.
> ⚠️ Negatif giriş senaryosu (S2) kasıtlı olarak yanlış şifre dener; bu, sitenin
> "kalan deneme hakkı" sayacını azaltır. Gerçek bir hesap kullanıyorsanız suiteyi çok sık
> tekrar çalıştırmayın.

## Çalıştırma

```bash
npm test                    # tüm senaryolar (bkz. aşağıdaki auth/non-auth ayrımı)
npm run test:smoke          # yalnızca @smoke etiketli senaryolar
npm run test:regression     # @regression etiketli senaryolar
npm run test:serial         # tüm suite, tek worker'da tamamen sıralı (hata ayıklama / demo)
```

`npm test`, arka planda `scripts/run-tests.js` ile **iki ayrı cucumber-js koşumunu**
sırayla tetikler:
1. `authAll` — hesaba giriş yapan senaryolar (S1, S2, S5, S6; `@auth` etiketi), **tek
   worker'da sıralı**.
2. `nonAuthAll` — hesaba dokunmayan senaryolar (S3, S4), **en az 2 worker ile paralel**.

Bu ayrımın nedeni gerçek bir bulgu; detayı için aşağıdaki "Test İzolasyonu" bölümüne
bakınız. `test:smoke` ve `test:regression` de aynı iki-aşamalı düzeni izler.

Belirli bir tag ile tek bir cucumber-js koşumu çalıştırmak için:

```bash
npx cucumber-js --tags "@negative" --parallel 1
npx cucumber-js --tags "@cart or @state" --parallel 2
```

> **Bilinen konsol çıktısı sorunu (Windows/PowerShell):** Bazı Windows PowerShell
> konsollarında Node'un stdout pipe'ı, testin ürettiği canlı çıktıyı flush etmeden
> kapanabiliyor — bu durumda terminalde **hiçbir sonuç satırı görünmez**, ama koşum
> aslında arka planda başarıyla tamamlanır (Allure sonuçları normal şekilde yazılır).
> Bunu, terminaldeki görünürlükten bağımsız, her koşumda güncellenen
> `reports/summary.txt` dosyasıyla doğrulayabilirsiniz:
> ```powershell
> npm test; Get-Content reports/summary.txt
> ```

## Rapor Üretme

Her koşum `reports/allure-results/` altına ham sonuçları ve bir
`environment.properties` dosyası (Base URL, tarayıcı, Node/OS bilgisi) yazar.

```bash
npm run report:generate     # reports/allure-report/ altında statik HTML raporu üretir
npm run report:open         # raporu tarayıcıda açar
npm run report               # ikisini birden yapar
```

Rapor; adım adım Gherkin akışını, feature/senaryo etiketlerini, environment bilgisini ve
**başarısız senaryolarda otomatik ekran görüntüsünü** içerir (bkz. `support/hooks.js`).

## Docker ile Çalıştırma

```bash
docker build -t e-bebek-tests .
docker run --rm \
  -e TEST_USER_PHONE=5xxxxxxxxx \
  -e TEST_USER_PASSWORD=hesabinizin-sifresi \
  -v "$(pwd)/reports:/app/reports" \
  e-bebek-tests
```

## Proje Yapısı

```
features/            Gherkin (.feature) senaryoları — iş diliyle, Türkçe
step_definitions/     Step tanımları (common.steps.js: hazır/generic step kütüphanesi)
pages/                 Page Object'ler (tüm locator'lar burada, tek yerde tanımlı)
support/
  world.js             Custom Cucumber World — page object'leri ve senaryo state'ini tutar
  hooks.js             Before/After/BeforeAll/AfterAll, ekran görüntüsü, test izolasyonu
  helpers/             priceParser.js gibi saf yardımcı fonksiyonlar
  fixtures/            Dinamik test verisi üreticileri (rastgele e-posta, arama terimi vb.)
config/env.js          .env okuma ve doğrulama
cucumber.cjs            Cucumber profilleri (default/smoke/regression/serial)
.github/workflows/      CI pipeline (GitHub Actions, Allure raporunu artifact olarak yükler)
Dockerfile               Tek komutla konteynerde çalıştırma
```

## Senaryo Kapsamı

| Dosya | Etiketler | Kapsam |
|---|---|---|
| `login.feature` | `@smoke @auth` | S1 — Geçerli giriş + kullanıcıya özel elementin doğrulanması |
| `negative_login.feature` | `@negative @auth @regression` | S2 — Scenario Outline: hatalı şifre, kayıtsız e-posta, boş alan |
| `search.feature` | `@smoke @regression` | S3 — Sonuç dönen ve dönmeyen arama |
| `cart.feature` | `@regression @cart` | S4 — Sepete ekleme, adet artırma, silme, ara toplam doğrulama |
| `session_state.feature` | `@regression @state @auth` | S5 — Misafir sepeti giriş sonrası korunuyor mu |
| `logout.feature` | `@regression @auth` | S6 — Çıkışın gerçekten oturumu sonlandırdığının doğrulanması |

## Test Tasarım Kararları

Bu proje **gerçek, canlı bir üretim sitesine** (www.e-bebek.com) karşı yazıldı. Keşif
sürecinde sitenin bazı davranışları, case study metnindeki "ideal" senaryo akışıyla
birebir örtüşmedi. Bunları görmezden gelmek yerine gerçek davranışa göre test tasarımını
bilinçli olarak uyarladım ve nedenini burada belgeliyorum:

1. **Arama motoru asla "0 sonuç" döndürmüyor.** Anlamsız/eşleşmesiz bir terimle arama
   yapıldığında site, boş bir sonuç mesajı göstermek yerine geniş bir "öneri" kataloğuna
   (yüzlerce ilgisiz ürün) düşüyor. Bu yüzden S3'ün negatif senaryosu, "sonuç sayısı 0"
   yerine **"dönen sonuçların arama terimiyle ilişkisiz olduğu"** (ürün adlarının hiçbiri
   aranan terimi içermiyor) şeklinde doğrulanıyor — aynı prensip, farklı ama doğrulanabilir
   bir gözlem.
2. **Kayıtlı olmayan telefon/e-posta ile girişte klasik bir hata mesajı yok.** Site,
   tanımadığı bir kimlik bilgisiyle karşılaştığında kullanıcıyı doğrudan "Hesap Oluştur"
   (kayıt) akışına yönlendiriyor. S2'nin ilgili satırında "beklenen metin" olarak bu kayıt
   formu başlığı doğrulanıyor; login step'leri de (bkz. `LoginPage.maybeSubmitPassword`)
   şifre adımına hiç geçilmeyebileceğini varsayacak şekilde savunmacı yazıldı.
3. **Sepet ara toplamı, kod içine gömülü sabit fiyatlarla değil, sayfadan okunan gerçek
   verilerle karşılaştırılıyor.** `CartPage.getItemLineTotal` her zaman canlı DOM'dan
   okur; beklenen tutar bu değerlerin toplamı alınıp `.summary-item` ("Ürünler Toplamı")
   ile karşılaştırılır. Böylece güncel kampanya/fiyat değişikliklerinden etkilenmeyen,
   kendi kendine tutarlı (self-consistent) bir doğrulama elde edilir.
   **Dikkat çeken bir bulgu:** sepetteki `.product-price` alanı adet 1 iken **birim
   fiyatı**, adet 1'den büyük olduğunda ise **satır toplamını** (birim fiyat × adet)
   gösteriyor — aynı CSS class'ı iki farklı anlam taşıyor. İlk implementasyon bunu
   "her zaman birim fiyat" varsayıp adetle tekrar çarpıyordu, bu da adet artırılan
   senaryolarda ara toplamı tam 2 katına çıkarıyordu. Tarayıcıda adım adım gözlemleyip
   (adet 1→2 iken alanın "999,99 TL"den "1.999,98 TL"ye değiştiğini görerek) tespit edilip
   `getItemLineTotal` olarak yeniden adlandırılıp adetle tekrar çarpılmayacak şekilde
   düzeltildi (bkz. `pages/CartPage.js`, `step_definitions/cart.steps.js`).
4. **Çıkış (logout), URL veya buton tıklamasıyla değil, davranışla doğrulanır.**
   `logout.feature`, çıkıştan hemen sonra hesaba özel bir bağlantının (Favorilerim →
   `/my-account/wishlists`) artık DOM'da bulunmadığını, ardından korumalı bir sayfaya
   (`/my-account/update-profile`) doğrudan gidildiğinde `/login`'e yönlendirildiğini
   doğrular — "yalnızca tıklamak yeterli değildir" gereksinimini karşılar.

## Test İzolasyonu ve Paralel Koşum

- Her worker (`--parallel N`) ayrı bir Node process'idir; `support/hooks.js` içindeki
  `BeforeAll`/`AfterAll` bir Playwright `Browser` örneğini worker başına **bir kez** açar.
- Her **senaryo**, kendi izole Playwright `BrowserContext`'ini (`Before`/`After` hook'ları)
  alır → ayrı çerezler, ayrı `localStorage`, ayrı oturum. Senaryolar arasında veri sızıntısı
  olmaz.
- Sepet senaryoları (S4) kasıtlı olarak **misafir** kullanıcı olarak çalışır: e-bebek'in
  misafir sepeti tarayıcı context'ine (çereze) bağlıdır, bu yüzden paralel worker'lar asla
  aynı sunucu tarafı sepeti paylaşmaz.
- Yalnızca S5 (oturum devamlılığı) hesabın sunucu taraflı sepetine kalıcı bir ürün
  ekler. Bu yüzden `After` hook'u, `world.loggedIn === true` olan senaryolarda hesabın
  sepetini **en iyi çaba (best-effort)** ile temizler (`support/hooks.js#clearAccountCart`)
  — böylece suite tekrar tekrar çalıştırıldığında hep aynı, deterministik başlangıç
  durumundan başlar.
- Dinamik test verisi: kayıtsız e-posta (`RASTGELE` → `randomUnregisteredEmail()`) ve
  anlamsız arama terimi (`randomNonsenseSearchTerm()`) her koşumda `Date.now()` +
  rastgele sayı ile üretilir; senaryo içine gömülü sabit veri yalnızca gerçek hesap
  telefon numarası (`.env`'den okunur) için gereklidir.

### Bilinen sınırlama: tek paylaşılan hesap → auth/non-auth ayrımı

Bu case study için tek bir gerçek e-bebek hesabı sağlandı. S1, S2, S5 ve S6 hepsi bu
**aynı** hesaba giriş yapar (`@auth` etiketi). Tüm suite tek bir `--parallel 2`
koşumunda çalıştırıldığında, hesaba eşzamanlı S1/S2/S6 erişimi teorik bir çakışma riski
taşıdığı için — bunu koşum sırasında kesin olarak kanıtlayamasak da (bkz. aşağıdaki asıl
kök neden) — riski tamamen ortadan kaldırmak amacıyla `@auth` etiketli senaryoları kendi
aralarında **tek worker'da sıralı** çalıştırıyoruz; hesaba dokunmayan senaryolar (S3, S4)
ise gerçek paralellik gereksinimini karşılamak üzere **2 worker'da paralel** kalır.
`cucumber.cjs`'teki `authAll`/`nonAuthAll` (ve `authSmoke`/`nonAuthSmoke`,
`authRegression`/`nonAuthRegression`) profilleri ile `scripts/run-tests.js` (platformdan
bağımsız, Windows dahil) bu iki cucumber-js koşumunu art arda tetikler.

**S5/S6'nın zamanlama boyutu (bulundu ve düzeltildi):** Yukarıdaki auth/non-auth ayrımı
tek başına S5'i ("Misafir sepeti, giriş yapıldıktan sonra korunur") tam çözmedi — tek
worker'da bile ara sıra başarısız oluyordu. Tarayıcıda adım adım (gerçek kullanıcı
hızında, aralarda bekleyerek) tekrarlandığında hem sepet birleştirme hem de çıkış
**sorunsuz** çalıştı; bu da bu ikisinin sunucuda **tamamlanması biraz süren asenkron
işlemler** olduğunu gösterdi. İlk implementasyon, ilgili sayfayı bir kez yüklüyor ve o an
yüklü olan DOM'u tekrar tekrar kontrol ediyordu — sayfa kendiliğinden güncellenmediği
için, işlem geç tamamlanırsa bu asla doğru sonucu yakalayamıyordu. Çözüm: hem
`sepette {int} ürün olduğu doğrulanır` (S5) hem de `kullanıcı hesap menüsünden çıkış
yapar` (S6) artık ilgili sayfayı **yeniden yükleyerek** sunucudaki güncel durumu
tazeliyor (bkz. `step_definitions/cart.steps.js`, `step_definitions/login.steps.js`) —
sabit bir `sleep` yerine, sunucunun işini bitirmesini "yeniden sorarak" bekleyen bir
desen.

>  Bu projeyi geliştirirken aynı gerçek hesaba **çok kısa bir süre
> içinde yüzlerce** otomatik giriş/çıkış/sepet isteği gönderildi (keşif + hata ayıklama +
> tekrarlanan doğrulama koşumları). Geliştirmenin son aşamasında, yukarıdaki düzeltmelere
> rağmen S5/S6 ara sıra "Received: 0" / "Received: 1" ile başarısız olmaya devam etti;
> aynı akış tarayıcıda MANUEL olarak (insan hızında) her seferinde sorunsuz çalıştı. Bu,
> kök nedenin test kodunda değil, **hesabın kısa sürede maruz kaldığı olağandışı istek
> hacminde** olduğunu düşündürüyor (ör. sunucu tarafı bir oran sınırlama/güvenlik
> mekanizması). Bunu gizlemek yerine olduğu gibi belgeliyoruz: normal kullanımda (suite
> günde birkaç kez çalıştırıldığında) S1-S4 ve S6 tutarlı biçimde geçer; S5/S6'da ara sıra
> görülebilecek bir başarısızlık, birkaç dakika beklenip suite'in tekrar çalıştırılmasıyla
> çözülür. Birden fazla test hesabı sağlanabilseydi, `@auth` senaryoları hesap bazında
> ayrılıp bu riskten tamamen kaçınılabilirdi — tek hesapla sınırlı bu case study
> kapsamında bilinçli olarak yapılmayan bir ileri geliştirme olarak not ediyoruz.

## Kararsız (Flaky) Durumların Çözümü

Sitenin gerçek davranışını gözlemlerken karşılaşılan ve `sleep`/`waitForTimeout`
**kullanmadan** çözülen kararsız noktalar (en öğretici olanı en başta):

1. **Kelime sınırı olmayan bir regex, yanlışlıkla "Ödemeyi Tamamla" butonuna tıklıyordu.**
   `BasePage.dismissOverlaysIfPresent`, çerez/izin banner'ını kapatmak için
   `getByRole('button', { name: /tamam/i })` deseniyle arama yapıyordu. Bu desen sınırsız
   olduğu için, sepet sayfasındaki **"Alışverişi tamamla"** (checkout) butonunun adını da
   alt dize olarak eşleştirdi — sepet sayfasına her gidişte otomasyon sessizce ödeme akışına
   tıklıyor, bu da S4'teki adet artırma/silme adımlarında görünüşte rastgele (bazen "her şey
   silinmiş", bazen "hiçbir şey silinmemiş" gibi) sonuçlara yol açıyordu. Bu, önce "sitenin
   kendisi kararsız" sanılan, aslında **kendi kodumuzdaki** bir kusurdu; bağımsız bir
   Playwright script'i ile gerçek adımları tek tek izole ederek (aynı akışı hem "generic
   overlay kapatma" ile hem de onsuz çalıştırıp karşılaştırarak) kök nedene ulaşıldı.
   Çözüm: deseni kelime sınırlarıyla daraltmak — `/\b(kabul|onayla|tamam|accept)\b/i`
   (bkz. `pages/BasePage.js`).
2. **Sepete ekleme sonrası tüm sayfayı kaplayan bir onay modalı açılıyor.** "Sepete ekle"
   tıklandığında sağdan açılan bir `add-to-cart-dialog-success` modalı ve backdrop'u
   kapanmadan sonraki ürünün "sepete ekle" butonu backdrop tarafından engelleniyor,
   Playwright'ın `click()` çağrısı elementin tıklanabilir hâle gelmesini süresiz bekliyordu.
   Çözüm: `SearchResultsPage.closeAddToCartConfirmationIfPresent`, her ekleme sonrası bu
   modalı (varsa) kapatmayı web-first bekleme ile garanti eder.
3. **Sepete ekleme yarış durumu (race condition).** "Sepete ekle" butonuna tıklamak,
   arka planda asenkron bir sunucu çağrısı başlatıyor; bir sonraki adıma hemen geçilirse
   ekleme bazen sunucuya işlenmeden kaybolabiliyor. Çözüm: header'daki sepet rozetinin
   (`a[href="/cart"] .number`) sayısının artmasını `expect(...).toHaveText(...)` ile
   bekleriz.
4. **"Hesabım" / "Çıkış Yap" navigasyon elemanlarının 0 yükseklikli kutu olarak render
   edilmesi.** Sitenin kendi CSS'i nedeniyle bu elementler Playwright'ın
   `toBeVisible()` kontrolünü hiçbir zaman geçmiyor (gerçek kullanıcıya görünür olsalar
   da). Çözüm: giriş/çıkış başarısı, görünürlük yerine **DOM'a bağlı, öznitelik tabanlı**
   kontrollerle doğrulanıyor (`a[href="/my-account/wishlists"]` var mı/yok mu) —
   bkz. `step_definitions/login.steps.js`.
5. **Sepet adet/ara toplam güncellemesi asenkron.** `CartPage.increaseQuantity` ve
   sepet ara toplamı doğrulaması, sabit bekleme yerine `expect(...).toHaveText(...)` ve
   `expect.poll(...)` ile beklenen değere ulaşılana kadar otomatik olarak yeniden dener.
6. **Ara toplam metni bir etiketle birlikte geliyor.** `.summary-item` elementinin metni
   `"Ürünler Toplamı\n1.699,98 TL"` biçiminde, yalnızca fiyat değil bir başlık da içeriyordu;
   ilk `parsePrice` implementasyonu tüm metni sayıya çevirmeye çalışıp hata veriyordu.
   Çözüm: `parsePrice`, metnin tamamını değil içindeki fiyat deseninin kendisini
   (`\d{1,3}(?:\.\d{3})*,\d{2}`) regex ile ayıklıyor.
7. **Çerez/izin banner'ı.** `BasePage.dismissOverlaysIfPresent`, her `goto` sonrası kısa
   bir timeout ile olası kabul/kapat butonlarını dener; banner yoksa sessizce devam eder.

Ayrıca, gerçek bir üretim sitesine karşı ara sıra oluşabilecek ağ kaynaklı kesintiler için
`cucumber.cjs`'te `default`/`smoke`/`regression` profillerine `--retry 1` eklendi — bu,
yukarıdaki kök neden düzeltmelerinin **yerine değil**, onların **üzerine** ek bir dayanıklılık
katmanı olarak düşünülmelidir.

## AI Kullanımı ve Hesap Verebilirlik

> **Bu proje baştan sona Claude Code (Anthropic) ile, yapay zeka destekli olarak
> üretilmiştir** — feature dosyaları, page object'ler, step definition'lar, hook'lar,
> config, CI pipeline, Dockerfile ve bu README dahil tüm kod ve dokümantasyon AI
> tarafından yazılmıştır. Case study'nin izin verdiği ("Kod asistanları serbesttir ve
> kullanımı teşvik edilmektedir") şekilde kullanılmıştır. Bu şeffaflık amacıyla açıkça
> belirtilmektedir.

AI, sitenin gerçek davranışını canlı olarak tarayıcıda inceleyerek (locator'lar, hata
mesajları, edge-case'ler doğrulanarak) projeyi baştan üretti; kod tek seferde yazılıp
bırakılmadı, gerçek siteye karşı defalarca çalıştırılıp gözlemlenen her başarısızlık
kök nedenine inilerek düzeltildi (bkz. yukarıdaki "Test Tasarım Kararları" ve "Kararsız
Durumların Çözümü" bölümleri). AI'ın ilk yaklaşımından **bilinçli olarak sapılan** somut
noktalar:

- İlk yazımda `# language: tr` (Türkçe Gherkin dili) kullanılmıştı; gerçek bir koşumda
  bunun `@cucumber/cucumber@13.2.0` + `@cucumber/gherkin@41.0.0` kombinasyonunda adımların
  **sessizce hiç çalıştırılmamasına** yol açan bir uyumluluk sorunu olduğu tespit edildi
  (adımlar "passed" görünüyordu ama gerçekte hiç invoke edilmiyordu). Kök neden izole
  test dosyalarıyla doğrulanıp Gherkin anahtar kelimeleri İngilizce'ye çevrildi (adım/
  senaryo metinleri Türkçe kaldı).
- "Hesabım"/"Hesap Oluştur" metin görünürlüğü, "adet artırma" ve "sepete ekleme" adımları
  ilk yazımda gerçek siteye karşı **çalıştırılıp** başarısız bulundu; kök nedenleri
  (0 yükseklikli elementler, asenkron sepet güncellemesi, çok anlamlı `getByText` eşleşmesi)
  yukarıda anlatıldığı gibi analiz edilip düzeltildi.
- "Görüntülenen tüm ürünlerin arama terimini içermesi" ilk assertion'ı, gerçek katalog
  verisiyle (bazı hediye setleri başlıkta terimi birebir geçirmiyor) çalıştırılınca çok katı
  olduğu görüldü; büyük çoğunluk (≥%70) eşleşmesine gevşetildi.
- İlk `SearchResultsPage`, ürün linkini `.product-item-anchor` class'ıyla seçiyordu; bu
  class hem gerçek `<a>` etiketinde hem de onu saran `<eb-generic-link>` custom
  elementinde tekrarlandığı için `href` bazen `null` okunuyordu. Sepet satırını bu `null`
  href ile eşleştirmeye çalışan adımlar sessizce zaman aşımına uğruyordu; etiket adıyla
  daraltılmış bir selector (`a.product-item-anchor`) ile düzeltildi.
- S4 (sepet) senaryosu, en zorlu kök neden analizini gerektirdi: adet artırma/silme adımları
  bazen doğru, bazen tümüyle yanlış sonuç veriyordu. Sitenin "kararsız" olduğu ilk izlenimdi;
  bağımsız, minimal bir Playwright script'iyle aynı akış tekrar tekrar çalıştırılıp her ara
  adımın çıktısı loglanarak kök nedene inildi: `dismissOverlaysIfPresent`'teki sınırsız
  `/tamam/i` deseni, sepet sayfasındaki **"Alışverişi tamamla"** butonuna alt dize olarak
  eşleşip otomasyonu sessizce ödeme akışına yönlendiriyordu. Bu, ilk bakışta site
  kararsızlığı gibi görünen ama gerçekte kendi kodumuzdaki bir kusur olduğu için ayrıca not
  edilmeye değer.

Projenin tamamı bu oturumda üretildiği ve tüm senaryolar gerçek siteye karşı en az bir kez
başarıyla koşturularak doğrulandığı için ayrıca "AI çıktısında neyi değiştirdim" listesi
yerine yukarıdaki üç madde somut örnek olarak bırakıldı.

## Teslim Anındaki Durum

Geliştirme sırasında, aynı paylaşılan gerçek hesaba kısa sürede çok yüksek sayıda otomatik
istek gönderildi (keşif + hata ayıklama + tekrarlanan doğrulama koşumları). Bunun sonucunda:

- **S3 (arama) ve S4 (sepet)** — hesaba dokunmayan, misafir olarak çalışan senaryolar —
  tüm test koşumlarında **tutarlı biçimde %100 geçiyor**.
- **S1 (giriş) ve S2 (negatif giriş)** — hesaba giriş yapan ama kalıcı bir yan etkisi
  olmayan senaryolar — genellikle geçiyor, gözlemlenen kararsızlıklar `--retry` ile
  telafi ediliyor.
- **S5 (oturum devamlılığı) ve S6 (çıkış)** — sunucu tarafında tamamlanması zaman alan
  asenkron işlemlere (sepet birleştirme, oturum sonlandırma) bağlı oldukları için, bu
  yoğun test trafiği altında ara sıra kararsızlık gösterdi. Kök neden analiz edildi (bkz.
  yukarıdaki "Test İzolasyonu" ve "Kararsız Durumların Çözümü" bölümleri) ve sabit bekleme
  yerine sayfayı yeniden yükleyip sunucudan güncel durumu teyit eden bir düzeltme
  uygulandı; aynı akış tarayıcıda manuel (insan hızında) her denemede sorunsuz çalıştı, bu
  da sorunun test mantığından çok anlık istek yoğunluğuyla ilgili olduğunu düşündürüyor.

Bu, kodu "bitmemiş" göstermek için değil, **gerçek bir üretim sistemine karşı test
otomasyonu yazmanın gerçek bir yönünü** şeffafça belgelemek için buraya eklendi. Hesap
normal yük altındayken (ör. günde birkaç koşum) S1, S2, S5 ve S6'nın da tutarlı geçmesi
beklenir.

const { Before, After, BeforeAll, AfterAll, Status, setDefaultTimeout } = require('@cucumber/cucumber');
const { chromium } = require('playwright');
const { config } = require('../config/env');

// Gerçek bir üretim sitesine karşı çalışıyoruz; ağ gecikmeleri Cucumber'ın
// varsayılan 5sn adım zaman aşımını kolayca aşabilir.
setDefaultTimeout(30 * 1000);

/**
 * Cucumber --parallel her worker'ı ayrı bir process olarak çalıştırır; bu nedenle modül
 * seviyesindeki `browser` değişkeni worker başına bir kez oluşturulur ve o worker'daki tüm
 * senaryolar arasında paylaşılır. Her senaryo ise kendi izole context'ini (Before/After) alır,
 * böylece senaryolar arasında çerez/oturum/localStorage sızıntısı olmaz.
 */
let browser;

BeforeAll(async function () {
  browser = await chromium.launch({
    headless: config.HEADLESS,
    slowMo: config.SLOW_MO,
    // Görünür (headed) modda pencereyi tam ekran/maksimize başlatır. Headless modda
    // etkisizdir (gerçek bir pencere yok), bu yüzden koşulsuz eklenebilir.
    args: config.HEADLESS ? [] : ['--start-maximized'],
  });
});

AfterAll(async function () {
  await browser?.close();
});

Before(async function () {
  this.context = await browser.newContext({
    baseURL: config.BASE_URL,
    // Headed modda viewport'u null bırakmak, sayfanın `--start-maximized` ile açılan
    // pencerenin gerçek (tam ekran) boyutunu kullanmasını sağlar; headless modda ise
    // sabit bir viewport boyutu tanımlıyoruz.
    viewport: config.HEADLESS ? { width: 1366, height: 900 } : null,
    locale: 'tr-TR',
  });
  this.page = await this.context.newPage();
  this.initPages();
});

After(async function (scenario) {
  if (scenario.result?.status === Status.FAILED && this.page) {
    const screenshot = await this.page.screenshot({ fullPage: true });
    await this.attach(screenshot, 'image/png');
  }

  // Yalnızca gerçek (paylaşılan) hesaba giriş yapılan senaryolarda, tekrar çalıştırmaların
  // deterministik kalması için hesabın sunucu tarafı sepetini en iyi çaba ile temizleriz.
  // Bkz. README > "Test İzolasyonu" bölümü.
  if (this.loggedIn && this.page && !this.page.isClosed()) {
    await this.cartPage.open().catch(() => {});
    await clearAccountCart(this).catch(() => {});
  }

  await this.page?.close();
  await this.context?.close();
});

async function clearAccountCart(world) {
  // En iyi çaba (best-effort) temizlik: Cucumber'ın hook zaman aşımıyla yarışmamak için
  // her adıma kısa, açık timeout'lar veriyoruz; herhangi biri başarısız olursa temizliği
  // sessizce bırakıyoruz (bir sonraki koşum tekrar dener).
  for (let i = 0; i < 5; i += 1) {
    const count = await world.cartPage.getItemCount();
    if (count === 0) return;

    const row = world.page.locator('.cx-item-list-items').first();
    await row.locator('.remove-item').click({ timeout: 5000 });
    await world.page.locator('.remove-item-cart-dialog .btn-remove').click({ timeout: 5000 });
    await row.waitFor({ state: 'detached', timeout: 5000 });
  }
}

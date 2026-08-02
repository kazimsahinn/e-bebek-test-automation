const { Given, When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');
const { config } = require('../config/env');
const { randomUnregisteredEmail } = require('../support/fixtures/testData');

const RANDOM_EMAIL_MARKER = 'RASTGELE';
const VALID_PHONE_MARKER = 'GECERLI_TELEFON';

Given('kullanıcı {string} sekmesini seçer', async function (tabLabel) {
  this.loginIdentifierType = tabLabel === 'E-posta' ? 'eposta' : 'telefon';
  await this.loginPage.selectTab(tabLabel);
});

When('kullanıcı tanımlayıcı olarak {string} girer ve devam eder', async function (rawValue) {
  let value = rawValue;
  if (rawValue === RANDOM_EMAIL_MARKER) value = randomUnregisteredEmail();
  if (rawValue === VALID_PHONE_MARKER) value = config.TEST_USER_PHONE;

  await this.loginPage.enterIdentifier(this.loginIdentifierType, value);
  await this.loginPage.continueIdentifierStep();
});

When('kullanıcı şifre olarak {string} girer ve giriş yapmayı dener', async function (password) {
  await this.loginPage.maybeSubmitPassword(password);
});

When('kullanıcı geçerli hesap bilgileriyle giriş yapar', async function () {
  await this.loginPage.loginWithPhone(config.TEST_USER_PHONE, config.TEST_USER_PASSWORD);
  // Header'daki "Hesabım" tetikleyici zinciri, sitenin kendi CSS'i nedeniyle 0
  // yükseklikli bir kutu olarak render ediliyor; Playwright bu yüzden onu "visible"
  // saymıyor (bkz. README > kararsız/flaky durum notu). Bu yüzden giriş başarısını,
  // yalnızca oturum açık kullanıcıda görünen "Favorilerim" bağlantısının hedefinin
  // /login yerine hesap sayfasına değişmiş olmasından (DOM'a bağlı, görünürlükten
  // bağımsız bir kontrol) doğruluyoruz.
  await expect(this.page.locator('a[href="/my-account/wishlists"]')).toBeAttached({ timeout: 10000 });
  this.loggedIn = true;
});

Then('hesaba özel {string} bağlantısının sayfada bulunduğu doğrulanır', async function (href) {
  await expect(this.page.locator(`a[href="${href}"]`)).toBeAttached();
});

Then('hesaba özel {string} bağlantısının sayfada bulunmadığı doğrulanır', async function (href) {
  await expect(this.page.locator(`a[href="${href}"]`)).toHaveCount(0);
});

When('kullanıcı hesap menüsünden çıkış yapar', async function () {
  await this.homePage.logout();
  // Oturumun sunucu tarafında geçersiz kılınması, tıklama anındaki client-side DOM
  // durumundan biraz geriden gelebiliyor (bkz. README > "Kararsız Durumların Çözümü").
  // Bu yüzden sayfayı yeniden yükleyip sunucudan güncel (çıkış yapılmış) durumu teyit
  // edene kadar deniyoruz — sabit bir sleep yerine, sunucuya "yeniden sorarak" bekleriz.
  const deadline = Date.now() + 15000;
  let stillLoggedIn = true;
  while (stillLoggedIn && Date.now() < deadline) {
    await this.page.reload();
    stillLoggedIn = (await this.page.locator('a[href="/my-account/wishlists"]').count()) > 0;
  }
  this.loggedIn = false;
});

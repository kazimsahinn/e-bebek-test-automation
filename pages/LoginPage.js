const BasePage = require('./BasePage');

const TAB_BUTTON_ID = {
  Telefon: 'btnLoginWithPhoneNumber',
  'E-posta': 'btnLoginWithEmail',
};

class LoginPage extends BasePage {
  constructor(page) {
    super(page);
    this.locators = {
      'telefon numarası alanı': '#txtPhoneNumberMobile',
      'eposta alanı': 'input[type="email"]',
      'devam butonu': 'button[type="submit"]',
      'şifre alanı': '#txtPassword',
      'giriş yap butonu': '#btnSubmitPassword',
      'telefon doğrulama hatası': '.phoneNumberInputError',
      'genel hata mesajı': 'cx-global-message .alert-danger',
      'kayıt formu başlığı': 'h1',
    };
  }

  async open() {
    await this.gotoAndStabilize('/login');
  }

  async selectTab(tabLabel) {
    const id = TAB_BUTTON_ID[tabLabel];
    if (!id) {
      throw new Error(`Bilinmeyen giriş sekmesi: "${tabLabel}"`);
    }
    await this.page.locator(`#${id}`).click();
  }

  async enterIdentifier(type, value) {
    if (!value) return;

    if (type === 'eposta') {
      await this.locator('eposta alanı').fill(value);
      return;
    }

    // Telefon alanı bir Angular input-mask direktifi kullanıyor; fill() DOM değerini
    // doğrudan set ettiği için maskeyi tetiklemeyebilir. Bu yüzden gerçek tuş
    // basımlarını simüle eden pressSequentially kullanılır.
    const field = this.locator('telefon numarası alanı');
    await field.click();
    await field.pressSequentially(value, { delay: 20 });
  }

  async continueIdentifierStep() {
    await this.locator('devam butonu').first().click();
  }

  /**
   * Şifre adımına geçilip geçilmediğini (kayıtlı olmayan/boş kimlik durumunda bu adıma hiç
   * geçilmeyebilir) kontrol eder; adım varsa şifreyi girip gönderir, yoksa sessizce çıkar.
   */
  async maybeSubmitPassword(password) {
    const passwordField = this.locator('şifre alanı');
    const appeared = await passwordField
      .waitFor({ state: 'visible', timeout: 3000 })
      .then(() => true)
      .catch(() => false);

    if (!appeared) return;

    await passwordField.fill(password);
    await this.locator('giriş yap butonu').click();
  }

  async loginWithPhone(phone, password) {
    await this.selectTab('Telefon');
    await this.enterIdentifier('telefon', phone);
    await this.continueIdentifierStep();
    await this.maybeSubmitPassword(password);
  }
}

module.exports = LoginPage;

class BasePage {
  constructor(page) {
    this.page = page;
    /** @type {Record<string, string>} Alt sınıflarda doldurulan, sayfaya özel adlandırılmış locator haritası. */
    this.locators = {};
  }

  /**
   * Generic step kütüphanesinin kullandığı, isimle locator çözümleme metodu.
   * Tüm CSS/role selector'lar burada, tek yerde (page object içinde) tanımlanır.
   */
  locator(name) {
    const selector = this.locators[name];
    if (!selector) {
      throw new Error(
        `"${name}" için ${this.constructor.name} içinde tanımlı bir locator bulunamadı.`
      );
    }
    return this.page.locator(selector);
  }

  /** Sayfaya gider ve olası çerez/izin banner'larını, sleep kullanmadan, otomatik bekleme ile kapatır. */
  async gotoAndStabilize(path) {
    await this.page.goto(path);
    await this.dismissOverlaysIfPresent();
  }

  async dismissOverlaysIfPresent() {
    // Önemli: kelime sınırları (\b) kasıtlı olarak eklendi. Sınırsız bir "tamam" deseni,
    // sepet sayfasındaki "Alışverişi tamamla" (checkout) butonuyla alt dize olarak
    // eşleşip yanlışlıkla ödeme akışını tetikliyordu — bu projede tespit edilip
    // düzeltilen kritik bir kararsız (flaky) durumdu (bkz. README).
    const candidates = [
      this.page.getByRole('button', { name: /\b(kabul|onayla|tamam|accept)\b/i }),
      this.page.locator('button[aria-label="Close"]'),
    ];

    for (const candidate of candidates) {
      try {
        await candidate.first().click({ timeout: 2000 });
        return;
      } catch {
        // Bu aday bulunamadı/görünmedi; sıradaki adaya geç.
      }
    }
  }
}

module.exports = BasePage;

const { expect } = require('@playwright/test');
const BasePage = require('./BasePage');

class SearchResultsPage extends BasePage {
  constructor(page) {
    super(page);
    this.locators = {
      'ürün kartları': '.product-item',
      'ürün adları': '.product-item__brand',
    };
  }

  async open(term) {
    await this.gotoAndStabilize(`/search?text=${encodeURIComponent(term)}`);
  }

  /** Lazy-load ile gelen ürün listesinin en az bir kart render edene kadar (sleep kullanmadan) bekler. */
  async waitForResults() {
    await this.locator('ürün kartları')
      .first()
      .waitFor({ state: 'visible', timeout: 10000 })
      .catch(() => {});
  }

  async getResultCount() {
    await this.waitForResults();
    return this.locator('ürün kartları').count();
  }

  async getVisibleProductNames() {
    await this.waitForResults();
    return this.locator('ürün adları').allInnerTexts();
  }

  async getCartBadgeCount() {
    const badge = this.page.locator('a[href="/cart"] .number').first();
    if ((await badge.count()) === 0) return 0;
    const text = await badge.innerText();
    return Number.parseInt(text, 10) || 0;
  }

  /**
   * index (0 tabanlı) sıradaki ürünü sepete ekler ve sepet sayfasında bu satırı tekil
   * biçimde bulabilmek için ürünün detay sayfası linkini (href) döndürür.
   *
   * Sepete ekleme, arka planda asenkron bir sunucu çağrısıyla tamamlanıyor; sleep
   * kullanmak yerine header'daki sepet rozetinin (badge) sayısının artmasını web-first
   * assertion ile bekleyerek bir sonraki adıma (ör. ikinci ürünü ekleme, sepete gitme)
   * güvenle geçiyoruz. Bu, bu projede tespit edip çözdüğümüz kararsız (flaky) noktalardan
   * biridir (bkz. README > "Flaky Durum Çözümü").
   */
  async addProductToCartByIndex(index) {
    await this.waitForResults();
    const card = this.locator('ürün kartları').nth(index);
    // Not: ".product-item-anchor" class'ı hem gerçek <a> etiketinde hem de onu saran
    // <eb-generic-link> custom elementinde tekrarlanıyor; href'i olan gerçek <a>'yı almak
    // için etiket adıyla ("a.product-item-anchor") daraltıyoruz.
    const href = await card.locator('a.product-item-anchor').first().getAttribute('href');
    const name = (await card.locator('.product-item__brand').innerText()).trim();

    const before = await this.getCartBadgeCount();
    await card.locator('#addToCartBtn').click();
    await expect(this.page.locator('a[href="/cart"] .number').first()).toHaveText(
      String(before + 1),
      { timeout: 10000 }
    );

    // Sepete ekleme, tüm sayfayı kaplayan bir "Ürün sepete eklendi" onay modalı açıyor;
    // bu modal kapatılmadan sonraki ürünün "sepete ekle" butonu backdrop tarafından
    // engellenip tıklamanın sonsuza kadar beklemesine (flaky/hang) yol açıyordu. Modal her
    // zaman açılmayabileceğinden (ör. son ürün) varlığı kontrol edilip en iyi çaba ile
    // kapatılıyor.
    await this.closeAddToCartConfirmationIfPresent();

    return { href, name };
  }

  async closeAddToCartConfirmationIfPresent() {
    const closeButton = this.page.locator('.add-to-cart-dialog-success .close-button');
    const appeared = await closeButton
      .waitFor({ state: 'visible', timeout: 4000 })
      .then(() => true)
      .catch(() => false);

    if (!appeared) return;

    await closeButton.click({ timeout: 5000 }).catch(() => {});
    await closeButton.waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {});
  }
}

module.exports = SearchResultsPage;

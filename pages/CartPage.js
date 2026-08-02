const { expect } = require('@playwright/test');
const BasePage = require('./BasePage');
const { parsePrice } = require('../support/helpers/priceParser');

class CartPage extends BasePage {
  constructor(page) {
    super(page);
    this.locators = {
      'sepet satırları': '.cx-item-list-items',
      'silme onay diyaloğu sil butonu': '.remove-item-cart-dialog .btn-remove',
    };
  }

  async open() {
    await this.gotoAndStabilize('/cart');
  }

  /** Bir ürünü sepet listesinde, ismiyle değil, benzersiz ürün detay linkiyle (href) bulur. */
  row(href) {
    return this.locator('sepet satırları').filter({
      has: this.page.locator(`a[href="${href}"]`),
    });
  }

  quantityLocator(href) {
    return this.row(href).locator('.quantity-text');
  }

  async getItemCount() {
    return this.locator('sepet satırları').count();
  }

  /**
   * ".product-price" alanı, adet 1 iken BİRİM fiyatı gösterirken adet artırıldığında
   * SATIR TOPLAMINA (birim fiyat x adet) dönüşüyor — bu yüzden metodun adı ve
   * dokümantasyonu bunu netleştirir; çağıran kod bu değeri adetle TEKRAR çarpmamalıdır.
   */
  async getItemLineTotal(href) {
    const text = await this.row(href).locator('.product-price').innerText();
    return parsePrice(text);
  }

  async getItemQuantity(href) {
    const text = await this.quantityLocator(href).innerText();
    return Number.parseInt(text.trim(), 10);
  }

  async increaseQuantity(href) {
    const before = await this.getItemQuantity(href);
    await this.row(href).locator('.plus-btn').click();
    // UI, adet artırımını sunucuya asenkron olarak yansıtıyor; sleep yerine
    // Playwright'ın web-first assertion'ı ile beklenen değere ulaşana kadar bekleriz.
    await expect(this.quantityLocator(href)).toHaveText(String(before + 1));
  }

  async removeItem(href) {
    await this.row(href).locator('.remove-item').click();
    await this.locator('silme onay diyaloğu sil butonu').click();
    await expect(this.row(href)).toHaveCount(0);
  }

  /** Sepetteki kargo hariç ürünler ara toplamı ("Ürünler Toplamı" satırı). */
  async getSubtotalText() {
    return this.page.locator('.cart-summary .summary-item').first().innerText();
  }
}

module.exports = CartPage;

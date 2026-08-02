const { When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');
const { parsePrice, toCents } = require('../support/helpers/priceParser');

When('arama sonuçlarındaki {int}. ürün sepete eklenir', async function (position) {
  const product = await this.searchResultsPage.addProductToCartByIndex(position - 1);
  this.cartItems.push(product);
});

Then('sepette {int} ürün olduğu doğrulanır', async function (expectedCount) {
  // Not: giriş sonrası misafir sepetinin hesaba taşınması (S5) sunucuda, sayfa zaten
  // yüklendikten SONRA tamamlanan asenkron bir işlem olabiliyor; yalnızca o an yüklü
  // olan DOM'u polling yapmak bu durumu hiç yakalamıyordu (sayfa kendiliğinden
  // güncellenmiyor). Bu yüzden ilk kontrolden sonraki her denemede sepet sayfasını
  // yeniden yükleyip sunucudaki güncel durumu tazeliyoruz.
  let checked = false;
  await expect
    .poll(
      async () => {
        if (checked) {
          await this.cartPage.open();
        }
        checked = true;
        return this.cartPage.getItemCount();
      },
      { timeout: 15000, message: 'Sepetteki ürün sayısı beklenen değere ulaşmadı' }
    )
    .toBe(expectedCount);
});

When('sepete eklenen {int}. ürünün adedi artırılır', async function (position) {
  const item = this.cartItems[position - 1];
  await this.cartPage.increaseQuantity(item.href);
});

When('sepete eklenen {int}. ürün sepetten silinir', async function (position) {
  const item = this.cartItems[position - 1];
  await this.cartPage.removeItem(item.href);
  this.cartItems.splice(position - 1, 1);
});

Then('sepet ara toplamının doğru hesaplandığı doğrulanır', async function () {
  // Not: sepetteki ".product-price" alanı, adet 1 iken birim fiyatı gösterirken adet
  // artırıldığında SATIR TOPLAMINA (birim fiyat x adet) dönüşüyor — bkz. CartPage.getItemLineTotal.
  // Bu yüzden burada adetle tekrar çarpmıyoruz; okunan değer zaten o satırın toplamıdır.
  let expectedTotal = 0;
  for (const item of this.cartItems) {
    expectedTotal += await this.cartPage.getItemLineTotal(item.href);
  }
  const expectedCents = toCents(expectedTotal);

  await expect
    .poll(
      async () => {
        const text = await this.cartPage.getSubtotalText();
        return toCents(parsePrice(text));
      },
      { timeout: 8000, message: 'Sepet ara toplamı beklenen tutara ulaşmadı' }
    )
    .toBe(expectedCents);
});

const { Given, When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');

/**
 * Hazır (generic) step kütüphanesi.
 * Bu dosyadaki step'ler herhangi bir sayfaya/özelliğe özgü değildir; sayfa nesnelerindeki
 * isimli locator haritaları (bkz. pages/BasePage.js#locator) üzerinden çalışır ve tüm
 * feature dosyalarında yeniden kullanılır.
 */

Given('kullanıcı {string} sayfasındadır', async function (pageName) {
  const targetPage = this.pages[pageName];
  if (!targetPage) {
    throw new Error(`Tanımlı olmayan sayfa: "${pageName}". World.pages içine eklenmeli.`);
  }
  this.currentPage = targetPage;
  await targetPage.open();
});

When('{string} elementine tıklanır', async function (elementName) {
  await this.currentPage.locator(elementName).click();
});

When('{string} alanına {string} yazılır', async function (elementName, value) {
  await this.currentPage.locator(elementName).fill(value);
});

Then('{string} metninin görünür olduğu kontrol edilir', async function (text) {
  await expect(await findVisibleText(this, text)).toBeVisible();
});

Then('{string} metninin görünür olduğu doğrulanır', async function (text) {
  await expect(await findVisibleText(this, text)).toBeVisible();
});

/**
 * Header/nav bölgesinde aynı metnin bir alt dizesi (ör. "Giriş Yap / Hesap Oluştur" linki
 * içindeki "Hesap Oluştur") yanlışlıkla eşleşebiliyor. Bu yüzden önce sayfanın asıl içerik
 * alanında (<main>) arıyoruz; orada bulunamazsa (ör. toast/global mesaj <main> dışında
 * render ediliyorsa) tüm sayfada aramaya geri düşüyoruz.
 */
async function findVisibleText(world, text) {
  const inMain = world.page.locator('main').getByText(text, { exact: false }).first();
  const foundInMain = await inMain
    .count()
    .then((c) => c > 0)
    .catch(() => false);

  return foundInMain ? inMain : world.page.getByText(text, { exact: false }).first();
}

Then('{string} elementinin görünür olduğu doğrulanır', async function (elementName) {
  await expect(this.currentPage.locator(elementName)).toBeVisible();
});

When('kullanıcı {string} adresine gitmeyi dener', async function (path) {
  await this.page.goto(path);
});

Then('kullanıcı {string} sayfasında olduğu doğrulanır', async function (path) {
  await expect(this.page).toHaveURL(new RegExp(`${escapeRegExp(path)}$`));
});

Then('kullanıcı {string} sayfasına yönlendirildiği doğrulanır', async function (path) {
  await expect(this.page).toHaveURL(new RegExp(`${escapeRegExp(path)}$`));
});

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

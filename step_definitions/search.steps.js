const { When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');
const { randomNonsenseSearchTerm } = require('../support/fixtures/testData');

When('kullanıcı {string} için arama yapar', async function (term) {
  this.lastSearchTerm = term;
  await this.homePage.search(term);
  this.currentPage = this.searchResultsPage;
});

When('kullanıcı rastgele üretilmiş anlamsız bir terim için arama yapar', async function () {
  const term = randomNonsenseSearchTerm();
  this.lastSearchTerm = term;
  await this.homePage.search(term);
  this.currentPage = this.searchResultsPage;
});

Then('arama sonuçlarının en az {int} ürün içerdiği doğrulanır', async function (minCount) {
  const count = await this.searchResultsPage.getResultCount();
  expect(count).toBeGreaterThanOrEqual(minCount);
});

Then('görüntülenen ürünlerin büyük çoğunluğunun {string} terimiyle ilişkili olduğu doğrulanır', async function (term) {
  const names = await this.searchResultsPage.getVisibleProductNames();
  expect(names.length).toBeGreaterThan(0);

  // Bazı sonuçlar (ör. hediye setleri) arama terimini başlıkta birebir geçirmeyebilir;
  // bu yüzden %100 yerine büyük çoğunluk (>= %70) eşleşmesini doğruluyoruz.
  const needle = term.toLocaleLowerCase('tr-TR');
  const matching = names.filter((name) => name.toLocaleLowerCase('tr-TR').includes(needle));
  const ratio = matching.length / names.length;

  expect(ratio).toBeGreaterThanOrEqual(0.7);
});

Then('görüntülenen ürünlerin hiçbirinin arama terimiyle ilişkili olmadığı doğrulanır', async function () {
  const names = await this.searchResultsPage.getVisibleProductNames();
  expect(names.length).toBeGreaterThan(0);

  const needle = this.lastSearchTerm.toLocaleLowerCase('tr-TR');
  for (const name of names) {
    expect(name.toLocaleLowerCase('tr-TR')).not.toContain(needle);
  }
});

const BasePage = require('./BasePage');

class HomePage extends BasePage {
  constructor(page) {
    super(page);
    this.locators = {
      'arama kutusu': '#txtSearchBox',
      'sepet linki': 'a[href="/cart"]',
      'hesabım linki': '#lnkMyAccount',
      'hesabım menü tetikleyicisi': 'cx-navigation-ui.accNavComponent.flyout',
      'çıkış yap linki': '#lnkSignOutNavNode',
    };
  }

  async open() {
    await this.gotoAndStabilize('/');
  }

  /**
   * Header'daki canlı arama kutusu yalnızca kısıtlı öneriler (kategori/marka) sunduğu için,
   * ham arama terimini doğrudan sonuç sayfası URL'sine giderek çalıştırıyoruz. Bu; anlamsız/
   * eşleşmesiz terimlerde de (öneri paneli boş kaldığında) deterministik biçimde çalışır.
   */
  async search(term) {
    await this.page.goto(`/search?text=${encodeURIComponent(term)}`);
  }

  async logout() {
    await this.locator('hesabım menü tetikleyicisi').hover();
    await this.locator('çıkış yap linki').click();
  }
}

module.exports = HomePage;

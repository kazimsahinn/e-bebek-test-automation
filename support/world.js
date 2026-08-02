const { setWorldConstructor, World } = require('@cucumber/cucumber');

const HomePage = require('../pages/HomePage');
const LoginPage = require('../pages/LoginPage');
const SearchResultsPage = require('../pages/SearchResultsPage');
const CartPage = require('../pages/CartPage');

class CustomWorld extends World {
  constructor(options) {
    super(options);

    /** Senaryo boyunca sepete eklenen ürünler: [{ href, name }] (ekleniş sırasına göre). */
    this.cartItems = [];
    /** Son çalıştırılan arama terimi (negatif arama senaryosunda kullanılır). */
    this.lastSearchTerm = null;
    /** Aktif giriş sekmesi ("telefon" | "eposta"), negatif login senaryosunda kullanılır. */
    this.loginIdentifierType = 'telefon';
    /** Senaryo sonunda hesap sepetinin temizlenip temizlenmeyeceğini belirler (bkz. hooks.js). */
    this.loggedIn = false;
  }

  /** Before hook, page oluşturulduktan hemen sonra çağrılır. */
  initPages() {
    this.homePage = new HomePage(this.page);
    this.loginPage = new LoginPage(this.page);
    this.searchResultsPage = new SearchResultsPage(this.page);
    this.cartPage = new CartPage(this.page);

    /** Generic "kullanıcı X sayfasındadır" step'inin kullandığı, isimle sayfa kayıt defteri. */
    this.pages = {
      'Ana Sayfa': this.homePage,
      Giriş: this.loginPage,
      Sepet: this.cartPage,
    };

    this.currentPage = this.homePage;
  }
}

setWorldConstructor(CustomWorld);

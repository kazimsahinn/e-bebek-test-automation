@smoke @auth
Feature: Giriş Yapma
  Kayıtlı bir kullanıcı olarak, hesabıma giriş yapıp kullanıcıya özel içerikleri
  görebilmek istiyorum.

  Scenario: Geçerli bilgilerle başarılı giriş
    Given kullanıcı "Giriş" sayfasındadır
    When kullanıcı geçerli hesap bilgileriyle giriş yapar
    Then hesaba özel "/my-account/wishlists" bağlantısının sayfada bulunduğu doğrulanır

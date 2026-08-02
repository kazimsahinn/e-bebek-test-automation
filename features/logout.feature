@regression @auth
Feature: Çıkış Yapma
  Giriş yapmış bir kullanıcı olarak, çıkış yaptığımda oturumumun gerçekten
  sonlandığından emin olmak istiyorum.

  Scenario: Çıkış sonrası oturumun sona erdiğinin doğrulanması
    Given kullanıcı "Giriş" sayfasındadır
    And kullanıcı geçerli hesap bilgileriyle giriş yapar
    When kullanıcı hesap menüsünden çıkış yapar
    Then hesaba özel "/my-account/wishlists" bağlantısının sayfada bulunmadığı doğrulanır
    When kullanıcı "/my-account/update-profile" adresine gitmeyi dener
    Then kullanıcı "/login" sayfasına yönlendirildiği doğrulanır

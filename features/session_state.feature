@regression @state @auth
Feature: Oturum Devamlılığı
  Misafir kullanıcı olarak sepetime eklediğim ürünlerin, giriş yaptıktan sonra da
  sepetimde kalmasını istiyorum.

  Scenario: Misafir sepeti, giriş yapıldıktan sonra korunur
    Given kullanıcı "Ana Sayfa" sayfasındadır
    When kullanıcı "biberon" için arama yapar
    And arama sonuçlarındaki 1. ürün sepete eklenir
    And kullanıcı "Sepet" sayfasındadır
    Then sepette 1 ürün olduğu doğrulanır
    When kullanıcı "Giriş" sayfasındadır
    And kullanıcı geçerli hesap bilgileriyle giriş yapar
    And kullanıcı "Sepet" sayfasındadır
    Then sepette 1 ürün olduğu doğrulanır

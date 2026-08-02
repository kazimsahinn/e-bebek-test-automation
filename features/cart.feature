@regression @cart
Feature: Sepet İş Akışı
  Misafir bir kullanıcı olarak, sepetimdeki ürün adetlerini ve içeriğini yönetip ara
  toplamın doğru hesaplandığından emin olmak istiyorum.

  Scenario: İki ürün eklenir, biri artırılır, diğeri silinir ve ara toplam doğrulanır
    Given kullanıcı "Ana Sayfa" sayfasındadır
    When kullanıcı "biberon" için arama yapar
    And arama sonuçlarındaki 1. ürün sepete eklenir
    And arama sonuçlarındaki 3. ürün sepete eklenir
    And kullanıcı "Sepet" sayfasındadır
    Then sepette 2 ürün olduğu doğrulanır
    When sepete eklenen 1. ürünün adedi artırılır
    And sepete eklenen 2. ürün sepetten silinir
    Then sepette 1 ürün olduğu doğrulanır
    And sepet ara toplamının doğru hesaplandığı doğrulanır

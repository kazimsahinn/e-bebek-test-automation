@smoke @regression
Feature: Ürün Arama
  Ziyaretçi olarak, aradığım ürünle ilgili sonuçları görebilmek istiyorum.

  Not: e-bebek.com'un canlı arama motoru anlamsız/eşleşmesiz terimlerde klasik bir "0 sonuç"
  mesajı göstermek yerine geniş bir katalog listesine (ilgisiz ürünler) düşüyor. Bu gerçek
  üretim davranışı olduğu için negatif senaryo, "sonuç boş" yerine "dönen sonuçlar arama
  terimiyle ilişkisiz" şeklinde doğrulanır. Detay için README > "Test Tasarım Kararları".

  Scenario: Sonuç dönen bir arama yapılır
    Given kullanıcı "Ana Sayfa" sayfasındadır
    When kullanıcı "biberon" için arama yapar
    Then arama sonuçlarının en az 1 ürün içerdiği doğrulanır
    And görüntülenen ürünlerin büyük çoğunluğunun "biberon" terimiyle ilişkili olduğu doğrulanır

  Scenario: Sonuç dönmeyen/anlamsız bir arama yapılır
    Given kullanıcı "Ana Sayfa" sayfasındadır
    When kullanıcı rastgele üretilmiş anlamsız bir terim için arama yapar
    Then görüntülenen ürünlerin hiçbirinin arama terimiyle ilişkili olmadığı doğrulanır

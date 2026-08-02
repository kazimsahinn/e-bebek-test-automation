@negative @auth @regression
Feature: Negatif Giriş Senaryoları
  Sistemin hatalı şifre, kayıtlı olmayan e-posta ve boş alan durumlarını doğru şekilde
  ele aldığını doğrulamak istiyorum.

  Not: e-bebek.com; kayıtlı olmayan bir telefon/e-posta girildiğinde klasik bir hata mesajı
  göstermek yerine kullanıcıyı doğrudan "Hesap Oluştur" (kayıt) akışına yönlendiriyor. Bu,
  gerçek üretim davranışıdır; bu yüzden ilgili satırda "beklenen metin" olarak kayıt formu
  başlığı doğrulanır. Detaylı açıklama için README > "Test Tasarım Kararları" bölümüne bakınız.

  Scenario Outline: Geçersiz giriş bilgileriyle giriş yapılamaz
    Given kullanıcı "Giriş" sayfasındadır
    And kullanıcı "<sekme>" sekmesini seçer
    When kullanıcı tanımlayıcı olarak "<tanımlayıcı>" girer ve devam eder
    And kullanıcı şifre olarak "<şifre>" girer ve giriş yapmayı dener
    Then "<beklenen_metin>" metninin görünür olduğu doğrulanır

    Examples:
      | sekme   | tanımlayıcı     | şifre           | beklenen_metin                                             |
      | Telefon | GECERLI_TELEFON | YanlisSifre123. | Kullanıcı adı veya parolanız hatalıdır                     |
      | E-posta | RASTGELE        | kullanılmayacak | Hesap Oluştur                                               |
      | Telefon |                 | kullanılmayacak | Lütfen 10 haneli olan geçerli bir telefon numarası giriniz. |

function common(profileName) {
  return [
    'features/**/*.feature',
    '--require',
    'support/**/*.js',
    '--require',
    'step_definitions/**/*.js',
    // Not: bazı Windows/PowerShell konsollarında Node'un stdout pipe'ı testin ürettiği
    // çıktıyı flush etmeden önce kapanabiliyor; bu da koşum aslında BAŞARIYLA
    // tamamlanmışken terminalde hiçbir sonuç görünmemesine yol açabilir (bkz. README >
    // "Bilinen Konsol Çıktısı Sorunu"). Bu yüzden özet sonucu, terminaldeki canlı
    // çıktıya ek olarak her zaman PROFİLE ÖZEL bir dosyaya da yazıyoruz (aynı isimli tek
    // bir dosya kullanılsaydı, "npm test" gibi birden fazla cucumber-js koşumu ardışık
    // çalıştıran script'lerde her koşum bir öncekinin sonucunu ezerdi).
    // scripts/run-tests.js, koşum(lar) bitince bunları reports/summary.txt'te birleştirir
    // — güvenilir, TEK bakılacak sonuç dosyası odur.
    '--format',
    'progress',
    '--format',
    'summary',
    '--format',
    `summary:reports/summary-${profileName}.txt`,
    '--format',
    'allure-cucumberjs/reporter',
    '--format-options',
    JSON.stringify({ resultsDir: 'reports/allure-results' }),
  ];
}

// Gerçek, canlı bir üretim sitesine karşı koşuyoruz; ara sıra gözlemlenen ağ/sunucu
// kaynaklı gecikmeler için tek bir yeniden deneme tanımlıyoruz. Paylaşılan tek hesap
// riskine karşı asıl önlem retry DEĞİL, aşağıdaki auth/non-auth ayrımıdır (bkz. README
// > "Test İzolasyonu" > Bilinen Sınırlama).
const retry = ['--retry', '1'];

/**
 * S1, S2, S5, S6 hepsi TEK bir paylaşılan gerçek e-bebek hesabına giriş yapıyor.
 * Bu senaryolar paralel (farklı worker'larda eşzamanlı) çalıştığında, aynı hesaba
 * çakışan giriş/çıkış işlemleri sunucu tarafında birbirini bozabiliyor (gözlemlenip
 * doğrulanmış, bkz. README). Bu yüzden @auth etiketli senaryoları kendi aralarında
 * SIRALI (--parallel 1) koşturuyoruz; hesaba dokunmayan senaryolar (@auth DEĞİL: S3, S4)
 * ise gerçek paralellik gereksinimini karşılamak üzere en az 2 worker ile koşar.
 */
function authSerial(name, extraTagExpression) {
  const tags = extraTagExpression ? `@auth and (${extraTagExpression})` : '@auth';
  return [...common(name), ...retry, '--tags', tags, '--parallel', '1'];
}

function nonAuthParallel(name, extraTagExpression) {
  const tags = extraTagExpression ? `(not @auth) and (${extraTagExpression})` : 'not @auth';
  return [...common(name), ...retry, '--tags', tags, '--parallel', '2'];
}

module.exports = {
  // "npm test" -> scripts/run-tests.js authAll nonAuthAll ile ikisi birden koşturulur.
  authAll: authSerial('authAll'),
  nonAuthAll: nonAuthParallel('nonAuthAll'),

  authSmoke: authSerial('authSmoke', '@smoke'),
  nonAuthSmoke: nonAuthParallel('nonAuthSmoke', '@smoke'),

  authRegression: authSerial('authRegression', '@regression'),
  nonAuthRegression: nonAuthParallel('nonAuthRegression', '@regression'),

  // Hata ayıklama / demo için: tüm suite tek worker'da, sıralı (yeniden deneme yok).
  serial: [...common('serial'), '--parallel', '1'],
};

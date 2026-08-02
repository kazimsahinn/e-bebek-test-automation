require('dotenv').config();

function required(name, fallback) {
  const value = process.env[name] ?? fallback;
  if (value === undefined || value === '') {
    throw new Error(
      `Zorunlu ortam değişkeni eksik: ${name}. Lütfen .env dosyasını .env.example'a göre oluşturun.`
    );
  }
  return value;
}

const config = {
  BASE_URL: required('BASE_URL', 'https://www.e-bebek.com'),
  TEST_USER_PHONE: required('TEST_USER_PHONE'),
  TEST_USER_PASSWORD: required('TEST_USER_PASSWORD'),
  HEADLESS: (process.env.HEADLESS ?? 'true') !== 'false',
  SLOW_MO: Number(process.env.SLOW_MO ?? 0),
};

module.exports = { config };

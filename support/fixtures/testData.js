/**
 * Senaryo içine gömülü sabit veri yerine, çalışma anında üretilen dinamik test verisi.
 */
function uniqueSuffix() {
  return `${Date.now()}${Math.floor(Math.random() * 10000)}`;
}

function randomUnregisteredEmail() {
  return `otomasyon.kayitsiz.${uniqueSuffix()}@example.com`;
}

function randomNonsenseSearchTerm() {
  return `hicbiryerdeolmayanurun${uniqueSuffix()}`;
}

module.exports = { randomUnregisteredEmail, randomNonsenseSearchTerm, uniqueSuffix };

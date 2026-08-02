const PRICE_PATTERN = /(\d{1,3}(?:\.\d{3})*|\d+),(\d{2})/;

/**
 * e-bebek fiyat metinlerini (ör. "1.699,98 TL", ya da "Ürünler Toplamı\n1.699,98 TL"
 * gibi bir etiketle birlikte gelen metinleri) sayıya çevirir.
 * Türkçe biçim: "." binlik ayraç, "," ondalık ayraç.
 */
function parsePrice(rawText) {
  if (typeof rawText !== 'string') {
    throw new TypeError(`parsePrice bir metin bekler, alınan: ${typeof rawText}`);
  }

  const match = rawText.match(PRICE_PATTERN);
  if (!match) {
    throw new Error(`Fiyat metni sayıya çevrilemedi: "${rawText}"`);
  }

  const cleaned = match[0].replace(/\./g, '').replace(',', '.');
  const value = Number.parseFloat(cleaned);
  if (Number.isNaN(value)) {
    throw new Error(`Fiyat metni sayıya çevrilemedi: "${rawText}"`);
  }
  return value;
}

/** İki parasal tutarı kuruş hassasiyetinde karşılaştırmak için kullanılır. */
function toCents(amount) {
  return Math.round(amount * 100);
}

module.exports = { parsePrice, toCents };

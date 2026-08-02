/**
 * Birden fazla cucumber-js profilini sırayla çalıştırır (platformdan bağımsız; npm
 * script'lerinde bash'e özgü "&&"/"&" gibi operatörlere gerek bırakmaz) ve her profilin
 * kendi özet dosyasını (reports/summary-<profil>.txt) tek bir reports/summary.txt'te
 * birleştirir — koşum bittiğinde bakılacak TEK, güvenilir sonuç dosyası budur.
 *
 * Kullanım: node scripts/run-tests.js <profil1> <profil2> ...
 *
 * Neden birden fazla profil? Bkz. cucumber.cjs ve README > "Test İzolasyonu" >
 * Bilinen Sınırlama: hesaba giriş yapan (@auth) senaryolar paylaşılan tek hesabı
 * koruyacak şekilde sıralı, diğerleri paralel koşturulur.
 */
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const profiles = process.argv.slice(2);

if (profiles.length === 0) {
  console.error('En az bir cucumber profili belirtilmeli, ör: node scripts/run-tests.js authAll nonAuthAll');
  process.exit(1);
}

const reportsDir = path.join(__dirname, '..', 'reports');
let exitCode = 0;

for (const profile of profiles) {
  console.log(`\n=== cucumber-js --profile ${profile} ===\n`);
  const result = spawnSync('npx', ['cucumber-js', '--profile', profile], {
    stdio: 'inherit',
    shell: true,
  });
  if ((result.status ?? 1) !== 0) {
    exitCode = 1;
  }
}

const combined = profiles
  .map((profile) => {
    const summaryPath = path.join(reportsDir, `summary-${profile}.txt`);
    const content = fs.existsSync(summaryPath)
      ? fs.readFileSync(summaryPath, 'utf-8')
      : '(bu profil için özet dosyası bulunamadı — koşum başlamadan mı çöktü?)\n';
    return `----- Profil: ${profile} -----\n${content}`;
  })
  .join('\n');

fs.writeFileSync(path.join(reportsDir, 'summary.txt'), combined, 'utf-8');
console.log(`\nBirleşik özet yazıldı: ${path.join(reportsDir, 'summary.txt')}`);

process.exit(exitCode);

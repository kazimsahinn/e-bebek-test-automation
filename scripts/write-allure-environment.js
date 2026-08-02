const fs = require('node:fs');
const path = require('node:path');
require('dotenv').config();

const resultsDir = path.join(__dirname, '..', 'reports', 'allure-results');
fs.mkdirSync(resultsDir, { recursive: true });

const lines = [
  `Base.URL=${process.env.BASE_URL ?? ''}`,
  `Browser=Chromium (Playwright)`,
  `Headless=${process.env.HEADLESS ?? 'true'}`,
  `Node.Version=${process.version}`,
  `OS=${process.platform} ${process.arch}`,
  `Run.Date=${new Date().toISOString()}`,
];

fs.writeFileSync(path.join(resultsDir, 'environment.properties'), `${lines.join('\n')}\n`, 'utf-8');

console.log(`Allure environment.properties yazıldı: ${resultsDir}`);

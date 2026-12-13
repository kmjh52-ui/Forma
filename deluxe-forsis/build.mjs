// 빌드: src/game.js + Pixelcore 엔진(vendor/pixelcore) → index.html 한 파일
//   node build.mjs          (esbuild 필요: npm i esbuild)
import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';
const out = await build({ entryPoints: ['src/game.js'], bundle: true, format: 'esm', minify: !process.env.DEV, write: false, target: 'es2022', legalComments: 'none', loader: { '.webp': 'dataurl' } });
const js = out.outputFiles[0].text.replace(/<\/script/g, '<\\/script');
const shell = readFileSync('src/shell.html', 'utf8');
const html = `${shell}<script type="module">\n/* 그래픽 엔진: pixelcore (MIT, © 2026 Shikhar) — vendor/pixelcore/LICENSE */\n${js}</script>\n</body>\n</html>\n`;
writeFileSync('index.html', html);
console.log('index.html', (html.length / 1024).toFixed(0) + ' KB');

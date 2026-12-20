#!/usr/bin/env node
/**
 * @file scripts/build-pages.mts
 * @description Exports the 100% static interactive Lumi Sectium Browser Shell to
 * `dist/pages/index.html` and `dist/pages/.nojekyll` for
 * `https://awesome-os.github.io/cap-sectium-browser/`.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderLumiShellHtml } from '../src/index.mts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'dist', 'pages');
mkdirSync(outDir, { recursive: true });

const html = renderLumiShellHtml({
  title: 'Sectium Browser — Lumi Shell',
  repoUrl: 'https://github.com/awesome-os/cap-sectium-browser',
});

writeFileSync(join(outDir, '.nojekyll'), '', 'utf8');
writeFileSync(join(outDir, 'index.html'), html, 'utf8');

console.log(
  JSON.stringify({
    ok: true,
    outDir,
    bytes: Buffer.byteLength(html, 'utf8'),
  }),
);

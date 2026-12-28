// Atualiza no service worker a VERSAO e o resumo de cada ficheiro publicado.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const PUBLICO = new URL('../public/', import.meta.url);
const SW = new URL('sw.js', PUBLICO);

export const ficheiros = readdirSync(fileURLToPath(PUBLICO), { recursive: true, withFileTypes: true })
  .filter((f) => f.isFile() && !f.name.startsWith('.') && f.name !== 'sw.js')
  .map((f) => relative(fileURLToPath(PUBLICO), join(f.parentPath, f.name)))
  .sort();

export function versaoEsperada() {
  const resumo = createHash('sha256');
  for (const f of ficheiros) resumo.update(f).update(readFileSync(new URL(f, PUBLICO)));
  return resumo.digest('hex').slice(0, 10);
}

export function resumosEsperados() {
  return Object.fromEntries(ficheiros.map((f) => [
    f === 'index.html' ? './' : f,
    createHash('sha256').update(readFileSync(new URL(f, PUBLICO))).digest('hex').slice(0, 16),
  ]));
}

if (process.argv[1] === import.meta.filename) {
  const sw = readFileSync(SW, 'utf8');
  const linhas = Object.entries(resumosEsperados()).map(([f, resumo]) => `  '${f}': '${resumo}',\n`).join('');
  writeFileSync(SW, sw
    .replace(/const VERSAO = '.*?'/, `const VERSAO = '${versaoEsperada()}'`)
    .replace(/const FICHEIROS = \{[\s\S]*?\};/, `const FICHEIROS = {\n${linhas}};`));
  console.log(`VERSAO ${versaoEsperada()}`);
}

/**
 * Verifica a sintaxe de todos os arquivos .js do projeto (node --check).
 *   npm run check
 */
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const raiz = path.join(__dirname, '..');
const ignorar = new Set(['node_modules', '.git', 'docs']);

function listar(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (ignorar.has(e.name)) return [];
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return listar(p);
    return e.name.endsWith('.js') ? [p] : [];
  });
}

const arquivos = listar(raiz);
let falhas = 0;
arquivos.forEach((arquivo) => {
  try {
    execFileSync(process.execPath, ['--check', arquivo], { stdio: 'pipe' });
  } catch (err) {
    falhas += 1;
    console.error(`✗ ${path.relative(raiz, arquivo)}\n${err.stderr.toString()}`);
  }
});
console.log(`${arquivos.length - falhas}/${arquivos.length} arquivos com sintaxe válida.`);
process.exitCode = falhas ? 1 : 0;

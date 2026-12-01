// Gera a pasta dist/ com os arquivos publicáveis (usada pelo deploy no GitHub Pages).
import { cp, mkdir, rm, readdir, readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const entries = ["index.html", "404.html", "assets", "pages", "docs"];

await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });
for (const entry of entries) {
  await cp(path.join(root, entry), path.join(dist, entry), { recursive: true });
}

// Cache busting: o GitHub Pages deixa o navegador guardar CSS/JS por 10 minutos. Sem versão na URL,
// o HTML novo pode ser exibido com o CSS antigo. A versão muda sempre que algum CSS ou JS muda.
const files = (await readdir(dist, { recursive: true })).sort().map((file) => path.join(dist, file));
const hash = createHash("sha256");
for (const file of files.filter((f) => /\.(css|js)$/.test(f))) {
  // Ignora diferenças de fim de linha entre sistemas operacionais.
  hash.update((await readFile(file, "utf8")).replace(/\r\n/g, "\n"));
}
const version = hash.digest("hex").slice(0, 10);

const rewrite = async (file, pattern) => {
  const source = await readFile(file, "utf8");
  await writeFile(file, source.replace(pattern, `$1?v=${version}$2`));
};
for (const file of files) {
  // HTML: somente CSS e JS locais (URLs com "https:" ficam de fora).
  if (file.endsWith(".html")) await rewrite(file, /((?:href|src)="(?![a-z]+:)[^"?#]+\.(?:css|js))(")/g);
  // JS: imports relativos entre módulos.
  if (file.endsWith(".js")) await rewrite(file, /(from\s+"\.[^"?]+\.js)(")/g);
}

console.log(`Build concluído (versão ${version}): ${entries.join(", ")} → dist/`);

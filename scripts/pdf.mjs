// Gera docs/termo-responsabilidade-usuario.pdf a partir de pages/documentos.html,
// usando o Edge ou o Chrome instalado (defina CHROME_PATH para outro local).
import { spawn, spawnSync } from "node:child_process";
import { existsSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const output = path.join(root, "docs", "termo-responsabilidade-usuario.pdf");
const browser = [
  process.env.CHROME_PATH,
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].find((p) => p && existsSync(p));

if (!browser) {
  console.error("Navegador não encontrado. Defina CHROME_PATH.");
  process.exit(1);
}

const port = 8199;
const server = spawn(process.execPath, [path.join(root, "scripts", "serve.mjs")], {
  env: { ...process.env, PORT: String(port) },
  stdio: ["ignore", "pipe", "inherit"],
});

server.stdout.once("data", () => {
  const result = spawnSync(browser, [
    "--headless", "--disable-gpu", "--no-pdf-header-footer", "--virtual-time-budget=10000",
    `--print-to-pdf=${output}`, `http://localhost:${port}/pages/documentos.html`,
  ], { timeout: 60000 });
  server.kill();
  if (result.status !== 0 || !existsSync(output)) {
    console.error("Falha ao gerar o PDF.");
    process.exit(1);
  }
  console.log(`PDF gerado (${Math.round(statSync(output).size / 1024)} KB): docs/${path.basename(output)}`);
});

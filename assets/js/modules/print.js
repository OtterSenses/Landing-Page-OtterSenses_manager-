/** Botão "Imprimir" da página de documentos. */
export function initPrintButton() {
  document.getElementById("printDoc")?.addEventListener("click", () => window.print());
}

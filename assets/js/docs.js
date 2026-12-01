/* OtterSenses Manager — página de documentos */
import { initFooterYear } from "./modules/footer.js";
import { initDocsToc } from "./modules/docs-toc.js";
import { initPrintButton } from "./modules/print.js";

window.__osReady = true;

initFooterYear();
initDocsToc();
initPrintButton();

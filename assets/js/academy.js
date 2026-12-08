/* OtterSenses — página da Academy */
import { initFooterYear } from "./modules/footer.js";

/** Endereço do futuro site da Academy. Preencha quando ele for publicado. */
const ACADEMY_URL = "";

window.__osReady = true;
initFooterYear();

document.querySelector("[data-academy-link]")?.addEventListener("click", () => {
  if (ACADEMY_URL) window.location.assign(ACADEMY_URL);
  else document.querySelector("[data-academy-note]").textContent = "O site da Academy ainda não foi publicado. Em breve o link estará ativo.";
});

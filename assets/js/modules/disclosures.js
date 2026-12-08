/** Conteúdos que abrem ao clicar: etapas do fluxo, partes do dispositivo e recursos. */
function exclusive(buttons, containerOf, onSelect) {
  const select = (chosen) => {
    buttons.forEach((button) => {
      const active = button === chosen;
      button.setAttribute("aria-expanded", String(active));
      containerOf(button).classList.toggle("active", active);
    });
    onSelect?.(chosen);
  };
  buttons.forEach((button) => button.addEventListener("click", () => select(button)));
  return select;
}

export function initDisclosures() {
  exclusive([...document.querySelectorAll(".flow-toggle")], (b) => b.closest(".flow-step"));

  const parts = [...document.querySelectorAll("[data-part]")];
  const spots = [...document.querySelectorAll("[data-spot]")];
  const select = exclusive(parts, (b) => b.closest(".device-part"), (chosen) => {
    spots.forEach((spot) => spot.classList.toggle("active", spot.dataset.spot === chosen?.dataset.part));
  });
  spots.forEach((spot) => spot.addEventListener("click", () => select(parts.find((p) => p.dataset.part === spot.dataset.spot))));

  document.querySelectorAll(".more-btn").forEach((button) => {
    button.addEventListener("click", () => {
      const open = button.getAttribute("aria-expanded") !== "true";
      button.setAttribute("aria-expanded", String(open));
      button.closest(".feature-card").classList.toggle("active", open);
      button.querySelector("span").textContent = open ? "Mostrar menos" : "Saiba mais";
    });
  });
}

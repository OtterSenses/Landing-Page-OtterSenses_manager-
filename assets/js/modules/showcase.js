/** Topo: carrossel e painel interativo dos viveiros (todos os dados são simulados). */
const SLIDE_MS = 6000; // mesma duração de .showcase-progress em interactive.css
const TICK_MS = 2500;
const LOW_O2 = 4;
const format = (value) => value.toFixed(1).replace(".", ",");

function initPanel(root) {
  const cards = [...root.querySelectorAll("[data-tank]")];
  if (!cards.length) return;
  const read = (name) => root.querySelector(`[data-read="${name}"]`);
  const line = root.querySelector(".chart-line");
  const area = root.querySelector(".chart-area");

  const tanks = cards.map((card) => {
    const base = Number(card.dataset.o2);
    const history = Array.from({ length: 24 }, (_, i) => base + Math.sin(i / 3.5) * 0.7 + (23 - i) * 0.02);
    history[23] = base;
    return { card, base, history, ph: Number(card.dataset.ph), temp: Number(card.dataset.temp) };
  });
  let selected = tanks[0];

  const draw = () => {
    tanks.forEach(({ card, history }) => {
      const o2 = history.at(-1);
      card.querySelector(".tank-fill").style.height = `${o2 * 10}%`;
      card.querySelector(".tank-value").textContent = format(o2);
      card.classList.toggle("warn", o2 < LOW_O2);
    });
    const o2 = selected.history.at(-1);
    const low = o2 < LOW_O2;
    const name = selected.card.dataset.tank;
    read("o2").textContent = format(o2);
    read("ph").textContent = format(selected.ph);
    read("temp").textContent = format(selected.temp);
    read("name").textContent = name;
    const message = low ? `Atenção: oxigênio baixo no ${name}. Verifique a aeração.` : `${name} dentro da faixa simulada.`;
    if (read("status").textContent !== message) read("status").textContent = message;
    read("status").classList.toggle("warn", low);

    const points = selected.history.map((v, i) => `${((i / 23) * 300).toFixed(1)},${(70 - (v - 2) * 11).toFixed(1)}`);
    line.setAttribute("d", `M${points.join("L")}`);
    area.setAttribute("d", `M0,70L${points.join("L")}L300,70Z`);
  };

  cards.forEach((card, i) => card.addEventListener("click", () => {
    selected = tanks[i];
    cards.forEach((other) => other.setAttribute("aria-pressed", String(other === card)));
    draw();
  }));

  requestAnimationFrame(draw);
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  setInterval(() => {
    if (document.hidden) return;
    tanks.forEach((tank) => {
      tank.history.push(tank.base + (Math.random() - 0.5) * 0.4);
      tank.history.shift();
    });
    draw();
  }, TICK_MS);
}

export function initShowcase() {
  const root = document.querySelector("[data-carousel]");
  if (!root) return;
  initPanel(root);

  const track = root.querySelector(".showcase-track");
  const slides = [...track.children];
  const dots = root.querySelector("[data-dots]");
  const play = root.querySelector("[data-play]");
  let index = 0;
  let playing = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let held = false;
  let timer = null;

  const buttons = slides.map((slide, i) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.textContent = slide.dataset.tab ?? slide.getAttribute("aria-label").replace(" de monitoramento", "");
    dot.setAttribute("aria-label", `Ir para: ${slide.getAttribute("aria-label")}`);
    dot.addEventListener("click", () => go(i));
    dots.append(dot);
    return dot;
  });

  const bar = root.querySelector(".showcase-progress span");
  const schedule = () => {
    clearTimeout(timer);
    bar.classList.remove("running");
    if (playing && !held) {
      void bar.offsetWidth; // reinicia a animação
      bar.classList.add("running");
    }
    if (playing && !held) timer = setTimeout(() => (document.hidden ? schedule() : go(index + 1)), SLIDE_MS);
  };

  function go(next) {
    index = (next + slides.length) % slides.length;
    track.style.transform = `translateX(-${index * 100}%)`;
    slides.forEach((slide, i) => { slide.inert = i !== index; slide.classList.toggle("current", i === index); });
    buttons.forEach((dot, i) => dot.setAttribute("aria-current", String(i === index)));
    schedule();
  }

  const setPlaying = (value) => {
    playing = value;
    play.setAttribute("aria-label", value ? "Pausar apresentação" : "Iniciar apresentação");
    play.firstElementChild.className = `bi bi-${value ? "pause" : "play"}-fill`;
    schedule();
  };

  root.querySelector("[data-prev]").addEventListener("click", () => go(index - 1));
  root.querySelector("[data-next]").addEventListener("click", () => go(index + 1));
  play.addEventListener("click", () => setPlaying(!playing));
  // Quem escolhe um viveiro quer ler com calma: a passagem automática para.
  root.querySelectorAll("[data-tank]").forEach((card) => card.addEventListener("click", () => setPlaying(false)));

  root.addEventListener("pointerenter", () => { held = true; schedule(); });
  root.addEventListener("pointerleave", () => { held = false; schedule(); });
  root.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") go(index - 1);
    if (event.key === "ArrowRight") go(index + 1);
  });

  let startX = null;
  track.addEventListener("touchstart", (e) => { startX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener("touchend", (e) => {
    const delta = e.changedTouches[0].clientX - startX;
    if (Math.abs(delta) > 50) go(index + (delta < 0 ? 1 : -1));
  });

  setPlaying(playing);
  go(0);
}

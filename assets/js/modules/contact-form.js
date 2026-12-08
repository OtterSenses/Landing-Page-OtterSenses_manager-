/** Formulário de contato: validação por campo, contador e botões de plano. */

/**
 * Ponto de integração com o back-end.
 * Ainda não existe endpoint: a função apenas simula o envio. Para enviar de verdade,
 * troque o corpo por um fetch() ao serviço escolhido e lance um erro se a resposta falhar.
 * @param {Record<string, string>} _data
 */
async function submitContact(_data) {
  await new Promise((resolve) => setTimeout(resolve, 600));
}

const onlyDigits = (value) => value.replace(/\D/g, "");

/** Aceita um e-mail ou um telefone com DDD (10 ou 11 dígitos). */
function isEmailOrPhone(value) {
  const text = value.trim();
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) return true;
  const digits = onlyDigits(text);
  return /^[\d\s()+-]+$/.test(text) && digits.length >= 10 && digits.length <= 13;
}

export function initContactForm() {
  const form = document.getElementById("contactForm");
  if (!form) return;

  const status = document.getElementById("formStatus");
  const submit = form.querySelector('[type="submit"]');
  const spinner = submit.querySelector(".spinner-border");
  const label = submit.querySelector("[data-label]");
  const reply = form.elements.retorno;
  const message = form.elements.mensagem;
  const counter = form.querySelector("[data-counter]");

  const validateField = (field) => {
    if (field === reply) {
      reply.setCustomValidity(!reply.value || isEmailOrPhone(reply.value) ? "" : "Contato inválido");
    }
    const valid = field.checkValidity();
    const hasValue = field.type === "checkbox" ? field.checked : field.value.trim() !== "";
    field.classList.toggle("is-invalid", !valid);
    field.classList.toggle("is-valid", valid && hasValue && field.required);
    field.setAttribute("aria-invalid", String(!valid));
    return valid;
  };

  const fields = [...form.elements].filter((el) => el.willValidate);

  // Valida cada campo ao sair dele e, depois de tocado, a cada alteração.
  fields.forEach((field) => {
    field.addEventListener("blur", () => { field.dataset.touched = "1"; validateField(field); });
    const live = () => { if (field.dataset.touched) validateField(field); };
    field.addEventListener("input", live);
    field.addEventListener("change", live);
  });

  message.addEventListener("input", () => { counter.textContent = String(message.value.length); });

  // O plano vem do botão "Quero este plano": campo oculto + aviso visível.
  const planField = form.elements.plano;
  const planNote = document.getElementById("planoSelecionado");
  const setPlan = (plan) => {
    planField.value = plan;
    planNote.textContent = plan ? `Plano selecionado: ${plan}` : "";
  };
  document.querySelectorAll("[data-plan]").forEach((button) => {
    button.addEventListener("click", () => setPlan(button.dataset.plan));
  });

  const setStatus = (text, kind) => {
    status.innerHTML = "";
    if (!text) return;
    const box = document.createElement("div");
    box.className = `alert alert-${kind} mb-0`;
    box.textContent = text;
    status.append(box);
  };

  const setBusy = (busy) => {
    submit.disabled = busy;
    spinner.classList.toggle("d-none", !busy);
    label.textContent = busy ? "Enviando…" : "Enviar";
  };

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    setStatus("");

    const results = fields.map((field) => { field.dataset.touched = "1"; return validateField(field); });
    if (results.includes(false)) {
      form.querySelector(".is-invalid")?.focus();
      return;
    }

    setBusy(true);
    try {
      await submitContact(Object.fromEntries(new FormData(form)));
      form.reset();
      fields.forEach((field) => {
        delete field.dataset.touched;
        field.classList.remove("is-valid", "is-invalid");
        field.removeAttribute("aria-invalid");
      });
      setPlan("");
      counter.textContent = "0";
      setStatus("Formulário em demonstração: seus dados não foram enviados nem armazenados.", "info");
    } catch {
      setStatus("Não foi possível enviar agora. Tente novamente em instantes.", "danger");
    } finally {
      setBusy(false);
    }
  });
}

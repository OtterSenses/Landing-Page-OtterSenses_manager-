/** Vídeo em pop-up (<dialog>). O player só é carregado ao clicar e é removido ao fechar. */
function youtubeId(url) {
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/);
  return match ? match[1] : null;
}

function createPlayer(url) {
  if (!url) {
    const notice = document.createElement("p");
    notice.textContent = "Vídeo em breve.";
    return notice;
  }
  const id = youtubeId(url);
  if (id) {
    const frame = document.createElement("iframe");
    frame.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
    frame.title = "Vídeo: como funciona";
    frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    frame.allowFullscreen = true;
    return frame;
  }
  const video = document.createElement("video");
  video.src = url;
  video.controls = true;
  video.autoplay = true;
  video.playsInline = true;
  return video;
}

export function initVideoPopup() {
  const dialog = document.getElementById("videoPopup");
  const triggers = document.querySelectorAll("[data-video]");
  if (!dialog || typeof dialog.showModal !== "function") return;

  const frame = dialog.querySelector("[data-frame]");
  let opener = null;

  triggers.forEach((trigger) => {
    trigger.addEventListener("click", () => {
      opener = trigger;
      frame.replaceChildren(createPlayer(trigger.dataset.video.trim()));
      dialog.showModal();
    });
  });

  dialog.querySelector("[data-close]").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => {
    frame.replaceChildren();
    opener?.focus();
  });
}

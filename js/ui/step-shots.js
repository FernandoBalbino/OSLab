(function createStepShots(global) {
  "use strict";
  // Mostra os prints de passo a passo (miniaturas no robô) e abre a imagem ampliada ao clicar.
  // Se um print ainda não existe, a miniatura some sozinha (não fica ícone quebrado).
  const doc = global.document;
  doc.addEventListener("error", (event) => {
    const img = event.target;
    if (img && img.tagName === "IMG" && img.hasAttribute("data-step-img")) img.style.display = "none";
  }, true);
  doc.addEventListener("click", (event) => {
    const img = event.target.closest && event.target.closest("[data-step-img]");
    if (!img) return;
    const overlay = doc.createElement("div");
    overlay.className = "step-shot-overlay";
    const big = doc.createElement("img");
    big.src = img.getAttribute("data-step-img");
    big.alt = "Imagem do passo ampliada";
    const close = doc.createElement("button");
    close.type = "button"; close.setAttribute("aria-label", "Fechar"); close.textContent = "×";
    overlay.append(big, close);
    overlay.addEventListener("click", () => overlay.remove());
    doc.body.appendChild(overlay);
  });
})(window);

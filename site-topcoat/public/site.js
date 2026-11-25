document.addEventListener("click", async (event) => {
  const button = event.target.closest("button");
  if (!button || !button.textContent.includes("Copiar código")) return;

  const code = button.closest("figure")?.querySelector("pre code");
  if (!code) return;

  try {
    await navigator.clipboard.writeText(code.innerText);
    button.dataset.originalLabel ??= button.textContent.trim();
    button.textContent = "Copiado!";
    window.setTimeout(() => {
      button.textContent = button.dataset.originalLabel;
    }, 1600);
  } catch {
    button.textContent = "Selecione o código para copiar";
  }
});

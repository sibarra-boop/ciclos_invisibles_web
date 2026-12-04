const storageKey = "ciclos-invisibles:tabues:reflections:v1";
const trigger = document.querySelector(".tabues-reflection-trigger");
const dialog = document.querySelector("#tabues-reflection");
const closeButton = dialog?.querySelector(".feelings-modal__close");
const input = dialog?.querySelector(".tabues-reflection__input");
const form = dialog?.querySelector("#tabues-reflection-form");
const reflectionStatus = form?.querySelector(".tabues-reflection__status");

if (
  !(trigger instanceof HTMLButtonElement) ||
  !(dialog instanceof HTMLDialogElement) ||
  !(closeButton instanceof HTMLButtonElement) ||
  !(input instanceof HTMLTextAreaElement) ||
  !(form instanceof HTMLFormElement) ||
  !(reflectionStatus instanceof HTMLParagraphElement)
) {
  throw new Error("No se pudo inicializar el espacio de reflexión de Tabúes.");
}

function isStoredReflection(value) {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof value.id === "string" &&
    typeof value.text === "string" &&
    typeof value.createdAt === "number"
  );
}

function readStoredReflections() {
  const saved = window.localStorage.getItem(storageKey);
  if (saved === null) return [];

  const parsed = JSON.parse(saved);
  if (!Array.isArray(parsed) || !parsed.every(isStoredReflection)) {
    throw new Error("El archivo local de reflexiones tiene un formato no válido.");
  }
  return parsed;
}

trigger.addEventListener("click", () => {
  dialog.showModal();
  input.focus();
});
closeButton.addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = input.value.trim();

  if (!text) {
    input.setCustomValidity("Escribe tu reflexión antes de subirla.");
    input.reportValidity();
    input.setCustomValidity("");
    return;
  }

  try {
    const reflections = readStoredReflections();
    reflections.push({
      id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`,
      text,
      createdAt: Date.now(),
    });
    window.localStorage.setItem(storageKey, JSON.stringify(reflections));
    window.location.assign("/externos/tabues/archivo/");
  } catch (error) {
    console.error("No se pudo guardar la reflexión en el archivo local:", error);
    reflectionStatus.textContent = "No se pudo guardar en este navegador. Intenta de nuevo.";
  }
});

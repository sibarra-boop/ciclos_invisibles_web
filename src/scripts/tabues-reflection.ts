interface StoredReflection {
  id: string;
  text: string;
  createdAt: number;
}

const storageKey = "ciclos-invisibles:tabues:reflections:v1";
const trigger = document.querySelector<HTMLButtonElement>(".tabues-reflection-trigger");
const dialog = document.querySelector<HTMLDialogElement>("#tabues-reflection");
const closeButton = dialog?.querySelector<HTMLButtonElement>(".feelings-modal__close");
const input = dialog?.querySelector<HTMLTextAreaElement>(".tabues-reflection__input");
const form = dialog?.querySelector<HTMLFormElement>("#tabues-reflection-form");
const status = form?.querySelector<HTMLParagraphElement>(".tabues-reflection__status");

if (!trigger || !dialog || !closeButton || !input || !form || !status) {
  throw new Error("No se pudo inicializar el espacio de reflexión de Tabúes.");
}

function isStoredReflection(value: unknown): value is StoredReflection {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    typeof value.id === "string" &&
    "text" in value &&
    typeof value.text === "string" &&
    "createdAt" in value &&
    typeof value.createdAt === "number"
  );
}

function readStoredReflections(): StoredReflection[] {
  const saved = window.localStorage.getItem(storageKey);
  if (saved === null) return [];

  const parsed: unknown = JSON.parse(saved);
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
    const baseUrl = import.meta.env.BASE_URL.replace(/\/$/, "");
    window.location.assign(`${baseUrl}/externos/tabues/archivo/`);
  } catch (error) {
    console.error("No se pudo guardar la reflexión en el archivo local:", error);
    status.textContent = "No se pudo guardar en este navegador. Intenta de nuevo.";
  }
});

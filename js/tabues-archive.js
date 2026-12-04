const storageKey = "ciclos-invisibles:tabues:reflections:v1";
const displayDuration = 30_000;
const entryDuration = 620;
const entryStagger = 120;
const exitDuration = 480;
const list = document.querySelector("#tabues-archive-list");
const empty = document.querySelector("#tabues-archive-empty");
const status = document.querySelector("#tabues-archive-status");

if (
  !(list instanceof HTMLUListElement) ||
  !(empty instanceof HTMLParagraphElement) ||
  !(status instanceof HTMLParagraphElement)
) {
  throw new Error("No se pudo inicializar el archivo de reflexiones de Tabúes.");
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

try {
  const reflections = readStoredReflections().sort((a, b) => b.createdAt - a.createdAt);
  empty.hidden = reflections.length > 0;

  reflections.forEach((reflection, index) => {
    const item = document.createElement("li");
    const delay = index * entryStagger;
    item.className = "tabues-archive__item";
    item.textContent = reflection.text;
    item.style.animationDelay = `${delay}ms`;
    list.append(item);

    window.setTimeout(() => {
      item.style.animationDelay = "0ms";
      item.classList.add("is-leaving");
      window.setTimeout(() => {
        item.remove();
        if (list.childElementCount === 0) {
          empty.textContent =
            "Las reflexiones siguen guardadas en este navegador y volverán a mostrarse al entrar nuevamente al archivo.";
          empty.hidden = false;
        }
      }, exitDuration);
    }, delay + entryDuration + displayDuration);
  });
} catch (error) {
  console.error("No se pudieron cargar las reflexiones del archivo local:", error);
  empty.hidden = true;
  status.textContent = "No se pudieron cargar las reflexiones guardadas en este navegador.";
}

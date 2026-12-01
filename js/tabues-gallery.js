const tabuStatements = [
  "Tabú: «Ya eres toda una mujercita». Realidad: La menstruación no dicta qué es ser mujer ni define mi identidad de género.",
  "Tabú: «No es un tema para hablar en público». Realidad: El silencio mantiene los tabúes; hablarlo permite crear espacios más justos y respetuosos.",
  "Tabú: «Aguántate, todas pasamos por eso». Realidad: Que sea común no significa que deba soportar dolor intenso sin ayuda o atención.",
  "Tabú: «Cómprate tus productos, es tu problema». Realidad: Los productos menstruales son una necesidad básica, y acompañar también implica compartir recursos cuando alguien los necesita.",
  "Tabú: «Que no se note que estás menstruando». Realidad: No debería tener que esconder un proceso natural para evitar burlas o incomodidad.",
];

const scene = document.querySelector(".tabues-scene");
const art = scene?.querySelector(".tabues-art");
const status = scene?.querySelector(".tabues-gallery-status");
const arrows = scene?.querySelectorAll(".tabues-arrow");

if (
  !(scene instanceof HTMLElement) ||
  !(art instanceof HTMLObjectElement) ||
  !(status instanceof HTMLElement) ||
  arrows?.length !== 2
) {
  throw new Error("No se pudo inicializar la galería de Tabúes.");
}

const tabuAssets = JSON.parse(scene.dataset.tabuAssets ?? "null");
if (!Array.isArray(tabuAssets) || tabuAssets.length !== tabuStatements.length * 2 || !tabuAssets.every((path) => typeof path === "string")) {
  throw new Error("La galería de Tabúes necesita diez rutas SVG válidas.");
}

const tabuSlides = tabuStatements.flatMap((description, index) => [
  { src: tabuAssets[index * 2], description },
  { src: tabuAssets[index * 2 + 1], description },
]);

let isChanging = false;
const fadeDuration = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 240;

function wait(duration) {
  return new Promise((resolve) => window.setTimeout(resolve, duration));
}

function loadSvg(object, src) {
  return new Promise((resolve, reject) => {
    const cleanup = () => {
      object.removeEventListener("load", handleLoad);
      object.removeEventListener("error", handleError);
    };
    const handleLoad = () => {
      cleanup();
      resolve();
    };
    const handleError = () => {
      cleanup();
      reject(new Error(`No se pudo cargar ${src}`));
    };

    object.addEventListener("load", handleLoad, { once: true });
    object.addEventListener("error", handleError, { once: true });
    object.data = src;
  });
}

async function showRandomTabu() {
  if (isChanging) {
    return;
  }

  const currentPath = new URL(art.data, document.baseURI).pathname;
  const options = tabuSlides.filter((slide) => new URL(slide.src, document.baseURI).pathname !== currentPath);
  const nextSlide = options[Math.floor(Math.random() * options.length)];

  if (!nextSlide) {
    throw new Error("No hay más tabúes disponibles para mostrar.");
  }

  isChanging = true;
  arrows.forEach((arrow) => {
    arrow.disabled = true;
  });
  scene.dataset.galleryChanging = "true";

  try {
    await wait(fadeDuration);

    try {
      const nextImage = new Image();
      nextImage.src = nextSlide.src;
      await nextImage.decode();
      await loadSvg(art, nextSlide.src);
    } catch (error) {
      status.textContent = "No se pudo cargar el siguiente tabú.";
      throw error;
    }

    art.setAttribute("aria-label", nextSlide.description);
    status.textContent = nextSlide.description;
  } finally {
    delete scene.dataset.galleryChanging;
    arrows.forEach((arrow) => {
      arrow.disabled = false;
    });
    isChanging = false;
  }
}

arrows.forEach((arrow) => {
  arrow.addEventListener("click", showRandomTabu);
});

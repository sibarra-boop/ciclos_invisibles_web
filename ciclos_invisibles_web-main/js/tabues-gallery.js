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
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/*
 * Cambio de slide con dirección.
 * Anterior: el activo sale hacia x -30 y el nuevo entra desde x 30.
 * Siguiente: al revés, el activo sale hacia x 30 y el nuevo entra desde x -30.
 */
const SLIDE_OFFSET = 30;
const exitTiming = { duration: reduceMotion ? 0 : 550, easing: "cubic-bezier(0.55, 0, 0.75, 0.25)", fill: "forwards" };
const enterTiming = { duration: reduceMotion ? 0 : 750, easing: "cubic-bezier(0.2, 0.7, 0.3, 1)", fill: "forwards" };

function slideOut(direction) {
  const x = direction === "previous" ? -SLIDE_OFFSET : SLIDE_OFFSET;
  return art.animate(
    [
      { opacity: 1, transform: "translateX(0)" },
      { opacity: 0, transform: `translateX(${x}px)` },
    ],
    exitTiming,
  );
}

function slideIn(direction) {
  const x = direction === "previous" ? SLIDE_OFFSET : -SLIDE_OFFSET;
  return art.animate(
    [
      { opacity: 0, transform: `translateX(${x}px)` },
      { opacity: 1, transform: "translateX(0)" },
    ],
    enterTiming,
  );
}

async function preloadSvg(src) {
  const image = new Image();
  image.src = src;
  await image.decode();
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

async function showRandomTabu(direction) {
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

  // La salida y la descarga del siguiente SVG corren al mismo tiempo.
  const exit = slideOut(direction);

  try {
    try {
      await Promise.all([exit.finished, preloadSvg(nextSlide.src)]);
      await loadSvg(art, nextSlide.src);
    } catch (error) {
      status.textContent = "No se pudo cargar el siguiente tabú.";
      throw error;
    }

    art.setAttribute("aria-label", nextSlide.description);
    status.textContent = nextSlide.description;
  } finally {
    // Entra el nuevo (o regresa el actual si falló la carga).
    const enter = slideIn(direction);
    exit.cancel();
    await enter.finished;
    enter.cancel();

    arrows.forEach((arrow) => {
      arrow.disabled = false;
    });
    isChanging = false;
  }
}

arrows.forEach((arrow) => {
  const direction = arrow.classList.contains("tabues-arrow--previous") ? "previous" : "next";
  arrow.addEventListener("click", () => showRandomTabu(direction));
});

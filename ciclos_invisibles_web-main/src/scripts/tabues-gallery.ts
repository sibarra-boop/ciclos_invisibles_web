/*
 * Galería de la página Tabúes.
 *
 * Los diez SVG llegan inline en <template class="tabues-slide"> (ver la página);
 * aquí sólo se intercambia el SVG visible dentro de .tabues-art, sin cargar nada por red.
 *
 * Estado en reposo: el slide activo siempre en opacity 1 y x 0.
 * Al cambiar, según la flecha:
 *   Anterior  → el activo sale hacia x -30 y el nuevo entra desde x 30.
 *   Siguiente → el activo sale hacia x 30 y el nuevo entra desde x -30.
 */

const tabuStatements = [
  "Tabú: «Ya eres toda una mujercita». Realidad: La menstruación no dicta qué es ser mujer ni define mi identidad de género.",
  "Tabú: «No es un tema para hablar en público». Realidad: El silencio mantiene los tabúes; hablarlo permite crear espacios más justos y respetuosos.",
  "Tabú: «Aguántate, todas pasamos por eso». Realidad: Que sea común no significa que deba soportar dolor intenso sin ayuda o atención.",
  "Tabú: «Cómprate tus productos, es tu problema». Realidad: Los productos menstruales son una necesidad básica, y acompañar también implica compartir recursos cuando alguien los necesita.",
  "Tabú: «Que no se note que estás menstruando». Realidad: No debería tener que esconder un proceso natural para evitar burlas o incomodidad.",
];

type Direction = "previous" | "next";

const SLIDE_OFFSET = 30;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const exitTiming: KeyframeAnimationOptions = {
  duration: reduceMotion ? 0 : 550,
  easing: "cubic-bezier(0.55, 0, 0.75, 0.25)",
  fill: "forwards",
};
const enterTiming: KeyframeAnimationOptions = {
  duration: reduceMotion ? 0 : 750,
  easing: "cubic-bezier(0.2, 0.7, 0.3, 1)",
  fill: "forwards",
};

const scene = document.querySelector<HTMLElement>(".tabues-scene");
const art = scene?.querySelector<HTMLElement>(".tabues-art");
const status = scene?.querySelector<HTMLElement>(".tabues-gallery-status");
const arrows = Array.from(scene?.querySelectorAll<HTMLButtonElement>(".tabues-arrow") ?? []);
const templates = Array.from(scene?.querySelectorAll<HTMLTemplateElement>("template.tabues-slide") ?? []);

if (scene && art && status && arrows.length === 2 && templates.length === tabuStatements.length * 2) {
  // Orden de los templates: interno1, externo1, interno2, externo2, …
  const slides = templates.map((template, index) => ({
    template,
    description: tabuStatements[Math.floor(index / 2)],
  }));

  let current = 0;
  let isChanging = false;

  const show = (index: number) => {
    const slide = slides[index];
    art.replaceChildren(slide.template.content.cloneNode(true));
    art.setAttribute("aria-label", slide.description);
    status.textContent = slide.description;
    current = index;
  };

  const randomOther = () => {
    const offset = 1 + Math.floor(Math.random() * (slides.length - 1));
    return (current + offset) % slides.length;
  };

  const change = async (direction: Direction) => {
    if (isChanging) return;
    isChanging = true;
    arrows.forEach((arrow) => (arrow.disabled = true));

    const exitX = direction === "previous" ? -SLIDE_OFFSET : SLIDE_OFFSET;
    const enterX = -exitX;

    try {
      const exit = art.animate(
        [
          { opacity: 1, transform: "translateX(0)" },
          { opacity: 0, transform: `translateX(${exitX}px)` },
        ],
        exitTiming,
      );
      await exit.finished;

      show(randomOther());

      const enter = art.animate(
        [
          { opacity: 0, transform: `translateX(${enterX}px)` },
          { opacity: 1, transform: "translateX(0)" },
        ],
        enterTiming,
      );
      exit.cancel();
      await enter.finished;
    } finally {
      // Vuelve al reposo (opacity 1, x 0) pase lo que pase.
      art.getAnimations().forEach((animation) => animation.cancel());
      arrows.forEach((arrow) => (arrow.disabled = false));
      isChanging = false;
    }
  };

  arrows.forEach((arrow) => {
    const direction: Direction = arrow.classList.contains("tabues-arrow--previous") ? "previous" : "next";
    arrow.addEventListener("click", () => change(direction));
  });
}

const scriptUrl = document.currentScript?.src;
if (!scriptUrl) throw new Error("No se pudo determinar la ubicación del script de fuentes.");
const markdownUrl = new URL("./SENTIRNOS.md", scriptUrl).href;

async function conectarSensaciones() {
  const items = document.querySelectorAll(".ovulation__feelings li");
  if (!items.length) return;

  try {
    const res = await fetch(markdownUrl);
    if (!res.ok) throw new Error(`La solicitud del catálogo respondió ${res.status}.`);
    const mdText = await res.text();
    const catalogo = parseMarkdown(mdText);
    const coincidencias = [...items].filter((li) => catalogo.has(normalizar(li.textContent)));
    if (!coincidencias.length) return;
    const dialog = crearModal();

    coincidencias.forEach((li) => {
      const clave = normalizar(li.textContent);
      const info = catalogo.get(clave);

      li.classList.add("is-interactive");
      li.setAttribute("role", "button");
      li.setAttribute("tabindex", "0");
      li.setAttribute("aria-haspopup", "dialog");

      const abrir = () => abrirModal(dialog, li.textContent.trim(), info);
      li.addEventListener("click", abrir);
      li.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          abrir();
        }
      });
    });
  } catch (err) {
    console.error("No se pudo cargar el catálogo de fuentes para las sensaciones:", err);
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", conectarSensaciones, { once: true });
} else {
  conectarSensaciones();
}

function normalizar(texto) {
  return texto.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function parseMarkdown(md) {
  const mapa = new Map();
  const bloques = md.split(/^###\s+/m).slice(1);

  bloques.forEach((bloque) => {
    const lineas = bloque.split("\n").map((l) => l.trim()).filter(Boolean);
    const tituloLinea = lineas.shift();
    if (!tituloLinea) return;
    const variantes = tituloLinea.split("·").map((v) => normalizar(v));

    const notas = [];
    const enlaces = [];

    for (const linea of lineas) {
      if (linea.startsWith("##")) break;
      if (linea.startsWith("---") || /^\*\*Fases?:\*\*/i.test(linea)) continue;

      if (linea.startsWith("- ")) {
        const tipoMatch = linea.match(/^-\s*([^:]+):/);
        const tipo = tipoMatch ? tipoMatch[1].trim() : "Fuente";
        const linksLinea = [...linea.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)];

        linksLinea.forEach(([, texto, url]) => {
          enlaces.push({ tipo, texto, url });
        });
      } else {
        notas.push(linea.replace(/\*\*/g, ""));
      }
    }

    const entrada = { nota: notas.join(" "), enlaces };
    variantes.forEach((v) => mapa.set(v, entrada));
  });

  return mapa;
}

function crearModal() {
  const dialog = document.createElement("dialog");
  dialog.className = "feelings-modal";
  dialog.innerHTML = `
    <div class="feelings-modal__card">
      <button type="button" class="feelings-modal__close" aria-label="Cerrar">×</button>
      <h3 class="feelings-modal__title"></h3>
      <p class="feelings-modal__note"></p>
      <ul class="feelings-modal__links"></ul>
    </div>
  `;
  document.body.appendChild(dialog);

  dialog.querySelector(".feelings-modal__close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) dialog.close();
  });
  return dialog;
}

function abrirModal(dialog, titulo, info) {
  dialog.querySelector(".feelings-modal__title").textContent = titulo;
  dialog.querySelector(".feelings-modal__note").textContent = info.nota;

  const ul = dialog.querySelector(".feelings-modal__links");
  ul.replaceChildren();

  info.enlaces.forEach((link) => {
    const item = document.createElement("li");
    const badge = document.createElement("span");
    badge.className = "feelings-modal__badge";
    badge.textContent = link.tipo;

    const anchor = document.createElement("a");
    anchor.href = link.url;
    anchor.target = "_blank";
    anchor.rel = "noopener noreferrer";
    anchor.textContent = `${link.texto} ↗`;

    item.append(badge, anchor);
    ul.append(item);
  });

  dialog.showModal();
}

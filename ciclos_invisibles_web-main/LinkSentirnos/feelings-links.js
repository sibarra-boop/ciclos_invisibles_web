// Se ejecuta al cargar el archivo para capturar su propia ubicación
const SCRIPT_URL = document.currentScript?.src || "";
// Si el JS está en /assets/js/feelings-links.js, sube 2 niveles hacia la raíz:
const MD_PATH = new URL("../LinkSentirnos/SENTIRNOS.md", SCRIPT_URL).href;

document.addEventListener("DOMContentLoaded", async () => {
  const items = document.querySelectorAll(".ovulation__feelings li");
  if (!items.length) return;

  try {
    const res = await fetch(MD_PATH);
    if (!res.ok) return;
    const mdText = await res.text();
    const catalogo = parseMarkdown(mdText);

    // 2. Crea el modal una sola vez en la página
    const dialog = crearModal();

    // 3. Conecta cada <li> que coincida con una entrada del Markdown
    items.forEach((li) => {
      const clave = normalizar(li.textContent);
      const info = catalogo.get(clave);
      if (!info) return; // Si aún no tiene fuentes en el .md, queda como texto normal

      li.classList.add("is-interactive");
      li.setAttribute("role", "button");
      li.setAttribute("tabindex", "0");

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
    console.error("No se pudo cargar el Markdown de fuentes:", err);
  }
});

function normalizar(texto) {
  return texto.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function parseMarkdown(md) {
  const mapa = new Map();
  // Divide por cada encabezado ###
  const bloques = md.split(/^###\s+/m).slice(1);

  bloques.forEach((bloque) => {
    const lineas = bloque.split("\n").map((l) => l.trim()).filter(Boolean);
    const tituloLinea = lineas.shift();
    // Soporta títulos múltiples separados por "·" (ej. "Cansancio o baja energía · Baja energía")
    const variantes = tituloLinea.split("·").map((v) => normalizar(v));

    const notas = [];
    const enlaces = [];

    lineas.forEach((linea) => {
      if (linea.startsWith("---")) return;
      if (/^\*\*Fases?:\*\*/i.test(linea)) return; // Ignora "**Fase:** ..."

      if (linea.startsWith("- ")) {
        // Extrae tipo (Clínico / Cuidado) y todos los [Texto](URL) de la línea
        const tipoMatch = linea.match(/^-\s*([^:]+):/);
        const tipo = tipoMatch ? tipoMatch[1].trim() : "Fuente";
        const linksLinea = [...linea.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)];

        linksLinea.forEach(([, texto, url]) => {
          enlaces.push({ tipo, texto, url });
        });
      } else if (!linea.startsWith("##")) {
        notas.push(linea.replace(/\*\*/g, ""));
      }
    });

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
  ul.innerHTML = info.enlaces
    .map(
      (link) => `
      <li>
        <span class="feelings-modal__badge">${link.tipo}</span>
        <a href="${link.url}" target="_blank" rel="noopener noreferrer">${link.texto} ↗</a>
      </li>`
    )
    .join("");

  dialog.showModal();
}

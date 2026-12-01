import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "astro/config";

/*
 * En GitHub Pages el sitio vive en /ciclos_invisibles_web/, no en la raíz.
 * El workflow de deploy define BASE_PATH; en local queda vacío y el sitio sigue en http://localhost:4321/.
 */
const base = process.env.BASE_PATH || "/";

/*
 * Astro agrega el base a los archivos de /_astro, pero no a los links escritos a mano
 * (href="/externos/…", ni los que vienen dentro de los SVG inline).
 * Al terminar el build se les antepone el base en todos los HTML.
 */
function prefixRootLinks() {
  return {
    name: "prefix-root-links",
    hooks: {
      "astro:build:done": async ({ dir }) => {
        if (base === "/") return;
        const prefix = base.replace(/\/$/, "");
        const attr = /([\s:](?:href|src|data|action|poster)=)(["'])\/(?!\/)/g;

        async function walk(folder) {
          for (const entry of await readdir(folder, { withFileTypes: true })) {
            const path = join(folder, entry.name);
            if (entry.isDirectory()) await walk(path);
            else if (entry.name.endsWith(".html")) {
              const html = await readFile(path, "utf8");
              const fixed = html.replace(attr, (match, name, quote, offset) =>
                html.startsWith(`${prefix}/`, offset + match.length - 1) ? match : `${name}${quote}${prefix}/`,
              );
              if (fixed !== html) await writeFile(path, fixed);
            }
          }
        }

        await walk(fileURLToPath(dir));
      },
    },
  };
}

export default defineConfig({
  site: "https://sibarra-boop.github.io",
  base,
  trailingSlash: "always",
  integrations: [prefixRootLinks()],
});

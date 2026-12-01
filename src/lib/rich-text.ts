/*
 * Énfasis en los textos de src/data/*.ts sin escribir HTML:
 *   **texto**  → <strong>texto</strong>
 *   *texto*    → <em>texto</em>
 *
 * Uso en un componente:  <p set:html={richText(topic.fact)} />
 * Para metadatos (description, aria-label) usen plainText(), que quita las marcas.
 */

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function richText(text: string): string {
  return escapeHtml(text)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>");
}

export function plainText(text: string): string {
  return text.replace(/\*\*(.+?)\*\*/g, "$1").replace(/\*(.+?)\*/g, "$1");
}
